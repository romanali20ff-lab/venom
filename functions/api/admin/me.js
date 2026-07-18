import { json } from "../../_shared/supabase.js";
import { verifyAdminSession } from "../../_shared/adminAuth.js";

// GET /api/admin/me — used by the frontend to check if the admin session cookie is valid
export async function onRequestGet({ request, env }) {
  const email = await verifyAdminSession(request, env);
  return json({ loggedIn: !!email, email: email || null });
}
