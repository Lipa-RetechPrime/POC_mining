import { useMemo, useState } from 'react'
import type { Phase } from '../types/estimation'

/** Default number of phase cards shown before Show more. */
export const PHASE_VISIBLE_DEFAULT = 12

export function usePhaseVisibility(phases: Phase[]) {
  const [expanded, setExpanded] = useState(false)
  const total = phases.length
  const needsToggle = total > PHASE_VISIBLE_DEFAULT

  const visible = useMemo(() => {
    if (needsToggle && !expanded) return phases.slice(0, PHASE_VISIBLE_DEFAULT)
    return phases
  }, [phases, expanded, needsToggle])

  return {
    visible,
    total,
    needsToggle,
    expanded,
    hiddenCount: Math.max(0, total - PHASE_VISIBLE_DEFAULT),
    showMore: () => setExpanded(true),
    showLess: () => setExpanded(false),
    setExpanded,
  }
}
