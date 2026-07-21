import { Input } from '../ui/Input'
import { RadioGroup } from '../ui/RadioGroup'
import { MaterialIcon } from '../ui/MaterialIcon'
import { Select } from '../ui/Select'
import { computeAutomaticValue } from '../../utils/calculations'
import { availablePhaseTypes, FALLBACK_PHASE_TYPES } from '../../utils/phaseTypes'
import type { Phase, PhaseTypeCode, PhaseTypeMaster } from '../../types/estimation'

export function PhaseCard({
  phase,
  stepAmount,
  usedTypes,
  previousTypes,
  phaseTypes,
  errors,
  onChange,
  onRemove,
  canRemove,
}: {
  phase: Phase
  stepAmount: number
  usedTypes: Array<PhaseTypeCode | ''>
  previousTypes?: Array<PhaseTypeCode | ''>
  phaseTypes: PhaseTypeMaster[]
  errors: Record<string, string>
  onChange: (patch: Partial<Phase>) => void
  onRemove: () => void
  canRemove: boolean
}) {
  const catalog = phaseTypes.length > 0 ? phaseTypes : FALLBACK_PHASE_TYPES
  const available = availablePhaseTypes(
    catalog,
    usedTypes,
    phase.phaseType,
    previousTypes ?? [],
  )
  const isAuto = phase.calculationMode === 'automatic'
  const calculatedValue =
    isAuto && phase.percentage !== null
      ? computeAutomaticValue(stepAmount, phase.percentage)
      : phase.value

  const phaseSelect = (
    <Select
      className="min-w-0 w-full"
      aria-label="Select Phase"
      value={phase.phaseType}
      filled={Boolean(phase.phaseType)}
      error={errors.phaseType}
      onChange={(e) => onChange({ phaseType: e.target.value as PhaseTypeCode | '' })}
    >
      <option value="" disabled>
        Select Phase
      </option>
      {available.map((t) => (
        <option key={t.code} value={t.code} disabled={t.disabled} className={`${t.disabled ? 'text-gray-400' : 'text-[--color-portal-navy]'}`}>
          {t.label}
        </option>
      ))}
    </Select>
  )

  const removeBtn = (
    <div className="flex h-9 shrink-0 items-center justify-center">
      <button
        // variant="danger"
        aria-label="Remove phase"
        // disabled={!canRemove}
        onClick={onRemove}
        // className="!h-7 !w-7"
      >
        <MaterialIcon name="cancel" size={20} className="text-[--color-portal-purple]" /> 
      </button>
    </div>
  )

  return (
    <div className="flex h-full min-w-0 flex-col gap-2.5">
      <div className="min-h-[20px]">
        <RadioGroup
          name={`mode-${phase.id}`}
          legend="Calculation Mode"
          value={phase.calculationMode}
          onChange={(v) => onChange({ calculationMode: v as Phase['calculationMode'] })}
          options={[
            { value: 'manual', label: 'Manual' },
            { value: 'automatic', label: 'Automatic' },
          ]}
        />
      </div>

      {isAuto ? (
        <div className="grid min-w-0 grid-cols-[minmax(7.25rem,1.1fr)_minmax(4.5rem,0.75fr)_minmax(4.5rem,0.75fr)_1.75rem] items-start gap-2">
          {phaseSelect}
          <Input
            className="min-w-0"
            type="number"
            min={0}
            max={100}
            step="0.1"
            // placeholder="20"
            suffix="%"
            aria-label="Percentage share (e.g. 20 for 20%)"
            value={phase.percentage ?? ''}
            error={errors.percentage}
            onChange={(e) =>
              onChange({
                percentage: e.target.value === '' ? null : Number(e.target.value),
              })
            }
          />
          <Input
            className="min-w-0"
            type="text"
            inputMode="decimal"
            readOnly
            tabIndex={-1}
            aria-readonly="true"
            aria-label="Calculated phase value"
            title="Calculated as Amount × percentage ÷ 100"
            value={
              calculatedValue !== null && calculatedValue !== undefined
                ? Math.round(Number(calculatedValue.toFixed(2)))
                : '0.00'
            }
          />
          {canRemove ? removeBtn : null}
        </div>
      ) : (
        <div className="grid min-w-0 grid-cols-[minmax(7.25rem,1.15fr)_minmax(4.5rem,0.85fr)_1.75rem] items-start gap-2">
          {phaseSelect}
          <Input
            className="min-w-0"
            type="number"
            min={0}
            step="0.01"
            placeholder="0"
            aria-label="Phase value"
            value={phase.value ?? ''}
            error={errors.value}
            onChange={(e) =>
              onChange({ value: e.target.value === '' ? null : Number(e.target.value) })
            }
          />
          {canRemove ? removeBtn : null}
        </div>
      )}
    </div>
  )
}
