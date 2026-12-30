import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as LiveClient from '../../src/shared/live-client'
import type { LoadMatchRequest, MatchBundle } from '../../src/shared/types'
import items from '../fixtures/ddragon-item.json'
import summoners from '../fixtures/ddragon-summoner.json'

// O jogo fechado: estes testes são os da Riot API. A partida ao vivo está em tests/system.
vi.mock('../../src/shared/live-client', async (original) => ({
  ...(await original<typeof LiveClient>()),
  fetchLiveClientPlayers: async () => null
}))

const ME = 'meu-puuid'
const FAKE_KEY = 'chave-de-mentira-do-teste'
const request: LoadMatchRequest = {
  gameName: 'Nome',
  tagLine: '#BR1',
  platform: 'br1',
  apiKey: FAKE_KEY,
  openOverlay: false
}

const champions = {
  data: {
    Garen: { key: '86', id: 'Garen', name: 'Garen' },
    MonkeyKing: { key: '62', id: 'MonkeyKing', name: 'Wukong' }
  }
}

type Player = { puuid: string; teamId: number; [field: string]: unknown }

const teams = (): Player[] =>
  Array.from({ length: 10 }, (_, i) => ({
    puuid: i === 0 ? ME : `outro-${i}`,
    teamId: i < 5 ? 100 : 200,
    championId: i === 5 ? 62 : 86,
    summoner1Id: 4,
    summoner2Id: 12,
    riotIdGameName: `Jogador${i}`,
    riotIdTagline: 'BR1',
    champLevel: 18
  }))

const match = (id: string, info: Record<string, unknown> = {}) => ({
  metadata: { matchId: id },
  info: {
    gameId: Number(id.split('_')[1]),
    gameMode: 'CLASSIC',
    queueId: 420,
    gameStartTimestamp: 1_700_000_000_000,
    gameDuration: 1800,
    participants: teams(),
    ...info
  }
})

const json = (body: unknown, status = 200) => ({
  ok: status < 400,
  status,
  statusText: '',
  json: async () => body,
  text: async () => JSON.stringify(body)
})

/** Campos do CurrentGameInfo: https://developer.riotgames.com/apis#spectator-v5 */
const liveGame = (info: Record<string, unknown> = {}) => ({
  gameId: 77,
  gameMode: 'CLASSIC',
  gameQueueConfigId: 420,
  gameStartTime: Date.now() - 5 * 60_000,
  participants: teams().map(({ puuid, teamId, championId, riotIdGameName }) => ({
    puuid,
    teamId,
    championId,
    spell1Id: 4,
    spell2Id: 12,
    riotId: `${riotIdGameName}#BR1`
  })),
  ...info
})

/**
 * Responde como a Riot. `status` troca a resposta da busca de conta; `matches`, o histórico;
 * `live`, a partida em andamento.
 */
function stubRiot({
  status = 200,
  matches = [match('BR1_1')],
  live = null as object | null
} = {}): void {
  vi.stubGlobal('fetch', async (url: string) => {
    const { hostname, pathname } = new URL(url)
    if (hostname === 'ddragon.leagueoflegends.com') {
      if (pathname.endsWith('versions.json')) return json(['16.24.1'])
      if (pathname.endsWith('summoner.json')) return json(summoners)
      if (pathname.endsWith('item.json')) return json(items)
      if (pathname.endsWith('/champion.json')) return json(champions)
      return json({ data: {} })
    }
    if (pathname.includes('/account/')) {
      return json({ puuid: ME, gameName: 'Nome', tagLine: 'BR1' }, status)
    }
    if (pathname.includes('/active-games/')) return live ? json(live) : json({}, 404)
    if (pathname.endsWith('/ids')) return json(matches.map((m) => m.metadata.matchId))
    const found = matches.find((m) => pathname.endsWith(m.metadata.matchId))
    return found ? json(found) : json({}, 404)
  })
}

async function load(apiKey: string | undefined = FAKE_KEY): Promise<MatchBundle> {
  const { loadMatchBundle } = await import('../../src/shared/riot')
  return loadMatchBundle(request, apiKey)
}

beforeEach(() => vi.resetModules())
afterEach(() => vi.unstubAllGlobals())

