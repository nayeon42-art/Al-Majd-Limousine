// Settings for every signed-in account: account details, language, password, sign out.
// Admin also gets shortcuts to platform settings (exchange rates, operating split, offices).
import { L, LANG, esc, tr } from './js-core-i18n.js';
import { S } from './js-core-state.js';
import { city, field, ic, opt } from './js-ui-components.js';
import { CITIES } from './js-ui-visuals.js';
import { can } from './js-core-api.js';
import { FEATURES } from './js-core-features.js';
import { roleName } from './js-ui-components.js';

export function settingsView() {
  const u = S.user, admin = u.role === 'admin' && can('settings'), multi = FEATURES.multiOffice;
  const row = (icon, title, desc, action) => `<div class="setrow">${ic(icon, 20)}<div class="t"><b>${title}</b>${desc ? `<small>${desc}</small>` : ''}</div>${action}</div>`;
  return `<div class="setgrid">
  <section class="panel setcard"><h3>${tr('الحساب', 'Account')}</h3>
    ${row('user', esc(u.name), `<span class="num" dir="ltr">${esc(u.phone)}</span> · ${roleName(u)}`, '')}
    ${row('globe', tr('اللغة', 'Language'), LANG === 'ar' ? 'العربية' : 'English', `<button class="btn sm ghost" data-act="lang">${LANG === 'ar' ? 'English' : 'عربي'}</button>`)}
    ${row('out', tr('تسجيل الخروج', 'Sign out'), tr('من هذا الجهاز', 'On this device'), `<button class="btn sm ghost danger" data-act="logout">${tr('خروج', 'Sign out')}</button>`)}
  </section>
  <section class="panel setcard"><h3>${tr('تغيير كلمة المرور', 'Change password')}</h3>
    <form data-form="password" novalidate>
      ${field(tr('كلمة المرور الحالية', 'Current password'), `<input name="current" type="password" autocomplete="current-password" dir="ltr" required>`, 1)}
      ${field(tr('كلمة المرور الجديدة', 'New password'), `<input name="password" type="password" autocomplete="new-password" dir="ltr" minlength="8" required>`, 1, '', tr('٨ خانات على الأقل وفيها رقم وحرف. أجهزتك الأخرى ستخرج من الحساب.', 'At least 8 characters with a letter and a digit. Your other devices will be signed out.'))}
      <button class="btn" type="submit" ${S.busy ? 'disabled' : ''}>${tr('حفظ كلمة المرور', 'Save password')}</button>
    </form>
  </section>
  ${admin ? `<section class="panel setcard"><h3>${tr('إعدادات الشركة', 'Company settings')}</h3>
    ${row('exchange', tr('سعر الصرف', 'Exchange rates'), tr(`١ دولار = ${(S.rates.USD || 0).toLocaleString('en')} ج.س · ١ ريال = ${(S.rates.SAR || 0).toLocaleString('en')} ج.س`, `$1 = ${(S.rates.USD || 0).toLocaleString('en')} SDG · 1 SAR = ${(S.rates.SAR || 0).toLocaleString('en')} SDG`), `<button class="btn sm ghost" data-act="tab" data-v="fx">${tr('تعديل', 'Edit')}</button>`)}
    ${row('percent', tr('نسبة التشغيل', 'Operating split'), tr(`المجد ${Math.round((100 - S.admin.defaultPct) * 10) / 10}٪ · المستثمر ${S.admin.defaultPct}٪`, `Al Majd ${Math.round((100 - S.admin.defaultPct) * 10) / 10}% · Investor ${S.admin.defaultPct}%`), `<button class="btn sm ghost" data-act="tab" data-v="accounts">${tr('تعديل', 'Edit')}</button>`)}
    ${S.single || !multi ? '' : row('building', tr('المكاتب', 'Offices'), tr(`${S.admin.offices.length} مكتب`, `${S.admin.offices.length} offices`), `<button class="btn sm ghost" data-act="tab" data-v="offices">${tr('إدارة', 'Manage')}</button>`)}
    ${can('staff') ? row('users', tr('فريق العمل', 'Team'), tr('الموظفين والأدوار والصلاحيات', 'Staff, roles and permissions'), `<button class="btn sm ghost" data-act="tab" data-v="team">${tr('فتح', 'Open')}</button>`) : ''}
  </section>
  <section class="panel setcard"><h3>${tr('التوصيل والتقرير اليومي', 'Delivery & daily report')}</h3>
    <form data-form="platform" novalidate>
      ${multi ? field(tr('وضع التشغيل', 'Mode'), `<select name="single_office">${opt('', tr('عدة مكاتب (سوق)', 'Several offices (marketplace)'), S.single ? 'x' : '')}${S.admin.offices.filter(o => o.active).map(o => opt(o.id, tr('مكتب واحد: ', 'One office: ') + L(o), S.single?.id)).join('')}</select>`, 1, '', tr('مكتب واحد: العملاء يرون عربات هذا المكتب فقط، وتختفي المكاتب الأخرى.', 'One office: customers see only this office’s cars; other offices are hidden.')) : ''}
      <p class="lbl">${tr('رسوم التوصيل لمدينة أخرى (ج.س) — اتركها فارغة إن لم يكن التوصيل متاحاً', 'Delivery fee to another city (SDG) — leave empty where you do not deliver')}</p>
      <div class="row">${CITIES.filter(c => c.id !== (S.single?.city || '')).map(c => field(L(c.name), `<input name="fee_${c.id}" type="number" min="0" step="1000" dir="ltr" value="${(S.platform?.city_delivery || S.cityFees || {})[c.id] || ''}">`)).join('')}</div>
      <div class="row">${field(tr('إيميل التقرير اليومي', 'Daily report email'), `<input name="report_email" type="email" dir="ltr" value="${esc(S.platform?.report_email || '')}" placeholder="name@example.com">`, 0, '', tr('يصلك كل صباح ٧ بتوقيت السودان ملخص اليوم السابق', 'Every morning at 7 (Sudan time) you get the previous day’s summary'))}${field(tr('تنبيه المصروف الكبير من (ج.س)', 'Big expense alert from (SDG)'), `<input name="big_expense" type="number" min="0" step="1000" dir="ltr" value="${S.platform?.big_expense ?? ''}">`, 0, '', tr('أي مصروف بهذا المبلغ أو أكثر يظهر في التنبيهات', 'Any expense this big or more shows in alerts'))}</div>
      <button class="btn" type="submit" ${S.busy ? 'disabled' : ''}>${tr('حفظ', 'Save')}</button>
    </form>
  </section>` : ''}
  ${u.role === 'office' && multi ? officeProfileCard() : ''}
  </div>`;
}

