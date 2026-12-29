import { describe, expect, it } from 'vitest'
import {
  liveClientItemIds,
  liveClientRiotId,
  normalizeRiotId,
  summonerSpellFromLiveClient,
  type LiveClientPlayer,
  type LiveClientSpell
} from '../../src/shared/live-client'
import sample from '../fixtures/live-client-player.json'

const player = sample as LiveClientPlayer

const spell = (key: string, displayName = ''): LiveClientSpell => ({
  displayName,
  rawDisplayName: `GeneratedTip_SummonerSpell_${key}_DisplayName`,
  rawDescription: `GeneratedTip_SummonerSpell_${key}_Description`
})

describe('feitiço lido do cliente do jogo', () => {
  it('lê o exemplo oficial da Riot: Flash e Incendiar', () => {
    const { summonerSpellOne, summonerSpellTwo } = player.summonerSpells!
    expect(summonerSpellFromLiveClient(summonerSpellOne).key).toBe('SummonerFlash')
    expect(summonerSpellFromLiveClient(summonerSpellTwo).key).toBe('SummonerDot')
  })

  it.each([
    ['SummonerExhaust', 'SummonerExhaust'],
    ['SummonerBoost', 'SummonerBoost'],
    ['SummonerHaste', 'SummonerHaste'],
    ['SummonerHeal', 'SummonerHeal'],
    ['SummonerBarrier', 'SummonerBarrier'],
    ['S12_SummonerTeleportUpgrade', 'SummonerTeleport'],
    ['S5_SummonerSmitePlayerGanker', 'SummonerSmite']
  ])('%s vira %s', (raw, key) => {
    expect(summonerSpellFromLiveClient(spell(raw)).key).toBe(key)
  })

  it('sem a chave interna, usa o nome mostrado no jogo em português', () => {
    expect(summonerSpellFromLiveClient({ displayName: 'Exaurir' }).key).toBe('SummonerExhaust')
  })

  it('devolve uma cópia, para o timer de um inimigo não mudar o dos outros', () => {
    const first = summonerSpellFromLiveClient(spell('SummonerFlash'))
    first.cooldown = 1
    expect(summonerSpellFromLiveClient(spell('SummonerFlash')).cooldown).not.toBe(1)
  })
})

describe('nome do jogador', () => {
  it('prefere o Riot ID completo', () => {
    expect(liveClientRiotId({ ...player, riotId: 'Nome#BR1' })).toBe('Nome#BR1')
  })

  it('monta com nome e tag quando o completo não vem', () => {
    const parts = { ...player, riotId: '', riotIdGameName: 'Nome', riotIdTagLine: 'BR1' }
    expect(liveClientRiotId(parts)).toBe('Nome#BR1')
  })

  it('cai no nome de invocador, como no exemplo oficial, e depois no campeão dos bots', () => {
    expect(liveClientRiotId(player)).toBe('Riot Tuxedo')
    expect(liveClientRiotId({ championName: 'Annie', team: 'CHAOS' })).toBe('Annie')
  })

  it('compara sem diferenciar maiúscula nem espaço nas pontas', () => {
    expect(normalizeRiotId('  Nome#BR1 ')).toBe(normalizeRiotId('nome#br1'))
  })
})

it('itens: ignora espaço vazio e jogador sem lista', () => {
  expect(liveClientItemIds({ ...player, items: [{ itemID: 3158 }, { itemID: 0 }] })).toEqual([3158])
  expect(liveClientItemIds({ championName: 'Annie', team: 'CHAOS' })).toEqual([])
})
