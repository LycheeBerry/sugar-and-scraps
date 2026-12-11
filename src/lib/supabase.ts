import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
  import.meta.env.VITE_SUPABASE_ANON_KEY) as string | undefined

/** null when Supabase hasn't been configured yet (no env vars). */
export const supabase: SupabaseClient | null =
  url && key ? createClient(url, key) : null

/** Lower-cased emails allowed into /preview. Empty = any signed-in user. */
export const adminEmails: string[] = (
  (import.meta.env.VITE_ADMIN_EMAILS as string | undefined) ?? ''
)
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean)
