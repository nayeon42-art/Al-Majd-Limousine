// Operations register — the office Excel sheet inside the app: every booking with customer, owner, dates,
// money split and status; walk-in bookings, payments, expenses, totals and export. Used by admin (all offices) and office (own).
import { L, esc, tr } from './js-core-i18n.js';
import { fmtD, moneyH } from './js-core-format.js';
import { BST, CTYPE, EXPI, PAYM } from './js-core-labels.js';
import { S } from './js-core-state.js';
import { FEATURES } from './js-core-features.js';
import { can } from './js-core-api.js';
import { field, group, opt, pill } from './js-ui-components.js';

const pct = v => v == null ? '—' : (Math.round(v * 10) / 10) + '%';
const plain = v => (Math.round(+v || 0)).toLocaleString('en');

// One list of columns drives both the table and the export, so they always match.
// [Arabic, English, value for the table (HTML), value for the export (text)]
const COLS = () => [
  ['رقم الحجز', 'Ref', r => `<b class="num">${r.ref}</b>${r.source === 'office' ? ` <span class="tagi">${tr('يدوي', 'walk-in')}</span>` : ''}`, r => r.ref],
  ...(S.user.role === 'admin' && !S.single ? [['المكتب', 'Office', r => esc(L(r.office)), r => L(r.office)]] : []),
  ['العميل', 'Customer', r => esc(r.customer.name), r => r.customer.name],
  ['جوال العميل', 'Customer phone', r => `<span class="num" dir="ltr">${esc(r.customer.phone || '')}</span>`, r => r.customer.phone || ''],
  ['نوع العميل', 'Customer type', r => L(CTYPE[r.residency]), r => L(CTYPE[r.residency])],
  ['السيارة', 'Car', r => esc(L(r.car)), r => L(r.car)],
  ['اللوحة', 'Plate', r => `<span class="num" dir="ltr">${esc(r.car.plate || '')}</span>`, r => r.car.plate || ''],
  ['الملكية', 'Ownership', r => r.ownership === 'owner' ? tr('مستثمر', 'Investor') : tr('المجد', 'Al Majd'), r => r.ownership === 'owner' ? tr('مستثمر', 'Investor') : tr('المجد', 'Al Majd')],
  ['المستثمر', 'Investor', r => esc(r.owner?.name || ''), r => r.owner?.name || ''],
  ['جوال المستثمر', 'Investor phone', r => `<span class="num" dir="ltr">${esc(r.owner?.phone || '')}</span>`, r => r.owner?.phone || ''],
  ['تاريخ الإيجار', 'Rental date', r => `<span class="num">${fmtD(r.start_date)}</span>`, r => r.start_date],
  ['الإرجاع المتفق', 'Agreed return', r => `<span class="num">${fmtD(r.end_date)}</span>`, r => r.end_date],
  ['تاريخ الدخول', 'Returned on', r => r.returned_on ? `<span class="num">${fmtD(r.returned_on)}</span>` : '—', r => r.returned_on || ''],
  ['الأيام', 'Days', r => `<span class="num">${r.days + (r.status === 'done' ? r.late_days : 0)}</span>`, r => r.days + (r.status === 'done' ? r.late_days : 0)],
  ['التأخير', 'Late days', r => r.late_days ? `<b class="num late">${r.late_days}${r.late_open ? '…' : ''}</b>` : '—', r => r.late_days || 0],
  ['الإيجار', 'Rent', r => `<span class="num">${moneyH(r.base)}</span>`, r => plain(r.base)],
  ['سائق وتوصيل', 'Driver & delivery', r => `<span class="num">${moneyH(r.extras)}</span>`, r => plain(r.extras)],
  ['الإجمالي', 'Total', r => `<b class="num">${moneyH(r.total)}</b>`, r => plain(r.total)],
  ['المدفوع', 'Paid', r => `<span class="num">${moneyH(r.paid)}</span>`, r => plain(r.paid)],
  ['المتبقي', 'Remaining', r => r.remaining > 0 ? `<b class="num late">${moneyH(r.remaining)}</b>` : `<span class="num">${moneyH(r.remaining)}</span>`, r => plain(r.remaining)],
  ['الحالة', 'Status', r => pill(BST, r.status), r => L(BST[r.status])],
  ['نسبة المجد', 'Al Majd %', r => `<span class="num">${pct(r.office_pct)}</span>`, r => pct(r.office_pct)],
  ['عمولة المجد', 'Al Majd commission', r => `<span class="num">${moneyH(r.office_commission)}</span>`, r => plain(r.office_commission)],
  ['نصيب المستثمر', 'Investor share', r => `<span class="num">${moneyH(r.owner_cut)}</span>`, r => plain(r.owner_cut)],
  ['صافي المجد', 'Al Majd net', r => `<b class="num">${moneyH(r.office_net)}</b>`, r => plain(r.office_net)],
  ['طريقة الدفع', 'Paid by', r => r.pay_method ? L(PAYM[r.pay_method]) : '—', r => r.pay_method ? L(PAYM[r.pay_method]) : ''],
].filter(c => can('finance') || !MONEY_ONLY.includes(c[0]));
// columns shown only to staff with the finance permission
const MONEY_ONLY = ['نسبة المجد', 'عمولة المجد', 'نصيب المستثمر', 'صافي المجد'];
// status filter: the register is also the history of completed and cancelled bookings
const SF = { all: ['كل الحالات', 'All statuses', () => true], running: ['الجارية', 'Running', r => ['pending', 'confirmed', 'out'].includes(r.status)], done: ['المكتملة', 'Completed', r => r.status === 'done'], cancelled: ['الملغية والمرفوضة', 'Cancelled & rejected', r => ['cancelled', 'rejected'].includes(r.status)] };
const rowsShown = () => S.ops.rows.filter(SF[S.ops.status || 'all'][2]);

