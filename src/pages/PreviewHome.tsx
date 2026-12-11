import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'
import { ScrapPage } from '../components/ScrapPage'
import { WashiTape } from '../components/WashiTape'
import { BRAND } from '../lib/brand'
import { PIECES, type Status } from '../preview/pieces'

const STATUS_STYLE: Record<Status, string> = {
  sketching: 'bg-lilac text-cocoa',
  'in the oven': 'bg-butter text-cocoa',
  'ready to taste': 'bg-mint text-cocoa',
}

export default function PreviewHome() {
  const { email, signOut, mode } = useAuth()
  return (
    <ScrapPage wide>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-hand text-xl text-cherry/80">behind the scenes ✿</p>
          <h1 className="title-outline font-display text-4xl text-cherry md:text-5xl">{BRAND.name} preview</h1>
          <p className="font-hand text-2xl leading-7 text-cocoa">every piece, as it comes to life.</p>
        </div>
        <div className="text-right text-sm">
          <p className="text-cocoa/70">
            signed in as <b>{email}</b>
            {mode === 'dev' && ' (local dev)'}
          </p>
          <button onClick={signOut} className="font-hand text-xl text-cherry underline decoration-wavy underline-offset-4">
            sign out
          </button>
        </div>
      </div>

      <ul className="mt-8 grid gap-7 sm:grid-cols-2">
        {PIECES.map((p, i) => (
          <li key={p.id} className="relative" style={{ transform: `rotate(${i % 2 ? 1.2 : -1.2}deg)` }}>
            <WashiTape color={p.color} dots={i % 2 === 1} className="-top-3 left-1/2 -translate-x-1/2 rotate-2" />
            <Link
              to={`/preview/${p.id}`}
              className="block h-full rounded-2xl bg-white p-5 pt-6 shadow-[0_10px_20px_-10px_rgb(120_50_70/0.45)] ring-2 ring-transparent transition hover:-translate-y-1 hover:ring-bubblegum focus-visible:ring-cherry"
              style={{ '--tw-ring-offset-color': p.color } as CSSProperties}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-2xl text-cherry">{p.title}</h2>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${STATUS_STYLE[p.status]}`}>{p.status}</span>
              </div>
              <p className="mt-2 text-sm leading-6 text-cocoa/80">{p.blurb}</p>
              <span className="font-hand mt-3 inline-block text-xl text-bubblegum">open →</span>
            </Link>
          </li>
        ))}
      </ul>
    </ScrapPage>
  )
}
