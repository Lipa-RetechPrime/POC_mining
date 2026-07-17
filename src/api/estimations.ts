import { api } from './client'
import { createId } from '../utils/factories'
import type { CalculationMode, Estimation, Phase, Step } from '../types/estimation'

/** True when a step has user-entered content (not just the empty factory default). */
export function isStepPopulated(step: Step): boolean {
  if (step.details.trim()) return true
  if (step.manpower != null || step.qrts != null || step.unitCost != null) return true
  if (step.amount > 0) return true
  return step.phases.some(
    (phase) =>
      Boolean(phase.phaseType) &&
      (phase.value != null || phase.percentage != null),
  )
}

/** Append a cost item to an entity tab, dropping empty placeholder steps. */
export function appendCostItem(
  estimation: Estimation,
  entityId: string,
  step: Step,
): Estimation {
  return {
    ...estimation,
    blocks: estimation.blocks.map((block, index) => {
      if (index !== 0) return block
      return {
        ...block,
        activeEntityId: entityId,
        entityTabs: block.entityTabs.map((tab) => {
          const populated = tab.steps.filter(isStepPopulated)
          if (tab.entityId !== entityId) {
            return { ...tab, steps: populated }
          }
          const steps = [...populated, step]
          return { ...tab, steps, currentStepIndex: steps.length - 1 }
        }),
      }
    }),
  }
}

const LOCAL_STORAGE_KEY = 'mining_poc_estimations'

function getLocalStore(): Map<string, Estimation> {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY)
    if (!raw) return new Map()
    const parsed = JSON.parse(raw) as Array<[string, Estimation]>
    return new Map(parsed)
  } catch {
    return new Map()
  }
}

function saveLocalStore(store: Map<string, Estimation>) {
  try {
    const serialized = JSON.stringify(Array.from(store.entries()))
    localStorage.setItem(LOCAL_STORAGE_KEY, serialized)
  } catch (e) {
    console.error('Failed to save to localStorage', e)
  }
}

function cleanUuid(id: string): string {
  const clean = id.replace(/^(blk|step)-/, '')
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  if (uuidRegex.test(clean)) {
    return clean
  }
  return crypto.randomUUID()
}

/** Persist the same UUIDs we send to the API so later updates hit the same rows. */
function withApiIds(estimation: Estimation): Estimation {
  return {
    ...estimation,
    blocks: estimation.blocks.map((block) => ({
      ...block,
      id: cleanUuid(block.id),
      entityTabs: block.entityTabs.map((tab) => ({
        ...tab,
        steps: tab.steps.map((step) => ({
          ...step,
          id: cleanUuid(step.id),
        })),
      })),
    })),
  }
}

type MapMode = 'create' | 'update'

type ApiResponse = {
  success?: boolean
  statusCode?: number
  message?: string
  data?: Array<{ mine_id?: string; cost_item_id?: string }>
}

function assertApiSuccess(
  response: { success?: boolean; message?: string },
  fallbackMessage: string,
) {
  if (response.success === false) {
    throw new Error(response.message || fallbackMessage)
  }
}

export function mapEstimationToDto(estimation: Estimation, mode: MapMode = 'update') {
  if (mode === 'update' && !estimation.mine_id) {
    throw new Error('Estimation is missing mine_id')
  }
  const mine_name = estimation.siteSubtitle || 'Chuperbhita Simlong OCP'

  const block = estimation.blocks[0]
  const function_master_id = block ? cleanUuid(block.id) : crypto.randomUUID()
  const function_name = block ? block.sectorName : 'Residential buildings'

  const entities = (block?.entityTabs || []).map((tab) => {
    return {
      entity_name: tab.entityCode,
      costItems: tab.steps.filter(isStepPopulated).map((step) => {
        // node_name is dynamic (user-editable labels), not a fixed vocabulary.
        const base = {
          name: step.details || 'Untitled Cost Item',
          inputs: [
            { node_name: 'Manpower', value: step.manpower || 0 },
            { node_name: 'Qrts', value: step.qrts || 0 },
            { node_name: 'Unit Cost', value: step.unitCost || 0 },
          ],
          amount_value: step.amount || 0,
          phasing: step.phases.map((phase) => {
            return {
              phase_name: phase.phaseType || 'C1',
              value: phase.value || 0,
              calculation_mode: phase.calculationMode === 'automatic' ? 'calculated' : 'manual',
            }
          }),
        }
        // Create DTO forbids client IDs; update requires cost_item_id as `id`.
        return mode === 'update' ? { id: cleanUuid(step.id), ...base } : base
      }),
    }
  })

  if (mode === 'create') {
    return {
      mine_name,
      function_master_id,
      function_name,
      entities,
    }
  }

  return {
    mine_id: estimation.mine_id,
    mine_name,
    function_master_id,
    function_name,
    entities,
  }
}

