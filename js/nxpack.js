/* MindStrike 2 Nexus — BATTLE PACK + MUSIC THAT NEVER GOES SILENT (2.0.26).
   BATTLE PACK: every boss, arena, world art and music file that is not in sw.js CORE (sprites from NXSP.META + NXLOAD.REST).
   - From the 2nd visit a small home card "⬇️ Battle Pack · NN MB · Every boss + music" offers GET / LATER (LATER = until next launch).
   - Downloads in the background, 2 files at a time (1 during a duel, none while a duel gate is loading), through NXLOAD.get,
     so the service worker stores everything in its asset cache 'ms-assets'. Progress ring, ⏸ / ▶, waits while offline.
   - Order: the player's current world boss first, then the next world's music and boss, then the other worlds, then extras.
   - Starts quietly on its own on Wi-Fi/Ethernet (navigator.connection.type, Android Chrome); on mobile data the card says so.
   - Settings → Downloads: ring, MB left, ⬇️ DOWNLOAD ALL / ⏸ / ▶, and a ✓ per world.
   State: localStorage nx_pack = '' | 'on' | 'pause' | 'done', nx_vis = launches. Sizes: js/nxpacksz.js (assets_review/gen_packsz.mjs).
   MUSIC: when a track (world theme, world map, boss, tower…) is not cached, the default theme (audio/theme.mp3, in CORE) plays
   instead of silence (or the world's own theme if that one is cached), the real track is fetched in the background and swapped
   in when it arrives. A track that fails to load (offline) falls back the same way. */
(function(){
const doc=document,g=n=>{try{return Function('return typeof '+n+'!=="undefined"?'+n+':undefined')()}catch(e){return undefined}};
if(!window.NXLOAD)return;
const L=NXLOAD,R=L._ready,SZ=window.NXPACKSZ||{},FALL='audio/theme.mp3',has=u=>R.has(u),isOff=()=>navigator.onLine===false;
const uniq=a=>[...new Set(a.filter(Boolean))],kb=u=>SZ[u]||40,mb=k=>k>=1024?Math.round(k/1024)+' MB':Math.max(1,Math.round(k/102.4)/10)+' MB';
const LSg=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}},LSs=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const toast=h=>{try{g('toast')(h)}catch(e){}},sfx=n=>{try{g('sfx')(n)}catch(e){}};
const conn=()=>navigator.connection||{},wifi=()=>/^(wifi|ethernet)$/.test(conn().type||''),cell=()=>conn().type==='cellular'||(conn().saveData===true);
/* ---------- what is in the pack ---------- */
const WDS=()=>Object.keys(g('WORLDS')||{roman:1});
const WO=w=>(g('WORLDS')||{})[w]||{};
const curW=()=>{try{return NXDUEL.world()}catch(e){return g('WID')||'roman'}};
const musOf=w=>{const m=WO(w).mus;return m?`audio/theme_${m}.mp3`:FALL};
const META=()=>(window.NXSP&&NXSP.META)||{};
function worldSet(w){let a=[];try{const s=L.duelSets(w);a=s[0].concat(s[1])}catch(e){}const re=new RegExp(`[/_]${w}[_.]`);
 return uniq([...a,...L.REST.filter(u=>re.test(u)&&!/theme_/.test(u)),musOf(w)])}
function allSet(){const a=[];for(const k in META())a.push(...L.spr(k));return uniq([...a,...L.REST,FALL])}
function order(){const ws=WDS(),c=curW(),i=Math.max(0,ws.indexOf(c)),nx=ws[(i+1)%ws.length],seq=[...worldSet(c),musOf(nx),...worldSet(nx)];
 for(let j=2;j<ws.length;j++)seq.push(...worldSet(ws[(i+j)%ws.length]));return uniq(seq.concat(allSet()))}
