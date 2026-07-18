import { useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useGetPublicProfile, useRecordProfileView } from "@/lib/api";
import { motion } from "framer-motion";
import { Eye, Crown, Link as LinkIcon, Music } from "lucide-react";

// Template Components
import { Classic } from "@/components/templates/Classic";
import { Minimal } from "@/components/templates/Minimal";
import { Cyber } from "@/components/templates/Cyber";
import { Gaming } from "@/components/templates/Gaming";
import { Anime } from "@/components/templates/Anime";
import { Developer } from "@/components/templates/Developer";
import { Streamer } from "@/components/templates/Streamer";
import { Glass } from "@/components/templates/Glass";
import { Neon } from "@/components/templates/Neon";
import { Luxury } from "@/components/templates/Luxury";
import { Onyx } from "@/components/templates/Onyx";
import { countryLabel } from "@/lib/countries";
import { CursorTrail } from "@/components/effects/CursorTrail";
import { ProfileEffects } from "@/components/effects/ProfileEffects";
import { AmbientGlow } from "@/components/effects/AmbientGlow";
import { ClaimBanner } from "@/components/effects/ClaimBanner";

const TEMPLATES: Record<string, any> = {
  Classic, Minimal, Cyber, Gaming, Anime, Developer, Streamer, Glass, Neon, Luxury, Onyx
};

const PROFILE_BADGE_DEFS: Record<string, { icon: string; name: string; color: string }> = {
  venom_member:      { icon: '🦷', name: 'Venom Member',     color: '#ff8c00' },
  venom_booster:     { icon: '🚀', name: 'Server Booster',  color: '#f47fff' },
  early_adopter:    { icon: '⚡', name: 'Early Adopter',   color: '#fbbf24' },
  century_club:     { icon: '💯', name: 'Century Club',    color: '#f97316' },
  link_master:      { icon: '🔗', name: 'Link Master',     color: '#22c55e' },
  social_butterfly: { icon: '🦋', name: 'Social Butterfly', color: '#ec4899' },
};

