import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession, sha256Hex } from '@/lib/db/auth';
import { dbQuery } from '@/lib/db/neon';
import { cronAuthorized } from '@/lib/scheduler-auth';

export const dynamic = 'force-dynamic';

type HnHit = {
  objectID: string;
  title?: string;
  url?: string;
  author?: string;
  created_at?: string;
  points?: number;
};

async function fetchVerifiedAiNews() {
  const cutoff = Math.floor((Date.now() - 7 * 86_400_000) / 1000);
  const url = `https://hn.algolia.com/api/v1/search_by_date?query=AI&tags=story&numericFilters=created_at_i>${cutoff},points>20&hitsPerPage=18`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) return [];
  const data = (await res.json()) as { hits?: HnHit[] };
  return (data.hits || [])
    .filter((h) => h.title && h.url && /^https?:\/\//i.test(h.url))
    .slice(0, 12)
    .map((h) => ({
      category: 'ai_news' as const,
      title: String(h.title).trim().slice(0, 220),
      description: `Trending AI story (${h.points ?? 0} pts) shared via Hacker News.`,
      source: (() => {
        try { return new URL(String(h.url)).hostname.replace(/^www\./, ''); } catch { return 'news.ycombinator.com'; }
      })(),
      url: String(h.url),
      publishedAt: h.created_at ? new Date(h.created_at).toISOString() : new Date().toISOString(),
    }));
}

async function runRefresh() {
  const items = await fetchVerifiedAiNews();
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
  return { ok: true, fetched: items.length, inserted, refreshedAt: new Date().toISOString() };
}

export async function GET(request: NextRequest) {
  const isVercelCron = request.headers.get('user-agent')?.includes('vercel-cron');
  if (!isVercelCron && !cronAuthorized(request)) {
    const session = await getCurrentSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    return NextResponse.json(await runRefresh(), { headers: { 'Cache-Control': 'no-store' } });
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
    return NextResponse.json(await runRefresh(), { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('[cron/weekly-refresh] failed', err);
    return NextResponse.json({ error: 'Refresh failed' }, { status: 500 });
  }
}
