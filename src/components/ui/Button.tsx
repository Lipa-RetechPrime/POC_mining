import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'header' | 'outline'

const styles: Record<Variant, string> = {
  secondary:
    'border border-[#1C2533] text-[#1C2533] bg-white hover:bg-gray-50 rounded-md px-5 py-2',
  outline:
    'border border-[#8B5CF6] text-[#8B5CF6] bg-white hover:bg-[#F3E8FF] rounded-md px-5 py-2',
  ghost: 'bg-transparent text-[#6B7280] hover:bg-gray-100 rounded-md px-3 py-2',
  danger:
    'bg-[#8B5CF6] text-white rounded-full !w-7 !h-7 !min-w-7 !p-0 flex items-center justify-center shrink-0 text-sm leading-none hover:bg-[#7C3AED]',
  header:
    'bg-white text-[#1C2533] hover:bg-gray-50 rounded-md px-4 py-2 text-sm font-medium',
  primary:
    'bg-[#1C2533] text-white hover:bg-[#141b26] rounded-md px-5 py-2',
}

export function Button({
  variant = 'primary',
  className = '',
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; children: ReactNode }) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-1.5 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-portal-purple focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