function getBackgroundStyle(profile: any): React.CSSProperties {
  const type = profile.background_type;
  if (!type || type === 'solid') {
    return { backgroundColor: profile.background_value || '#0e0a07' };
  }
  if (type === 'gradient') {
    return { background: profile.background_value || '#0e0a07' };
  }
  if (type === 'image') {
    return {
      backgroundImage: `url(${profile.background_value})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundAttachment: 'fixed',
    };
  }
  if (type === 'animated') {
    return { background: profile.background_value || 'linear-gradient(135deg, #0e0a07, #1a0a00)' };
  }
  // video — background colour fallback; actual video is rendered as an element
  if (type === 'video') {
    return { backgroundColor: '#0e0a07' };
  }
  return { backgroundColor: '#0e0a07' };
}

export default function PublicProfile() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const username = params.username as string;

  const { data: profile, isLoading, isError } = useGetPublicProfile(username, {
    query: {
      retry: false,
      queryKey: ["public-profile", username],
    }
  });

  const { mutate: recordView } = useRecordProfileView();

  // Click-tracking via event delegation — fires whenever a visitor clicks a profile link
  useEffect(() => {
    if (!profile?.links?.length) return;
    const handler = (e: MouseEvent) => {
      const anchor = (e.target as Element).closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute("href") || "";
      const matched = profile.links.find((l: any) => l.url === href || (l.url && href.includes(l.url)));
      if (matched?.id) {
        // Fire-and-forget
        fetch(`/api/links/${matched.id}/click`, { method: "POST" }).catch(() => {});
      }
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, [profile?.links]);

  useEffect(() => {
    if (profile) {
      recordView({ username, data: { referrer: document.referrer || null } });
      document.title = profile.seo_title || `${profile.display_name || profile.username} — Venom`;
      const desc = document.querySelector('meta[name="description"]');
      if (desc) desc.setAttribute('content', profile.seo_description || profile.bio || `Check out ${profile.username}'s bio on Venom`);
      const ogImg = document.querySelector('meta[property="og:image"]');
      if (ogImg && profile.og_image) ogImg.setAttribute('content', profile.og_image);
    }
  }, [profile?.id, username, recordView]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div className="min-h-screen bg-[#0e0a07] flex flex-col items-center justify-center text-white px-4 text-center">
        <style>{`
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-20px); }
          }
          .float { animation: float 3s ease-in-out infinite; }
        `}</style>
        
        <div className="float text-9xl font-display font-black text-primary/30 mb-4 select-none">404</div>
        
        <div className="mb-6 flex items-center justify-center">
          <img src="/venom-logo.png" alt="Venom" className="w-16 h-16 object-contain drop-shadow-[0_0_12px_rgba(200,80,255,0.8)]" />
        </div>
        
        <h1 className="text-3xl font-display font-bold mb-2">This page doesn't exist</h1>
        <p className="text-muted-foreground mb-8 max-w-sm">
          <span className="text-primary font-mono">@{username}</span> hasn't been claimed yet. Want it?
        </p>
        
        <a
          href={`/?claim=${username}`}
          className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-8 py-4 rounded-full transition-all hover:scale-105 active:scale-95 shadow-lg shadow-primary/25"
        >
          Claim @{username}
        </a>
        
        <a href="/" className="mt-6 text-muted-foreground hover:text-white text-sm transition-colors">
          ← Back to Venom
        </a>
      </div>
    );
  }

  const TemplateComponent = TEMPLATES[profile.template] || Onyx;
  const isAnimated = profile.background_type === 'animated';

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const getMusicTitle = (url: string) => {
    try {
      const hostname = new URL(url).hostname;
      if (hostname.includes('youtube')) return 'YouTube Audio';
      if (hostname.includes('spotify')) return 'Spotify Audio';
      if (hostname.includes('soundcloud')) return 'SoundCloud Audio';
      return hostname;
    } catch {
      return 'Audio Track';
    }
  };

  return (
    <>
      {isAnimated && (
        <style>{`
          @keyframes gradientShift {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
          }
          .animate-gradient-shift {
            background-size: 400% 400%;
            animation: gradientShift 8s ease infinite;
          }
        `}</style>
      )}
      
      <div 
        className={`min-h-[100dvh] w-full relative overflow-hidden flex flex-col ${isAnimated ? 'animate-gradient-shift' : ''}`}
        style={{
          ...getBackgroundStyle(profile),
          cursor: profile.custom_cursor && profile.custom_cursor !== 'default' ? profile.custom_cursor : 'auto'
        }}
      >
        {/* Video background */}
        {profile.background_type === 'video' && profile.background_value && (
          <video
            src={profile.background_value}
            autoPlay muted loop playsInline
            className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none"
          />
        )}

        <div className="relative z-10 flex flex-col flex-1">
        <AmbientGlow accent={profile.accent_color || "#ff8c00"} />
        <ProfileEffects effect={(profile.profile_effect as any) || null} />
        {profile.is_pro && <CursorTrail effect={(profile.cursor_effect as any) || null} />}
        {!profile.is_pro && <ClaimBanner />}

        {/* Spotlight card */}
        {profile.spotlight?.enabled && profile.spotlight?.text && (
          <div className="w-full max-w-2xl mx-auto px-4 pt-6">
            <div
              className="flex items-center gap-3 px-5 py-4 rounded-2xl border font-semibold text-sm"
              style={{ backgroundColor: (profile.spotlight.color || '#ff8c00') + '18', borderColor: (profile.spotlight.color || '#ff8c00') + '60' }}
            >
              <span className="text-2xl leading-none">{profile.spotlight.emoji || '⚡'}</span>
              <p style={{ color: profile.spotlight.color || '#ff8c00' }}>{profile.spotlight.text}</p>
            </div>
          </div>
        )}

        <div className="flex-1 w-full pb-20">
          <TemplateComponent 
            profile={profile} 
            links={profile.links || []} 
            socialLinks={profile.social_links || {}} 
            badges={profile.badges || []}
          />

          {/* Projects section */}
          {Array.isArray(profile.projects) && profile.projects.length > 0 && (
            <div className="w-full max-w-2xl mx-auto px-4 mt-8 mb-4">
              <h3 className="text-sm font-bold text-white/60 uppercase tracking-widest mb-4">Projects</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {profile.projects.map((proj: any) => (
                  <a
                    key={proj.id}
                    href={proj.url || '#'}
                    target={proj.url ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    className="bg-black/40 border border-white/10 rounded-2xl overflow-hidden hover:border-primary/40 hover:scale-[1.02] transition-all group"
                  >
                    {proj.image && (
                      <img src={proj.image} alt={proj.title} className="w-full h-28 object-cover"
                        onError={e => { e.currentTarget.style.display = 'none'; }} />
                    )}
                    <div className="p-4">
                      <p className="font-bold text-white text-sm group-hover:text-primary transition-colors">{proj.title}</p>
                      {proj.description && <p className="text-muted-foreground text-xs mt-1 line-clamp-2">{proj.description}</p>}
                      {proj.tags && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {proj.tags.split(',').map((t: string) => t.trim()).filter(Boolean).map((tag: string) => (
                            <span key={tag} className="text-[10px] bg-white/5 border border-white/10 text-muted-foreground px-2 py-0.5 rounded-full">{tag}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}

          {profile.template !== 'Onyx' && profile.badges && profile.badges.length > 0 && (
            <div className="w-full max-w-3xl mx-auto px-4 mt-8 mb-12">
              <div className="flex flex-wrap justify-center gap-3 py-6 relative z-10">
                {profile.badges.map((badgeId: string) => {
                  const b = PROFILE_BADGE_DEFS[badgeId];
                  if (!b) return null;
                  return (
                    <div 
                      key={badgeId}
                      className="flex items-center gap-2.5 bg-[#0e0a07] border border-white/10 px-4 py-2.5 rounded-xl shadow-lg relative overflow-hidden group hover:scale-105 transition-transform cursor-default"
                      style={{ borderLeftColor: b.color, borderLeftWidth: '3px' }}
                      title={b.name}
                    >
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-[0.15] transition-opacity" style={{ backgroundColor: b.color }} />
                      <span className="text-xl leading-none">{b.icon}</span>
                      <span className="text-sm font-bold text-white whitespace-nowrap">{b.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Floating Profile Info Overlay (Desktop Only) */}
        <div className="hidden md:flex fixed bottom-24 right-6 z-40 bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl items-center gap-4 max-w-sm">
          <div className="w-10 h-10 rounded-full bg-primary/20 overflow-hidden flex items-center justify-center border border-white/10 flex-shrink-0">
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt={profile.username} className="w-full h-full object-cover" />
            ) : (
              <span className="text-sm font-bold text-primary">{(profile.display_name || profile.username).charAt(0).toUpperCase()}</span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h4 className="font-bold text-white truncate text-sm">{profile.display_name || profile.username}</h4>
              {profile.is_pro && (
                <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-[10px] font-bold text-black px-1.5 py-0.5 rounded flex items-center gap-0.5 shadow-[0_0_10px_rgba(234,179,8,0.3)]">
                  <Crown className="w-3 h-3" /> PRO
                </div>
              )}
            </div>
            <div className="flex items-center gap-3 text-[11px] text-white/60 mt-1">
              <div className="flex items-center gap-1"><Eye className="w-3 h-3" /> {formatNumber(profile.views_count || 0)} views</div>
              {profile.country && (
                <div className="flex items-center" title={countryLabel(profile.country)}>{countryLabel(profile.country).split(' ')[0]}</div>
              )}
            </div>
          </div>
        </div>

        {/* Floating Badges Overlay (Desktop Only) */}
        {profile.badges && profile.badges.length > 0 && (
          <div className="hidden md:flex fixed bottom-24 left-6 z-40 bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl items-center gap-3 max-w-sm">
            {profile.badges.slice(0, 4).map((badgeId: string) => {
              const b = PROFILE_BADGE_DEFS[badgeId];
              if (!b) return null;
              return (
                <div key={badgeId} className="flex items-center gap-1.5 bg-black/50 border border-white/10 px-3 py-1.5 rounded-lg text-xs font-bold text-white shadow-sm" style={{ borderBottomColor: b.color, borderBottomWidth: '2px' }} title={b.name}>
                  <span className="text-sm leading-none">{b.icon}</span> <span className="hidden lg:inline">{b.name}</span>
                </div>
              );
            })}
            {profile.badges.length > 4 && (
              <div className="text-xs text-muted-foreground font-bold px-2 whitespace-nowrap">+{profile.badges.length - 4} more</div>
            )}
          </div>
        )}

        {/* Music Player Bar */}
        {profile.music_url && (
          <div className="fixed bottom-0 left-0 right-0 z-50 backdrop-blur-md bg-black/70 border-t border-white/10 px-4 py-3 flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0 animate-[spin_4s_linear_infinite]">
              <Music className="w-4 h-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-xs font-semibold">Now playing</p>
              <p className="text-muted-foreground text-xs truncate">{profile.music_url}</p>
            </div>
            {/* For direct audio URLs */}
            {!profile.music_url.includes('spotify') && !profile.music_url.includes('youtube') && !profile.music_url.includes('youtu.be') && (
              <audio controls src={profile.music_url} className="h-8 w-40" />
            )}
            {/* For Spotify/YouTube just show a link */}
            {(profile.music_url.includes('spotify') || profile.music_url.includes('youtube') || profile.music_url.includes('youtu.be')) && (
              <a href={profile.music_url} target="_blank" rel="noopener noreferrer" className="text-primary text-xs font-semibold hover:underline shrink-0">
                Open ↗
              </a>
            )}
          </div>
        )}
        </div>{/* end z-10 wrapper */}
      </div>
    </>
  );
}
