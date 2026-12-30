import { describe, expect, it } from 'vitest'
import { effectiveCooldownSeconds, inferAbilityRanks } from '../../src/shared/abilities'
import {
  UNLEASHED_TELEPORT_AT_SEC,
  getSummonerSpell,
  summonerSpellWithHaste
} from '../../src/shared/spells'

// Tabela "Summoner spell haste" de https://wiki.leagueoflegends.com/en-us/Smite, em segundos com
// decimais. O app mostra segundos inteiros, arredondados para cima.
const WIKI_TABLE = [
  { base: 300, haste: 10, exact: 272.73 },
  { base: 240, haste: 10, exact: 218.18 },
  { base: 180, haste: 10, exact: 163.64 },
  { base: 90, haste: 10, exact: 81.82 },
  { base: 300, haste: 18, exact: 254.24 },
  { base: 240, haste: 18, exact: 203.39 },
  { base: 180, haste: 18, exact: 152.54 },
  { base: 90, haste: 18, exact: 76.27 }
]

describe('recarga com aceleração', () => {
  it.each(WIKI_TABLE)('$base s com $haste de aceleração dá $exact s', ({ base, haste, exact }) => {
    expect(effectiveCooldownSeconds(base, haste)).toBe(Math.ceil(exact))
    const spell = { ...getSummonerSpell(4), cooldown: base }
    const options = { summonerSpellHaste: haste, level: 18, gameTimeSec: null }
    expect(summonerSpellWithHaste(spell, options).cooldown).toBe(Math.ceil(exact))
  })

  it('100 de aceleração corta a recarga pela metade', () => {
    expect(effectiveCooldownSeconds(120, 100)).toBe(60)
  })

  it('sem aceleração, a recarga é a base', () => {
    expect(effectiveCooldownSeconds(120, 0)).toBe(120)
  })

  it('habilidade sem recarga continua sem recarga, para o overlay não contar', () => {
    expect(effectiveCooldownSeconds(0, 50)).toBe(0)
    expect(effectiveCooldownSeconds(Number.NaN, 50)).toBe(0)
  })
})

// https://wiki.leagueoflegends.com/en-us/Teleport: 300 s; aos 10:00 vira Teleporte Irrestrito,
// de 330 a 240 s conforme o nível.
describe('Teleporte', () => {
  const cooldownAt = (gameTimeSec: number | null, level: number): number =>
    summonerSpellWithHaste(getSummonerSpell(12), { summonerSpellHaste: 0, level, gameTimeSec })
      .cooldown

  it('antes dos 10 minutos usa 300 s', () => {
    expect(cooldownAt(9 * 60 + 59, 1)).toBe(300)
  })

  it('a partir dos 10 minutos vai de 330 s no nível 1 a 240 s no 18', () => {
    expect(UNLEASHED_TELEPORT_AT_SEC).toBe(10 * 60)
    expect(cooldownAt(10 * 60, 1)).toBe(330)
    expect(cooldownAt(10 * 60, 18)).toBe(240)
  })

  it('sem o tempo de jogo, como no histórico, fica nos 300 s', () => {
    expect(cooldownAt(null, 18)).toBe(300)
  })

  it('o Flash não muda aos 10 minutos', () => {
    const flash = getSummonerSpell(4)
    const options = { summonerSpellHaste: 0, level: 18, gameTimeSec: 1200 }
    expect(summonerSpellWithHaste(flash, options).cooldown).toBe(flash.cooldown)
  })
})

describe('níveis das habilidades estimados pelo nível do campeão', () => {
  it('a ultimate sobe nos níveis 6, 11 e 16', () => {
    const ranks = [5, 6, 10, 11, 15, 16, 18].map((level) => inferAbilityRanks(level).R)
    expect(ranks).toEqual([0, 1, 1, 2, 2, 3, 3])
  })

  it('no nível 18 tudo está no máximo', () => {
    expect(inferAbilityRanks(18)).toEqual({ Q: 5, W: 5, E: 5, R: 3 })
  })

  it('gasta um ponto por nível, do 1 ao 18', () => {
    for (let level = 1; level <= 18; level++) {
      const { Q, W, E, R } = inferAbilityRanks(level)
      expect(Q + W + E + R, `nível ${level}`).toBe(level)
    }
  })
})
