import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { FaDiscord } from "react-icons/fa";
import { Shield, Loader2, Check } from "lucide-react";
import { cn } from "@/lib/utils";

const BADGE_DEFS = [
  { id: 'venom_member',      icon: '🦷', name: 'Venom Member',      desc: 'Join the Venom Discord server',              color: '#ff8c00', howTo: 'Join discord.gg/mzGRXEzUFY', link: 'https://discord.gg/mzGRXEzUFY' },
  { id: 'venom_booster',     icon: '🚀', name: 'Server Booster',   desc: 'Boost the Venom Discord server',             color: '#f47fff', howTo: 'Boost the server on Discord', link: 'https://discord.gg/mzGRXEzUFY' },
  { id: 'early_adopter',    icon: '⚡', name: 'Early Adopter',    desc: 'Joined Venom before September 2026',         color: '#fbbf24', howTo: 'Automatic — you already qualify if you signed up early!' },
  { id: 'century_club',     icon: '💯', name: 'Century Club',     desc: 'Reach 100 profile views',                   color: '#f97316', howTo: 'Share your profile and get 100 views' },
  { id: 'link_master',      icon: '🔗', name: 'Link Master',      desc: 'Add 5 or more links to your profile',       color: '#22c55e', howTo: 'Add 5+ links in the Links tab' },
  { id: 'social_butterfly', icon: '🦋', name: 'Social Butterfly', desc: 'Connect 3 or more social accounts',         color: '#ec4899', howTo: 'Add 3+ social links in the Links tab' },
];

export default function BadgesTab({ profile, onBadgesUpdate }: { profile: any, onBadgesUpdate: (badges: string[]) => void }) {
  const [isSyncing, setIsSyncing] = useState(false);
  
  const handleSync = async () => {
    setIsSyncing(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const providerToken = session?.provider_token;
      
      const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
      const res = await fetch(`${BASE}/api/discord/sync-badges`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ discord_access_token: providerToken, profile_id: profile.id })
      });
      
      const data = await res.json();
      if (data.badges) {
        onBadgesUpdate(data.badges);
        toast.success("Badges synced!");
      } else {
        throw new Error(data.error || "Failed to sync");
      }
    } catch (err) {
      console.error(err);
      toast.error("Could not sync — try logging in with Discord again");
    } finally {
      setIsSyncing(false);
    }
  };

  const earnedBadges = profile?.badges || [];

  return (
    <div className="space-y-8 max-w-4xl pb-24">
      <div>
        <h2 className="text-2xl font-display font-bold text-white flex items-center gap-3">
          <Shield className="w-6 h-6 text-primary" /> Your Badges
        </h2>
        <p className="text-muted-foreground mt-2">Earn badges by being active in our community and completing milestones.</p>
      </div>

      {profile?.discord_id != null && (
        <div className="bg-[#5865F2]/10 border border-[#5865F2]/20 rounded-2xl p-6 flex flex-col md:flex-row items-center gap-6 justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-[#5865F2] rounded-xl flex items-center justify-center shrink-0">
              <FaDiscord className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-white font-bold text-lg">Sync Discord Badges</h3>
              <p className="text-[#5865F2] text-sm opacity-80">Check your Venom Discord server membership and sync badges automatically.</p>
            </div>
          </div>
          <button
            onClick={handleSync}
            disabled={isSyncing}
            className="bg-[#5865F2] hover:bg-[#5865F2]/90 text-white font-bold px-6 py-3 rounded-xl transition-all disabled:opacity-50 flex items-center gap-2 shrink-0"
          >
            {isSyncing ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {isSyncing ? "Syncing..." : "Sync Now"}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {BADGE_DEFS.map(badge => {
          const isEarned = earnedBadges.includes(badge.id);
          
          return (
            <div 
              key={badge.id} 
              className={cn(
                "relative overflow-hidden rounded-2xl p-6 flex flex-col border transition-all min-h-[200px]",
                isEarned 
                  ? "bg-black/40 border-white/10 shadow-lg shadow-black/50" 
                  : "bg-black/20 border-white/5 opacity-80"
              )}
              style={{ borderLeftColor: badge.color, borderLeftWidth: '4px' }}
            >
              {isEarned && (
                <div 
                  className="absolute inset-0 opacity-[0.03] pointer-events-none" 
                  style={{ background: `radial-gradient(circle at top right, ${badge.color}, transparent 70%)` }}
                />
              )}
              
              <div className="flex gap-5 items-start mb-4 relative z-10">
                <div className={cn("text-5xl leading-none", !isEarned && "opacity-50 grayscale")}>
                  {badge.icon}
                </div>
                <div className="flex-1">
                  <h4 className={cn("text-xl font-bold mb-1", isEarned ? "text-white" : "text-muted-foreground")}>
                    {badge.name}
                  </h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {badge.desc}
                  </p>
                </div>
              </div>
              
              <div className="mt-auto pt-4 relative z-10 border-t border-white/5">
                {isEarned ? (
                  <div className="inline-flex items-center gap-1.5 bg-green-500/10 text-green-400 text-xs font-bold px-3 py-1.5 rounded-full border border-green-500/20">
                    <Check className="w-3.5 h-3.5" /> EARNED
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    <div className="text-xs text-muted-foreground/80">
                      How to earn: <span className="text-muted-foreground font-medium">{badge.howTo}</span>
                    </div>
                    {badge.link && (
                      <a 
                        href={badge.link} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center self-start text-xs font-bold text-white bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors"
                      >
                        Join Discord ↗
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 bg-black/60 border border-primary/20 rounded-3xl p-8 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 shadow-[0_0_30px_rgba(255,140,0,0.1)]">
        <div className="absolute inset-0 bg-primary/5 pointer-events-none" />
        <div className="relative z-10">
          <h3 className="text-2xl font-display font-bold text-white mb-2">Join the Venom community</h3>
          <p className="text-muted-foreground max-w-md">Get the Venom Member badge and connect with other creators on our Discord server.</p>
        </div>
        <div className="relative z-10 flex flex-col items-center gap-3 shrink-0">
          <a
            href="https://discord.gg/mzGRXEzUFY"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#5865F2] hover:bg-[#5865F2]/90 text-white font-bold px-8 py-4 rounded-xl transition-transform hover:scale-105 active:scale-95 shadow-lg shadow-[#5865F2]/25 text-lg w-full text-center"
          >
            Join Discord →
          </a>
          <span className="text-xs text-muted-foreground font-medium">Free. No obligations.</span>
        </div>
      </div>
    </div>
  );
}
