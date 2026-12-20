import './site.js';
import { initStory } from './story.js';

const root = document.querySelector('.stage');
const story = document.querySelector('.story');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const es = (p, a, b) => ease(seg(p, a, b));

/* scramble text: characters resolve left to right as r goes 0 -> 1 */
const GLYPHS = '█▓▒░#/\\<>_=+*';
const scramblers = [...document.querySelectorAll('[data-scramble]')].map((el) => {
  const text = el.textContent;
  el.setAttribute('aria-label', text);
  const spans = [...el.querySelectorAll('span')];
  return { el, text, spans: spans.length ? spans.map((s) => ({ s, t: s.textContent })) : [{ s: el, t: text }], last: -1 };
});
function scramble(sc, r) {
  sc.r = r;
  const total = sc.spans.reduce((n, x) => n + x.t.length, 0);
  const shown = Math.round(r * total * 1.15);
  const key = r >= 1 ? -2 : Math.floor(performance.now() / 70) * 1000 + shown;
  if (key === sc.last) return;
  sc.last = key;
  let i = 0;
  for (const x of sc.spans) {
    let out = '';
    for (const ch of x.t) {
      if (ch === ' ' || i < shown - total * 0.15) out += ch;
      else if (i < shown) out += GLYPHS[(i * 7 + Math.floor(performance.now() / 70)) % GLYPHS.length];
      else out += '\u00a0';
      i++;
    }
    x.s.textContent = out;
  }
}

const $ = (s) => document.querySelector(s);
const layers = {
  hero: $('.l-hero'), word: $('.l-word'), wordTrack: $('.l-word span'), svc: $('.l-svc'), svcItems: [...document.querySelectorAll('.svc-list li')],
  rel: $('.l-rel'), relItems: [...document.querySelectorAll('.rel-list li')], sea: $('.sea'), ship: $('.ship'), oceanBg: $('.sea-bg'),
  calls: [...document.querySelectorAll('.call')], fast: $('.call-centre'), clouds: $('.clouds'), cue: $('.cue'),
};
const [scSvc, scRel] = scramblers;

let api;
try { api = initStory(root); } catch (e) { document.documentElement.classList.add('no-webgl'); }

let target = 0, current = 0, raf = 0;
function readScroll() {
  const r = story.getBoundingClientRect();
  const span = story.offsetHeight - innerHeight;
  target = clamp(-r.top / span);
}
const vis = (el, o, y = 0) => { el.style.opacity = o.toFixed(3); el.style.transform = `translate3d(0,${y}px,0)`; el.style.visibility = o > 0.002 ? 'visible' : 'hidden'; };

function draw(p) {
  api?.update(p);
  vis(layers.hero, 1 - es(p, 0.015, 0.05), -40 * seg(p, 0, 0.05));
  layers.cue.style.opacity = (1 - seg(p, 0, 0.02)).toFixed(2);

  // services
  const wordIn = es(p, 0.22, 0.27) * (1 - es(p, 0.46, 0.5));
  layers.word.style.opacity = (wordIn * 0.9).toFixed(3);
  layers.wordTrack.style.transform = `translate3d(${(-seg(p, 0.2, 0.5) * 55 + 18).toFixed(2)}%,0,0)`;
  const svcIn = es(p, 0.25, 0.29) * (1 - es(p, 0.455, 0.485));
  vis(layers.svc, svcIn, 30 * (1 - es(p, 0.25, 0.29)));
  scramble(scSvc, seg(p, 0.265, 0.33));
  layers.svc.classList.toggle('shift', p > 0.345);
  layers.svcItems.forEach((li, i) => { const a = 0.35 + i * 0.018; vis(li, es(p, a, a + 0.03), 24 * (1 - es(p, a, a + 0.03))); });

  // reliability
  const relIn = es(p, 0.565, 0.59) * (1 - es(p, 0.67, 0.695));
  vis(layers.rel, relIn);
  scramble(scRel, seg(p, 0.57, 0.62));
  layers.relItems.forEach((li, i) => { const a = 0.6 + i * 0.016; vis(li, es(p, a, a + 0.025), 20 * (1 - es(p, a, a + 0.025))); });

  // the sea rises to meet the road, then the camera pulls up off the ship
  const seaUp = es(p, 0.68, 0.76);
  layers.sea.style.transform = `translate3d(0,${((1 - seaUp) * 100).toFixed(3)}%,0)`;
  layers.sea.style.visibility = seaUp > 0 ? 'visible' : 'hidden';
  const zoom = es(p, 0.76, 0.93);
  layers.ship.style.transform = `translate3d(-50%,${(-50 + 22 * (1 - seaUp) + 7 * zoom).toFixed(2)}%,0) scale(${(1.25 - 0.72 * zoom).toFixed(4)})`;
  layers.oceanBg.style.transform = `scale(${(1.5 - 0.5 * zoom).toFixed(4)})`;
  layers.calls.forEach((el, i) => { const a = 0.8 + i * 0.012; const o = es(p, a, a + 0.03) * (1 - es(p, 0.885, 0.905)); vis(el, o, 16 * (1 - es(p, a, a + 0.03))); });
  const f = es(p, 0.905, 0.93) * (1 - es(p, 0.955, 0.975));
  vis(layers.fast, f, 16 * (1 - es(p, 0.905, 0.93)));
  const cl = es(p, 0.94, 1);
  layers.clouds.style.opacity = cl.toFixed(3);
  layers.clouds.style.transform = `scale(${(1.6 - 0.6 * cl).toFixed(4)})`;
  document.body.classList.toggle('on-dark', (innerWidth > 820 && p > 0.5 && p < 0.64) || (p > 0.74 && p < 0.985));
}

function tick() {
  current += (target - current) * 0.14;
  if (Math.abs(target - current) < 0.00005) current = target;
  draw(current);
  const busy = target !== current || scramblers.some((s) => s.r > 0 && s.r < 1);
  raf = busy ? requestAnimationFrame(tick) : 0;
}
const kick = () => { readScroll(); if (!raf) raf = requestAnimationFrame(tick); };
addEventListener('scroll', kick, { passive: true });
addEventListener('resize', () => { api?.resize(); kick(); draw(current); });
api?.resize();
readScroll(); current = target; draw(current); kick();
// expose for screenshots
window.__story = { draw, set: (p) => { target = current = p; draw(p); } };
