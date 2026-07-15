import { describe, expect, it } from 'vitest'
import './../test/mswServer'
import {
  createEstimation,
  getEstimation,
  updateEstimation,
  listEstimations,
} from './estimations'
import { createEmptyEstimation } from '../utils/factories'
import { __resetStoreForTests } from './handlers'

describe('estimations API (MSW)', () => {
  it('creates, loads, and updates an estimation', async () => {
    __resetStoreForTests()
    const draft = createEmptyEstimation('residential-buildings', 'Residential buildings', [
      { id: 'ecl', code: 'ECL', sectorId: 'residential-buildings' },
    ])
    draft.blocks[0].entityTabs[0].steps[0].details = 'Foundation'
    draft.blocks[0].entityTabs[0].steps[0].manpower = 1
    draft.blocks[0].entityTabs[0].steps[0].qrts = 1
    draft.blocks[0].entityTabs[0].steps[0].unitCost = 10
    draft.blocks[0].entityTabs[0].steps[0].amount = 10
    draft.blocks[0].entityTabs[0].steps[0].phases = [
      {
        id: 'ph-1',
        phaseType: 'C1',
        calculationMode: 'manual',
        value: 10,
        percentage: null,
      },
    ]

    const created = await createEstimation(draft)
    expect(created.id).toBeTruthy()

    const listed = await listEstimations()
    expect(listed.some((e) => e.id === created.id)).toBe(true)

    const loaded = await getEstimation(created.id!)
    expect(loaded.blocks[0].entityTabs[0].steps[0].details).toBe('Foundation')

    loaded.blocks[0].entityTabs[0].steps[0].details = 'Updated'
    const updated = await updateEstimation(created.id!, loaded)
    expect(updated.blocks[0].entityTabs[0].steps[0].details).toBe('Updated')
  })
})
