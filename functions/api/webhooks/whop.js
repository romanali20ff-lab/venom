import { getSupabase, json } from "../../_shared/supabase.js";

// POST /api/webhooks/whop — handle Whop payment events.
// Configure this URL as the webhook endpoint in your Whop dashboard.
export async function onRequestPost({ request, env }) {
  const body = await request.json().catch(() => ({}));
  const { event, data } = body || {};

  const supabase = getSupabase(env);

  try {
    if (event === "membership.went_valid" || event === "membership.created") {
      const metadata = data?.metadata || {};
      const userId = data?.discord_user_id || data?.user_id || metadata.user_id;
      const whopUserId = data?.user_id || data?.whop_user_id;

      if (userId || whopUserId) {
        let query = supabase.from("profiles").update({ is_pro: true, whop_user_id: whopUserId });
        query = userId ? query.eq("discord_id", userId) : query.eq("whop_user_id", whopUserId);
        const { error } = await query;
        if (error) console.error("Failed to update pro status from webhook", error);
      }
    } else if (event === "membership.went_invalid" || event === "membership.expired") {
      const metadata = data?.metadata || {};
      const userId = data?.discord_user_id || data?.user_id || metadata.user_id;
      const whopUserId = data?.user_id;

      let query = supabase.from("profiles").update({ is_pro: false });
      query = userId ? query.eq("discord_id", userId) : query.eq("whop_user_id", whopUserId);
      const { error } = await query;
      if (error) console.error("Failed to revoke pro status from webhook", error);
    }
  } catch (err) {
    console.error("Error processing Whop webhook", err);
  }

  return json({ ok: true });
}
