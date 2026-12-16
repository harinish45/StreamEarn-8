import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/db/auth';
import { dbFirst, dbQuery } from '@/lib/db/neon';
import { rejectCrossOrigin } from '@/lib/security';
import { projectActivitySchema } from '@/lib/api-validation';

export async function POST(request: NextRequest) {
  const blocked = rejectCrossOrigin(request);
  if (blocked) return blocked;
  try {
    const body = projectActivitySchema.parse(await request.json());
    const session = await getCurrentSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const p = await dbFirst('SELECT id FROM projects WHERE id = $1 AND owner_id = $2 LIMIT 1', [body.projectId, session.userId]);
    if (!p) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    await dbQuery('INSERT INTO project_activity (project_id, owner_id, action, details) VALUES ($1,$2,$3,$4)', [body.projectId, session.userId, body.action, body.details]);
    return NextResponse.json({ ok: true }, { status: 201, headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    if (error instanceof Error && error.name === 'ZodError') return NextResponse.json({ error: 'Invalid activity' }, { status: 400 });
    return NextResponse.json({ error: 'Unable to record activity' }, { status: 500, headers: { 'Cache-Control': 'no-store' } });
  }
}
