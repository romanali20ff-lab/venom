import { UsernameStyled } from "@/components/shared/username-styled";
import { motion } from "framer-motion";
import { Eye, MapPin, ChevronDown } from "lucide-react";
import { FaDiscord, FaTwitter, FaInstagram, FaYoutube, FaTiktok, FaTwitch, FaGithub, FaSteam, FaSpotify, FaRedditAlien, FaLinkedin, FaSnapchat, FaPinterest, FaTelegram, FaPatreon } from "react-icons/fa";
import { countryLabel } from "@/lib/countries";

const SOCIAL_ICONS: Record<string, any> = {
  discord: FaDiscord, twitter: FaTwitter, instagram: FaInstagram, youtube: FaYoutube, tiktok: FaTiktok,
  twitch: FaTwitch, github: FaGithub, steam: FaSteam, spotify: FaSpotify, reddit: FaRedditAlien,
  linkedin: FaLinkedin, snapchat: FaSnapchat, pinterest: FaPinterest, telegram: FaTelegram, patreon: FaPatreon,
};

const BADGE_ICONS: Record<string, string> = {
  venom_member: "🦷", venom_booster: "🚀", early_adopter: "⚡",
  century_club: "💯", link_master: "🔗", social_butterfly: "🦋",
};

function formatViews(n: number) {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
  if (n >= 1000) return (n / 1000).toFixed(1) + "K";
  return String(n);
}

export function Onyx({ profile, links, socialLinks, badges }: any) {
  const accent = profile.accent_color || "#ff8c00";
  const badgeList: string[] = badges || profile.badges || [];

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center relative overflow-hidden font-sans">
      {/* Ambient glow behind avatar */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full pointer-events-none opacity-20 blur-[100px]"
        style={{ background: accent }}
      />

      <div className="w-full max-w-lg px-6 pt-20 pb-16 flex flex-col items-center text-center relative z-10">
        {/* Avatar */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="w-32 h-32 rounded-full overflow-hidden mb-6 border-2 shadow-[0_0_30px_rgba(0,0,0,0.6)]"
          style={{ borderColor: accent, boxShadow: `0 0 24px ${accent}66` }}
        >
          {profile.avatar_url ? (
            <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-[#111] flex items-center justify-center text-4xl font-display font-bold" style={{ color: accent }}>
              {(profile.display_name || profile.username).charAt(0).toUpperCase()}
            </div>
          )}
        </motion.div>

        {/* Name */}
        <motion.h1
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-3xl font-display font-bold text-white mb-3"
          style={{ textShadow: `0 0 20px ${accent}55` }}
        >
          <UsernameStyled name={profile.display_name || profile.username} style={profile.username_style} />
        </motion.h1>

        {/* Badges row */}
        {badgeList.length > 0 && (
          <div className="flex items-center gap-1.5 bg-white/5 border border-white/10 rounded-full px-4 py-2 mb-4 backdrop-blur-sm">
            {badgeList.map((id) => (
              <span key={id} className="text-lg leading-none" title={id}>
                {BADGE_ICONS[id] || "⭐"}
              </span>
            ))}
          </div>
        )}

        {/* Bio */}
        {profile.bio && (
          <p className="text-white/60 text-sm max-w-sm mb-6 whitespace-pre-line leading-relaxed">
            {profile.bio}
          </p>
        )}

        {/* Social icons */}
        {Object.keys(socialLinks || {}).length > 0 && (
          <div className="flex flex-wrap justify-center gap-5 mb-10">
            {Object.entries(socialLinks).map(([platform, url]) => {
              const Icon = SOCIAL_ICONS[platform];
              if (!Icon || !url) return null;
              return (
                <a
                  key={platform}
                  href={url as string}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/80 hover:text-white text-2xl transition-all hover:scale-110"
                  style={{ filter: `drop-shadow(0 0 6px ${accent}aa)` }}
                >
                  <Icon />
                </a>
              );
            })}
          </div>
        )}

        {/* Links */}
        {links && links.length > 0 && (
          <div className="w-full space-y-3">
            {links.map((link: any, i: number) => (
              <motion.a
                key={link.id || i}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.06 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="block w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold py-3.5 px-6 rounded-2xl transition-all backdrop-blur-sm"
                style={{ boxShadow: `0 0 0px ${accent}` }}
                onMouseEnter={(e) => (e.currentTarget.style.boxShadow = `0 0 18px ${accent}40`)}
                onMouseLeave={(e) => (e.currentTarget.style.boxShadow = `0 0 0px ${accent}`)}
              >
                {link.title}
              </motion.a>
            ))}
          </div>
        )}

        {/* Scroll hint */}
        <motion.div
          className="flex flex-col items-center gap-1 mt-16 text-white/30 text-xs font-medium"
          animate={{ y: [0, 6, 0] }}
          transition={{ repeat: Infinity, duration: 1.8 }}
        >
          Scroll for more
          <ChevronDown className="w-4 h-4" />
        </motion.div>
      </div>

      {/* Bottom-left stats */}
      <div className="fixed bottom-5 left-5 flex items-center gap-4 text-white/50 text-xs font-medium z-20">
        <div className="flex items-center gap-1.5">
          <Eye className="w-3.5 h-3.5" /> {formatViews(profile.views_count || 0)}
        </div>
        {profile.country && (
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" /> {countryLabel(profile.country)}
          </div>
        )}
      </div>
    </div>
  );
}
