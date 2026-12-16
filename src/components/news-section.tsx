'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckSquare, ExternalLink, Grid2X2, List, Newspaper, RefreshCw, Search, Square, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { BeamSearch } from '@/components/ui/beam-search';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const PAGE_SIZE = 50;
type ScheduledNews = { id:string; title:string; description:string; source:string; url:string; published_at:string|null; created_at:string };
type NewsItem = { id:string; title:string; summary:string; category:string; source:string; url:string; published:string; scheduled:boolean };
const imageForCategory = (category: string) => {
  if (category.includes('Policy')) return '/news/ai-policy.svg';
  if (category.includes('Products')) return '/news/ai-products.svg';
  if (category.includes('Physical')) return '/news/physical-ai.svg';
  if (category.includes('Security')) return '/news/ai-security.svg';
  return '/news/ai-industry.svg';
};

export function NewsSection({ compact = false }: { compact?: boolean }) {
  const [query, setQuery] = useState('');
  const [view, setView] = useState<'grid'|'list'>('grid');
  const [scheduled, setScheduled] = useState<NewsItem[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [loadingScheduled, setLoadingScheduled] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [offset, setOffset] = useState(0);
  const [scheduleError, setScheduleError] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  const loadScheduled = useCallback(async (nextOffset = 0) => {
    if (nextOffset === 0) setLoadingScheduled(true);
    else setLoadingMore(true);
    setScheduleError(false);
    try {
      const response = await fetch(`/api/scheduler?category=ai_news&limit=${PAGE_SIZE}&offset=${nextOffset}`, { cache: 'no-store' });
      if (!response.ok) throw new Error('Failed to load scheduled news');
      const data = await response.json();
      const rows: ScheduledNews[] = Array.isArray(data) ? data : [];
      const normalized: NewsItem[] = rows.map(item => ({
        id: item.id,
        title: item.title,
        summary: item.description || item.title,
        category: 'AI News',
        source: item.source,
        url: item.url,
        published: item.published_at ? new Date(item.published_at).toLocaleDateString(undefined, { month:'short', day:'numeric' }) : 'Recently added',
        scheduled: true
      }));
      setScheduled(prev => nextOffset === 0 ? normalized : [...prev, ...normalized]);
      setOffset(nextOffset + rows.length);
      setHasMore(response.headers.get('X-Scheduler-Has-More') === '1');
      if (nextOffset === 0) {
        setSelected([]);
        setUpdatedAt(new Date());
      }
    } catch {
      setScheduleError(true);
      if (nextOffset === 0) setScheduled([]);
    } finally {
      if (nextOffset === 0) setLoadingScheduled(false);
      else setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    void loadScheduled(0);
    const interval = window.setInterval(() => void loadScheduled(0), 10 * 60_000);
    const refresh = () => { if (document.visibilityState === 'visible') void loadScheduled(0); };
    document.addEventListener('visibilitychange', refresh);
    return () => { window.clearInterval(interval); document.removeEventListener('visibilitychange', refresh); };
  }, [loadScheduled]);

  const toggle = (id:string) => setSelected(prev => prev.includes(id) ? prev.filter(x=>x!==id) : [...prev,id]);
  const toggleAll = (listItems:NewsItem[]) => {
    const ids=listItems.filter(x=>x.scheduled).map(x=>x.id);
    const all=ids.length>0&&ids.every(id=>selected.includes(id));
    setSelected(all ? [] : ids);
  };

  const deleteSelected = async () => {
    if (!selected.length) return;
    try {
      const response = await fetch('/api/scheduler/archive', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({ids:selected})
      });
      if (!response.ok) throw new Error('Delete failed');
      const removed=new Set(selected);
      setScheduled(prev=>prev.filter(x=>!removed.has(x.id)));
      setSelected([]);
    } catch {
      setScheduleError(true);
    }
  };

  const items = useMemo(() => {
    const q=query.trim().toLowerCase();
    return scheduled.filter(item=>!q||[item.title,item.summary,item.category,item.source].join(' ').toLowerCase().includes(q));
  }, [query,scheduled]);

  const visible=compact?items.slice(0,4):items;
  const scheduledVisible=visible.filter(item=>item.scheduled);
  const allSelected=scheduledVisible.length>0&&scheduledVisible.every(item=>selected.includes(item.id));
  const list=view==='list'&&!compact;

  return <section className="space-y-3 overflow-x-hidden">
    <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-1.5 text-primary"><Newspaper className="h-3.5 w-3.5"/><span className="text-[10px] font-semibold uppercase tracking-[0.18em]">AI Tech News</span><Badge variant="outline" className="px-1.5 py-0 text-[8px]">Last 7 days</Badge></div>
        <h2 className="mt-1 text-xl font-semibold tracking-tight">What’s changing in AI</h2>
        <p className="mt-0.5 text-[10px] leading-4 text-muted-foreground">Only recently published, verified stories from the last 7 days are shown{updatedAt ? ` · refreshed ${updatedAt.toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })}` : ''}.</p>
      </div>
      {!compact&&<div className="flex flex-wrap items-center gap-1.5">
        <div className="w-full sm:w-64"><BeamSearch value={query} onChange={setQuery} placeholder="Search AI news…"/></div>
        <div className="flex rounded-md border bg-card p-0.5"><Button size="sm" variant={view==='grid'?'default':'ghost'} onClick={()=>setView('grid')} className="h-8 px-2"><Grid2X2 className="h-3 w-3"/></Button><Button size="sm" variant={view==='list'?'default':'ghost'} onClick={()=>setView('list')} className="h-8 px-2"><List className="h-3 w-3"/></Button></div>
        <Button size="sm" variant="outline" onClick={()=>toggleAll(scheduledVisible)} disabled={!scheduledVisible.length} className="h-9 text-[10px]">{allSelected?<CheckSquare className="mr-1.5 h-3 w-3"/>:<Square className="mr-1.5 h-3 w-3" />}{allSelected?'Clear':'Select'}</Button>
        <Button size="sm" variant="destructive" onClick={()=>void deleteSelected()} disabled={!selected.length} className="h-9 text-[10px]"><Trash2 className="mr-1.5 h-3 w-3"/>Delete{selected.length ? ' ('+selected.length+')' : ''}</Button>
        <Button size="sm" variant="ghost" onClick={async()=>{setLoadingScheduled(true);try{await fetch('/api/cron/weekly-refresh',{method:'POST'});}catch{}await loadScheduled(0);}} disabled={loadingScheduled||loadingMore} className="h-9 text-[10px]"><RefreshCw className={`mr-1.5 h-3 w-3 ${loadingScheduled?'animate-spin':''}`}/>Sync Now</Button>
      </div>}
    </div>

    {loadingScheduled&&<div className="rounded-xl border border-dashed p-5 text-center text-xs text-muted-foreground">Loading this week’s verified AI news…</div>}
    {scheduleError&&!loadingScheduled&&<div className="rounded-xl border border-dashed p-5 text-center text-xs text-muted-foreground">Unable to load verified AI news right now. Please refresh.</div>}

    {!loadingScheduled&&<div className={list?'space-y-1.5':'grid gap-2 sm:grid-cols-2 xl:grid-cols-4'}>{visible.map(item=><article key={item.id} className={'group relative overflow-hidden rounded-lg border bg-card transition hover:border-primary/40 '+(list?'flex min-h-[76px]':'flex sm:block')}>
      {item.scheduled&&!compact&&<button type="button" onClick={()=>toggle(item.id)} className="absolute right-1 top-1 z-10 rounded-md bg-background/90 p-1 text-muted-foreground hover:text-primary sm:left-1 sm:right-auto" aria-label="Select scheduled story">{selected.includes(item.id)?<CheckSquare className="h-3 w-3 text-primary"/>:<Square className="h-3 w-3"/>}</button>}
      <div className={'relative shrink-0 overflow-hidden bg-muted '+(list?'w-16 sm:w-20':'h-16 w-16 sm:h-12 sm:w-full')}><img src={imageForCategory(item.category)} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy"/></div>
      <div className="min-w-0 flex-1 p-2 sm:p-2.5"><div className="flex items-center justify-between gap-2"><div className="flex items-center gap-1"><Badge variant="secondary" className="px-1.5 py-0 text-[8px]">{item.category}</Badge>{item.scheduled&&<Badge variant="outline" className="px-1.5 py-0 text-[8px]">New</Badge>}</div><span className="text-[8px] text-muted-foreground">{item.published}</span></div><h3 className="mt-1 line-clamp-2 text-xs font-semibold leading-4">{item.title}</h3><p className="mt-0.5 hidden line-clamp-2 text-[10px] leading-3.5 text-muted-foreground sm:block">{item.summary}</p><div className="mt-1 flex items-center justify-between text-[8px] text-muted-foreground sm:mt-1.5"><span className="truncate">{item.source}</span><a href={item.url} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-1 text-primary hover:underline">Read <ExternalLink className="h-2.5 w-2.5"/></a></div></div>
    </article>)}</div>}

    {!compact&&!loadingScheduled&&!scheduleError&&hasMore&&<div className="flex justify-center"><Button type="button" variant="outline" size="sm" onClick={()=>void loadScheduled(offset)} disabled={loadingMore} className="text-[10px]">{loadingMore?'Loading…':'Load more news'}</Button></div>}
    {!loadingScheduled&&!scheduleError&&!visible.length&&<div className="rounded-xl border border-dashed p-8 text-center text-xs text-muted-foreground">No recent verified AI news matches that search.</div>}
    <div className="flex items-center gap-1 text-[9px] text-muted-foreground"><RefreshCw className="h-3 w-3"/> Automatically checks again while this page is open.</div>
  </section>;
}
