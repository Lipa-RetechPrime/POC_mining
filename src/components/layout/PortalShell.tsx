import type { ReactNode } from 'react'
import { Button } from '../ui/Button'

function LogoMark() {
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden>
      <rect width="32" height="32" rx="7" fill="white" fillOpacity="0.1" />
      <path d="M8 22V11M8 22h16" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M12 18l3-4 2.8 2.2L23 10"
        stroke="#A78BFA"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function PortalShell({
  children,
  onAddEstimation,
  listSlot,
}: {
  children: ReactNode
  onAddEstimation: () => void
  listSlot?: ReactNode
}) {
  return (
    <div className="min-h-screen bg-portal-surface">
      <header className="flex h-14 items-center justify-between bg-portal-navy px-5 sm:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <LogoMark />
          <p className="truncate text-[15px] font-semibold tracking-tight text-white">
            MCE Portal
            <span className="mx-2 font-normal text-white/35">|</span>
            <span className="font-normal text-white/70">Mining Cost Estimation System</span>
          </p>
        </div>
        <Button variant="header" onClick={onAddEstimation}>
          <span className="text-base leading-none">+</span>
          Add New Cost Estimation
        </Button>
      </header>
      {listSlot}
      <main className="mx-auto max-w-[1120px] px-4 py-7 sm:px-6">{children}</main>
    </div>
  )
}
