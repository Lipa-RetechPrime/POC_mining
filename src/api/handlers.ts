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
  http.get('/api/investments/getall', () => HttpResponse.json([...store.values()])),
  http.get('/api/investments/get/:id', ({ params }) => {
    const item = store.get(String(params.id))
    if (!item) return HttpResponse.json({ message: 'Not found' }, { status: 404 })
    return HttpResponse.json(item)
  }),
  http.post('/api/investments/create', async () => {
    const mine_id = crypto.randomUUID()
    return HttpResponse.json(
      {
        success: true,
        statusCode: 201,
        message: 'Initialized and saved spreadsheet rows successfully.',
        data: [{ mine_id, cost_item_id: crypto.randomUUID() }],
      },
      { status: 201 },
    )
  }),
  http.put('/api/investments/update', async () => {
    return HttpResponse.json({
      success: true,
      statusCode: 200,
      message: 'Spreadsheet rows and relational values synchronized successfully.',
    })
  }),
  http.delete('/api/investments/delete/:id', () => {
    return new HttpResponse(null, { status: 204 })
  }),
  http.delete('/api/investments/mine-delete', async () => {
    return HttpResponse.json({
      success: true,
      statusCode: 200,
      message: 'Mine investment deleted successfully.',
    })
  }),
  http.delete('/api/investments/cost-item-delete', async () => {
    return HttpResponse.json({
      success: true,
      statusCode: 200,
      message: 'Cost item deleted successfully.',
    })
  }),
]

export function __resetStoreForTests(): void {
  store.clear()
}
