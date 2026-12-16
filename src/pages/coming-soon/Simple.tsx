import type { CSSProperties } from 'react'
import { AdminLink } from '../../components/AdminLink'
import { BRAND } from '../../lib/brand'

/** Option C — the most basic: cream page, gingham bands, name, "coming soon". */
export default function SimpleLook() {
  const band = 'gingham-red absolute inset-x-0 h-14 md:h-20'
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-cream px-6">
      <div className={`${band} top-0`} style={{ '--check': '24px' } as CSSProperties}>
        <div className="lace lace-bottom absolute inset-x-0 -bottom-[9px]" />
      </div>
      <div className={`${band} bottom-0`} style={{ '--check': '24px' } as CSSProperties}>
        <div className="lace absolute inset-x-0 -top-[9px]" />
      </div>

      <div className="animate-rise flex flex-col items-center text-center">
        <span aria-hidden className="mb-3 text-2xl text-bubblegum">♡</span>
        <h1 className="font-serif text-[clamp(2.6rem,11vw,5rem)] leading-none text-gingham">{BRAND.name}</h1>
        <p className="font-script mt-3 text-[clamp(2.2rem,9vw,3.6rem)] leading-none text-[#b8304a]">coming soon</p>
        <div className="mt-6 flex gap-2" role="status" aria-label="loading">
          {[0, 1, 2].map((i) => (
            <span key={i} className="animate-dot h-2.5 w-2.5 rounded-full bg-gingham" style={{ animationDelay: `${i * 0.18}s` }} />
          ))}
        </div>
        <p className="mt-6 max-w-xs text-sm text-[#a24a5a]">{BRAND.tagline}</p>
      </div>

      <AdminLink className="absolute bottom-20 text-[#a24a5a] md:bottom-24" />
    </main>
  )
}
