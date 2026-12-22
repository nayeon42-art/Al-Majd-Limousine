// Admin screens: investment review, exchange rates, offices, bookings, users, audit log.
import { settingsView } from './js-views-settings.js';
import { L, esc, tr } from './js-core-i18n.js';
import { fmtD, fmtT, moneyH } from './js-core-format.js';
import { ACTN, ROLEN } from './js-core-labels.js';
import { S } from './js-core-state.js';
import { CITIES } from './js-ui-visuals.js';
import { city, errsBox, field, ic, opt, pageHead, staffShell } from './js-ui-components.js';
import { invCard } from './js-views-owner.js';
import { opsView } from './js-views-operations.js';
import { accountsView } from './js-views-accounts.js';

const PAGES = {
  settings: ['الإعدادات', 'Settings', 'حسابك واللغة وكلمة المرور، وإعدادات المنصة.', 'Your account, language and password, and platform settings.'],
  ops: ['سجل التشغيل', 'Operations register', 'كل الحجوزات بالعميل والمالك والتواريخ والمبالغ ونسبة المكتب والمالك، مثل ملف الإكسل.', 'Every booking with customer, owner, dates, amounts and the office/owner split, like the Excel sheet.'],
  accounts: ['النسب وحسابات الملاك', 'Split & owner accounts', 'نسبة التشغيل العامة، والنسب الخاصة المتفق عليها، ورصيد كل مالك.', 'The default split, agreed splits, and each owner’s balance.'],
  invest: ['طلبات الاستثمار', 'Investment requests', 'راجع مستندات المالك ثم حوّل العربية لمكتب مناسب.', 'Check the owner’s papers, then send the car to a suitable office.'],
  fx: ['سعر الصرف', 'Exchange rates', 'تحويل أسعار الدولار والريال إلى الجنيه السوداني.', 'Converting dollar and riyal prices to Sudanese pounds.'],
  offices: ['المكاتب', 'Offices', 'المكاتب المشتركة وحساباتها وتفعيلها.', 'Member offices, their sign-in and status.'],
  users: ['المستخدمون', 'Users', 'كل الحسابات، مع إمكانية الإيقاف.', 'All accounts; you can switch any off.'],
  audit: ['سجل العمليات', 'Audit log', 'كل عملية في النظام: من، ومتى، وعلى ماذا.', 'Every action in the system: who, when, and on what.'],
};
export function adminView() {
  const o = S.admin.overview || {}, t = S.tab || 'ops', [ta, te, da, de] = PAGES[t] || PAGES.ops;
  const list = [['ops', 'سجل التشغيل', 'Operations'], ['accounts', 'النسب وحسابات الملاك', 'Split & owner accounts'], ['invest', 'الاستثمار', 'Investment', o.invest_review], ['fx', 'سعر الصرف', 'Exchange rates'], ['offices', 'المكاتب', 'Offices'], ['users', 'المستخدمون', 'Users'], ['audit', 'سجل العمليات', 'Audit log'], ['settings', 'الإعدادات', 'Settings']];
  const icons = { settings: 'gear',"ops": "list", "accounts": "percent", "invest": "inbox", "fx": "exchange", "offices": "building", "users": "users", "audit": "clock"};
  return staffShell(list.filter(x => !(S.single && x[0] === 'offices')).map(x => [...x.slice(0, 3), x[3], icons[x[0]]]), t, pageHead(tr(ta, te), tr(da, de)) + adminInner(t));
}
function adminInner(t) {
  if (t === 'settings') return settingsView();
  const o = S.admin.overview || {};
  const head = `<div class="tiles"><div class="tile"><small>${tr('مكاتب نشطة', 'Active offices')}</small><b class="num">${o.offices ?? 0}</b></div><div class="tile"><small>${tr('العربات', 'Cars')}</small><b class="num">${o.cars ?? 0}</b></div><div class="tile ${o.pending ? 'hot' : ''}"><small>${tr('حجوزات بانتظار المكاتب', 'Bookings waiting')}</small><b class="num">${o.pending ?? 0}</b></div><div class="tile"><small>${tr('قيمة الحجوزات المكتملة', 'Completed value')}</small><b class="num">${moneyH(o.gmv || 0)}</b></div></div>`;
  if (t === 'ops') return opsView();
  if (t === 'accounts') return accountsView();
  if (t === 'offices') return head + adminOffices();
  if (t === 'fx') return `<div class="panel"><h3>${tr('سعر الصرف مقابل الجنيه السوداني', 'Exchange rates to the Sudanese pound')}</h3>
   <p class="note">${tr('العميل يشوف ويدفع كل الأسعار بالجنيه. المكاتب والمُلاك يكتبون أسعارهم بالجنيه أو الدولار أو الريال، والتحويل يتم بالسعر هنا. الحجوزات السابقة تحتفظ بمبلغها وقت الحجز.', 'Customers see and pay everything in pounds. Offices and owners price in pounds, dollars or riyals, converted at the rates here. Existing bookings keep the amount fixed when booked.')}</p>
   <form data-form="fx" novalidate><div class="row">${field(tr('١ دولار أمريكي =', '1 US dollar ='), `<input name="USD" type="number" min="1" step="any" value="${S.rates.USD || ''}" dir="ltr">`, 1)}${field(tr('١ ريال سعودي =', '1 Saudi riyal ='), `<input name="SAR" type="number" min="0.1" step="any" value="${S.rates.SAR || ''}" dir="ltr">`, 1)}</div>
   <p class="note num">${tr('آخر تحديث: ', 'Last updated: ')}${S.ratesAt ? fmtT(S.ratesAt) : '—'}</p>
   <button class="btn" type="submit" ${S.busy ? 'disabled' : ''}>${tr('حفظ سعر الصرف', 'Save rates')}</button></form></div>`;
  if (t === 'users') return `<div class="tablewrap"><table><thead><tr><th>${tr('الاسم', 'Name')}</th><th>${tr('الهاتف', 'Phone')}</th><th>${tr('الدور', 'Role')}</th><th>${tr('منذ', 'Since')}</th><th>${tr('الحساب', 'Account')}</th></tr></thead><tbody>${S.admin.users.map(u => `<tr><td>${esc(u.name)}</td><td class="num" dir="ltr">${esc(u.phone)}</td><td>${L(ROLEN[u.role])}</td><td class="num">${fmtD(u.created_at)}</td><td>${u.id === S.user.id ? '—' : `<label class="switch"><input type="checkbox" data-uact="${u.id}" ${u.active ? 'checked' : ''}></label>`}</td></tr>`).join('')}</tbody></table></div>`;
  if (t === 'audit') return `<div class="tablewrap"><table><thead><tr><th>${tr('الوقت', 'Time')}</th><th>${tr('المنفّذ', 'By')}</th><th>${tr('العملية', 'Action')}</th><th>${tr('العنصر', 'Item')}</th></tr></thead><tbody>${S.admin.audit.map(a => `<tr><td class="num">${fmtT(a.at)}</td><td>${esc(a.actor_name || '')} <small>${L(ROLEN[a.actor_role] || [a.actor_role, a.actor_role])}</small></td><td>${ACTN[a.action] ? L(ACTN[a.action]) : `<code>${esc(a.action)}</code>`}</td><td class="num">${esc(a.entity_ref && a.entity_ref.length > 20 ? a.entity_ref.slice(0, 8) + '…' : a.entity_ref || '')}</td></tr>`).join('')}</tbody></table></div>`;
  const inv = S.investments;
  return (inv.length ? `<div class="list">${inv.map(i => invCard(i, 'admin')).join('')}</div>` : `<div class="empty"><h3>${tr('لا توجد طلبات استثمار', 'No investment requests')}</h3></div>`);
}
export function adminOffices() {
  const d = S.officeDraft;
  const form = d ? `<div class="panel"><h3>${tr('مكتب جديد', 'New office')}</h3>${errsBox(d.errs)}<form data-form="office" novalidate><div class="row">
    ${field(tr('اسم المكتب (عربي)', 'Office name (Arabic)'), `<input name="name_ar" required>`, 1)}${field(tr('الاسم (إنجليزي)', 'Name (English)'), `<input name="name_en" dir="ltr">`)}${field(tr('المدينة', 'City'), `<select name="city">${CITIES.map(c => opt(c.id, L(c.name))).join('')}</select>`, 1)}</div>
    <div class="row">${field(tr('رقم دخول المكتب', 'Office sign-in phone'), `<input name="phone" type="tel" dir="ltr" required>`, 1)}${field(tr('كلمة مرور أولية', 'Initial password'), `<input name="password" type="text" dir="ltr" required>`, 1)}</div>
    <div class="actions"><button class="btn" type="submit" ${S.busy ? 'disabled' : ''}>${tr('إنشاء المكتب والحساب', 'Create office & account')}</button><button class="btn ghost" type="button" data-act="offadd" data-v="0">${tr('إلغاء', 'Cancel')}</button></div></form></div>`
    : `<button class="btn" data-act="offadd" data-v="1" style="margin:4px 0 12px">${ic('plus', 16)} ${tr('أضف مكتباً', 'Add an office')}</button>`;
  return form + `<div class="tablewrap"><table><thead><tr><th>${tr('المكتب', 'Office')}</th><th>${tr('المدينة', 'City')}</th><th>${tr('رقم الدخول', 'Sign-in phone')}</th><th>${tr('العربات', 'Cars')}</th><th>${tr('الحجوزات', 'Bookings')}</th><th>${tr('العمولة', 'Commission')}</th><th>${tr('نشط', 'Active')}</th></tr></thead><tbody>${S.admin.offices.map(o => `<tr><td><b>${esc(L(o))}</b></td><td>${L(city(o.city).name)}</td><td class="num" dir="ltr">${esc(o.login_phone || '—')}</td><td class="num">${o.cars}</td><td class="num">${o.bookings}</td><td class="num">${o.commission_pct}%</td><td><label class="switch"><input type="checkbox" data-oact="${o.id}" ${o.active ? 'checked' : ''}></label></td></tr>`).join('')}</tbody></table></div>`;
}
