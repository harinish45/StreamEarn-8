import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession, userHasVerifiedTotp } from '@/lib/cf/auth';
import { getD1 } from '@/lib/cf/d1';
import { buildOtpAuthUri, generateTotpSecret } from '@/lib/cf/totp';
import { rejectCrossOrigin } from '@/lib/security';

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  }
  const db = getD1();
  const row = await db
    .prepare(`SELECT id, status, verified_at FROM mfa_factors WHERE user_id = ? AND factor_type = 'totp' AND status = 'verified' LIMIT 1`)
    .bind(session.userId)
    .first<{ id: string; status: string; verified_at: string | null }>();
  return NextResponse.json(
    { enabled: Boolean(row), factorId: row?.id ?? null, verifiedAt: row?.verified_at ?? null, aal: session.aal },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}

export async function POST(request: NextRequest) {
  const blocked = rejectCrossOrigin(request);
  if (blocked) return blocked;
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  }
  if (await userHasVerifiedTotp(session.userId)) {
    return NextResponse.json({ error: 'Two-factor authentication is already enabled.' }, { status: 409, headers: { 'Cache-Control': 'no-store' } });
  }

  const db = getD1();
  await db.prepare(`DELETE FROM mfa_factors WHERE user_id = ? AND factor_type = 'totp' AND status = 'unverified'`).bind(session.userId).run();

  const factorId = crypto.randomUUID();
  const secret = generateTotpSecret();
  await db
    .prepare(`INSERT INTO mfa_factors (id, user_id, factor_type, secret_base32, status) VALUES (?, ?, 'totp', ?, 'unverified')`)
    .bind(factorId, session.userId, secret)
    .run();

  return NextResponse.json(
    { factorId, secret, otpauthUri: buildOtpAuthUri(session.email, secret, 'StreamEarn') },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}

export async function DELETE(request: NextRequest) {
  const blocked = rejectCrossOrigin(request);
  if (blocked) return blocked;
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  }
  const hasMfa = await userHasVerifiedTotp(session.userId);
  if (hasMfa && session.aal !== 'aal2') {
    return NextResponse.json({ error: 'Two-factor verification required' }, { status: 403, headers: { 'Cache-Control': 'no-store' } });
  }
  const db = getD1();
  await db.prepare(`DELETE FROM mfa_factors WHERE user_id = ? AND factor_type = 'totp'`).bind(session.userId).run();
  return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
}
