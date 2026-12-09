import Link from 'next/link';

export default function News({ items, more }) {
  const [a, ...rest] = items;
  return (
    <>
      <div className="news">
        <article className="lead-card glass">
          <div className="kicker">{a.k}</div>
          <h1>{a.h}</h1>
          {a.p && <p>{a.p}</p>}
          {a.s && <div className="stats">{a.s.map(([v, l]) => <div key={l}><b>{v}</b><span>{l}</span></div>)}</div>}
        </article>
        {rest.slice(0, 4).map((n, i) => (
          <article className="nc glass" style={{ '--i': i + 1 }} key={n.h}>
            <div className="kicker">{n.k}</div>
            <h3>{n.h}</h3>
            {n.link && <Link className="more" href={`/${n.link}`}>Подробнее о лиге →</Link>}
          </article>
        ))}
      </div>
      {more.length > 0 && (
        <div className="ticker" aria-label="Лента новостей">
          <div>{[...more, ...more].map((n, i) => <span key={i}><em>{n.k.split(' · ')[0]}</em>{n.h}</span>)}</div>
        </div>
      )}
    </>
  );
}
