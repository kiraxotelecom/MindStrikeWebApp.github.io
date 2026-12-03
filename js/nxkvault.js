/* MindStrike 2 Nexus — KIRAVAULT (2.0.10). Replaces Number Vault 3D and Code Breaker in the Mini Games list (Code Breaker
   still runs inside the seasonal marathon's Vault Heist week). Flat 2D, pairs with nxkvault.css.
   A heist through 5 vaults, two kinds of lock taking turns:
     NUMBER lock  — find the number: every try says Higher/Lower and how close (blazing → freezing).
     CODE lock    — different digits 1–9: every wheel lights 🟢 right digit right place · 🟡 in the code, other place · ⚫ not in it.
     KIRAXO lock  — the last vault: 4 digits 0–9, every wheel says ✓, ↑ or ↓ for its own digit.
   ALARM: every wrong try raises the alarm one notch; full alarm = the world's boss (the guard) catches you, the run ends.
   Notches you did not use become loot. TOOLS, one each per run: 🩺 Stethoscope (one wheel's digit), ❄️ Freeze (the next miss
   does not raise the alarm), 🔦 X-ray (number lock: halves the range · code lock: rules out 3 digits · Kiraxo lock: each digit's half).
   Record: PRO.mg.kiravault {b,p,t}; pays like other mini games (score/5 coins, score/4 XP). */
