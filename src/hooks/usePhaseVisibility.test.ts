import { describe, expect, it } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { PHASE_VISIBLE_DEFAULT, usePhaseVisibility } from './usePhaseVisibility'
import type { Phase } from '../types/estimation'

function makePhases(n: number): Phase[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `ph-${i}`,
    phaseType: '',
    calculationMode: 'manual' as const,
    value: null,
    percentage: null,
  }))
}

describe('usePhaseVisibility', () => {
  it('shows all phases when at or under the default', () => {
    const { result } = renderHook(() => usePhaseVisibility(makePhases(PHASE_VISIBLE_DEFAULT)))
    expect(result.current.visible).toHaveLength(PHASE_VISIBLE_DEFAULT)
    expect(result.current.needsToggle).toBe(false)
  })

  it('collapses to 12 and toggles show more / less when over default', () => {
    const { result } = renderHook(() => usePhaseVisibility(makePhases(15)))
    expect(result.current.needsToggle).toBe(true)
    expect(result.current.visible).toHaveLength(12)
    expect(result.current.hiddenCount).toBe(3)

    act(() => result.current.showMore())
    expect(result.current.visible).toHaveLength(15)

    act(() => result.current.showLess())
    expect(result.current.visible).toHaveLength(12)
  })
})
