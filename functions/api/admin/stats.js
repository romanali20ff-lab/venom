import { getSupabase, json } from "../../_shared/supabase.js";
import { verifyAdminSession } from "../../_shared/adminAuth.js";

// GET /api/admin/stats — overview numbers for the admin dashboard
export async function onRequestGet({ request, env }) {
  const admin = await verifyAdminSession(request, env);
  if (!admin) return json({ error: "Unauthorized" }, { status: 401 });

  const supabase = getSupabase(env);

  const [totalRes, proRes, bannedRes, viewsRes, clicksRes, recentRes, templateRes] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("is_pro", true),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("is_banned", true),
    supabase.from("profiles").select("views_count"),
    supabase.from("links").select("clicks"),
    supabase
      .from("profiles")
      .select("created_at")
      .gte("created_at", new Date(Date.now() - 29 * 24 * 60 * 60 * 1000).toISOString()),
    supabase.from("profiles").select("template"),
  ]);

  const totalViews = (viewsRes.data || []).reduce((sum, p) => sum + (p.views_count || 0), 0);
  const totalClicks = (clicksRes.data || []).reduce((sum, l) => sum + (l.clicks || 0), 0);

  // Bucket signups by day for the last 30 days
  const dayBuckets = {};
  for (let i = 29; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    dayBuckets[d.toISOString().slice(0, 10)] = 0;
  }
  for (const row of recentRes.data || []) {
    const day = (row.created_at || "").slice(0, 10);
    if (day in dayBuckets) dayBuckets[day]++;
  }
  const signups = Object.entries(dayBuckets).map(([date, count]) => ({ date, count }));

  // Template distribution
  const templateCounts = {};
  for (const row of templateRes.data || []) {
    const t = row.template || "Unknown";
    templateCounts[t] = (templateCounts[t] || 0) + 1;
  }
  const templateDist = Object.entries(templateCounts)
    .map(([template, count]) => ({ template, count }))
    .sort((a, b) => b.count - a.count);

  const total = totalRes.count || 0;

  return json({
    totalUsers: total,
    proUsers: proRes.count || 0,
    bannedUsers: bannedRes.count || 0,
    freeUsers: total - (proRes.count || 0),
    totalViews,
    totalClicks,
    avgViewsPerUser: total > 0 ? Math.round(totalViews / total) : 0,
    signups,
    templateDist,
  });
}
