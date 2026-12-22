// Booking sheet: trip details → identity papers → review → sent.
import { L, esc, tr } from './js-core-i18n.js';
import { addDays, dayWord, daysBetween, fmtD, money, moneyH, today } from './js-core-format.js';
import { DOCN, FUEL, GEAR, NEEDS, TYPES } from './js-core-labels.js';
import { S, toSDG } from './js-core-state.js';
import { api, errList, loadFor } from './js-core-api.js';
import { art, city, errsBox, field, ic, opt, toast, uploadTile } from './js-ui-components.js';
import { offerOn } from './js-views-customer.js';
import { openAuth } from './js-views-auth.js';
import { render } from './js-app-render.js';

export function openBooking(carId) {
  const c = S.cars.find(x => x.id === carId); if (!c) return;
  if (!S.user) { S.afterAuth = { book: carId }; return openAuth('login'); }
  if (S.user.role !== 'customer') return toast(tr('الحجز متاح لحسابات العملاء فقط', 'Booking is for customer accounts only'), true);
  S.modal = { type: 'book', car: c, step: 0, errs: [], d: { start_date: S.search.from, end_date: S.search.to, delivery: S.search.deliveryCity && S.search.deliveryCity !== c.city ? 'address' : 'office', delivery_city: S.search.deliveryCity || c.city, address: '', with_driver: false, residency: 'abroad', full_name: S.user.name || '', passport_no: '', docs: {} } };
  render();
}
export function quoteOf(c, d) {
  const days = Math.max(0, daysBetween(d.start_date, d.end_date));
  const w = c.price_week || c.price_day * 7, m = c.price_month || c.price_day * 30;
  const base = days >= 30 ? m / 30 * days : days >= 7 ? w / 7 * days : c.price_day * days;
  const driver = d.with_driver ? c.driver_fee * days : 0, deliv = d.delivery === 'airport' ? c.airport_fee : d.delivery === 'address' ? c.delivery_fee : 0;
  const away = d.delivery_city && d.delivery_city !== c.city ? +(S.cityFees[d.delivery_city] || 0) : 0; // delivery to another city, in pounds
  const off = offerOn(c, d.start_date); // offer: discount on the rent only
  const k = x => toSDG(x, c.currency), r = { days, base: k(base * (1 - off / 100)), full: k(base), off, driver: k(driver), deliv: k(deliv) + away };
  r.total = r.base + r.driver + r.deliv; return r;
}
// Where the customer gets the car: at the office, delivered in the office's city, or delivered to another city (fee per city).
// The exact location is optional — the office calls to agree it.
function deliveryFields(c, d) {
  const home = c.city, to = d.delivery_city || home, away = to !== home, tc = city(to);
  const cities = [home, ...Object.keys(S.cityFees || {}).filter(k => k !== home)];
  const fee = away ? +(S.cityFees[to] || 0) : 0;
  const opts = (away ? '' : opt('office', tr('أستلمها من مقر المجد', 'Pick up at Al Majd'), d.delivery))
    + opt('address', (away ? tr('توصيل إلى ', 'Delivery to ') + L(tc.name) : tr('توصيل داخل ', 'Delivery within ') + L(tc.name)) + ` (+${money(toSDG(c.delivery_fee, c.currency) + fee)})`, d.delivery)
    + (tc.airport ? opt('airport', tr('في ', 'At ') + L(tc.airport) + ` (+${money(toSDG(c.airport_fee, c.currency) + fee)})`, d.delivery) : '');
  return `<div class="row">${field(tr('مدينة الاستلام', 'City'), `<select data-d="delivery_city">${cities.map(k => opt(k, L(city(k).name) + (k === home ? ' — ' + tr('مقر المجد', 'Al Majd') : ` (+${money(S.cityFees[k])})`), to)).join('')}</select>`, 1, '', away ? tr('رسوم توصيل لمدينة أخرى تُضاف للحجز', 'A delivery fee to another city is added') : '')}
   ${field(tr('طريقة الاستلام', 'How you get the car'), `<select data-d="delivery">${opts}</select>`, 1)}</div>
   ${d.delivery !== 'office' ? field(tr('الموقع أو العنوان', 'Location or address'), `<input value="${esc(d.address)}" data-d="address" placeholder="${tr('الحي، أقرب معلم أو رابط الموقع', 'District, landmark or a map link')}">`, 0, '', tr('اختياري — فريق المجد يتواصل معك لتحديد مكان التسليم', 'Optional — Al Majd will call you to agree the place')) : ''}`;
}
// Car photos in a swipeable strip at the top of the booking sheet
export function gallery(c) {
  if (!c.photos?.length) return `<div class="gal one">${art(c)}</div>`;
  return `<div class="gal" tabindex="0" aria-label="${tr('صور العربية', 'Car photos')}">${c.photos.map((p, i) => `<img src="fleet.jpg" alt="${esc(L(c))} ${i + 1}" ${i ? 'loading="lazy"' : ''}>`).join('')}</div>${c.photos.length > 1 ? `<p class="galhint num">${c.photos.length} ${tr('صور — اسحب للمزيد', 'photos — swipe for more')}</p>` : ''}`;
}
// Car card: photos, details, price for the chosen dates, and the Book now button.
export function carSheet(m) {
  const c = S.cars.find(x => x.id === m.id); if (!c) return '';
  const off = offerOn(c, S.search.from), nd = Math.max(1, daysBetween(S.search.from, S.search.to));
  const q = quoteOf(c, { start_date: S.search.from, end_date: S.search.to, with_driver: false, delivery: 'office', delivery_city: c.city });
  const sp = (k, v) => `<div class="cs-spec"><small>${k}</small><b>${v}</b></div>`;
  return `<div class="hd"><div><h2>${esc(L(c))} <span class="num cs-year">${c.year}</span></h2></div><button class="x" data-act="close" aria-label="${tr('إغلاق', 'Close')}">${ic('x', 18)}</button></div>
  <div class="sheetform"><div class="bd carsheet">${gallery(c)}
   <div class="cs-tags"><span class="cs-tag">${L(TYPES[c.type])}</span>${off ? `<span class="cs-tag hot">${c.offer.label ? esc(c.offer.label) + ' · ' : ''}−<span class="num">${off}%</span></span>` : ''}${c.busy ? `<span class="cs-tag bad">${tr('محجوزة في تواريخك', 'Booked on your dates')}</span>` : ''}</div>
   <div class="cs-specs">${sp(tr('ناقل الحركة', 'Gearbox'), L(GEAR[c.gear]))}${sp(tr('المقاعد', 'Seats'), `<span class="num">${c.seats}</span>`)}${sp(tr('الوقود', 'Fuel'), L(FUEL[c.fuel]))}${c.km ? sp(tr('الممشى', 'Mileage'), `<span class="num">${Number(c.km).toLocaleString('en')}</span> ${tr('كم', 'km')}`) : ''}${sp(tr('الموديل', 'Year'), `<span class="num">${c.year}</span>`)}${sp(tr('المدينة', 'City'), L(city(c.city).name))}</div>
   <div class="cs-price"><div><small>${tr('السعر لليوم', 'Price per day')}</small><b class="num">${off ? `<s class="was">${moneyH(c.price_day_sdg)}</s> ` : ''}${moneyH(Math.round(c.price_day_sdg * (1 - off / 100)))}</b></div>
    ${c.price_week_sdg ? `<div><small>${tr('الأسبوع', 'Per week')}</small><b class="num">${moneyH(c.price_week_sdg)}</b></div>` : ''}${c.price_month_sdg ? `<div><small>${tr('الشهر', 'Per month')}</small><b class="num">${moneyH(c.price_month_sdg)}</b></div>` : ''}</div>
   <p class="cs-total">${tr('إجمالي تقريبي لـ', 'Estimated total for')} <b class="num">${nd}</b> ${dayWord(nd)} <span class="num">(${fmtD(S.search.from)} ← ${fmtD(S.search.to)})</span>: <b class="num">${moneyH(q.total)}</b></p></div>
  <div class="ft"><button class="btn ghost" type="button" data-act="close">${tr('إغلاق', 'Close')}</button>${c.busy ? `<button class="btn" type="button" disabled>${tr('غير متاحة بتواريخك', 'Not free on your dates')}</button>` : `<button class="btn" type="button" data-act="book" data-v="${c.id}">${tr('احجز الآن', 'Book now')}</button>`}</div></div>`;
}
export function bookSheet(m) {
  const c = m.car, d = m.d, q = quoteOf(c, d), cy = city(c.city);
  const need = NEEDS[d.residency];
  const titles = [tr('تفاصيل المشوار', 'Trip details'), tr('التحقق من الهوية', 'Identity check'), tr('مراجعة وتأكيد', 'Review & confirm')];
  const sum = `<div class="sum num"><div><span>${tr('إيجار', 'Rental')} ${q.days} ${dayWord(q.days)}${q.off ? ` <span class="ribbon in">−${q.off}%</span>` : ''}</span><span>${q.off ? `<s class="was">${moneyH(q.full)}</s> ` : ''}${moneyH(q.base)}</span></div>${q.driver ? `<div><span>${tr('سائق', 'Driver')}</span><span>${moneyH(q.driver)}</span></div>` : ''}${q.deliv ? `<div><span>${tr('توصيل', 'Delivery')}</span><span>${moneyH(q.deliv)}</span></div>` : ''}<div class="tot"><span>${tr('الإجمالي', 'Total')}</span><span>${moneyH(q.total)}</span></div></div>`;
  let bd = '';
  if (m.step === 3) {
    bd = `<div class="done"><div class="seal"><i>${ic('check', 30)}</i></div><h2>${tr('تم إرسال طلبك', 'Request sent')}</h2><p class="num">${tr('رقم الحجز', 'Booking no.')} <b>${m.ref}</b></p><p>${tr('فريق المجد بيراجع مستنداتك ويؤكد الحجز. تقدر تتابع الحالة من «حجوزاتي». الدفع عند استلام العربية.', 'The Al Majd team will review your papers and confirm. Follow the status under “My bookings”. You pay when you receive the car.')}</p><button class="btn" data-act="gomine">${tr('حجوزاتي', 'My bookings')}</button></div>`;
  } else if (m.step === 0) {
    bd = gallery(c) + `<div class="kv"><div><small>${tr('العربية', 'Car')}</small><b>${esc(L(c))} ${c.year}</b></div><div><small>${tr('المدينة', 'City')}</small><b>${L(cy.name)}</b></div><div><small>${tr('سعر اليوم', 'Per day')}</small><b class="num">${moneyH(c.price_day_sdg)}</b></div></div>
    <div class="row">${field(tr('الاستلام', 'Pick-up'), `<input type="date" min="${today()}" value="${d.start_date}" data-d="start_date">`, 1)}${field(tr('الإرجاع', 'Return'), `<input type="date" min="${addDays(d.start_date, 1)}" value="${d.end_date}" data-d="end_date">`, 1)}</div>
    ${deliveryFields(c, d)}
    <label class="check"><input type="checkbox" data-d="with_driver" ${d.with_driver ? 'checked' : ''}><b>${tr('مع سائق', 'With a driver')}</b><span class="num">+${moneyH(toSDG(c.driver_fee, c.currency))}/${tr('يوم', 'day')}</span></label>${sum}`;
  } else if (m.step === 1) {
    bd = `${field(tr('الاسم كما في الجواز', 'Name as in passport'), `<input value="${esc(d.full_name)}" data-d="full_name" autocomplete="name">`, 1)}
    <div class="row">${field(tr('نوع العميل', 'Customer type'), `<select data-d="residency">${opt('abroad', tr('مغترب (مقيم خارج السودان)', 'Expatriate (lives abroad)'), d.residency)}${opt('sd', tr('أفراد (داخل السودان)', 'Individual (in Sudan)'), d.residency)}</select>`, 1)}${field(d.residency === 'sd' ? tr('الرقم الوطني أو الجواز', 'National ID or passport no.') : tr('رقم الجواز', 'Passport number'), `<input value="${esc(d.passport_no)}" data-d="passport_no" dir="ltr" autocomplete="off">`, 1)}${d.residency === 'abroad' ? field(tr('تاريخ انتهاء الإقامة', 'Residence permit expiry'), `<input type="date" value="${esc(d.residence_expiry || '')}" data-d="residence_expiry">`, 1) : ''}</div>
    <p class="note">${d.residency === 'sd' ? tr('أفراد: شيك ضمان + خطاب من الشركة التي يعمل بها العميل.', 'Individuals: a guarantee cheque + a letter from the employer.') : tr('مغترب: الجواز + إقامة سارية حتى تاريخ إرجاع العربية.', 'Expatriates: passport + a residence permit valid until the return date.')}</p>
    <div class="two">${need.map(k => uploadTile(k, d.docs[k])).join('')}</div>`;
  } else {
    bd = gallery(c) + `<div class="kv"><div><small>${tr('العربية', 'Car')}</small><b>${esc(L(c))} ${c.year}</b></div><div><small>${tr('التواريخ', 'Dates')}</small><b class="num">${fmtD(d.start_date)} ← ${fmtD(d.end_date)}</b></div><div><small>${tr('الاسم', 'Name')}</small><b>${esc(d.full_name)}</b></div><div><small>${tr('المستندات', 'Papers')}</small><b>${need.filter(k => d.docs[k]?.id).length}/${need.length}</b></div></div>${sum}<p class="note">${tr('المبلغ بالجنيه السوداني، ويُدفع عند استلام العربية.', 'Amount in Sudanese pounds, paid when you receive the car.')}</p>
    <p class="note good">${ic('shield', 15)} ${tr('مستنداتك تظهر فقط لفريق المجد، ورقم جوازك يظهر مخفياً جزئياً.', 'Your papers are seen only by the Al Majd team; your passport number is partly hidden.')}</p>`;
  }
  const ft = m.step === 3 ? '' : `<div class="ft">${m.step ? `<button class="btn ghost" data-act="bstep" data-v="-1">${tr('رجوع', 'Back')}</button>` : '<span></span>'}<button class="btn" data-act="bstep" data-v="1" ${S.busy ? 'disabled' : ''}>${m.step === 2 ? tr('أرسل طلب الحجز', 'Send booking request') : tr('التالي', 'Next')}</button></div>`;
  return `<div class="hd"><div><h2>${m.step === 3 ? tr('تم', 'Done') : titles[m.step]}</h2>${m.step < 3 ? `<div class="wiz">${[0, 1, 2].map(i => `<span class="${i <= m.step ? 'on' : ''}"></span>`).join('')}</div>` : ''}</div><button class="x" data-act="close" aria-label="${tr('إغلاق', 'Close')}">${ic('x', 18)}</button></div>
  <div class="bd">${errsBox(m.errs)}${bd}</div>${ft}`;
}
export async function bookStep(dir) {
  const m = S.modal, d = m.d;
  m.errs = [];
  if (dir < 0) { m.step--; return render(); }
  if (m.step === 0) {
    if (!(d.start_date >= today())) m.errs.push(tr('تاريخ الاستلام غير صحيح', 'Pick-up date is not valid'));
    if (!(d.end_date > d.start_date)) m.errs.push(tr('الإرجاع بعد الاستلام', 'Return must be after pick-up'));
  } else if (m.step === 1) {
    if (d.full_name.trim().split(/\s+/).length < 3) m.errs.push(tr('الاسم ثلاثي على الأقل كما في الجواز', 'At least 3 names as in passport'));
    if (!/^[A-Za-z0-9]{6,15}$/.test(d.passport_no.trim())) m.errs.push(d.residency === 'sd' ? tr('رقم الهوية غير صحيح', 'ID number is not valid') : tr('رقم الجواز غير صحيح', 'Passport number is not valid'));
    if (d.residency === 'abroad' && !d.residence_expiry) m.errs.push(tr('اكتب تاريخ انتهاء الإقامة', 'Enter the residence permit expiry'));
    else if (d.residency === 'abroad' && d.residence_expiry < d.end_date) m.errs.push(tr('الإقامة يجب أن تكون سارية حتى تاريخ الإرجاع', 'Residence permit must be valid until the return date'));
    const need = NEEDS[d.residency];
    need.filter(k => !d.docs[k]?.id).forEach(k => m.errs.push(tr('أرفق ', 'Attach ') + L(DOCN[k])));
  } else if (m.step === 2) {
    const need = NEEDS[d.residency];
    S.busy = true; render();
    try {
      const r = await api('POST', '/bookings', { car_id: m.car.id, start_date: d.start_date, end_date: d.end_date, delivery: d.delivery, delivery_city: d.delivery_city, address: d.address, with_driver: d.with_driver, residency: d.residency, residence_expiry: d.residence_expiry || null, full_name: d.full_name.trim(), passport_no: d.passport_no.trim(), documents: need.map(k => d.docs[k].id) });
      m.ref = r.booking.ref; m.step = 3; loadFor('customer').then(render);
    } catch (e) { m.errs = errList(e); }
    S.busy = false; return render();
  }
  if (!m.errs.length) m.step++;
  render();
}
