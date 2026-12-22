// Brand visuals: icons, car shapes, cities and their colours, city scenes, flag, map pins.
import { tr } from './js-core-i18n.js';

export const ICN={car:'<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
 tuk:'<path d="M3 15V9.5A3.5 3.5 0 0 1 6.5 6H16l3.5 5.5V15"/><path d="M3 10h13.5"/><path d="M11 6v9"/><circle cx="6.5" cy="16" r="2"/><circle cx="17.5" cy="16" r="2"/><path d="M8.5 16h7"/>',
 tag:'<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"/><circle cx="7.5" cy="7.5" r="1.2" fill="currentColor"/>',
 pin:'<path d="M20 10c0 4.9-5.5 10.2-7.4 11.8a1 1 0 0 1-1.2 0C9.5 20.2 4 14.9 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
 x:'<path d="M18 6 6 18M6 6l12 12"/>',search:'<circle cx="11" cy="11" r="7.5"/><path d="m20.5 20.5-4-4"/>',
 share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
 nav:'<path d="M3 11 22 2l-9 19-2-8z"/>',globe:'<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5a14.5 14.5 0 0 1 0 19M12 2.5a14.5 14.5 0 0 0 0 19"/>',
 check:'<path d="M20 6 9 17l-5-5"/>'};
export const BODY={sedan:'M18 86 L18 70 Q20 61 38 59 L68 41 Q76 36 92 36 L148 36 Q160 36 170 45 L190 59 Q216 61 222 70 L222 86 Z',
 suv:'M18 86 L18 56 Q18 48 27 47 L46 46 L62 28 Q66 24 75 24 L182 24 Q191 24 197 32 L213 50 Q222 52 222 62 L222 86 Z',
 pickup:'M18 86 L18 60 Q18 53 27 52 L48 51 L64 31 Q68 27 77 27 L140 27 L140 54 L222 54 L222 86 Z',
 van:'M18 86 L18 48 Q18 32 38 27 L58 22 L214 22 Q222 22 222 30 L222 86 Z'};
export const WIN={sedan:'M76 45 L94 40 L122 40 L122 57 L64 57 Z M128 40 L148 40 Q157 40 164 47 L173 57 L128 57 Z',
 suv:'M68 31 L120 31 L120 46 L54 46 Z M126 31 L180 31 Q186 31 190 36 L198 46 L126 46 Z',
 pickup:'M70 32 L100 32 L100 50 L54 50 Z M106 32 L134 32 L134 50 L106 50 Z',
 van:'M30 34 Q34 29 48 28 L60 28 L60 48 L22 48 Z M68 28 L110 28 L110 48 L68 48 Z M116 28 L158 28 L158 48 L116 48 Z M164 28 L212 28 L212 48 L164 48 Z'};

export const CITIES=[
 {id:'krt',name:['الخرطوم','Khartoum'],tag:['ملتقى النيلين','Where the two Niles meet'],airport:null,
  light:['#0b1f33','#e3f0f4'],dark:['#5cc3d8','#12313a']},
 {id:'pzu',name:['بورتسودان','Port Sudan'],tag:['عروس البحر الأحمر','Bride of the Red Sea'],airport:['مطار بورتسودان الدولي','Port Sudan International Airport'],
  light:['#0b6f86','#d6edf2'],dark:['#5cc3d8','#12313a']},
 {id:'atb',name:['عطبرة','Atbara'],tag:['مدينة الحديد والنار','City of iron and rail'],airport:['مطار عطبرة','Atbara Airport'],
  light:['#3d5a73','#dde5ec'],dark:['#9db8d1','#1f2c39']},
 {id:'ksl',name:['كسلا','Kassala'],tag:['كسلا الوريفة تحت جبال التاكا','Green Kassala beneath the Taka mountains'],airport:['مطار كسلا','Kassala Airport'],
  light:['#5b4a8a','#e6e1f2'],dark:['#b2a3e6','#2a2440']},
 {id:'dog',name:['دنقلا','Dongola'],tag:['أرض النخيل والنوبة','Land of palms and Nubia'],airport:['مطار دنقلا','Dongola Airport'],
  light:['#1d4f9c','#dfe8f6'],dark:['#7ea5ee','#1d2c4a']},
 {id:'shn',name:['شندي','Shendi'],tag:['بوابة البجراوية وأهرامات مروي','Gateway to the Meroë pyramids'],airport:null,
  light:['#9b3b2f','#f4dcd6'],dark:['#ec8f7f','#3b201b']},
 {id:'wad',name:['ود مدني','Wad Madani'],tag:['قلب الجزيرة الخضراء','Heart of the green Gezira'],airport:null,
  light:['#2f6b3f','#dcebdc'],dark:['#7fc58f','#1a3121']}];
