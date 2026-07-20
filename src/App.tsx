import { useEffect, useMemo, useRef, useState } from 'react'
import { PortalShell } from './components/layout/PortalShell'
import { EstimationBlockView } from './components/estimation/EstimationBlock'
import { CostItemsTable } from './components/estimation/CostItemsTable'
import { EmptyEstimationState } from './components/estimation/EmptyEstimationState'
import { Button } from './components/ui/Button'
import { MaterialIcon } from './components/ui/MaterialIcon'
import { Modal } from './components/ui/Modal'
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

const EMPTY_ESTIMATION: Estimation = {
  siteSubtitle: 'Chuperbhita Simlong OCP',
  appendixLabel: 'APPENDIX A 2.2',
  blocks: [],
}

type PageMode = 'form' | 'table'

function EstimationPage({ phaseTypes }: { phaseTypes: PhaseTypeMaster[] }) {
  const { estimation, status, statusMessage } = useEstimationState()
  const dispatch = useEstimationDispatch()
  const { submit, submitting } = useSubmitEstimation()
  const { items, refresh, open, remove } = useEstimationList()
  const [pageMode, setPageMode] = useState<PageMode>('form')
  const bootstrappedTable = useRef(false)

  useEffect(() => {
    dispatch({ type: 'SET_PHASE_TYPES', phaseTypes })
  }, [dispatch, phaseTypes])

  // After first list load, show the table when saved estimations already exist.
  useEffect(() => {
    if (bootstrappedTable.current) return
    if (items.length > 0) {
      setPageMode('table')
      bootstrappedTable.current = true
    }
  }, [items])

  // Successful submit → refresh list and switch to table view.
  useEffect(() => {
    if (status === 'saved') {
      void refresh()
      setPageMode('table')
      bootstrappedTable.current = true
    }
  }, [status, refresh])

  // All saved estimations removed → return to empty landing.
  useEffect(() => {
    if (items.length === 0 && bootstrappedTable.current) {
      dispatch({ type: 'SET_ESTIMATION', payload: EMPTY_ESTIMATION })
      setPageMode('form')
    }
  }, [items.length, dispatch])

  async function startNewEstimation() {
    const entities = await getEntities(DEFAULT_SECTOR.id)
    dispatch({
      type: 'SET_ESTIMATION',
      payload: createEmptyEstimation(DEFAULT_SECTOR.id, DEFAULT_SECTOR.name, entities),
    })
    setPageMode('form')
  }

  async function handleAddEstimation() {
    // Existing data → stay on that table; add rows via "+ Add Cost Item".
    if (items.length > 0) {
      setPageMode('table')
      bootstrappedTable.current = true
      return
    }
    await startNewEstimation()
  }

  async function handleEdit(id: string) {
    await open(id)
    setPageMode('form')
  }

  function handleCancel() {
    setPageMode('table')
  }

  const lastBlockId = estimation.blocks[estimation.blocks.length - 1]?.id
  const isEditing = Boolean(estimation.id)
  const showCancel = pageMode === 'form' && items.length > 0
  const isWorkingOnForm = pageMode === 'form' && estimation.blocks.length > 0
  const showEmptyState = items.length === 0 && !isWorkingOnForm

  return (
    <PortalShell>
      {status === 'error' && statusMessage ? (
        <Modal
          open
          title="Unable to submit estimation"
          onClose={() => dispatch({ type: 'SET_STATUS', status: 'idle' })}
          backdropClassName="bg-black/30 backdrop-blur-sm"
          className="max-w-md"
          footer={
            <Button
              variant="primary"
              onClick={() => dispatch({ type: 'SET_STATUS', status: 'idle' })}
            >
              OK
            </Button>
          }
        >
          <div className="flex items-start gap-3 text-sm text-portal-title" role="alert">
            <MaterialIcon name="warning" size={24} className="shrink-0 text-amber-500" />
            <p>{statusMessage}</p>
          </div>
        </Modal>
      ) : null}
      {showEmptyState ? (
        <EmptyEstimationState onAdd={() => void handleAddEstimation()} />
      ) : pageMode === 'table' ? (
        <CostItemsTable
          items={items}
          phaseTypes={phaseTypes}
          onEdit={(id) => void handleEdit(id)}
          onDelete={(id) => remove(id)}
          onChanged={async () => {
            await refresh()
          }}
        />
      ) : (
        estimation.blocks.map((block) => (
          <EstimationBlockView
            key={block.id}
            block={block}
            appendixLabel={estimation.appendixLabel}
            siteSubtitle={estimation.siteSubtitle}
            showSubmit={block.id === lastBlockId}
            submitting={submitting}
            isEditing={isEditing}
            onSubmit={() => void submit()}
            onCancel={showCancel ? handleCancel : undefined}
          />
        ))
      )}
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
        const types = await getPhaseTypes()
        setPhaseTypes(types)
        setInitial(EMPTY_ESTIMATION)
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
