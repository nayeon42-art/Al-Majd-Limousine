// The company app for Al Majd staff (owner, admins, supervisors, employees): follow-up dashboard,
// bookings, the fleet (each car has one page with everything about it), operations register,
// investor cars, team and permissions, settings. What each person sees follows their permissions.
import { settingsView } from './js-views-settings.js';
import { L, LANG, esc, tr } from './js-core-i18n.js';
import { dayWord, fmtD, fmtT, money, moneyH } from './js-core-format.js';
import { ACTN, BST, CST, EXPI, FUEL, GEAR, KIND, PERMN, ROLEN, TYPES } from './js-core-labels.js';
import { S } from './js-core-state.js';
import { can } from './js-core-api.js';
import { FEATURES } from './js-core-features.js';
import { art, curSel, errsBox, field, ic, opt, pageHead, pill, staffShell } from './js-ui-components.js';
import { bookingCard } from './js-views-customer.js';
import { invCard } from './js-views-owner.js';
import { opsView } from './js-views-operations.js';
import { accountsView } from './js-views-accounts.js';
import { adminOffices } from './js-views-admin.js';

const PAGES = {
  dash: ['لوحة المتابعة', 'Dashboard', 'الشركة اليوم: العربات، التسليم والاستلام، المال، التنبيهات ونشاط الفريق.', 'The company today: cars, hand-overs, money, alerts and team activity.'],
  requests: ['الحجوزات', 'Bookings', 'الطلبات الجديدة والحجوزات الجارية فقط. المكتمل والملغي في سجل التشغيل.', 'New requests and running bookings only. Completed and cancelled ones are in the operations register.'],
  fleet: ['الأسطول', 'Fleet', 'كل عربية في مكان واحد: البيانات، الصور، الأسعار والعروض، الملكية، التأمين، GPS والحالة.', 'Every car in one place: data, photos, prices and offers, ownership, insurance, GPS and status.'],
  ops: ['سجل التشغيل', 'Operations register', 'كل الحجوزات بالأسماء والتواريخ والمبالغ والنسب، مع الحجز اليدوي والمصروفات. صفِّ بالحالة من الأعلى.', 'Every booking with names, dates, amounts and split, plus walk-ins and expenses. Filter by status at the top.'],
  investors: ['عربات المستثمرين', 'Investor cars', 'طلبات أصحاب العربات: توثيق المستندات، عرض السعر، العقود والدفعات.', 'Car owners’ requests: papers, price offer, contracts and payouts.'],
  accounts: ['حسابات المستثمرين', 'Investor accounts', 'نسبة التشغيل العامة، النسب الخاصة، ورصيد كل مستثمر.', 'The default split, agreed splits, and each investor’s balance.'],
  team: ['فريق العمل', 'Team', 'أضف مديرين ومشرفين وموظفين، حدد صلاحيات كل واحد، وتابع نشاطه.', 'Add admins, supervisors and employees, set what each may do, and follow their activity.'],
  fx: ['سعر الصرف', 'Exchange rates', 'تحويل أسعار الدولار والريال إلى الجنيه السوداني.', 'Converting dollar and riyal prices to Sudanese pounds.'],
  offices: ['المكاتب', 'Offices', '', ''],
  settings: ['الإعدادات', 'Settings', 'حسابك واللغة وكلمة المرور، وإعدادات الشركة.', 'Your account, language and password, and company settings.'],
};
export const staffKind = u => u.is_super ? 'owner' : u.kind || (u.role === 'admin' ? 'admin' : 'supervisor');

export function companyView() {
  const admin = S.user.role === 'admin', s = S.summary || {};
  const items = [
    ['dash', 'لوحة المتابعة', 'Dashboard', 0, 'grid', true],
    ['requests', 'الحجوزات', 'Bookings', s.pending, 'inbox', true],
    ['fleet', 'الأسطول', 'Fleet', 0, 'car', true],
    ['ops', 'سجل التشغيل', 'Operations', 0, 'list', true],
    ['investors', 'عربات المستثمرين', 'Investor cars', s.invest_requests, 'key', can('investments')],
    ['accounts', 'حسابات المستثمرين', 'Investor accounts', 0, 'percent', admin && can('finance')],
    ['team', 'فريق العمل', 'Team', 0, 'users', can('staff')],
    ['fx', 'سعر الصرف', 'Exchange rates', 0, 'exchange', admin && can('fx')],
    ['offices', 'المكاتب', 'Offices', 0, 'building', admin && FEATURES.multiOffice],
    ['settings', 'الإعدادات', 'Settings', 0, 'gear', true],
  ].filter(x => x[5]).map(x => x.slice(0, 5));
  let t = S.tab || 'dash';
  if (!items.some(x => x[0] === t)) t = 'dash';
  const [ta, te, da, de] = PAGES[t];
  const head = t === 'fleet' && S.carPage ? '' : pageHead(tr(ta, te), tr(da, de), t === 'dash' ? dashActions() : '');
  return staffShell(items, t, head + inner(t));
}
function inner(t) {
  if (t === 'settings') return settingsView();
  if (t === 'dash') return dashView();
  if (t === 'requests') return requestsView();
  if (t === 'fleet') return S.carPage ? carPage() : fleetGrid();
  if (t === 'ops') return opsView();
  if (t === 'investors') return investorsView();
  if (t === 'accounts') return accountsView();
  if (t === 'team') return teamView();
  if (t === 'fx') return fxView();
  if (t === 'offices') return adminOffices();
  return '';
}

