import { getD1 } from '@/lib/cf/d1';
import { sha256Hex } from '@/lib/cf/auth';

const TOKEN_PREFIX = 'se_mcp_';

export function generateToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return TOKEN_PREFIX + btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export async function hashToken(token: string): Promise<string> {
  return sha256Hex(token);
}

/** Resolves a bearer token to the owning user's id using D1, or null if invalid. */
export async function resolveOwnerFromToken(token: string): Promise<string | null> {
  if (!token || !token.startsWith(TOKEN_PREFIX)) return null;
  try {
    const db = getD1();
    const hash = await hashToken(token);
    const row = await db
      .prepare('SELECT id, owner_id FROM api_tokens WHERE token_hash = ? LIMIT 1')
      .bind(hash)
      .first<{ id: string; owner_id: string }>();
    if (!row) return null;
    db.prepare('UPDATE api_tokens SET last_used_at = ? WHERE id = ?')
      .bind(new Date().toISOString(), row.id)
      .run()
      .catch(() => {});
    return row.owner_id;
  } catch {
    return null;
  }
}
