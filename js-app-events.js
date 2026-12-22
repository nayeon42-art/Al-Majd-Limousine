// Wires browser events (click, submit, change, input, keys) to actions.
import { tr } from './js-core-i18n.js';
import { addDays } from './js-core-format.js';
import { S } from './js-core-state.js';
import { api, errList, loadCarPage, loadCars, loadMeta, loadOps, refresh } from './js-core-api.js';
import { checkRequired, toast } from './js-ui-components.js';
import { fileToB64, photoToB64 } from './js-ui-files.js';
import { submitAuth } from './js-views-auth.js';
import { render } from './js-app-render.js';
import { act } from './js-app-actions.js';

document.addEventListener('pointerdown', e => { window._downTarget = e.target; });
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  if (el.dataset.act === 'closeBg' && e.target !== el) return;
  e.preventDefault(); act(el.dataset.act, el).catch(err => toast(err.message, true));
});
document.addEventListener('submit', async e => {
  const f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault();
  if (!checkRequired(f)) return;
  const kind = f.dataset.form, data = Object.fromEntries(new FormData(f));
  if (kind === 'auth') return submitAuth(f);
  if (kind === 'prompt') {
    const m = S.modal; m.v = data; S.busy = true; m.errs = []; render();
    try { await m.run(data); S.modal = null; } catch (err) { m.errs = errList(err); }
    S.busy = false; return render();
  }
  if (kind === 'password') {
    S.busy = true;
    try { await api('POST', '/auth/password', data); f.reset(); toast(tr('تم تغيير كلمة المرور', 'Password changed')); } catch (err) { toast(errList(err).join(' · '), true); }
    S.busy = false; return;
  }
  if (kind === 'platform') {
    const fees = {}; for (const [k, v] of Object.entries(data)) if (k.startsWith('fee_')) fees[k.slice(4)] = v;
    try { await api('PUT', '/admin/settings', { ...(data.single_office !== undefined ? { single_office: data.single_office || null } : {}), city_delivery: fees, big_expense: data.big_expense, report_email: data.report_email }); await loadMeta(); toast(tr('تم الحفظ', 'Saved')); await refresh(); } catch (err) { toast(errList(err).join(' · '), true); }
    return;
  }
  if (kind === 'oprofile') {
    try { await api('PATCH', '/office/profile', data); toast(tr('تم حفظ صفحة المكتب', 'Office page saved')); await refresh(); } catch (err) { toast(errList(err).join(' · '), true); }
    return;
  }
  if (kind === 'split') {
    try { await api('PUT', '/admin/split', data); toast(tr('تم تعديل النسبة العامة', 'Default split updated')); await refresh(); } catch (err) { toast(errList(err).join(' · '), true); }
    return;
  }
  if (kind === 'fx') {
    try { await api('PUT', '/admin/rates', data); await loadMeta(); toast(tr('تم تحديث سعر الصرف', 'Rates updated')); await refresh(); } catch (err) { toast(errList(err).join(' · '), true); }
    return;
  }
  if (kind === 'carsec') {
    // one section of the car page: send only that section's fields
    const body = { ...data };
    S.busy = true; render();
    try { await api('PATCH', `/office/cars/${S.carPage}`, body); toast(tr('تم الحفظ', 'Saved')); await loadCarPage(S.carPage); } catch (err) { toast(errList(err).join(' · '), true); }
    S.busy = false; return render();
  }
  if (kind === 'car' || kind === 'office') {
    const d = kind === 'car' ? S.carDraft : S.officeDraft; S.busy = true;
    try {
      const r = await api('POST', kind === 'car' ? '/office/cars' : '/admin/offices', data);
      toast(kind === 'car' ? tr('أُضيفت العربية — أضف الصور والتأمين', 'Car added — add photos and insurance') : tr('تم إنشاء المكتب', 'Office created'));
      if (kind === 'car') { S.carDraft = null; S.carPage = r.id; S.carSec = 'photos'; } else S.officeDraft = null; await refresh();
      S.busy = false;
    } catch (err) { d.errs = errList(err); d.v = data; S.busy = false; render(); }
  }
});
document.addEventListener('change', async e => {
  const t = e.target, ds = t.dataset;
  if (t.name && S.modal?.type === 'prompt' && t.closest('form[data-form=prompt]')) (S.modal.v ||= {})[t.name] = t.type === 'checkbox' ? (t.checked ? 'on' : '') : t.value;
  if ('staffkind' in ds && S.team) { // a role brings its suggested permissions
    const def = new Set(S.team.defaults[t.value] || []);
    t.form.querySelectorAll('input[name^=perm_]').forEach(x => { x.checked = def.has(x.name.slice(5)); (S.modal.v ||= {})[x.name] = x.checked ? 'on' : ''; });
    return;
  }
  if ('carphoto' in ds && t.files?.length) {
    const files = [...t.files].slice(0, 6 - (S.carDetail?.car.photos.length || 0)); S.phBusy = true; render();
    try { for (const f of files) { const { b64 } = await photoToB64(f); await api('POST', `/office/cars/${S.carPage}/photos`, { data: b64 }); } toast(tr('تم رفع الصور', 'Photos uploaded')); } catch (err) { toast(errList(err).join(' · '), true); }
    S.phBusy = false; await loadCarPage(S.carPage).catch(() => {}); return render();
  }
  if ('insdoc' in ds && t.files?.[0]) {
    try { const { b64 } = await fileToB64(t.files[0]); const r = await api('POST', '/documents', { kind: 'insurance', data: b64 }); await api('PATCH', `/office/cars/${S.carPage}`, { insurance_doc: r.document.id }); toast(tr('تم إرفاق الوثيقة', 'Policy attached')); await loadCarPage(S.carPage); } catch (err) { toast(errList(err).join(' · '), true); }
    return render();
  }
  if ('opsst' in ds) { S.ops.status = t.value; return render(); }
  if (ds.opsf) { S.ops[ds.opsf] = t.value; await loadOps().catch(err => toast(err.message, true)); return render(); }
  if ('showpw' in ds) { const pw = t.form?.elements.password || document.querySelector('input[name=password]'); if (pw) pw.type = t.checked ? 'text' : 'password'; return; }
  if (ds.search) { S.search[ds.search] = t.value; if (ds.search === 'from' && S.search.to <= S.search.from) S.search.to = addDays(S.search.from, 1); await loadCars().catch(err => toast(err.message, true)); return render(); }
  if (ds.d && S.modal?.d) { S.modal.d[ds.d] = t.type === 'checkbox' ? t.checked : t.value; if (ds.d === 'start_date' && S.modal.d.end_date <= t.value) S.modal.d.end_date = addDays(t.value, 1); if (ds.d === 'delivery_city' && t.value !== S.modal.car.city && S.modal.d.delivery === 'office') S.modal.d.delivery = 'address';
    if (['delivery', 'delivery_city', 'with_driver', 'residency', 'start_date', 'end_date'].includes(ds.d)) render(); return; }
  if (ds.inv && S.invDraft) { S.invDraft[ds.inv] = ['year', 'seats', 'km', 'months', 'share_pct', 'fixed_amount'].includes(ds.inv) ? (t.value === '' ? '' : +t.value) : t.value; if (ds.inv === 'model') render(); return; }
  if ('logo' in ds && t.files?.[0]) {
    try {
      const f = t.files[0]; if (f.size > 1024 * 1024) throw new Error(tr('الشعار أكبر من ١ ميغابايت', 'Logo is larger than 1 MB'));
      const b64 = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(f); }); // logos keep their transparency
      await api('PUT', '/office/logo', { data: b64 }); S.logoV = Date.now(); toast(tr('تم رفع الشعار', 'Logo uploaded')); await refresh(); } catch (err) { toast(errList(err).join(' · '), true); }
    return;
  }
  if (ds.upload && t.files?.[0]) {
    const f = t.files[0], kind = ds.upload, bag = S.modal?.type === 'book' ? S.modal.d.docs : S.invDraft?.docs;
    if (!bag) return;
    try {
      const { b64, preview } = await fileToB64(f);
      bag[kind] = { name: f.name, preview, uploading: true }; render();
      const r = await api('POST', '/documents', { kind, data: b64 });
      bag[kind] = { id: r.document.id, name: f.name, preview };
    } catch (err) { delete bag[kind]; toast(err.message, true); }
    return render();
  }
  if (ds.avail) { try { await api('PATCH', `/office/cars/${ds.avail}`, { status: t.checked ? 'available' : 'hidden' }); await refresh(); } catch (err) { toast(err.message, true); } return; }
  if (ds.oact) { try { await api('PATCH', `/admin/offices/${ds.oact}`, { active: t.checked }); await refresh(); } catch (err) { toast(err.message, true); } return; }
  if (ds.uact) { try { await api('PATCH', `/admin/users/${ds.uact}`, { active: t.checked }); await refresh(); } catch (err) { toast(err.message, true); } return; }
});
document.addEventListener('input', e => { const t = e.target;
  if (t.name && S.modal?.type === 'prompt' && t.closest('form[data-form=prompt]')) (S.modal.v ||= {})[t.name] = t.value; // survives any redraw
  const fe = t.closest?.('.field.invalid'); if (fe && String(t.value).trim()) { fe.classList.remove('invalid'); const m = fe.querySelector('.ferr'); if (m) m.textContent = ''; }
  if ('splitlive' in t.dataset) { const p = +t.value, el = document.querySelector('[data-splitshow]'); if (el && p >= 0 && p <= 100) el.innerHTML = `${tr('المكتب', 'Office')} <b>${Math.round((100 - p) * 10) / 10}%</b> / ${tr('المالك', 'Owner')} <b>${p}%</b>`; } if (t.dataset.d && S.modal?.d && t.type !== 'checkbox') S.modal.d[t.dataset.d] = t.value; if (t.dataset.inv && S.invDraft) S.invDraft[t.dataset.inv] = t.value; });
document.addEventListener('toggle', e => { const d = e.target; if (d.dataset?.opcard) { if (d.open) S.ops.open = +d.dataset.opcard; else if (S.ops.open === +d.dataset.opcard) S.ops.open = null; } }, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && (S.modal || S.drawer)) { S.modal = null; S.drawer = false; render(); } });
