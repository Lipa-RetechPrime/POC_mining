import { useState, type ReactNode } from 'react'
import { Button } from '../ui/Button'
import { MaterialIcon } from '../ui/MaterialIcon'
import { Modal } from '../ui/Modal'
import { EntityTabs } from './EntityTabs'
import { EstimationBlockHeader } from './EstimationBlockHeader'
import { CostItemsDraftForm } from './CostItemsDraftForm'
import { AddCostItemModal } from './AddCostItemModal'
import {
  addCostItemsToEstimation,
  downloadEstimationExcel,
  isStepPopulated,
  removeCostItemFromEstimation,
} from '../../api/estimations'
import type { Estimation, Phase, PhaseTypeMaster, Step } from '../../types/estimation'

type PendingDelete =
  | { kind: 'row'; step: Step }
  | { kind: 'table' }

export type CostItemRow = {
  estimationId: string
  entityCode: string
  stepId: string
  details: string
  manpower: number | null
  qrts: number | null
  unitCost: number | null
  amount: number
  phases: Phase[]
}

function formatNum(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—'
  return value.toFixed(2)
}

function formatPercent(value: number): string {
  // Drop trailing zeros for cleaner table cells (20, 33.5, 55.5556).
  const rounded = Math.round(value * 1e4) / 1e4
  return `${rounded}%`
}

function formatPhaseCell(phases: Phase[], phaseType: string, amount: number): string {
  const match = phases.find((p) => p.phaseType === phaseType)
  if (!match) return '—'

  if (match.calculationMode === 'automatic') {
    let percentage = match.percentage
    if (percentage == null && match.value != null && amount > 0) {
      percentage = Math.round((match.value / amount) * 1e6) / 1e4
    }
    const valueText = formatNum(match.value)
    if (percentage == null) return valueText
    return `${valueText} (${formatPercent(percentage)})`
  }

  return formatNum(match.value)
}

/** Unique phase types used by steps in an entity tab, in first-seen order. */
export function collectPhaseColumns(steps: Step[]): string[] {
  const seen = new Set<string>()
  const columns: string[] = []
  for (const step of steps) {
    for (const phase of step.phases) {
      if (!phase.phaseType || seen.has(phase.phaseType)) continue
      seen.add(phase.phaseType)
      columns.push(phase.phaseType)
    }
  }
  return columns
}

export function flattenCostItems(estimations: Estimation[]): CostItemRow[] {
  const rows: CostItemRow[] = []
  for (const estimation of estimations) {
    if (!estimation.id) continue
    for (const block of estimation.blocks) {
      for (const tab of block.entityTabs) {
        for (const step of tab.steps.filter(isStepPopulated)) {
          rows.push({
            estimationId: estimation.id,
            entityCode: tab.entityCode,
            stepId: step.id,
            details: step.details?.trim() || 'Untitled Cost Item',
            manpower: step.manpower,
            qrts: step.qrts,
            unitCost: step.unitCost,
            amount: step.amount,
            phases: step.phases,
          })
        }
      }
    }
  }
  return rows
}

