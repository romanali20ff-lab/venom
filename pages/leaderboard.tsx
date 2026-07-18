import { useState } from "react";
import { useGetLeaderboard } from "@/lib/api";
import { Layout } from "@/components/shared/layout";
import { Trophy, Eye } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Link } from "wouter";

export default function Leaderboard() {
  const [page, setPage] = useState(1);
  const limit = 50;
  const { data, isLoading } = useGetLeaderboard({ limit, page });
  const leaderboard = data?.entries ?? [];
  const total = data?.total ?? 0;
  const offset = (page - 1) * limit;

  return (
    <Layout>
      <div className="max-w-4xl w-full mx-auto px-4 py-12">
        <div className="text-center mb-16">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-primary/30 shadow-[0_0_30px_rgba(255,140,0,0.2)]"
          >
            <Trophy className="w-10 h-10 text-primary" />
          </motion.div>
          <h1 className="text-4xl md:text-5xl font-display font-black text-white mb-4">Top Profiles</h1>
          <p className="text-muted-foreground text-lg">The most viewed pages on Venom.{total > 0 && ` ${total.toLocaleString()} profiles ranked.`}</p>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1,2,3,4,5].map(i => (
              <div key={i} className="h-20 bg-white/5 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {leaderboard.map((entry, idx) => {
                const rank = offset + idx + 1;
                return (
                  <motion.div
                    key={entry.username}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                  >
                    <Link href={`/${entry.username}`}>
                      <div className={cn(
                        "flex items-center gap-4 p-4 rounded-2xl border transition-all cursor-pointer group",
                        rank === 1 ? "bg-gradient-to-r from-amber-500/10 to-transparent border-amber-500/30 hover:border-amber-500/50" :
                        rank === 2 ? "bg-gradient-to-r from-gray-300/10 to-transparent border-gray-300/30 hover:border-gray-300/50" :
                        rank === 3 ? "bg-gradient-to-r from-amber-700/10 to-transparent border-amber-700/30 hover:border-amber-700/50" :
                        "bg-black/20 border-white/5 hover:border-white/20 hover:bg-white/5"
                      )}>
                        <div className={cn(
                          "w-10 text-center font-display font-black text-xl shrink-0",
                          rank === 1 ? "text-amber-500" :
                          rank === 2 ? "text-gray-300" :
                          rank === 3 ? "text-amber-700" :
                          "text-muted-foreground"
                        )}>
                          #{rank}
                        </div>
                        
                        <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 bg-white/10">
                          {entry.avatar_url ? (
                            <img src={entry.avatar_url} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center font-bold text-white">
                              {(entry.display_name || entry.username).charAt(0).toUpperCase()}
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white text-lg truncate group-hover:text-primary transition-colors">
                              {entry.display_name || entry.username}
                            </span>
                            {entry.is_pro && (
                              <span className="bg-primary/20 text-primary text-[10px] uppercase font-bold px-1.5 py-0.5 rounded">Pro</span>
                            )}
                          </div>
                          <span className="text-sm text-muted-foreground truncate block">@{entry.username}</span>
                        </div>

                        <div className="flex items-center gap-2 text-white bg-black/40 px-4 py-2 rounded-xl border border-white/5 shrink-0">
                          <Eye className="w-4 h-4 text-primary" />
                          <span className="font-bold font-mono">{(entry.views_count || 0).toLocaleString()}</span>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>

            {/* Pagination */}
            {total > limit && (
              <div className="flex items-center justify-center gap-4 mt-10">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage(p => p - 1)}
                  className="px-5 py-2 rounded-xl bg-white/5 border border-white/10 text-sm font-bold disabled:opacity-40 hover:bg-white/10 transition-colors"
                >
                  ← Prev
                </button>
                <span className="text-muted-foreground text-sm">
                  Page {page} of {Math.ceil(total / limit)}
                </span>
                <button
                  disabled={page * limit >= total}
                  onClick={() => setPage(p => p + 1)}
                  className="px-5 py-2 rounded-xl bg-white/5 border border-white/10 text-sm font-bold disabled:opacity-40 hover:bg-white/10 transition-colors"
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}
