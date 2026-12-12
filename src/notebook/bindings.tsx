import type { ReactNode } from 'react'

/**
 * Binding styles, drawn in "notebook units" with x = 0 at the spine edge of the
 * cover (closed) or at the gutter between two pages (open). Positive x is the
 * cover/right page, negative x is past the edge (closed) or the left page (open).
 */
export type BindingId = 'coil' | 'twin' | 'disc' | 'comb' | 'rings' | 'ribbon'
export type Mode = 'closed' | 'open'

interface Parts {
  /** Gradients / filters used by the layers. */
  defs?: ReactNode
  /** Drawn underneath the cover (only the bit past the edge shows). */
  back?: ReactNode
  /** Holes / slots punched in the paper, drawn on top of the cover. */
  holes: ReactNode
  /** Drawn on top of everything. */
  front: ReactNode
}

export interface BindingStyle {
  label: string
  blurb: string
  draw: (h: number, mode: Mode, uid: string) => Parts
}

const HX = 16
const HOLE = '#6b2a36'

function spread(h: number, pitch: number, margin = 22) {
  const n = Math.floor((h - margin * 2) / pitch)
  const start = (h - n * pitch) / 2
  return Array.from({ length: n + 1 }, (_, i) => start + i * pitch)
}

/** A drawn "tube": dark outline, body colour, thin highlight. */
function Tube({ d, w, dark, body, light }: { d: string; w: number; dark: string; body: string; light: string }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={dark} strokeWidth={w + 2} />
      <path d={d} stroke={body} strokeWidth={w} />
      <path d={d} stroke={light} strokeWidth={Math.max(1, w * 0.32)} transform="translate(-0.5 -0.7)" opacity="0.9" />
    </g>
  )
}

function RoundHole({ x, y, r = 3.2 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y + 0.6} r={r + 0.8} fill="#fff" opacity="0.55" />
      <circle cx={x} cy={y} r={r} fill={HOLE} />
    </g>
  )
}

const PINK = { dark: '#c05a7a', body: '#f6a8c2', light: '#ffe3ec' }
const GOLD = { dark: '#a37b3b', body: '#e8c77e', light: '#fff4d2' }
const sides = (mode: Mode) => (mode === 'open' ? [-HX, HX] : [HX])

