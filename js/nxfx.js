/* MindStrike 2 Nexus — visual effects add-on (pairs with nxfx.css). Loaded after the game.
   1. Guess juice: the guessed number flies at the spectrum; hot plates glow and steam, cold ones frost,
      an exact hit shatters the plate.
   2. Cinematic result screens: 3D trophy/skull spin-in, coins fly into your reward line, shake on defeat.
   3. Collection card rarity (bronze / silver / gold / legendary frames).
   4. Home: big PLAY button up top, "do this next" pointer, 4 main tiles + MORE, compact profile stats.
   Effects respect reduced motion; the home layout works either way. */
(function(){
const D=document,H=D.documentElement,RM=matchMedia('(prefers-reduced-motion: reduce)'),$=s=>D.querySelector(s);
const fxOk=()=>!RM.matches;
const mk=(cls,css,txt)=>{const e=D.createElement('div');e.className=cls;if(css)e.style.cssText=css;if(txt!=null)e.textContent=txt;D.body.appendChild(e);return e};

/* ---------- 1. guess juice ---------- */
function nxShot(g,tier,exact){const spec=$('#spec');let fr=null;try{if(spec&&typeof G!=='undefined'&&G)fr=Math.min(1,Math.max(0,(g-G.lo)/Math.max(1,G.hi-G.lo)))}catch(e){}nxShotAt($('#s-game .plate'),spec,fr,g,tier,exact)}
function nxShotAt(plate,spec,fr,g,tier,exact){
 if(!fxOk()||!plate||!plate.offsetParent)return;
 const p=plate.getBoundingClientRect(),cx=p.left+p.width/2,cy=p.top+p.height/2;
 let tx=cx,ty=p.top-120;if(spec&&spec.offsetParent){const b=spec.getBoundingClientRect();tx=fr==null?b.left+b.width/2:b.left+b.width*fr;ty=b.top+b.height/2}
 const col=({blazing:'#ff4d1a',hot:'#ff9a3c',warm:'#e6c45a',cold:'#6fb3e0',freezing:'#a8e0ff'})[tier]||'#fff';
 const n=mk('nxFly','left:'+cx+'px;top:'+cy+'px;color:'+col,String(g));
 n.animate([{transform:'translate(-50%,-50%) perspective(400px) rotateX(0) scale(1.6)',opacity:1},
  {transform:`translate(calc(-50% + ${(tx-cx)*.5}px),calc(-50% + ${(ty-cy)*.5-40}px)) perspective(400px) rotateX(35deg) scale(1.1)`,opacity:1,offset:.55},
  {transform:`translate(calc(-50% + ${tx-cx}px),calc(-50% + ${ty-cy}px)) perspective(400px) rotateX(70deg) scale(.4)`,opacity:0}],{duration:620,easing:'cubic-bezier(.3,.6,.4,1)'}).onfinish=()=>n.remove();
 plate.classList.remove('nx-hot','nx-warm','nx-cold');void plate.offsetWidth;
 if(exact){shatter(plate,p);return}
 if(tier==='blazing'||tier==='hot'){plate.classList.add('nx-hot');steam(p,tier==='blazing'?7:4)}
 else if(tier==='warm')plate.classList.add('nx-warm');
 else if(tier==='cold'||tier==='freezing'){plate.classList.add('nx-cold');frost(p,tier==='freezing'?10:6)}
 clearTimeout(plate._nx);plate._nx=setTimeout(()=>plate.classList.remove('nx-hot','nx-warm','nx-cold'),1400)}
function steam(p,k){for(let i=0;i<k;i++){const x=p.left+p.width*(.15+.7*Math.random()),s=mk('nxSteam','left:'+x+'px;top:'+(p.top+6)+'px');
 s.animate([{transform:'translate(-50%,0) scale(.4)',opacity:0},{opacity:.7,offset:.25},{transform:`translate(calc(-50% + ${(Math.random()-.5)*40}px),-70px) scale(1.8)`,opacity:0}],{duration:1100+Math.random()*500,delay:i*70,easing:'ease-out'}).onfinish=()=>s.remove()}}
function frost(p,k){for(let i=0;i<k;i++){const a=Math.random()*Math.PI*2,r=p.width*.45,x=p.left+p.width/2+Math.cos(a)*r*.9,y=p.top+p.height/2+Math.sin(a)*p.height*.6,f=mk('nxFrost','left:'+x+'px;top:'+y+'px','❄');
 f.animate([{transform:'translate(-50%,-50%) scale(0) rotate(0)',opacity:0},{transform:'translate(-50%,-50%) scale(1) rotate(90deg)',opacity:1,offset:.35},{transform:'translate(-50%,-50%) scale(.6) rotate(180deg)',opacity:0}],{duration:1200,delay:i*50}).onfinish=()=>f.remove()}}
function shatter(plate,p){const N=14,cs=getComputedStyle(plate.querySelector('input')||plate);plate.classList.add('nx-gone');
 const fl=mk('nxFlash','left:'+(p.left+p.width/2)+'px;top:'+(p.top+p.height/2)+'px');fl.animate([{transform:'translate(-50%,-50%) scale(.2)',opacity:1},{transform:'translate(-50%,-50%) scale(3)',opacity:0}],{duration:600,easing:'ease-out'}).onfinish=()=>fl.remove();
 for(let i=0;i<N;i++){const w=p.width/4+Math.random()*p.width/5,h=p.height/2+Math.random()*p.height/3,x=p.left+Math.random()*(p.width-w),y=p.top+Math.random()*(p.height-h),
  s=mk('nxShard',`left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:linear-gradient(${Math.round(Math.random()*360)}deg,rgba(255,246,210,.95),rgba(255,196,80,.9) 45%,rgba(150,90,20,.9));clip-path:polygon(${Array.from({length:4},()=>Math.round(Math.random()*100)+'% '+Math.round(Math.random()*100)+'%').join(',')})`),
  dx=(x+w/2-(p.left+p.width/2))*2.2+(Math.random()-.5)*80,dy=-60-Math.random()*120;
  s.animate([{transform:'translate(0,0) rotate(0)',opacity:1},{transform:`translate(${dx}px,${dy}px) rotate(${(Math.random()-.5)*720}deg)`,opacity:1,offset:.5},{transform:`translate(${dx*1.3}px,${dy+260}px) rotate(${(Math.random()-.5)*1080}deg)`,opacity:0}],{duration:1100+Math.random()*300,easing:'cubic-bezier(.2,.7,.4,1)'}).onfinish=()=>s.remove()}
 setTimeout(()=>{plate.classList.remove('nx-gone');plate.classList.add('nx-reform');setTimeout(()=>plate.classList.remove('nx-reform'),500)},900)}
if(typeof window.shotFx==='function'){const _sf=window.shotFx;window.shotFx=function(g,t,x){try{_sf.apply(this,arguments)}catch(e){}try{nxShot(g,t,x)}catch(e){}}}


/* ---------- 1b. Daily Strike / events / mini games get the same strike feel ----------
   Temperature effects only where the game itself shows a temperature (Daily trail emoji),
   so nothing leaks extra information in blind events or higher/lower-only mini games. */
const TEMP={'🔥':'blazing','🌶️':'hot','☀️':'warm','🌬️':'cold','🧊':'freezing'};
if(typeof window.dStrike==='function'){const _d=window.dStrike;window.dStrike=function(){let g=NaN,s=null,n0=0,ok=false;
 try{const el=$('#dNum');g=+el.value;const r=D_().dr[D_().r];s=D_().sec[D_().r];ok=!!el.value&&g>=r[0]&&g<=r[1];n0=D_().trail.length}catch(e){}
 const out=_d.apply(this,arguments);
 try{if(ok){const exact=g===s;let tier=null;if(!exact){const tr=D_().trail,last=tr.length>n0?tr[tr.length-1]:null;tier=last?TEMP[last]||null:null}
  nxShotAt($('#dNum').closest('.plate'),$('#dRange'),null,g,tier,exact)}}catch(e){}return out}}
const D_=(()=>{const f=Function('return typeof D!=="undefined"?D:{}');return()=>f()})(); /* the game's Daily state; this file's own D is document */
if(typeof window.mgFire==='function'){const _m=window.mgFire;window.mgFire=function(){let g=NaN,ok=false,sec=null;
 try{const x=typeof X!=='undefined'?X:null,el=$('#mgNum');g=parseInt(el.value,10);ok=x&&!x.done&&!x.busy&&!isNaN(g)&&g>=x.lo&&g<=x.hi;sec=x&&typeof x.secret==='number'?x.secret:null}catch(e){}
 const out=_m.apply(this,arguments);
 try{if(ok)nxShotAt($('#mgNum').closest('.plate'),$('#mgRange'),null,g,null,sec!=null&&g===sec)}catch(e){}return out}}

/* ---------- 5. combo flair ---------- */
let lastC=0;
function comboUI(){if(typeof G==='undefined'||!G||!G.combo)return;const c=G.mode==='PVP'?Math.max(G.combo[0],G.combo[1]):G.combo[0],h0=D.getElementById(G.mode==='PVP'&&G.combo[1]>G.combo[0]?'h1':'h0');if(!h0)return;
 let b=D.getElementById('nxCombo');if(!b){b=D.createElement('nx-combo');b.id='nxCombo';b.setAttribute('aria-hidden','true')}if(b.parentElement!==h0)h0.appendChild(b);
 const lv=c>=10?3:c>=5?2:c>=3?1:0;b.className='lv'+lv+(c>=2?' on':'');b.innerHTML=c>=2?`<nx-f class="f">${lv>=2?'💥':'🔥'}</nx-f><nx-n>×${c}</nx-n>${lv>=2?`<nx-l>${lv===3?'GODLIKE':'UNSTOPPABLE'}</nx-l>`:''}`:'';
 const app=D.getElementById('app');if(app){app.classList.remove('nx-st1','nx-st2','nx-st3');if(lv&&$('#s-game.on'))app.classList.add('nx-st'+lv)}
 if(c>lastC&&c>=2){b.classList.remove('nxPop');void b.offsetWidth;b.classList.add('nxPop');try{[523,659,784,988,1175].slice(0,Math.min(5,lv+2)).forEach((f,i)=>setTimeout(()=>tone(f*(1+lv*.06),.07,'triangle',.06),i*55))}catch(e){}}
 else if(c<lastC&&lastC>=3&&fxOk()){const e=D.getElementById(h0.id);e&&e.animate([{filter:'none'},{filter:'grayscale(1) brightness(.6)'},{filter:'none'}],{duration:700});try{tone(160,.25,'sawtooth',.05)}catch(e){}}
 lastC=c}
if(typeof window.render==='function'){const _r=window.render;window.render=function(){const o=_r.apply(this,arguments);try{comboUI()}catch(e){}return o}}
const gs=D.getElementById('s-game');if(gs)new MutationObserver(()=>{if(!gs.classList.contains('on')){const a=D.getElementById('app');a&&a.classList.remove('nx-st1','nx-st2','nx-st3');lastC=0}}).observe(gs,{attributes:true,attributeFilter:['class']});
/* daily streak flame on the profile */
function streakFlame(){const sp=$('#prof .pks>span:first-child');if(!sp)return;const n=parseInt((sp.querySelector('b')||{}).textContent,10)||0;sp.classList.toggle('nxFire',n>=3);sp.classList.toggle('nxFire2',n>=7)}

/* ---------- 6. world ambience ---------- */
const AMB={'':['ember',14],ice:['snow',22],samurai:['petal',14],cyber:['bit',16],buganda:['fly',12],gold:['dust',18]};
function wkey(){const m=(H.className.match(/\bwd-([a-z]+)/)||[])[1]||'';return m}
function ambience(){let L=D.getElementById('nxAmb');const k=wkey(),cfg=AMB[k];
 if(!cfg||!fxOk()||!H.classList.contains('nx3d')){if(L)L.remove();return}
 if(L&&L.dataset.k===k)return;if(L)L.remove();L=D.createElement('div');L.id='nxAmb';L.dataset.k=k;L.setAttribute('aria-hidden','true');
 const [t,n]=cfg,glyph={petal:'🌸',bit:''}[t]||'';
 for(let i=0;i<n;i++){const e=D.createElement('nx-p');e.className=t;e.style.cssText=`left:${(i*61+7)%100}%;--d:${(9+(i*7)%9)}s;--w:${(-(i*1.7)%9).toFixed(1)}s;--s:${(.6+((i*13)%10)/10).toFixed(2)};--x:${((i%5)-2)*14}px`;if(glyph)e.textContent=glyph;if(t==='bit')e.textContent=(i%2?'1':'0');L.appendChild(e)}
 (D.getElementById('app')||D.body).appendChild(L)}
new MutationObserver(ambience).observe(H,{attributes:true,attributeFilter:['class']});
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',ambience);else ambience();

/* ---------- 2. cinematic result screens ---------- */
function onEnd(){const s=$('#s-end');if(!s||!s.classList.contains('on'))return;
 const emb=$('#vemb'),txt=($('#endt')||{}).textContent||'',lose=/DEFEAT|LOST|LOSE/i.test(txt)||s.dataset.k==='lose',win=!lose&&/VICTORY|WIN|CHAMPION|TRIUMPH/i.test(txt)||s.dataset.k==='win'||s.dataset.k==='vic';
 s.classList.remove('nx-win','nx-lose');void s.offsetWidth;s.classList.add(win?'nx-win':lose?'nx-lose':'nx-draw');
 if(!fxOk()||!emb)return;
 if(lose){const app=$('#app');app&&app.animate([{transform:'translate(0,0)'},{transform:'translate(-9px,4px)'},{transform:'translate(8px,-5px)'},{transform:'translate(-6px,3px)'},{transform:'translate(4px,-2px)'},{transform:'translate(0,0)'}],{duration:480,delay:250});return}
 if(!win)return;
 setTimeout(()=>{const e=emb.getBoundingClientRect(),ox=e.left+e.width/2,oy=e.top+e.height/2;
  let tgt=null;const ends=$('#ends');if(ends){const w=D.createTreeWalker(ends,NodeFilter.SHOW_TEXT);let t,any=null;while((t=w.nextNode())){if(/^\s*coins\s*$/i.test(t.nodeValue)){tgt=t.parentElement.parentElement||t.parentElement;break}if(!any&&/💰/.test(t.nodeValue))any=t.parentElement}tgt=tgt||any}
  const r=tgt?tgt.getBoundingClientRect():{left:innerWidth/2,top:30,width:0,height:0},gx=r.left+r.width/2,gy=r.top+r.height/2;
  for(let i=0;i<16;i++){const c=mk('nxCoin','left:'+ox+'px;top:'+oy+'px'),a=Math.random()*Math.PI*2,d=60+Math.random()*80,mx=Math.cos(a)*d,my=Math.sin(a)*d-40;
   c.animate([{transform:'translate(-50%,-50%) scale(.3) rotateY(0)',opacity:0},{transform:`translate(calc(-50% + ${mx}px),calc(-50% + ${my}px)) scale(1) rotateY(360deg)`,opacity:1,offset:.4},{transform:`translate(calc(-50% + ${gx-ox}px),calc(-50% + ${gy-oy}px)) scale(.5) rotateY(900deg)`,opacity:.9}],{duration:1100+i*35,easing:'cubic-bezier(.5,0,.4,1)'}).onfinish=()=>{c.remove();if(tgt&&i===15){tgt.classList.add('nx-ping');setTimeout(()=>tgt.classList.remove('nx-ping'),600)}}}
 },650)}
const endEl=$('#s-end');if(endEl)new MutationObserver(()=>{if(endEl.classList.contains('on')&&!endEl._nxOn){endEl._nxOn=1;setTimeout(onEnd,60)}else if(!endEl.classList.contains('on'))endEl._nxOn=0}).observe(endEl,{attributes:true,attributeFilter:['class']});

/* ---------- 3. card rarity ---------- */
const RAR=[['common','BRONZE','★'],['rare','SILVER','★★'],['epic','GOLD','★★★'],['legend','LEGENDARY','★★★★']];
const rOf=(i,n)=>{const f=i/Math.max(1,n);return f>=.9?3:f>=.7?2:f>=.4?1:0};
function tagGrid(G){const ks=[...G.querySelectorAll('[data-ek]')];ks.forEach(k=>{const i=+k.dataset.ek;k.dataset.r=RAR[rOf(i,ks.length)][0]})}
if(typeof window.elCard==='function'){const _ec=window.elCard;window.elCard=function(i){const r=_ec.apply(this,arguments);try{const n=(typeof cList==='function'?cList().length:40),R=RAR[rOf(i,n)],c=[...D.querySelectorAll('.elC:not(.elTb)')].pop();if(c&&!c.querySelector('.nxRar')){c.dataset.r=R[0];const t=c.querySelector('.elT');if(t)t.dataset.r=R[0];const b=D.createElement('div');b.className='nxRar';b.dataset.r=R[0];b.textContent=R[2]+' '+R[1];(t||c.firstChild).after(b)}}catch(e){}return r}}

/* ---------- 4. home: the Imperial Frontier is the heart of the game (like the level map in Angry Birds) ----------
   Everything else on home stays where it was; the Frontier card moves up under the profile and becomes the hero. */
function home(){const h=D.getElementById('s-home');if(!h)return;const wb=D.getElementById('wmBtn'),prof=D.getElementById('prof');
 if(wb&&prof&&!wb.classList.contains('nxHero')){prof.after(wb);wb.classList.add('nxHero')}
}
const prof=D.getElementById('prof');if(prof)new MutationObserver(()=>{streakFlame();home()}).observe(prof,{childList:true});
const hm=D.getElementById('s-home');if(hm)new MutationObserver(()=>{if(hm.classList.contains('on'))home()}).observe(hm,{attributes:true,attributeFilter:['class']});
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.nodeType!==1)continue;const g=n.matches&&n.matches('.elG')?n:n.querySelector&&n.querySelector('.elG');if(g)tagGrid(g)}}).observe(D.body,{childList:true,subtree:true});
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',home);else home();

})();

/* ---------- 7. "🎯 Almost there!" used the giant range-number style and wrapped onto two lines ---------- */
(function(){const ids=['dRange','range','mgRange'];const tag=e=>{const t=(e.textContent||'').trim();e.classList.toggle('nxWord',!!t&&!/^[\d\s—–\-…·.,]+$/.test(t))};
 ids.forEach(id=>{const e=document.getElementById(id);if(!e)return;tag(e);new MutationObserver(()=>tag(e)).observe(e,{childList:true,characterData:true,subtree:true})})})();
