/* MindStrike 2 Nexus — DRAGON FIGHTS.
   The 4 Lair dragons (Envato "cute happy dragon" set) become real bosses. Sheets: img/bosses/drt_<id>_<anim>.webp, key drg_<id> (2.0.32: new key drg_ so a phone never mixes the old cached dragon_ sheets with the new frame layout), built from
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
/* 2.0.31: sheets built from the user's own chibi dragon art by assets_review/dragons2sheets.html (key poses, pose-to-pose tweens) */
Object.assign(NXSP.META,{"drg_ember":{"fw":423,"fh":300,"a":{"idle":12,"run":10,"attack":16,"hurt":8,"die":12,"jump":10}},"drg_shadow":{"fw":487,"fh":300,"a":{"idle":12,"run":10,"attack":16,"hurt":8,"die":12,"jump":10}},"drg_twin":{"fw":487,"fh":300,"a":{"idle":12,"run":10,"attack":16,"hurt":8,"die":12,"jump":10}},"drg_rosie":{"fw":501,"fh":300,"a":{"idle":12,"run":10,"attack":16,"hurt":8,"die":12,"jump":10}},"drg_frost":{"fw":383,"fh":300,"a":{"idle":12,"run":10,"attack":16,"hurt":8,"die":12,"jump":10}}});
/* 2.0.35: the same pictures with the empty space cut off (files img/bosses/drt_*), a third of the memory */
{const C={"drg_ember":{"idle":[76,84,190,204],"run":[100,64,192,232],"attack":[86,98,294,194],"hurt":[40,90,226,202],"die":[92,142,188,158],"jump":[92,98,198,190]},"drg_shadow":{"idle":[92,84,224,204],"run":[114,44,248,252],"attack":[96,88,348,204],"hurt":[56,92,260,198],"die":[102,138,234,162],"jump":[98,88,232,200]},"drg_twin":{"idle":[88,84,218,204],"run":[108,54,236,242],"attack":[114,90,330,202],"hurt":[52,92,252,200],"die":[120,138,218,162],"jump":[110,90,214,198]},"drg_rosie":{"idle":[90,84,220,204],"run":[120,44,242,252],"attack":[108,84,350,208],"hurt":[52,92,256,200],"die":[134,118,240,182],"jump":[102,84,230,204]},"drg_frost":{"idle":[46,84,194,204],"run":[84,58,182,238],"attack":[64,100,272,192],"hurt":[10,92,228,200],"die":[78,142,186,158],"jump":[70,100,196,188]}};for(const k in C){NXSP.META[k].c=C[k];NXSP.META[k].p=k.replace('drg_','drt_')}}
/* mouth = where the fire starts, as a fraction of the dragon picture (facing right); the sheet adds 65 px each side, 86 px on top */
/* m = mouth(s) as a fraction of the sheet frame (from the roar pose, set by the builder); face = has a faces strip img/dragons/face_<id>.webp */
const D={
 ember:{n:'EMBER',el:'⚡🔥',img:1,c:'#ff8a2a',f:['#fffbe0','#ffb02e','#ff5a1a'],fx:['⚡','⚡'],m:[[.614,.44]],face:1,move:['THUNDER FIRE','your hint is scrambled'],al:'cyber',lv:1.4,hp:190,arena:['vamp1','vamp2','grave1'],tag:'Fire and lightning in one breath!'},
 rosie:{n:'ROSIE',el:'🔮',img:4,c:'#b46bff',f:['#fbf0ff','#d59aff','#8a3fff'],fx:['✨','🔮'],m:[[.599,.441]],face:1,fsrc:'frost',ff:'hue-rotate(28deg) saturate(1.15)',move:['ARCANE MIST','the range is hidden'],al:'astral',lv:2,hp:210,arena:['elven2','nspring','elven1'],tag:'Magic sparkles. Tricky spells.'},
 twin:{n:'JADE',el:'🍃',img:3,c:'#6be04a',f:['#f6ffb0','#9cff4a','#2f9f3a'],fx:['🍃','🌿'],m:[[.617,.456]],face:1,move:['POISON LEAF','you are poisoned 3 turns'],al:'elementa',lv:2.6,hp:230,arena:['forest4','forest3','forest1'],tag:'Leafy breath. Sneaky poison.'},
 shadow:{n:'SHADOW',el:'🔥',img:2,c:'#ff5a3a',f:['#ffe6d0','#ff7a3a','#b0201a'],fx:['🔥'],m:[[.626,.448]],face:1,move:['INFERNO','next strike ×2'],al:'samurai',lv:3.2,hp:250,arena:['grave1','vamp3','vamp4'],tag:'The hottest fire in the land.'},
 frost:{n:'FROST',el:'❄️',img:5,c:'#6fb8ff',f:['#ffffff','#bfe6ff','#4a8cff'],fx:['❄️'],m:[[.61,.441]],face:1,move:['ICE BREATH','a key is frozen'],al:'ice',lv:3.6,hp:270,arena:['winterhol1','winterhol2','nwinter'],tag:'Cold breath. Colder stare.'}};
