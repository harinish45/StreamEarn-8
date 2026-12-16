import { sha256Hex } from '@/lib/db/auth';
import { dbFirst, dbQuery } from '@/lib/db/neon';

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

export async function resolveOwnerFromToken(token: string): Promise<string | null> {
  if (!token || !token.startsWith(TOKEN_PREFIX)) return null;
  try {
    const hash = await hashToken(token);
    const row = await dbFirst<{ id: string; owner_id: string }>('SELECT id, owner_id FROM api_tokens WHERE token_hash = $1 LIMIT 1', [hash]);
    if (!row) return null;
    dbQuery('UPDATE api_tokens SET last_used_at = now() WHERE id = $1', [row.id]).catch(() => {});
    return row.owner_id;
  } catch {
    return null;
  }
}
