import { MaterialIcon } from './MaterialIcon'

export function Toast({
  message,
  onDismiss,
  className = '',
}: {
  message: string
  onDismiss?: () => void
  className?: string
}) {
  return (
    <div
      className={`flex w-full max-w-sm items-center rounded-[5px] border border-red-200 bg-white p-4 text-gray-700 shadow-card ${className}`}
      role="alert"
    >
      <div className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded bg-red-100 text-red-600">
        <MaterialIcon name="close" size={20} />
        <span className="sr-only">Error</span>
      </div>
      <div className="ms-3 text-sm font-normal">{message}</div>
      {onDismiss ? (
        <button
          type="button"
          className="ms-auto flex h-8 w-8 items-center justify-center rounded border border-transparent bg-transparent text-gray-500 hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-portal-purple"
          onClick={onDismiss}
          aria-label="Close"
        >
          <MaterialIcon name="close" size={20} />
        </button>
      ) : null}
    </div>
  )
}
