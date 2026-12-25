'use client';
import { useEffect, useState } from 'react';
import { useT } from '@/hooks/useT';
import { sb } from '@/lib/supabase';
import type { Order, Product, Profile, Props } from '@/types';
type Tx = { id: number; amount: number; reason: string; created_at: string };
type Att = { id: number; day: string; status: string };
function Progress({ s, v }: { s: Profile; v: number }) {
  const { t, lang } = useT();
  const [tx, setTx] = useState<Tx[]>([]), [att, setAtt] = useState<Att[]>([]), [orders, setOrders] = useState<Order[]>([]);
  useEffect(() => {
    sb().from('xp_transactions').select('*').eq('student_id', s.id).order('created_at', { ascending: false }).limit(20).then(r => setTx(r.data ?? []));
    sb().from('attendance').select('*').eq('student_id', s.id).order('day', { ascending: false }).limit(20).then(r => setAtt(r.data ?? []));
    sb().from('orders').select('*,products(name)').eq('student_id', s.id).order('created_at', { ascending: false }).limit(20).then(r => setOrders((r.data ?? []) as Order[]));
  }, [s.id, v]);
  const date = (d: string) => new Date(d).toLocaleDateString(lang === 'tg' ? 'tg-TJ' : lang);
  const list = (title: string, rows: [string | number, string, string][]) => <section className="card"><h2>{t(title)}</h2>
    {!rows.length && <p>{t('empty')}</p>}{rows.map(([k, a, b]) => <div className="row" key={k}><span>{a}</span><em>{b}</em></div>)}</section>;
  return <>
    <section className="card wide hero"><div className="coin" aria-hidden>E</div><div><h2>{s.full_name}</h2><strong>{s.xp} XP</strong>
      <p>{t('level')} {Math.floor(s.xp / 100) + 1}</p><progress value={s.xp % 100} max={100} /></div></section>
    {list('history', tx.map(x => [x.id, `${date(x.created_at)}: ${t(x.reason.split(':')[0])}`, `${x.amount > 0 ? '+' : ''}${x.amount}`]))}
    {list('attendance', att.map(a => [a.id, date(a.day), t(a.status)]))}
    {list('orders', orders.map(o => [o.id, o.products?.name ?? '', t(o.status)]))}
  </>;
}
export function Student({ me, run, v }: Props) {
  const { t } = useT();
  const [products, setProducts] = useState<Product[]>([]);
  useEffect(() => { sb().from('products').select('*').eq('active', true).then(r => setProducts(r.data ?? [])); }, [v]);
  return <div className="grid"><Progress s={me} v={v} />
    <section className="card wide"><h2>{t('shop')}</h2>{!products.length && <p>{t('empty')}</p>}
      {products.map(p => <div className="row" key={p.id}><span>{p.name} <em>{p.price} XP</em></span><small>{t('stock')}: {p.stock}</small>
        <button disabled={!p.stock || me.xp < p.price} onClick={() => confirm(t('confirm')) && run(sb().rpc('request_order', { p: p.id }))}>{t('buy')}</button></div>)}
    </section></div>;
}
export function Parent({ me, v }: Props) {
  const { t } = useT();
  const [kids, setKids] = useState<Profile[]>([]);
  useEffect(() => { sb().from('parent_students').select('profiles!parent_students_student_id_fkey(*)').eq('parent_id', me.id)
    .then(r => setKids(((r.data ?? []) as unknown as { profiles: Profile }[]).map(x => x.profiles))); }, [me.id, v]);
  return <div className="grid">{!kids.length && <p>{t('empty')}</p>}{kids.map(k => <Progress key={k.id} s={k} v={v} />)}</div>;
}
