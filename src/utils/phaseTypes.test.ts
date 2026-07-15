import { describe, expect, it } from 'vitest'
import {
  buildPhaseTypeCatalog,
  FALLBACK_PHASE_TYPES,
  PHASE_TYPE_COUNT,
  PHASE_TYPES_PER_SERIES,
} from './phaseTypes'

describe('phaseTypes master catalog', () => {
  it('has 40 phases with equal C and P series', () => {
    expect(FALLBACK_PHASE_TYPES).toHaveLength(PHASE_TYPE_COUNT)
    expect(buildPhaseTypeCatalog()).toHaveLength(40)
    const c = FALLBACK_PHASE_TYPES.filter((t) => t.code.startsWith('C'))
    const p = FALLBACK_PHASE_TYPES.filter((t) => t.code.startsWith('P'))
    expect(c).toHaveLength(PHASE_TYPES_PER_SERIES)
    expect(p).toHaveLength(PHASE_TYPES_PER_SERIES)
    expect(c[0]).toEqual({ code: 'C1', label: 'C1' })
    expect(c[19]).toEqual({ code: 'C20', label: 'C20' })
    expect(p[0]).toEqual({ code: 'P1', label: 'P1' })
    expect(p[19]).toEqual({ code: 'P20', label: 'P20' })
  })
})
