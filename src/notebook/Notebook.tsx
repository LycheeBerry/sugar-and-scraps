import { BindingLayer } from './Binding'
import type { BindingId } from './bindings'
import { CoverArt, NB_H, NB_W } from './CoverArt'

const PAGE_EDGES =
  'repeating-linear-gradient(0deg, #fffaf2 0 1.2px, #ead9c6 1.2px 2px)'
const PAGE_EDGES_V =
  'repeating-linear-gradient(90deg, #fffaf2 0 1.2px, #ead9c6 1.2px 2px)'

/**
 * A closed notebook with real-feeling depth: back board, a block of page
 * edges, a padded cloth cover, a drop shadow, and the chosen binding.
 */
export function Notebook({ binding, scale = 1 }: { binding: BindingId; scale?: number }) {
  const u = (n: number) => n * scale
  return (
    <div className="relative" style={{ width: u(NB_W + 14), height: u(NB_H + 14) }}>
      <div className="absolute left-0 top-0 origin-top-left" style={{ width: NB_W, height: NB_H, transform: `scale(${scale})` }}>
        {/* cast shadow on the "table" */}
        <div
          aria-hidden
          className="absolute rounded-2xl"
          style={{ inset: '18px -6px -22px 10px', background: 'rgb(110 20 40 / 0.35)', filter: 'blur(16px)' }}
        />
        {/* back board */}
        <div aria-hidden className="absolute rounded-[4px_12px_12px_4px] " style={{ background: "rgb(var(--gingham-rgb, 214 58 79))", filter: "brightness(0.72) saturate(1.1)", left: 3, top: 9, width: NB_W + 6, height: NB_H }} />
        {/* page block: edges peek out on the right and bottom */}
        <div aria-hidden className="absolute rounded-[2px_8px_8px_2px]" style={{ left: 2, top: 3, width: NB_W + 2, height: NB_H + 2, background: PAGE_EDGES_V }} />
        <div aria-hidden className="absolute rounded-b-md" style={{ left: 2, top: NB_H - 4, width: NB_W - 2, height: 9, background: PAGE_EDGES }} />
        <div aria-hidden className="absolute" style={{ left: NB_W - 2, top: 4, width: 6, height: NB_H, background: PAGE_EDGES_V, borderRadius: '0 6px 6px 0', boxShadow: 'inset -1px 0 2px rgb(120 70 40 / 0.25)' }} />

        {/* binding, back half */}
        <BindingLayer id={binding} height={NB_H} mode="closed" layer="back" />

        {/* front cover */}
        <div className="absolute inset-0">
          <CoverArt comingSoon animate />
        </div>

        {/* binding, holes + front half */}
        <BindingLayer id={binding} height={NB_H} mode="closed" layer="front" />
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
