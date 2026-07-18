import { createClient } from "@supabase/supabase-js";

// Server-side Supabase client using the service role key.
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set as
// Cloudflare Pages runtime environment variables (Functions -> Settings).
export function getSupabase(env) {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error(
      "SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set as Cloudflare Pages environment variables",
    );
  }
  return createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export function json(data, init) {
  return new Response(JSON.stringify(data), {
    ...init,
    headers: { "Content-Type": "application/json", ...(init && init.headers) },
  });
}
