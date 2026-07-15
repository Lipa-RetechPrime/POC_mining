export function EntityTabs({
  tabs,
  activeId,
  onChange,
}: {
  tabs: Array<{ id: string; code: string }>
  activeId: string
  onChange: (id: string) => void
}) {
  return (
    <div className="mb-6 flex gap-2.5" role="tablist" aria-label="Entity">
      {tabs.map((tab) => {
        const active = tab.id === activeId
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={`rounded-full px-7 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-portal-purple ${
              active
                ? 'bg-portal-purple text-white'
                : 'bg-portal-inactive text-portal-muted hover:bg-gray-300'
            }`}
          >
            {tab.code}
          </button>
        )
      })}
    </div>
  )
}