/* -------------------------------------------------------------------------- */
/* List API (load existing estimations from the database)                     */
/* -------------------------------------------------------------------------- */

/**
 * Shape of a single investment row returned by
 * `GET /investments/get-all-list` (no request body).
 *
 * `inputs` is dynamic: `{ node_name, value }[]` in positional order
 * (0 → label1, 1 → label2, 2 → label3). `node_name` is whatever the user typed.
 */
export type InvestmentInputDto = {
  node_name: string
  value: number
}

export type InvestmentPhasingDto = {
  phase_name: string
  value: number
  calculation_mode: 'manual' | 'calculated'
}

export type InvestmentCostItemDto = {
  cost_item_id: string
  name: string
  inputs: InvestmentInputDto[]
  amount_value: number
  phasing: InvestmentPhasingDto[]
}

export type InvestmentEntityDto = {
  entity_id?: string
  entity_name: string
  costItems: InvestmentCostItemDto[]
}

export type InvestmentDto = {
  mine_id: string
  mine_name: string
  appendix_label?: string
  function_master_id: string
  function_name: string
  entities: InvestmentEntityDto[]
}

export type InvestmentListResponse = {
  success?: boolean
  statusCode?: number
  message?: string
  data?: InvestmentDto[]
}

function entityIdFromName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, '-')
}

function estimationHasCostItems(estimation: Estimation): boolean {
  return estimation.blocks.some((block) =>
    block.entityTabs.some((tab) => tab.steps.some(isStepPopulated)),
  )
}

/** API persists phase `value` only; reverse-derive % for automatic edit fields. */
function percentageFromValue(value: number | null, amount: number): number | null {
  if (value == null || Number.isNaN(value) || !(amount > 0)) return null
  // Keep enough precision so Amount × % ÷ 100 round-trips to the stored value.
  return Math.round((value / amount) * 1e6) / 1e4
}

function mapPhasingToPhase(phasing: InvestmentPhasingDto, amount: number): Phase {
  const calculationMode: CalculationMode =
    phasing.calculation_mode === 'calculated' ? 'automatic' : 'manual'
  const value = phasing.value ?? null
  return {
    id: createId('ph'),
    phaseType: phasing.phase_name || '',
    calculationMode,
    value,
    percentage:
      calculationMode === 'automatic' ? percentageFromValue(value, amount) : null,
  }
}

/** Backfill missing automatic % from stored value (e.g. stale local cache). */
function withDerivedAutomaticPercentages(estimation: Estimation): Estimation {
  return {
    ...estimation,
    blocks: estimation.blocks.map((block) => ({
      ...block,
      entityTabs: block.entityTabs.map((tab) => ({
        ...tab,
        steps: tab.steps.map((step) => ({
          ...step,
          phases: step.phases.map((phase) => {
            if (
              phase.calculationMode !== 'automatic' ||
              phase.percentage != null ||
              phase.value == null
            ) {
              return phase
            }
            return {
              ...phase,
              percentage: percentageFromValue(phase.value, step.amount),
            }
          }),
        })),
      })),
    })),
  }
}

function mapCostItemToStep(costItem: InvestmentCostItemDto): Step {
  const [input1, input2, input3] = costItem.inputs
  const amount = costItem.amount_value ?? 0
  const phases =
    costItem.phasing.length > 0
      ? costItem.phasing.map((phasing) => mapPhasingToPhase(phasing, amount))
      : [
          {
            id: createId('ph'),
            phaseType: '',
            calculationMode: 'manual' as CalculationMode,
            value: null,
            percentage: null,
          },
        ]
  return {
    id: costItem.cost_item_id || createId('step'),
    details: costItem.name || '',
    fieldLabels: {
      label1: input1?.node_name || 'Label 1',
      label2: input2?.node_name || 'Label 2',
      label3: input3?.node_name || 'Label 3',
    },
    manpower: input1?.value ?? null,
    qrts: input2?.value ?? null,
    unitCost: input3?.value ?? null,
    amount,
    phases,
    phasePageIndex: 0,
  }
}

