import type { CSSProperties } from 'react'
import { Doily } from '../components/Doily'
import { LaceTrim } from '../components/LaceTrim'
import { LetterTiles } from '../components/LetterTiles'

export const NB_W = 360
export const NB_H = 480

export interface CoverTitle {
  top: string
  mid: string
  bottom: string
}

export const DEFAULT_TITLE: CoverTitle = { top: 'SUGAR', mid: 'and', bottom: 'SCRAPS' }

/** The front-cover artwork. Fills its parent (NB_W × NB_H units). */
export function CoverArt({
  title = DEFAULT_TITLE,
  comingSoon = false,
  animate = false,
}: {
  title?: CoverTitle
  comingSoon?: boolean
  animate?: boolean
}) {
  const longest = Math.max(title.top.length, title.bottom.length, 5)
  const tileSize = Math.min(30, 190 / longest)
  return (
    <div
      className="gingham-red relative h-full w-full overflow-hidden"
      style={
        {
          '--check': '26px',
          borderRadius: '4px 12px 12px 4px',
          boxShadow: [
            'inset 0 0 0 1px rgb(255 255 255 / 0.35)',
            'inset 3px 3px 6px rgb(255 255 255 / 0.35)',
            'inset -5px -6px 10px rgb(60 10 20 / 0.28)',
            'inset 14px 0 14px -10px rgb(60 10 20 / 0.35)',
          ].join(', '),
        } as CSSProperties
      }
    >
      {/* woven cloth texture */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-70 mix-blend-soft-light"
        style={{
          background:
            'repeating-linear-gradient(0deg, rgb(255 255 255 / 0.22) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgb(0 0 0 / 0.1) 0 1px, transparent 1px 3px)',
        }}
      />
      <div
        aria-hidden
        className="absolute inset-0"
        style={{ background: 'linear-gradient(135deg, rgb(255 255 255 / 0.22), transparent 40%, transparent 70%, rgb(60 10 20 / 0.12))' }}
      />
      <LaceTrim className="absolute inset-x-0 -top-1" />
      <LaceTrim flip className="absolute inset-x-0 -bottom-1" />

      {/* doily with cut-out letter tiles */}
      <div className="absolute left-1/2 w-[316px] -translate-x-[47%]" style={{ top: comingSoon ? 64 : 82 }}>
        <Doily className="absolute inset-0 h-full w-full" />
        <div className="relative flex aspect-square flex-col items-center justify-center" style={{ fontSize: tileSize }}>
          <h1 className="contents">
            <LetterTiles text={title.top} arc="up" animate={animate} />
            <span className="font-script my-[0.05em] text-[2.1em] leading-[1.05] text-[#c4314c]" style={{ textShadow: '0 1px 0 #fff' }}>
              {title.mid}
            </span>
            <LetterTiles text={title.bottom} arc="down" animate={animate} delay={0.6} />
          </h1>
        </div>
      </div>

      {comingSoon && (
        <div
          className="absolute bottom-[54px] left-1/2 -translate-x-[47%] rotate-[-2deg] rounded-[3px] bg-[#fffaf3] px-5 pb-1.5 pt-1 shadow-[0_2px_3px_rgb(90_20_35/0.3)]"
          style={{ clipPath: 'polygon(0 6%, 100% 0, 99% 100%, 1% 94%)' }}
        >
          <p className="font-script text-[1.9rem] leading-none text-[#c4314c]">coming soon</p>
        </div>
      )}
    </div>
  )
}
