import { useState } from "react";
import { updateProfile } from "@/lib/profiles";
import { toast } from "sonner";
import { Copy, ExternalLink, Loader2, Check, QrCode } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { COUNTRIES } from "@/lib/countries";

export default function ProfileTab({ profile, setProfile }: { profile: any, setProfile: (p: any) => void }) {
  const { user } = useAuth();
  const [displayName, setDisplayName] = useState(profile.display_name || "");
  const [bio, setBio] = useState(profile.bio || "");
  const [country, setCountry] = useState(profile.country || "");
  const [website, setWebsite] = useState(profile.website || "");
  const [pronouns, setPronouns] = useState(profile.pronouns || "");
  const [accentColor, setAccentColor] = useState(profile.accent_color || "#ff8c00");
  const [usernameStyle, setUsernameStyle] = useState(profile.username_style || "none");
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const updated = await updateProfile(profile.user_id, {
        display_name: displayName,
        bio: bio,
        country: country,
        website: website,
        pronouns: pronouns,
        accent_color: accentColor,
        username_style: usernameStyle
      });
      setProfile(updated);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
      toast.success("Profile saved");
    } catch (err: any) {
      toast.error(err.message || "Failed to save profile");
    } finally {
      setIsSaving(false);
    }
  };

  const copyLink = () => {
    const url = `https://discordbio.pages.dev/${profile.username}`;
    navigator.clipboard.writeText(url);
    toast.success("Link copied to clipboard!");
  };

  const countries = [{ code: "", name: "Not specified" }, ...COUNTRIES];

  const isDiscordAvatar = profile.avatar_url?.includes('cdn.discordapp.com');

  return (
    <div className="space-y-10 max-w-2xl pb-24">
      {/* Avatar & URL Card */}
      <div className="p-8 bg-[#0d0b08] rounded-3xl border border-white/8 shadow-xl flex flex-col md:flex-row gap-8 items-center md:items-start relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col items-center gap-3">
          <div className="w-32 h-32 rounded-2xl bg-black/40 overflow-hidden flex items-center justify-center border-2 border-primary/30 shadow-lg shrink-0">
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
            ) : user?.user_metadata?.avatar_url ? (
              <img src={user.user_metadata.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <span className="text-5xl font-bold text-primary">{(profile.display_name || profile.username).charAt(0).toUpperCase()}</span>
            )}
          </div>
          {isDiscordAvatar && (
            <span className="text-[10px] uppercase font-bold text-[#5865F2] bg-[#5865F2]/10 px-2.5 py-1 rounded-md border border-[#5865F2]/20">Discord Avatar</span>
          )}
        </div>

        <div className="flex-1 w-full space-y-4 text-center md:text-left z-10">
          <div>
            <h3 className="text-xl font-bold text-white mb-1">Your Profile URL</h3>
            <p className="text-sm text-muted-foreground mb-4">Share this link to show off your profile.</p>
            
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="bg-black/60 px-4 py-3 rounded-xl font-mono text-sm text-primary/80 border border-white/5 break-all flex-1 select-all">
                discordbio.pages.dev/{profile.username}
              </div>
              <div className="flex gap-2 shrink-0">
                <button onClick={copyLink} className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-3 bg-white/5 hover:bg-white/10 rounded-xl transition-colors text-white text-sm font-medium">
                  <Copy className="w-4 h-4" /> <span className="sm:hidden">Copy</span>
                </button>
                <a href={`/${profile.username}`} target="_blank" rel="noopener noreferrer" className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-3 bg-white/5 hover:bg-white/10 rounded-xl transition-colors text-white text-sm font-medium">
                  <ExternalLink className="w-4 h-4" /> <span className="sm:hidden">Open</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-10">
        {/* Section: Identity */}
        <div className="space-y-6">
          <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest border-l-2 border-primary pl-3">Identity</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pl-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80">Display Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full bg-[#0d0b08] border border-white/8 rounded-xl px-4 py-3 text-white focus:border-primary/50 outline-none transition-colors"
                placeholder={profile.username}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80">Pronouns</label>
              <input
                type="text"
                value={pronouns}
                maxLength={20}
                onChange={(e) => setPronouns(e.target.value)}
                className="w-full bg-[#0d0b08] border border-white/8 rounded-xl px-4 py-3 text-white focus:border-primary/50 outline-none transition-colors"
                placeholder="he/him, she/her, they/them..."
              />
            </div>
          </div>
        </div>

        <div className="h-px bg-white/5 w-full" />

        {/* Section: Username style */}
        <div className="space-y-6">
          <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest border-l-2 border-primary pl-3">Username Style</h4>
          <div className="pl-4 flex flex-wrap gap-3">
            {[
              { id: "none", label: "Default" },
              { id: "rainbow", label: "🌈 Rainbow" },
              { id: "gradient", label: "🎨 Gradient" },
              { id: "glow", label: "✨ Glow" },
              { id: "typewriter", label: "⌨️ Typewriter" },
              { id: "wave", label: "〜 Wave" },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => setUsernameStyle(opt.id)}
                className={`px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${
                  usernameStyle === opt.id
                    ? "bg-primary/20 border-primary text-primary"
                    : "bg-[#0d0b08] border-white/8 text-white/70 hover:border-white/20"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="h-px bg-white/5 w-full" />

        {/* Section: About */}
        <div className="space-y-6">
          <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest border-l-2 border-primary pl-3">About</h4>
          <div className="pl-4 space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium text-white/80">Bio</label>
              <span className="text-xs text-muted-foreground">{bio.length}/150</span>
            </div>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={150}
              rows={4}
              className="w-full bg-[#0d0b08] border border-white/8 rounded-xl px-4 py-3 text-white focus:border-primary/50 outline-none transition-colors resize-none"
              placeholder="Tell the world about yourself..."
            />
          </div>
        </div>

        <div className="h-px bg-white/5 w-full" />

        {/* Section: Details */}
        <div className="space-y-6">
          <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest border-l-2 border-primary pl-3">Details</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pl-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80">Country</label>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full bg-[#0d0b08] border border-white/8 rounded-xl px-4 py-3 text-white focus:border-primary/50 outline-none transition-colors"
              >
                {countries.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80">Personal Website</label>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="w-full bg-[#0d0b08] border border-white/8 rounded-xl px-4 py-3 text-white focus:border-primary/50 outline-none transition-colors"
                placeholder="https://yourwebsite.com"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium text-white/80">Accent Color</label>
              <div className="flex items-center gap-4 bg-[#0d0b08] border border-white/8 rounded-xl p-3">
                <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-white/10">
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="absolute -inset-4 w-24 h-24 cursor-pointer border-0 bg-transparent p-0"
                  />
                </div>
                <div className="flex-1">
                  <div className="text-white font-mono text-sm">{accentColor}</div>
                  <div className="text-xs text-muted-foreground mt-1">Used for highlights in some templates</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={isSaving}
        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-6 py-4 rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-50 text-lg shadow-lg shadow-primary/20 mt-8"
      >
        {isSaving ? (
          <><Loader2 className="w-5 h-5 animate-spin" /> Saving...</>
        ) : saveSuccess ? (
          <><Check className="w-5 h-5" /> Saved!</>
        ) : (
          "Save Changes"
        )}
      </button>

      {/* Share Section at bottom */}
      <div className="mt-16 pt-8 border-t border-white/10 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/20 text-primary flex items-center justify-center">
            <QrCode className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Share your profile</h3>
            <p className="text-sm text-muted-foreground">Download your custom QR code.</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8 bg-[#0d0b08] border border-white/8 p-6 rounded-3xl">
          <div className="w-[180px] h-[180px] bg-white p-2 rounded-2xl shrink-0 shadow-lg">
            <img 
              src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=https://discordbio.pages.dev/${profile.username}&bgcolor=0e0a07&color=ff8c00`} 
              alt="QR Code"
              className="w-full h-full object-contain mix-blend-multiply" 
            />
          </div>
          <div className="flex-1 text-center sm:text-left space-y-5 py-2">
            <div className="font-mono text-sm text-primary/80 bg-black/50 px-4 py-3 rounded-xl border border-white/5 break-all inline-block sm:block">
              discordbio.pages.dev/{profile.username}
            </div>
            
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
              <button 
                onClick={() => window.open(`https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=https://discordbio.pages.dev/${profile.username}&bgcolor=0e0a07&color=ff8c00`, '_blank')} 
                className="bg-white text-black font-bold px-6 py-3 rounded-xl hover:bg-gray-200 transition-colors text-sm"
              >
                Download QR
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
