import type { InputHTMLAttributes } from 'react'

export function Input({
  label,
  error,
  suffix,
  className = '',
  id,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label?: string
  error?: string
  suffix?: string
}) {
  const inputId = id ?? props.name
  return (
    <label className={`flex flex-col gap-1 ${className}`}>
      {label ? (
        <span className="text-xs font-medium leading-none text-[#6B7280]">{label}</span>
      ) : null}
      <span className="relative block">
        <input
          id={inputId}
          className={`box-border h-9 w-full rounded-[4px] border border-[#D1D5DB] bg-white px-3 text-sm leading-none text-[#111827] placeholder:text-[#9CA3AF] outline-none transition focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6]/30 read-only:bg-[#F9FAFB] read-only:text-[#4B5563] ${
            error ? 'border-red-500' : ''
          } ${suffix ? 'pr-7' : ''}`}
          {...props}
        />
        {suffix ? (
          <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-[#9CA3AF]">
            {suffix}
          </span>
        ) : null}
      </span>
      {error ? (
        <span className="text-[11px] leading-tight text-red-600" role="alert">
          {error}
        </span>
      ) : null}
    </label>
  )
}
