/* MindStrike 2 Nexus — NO LOSS FROM A MISSING DOWNLOAD (2.0.26).
   Before: when a Boss Duel's sprites/sounds could not be fetched (offline, or a dropped connection), js/nxload.js showed
   "Connect once…" and sent the player home mid-match: the battle was gone and its energy bar / Conquest ticket / wager kept.
   Now NXLOAD.duel() hands a failed gate to NXBWAIT.gate():
   - online: the duel title card waits with a short progress bar and keeps retrying (1.5 s, 3 s … 10 s).
   - offline: "⬇️ Boss ready when you're online" with 🔁 and 🏠 LATER. Coming back online resumes the download on its own.
   - LATER saves the boss fight: the match (its options + score/rounds/powers) goes to localStorage 'nx_bhold', the energy bar,
     Conquest ticket and wager are handed back, and a home card "⚔️ Boss waiting" restarts the match straight at the boss duel
     (the energy/ticket is charged again then, like any battle, and refunded by the usual win-a-round rule).
     A held Boss Blitz / Boss Rush keeps its run in memory (NXDUEL._ru/_ruGo) and resumes at the same boss.
   Holds older than 3 days are dropped. */
(function(){
const doc=document,g=n=>{try{return Function('return typeof '+n+'!=="undefined"?'+n+':undefined')()}catch(e){return undefined}};
const run=s=>{try{return Function(s)()}catch(e){}};
const KEY='nx_bhold',DAY=864e5,isOff=()=>navigator.onLine===false;
const hold={get(){try{const h=JSON.parse(localStorage.getItem(KEY)||'null');if(h&&Date.now()-h.t>3*DAY){localStorage.removeItem(KEY);return null}return h}catch(e){return null}},
 set(v){try{v?localStorage.setItem(KEY,JSON.stringify(v)):localStorage.removeItem(KEY)}catch(e){}}};
let RH=null;/* held rush (memory only) */
const toast=h=>{try{g('toast')(h)}catch(e){}};
const sfx=n=>{try{g('sfx')(n)}catch(e){}};
const saveP=()=>run("LS.set('ms_pro',PRO)");
const W=()=>{try{return NXDUEL.world()}catch(e){return g('WID')||'roman'}};
const wEmo=w=>{const X=g('WORLDS');return(X&&X[w]&&X[w].e)||'⚔️'};

/* ---------- the gate on the duel title card ---------- */
function gate(o){const card=o.card,list=o.list,w=o.w,trig=o.trig;
 return new Promise(res=>{
  const P=doc.createElement('nx-bw');P.setAttribute('role','status');
  P.innerHTML=`<nx-bwi aria-hidden="true">⬇️</nx-bwi><nx-bwt></nx-bwt><nx-bwb><i></i></nx-bwb><nx-bwk><button type="button" data-bw="retry" aria-label="Retry">🔁</button><button type="button" data-bw="later">🏠 LATER</button></nx-bwk>`;
  doc.body.appendChild(P);if(card)card.classList.add('nxbw');requestAnimationFrame(()=>P.classList.add('on'));
  let busy=0,dead=0,tries=0,tm=0;
  const ui=(m,t,p)=>{P.dataset.m=m;P.querySelector('nx-bwt').innerHTML=t;if(p!=null)P.querySelector('i').style.width=p+'%'};
  const offUI=()=>ui('off',`Boss ready when you're online<small>❤️ Nothing lost</small>`,0);
  async function tryLoad(){if(busy||dead)return;clearTimeout(tm);if(isOff())return offUI();busy=1;ui('load','Loading boss · 0%',0);
   const f=await NXLOAD.ensure(list,(d,n)=>{const p=n?Math.round(d/n*100):0;ui('load',`Loading boss · ${p}%`,p)}).catch(()=>1);busy=0;if(dead)return;
   if(!f||NXLOAD.allReady(list))return done();
   tries++;if(isOff())return offUI();ui('weak','📶 Weak signal · retrying');tm=setTimeout(tryLoad,Math.min(1e4,1500*tries))}
  const onl=()=>tryLoad();addEventListener('online',onl);
  const stop=()=>{dead=1;clearTimeout(tm);removeEventListener('online',onl)};
  const gone=()=>{P.classList.remove('on');setTimeout(()=>P.remove(),250);if(card)card.classList.remove('nxbw')};
  function done(){stop();ui('ok','✓ Ready!',100);sfx('ding');setTimeout(()=>{gone();res()},380)}
  function later(){stop();gone();try{if(card){card.classList.add('out');setTimeout(()=>card.remove(),600)}}catch(e){}keep(w,trig)}
  P.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('[data-bw]');if(!b)return;sfx('click');if(b.dataset.bw==='retry'){tries=0;tryLoad()}else later()});
  if(isOff())offUI();else{tries=1;ui('weak','📶 Weak signal · retrying');tm=setTimeout(tryLoad,1200)}})}

