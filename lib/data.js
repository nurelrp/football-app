/* Leagues, demo data, standings and auto-generated news. Runs on the server. */
import { TEAMS_RU } from './teamsRu';
import * as AF from './af';
import { bundesligaGoals } from './openliga';

/* where results come from: football-data.org (current season) by default;
   DATA_SOURCE=api-football uses API-Football (goals, lineups, ratings; its free plan only has seasons up to 2024/25) */
const USE_AF = !!process.env.API_FOOTBALL_KEY && process.env.DATA_SOURCE === 'api-football';
export const AF_SOURCE = `API-Football · сезон ${AF.SEASON_LABEL}`;
export const LG = [
  { id: 'epl', code: 'PL', af: 39, name: 'Премьер-лига', land: 'Англия', z: [[4, 'cl'], [5, 'el'], [6, 'ecl'], [17, ''], [20, 'rel']],
    teams: ['Арсенал', 'Ливерпуль', 'Ман Сити', 'Челси', 'Ньюкасл', 'Астон Вилла', 'Тоттенхэм', 'Ман Юнайтед', 'Брайтон', 'Ноттингем Форест', 'Кристал Пэлас', 'Борнмут', 'Брентфорд', 'Фулхэм', 'Эвертон', 'Вест Хэм', 'Вулверхэмптон', 'Лидс', 'Сандерленд', 'Бернли'] },
  { id: 'laliga', code: 'PD', af: 140, name: 'Ла Лига', land: 'Испания', z: [[4, 'cl'], [5, 'el'], [6, 'ecl'], [17, ''], [20, 'rel']],
    teams: ['Реал Мадрид', 'Барселона', 'Атлетико', 'Вильярреал', 'Атлетик', 'Бетис', 'Реал Сосьедад', 'Сельта', 'Жирона', 'Осасуна', 'Севилья', 'Валенсия', 'Райо Вальекано', 'Мальорка', 'Хетафе', 'Эспаньол', 'Алавес', 'Эльче', 'Леванте', 'Овьедо'] },
  { id: 'seriea', code: 'SA', af: 135, name: 'Серия А', land: 'Италия', z: [[4, 'cl'], [5, 'el'], [6, 'ecl'], [17, ''], [20, 'rel']],
    teams: ['Интер', 'Наполи', 'Милан', 'Ювентус', 'Аталанта', 'Рома', 'Комо', 'Лацио', 'Болонья', 'Фиорентина', 'Торино', 'Удинезе', 'Дженоа', 'Сассуоло', 'Кальяри', 'Парма', 'Лечче', 'Верона', 'Кремонезе', 'Пиза'] },
  { id: 'bundesliga', code: 'BL1', af: 78, name: 'Бундеслига', land: 'Германия', z: [[4, 'cl'], [5, 'el'], [6, 'ecl'], [15, ''], [16, 'po'], [18, 'rel']],
    teams: ['Бавария', 'Боруссия Д', 'Байер', 'РБ Лейпциг', 'Штутгарт', 'Айнтрахт', 'Фрайбург', 'Хоффенхайм', 'Вольфсбург', 'Майнц', 'Гладбах', 'Унион', 'Вердер', 'Аугсбург', 'Кёльн', 'Гамбург', 'Хайденхайм', 'Санкт-Паули'] },
  { id: 'ligue1', code: 'FL1', af: 61, name: 'Лига 1', land: 'Франция', z: [[4, 'cl'], [5, 'el'], [6, 'ecl'], [15, ''], [16, 'po'], [18, 'rel']],
    teams: ['ПСЖ', 'Марсель', 'Монако', 'Лилль', 'Ницца', 'Лион', 'Страсбур', 'Ланс', 'Ренн', 'Брест', 'Тулуза', 'Нант', 'Осер', 'Анже', 'Гавр', 'Париж ФК', 'Лорьян', 'Мец'] },
  { id: 'ucl', code: 'CL', af: 2, name: 'Лига чемпионов', land: 'Общий этап', z: [[8, 'cl'], [24, 'po'], [36, 'rel']], ucl: true,
    teams: ['ПСЖ', 'Бавария', 'Реал Мадрид', 'Ливерпуль', 'Арсенал', 'Барселона', 'Интер', 'Ман Сити', 'Челси', 'Наполи', 'Атлетико', 'Боруссия Д', 'Байер', 'Ювентус', 'Аталанта', 'Тоттенхэм', 'Ньюкасл', 'Бенфика', 'Спортинг', 'ПСВ', 'Марсель', 'Монако', 'Вильярреал', 'Айнтрахт', 'Атлетик', 'Галатасарай', 'Брюгге', 'Аякс', 'Олимпиакос', 'Славия', 'Копенгаген', 'Юнион СЖ', 'Буде-Глимт', 'Карабах', 'Пафос', 'Кайрат'] },
];
export const NAV = LG.map(({ id, name }) => ({ id, name }));

