/* MindStrike 2 Nexus — EQUIP A SWORD. Pairs with nxsword.css.
   Tap a collected sword in the Sword Book (Endless Tower) to equip it; tap again to put it away. Saved in PRO.eqsw (sword number
   1..12, 0/missing = none; old saves just have none). The equipped sword floats on Aris's back in Boss Duels, the duel intro and
   the Endless Tower (added to Aris's sprite, so it follows every pose; it swings on attack and fades when she is knocked out).
   Tiny bonus, Boss Duels only: hits +3% (common) / +4% (rare) / +5% (epic) / +6% (legendary), added to NXARM.stats().dmg.
   Names/rarities mirror SW in js/nxtower.js. Wraps NXSP.mount and NXARM.stats; nothing else is changed. */
(function(){
const doc=document;
const R={1:'c',2:'r',3:'e',4:'r',5:'l',6:'r',7:'c',8:'c',9:'c',10:'e',11:'r',12:'e'};
const COL={c:'#b9c4cf',r:'#4ad0ff',e:'#c07aff',l:'#ffd34a'},BON={c:.03,r:.04,e:.05,l:.06};
const owned=()=>{try{return window.NXSWORDS?NXSWORDS.owned():(Array.isArray(PRO.twsw)?PRO.twsw:[])}catch(e){return[]}};
const save=()=>{try{LS.set('ms_pro',PRO)}catch(e){}};
/* equipped sword number, or 0 (also 0 if the save names a sword that is not owned) */
function cur(){try{const n=+PRO.eqsw||0;return n&&R[n]&&owned().includes(n)?n:0}catch(e){return 0}}
function set(n){try{PRO.eqsw=n||0;save()}catch(e){}refresh()}
const bonus=()=>{const n=cur();return n?BON[R[n]]:0};
const pct=n=>Math.round(BON[R[n]]*100);

/* ---------- bonus: Boss Duel reads NXARM.stats() at the start of each duel ---------- */
if(window.NXARM&&NXARM.stats){const base=NXARM.stats;NXARM.stats=function(){const s=base.apply(this,arguments);const b=bonus();if(b&&s)s.dmg=(s.dmg||0)+b;return s}}

/* ---------- the sword on Aris ---------- */
const WHERE='#nxD,nx-tws,nd-intro,nx-twcb';
/* the badge sits just before Aris's sprite in the same box (so it is drawn behind her) and is placed on her back from the
   measured body box of her idle frame (each armour sheet has Aris at a slightly different spot) */
const BODY={};
function body(key){if(BODY[key])return Promise.resolve(BODY[key]);const M=NXSP.META[key];return new Promise(res=>{const im=new Image();
 im.onload=()=>{try{const c=doc.createElement('canvas');c.width=M.fw;c.height=M.fh;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,M.fw,M.fh).data;
  let l=M.fw,r=0,t=M.fh,bt=0;for(let y=0;y<M.fh;y+=2)for(let i=0;i<M.fw;i+=2)if(d[(y*M.fw+i)*4+3]>40){if(i<l)l=i;if(i>r)r=i;if(y<t)t=y;if(y>bt)bt=y}
  res(BODY[key]=r>l?{l:l/M.fw,r:r/M.fw,t:t/M.fh,b:bt/M.fh}:{l:.2,r:.5,t:.1,b:.95})}catch(e){res({l:.2,r:.5,t:.1,b:.95})}};
 im.onerror=()=>res({l:.2,r:.5,t:.1,b:.95});im.src=`img/bosses/${key}_idle.webp`})}
function place(sp){const b=sp.previousElementSibling;if(!b||b.nodeName!=='NX-EQSW'||!b._bx)return;const w=sp.offsetWidth,h=sp.offsetHeight;if(!w||!h)return;
 const B=b._bx,ty=(parseFloat((sp.style.translate||'').split(' ')[1])||0)/100*h,bh=(B.b-B.t)*h,sz=bh*.62;
 b.style.width=b.style.height=sz.toFixed(1)+'px';b.style.left=(sp.offsetLeft+w*(B.l+(B.r-B.l)*.22)-sz/2).toFixed(1)+'px';b.style.top=(sp.offsetTop+ty+h*B.t+bh*.24-sz/2).toFixed(1)+'px'}
function badge(sp,key){const old=sp.previousElementSibling;if(old&&old.nodeName==='NX-EQSW')old.remove();const n=cur();if(!n||!sp.parentElement)return null;
 key=key||((sp.style.backgroundImage||'').match(/(aris_[a-z]+)_/)||[])[1];if(!key||!NXSP.META[key])return null;
 const box=sp.parentElement;if(getComputedStyle(box).position==='static')box.style.position='relative';
 const b=doc.createElement('nx-eqsw');b.style.setProperty('--rc',COL[R[n]]);b.innerHTML=`<img src="img/col/col_sword${n}.webp" alt="">`;sp.before(b);
 body(key).then(B=>{b._bx=B;place(sp);requestAnimationFrame(()=>place(sp))});return b}
if(window.NXSP&&NXSP.mount){const mount=NXSP.mount;NXSP.mount=function(el,key){const P=mount.apply(this,arguments);
 try{if(P&&P.el&&/^aris_/.test(key)&&el.closest&&el.closest(WHERE)){badge(P.el,key);const play=P.play;
  P.play=function(a){const r=play.apply(this,arguments);const b=P.el.previousElementSibling;if(b&&b.nodeName==='NX-EQSW'){place(P.el);b.classList.toggle('ko',a==='die');
   if(a==='attack'){b.classList.remove('swing');void b.offsetWidth;b.classList.add('swing')}}return r}}}catch(e){}return P}}
/* re-dress any Aris already on screen (after equip/unequip), and keep the sword in place when the screen size changes */
const arisSprites=()=>[...doc.querySelectorAll('nd-sprite')].filter(sp=>{try{return /aris_/.test(sp.style.backgroundImage)&&sp.closest(WHERE)}catch(e){return false}});
function refresh(){arisSprites().forEach(sp=>badge(sp))}
let rt=0;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>arisSprites().forEach(place),150)});

