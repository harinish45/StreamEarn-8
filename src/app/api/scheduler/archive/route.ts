import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/db/auth';
import { dbQuery } from '@/lib/db/neon';
import { rejectCrossOrigin } from '@/lib/security';
import { cronAuthorized } from '@/lib/scheduler-auth';
import { schedulerArchiveSchema } from '@/lib/api-validation';

export async function POST(request: NextRequest) {
  const blocked = rejectCrossOrigin(request);
  if (blocked) return blocked;
  if (!cronAuthorized(request)) {
    const session = await getCurrentSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  }
  try {
    const parsed = schedulerArchiveSchema.parse(await request.json());
    const ids = 'ids' in parsed ? parsed.ids : [parsed.id];
    await dbQuery(`UPDATE scheduler_items SET archived_at = now() WHERE id = ANY($1::uuid[]) AND archived_at IS NULL`, [ids]);
    return NextResponse.json({ ok: true, archived: ids.length }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    if (error instanceof Error && error.name === 'ZodError') return NextResponse.json({ error: 'Invalid scheduler item selection' }, { status: 400, headers: { 'Cache-Control': 'no-store' } });
    return NextResponse.json({ error: 'Unable to archive scheduler items' }, { status: 500, headers: { 'Cache-Control': 'no-store' } });
  }
}
