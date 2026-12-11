'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const go = id => document.getElementById('s-' + id)?.scrollIntoView();

export default function Header({ nav, src }) {
  const path = usePathname();
  return (
    <header className="bar">
      <div className="wrap pad top">
        <Link className="brand" href="/">
          <svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" strokeWidth="2.5" /><path d="M20 12l7 5-2.7 8h-8.6L13 17z" fill="currentColor" /><path d="M20 2v10M37 15l-10 2M31 34l-6.7-9M9 34l6.7-9M3 15l10 2" stroke="currentColor" strokeWidth="2" /></svg>
          Гол-Таблица
        </Link>
        <nav className="sec" aria-label="Разделы">
          <button type="button" onClick={() => go('news')}>Новости</button>
          <button type="button" onClick={() => go('results')}>Результаты</button>
          <button type="button" onClick={() => go('tables')}>Таблицы</button>
          {path !== '/' && <button type="button" onClick={() => go('scorers')}>Бомбардиры</button>}
        </nav>
        <span className="src">{src}</span>
      </div>
      <nav className="wrap pad chips" aria-label="Лиги">
        <Link href="/" aria-current={path === '/' ? 'page' : undefined}>Все лиги</Link>
        {nav.map(l => <Link key={l.id} href={`/${l.id}`} aria-current={path === `/${l.id}` ? 'page' : undefined}>{l.name}</Link>)}
      </nav>
    </header>
  );
}
