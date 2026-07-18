import { getSupabase, json } from "../_shared/supabase.js";

// GET /api/leaderboard?limit=20&page=1
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const limit = Math.min(Number(url.searchParams.get("limit")) || 20, 100);
  const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  const supabase = getSupabase(env);

  const { data, error, count } = await supabase
    .from("profiles")
    .select("username, display_name, avatar_url, views_count, is_pro, template, badges, country, created_at", { count: "exact" })
    .eq("is_banned", false)
    .order("views_count", { ascending: false })
    .range(from, to);

  if (error) {
    return json({ error: "Failed to fetch leaderboard" }, { status: 500 });
  }

  return json({ entries: data ?? [], total: count ?? 0, page, limit });
}
