import type { SelectHTMLAttributes } from 'react'

const CHEVRON_GRAY =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath fill='%238B5CF6' d='M1 1l5 5 5-5'/%3E%3C/svg%3E\")"
const CHEVRON_MUTED =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath fill='%239CA3AF' d='M1 1l5 5 5-5'/%3E%3C/svg%3E\")"

export function Select({
  label,
  error,
  className = '',
  children,
  id,
  filled,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string
  error?: string
  /** Filled phase selection uses light gray surface like the screenshot */
  filled?: boolean
}) {
  const selectId = id ?? props.name
  const isFilled = filled ?? Boolean(props.value)
  return (
    <label className={`flex flex-col gap-1 ${className}`}>
      {label ? (
        <span className="text-xs font-medium leading-none text-[#6B7280]">{label}</span>
      ) : null}
      <select
        id={selectId}
        className={`box-border h-9 w-full min-w-0 appearance-none rounded-[4px] border border-[#D1D5DB] bg-[length:10px] bg-[right_0.55rem_center] bg-no-repeat px-2.5 pr-7 text-[13px] leading-tight outline-none transition focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6]/30 ${
          isFilled
            ? 'bg-[#F3F4F6] text-[#374151]'
            : 'bg-white text-[#9CA3AF]'
        } ${error ? 'border-red-500' : ''}`}
        style={{
          backgroundImage: isFilled ? CHEVRON_MUTED : CHEVRON_GRAY,
        }}
        {...props}
      >
        {children}
      </select>
      {error ? (
        <span className="text-[11px] leading-tight text-red-600" role="alert">
          {error}
        </span>
      ) : null}
    </label>
  )
}
