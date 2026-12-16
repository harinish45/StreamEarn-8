'use client';

import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, ExternalLink, Grid2X2, List, Search, Sparkles, X } from 'lucide-react';
import { currentAIDirectory, type CurrentAITool } from '@/lib/current-ai-directory';
import { currentAIAdditions } from '@/lib/current-ai-additions';

const automationTools: CurrentAITool[] = [
  { name: 'n8n', url: 'https://n8n.io/', summary: 'Visual workflow automation with AI nodes, code steps and self-hosting.', tags: ['automation','workflow','self-hosted'], featured: true },
  { name: 'Zapier', url: 'https://zapier.com/', summary: 'App automation with AI workflows, agents and integrations.', tags: ['automation','agents','integrations'], featured: true },
  { name: 'Make', url: 'https://www.make.com/', summary: 'Visual automation scenarios with branching, transformations and AI.', tags: ['automation','visual','workflow'] },
  { name: 'Gumloop', url: 'https://www.gumloop.com/', summary: 'AI-native workflows for research, data and agentic automation.', tags: ['ai-automation','agents','research'] },
  { name: 'Relevance AI', url: 'https://relevanceai.com/', summary: 'AI agents and workforces for repeatable business operations.', tags: ['agents','automation','business'] },
];

const frontierTools: CurrentAITool[] = [
  { name: 'GPT-5.6 Sol', url: 'https://openai.com/index/gpt-5-6/', summary: 'OpenAI frontier model for coding, reasoning, knowledge work and agentic tasks.', tags: ['frontier','openai','coding'], featured: true },
  { name: 'OpenAI Codex', url: 'https://openai.com/codex/', summary: 'Agentic software engineering for repository work, testing and delivery.', tags: ['agents','coding','openai'], featured: true },
  { name: 'Claude Opus 5', url: 'https://www.anthropic.com/news/claude-opus-5', summary: 'Anthropic frontier model for demanding coding and knowledge work.', tags: ['frontier','anthropic','reasoning'], featured: true },
  { name: 'Claude Code', url: 'https://www.anthropic.com/claude-code', summary: 'Terminal-native coding agent for repository-scale implementation.', tags: ['coding','terminal','anthropic'], featured: true },
  { name: 'Cursor', url: 'https://cursor.com/', summary: 'AI-native development environment with cloud agents and multi-model workflows.', tags: ['coding','ide','agents'], featured: true },
  { name: 'Devin Desktop', url: 'https://devin.ai/desktop', summary: 'Command center and IDE for local and cloud coding agents.', tags: ['coding','ide','agents'], featured: true },
  { name: 'Google Antigravity', url: 'https://antigravity.google/', summary: 'Agentic development environment for multi-agent software and browser workflows.', tags: ['coding','agents','google'], featured: true },
  { name: 'Grok 4.6', url: 'https://x.ai/', summary: 'xAI frontier model for interactive and long-running agentic workflows.', tags: ['frontier','xai','agents'] },
  { name: 'GitHub Copilot Coding Agent', url: 'https://github.com/features/copilot', summary: 'Delegated coding agent integrated with GitHub issues and pull requests.', tags: ['coding','github','agents'] },
  { name: 'Manus', url: 'https://manus.im/', summary: 'General-purpose delegated agent for research, creation and execution.', tags: ['agents','research','automation'] },
  { name: 'OpenHands', url: 'https://www.all-hands.dev/', summary: 'Open platform for software-development agents.', tags: ['agents','coding','open-source'] },
  { name: 'Replit Agent', url: 'https://replit.com/ai', summary: 'Natural-language application building and deployment in the cloud.', tags: ['agents','coding','app-builder'] },
  { name: 'OpenCode', url: 'https://opencode.ai/', summary: 'Open-source terminal coding agent with flexible model support.', tags: ['coding','terminal','open-source'] },
  { name: 'Kimi', url: 'https://www.kimi.com/', summary: 'AI assistant for research, documents, presentations and complex tasks.', tags: ['assistant','research','long-context'] },
];

