import { http, HttpResponse } from 'msw'
import type { Estimation } from '../types/estimation'
import { buildPhaseTypeCatalog } from '../utils/phaseTypes'

const store = new Map<string, Estimation>()

const sectors = [{ id: 'residential-buildings', name: 'Residential buildings' }]
const entities = [
  { id: 'ecl', code: 'ECL', sectorId: 'residential-buildings' },
  { id: 'mdo', code: 'MDO', sectorId: 'residential-buildings' },
]
const phaseTypes = buildPhaseTypeCatalog()

export const handlers = [
  http.get('/api/master/sectors', () => HttpResponse.json(sectors)),
  http.get('/api/master/sectors/:sectorId/entities', ({ params }) => {
    const list = entities.filter((e) => e.sectorId === params.sectorId)
    return HttpResponse.json(list)
  }),
  http.get('/api/master/phase-types', () => HttpResponse.json(phaseTypes)),
  http.get('/api/estimations', () => HttpResponse.json([...store.values()])),
  http.get('/api/estimations/:id', ({ params }) => {
    const item = store.get(String(params.id))
    if (!item) return HttpResponse.json({ message: 'Not found' }, { status: 404 })
    return HttpResponse.json(item)
  }),
  http.post('/api/estimations', async ({ request }) => {
    const body = (await request.json()) as Estimation
    const id = `est-${crypto.randomUUID()}`
    const now = new Date().toISOString()
    const created: Estimation = { ...body, id, createdAt: now, updatedAt: now }
    store.set(id, created)
    return HttpResponse.json(created, { status: 201 })
  }),
  http.put('/api/estimations/:id', async ({ params, request }) => {
    const id = String(params.id)
    if (!store.has(id)) return HttpResponse.json({ message: 'Not found' }, { status: 404 })
    const body = (await request.json()) as Estimation
    const updated: Estimation = {
      ...body,
      id,
      updatedAt: new Date().toISOString(),
      createdAt: store.get(id)?.createdAt,
    }
    store.set(id, updated)
    return HttpResponse.json(updated)
  }),
  http.delete('/api/estimations/:id', ({ params }) => {
    const id = String(params.id)
    if (!store.has(id)) return HttpResponse.json({ message: 'Not found' }, { status: 404 })
    store.delete(id)
    return new HttpResponse(null, { status: 204 })
  }),
]

export function __resetStoreForTests(): void {
  store.clear()
}
