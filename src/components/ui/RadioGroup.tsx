export function RadioGroup({
  name,
  value,
  onChange,
  options,
  legend,
}: {
  name: string
  value: string
  onChange: (value: string) => void
  options: Array<{ value: string; label: string }>
  legend?: string
}) {
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      {legend ? <legend className="sr-only">{legend}</legend> : null}
      <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1.5 text-xs">
        <span className="shrink-0 self-center font-medium leading-none text-[#6B7280]">
          Calculation Mode:
        </span>
        <div className="flex flex-nowrap items-center gap-x-3">
          {options.map((opt) => (
            <label
              key={opt.value}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap text-[#374151]"
            >
              <span className="inline-flex h-4 w-3.5 shrink-0 items-center justify-center">
                <input
                  type="radio"
                  name={name}
                  value={opt.value}
                  checked={value === opt.value}
                  onChange={() => onChange(opt.value)}
                  className="m-0 block h-3.5 w-3.5 appearance-none rounded-full border border-[#D1D5DB] bg-white checked:border-[#8B5CF6] checked:bg-[radial-gradient(circle_at_center,#8B5CF6_0_38%,transparent_40%)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]/40"
                />
              </span>
              <span className="leading-none">{opt.label}</span>
            </label>
          ))}
        </div>
      </div>
    </fieldset>
  )
}
