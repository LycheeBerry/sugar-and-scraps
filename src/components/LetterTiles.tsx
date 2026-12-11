import type { CSSProperties } from 'react'

/** Pink cut-paper letter tiles, gently arched like the reference cover. */
export function LetterTiles({
  text,
  arc = 'up',
  delay = 0,
  className = '',
}: {
  text: string
  arc?: 'up' | 'down' | 'none'
  delay?: number
  className?: string
}) {
  const letters = text.split('')
  const mid = (letters.length - 1) / 2
  const dir = arc === 'up' ? 1 : arc === 'down' ? -1 : 0
  return (
    <span className={`flex justify-center gap-[0.12em] ${className}`} aria-label={text} role="img">
      {letters.map((ch, i) => {
        const off = i - mid
        const r = dir * off * 5 + (i % 2 ? 2 : -2)
        return (
          <span
            key={i}
            aria-hidden
            className="animate-tile-drop font-serif inline-flex h-[1.45em] w-[1.05em] items-center justify-center rounded-[3px] bg-tile text-gingham shadow-[0_2px_3px_rgb(120_30_40/0.25)]"
            style={
              {
                '--r': `${r}deg`,
                marginTop: `${dir * off * off * 0.06}em`,
                animationDelay: `${delay + i * 0.08}s`,
              } as CSSProperties
            }
          >
            {ch}
          </span>
        )
      })}
    </span>
  )
}
