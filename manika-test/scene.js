/* Every frame depends only on t (seconds), so the final video will match this preview. */
const DURATION = 45;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => 1 - Math.pow(1 - clamp(x), 3);
const inout = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const SC = [...document.querySelectorAll('.sc')].map(el => ({ el, a: +el.dataset.a, b: +el.dataset.b,
  kids: [...el.querySelectorAll('[data-d]')].map(k => ({ k, d: +k.dataset.d, kind: k.dataset.k || 'up' })), img: el.querySelector('.pic img') }));
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const pctx = document.getElementById('petals').getContext('2d');
const COL = ['#e8b4b8', '#d98c97', '#f0cfa0', '#c9a465', '#f5dcd5'];
const BURST = [2.6, 31.5, 38];
const birds = [...document.querySelectorAll('.bird')], FLY = [8.6, 13.6, 25.1, 36.6];
function render(t) {
  for (const s of SC) {
    const fade = s.a === 0 ? 1 : inout((t - s.a) / .6), live = t >= s.a && t < s.b + .6;   /* next scene fades in on top */
    s.el.style.opacity = live || (s.b >= DURATION && t >= s.a) ? fade : 0;
    if (!live && s.b < DURATION) continue;
    for (const { k, d, kind } of s.kids) {
      const p = s.a === 0 ? 1 : ease((t - s.a - d - .15) / .9);
      k.style.opacity = p;
      k.style.transform = kind === 'pop' ? `scale(${.92 + .08 * p})` : kind === 'wide' ? `scaleX(${p})` : `translateY(${(1 - p) * 46}px)`;
    }
    if (s.img) s.img.style.transform = `scale(${1 + .045 * clamp((t - s.a) / 6)})`;
  }
  const o = inout((t - 1.7) / 1.1), sl = inout((t - 1.3) / .5);
  document.getElementById('flap').style.transform = `rotateX(${180 * o}deg)`;
  document.getElementById('pre').style.opacity = 1 - sl; document.getElementById('env').style.transform = `translateY(${150 * o}px)`;
  const seal = document.getElementById('seal'); seal.style.transform = `scale(${1 + .4 * sl + (t < 1.3 ? .03 * Math.sin(t * 5) : 0)})`; seal.style.opacity = 1 - sl;
  document.querySelectorAll('.hop').forEach((g, i) => { const u = t * 2.1 + i * 1.7; g.style.transform = `translateY(${-1.2 * Math.abs(Math.sin(u))}px) rotate(${3.5 * Math.sin(u)}deg)`; });
  pctx.clearRect(0, 0, 1080, 1920);
  BURST.forEach((b, n) => { for (let i = 0; i < 46; i++) {
    const r = j => rnd(n * 1000 + i * 7 + j), u = t - b - r(1) * 1.4; if (u < 0) continue;
    const y = -40 + u * (360 + 330 * r(2)); if (y > 1980) continue;
    pctx.save(); pctx.translate(1080 * r(3) + 50 * Math.sin(u * 2 + r(4) * 6), y); pctx.rotate(r(5) * 6 + u * (r(6) - .5) * 4);
    pctx.globalAlpha = .85; pctx.fillStyle = COL[i % 5]; const z = 13 + 13 * r(0);
    pctx.beginPath(); pctx.ellipse(0, 0, z, z * .55, 0, 0, 7); pctx.fill(); pctx.restore();
  } });
  birds.forEach((el, i) => {
    const f = FLY.find(a => t >= a + i * .25 && t < a + i * .25 + 2.4); el.style.opacity = f === undefined ? 0 : 1; if (f === undefined) return;
    const u = (t - f - i * .25) / 2.4; el.style.transform = `translate(${-140 + 1360 * u}px,${190 + i * 110 - 90 * Math.sin(u * 3.1)}px) rotate(${-8 + 6 * Math.sin(t * 14)}deg)`;
  });
}
