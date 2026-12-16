import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { getD1, nowIso } from './d1';

export const SESSION_COOKIE_NAME = 'se_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const PBKDF2_ITERATIONS = 100_000;

export type SessionAal = 'aal1' | 'aal2';

export interface AuthSession {
  sessionId: string;
  userId: string;
  email: string;
  fullName: string;
  aal: SessionAal;
  expiresAt: string;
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
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return bytesToHex(new Uint8Array(digest));
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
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
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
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

export async function createSession(userId: string, aal: SessionAal = 'aal1'): Promise<{ token: string; sessionId: string; expiresAt: string }> {
  const db = getD1();
  const token = generateSessionToken();
  const tokenHash = await sha256Hex(token);
  const sessionId = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  await db
    .prepare('INSERT INTO sessions (id, user_id, token_hash, aal, expires_at) VALUES (?, ?, ?, ?, ?)')
    .bind(sessionId, userId, tokenHash, aal, expiresAt)
    .run();
  return { token, sessionId, expiresAt };
}

export async function getSessionFromToken(rawToken: string | undefined | null): Promise<AuthSession | null> {
  if (!rawToken || rawToken.length < 20) return null;
  const db = getD1();
  const tokenHash = await sha256Hex(rawToken);
  const row = await db
    .prepare(
      `SELECT s.id AS session_id, s.user_id, s.aal, s.expires_at, u.email, u.full_name
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?
       LIMIT 1`,
    )
    .bind(tokenHash)
    .first<{
      session_id: string;
      user_id: string;
      aal: SessionAal;
      expires_at: string;
      email: string;
      full_name: string;
    }>();

  if (!row) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    await db.prepare('DELETE FROM sessions WHERE id = ?').bind(row.session_id).run().catch(() => {});
    return null;
  }
  return {
    sessionId: row.session_id,
    userId: row.user_id,
    email: row.email,
    fullName: row.full_name || '',
    aal: row.aal === 'aal2' ? 'aal2' : 'aal1',
    expiresAt: row.expires_at,
  };
}

export async function upgradeSessionAal(sessionId: string, aal: SessionAal): Promise<void> {
  const db = getD1();
  await db.prepare('UPDATE sessions SET aal = ? WHERE id = ?').bind(aal, sessionId).run();
}

export async function deleteSessionByToken(rawToken: string | undefined | null): Promise<void> {
  if (!rawToken) return;
  const db = getD1();
  const tokenHash = await sha256Hex(rawToken);
  await db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(tokenHash).run();
}

export async function userHasVerifiedTotp(userId: string): Promise<boolean> {
  const db = getD1();
  const row = await db
    .prepare(`SELECT id FROM mfa_factors WHERE user_id = ? AND factor_type = 'totp' AND status = 'verified' LIMIT 1`)
    .bind(userId)
    .first<{ id: string }>();
  return Boolean(row);
}

export async function getCurrentSession(): Promise<AuthSession | null> {
  try {
    const store = await cookies();
    const raw = store.get(SESSION_COOKIE_NAME)?.value;
    return await getSessionFromToken(raw);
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
  const isProd = process.env.NODE_ENV === 'production';
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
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
  const db = getD1();
  return db
    .prepare('SELECT id, email, password_hash, full_name, created_at, updated_at FROM users WHERE email = ? LIMIT 1')
    .bind(email.trim().toLowerCase())
    .first<{ id: string; email: string; password_hash: string; full_name: string; created_at: string; updated_at: string }>();
}

export async function countUsers(): Promise<number> {
  const db = getD1();
  const row = await db.prepare('SELECT COUNT(*) AS cnt FROM users').first<{ cnt: number }>();
  return Number(row?.cnt ?? 0);
}

export async function createUser(email: string, password: string, fullName = ''): Promise<{ id: string; email: string }> {
  const db = getD1();
  const id = crypto.randomUUID();
  const normalized = email.trim().toLowerCase();
  const passwordHash = await hashPassword(password);
  const stamp = nowIso();
  await db
    .prepare('INSERT INTO users (id, email, password_hash, full_name, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(id, normalized, passwordHash, fullName.trim(), stamp, stamp)
    .run();
  return { id, email: normalized };
}
