import { UsernameStyled } from "@/components/shared/username-styled";
import { motion } from "framer-motion";
import { FaDiscord, FaTwitter, FaInstagram, FaYoutube, FaTiktok, FaTwitch, FaGithub, FaSteam, FaSpotify, FaRedditAlien } from "react-icons/fa";

const SOCIAL_ICONS: Record<string, any> = {
  discord: FaDiscord, twitter: FaTwitter, instagram: FaInstagram, youtube: FaYoutube, tiktok: FaTiktok, twitch: FaTwitch, github: FaGithub, steam: FaSteam, spotify: FaSpotify, reddit: FaRedditAlien,
};

export function Minimal({ profile, links, socialLinks }: any) {
  return (
    <div className="min-h-screen bg-white text-black py-24 px-4 font-sans font-light">
      <div className="max-w-md mx-auto">
        <div className="flex flex-col items-center text-center mb-16">
          {profile.avatar_url && (
            <motion.img 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              src={profile.avatar_url} 
              alt="" 
              className="w-16 h-16 rounded-full mb-6" 
            />
          )}
          <h1 className="text-xl font-mono tracking-tight mb-4">
            <UsernameStyled name={profile.display_name || profile.username} style={profile.username_style} />
          </h1>
          {profile.bio && <p className="text-gray-500 text-sm max-w-sm">{profile.bio}</p>}
        </div>

        <div className="space-y-3 mb-16">
          {links.map((link: any, i: number) => (
            <motion.a
              key={link.id} href={link.url} target="_blank" rel="noopener noreferrer"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className="block w-full border border-gray-200 hover:border-black py-4 px-6 text-center transition-colors text-sm"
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
                <a key={platform} href={url as string} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-black transition-colors text-xl">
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
