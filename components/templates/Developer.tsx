import { motion } from "framer-motion";
import { FaDiscord, FaTwitter, FaInstagram, FaYoutube, FaTiktok, FaTwitch, FaGithub, FaSteam, FaSpotify, FaRedditAlien } from "react-icons/fa";

const SOCIAL_ICONS: Record<string, any> = {
  discord: FaDiscord, twitter: FaTwitter, instagram: FaInstagram, youtube: FaYoutube, tiktok: FaTiktok, twitch: FaTwitch, github: FaGithub, steam: FaSteam, spotify: FaSpotify, reddit: FaRedditAlien,
};

export function Developer({ profile, links, socialLinks }: any) {
  return (
    <div className="min-h-screen bg-[#1e1e1e] text-[#d4d4d4] font-mono py-16 px-4 md:px-8">
      <div className="max-w-2xl mx-auto">
        
        <div className="mb-12 border-b border-[#333] pb-8">
          <div className="flex items-center gap-4 mb-6">
            {profile.avatar_url && (
              <img src={profile.avatar_url} alt="" className="w-16 h-16 rounded shadow-lg border border-[#333]" />
            )}
            <div>
              <h1 className="text-2xl font-bold text-[#569cd6]">
                <span className="text-[#c586c0]">const</span> profile = <span className="text-[#ce9178]">"{profile.display_name || profile.username}"</span>;
                <span className="animate-pulse text-white font-normal ml-1">_</span>
              </h1>
            </div>
          </div>
          
          {profile.bio && (
            <div className="text-[#6a9955] whitespace-pre-wrap">
              {'/* '}{profile.bio}{' */'}
            </div>
          )}
        </div>

        <div className="space-y-2 mb-12">
          <div className="text-[#c586c0]">export const <span className="text-[#4fc1ff]">links</span> = [</div>
          {links.map((link: any, i: number) => (
            <motion.a
              key={link.id} href={link.url} target="_blank" rel="noopener noreferrer"
              initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
              className="block pl-8 py-2 hover:bg-[#2d2d2d] rounded transition-colors group"
            >
              <span className="text-[#9cdcfe]">{"{"}</span>
              <span className="text-[#9cdcfe]"> title: </span>
              <span className="text-[#ce9178]">"{link.title}"</span>
              <span className="text-[#9cdcfe]">, url: </span>
              <span className="text-[#ce9178] underline decoration-[#ce9178]/30 group-hover:decoration-[#ce9178]">"{link.url}"</span>
              <span className="text-[#9cdcfe]"> {"}"}</span>,
            </motion.a>
          ))}
          <div className="text-[#c586c0]">];</div>
        </div>

        {Object.keys(socialLinks || {}).length > 0 && (
          <div className="flex gap-4 border-t border-[#333] pt-8">
            <span className="text-[#569cd6]">socials:</span>
            {Object.entries(socialLinks).map(([platform, url]) => {
              const Icon = SOCIAL_ICONS[platform];
              if (!Icon || !url) return null;
              return (
                <a key={platform} href={url as string} target="_blank" rel="noopener noreferrer" className="text-[#d4d4d4] hover:text-white transition-colors text-xl">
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
