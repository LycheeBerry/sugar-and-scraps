import { useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'
import { ScrapPage } from '../components/ScrapPage'
import { WashiTape } from '../components/WashiTape'

const input =
  'w-full rounded-xl border-2 border-petal bg-white/90 px-4 py-2.5 text-base text-cocoa outline-none transition focus:border-bubblegum focus:ring-4 focus:ring-petal/60'

export default function AdminSignIn() {
  const { mode, isAdmin, loading, signIn, devSignIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (!loading && isAdmin) return <Navigate to="/preview" replace />

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(await signIn(email.trim(), password))
    setBusy(false)
  }

  return (
    <ScrapPage>
      <WashiTape color="var(--color-butter)" dots className="-right-5 -top-2 rotate-[20deg]" />
      <p className="font-hand text-xl text-cherry/80">staff only ✿</p>
      <h1 className="title-outline font-display text-4xl text-cherry">Admin sign-in</h1>
      <p className="font-hand mt-2 text-2xl leading-7 text-cocoa">peek at the pieces while they’re still drying.</p>

      {mode === 'supabase' && (
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-1 block text-sm font-bold text-cocoa/80">Email</span>
            <input className={input} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-bold text-cocoa/80">Password</span>
            <input
              className={input}
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          {error && (
            <p role="alert" className="font-hand rounded-lg bg-petal/60 px-3 py-1 text-xl text-cherry">
              {error}
            </p>
          )}
          <button
            disabled={busy}
            className="font-display w-full rounded-full bg-bubblegum px-6 py-3 text-xl text-white shadow-[0_5px_0_var(--color-cherry)] transition hover:translate-y-0.5 hover:shadow-[0_3px_0_var(--color-cherry)] disabled:opacity-60"
          >
            {busy ? 'checking…' : 'let me in ♡'}
          </button>
        </form>
      )}

      {import.meta.env.DEV && mode === 'dev' && (
        <div className="mt-6 space-y-3">
          <p className="rounded-xl bg-butter/70 p-3 text-sm leading-6">
            <b>Local dev mode.</b> Supabase isn’t set up yet, so on your own computer you can step straight in. This button
            never appears on the live site.
          </p>
          <button
            onClick={devSignIn}
            className="font-display w-full rounded-full bg-bubblegum px-6 py-3 text-xl text-white shadow-[0_5px_0_var(--color-cherry)] transition hover:translate-y-0.5 hover:shadow-[0_3px_0_var(--color-cherry)]"
          >
            enter preview ♡
          </button>
        </div>
      )}

      {mode === 'unconfigured' && (
        <p className="mt-6 rounded-xl bg-butter/70 p-3 text-sm leading-6">
          Admin sign-in isn’t switched on for this site yet. Add the Supabase settings in your hosting dashboard and redeploy.
        </p>
      )}

      <Link to="/" className="font-hand mt-6 inline-block text-xl text-cocoa/70 underline decoration-wavy decoration-petal underline-offset-4 hover:text-cherry">
        ← back to the coming-soon page
      </Link>
    </ScrapPage>
  )
}
