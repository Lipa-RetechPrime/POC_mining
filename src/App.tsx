import { useEffect, useMemo, useState } from 'react'
import { PortalShell } from './components/layout/PortalShell'
import { EstimationBlockView } from './components/estimation/EstimationBlock'
import { EstimationList } from './components/estimation/EstimationList'
import {
  EstimationProvider,
  useEstimationDispatch,
  useEstimationState,
} from './context/EstimationContext'
import { useSubmitEstimation } from './hooks/useSubmitEstimation'
import { useEstimationList } from './hooks/useLoadEstimation'
import { getEntities, getPhaseTypes, getSectors } from './api/master'
import { createEmptyEstimation } from './utils/factories'
import type { Estimation, PhaseTypeMaster } from './types/estimation'

const DEFAULT_SECTOR = {
  id: 'residential-buildings',
  name: 'Residential buildings',
}

function EstimationPage({ phaseTypes }: { phaseTypes: PhaseTypeMaster[] }) {
  const { estimation, status, statusMessage } = useEstimationState()
  const dispatch = useEstimationDispatch()
  const { submit, submitting } = useSubmitEstimation()
  const { items, refresh, open, remove } = useEstimationList()

  useEffect(() => {
    dispatch({ type: 'SET_PHASE_TYPES', phaseTypes })
  }, [dispatch, phaseTypes])

  useEffect(() => {
    if (status === 'saved') void refresh()
  }, [status, refresh])

  async function handleAddEstimation() {
    const entities = await getEntities(DEFAULT_SECTOR.id)
    dispatch({
      type: 'ADD_BLOCK',
      sectorId: DEFAULT_SECTOR.id,
      sectorName: DEFAULT_SECTOR.name,
      entities,
    })
  }

  const lastBlockId = estimation.blocks[estimation.blocks.length - 1]?.id

  return (
    <PortalShell
      onAddEstimation={() => void handleAddEstimation()}
      listSlot={
        items.length > 0 ? (
          <EstimationList
            items={items}
            onOpen={(id) => void open(id)}
            onDelete={(id) => void remove(id)}
          />
        ) : null
      }
    >
      {estimation.blocks.map((block) => (
        <EstimationBlockView
          key={block.id}
          block={block}
          appendixLabel={estimation.appendixLabel}
          siteSubtitle={estimation.siteSubtitle}
          showSubmit={block.id === lastBlockId}
          submitting={submitting}
          statusMessage={statusMessage}
          onSubmit={() => void submit()}
        />
      ))}
      {estimation.blocks.length === 0 ? (
        <p className="rounded-2xl bg-white p-8 text-center text-gray-500 shadow-card">
          No estimation blocks yet. Click &quot;+ Add New Cost Estimation&quot; to begin.
        </p>
      ) : null}
    </PortalShell>
  )
}

export default function App() {
  const [initial, setInitial] = useState<Estimation | null>(null)
  const [phaseTypes, setPhaseTypes] = useState<PhaseTypeMaster[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void (async () => {
      try {
        await getSectors()
        const [entities, types] = await Promise.all([
          getEntities(DEFAULT_SECTOR.id),
          getPhaseTypes(),
        ])
        setPhaseTypes(types)
        setInitial(createEmptyEstimation(DEFAULT_SECTOR.id, DEFAULT_SECTOR.name, entities))
      } catch {
        setError('Failed to load master data')
      }
    })()
  }, [])

  const ready = useMemo(() => initial, [initial])

  if (error) {
    return <p className="p-8 text-red-600">{error}</p>
  }
  if (!ready) {
    return <p className="p-8 text-gray-600">Loading…</p>
  }

  return (
    <EstimationProvider initial={ready}>
      <EstimationPage phaseTypes={phaseTypes} />
    </EstimationProvider>
  )
}
