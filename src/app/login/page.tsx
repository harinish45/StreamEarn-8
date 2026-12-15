'use client';

import { FormEvent, Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, Lock, Mail, ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

function safeNextPath(value: string | null): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return '/';
  if (value === '/login' || value.startsWith('/login?')) return '/';
  return value;
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    if (!cooldownUntil) return;
    const tick = () => {
      const secs = Math.max(0, Math.ceil((cooldownUntil - Date.now()) / 1000));
      setRemaining(secs);
      if (secs === 0) setCooldownUntil(0);
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [cooldownUntil]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (loading || cooldownUntil > Date.now()) return;
    setError('');
    setLoading(true);

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      setError('Enter both your email and password.');
      setLoading(false);
      return;
    }

    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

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

  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#06070c] px-4 py-10 text-zinc-100">
      <style>{`
        @keyframes se-orb-a {
          0%, 100% { transform: translate3d(-12%, -10%, 0) scale(1); }
          50% { transform: translate3d(14%, 12%, 0) scale(1.12); }
        }
        @keyframes se-orb-b {
          0%, 100% { transform: translate3d(12%, 14%, 0) scale(1.06); }
          50% { transform: translate3d(-14%, -10%, 0) scale(0.94); }
        }
        @keyframes se-rise {
          from { opacity: 0; transform: translate3d(0, 18px, 0) scale(0.985); }
          to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
        }
        @keyframes se-sheen {
          0% { transform: translate3d(-120%, 0, 0); }
          100% { transform: translate3d(220%, 0, 0); }
        }
        @keyframes se-grid-drift {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(48px, 48px, 0); }
        }
        .se-orb-a { animation: se-orb-a 16s ease-in-out infinite; will-change: transform; }
        .se-orb-b { animation: se-orb-b 20s ease-in-out infinite; will-change: transform; }
        .se-rise { animation: se-rise 0.55s cubic-bezier(0.22, 1, 0.36, 1) both; will-change: transform, opacity; }
        .se-rise-1 { animation-delay: 0.06s; }
        .se-rise-2 { animation-delay: 0.14s; }
        .se-grid {
          background-image:
            linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px);
          background-size: 48px 48px;
          animation: se-grid-drift 18s linear infinite;
          will-change: transform;
        }
        .se-btn::after {
          content: '';
          position: absolute;
          inset: 0;
          width: 40%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.28), transparent);
          transform: translate3d(-120%, 0, 0);
          animation: se-sheen 4.8s ease-in-out infinite;
          pointer-events: none;
        }
        @media (prefers-reduced-motion: reduce) {
          .se-orb-a, .se-orb-b, .se-rise, .se-grid, .se-btn::after {
            animation: none !important;
          }
        }
      `}</style>

      {/* GPU-composited animated backdrop (no animated blur filters = zero lag) */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="se-grid absolute -inset-12 opacity-60" />
        <div
          className="se-orb-a absolute -left-24 -top-24 h-[34rem] w-[34rem] rounded-full opacity-55"
          style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.42) 0%, rgba(56,189,248,0.14) 42%, transparent 72%)' }}
        />
        <div
          className="se-orb-b absolute -bottom-28 -right-24 h-[36rem] w-[36rem] rounded-full opacity-50"
          style={{ background: 'radial-gradient(circle, rgba(236,72,153,0.32) 0%, rgba(168,85,247,0.18) 44%, transparent 72%)' }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(6,7,12,0.82)_80%)]" />
      </div>

      <div className="relative z-10 w-full max-w-[420px]">
        <div className="se-rise mb-6 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium tracking-wide text-zinc-300 backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
            <span>StreamEarn Command Center</span>
          </div>
          <h1 className="mt-4 bg-gradient-to-b from-white via-zinc-100 to-zinc-400 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">
            Welcome back
          </h1>
          <p className="mt-1.5 text-sm text-zinc-400">
            Protected sign-in with multi-layer defense &amp; MFA
          </p>
        </div>

        <form
          onSubmit={submit}
          noValidate
          className="se-rise se-rise-1 relative overflow-hidden rounded-3xl border border-white/[0.12] bg-[#0d1018]/85 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.55)] backdrop-blur-md sm:p-7"
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/70 to-transparent" />

          <div className="space-y-4">
            <label className="block text-xs font-medium uppercase tracking-[0.12em] text-zinc-400">
              Email address
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] pl-10 pr-3 text-sm font-normal normal-case tracking-normal text-white outline-none transition duration-150 placeholder:text-zinc-500 focus:border-indigo-400/70 focus:bg-white/[0.07] focus:ring-2 focus:ring-indigo-500/25"
                  required
                  maxLength={320}
                  autoCapitalize="none"
                  spellCheck={false}
                />
              </div>
            </label>

            <label className="block text-xs font-medium uppercase tracking-[0.12em] text-zinc-400">
              Password
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] pl-10 pr-11 text-sm font-normal normal-case tracking-normal text-white outline-none transition duration-150 placeholder:text-zinc-500 focus:border-indigo-400/70 focus:bg-white/[0.07] focus:ring-2 focus:ring-indigo-500/25"
                  required
                  maxLength={256}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/10 hover:text-white"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            {error && (
              <div role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || remaining > 0}
              className="se-btn relative mt-1 flex h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 text-sm font-semibold text-white shadow-[0_8px_28px_rgba(99,102,241,0.35)] transition duration-150 hover:brightness-110 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-55"
            >
              <span>
                {remaining > 0
                  ? `Wait ${remaining}s to retry`
                  : loading
                    ? 'Verifying credentials…'
                    : 'Sign in securely'}
              </span>
              {!loading && remaining === 0 && <ArrowRight className="h-4 w-4" />}
            </button>
          </div>

          <div className="mt-5 flex items-center justify-center gap-2 border-t border-white/[0.07] pt-4 text-[11px] text-zinc-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>CSP · HSTS · Rate Limiting · MFA AAL2</span>
          </div>
        </form>

        <p className="se-rise se-rise-2 mt-5 text-center text-[11px] text-zinc-500">
          Unauthorized access attempts are blocked and rate-limited.
        </p>
      </div>
    </main>
  );
}
