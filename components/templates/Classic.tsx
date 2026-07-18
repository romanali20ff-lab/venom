import { UsernameStyled } from "@/components/shared/username-styled";
import { motion } from "framer-motion";
import { FaDiscord, FaTwitter, FaInstagram, FaYoutube, FaTiktok, FaTwitch, FaGithub, FaSteam, FaSpotify, FaRedditAlien } from "react-icons/fa";

const SOCIAL_ICONS: Record<string, any> = {
  discord: FaDiscord,
  twitter: FaTwitter,
  instagram: FaInstagram,
  youtube: FaYoutube,
  tiktok: FaTiktok,
  twitch: FaTwitch,
  github: FaGithub,
  steam: FaSteam,
  spotify: FaSpotify,
  reddit: FaRedditAlien,
};

export function Classic({ profile, links, socialLinks }: any) {
  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4" style={{ backgroundColor: '#f5f5f5' }}>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-[32px] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100"
      >
        <div className="flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full overflow-hidden mb-6 bg-gray-100">
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-gray-400">
                {(profile.display_name || profile.username).charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            <UsernameStyled name={profile.display_name || profile.username} style={profile.username_style} />
          </h1>
          {profile.bio && (
            <p className="text-gray-600 mb-8">{profile.bio}</p>
          )}

          <div className="w-full space-y-4 mb-8">
            {links.map((link: any, i: number) => (
              <motion.a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="block w-full bg-gray-900 hover:bg-black text-white font-semibold py-4 px-6 rounded-xl transition-all"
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
                  <a key={platform} href={url as string} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-gray-900 transition-colors text-2xl">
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
