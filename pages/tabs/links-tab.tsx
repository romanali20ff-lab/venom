import { useState, useEffect } from "react";
import { getLinks, updateLinks, updateProfile } from "@/lib/profiles";
import { toast } from "sonner";
import { Plus, GripVertical, Trash2, Edit2, Link as LinkIcon, RefreshCw, ChevronUp, ChevronDown } from "lucide-react";
import { FaDiscord, FaTwitter, FaInstagram, FaYoutube, FaTiktok, FaTwitch, FaGithub, FaSteam, FaSpotify, FaRedditAlien, FaLinkedin, FaSnapchat, FaPinterest, FaTelegram, FaPatreon } from "react-icons/fa";

const SOCIAL_PLATFORMS = [
  { id: 'discord', name: 'Discord', icon: FaDiscord, color: '#5865F2' },
  { id: 'twitter', name: 'Twitter/X', icon: FaTwitter, color: '#000000' },
  { id: 'instagram', name: 'Instagram', icon: FaInstagram, color: '#E1306C' },
  { id: 'youtube', name: 'YouTube', icon: FaYoutube, color: '#FF0000' },
  { id: 'tiktok', name: 'TikTok', icon: FaTiktok, color: '#00f2fe' },
  { id: 'twitch', name: 'Twitch', icon: FaTwitch, color: '#9146FF' },
  { id: 'github', name: 'GitHub', icon: FaGithub, color: '#ffffff' },
  { id: 'steam', name: 'Steam', icon: FaSteam, color: '#00adee' },
  { id: 'spotify', name: 'Spotify', icon: FaSpotify, color: '#1DB954' },
  { id: 'reddit', name: 'Reddit', icon: FaRedditAlien, color: '#FF4500' },
  { id: 'linkedin',  name: 'LinkedIn',  icon: FaLinkedin,  color: '#0077B5' },
  { id: 'snapchat',  name: 'Snapchat',  icon: FaSnapchat,  color: '#FFFC00' },
  { id: 'pinterest', name: 'Pinterest', icon: FaPinterest, color: '#E60023' },
  { id: 'telegram',  name: 'Telegram',  icon: FaTelegram,  color: '#2CA5E0' },
  { id: 'patreon',   name: 'Patreon',   icon: FaPatreon,   color: '#FF424D' },
];

