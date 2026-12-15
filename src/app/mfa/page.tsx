'use client';

import { FormEvent, Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, KeyRound, ShieldCheck } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

function safeNextPath(value: string | null): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return '/';
  if (value === '/mfa' || value.startsWith('/mfa?')) return '/';
  return value;
}

export default function MfaPage() {
  return (
    <Suspense fallback={null}>
      <MfaChallenge />
    </Suspense>
  );
}

function MfaChallenge() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [factorId, setFactorId] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const supabase = createClient();
        const { data, error: listError } = await supabase.auth.mfa.listFactors();
        if (listError) throw listError;
        const verified = data?.all?.find((f) => f.factor_type === 'totp' && f.status === 'verified');
        if (cancelled) return;
        if (!verified) {
          router.replace(safeNextPath(searchParams.get('next')));
          return;
        }
        setFactorId(verified.id);
        setReady(true);
      } catch {
        if (!cancelled) {
          setError('Unable to load two-factor status. Please try signing in again.');
          setReady(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router, searchParams]);

  async function verifyCode(nextCode: string) {
    if (loading || !factorId || nextCode.length !== 6) return;
    setError('');
    setLoading(true);
    try {
      const supabase = createClient();
      const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId });
      if (challengeError) throw challengeError;
      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId,
        challengeId: challenge.id,
        code: nextCode,
      });
      if (verifyError) throw new Error('Incorrect code. Check your authenticator app and try again.');
      router.replace(safeNextPath(searchParams.get('next')));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed. Please try again.');
      setLoading(false);
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    await verifyCode(code.trim());
  }

  async function signOut() {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Destination login page still enforces valid session.
    }
    router.replace('/login');
    router.refresh();
  }

  if (!ready) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#06070c] px-4 text-zinc-300">
        <div className="flex items-center gap-2.5 text-sm">
          <ShieldCheck className="h-4 w-4 animate-pulse text-indigo-400" />
          <span>Checking two-factor verification…</span>
        </div>
      </main>
    );
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#06070c] px-4 py-10 text-zinc-100">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0">
        <div
          className="absolute left-1/2 top-1/2 h-[38rem] w-[38rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40"
          style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.28) 0%, rgba(99,102,241,0.18) 45%, transparent 72%)' }}
        />
      </div>

      <form
        onSubmit={submit}
        noValidate
        className="relative z-10 w-full max-w-[400px] overflow-hidden rounded-3xl border border-white/[0.12] bg-[#0d1018]/85 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.55)] backdrop-blur-md sm:p-7"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/70 to-transparent" />
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-500/10 text-emerald-300">
          <KeyRound className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-center text-2xl font-bold tracking-tight text-white">Two-factor verification</h1>
        <p className="mt-1.5 text-center text-sm text-zinc-400">
          Enter the 6-digit code from Google Authenticator or your TOTP app.
        </p>

        <div className="mt-6 space-y-4">
          <label className="block text-xs font-medium uppercase tracking-[0.12em] text-zinc-400">
            Authenticator code
            <input
              value={code}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
                setCode(digits);
                if (digits.length === 6) void verifyCode(digits);
              }}
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="000000"
              className="mt-1.5 h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-center font-mono text-2xl tracking-[0.42em] text-white outline-none transition placeholder:text-zinc-600 focus:border-emerald-400/70 focus:bg-white/[0.07] focus:ring-2 focus:ring-emerald-500/25"
              maxLength={6}
              autoFocus
              required
              disabled={!factorId}
            />
          </label>
          {error && (
            <div role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-200">
              {error}
            </div>
          )}
          <button
            disabled={loading || code.length !== 6 || !factorId}
            className="h-11 w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(16,185,129,0.28)] transition hover:brightness-110 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? 'Verifying…' : 'Verify code'}
          </button>
          <button
            type="button"
            onClick={signOut}
            className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 text-xs font-medium text-zinc-300 transition hover:bg-white/[0.06]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Sign in with a different account
          </button>
        </div>
      </form>
    </main>
  );
}
