import { getSupabase, json } from "../../_shared/supabase.js";
import { verifyAdminSession } from "../../_shared/adminAuth.js";

const LIST_COLUMNS =
  "id, user_id, username, display_name, email, bio, avatar_url, is_pro, is_banned, pro_expires_at, template, views_count, badges, discord_username, country, created_at";

// GET /api/admin/users?q=&filter=pro|free|banned&page=1&limit=25
export async function onRequestGet({ request, env }) {
  const admin = await verifyAdminSession(request, env);
  if (!admin) return json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(request.url);
  const q = (url.searchParams.get("q") || "").trim();
  const filter = url.searchParams.get("filter") || "all";
  const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10));
  const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get("limit") || "25", 10)));
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  const supabase = getSupabase(env);
  let query = supabase.from("profiles").select(LIST_COLUMNS, { count: "exact" });

  if (q) {
    const like = `%${q}%`;
    query = query.or(`username.ilike.${like},display_name.ilike.${like},email.ilike.${like}`);
  }
  if (filter === "pro") query = query.eq("is_pro", true);
  if (filter === "free") query = query.eq("is_pro", false);
  if (filter === "banned") query = query.eq("is_banned", true);

  const { data, error, count } = await query.order("created_at", { ascending: false }).range(from, to);

  if (error) return json({ error: error.message }, { status: 500 });

  return json({ users: data || [], total: count || 0, page, limit });
}
