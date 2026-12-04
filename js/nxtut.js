/* nxtut: playable tutorial. A tiny practice round (1–20): three guided guesses while Aris points at the hints.
   Replaces the old text tour. Gives no rewards. Runs once for brand-new players and from Settings › REPLAY THE TUTORIAL.
   Uses the same ms_tour flag, so saves that already saw the old tour are never pushed through it. */
(()=>{
const D=document,app=D.getElementById('app');if(!app)return;
const LO=1,HI=20,G1=3,G2=14,WIN=[17,18,19];// cold+higher from 3, hot+higher from 14: true for every number in WIN
const TE={blazing:'🔥',hot:'🌶️',warm:'☀️',cold:'🌬️',freezing:'🧊'},TW={blazing:'BLAZING',hot:'HOT',warm:'WARM',cold:'COLD',freezing:'FREEZING'};
const tier=(g,s)=>{const c=1-Math.abs(g-s)/Math.max(1,HI-LO);return c>.85?'blazing':c>.6?'hot':c>.35?'warm':c>.15?'cold':'freezing'};// same rule as the match (js/02.js temp)
const S=k=>{try{sfx(k)}catch(e){}};
const el=D.createElement('div');el.id='nxTut';el.setAttribute('role','dialog');el.setAttribute('aria-label','Practice round');
el.innerHTML='<div class="ntTop"><b>🎯 PRACTICE</b><button class="ntSkip" type="button">SKIP ✕</button></div>'
 +'<div class="ntAr"><div class="ntAs"></div><div class="ntBub" aria-live="polite"></div></div>'
 +'<div class="ntRange"><span>1</span><div class="ntBar"><i class="ntZone"></i></div><span>20</span></div>'
 +'<div class="ntHints"><div class="ntChip ntT"><em>❔</em><b>HOT / COLD</b></div><div class="ntChip ntD"><em>❔</em><b>HIGHER / LOWER</b></div></div>'
 +'<div class="ntGrid"></div>'
 +'<div class="ntHand" aria-hidden="true">👇</div>'
 +'<div class="ntWin"><div class="ntWinC"><div class="ntWinE">🎉</div><div class="ntWinN"></div><p>3 tries!</p><button class="ntGo bm-cta" type="button">PLAY ▶</button></div></div>';
app.appendChild(el);
const q=s=>el.querySelector(s),grid=q('.ntGrid'),bub=q('.ntBub'),hand=q('.ntHand'),tC=q('.ntT'),dC=q('.ntD'),bar=q('.ntBar');
for(let n=LO;n<=HI;n++){const b=D.createElement('button');b.type='button';b.className='ntN';b.textContent=n;b.dataset.n=n;grid.appendChild(b)}
const tiles=[...grid.children];
let aris=null;try{if(window.ARIS&&ARIS.mkTut)aris=ARIS.mkTut(q('.ntAs'))}catch(e){}
const mood=m=>{try{aris&&aris.mood(m)}catch(e){}};
let step=0,tm=[],ptr=null,open=0;
const later=(f,ms)=>tm.push(setTimeout(f,ms));
function say(t){bub.textContent=t;bub.classList.remove('ntPopA');void bub.offsetWidth;bub.classList.add('ntPopA')}
function point(t){ptr=t;el.querySelectorAll('.ntGlow').forEach(x=>x.classList.remove('ntGlow'));
 if(!t){hand.style.opacity=0;return}
 (Array.isArray(t)?t:[t]).forEach(x=>x.classList.add('ntGlow'));place()}
function place(){if(!ptr){hand.style.opacity=0;return}const t=Array.isArray(ptr)?ptr[Math.floor(ptr.length/2)]:ptr;
 const o=el.getBoundingClientRect(),r=t.getBoundingClientRect(),up=r.top-o.top>o.height*.55;// low targets: hand above pointing down; high targets: hand below pointing up
 hand.textContent=up?'👇':'👆';hand.classList.toggle('up',!up);
 const jump=hand.style.opacity!=='1';if(jump){hand.style.transition='none'}
 hand.style.left=(r.left-o.left+r.width/2)+'px';hand.style.top=(up?r.top-o.top-4:r.bottom-o.top+4)+'px';if(jump){void hand.offsetWidth;hand.style.transition=''}hand.style.opacity=1}
function chip(c,e,w,col){c.querySelector('em').textContent=e;c.querySelector('b').textContent=w;c.style.setProperty('--c',col||'');c.classList.remove('ntPopA');void c.offsetWidth;c.classList.add('ntPopA','on')}
function mark(g,t,s){const b=tiles[g-LO];b.classList.add('used');b.style.setProperty('--c',t?({blazing:'#ff4d1a',hot:'#ff9a3c',warm:'#e6c45a',cold:'#6fb3e0',freezing:'#a8e0ff'})[t]:'#7ee08a');
 const d=D.createElement('i');d.className='ntDot';d.style.left=((g-LO)/(HI-LO)*100)+'%';d.style.background=b.style.getPropertyValue('--c');d.textContent=g;bar.appendChild(d);
 if(s!=null){const z=q('.ntZone');z.style.left=((g+1-LO)/(HI-LO)*100)+'%';z.style.right='0'}}
function only(list){tiles.forEach(b=>{const n=+b.dataset.n;b.disabled=list.indexOf(n)<0;b.classList.toggle('dim',list.indexOf(n)<0&&!b.classList.contains('used'))})}
function go(k){step=k;
 if(k===1){only([G1]);point(tiles[G1-LO]);say(`Tap ${G1}!`);mood('happy')}
 else if(k===2){only([G2]);point(tiles[G2-LO]);say(`Now ${G2}!`);mood('happy')}
 else if(k===3){only(WIN);point(WIN.map(n=>tiles[n-LO]));say('Your pick!');mood('think')}}
function guess(g){if(!open)return;S('click');only([]);point(null);
 if(step===1){const t=tier(g,WIN[1]);mark(g,t,WIN[1]);chip(tC,TE[t],TW[t],'#6fb3e0');chip(dC,'⬆️','HIGHER','#f2c14e');mood('cold');
  later(()=>{point(tC);say('Cold = far away!')},350);later(()=>go(2),2600)}
 else if(step===2){const t=tier(g,WIN[1]);mark(g,t,WIN[1]);chip(tC,TE[t],TW[t],'#ff9a3c');chip(dC,'⬆️','HIGHER','#f2c14e');mood('hot');
  later(()=>{point(tC);say('Hot = close!')},350);later(()=>{point(dC);say('Go higher!')},1900);later(()=>go(3),3700)}
 else if(step===3){mark(g,null);chip(tC,'🎯','EXACT!','#7ee08a');chip(dC,'✅','GOT IT','#7ee08a');mood('cheer');S('powerup');say('You got it!');
  try{burst(['🎉','✨','⭐'],26)}catch(e){}
  later(()=>{q('.ntWinN').textContent=g;el.classList.add('won')},900)}}
grid.addEventListener('click',e=>{const b=e.target.closest('.ntN');if(b&&!b.disabled)guess(+b.dataset.n)});
function start(){tm.forEach(clearTimeout);tm=[];open=1;step=0;
 tiles.forEach(b=>{b.className='ntN';b.disabled=true;b.style.removeProperty('--c')});
 bar.querySelectorAll('.ntDot').forEach(d=>d.remove());const z=q('.ntZone');z.style.left='0';z.style.right='0';
 [tC,dC].forEach(c=>{c.classList.remove('on','ntPopA');c.style.removeProperty('--c')});
 tC.querySelector('em').textContent=dC.querySelector('em').textContent='❔';tC.querySelector('b').textContent='HOT / COLD';dC.querySelector('b').textContent='HIGHER / LOWER';
 el.classList.remove('won');el.classList.add('on');app.classList.add('touring');
 mood('wave');say('Find my number!');later(()=>point(bar),60);later(()=>go(1),1800)}
function close(){tm.forEach(clearTimeout);tm=[];open=0;point(null);el.classList.remove('on','won');app.classList.remove('touring');LS.set('ms_tour',1);const h=D.getElementById('s-home');h&&(h.scrollTop=0)}
q('.ntSkip').onclick=()=>{S('click');close()};
q('.ntGo').onclick=()=>{S('click');close()};
addEventListener('resize',()=>{if(open)place()});
const tb=D.getElementById('tutBtn');if(tb)tb.onclick=()=>{S('click');try{home()}catch(e){}setTimeout(start,450)};
window.NXTUT={start,close};
// auto-start once for brand-new players (same gate as the old tour)
addEventListener('load',()=>{if(LS.get('ms_tour',0)||PRO.m||PRO.xp)return;let n=0;const w=setInterval(()=>{if(++n>60||LS.get('ms_tour',0)||open){clearInterval(w);return}
 const ch=D.getElementById('chest'),hm=D.getElementById('s-home');if((ch&&ch.classList.contains('on'))||!hm||!hm.classList.contains('on'))return;clearInterval(w);start()},800)});
})();