/** Reverse of {@link mapEstimationToDto}: backend investment row → frontend Estimation. */
export function mapDtoToEstimation(dto: InvestmentDto): Estimation {
  const entityTabs = dto.entities.map((entity) => {
    const steps = entity.costItems.map(mapCostItemToStep)
    return {
      entityId: entity.entity_id || entityIdFromName(entity.entity_name),
      entityCode: entity.entity_name,
      steps,
      currentStepIndex: Math.max(0, steps.length - 1),
    }
  })

  return {
    id: dto.mine_id,
    mine_id: dto.mine_id,
    siteSubtitle: dto.mine_name || 'Chuperbhita Simlong OCP',
    appendixLabel: dto.appendix_label || 'APPENDIX A 2.2',
    blocks: [
      {
        id: dto.function_master_id,
        sectorId: entityIdFromName(dto.function_name),
        sectorName: dto.function_name,
        activeEntityId: entityTabs[0]?.entityId ?? '',
        entityTabs,
      },
    ],
  }
}

/** Legacy demo mine id — drop from local cache if still present. */
const LEGACY_DUMMY_MINE_ID = '11111111-1111-4111-8111-111111111111'

/** Fetch existing estimations from `GET /investments/get-all-list`. */
export async function fetchInvestments(): Promise<Estimation[]> {
  try {
    // GET — no request body.
    const { data } = await api.get<InvestmentListResponse>('/investments/get-all-list')
    assertApiSuccess(data, 'Failed to load estimations')
    return (data.data ?? []).map(mapDtoToEstimation)
  } catch {
    // List endpoint unreachable — fall back to local cache.
    return []
  }
}

export async function listEstimations(): Promise<Estimation[]> {
  const store = getLocalStore()
  const remote = await fetchInvestments()

  for (const estimation of remote) {
    if (!estimation.id) continue
    const local = store.get(estimation.id)
    // Seed from DB when missing, or when local row has no cost items (stale cache).
    if (!local || !estimationHasCostItems(local)) {
      store.set(estimation.id, estimation)
    }
  }

  store.delete(LEGACY_DUMMY_MINE_ID)
  saveLocalStore(store)

  // Prefer real local/remote data. When remote list exists, show those rows
  // (with local edits), otherwise show everything in the local cache.
  if (remote.length > 0) {
    return remote.map((estimation) =>
      withDerivedAutomaticPercentages(
        estimation.id && store.has(estimation.id) ? store.get(estimation.id)! : estimation,
      ),
    )
  }

  return Array.from(store.values()).map(withDerivedAutomaticPercentages)
}

export async function getEstimation(id: string): Promise<Estimation> {
  const store = getLocalStore()
  const item = store.get(id)
  if (!item) throw new Error('Estimation not found')
  return withDerivedAutomaticPercentages(item)
}

export async function createEstimation(body: Estimation): Promise<Estimation> {
  const id = body.id || `est-${crypto.randomUUID()}`
  const now = new Date().toISOString()
  const prepared: Estimation = withApiIds({
    ...body,
    id,
    createdAt: now,
    updatedAt: now,
  })

  const payload = mapEstimationToDto(prepared, 'create')
  const { data } = await api.post<ApiResponse>('/investments/create', payload)
  assertApiSuccess(data, 'Failed to create estimation')

  // Server assigns mine_id on create; persist it for later update/delete.
  const createdRows = data.data ?? []
  const mine_id = createdRows.find((row) => row.mine_id)?.mine_id
  if (!mine_id) {
    throw new Error('Create response did not include mine_id')
  }

  // Align populated step ids with server cost_item_id (same entity/step order as DTO).
  let rowIndex = 0
  const syncedBlocks = prepared.blocks.map((block) => ({
    ...block,
    entityTabs: block.entityTabs.map((tab) => ({
      ...tab,
      steps: tab.steps.map((step) => {
        if (!isStepPopulated(step)) return step
        const serverId = createdRows[rowIndex]?.cost_item_id
        rowIndex += 1
        return serverId ? { ...step, id: serverId } : step
      }),
    })),
  }))

  const created: Estimation = { ...prepared, mine_id, blocks: syncedBlocks }
  const store = getLocalStore()
  store.set(id, created)
  saveLocalStore(store)

  return created
}

export async function updateEstimation(id: string, body: Estimation): Promise<Estimation> {
  const existing = await getEstimation(id)
  const mine_id = body.mine_id || existing.mine_id
  if (!mine_id) {
    throw new Error('Estimation is missing mine_id')
  }

  const updated: Estimation = withApiIds({
    ...body,
    id,
    mine_id,
    updatedAt: new Date().toISOString(),
  })

  const payload = mapEstimationToDto(updated, 'update')
  const { data } = await api.put<ApiResponse>('/investments/update', payload)
  assertApiSuccess(data, 'Failed to update estimation')

  const store = getLocalStore()
  store.set(id, updated)
  saveLocalStore(store)

  return updated
}