let LIST=null;const list=()=>LIST||(LIST=order());
const left=()=>list().filter(u=>!has(u));
const sumKb=a=>a.reduce((s,u)=>s+kb(u),0);
/* ---------- the downloader ---------- */
let st=LSg('nx_pack',''),Q=[],act=0,on=0,fails={},allK=0,remK=0;
const duelOn=()=>{try{const D=NXDUEL._state();return !!(D&&!D.done&&!D.preview)}catch(e){return false}};
function measure(){LIST=null;const a=list();allK=sumKb(a);remK=sumKb(a.filter(u=>!has(u)))}
function start(user){if(on)return;st='on';LSs('nx_pack','on');measure();Q=left();fails={};on=1;if(!Q.length)return finish();if(user)sfx('powerup');pump();paintAll()}
function pause(){on=0;st='pause';LSs('nx_pack','pause');paintAll()}
function pump(){if(!on)return;if(isOff()){paintAll();return}if(L.gating()>0){setTimeout(pump,900);return}
 const lim=duelOn()?1:2;while(on&&act<lim&&Q.length){const u=Q.shift();if(has(u)){remK=Math.max(0,remK-0);continue}act++;
  L.get(u).then(ok=>{act--;if(ok)remK=Math.max(0,remK-kb(u));else{fails[u]=(fails[u]||0)+1;if(fails[u]<3&&!isOff())Q.push(u);else if(isOff())Q.unshift(u)}
   tick();if(on&&!Q.length&&!act)finish();else setTimeout(pump,isOff()?0:40)})}
 if(on&&!Q.length&&!act)finish()}
async function finish(){on=0;await L.rescan();measure();if(!left().length){st='done';LSs('nx_pack','done');toast('✓ <b>Battle Pack ready</b><br><small>Every boss · offline too</small>');sfx('fanfare')}
 else{st='on';LSs('nx_pack','on')}paintAll()}
addEventListener('online',()=>{if(on)pump();paintAll()});addEventListener('offline',paintAll);
let tk=0;function tick(){if(tk)return;tk=setTimeout(()=>{tk=0;paintAll()},300)}
/* ---------- progress ring ---------- */
const ring=(p,inner)=>`<nx-ring style="--p:${p}" aria-hidden="true"><svg viewBox="0 0 36 36"><circle class="t" cx="18" cy="18" r="15.5"/><circle class="v" cx="18" cy="18" r="15.5" pathLength="100" stroke-dasharray="${p} 100"/></svg><b>${inner}</b></nx-ring>`;
const pct=()=>allK?Math.min(100,Math.floor((allK-remK)/allK*100)):0;
/* ---------- home card ---------- */
let later=0,card=null,doneShow=0;
const vis=+LSg('nx_vis','0')+1;LSs('nx_vis',String(vis));
function homeCard(){const home=doc.getElementById('s-home');if(!home)return;
 const want=st!=='done'&&remK>0&&vis>=2&&(!later||on)||doneShow;
 if(!want){if(card){card.remove();card=null}return}
 if(!card){card=doc.createElement('nx-bp');card.setAttribute('role','group');card.setAttribute('aria-label','Battle Pack download');const at=home.querySelector('#play');at?at.before(card):home.appendChild(card);card.addEventListener('click',tap)}
 const p=pct(),got=Math.max(0,allK-remK);let ic,sub,btn;
 if(doneShow){ic=ring(100,'✓');sub='Every boss · offline too';btn='';card.className='done'}
 else if(on){ic=ring(p,p+'%');sub=isOff()?'📶 Waiting for internet':`⬇️ ${mb(got)} / ${mb(allK)}`;btn=`<button type="button" data-bp="pause" aria-label="Pause">⏸</button>`;card.className='run'}
 else if(st==='pause'){ic=ring(p,'⏸');sub=`Paused · ${mb(remK)} left`;btn=`<button type="button" data-bp="go" aria-label="Resume">▶</button><button type="button" class="x" data-bp="later" aria-label="Later">✕</button>`;card.className='pause'}
 else{ic=ring(p,'⬇️');sub=cell()?'📶 Mobile data · Wi-Fi is best':'Every boss + music';btn=`<button type="button" data-bp="go">⬇️ GET</button><button type="button" class="x" data-bp="later">LATER</button>`;card.className=''}
 card.innerHTML=`${ic}<nx-bpx><b>${doneShow?'Battle Pack ready':'Battle Pack · '+mb(on?allK:remK)}</b><small>${sub}</small></nx-bpx>${btn}`}
