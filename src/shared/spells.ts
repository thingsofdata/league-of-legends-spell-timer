import type { SummonerSpellInfo } from './types'

/**
 * Cooldowns base (segundos) no Summoner's Rift. Conferidos em dez/2026 (patch 16.24 / 26.24)
 * no summoner.json do Data Dragon e na wiki do LoL (wiki.leagueoflegends.com):
 * Purificar, Exaurir e Fantasma 240s desde V14.10; Teleporte 300s desde V25.S1.1.
 * Ao abrir a partida, `syncSummonerSpellCooldowns` troca estes valores pelos do Data Dragon.
 * Golpear: o ddragon traz 15s (tempo entre usos); o que importa no timer e a recarga de 90s.
 */
export const SUMMONER_SPELLS: Record<number, SummonerSpellInfo> = {
  1: { id: 1, key: 'SummonerBoost', name: 'Purificar', cooldown: 240, iconFile: 'SummonerBoost.png' },
  3: { id: 3, key: 'SummonerExhaust', name: 'Exaurir', cooldown: 240, iconFile: 'SummonerExhaust.png' },
  4: { id: 4, key: 'SummonerFlash', name: 'Flash', cooldown: 300, iconFile: 'SummonerFlash.png' },
  6: { id: 6, key: 'SummonerHaste', name: 'Fantasma', cooldown: 240, iconFile: 'SummonerHaste.png' },
  7: { id: 7, key: 'SummonerHeal', name: 'Curar', cooldown: 240, iconFile: 'SummonerHeal.png' },
  11: { id: 11, key: 'SummonerSmite', name: 'Golpear', cooldown: 90, iconFile: 'SummonerSmite.png' },
  12: { id: 12, key: 'SummonerTeleport', name: 'Teleportar', cooldown: 300, iconFile: 'SummonerTeleport.png' },
  13: { id: 13, key: 'SummonerMana', name: 'Clarão', cooldown: 240, iconFile: 'SummonerMana.png' },
  14: { id: 14, key: 'SummonerDot', name: 'Incendiar', cooldown: 180, iconFile: 'SummonerDot.png' },
  21: { id: 21, key: 'SummonerBarrier', name: 'Barreira', cooldown: 180, iconFile: 'SummonerBarrier.png' },
  32: { id: 32, key: 'SummonerSnowball', name: 'Bola de Neve', cooldown: 80, iconFile: 'SummonerSnowball.png' }
}

/** Spells cujo CD do ddragon nao e o que o timer deve usar. */
const KEEP_STATIC_COOLDOWN = new Set([11])

const syncedVersions = new Set<string>()

/** Atualiza os CDs base com o summoner.json do Data Dragon da versao atual. */
export async function syncSummonerSpellCooldowns(version: string): Promise<void> {
  if (syncedVersions.has(version)) return
  try {
    const data = (await fetch(
      `https://ddragon.leagueoflegends.com/cdn/${version}/data/en_US/summoner.json`
    ).then((r) => r.json())) as {
      data: Record<string, { key?: string; cooldown?: number[] }>
    }
    for (const entry of Object.values(data.data)) {
      const id = Number(entry.key)
      const local = SUMMONER_SPELLS[id]
      if (!local || KEEP_STATIC_COOLDOWN.has(id)) continue
      const cd = Number(entry.cooldown?.[0])
      if (Number.isFinite(cd) && cd > 0) local.cooldown = Math.round(cd)
    }
    syncedVersions.add(version)
  } catch {
    // Sem rede: fica a tabela local acima
  }
}

/** Teleporte vira Teleporte Irrestrito aos 10:00 (wiki.leagueoflegends.com). */
export const UNLEASHED_TELEPORT_AT_SEC = 600

/**
 * CD do Teleporte Irrestrito: 330 a 240s conforme o nivel (wiki.leagueoflegends.com).
 * A wiki nao diz como o valor varia entre os niveis; aqui e linear do nivel 1 ao 18 (estimativa).
 */
export function unleashedTeleportCooldown(level: number): number {
  const lv = Math.max(1, Math.min(18, Math.floor(level) || 1))
  return Math.round(330 - (90 * (lv - 1)) / 17)
}

/** Aplica Teleporte Irrestrito e haste de feitico de invocador ao CD da spell. */
export function summonerSpellWithHaste(
  spell: SummonerSpellInfo,
  options: { summonerSpellHaste: number; level: number; gameTimeSec: number | null }
): SummonerSpellInfo {
  let base = spell.cooldown
  if (
    spell.key === 'SummonerTeleport' &&
    options.gameTimeSec != null &&
    options.gameTimeSec >= UNLEASHED_TELEPORT_AT_SEC
  ) {
    base = unleashedTeleportCooldown(options.level)
  }
  const haste = Math.max(0, options.summonerSpellHaste || 0)
  const cooldown = base > 0 ? Math.max(1, Math.ceil(base / (1 + haste / 100))) : base
  return { ...spell, cooldown }
}

export function getSummonerSpell(id: number): SummonerSpellInfo {
  const known = SUMMONER_SPELLS[id]
  if (known) return { ...known }
  return {
    id,
    key: `Unknown${id}`,
    name: `Spell ${id}`,
    cooldown: 300,
    iconFile: 'SummonerFlash.png'
  }
}

export function spellIconUrl(ddragonVersion: string, iconFile: string): string {
  return `https://ddragon.leagueoflegends.com/cdn/${ddragonVersion}/img/spell/${iconFile}`
}

export function championIconUrl(ddragonVersion: string, championKey: string): string {
  return `https://ddragon.leagueoflegends.com/cdn/${ddragonVersion}/img/champion/${championKey}.png`
}