export const plural = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 10 || h >= 20) ? b : c; };
// match times are shown in this zone (the server itself runs in UTC); override with SITE_TIMEZONE
const timeZone = process.env.SITE_TIMEZONE || 'Asia/Bishkek';
const fmtDay = d => d.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long', timeZone });
const fmtShort = d => d.toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'short', timeZone });
const fmtT = d => d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', timeZone });

/* demo data: seeded round robin, scores by team strength */
const DAY = 864e5, TIMES = ['15:00', '17:30', '20:00', '22:00', '19:45', '21:00'];
function demo(lg) {
  let seed = [...lg.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 2147483646 + 1;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const pois = l => { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= rnd(); } while (p > L); return k - 1; };
  const n = lg.teams.length, str = i => 1 - i / n;
  let arr = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
  const half = [];
  for (let r = 0; r < n - 1; r++) {
    const ps = [];
    for (let i = 0; i < n / 2; i++) { let a = arr[i], b = arr[n - 1 - i]; if ((r + i) % 2) [a, b] = [b, a]; ps.push([a, b]); }
    half.push(ps); arr = [arr[0], arr[n - 1], ...arr.slice(1, n - 1)];
  }
  const rounds = lg.ucl ? half.slice(0, 8) : [...half, ...half.map(ps => ps.map(([a, b]) => [b, a]))];
  const played = lg.ucl ? 6 : n === 18 ? 14 : 15, gap = lg.ucl ? 14 : 7;
  const now = new Date(); now.setHours(0, 0, 0, 0);
  return {
    ...lg, cur: played,
    rounds: rounds.map((ps, ri) => ps.map(([h, a], k) => {
      const d = new Date(now.getTime() - ((played - ri - 1) * gap + (lg.ucl ? 1 : 3) - k % (lg.ucl ? 2 : 3)) * DAY);
      const [hh, mm] = TIMES[(k + ri) % TIMES.length].split(':'); d.setHours(+hh, +mm);
      const m = { h: lg.teams[h], a: lg.teams[a], d, st: 'NS', hs: 0, as: 0 };
      if (ri < played) { m.st = 'FT'; m.hs = pois(Math.max(.25, 1.35 + 1.7 * (str(h) - str(a)))); m.as = pois(Math.max(.2, 1.05 + 1.7 * (str(a) - str(h)))); }
      return m;
    })),
  };
}

/* current round = the last one where at least half the matches have started;
   a single rescheduled game played early must not make a far-off round current */
const curIndex = rounds => {
  const i = rounds.findLastIndex(rd => rd.filter(m => m.st !== 'NS').length * 2 >= rd.length);
  return i >= 0 ? i : rounds.findLastIndex(rd => rd.some(m => m.st !== 'NS'));
};

/* real data: football-data.org v4, fetched on the server (no CORS), cached 10 min */
const API = 'https://api.football-data.org/v4';
const teamName = t => TEAMS_RU[t.id] || t.shortName || t.name || '?';
const rawFromApi = m => ({
  id: m.id, h: teamName(m.homeTeam), a: teamName(m.awayTeam), d: new Date(m.utcDate),
  st: m.status === 'FINISHED' ? 'FT' : m.status === 'IN_PLAY' || m.status === 'PAUSED' ? 'LIVE' : 'NS',
  hs: m.score?.fullTime?.home ?? 0, as: m.score?.fullTime?.away ?? 0, tbd: m.status === 'SCHEDULED',
  hc: m.homeTeam.crest || null, ac: m.awayTeam.crest || null,
});
const IS_BUILD = process.env.NEXT_PHASE === 'phase-production-build';
const sleep = ms => new Promise(ok => setTimeout(ok, ms));

/* The free plan allows 10 requests a minute. On 429 wait for the counter reset and retry:
   up to a minute while building, only briefly at runtime (the stale page keeps being served meanwhile).
   Only 200 responses enter Next's fetch cache, so a refusal is never cached. */