const retired = new Set(['Gemini CLI', 'Windsurf', 'GitHub Jobs']);
const base = currentAIDirectory.map(c => c.id === 'automation' ? { ...c, tools: [...c.tools, ...automationTools] } : c);
const categories = [...base, ...currentAIAdditions, { id: 'frontier-current', name: 'Frontier Models & Agent Platforms', description: 'Current frontier models and agent products, refreshed for December 2026.', tools: frontierTools }]
  .map(c => ({ ...c, tools: c.tools.filter(t => !retired.has(t.name)) }))
  .filter(c => c.tools.length);

function hue(s: string) { let n = 0; for (const c of s) n = (n * 33 + c.charCodeAt(0)) % 360; return n; }

function Mark({ tool }: { tool: CurrentAITool }) {
  const h = hue(tool.name);
  const initials = tool.name.split(/\s+/).slice(0, 2).map(x => x[0]).join('').toUpperCase();
  const slug = tool.name.replace(/[^a-z0-9]/gi, '');
  return (
    <div className="relative h-14 overflow-hidden border-b border-white/10" aria-hidden="true">
      <div className="absolute inset-0" style={{ background: `radial-gradient(circle at 15% 20%, hsla(${h},90%,65%,.34), transparent 34%), radial-gradient(circle at 90% 75%, hsla(${(h + 95) % 360},85%,60%,.20), transparent 40%), linear-gradient(135deg,#17191e,#0b0d10)` }} />
      <svg className="absolute inset-0 h-full w-full opacity-25" viewBox="0 0 600 180" preserveAspectRatio="none">
        <defs><pattern id={`p-${slug}`} width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="white" strokeOpacity=".16" /></pattern></defs>
        <rect width="600" height="180" fill={`url(#p-${slug})`} />
      </svg>
      <div className="absolute bottom-2 left-3 flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-white text-[11px] font-bold tracking-tight text-black shadow-xl">{initials}</div>
      {tool.featured && <span className="absolute bottom-2.5 right-3 rounded-full bg-white px-2 py-0.5 text-[9px] font-semibold text-black">Top</span>}
    </div>
  );
}

