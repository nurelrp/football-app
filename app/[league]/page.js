import { notFound } from 'next/navigation';
import { getLeagues, getScorers, table, news, standings, NAV, LG } from '@/lib/data';
import Header from '@/components/Header';
import Sections from '@/components/Sections';
import News from '@/components/News';
import RoundResults from '@/components/RoundResults';
import LeagueTable from '@/components/LeagueTable';
import Scorers from '@/components/Scorers';

// every league page is prebuilt and refreshed in the background at most every 5 minutes (ISR)
export const revalidate = 300;
export const dynamicParams = false; // unknown league -> 404
export function generateStaticParams() {
  return LG.map(l => ({ league: l.id }));
}

export async function generateMetadata({ params }) {
  const { league } = await params;
  const lg = LG.find(l => l.id === league);
  return { title: lg ? `${lg.name}: новости, результаты, таблица · Гол-Таблица` : 'Гол-Таблица' };
}

export default async function LeaguePage({ params }) {
  const { league } = await params;
  const { src, leagues } = await getLeagues();
  const lg = leagues.find(l => l.id === league);
  if (!lg) notFound();
  const ns = news(lg, table(lg));
  const top = await getScorers(lg);

  return (
    <>
      <Header nav={NAV} src={src} />
      <Sections
        src={src}
        news={<News items={ns} more={ns.slice(1)} />}
        results={<RoundResults name={lg.name} land={lg.land} rounds={lg.rounds} cur={lg.cur} />}
        tablesTitle={lg.ucl ? 'Таблица общего этапа' : `Таблица · ${lg.name}`}
        tables={<LeagueTable s={standings(lg)} />}
        scorers={top?.length ? <Scorers rows={top} /> : null}
      />
    </>
  );
}