async function apiGet(path, key, revalidate) {
  for (let attempt = 0; ; attempt++) {
    const r = await fetch(`${API}${path}`, { headers: { 'X-Auth-Token': key }, next: { revalidate } });
    if (r.status === 429 && attempt < (IS_BUILD ? 5 : 2)) {
      const wait = Math.min(65, Number(r.headers.get('X-RequestCounter-Reset')) || 60);
      if (IS_BUILD || wait <= 15) { await sleep((wait + 1) * 1000); continue; }
    }
    if (!r.ok) throw new Error(`football-data.org ${path}: ${r.status}`);
    return r.json();
  }
}

async function fromApi(lg, key) {
  const j = await apiGet(`/competitions/${lg.code}/matches`, key, 600), by = {};
  (j.matches || []).filter(m => m.stage === 'REGULAR_SEASON' || m.stage === 'LEAGUE_STAGE').forEach(m => (by[m.matchday] ??= []).push(rawFromApi(m)));
  const rounds = Object.keys(by).map(Number).sort((a, b) => a - b).map(k => by[k]);
  const done = curIndex(rounds);
  return { ...lg, rounds, cur: Math.max(1, done + 1) };
}

/* dates are formatted here, on the server, so client components get plain strings */
const fmtMatch = ({ d, ...m }) => ({ ...m, ts: d.getTime(), day: fmtDay(d), ds: fmtShort(d), tm: fmtT(d) });
const finish = lg => ({ ...lg, rounds: lg.rounds.map(rd => [...rd].sort((a, b) => a.d - b.d).map(fmtMatch)) });

const longDate = d => d.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone });

/* API-Football match page: goals, cards, substitutions, lineups with photos and ratings, team statistics.
   Head-to-head comes from the season already loaded for the tables (the free plan has no h2h history). */
async function getMatchAF(id) {
  if (!/^\d+$/.test(String(id))) return null;
  const x = await AF.fixture(Number(id));
  if (!x) return null;
  const d = new Date(x.d);
  const lg = LG.find(l => l.af === x.afLeague);
  let h2h = [];
  if (lg) {
    const { leagues } = await getLeagues().catch(() => ({ leagues: [] }));
    const all = leagues.find(l => l.id === lg.id)?.rounds.flat() || [];
    h2h = all.filter(m => m.id !== x.id && [m.h, m.a].includes(x.h) && [m.h, m.a].includes(x.a));
  }
  return {
    ...fmtMatch({ ...x, d }),
    date: longDate(d),
    league: lg ? { id: lg.id, name: lg.name } : { id: null, name: '' },
    round: x.round, roundName: x.round ? null : x.roundName,
    h2h,
  };
}

/* one match for the match page (demo matches have no page).
   football-data.org's free plan gives score, half-time score, referee and head-to-head only. */
