import { notFound } from 'next/navigation';
import { getLeagues, table, news, standings, NAV, LG } from '@/lib/data';
import Header from '@/components/Header';
import Sections from '@/components/Sections';
import News from '@/components/News';
import RoundResults from '@/components/RoundResults';
import LeagueTable from '@/components/LeagueTable';

export const dynamic = 'force-dynamic';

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

  return (
    <>
      <Header nav={NAV} src={src} />
      <Sections
        src={src}
        news={<News items={ns} more={ns.slice(1)} />}
        results={<RoundResults name={lg.name} land={lg.land} rounds={lg.rounds} cur={lg.cur} />}
        tablesTitle={lg.ucl ? 'Таблица общего этапа' : `Таблица · ${lg.name}`}
        tables={<LeagueTable s={standings(lg)} />}
      />
    </>
  );
}
