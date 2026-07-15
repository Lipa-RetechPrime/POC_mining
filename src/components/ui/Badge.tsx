import type { ReactNode } from 'react'
import { MaterialIcon } from './MaterialIcon'

export function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-portal-purple-soft px-3 py-1.5 text-[13px] font-medium text-portal-purple-text">
      <MaterialIcon name="info" size={16} />
      {children}
    </span>
  )
}
