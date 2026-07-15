import { describe, expect, it } from 'vitest'
import {
  automaticPercentagesSumToOne,
  computeAmount,
  computeAutomaticValue,
} from './calculations'

describe('calculations', () => {
  it('computes amount as qrts × unitCost', () => {
    expect(computeAmount(4, 2.5)).toBe(10)
    expect(computeAmount(10, 3)).toBe(30)
  })

  it('computes automatic value from decimal percentage', () => {
    expect(computeAutomaticValue(100, 0.2)).toBe(20)
  })

  it('sums automatic percentages to one', () => {
    expect(automaticPercentagesSumToOne([0.2, 0.8])).toBe(true)
    expect(automaticPercentagesSumToOne([0.2, 0.3])).toBe(false)
  })
})
