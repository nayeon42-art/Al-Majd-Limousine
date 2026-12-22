// What each button does (data-act="…"). One place to look for behaviour.
import { exportOps, expenseForm, walkinForm } from './js-views-operations.js';
import { L, LANG, setLang, tr } from './js-core-i18n.js';
import { addDays, fmtT, money, today } from './js-core-format.js';
import { ACTN, BST, PAYM } from './js-core-labels.js';
import { S } from './js-core-state.js';
import { api, can, errList, loadCarPage, loadCars, loadFor, loadStaff, refresh } from './js-core-api.js';
import { confirmInline, field, toast } from './js-ui-components.js';
import { bookStep, openBooking } from './js-views-booking.js';
import { openAuth } from './js-views-auth.js';
import { submitInv } from './js-views-owner.js';
import { staffForm } from './js-views-company.js';
import { ask, render, showSlide } from './js-app-render.js';

export async function act(a, el) {
  const v = el.dataset.v;
  switch (a) {
    case 'lang': setLang(LANG === 'ar' ? 'en' : 'ar'); return render();
    case 'auth': return openAuth(v);
    case 'arole': S.modal.role = v; return render();
    case 'logout': await api('POST', '/auth/logout').catch(() => {}); S.user = null; S.tab = null; S.bookings = []; S.investments = []; await loadFor(null); return render();
    case 'close': S.modal = null; return render();
    case 'closeBg': if (el === window._downTarget) { S.modal = null; render(); } return;
    case 'drawer': S.drawer = !S.drawer; return render();
    case 'settings': S.drawer = false; S.tab = 'settings'; window.scrollTo({ top: 0 }); return render();
    case 'tab': // staff screens load fresh numbers before drawing, so nothing typed is overwritten
      S.tab = v; S.carDraft = null; S.drawer = false; S.carPage = null;
      if (['office', 'admin'].includes(S.user?.role)) await loadFor(S.user.role);
      window.scrollTo({ top: 0 }); return render();
    case 'type': S.search.type = v; await loadCars(); return render();
    case 'search': await loadCars(); render(); return document.getElementById('cars')?.scrollIntoView({ behavior: 'smooth' });
    case 'book': return openBooking(+v);
    case 'carview': S.modal = { type: 'car', id: +v }; return render();
    case 'rot': return showSlide(+v);
    case 'showall': S.showAll = !S.showAll; render(); return S.showAll ? null : document.getElementById('cars')?.scrollIntoView({ behavior: 'smooth' });
    case 'bstep': return bookStep(+v);
    case 'gomine': S.modal = null; S.tab = 'mine'; return render();
    case 'bmove': {
      const id = +v, to = el.dataset.to;
      const run = async reason => { await api('POST', `/bookings/${id}/status`, { to, reason }); toast(L(BST[to])); await refresh(); };
      if (to === 'rejected') return ask(tr('سبب رفض الحجز', 'Reason for rejecting'), field(tr('السبب (يظهر للعميل)', 'Reason (shown to the customer)'), `<textarea name="reason" rows="3" required></textarea>`, 1), tr('رفض الحجز', 'Reject booking'), f => run(f.reason), true);
      if (to === 'done') return ask(tr('دخول العربية للمكتب', 'Car returned to the office'), field(tr('تاريخ الدخول الفعلي', 'Actual return date'), `<input type="date" name="returned_on" value="${today()}" max="${today()}" required>`, 1) + `<p class="note">${tr('لو دخلت بعد الإرجاع المتفق تُضاف أيام التأخير بسعر يوم الحجز.', 'If it is back after the agreed date, late days are added at the booking’s daily rate.')}</p>`, tr('تأكيد الدخول', 'Confirm return'),
        async f => { const r = await api('POST', `/bookings/${id}/status`, { to, returned_on: f.returned_on }); toast(r.late_days ? tr(`مكتمل · ${r.late_days} يوم تأخير +${money(r.late_amount)}`, `Completed · ${r.late_days} late days +${money(r.late_amount)}`) : L(BST.done)); await refresh(); });
      if (to === 'cancelled' && !confirmInline(el)) return;
      try { await run(); } catch (e) { toast(e.message, true); }
      return;
    }
    case 'inv': {
      const id = +v, action = el.dataset.a, body = { action };
      const run = async extra => { await api('POST', `/investments/${id}/action`, { ...body, ...extra }); toast(tr('تم', 'Done')); await refresh(); };
      if (action === 'verify' || action === 'reassign') body.office_id = +document.querySelector(`[data-office-for="${id}"]`)?.value;
      if (action === 'offer') { const box = document.querySelector(`[data-offer="${id}"]`); box.querySelectorAll('[name]').forEach(x => body[x.name] = x.value); }
      if (action === 'reject' || action === 'decline') return ask(action === 'reject' ? tr('سبب رفض الطلب', 'Reason for rejecting') : tr('سبب الاعتذار', 'Reason for declining'), field(tr('السبب (يظهر للمالك)', 'Reason (shown to the owner)'), `<textarea name="note" rows="3" required></textarea>`, 1), tr('تأكيد', 'Confirm'), f => run({ note: f.note }), true);
      if ((action === 'refuse' || action === 'withdraw') && !confirmInline(el)) return;
      try { await run(); } catch (e) { toast(errList(e).join(' · '), true); }
      return;
    }
    case 'contract': { const i = S.investments.find(x => x.id === +v); S.modal = { type: 'contract', inv: i }; return render(); }
    case 'print': return window.print();
    case 'payout': {
      const t0 = today(), f0 = addDays(t0, -30);
      return ask(tr('تسجيل دفعة للمالك', 'Record a payout to the owner'), `<div class="row">${field(tr('من', 'From'), `<input type="date" name="from" value="${f0}" required>`, 1)}${field(tr('إلى', 'To'), `<input type="date" name="to" value="${t0}" required>`, 1)}</div><p class="note">${tr('المبلغ يُحسب تلقائياً من الحجوزات المكتملة في الفترة.', 'The amount is calculated from bookings completed in the period.')}</p>`, tr('احسب وسجّل', 'Calculate & record'), async f => { const r = await api('POST', `/investments/${+v}/payouts`, f); toast(tr('تم تسجيل ', 'Recorded ') + money(r.amount)); await refresh(); });
    }
    case 'invsubmit': return submitInv();
    case 'copylink': try { await navigator.clipboard.writeText(v); toast(tr('تم نسخ الرابط', 'Link copied')); } catch { toast(v); } return;
    case 'pw': return ask(tr('تغيير كلمة المرور', 'Change password'),
      field(tr('كلمة المرور الحالية', 'Current password'), `<input name="current" type="password" autocomplete="current-password" dir="ltr" required>`, 1)
      + field(tr('كلمة المرور الجديدة', 'New password'), `<input name="password" type="password" autocomplete="new-password" dir="ltr" minlength="8" required>`, 1, '', tr('٨ خانات على الأقل وفيها رقم وحرف. سيتم تسجيل خروج أجهزتك الأخرى.', 'At least 8 characters with a letter and a digit. Your other devices will be signed out.')),
      tr('حفظ كلمة المرور', 'Save password'), async f => { await api('POST', '/auth/password', f); toast(tr('تم تغيير كلمة المرور', 'Password changed')); });
    case 'bpay': {
      const b = S.ops.rows.find(x => x.id === +v) || S.bookings.find(x => x.id === +v);
      return ask(tr('تسجيل دفعة من العميل', 'Record a customer payment') + ' · ' + (b?.ref || ''), `<div class="row">${field(tr('المبلغ (ج.س)', 'Amount (SDG)'), `<input type="number" name="amount" min="1" value="${b?.remaining > 0 ? Math.round(b.remaining) : ''}" required>`, 1)}${field(tr('طريقة الدفع', 'Paid by'), `<select name="method">${Object.keys(PAYM).map(k => `<option value="${k}">${L(PAYM[k])}</option>`).join('')}</select>`, 1)}</div>`, tr('تسجيل', 'Record'),
        async f => { await api('POST', `/bookings/${+v}/payment`, f); toast(tr('تم تسجيل الدفعة', 'Payment recorded')); await refresh(); });
    }
    case 'walkin': return ask(tr('حجز يدوي (عميل في المكتب)', 'Walk-in booking'), walkinForm(), tr('حفظ الحجز', 'Save booking'),
      async f => { const r = await api('POST', '/bookings/manual', { ...f, with_driver: !!f.with_driver }); toast(tr('تم الحجز ', 'Booked ') + r.booking.ref + ' · ' + money(r.booking.quote.total)); await refresh(); });
    case 'expense': return ask(tr('تسجيل مصروف', 'Record an expense'), expenseForm(v ? +v : null), tr('حفظ', 'Save'),
      async f => { await api('POST', '/expenses', { ...f, on_owner: !!f.on_owner }); toast(tr('تم تسجيل المصروف', 'Expense recorded')); await refresh(); });
    case 'opsexport': return exportOps();
    case 'osplit': case 'osplitreset': {
      const val = a === 'osplitreset' ? null : document.querySelector(`[data-opct="${v}"]`).value;
      try { await api('PATCH', `/admin/owners/${v}`, { owner_pct: val === '' ? null : val }); toast(tr('تم حفظ نسبة المالك', 'Owner split saved')); await refresh(); } catch (e) { toast(errList(e).join(' · '), true); }
      return;
    }
    // ---- company dashboard
    case 'dashper': S.dashPeriod = v; return render();
    case 'dashpdf': return printReport();
    case 'dashmail': try { await api('POST', '/dashboard/report/send'); toast(tr('تم إرسال التقرير للإيميل', 'Report emailed')); } catch (e) { toast(e.data?.reason === 'no_email' ? tr('اكتب إيميل التقرير في الإعدادات أولاً', 'Add the report email in settings first') : e.data?.reason === 'no_key' ? tr('خدمة الإيميل لم تُفعّل بعد', 'The email service is not set up yet') : e.message, true); } return;
    // ---- fleet and the car page
    case 'fleetf': S.fleetFilter = v; return render();
    case 'carpage': S.tab = 'fleet'; S.carPage = +v; S.carSec = S.carSec && S.lastCar === +v ? S.carSec : 'data'; S.lastCar = +v; S.carDetail = null; render(); window.scrollTo({ top: 0 }); await loadCarPage(+v); if (!S.investments.length && can('investments')) S.investments = (await api('GET', '/investments')).investments; return render();
    case 'carback': S.carPage = null; await loadStaff(); return render();
    case 'carsec': S.carSec = v; return render();
    case 'phmain': case 'phmove': {
      const ids = [...S.carDetail.car.photos], i = ids.indexOf(v);
      if (a === 'phmain') { ids.splice(i, 1); ids.unshift(v); } else { const j = i + +el.dataset.dir; [ids[i], ids[j]] = [ids[j], ids[i]]; }
      await api('PUT', `/office/cars/${S.carPage}/photos`, { ids }); await loadCarPage(S.carPage); return render();
    }
    case 'phdel': if (!confirmInline(el)) return; await api('DELETE', `/office/cars/${S.carPage}/photos/${v}`); toast(tr('حُذفت الصورة', 'Photo deleted')); await loadCarPage(S.carPage); return render();
    case 'carstatus': try { await api('PATCH', `/office/cars/${S.carPage}`, { status: v }); toast(tr('تم تحديث الحالة', 'Status updated')); await loadCarPage(S.carPage); } catch (e) { toast(errList(e).join(' · '), true); } return render();
    case 'carretire': return ask(tr('فصل العربية من الأسطول', 'Remove the car from the fleet'), field(tr('السبب', 'Reason'), `<select name="why">${['بيعت', 'انتهى عقد المستثمر', 'حادث', 'أخرى'].map(x => `<option>${x}</option>`).join('')}</select>`, 1) + field(tr('تفاصيل', 'Details'), `<input name="note" maxlength="150">`), tr('فصل العربية', 'Remove car'),
      async f => { await api('PATCH', `/office/cars/${S.carPage}`, { status: 'retired', reason: [f.why, f.note].filter(Boolean).join(' — ') }); toast(tr('فُصلت العربية', 'Car removed')); await loadCarPage(S.carPage); }, true);
    // ---- team
    case 'teamtab': S.teamTab = v; return render();
    case 'staffadd': case 'staffedit': {
      const m = a === 'staffedit' ? S.team.staff.find(x => x.id === +v) : null;
      return ask(m ? tr('تعديل ', 'Edit ') + m.name : tr('إضافة شخص للفريق', 'Add a person to the team'), staffForm(m), m ? tr('حفظ', 'Save') : tr('إضافة', 'Add'), async f => {
        const permissions = Object.keys(f).filter(k => k.startsWith('perm_') && f[k]).map(k => k.slice(5));
        const body = { name: f.name, kind: f.kind, permissions, ...(f.password ? { password: f.password } : {}) };
        if (m) await api('PATCH', `/staff/${m.id}`, body); else await api('POST', '/staff', { ...body, phone: f.phone });
        toast(m ? tr('تم الحفظ', 'Saved') : tr('تمت الإضافة — أرسل له رقمه وكلمة المرور', 'Added — send them their phone and password')); await refresh();
      });
    }
    case 'staffon': try { await api('PATCH', `/staff/${v}`, { active: el.dataset.on === '1' }); toast(el.dataset.on === '1' ? tr('تم التفعيل', 'Enabled') : tr('تم الإيقاف وخرج من كل أجهزته', 'Suspended and signed out everywhere')); await refresh(); } catch (e) { toast(errList(e).join(' · '), true); } return;
    case 'staffact': {
      const m = S.team.staff.find(x => x.id === +v), j = await api('GET', `/staff/${v}/activity`);
      S.modal = { type: 'info', title: tr('نشاط ', 'Activity: ') + m.name, body: j.activity.length ? `<ul class="feed">${j.activity.map(x => `<li><time class="num">${fmtT(x.at)}</time><span>${ACTN[x.action] ? L(ACTN[x.action]) : x.action}${x.entity_ref ? ` <span class="num" dir="ltr">${String(x.entity_ref).slice(0, 12)}</span>` : ''}${x.detail?.amount ? ` · <span class="num">${money(x.detail.amount)}</span>` : ''}</span></li>`).join('')}</ul>` : `<p class="note">${tr('لا يوجد نشاط بعد', 'No activity yet')}</p>` };
      return render();
    }
    case 'caradd': S.carDraft = v === '1' ? { errs: [] } : null; return render();
    case 'offadd': S.officeDraft = v === '1' ? { errs: [] } : null; return render();
    case 'priceedit': S.editPrice = +v; return render();
    case 'pricesave': {
      const p = document.querySelector(`[data-price="${v}"]`).value, cur = document.querySelector(`[data-pcur="${v}"]`).value;
      try { await api('PATCH', `/office/cars/${v}`, { price_day: p, currency: cur }); S.editPrice = null; toast(tr('تم تحديث السعر', 'Price updated')); await refresh(); } catch (e) { toast(e.message, true); }
      return;
    }
  }
}

// Today's report as a printable page (save as PDF from the print dialog, or share)
async function printReport() {
  const r = await fetch('/api/dashboard/report', { credentials: 'same-origin' });
  if (!r.ok) return toast(tr('تعذّر تجهيز التقرير', 'Could not build the report'), true);
  const html = await r.text(), fr = document.createElement('iframe');
  fr.style.cssText = 'position:fixed;width:0;height:0;border:0;inset-inline-start:-9999px';
  fr.srcdoc = html; document.body.appendChild(fr);
  fr.onload = () => { fr.contentWindow.focus(); fr.contentWindow.print(); setTimeout(() => fr.remove(), 60000); };
}
