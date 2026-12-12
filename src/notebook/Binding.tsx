import { useId } from 'react'
import { BINDINGS, type BindingId, type Mode } from './bindings'

const PAD = 44

/**
 * Renders one layer of a binding. Place it absolutely with its spine/gutter at
 * `left: 0` of the positioned parent; it spills PAD units either side.
 */
export function BindingLayer({
  id,
  height,
  mode,
  layer,
  scale = 1,
}: {
  id: BindingId
  height: number
  mode: Mode
  layer: 'back' | 'front'
  scale?: number
}) {
  const uid = useId().replace(/:/g, '')
  const parts = BINDINGS[id].draw(height, mode, uid)
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute top-0"
      style={{ left: -PAD * scale, width: PAD * 2 * scale, height: height * scale, overflow: 'visible' }}
      viewBox={`${-PAD} 0 ${PAD * 2} ${height}`}
    >
      {parts.defs && <defs>{parts.defs}</defs>}
      {layer === 'back' ? (
        parts.back
      ) : (
        <>
          {parts.holes}
          {parts.front}
        </>
      )}
    </svg>
  )
}
