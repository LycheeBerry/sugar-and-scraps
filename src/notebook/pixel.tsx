/** Tiny pixel-art icons, drawn from 12×12 character grids. */

const PALETTE: Record<string, string> = {
  R: '#e4576e', D: '#b8304a', G: '#6fbf73', g: '#3f8f52', Y: '#fbd34d', O: '#fff6c9', W: '#ffffff', w: '#efe6dc',
  P: '#f7a8c0', p: '#fbd0dc', B: '#8cc0ea', L: '#c6dff5', T: '#b8743f', t: '#f1cf98', U: '#ffe27a', N: '#2f4a3a',
  K: '#3a2a2a', S: '#f6d2b8', H: '#7a4a33', A: '#f48fb1', C: '#e4576e', M: '#d9a3e8', s: '#c9b8b0',
}

export const PIXEL_ICONS = {
  chef: [
    '...WWWWWW...',
    '..WWWWWWWW..',
    '..WWWWWWWW..',
    '...wwwwww...',
    '..HSSSSSSH..',
    '..HSKSSKSH..',
    '..HpSSSSpH..',
    '...SSRRSS...',
    '..AAAAAAAA..',
    '.SAAWAAWAAS.',
    '..AAAAAAAA..',
    '...HH..HH...',
  ],
  baker: [
    '...HHHHHHAA.',
    '..HHHHHHHHAA',
    '.HHSSSSSSHH.',
    '.HSSKSSKSSH.',
    '.HSpSSSSpSH.',
    '.HHSSRRSSHH.',
    '.HH.SSSS.HH.',
    '..WWAAAAWW..',
    '.SWAAAAAAWS.',
    '..WAAWWAAW..',
    '..WAAAAAAW..',
    '...KK..KK...',
  ],
  bunny: [
    '..WP....PW..',
    '..WP....PW..',
    '..WP....PW..',
    '..WWWWWWWW..',
    '.WWWWWWWWWW.',
    '.WWKWWWWKWW.',
    '.WpWWRRWWpW.',
    '..WWWWWWWW..',
    '...AAAAAA...',
    '..WAAWWAAW..',
    '..WAAAAAAW..',
    '...WW..WW...',
  ],
  strawberry: [
    '....gGGg....',
    '...GGGGGG...',
    '..RRRGGRRR..',
    '.RRRRRRRRRR.',
    '.RROWRRRORR.',
    '.RRRRRORRRR.',
    '..RORRRRORR.',
    '..RRRRORRR..',
    '...RORRRR...',
    '....RRRR....',
    '.....DD.....',
    '............',
  ],
  cupcake: [
    '.....CC.....',
    '....pPPp....',
    '...PPWPPP...',
    '..PPPPPPWP..',
    '..PWPPPPPP..',
    '.PPPPPPPPPP.',
    '.BBBBBBBBBB.',
    '..BLBLBLBL..',
    '..BLBLBLBL..',
    '..BLBLBLBL..',
    '...BBBBBB...',
    '............',
  ],
  egg: [
    '............',
    '...WWWW.....',
    '..WWWWWWW...',
    '.WWWWWWWWW..',
    '.WWWYYYWWWW.',
    '.WWYYYYYWWW.',
    '.WWYOYYYWWW.',
    '..WWYYYWWWW.',
    '..WWWWWWWW..',
    '...WWWWWWw..',
    '.....wwww...',
    '............',
  ],
  onigiri: [
    '.....WW.....',
    '....WWWW....',
    '...WWWWWW...',
    '...WWWWWW...',
    '..WWWWWWWW..',
    '..WWRRWWWW..',
    '.WWWNNNNWWW.',
    '.WWNNNNNNWW.',
    'WWWNNNNNNWWW',
    'WWWNNNNNNWWW',
    '.wwwwwwwwww.',
    '............',
  ],
  toast: [
    '..TTTTTTTT..',
    '.TttttttttT.',
    'TttttttttttT',
    'TttttttttttT',
    '.TtttUUtttT.',
    '.TttUUUUttT.',
    '.TtttUUtttT.',
    '.TttttttttT.',
    '.TttttttttT.',
    '.TttttttttT.',
    '.TTTTTTTTTT.',
    '............',
  ],
  teacup: [
    '....s..s....',
    '.....s..s...',
    '....s..s....',
    '............',
    '.WWWWWWWW...',
    '.WMMMMMMWWW.',
    '.WMMMMMMW.W.',
    '.WMMMMMMWWW.',
    '..WMMMMW....',
    '...WWWW.....',
    '.wwwwwwwww..',
    '............',
  ],
  cherry: [
    '........g...',
    '.......gg...',
    '......g.g...',
    '.....g...g..',
    '....g....g..',
    '..RRR...RRR.',
    '.RRWRR.RRWRR',
    '.RRRRR.RRRRR',
    '.RRRRD.RRRRD',
    '..RRD...RRD.',
    '............',
    '............',
  ],
} as const

export type PixelIconId = keyof typeof PIXEL_ICONS
export const PIXEL_ICON_IDS = Object.keys(PIXEL_ICONS) as PixelIconId[]

/** Icons that are little characters (shown boxed) rather than foods (shown loose). */
export const CHARACTER_IDS: PixelIconId[] = ['chef', 'baker', 'bunny']
export const isCharacter = (id: PixelIconId) => CHARACTER_IDS.includes(id)

/** Profile picture: characters sit in a square pixel frame, foods float unframed. */
export function Avatar({ id, size = 56, className = '' }: { id: PixelIconId; size?: number; className?: string }) {
  if (!isCharacter(id)) {
    return (
      <span className={`inline-grid place-items-center ${className}`} style={{ width: size * 1.25, height: size * 1.25 }}>
        <PixelIcon id={id} size={size} className="drop-shadow-[0_3px_0_rgb(90_20_35/0.18)]" />
      </span>
    )
  }
  const pad = Math.round(size * 0.14)
  return (
    <span
      className={`inline-grid place-items-center bg-[#fff6f8] ${className}`}
      style={{
        width: size + pad * 2,
        height: size + pad * 2,
        // chunky pixel frame with stepped corners
        boxShadow: `0 0 0 3px #f7a8c0, 0 0 0 6px #b8304a, 4px 7px 0 3px rgb(90 20 35 / 0.18)`,
        backgroundImage: 'linear-gradient(#ffe3ec 50%, #fff6f8 50%)',
        backgroundSize: `100% ${size / 6}px`,
      }}
    >
      <PixelIcon id={id} size={size} />
    </span>
  )
}

export function PixelIcon({ id, size = 48, className = '' }: { id: PixelIconId; size?: number; className?: string }) {
  const rows = PIXEL_ICONS[id]
  return (
    <svg
      viewBox="0 0 12 12"
      width={size}
      height={size}
      className={className}
      shapeRendering="crispEdges"
      aria-label={`${id} pixel icon`}
      role="img"
    >
      {rows.flatMap((row, y) =>
        row.split('').map((c, x) => (c === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={PALETTE[c]} />)),
      )}
    </svg>
  )
}
