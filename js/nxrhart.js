/* MindStrike 2 Nexus — BOSS RUSH + KIRAXO GALLERY ART (2.0.25). The new chibi world bosses (NXSP sprites, img/bosses/<world>_*.webp,
   the same ones the Boss Duels use) replace the old flat BZ.svg Kiraxo art:
   1. Boss Rush fight card (rhCard in js/02.js): the world's boss sprite, hurt when a shield layer breaks, dies when the boss falls,
      attacks when you run out of tries.
   2. Kiraxo Gallery (#kxBody, drawn by kxOpen in js/12.js): each look shows its world's boss (still frame) with a tier badge.
   3. NXRHA.beaten(world): a world's boss counts as beaten once its first region is conquered (PRO.wm[world].d, or PRO.sr[world]).
      js/nxcards.js uses it to lock (dim + 🔒) the Boss Rush medallions of bosses not beaten yet.
   1b. (2.0.26) Boss Rush START plays the ten bosses as real Boss Duels.
   Styles: nxrhart.css. No edits to js/02.js or js/12.js. */
(function(){
const doc=document,$=s=>doc.querySelector(s);
const g=n=>{try{return Function('return typeof '+n+'!=="undefined"?'+n+':undefined')()}catch(e){return undefined}};
const has=k=>!!(window.NXSP&&NXSP.has(k));
function beaten(w){const P=g('PRO')||{},q=(P.wm||{})[w];return !!((q&&q.d)||(P.sr&&P.sr[w]))}
window.NXRHA={beaten};

/* ---------- 1. Boss Rush fight card ---------- */
let SP=null,last={bi:-1,li:0};
function wrap(name,after,before){const o=window[name];if(typeof o!=='function')return;window[name]=function(){try{before&&before.apply(this,arguments)}catch(e){}const r=o.apply(this,arguments);try{after&&after.apply(this,arguments)}catch(e){}return r}}
wrap('rhCard',function(){const X=g('X'),RH=g('RH');if(!X||X.k!=='rush'||!RH)return;const B=RH[X.bi],box=$('#mgBoard .rhP');if(!B||!box||!has(B.w))return;
 box.classList.add('nxsp');SP=NXSP.mount(box,B.w);if(!SP)return;
 const fell=X.bd>=X.bi+1,hit=X.bi===last.bi&&X.li>last.li;last={bi:X.bi,li:X.li};
 if(fell)SP.play('die',{hold:true});else if(hit)SP.play('hurt');
 if(X.li>=X.lyN-1&&X.li>0&&!fell)box.classList.add('rage')});
const atk=()=>{try{const X=g('X');if(SP&&X&&X.k==='rush'&&SP.el.isConnected)SP.play('attack')}catch(e){}};
wrap('rhLose',null,atk);
/* shield holds (out of tries, a charge used): rhFire shows the "smug" mood; the sprite attacks instead */
let sh0=0;wrap('rhFire',function(){try{const X=g('X');if(X&&X.k==='rush'&&X.sh<sh0)atk()}catch(e){}},function(){try{const X=g('X');sh0=X?X.sh:0}catch(e){}});

/* ---------- 1b. 2.0.26: START runs the ten bosses as real Boss Duels (NXDUEL.rush with a fixed list), in RH order.
   Armory gear still sets SCAN / FOCUS / SHIELD. HP carries over (+25 between bosses). The result goes through the mini game's
   own end (mgOver → mgEnd → rhEnd): best score, bosses beaten, clears, coins/XP (score/4) and the rush/<uid> ranking.
   Score: boss i (0-9) = 120+40·i, clear bonus 500, + up to 200 for HP left at the end. ---------- */
{const o=window.rhBegin;if(typeof o==='function')window.rhBegin=function(){const X=g('X'),RH=g('RH');
 if(!X||X.k!=='rush'||!RH||!window.NXDUEL||!NXDUEL.rush)return o.apply(this,arguments);
 X.intro=0;X.t0=Date.now();X.busy=true;X.bi=0;X.bd=0;const gx=X.g||{};
 const ok=NXDUEL.rush({list:RH.map(b=>b.w),label:'BOSS RUSH',pow:{SCAN:gx.sc||2,FOCUS:gx.fo||1,SHIELD:gx.sh||2},onEnd:r=>{const x=g('X');if(!x||x.k!=='rush'||x.done)return;
  const N=RH.length,k=Math.min(N,r.kills);let sc=0;for(let i=0;i<k;i++)sc+=120+40*i;const clr=k>=N;if(clr)sc+=500+Math.round(200*Math.max(0,r.hp||0)/(r.mhp||100));
  x.score=sc;x.bd=k;x.bi=Math.min(k,N-1);try{g('mgUpd')()}catch(e){}
  const B=RH[x.bi];try{g('mgSet')(clr?'👑 ALL TEN DOWN!':`💀 ${B.n} stopped you.`)}catch(e){}
  try{g('mgOver')(clr?'🏆 BOSS RUSH CLEARED!':`👑 ${k}/${N} bosses`)}catch(e){}}});
 if(!ok)return o.apply(this,arguments)}}

/* boss names match the duel's (FROST GIANT KIRAXO → KONUNGR KIRAXO …) */
try{const RH=g('RH');if(RH&&window.NXDUEL&&NXDUEL.rushName)RH.forEach(b=>{const n=NXDUEL.rushName(b.w);if(n)b.n=n})}catch(e){}

/* ---------- 2. Kiraxo Gallery ---------- */
const ROM=['I','II','III','IV','V'];
function still(el,w){const M=NXSP.META[w];el.innerHTML='';const s=doc.createElement('nx-gsp');const n=M.a.idle||1;
 s.style.cssText=`aspect-ratio:${M.fw}/${M.fh};background-image:url(img/bosses/${w}_idle.webp);background-size:${n*100}% 100%`;el.appendChild(s)}
function gallery(){const body=$('#kxBody'),kx=window.__kx;if(!body||!kx||!kx.KLAD||!window.NXSP)return;
 const seq=[];Object.keys(kx.KLAD).forEach(w=>kx.KLAD[w].forEach((k,i)=>seq.push([w,i])));
 const rows=body.querySelectorAll('.kxr');if(rows.length!==seq.length)return;
 rows.forEach((r,j)=>{const [w,i]=seq[j],f=r.querySelector('.f');if(!f||!has(w)||f.dataset.nxg)return;f.dataset.nxg=1;f.classList.add('nxg');still(f,w);
  f.insertAdjacentHTML('beforeend',`<nx-gt>${ROM[i]||i+1}</nx-gt>`)})}
const kb=$('#kxBody');if(kb)new MutationObserver(gallery).observe(kb,{childList:true});
})();
