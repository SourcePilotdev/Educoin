'use client';
import { useState } from 'react';
import { LangSelect, useT } from '@/hooks/useT';
import { sb } from '@/lib/supabase';
export default function Login() {
  const { t } = useT();
  const [bad, setBad] = useState(false), [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setBad(false);
    const f = new FormData(e.currentTarget);
    const { error } = await sb().auth.signInWithPassword({ email: String(f.get('email')), password: String(f.get('password')) });
    if (error) { setBad(true); setBusy(false); } else location.assign('/');
  }
  return <main className="login">
    <div className="coin" aria-hidden>E</div><h1>EDUCOIN</h1>
    <form onSubmit={submit}>
      <input name="email" type="email" required placeholder={t('email')} aria-label={t('email')} />
      <input name="password" type="password" required placeholder={t('password')} aria-label={t('password')} />
      <button disabled={busy}>{t('login')}</button>
      {bad && <p role="alert">{t('badLogin')}</p>}
    </form>
    <LangSelect />
  </main>;
}
