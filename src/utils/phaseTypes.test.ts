import { describe, expect, it } from 'vitest'
import {
  availablePhaseTypes,
  buildPhaseTypeCatalog,
  CONSTRUCTION_PHASE_TYPES_COUNT,
  FALLBACK_PHASE_TYPES,
  PHASE_TYPE_COUNT,
  PRODUCTION_PHASE_TYPES_COUNT,
} from './phaseTypes'

describe('phaseTypes master catalog', () => {
  it('has C1–C2 construction and P1–P20 production phases by default', () => {
    expect(FALLBACK_PHASE_TYPES).toHaveLength(PHASE_TYPE_COUNT)
    expect(buildPhaseTypeCatalog()).toHaveLength(PHASE_TYPE_COUNT)
    const c = FALLBACK_PHASE_TYPES.filter((t) => t.code.startsWith('C'))
    const p = FALLBACK_PHASE_TYPES.filter((t) => t.code.startsWith('P'))
    expect(c).toHaveLength(CONSTRUCTION_PHASE_TYPES_COUNT)
    expect(p).toHaveLength(PRODUCTION_PHASE_TYPES_COUNT)
    expect(c[0]).toEqual({ code: 'C1', label: 'C1' })
    expect(c[1]).toEqual({ code: 'C2', label: 'C2' })
    expect(p[0]).toEqual({ code: 'P1', label: 'P1' })
    expect(p[19]).toEqual({ code: 'P20', label: 'P20' })
  })

  it('supports extending the construction series count later', () => {
    const catalog = buildPhaseTypeCatalog({ constructionCount: 4 })
    expect(catalog.filter((t) => t.code.startsWith('C'))).toEqual([
      { code: 'C1', label: 'C1' },
      { code: 'C2', label: 'C2' },
      { code: 'C3', label: 'C3' },
      { code: 'C4', label: 'C4' },
    ])
  })
})

describe('availablePhaseTypes', () => {
  const catalog = buildPhaseTypeCatalog()

  it('shows used types as disabled except the current selection', () => {
    const available = availablePhaseTypes(catalog, ['C1', 'P1'], 'P1')
    expect(available.map((t) => t.code)).toContain('C1')
    expect(available.map((t) => t.code)).toContain('P1')
    expect(available.map((t) => t.code)).toContain('C2')
    expect(available.find((t) => t.code === 'C1')?.disabled).toBe(true)
    expect(available.find((t) => t.code === 'P1')?.disabled).toBe(false)
  })

  it('disables earlier options after C2 is chosen', () => {
    const available = availablePhaseTypes(catalog, [], 'C2')
    expect(available.find((t) => t.code === 'C1')).toEqual({
      code: 'C1',
      label: 'C1',
      disabled: true,
    })
    expect(available.find((t) => t.code === 'C2')).toEqual({
      code: 'C2',
      label: 'C2',
      disabled: false,
    })
  })

  it('disables earlier options after P3 is chosen', () => {
    const available = availablePhaseTypes(catalog, [], 'P3')
    expect(available.find((t) => t.code === 'P1')?.disabled).toBe(true)
    expect(available.find((t) => t.code === 'P2')?.disabled).toBe(true)
    expect(available.find((t) => t.code === 'P3')?.disabled).toBe(false)
    expect(available.find((t) => t.code === 'P4')?.disabled).toBe(false)
  })

  it('disables options below a previous phase selection', () => {
    const available = availablePhaseTypes(catalog, ['P3'], '', ['P3'])
    expect(available.map((t) => t.code)).toContain('P3')
    expect(available.find((t) => t.code === 'P3')?.disabled).toBe(true)
    expect(available.find((t) => t.code === 'P1')?.disabled).toBe(true)
    expect(available.find((t) => t.code === 'P2')?.disabled).toBe(true)
    expect(available.find((t) => t.code === 'P4')?.disabled).toBe(false)
  })

  it('combines previous and current phase when disabling options', () => {
    const used = ['P3', 'P5']
    const available = availablePhaseTypes(catalog, used, 'P5', ['P3'])
    expect(available.find((t) => t.code === 'P1')?.disabled).toBe(true)
    expect(available.find((t) => t.code === 'P2')?.disabled).toBe(true)
    expect(available.find((t) => t.code === 'P3')?.disabled).toBe(true)
    expect(available.find((t) => t.code === 'P4')?.disabled).toBe(true)
    expect(available.find((t) => t.code === 'P5')?.disabled).toBe(false)
    expect(available.find((t) => t.code === 'P6')?.disabled).toBe(false)
  })

  it('disables options below P7 when an earlier phase is edited to P7', () => {
    const used = ['P7', 'P5']
    const available = availablePhaseTypes(catalog, used, 'P5', ['P7'])
    expect(available.find((t) => t.code === 'P1')?.disabled).toBe(true)
    expect(available.find((t) => t.code === 'P6')?.disabled).toBe(true)
    expect(available.find((t) => t.code === 'P7')?.disabled).toBe(true)
    expect(available.find((t) => t.code === 'P8')?.disabled).toBe(false)
  })
})
