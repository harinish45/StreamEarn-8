'use client';

import { FormEvent, useEffect, useState } from 'react';

type MfaStatus = { enabled: boolean; factorId: string | null };

export function MfaSettings() {
  const [status, setStatus] = useState<MfaStatus | null>(null);
  const [enrolling, setEnrolling] = useState(false);
  const [secret, setSecret] = useState('');
  const [otpauthUri, setOtpauthUri] = useState('');
  const [factorId, setFactorId] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const refresh = async () => {
    try {
      const res = await fetch('/api/auth/mfa', { cache: 'no-store' });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setStatus({ enabled: Boolean(data.enabled), factorId: data.factorId || null });
    } catch {
      setStatus({ enabled: false, factorId: null });
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const startEnroll = async () => {
    setError('');
    setBusy(true);
    try {
      const res = await fetch('/api/auth/mfa', { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Could not start setup.');
      setFactorId(data.factorId);
      setSecret(data.secret);
      setOtpauthUri(data.otpauthUri || '');
      setEnrolling(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start setup.');
    } finally {
      setBusy(false);
    }
  };

  const verify = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await fetch('/api/auth/mfa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ factorId, code: code.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Incorrect code.');
      setEnrolling(false);
      setCode('');
      setSecret('');
      setOtpauthUri('');
      setFactorId('');
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!window.confirm('Turn off two-factor authentication? You will only need your password to sign in.')) return;
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/auth/mfa', { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Could not turn off two-factor authentication.');
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not turn off two-factor authentication.');
    } finally {
      setBusy(false);
    }
  };

  if (status === null) {
    return <p className="text-xs text-muted-foreground">Loading two-factor status…</p>;
  }

  if (status.enabled) {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
          <div>
            <p className="text-sm font-medium">Two-factor authentication is on</p>
            <p className="text-xs text-muted-foreground">Stored securely in Cloudflare D1. You&apos;ll need a TOTP code to sign in.</p>
          </div>
          <button
            type="button"
            onClick={() => void remove()}
            disabled={busy}
            className="shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10 disabled:opacity-50"
          >
            Turn off
          </button>
        </div>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      </div>
    );
  }

  if (enrolling) {
    return (
      <form onSubmit={verify} className="space-y-3 rounded-lg border p-3">
        <p className="text-sm font-medium">Add this secret key to Google Authenticator (or any TOTP app)</p>
        {secret && (
          <div className="space-y-1.5 rounded-md bg-muted p-3 text-xs">
            <p className="text-muted-foreground">Setup key (Base32):</p>
            <code className="block break-all font-mono text-sm font-semibold">{secret}</code>
            {otpauthUri && (
              <a href={otpauthUri} className="inline-block text-primary underline underline-offset-2">
                Open directly in authenticator app
              </a>
            )}
          </div>
        )}
        <label className="block text-sm font-medium">
          6-digit code
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            inputMode="numeric"
            autoComplete="one-time-code"
            className="mt-1.5 h-10 w-full rounded-lg border bg-background px-3 text-center tracking-[0.3em] outline-none focus:ring-2 focus:ring-ring"
            maxLength={6}
            required
          />
        </label>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={busy || code.length !== 6}
            className="h-9 rounded-lg bg-foreground px-4 text-sm font-semibold text-background disabled:opacity-50"
          >
            {busy ? 'Verifying…' : 'Verify & enable'}
          </button>
          <button
            type="button"
            onClick={() => {
              setEnrolling(false);
              setCode('');
              setSecret('');
              setOtpauthUri('');
              setFactorId('');
              setError('');
            }}
            disabled={busy}
            className="h-9 rounded-lg border px-4 text-sm font-medium"
          >
            Cancel
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
        <div>
          <p className="text-sm font-medium">Two-factor authentication is off</p>
          <p className="text-xs text-muted-foreground">Add an extra TOTP step at sign-in using Google Authenticator or a similar app.</p>
        </div>
        <button
          type="button"
          onClick={() => void startEnroll()}
          disabled={busy}
          className="shrink-0 rounded-lg bg-foreground px-3 py-1.5 text-xs font-semibold text-background disabled:opacity-50"
        >
          {busy ? 'Starting…' : 'Enable'}
        </button>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
