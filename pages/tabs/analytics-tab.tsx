import { useEffect, useState } from "react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Eye, MousePointerClick, TrendingUp, Globe, Link2, Crown } from "lucide-react";

const BASE = import.meta.env.BASE_URL ?? "/";

export default function AnalyticsTab({ profile }: { profile: any }) {
  const [analytics, setAnalytics] = useState<any>(null);
  const [links, setLinks] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [analyticsRes, linksRes] = await Promise.all([
          fetch(`${BASE}api/profiles/${profile.username}/analytics`).then(r => r.json()),
          fetch(`${BASE}api/profiles/${profile.username}`).then(r => r.json()),
        ]);
        setAnalytics(analyticsRes);
        setLinks(linksRes?.links || []);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [profile.username]);

  const totalClicks = links.reduce((acc: number, l: any) => acc + (l.clicks || 0), 0);
  const ctr = (analytics?.totalViews || 0) > 0
    ? Math.round((totalClicks / analytics.totalViews) * 100)
    : 0;

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map(i => <div key={i} className="h-28 bg-white/5 rounded-2xl" />)}
        </div>
        <div className="h-64 bg-white/5 rounded-2xl w-full" />
      </div>
    );
  }

  const daily = analytics?.daily ?? [];
  const countries = analytics?.countries ?? [];
  const referrers = analytics?.referrers ?? [];
  const maxCount = Math.max(...(countries.map((c: any) => c.count) || [1]), 1);

  return (
    <div className="space-y-8 pb-8">

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-black/20 border border-white/5 p-6 rounded-2xl">
          <div className="flex items-center gap-3 text-muted-foreground mb-3">
            <Eye className="w-5 h-5 text-primary" />
            <span className="font-semibold text-sm">Total Views (all time)</span>
          </div>
          <p className="text-4xl font-display font-black text-white">{(analytics?.totalViews ?? profile.views_count ?? 0).toLocaleString()}</p>
          <p className="text-xs text-muted-foreground mt-1">{(analytics?.last30Days ?? 0).toLocaleString()} in last 30 days</p>
        </div>

        <div className="bg-black/20 border border-white/5 p-6 rounded-2xl">
          <div className="flex items-center gap-3 text-muted-foreground mb-3">
            <MousePointerClick className="w-5 h-5 text-primary" />
            <span className="font-semibold text-sm">Link Clicks</span>
          </div>
          <p className="text-4xl font-display font-black text-white">{totalClicks.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground mt-1">across {links.length} link{links.length !== 1 ? "s" : ""}</p>
        </div>

        <div className="bg-black/20 border border-white/5 p-6 rounded-2xl">
          <div className="flex items-center gap-3 text-muted-foreground mb-3">
            <TrendingUp className="w-5 h-5 text-primary" />
            <span className="font-semibold text-sm">Click-Through Rate</span>
          </div>
          <p className="text-4xl font-display font-black text-white">{ctr}%</p>
          <p className="text-xs text-muted-foreground mt-1">views → link clicks</p>
        </div>
      </div>

      {/* Daily view chart — real data */}
      <div className="bg-black/20 border border-white/5 p-6 rounded-2xl">
        <h3 className="font-bold text-white mb-1 text-sm uppercase tracking-wider">Views — last 30 days</h3>
        <p className="text-xs text-muted-foreground mb-6">Real data from your profile's page_views</p>
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={daily}>
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#8a7560" }} tickFormatter={d => d.slice(5)} tickLine={false} axisLine={false} interval={4} />
              <YAxis tick={{ fontSize: 10, fill: "#8a7560" }} tickLine={false} axisLine={false} allowDecimals={false} width={24} />
              <Tooltip
                cursor={{ stroke: "rgba(255,140,0,0.2)", strokeWidth: 1 }}
                contentStyle={{ background: "#1a1209", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px" }}
                itemStyle={{ color: "#fff" }}
                labelStyle={{ color: "#8a7560", fontSize: 12 }}
              />
              <Line type="monotone" dataKey="views" stroke="#ff8c00" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Link click rankings */}
      {links.length > 0 && (
        <div className="bg-black/20 border border-white/5 p-6 rounded-2xl">
          <h3 className="font-bold text-white mb-1 text-sm uppercase tracking-wider">Top Links by Clicks</h3>
          <p className="text-xs text-muted-foreground mb-6">How often visitors click each of your links</p>
          <div className="space-y-3">
            {[...links].sort((a, b) => (b.clicks || 0) - (a.clicks || 0)).map((link: any) => {
              const maxClicks = Math.max(...links.map((l: any) => l.clicks || 0), 1);
              const pct = Math.round(((link.clicks || 0) / maxClicks) * 100);
              return (
                <div key={link.id} className="flex items-center gap-3">
                  <div className="min-w-0 w-36 shrink-0">
                    <p className="text-sm text-white font-medium truncate">{link.title}</p>
                  </div>
                  <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-xs font-bold text-muted-foreground w-16 text-right shrink-0">
                    {(link.clicks || 0).toLocaleString()} clicks
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Pro: Country & Referrer breakdown */}
      {profile.is_pro ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Countries */}
          <div className="bg-black/20 border border-white/5 p-6 rounded-2xl">
            <div className="flex items-center gap-2 mb-1">
              <Globe className="w-4 h-4 text-primary" />
              <h3 className="font-bold text-white text-sm uppercase tracking-wider">Top Countries</h3>
              <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded font-bold border border-primary/30 ml-auto">PRO</span>
            </div>
            <p className="text-xs text-muted-foreground mb-5">Last 30 days</p>
            {countries.length === 0 ? (
              <p className="text-muted-foreground text-sm">No country data yet. Check back after more visits.</p>
            ) : (
              <div className="space-y-2.5">
                {countries.slice(0, 8).map((c: any) => (
                  <div key={c.country} className="flex items-center gap-3">
                    <span className="text-sm text-white w-28 shrink-0 truncate">{c.country || "Unknown"}</span>
                    <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-primary/70 rounded-full" style={{ width: `${Math.round((c.count / maxCount) * 100)}%` }} />
                    </div>
                    <span className="text-xs text-muted-foreground w-8 text-right shrink-0">{c.count}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Referrers */}
          <div className="bg-black/20 border border-white/5 p-6 rounded-2xl">
            <div className="flex items-center gap-2 mb-1">
              <Link2 className="w-4 h-4 text-primary" />
              <h3 className="font-bold text-white text-sm uppercase tracking-wider">Top Referrers</h3>
              <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded font-bold border border-primary/30 ml-auto">PRO</span>
            </div>
            <p className="text-xs text-muted-foreground mb-5">Where your visitors come from</p>
            {referrers.length === 0 ? (
              <p className="text-muted-foreground text-sm">No referrer data yet.</p>
            ) : (
              <div className="space-y-2.5">
                {referrers.slice(0, 8).map((r: any) => {
                  const maxRef = Math.max(...referrers.map((x: any) => x.count), 1);
                  return (
                    <div key={r.referrer} className="flex items-center gap-3">
                      <span className="text-sm text-white w-28 shrink-0 truncate">{r.referrer}</span>
                      <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500/70 rounded-full" style={{ width: `${Math.round((r.count / maxRef) * 100)}%` }} />
                      </div>
                      <span className="text-xs text-muted-foreground w-8 text-right shrink-0">{r.count}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Teaser for free users */
        <div className="border border-dashed border-primary/20 rounded-2xl p-6 flex items-center gap-5 bg-primary/5">
          <div className="w-12 h-12 bg-yellow-500/10 border border-yellow-500/20 rounded-xl flex items-center justify-center shrink-0">
            <Crown className="w-6 h-6 text-yellow-500" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-white mb-1">Country & referrer breakdown — Pro only</h3>
            <p className="text-sm text-muted-foreground">See exactly which countries and websites send you the most visitors.</p>
          </div>
          <a
            href="https://whop.com/checkout/plan_6XzkxE9KevuWu/"
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 bg-primary/20 hover:bg-primary/30 text-primary font-bold px-5 py-2.5 rounded-xl text-sm transition-colors border border-primary/30"
          >
            Upgrade →
          </a>
        </div>
      )}
    </div>
  );
}
