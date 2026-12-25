import './globals.css';
import { LangProvider } from '@/hooks/useT';
export const metadata = { title: 'EDUCOIN', manifest: '/manifest.json' };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="ru"><body><LangProvider>{children}</LangProvider></body></html>;
}
