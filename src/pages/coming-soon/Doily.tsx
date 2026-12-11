import type { CSSProperties } from 'react'
import { AdminLink } from '../../components/AdminLink'
import { Doily } from '../../components/Doily'
import { LetterTiles } from '../../components/LetterTiles'

/** Option A — red gingham, one paper doily, letter tiles. */
export default function DoilyLook() {
  return (
    <main
      className="gingham-red relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 py-10"
      style={{ '--check': '40px' } as CSSProperties}
    >
      <div className="relative aspect-square w-[min(92vw,560px)]">
        <Doily className="animate-spin-slow absolute inset-0 h-full w-full drop-shadow-[0_6px_10px_rgb(90_20_30/0.3)]" />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-[2%] text-[clamp(1.35rem,5.8vw,2.3rem)]">
          <h1 className="contents">
            <LetterTiles text="SUGAR&" arc="up" />
            <span className="sr-only"> </span>
            <span
              className="animate-rise font-script my-[1%] text-[1.7em] leading-none text-gingham"
              style={{ animationDelay: '0.7s' }}
            >
              coming soon
            </span>
            <LetterTiles text="SCRAPS" arc="down" delay={0.9} />
          </h1>
        </div>
      </div>
      <AdminLink className="absolute bottom-4 bg-white/85 text-gingham" />
    </main>
  )
}
