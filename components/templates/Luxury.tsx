import { UsernameStyled } from "@/components/shared/username-styled";
import { motion } from "framer-motion";
import { FaDiscord, FaTwitter, FaInstagram, FaYoutube, FaTiktok, FaTwitch, FaGithub, FaSteam, FaSpotify, FaRedditAlien } from "react-icons/fa";

const SOCIAL_ICONS: Record<string, any> = {
  discord: FaDiscord, twitter: FaTwitter, instagram: FaInstagram, youtube: FaYoutube, tiktok: FaTiktok, twitch: FaTwitch, github: FaGithub, steam: FaSteam, spotify: FaSpotify, reddit: FaRedditAlien,
};

export function Luxury({ profile, links, socialLinks }: any) {
  return (
    <div className="min-h-screen bg-[#080808] text-[#d4af37] font-serif py-16 px-4">
      <div className="max-w-md mx-auto">
        <div className="flex flex-col items-center text-center mb-12">
          
          <div className="w-28 h-28 mb-8 relative p-1 rounded-full" style={{ background: 'linear-gradient(135deg, #d4af37, #f3e5ab, #aa771c, #d4af37)' }}>
             <div className="w-full h-full bg-[#080808] rounded-full overflow-hidden p-1">
              <div className="w-full h-full rounded-full overflow-hidden">
                {profile.avatar_url ? (
                  <img src={profile.avatar_url} alt="" className="w-full h-full object-cover grayscale-[0.3]" />
                ) : (
                  <div className="w-full h-full bg-[#111] flex items-center justify-center text-4xl font-serif">
                    {(profile.display_name || profile.username).charAt(0)}
                  </div>
                )}
              </div>
             </div>
          </div>
          
          <h1 className="text-3xl tracking-[0.2em] mb-4 uppercase font-light" style={{ background: 'linear-gradient(to right, #aa771c, #f3e5ab, #aa771c)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            <UsernameStyled name={profile.display_name || profile.username} style={profile.username_style} />
          </h1>
          <div className="w-12 h-[1px] bg-[#d4af37] mb-6" />
          
          {profile.bio && <p className="text-[#a0a0a0] font-sans font-light tracking-wide text-sm">{profile.bio}</p>}
        </div>

        <div className="space-y-4 mb-16">
          {links.map((link: any, i: number) => (
            <motion.a
              key={link.id} href={link.url} target="_blank" rel="noopener noreferrer"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              whileHover={{ scale: 1.02, backgroundColor: 'rgba(212,175,55,0.05)' }}
              whileTap={{ scale: 0.98 }}
              className="block w-full border border-[#d4af37]/30 hover:border-[#d4af37] text-center font-sans font-light tracking-[0.1em] py-4 px-6 uppercase text-sm transition-all"
            >
              {link.title}
            </motion.a>
          ))}
        </div>

        {Object.keys(socialLinks || {}).length > 0 && (
          <div className="flex justify-center gap-8">
            {Object.entries(socialLinks).map(([platform, url]) => {
              const Icon = SOCIAL_ICONS[platform];
              if (!Icon || !url) return null;
              return (
                <a key={platform} href={url as string} target="_blank" rel="noopener noreferrer" className="text-[#d4af37]/60 hover:text-[#d4af37] transition-colors text-xl">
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
