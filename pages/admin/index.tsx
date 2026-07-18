import { useEffect, useState, useCallback } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import {
  ShieldAlert,
  Users,
  Star,
  Ban,
  Eye,
  Search,
  Loader2,
  LogOut,
  Trash2,
  Save,
  X,
  Download,
  MousePointerClick,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

const base = import.meta.env.BASE_URL;

type Stats = {
  totalUsers: number;
  proUsers: number;
  bannedUsers: number;
  freeUsers: number;
  totalViews: number;
  totalClicks: number;
  avgViewsPerUser: number;
  signups: { date: string; count: number }[];
  templateDist: { template: string; count: number }[];
};

type AdminUser = {
  id: string;
  user_id: string;
  username: string;
  display_name: string | null;
  email: string | null;
  bio: string | null;
  avatar_url: string | null;
  is_pro: boolean;
  is_banned: boolean;
  pro_expires_at: string | null;
  views_count: number;
  created_at: string;
};

async function apiFetch(path: string, opts: RequestInit = {}) {
  const res = await fetch(`${base}api/admin/${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    ...opts,
  });
  if (res.status === 401) {
    window.location.href = `${base}admin/login`;
    throw new Error("Unauthorized");
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const [checking, setChecking] = useState(true);
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "pro" | "free" | "banned">("all");
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [selected, setSelected] = useState<AdminUser | null>(null);
  const [editBio, setEditBio] = useState("");
  const [editDisplayName, setEditDisplayName] = useState("");
  const [saving, setSaving] = useState(false);
  const limit = 20;

  useEffect(() => {
    (async () => {
      try {
        const me = await fetch(`${base}api/admin/me`, { credentials: "include" }).then((r) => r.json());
        if (!me.loggedIn) {
          setLocation("/admin/login");
          return;
        }
      } finally {
        setChecking(false);
      }
    })();
  }, [setLocation]);

  const loadStats = useCallback(async () => {
    try {
      const data = await apiFetch("stats");
      setStats(data);
    } catch (err: any) {
      toast.error(err.message);
    }
  }, []);

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true);
    try {
      const params = new URLSearchParams({ q, filter, page: String(page), limit: String(limit) });
      const data = await apiFetch(`users?${params}`);
      setUsers(data.users);
      setTotal(data.total);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoadingUsers(false);
    }
  }, [q, filter, page]);

  useEffect(() => {
    if (!checking) {
      loadStats();
    }
  }, [checking, loadStats]);

  useEffect(() => {
    if (!checking) loadUsers();
  }, [checking, loadUsers]);

  const handleLogout = async () => {
    await apiFetch("logout", { method: "POST" });
    setLocation("/admin/login");
  };

  const openUser = (u: AdminUser) => {
    setSelected(u);
    setEditBio(u.bio || "");
    setEditDisplayName(u.display_name || "");
  };

  const saveUser = async (patch: Partial<AdminUser>) => {
    if (!selected) return;
    setSaving(true);
    try {
      const updated = await apiFetch(`users/${selected.id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? { ...u, ...updated } : u)));
      setSelected((prev) => (prev ? { ...prev, ...updated } : prev));
      toast.success("Saved");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteUser = async (u: AdminUser) => {
    if (!confirm(`Permanently delete @${u.username}? This cannot be undone.`)) return;
    try {
      await apiFetch(`users/${u.id}`, { method: "DELETE" });
      setUsers((prev) => prev.filter((x) => x.id !== u.id));
      setSelected(null);
      toast.success("User deleted");
      loadStats();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0806]">
        <Loader2 className="w-6 h-6 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0806] text-white">
      <header className="border-b border-white/8 px-6 py-4 flex items-center justify-between sticky top-0 bg-[#0a0806]/95 backdrop-blur z-10">
        <div className="flex items-center gap-3">
          <ShieldAlert className="w-6 h-6 text-primary" />
          <h1 className="text-lg font-bold">Venom Admin</h1>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-white transition-colors"
        >
          <LogOut className="w-4 h-4" /> Sign out
        </button>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        {/* Stats cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <StatCard icon={Users} label="Total users" value={stats?.totalUsers ?? "—"} />
          <StatCard icon={Star} label="Pro subscribers" value={stats?.proUsers ?? "—"} accent />
          <StatCard icon={Ban} label="Banned" value={stats?.bannedUsers ?? "—"} danger />
          <StatCard icon={Eye} label="Total profile views" value={stats?.totalViews?.toLocaleString() ?? "—"} />
          <StatCard icon={MousePointerClick} label="Total link clicks" value={stats?.totalClicks?.toLocaleString() ?? "—"} />
          <StatCard icon={Users} label="Avg views/user" value={stats?.avgViewsPerUser ?? "—"} />
        </div>

        {/* Charts row */}
        {stats && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Signups chart — spans 2 cols */}
            <div className="lg:col-span-2 bg-[#0d0b08] border border-white/8 rounded-2xl p-6">
              <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-4">
                Signups — last 30 days
              </h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats.signups}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#888" }} tickFormatter={(d) => d.slice(5)} />
                    <YAxis tick={{ fontSize: 10, fill: "#888" }} allowDecimals={false} width={24} />
                    <Tooltip contentStyle={{ background: "#0d0b08", border: "1px solid #ffffff20", borderRadius: 8 }} />
                    <Line type="monotone" dataKey="count" stroke="#ff8c00" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Template distribution */}
            <div className="bg-[#0d0b08] border border-white/8 rounded-2xl p-6">
              <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-4">
                Template distribution
              </h3>
              <div className="space-y-2 overflow-y-auto max-h-56">
                {(stats.templateDist || []).map((t) => (
                  <div key={t.template} className="flex items-center gap-2">
                    <div className="text-xs text-white w-20 truncate shrink-0">{t.template}</div>
                    <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full"
                        style={{ width: `${Math.min(100, (t.count / (stats.totalUsers || 1)) * 100)}%` }}
                      />
                    </div>
                    <div className="text-xs text-muted-foreground w-8 text-right shrink-0">{t.count}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Users table */}
        <div className="bg-[#0d0b08] border border-white/8 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-white/8 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => {
                  setPage(1);
                  setQ(e.target.value);
                }}
                placeholder="Search username, name, or email..."
                className="w-full bg-black/40 border border-white/10 rounded-lg pl-9 pr-3 py-2 text-sm text-white outline-none focus:border-primary/50"
              />
            </div>
            <div className="flex gap-2">
              {(["all", "pro", "free", "banned"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => {
                    setPage(1);
                    setFilter(f);
                  }}
                  className={`px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wide transition-colors ${
                    filter === f ? "bg-primary/20 text-primary border border-primary/40" : "bg-black/30 text-muted-foreground border border-white/10 hover:text-white"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground uppercase tracking-wider border-b border-white/8">
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Bio</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Views</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {loadingUsers ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">
                      <Loader2 className="w-5 h-5 animate-spin inline" />
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <tr
                      key={u.id}
                      onClick={() => openUser(u)}
                      className="border-b border-white/5 hover:bg-white/5 cursor-pointer transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="font-medium text-white">{u.display_name || u.username}</div>
                        <div className="text-xs text-muted-foreground">@{u.username}</div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{u.email || "—"}</td>
                      <td className="px-4 py-3 max-w-[220px] truncate text-muted-foreground">{u.bio || "—"}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1.5">
                          {u.is_pro && <Badge color="primary">Pro</Badge>}
                          {u.is_banned && <Badge color="red">Banned</Badge>}
                          {!u.is_pro && !u.is_banned && <Badge color="muted">Free</Badge>}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{u.views_count ?? 0}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {u.created_at ? new Date(u.created_at).toLocaleDateString() : "—"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteUser(u);
                          }}
                          className="text-muted-foreground hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="p-4 flex items-center justify-between border-t border-white/8">
            <div className="flex items-center gap-4">
              <span className="text-xs text-muted-foreground">
                {total} user{total === 1 ? "" : "s"} · page {page} of {Math.max(1, Math.ceil(total / limit))}
              </span>
              <a
                href={`${base}api/admin/export`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-primary transition-colors"
              >
                <Download className="w-3.5 h-3.5" /> Export CSV
              </a>
            </div>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1.5 rounded-lg text-xs bg-black/30 border border-white/10 disabled:opacity-40"
              >
                Prev
              </button>
              <button
                disabled={page * limit >= total}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-lg text-xs bg-black/30 border border-white/10 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Edit drawer */}
      {selected && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4" onClick={() => setSelected(null)}>
          <div
            className="bg-[#0d0b08] border border-white/10 rounded-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">@{selected.username}</h3>
              <button onClick={() => setSelected(null)} className="text-muted-foreground hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Display name</label>
                <input
                  value={editDisplayName}
                  onChange={(e) => setEditDisplayName(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:border-primary/50"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Bio</label>
                <textarea
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  rows={3}
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:border-primary/50 resize-none"
                />
              </div>

              <button
                onClick={() => saveUser({ display_name: editDisplayName, bio: editBio })}
                disabled={saving}
                className="w-full flex items-center justify-center gap-2 bg-primary/20 hover:bg-primary/30 text-primary border border-primary/40 font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-60"
              >
                <Save className="w-4 h-4" /> Save bio & name
              </button>

              <div className="h-px bg-white/8" />

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Pro subscription</span>
                <button
                  onClick={() => saveUser({ is_pro: !selected.is_pro })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    selected.is_pro ? "bg-primary/20 text-primary border border-primary/40" : "bg-black/30 text-muted-foreground border border-white/10"
                  }`}
                >
                  {selected.is_pro ? "Revoke Pro" : "Grant Pro"}
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Profile visibility</span>
                <button
                  onClick={() => saveUser({ is_banned: !selected.is_banned })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    selected.is_banned ? "bg-red-500/20 text-red-400 border border-red-500/40" : "bg-black/30 text-muted-foreground border border-white/10"
                  }`}
                >
                  {selected.is_banned ? "Unban" : "Ban profile"}
                </button>
              </div>

              <button
                onClick={() => deleteUser(selected)}
                className="w-full flex items-center justify-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 font-semibold py-2.5 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" /> Delete user permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, accent, danger }: any) {
  return (
    <div className="bg-[#0d0b08] border border-white/8 rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-2">
        <Icon className={`w-4 h-4 ${danger ? "text-red-400" : accent ? "text-primary" : "text-muted-foreground"}`} />
        <span className="text-xs text-muted-foreground uppercase tracking-wider font-bold">{label}</span>
      </div>
      <div className="text-2xl font-bold text-white">{value}</div>
    </div>
  );
}

function Badge({ color, children }: { color: "primary" | "red" | "muted"; children: React.ReactNode }) {
  const styles = {
    primary: "bg-primary/20 text-primary border-primary/40",
    red: "bg-red-500/20 text-red-400 border-red-500/40",
    muted: "bg-white/5 text-muted-foreground border-white/10",
  };
  return <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border ${styles[color]}`}>{children}</span>;
}
