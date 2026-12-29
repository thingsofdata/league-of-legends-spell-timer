import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import summoners from '../fixtures/ddragon-summoner.json'

const FLASH = 4
const SMITE = 11
const HEAL = 7

beforeEach(() => vi.resetModules())
afterEach(() => vi.unstubAllGlobals())

const loadSpells = () => import('../../src/shared/spells')

it('a tabela embutida bate com o Data Dragon, menos no Golpear', async () => {
  const { SUMMONER_SPELLS } = await loadSpells()
  const official = Object.fromEntries(
    Object.values(summoners.data).map((entry) => [entry.key, entry.cooldown[0]])
  )
  for (const spell of Object.values(SUMMONER_SPELLS)) {
    if (spell.id === SMITE) continue
    expect(spell.cooldown, spell.key).toBe(official[String(spell.id)])
  }
})

it('quando a Riot muda a recarga em um patch, o app passa a usar a nova', async () => {
  const changed = structuredClone(summoners)
  changed.data.SummonerHeal.cooldown = [255]
  vi.stubGlobal('fetch', async () => ({ json: async () => changed }))
  const { getSummonerSpell, syncSummonerSpellCooldowns } = await loadSpells()
  await syncSummonerSpellCooldowns('99.1.1')
  expect(getSummonerSpell(HEAL).cooldown).toBe(255)
})

// https://wiki.leagueoflegends.com/en-us/Smite: 15 s entre usos, 90 s para recarregar.
it('o Golpear continua com os 90 s da recarga, e não os 15 s entre usos', async () => {
  vi.stubGlobal('fetch', async () => ({ json: async () => summoners }))
  const { getSummonerSpell, syncSummonerSpellCooldowns } = await loadSpells()
  await syncSummonerSpellCooldowns(summoners.version)
  expect(getSummonerSpell(SMITE).cooldown).toBe(90)
})

it('sem internet, fica a tabela embutida', async () => {
  vi.stubGlobal('fetch', async () => {
    throw new Error('sem rede')
  })
  const { getSummonerSpell, syncSummonerSpellCooldowns } = await loadSpells()
  await syncSummonerSpellCooldowns('99.1.1')
  expect(getSummonerSpell(FLASH).cooldown).toBe(300)
})
