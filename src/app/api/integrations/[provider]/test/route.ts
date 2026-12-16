import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/db/auth';
import { dbFirst, dbQuery } from '@/lib/db/neon';
import { rejectCrossOrigin } from '@/lib/security';
import { decryptSecret, encryptSecret, isIntegrationProvider, integrationConfig } from '@/lib/integrations';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest, context: { params: Promise<{ provider: string }> }) {
  const denied = rejectCrossOrigin(request);
  if (denied) return denied;
  const { provider } = await context.params;
  if (!isIntegrationProvider(provider)) return NextResponse.json({ error: 'Unknown integration' }, { status: 404 });
  try {
    const session = await getCurrentSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const row = await dbFirst<Record<string, unknown>>(
      'SELECT * FROM user_integrations WHERE owner_id = $1 AND provider = $2 LIMIT 1',
      [session.userId, provider],
    );
    if (!row) return NextResponse.json({ error: 'Integration is not connected' }, { status: 404 });

    let accessToken = decryptSecret(String(row.access_token_encrypted || ''));
    const expiresAt = typeof row.expires_at === 'string' ? row.expires_at : null;
    if (provider === 'google' && expiresAt && new Date(expiresAt).getTime() < Date.now() + 60_000) {
      const refreshToken = decryptSecret(typeof row.refresh_token_encrypted === 'string' ? row.refresh_token_encrypted : null);
      const config = integrationConfig('google');
      if (!refreshToken || !config.clientId || !config.clientSecret) throw new Error('Google refresh configuration is unavailable');
      const r = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
        body: new URLSearchParams({ client_id: config.clientId, client_secret: config.clientSecret, refresh_token: refreshToken, grant_type: 'refresh_token' }),
        cache: 'no-store',
      });
      const p = await r.json().catch(() => ({}));
      if (!r.ok || !p.access_token) throw new Error(p.error_description || 'Google token refresh failed');
      accessToken = p.access_token;
      const nextExp = typeof p.expires_in === 'number' ? new Date(Date.now() + p.expires_in * 1000).toISOString() : null;
      await dbQuery('UPDATE user_integrations SET access_token_encrypted = $1, expires_at = $2, updated_at = now() WHERE owner_id = $3 AND provider = $4', [encryptSecret(accessToken), nextExp, session.userId, provider]);
    }

    let summary: Record<string, unknown>;
    if (provider === 'google') {
      const r = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?maxResults=5&singleEvents=true&orderBy=startTime&timeMin=${encodeURIComponent(new Date().toISOString())}`, { headers: { Authorization: `Bearer ${accessToken}` }, cache: 'no-store' });
      const p = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(p?.error?.message || 'Google Calendar request failed');
      summary = { message: 'Google Calendar connection verified.', upcomingEvents: Array.isArray(p.items) ? p.items.map((i: { id?: string; summary?: string; start?: { dateTime?: string; date?: string } }) => ({ id: i?.id || '', title: i?.summary || '(untitled)', start: i?.start?.dateTime || i?.start?.date || null })) : [] };
    } else {
      const r = await fetch('https://api.github.com/user', { headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, cache: 'no-store' });
      const p = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(p?.message || 'GitHub API request failed');
      summary = { message: 'GitHub connection verified.', login: p?.login || null, publicRepos: typeof p?.public_repos === 'number' ? p.public_repos : null };
    }
    await dbQuery('UPDATE user_integrations SET last_synced_at = now(), updated_at = now() WHERE owner_id = $1 AND provider = $2', [session.userId, provider]);
    return NextResponse.json({ ok: true, provider, summary }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Integration test failed' }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
}