function totals() {
  // requests not yet accepted by the office are not counted as money
  const live = rowsShown().filter(r => !['rejected', 'cancelled', 'pending'].includes(r.status)), sum = k => live.reduce((s, r) => s + (+r[k] || 0), 0);
  const officeExp = S.ops.expenses.filter(e => !e.on_owner).reduce((s, e) => s + e.amount, 0);
  return { n: live.length, total: sum('total'), paid: sum('paid'), remaining: sum('remaining'), owner: sum('owner_cut'), net: sum('office_net'), exp: officeExp, after: sum('office_net') - officeExp };
}

export function opsView() {
  const t = totals(), cols = COLS(), admin = S.user.role === 'admin' && FEATURES.multiOffice;
  const filters = `<div class="opsbar"><div class="field"><label>${tr('الشهر', 'Month')}</label><input type="month" value="${S.ops.month}" data-opsf="month"></div>
   ${admin && !S.single ? `<div class="field"><label>${tr('المكتب', 'Office')}</label><select data-opsf="office">${opt('', tr('كل المكاتب', 'All offices'), S.ops.office)}${S.admin.offices.map(o => opt(o.id, L(o), S.ops.office)).join('')}</select></div>` : ''}
   <div class="field"><label>${tr('الحالة', 'Status')}</label><select data-opsst>${Object.entries(SF).map(([k, x]) => opt(k, tr(x[0], x[1]), S.ops.status || 'all')).join('')}</select></div>
   <div class="actions">${can('bookings') ? `<button class="btn sm" data-act="walkin">${tr('+ حجز يدوي', '+ Walk-in booking')}</button>` : ''}${can('expenses') ? `<button class="btn sm ghost" data-act="expense">${tr('+ مصروف', '+ Expense')}</button>` : ''}${can('export') ? `<button class="btn sm ghost" data-act="opsexport">${tr('تصدير Excel', 'Export to Excel')}</button>` : ''}</div></div>`;
  const tiles = `<div class="tiles six">${[
    ['حجوزات مؤكدة', 'Confirmed bookings', t.n, false], ['الإجمالي', 'Total', moneyH(t.total)], ['المحصّل', 'Collected', moneyH(t.paid)], ['المتبقي على العملاء', 'Owed by customers', moneyH(t.remaining), t.remaining > 0],
    ...(can('finance') ? [['نصيب المستثمرين', 'Investors’ share', moneyH(t.owner)], ['صافي المجد بعد المصروفات', 'Al Majd net after expenses', moneyH(t.after)]] : []),
  ].map(([a, e, v, hot]) => `<div class="tile ${hot ? 'hot' : ''}"><small>${tr(a, e)}</small><b class="num">${v}</b></div>`).join('')}</div>`;
  const rows = rowsShown();
  const table = rows.length ? `<div class="tablewrap ops"><table><thead><tr>${cols.map(c => `<th>${tr(c[0], c[1])}</th>`).join('')}<th></th></tr></thead><tbody>${rows.map(r => `<tr class="${['rejected', 'cancelled'].includes(r.status) ? 'muted' : ''}">${cols.map(c => `<td>${c[2](r)}</td>`).join('')}<td class="rowact">${rowActions(r)}</td></tr>`).join('')}</tbody></table></div>`
    : `<div class="empty"><h3>${tr('لا توجد حجوزات في هذا الشهر', 'No bookings this month')}</h3></div>`;
  // phone: each booking is one compact line; tap to open the details and actions
  const cards = rows.length ? `<div class="opscards">${rows.map(r => `<details class="opcard ${['rejected', 'cancelled'].includes(r.status) ? 'muted' : ''}" ${S.ops.open === r.id ? 'open' : ''} data-opcard="${r.id}">
    <summary><span class="l1"><b class="num">${r.ref}</b><span class="nm">${esc(r.customer.name)}</span></span><span class="l2">${pill(BST, r.status)}<b>${moneyH(r.total)}</b></span></summary>
    <div class="opbody">
      <div class="who"><span class="num" dir="ltr">${esc(r.customer.phone || '')}</span> · ${L(CTYPE[r.residency])}</div>
      <div class="what">${esc(L(r.car))}${r.car.plate ? ` · <span class="num" dir="ltr">${esc(r.car.plate)}</span>` : ''}${r.owner ? ` · ${tr('المستثمر', 'Investor')}: ${esc(r.owner.name)}` : ''}</div>
      <div class="when num">${fmtD(r.start_date)} ← ${fmtD(r.end_date)}${r.returned_on ? ` · ${tr('دخلت', 'back')} ${fmtD(r.returned_on)}` : ''}${r.late_days ? ` · <b class="late">${r.late_days} ${tr('تأخير', 'late')}</b>` : ''}</div>
      <dl class="money num"><div><dt>${tr('المدفوع', 'Paid')}</dt><dd>${moneyH(r.paid)}</dd></div><div><dt>${tr('المتبقي', 'Remaining')}</dt><dd class="${r.remaining > 0 ? 'late' : ''}">${moneyH(r.remaining)}</dd></div>${can('finance') ? `<div><dt>${tr('نصيب المستثمر', 'Investor share')}</dt><dd>${moneyH(r.owner_cut)}</dd></div><div><dt>${tr('صافي المجد', 'Al Majd net')}</dt><dd>${moneyH(r.office_net)}</dd></div>` : ''}</dl>
      <details class="more"><summary>${tr('كل الأعمدة', 'All columns')}</summary><dl class="all">${cols.map(c => `<div><dt>${tr(c[0], c[1])}</dt><dd>${c[2](r)}</dd></div>`).join('')}</dl></details>
      ${rowActions(r) ? `<footer>${rowActions(r)}</footer>` : ''}
    </div></details>`).join('')}</div>` : '';
  const ex = S.ops.expenses;
  const expTable = `<h3 class="sec exphead">${tr('المصروفات', 'Expenses')} <small class="num">${moneyH(ex.reduce((s, e) => s + e.amount, 0))}</small></h3>` + (ex.length ? `<div class="tablewrap"><table><thead><tr><th>${tr('التاريخ', 'Date')}</th>${admin && !S.single ? `<th>${tr('المكتب', 'Office')}</th>` : ''}<th>${tr('السيارة', 'Car')}</th><th>${tr('البند', 'Item')}</th><th>${tr('المبلغ', 'Amount')}</th><th>${tr('على حساب', 'Charged to')}</th><th>${tr('ملاحظات', 'Notes')}</th></tr></thead><tbody>${ex.map(e => `<tr><td class="num">${fmtD(e.spent_on)}</td>${admin && !S.single ? `<td>${esc(L({ name_ar: e.office_ar, name_en: e.office_en }))}</td>` : ''}<td>${esc(e.model_ar)} <span class="num" dir="ltr">${esc(e.plate || '')}</span></td><td>${L(EXPI[e.item])}</td><td class="num">${moneyH(e.amount)}</td><td>${e.on_owner ? tr('المستثمر', 'Investor') + (e.owner_name ? ' · ' + esc(e.owner_name) : '') : tr('المجد', 'Al Majd')}</td><td>${esc(e.note || '')}</td></tr>`).join('')}</tbody></table></div>` : `<p class="note">${tr('لا توجد مصروفات في هذا الشهر.', 'No expenses this month.')}</p>`);
  return filters + tiles + table + cards + expTable;
}
function rowActions(r) {
  const b = [];
  if (!can('payments')) r = { ...r, remaining: 0 };
  if (!can('bookings')) return b.concat(r.remaining > 0 && !['rejected', 'cancelled', 'pending'].includes(r.status) ? [`<button class="btn sm ghost" data-act="bpay" data-v="${r.id}">${tr('دفعة', 'Payment')}</button>`] : []).join('');
  if (r.remaining > 0 && !['rejected', 'cancelled', 'pending'].includes(r.status)) b.push(`<button class="btn sm ghost" data-act="bpay" data-v="${r.id}">${tr('دفعة', 'Payment')}</button>`);
  if (r.status === 'out') b.push(`<button class="btn sm ghost" data-act="bmove" data-v="${r.id}" data-to="done">${tr('دخول العربية', 'Car back')}</button>`);
  if (r.status === 'confirmed') b.push(`<button class="btn sm ghost" data-act="bmove" data-v="${r.id}" data-to="out">${tr('تسليم', 'Hand over')}</button>`);
  return b.join('');
}

