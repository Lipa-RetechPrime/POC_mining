import {
  automaticPercentagesSumTo100,
  phaseValuesSumToAmount,
  resolvePhaseValue,
} from './calculations'
import type { Estimation, EstimationBlock, FieldErrors, Phase, Step } from '../types/estimation'

function phaseKey(blockId: string, entityId: string, stepId: string, phaseId: string, field: string) {
  return `${blockId}.${entityId}.${stepId}.${phaseId}.${field}`
}

function stepKey(blockId: string, entityId: string, stepId: string, field: string) {
  return `${blockId}.${entityId}.${stepId}.${field}`
}

export function validatePhase(
  phase: Phase,
  amount: number,
  errors: FieldErrors,
  blockId: string,
  entityId: string,
  stepId: string,
): void {
  const base = (f: string) => phaseKey(blockId, entityId, stepId, phase.id, f)
  if (!phase.phaseType) {
    errors[base('phaseType')] = 'Select a phase'
  }
  if (phase.calculationMode === 'manual') {
    if (phase.value === null || phase.value < 0 || Number.isNaN(phase.value)) {
      errors[base('value')] = 'Enter a value'
    }
  } else {
    if (phase.percentage === null || Number.isNaN(phase.percentage)) {
      errors[base('percentage')] = 'Enter a percentage (e.g. 20)'
    } else if (phase.percentage < 0 || phase.percentage > 100) {
      errors[base('percentage')] = 'Percentage must be between 0 and 100'
    }
  }
  void amount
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
  if (step.phases.length === 0) {
    errors[stepKey(blockId, entityId, step.id, 'phases')] = 'Add at least one phase'
  }
  const types = step.phases.map((p) => p.phaseType).filter(Boolean)
  if (new Set(types).size !== types.length) {
    errors[stepKey(blockId, entityId, step.id, 'phaseUnique')] =
      'Phase type already used on this step'
  }
  for (const phase of step.phases) {
    validatePhase(phase, step.amount, errors, blockId, entityId, step.id)
  }
  const allAutomatic =
    step.phases.length > 0 && step.phases.every((p) => p.calculationMode === 'automatic')
  if (allAutomatic) {
    if (!automaticPercentagesSumTo100(step.phases.map((p) => p.percentage))) {
      errors[stepKey(blockId, entityId, step.id, 'percentSum')] =
        'Phase percentages must sum to 100%'
    }
  }
  if (step.phases.length > 0 && !phaseValuesSumToAmount(step.phases, step.amount)) {
    const sum = step.phases.reduce(
      (acc, phase) => acc + resolvePhaseValue(phase, step.amount),
      0,
    )
    errors[stepKey(blockId, entityId, step.id, 'phaseAmountSum')] =
      `Phase values must sum to Amount (${step.amount.toFixed(2)}); current sum is ${sum.toFixed(2)}`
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