// ---------------- dashboard
const kpi = (label, value, cls = '', sub = '') => `<div class="kpi ${cls}"><span>${label}</span><b class="num">${value}</b>${sub ? `<small>${sub}</small>` : ''}</div>`;
function dashActions() {
  return can('finance') ? `<button class="btn sm ghost" data-act="dashpdf">${ic('doc', 15)} ${tr('تقرير اليوم PDF', 'Today’s report PDF')}</button>${S.user.role === 'admin' ? `<button class="btn sm ghost" data-act="dashmail">${tr('أرسل للإيميل', 'Email it')}</button>` : ''}` : '';
}
function dashView() {
  const d = S.dash;
  if (!d) return `<div class="empty"><div class="dots"><i></i><i></i><i></i></div></div>`;
  const f = d.fleet, per = S.dashPeriod || 'today';
  const fleet = `<div class="kpis">${kpi(tr('مؤجرة الآن', 'Rented now'), f.rented, 'k-out')}${kpi(tr('متاحة', 'Available'), f.available, 'k-ok')}${kpi(tr('صيانة', 'Maintenance'), f.maintenance, f.maintenance ? 'k-warn' : '')}${kpi(tr('تسليم اليوم', 'Hand-overs today'), d.pickups.length)}${kpi(tr('استلام اليوم', 'Returns today'), d.returns.length)}${d.scans ? kpi(tr('زيارات صفحة التواصل', 'Contact page visits'), d.scans.today, '', `${d.scans.month} ${tr('هذا الشهر', 'this month')}`) : ''}</div>`;
  let cash = '';
  if (d.money) {
    const m = d.money[per];
    const seg = `<div class="seg" role="tablist">${[['today', 'اليوم', 'Today'], ['week', '٧ أيام', '7 days'], ['month', 'هذا الشهر', 'This month']].map(([k, a, e]) => `<button data-act="dashper" data-v="${k}" aria-pressed="${per === k}">${tr(a, e)}</button>`).join('')}</div>`;
    cash = `<section class="card dcard"><header><h3>${tr('المال', 'Money')}</h3>${seg}</header>
      <div class="kpis five">${kpi(tr('الإيراد', 'Income'), moneyH(m.income), '', `${m.trips} ${tr('حجز', 'bookings')}`)}${kpi(tr('المحصّل', 'Collected'), moneyH(m.collected), 'k-ok')}${kpi(tr('المصروفات', 'Expenses'), moneyH(m.expenses), m.expenses ? 'k-warn' : '')}${kpi(tr('نصيب المستثمرين', 'Investors’ share'), moneyH(m.owner_cut))}${kpi(tr('الصافي', 'Net'), moneyH(m.net), 'k-strong')}</div>
      <div class="dues"><div><span>${tr('متبقي على العملاء', 'Owed by customers')}</span><b class="num ${d.money.owed > 0 ? 'late' : ''}">${moneyH(d.money.owed)}</b></div><div><span>${tr('مستحقات المستثمرين', 'Due to investors')}</span><b class="num">${moneyH(d.money.owners_due)}</b></div></div>
      ${chart(d.chart)}</section>`;
  }
  const alerts = `<section class="card dcard d-alerts"><header><h3>${tr('تنبيهات', 'Alerts')} ${d.alerts.length ? `<span class="count">${d.alerts.length}</span>` : ''}</h3></header>
    ${d.alerts.length ? `<ul class="alerts">${d.alerts.map(a => `<li class="al-${a.level}"><i></i><span>${esc(L(a))}${a.amount ? ` · <b class="num">${moneyH(a.amount)}</b>` : ''}</span>${a.car_id ? `<button class="btn sm ghost" data-act="carpage" data-v="${a.car_id}">${tr('فتح', 'Open')}</button>` : a.booking_id ? `<button class="btn sm ghost" data-act="tab" data-v="${['late', 'pending', 'residence'].includes(a.kind) ? 'requests' : 'ops'}">${tr('فتح', 'Open')}</button>` : a.kind === 'investors' ? `<button class="btn sm ghost" data-act="tab" data-v="investors">${tr('فتح', 'Open')}</button>` : ''}</li>`).join('')}</ul>` : `<p class="calm">${ic('check', 16)} ${tr('كل شيء تمام، لا توجد تنبيهات', 'All good, no alerts')}</p>`}</section>`;
  const mv = (title, list, empty) => `<div><h4>${title} <small class="num">${list.length}</small></h4>${list.length ? `<ul class="moves">${list.map(b => `<li><b>${esc(L(b.car))}</b>${b.car.plate ? ` <span class="num" dir="ltr">${esc(b.car.plate)}</span>` : ''}<span>${esc(b.customer)} · <a class="num" dir="ltr" href="tel:${esc(b.phone || '')}">${esc(b.phone || '')}</a></span></li>`).join('')}</ul>` : `<p class="note">${empty}</p>`}</div>`;
  const moves = `<section class="card dcard"><header><h3>${tr('حركة اليوم', 'Today’s movements')}</h3><span class="num muted">${fmtD(d.day)}</span></header><div class="two">${mv(tr('تسليم للعملاء', 'Hand-overs'), d.pickups, tr('لا يوجد تسليم اليوم', 'No hand-overs today'))}${mv(tr('استلام من العملاء', 'Returns'), d.returns, tr('لا يوجد استلام اليوم', 'No returns today'))}</div></section>`;
  const team = `<section class="card dcard"><header><h3>${tr('نشاط الفريق اليوم', 'Team activity today')}</h3>${can('staff') ? `<button class="btn sm ghost" data-act="tab" data-v="team">${tr('الفريق', 'Team')}</button>` : ''}</header>
    <div class="teamrow">${d.team.map(t => `<div class="tm"><span class="av">${esc((t.name || '?').trim()[0])}</span><div><b>${esc(t.name)}</b><small>${L(KIND[t.kind])} · <span class="num">${t.actions}</span> ${tr('إجراء', 'actions')}</small></div></div>`).join('')}</div>
    ${d.activity.length ? `<ul class="feed">${d.activity.slice(0, 12).map(a => `<li><time class="num">${fmtT(a.at)}</time><b>${esc(a.actor)}</b><span>${ACTN[a.action] ? L(ACTN[a.action]) : esc(a.action)}${a.entity_ref && a.entity === 'booking' ? ` <span class="num" dir="ltr">${esc(a.entity_ref)}</span>` : ''}${a.detail?.amount ? ` · <span class="num">${money(a.detail.amount)}</span>` : ''}</span></li>`).join('')}</ul>` : ''}</section>`;
  return fleet + `<div class="dgrid"><div>${cash}${moves}</div><div>${alerts}${team}</div></div>`;
}
// 30 days: bars = income (bookings that started), line = money collected
function chart(rows) {
  if (!rows?.length) return '';
  const W = 600, H = 150, pad = 18, bw = (W - pad * 2) / rows.length, max = Math.max(1, ...rows.map(r => Math.max(r.income, r.collected)));
  const y = v => H - pad - (v / max) * (H - pad * 2);
  const bars = rows.map((r, i) => `<rect x="${(pad + i * bw + bw * 0.18).toFixed(1)}" y="${y(r.income).toFixed(1)}" width="${(bw * 0.64).toFixed(1)}" height="${(H - pad - y(r.income)).toFixed(1)}" rx="2"><title>${r.d}: ${money(r.income)}</title></rect>`).join('');
  const line = rows.map((r, i) => `${i ? 'L' : 'M'}${(pad + i * bw + bw / 2).toFixed(1)} ${y(r.collected).toFixed(1)}`).join(' ');
  const tot = rows.reduce((s, r) => s + r.income, 0);
  return `<figure class="chart"><figcaption><span>${tr('آخر ٣٠ يوم', 'Last 30 days')}</span><span class="lg"><i class="b"></i>${tr('الإيراد', 'Income')} <i class="l"></i>${tr('المحصّل', 'Collected')}</span><b class="num">${moneyH(tot)}</b></figcaption>
    <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${tr('رسم الإيراد', 'Income chart')}"><line x1="${pad}" x2="${W - pad}" y1="${H - pad}" y2="${H - pad}" class="ax"/><g class="bars">${bars}</g><path d="${line}" class="ln"/></svg>
    <div class="xl num"><span>${fmtD(rows[0].d)}</span><span>${fmtD(rows[rows.length - 1].d)}</span></div></figure>`;
}

