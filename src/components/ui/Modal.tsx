import { useEffect, type ReactNode } from 'react'
import { MaterialIcon } from './MaterialIcon'

export function Modal({
  open,
  title,
  onClose,
  children,
  footer,
  backdropClassName = 'bg-black/40',
  className = '',
}: {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  backdropClassName?: string
  className?: string
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="presentation">
      <button
        type="button"
        className={`absolute inset-0 ${backdropClassName}`}
        aria-label="Close dialog backdrop"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className={`relative z-10 flex max-h-[min(90vh,720px)] w-full max-w-4xl flex-col overflow-hidden rounded-card bg-white shadow-card ${className}`}
      >
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-portal-border px-5 py-4">
          <h2 id="modal-title" className="text-base font-semibold text-portal-title">
            {title}
          </h2>
          <button
            type="button"
            // className="inline-flex h-8 w-8 items-center justify-center rounded-full text-portal-muted hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-portal-purple"
            aria-label="Close"
            onClick={onClose}
          >
            <MaterialIcon name="cancel" size={20} className="text-[--color-portal-purple]" />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer ? (
          <footer className="flex shrink-0 justify-end gap-2 border-t border-portal-border px-5 py-3">
            {footer}
          </footer>
        ) : null}
      </div>
    </div>
  )
}
