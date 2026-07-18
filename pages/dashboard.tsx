import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth, signOut } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import { motion } from "framer-motion";
import { Layout } from "@/components/shared/layout";
import { getProfile, updateProfile, getLinks } from "@/lib/profiles";
import { LogOut, User as UserIcon, Link as LinkIcon, Palette, Image as ImageIcon, MousePointer2, BarChart2, Star, CheckCircle2, ChevronDown, ChevronUp, Circle, AlertTriangle, Music2, Shield, Eye, MousePointerClick, CheckSquare, Sparkles, FolderOpen, Search, QrCode, Code, Copy, Check, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import ProfileTab from "./tabs/profile-tab";
import LinksTab from "./tabs/links-tab";
import TemplatesTab from "./tabs/templates-tab";
import BackgroundTab from "./tabs/background-tab";
import CursorTab from "./tabs/cursor-tab";
import EffectsTab from "./tabs/effects-tab";
import AnalyticsTab from "./tabs/analytics-tab";
import UpgradeTab from "./tabs/upgrade-tab";
import MusicTab from "./tabs/music-tab";
import BadgesTab from "./tabs/badges-tab";
import ProjectsTab from "./tabs/projects-tab";
import SeoTab from "./tabs/seo-tab";
import SpotlightTab from "./tabs/spotlight-tab";
import QrCodeTab from "./tabs/qr-code-tab";
import EmbedTab from "./tabs/embed-tab";

const TABS = [
  { id: 'profile',   label: 'Profile',   icon: UserIcon },
  { id: 'links',     label: 'Links',     icon: LinkIcon },
  { id: 'projects',  label: 'Projects',  icon: FolderOpen },
  { id: 'templates', label: 'Templates', icon: Palette },
  { id: 'background',label: 'Background',icon: ImageIcon },
  { id: 'cursor',    label: 'Cursor',    icon: MousePointer2 },
  { id: 'effects',   label: 'Effects',   icon: Sparkles, pro: true },
  { id: 'music',     label: 'Music',     icon: Music2 },
  { id: 'badges',    label: 'Badges',    icon: Shield },
  { id: 'spotlight', label: 'Spotlight', icon: Sparkles, pro: true },
  { id: 'seo',       label: 'SEO & Meta',icon: Search,   pro: true },
  { id: 'analytics', label: 'Analytics', icon: BarChart2 },
  { id: 'qrcode',    label: 'QR Code',   icon: QrCode,   pro: true },
  { id: 'embed',     label: 'Embed',     icon: Code,     pro: true },
  { id: 'upgrade',   label: 'Upgrade',   icon: Star },
];

export default function Dashboard() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();
  const [profile, setProfile] = useState<any>(null);
  const [linkCount, setLinkCount] = useState(0);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [activeTab, setActiveTab] = useState('profile');
  const [linkCopied, setLinkCopied] = useState(false);
  
  const [checklistDismissed, setChecklistDismissed] = useState(!!localStorage.getItem('venom_checklist_dismissed'));
  const [checklistOpen, setChecklistOpen] = useState(true);

  // Claim username state
  const [claimUsername, setClaimUsername] = useState("");
  const [isClaiming, setIsClaiming] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      setLocation("/login");
    }
  }, [user, loading, setLocation]);

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const [dbError, setDbError] = useState<string | null>(null);

  const fetchProfile = async () => {
    try {
      setIsLoadingProfile(true);
      setDbError(null);
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user!.id)
        .single();
        
      // PGRST116 = row not found (no profile yet) — that's fine, show claim flow
      if (error && error.code !== 'PGRST116') {
        // Detect missing table — schema hasn't been run yet
        if (error.message?.includes('schema cache') || error.code === '42P01' || error.message?.includes('profiles')) {
          setDbError('schema_missing');
          return;
        }
        throw error;
      }
      
      setProfile(data);
      
      if (data) {
        // links.user_id references profiles.id, not the auth user id — use data.id here.
        const links = await getLinks(data.id);
        setLinkCount(links?.length || 0);
      }
      
      if (!data) {
        const desired = localStorage.getItem("venom_desired_username");
        if (desired) setClaimUsername(desired);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load profile");
    } finally {
      setIsLoadingProfile(false);
    }
  };

  const handleClaimSubmit = async () => {
    if (!claimUsername || !user) return;
    setIsClaiming(true);
    try {
      // Reset ALL settings to fresh defaults so a new account never inherits
      // a previous account's template/background/etc.
      const freshDefaults = {
        username: claimUsername.toLowerCase(),
        template: 'Onyx',
        background_type: 'solid',
        background_value: '#0e0a07',
        cursor_effect: null,
        profile_effect: null,
        music_url: null,
        bio: null,
        country: null,
        social_links: {},
        accent_color: '#ff8c00',
        username_style: 'none',
        spotlight: null,
        seo_title: null,
        seo_description: null,
        og_image: null,
        display_name: user.user_metadata?.full_name || user.email?.split('@')[0] || claimUsername,
        avatar_url: user.user_metadata?.avatar_url || null,
      };
      const { data: updated, error: updateErr } = await supabase
        .from('profiles')
        .update(freshDefaults)
        .eq('user_id', user.id)
        .select()
        .single();

      if (updateErr || !updated) {
        // Fallback: profile row not created by trigger yet — upsert it
        const { data: upserted, error: upsertErr } = await supabase
          .from('profiles')
          .upsert({
            user_id: user.id,
            username: claimUsername.toLowerCase(),
            template: 'Onyx',
            is_pro: false,
            background_type: 'solid',
            background_value: '#0e0a07',
            views_count: 0,
            display_name: user.user_metadata?.full_name || user.email?.split('@')[0] || claimUsername,
            avatar_url: user.user_metadata?.avatar_url || null,
            email: user.email || null,
          }, { onConflict: 'user_id' })
          .select()
          .single();

        if (upsertErr) throw upsertErr;
        setProfile(upserted);
      } else {
        setProfile(updated);
      }

      localStorage.removeItem("venom_desired_username");
      toast.success(`@${claimUsername} is yours!`);
    } catch (err: any) {
      const msg = err.message || "Failed to claim username";
      if (msg.includes('duplicate') || msg.includes('unique')) {
        toast.error("That username is already taken — try another");
      } else {
        toast.error(msg);
      }
    } finally {
      setIsClaiming(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    setLocation("/");
  };

  const handleBadgesUpdate = (badges: string[]) => {
    setProfile((prev: any) => ({ ...prev, badges }));
  };

  const handleCopyLink = () => {
    if (!profile) return;
    const url = `${window.location.origin}/${profile.username}`;
    navigator.clipboard.writeText(url).then(() => {
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    });
  };

  if (loading || isLoadingProfile) {
    return (
      <Layout className="bg-[#080604]">
        <div className="flex-grow flex items-center justify-center min-h-screen">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </Layout>
    );
  }

  // Database schema not set up yet
  if (dbError === 'schema_missing') {
    return (
      <Layout className="bg-[#080604]">
        <div className="flex-grow flex items-center justify-center px-4 min-h-screen">
          <div className="max-w-lg w-full bg-card border border-red-500/30 rounded-3xl p-8 text-center shadow-[0_0_40px_rgba(239,68,68,0.08)]">
            <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="w-8 h-8 text-red-400" />
            </div>
            <h2 className="text-2xl font-display font-bold text-white mb-3">Database not set up</h2>
            <p className="text-muted-foreground mb-6 text-sm leading-relaxed">
              The Supabase tables haven't been created yet. You need to run the schema SQL once in your Supabase dashboard.
            </p>
            <div className="bg-black/40 border border-white/10 rounded-xl p-4 text-left mb-6">
              <ol className="text-sm text-muted-foreground space-y-2">
                <li className="flex gap-3"><span className="text-primary font-bold shrink-0">1.</span> Go to <a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer" className="text-primary underline">supabase.com/dashboard</a> → your project</li>
                <li className="flex gap-3"><span className="text-primary font-bold shrink-0">2.</span> Click <strong className="text-white">SQL Editor</strong> → New query</li>
                <li className="flex gap-3"><span className="text-primary font-bold shrink-0">3.</span> Open <strong className="text-white">supabase-schema.sql</strong> from your zip and paste it in</li>
                <li className="flex gap-3"><span className="text-primary font-bold shrink-0">4.</span> Click <strong className="text-white">Run</strong>, then refresh this page</li>
              </ol>
            </div>
            <button
              onClick={() => { setDbError(null); fetchProfile(); }}
              className="w-full bg-primary hover:bg-primary/90 text-black font-bold py-3 rounded-xl transition-all"
            >
              Retry
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  if (!profile) {
    // Show claim flow
    return (
      <Layout className="bg-[#080604]">
        <div className="flex-grow flex flex-col items-center justify-center px-4 max-w-md mx-auto w-full min-h-[80vh]">
          <motion.div 
            className="w-full bg-card border border-card-border p-8 rounded-3xl shadow-xl text-center"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <h2 className="text-2xl font-display font-bold text-white mb-2">Claim your username</h2>
            <p className="text-muted-foreground mb-8 text-sm">You're almost there! Choose your unique Venom URL.</p>
            
            <div className="flex items-center bg-black/40 border border-white/10 rounded-xl p-2 pl-4 focus-within:border-primary/50 transition-colors mb-6">
              <span className="text-muted-foreground font-medium">discordbio.pages.dev/</span>
              <input
                type="text"
                value={claimUsername}
                onChange={(e) => setClaimUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
                className="flex-1 bg-transparent border-none outline-none text-white font-bold placeholder:text-white/20 ml-1 w-full"
                placeholder="username"
                maxLength={20}
              />
            </div>
            
            <button
              onClick={handleClaimSubmit}
              disabled={isClaiming || claimUsername.length < 3}
              className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground font-bold py-3 rounded-xl transition-all"
            >
              {isClaiming ? "Claiming..." : "Claim Username"}
            </button>
          </motion.div>
        </div>
      </Layout>
    );
  }

  const criteria = [
    { id: 'avatar', done: !!profile.avatar_url, label: "Profile picture", desc: "Synced from Google/GitHub or upload a photo" },
    { id: 'bio', done: !!profile.bio, label: "Write a bio", desc: "Tell visitors who you are" },
    { id: 'links', done: linkCount > 0, label: "Add a link", desc: "Share your first URL" },
    { id: 'country', done: !!profile.country, label: "Set your country", desc: "Show where you're from" },
    { id: 'socials', done: profile.social_links && Object.keys(profile.social_links).length > 0, label: "Add social icons", desc: "Connect your other platforms" }
  ];
  
  const completedCount = criteria.filter(c => c.done).length;
  const completeness = Math.round((completedCount / 5) * 100);
  const showChecklist = completeness < 100 && !checklistDismissed;

  return (
    <Layout className="bg-[#080604]">

      <div className="flex min-h-[100dvh] w-full bg-[#080604] relative">
        
        {/* Mobile Tab Row */}
        <div className="md:hidden overflow-x-auto whitespace-nowrap bg-black/40 backdrop-blur-xl border-b border-white/5 p-4 flex gap-2 w-full sticky top-0 z-40">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors border",
                activeTab === tab.id 
                  ? "bg-primary/20 text-primary border-primary/50" 
                  : "text-muted-foreground border-transparent hover:bg-white/5"
              )}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Desktop Sidebar */}
        <aside className="hidden md:flex fixed left-0 top-[64px] bottom-0 w-[240px] bg-black/40 backdrop-blur-xl border-r border-white/5 flex-col z-30 shadow-2xl">
          <nav className="flex-1 overflow-y-auto px-3 py-6 space-y-1">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "w-full flex items-center justify-between px-4 py-3.5 rounded-xl transition-all text-sm font-bold border-l-2",
                  activeTab === tab.id 
                    ? "bg-primary/10 text-white border-primary shadow-[inset_2px_0_0_0_rgba(255,140,0,1)]" 
                    : "text-muted-foreground hover:bg-white/5 hover:text-white border-transparent"
                )}
              >
                <span className="flex items-center gap-3">
                  <tab.icon className={cn("w-4 h-4", activeTab === tab.id ? "text-primary" : "opacity-70")} />
                  {tab.label}
                </span>
                {tab.pro && !profile.is_pro && (
                  <span className="text-[9px] uppercase font-bold bg-yellow-500/20 text-yellow-500 px-1.5 py-0.5 rounded">Pro</span>
                )}
              </button>
            ))}
          </nav>

          {/* Profile Mini-card */}
          <div className="p-4 border-t border-white/5 bg-black/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-primary/20 overflow-hidden flex items-center justify-center shrink-0 border border-primary/30">
                {profile.avatar_url ? (
                  <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-primary font-bold">{profile.display_name?.charAt(0).toUpperCase() || profile.username?.charAt(0).toUpperCase()}</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-white font-bold text-sm truncate">{profile.display_name || profile.username}</div>
                <div className="text-muted-foreground text-xs truncate">@{profile.username}</div>
              </div>
            </div>
            <div className="flex gap-2 mb-2">
              <a 
                href={`/${profile.username}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-1.5 text-xs font-bold text-primary hover:text-primary/80 transition-colors bg-primary/10 hover:bg-primary/20 py-2.5 rounded-lg"
              >
                <ExternalLink className="w-3 h-3" /> View
              </a>
              <button
                onClick={handleCopyLink}
                title="Copy profile link"
                className="flex-1 flex items-center justify-center gap-1.5 text-xs font-bold text-white/70 hover:text-white bg-white/5 hover:bg-white/10 py-2.5 rounded-lg transition-colors"
              >
                {linkCopied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                {linkCopied ? "Copied!" : "Copy Link"}
              </button>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-lg transition-colors text-xs font-bold text-destructive hover:bg-destructive/10"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 w-full md:ml-[240px] flex flex-col pt-6 md:pt-10 pb-20 px-4 md:px-8 bg-[#080604]">
          
          <div className="max-w-5xl w-full mx-auto space-y-8">
            
            {/* Stats Bar */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-[#0d0b08] border border-white/8 rounded-2xl p-6 border-b-2 border-b-orange-500 hover:shadow-[0_0_20px_rgba(249,115,22,0.1)] transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-orange-500/10 rounded-xl flex items-center justify-center text-orange-500 shrink-0">
                    <Eye className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-3xl font-display font-black text-white">{profile.views_count || 0}</div>
                    <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mt-0.5">Total Views</div>
                  </div>
                </div>
              </div>

              <div className="bg-[#0d0b08] border border-white/8 rounded-2xl p-6 border-b-2 border-b-blue-500 hover:shadow-[0_0_20px_rgba(59,130,246,0.1)] transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-500 shrink-0">
                    <MousePointerClick className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-3xl font-display font-black text-white">{profile.total_clicks || 0}</div>
                    <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mt-0.5">Link Clicks</div>
                  </div>
                </div>
              </div>

              <div className="bg-[#0d0b08] border border-white/8 rounded-2xl p-6 border-b-2 border-b-green-500 hover:shadow-[0_0_20px_rgba(34,197,94,0.1)] transition-all flex flex-col justify-center">
                <div className="flex items-center gap-4 mb-3">
                  <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center text-green-500 shrink-0">
                    <CheckSquare className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <div className="text-3xl font-display font-black text-white">{completeness}%</div>
                    <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mt-0.5">Profile Complete</div>
                  </div>
                </div>
                <div className="h-2 bg-black/50 rounded-full overflow-hidden w-full border border-white/5">
                  <div className="h-full bg-green-500 transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(34,197,94,0.5)]" style={{ width: `${completeness}%` }} />
                </div>
              </div>
            </div>

            {/* Checklist Area */}
            {showChecklist && (
              <div className="bg-primary/5 border border-primary/20 rounded-2xl overflow-hidden shadow-[0_0_15px_rgba(255,140,0,0.05)]">
                <button 
                  onClick={() => setChecklistOpen(!checklistOpen)}
                  className="w-full flex items-center justify-between p-5 hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                      {completedCount}
                    </div>
                    <div className="text-left">
                      <h3 className="font-bold text-white text-lg">Complete your profile</h3>
                      <p className="text-sm text-primary/80">{5 - completedCount} steps remaining</p>
                    </div>
                  </div>
                  {checklistOpen ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
                </button>
                
                {checklistOpen && (
                  <div className="px-5 pb-6 pt-2 space-y-2 border-t border-white/5 mx-5">
                    {criteria.map(c => (
                      <div key={c.id} className="flex items-center gap-4 py-2">
                        {c.done ? <CheckCircle2 className="w-5 h-5 text-primary shrink-0" /> : <Circle className="w-5 h-5 text-white/20 shrink-0" />}
                        <div>
                          <div className={cn("text-sm font-bold", c.done ? "text-white/40 line-through" : "text-white")}>{c.label}</div>
                          <div className="text-xs text-muted-foreground">{c.desc}</div>
                        </div>
                      </div>
                    ))}
                    <button 
                      onClick={() => {
                        localStorage.setItem('venom_checklist_dismissed', '1');
                        setChecklistDismissed(true);
                      }}
                      className="text-xs text-muted-foreground hover:text-white mt-4 font-bold uppercase tracking-wider"
                    >
                      Dismiss checklist
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Tab Content Wrapper */}
            <div className="bg-[#0d0b08] border border-white/8 rounded-3xl shadow-xl min-h-[600px] flex flex-col">
              <div className="p-6 md:p-8 border-b border-white/5">
                <h1 className="text-2xl font-display font-bold text-white flex items-center gap-3">
                  {(() => {
                    const t = TABS.find(t => t.id === activeTab);
                    if (!t) return null;
                    const Icon = t.icon;
                    return <><Icon className="w-6 h-6 text-primary" /> {t.label}</>;
                  })()}
                </h1>
              </div>
              <div className="p-6 md:p-8 flex-1">
                {activeTab === 'profile'    && <ProfileTab    profile={profile} setProfile={setProfile} />}
                {activeTab === 'links'      && <LinksTab      profile={profile} />}
                {activeTab === 'projects'   && <ProjectsTab   profile={profile} setProfile={setProfile} />}
                {activeTab === 'templates'  && <TemplatesTab  profile={profile} setProfile={setProfile} />}
                {activeTab === 'background' && <BackgroundTab profile={profile} setProfile={setProfile} />}
                {activeTab === 'cursor'     && <CursorTab     profile={profile} setProfile={setProfile} />}
                {activeTab === 'effects'    && <EffectsTab    profile={profile} setProfile={setProfile} />}
                {activeTab === 'music'      && <MusicTab      profile={profile} setProfile={setProfile} />}
                {activeTab === 'badges'     && <BadgesTab     profile={profile} onBadgesUpdate={handleBadgesUpdate} />}
                {activeTab === 'spotlight'  && <SpotlightTab  profile={profile} setProfile={setProfile} />}
                {activeTab === 'seo'        && <SeoTab        profile={profile} setProfile={setProfile} />}
                {activeTab === 'analytics'  && <AnalyticsTab  profile={profile} />}
                {activeTab === 'qrcode'     && <QrCodeTab     profile={profile} />}
                {activeTab === 'embed'      && <EmbedTab      profile={profile} />}
                {activeTab === 'upgrade'    && <UpgradeTab    profile={profile} />}
              </div>
            </div>

          </div>
        </main>
        
      </div>
    </Layout>
  );
}
