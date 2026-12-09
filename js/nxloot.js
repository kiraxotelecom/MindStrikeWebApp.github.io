/* MindStrike 2 Nexus — LOOT: win-streak chests + Boss Blitz dragons.
   Win streak = AI matches won in a row (not previews). A loss or draw resets it. Counted by wrapping global xpEnd(win).
   8 streak chests (the unused Envato chests 2–7, 9, 10) at 3/5/10/15/20/25/30/40 wins in a row: coins (+ gems later on). Each pays once ever.
   4 dragons (Envato dragon set) for Boss Blitz: beat 2 / 3 / 4 bosses in one run, and a full 5/5 clear. Each pays gems once ever.
   Read from the Boss Blitz result card (<nd-rres>, beaten bosses = nd-gm.won), so nxduel.js is not touched.
   Save: PRO.lt = {ws: streak now, wb: best streak, c: [paid chest milestones], d: [owned dragon ids]}. Missing = fresh, old saves fine.
   Shown: a pop for each reward (queued), a 🔥 chip on the match result card, and the LAIR (tap the dragon row on the Boss Blitz tile).
   Console test: NXLOOT.win(n) sets the streak to n-1 and counts one win · NXLOOT.blitz(k) fakes a Boss Blitz result · NXLOOT.lair() · NXLOOT.reset(). */
(function(){
const doc=document;
const P=()=>{try{return PRO}catch(e){return null}};
const save=()=>{try{LS.set('ms_pro',PRO)}catch(e){}try{profUI()}catch(e){}};
const CX=n=>{try{return cx(n)}catch(e){return n}};
/* [wins in a row, chest picture, coins (before cx), gems] */
const CH=[[3,2,100,0],[5,3,200,0],[10,4,400,1],[15,5,600,2],[20,6,800,2],[25,7,1000,3],[30,9,1200,3],[40,10,1600,5]];
/* [id, bosses beaten in one run, picture, name, gems] */
const DR=[['ember',2,1,'EMBER',1],['rosie',3,4,'ROSIE',2],['twin',4,3,'JADE',3],['shadow',5,2,'SHADOW',5],['frost',0,5,'FROST',4]];/* 2.0.31: FROST (0 = not a Boss Blitz prize: tower and Frontier only) */
const st=()=>{const p=P();if(!p)return null;const t=p.lt||(p.lt={});t.ws=t.ws||0;t.wb=t.wb||0;if(!Array.isArray(t.c))t.c=[];if(!Array.isArray(t.d))t.d=[];return t};

/* ---------- reward pops (one at a time) ---------- */
const Q=[];let busy=false;
function next(){if(busy||!Q.length)return;busy=true;show(Q.shift())}
function queue(r,delay){setTimeout(()=>{Q.push(r);next()},delay||0)}
function snd(k){try{if(k==='pop'&&window.NXMSFX&&NXMSFX.pop)return NXMSFX.pop();if(k==='jingle'&&window.NXMSFX&&NXMSFX.jingle)return NXMSFX.jingle()}catch(e){}try{sfx(k==='pop'?'fanfare':'boss_laugh')}catch(e){}}
function show(r){const el=doc.createElement('nx-lt');el.className=r.kind;
 const pay=`${r.coins?`<span>💰 <b>${r.coins}</b></span>`:''}${r.gems?`<span>💎 <b>${r.gems}</b></span>`:''}`;
 if(r.kind==='chest')el.innerHTML=`<nx-ltx><nx-ltb>🔥 ${r.n}</nx-ltb><nx-ltc><img class="cl" src="img/chests/chest${r.img}_closed.webp" alt=""><img class="op" src="img/chests/chest${r.img}_full.webp" alt=""></nx-ltc><nx-ltp>${pay}</nx-ltp></nx-ltx>`;
 else el.innerHTML=`<nx-ltx><nx-ltb>${r.tag||`⚔️ ${r.n === 5 ? '5/5' : r.n}`}</nx-ltb><nx-ltd><img src="img/dragons/dragon${r.img}.png" alt=""></nx-ltd><nx-ltn>🐉 ${r.name}${r.lv>1?` <i>★${r.lv}</i>`:''}</nx-ltn><nx-ltp>${pay}</nx-ltp></nx-ltx>`;
 doc.body.appendChild(el);requestAnimationFrame(()=>el.classList.add('on'));
 const open=()=>{el.classList.add('open');snd(r.kind==='chest'?'pop':'jingle');try{burst(r.kind==='chest'?['🪙','✨','💰']:['🔥','🐉','✨'],r.kind==='chest'?24:30)}catch(e){}};
 const t1=setTimeout(open,r.kind==='chest'?900:350);let gone=0;
 const close=()=>{if(gone)return;gone=1;clearTimeout(t1);clearTimeout(t2);el.classList.add('out');setTimeout(()=>{el.remove();busy=false;next()},350)};
 const t2=setTimeout(close,4800);el.addEventListener('click',()=>{if(!el.classList.contains('open'))return open();close()})}

/* ---------- win streak chests ---------- */
function count(win){const t=st();if(!t)return;
 if(!win){t.ws=0;save();return}
 t.ws++;t.wb=Math.max(t.wb,t.ws);
 CH.forEach(c=>{if(t.ws>=c[0]&&!t.c.includes(c[0])){t.c.push(c[0]);const coins=CX(c[2]);try{PRO.gold+=coins}catch(e){}if(c[3])try{gems(c[3],'🔥 '+c[0]+' wins in a row')}catch(e){}
  queue({kind:'chest',n:c[0],img:c[1],coins,gems:c[3]},1800)}});
 save()}
if(typeof window.xpEnd==='function'){const _x=window.xpEnd;window.xpEnd=function(win){let ok=false;try{ok=G&&G.mode==='AI'&&!(P()&&P().pv)}catch(e){}
 const r=_x.apply(this,arguments);if(ok)try{count(!!win);G._lt=st().ws}catch(e){}return r}}

/* result card chip: 🔥 streak · next chest */
function chip(){let ws=0;try{ws=G&&G._lt}catch(e){}if(!ws||ws<2)return;const vm=doc.querySelector('#s-end .vp .vm');if(!vm||vm.querySelector('.nxlt'))return;
 const t=st(),nx=CH.find(c=>!t.c.includes(c[0])&&c[0]>ws),s=doc.createElement('span');s.className='nxlt';
 s.innerHTML=`🔥 ${ws}${nx?` <img src="img/chests/chest${nx[1]}_closed.webp" alt="">${nx[0]}`:''}`;s.title='Wins in a row';vm.appendChild(s)}
const end=doc.getElementById('s-end');if(end)new MutationObserver(chip).observe(end,{childList:true,subtree:true});

/* ---------- Boss Blitz dragons ---------- */
function blitz(k){const t=st();if(!t)return;let d=0;
 DR.forEach(x=>{if(x[1]&&k>=x[1]&&!t.d.includes(x[0])){t.d.push(x[0]);try{gems(x[4],'🐉 '+x[3])}catch(e){}queue({kind:'dragon',n:x[1],img:x[2],name:x[3],gems:x[4]},1400+d);d+=200}});
 save()}
new MutationObserver(ms=>{ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeName==='ND-RRES'&&!n._lt){n._lt=1;blitz(n.querySelectorAll('nd-gm.won').length)}}))}).observe(doc.body,{childList:true});

