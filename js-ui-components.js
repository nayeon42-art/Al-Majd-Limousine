// Reusable markup: icons, car art, status pills, form fields, upload tiles, header, footer, tabs, toast, tap-twice confirm.
import { logoMark } from './js-ui-brand.js';
import { L, LANG, esc, tr } from './js-core-i18n.js';
import { CUR } from './js-core-format.js';
import { DOCN, KIND, ROLEN } from './js-core-labels.js';
import { S } from './js-core-state.js';
import { BODY, CITIES, ICN, WIN } from './js-ui-visuals.js';

export const ICX = Object.assign({}, ICN, {
  plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
  wheel: '<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="2.2"/><path d="M12 14.2V21.5M9.9 11.1 2.8 9.6M14.1 11.1l7.1-1.5"/>',
  shield: '<path d="M12 2.5 4 5.5v6c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10v-6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  chat: '<path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l1.9-5.5A8.4 8.4 0 1 1 21 11.5z"/>',
  home: '<path d="m3 11 9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.7 0-2.5 1-2.5 2s1 1.6 2.5 2 2.5 1 2.5 2-1 2-2.5 2c-1.2 0-2.2-.6-2.6-1.6M12 6.5v1.5m0 8v1.5"/>',
  key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.8-9.8M17 6l3 3M14.5 8.5l2 2"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
  percent: '<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M1 21a8 8 0 0 1 16 0M16 3.1a4 4 0 0 1 0 7.8M23 21a8 8 0 0 0-5-7.4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  exchange: '<path d="M7 7h13l-4-4M17 17H4l4 4"/>',
  inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  chevR: '<path d="m9 18 6-6-6-6"/>', chevL: '<path d="m15 18-6-6 6-6"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
  globe: '<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5a14.5 14.5 0 0 1 0 19M12 2.5a14.5 14.5 0 0 0 0 19"/>',
});
export const ic = (n, s = 18) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICX[n] || ''}</svg>`;
export const city = id => CITIES.find(c => c.id === id) || CITIES[0];
export const pill = (m, k) => `<span class="pill ${m[k]?.[2] || ''}">${L(m[k] || [k, k])}</span>`;

export function art(c) {
  const w = x => `<circle cx="${x}" cy="86" r="14" fill="var(--tyre)"/><circle cx="${x}" cy="86" r="6" fill="var(--hub)"/>`;
  const t = BODY[c.type] ? c.type : 'sedan';
  return `<svg viewBox="0 0 240 104" role="img" aria-label="${esc(L(c))}"><ellipse cx="120" cy="98" rx="104" ry="5" fill="var(--carline)"/><path d="${BODY[t]}" fill="${esc(c.color || '#f1f0ec')}" stroke="var(--carline)" stroke-width="1.5"/><path d="${WIN[t]}" fill="var(--glass)"/><rect x="18" y="64" width="9" height="5" rx="2" fill="var(--ochre)"/>${w(62)}${w(180)}</svg>`;
}
export let toastT;
export function toast(m, bad) {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.dir = LANG === 'ar' ? 'rtl' : 'ltr'; t.innerHTML = ic(bad ? 'x' : 'check', 16) + '<span></span>'; t.lastChild.textContent = m;
  t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2800);
}
export const opt = (v, l, cur) => `<option value="${esc(v)}" ${String(v) === String(cur) ? 'selected' : ''}>${esc(l)}</option>`;
// A form field: label on top, the control, an optional hint under it, and room for an inline error.
export const field = (label, inner, req, cls = '', hint = '') => `<div class="field ${cls}"><label class="${req ? 'req' : ''}">${label}</label>${inner}${hint ? `<small class="hint">${hint}</small>` : ''}<small class="ferr" aria-live="polite"></small></div>`;
// Group of fields with a heading (fieldset), used to split long forms into clear sections.
export const group = (title, inner) => `<fieldset class="fgroup"><legend>${title}</legend>${inner}</fieldset>`;
// Page title with one line saying what the page is for, and optional actions on the side.
export const pageHead = (title, desc, actions = '') => `<div class="pagehead"><div><h2>${title}</h2>${desc ? `<p>${desc}</p>` : ''}</div>${actions ? `<div class="actions">${actions}</div>` : ''}</div>`;
// Staff screens (office, admin): side navigation on a computer, a sticky scrollable strip on a phone.
export function staffShell(list, cur, body) {
  S.navItems = list; S.navCur = cur;
  return `<div class="staff"><nav class="sidenav" aria-label="${tr('الأقسام', 'Sections')}">${list.map(([k, a, e, n, icn]) => `<button data-act="tab" data-v="${k}" aria-pressed="${cur === k}" ${cur === k ? 'aria-current="page"' : ''}>${icn ? ic(icn, 17) : ''}<span>${tr(a, e)}</span>${n ? `<span class="count">${n}</span>` : ''}</button>`).join('')}</nav><section class="staffmain">${body}</section></div>`;
}
// Required fields left empty are marked next to the field itself; returns false if anything is missing.
export function checkRequired(form) {
  let first = null;
  form.querySelectorAll('.field').forEach(f => { f.classList.remove('invalid'); const e = f.querySelector('.ferr'); if (e) e.textContent = ''; });
  form.querySelectorAll('[required]').forEach(x => {
    if (String(x.value || '').trim()) return;
    const f = x.closest('.field'); if (!f) return;
    f.classList.add('invalid'); const e = f.querySelector('.ferr'); if (e) e.textContent = tr('هذه الخانة مطلوبة', 'This field is required');
    first = first || x;
  });
  if (first) first.focus();
  return !first;
}
export const errsBox = list => list?.length ? `<div class="errs" role="alert">${tr('راجع الآتي:', 'Please check:')}<ul>${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '';
export const docLink = d => `<a class="doc" href="/api/documents/${d.id}" target="_blank" rel="noopener">${ic('doc', 15)} ${L(DOCN[d.kind] || [d.kind, d.kind])}</a>`;
export const curSel = (name, cur, attr = 'name') => `<select ${attr}="${name}">${Object.keys(CUR).map(k => opt(k, L(CUR[k]), cur)).join('')}</select>`;
export function uploadTile(kind, have, req = true) {
  return `<div class="field"><span class="lbl ${req ? 'req' : ''}">${L(DOCN[kind])}</span><label class="upl ${have ? 'has' : ''}">
   ${have ? (have.preview ? `<img src="${have.preview}" alt="">` : `<span class="pdf">PDF</span>`) : `<span class="plus" aria-hidden="true">+</span>`}
   <span class="t"><b>${have ? (have.uploading ? tr('جاري الرفع…', 'Uploading…') : tr('✓ تم الإرفاق', '✓ Attached')) : tr('اضغط لإرفاق صورة', 'Tap to attach a photo')}</b><small>${have ? esc(have.name) : tr('من الكاميرا أو المعرض، أو PDF', 'Camera, gallery or PDF')}</small></span>
   <input type="file" accept="image/*,application/pdf" data-upload="${kind}"></label></div>`;
}

// ---------------- header / footer
export function header() {
  const u = S.user, guestish = !u || u.role === 'customer', home = guestish && !S.officePage && (!S.tab || S.tab === 'browse');
  const right = u
    ? `<button class="iconbtn" data-act="settings" aria-label="${tr('الإعدادات', 'Settings')}" title="${tr('الإعدادات', 'Settings')}">${ic('gear', 20)}</button>`
    : `<button class="iconbtn" data-act="lang" aria-label="${LANG === 'ar' ? 'English' : 'العربية'}" title="${LANG === 'ar' ? 'English' : 'العربية'}">${ic('globe', 18)}</button><button class="btn sm" data-act="auth" data-v="login">${tr('دخول', 'Sign in')}</button>`;
  const nav = home ? `<nav class="topnav" aria-label="${tr('التنقل', 'Navigation')}"><a href="#top" >${tr('الرئيسية', 'Home')}</a><a href="#cars">${tr('السيارات', 'Cars')}</a><a href="#why">${tr('لماذا المجد', 'Why Al Majd')}</a><a href="#about">${tr('من نحن', 'About')}</a><a href="#cta">${tr('تواصل معنا', 'Contact')}</a></nav>` : '<span class="navgap"></span>';
  return `<header class="appbar">${u ? `<button class="iconbtn menubtn" data-act="drawer" aria-label="${tr('القائمة', 'Menu')}" aria-expanded="${!!S.drawer}">${ic('menu', 22)}</button>` : ''}
  <a class="brand" href="/" aria-label="${tr('المجد لتأجير السيارات', 'Al Majd Car Rental')}">${logoMark(46)}<div><b>${tr('المجد لتأجير السيارات', 'Al Majd Car Rental')}</b><small>ALMAJD CARS RENT</small></div></a>
  ${nav}
  <div class="appbar-end">${u ? `<span class="whoami"><b>${esc(u.name)}</b><small>${roleName(u)}</small></span>` : ''}${right}${home && !u ? `<a class="btn sm hide-sm" href="#cars">${tr('احجز الآن', 'Book now')}</a>` : ''}</div></header>`;
}
// Staff show their role in the company (owner, admin, supervisor, employee); others their account type.
export const roleName = u => ['admin', 'office'].includes(u.role) ? L(KIND[u.is_super ? 'owner' : u.kind || (u.role === 'admin' ? 'admin' : 'supervisor')]) + ' · ' + tr('المجد', 'Al Majd') : u.role === 'owner' ? tr('مستثمر', 'Investor') : L(ROLEN[u.role]);
// Side menu (drawer): the page sections, plus settings, language and sign out.
export function drawer() {
  if (!S.user || !S.drawer) return '';
  const u = S.user, items = S.navItems || [];
  return `<div class="drawer-bg" data-act="drawer"></div><aside class="drawer" role="dialog" aria-modal="true" aria-label="${tr('القائمة', 'Menu')}">
   <div class="drawer-head">${logoMark(46, 'light')}<div><b>${esc(u.name)}</b><small class="num" dir="ltr">${esc(u.phone)}</small><span class="role">${roleName(u)}</span></div></div>
   <nav class="drawer-nav">${items.map(([k, a, e, n, icn]) => `<button data-act="tab" data-v="${k}" aria-current="${S.navCur === k ? 'page' : 'false'}">${ic(icn || ({ browse: 'car', mine: 'clock', new: 'plus' })[k] || 'list', 19)}<span>${tr(a, e)}</span>${n ? `<span class="count">${n}</span>` : ''}</button>`).join('')}</nav>
   <div class="drawer-foot">${items.some(x => x[0] === 'settings') ? '' : `<button data-act="settings" aria-current="${S.navCur === 'settings' ? 'page' : 'false'}">${ic('gear', 19)}<span>${tr('الإعدادات', 'Settings')}</span></button>`}<button data-act="lang">${ic('globe', 19)}<span>${LANG === 'ar' ? 'English' : 'العربية'}</span></button><button data-act="logout" class="danger">${ic('out', 19)}<span>${tr('خروج', 'Sign out')}</span></button></div>
  </aside>`;
}
export const footer = () => {
  const u = S.user, home = (!u || u.role === 'customer') && !S.officePage && (!S.tab || S.tab === 'browse');
  return `<footer class="foot"><div class="wrap footin"><div class="fbrand">${logoMark(54)}<div><b>${tr('المجد لتأجير السيارات', 'Al Majd Car Rental')}</b><small>ALMAJD CARS RENT</small></div></div>
  ${home ? `<nav class="fnav"><a href="#top">${tr('الرئيسية', 'Home')}</a><a href="#cars">${tr('السيارات', 'Cars')}</a><a href="#why">${tr('لماذا المجد', 'Why Al Majd')}</a><a href="#cta">${tr('تواصل معنا', 'Contact')}</a></nav>` : ''}
  <p class="fnote">${tr('المجد لتأجير السيارات · طريقك الآمن · بياناتك محمية ومستنداتك لا تظهر إلا لفريق المجد', 'Al Majd Car Rental · Your safe road · Your papers are seen only by the Al Majd team')}</p></div></footer>`;
};
export const tabs = (list, cur) => (S.navItems = list, S.navCur = cur, `<div class="subtabs">${list.map(([k, a, e, n]) => `<button data-act="tab" data-v="${k}" aria-pressed="${cur === k}">${tr(a, e)}${n ? `<span class="count">${n}</span>` : ''}</button>`).join('')}</div>`);
// Second tap confirms a destructive button (no browser dialogs).
export function confirmInline(el) {
  if (el.dataset.armed) return true;
  el.dataset.armed = '1'; const t = el.textContent; el.textContent = tr('اضغط مرة أخرى للتأكيد', 'Tap again to confirm');
  setTimeout(() => { if (el.isConnected) { delete el.dataset.armed; el.textContent = t; } }, 3000);
  return false;
}
