-- Matches of the top-5 leagues and the Champions League.
-- Standings and news on the site are computed from these rows.
create table public.matches (
  id          bigint generated always as identity primary key,
  league      text        not null check (league in ('epl', 'laliga', 'seriea', 'bundesliga', 'ligue1', 'ucl')),
  round       int         not null check (round > 0),
  home        text        not null,
  away        text        not null,
  kickoff     timestamptz not null,
  status      text        not null default 'NS' check (status in ('NS', 'LIVE', 'FT')),
  home_score  int         check (home_score >= 0),
  away_score  int         check (away_score >= 0),
  unique (league, round, home, away)
);

create index matches_league_round_idx on public.matches (league, round);

-- Anyone may read matches; only the dashboard / service role may change them.
alter table public.matches enable row level security;

create policy "Matches are readable by everyone"
  on public.matches for select
  to anon, authenticated
  using (true);
