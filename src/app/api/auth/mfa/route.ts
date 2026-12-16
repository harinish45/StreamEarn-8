import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession, isMfaFresh, userHasVerifiedTotp } from '@/lib/db/auth';
import { dbFirst, dbQuery } from '@/lib/db/neon';
import { buildOtpAuthUri, generateTotpSecret } from '@/lib/db/totp';
import { rejectCrossOrigin } from '@/lib/security';

export async function GET() {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: 'Authentication required' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  const row = await dbFirst<{ id: string; verified_at: string | null }>(
    `SELECT id, verified_at FROM mfa_factors WHERE user_id = $1 AND factor_type = 'totp' AND status = 'verified' LIMIT 1`,
    [session.userId],
  );
  return NextResponse.json(
    { enabled: Boolean(row), factorId: row?.id ?? null, verifiedAt: row?.verified_at ?? null, aal: isMfaFresh(session) ? 'aal2' : 'aal1' },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}

export async function POST(request: NextRequest) {
  const blocked = rejectCrossOrigin(request);
  if (blocked) return blocked;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: 'Authentication required' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  if (await userHasVerifiedTotp(session.userId)) {
    return NextResponse.json({ error: 'Two-factor authentication is already enabled.' }, { status: 409, headers: { 'Cache-Control': 'no-store' } });
  }
  await dbQuery(`DELETE FROM mfa_factors WHERE user_id = $1 AND factor_type = 'totp' AND status = 'unverified'`, [session.userId]);
  const secret = generateTotpSecret();
  const row = await dbFirst<{ id: string }>(
    `INSERT INTO mfa_factors (user_id, factor_type, secret_base32, status) VALUES ($1, 'totp', $2, 'unverified') RETURNING id`,
    [session.userId, secret],
  );
  return NextResponse.json(
    { factorId: row?.id, secret, otpauthUri: buildOtpAuthUri(session.email, secret, 'StreamEarn') },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}

export async function DELETE(request: NextRequest) {
  const blocked = rejectCrossOrigin(request);
  if (blocked) return blocked;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: 'Authentication required' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  if ((await userHasVerifiedTotp(session.userId)) && session.aal !== 'aal2') {
    return NextResponse.json({ error: 'Two-factor verification required' }, { status: 403, headers: { 'Cache-Control': 'no-store' } });
  }
  await dbQuery(`DELETE FROM mfa_factors WHERE user_id = $1 AND factor_type = 'totp'`, [session.userId]);
  return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
}
