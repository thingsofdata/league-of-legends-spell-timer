import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { ElectronApplication, Page } from 'playwright-core'
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { openAgain, openApp, openOverlay, profilesFile } from './app'
import { FakeGame, type FakePlayer } from './fake-game'

const IONIAN_BOOTS = 3158
const ZHONYA = 3157
const MINUTE = 60

const allies: FakePlayer[] = ['Annie', 'Ashe', 'Sona', 'Darius', 'LeeSin'].map((champion, i) => ({
  name: `Aliado${i}`,
  champion,
  team: 'ORDER'
}))

const enemies = (): FakePlayer[] => [
  { name: 'Topo', champion: 'Garen', team: 'CHAOS', spells: ['SummonerFlash', 'S12_SummonerTeleportUpgrade'] },
  { name: 'Selva', champion: 'Wukong', team: 'CHAOS', spells: ['SummonerSmite', 'SummonerFlash'] },
  { name: 'Meio', champion: 'Ahri', team: 'CHAOS', level: 9, items: [IONIAN_BOOTS, ZHONYA] },
  { name: 'Atirador', champion: 'Jinx', team: 'CHAOS', spells: ['SummonerFlash', 'SummonerBarrier'] },
  { name: 'Suporte', champion: 'Rakan', team: 'CHAOS', spells: ['SummonerFlash', 'SummonerExhaust'] }
]

/** Recarga oficial de cada feitiço no patch de hoje, direto da Riot. */
const official: Record<string, number> = {}

let userData: string
let game: FakeGame
let app: ElectronApplication | undefined
let main: Page

async function open(): Promise<void> {
  const opened = await openApp(userData, game.trustedCertificate)
  app = opened.app
  main = opened.main
}

async function close(): Promise<void> {
  await app?.close()
  app = undefined
}

const enemyRow = (overlay: Page, champion: string) =>
  overlay.locator('.enemy').filter({ has: overlay.locator(`.enemy-name:text-is("${champion}")`) })

const spellOf = (overlay: Page, champion: string, slot: string) =>
  enemyRow(overlay, champion).locator(`button.spell[data-slot="${slot}"]`)

const cooldownOf = async (overlay: Page, champion: string, slot: string): Promise<number> =>
  Number(await spellOf(overlay, champion, slot).getAttribute('data-cooldown'))

/** "4:59" vira 299. */
const secondsLeft = async (overlay: Page, champion: string, slot: string): Promise<number> => {
  const text = await spellOf(overlay, champion, slot).locator('.cd').innerText()
  return text.split(':').reduce((total, part) => total * 60 + Number(part), 0)
}

beforeAll(async () => {
  const get = async (path: string) =>
    (await fetch(`https://ddragon.leagueoflegends.com/${path}`)).json()
  const [version] = (await get('api/versions.json')) as string[]
  const { data } = (await get(`cdn/${version}/data/en_US/summoner.json`)) as {
    data: Record<string, { id: string; cooldown: number[] }>
  }
  for (const spell of Object.values(data)) official[spell.id] = spell.cooldown[0]
})

beforeEach(() => {
  userData = mkdtempSync(join(tmpdir(), 'spell-timer-system-'))
  game = new FakeGame([...allies, ...enemies()], 5 * MINUTE, 'Aliado0')
})

afterEach(async () => {
  await close()
  await game.stop()
  rmSync(userData, { recursive: true, force: true })
})

describe('com uma partida em andamento', () => {
  beforeEach(async () => {
    await game.start()
    await open()
  })

  it('abre sozinho a partida e mostra só os 5 inimigos, com a recarga oficial', async () => {
    const overlay = await openOverlay(app!, main)
    expect(await overlay.locator('.enemy-name').allInnerTexts()).toEqual([
      'Garen',
      'Wukong',
      'Ahri',
      'Jinx',
      'Rakan'
    ])
    expect(await cooldownOf(overlay, 'Jinx', 'spell1')).toBe(official.SummonerFlash)
    expect(await cooldownOf(overlay, 'Jinx', 'spell2')).toBe(official.SummonerBarrier)
    expect(await cooldownOf(overlay, 'Garen', 'spell2')).toBe(official.SummonerTeleport)
    // 10 de aceleração das Botas Ionianas.
    expect(await cooldownOf(overlay, 'Ahri', 'spell1')).toBe(Math.ceil(official.SummonerFlash / 1.1))
    // Q, W, E, R e passiva saem do Data Dragon e do Meraki: aqui basta terem chegado.
    for (const slot of ['Q', 'W', 'E']) {
      expect(await cooldownOf(overlay, 'Rakan', slot), slot).toBeGreaterThan(0)
    }
  })

  it('o clique começa a contagem e outro clique cancela', async () => {
    const overlay = await openOverlay(app!, main)
    const flash = spellOf(overlay, 'Jinx', 'spell1')
    const start = Date.now()
    await flash.click()
    await overlay.waitForTimeout(2_500)
    const left = await secondsLeft(overlay, 'Jinx', 'spell1')
    const elapsed = (Date.now() - start) / 1000
    expect(left).toBeLessThan(official.SummonerFlash)
    expect(Math.abs(official.SummonerFlash - elapsed - left)).toBeLessThanOrEqual(2)
    // Os outros inimigos continuam parados.
    expect(await secondsLeft(overlay, 'Rakan', 'spell1')).toBe(0)

    await flash.click()
    expect(await secondsLeft(overlay, 'Jinx', 'spell1')).toBe(0)
  })

  it('a contagem continua quando o inimigo compra um item no meio da partida', async () => {
    const overlay = await openOverlay(app!, main)
    await spellOf(overlay, 'Rakan', 'spell1').click()
    game.players = [...allies, ...enemies()].map((player) =>
      player.champion === 'Rakan' ? { ...player, items: [IONIAN_BOOTS] } : player
    )
    // O app lê a partida de novo a cada 10 segundos.
    await expect
      .poll(() => cooldownOf(overlay, 'Rakan', 'spell1'), { timeout: 25_000 })
      .toBe(Math.ceil(official.SummonerFlash / 1.1))
    const left = await secondsLeft(overlay, 'Rakan', 'spell1')
    expect(left).toBeGreaterThan(official.SummonerFlash - 30)
    expect(left).toBeLessThan(official.SummonerFlash)
  })

  it('no fim da partida, o cartão "Em andamento" sai', async () => {
    await main.locator('.match-card[data-slot="live"]').waitFor()
    await game.stop()
    await expect.poll(() => main.locator('#match-board').isHidden(), { timeout: 25_000 }).toBe(true)
  })

  it('abrir de novo não cria uma segunda cópia', async () => {
    await main.locator('.match-card[data-slot="live"]').waitFor()
    await openAgain(userData)
    expect(app!.windows()).toHaveLength(1)
    expect(await main.locator('.match-card[data-slot="live"]').isVisible()).toBe(true)
  })
})

