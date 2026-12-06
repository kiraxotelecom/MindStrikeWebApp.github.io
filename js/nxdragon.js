/* MindStrike 2 Nexus — DRAGON FIGHTS.
   The 4 Lair dragons (Envato "cute happy dragon" set) become real bosses. Sheets: img/bosses/dragon_<id>_<anim>.webp, built from
   the still pictures by assets_review/dragonsheets.html (hover + wing beat, fly, rear-and-lunge, recoil, fall, roar = jump).
   1. ENDLESS TOWER: floors 25, 75, 125, 175… (every 25th floor that is not a Titan/boss floor) are DRAGON floors: the dragon is the
      floor's guardian (−1 try, like a Guardian). Order EMBER → ROSIE → TWINFANG → SHADOW, then again. First clear: gems + coins +
      SCAN/FOCUS and the dragon is tamed (or levels up) in the Lair. Hooks live in js/nxtower.js (search "dragon").
   2. FRONTIER: a 🐉 DRAGON'S LAIR on the Imperial Frontier and on every second region map. It sits beside the map's last Elite
      battle and wakes when that battle is cleared. Tap → a Boss Duel against the dragon (NXDUEL.rush with one boss).
      First win on a map: gems + coins + tame/level up. After that: one paid rematch a day (coins). 1 energy bar, refunded on a win.
      Save: PRO.drf[mapKey] = {w: wins, d: day of the last paid win}.
   3. FX on every dragon sprite (tower, duel, cards): attack = fire breath (TWINFANG breathes from both heads), roar on 'jump',
      signature duel moves (NXDUEL.reg): EMBER FIRE BREATH (burn), ROSIE WING GUST (hint hidden), TWINFANG TWIN BITE (next hit ×2),
      SHADOW SMOKE (range hidden). Tower heavy hit = tail swipe. Sounds: sfx_fire (Envato Fire Burst), monster growls as roars.
   Tune: TOWER (gems/coins), FR (rewards), D.lv/D.hp (duel toughness 0–4 like Boss Rush stages).
   Console test: NXDRAGON.fight('ember') · NXDRAGON.fx('breath') · NXDRAGON.towerAt(25). */
