import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/cf/auth';
import { getD1, nowIso } from '@/lib/cf/d1';
import { rejectCrossOrigin } from '@/lib/security';
import { decryptSecret, encryptSecret, isIntegrationProvider, integrationConfig } from '@/lib/integrations';

export const dynamic = 'force-dynamic';

async function refreshGoogleAccessToken(refreshToken: string, clientId: string, clientSecret: string) {
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
    cache: 'no-store',
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || !payload.access_token) throw new Error(payload.error_description || 'Google token refresh failed');
  return {
    accessToken: payload.access_token as string,
    expiresAt: typeof payload.expires_in === 'number' ? new Date(Date.now() + payload.expires_in * 1000).toISOString() : null,
  };
}

export async function POST(request: NextRequest, context: { params: Promise<{ provider: string }> }) {
  const denied = rejectCrossOrigin(request);
  if (denied) return denied;

  const { provider } = await context.params;
  if (!isIntegrationProvider(provider)) return NextResponse.json({ error: 'Unknown integration' }, { status: 404 });

  try {
    const session = await getCurrentSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const db = getD1();
    const row = await db
      .prepare('SELECT * FROM user_integrations WHERE owner_id = ? AND provider = ? LIMIT 1')
      .bind(session.userId, provider)
      .first<Record<string, unknown>>();
    if (!row) return NextResponse.json({ error: 'Integration is not connected' }, { status: 404 });

    let accessToken = decryptSecret(String(row.access_token_encrypted || ''));
    let expiresAt = typeof row.expires_at === 'string' ? row.expires_at : null;

    if (provider === 'google' && expiresAt && new Date(expiresAt).getTime() < Date.now() + 60_000) {
      const refreshToken = decryptSecret(typeof row.refresh_token_encrypted === 'string' ? row.refresh_token_encrypted : null);
      const config = integrationConfig('google');
      if (!refreshToken || !config.clientId || !config.clientSecret) throw new Error('Google refresh configuration is unavailable');
      const refreshed = await refreshGoogleAccessToken(refreshToken, config.clientId, config.clientSecret);
      accessToken = refreshed.accessToken;
      expiresAt = refreshed.expiresAt;
      await db
        .prepare('UPDATE user_integrations SET access_token_encrypted = ?, expires_at = ?, updated_at = ? WHERE owner_id = ? AND provider = ?')
        .bind(encryptSecret(accessToken), expiresAt, nowIso(), session.userId, provider)
        .run();
    }

    let summary: Record<string, unknown>;
    if (provider === 'google') {
      const response = await fetch(
        `https://www.googleapis.com/calendar/v3/calendars/primary/events?maxResults=5&singleEvents=true&orderBy=startTime&timeMin=${encodeURIComponent(new Date().toISOString())}`,
        { headers: { Authorization: `Bearer ${accessToken}` }, cache: 'no-store' },
      );
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload?.error?.message || 'Google Calendar request failed');
      summary = {
        message: 'Google Calendar connection verified.',
        upcomingEvents: Array.isArray(payload.items)
          ? payload.items.map((item: { id?: string; summary?: string; start?: { dateTime?: string; date?: string } }) => ({
              id: item?.id || '',
              title: item?.summary || '(untitled)',
              start: item?.start?.dateTime || item?.start?.date || null,
            }))
          : [],
      };
    } else {
      const response = await fetch('https://api.github.com/user', {
        headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
        cache: 'no-store',
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload?.message || 'GitHub API request failed');
      summary = {
        message: 'GitHub connection verified.',
        login: payload?.login || null,
        publicRepos: typeof payload?.public_repos === 'number' ? payload.public_repos : null,
      };
    }

    const stamp = nowIso();
    await db
      .prepare('UPDATE user_integrations SET last_synced_at = ?, updated_at = ? WHERE owner_id = ? AND provider = ?')
      .bind(stamp, stamp, session.userId, provider)
      .run();

    return NextResponse.json({ ok: true, provider, summary }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('[integrations] test failed', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Integration test failed' }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
}
