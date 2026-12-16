import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/cf/auth';
import { getD1, nowIso, parseJsonArray } from '@/lib/cf/d1';
import { rejectCrossOrigin } from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  const db = getD1();
  const [tasksRes, notesRes] = await Promise.all([
    db.prepare('SELECT * FROM planner_tasks WHERE owner_id = ? ORDER BY sort_order ASC').bind(session.userId).all<Record<string, unknown>>(),
    db.prepare('SELECT * FROM planner_notes WHERE owner_id = ? ORDER BY note_date DESC').bind(session.userId).all<Record<string, unknown>>(),
  ]);
  return NextResponse.json(
    {
      tasks: (tasksRes.results || []).map((x) => ({ ...x, tags: parseJsonArray<string>(x.tags), archived: Boolean(x.archived) })),
      notes: notesRes.results || [],
    },
    { headers: { 'Cache-Control': 'private, no-store' } },
  );
}

export async function POST(request: NextRequest) {
  const blocked = rejectCrossOrigin(request);
  if (blocked) return blocked;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await request.json().catch(() => null);
  const db = getD1();
  const stamp = nowIso();

  if (body?.kind === 'task') {
    const id = crypto.randomUUID();
    const title = String(body.title || '').trim().slice(0, 300);
    if (!title) return NextResponse.json({ error: 'Title required' }, { status: 400 });
    await db
      .prepare(
        `INSERT INTO planner_tasks (id, owner_id, title, description, due_date, status, priority, tags, sort_order, archived, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        id,
        session.userId,
        title,
        String(body.description || ''),
        body.due_date || null,
        String(body.status || 'todo'),
        String(body.priority || 'none'),
        JSON.stringify(Array.isArray(body.tags) ? body.tags : []),
        Number(body.sort_order || 0),
        body.archived ? 1 : 0,
        stamp,
        stamp,
      )
      .run();
    const row = await db.prepare('SELECT * FROM planner_tasks WHERE id = ?').bind(id).first<Record<string, unknown>>();
    return NextResponse.json(row ? { ...row, tags: parseJsonArray<string>(row.tags), archived: Boolean(row.archived) } : null, { status: 201 });
  }

  if (body?.kind === 'note') {
    const id = crypto.randomUUID();
    const text = String(body.body || '').trim();
    if (!text) return NextResponse.json({ error: 'Note text required' }, { status: 400 });
    await db
      .prepare(
        `INSERT INTO planner_notes (id, owner_id, title, body, note_date, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(id, session.userId, String(body.title || 'Untitled note').trim() || 'Untitled note', text, String(body.note_date || stamp.slice(0, 10)), stamp, stamp)
      .run();
    const row = await db.prepare('SELECT * FROM planner_notes WHERE id = ?').bind(id).first();
    return NextResponse.json(row, { status: 201 });
  }

  return NextResponse.json({ error: 'Invalid kind' }, { status: 400 });
}

export async function PATCH(request: NextRequest) {
  const blocked = rejectCrossOrigin(request);
  if (blocked) return blocked;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body?.id || body?.kind !== 'task') return NextResponse.json({ error: 'Invalid update' }, { status: 400 });

  await getD1()
    .prepare(
      `UPDATE planner_tasks
       SET title = ?, description = ?, due_date = ?, status = ?, priority = ?, tags = ?, sort_order = ?, archived = ?, updated_at = ?
       WHERE id = ? AND owner_id = ?`,
    )
    .bind(
      String(body.title || '').trim(),
      String(body.description || ''),
      body.due_date || null,
      String(body.status || 'todo'),
      String(body.priority || 'none'),
      JSON.stringify(Array.isArray(body.tags) ? body.tags : []),
      Number(body.sort_order || 0),
      body.archived ? 1 : 0,
      nowIso(),
      String(body.id),
      session.userId,
    )
    .run();
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const blocked = rejectCrossOrigin(request);
  if (blocked) return blocked;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const id = new URL(request.url).searchParams.get('id') || '';
  const kind = new URL(request.url).searchParams.get('kind') || '';
  if (!id || kind !== 'note') return NextResponse.json({ error: 'Invalid delete' }, { status: 400 });
  await getD1().prepare('DELETE FROM planner_notes WHERE id = ? AND owner_id = ?').bind(id, session.userId).run();
  return NextResponse.json({ ok: true });
}
