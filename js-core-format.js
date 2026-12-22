// Money, currency and date formatting.
import { LANG, tr } from './js-core-i18n.js';

export const CUR = { SDG: ['جنيه سوداني', 'Sudanese pound'], USD: ['دولار', 'US dollar'], SAR: ['ريال سعودي', 'Saudi riyal'] };
export const money = (v, cur = 'SDG') => { const n = (Math.round(+v * 100) / 100).toLocaleString('en', { maximumFractionDigits: cur === 'SDG' ? 0 : 2 }); return cur === 'USD' ? '$' + n : cur === 'SAR' ? n + ' ' + tr('ر.س', 'SAR') : n + ' ' + tr('ج.س', 'SDG'); };
// Amount as markup for screens: the number stands out, the currency unit is small and muted.
export const moneyH = (v, cur = 'SDG') => { const t = money(v, cur); const m = t.match(/^(\$?)([\d,.\-]+)\s*(.*)$/); return m ? `<span class="amt">${m[1]}${m[2]}${m[3] ? `<small>${m[3]}</small>` : ''}</span>` : t; };
export const today = () => new Date(Date.now() + 2 * 36e5).toISOString().slice(0, 10);
export const addDays = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
export const daysBetween = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
export const fmtD = d => d ? new Date(d.length === 10 ? d + 'T00:00:00Z' : d).toLocaleDateString(LANG === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '—';
export const fmtT = d => new Date(d).toLocaleString(LANG === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
export const dayWord = n => tr(n === 1 ? 'يوم' : n === 2 ? 'يومين' : 'أيام', n === 1 ? 'day' : 'days');