/* ---------- equip from the Sword Book ---------- */
function deck(ov){if(!ov||ov.dataset.eq)return;ov.dataset.eq='1';const cells=ov.querySelectorAll('nx-swi'),o=owned();
 cells.forEach((c,i)=>{const n=i+1;if(o.includes(n)){c.dataset.eqsw=n;c.setAttribute('role','button');c.tabIndex=0}});
 const p=doc.createElement('nx-eqtip');ov.querySelector('nx-swgrid')?.after(p);mark(ov)}
function mark(ov){const n=cur();ov.querySelectorAll('nx-swi').forEach(c=>c.classList.toggle('sweq',+c.dataset.eqsw===n&&!!n));
 const p=ov.querySelector('nx-eqtip');if(p)p.innerHTML=n?`⚔️ Duel hits <b>+${pct(n)}%</b>`:owned().length?'👆 Tap a sword to equip':''}
function pick(c){const ov=c.closest('nx-swbook'),n=+c.dataset.eqsw;if(!n)return;const on=cur()===n;set(on?0:n);mark(ov);
 if(!on){c.classList.remove('swpop');void c.offsetWidth;c.classList.add('swpop');try{NXSFX.play('swing',.7)}catch(e){}}}
doc.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('nx-swbook nx-swi[data-eqsw]');if(c){e.stopPropagation();pick(c)}},true);
doc.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const c=e.target.closest&&e.target.closest('nx-swbook nx-swi[data-eqsw]');if(c){e.preventDefault();pick(c)}});
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeName==='NX-SWBOOK')deck(n)}).observe(doc.body,{childList:true});

window.NXEQSW={cur,set,bonus,refresh};
})();
