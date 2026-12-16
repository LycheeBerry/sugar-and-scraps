import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Bow, Cherries, Cupcake, Heart, Star, Strawberry } from '../components/Stickers'
import { NB_W } from './CoverArt'
import { HAND_GRAB, HAND_OPEN, HAND_OPEN_URL } from './cursors'
import type { Sticker } from './data'
import { printHtml } from './print'
import { readFile, stickerize } from './stickerize'
import { useNotebook } from './store'

const STARTERS = [Strawberry, Heart, Cherries, Bow, Star, Cupcake]

function svgUrl(C: (typeof STARTERS)[number]) {
  let markup = renderToStaticMarkup(<C />)
  markup = markup.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"').replace(/class="[^"]*"/, '')
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`
}

/** Lay the sheet out on a canvas for download / printing. */
async function sheetPng(stickers: { withBorder: string; ratio: number }[]) {
  const W = 1275 // 8.5in at 150dpi
  const H = 1650
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, W, H)
  const cell = 300
  const cols = Math.floor((W - 90) / cell)
  for (let i = 0; i < stickers.length; i++) {
    const img = new Image()
    img.src = stickers[i].withBorder
    await img.decode()
    const r = stickers[i].ratio
    const w = r >= 1 ? cell - 40 : (cell - 40) * r
    const h = r >= 1 ? (cell - 40) / r : cell - 40
    const x = 45 + (i % cols) * cell + (cell - w) / 2
    const y = 60 + Math.floor(i / cols) * cell + (cell - h) / 2
    ctx.drawImage(img, x, y, w, h)
  }
  return c.toDataURL('image/png')
}

/** Clip a square (0–100 units) to one side of the diagonal fold line x + y = c. */
function halfPlane(c: number, keepBelow: boolean) {
  const corners: [number, number][] = [
    [0, 0],
    [100, 0],
    [100, 100],
    [0, 100],
  ]
  const inside = (p: [number, number]) => (keepBelow ? p[0] + p[1] <= c : p[0] + p[1] >= c)
  const out: [number, number][] = []
  for (let i = 0; i < 4; i++) {
    const a = corners[i]
    const b = corners[(i + 1) % 4]
    if (inside(a)) out.push(a)
    if (inside(a) !== inside(b)) {
      const t = (c - a[0] - a[1]) / (b[0] - a[0] + b[1] - a[1])
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
    }
  }
  if (out.length < 3) return 'polygon(0 0, 0 0, 0 0)'
  return `polygon(${out.map(([x, y]) => `${x}% ${y}%`).join(', ')})`
}

const PEEL_MS = 950
const GRAB_CLASS = 'hand-grab'
const OPEN_CLASS = 'hand-open'

function setHand(state: 'grab' | 'open' | null) {
  const el = document.documentElement
  el.style.setProperty('--hand-grab', HAND_GRAB)
  el.style.setProperty('--hand-open', HAND_OPEN)
  el.classList.toggle(GRAB_CLASS, state === 'grab')
  el.classList.toggle(OPEN_CLASS, state === 'open')
}

/** Find the notebook page under a point, and where on it (in page units). */
function pageAt(x: number, y: number) {
  const root = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-page-key]')
  if (!root) return null
  const r = root.getBoundingClientRect()
  const k = r.width / NB_W
  return { key: root.dataset.pageKey!, x: (x - r.left) / k, y: (y - r.top) / k, k }
}

interface Lifted {
  sticker: Sticker
  x: number
  y: number
}

/** One sticker on the sheet. Press and hold to peel it; it lifts off once fully peeled. */
function PeelSlot({ s, onLift, onRemove, onTap, lifted }: { s: Sticker; onLift: (s: Sticker, x: number, y: number) => void; onRemove: () => void; onTap: () => void; lifted: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const [p, setPState] = useState(0)
  const pRef = useRef(0)
  const setP = (v: number) => {
    pRef.current = v
    setPState(v)
  }
  const [size, setSize] = useState(80)
  const raf = useRef(0)
  const holding = useRef(false)
  const last = useRef({ x: 0, y: 0 })

  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  function animate(from: number, to: number, ms: number, done?: () => void) {
    cancelAnimationFrame(raf.current)
    const t0 = performance.now()
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / ms)
      const eased = k * k * (3 - 2 * k)
      setP(from + (to - from) * eased)
      if (k < 1) raf.current = requestAnimationFrame(step)
      else done?.()
    }
    raf.current = requestAnimationFrame(step)
  }

  function down(e: React.PointerEvent) {
    if (e.button !== 0) return
    e.preventDefault()
    setSize(box.current?.offsetWidth ?? 80)
    holding.current = true
    last.current = { x: e.clientX, y: e.clientY }
    setHand('grab')
    const move = (ev: PointerEvent) => {
      last.current = { x: ev.clientX, y: ev.clientY }
    }
    const up = () => {
      holding.current = false
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      // let go too early: the sticker settles back onto the sheet
      const cur = pRef.current
      if (cur < 1) {
        setHand(null)
        if (cur < 0.12) onTap()
        animate(cur, 0, 260)
      }
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    animate(p, 1, PEEL_MS * (1 - p), () => {
      if (!holding.current) return
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      onLift(s, last.current.x, last.current.y)
    })
  }

  // put the sticker back on the sheet once it has been carried away
  useEffect(() => {
    if (!lifted && p >= 1) {
      const t = setTimeout(() => animate(1, 0, 420), 700)
      return () => clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lifted])

  const c = 200 * (1 - p) // fold line x + y = c, in % of the box
  // The peeled part folds back over the fold line and stands up off the sheet,
  // so it's drawn mirrored and foreshortened (f = 1 would be lying flat).
  const f = 0.62 - 0.3 * p
  const a = (1 - f) / 2
  const b = -(1 + f) / 2
  const off = ((1 + f) * (c / 100) * size) / 2
  const peeled = p > 0.001
  const gone = p >= 1

  return (
    <div className="group relative aspect-square">
      <div
        ref={box}
        role="button"
        tabIndex={0}
        aria-label="sticker: press and hold to peel"
        title="press and hold to peel"
        data-sticker-slot
        className="relative h-full w-full touch-none select-none outline-none focus-visible:ring-2 focus-visible:ring-bubblegum"
        style={{ cursor: HAND_OPEN }}
        onPointerDown={down}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onTap()}
      >
        {/* the backing liner left behind, with the kiss-cut outline */}
        <img src={s.withBorder} alt="" draggable={false} className="absolute inset-0 h-full w-full object-contain opacity-[0.13] grayscale" />
        {/* the part still stuck down */}
        {!gone && (
          <img
            src={s.withBorder}
            alt=""
            draggable={false}
            className="absolute inset-0 h-full w-full object-contain drop-shadow-[0_0_0.6px_rgb(120_90_100/0.55)]"
            style={{ clipPath: peeled ? halfPlane(c, true) : undefined }}
          />
        )}
        {/* the curled-back flap: the sticker's paper back, mirrored over the fold */}
        {peeled && !gone && (
          <div className="pointer-events-none absolute inset-0" style={{ filter: `drop-shadow(${-2 - 4 * p}px ${-2 - 4 * p}px ${3 + 4 * p}px rgb(90 30 40 / 0.28))` }}>
            <div
              className="absolute inset-0 origin-top-left"
              style={
                {
                  transform: `matrix(${a}, ${b}, ${b}, ${a}, ${off}, ${off})`,
                  clipPath: halfPlane(c, false),
                  WebkitMaskImage: `url("${s.withBorder}")`,
                  maskImage: `url("${s.withBorder}")`,
                  WebkitMaskSize: 'contain',
                  maskSize: 'contain',
                  WebkitMaskRepeat: 'no-repeat',
                  maskRepeat: 'no-repeat',
                  WebkitMaskPosition: 'center',
                  maskPosition: 'center',
                  background: `linear-gradient(135deg, #f3ece9 0%, #fffdfc ${Math.max(0, c / 2 - 2)}%, #d8cbcb ${c / 2}%, #ffffff ${c / 2 + 9}%, #efe6e4 100%)`,
                } as CSSProperties
              }
            />
          </div>
        )}
      </div>
      <button
        aria-label="remove sticker"
        className="absolute -right-1.5 -top-1.5 hidden h-5 w-5 rounded-full bg-white text-xs text-cherry shadow group-hover:block"
        onClick={onRemove}
      >
        ×
      </button>
    </div>
  )
}

