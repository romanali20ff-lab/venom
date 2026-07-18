import { getSupabase } from "../../_shared/supabase.js";
import { verifyAdminSession } from "../../_shared/adminAuth.js";

const COLUMNS =
  "id, username, display_name, email, bio, is_pro, is_banned, pro_expires_at, views_count, template, country, discord_username, badges, created_at";

function escapeCsv(val) {
  if (val === null || val === undefined) return "";
  const s = Array.isArray(val) ? val.join(";") : String(val);
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

// GET /api/admin/export — download all users as CSV
export async function onRequestGet({ request, env }) {
  const admin = await verifyAdminSession(request, env);
  if (!admin) {
    return new Response("Unauthorized", { status: 401 });
  }

  const supabase = getSupabase(env);
  const { data, error } = await supabase
    .from("profiles")
    .select(COLUMNS)
    .order("created_at", { ascending: false });

  if (error) {
    return new Response(`Error: ${error.message}`, { status: 500 });
  }

  const headers = [
    "id", "username", "display_name", "email", "bio",
    "is_pro", "is_banned", "pro_expires_at", "views_count",
    "template", "country", "discord_username", "badges", "created_at",
  ];

  const rows = [headers.join(",")];
  for (const row of data || []) {
    rows.push(headers.map((h) => escapeCsv(row[h])).join(","));
  }

  const csv = rows.join("\r\n");
  const filename = `venom-users-${new Date().toISOString().slice(0, 10)}.csv`;

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