(function(){
const doc=document,$=s=>doc.querySelector(s),K='kiravault';
const VAULTS=[{n:'BRONZE VAULT',e:'🥉',t:'num',d:2,lo:10,hi:99,al:6},{n:'SILVER VAULT',e:'🥈',t:'code',d:3,al:7},{n:'GOLD VAULT',e:'🥇',t:'num',d:3,lo:100,hi:999,al:9},
 {n:'DIAMOND VAULT',e:'💎',t:'code',d:4,al:8},{n:'KIRAXO’S TREASURY',e:'👑',t:'kira',d:4,al:7}];
const TEMP=[[.02,'blazing','🔥','#ff4d1a'],[.06,'hot','🌶️','#ff9a3c'],[.15,'warm','☀️','#e6c45a'],[.35,'cold','🌬️','#6fb3e0'],[2,'freezing','🧊','#a8e0ff']];
const TOOLS=[['steth','🩺','LISTEN','Stethoscope: shows one wheel’s digit'],['freeze','❄️','FREEZE','Freeze: your next miss does not raise the alarm'],['xray','🔦','X-RAY','X-ray: narrows the code']];
const snd=(f,d,t,v)=>{try{tone(f,d,t,v)}catch(e){}},fx=n=>{try{sfx(n)}catch(e){}},vb=p=>{try{vib(p)}catch(e){}};
const rec=()=>{try{PRO.mg=PRO.mg||{};return PRO.mg[K]||(PRO.mg[K]={b:0,p:0,t:0})}catch(e){return{b:0,p:0,t:0}}};
const RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
let S=null,root=null,GS=null;
/* ---------- build ---------- */
function build(){root=doc.createElement('div');root.id='nxKV';root.setAttribute('role','dialog');root.setAttribute('aria-label','KiraVault');
 root.innerHTML=`<kv-top><button class="kvX" aria-label="Close">‹</button><kv-ttl><b>KIRAVAULT</b><small id="kvSub"></small></kv-ttl><kv-loot id="kvLoot">💰 0</kv-loot></kv-top>
 <kv-alarm><kv-al id="kvAl"></kv-al><small>🚨 ALARM</small></kv-alarm>
 <kv-stage id="kvStage"><kv-wall></kv-wall><kv-guard id="kvGuard"><kv-gs></kv-gs></kv-guard>
  <kv-door id="kvDoor"><kv-frame><kv-riv><i style="--a:0deg"></i><i style="--a:15deg"></i><i style="--a:30deg"></i><i style="--a:45deg"></i><i style="--a:60deg"></i><i style="--a:75deg"></i><i style="--a:90deg"></i><i style="--a:105deg"></i><i style="--a:120deg"></i><i style="--a:135deg"></i><i style="--a:150deg"></i><i style="--a:165deg"></i><i style="--a:180deg"></i><i style="--a:195deg"></i><i style="--a:210deg"></i><i style="--a:225deg"></i><i style="--a:240deg"></i><i style="--a:255deg"></i><i style="--a:270deg"></i><i style="--a:285deg"></i><i style="--a:300deg"></i><i style="--a:315deg"></i><i style="--a:330deg"></i><i style="--a:345deg"></i></kv-riv></kv-frame><kv-hinge class="h1"></kv-hinge><kv-hinge class="h2"></kv-hinge><kv-face></kv-face><kv-lk style="--a:20deg"></kv-lk><kv-lk style="--a:60deg"></kv-lk><kv-lk style="--a:120deg"></kv-lk><kv-lk style="--a:160deg"></kv-lk><kv-lk style="--a:200deg"></kv-lk><kv-lk style="--a:240deg"></kv-lk><kv-lk style="--a:300deg"></kv-lk><kv-lk style="--a:340deg"></kv-lk>
   <kv-plate>KIRAVAULT</kv-plate><kv-name id="kvName"></kv-name><kv-wheels id="kvWheels"></kv-wheels><kv-emb role="button" tabindex="0" aria-label="Turn the wheel to try the code"><svg viewBox="-50 -50 100 100" aria-hidden="true"><defs><radialGradient id="kvHub" cx=".35" cy=".3"><stop offset="0" stop-color="#fff6c8"/><stop offset=".45" stop-color="#e3a826"/><stop offset="1" stop-color="#7a4a06"/></radialGradient><linearGradient id="kvSp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2f4f7"/><stop offset=".5" stop-color="#9aa3ad"/><stop offset="1" stop-color="#4a525c"/></linearGradient></defs><g transform="rotate(0)"><rect x="-3.6" y="-46" width="7.2" height="40" rx="3" fill="url(#kvSp)" stroke="#2a2f36" stroke-width="1.2"/><circle cx="0" cy="-44" r="6" fill="url(#kvHub)" stroke="#5a3400" stroke-width="1.2"/></g><g transform="rotate(72)"><rect x="-3.6" y="-46" width="7.2" height="40" rx="3" fill="url(#kvSp)" stroke="#2a2f36" stroke-width="1.2"/><circle cx="0" cy="-44" r="6" fill="url(#kvHub)" stroke="#5a3400" stroke-width="1.2"/></g><g transform="rotate(144)"><rect x="-3.6" y="-46" width="7.2" height="40" rx="3" fill="url(#kvSp)" stroke="#2a2f36" stroke-width="1.2"/><circle cx="0" cy="-44" r="6" fill="url(#kvHub)" stroke="#5a3400" stroke-width="1.2"/></g><g transform="rotate(216)"><rect x="-3.6" y="-46" width="7.2" height="40" rx="3" fill="url(#kvSp)" stroke="#2a2f36" stroke-width="1.2"/><circle cx="0" cy="-44" r="6" fill="url(#kvHub)" stroke="#5a3400" stroke-width="1.2"/></g><g transform="rotate(288)"><rect x="-3.6" y="-46" width="7.2" height="40" rx="3" fill="url(#kvSp)" stroke="#2a2f36" stroke-width="1.2"/><circle cx="0" cy="-44" r="6" fill="url(#kvHub)" stroke="#5a3400" stroke-width="1.2"/></g><circle r="15" fill="url(#kvHub)" stroke="#5a3400" stroke-width="1.6"/><circle r="9" fill="none" stroke="#fff6c8" stroke-width="1" opacity=".6"/><circle r="4" fill="#5a3400"/></svg><small>TURN</small></kv-emb></kv-door><kv-gold><img src="img/chests/chest8_full.webp" alt=""></kv-gold></kv-stage>
 <kv-tools id="kvTools"></kv-tools><kv-hint id="kvHint" aria-live="polite"></kv-hint><kv-hist id="kvHist"></kv-hist>
 <button class="kvTry" id="kvTry">🔓 TRY THE CODE</button><kv-end id="kvEnd"></kv-end>`;
 (doc.getElementById('app')||doc.body).appendChild(root);
 root.querySelector('.kvX').onclick=close;$('#kvTry').onclick=tryCode;
 /* 2.0.10: turn the gold K handle on the door to try the code (no separate button) */
 const emb=root.querySelector('kv-emb');emb.onclick=()=>{if(!S||S.lock)return;emb.classList.remove('turn');void emb.offsetWidth;emb.classList.add('turn');tryCode()};emb.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();emb.click()}};
 root.addEventListener('click',e=>{const u=e.target.closest('[data-up]'),d=e.target.closest('[data-dn]'),t=e.target.closest('[data-tool]');if(u)spin(+u.dataset.up,1);if(d)spin(+d.dataset.dn,-1);if(t)tool(t.dataset.tool)});
 let drag=null;root.addEventListener('pointerdown',e=>{const w=e.target.closest('kv-num');if(!w||!S||S.lock)return;drag={i:+w.dataset.i,y:e.clientY,acc:0}});
 root.addEventListener('pointermove',e=>{if(!drag)return;const dy=drag.y-e.clientY;drag.y=e.clientY;drag.acc+=dy;while(Math.abs(drag.acc)>=24){const s=Math.sign(drag.acc);spin(drag.i,s);drag.acc-=24*s}});
 ['pointerup','pointercancel'].forEach(t=>root.addEventListener(t,()=>{drag=null}))}
