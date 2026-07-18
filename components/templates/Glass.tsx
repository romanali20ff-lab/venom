import { UsernameStyled } from "@/components/shared/username-styled";
import { motion } from "framer-motion";
import { FaDiscord, FaTwitter, FaInstagram, FaYoutube, FaTiktok, FaTwitch, FaGithub, FaSteam, FaSpotify, FaRedditAlien } from "react-icons/fa";

const SOCIAL_ICONS: Record<string, any> = {
  discord: FaDiscord, twitter: FaTwitter, instagram: FaInstagram, youtube: FaYoutube, tiktok: FaTiktok, twitch: FaTwitch, github: FaGithub, steam: FaSteam, spotify: FaSpotify, reddit: FaRedditAlien,
};

export function Glass({ profile, links, socialLinks }: any) {
  const bg = profile.background_value || 'linear-gradient(45deg, #ff9a9e 0%, #fecfef 99%, #fecfef 100%)';
  const isImage = profile.background_type === 'image';

  return (
    <div 
      className="min-h-screen py-12 px-4 flex items-center justify-center relative"
      style={{ 
        background: isImage ? `url(${bg}) center/cover` : bg 
      }}
    >
      <div className="absolute inset-0 backdrop-blur-3xl bg-black/10" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/20 rounded-[40px] p-8 shadow-2xl relative z-10"
      >
        <div className="flex flex-col items-center text-center text-white">
          <div className="w-28 h-28 rounded-full overflow-hidden mb-6 border-4 border-white/20 shadow-xl">
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-white/20 flex items-center justify-center text-3xl font-bold">
                {(profile.display_name || profile.username).charAt(0)}
              </div>
            )}
          </div>
          
          <h1 className="text-2xl font-bold mb-2 drop-shadow-md">
            <UsernameStyled name={profile.display_name || profile.username} style={profile.username_style} />
          </h1>
          {profile.bio && <p className="text-white/80 mb-8 font-medium">{profile.bio}</p>}

          <div className="w-full space-y-4 mb-8">
            {links.map((link: any, i: number) => (
              <motion.a
                key={link.id} href={link.url} target="_blank" rel="noopener noreferrer"
                whileHover={{ scale: 1.03, backgroundColor: 'rgba(255,255,255,0.2)' }}
                whileTap={{ scale: 0.98 }}
                className="block w-full bg-white/10 border border-white/10 text-white font-semibold py-4 px-6 rounded-2xl transition-all shadow-lg"
              >
                {link.title}
              </motion.a>
            ))}
          </div>

          {Object.keys(socialLinks || {}).length > 0 && (
            <div className="flex flex-wrap justify-center gap-4 bg-black/20 p-4 rounded-2xl w-full">
              {Object.entries(socialLinks).map(([platform, url]) => {
                const Icon = SOCIAL_ICONS[platform];
                if (!Icon || !url) return null;
                return (
                  <a key={platform} href={url as string} target="_blank" rel="noopener noreferrer" className="text-white/80 hover:text-white transition-colors text-2xl hover:scale-110 transform">
                    <Icon />
                  </a>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