function EntityCostTable({
  steps,
  onRequestDelete,
}: {
  steps: Step[]
  onRequestDelete: (step: Step) => void
}) {
  const phaseColumns = collectPhaseColumns(steps)

  return (
    <div className="overflow-x-auto rounded-lg border border-portal-border">
      <table className="w-full min-w-[720px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-portal-border bg-gray-50/80 text-2xs font-semibold uppercase tracking-wide text-gray-400">
            <th className="px-4 py-3 sm:px-5">Cost Item</th>
            <th className="px-3 py-3 text-right">Manpower</th>
            <th className="px-3 py-3 text-right">Qrts</th>
            <th className="px-3 py-3 text-right">Unit Cost</th>
            <th className="px-3 py-3 text-right">Amount</th>
            {phaseColumns.map((phaseType) => (
              <th key={phaseType} className="px-3 py-3 text-right">
                {phaseType}
              </th>
            ))}
            <th className="px-4 py-3 text-right sm:px-5">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {steps.map((step) => {
            const details = step.details?.trim() || 'Untitled Cost Item'
            return (
              <tr key={step.id} className="hover:bg-gray-50/60">
                <td className="max-w-[220px] truncate px-4 py-3 font-medium text-portal-title sm:px-5">
                  {details}
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-gray-700">
                  {formatNum(step.manpower)}
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-gray-700">
                  {formatNum(step.qrts)}
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-gray-700">
                  {formatNum(step.unitCost)}
                </td>
                <td className="px-3 py-3 text-right tabular-nums font-medium text-portal-title">
                  {step.amount.toFixed(2)}
                </td>
                {phaseColumns.map((phaseType) => (
                  <td
                    key={phaseType}
                    className="px-3 py-3 text-right tabular-nums text-gray-700"
                  >
                    {formatPhaseCell(step.phases, phaseType, step.amount)}
                  </td>
                ))}
                <td className="px-4 py-3 sm:px-5">
                  <div className="flex items-center justify-end">
                    <Button
                      variant="ghost"
                      className="!px-2 !py-1.5 !text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
                      onClick={() => onRequestDelete(step)}
                      aria-label={`Delete cost item ${details}`}
                    >
                      <MaterialIcon name="delete" size={14} />
                    </Button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function ConfirmDeleteModal({
  open,
  title,
  message,
  deleting,
  onCancel,
  onConfirm,
}: {
  open: boolean
  title: string
  message: ReactNode
  deleting: boolean
  onCancel: () => void
  onConfirm: () => void
}) {
  return (
    <Modal
      open={open}
      title={title}
      onClose={onCancel}
      footer={
        <>
          <Button variant="ghost" onClick={onCancel} disabled={deleting}>
            Cancel
          </Button>
          <Button
            variant="primary"
            className="!bg-red-600 hover:!bg-red-700"
            onClick={onConfirm}
            disabled={deleting}
          >
            {deleting ? 'Deleting…' : 'Delete'}
          </Button>
        </>
      }
    >
      <p className="text-sm text-portal-subtitle">{message}</p>
    </Modal>
  )
}

function EstimationTableCard({
  estimation,
  phaseTypes,
  onEdit,
  onDelete,
  onChanged,
}: {
  estimation: Estimation
  phaseTypes: PhaseTypeMaster[]
  onEdit: (estimationId: string) => void
  onDelete: (estimationId: string) => void | Promise<void>
  onChanged: () => void | Promise<void>
}) {
  const block = estimation.blocks[0]
  const tabs = block?.entityTabs ?? []
  const [activeEntityId, setActiveEntityId] = useState(
    () => block?.activeEntityId || tabs[0]?.entityId || '',
  )
  const [addOpen, setAddOpen] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [downloading, setDownloading] = useState(false)

  const activeTab = tabs.find((t) => t.entityId === activeEntityId) ?? tabs[0]
  const populatedSteps = (activeTab?.steps ?? []).filter(isStepPopulated)
  const hasData = populatedSteps.length > 0

  if (!block || !estimation.id) return null

  async function handleSaveSteps(steps: Step[]) {
    if (!estimation.id || !activeTab) return
    setSaveError(null)
    try {
      await addCostItemsToEstimation(estimation.id, activeTab.entityId, steps)
      await onChanged()
    } catch {
      setSaveError('Failed to save cost item. Please try again.')
      throw new Error('save failed')
    }
  }

  async function handleConfirmDelete() {
    if (!estimation.id || !pendingDelete) return
    setDeleting(true)
    setSaveError(null)
    try {
      if (pendingDelete.kind === 'table') {
        await onDelete(estimation.id)
      } else {
        if (!activeTab) return
        await removeCostItemFromEstimation(
          estimation.id,
          activeTab.entityId,
          pendingDelete.step.id,
        )
        await onChanged()
      }
      setPendingDelete(null)
    } catch {
      setSaveError(
        pendingDelete.kind === 'table'
          ? 'Failed to delete estimation. Please try again.'
          : 'Failed to delete cost item. Please try again.',
      )
    } finally {
      setDeleting(false)
    }
  }

  async function handleDownloadExcel() {
    if (!estimation.mine_id) {
      setSaveError('Cannot download: estimation is missing mine_id.')
      return
    }
    setDownloading(true)
    setSaveError(null)
    try {
      await downloadEstimationExcel(estimation.mine_id)
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Failed to download Excel. Please try again.')
    } finally {
      setDownloading(false)
    }
  }

  const deleteModal =
    pendingDelete?.kind === 'table'
      ? {
          title: 'Delete estimation?',
          message: (
            <>
              Are you sure you want to delete this entire estimation for{' '}
              <span className="font-semibold text-portal-title">{block.sectorName}</span>? This
              cannot be undone.
            </>
          ),
        }
      : {
          title: 'Delete cost item?',
          message: (
            <>
              Are you sure you want to delete{' '}
              <span className="font-semibold text-portal-title">
                {pendingDelete?.step.details?.trim() || 'Untitled Cost Item'}
              </span>
              ? This cannot be undone.
            </>
          ),
        }

  return (
    <article className="mb-5 rounded-card bg-white px-6 py-7 sm:px-8 sm:py-8">
      <EstimationBlockHeader
        sectorName={block.sectorName}
        appendixLabel={estimation.appendixLabel}
        siteSubtitle={estimation.siteSubtitle}
      />
      <EntityTabs
        tabs={tabs.map((t) => ({ id: t.entityId, code: t.entityCode }))}
        activeId={activeTab?.entityId ?? ''}
        onChange={(id) => {
          setActiveEntityId(id)
          setAddOpen(false)
          setSaveError(null)
          setPendingDelete(null)
        }}
        actions={
          <>
          <Button
            variant="secondary"
            className="!px-3 !py-1.5 !text-xs"
            onClick={() => void handleDownloadExcel()}
            disabled={downloading || !estimation.mine_id}
          >
            <MaterialIcon name="download" size={14} />
            {downloading ? 'Downloading…' : 'Download'}
          </Button>
            <Button
              variant="secondary"
              className="!px-3 !py-1.5 !text-xs"
              onClick={() => onEdit(estimation.id!)}
              aria-label="Edit estimation"
            >
              <MaterialIcon name="edit" size={14} />
              Edit
            </Button>
            <Button
              variant="outline"
              className="!px-2 !py-1.5 !text-xs text-red-600 border-red-600 hover:text-red-700 bg-red-600 hover:bg-text-red-100 hover:text-red-600 "
              onClick={() => setPendingDelete({ kind: 'table' })}
              aria-label="Delete estimation"
            >
              <MaterialIcon name="delete" size={14} />
              Delete
            </Button>
          </>
        }
      />

      {activeTab && hasData ? (
        <>
          <EntityCostTable
            steps={populatedSteps}
            onRequestDelete={(step) => setPendingDelete({ kind: 'row', step })}
          />
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-portal-purple-soft px-3.5 py-1.5 text-[13px] font-semibold text-portal-purple-text">
              <MaterialIcon name="show_chart" size={16} />
              {populatedSteps.length}{' '}
              {populatedSteps.length === 1 ? 'Cost Item' : 'Cost Items'}
            </span>
            </div>
        </>
      ) : activeTab ? (
        <CostItemsDraftForm
          key={activeTab.entityId}
          phaseTypes={phaseTypes}
          blockId={block.id}
          entityId={activeTab.entityId}
          submitLabel="Submit"
          onSubmit={handleSaveSteps}
        />
      ) : null}

      <ConfirmDeleteModal
        open={Boolean(pendingDelete)}
        title={deleteModal.title}
        message={deleteModal.message}
        deleting={deleting}
        onCancel={() => !deleting && setPendingDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
      />

      {saveError ? (
        <p className="mt-3 text-sm text-red-600" role="alert">
          {saveError}
        </p>
      ) : null}
    </article>
  )
}

export function CostItemsTable({
  items,
  phaseTypes,
  onEdit,
  onDelete,
  onChanged,
}: {
  items: Estimation[]
  phaseTypes: PhaseTypeMaster[]
  onEdit: (estimationId: string) => void
  onDelete: (estimationId: string) => void | Promise<void>
  onChanged: () => void | Promise<void>
}) {
  const saved = items.filter((e) => Boolean(e.id))

  if (saved.length === 0) {
    return (
      <div className="rounded-card bg-white px-6 py-10 text-center">
        <p className="text-sm text-gray-500">
          No submitted cost items yet. Click &quot;+ Add New Cost Estimation&quot; to begin.
        </p>
      </div>
    )
  }

  return (
    <div>
      {saved.map((estimation) => (
        <EstimationTableCard
          key={estimation.id}
          estimation={estimation}
          phaseTypes={phaseTypes}
          onEdit={onEdit}
          onDelete={onDelete}
          onChanged={onChanged}
        />
      ))}
    </div>
  )
}