function tap(e){const b=e.target.closest('[data-bp]');if(!b)return;e.stopPropagation();sfx('click');const a=b.dataset.bp;
 if(a==='go')start(true);else if(a==='pause')pause();else if(a==='later'){later=1;homeCard()}}
/* ---------- Settings → Downloads ---------- */
let set=null;
function setRow(){const S=doc.getElementById('s-set');if(!S)return;
 if(!set){const tut=S.querySelector('#tutBtn'),hd=tut&&tut.previousElementSibling&&tut.previousElementSibling.classList.contains('bm-head')?tut.previousElementSibling:null;
  const h=doc.createElement('div');h.className='bm-head';h.innerHTML='<h2>Downloads</h2>';set=doc.createElement('div');set.className='card nxdl';set.id='nxDl';
  if(hd){hd.before(h);hd.before(set)}else{S.appendChild(h);S.appendChild(set)}set.addEventListener('click',tap2)}
 const p=pct(),ws=WDS(),done=st==='done'||remK<=0;
 const chips=ws.map(w=>{const a=worldSet(w),m=a.filter(u=>!has(u)),ok=!m.length,q=ok?100:Math.floor((1-sumKb(m)/Math.max(1,sumKb(a)))*100);
  return`<nx-dw class="${ok?'ok':''}" title="${(WO(w).n||w).replace(/"/g,'')}"><i>${WO(w).e||'⚔️'}</i><b>${ok?'✓':q+'%'}</b></nx-dw>`}).join('');
 const ex=allSet().filter(u=>!ws.some(w=>worldSet(w).includes(u))),exOk=ex.every(has);
 const btn=done?`<button type="button" class="ok" disabled>✓ ALL READY</button>`:on?`<button type="button" data-bp="pause">⏸ PAUSE</button>`:`<button type="button" data-bp="go">⬇️ ${st==='pause'?'RESUME':'DOWNLOAD ALL'}</button>`;
 set.innerHTML=`<nx-dlh>${ring(done?100:p,done?'✓':p+'%')}<nx-bpx><b>Battle Pack</b><small>${done?'Every boss · offline too':on&&isOff()?'📶 Waiting for internet':mb(remK)+' left'}</small></nx-bpx>${btn}</nx-dlh>
  <nx-dws>${chips}<nx-dw class="${exOk?'ok':''}" title="Armour, monsters, music"><i>🧩</i><b>${exOk?'✓':'…'}</b></nx-dw></nx-dws>${cell()&&!done&&!on?'<small class="nxdlh">📶 Mobile data · Wi-Fi is best</small>':''}`}
function tap2(e){const b=e.target.closest('[data-bp]');if(!b)return;e.stopPropagation();sfx('click');b.dataset.bp==='go'?start(true):pause()}
const shown=id=>{const e=doc.getElementById(id);return !!(e&&e.classList.contains('on'))};
function paintAll(){try{homeCard()}catch(e){console.error('nxpack card',e)}try{if(set||shown('s-set'))setRow()}catch(e){console.error('nxpack set',e)}}
{const S=doc.getElementById('s-set');if(S)new MutationObserver(()=>{if(S.classList.contains('on'))L.rescan().then(()=>{measure();setRow()})}).observe(S,{attributes:true,attributeFilter:['class']})}
{const H=doc.getElementById('s-home');if(H)new MutationObserver(()=>{if(H.classList.contains('on'))homeCard()}).observe(H,{attributes:true,attributeFilter:['class']})}
/* ---------- boot: after the first paint and the service worker; Wi-Fi starts it quietly ---------- */
function boot(){measure();if(st==='done'&&remK>0){st='';LSs('nx_pack','')}/* new art arrived in an update */
 if(st!=='done'&&remK>0&&!conn().saveData&&(wifi()||(st==='on'&&!cell())))start(false);paintAll()}
