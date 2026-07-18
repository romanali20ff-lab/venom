import { useState } from "react";
import { updateProfile } from "@/lib/profiles";
import { toast } from "sonner";
import { Plus, Trash2, ExternalLink, FolderOpen } from "lucide-react";
import { cn } from "@/lib/utils";

type Project = {
  id: string;
  title: string;
  description: string;
  url: string;
  image: string;
  tags: string;
};

function newProject(): Project {
  return { id: crypto.randomUUID(), title: '', description: '', url: '', image: '', tags: '' };
}

export default function ProjectsTab({ profile, setProfile }: { profile: any; setProfile: (p: any) => void }) {
  const [projects, setProjects] = useState<Project[]>(
    Array.isArray(profile.projects) ? profile.projects : []
  );
  const [isSaving, setIsSaving] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const add = () => {
    const p = newProject();
    setProjects(prev => [...prev, p]);
    setExpandedId(p.id);
  };

  const remove = (id: string) => setProjects(prev => prev.filter(p => p.id !== id));

  const update = (id: string, field: keyof Project, val: string) =>
    setProjects(prev => prev.map(p => p.id === id ? { ...p, [field]: val } : p));

  const save = async () => {
    setIsSaving(true);
    try {
      const updated = await updateProfile(profile.user_id, { projects });
      setProfile(updated);
      toast.success('Projects saved!');
    } catch {
      toast.error('Failed to save projects');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-muted-foreground text-sm">Showcase your work — projects appear as cards on your public profile.</p>
        </div>
        <button
          onClick={add}
          className="flex items-center gap-2 bg-primary/10 hover:bg-primary/20 border border-primary/30 text-primary font-bold px-4 py-2 rounded-xl transition-colors text-sm"
        >
          <Plus className="w-4 h-4" /> Add Project
        </button>
      </div>

      {projects.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center border border-dashed border-white/10 rounded-2xl">
          <FolderOpen className="w-10 h-10 text-muted-foreground mb-3" />
          <p className="text-muted-foreground text-sm">No projects yet. Hit "Add Project" to showcase your work.</p>
        </div>
      )}

      <div className="space-y-3">
        {projects.map((p) => (
          <div key={p.id} className="bg-black/20 border border-white/5 rounded-2xl overflow-hidden">
            {/* Header row */}
            <div
              className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-white/[0.02] transition-colors"
              onClick={() => setExpandedId(expandedId === p.id ? null : p.id)}
            >
              <span className="font-bold text-white text-sm truncate">{p.title || 'Untitled project'}</span>
              <div className="flex items-center gap-2 shrink-0">
                {p.url && (
                  <a href={p.url} target="_blank" rel="noopener noreferrer"
                    onClick={e => e.stopPropagation()}
                    className="text-muted-foreground hover:text-primary transition-colors">
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
                <button onClick={e => { e.stopPropagation(); remove(p.id); }}
                  className="text-muted-foreground hover:text-red-400 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Expanded fields */}
            {expandedId === p.id && (
              <div className="px-5 pb-5 space-y-4 border-t border-white/5 pt-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">Project Name *</label>
                    <input
                      value={p.title}
                      onChange={e => update(p.id, 'title', e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-primary/50"
                      placeholder="My Awesome Project"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">Project URL</label>
                    <input
                      value={p.url}
                      onChange={e => update(p.id, 'url', e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-primary/50"
                      placeholder="https://github.com/you/project"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">Description</label>
                  <textarea
                    value={p.description}
                    onChange={e => update(p.id, 'description', e.target.value)}
                    rows={2}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-primary/50 resize-none"
                    placeholder="A short description of what this does..."
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">Preview Image URL</label>
                    <input
                      value={p.image}
                      onChange={e => update(p.id, 'image', e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-primary/50"
                      placeholder="https://..."
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">Tags (comma-separated)</label>
                    <input
                      value={p.tags}
                      onChange={e => update(p.id, 'tags', e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-primary/50"
                      placeholder="React, TypeScript, Open Source"
                    />
                  </div>
                </div>
                {p.image && (
                  <img src={p.image} alt="preview" className="w-full h-32 object-cover rounded-xl border border-white/10"
                    onError={e => { e.currentTarget.style.display = 'none'; }} />
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {projects.length > 0 && (
        <button
          onClick={save}
          disabled={isSaving}
          className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-6 py-3 rounded-xl transition-colors disabled:opacity-50"
        >
          {isSaving ? 'Saving...' : 'Save Projects'}
        </button>
      )}
    </div>
  );
}
