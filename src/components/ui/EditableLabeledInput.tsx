import { useEffect, useRef, useState, type InputHTMLAttributes } from 'react'
import { MaterialIcon } from './MaterialIcon'

/** Value input with a separate editable (or fixed) label; edit icon aligns with the label. */
export function EditableLabeledInput({
  label,
  error,
  className = '',
  id,
  labelEditable = false,
  onLabelChange,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
  /** When true, shows edit icon beside the label and allows renaming it. */
  labelEditable?: boolean
  onLabelChange?: (next: string) => void
}) {
  const inputId = id ?? props.name ?? label.replace(/\s+/g, '-').toLowerCase()
  const [editingLabel, setEditingLabel] = useState(false)
  const [draftLabel, setDraftLabel] = useState(label)
  const labelInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setDraftLabel(label)
  }, [label])

  useEffect(() => {
    if (editingLabel) labelInputRef.current?.focus()
  }, [editingLabel])

  function commitLabel() {
    const next = draftLabel.trim() || label
    setDraftLabel(next)
    onLabelChange?.(next)
    setEditingLabel(false)
  }

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <div className="flex min-h-[14px] items-center gap-1">
        {labelEditable && editingLabel ? (
          <input
            ref={labelInputRef}
            type="text"
            value={draftLabel}
            aria-label="Edit field label"
            onChange={(e) => setDraftLabel(e.target.value)}
            onBlur={commitLabel}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                commitLabel()
              }
              if (e.key === 'Escape') {
                setDraftLabel(label)
                setEditingLabel(false)
              }
            }}
            className="w-full min-w-0 border-0 bg-transparent p-0 text-xs font-medium leading-none text-[#6B7280] outline-none ring-0 focus:text-[#8B5CF6]"
          />
        ) : (
          <span className="min-w-0 truncate text-xs font-medium leading-none text-[#6B7280]">
            {label}
          </span>
        )}
        {labelEditable ? (
          <button
            type="button"
            className="inline-flex shrink-0 items-center justify-center text-[#8B5CF6] hover:text-[#7C3AED] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]/40"
            aria-label={`Edit ${label}`}
            title="Edit label"
            onClick={() => setEditingLabel(true)}
          >
            <MaterialIcon name="edit" size={14} />
          </button>
        ) : null}
      </div>
      <input
        id={inputId}
        className={`box-border h-9 w-full rounded-[4px] border border-[#D1D5DB] bg-white px-3 text-sm leading-none text-[#111827] placeholder:text-[#9CA3AF] outline-none transition focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6]/30 read-only:bg-[#F9FAFB] read-only:text-[#4B5563] ${
          error ? 'border-red-500' : ''
        }`}
        {...props}
      />
      {error ? (
        <span className="text-[11px] leading-tight text-red-600" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  )
}
