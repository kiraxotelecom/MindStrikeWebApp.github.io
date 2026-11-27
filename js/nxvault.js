/* MindStrike 2 Nexus — NUMBER VAULT 3D (mini game). Pairs with nxvault.css.
   A real 3D safe built with the browser's 3D engine (CSS 3D: perspective, preserve-3d, lit faces), no library, works offline.
   Spin the 3D number drums (swipe up/down or tap ▲▼), press TRY. Every miss tells you Higher/Lower and how close
   (blazing → freezing) and the vault's ring glows that colour. Crack the code before the tries run out and the
   door swings open. 4 vaults per run: 2, 3, 3 and 4 digits. Rewards and best score use the normal mini-game record
   (PRO.mg.vault3d) and pay like other mini games (score/5 coins, score/4 XP). */
(function(){
const doc=document,$=s=>doc.querySelector(s),RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const ROUNDS=[{d:2,lo:10,hi:99,t:7},{d:3,lo:100,hi:999,t:10},{d:3,lo:100,hi:999,t:9},{d:4,lo:1000,hi:9999,t:14}];
const TEMP=[[.02,'blazing','🔥','#ff4d1a'],[.06,'hot','🌶️','#ff9a3c'],[.15,'warm','☀️','#e6c45a'],[.35,'cold','🌬️','#6fb3e0'],[2,'freezing','🧊','#a8e0ff']];
const K='vault3d';
let V=null,root=null;
const snd=(f,d,t,v)=>{try{tone(f,d,t,v)}catch(e){}},fx=n=>{try{sfx(n)}catch(e){}},vb=p=>{try{vib(p)}catch(e){}};
const rec=()=>{try{PRO.mg=PRO.mg||{};return PRO.mg[K]||(PRO.mg[K]={b:0,p:0,t:0})}catch(e){return{b:0,p:0,t:0}}};

function drum(i){let f='';for(let n=0;n<10;n++)f+=`<nx-face style="--n:${n}">${n}</nx-face>`;
 return `<nx-dial data-i="${i}"><button class="nvUp" data-up="${i}" aria-label="Dial ${i+1} up">▲</button><nx-drum><nx-cyl data-i="${i}">${f}</nx-cyl></nx-drum><button class="nvDn" data-dn="${i}" aria-label="Dial ${i+1} down">▼</button></nx-dial>`}
function build(){root=doc.createElement('div');root.id='nxV';root.setAttribute('role','dialog');root.setAttribute('aria-label','Number Vault 3D');
 root.innerHTML=`<nx-top><button class="nvX" aria-label="Close">‹</button><nx-ttl><b>NUMBER VAULT 3D</b><small id="nvSub"></small></nx-ttl><nx-sc id="nvSc">0</nx-sc></nx-top>
 <nx-tries id="nvTries"></nx-tries>
 <nx-stage id="nvStage"><nx-vault id="nvVault">
  <nx-side class="l"></nx-side><nx-side class="r"></nx-side><nx-side class="t"></nx-side><nx-side class="b"></nx-side>
  <nx-inside><nx-gold>💰</nx-gold><nx-shine></nx-shine></nx-inside>
  <nx-door id="nvDoor"><nx-dface><nx-bolt class="a"></nx-bolt><nx-bolt class="b"></nx-bolt><nx-bolt class="c"></nx-bolt><nx-bolt class="d"></nx-bolt>
   <nx-ring id="nvRing"><nx-dials id="nvDials"></nx-dials></nx-ring><nx-wheel id="nvWheel"><i></i><i></i><i></i></nx-wheel><nx-spec></nx-spec></nx-dface><nx-dedge></nx-dedge></nx-door>
 </nx-vault><nx-floor></nx-floor></nx-stage>
 <nx-hint id="nvHint" aria-live="polite"></nx-hint><nx-hist id="nvHist"></nx-hist>
 <button class="nvTry" id="nvTry">🔓 TRY THE CODE</button>
 <nx-end id="nvEnd"></nx-end>`;
 (doc.getElementById('app')||doc.body).appendChild(root);
 root.querySelector('.nvX').onclick=close;$('#nvTry').onclick=tryCode;
 root.addEventListener('click',e=>{const u=e.target.closest('[data-up]'),d=e.target.closest('[data-dn]');if(u)spin(+u.dataset.up,1);if(d)spin(+d.dataset.dn,-1)});
 /* swipe a drum */
 let drag=null;root.addEventListener('pointerdown',e=>{const c=e.target.closest('nx-drum');if(!c||!V||V.lock)return;const i=+c.querySelector('nx-cyl').dataset.i;drag={i,y:e.clientY,acc:0};c.setPointerCapture&&c.setPointerCapture(e.pointerId)});
 root.addEventListener('pointermove',e=>{if(!drag)return;const dy=drag.y-e.clientY;drag.y=e.clientY;drag.acc+=dy;while(Math.abs(drag.acc)>=26){const s=Math.sign(drag.acc);spin(drag.i,s);drag.acc-=26*s}});
 ['pointerup','pointercancel'].forEach(t=>root.addEventListener(t,()=>{drag=null}));
 /* tilt the vault with the finger / mouse over the stage */
 const st=$('#nvStage');st.addEventListener('pointermove',e=>{if(drag||RM())return;const r=st.getBoundingClientRect();root.style.setProperty('--ry',(((e.clientX-r.left)/r.width-.5)*24).toFixed(1)+'deg');root.style.setProperty('--rx',(8-((e.clientY-r.top)/r.height-.5)*10).toFixed(1)+'deg')});
 st.addEventListener('pointerleave',()=>{root.style.setProperty('--ry','-14deg');root.style.setProperty('--rx','8deg')})}

function open(){if(!root)build();V={r:0,score:0,hist:[],lock:false};root.classList.add('on');root.classList.remove('ended');$('#nvEnd').innerHTML='';fx('click');startRound()}
function close(){if(!root)return;if(V&&!V.done&&(V.r>0||V.hist.length)){if(!confirm('Leave the vault? This run will end.'))return}root.classList.remove('on');V=null;try{if(typeof miniUI==='function')miniUI()}catch(e){}}
function startRound(){const R=ROUNDS[V.r];V.R=R;V.secret=R.lo+Math.floor(Math.random()*(R.hi-R.lo+1));V.dig=Array(R.d).fill(0);V.dig[0]=1;V.left=R.t;V.hist=[];V.lock=false;V.lo=R.lo;V.hi=R.hi;
 $('#nvDials').innerHTML=Array.from({length:R.d},(_,i)=>drum(i)).join('');$('#nvDials').style.setProperty('--n',R.d);
 const door=$('#nvDoor');door.classList.remove('open');root.classList.remove('won','lost');setTemp(null);
 V.dig.forEach((_,i)=>paint(i,true));hud();hint(`Vault ${V.r+1} of ${ROUNDS.length}: a ${R.d}-digit code between <b>${R.lo}</b> and <b>${R.hi}</b>. Spin the dials, then TRY.`);$('#nvHist').innerHTML='';$('#nvTry').disabled=false;
 if(!RM())$('#nvVault').animate([{transform:'translateY(-40px) rotateX(var(--rx,8deg)) rotateY(-60deg)',opacity:0},{transform:'translateY(0) rotateX(var(--rx,8deg)) rotateY(var(--ry,-14deg))',opacity:1}],{duration:700,easing:'cubic-bezier(.2,.9,.3,1.1)'})}
function hud(){$('#nvSub').textContent=`VAULT ${V.r+1}/${ROUNDS.length} · ${V.R.d} DIGITS · ${V.lo}–${V.hi}`;$('#nvSc').textContent=V.score;
 $('#nvTries').innerHTML=Array.from({length:V.R.t},(_,i)=>`<nx-pip class="${i<V.R.t-V.left?'u':''}"></nx-pip>`).join('')+`<small>${V.left} ${V.left===1?'try':'tries'} left</small>`}
function val(){return +V.dig.join('')}
function spin(i,s){if(!V||V.lock||i>=V.dig.length)return;let n=(V.dig[i]+s+10)%10;if(i===0&&n===0)n=s>0?1:9;V.dig[i]=n;paint(i);snd(380+n*30,.03,'square',.03);vb(6)}
function paint(i,instant){const c=root.querySelector(`nx-cyl[data-i="${i}"]`);if(!c)return;const cur=+(c.dataset.a||0),tgt=V.dig[i];let d=tgt-((cur%10)+10)%10;if(d>5)d-=10;if(d<-5)d+=10;const a=cur+d;c.dataset.a=a;
 c.style.transition=instant?'none':'';c.style.transform=`translateZ(-62px) rotateX(${a*-36}deg)`;c.querySelectorAll('nx-face').forEach(f=>f.classList.toggle('on',+f.style.getPropertyValue('--n')===tgt))}
function setTemp(T){root.style.setProperty('--vt',T?T[3]:'#5a6b80');root.classList.toggle('glow',!!T)}
function hint(h){$('#nvHint').innerHTML=h}
function tryCode(){if(!V||V.lock)return;const g=val();if(g<V.R.lo||g>V.R.hi){hint(`The code is between <b>${V.R.lo}</b> and <b>${V.R.hi}</b>.`);fx('buzz');return}
 if(V.hist.some(h=>h.g===g)){hint(`You already tried <b>${g}</b>.`);fx('buzz');return}
 V.left--;const w=$('#nvWheel');w.classList.remove('turn');void w.offsetWidth;w.classList.add('turn');snd(220,.08,'triangle',.06);
 if(g===V.secret){win();return}
 const f=Math.abs(g-V.secret)/(V.R.hi-V.R.lo),T=TEMP.find(t=>f<=t[0]),up=V.secret>g;
 if(up)V.lo=Math.max(V.lo,g+1);else V.hi=Math.min(V.hi,g-1);
 V.hist.push({g,up,T});setTemp(T);hud();
 $('#nvHist').innerHTML=V.hist.slice(-6).map(h=>`<nx-chip style="--c:${h.T[3]}">${h.up?'↑':'↓'}${h.g}${h.T[2]}</nx-chip>`).join('');
 hint(`${T[2]} <b>${up?'Higher':'Lower'}</b> — ${T[1]}`);
 const vt=$('#nvVault');if(!RM())vt.animate([{translate:'0 0'},{translate:'-6px 0'},{translate:'5px 0'},{translate:'0 0'}],{duration:260});
 if(V.left<=0)lose()}
function win(){V.lock=true;const R=V.R,pts=25*R.d+Math.round(60*V.left/R.t)+(V.left===R.t-1?25:0);V.score+=pts;hud();$('#nvTry').disabled=true;
 setTemp(TEMP[0]);root.classList.add('won');fx('ding');[523,659,784,1047].forEach((f,i)=>setTimeout(()=>snd(f,.12,'triangle',.07),i*90));vb([30,40,60]);
 hint(`🔓 <b>CRACKED!</b> The code was <b>${V.secret}</b> · +${pts} pts${V.left===R.t-1?' · FIRST TRY BONUS':''}`);
 setTimeout(()=>{$('#nvDoor').classList.add('open');coins()},450);
 setTimeout(()=>{V.r++;if(V.r>=ROUNDS.length)finish(true);else startRound()},2600)}
function lose(){V.lock=true;$('#nvTry').disabled=true;root.classList.add('lost');fx('buzz');snd(140,.5,'sawtooth',.06);vb([80,50,120]);
 hint(`🚨 <b>ALARM!</b> Out of tries. The code was <b>${V.secret}</b>.`);setTimeout(()=>finish(false),2200)}
function coins(){if(RM())return;const st=$('#nvStage').getBoundingClientRect(),cx=st.left+st.width/2,cy=st.top+st.height*.45;
 for(let i=0;i<14;i++){const c=doc.createElement('nx-coin');c.style.cssText=`left:${cx}px;top:${cy}px`;doc.body.appendChild(c);const a=-Math.PI/2+(Math.random()-.5)*2.2,d=90+Math.random()*90;
  c.animate([{transform:'translate(-50%,-50%) scale(.3) rotateY(0)',opacity:0},{transform:`translate(calc(-50% + ${Math.cos(a)*d}px),calc(-50% + ${Math.sin(a)*d}px)) scale(1) rotateY(540deg)`,opacity:1,offset:.5},{transform:`translate(calc(-50% + ${Math.cos(a)*d*1.2}px),calc(-50% + ${Math.sin(a)*d+160}px)) scale(.8) rotateY(900deg)`,opacity:0}],{duration:1300+i*40,easing:'cubic-bezier(.3,.6,.4,1)'}).onfinish=()=>c.remove()}}
function finish(all){V.done=true;root.classList.add('ended');const m=rec(),nb=V.score>m.b;let coinsW=0,xp=0;
 try{m.p++;m.t+=V.score;if(nb)m.b=V.score;coinsW=cx(Math.round(V.score/5)+2);xp=xpg(V.score/4+3);PRO.gold+=coinsW;PRO.xp+=xp;try{qEv('mini')}catch(e){}LS.set('ms_pro',PRO);try{profUI()}catch(e){}}catch(e){}
 $('#nvEnd').innerHTML=`<nx-card><b>${all?'🏆 ALL VAULTS CRACKED':'🚨 VAULT LOCKED'}</b><nx-big>${V.score}</nx-big><small>points${nb?' · NEW BEST!':` · best ${m.b}`}</small>
  <nx-rw><span>💰 +${coinsW}</span><span>✨ +${xp} XP</span></nx-rw><button class="nvAgain">PLAY AGAIN</button><button class="nvBack">BACK TO MINI GAMES</button></nx-card>`;
 $('#nvEnd .nvAgain').onclick=()=>{fx('click');open()};$('#nvEnd .nvBack').onclick=()=>{fx('click');V=null;root.classList.remove('on');try{miniUI()}catch(e){}};
 if(all)try{burst(['💰','🔓','✨','🪙'],30)}catch(e){}}

/* ---- card at the top of the Mini Games menu ---- */
function card(){const L=doc.getElementById('miniList');if(!L||L.querySelector('#nvCard'))return;const m=rec();
 const b=doc.createElement('button');b.id='nvCard';b.className='mgc';b.type='button';
 b.innerHTML=`<span class="mge">🔐</span><div><b>NUMBER VAULT 3D <em class="nvNew">NEW · 3D</em></b><small>Spin the 3D dials and crack 4 vaults. Every miss glows hot or cold.</small><div class="mgchips2"><span>🏆 Best ${m.b}</span><span>▶︎ ${m.p} ${m.p===1?'play':'plays'}</span></div></div>`;
 b.onclick=()=>open();L.prepend(b)}
if(typeof window.miniUI==='function'){const _m=window.miniUI;window.miniUI=function(){const r=_m.apply(this,arguments);try{card()}catch(e){}return r}}
const ml=doc.getElementById('miniList');if(ml)new MutationObserver(()=>{if(!ml.querySelector('#nvCard'))card()}).observe(ml,{childList:true});
window.NXVAULT={open,_state:()=>V};
})();
