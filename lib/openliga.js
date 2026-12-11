/* OpenLigaDB (api.openligadb.de): free open data for German football, no key needed.
   Used for goals of Bundesliga matches (scorer, minute, penalty, own goal), which football-data.org's free plan lacks. */

// football-data.org team id -> OpenLigaDB team id (Bundesliga 2026/27)
const FD_TO_OL = {
  1: 65, 2: 175, 3: 6, 4: 7, 5: 40, 6: 9, 7: 100, 10: 16, 12: 134, 15: 81,
  16: 95, 17: 112, 18: 87, 19: 91, 28: 80, 29: 31, 719: 198, 721: 1635,
};

// goals of one Bundesliga match in the match page's event format, or null when OpenLigaDB has no such match
export async function bundesligaGoals(homeId, awayId, season) {
  const h = FD_TO_OL[homeId], a = FD_TO_OL[awayId];
  if (!h || !a || !season) return null;
  try {
    const r = await fetch(`https://api.openligadb.de/getmatchdata/bl1/${season}`, { next: { revalidate: 120 } });
    if (!r.ok) return null;
    const x = (await r.json()).find(m => m.team1?.teamId === h && m.team2?.teamId === a);
    if (!x) return null;
    let s1 = 0;
    return [...(x.goals || [])].sort((p, q) => p.goalID - q.goalID).map(g => {
      // the side is taken from how the score changed, which also settles own goals
      const side = g.scoreTeam1 > s1 ? 'h' : 'a';
      s1 = g.scoreTeam1;
      return {
        min: g.matchMinute != null ? `${g.matchMinute}'` : '',
        side, player: g.goalGetterName || '', pid: g.goalGetterID || null,
        kind: g.isOwnGoal ? 'own' : g.isPenalty ? 'pen' : 'goal',
      };
    });
  } catch (e) {
    console.error(e);
    return null;
  }
}
