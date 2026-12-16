import { NextRequest, NextResponse } from 'next/server';
import { sha256Hex } from '@/lib/db/auth';
import { dbFirst, dbQuery } from '@/lib/db/neon';
import { rejectCrossOrigin } from '@/lib/security';
import { cronAuthorized } from '@/lib/scheduler-auth';
import { isAutomatedSchedulerCategory, isSchedulerCategory } from '@/lib/scheduler-categories';
import { schedulerItemCreateSchema } from '@/lib/api-validation';

export async function GET(request: NextRequest) {
  const params = new URL(request.url).searchParams;
  const category = params.get('category');
  const limitValue = Number(params.get('limit') || 50);
  const offsetValue = Number(params.get('offset') || 0);
  const limit = Number.isInteger(limitValue) ? Math.min(100, Math.max(1, limitValue)) : 50;
  const offset = Number.isInteger(offsetValue) ? Math.max(0, offsetValue) : 0;
  const requestedFreshDays = Number(params.get('freshDays') || 0);
  const freshDays = Number.isInteger(requestedFreshDays) && requestedFreshDays >= 1 && requestedFreshDays <= 90 ? requestedFreshDays : 0;

  if (category && !isSchedulerCategory(category)) {
    return NextResponse.json({ error: 'Invalid category' }, { status: 400 });
  }

  try {
    const wheres: string[] = ['archived_at IS NULL'];
    const binds: unknown[] = [];
    let idx = 1;
    if (category) { wheres.push(`category = $${idx++}`); binds.push(category); }
    if (freshDays) { wheres.push(`published_at >= $${idx++}`); binds.push(new Date(Date.now() - freshDays * 86_400_000).toISOString()); }
    binds.push(limit + 1, offset);

    const fetched = await dbQuery(
      `SELECT id, category, title, description, source, url, published_at, created_at
       FROM scheduler_items WHERE ${wheres.join(' AND ')}
       ORDER BY published_at DESC NULLS LAST, created_at DESC
       LIMIT $${idx++} OFFSET $${idx}`,
      binds,
    );
    const hasMore = fetched.length > limit;
    const rows = hasMore ? fetched.slice(0, limit) : fetched;
    return NextResponse.json(rows, {
      headers: {
        'Cache-Control': 'private, no-store',
        'X-Scheduler-Has-More': hasMore ? '1' : '0',
        'X-Scheduler-Next-Offset': String(offset + rows.length),
      },
    });
  } catch (error) {
    console.error('[scheduler] list failed', error);
    return NextResponse.json({ error: 'Unable to load scheduler items' }, { status: 500, headers: { 'Cache-Control': 'no-store' } });
  }
}

export async function POST(request: NextRequest) {
  const blocked = rejectCrossOrigin(request);
  if (blocked) return blocked;
  if (!cronAuthorized(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });

  try {
    const body = schedulerItemCreateSchema.parse(await request.json());
    if (!isSchedulerCategory(body.category)) return NextResponse.json({ error: 'Invalid category' }, { status: 400, headers: { 'Cache-Control': 'no-store' } });
    if (!isAutomatedSchedulerCategory(body.category)) {
      return NextResponse.json({ error: 'Scheduled append is limited to AI News, Internships, and Scholarships' }, { status: 403, headers: { 'Cache-Control': 'no-store' } });
    }
    let publishedAt: string | null = null;
    if (body.publishedAt) {
      const d = new Date(body.publishedAt);
      if (Number.isNaN(d.getTime())) return NextResponse.json({ error: 'Invalid publication date' }, { status: 400, headers: { 'Cache-Control': 'no-store' } });
      publishedAt = d.toISOString();
    }
    const contentHash = await sha256Hex(JSON.stringify({ category: body.category, title: body.title, description: body.description, url: body.url, publishedAt }));
    const row = await dbFirst(
      `INSERT INTO scheduler_items (category, title, description, source, url, published_at, content_hash)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (content_hash) DO UPDATE SET content_hash = EXCLUDED.content_hash
       RETURNING id, category, title, description, source, url, published_at, created_at`,
      [body.category, body.title, body.description, body.source, body.url, publishedAt, contentHash],
    );
    return NextResponse.json(row, { status: 201, headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    if (error instanceof Error && error.name === 'ZodError') return NextResponse.json({ error: 'Invalid scheduler item' }, { status: 400, headers: { 'Cache-Control': 'no-store' } });
    console.error('[scheduler] append failed', error);
    return NextResponse.json({ error: 'Unable to append scheduler item' }, { status: 500, headers: { 'Cache-Control': 'no-store' } });
  }
}
