import { useEffect, useState } from 'react'

export const DEFAULT_COUNTDOWN_SECONDS = 25 * 60

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds))
  const minutes = Math.floor(clamped / 60)
  const seconds = clamped % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function useCountdown(initialSeconds: number = DEFAULT_COUNTDOWN_SECONDS) {
  const [remaining, setRemaining] = useState(initialSeconds)

  useEffect(() => {
    const startedAt = Date.now()
    const id = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000)
      const next = Math.max(0, initialSeconds - elapsed)
      setRemaining(next)
      if (next <= 0) window.clearInterval(id)
    }, 1000)
    return () => window.clearInterval(id)
  }, [initialSeconds])

  return {
    remaining,
    label: formatCountdown(remaining),
    isExpired: remaining <= 0,
  }
}
