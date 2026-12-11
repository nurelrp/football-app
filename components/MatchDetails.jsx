/* Match page sections built from API-Football: scorers under the score, timeline, lineups on the pitch, statistics. */

const ICON = { goal: '⚽', pen: '⚽', own: '⚽', miss: '✖', yellow: '🟨', red: '🟥', red2: '🟨🟥', sub: '🔁', var: '📺' };
const NOTE = { pen: 'пенальти', own: 'автогол', miss: 'незабитый пенальти', red2: 'вторая жёлтая' };
const POS = { G: 'Вратарь', D: 'Защитник', M: 'Полузащитник', F: 'Нападающий' };

const rate = r => r >= 8 ? 'top' : r >= 7 ? 'good' : r >= 6.5 ? 'ok' : 'low';
const Rating = ({ r }) => r ? <span className={`rt rt-${rate(r)}`} title="Оценка за матч">{r.toFixed(1)}</span> : null;

// the API lists stoppage-time events out of order: sort by minute, then added time ("90+4'" after "90+1'")
const at = e => { const [m, x = 0] = e.min.replace("'", '').split('+').map(Number); return m * 100 + x; };
const inOrder = events => [...events].sort((a, b) => at(a) - at(b));

/* goal scorers under the scoreboard, like on a real stadium screen */
export function Scorers({ events }) {
  const goals = inOrder(events).filter(e => ['goal', 'pen', 'own'].includes(e.kind));
  if (!goals.length) return null;
  const side = s => goals.filter(e => e.side === s).map((e, i) => (
    <li key={i}>{e.player} <b>{e.min}</b>{e.kind !== 'goal' && <small> ({NOTE[e.kind]})</small>}</li>
  ));
  return (
    <div className="mh-goals">
      <ul className="h">{side('h')}</ul>
      <span aria-hidden="true">⚽</span>
      <ul className="a">{side('a')}</ul>
    </div>
  );
}

/* every event in time order: home on the left, away on the right */
export function Timeline({ events }) {
  if (!events.length) return <p className="muted">Событий матча нет.</p>;
  const line = e => {
    if (e.kind === 'sub') return <><b>{e.player}</b><small>вместо {e.out}</small></>;
    if (e.kind === 'var') return <><b>VAR</b><small>{e.note}{e.player ? ` · ${e.player}` : ''}</small></>;
    return <><b>{e.player}</b>{(e.assist || NOTE[e.kind]) && <small>{e.assist ? `передача: ${e.assist}` : NOTE[e.kind]}</small>}</>;
  };
  return (
    <ol className="tl glass">
      {inOrder(events).map((e, i) => (
        <li key={i} className={`ev ev-${e.kind} ${e.side}`}>
          <div className="ev-h">{e.side === 'h' && <><span className="ev-txt">{line(e)}</span><span className="ev-ic">{ICON[e.kind]}</span></>}</div>
          <div className="ev-min">{e.min}</div>
          <div className="ev-a">{e.side === 'a' && <><span className="ev-ic">{ICON[e.kind]}</span><span className="ev-txt">{line(e)}</span></>}</div>
        </li>
      ))}
    </ol>
  );
}

function Player({ p, events }) {
  // goals and cards from the player's own match statistics; substitutions matched by player id
  const goals = p.goals || 0;
  const card = p.red ? '🟥' : p.yellow ? '🟨' : '';
  const off = events.some(e => e.kind === 'sub' && e.outId === p.id);
  return (
    <div className="pl">
      <div className="pl-ph">
        {p.photo
          // eslint-disable-next-line @next/next/no-img-element -- player photos from the API's CDN
          ? <img src={p.photo} alt="" width="52" height="52" decoding="async" />
          : <span className="pl-no">{p.no}</span>}
        <Rating r={p.rating} />
        {(goals > 0 || card || off) && <i className="pl-ev">{'⚽'.repeat(goals)}{card}{off ? '🔁' : ''}</i>}
      </div>
      <span className="pl-n"><small>{p.no}</small> {p.n}{p.captain ? ' ©' : ''}</span>
    </div>
  );
}

/* the starting eleven on a half pitch, from goalkeeper (bottom) to forwards (top), using API grid "row:col" */
function Pitch({ team, name, events }) {
  const rows = {};
  team.xi.forEach(p => { const [r, c] = (p.grid || '1:1').split(':').map(Number); (rows[r] ??= []).push({ ...p, c }); });
  const order = Object.keys(rows).map(Number).sort((a, b) => b - a);
  return (
    <div className="lu glass">
      <div className="lu-h"><h3>{name}</h3><span>{team.formation}</span></div>
      <div className="pitch">
        {order.map(r => <div className="pitch-row" key={r}>{rows[r].sort((a, b) => b.c - a.c).map(p => <Player p={p} events={events} key={p.id} />)}</div>)}
      </div>
      {team.coach && <p className="lu-coach">Тренер: <b>{team.coach}</b></p>}
      <details className="lu-subs">
        <summary>Запасные ({team.subs.length})</summary>
        <ul>
          {team.subs.map(p => (
            <li key={p.id} className={p.min ? 'played' : ''}>
              <span className="no">{p.no}</span>
              <span className="nm">{p.n}<small>{POS[p.pos] || ''}{p.min ? ` · ${p.min} мин` : ''}</small></span>
              <Rating r={p.rating} />
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}

export function Lineups({ lineups, h, a, events }) {
  return (
    <div className="lu-grid">
      <Pitch team={lineups.h} name={h} events={events} />
      <Pitch team={lineups.a} name={a} events={events} />
    </div>
  );
}

/* best rated player of the match */
export function BestPlayer({ lineups, h, a }) {
  const all = [...[...lineups.h.xi, ...lineups.h.subs].map(p => ({ ...p, t: h })), ...[...lineups.a.xi, ...lineups.a.subs].map(p => ({ ...p, t: a }))]
    .filter(p => p.rating);
  if (!all.length) return null;
  const b = all.reduce((x, y) => (y.rating > x.rating ? y : x));
  return (
    <div className="best glass">
      {/* eslint-disable-next-line @next/next/no-img-element -- player photo from the API's CDN */}
      {b.photo && <img src={b.photo} alt="" width="72" height="72" />}
      <div>
        <small>Лучший игрок матча</small>
        <h3>{b.n}</h3>
        <span className="muted">{b.t} · {POS[b.pos] || ''}{b.goals ? ` · голов: ${b.goals}` : ''}{b.assists ? ` · передач: ${b.assists}` : ''}</span>
      </div>
      <Rating r={b.rating} />
    </div>
  );
}

const num = v => typeof v === 'string' ? parseFloat(v) || 0 : Number(v) || 0;

export function Stats({ stats }) {
  return (
    <div className="mstats glass">
      {stats.map(s => {
        const h = num(s.h), a = num(s.a), sum = h + a || 1;
        return (
          <div className="st-row" key={s.label}>
            <div className="st-top"><b>{s.h}</b><span>{s.label}</span><b>{s.a}</b></div>
            <div className="st-bar"><i className={h >= a ? 'lead' : ''} style={{ width: `${(h / sum) * 100}%` }} /><i className={a >= h ? 'lead' : ''} style={{ width: `${(a / sum) * 100}%` }} /></div>
          </div>
        );
      })}
    </div>
  );
}
