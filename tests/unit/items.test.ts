import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  RUNE_COSMIC_INSIGHT_ID,
  RUNE_TRANSCENDENCE_ID,
  parseItemHaste,
  totalHaste,
  type HasteBreakdown
} from '../../src/shared/ability-haste'
import items from '../fixtures/ddragon-item.json'

type ItemId = keyof typeof items.data

const IONIAN_BOOTS = 3158
const HEXPLATE = 3073
const SHOJIN = 3161
const IMPERIAL_MANDATE = 4005
const FLOWING_WATER = 6616
const ZHONYA = 3157
const GUARDIAN_ANGEL = 3026
const LOCKET = 3190

const hasteOf = (id: number): HasteBreakdown =>
  parseItemHaste(items.data[String(id) as ItemId].description)

const itemHaste = new Map(Object.keys(items.data).map((id) => [Number(id), hasteOf(Number(id))]))

describe('aceleração lida da descrição do item', () => {
  it('Botas Ionianas: 10 de habilidade e 10 de feitiço', () => {
    expect(hasteOf(IONIAN_BOOTS)).toEqual({ ability: 10, ultimate: 0, basic: 0, summonerSpell: 10 })
  })

  it('Hexplate: 30 só na ultimate', () => {
    expect(hasteOf(HEXPLATE)).toEqual({ ability: 0, ultimate: 30, basic: 0, summonerSpell: 0 })
  })

  it('Lança de Shojin: 25 só em Q, W e E', () => {
    expect(hasteOf(SHOJIN)).toEqual({ ability: 0, ultimate: 0, basic: 25, summonerSpell: 0 })
  })

  it('bônus que depende de situação não entra na conta', () => {
    expect(hasteOf(IMPERIAL_MANDATE).ability).toBe(15)
    expect(hasteOf(FLOWING_WATER).ability).toBe(10)
  })
})

describe('aceleração somada do inimigo', () => {
  it('soma os atributos dos itens', () => {
    const total = totalHaste({ itemIds: [IONIAN_BOOTS, LOCKET, HEXPLATE], itemHaste, level: 1 })
    expect(total).toEqual({ ability: 20, ultimate: 30, basic: 0, summonerSpell: 10 })
  })

  it('passiva única de item repetido conta uma vez', () => {
    const total = totalHaste({ itemIds: [IONIAN_BOOTS, IONIAN_BOOTS], itemHaste, level: 1 })
    expect(total.summonerSpell).toBe(10)
  })

  it('item desconhecido ou espaço vazio não quebra', () => {
    expect(totalHaste({ itemIds: [0, 999999], itemHaste, level: 1 }).ability).toBe(0)
  })

  // https://wiki.leagueoflegends.com/en-us/Transcendence
  it('Transcendence: 5 no nível 5 e mais 5 no nível 8', () => {
    const at = (level: number): number =>
      totalHaste({ itemIds: [], itemHaste, level, hasTranscendence: true }).ability
    expect([4, 5, 7, 8, 18].map(at)).toEqual([0, 5, 5, 10, 10])
  })

  // https://wiki.leagueoflegends.com/en-us/Cosmic_Insight
  it('Percepção Cósmica: 18 de feitiço, somados aos das botas', () => {
    const total = totalHaste({
      itemIds: [IONIAN_BOOTS],
      itemHaste,
      level: 1,
      hasCosmicInsight: true
    })
    expect(total.summonerSpell).toBe(28)
  })

  // https://ddragon.leagueoflegends.com/cdn/16.24.1/data/en_US/runesReforged.json
  it('os ids das runas são os do Data Dragon', () => {
    expect([RUNE_TRANSCENDENCE_ID, RUNE_COSMIC_INSIGHT_ID]).toEqual([8210, 8347])
  })
})

describe('itens com recarga no overlay', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.stubGlobal('fetch', async () => ({ json: async () => items }))
  })
  afterEach(() => vi.unstubAllGlobals())

  it('mostra Zhonya com 120 s e Anjo Guardião com 300 s, e ignora item sem recarga', async () => {
    const { buildEnemyCooldownItems } = await import('../../src/shared/item-cooldowns')
    const tracks = await buildEnemyCooldownItems(items.version, [ZHONYA, IONIAN_BOOTS, GUARDIAN_ANGEL])
    expect(tracks.map(({ name, cooldown }) => ({ name, cooldown }))).toEqual([
      { name: "Zhonya's Hourglass", cooldown: 120 },
      { name: 'Guardian Angel', cooldown: 300 }
    ])
  })

  it('sem internet, a lista fica vazia em vez de quebrar', async () => {
    vi.stubGlobal('fetch', async () => {
      throw new Error('sem rede')
    })
    const { buildEnemyCooldownItems } = await import('../../src/shared/item-cooldowns')
    await expect(buildEnemyCooldownItems(items.version, [ZHONYA])).resolves.toEqual([])
  })
})
