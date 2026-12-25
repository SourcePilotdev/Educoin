'use client';
import { useEffect, useState } from 'react';
import { useT } from '@/hooks/useT';
import { sb } from '@/lib/supabase';
import type { Profile, Props } from '@/types';
type G = { id: string; name: string; group_students: { profiles: Profile }[] };
export default function Teacher({ run, v }: Props) {
  const { t } = useT();
  const [groups, setGroups] = useState<G[]>([]);
  useEffect(() => { sb().from('groups').select('id,name,group_students(profiles(*))').then(r => setGroups((r.data ?? []) as unknown as G[])); }, [v]);
  if (!groups.length) return <p>{t('empty')}</p>;
  return <>{groups.map(g => <section className="card" key={g.id}><h2>{g.name}</h2>
    {g.group_students.map(({ profiles: s }) => <div className="row" key={s.id}><span>{s.full_name} <em>{s.xp} XP</em></span>
      {['present', 'late', 'absent', 'excused'].map(st => <button className="ghost" key={st} onClick={() => run(sb().rpc('mark_attendance', { g: g.id, s: s.id, st }))}>{t(st)}</button>)}
      <form onSubmit={e => { e.preventDefault(); run(sb().rpc('award_xp', { s: s.id, amt: Number(new FormData(e.currentTarget).get('amt')) })); }}>
        <input name="amt" type="number" min="1" max="100" defaultValue="5" aria-label="XP" /><button>{t('award')}</button></form>
    </div>)}
  </section>)}</>;
}
