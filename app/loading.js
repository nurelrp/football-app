import { NAV } from '@/lib/data';
import Header from '@/components/Header';

/* shown instantly on every navigation while the next page is on its way */
export default function Loading() {
  return (
    <>
      <Header nav={NAV} src="Загрузка…" />
      <main className="pad"><div className="wrap loading" role="status" aria-live="polite">
        <svg className="ball" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" strokeWidth="2.5" /><path d="M20 12l7 5-2.7 8h-8.6L13 17z" fill="currentColor" /><path d="M20 2v10M37 15l-10 2M31 34l-6.7-9M9 34l6.7-9M3 15l10 2" stroke="currentColor" strokeWidth="2" /></svg>
        <span>Загружаем…</span>
      </div></main>
    </>
  );
}
