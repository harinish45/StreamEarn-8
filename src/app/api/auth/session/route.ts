import { NextResponse } from 'next/server';
import { countUsers, getCurrentSession, userHasVerifiedTotp } from '@/lib/cf/auth';

export async function GET() {
  try {
    const session = await getCurrentSession();
    if (!session) {
      const setupRequired = (await countUsers()) === 0;
      return NextResponse.json(
        { authenticated: false, setupRequired, user: null, aal: null, mfaEnabled: false },
        { headers: { 'Cache-Control': 'no-store' } },
      );
    }
    const mfaEnabled = await userHasVerifiedTotp(session.userId);
    return NextResponse.json(
      {
        authenticated: true,
        setupRequired: false,
        user: { id: session.userId, email: session.email, fullName: session.fullName },
        aal: session.aal,
        mfaEnabled,
      },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (err) {
    console.error('[auth/session] failed', err);
    return NextResponse.json({ authenticated: false, error: 'Unable to check session' }, { status: 500, headers: { 'Cache-Control': 'no-store' } });
  }
}
