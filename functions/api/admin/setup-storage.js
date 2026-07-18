/**
 * POST /api/admin/setup-storage
 * Creates the `backgrounds` Supabase storage bucket if it doesn't exist yet.
 * Admin-protected — requires a valid admin session cookie.
 */
import { verifyAdminSession } from "../../_shared/adminAuth.js";
import { getSupabase, json } from "../../_shared/supabase.js";

export async function onRequestPost({ request, env }) {
  const adminError = await verifyAdminSession(request, env);
  if (adminError) return adminError;

  const supabase = getSupabase(env);

  // Check if bucket already exists
  const { data: buckets, error: listErr } = await supabase.storage.listBuckets();
  if (listErr) {
    return json({ error: "Failed to list buckets: " + listErr.message }, { status: 500 });
  }

  const exists = (buckets || []).some(b => b.name === "backgrounds");
  if (exists) {
    return json({ ok: true, message: "backgrounds bucket already exists" });
  }

  // Create it as public so uploaded images/videos are accessible via public URL
  const { error: createErr } = await supabase.storage.createBucket("backgrounds", {
    public: true,
    allowedMimeTypes: ["image/*", "video/*"],
    fileSizeLimit: 52428800, // 50 MB
  });

  if (createErr) {
    return json({ error: "Failed to create bucket: " + createErr.message }, { status: 500 });
  }

  return json({ ok: true, message: "backgrounds bucket created successfully" });
}
