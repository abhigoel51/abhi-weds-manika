/* Matches Abhi's own invite video. Every frame depends only on t (seconds), so the final video will match this preview. */
const DURATION = 49.15;
const $id = i => document.getElementById(i);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => 1 - Math.pow(1 - clamp(x), 3);
const inout = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const set = (el, k, v) => { if (el['_' + k] !== v) { el['_' + k] = v; el.setAttribute(k, v); } };
const SC = [...document.querySelectorAll('.sc')].map(el => ({ el, a: +el.dataset.a, b: +el.dataset.b,
  kids: [...el.querySelectorAll('[data-d]')].map(k => ({ k, d: +k.dataset.d, fade: k.dataset.k === 'fade' })), zm: el.querySelector('.zm') }));
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const COL = ['#b8476a', '#d38d9c', '#ddc48d', '#f2cdb2', '#efd8d0'], BURST = [[19.7, 22.3], [43.9, 60]];
const PET = BURST.flatMap(([a, b], n) => Array.from({ length: 48 }, (_, i) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
  el.setAttribute('rx', 13); el.setAttribute('ry', 8); el.setAttribute('fill', COL[i % 5]); $id('petals').append(el);
  const r = j => rnd(n * 1000 + i * 7 + j);
  return { el, a: a + r(1) * 1.6, b, x: 1080 * r(3), v: 210 + 200 * r(2), p: r(4) * 6, q: r(5) * 360, w: (r(6) - .5) * 200 };
}));
const track = $id('track'), LEN = track.getTotalLength(), HOPS = document.querySelectorAll('.hop');
track.setAttribute('stroke-dasharray', LEN + ' ' + LEN * 2);
function render(t) {
  for (const s of SC) {
    const last = s.b >= DURATION, live = t >= s.a && (last || t < s.b);
    s.el.style.display = live ? '' : 'none';
    if (!live) continue;
    set(s.el, 'opacity', (s.a ? inout((t - s.a) / .4) : 1) * (last ? 1 : 1 - inout((t - s.b + .4) / .4)));
    for (const { k, d, fade } of s.kids) {
      const p = ease((t - s.a - d - .1) / .7);
      set(k, 'opacity', p); if (!fade) set(k, 'transform', `translate(0 ${((1 - p) * 34).toFixed(2)})`);
    }
    if (s.zm) { const z = 1 + .04 * clamp((t - s.a) / 4.6); set(s.zm, 'transform', `translate(540 735) scale(${z}) translate(-540 -735)`); }
  }
  /* envelope */
  if (t < 4.6) {
    const out = inout((t - 2.3) / .6), turn = inout((t - 2.45) / .85), tip = 494 + 796 * Math.cos(Math.PI * turn);
    const z = 1 + .34 * Math.pow(clamp((t - 3.2) / 1.3), 1.6), top = 1 - inout((t - 2.45) / .3), press = t < 2.2 ? .02 * Math.sin(t * 4) : 0;
    set($id('flap'), 'd', `M130 494H950L540 ${tip.toFixed(1)}Z`);
    set($id('zoom'), 'transform', `translate(540 1000) scale(${z}) translate(-540 -1000)`);
    set($id('top'), 'opacity', top * inout((t + .4) / .8)); set($id('tb'), 'opacity', top);
    set($id('seal'), 'opacity', 1 - out); set($id('seal'), 'transform', `translate(540 1106) scale(${1 + .42 * out + press}) translate(-540 -1106)`);
    const u = (t % 1.6) / 1.6; set($id('ring'), 'r', 125 + 40 * u); set($id('ring'), 'opacity', t < 2.3 ? .7 * (1 - u) : 0);
  }
  /* doodle draws in from the left */
  set($id('wr'), 'width', 800 * inout((t - 6.6) / 1.2));
  /* scratch the heart */
  const k = clamp((t - 17.6) / 2.45), pt = track.getPointAtLength(LEN * k);
  set(track, 'stroke-dashoffset', LEN * (1 - k)); set(track, 'opacity', k > 0 ? 1 : 0);
  set($id('coin'), 'transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
  set($id('coin'), 'opacity', inout((t - 17.4) / .15) * (1 - inout((t - 19.85) / .2)) * .85);
  set($id('gold'), 'opacity', 1 - inout((t - 19.75) / .3));
  /* birds */
  HOPS.forEach((g, i) => { const u = t * 2.1 + i * 1.7; set(g, 'transform', `translate(0 ${(-1.6 * Math.abs(Math.sin(u))).toFixed(2)}) rotate(${(3 * Math.sin(u)).toFixed(2)} 27 44)`); });
  /* petals */
  for (const p of PET) {
    const u = t - p.a, y = -30 + u * p.v, on = u > 0 && y < 1960 && t < p.b;
    p.el.style.display = on ? '' : 'none';
    if (on) { set(p.el, 'transform', `translate(${(p.x + 40 * Math.sin(u * 1.7 + p.p)).toFixed(1)} ${y.toFixed(1)}) rotate(${(p.q + u * p.w).toFixed(1)})`); set(p.el, 'opacity', .85 * (1 - inout((t - p.b + .4) / .4))); }
  }
}
