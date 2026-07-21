export type PhaseTypeCode = string
export type CalculationMode = 'manual' | 'automatic'
export type AmountMode = 'manual' | 'automatic'

export interface Phase {
  id: string
  phaseType: PhaseTypeCode | ''
  calculationMode: CalculationMode
  value: number | null
  percentage: number | null
}

export interface Step {
  id: string
  details: string
  /** Display labels for the three numeric drivers (defaults: Label 1–3). */
  fieldLabels: {
    label1: string
    label2: string
    label3: string
  }
  manpower: number | null
  qrts: number | null
  unitCost: number | null
  amount: number
  /** Omitted values from older saved estimations are treated as automatic. */
  amountMode?: AmountMode
  phases: Phase[]
  phasePageIndex: number
}

export interface EntityTabState {
  entityId: string
  entityCode: string
  steps: Step[]
  currentStepIndex: number
}

export interface EstimationBlock {
  id: string
  sectorId: string
  sectorName: string
  activeEntityId: string
  entityTabs: EntityTabState[]
}

export interface Estimation {
  id?: string
  /** Backend mine identifier used by investment create / update / delete APIs. */
  mine_id?: string
  siteSubtitle: string
  appendixLabel: string
  blocks: EstimationBlock[]
  createdAt?: string
  updatedAt?: string
}

export interface Sector {
  id: string
  name: string
}

export interface EntityMaster {
  id: string
  code: string
  sectorId: string
}

export interface PhaseTypeMaster {
  code: PhaseTypeCode
  label: string
}

export type FieldErrors = Record<string, string>
