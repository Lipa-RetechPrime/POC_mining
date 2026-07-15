import { describe, expect, it } from 'vitest'
import { formatCountdown } from './useCountdown'

describe('formatCountdown', () => {
  it('formats 25 minutes as 25:00', () => {
    expect(formatCountdown(25 * 60)).toBe('25:00')
  })

  it('pads seconds', () => {
    expect(formatCountdown(65)).toBe('01:05')
  })

  it('clamps at zero', () => {
    expect(formatCountdown(-3)).toBe('00:00')
  })
})
