import { NextResponse } from 'next/server';
import { getCurrentSession, userHasVerifiedTotp } from '@/lib/db/auth';

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, user: null, aal: null, mfaEnabled: false }, { headers: { 'Cache-Control': 'no-store' } });
  }
  const mfaEnabled = await userHasVerifiedTotp(session.userId);
  return NextResponse.json(
    {
      authenticated: true,
      user: { id: session.userId, email: session.email, fullName: session.fullName },
      aal: session.aal,
      mfaEnabled,
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