/* ---------- run ---------- */
function open(){if(!root)build();S={r:0,score:0,loot:0,tools:{steth:1,freeze:1,xray:1},lock:false};root.classList.add('on');root.classList.remove('ended');$('#kvEnd').innerHTML='';fx('click');
 const w=(()=>{try{return NXDUEL.world()}catch(e){return 'roman'}})();const gs=root.querySelector('kv-gs');GS=window.NXSP&&NXSP.has(w)?NXSP.mount(gs,w):null;start()}
function close(){if(!root)return;if(S&&!S.done&&(S.r>0||S.hist&&S.hist.length)){if(!confirm('Leave KiraVault? This heist will end.'))return}root.classList.remove('on');S=null;try{miniUI()}catch(e){}}
function secret(V){if(V.t==='num')return String(V.lo+Math.floor(Math.random()*(V.hi-V.lo+1)));
 if(V.t==='code'){const d=[1,2,3,4,5,6,7,8,9];for(let i=d.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[d[i],d[j]]=[d[j],d[i]]}return d.slice(0,V.d).join('')}
 return Array.from({length:V.d},()=>Math.floor(Math.random()*10)).join('')}
function start(){const V=VAULTS[S.r];S.V=V;S.code=secret(V);S.dig=V.t==='code'?Array.from({length:V.d},(_,i)=>i+1):Array.from({length:V.d},(_,i)=>V.t==='num'&&i===0?1:0);
 S.alarm=0;S.hist=[];S.lock=false;S.lo=V.lo;S.hi=V.hi;S.freeze=0;S.fixed={};S.lights=Array(V.d).fill('');S.out=[];
 root.dataset.t=V.t;root.classList.remove('won','lost');{const d=$('#kvDoor');d.style.transition='none';d.classList.remove('open');void d.offsetWidth;d.style.transition=''}$('#kvName').textContent=V.e+' '+V.n;
 $('#kvWheels').innerHTML=Array.from({length:V.d},(_,i)=>`<kv-wheel data-i="${i}"><button data-up="${i}" aria-label="Wheel ${i+1} up">▲</button><kv-num data-i="${i}"></kv-num><button data-dn="${i}" aria-label="Wheel ${i+1} down">▼</button><kv-light></kv-light></kv-wheel>`).join('');
 S.dig.forEach((_,i)=>paint(i));hud();tools();$('#kvHist').innerHTML='';$('#kvTry').disabled=false;setTemp(null);guard();
 const R={num:`${V.lo}–${V.hi} · ↑↓ hints`,code:`🟢 right · 🟡 moved · ⚫ not in it`,kira:`each wheel: ✓ ↑ ↓`}[V.t];
 hint(`<b>${V.e} ${V.n}</b> · ${R}`);
 if(!RM())$('#kvDoor').animate([{translate:'-50% calc(-50% - 30px)',opacity:0},{translate:'-50% -50%',opacity:1}],{duration:500,easing:'cubic-bezier(.2,.9,.3,1.2)'})}
