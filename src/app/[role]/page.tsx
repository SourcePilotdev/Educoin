'use client';
import { useCallback, useEffect, useState } from 'react';
import { LangSelect, useT } from '@/hooks/useT';
import { sb } from '@/lib/supabase';
import Director from '@/components/Director';
import Teacher from '@/components/Teacher';
import { Student, Parent } from '@/components/Student';
import type { Profile } from '@/types';
export default function Dashboard() {
  const { t } = useT();
  const [me, setMe] = useState<Profile | null>(null), [msg, setMsg] = useState(''), [v, setV] = useState(0);
  const load = useCallback(async () => {
    const { data: { user } } = await sb().auth.getUser();
    if (user) setMe((await sb().from('profiles').select('*').eq('id', user.id).single()).data);
  }, []);
  useEffect(() => { load(); }, [load, v]);
  // Every write goes through here: show the result, then reload.
  const run = async (q: PromiseLike<{ error: { message: string } | null }>) => {
    const { error } = await q;
    const code = error?.message ?? 'ok';
    setMsg(['ok', 'forbidden', 'duplicate', 'no_xp', 'no_stock'].includes(code) ? code : 'error');
    setV(x => x + 1);
  };
  if (!me) return <main>…</main>;
  const p = { me, run, v };
  return <main>
    <header><b>EDUCOIN</b><span>{me.full_name} ({t(me.role)})</span><LangSelect />
      <button onClick={async () => { await sb().auth.signOut(); location.assign('/login'); }}>{t('logout')}</button></header>
    {msg && <p role="status" onClick={() => setMsg('')}>{t(msg)}</p>}
    {me.role === 'director' ? <Director {...p} /> : me.role === 'teacher' ? <Teacher {...p} /> : me.role === 'parent' ? <Parent {...p} /> : <Student {...p} />}
  </main>;
}
