import { getSupabase, json } from "../../../_shared/supabase.js";
import { verifyAdminSession } from "../../../_shared/adminAuth.js";

const ALLOWED_FIELDS = [
  "display_name",
  "bio",
  "is_pro",
  "pro_expires_at",
  "is_banned",
  "admin_notes",
  "username_style",
];

// GET /api/admin/users/:id — full profile detail (everything, including bio)
export async function onRequestGet({ params, request, env }) {
  const admin = await verifyAdminSession(request, env);
  if (!admin) return json({ error: "Unauthorized" }, { status: 401 });

  const supabase = getSupabase(env);
  const { data, error } = await supabase.from("profiles").select("*").eq("id", params.id).single();
  if (error || !data) return json({ error: "User not found" }, { status: 404 });

  const { data: links } = await supabase
    .from("links")
    .select("id, title, url, icon, clicks")
    .eq("user_id", data.id);

  return json({ ...data, links: links || [] });
}

// PATCH /api/admin/users/:id — edit bio/display name, grant/revoke pro, ban/unban, notes
export async function onRequestPatch({ params, request, env }) {
  const admin = await verifyAdminSession(request, env);
  if (!admin) return json({ error: "Unauthorized" }, { status: 401 });

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid request" }, { status: 400 });
  }

  const updates = {};
  for (const field of ALLOWED_FIELDS) {
    if (field in body) updates[field] = body[field];
  }
  if (Object.keys(updates).length === 0) {
    return json({ error: "No valid fields to update" }, { status: 400 });
  }

  const supabase = getSupabase(env);
  const { data, error } = await supabase.from("profiles").update(updates).eq("id", params.id).select().single();
  if (error) return json({ error: error.message }, { status: 500 });

  return json(data);
}

// DELETE /api/admin/users/:id — permanently delete the profile (and the underlying auth account)
export async function onRequestDelete({ params, request, env }) {
  const admin = await verifyAdminSession(request, env);
  if (!admin) return json({ error: "Unauthorized" }, { status: 401 });

  const supabase = getSupabase(env);

  const { data: profile } = await supabase.from("profiles").select("id, user_id").eq("id", params.id).single();
  if (!profile) return json({ error: "User not found" }, { status: 404 });

  await supabase.from("links").delete().eq("user_id", profile.id);
  await supabase.from("social_links").delete().eq("user_id", profile.id);

  const { error } = await supabase.from("profiles").delete().eq("id", profile.id);
  if (error) return json({ error: error.message }, { status: 500 });

  // Also remove the auth account so they can't just log back into the same profile.
  if (profile.user_id) {
    try {
      await supabase.auth.admin.deleteUser(profile.user_id);
    } catch {
      // Non-fatal — profile row is already gone either way.
    }
  }

  return json({ success: true });
}
