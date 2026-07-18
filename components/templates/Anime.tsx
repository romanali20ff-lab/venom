import { UsernameStyled } from "@/components/shared/username-styled";
import { motion } from "framer-motion";
import { FaDiscord, FaTwitter, FaInstagram, FaYoutube, FaTiktok, FaTwitch, FaGithub, FaSteam, FaSpotify, FaRedditAlien } from "react-icons/fa";

const SOCIAL_ICONS: Record<string, any> = {
  discord: FaDiscord, twitter: FaTwitter, instagram: FaInstagram, youtube: FaYoutube, tiktok: FaTiktok, twitch: FaTwitch, github: FaGithub, steam: FaSteam, spotify: FaSpotify, reddit: FaRedditAlien,
};

export function Anime({ profile, links, socialLinks }: any) {
  return (
    <div className="min-h-screen py-16 px-4 font-sans relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)' }}>
      
      {/* Decorative stars/sparkles */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: [0.2, 0.8, 0.2], scale: [1, 1.5, 1], rotate: 360 }}
            transition={{ duration: 3 + Math.random() * 2, repeat: Infinity, delay: Math.random() * 2 }}
            className="absolute text-white"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              fontSize: `${Math.random() * 20 + 10}px`
            }}
          >
            ✧
          </motion.div>
        ))}
      </div>

      <div className="max-w-md mx-auto relative z-10">
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white/80 backdrop-blur-md p-8 rounded-[40px] shadow-2xl border-4 border-white"
        >
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-28 h-28 rounded-full overflow-hidden mb-6 border-4 border-pink-300 shadow-[0_0_20px_rgba(251,194,235,0.5)] bg-white p-1">
              <div className="w-full h-full rounded-full overflow-hidden">
                {profile.avatar_url ? (
                  <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-pink-100 flex items-center justify-center text-3xl font-bold text-pink-400">
                    {(profile.display_name || profile.username).charAt(0)}
                  </div>
                )}
              </div>
            </div>
            
            <h1 className="text-3xl font-bold text-pink-500 mb-2 drop-shadow-sm">
              <UsernameStyled name={profile.display_name || profile.username} style={profile.username_style} />
            </h1>
            {profile.bio && <p className="text-gray-600 font-medium">{profile.bio}</p>}
          </div>

          <div className="space-y-4 mb-8">
            {links.map((link: any, i: number) => (
              <motion.a
                key={link.id} href={link.url} target="_blank" rel="noopener noreferrer"
                whileHover={{ scale: 1.05, rotate: Math.random() > 0.5 ? 1 : -1 }}
                whileTap={{ scale: 0.95 }}
                className="block w-full bg-white text-pink-500 font-bold py-4 px-6 rounded-3xl shadow-[0_4px_15px_rgba(251,194,235,0.4)] border-2 border-pink-200 text-center transition-shadow hover:shadow-[0_8px_25px_rgba(251,194,235,0.6)]"
              >
                {link.title}
              </motion.a>
            ))}
          </div>

          {Object.keys(socialLinks || {}).length > 0 && (
            <div className="flex flex-wrap justify-center gap-4">
              {Object.entries(socialLinks).map(([platform, url]) => {
                const Icon = SOCIAL_ICONS[platform];
                if (!Icon || !url) return null;
                return (
                  <a key={platform} href={url as string} target="_blank" rel="noopener noreferrer" className="bg-pink-100 text-pink-500 p-3 rounded-full hover:bg-pink-200 transition-colors text-xl shadow-sm">
                    <Icon />
                  </a>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