function hud(){const V=S.V;$('#kvSub').textContent=`${V.e} ${V.n} · ${S.r+1}/${VAULTS.length}${V.t==='num'?` · ${S.lo}–${S.hi}`:''}`;$('#kvLoot').textContent='💰 '+S.score;
 $('#kvAl').innerHTML=Array.from({length:V.al},(_,i)=>`<i class="${i<S.alarm?'on':''}${i===S.alarm&&S.freeze?' fz':''}"></i>`).join('');root.classList.toggle('alert',S.alarm>=V.al-1)}
function tools(){$('#kvTools').innerHTML=TOOLS.map(([k,e,l,d])=>`<button data-tool="${k}" ${S.tools[k]&&!S.lock?'':'disabled'} title="${d}"><span>${e}</span><b>${l}</b></button>`).join('')}
function min(i){return S.V.t==='code'?1:(S.V.t==='num'&&i===0?1:0)}
function spin(i,s){if(!S||S.lock||i>=S.dig.length||S.fixed[i])return;const lo=min(i),n=9-lo+1;S.dig[i]=lo+(((S.dig[i]-lo+s)%n)+n)%n;paint(i,s);snd(380+S.dig[i]*30,.03,'square',.03);vb(6)}
function paint(i,s){const w=root.querySelector(`kv-wheel[data-i="${i}"]`);if(!w)return;const el=w.querySelector('kv-num');el.textContent=S.dig[i];w.classList.toggle('fixed',!!S.fixed[i]);
 w.classList.toggle('out',S.V.t==='code'&&S.out.includes(S.dig[i]));
 if(s&&!RM())el.animate([{translate:`0 ${s>0?14:-14}px`,opacity:.3},{translate:'0 0',opacity:1}],{duration:140,easing:'ease-out'});
 const L=w.querySelector('kv-light'),c=S.lights[i];L.className=c;L.textContent=c==='up'?'↑':c==='dn'?'↓':c==='ok'?'✓':''}
function setTemp(T){root.style.setProperty('--kt',T?T[3]:'#7a6a4a');root.classList.toggle('glow',!!T)}
function hint(h){$('#kvHint').innerHTML=h}
function guard(){const g=$('#kvGuard'),f=S.alarm/S.V.al;g.style.setProperty('--gp',f);g.classList.toggle('peek',f>0);if(GS)GS.play('idle')}
/* ---------- a try ---------- */
function tryCode(){if(!S||S.lock)return;const V=S.V,g=S.dig.join('');
 if(V.t==='num'&&(+g<V.lo||+g>V.hi)){hint(`The number is from <b>${V.lo}</b> to <b>${V.hi}</b>.`);fx('buzz');return}
 if(V.t==='code'&&new Set(g).size<g.length){hint('Every digit in a code lock is different. Change the repeated one.');fx('buzz');return}
 if(S.hist.some(h=>h.g===g)){hint(`You already tried <b>${g}</b>.`);fx('buzz');return}
 snd(220,.08,'triangle',.06);if(g===S.code)return win();
 let row;
 if(V.t==='num'){const up=+S.code>+g,f=Math.abs(+g-+S.code)/(V.hi-V.lo),T=TEMP.find(t=>f<=t[0]);if(up)S.lo=Math.max(S.lo,+g+1);else S.hi=Math.min(S.hi,+g-1);setTemp(T);
  row={g,html:`<kv-chip style="--c:${T[3]}">${up?'↑':'↓'} ${g} ${T[2]}</kv-chip>`};hint(`${T[2]} <b>${up?'Higher':'Lower'}</b> · ${T[1]}`)}
 else if(V.t==='code'){const L=[...g].map((c,i)=>c===S.code[i]?'g':S.code.includes(c)?'y':'x');S.lights=L.map(x=>x==='g'?'g':x==='y'?'y':'x');
  row={g,html:`<kv-row>${[...g].map((c,i)=>`<i class="${L[i]}">${c}</i>`).join('')}</kv-row>`};const n=L.filter(x=>x==='g').length;hint(`${n} in the right place · ${L.filter(x=>x==='y').length} in the code but moved`)}
 else{const L=[...g].map((c,i)=>c===S.code[i]?'ok':+S.code[i]>+c?'up':'dn');S.lights=L.slice();
  row={g,html:`<kv-row>${[...g].map((c,i)=>`<i class="${L[i]==='ok'?'g':'k'}">${c}<sub>${L[i]==='ok'?'✓':L[i]==='up'?'↑':'↓'}</sub></i>`).join('')}</kv-row>`};hint(`${L.filter(x=>x==='ok').length} wheel${L.filter(x=>x==='ok').length===1?'':'s'} right · follow the arrows`)}
 S.hist.push(row);$('#kvHist').innerHTML=S.hist.slice(-5).reverse().map(h=>h.html).join('');S.dig.forEach((_,i)=>paint(i));
 if(S.freeze){S.freeze=0;hint($('#kvHint').innerHTML+' · ❄️ <b>the alarm stayed quiet</b>')}else{S.alarm++;try{snd(660,.06,'square',.05);setTimeout(()=>snd(520,.08,'square',.05),90)}catch(e){}}
 hud();guard();if(!RM())$('#kvDoor').animate([{translate:'-50% -50%'},{translate:'calc(-50% - 6px) -50%'},{translate:'calc(-50% + 5px) -50%'},{translate:'-50% -50%'}],{duration:260});
 if(S.alarm>=V.al)caught()}
