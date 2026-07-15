import { api } from './client'
import type { EntityMaster, PhaseTypeMaster, Sector } from '../types/estimation'

export async function getSectors(): Promise<Sector[]> {
  const { data } = await api.get<Sector[]>('/master/sectors')
  return data
}

export async function getEntities(sectorId: string): Promise<EntityMaster[]> {
  const { data } = await api.get<EntityMaster[]>(`/master/sectors/${sectorId}/entities`)
  return data
}

export async function getPhaseTypes(): Promise<PhaseTypeMaster[]> {
  const { data } = await api.get<PhaseTypeMaster[]>('/master/phase-types')
  return data
}
