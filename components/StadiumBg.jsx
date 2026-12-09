'use client';
import { useEffect, useRef } from 'react';

/* night stadium: perspective pitch, floodlights, camera flashes, players passing the ball */
export default function StadiumBg() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, x = c.getContext('2d'), RM = matchMedia('(prefers-reduced-motion: reduce)'), R = Math.random;
    let W = 0, H = 0, sway = 0, flashes = [], trail = [], pass = null, nextPass = 0, raf = 0;
    const P = (px, pz) => { const s = 1 / (.6 + pz * 1.6); return [W / 2 + sway + px * W * .5 * s, H * .3 + H * .54 * s, s]; };
    const dust = Array.from({ length: 70 }, () => ({ x: R(), y: R(), v: .00003 + R() * .00008, r: .5 + R() * 1.6, ph: R() * 6.28 }));
    const pl = Array.from({ length: 14 }, (_, i) => { const t = i % 2, px = R() * 1.6 - .8, pz = t ? .15 + R() * .4 : .45 + R() * .45; return { t, px, pz, tx: px, tz: pz }; });
    const glow = (px, py, r, col) => { const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, col); g.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); return g; };
    const line = (a, b) => { const p = P(...a), q = P(...b); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); };
    const ring = (cx, cz, rx, rz, a0 = 0, a1 = 6.283) => { for (let i = 0; i <= 40; i++) { const a = a0 + (a1 - a0) * i / 40, p = P(cx + Math.cos(a) * rx, cz + Math.sin(a) * rz); i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); } };
    const size = () => { const d = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); };

    function frame(t) {
      sway = Math.sin(t * .00008) * W * .04;
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#020a06'); g.addColorStop(.45, '#05170e'); g.addColorStop(1, '#03100a');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(0, H * .36, W, H * .18);
      /* camera flashes in the crowd */
      if (R() < .08) flashes.push({ x: R() * W, y: H * (.37 + R() * .16), l: 1 });
      flashes = flashes.filter(f => (f.l -= .04) > 0);
      flashes.forEach(f => { x.fillStyle = glow(f.x, f.y, 14 * f.l, `rgba(255,255,240,${.9 * f.l})`); x.fillRect(f.x - 14, f.y - 14, 28, 28); });
      /* turf with mowing stripes */
      const N = 14;
      for (let i = 0; i < N; i++) {
        const z0 = i / N, z1 = (i + 1) / N;
        x.fillStyle = i % 2 ? 'rgba(30,120,66,.22)' : 'rgba(22,95,52,.22)';
        x.beginPath(); x.moveTo(...P(-1.15, z0).slice(0, 2)); x.lineTo(...P(1.15, z0).slice(0, 2)); x.lineTo(...P(1.15, z1).slice(0, 2)); x.lineTo(...P(-1.15, z1).slice(0, 2)); x.fill();
      }
      /* pitch markings */
      x.strokeStyle = 'rgba(170,255,210,.28)'; x.lineWidth = 1.3; x.beginPath();
      line([-1, 0], [-1, 1]); line([1, 0], [1, 1]); line([-1, 1], [1, 1]); line([-1, .5], [1, .5]);
      line([-.59, 1], [-.59, .843]); line([.59, 1], [.59, .843]); line([-.59, .843], [.59, .843]);
      line([-.27, 1], [-.27, .948]); line([.27, 1], [.27, .948]); line([-.27, .948], [.27, .948]);
      line([-.59, 0], [-.59, .157]); line([.59, 0], [.59, .157]); line([-.59, .157], [.59, .157]);
      x.stroke();
      x.beginPath(); ring(0, .5, .27, .087); x.stroke();
      x.beginPath(); ring(0, .843, .27, .087, 3.6, 5.82); x.stroke();
      /* players */
      pl.forEach(p => {
        if (Math.hypot(p.tx - p.px, p.tz - p.pz) < .01 || R() < .002) { p.tx = Math.max(-.9, Math.min(.9, p.px + (R() - .5) * .5)); p.tz = Math.max(.05, Math.min(.97, p.pz + (R() - .5) * .25)); }
        p.px += (p.tx - p.px) * .006; p.pz += (p.tz - p.pz) * .006;
        const [sx, sy, s] = P(p.px, p.pz), col = p.t ? '255,201,77' : '61,255,160', r = 4.5 * s;
        x.fillStyle = glow(sx, sy - r, r * 5, `rgba(${col},.35)`); x.fillRect(sx - r * 5, sy - r * 6, r * 10, r * 10);
        x.fillStyle = `rgba(${col},.95)`; x.beginPath(); x.arc(sx, sy - r, r, 0, 6.283); x.fill();
      });
      /* passes: the ball flies between team-mates with a glowing trail */
      if (!pass && t > nextPass) {
        const tm = R() < .5 ? 0 : 1, mates = pl.filter(p => p.t === tm), a = mates[R() * mates.length | 0];
        let b = mates[R() * mates.length | 0]; if (b === a) b = mates[(mates.indexOf(a) + 1) % mates.length];
        pass = { a, b, t0: t, d: 900 + R() * 900 };
      }
      if (pass) {
        const u = Math.min(1, (t - pass.t0) / pass.d), e = u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
        const [sx, sy, s] = P(pass.a.px + (pass.b.px - pass.a.px) * e, pass.a.pz + (pass.b.pz - pass.a.pz) * e);
        trail.push([sx, sy - Math.sin(Math.PI * e) * H * .06 * s - 4 * s]);
        if (u >= 1) { pass = null; nextPass = t + 400 + R() * 900; }
      }
      if (trail.length > 40) trail.shift();
      if (!pass) trail.splice(0, 2);
      if (trail.length > 1) {
        x.lineCap = 'round';
        for (let i = 1; i < trail.length; i++) { const k = i / trail.length; x.strokeStyle = `rgba(220,255,235,${k * .8})`; x.lineWidth = k * 3; x.beginPath(); x.moveTo(...trail[i - 1]); x.lineTo(...trail[i]); x.stroke(); }
        const [bx, by] = trail[trail.length - 1];
        x.fillStyle = glow(bx, by, 18, 'rgba(255,255,255,.55)'); x.fillRect(bx - 18, by - 18, 36, 36);
        x.fillStyle = '#fff'; x.beginPath(); x.arc(bx, by, 3, 0, 6.283); x.fill();
      }
      /* floodlights */
      x.globalCompositeOperation = 'lighter';
      [[.06, .05, 1], [.94, .05, -1], [.3, .02, 1], [.7, .02, -1]].forEach(([lx, ly, dir], i) => {
        const X = lx * W, Y = ly * H, a = Math.PI / 2 - dir * (.55 + Math.sin(t * .0003 + i * 1.7) * .12), len = H * 1.3, sp = .16;
        const gr = x.createLinearGradient(X, Y, X + Math.cos(a) * len, Y + Math.sin(a) * len);
        gr.addColorStop(0, 'rgba(210,255,230,.13)'); gr.addColorStop(1, 'rgba(210,255,230,0)');
        x.fillStyle = gr; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a - sp) * len, Y + Math.sin(a - sp) * len); x.lineTo(X + Math.cos(a + sp) * len, Y + Math.sin(a + sp) * len); x.fill();
        x.fillStyle = glow(X, Y, 40, 'rgba(230,255,240,.8)'); x.fillRect(X - 40, Y - 40, 80, 80);
      });
      /* dust floating in the light */
      dust.forEach(d => {
        d.y -= d.v * 16; if (d.y < 0) { d.y = 1; d.x = R(); }
        x.fillStyle = `rgba(200,255,225,${.25 + .35 * Math.sin(t * .002 + d.ph)})`; x.beginPath(); x.arc(d.x * W, d.y * H, d.r, 0, 6.283); x.fill();
      });
      x.globalCompositeOperation = 'source-over';
    }

    const loop = t => { if (!document.hidden) frame(t); raf = requestAnimationFrame(loop); };
    const onResize = () => { size(); if (RM.matches) frame(performance.now()); };
    size(); addEventListener('resize', onResize);
    if (RM.matches) frame(0); else raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', onResize); };
  }, []);
  return <canvas id="bg" ref={ref} aria-hidden="true" />;
}