/* ---------- LAIR: dragons + chests, locked ones dark ---------- */
function lair(){const t=st()||{ws:0,wb:0,c:[],d:[]};const old=doc.querySelector('nx-lair');if(old)old.remove();
 const el=doc.createElement('nx-lair');
 const dl=t.dl||{},dr=DR.map((x,i)=>{const own=t.d.includes(x[0]),l=dl[x[0]]||1;return `<nx-lairi class="dr ${own?'own':''}" style="--d:${(i*.08).toFixed(2)}s"><img src="img/dragons/dragon${x[2]}.png" alt="${own?x[3]:''}"><small>${own?x[3]:(x[1]?'⚔️ '+(x[1]===5?'5/5':x[1])+' · ':'')+'🗼 · 🗺️'}</small>${own?`<nx-lairl>${'★'.repeat(l)}${'☆'.repeat(5-l)}</nx-lairl>`:''}</nx-lairi>`}).join('');
 const ch=CH.map((c,i)=>{const own=t.c.includes(c[0]);return `<nx-lairi class="ch ${own?'own':''}" style="--d:${(.3+i*.05).toFixed(2)}s"><img src="img/chests/chest${c[1]}_${own?'full':'closed'}.webp" alt=""><small>🔥 ${c[0]}</small></nx-lairi>`}).join('');
 el.innerHTML=`<nx-lairx><button type="button" class="x" aria-label="Close">✕</button><h3>🐉 LAIR</h3><nx-lairg class="d">${dr}</nx-lairg><p>🔥 <b>${t.ws}</b> · best <b>${t.wb}</b></p><nx-lairg class="c">${ch}</nx-lairg></nx-lairx>`;
 doc.body.appendChild(el);requestAnimationFrame(()=>el.classList.add('on'));
 el.addEventListener('click',e=>{if(e.target===el||e.target.closest('.x')){try{sfx('click')}catch(x){}el.remove()}})}

/* Boss Blitz tile: a dragon row that opens the LAIR */
function tile(){const c=doc.getElementById('nrCard');if(!c||c.querySelector('nx-ltr'))return;const t=st()||{c:[],d:[]};
 const r=doc.createElement('nx-ltr');r.setAttribute('role','button');r.setAttribute('aria-label','Open the Lair');
 r.innerHTML=DR.map(x=>`<img class="${t.d.includes(x[0])?'own':''}" src="img/dragons/dragon${x[2]}.png" alt="">`).join('')+`<b>📦 ${t.c.length}/${CH.length}</b>`;
 r.addEventListener('click',e=>{e.stopPropagation();try{sfx('click')}catch(x){}lair()});(c.querySelector('div')||c).appendChild(r)}
const ml=doc.getElementById('miniList');if(ml)new MutationObserver(tile).observe(ml,{childList:true,subtree:true});
tile();

/* dragon fights (js/nxdragon.js): beating a dragon tames it (joins the Lair) or, if it is already here, levels it up (★1–5).
   Saved in PRO.lt.dl = {dragonId: level}. Rewards are paid by nxdragon.js; this shows the pop. */
function tame(id,o){const t=st();if(!t)return 0;o=o||{};const x=DR.find(v=>v[0]===id);if(!x)return 0;const dl=t.dl||(t.dl={}),own=t.d.includes(id);
 if(!own){t.d.push(id);dl[id]=1}else if(o.up!==false)dl[id]=Math.min(5,(dl[id]||1)+1);save();
 queue({kind:'dragon',tag:o.tag||'🐉',img:x[2],name:x[3],lv:dl[id],gems:o.gems||0,coins:o.coins||0},o.delay||900);return dl[id]}
window.NXLOOT={lair,blitz,state:st,tame,DR,
 win:n=>{const t=st();t.ws=Math.max(0,(n||1)-1);count(true)},
 lose:()=>count(false),
 reset:()=>{const p=P();if(p){delete p.lt;save()}}};
})();