export function ReliableAiTools() {
  const [q, setQ] = useState('');
  const [list, setList] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const term = q.trim().toLowerCase();
  const activeCategory = categories.find(c => c.id === selectedCategoryId) || null;
  const filtered = useMemo(() => {
    const scope = term ? categories : (activeCategory ? [activeCategory] : []);
    return scope.map(c => ({ ...c, tools: c.tools.filter(t => !term || `${c.name} ${c.description} ${t.name} ${t.summary} ${t.tags.join(' ')}`.toLowerCase().includes(term)) })).filter(c => c.tools.length);
  }, [term, activeCategory]);
  const count = filtered.reduce((n, c) => n + c.tools.length, 0);
  const total = categories.reduce((n, c) => n + c.tools.length, 0);

  return <main className="min-h-[calc(100vh-64px)] bg-[#090a0c] text-white">
    <div className="mx-auto max-w-[1500px] px-4 py-5 md:px-6">
      <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#111318] p-5 md:p-6">
        <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(circle at 82% 20%, rgba(255,205,60,.12), transparent 24%), radial-gradient(circle at 64% 90%, rgba(80,120,255,.11), transparent 30%)' }} />
        <div className="relative flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-2 flex flex-wrap gap-1.5"><span className="inline-flex items-center rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-black"><Sparkles className="mr-1 h-3 w-3"/>Refreshed Dec 2026</span><span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] text-white/65">{categories.length} categories</span><span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] text-white/65">{total}+ tools</span></div>
            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">AI Tools Directory</h1>
            <p className="mt-1 text-xs text-white/55">Pick a category to explore its tools cleanly, or search across everything.</p>
          </div>
          <div className="relative w-full md:w-80"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35"/><input value={q} maxLength={120} onChange={e=>setQ(e.target.value)} placeholder="Search all AI tools..." className="h-10 w-full rounded-xl border border-white/10 bg-black/30 pl-9 pr-9 text-xs text-white outline-none placeholder:text-white/30 focus:border-white/25" aria-label="Search AI tools"/>{q && <button onClick={()=>setQ('')} className="absolute right-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-white/45 hover:bg-white/10 hover:text-white" aria-label="Clear search"><X className="h-3.5 w-3.5"/></button>}</div>
        </div>
      </section>

      {!term && !activeCategory ? (
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {categories.map((c) => {
            const h = hue(c.name);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCategoryId(c.id)}
                className="group flex flex-col justify-between rounded-xl border border-white/10 bg-[#0f1116] p-4 text-left transition hover:-translate-y-0.5 hover:border-white/25 hover:bg-[#141720]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: `hsl(${h}, 85%, 62%)` }} />
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-medium text-white/70">{c.tools.length} tools</span>
                  </div>
                  <h2 className="mt-3 text-sm font-semibold text-white group-hover:text-white">{c.name}</h2>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-white/45">{c.description}</p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-[10px] font-medium text-white/60 group-hover:text-white">
                  Explore category <ArrowUpRight className="h-3 w-3" />
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              {!term && (
                <button type="button" onClick={() => setSelectedCategoryId(null)} className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1.5 text-[11px] font-medium text-white/80 hover:bg-white/10">
                  <ArrowLeft className="h-3.5 w-3.5" /> All categories
                </button>
              )}
              <span className="text-xs text-white/55">{activeCategory && !term ? activeCategory.name : `${count} matching tools`}</span>
            </div>
            <div className="flex rounded-lg border border-white/10 bg-white/[.03] p-0.5"><button onClick={()=>setList(false)} className={`rounded-md p-1.5 ${!list?'bg-white text-black':'text-white/45'}`} aria-label="Grid view"><Grid2X2 className="h-3.5 w-3.5"/></button><button onClick={()=>setList(true)} className={`rounded-md p-1.5 ${list?'bg-white text-black':'text-white/45'}`} aria-label="List view"><List className="h-3.5 w-3.5"/></button></div>
          </div>

          <div className="mt-4 space-y-5">
            {filtered.map(c => <section key={c.id}>
              {term && <h2 className="mb-2 text-sm font-semibold text-white/85">{c.name} <span className="text-xs font-normal text-white/40">({c.tools.length})</span></h2>}
              <div className={list ? 'space-y-2' : 'grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'}>
                {c.tools.map(t => <article key={`${c.id}-${t.name}`} className={list ? 'flex items-center gap-3 rounded-xl border border-white/10 bg-[#111317] p-2.5' : 'overflow-hidden rounded-xl border border-white/10 bg-[#111317]'}>
                  {!list && <Mark tool={t} />}
                  <div className="min-w-0 flex-1 p-3">
                    <div className="flex items-start justify-between gap-2"><h3 className="truncate text-xs font-semibold">{t.name}</h3><a href={t.url} target="_blank" rel="noopener noreferrer" className="shrink-0 text-white/45 hover:text-white" aria-label={`Open ${t.name}`}><ExternalLink className="h-3.5 w-3.5"/></a></div>
                    <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-white/50">{t.summary}</p>
                    <div className="mt-2 flex flex-wrap gap-1">{t.tags.slice(0,3).map(tag=><span key={tag} className="rounded-full border border-white/10 px-1.5 py-0.5 text-[9px] text-white/45">{tag}</span>)}</div>
                  </div>
                </article>)}
              </div>
            </section>)}
            {!filtered.length && <div className="rounded-xl border border-dashed border-white/15 p-10 text-center text-xs text-white/45">No AI tools matched “{q}”.</div>}
          </div>
        </>
      )}
    </div>
  </main>;
}
