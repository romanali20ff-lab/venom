import { useState, useEffect, useRef } from "react";
import { useLocation, useSearch } from "wouter";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { useCheckUsername } from "@/lib/api";
import { Layout } from "@/components/shared/layout";
import { ArrowRight, Check, Sparkles, Palette, Zap, CheckCircle2, LogIn, AtSign, Crown } from "lucide-react";
import { cn } from "@/lib/utils";

// Debounce hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
}

function StatCounter({ target, label }: { target: number, label: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  useEffect(() => {
    if (isInView) {
      let start = 0;
      const duration = 2000;
      const increment = target / (duration / 16);
      
      const timer = setInterval(() => {
        start += increment;
        if (start >= target) {
          setCount(target);
          clearInterval(timer);
        } else {
          setCount(Math.floor(start));
        }
      }, 16);
      return () => clearInterval(timer);
    }
    return undefined;
  }, [isInView, target]);

  return (
    <div ref={ref} className="text-center">
      <div className="text-4xl md:text-6xl font-display font-black text-primary mb-2">
        {count.toLocaleString()}+
      </div>
      <div className="text-muted-foreground font-medium uppercase tracking-wider text-sm md:text-base">
        {label}
      </div>
    </div>
  );
}

export default function Landing() {
  const [, setLocation] = useLocation();
  const search = useSearch();
  const [username, setUsername] = useState("");
  const debouncedUsername = useDebounce(username, 400);

  useEffect(() => {
    const params = new URLSearchParams(search);
    const claim = params.get("claim");
    if (claim) setUsername(claim.toLowerCase().replace(/[^a-z0-9_-]/g, ''));
  }, [search]);

  const { data: checkData, isLoading: isChecking } = useCheckUsername(
    { username: debouncedUsername },
    {
      query: {
        enabled: debouncedUsername.length > 2,
        queryKey: ["check-username", debouncedUsername],
      },
    }
  );

  const isAvailable = checkData?.available;

  const handleClaim = () => {
    if (!username) return;
    localStorage.setItem("venom_desired_username", username);
    setLocation("/login");
  };

  return (
    <Layout>
      <div className="flex-grow flex flex-col items-center justify-center relative z-10 w-full overflow-hidden">
        
        {/* Spotlight */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/20 rounded-full blur-[150px] pointer-events-none" />

        <div className="max-w-4xl w-full mx-auto text-center space-y-8 mt-12 mb-32 px-4">
          
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, type: "spring" }}
          >
            <h1 className="font-display font-black text-8xl md:text-9xl tracking-tighter text-white">
              ven<span className="text-primary bg-clip-text text-transparent bg-gradient-to-br from-primary to-orange-400">om</span>
            </h1>
          </motion.div>

          <motion.p 
            className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto font-medium"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.4 }}
          >
            the sharpest way to share who you are online. Claim your page — it's free, forever.
          </motion.p>

          <motion.div 
            className="w-full max-w-lg mx-auto mt-12 relative"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            <div className={cn(
              "flex items-center bg-black/40 backdrop-blur-md border rounded-full p-2 pl-6 transition-colors shadow-xl",
              isAvailable === true ? "border-primary/50" : 
              isAvailable === false ? "border-destructive/50" : 
              "border-white/10"
            )}>
              <span className="text-muted-foreground font-semibold md:text-lg">discordbio.pages.dev/</span>
              <input
                type="text"
                placeholder="yourname"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
                className="flex-1 bg-transparent border-none outline-none text-white font-bold md:text-lg placeholder:text-white/20 w-full ml-1"
                maxLength={20}
              />
              <button
                onClick={handleClaim}
                className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-6 py-3 rounded-full flex items-center gap-2 transition-all hover:scale-105 active:scale-95 flex-shrink-0"
              >
                CLAIM <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="absolute -bottom-8 left-0 right-0 flex justify-center h-6">
              <AnimatePresence mode="wait">
                {debouncedUsername.length > 2 && isChecking && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-sm text-muted-foreground">
                    Checking...
                  </motion.p>
                )}
                {debouncedUsername.length > 2 && !isChecking && isAvailable === true && (
                  <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-sm text-primary font-medium flex items-center gap-1">
                    <Check className="w-4 h-4" /> Username available!
                  </motion.p>
                )}
                {debouncedUsername.length > 2 && !isChecking && isAvailable === false && (
                  <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-sm text-destructive font-medium">
                    Username taken.
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          <motion.div 
            className="flex flex-wrap justify-center gap-4 md:gap-6 mt-16 text-sm font-semibold text-white/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.4 }}
          >
            <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full"><Sparkles className="w-4 h-4 text-primary" /> Free forever</span>
            <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full"><CheckCircle2 className="w-4 h-4 text-primary" /> No code needed</span>
            <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full"><Palette className="w-4 h-4 text-primary" /> Beautiful themes</span>
          </motion.div>
        </div>

        {/* Features */}
        <div className="w-full max-w-5xl mx-auto py-24 px-4 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: Palette, title: "Beautiful Templates", desc: "Start with stunning templates and customize them to fit your exact vibe." },
            { icon: Sparkles, title: "Custom Backgrounds", desc: "Upload images, choose gradients, or use animated backgrounds to stand out." },
            { icon: Zap, title: "Visitor Analytics", desc: "Track views, link clicks, and top referrers directly from your dashboard." }
          ].map((feature, i) => (
            <motion.div 
              key={i}
              className="bg-white/5 border border-white/10 p-8 rounded-3xl"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="w-12 h-12 bg-primary/20 text-primary rounded-xl flex items-center justify-center mb-6">
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Templates Showcase */}
        <div className="w-full py-24 border-y border-white/5 bg-black/20">
          <div className="text-center mb-12 px-4">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">Find your aesthetic</h2>
            <p className="text-muted-foreground">11 handcrafted templates to express yourself.</p>
          </div>
          
          <div className="flex gap-4 overflow-x-auto pb-8 px-6 md:px-12 snap-x snap-mandatory scrollbar-hide">
            {['Onyx', 'Classic', 'Minimal', 'Cyber', 'Gaming', 'Anime', 'Developer', 'Streamer', 'Glass', 'Neon', 'Luxury'].map((template, i) => (
              <motion.div 
                key={template}
                className="min-w-[280px] h-[400px] rounded-2xl border border-white/10 bg-white/5 snap-center flex-shrink-0 relative overflow-hidden group cursor-pointer"
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10" />
                <div className="absolute bottom-6 left-6 z-20">
                  <h4 className="font-display font-bold text-xl text-white group-hover:text-primary transition-colors">{template}</h4>
                </div>
                <div className={cn(
                  "absolute inset-0 opacity-50 group-hover:opacity-100 transition-opacity duration-500",
                  template === 'Onyx' && "bg-black",
                  template === 'Cyber' && "bg-[#000] border-l-4 border-[#00f0ff]",
                  template === 'Gaming' && "bg-[#0a0a0a] bg-gradient-to-br from-purple-500/20 to-primary/20",
                  template === 'Anime' && "bg-gradient-to-br from-pink-200 to-purple-200",
                  template === 'Classic' && "bg-[#f5f5f5]",
                  template === 'Minimal' && "bg-white",
                  template === 'Developer' && "bg-[#1e1e1e] font-mono",
                  template === 'Luxury' && "bg-black",
                  template === 'Neon' && "bg-[#050505]",
                  template === 'Glass' && "bg-gradient-to-br from-blue-400 to-purple-500",
                  template === 'Streamer' && "bg-[#111]"
                )} />
              </motion.div>
            ))}
          </div>
        </div>

        {/* Section A: Animated Stats Counter */}
        <div className="w-full py-24 bg-card border-b border-card-border">
          <div className="max-w-5xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-12">
            <StatCounter target={10000} label="Users and growing" />
            <StatCounter target={500000} label="Links created" />
            <StatCounter target={50} label="Countries reached" />
          </div>
        </div>

        {/* Section B: How it works */}
        <div className="w-full py-24 bg-black/40 border-b border-white/5 relative">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">How it works</h2>
              <p className="text-muted-foreground">Get your page live in under 60 seconds.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 relative">
              <div className="hidden md:block absolute top-12 left-[15%] right-[15%] h-[2px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
              
              {[
                { icon: LogIn, title: "Connect with Google or GitHub", desc: "Sign in securely in seconds. No passwords to remember with Google or GitHub OAuth." },
                { icon: AtSign, title: "Claim your username", desc: "Pick your unique handle. It's yours forever at discordbio.pages.dev/you" },
                { icon: Sparkles, title: "Share your world", desc: "Customize your page with 10 stunning templates and share it with anyone." }
              ].map((step, i) => (
                <div key={i} className="relative z-10 flex flex-col items-center text-center">
                  <div className="w-24 h-24 mb-6 relative flex items-center justify-center">
                    <div className="absolute inset-0 bg-primary opacity-10 rounded-full blur-xl" />
                    <div className="w-16 h-16 bg-black border border-white/10 rounded-full flex items-center justify-center relative z-10 shadow-xl">
                      <step.icon className="w-6 h-6 text-primary" />
                    </div>
                    <div className="absolute -bottom-2 -right-2 text-6xl font-display font-black text-primary/20 pointer-events-none">
                      0{i + 1}
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-3">{step.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Section C: Featured Profiles */}
        <div className="w-full py-24 overflow-hidden border-b border-white/5">
          <div className="max-w-6xl mx-auto px-4 text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">See what people are building</h2>
            <p className="text-muted-foreground">Beautiful pages created by our community.</p>
          </div>
          
          <div className="flex gap-6 overflow-x-auto pb-12 px-6 md:px-12 snap-x snap-mandatory scrollbar-hide w-full max-w-[1400px] mx-auto">
            <div className="min-w-[240px] h-[400px] rounded-[2rem] border-[6px] border-[#222] bg-[#f5f5f5] snap-center flex-shrink-0 relative overflow-hidden shadow-2xl p-4 flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-black/10 mt-8 mb-4" />
              <div className="w-32 h-4 rounded-full bg-black/20 mb-2" />
              <div className="w-24 h-3 rounded-full bg-black/10 mb-8" />
              <div className="w-full h-10 rounded-xl bg-white shadow-sm mb-3" />
              <div className="w-full h-10 rounded-xl bg-white shadow-sm mb-3" />
              <div className="w-full h-10 rounded-xl bg-white shadow-sm" />
              <div className="absolute bottom-4 left-0 right-0 text-center"><span className="bg-black/50 text-white text-xs px-3 py-1 rounded-full backdrop-blur-md">Classic</span></div>
            </div>
            
            <div className="min-w-[240px] h-[400px] rounded-[2rem] border-[6px] border-[#222] bg-black snap-center flex-shrink-0 relative overflow-hidden shadow-2xl p-4 flex flex-col items-center">
              <div className="absolute inset-0 opacity-20 bg-[linear-gradient(transparent_50%,#000_50%)] bg-[length:100%_4px]" />
              <div className="w-16 h-16 rounded-none border border-[#00f0ff] mt-8 mb-4 shadow-[0_0_15px_#00f0ff80]" />
              <div className="w-32 h-4 bg-[#00f0ff]/20 mb-2" />
              <div className="w-full h-10 border border-[#00f0ff]/50 bg-[#00f0ff]/10 mb-3 mt-8" />
              <div className="w-full h-10 border border-[#00f0ff]/50 bg-[#00f0ff]/10 mb-3" />
              <div className="absolute bottom-4 left-0 right-0 text-center"><span className="bg-[#00f0ff]/20 text-[#00f0ff] border border-[#00f0ff]/50 text-xs px-3 py-1 rounded-sm backdrop-blur-md">Cyber</span></div>
            </div>

            <div className="min-w-[240px] h-[400px] rounded-[2rem] border-[6px] border-[#222] bg-[#0a0a0a] bg-gradient-to-br from-purple-900/40 to-primary/20 snap-center flex-shrink-0 relative overflow-hidden shadow-2xl p-4 flex flex-col items-center">
              <div className="w-16 h-16 rounded-xl bg-purple-500/20 border border-purple-500 mt-8 mb-4" />
              <div className="w-32 h-4 rounded-md bg-white/20 mb-2" />
              <div className="w-full h-10 rounded-lg bg-black/40 border border-white/10 mb-3 mt-8" />
              <div className="w-full h-10 rounded-lg bg-black/40 border border-white/10 mb-3" />
              <div className="absolute bottom-4 left-0 right-0 text-center"><span className="bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs px-3 py-1 rounded-full backdrop-blur-md">Gaming</span></div>
            </div>

            <div className="min-w-[240px] h-[400px] rounded-[2rem] border-[6px] border-[#222] bg-[#050505] snap-center flex-shrink-0 relative overflow-hidden shadow-2xl p-4 flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-pink-500/20 border-2 border-pink-500 mt-8 mb-4 shadow-[0_0_20px_#ec4899]" />
              <div className="w-32 h-4 rounded-full bg-white/20 mb-2" />
              <div className="w-full h-10 rounded-full bg-transparent border-2 border-pink-500/50 mb-3 mt-8 shadow-[0_0_10px_#ec489940]" />
              <div className="w-full h-10 rounded-full bg-transparent border-2 border-cyan-500/50 mb-3 shadow-[0_0_10px_#06b6d440]" />
              <div className="absolute bottom-4 left-0 right-0 text-center"><span className="bg-pink-500/20 text-pink-400 border border-pink-500/30 text-xs px-3 py-1 rounded-full backdrop-blur-md">Neon</span></div>
            </div>
          </div>
        </div>

        {/* Section D: Free vs Pro */}
        <div className="w-full py-24 bg-black/20 border-b border-white/5">
          <div className="max-w-4xl mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">Everything you need, and more with Pro</h2>
              <p className="text-muted-foreground">Upgrade anytime to unlock premium features.</p>
            </div>
            
            <div className="bg-card border border-card-border rounded-3xl overflow-hidden shadow-2xl">
              <div className="grid grid-cols-3 bg-black/40 border-b border-white/5 p-4 md:p-6">
                <div className="font-display font-bold text-base md:text-lg text-white pt-4">Feature</div>
                <div className="text-center">
                  <div className="font-display font-bold text-lg md:text-xl text-white">Free</div>
                  <div className="text-muted-foreground text-xs md:text-sm">$0/mo</div>
                </div>
                <div className="text-center relative">
                  <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,140,0,0.1),transparent)] rounded-xl pointer-events-none" />
                  <div className="flex items-center justify-center gap-1.5 md:gap-2 font-display font-bold text-lg md:text-xl text-primary">
                    <Crown className="w-4 h-4 md:w-5 md:h-5" /> Pro
                  </div>
                  <div className="text-muted-foreground text-xs md:text-sm">$19.99/mo</div>
                </div>
              </div>
              
              <div className="divide-y divide-white/5">
                {[
                  { name: "Custom username", free: true, pro: true },
                  { name: "All basic templates", free: true, pro: true },
                  { name: "Add unlimited links", free: true, pro: true },
                  { name: "Social links", free: true, pro: true },
                  { name: "Visitor analytics", free: true, pro: true },
                  { name: "Pro templates (Cyber, Gaming, Neon, Luxury)", free: false, pro: true },
                  { name: "Custom background", free: false, pro: true },
                  { name: "Custom cursor", free: false, pro: true },
                  { name: "Music player", free: false, pro: true },
                  { name: "Priority support", free: false, pro: true },
                ].map((feature, i) => (
                  <div key={i} className="grid grid-cols-3 p-4 items-center hover:bg-white/[0.02] transition-colors">
                    <div className="text-xs md:text-sm font-medium text-white/80 pr-2">{feature.name}</div>
                    <div className="flex justify-center">
                      {feature.free ? <Check className="w-4 h-4 md:w-5 md:h-5 text-green-500" /> : <div className="w-4 h-4 md:w-5 md:h-5 flex items-center justify-center text-white/20">—</div>}
                    </div>
                    <div className="flex justify-center">
                      {feature.pro ? <Check className="w-4 h-4 md:w-5 md:h-5 text-primary" /> : <div className="w-4 h-4 md:w-5 md:h-5 flex items-center justify-center text-white/20">—</div>}
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="grid grid-cols-3 p-4 md:p-6 bg-black/40 border-t border-white/5 items-center">
                <div />
                <div />
                <div className="flex justify-center">
                  <a href="https://whop.com/checkout/plan_6XzkxE9KevuWu/" target="_blank" rel="noopener noreferrer" className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-4 md:px-6 py-2 md:py-3 rounded-full w-full max-w-[160px] text-center transition-all hover:scale-105 active:scale-95 shadow-lg shadow-primary/20 text-sm md:text-base">
                    Get Pro
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section E: Bottom CTA */}
        <div className="w-full py-32 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,var(--tw-gradient-stops))] from-primary/20 via-transparent to-transparent opacity-50 pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
          
          <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
            <h2 className="text-5xl md:text-7xl font-display font-black text-white mb-6 tracking-tight">Your link. Your identity.</h2>
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">Join thousands of creators already on Venom.</p>
            
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="bg-white text-black hover:bg-gray-100 font-bold px-8 py-4 rounded-full text-lg flex items-center justify-center gap-2 mx-auto transition-all hover:scale-105 active:scale-95 shadow-xl w-full sm:w-auto"
            >
              Claim your page
            </button>
            <p className="mt-6 text-sm text-muted-foreground font-medium">Free forever. No credit card required.</p>
          </div>
        </div>

      </div>
    </Layout>
  );
}
