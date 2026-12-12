import type { CSSProperties } from 'react'

// Slightly uneven hand-cut paper edges, chosen per letter.
const CUTS = [
  'polygon(2% 1%, 98% 0, 100% 97%, 1% 100%)',
  'polygon(0 2%, 97% 0, 99% 100%, 2% 98%)',
  'polygon(1% 0, 100% 2%, 98% 99%, 0 100%)',
  'polygon(3% 1%, 99% 1%, 97% 100%, 0 97%)',
]

/** Pink cut-paper letter tiles, gently arched like a handmade cover. */
export function LetterTiles({
  text,
  arc = 'up',
  delay = 0,
  className = '',
  animate = true,
}: {
  text: string
  arc?: 'up' | 'down' | 'none'
  delay?: number
  className?: string
  animate?: boolean
}) {
  const letters = text.split('')
  const mid = (letters.length - 1) / 2
  const dir = arc === 'up' ? 1 : arc === 'down' ? -1 : 0
  return (
    <span className={`flex justify-center gap-[0.1em] ${className}`} aria-label={text} role="img">
      {letters.map((ch, i) => {
        const off = i - mid
        const r = dir * off * 6 + ((i * 7) % 5) - 2
        return (
          <span
            key={i}
            aria-hidden
            className={`${animate ? 'animate-tile-drop' : ''} relative inline-flex h-[1.42em] w-[1.06em] items-center justify-center drop-shadow-[0_1.5px_1.5px_rgb(90_20_35/0.35)]`}
            style={
              {
                '--r': `${r}deg`,
                transform: animate ? undefined : `rotate(${r}deg)`,
                marginTop: `${dir * off * off * 0.07}em`,
                animationDelay: `${delay + i * 0.08}s`,
              } as CSSProperties
            }
          >
            <span
              className="absolute inset-0"
              style={{
                clipPath: CUTS[i % CUTS.length],
                background:
                  'radial-gradient(circle at 30% 25%, rgb(255 255 255 / 0.45), transparent 60%), linear-gradient(160deg, #f9d3db, #f2b4c1)',
              }}
            />
            <span className="font-serif relative -mt-[0.04em] text-gingham" style={{ textShadow: '0 0.5px 0 rgb(255 255 255 / 0.5)' }}>
              {ch}
            </span>
          </span>
        )
      })}
    </span>
  )
}