export const BINDINGS: Record<BindingId, BindingStyle> = {
  coil: {
    label: 'Single coil',
    blurb: 'One continuous slanted spiral, like a classic school notebook.',
    draw(h, mode, uid) {
      const ys = spread(h, 15)
      const id = (n: string) => `${n}-${uid}`
      const front =
        mode === 'open'
          ? (y: number) => `M ${-HX} ${y + 5} C -12 ${y - 13}, 12 ${y - 17}, ${HX} ${y}`
          : (y: number) => `M ${HX} ${y} C 6 ${y - 3}, -12 ${y - 5}, -15 ${y + 2}`
      const back = (y: number) => `M -15 ${y + 2} C -13 ${y + 9}, 0 ${y + 11}, 8 ${y + 10}`
      const defs = (
        <>
          <linearGradient id={id('wire')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4d4d5e" />
            <stop offset="0.22" stopColor="#b9b9c8" />
            <stop offset="0.4" stopColor="#ffffff" />
            <stop offset="0.55" stopColor="#d4d4e0" />
            <stop offset="0.8" stopColor="#7c7c8f" />
            <stop offset="1" stopColor="#424252" />
          </linearGradient>
          <linearGradient id={id('wireBack')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3b3b48" />
            <stop offset="0.45" stopColor="#8f8fa0" />
            <stop offset="1" stopColor="#353542" />
          </linearGradient>
          <radialGradient id={id('hole')} cx="0.45" cy="0.4" r="0.6">
            <stop offset="0" stopColor="#2a0a12" />
            <stop offset="0.7" stopColor="#4a1420" />
            <stop offset="1" stopColor="#7a2e3c" />
          </radialGradient>
          <filter id={id('shadow')} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.3" />
          </filter>
          <filter id={id('soft')} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="0.35" />
          </filter>
          {/* a glint that sweeps down the coil every few seconds */}
          <linearGradient id={id('sweep')} gradientUnits="userSpaceOnUse" x1="0" y1="-140" x2="0" y2="0">
            <stop offset="0" stopColor="#000" />
            <stop offset="0.5" stopColor="#fff" />
            <stop offset="1" stopColor="#000" />
            <animateTransform attributeName="gradientTransform" type="translate" from="0 0" to={`0 ${h + 140}`} dur="5.5s" repeatCount="indefinite" />
          </linearGradient>
          <mask id={id('glint')} maskUnits="userSpaceOnUse" x="-60" y="0" width="120" height={h}>
            <rect x="-60" y="0" width="120" height={h} fill={`url(#${id('sweep')})`} />
          </mask>
        </>
      )
      const holes = ys.flatMap((y) =>
        sides(mode).map((x) => {
          const cy = mode === 'open' && x < 0 ? y + 5 : y
          return (
            <g key={`${x}-${y}`}>
              <ellipse cx={x + 0.3} cy={cy + 1.1} rx="3.9" ry="3.6" fill="#fff" opacity="0.55" />
              <ellipse cx={x} cy={cy} rx="3.4" ry="3.2" fill={`url(#${id('hole')})`} />
            </g>
          )
        }),
      )
      const tubes = (
        <>
          {/* shadows the wire casts on the paper */}
          <g fill="none" stroke="#3a0d18" strokeWidth="3.2" strokeLinecap="round" opacity="0.38" filter={`url(#${id('shadow')})`}>
            {ys.map((y) => (
              <path key={y} d={front(y)} transform="translate(2.2 3.4)" />
            ))}
          </g>
          {/* dark rim, shaded body, crisp specular line */}
          <g fill="none" strokeLinecap="round">
            {ys.map((y) => (
              <g key={y}>
                <path d={front(y)} stroke="#33333f" strokeWidth="4.4" />
                <path d={front(y)} stroke={`url(#${id('wire')})`} strokeWidth="3.4" />
                <path d={front(y)} stroke="#fff" strokeWidth="0.9" opacity="0.95" transform="translate(-0.2 -0.85)" filter={`url(#${id('soft')})`} />
              </g>
            ))}
          </g>
          {/* moving glint */}
          <g fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" mask={`url(#${id('glint')})`} opacity="0.85">
            {ys.map((y) => (
              <path key={y} d={front(y)} transform="translate(-0.2 -0.5)" />
            ))}
          </g>
        </>
      )
      if (mode === 'open') return { defs, holes, front: tubes }
      return {
        defs,
        back: (
          <g fill="none" strokeLinecap="round" filter={`url(#${id('soft')})`}>
            {ys.map((y) => (
              <g key={y}>
                <path d={back(y)} stroke="#2a2a35" strokeWidth="4.2" />
                <path d={back(y)} stroke={`url(#${id('wireBack')})`} strokeWidth="3.2" />
              </g>
            ))}
          </g>
        ),
        holes,
        front: tubes,
      }
    },
  },

  twin: {
    label: 'Twin loop (Wire-O)',
    blurb: 'Pairs of parallel wire loops that let the book lie flat.',
    draw(h, mode) {
      const ys = spread(h, 17)
      const holes = ys.flatMap((y) =>
        sides(mode).map((x) => (
          <g key={`${x}-${y}`}>
            <rect x={x - 3} y={y - 2.4} width="6" height="6" rx="1" fill="#fff" opacity="0.55" />
            <rect x={x - 3} y={y - 3} width="6" height="6" rx="1" fill={HOLE} />
          </g>
        )),
      )
      const offs = [-1.8, 1.8]
      if (mode === 'open') {
        return {
          holes,
          front: ys.flatMap((y) =>
            offs.map((o) => <Tube key={`${y}${o}`} d={`M ${-HX} ${y + o} C -10 ${y + o - 15}, 10 ${y + o - 15}, ${HX} ${y + o}`} w={1.6} {...PINK} />),
          ),
        }
      }
      return {
        back: ys.flatMap((y) =>
          offs.map((o) => <Tube key={`${y}${o}`} d={`M -16 ${y + o + 4} Q -16 ${y + o + 9} -6 ${y + o + 9} L 10 ${y + o + 9}`} w={1.6} dark="#a8506c" body="#d98aa5" light="#f3c4d4" />),
        ),
        holes,
        front: ys.flatMap((y) =>
          offs.map((o) => <Tube key={`${y}${o}`} d={`M ${HX} ${y + o} L -6 ${y + o} Q -16 ${y + o} -16 ${y + o + 4}`} w={1.6} {...PINK} />),
        ),
      }
    },
  },

  disc: {
    label: 'Disc-bound',
    blurb: 'Mushroom-cut pages that pop on and off pastel discs, like a planner.',
    draw(h, mode) {
      const ys = spread(h, (h - 60) / 7, 30)
      const slot = (x: number, y: number, flip: boolean) => {
        const s = flip ? -1 : 1
        return (
          <g key={`${x}-${y}`} fill={HOLE}>
            <rect x={flip ? x - 2 : 0} y={y - 2} width={Math.abs(x) + 2} height="4" />
            <circle cx={x + s * 3} cy={y} r="4.6" />
          </g>
        )
      }
      const disc = (y: number, rx: number) => (
        <g key={y}>
          <ellipse cx="0" cy={y + 1.5} rx={rx + 1} ry="23" fill="#4a8b6e" opacity="0.25" />
          <ellipse cx="0" cy={y} rx={rx} ry="22" fill="#bfe8d6" stroke="#6fb394" strokeWidth="1.6" />
          <ellipse cx="0" cy={y} rx={rx * 0.45} ry="16" fill="none" stroke="#fff" strokeWidth="1.4" opacity="0.8" />
          <path d={`M ${-rx * 0.6} ${y - 14} q ${rx * 0.2} -5 ${rx * 0.6} -6`} stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </g>
      )
      if (mode === 'open') {
        return { holes: ys.flatMap((y) => [slot(-11, y, true), slot(11, y, false)]), front: ys.map((y) => disc(y, 8)) }
      }
      return { holes: ys.map((y) => slot(11, y, false)), front: ys.map((y) => disc(y, 6.5)) }
    },
  },

  comb: {
    label: 'Plastic comb',
    blurb: 'A chunky curled plastic spine with fingers through rectangular slots.',
    draw(h, mode) {
      const ys = spread(h, 19)
      const slotX = mode === 'open' ? [-HX, HX] : [HX]
      const holes = ys.flatMap((y) =>
        slotX.map((x) => <rect key={`${x}-${y}`} x={x - 2.5} y={y - 4.5} width="5" height="9" rx="1" fill={HOLE} />),
      )
      const spine = (x: number, w: number) => (
        <g key="spine">
          <rect x={x} y="6" width={w} height={h - 12} rx={w / 2} fill="#e77fa0" stroke="#b44d6f" strokeWidth="1.6" />
          <rect x={x + w * 0.22} y="12" width={w * 0.18} height={h - 24} rx="2" fill="#ffd3e0" opacity="0.9" />
        </g>
      )
      const finger = (x1: number, x2: number, y: number) => (
        <g key={`${x1}-${y}`}>
          <rect x={Math.min(x1, x2)} y={y - 4} width={Math.abs(x2 - x1)} height="8" rx="4" fill="#f48fb1" stroke="#b44d6f" strokeWidth="1.4" />
          <rect x={Math.min(x1, x2) + 3} y={y - 2.6} width={Math.abs(x2 - x1) - 6} height="1.8" rx="0.9" fill="#ffe3ec" />
        </g>
      )
      if (mode === 'open') {
        return { holes, front: [spine(-10, 20), ...ys.map((y) => finger(-HX - 2, HX + 2, y))] }
      }
      return { back: spine(-24, 20), holes, front: ys.map((y) => finger(-14, HX + 3, y)) }
    },
  },

  rings: {
    label: 'Planner rings',
    blurb: 'Six big gold rings in pairs, like a refillable binder journal.',
    draw(h, mode) {
      const g = 22
      const ys = [h * 0.16, h * 0.16 + g, h / 2 - g / 2, h / 2 + g / 2, h * 0.84 - g, h * 0.84]
      const holes = ys.flatMap((y) => sides(mode).map((x) => <RoundHole key={`${x}-${y}`} x={x} y={y} r={4.4} />))
      if (mode === 'open') {
        return { holes, front: ys.map((y) => <Tube key={y} d={`M ${-HX} ${y} C -15 ${y - 34}, 15 ${y - 34}, ${HX} ${y}`} w={4.5} {...GOLD} /> ) }
      }
      return {
        back: ys.map((y) => <Tube key={y} d={`M -30 ${y} C -30 ${y + 14}, -4 ${y + 16}, 10 ${y + 7}`} w={4.5} dark="#8c6630" body="#c9a45e" light="#ead29a" />),
        holes,
        front: ys.map((y) => <Tube key={y} d={`M ${HX} ${y} C 8 ${y - 20}, -30 ${y - 20}, -30 ${y}`} w={4.5} {...GOLD} />),
      }
    },
  },

  ribbon: {
    label: 'Ribbon laced',
    blurb: 'Grommet holes laced with satin ribbon and a bow, junk-journal style.',
    draw(h, mode) {
      const ys = spread(h, 42, 30)
      const grommet = (x: number, y: number) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="5.6" fill="#e8c77e" stroke="#a37b3b" strokeWidth="1.2" />
          <circle cx={x} cy={y} r="3" fill={HOLE} />
        </g>
      )
      const band = (d: string, k: string) => (
        <g key={k} fill="none" strokeLinecap="round">
          <path d={d} stroke="#c05a7a" strokeWidth="8" />
          <path d={d} stroke="#f6a8c2" strokeWidth="6" />
          <path d={d} stroke="#ffe3ec" strokeWidth="1.6" transform="translate(-0.6 -1)" />
        </g>
      )
      const bow = (x: number, y: number) => (
        <g transform={`translate(${x} ${y})`} key="bow">
          <path d="M0 0 C -6 10, -10 20, -8 30 L -2 26 L 2 31 C 3 20, 2 10, 0 0" fill="#f6a8c2" stroke="#c05a7a" strokeWidth="1.2" />
          <path d="M0 0 C 6 10, 12 18, 12 28 L 6 25 L 3 30 C 2 20, 1 10, 0 0" fill="#f48fb1" stroke="#c05a7a" strokeWidth="1.2" />
          <path d="M0 0 C -10 -14, -26 -10, -22 0 C -20 8, -8 4, 0 0z" fill="#f6a8c2" stroke="#c05a7a" strokeWidth="1.2" />
          <path d="M0 0 C 10 -14, 26 -10, 22 0 C 20 8, 8 4, 0 0z" fill="#f6a8c2" stroke="#c05a7a" strokeWidth="1.2" />
          <circle r="4.5" fill="#f48fb1" stroke="#c05a7a" strokeWidth="1.2" />
        </g>
      )
      if (mode === 'open') {
        return {
          holes: ys.flatMap((y) => [grommet(-HX, y), grommet(HX, y)]),
          front: [
            ...ys.slice(0, -1).flatMap((y, i) => [
              band(`M ${-HX} ${y} L ${HX} ${ys[i + 1]}`, `a${y}`),
              band(`M ${HX} ${y} L ${-HX} ${ys[i + 1]}`, `b${y}`),
            ]),
            bow(0, ys[0] - 2),
          ],
        }
      }
      return {
        back: ys.slice(0, -1).map((y, i) => band(`M -6 ${y + 21} L 12 ${ys[i + 1]}`, `k${y}`)),
        holes: ys.map((y) => grommet(HX, y)),
        front: [...ys.slice(0, -1).map((y) => band(`M ${HX} ${y} L -6 ${y + 21}`, `f${y}`)), bow(HX, ys[0] - 2)],
      }
    },
  },
}

export const BINDING_IDS = Object.keys(BINDINGS) as BindingId[]
export const isBinding = (v: string | null): v is BindingId => !!v && v in BINDINGS