export async function getMatch(id) {
  if (USE_AF) return getMatchAF(id);
  const key = process.env.FOOTBALL_DATA_KEY;
  if (!key || !/^\d+$/.test(String(id))) return null;
  let m;
  try { m = await apiGet(`/matches/${id}`, key, 120); }
  catch (e) { if (/: (400|404)$/.test(e.message)) return null; throw e; }
  const d = new Date(m.utcDate);
  let h2h = [];
  try {
    h2h = ((await apiGet(`/matches/${id}/head2head?limit=6`, key, 3600)).matches || []).filter(x => x.id !== m.id).slice(0, 5)
      .map(x => ({ ...fmtMatch(rawFromApi(x)), ds: new Date(x.utcDate).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric', timeZone }) }));
  } catch (e) { console.error(e); }
  const lg = LG.find(l => l.code === m.competition?.code);
  // Bundesliga goals (scorer and minute) from OpenLigaDB
  const events = lg?.id === 'bundesliga'
    ? await bundesligaGoals(m.homeTeam?.id, m.awayTeam?.id, Number(m.season?.startDate?.slice(0, 4)))
    : null;
  return {
    ...fmtMatch(rawFromApi(m)),
    date: d.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone }),
    league: lg ? { id: lg.id, name: lg.name } : { id: null, name: m.competition?.name || '' },
    round: m.matchday, hts: m.score?.halfTime ?? null, live: m.status === 'IN_PLAY' || m.status === 'PAUSED', paused: m.status === 'PAUSED',
    status: m.status, venue: m.venue || null, referee: (m.referees || []).find(x => x.type === 'REFEREE')?.name || null,
    h2h,
    events: events?.length ? events : null,
    eventsNote: events?.length ? 'Голы: OpenLigaDB' : null,
  };
}

export const demoLeagues = () => LG.map(demo);

/* Supabase: table public.matches (see supabase/migrations). Public read via RLS, so the publishable key is enough. */
async function fromSupabase(url, key) {
  const { createClient } = await import('@supabase/supabase-js');
  const sb = createClient(url, key, { auth: { persistSession: false } });
  return Promise.all(LG.map(async lg => {
    // one league is at most 380 rows, under the API's 1000-row page limit
    const { data, error } = await sb.from('matches')
      .select('round, home, away, kickoff, status, home_score, away_score')
      .eq('league', lg.id).order('round').order('kickoff').limit(1000);
    if (error) throw new Error(`Supabase ${lg.id}: ${error.message}`);
    const by = {};
    data.forEach(r => (by[r.round] ??= []).push({ h: r.home, a: r.away, d: new Date(r.kickoff), st: r.status, hs: r.home_score ?? 0, as: r.away_score ?? 0 }));
    const rounds = Object.keys(by).map(Number).sort((a, b) => a - b).map(k => by[k]);
    if (!rounds.length) throw new Error(`Supabase ${lg.id}: no matches`);
    const done = curIndex(rounds);
    return { ...lg, rounds, cur: Math.max(1, done + 1) };
  }));
}

/* All pages built or regenerated by one server process share one load (6 API requests) for a minute,
   and the last good result is kept: a failed refresh must never replace real data with the demo season. */
let shared = null, lastGood = null;
export function getLeagues() {
  if (!shared || Date.now() - shared.t > 60_000) {
    const p = loadLeagues().catch(e => { if (shared?.p === p) shared = null; throw e; });
    shared = { t: Date.now(), p };
  }
  return shared.p;
}

async function loadLeagues() {
  const sbUrl = process.env.NEXT_PUBLIC_SUPABASE_URL, sbKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  // live results first, then the database, then the generated demo season
  if (USE_AF) {
    try {
      const out = [];
      for (const lg of LG) {
        const rounds = (await AF.leagueRounds(lg.af)).map(rd => rd.map(m => ({ ...m, d: new Date(m.d) })));
        out.push({ ...lg, rounds, cur: Math.max(1, curIndex(rounds) + 1) });
      }
      lastGood = { src: AF_SOURCE, leagues: out.map(finish) };
      return lastGood;
    } catch (e) {
      console.error(e);
      if (lastGood) return lastGood;
      throw e; // same rule as below: never replace real data with the demo season
    }
  }
  const key = process.env.FOOTBALL_DATA_KEY;
  if (key) {
    try {
      const out = [];
      for (const lg of LG) out.push(await fromApi(lg, key));
      lastGood = { src: 'football-data.org', leagues: out.map(finish) };
      return lastGood;
    } catch (e) {
      console.error(e);
      if (lastGood) return lastGood;
      // With a key set, never publish the demo season in place of real data: at runtime the error keeps
      // the previous page (ISR serves the stale version); during a build it fails the deploy,
      // so Vercel keeps the current live version.
      throw e;
    }
  }
  if (sbUrl && sbKey) {
    try {
      return { src: 'Supabase', leagues: (await fromSupabase(sbUrl, sbKey)).map(finish) };
    } catch (e) {
      console.error(e);
    }
  }
  return { src: key ? 'Демо-данные (API недоступно)' : 'Демо-данные', leagues: LG.map(demo).map(finish) };
}

export function table(lg) {
  const T = {}; const row = n => T[n] ??= { n, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0, f: [] };
  lg.rounds.flat().forEach(m => { row(m.h); row(m.a); });
  lg.rounds.flat().filter(m => m.st === 'FT').sort((x, y) => x.ts - y.ts).forEach(m => {
    const H = row(m.h), A = row(m.a); H.p++; A.p++; H.gf += m.hs; H.ga += m.as; A.gf += m.as; A.ga += m.hs;
    if (m.hs > m.as) { H.w++; A.l++; H.pts += 3; H.f.push('W'); A.f.push('L'); }
    else if (m.hs < m.as) { A.w++; H.l++; A.pts += 3; A.f.push('W'); H.f.push('L'); }
    else { H.d++; A.d++; H.pts++; A.pts++; H.f.push('D'); A.f.push('D'); }
  });
  return Object.values(T).sort((a, b) => b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf || a.n.localeCompare(b.n, 'ru'));
}
export const zone = (lg, pos) => { for (const [u, c] of lg.z) if (pos <= u) return c; return ''; };

export function news(lg, tb) {
  const out = [], [t1, t2] = tb, gap = t1.pts - t2.pts, cr = lg.rounds[lg.cur - 1] || [], k = `${lg.name} · ${lg.cur}-й тур`;
  out.push({ k, h: gap > 0 ? `${t1.n} на первом месте с отрывом в ${gap} ${plural(gap, 'очко', 'очка', 'очков')}` : `${t1.n} и ${t2.n} делят первое место`,
    p: `У лидера ${t1.pts} ${plural(t1.pts, 'очко', 'очка', 'очков')} после ${t1.p} ${plural(t1.p, 'матча', 'матчей', 'матчей')}: ${t1.w} ${plural(t1.w, 'победа', 'победы', 'побед')}, ${t1.d} вничью, ${t1.l} ${plural(t1.l, 'поражение', 'поражения', 'поражений')}, разница мячей ${t1.gf}:${t1.ga}.`,
    s: [[t1.pts, 'очков'], [t1.w, 'побед'], [`${t1.gf}:${t1.ga}`, 'мячи'], [t1.p, 'матчей']] });
  const big = cr.filter(m => m.st === 'FT').sort((a, b) => Math.abs(b.hs - b.as) - Math.abs(a.hs - a.as) || (b.hs + b.as) - (a.hs + a.as))[0];
  if (big) out.push({ k, h: `${Math.abs(big.hs - big.as) >= 3 ? 'Разгром тура' : 'Главный результат тура'}: ${big.h} — ${big.a} ${big.hs}:${big.as}` });
  const wins = t => t.f.slice(-5).filter(x => x === 'W').length;
  const fm = [...tb].sort((a, b) => wins(b) - wins(a))[0], fw = wins(fm);
  out.push({ k, h: `Лучшая форма — ${fm.n}: ${fw} ${plural(fw, 'победа', 'победы', 'побед')} в последних 5 матчах` });
  const at = [...tb].sort((a, b) => b.gf - a.gf)[0];
  out.push({ k, h: `Лучшая атака — ${at.n}: ${at.gf} ${plural(at.gf, 'гол', 'гола', 'голов')} за ${at.p} ${plural(at.p, 'матч', 'матча', 'матчей')}` });
  const df = [...tb].sort((a, b) => a.ga - b.ga)[0];
  out.push({ k, h: `Надёжнее всех в обороне ${df.n}: ${df.ga} ${plural(df.ga, 'пропущенный мяч', 'пропущенных мяча', 'пропущенных мячей')}` });
  const nx = (lg.rounds[lg.cur] || []).filter(m => m.st !== 'FT'), pos = Object.fromEntries(tb.map((t, i) => [t.n, i + 1]));
  if (nx.length) { const g = [...nx].sort((a, b) => pos[a.h] + pos[a.a] - pos[b.h] - pos[b.a])[0]; out.push({ k, h: `Главный матч ${lg.cur + 1}-го тура: ${g.h} (${pos[g.h]}) — ${g.a} (${pos[g.a]}), ${g.day}` }); }
  else { const last = tb[tb.length - 1]; out.push({ k, h: `${last.n} замыкает таблицу: ${last.pts} ${plural(last.pts, 'очко', 'очка', 'очков')}` }); }
  return out;
}

/* everything the standings component needs, as plain data */
export function standings(lg) {
  const tb = table(lg), crests = {};
  lg.rounds.flat().forEach(m => { if (m.hc) crests[m.h] = m.hc; if (m.ac) crests[m.a] = m.ac; });
  return { id: lg.id, name: lg.name, ucl: !!lg.ucl, z: lg.z, rows: tb.map((t, i) => ({ ...t, zone: zone(lg, i + 1), c: crests[t.n] || null })) };
}

/* top scorers of a league (football-data.org only; null for demo data or when the API refuses).
   Cached for an hour: the list changes only after match days. */
export async function getScorers(lg) {
  if (USE_AF) {
    try { return await AF.topScorers(lg.af); } catch (e) { console.error(e); return null; }
  }
  const key = process.env.FOOTBALL_DATA_KEY;
  if (!key) return null;
  try {
    const j = await apiGet(`/competitions/${lg.code}/scorers?limit=10`, key, 3600);
    return (j.scorers || []).map(s => ({
      id: s.player.id, n: s.player.name, nat: s.player.nationality || '',
      t: teamName(s.team), c: s.team.crest || null,
      g: s.goals ?? 0, a: s.assists ?? 0, pen: s.penalties ?? 0, p: s.playedMatches ?? 0,
    }));
  } catch (e) {
    console.error(e);
    return null;
  }
}
