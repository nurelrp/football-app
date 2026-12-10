import Link from 'next/link';
import { getLeagues, table, news, standings, NAV } from '@/lib/data';
import Header from '@/components/Header';
import Sections from '@/components/Sections';
import News from '@/components/News';
import MatchCard from '@/components/MatchCard';
import TablesTabs from '@/components/TablesTabs';

// prebuilt page, refreshed in the background at most every 5 minutes (ISR): clicks get an instant response
export const revalidate = 300;

export default async function Home() {
  const { src, leagues } = await getLeagues();
  const all = leagues.map(l => { const tb = table(l); return { l, ns: news(l, tb) }; });
  const cards = all.filter(x => !x.l.ucl).map(x => ({ ...x.ns[0], link: x.l.id }));
  const more = all.flatMap(x => x.l.ucl ? x.ns : x.ns.slice(1));

  const results = all.map(({ l }, bi) => {
    const ms = [...(l.rounds[l.cur - 1] || [])].sort((a, b) => b.ts - a.ts).slice(0, 8);
    return (
      <div className="lgb glass" style={{ '--i': bi }} key={l.id}>
        <div className="lgh"><h3>{l.name}</h3><small>{l.land} · {l.cur}-й тур</small><Link className="more" href={`/${l.id}`}>Все матчи →</Link></div>
        <div className="mgrid">{ms.map((m, i) => <MatchCard m={m} i={i} key={m.h + m.a} />)}</div>
      </div>
    );
  });

  return (
    <>
      <Header nav={NAV} src={src} />
      <Sections
        src={src}
        news={<News items={cards} more={more} />}
        results={results}
        tablesTitle="Таблицы топ-5 лиг"
        tables={<TablesTabs all={leagues.filter(l => !l.ucl).map(standings)} />}
      />
    </>
  );
}