export default function LinksTab({ profile }: { profile: any }) {
  const [links, setLinks] = useState<any[]>([]);
  const [socials, setSocials] = useState<any>(profile.social_links || {});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSavingSocials, setIsSavingSocials] = useState(false);

  // New Link Form
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");

  useEffect(() => {
    loadLinks();
  }, [profile.id]);

  const loadLinks = async () => {
    try {
      // links.user_id references profiles.id (NOT profiles.user_id / auth.users.id) — always use profile.id here.
      const data = await getLinks(profile.id);
      setLinks(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newUrl) return;

    setIsSaving(true);
    try {
      let url = newUrl;
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url;
      }

      const newLink = {
        title: newTitle,
        url: url,
        icon: null,
        clicks: 0,
        order_index: links.length,
      };

      const updated = [...links, newLink];
      // In real app, we'd assign an ID via DB, but let's just push and reload
      await updateLinks(profile.id, updated as any);
      await loadLinks();
      setNewTitle("");
      setNewUrl("");
      toast.success("Link added");
    } catch (err: any) {
      toast.error(err.message || "Failed to add link");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteLink = async (index: number) => {
    try {
      const newLinks = [...links];
      newLinks.splice(index, 1);
      // Re-order
      newLinks.forEach((l, i) => l.order_index = i);
      await updateLinks(profile.id, newLinks as any);
      setLinks(newLinks);
      toast.success("Link removed");
    } catch (err) {
      toast.error("Failed to delete link");
    }
  };

  const handleMoveLink = async (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === links.length - 1) return;

    const newLinks = [...links];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    
    // Swap
    const temp = newLinks[index];
    newLinks[index] = newLinks[targetIndex];
    newLinks[targetIndex] = temp;
    
    // Update order_index
    newLinks.forEach((l, i) => l.order_index = i);
    
    setLinks(newLinks);
    try {
      await updateLinks(profile.id, newLinks as any);
    } catch (err) {
      toast.error("Failed to reorder");
      loadLinks(); // revert
    }
  };

  const handleSocialSave = async () => {
    setIsSavingSocials(true);
    try {
      await updateProfile(profile.user_id, { social_links: socials });
      toast.success("Social links saved");
    } catch (err) {
      toast.error("Failed to save social links");
    } finally {
      setIsSavingSocials(false);
    }
  };

  return (
    <div className="space-y-16 max-w-3xl pb-24">
      
      {/* Regular Links Section */}
      <section>
        <h3 className="text-xl font-display font-bold text-white mb-6">Your Links</h3>
        
        <form onSubmit={handleAddLink} className="bg-[#0d0b08] border border-white/8 p-5 rounded-3xl flex flex-col md:flex-row gap-4 mb-8 shadow-sm">
          <div className="flex-1 space-y-2">
            <input
              type="text"
              placeholder="Title (e.g. My Portfolio)"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full bg-transparent border-b border-white/10 px-2 py-2 text-white focus:border-primary outline-none transition-colors"
              required
            />
            <input
              type="text"
              placeholder="URL (e.g. yoursite.com)"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              className="w-full bg-transparent border-b border-transparent px-2 py-2 text-muted-foreground focus:text-white outline-none transition-colors text-sm"
              required
            />
          </div>
          <button
            type="submit"
            disabled={isSaving || !newTitle || !newUrl}
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-8 py-3 rounded-2xl flex items-center justify-center gap-2 transition-colors disabled:opacity-50 h-full mt-auto shrink-0 shadow-lg shadow-primary/20"
          >
            <Plus className="w-5 h-5" /> Add Link
          </button>
        </form>

        <div className="space-y-4">
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground animate-pulse">Loading links...</div>
          ) : links.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-white/10 rounded-3xl text-muted-foreground bg-[#0d0b08]">
              <LinkIcon className="w-8 h-8 mx-auto mb-3 opacity-50" />
              <p>You don't have any links yet.</p>
              <p className="text-sm mt-1">Add one above to get started.</p>
            </div>
          ) : (
            links.map((link, index) => (
              <div key={link.id || index} className="flex items-center gap-4 bg-[#0d0b08] border border-white/8 hover:border-white/20 p-5 rounded-2xl group transition-all shadow-sm hover:shadow-md">
                
                <div className="flex flex-col gap-1 text-muted-foreground opacity-50 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleMoveLink(index, 'up')} disabled={index === 0} className="hover:text-white disabled:opacity-30"><ChevronUp className="w-4 h-4" /></button>
                  <button onClick={() => handleMoveLink(index, 'down')} disabled={index === links.length - 1} className="hover:text-white disabled:opacity-30"><ChevronDown className="w-4 h-4" /></button>
                </div>
                
                <div className="text-xl font-display font-bold text-primary/40 mr-2 select-none">
                  {String(index + 1).padStart(2, '0')}
                </div>
                
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-white truncate text-base">{link.title}</p>
                  <p className="text-sm text-muted-foreground truncate">{link.url}</p>
                </div>
                
                <div className="text-xs font-bold text-white bg-primary/20 border border-primary/30 px-3 py-1.5 rounded-full mr-2 whitespace-nowrap">
                  {link.clicks || 0} clicks
                </div>

                <button onClick={() => handleDeleteLink(index)} className="p-2.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl transition-colors">
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Social Links Section */}
      <section className="pt-10 border-t border-white/5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <h3 className="text-xl font-display font-bold text-white mb-1">Social Links & Platforms</h3>
            <p className="text-sm text-muted-foreground">These appear as icons on your public profile.</p>
          </div>
          <button
            onClick={handleSocialSave}
            disabled={isSavingSocials}
            className="bg-white hover:bg-gray-200 text-black text-sm font-bold px-6 py-2.5 rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-50 shrink-0"
          >
            {isSavingSocials ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
            Save Socials
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SOCIAL_PLATFORMS.map((platform) => (
            <div key={platform.id} className="flex items-center bg-[#0d0b08] border border-white/8 rounded-xl p-2.5 focus-within:border-primary/50 transition-colors">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-white/5 mr-3 shrink-0" style={{ color: platform.id === 'github' ? '#fff' : platform.color }}>
                <platform.icon className="w-5 h-5" />
              </div>
              <input
                type="text"
                placeholder={`${platform.name} username or URL`}
                value={socials[platform.id] || ''}
                onChange={(e) => setSocials({ ...socials, [platform.id]: e.target.value })}
                className="flex-1 bg-transparent border-none outline-none text-sm text-white placeholder:text-white/20 min-w-0"
              />
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
