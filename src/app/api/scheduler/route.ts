import { NextRequest, NextResponse } from 'next/server';
import { sha256Hex } from '@/lib/cf/auth';
import { getD1 } from '@/lib/cf/d1';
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
    const db = getD1();
    const wheres: string[] = ['archived_at IS NULL'];
    const binds: unknown[] = [];

    if (category) {
      wheres.push('category = ?');
      binds.push(category);
    }
    if (freshDays) {
      wheres.push('published_at >= ?');
      binds.push(new Date(Date.now() - freshDays * 86_400_000).toISOString());
    }

    binds.push(limit + 1, offset);
    const { results } = await db
      .prepare(
        `SELECT id, category, title, description, source, url, published_at, created_at
         FROM scheduler_items
         WHERE ${wheres.join(' AND ')}
         ORDER BY CASE WHEN published_at IS NULL THEN 1 ELSE 0 END, published_at DESC, created_at DESC
         LIMIT ? OFFSET ?`,
      )
      .bind(...binds)
      .all();

    const fetched = results || [];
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
  if (!cronAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  }

  const contentLength = Number(request.headers.get('content-length') || 0);
  if (!Number.isFinite(contentLength) || contentLength > 64 * 1024) {
    return NextResponse.json({ error: 'Request too large' }, { status: 413, headers: { 'Cache-Control': 'no-store' } });
  }

  try {
    const body = schedulerItemCreateSchema.parse(await request.json());
    if (!isSchedulerCategory(body.category)) {
      return NextResponse.json({ error: 'Invalid category' }, { status: 400, headers: { 'Cache-Control': 'no-store' } });
    }
    if (!isAutomatedSchedulerCategory(body.category)) {
      return NextResponse.json(
        { error: 'Scheduled append is limited to AI News, Internships, and Scholarships' },
        { status: 403, headers: { 'Cache-Control': 'no-store' } },
      );
    }

    let publishedAt: string | null = null;
    if (body.publishedAt) {
      const d = new Date(body.publishedAt);
      if (Number.isNaN(d.getTime())) {
        return NextResponse.json({ error: 'Invalid publication date' }, { status: 400, headers: { 'Cache-Control': 'no-store' } });
      }
      publishedAt = d.toISOString();
    }

    const contentHash = await sha256Hex(
      JSON.stringify({
        category: body.category,
        title: body.title,
        description: body.description,
        url: body.url,
        publishedAt,
      }),
    );

    const db = getD1();
    const existing = await db
      .prepare('SELECT id, category, title, description, source, url, published_at, created_at FROM scheduler_items WHERE content_hash = ? LIMIT 1')
      .bind(contentHash)
      .first();
    if (existing) {
      return NextResponse.json(existing, { status: 201, headers: { 'Cache-Control': 'no-store' } });
    }

    const id = crypto.randomUUID();
    await db
      .prepare(
        `INSERT INTO scheduler_items (id, category, title, description, source, url, published_at, content_hash)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(id, body.category, body.title, body.description, body.source, body.url, publishedAt, contentHash)
      .run();

    const row = await db
      .prepare('SELECT id, category, title, description, source, url, published_at, created_at FROM scheduler_items WHERE id = ?')
      .bind(id)
      .first();
    return NextResponse.json(row, { status: 201, headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json({ error: 'Invalid scheduler item' }, { status: 400, headers: { 'Cache-Control': 'no-store' } });
    }
    console.error('[scheduler] append failed', error);
    return NextResponse.json({ error: 'Unable to append scheduler item' }, { status: 500, headers: { 'Cache-Control': 'no-store' } });
  }
}
