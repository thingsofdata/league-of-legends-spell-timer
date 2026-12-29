import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { ElectronApplication, Page } from 'playwright-core'
import { afterEach, beforeAll, beforeEach, describe, expect, inject, it } from 'vitest'
import { openAgain, openApp, openOverlay, profilesFile, watchWindows } from './app'
import { selfSignedCertificate } from './certificate'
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
/** Q, W, E e R do Garen no primeiro ponto, idem. */
let garen: number[]

let userData: string
let game: FakeGame
let app: ElectronApplication | undefined
let main: Page

async function open(): Promise<void> {
  const opened = await openApp(userData)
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
  const champion = (await get(`cdn/${version}/data/en_US/champion/Garen.json`)) as {
    data: { Garen: { spells: { cooldown: number[] }[] } }
  }
  garen = champion.data.Garen.spells.map((spell) => spell.cooldown[0])
})

beforeEach(() => {
  userData = mkdtempSync(join(tmpdir(), 'spell-timer-system-'))
  game = new FakeGame([...allies, ...enemies()], 5 * MINUTE, 'Aliado0', inject('trusted'))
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
    // O Garen está no nível 1 e sem aceleração.
    const abilities: number[] = []
    for (const slot of ['Q', 'W', 'E', 'R']) abilities.push(await cooldownOf(overlay, 'Garen', slot))
    expect(abilities).toEqual(garen.map(Math.ceil))
    // O Data Dragon não traz estas duas: vêm do Meraki, e a conta está em tests/unit.
    expect(await cooldownOf(overlay, 'Rakan', 'E')).toBeGreaterThan(0)
    expect(await cooldownOf(overlay, 'Rakan', 'P')).toBeGreaterThan(0)
    expect(await spellOf(overlay, 'Garen', 'P').count()).toBe(0)
  })

  // https://wiki.leagueoflegends.com/en-us/Zhonya's_Hourglass: 120 s.
  it('ao expandir a linha, aparece a recarga dos itens do inimigo', async () => {
    const overlay = await openOverlay(app!, main)
    const zhonya = spellOf(overlay, 'Ahri', `item:${ZHONYA}`)
    expect(await zhonya.count()).toBe(0)
    await enemyRow(overlay, 'Ahri').locator('button.row-expand').click()
    expect(await zhonya.getAttribute('data-cooldown')).toBe('120')
    await zhonya.click()
    expect(await secondsLeft(overlay, 'Ahri', `item:${ZHONYA}`)).toBeGreaterThan(110)
    // Sem item com recarga, não há o que expandir.
    expect(await enemyRow(overlay, 'Garen').locator('button.row-expand').isEnabled()).toBe(false)
  })

  it('o overlay fica por cima, deixa o clique passar para o jogo e não pede o foco', async () => {
    const calls = await watchWindows(app!)
    const overlay = await openOverlay(app!, main)
    const onTop = await app!.evaluate(({ BrowserWindow }) =>
      BrowserWindow.getAllWindows().map((win) => ({
        overlay: win.webContents.getURL().includes('overlay.html'),
        onTop: win.isAlwaysOnTop()
      }))
    )
    expect(onTop.find((win) => win.overlay)?.onTop).toBe(true)

    const ignores = async () =>
      (await calls()).filter(([name]) => name === 'setIgnoreMouseEvents')
    const lastIgnore = async () => (await ignores()).at(-1)
    await expect.poll(lastIgnore).toEqual(['setIgnoreMouseEvents', true, { forward: true }])
    expect((await ignores()).map(([, ignore]) => ignore)).not.toContain(false)
    // Já nasce assim: o pedido vem antes de a janela aparecer.
    expect((await calls())[0]).toEqual(['setIgnoreMouseEvents', true, { forward: true }])
    // Em cima de um feitiço o overlay segura o clique; fora dele, devolve para o jogo.
    await spellOf(overlay, 'Jinx', 'spell1').hover()
    await expect.poll(async () => (await lastIgnore())?.[1]).toBe(false)
    const name = (await enemyRow(overlay, 'Jinx').locator('.enemy-name').boundingBox())!
    await overlay.mouse.move(name.x + 5, name.y + 5)
    await expect.poll(async () => (await lastIgnore())?.[1]).toBe(true)

    const names = (await calls()).map(([name]) => name)
    expect(names).toContain('showInactive')
    expect(names).not.toContain('show')
    expect(names).not.toContain('focus')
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

it('Arena, URF e Um por Todos não viram partida, mesmo com o jogo aberto neste PC', async () => {
  await game.start()
  for (const mode of ['CHERRY', 'URF', 'ONEFORALL']) {
    game.gameMode = mode
    if (!app) await open()
    // O clique limpa o aviso anterior, então este é o da busca nova.
    await main.locator('#btn-fetch-matches').click()
    await main.locator('#status.error').waitFor()
    expect(await main.locator('#match-board').isHidden(), mode).toBe(true)
  }
  game.gameMode = 'CLASSIC'
  await main.locator('#btn-fetch-matches').click()
  await main.locator('.match-card[data-slot="live"]').waitFor()
})

it('outro programa na porta do jogo não passa por partida, e o app diz por quê', async () => {
  game.certificate = selfSignedCertificate()
  await game.start()
  await open()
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

  it('idioma e aparência mudam na hora e ficam para a próxima vez', async () => {
    await saveNewProfile({ name: 'Nome', tag: 'BR1' })
    const opened = app!.waitForEvent('window')
    await main.locator('#btn-config').click()
    const settings = await opened
    await settings.locator('#btn-locale').click()
    await settings.locator('button[data-locale="en_US"]').click()
    await settings.locator('#opacity').fill('70')
    await settings.locator('#font-size').selectOption('20')

    const expectChosen = async () => {
      await expect.poll(() => main.locator('#btn-fetch-matches').innerText()).toBe('Fetch matches')
      await expect.poll(() => fontSize(main)).toBe('20px')
      await expect.poll(() => opacityOf('index.html')).toBeCloseTo(0.7, 1)
    }
    await expectChosen()
    await close()
    await open()
    await expectChosen()
  })

  it('trocar de perfil troca a conta e a aparência que ela guardou', async () => {
    await saveNewProfile({ name: 'Primeiro', tag: 'BR1' })
    await saveNewProfile({ name: 'Segundo', tag: 'BR1' })
    // O segundo perfil está em uso, então é nele que o tamanho da letra fica.
    const opened = app!.waitForEvent('window')
    await main.locator('#btn-config').click()
    await (await opened).locator('#font-size').selectOption('24')
    await expect.poll(() => fontSize(main)).toBe('24px')

    const pick = async (name: string) => {
      await main.locator('#btn-profile-picker').click()
      await main.locator('.profile-pick', { hasText: name }).click()
      await expect.poll(() => main.locator('#profile-summary').innerText()).toBe(`${name}#BR1`)
    }
    await pick('Primeiro')
    await expect.poll(() => fontSize(main)).toBe('16px')
    await pick('Segundo')
    await expect.poll(() => fontSize(main)).toBe('24px')

    // O que abre da próxima vez é o último escolhido, e não o último criado.
    await pick('Primeiro')
    await close()
    await open()
    await expect.poll(() => main.locator('#profile-summary').innerText()).toBe('Primeiro#BR1')
    await expect.poll(() => fontSize(main)).toBe('16px')
  })
})

it('quem vem da versão 0.2.0 mantém o perfil, o idioma e a aparência', async () => {
  cpSync(join(import.meta.dirname, '../fixtures/user-data-0.2.0'), userData, { recursive: true })
  await game.start()
  await open()
  await expect.poll(() => main.locator('#profile-summary').innerText()).toBe('Nome Teste#BR1')
  expect(await main.locator('.match-card-label').first().innerText()).toBe('In progress')
  await openOverlay(app!, main)
  expect(await opacityOf('overlay.html')).toBeCloseTo(0.6, 1)
})

const fontSize = (page: Page): Promise<string> =>
  page.evaluate(() => document.documentElement.style.fontSize)

const opacityOf = (page: string): Promise<number | undefined> =>
  app!.evaluate(
    ({ BrowserWindow }, name) =>
      BrowserWindow.getAllWindows()
        .find((win) => win.webContents.getURL().includes(name))
        ?.getOpacity(),
    page
  )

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
  const message = await status.innerText()
  await editor.close()
  return message
}
