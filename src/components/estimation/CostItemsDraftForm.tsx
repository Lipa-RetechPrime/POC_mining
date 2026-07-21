import { useState } from 'react'
import { StepDetailsRow } from './StepDetailsRow'
import { PhaseGrid } from './PhaseGrid'
import { CardFooter } from './FormFooter'
import { createEmptyPhase, createEmptyStep } from '../../utils/factories'
import { computeAmount, computeAutomaticValue } from '../../utils/calculations'
import { isValid, validateStep } from '../../utils/validation'
import type { FieldErrors, Phase, PhaseTypeMaster, Step } from '../../types/estimation'

function recomputeStep(step: Step): Step {
  if (step.amountMode === 'manual') return step
  const amount = computeAmount(step.qrts, step.unitCost)
  return {
    ...step,
    amount,
    phases: step.phases.map((phase) => {
      if (phase.calculationMode === 'automatic' && phase.percentage !== null) {
        return { ...phase, value: computeAutomaticValue(amount, phase.percentage) }
      }
      return phase
    }),
  }
}

function patchStepField(
  step: Step,
  field: 'details' | 'manpower' | 'qrts' | 'unitCost' | 'amount',
  value: string,
): Step {
  if (field === 'details') return { ...step, details: value }
  const raw = value.trim()
  return { ...step, [field]: raw === '' ? null : Number(raw) }
}

function updateStep(steps: Step[], stepId: string, updater: (step: Step) => Step): Step[] {
  return steps.map((step) => (step.id === stepId ? updater(step) : step))
}

function clearErrors(errors: FieldErrors, keys: string[]): FieldErrors {
  if (!keys.some((key) => key in errors)) return errors
  const next = { ...errors }
  for (const key of keys) delete next[key]
  return next
}

/**
 * Multi cost-item draft form.
 * "+ Add Cost Item" only appends another empty form.
 * "Submit" validates and returns all cost items.
 */
export function CostItemsDraftForm({
  phaseTypes,
  blockId,
  entityId,
  onSubmit,
  onCancel,
  submitLabel = 'Submit',
}: {
  phaseTypes: PhaseTypeMaster[]
  blockId: string
  entityId: string
  onSubmit: (steps: Step[]) => Promise<void> | void
  onCancel?: () => void
  submitLabel?: string
}) {
  const [steps, setSteps] = useState<Step[]>(() => [createEmptyStep()])
  const [errors, setErrors] = useState<FieldErrors>({})
  const [saving, setSaving] = useState(false)

  async function handleSubmit() {
    const prepared = steps.map(recomputeStep)
    const nextErrors: FieldErrors = {}
    for (const step of prepared) {
      validateStep(step, nextErrors, blockId, entityId)
    }
    setErrors(nextErrors)
    if (!isValid(nextErrors)) return

    setSaving(true)
    try {
      await onSubmit(prepared)
      setSteps([createEmptyStep()])
      setErrors({})
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="mt-2 flex flex-col gap-8">
        {steps.map((step, index) => {
          const errorPrefix = `${blockId}.${entityId}.${step.id}`
          const stepErrors: Record<string, string> = {}
          for (const [k, v] of Object.entries(errors)) {
            if (k.startsWith(`${errorPrefix}.`)) {
              stepErrors[k.slice(errorPrefix.length + 1)] = v
            }
          }
          return (
            <section
              key={step.id}
              className="border-b border-portal-border pb-8 last:border-b-0 last:pb-0"
            >
              <StepDetailsRow
                step={step}
                stepNumber={index + 1}
                errors={stepErrors}
                onChange={(field, value) => {
                  setSteps((prev) =>
                    updateStep(prev, step.id, (s) => patchStepField(s, field, value)),
                  )
                  setErrors((prev) =>
                    clearErrors(prev, [
                      `${errorPrefix}.${field}`,
                      ...(field === 'amount' || field === 'qrts' || field === 'unitCost'
                        ? [`${errorPrefix}.phaseAmountSum`]
                        : []),
                    ]),
                  )
                }}
                onLabelChange={(key, value) =>
                  setSteps((prev) =>
                    updateStep(prev, step.id, (s) => ({
                      ...s,
                      fieldLabels: { ...s.fieldLabels, [key]: value },
                    })),
                  )
                }
                onAmountModeChange={(manual) =>
                  setSteps((prev) =>
                    updateStep(prev, step.id, (s) =>
                      recomputeStep({ ...s, amountMode: manual ? 'manual' : 'automatic' }),
                    ),
                  )
                }
                onBlurRecompute={() => setSteps((prev) => updateStep(prev, step.id, recomputeStep))}
                onRemove={
                  steps.length > 1
                    ? () => setSteps((prev) => prev.filter((s) => s.id !== step.id))
                    : undefined
                }
              />
              <PhaseGrid
                step={step}
                phaseTypes={phaseTypes}
                errorPrefix={errorPrefix}
                errors={errors}
                onChangePhase={(phaseId, patch) => {
                  setSteps((prev) =>
                    updateStep(prev, step.id, (s) => ({
                      ...s,
                      phases: s.phases.map((phase) =>
                        phase.id === phaseId ? ({ ...phase, ...patch } as Phase) : phase,
                      ),
                    })),
                  )
                  setErrors((prev) =>
                    clearErrors(
                      prev,
                      [
                        ...Object.keys(patch).map((field) => `${errorPrefix}.${phaseId}.${field}`),
                        `${errorPrefix}.phaseAmountSum`,
                      ],
                    ),
                  )
                }}
                onAddPhase={(count) =>
                  setSteps((prev) =>
                    updateStep(prev, step.id, (s) => ({
                      ...s,
                      phases: [
                        ...s.phases,
                        ...Array.from({ length: count }, () => createEmptyPhase()),
                      ],
                    })),
                  )
                }
                onRemovePhase={(phaseId) =>
                  setSteps((prev) =>
                    updateStep(prev, step.id, (s) => ({
                      ...s,
                      phases: s.phases.filter((phase) => phase.id !== phaseId),
                    })),
                  )
                }
              />
            </section>
          )
        })}
      </div>

      <CardFooter
        stepCount={steps.length}
        showSubmit
        submitting={saving}
        isEditing={submitLabel === 'Update'}
        onCancel={onCancel}
        onAddStep={() => {
          if (!saving) setSteps((prev) => [...prev, createEmptyStep()])
        }}
        onSubmit={() => void handleSubmit()}
      />
    </div>
  )
}
