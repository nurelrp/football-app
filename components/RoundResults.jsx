'use client';
import { useState } from 'react';
import MatchCard from './MatchCard';

export default function RoundResults({ name, land, rounds, cur }) {
  const [view, setView] = useState(cur);
  const ms = rounds[view - 1] || [];
  const days = [];
  ms.forEach(m => { const last = days[days.length - 1]; if (last && last.day === m.day) last.ms.push(m); else days.push({ day: m.day, ms: [m] }); });
  let i = 0;
  return (
    <div className="lgb glass">
      <div className="lgh">
        <h3>{name}</h3><small>{land}</small>
        <span className="rnd">
          <button type="button" aria-label="Предыдущий тур" disabled={view <= 1} onClick={() => setView(v => v - 1)}>‹</button>
          <span>{view}-й тур</span>
          <button type="button" aria-label="Следующий тур" disabled={view >= rounds.length} onClick={() => setView(v => v + 1)}>›</button>
        </span>
      </div>
      {days.length ? days.map(d => (
        <div className="dgrp" key={d.day + view}>
          <div className="day">{d.day}</div>
          <div className="mgrid">{d.ms.map(m => <MatchCard m={m} i={i++} key={m.h + m.a} />)}</div>
        </div>
      )) : <p>Матчей в этом туре нет.</p>}
    </div>
  );
}
