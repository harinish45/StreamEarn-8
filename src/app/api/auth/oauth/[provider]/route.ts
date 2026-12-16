import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest, context: { params: Promise<{ provider: string }> }) {
  const { provider } = await context.params;
  if (provider !== 'google' && provider !== 'github') {
    return NextResponse.redirect(new URL('/login?error=oauth_failed', request.url));
  }

  const clientId = provider === 'google' ? process.env.GOOGLE_OAUTH_CLIENT_ID : process.env.GITHUB_OAUTH_CLIENT_ID;
  const clientSecret = provider === 'google' ? process.env.GOOGLE_OAUTH_CLIENT_SECRET : process.env.GITHUB_OAUTH_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(new URL(`/login?error=oauth_unconfigured&provider=${provider}`, request.url));
  }

  const origin = new URL(request.url).origin;
  const callback = `${origin}/api/integrations/${provider}/callback`;
  const authUrl = provider === 'google'
    ? new URL('https://accounts.google.com/o/oauth2/v2/auth')
    : new URL('https://github.com/login/oauth/authorize');

  authUrl.searchParams.set('client_id', clientId);
  authUrl.searchParams.set('redirect_uri', callback);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', provider === 'google' ? 'openid email profile' : 'read:user user:email');
  return NextResponse.redirect(authUrl);
}
