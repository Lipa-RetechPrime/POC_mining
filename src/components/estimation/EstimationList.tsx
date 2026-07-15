import { Button } from '../ui/Button'
import type { Estimation } from '../../types/estimation'

export function EstimationList({
  items,
  onOpen,
  onDelete,
}: {
  items: Estimation[]
  onOpen: (id: string) => void
  onDelete: (id: string) => void
}) {
  if (items.length === 0) return null
  return (
    <div className="mx-auto max-w-[1100px] px-4 pt-4 sm:px-6">
      <div className="rounded-xl border border-portal-border bg-white/90 px-4 py-3 shadow-sm">
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
          Saved estimations
        </h2>
        <ul className="divide-y divide-gray-100">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"
            >
              <span className="text-gray-700">
                {item.blocks[0]?.sectorName ?? 'Estimation'}
                <span className="ml-2 text-xs text-gray-400">{item.id}</span>
              </span>
              <span className="flex gap-2">
                <Button
                  variant="secondary"
                  className="!px-3 !py-1 !text-xs"
                  onClick={() => item.id && onOpen(item.id)}
                >
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  className="!px-3 !py-1 !text-xs"
                  onClick={() => item.id && onDelete(item.id)}
                >
                  Delete
                </Button>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
