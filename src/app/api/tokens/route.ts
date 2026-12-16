import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/cf/auth';
import { getD1 } from '@/lib/cf/d1';
import { rejectCrossOrigin } from '@/lib/security';
import { generateToken, hashToken } from '@/lib/mcp/auth';
import { apiTokenCreateSchema } from '@/lib/api-validation';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: 'Authentication required' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  try {
    const { results } = await getD1()
      .prepare('SELECT id, label, created_at, last_used_at FROM api_tokens WHERE owner_id = ? ORDER BY created_at DESC')
      .bind(session.userId)
      .all();
    return NextResponse.json(results || [], { headers: { 'Cache-Control': 'private, no-store' } });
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
    const body = await request.json().catch(() => null);
    const parsed = apiTokenCreateSchema.safeParse(body ?? {});
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid token request', issues: parsed.error.issues.map((i) => i.message) },
        { status: 400, headers: { 'Cache-Control': 'no-store' } },
      );
    }
    const label = parsed.data.label || 'API token';
    const token = generateToken();
    const tokenHash = await hashToken(token);
    const id = crypto.randomUUID();
    const db = getD1();
    await db
      .prepare('INSERT INTO api_tokens (id, owner_id, label, token_hash) VALUES (?, ?, ?, ?)')
      .bind(id, session.userId, label, tokenHash)
      .run();
    const row = await db.prepare('SELECT id, label, created_at FROM api_tokens WHERE id = ?').bind(id).first<Record<string, unknown>>();
    return NextResponse.json({ ...row, token }, { status: 201, headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('[tokens] create failed', error);
    return NextResponse.json({ error: 'Unable to create token.' }, { status: 500, headers: { 'Cache-Control': 'no-store' } });
  }
}