const IDS=['ember','rosie','twin','shadow','frost'];
const idOf=k=>{const m=/^drg_(\w+)$/.exec(k||'');return m&&D[m[1]]?m[1]:null};
/* ---------- duel registration ---------- */
function reg(){if(!window.NXDUEL||!NXDUEL.reg)return;IDS.forEach(id=>{const d=D[id];NXDUEL.reg('drg_'+id,{name:d.n,ac:d.c,tag:d.tag,arena:d.arena,proj:'🔥',move:d.move,alias:d.al})})}
reg();
/* ---------- FX ---------- */
const layer=()=>{let l=doc.querySelector('nx-drl');if(!l){l=doc.createElement('nx-drl');doc.body.appendChild(l)}return l};
function spriteOf(el){if(!el)return null;return el.matches&&el.matches('nd-sprite')?el:el.querySelector&&el.querySelector('nd-sprite')}
function key(sp){const m=/^drg_(\w+)$/.exec((sp&&sp.dataset.k)||'');return m&&D[m[1]]?m[1]:null}
/* facing: dragons face the middle of the screen (boss on the right faces left) */
function info(el){const sp=spriteOf(el);if(!sp)return null;const r=sp.getBoundingClientRect();if(!r.width)return null;const id=key(sp)||'ember',M=NXSP.META['drg_'+id];
 const left=r.left+r.width/2>innerWidth/2,mouths=D[id].m.map(([fx,fy])=>({x:r.left+(left?1-fx:fx)*r.width,y:r.top+fy*r.height}));return{id,r,dir:left?-1:1,mouths}}
