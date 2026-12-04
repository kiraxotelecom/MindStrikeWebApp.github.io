/* MindStrike 2 Nexus — FIGHT FX (2.0.24). Short animation + Envato sound for every power, heal, shield and perfect hit.
   NXPFX.power(k, el)  SCAN · FOCUS/DOUBLE · SHIELD/GUARD · RISK/FURY · STEAL · JAM · INTEL · DESP · HEAL · FIN
   NXPFX.heal(el)      green glow + rising sparkles (anyone: Aris, the boss, an ally)
   NXPFX.strike(el)    perfect hit: flash, gold shockwaves, star rays, shake + heavy impact
   NXPFX.shield(el,st) boss shield: 'up' | 'soak' (clang) | 'break' (shards) ; NXPFX.block(el) = blocked hit clang
   NXPFX.combo(el,n)   ×n pop ; NXPFX.ready(el) finisher ready sparkle
   The overlay is fixed on <body>, so it works over the duel, the tower, mini games and matches.
   Hooks: nxduel.js / nxtower.js call these directly; match + mini-game powers are wrapped here (usePow, gtPow, rhPow, shotFx, hitFx). */
(function(){
const doc=document;
const S=k=>{try{window.NXSFX&&NXSFX.play(k.k||k,k.v||1)}catch(e){}};
const V=(k,v)=>{try{window.NXSFX&&NXSFX.voice(k,v||.9)}catch(e){}};
const rm=()=>{try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return true;const r=Function('return typeof RM!=="undefined"?RM:undefined')();return typeof r==='function'?!!r():!!r}catch(e){return false}};
function pt(el){if(!el)return{x:innerWidth/2,y:innerHeight*.45};const r=el.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height*.45,w:r.width,h:r.height}}
function box(el,cls,ms){const p=pt(el),b=doc.createElement('nx-pfx');b.className=cls;b.style.left=p.x+'px';b.style.top=p.y+'px';b.style.setProperty('--s',Math.max(.7,Math.min(1.6,(p.h||120)/140)).toFixed(2));
 doc.body.appendChild(b);setTimeout(()=>b.remove(),ms||1300);return b}
function parts(b,n,ch,fn){for(let i=0;i<n;i++){const e=doc.createElement('i');if(ch)e.textContent=typeof ch==='function'?ch(i):ch;fn(e,i);b.appendChild(e)}}
const rnd=(a,b)=>a+Math.random()*(b-a);
function glow(el,col,ms){if(!el||!el.animate)return;try{el.animate([{filter:'none'},{filter:`drop-shadow(0 0 16px ${col}) brightness(1.3)`},{filter:'none'}],{duration:ms||800})}catch(e){}}

/* ---- HEAL: green column, sparkles and crosses float up ---- */
function heal(el,quiet){if(!quiet)S('heal');glow(el,'#5aff8a',900);if(rm())return;const b=box(el,'heal',1500);b.appendChild(doc.createElement('b'));
 parts(b,12,i=>i%3?'':'✚',(e,i)=>{e.style.cssText=`--x:${rnd(-46,46)}px;--d:${rnd(.0,.5).toFixed(2)}s;--h:${rnd(70,130)}px;--z:${rnd(.6,1.2).toFixed(2)}`;if(i%3)e.className='dot'})}

/* ---- powers ---- */
const PK={SCAN:'scan',FOCUS:'focus',DOUBLE:'focus',SHIELD:'shield',GUARD:'shield',RISK:'fury',FURY:'fury',STEAL:'steal',LEECH:'steal',JAM:'jam',INTEL:'intel',SECRET:'intel',DESP:'desp',HEAL:'heal',FIN:'ready'};
const PS={scan:'scan',focus:'charge',shield:'shield_up',fury:'fury',steal:'buff',jam:'buff',intel:'buff',desp:'fury',ready:'sparkle'};
function power(k,el){const t=PK[String(k||'').toUpperCase()]||'buff';if(t==='heal')return heal(el);S(PS[t]||'buff');if(t==='shield')glow(el,'#6fd3ff',800);if(t==='fury')glow(el,'#ff7a1a',800);if(rm())return;
 const b=box(el,'pw '+t,1400);
 if(t==='scan')parts(b,3,'',(e,i)=>e.style.animationDelay=i*.18+'s');
 else if(t==='focus'){parts(b,2,'',()=>{});parts(b,2,'⚡',(e,i)=>{e.className='bolt';e.style.setProperty('--x',(i?38:-38)+'px')})}
 else if(t==='shield')parts(b,2,'',(e,i)=>e.style.animationDelay=i*.12+'s');
 else if(t==='fury'||t==='desp')parts(b,14,'',(e)=>{e.style.cssText=`--x:${rnd(-40,40)}px;--h:${rnd(50,110)}px;--d:${rnd(0,.35).toFixed(2)}s`});
 else if(t==='steal')parts(b,8,'',(e,i)=>{const a=i/8*Math.PI*2;e.style.cssText=`--x:${Math.cos(a)*70}px;--y:${Math.sin(a)*70}px;--d:${(i*.04).toFixed(2)}s`});
 else if(t==='jam')parts(b,1,'🌀',()=>{});
 else if(t==='intel')parts(b,1,'👁️',()=>{});
 else if(t==='ready')parts(b,10,'✦',(e,i)=>{const a=i/10*Math.PI*2;e.style.cssText=`--x:${Math.cos(a)*54}px;--y:${Math.sin(a)*54}px;--d:${(i*.03).toFixed(2)}s`});
 else parts(b,8,'✦',(e,i)=>{const a=i/8*Math.PI*2;e.style.cssText=`--x:${Math.cos(a)*50}px;--y:${Math.sin(a)*50}px;--d:0s`})}

