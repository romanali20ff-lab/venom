import { getSupabase, json } from "../_shared/supabase.js";

const RESERVED = [
  "admin", "api", "login", "logout", "dashboard", "leaderboard",
  "marketplace", "auth", "fang", "venom", "support", "help", "terms",
  "privacy", "privacy-policy", "404", "callback", "static", "assets",
  "robots", "sitemap", "favicon", "me", "home", "about", "contact",
];

// GET /api/check-username?username=foo
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const username = (url.searchParams.get("username") || "").toLowerCase().trim();

  if (!username) {
    return json({ error: "username is required" }, { status: 400 });
  }

  const usernameRegex = /^[a-z0-9_-]{2,20}$/;
  if (!usernameRegex.test(username)) {
    return json({ available: false, username });
  }

  if (RESERVED.includes(username)) {
    return json({ available: false, username });
  }

  const supabase = getSupabase(env);
  const { data } = await supabase
    .from("profiles")
    .select("id")
    .eq("username", username)
    .single();

  return json({ available: !data, username });
}