export async function deleteEstimation(id: string): Promise<void> {
  const estimation = await getEstimation(id)
  const mine_id = estimation.mine_id

  if (mine_id) {
    const { data } = await api.delete<ApiResponse>('/investments/mine-delete', {
      data: { mine_id },
    })
    // Mine already absent on server: still clear the local estimation.
    if (data.success === false && data.statusCode !== 404) {
      throw new Error(data.message || 'Failed to delete estimation')
    }
  }

  const store = getLocalStore()
  store.delete(id)
  saveLocalStore(store)
}

export async function addCostItemToEstimation(
  estimationId: string,
  entityId: string,
  step: Step,
): Promise<Estimation> {
  return addCostItemsToEstimation(estimationId, entityId, [step])
}

export async function addCostItemsToEstimation(
  estimationId: string,
  entityId: string,
  steps: Step[],
): Promise<Estimation> {
  const current = await getEstimation(estimationId)
  const next = steps.reduce(
    (acc, step) => appendCostItem(acc, entityId, step),
    current,
  )
  return updateEstimation(estimationId, next)
}

/** Remove one cost item from an entity tab; keeps the estimation even if the tab becomes empty. */
export function removeCostItem(
  estimation: Estimation,
  entityId: string,
  stepId: string,
): Estimation {
  return {
    ...estimation,
    blocks: estimation.blocks.map((block, index) => {
      if (index !== 0) return block
      return {
        ...block,
        activeEntityId: entityId,
        entityTabs: block.entityTabs.map((tab) => {
          if (tab.entityId !== entityId) {
            return { ...tab, steps: tab.steps.filter(isStepPopulated) }
          }
          const steps = tab.steps.filter((step) => step.id !== stepId && isStepPopulated(step))
          return {
            ...tab,
            steps,
            currentStepIndex: Math.max(0, steps.length - 1),
          }
        }),
      }
    }),
  }
}

export async function removeCostItemFromEstimation(
  estimationId: string,
  entityId: string,
  stepId: string,
): Promise<Estimation> {
  const current = await getEstimation(estimationId)
  const mine_id = current.mine_id
  if (!mine_id) {
    throw new Error('Estimation is missing mine_id')
  }

  const cost_item_id = cleanUuid(stepId)
  const { data } = await api.delete<ApiResponse>('/investments/cost-item-delete', {
    data: { cost_item_id, mine_id },
  })
  // Already gone on server: still clear the local row.
  if (data.success === false && data.statusCode !== 404) {
    throw new Error(data.message || 'Failed to delete cost item')
  }

  const next = removeCostItem(current, entityId, stepId)
  const saved: Estimation = {
    ...next,
    id: estimationId,
    mine_id,
    updatedAt: new Date().toISOString(),
  }
  const store = getLocalStore()
  store.set(estimationId, saved)
  saveLocalStore(store)
  return saved
}

function filenameFromContentDisposition(header: string | undefined): string | null {
  if (!header) return null
  const utf8Match = /filename\*=UTF-8''([^;]+)/i.exec(header)
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1].trim())
    } catch {
      return utf8Match[1].trim()
    }
  }
  const plainMatch = /filename="?([^";]+)"?/i.exec(header)
  return plainMatch?.[1]?.trim() || null
}

async function readAxiosErrorMessage(error: unknown): Promise<string> {
  if (!error || typeof error !== 'object' || !('response' in error)) {
    return 'Failed to download Excel. Please try again.'
  }
  const response = (error as { response?: { status?: number; data?: unknown } }).response
  const data = response?.data
  if (data instanceof Blob) {
    try {
      const text = await data.text()
      const parsed = JSON.parse(text) as { message?: string }
      if (parsed.message) return parsed.message
    } catch {
      // ignore parse errors
    }
  } else if (data && typeof data === 'object' && 'message' in data) {
    const message = (data as { message?: string }).message
    if (message) return message
  }
  if (response?.status === 404) {
    return 'Mine not found for this estimation. Create/save it on the server first, then download.'
  }
  return 'Failed to download Excel. Please try again.'
}

/** POST /investments/download-excel with mine_id and trigger a browser file save. */
export async function downloadEstimationExcel(mineId: string): Promise<void> {
  if (!mineId) {
    throw new Error('Estimation is missing mine_id')
  }
  if (mineId === LEGACY_DUMMY_MINE_ID) {
    throw new Error(
      'This estimation is demo data and is not on the server. Save a real estimation first, then download.',
    )
  }

  try {
    const response = await api.post<Blob>(
      '/investments/download-excel',
      { mine_id: mineId },
      { responseType: 'blob' },
    )

    const filename =
      filenameFromContentDisposition(response.headers['content-disposition']) ||
      `investment-${mineId}.xlsx`

    const url = URL.createObjectURL(response.data)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = filename
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(url)
  } catch (error) {
    throw new Error(await readAxiosErrorMessage(error))
  }
}
