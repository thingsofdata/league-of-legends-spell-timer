/**
 * Haste a partir de itens (Data Dragon) + runas conhecidas.
 *
 * Formato do item.json (conferido no patch 16.24.1):
 * - Ability Haste geral fica no bloco <stats>: "<attention>15</attention> Ability Haste".
 * - Haste so de ult, so de Q/W/E e de feitico vem como passiva:
 *   "Gain 30 Ultimate Ability Haste." (Hexplate), "Gain 25 Basic Ability Haste." (Shojin),
 *   "Gain 10 Summoner Spell Haste." (Botas Ionianas).
 * Fora do <stats> ha haste condicional (ex.: Cajado Aquafluxo, Mandato Imperial) que nao
 * entra na conta.
 */

export interface HasteBreakdown {
  /** Ability Haste geral (Q/W/E/R e passivas com CD reduzivel). */
  ability: number
  /** Extra so para a ultimate (R). */
  ultimate: number
  /** Extra so para Q/W/E. */
  basic: number
  /** Haste de feitico de invocador. */
  summonerSpell: number
}

export function emptyHaste(): HasteBreakdown {
  return { ability: 0, ultimate: 0, basic: 0, summonerSpell: 0 }
}

const itemHasteCache = new Map<string, Map<number, HasteBreakdown>>()

const STATS_BLOCK_RE = /<stats>([\s\S]*?)<\/stats>/i
const AH_IN_STATS_RE = /(\d+)\s*Ability Haste/gi
const ULT_AH_RE = /Gain\s+(\d+)\s+Ultimate Ability Haste/i
const BASIC_AH_RE = /Gain\s+(\d+)\s+Basic Ability Haste/i
const SUMMONER_HASTE_RE = /Gain\s+(\d+)\s+Summoner Spell Haste/i

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
}

function sumMatches(text: string, re: RegExp): number {
  let total = 0
  re.lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = re.exec(text)) !== null) total += Number(match[1]) || 0
  return total
}

/** Le a haste de um item a partir da descricao do Data Dragon. */
export function parseItemHaste(description: string): HasteBreakdown {
  const desc = description || ''
  const statsHtml = STATS_BLOCK_RE.exec(desc)?.[1] ?? ''
  const rest = stripHtml(desc.replace(STATS_BLOCK_RE, ' '))
  return {
    ability: sumMatches(stripHtml(statsHtml), AH_IN_STATS_RE),
    ultimate: Number(ULT_AH_RE.exec(rest)?.[1]) || 0,
    basic: Number(BASIC_AH_RE.exec(rest)?.[1]) || 0,
    summonerSpell: Number(SUMMONER_HASTE_RE.exec(rest)?.[1]) || 0
  }
}

function hasAnyHaste(h: HasteBreakdown): boolean {
  return h.ability > 0 || h.ultimate > 0 || h.basic > 0 || h.summonerSpell > 0
}

/** Id da runa Transcendence. */
export const RUNE_TRANSCENDENCE_ID = 8210
/** Id da runa Percepcao Cosmica (Cosmic Insight). */
export const RUNE_COSMIC_INSIGHT_ID = 8347

/** Transcendence (patch 26.24): +5 AH no nivel 5 e +5 no nivel 8. */
export function transcendenceAbilityHaste(level: number, hasTranscendence: boolean): number {
  if (!hasTranscendence) return 0
  if (level >= 8) return 10
  if (level >= 5) return 5
  return 0
}

/** Percepcao Cosmica: +18 de haste de feitico de invocador. */
export function cosmicInsightSummonerHaste(hasCosmicInsight: boolean): number {
  return hasCosmicInsight ? 18 : 0
}

export async function loadItemHasteMap(version: string): Promise<Map<number, HasteBreakdown>> {
  const cached = itemHasteCache.get(version)
  if (cached) return cached

  const map = new Map<number, HasteBreakdown>()
  try {
    const data = (await fetch(
      `https://ddragon.leagueoflegends.com/cdn/${version}/data/en_US/item.json`
    ).then((r) => r.json())) as {
      data: Record<string, { description?: string }>
    }

    for (const [id, item] of Object.entries(data.data)) {
      const haste = parseItemHaste(item.description || '')
      if (hasAnyHaste(haste)) map.set(Number(id), haste)
    }
  } catch {
    // Sem tabela de itens: haste de itens fica 0
  }

  itemHasteCache.set(version, map)
  return map
}

/**
 * Soma a haste dos itens. Ability Haste do <stats> soma por copia; as passivas
 * (ult / Q/W/E / feitico) contam uma vez por item, como passivas unicas.
 */
export function hasteFromItems(
  itemIds: number[],
  itemHaste: Map<number, HasteBreakdown>
): HasteBreakdown {
  const total = emptyHaste()
  const seen = new Set<number>()
  for (const id of itemIds) {
    if (!id || id <= 0) continue
    const h = itemHaste.get(id)
    if (!h) continue
    total.ability += h.ability
    if (seen.has(id)) continue
    seen.add(id)
    total.ultimate += h.ultimate
    total.basic += h.basic
    total.summonerSpell += h.summonerSpell
  }
  return total
}

export function totalHaste(options: {
  itemIds: number[]
  itemHaste: Map<number, HasteBreakdown>
  level: number
  hasTranscendence?: boolean
  hasCosmicInsight?: boolean
}): HasteBreakdown {
  const total = hasteFromItems(options.itemIds, options.itemHaste)
  total.ability += transcendenceAbilityHaste(options.level, Boolean(options.hasTranscendence))
  total.summonerSpell += cosmicInsightSummonerHaste(Boolean(options.hasCosmicInsight))
  return total
}