// ---------------- bookings: new and running only
function requestsView() {
  const s = S.summary || {}, list = S.bookings.filter(b => ['pending', 'confirmed', 'out'].includes(b.status));
  const tiles = `<div class="kpis">${kpi(tr('طلبات جديدة', 'New requests'), s.pending ?? 0, s.pending ? 'k-warn' : '')}${kpi(tr('حجوزات جارية', 'Running'), s.active ?? 0, 'k-out')}${can('finance') ? kpi(tr('دخل هذا الشهر', 'Income this month'), moneyH(s.month_income || 0)) : ''}${kpi(tr('العربات', 'Cars'), s.cars ?? 0)}</div>`;
  const add = can('bookings') ? `<div class="toolbar2"><button class="btn sm" data-act="walkin">${ic('plus', 15)} ${tr('حجز يدوي', 'Walk-in booking')}</button></div>` : '';
  return tiles + add + (list.length ? `<div class="list">${list.map(b => bookingCard(b, true)).join('')}</div>` : `<div class="empty"><h3>${tr('لا توجد حجوزات مفتوحة', 'No open bookings')}</h3><p>${tr('المكتمل والملغي تجده في سجل التشغيل.', 'Completed and cancelled ones are in the operations register.')}</p></div>`);
}

// ---------------- fleet grid
export const photoUrl = (c, pid) => `fleet.jpg`;
const thumb = c => c.photos?.length ? `<img src="${photoUrl(c, c.photos[0])}" alt="" loading="lazy">` : art(c);
const daysTo = d => d ? Math.round((Date.parse(d + 'T00:00:00Z') - Date.parse(new Date(Date.now() + 2 * 36e5).toISOString().slice(0, 10) + 'T00:00:00Z')) / 864e5) : null;
function fleetGrid() {
  const f = S.fleetFilter || 'active', cars = S.officeCars;
  const n = k => cars.filter(c => k === 'active' ? c.status !== 'retired' : c.status === k).length;
  const chips = `<div class="chips">${[['active', 'في الأسطول', 'In fleet'], ['available', 'متاحة', 'Available'], ['maintenance', 'صيانة', 'Maintenance'], ['hidden', 'موقوفة', 'Suspended'], ['retired', 'مفصولة', 'Removed']].map(([k, a, e]) => `<button class="chip" data-act="fleetf" data-v="${k}" aria-pressed="${f === k}">${tr(a, e)} <span class="num">${n(k)}</span></button>`).join('')}</div>`;
  const list = cars.filter(c => f === 'active' ? c.status !== 'retired' : c.status === f);
  const add = can('fleet') ? (S.carDraft ? addCarForm() : `<button class="btn sm" data-act="caradd" data-v="1">${ic('plus', 15)} ${tr('أضف عربية', 'Add a car')}</button>`) : '';
  return `<div class="toolbar2">${chips}${S.carDraft ? '' : add}</div>${S.carDraft ? add : ''}
  ${list.length ? `<div class="fgrid">${list.map(c => {
    const ins = daysTo(c.insurance.expiry), flags = [];
    if (ins !== null && ins < 0) flags.push(`<span class="flag bad">${tr('التأمين منتهي', 'Insurance expired')}</span>`);
    else if (ins !== null && ins <= 30) flags.push(`<span class="flag warn">${tr('التأمين ينتهي خلال', 'Insurance ends in')} <span class="num">${ins}</span> ${tr('يوم', 'd')}</span>`);
    if (c.offer) flags.push(`<span class="flag offer">${tr('عرض', 'Offer')} −<span class="num">${c.offer.pct}%</span></span>`);
    if (!c.photos?.length) flags.push(`<span class="flag">${tr('بدون صور', 'No photos')}</span>`);
    return `<button class="fcard ${c.status}" data-act="carpage" data-v="${c.id}"><div class="ph">${thumb(c)}${c.photos?.length > 1 ? `<span class="pc num">${ic('grid', 12)} ${c.photos.length}</span>` : ''}${pill(CST, c.status)}</div>
      <div class="fb"><b>${esc(L(c))} <span class="num">${c.year}</span></b><small>${c.plate ? `<span class="num" dir="ltr">${esc(c.plate)}</span> · ` : ''}${c.owner ? tr('مستثمر: ', 'Investor: ') + esc(c.owner.name) : tr('ملك المجد', 'Al Majd owned')}</small>
      <div class="pr num">${moneyH(c.price_day_sdg)} <small>/ ${tr('يوم', 'day')}</small></div>${flags.length ? `<div class="flags">${flags.join('')}</div>` : ''}</div></button>`;
  }).join('')}</div>` : `<div class="empty"><h3>${tr('لا توجد عربات هنا', 'No cars here')}</h3></div>`}`;
}
function addCarForm() {
  const d = S.carDraft;
  return `<section class="card"><header><h3>${tr('إضافة عربية', 'Add a car')}</h3></header>${errsBox(d.errs)}<form data-form="car" class="carform" novalidate>
   <div class="row">${field(tr('الموديل (عربي)', 'Model (Arabic)'), `<input name="model_ar" required>`, 1)}${field(tr('الموديل (إنجليزي)', 'Model (English)'), `<input name="model_en" dir="ltr">`)}${field(tr('السنة', 'Year'), `<input name="year" type="number" min="1990" required>`, 1)}${field(tr('اللوحة', 'Plate'), `<input name="plate" dir="ltr">`)}</div>
   <div class="row">${field(tr('النوع', 'Type'), `<select name="type">${Object.entries(TYPES).map(([k, v]) => opt(k, L(v))).join('')}</select>`, 1)}${field(tr('القير', 'Gearbox'), `<select name="gear">${Object.entries(GEAR).map(([k, v]) => opt(k, L(v))).join('')}</select>`, 1)}${field(tr('الوقود', 'Fuel'), `<select name="fuel">${Object.entries(FUEL).map(([k, v]) => opt(k, L(v))).join('')}</select>`, 1)}${field(tr('المقاعد', 'Seats'), `<input name="seats" type="number" value="5" min="2">`, 1)}</div>
   <div class="row">${field(tr('العملة', 'Currency'), curSel('currency', 'SDG'), 1)}${field(tr('سعر اليوم', 'Per day'), `<input name="price_day" type="number" min="1" required>`, 1)}${field(tr('سعر الأسبوع', 'Per week'), `<input name="price_week" type="number" min="1">`)}${field(tr('سعر الشهر', 'Per month'), `<input name="price_month" type="number" min="1">`)}</div>
   <div class="row">${field(tr('أجرة السائق/يوم', 'Driver/day'), `<input name="driver_fee" type="number" min="0">`)}${field(tr('العداد (كم)', 'Mileage (km)'), `<input name="km" type="number" min="0">`)}${field(tr('اللون', 'Colour'), `<input name="color" type="color" value="#f1f0ec">`)}</div>
   <p class="note">${tr('بعد الحفظ تفتح صفحة العربية لإضافة الصور والتأمين وGPS.', 'After saving, the car page opens to add photos, insurance and GPS.')}</p>
   <div class="actions"><button class="btn" type="submit" ${S.busy ? 'disabled' : ''}>${tr('حفظ العربية', 'Save car')}</button><button class="btn ghost" type="button" data-act="caradd" data-v="0">${tr('إلغاء', 'Cancel')}</button></div></form></section>`;
}

