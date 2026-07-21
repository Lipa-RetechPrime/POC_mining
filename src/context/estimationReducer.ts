import { computeAmount, computeAutomaticValue } from '../utils/calculations'
import { createEmptyBlock, createEmptyPhase, createEmptyStep } from '../utils/factories'
import { parsePhaseTypeCode } from '../utils/phaseTypes'
import type {
  CalculationMode,
  EntityMaster,
  Estimation,
  FieldErrors,
  AmountMode,
  PhaseTypeCode,
  PhaseTypeMaster,
} from '../types/estimation'

export interface EstimationState {
  estimation: Estimation
  errors: FieldErrors
  status: 'idle' | 'loading' | 'saving' | 'saved' | 'error'
  statusMessage: string
  entitiesBySector: Record<string, EntityMaster[]>
  phaseTypes: PhaseTypeMaster[]
}

export type EstimationAction =
  | { type: 'SET_ESTIMATION'; payload: Estimation }
  | { type: 'SET_ENTITIES'; sectorId: string; entities: EntityMaster[] }
  | { type: 'SET_PHASE_TYPES'; phaseTypes: PhaseTypeMaster[] }
  | { type: 'ADD_BLOCK'; sectorId: string; sectorName: string; entities: EntityMaster[] }
  | { type: 'SET_ACTIVE_ENTITY'; blockId: string; entityId: string }
  | {
      type: 'UPDATE_STEP_FIELD'
      blockId: string
      entityId: string
      stepId: string
      field: 'details' | 'manpower' | 'qrts' | 'unitCost' | 'amount'
      value: string | number
    }
  | {
      type: 'UPDATE_STEP_FIELD_LABEL'
      blockId: string
      entityId: string
      stepId: string
      key: 'label1' | 'label2' | 'label3'
      value: string
    }
  | { type: 'RECOMPUTE_STEP'; blockId: string; entityId: string; stepId: string }
  | {
      type: 'SET_STEP_AMOUNT_MODE'
      blockId: string
      entityId: string
      stepId: string
      amountMode: AmountMode
    }
  | { type: 'ADD_STEP'; blockId: string; entityId: string }
  | { type: 'REMOVE_STEP'; blockId: string; entityId: string; stepId: string }
  | { type: 'SET_STEP_INDEX'; blockId: string; entityId: string; index: number }
  | { type: 'ADD_PHASE'; blockId: string; entityId: string; stepId: string; count?: number }
  | { type: 'REMOVE_PHASE'; blockId: string; entityId: string; stepId: string; phaseId: string }
  | {
      type: 'UPDATE_PHASE'
      blockId: string
      entityId: string
      stepId: string
      phaseId: string
      patch: Partial<{
        phaseType: PhaseTypeCode | ''
        calculationMode: CalculationMode
        value: number | null
        percentage: number | null
      }>
    }
  | { type: 'SET_PHASE_PAGE'; blockId: string; entityId: string; stepId: string; pageIndex: number }
  | { type: 'SET_ERRORS'; errors: FieldErrors }
  | { type: 'SET_STATUS'; status: EstimationState['status']; message?: string }

function mutateStep(
  state: EstimationState,
  blockId: string,
  entityId: string,
  stepId: string,
  updater: (step: import('../types/estimation').Step) => void,
): EstimationState {
  return {
    ...state,
    estimation: {
      ...state.estimation,
      blocks: state.estimation.blocks.map((block) => {
        if (block.id !== blockId) return block
        return {
          ...block,
          entityTabs: block.entityTabs.map((tab) => {
            if (tab.entityId !== entityId) return tab
            return {
              ...tab,
              steps: tab.steps.map((step) => {
                if (step.id !== stepId) return step
                const next = { ...step, phases: step.phases.map((p) => ({ ...p })) }
                updater(next)
                return next
              }),
            }
          }),
        }
      }),
    },
  }
}

