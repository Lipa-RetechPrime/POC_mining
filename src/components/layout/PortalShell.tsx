import type { ReactNode } from 'react'
import { Button } from '../ui/Button'
import LOGO_WHITE from '../../assets/LOGO_WHITE.png'


export function PortalShell({
  children,
  onAddEstimation,
  listSlot,
}: {
  children: ReactNode
  onAddEstimation?: () => void
  listSlot?: ReactNode
}) {
  return (
    <div className="min-h-screen bg-portal-surface">
      <nav className="flex items-center justify-between flex-wrap bg-[--color-portal-navy] px-[60px] py-[15px]">
      <div className="flex items-center flex-shrink-0 text-white mr-6">
        <img src={LOGO_WHITE} alt="" className="mr-[10px]" />
        <span className="text-sm tracking-tight"><b>MCE</b> Portal<br />
          Mining Cost Estimation System</span>
      </div>
      
      {onAddEstimation ? (
          <Button variant="header" onClick={onAddEstimation}>
            <span className="text-base leading-none">+</span>
            Add New Cost Estimation
          </Button>
        ) : null}
    </nav>
      {listSlot}
      <main className=" px-4 py-7 sm:px-6">{children}</main>
    </div>
  )
}
