import { http, HttpResponse } from 'msw'

type PersistedCostItem = {
  cost_item_id: string
  name: string
  inputs: Array<{ node_name: string; value: number }>
  amount_value: number
  phasing: Array<{ phase_name: string; value: number; calculation_mode: 'manual' | 'calculated' }>
}

type PersistedInvestment = {
  mine_id: string
  mine_name: string
  function_master_id: string
  function_name: string
  entities: Array<{
    entity_name: string
    costItems: PersistedCostItem[]
  }>
}

const store = new Map<string, PersistedInvestment>()

export const handlers = [
  // GET /investments/get-all-list — no request body.
  http.get('/api/investments/get-all-list', () => {
    return HttpResponse.json({
      success: true,
      statusCode: 200,
      message: 'Fetched mine investments successfully.',
      data: Array.from(store.values()),
    })
  }),
  http.post('/api/investments/create', async ({ request }) => {
    const mine_id = crypto.randomUUID()
    const body = (await request.json()) as Omit<PersistedInvestment, 'mine_id'>
    const costItems: PersistedCostItem[] = []
    const investment: PersistedInvestment = {
      ...body,
      mine_id,
      entities: body.entities.map((entity) => ({
        ...entity,
        costItems: entity.costItems.map((costItem) => {
          const saved = { ...costItem, cost_item_id: crypto.randomUUID() }
          costItems.push(saved)
          return saved
        }),
      })),
    }
    store.set(mine_id, investment)
    return HttpResponse.json(
      {
        success: true,
        statusCode: 201,
        message: 'Initialized and saved spreadsheet rows successfully.',
        data: costItems.map((costItem) => ({ mine_id, cost_item_id: costItem.cost_item_id })),
      },
      { status: 201 },
    )
  }),
  http.put('/api/investments/update', async ({ request }) => {
    const body = (await request.json()) as PersistedInvestment
    const existing = store.get(body.mine_id)
    if (!existing) {
      return HttpResponse.json({ success: false, statusCode: 404, message: 'Not found' }, { status: 404 })
    }
    store.set(body.mine_id, { ...body, mine_id: existing.mine_id })
    return HttpResponse.json({
      success: true,
      statusCode: 200,
      message: 'Spreadsheet rows and relational values synchronized successfully.',
    })
  }),
  http.delete('/api/investments/delete/:id', () => {
    return new HttpResponse(null, { status: 204 })
  }),
  http.delete('/api/investments/mine-delete', async ({ request }) => {
    const { mine_id } = (await request.json()) as { mine_id: string }
    store.delete(mine_id)
    return HttpResponse.json({
      success: true,
      statusCode: 200,
      message: 'Mine investment deleted successfully.',
    })
  }),
  http.delete('/api/investments/cost-item-delete', async ({ request }) => {
    const { mine_id, cost_item_id } = (await request.json()) as {
      mine_id: string
      cost_item_id: string
    }
    const investment = store.get(mine_id)
    if (investment) {
      store.set(mine_id, {
        ...investment,
        entities: investment.entities.map((entity) => ({
          ...entity,
          costItems: entity.costItems.filter((item) => item.cost_item_id !== cost_item_id),
        })),
      })
    }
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
