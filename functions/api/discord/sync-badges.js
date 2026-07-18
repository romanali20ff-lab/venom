import { getSupabase, json } from "../../_shared/supabase.js";

const GUILD_ID = "1525378474540404866"; // Venom Discord server

// POST /api/discord/sync-badges
// Body: { discord_access_token: string, profile_id: string }
export async function onRequestPost({ request, env }) {
  const body = await request.json().catch(() => ({}));
  const { discord_access_token, profile_id } = body;

  if (!discord_access_token || !profile_id) {
    return json({ error: "discord_access_token and profile_id are required" }, { status: 400 });
  }

  const supabase = getSupabase(env);

  const { data: profile, error: profileErr } = await supabase
    .from("profiles")
    .select("id, badges, views_count, created_at")
    .eq("id", profile_id)
    .single();

  if (profileErr || !profile) {
    return json({ error: "Profile not found" }, { status: 404 });
  }

  let isMember = false;
  let isBooster = false;

  try {
    const memberRes = await fetch(
      `https://discord.com/api/v10/users/@me/guilds/${GUILD_ID}/member`,
      { headers: { Authorization: `Bearer ${discord_access_token}` } },
    );

    if (memberRes.ok) {
      const member = await memberRes.json();
      isMember = true;
      isBooster = !!member.premium_since;
    }
  } catch {
    // Discord API unreachable — keep existing discord badges unchanged
  }

  const { count: linkCount } = await supabase
    .from("links")
    .select("id", { count: "exact", head: true })
    .eq("user_id", profile_id);

  const { count: socialCount } = await supabase
    .from("social_links")
    .select("id", { count: "exact", head: true })
    .eq("user_id", profile_id);

  const existing = Array.isArray(profile.badges) ? profile.badges : [];
  const earned = new Set(existing);

  if (isMember) earned.add("venom_member"); else earned.delete("venom_member");
  if (isBooster) earned.add("venom_booster"); else earned.delete("venom_booster");

  const joinDate = new Date(profile.created_at);
  const earlyAdopterCutoff = new Date("2026-09-01T00:00:00Z");
  if (joinDate < earlyAdopterCutoff) earned.add("early_adopter");

  if ((profile.views_count ?? 0) >= 100) earned.add("century_club");
  if ((linkCount ?? 0) >= 5) earned.add("link_master");
  if ((socialCount ?? 0) >= 3) earned.add("social_butterfly");

  const newBadges = Array.from(earned);

  await supabase.from("profiles").update({ badges: newBadges }).eq("id", profile_id);

  return json({ badges: newBadges });
}
