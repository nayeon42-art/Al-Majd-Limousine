// Customer and guest screens: search, car cards, my bookings. bookingCard is shared with the office view.
import { settingsView } from '../views/settings.js';
import { logoMark } from '../ui/brand.js';
import { L, esc, tr } from '../core/i18n.js';
import { addDays, dayWord, daysBetween, fmtD, moneyH, today } from '../core/format.js';
import { BST, CTYPE, FUEL, GEAR, TYPES } from '../core/labels.js';
import { S } from '../core/state.js';
import { CITIES, FLAG } from '../ui/visuals.js';
import { art, city, docLink, ic, opt, pageHead, pill, tabs } from '../ui/components.js';

export function heroBlock() {
  const s = S.search, cy = city(s.city), free = S.cars.filter(c => !c.busy).length;
  // one office (Al Majd, or an office's own page): no city filter — the customer may pick where to receive the car instead
  const one = !!(S.single || S.lock), home = S.officePage?.city || S.single?.city;
  const where = one ? `<div class="field"><label for="s-dc">${tr('وين تستلم؟', 'Where to receive?')}</label><select id="s-dc" data-search="deliveryCity">${opt(home, L(city(home).name) + ' — ' + tr('مقر المجد', 'Al Majd'), s.deliveryCity || home)}${Object.keys(S.cityFees || {}).filter(k => k !== home).map(k => opt(k, L(city(k).name) + ' — ' + tr('توصيل', 'delivery'), s.deliveryCity)).join('')}</select></div>`
    : `<div class="field"><label for="s-city">${tr('المدينة', 'City')}</label><select id="s-city" data-search="city">${CITIES.map(c => opt(c.id, L(c.name), s.city)).join('')}</select></div>`;
  const band = `<div class="searchbar">
   ${where}
   <div class="field"><label for="s-from">${tr('الاستلام', 'Pick-up')}</label><input id="s-from" type="date" min="${today()}" value="${s.from}" data-search="from"></div>
   <div class="field"><label for="s-to">${tr('الإرجاع', 'Return')}</label><input id="s-to" type="date" min="${addDays(s.from, 1)}" value="${s.to}" data-search="to"></div>
   <button class="btn" data-act="search">${tr('ابحث', 'Search')}</button></div>`;
  if (S.officePage) return officeHero(S.officePage, band, free);
  const sub = S.single ? tr('المجد لتأجير السيارات · الخرطوم بحري. توصيل للمطار وكل المدن، والدفع عند الاستلام.', 'Al Majd Car Rental · Khartoum Bahri. Airport and city delivery, pay on pickup.') : tr('احجز عربية من مكاتب موثّقة في السودان، بأسعار واضحة وعقد إلكتروني.', 'Book a car from verified offices in Sudan, with clear prices and an e-contract.');
  return `<section class="hero3" id="top"><span class="hvslot"></span><div class="hshade"></div>
  <div class="wrap hin"><div class="hcopy"><span class="badge"><i></i>${tr('طريقك الآمن', 'Your safe road')}</span>
   <h1>${tr('استأجر عربيتك في السودان <em>بسهولة وأمان</em>', 'Rent your car in Sudan <em>easily and safely</em>')}</h1>
   <p>${sub}</p>
   <div class="hcta"><a class="btn" href="#cars">${tr('تصفح العربات', 'Browse cars')} ${ic('arrow', 17)}</a><a class="btn line" href="#cta">${tr('تواصل معنا', 'Contact us')}</a></div></div>
   <div class="finder"><div class="flabel">${ic('search', 16)} ${tr('احجز سيارتك', 'Book your car')}</div>${band}</div></div></section>`;
}
// Office share page header: logo, name, description, city — and nothing that leads to other offices.
function officeHero(o, band, free) {
  return `<section class="officehero"><div class="ohead">${o.has_logo ? `<img class="ologo" src="/api/offices/${o.slug}/logo" alt="">` : `<div class="ologo">${logoMark(60)}</div>`}
   <div><h1>${esc(L(o))}</h1><p class="ocity">${FLAG(16)} ${L(city(o.city).name)} · <span class="num">${free}</span> ${tr('سيارة متاحة', 'cars available')}</p>${o.description ? `<p class="odesc">${esc(o.description)}</p>` : ''}</div></div>
   <div class="osearch">${band}</div></section>`;
}
// The offer applies when the trip starts on or before the offer's last day.
export const offerOn = (c, start) => c.offer && (!c.offer.to || start <= c.offer.to) ? c.offer.pct : 0;
export function carCard(c) {
  const days = Math.max(1, daysBetween(S.search.from, S.search.to)), off = offerOn(c, S.search.from);
  const pic = c.photos?.length ? `<img src="img/fleet.jpg" alt="${esc(L(c))}" loading="lazy">` : art(c);
  return `<article class="car ${c.busy ? 'busy' : ''}"><div class="photo ${c.photos?.length ? 'real' : ''}" data-act="carview" data-v="${c.id}" role="button" tabindex="0" aria-label="${esc(L(c))}">${pic}<span class="tag">${L(TYPES[c.type])}</span>${off ? `<span class="ribbon">${c.offer.label ? esc(c.offer.label) + ' · ' : ''}−<span class="num">${off}%</span></span>` : ''}${c.photos?.length > 1 ? `<span class="pcount num">${c.photos.length} ${tr('صور', 'photos')}</span>` : ''}</div>
  <div class="body"><h3 data-act="carview" data-v="${c.id}">${esc(L(c))} <span class="num" style="color:var(--muted);font-weight:500">${c.year}</span></h3>
  <div class="office"><span class="verified">✓ ${S.officePage ? esc(L(S.officePage)) : tr('المجد لتأجير السيارات', 'Al Majd Car Rental')}</span> · ${L(city(c.city).name)}</div>
  <div class="specs"><span class="spec">${L(GEAR[c.gear])}</span><span class="spec num">${c.seats} ${tr('مقاعد', 'seats')}</span><span class="spec">${L(FUEL[c.fuel])}</span>${c.km ? `<span class="spec num">${Number(c.km).toLocaleString('en')} ${tr('كم', 'km')}</span>` : ''}</div>
  <div class="price"><div>${off ? `<s class="num was">${moneyH(c.price_day_sdg)}</s> ` : ''}<b class="num">${moneyH(Math.round(c.price_day_sdg * (1 - off / 100)))}</b> <small>/ ${tr('يوم', 'day')}</small>${c.currency !== 'SDG' ? `<small class="num" style="display:block;color:var(--muted)">≈ ${moneyH(c.price_day, c.currency)}</small>` : ''}${days >= 7 && c.price_week_sdg ? `<small class="num" style="display:block">${tr('أسبوع', 'week')} ${moneyH(c.price_week_sdg)}</small>` : ''}</div>
  ${c.busy ? `<span class="pill st-rejected">${tr('محجوزة في تواريخك', 'Booked on your dates')}</span>` : `<button class="btn sm" data-act="book" data-v="${c.id}">${tr('احجز', 'Book')}</button>`}</div></div></article>`;
}
export const RAW = '<!--raw-->';
export const SHOW_FIRST = 5;
// Moving ad strip: one available car at a time, name + price + a button that opens its card.
function rotator(list) {
  const pool = list.filter(c => !c.busy).slice(0, 8), cars = pool.length ? pool : list.slice(0, 8);
  if (!cars.length) return '';
  const on = (S.rot || 0) % cars.length;
  return `<div class="rot" data-rot aria-roledescription="carousel" aria-label="${tr('سيارات متاحة', 'Available cars')}"><div class="rotstage">${cars.map((c, i) => {
    const off = offerOn(c, S.search.from), pic = c.photos?.length ? `<img src="img/fleet.jpg" alt="" loading="lazy">` : art(c);
    return `<div class="rslide ${i === on ? 'on' : ''}" ${i === on ? '' : 'aria-hidden="true"'}><span class="rthumb">${pic}</span><div class="rinfo"><small class="rk">${off ? tr('عرض خاص', 'Special offer') + ' · −' + off + '%' : tr('سيارة متاحة', 'Available now')}</small><b class="rname">${esc(L(c))}</b><span class="rprice">${moneyH(Math.round(c.price_day_sdg * (1 - off / 100)))} <small>/ ${tr('يوم', 'day')}</small></span></div><button class="btn sm" data-act="carview" data-v="${c.id}" ${i === on ? '' : 'tabindex="-1"'}>${tr('عرض السيارة', 'View car')}</button></div>`;
  }).join('')}</div>${cars.length > 1 ? `<div class="rdots">${cars.map((c, i) => `<button class="rdot ${i === on ? 'on' : ''}" data-act="rot" data-v="${i}" aria-label="${i + 1}"></button>`).join('')}</div>` : ''}</div>`;
}
export function browse() {
  const chip = (k, l) => `<button class="chip" data-act="type" data-v="${k}" aria-pressed="${S.search.type === k}">${l}</button>`;
  const list = S.cars, nd = daysBetween(S.search.from, S.search.to);
  const promo = (!S.user || S.user.role === 'customer') && !S.lock ? `<div class="promo"><div>${ic('coin', 22)}</div><div><b>${tr('عندك عربية واقفة؟ خليها تشتغل ليك', 'Got a car sitting idle? Put it to work')}</b><span>${S.single ? tr(`سلّمها للمجد بعقد إلكتروني، وخذ ${S.admin.defaultPct || 80}٪ من الإيجار أو مبلغ شهري ثابت.`, `Place it with Al Majd under a digital contract and earn ${S.admin.defaultPct || 80}% of the rent or a fixed monthly amount.`) : tr('سلّمها للمجد بعقد إلكتروني، وخذ نسبة من الإيجار أو مبلغ شهري ثابت.', 'Place it with Al Majd under a digital contract and earn a share of the rent or a fixed monthly amount.')}</span></div><button class="btn ochre sm" data-act="auth" data-v="owner">${tr('سجّل كمالك', 'Join as owner')}</button></div>` : '';
  const shown = S.showAll ? list : list.slice(0, SHOW_FIRST);
  const grid = list.length ? `<div class="grid ${S.showAll ? 'all' : 'few'}">${shown.map(carCard).join('')}</div>${list.length > SHOW_FIRST ? `<div class="more"><button class="btn" data-act="showall">${S.showAll ? tr('عرض أقل', 'Show less') : tr('عرض الكل', 'Show all') + ` (${list.length})`}</button></div>` : ''}` : `<div class="empty"><h3>${tr('لا توجد عربات في هذه المدينة حالياً', 'No cars in this city right now')}</h3><p>${tr('جرّب مدينة أخرى أو نوعاً آخر.', 'Try another city or type.')}</p></div>`;
  const head = `<div class="sh"><div><span class="eyebrow">${tr('أسطول المجد', 'Our fleet')}</span><h2>${tr('السيارات <em>المتاحة</em>', 'Available <em>cars</em>')}</h2></div><span class="result-note num">${list.length} ${tr('عربية', 'cars')} · ${nd} ${dayWord(nd)}</span></div>
   ${S.officePage ? '' : rotator(list)}
   <div class="toolbar"><div class="chips">${chip('all', tr('الكل', 'All'))}${Object.keys(TYPES).map(k => chip(k, L(TYPES[k]))).join('')}</div></div>`;
  // office share page (/o/<slug>): the plain layout, no landing sections
  if (S.officePage) return heroBlock() + promo + head + grid;
  const feats = [['coin', tr('الدفع عند الاستلام', 'Pay on pickup'), tr('ما في دفع مقدم، تدفع لما تستلم عربيتك.', 'No upfront payment. Pay when you collect the car.')],
    ['plane', tr('توصيل للمطار والمدن', 'Airport & city delivery'), tr('نستلمك من المطار أو نوصّل العربية لعنوانك.', 'We meet you at the airport or deliver to your address.')],
    ['wheel', tr('سائق عند الطلب', 'Driver on request'), tr('أضف سائقاً لرحلتك وقت الحجز.', 'Add a driver to your trip when you book.')],
    ['shield', tr('بياناتك محمية', 'Your data is private'), tr('مستنداتك لا تظهر إلا لفريق المجد.', 'Your papers are seen only by the Al Majd team.')]];
  const cities = 1 + Object.keys(S.cityFees || {}).filter(k => k !== (S.single?.city)).length;
  const stats = [[list.length, tr('عربية متاحة بتواريخك', 'cars free on your dates')], [cities, tr(cities === 1 ? 'مدينة' : 'مدن للتوصيل', cities === 1 ? 'city' : 'delivery cities')], [3, tr('طرق للاستلام', 'ways to pick up')]];
  return RAW + heroBlock() + `
  <section class="blk wrap" id="cars">${head}${grid}${promo}</section>
  <section class="blk why" id="why"><img class="whybg" src="media/rear.webp" alt="" loading="lazy" width="1074" height="1228"><div class="whyshade"></div>
   <div class="wrap whyin"><div class="wcopy"><span class="eyebrow">${tr('لماذا المجد', 'Why Al Majd')}</span><h2>${tr('رحلتك <em>أسهل</em> معنا', 'Your trip, <em>made easy</em>')}</h2>
   <p>${tr('أسعار بالجنيه السوداني قبل الحجز، وعقد واضح، واستلام يناسبك.', 'Prices in Sudanese pounds before you book, a clear contract, and pickup that suits you.')}</p></div>
   <div class="ftiles">${feats.map(([i, t, d]) => `<div class="ftile"><span class="fic">${ic(i, 24)}</span><b>${t}</b><small>${d}</small></div>`).join('')}</div></div></section>
  <section class="about" id="about"><div class="wrap aboutin"><div class="aimg"><img src="media/fleet3.webp" alt="${tr('عربيات المجد', 'Al Majd cars')}" loading="lazy" width="1400" height="1400"></div>
   <div class="acopy"><span class="eyebrow">${tr('من نحن', 'About us')}</span><h2>${tr('أكثر من مجرد <em>تأجير</em>', 'More than just <em>a rental</em>')}</h2>
   <p>${tr('نربطك بمكتب موثّق في السودان: تختار عربيتك، تحجز أونلاين، وتستلمها من المقر أو المطار أو عند بابك. وإذا عندك عربية، نشغّلها ليك بعقد إلكتروني.', 'We connect you to a verified office in Sudan: pick your car, book online and collect it at the office, the airport or your door. Own a car? We run it for you under an e-contract.')}</p>
   <div class="stats">${stats.map(([n, t]) => `<div><b class="num">${n}</b><small>${t}</small></div>`).join('')}</div>
   <a class="btn" href="#cars">${tr('تصفح العربات', 'Browse cars')} ${ic('arrow', 17)}</a></div></div></section>
  <section class="wrap blk cta"><div class="ctain"><div><span class="eyebrow">${tr('تواصل معنا', 'Get in touch')}</span><h2>${tr('جاهز تحجز عربيتك؟', 'Ready to book your car?')}</h2><p>${tr('كلمنا واتساب أو اتصال وبنرد عليك، أو احجز أونلاين في دقيقة.', 'Message or call us, or book online in a minute.')}</p></div>
   <div class="cways"><a href="https://wa.me/249906666089" rel="noopener">${ic('chat', 18)}<span><small>${tr('واتساب', 'WhatsApp')}</small><b class="num" dir="ltr">0906666089</b></span></a><a href="tel:+249998828843">${ic('phone', 18)}<span><small>${tr('اتصال', 'Call')}</small><b class="num" dir="ltr">0998828843</b></span></a><a href="#cta">${ic('pin', 18)}<span><small>${tr('موقعنا', 'Location')}</small><b>${tr('بحري، الحفايا مربع ٧', 'Bahri, Al Hafaya sq. 7')}</b></span></a></div>
   <a class="btn" href="#cta">${tr('تواصل معنا', 'Contact us')} ${ic('arrow', 17)}</a></div></section>`;
}
export function bookingCard(b, forOffice) {
  const flow = forOffice ? { pending: [['confirmed', 'قبول', 'Accept', ''], ['rejected', 'رفض', 'Reject', 'danger']], confirmed: [['out', 'تم التسليم للعميل', 'Handed over', ''], ['cancelled', 'إلغاء', 'Cancel', 'ghost']], out: [['done', 'استلمنا العربية', 'Car returned', '']] }[b.status]
    : { pending: [['cancelled', 'إلغاء الطلب', 'Cancel request', 'ghost']], confirmed: [['cancelled', 'إلغاء الحجز', 'Cancel booking', 'ghost']] }[b.status];
  const away = b.delivery_city && b.delivery_city !== b.car.city ? ' · ' + L(city(b.delivery_city).name) : '';
  const deliv = ({ office: tr('من مقر المجد', 'At Al Majd'), airport: tr('في المطار', 'At the airport'), address: tr('توصيل', 'Delivery') + (b.address ? ': ' + esc(b.address) : '') }[b.delivery]) + away;
  const steps = ['pending', 'confirmed', 'out', 'done'], k = steps.indexOf(b.status);
  return `<div class="bk"><div class="thumb">${art(b.car)}</div><div style="min-width:0;display:flex;flex-direction:column;gap:6px"><h3>${esc(L(b.car))} ${b.car.year}</h3>
  <div class="meta"><span class="num">${b.ref}</span><span class="num">${fmtD(b.start_date)} ← ${fmtD(b.end_date)}</span><span class="num">${b.days} ${dayWord(b.days)}</span><span>${deliv}</span>${b.with_driver ? `<span>${tr('مع سائق', 'With driver')}</span>` : ''}<span>${L(city(b.car.city).name)}</span></div>
  ${forOffice ? `<div class="meta"><span>${ic('user', 14)} <b>${esc(b.customer.name)}</b></span><span class="num" dir="ltr">${esc(b.customer.phone)}</span><span>${b.residency === 'sd' ? tr('هوية', 'ID') : tr('جواز', 'Passport')} <span class="num" dir="ltr">${esc(b.customer.passport)}</span></span><span>${L(CTYPE[b.residency])}</span>${b.residence_expiry ? `<span>${tr('الإقامة حتى', 'Residence until')} <span class="num">${fmtD(b.residence_expiry)}</span></span>` : ''}${b.source === 'office' ? `<span class="tagi">${tr('حجز يدوي', 'Walk-in')}</span>` : ''}</div>
  <div class="meta num"><span>${tr('المدفوع', 'Paid')} <b>${moneyH(b.paid)}</b></span><span>${tr('المتبقي', 'Remaining')} <b class="${b.remaining > 0 ? 'late' : ''}">${moneyH(b.remaining)}</b></span>${b.owner_pct != null ? `<span>${tr('نصيب المالك', 'Owner')} ${b.owner_pct}% · <b>${moneyH(b.owner_cut)}</b></span>` : ''}${b.returned_on ? `<span>${tr('دخلت', 'Back on')} ${fmtD(b.returned_on)}${b.late_days ? ` · <b class="late">${b.late_days} ${tr('يوم تأخير', 'late days')}</b>` : ''}</span>` : ''}</div><div class="docs">${(b.documents || []).map(docLink).join('')}</div>` : ''}
  ${k >= 0 ? `<div class="steps">${[['الطلب', 'Requested'], ['التأكيد', 'Confirmed'], ['الاستلام', 'Picked up'], ['الإرجاع', 'Returned']].map((l, i) => `<span class="${i <= k ? 'on' : ''}">${L(l)}</span>`).join('')}</div>` : ''}
  ${b.reject_reason ? `<div class="note warn">${tr('سبب الرفض: ', 'Reason: ')}${esc(b.reject_reason)}</div>` : ''}</div>
  <div class="side">${pill(BST, b.status)}<b class="num">${moneyH(b.total)}</b>${flow || (forOffice && b.remaining > 0 && ['confirmed', 'out', 'done'].includes(b.status)) ? `<div class="actions">${(flow || []).map(([to, a, e, cls]) => `<button class="btn sm ${cls}" data-act="bmove" data-v="${b.id}" data-to="${to}">${tr(a, e)}</button>`).join('')}${forOffice && b.remaining > 0 && ['confirmed', 'out', 'done'].includes(b.status) ? `<button class="btn sm ghost" data-act="bpay" data-v="${b.id}">${tr('تسجيل دفعة', 'Record payment')}</button>` : ''}</div>` : ''}</div></div>`;
}
export function customerView() {
  if (S.tab === 'settings' && S.user) return pageHead(tr('الإعدادات', 'Settings'), tr('حسابك واللغة وكلمة المرور.', 'Your account, language and password.')) + settingsView();
  const mine = S.bookings, t = S.tab || 'browse';
  const top = S.user ? tabs([['browse', 'تصفح العربات', 'Browse cars'], ['mine', 'حجوزاتي', 'My bookings', mine.filter(b => ['pending', 'confirmed', 'out'].includes(b.status)).length]], t) : '';;
  if (t === 'mine') return top + (mine.length ? `<div class="list">${mine.map(b => bookingCard(b, false)).join('')}</div>` : `<div class="empty"><h3>${tr('ما عندك حجوزات لسه', 'No bookings yet')}</h3><button class="btn" data-act="tab" data-v="browse">${tr('تصفح العربات', 'Browse cars')}</button></div>`);
  const page = browse();
  return page.startsWith(RAW) ? RAW + (top ? `<div class="wrap tabsbar">${top}</div>` : '') + page.slice(RAW.length) : top + page;
}
