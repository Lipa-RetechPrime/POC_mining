import type { PhaseTypeCode, PhaseTypeMaster } from '../types/estimation'

/** Construction (C) phase codes currently enabled in the catalog. */
export const CONSTRUCTION_PHASE_TYPES_COUNT = 2
/** Production (P) phase codes in the catalog. */
export const PRODUCTION_PHASE_TYPES_COUNT = 20
/** @deprecated Use CONSTRUCTION_PHASE_TYPES_COUNT / PRODUCTION_PHASE_TYPES_COUNT. */
export const PHASE_TYPES_PER_SERIES = PRODUCTION_PHASE_TYPES_COUNT
export const PHASE_TYPE_COUNT =
  CONSTRUCTION_PHASE_TYPES_COUNT + PRODUCTION_PHASE_TYPES_COUNT

export interface PhaseTypeCatalogOptions {
  constructionCount?: number
  productionCount?: number
}

export function buildPhaseTypeCatalog(
  options: PhaseTypeCatalogOptions = {},
): PhaseTypeMaster[] {
  const constructionCount =
    options.constructionCount ?? CONSTRUCTION_PHASE_TYPES_COUNT
  const productionCount = options.productionCount ?? PRODUCTION_PHASE_TYPES_COUNT
  const catalog: PhaseTypeMaster[] = []
  for (let i = 1; i <= constructionCount; i += 1) {
    const code = `C${i}`
    catalog.push({ code, label: code })
  }
  for (let i = 1; i <= productionCount; i += 1) {
    const code = `P${i}`
    catalog.push({ code, label: code })
  }
  return catalog
}

export const FALLBACK_PHASE_TYPES: PhaseTypeMaster[] = buildPhaseTypeCatalog()

type ParsedPhaseCode = { prefix: 'C' | 'P'; index: number }

export function parsePhaseTypeCode(code: string): ParsedPhaseCode | null {
  const match = code.match(/^([CP])(\d+)$/)
  if (!match) return null
  return { prefix: match[1] as 'C' | 'P', index: Number(match[2]) }
}

export interface PhaseTypeOption extends PhaseTypeMaster {
  disabled: boolean
}

function minSelectableIndexByPrefix(
  previousTypes: Array<PhaseTypeCode | ''>,
  current: PhaseTypeCode | '',
): Partial<Record<'C' | 'P', number>> {
  const minIndexByPrefix: Partial<Record<'C' | 'P', number>> = {}

  for (const code of previousTypes) {
    if (!code) continue
    const parsed = parsePhaseTypeCode(code)
    if (!parsed) continue
    minIndexByPrefix[parsed.prefix] = Math.max(
      minIndexByPrefix[parsed.prefix] ?? 0,
      parsed.index,
    )
  }

  const currentParsed = current ? parsePhaseTypeCode(current) : null
  if (currentParsed) {
    minIndexByPrefix[currentParsed.prefix] = Math.max(
      minIndexByPrefix[currentParsed.prefix] ?? 0,
      currentParsed.index,
    )
  }

  return minIndexByPrefix
}

export function availablePhaseTypes(
  allTypes: PhaseTypeMaster[],
  usedTypes: Array<PhaseTypeCode | ''>,
  current: PhaseTypeCode | '',
  previousTypes: Array<PhaseTypeCode | ''> = [],
): PhaseTypeOption[] {
  const minIndexByPrefix = minSelectableIndexByPrefix(previousTypes, current)

  return allTypes
    .map((t) => {
      const parsed = parsePhaseTypeCode(t.code)
      const minIndex = parsed ? minIndexByPrefix[parsed.prefix] : undefined
      const disabled =
        t.code !== current &&
        (usedTypes.includes(t.code) ||
          (parsed !== null &&
            minIndex !== undefined &&
            minIndex > 0 &&
            parsed.index < minIndex))

      return { ...t, disabled }
    })
}

export function canAddPhase(
  phasesCount: number,
  allTypes: PhaseTypeMaster[],
  _usedTypes: Array<PhaseTypeCode | ''> = [],
): boolean {
  return phasesCount < allTypes.length
}

/** First unused phase type in catalog order (defaults to C1). */
export function nextAvailablePhaseType(
  allTypes: PhaseTypeMaster[] = FALLBACK_PHASE_TYPES,
  usedTypes: Array<PhaseTypeCode | ''> = [],
): PhaseTypeCode {
  const catalog = allTypes.length > 0 ? allTypes : FALLBACK_PHASE_TYPES
  const next = catalog.find((t) => !usedTypes.includes(t.code))
  return next?.code ?? catalog[0]?.code ?? 'C1'
}
