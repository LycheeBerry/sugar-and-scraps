import { BindingLayer } from './Binding'
import type { BindingId } from './bindings'
import { CoverArt, type CoverTitle } from './CoverArt'
import { NB_H, NB_W } from './CoverArt'

const EDGES_H = 'repeating-linear-gradient(0deg, #fffaf2 0 1.4px, #e6d3bf 1.4px 2.4px)'
const EDGES_V = 'repeating-linear-gradient(90deg, #fffaf2 0 1.4px, #e6d3bf 1.4px 2.4px)'
const T = 16 // book thickness in units

/** CSS for a slight top-down camera angle. */
export const TILT = 'perspective(1700px) rotateX(16deg) rotateZ(-1.2deg)'

/**
 * A closed notebook seen from slightly above: back board, a thick block of
 * page edges along the front, a padded cloth cover, shadow and binding.
 */
export function Notebook({
  binding,
  scale = 1,
  title,
  comingSoon = true,
  tilt = true,
}: {
  binding: BindingId
  scale?: number
  title?: CoverTitle
  comingSoon?: boolean
  tilt?: boolean
}) {
  const u = (n: number) => n * scale
  return (
    <div className="relative" style={{ width: u(NB_W + 14), height: u(NB_H + T + 18) }}>
      <div
        className="absolute left-0 top-0 origin-top-left"
        style={{ width: NB_W, height: NB_H, transform: `scale(${scale})` }}
      >
        <div className="relative h-full w-full" style={{ transform: tilt ? TILT : undefined, transformOrigin: '50% 60%' }}>
          {/* cast shadow on the table */}
          <div
            aria-hidden
            className="absolute rounded-2xl"
            style={{ inset: `${T + 10}px -10px ${-T - 22}px 6px`, background: 'rgb(90 15 30 / 0.4)', filter: 'blur(18px)' }}
          />
          {/* back board, peeking out below the pages */}
          <div
            aria-hidden
            className="absolute"
            style={{
              left: 2,
              top: T + 3,
              width: NB_W + 3,
              height: NB_H,
              borderRadius: '4px 12px 12px 4px',
              background: 'rgb(var(--gingham-rgb, 214 58 79))',
              filter: 'brightness(0.62) saturate(1.1)',
            }}
          />
          {/* page block: the front face shows the stacked page edges */}
          <div aria-hidden className="absolute" style={{ left: 3, top: NB_H - 6, width: NB_W - 3, height: T + 4, background: EDGES_H, borderRadius: '0 0 8px 3px', boxShadow: 'inset 0 -3px 4px rgb(120 70 40 / 0.18)' }} />
          <div aria-hidden className="absolute" style={{ left: NB_W - 3, top: 6, width: 4, height: NB_H + T - 4, background: EDGES_V, borderRadius: '0 6px 8px 0' }} />

          <BindingLayer id={binding} height={NB_H} mode="closed" layer="back" />

          {/* front cover */}
          <div className="absolute inset-0" style={{ boxShadow: '0 2px 0 rgb(255 255 255 / 0.5), 0 3px 2px rgb(60 10 20 / 0.25)', borderRadius: '4px 12px 12px 4px' }}>
            <CoverArt title={title} comingSoon={comingSoon} animate />
          </div>

          <BindingLayer id={binding} height={NB_H} mode="closed" layer="front" />
        </div>
      </div>
    </div>
  )
}

/** Fit a notebook of the given unit size into the viewport. */
// eslint-disable-next-line react-refresh/only-export-components
export function fitScale(w: number, h: number, padX = 48, padY = 180) {
  if (typeof window === 'undefined') return 1
  return Math.min(1.25, (window.innerWidth - padX) / w, (window.innerHeight - padY) / h)
}
