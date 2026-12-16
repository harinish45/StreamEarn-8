import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession, sha256Hex } from '@/lib/db/auth';
import { dbQuery } from '@/lib/db/neon';
import { cronAuthorized } from '@/lib/scheduler-auth';

export const dynamic = 'force-dynamic';

type HnHit = {
  objectID: string;
  title?: string;
  url?: string;
  created_at?: string;
  points?: number;
};

type ArbeitnowJob = {
  slug: string;
  company_name?: string;
  title?: string;
  url?: string;
  location?: string;
  remote?: boolean;
  tags?: string[];
  created_at?: number;
};

type RemotiveJob = {
  id: number;
  title?: string;
  company_name?: string;
  url?: string;
  category?: string;
  candidate_required_location?: string;
  publication_date?: string;
};

type RefreshItem = {
  category: 'ai_news' | 'internships';
  title: string;
  description: string;
  source: string;
  url: string;
  publishedAt: string;
};

async function fetchVerifiedAiNews(): Promise<RefreshItem[]> {
  try {
    const url = 'https://hn.algolia.com/api/v1/search_by_date?query=AI&tags=story&numericFilters=points>20&hitsPerPage=20';
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return [];
    const data = (await res.json()) as { hits?: HnHit[] };
    return (data.hits || [])
      .filter((h) => h.title && h.url && /^https?:\/\//i.test(h.url))
      .slice(0, 12)
      .map((h) => ({
        category: 'ai_news',
        title: String(h.title).trim().slice(0, 220),
        description: `Trending AI story (${h.points ?? 0} pts) shared via Hacker News.`,
        source: (() => {
          try {
            return new URL(String(h.url)).hostname.replace(/^www\./, '');
          } catch {
            return 'news.ycombinator.com';
          }
        })(),
        url: String(h.url),
        publishedAt: h.created_at ? new Date(h.created_at).toISOString() : new Date().toISOString(),
      }));
  } catch {
    return [];
  }
}

async function fetchVerifiedInternships(): Promise<RefreshItem[]> {
  const results: RefreshItem[] = [];
  const [arbRes, remRes] = await Promise.allSettled([
    fetch('https://www.arbeitnow.com/api/job-board-api', {
      headers: { 'User-Agent': 'StreamEarn-Weekly-Cron' },
      cache: 'no-store',
    }),
    fetch('https://remotive.com/api/remote-jobs?limit=50', {
      headers: { 'User-Agent': 'StreamEarn-Weekly-Cron' },
      cache: 'no-store',
    }),
  ]);

  if (arbRes.status === 'fulfilled' && arbRes.value.ok) {
    const data = (await arbRes.value.json().catch(() => ({}))) as { data?: ArbeitnowJob[] };
    const matched = (data.data || [])
      .filter(
        (j) =>
          j.title &&
          j.url &&
          /^https?:\/\//i.test(j.url) &&
          /intern|working student|werkstudent|trainee|apprentice/i.test(`${j.title} ${(j.tags || []).join(' ')}`),
      )
      .slice(0, 10);
    for (const j of matched) {
      results.push({
        category: 'internships',
        title: `${String(j.title).trim()} — ${j.company_name || 'Company'}`.slice(0, 220),
        description: `${j.remote ? 'Remote' : j.location || 'On-site/Hybrid'} · ${(j.tags || []).slice(0, 3).join(', ') || 'Internship'} (via Arbeitnow).`,
        source: 'arbeitnow.com',
        url: String(j.url),
        publishedAt: j.created_at ? new Date(j.created_at * 1000).toISOString() : new Date().toISOString(),
      });
    }
  }

  if (remRes.status === 'fulfilled' && remRes.value.ok) {
    const data = (await remRes.value.json().catch(() => ({}))) as { jobs?: RemotiveJob[] };
    const matched = (data.jobs || [])
      .filter(
        (j) =>
          j.title &&
          j.url &&
          /^https?:\/\//i.test(j.url) &&
          /intern|junior|entry|graduate|student|trainee/i.test(`${j.title} ${j.category || ''}`),
      )
      .slice(0, 8);
    for (const j of matched) {
      results.push({
        category: 'internships',
        title: `${String(j.title).trim()} — ${j.company_name || 'Remote'}`.slice(0, 220),
        description: `${j.candidate_required_location || 'Remote'} · ${j.category || 'Tech'} (via Remotive).`,
        source: 'remotive.com',
        url: String(j.url),
        publishedAt: j.publication_date ? new Date(j.publication_date).toISOString() : new Date().toISOString(),
      });
    }
  }

  return results;
}

export async function runWeeklyRefresh() {
  const [news, internships] = await Promise.all([fetchVerifiedAiNews(), fetchVerifiedInternships()]);
  const items = [...news, ...internships];
  let inserted = 0;

  for (const item of items) {
    const contentHash = await sha256Hex(JSON.stringify(item));
    const rows = await dbQuery(
      `INSERT INTO scheduler_items (category, title, description, source, url, published_at, content_hash)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (content_hash) DO NOTHING
       RETURNING id`,
      [item.category, item.title, item.description, item.source, item.url, item.publishedAt, contentHash],
    );
    if (rows.length > 0) inserted += 1;
  }

  return {
    ok: true,
    newsFetched: news.length,
    internshipsFetched: internships.length,
    inserted,
    refreshedAt: new Date().toISOString(),
  };
}

export async function GET(request: NextRequest) {
  const isVercelCron =
    request.headers.get('user-agent')?.includes('vercel-cron') ||
    request.headers.has('x-vercel-cron');
  if (!isVercelCron && !cronAuthorized(request)) {
    const session = await getCurrentSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    return NextResponse.json(await runWeeklyRefresh(), { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('[cron/weekly-refresh] failed', err);
    return NextResponse.json({ error: 'Refresh failed' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!cronAuthorized(request)) {
    const session = await getCurrentSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    return NextResponse.json(await runWeeklyRefresh(), { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('[cron/weekly-refresh] failed', err);
    return NextResponse.json({ error: 'Refresh failed' }, { status: 500 });
  }
}