function target(dir){const t=doc.querySelector('#nxD.on #ndA nd-sprite, #nxD.on #ndA')||doc.querySelector('nx-twa nd-sprite, nx-twa');if(t){const r=t.getBoundingClientRect();if(r.width)return{x:r.left+r.width/2,y:r.top+r.height*.5}}return null}
function shake(n){const s=doc.querySelector('#nxD.on')||doc.querySelector('nx-tws')||doc.body;try{s.animate([{translate:'0 0'},{translate:`-${n}px ${n/2}px`},{translate:`${n}px -${n/2}px`},{translate:`-${n/2}px 0`},{translate:'0 0'}],{duration:340})}catch(e){}try{navigator.vibrate&&navigator.vibrate(40)}catch(e){}}
function breath(el,o){o=o||{};const I=info(el);if(!I)return;snd('dr_fire',.75);if(RM())return;const d=D[I.id],L=layer();
 I.mouths.forEach((m,mi)=>{const T=target(I.dir)||{x:m.x+I.dir*innerWidth*.5,y:m.y+20},dx=T.x-m.x,dy=T.y-m.y,len=Math.hypot(dx,dy),ang=Math.atan2(dy,dx);
  if(d.fx)for(let i=0;i<(o.big?6:3);i++){const q=doc.createElement('nx-drx');q.textContent=d.fx[i%d.fx.length];q.style.cssText=`left:${m.x}px;top:${m.y}px`;L.appendChild(q);const sp2=(Math.random()-.5)*.6,dd=len*(.6+Math.random()*.4);q.animate([{transform:'translate(-50%,-50%) scale(.4) rotate(0deg)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(ang+sp2)*dd}px),calc(-50% + ${Math.sin(ang+sp2)*dd}px)) scale(1.3) rotate(${(Math.random()-.5)*240}deg)`,opacity:0}],{duration:700,delay:120+i*70,easing:'ease-out',fill:'both'}).onfinish=()=>q.remove()}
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
 let busyTo=0,idleT=0;/* 2.0.31: the key-pose attack (crouch → lunge → roar) runs to the end; an idle asked for meanwhile waits */
 P.play=function(a,o){const now=performance.now();if(a==='idle'&&now<busyTo){clearTimeout(idleT);const args=arguments,me=this;idleT=setTimeout(()=>{busyTo=0;P.play.apply(me,args)},busyTo-now);return}
  clearTimeout(idleT);busyTo=a==='attack'?now+16/14*1000/((o&&o.rate)||1):0;const r=_play.apply(this,arguments);clearTimeout(t);if(a==='attack')t=setTimeout(()=>{if(el.isConnected&&!el._drQuiet)breath(el)},640/((o&&o.rate)||1));else if(a==='jump')t=setTimeout(()=>{if(el.isConnected)roar(el)},200);return r};
 el.classList.remove('nxDr-ember','nxDr-rosie','nxDr-twin','nxDr-shadow','nxDr-frost');el.classList.add('nxDrg','nxDr-'+idOf(k));
 /* 2.0.32: until the sheet has loaded (slow or offline phone) show the dragon's still Lair picture (in CORE, always cached) */
 {const id=idOf(k),im=new Image();let ok=0;im.onload=()=>{ok=1;el.classList.remove('nxDrStill')};im.src=NXSP.file(k,'idle');
  el.style.setProperty('--drStill',`url(img/dragons/dragon${D[id].img}.png)`);setTimeout(()=>{if(!ok&&el.isConnected)el.classList.add('nxDrStill')},250)}
 return P};
/* duel signature move (called from worldMove in nxduel.js) */
function move(w){const id=idOf(w);if(!id)return;const b=doc.querySelector('#nxD #ndBB')||doc.querySelector('#nxD #ndB');
 snd('dr_roar_big',.85);setTimeout(()=>{if(id==='rosie'){smoke();breath(b)}else breath(b,{big:1});if(id==='ember')zap()},150)}
/* EMBER's thunder: a lightning flash on Aris */
function zap(){const T=target(-1);if(RM()||!T)return;const z=doc.createElement('nx-drz');z.style.cssText=`left:${T.x}px;top:${T.y}px`;z.textContent='⚡';layer().appendChild(z);setTimeout(()=>z.remove(),700);try{(doc.querySelector('#nxD.on')||doc.body).animate([{filter:'none'},{filter:'brightness(1.8)'},{filter:'none'}],{duration:260})}catch(e){}}
/* ---------- ENDLESS TOWER ---------- */
const towerAt=f=>f>=25&&f%25===0&&f%50!==0?IDS[Math.floor((f-25)/50)%IDS.length]:null;
const TOWER=f=>({gems:2+Math.min(3,Math.floor(f/100)),coins:CX(150+2*f)});
function towerWin(id,f){const r=TOWER(f);try{PRO.gold+=r.coins}catch(e){}try{gems(r.gems,'🐉 '+D[id].n+' · tower floor '+f)}catch(e){}save();
 try{window.NXLOOT&&NXLOOT.tame(id,{tag:'🗼 '+f,gems:r.gems,coins:r.coins,delay:2400})}catch(e){}return r}
/* ---------- FRONTIER: DRAGON'S LAIR ---------- */
const hash=s=>{let h=7;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h};
const today_=()=>{try{return today()}catch(e){return new Date().toDateString()}};
function mapInfo(){const W=window.__wm;if(!W||!W.M)return null;const M=W.M,wid=W.wid||g('WID')||'roman',k=M.ri?wid+'~'+M.ri:wid;
 const on=(wid==='roman'&&!M.ri)||hash('dr'+k)%2===0;if(!on)return null;
 const id=(wid==='roman'&&!M.ri)?'ember':IDS[hash('dg'+k)%IDS.length];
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
 el.innerHTML=`<nx-drcx><button type="button" class="x" aria-label="Close">✕</button><nx-drck>🐉 DRAGON'S LAIR</nx-drck><nx-drcs></nx-drcs><nx-drcn>${d.n}</nx-drcn><nx-drcm>${d.el||'🔥'} ${d.move[0]}</nx-drcm>
  <nx-drcp>${paid?`💎 <b>${r.gems}</b> · 💰 <b>${r.coins}</b>${first?` · 🐉 ${own?(lv<5?'★ UP':'★MAX'):'TAME'}`:''}`:'⭐ Glory fight · rewards back tomorrow'}</nx-drcp>
  <button type="button" class="go">⚔️ FIGHT</button><small>❤️ 1 bar · back if you win</small></nx-drcx>`;
 doc.body.appendChild(el);requestAnimationFrame(()=>el.classList.add('on'));
 const sp=el.querySelector('nx-drcs');try{el.querySelector('nx-drcs')._drQuiet=1;const P=NXSP.mount(sp,'drg_'+I.id);setTimeout(()=>{if(P&&el.isConnected)P.play('jump',{then:()=>{}})},500)}catch(e){}
 el.addEventListener('click',e=>{if(e.target===el||e.target.closest('.x')){try{sfx('click')}catch(x){}el.remove();return}if(e.target.closest('.go')){el.remove();go(I)}})}
/* rewards: first win on a map pays most; one smaller paid win a day after that */
const FR=(I,first)=>{const ri=I.M.ri||0;return first?{gems:3+Math.min(3,ri),coins:CX(500+150*ri)}:{gems:0,coins:CX(200+60*ri)}};
/* 2.0.36: opt.dr = this lair as data, so js/nxsafe.js can bring the fight back after the phone restarted the page; began() = the fight really started */
function go(I,began){const hp=window.__hp;if(hp&&hp.left()<=0){hp.ask(()=>go(I,began));return}if(hp)hp.use();
 const d=D[I.id],ri=I.M.ri||0,lv=Math.min(4,d.lv+.3*ri),bhp=d.hp+20*ri;
 const ok=window.NXDUEL&&NXDUEL.rush({list:['drg_'+I.id],label:"DRAGON'S LAIR",icon:'🐉',kick:'A DRAGON WAKES',sub:(d.el||'🔥')+' '+d.move[0],lv,bhp,pow:{},dr:{id:I.id,k:I.k,ri,wid:(window.__wm||{}).wid},onEnd:r=>done(I,r)});
 if(ok&&began)began();
 if(!ok){refund();try{toast('🐉 The dragon is asleep. Try again in a moment.')}catch(e){}}}
function refund(wid){try{const q=PRO.wm[wid||window.__wm.wid];if(q&&q.hp&&q.hp.u>0){q.hp.u--;save()}}catch(e){}}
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
/* ---------- FACES (2.0.31): the user's 8 expressions per dragon (img/dragons/face_<id>.webp: 0 calm, 1 roar, 2 laugh, 3 grin,
   4 surprised, 5 eyes shut, 6 confused, 7 angry). In a duel they are the boss HUD portrait and change with what the dragon does;
   on a laugh or a big hit a face also pops up beside the dragon. ROSIE has no faces: the duel's own portrait stays. */
const FIMG={};const fimg=id=>{const src=D[id]&&D[id].fsrc||id;if(!FIMG[src]){const i=new Image();i.src='img/dragons/face_'+src+'.webp';FIMG[src]=i}return FIMG[src]};
const duelId=()=>{try{const D=window.NXDUEL&&NXDUEL._state();return D&&!D.preview?idOf(D.w):null}catch(e){return null}};
function face(n,id){id=id||duelId();if(!id||!D[id].face)return;const im=fimg(id),pf=doc.getElementById('ndPfB');if(!pf)return;
 const go=()=>{let cv=pf.querySelector('canvas');if(!cv){cv=doc.createElement('canvas');pf.innerHTML='';pf.appendChild(cv)}cv.width=cv.height=128;const x=cv.getContext('2d');x.clearRect(0,0,128,128);x.save();x.translate(128,0);x.scale(-1,1);if(D[id].ff)x.filter=D[id].ff;x.drawImage(im,n*128,0,128,128,0,0,128,128);x.restore();pf.dataset.drf=n};
 if(im.complete&&im.naturalWidth)go();else im.addEventListener('load',go,{once:true})}
let fT=0;function react(n,ms,pop){const id=duelId();if(!id||!D[id].face)return;face(n,id);clearTimeout(fT);fT=setTimeout(()=>face(0,id),ms||1100);
 if(pop&&!RM()){const I=info(doc.querySelector('#nxD #ndBB'));if(!I)return;const m=I.mouths[0],e=doc.createElement('nx-drfc');
  e.style.cssText=`left:${m.x+I.dir*-30}px;top:${m.y-50}px;background-image:url(img/dragons/face_${id}.webp);background-position:${-n*64}px 0`;layer().appendChild(e);setTimeout(()=>e.remove(),1300)}}
/* portrait: calm face once the duel has drawn its own */
{const _m=NXSP.mount;NXSP.mount=function(el,k){const P=_m.apply(this,arguments);try{const id=idOf(k);if(P&&id&&el&&el.id==='ndBB'&&D[id].face){fimg(id);[300,900,1600].forEach(t=>setTimeout(()=>face(0,id),t));
  const _p=P.play;P.play=function(a,o){const r=_p.apply(this,arguments);if(a==='attack'){face(7,id);setTimeout(()=>face(1,id),640)}else if(a==='hurt')react(4,900);else if(a==='jump')react(1,900);else if(a==='die'){clearTimeout(fT);face(5,id)}else if(a==='idle'&&!(o&&o.keep))setTimeout(()=>{if(doc.getElementById('ndPfB')&&!fT)face(0,id)},900);return r}}}catch(e){}return P}}
/* laugh and taunts: the dragon grins when Aris misses */
if(window.NXSFX){['play','voice'].forEach(f=>{const o=NXSFX[f];NXSFX[f]=function(k){try{if(k==='boss_laugh'&&duelId())react(Math.random()<.5?2:3,1300)}catch(e){}return o.apply(this,arguments)}})}
window.NXDRAGON={refund,again:(r,began)=>go({id:r.id,k:r.k,M:{ri:r.ri||0}},began),face,react,D,IDS,towerAt,towerWin,move,breath,roar,gust,tail,smoke,paint,mapInfo,
 fight:id=>{const I=Object.assign({M:{ri:0},k:'test',anchor:{}},{id:id||'ember'});const d=D[I.id];return NXDUEL.rush({list:['drg_'+I.id],label:"DRAGON'S LAIR",icon:'🐉',kick:'A DRAGON WAKES',sub:'🔥 '+d.move[0],lv:d.lv,bhp:d.hp,pow:{},onEnd:r=>{try{toast('🐉 test '+(r.kills?'WIN':'LOSS'))}catch(e){}}})},
 fx:k=>{const el=doc.querySelector('.nxDrg');({breath,roar,gust,tail,smoke})[k||'breath'](el)}};
})();