const swOn=()=>new Promise(r=>{const sw=navigator.serviceWorker;if(!sw||sw.controller)return r();sw.addEventListener('controllerchange',r,{once:true});setTimeout(r,60000)});
const go=()=>Promise.all([L.known,swOn()]).then(()=>setTimeout(boot,4000));
if(doc.readyState==='complete')go();else addEventListener('load',go);
try{conn().addEventListener&&conn().addEventListener('change',()=>{if(!on&&st!=='pause'&&st!=='done'&&wifi()&&remK>0)start(false);paintAll()})}catch(e){}

/* ---------- music: never silent ---------- */
const M=g('M'),base=new URL('.',location.href).href;
const rel=s=>{try{const u=new URL(s,location.href).href;return u.startsWith(base)?u.slice(base.length).split('?')[0]:''}catch(e){return ''}};
const isMus=a=>{if(!M)return false;for(const k in M)if(M[k]===a)return true;return false};
const op=HTMLMediaElement.prototype.play;
const curM=()=>{try{return Function('return curM')()}catch(e){return null}};
const muted=()=>{try{return !!(g('S')||{}).mute}catch(e){return false}};
function fallFor(a,r){const t=M&&M.theme,tr=t&&(t._nxReal||rel(t.src));return[a!==t?tr:null,FALL].find(x=>x&&x!==r&&has(x))}
const wanted=new Set();
function bring(r){if(wanted.has(r))return;wanted.add(r);
 const fin=()=>{wanted.delete(r);for(const k in M){const a=M[k];if(a&&a._nxReal===r)swapIn(a,r)}};
 const tryGet=()=>L.get(r).then(ok=>{if(ok)return fin();setTimeout(()=>{if(isOff())addEventListener('online',tryGet,{once:true});else tryGet()},isOff()?0:15e3)});tryGet()}
function swapIn(a,r){const playing=!a.paused,v=a.volume;a._nxReal=null;
 const go=()=>{a.src=r;try{a.volume=v}catch(e){}if(playing&&curM()===a&&!muted())op.call(a).catch(()=>{})};
 if(!playing)return go();let s=0;const f=setInterval(()=>{s++;try{a.volume=Math.max(0,v*(1-s/6))}catch(e){}if(s>=6){clearInterval(f);go()}},100)}
function fix(a){if(!a._nxErr){a._nxErr=1;/* streamed through the service worker = stored in its cache */a.addEventListener('playing',()=>{if(!a._nxReal&&navigator.serviceWorker&&navigator.serviceWorker.controller){const r=rel(a.src);if(r)R.add(r)}});a.addEventListener('error',()=>{const r=rel(a.src),fb=fallFor(a,a._nxReal||r);if(!fb||r===fb)return;a._nxReal=a._nxReal||r;a.src=fb;if(curM()===a&&!muted())op.call(a).catch(()=>{});bring(a._nxReal)})}
 const r=a._nxReal||rel(a.src);if(!/^audio\//.test(r))return;
 if(has(r)){if(a._nxReal){a._nxReal=null;a.src=r}return}
 const fb=fallFor(a,r);if(!fb)return;/* nothing cached to fall back on: it streams as before */
 if(rel(a.src)!==fb){a._nxReal=r;a.src=fb}bring(r)}
if(M)HTMLMediaElement.prototype.play=function(){try{if(isMus(this))fix(this)}catch(e){}return op.apply(this,arguments)};

window.NXPACK={start,pause,state:()=>({st,on,pct:pct(),allK,remK,left:left().length,q:Q.length,act}),list,worldSet,paint:paintAll,_fix:fix};
})();
