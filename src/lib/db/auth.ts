import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { dbFirst, dbQuery } from './neon';

export const SESSION_COOKIE_NAME = 'se_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MFA_TTL_MS = 24 * 60 * 60 * 1000; // Re-verify 6-digit MFA every 24 hours
const PBKDF2_ITERATIONS = 100_000;

export type SessionAal = 'aal1' | 'aal2';

export interface AuthSession {
  sessionId: string;
  userId: string;
  email: string;
  fullName: string;
  aal: SessionAal;
  mfaVerifiedAt: string | null;
  expiresAt: string;
}

export function isMfaFresh(session: AuthSession): boolean {
  if (session.aal !== 'aal2' || !session.mfaVerifiedAt) return false;
  return Date.now() - new Date(session.mfaVerifiedAt).getTime() < MFA_TTL_MS;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(new ArrayBuffer(hex.length / 2));
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return bytesToHex(new Uint8Array(digest));
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(new ArrayBuffer(16)));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    key,
    256,
  );
  return `pbkdf2$${PBKDF2_ITERATIONS}$${bytesToHex(salt)}$${bytesToHex(new Uint8Array(bits))}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false;
  const iterations = Number(parts[1]);
  if (!Number.isInteger(iterations) || iterations < 10_000 || iterations > 500_000) return false;
  const salt = hexToBytes(parts[2]);
  const expected = hexToBytes(parts[3]);
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    key,
    expected.length * 8,
  );
  return timingSafeEqual(new Uint8Array(bits), expected);
}

export function generateSessionToken(): string {
  return bytesToBase64Url(crypto.getRandomValues(new Uint8Array(32)));
}

export async function createSession(userId: string, aal: SessionAal = 'aal1') {
  const token = generateSessionToken();
  const tokenHash = await sha256Hex(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  const row = await dbFirst<{ id: string }>(
    'INSERT INTO sessions (user_id, token_hash, aal, expires_at) VALUES ($1, $2, $3, $4) RETURNING id',
    [userId, tokenHash, aal, expiresAt],
  );
  return { token, sessionId: String(row?.id || ''), expiresAt };
}

export async function getSessionFromToken(rawToken: string | undefined | null): Promise<AuthSession | null> {
  if (!rawToken || rawToken.length < 20) return null;
  const tokenHash = await sha256Hex(rawToken);
  const row = await dbFirst<{
    session_id: string;
    user_id: string;
    aal: SessionAal;
    mfa_verified_at: string | null;
    expires_at: string;
    email: string;
    full_name: string;
  }>(
    `SELECT s.id AS session_id, s.user_id, s.aal, s.mfa_verified_at, s.expires_at, u.email, u.full_name
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1
     LIMIT 1`,
    [tokenHash],
  );
  if (!row) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    await dbQuery('DELETE FROM sessions WHERE id = $1', [row.session_id]).catch(() => {});
    return null;
  }
  return {
    sessionId: row.session_id,
    userId: row.user_id,
    email: row.email,
    fullName: row.full_name || '',
    aal: row.aal === 'aal2' ? 'aal2' : 'aal1',
    mfaVerifiedAt: row.mfa_verified_at ? new Date(row.mfa_verified_at).toISOString() : null,
    expiresAt: new Date(row.expires_at).toISOString(),
  };
}

export async function upgradeSessionAal(sessionId: string, aal: SessionAal): Promise<void> {
  if (aal === 'aal2') {
    await dbQuery('UPDATE sessions SET aal = $1, mfa_verified_at = now() WHERE id = $2', [aal, sessionId]);
  } else {
    await dbQuery('UPDATE sessions SET aal = $1, mfa_verified_at = NULL WHERE id = $2', [aal, sessionId]);
  }
}

export async function deleteSessionByToken(rawToken: string | undefined | null): Promise<void> {
  if (!rawToken) return;
  const tokenHash = await sha256Hex(rawToken);
  await dbQuery('DELETE FROM sessions WHERE token_hash = $1', [tokenHash]);
}

export async function userHasVerifiedTotp(userId: string): Promise<boolean> {
  const row = await dbFirst<{ id: string }>(
    `SELECT id FROM mfa_factors WHERE user_id = $1 AND factor_type = 'totp' AND status = 'verified' LIMIT 1`,
    [userId],
  );
  return Boolean(row);
}

export async function getCurrentSession(): Promise<AuthSession | null> {
  try {
    const store = await cookies();
    return await getSessionFromToken(store.get(SESSION_COOKIE_NAME)?.value);
  } catch {
    return null;
  }
}

export async function requireSession(): Promise<AuthSession> {
  const session = await getCurrentSession();
  if (!session) throw new Error('Unauthorized');
  return session;
}

export function attachSessionCookie(response: NextResponse, token: string, expiresAt: string): void {
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: new Date(expiresAt),
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

export async function findUserByEmail(email: string) {
  return dbFirst<{ id: string; email: string; password_hash: string; full_name: string; created_at: string }>(
    'SELECT id, email, password_hash, full_name, created_at FROM users WHERE lower(email) = lower($1) LIMIT 1',
    [email.trim()],
  );
}
