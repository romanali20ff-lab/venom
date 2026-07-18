// GET /api/config — exposes only the PUBLIC Supabase values to the browser
// at runtime. Safe to expose: the anon key is designed to be public.
// Never put SUPABASE_SERVICE_ROLE_KEY here.
export async function onRequestGet({ env }) {
  return new Response(
    JSON.stringify({
      supabaseUrl: env.SUPABASE_URL || "",
      supabaseAnonKey: env.SUPABASE_ANON_KEY || "",
    }),
    {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      },
    },
  );
}
