/* MindStrike 2 Nexus — ARIS BATTLE FORM. A heroic, non-cartoon Aris used only in Boss Duels and the armour room.
   Drawn in code (viewBox 0 0 120 200, facing right): fighting stance, sword raised, shield up, cape, shaded armour with a
   side rim-light. Colours, helmet top, shield and weapon follow the equipped armour (NXARM list). She keeps her identity:
   dark hair buns, her skin tone, a glowing "7" on the chest.
   Parts are grouped so the duel can animate them: .bfCape .bfLegs .bfBody .bfArmB(shield) .bfArmF(sword, swings from the
   shoulder) .bfHead; faces are .bfF[data-f] groups switched by NXBF.face(root, state). */
(function(){
let uid=0;
const SK='#b8794c',SKD='#7d4a2a',HAIR='#24123a',HAIRL='#4a2a6a';
function svg(A){A=A||(window.NXARM?NXARM.eq():null)||{id:'tunic',c:{m1:'#a8743e',m2:'#6a4420',tr:'#3a2410',cape:'#7a4a24',acc:'#d8b07a'},helm:'band',shield:'buckler',weap:'wood'};
 const c=A.c,u='bf'+(++uid),m=`url(#${u}m)`,k=`url(#${u}k)`,o=`stroke="${c.tr}" stroke-width="1.4" stroke-linejoin="round"`;
 const defs=`<defs>
  <linearGradient id="${u}m" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c.tr}"/><stop offset=".45" stop-color="${c.m2}"/><stop offset=".8" stop-color="${c.m1}"/><stop offset="1" stop-color="#fff" stop-opacity=".9"/></linearGradient>
  <linearGradient id="${u}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.m1}"/><stop offset=".55" stop-color="${c.m2}"/><stop offset="1" stop-color="${c.tr}"/></linearGradient>
  <linearGradient id="${u}c" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.cape}"/><stop offset="1" stop-color="#0a0505"/></linearGradient>
  <linearGradient id="${u}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${SKD}"/><stop offset=".7" stop-color="${SK}"/><stop offset="1" stop-color="#e2a87a"/></linearGradient>
  <linearGradient id="${u}b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a929c"/><stop offset=".5" stop-color="#f4f7fa"/><stop offset="1" stop-color="#6a727c"/></linearGradient>
  <radialGradient id="${u}g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${c.acc}"/><stop offset="1" stop-color="${c.acc}" stop-opacity="0"/></radialGradient></defs>`;
 /* cape */
 const cape=`<g class="bfCape"><path d="M46 44Q36 46 30 70Q25 105 22 142Q37 149 58 144Q53 116 56 92L70 46Z" fill="url(#${u}c)" ${o}/><path d="M30 92Q27 115 25 140M42 80Q41 112 41 145" stroke="#000" stroke-opacity=".35" stroke-width="1.2" fill="none"/></g>`;
 /* legs: back leg, front leg, boots, greaves */
 const legs=`<g class="bfLegs" transform="translate(0 100) scale(1 .62) translate(0 -100)">
  <path d="M50 100L60 104L48 142L40 180L30 180L38 140Z" fill="#2a1e18" ${o}/><path d="M38 142L48 142L42 178L32 178Z" fill="${m}" ${o}/><path d="M26 178L42 178L45 192L20 192Z" fill="#1c140e" ${o}/>
  <path d="M60 102L72 100L86 140L88 180L78 180L74 142Z" fill="#33251c" ${o}/><path d="M74 142L86 142L88 178L78 178Z" fill="${m}" ${o}/><path d="M76 178L90 178L100 192L74 192Z" fill="#1c140e" ${o}/>
  <path d="M78 150L86 150M77 160L87 160" stroke="${c.tr}" stroke-width="1"/></g>`;
 /* shield arm (behind body) */
 const armB=`<g class="bfArmB"><path d="M46 50L38 74L46 88L52 84L46 72L52 54Z" fill="url(#${u}s)"/></g>`;
 /* body: skirt strips, cuirass, belt, emblem */
 const strips=[44,51,58,65,72].map(x=>`<path d="M${x} 94L${x+7} 94L${x+8} 112L${x-1} 112Z" fill="${m}" ${o}/>`).join('');
 const body=`<g class="bfBody">${strips}
  <path d="M44 44Q58 38 74 44L78 70L74 95L46 95L41 70Z" fill="${m}" ${o}/>
  <path d="M50 54Q59 60 68 54M59 58V90M48 74Q59 80 70 74" stroke="${c.tr}" stroke-width="1.2" fill="none" opacity=".75"/>
  <rect x="44" y="90" width="32" height="6" rx="2" fill="${c.tr}"/><rect x="56" y="89" width="8" height="8" rx="1.5" fill="${c.m1}" ${o}/>
  <circle cx="60" cy="68" r="9" fill="url(#${u}g)" opacity=".55" class="bfGlow"/><text x="60" y="73" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="14" fill="${c.acc}" stroke="${c.tr}" stroke-width=".8" class="bfGlow">7</text>
  <ellipse cx="45" cy="49" rx="10" ry="8" fill="${k}" ${o}/><ellipse cx="74" cy="49" rx="10" ry="8" fill="${k}" ${o}/></g>`;
 /* shield (in front of body, on the back arm) */
 const sh=A.shield==='none'?'':A.shield==='scutum'?`<g class="bfShield"><path d="M24 62Q38 56 50 62L50 104Q38 110 24 104Z" fill="${c.acc}" ${o}/><rect x="27" y="65" width="20" height="36" rx="3" fill="none" stroke="${c.m1}" stroke-width="2"/><circle cx="37" cy="83" r="5" fill="${c.m1}" ${o}/></g>`
  :A.shield==='kite'?`<g class="bfShield"><path d="M24 62Q38 56 50 62L48 84Q44 100 37 108Q30 100 26 84Z" fill="${k}" ${o}/><path d="M37 64V104M27 78H47" stroke="${c.tr}" stroke-width="1.5"/></g>`
  :`<g class="bfShield"><ellipse cx="37" cy="82" rx="${A.shield==='buckler'?11:15}" ry="${A.shield==='buckler'?13:19}" fill="${A.shield==='buckler'?'#6a4420':k}" ${o}/><ellipse cx="37" cy="82" rx="5" ry="6" fill="${c.m1}" ${o}/><ellipse cx="37" cy="82" rx="${A.shield==='buckler'?8:11}" ry="${A.shield==='buckler'?10:15}" fill="none" stroke="${c.acc}" stroke-width="1.6" opacity=".8"/></g>`;
 /* sword arm (swings from the shoulder at 74,50) + weapon */
 const W=A.weap,blade=W==='wood'?`<rect x="-2.6" y="-46" width="5.2" height="42" rx="2" fill="#a07a4a" ${o}/>`
  :W==='axe'?`<rect x="-1.6" y="-52" width="3.2" height="56" rx="1.5" fill="#5a3a1a" ${o}/><path d="M2 -50C18 -52 20 -32 2 -32Z" fill="${k}" ${o}/>`
  :W==='spear'?`<rect x="-1.5" y="-70" width="3" height="78" rx="1.5" fill="#5a3014" ${o}/><path d="M0 -84L5 -70L0 -66L-5 -70Z" fill="url(#${u}b)" ${o}/>`
  :W==='flame'?`<path d="M-2.8 -4L-2.8 -50L0 -58L2.8 -50L2.8 -4Z" fill="#2a2d33" ${o}/><path d="M0 -60C7 -48 -4 -40 3 -28C7 -18 -2 -12 1 -4" stroke="${c.acc}" stroke-width="3" fill="none" class="bfGlow"/>`
  :`<path d="M-3 -4L-3 -54L0 -63L3 -54L3 -4Z" fill="url(#${u}b)" ${o}/><path d="M0 -58V-8" stroke="#5a616b" stroke-width=".8"/>`;
 const weap=`<g class="bfWeapon" transform="translate(98 56) rotate(28)">${blade}<rect x="-8" y="-5" width="16" height="4" rx="1.5" fill="${c.m1}" ${o}/><rect x="-2" y="-1" width="4" height="9" rx="1" fill="#2a1a10"/><circle cy="10" r="2.4" fill="${c.m1}" ${o}/><path class="bfTrail" d="M0 -60" /></g>`;
 const armS=`<g class="bfArmF bfArmS"><path d="M72 46L86 68L98 58L94 52L86 60L78 44Z" fill="url(#${u}s)"/></g>`;
 const armF=`<g class="bfArmF"><path d="M82 62L90 56L95 61L87 68Z" fill="${k}" ${o}/><path d="M92 54L97 57L94 62L90 59Z" fill="url(#${u}s)"/>${weap}</g>`;
 /* head: neck, buns behind, helmet, face (with expression groups), top */
 const top=A.helm==='galea'?`<path d="M58 6C52 -6 66 -8 70 2" fill="none"/><ellipse cx="62" cy="4" rx="5" ry="10" fill="${c.acc}" ${o} transform="rotate(-20 62 4)"/>`
  :A.helm==='crest'?`<ellipse cx="60" cy="8" rx="16" ry="5" fill="${c.acc}" ${o}/>`
  :A.helm==='horn'?`<path d="M50 16C40 12 38 2 42 -2C44 6 48 8 54 10Z" fill="#efeadc" ${o}/><path d="M70 14C80 8 82 -2 78 -6C76 2 72 6 66 8Z" fill="#efeadc" ${o}/>`
  :A.helm==='wing'?`<path d="M48 18C38 14 34 6 36 0C40 6 44 8 50 10Z M48 14C40 8 40 2 42 -2" fill="${c.m1}" ${o}/>`
  :A.helm==='ember'?`<path d="M48 12L50 2L54 10L58 -2L62 8L66 0L70 12Z" fill="${c.m2}" ${o}/>`
  :A.helm==='laurel'?[0,1,2,3,4,5].map(i=>`<ellipse cx="${48+i*5}" cy="${13-Math.sin(i/5*Math.PI)*3}" rx="3.4" ry="1.8" fill="#7fbf3a" stroke="#2f5a10" stroke-width=".6" transform="rotate(${-30+i*12} ${48+i*5} ${13-Math.sin(i/5*Math.PI)*3})"/>`).join(''):'';
 const helmet=A.helm==='band'?`<path d="M49 18Q60 12 73 17L73 21Q60 16 49 22Z" fill="${c.acc}" ${o}/>`
  :`<path d="M47 26C46 10 56 6 63 7C72 8 76 16 75 22L70 21C70 16 66 12 61 12C54 12 52 18 53 26L52 34L47 32Z" fill="${k}" ${o}/><path d="M53 19Q63 15 74 19L73 23Q63 19 54 23Z" fill="${m}" ${o}/>`;
 const EYE=(cx,ry)=>`<ellipse cx="${cx}" cy="27" rx="2.6" ry="${ry}" fill="#fff" stroke="#1a0c06" stroke-width=".7"/><clipPath id="${u}e${cx|0}${(ry*10)|0}"><ellipse cx="${cx}" cy="27" rx="2.6" ry="${ry}"/></clipPath><g clip-path="url(#${u}e${cx|0}${(ry*10)|0})"><circle cx="${cx+.3}" cy="27.2" r="1.75" fill="#2f7ae0"/><circle cx="${cx+.3}" cy="27.2" r="1.75" fill="none" stroke="#163f86" stroke-width=".5"/><circle cx="${cx+.35}" cy="27.25" r=".85" fill="#0a1224"/><circle cx="${cx+.9}" cy="26.5" r=".55" fill="#fff"/></g>`,
  EYES=ry=>EYE(70,ry)+EYE(62.5,ry),BL=`<ellipse cx="72.5" cy="31" rx="2.6" ry="1.4" fill="#ff7a8a" opacity=".35"/><ellipse cx="60.5" cy="31" rx="2.2" ry="1.3" fill="#ff7a8a" opacity=".3"/>`,
  BR=(d,w)=>`<path d="${d}" stroke="#1a0c06" stroke-width="${w||1.5}" stroke-linecap="round" fill="none"/>`;
 const faces=`<g class="bfFaces">
  <g class="bfF" data-f="focus">${EYES(2.4)}${BL}${BR('M66.8 23L73.4 24.2M59.6 24.2L65.8 23')}<path d="M66 33.2Q68.6 33.8 71 33" stroke="#5a2a14" stroke-width="1" fill="none" stroke-linecap="round"/></g>
  <g class="bfF" data-f="attack">${EYES(1.6)}${BL}${BR('M66.4 23.8L73.8 22.6M59.4 22.6L65.6 23.8',1.9)}<path d="M65.6 31.6Q68.6 30.8 72 31.6L71 34.8Q68.6 35.8 66.2 34.8Z" fill="#3a0c08"/><path d="M66.2 31.8H71.4" stroke="#fff" stroke-width=".8"/></g>
  <g class="bfF" data-f="hurt">${EYES(1.15)}${BL}${BR('M66.8 22.6L73.4 24.6M59.6 24.6L66 22.6',1.6)}<path d="M65.6 32.4H71.8" stroke="#fff" stroke-width="2.4"/><path d="M65.6 32.4H71.8M67.6 31.2V33.6M69.8 31.2V33.6" stroke="#3a0c08" stroke-width=".8"/></g>
  <g class="bfF" data-f="low">${EYES(2.5)}${BR('M67 23.2L73.4 24.8M59.6 24.8L66 23.2',1.4)}<path d="M66 34Q68.6 32.6 71 34" stroke="#5a2a14" stroke-width="1.1" fill="none"/><path d="M73.4 30Q74 32 73.2 33" stroke="#7fd0ff" stroke-width="1" fill="none"/></g>
  <g class="bfF" data-f="win">${EYES(2.1)}${BL}${BR('M67 22.6Q70 21.4 73.4 23M59.8 23Q62.6 21.4 65.8 22.6')}<path d="M65.6 31.2Q68.6 35.4 72 31.2Z" fill="#fff" stroke="#5a1a0c" stroke-width="1.1"/></g>
  <g class="bfF" data-f="ko">${EYES(.9)}${BR('M67 24.6L73.4 24.6M59.6 24.6L66 24.6',1.3)}<path d="M66.4 33.4H71" stroke="#5a2a14" stroke-width="1"/></g></g>`;
 const head=`<g class="bfHead" transform="translate(61 39) scale(1.75) translate(-61 -39)"><rect x="56" y="32" width="9" height="9" rx="3" fill="url(#${u}s)" ${o}/>
  <circle cx="47" cy="14" r="6.5" fill="${HAIR}" ${o}/><circle cx="45" cy="25" r="5.5" fill="${HAIR}" ${o}/><path d="M44 12Q47 10 50 12" stroke="${HAIRL}" stroke-width="1.4" fill="none"/>
  <path d="M52 22C52 13 58 10 64 10C72 10 76 16 76 24C76 31 73 37 67 37C60 37 53 31 52 22Z" fill="url(#${u}s)" ${o}/>
  <path d="M52 22C52 13 58 9 65 10C60 12 56 16 55 24Z" fill="${HAIR}"/>${faces}
  <path d="M63 29Q64.5 30.4 63.4 31" stroke="${SKD}" stroke-width=".9" fill="none"/>${helmet}${top}</g>`;
 return `<svg class="bfSvg" viewBox="0 0 120 190" aria-hidden="true" data-arm="${A.id}">${defs}<g transform="translate(0 30)">${cape}${legs}${armB}${armS}${body}${sh}${head}${armF}</g></svg>`}
function face(root,st){const s=root&&root.querySelector?root.querySelector('.bfSvg'):null;if(!s)return;const f={focus:1,attack:1,hurt:1,low:1,win:1,ko:1,crit:'attack'}[st];const k=f===1?st:f||'focus';
 s.querySelectorAll('.bfF').forEach(g=>g.style.display=g.dataset.f===k?'':'none')}
window.NXBF={svg,face};
})();
