import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/db/auth';
import { dbFirst, dbQuery } from '@/lib/db/neon';
import { rejectCrossOrigin } from '@/lib/security';
import { generateToken, hashToken } from '@/lib/mcp/auth';
import { apiTokenCreateSchema } from '@/lib/api-validation';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: 'Authentication required' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  try {
    const rows = await dbQuery('SELECT id, label, created_at, last_used_at FROM api_tokens WHERE owner_id = $1 ORDER BY created_at DESC', [session.userId]);
    return NextResponse.json(rows, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    console.error('[tokens] list failed', error);
    return NextResponse.json({ error: 'Unable to load tokens.' }, { status: 500, headers: { 'Cache-Control': 'no-store' } });
  }
}

export async function POST(request: NextRequest) {
  const blocked = rejectCrossOrigin(request);
  if (blocked) return blocked;
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: 'Authentication required' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  try {
    const parsed = apiTokenCreateSchema.safeParse((await request.json().catch(() => null)) ?? {});
    if (!parsed.success) return NextResponse.json({ error: 'Invalid token request', issues: parsed.error.issues.map((i) => i.message) }, { status: 400, headers: { 'Cache-Control': 'no-store' } });
    const label = parsed.data.label || 'API token';
    const token = generateToken();
    const row = await dbFirst<Record<string, unknown>>(
      'INSERT INTO api_tokens (owner_id, label, token_hash) VALUES ($1,$2,$3) RETURNING id, label, created_at',
      [session.userId, label, await hashToken(token)],
    );
    return NextResponse.json({ ...row, token }, { status: 201, headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('[tokens] create failed', error);
    return NextResponse.json({ error: 'Unable to create token.' }, { status: 500, headers: { 'Cache-Control': 'no-store' } });
  }
}
