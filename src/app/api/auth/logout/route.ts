import { NextRequest, NextResponse } from 'next/server';
import { clearSessionCookie, deleteSessionByToken, SESSION_COOKIE_NAME } from '@/lib/db/auth';
import { rejectCrossOrigin } from '@/lib/security';

export async function POST(request: NextRequest) {
  const blocked = rejectCrossOrigin(request);
  if (blocked) return blocked;
  try {
    await deleteSessionByToken(request.cookies.get(SESSION_COOKIE_NAME)?.value);
  } catch (err) {
    console.error('[auth/logout] failed', err);
  }
  const response = NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
  clearSessionCookie(response);
  return response;
}
