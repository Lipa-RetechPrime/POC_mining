import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { PhaseCard } from './PhaseCard'
import { FALLBACK_PHASE_TYPES } from '../../utils/phaseTypes'
import type { Phase, PhaseTypeCode, PhaseTypeMaster } from '../../types/estimation'

function PhaseNameChip({ name }: { name: string }) {
  return (
    <span className="inline-flex min-h-9 items-center rounded-[4px] border border-[#D1D5DB] bg-[#F9FAFB] px-3 text-sm font-medium text-[#374151]">
      {name}
    </span>
  )
}

export function AddPhaseModal({
  open,
  onClose,
  phases,
  stepAmount,
  phaseTypes,
  errors,
  errorPrefix,
  onChangePhase,
  onRemovePhase,
  onAddAnother,
  canAdd,
}: {
  open: boolean
  onClose: () => void
  phases: Phase[]
  stepAmount: number
  phaseTypes: PhaseTypeMaster[]
  errorPrefix: string
  errors: Record<string, string>
  onChangePhase: (phaseId: string, patch: Partial<Phase>) => void
  onRemovePhase: (phaseId: string) => void
  onAddAnother: () => void
  canAdd: boolean
}) {
  const catalog = phaseTypes.length > 0 ? phaseTypes : FALLBACK_PHASE_TYPES
  const usedTypes = phases.map((p) => p.phaseType)
  const existing = phases.length > 0 ? phases.slice(0, -1) : []
  const draft = phases.length > 0 ? phases[phases.length - 1] : null

  const draftErrors: Record<string, string> = draft
    ? {
        ...(errors[`${errorPrefix}.${draft.id}.phaseType`]
          ? { phaseType: errors[`${errorPrefix}.${draft.id}.phaseType`] }
          : {}),
        ...(errors[`${errorPrefix}.${draft.id}.value`]
          ? { value: errors[`${errorPrefix}.${draft.id}.value`] }
          : {}),
        ...(errors[`${errorPrefix}.${draft.id}.percentage`]
          ? { percentage: errors[`${errorPrefix}.${draft.id}.percentage`] }
          : {}),
      }
    : {}

  return (
    <Modal
      open={open}
      title="Add Phase"
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Done
          </Button>
          <Button variant="primary" disabled={!canAdd} onClick={onAddAnother}>
            + Add Another Phase
          </Button>
        </>
      }
    >
      <p className="mb-4 text-sm text-portal-subtitle">
        Selected phases are listed by name. Complete the new empty phase below.
      </p>

      {existing.length > 0 ? (
        <div className="mb-5">
          <p className="mb-2 text-xs font-medium text-[#6B7280]">Selected phases</p>
          <div className="flex flex-wrap gap-2">
            {existing.map((phase) => (
              <PhaseNameChip
                key={phase.id}
                name={phase.phaseType ? phase.phaseType : 'Unassigned'}
              />
            ))}
          </div>
        </div>
      ) : null}

      {draft ? (
        <div>
          <p className="mb-2 text-xs font-medium text-[#6B7280]">New phase</p>
          <div className="max-w-sm">
            <PhaseCard
              phase={draft}
              stepAmount={stepAmount}
              phaseTypes={catalog}
              usedTypes={usedTypes as Array<PhaseTypeCode | ''>}
              previousTypes={
                existing.map((p) => p.phaseType) as Array<PhaseTypeCode | ''>
              }
              errors={draftErrors}
              canRemove={phases.length > 1}
              onChange={(patch) => onChangePhase(draft.id, patch)}
              onRemove={() => onRemovePhase(draft.id)}
            />
          </div>
        </div>
      ) : null}
    </Modal>
  )
}
