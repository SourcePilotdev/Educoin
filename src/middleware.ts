import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
export async function middleware(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const db = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: list => {
        list.forEach(c => req.cookies.set(c.name, c.value));
        res = NextResponse.next({ request: req });
        list.forEach(c => res.cookies.set(c.name, c.value, c.options));
      },
    },
  });
  const path = req.nextUrl.pathname;
  const go = (to: string) => {
    if (path === to) return res;
    const r = NextResponse.redirect(new URL(to, req.url));
    res.cookies.getAll().forEach(c => r.cookies.set(c));
    return r;
  };
  const { data: { user } } = await db.auth.getUser();
  if (!user) return go('/login');
  const { data: p } = await db.from('profiles').select('role,active').eq('id', user.id).single();
  return go(p?.active ? `/${p.role}` : '/login');
}
export const config = { matcher: ['/', '/login', '/director', '/teacher', '/student', '/parent'] };
