import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/db/auth';
import { dbQuery } from '@/lib/db/neon';
import { rejectCrossOrigin } from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  const [pages, notes] = await Promise.all([
    dbQuery('SELECT * FROM planner_sticky_pages WHERE owner_id = $1 ORDER BY updated_at DESC', [session.userId]),
    dbQuery('SELECT * FROM planner_sticky_notes WHERE owner_id = $1 ORDER BY updated_at DESC', [session.userId]),
  ]);
  return NextResponse.json({ pages, notes }, { headers: { 'Cache-Control': 'private, no-store' } });
}

export async function PUT(request: NextRequest) {
  const blocked = rejectCrossOrigin(request);
  if (blocked) return blocked;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await request.json().catch(() => null);
  const pages = Array.isArray(body?.pages) ? body.pages : [];
  const notes = Array.isArray(body?.notes) ? body.notes : [];
  await dbQuery('DELETE FROM planner_sticky_notes WHERE owner_id = $1', [session.userId]);
  await dbQuery('DELETE FROM planner_sticky_pages WHERE owner_id = $1', [session.userId]);
  for (const p of pages) {
    await dbQuery(
      'INSERT INTO planner_sticky_pages (id, owner_id, title, created_at, updated_at) VALUES ($1,$2,$3,$4,$5)',
      [String(p.id), session.userId, String(p.title || 'Page'), p.created_at || new Date().toISOString(), p.updated_at || new Date().toISOString()],
    );
  }
  for (const n of notes) {
    await dbQuery(
      `INSERT INTO planner_sticky_notes (id, owner_id, page_id, title, text, color, style, x, y, rotation, done, archived, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
      [String(n.id), session.userId, String(n.page_id || n.pageId), String(n.title || ''), String(n.text || ''), String(n.color || 'lemon'), String(n.style || 'plain'), Number(n.x ?? 24), Number(n.y ?? 24), Number(n.rotation ?? 0), Boolean(n.done), Boolean(n.archived), n.created_at || new Date().toISOString(), n.updated_at || new Date().toISOString()],
    );
  }
  return NextResponse.json({ ok: true });
}
