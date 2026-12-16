'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AuthPage } from '@/components/ui/auth-page';

function safeNextPath(value: string | null): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return '/';
  if (value === '/login' || value.startsWith('/login?')) return '/';
  return value;
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginController />
    </Suspense>
  );
}

function LoginController() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<'google' | 'github' | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  useEffect(() => {
    const errParam = searchParams.get('error');
    if (errParam === 'oauth_unconfigured') {
      const provider = searchParams.get('provider') === 'github' ? 'GitHub' : 'Google';
      setError(`${provider} OAuth isn't configured in Vercel env vars yet. Sign in with email & password (harinishsv@gmail.com) for now.`);
    } else if (errParam === 'oauth_failed') {
      setError('Social sign-in could not be completed. Please try email & password.');
    }
  }, [searchParams]);

  useEffect(() => {
    if (!cooldownUntil) return;
    const tick = () => {
      const secs = Math.max(0, Math.ceil((cooldownUntil - Date.now()) / 1000));
      setCooldownSeconds(secs);
      if (secs === 0) setCooldownUntil(0);
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [cooldownUntil]);

  async function handleEmailSignIn(email: string, password: string) {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const nextAttempts = attempts + 1;
        setAttempts(nextAttempts);
        if (nextAttempts >= 5 || res.status === 429) {
          setCooldownUntil(Date.now() + 30_000);
          setAttempts(0);
        }
        throw new Error(typeof data?.error === 'string' ? data.error : 'Sign-in failed. Please try again.');
      }

      setAttempts(0);
      const next = safeNextPath(searchParams.get('next'));
      router.replace(data?.mfaRequired ? `/mfa?next=${encodeURIComponent(next)}` : next);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed. Please try again.');
      setLoading(false);
    }
  }

  async function handleOAuthSignIn(provider: 'google' | 'github') {
    setError('');
    setOauthLoading(provider);
    const next = safeNextPath(searchParams.get('next'));
    window.location.assign(`/api/auth/oauth/${provider}?next=${encodeURIComponent(next)}`);
  }

  return (
    <AuthPage
      onEmailSignIn={handleEmailSignIn}
      onOAuthSignIn={handleOAuthSignIn}
      error={error}
      loading={loading}
      oauthLoading={oauthLoading}
      cooldownSeconds={cooldownSeconds}
      homeHref="/"
    />
  );
}
