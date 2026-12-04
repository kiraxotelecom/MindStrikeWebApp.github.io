/* MindStrike 2 Nexus — REBEL LOSS: lose a rebellion, lose the territory.
   Losing (or quitting) a Rebellion battle takes that region away: it shows as 🏴 LOST on the Conquest map,
   its battles are locked and it gets no new rebellions. To win it back, pay coins OR gems for one re-fight
   (price grows with the region). Win the re-fight = region back. Lose = still lost, pay again to retry.
   Stars, region unlocks and the next regions are never touched.
   Wraps globals from js/02.js: grHeld, grBrief, grStart, grEnd, cbrief, mapUI, grUI.
   Save: PRO.rb = {regionId:{n: battle node, an: fall animation shown, p: re-fight paid}}. Missing = nothing lost, old saves fine.
   Console test: NXREBEL.lose(r) marks region r lost · NXREBEL.back(r) returns it · NXREBEL.price(r). */
(function(){
const W=window,doc=document;
const P=()=>{try{return PRO}catch(e){return null}};
const C=()=>{try{return Function('return CAMP')()}catch(e){return null}};
const save=()=>{try{LS.set('ms_pro',PRO)}catch(e){}try{profUI()}catch(e){}};
const st=()=>{const p=P();if(!p)return{};if(!p.rb||typeof p.rb!=='object')p.rb={};return p.rb};
const idOf=r=>{const c=C();return c&&c[r]?c[r].id:null};
const lost=r=>{const id=idOf(r);return !!(id&&st()[id])};
const lostList=()=>{const c=C();return c?c.map((R,r)=>r).filter(r=>lost(r)&&bossOk(r)):[]};
const bossOk=r=>{try{const c=C(),R=c[r];return (PRO.cp[R.id+(R.nodes.length-1)]||0)>0}catch(e){return false}};
/* price: coins 150 → 675 across the 8 regions, or 1–3 gems (1 gem ≈ 700 coins in the shop) */
const price=r=>({c:150+75*r,g:1+Math.floor(r/3)});
const snd=k=>{try{sfx(k)}catch(e){}};
const toastS=h=>{try{toast(h)}catch(e){}};
const LK='<i class="rbI"><img src="img/ico/lock.webp" alt=""></i>';

/* ---------- wraps ---------- */
const _held=W.grHeld;
if(_held)W.grHeld=function(){return _held.apply(this,arguments).filter(r=>!lost(r))};

const _brief=W.grBrief;
if(_brief)W.grBrief=function(r){const out=_brief.apply(this,arguments);try{const b=doc.getElementById('cbB');if(b){const d=doc.createElement('div');d.className='rbWarn';d.innerHTML=LK+' Lose = <b>'+C()[r].n+'</b> lost';b.appendChild(d)}}catch(e){}return out};

/* starting a rebellion marks it at risk: quitting counts as a loss (the game already shows started-but-unfinished as "Rebels Won") */
const _start=W.grStart;
if(_start)W.grStart=function(r){const c=C(),R=c&&c[r];let z=null;try{z=grS().z[R.id]}catch(e){}const was=z&&z.a===1&&!z.f;
 const out=_start.apply(this,arguments);
 try{if(was&&z.f&&!st()[R.id]){st()[R.id]={n:z.n||0,q:1};save()}}catch(e){}return out};

const _end=W.grEnd;
if(_end)W.grEnd=function(win){const c=G&&G.cf;if(c&&c.rb)return endRb(win);
 const R=C()[c.ri];let z=null;try{z=grS().z[R.id]}catch(e){}const live=z&&z.a===1;
 const out=_end.apply(this,arguments);if(!live)return out;
 try{if(win){delete st()[R.id];save();return out}
  const s=st()[R.id]||(st()[R.id]={n:z.n||0});delete s.q;s.an=0;save();const p=price(c.ri);
  return{html:`<br><b>🔥 Rebellion in ${R.n}</b><br><span class="rbTag">${LK} ${R.n} LOST</span><br><small>Win it back on the map · 💰 ${p.c} or 💎 ${p.g}</small>`}}catch(e){return out}};

function endRb(win){const c=G.cf,R=C()[c.ri],s=st()[R.id];
 if(!win){if(s)s.p=0;save();return{html:`<br><b>${LK} ${R.n}</b><br>Not yet! <small>Try again from the map.</small>`}}
 delete st()[R.id];let xp=0;try{xp=xpg(10+5*R.rw);PRO.xp+=xp}catch(e){}save();
 setTimeout(()=>{try{burst(['🚩','✨','⭐'],26)}catch(e){}snd('fanfare')},500);
 return{html:`<br><span class="rbTag back"><i>🚩</i> ${R.n} IS YOURS!</span>${xp?`<br><small>+${xp} XP</small>`:''}`}}

/* lost regions can't be played: tapping a battle opens the win-it-back pop */
const _cb=W.cbrief;
if(_cb)W.cbrief=function(r){if(lost(r)&&bossOk(r)){openPop(r);return}return _cb.apply(this,arguments)};

const _map=W.mapUI;
if(_map)W.mapUI=function(){const out=_map.apply(this,arguments);try{paintMap()}catch(e){}return out};

const _gu=W.grUI;
if(_gu)W.grUI=function(){const out=_gu.apply(this,arguments);try{paintGr()}catch(e){}return out};

/* ---------- map paint ---------- */
function banner(r){const p=price(r),s=st()[idOf(r)];
 return s&&s.p?`<div class="rbBan"><span class="rbF">${LK}</span><button type="button" class="rbGo" data-rbo="${r}">⚔️ FIGHT</button></div>`
  :`<div class="rbBan"><span class="rbF">${LK}</span><button type="button" data-rbo="${r}">💰 ${p.c}</button><button type="button" data-rbo="${r}">💎 ${p.g}</button></div>`}
function paintMap(){const L=doc.getElementById('mapList');if(!L)return;const regs=[...L.querySelectorAll(':scope>.mreg')];
 lostList().forEach(r=>{const el=regs[r];if(!el)return;const s=st()[idOf(r)];el.classList.add('rbL');
  const sp=el.querySelectorAll('h3 span');if(sp[1])sp[1].innerHTML=LK+' LOST';
  const p=el.querySelector('p');if(p)p.outerHTML=banner(r);
  el.querySelectorAll('.cn').forEach(b=>{b.disabled=true;b.classList.add('lk');const sm=b.querySelector('small');if(sm)sm.innerHTML=LK});
  if(!s.an){s.an=1;save();el.classList.add('rbFall');setTimeout(()=>{snd('buzz')},150)}});
 strip()}
function strip(){const L=doc.getElementById('mapList');if(!L)return;const s=L.querySelector(':scope>nx-rsel');if(!s)return;
 lostList().forEach(r=>{const b=s.querySelector(`[data-rs="${r}"]`);if(!b||b.classList.contains('rbL'))return;b.classList.add('rbL');const sm=b.querySelector('small');if(sm)sm.innerHTML=LK})}
/* nxmenus rebuilds the region strip after each redraw: re-mark it */
const ml=doc.getElementById('mapList');if(ml)new MutationObserver(()=>{try{strip()}catch(e){}}).observe(ml,{childList:true,subtree:true});

function paintGr(){const b=doc.getElementById('grBox');if(!b)return;const L=lostList();if(!L.length)return;let box=b.querySelector('.mreg.gr');
 if(!box){b.innerHTML='<div class="mreg gr"><h3><span>🔥 REBELLIONS</span><span></span></h3></div>';box=b.querySelector('.mreg.gr')}
 box.insertAdjacentHTML('beforeend',L.map(r=>`<div class="grr rbRow"><span>${C()[r].e} ${C()[r].n}</span><b class="a3">${LK} Lost</b><button data-rbo="${r}">🚩</button></div>`).join(''))}

/* ---------- win-it-back pop ---------- */
let pop=null;
function openPop(r){const c=C(),R=c[r],p=price(r),s=st()[R.id];if(!s)return;closePop();snd('click');
 pop=doc.createElement('nx-rb');
 pop.innerHTML=`<nx-rbx><button type="button" class="rbX" aria-label="Close">✕</button><nx-rbf><i class="a">${LK}</i><i class="b">🚩</i></nx-rbf><h3>${R.e} ${R.n}</h3><p>⚔️ Win it back!</p>`+
  (s.p?`<div class="rbBtns"><button type="button" class="rbGo" data-rbp="f">⚔️ FIGHT</button></div>`
   :`<div class="rbBtns"><button type="button" data-rbp="c" ${PRO.gold<p.c?'class="no"':''}>💰 ${p.c}</button><button type="button" data-rbp="g" ${(PRO.gems||0)<p.g?'class="no"':''}>💎 ${p.g}</button></div><small>💰 ${PRO.gold} · 💎 ${PRO.gems||0}</small>`)+`</nx-rbx>`;
 pop.dataset.r=r;doc.body.appendChild(pop);requestAnimationFrame(()=>pop&&pop.classList.add('on'))}
function closePop(){if(pop){pop.remove();pop=null}}
function buy(r,k){const p=price(r),s=st()[idOf(r)];if(!s)return closePop();
 if(k==='c'){if(PRO.gold<p.c)return nope('💰');PRO.gold-=p.c}else if(k==='g'){if((PRO.gems||0)<p.g)return nope('💎');PRO.gems-=p.g}
 if(k!=='f'){s.p=1;save();snd('powerup')}fight(r)}
function nope(ic){snd('buzz');try{tone(150,.2,'square')}catch(e){}const x=pop&&pop.querySelector('nx-rbx');if(x){x.classList.remove('shk');void x.offsetWidth;x.classList.add('shk')}toastS(`Not enough ${ic}`)}
function opts(r){const c=C(),R=c[r],s=st()[R.id],n=Math.min(Math.max(0,s.n|0),R.nodes.length-2),o=campOpts(r,n),N=R.nodes[n];
 o.M=Object.assign({},o.M,{t:Math.max(10,Math.round(N[1]*.6)),label:'RECLAIM · '+R.n});Object.assign(o.cf,{gr:1,rb:1,ob:null,k:'rb'+R.id,boss:false,bn:'',bs:'',ly:0});return o}
function fight(r){const s=st()[idOf(r)];if(!s||!s.p)return;const o=opts(r),R=C()[r];closePop();setup.lastOpts=o;
 if(launch()===false)return;s.p=0;save();
 setTimeout(()=>toastS(`⚔️ <b>${o.names[1]}</b><br><small>“${pick(R.win)}”</small>`),700)}

doc.addEventListener('click',e=>{const o=e.target.closest('[data-rbo]');if(o){e.stopPropagation();openPop(+o.dataset.rbo);return}
 if(!pop)return;if(e.target.closest('.rbX')||e.target===pop){closePop();return}
 const b=e.target.closest('[data-rbp]');if(b)buy(+pop.dataset.r,b.dataset.rbp)},true);

W.NXREBEL={price,lost,lose(r){const id=idOf(r);if(id){st()[id]={n:0,an:0};save();try{mapUI()}catch(e){}}},back(r){const id=idOf(r);if(id){delete st()[id];save();try{mapUI()}catch(e){}}},pop:openPop};
})();
