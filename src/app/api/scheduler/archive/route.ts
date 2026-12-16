import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/cf/auth';
import { getD1 } from '@/lib/cf/d1';
import { rejectCrossOrigin } from '@/lib/security';
import { cronAuthorized } from '@/lib/scheduler-auth';
import { schedulerArchiveSchema } from '@/lib/api-validation';

export async function POST(request: NextRequest) {
  const blocked = rejectCrossOrigin(request);
  if (blocked) return blocked;

  const cron = cronAuthorized(request);
  if (!cron) {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
    }
  }

  try {
    const parsed = schedulerArchiveSchema.parse(await request.json());
    const ids = 'ids' in parsed ? parsed.ids : [parsed.id];
    const stamp = new Date().toISOString();
    const db = getD1();
    const placeholders = ids.map(() => '?').join(', ');
    await db
      .prepare(`UPDATE scheduler_items SET archived_at = ? WHERE id IN (${placeholders}) AND archived_at IS NULL`)
      .bind(stamp, ...ids)
      .run();

    return NextResponse.json({ ok: true, archived: ids.length }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json({ error: 'Invalid scheduler item selection' }, { status: 400, headers: { 'Cache-Control': 'no-store' } });
    }
    console.error('[scheduler] archive failed', error);
    return NextResponse.json({ error: 'Unable to archive scheduler items' }, { status: 500, headers: { 'Cache-Control': 'no-store' } });
  }
}
