'use client';

import React, { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

/** Admin sign-in: username, password and, when enabled, an authenticator code. */
export function AdminLogin() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [needsCode, setNeedsCode] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const codeRef = useRef<HTMLInputElement>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, ...(needsCode ? { code } : {}) }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; mfaRequired?: boolean };
      if (res.ok) {
        router.refresh();
        return;
      }
      if (data.mfaRequired) {
        setNeedsCode(true);
        setTimeout(() => codeRef.current?.focus(), 0);
      }
      setError(data.error ?? 'Sign-in failed.');
    } catch {
      setError('Network error. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const input = 'w-full border border-primary/40 bg-background px-3 py-3 font-mono text-base text-primary focus:border-primary';

  return (
    <main id="main" className="admin-shell flex min-h-dvh items-center justify-center p-6">
      <form onSubmit={submit} className="w-full max-w-sm space-y-5 border border-primary/30 p-8" aria-describedby="admin-login-note">
        <h1 className="font-space text-2xl font-bold text-primary">Admin sign-in</h1>
        <p id="admin-login-note" className="text-sm text-primary/85">
          Owner access only. Sessions end after 30 minutes of inactivity.
        </p>
        <div className="space-y-2">
          <label htmlFor="admin-username" className="block text-sm text-primary">
            Username
          </label>
          <input id="admin-username" autoComplete="username" required value={username} onChange={(e) => setUsername(e.target.value)} className={input} />
        </div>
        <div className="space-y-2">
          <label htmlFor="admin-password" className="block text-sm text-primary">
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={input}
          />
        </div>
        {needsCode && (
          <div className="space-y-2">
            <label htmlFor="admin-code" className="block text-sm text-primary">
              Authenticator code
            </label>
            <input
              ref={codeRef}
              id="admin-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9 ]*"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className={input}
            />
          </div>
        )}
        <p role="alert" className="min-h-6 text-sm text-red-300">
          {error}
        </p>
        <button
          type="submit"
          aria-disabled={busy}
          className="inline-flex min-h-11 w-full items-center justify-center bg-primary font-mono text-sm font-bold uppercase tracking-widest text-black hover:bg-glow"
        >
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </main>
  );
}