(function(){
const doc=document;if(!window.NXSP)return;
const g=n=>{try{return Function('return typeof '+n+'!=="undefined"?'+n+':undefined')()}catch(e){return undefined}};
const RM=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
const save=()=>{try{LS.set('ms_pro',PRO)}catch(e){}try{profUI()}catch(e){}};
const snd=(k,v)=>{try{window.NXSFX&&NXSFX.play(k,v)}catch(e){}};
const CX=n=>{try{return cx(n)}catch(e){return n}};
Object.assign(NXSP.META,{"dragon_ember":{"fw":426,"fh":300,"a":{"idle":10,"run":8,"attack":10,"hurt":6,"die":10,"jump":8}},"dragon_shadow":{"fw":356,"fh":300,"a":{"idle":10,"run":8,"attack":10,"hurt":6,"die":10,"jump":8}},"dragon_twin":{"fw":388,"fh":300,"a":{"idle":10,"run":8,"attack":10,"hurt":6,"die":10,"jump":8}},"dragon_rosie":{"fw":426,"fh":300,"a":{"idle":10,"run":8,"attack":10,"hurt":6,"die":10,"jump":8}}});
/* mouth = where the fire starts, as a fraction of the dragon picture (facing right); the sheet adds 65 px each side, 86 px on top */
const D={
 ember:{n:'EMBER',img:1,c:'#ff7a2a',f:['#fff4b0','#ffb02e','#ff4a1a'],m:[[.78,.3]],move:['FIRE BREATH','you burn 3 turns'],al:'elementa',lv:1.4,hp:190,arena:['vamp1','vamp2','grave1'],tag:'Its breath melts swords. Stay sharp!'},
 rosie:{n:'ROSIE',img:4,c:'#ff5fb4',f:['#fff0fa','#ff9ad6','#ff3f9e'],m:[[.78,.3]],move:['WING GUST','your hint is blown away'],al:'gold',lv:2,hp:210,arena:['elven2','nspring','elven1'],tag:'Pretty wings. Very big gusts.'},
 twin:{n:'TWINFANG',img:3,c:'#6be04a',f:['#f6ffb0','#b6ff4a','#2fbf3a'],m:[[.84,.52],[.7,.78]],move:['TWIN BITE','next strike ×2'],al:'samurai',lv:2.6,hp:230,arena:['forest4','forest3','forest1'],tag:'Two heads. Two times the trouble.'},
 shadow:{n:'SHADOW',img:2,c:'#a77bff',f:['#f1e6ff','#b48cff','#6a35c0'],m:[[.86,.57]],move:['SHADOW SMOKE','the range is hidden'],al:'astral',lv:3.2,hp:250,arena:['grave1','vamp3','vamp4'],tag:'It hides in its own smoke.'}};
const IDS=['ember','rosie','twin','shadow'];
const idOf=k=>{const m=/^dragon_(\w+)$/.exec(k||'');return m&&D[m[1]]?m[1]:null};
/* ---------- duel registration ---------- */
function reg(){if(!window.NXDUEL||!NXDUEL.reg)return;IDS.forEach(id=>{const d=D[id];NXDUEL.reg('dragon_'+id,{name:d.n,ac:d.c,tag:d.tag,arena:d.arena,proj:'🔥',move:d.move,alias:d.al})})}
reg();
/* ---------- FX ---------- */
const layer=()=>{let l=doc.querySelector('nx-drl');if(!l){l=doc.createElement('nx-drl');doc.body.appendChild(l)}return l};
function spriteOf(el){if(!el)return null;return el.matches&&el.matches('nd-sprite')?el:el.querySelector&&el.querySelector('nd-sprite')}
function key(sp){const m=/dragon_(\w+?)_/.exec((sp&&sp.style.backgroundImage)||'');return m&&D[m[1]]?m[1]:null}
/* facing: dragons face the middle of the screen (boss on the right faces left) */
function info(el){const sp=spriteOf(el);if(!sp)return null;const r=sp.getBoundingClientRect();if(!r.width)return null;const id=key(sp)||'ember',M=NXSP.META['dragon_'+id],dw=M.fw-130;
 const left=r.left+r.width/2>innerWidth/2,mouths=D[id].m.map(([mx,my])=>{const fx=(65+mx*dw)/M.fw,fy=(86+my*200)/300;return{x:r.left+(left?1-fx:fx)*r.width,y:r.top+fy*r.height}});return{id,r,dir:left?-1:1,mouths}}
function target(dir){const t=doc.querySelector('#nxD.on #ndA nd-sprite, #nxD.on #ndA')||doc.querySelector('nx-twa nd-sprite, nx-twa');if(t){const r=t.getBoundingClientRect();if(r.width)return{x:r.left+r.width/2,y:r.top+r.height*.5}}return null}
function shake(n){const s=doc.querySelector('#nxD.on')||doc.querySelector('nx-tws')||doc.body;try{s.animate([{translate:'0 0'},{translate:`-${n}px ${n/2}px`},{translate:`${n}px -${n/2}px`},{translate:`-${n/2}px 0`},{translate:'0 0'}],{duration:340})}catch(e){}try{navigator.vibrate&&navigator.vibrate(40)}catch(e){}}
function breath(el,o){o=o||{};const I=info(el);if(!I)return;snd('dr_fire',.75);if(RM())return;const d=D[I.id],L=layer();
 I.mouths.forEach((m,mi)=>{const T=target(I.dir)||{x:m.x+I.dir*innerWidth*.5,y:m.y+20},dx=T.x-m.x,dy=T.y-m.y,len=Math.hypot(dx,dy),ang=Math.atan2(dy,dx);
  const n=o.big?26:18;for(let i=0;i<n;i++){const p=doc.createElement('nx-drf'),c=d.f[i%3],sz=10+Math.random()*16*(o.big?1.5:1),sp=(Math.random()-.5)*.5,dist=len*(.75+Math.random()*.35),
   ex=Math.cos(ang+sp)*dist,ey=Math.sin(ang+sp)*dist;p.style.cssText=`left:${m.x}px;top:${m.y}px;width:${sz}px;height:${sz}px;background:radial-gradient(circle,${d.f[0]} 0 25%,${c} 55%,transparent 72%)`;L.appendChild(p);
   const a=p.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:1},{transform:`translate(calc(-50% + ${ex*.5}px),calc(-50% + ${ey*.5}px)) scale(1.6)`,opacity:1,offset:.5},{transform:`translate(calc(-50% + ${ex}px),calc(-50% + ${ey}px)) scale(2.6)`,opacity:0}],{duration:620+Math.random()*160,delay:i*22+mi*60,easing:'ease-out',fill:'both'});a.onfinish=()=>p.remove()}});
 setTimeout(()=>shake(o.big?7:4),380)}
