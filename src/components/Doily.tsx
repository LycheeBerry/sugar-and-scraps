import { useId } from 'react'

/** A round paper doily: scalloped edge with rings of cut-out holes. */
export function Doily({ className = '', color = '#fff' }: { className?: string; color?: string }) {
  const id = useId().replace(/:/g, '')
  const C = 200
  const ring = (n: number, r: number) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2
      return { x: C + r * Math.cos(a), y: C + r * Math.sin(a), deg: (a * 180) / Math.PI }
    })

  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden>
      <defs>
        <mask id={`m${id}`}>
          {/* solid paper: body + scalloped edge */}
          <circle cx={C} cy={C} r="178" fill="#fff" />
          {ring(48, 180).map((p, i) => (
            <circle key={`s${i}`} cx={p.x} cy={p.y} r="14" fill="#fff" />
          ))}
          {/* outer pin-holes along the scallops */}
          {ring(48, 181).map((p, i) => (
            <circle key={`h${i}`} cx={p.x} cy={p.y} r="3.2" fill="#000" />
          ))}
          {/* petal cut-outs */}
          {ring(40, 164).map((p, i) => (
            <ellipse key={`p${i}`} cx={p.x} cy={p.y} rx="7.5" ry="3.4" transform={`rotate(${p.deg} ${p.x} ${p.y})`} fill="#000" />
          ))}
          {/* lattice ring */}
          {ring(36, 148).map((p, i) => (
            <rect key={`l${i}`} x={p.x - 4} y={p.y - 4} width="8" height="8" transform={`rotate(${p.deg + 45} ${p.x} ${p.y})`} fill="#000" />
          ))}
          {ring(64, 136).map((p, i) => (
            <circle key={`d${i}`} cx={p.x} cy={p.y} r="2.2" fill="#000" />
          ))}
          {/* fine inner border */}
          <circle cx={C} cy={C} r="127" fill="none" stroke="#000" strokeWidth="2" strokeDasharray="4 5" />
        </mask>
      </defs>
      <g mask={`url(#m${id})`}>
        <rect width="400" height="400" fill={color} />
      </g>
    </svg>
  )
}
