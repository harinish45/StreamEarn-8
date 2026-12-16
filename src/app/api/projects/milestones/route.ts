import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/db/auth';
import { dbFirst, dbQuery } from '@/lib/db/neon';
import { rejectCrossOrigin } from '@/lib/security';
import { projectMilestoneCreateSchema } from '@/lib/api-validation';

export async function GET(request: NextRequest) {
  const projectId = new URL(request.url).searchParams.get('projectId') || '';
  if (!/^[0-9a-f-]{36}$/i.test(projectId)) return NextResponse.json({ error: 'Invalid project id' }, { status: 400 });
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const rows = await dbQuery('SELECT * FROM project_milestones WHERE project_id = $1 AND owner_id = $2 ORDER BY target_date ASC NULLS LAST', [projectId, session.userId]);
    return NextResponse.json(rows, { headers: { 'Cache-Control': 'private,no-store' } });
  } catch {
    return NextResponse.json({ error: 'Unable to load milestones' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const blocked = rejectCrossOrigin(request);
  if (blocked) return blocked;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const parsed = projectMilestoneCreateSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid milestone', issues: parsed.error.issues.map((i) => i.message) }, { status: 400 });
    const { projectId, title, status, targetDate } = parsed.data;
    const p = await dbFirst('SELECT id FROM projects WHERE id = $1 AND owner_id = $2 LIMIT 1', [projectId, session.userId]);
    if (!p) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const row = await dbFirst(
      'INSERT INTO project_milestones (project_id, owner_id, title, status, target_date) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [projectId, session.userId, title, status, targetDate ?? null],
    );
    return NextResponse.json(row, { status: 201, headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Unable to create milestone' }, { status: 500 });
  }
}
