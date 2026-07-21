import { useState } from 'react'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { PhaseCard } from './PhaseCard'
import { canAddPhase, FALLBACK_PHASE_TYPES } from '../../utils/phaseTypes'
import { phaseAmountSumError } from '../../utils/validation'
import type { Phase, PhaseTypeCode, PhaseTypeMaster, Step } from '../../types/estimation'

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
  onAddPhase: (count: number) => void
  onRemovePhase: (phaseId: string) => void
}) {
  const catalog = phaseTypes.length > 0 ? phaseTypes : FALLBACK_PHASE_TYPES
  const usedTypes = step.phases.map((p) => p.phaseType)
  const canAdd = canAddPhase(step.phases.length, catalog, usedTypes)
  const [initialCount, setInitialCount] = useState('')
  const parsedInitialCount = Math.floor(Number(initialCount))
  const validInitialCount =
    Number.isFinite(parsedInitialCount) && parsedInitialCount > 0 && parsedInitialCount <= catalog.length
  const sumError =
    phaseAmountSumError(step) ?? errors[`${errorPrefix}.phaseAmountSum`] ?? null

  return (
    <section>
      <div className="mb-4">
        <div className="min-w-0">
          <h4 className="text-[15px] font-semibold text-portal-title">Phasing of Investment</h4>
          <p className="mt-1 text-sm font-normal text-portal-subtitle">
            Define the cash flows for each phase of the investment
          </p>
          {sumError ? (
            <p className="mt-1.5 text-sm text-red-600" role="alert">
              {sumError}
            </p>
          ) : null}
        </div>
      </div>
      {step.phases.length === 0 ? (
        <div className="flex max-w-md items-end gap-3">
          <Input
            label="Number of phase blocks"
            type="number"
            min={1}
            max={catalog.length}
            value={initialCount}
            onChange={(event) => setInitialCount(event.target.value)}
          />
          <Button
            variant="primary"
            disabled={!validInitialCount}
            onClick={() => {
              onAddPhase(parsedInitialCount)
              setInitialCount('')
            }}
          >
            Add phase blocks
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-x-5 gap-y-6 sm:grid-cols-2 xl:grid-cols-4">
            {step.phases.map((phase) => {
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
                errors={{}}
                canRemove
                onChange={(patch) => onChangePhase(phase.id, patch)}
                onRemove={() => onRemovePhase(phase.id)}
              />
            </div>
          )
            })}
          </div>
          <div className="mt-6 flex justify-end">
            <Button variant="secondary" disabled={!canAdd} onClick={() => onAddPhase(4)}>
              + Add 4 phase blocks
            </Button>
          </div>
        </>
      )}
    </section>
  )
}
