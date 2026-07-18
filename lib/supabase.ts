import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// A live-bound client. main.tsx calls initSupabase() before the app renders,
// so by the time any component runs, this points at the real project.
// eslint-disable-next-line import/no-mutable-exports
export let supabase: SupabaseClient = createClient(
  'https://placeholder.supabase.co',
  'placeholder'
)

let initPromise: Promise<void> | null = null

/**
 * Priority order:
 *  1. Build-time VITE_ env vars (baked into the JS bundle at `vite build` time).
 *     These are set from the real Supabase secrets when the build is produced.
 *     This path is instant — no network request needed.
 *  2. Runtime /api/config (Cloudflare Pages Function that reads env vars).
 *     Fallback for any deployment that didn't set VITE_ vars at build time.
 */
export function initSupabase(): Promise<void> {
  if (!initPromise) {
    initPromise = (async () => {
      // 1. Build-time env vars — fastest, no race condition possible
      const builtUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
      const builtKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
      if (builtUrl && builtKey) {
        supabase = createClient(builtUrl, builtKey)
        return
      }

      // 2. Runtime config from Cloudflare Pages Function
      try {
        const res = await fetch('/api/config')
        const config = await res.json()
        if (config.supabaseUrl && config.supabaseAnonKey) {
          supabase = createClient(config.supabaseUrl, config.supabaseAnonKey)
          return
        }
      } catch (err) {
        console.error('Failed to load Supabase config from /api/config', err)
      }

      console.error(
        'Supabase is not configured. Set VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY at build time, or SUPABASE_URL / SUPABASE_ANON_KEY as Cloudflare Pages environment variables.'
      )
    })()
  }
  return initPromise
}
