import { http, HttpResponse } from 'msw'
import type { Estimation } from '../types/estimation'

const store = new Map<string, Estimation>()

export const handlers = [
  // GET /investments/get-all-list — no request body.
  // Empty in tests so create → list still works against the local store.
  http.get('/api/investments/get-all-list', () => {
    return HttpResponse.json({
      success: true,
      statusCode: 200,
      message: 'Fetched mine investments successfully.',
      data: [],
    })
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
  http.post('/api/investments/download-excel', async ({ request }) => {
    const body = (await request.json()) as { mine_id?: string }
    const mineId = body.mine_id || 'unknown'
    const content = `Mine investment export for ${mineId}`
    return new HttpResponse(content, {
      status: 200,
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="investment-${mineId}.xlsx"`,
      },
    })
  }),
]

export function __resetStoreForTests(): void {
  store.clear()
}
