/* MindStrike 2 Nexus — MARA'S BIRTHDAY (2.0.37). Every year on 2 January (the phone's own date), all day. Blue and butterflies.
   1. PARTY HOME: butterflies, bunting, a party hat on Aris and a "MARA'S BIRTHDAY" bar under the logo.
   2. CARD: opens by itself once that day; the gift box pays 500 coins, 5 gems and an Armory pack, once a year.
   3. BLOW OUT THE CANDLES: 5 candles, each hides a number (1–10 up to 1–50), 5 breaths each. Out of breath = the candle gets a new number,
      so nobody loses. First cake of the year pays 500 coins and the BUTTERFLY CROWN, worn on the profile picture for good.
   Save: PRO.bd = {g: year the gift was opened, c: year the crown was won}. LS 'nx_bdS' = year the card was shown.
   Console test: NXBDAY.force() (party now) · NXBDAY.card() · NXBDAY.game() · NXBDAY._x() (current game). */
(function(){
const doc=document,W=window,$=(s,e)=>(e||doc).querySelector(s);
const NAME='MARA',COINS=500,GEMS=5,BONUS=500,MAX=[10,15,20,30,50],AIR=5;
let forced=false,el=null,X=null;
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const P=()=>{try{return PRO}catch(e){return null}},save=()=>{try{LS.set('ms_pro',PRO)}catch(e){}};
const fx=n=>{try{sfx(n)}catch(e){}},vb=p=>{try{vib(p)}catch(e){}};
const yr=()=>new Date().getFullYear(),day=()=>{const d=new Date();return forced||(d.getMonth()===0&&d.getDate()===2)};
const bd=()=>{const p=P();if(!p)return{};if(!p.bd||typeof p.bd!=='object')p.bd={};return p.bd};
const gifted=()=>bd().g===yr(),crowned=()=>!!bd().c;
const fly=(z,st,c)=>`<nx-bf class="${c||''}" style="--z:${z}px;${st||''}"><i></i><i></i></nx-bf>`;

/* ---------- song (the melody is in the public domain) ---------- */
let song=[];function sing(){song.forEach(clearTimeout);song=[];const G4=392,A=440,B=494,C=523,D=587,E=659,F=698,G=784;let t=0;
 [[G4,.75],[G4,.25],[A,1],[G4,1],[C,1],[B,2],[G4,.75],[G4,.25],[A,1],[G4,1],[D,1],[C,2],[G4,.75],[G4,.25],[G,1],[E,1],[C,1],[B,1],[A,1],[F,.75],[F,.25],[E,1],[C,1],[D,1],[C,2]]
 .forEach(([f,b])=>{song.push(setTimeout(()=>{try{tone(f,b*.42,'triangle',.2)}catch(e){}},t));t+=b*400})}
const hush=()=>{song.forEach(clearTimeout);song=[]};

/* ---------- art ---------- */
const BF='M0 0C3-9 12-12 14-7C15-2 7 2 0 2C7 2 12 6 9 10C5 13 1 7 0 2C-1 7-5 13-9 10C-12 6-7 2 0 2C-7 2-15-2-14-7C-12-12-3-9 0 0Z';
const CX=[82,116,150,184,218];
function cake(){return `<svg class="bdCake" viewBox="0 0 300 236" role="img" aria-label="Birthday cake for Mara"><defs>
 <linearGradient id="bdA" x1="0" x2="1"><stop offset="0" stop-color="#2f7fe0"/><stop offset=".35" stop-color="#7cc3ff"/><stop offset="1" stop-color="#1c57b4"/></linearGradient>
 <linearGradient id="bdB" x1="0" x2="1"><stop offset="0" stop-color="#1f5fc4"/><stop offset=".35" stop-color="#4fa3f5"/><stop offset="1" stop-color="#123f8e"/></linearGradient>
 <linearGradient id="bdI" y1="0" y2="1" x2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cfe8ff"/></linearGradient>
 <radialGradient id="bdF" cy=".7"><stop offset="0" stop-color="#fffbe0"/><stop offset=".5" stop-color="#ffd04a"/><stop offset="1" stop-color="#ff7a1a"/></radialGradient></defs>
 <ellipse cx="150" cy="222" rx="142" ry="12" fill="#0b2454"/><ellipse cx="150" cy="217" rx="142" ry="12" fill="#dcefff"/><ellipse cx="150" cy="215" rx="130" ry="9" fill="#a9cdf2"/>
 <path d="M30 158V206Q150 230 270 206V158Z" fill="url(#bdB)"/>
 <path d="M30 156Q150 134 270 156V170Q262 184 254 171Q244 192 232 174Q220 186 210 176Q198 198 186 178Q170 190 158 179Q146 200 134 179Q120 190 110 178Q98 194 86 175Q74 186 66 173Q54 190 44 171Q36 180 30 168Z" fill="url(#bdI)"/>
 <path d="M60 104V152Q150 170 240 152V104Z" fill="url(#bdA)"/>
 <path d="M60 104Q150 84 240 104V116Q233 128 226 117Q216 134 206 120Q196 130 187 121Q176 140 165 123Q152 133 142 123Q130 140 119 121Q108 130 98 119Q88 134 78 117Q68 126 60 114Z" fill="url(#bdI)"/>
 <ellipse cx="150" cy="103" rx="89" ry="10" fill="#fff"/>
 <g fill="#0f3f94"><path transform="translate(96 142) scale(.8) rotate(-12)" d="${BF}"/><path transform="translate(204 142) scale(.8) rotate(12)" d="${BF}"/></g><path transform="translate(150 146) scale(.95)" d="${BF}" fill="#fff"/>
 <text x="150" y="211" text-anchor="middle" class="bdNm">${NAME}</text>
 ${[46,72,228,254].map((x,i)=>`<circle cx="${x}" cy="${i%3?207:203}" r="4" fill="#fff"/>`).join('')}
 ${CX.map((x,i)=>`<g class="bdC" data-c="${i}"><g transform="translate(${x} 0)"><ellipse class="bdGl" cy="36" rx="19" ry="23"/><rect x="-6" y="56" width="12" height="46" rx="3" fill="${i%2?'#fff':'#8fd0ff'}"/><path d="M-6 68L6 60V67L-6 75ZM-6 84L6 76V83L-6 91Z" fill="${i%2?'#3f8fea':'#fff'}"/><path d="M0 57V49" stroke="#26324a" stroke-width="2"/><g class="bdFl"><path d="M0 22C8 34 10 40 7 46A8 8 0 0 1-7 46C-10 40-6 34 0 22Z" fill="url(#bdF)"/></g><path class="bdSm" d="M0 46Q-6 38 0 32T0 18" fill="none" stroke="#dfefff" stroke-width="3" stroke-linecap="round"/><text class="bdQ" y="16" text-anchor="middle"></text></g></g>`).join('')}</svg>`}
const crownSvg=`<svg viewBox="0 0 80 52" aria-hidden="true"><path d="M8 44L3 16L21 28L40 6L59 28L77 16L72 44Z" fill="#ffd65a" stroke="#8a5200" stroke-width="3" stroke-linejoin="round"/><path d="M9 40H71V47Q40 52 9 47Z" fill="#ffb52e" stroke="#8a5200" stroke-width="2.5"/><path transform="translate(40 27) scale(1.05)" d="${BF}" fill="#3aa0ff" stroke="#0d3a86" stroke-width="1.6"/><circle cx="3.5" cy="15" r="3.5" fill="#7cc3ff"/><circle cx="76.5" cy="15" r="3.5" fill="#7cc3ff"/><circle cx="40" cy="5" r="4" fill="#7cc3ff"/><g fill="#1f6fd6"><circle cx="20" cy="44" r="2.6"/><circle cx="60" cy="44" r="2.6"/></g></svg>`;
const hatSvg=`<svg viewBox="0 0 60 70" aria-hidden="true"><path d="M30 6L52 60Q30 70 8 60Z" fill="#2f7fe0" stroke="#0d2f6e" stroke-width="2.5" stroke-linejoin="round"/><path d="M22 26L40 31L44 41L17 36ZM12 49L49 52L51 58Q30 66 10 57Z" fill="#bfe2ff"/><circle cx="30" cy="8" r="7" fill="#fff" stroke="#8fc4f5" stroke-width="2"/></svg>`;
const flags=(n=9)=>{let s='';const col=['#3f8fea','#fff','#7cc3ff','#1c57b4'];for(let i=0;i<n;i++){const x=(i+.5)*400/n,y=6+18*Math.sin(Math.PI*(i+.5)/n);s+=`<path d="M${x-16} ${y}H${x+16}L${x} ${y+27}Z" fill="${col[i%4]}"/>`}return `<svg class="bdBunt" viewBox="0 0 400 54" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4Q200 44 400 4" fill="none" stroke="#dcefff" stroke-width="2"/>${s}</svg>`};

/* ---------- 1. party home ---------- */
const home=()=>$('#s-home');
function party(){const h=home();if(!h)return;const on=day();doc.documentElement.classList.toggle('nxbday',on);
 if(!on){h.querySelectorAll('nx-bdsky,nx-bdh,nx-bdhat').forEach(e=>e.remove());return}
 if(!$('nx-bdsky',h)){const s=doc.createElement('nx-bdsky');s.setAttribute('aria-hidden','true');s.innerHTML=flags()+[[6,16,30,0],[84,22,38,-3],[10,48,24,-6],[86,58,28,-9],[4,78,34,-5],[80,86,24,-12]].map(([x,y,z,d])=>fly(z,`left:${x}%;top:${y}vh;--d:${d}s`,'sky')).join('');h.prepend(s)}
 let b=$('nx-bdh',h);if(!b){b=doc.createElement('nx-bdh');b.setAttribute('role','button');b.tabIndex=0;b.setAttribute('aria-label',"Mara's birthday party");const go=()=>{fx('click');gifted()?game():card()};b.onclick=go;b.onkeydown=e=>{if(e.key==='Enter')go()};const l=$('img.logo',h);l?l.after(b):h.prepend(b)}
 const t=`${fly(30)}<b>${NAME}'S BIRTHDAY</b><em>${gifted()?'🎂':'🎁'}</em>`;if(b._t!==t){b._t=t;b.innerHTML=t}
 const a=$('.arWrap.arHome',h);if(a&&!$('nx-bdhat',a)){const c=doc.createElement('nx-bdhat');c.innerHTML=hatSvg;a.appendChild(c)}}
function crown(){const a=$('#prof .pkav');if(!a)return;const c=$('nx-bdc',a),on=crowned();a.classList.toggle('bdAv',on);if(on&&!c){const e=doc.createElement('nx-bdc');e.title='Butterfly Crown';e.innerHTML=crownSvg;a.appendChild(e)}else if(!on&&c)c.remove()}

/* ---------- 2. card + gift ---------- */
function box(cls){if(el)el.remove();el=doc.createElement('nx-bd');el.className=cls;el.setAttribute('role','dialog');el.setAttribute('aria-label',"Mara's birthday");doc.body.appendChild(el);const e=el;requestAnimationFrame(()=>requestAnimationFrame(()=>e.classList.add('on')));return el}
function shut(){hush();const e=el;el=null;X=null;if(!e)return;e.classList.remove('on');setTimeout(()=>e.remove(),300);party();crown()}
const flock=n=>{if(RM||!el)return;const w=doc.createElement('nx-bdfl');w.innerHTML=Array.from({length:n},(_,i)=>fly(20+Math.random()*26,`left:${Math.random()*92}%;--x:${Math.round(Math.random()*120-60)}px;--d:${(Math.random()*1.2).toFixed(2)}s`,'up')).join('');el.appendChild(w);setTimeout(()=>w.remove(),5200)};
function card(){const e=box('bd-card'),got=gifted();
 e.innerHTML=`<nx-bdx>${flags(7)}<button type="button" class="x" data-b="x" aria-label="Close">✕</button><nx-bdk>HAPPY BIRTHDAY</nx-bdk><nx-bdn>${fly(34)}<b>${NAME}</b>${fly(34)}</nx-bdn>${cake()}
 <nx-bdm>Today is Mara's day!<br>A gift for you 💙</nx-bdm>
 <nx-bdg class="${got?'open':''}"><button type="button" data-b="gift" aria-label="Open your gift"><img src="img/ico/gift.webp" alt=""></button><nx-bdp><span>💰 <b>${COINS}</b></span><span>💎 <b>${GEMS}</b></span><span>🎒 <b>PACK</b></span></nx-bdp></nx-bdg>
 <button type="button" class="go" data-b="play"${got?'':' hidden'}>🎂 BLOW THE CANDLES</button></nx-bdx>`;
 sing();flock(8)}
function gift(){if(gifted()||!P())return;const p=P();bd().g=yr();p.gold+=COINS;p.gems=(p.gems||0)+GEMS;p.inv=p.inv||{};p.inv.pack=(p.inv.pack||0)+1;save();try{profUI()}catch(e){}
 $('nx-bdg',el).classList.add('open');$('.go',el).hidden=false;try{NXMSFX.pop()}catch(e){fx('fanfare')}vb([30,40,60]);flock(14)}

/* ---------- 3. blow out the candles ---------- */
const pick=(m,not)=>{let n;do n=1+Math.floor(Math.random()*m);while(n===not);return n};
function game(){hush();const e=box('bd-game');X={i:0,lo:1,hi:MAX[0],n:pick(MAX[0]),air:AIR,v:'',busy:0};
 e.innerHTML=`<nx-bdx>${flags(7)}<button type="button" class="x" data-b="x" aria-label="Close">✕</button><nx-bdt>BLOW OUT THE CANDLES</nx-bdt>${cake()}
 <nx-bdr><span class="air" role="img"></span><b class="rg"></b></nx-bdr><nx-bdi><i class="ar"></i><b></b><i class="ar"></i></nx-bdi>
 <nx-bdq>${'1234567890'.split('').map(d=>`<button type="button" data-k="${d}">${d}</button>`).join('')}<button type="button" class="del" data-b="del" aria-label="Delete">⌫</button><button type="button" class="go" data-b="blow">💨 BLOW</button></nx-bdq></nx-bdx>`;draw()}
const cnd=i=>$(`.bdC[data-c="${i}"]`,el);
function draw(){if(!X||!el)return;el.querySelectorAll('.bdC').forEach((c,i)=>{c.classList.toggle('now',i===X.i);if(i===X.i&&!X.busy)$('.bdQ',c).textContent='?'});
 $('.rg',el).textContent=X.lo===X.hi?'ALMOST!':`${X.lo} — ${X.hi}`;const a=$('.air',el);a.innerHTML=Array.from({length:AIR},(_,i)=>`<i class="${i<X.air?'':'off'}">💨</i>`).join('');a.setAttribute('aria-label',X.air+' breaths left');
 $('nx-bdi b',el).textContent=X.v||'?';el.querySelectorAll('[data-k]').forEach(b=>b.classList.toggle('no',!NXKEYS.fits(X.v,b.dataset.k,1,X.hi)))}
function key(d){if(!X||X.busy)return;if(!NXKEYS.fits(X.v,d,1,X.hi)){vb(20);const i=$('nx-bdi',el);i.classList.remove('shk');void i.offsetWidth;i.classList.add('shk');return}X.v+=d;fx('click');arrow('');draw()}
const arrow=t=>el.querySelectorAll('.ar').forEach(a=>{a.textContent=t;a.className='ar'+(t==='▲'?' hi':t==='▼'?' lo':'')});
function blow(){if(!X||X.busy||!X.v)return;const g=+X.v,c=cnd(X.i),x=X;X.v='';fx('whoosh');
 if(g===x.n){x.busy=1;c.classList.add('out');$('.bdQ',c).textContent=x.n;arrow('');vb([20,30,40]);try{tone(523+x.i*110,.25,'triangle',.2)}catch(e){}
  if(!RM){const r=c.getBoundingClientRect(),q=el.getBoundingClientRect(),w=doc.createElement('nx-bdfl');w.innerHTML=fly(34,`left:${r.left-q.left}px;top:${r.top-q.top}px;--x:${(x.i-2)*36}px;--d:0s`,'free');el.appendChild(w);setTimeout(()=>w.remove(),2600)}
  $('nx-bdi b',el).textContent='✓';
  setTimeout(()=>{if(X!==x)return;if(++x.i>=MAX.length)return win();x.lo=1;x.hi=MAX[x.i];x.n=pick(x.hi);x.air=AIR;x.busy=0;draw()},1100);return}
 c.classList.remove('puff');void c.getBoundingClientRect();c.classList.add('puff');
 if(g<x.n)x.lo=Math.max(x.lo,g+1);else x.hi=Math.min(x.hi,g-1);x.air--;arrow(g<x.n?'▲':'▼');fx('buzz');
 if(x.air<=0){x.busy=1;draw();$('nx-bdi b',el).textContent='😮‍💨';setTimeout(()=>{if(X!==x)return;x.lo=1;x.hi=MAX[x.i];x.n=pick(x.hi,x.n);x.air=AIR;x.busy=0;arrow('');draw();$('.rg',el).textContent='NEW NUMBER!';setTimeout(()=>{if(X===x)draw()},1100)},1200)}else draw()}
function win(){const p=P(),first=p&&bd().c!==yr()&&day();if(first){bd().c=yr();p.gold+=BONUS;save();try{profUI()}catch(e){}}X=null;
 const e=box('bd-win');e.innerHTML=`<nx-bdx>${flags(7)}<nx-bdk>HAPPY BIRTHDAY</nx-bdk><nx-bdn>${fly(34)}<b>${NAME}</b>${fly(34)}</nx-bdn><nx-bdw>${crownSvg}</nx-bdw><nx-bdt>BUTTERFLY CROWN</nx-bdt>${first?`<nx-bdp class="s"><span>💰 <b>${BONUS}</b></span></nx-bdp>`:''}<button type="button" class="go" data-b="x">👑 WEAR IT</button><button type="button" class="ag" data-b="again">🎂 AGAIN</button></nx-bdx>`;
 fx('fanfare');vb([60,50,60,50,120]);setTimeout(()=>{if(el===e)sing()},900);flock(22)}

doc.addEventListener('click',e=>{if(!el||!el.contains(e.target))return;const k=e.target.closest('[data-k]'),b=e.target.closest('[data-b]');if(k)return key(k.dataset.k);if(!b)return;const a=b.dataset.b;
 if(a==='blow')return blow();fx('click');if(a==='x')shut();else if(a==='gift')gift();else if(a==='play'||a==='again')game();else if(a==='del'&&X&&!X.busy){X.v=X.v.slice(0,-1);draw()}});
doc.addEventListener('keydown',e=>{if(!el)return;if(e.key==='Escape')return shut();if(!X)return;if(/^\d$/.test(e.key))key(e.key);else if(e.key==='Backspace'){X.v=X.v.slice(0,-1);draw()}else if(e.key==='Enter'){e.preventDefault();blow()}else return;e.stopPropagation()},true);

/* ---------- when ---------- */
const busy=()=>{const h=home();return !h||!h.classList.contains('on')||doc.hidden||!!$('.pop.on, #nxD.on, #spl, nd-intro, nx-lt, nx-lair, nx-drc, nx-new, nx-swrev, #wmTut.on, .tut.on, nx-tut, #nxTut.on, nx-bd')};
const seen=()=>{try{return localStorage.getItem('nx_bdS')===String(yr())}catch(e){return true}};
function tick(){party();crown();if(day()&&!seen()&&!busy()){try{localStorage.setItem('nx_bdS',yr())}catch(e){}card()}}
{const p=$('#prof');if(p)new MutationObserver(crown).observe(p,{childList:true})}
setTimeout(()=>{tick();setInterval(tick,3000)},2500);party();crown();
W.NXBDAY={force(v){forced=v!==false;party()},card,game,shut,_x:()=>X,_tick:tick};
})();