/** The flat sticker that follows the hand until it's pasted down. */
function CarriedSticker({ lifted, onDrop }: { lifted: Lifted; onDrop: (x: number, y: number) => void }) {
  const el = useRef<HTMLDivElement>(null)
  const [w] = useState(() => {
    // match the size it will have on the open page
    const widths = [...document.querySelectorAll<HTMLElement>('[data-page-key]')].map((el) => el.getBoundingClientRect().width)
    const k = Math.max(0, ...widths) / NB_W || 1
    return 110 * k
  })
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (el.current) el.current.style.transform = `translate(${e.clientX - w / 2}px, ${e.clientY - w / lifted.sticker.ratio / 2}px) rotate(-4deg)`
    }
    const up = (e: PointerEvent) => onDrop(e.clientX, e.clientY)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
  }, [lifted, onDrop, w])
  return (
    <div
      ref={el}
      className="pointer-events-none fixed left-0 top-0 z-[100]"
      style={{ width: w, transform: `translate(${lifted.x - w / 2}px, ${lifted.y - w / lifted.sticker.ratio / 2}px) rotate(-4deg)` }}
    >
      <img src={lifted.sticker.withBorder} alt="" className="animate-[lift-in_.25s_ease-out] w-full drop-shadow-[6px_14px_10px_rgb(90_20_35/0.35)]" draggable={false} />
    </div>
  )
}