/* ---------- tools ---------- */
function tool(k){if(!S||S.lock||!S.tools[k])return;const V=S.V;
 if(k==='steth'){const free=S.dig.map((_,i)=>i).filter(i=>!S.fixed[i]&&String(S.dig[i])!==S.code[i]);const pick=free.length?free[Math.floor(Math.random()*free.length)]:-1;if(pick<0){hint('Every wheel is already right!');return}
  if(V.t==='code'){const j=S.dig.findIndex((d,i)=>String(d)===S.code[pick]&&i!==pick);if(j>=0&&!S.fixed[j])S.dig[j]=S.dig[pick]}
  S.dig[pick]=+S.code[pick];S.fixed[pick]=1;S.lights[pick]=V.t==='kira'?'ok':V.t==='code'?'g':'';S.dig.forEach((_,i)=>paint(i));hint(`🩺 You hear a click: wheel ${pick+1} is <b>${S.code[pick]}</b>. It is locked in.`)}
 else if(k==='freeze'){S.freeze=1;hint('❄️ <b>Freeze:</b> your next miss will not raise the alarm.')}
 else{if(V.t==='num'){const mid=Math.floor((S.lo+S.hi)/2);if(+S.code>mid)S.lo=mid+1;else S.hi=mid;hint(`🔦 X-ray: the number is between <b>${S.lo}</b> and <b>${S.hi}</b>.`)}
  else if(V.t==='code'){const not=[1,2,3,4,5,6,7,8,9].filter(d=>!S.code.includes(String(d))&&!S.out.includes(d));for(let i=not.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[not[i],not[j]]=[not[j],not[i]]}S.out=S.out.concat(not.slice(0,3)).sort();hint(`🔦 X-ray: <b>${S.out.join(', ')}</b> ${S.out.length===1?'is':'are'} not in the code.`);S.dig.forEach((_,i)=>paint(i))}
  else{hint('🔦 X-ray: '+[...S.code].map((c,i)=>`wheel ${i+1} <b>${+c>=5?'5–9':'0–4'}</b>`).join(' · '))}}
 S.tools[k]=0;fx('powerup');tools();hud()}
/* ---------- results ---------- */
function win(){S.lock=true;const V=S.V,left=V.al-S.alarm,pts=40*V.d+20*left+(S.hist.length===0?50:0)+(V.t==='kira'?60:0);S.score+=pts;
 S.dig.forEach((_,i)=>{S.lights[i]=V.t==='kira'?'ok':V.t==='code'?'g':'';paint(i)});tools();hud();$('#kvTry').disabled=true;setTemp(TEMP[0]);root.classList.add('won');
 fx('ding');[523,659,784,1047].forEach((f,i)=>setTimeout(()=>snd(f,.12,'triangle',.07),i*90));vb([30,40,60]);
 hint(`🔓 <b>CRACKED!</b> +${pts}${S.hist.length===0?' · First try!':''}`);
 setTimeout(()=>{$('#kvDoor').classList.add('open');coins()},420);
 setTimeout(()=>{if(!S)return;S.r++;if(S.r>=VAULTS.length)finish(true);else start()},2700)}