describe('partida recente pela Riot API', () => {
  it('traz os 5 do outro time, com o nome do campeão', async () => {
    stubRiot()
    const { recent } = await load()
    expect(recent).toHaveLength(1)
    expect(recent[0].enemies.map((e) => e.riotId)).toEqual(
      [5, 6, 7, 8, 9].map((i) => `Jogador${i}#BR1`)
    )
    expect(recent[0].enemies[0].championName).toBe('Wukong')
    expect(recent[0].queueLabel).toBe('5x5 Ranked Solo/Duo')
  })

  it('soma a Percepção Cósmica (18) e as Botas Ionianas (10) ao Flash do inimigo', async () => {
    const participants = teams()
    participants[5].item0 = 3158
    participants[5].perks = { styles: [{ selections: [{ perk: 8347 }] }] }
    stubRiot({ matches: [match('BR1_1', { participants })] })
    const { recent } = await load()
    const [withHaste, withoutHaste] = recent[0].enemies
    expect(withHaste.spell1.cooldown).toBe(Math.ceil(300 / 1.28))
    expect(withoutHaste.spell1.cooldown).toBe(300)
  })

  it('pula Arena e para na terceira partida', async () => {
    const arena = match('BR1_9', { gameMode: 'CHERRY', queueId: 1700 })
    const played = [1, 2, 3, 4].map((n) => match(`BR1_${n}`))
    stubRiot({ matches: [arena, ...played] })
    const { recent } = await load()
    expect(recent.map((m) => m.gameId)).toEqual([1, 2, 3])
  })
})

describe('partida ao vivo pela Riot API, com o jogo em outro computador', () => {
  it('traz os 5 do outro time e abre antes das recentes', async () => {
    stubRiot({ live: liveGame() })
    const bundle = await load()
    expect(bundle.live?.enemies.map((e) => e.riotId)).toEqual(
      [5, 6, 7, 8, 9].map((i) => `Jogador${i}#BR1`)
    )
    expect(bundle.live?.enemies[0].championName).toBe('Wukong')
    expect(bundle.live?.enemies[0].spell1.cooldown).toBe(300)
    expect(bundle.recent).toHaveLength(1)
    const { pickDefaultMatch, pickDefaultSlot } = await import('../../src/shared/riot')
    expect(pickDefaultSlot(bundle)).toBe('live')
    expect(pickDefaultMatch(bundle)).toBe(bundle.live)
  })

  // https://wiki.leagueoflegends.com/en-us/Teleport: 300 s; aos 10 minutos vira Irrestrito, com
  // 240 s no nível 18, que é o que o app supõe quando a Riot não manda o nível.
  it('o Teleporte segue o tempo de jogo', async () => {
    const teleport = async (minutes: number) => {
      stubRiot({ live: liveGame({ gameStartTime: Date.now() - minutes * 60_000 }) })
      return (await load()).live?.enemies[0].spell2.cooldown
    }
    expect([await teleport(5), await teleport(12)]).toEqual([300, 240])
  })

  it('Arena ao vivo não conta', async () => {
    stubRiot({ live: liveGame({ gameMode: 'CHERRY', gameQueueConfigId: 1700 }) })
    expect((await load()).live).toBeNull()
  })
})

describe('o que deve falhar, com mensagem que a pessoa entende', () => {
  it.each([
    [401, 'API Key invalida'],
    [403, 'API Key invalida'],
    [404, 'Conta não encontrada: Nome#BR1'],
    [429, 'Rate limit da Riot']
  ])('resposta %i da Riot', async (status, message) => {
    stubRiot({ status })
    await expect(load()).rejects.toThrow(message)
  })

  it('sem partida 5v5 no histórico', async () => {
    stubRiot({ matches: [] })
    await expect(load()).rejects.toThrow('sem histórico 5v5 recente')
  })

  it('sem a chave e com o jogo fechado', async () => {
    stubRiot()
    await expect(load('')).rejects.toThrow('Nenhuma partida em andamento')
  })
})

it('sem partida ao vivo, abre a mais recente', async () => {
  stubRiot()
  const bundle = await load()
  const { matchFromSlot, pickDefaultMatch, pickDefaultSlot } = await import('../../src/shared/riot')
  expect(pickDefaultSlot(bundle)).toBe('r0')
  expect(pickDefaultMatch(bundle)).toBe(bundle.recent[0])
  expect(matchFromSlot(bundle, 'live')).toBeNull()
})
