import { phaseValuesSumToAmount, resolvePhaseValue } from './calculations'
import type { Estimation, EstimationBlock, FieldErrors, Phase, Step } from '../types/estimation'

function stepKey(blockId: string, entityId: string, stepId: string, field: string) {
  return `${blockId}.${entityId}.${stepId}.${field}`
}

/** A phase counts toward the amount sum only once the user entered a value/%. */
export function phaseHasEnteredValue(phase: Phase): boolean {
  if (phase.calculationMode === 'manual') {
    return phase.value !== null && !Number.isNaN(phase.value)
  }
  return phase.percentage !== null && !Number.isNaN(phase.percentage)
}

/** Empty phase blocks are ignored; filled ones must sum to the cost-item amount. */
export function phaseAmountSumError(step: Step): string | null {
  const filled = step.phases.filter(phaseHasEnteredValue)
  if (filled.length === 0) return null
  if (phaseValuesSumToAmount(filled, step.amount)) return null
  const sum = filled.reduce((acc, phase) => acc + resolvePhaseValue(phase, step.amount), 0)
  return `Phase values must sum to Amount (${step.amount.toFixed(2)}); current sum is ${sum.toFixed(2)}`
}

export function validateStep(
  step: Step,
  errors: FieldErrors,
  blockId: string,
  entityId: string,
): void {
  if (!step.details.trim()) {
    errors[stepKey(blockId, entityId, step.id, 'details')] = 'Details are required'
  }
  for (const field of ['manpower', 'qrts', 'unitCost'] as const) {
    const v = step[field]
    if (v === null || v === undefined || Number.isNaN(v) || v < 0) {
      errors[stepKey(blockId, entityId, step.id, field)] = 'Enter a valid non-negative number'
    }
  }
  if (!Number.isFinite(step.amount) || step.amount < 0) {
    errors[stepKey(blockId, entityId, step.id, 'amount')] =
      'Enter a valid non-negative amount'
  }
  const sumError = phaseAmountSumError(step)
  if (sumError) {
    errors[stepKey(blockId, entityId, step.id, 'phaseAmountSum')] = sumError
  }
}

export function validateBlock(block: EstimationBlock, errors: FieldErrors): void {
  if (!block.sectorName.trim()) {
    errors[`${block.id}.sectorName`] = 'Sector is required'
  }
  if (!block.activeEntityId && block.entityTabs.length > 0) {
    errors[`${block.id}.activeEntityId`] = 'Select an entity'
  }
  const activeTab = block.entityTabs.find((t) => t.entityId === block.activeEntityId)
  if (activeTab) {
    if (activeTab.steps.length === 0) {
      errors[`${block.id}.${activeTab.entityId}.steps`] = 'Add at least one step'
    }
    for (const step of activeTab.steps) {
      validateStep(step, errors, block.id, activeTab.entityId)
    }
  }
}

export function validateEstimation(estimation: Estimation): FieldErrors {
  const errors: FieldErrors = {}
  if (estimation.blocks.length === 0) {
    errors.blocks = 'Add at least one estimation'
  }
  for (const block of estimation.blocks) {
    validateBlock(block, errors)
  }
  return errors
}

export function isValid(errors: FieldErrors): boolean {
  return Object.keys(errors).length === 0
}
