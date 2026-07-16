import { describe, expect, it } from 'vitest'
import { collectPhaseColumns, flattenCostItems } from './CostItemsTable'
import type { Estimation, Step } from '../../types/estimation'

const estimation: Estimation = {
  id: 'est-1',
  siteSubtitle: 'Site',
  appendixLabel: 'APPENDIX',
  updatedAt: '2026-07-16T00:00:00.000Z',
  blocks: [
    {
      id: 'blk-1',
      sectorId: 'residential-buildings',
      sectorName: 'Residential buildings',
      activeEntityId: 'ecl',
      entityTabs: [
        {
          entityId: 'ecl',
          entityCode: 'ECL',
          currentStepIndex: 0,
          steps: [
            {
              id: 'step-1',
              details: 'Foundation work',
              fieldLabels: { label1: 'Label 1', label2: 'Label 2', label3: 'Label 3' },
              manpower: 10,
              qrts: 4,
              unitCost: 25,
              amount: 100,
              phases: [
                {
                  id: 'ph-1',
                  phaseType: 'C1',
                  calculationMode: 'manual',
                  value: 100,
                  percentage: null,
                },
              ],
              phasePageIndex: 0,
            },
          ],
        },
        {
          entityId: 'mdo',
          entityCode: 'MDO',
          currentStepIndex: 0,
          steps: [
            {
              id: 'step-2',
              details: '',
              fieldLabels: { label1: 'Label 1', label2: 'Label 2', label3: 'Label 3' },
              manpower: null,
              qrts: 2,
              unitCost: 50,
              amount: 100,
              phases: [
                {
                  id: 'ph-2',
                  phaseType: 'P1',
                  calculationMode: 'manual',
                  value: 100,
                  percentage: null,
                },
                {
                  id: 'ph-3',
                  phaseType: 'P2',
                  calculationMode: 'manual',
                  value: 0,
                  percentage: null,
                },
              ],
              phasePageIndex: 0,
            },
          ],
        },
      ],
    },
  ],
}

describe('flattenCostItems', () => {
  it('flattens cost items across entities for table rows', () => {
    const rows = flattenCostItems([estimation])
    expect(rows).toHaveLength(2)
    expect(rows[0]).toMatchObject({
      estimationId: 'est-1',
      details: 'Foundation work',
      entityCode: 'ECL',
      amount: 100,
    })
    expect(rows[0]?.phases).toHaveLength(1)
    expect(rows[1]).toMatchObject({
      details: 'Untitled Cost Item',
      entityCode: 'MDO',
    })
    expect(rows[1]?.phases).toHaveLength(2)
  })

  it('skips estimations without an id', () => {
    const draft: Estimation = {
      siteSubtitle: 'Site',
      appendixLabel: 'APPENDIX',
      blocks: [],
    }
    expect(flattenCostItems([draft])).toEqual([])
  })
})

describe('collectPhaseColumns', () => {
  it('returns unique phase types in first-seen order', () => {
    const steps: Step[] = [
      {
        id: 's1',
        details: 'A',
        fieldLabels: { label1: 'L1', label2: 'L2', label3: 'L3' },
        manpower: 1,
        qrts: 1,
        unitCost: 1,
        amount: 1,
        phases: [
          { id: 'p1', phaseType: 'C1', calculationMode: 'manual', value: 1, percentage: null },
          { id: 'p2', phaseType: 'P1', calculationMode: 'manual', value: 0, percentage: null },
        ],
        phasePageIndex: 0,
      },
      {
        id: 's2',
        details: 'B',
        fieldLabels: { label1: 'L1', label2: 'L2', label3: 'L3' },
        manpower: 1,
        qrts: 1,
        unitCost: 1,
        amount: 1,
        phases: [
          { id: 'p3', phaseType: 'P1', calculationMode: 'manual', value: 2, percentage: null },
          { id: 'p4', phaseType: 'C2', calculationMode: 'manual', value: 3, percentage: null },
        ],
        phasePageIndex: 0,
      },
    ]
    expect(collectPhaseColumns(steps)).toEqual(['C1', 'P1', 'C2'])
  })
})
