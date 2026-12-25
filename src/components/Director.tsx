'use client';
import { useEffect, useState } from 'react';
import { useT } from '@/hooks/useT';
import { sb } from '@/lib/supabase';
import type { Order, Profile, Props, Role } from '@/types';
type G = { id: string; name: string };
export default function Director({ me, run, v }: Props) {
  const { t } = useT();
  const [users, setUsers] = useState<Profile[]>([]), [groups, setGroups] = useState<G[]>([]), [orders, setOrders] = useState<Order[]>([]);
  useEffect(() => {
    sb().from('profiles').select('*').order('full_name').then(r => setUsers(r.data ?? []));
    sb().from('groups').select('id,name').then(r => setGroups(r.data ?? []));
    sb().from('orders').select('*,products(name)').eq('status', 'pending').then(r => setOrders((r.data ?? []) as Order[]));
  }, [v]);
  const pick = (name: string, role: Role) => <select name={name} required defaultValue=""><option value="" disabled>{t(role)}</option>
    {users.filter(u => u.role === role).map(u => <option key={u.id} value={u.id}>{u.full_name}</option>)}</select>;
  const form = (table: string, title: 'addProduct' | 'addGroup' | 'enroll' | 'link', fields: React.ReactNode) =>
    <form className="card" onSubmit={e => { e.preventDefault(); const f = e.currentTarget; run(sb().from(table).insert(Object.fromEntries(new FormData(f)))).then(() => f.reset()); }}>
      <h2>{t(title)}</h2>{fields}<button>{t('add')}</button></form>;
  return <div className="grid">
    <section className="card wide"><h2>{t('orders')}</h2>
      {!orders.length && <p>{t('empty')}</p>}
      {orders.map(o => <div className="row" key={o.id}><span>{users.find(u => u.id === o.student_id)?.full_name}: {o.products?.name} ({o.price} XP)</span>
        {[true, false].map(ok => <button key={String(ok)} onClick={() => confirm(t('confirm')) && run(sb().rpc('review_order', { o: o.id, ok }))}>{t(ok ? 'approve' : 'reject')}</button>)}</div>)}
    </section>
    <section className="card wide"><h2>{t('users')}</h2>
      {users.map(u => <div className="row" key={u.id}><span>{u.full_name}</span>
        <select disabled={u.id === me.id} value={u.role} onChange={e => confirm(t('confirm')) && run(sb().rpc('set_account', { u: u.id, r: e.target.value, a: u.active }))}>
          {(['director', 'teacher', 'student', 'parent'] as const).map(r => <option key={r} value={r}>{t(r)}</option>)}</select>
        <label><input type="checkbox" disabled={u.id === me.id} checked={u.active} onChange={() => confirm(t('confirm')) && run(sb().rpc('set_account', { u: u.id, r: u.role, a: !u.active }))} /> {t('active')}</label></div>)}
    </section>
    {form('products', 'addProduct', <><input name="name" required placeholder={t('name')} /><input name="price" type="number" min="1" required placeholder={t('price')} /><input name="stock" type="number" min="0" required placeholder={t('stock')} /></>)}
    {form('groups', 'addGroup', <><input name="name" required maxLength={80} placeholder={t('name')} />{pick('teacher_id', 'teacher')}</>)}
    {form('group_students', 'enroll', <><select name="group_id" required defaultValue=""><option value="" disabled>{t('groups')}</option>{groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}</select>{pick('student_id', 'student')}</>)}
    {form('parent_students', 'link', <>{pick('parent_id', 'parent')}{pick('student_id', 'student')}</>)}
  </div>;
}
