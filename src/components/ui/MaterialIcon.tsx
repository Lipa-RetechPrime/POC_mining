import type { HTMLAttributes } from 'react'

type MaterialIconProps = HTMLAttributes<HTMLSpanElement> & {
  name: string
  /** Pixel size; defaults to 20 */
  size?: number
  filled?: boolean
}

/** Google Material Icons / Material Symbols Outlined ligature span. */
export function MaterialIcon({
  name,
  size = 20,
  filled = false,
  className = '',
  style,
  ...props
}: MaterialIconProps) {
  return (
    <span
      className={`material-symbols-outlined select-none leading-none ${className}`}
      style={{
        fontSize: size,
        fontVariationSettings: filled
          ? "'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24"
          : "'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24",
        ...style,
      }}
      aria-hidden
      {...props}
    >
      {name}
    </span>
  )
}
