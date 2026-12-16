/** Pixel-art hand cursors for the sticker sheet (16×16 grids drawn at 2×). */

const OPEN = [
  '......KK........',
  '...KKKWWK.......',
  '..KWWKWWKKK.....',
  '..KWWKWWKWWK....',
  '..KWWKWWKWWKKK..',
  '..KWWKWWKWWKWWK.',
  'KKKWWKWWKWWKWWK.',
  'KWWKWWWWWWWWWWK.',
  'KWWWKWWWWWWWWWK.',
  '.KWWWWWWWWWWWWK.',
  '..KWWWWWWWWWWK..',
  '..KWWWWWWWWWWK..',
  '...KWWWWWWWWK...',
  '....KWWWWWWK....',
  '....KwwwwwwK....',
  '....KKKKKKKK....',
]

const GRAB = [
  '................',
  '................',
  '................',
  '....KK.KK.KK....',
  '...KWWKWWKWWKK..',
  '..KKWWKWWKWWKWK.',
  '.KWKwwKwwKwwKWK.',
  '.KWWKKKKKKKKWWK.',
  '.KWWWWWWWWWWWWK.',
  '..KWWWWWWWWWWWK.',
  '..KWWWWWWWWWWWK.',
  '...KWWWWWWWWWK..',
  '....KWWWWWWWK...',
  '....KwwwwwwwK...',
  '....KKKKKKKKK...',
  '................',
]

const COLORS: Record<string, string> = { K: '#5a2a35', W: '#fff7f2', w: '#f7c6d3' }

export function pixelSvg(rows: string[], scale = 2) {
  const n = rows.length
  let rects = ''
  rows.forEach((row, y) =>
    row.split('').forEach((c, x) => {
      if (COLORS[c]) rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${COLORS[c]}"/>`
    }),
  )
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${n * scale}" height="${n * scale}" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges">${rects}</svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

export const HAND_OPEN_URL = pixelSvg(OPEN)
export const HAND_GRAB_URL = pixelSvg(GRAB)
export const HAND_OPEN = `url("${HAND_OPEN_URL}") 14 6, grab`
export const HAND_GRAB = `url("${HAND_GRAB_URL}") 14 12, grabbing`
