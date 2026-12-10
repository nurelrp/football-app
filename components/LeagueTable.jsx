import Crest from './Crest';

const ZN = u => u ? { cl: '1/8 финала', po: 'Плей-офф', rel: 'Выбывание' } : { cl: 'Лига чемпионов', el: 'Лига Европы', ecl: 'Лига конференций', po: 'Стыковые матчи', rel: 'Вылет' };
const FORM = { W: 'В', D: 'Н', L: 'П' };

export default function LeagueTable({ s }) {
  const zs = [...new Set(s.z.map(z => z[1]).filter(Boolean))], nm = ZN(s.ucl);
  return (
    <div className="tblwrap glass">
      <div className="scroll">
        <table>
          <thead><tr><th>#</th><th className="l">Команда</th><th>И</th><th className="opt">В</th><th className="opt">Н</th><th className="opt">П</th><th>Мячи</th><th>РМ</th><th>О</th><th className="opt l">Форма</th></tr></thead>
          <tbody>
            {s.rows.map((t, i) => {
              const gd = t.gf - t.ga;
              return (
                <tr key={t.n}>
                  <td className={`pos z-${t.zone}`}>{i + 1}</td>
                  <td className="l team"><Crest n={t.n} src={t.c} sm />{t.n}</td>
                  <td>{t.p}</td><td className="opt">{t.w}</td><td className="opt">{t.d}</td><td className="opt">{t.l}</td>
                  <td>{t.gf}:{t.ga}</td><td>{gd > 0 ? '+' : ''}{gd}</td><td className="pts">{t.pts}</td>
                  <td className="opt l"><span className="f">{t.f.slice(-5).map((x, j) => <i key={j} className={x}>{FORM[x]}</i>)}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="legend">{zs.map(z => <span key={z} style={{ '--c': `var(--${z})` }}>{nm[z]}</span>)}</div>
    </div>
  );
}
