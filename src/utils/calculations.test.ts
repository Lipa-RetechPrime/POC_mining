import { describe, expect, it } from 'vitest'
import {
  automaticPercentagesSumTo100,
  computeAmount,
  computeAutomaticValue,
} from './calculations'

describe('calculations', () => {
  it('computes amount as qrts × unitCost', () => {
    expect(computeAmount(4, 2.5)).toBe(10)
    expect(computeAmount(10, 3)).toBe(30)
  })

  it('computes automatic value from percent (0–100 scale)', () => {
    expect(computeAutomaticValue(100, 20)).toBe(20)
    expect(computeAutomaticValue(100, 6.8)).toBe(6.8)
  })

  it('sums automatic percentages to 100', () => {
    expect(automaticPercentagesSumTo100([20, 80])).toBe(true)
    expect(automaticPercentagesSumTo100([2, 5, 6.8])).toBe(false)
    expect(automaticPercentagesSumTo100([20, 30])).toBe(false)
  })
})
