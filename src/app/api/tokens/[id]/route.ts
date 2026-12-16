import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/db/auth';
import { dbQuery } from '@/lib/db/neon';
import { rejectCrossOrigin, safeId } from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const blocked = rejectCrossOrigin(request);
  if (blocked) return blocked;
  const { id: rawId } = await params;
  const id = safeId(rawId);
  if (!id) return NextResponse.json({ error: 'Invalid token id.' }, { status: 400, headers: { 'Cache-Control': 'no-store' } });
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: 'Authentication required' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  try {
    await dbQuery('DELETE FROM api_tokens WHERE id = $1 AND owner_id = $2', [id, session.userId]);
    return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Unable to revoke token.' }, { status: 500, headers: { 'Cache-Control': 'no-store' } });
  }
}
