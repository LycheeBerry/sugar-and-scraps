import { PageFlip, type PageRect } from 'page-flip'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { BindingLayer } from './Binding'
import type { BindingId, Mode } from './bindings'
import { NB_H, NB_W } from './CoverArt'
import type { PageDef } from './NotebookPages'

const EDGES_V = 'repeating-linear-gradient(90deg, #fffaf2 0 1.2px, #ead9c6 1.2px 2px)'
const EDGES_H = 'repeating-linear-gradient(0deg, #fffaf2 0 1.2px, #ead9c6 1.2px 2px)'

/** One half of the book's body (back board + page-edge block) under a page. */
function Stack({ x, y, w, h, side, k }: { x: number; y: number; w: number; h: number; side: 'left' | 'right'; k: number }) {
  const out = side === 'right' ? 1 : -1
  const edge = 12 * k
  const board = 16 * k
  return (
    <div aria-hidden className="absolute" style={{ left: x, top: y, width: w, height: h }}>
      <div
        className="absolute"
        style={{
          top: board * 0.9,
          height: h,
          width: w + board * 0.6,
          left: side === 'right' ? 0 : -board * 0.6,
          borderRadius: side === 'right' ? '0 12px 12px 0' : '12px 0 0 12px',
          background: 'rgb(var(--gingham-rgb, 214 58 79))',
          filter: 'brightness(0.72) saturate(1.1)',
        }}
      />
      <div
        className="absolute"
        style={{ top: edge * 0.5, height: h, width: w + edge * 0.8, left: side === 'right' ? 0 : -edge * 0.8, background: EDGES_V, borderRadius: side === 'right' ? '0 8px 8px 0' : '8px 0 0 8px' }}
      />
      <div className="absolute" style={{ bottom: -edge, height: edge * 1.2, left: 0, width: w, background: EDGES_H, transform: `translateX(${out * edge * 0.4}px)` }} />
    </div>
  )
}

export interface TabItem {
  id: string
  label: string
  color: string
  page: number
}

function Tabs({
  style,
  items,
  rect,
  k,
  spine,
  current,
  showLeft,
  onGo,
}: {
  style: 'side' | 'top' | 'washi'
  items: TabItem[]
  rect: PageRect
  k: number
  spine: number
  current: number
  showLeft: boolean
  onGo: (p: number) => void
}) {
  const n = Math.max(items.length, 1)
  const rightIdx = current % 2 === 1 ? current + 1 : current
  const isAhead = (t: TabItem) => current === 0 || t.page >= rightIdx
  // How deep in the page stack each tab sits: the nearest page is 0.
  const ahead = items.filter(isAhead).sort((a, b) => a.page - b.page)
  const behind = items.filter((t) => !isAhead(t)).sort((a, b) => b.page - a.page)
  const depthOf = (t: TabItem) => (isAhead(t) ? ahead.indexOf(t) : behind.indexOf(t))
  return (
    <>
      {items.map((t, i) => {
        const onRight = isAhead(t)
        if (!onRight && !showLeft) return null
        const depth = depthOf(t)
        const dx = Math.min(depth, 6) * 2.4 * k
        const dy = Math.min(depth, 6) * 1.4 * k
        const zIndex = 50 - depth
        const shade = `brightness(${1 - Math.min(depth, 6) * 0.025})`
        if (style === 'top') {
          const slot = (NB_W - 40) / n
          const w = Math.min(74, slot + 8)
          const x = onRight ? spine + (16 + i * slot) * k : spine - rect.pageWidth + (16 + i * slot) * k
          return (
            <button
              key={t.id}
              onClick={() => onGo(t.page)}
              title={t.label}
              className="pointer-events-auto absolute flex items-start justify-center overflow-hidden rounded-t-md font-bold text-cocoa shadow-[0_-1px_2px_rgb(0_0_0/0.15)] transition hover:-translate-y-0.5"
              style={{
                left: x + dy * (onRight ? 1 : -1),
                top: rect.top - 20 * k - dx,
                width: w * k,
                height: 24 * k,
                background: t.color,
                fontSize: 8.5 * k,
                paddingTop: 3 * k,
                zIndex,
                filter: shade,
              }}
            >
              <span className="truncate px-1">{t.label}</span>
            </button>
          )
        }
        // cascade down the fore-edge, each tab a little lower than the one before
        const slot = Math.min(62, (NB_H - 60) / n)
        const y = rect.top + (24 + i * slot) * k + dy
        const h = slot * 1.12 * k
        const out = (style === 'washi' ? 30 : 26) * k
        const x = onRight ? spine + rect.pageWidth - 4 * k + dx : spine - rect.pageWidth - out + 4 * k - dx
        const washi = style === 'washi'
        return (
          <button
            key={t.id}
            onClick={() => onGo(t.page)}
            title={t.label}
            className={`pointer-events-auto absolute flex items-center justify-center overflow-hidden transition ${onRight ? 'hover:translate-x-0.5' : 'hover:-translate-x-0.5'} ${washi ? 'washi' : ''}`}
            style={{
              left: x,
              top: y,
              width: out,
              height: h,
              background: washi ? undefined : t.color,
              ['--tape' as string]: t.color,
              borderRadius: washi ? 0 : onRight ? `0 ${7 * k}px ${7 * k}px 0` : `${7 * k}px 0 0 ${7 * k}px`,
              boxShadow: washi ? undefined : onRight ? '2px 1px 2px rgb(0 0 0 / 0.18)' : '-2px 1px 2px rgb(0 0 0 / 0.18)',
              transform: washi ? `rotate(${onRight ? 2 : -2}deg)` : undefined,
              opacity: washi ? 0.95 : 1,
              zIndex,
              filter: shade,
            }}
          >
            <span
              className={`whitespace-nowrap text-cocoa ${washi ? 'font-hand' : 'font-sans font-bold'}`}
              style={{ writingMode: 'vertical-rl', transform: onRight ? undefined : 'rotate(180deg)', fontSize: Math.min((washi ? 12 : 8.5) * k, (h - 8 * k) / (t.label.length * (washi ? 0.5 : 0.62))), maxHeight: h - 4, overflow: 'hidden', textOverflow: 'ellipsis' }}
            >
              {t.label}
            </span>
          </button>
        )
      })}
    </>
  )
}

