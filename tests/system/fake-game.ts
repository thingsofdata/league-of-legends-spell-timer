import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createServer, type Server } from 'node:https'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { LiveClientPlayer } from '../../src/shared/live-client'

const PORT = 2999

/** O jogo usa um certificado próprio. Este é criado na hora, para não ter chave no repositório. */
function selfSignedCertificate(): { key: Buffer; cert: Buffer } {
  const dir = mkdtempSync(join(tmpdir(), 'spell-timer-cert-'))
  try {
    const key = join(dir, 'key.pem')
    const cert = join(dir, 'cert.pem')
    execFileSync(
      'openssl',
      [
        'req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '1',
        '-subj', '/CN=127.0.0.1', '-keyout', key, '-out', cert
      ],
      { stdio: 'pipe' }
    )
    return { key: readFileSync(key), cert: readFileSync(cert) }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

export interface FakePlayer {
  name: string
  champion: string
  team: 'ORDER' | 'CHAOS'
  level?: number
  items?: number[]
  spells?: [string, string]
}

/** Mesmo formato do exemplo oficial, em tests/fixtures/live-client-player.json. */
function toLiveClient(player: FakePlayer): LiveClientPlayer {
  const [one, two] = player.spells ?? ['SummonerFlash', 'SummonerDot']
  const spell = (key: string) => ({
    displayName: '',
    rawDescription: `GeneratedTip_SummonerSpell_${key}_Description`,
    rawDisplayName: `GeneratedTip_SummonerSpell_${key}_DisplayName`
  })
  return {
    championName: player.champion,
    level: player.level ?? 1,
    riotId: `${player.name}#BR1`,
    summonerName: `${player.name}#BR1`,
    team: player.team,
    items: (player.items ?? []).map((itemID) => ({ itemID })),
    summonerSpells: { summonerSpellOne: spell(one), summonerSpellTwo: spell(two) }
  }
}

/** Faz o papel do jogo aberto: responde na porta em que o LoL expõe a partida. */
export class FakeGame {
  private server: Server | null = null

  constructor(
    public players: FakePlayer[],
    public gameTime: number,
    private readonly me: string
  ) {}

  async start(): Promise<void> {
    const server = createServer(selfSignedCertificate(), (req, res) => {
      const body = this.respond(req.url ?? '')
      res.writeHead(body === undefined ? 404 : 200, { 'content-type': 'application/json' })
      res.end(JSON.stringify(body ?? {}))
    })
    await new Promise<void>((resolve, reject) => {
      server.once('error', reject)
      server.listen(PORT, '127.0.0.1', resolve)
    })
    this.server = server
  }

  /** Fim da partida: o jogo fecha e a porta some. */
  async stop(): Promise<void> {
    const server = this.server
    if (!server) return
    this.server = null
    server.closeAllConnections()
    await new Promise((resolve) => server.close(resolve))
  }

  private respond(path: string): unknown {
    const gameData = { gameMode: 'CLASSIC', gameTime: this.gameTime, mapName: 'Map11', mapNumber: 11 }
    const allPlayers = this.players.map(toLiveClient)
    if (path === '/liveclientdata/allgamedata') return { allPlayers, gameData }
    if (path === '/liveclientdata/playerlist') return allPlayers
    if (path === '/liveclientdata/gamestats') return gameData
    if (path === '/liveclientdata/activeplayername') return `${this.me}#BR1`
    return undefined
  }
}
