// Talking to the server: one api() call plus the loaders for each role.
import { L, tr } from './js-core-i18n.js';
import { DOCN } from './js-core-labels.js';
import { S } from './js-core-state.js';
import { FEATURES } from './js-core-features.js';
import { toast } from './js-ui-components.js';
import { render } from './js-app-render.js';

export async function api(method, path, body) {
  const r = await fetch('/api' + path, { method, headers: body ? { 'content-type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined, credentials: 'same-origin' });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(L(j.error || { ar: 'تعذّر الاتصال', en: 'Connection problem' })); e.status = r.status; e.data = j.error || {}; throw e; }
  return j;
}
export const errList = e => (e.data?.errors?.length ? e.data.errors.map(L) : [e.message]).concat(e.data?.missing ? [tr('ناقص: ', 'Missing: ') + e.data.missing.map(k => L(DOCN[k])).join('، ')] : []);

export async function loadFor(role) {
  if (role === 'office' || role === 'admin') return loadStaff();
  const jobs = [];
  if (!role || role === 'customer') jobs.push(loadCars());
  if (role === 'customer') jobs.push(api('GET', '/bookings').then(j => S.bookings = j.bookings));
  if (role === 'owner') jobs.push(api('GET', '/investments').then(j => S.investments = j.investments));
  await Promise.all(jobs).catch(e => toast(e.message, true));
}
export const can = p => !!S.user?.permissions?.includes(p);
// Company staff (admins, supervisors, employees): what the open page needs, within their permissions.
export async function loadStaff() {
  const admin = S.user.role === 'admin', t = S.tab || 'dash', jobs = [];
  jobs.push(api('GET', '/office/summary').then(j => S.summary = j.summary), api('GET', '/office/cars').then(j => S.officeCars = j.cars));
  if (t === 'dash') jobs.push(api('GET', '/dashboard').then(j => S.dash = j.dashboard));
  if (t === 'requests') jobs.push(api('GET', '/bookings').then(j => S.bookings = j.bookings));
  if (t === 'ops') jobs.push(loadOps());
  if (can('investments') && ['investors', 'fleet', 'requests', 'dash'].includes(t)) jobs.push(api('GET', '/investments').then(j => S.investments = j.investments));
  if (admin && can('finance') && t === 'accounts') jobs.push(api('GET', '/admin/owners').then(j => { S.admin.owners = j.owners; S.admin.defaultPct = j.default_owner_pct; }));
  if (admin && can('settings') && t === 'settings') jobs.push(api('GET', '/admin/settings').then(j => S.platform = j));
  if (can('staff') && t === 'team') jobs.push(api('GET', '/staff').then(j => S.team = j));
  if (admin && can('staff') && t === 'team') jobs.push(api('GET', '/admin/audit').then(j => S.admin.audit = j.audit), api('GET', '/admin/users').then(j => S.admin.users = j.users));
  if (FEATURES.multiOffice && admin) jobs.push(api('GET', '/admin/offices').then(j => S.admin.offices = j.offices));
  if (S.carPage && t === 'fleet') jobs.push(loadCarPage(S.carPage));
  await Promise.all(jobs).catch(e => toast(e.message, true));
}
export async function loadCarPage(id) { const j = await api('GET', '/office/cars/' + id); S.carDetail = j; }
export async function loadCars() {
  const s = S.search, p = new URLSearchParams({ from: s.from, to: s.to });
  if (S.lock) p.set('office', S.lock); else if (!S.single) p.set('city', s.city);
  if (s.type !== 'all') p.set('type', s.type);
  S.cars = (await api('GET', '/cars?' + p)).cars;
}
export async function loadMeta() {
  const m = await api('GET', '/meta'); S.rates = m.rates; S.ratesAt = m.updated_at; S.admin.defaultPct = m.default_owner_pct;
  S.single = m.single_office; S.cityFees = m.city_delivery || {};
  if (S.single) S.search.city = S.single.city;
}
// Operations register + expenses for the chosen month (and office, for admin)
export async function loadOps() {
  const p = new URLSearchParams(), m = S.ops.month;
  if (m) { const [y, mo] = m.split('-').map(Number); p.set('from', `${m}-01`); p.set('to', new Date(Date.UTC(y, mo, 0)).toISOString().slice(0, 10)); }
  if (S.ops.office) p.set('office', S.ops.office);
  const [o, e] = await Promise.all([api('GET', '/operations?' + p), api('GET', '/expenses?' + p)]);
  S.ops.rows = o.rows; S.ops.expenses = e.expenses;
}
export async function refresh() { await loadFor(S.user?.role); render(); }
