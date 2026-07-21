import { EntityTabs } from './EntityTabs'
import { EstimationBlockHeader } from './EstimationBlockHeader'
import { PhaseGrid } from './PhaseGrid'
import { StepDetailsRow } from './StepDetailsRow'
import { CardFooter } from './FormFooter'
import { useEstimationDispatch, useEstimationState } from '../../context/EstimationContext'
import type { EstimationBlock as Block, Phase, Step } from '../../types/estimation'

function StepSection({
  blockId,
  entityId,
  step,
  stepNumber,
  canRemove,
}: {
  blockId: string
  entityId: string
  step: Step
  stepNumber: number
  canRemove: boolean
}) {
  const { errors, phaseTypes } = useEstimationState()
  const dispatch = useEstimationDispatch()
  const stepErrPrefix = `${blockId}.${entityId}.${step.id}`
  const stepErrors: Record<string, string> = {}
  for (const [k, v] of Object.entries(errors)) {
    if (k.startsWith(`${stepErrPrefix}.`)) {
      stepErrors[k.slice(stepErrPrefix.length + 1)] = v
    }
  }

  return (
    <section className="border-b border-portal-border pb-8 last:border-b-0 last:pb-0">
      <StepDetailsRow
        step={step}
        stepNumber={stepNumber}
        errors={stepErrors}
        onChange={(field, value) =>
          dispatch({
            type: 'UPDATE_STEP_FIELD',
            blockId,
            entityId,
            stepId: step.id,
            field,
            value,
          })
        }
        onLabelChange={(key, value) =>
          dispatch({
            type: 'UPDATE_STEP_FIELD_LABEL',
            blockId,
            entityId,
            stepId: step.id,
            key,
            value,
          })
        }
        onAmountModeChange={(manual) =>
          dispatch({
            type: 'SET_STEP_AMOUNT_MODE',
            blockId,
            entityId,
            stepId: step.id,
            amountMode: manual ? 'manual' : 'automatic',
          })
        }
        onBlurRecompute={() =>
          dispatch({
            type: 'RECOMPUTE_STEP',
            blockId,
            entityId,
            stepId: step.id,
          })
        }
        onRemove={
          canRemove
            ? () =>
                dispatch({
                  type: 'REMOVE_STEP',
                  blockId,
                  entityId,
                  stepId: step.id,
                })
            : undefined
        }
      />
      <PhaseGrid
        step={step}
        phaseTypes={phaseTypes}
        errorPrefix={stepErrPrefix}
        errors={errors}
        onChangePhase={(phaseId, patch) =>
          dispatch({
            type: 'UPDATE_PHASE',
            blockId,
            entityId,
            stepId: step.id,
            phaseId,
            patch: patch as Partial<Phase>,
          })
        }
        onAddPhase={(count) =>
          dispatch({
            type: 'ADD_PHASE',
            blockId,
            entityId,
            stepId: step.id,
            count,
          })
        }
        onRemovePhase={(phaseId) =>
          dispatch({
            type: 'REMOVE_PHASE',
            blockId,
            entityId,
            stepId: step.id,
            phaseId,
          })
        }
      />
    </section>
  )
}

export function EstimationBlockView({
  block,
  appendixLabel,
  siteSubtitle,
  showSubmit,
  onSubmit,
  onCancel,
  submitting,
  isEditing,
}: {
  block: Block
  appendixLabel: string
  siteSubtitle: string
  showSubmit?: boolean
  onSubmit?: () => void
  onCancel?: () => void
  submitting?: boolean
  isEditing?: boolean
}) {
  const dispatch = useEstimationDispatch()
  const tab =
    block.entityTabs.find((t) => t.entityId === block.activeEntityId) ?? block.entityTabs[0]
  if (!tab) return null

  return (
    <article className="mb-5 rounded-card bg-white px-6 py-7 sm:px-8 sm:py-8">
      <EstimationBlockHeader
        sectorName={block.sectorName}
        appendixLabel={appendixLabel}
        siteSubtitle={siteSubtitle}
      />
      <EntityTabs
        tabs={block.entityTabs.map((t) => ({ id: t.entityId, code: t.entityCode }))}
        activeId={block.activeEntityId}
        onChange={(entityId) =>
          dispatch({ type: 'SET_ACTIVE_ENTITY', blockId: block.id, entityId })
        }
      />
      <div className="mt-2 flex flex-col gap-8">
        {tab.steps.map((step, index) => (
          <StepSection
            key={step.id}
            blockId={block.id}
            entityId={tab.entityId}
            step={step}
            stepNumber={index + 1}
            canRemove={tab.steps.length > 1}
          />
        ))}
      </div>
      <CardFooter
        stepCount={tab.steps.length}
        showSubmit={showSubmit}
        submitting={submitting}
        isEditing={isEditing}
        onSubmit={onSubmit}
        onCancel={onCancel}
        onAddStep={() =>
          !submitting &&
          dispatch({ type: 'ADD_STEP', blockId: block.id, entityId: tab.entityId })
        }
      />
    </article>
  )
}
