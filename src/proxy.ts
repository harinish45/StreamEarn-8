import { NextRequest, NextResponse } from 'next/server';
import { type AuthSession, getSessionFromToken, isMfaFresh, SESSION_COOKIE_NAME, userHasVerifiedTotp } from '@/lib/db/auth';
import { rateLimit, rejectCrossOrigin, rejectUnsupportedMethod, safeNextPath } from '@/lib/security';

const API_METHODS = ['GET', 'HEAD', 'OPTIONS', 'POST', 'PUT', 'PATCH', 'DELETE'] as const;
const BLOCKED_PROBE_RE = /^\/(?:\.env|\.git|\.svn|\.htaccess|\.htpasswd|\.aws|\.ssh|\.ds_store|\.vercel|wp-admin|wp-login|wp-content|wp-includes|phpmyadmin|pma|xmlrpc\.php|server-status|actuator|cgi-bin|boaform|swagger|api-docs|package\.json|tsconfig\.json|next\.config)(?:[/.?]|$)/i;
const PATH_TRAVERSAL_RE = /(?:\.\.|%2e%2e|%00|\\)/i;

export async function proxy(request: NextRequest) {
  const response = NextResponse.next({ request: { headers: request.headers } });
  const path = request.nextUrl.pathname;
  if (path.length > 1024 || PATH_TRAVERSAL_RE.test(request.nextUrl.href)) {
    return security(new NextResponse(null, { status: 400 }), request);
  }
  if (BLOCKED_PROBE_RE.test(path)) {
    return security(new NextResponse(null, { status: 404 }), request);
  }

  const isApi = path.startsWith('/api/');
  const publicPath =
    path === '/login' ||
    path.startsWith('/_next/') ||
    path === '/favicon.ico' ||
    path === '/api/health' ||
    path === '/api/auth/login' ||
    path === '/api/auth/logout' ||
    path === '/api/auth/session' ||
    path.startsWith('/api/auth/oauth/') ||
    path === '/streamearn-wordmark.svg' ||
    path === '/streamearn-mark.svg' ||
    path.startsWith('/pets/');
  const selfAuthenticated = path === '/api/mcp' || (path === '/api/scheduler' && request.method !== 'GET');

  if (path === '/login' || path === '/mfa' || path === '/api/auth/login' || path === '/api/auth/mfa/verify') {
    const limit = path === '/api/auth/mfa/verify' ? 8 : path === '/api/auth/login' ? 10 : 30;
    const limited = rateLimit(request, limit);
    if (limited) return security(limited, request);
  }

  if (isApi && path === '/api/health') {
    const limited = rateLimit(request, 120);
    if (limited) return security(limited, request);
  } else if (isApi) {
    const unsupported = rejectUnsupportedMethod(request, API_METHODS);
    if (unsupported) return security(unsupported, request);
    const limited = rateLimit(request, request.method === 'GET' ? 180 : 30);
    if (limited) return security(limited, request);
    if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
      const blocked = rejectCrossOrigin(request);
      if (blocked) return security(blocked, request);
      const ct = request.headers.get('content-type') || '';
      if (ct && !ct.includes('application/json') && !ct.includes('text/plain')) {
        return security(
          NextResponse.json({ error: 'Unsupported content type' }, { status: 415, headers: { 'Cache-Control': 'no-store' } }),
          request,
        );
      }
    }
  }

  if (selfAuthenticated || publicPath) return security(response, request);

  let session: AuthSession | null = null;
  try {
    session = await getSessionFromToken(request.cookies.get(SESSION_COOKIE_NAME)?.value);
  } catch (err) {
    console.error('[proxy] Neon session check failed', err);
    return security(
      NextResponse.json({ error: 'Authentication service unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } }),
      request,
    );
  }

  if (!session) {
    if (isApi) {
      return security(
        NextResponse.json({ error: 'Authentication required' }, { status: 401, headers: { 'Cache-Control': 'no-store' } }),
        request,
      );
    }
    const redirect = request.nextUrl.clone();
    redirect.pathname = '/login';
    redirect.searchParams.set('next', safeNextPath(path));
    return security(NextResponse.redirect(redirect), request);
  }

  if (path !== '/mfa' && path !== '/api/auth/mfa' && path !== '/api/auth/mfa/verify' && path !== '/api/auth/logout') {
    try {
      const mfaEnabled = await userHasVerifiedTotp(session.userId);
      if (mfaEnabled && !isMfaFresh(session)) {
        if (isApi) {
          return security(
            NextResponse.json({ error: 'Two-factor verification required' }, { status: 401, headers: { 'Cache-Control': 'no-store' } }),
            request,
          );
        }
        const redirect = request.nextUrl.clone();
        redirect.pathname = '/mfa';
        redirect.searchParams.set('next', safeNextPath(path));
        return security(NextResponse.redirect(redirect), request);
      }
    } catch {
      return security(
        NextResponse.json({ error: 'Authentication verification unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } }),
        request,
      );
    }
  }

  return security(response, request);
}

function security(response: NextResponse, request: NextRequest) {
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), serial=(), display-capture=(), magnetometer=(), gyroscope=(), accelerometer=(), midi=()');
  response.headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  response.headers.set('Cross-Origin-Resource-Policy', 'same-origin');
  response.headers.set('X-DNS-Prefetch-Control', 'off');
  response.headers.set('X-Permitted-Cross-Domain-Policies', 'none');
  response.headers.set('X-Download-Options', 'noopen');
  response.headers.set('Origin-Agent-Cluster', '?1');
  response.headers.set(
    'Content-Security-Policy',
    `default-src 'self'; base-uri 'self'; frame-ancestors 'none'; object-src 'none'; form-action 'self'; img-src 'self' data: blob: https://picsum.photos https://fastly.picsum.photos; font-src 'self' data: https://fonts.gstatic.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; script-src 'self' 'unsafe-inline'; connect-src 'self'; frame-src 'self'; upgrade-insecure-requests`,
  );
  response.headers.set('Cache-Control', request.nextUrl.pathname.startsWith('/api/') ? 'private, no-store' : 'no-cache');
  response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  if (request.nextUrl.protocol === 'https:') {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }
  return response;
}

export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'] };
