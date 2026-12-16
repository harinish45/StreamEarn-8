import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/cf/auth';
import { getD1 } from '@/lib/cf/d1';
import { rejectCrossOrigin } from '@/lib/security';
import { projectActivitySchema } from '@/lib/api-validation';

export async function POST(request: NextRequest) {
  const blocked = rejectCrossOrigin(request);
  if (blocked) return blocked;
  try {
    const body = projectActivitySchema.parse(await request.json());
    const session = await getCurrentSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const db = getD1();
    const project = await db.prepare('SELECT id FROM projects WHERE id = ? AND owner_id = ? LIMIT 1').bind(body.projectId, session.userId).first();
    if (!project) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    await db
      .prepare('INSERT INTO project_activity (id, project_id, owner_id, action, details) VALUES (?, ?, ?, ?, ?)')
      .bind(crypto.randomUUID(), body.projectId, session.userId, body.action, body.details)
      .run();
    return NextResponse.json({ ok: true }, { status: 201, headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    if (error instanceof Error && error.name === 'ZodError') return NextResponse.json({ error: 'Invalid activity' }, { status: 400 });
    console.error('[projects] activity failed', error);
    return NextResponse.json({ error: 'Unable to record activity' }, { status: 500, headers: { 'Cache-Control': 'no-store' } });
  }
}