function roar(el,big){snd(big?'dr_roar_big':'dr_roar',.9);setTimeout(()=>snd('dr_wing',.6),250);if(RM())return;const I=info(el);if(!I)return;const m=I.mouths[0],L=layer();
 for(let i=0;i<3;i++){const r=doc.createElement('nx-drr');r.style.cssText=`left:${m.x}px;top:${m.y}px;border-color:${D[I.id].c}`;L.appendChild(r);r.animate([{transform:'translate(-50%,-50%) scale(.2)',opacity:.9},{transform:'translate(-50%,-50%) scale(3.2)',opacity:0}],{duration:700,delay:i*150,easing:'ease-out',fill:'both'}).onfinish=()=>r.remove()}
 shake(6)}
function gust(el){const I=info(el);snd('dr_wing',.9);if(RM()||!I)return;const L=layer();for(let i=0;i<7;i++){const w=doc.createElement('nx-drw');const y=I.r.top+I.r.height*(.2+Math.random()*.7);w.style.cssText=`left:${I.dir<0?I.r.left:I.r.right}px;top:${y}px`;L.appendChild(w);
  w.animate([{transform:'translateX(0) scaleX(.3)',opacity:0},{opacity:.95,offset:.2},{transform:`translateX(${I.dir*innerWidth*.8}px) scaleX(1.4)`,opacity:0}],{duration:650,delay:i*55,easing:'ease-in',fill:'both'}).onfinish=()=>w.remove()}shake(5)}
function tail(){const T=target(-1);snd('swing',.9);if(RM()||!T)return;const s=doc.createElement('nx-drt');s.style.cssText=`left:${T.x}px;top:${T.y}px`;layer().appendChild(s);setTimeout(()=>s.remove(),600);setTimeout(()=>shake(6),180)}
function smoke(){snd('dr_roar_big',.8);snd('poof',.6);if(RM())return;const s=doc.createElement('nx-drs');layer().appendChild(s);setTimeout(()=>s.remove(),1500)}
/* every dragon sprite: attack = fire breath, jump = roar */
const _mount=NXSP.mount;
NXSP.mount=function(el,k){const P=_mount.apply(this,arguments);if(!P||!idOf(k))return P;const _play=P.play;let t=0;
 P.play=function(a,o){const r=_play.apply(this,arguments);clearTimeout(t);if(a==='attack')t=setTimeout(()=>{if(el.isConnected&&!el._drQuiet)breath(el)},300);else if(a==='jump')t=setTimeout(()=>{if(el.isConnected)roar(el)},200);return r};
 el.classList.remove('nxDr-ember','nxDr-rosie','nxDr-twin','nxDr-shadow');el.classList.add('nxDrg','nxDr-'+idOf(k));return P};
/* duel signature move (called from worldMove in nxduel.js) */
function move(w){const id=idOf(w);if(!id)return;const b=doc.querySelector('#nxD #ndBB')||doc.querySelector('#nxD #ndB');
 snd('dr_roar_big',.85);setTimeout(()=>{if(id==='ember')breath(b,{big:1});else if(id==='rosie')gust(b);else if(id==='twin')breath(b,{big:1});else smoke()},150)}
/* ---------- ENDLESS TOWER ---------- */
const towerAt=f=>f>=25&&f%25===0&&f%50!==0?IDS[Math.floor((f-25)/50)%4]:null;
const TOWER=f=>({gems:2+Math.min(3,Math.floor(f/100)),coins:CX(150+2*f)});
function towerWin(id,f){const r=TOWER(f);try{PRO.gold+=r.coins}catch(e){}try{gems(r.gems,'🐉 '+D[id].n+' · tower floor '+f)}catch(e){}save();
 try{window.NXLOOT&&NXLOOT.tame(id,{tag:'🗼 '+f,gems:r.gems,coins:r.coins,delay:2400})}catch(e){}return r}
