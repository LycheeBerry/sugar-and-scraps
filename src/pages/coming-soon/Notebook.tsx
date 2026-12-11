import type { CSSProperties } from 'react'
import { AdminLink } from '../../components/AdminLink'
import { Doily } from '../../components/Doily'
import { BRAND } from '../../lib/brand'

/** Option B — a spiral-bound gingham notebook with a lace edge and a plain label. */
export default function NotebookLook() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center bg-[#fbeef0] px-6 py-12">
      <div className="animate-rise relative w-[min(86vw,440px)]">
        {/* spiral rings */}
        <div aria-hidden className="absolute -left-3 top-5 bottom-5 z-10 flex flex-col justify-between">
          {Array.from({ length: 14 }, (_, i) => (
            <span
              key={i}
              className="block h-3 w-9 rounded-full border-[3px] border-[#b9b9c6] bg-transparent shadow-[inset_0_1px_0_#fff,0_1px_1px_rgb(0_0_0/0.2)]"
            />
          ))}
        </div>
        {/* cover */}
        <div
          className="gingham-red relative aspect-[3/4] overflow-hidden rounded-r-xl rounded-l-sm shadow-[0_24px_40px_-16px_rgb(120_30_40/0.55)]"
          style={{ '--check': '28px' } as CSSProperties}
        >
          {/* lace edging top & bottom */}
          <div className="lace absolute inset-x-0 top-0 opacity-95" />
          <div className="lace lace-bottom absolute inset-x-0 bottom-0 opacity-95" />

          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative w-[78%]">
              <Doily className="absolute left-1/2 top-1/2 w-[125%] max-w-none -translate-x-1/2 -translate-y-1/2" />
              <div className="relative px-4 py-10 text-center">
                <h1 className="font-serif text-[clamp(1.8rem,8vw,2.5rem)] leading-[1.05] text-gingham">{BRAND.name}</h1>
                <p className="font-script mt-2 text-[clamp(1.8rem,8vw,2.6rem)] leading-none text-[#b8304a]">coming soon</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <p className="mt-8 text-center text-sm tracking-wide text-[#a24a5a]">{BRAND.tagline}</p>
      <AdminLink className="mt-3 text-[#a24a5a]" />
    </main>
  )
}

