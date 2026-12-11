import type { ReactNode } from 'react'

/** Placeholder layout for a piece that hasn't been built yet. */
export function Sketch({ title, plans, art }: { title: string; plans: string[]; art?: ReactNode }) {
  return (
    <div className="gingham flex min-h-dvh items-center justify-center p-6">
      <div className="recipe-paper relative w-full max-w-2xl rounded-3xl p-8 pl-16 shadow-xl ring-4 ring-white">
        <p className="font-hand text-xl text-cherry/80">work in progress</p>
        <h2 className="title-outline font-display text-4xl text-cherry">{title}</h2>
        <div className="mt-4 grid items-center gap-6 sm:grid-cols-[1fr_auto]">
          <ul className="font-hand space-y-0 text-2xl leading-7 text-cocoa">
            {plans.map((p) => (
              <li key={p}>☐ {p}</li>
            ))}
          </ul>
          {art}
        </div>
      </div>
    </div>
  )
}
