import { api } from './client'
import type { Estimation, Step } from '../types/estimation'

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

function assertApiSuccess(response: ApiResponse, fallbackMessage: string) {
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

export async function listEstimations(): Promise<Estimation[]> {
  const store = getLocalStore()
  return Array.from(store.values())
}

export async function getEstimation(id: string): Promise<Estimation> {
  const store = getLocalStore()
  const item = store.get(id)
  if (!item) throw new Error('Estimation not found')
  return item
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
