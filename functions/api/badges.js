import { json } from "../_shared/supabase.js";

// Badge definitions — keep in sync with functions/api/discord/sync-badges.js
// and src/pages/public-profile.tsx / src/pages/tabs/badges-tab.tsx
const BADGE_DEFS = {
  venom_member: { name: "Venom Member", description: "Joined the Venom Discord server", icon: "🦷", color: "#ff8c00" },
  venom_booster: { name: "Server Booster", description: "Boosted the Venom Discord server", icon: "🚀", color: "#f47fff" },
  early_adopter: { name: "Early Adopter", description: "Joined Venom in the early days", icon: "⚡", color: "#fbbf24" },
  century_club: { name: "Century Club", description: "Reached 100 profile views", icon: "💯", color: "#f97316" },
  link_master: { name: "Link Master", description: "Added 5 or more links", icon: "🔗", color: "#22c55e" },
  social_butterfly: { name: "Social Butterfly", description: "Connected 3 or more social accounts", icon: "🦋", color: "#ec4899" },
};

export async function onRequestGet() {
  return json(BADGE_DEFS);
}
