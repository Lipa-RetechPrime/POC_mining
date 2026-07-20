import { describe, expect, it } from 'vitest'
import { createInitialState, estimationReducer, type EstimationState } from './estimationReducer'
import { createEmptyEstimation } from '../utils/factories'

describe('estimationReducer', () => {
  it('clears errors and status on SET_ACTIVE_ENTITY', () => {
    const estimation = createEmptyEstimation('residential-buildings', 'Residential buildings', [
      { id: 'ecl', code: 'ECL', sectorId: 'residential-buildings' },
      { id: 'mdo', code: 'MDO', sectorId: 'residential-buildings' },
    ])

    const initialState: EstimationState = {
      estimation,
      errors: { 'some.field': 'Required' },
      status: 'error',
      statusMessage: 'Fix validation errors before submitting',
      entitiesBySector: {},
      phaseTypes: [],
    }

    const nextState = estimationReducer(initialState, {
      type: 'SET_ACTIVE_ENTITY',
      blockId: estimation.blocks[0].id,
      entityId: 'mdo',
    })

    expect(nextState.errors).toEqual({})
    expect(nextState.status).toBe('idle')
    expect(nextState.statusMessage).toBe('')
    expect(nextState.estimation.blocks[0].activeEntityId).toBe('mdo')
  })

  it('clears later phase types that become out of order', () => {
    const estimation = createEmptyEstimation('residential-buildings', 'Residential buildings', [
      { id: 'ecl', code: 'ECL', sectorId: 'residential-buildings' },
    ])
    const block = estimation.blocks[0]
    const step = block.entityTabs[0].steps[0]
    step.phases = [
      { id: 'phase-1', phaseType: 'P3', calculationMode: 'manual', value: null, percentage: null },
      { id: 'phase-2', phaseType: 'P8', calculationMode: 'manual', value: null, percentage: null },
    ]
    const initialState: EstimationState = {
      estimation,
      errors: {},
      status: 'idle',
      statusMessage: '',
      entitiesBySector: {},
      phaseTypes: [],
    }

    const nextState = estimationReducer(initialState, {
      type: 'UPDATE_PHASE',
      blockId: block.id,
      entityId: 'ecl',
      stepId: step.id,
      phaseId: 'phase-1',
      patch: { phaseType: 'P9' },
    })

    expect(nextState.estimation.blocks[0].entityTabs[0].steps[0].phases).toMatchObject([
      { phaseType: 'P9' },
      { phaseType: '' },
    ])
  })

  it('clears a field error when the field changes', () => {
    const estimation = createEmptyEstimation('residential-buildings', 'Residential buildings', [
      { id: 'ecl', code: 'ECL', sectorId: 'residential-buildings' },
    ])
    const block = estimation.blocks[0]
    const step = block.entityTabs[0].steps[0]
    const fieldKey = `${block.id}.ecl.${step.id}.details`
    const initialState = {
      ...createInitialState(estimation),
      errors: {
        [fieldKey]: 'Details are required',
        [`${block.id}.ecl.${step.id}.manpower`]: 'Enter a valid non-negative number',
      },
    }

    const nextState = estimationReducer(initialState, {
      type: 'UPDATE_STEP_FIELD',
      blockId: block.id,
      entityId: 'ecl',
      stepId: step.id,
      field: 'details',
      value: 'New details',
    })

    expect(nextState.errors[fieldKey]).toBeUndefined()
    expect(nextState.errors[`${block.id}.ecl.${step.id}.manpower`]).toBe(
      'Enter a valid non-negative number',
    )
  })

  it('clears a phase field error when the phase changes', () => {
    const estimation = createEmptyEstimation('residential-buildings', 'Residential buildings', [
      { id: 'ecl', code: 'ECL', sectorId: 'residential-buildings' },
    ])
    const block = estimation.blocks[0]
    const step = block.entityTabs[0].steps[0]
    const phase = step.phases[0]
    const fieldKey = `${block.id}.ecl.${step.id}.${phase.id}.phaseType`
    const initialState = {
      ...createInitialState(estimation),
      errors: { [fieldKey]: 'Select a phase' },
    }

    const nextState = estimationReducer(initialState, {
      type: 'UPDATE_PHASE',
      blockId: block.id,
      entityId: 'ecl',
      stepId: step.id,
      phaseId: phase.id,
      patch: { phaseType: 'P1' },
    })

    expect(nextState.errors[fieldKey]).toBeUndefined()
  })
})
