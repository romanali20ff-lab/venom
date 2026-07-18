import { useState } from "react";
import { updateProfile } from "@/lib/profiles";
import { toast } from "sonner";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProfileEffectType } from "@/components/effects/ProfileEffects";

const EFFECTS: { id: ProfileEffectType | 'none'; name: string; emoji: string; desc: string }[] = [
  { id: 'none', name: 'None', emoji: '🚫', desc: 'No page effect' },
  { id: 'rain', name: 'Rain', emoji: '🌧️', desc: 'Streaks of falling rain' },
  { id: 'snow', name: 'Snow', emoji: '❄️', desc: 'Gentle drifting snowflakes' },
  { id: 'confetti', name: 'Confetti', emoji: '🎉', desc: 'Colorful falling confetti' },
  { id: 'matrix', name: 'Matrix', emoji: '💻', desc: 'Digital code rain' },
  { id: 'stars', name: 'Stars', emoji: '✨', desc: 'Twinkling starfield' },
  { id: 'leaves', name: 'Leaves', emoji: '🍂', desc: 'Drifting autumn leaves and glowing dust' },
];

export default function EffectsTab({ profile, setProfile }: { profile: any, setProfile: (p: any) => void }) {
  const [active, setActive] = useState<string>(profile.profile_effect || 'none');
  const isPro = profile.is_pro;

  const handleSelect = async (id: string) => {
    if (!isPro) {
      toast.error("Profile effects are a Pro feature.");
      return;
    }
    setActive(id);
    try {
      const updated = await updateProfile(profile.user_id, { profile_effect: id === 'none' ? null : id });
      setProfile(updated);
      toast.success("Profile effect updated!");
    } catch (err) {
      toast.error("Failed to update profile effect");
    }
  };

  if (!isPro) {
    return (
      <div className="flex flex-col items-center justify-center h-full max-w-md mx-auto text-center py-12">
        <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-amber-600 text-black rounded-2xl flex items-center justify-center mb-6 shadow-xl shadow-amber-500/20">
          <Lock className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-display font-bold text-white mb-4">Pro Feature</h2>
        <p className="text-muted-foreground mb-8">
          Upgrade to Venom Pro to add animated effects like rain, snow, and confetti to your profile page.
        </p>
        <button className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-8 py-3 rounded-xl transition-all">
          Upgrade to Pro
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <p className="text-muted-foreground">Add an animated overlay effect to your profile page. Visible to everyone who visits your page.</p>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {EFFECTS.map((fx) => (
          <div
            key={fx.id}
            onClick={() => handleSelect(fx.id)}
            className={cn(
              "p-6 rounded-2xl border-2 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all text-center",
              active === fx.id
                ? "border-primary bg-primary/5"
                : "border-white/5 bg-white/5 hover:border-white/20"
            )}
          >
            <span className="text-3xl">{fx.emoji}</span>
            <span className="text-sm font-bold text-white">{fx.name}</span>
            <span className="text-xs text-muted-foreground">{fx.desc}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
