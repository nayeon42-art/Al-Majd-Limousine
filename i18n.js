// Language: Arabic (default) or English. tr() picks a string; L() picks from an [ar, en] pair or an object with name_ar/name_en.

export let LANG = localStorage.getItem('majd_lang') || 'ar';
export function setLang(l) { LANG = l; localStorage.setItem('majd_lang', l); }
export const tr = (a, e) => LANG === 'ar' ? a : e;
export const L = o => o ? (Array.isArray(o) ? (LANG === 'ar' ? o[0] : o[1]) : (LANG === 'ar' ? (o.ar ?? o.name_ar ?? o.model_ar) : (o.en ?? o.name_en ?? o.model_en))) : '';
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
