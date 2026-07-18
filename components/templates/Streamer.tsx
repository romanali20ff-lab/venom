import { UsernameStyled } from "@/components/shared/username-styled";
import { motion } from "framer-motion";
import { FaDiscord, FaTwitter, FaInstagram, FaYoutube, FaTiktok, FaTwitch, FaGithub, FaSteam, FaSpotify, FaRedditAlien } from "react-icons/fa";

const SOCIAL_ICONS: Record<string, any> = {
  discord: FaDiscord, twitter: FaTwitter, instagram: FaInstagram, youtube: FaYoutube, tiktok: FaTiktok, twitch: FaTwitch, github: FaGithub, steam: FaSteam, spotify: FaSpotify, reddit: FaRedditAlien,
};

export function Streamer({ profile, links, socialLinks }: any) {
  const accent = profile.accent_color || '#ef4444'; // Red default

  return (
    <div className="min-h-screen bg-[#0f0f11] text-white py-16 px-4 font-sans relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-0 left-0 w-full h-96 opacity-10 blur-[100px] pointer-events-none" style={{ backgroundColor: accent }} />
      
      <div className="max-w-lg mx-auto relative z-10">
        <div className="bg-[#18181b] border border-white/5 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          
          <div className="absolute top-0 left-0 w-full h-2" style={{ backgroundColor: accent }} />
          
          <div className="flex flex-col items-center text-center mb-8">
            <div className="relative mb-6">
              <div className="w-32 h-32 rounded-full overflow-hidden border-4 p-1" style={{ borderColor: accent }}>
                <div className="w-full h-full rounded-full overflow-hidden">
                  {profile.avatar_url ? (
                    <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-[#27272a] flex items-center justify-center text-4xl font-bold">
                      {(profile.display_name || profile.username).charAt(0)}
                    </div>
                  )}
                </div>
              </div>
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1 shadow-[0_0_10px_rgba(220,38,38,0.5)] border-2 border-[#18181b]">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse" /> LIVE
              </div>
            </div>
            
            <h1 className="text-3xl font-black mb-2 uppercase tracking-wide">
              <UsernameStyled name={profile.display_name || profile.username} style={profile.username_style} />
            </h1>
            
            <div className="bg-black/40 px-4 py-1.5 rounded-full inline-flex items-center gap-2 border border-white/10 mb-4">
               <span className="text-gray-400 text-sm font-semibold">VIEWS</span>
               <span className="text-white font-bold">{(profile.views_count || 0).toLocaleString()}</span>
            </div>

            {profile.bio && <p className="text-gray-400">{profile.bio}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 mb-8">
            {links.map((link: any, i: number) => (
              <motion.a
                key={link.id} href={link.url} target="_blank" rel="noopener noreferrer"
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.1)' }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center justify-center w-full bg-[#27272a] border border-white/5 text-white font-bold py-4 px-6 rounded-xl transition-all"
              >
                {link.title}
              </motion.a>
            ))}
          </div>

          {Object.keys(socialLinks || {}).length > 0 && (
            <div className="flex flex-wrap justify-center gap-4 pt-6 border-t border-white/5">
              {Object.entries(socialLinks).map(([platform, url]) => {
                const Icon = SOCIAL_ICONS[platform];
                if (!Icon || !url) return null;
                return (
                  <a key={platform} href={url as string} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors text-2xl hover:scale-110 transform">
                    <Icon />
                  </a>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
