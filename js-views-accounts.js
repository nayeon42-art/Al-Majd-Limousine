// Admin: operating split and owner accounts. Default 20% office / 80% owner for everyone;
// a different split can be agreed for one owner. Bookings keep the split that applied when they were made.
import { esc, tr } from './js-core-i18n.js';
import { moneyH } from './js-core-format.js';
import { S } from './js-core-state.js';

export function accountsView() {
  const def = S.admin.defaultPct, owners = S.admin.owners;
  const tot = owners.reduce((a, o) => ({ earned: a.earned + o.earned, paid: a.paid + o.paid, exp: a.exp + o.expenses, bal: a.bal + o.balance }), { earned: 0, paid: 0, exp: 0, bal: 0 });
  return `<div class="panel"><h3>${tr('نسبة التشغيل العامة', 'Default operating split')}</h3>
   <p class="note">${tr('تُطبّق على كل الملاك الذين ليس لهم نسبة خاصة، وعلى الحجوزات الجديدة فقط. السائق والتوصيل للمكتب دائماً.', 'Applies to every owner without an agreed split, on new bookings only. Driver and delivery fees always go to the office.')}</p>
   <form data-form="split" class="splitform" novalidate><div class="field"><label>${tr('نسبة المالك ٪', 'Owner %')}</label><input name="owner_pct" type="number" min="0" max="100" step="0.1" value="${def}" dir="ltr" data-splitlive></div>
   <div class="splitshow num" data-splitshow>${tr('المكتب', 'Office')} <b>${Math.round((100 - def) * 10) / 10}%</b> / ${tr('المالك', 'Owner')} <b>${def}%</b></div>
   <button class="btn" type="submit" ${S.busy ? 'disabled' : ''}>${tr('حفظ للكل', 'Save for everyone')}</button></form></div>
  <div class="tiles"><div class="tile"><small>${tr('المستحق للملاك', 'Owed to owners (earned)')}</small><b class="num">${moneyH(tot.earned)}</b></div><div class="tile"><small>${tr('مصروفات على الملاك', 'Expenses on owners')}</small><b class="num">${moneyH(tot.exp)}</b></div><div class="tile"><small>${tr('المدفوع', 'Paid')}</small><b class="num">${moneyH(tot.paid)}</b></div><div class="tile ${tot.bal > 0 ? 'hot' : ''}"><small>${tr('الرصيد على المكاتب', 'Balance due')}</small><b class="num">${moneyH(tot.bal)}</b></div></div>
  ${owners.length ? `<div class="tablewrap"><table><thead><tr><th>${tr('المالك', 'Owner')}</th><th>${tr('الجوال', 'Phone')}</th><th>${tr('العربات', 'Cars')}</th><th>${tr('نسبة المكتب / المالك', 'Office / owner')}</th><th>${tr('نسبة خاصة للمالك ٪', 'Agreed owner %')}</th><th>${tr('المستحق', 'Earned')}</th><th>${tr('مصروفات عليه', 'Expenses')}</th><th>${tr('المدفوع', 'Paid')}</th><th>${tr('الرصيد', 'Balance')}</th></tr></thead><tbody>${owners.map(o => `<tr>
    <td><b>${esc(o.name)}</b></td><td class="num" dir="ltr">${esc(o.phone)}</td><td class="num">${o.cars}${o.fixed_cars ? ` <small>(${o.fixed_cars} ${tr('ثابت', 'fixed')})</small>` : ''}</td>
    <td class="num">${Math.round((100 - o.owner_pct) * 10) / 10}% / ${o.owner_pct}% ${o.custom_pct == null ? `<small>${tr('(عامة)', '(default)')}</small>` : `<span class="tagi">${tr('خاصة', 'agreed')}</span>`}</td>
    <td><span class="osplit"><input type="number" min="0" max="100" step="0.1" value="${o.custom_pct ?? ''}" placeholder="${def}" data-opct="${o.id}" dir="ltr"><button class="btn sm" data-act="osplit" data-v="${o.id}">${tr('حفظ', 'Save')}</button>${o.custom_pct != null ? `<button class="btn sm ghost" data-act="osplitreset" data-v="${o.id}">${tr('رجوع للعامة', 'Use default')}</button>` : ''}</span></td>
    <td class="num">${moneyH(o.earned)}</td><td class="num">${moneyH(o.expenses)}</td><td class="num">${moneyH(o.paid)}</td><td class="num"><b class="${o.balance > 0 ? 'late' : ''}">${moneyH(o.balance)}</b></td></tr>`).join('')}</tbody></table></div>`
    : `<div class="empty"><h3>${tr('لا يوجد ملاك مسجلين بعد', 'No owners yet')}</h3></div>`}`;
}
