// Reading files the user picks: images are shrunk to JPEG in the browser, PDFs are sent as they are.
import { tr } from './js-core-i18n.js';

// Image files are shrunk in the browser before upload; PDFs go as they are.
export function fileToB64(f) {
  return new Promise((res, rej) => {
    if (!/^image\/(jpeg|png|webp)$|^application\/pdf$/.test(f.type)) return rej(new Error(tr('المسموح صور أو PDF فقط', 'Only images or PDF')));
    if (f.size > 10 * 1024 * 1024) return rej(new Error(tr('الملف أكبر من ١٠ ميغابايت', 'File is larger than 10 MB')));
    if (f.type === 'application/pdf') {
      if (f.size > 4 * 1024 * 1024) return rej(new Error(tr('ملف PDF أكبر من ٤ ميغابايت', 'PDF is larger than 4 MB')));
      const r = new FileReader(); r.onload = () => res({ b64: r.result.split(',')[1], preview: null }); r.onerror = rej; r.readAsDataURL(f); return;
    }
    const url = URL.createObjectURL(f), img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      const d = c.toDataURL('image/jpeg', 0.82); res({ b64: d.split(',')[1], preview: d });
    };
    img.onerror = () => rej(new Error(tr('تعذّر قراءة الصورة', 'Could not read the image')));
    img.src = url;
  });
}
// Car photos: shrunk to at most 1280px, JPEG ~80% — small enough for phones on slow networks.
export function photoToB64(f) {
  return new Promise((res, rej) => {
    if (!/^image\//.test(f.type)) return rej(new Error(tr('صور فقط', 'Images only')));
    const url = URL.createObjectURL(f), img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1280 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      res({ b64: c.toDataURL('image/jpeg', 0.8).split(',')[1] });
    };
    img.onerror = () => rej(new Error(tr('تعذّر قراءة الصورة', 'Could not read the image')));
    img.src = url;
  });
}