const INTERACTIVE = '[data-interactive],input,textarea,button,select,a,label,[contenteditable]'

export function FlipBook({
  pages,
  binding,
  startPage = 0,
  editMode = false,
  onPage,
  goToRef,
  tilt = 9,
  tabs,
  tabStyle = 'none',
}: {
  pages: PageDef[]
  binding: BindingId
  startPage?: number
  editMode?: boolean
  onPage?: (i: number, count: number) => void
  goToRef?: React.MutableRefObject<((page: number) => void) | null>
  tilt?: number
  tabs?: TabItem[]
  tabStyle?: 'none' | 'side' | 'top' | 'washi'
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const pfRef = useRef<PageFlip | null>(null)
  const editRef = useRef(editMode)
  useEffect(() => {
    editRef.current = editMode
  }, [editMode])
  const [rect, setRect] = useState<PageRect | null>(null)
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('landscape')
  const [page, setPage] = useState(startPage)
  const [start] = useState(startPage)

  // Page containers are plain DOM nodes owned by PageFlip; React renders into them via portals.
  const [els] = useState<HTMLElement[]>(() =>
    pages.map((p) => {
      const d = document.createElement('div')
      d.className = 'overflow-hidden'
      if (p.hard) d.dataset.density = 'hard'
      return d
    }),
  )

  const sync = useCallback(() => {
    const pf = pfRef.current
    if (!pf) return
    setRect({ ...pf.getBoundsRect() })
    setOrientation(pf.getOrientation())
  }, [])

  useEffect(() => {
    const host = hostRef.current
    if (!host || els.length === 0) return
    const book = document.createElement('div')
    host.appendChild(book)
    // Let clicks on buttons, inputs and editable text through without turning the page,
    // and stop page turning by drag entirely while editing.
    const guard = (e: Event) => {
      const t = e.target as Element | null
      if (editRef.current || t?.closest(INTERACTIVE)) e.stopPropagation()
    }
    const guardMove = (e: Event) => {
      if (editRef.current) e.stopPropagation()
    }
    host.addEventListener('mousedown', guard, true)
    host.addEventListener('touchstart', guard, true)
    host.addEventListener('mousemove', guardMove, true)
    const pf = new PageFlip(book, {
      width: NB_W,
      height: NB_H,
      size: 'stretch',
      minWidth: 160,
      maxWidth: 440,
      minHeight: 220,
      maxHeight: 590,
      showCover: true,
      usePortrait: true,
      autoSize: true,
      drawShadow: true,
      maxShadowOpacity: 0.45,
      flippingTime: 1100,
      mobileScrollSupport: false,
      showPageCorners: true,
      startPage: start,
    })
    pfRef.current = pf
    pf.on('init', sync)
    pf.on('changeOrientation', sync)
    pf.on('flip', (e) => {
      setPage(e.data as number)
      onPage?.(e.data as number, pf.getPageCount())
    })
    pf.loadFromHTML(els)
    onPage?.(start, pf.getPageCount())
    if (goToRef) goToRef.current = (p) => pf.flip(p)
    const onResize = () => requestAnimationFrame(sync)
    window.addEventListener('resize', onResize)
    requestAnimationFrame(sync)
    return () => {
      host.removeEventListener('mousedown', guard, true)
      host.removeEventListener('touchstart', guard, true)
      host.removeEventListener('mousemove', guardMove, true)
      if (goToRef) goToRef.current = null
      window.removeEventListener('resize', onResize)
      pfRef.current = null
      try {
        pf.destroy()
      } catch {
        /* already gone */
      }
      book.remove()
    }
  }, [els, sync, onPage, start, goToRef])

  const last = pages.length - 1
  const k = rect ? rect.height / NB_H : 1
  const spine = rect ? rect.left + rect.pageWidth : 0
  const isPortrait = orientation === 'portrait'
  const mode: Mode = !isPortrait && page > 0 && page < last ? 'open' : 'closed'
  const mirrored = !isPortrait && page === last
  const showRight = isPortrait || page < last
  const showLeft = !isPortrait && page > 0

  // Tilted while closed so you can see its depth; face-on once it's open, so it's easy to read.
  const angle = mode === 'open' ? 0 : tilt
  // Keep a closed book centred; slide over as it opens.
  const shift = rect && !isPortrait ? (page === 0 ? -rect.pageWidth / 2 : page === last ? rect.pageWidth / 2 : 0) : 0

  return (
    <div className="relative w-full transition-transform duration-[900ms] ease-out" style={{ transform: `translateX(${shift}px) perspective(2200px) rotateX(${angle}deg)`, transformOrigin: '50% 70%' }}>
      {/* body of the book underneath */}
      {rect && (
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div
            className="absolute rounded-3xl"
            style={{
              left: showLeft ? spine - rect.pageWidth : spine,
              width: (showLeft ? rect.pageWidth : 0) + (showRight ? rect.pageWidth : 0),
              top: rect.top + 18 * k,
              height: rect.height,
              background: 'rgb(110 20 40 / 0.35)',
              filter: `blur(${16 * k}px)`,
            }}
          />
          {showRight && <Stack x={spine} y={rect.top} w={rect.pageWidth} h={rect.height} side="right" k={k} />}
          {showLeft && <Stack x={spine - rect.pageWidth} y={rect.top} w={rect.pageWidth} h={rect.height} side="left" k={k} />}
          {mode === 'closed' && (
            <div className="absolute" style={{ left: spine, top: rect.top, transform: mirrored ? 'scaleX(-1)' : undefined }}>
              <BindingLayer id={binding} height={NB_H} mode="closed" layer="back" scale={k} />
            </div>
          )}
        </div>
      )}

      {/* PageFlip mounts here */}
      <div ref={hostRef} className="relative z-[1]" />

      {/* binding on top */}
      {rect && (
        <div aria-hidden className="pointer-events-none absolute z-[2]" style={{ left: spine, top: rect.top, transform: mirrored ? 'scaleX(-1)' : undefined }}>
          <BindingLayer id={binding} height={NB_H} mode={mode} layer="front" scale={k} />
        </div>
      )}

      {rect && tabs && tabStyle !== 'none' && (
        <div className="pointer-events-none absolute inset-0 z-[3]">
          <Tabs
            style={tabStyle}
            items={tabs}
            rect={rect}
            k={k}
            spine={spine}
            current={page}
            showLeft={showLeft}
            onGo={(p) => pfRef.current?.flip(p)}
          />
        </div>
      )}

      {els.map((el, i) =>
        createPortal(
          <div className="origin-top-left" style={{ width: NB_W, height: NB_H, transform: `scale(${rect ? rect.pageWidth / NB_W : 1})` }}>
            {pages[i]?.node}
          </div>,
          el,
          pages[i]?.key ?? `p${i}`,
        ),
      )}
    </div>
  )
}
