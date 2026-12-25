/* MindStrike 2 Nexus — TRIBUTE (2.0.33): beaten generals sometimes send a gift from a region you hold on the Conquest Map.
   One gift at a time, for one random held region (never a region lost to rebels). The next one comes 2–4 days after you open it,
   so it stays a surprise. Prize: coins 60%, Armory pack 28%, gems 12% (1, or 2 from the later regions).
   Save: PRO.tg = {at: time of the next gift (-1 = no region held yet), r: region id holding a gift, k: 'c'|'p'|'g'}. Missing = old save:
   players who already hold a region get their first gift at once, new conquerors a day after their first region.
   Shown: 🎁 on the home CONQUEST tile, on the region chip, and a chest on the region card. Pop reuses the nx-lt styles of nxloot.css.
   Console test: NXTRIB.now(r,'p') puts a gift on region r · NXTRIB.state(). */
(function(){
const doc=document,W=window,DAY=864e5;
const C=()=>{try{return Function('return CAMP')()}catch(e){return []}};
const P=()=>{try{return PRO}catch(e){return null}};
const save=()=>{try{LS.set('ms_pro',PRO)}catch(e){}};
const held=()=>{try{return grHeld()}catch(e){return []}};
const wait=()=>Date.now()+DAY*(2+Math.random()*2);
function st(){const p=P();if(!p)return null;if(!p.tg||typeof p.tg!=='object')p.tg={at:held().length?Date.now():-1};return p.tg}
/* region index with a gift ready, or -1 */
function ready(){const t=st();if(!t)return -1;const h=held();
 if(t.at===-1){if(h.length){t.at=Date.now()+DAY;save()}return -1}
 if(t.at-Date.now()>5*DAY)t.at=wait();/* phone clock was moved back */
 if(Date.now()<t.at||!h.length)return -1;
 let i=C().findIndex(R=>R.id===t.r);
 if(!h.includes(i)){i=h[Math.floor(Math.random()*h.length)];t.r=C()[i].id}
 if(!t.k){const x=Math.random();t.k=x<.6?'c':x<.88?'p':'g';save()}
 return i}
function paintHome(){const b=doc.getElementById('mapBtn');if(!b)return;const on=ready()>=0,o=b.querySelector('.tgB');if(on&&!o){const e=doc.createElement('em');e.className='bd tgB';e.textContent='🎁';b.appendChild(e)}else if(!on&&o)o.remove()}
function chip(i){const b=doc.querySelector(`#mapList nx-rsel [data-rs="${i}"]`);if(b&&!b.querySelector('.tgC')){const e=doc.createElement('em');e.className='tgC';e.textContent='🎁';b.appendChild(e)}}
function paintMap(){const L=doc.getElementById('mapList');if(!L)return;const i=ready();
 if(i<0){L.querySelectorAll('.tgG,.tgC').forEach(e=>e.remove());return}
 chip(i);const el=L.querySelectorAll(':scope>.mreg')[i];if(!el||el.querySelector('.tgG'))return;
 const g=doc.createElement('button');g.type='button';g.className='tgG';g.setAttribute('aria-label','Open the gift from '+C()[i].gen.n);
 g.innerHTML='<img src="img/chests/chest1_closed.webp" alt=""><b>GIFT!</b>';(el.querySelector('p')||el.querySelector('h3')).after(g)}
function open(){const i=ready();if(i<0)return;const t=st(),R=C()[i],k=t.k;let pay,em;
 PRO.tg={at:wait()};
 if(k==='g'){const n=i>=4?2:1;PRO.gems=(PRO.gems||0)+n;pay=`💎 <b>${n}</b>`;em='💎'}
 else if(k==='p'){PRO.inv.pack=(PRO.inv.pack||0)+1;pay='🎒 <b>PACK</b>';em='🎒'}
 else{const c=cx(120+40*i);PRO.gold+=c;pay=`💰 <b>${c}</b>`;em='🪙'}
 save();try{profUI()}catch(e){}paintMap();paintHome();pop(R,pay,em)}
function pop(R,pay,em){const el=doc.createElement('nx-lt');el.className='chest trib';
 el.innerHTML=`<nx-ltx><nx-ltb>${R.e} ${R.gen.s}</nx-ltb><nx-ltc><img class="cl" src="img/chests/chest1_closed.webp" alt=""><img class="op" src="img/chests/chest1_full.webp" alt=""></nx-ltc><nx-ltp><span>${pay}</span></nx-ltp></nx-ltx>`;
 doc.body.appendChild(el);requestAnimationFrame(()=>el.classList.add('on'));
 const go=()=>{if(el.classList.contains('open'))return;el.classList.add('open');try{NXMSFX.pop()}catch(e){try{sfx('fanfare')}catch(x){}}try{burst([em,'✨','🎁'],24)}catch(e){}};
 const t1=setTimeout(go,900),t2=setTimeout(close,5200);let gone=0;
 function close(){if(gone)return;gone=1;clearTimeout(t1);clearTimeout(t2);el.classList.add('out');setTimeout(()=>el.remove(),350)}
 el.addEventListener('click',()=>el.classList.contains('open')?close():go())}
const _m=W.mapUI;if(_m)W.mapUI=function(){const o=_m.apply(this,arguments);try{paintMap()}catch(e){}return o};
/* nxmenus rebuilds the chips after each redraw */
const ml=doc.getElementById('mapList');if(ml)new MutationObserver(()=>{try{const i=ready();if(i>=0)chip(i)}catch(e){}}).observe(ml,{childList:true,subtree:true});
doc.addEventListener('click',e=>{if(e.target.closest('.tgG')){e.stopPropagation();try{sfx('click')}catch(x){}open()}},true);
const mb=doc.getElementById('mapBtn');if(mb)new MutationObserver(()=>{try{paintHome()}catch(e){}}).observe(mb,{childList:true});
setInterval(()=>{try{paintHome()}catch(e){}},60000);
st();save();paintHome();
W.NXTRIB={state:st,ready,open,now(r,k){PRO.tg={at:Date.now(),r:C()[r||0].id,k:k||'c'};save();paintHome();try{mapUI()}catch(e){}}};
})();
