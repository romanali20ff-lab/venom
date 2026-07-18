import { getSupabase, json } from "../../../_shared/supabase.js";

// POST /api/links/:id/click — increment click count for a link
export async function onRequestPost({ params, env }) {
  const supabase = getSupabase(env);

  const { data: link, error: fetchErr } = await supabase
    .from("links")
    .select("id, clicks")
    .eq("id", params.id)
    .single();

  if (fetchErr || !link) {
    return json({ ok: false, error: "Link not found" }, { status: 404 });
  }

  const { error } = await supabase
    .from("links")
    .update({ clicks: (link.clicks || 0) + 1 })
    .eq("id", link.id);

  if (error) {
    return json({ ok: false, error: "Failed to track click" }, { status: 500 });
  }

  return json({ ok: true });
}
