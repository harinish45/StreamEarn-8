import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/cf/auth';
import { getD1 } from '@/lib/cf/d1';
import { rejectCrossOrigin } from '@/lib/security';
import { projectPersonCreateSchema } from '@/lib/api-validation';

export async function GET(request: NextRequest) {
  const projectId = new URL(request.url).searchParams.get('projectId') || '';
  if (!/^[0-9a-f-]{36}$/i.test(projectId)) return NextResponse.json({ error: 'Invalid project id' }, { status: 400 });
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { results } = await getD1()
      .prepare('SELECT * FROM project_people WHERE project_id = ? AND owner_id = ? ORDER BY created_at ASC')
      .bind(projectId, session.userId)
      .all();
    return NextResponse.json(results || [], { headers: { 'Cache-Control': 'private,no-store' } });
  } catch {
    return NextResponse.json({ error: 'Unable to load collaborators' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const blocked = rejectCrossOrigin(request);
  if (blocked) return blocked;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await request.json().catch(() => null);
    const parsed = projectPersonCreateSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: 'Invalid collaborator', issues: parsed.error.issues.map((i) => i.message) }, { status: 400 });
    const { projectId, name, role, organization, notes } = parsed.data;
    const db = getD1();
    const p = await db.prepare('SELECT id FROM projects WHERE id = ? AND owner_id = ? LIMIT 1').bind(projectId, session.userId).first();
    if (!p) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const id = crypto.randomUUID();
    await db
      .prepare('INSERT INTO project_people (id, project_id, owner_id, name, role, organization, notes) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(id, projectId, session.userId, name, role, organization, notes)
      .run();
    const row = await db.prepare('SELECT * FROM project_people WHERE id = ?').bind(id).first();
    return NextResponse.json(row, { status: 201, headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Unable to add collaborator' }, { status: 500 });
  }
}
