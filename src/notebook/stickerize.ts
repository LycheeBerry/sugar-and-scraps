/**
 * Turn an image into a die-cut sticker: trims transparent space, then draws a
 * white border that follows the artwork's outline (like a Cricut "offset").
 */
const MAX = 360

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const img = new Image()
    img.onload = () => res(img)
    img.onerror = rej
    img.src = src
  })
}

export async function stickerize(src: string, borderPx = 9) {
  const img = await loadImage(src)
  const s = Math.min(1, MAX / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height))
  const w = Math.max(1, Math.round((img.naturalWidth || img.width) * s))
  const h = Math.max(1, Math.round((img.naturalHeight || img.height) * s))

  // draw artwork and find its bounding box (trim)
  const art = document.createElement('canvas')
  art.width = w
  art.height = h
  const actx = art.getContext('2d')!
  actx.drawImage(img, 0, 0, w, h)
  const data = actx.getImageData(0, 0, w, h).data
  let minX = w, minY = h, maxX = 0, maxY = 0
  let opaque = 0
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (data[(y * w + x) * 4 + 3] > 20) {
        opaque++
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
  if (opaque === 0) throw new Error('That image looks completely transparent.')
  const tw = maxX - minX + 1
  const th = maxY - minY + 1
  // A photo with no transparency gets a rounded-rectangle sticker shape.
  const fullyOpaque = opaque > tw * th * 0.98

  const pad = borderPx + 4
  const W = tw + pad * 2
  const H = th + pad * 2

  const plain = document.createElement('canvas')
  plain.width = W
  plain.height = H
  const pctx = plain.getContext('2d')!
  if (fullyOpaque) {
    pctx.save()
    pctx.beginPath()
    pctx.roundRect(pad, pad, tw, th, Math.min(tw, th) * 0.08)
    pctx.clip()
  }
  pctx.drawImage(art, minX, minY, tw, th, pad, pad, tw, th)
  if (fullyOpaque) pctx.restore()

  // border: stamp the silhouette in white around a circle of offsets
  const bordered = document.createElement('canvas')
  bordered.width = W
  bordered.height = H
  const bctx = bordered.getContext('2d')!
  const sil = document.createElement('canvas')
  sil.width = W
  sil.height = H
  const sctx = sil.getContext('2d')!
  sctx.drawImage(plain, 0, 0)
  sctx.globalCompositeOperation = 'source-in'
  sctx.fillStyle = '#fff'
  sctx.fillRect(0, 0, W, H)
  const steps = 36
  for (let r = borderPx; r > 0; r -= Math.max(2, borderPx / 3)) {
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2
      bctx.drawImage(sil, Math.cos(a) * r, Math.sin(a) * r)
    }
  }
  bctx.drawImage(plain, 0, 0)

  return { withBorder: bordered.toDataURL('image/png'), plain: plain.toDataURL('image/png'), ratio: W / H }
}

/** Read a picked file as a data URL. */
export function readFile(f: File) {
  return new Promise<string>((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(r.result as string)
    r.onerror = rej
    r.readAsDataURL(f)
  })
}
