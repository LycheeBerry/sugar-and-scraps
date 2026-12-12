import { useId } from 'react'

/**
 * A paper doily: soft off-white paper with grain, a fine scalloped edge and
 * rings of small, delicate cut-outs.
 */
export function Doily({ className = '', color = '#fffaf3' }: { className?: string; color?: string }) {
  const id = useId().replace(/:/g, '')
  const C = 200
  const ring = (n: number, r: number, phase = 0) =>
    Array.from({ length: n }, (_, i) => {
      const a = ((i + phase) / n) * Math.PI * 2
      return { x: C + r * Math.cos(a), y: C + r * Math.sin(a), deg: (a * 180) / Math.PI }
    })

  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden>
      <defs>
        <pattern id={`mesh${id}`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx="3.5" cy="3.5" r="1.25" fill="#000" />
        </pattern>
        <mask id={`m${id}`}>
          {/* paper body with a fine double scallop */}
          <circle cx={C} cy={C} r="182" fill="#fff" />
          {ring(72, 184).map((p, i) => (
            <circle key={`s${i}`} cx={p.x} cy={p.y} r="8.5" fill="#fff" />
          ))}
          {/* pin-holes in every scallop */}
          {ring(72, 186).map((p, i) => (
            <circle key={`h${i}`} cx={p.x} cy={p.y} r="1.6" fill="#000" />
          ))}
          {/* little teardrop petals */}
          {ring(60, 168, 0.5).map((p, i) => (
            <path
              key={`p${i}`}
              d="M0 0 C 3 -2.6, 9 -2.2, 11 0 C 9 2.2, 3 2.6, 0 0z"
              transform={`translate(${p.x} ${p.y}) rotate(${p.deg + 180}) translate(-5.5 0)`}
              fill="#000"
            />
          ))}
          {/* a row of tiny dots */}
          {ring(96, 154).map((p, i) => (
            <circle key={`d${i}`} cx={p.x} cy={p.y} r="1.1" fill="#000" />
          ))}
          {/* fine lace mesh band */}
          <circle cx={C} cy={C} r="143" fill="none" stroke={`url(#mesh${id})`} strokeWidth="14" />
          {/* tiny five-dot flowers */}
          {ring(24, 122).flatMap((p, i) =>
            [0, 72, 144, 216, 288].map((a) => (
              <circle
                key={`f${i}-${a}`}
                cx={p.x + 3.6 * Math.cos((a * Math.PI) / 180)}
                cy={p.y + 3.6 * Math.sin((a * Math.PI) / 180)}
                r="1.7"
                fill="#000"
              />
            )),
          )}
          {ring(24, 122, 0.5).map((p, i) => (
            <circle key={`fd${i}`} cx={p.x} cy={p.y} r="1" fill="#000" />
          ))}
          {/* embossed inner border */}
          <circle cx={C} cy={C} r="110" fill="none" stroke="#000" strokeWidth="0.9" strokeDasharray="1.5 3" />
        </mask>
        <filter id={`grain${id}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" />
          <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0.09 0" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <radialGradient id={`shade${id}`} cx="0.42" cy="0.38" r="0.7">
          <stop offset="0" stopColor="#fff" stopOpacity="0.6" />
          <stop offset="0.7" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#c9a99a" stopOpacity="0.18" />
        </radialGradient>
        <filter id={`lift${id}`} x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="2.2" floodColor="#5a1626" floodOpacity="0.28" />
        </filter>
      </defs>
      <g filter={`url(#lift${id})`}>
        <g mask={`url(#m${id})`}>
          <rect width="400" height="400" fill={color} />
          <rect width="400" height="400" fill={`url(#shade${id})`} />
          <rect width="400" height="400" fill="#fff" filter={`url(#grain${id})`} />
        </g>
      </g>
    </svg>
  )
}
