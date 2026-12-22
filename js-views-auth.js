// Sign-in and registration sheet.
import { L, tr } from './js-core-i18n.js';
import { S } from './js-core-state.js';
import { api, errList, loadCars, loadFor } from './js-core-api.js';
import { errsBox, field, ic, toast } from './js-ui-components.js';
import { openBooking } from './js-views-booking.js';
import { render } from './js-app-render.js';

export function openAuth(mode) { S.modal = { type: 'auth', mode: mode === 'owner' ? 'register' : mode, role: mode === 'owner' ? 'owner' : 'customer', errs: [] }; render(); }
export function authSheet(m) {
  const reg = m.mode === 'register';
  return `<div class="hd"><div><h2>${reg ? tr('حساب جديد', 'Create account') : tr('تسجيل الدخول', 'Sign in')}</h2></div><button class="x" data-act="close" aria-label="${tr('إغلاق', 'Close')}">${ic('x', 18)}</button></div>
  <form class="bd" data-form="auth" novalidate>${errsBox(m.errs)}
   ${reg ? `<div class="seg" role="group">${[['customer', 'أريد أن أستأجر', 'I want to rent'], ['owner', 'عندي عربية للاستثمار', 'I have a car to invest']].map(([k, a, e]) => `<button type="button" class="chip" data-act="arole" data-v="${k}" aria-pressed="${m.role === k}">${tr(a, e)}</button>`).join('')}</div>
   ${field(tr('الاسم الكامل', 'Full name'), `<input name="name" autocomplete="name" required>`, 1)}` : ''}
   ${field(tr('رقم الهاتف', 'Phone number'), `<input name="phone" type="tel" autocapitalize="none" dir="ltr" inputmode="tel" autocomplete="tel" placeholder="09xxxxxxxx / +966…" required>`, 1)}
   ${field(tr('كلمة المرور', 'Password'), `<input name="password" type="password" dir="ltr" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="${reg ? 'new-password' : 'current-password'}" required>`, 1)}
   <label class="check" style="margin-top:-4px"><input type="checkbox" data-showpw><b>${tr('إظهار كلمة المرور', 'Show password')}</b></label>
   ${reg ? `<p class="note">${tr('٨ خانات على الأقل وفيها رقم وحرف.', 'At least 8 characters with a letter and a digit.')}</p>` : ''}
   <button class="btn" type="submit" style="width:100%" ${S.busy ? 'disabled' : ''}>${reg ? tr('إنشاء الحساب', 'Create account') : tr('دخول', 'Sign in')}</button>
   <p style="text-align:center;margin:10px 0 0">${reg ? tr('عندك حساب؟', 'Have an account?') : tr('ما عندك حساب؟', 'No account?')} <button type="button" class="btn ghost sm" data-act="auth" data-v="${reg ? 'login' : 'register'}">${reg ? tr('دخول', 'Sign in') : tr('سجّل الآن', 'Register')}</button></p>
  </form>`;
}
export async function submitAuth(form) {
  const m = S.modal, f = Object.fromEntries(new FormData(form));
  S.busy = true; m.errs = []; render();
  try {
    const r = m.mode === 'register' ? await api('POST', '/auth/register', { ...f, role: m.role }) : await api('POST', '/auth/login', f);
    S.user = r.user; S.modal = null; S.tab = null; S.busy = false;
    await loadFor(S.user.role);
    toast(tr('أهلاً ', 'Welcome ') + (S.user.office ? L(S.user.office) : S.user.name));
    const after = S.afterAuth; S.afterAuth = null; render();
    if (after?.book && S.user.role === 'customer') { await loadCars(); openBooking(after.book); }
  } catch (e) { m.errs = errList(e); S.busy = false; render(); }
}
