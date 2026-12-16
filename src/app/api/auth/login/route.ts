import { NextRequest, NextResponse } from 'next/server';
import {
  attachSessionCookie,
  countUsers,
  createSession,
  createUser,
  findUserByEmail,
  userHasVerifiedTotp,
  verifyPassword,
} from '@/lib/cf/auth';
import { rejectCrossOrigin } from '@/lib/security';

export async function POST(request: NextRequest) {
  const blocked = rejectCrossOrigin(request);
  if (blocked) return blocked;

  try {
    const body = await request.json().catch(() => null);
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    const mode = body?.mode === 'setup' ? 'setup' : 'login';

    if (!email || !password || !email.includes('@') || email.length > 320 || password.length > 256) {
      return NextResponse.json({ error: 'Enter a valid email and password.' }, { status: 400, headers: { 'Cache-Control': 'no-store' } });
    }

    let user = await findUserByEmail(email);

    if (!user && mode === 'setup') {
      // First-run owner bootstrap only: disabled permanently once any user exists.
      if ((await countUsers()) > 0) {
        return NextResponse.json({ error: 'Account setup is already locked.' }, { status: 403, headers: { 'Cache-Control': 'no-store' } });
      }
      if (password.length < 8) {
        return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 400, headers: { 'Cache-Control': 'no-store' } });
      }
      const created = await createUser(email, password);
      const { token, expiresAt } = await createSession(created.id, 'aal1');
      const res = NextResponse.json(
        { ok: true, mfaRequired: false, user: { id: created.id, email: created.email } },
        { headers: { 'Cache-Control': 'no-store' } },
      );
      attachSessionCookie(res, token, expiresAt);
      return res;
    }

    if (!user || !(await verifyPassword(password, user.password_hash))) {
      return NextResponse.json(
        { error: 'Email or password is incorrect. Check both and try again.' },
        { status: 401, headers: { 'Cache-Control': 'no-store' } },
      );
    }

    const mfaRequired = await userHasVerifiedTotp(user.id);
    const { token, expiresAt } = await createSession(user.id, 'aal1');
    const res = NextResponse.json(
      { ok: true, mfaRequired, user: { id: user.id, email: user.email, fullName: user.full_name } },
      { headers: { 'Cache-Control': 'no-store' } },
    );
    attachSessionCookie(res, token, expiresAt);
    return res;
  } catch (err) {
    console.error('[auth/login] failed', err);
    return NextResponse.json({ error: 'Sign-in is temporarily unavailable.' }, { status: 500, headers: { 'Cache-Control': 'no-store' } });
  }
}
