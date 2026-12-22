// Al Majd identity (from the company poster): car-line logo in copper, deep navy, teal, white. Tagline «طريقك الآمن».
// The mark is drawn as SVG so it stays sharp at any size.
export const BRAND = { navy: '#0b1f33', teal: '#157a93', tealLight: '#1f9bb5', copper: '#b95d2e', copperLight: '#d08a55' };

let uid = 0;
export function logoMark(w = 54, tone = 'copper') {
  const id = 'lg' + (++uid);
  const stops = tone === 'light' ? ['#ffffff', '#cfe9f0'] : [BRAND.copperLight, BRAND.copper];
  return `<svg class="logomark" width="${w}" height="${Math.round(w * 0.52)}" viewBox="0 0 120 62" role="img" aria-label="Al Majd">
  <defs><linearGradient id="${id}" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="${stops[0]}"/><stop offset="1" stop-color="${stops[1]}"/></linearGradient></defs>
  <g fill="none" stroke="url(#${id})" stroke-linecap="round" stroke-linejoin="round">
    <path d="M6 40 C8 30 18 24 32 21 C40 12 52 8 66 8 C80 8 90 12 98 20" stroke-width="3.2"/>
    <path d="M98 20 L98 14 L106 14" stroke-width="3"/>
    <path d="M32 21 C46 20 60 21 72 25" stroke-width="2.2"/>
    <path d="M8 44 C20 42 30 42 40 44" stroke-width="2.6"/>
    <path d="M10 49 C20 47 28 47 36 49" stroke-width="2.2"/>
    <path d="M14 33 L26 31 M12 37 L24 35" stroke-width="2"/>
    <path d="M40 44 L44 52 L116 52" stroke-width="2.4"/>
    <path d="M54 30 C64 26 80 26 92 30" stroke-width="1.8"/>
  </g></svg>`;
}
export function logoFull(w = 150, tone = 'copper') {
  const c = tone === 'light' ? '#ffffff' : BRAND.copper;
  return `<span class="logofull">${logoMark(w * 0.55, tone)}<span class="logotext" style="color:${c}">ALMAJD CARS RENT</span></span>`;
}
