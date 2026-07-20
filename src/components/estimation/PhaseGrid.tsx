import { useState } from 'react'
import { Button } from '../ui/Button'
import { PhaseCard } from './PhaseCard'
import { AddPhaseModal } from './AddPhaseModal'
import {
  PHASE_VISIBLE_DEFAULT,
  usePhaseVisibility,
} from '../../hooks/usePhaseVisibility'
import {
  phaseValuesSumToAmount,
  resolvePhaseValue,
} from '../../utils/calculations'
import { canAddPhase, FALLBACK_PHASE_TYPES } from '../../utils/phaseTypes'
import type { Phase, PhaseTypeCode, PhaseTypeMaster, Step } from '../../types/estimation'

function phasesHaveValues(step: Step): boolean {
  return (
    step.phases.length > 0 &&
    step.phases.every((phase) =>
      phase.calculationMode === 'manual'
        ? phase.value !== null && !Number.isNaN(phase.value)
        : phase.percentage !== null && !Number.isNaN(phase.percentage),
    )
  )
}

function livePhaseAmountSumError(step: Step): string | null {
  if (!phasesHaveValues(step)) return null
  if (phaseValuesSumToAmount(step.phases, step.amount)) return null
  const sum = step.phases.reduce(
    (acc, phase) => acc + resolvePhaseValue(phase, step.amount),
    0,
  )
  return `Phase values must sum to Amount (${step.amount.toFixed(2)}); current sum is ${sum.toFixed(2)}`
}

export function PhaseGrid({
  step,
  phaseTypes,
  errorPrefix,
  errors,
  onChangePhase,
  onAddPhase,
  onRemovePhase,
}: {
  step: Step
  phaseTypes: PhaseTypeMaster[]
  errorPrefix: string
  errors: Record<string, string>
  onChangePhase: (phaseId: string, patch: Partial<Phase>) => void
  onAddPhase: () => void
  onRemovePhase: (phaseId: string) => void
}) {
  const catalog = phaseTypes.length > 0 ? phaseTypes : FALLBACK_PHASE_TYPES
  const usedTypes = step.phases.map((p) => p.phaseType)
  const canAdd = canAddPhase(step.phases.length, catalog, usedTypes)
  const { visible, total, needsToggle, expanded, showMore, showLess, setExpanded } =
    usePhaseVisibility(step.phases)
  const [modalOpen, setModalOpen] = useState(false)

  const phaseErrors = (phaseId: string) => ({
    phaseType: errors[`${errorPrefix}.${phaseId}.phaseType`],
    value: errors[`${errorPrefix}.${phaseId}.value`],
    percentage: errors[`${errorPrefix}.${phaseId}.percentage`],
  })

  const phaseAmountSumError = phasesHaveValues(step)
    ? livePhaseAmountSumError(step)
    : (errors[`${errorPrefix}.phaseAmountSum`] ?? null)

  function handleAddPhaseClick() {
    if (!canAdd) return
    if (step.phases.length >= PHASE_VISIBLE_DEFAULT) {
      onAddPhase()
      setExpanded(true)
      setModalOpen(true)
      return
    }
    onAddPhase()
  }

  function handleAddAnotherInModal() {
    if (!canAdd) return
    onAddPhase()
    setExpanded(true)
  }

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h4 className="text-[15px] font-semibold text-portal-title">Phasing of Investment</h4>
          <p className="mt-1 text-sm font-normal text-portal-subtitle">
            Define the cash flows for each phase of the investment
          </p>
          {errors[`${errorPrefix}.percentSum`] ? (
            <p className="mt-1.5 text-sm text-red-600" role="alert">
              {errors[`${errorPrefix}.percentSum`]}
            </p>
          ) : null}
          {phaseAmountSumError ? (
            <p className="mt-1.5 text-sm text-red-600" role="alert">
              {phaseAmountSumError}
            </p>
          ) : null}
        </div>
        <Button
          variant="primary"
          className="shrink-0"
          disabled={!canAdd}
          onClick={handleAddPhaseClick}
        >
          + Add New Phase
        </Button>
      </div>

      {needsToggle ? (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-portal-muted" aria-live="polite">
            Showing {visible.length} of {total} results
          </p>
          {expanded ? (
            <Button variant="outline" className="shrink-0" onClick={showLess}>
              Show less
            </Button>
          ) : (
            <Button variant="outline" className="shrink-0" onClick={showMore}>
              Show more
            </Button>
          )}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-x-5 gap-y-6 sm:grid-cols-2 xl:grid-cols-4">
        {visible.map((phase) => {
          const phaseIndex = step.phases.findIndex((p) => p.id === phase.id)
          const previousTypes = step.phases
            .slice(0, phaseIndex)
            .map((p) => p.phaseType)

          return (
            <div key={phase.id} className="min-w-0">
              <PhaseCard
                phase={phase}
                stepAmount={step.amount}
                phaseTypes={catalog}
                usedTypes={usedTypes as Array<PhaseTypeCode | ''>}
                previousTypes={previousTypes as Array<PhaseTypeCode | ''>}
                errors={phaseErrors(phase.id)}
                canRemove={step.phases.length > 1}
                onChange={(patch) => onChangePhase(phase.id, patch)}
                onRemove={() => onRemovePhase(phase.id)}
              />
            </div>
          )
        })}
      </div>

      <AddPhaseModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        phases={step.phases}
        stepAmount={step.amount}
        phaseTypes={catalog}
        errorPrefix={errorPrefix}
        errors={errors}
        onChangePhase={onChangePhase}
        onRemovePhase={onRemovePhase}
        onAddAnother={handleAddAnotherInModal}
        canAdd={canAdd}
      />
    </section>
  )
}
