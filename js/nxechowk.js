/* MindStrike 2 Nexus — DAILY ECHO WEEKLY CHAMPION (2.0.31).
   MARKS = EVERY Daily Echo run added up, Monday→Sunday (East Africa week): both the 00:00–11:59 and the 12:00–23:59 echo count,
   so up to 1,000 a day and 7,000 a week. Runs are saved per half day in PRO.ewk.h = {'2026-12-9a': 420, ...}; a day played before
   this (only PRO.dh = the day's best) counts its best. Ranked on Firebase at events/echo<weekKey>/total/<uid> = {n, s: marks ÷ 5}
   (echo scores are steps of 5; the existing weekly-total rule allows s ≤ 4000 and only up), shown × 5.
   Shown: a WEEKLY CHAMPION card on the Daily Echo screen (your marks, 7 day dots, rank, top 3, time left, WEEK BOARD), a line on the
   Echo result ("+marks · #rank"), and the week board (podium + list). When a new week starts, last week's top 3 get a crown pop and
   gems (🥇 10 · 🥈 6 · 🥉 3), paid once (PRO.ewk.paid = week key). Console test: NXECHOWK.board() · NXECHOWK.champ(1) · NXECHOWK.marks() */
(function(){
const doc=document,G=n=>{try{return Function('return typeof '+n+'!=="undefined"?'+n+':undefined')()}catch(e){return undefined}};
const PRO_=()=>G('PRO')||{},save=()=>{try{G('LS').set('ms_pro',PRO_())}catch(e){}try{G('profUI')()}catch(e){}};
const MX=1000,DAYMS=864e5,PRIZE=[10,6,3],MEDAL=['🥇','🥈','🥉'];
const mon=()=>{try{return G('evMon')()}catch(e){const d=new Date();d.setHours(0,0,0,0);return d.getTime()-((d.getDay()+6)%7)*DAYMS}};
const key=t=>{try{return G('evKey')(new Date(t))}catch(e){const d=new Date(t);return `${d.getUTCFullYear()}-${d.getUTCMonth()+1}-${d.getUTCDate()}`}};
const wk=()=>key(mon()),prevWk=()=>key(mon()-7*DAYMS),path=w=>'events/echo'+w+'/total';
const days=()=>Array.from({length:7},(_,i)=>key(mon()+i*DAYMS));
const half=(k,h)=>Math.max(0,Math.min(500,+((st().h||{})[k+h])||0));
const dayScore=k=>{const a=half(k,'a'),b=half(k,'b'),best=Math.max(0,Math.min(500,+((PRO_().dh||{})[k])||0));return Math.min(MX,a+b+(best>Math.max(a,b)?best:0))};/* a better score than both saved halves = a run from before halves were saved */
const marks=()=>days().reduce((a,k)=>a+dayScore(k),0);
const st=()=>{const P=PRO_(),e=P.ewk||(P.ewk={w:'',up:0,paid:''});if(!e.h)e.h={};return e};
/* remember this run under its half-day key (kept 21 days) */
function record(){const P=PRO_(),R=P.dres,k=P.dhk;if(!R||!k||R.s==null)return;const e=st();e.h[k]=Math.max(+e.h[k]||0,+R.s||0);const ks=Object.keys(e.h).sort((x,y)=>new Date(x.slice(0,-1))-new Date(y.slice(0,-1)));while(ks.length>42)delete e.h[ks.shift()];save()}
const esc=t=>String(t==null?'':t).replace(/[<>&"]/g,'');
const nm=n=>{try{return esc(G('evName')(n))}catch(e){return esc(n)}};
const left=()=>{const ms=mon()+7*DAYMS-(Date.now()+((()=>{try{return G('evNow')()-Date.now()}catch(e){return 0}})())+108e5),h=Math.max(0,Math.floor(ms/36e5));return h>=24?Math.floor(h/24)+'d '+(h%24)+'h':h+'h'};
async function fb(){const f=G('msFb');if(!f)throw 0;return f()}
/* ---------- upload ---------- */
async function sync(){const s=st(),w=wk(),m=marks();if(s.w!==w){s.w=w;s.up=0}if(!m||m<=s.up)return;
 try{const X=await fb(),{D:Z,db}=X.F,S=G('S')||{};await Z.set(Z.ref(db,path(w)+'/'+X.uid),{n:G('evSafe')(S.n1),s:Math.round(m/5)});s.up=m;save()}catch(e){}}
let cache={w:'',t:0,a:null};
async function top(w,force){w=w||wk();if(!force&&cache.w===w&&cache.a&&Date.now()-cache.t<60e3)return cache.a;const a=(await G('evTop')(path(w))).map(v=>Object.assign({},v,{s:(+v.s||0)*5}));if(w===wk())cache={w,t:Date.now(),a};return a}
const rankOf=(a,s)=>1+a.filter(v=>v.s>s).length;
/* ---------- card on the Daily Echo screen ---------- */
const DL=['M','T','W','T','F','S','S'];
function card(){const bd=doc.getElementById('dsBody');if(!bd)return;let c=bd.querySelector('nx-ewk');if(c)c.remove();c=doc.createElement('nx-ewk');
 const m=marks(),ks=days(),tk=(()=>{try{return G('today')()}catch(e){return ''}})();
 const dots=ks.map((k,i)=>{const v=dayScore(k),cur=k===tk;return `<i class="${v?'on':''}${cur?' now':''}" style="--v:${(v/MX*100).toFixed(0)}%"><b></b><small>${DL[i]}</small></i>`}).join('');
 c.innerHTML=`<nx-ewh><span>🏆 WEEKLY CHAMPION</span><em>⏳ ${left()}</em></nx-ewh>
  <nx-ewm><b>${m.toLocaleString()}</b><small>marks</small><nx-ewr>…</nx-ewr></nx-ewm><nx-ewd>${dots}</nx-ewd><nx-ewt></nx-ewt>
  <button type="button" data-ewk="board">🏆 WEEK BOARD</button>`;
 bd.appendChild(c);
 top().then(a=>{if(!c.isConnected)return;const r=c.querySelector('nx-ewr'),me=a.find(v=>v.me),mine=Math.max(m,me?me.s:0);
  r.textContent=mine?'#'+rankOf(a,mine)+(a.length>1?' of '+Math.max(a.length,rankOf(a,mine)):''):'Play to join!';
  c.querySelector('nx-ewt').innerHTML=a.slice(0,3).map((v,i)=>`<span class="${v.me?'me':''}">${MEDAL[i]} ${nm(v.n)} <b>${v.s}</b></span>`).join('')||'<span>No marks yet. Be first!</span>'}).catch(()=>{const r=c.querySelector('nx-ewr');if(r)r.textContent='📶 offline'});
 champLine(c)}
async function champLine(c){try{const a=await top(prevWk(),true);if(!a.length||!c.isConnected)return;const h=c.querySelector('nx-ewh span');if(h&&!c.querySelector('nx-ewc1')){const e=doc.createElement('nx-ewc1');e.innerHTML=`Champion: <b>${nm(a[0].n)}</b>`;c.querySelector('nx-ewt').before(e)}}catch(e){}}
/* ---------- the week board ---------- */
async function board(){let ov=doc.querySelector('nx-ewb');if(ov)ov.remove();ov=doc.createElement('nx-ewb');doc.body.appendChild(ov);
 const paint=h=>{ov.innerHTML=`<nx-ewbc><button type="button" class="x" aria-label="Close">✕</button><nx-ewbh>🏆 ECHO WEEK</nx-ewbh><small class="sub">Every echo adds up · 2 a day · ⏳ ${left()}</small>${h}</nx-ewbc>`};
 paint('<p class="e">Loading…</p>');ov.addEventListener('click',e=>{if(e.target===ov||e.target.closest('.x')){try{G('sfx')('click')}catch(x){}ov.remove()}});
 try{await sync();const a=await top(wk(),true);if(!a.length){paint('<p class="e">No marks yet this week. Be the first champion!</p>');return}
  const pod=[a[1],a[0],a[2]].map((v,i)=>{const p=[2,1,3][i];if(!v)return '<nx-ewp class="empty"></nx-ewp>';return `<nx-ewp class="p${p}${v.me?' me':''}"><i>${p===1?'👑':MEDAL[p-1]}</i><span>${nm(v.n)}</span><b>${v.s}</b><u>${p}</u></nx-ewp>`}).join('');
  const mi=a.findIndex(v=>v.me),row=(v,i)=>`<nx-ewl class="${v.me?'me':''}"><i>${rankOf(a,v.s)}</i><span>${nm(v.n)}${v.me?' <em>YOU</em>':''}</span><b>${v.s}</b></nx-ewl>`;
  let list=a.slice(3,25).map(row).join('');if(mi>=25)list+='<nx-ewl class="dots">⋯</nx-ewl>'+row(a[mi]);
  paint(`<nx-ewpod>${pod}</nx-ewpod><nx-ewls>${list}</nx-ewls>${mi<0?'<p class="e">Finish a Daily Echo to get on the board!</p>':''}<p class="pr">🥇 👑 + 10 💎 · 🥈 6 💎 · 🥉 3 💎</p>`)}
 catch(e){paint('<p class="e">📶 The week board needs the internet.</p>')}}
/* ---------- last week's champions get paid once ---------- */
function champPop(place,gm,w){const el=doc.createElement('nx-ewcp');el.innerHTML=`<nx-ewcx><i>${place===1?'👑':MEDAL[place-1]}</i><b>${place===1?'WEEKLY CHAMPION!':'TOP 3 THIS WEEK!'}</b><small>${place===1?'The crown is yours all week':'Daily Echo · #'+place}</small><nx-ewg>💎 +${gm}</nx-ewg><button type="button">YAY!</button></nx-ewcx>`;
 doc.body.appendChild(el);requestAnimationFrame(()=>el.classList.add('on'));try{window.NXMSFX&&NXMSFX.jingle?NXMSFX.jingle():G('sfx')('fanfare')}catch(e){}try{G('burst')(place===1?['👑','✨','💎','🏆']:['✨','💎'],place===1?40:20)}catch(e){}
 el.addEventListener('click',e=>{if(e.target.closest('button')||e.target===el){el.remove()}})}
async function payout(){const s=st(),pw=prevWk();if(s.paid===pw)return;let a;try{a=await top(pw,true)}catch(e){return}s.paid=pw;
 const i=a.findIndex(v=>v.me);if(i<0||i>2||!a[i].s){save();return}const place=rankOf(a,a[i].s);if(place>3){save();return}const gm=PRIZE[place-1];
 try{G('gems')(gm,'🏆 Daily Echo week #'+place)}catch(e){const P=PRO_();P.gems=(P.gems||0)+gm}save();
 const show=()=>{const h=doc.getElementById('s-home');if(h&&h.classList.contains('on')&&!doc.querySelector('.pop.on, nx-new, #nxD.on, nx-lt'))champPop(place,gm,pw);else setTimeout(show,1500)};show()}
/* ---------- hooks ---------- */
const _dsr=window.dsRender;if(typeof _dsr==='function')window.dsRender=function(){const r=_dsr.apply(this,arguments);try{card()}catch(e){}return r};
const _end=window.dailyEnd;if(typeof _end==='function')window.dailyEnd=function(){const r=_end.apply(this,arguments);try{result()}catch(e){}return r};
function result(){const P=PRO_();if(!P.dres)return;record();const ends=doc.getElementById('ends');if(!ends||ends.querySelector('nx-ewres'))return;const m=marks(),e=doc.createElement('nx-ewres');
 e.innerHTML=`🏆 <b>${m.toLocaleString()}</b> marks this week <span>…</span>`;const at=ends.querySelector('.dxNx')||ends.querySelector('.rsBtns');if(at)at.before(e);else ends.appendChild(e);
 e.addEventListener('click',()=>board());sync().then(()=>top(wk(),true)).then(a=>{const sp=e.querySelector('span');if(sp)sp.textContent='· #'+rankOf(a,m)}).catch(()=>{})}
doc.addEventListener('click',e=>{if(e.target.closest('[data-ewk="board"]')){e.stopPropagation();try{G('sfx')('click')}catch(x){}board()}},true);
setTimeout(()=>{try{record()}catch(e){}sync();payout()},6000);
window.NXECHOWK={board,marks,sync,top,payout,champ:p=>champPop(p||1,PRIZE[(p||1)-1],prevWk()),wk,prevWk};
})();
