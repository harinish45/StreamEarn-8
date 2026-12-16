import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession, upgradeSessionAal } from '@/lib/db/auth';
import { dbFirst, dbQuery } from '@/lib/db/neon';
import { verifyTotpCode } from '@/lib/db/totp';
import { rejectCrossOrigin } from '@/lib/security';

export async function POST(request: NextRequest) {
  const blocked = rejectCrossOrigin(request);
  if (blocked) return blocked;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: 'Authentication required' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });

  const body = await request.json().catch(() => null);
  const code = typeof body?.code === 'string' ? body.code.replace(/\D/g, '') : '';
  const factorId = typeof body?.factorId === 'string' ? body.factorId : '';
  if (code.length !== 6) {
    return NextResponse.json({ error: 'Enter the 6-digit code from your authenticator app.' }, { status: 400, headers: { 'Cache-Control': 'no-store' } });
  }

  const factor = factorId
    ? await dbFirst<{ id: string; secret_base32: string; status: string }>(
        `SELECT id, secret_base32, status FROM mfa_factors WHERE id = $1 AND user_id = $2 AND factor_type = 'totp' LIMIT 1`,
        [factorId, session.userId],
      )
    : await dbFirst<{ id: string; secret_base32: string; status: string }>(
        `SELECT id, secret_base32, status FROM mfa_factors WHERE user_id = $1 AND factor_type = 'totp' AND status = 'verified' LIMIT 1`,
        [session.userId],
      );

  if (!factor) return NextResponse.json({ error: 'Two-factor factor not found.' }, { status: 404, headers: { 'Cache-Control': 'no-store' } });
  if (!(await verifyTotpCode(factor.secret_base32, code, 1))) {
    return NextResponse.json({ error: 'Incorrect code. Check your authenticator app and try again.' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  }

  if (factor.status !== 'verified') {
    await dbQuery(`UPDATE mfa_factors SET status = 'verified', verified_at = now() WHERE id = $1`, [factor.id]);
  }
  await upgradeSessionAal(session.sessionId, 'aal2');
  return NextResponse.json({ ok: true, aal: 'aal2' }, { headers: { 'Cache-Control': 'no-store' } });
}
