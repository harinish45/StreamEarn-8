'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AuthPage } from '@/components/ui/auth-page';
import { createClient } from '@/lib/supabase/client';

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
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) {
        const nextAttempts = attempts + 1;
        setAttempts(nextAttempts);
        if (nextAttempts >= 5) {
          setCooldownUntil(Date.now() + 30_000);
          setAttempts(0);
        }
        const message = signInError.message.toLowerCase();
        if (message.includes('invalid login credentials')) {
          throw new Error('Email or password is incorrect. Check both and try again.');
        }
        if (message.includes('email not confirmed')) {
          throw new Error('Please confirm your email address before signing in.');
        }
        if (message.includes('too many requests')) {
          setCooldownUntil(Date.now() + 30_000);
          throw new Error('Too many sign-in attempts. Please wait 30 seconds and try again.');
        }
        throw new Error('Sign-in is currently unavailable. Please try again.');
      }

      setAttempts(0);
      router.replace(safeNextPath(searchParams.get('next')));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed. Please try again.');
      setLoading(false);
    }
  }

  async function handleOAuthSignIn(provider: 'google' | 'github') {
    setError('');
    setOauthLoading(provider);
    const label = provider === 'google' ? 'Google' : 'GitHub';
    try {
      const supabase = createClient();
      const next = safeNextPath(searchParams.get('next'));
      const redirectTo = `${window.location.origin}${next}`;
      const { data, error: oauthError } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo, skipBrowserRedirect: true },
      });
      if (oauthError || !data?.url) {
        throw new Error(`${label} sign-in is not enabled yet. Please sign in with your email and password.`);
      }

      // Preflight so a disabled provider shows a friendly inline message instead of a raw JSON 400 page.
      const check = await fetch(data.url, { method: 'GET', redirect: 'manual' }).catch(() => null);
      if (check && check.status === 400) {
        throw new Error(`${label} sign-in isn't enabled in Supabase yet. Sign in with email & password (harinishsv@gmail.com) for now.`);
      }

      window.location.assign(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : `${label} sign-in failed. Please use email and password.`);
      setOauthLoading(null);
    }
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
