import { UsernameStyled } from "@/components/shared/username-styled";
import { motion } from "framer-motion";
import { FaDiscord, FaTwitter, FaInstagram, FaYoutube, FaTiktok, FaTwitch, FaGithub, FaSteam, FaSpotify, FaRedditAlien } from "react-icons/fa";

const SOCIAL_ICONS: Record<string, any> = {
  discord: FaDiscord, twitter: FaTwitter, instagram: FaInstagram, youtube: FaYoutube, tiktok: FaTiktok, twitch: FaTwitch, github: FaGithub, steam: FaSteam, spotify: FaSpotify, reddit: FaRedditAlien,
};

export function Gaming({ profile, links, socialLinks }: any) {
  const accent = profile.accent_color || '#8b5cf6'; // default purple

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white py-12 px-4 relative">
      <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, #333 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
      
      <div className="max-w-md mx-auto relative z-10">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          className="bg-[#111] p-1 rounded-3xl"
          style={{ background: `linear-gradient(45deg, #ff0000, #00ff00, #0000ff)`, backgroundSize: '400% 400%', animation: 'rgb 15s ease infinite' }}
        >
          <div className="bg-[#111] p-8 rounded-[22px] h-full">
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-6">
                <div className="w-28 h-28 rounded-2xl overflow-hidden border-4 border-black bg-[#222] transform rotate-3">
                  {profile.avatar_url ? (
                    <img src={profile.avatar_url} alt="" className="w-full h-full object-cover transform -rotate-3 scale-110" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl font-bold transform -rotate-3">
                      {(profile.display_name || profile.username).charAt(0)}
                    </div>
                  )}
                </div>
                <div className="absolute -bottom-3 -right-3 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-lg transform -rotate-6 uppercase border-2 border-black">
                  Lvl 99
                </div>
              </div>
              
              <h1 className="text-3xl font-black uppercase italic mb-2 tracking-wide" style={{ textShadow: `2px 2px 0px ${accent}` }}>
                <UsernameStyled name={profile.display_name || profile.username} style={profile.username_style} />
              </h1>
              {profile.bio && <p className="text-gray-400 font-medium mb-8">{profile.bio}</p>}

              <div className="w-full space-y-4 mb-8">
                {links.map((link: any, i: number) => (
                  <motion.a
                    key={link.id} href={link.url} target="_blank" rel="noopener noreferrer"
                    whileHover={{ scale: 1.05, x: 10 }} whileTap={{ scale: 0.95 }}
                    className="block w-full bg-[#222] border-l-4 text-left font-bold py-4 px-6 uppercase tracking-wider transition-all"
                    style={{ borderLeftColor: accent }}
                  >
                    {link.title}
                  </motion.a>
                ))}
              </div>

              {Object.keys(socialLinks || {}).length > 0 && (
                <div className="flex flex-wrap justify-center gap-3">
                  {Object.entries(socialLinks).map(([platform, url]) => {
                    const Icon = SOCIAL_ICONS[platform];
                    if (!Icon || !url) return null;
                    return (
                      <a key={platform} href={url as string} target="_blank" rel="noopener noreferrer" className="bg-[#222] p-3 rounded-lg text-white hover:bg-white hover:text-black transition-all text-xl">
                        <Icon />
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
      <style>{`
        @keyframes rgb { 0% { background-position: 0% 50% } 50% { background-position: 100% 50% } 100% { background-position: 0% 50% } }
      `}</style>
    </div>
  );
}
