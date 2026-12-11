/* API-Football (api-sports.io v3). The free plan gives seasons up to 2024/25 and 100 requests a day,
   so every answer is trimmed and kept in Next's data cache (unstable_cache: errors are never cached,
   entries survive new deployments). API_FOOTBALL_SEASON picks the season (a paid plan opens the current one). */
import { unstable_cache } from 'next/cache';
import { TEAMS_RU_AF } from './teamsRuAF';

const API = 'https://v3.football.api-sports.io';
export const SEASON = Number(process.env.API_FOOTBALL_SEASON) || 2024;
export const SEASON_LABEL = `${SEASON}/${String(SEASON + 1).slice(2)}`;
// a season that is over does not change: refresh once a day; a running one every 10 minutes
const TTL = SEASON < new Date().getFullYear() - 1 ? 86400 : 600;
const IS_BUILD = process.env.NEXT_PHASE === 'phase-production-build';
const sleep = ms => new Promise(ok => setTimeout(ok, ms));

// API-Football answers errors with status 200 and an "errors" object, so both are checked
async function get(path) {
  for (let attempt = 0; ; attempt++) {
    const r = await fetch(API + path, { headers: { 'x-apisports-key': process.env.API_FOOTBALL_KEY }, cache: 'no-store' });
    const j = r.ok ? await r.json() : null;
    const err = !j ? `HTTP ${r.status}` : Array.isArray(j.errors) ? j.errors.join('; ') : Object.values(j.errors || {}).join('; ');
    if (!err) return j.response;
    // per-minute limit: wait for the next minute while building
    if (IS_BUILD && attempt < 3 && /rate|many requests|HTTP 429/i.test(err)) { await sleep(61_000); continue; }
    throw new Error(`API-Football ${path}: ${err}`);
  }
}

const name = t => TEAMS_RU_AF[t.id] || t.name || '?';
const FIN = new Set(['FT', 'AET', 'PEN']), LIVE = new Set(['1H', 'HT', '2H', 'ET', 'BT', 'P', 'LIVE', 'INT']);

// one fixture in the shape the rest of the site uses (date kept as an ISO string so it can be cached)
const raw = x => ({
  id: x.fixture.id, h: name(x.teams.home), a: name(x.teams.away), d: x.fixture.date,
  st: FIN.has(x.fixture.status.short) ? 'FT' : LIVE.has(x.fixture.status.short) ? 'LIVE' : 'NS',
  hs: x.goals.home ?? 0, as: x.goals.away ?? 0, tbd: x.fixture.status.short === 'TBD',
  hc: x.teams.home.logo || null, ac: x.teams.away.logo || null,
});

// all matches of the league phase, grouped by round ("Regular Season - 12", "League Stage - 3")
export const leagueRounds = unstable_cache(async afId => {
  const by = {};
  for (const x of await get(`/fixtures?league=${afId}&season=${SEASON}`)) {
    const n = /^(Regular Season|League Stage) - (\d+)$/.exec(x.league.round)?.[2];
    if (n) (by[n] ??= []).push(raw(x));
  }
  return Object.keys(by).map(Number).sort((a, b) => a - b).map(k => by[k]);
}, ['af-rounds', String(SEASON)], { revalidate: TTL });

export const topScorers = unstable_cache(async afId =>
  (await get(`/players/topscorers?league=${afId}&season=${SEASON}`)).slice(0, 10).map(s => {
    const st = s.statistics[0] || {};
    return {
      id: s.player.id, n: s.player.name, t: name(st.team || {}), c: st.team?.logo || null,
      g: st.goals?.total ?? 0, a: st.goals?.assists ?? 0, pen: st.penalty?.scored ?? 0, p: st.games?.appearences ?? 0,
    };
  }), ['af-scorers', String(SEASON)], { revalidate: TTL });

