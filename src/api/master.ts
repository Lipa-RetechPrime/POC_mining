import type { EntityMaster, PhaseTypeMaster, Sector } from '../types/estimation'
import { buildPhaseTypeCatalog } from '../utils/phaseTypes'

export async function getSectors(): Promise<Sector[]> {
  return [{ id: 'residential-buildings', name: 'Residential buildings' }]
}

export async function getEntities(sectorId: string): Promise<EntityMaster[]> {
  if (sectorId === 'residential-buildings') {
    return [
      { id: 'ecl', code: 'ECL', sectorId: 'residential-buildings' },
      { id: 'mdo', code: 'MDO', sectorId: 'residential-buildings' },
    ]
  }
  return []
}

export async function getPhaseTypes(): Promise<PhaseTypeMaster[]> {
  return buildPhaseTypeCatalog()
}
