'use client';

import React, { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AtSignIcon,
  ChevronLeftIcon,
  EyeIcon,
  EyeOffIcon,
  GithubIcon,
  LockIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from 'lucide-react';
import { Button } from './button';
import { Input } from './input';
import { cn } from '@/lib/utils';

export interface AuthPageProps {
  onEmailSignIn?: (email: string, password: string) => Promise<void>;
  onOAuthSignIn?: (provider: 'google' | 'github') => Promise<void>;
  error?: string;
  loading?: boolean;
  oauthLoading?: 'google' | 'github' | null;
  cooldownSeconds?: number;
  homeHref?: string;
  className?: string;
}

export function AuthPage({
  onEmailSignIn,
  onOAuthSignIn,
  error,
  loading = false,
  oauthLoading = null,
  cooldownSeconds = 0,
  homeHref = '/',
  className,
}: AuthPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    setLocalError('');
  }, [error]);

  const activeError = error || localError;
  const busy = loading || oauthLoading !== null || cooldownSeconds > 0;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setLocalError('');

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      setLocalError('Enter both your email address and password.');
      return;
    }

    if (onEmailSignIn) {
      await onEmailSignIn(normalizedEmail, password);
    }
  }

  async function handleOAuth(provider: 'google' | 'github') {
    if (busy || !onOAuthSignIn) return;
    setLocalError('');
    await onOAuthSignIn(provider);
  }

  return (
    <main className={cn('relative min-h-screen bg-background text-foreground md:overflow-hidden lg:grid lg:grid-cols-2', className)}>
      {/* Left animated brand panel */}
      <div className="relative hidden h-full min-h-screen flex-col overflow-hidden border-r bg-muted/60 p-10 lg:flex">
        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-background via-background/20 to-transparent" />
        <div className="relative z-10 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-border/70 bg-background/80 backdrop-blur-sm">
            <SparklesIcon className="size-4 text-primary" />
          </div>
          <p className="text-xl font-semibold tracking-tight">StreamEarn</p>
        </div>

        <div className="relative z-10 mt-auto max-w-md space-y-4">
          <blockquote className="space-y-2">
            <p className="text-xl font-medium leading-snug tracking-tight">
              &ldquo;One command center for AI intelligence, verified opportunities, projects, and cybersecurity practice.&rdquo;
            </p>
            <footer className="flex items-center gap-2 font-mono text-xs font-semibold text-muted-foreground">
              <ShieldCheckIcon className="size-3.5 text-emerald-500" />
              <span>Protected with CSP · HSTS · Rate Limiting · MFA</span>
            </footer>
          </blockquote>
        </div>

        <div className="absolute inset-0">
          <FloatingPaths position={1} />
          <FloatingPaths position={-1} />
        </div>
      </div>

      {/* Right sign-in panel */}
      <div className="relative flex min-h-screen flex-col justify-center px-4 py-12 sm:px-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 isolate -z-10 overflow-hidden opacity-70"
        >
          <div className="absolute -right-24 -top-24 h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle,hsl(var(--foreground)/0.08)_0%,transparent_70%)]" />
          <div className="absolute -bottom-24 left-0 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.09)_0%,transparent_70%)]" />
        </div>

        <Button variant="ghost" className="absolute left-4 top-5 sm:left-6 sm:top-6" asChild>
          <Link href={homeHref}>
            <ChevronLeftIcon className="me-1.5 size-4" />
            Home
          </Link>
        </Button>

        <div className="mx-auto w-full max-w-sm space-y-5">
          <div className="flex items-center gap-2 lg:hidden">
            <SparklesIcon className="size-5 text-primary" />
            <p className="text-xl font-semibold tracking-tight">StreamEarn</p>
          </div>

          <div className="flex flex-col space-y-1">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Sign in to StreamEarn
            </h1>
            <p className="text-sm text-muted-foreground">
              Secure access to your workspace and MFA-protected dashboard.
            </p>
          </div>

          {onOAuthSignIn && (
            <>
              <div className="grid gap-2 sm:grid-cols-2">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  disabled={busy}
                  onClick={() => void handleOAuth('google')}
                  className="w-full"
                >
                  <GoogleIcon className="me-2 size-4" />
                  {oauthLoading === 'google' ? 'Redirecting…' : 'Google'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  disabled={busy}
                  onClick={() => void handleOAuth('github')}
                  className="w-full"
                >
                  <GithubIcon className="me-2 size-4" />
                  {oauthLoading === 'github' ? 'Redirecting…' : 'GitHub'}
                </Button>
              </div>
              <AuthSeparator />
            </>
          )}

          <form onSubmit={handleSubmit} className="space-y-3" noValidate>
            <div className="space-y-1.5">
              <label htmlFor="auth-email" className="text-xs font-medium text-muted-foreground">
                Email address
              </label>
              <div className="relative">
                <Input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  maxLength={320}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@example.com"
                  className="peer h-11 ps-9"
                  disabled={busy}
                  required
                />
                <div className="pointer-events-none absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-muted-foreground peer-disabled:opacity-50">
                  <AtSignIcon className="size-4" aria-hidden="true" />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="auth-password" className="text-xs font-medium text-muted-foreground">
                Password
              </label>
              <div className="relative">
                <Input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  maxLength={256}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="peer h-11 pe-10 ps-9"
                  disabled={busy}
                  required
                />
                <div className="pointer-events-none absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-muted-foreground peer-disabled:opacity-50">
                  <LockIcon className="size-4" aria-hidden="true" />
                </div>
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 end-0 flex w-10 items-center justify-center text-muted-foreground transition hover:text-foreground"
                >
                  {showPassword ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
                </button>
              </div>
            </div>

            {activeError && (
              <p
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
              >
                {activeError}
              </p>
            )}

            <Button type="submit" size="lg" disabled={busy} className="h-11 w-full font-semibold">
              {cooldownSeconds > 0
                ? `Wait ${cooldownSeconds}s to retry`
                : loading
                  ? 'Signing in…'
                  : 'Continue with Email'}
            </Button>
          </form>

          <p className="flex items-center justify-center gap-1.5 pt-2 text-center text-xs text-muted-foreground">
            <ShieldCheckIcon className="size-3.5 text-emerald-500" />
            <span>Multi-layer protection &amp; TOTP two-factor ready</span>
          </p>
        </div>
      </div>
    </main>
  );
}

function FloatingPaths({ position }: { position: number }) {
  const reducedMotion = useReducedMotion();
  const paths = Array.from({ length: 24 }, (_, i) => ({
    id: i,
    d: `M-${380 - i * 7 * position} -${189 + i * 8}C-${380 - i * 7 * position} -${189 + i * 8} -${312 - i * 7 * position} ${216 - i * 8} ${152 - i * 7 * position} ${343 - i * 8}C${616 - i * 7 * position} ${470 - i * 8} ${684 - i * 7 * position} ${875 - i * 8} ${684 - i * 7 * position} ${875 - i * 8}`,
    width: 0.6 + i * 0.035,
    // Deterministic duration avoids React hydration mismatches.
    duration: 22 + ((i * 3) % 11),
  }));

  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <svg
        className="h-full w-full text-slate-950 dark:text-white"
        viewBox="0 0 696 316"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <title>Background Paths</title>
        {paths.map((path) => (
          <motion.path
            key={path.id}
            d={path.d}
            stroke="currentColor"
            strokeWidth={path.width}
            strokeOpacity={0.08 + path.id * 0.022}
            initial={{ pathLength: reducedMotion ? 1 : 0.35, opacity: 0.45 }}
            animate={
              reducedMotion
                ? undefined
                : {
                    pathLength: [0.35, 1, 0.35],
                    opacity: [0.25, 0.55, 0.25],
                  }
            }
            transition={{
              duration: path.duration,
              repeat: Number.POSITIVE_INFINITY,
              ease: 'linear',
            }}
          />
        ))}
      </svg>
    </div>
  );
}

const GoogleIcon = (props: React.ComponentProps<'svg'>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M12.479,14.265v-3.279h11.049c0.108,0.571,0.164,1.247,0.164,1.979c0,2.46-0.672,5.502-2.84,7.669C18.744,22.829,16.051,24,12.483,24C5.869,24,0.308,18.613,0.308,12S5.869,0,12.483,0c3.659,0,6.265,1.436,8.223,3.307L18.392,5.62c-1.404-1.317-3.307-2.341-5.913-2.341C7.65,3.279,3.873,7.171,3.873,12s3.777,8.721,8.606,8.721c3.132,0,4.916-1.258,6.059-2.401c0.927-0.927,1.537-2.251,1.777-4.059L12.479,14.265z" />
  </svg>
);

const AuthSeparator = () => (
  <div className="flex w-full items-center justify-center">
    <div className="h-px w-full bg-border" />
    <span className="px-2 text-xs text-muted-foreground">OR</span>
    <div className="h-px w-full bg-border" />
  </div>
);
