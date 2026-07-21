import { EditableLabeledInput } from '../ui/EditableLabeledInput'
import { Textarea } from '../ui/Textarea'
import { Button } from '../ui/Button'
import { MaterialIcon } from '../ui/MaterialIcon'
import type { Step } from '../../types/estimation'

function displayNumber(value: number | null): string | number {
  return value === null || Number.isNaN(value) ? '' : value
}

const DEFAULT_LABELS = {
  label1: 'Manpower',
  label2: 'QRTS',
  label3: 'Unit Cost',
} as const

export function StepDetailsRow({
  step,
  stepNumber,
  errors,
  onChange,
  onLabelChange,
  onAmountModeChange,
  onBlurRecompute,
  onRemove,
}: {
  step: Step
  stepNumber: number
  errors: Record<string, string>
  onChange: (field: 'details' | 'manpower' | 'qrts' | 'unitCost' | 'amount', value: string) => void
  onLabelChange: (key: 'label1' | 'label2' | 'label3', value: string) => void
  onAmountModeChange: (manual: boolean) => void
  onBlurRecompute: () => void
  onRemove?: () => void
}) {
  const err = (field: string) => errors[field]
  // const labels = step.fieldLabels ?? DEFAULT_LABELS
  const labels =  DEFAULT_LABELS
  void onLabelChange
  const isManualAmount = step.amountMode === 'manual'

  return (
    <section className="mb-6">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[#8B5CF6]">
          <MaterialIcon name="check_circle" size={18} className="text-[#8B5CF6]" />
          Cost Item {stepNumber}
        </h3>
        {onRemove ? (
          <Button
            variant="ghost"
            onClick={onRemove}
            aria-label={`Remove cost item ${stepNumber}`}
          >
            Remove
          </Button>
        ) : null}
      </div>
      <div className="grid grid-cols-2 items-start gap-x-3 gap-y-3 sm:grid-cols-3 lg:grid-cols-[minmax(0,1fr)_7.5rem_6.5rem_7.5rem_7.5rem]">
        <Textarea
          className="col-span-2 sm:col-span-3 lg:col-span-1"
          label="Details"
          placeholder="Enter Cost Item Details"
          value={step.details}
          error={err('details')}
          minRows={1}
          maxRows={12}
          collapseWhenBlurred
          title={step.details.trim() ? step.details : undefined}
          onChange={(e) => onChange('details', e.target.value)}
        />
        <EditableLabeledInput
          label={labels.label1 || DEFAULT_LABELS.label1}
          // labelEditable
          // onLabelChange={(v) => onLabelChange('label1', v)}
          type="number"
          min={0}
          placeholder="0"
          value={displayNumber(step.manpower)}
          error={err('manpower')}
          onChange={(e) => onChange('manpower', e.target.value)}
          onBlur={onBlurRecompute}
        />
        <EditableLabeledInput
          label={labels.label2 || DEFAULT_LABELS.label2}
          // labelEditable
          // onLabelChange={(v) => onLabelChange('label2', v)}
          type="number"
          min={0}
          placeholder="0"
          value={displayNumber(step.qrts)}
          error={err('qrts')}
          onChange={(e) => onChange('qrts', e.target.value)}
          onBlur={onBlurRecompute}
        />
        <EditableLabeledInput
          label={labels.label3 || DEFAULT_LABELS.label3}
          // labelEditable
          // onLabelChange={(v) => onLabelChange('label3', v)}
          type="number"
          min={0}
          step="0.01"
          placeholder="0"
          value={displayNumber(step.unitCost)}
          error={err('unitCost')}
          onChange={(e) => onChange('unitCost', e.target.value)}
          onBlur={onBlurRecompute}
        />
        <EditableLabeledInput
          label="Amount"
          type="number"
          inputMode="decimal"
          min={0}
          step="0.01"
          value={isManualAmount ? displayNumber(step.amount) : step.amount.toFixed(2)}
          readOnly={!isManualAmount}
          tabIndex={isManualAmount ? undefined : -1}
          aria-readonly={!isManualAmount}
          error={err('amount')}
          onChange={(e) => onChange('amount', e.target.value)}
        />
        <label className="col-span-2 flex items-center gap-2 text-sm text-gray-700 sm:col-span-3 lg:col-span-1">
          <input
            type="checkbox"
            checked={isManualAmount}
            onChange={(e) => onAmountModeChange(e.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-portal-purple focus:ring-portal-purple"
          />
          Enter amount manually
        </label>
      </div>
    </section>
  )
}
