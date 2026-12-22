// Car owner screens: investment requests, offer reply, earnings, contract. invCard is shared with office and admin.
import { settingsView } from './js-views-settings.js';
import { L, esc, tr } from './js-core-i18n.js';
import { CUR, dayWord, fmtD, money, moneyH } from './js-core-format.js';
import { BST, DOCN, FUEL, GEAR, IST, TYPES } from './js-core-labels.js';
import { S } from './js-core-state.js';
import { api, errList, loadFor } from './js-core-api.js';
import { CITIES } from './js-ui-visuals.js';
import { art, city, curSel, docLink, errsBox, field, ic, opt, pageHead, pill, tabs, toast, uploadTile } from './js-ui-components.js';
import { render } from './js-app-render.js';
import { can } from './js-core-api.js';
import { FEATURES } from './js-core-features.js';

export const termsOf = i => i.model === 'share' ? tr(`نسبة من الإيجار (${i.owner_pct ?? 80}% للمالك)`, `Share of rent (${i.owner_pct ?? 80}% to owner)`) : tr(`${moneyH(i.fixed_amount, i.currency)} شهرياً`, `${moneyH(i.fixed_amount, i.currency)} per month`);
export const offerText = o => o.model === 'share' ? tr(`${o.share_pct}% من الإيجار ليك · سعر اليوم ${moneyH(o.price_day, o.currency)}`, `${o.share_pct}% of rent to you · ${moneyH(o.price_day, o.currency)}/day`) : tr(`${moneyH(o.fixed_amount, o.currency)} شهرياً ثابت · سعر اليوم ${moneyH(o.price_day, o.currency)}`, `${moneyH(o.fixed_amount, o.currency)} fixed monthly · ${moneyH(o.price_day, o.currency)}/day`);
export function invSteps(i) {
  const k = { review: 1, with_office: 2, declined: 2, offer: 3, active: 4 }[i.status] ?? 0;
  return `<div class="steps">${[['رفع الطلب', 'Submitted'], ['توثيق المستندات', 'Papers verified'], ['عرض المجد', 'Al Majd offer'], ['العقد ساري', 'Contract live']].map((l, n) => `<span class="${n < k ? 'on' : ''}">${L(l)}</span>`).join('')}</div>`;
}
export function invCard(i, role) {
  let extra = '', actions = '';
  if (i.status === 'offer' && role === 'owner') {
    extra = `<div class="note warn">${tr('عرض المجد: ', 'Al Majd offer: ')}<b>${offerText(i.offer)}</b>${tr(` · طلبت: ${termsOf(i)}`, ` · you asked: ${termsOf(i)}`)}</div>`;
    actions = `<button class="btn sm" data-act="inv" data-v="${i.id}" data-a="accept">${tr('أوافق وأوقّع العقد', 'Accept & sign')}</button><button class="btn sm ghost" data-act="inv" data-v="${i.id}" data-a="refuse">${tr('أرفض', 'Refuse')}</button>`;
  }
  if (i.status === 'offer' && role !== 'owner') extra = `<div class="note">${tr('العرض المرسل: ', 'Offer sent: ')}<b>${offerText(i.offer)}</b> · ${tr('بانتظار رد المالك', 'waiting for owner')}</div>`;
  if (i.status === 'review' && role === 'owner') actions = `<button class="btn sm ghost" data-act="inv" data-v="${i.id}" data-a="withdraw">${tr('سحب الطلب', 'Withdraw')}</button>`;
  if (i.status === 'review' && role === 'admin') {
    const offs = S.admin.offices.filter(o => o.active);
    const best = offs.find(o => o.city === i.city) || offs[0];
    actions = (S.single ? '' : `<select data-office-for="${i.id}">${offs.map(o => opt(o.id, L(o) + ' · ' + L(city(o.city).name), best?.id)).join('')}</select>`) + `<button class="btn sm" data-act="inv" data-v="${i.id}" data-a="verify">${S.single ? tr('توثيق واعتماد للمجد', 'Verify for Al Majd') : tr('توثيق وتحويل للمكتب', 'Verify & send to office')}</button><button class="btn sm danger" data-act="inv" data-v="${i.id}" data-a="reject">${tr('رفض', 'Reject')}</button>`;
  }
  if (i.status === 'declined' && role === 'admin') {
    const offs = S.admin.offices.filter(o => o.active && o.id !== i.office?.id);
    actions = `<select data-office-for="${i.id}">${offs.map(o => opt(o.id, L(o) + ' · ' + L(city(o.city).name), (offs.find(o => o.city === i.city) || offs[0])?.id)).join('')}</select><button class="btn sm" data-act="inv" data-v="${i.id}" data-a="reassign">${tr('حوّل لمكتب آخر', 'Send to another office')}</button>`;
  }
  if (i.status === 'with_office' && (role === 'office' || role === 'admin') && can('investments')) {
    const o = { model: i.model, fixed_amount: i.fixed_amount || '', price_day: '', currency: i.currency || 'SDG' };
    extra = `<div class="panel offerbox" data-offer="${i.id}"><b>${tr('أرسل عرض المجد للمستثمر', 'Send Al Majd’s offer to the investor')}</b><div class="row">
     ${field(tr('طريقة الربح', 'Earning model'), `<select name="model">${opt('share', tr('نسبة من الإيجار', 'Share of rent'), o.model)}${opt('fixed', tr('مبلغ شهري ثابت', 'Fixed monthly'), o.model)}</select>`, 1)}
     ${field(tr('العملة', 'Currency'), curSel('currency', o.currency), 1)}
     <div class="field"><label>${tr('النسبة', 'Split')}</label><div class="splitshow num">${tr('المجد', 'Al Majd')} ${Math.round((100 - (i.owner_pct ?? 80)) * 10) / 10}% / ${tr('المستثمر', 'Investor')} ${i.owner_pct ?? 80}%</div></div>
     ${field(tr('المبلغ الشهري', 'Monthly amount'), `<input name="fixed_amount" type="number" min="1" value="${o.fixed_amount}">`)}
     ${field(tr('سعر الإيجار اليومي', 'Daily rent price'), `<input name="price_day" type="number" min="1" value="${o.price_day}">`, 1)}</div></div>`;
    actions = `<button class="btn sm" data-act="inv" data-v="${i.id}" data-a="offer">${tr('أرسل العرض', 'Send offer')}</button><button class="btn sm ghost" data-act="inv" data-v="${i.id}" data-a="decline">${tr('اعتذار', 'Decline')}</button>`;
  }
  if (i.status === 'active') {
    const e = i.earnings || { bookings: [], payouts: [], earned: 0, paid: 0 };
    const bal = Math.max(0, e.balance ?? (e.earned - e.paid));
    extra = `<div class="tiles three"><div class="tile"><small>${tr('حجوزات', 'Bookings')}</small><b class="num">${e.bookings.length}</b></div><div class="tile"><small>${i.offer.model === 'share' ? tr('أرباح المالك', 'Owner earned') : tr('المبلغ الشهري', 'Monthly')}</small><b class="num">${i.offer.model === 'share' ? money(e.earned) : money(i.offer.fixed_amount, i.offer.currency)}</b></div><div class="tile"><small>${tr('مصروفات على المالك', 'Expenses on owner')}</small><b class="num">${moneyH(e.expenses || 0)}</b></div><div class="tile"><small>${tr('مدفوع', 'Paid')}</small><b class="num">${moneyH(e.paid)}</b></div><div class="tile ${bal > 0 ? 'hot' : ''}"><small>${tr('الرصيد', 'Balance')}</small><b class="num">${moneyH(e.balance ?? bal)}</b></div></div>
    ${e.bookings.length ? `<div class="tablewrap"><table><thead><tr>${i.offer.model === 'share' ? `<th>${tr('نصيب المالك', 'Owner share')}</th>` : ''}<th>${tr('الحجز', 'Booking')}</th><th>${tr('الفترة', 'Period')}</th><th>${tr('الإيجار', 'Rent')}</th><th>${tr('الحالة', 'Status')}</th></tr></thead><tbody>${e.bookings.map(b => `<tr>${i.offer.model === 'share' ? `<td class="num"><b>${moneyH(b.owner_cut)}</b>${b.owner_pct != null ? ` <small>${b.owner_pct}%</small>` : ''}</td>` : ''}<td class="num">${b.ref}</td><td class="num">${fmtD(b.start_date)} · ${b.days} ${dayWord(b.days)}</td><td class="num">${moneyH(b.base)}</td><td>${pill(BST, b.status)}</td></tr>`).join('')}</tbody></table></div>` : `<p class="note">${tr('لا توجد حجوزات على العربية لسه.', 'No bookings on this car yet.')}</p>`}
    ${e.payouts.length ? `<div class="meta">${e.payouts.map(p => `<span class="num">${p.ref} · ${moneyH(p.amount)} · ${fmtD(p.from)}–${fmtD(p.to)}</span>`).join('')}</div>` : ''}`;
    actions = `<button class="btn sm ghost" data-act="contract" data-v="${i.id}">${ic('doc', 15)} ${tr('العقد', 'Contract')}</button>` + ((role === 'office' || role === 'admin') && can('investments') ? `<button class="btn sm" data-act="payout" data-v="${i.id}">${ic('coin', 15)} ${tr('تسجيل دفعة للمستثمر', 'Record investor payout')}</button>` : '');
  }
  if (i.note && ['rejected', 'declined'].includes(i.status)) extra += `<div class="note warn">${tr('السبب: ', 'Reason: ')}${esc(i.note)}</div>`;
  const docs = role !== 'owner' && i.documents?.length ? `<div class="docs">${i.documents.map(docLink).join('')}</div>` : '';
  return `<div class="bk"><div class="thumb">${art(i)}</div><div style="min-width:0;display:flex;flex-direction:column;gap:6px"><h3>${esc(i.model_ar)} ${i.year}</h3>
  <div class="meta"><span class="num">${i.ref}</span><span>${L(city(i.city).name)}</span><span class="num" dir="ltr">${esc(i.plate)}</span><span class="num">${Number(i.km).toLocaleString('en')} ${tr('كم', 'km')}</span><span>${tr('طلب المالك: ', 'Owner asks: ')}${termsOf(i)}</span><span class="num">${i.months} ${tr('شهور', 'months')}</span>${i.office && FEATURES.multiOffice ? `<span>${esc(L(i.office))}</span>` : ''}${i.owner ? `<span>${ic('user', 14)} ${esc(i.owner.name)} <span class="num" dir="ltr">${esc(i.owner.phone)}</span></span>` : ''}${i.contract_ref ? `<span class="num tagi">${i.contract_ref}</span>` : ''}</div>
  ${invSteps(i)}${docs}</div><div class="side">${pill(IST, i.status)}</div>${extra ? `<div style="grid-column:1/-1;display:flex;flex-direction:column;gap:10px">${extra}</div>` : ''}${actions ? `<div class="actions" style="grid-column:1/-1">${actions}</div>` : ''}</div>`;
}
export function ownerView() {
  if (S.tab === 'settings') return pageHead(tr('الإعدادات', 'Settings'), tr('حسابك واللغة وكلمة المرور.', 'Your account, language and password.')) + settingsView();
  const mine = S.investments, t = S.tab || (mine.length ? 'mine' : 'new');
  const act = mine.filter(i => i.status === 'active');
  const earned = act.reduce((s, i) => s + (i.earnings?.earned || 0), 0), paid = act.reduce((s, i) => s + (i.earnings?.paid || 0), 0);
  const head = `<div class="tiles"><div class="tile"><small>${tr('عربات بعقد ساري', 'Cars under contract')}</small><b class="num">${act.length}</b></div><div class="tile"><small>${tr('أرباحك', 'Earned')}</small><b class="num">${moneyH(earned)}</b></div><div class="tile"><small>${tr('استلمت', 'Received')}</small><b class="num">${moneyH(paid)}</b></div><div class="tile ${mine.some(i => i.status === 'offer') ? 'hot' : ''}"><small>${tr('عروض بانتظار ردّك', 'Offers awaiting you')}</small><b class="num">${mine.filter(i => i.status === 'offer').length}</b></div></div>`
    + tabs([['mine', 'عرباتي وطلباتي', 'My cars & requests', mine.filter(i => i.status === 'offer').length], ['new', 'استثمر عربية جديدة', 'Invest a new car']], t);
  if (t === 'new') return head + invForm();
  return head + (mine.length ? `<div class="list">${mine.map(i => invCard(i, 'owner')).join('')}</div>` : `<div class="empty"><h3>${tr('ما عندك طلبات لسه', 'No requests yet')}</h3><button class="btn" data-act="tab" data-v="new">${tr('استثمر عربيتك', 'Invest your car')}</button></div>`);
}
export function invForm() {
  const d = S.invDraft || (S.invDraft = { city: 'pzu', type: 'sedan', gear: 'auto', fuel: 'petrol', seats: 5, months: 6, model: 'share', fixed_amount: '', currency: 'SDG', docs: {}, errs: [] });
  const sel = (n, opts) => `<select data-inv="${n}">${opts.map(([v, l]) => opt(v, l, d[n])).join('')}</select>`;
  const inp = (n, type = 'text', extra = '') => `<input data-inv="${n}" type="${type}" value="${esc(d[n] ?? '')}" ${extra}>`;
  return `<div class="panel"><h3>${tr('بيانات العربية', 'Car details')}</h3>${errsBox(d.errs)}
  <div class="row">${field(tr('المدينة', 'City'), sel('city', CITIES.map(c => [c.id, L(c.name)])), 1)}${field(tr('الموديل', 'Model'), inp('model_ar', 'text', `placeholder="${tr('مثال: تويوتا كامري', 'e.g. Toyota Camry')}"`), 1)}${field(tr('سنة الصنع', 'Year'), inp('year', 'number', 'min="2010"'), 1)}</div>
  <div class="row">${field(tr('النوع', 'Type'), sel('type', Object.entries(TYPES).map(([k, v]) => [k, L(v)])), 1)}${field(tr('القير', 'Gearbox'), sel('gear', Object.entries(GEAR).map(([k, v]) => [k, L(v)])), 1)}${field(tr('الوقود', 'Fuel'), sel('fuel', Object.entries(FUEL).map(([k, v]) => [k, L(v)])), 1)}${field(tr('المقاعد', 'Seats'), inp('seats', 'number', 'min="2"'), 1)}</div>
  <div class="row">${field(tr('العداد (كم)', 'Mileage (km)'), inp('km', 'number', 'min="0"'), 1)}${field(tr('رقم اللوحة', 'Plate number'), inp('plate', 'text', 'dir="ltr"'), 1)}${field(tr('اللون', 'Colour'), inp('color', 'color'))}</div>
  <h3 class="sec">${tr('شروطك', 'Your terms')}</h3>
  <div class="row">${field(tr('المدة', 'Period'), sel('months', [[3, tr('٣ شهور', '3 months')], [6, tr('٦ شهور', '6 months')], [12, tr('سنة', '12 months')]]), 1)}${field(tr('طريقة الربح', 'How you earn'), sel('model', [['share', tr('نسبة من كل إيجار', 'Share of each rental')], ['fixed', tr('مبلغ شهري ثابت', 'Fixed monthly amount')]]), 1)}
  ${d.model === 'share' ? `<div class="field"><label>${tr('نسبتك من الإيجار', 'Your share of rent')}</label><div class="splitshow num">${tr('المالك', 'Owner')} <b>${(S.user?.owner_pct ?? S.admin.defaultPct ?? 80)}%</b> / ${tr('المجد', 'Al Majd')} <b>${Math.round((100 - (S.user?.owner_pct ?? S.admin.defaultPct ?? 80)) * 10) / 10}%</b></div></div>` : field(tr('المبلغ الشهري', 'Monthly amount'), inp('fixed_amount', 'number', 'min="1"'), 1) + field(tr('العملة', 'Currency'), sel('currency', Object.keys(CUR).map(k => [k, L(CUR[k])])), 1)}</div>
  <p class="note">${tr('نسبة التشغيل المعتمدة ٢٠٪ للمجد و٨٠٪ لك من قيمة الإيجار، ويمكن تعديلها لك بعد الاتفاق مع المجد. السائق والتوصيل للمجد. المجد يرسل لك عرض سعر الإيجار وتقدر تقبله أو ترفضه.', 'The standard split is 20% office / 80% owner of the rent; admin can agree a different split with you and the office. Driver and delivery fees go to the office. The office sends you a rent-price offer you can accept or refuse.')}</p>
  <h3 class="sec">${tr('المستندات', 'Papers')}</h3><div class="two">${['ownership', 'owner_id', 'car_photo'].map(k => uploadTile(k, d.docs[k])).join('')}</div>
  ${field(tr('ملاحظات (اختياري)', 'Notes (optional)'), `<textarea data-inv="note" rows="2">${esc(d.note || '')}</textarea>`)}
  <button class="btn" data-act="invsubmit" ${S.busy ? 'disabled' : ''}>${tr('أرسل الطلب للمراجعة', 'Send for review')}</button></div>`;
}
export async function submitInv() {
  const d = S.invDraft; d.errs = [];
  const miss = ['ownership', 'owner_id', 'car_photo'].filter(k => !d.docs[k]?.id);
  if (miss.length) { d.errs = miss.map(k => tr('أرفق ', 'Attach ') + L(DOCN[k])); return render(); }
  S.busy = true; render();
  try {
    const r = await api('POST', '/investments', { ...d, docs: undefined, errs: undefined, documents: miss.length ? [] : ['ownership', 'owner_id', 'car_photo'].map(k => d.docs[k].id) });
    toast(tr('تم إرسال الطلب ', 'Request sent ') + r.investment.ref); S.invDraft = null; S.tab = 'mine'; await loadFor('owner');
  } catch (e) { d.errs = errList(e); }
  S.busy = false; render();
}
export function contractSheet(i) {
  const o = i.offer;
  return `<div class="hd"><div><h2>${tr('عقد استثمار عربية', 'Car investment contract')}</h2><small class="num">${i.contract_ref} · ${fmtD(i.started_at)}</small></div><button class="x" data-act="close" aria-label="${tr('إغلاق', 'Close')}">${ic('x', 18)}</button></div>
  <div class="bd"><div class="contract">
  <h4>${tr('١. الأطراف', '1. Parties')}</h4><p>${tr('الطرف الأول (المالك)', 'First party (owner)')}: <b>${esc(i.owner?.name || S.user.name)}</b><br>${tr('الطرف الثاني (المجد لتأجير السيارات)', 'Second party (office)')}: <b>${esc(L(i.office))}</b><br>${tr('المنصة الوسيطة', 'Platform')}: ${tr('المجد لتأجير السيارات', 'Al Majd Car Rental')}</p>
  <h4>${tr('٢. العربية', '2. The car')}</h4><p class="num">${esc(i.model_ar)} ${i.year} · ${tr('لوحة', 'plate')} <span dir="ltr">${esc(i.plate)}</span> · ${tr('العداد عند التسليم', 'odometer at handover')} ${Number(i.km).toLocaleString('en')} ${tr('كم', 'km')}</p>
  <h4>${tr('٣. العائد المالي', '3. Earnings')}</h4><p>${offerText(o)}. ${o.model === 'share' ? tr('نسبة التشغيل: المجد ' + Math.round((100 - o.share_pct) * 10) / 10 + '٪ والمالك ' + o.share_pct + '٪ من قيمة الإيجار، وتبقى أجرة السائق والتوصيل للمجد. تُثبَّت النسبة في كل حجز وقت إنشائه، وأي تعديل متفق عليه يتم عبر الإدارة ويسري على الحجوزات الجديدة. يُدفع نصيب المالك بعد اكتمال الحجوزات.', 'Operating split: office ' + Math.round((100 - o.share_pct) * 10) / 10 + '% and owner ' + o.share_pct + '% of the rent; driver and delivery fees stay with the office. The split is fixed in each booking when made; any agreed change is made by admin and applies to new bookings. The owner’s share is paid after bookings complete.') : tr('يُدفع المبلغ الشهري في نهاية كل شهر.', 'The monthly amount is paid at the end of each month.')}</p>
  <h4>${tr('٤. المدة', '4. Term')}</h4><p class="num">${i.months} ${tr('شهور تبدأ من', 'months starting')} ${fmtD(i.started_at)}.</p>
  <h4>${tr('٥. التزامات المجد', '5. Office duties')}</h4><p>${tr('التشغيل والصيانة الدورية والتحقق من هوية المستأجرين، وإبلاغ المالك بأي حادث خلال ٢٤ ساعة.', 'Operation, routine maintenance, checking renters’ identity, and telling the owner of any incident within 24 hours.')}</p>
  <div class="sig"><div><small>${tr('المالك', 'Owner')}</small><b>✓ ${tr('وافق إلكترونياً', 'Accepted digitally')}</b></div><div><small>${tr('المجد', 'Al Majd')}</small><b>✓ ${tr('أرسل العرض', 'Made the offer')}</b></div></div>
  </div></div><div class="ft"><span></span><button class="btn ghost" data-act="print">${tr('طباعة', 'Print')}</button></div>`;
}
