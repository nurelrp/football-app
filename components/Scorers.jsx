import Crest from './Crest';
import { plural } from '@/lib/data';

/* top-10 scorers of the league: player, club, goals (with penalties), assists, matches */
export default function Scorers({ rows }) {
  return (
    <div className="tblwrap glass">
      <div className="scroll">
        <table className="scorers">
          <thead><tr><th>#</th><th className="l">Игрок</th><th className="l opt">Клуб</th><th>Голы</th><th className="opt">Пен.</th><th>Пасы</th><th className="opt">Матчи</th></tr></thead>
          <tbody>
            {rows.map((s, i) => (
              <tr key={s.id}>
                <td className="pos">{i + 1}</td>
                <td className="l team">
                  <Crest n={s.t} src={s.c} sm />
                  <span className="who"><b>{s.n}</b><small>{s.t}</small></span>
                </td>
                <td className="l opt">{s.t}</td>
                <td className="pts" title={`${s.g} ${plural(s.g, 'гол', 'гола', 'голов')}`}>{s.g}</td>
                <td className="opt">{s.pen}</td>
                <td>{s.a}</td>
                <td className="opt">{s.p}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
