'use client';
import { useState } from 'react';
import LeagueTable from './LeagueTable';

export default function TablesTabs({ all }) {
  const [id, setId] = useState(all[0].id);
  const s = all.find(x => x.id === id);
  return (
    <>
      <div className="ltabs" role="group" aria-label="Выбор лиги">
        {all.map(x => <button type="button" key={x.id} aria-pressed={x.id === id} onClick={() => setId(x.id)}>{x.name}</button>)}
      </div>
      <LeagueTable s={s} key={id} />
    </>
  );
}
