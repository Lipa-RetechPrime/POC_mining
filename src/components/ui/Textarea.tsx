import { useEffect, useRef, useState, type TextareaHTMLAttributes } from 'react'

const LINE_HEIGHT = 20
const VERT_PAD = 16

export function Textarea({
  label,
  error,
  className = '',
  id,
  value,
  onChange,
  onFocus,
  onBlur,
  minRows = 1,
  maxRows = 12,
  collapseWhenBlurred = false,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string
  error?: string
  minRows?: number
  maxRows?: number
  /** When true, stays single-line until focused, then expands to fit content. */
  collapseWhenBlurred?: boolean
}) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const [editing, setEditing] = useState(false)
  const textareaId = id ?? props.name
  const expanded = !collapseWhenBlurred || editing

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const minHeight = minRows * LINE_HEIGHT + VERT_PAD
    const maxHeight = maxRows * LINE_HEIGHT + VERT_PAD

    if (!expanded) {
      el.style.height = `${minHeight}px`
      el.style.overflowY = 'hidden'
      return
    }

    el.style.height = '0px'
    const next = Math.min(Math.max(el.scrollHeight, minHeight), maxHeight)
    el.style.height = `${next}px`
    el.style.overflowY = el.scrollHeight > maxHeight ? 'auto' : 'hidden'
  }, [value, minRows, maxRows, expanded])

  return (
    <label className={`flex flex-col gap-1 ${className}`}>
      {label ? (
        <span className="text-xs font-medium leading-none text-[#6B7280]">{label}</span>
      ) : null}
      <textarea
        {...props}
        ref={ref}
        id={textareaId}
        value={value}
        onChange={onChange}
        rows={minRows}
        onFocus={(e) => {
          setEditing(true)
          onFocus?.(e)
        }}
        onBlur={(e) => {
          setEditing(false)
          onBlur?.(e)
        }}
        className={`box-border min-h-9 w-full resize-none rounded-[4px] border border-[#D1D5DB] bg-white px-3 py-2 text-sm leading-5 text-[#111827] placeholder:text-[#9CA3AF] outline-none transition-[height,border-color,box-shadow] focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6]/30 read-only:bg-[#F9FAFB] read-only:text-[#4B5563] ${
          error ? 'border-red-500' : ''
        } ${!expanded ? 'overflow-hidden whitespace-nowrap' : 'whitespace-pre-wrap'}`}
      />
      {error ? (
        <span className="text-[11px] leading-tight text-red-600" role="alert">
          {error}
        </span>
      ) : null}
    </label>
  )
}
