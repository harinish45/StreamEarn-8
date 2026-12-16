import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/cf/auth';
import { getD1 } from '@/lib/cf/d1';
import { rejectCrossOrigin } from '@/lib/security';
import { isIntegrationProvider } from '@/lib/integrations';

export const dynamic = 'force-dynamic';

export async function DELETE(request: NextRequest, context: { params: Promise<{ provider: string }> }) {
  const denied = rejectCrossOrigin(request);
  if (denied) return denied;

  const { provider } = await context.params;
  if (!isIntegrationProvider(provider)) return NextResponse.json({ error: 'Unknown integration' }, { status: 404 });

  try {
    const session = await getCurrentSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await getD1()
      .prepare('DELETE FROM user_integrations WHERE owner_id = ? AND provider = ?')
      .bind(session.userId, provider)
      .run();
    return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('[integrations] disconnect failed', error);
    return NextResponse.json({ error: 'Unable to disconnect integration' }, { status: 500 });
  }
}
