import { UsernameStyled } from "@/components/shared/username-styled";
import { motion } from "framer-motion";
import { FaDiscord, FaTwitter, FaInstagram, FaYoutube, FaTiktok, FaTwitch, FaGithub, FaSteam, FaSpotify, FaRedditAlien } from "react-icons/fa";

const SOCIAL_ICONS: Record<string, any> = {
  discord: FaDiscord, twitter: FaTwitter, instagram: FaInstagram, youtube: FaYoutube, tiktok: FaTiktok, twitch: FaTwitch, github: FaGithub, steam: FaSteam, spotify: FaSpotify, reddit: FaRedditAlien,
};

export function Cyber({ profile, links, socialLinks }: any) {
  return (
    <div className="min-h-screen bg-black text-[#00f0ff] font-mono py-12 px-4 relative overflow-hidden" style={{ backgroundImage: profile.background_type === 'image' && profile.background_value ? `url(${profile.background_value})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center' }}>
      
      {/* Scanline overlay */}
      <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,240,255,0.05) 2px, rgba(0,240,255,0.05) 4px)' }} />
      
      <div className="max-w-xl mx-auto relative z-10">
        <div className="flex flex-col items-center text-center mb-12">
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="w-32 h-32 rounded-none border-2 border-[#00f0ff] p-1 mb-6 relative"
          >
            <div className="absolute -inset-1 border border-[#00f0ff]/50 opacity-50" />
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt="" className="w-full h-full object-cover filter grayscale sepia-[0.5] hue-rotate-[180deg] saturate-[200%]" />
            ) : (
              <div className="w-full h-full bg-[#00f0ff]/20 flex items-center justify-center text-3xl font-bold">
                {(profile.display_name || profile.username).charAt(0)}
              </div>
            )}
          </motion.div>
          
          <h1 className="text-3xl font-black uppercase tracking-widest mb-2 shadow-text">
            <UsernameStyled name={profile.display_name || profile.username} style={profile.username_style} />
          </h1>
          {profile.bio && <p className="text-[#00f0ff]/70 text-sm">{profile.bio}</p>}
        </div>

        <div className="space-y-6 mb-12">
          {links.map((link: any, i: number) => (
            <motion.a
              key={link.id} href={link.url} target="_blank" rel="noopener noreferrer"
              initial={{ x: -50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.1 }}
              whileHover={{ x: 10, backgroundColor: 'rgba(0, 240, 255, 0.1)' }}
              className="block w-full border border-[#00f0ff] p-4 bg-black/50 backdrop-blur relative group"
            >
              <div className="absolute top-0 left-0 w-2 h-full bg-[#00f0ff]" />
              <span className="ml-4 font-bold uppercase tracking-wider">{link.title}</span>
            </motion.a>
          ))}
        </div>

        {Object.keys(socialLinks || {}).length > 0 && (
          <div className="flex justify-center gap-6">
            {Object.entries(socialLinks).map(([platform, url]) => {
              const Icon = SOCIAL_ICONS[platform];
              if (!Icon || !url) return null;
              return (
                <a key={platform} href={url as string} target="_blank" rel="noopener noreferrer" className="text-[#00f0ff] hover:text-white transition-colors text-2xl hover:drop-shadow-[0_0_8px_rgba(0,240,255,1)]">
                  <Icon />
                </a>
              );
            })}
          </div>
        )}
      </div>
      
      <style>{`
        .shadow-text { text-shadow: 2px 0 0 red, -2px 0 0 blue; animation: glitch 3s infinite; }
        @keyframes glitch {
          0% { text-shadow: 2px 0 0 red, -2px 0 0 blue; }
          1% { text-shadow: -2px 0 0 red, 2px 0 0 blue; }
          2% { text-shadow: 2px 0 0 red, -2px 0 0 blue; }
          100% { text-shadow: 2px 0 0 red, -2px 0 0 blue; }
        }
      `}</style>
    </div>
  );
}
