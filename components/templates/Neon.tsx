import { UsernameStyled } from "@/components/shared/username-styled";
import { motion } from "framer-motion";
import { FaDiscord, FaTwitter, FaInstagram, FaYoutube, FaTiktok, FaTwitch, FaGithub, FaSteam, FaSpotify, FaRedditAlien } from "react-icons/fa";

const SOCIAL_ICONS: Record<string, any> = {
  discord: FaDiscord, twitter: FaTwitter, instagram: FaInstagram, youtube: FaYoutube, tiktok: FaTiktok, twitch: FaTwitch, github: FaGithub, steam: FaSteam, spotify: FaSpotify, reddit: FaRedditAlien,
};

export function Neon({ profile, links, socialLinks }: any) {
  const accent = profile.accent_color || '#ff00ff';

  return (
    <div className="min-h-screen bg-[#050505] text-white py-16 px-4 font-sans flex flex-col items-center">
      <div className="w-full max-w-md">
        
        <div className="flex flex-col items-center text-center mb-12">
          <div className="w-32 h-32 rounded-full overflow-hidden mb-8 border-2 p-1" style={{ borderColor: accent, boxShadow: `0 0 20px ${accent}` }}>
            <div className="w-full h-full rounded-full overflow-hidden">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt="" className="w-full h-full object-cover filter contrast-125" />
              ) : (
                <div className="w-full h-full bg-[#111] flex items-center justify-center text-4xl font-bold" style={{ color: accent, textShadow: `0 0 10px ${accent}` }}>
                  {(profile.display_name || profile.username).charAt(0)}
                </div>
              )}
            </div>
          </div>
          
          <h1 className="text-4xl font-black uppercase mb-4 tracking-wider" style={{ color: '#fff', textShadow: `0 0 10px #fff, 0 0 20px #fff, 0 0 40px ${accent}, 0 0 80px ${accent}` }}>
            <UsernameStyled name={profile.display_name || profile.username} style={profile.username_style} />
          </h1>
          {profile.bio && <p className="text-gray-300 font-medium" style={{ textShadow: `0 0 5px ${accent}40` }}>{profile.bio}</p>}
        </div>

        <div className="space-y-6 mb-12">
          {links.map((link: any, i: number) => (
            <motion.a
              key={link.id} href={link.url} target="_blank" rel="noopener noreferrer"
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }}
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              className="block w-full bg-transparent border-2 text-white text-center font-bold py-4 px-6 rounded-xl uppercase tracking-widest transition-all"
              style={{ borderColor: accent, boxShadow: `0 0 10px ${accent}40, inset 0 0 10px ${accent}40` }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = `0 0 20px ${accent}, inset 0 0 20px ${accent}`;
                e.currentTarget.style.backgroundColor = `${accent}20`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = `0 0 10px ${accent}40, inset 0 0 10px ${accent}40`;
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              {link.title}
            </motion.a>
          ))}
        </div>

        {Object.keys(socialLinks || {}).length > 0 && (
          <div className="flex justify-center gap-6">
            {Object.entries(socialLinks).map(([platform, url]) => {
              const Icon = SOCIAL_ICONS[platform];
              if (!Icon || !url) return null;
              return (
                <a key={platform} href={url as string} target="_blank" rel="noopener noreferrer" className="text-white transition-all text-3xl" style={{ filter: `drop-shadow(0 0 8px ${accent})` }}>
                  <Icon />
                </a>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
