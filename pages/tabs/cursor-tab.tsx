import { useRef, useState } from "react";
import { updateProfile } from "@/lib/profiles";
import { toast } from "sonner";
import { Lock, Upload, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CursorEffectType } from "@/components/effects/CursorTrail";

const CURSORS = [
  { id: 'default', name: 'Default', url: '' },
  { id: 'crosshair', name: 'Crosshair', url: 'crosshair' },
  { id: 'dot', name: 'Dot', url: 'url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'16\' height=\'16\'><circle cx=\'8\' cy=\'8\' r=\'4\' fill=\'white\' stroke=\'black\' stroke-width=\'2\'/></svg>") 8 8, auto' },
  { id: 'sparkle', name: 'Sparkle', url: 'url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'24\' height=\'24\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23ff8c00\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'><path d=\'m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z\'/></svg>") 12 12, auto' },
  { id: 'sword', name: 'Sword', url: 'url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'24\' height=\'24\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'white\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'><path d=\'M14.5 17.5L3 6V3h3l11.5 11.5\'/><path d=\'M13 19l6-6\'/><path d=\'M16 16l4 4\'/><path d=\'M19 21l2-2\'/></svg>") 0 0, auto' },
];

const ANIMATED_CURSORS: { id: CursorEffectType | 'none'; name: string; desc: string }[] = [
  { id: 'none', name: 'Off', desc: 'No trail effect' },
  { id: 'sparkle', name: 'Sparkle Trail', desc: 'Glittering particles follow your cursor' },
  { id: 'fire', name: 'Fire Trail', desc: 'A trail of flickering embers' },
  { id: 'glow', name: 'Glow Orb', desc: 'Soft neon glow trail' },
  { id: 'bubbles', name: 'Bubbles', desc: 'Floating bubbles drift upward' },
];

// Resize an uploaded image down to a small cursor-friendly PNG data URL
function fileToCursorDataUrl(file: File, maxSize = 32): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image"));
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = maxSize;
        canvas.height = maxSize;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas unsupported"));
        ctx.clearRect(0, 0, maxSize, maxSize);
        ctx.drawImage(img, 0, 0, maxSize, maxSize);
        resolve(canvas.toDataURL("image/png"));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export default function CursorTab({ profile, setProfile }: { profile: any, setProfile: (p: any) => void }) {
  const [activeCursor, setActiveCursor] = useState(profile.custom_cursor || 'default');
  const [activeAnimated, setActiveAnimated] = useState<string>(profile.cursor_effect || 'none');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isPro = profile.is_pro;

  const handleSelect = async (cursorId: string) => {
    setActiveCursor(cursorId);
    try {
      const updated = await updateProfile(profile.user_id, { custom_cursor: cursorId });
      setProfile(updated);
      toast.success("Cursor updated!");
    } catch (err) {
      toast.error("Failed to update cursor");
    }
  };

  const handleAnimatedSelect = async (id: string) => {
    if (!isPro) {
      toast.error("Animated cursors are a Pro feature.");
      return;
    }
    setActiveAnimated(id);
    try {
      const updated = await updateProfile(profile.user_id, { cursor_effect: id === 'none' ? null : id });
      setProfile(updated);
      toast.success("Animated cursor updated!");
    } catch (err) {
      toast.error("Failed to update animated cursor");
    }
  };

  const handleUploadClick = () => {
    if (!isPro) {
      toast.error("Custom cursor uploads are a Pro feature.");
      return;
    }
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be under 2MB");
      return;
    }
    setIsUploading(true);
    try {
      const dataUrl = await fileToCursorDataUrl(file, 32);
      const cursorValue = `url("${dataUrl}") 0 0, auto`;
      const updated = await updateProfile(profile.user_id, { custom_cursor: cursorValue });
      setProfile(updated);
      setActiveCursor(cursorValue);
      toast.success("Custom cursor uploaded!");
    } catch (err) {
      toast.error("Failed to upload cursor image");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Free static cursor styles */}
      <div className="space-y-4">
        <p className="text-muted-foreground">Select a cursor for visitors to see when they hover over your profile. Free for everyone.</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {CURSORS.map((cursor) => (
            <div
              key={cursor.id}
              onClick={() => handleSelect(cursor.id)}
              className={cn(
                "p-6 rounded-2xl border-2 flex flex-col items-center justify-center gap-4 cursor-pointer transition-all",
                activeCursor === cursor.id
                  ? "border-primary bg-primary/5"
                  : "border-white/5 bg-white/5 hover:border-white/20"
              )}
              style={{ cursor: cursor.url || cursor.id }}
            >
              <div className="w-12 h-12 bg-black/40 rounded-full flex items-center justify-center border border-white/10 pointer-events-none">
                <span className="text-lg">🖱️</span>
              </div>
              <span className="text-sm font-bold text-white">{cursor.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Pro: Custom cursor upload */}
      <div className="space-y-4 pt-6 border-t border-white/5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              Custom Cursor Upload
              {!isPro && <span className="text-[9px] uppercase font-bold bg-gradient-to-r from-amber-400 to-amber-600 text-black px-1.5 py-0.5 rounded">Pro</span>}
            </h3>
            <p className="text-muted-foreground text-sm">Upload your own image to use as your cursor.</p>
          </div>
        </div>
        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
        <button
          onClick={handleUploadClick}
          disabled={isUploading}
          className={cn(
            "w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-4 rounded-2xl border-2 border-dashed transition-all text-sm font-bold",
            isPro ? "border-white/15 hover:border-primary/60 text-white bg-white/5" : "border-white/10 text-muted-foreground bg-white/5 cursor-not-allowed"
          )}
        >
          {!isPro ? <Lock className="w-4 h-4" /> : <Upload className="w-4 h-4" />}
          {isUploading ? "Uploading..." : isPro ? "Click to upload a cursor image" : "Upgrade to Pro to upload"}
        </button>
      </div>

      {/* Pro: Animated cursor trail */}
      <div className="space-y-4 pt-6 border-t border-white/5">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" /> Animated Cursor
            {!isPro && <span className="text-[9px] uppercase font-bold bg-gradient-to-r from-amber-400 to-amber-600 text-black px-1.5 py-0.5 rounded">Pro</span>}
          </h3>
          <p className="text-muted-foreground text-sm">Add a particle trail that follows visitors' cursors across your page.</p>
        </div>

        {!isPro ? (
          <div className="flex flex-col items-center justify-center text-center py-10 border-2 border-dashed border-white/10 rounded-2xl">
            <div className="w-14 h-14 bg-gradient-to-br from-amber-400 to-amber-600 text-black rounded-2xl flex items-center justify-center mb-4 shadow-xl shadow-amber-500/20">
              <Lock className="w-7 h-7" />
            </div>
            <p className="text-muted-foreground mb-4 max-w-xs">Upgrade to Venom Pro to unlock animated cursor trails.</p>
            <button className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-6 py-2.5 rounded-xl transition-all">
              Upgrade to Pro
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {ANIMATED_CURSORS.map((a) => (
              <div
                key={a.id}
                onClick={() => handleAnimatedSelect(a.id)}
                className={cn(
                  "p-5 rounded-2xl border-2 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all text-center",
                  activeAnimated === a.id
                    ? "border-primary bg-primary/5"
                    : "border-white/5 bg-white/5 hover:border-white/20"
                )}
              >
                <span className="text-sm font-bold text-white">{a.name}</span>
                <span className="text-xs text-muted-foreground">{a.desc}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