function caught(){S.lock=true;tools();$('#kvTry').disabled=true;root.classList.add('lost');fx('buzz');snd(140,.5,'sawtooth',.06);vb([80,50,120]);
 const g=$('#kvGuard');g.classList.add('catch');if(GS)GS.play('attack',{rate:1.2});hint(`🚨 <b>CAUGHT!</b> It was ${S.code}`);setTimeout(()=>{g.classList.remove('catch');finish(false)},2300)}
function coins(){if(RM())return;const st=$('#kvStage').getBoundingClientRect(),cx=st.left+st.width/2,cy=st.top+st.height*.5;
 for(let i=0;i<14;i++){const c=doc.createElement('kv-coin');c.textContent=i%5?'🪙':'💎';c.style.cssText=`left:${cx}px;top:${cy}px`;doc.body.appendChild(c);const a=-Math.PI/2+(Math.random()-.5)*2.2,d=80+Math.random()*90;
  c.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:0},{transform:`translate(calc(-50% + ${Math.cos(a)*d}px),calc(-50% + ${Math.sin(a)*d}px)) scale(1)`,opacity:1,offset:.5},{transform:`translate(calc(-50% + ${Math.cos(a)*d*1.2}px),calc(-50% + ${Math.sin(a)*d+160}px)) scale(.8)`,opacity:0}],{duration:1200+i*40,easing:'cubic-bezier(.3,.6,.4,1)'}).onfinish=()=>c.remove()}}
function finish(all){S.done=true;root.classList.add('ended');const m=rec(),nb=S.score>m.b;let cw=0,xp=0;
 try{m.p++;m.t+=S.score;if(nb)m.b=S.score;cw=cx(Math.round(S.score/5)+2);xp=xpg(S.score/4+3);PRO.gold+=cw;PRO.xp+=xp;try{qEv('mini')}catch(e){}LS.set('ms_pro',PRO);try{profUI()}catch(e){}}catch(e){}
 $('#kvEnd').innerHTML=`<kv-card><b>${all?'👑 THE TREASURY IS YOURS':'🚨 CAUGHT IN THE '+S.V.n}</b><kv-big>${S.score}</kv-big><small>loot${nb?' · NEW BEST!':` · best ${m.b}`} · ${all?5:S.r}/5 vaults</small>
  <kv-rw><span>💰 +${cw}</span><span>✨ +${xp} XP</span></kv-rw><button class="kvAgain">PLAY AGAIN</button><button class="kvBack">BACK TO MINI GAMES</button></kv-card>`;
 $('#kvEnd .kvAgain').onclick=()=>{fx('click');open()};$('#kvEnd .kvBack').onclick=()=>{fx('click');S=null;root.classList.remove('on');try{miniUI()}catch(e){}};if(all)try{burst(['💰','👑','✨','🪙'],30)}catch(e){}}
/* ---------- Mini Games card (top of the list); old Code Breaker card hidden, Number Vault 3D removed ---------- */
function card(){const L=doc.getElementById('miniList');if(!L||L.querySelector('#kvCard'))return;const m=rec();const b=doc.createElement('button');b.id='kvCard';b.className='mgc';b.type='button';
 b.innerHTML=`<span class="mge">🔐</span><div><b>KIRAVAULT <em class="kvNew">NEW</em></b><small>A 5-vault heist. Crack number locks and code locks before the alarm brings the guard.</small><div class="mgchips2"><span>🏆 Best ${m.b}</span><span>▶︎ ${m.p} ${m.p===1?'play':'plays'}</span></div></div>`;
 b.onclick=()=>open();L.prepend(b)}
if(typeof window.miniUI==='function'){const _m=window.miniUI;window.miniUI=function(){const r=_m.apply(this,arguments);try{card()}catch(e){}return r}}
const ml=doc.getElementById('miniList');if(ml)new MutationObserver(()=>{if(!ml.querySelector('#kvCard'))card()}).observe(ml,{childList:true});
window.NXKV={open,_state:()=>S};
})();
