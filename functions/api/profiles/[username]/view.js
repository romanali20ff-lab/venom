import { getSupabase, json } from "../../../_shared/supabase.js";

// POST /api/profiles/:username/view — record a page view
export async function onRequestPost({ params, request, env }) {
  const username = params.username.toLowerCase();
  const body = await request.json().catch(() => ({}));
  const { referrer, country } = body;

  const supabase = getSupabase(env);

  const { data: profile } = await supabase
    .from("profiles")
    .select("id")
    .eq("username", username)
    .single();

  if (!profile) {
    return json({ ok: false });
  }

  await supabase.from("page_views").insert({
    profile_id: profile.id,
    username,
    referrer: referrer ?? null,
    country: country ?? null,
  });

  await supabase.rpc("increment_views", { p_profile_id: profile.id });

  return json({ ok: true });
}