// Office: its public page (name, description, logo) and the link to share it.
function officeProfileCard() {
  const o = S.officeProfile; if (!o) return '';
  const link = `${location.origin}/o/${o.slug}`;
  const wa = 'https://wa.me/?text=' + encodeURIComponent(`${o.name_ar} — ${tr('احجز سيارتك من هنا', 'Book your car here')}: ${link}`);
  return `<section class="panel setcard"><h3>${tr('صفحة المكتب ورابط المشاركة', 'Office page & share link')}</h3>
    <div class="sharebox"><input value="${esc(link)}" readonly dir="ltr" aria-label="${tr('رابط صفحة المكتب', 'Office page link')}"><button class="btn sm" data-act="copylink" data-v="${esc(link)}">${tr('نسخ', 'Copy')}</button><a class="btn sm ghost" href="${wa}" target="_blank" rel="noopener">${tr('واتساب', 'WhatsApp')}</a></div>
    <small class="hint">${tr('من يفتح الرابط يرى عربات مكتبك وعروضه فقط، وعند المشاركة يظهر اسم المكتب وشعاره.', 'Whoever opens the link sees only your cars; shared links show your office name and logo.')}</small>
    <div class="logorow"><div class="logoprev">${o.has_logo ? `<img src="/api/offices/${o.slug}/logo?v=${S.logoV || 0}" alt="">` : `<span>${tr('لا يوجد شعار', 'No logo')}</span>`}</div>
      <label class="btn sm ghost">${tr('رفع الشعار', 'Upload logo')}<input type="file" accept="image/png,image/jpeg,image/webp" data-logo hidden></label><small class="hint">${tr('صورة مربعة PNG أو JPG، حتى ١ ميغابايت', 'Square PNG or JPG, up to 1 MB')}</small></div>
    <form data-form="oprofile" novalidate>
      <div class="row">${field(tr('اسم المكتب', 'Office name'), `<input name="name_ar" value="${esc(o.name_ar)}" required>`, 1)}${field(tr('الاسم بالإنجليزية', 'Name in English'), `<input name="name_en" value="${esc(o.name_en || '')}" dir="ltr">`)}</div>
      ${field(tr('وصف قصير يظهر في الصفحة والمشاركة', 'Short description for the page and previews'), `<textarea name="description" maxlength="500" rows="3">${esc(o.description || '')}</textarea>`, 0, '', L(city(o.city).name))}
      <button class="btn" type="submit" ${S.busy ? 'disabled' : ''}>${tr('حفظ صفحة المكتب', 'Save office page')}</button>
    </form></section>`;
}
