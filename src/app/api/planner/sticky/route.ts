import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/cf/auth';
import { getD1, nowIso } from '@/lib/cf/d1';
import { rejectCrossOrigin } from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  const db = getD1();
  const [pagesRes, notesRes] = await Promise.all([
    db.prepare('SELECT * FROM planner_sticky_pages WHERE owner_id = ? ORDER BY updated_at DESC').bind(session.userId).all(),
    db.prepare('SELECT * FROM planner_sticky_notes WHERE owner_id = ? ORDER BY updated_at DESC').bind(session.userId).all<Record<string, unknown>>(),
  ]);
  return NextResponse.json(
    {
      pages: pagesRes.results || [],
      notes: (notesRes.results || []).map((n) => ({ ...n, done: Boolean(n.done), archived: Boolean(n.archived) })),
    },
    { headers: { 'Cache-Control': 'private, no-store' } },
  );
}

export async function PUT(request: NextRequest) {
  const blocked = rejectCrossOrigin(request);
  if (blocked) return blocked;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await request.json().catch(() => null);
  const pages = Array.isArray(body?.pages) ? body.pages : [];
  const notes = Array.isArray(body?.notes) ? body.notes : [];
  const db = getD1();
  const stamp = nowIso();

  await db.prepare('DELETE FROM planner_sticky_notes WHERE owner_id = ?').bind(session.userId).run();
  await db.prepare('DELETE FROM planner_sticky_pages WHERE owner_id = ?').bind(session.userId).run();

  for (const p of pages) {
    await db
      .prepare('INSERT INTO planner_sticky_pages (id, owner_id, title, created_at, updated_at) VALUES (?, ?, ?, ?, ?)')
      .bind(String(p.id), session.userId, String(p.title || 'Page'), String(p.created_at || stamp), String(p.updated_at || stamp))
      .run();
  }
  for (const n of notes) {
    await db
      .prepare(
        `INSERT INTO planner_sticky_notes (id, owner_id, page_id, title, text, color, style, x, y, rotation, done, archived, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        String(n.id),
        session.userId,
        String(n.page_id || n.pageId),
        String(n.title || ''),
        String(n.text || ''),
        String(n.color || 'lemon'),
        String(n.style || 'plain'),
        Number(n.x ?? 24),
        Number(n.y ?? 24),
        Number(n.rotation ?? 0),
        n.done ? 1 : 0,
        n.archived ? 1 : 0,
        String(n.created_at || stamp),
        String(n.updated_at || stamp),
      )
      .run();
  }
  return NextResponse.json({ ok: true });
}