/* ---------- FRONTIER: DRAGON'S LAIR ---------- */
const hash=s=>{let h=7;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h};
const today_=()=>{try{return today()}catch(e){return new Date().toDateString()}};
function mapInfo(){const W=window.__wm;if(!W||!W.M)return null;const M=W.M,wid=W.wid||g('WID')||'roman',k=M.ri?wid+'~'+M.ri:wid;
 const on=(wid==='roman'&&!M.ri)||hash('dr'+k)%2===0;if(!on)return null;
 const id=(wid==='roman'&&!M.ri)?'ember':IDS[hash('dg'+k)%4];
 const el=M.N.filter(n=>n.kind==='e').sort((a,b)=>b.d-a.d)[0]||M.N.find(n=>n.kind==='g');if(!el)return null;return{M,wid,k,id,anchor:el}}
function spot(I){const a=I.anchor,N=I.M.N,H=I.M.H;let best=null,bs=-1;
 for(let i=0;i<12;i++){const t=i/12*Math.PI*2,x=a.x+Math.cos(t)*64,y=a.y+Math.sin(t)*58;if(x<30||x>330||y<46||y>H-40)continue;
  const s=Math.min(...N.map(n=>Math.hypot((n.x-x)*.9,(n.y+14-y)*1.1)));if(s>bs){bs=s;best={x:Math.round(x),y:Math.round(y)}}}
 return best||{x:a.x>180?a.x-60:a.x+60,y:a.y}}
const frs=k=>{const p=PRO.drf||(PRO.drf={});return p[k]||(p[k]={w:0,d:''})};
function paint(){const box=doc.getElementById('wmBox'),svg=box&&box.querySelector('svg.wmsvg');if(!svg||svg.querySelector('.nxDrN'))return;let I;try{I=mapInfo()}catch(e){return}if(!I)return;
 const v=window.__wm.vis(),sa=v[I.anchor.id];if(!sa||sa==='s'||sa==='l')return;
 const p=spot(I),awake=sa==='c',s=frs(I.k),d=D[I.id],won=s.w>0,ns='http://www.w3.org/2000/svg',G=doc.createElementNS(ns,'g');
 G.setAttribute('class','nxDrN'+(awake?' awake':'')+(won?' won':''));G.setAttribute('data-nxdr',I.k);G.setAttribute('transform',`translate(${p.x},${p.y})`);G.style.setProperty('--dc',d.c);
 G.innerHTML=`<line class="nxDrE" x1="0" y1="0" x2="${I.anchor.x-p.x}" y2="${I.anchor.y-p.y}"/><circle class="b" r="27"/>${awake?`<image href="img/dragons/dragon${d.img}.png" x="-26" y="-22" width="52" height="40"/>`:'<text class="ic" y="8" style="font-size:22px">🕳️</text>'}`+
  `<text class="lb" y="42">${awake?d.n:'?'}</text><text class="lb s" y="53">${awake?"DRAGON'S LAIR":'SLEEPING'}</text>${won?`<text class="st" y="-31">${'⭐'.repeat(Math.min(3,s.w))}</text>`:''}${awake&&!won?'<text class="nw" x="19" y="-16">❗</text>':''}`;
 svg.insertBefore(G,svg.querySelector('.wmN'))}
function card(I){const old=doc.querySelector('nx-drc');if(old)old.remove();const d=D[I.id],s=frs(I.k),lt=(window.NXLOOT&&NXLOOT.state())||{d:[],dl:{}},own=(lt.d||[]).includes(I.id),lv=(lt.dl||{})[I.id]||1;
 const first=!s.w,paid=first||s.d!==today_(),r=FR(I,first),el=doc.createElement('nx-drc');el.style.setProperty('--dc',d.c);
 el.innerHTML=`<nx-drcx><button type="button" class="x" aria-label="Close">✕</button><nx-drck>🐉 DRAGON'S LAIR</nx-drck><nx-drcs></nx-drcs><nx-drcn>${d.n}</nx-drcn><nx-drcm>🔥 ${d.move[0]}</nx-drcm>
  <nx-drcp>${paid?`💎 <b>${r.gems}</b> · 💰 <b>${r.coins}</b>${first?` · 🐉 ${own?(lv<5?'★ UP':'★MAX'):'TAME'}`:''}`:'⭐ Glory fight · rewards back tomorrow'}</nx-drcp>
  <button type="button" class="go">⚔️ FIGHT</button><small>❤️ 1 bar · back if you win</small></nx-drcx>`;
 doc.body.appendChild(el);requestAnimationFrame(()=>el.classList.add('on'));
 const sp=el.querySelector('nx-drcs');try{el.querySelector('nx-drcs')._drQuiet=1;const P=NXSP.mount(sp,'dragon_'+I.id);setTimeout(()=>{if(P&&el.isConnected)P.play('jump',{then:()=>{}})},500)}catch(e){}
 el.addEventListener('click',e=>{if(e.target===el||e.target.closest('.x')){try{sfx('click')}catch(x){}el.remove();return}if(e.target.closest('.go')){el.remove();go(I)}})}
