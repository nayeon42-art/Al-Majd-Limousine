// Draws the whole page from state, plus the small prompt sheet used for reasons and payouts.
import { LANG, tr } from './js-core-i18n.js';
import { S } from './js-core-state.js';
import { city, drawer, errsBox, footer, header, ic } from './js-ui-components.js';
import { RAW, customerView } from './js-views-customer.js';
import { bookSheet, carSheet } from './js-views-booking.js';
import { authSheet } from './js-views-auth.js';
import { contractSheet, ownerView } from './js-views-owner.js';
import { companyView } from './js-views-company.js';

export const drawerEl = document.getElementById('drawer'), app = document.getElementById('app'), modalEl = document.getElementById('modal');
let lastModal = '';
// The hero video lives outside the redraw: the same element is put back after every render, so it never restarts.
let heroVideo;
function keepHeroVideo() {
  const slot = app.querySelector('.hvslot'); if (!slot) return;
  if (!heroVideo) {
    heroVideo = document.createElement('video');
    Object.assign(heroVideo, { className: 'hv', muted: true, loop: true, playsInline: true, autoplay: true, preload: 'metadata', poster: 'hero-poster.jpg' });
    heroVideo.setAttribute('aria-hidden', 'true'); heroVideo.setAttribute('muted', ''); heroVideo.setAttribute('playsinline', '');
    heroVideo.src = 'hero.mp4';
  }
  slot.replaceWith(heroVideo); heroVideo.play?.().catch(() => {});
}
// Moving ad strip: change slide by toggling classes (no redraw, so nothing flickers).
export function showSlide(i) {
  const el = document.querySelector('[data-rot]'); if (!el) return;
  const slides = [...el.querySelectorAll('.rslide')]; if (!slides.length) return;
  S.rot = ((i % slides.length) + slides.length) % slides.length;
  slides.forEach((x, k) => { x.classList.toggle('on', k === S.rot); x.toggleAttribute('aria-hidden', k !== S.rot); x.querySelector('button')?.setAttribute('tabindex', k === S.rot ? '0' : '-1'); });
  el.querySelectorAll('.rdot').forEach((d, k) => d.classList.toggle('on', k === S.rot));
}
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => { const el = document.querySelector('[data-rot]'); if (el && !document.hidden && !S.modal && !el.matches(':hover')) showSlide((S.rot || 0) + 1); }, 4200);
export function render() {
  const sc = modalEl.querySelector('.bd')?.scrollTop || 0, had = !!S.modal && modalEl.dataset.k === (S.modal.type + (S.modal.step ?? ''));
  document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr'; document.documentElement.lang = LANG;
  document.title = tr('المجد لتأجير السيارات', 'Al Majd Car Rental');
  const cy = city(S.search.city);
  document.documentElement.style.setProperty('--city', cy.light[0]); document.documentElement.style.setProperty('--city-soft', cy.light[1]);
  if (!S.ready) { app.innerHTML = header() + `<div class="empty" style="margin-top:40px"><div class="dots"><i></i><i></i><i></i></div></div>`; return; }
  const role = S.user?.role;
  const main = role === 'owner' ? ownerView() : role === 'office' || role === 'admin' ? companyView() : customerView();
  app.innerHTML = header() + (main.startsWith(RAW) ? main.slice(RAW.length) : `<main class="wrap">${main}</main>`) + footer();
  keepHeroVideo();
  drawerEl.innerHTML = drawer();
  const m = S.modal;
  const mhtml = m ? `<div class="overlay ${had ? '' : 'enter'}" data-act="closeBg"><div class="sheet" role="dialog" aria-modal="true"><div class="grab" aria-hidden="true"></div>${m.type === 'book' ? bookSheet(m) : m.type === 'car' ? carSheet(m) : m.type === 'auth' ? authSheet(m) : m.type === 'contract' ? contractSheet(m.inv) : m.type === 'info' ? infoSheet(m) : promptSheet(m)}</div></div>` : '';
  // redraw the sheet only when its content really changed, so typing is never interrupted
  const sig = mhtml.replace('class="overlay enter"', 'class="overlay "');
  if (sig !== lastModal) { modalEl.innerHTML = mhtml; lastModal = sig; }
  modalEl.dataset.k = m ? m.type + (m.step ?? '') : '';
  document.body.style.overflow = m || S.drawer ? 'hidden' : '';
  if (had) { const bd = modalEl.querySelector('.bd'); if (bd) bd.scrollTop = sc; }
  // a sheet re-drawn after a server error keeps what was typed
  const pf = S.modal?.v && modalEl.querySelector('form[data-form=prompt]');
  if (pf) for (const [n, v] of Object.entries(S.modal.v)) { const x = pf.elements[n]; if (x?.type === 'checkbox') x.checked = !!v; else if (x && x.type !== 'password') x.value = v; }
  // phone: keep the open section visible in the scrolling tab strip
  const on = app.querySelector('.sidenav [aria-pressed="true"]'), nav = on?.parentElement;
  if (on && nav.scrollWidth > nav.clientWidth) nav.scrollLeft += on.getBoundingClientRect().left - nav.getBoundingClientRect().left - (nav.clientWidth - on.offsetWidth) / 2;
  // the right phone keyboard: numbers for amounts, phone pad for phone numbers
  document.querySelectorAll('input[type=number]:not([inputmode])').forEach(x => x.setAttribute('inputmode', 'decimal'));
  document.querySelectorAll('input[type=tel]').forEach(x => { x.setAttribute('inputmode', 'tel'); x.dir = 'ltr'; });
  // phones: every table can fold into cards, each cell labelled with its column name
  document.querySelectorAll('.tablewrap table').forEach(t => {
    const heads = [...t.querySelectorAll('thead th')].map(th => th.textContent.trim());
    t.querySelectorAll('tbody tr').forEach(tr => [...tr.children].forEach((td, i) => { if (heads[i]) td.dataset.label = heads[i]; }));
  });
  // keep what was typed in a form after showing its errors
  for (const [k, d] of [['car', S.carDraft], ['office', S.officeDraft]]) {
    const f = d?.v && app.querySelector(`form[data-form=${k}]`);
    if (f) for (const [n, v] of Object.entries(d.v)) { const x = f.elements[n]; if (x) x.value = v; }
  }
}
// Small prompt sheet (reason for rejecting, payout period)
export function promptSheet(m) {
  return `<div class="hd"><div><h2>${m.title}</h2></div><button class="x" data-act="close" aria-label="${tr('إغلاق', 'Close')}">${ic('x', 18)}</button></div>
  <form class="sheetform" data-form="prompt" novalidate><div class="bd">${errsBox(m.errs)}${m.body}</div><div class="ft"><button class="btn ghost" type="button" data-act="close">${tr('إلغاء', 'Cancel')}</button><button class="btn ${m.danger ? 'danger solid' : ''}" type="submit" ${S.busy ? 'disabled' : ''}>${S.busy ? tr('جاري الحفظ…', 'Saving…') : m.ok}</button></div></form>`;
}
// Read-only sheet (activity list and similar)
export function infoSheet(m) {
  return `<div class="hd"><div><h2>${m.title}</h2></div><button class="x" data-act="close" aria-label="${tr('إغلاق', 'Close')}">${ic('x', 18)}</button></div><div class="bd">${m.body}</div>`;
}
export function ask(title, body, ok, run, danger) { S.modal = { type: 'prompt', title, body, ok, run, danger, errs: [] }; render(); setTimeout(() => modalEl.querySelector('input,textarea')?.focus(), 50); }
