import { Modal } from '../ui/Modal'
import { CostItemsDraftForm } from './CostItemsDraftForm'
import type { PhaseTypeMaster, Step } from '../../types/estimation'

export function AddCostItemModal({
  open,
  onClose,
  phaseTypes,
  blockId,
  entityId,
  entityCode,
  onSubmit,
}: {
  open: boolean
  onClose: () => void
  phaseTypes: PhaseTypeMaster[]
  blockId: string
  entityId: string
  entityCode: string
  onSubmit: (steps: Step[]) => Promise<void>
}) {
  return (
    <Modal open={open} title={`Add Cost Item — ${entityCode}`} onClose={onClose}>
      {open ? (
        <CostItemsDraftForm
          key={`${entityId}-${open}`}
          phaseTypes={phaseTypes}
          blockId={blockId}
          entityId={entityId}
          submitLabel="Submit"
          onCancel={onClose}
          onSubmit={async (steps) => {
            await onSubmit(steps)
            onClose()
          }}
        />
      ) : null}
    </Modal>
  )
}