function recomputeStepAmounts(step: import('../types/estimation').Step): void {
  if (step.amountMode === 'manual') return
  step.amount = computeAmount(step.qrts, step.unitCost)
  for (const phase of step.phases) {
    if (phase.calculationMode === 'automatic' && phase.percentage !== null) {
      phase.value = computeAutomaticValue(step.amount, phase.percentage)
    }
  }
}

function clearErrors(errors: FieldErrors, keys: string[]): FieldErrors {
  if (!keys.some((key) => key in errors)) return errors
  const next = { ...errors }
  for (const key of keys) delete next[key]
  return next
}

function clearOutOfOrderPhaseTypes(step: import('../types/estimation').Step): void {
  const highestIndexByPrefix: Partial<Record<'C' | 'P', number>> = {}

  for (const phase of step.phases) {
    const parsed = phase.phaseType ? parsePhaseTypeCode(phase.phaseType) : null
    if (!parsed) continue

    const highestIndex = highestIndexByPrefix[parsed.prefix] ?? 0
    if (parsed.index < highestIndex) {
      phase.phaseType = ''
      continue
    }

    highestIndexByPrefix[parsed.prefix] = parsed.index
  }
}

export function createInitialState(estimation: Estimation): EstimationState {
  return {
    estimation,
    errors: {},
    status: 'idle',
    statusMessage: '',
    entitiesBySector: {},
    phaseTypes: [],
  }
}