/* ---------- LATER: save the boss fight, hand back what it cost ---------- */
const SKIP=new Set(['done','busy','paused','waiting','boss','wager','cf','D','M','rf','hist','duel','id']);
const OBJ=new Set(['score','combo','wins','pow','intelUses','desp','st','dmg','names','jamFor','vit','pg']);
function keep(w,trig){
 if(w){/* Boss Blitz / Boss Rush: the run stays in memory, the same boss comes back */
  try{const r=NXDUEL._ru&&NXDUEL._ru();if(r)RH={k:'r',ru:r,w,t:Date.now()}}catch(e){}
  run('home()');toast('⬇️ <b>Boss saved</b><br><small>Ready when you’re online</small>');paint();return}
 const G=g('G'),PRO=g('PRO');if(!G||G.done||!PRO){run('home()');return}
 const h=snap(trig),cost=refund(G.cf,G.wager);G.wager=0;if(h){h.cost=cost;hold.set(h)}
 saveP();G.done=true;run('home()');run('try{hpPaint()}catch(e){}');
 toast(`⬇️ <b>Boss saved</b><br><small>${cost==='wm'?'❤️ Energy back':cost==='cq'?'🎟️ Ticket back':'Nothing lost'}</small>`);paint()}
/* the match as plain data: options + score, rounds, powers */
function snap(trig){const G=g('G'),setup=g('setup');if(!G||!setup)return null;
 const s={};for(const k in G){if(SKIP.has(k))continue;const v=G[k];if(v==null||/^(number|string|boolean)$/.test(typeof v))s[k]=v;else if(OBJ.has(k)){try{s[k]=JSON.parse(JSON.stringify(v))}catch(e){}}}
 let o=null;try{o=JSON.parse(JSON.stringify(setup.lastOpts))}catch(e){}if(!o)return null;
 o.w=0;o.wb=[];o.wi=0;return{k:'m',o,s,trig:trig||0,wd:W(),t:Date.now()}}
/* hand back the energy bar (world map) or the Conquest ticket, and any wager */
function refund(cf,wager){const PRO=g('PRO');let cost='';try{if(cf&&cf.wm){const wid=g('WID'),q=PRO.wm&&((wid&&PRO.wm[wid]&&PRO.wm[wid].hp)?PRO.wm[wid]:PRO.wm.roman);const h=q&&q.hp;if(h&&h.u>0){h.u--;if(!h.u)h.t=0}cost='wm'}
  else if(cf&&!cf.gr&&!cf.ev){const c=g('cqS')&&g('cqS')();if(c&&c.n>0)c.n--;cost='cq'}}catch(e){}
 if(wager)PRO.gold+=wager;return cost}

