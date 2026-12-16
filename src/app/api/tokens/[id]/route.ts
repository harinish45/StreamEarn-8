import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/cf/auth';
import { getD1 } from '@/lib/cf/d1';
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
    await getD1().prepare('DELETE FROM api_tokens WHERE id = ? AND owner_id = ?').bind(id, session.userId).run();
    return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('[tokens] revoke failed', error);
    return NextResponse.json({ error: 'Unable to revoke token.' }, { status: 500, headers: { 'Cache-Control': 'no-store' } });
  }
}