/* rewards: first win on a map pays most; one smaller paid win a day after that */
const FR=(I,first)=>{const ri=I.M.ri||0;return first?{gems:3+Math.min(3,ri),coins:CX(500+150*ri)}:{gems:0,coins:CX(200+60*ri)}};
function go(I){const hp=window.__hp;if(hp&&hp.left()<=0){hp.ask(()=>go(I));return}if(hp)hp.use();
 const d=D[I.id],ri=I.M.ri||0,lv=Math.min(4,d.lv+.3*ri),bhp=d.hp+20*ri;
 const ok=window.NXDUEL&&NXDUEL.rush({list:['dragon_'+I.id],label:"DRAGON'S LAIR",icon:'🐉',kick:'A DRAGON WAKES',sub:'🔥 '+d.move[0],lv,bhp,pow:{},onEnd:r=>done(I,r)});
 if(!ok){refund();try{toast('🐉 The dragon is asleep. Try again in a moment.')}catch(e){}}}
function refund(){try{const q=PRO.wm[window.__wm.wid];if(q&&q.hp&&q.hp.u>0){q.hp.u--;save()}}catch(e){}}
function done(I,r){const win=r&&r.kills>0,d=D[I.id];
 if(win){refund();const s=frs(I.k),first=!s.w,paid=first||s.d!==today_(),R=FR(I,first);s.w++;if(paid){s.d=today_();try{PRO.gold+=R.coins}catch(e){}if(R.gems)try{gems(R.gems,"🐉 Dragon's Lair · "+d.n)}catch(e){}}save();
  if(first)try{NXLOOT.tame(I.id,{tag:'🗺️ LAIR',gems:R.gems,coins:R.coins,delay:600})}catch(e){}
  else if(paid)try{toast(`🐉 <b>${d.n} beaten again!</b><br><small>+${R.coins} 💰</small>`)}catch(e){}
  else try{toast(`🐉 <b>${d.n} beaten!</b><br><small>Glory fight · rewards back tomorrow</small>`)}catch(e){}}
 else try{toast(`🐉 <b>${d.n} flies back to its cave</b><br><small>Rest and try again!</small>`)}catch(e){}
 try{window.__wm.wmUI()}catch(e){}setTimeout(paint,60)}
doc.addEventListener('click',e=>{const n=e.target.closest&&e.target.closest('#wmBox [data-nxdr]');if(!n)return;e.stopPropagation();e.preventDefault();try{sfx('click')}catch(x){}
 let I;try{I=mapInfo()}catch(x){}if(!I)return;const v=window.__wm.vis();if(v[I.anchor.id]!=='c'){try{toast(`🕳️ <b>Something sleeps here…</b><br><small>Win at ${I.anchor.name} to wake it</small>`)}catch(x){}return}card(I)},true);
{const st=()=>{const b=doc.getElementById('wmBox');if(!b)return setTimeout(st,800);new MutationObserver(()=>paint()).observe(b,{childList:true});paint()};if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',st);else st()}
window.NXDRAGON={D,IDS,towerAt,towerWin,move,breath,roar,gust,tail,smoke,paint,mapInfo,
 fight:id=>{const I=Object.assign({M:{ri:0},k:'test',anchor:{}},{id:id||'ember'});const d=D[I.id];return NXDUEL.rush({list:['dragon_'+I.id],label:"DRAGON'S LAIR",icon:'🐉',kick:'A DRAGON WAKES',sub:'🔥 '+d.move[0],lv:d.lv,bhp:d.hp,pow:{},onEnd:r=>{try{toast('🐉 test '+(r.kills?'WIN':'LOSS'))}catch(e){}}})},
 fx:k=>{const el=doc.querySelector('.nxDrg');({breath,roar,gust,tail,smoke})[k||'breath'](el)}};
})();
