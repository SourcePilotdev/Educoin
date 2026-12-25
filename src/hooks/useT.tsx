'use client';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { dict, langs, type Lang, type Key } from '@/translations';
const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: 'ru', setLang: () => {} });
export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, set] = useState<Lang>('ru');
  useEffect(() => { const l = localStorage.getItem('lang') as Lang; if (langs.includes(l)) set(l); }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const setLang = (l: Lang) => { localStorage.setItem('lang', l); set(l); };
  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>;
}
export function useT() {
  const { lang, setLang } = useContext(Ctx);
  const t = (k: Key | string) => dict[k]?.[langs.indexOf(lang)] ?? k;
  return { t, lang, setLang };
}
export function LangSelect() {
  const { t, lang, setLang } = useT();
  return <select aria-label={t('lang')} value={lang} onChange={e => setLang(e.target.value as Lang)}>
    <option value="ru">Русский</option><option value="uz">O‘zbekcha</option><option value="en">English</option><option value="tg">Тоҷикӣ</option>
  </select>;
}