export function estimationReducer(
  state: EstimationState,
  action: EstimationAction,
): EstimationState {
  switch (action.type) {
    case 'SET_ESTIMATION':
      return { ...state, estimation: action.payload, errors: {}, status: 'idle', statusMessage: '' }
    case 'SET_ENTITIES':
      return {
        ...state,
        entitiesBySector: { ...state.entitiesBySector, [action.sectorId]: action.entities },
      }
    case 'SET_PHASE_TYPES':
      return { ...state, phaseTypes: action.phaseTypes }
    case 'ADD_BLOCK':
      return {
        ...state,
        estimation: {
          ...state.estimation,
          blocks: [
            ...state.estimation.blocks,
            createEmptyBlock(action.sectorId, action.sectorName, action.entities),
          ],
        },
      }
    case 'SET_ACTIVE_ENTITY':
      return {
        ...state,
        errors: {},
        status: 'idle',
        statusMessage: '',
        estimation: {
          ...state.estimation,
          blocks: state.estimation.blocks.map((b) =>
            b.id === action.blockId ? { ...b, activeEntityId: action.entityId } : b,
          ),
        },
      }
    case 'UPDATE_STEP_FIELD':
      return {
        ...mutateStep(state, action.blockId, action.entityId, action.stepId, (step) => {
          if (action.field === 'details') {
            step.details = String(action.value)
          } else if (action.field === 'amount') {
            const raw = String(action.value).trim()
            step.amount = raw === '' ? 0 : Number(raw)
          } else {
            const raw = String(action.value).trim()
            step[action.field] = raw === '' ? null : Number(raw)
          }
        }),
        errors: clearErrors(state.errors, [
          `${action.blockId}.${action.entityId}.${action.stepId}.${action.field}`,
          ...(action.field === 'amount' ||
          action.field === 'qrts' ||
          action.field === 'unitCost'
            ? [`${action.blockId}.${action.entityId}.${action.stepId}.phaseAmountSum`]
            : []),
        ]),
      }
    case 'UPDATE_STEP_FIELD_LABEL':
      return mutateStep(state, action.blockId, action.entityId, action.stepId, (step) => {
        const labels = step.fieldLabels ?? {
          label1: 'Label 1',
          label2: 'Label 2',
          label3: 'Label 3',
        }
        step.fieldLabels = { ...labels, [action.key]: action.value }
      })
    case 'RECOMPUTE_STEP':
      return mutateStep(state, action.blockId, action.entityId, action.stepId, recomputeStepAmounts)
    case 'SET_STEP_AMOUNT_MODE':
      return mutateStep(state, action.blockId, action.entityId, action.stepId, (step) => {
        step.amountMode = action.amountMode
        if (action.amountMode === 'automatic') recomputeStepAmounts(step)
      })
    case 'ADD_STEP':
      return {
        ...state,
        estimation: {
          ...state.estimation,
          blocks: state.estimation.blocks.map((block) => {
            if (block.id !== action.blockId) return block
            return {
              ...block,
              entityTabs: block.entityTabs.map((tab) => {
                if (tab.entityId !== action.entityId) return tab
                const steps = [...tab.steps, createEmptyStep()]
                return { ...tab, steps, currentStepIndex: steps.length - 1 }
              }),
            }
          }),
        },
      }
    case 'REMOVE_STEP':
      return {
        ...state,
        estimation: {
          ...state.estimation,
          blocks: state.estimation.blocks.map((block) => {
            if (block.id !== action.blockId) return block
            return {
              ...block,
              entityTabs: block.entityTabs.map((tab) => {
                if (tab.entityId !== action.entityId) return tab
                if (tab.steps.length <= 1) return tab
                const steps = tab.steps.filter((s) => s.id !== action.stepId)
                const currentStepIndex = Math.min(tab.currentStepIndex, steps.length - 1)
                return { ...tab, steps, currentStepIndex: Math.max(0, currentStepIndex) }
              }),
            }
          }),
        },
      }
    case 'SET_STEP_INDEX':
      return {
        ...state,
        estimation: {
          ...state.estimation,
          blocks: state.estimation.blocks.map((block) => {
            if (block.id !== action.blockId) return block
            return {
              ...block,
              entityTabs: block.entityTabs.map((tab) =>
                tab.entityId === action.entityId ? { ...tab, currentStepIndex: action.index } : tab,
              ),
            }
          }),
        },
      }
    case 'ADD_PHASE':
      return mutateStep(state, action.blockId, action.entityId, action.stepId, (step) => {
        const max = state.phaseTypes.length > 0 ? state.phaseTypes.length : 40
        const count = Math.max(1, Math.floor(action.count ?? 1))
        const remaining = max - step.phases.length
        if (remaining <= 0) return
        step.phases = [
          ...step.phases,
          ...Array.from({ length: Math.min(count, remaining) }, () => createEmptyPhase()),
        ]
      })
    case 'REMOVE_PHASE':
      return mutateStep(state, action.blockId, action.entityId, action.stepId, (step) => {
        if (step.phases.length <= 1) return
        step.phases = step.phases.filter((p) => p.id !== action.phaseId)
      })
    case 'UPDATE_PHASE':
      return {
        ...mutateStep(state, action.blockId, action.entityId, action.stepId, (step) => {
          step.phases = step.phases.map((phase) => {
            if (phase.id !== action.phaseId) return phase
            let next = { ...phase, ...action.patch }
            if (
              action.patch.calculationMode &&
              action.patch.calculationMode !== phase.calculationMode
            ) {
              if (action.patch.calculationMode === 'automatic') {
                next = { ...next, value: null, percentage: null, calculationMode: 'automatic' }
              } else {
                next = { ...next, percentage: null, value: null, calculationMode: 'manual' }
              }
            }
            if (next.calculationMode === 'automatic' && next.percentage !== null) {
              next.value = computeAutomaticValue(step.amount, next.percentage)
            }
            return next
          })
          if ('phaseType' in action.patch) clearOutOfOrderPhaseTypes(step)
        }),
        errors: clearErrors(
          state.errors,
          Object.keys(action.patch).map(
            (field) =>
              `${action.blockId}.${action.entityId}.${action.stepId}.${action.phaseId}.${field}`,
          ).concat(`${action.blockId}.${action.entityId}.${action.stepId}.phaseAmountSum`),
        ),
      }
    case 'SET_PHASE_PAGE':
      return mutateStep(state, action.blockId, action.entityId, action.stepId, (step) => {
        step.phasePageIndex = action.pageIndex
      })
    case 'SET_ERRORS':
      return { ...state, errors: action.errors }
    case 'SET_STATUS':
      return { ...state, status: action.status, statusMessage: action.message ?? '' }
    default:
      return state
  }
}
