import '@fontsource-variable/archivo/wdth.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import './site.css';

// mobile menu
const btn = document.querySelector('.menu-btn');
const menu = document.getElementById('menu');
btn?.addEventListener('click', () => {
  const open = btn.getAttribute('aria-expanded') !== 'true';
  btn.setAttribute('aria-expanded', String(open));
  menu.hidden = !open;
  document.body.classList.toggle('menu-open', open);
});
addEventListener('keydown', (e) => { if (e.key === 'Escape' && btn?.getAttribute('aria-expanded') === 'true') btn.click(); });

// reveal-on-scroll for inner pages
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
document.querySelectorAll('.rise').forEach((el) => io.observe(el));

// demo tracker
const tf = document.getElementById('track-form');
if (tf) {
  const out = document.getElementById('track-out');
  const legs = [
    ['Booked', 'Shanghai, CN', 'Booking confirmed, cut-off 14:00 local'],
    ['Loaded', 'Yangshan terminal, CN', 'Gated in and loaded on board'],
    ['Departed', 'Shanghai, CN', 'Vessel sailed on schedule'],
    ['Transhipped', 'Tanjung Pelepas, MY', 'Moved to the Europe service'],
    ['Arrived', 'Felixstowe, GB', 'Discharged, customs entry lodged'],
    ['Cleared', 'Felixstowe, GB', 'Released by HMRC, no examination'],
    ['Out for delivery', 'Daventry, GB', 'On the road to your dock'],
  ];
  tf.addEventListener('submit', (e) => {
    e.preventDefault();
    const ref = (tf.ref.value || '').trim().toUpperCase();
    if (!/^TW-?\d{5}$/.test(ref)) {
      out.innerHTML = '<p class="track-err" role="alert">References look like TW-48213: the letters TW and five digits. Try TW-48213 to see a demo shipment.</p>';
      return;
    }
    const n = [...ref].reduce((a, ch) => a + ch.charCodeAt(0), 0);
    const reached = 3 + (n % 4);
    const day = (i) => new Date(Date.UTC(2026, 10, 18 + i * 4)).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    out.innerHTML = `<h2>${ref.replace(/^TW-?/, 'TW-')} <small>40ft high cube, ocean FCL</small></h2><ol class="track-list">${legs
      .map(([s, at, note], i) => `<li class="${i < reached ? 'done' : i === reached ? 'now' : ''}"><b>${s}</b><span>${at}</span><i>${i <= reached ? day(i) : 'Expected ' + day(i)}</i><p>${note}</p></li>`)
      .join('')}</ol><p class="fine">Demo data. This shipment does not exist and nothing was looked up.</p>`;
  });
}

// demo quote form
const qf = document.getElementById('quote-form');
if (qf) {
  qf.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!qf.checkValidity()) { qf.reportValidity(); return; }
    const done = document.getElementById('quote-done');
    qf.hidden = true; done.hidden = false; done.focus();
  });
}

// header turns light over dark sections
const darks = [...document.querySelectorAll('.closer, .foot')];
const checkBar = () => {
  const over = darks.some((el) => { const r = el.getBoundingClientRect(); return r.top < 40 && r.bottom > 40; });
  document.body.classList.toggle('bar-dark', over);
};
addEventListener('scroll', checkBar, { passive: true });
checkBar();
