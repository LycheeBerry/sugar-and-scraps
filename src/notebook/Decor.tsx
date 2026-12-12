import { useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from 'react'
import { NB_W } from './CoverArt'
import { FONTS, type DecorItem } from './data'
import { useNotebook } from './store'

function textStyle(it: DecorItem): CSSProperties {
  const base: CSSProperties = {
    fontFamily: FONTS[it.font ?? 'hand'].css,
    fontSize: it.size ?? 24,
    color: it.color ?? '#6b4148',
    fontWeight: it.bold ? 700 : 400,
    fontStyle: it.italic ? 'italic' : 'normal',
    textAlign: it.align ?? 'left',
    lineHeight: 1.15,
  }
  if (it.outline === 'sticker') {
    const o = Math.max(2, (it.size ?? 24) * 0.11)
    base.textShadow = [
      `${o}px 0 0 #fff`, `-${o}px 0 0 #fff`, `0 ${o}px 0 #fff`, `0 -${o}px 0 #fff`,
      `${o * 0.7}px ${o * 0.7}px 0 #fff`, `-${o * 0.7}px ${o * 0.7}px 0 #fff`, `${o * 0.7}px -${o * 0.7}px 0 #fff`, `-${o * 0.7}px -${o * 0.7}px 0 #fff`,
      `1px ${o + 2}px 3px rgb(80 20 30 / 0.3)`,
    ].join(', ')
  } else if (it.outline === 'outlined') {
    base.WebkitTextStroke = `${Math.max(1, (it.size ?? 24) * 0.05)}px ${it.color ?? '#6b4148'}`
    base.color = '#fff'
    base.paintOrder = 'stroke fill'
  }
  return base
}

/** One movable thing on a page: a text box or a sticker. */
function ItemView({ pageKey, it }: { pageKey: string; it: DecorItem }) {
  const nb = useNotebook()
  const edit = nb.mode === 'edit'
  const selected = edit && nb.selectedId === it.id
  const [editing, setEditing] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const sticker = it.kind === 'sticker' ? nb.stickers.find((s) => s.id === it.stickerId) : undefined

  const scale = () => {
    const root = ref.current?.closest('[data-page-root]') as HTMLElement | null
    return root ? root.getBoundingClientRect().width / NB_W : 1
  }

  function drag(e: RPointerEvent, kind: 'move' | 'resize' | 'rotate') {
    if (!edit) return
    e.stopPropagation()
    nb.select(it.id)
    nb.setActiveSide(nb.book.entries.find((x) => x.key === pageKey)?.side ?? 'right')
    if (it.locked || editing) return
    e.preventDefault()
    const k = scale()
    const sx = e.clientX
    const sy = e.clientY
    const start = { ...it }
    const box = ref.current!.getBoundingClientRect()
    const cx = box.left + box.width / 2
    const cy = box.top + box.height / 2
    const move = (ev: PointerEvent) => {
      const dx = (ev.clientX - sx) / k
      const dy = (ev.clientY - sy) / k
      if (kind === 'move') nb.updateItem(pageKey, it.id, { x: Math.round(start.x + dx), y: Math.round(start.y + dy) })
      else if (kind === 'resize') {
        const w = Math.max(24, start.w + dx)
        const h = it.kind === 'sticker' ? w / (sticker?.ratio ?? 1) : Math.max(20, start.h + dy)
        nb.updateItem(pageKey, it.id, { w: Math.round(w), h: Math.round(h) })
      } else {
        const a = (Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI + 90
        nb.updateItem(pageKey, it.id, { rot: Math.round(ev.shiftKey ? Math.round(a / 15) * 15 : a) })
      }
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  return (
    <div
      ref={ref}
      data-interactive={edit ? '' : undefined}
      className={`absolute ${edit && !it.locked ? 'cursor-move' : ''} ${selected ? 'outline-2 outline-dashed outline-offset-2 outline-cherry' : ''}`}
      style={{ left: it.x, top: it.y, width: it.w, height: it.kind === 'sticker' ? it.h : undefined, minHeight: it.kind === 'text' ? it.h : undefined, transform: `rotate(${it.rot}deg)`, zIndex: 10 + it.z }}
      onPointerDown={(e) => drag(e, 'move')}
      onDoubleClick={() => edit && it.kind === 'text' && !it.locked && setEditing(true)}
    >
      {it.kind === 'text' ? (
        <div
          contentEditable={editing}
          suppressContentEditableWarning
          spellCheck={false}
          className={`whitespace-pre-wrap break-words outline-none ${editing ? 'cursor-text bg-white/60' : ''}`}
          style={textStyle(it)}
          onBlur={(e) => {
            setEditing(false)
            nb.updateItem(pageKey, it.id, { text: e.currentTarget.innerText })
          }}
        >
          {it.text}
        </div>
      ) : sticker ? (
        <img
          src={it.border === false ? sticker.plain : sticker.withBorder}
          alt=""
          draggable={false}
          className="pointer-events-none h-full w-full select-none object-contain"
          style={{ filter: it.border === false ? 'none' : 'drop-shadow(1px 3px 2px rgb(80 20 30 / 0.3))' }}
        />
      ) : (
        <div className="grid h-full w-full place-items-center rounded bg-white/60 text-xs text-cocoa/50">missing sticker</div>
      )}

      {selected && !it.locked && !editing && (
        <>
          <span
            onPointerDown={(e) => drag(e, 'resize')}
            className="absolute -bottom-2.5 -right-2.5 h-4 w-4 cursor-nwse-resize rounded-full border-2 border-white bg-cherry shadow"
          />
          <span
            onPointerDown={(e) => drag(e, 'rotate')}
            className="absolute -top-7 left-1/2 h-4 w-4 -translate-x-1/2 cursor-grab rounded-full border-2 border-white bg-bubblegum shadow"
          />
          <span className="pointer-events-none absolute -top-3 left-1/2 h-3 w-px -translate-x-1/2 bg-cherry" />
        </>
      )}
      {edit && it.locked && <span className="absolute -right-2 -top-2 text-xs">🔒</span>}
    </div>
  )
}

export function DecorLayer({ pageKey }: { pageKey: string }) {
  const { decor } = useNotebook()
  const items = [...(decor[pageKey]?.items ?? [])].sort((a, b) => a.z - b.z)
  return (
    <div className="pointer-events-none absolute inset-0">
      {items.map((it) => (
        <div key={it.id} className="pointer-events-auto">
          <ItemView pageKey={pageKey} it={it} />
        </div>
      ))}
    </div>
  )
}

/** Deterministic torn-paper clip path along one edge. */
export function tornClip(edge: 'top' | 'bottom' | 'outer', side: 'left' | 'right') {
  const pts: string[] = []
  const n = 36
  const jag = (i: number) => 1.2 + (((i * 7919) % 13) / 13) * 2.6
  if (edge === 'top' || edge === 'bottom') {
    const top = edge === 'top'
    if (top) {
      for (let i = 0; i <= n; i++) pts.push(`${(i / n) * 100}% ${jag(i)}%`)
      pts.push('100% 100%', '0 100%')
    } else {
      pts.push('0 0', '100% 0')
      for (let i = n; i >= 0; i--) pts.push(`${(i / n) * 100}% ${100 - jag(i)}%`)
    }
  } else {
    const right = side === 'right'
    if (right) {
      pts.push('0 0')
      for (let i = 0; i <= n; i++) pts.push(`${100 - jag(i) * 1.4}% ${(i / n) * 100}%`)
      pts.push('0 100%')
    } else {
      pts.push('100% 0', '100% 100%')
      for (let i = n; i >= 0; i--) pts.push(`${jag(i) * 1.4}% ${(i / n) * 100}%`)
    }
  }
  return `polygon(${pts.join(', ')})`
}