export function StickerStudio() {
  const nb = useNotebook()
  const fileRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [border, setBorder] = useState(9)
  const [lifted, setLifted] = useState<Lifted | null>(null)
  const [hint, setHint] = useState<string | null>(null)

  async function addFrom(srcs: string[]) {
    setBusy(true)
    setErr(null)
    try {
      for (const src of srcs) nb.addSticker(await stickerize(src, border))
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Couldn’t make a sticker from that image.')
    }
    setBusy(false)
  }

  const EDITABLE = (key: string) => !['cover', 'inside-front', 'inside-back', 'back'].includes(key)

  function stick(st: Sticker, key: string, cx: number, cy: number) {
    const w = 110
    const h = Math.round(w / st.ratio)
    nb.addItem(key, { kind: 'sticker', stickerId: st.id, x: Math.round(cx - w / 2), y: Math.round(cy - h / 2), w, h, rot: -4, border: true })
  }

  function drop(x: number, y: number) {
    if (!lifted) return
    const at = pageAt(x, y)
    if (at && EDITABLE(at.key)) {
      stick(lifted.sticker, at.key, at.x, at.y)
      setHint(null)
    } else {
      setHint('drop it onto an open page to stick it down')
    }
    setLifted(null)
    // the hand opens as it lets go, then goes back to a normal cursor
    setHand('open')
    setTimeout(() => setHand(null), 450)
  }

  async function printSheet() {
    const url = await sheetPng(nb.stickers)
    printHtml(`<img src="${url}" style="width:100%;height:auto" alt="sticker sheet" />`)
  }

  async function download() {
    const url = await sheetPng(nb.stickers)
    const a = document.createElement('a')
    a.href = url
    a.download = 'sugar-and-scraps-sticker-sheet.png'
    a.click()
  }

  return (
    <section className="rounded-2xl bg-white/90 p-4 text-sm text-cocoa shadow-sm ring-1 ring-petal">
      <h2 className="font-serif text-xl text-gingham">Sticker studio ✂</h2>
      <p className="mt-1 text-xs text-cocoa/60">Upload a PNG and it’s cut out with a white border, like a mini Cricut. Press and hold a sticker to peel it, then carry it onto a page and let go.</p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button disabled={busy} onClick={() => fileRef.current?.click()} className="rounded-full bg-gingham px-3 py-1.5 text-xs font-bold text-white disabled:opacity-60">
          {busy ? 'cutting…' : '+ upload PNG'}
        </button>
        <button disabled={busy} onClick={() => addFrom(STARTERS.map(svgUrl))} className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-gingham ring-1 ring-petal">
          + starter pack
        </button>
        <label className="flex items-center gap-1 text-xs text-cocoa/70">
          border
          <input type="range" min={0} max={18} value={border} onChange={(e) => setBorder(+e.target.value)} className="w-20 accent-[var(--color-cherry)]" />
        </label>
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/webp,image/jpeg,image/gif,image/svg+xml"
          multiple
          hidden
          onChange={async (e) => {
            const files = Array.from(e.target.files ?? [])
            e.target.value = ''
            await addFrom(await Promise.all(files.map(readFile)))
          }}
        />
      </div>
      {err && <p className="mt-2 text-xs font-bold text-cherry">{err}</p>}

      {/* the sheet: glossy white sticker paper on a backing liner */}
      <div className="relative mt-4 pb-1 pr-1">
        <div className="absolute inset-0 translate-x-1 translate-y-1 rounded-md bg-[#efe7e3] shadow-sm" />
        <div
          className="relative overflow-hidden rounded-md p-3 shadow-[0_2px_6px_rgb(90_20_35/0.12),inset_0_0_0_1px_rgb(0_0_0/0.04)]"
          style={{
            background:
              'linear-gradient(115deg, transparent 0 30%, rgb(255 255 255 / 0.9) 38%, transparent 46%), linear-gradient(160deg, #ffffff 0%, #fbf8f7 55%, #f4efee 100%)',
          }}
        >
          <p className="font-hand absolute bottom-1 right-3 text-xs text-cocoa/35">sugar &amp; scraps · sticker paper</p>
          {nb.stickers.length === 0 ? (
            <p className="py-10 text-center text-xs text-cocoa/50">no stickers yet</p>
          ) : (
            <div className="grid grid-cols-3 gap-3 pb-3">
              {nb.stickers.map((s) => (
                <PeelSlot
                  key={s.id}
                  s={s}
                  lifted={lifted?.sticker.id === s.id}
                  onLift={(st, x, y) => setLifted({ sticker: st, x, y })}
                  onRemove={() => nb.removeSticker(s.id)}
                  onTap={() => setHint('keep holding to peel it all the way off')}
                />
              ))}
            </div>
          )}
          {/* the sheet's own lifted corner */}
          <span className="pointer-events-none absolute bottom-0 right-0 h-5 w-5 rounded-tl-[10px] bg-[linear-gradient(135deg,transparent_50%,#f3ecea_51%,#e2d6d4_100%)] shadow-[-1px_-1px_2px_rgb(0_0_0/0.08)]" />
        </div>
      </div>
      {hint && <p className="font-hand mt-2 text-base text-bubblegum">{hint}</p>}
      {nb.stickers.length > 0 && (
        <div className="mt-3 flex gap-2">
          <button onClick={printSheet} className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-gingham ring-1 ring-petal">
            🖨 print sheet
          </button>
          <button onClick={download} className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-gingham ring-1 ring-petal">
            ⬇ download sheet
          </button>
        </div>
      )}
      {lifted && <CarriedSticker lifted={lifted} onDrop={drop} />}
      <img src={HAND_OPEN_URL} alt="" hidden />
    </section>
  )
}
