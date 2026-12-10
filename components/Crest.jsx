const ini = n => { const w = n.split(/[\s-]+/).filter(Boolean); return (w.length > 1 ? w[0][0] + w[1][0] : w[0].slice(0, 2)).toUpperCase(); };
const hue = n => [...n].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);

/* real club crest when the data source has one, otherwise a coloured badge with initials */
export default function Crest({ n, src, sm }) {
  if (src) {
    const px = sm ? 24 : 40;
    return (
      <span className={'crest img' + (sm ? ' sm' : '')} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element -- small remote PNGs, no optimisation needed */}
        <img src={src} alt="" width={px} height={px} loading="lazy" decoding="async" />
      </span>
    );
  }
  return <span className={'crest' + (sm ? ' sm' : '')} style={{ '--h': hue(n) }} aria-hidden="true">{ini(n)}</span>;
}
