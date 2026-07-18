import { getSupabase, json } from "../../../_shared/supabase.js";

// GET /api/profiles/:username/analytics
// Returns real view data from page_views table: daily trend, top countries, top referrers.
// Scoped to last 30 days. Public endpoint — data is aggregate-only (no PII).
export async function onRequestGet({ params, env }) {
  const username = params.username.toLowerCase();
  const supabase = getSupabase(env);

  // Find the profile
  const { data: profile, error: profileErr } = await supabase
    .from("profiles")
    .select("id, views_count")
    .eq("username", username)
    .single();

  if (profileErr || !profile) {
    return json({ error: "Profile not found" }, { status: 404 });
  }

  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();

  const { data: views } = await supabase
    .from("page_views")
    .select("created_at, country, referrer")
    .eq("profile_id", profile.id)
    .gte("created_at", since);

  const rows = views || [];

  // Daily trend (last 30 days)
  const dayBuckets = {};
  for (let i = 29; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    dayBuckets[d.toISOString().slice(0, 10)] = 0;
  }
  for (const r of rows) {
    const day = (r.created_at || "").slice(0, 10);
    if (day in dayBuckets) dayBuckets[day]++;
  }
  const daily = Object.entries(dayBuckets).map(([date, views]) => ({ date, views }));

  // Top countries
  const countryCounts = {};
  for (const r of rows) {
    if (r.country) countryCounts[r.country] = (countryCounts[r.country] || 0) + 1;
  }
  const countries = Object.entries(countryCounts)
    .map(([country, count]) => ({ country, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // Top referrers (clean domain)
  const refCounts = {};
  for (const r of rows) {
    if (!r.referrer) continue;
    let domain = r.referrer;
    try { domain = new URL(r.referrer).hostname.replace(/^www\./, ""); } catch {}
    if (domain && domain.length < 100) {
      refCounts[domain] = (refCounts[domain] || 0) + 1;
    }
  }
  const referrers = Object.entries(refCounts)
    .map(([referrer, count]) => ({ referrer, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  return json({
    totalViews: profile.views_count || 0,
    last30Days: rows.length,
    daily,
    countries,
    referrers,
  });
}
