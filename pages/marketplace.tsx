import { useState } from "react";
import { Layout } from "@/components/shared/layout";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const TEMPLATES = [
  { id: 'Onyx', name: 'Onyx', pro: false, bg: '#000000', style: 'border border-white/10' },
  { id: 'Classic', name: 'Classic', pro: false, bg: '#f5f5f5', style: 'border border-black/10' },
  { id: 'Minimal', name: 'Minimal', pro: false, bg: '#ffffff', style: 'border border-black/5' },
  { id: 'Anime', name: 'Anime', pro: false, bg: 'linear-gradient(to bottom right, #fbc2eb, #a6c1ee)', style: '' },
  { id: 'Developer', name: 'Developer', pro: false, bg: '#1e1e1e', style: 'font-mono' },
  { id: 'Streamer', name: 'Streamer', pro: false, bg: '#111111', style: 'border-t-4 border-red-500' },
  { id: 'Glass', name: 'Glass', pro: false, bg: 'linear-gradient(to bottom right, #4facfe, #00f2fe)', style: '' },
  { id: 'Cyber', name: 'Cyber', pro: true, bg: '#000000', style: 'border-l-4 border-[#00f0ff]' },
  { id: 'Gaming', name: 'Gaming', pro: true, bg: '#0a0a0a', style: 'border border-purple-500/50' },
  { id: 'Neon', name: 'Neon', pro: true, bg: '#050505', style: 'shadow-[0_0_15px_rgba(255,0,255,0.5)]' },
  { id: 'Luxury', name: 'Luxury', pro: true, bg: '#000000', style: 'border border-[#d4af37]' },
];

export default function Marketplace() {
  const [filter, setFilter] = useState<'all' | 'free' | 'pro'>('all');

  const filtered = TEMPLATES.filter(t => {
    if (filter === 'free') return !t.pro;
    if (filter === 'pro') return t.pro;
    return true;
  });

  return (
    <Layout>
      <div className="max-w-6xl w-full mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-display font-black text-white mb-4">Marketplace</h1>
          <p className="text-muted-foreground text-lg mb-8">Discover and apply beautiful themes to your profile.</p>
          
          <div className="flex items-center justify-center gap-2 bg-black/40 border border-white/5 p-1 rounded-full w-fit mx-auto">
            {['all', 'free', 'pro'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f as any)}
                className={cn(
                  "px-6 py-2 rounded-full text-sm font-bold uppercase tracking-wider transition-colors",
                  filter === f ? "bg-white/10 text-white" : "text-muted-foreground hover:text-white"
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((tpl, i) => (
            <motion.div 
              key={tpl.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-card border border-card-border rounded-3xl overflow-hidden group hover:border-primary/50 transition-colors"
            >
              <div 
                className="h-64 w-full p-6 relative"
                style={{ background: tpl.bg }}
              >
                <div className={cn("w-full h-full rounded-2xl bg-black/10 backdrop-blur-sm flex flex-col items-center justify-center gap-4 p-6 shadow-xl", tpl.style)}>
                  <div className="w-16 h-16 rounded-full bg-current opacity-20" />
                  <div className="w-32 h-4 rounded-full bg-current opacity-20" />
                  <div className="w-full h-8 rounded-lg bg-current opacity-10 mt-4" />
                  <div className="w-full h-8 rounded-lg bg-current opacity-10" />
                </div>
              </div>

              <div className="p-6 flex flex-col items-start gap-4">
                <div className="flex items-center justify-between w-full">
                  <h3 className="text-xl font-bold text-white group-hover:text-primary transition-colors">{tpl.name}</h3>
                  {tpl.pro ? (
                    <span className="bg-gradient-to-r from-amber-400 to-amber-600 text-black text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                      <Lock className="w-3 h-3" /> PRO
                    </span>
                  ) : (
                    <span className="bg-white/10 text-white text-xs font-bold px-3 py-1 rounded-full">
                      FREE
                    </span>
                  )}
                </div>
                
                <button className="w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold transition-colors">
                  Preview Theme
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
