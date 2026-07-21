import { useEstimationDispatch, useEstimationState } from '../context/EstimationContext'
import { createEstimation, updateEstimation } from '../api/estimations'
import { validateEstimation, isValid } from '../utils/validation'
import { computeAmount, computeAutomaticValue } from '../utils/calculations'
import type { Estimation } from '../types/estimation'

function recomputeAll(estimation: Estimation): Estimation {
  return {
    ...estimation,
    blocks: estimation.blocks.map((block) => ({
      ...block,
      entityTabs: block.entityTabs.map((tab) => ({
        ...tab,
        steps: tab.steps.map((step) => {
          const amount =
            step.amountMode === 'manual' ? step.amount : computeAmount(step.qrts, step.unitCost)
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
        }),
      })),
    })),
  }
}

export function useSubmitEstimation() {
  const { estimation, status } = useEstimationState()
  const dispatch = useEstimationDispatch()

  async function submit() {
    const prepared = recomputeAll(estimation)
    const errors = validateEstimation(prepared)
    dispatch({ type: 'SET_ERRORS', errors })
    if (!isValid(errors)) {
      dispatch({
        type: 'SET_STATUS',
        status: 'error',
        message: 'Fix validation errors before submitting',
      })
      return
    }
    dispatch({ type: 'SET_STATUS', status: 'saving', message: 'Saving…' })
    try {
      const saved = prepared.id
        ? await updateEstimation(prepared.id, prepared)
        : await createEstimation(prepared)
      dispatch({ type: 'SET_ESTIMATION', payload: saved })
      dispatch({ type: 'SET_STATUS', status: 'saved', message: `Saved ${saved.id}` })
    } catch {
      dispatch({ type: 'SET_STATUS', status: 'error', message: 'Save failed' })
    }
  }

  return { submit, submitting: status === 'saving' }
}