// ---------------- one car: every section in one page
const SECS = [['data', 'البيانات', 'Details', 'car'], ['photos', 'الصور', 'Photos', 'grid'], ['prices', 'الأسعار والعروض', 'Prices & offers', 'coin'], ['owner', 'الملكية', 'Ownership', 'key'],
  ['insurance', 'التأمين', 'Insurance', 'shield'], ['gps', 'GPS', 'GPS', 'globe'], ['status', 'الحالة', 'Status', 'gear'], ['record', 'السجل والدخل', 'History & income', 'clock']];
function carPage() {
  const j = S.carDetail, c = j?.car;
  if (!c || c.id !== S.carPage) return `<div class="empty"><div class="dots"><i></i><i></i><i></i></div></div>`;
  const sec = S.carSec || 'data';
  const head = `<div class="carhead"><button class="iconbtn" data-act="carback" aria-label="${tr('رجوع للأسطول', 'Back to fleet')}">${ic(LANG === 'ar' ? 'chevR' : 'chevL', 20)}</button>
    <div class="cimg">${thumb(c)}</div><div class="ct"><h2>${esc(L(c))} <span class="num">${c.year}</span></h2><div class="meta">${pill(CST, c.status)}${c.plate ? `<span class="num" dir="ltr">${esc(c.plate)}</span>` : ''}<span>${c.owner ? tr('مستثمر: ', 'Investor: ') + esc(c.owner.name) : tr('ملك المجد', 'Al Majd owned')}</span><span class="num">${moneyH(c.price_day_sdg)} / ${tr('يوم', 'day')}</span>${c.offer ? `<span class="flag offer">${tr('عرض', 'Offer')} −${c.offer.pct}%</span>` : ''}</div></div></div>`;
  const nav = `<nav class="secnav" aria-label="${tr('أقسام العربية', 'Car sections')}">${SECS.map(([k, a, e, i]) => `<button data-act="carsec" data-v="${k}" aria-pressed="${sec === k}">${ic(i, 15)} ${tr(a, e)}</button>`).join('')}</nav>`;
  return head + nav + `<section class="card carsec">${carSection(sec, c, j)}</section>`;
}
const ro = p => can(p) ? '' : 'disabled';
const saveBtn = p => can(p) ? `<div class="actions"><button class="btn" type="submit" ${S.busy ? 'disabled' : ''}>${tr('حفظ', 'Save')}</button></div>` : `<p class="note">${tr('ليست لديك صلاحية التعديل هنا.', 'You don’t have permission to edit this.')}</p>`;
function carSection(sec, c, j) {
  const v = x => esc(x ?? '');
  if (sec === 'data') return `<form data-form="carsec" data-sec="data" novalidate><fieldset ${ro('fleet')}>
    <div class="row">${field(tr('الموديل (عربي)', 'Model (Arabic)'), `<input name="model_ar" value="${v(c.model_ar)}" required>`, 1)}${field(tr('الموديل (إنجليزي)', 'Model (English)'), `<input name="model_en" value="${v(c.model_en)}" dir="ltr">`)}${field(tr('السنة', 'Year'), `<input name="year" type="number" value="${c.year}" required>`, 1)}${field(tr('اللوحة', 'Plate'), `<input name="plate" value="${v(c.plate)}" dir="ltr">`)}</div>
    <div class="row">${field(tr('النوع', 'Type'), `<select name="type">${Object.entries(TYPES).map(([k, x]) => opt(k, L(x), c.type)).join('')}</select>`, 1)}${field(tr('القير', 'Gearbox'), `<select name="gear">${Object.entries(GEAR).map(([k, x]) => opt(k, L(x), c.gear)).join('')}</select>`, 1)}${field(tr('الوقود', 'Fuel'), `<select name="fuel">${Object.entries(FUEL).map(([k, x]) => opt(k, L(x), c.fuel)).join('')}</select>`, 1)}${field(tr('المقاعد', 'Seats'), `<input name="seats" type="number" value="${c.seats}" min="2">`, 1)}</div>
    <div class="row">${field(tr('العداد (كم)', 'Mileage (km)'), `<input name="km" type="number" value="${c.km ?? ''}" min="0">`)}${field(tr('اللون', 'Colour'), `<input name="color" type="color" value="${v(c.color)}">`)}</div>
    ${field(tr('ملاحظات داخلية', 'Internal notes'), `<textarea name="notes" rows="2" maxlength="500">${v(c.notes)}</textarea>`, 0, '', tr('لا تظهر للعملاء', 'Not shown to customers'))}</fieldset>${saveBtn('fleet')}</form>`;
  if (sec === 'photos') {
    const ph = c.photos || [];
    return `<p class="note">${tr('حتى ٦ صور. الأولى هي الصورة الرئيسية التي يراها العميل في البطاقة، والباقي في المعرض. الصور تُضغط تلقائياً قبل الرفع.', 'Up to 6 photos. The first is the main photo customers see on the card; the rest are in the gallery. Photos are compressed before upload.')}</p>
    <div class="phgrid">${ph.map((pid, i) => `<figure class="${i ? '' : 'main'}"><img src="${photoUrl(c, pid)}" alt="" loading="lazy">${i ? '' : `<span class="mainb">${tr('الرئيسية', 'Main')}</span>`}
      ${can('fleet') ? `<figcaption>${i ? `<button class="btn sm ghost" data-act="phmain" data-v="${pid}">${tr('اجعلها رئيسية', 'Make main')}</button>` : ''}<span class="mv">${i ? `<button class="iconbtn sm" data-act="phmove" data-v="${pid}" data-dir="-1" aria-label="${tr('للأمام', 'Earlier')}">${ic(LANG === 'ar' ? 'chevR' : 'chevL', 15)}</button>` : ''}${i < ph.length - 1 ? `<button class="iconbtn sm" data-act="phmove" data-v="${pid}" data-dir="1" aria-label="${tr('للخلف', 'Later')}">${ic(LANG === 'ar' ? 'chevL' : 'chevR', 15)}</button>` : ''}</span><button class="btn sm ghost danger" data-act="phdel" data-v="${pid}">${tr('حذف', 'Delete')}</button></figcaption>` : ''}</figure>`).join('')}
    ${can('fleet') && ph.length < 6 ? `<label class="phadd">${S.phBusy ? `<div class="dots"><i></i><i></i><i></i></div><span>${tr('جاري الرفع…', 'Uploading…')}</span>` : `<span class="plus">+</span><span>${tr('أضف صور', 'Add photos')}</span><small class="num">${ph.length}/6</small>`}<input type="file" accept="image/*" multiple data-carphoto hidden></label>` : ''}</div>
    ${!ph.length ? `<p class="note">${tr('بدون صور يرى العميل رسمة العربية بلونها.', 'Without photos customers see a drawing of the car in its colour.')}</p>` : ''}`;
  }
  if (sec === 'prices') {
    const k = c.currency;
    return `<form data-form="carsec" data-sec="prices" novalidate><fieldset ${ro('pricing')}>
    <h4>${tr('الأسعار', 'Prices')} <small>${c.currency !== 'SDG' ? tr('العميل يرى السعر بالجنيه حسب سعر الصرف', 'Customers see pounds at the exchange rate') : ''}</small></h4>
    <div class="row">${field(tr('العملة', 'Currency'), curSel('currency', k), 1)}${field(tr('سعر اليوم', 'Per day'), `<input name="price_day" type="number" min="1" step="any" value="${c.price_day}" required>`, 1, '', c.currency !== 'SDG' ? '≈ ' + money(c.price_day_sdg) : '')}${field(tr('سعر الأسبوع', 'Per week'), `<input name="price_week" type="number" min="1" step="any" value="${c.price_week ?? ''}">`, 0, '', tr('فارغ = ٧ × اليوم', 'Empty = 7 × day'))}${field(tr('سعر الشهر', 'Per month'), `<input name="price_month" type="number" min="1" step="any" value="${c.price_month ?? ''}">`, 0, '', tr('فارغ = ٣٠ × اليوم', 'Empty = 30 × day'))}</div>
    <div class="row">${field(tr('السائق / يوم', 'Driver / day'), `<input name="driver_fee" type="number" min="0" step="any" value="${c.driver_fee}">`)}${field(tr('التوصيل داخل المدينة', 'Delivery in town'), `<input name="delivery_fee" type="number" min="0" step="any" value="${c.delivery_fee}">`)}${field(tr('التسليم في المطار', 'Airport hand-over'), `<input name="airport_fee" type="number" min="0" step="any" value="${c.airport_fee}">`)}</div>
    <h4>${tr('عرض / خصم', 'Offer / discount')} ${c.offer ? `<span class="flag offer">${tr('ساري الآن', 'Live now')}</span>` : ''}</h4>
    <div class="row">${field(tr('الخصم ٪', 'Discount %'), `<input name="offer_pct" type="number" min="1" max="89" step="1" value="${c.offer_pct ?? ''}" dir="ltr">`, 0, '', tr('فارغ = بدون عرض', 'Empty = no offer'))}${field(tr('اسم العرض', 'Offer name'), `<input name="offer_label" maxlength="60" value="${v(c.offer_label)}" placeholder="${tr('مثال: عرض العيد', 'e.g. Eid offer')}">`)}${field(tr('من', 'From'), `<input name="offer_from" type="date" value="${v(c.offer_from)}">`)}${field(tr('إلى', 'To'), `<input name="offer_to" type="date" value="${v(c.offer_to)}">`)}</div>
    <p class="note">${tr('الخصم على الإيجار فقط ويُطبّق على الحجوزات التي يبدأ استلامها داخل فترة العرض، ويظهر للعميل على بطاقة العربية.', 'The discount is on rent only, for trips starting within the offer dates, and is shown on the car card.')}</p></fieldset>${saveBtn('pricing')}</form>`;
  }
  if (sec === 'owner') {
    if (!c.owner) return `<div class="kvl"><div><span>${tr('المالك', 'Owner')}</span><b>${tr('المجد لتأجير السيارات', 'Al Majd Car Rental')}</b></div></div><p class="note">${tr('عربية ملك الشركة: كل الإيجار للمجد.', 'Company car: all rent goes to Al Majd.')}</p>`;
    const inv = S.investments.find(i => i.id === c.investment_id), def = S.admin.defaultPct || 80;
    return `<div class="kvl"><div><span>${tr('المستثمر', 'Investor')}</span><b>${esc(c.owner.name)}</b></div><div><span>${tr('الجوال', 'Phone')}</span><b class="num" dir="ltr"><a href="tel:${v(c.owner.phone)}">${v(c.owner.phone)}</a></b></div><div><span>${tr('العقد', 'Contract')}</span><b class="num">${v(c.owner.contract_ref || '—')}</b></div><div><span>${tr('طريقة الربح', 'Earning model')}</span><b>${c.owner.model === 'fixed' ? tr('مبلغ شهري ثابت', 'Fixed monthly') : tr('نسبة من الإيجار', 'Share of rent')}</b></div></div>
    ${inv ? `<div class="actions"><button class="btn sm ghost" data-act="contract" data-v="${inv.id}">${ic('doc', 15)} ${tr('عرض العقد', 'View contract')}</button>${can('investments') ? `<button class="btn sm ghost" data-act="payout" data-v="${inv.id}">${ic('coin', 15)} ${tr('دفعة للمستثمر', 'Investor payout')}</button>` : ''}</div>` : ''}
    ${c.owner.model !== 'fixed' ? `<form data-form="carsec" data-sec="owner" novalidate><h4>${tr('نسبة التشغيل لهذه العربية', 'Operating split for this car')}</h4><fieldset ${ro('split')}>
      <div class="row">${field(tr('نسبة المستثمر ٪', 'Investor %'), `<input name="owner_pct" type="number" min="0" max="100" step="0.1" value="${c.owner_pct ?? ''}" placeholder="${def}" dir="ltr" data-splitlive>`, 0, '', tr('فارغ = نسبة المستثمر العامة أو الخاصة به', 'Empty = the investor’s general or agreed split'))}<div class="field"><label>${tr('التقسيم', 'Split')}</label><div class="splitshow num" data-splitshow>${tr('المجد', 'Al Majd')} <b>${Math.round((100 - (c.owner_pct ?? def)) * 10) / 10}%</b> / ${tr('المستثمر', 'Investor')} <b>${c.owner_pct ?? def}%</b></div></div></div>
      <p class="note">${tr('يُطبّق على الحجوزات الجديدة فقط. السائق والتوصيل للمجد دائماً.', 'Applies to new bookings only. Driver and delivery always go to Al Majd.')}</p></fieldset>${saveBtn('split')}</form>` : ''}`;
  }
  if (sec === 'insurance') {
    const left = daysTo(c.insurance.expiry), i = c.insurance;
    const st = left === null ? '' : left < 0 ? `<div class="note warn">${tr('التأمين منتهي منذ ', 'Insurance expired on ')}<b class="num">${fmtD(i.expiry)}</b></div>` : left <= 30 ? `<div class="note warn">${tr('التأمين ينتهي بعد ', 'Insurance ends in ')}<b class="num">${left}</b> ${dayWord(left)}</div>` : `<div class="note good">${tr('التأمين ساري حتى ', 'Insured until ')}<b class="num">${fmtD(i.expiry)}</b></div>`;
    return `${st}<form data-form="carsec" data-sec="insurance" novalidate><fieldset ${ro('fleet')}>
    <div class="row">${field(tr('شركة التأمين', 'Insurer'), `<input name="insurance_company" value="${v(i.company)}">`)}${field(tr('نوع التأمين', 'Cover'), `<select name="insurance_type">${opt('', '—', i.type)}${opt('comprehensive', tr('شامل', 'Comprehensive'), i.type)}${opt('third_party', tr('ضد الغير', 'Third party'), i.type)}</select>`)}${field(tr('رقم الوثيقة', 'Policy no.'), `<input name="insurance_policy" value="${v(i.policy)}" dir="ltr">`)}${field(tr('تاريخ الانتهاء', 'Expiry'), `<input name="insurance_expiry" type="date" value="${v(i.expiry)}">`, 0, '', tr('تنبيه في اللوحة قبل ٣٠ يوماً', 'Dashboard alert 30 days before'))}</div>
    <div class="field"><label>${tr('صورة الوثيقة', 'Policy image')}</label><div class="actions">${i.doc ? `<a class="doc" href="/api/documents/${i.doc}" target="_blank" rel="noopener">${ic('doc', 15)} ${tr('عرض الوثيقة', 'View policy')}</a>` : `<span class="note">${tr('لم تُرفق', 'Not attached')}</span>`}${can('fleet') ? `<label class="btn sm ghost">${i.doc ? tr('تغيير', 'Replace') : tr('إرفاق صورة أو PDF', 'Attach image or PDF')}<input type="file" accept="image/*,application/pdf" data-insdoc hidden></label>` : ''}</div></div></fieldset>${saveBtn('fleet')}</form>`;
  }
  if (sec === 'gps') {
    const g = c.gps;
    return `<form data-form="carsec" data-sec="gps" novalidate><fieldset ${ro('fleet')}>
    <div class="row">${field(tr('مزود الخدمة / الجهاز', 'Provider / device'), `<input name="gps_provider" value="${v(g.provider)}">`)}${field(tr('الرقم التسلسلي', 'Serial no.'), `<input name="gps_serial" value="${v(g.serial)}" dir="ltr">`)}${field(tr('رقم الشريحة', 'SIM no.'), `<input name="gps_sim" type="tel" value="${v(g.sim)}">`)}${field(tr('تاريخ التركيب', 'Installed on'), `<input name="gps_installed" type="date" value="${v(g.installed)}">`)}</div>
    ${field(tr('رابط التتبع', 'Tracking link'), `<input name="gps_link" type="url" value="${v(g.link)}" dir="ltr" placeholder="https://">`)}
    ${g.link ? `<p><a class="btn sm ghost" href="${v(g.link)}" target="_blank" rel="noopener">${ic('globe', 15)} ${tr('فتح التتبع', 'Open tracking')}</a></p>` : ''}</fieldset>${saveBtn('fleet')}</form>`;
  }
  if (sec === 'status') {
    if (c.status === 'retired') return `<div class="note warn">${tr('العربية مفصولة من الأسطول منذ ', 'Removed from the fleet on ')}<b class="num">${fmtD(c.retired_on)}</b> · ${esc(c.retired_reason || '')}</div><p class="note">${tr('لا تظهر للعملاء ولا في الحجز اليدوي، وسجلها محفوظ.', 'Hidden from customers and walk-ins; its history is kept.')}</p>${can('retire') ? `<button class="btn" data-act="carstatus" data-v="available">${tr('إرجاعها للأسطول', 'Return to the fleet')}</button>` : ''}`;
    const opts = [['available', 'متاحة للعملاء', 'Available to customers', 'تظهر في التطبيق ويمكن حجزها.', 'Shown in the app and bookable.'], ['maintenance', 'في الصيانة', 'In maintenance', 'مخفية مؤقتاً حتى ترجع من الصيانة.', 'Hidden until it is back from maintenance.'], ['hidden', 'موقوفة', 'Suspended', 'مخفية عن العملاء لأي سبب آخر.', 'Hidden from customers for any other reason.']];
    return `<div class="stopts">${opts.map(([k, a, e, da, de]) => `<button class="stopt ${c.status === k ? 'on' : ''}" data-act="carstatus" data-v="${k}" ${can('fleet') ? '' : 'disabled'}><b>${tr(a, e)}</b><small>${tr(da, de)}</small></button>`).join('')}</div>
    ${can('retire') ? `<div class="danger-zone"><div><b>${tr('فصل العربية من الأسطول', 'Remove the car from the fleet')}</b><small>${tr('عند البيع أو انتهاء عقد المستثمر أو حادث. تختفي من كل القوائم ويبقى سجلها.', 'When sold, an investor contract ends, or after an accident. It disappears from every list; its history is kept.')}</small></div><button class="btn sm danger" data-act="carretire">${tr('فصل العربية', 'Remove car')}</button></div>` : ''}`;
  }
  // record: bookings, expenses and money on this car
  const t = j.totals, money_ = can('finance');
  const tiles = `<div class="kpis">${kpi(tr('حجوزات', 'Trips'), t.trips)}${kpi(tr('أيام إيجار', 'Rental days'), t.days)}${money_ ? kpi(tr('الدخل', 'Income'), moneyH(t.income)) + kpi(tr('نصيب المستثمر', 'Investor share'), moneyH(t.owner_cut)) + kpi(tr('المصروفات', 'Expenses'), moneyH(t.expenses), t.expenses ? 'k-warn' : '') + kpi(tr('صافي المجد', 'Al Majd net'), moneyH(t.net), 'k-strong') : ''}</div>`;
  const bk = j.bookings.length ? `<div class="tablewrap"><table><thead><tr><th>${tr('الحجز', 'Booking')}</th><th>${tr('العميل', 'Customer')}</th><th>${tr('الفترة', 'Period')}</th>${money_ ? `<th>${tr('الإجمالي', 'Total')}</th><th>${tr('المدفوع', 'Paid')}</th>` : ''}<th>${tr('الحالة', 'Status')}</th></tr></thead><tbody>${j.bookings.map(b => `<tr><td class="num">${b.ref}</td><td>${esc(b.customer)}</td><td class="num">${fmtD(b.start_date)} · ${b.days} ${dayWord(b.days)}</td>${money_ ? `<td class="num">${moneyH(b.total)}</td><td class="num">${moneyH(b.paid)}</td>` : ''}<td>${pill(BST, b.status)}</td></tr>`).join('')}</tbody></table></div>` : `<p class="note">${tr('لا توجد حجوزات على هذه العربية بعد.', 'No bookings on this car yet.')}</p>`;
  const ex = j.expenses.length ? `<div class="tablewrap"><table><thead><tr><th>${tr('التاريخ', 'Date')}</th><th>${tr('البند', 'Item')}</th>${money_ ? `<th>${tr('المبلغ', 'Amount')}</th>` : ''}<th>${tr('على حساب', 'Charged to')}</th><th>${tr('بواسطة', 'By')}</th><th>${tr('ملاحظات', 'Notes')}</th></tr></thead><tbody>${j.expenses.map(e => `<tr><td class="num">${fmtD(e.spent_on)}</td><td>${L(EXPI[e.item])}</td>${money_ ? `<td class="num">${moneyH(e.amount)}</td>` : ''}<td>${e.on_owner ? tr('المستثمر', 'Investor') : tr('المجد', 'Al Majd')}</td><td>${esc(e.by || '')}</td><td>${esc(e.note || '')}</td></tr>`).join('')}</tbody></table></div>` : `<p class="note">${tr('لا توجد مصروفات أو صيانة مسجلة.', 'No expenses or maintenance recorded.')}</p>`;
  return tiles + `<h4>${tr('الحجوزات', 'Bookings')}</h4>${bk}<div class="h4row"><h4>${tr('المصروفات والصيانة', 'Expenses & maintenance')}</h4>${can('expenses') ? `<button class="btn sm ghost" data-act="expense" data-v="${c.id}">${ic('plus', 14)} ${tr('مصروف', 'Expense')}</button>` : ''}</div>${ex}`;
}

