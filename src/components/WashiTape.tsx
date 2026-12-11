import type { CSSProperties } from 'react'

export function WashiTape({
  color = 'var(--color-mint)',
  dots = false,
  className = '',
  style,
}: {
  color?: string
  dots?: boolean
  className?: string
  style?: CSSProperties
}) {
  return (
    <span
      aria-hidden
      className={`washi ${dots ? 'washi-dots' : ''} pointer-events-none absolute block h-7 w-28 ${className}`}
      style={{ '--tape': color, ...style } as CSSProperties}
    />
  )
}
