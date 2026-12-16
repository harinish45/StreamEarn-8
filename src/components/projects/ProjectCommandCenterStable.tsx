'use client';

import { FormEvent, ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Archive,
  Check,
  Edit3,
  ExternalLink,
  FolderGit2,
  Github,
  Lightbulb,
  Lock,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { Header } from '@/components/header';
import { BeamSearch } from '@/components/ui/beam-search';

type Project = {
  id: string;
  name: string;
  description?: string;
  status: string;
  priority?: string;
  progress?: number;
  nextAction?: string;
  people?: string[];
  organization?: string;
  role?: string;
  phase?: string;
  repository?: string;
  liveUrl?: string;
  techStack?: string[];
  updatedAt?: string;
  createdAt?: string;
  source?: 'db' | 'github';
  language?: string;
  isPrivate?: boolean;
};

type Form = {
  name: string;
  description: string;
  status: string;
  priority: string;
  progress: string;
  nextAction: string;
  phase: string;
  organization: string;
  role: string;
  people: string;
  techStack: string;
  repository: string;
  liveUrl: string;
  notes: string;
};

type Idea = { id: string; name: string; description: string; created_at?: string; updated_at?: string };
type GitHubRepo = { id: string; name: string; url: string; description: string; updatedAt: string; language: string; isPrivate?: boolean };

const blank: Form = {
  name: '',
  description: '',
  status: 'planning',
  priority: 'P1',
  progress: '0',
  nextAction: '',
  phase: '',
  organization: '',
  role: '',
  people: '',
  techStack: '',
  repository: '',
  liveUrl: '',
  notes: '',
};

const statuses = [
  ['idea', 'Idea'],
  ['planning', 'Planning'],
  ['in-progress', 'In progress'],
  ['blocked', 'Blocked'],
  ['testing', 'Testing'],
  ['completed', 'Completed'],
  ['archived', 'Archived'],
] as const;

const priorities = [
  ['P0', 'Critical'],
  ['P1', 'High'],
  ['P2', 'Medium'],
  ['P3', 'Low'],
] as const;

const statusLabel = (s: string) => statuses.find((x) => x[0] === s)?.[1] || 'In progress';
const priorityLabel = (s?: string) => priorities.find((x) => x[0] === s)?.[1] || 'Medium';

const statusTone = (s: string) =>
  ({
    idea: 'border-amber-400/35 bg-amber-400/10 text-amber-200',
    planning: 'border-sky-400/35 bg-sky-400/10 text-sky-200',
    'in-progress': 'border-emerald-400/35 bg-emerald-400/10 text-emerald-200',
    blocked: 'border-rose-400/35 bg-rose-400/10 text-rose-200',
    testing: 'border-violet-400/35 bg-violet-400/10 text-violet-200',
    completed: 'border-teal-400/35 bg-teal-400/10 text-teal-200',
    archived: 'border-border bg-muted text-muted-foreground',
  }[s] || 'border-border bg-muted text-foreground');

const hash = (value: string) => {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

const accentFor = (value: string) => {
  const h = hash(value) % 360;
  return `linear-gradient(135deg, hsl(${h} 70% 52% / 0.9), hsl(${(h + 42) % 360} 68% 36% / 0.9))`;
};

const normRepoKey = (value?: string) =>
  (value || '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\/(www\.)?github\.com\//, '')
    .replace(/\.git$/, '')
    .replace(/\/+$/, '');

const repoSlug = (value?: string) => {
  const key = normRepoKey(value);
  return key.includes('/') ? key.split('/').pop() || key : key;
};

const when = (d?: string) => {
  const v = d ? new Date(d) : null;
  if (!v || Number.isNaN(v.getTime())) return 'Recent';
  const n = Math.max(0, (Date.now() - v.getTime()) / 1000);
  if (n < 60) return 'just now';
  if (n < 3600) return `${Math.floor(n / 60)}m ago`;
  if (n < 86400) return `${Math.floor(n / 3600)}h ago`;
  if (n < 604800) return `${Math.floor(n / 86400)}d ago`;
  return v.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const normalize = (r: any): Project => ({
  id: String(r.id),
  name: r.name || 'Untitled project',
  description: r.description || '',
  status: r.status || 'idea',
  priority: r.priority || 'P2',
  progress: Number(r.progress || 0),
  nextAction: r.nextAction ?? r.next_action ?? '',
  people: Array.isArray(r.people) ? r.people : [],
  organization: r.organization || '',
  role: r.role || '',
  phase: r.phase || '',
  repository: r.repository || '',
  liveUrl: r.liveUrl ?? r.live_url ?? '',
  techStack: Array.isArray(r.techStack) ? r.techStack : Array.isArray(r.tech_stack) ? r.tech_stack : [],
  updatedAt: r.updatedAt ?? r.updated_at ?? r.createdAt ?? r.created_at,
  createdAt: r.createdAt ?? r.created_at,
  source: 'db',
});

const toForm = (p: Project): Form => ({
  name: p.name,
  description: p.description || '',
  status: p.status,
  priority: p.priority || 'P1',
  progress: String(p.progress || 0),
  nextAction: p.nextAction || '',
  phase: p.phase || '',
  organization: p.organization || '',
  role: p.role || '',
  people: (p.people || []).join(', '),
  techStack: (p.techStack || []).join(', '),
  repository: p.repository || '',
  liveUrl: p.liveUrl || '',
  notes: '',
});

async function jsonFetch(url: string, init?: RequestInit) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const r = await fetch(url, { ...init, cache: 'no-store', credentials: 'same-origin', signal: controller.signal });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d?.error || `Request failed (${r.status})`);
    return d;
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') throw new Error('Request timed out. Please try again.');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

function StatusMenu({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative" onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex h-8 min-w-[116px] items-center justify-between gap-2 rounded-lg border px-2.5 text-xs font-medium transition ${statusTone(value)} ${disabled ? 'opacity-60' : ''}`}
      >
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          {statusLabel(value)}
        </span>
        <span className="text-[10px] opacity-70">▾</span>
      </button>
      {open && (
        <div className="absolute left-0 top-[calc(100%+6px)] z-[80] w-44 overflow-hidden rounded-xl border bg-popover p-1 shadow-2xl">
          {statuses.map(([key, text]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setOpen(false);
                onChange(key);
              }}
              className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition hover:bg-accent ${key === value ? 'bg-accent font-semibold text-foreground' : 'text-muted-foreground'}`}
            >
              <span>{text}</span>
              {key === value && <Check className="h-3.5 w-3.5 text-primary" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-muted-foreground">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border bg-background px-3 py-2 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary/60 focus:ring-2 focus:ring-primary/15"
      />
    </label>
  );
}

function TextArea({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-muted-foreground">{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={3}
        className="w-full resize-y rounded-lg border bg-background px-3 py-2 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary/60 focus:ring-2 focus:ring-primary/15"
      />
    </label>
  );
}

function Modal({
  title,
  onClose,
  children,
  wide = false,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className={`max-h-[90vh] w-full ${wide ? 'max-w-3xl' : 'max-w-xl'} overflow-auto rounded-2xl border bg-card font-sans shadow-2xl`}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-card/95 px-5 py-4 backdrop-blur">
          <h3 className="text-base font-semibold text-foreground">{title}</h3>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function IdeasWorkspace({ ideas, onClose, onCreate }: { ideas: Idea[]; onClose: () => void; onCreate: () => void }) {
  return (
    <Modal title={`Idea Vault · ${ideas.length} saved`} onClose={onClose} wide>
      <div className="flex items-center justify-between gap-3 border-b pb-4">
        <p className="text-sm text-muted-foreground">Capture rough concepts separately before promoting them into tracked projects.</p>
        <button
          type="button"
          onClick={onCreate}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground"
        >
          <Plus className="h-3.5 w-3.5" /> New Idea
        </button>
      </div>
      {ideas.length ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {ideas.map((i) => (
            <article key={i.id} className="rounded-xl border bg-background/60 p-4">
              <div className="flex items-start gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Lightbulb className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-sm font-semibold">{i.name}</h4>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{i.description || 'No description provided.'}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-xl border border-dashed p-10 text-center">
          <Lightbulb className="mx-auto mb-3 h-7 w-7 text-muted-foreground" />
          <div className="text-sm font-medium">No ideas yet</div>
          <div className="mt-1 text-xs text-muted-foreground">Create your first idea to keep it safe here.</div>
        </div>
      )}
    </Modal>
  );
}

export default function ProjectCommandCenterStable({ initialProjects = [] }: { initialProjects?: Project[] }) {
  const hydratedProjects = useMemo(() => initialProjects.map(normalize), [initialProjects]);
  const [projects, setProjects] = useState<Project[]>(hydratedProjects);
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [loading, setLoading] = useState(false);
  const [repoLoading, setRepoLoading] = useState(true);
  const [lastSynced, setLastSynced] = useState<string>('');
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [stage, setStage] = useState('all');
  const [selected, setSelected] = useState<Project | null>(null);
  const [membersFor, setMembersFor] = useState<Project | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [ideasOpen, setIdeasOpen] = useState(false);
  const [createIdeaOpen, setCreateIdeaOpen] = useState(false);
  const [form, setForm] = useState<Form>(blank);
  const [ideaForm, setIdeaForm] = useState({ name: '', description: '' });
  const [saving, setSaving] = useState(false);
  const [statusSaving, setStatusSaving] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await jsonFetch('/api/projects');
      setProjects(Array.isArray(d) ? d.map(normalize) : []);
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load projects');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadIdeas = useCallback(async () => {
    try {
      const d = await jsonFetch('/api/project-ideas');
      setIdeas(Array.isArray(d) ? d : []);
    } catch {
      setIdeas([]);
    }
  }, []);

  const loadRepos = useCallback(async () => {
    setRepoLoading(true);
    try {
      const d = await jsonFetch('/api/github/repos');
      if (Array.isArray(d)) {
        setRepos(d);
        setLastSynced(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      }
    } catch {
      // keep previous repos on transient error
    } finally {
      setRepoLoading(false);
    }
  }, []);

  const openMembers = useCallback(async (p: Project) => {
    setMembersFor({ ...p, people: [] });
    try {
      const rows = await jsonFetch('/api/projects/people?projectId=' + encodeURIComponent(p.id));
      setMembersFor({
        ...p,
        people: Array.isArray(rows) ? rows.map((x: any) => String(x?.name || '').trim()).filter(Boolean) : [],
      });
    } catch {
      setMembersFor({ ...p, people: [] });
    }
  }, []);

  useEffect(() => {
    if (!hydratedProjects.length) void load();
    void loadIdeas();
    void loadRepos();
    const timer = window.setInterval(() => void loadRepos(), 60000);
    const onFocus = () => {
      if (document.visibilityState === 'visible') void loadRepos();
    };
    document.addEventListener('visibilitychange', onFocus);
    window.addEventListener('focus', onFocus);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onFocus);
      window.removeEventListener('focus', onFocus);
    };
  }, [hydratedProjects.length, load, loadIdeas, loadRepos]);

  // Single unified list: DB projects merged with every GitHub repository (zero duplicates).
  const unifiedProjects = useMemo<Project[]>(() => {
    const dbActive = projects.filter((p) => p.status !== 'archived');
    const seenRepoKeys = new Set<string>();
    const seenNames = new Set<string>();
    const repoByKey = new Map<string, GitHubRepo>();

    for (const r of repos) {
      repoByKey.set(normRepoKey(r.url), r);
      repoByKey.set(r.name.toLowerCase(), r);
    }

    const merged: Project[] = dbActive.map((p) => {
      const key = normRepoKey(p.repository);
      const slug = repoSlug(p.repository);
      const nameKey = p.name.trim().toLowerCase();
      const matched = repoByKey.get(key) || repoByKey.get(slug) || repoByKey.get(nameKey);

      if (key) seenRepoKeys.add(key);
      if (slug) seenRepoKeys.add(slug);
      if (matched) {
        seenRepoKeys.add(normRepoKey(matched.url));
        seenNames.add(matched.name.toLowerCase());
      }
      seenNames.add(nameKey);

      return {
        ...p,
        repository: p.repository || matched?.url || '',
        description: p.description || matched?.description || '',
        language: matched?.language || p.techStack?.[0] || '',
        updatedAt:
          matched?.updatedAt && (!p.updatedAt || new Date(matched.updatedAt) > new Date(p.updatedAt))
            ? matched.updatedAt
            : p.updatedAt,
        source: 'db',
      };
    });

    for (const r of repos) {
      const key = normRepoKey(r.url);
      const nameKey = r.name.trim().toLowerCase();
      if (seenRepoKeys.has(key) || seenRepoKeys.has(nameKey) || seenNames.has(nameKey)) continue;
      merged.push({
        id: `gh-${r.id}`,
        name: r.name,
        description: r.description || (r.language ? `${r.language} repository synced from GitHub.` : 'Synced automatically from GitHub.'),
        status: 'in-progress',
        priority: 'P2',
        progress: 100,
        repository: r.url,
        techStack: r.language ? [r.language] : [],
        language: r.language || '',
        updatedAt: r.updatedAt,
        source: 'github',
        isPrivate: Boolean(r.isPrivate),
        organization: 'GitHub · harinish45',
      });
    }

    return merged.sort((a, b) => {
      const ta = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
      const tb = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
      return tb - ta;
    });
  }, [projects, repos]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return unifiedProjects
      .filter((p) => stage === 'all' || p.status === stage)
      .filter(
        (p) =>
          !q ||
          [p.name, p.description, p.organization, p.role, p.phase, p.nextAction, p.language, ...(p.people || []), ...(p.techStack || [])]
            .join(' ')
            .toLowerCase()
            .includes(q),
      );
  }, [unifiedProjects, stage, query]);

  const stats = useMemo(() => {
    const total = unifiedProjects.length;
    const synced = unifiedProjects.filter((p) => Boolean(p.repository)).length;
    const active = unifiedProjects.filter((p) => p.status === 'in-progress').length;
    const avgProgress = total
      ? Math.round(unifiedProjects.reduce((sum, p) => sum + Math.min(100, Math.max(0, Number(p.progress || 0))), 0) / total)
      : 0;
    return { total, synced, active, avgProgress };
  }, [unifiedProjects]);

  const setF = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  const quickStatus = async (p: Project, nextStatus: string) => {
    if (p.source === 'github') {
      // Promote GitHub repo into DB when user edits its status
      setForm({ ...toForm(p), status: nextStatus });
      setCreateOpen(true);
      return;
    }
    if (p.status === nextStatus || statusSaving === p.id) return;
    const previous = p.status;
    const previousUpdated = p.updatedAt;
    const stamp = new Date().toISOString();
    setStatusSaving(p.id);
    setError('');
    setProjects((xs) => xs.map((x) => (x.id === p.id ? { ...x, status: nextStatus, updatedAt: stamp } : x)));
    try {
      const d = await jsonFetch(`/api/projects/${p.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const saved = normalize({ ...p, ...d, status: nextStatus, updatedAt: d?.updatedAt ?? d?.updated_at ?? stamp });
      setProjects((xs) => xs.map((x) => (x.id === p.id ? saved : x)));
      if (selected?.id === p.id) setSelected(saved);
    } catch (e) {
      setProjects((xs) => xs.map((x) => (x.id === p.id ? { ...x, status: previous, updatedAt: previousUpdated } : x)));
      setError(e instanceof Error ? e.message : 'Unable to update status');
    } finally {
      setStatusSaving(null);
    }
  };

  const create = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    const body = {
      ...form,
      name: form.name.trim(),
      progress: Math.min(100, Math.max(0, Number(form.progress) || 0)),
      people: form.people.split(',').map((x) => x.trim()).filter(Boolean),
      techStack: form.techStack.split(',').map((x) => x.trim()).filter(Boolean),
      notes: form.notes.split(/\r?\n/).map((x) => x.trim()).filter(Boolean),
    };
    if (!body.name) {
      setError('Project name is required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const p = normalize(
        await jsonFetch('/api/projects', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        }),
      );
      setProjects((x) => [p, ...x.filter((v) => v.id !== p.id)]);
      setCreateOpen(false);
      setForm(blank);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Project could not be saved');
    } finally {
      setSaving(false);
    }
  };

  const edit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected || saving) return;
    setSaving(true);
    setError('');
    try {
      const d = await jsonFetch(`/api/projects/${selected.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          description: form.description,
          status: form.status,
          priority: form.priority,
          progress: Number(form.progress) || 0,
          nextAction: form.nextAction,
          phase: form.phase,
        }),
      });
      const p = normalize({ ...selected, ...d, people: selected.people, techStack: selected.techStack });
      setProjects((x) => x.map((v) => (v.id === p.id ? p : v)));
      setSelected(p);
      setEditOpen(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to update project');
    } finally {
      setSaving(false);
    }
  };

  const archive = async () => {
    if (!selected || !confirm(`Archive “${selected.name}”?`)) return;
    try {
      await jsonFetch('/api/projects/archive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: selected.id }),
      });
      setProjects((x) => x.filter((p) => p.id !== selected.id));
      setSelected(null);
      setEditOpen(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to archive project');
    }
  };

  const remove = async () => {
    if (!selected || !confirm(`Delete “${selected.name}” permanently?`)) return;
    try {
      await jsonFetch(`/api/projects/${selected.id}`, { method: 'DELETE' });
      setProjects((x) => x.filter((p) => p.id !== selected.id));
      setSelected(null);
      setEditOpen(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to delete project');
    }
  };

  const saveIdea = async (e: FormEvent) => {
    e.preventDefault();
    if (!ideaForm.name.trim() || saving) return;
    setSaving(true);
    setError('');
    try {
      const d = await jsonFetch('/api/project-ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: ideaForm.name.trim(), description: ideaForm.description.trim() }),
      });
      setIdeas((x) => [d, ...x]);
      setIdeaForm({ name: '', description: '' });
      setCreateIdeaOpen(false);
      setIdeasOpen(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Idea could not be saved');
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (p: Project) => {
    if (p.source === 'github') {
      setForm(toForm({ ...p, organization: 'GitHub · harinish45' }));
      setCreateOpen(true);
      return;
    }
    setSelected(p);
    setForm(toForm(p));
    setEditOpen(true);
  };

  const exportCsv = () => {
    const esc = (v: any) => `"${String(v ?? '').replaceAll('"', '""')}"`;
    const rows = unifiedProjects.map((p) =>
      [p.name, statusLabel(p.status), priorityLabel(p.priority), p.progress || 0, p.language || '', p.repository || '', p.liveUrl || '']
        .map(esc)
        .join(','),
    );
    const blob = new Blob([['Name,Status,Priority,Progress,Language,Repository,Live URL', ...rows].join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `streamearn-projects-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <>
      <Header showSidebarTrigger />
      <main className="mx-auto w-full max-w-[1440px] space-y-5 px-3 pb-16 pt-4 font-sans text-foreground sm:px-5 lg:px-7">
        {/* High-Importance Command Center Hero — matches Planner clean Inter sans font */}
        <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                <FolderGit2 className="h-3.5 w-3.5" />
                Project Command Center
              </div>
              <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">All your builds in one place</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Every GitHub repository is merged directly into this list—no duplicates. Track status, links, and progress in real time.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void loadRepos()}
                disabled={repoLoading}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border bg-background px-3 text-xs font-medium text-muted-foreground transition hover:border-primary/40 hover:text-foreground"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${repoLoading ? 'animate-spin' : ''}`} />
                {lastSynced ? `Synced ${lastSynced}` : 'Sync GitHub'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIdeasOpen(true);
                  setCreateIdeaOpen(false);
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border bg-background px-3 text-xs font-medium transition hover:border-primary/40"
              >
                <Lightbulb className="h-3.5 w-3.5 text-primary" />
                Ideas <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">{ideas.length}</span>
              </button>
              <button
                type="button"
                onClick={exportCsv}
                className="inline-flex h-9 items-center rounded-lg border bg-background px-3 text-xs font-medium text-muted-foreground transition hover:text-foreground"
              >
                Export CSV
              </button>
              <button
                type="button"
                onClick={() => {
                  setForm(blank);
                  setError('');
                  setCreateOpen(true);
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-xs font-semibold text-primary-foreground shadow-sm transition hover:brightness-110"
              >
                <Plus className="h-3.5 w-3.5" /> New Project
              </button>
            </div>
          </div>

          {/* KPI Strip */}
          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {[
              { label: 'Total Projects', value: stats.total, hint: 'Unified & deduplicated' },
              { label: 'GitHub Linked', value: stats.synced, hint: 'Auto-synced · harinish45' },
              { label: 'Active Builds', value: stats.active, hint: 'Currently in progress' },
              { label: 'Avg Progress', value: `${stats.avgProgress}%`, hint: 'Across all entries' },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl border bg-background/70 px-3.5 py-3">
                <div className="text-[11px] font-medium text-muted-foreground">{stat.label}</div>
                <div className="mt-1 text-2xl font-bold tracking-tight">{stat.value}</div>
                <div className="mt-0.5 text-[11px] text-muted-foreground">{stat.hint}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Filter & Search Bar */}
        <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {[
              ['all', 'All'],
              ['in-progress', 'In progress'],
              ['planning', 'Planning'],
              ['testing', 'Testing'],
              ['completed', 'Completed'],
            ].map(([k, t]) => {
              const count = k === 'all' ? unifiedProjects.length : unifiedProjects.filter((p) => p.status === k).length;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setStage(k)}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition ${
                    stage === k ? 'border-primary/40 bg-primary/10 text-primary' : 'bg-card text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {t}
                  <span className="text-[11px] opacity-70">{count}</span>
                </button>
              );
            })}
          </div>
          <div className="w-full sm:w-80">
            <BeamSearch
              value={query}
              onChange={setQuery}
              placeholder="Filter projects or repos…"
            />
          </div>
        </section>

        {error && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
            <span>{error}</span>
            <button onClick={() => setError('')} className="rounded p-1 hover:bg-red-500/15">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Unified Projects List */}
        <section className="space-y-2.5">
          {loading && !unifiedProjects.length ? (
            <div className="space-y-2.5">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-20 animate-pulse rounded-xl border bg-card" />
              ))}
            </div>
          ) : visible.length ? (
            visible.map((p) => {
              const progress = Math.min(100, Math.max(0, Number(p.progress || 0)));
              return (
                <article
                  key={p.id}
                  onClick={() => openEdit(p)}
                  className="group cursor-pointer rounded-xl border bg-card px-4 py-3.5 transition hover:border-primary/40 hover:shadow-md"
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-center">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <div
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white shadow-sm"
                        style={{ background: accentFor(p.name) }}
                      >
                        {p.source === 'github' ? <Github className="h-4.5 w-4.5" /> : p.name.slice(0, 1).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate text-sm font-semibold text-foreground">{p.name}</h3>
                          {p.language && (
                            <span className="rounded-md border bg-muted/60 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                              {p.language}
                            </span>
                          )}
                          {p.isPrivate && (
                            <span className="inline-flex items-center gap-1 rounded-md border border-amber-400/35 bg-amber-400/10 px-1.5 py-0.5 text-[10px] font-medium text-amber-300">
                              <Lock className="h-2.5 w-2.5" /> Private
                            </span>
                          )}
                          {p.source === 'github' && !p.isPrivate && (
                            <span className="inline-flex items-center gap-1 rounded-md border border-primary/25 bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                              <Sparkles className="h-2.5 w-2.5" /> GitHub
                            </span>
                          )}
                          <span className="text-[11px] text-muted-foreground">Updated {when(p.updatedAt)}</span>
                        </div>
                        <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                          {p.description || 'No description provided.'}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 md:shrink-0" onClick={(e) => e.stopPropagation()}>
                      <div className="hidden w-28 sm:block">
                        <div className="mb-1 flex items-center justify-between text-[11px] text-muted-foreground">
                          <span>Progress</span>
                          <span className="font-semibold text-foreground">{progress}%</span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                          <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${progress}%` }} />
                        </div>
                      </div>

                      <StatusMenu value={p.status} onChange={(v) => void quickStatus(p, v)} disabled={statusSaving === p.id} />

                      {p.source === 'db' && (
                        <button
                          type="button"
                          onClick={() => void openMembers(p)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border bg-background px-2.5 text-xs text-muted-foreground hover:text-foreground"
                        >
                          <Users className="h-3.5 w-3.5" /> {p.people?.length || 0}
                        </button>
                      )}

                      {p.repository && (
                        <a
                          href={p.repository}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-8 items-center gap-1 rounded-lg border bg-background px-2.5 text-xs font-medium text-foreground transition hover:border-primary/40"
                        >
                          <Github className="h-3.5 w-3.5" /> Repo
                        </a>
                      )}
                      {p.liveUrl && (
                        <a
                          href={p.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-8 items-center gap-1 rounded-lg border bg-background px-2.5 text-xs font-medium text-foreground transition hover:border-primary/40"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> Live
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border bg-background px-2.5 text-xs text-muted-foreground hover:text-foreground"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> {p.source === 'github' ? 'Track' : 'Edit'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="rounded-xl border border-dashed bg-card/50 p-12 text-center text-sm text-muted-foreground">
              No projects or repositories match this filter.
            </div>
          )}
        </section>
      </main>

      {membersFor && (
        <Modal title={`${membersFor.name} · Members`} onClose={() => setMembersFor(null)}>
          <div className="space-y-2">
            {membersFor.people?.length ? (
              membersFor.people.map((name, i) => (
                <div key={`${name}-${i}`} className="flex items-center gap-3 rounded-lg border bg-background px-3 py-2.5 text-sm">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                    {name.trim().charAt(0).toUpperCase()}
                  </span>
                  {name}
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-dashed p-6 text-center text-xs text-muted-foreground">
                No members are recorded for this project.
              </div>
            )}
          </div>
        </Modal>
      )}

      {ideasOpen && !createIdeaOpen && (
        <IdeasWorkspace ideas={ideas} onClose={() => setIdeasOpen(false)} onCreate={() => setCreateIdeaOpen(true)} />
      )}

      {createIdeaOpen && (
        <Modal title="Create Idea" onClose={() => setCreateIdeaOpen(false)}>
          <form onSubmit={saveIdea} className="space-y-4">
            <TextField label="Name" value={ideaForm.name} onChange={(v) => setIdeaForm((f) => ({ ...f, name: v }))} placeholder="Idea name" />
            <TextArea label="Description" value={ideaForm.description} onChange={(v) => setIdeaForm((f) => ({ ...f, description: v }))} placeholder="What is the idea?" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setCreateIdeaOpen(false)} className="rounded-lg border px-3.5 py-2 text-xs font-medium">
                Cancel
              </button>
              <button disabled={saving} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground">
                {saving ? 'Saving…' : 'Save Idea'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {createOpen && (
        <Modal title="Save Project" onClose={() => setCreateOpen(false)} wide>
          <form onSubmit={create} className="space-y-4">
            <div className="grid gap-3 md:grid-cols-2">
              <TextField label="Name" value={form.name} onChange={(v) => setF('name', v)} placeholder="Project name" />
              <TextField label="Organization" value={form.organization} onChange={(v) => setF('organization', v)} placeholder="Company or GitHub user" />
            </div>
            <TextArea label="Description" value={form.description} onChange={(v) => setF('description', v)} placeholder="What are you building?" />
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Status</span>
                <StatusMenu value={form.status} onChange={(v) => setF('status', v)} />
              </div>
              <label>
                <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Priority</span>
                <select
                  value={form.priority}
                  onChange={(e) => setF('priority', e.target.value)}
                  className="h-9 w-full rounded-lg border bg-background px-3 text-sm outline-none"
                >
                  {priorities.map(([k, t]) => (
                    <option key={k} value={k}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>
              <TextField label="Progress %" value={form.progress} onChange={(v) => setF('progress', v)} type="number" />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <TextField label="Next Action" value={form.nextAction} onChange={(v) => setF('nextAction', v)} placeholder="Next concrete step" />
              <TextField label="Phase" value={form.phase} onChange={(v) => setF('phase', v)} placeholder="Current phase" />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <TextField label="Members" value={form.people} onChange={(v) => setF('people', v)} placeholder="Names, comma-separated" />
              <TextField label="Tech Stack" value={form.techStack} onChange={(v) => setF('techStack', v)} placeholder="Next.js, TypeScript, Neon" />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <TextField label="Repository" value={form.repository} onChange={(v) => setF('repository', v)} placeholder="https://github.com/..." />
              <TextField label="Live URL" value={form.liveUrl} onChange={(v) => setF('liveUrl', v)} placeholder="https://..." />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setCreateOpen(false)} className="rounded-lg border px-3.5 py-2 text-xs font-medium">
                Cancel
              </button>
              <button disabled={saving} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground">
                {saving ? 'Saving…' : 'Save Project'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {editOpen && selected && (
        <Modal title={`Edit · ${selected.name}`} onClose={() => setEditOpen(false)} wide>
          <form onSubmit={edit} className="space-y-4">
            <div className="grid gap-3 md:grid-cols-2">
              <TextField label="Name" value={form.name} onChange={(v) => setF('name', v)} />
              <TextField label="Organization" value={form.organization} onChange={(v) => setF('organization', v)} />
            </div>
            <TextArea label="Description" value={form.description} onChange={(v) => setF('description', v)} />
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Status</span>
                <StatusMenu value={form.status} onChange={(v) => setF('status', v)} />
              </div>
              <label>
                <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Priority</span>
                <select
                  value={form.priority}
                  onChange={(e) => setF('priority', e.target.value)}
                  className="h-9 w-full rounded-lg border bg-background px-3 text-sm outline-none"
                >
                  {priorities.map(([k, t]) => (
                    <option key={k} value={k}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>
              <TextField label="Progress %" value={form.progress} onChange={(v) => setF('progress', v)} type="number" />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <TextField label="Next Action" value={form.nextAction} onChange={(v) => setF('nextAction', v)} />
              <TextField label="Phase" value={form.phase} onChange={(v) => setF('phase', v)} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4">
              <div className="flex gap-2">
                <button type="button" onClick={archive} className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs text-muted-foreground hover:bg-accent">
                  <Archive className="h-3.5 w-3.5" /> Archive
                </button>
                <button type="button" onClick={remove} className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10">
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setEditOpen(false)} className="rounded-lg border px-3.5 py-2 text-xs font-medium">
                  Cancel
                </button>
                <button disabled={saving} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground">
                  {saving ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
