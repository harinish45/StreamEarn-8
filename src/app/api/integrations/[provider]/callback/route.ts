import { NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/db/auth';
import { dbQuery } from '@/lib/db/neon';
import { encryptSecret, integrationConfig, isIntegrationProvider, redirectUri, stateCookieName, type IntegrationProvider } from '@/lib/integrations';

export const dynamic = 'force-dynamic';

async function exchangeGoogle(code: string, request: Request, clientId: string, clientSecret: string) {
  const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri(request, 'google'), grant_type: 'authorization_code' }),
    cache: 'no-store',
  });
  const token = await tokenResponse.json().catch(() => ({}));
  if (!tokenResponse.ok || !token.access_token) throw new Error(token.error_description || 'Google token exchange failed');
  const profileResponse = await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers: { Authorization: `Bearer ${token.access_token}` }, cache: 'no-store' });
  const profile = await profileResponse.json().catch(() => ({}));
  if (!profileResponse.ok) throw new Error('Google account lookup failed');
  return {
    accessToken: token.access_token as string,
    refreshToken: typeof token.refresh_token === 'string' ? token.refresh_token : null,
    expiresAt: typeof token.expires_in === 'number' ? new Date(Date.now() + token.expires_in * 1000).toISOString() : null,
    scopes: typeof token.scope === 'string' ? token.scope.split(' ').filter(Boolean) : [],
    accountId: typeof profile.sub === 'string' ? profile.sub : null,
    accountEmail: typeof profile.email === 'string' ? profile.email : null,
    accountName: typeof profile.name === 'string' ? profile.name : null,
  };
}

async function exchangeGithub(code: string, request: Request, clientId: string, clientSecret: string) {
  const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri(request, 'github') }),
    cache: 'no-store',
  });
  const token = await tokenResponse.json().catch(() => ({}));
  if (!tokenResponse.ok || !token.access_token) throw new Error(token.error_description || 'GitHub token exchange failed');
  const profileResponse = await fetch('https://api.github.com/user', { headers: { Authorization: `Bearer ${token.access_token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, cache: 'no-store' });
  const profile = await profileResponse.json().catch(() => ({}));
  if (!profileResponse.ok) throw new Error('GitHub account lookup failed');
  return {
    accessToken: token.access_token as string, refreshToken: null, expiresAt: null,
    scopes: typeof token.scope === 'string' ? token.scope.split(',').map((x: string) => x.trim()).filter(Boolean) : ['read:user', 'user:email'],
    accountId: typeof profile.id === 'number' ? String(profile.id) : null,
    accountEmail: typeof profile.email === 'string' ? profile.email : null,
    accountName: typeof profile.name === 'string' && profile.name ? profile.name : (typeof profile.login === 'string' ? profile.login : null),
  };
}

export async function GET(request: Request, context: { params: Promise<{ provider: string }> }) {
  const { provider: rawProvider } = await context.params;
  if (!isIntegrationProvider(rawProvider)) return NextResponse.redirect(new URL('/settings?integration=unknown&status=error', request.url));
  const provider = rawProvider as IntegrationProvider;
  const url = new URL(request.url);
  const code = url.searchParams.get('code') || '';
  const state = url.searchParams.get('state') || '';
  const expectedState = request.headers.get('cookie')?.match(new RegExp(`(?:^|; )${stateCookieName(provider)}=([^;]*)`))?.[1] || '';
  const clearCookie = (res: NextResponse) => { res.cookies.set({ name: stateCookieName(provider), value: '', path: '/', maxAge: 0 }); return res; };
  try {
    if (!code || !state || !expectedState || state !== expectedState) throw new Error('Invalid OAuth state');
    const session = await getCurrentSession();
    if (!session) return clearCookie(NextResponse.redirect(new URL('/login?next=/settings', request.url)));
    const config = integrationConfig(provider);
    if (!config.clientId || !config.clientSecret) throw new Error('Integration not configured');
    const result = provider === 'google'
      ? await exchangeGoogle(code, request, config.clientId, config.clientSecret)
      : await exchangeGithub(code, request, config.clientId, config.clientSecret);
    await dbQuery(
      `INSERT INTO user_integrations (
        owner_id, provider, provider_account_id, account_email, account_name,
        access_token_encrypted, refresh_token_encrypted, expires_at, scopes, metadata, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,'{}'::jsonb,now())
      ON CONFLICT (owner_id, provider) DO UPDATE SET
        provider_account_id = EXCLUDED.provider_account_id,
        account_email = EXCLUDED.account_email,
        account_name = EXCLUDED.account_name,
        access_token_encrypted = EXCLUDED.access_token_encrypted,
        refresh_token_encrypted = EXCLUDED.refresh_token_encrypted,
        expires_at = EXCLUDED.expires_at,
        scopes = EXCLUDED.scopes,
        updated_at = now()`,
      [session.userId, provider, result.accountId, result.accountEmail, result.accountName, encryptSecret(result.accessToken), encryptSecret(result.refreshToken), result.expiresAt, JSON.stringify(result.scopes)],
    );
    return clearCookie(NextResponse.redirect(new URL(`/settings?integration=${provider}&status=connected`, request.url)));
  } catch (error) {
    console.error(`[integrations] ${provider} callback failed`, error);
    return clearCookie(NextResponse.redirect(new URL(`/settings?integration=${provider}&status=error`, request.url)));
  }
}