// https://wiki.leagueoflegends.com/en-us/Teleport: 330 s no nível 1.
it('depois dos 10 minutos, o Teleporte passa a contar como Irrestrito', async () => {
  game.gameTime = 12 * MINUTE
  await game.start()
  await open()
  const overlay = await openOverlay(app!, main)
  expect(await cooldownOf(overlay, 'Garen', 'spell2')).toBe(330)
})

it('outro programa na porta do jogo não passa por partida, e o app diz por quê', async () => {
  await game.start()
  const opened = await openApp(userData)
  app = opened.app
  main = opened.main
  await main.locator('#btn-fetch-matches').click()
  const status = main.locator('#status.error')
  await status.waitFor()
  expect(await status.innerText()).toContain('O certificado do jogo não foi aceito')
  expect(await main.locator('#match-board').isHidden()).toBe(true)
})

describe('com o jogo fechado', () => {
  beforeEach(open)

  it('buscar partidas explica que não há partida, sem travar o botão', async () => {
    await main.locator('#btn-fetch-matches').click()
    const status = main.locator('#status.error')
    await status.waitFor()
    expect(await status.innerText()).toContain('Nenhuma partida em andamento')
    expect(await main.locator('#btn-fetch-matches').isEnabled()).toBe(true)
  })

  it('chave inválida: a Riot recusa, o app explica e a chave não fica legível no disco', async () => {
    const fakeKey = 'RGAPI-00000000-0000-0000-0000-000000000000'
    expect(await saveNewProfile({ name: 'Nome', tag: 'BR1', key: fakeKey })).toContain(
      'API Key invalida'
    )
    expect(readFileSync(profilesFile(userData), 'utf8')).toContain('nome#br1@br1')
    expect(readFileSync(profilesFile(userData), 'utf8')).not.toContain(fakeKey)
  })

  it('o perfil salvo continua lá depois de fechar e abrir', async () => {
    await saveNewProfile({ name: 'Nome Teste', tag: 'BR1' })
    await close()
    await open()
    await expect.poll(() => main.locator('#profile-summary').innerText()).toBe('Nome Teste#BR1')
  })
})

it('quem vem da versão 0.2.0 mantém o perfil, o idioma e a aparência', async () => {
  cpSync(join(import.meta.dirname, '../fixtures/user-data-0.2.0'), userData, { recursive: true })
  await game.start()
  await open()
  await expect.poll(() => main.locator('#profile-summary').innerText()).toBe('Nome Teste#BR1')
  expect(await main.locator('.match-card-label').first().innerText()).toBe('In progress')
  await openOverlay(app!, main)
  const opacity = await app!.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows()
      .find((win) => win.webContents.getURL().includes('overlay.html'))
      ?.getOpacity()
  )
  expect(opacity).toBeCloseTo(0.6, 1)
})

/** Salva pela janela "Novo perfil" e devolve a mensagem: com o jogo fechado, a busca sempre falha. */
async function saveNewProfile(profile: {
  name: string
  tag: string
  key?: string
}): Promise<string> {
  const opened = app!.waitForEvent('window')
  await main.locator('#btn-new-profile').click()
  const editor = await opened
  await editor.locator('#region').selectOption('br1')
  await editor.locator('#game-name').fill(profile.name)
  await editor.locator('#tag-line').fill(profile.tag)
  if (profile.key) await editor.locator('#api-key').fill(profile.key)
  await editor.locator('#btn-save').click()
  const status = editor.locator('#status.error')
  await status.waitFor()
  return status.innerText()
}