/* ---------- resume ---------- */
function needOf(h){try{if(h.k==='r'||h.k==='d')return NXLOAD.duelSets(h.w)[0];let b=null;const cf=h.o&&h.o.cf;if(cf&&cf.boss&&cf.bn&&window.NXGEN)b=NXGEN.keyOf(cf.bn);return NXLOAD.duelSets(null,b||null)[0]}catch(e){return[]}}
function resume(h){
 if(h.k==='r'){run('home()');setTimeout(()=>{try{if(NXDUEL._ruGo(h.ru)){RH=null;paint()}}catch(e){}},50);return}
 /* 2.0.36: a Dragon's Lair fight that the phone's restart cut off (js/nxsafe.js) */
 if(h.k==='d'){run('home()');setTimeout(()=>{try{NXDRAGON.again(h.dr,()=>{hold.set(null);paint()})}catch(e){}},50);return}
 const setup=g('setup');if(!setup)return;setup.lastOpts=h.o;
 const r=run('return launch()');const G=g('G');if(r===false||!G||G.done)return;
 hold.set(null);paint();Object.assign(G,h.s);G.done=false;G.busy=true;G.boss=false;G.paused=false;G.cf=h.o.cf||null;
 setTimeout(()=>{const G2=g('G');if(G2===G&&!G.done)try{window.enterBoss(h.trig||0)}catch(e){console.error('boss resume',e);G.busy=false}},450)}

/* ---------- home card: ⚔️ Boss waiting ---------- */
let el=null,loading=0,sure=0;
function cur(){return RH||hold.get()}
function paint(){const home=doc.getElementById('s-home'),h=cur();
 if(!h){if(el){el.remove();el=null}return}
 if(!el){el=doc.createElement('nx-bh');el.setAttribute('role','group');el.setAttribute('aria-label','Boss waiting');
  const at=home&&home.querySelector('#play');if(at)at.before(el);else if(home)home.appendChild(el);
  el.addEventListener('click',onTap)}
 const need=needOf(h),rd=NXLOAD.allReady(need),off=isOff(),w=h.k==='r'?h.w:h.wd;
 const sub=loading?`⬇️ ${loading}%`:off&&!rd?'⬇️ Ready when online':'Tap to fight';
 el.className=off&&!rd?'off':'';
 el.innerHTML=`<nx-bhi aria-hidden="true">${h.k==='d'?'🐉':wEmo(w)}<em>⚔️</em></nx-bhi><nx-bhx><b>${h.k==='d'?'DRAGON':'BOSS'} WAITING</b><small>${sub}</small></nx-bhx><button type="button" data-bh="go"${off&&!rd?' disabled':''}>▶ FIGHT</button><button type="button" data-bh="x" class="x" aria-label="Discard saved boss">${sure?'✕?':'✕'}</button>`}
async function onTap(e){const b=e.target.closest('[data-bh]');if(!b||loading)return;e.stopPropagation();sfx('click');const h=cur();if(!h)return paint();
 if(b.dataset.bh==='x'){if(!sure){sure=1;paint();setTimeout(()=>{sure=0;paint()},2500);return}sure=0;if(h.k==='r')RH=null;else hold.set(null);return paint()}
 const need=needOf(h);if(!NXLOAD.allReady(need)){if(isOff())return paint();loading=1;paint();
  const f=await NXLOAD.ensure(need,(d,n)=>{loading=Math.max(1,Math.round(d/n*100));paint()}).catch(()=>1);loading=0;
  if(f&&!NXLOAD.allReady(need)){paint();toast('📶 Try again soon');return}}
 resume(h)}
/* keep it fresh: online/offline, back on the home screen; quietly fetch the boss as soon as the player is online */
const pre=()=>{const h=cur();if(h&&!isOff())try{NXLOAD.warm(needOf(h),-3)}catch(e){}};
addEventListener('online',()=>{pre();paint()});addEventListener('offline',paint);
{const hm=doc.getElementById('s-home');if(hm)new MutationObserver(()=>{if(hm.classList.contains('on'))paint()}).observe(hm,{attributes:true,attributeFilter:['class']})}
(NXLOAD.known||Promise.resolve()).then(()=>{paint();setTimeout(pre,4000)});
window.NXBWAIT={snap,refund,_rush:h=>{RH=h;paint()},gate,keep,resume,paint,hold:()=>cur(),_set:v=>{hold.set(v);paint()}};
})();
