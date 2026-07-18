import { useState } from "react";
import { updateProfile } from "@/lib/profiles";
import { toast } from "sonner";
import { Music2 } from "lucide-react";

export default function MusicTab({ profile, setProfile }: { profile: any, setProfile: (p: any) => void }) {
  const [musicUrl, setMusicUrl] = useState(profile.music_url || "");
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const updated = await updateProfile(profile.user_id, { music_url: musicUrl });
      setProfile(updated);
      toast.success("Music profile saved");
    } catch (err: any) {
      toast.error(err.message || "Failed to save music");
    } finally {
      setIsSaving(false);
    }
  };

  const isSpotify = musicUrl.includes("spotify.com");
  const isYouTube = musicUrl.includes("youtube.com") || musicUrl.includes("youtu.be");

  return (
    <div className="space-y-8 max-w-2xl pb-24">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-12 h-12 rounded-xl bg-primary/20 text-primary flex items-center justify-center">
          <Music2 className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Profile Music</h2>
          <p className="text-sm text-muted-foreground">Add a music track to play on your profile. Supports YouTube, Spotify, or direct audio URLs.</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Music URL</label>
          <input
            type="url"
            value={musicUrl}
            onChange={(e) => setMusicUrl(e.target.value)}
            className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-primary/50 outline-none transition-colors"
            placeholder="https://open.spotify.com/track/... or YouTube link"
          />
        </div>

        <div className="bg-black/40 border border-white/5 rounded-xl p-4 font-mono text-xs text-muted-foreground space-y-2">
          <p className="text-white/60 mb-2 font-sans font-semibold">Examples:</p>
          <p><span className="text-primary/80">Spotify:</span> https://open.spotify.com/track/...</p>
          <p><span className="text-primary/80">YouTube:</span> https://www.youtube.com/watch?v=...</p>
          <p><span className="text-primary/80">Direct MP3:</span> https://example.com/song.mp3</p>
        </div>

        {musicUrl && (
          <div className="p-4 border border-white/10 rounded-xl bg-black/20 mt-4">
            <h4 className="text-sm font-semibold text-white mb-2">Preview</h4>
            {isYouTube ? (
              <p className="text-sm text-primary">YouTube track will embed on profile</p>
            ) : isSpotify ? (
              <p className="text-sm text-primary">Spotify track will embed on profile</p>
            ) : (
              <audio controls src={musicUrl} className="w-full h-10 outline-none" />
            )}
          </div>
        )}

        <button
          onClick={handleSave}
          disabled={isSaving}
          className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-6 py-3 rounded-xl transition-colors disabled:opacity-50 mt-4"
        >
          {isSaving ? "Saving..." : "Save Music"}
        </button>
      </div>
    </div>
  );
}
