// Office screens: bookings to handle, fleet, owner requests, history.
import { settingsView } from './js-views-settings.js';
import { L, esc, tr } from './js-core-i18n.js';
import { CUR, money, moneyH } from './js-core-format.js';
import { FUEL, GEAR, TYPES } from './js-core-labels.js';
import { S } from './js-core-state.js';
import { art, city, curSel, errsBox, field, ic, opt, pageHead, staffShell } from './js-ui-components.js';
import { bookingCard } from './js-views-customer.js';
import { invCard } from './js-views-owner.js';
import { opsView } from './js-views-operations.js';

const PAGES = {
  settings: ['الإعدادات', 'Settings', 'حساب المكتب واللغة وكلمة المرور.', 'Office account, language and password.'],
  requests: ['الحجوزات', 'Bookings', 'طلبات العملاء الجديدة والحجوزات الجارية: قبول، تسليم، دخول العربية، الدفعات.', 'New requests and running bookings: accept, hand over, car back, payments.'],
  fleet: ['الأسطول', 'Fleet', 'عربات المكتب وعربات الملاك، الأسعار والعرض للعملاء.', 'Office and owner cars, prices and listing.'],
  owners: ['طلبات المُلاك', 'Owner requests', 'عربات حوّلتها الإدارة لمكتبك: أرسل عرض السعر أو اعتذر.', 'Cars admin sent to your office: send a price offer or decline.'],
  ops: ['سجل التشغيل', 'Operations register', 'كل حجوزات مكتبك بالأسماء والتواريخ والمبالغ والنسب، مع الحجز اليدوي والمصروفات.', 'All your bookings with names, dates, amounts and split, plus walk-ins and expenses.'],
  history: ['السجل', 'History', 'الحجوزات المكتملة والملغية.', 'Completed and cancelled bookings.'],
};
export function officeView() {
  const s = S.summary || {}, t = S.tab || 'requests', [ta, te, da, de] = PAGES[t] || PAGES.requests;
  const list = [['requests', 'الحجوزات', 'Bookings', s.pending], ['fleet', 'الأسطول', 'Fleet'], ['owners', 'طلبات المُلاك', 'Owner requests', s.invest_requests], ['ops', 'سجل التشغيل', 'Operations'], ['history', 'السجل', 'History'], ['settings', 'الإعدادات', 'Settings']];
  const icons = { settings: 'gear', requests: 'inbox', fleet: 'car', owners: 'users', ops: 'list', history: 'clock' };
  const office = `<div class="ofname"><b>${esc(L(S.user.office))}</b><small>${L(city(S.user.office.city).name)}</small></div>`;
  return staffShell(list.map(x => [...x.slice(0, 3), x[3], icons[x[0]]]), t, office + pageHead(tr(ta, te), tr(da, de)) + officeInner(t));
}
function officeInner(t) {
  if (t === 'settings') return settingsView();
  const s = S.summary || {};
  const reqs = S.bookings.filter(b => ['pending', 'confirmed', 'out'].includes(b.status));
  const head = `<div class="tiles"><div class="tile ${s.pending ? 'hot' : ''}"><small>${tr('طلبات جديدة', 'New requests')}</small><b class="num">${s.pending ?? 0}</b></div><div class="tile"><small>${tr('حجوزات نشطة', 'Active bookings')}</small><b class="num">${s.active ?? 0}</b></div><div class="tile"><small>${tr('دخل هذا الشهر', 'Income this month')}</small><b class="num">${moneyH(s.month_income || 0)}</b></div><div class="tile"><small>${tr('عربات الأسطول', 'Fleet')}</small><b class="num">${s.cars ?? 0}</b></div></div>`;
  if (t === 'ops') return opsView();
  if (t === 'fleet') return fleetView();
  if (t === 'owners') return (S.investments.length ? `<div class="list">${S.investments.map(i => invCard(i, 'office')).join('')}</div>` : `<div class="empty"><h3>${tr('لا توجد طلبات من مُلاك', 'No owner requests')}</h3><p>${tr('الإدارة بتحوّل ليك العربات بعد توثيق مستنداتها.', 'Admin sends you cars after checking their papers.')}</p></div>`);
  const list = t === 'history' ? S.bookings.filter(b => !reqs.includes(b)) : reqs;
  return (t === 'requests' ? head : '') + (list.length ? `<div class="list">${list.map(b => bookingCard(b, true)).join('')}</div>` : `<div class="empty"><h3>${t === 'history' ? tr('السجل فاضي', 'Nothing here yet') : tr('لا توجد حجوزات مفتوحة', 'No open bookings')}</h3></div>`);
}
export function fleetView() {
  const d = S.carDraft;
  const form = d ? `<div class="panel"><h3>${tr('إضافة عربية', 'Add a car')}</h3>${errsBox(d.errs)}<form data-form="car" class="carform" novalidate>
   <div class="row">${field(tr('الموديل (عربي)', 'Model (Arabic)'), `<input name="model_ar" required>`, 1)}${field(tr('الموديل (إنجليزي)', 'Model (English)'), `<input name="model_en" dir="ltr">`)}${field(tr('السنة', 'Year'), `<input name="year" type="number" min="1990" required>`, 1)}</div>
   <div class="row">${field(tr('النوع', 'Type'), `<select name="type">${Object.entries(TYPES).map(([k, v]) => opt(k, L(v))).join('')}</select>`, 1)}${field(tr('القير', 'Gearbox'), `<select name="gear">${Object.entries(GEAR).map(([k, v]) => opt(k, L(v))).join('')}</select>`, 1)}${field(tr('الوقود', 'Fuel'), `<select name="fuel">${Object.entries(FUEL).map(([k, v]) => opt(k, L(v))).join('')}</select>`, 1)}${field(tr('المقاعد', 'Seats'), `<input name="seats" type="number" value="5" min="2">`, 1)}</div>
   <div class="row">${field(tr('العملة', 'Currency'), curSel('currency', 'SDG'), 1)}${field(tr('سعر اليوم', 'Per day'), `<input name="price_day" type="number" min="1" required>`, 1)}${field(tr('سعر الأسبوع', 'Per week'), `<input name="price_week" type="number" min="1">`)}${field(tr('سعر الشهر', 'Per month'), `<input name="price_month" type="number" min="1">`)}${field(tr('أجرة السائق/يوم', 'Driver/day'), `<input name="driver_fee" type="number" min="0">`)}</div>
   <div class="row">${field(tr('العداد (كم)', 'Mileage (km)'), `<input name="km" type="number" min="0">`)}${field(tr('اللون', 'Colour'), `<input name="color" type="color" value="#f1f0ec">`)}</div>
   <div class="actions"><button class="btn" type="submit" ${S.busy ? 'disabled' : ''}>${tr('حفظ العربية', 'Save car')}</button><button class="btn ghost" type="button" data-act="caradd" data-v="0">${tr('إلغاء', 'Cancel')}</button></div></form></div>`
    : `<button class="btn" data-act="caradd" data-v="1" style="margin:4px 0 12px">${ic('plus', 16)} ${tr('أضف عربية', 'Add a car')}</button>`;
  return form + `<div class="fleet">${S.officeCars.map(c => `<div class="fl"><div class="thumb">${art(c)}</div><div style="min-width:0"><b>${esc(L(c))} ${c.year}</b>${c.investment_ref ? `<span class="tagi">${tr('عربية مستثمر', 'Owner car')} · ${c.investment_ref}</span>` : ''}
   <div class="meta"><span>${L(TYPES[c.type])}</span><span>${L(GEAR[c.gear])}</span><span class="num">${c.seats} ${tr('مقاعد', 'seats')}</span></div>
   <div class="meta num">${S.editPrice === c.id ? `<span class="pedit"><input type="number" min="1" value="${c.price_day}" data-price="${c.id}" style="width:110px"> <select data-pcur="${c.id}">${Object.keys(CUR).map(k => opt(k, L(CUR[k]), c.currency)).join('')}</select> <button class="btn sm" data-act="pricesave" data-v="${c.id}">${tr('حفظ', 'Save')}</button></span>` : `<span>${tr('يوم', 'Day')} <b>${money(c.price_day, c.currency)}</b>${c.currency !== 'SDG' ? ` <small>≈ ${money(c.price_day_sdg)}</small>` : ''} <button class="btn ghost sm" data-act="priceedit" data-v="${c.id}">${tr('تعديل', 'Edit')}</button></span>`}${c.price_week ? `<span>${tr('أسبوع', 'Week')} <b>${money(c.price_week, c.currency)}</b></span>` : ''}</div></div>
   <label class="switch tog"><input type="checkbox" data-avail="${c.id}" ${c.status === 'available' ? 'checked' : ''}> ${c.status === 'available' ? tr('معروضة', 'Listed') : c.status === 'maintenance' ? tr('صيانة', 'Maintenance') : tr('مخفية', 'Hidden')}</label></div>`).join('')}</div>`;
}