/* ---- PERFECT POWER STRIKE ---- */
let lastStrike=0;
function strike(el,shakeEl){const n=Date.now();if(n-lastStrike<500)return;lastStrike=n;S('impact');setTimeout(()=>S({k:'crit',v:.75}),70);try{navigator.vibrate&&navigator.vibrate([40,30,90])}catch(e){}if(rm())return;
 const b=box(el,'strike',1100);b.appendChild(doc.createElement('b'));parts(b,3,'',(e,i)=>{e.className='ring';e.style.animationDelay=i*.09+'s'});
 parts(b,12,'',(e,i)=>{e.className='ray';e.style.setProperty('--a',(i*30+rnd(-6,6))+'deg')});parts(b,10,'★',(e)=>{const a=rnd(0,Math.PI*2),v=rnd(60,120);e.className='star';e.style.cssText+=`;--x:${Math.cos(a)*v}px;--y:${Math.sin(a)*v}px`});
 const f=doc.createElement('nx-pflash');doc.body.appendChild(f);setTimeout(()=>f.remove(),400);
 const sh=shakeEl||(el&&el.parentElement);if(sh&&sh.animate)try{sh.animate([{translate:'0 0'},{translate:'-10px 5px'},{translate:'9px -5px'},{translate:'-5px 3px'},{translate:'0 0'}],{duration:380})}catch(e){}}

/* ---- shields ---- */
function shield(el,st){if(st==='up'){S('shield_up');if(rm())return;const b=box(el,'shup',1200);parts(b,3,'',(e,i)=>e.style.animationDelay=i*.15+'s');return}
 if(st==='break'){S('shield_break');if(rm())return;const b=box(el,'shbreak',1000);parts(b,14,'',(e)=>{const a=rnd(0,Math.PI*2),v=rnd(60,130);e.style.cssText=`--x:${Math.cos(a)*v}px;--y:${Math.sin(a)*v}px;--r:${rnd(-200,200)}deg`});return}
 block(el)}
function block(el){S('clang');if(rm())return;const b=box(el,'block',700);b.appendChild(doc.createElement('b'));parts(b,10,'',(e)=>{const a=rnd(-1.2,1.2)+Math.PI,v=rnd(30,70);e.style.cssText=`--x:${Math.cos(a)*v}px;--y:${Math.sin(a)*v}px`})}

/* ---- combo + finisher ready ---- */
function combo(el,n){S('combo');if(rm())return;const b=box(el,'combo',1000);const e=doc.createElement('em');e.textContent='×'+n;b.appendChild(e)}
function ready(el){power('FIN',el)}

window.NXPFX={power,heal,strike,shield,block,combo,ready,voice:V};

/* ================= wraps: main match + mini games ================= */
const g=n=>{try{return Function('return typeof '+n+'!=="undefined"?'+n+':undefined')()}catch(e){return undefined}};
function wrapG(name,fn){const o=g(name);if(typeof o!=='function')return;const w=function(){return fn.call(this,o,arguments)};try{Function('w',name+'=w')(w)}catch(e){}window[name]=w}
const arena=()=>doc.querySelector('#spec')||doc.querySelector('#strike')||null;
/* match powers: a charge was spent → animation over the arena */
wrapG('usePow',function(o,a){const G=g('G'),n=a[0];let pre=null;try{pre=G&&G.pow[G.cur]?G.pow[G.cur][n]:null}catch(e){}const r=o.apply(this,a);
 try{const G2=g('G');if(pre!=null&&G2&&G2.pow[G2.cur]&&G2.pow[G2.cur][n]<pre)power(n,arena()||doc.querySelector(`[data-p="${n}"]`))}catch(e){}return r});
wrapG('useIntel',function(o,a){const r=o.apply(this,a);try{power('INTEL',arena())}catch(e){}return r});
/* exact hit in a match = PERFECT POWER STRIKE on the target */
wrapG('shotFx',function(o,a){const r=o.apply(this,a);try{if(a[2]){const sp=doc.querySelector('#spec');strike(sp,sp&&sp.parentElement)}}catch(e){}return r});
/* boss armour/shield soaks a hit in a match → clang on the shield */
wrapG('hitFx',function(o,a){const r=o.apply(this,a);try{block(doc.querySelector('#shield')||arena())}catch(e){}return r});
/* mini games (Gauntlet, Rush): SCAN / FOCUS buttons */
function mgWrap(name){wrapG(name,function(o,a){const X=g('X'),n=a[0],pre=X?{sc:X.sc,fo:X.fo}:null;const r=o.apply(this,a);
 try{const X2=g('X');if(pre&&X2&&(X2.sc<pre.sc||X2.fo<pre.fo))power(n,doc.querySelector('#mgNum')||doc.querySelector(`#mgPw [data-mp="${n}"]`))}catch(e){}return r})}
mgWrap('gtPow');mgWrap('rhPow');
})();
