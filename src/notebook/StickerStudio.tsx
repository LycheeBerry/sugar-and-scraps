import { useRef, useState } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Bow, Cherries, Cupcake, Heart, Star, Strawberry } from '../components/Stickers'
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

export function StickerStudio() {
  const nb = useNotebook()
  const fileRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [peeling, setPeeling] = useState<string | null>(null)
  const [border, setBorder] = useState(9)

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

  function place(id: string) {
    const st = nb.stickers.find((s) => s.id === id)
    if (!st || !nb.activeKey) return
    const w = 110
    nb.addItem(nb.activeKey, { kind: 'sticker', stickerId: id, x: 125, y: 170, w, h: Math.round(w / st.ratio), rot: -4, border: true })
  }

  async function printSheet() {
    const url = await sheetPng(nb.stickers)
    const holder = document.createElement('div')
    holder.id = 'print-sheet'
    holder.innerHTML = `<img src="${url}" style="width:100%;height:auto" alt="sticker sheet" />`
    document.body.appendChild(holder)
    document.body.classList.add('printing-sheet')
    const done = () => {
      document.body.classList.remove('printing-sheet')
      holder.remove()
      window.removeEventListener('afterprint', done)
    }
    window.addEventListener('afterprint', done)
    window.print()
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
      <p className="mt-1 text-xs text-cocoa/60">Upload a PNG and it’s cut out with a white border, like a mini Cricut. Tap a sticker to peel it onto the highlighted page.</p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          disabled={busy}
          onClick={() => fileRef.current?.click()}
          className="rounded-full bg-gingham px-3 py-1.5 text-xs font-bold text-white disabled:opacity-60"
        >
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

      {/* the sheet */}
      <div
        className="relative mt-3 rounded-lg p-3 shadow-inner"
        style={{ background: 'repeating-linear-gradient(0deg, #fdf0f3 0 10px, #fbe6ec 10px 11px), #fdf0f3' }}
      >
        <p className="font-hand absolute -top-2 right-3 rotate-2 rounded bg-white px-2 text-sm text-cocoa/60 shadow-sm">sticker sheet</p>
        {nb.stickers.length === 0 ? (
          <p className="py-8 text-center text-xs text-cocoa/50">no stickers yet</p>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {nb.stickers.map((s) => (
              <div key={s.id} className="group relative aspect-square rounded-md border border-dashed border-cocoa/20 p-1.5">
                <button
                  className={`relative block h-full w-full ${peeling === s.id ? 'animate-peel' : 'transition hover:-translate-y-0.5'}`}
                  title="peel and stick"
                  onClick={() => peeling || setPeeling(s.id)}
                  onAnimationEnd={(e) => {
                    if (e.animationName !== 'peel-lift') return
                    place(s.id)
                    setPeeling(null)
                  }}
                >
                  <img src={s.withBorder} alt="" className="h-full w-full object-contain drop-shadow-[1px_2px_1px_rgb(80_20_30/0.25)]" draggable={false} />
                  {peeling === s.id && <span className="peel-corner" />}
                </button>
                <button
                  aria-label="remove sticker"
                  className="absolute -right-1.5 -top-1.5 hidden h-5 w-5 rounded-full bg-white text-xs text-cherry shadow group-hover:block"
                  onClick={() => nb.removeSticker(s.id)}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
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
    </section>
  )
}