const STATUS = {
  FT: 'Матч завершён', AET: 'Завершён в доп. время', PEN: 'Завершён по пенальти', '1H': 'Идёт 1-й тайм', HT: 'Перерыв',
  '2H': 'Идёт 2-й тайм', ET: 'Дополнительное время', P: 'Серия пенальти', PST: 'Матч перенесён', CANC: 'Матч отменён',
  SUSP: 'Матч прерван', ABD: 'Матч прерван', TBD: 'Время начала уточняется', NS: '',
};
const VAR = { 'Goal cancelled': 'гол отменён', 'Penalty confirmed': 'пенальти назначен', 'Penalty cancelled': 'пенальти отменён', 'Goal Disallowed - offside': 'гол отменён, офсайд', 'Card upgrade': 'карточка изменена', 'Goal confirmed': 'гол засчитан' };
const STATS = [
  ['Ball Possession', 'Владение мячом'], ['expected_goals', 'Ожидаемые голы (xG)'], ['Total Shots', 'Удары'],
  ['Shots on Goal', 'Удары в створ'], ['Corner Kicks', 'Угловые'], ['Total passes', 'Передачи'], ['Passes %', 'Точность передач'],
  ['Fouls', 'Фолы'], ['Offsides', 'Офсайды'], ['Yellow Cards', 'Жёлтые карточки'], ['Red Cards', 'Красные карточки'], ['Goalkeeper Saves', 'Сейвы вратаря'],
];

function event(e, homeId) {
  const side = e.team?.id === homeId ? 'h' : 'a';
  const min = `${e.time.elapsed ?? ''}${e.time.extra ? '+' + e.time.extra : ''}'`;
  const base = { min, side, player: e.player?.name || '', pid: e.player?.id || null };
  if (e.type === 'Goal') {
    const kind = { 'Own Goal': 'own', Penalty: 'pen', 'Missed Penalty': 'miss' }[e.detail] || 'goal';
    return { ...base, kind, assist: kind === 'goal' ? e.assist?.name || null : null };
  }
  if (e.type === 'Card') return { ...base, kind: /second/i.test(e.detail) ? 'red2' : /red/i.test(e.detail) ? 'red' : 'yellow' };
  // substitution: "player" leaves the pitch, "assist" comes on
  if (e.type === 'subst') return { ...base, kind: 'sub', player: e.assist?.name || '', pid: e.assist?.id || null, out: e.player?.name || '', outId: e.player?.id || null };
  if (e.type === 'Var' && VAR[e.detail]) return { ...base, kind: 'var', note: VAR[e.detail] };
  return null;
}

// everything about one match in a single request: events, lineups, player ratings and team statistics
export const fixture = unstable_cache(async id => {
  const x = (await get(`/fixtures?id=${id}`))[0];
  if (!x) return null;
  const homeId = x.teams.home.id;
  const people = {};
  (x.players || []).forEach(t => t.players.forEach(p => {
    const s = p.statistics[0] || {};
    people[p.player.id] = {
      photo: p.player.photo, rating: s.games?.rating ? Number(s.games.rating) : null, min: s.games?.minutes || 0,
      captain: !!s.games?.captain, goals: s.goals?.total || 0, assists: s.goals?.assists || 0,
      yellow: s.cards?.yellow || 0, red: s.cards?.red || 0,
    };
  }));
  const lineup = l => l && ({
    formation: l.formation, coach: l.coach?.name || null,
    xi: l.startXI.map(({ player: p }) => ({ id: p.id, n: p.name, no: p.number, pos: p.pos, grid: p.grid, ...people[p.id] })),
    subs: l.substitutes.map(({ player: p }) => ({ id: p.id, n: p.name, no: p.number, pos: p.pos, ...people[p.id] })),
  });
  const L = Object.fromEntries((x.lineups || []).map(l => [l.team.id === homeId ? 'h' : 'a', lineup(l)]));
  const S = Object.fromEntries((x.statistics || []).map(s => [s.team.id === homeId ? 'h' : 'a', Object.fromEntries(s.statistics.map(v => [v.type, v.value]))]));
  return {
    ...raw(x),
    afLeague: x.league.id,
    round: Number(/ - (\d+)$/.exec(x.league.round)?.[1]) || null,
    roundName: x.league.round,
    hts: x.score?.halftime ?? null,
    pens: x.fixture.status.short === 'PEN' ? x.score?.penalty : null,
    status: x.fixture.status.short,
    statusText: STATUS[x.fixture.status.short] ?? '',
    live: LIVE.has(x.fixture.status.short),
    venue: [x.fixture.venue?.name, x.fixture.venue?.city].filter(Boolean).join(', ') || null,
    referee: x.fixture.referee ? x.fixture.referee.split(',')[0] : null,
    events: (x.events || []).map(e => event(e, homeId)).filter(Boolean),
    lineups: L.h && L.a ? L : null,
    stats: S.h && S.a ? STATS.filter(([k]) => S.h[k] != null || S.a[k] != null).map(([k, label]) => ({ label, h: S.h[k] ?? 0, a: S.a[k] ?? 0 })) : [],
  };
}, ['af-fixture', '1'], { revalidate: TTL });
