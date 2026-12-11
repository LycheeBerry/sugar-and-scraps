import type { ReactNode } from 'react'
import { Heart, Strawberry } from './Stickers'

/** Shared gingham backdrop + lace-trimmed card for admin screens. */
export function ScrapPage({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <main className="gingham relative flex min-h-dvh items-start justify-center overflow-hidden px-4 py-14 md:items-center">
      <Strawberry className="animate-floaty pointer-events-none absolute left-[5%] top-[8%] w-12 opacity-90" />
      <Heart className="animate-floaty pointer-events-none absolute bottom-[8%] right-[6%] w-12 opacity-90" />
      <section
        className={`animate-page-in recipe-paper relative w-full rounded-3xl px-6 py-10 pl-14 shadow-[0_18px_40px_-14px_rgb(120_50_70/0.45)] ring-4 ring-white md:px-10 md:pl-16 ${
          wide ? 'max-w-5xl' : 'max-w-md'
        }`}
      >
        <div className="lace absolute inset-x-6 top-0 -translate-y-1/2" />
        {children}
      </section>
    </main>
  )
}