// Body of the walk-in booking sheet
export function walkinForm() {
  const cars = S.officeCars.filter(c => c.status === 'available');
  const label = c => `${L(c)} ${c.year || ''}${c.plate ? ' · ' + c.plate : ''}`;
  const t = new Date(Date.now() + 2 * 36e5).toISOString().slice(0, 10);
  return group(tr('العميل', 'Customer'), `
    <div class="row">${field(tr('الاسم كما في الهوية', 'Name as on ID'), `<input name="full_name" autocomplete="off" required>`, 1, '', tr('ثلاثي على الأقل', 'At least three names'))}${field(tr('الجوال', 'Phone'), `<input name="customer_phone" type="tel" inputmode="tel" dir="ltr" placeholder="09xxxxxxxx" required>`, 1)}</div>
    <div class="row">${field(tr('نوع العميل', 'Customer type'), `<select name="residency">${opt('abroad', tr('مغترب', 'Expatriate'))}${opt('sd', tr('أفراد', 'Individual'))}</select>`, 1, '', tr('مغترب: جواز + إقامة سارية · أفراد: شيك ضمان + خطاب شركة', 'Expatriate: passport + valid residence · Individual: cheque + employer letter'))}${field(tr('رقم الجواز / الهوية', 'Passport / ID no.'), `<input name="passport_no" dir="ltr" autocapitalize="characters" required>`, 1)}${field(tr('انتهاء الإقامة', 'Residence expiry'), `<input name="residence_expiry" type="date">`, 0, '', tr('للمغترب فقط', 'Expatriates only'))}</div>`)
  + group(tr('السيارة والتواريخ', 'Car & dates'), `
    ${field(tr('السيارة', 'Car'), `<select name="car_id" required>${cars.map(c => opt(c.id, label(c))).join('')}</select>`, 1, '', tr('العربات المعروضة فقط', 'Listed cars only'))}
    <div class="row">${field(tr('تاريخ الإيجار', 'Rental date'), `<input name="start_date" type="date" value="${t}" required>`, 1)}${field(tr('الإرجاع المتفق', 'Agreed return'), `<input name="end_date" type="date" required>`, 1)}</div>
    <div class="row">${field(tr('الاستلام', 'Pick-up'), `<select name="delivery">${opt('office', tr('من مقر المجد', 'At Al Majd'))}${opt('airport', tr('المطار', 'Airport'))}${opt('address', tr('توصيل لعنوان', 'To an address'))}</select>`, 1)}${field(tr('العنوان', 'Address'), `<input name="address">`, 0, '', tr('للتوصيل فقط', 'For delivery only'))}${field(tr('مع سائق؟', 'With driver?'), `<select name="with_driver">${opt('', tr('لا', 'No'))}${opt('1', tr('نعم', 'Yes'))}</select>`)}</div>`)
  + group(tr('الدفع', 'Payment'), `
    <div class="row">${field(tr('المدفوع الآن (ج.س)', 'Paid now (SDG)'), `<input name="paid" type="number" inputmode="numeric" min="0" dir="ltr">`, 0, '', tr('السعر يُحسب تلقائياً من سعر العربية', 'The price comes from the car’s rate'))}${field(tr('طريقة الدفع', 'Paid by'), `<select name="pay_method">${Object.keys(PAYM).map(k => opt(k, L(PAYM[k]))).join('')}</select>`)}</div>`);
}
export function expenseForm(carId) {
  const cars = S.officeCars.filter(c => c.status !== 'retired');
  const t = new Date(Date.now() + 2 * 36e5).toISOString().slice(0, 10);
  return `${field(tr('السيارة', 'Car'), `<select name="car_id">${cars.map(c => opt(c.id, `${L(c)} ${c.year || ''}${c.plate ? ' · ' + c.plate : ''}${c.investment_id || c.investment_ref ? ' · ' + tr('مستثمر', 'investor') : ''}`, carId)).join('')}</select>`, 1)}
  <div class="row">${field(tr('التاريخ', 'Date'), `<input name="spent_on" type="date" value="${t}" required>`, 1)}${field(tr('البند', 'Item'), `<select name="item">${Object.keys(EXPI).map(k => opt(k, L(EXPI[k]))).join('')}</select>`, 1)}${field(tr('المبلغ (ج.س)', 'Amount (SDG)'), `<input name="amount" type="number" inputmode="numeric" min="1" dir="ltr" required>`, 1)}</div>
  ${field(tr('على حساب', 'Charged to'), `<select name="on_owner">${opt('', tr('المجد', 'Al Majd'))}${opt('1', tr('المستثمر (يُخصم من رصيده)', 'The investor (taken from balance)'))}</select>`, 1)}
  ${field(tr('ملاحظات', 'Notes'), `<input name="note">`)}`;
}

// Excel-readable export (CSV with BOM so Arabic opens correctly)
export function exportOps() {
  const cols = COLS(), q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [cols.map(c => q(tr(c[0], c[1]))).join(',')].concat(rowsShown().map(r => cols.map(c => q(c[3](r))).join(',')));
  const blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `almajd-operations-${S.ops.month || 'all'}.csv`;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