export const FLAG=(w=30)=>`<svg class="flag" width="${w}" height="${w/2}" viewBox="0 0 30 15" role="img" aria-label="${tr('علم السودان','Flag of Sudan')}"><rect width="30" height="5" fill="#d21034"/><rect y="5" width="30" height="5" fill="#ffffff"/><rect y="10" width="30" height="5" fill="#000000"/><path d="M0 0 L11 7.5 L0 15Z" fill="#007229"/></svg>`;
export const SUN=`<circle cx="300" cy="34" r="18" fill="var(--ochre)" opacity=".9"/>`;
export const palm=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 Q3 -30 1 -58" stroke="var(--ink)" stroke-width="3" fill="none" opacity=".55"/><g fill="var(--blue)" opacity=".85"><path d="M1 -58 Q-18 -66 -30 -52 Q-14 -60 1 -56Z"/><path d="M1 -58 Q20 -68 32 -52 Q16 -60 1 -56Z"/><path d="M1 -58 Q-8 -78 -24 -78 Q-8 -70 1 -57Z"/><path d="M1 -58 Q12 -80 28 -76 Q10 -70 1 -57Z"/></g><circle cx="-2" cy="-54" r="2.5" fill="var(--ochre)"/><circle cx="4" cy="-53" r="2.5" fill="var(--ochre)"/></g>`;
export const SCENES={
 pzu:`${SUN}<path d="M250 70 L254 32 L262 32 L266 70Z" fill="var(--surface)" stroke="var(--ink)" stroke-opacity=".35"/><rect x="252" y="40" width="12" height="5" fill="var(--clay)"/><rect x="252" y="52" width="12" height="5" fill="var(--clay)"/><path d="M250 28 L258 20 L266 28Z" fill="var(--ink)" opacity=".6"/>
  <g transform="translate(110 54)"><path d="M0 18 L56 18 L48 28 L8 28Z" fill="var(--ochre)"/><path d="M28 16 L28 -26 L4 14Z" fill="var(--surface)" stroke="var(--ink)" stroke-opacity=".3"/><path d="M30 16 L30 -14 L48 14Z" fill="var(--surface)" stroke="var(--ink)" stroke-opacity=".3"/></g>
  <path d="M0 84 Q30 74 60 84 T120 84 T180 84 T240 84 T300 84 T360 84 V120 H0Z" fill="var(--blue)" opacity=".35"/><path d="M0 96 Q30 86 60 96 T120 96 T180 96 T240 96 T300 96 T360 96 V120 H0Z" fill="var(--blue)" opacity=".6"/><path d="M0 108 Q30 100 60 108 T120 108 T180 108 T240 108 T300 108 T360 108 V120 H0Z" fill="var(--blue)"/>`,
 atb:`${SUN}<circle cx="96" cy="40" r="7" fill="var(--muted)" opacity=".25"/><circle cx="84" cy="30" r="9" fill="var(--muted)" opacity=".2"/><circle cx="70" cy="18" r="11" fill="var(--muted)" opacity=".15"/>
  <g fill="var(--blue)"><rect x="90" y="52" width="70" height="36" rx="4"/><rect x="104" y="44" width="10" height="10"/><rect x="140" y="38" width="26" height="50" rx="3"/><rect x="172" y="58" width="80" height="30" rx="3" opacity=".8"/><rect x="258" y="58" width="80" height="30" rx="3" opacity=".65"/></g>
  <rect x="146" y="46" width="14" height="12" rx="2" fill="var(--glass)"/><rect x="90" y="66" width="70" height="4" fill="var(--ochre)"/>
  <g fill="var(--ink)" opacity=".75"><circle cx="106" cy="92" r="7"/><circle cx="130" cy="92" r="7"/><circle cx="154" cy="92" r="7"/><circle cx="190" cy="92" r="6"/><circle cx="234" cy="92" r="6"/><circle cx="276" cy="92" r="6"/><circle cx="320" cy="92" r="6"/></g>
  <rect x="0" y="100" width="360" height="3" fill="var(--ink)" opacity=".5"/><g fill="var(--ochre)" opacity=".7">${Array.from({length:18},(_,i)=>`<rect x="${i*20+4}" y="104" width="12" height="4" rx="1"/>`).join('')}</g><rect x="0" y="110" width="360" height="3" fill="var(--ink)" opacity=".5"/>`,
 ksl:`${SUN}<path d="M150 112 Q150 30 196 26 Q238 26 240 70 Q252 44 272 48 Q300 54 304 112Z" fill="var(--blue)" opacity=".85"/><path d="M60 112 Q66 56 104 52 Q140 52 150 112Z" fill="var(--blue)" opacity=".55"/><path d="M176 40 Q186 70 180 112" stroke="var(--surface)" stroke-opacity=".25" stroke-width="3" fill="none"/>
  <rect x="0" y="108" width="360" height="12" fill="var(--ochre)" opacity=".35"/>${palm(36,112,.9)}${palm(330,112,.8)}<g fill="var(--ochre)"><circle cx="24" cy="104" r="5"/><circle cx="318" cy="104" r="5"/></g>`,
 dog:`${SUN}<path d="M0 98 Q90 88 180 98 T360 96 V112 Q270 104 180 112 T0 110Z" fill="var(--blue)" opacity=".6"/>
  <g transform="translate(176 46)"><rect x="0" y="0" width="92" height="46" fill="var(--surface)" stroke="var(--ink)" stroke-opacity=".25"/><path d="M0 0 L92 0 L92 8 L0 8Z" fill="var(--ochre)" opacity=".8"/><g fill="var(--blue)">${Array.from({length:8},(_,i)=>`<path d="M${i*11.5} 8 l5.75 7 l5.75 -7Z"/>`).join('')}</g><path d="M36 46 V28 Q46 16 56 28 V46Z" fill="var(--blue)"/><circle cx="46" cy="22" r="3" fill="var(--ochre)"/></g>
  ${palm(40,96)}${palm(84,98,.8)}${palm(320,96,.9)}`,
 shn:`${SUN}<path d="M0 104 Q80 92 170 102 T360 98 V120 H0Z" fill="var(--ochre)" opacity=".45"/>
  <g fill="var(--blue)"><path d="M70 104 L96 40 L122 104Z"/><path d="M130 104 L164 22 L198 104Z"/><path d="M210 104 L232 52 L254 104Z" opacity=".8"/><path d="M268 104 L284 66 L300 104Z" opacity=".6"/></g>
  <g fill="var(--surface)" opacity=".25"><path d="M164 22 L198 104 L180 104Z"/><path d="M96 40 L122 104 L110 104Z"/></g><rect x="156" y="88" width="14" height="16" fill="var(--surface)" opacity=".5"/>`,
 wad:`${SUN}<path d="M0 66 Q180 56 360 66 V120 H0Z" fill="var(--blue)" opacity=".25"/>${Array.from({length:6},(_,i)=>`<path d="M0 ${74+i*8} Q180 ${66+i*8} 360 ${74+i*8}" stroke="var(--blue)" stroke-width="3" fill="none" opacity="${.35+i*.1}"/>`).join('')}
  <path d="M0 112 Q120 104 240 112 T360 110 V120 H0Z" fill="var(--glass)"/>
  <g>${[60,96,132,250,286].map((x,i)=>`<path d="M${x} 74 V60" stroke="var(--blue)" stroke-width="2"/><circle cx="${x-5}" cy="58" r="5" fill="var(--surface)" stroke="var(--line)"/><circle cx="${x+5}" cy="56" r="5" fill="var(--surface)" stroke="var(--line)"/><circle cx="${x}" cy="52" r="5" fill="var(--surface)" stroke="var(--line)"/>`).join('')}</g>${palm(196,70,.7)}`};
export const STREETS=(()=>{let d='';for(let i=0;i<10;i++)d+=`M${30+i*44} 0 L${i*44-30} 260 `;for(let j=0;j<7;j++)d+=`M0 ${24+j*38} L400 ${8+j*40} `;return d+'M0 210 Q200 120 400 50 M70 0 Q170 140 120 260 M260 0 Q300 120 380 260'})();
export const PIN=(c,cls)=>`<svg class="pin ${cls}" viewBox="-20 -32 40 52" aria-hidden="true"><ellipse cy="19" rx="7" ry="2.5" fill="rgba(13,59,82,.18)"/><path d="M0 -31 C-12 -31 -19 -22 -19 -12 C-19 3 0 19 0 19 C0 19 19 3 19 -12 C19 -22 12 -31 0 -31Z" fill="${c}"/><circle cy="-12" r="7" fill="#fff"/></svg>`;
