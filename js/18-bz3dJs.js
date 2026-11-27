
/* v1.9.48: KIRAXO 3D. A lighting layer on top of BZ.svg (the flat boss characters above). Same API, same moods, same pose parts (.zA .zC .zL .zR .zH ...), so shop, gallery, boss fight and endings pick it up with no other change.
   What it does to every figure: (1) each flat fill becomes a lit gradient (warm top-left light, cool violet shadow, per colour); (2) cylinder shading on torso and arms; (3) a sphere-lit face with nose, cheek and brow-shadow, a neck shadow, an accent-colour rim light and a soft backlight; (4) glossy eyes with catch-lights; (5) pauldron + helmet specular highlights; (6) a soft contact shadow; (7) per-world ambient particles (embers, snow, bubbles, data bits, stars, spores).
   Animation (CSS in #bz3dCss): breathing, blinking, a slow look-around, cape sway, a helmet shine sweep, drifting particles. Disabled for reduced-motion and inside the endings (#kxE). To switch the whole layer off: set window.BZ3D=0 before this script, or delete this block. */
(function(){
if(!window.BZ||window.BZ3D===0||window.BZ.d3)return;
const svg0=window.BZ.svg;let U=0;
/* v1.9.50: the relief (specular) filter is OFF by default. It laid a glassy, mottled sheen over every Kiraxo and blurred them while they animated. The gradients, rim light and animation stay. Opt back in with localStorage ms_bz3d='relief'. */
let RELIEF=0;try{if(localStorage.getItem('ms_bz3d')==='relief'&&!(navigator.deviceMemory&&navigator.deviceMemory<=2)&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches))RELIEF=1}catch(e){}
/* ---- colour helpers ---- */
const px=h=>{h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return[n>>16&255,n>>8&255,n&255]};
const hx=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const lum=c=>(.299*c[0]+.587*c[1]+.114*c[2])/255;
const WARM=[255,244,222],COOL=[22,8,40];
const lit=c=>{const l=lum(c);return{hi:hx(mix(c,WARM,.2+.3*l)),mid:hx(mix(c,WARM,.04)),lo:hx(mix(c,COOL,.66-.14*l))}};
/* which looks wear a dome-type helmet that can take a specular streak (copy of the hg column in SP) */
const NOSCAR=new Set(['samurai','oni','tengu','yeti','frostgiant','jungle','stampede']);
/* alien faces: [skin, eye glow] */
const ALIEN={astral:['#a99ad6','#7ee8ff'],starmaw:['#86b3a0','#d4b8ff']};
const DOME=new Set(['','caesar','warlord','oni','ice','scorpion','cyber','mainframe','samurai','tengu','elephant','leviathan','stampede','gold','djinn']);
/* ambient particle recipe per world group: [shape, colour, rise direction] */
const AMB={'':['e','#ffb347',-1],caesar:['e','#ffb347',-1],warlord:['e','#ffb347',-1],
cyber:['b','#19f2ff',-1],virus:['s','#7dff3a',-1],mainframe:['b','#19f2ff',-1],
samurai:['p','#ffc2d4',1],oni:['e','#ff6a3a',-1],tengu:['p','#ffc2d4',1],
ice:['f','#ffffff',1],yeti:['f','#ffffff',1],frostgiant:['f','#bfe8ff',1],
buganda:['e','#f2b705',-1],elephant:['d','#d8b070',-1],drumlord:['e','#f2b705',-1],
gold:['d','#ffd45a',-1],djinn:['s','#b49cff',-1],scorpion:['d','#ffb84a',-1],
astral:['t','#ffe9a0',-1],starmaw:['t','#d4b8ff',-1],
atlantis:['o','#bff8ff',-1],leviathan:['o','#9ff0ff',-1],
alchemist:['s','#e87bff',-1],jungle:['s','#b8f060',-1],stampede:['d','#d8a040',-1]};
const PS=[[14,128,0,3.1],[104,132,1.1,3.7],[24,96,2.0,4.3],[98,104,.5,3.3],[8,70,2.7,4.0],[112,76,1.6,3.5],[34,142,3.2,4.6]];
function parts(k,ac,u){const a=AMB[k]||AMB[''],c=a[1],dir=a[2];
 return `<g class="bz3pt" style="--pd:${dir}">`+PS.map(([x,y,d,t],i)=>{const r=(1+((i*7)%5)*.28).toFixed(2);
  const sh=a[0]==='b'?`<rect x="${x-r}" y="${y-r}" width="${r*2}" height="${r*2}" fill="${c}"/>`:a[0]==='t'?`<path d="M${x} ${y-r*1.8}L${x+r*.5} ${y-r*.5}L${x+r*1.8} ${y}L${x+r*.5} ${y+r*.5}L${x} ${y+r*1.8}L${x-r*.5} ${y+r*.5}L${x-r*1.8} ${y}L${x-r*.5} ${y-r*.5}Z" fill="${c}"/>`:a[0]==='o'?`<circle cx="${x}" cy="${y}" r="${r*1.3}" fill="none" stroke="${c}" stroke-width=".7"/>`:`<circle cx="${x}" cy="${y}" r="${a[0]==='f'?r*.8:r}" fill="${c}"/>`;
  return `<g class="bz3p" style="animation-delay:${-d}s;animation-duration:${t}s">${sh}</g>`}).join('')+'</g>'}
function svg3(k,role,seed,pose){
 let s=svg0(k,role,seed,pose);const u='z'+(++U),em=role==='emperor';
 /* accent colour: the first glow-class shape, falling back to gold */
 const am=s.match(/class="gl"[^>]*?(?:fill|stroke)="(#[0-9a-fA-F]{3,6})"/),ac=am?am[1]:'#f2c14e';
 /* v1.9.49: no scars on these looks (random scar line + claw/crack marks); alien faces for astral and starmaw */
 if(NOSCAR.has(k)){s=s.replace(/<path d="M70 44L80 66"[^>]*\/><path d="M68 52L74 50M72 60L78 58"[^>]*\/>/,'').replace(/(<g class="bzDh">)[\s\S]*?(<\/g>)/,'$1$2')}
 const ALN=ALIEN[k];
 if(ALN){const o=(s.match(/<path d="M34 50Q34 26 60 25Q86 26 86 50L85 68[^>]*fill="(#[0-9a-fA-F]{3,6})"/)||[])[1];if(o)s=s.split(o).join(ALN[0]);
  s=s.replace(/<path d="M70 44L80 66"[^>]*\/><path d="M68 52L74 50M72 60L78 58"[^>]*\/>/,'').replace(/<path d="M60 58L56 75Q60 78 64 75"[^>]*\/>/,'').replace(/<path d="M38 74Q40 98 60 104Q80 98 82 74Q74 88 60 88Q46 88 38 74Z"[^>]*\/>/,'')
   .replace('<g data-s="idle">','<g data-s="x">').replace('<g data-s="smug">','<g data-s="x">').replace('<g data-s="rage">','<g data-s="x">')}
 const sk0=(s.match(/<path d="M34 50Q34 26 60 25Q86 26 86 50L85 68[^>]*fill="(#[0-9a-fA-F]{3,6})"/)||[])[1]||'#c58a60';
 /* 1) flat fills -> lit gradients. Big shapes (torso, cape, pauldrons) get a cylinder gradient with a bounce light from the accent colour; small ones a diagonal one. */
 const seen={};let defs='';let gi=0;const acx=px(ac.length===4?'#'+ac[1]+ac[1]+ac[2]+ac[2]+ac[3]+ac[3]:ac);
 const wid=t=>{let m;if((m=t.match(/ d="([^"]*)"/))){const d=m[1];if(/[a-z]/.test(d.replace(/[zZ]/g,'')))return 0;const n=(d.match(/-?\d+\.?\d*/g)||[]).map(Number);let lo=1e9,hi=-1e9;for(let i=0;i<n.length;i+=2){lo=Math.min(lo,n[i]);hi=Math.max(hi,n[i])}return hi-lo}
  if((m=t.match(/ rx="([\d.]+)"/)))return m[1]*2;if((m=t.match(/ width="([\d.]+)"/)))return +m[1];if((m=t.match(/ r="([\d.]+)"/)))return m[1]*2;return 0};
 s=s.replace(/<(?:path|ellipse|circle|rect|polygon)\b[^>]*>/g,t=>t.includes('M34 50Q34 26 60 25Q86 26 86 50L85 68')?t.replace(/fill="#[0-9a-fA-F]{3,6}"/,`fill="url(#${u}FS)"`):t.replace(/fill="(#[0-9a-fA-F]{3}|#[0-9a-fA-F]{6})"/,(m,c)=>{const w=wid(t),kind=w>=32?'f':'d',key=c.toLowerCase()+kind;
  if(!seen[key]){const id=u+'g'+(gi++),L=lit(px(c)),bn=hx(mix(px(L.lo),acx,.28));seen[key]=id;
   defs+=kind==='f'?`<linearGradient id="${id}" x1="0" y1=".08" x2="1" y2=".22"><stop offset="0" stop-color="${L.mid}"/><stop offset=".2" stop-color="${L.hi}"/><stop offset=".5" stop-color="${L.mid}"/><stop offset=".86" stop-color="${L.lo}"/><stop offset="1" stop-color="${bn}"/></linearGradient>`
   :`<linearGradient id="${id}" x1=".12" y1="0" x2=".88" y2="1"><stop offset="0" stop-color="${L.hi}"/><stop offset=".42" stop-color="${L.mid}"/><stop offset="1" stop-color="${L.lo}"/></linearGradient>`}
  return `fill="url(#${seen[key]})"`}));
 const skm=s.match(/<path d="M34 50Q34 26 60 25Q86 26 86 50L85 68Q82 80 72 90L60 99L48 90Q38 80 35 68Z" fill="url\(#[^)]*\)"\/>/);
 const SK=px(sk0);defs+=`<radialGradient id="${u}FS" cx=".38" cy=".3" r=".78"><stop offset="0" stop-color="${hx(mix(SK,WARM,.34))}"/><stop offset=".42" stop-color="${hx(mix(SK,WARM,.05))}"/><stop offset=".8" stop-color="${hx(mix(SK,COOL,.3))}"/><stop offset="1" stop-color="${hx(mix(SK,COOL,.52))}"/></radialGradient>`;
 /* shared defs */
 defs+=`<radialGradient id="${u}F" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3a0c1c" stop-opacity=".24"/></radialGradient>
<linearGradient id="${u}C" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#1a0630" stop-opacity="0"/><stop offset="1" stop-color="#1a0630" stop-opacity=".5"/></linearGradient>
<linearGradient id="${u}V" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".75" stop-color="#1a0630" stop-opacity="0"/><stop offset="1" stop-color="#1a0630" stop-opacity=".34"/></linearGradient>
<radialGradient id="${u}B"><stop offset="0" stop-color="${ac}" stop-opacity=".78"/><stop offset=".6" stop-color="${ac}" stop-opacity=".3"/><stop offset="1" stop-color="${ac}" stop-opacity="0"/></radialGradient>
<radialGradient id="${u}S"><stop offset="0" stop-color="#000" stop-opacity=".62"/><stop offset=".6" stop-color="#000" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<radialGradient id="${u}E" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`;
 /* 2) contact shadow + backlight */
 s=s.replace(/<ellipse( class="zSh")? cx="60" cy="163" rx="30" ry="4.5" fill="url\(#[^)]*\)" opacity="\.3"\/>/,(m,c)=>`<ellipse${c||''} cx="60" cy="163" rx="40" ry="7" fill="url(#${u}S)"/>`);
 s=s.replace(/<circle class="gl" cx="60" cy="92" r="64" fill="url\(#[^)]*\)" opacity="\.13"\/>/,`<circle class="gl" cx="60" cy="90" r="74" fill="url(#${u}B)"/>`);
 if(!em)s=s.replace(/(<ellipse[^>]*cx="60" cy="163"[^>]*\/>)/,`$1<ellipse class="gl" cx="60" cy="100" rx="52" ry="62" fill="url(#${u}B)" opacity=".5"/>`);
 /* ambient particles, behind the body */
 const P=parts(k,ac,u);
 s=s.replace(/<g class="bod">/,P+'<g class="bod">').replace(/<g class="zA">/,P+'<g class="zA">');
 /* cape sway hook */
 s=s.replace(/<path d="M34 72Q8 112 14 158L106 158Q112 112 86 72Z"/,'<path class="bz3c" d="M34 72Q8 112 14 158L106 158Q112 112 86 72Z"').replace(/<path d="M34 72Q14 114 20 154L42 154ZM86 72Q106 114 100 154L78 154Z"/,'<path class="bz3c2" d="M34 72Q14 114 20 154L42 154ZM86 72Q106 114 100 154L78 154Z"');
 /* 3) face: sphere light, nose, cheek, brow shadow, rim */
 if(skm){const face=skm[0].replace(/fill="url\([^)]*\)"/,`fill="url(#${u}F)"`);
  const nk='<path d="M49 84L48 100Q60 109 72 100L71 84Z" fill="#12041f" opacity=".3"/>';
  s=s.replace(/(<path d="M50 82L47 114L73 114L70 82Z"[^>]*\/>)/,'$1'+nk);
  s=s.replace(skm[0],skm[0]+`<path d="M58.5 62L57 75" stroke="#fff" stroke-width="1.7" stroke-linecap="round" opacity=".2"/><ellipse cx="41.5" cy="71" rx="5.2" ry="3.2" fill="#fff" opacity=".1" transform="rotate(-20 41.5 71)"/><path d="M86 52L85 68Q82 80 72 90" stroke="${ac}" stroke-width="1.7" fill="none" stroke-linecap="round" opacity=".55"/><path d="M35 54L35 68Q38 80 47 88" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".18"/>`)}
 /* 4) head-level overlays (above hair/helmet, below the damage cracks): eye gloss, blink lids, helmet specular */
 const skin=(s.match(/<path d="M34 50Q34 26 60 25[^>]*?fill="url\(#([^)]*)\)"/)||[])[1],
  lid=skin?`<g data-s="idle smug"><g class="bz3l"><path d="M37.5 60.2Q47.5 54.4 57.5 61Q47.5 64.4 37.5 60.2Z" fill="url(#${skin})"/></g><g class="bz3l bz3l2"><path d="M82.5 60.2Q72.5 54.4 62.5 61Q72.5 64.4 82.5 60.2Z" fill="url(#${skin})"/></g></g>`:'',
  gloss=`<g data-s="idle smug rage"><circle cx="49.6" cy="59.4" r="1.15" fill="#fff" opacity=".95"/><circle cx="73.6" cy="59.4" r="1.15" fill="#fff" opacity=".95"/><circle cx="46.6" cy="61.4" r=".6" fill="#fff" opacity=".6"/><circle cx="70.6" cy="61.4" r=".6" fill="#fff" opacity=".6"/></g>`,
  dome=DOME.has(k)?`<g class="bz3s"><path d="M33 41Q36 28 52 23.5" stroke="#fff" stroke-width="2.8" fill="none" stroke-linecap="round" opacity=".5"/><ellipse cx="45" cy="28" rx="5.5" ry="2" transform="rotate(-24 45 28)" fill="url(#${u}E)"/></g>`:'';
 const al=ALN?(()=>{const g=ALN[1],E=(d1,d2)=>`<path d="${d1}" fill="#05030c"/><path d="${d2}" fill="#05030c"/>`,
   GL=(a,b)=>`<ellipse cx="${a}" cy="59.2" rx="3" ry="1.3" fill="#fff" opacity=".85" transform="rotate(24 ${a} 59.2)"/><ellipse cx="${b}" cy="59.2" rx="3" ry="1.3" fill="#fff" opacity=".85" transform="rotate(-24 ${b} 59.2)"/>`,
   NO='<circle cx="58" cy="77" r=".9" fill="#12041f" opacity=".6"/><circle cx="62" cy="77" r=".9" fill="#12041f" opacity=".6"/>';
  return `<g data-s="idle">${E('M33 54Q47 52 59 67Q45 71 33 54Z','M87 54Q73 52 61 67Q75 71 87 54Z')}<path class="gl" d="M43 61Q48 62 53 65M77 61Q72 62 67 65" stroke="${g}" stroke-width="1.4" fill="none" stroke-linecap="round"/>${GL(42,78)}${NO}<path d="M54 88H66" stroke="#2a1038" stroke-width="1.7" stroke-linecap="round"/></g>`+
  `<g data-s="smug">${E('M33 58Q47 55 59 67Q45 69 33 58Z','M87 58Q73 55 61 67Q75 69 87 58Z')}<path class="gl" d="M44 63Q49 63.5 53 65.5M76 63Q71 63.5 67 65.5" stroke="${g}" stroke-width="1.3" fill="none" stroke-linecap="round"/>${NO}<path d="M52 87Q60 91.5 68 86" stroke="#2a1038" stroke-width="1.7" fill="none" stroke-linecap="round"/></g>`+
  `<g data-s="rage">${E('M32 51Q47 52 59 68Q44 70 32 51Z','M88 51Q73 52 61 68Q76 70 88 51Z')}<path d="M32 51Q47 52 59 68M88 51Q73 52 61 68" stroke="#ff3b2a" stroke-width="1.3" fill="none"/><path class="gl" d="M44 60Q49 62 53 66M76 60Q71 62 67 66" stroke="#ff7a5a" stroke-width="1.6" fill="none" stroke-linecap="round"/>${NO}<path d="M51 87Q60 83 69 87" stroke="#2a1038" stroke-width="1.9" fill="none" stroke-linecap="round"/></g>`})():'';
 s=s.replace('<g class="bzDh">',(ALN?al:lid+gloss)+(ALN?'':dome)+'<g class="bzDh">');
 /* 5) torso cylinder shading (+ vertical falloff), arm shading, pauldron highlights */
 s=s.replace(/(<path d="M32 78L21 106"[^>]*\/>)/,'$1<path d="M30.4 79.5L19.9 105" stroke="#fff" stroke-opacity=".3" stroke-width="2.4" stroke-linecap="round"/><path d="M34.2 80.5L24.2 106" stroke="#12041f" stroke-opacity=".3" stroke-width="2.6" stroke-linecap="round"/>');
 s=s.replace(/(<path d="M88 78L99 106"[^>]*\/>)/,'$1<path d="M86.4 79.5L97 105" stroke="#fff" stroke-opacity=".26" stroke-width="2.4" stroke-linecap="round"/><path d="M90.2 80.5L101 106" stroke="#12041f" stroke-opacity=".32" stroke-width="2.6" stroke-linecap="round"/>');
 const PAD=`<g class="bz3pad"><path d="M20 80Q21 69 32 65.5" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".46"/><path d="M100 80Q99 69 88 65.5" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".24"/><circle cx="26" cy="74" r="1.6" fill="url(#${u}E)"/><circle cx="94" cy="74" r="1.4" fill="url(#${u}E)" opacity=".7"/></g>`;
 const AO=`<ellipse cx="60" cy="98" rx="21" ry="9" fill="url(#${u}S)" opacity=".7"/><ellipse cx="34" cy="84" rx="7" ry="10" fill="url(#${u}S)" opacity=".55"/><ellipse cx="86" cy="84" rx="7" ry="10" fill="url(#${u}S)" opacity=".55"/>`;
 s=s.replace('<g class="zH">',AO+PAD+'<g class="zH">');
 if(!pose)s=s.replace(/<g transform="translate\(2\.4,0\) scale\(\.96\)">/,AO+PAD+'<g transform="translate(2.4,0) scale(.96)">');
 if(ALN)s=s.split('L85 68Q82 80 72 90L60 99L48 90Q38 80 35 68Z').join('L84 70Q79 87 68 95L60 107L52 95Q41 87 36 70Z');
 /* defs go first inside the svg */
 if(RELIEF){defs+=`<filter id="${u}R" x="-8%" y="-6%" width="116%" height="112%" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .45 .8 .2 0 0" result="lm"/><feGaussianBlur in="lm" stdDeviation="1.05" result="bm"/><feSpecularLighting in="bm" surfaceScale="2.4" specularConstant=".55" specularExponent="15" lighting-color="#fff2dc" result="sp"><feDistantLight azimuth="228" elevation="48"/></feSpecularLighting><feComposite in="sp" in2="SourceAlpha" operator="in" result="spc"/><feComposite in="SourceGraphic" in2="spc" operator="arithmetic" k1="0" k2="1" k3=".62" k4="0"/></filter>`;s=s.replace('<g class="bod">',`<g class="bod" filter="url(#${u}R)">`).replace('<g class="zA">',`<g class="zA" filter="url(#${u}R)">`)}
 s=s.replace(/(<svg[^>]*>)/,`$1<defs>${defs}</defs>`);
 return s}
window.BZ.svg=svg3;window.BZ.d3=1;
const st=document.createElement('style');st.id='bz3dCss';st.textContent=`
/* breathing: the body now also swells a touch on the in-breath */
@keyframes bzBob{50%{transform:translateY(-4px) scale(1.012,1.024)}}
/* blink: lids drop for a moment every ~5s, the right eye a hair later */
.bz .bz3l{transform-box:fill-box;transform-origin:50% 0;transform:scaleY(0);animation:bz3bl 5.2s infinite}
.bz .bz3l2{animation-delay:.04s}
@keyframes bz3bl{0%,93%,100%{transform:scaleY(0)}95.5%,97%{transform:scaleY(1.18)}}
/* slow look-around: the head turns and tilts a little, weapon-side first */
.bz g[transform="translate(2.4,0) scale(.96)"]{transform-origin:60px 90px;animation:bz3hd 7s ease-in-out infinite}
@keyframes bz3hd{0%,100%{transform:translate(2.4px,0) scale(.96) rotate(0)}22%{transform:translate(3.4px,-.4px) scale(.96) rotate(1.6deg)}52%{transform:translate(1.4px,.2px) scale(.96) rotate(-1.4deg)}78%{transform:translate(2.6px,-.3px) scale(.96) rotate(.5deg)}}
.bz[data-m=smug] g[transform="translate(2.4,0) scale(.96)"]{animation:none;transform:translate(2.4px,-1.2px) scale(.96) rotate(-4deg);transition:transform .3s}
.bz[data-m=hurt] g[transform="translate(2.4,0) scale(.96)"]{animation:bz3hu .25s linear infinite alternate}
@keyframes bz3hu{from{transform:translate(1px,1px) scale(.96) rotate(5deg)}to{transform:translate(3.6px,1.6px) scale(.96) rotate(8deg)}}
.bz[data-m=rage] g[transform="translate(2.4,0) scale(.96)"]{animation:bz3rg .13s linear infinite alternate}
@keyframes bz3rg{from{transform:translate(1.2px,.4px) scale(.97) rotate(-1.6deg)}to{transform:translate(3.6px,-.6px) scale(.97) rotate(1.6deg)}}
.bz[data-m=dead] g[transform="translate(2.4,0) scale(.96)"]{animation:none;transform:translate(2.4px,5px) scale(.96) rotate(14deg);transition:transform .6s}
/* cape sway (emperors) */
.bz .bz3c,.bz .bz3c2{transform-origin:60px 72px;animation:bz3cp 4.2s ease-in-out infinite}
.bz .bz3c2{animation-delay:-.7s;animation-duration:3.6s}
@keyframes bz3cp{0%,100%{transform:skewX(0) scaleX(1)}50%{transform:skewX(-2.2deg) scaleX(1.035)}}
.bz[data-m=rage] .bz3c,.bz[data-m=rage] .bz3c2{animation-duration:.5s}
/* helmet shine sweeps across the dome */
.bz .bz3s{animation:bz3sh 6s ease-in-out infinite}
@keyframes bz3sh{0%,100%{opacity:.35;transform:translateX(0)}50%{opacity:1;transform:translateX(7px)}}
/* ambient particles */
.bz .bz3p{opacity:0;animation:bz3pr 3.6s linear infinite;transform-box:fill-box;transform-origin:center}
@keyframes bz3pr{0%{opacity:0;transform:translateY(0) scale(.6)}18%{opacity:.95}100%{opacity:0;transform:translateY(calc(var(--pd,-1)*-46px)) scale(1.1)}}
.bz .bz3pt[style*="--pd:1"] .bz3p{animation-name:bz3pf}
@keyframes bz3pf{0%{opacity:0;transform:translate(0,-34px) scale(.7)}18%{opacity:.95}100%{opacity:0;transform:translate(6px,14px) scale(1)}}
.bz[data-m=dead] .bz3pt,.bz[data-m=hurt] .bz3pt{opacity:.35}
.bz[data-m=rage] .bz3p{animation-duration:1.4s!important}
@media (prefers-reduced-motion:reduce){.bz .bz3l,.bz .bz3c,.bz .bz3c2,.bz .bz3s,.bz .bz3p,.bz g[transform="translate(2.4,0) scale(.96)"]{animation:none!important}.bz .bz3p{opacity:.5}}
/* inside the endings the script drives the pose, so the idle layer stays out of the way */
#kxE .bz .bz3c,#kxE .bz .bz3c2,#kxE .bz g[transform="translate(2.4,0) scale(.96)"],#kxE .bz .bz3s{animation:none!important}
`;
document.head.appendChild(st);
})();
