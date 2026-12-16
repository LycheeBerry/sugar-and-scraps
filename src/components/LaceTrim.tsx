import { useId } from 'react'

/**
 * A strip of paper lace to run along an edge: scallops with pinholes,
 * teardrop petals, a fine mesh band and tiny flowers, matching the doily.
 * Height is 30 units; it scales to the parent's width.
 */
export function LaceTrim({ flip = false, className = '', color = '#fffaf3' }: { flip?: boolean; className?: string; color?: string }) {
  const id = useId().replace(/:/g, '')
  const H = 30
  return (
    <svg
      aria-hidden
      className={`pointer-events-none block w-full ${className}`}
      style={{ height: H, transform: flip ? 'scaleY(-1)' : undefined }}
      preserveAspectRatio="none"
    >
      <defs>
        <pattern id={`tile${id}`} width="24" height={H} patternUnits="userSpaceOnUse">
          {/* body band */}
          <rect width="24" height="18" fill="#fff" />
          {/* scallop */}
          <circle cx="12" cy="18" r="11.5" fill="#fff" />
          {/* pinhole in the scallop */}
          <circle cx="12" cy="24.5" r="1.5" fill="#000" />
          {/* little arc of dots inside the scallop */}
          <circle cx="6.5" cy="20.5" r="0.9" fill="#000" />
          <circle cx="17.5" cy="20.5" r="0.9" fill="#000" />
          {/* teardrop petal */}
          <path d="M12 9.5 C 14.2 12, 14.2 15, 12 17 C 9.8 15, 9.8 12, 12 9.5z" fill="#000" />
          {/* flower between petals */}
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={24 + 2.4 * Math.cos((a * Math.PI) / 180)} cy={12 + 2.4 * Math.sin((a * Math.PI) / 180)} r="1.05" fill="#000" />
          ))}
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={`b${a}`} cx={2.4 * Math.cos((a * Math.PI) / 180)} cy={12 + 2.4 * Math.sin((a * Math.PI) / 180)} r="1.05" fill="#000" />
          ))}
          {/* mesh row */}
          {[2, 6, 10, 14, 18, 22].map((x) => (
            <circle key={x} cx={x} cy="4.2" r="0.95" fill="#000" />
          ))}
          {[4, 8, 12, 16, 20].map((x) => (
            <circle key={x} cx={x} cy="7" r="0.75" fill="#000" />
          ))}
        </pattern>
        <mask id={`m${id}`}>
          <rect width="100%" height={H} fill={`url(#tile${id})`} />
        </mask>
        <filter id={`g${id}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" />
          <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0.08 0" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <filter id={`s${id}`} x="-5%" y="-30%" width="110%" height="160%">
          <feDropShadow dx="0" dy="1.5" stdDeviation="1.2" floodColor="#5a1626" floodOpacity="0.3" />
        </filter>
      </defs>
      <g filter={`url(#s${id})`}>
        <g mask={`url(#m${id})`}>
          <rect width="100%" height={H} fill={color} />
          <rect width="100%" height={H} fill="#fff" filter={`url(#g${id})`} />
        </g>
      </g>
    </svg>
  )
}