// ---------------- investor cars
function investorsView() {
  const inv = S.investments, mode = S.user.role === 'admin' ? 'admin' : 'office';
  const order = { review: 0, with_office: 1, offer: 2, declined: 3, active: 4, rejected: 5, closed: 6 };
  return inv.length ? `<div class="list">${[...inv].sort((a, b) => (order[a.status] ?? 9) - (order[b.status] ?? 9)).map(i => invCard(i, mode)).join('')}</div>` : `<div class="empty"><h3>${tr('لا توجد عربات مستثمرين بعد', 'No investor cars yet')}</h3><p>${tr('أصحاب العربات يسجّلون من التطبيق ويرفعون مستنداتهم.', 'Car owners sign up in the app and upload their papers.')}</p></div>`;
}

// ---------------- team and permissions
function teamView() {
  const sub = S.teamTab || 'staff', admin = S.user.role === 'admin';
  const tabsH = `<div class="seg wide">${[['staff', 'الفريق', 'Team'], ...(admin ? [['log', 'سجل العمليات', 'Audit log'], ['users', 'حسابات العملاء والمستثمرين', 'Customer & investor accounts']] : [])].map(([k, a, e]) => `<button data-act="teamtab" data-v="${k}" aria-pressed="${sub === k}">${tr(a, e)}</button>`).join('')}</div>`;
  if (sub === 'log') return tabsH + `<div class="tablewrap"><table><thead><tr><th>${tr('الوقت', 'Time')}</th><th>${tr('المنفّذ', 'By')}</th><th>${tr('العملية', 'Action')}</th><th>${tr('العنصر', 'Item')}</th></tr></thead><tbody>${S.admin.audit.map(a => `<tr><td class="num">${fmtT(a.at)}</td><td>${esc(a.actor_name || '')} <small>${L(ROLEN[a.actor_role] || [a.actor_role, a.actor_role])}</small></td><td>${ACTN[a.action] ? L(ACTN[a.action]) : `<code>${esc(a.action)}</code>`}</td><td class="num">${esc(a.entity_ref && a.entity_ref.length > 20 ? a.entity_ref.slice(0, 8) + '…' : a.entity_ref || '')}</td></tr>`).join('')}</tbody></table></div>`;
  if (sub === 'users') return tabsH + `<div class="tablewrap"><table><thead><tr><th>${tr('الاسم', 'Name')}</th><th>${tr('الهاتف', 'Phone')}</th><th>${tr('النوع', 'Type')}</th><th>${tr('منذ', 'Since')}</th><th>${tr('الحساب', 'Account')}</th></tr></thead><tbody>${S.admin.users.filter(u => ['customer', 'owner'].includes(u.role)).map(u => `<tr><td>${esc(u.name)}</td><td class="num" dir="ltr">${esc(u.phone)}</td><td>${u.role === 'owner' ? tr('مستثمر', 'Investor') : tr('عميل', 'Customer')}</td><td class="num">${fmtD(u.created_at)}</td><td><label class="switch"><input type="checkbox" data-uact="${u.id}" ${u.active ? 'checked' : ''}></label></td></tr>`).join('')}</tbody></table></div>`;
  const list = S.team?.staff || [];
  return tabsH + `<div class="toolbar2"><p class="note">${tr('كل شخص يدخل بجواله وكلمة مروره. الإيقاف يُخرجه من كل أجهزته فوراً.', 'Everyone signs in with their phone and password. Suspending signs them out of every device at once.')}</p><button class="btn sm" data-act="staffadd">${ic('plus', 15)} ${tr('أضف شخص', 'Add a person')}</button></div>
  <div class="staffgrid">${list.map(m => `<article class="scard ${m.active ? '' : 'off'}"><header><span class="av k-${m.kind}">${esc((m.name || '?').trim()[0])}</span><div><b>${esc(m.name)}${m.me ? ` <small>(${tr('أنت', 'you')})</small>` : ''}</b><small class="num" dir="ltr">${esc(m.phone)}</small></div><span class="kind k-${m.kind}">${L(KIND[m.kind])}</span></header>
    <div class="perms">${m.kind === 'owner' ? `<span class="pm all">${tr('كل الصلاحيات', 'Full access')}</span>` : m.permissions.map(p => `<span class="pm">${L(PERMN[p]).split(':')[0]}</span>`).join('') || `<span class="pm none">${tr('بدون صلاحيات', 'No permissions')}</span>`}</div>
    <footer><small>${m.last_action ? tr('آخر نشاط ', 'Last active ') + `<span class="num">${fmtT(m.last_action)}</span>` : tr('لا نشاط بعد', 'No activity yet')} · <span class="num">${m.actions_7d}</span> ${tr('إجراء خلال ٧ أيام', 'actions in 7 days')}</small>
    <div class="actions"><button class="btn sm ghost" data-act="staffact" data-v="${m.id}">${tr('النشاط', 'Activity')}</button>${m.kind === 'owner' || m.me ? '' : `<button class="btn sm ghost" data-act="staffedit" data-v="${m.id}">${tr('تعديل', 'Edit')}</button><button class="btn sm ${m.active ? 'ghost danger' : ''}" data-act="staffon" data-v="${m.id}" data-on="${m.active ? 0 : 1}">${m.active ? tr('إيقاف', 'Suspend') : tr('تفعيل', 'Enable')}</button>`}</div></footer></article>`).join('')}</div>`;
}
// Form body for adding or editing a team member
export function staffForm(m) {
  const kinds = S.user.is_super ? ['admin', 'supervisor', 'employee'] : ['supervisor', 'employee'];
  const kind = m?.kind && m.kind !== 'owner' ? m.kind : 'employee';
  const have = new Set(m ? m.permissions : (S.team?.defaults?.[kind] || []));
  const grantable = (S.team?.perms || []).filter(p => can(p) && (p !== 'staff' || S.user.is_super));
  return `<div class="row">${field(tr('الاسم', 'Name'), `<input name="name" value="${esc(m?.name || '')}" required>`, 1)}${m ? '' : field(tr('الجوال', 'Phone'), `<input name="phone" type="tel" dir="ltr" placeholder="09xxxxxxxx" required>`, 1)}</div>
  <div class="row">${field(tr('الدور', 'Role'), `<select name="kind" data-staffkind>${kinds.map(k => opt(k, L(KIND[k]), kind)).join('')}</select>`, 1, '', tr('اختيار الدور يضع صلاحياته المقترحة، وتقدر تعدّلها.', 'Choosing a role sets its suggested permissions; you can adjust them.'))}${field(m ? tr('كلمة مرور جديدة (اختياري)', 'New password (optional)') : tr('كلمة مرور أولية', 'Initial password'), `<input name="password" type="text" dir="ltr" autocomplete="off" ${m ? '' : 'required'}>`, !m, '', tr('٨ خانات على الأقل وفيها رقم وحرف', '8+ characters with a letter and a digit'))}</div>
  <fieldset class="fgroup"><legend>${tr('الصلاحيات', 'Permissions')}</legend><div class="permlist">${grantable.map(p => `<label class="check"><input type="checkbox" name="perm_${p}" ${have.has(p) ? 'checked' : ''}><span>${L(PERMN[p])}</span></label>`).join('')}</div></fieldset>`;
}

