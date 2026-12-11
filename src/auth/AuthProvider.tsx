import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { adminEmails, supabase } from '../lib/supabase'

/**
 * Who can see /preview:
 *  - "supabase": a real account signed in through Supabase Auth.
 *  - "dev":      local `npm run dev` only, when Supabase isn't set up yet.
 *                This mode is stripped from production builds.
 */
type Mode = 'supabase' | 'dev' | 'unconfigured'

interface AuthState {
  mode: Mode
  loading: boolean
  email: string | null
  isAdmin: boolean
  signIn: (email: string, password: string) => Promise<string | null>
  devSignIn: () => void
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)
const DEV_KEY = 'sugar-scraps:dev-admin'

const mode: Mode = supabase ? 'supabase' : import.meta.env.DEV ? 'dev' : 'unconfigured'

function allowed(email: string | null | undefined) {
  if (!email) return false
  return adminEmails.length === 0 || adminEmails.includes(email.toLowerCase())
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(mode === 'supabase')
  const [email, setEmail] = useState<string | null>(() =>
    mode === 'dev' && sessionStorage.getItem(DEV_KEY) ? 'dev@localhost' : null,
  )

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => {
      setEmail(data.session?.user.email ?? null)
      setLoading(false)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user.email ?? null)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const value: AuthState = {
    mode,
    loading,
    email,
    isAdmin: mode === 'dev' ? email !== null : allowed(email),
    async signIn(e, password) {
      if (!supabase) return 'Sign-in is not set up yet.'
      const { data, error } = await supabase.auth.signInWithPassword({ email: e, password })
      if (error) return 'That email and password didn’t match. Try again?'
      if (!allowed(data.user?.email)) {
        await supabase.auth.signOut()
        return 'This account isn’t on the admin list.'
      }
      return null
    },
    devSignIn() {
      if (mode !== 'dev') return
      sessionStorage.setItem(DEV_KEY, '1')
      setEmail('dev@localhost')
    },
    async signOut() {
      if (supabase) await supabase.auth.signOut()
      sessionStorage.removeItem(DEV_KEY)
      setEmail(null)
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
