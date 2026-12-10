import Link from 'next/link';
import Crest from './Crest';

/* a match card is a slice of the pitch: halfway line + centre circle around the score.
   Cards of real matches (with an id) open the match page. */
export default function MatchCard({ m, i = 0 }) {
  const fin = m.st === 'FT', live = m.st === 'LIVE', hw = fin && m.hs > m.as, aw = fin && m.as > m.hs;
  return (
    <article className={'mc' + (live ? ' live' : fin ? '' : ' ns') + (m.id ? ' click' : '')} style={{ '--i': i }}>
      {m.id && <Link className="mc-link" href={`/match/${m.id}`} aria-label={`${m.h} — ${m.a}: подробнее о матче`} />}
      <div className="mc-top"><span>{m.ds}</span><span className="st">{fin ? 'Завершён' : live ? '● LIVE' : m.tbd ? 'время уточняется' : m.tm}</span></div>
      <div className="mc-body">
        <div className={'tm' + (hw ? ' w' : aw ? ' lo' : '')}><Crest n={m.h} src={m.hc} /><span className="nm">{m.h}</span></div>
        <div className="score">{fin || live ? <><b>{m.hs}</b><i>:</i><b>{m.as}</b></> : <em>vs</em>}</div>
        <div className={'tm' + (aw ? ' w' : hw ? ' lo' : '')}><Crest n={m.a} src={m.ac} /><span className="nm">{m.a}</span></div>
      </div>
    </article>
  );
}
