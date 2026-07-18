import { useState } from "react";
import { Code, Copy, Check, Crown, ExternalLink, Eye, EyeOff, User } from "lucide-react";
import { toast } from "sonner";

export default function EmbedTab({ profile }: { profile: any }) {
  const [copied, setCopied] = useState<string | null>(null);
  const [previewLoaded, setPreviewLoaded] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);

  if (!profile.is_pro) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center max-w-md mx-auto">
        <div className="w-20 h-20 bg-yellow-500/10 border border-yellow-500/20 rounded-3xl flex items-center justify-center mb-6">
          <Crown className="w-10 h-10 text-yellow-500" />
        </div>
        <h2 className="text-2xl font-display font-bold text-white mb-3">Pro Feature</h2>
        <p className="text-muted-foreground mb-6">Upgrade to Pro to get an embeddable card you can paste anywhere — your website, blog, portfolio, or README.</p>
        <a
          href="https://whop.com/checkout/plan_6XzkxE9KevuWu/"
          target="_blank"
          rel="noopener noreferrer"
          className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-8 py-3 rounded-full transition-all hover:scale-105"
        >
          Upgrade to Pro →
        </a>
      </div>
    );
  }

  const origin = typeof window !== "undefined" ? window.location.origin : "https://discordbio.pages.dev";
  const profileUrl = `${origin}/${profile.username}`;

  const iframeCode = `<iframe
  src="${profileUrl}"
  width="400"
  height="600"
  style="border:none;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.4);"
  title="${profile.display_name || profile.username} — Venom Profile"
  loading="lazy"
></iframe>`;

  const htmlLinkCard = `<a href="${profileUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:10px;background:#0e0a07;border:1px solid rgba(255,255,255,0.1);border-radius:12px;padding:10px 16px;text-decoration:none;font-family:sans-serif;">
  <img src="${origin}/venom-logo.png" width="24" height="24" alt="Venom" style="border-radius:6px;" />
  <span style="color:#fff;font-weight:700;font-size:14px;">@${profile.username} on Venom</span>
</a>`;

  const markdownBadge = `[![${profile.display_name || profile.username} on Venom](https://api.qrserver.com/v1/create-qr-code/?size=80x80&color=ff8c00&bgcolor=0e0a07&margin=4&data=${encodeURIComponent(profileUrl)})](${profileUrl})`;

  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(key);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(null), 2000);
    });
  };

  const snippets = [
    {
      key: "iframe",
      label: "iframe Embed",
      desc: "Embed your full profile on any website",
      code: iframeCode,
    },
    {
      key: "html-card",
      label: "HTML Link Card",
      desc: "A compact clickable badge for HTML pages",
      code: htmlLinkCard,
    },
    {
      key: "markdown",
      label: "Markdown QR Badge",
      desc: "For GitHub READMEs or Markdown pages",
      code: markdownBadge,
    },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-24">
      <div>
        <h2 className="text-2xl font-display font-bold text-white mb-2 flex items-center gap-3">
          <Code className="w-6 h-6 text-primary" /> Embed Widget
        </h2>
        <p className="text-muted-foreground text-sm">Copy one of these snippets and paste it anywhere — your website, portfolio, GitHub README, or blog.</p>
      </div>

      {/* Profile Preview — lazy loaded to prevent glitch */}
      <div className="bg-[#0d0b08] border border-white/8 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Profile Preview</h3>
          <div className="flex items-center gap-3">
            {previewLoaded && (
              <button
                onClick={() => { setPreviewLoaded(false); setIframeKey(k => k + 1); }}
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-white font-semibold transition-colors"
              >
                <EyeOff className="w-3 h-3" /> Hide
              </button>
            )}
            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 font-semibold"
            >
              Open <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {!previewLoaded ? (
          /* Static placeholder — avoids iframe flicker & SPA reload on tab switch */
          <div className="overflow-hidden rounded-xl border border-white/10 bg-black/40">
            <div className="flex flex-col items-center justify-center py-16 gap-5 text-center px-8">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt={profile.username} className="w-20 h-20 rounded-full object-cover border-2 border-primary/30 shadow-lg" />
              ) : (
                <div className="w-20 h-20 rounded-full bg-primary/10 border-2 border-primary/30 flex items-center justify-center">
                  <User className="w-10 h-10 text-primary/60" />
                </div>
              )}
              <div>
                <div className="text-white font-bold text-lg mb-1">{profile.display_name || profile.username}</div>
                <div className="text-primary/80 text-sm font-mono">@{profile.username}</div>
                {profile.bio && <p className="text-muted-foreground text-sm mt-2 max-w-xs">{profile.bio}</p>}
              </div>
              <button
                onClick={() => setPreviewLoaded(true)}
                className="flex items-center gap-2 px-6 py-2.5 bg-primary/10 hover:bg-primary/20 border border-primary/30 text-primary font-bold text-sm rounded-xl transition-colors"
              >
                <Eye className="w-4 h-4" /> Load Live Preview
              </button>
              <p className="text-xs text-muted-foreground -mt-2">Loads your full profile in an iframe</p>
            </div>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-white/10 bg-black/40">
            <iframe
              key={iframeKey}
              src={profileUrl}
              width="100%"
              height="480"
              style={{ border: "none", display: "block" }}
              title="Profile preview"
            />
          </div>
        )}
      </div>

      {/* Code snippets */}
      <div className="space-y-4">
        {snippets.map(s => (
          <div key={s.key} className="bg-[#0d0b08] border border-white/8 rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
              <div>
                <h3 className="font-bold text-white text-sm">{s.label}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">{s.desc}</p>
              </div>
              <button
                onClick={() => copy(s.code, s.key)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary font-bold text-xs transition-colors border border-primary/30"
              >
                {copied === s.key ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied === s.key ? "Copied!" : "Copy"}
              </button>
            </div>
            <pre className="px-5 py-4 text-xs text-muted-foreground overflow-x-auto leading-relaxed whitespace-pre-wrap break-all font-mono">
              {s.code}
            </pre>
          </div>
        ))}
      </div>

      <div className="bg-black/30 border border-white/5 rounded-2xl p-6">
        <h3 className="text-sm font-bold text-white mb-3 uppercase tracking-wider">Where to use it</h3>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li className="flex items-start gap-2"><span className="text-primary shrink-0">→</span> Personal website or portfolio — paste the iframe to show your full profile</li>
          <li className="flex items-start gap-2"><span className="text-primary shrink-0">→</span> GitHub README — use the Markdown QR badge to link to your profile</li>
          <li className="flex items-start gap-2"><span className="text-primary shrink-0">→</span> Blog posts or newsletters — use the HTML card as a footer signature</li>
          <li className="flex items-start gap-2"><span className="text-primary shrink-0">→</span> Discord server description — paste your profile URL</li>
        </ul>
      </div>
    </div>
  );
}
