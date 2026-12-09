const ini = n => { const w = n.split(/[\s-]+/).filter(Boolean); return (w.length > 1 ? w[0][0] + w[1][0] : w[0].slice(0, 2)).toUpperCase(); };
const hue = n => [...n].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);

export default function Crest({ n, sm }) {
  return <span className={'crest' + (sm ? ' sm' : '')} style={{ '--h': hue(n) }} aria-hidden="true">{ini(n)}</span>;
}
