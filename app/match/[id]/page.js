import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getMatch, getLeagues, standings, NAV, plural } from '@/lib/data';
import Header from '@/components/Header';
import Crest from '@/components/Crest';
import MatchCard from '@/components/MatchCard';
import { Scorers, Timeline, Lineups, BestPlayer, Stats } from '@/components/MatchDetails';

// match pages are built on the first visit, then served from cache and refreshed every 2 minutes (ISR)
export const revalidate = 120;
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const m = await getMatch(id).catch(() => null);
  return { title: m ? `${m.h} — ${m.a}${m.st === 'NS' ? '' : ` ${m.hs}:${m.as}`} · Гол-Таблица` : 'Матч · Гол-Таблица' };
}

const FORM = { W: 'В', D: 'Н', L: 'П' };
const STATUS = { FINISHED: 'Матч завершён', IN_PLAY: 'Идёт матч', PAUSED: 'Перерыв', POSTPONED: 'Матч перенесён', SUSPENDED: 'Матч прерван', CANCELLED: 'Матч отменён' };

function TeamForm({ name, crest, row, pos, side }) {
  return (
    <div className="tf glass">
      <div className="tf-h"><Crest n={name} src={crest} /><div><h3>{name}</h3><small>{side}</small></div></div>
      {row ? (
        <>
          <div className="tf-stats">
            <div><b>{pos}</b><span>место</span></div>
            <div><b>{row.pts}</b><span>{plural(row.pts, 'очко', 'очка', 'очков')}</span></div>
            <div><b>{row.w}-{row.d}-{row.l}</b><span>В-Н-П</span></div>
            <div><b>{row.gf}:{row.ga}</b><span>мячи</span></div>
          </div>
          <div className="tf-form"><span>Последние матчи</span><span className="f">{row.f.slice(-5).map((x, j) => <i key={j} className={x}>{FORM[x]}</i>)}</span></div>
        </>
      ) : <p className="muted">Нет данных турнирной таблицы.</p>}
    </div>
  );
}

export default async function MatchPage({ params }) {
  const { id } = await params;
  const m = await getMatch(id);
  if (!m) notFound();

  // standings are a bonus here: if they cannot be loaded right now the match page still renders
  const { src, leagues } = await getLeagues().catch(() => ({ src: '', leagues: [] }));
  const lg = leagues.find(l => l.id === m.league.id);
  const rows = lg ? standings(lg).rows : [];
  const find = n => { const i = rows.findIndex(r => r.n === n); return i < 0 ? {} : { row: rows[i], pos: i + 1 }; };
  const H = find(m.h), A = find(m.a);

  const fin = m.st === 'FT', played = fin || m.live, hw = fin && m.hs > m.as, aw = fin && m.as > m.hs;
  const status = m.statusText || STATUS[m.status] || (m.tbd ? 'Время начала уточняется' : `Начало в ${m.tm}`);
  // sections are numbered in the order they appear
  let n = 0;
  const num = () => String(++n).padStart(2, '0');

  return (
    <>
      <Header nav={NAV} src={src} />
      <main className="pad"><div className="wrap">
        <nav className="crumbs" aria-label="Навигация">
          <Link href={m.league.id ? `/${m.league.id}` : '/'}>← {m.league.name || 'Все лиги'}</Link>
          {m.round ? <span>{m.round}-й тур</span> : m.roundName ? <span>{m.roundName}</span> : null}
        </nav>

        <section className={'mhero' + (m.live ? ' live' : '')} aria-label="Матч">
          <div className="mh-status">{m.live ? '● ' : ''}{status}</div>
          <div className="mh-body">
            <div className={'mh-team' + (hw ? ' w' : aw ? ' lo' : '')}><Crest n={m.h} src={m.hc} /><h1>{m.h}</h1><small>хозяева</small></div>
            <div className="mh-score">
              {played ? <><b>{m.hs}</b><i>:</i><b>{m.as}</b></> : <em>{m.tbd ? 'vs' : m.tm}</em>}
            </div>
            <div className={'mh-team' + (aw ? ' w' : hw ? ' lo' : '')}><Crest n={m.a} src={m.ac} /><h1>{m.a}</h1><small>гости</small></div>
          </div>
          {m.events && <Scorers events={m.events} />}
          {played && m.hts && m.hts.home != null && <div className="mh-ht">1-й тайм {m.hts.home}:{m.hts.away}{m.pens ? ` · пенальти ${m.pens.home}:${m.pens.away}` : ''}</div>}
          <div className="mh-meta">
            <span>📅 {m.date}{m.tbd ? '' : `, ${m.tm}`}</span>
            {m.venue && <span>🏟 {m.venue}</span>}
            {m.referee && <span>🧑‍⚖️ Судья: {m.referee}</span>}
          </div>
        </section>

        {m.lineups && <BestPlayer lineups={m.lineups} h={m.h} a={m.a} />}

        {m.events && played && (
          <section className="block">
            <h2 className="sh"><span className="num">{num()}</span>{m.lineups ? 'Ход матча' : 'Голы'}</h2>
            <Timeline events={m.events} />
            {m.eventsNote && <p className="note">{m.eventsNote}</p>}
          </section>
        )}

        {m.lineups && (
          <section className="block">
            <h2 className="sh"><span className="num">{num()}</span>Составы и оценки</h2>
            <Lineups lineups={m.lineups} h={m.h} a={m.a} events={m.events || []} />
          </section>
        )}

        {m.stats?.length > 0 && (
          <section className="block">
            <h2 className="sh"><span className="num">{num()}</span>Статистика</h2>
            <Stats stats={m.stats} />
          </section>
        )}

        <section className="block">
          <h2 className="sh"><span className="num">{num()}</span>Форма команд</h2>
          <div className="tf-grid">
            <TeamForm name={m.h} crest={m.hc} side="хозяева" {...H} />
            <TeamForm name={m.a} crest={m.ac} side="гости" {...A} />
          </div>
        </section>

        <section className="block">
          <h2 className="sh"><span className="num">{num()}</span>Личные встречи</h2>
          {m.h2h.length
            ? <div className="mgrid">{m.h2h.map((x, i) => <MatchCard m={x} i={i} key={x.id} />)}</div>
            : <p className="muted">Команды раньше не встречались.</p>}
        </section>
      </div></main>
    </>
  );
}
