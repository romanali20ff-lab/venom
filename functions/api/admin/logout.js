import { json } from "../../_shared/supabase.js";
import { clearAdminSessionCookie } from "../../_shared/adminAuth.js";

// POST /api/admin/logout
export async function onRequestPost() {
  return json({ success: true }, { headers: { "Set-Cookie": clearAdminSessionCookie() } });
}
