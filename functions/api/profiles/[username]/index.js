import { getSupabase, json } from "../../../_shared/supabase.js";

const BASE_COLUMNS =
  "id, username, display_name, bio, avatar_url, discord_username, template, is_pro, background_type, background_value, custom_cursor, accent_color, country, views_count, music_url, badges, created_at, is_banned, username_style, pronouns, website";
const EXTRA_COLUMNS = "cursor_effect, profile_effect, projects, spotlight, seo_title, seo_description, og_image";

// GET /api/profiles/:username — public profile
export async function onRequestGet({ params, env }) {
  const username = params.username.toLowerCase();
  const supabase = getSupabase(env);

  let { data: profile, error } = await supabase
    .from("profiles")
    .select(`${BASE_COLUMNS}, ${EXTRA_COLUMNS}`)
    .eq("username", username)
    .single();

  // Gracefully degrade if the cursor_effect/profile_effect migration hasn't
  // been applied to this Supabase project yet.
  if (error && (error.code === "42703" || (error.message || "").includes("does not exist"))) {
    ({ data: profile, error } = await supabase
      .from("profiles")
      .select(BASE_COLUMNS)
      .eq("username", username)
      .single());
  }

  if (error || !profile) {
    return json({ error: "Profile not found" }, { status: 404 });
  }

  if (profile.is_banned) {
    return json({ error: "Profile not found" }, { status: 404 });
  }

  const { data: links } = await supabase
    .from("links")
    .select("id, title, url, icon, clicks, order_index")
    .eq("user_id", profile.id)
    .order("order_index");

  const { data: socialLinksRaw } = await supabase
    .from("social_links")
    .select("platform, url")
    .eq("user_id", profile.id);

  const socialLinks = {};
  for (const s of socialLinksRaw ?? []) socialLinks[s.platform] = s.url;

  return json({ ...profile, links: links ?? [], social_links: socialLinks });
}
