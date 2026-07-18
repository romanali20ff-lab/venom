import { json } from "../../_shared/supabase.js";
import { createAdminSessionCookie, verifyAdminPassword } from "../../_shared/adminAuth.js";

// POST /api/admin/login — { email, password }
export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD_HASH || !env.ADMIN_PASSWORD_SALT || !env.ADMIN_SESSION_SECRET) {
    return json({ error: "Admin login is not configured on this deployment." }, { status: 503 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid request" }, { status: 400 });
  }

  const email = (body.email || "").trim().toLowerCase();
  const password = body.password || "";

  if (email !== env.ADMIN_EMAIL.toLowerCase() || !password) {
    return json({ error: "Invalid email or password" }, { status: 401 });
  }

  const ok = await verifyAdminPassword(env, password);
  if (!ok) {
    return json({ error: "Invalid email or password" }, { status: 401 });
  }

  const cookie = await createAdminSessionCookie(env, env.ADMIN_EMAIL);
  return json({ success: true }, { headers: { "Set-Cookie": cookie } });
}
