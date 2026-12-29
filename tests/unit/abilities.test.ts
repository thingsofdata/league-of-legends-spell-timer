import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { HasteBreakdown } from '../../src/shared/ability-haste'
import type { AbilitySlot } from '../../src/shared/types'
import ddragon from '../fixtures/ddragon-champion.json'
import meraki from '../fixtures/meraki-champion.json'

const VERSION = ddragon.version
const haste = (partial: Partial<HasteBreakdown> = {}): HasteBreakdown => ({
  ability: 0,
  ultimate: 0,
  basic: 0,
  summonerSpell: 0,
  ...partial
})

function stubFetch({ merakiUp = true } = {}): void {
  vi.stubGlobal('fetch', async (address: string) => {
    const { hostname, pathname } = new URL(address)
    if (hostname === 'ddragon.leagueoflegends.com') return { ok: true, json: async () => ddragon }
    const id = pathname.split('/').at(-1)!.replace('.json', '')
    const found = merakiUp ? meraki[id as keyof typeof meraki] : undefined
    return { ok: Boolean(found), status: found ? 200 : 503, json: async () => found }
  })
}

beforeEach(() => {
  vi.resetModules()
  stubFetch()
})
afterEach(() => vi.unstubAllGlobals())

async function cooldowns(
  champion: string,
  level: number,
  extra?: Partial<HasteBreakdown>
): Promise<Record<AbilitySlot, number>> {
  const { buildEnemyAbilities } = await import('../../src/shared/abilities')
  const { Q, W, E, R } = (await buildEnemyAbilities(VERSION, champion, level, haste(extra)))!
  return { Q: Q.cooldown, W: W.cooldown, E: E.cooldown, R: R.cooldown }
}

async function passive(champion: string, level: number, abilityHaste = 0): Promise<number | null> {
  const { buildEnemyPassive } = await import('../../src/shared/abilities')
  return (await buildEnemyPassive(VERSION, champion, abilityHaste, level))?.cooldown ?? null
}

// Valores da Ahri no patch 16.24.1: Q 7; W 9, 8, 7, 6, 5; E 12; R 140, 120, 100.
describe('recarga de Q, W, E e R', () => {
  it('no nível 1 vale a do primeiro ponto; no 18, a do último', async () => {
    expect(await cooldowns('Ahri', 1)).toEqual({ Q: 7, W: 9, E: 12, R: 140 })
    expect(await cooldowns('Ahri', 18)).toEqual({ Q: 7, W: 5, E: 12, R: 100 })
  })

  it('a ultimate sobe nos níveis 6, 11 e 16', async () => {
    const ultimates = []
    for (const level of [6, 10, 11, 15, 16]) ultimates.push((await cooldowns('Ahri', level)).R)
    expect(ultimates).toEqual([140, 140, 120, 120, 100])
  })

  // https://wiki.leagueoflegends.com/en-us/Haste: recarga x 100 / (100 + aceleração).
  it('20 de aceleração vale para as quatro, e a fração sobe para o segundo inteiro', async () => {
    expect(await cooldowns('Ahri', 18, { ability: 20 })).toEqual({ Q: 6, W: 5, E: 10, R: 84 })
  })

  it('aceleração só da ultimate não muda Q, W e E; a só de Q, W e E não muda a ultimate', async () => {
    expect(await cooldowns('Ahri', 18, { ultimate: 30 })).toEqual({ Q: 7, W: 5, E: 12, R: 77 })
    expect(await cooldowns('Ahri', 18, { basic: 25 })).toEqual({ Q: 6, W: 4, E: 10, R: 100 })
  })

  it('o E do Rakan, que o Data Dragon traz zerado, vem do Meraki, ou da cópia se ele cair', async () => {
    const ranks = async () => [(await cooldowns('Rakan', 1)).E, (await cooldowns('Rakan', 18)).E]
    expect(await ranks()).toEqual([20, 12])
    vi.resetModules()
    stubFetch({ merakiUp: false })
    expect(await ranks()).toEqual([20, 12])
  })
})

// Valores do Meraki: Rakan de 40 a 14,5 s, com aceleração; Anivia 240 s, sem aceleração.
describe('recarga da passiva', () => {
  it('muda com o nível e com a aceleração', async () => {
    expect(await passive('Rakan', 1)).toBe(40)
    expect(await passive('Rakan', 18)).toBe(15)
    expect(await passive('Rakan', 1, 20)).toBe(34)
  })

  it('a que não aceita aceleração fica igual', async () => {
    expect(await passive('Anivia', 1, 100)).toBe(240)
  })

  it('sem recarga, a passiva não aparece', async () => {
    expect(await passive('Ahri', 18)).toBeNull()
  })
})
