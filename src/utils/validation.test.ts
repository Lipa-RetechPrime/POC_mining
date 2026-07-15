import { describe, expect, it } from 'vitest'
import { validateEstimation } from './validation'
import { createEmptyEstimation } from './factories'

describe('validation', () => {
  it('requires details and phase type', () => {
    const entities = [
      { id: 'ecl', code: 'ECL', sectorId: 'residential-buildings' },
      { id: 'mdo', code: 'MDO', sectorId: 'residential-buildings' },
    ]
    const estimation = createEmptyEstimation(
      'residential-buildings',
      'Residential buildings',
      entities,
    )
    const errors = validateEstimation(estimation)
    expect(Object.keys(errors).length).toBeGreaterThan(0)
  })

  it('requires automatic percentages to sum to 1', () => {
    const entities = [{ id: 'ecl', code: 'ECL', sectorId: 'residential-buildings' }]
    const estimation = createEmptyEstimation(
      'residential-buildings',
      'Residential buildings',
      entities,
    )
    const step = estimation.blocks[0].entityTabs[0].steps[0]
    step.details = 'Works'
    step.manpower = 1
    step.qrts = 1
    step.unitCost = 100
    step.amount = 100
    step.phases = [
      {
        id: 'a',
        phaseType: 'C1',
        calculationMode: 'automatic',
        percentage: 0.2,
        value: 20,
      },
      {
        id: 'b',
        phaseType: 'C2',
        calculationMode: 'automatic',
        percentage: 0.3,
        value: 30,
      },
    ]
    const errors = validateEstimation(estimation)
    expect(Object.values(errors).some((m) => m.includes('sum to 100%'))).toBe(true)
  })

  it('requires phase values to sum to step amount', () => {
    const entities = [{ id: 'ecl', code: 'ECL', sectorId: 'residential-buildings' }]
    const estimation = createEmptyEstimation(
      'residential-buildings',
      'Residential buildings',
      entities,
    )
    const step = estimation.blocks[0].entityTabs[0].steps[0]
    step.details = 'Works'
    step.manpower = 1
    step.qrts = 4
    step.unitCost = 25
    step.amount = 100
    step.phases = [
      {
        id: 'a',
        phaseType: 'C1',
        calculationMode: 'manual',
        percentage: null,
        value: 40,
      },
      {
        id: 'b',
        phaseType: 'C2',
        calculationMode: 'manual',
        percentage: null,
        value: 30,
      },
    ]
    const errors = validateEstimation(estimation)
    expect(Object.values(errors).some((m) => m.includes('sum to Amount'))).toBe(true)
  })

  it('accepts phases that sum to amount', () => {
    const entities = [{ id: 'ecl', code: 'ECL', sectorId: 'residential-buildings' }]
    const estimation = createEmptyEstimation(
      'residential-buildings',
      'Residential buildings',
      entities,
    )
    const step = estimation.blocks[0].entityTabs[0].steps[0]
    step.details = 'Works'
    step.manpower = 1
    step.qrts = 4
    step.unitCost = 25
    step.amount = 100
    step.phases = [
      {
        id: 'a',
        phaseType: 'C1',
        calculationMode: 'manual',
        percentage: null,
        value: 40,
      },
      {
        id: 'b',
        phaseType: 'C2',
        calculationMode: 'automatic',
        percentage: 0.6,
        value: 60,
      },
    ]
    const errors = validateEstimation(estimation)
    expect(Object.values(errors).some((m) => m.includes('sum to Amount'))).toBe(false)
    expect(Object.values(errors).some((m) => m.includes('sum to 100%'))).toBe(false)
  })

  it('flags duplicate phase types on a step', () => {
    const entities = [{ id: 'ecl', code: 'ECL', sectorId: 'residential-buildings' }]
    const estimation = createEmptyEstimation(
      'residential-buildings',
      'Residential buildings',
      entities,
    )
    const step = estimation.blocks[0].entityTabs[0].steps[0]
    step.details = 'Works'
    step.phases = [
      {
        id: 'a',
        phaseType: 'C1',
        calculationMode: 'manual',
        percentage: null,
        value: 1,
      },
      {
        id: 'b',
        phaseType: 'C1',
        calculationMode: 'manual',
        percentage: null,
        value: 2,
      },
    ]
    const errors = validateEstimation(estimation)
    expect(Object.values(errors).some((m) => m.includes('already used'))).toBe(true)
  })
})
