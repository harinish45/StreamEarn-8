import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/db/auth';
import { dbFirst, dbQuery, parseJsonArray } from '@/lib/db/neon';
import { rejectCrossOrigin } from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  const [tasks, notes] = await Promise.all([
    dbQuery<Record<string, unknown>>('SELECT * FROM planner_tasks WHERE owner_id = $1 ORDER BY sort_order ASC', [session.userId]),
    dbQuery<Record<string, unknown>>('SELECT * FROM planner_notes WHERE owner_id = $1 ORDER BY note_date DESC', [session.userId]),
  ]);
  return NextResponse.json(
    { tasks: tasks.map((x) => ({ ...x, tags: parseJsonArray<string>(x.tags) })), notes },
    { headers: { 'Cache-Control': 'private, no-store' } },
  );
}

export async function POST(request: NextRequest) {
  const blocked = rejectCrossOrigin(request);
  if (blocked) return blocked;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (body?.kind === 'task') {
    const title = String(body.title || '').trim().slice(0, 300);
    if (!title) return NextResponse.json({ error: 'Title required' }, { status: 400 });
    const row = await dbFirst<Record<string, unknown>>(
      `INSERT INTO planner_tasks (owner_id, title, description, due_date, status, priority, tags, sort_order, archived)
       VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9) RETURNING *`,
      [session.userId, title, String(body.description || ''), body.due_date || null, String(body.status || 'todo'), String(body.priority || 'none'), JSON.stringify(Array.isArray(body.tags) ? body.tags : []), Number(body.sort_order || 0), Boolean(body.archived)],
    );
    return NextResponse.json(row ? { ...row, tags: parseJsonArray<string>(row.tags) } : null, { status: 201 });
  }
  if (body?.kind === 'note') {
    const text = String(body.body || '').trim();
    if (!text) return NextResponse.json({ error: 'Note text required' }, { status: 400 });
    const row = await dbFirst(
      'INSERT INTO planner_notes (owner_id, title, body, note_date) VALUES ($1,$2,$3,$4) RETURNING *',
      [session.userId, String(body.title || 'Untitled note').trim() || 'Untitled note', text, String(body.note_date || new Date().toISOString().slice(0, 10))],
    );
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
  await dbQuery(
    `UPDATE planner_tasks SET title=$1, description=$2, due_date=$3, status=$4, priority=$5, tags=$6::jsonb, sort_order=$7, archived=$8, updated_at=now()
     WHERE id=$9 AND owner_id=$10`,
    [String(body.title || '').trim(), String(body.description || ''), body.due_date || null, String(body.status || 'todo'), String(body.priority || 'none'), JSON.stringify(Array.isArray(body.tags) ? body.tags : []), Number(body.sort_order || 0), Boolean(body.archived), String(body.id), session.userId],
  );
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const blocked = rejectCrossOrigin(request);
  if (blocked) return blocked;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const url = new URL(request.url);
  const id = url.searchParams.get('id') || '';
  if (!id || url.searchParams.get('kind') !== 'note') return NextResponse.json({ error: 'Invalid delete' }, { status: 400 });
  await dbQuery('DELETE FROM planner_notes WHERE id = $1 AND owner_id = $2', [id, session.userId]);
  return NextResponse.json({ ok: true });
}
