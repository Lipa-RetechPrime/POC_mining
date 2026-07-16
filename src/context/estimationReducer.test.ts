import { describe, expect, it } from 'vitest'
import { estimationReducer, type EstimationState } from './estimationReducer'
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
})