// ---------------- exchange rates
function fxView() {
  return `<section class="card"><header><h3>${tr('سعر الصرف مقابل الجنيه السوداني', 'Exchange rates to the Sudanese pound')}</h3></header>
   <p class="note">${tr('العميل يشوف ويدفع كل الأسعار بالجنيه. أسعار العربات تُكتب بالجنيه أو الدولار أو الريال، والتحويل يتم بالسعر هنا. الحجوزات السابقة تحتفظ بمبلغها وقت الحجز.', 'Customers see and pay everything in pounds. Car prices may be in pounds, dollars or riyals, converted at the rates here. Existing bookings keep their amount.')}</p>
   <form data-form="fx" novalidate><div class="row">${field(tr('١ دولار أمريكي =', '1 US dollar ='), `<input name="USD" type="number" min="1" step="any" value="${S.rates.USD || ''}" dir="ltr">`, 1)}${field(tr('١ ريال سعودي =', '1 Saudi riyal ='), `<input name="SAR" type="number" min="0.1" step="any" value="${S.rates.SAR || ''}" dir="ltr">`, 1)}</div>
   <p class="note num">${tr('آخر تحديث: ', 'Last updated: ')}${S.ratesAt ? fmtT(S.ratesAt) : '—'}</p>
   <button class="btn" type="submit" ${S.busy ? 'disabled' : ''}>${tr('حفظ سعر الصرف', 'Save rates')}</button></form></section>`;
}
