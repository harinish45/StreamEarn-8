'use client';

import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bot, Send, ShieldCheck, Sparkles, X } from 'lucide-react';
import { openGlobalSearch } from '@/components/global-command-palette';
import type { CharacterThemeData } from '@/lib/characters-3d/themes';

type ChatMessage = {
  id: string;
  role: 'assistant' | 'user';
  text: string;
};

type PlannerTask = {
  id: string;
  title: string;
  status?: string;
  priority?: string;
  date?: string;
  done?: boolean;
  deleted?: boolean;
};

type ProjectItem = {
  id: string;
  name: string;
  status?: string;
  progress?: number;
  nextAction?: string;
};

type RepoItem = {
  id: string;
  name: string;
  isPrivate?: boolean;
};

type SchedulerItem = {
  id: string;
  title: string;
  category?: string;
  published_at?: string;
};

const LOCAL_PLANNER_KEY = 'streamearn-planner-offline-v1';

interface PetAIAssistantProps {
  character: CharacterThemeData;
  onClose: () => void;
  onUserActivity: () => void;
}

export function PetAIAssistant({ character, onClose, onUserActivity }: PetAIAssistantProps) {
  const router = useRouter();
  const [input, setInput] = useState('');
  const [loadingSnapshot, setLoadingSnapshot] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [snapshot, setSnapshot] = useState<{
    pendingTasks: PlannerTask[];
    projects: ProjectItem[];
    repos: RepoItem[];
    news: SchedulerItem[];
    internships: SchedulerItem[];
  }>({
    pendingTasks: [],
    projects: [],
    repos: [],
    news: [],
    internships: [],
  });
  const endRef = useRef<HTMLDivElement>(null);

  const loadWorkspaceSnapshot = useCallback(async () => {
    setLoadingSnapshot(true);
    let pendingTasks: PlannerTask[] = [];
    let projects: ProjectItem[] = [];
    let repos: RepoItem[] = [];
    let news: SchedulerItem[] = [];
    let internships: SchedulerItem[] = [];

    // 1. Live Planner tasks (cloud + offline localStorage fallback)
    try {
      const res = await fetch('/api/planner', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        const tasks: PlannerTask[] = Array.isArray(data?.tasks) ? data.tasks : [];
        pendingTasks = tasks.filter((t) => !t.done && !t.deleted && t.status !== 'Done');
      }
    } catch {
      // ignore and fall back to localStorage
    }
    if (!pendingTasks.length && typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem(LOCAL_PLANNER_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          const tasks: PlannerTask[] = Array.isArray(parsed?.tasks) ? parsed.tasks : [];
          pendingTasks = tasks.filter((t) => !t.done && !t.deleted && t.status !== 'Done');
        }
      } catch {
        // ignore invalid JSON
      }
    }

    // 2. Projects, GitHub repos, and News/Internships in parallel
    const [projRes, repoRes, schedRes] = await Promise.allSettled([
      fetch('/api/projects', { cache: 'no-store' }),
      fetch('/api/github/repos', { cache: 'no-store' }),
      fetch('/api/scheduler', { cache: 'no-store' }),
    ]);

    if (projRes.status === 'fulfilled' && projRes.value.ok) {
      const d = await projRes.value.json().catch(() => []);
      if (Array.isArray(d)) projects = d;
    }
    if (repoRes.status === 'fulfilled' && repoRes.value.ok) {
      const d = await repoRes.value.json().catch(() => []);
      if (Array.isArray(d)) repos = d;
    }
    if (schedRes.status === 'fulfilled' && schedRes.value.ok) {
      const d = await schedRes.value.json().catch(() => []);
      if (Array.isArray(d)) {
        news = d.filter((i: SchedulerItem) => i.category === 'ai_news').slice(0, 5);
        internships = d.filter((i: SchedulerItem) => i.category === 'internship').slice(0, 5);
      }
    }

    setSnapshot({ pendingTasks, projects, repos, news, internships });
    setLoadingSnapshot(false);

    const activeProjects = projects.filter((p) => p.status === 'in-progress' || p.status === 'blocked');
    const summaryLine =
      pendingTasks.length > 0
        ? `You have ${pendingTasks.length} pending task${pendingTasks.length === 1 ? '' : 's'} in Planner (${pendingTasks
            .slice(0, 3)
            .map((t) => `"${t.title}"`)
            .join(', ')}).`
        : 'All Planner tasks are clear right now!';
    const projLine = `${repos.length || projects.length} repos/projects tracked${
      activeProjects.length ? ` (${activeProjects.length} active/blocked)` : ''
    }.`;

    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        text: `Hi! I'm ${character.charName} (built-in free AI monitor, zero API keys needed). ${summaryLine} ${projLine} Ask me anything!`,
      },
    ]);
  }, [character.charName]);

  useEffect(() => {
    void loadWorkspaceSnapshot();
  }, [loadWorkspaceSnapshot]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const addTask = async (title: string): Promise<string> => {
    const clean = title.trim();
    if (!clean) return 'Tell me the task title after "add task:".';
    const today = new Date().toISOString().slice(0, 10);
    const task = {
      id: globalThis.crypto?.randomUUID?.() || `${Date.now()}`,
      title: clean,
      description: 'Added via StreamEarn AI Companion',
      date: today,
      status: 'To do',
      priority: 'Medium',
      done: false,
      tags: [],
      order: 0,
      deleted: false,
      updated: new Date().toISOString(),
    };
    try {
      await fetch('/api/planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task }),
      });
    } catch {
      // Save offline too
    }
    try {
      const raw = window.localStorage.getItem(LOCAL_PLANNER_KEY);
      const parsed = raw ? JSON.parse(raw) : { tasks: [], notes: [] };
      parsed.tasks = [task, ...(Array.isArray(parsed.tasks) ? parsed.tasks : [])];
      window.localStorage.setItem(LOCAL_PLANNER_KEY, JSON.stringify(parsed));
    } catch {
      // ignore
    }
    setSnapshot((prev) => ({ ...prev, pendingTasks: [task, ...prev.pendingTasks] }));
    return `Added "${clean}" to your Planner for today (${today}).`;
  };

  const replyToQuery = async (rawQuery: string) => {
    const q = rawQuery.trim();
    if (!q) return;
    onUserActivity();

    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text: q };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    const low = q.toLowerCase();
    let reply = '';

    // 1. Add task command
    const addMatch = q.match(/^(?:add|create|new)\s+(?:task|todo|to-do)\s*[:\-]?\s*(.+)$/i);
    if (addMatch) {
      reply = await addTask(addMatch[1]);
    } else if (/\b(pending|todo|to-do|tasks?|planner|due|overdue|remind)\b/.test(low)) {
      if (!snapshot.pendingTasks.length) {
        reply = 'Zero pending tasks! Your Planner is completely clear. Say "add task: <name>" anytime to add one.';
      } else {
        const list = snapshot.pendingTasks
          .slice(0, 6)
          .map((t, i) => `${i + 1}. ${t.title} [${t.status || 'To do'}${t.date ? ` · ${t.date}` : ''}]`)
          .join('\n');
        reply = `Pending Planner items (${snapshot.pendingTasks.length}):\n${list}`;
      }
    } else if (/\b(project|repo|github|private|build|code)\b/.test(low)) {
      const privCount = snapshot.repos.filter((r) => r.isPrivate).length;
      const blocked = snapshot.projects.filter((p) => p.status === 'blocked');
      const active = snapshot.projects.filter((p) => p.status === 'in-progress');
      reply =
        `GitHub & Projects summary: ${snapshot.repos.length} total repos (${privCount} private). ` +
        `${active.length} active build${active.length === 1 ? '' : 's'}, ${blocked.length} blocked.` +
        (blocked.length ? `\nBlocked: ${blocked.map((b) => b.name).join(', ')}` : '');
    } else if (/\b(news|ai news|tech|updates?)\b/.test(low)) {
      reply = snapshot.news.length
        ? `Latest verified AI Tech News:\n${snapshot.news.map((n, i) => `${i + 1}. ${n.title}`).join('\n')}`
        : 'No cached AI news stories yet—open AI Tech News or trigger the weekly refresh.';
    } else if (/\b(intern|internship|program|opportunit)\b/.test(low)) {
      reply = snapshot.internships.length
        ? `Recent verified Internships:\n${snapshot.internships.map((n, i) => `${i + 1}. ${n.title}`).join('\n')}`
        : 'Check Programs & Internships in the sidebar for the latest verified listings.';
    } else if (/\b(security|mfa|hack|protect|safe|loophole|auth)\b/.test(low)) {
      reply =
        'Security Layers Active:\n• 24h TOTP MFA + PBKDF2-SHA256 (100k iter)\n• Strict CSP, HSTS preload, X-Frame-Options DENY\n• Cross-origin CSRF + JSON content-type guard\n• Path-traversal, SSRF private-IP, & scanner probe blocking\n• Strict brute-force rate limits on login & MFA.';
    } else if (/\b(search|find)\b/.test(low)) {
      openGlobalSearch();
      reply = 'Opened the ⌘K Global Command Palette for you!';
    } else if (/\b(open|go to)\s+(planner|projects|cyber|cybersecurity|news|programs|ai tools|settings)\b/.test(low)) {
      const dest = low.match(/\b(planner|projects|cyber|cybersecurity|news|programs|ai tools|settings)\b/)?.[1];
      const map: Record<string, string> = {
        planner: '/planner',
        projects: '/projects',
        cyber: '/cybersecurity',
        cybersecurity: '/cybersecurity',
        news: '/news',
        programs: '/programs',
        'ai tools': '/ai-tools',
        settings: '/settings',
      };
      if (dest && map[dest]) {
        router.push(map[dest]);
        reply = `Navigating to ${dest}…`;
      }
    } else {
      reply =
        `Here's your live status:\n• Pending tasks: ${snapshot.pendingTasks.length}\n• GitHub repos: ${snapshot.repos.length}\n• Verified AI news: ${snapshot.news.length}\n\nTry asking: "What's pending?", "Project status", "Security check", or "add task: Finish MFA test".`;
    }

    setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: 'assistant', text: reply }]);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void replyToQuery(input);
  };

  return (
    <div
      role="dialog"
      aria-label="Free StreamEarn AI Companion Bot"
      onPointerDown={onUserActivity}
      className="pointer-events-auto mb-2 flex w-[min(320px,calc(100vw-24px))] flex-col overflow-hidden rounded-2xl border border-border/90 bg-popover/95 text-popover-foreground shadow-2xl backdrop-blur-xl"
    >
      <div className="flex items-center justify-between border-b px-3 py-2">
        <div className="flex items-center gap-2">
          <div
            className="flex h-6 w-6 items-center justify-center rounded-lg text-black"
            style={{ background: character.ui.acc }}
          >
            <Bot className="h-3.5 w-3.5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold leading-none">
              {character.charName}
              <span className="inline-flex items-center gap-0.5 rounded bg-emerald-500/15 px-1 py-0.5 text-[9px] font-semibold text-emerald-400">
                <Sparkles className="h-2.5 w-2.5" /> Free AI
              </span>
            </div>
            <div className="text-[10px] text-muted-foreground">Live workspace monitor · No API key</div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close AI companion"
          className="rounded-lg p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Quick Prompt Chips */}
      <div className="flex flex-wrap gap-1 border-b bg-muted/30 px-2.5 py-1.5">
        {["What's pending?", 'Project status', 'Security check', 'Latest news'].map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => void replyToQuery(prompt)}
            className="rounded-full border bg-background/85 px-2 py-0.5 text-[10px] font-medium transition hover:border-primary/50 hover:text-primary"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Chat Messages */}
      <div className="max-h-56 space-y-2 overflow-y-auto p-2.5 text-[11px]">
        {loadingSnapshot && !messages.length ? (
          <div className="text-muted-foreground">Scanning pending tasks, projects &amp; security…</div>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className={`whitespace-pre-line rounded-xl px-2.5 py-2 leading-relaxed ${
                m.role === 'user'
                  ? 'ml-6 bg-primary text-primary-foreground'
                  : 'mr-4 border bg-background/80 text-foreground'
              }`}
            >
              {m.text}
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="flex items-center gap-1.5 border-t bg-background/70 p-2">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
        <input
          value={input}
          onChange={(e) => {
            onUserActivity();
            setInput(e.target.value);
          }}
          placeholder="Ask about tasks, projects, or add task…"
          className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          aria-label="Send message"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground transition hover:brightness-110"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}
