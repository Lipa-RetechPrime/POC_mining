import type { PhaseTypeCode, PhaseTypeMaster } from '../types/estimation'

/** 20 construction (C) + 20 production (P) phase codes from master. */
export const PHASE_TYPE_COUNT = 40
export const PHASE_TYPES_PER_SERIES = 20

export function buildPhaseTypeCatalog(
  perSeries: number = PHASE_TYPES_PER_SERIES,
): PhaseTypeMaster[] {
  const catalog: PhaseTypeMaster[] = []
  for (const prefix of ['C', 'P'] as const) {
    for (let i = 1; i <= perSeries; i += 1) {
      const code = `${prefix}${i}`
      catalog.push({ code, label: code })
    }
  }
  return catalog
}

export const FALLBACK_PHASE_TYPES: PhaseTypeMaster[] = buildPhaseTypeCatalog()

export function availablePhaseTypes(
  allTypes: PhaseTypeMaster[],
  usedTypes: Array<PhaseTypeCode | ''>,
  current: PhaseTypeCode | '',
): PhaseTypeMaster[] {
  return allTypes.filter((t) => t.code === current || !usedTypes.includes(t.code))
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
