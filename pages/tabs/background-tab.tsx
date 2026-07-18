import { useState, useRef } from "react";
import { updateProfile } from "@/lib/profiles";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { Image as ImageIcon, Upload, Video, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const BG_TYPES = [
  { id: 'solid',    label: 'Solid Color' },
  { id: 'gradient', label: 'Gradient' },
  { id: 'image',    label: 'Image' },
  { id: 'video',    label: 'Video' },
];

const PRESET_COLORS = ['#0e0a07','#111111','#1a1a2e','#0d1117','#120000','#001a00','#00001a','#1a0030'];
const PRESET_GRADIENTS = [
  'linear-gradient(to bottom right, #ff8c00, #e52e71)',
  'linear-gradient(to bottom right, #00c6ff, #0072ff)',
  'linear-gradient(to right, #4facfe, #00f2fe)',
  'linear-gradient(to right, #43e97b, #38f9d7)',
  'linear-gradient(to bottom right, #13547a, #80d0c7)',
  'linear-gradient(to bottom right, #7928ca, #ff0080)',
];

async function uploadToStorage(file: File, userId: string): Promise<string> {
  const ext = file.name.split('.').pop();
  const path = `${userId}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from('backgrounds').upload(path, file, { upsert: true });
  if (error) throw error;
  const { data } = supabase.storage.from('backgrounds').getPublicUrl(path);
  return data.publicUrl;
}

export default function BackgroundTab({ profile, setProfile }: { profile: any; setProfile: (p: any) => void }) {
  const [bgType, setBgType]   = useState(profile.background_type  || 'solid');
  const [bgValue, setBgValue] = useState(profile.background_value || '#0e0a07');
  const [isSaving, setIsSaving]     = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (file: File, type: 'image' | 'video') => {
    setIsUploading(true);
    try {
      const url = await uploadToStorage(file, profile.user_id);
      setBgValue(url);
      toast.success(`${type === 'video' ? 'Video' : 'Image'} uploaded!`);
    } catch (err: any) {
      // bucket may not exist yet — tell user
      toast.error(
        err?.message?.includes('bucket') || err?.message?.includes('not found')
          ? 'Storage bucket not set up yet. Paste a URL instead, or run the storage migration in Supabase.'
          : 'Upload failed: ' + (err?.message || 'Unknown error')
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const updated = await updateProfile(profile.user_id, {
        background_type:  bgType,
        background_value: bgValue,
      });
      setProfile(updated);
      toast.success('Background saved!');
    } catch {
      toast.error('Failed to save background');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-2xl">
      {/* Type selector */}
      <div className="flex gap-2 p-1 bg-black/40 rounded-xl border border-white/5 w-fit flex-wrap">
        {BG_TYPES.map(type => (
          <button
            key={type.id}
            onClick={() => { setBgType(type.id); setBgValue(''); }}
            className={cn(
              'px-4 py-2 rounded-lg text-sm font-bold transition-colors',
              bgType === type.id ? 'bg-white/10 text-white' : 'text-muted-foreground hover:text-white'
            )}
          >
            {type.label}
          </button>
        ))}
      </div>

      <div className="p-6 bg-black/20 border border-white/5 rounded-2xl space-y-4">

        {/* Solid */}
        {bgType === 'solid' && (
          <>
            <label className="text-sm font-semibold text-muted-foreground block">Pick a color</label>
            <div className="flex flex-wrap gap-3 mb-2">
              {PRESET_COLORS.map(c => (
                <button key={c} onClick={() => setBgValue(c)}
                  className={cn('w-10 h-10 rounded-full border-2 transition-transform',
                    bgValue === c ? 'border-primary scale-110' : 'border-white/10 hover:scale-105')}
                  style={{ backgroundColor: c }} />
              ))}
            </div>
            <div className="flex gap-4 items-center">
              <input type="color" value={bgValue || '#0e0a07'} onChange={e => setBgValue(e.target.value)}
                className="w-12 h-12 p-1 bg-black/40 rounded border border-white/10 cursor-pointer" />
              <input type="text" value={bgValue} onChange={e => setBgValue(e.target.value)}
                className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-primary/50" />
            </div>
          </>
        )}

        {/* Gradient */}
        {bgType === 'gradient' && (
          <>
            <label className="text-sm font-semibold text-muted-foreground block">Gradient presets</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {PRESET_GRADIENTS.map((g, i) => (
                <button key={i} onClick={() => setBgValue(g)}
                  className={cn('h-24 rounded-xl border-2 transition-transform',
                    bgValue === g ? 'border-primary scale-105 shadow-lg shadow-primary/20' : 'border-white/10 hover:scale-105')}
                  style={{ background: g }} />
              ))}
            </div>
            <div className="pt-4 border-t border-white/10">
              <label className="text-sm font-semibold text-muted-foreground block mb-2">Custom CSS gradient:</label>
              <input type="text" value={bgValue} onChange={e => setBgValue(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-primary/50 font-mono text-sm"
                placeholder="linear-gradient(...)" />
            </div>
          </>
        )}

        {/* Image */}
        {bgType === 'image' && (
          <>
            <label className="text-sm font-semibold text-muted-foreground block">Background Image</label>

            {/* Upload button */}
            <input ref={imageInputRef} type="file" accept="image/*" className="hidden"
              onChange={e => { const f = e.target.files?.[0]; if (f) handleUpload(f, 'image'); }} />
            <button
              onClick={() => imageInputRef.current?.click()}
              disabled={isUploading}
              className="flex items-center gap-2 bg-primary/10 hover:bg-primary/20 border border-primary/30 text-primary font-bold px-5 py-2.5 rounded-xl transition-colors disabled:opacity-50"
            >
              {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              {isUploading ? 'Uploading...' : 'Upload Image'}
            </button>

            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-xs text-muted-foreground">or paste a URL</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            <div className="flex gap-4">
              <div className="w-24 h-24 rounded-xl border border-white/10 bg-black/40 overflow-hidden flex items-center justify-center shrink-0">
                {bgValue?.startsWith('http') ? (
                  <img src={bgValue} alt="Preview" className="w-full h-full object-cover"
                    onError={e => { e.currentTarget.style.display = 'none'; }} />
                ) : (
                  <ImageIcon className="w-8 h-8 text-muted-foreground" />
                )}
              </div>
              <input type="url" value={bgValue} onChange={e => setBgValue(e.target.value)}
                className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-primary/50 self-start"
                placeholder="https://..." />
            </div>
          </>
        )}

        {/* Video */}
        {bgType === 'video' && (
          <>
            <label className="text-sm font-semibold text-muted-foreground block">Background Video</label>
            <p className="text-xs text-muted-foreground">Use an .mp4 URL or upload a video. It plays silently, looped, behind your profile.</p>

            {/* Upload button */}
            <input ref={videoInputRef} type="file" accept="video/mp4,video/webm,video/*" className="hidden"
              onChange={e => { const f = e.target.files?.[0]; if (f) handleUpload(f, 'video'); }} />
            <button
              onClick={() => videoInputRef.current?.click()}
              disabled={isUploading}
              className="flex items-center gap-2 bg-primary/10 hover:bg-primary/20 border border-primary/30 text-primary font-bold px-5 py-2.5 rounded-xl transition-colors disabled:opacity-50"
            >
              {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Video className="w-4 h-4" />}
              {isUploading ? 'Uploading...' : 'Upload Video'}
            </button>

            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-xs text-muted-foreground">or paste an .mp4 URL</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            <input type="url" value={bgValue} onChange={e => setBgValue(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-primary/50"
              placeholder="https://example.com/video.mp4" />

            {bgValue?.startsWith('http') && (
              <video src={bgValue} className="w-full rounded-xl max-h-40 object-cover border border-white/10" muted playsInline autoPlay loop />
            )}
          </>
        )}
      </div>

      <button
        onClick={handleSave}
        disabled={isSaving || isUploading}
        className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-6 py-3 rounded-xl flex items-center gap-2 transition-colors disabled:opacity-50"
      >
        {isSaving ? 'Saving...' : 'Save Background'}
      </button>
    </div>
  );
}
