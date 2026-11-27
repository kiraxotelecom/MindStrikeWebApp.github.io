
/* v142: JUNGLE QUEST · THE WILD BOARD. Free world, unlocked by earning 50 map stars (total across all world maps).
   Skipped in every other world; the motion parts also skip when the player prefers reduced motion. */

/* ---------- UNLOCK: 50 map stars in total across every world map (JGL_NEED). Checked at start and after every battle (ppCheck). ---------- */
var JGL_NEED=50;
function jglStars(){try{return Object.values(PRO.wm||{}).reduce((t,m)=>t+Object.values((m&&m.s)||{}).reduce((x,y)=>x+(+y||0),0),0)}catch(e){return 0}}
function jglCheck(){try{PRO.own=PRO.own||{};if(PRO.own['wd:elementa'])return false;let ok=false;
 try{ok=jglStars()>=JGL_NEED}catch(e){}
 if(!ok)return false;
 PRO.own['wd:elementa']=1;qEv('buy');LS.set('ms_pro',PRO);
 setTimeout(()=>{try{tone(196,.5,'triangle',.2);setTimeout(()=>tone(262,.6,'triangle',.2),160);setTimeout(()=>tone(392,.9,'triangle',.2),340);
  toast('⚛️ <b>ELEMENTA UNLOCKED!</b><br><small>The crystal lab is open. Equip it free in the Armory → Worlds.</small>');burst(['⚛️','🧪','✨','🔬'],26)}catch(e){}},900);
 return true}catch(e){return false}}

/* v1.9.45: STRICT WORLDS. One-time re-check (PRO.wq): every owned world must still pass its own rule or it is removed, with no refund and no matter how it was gained. Rank worlds need their rank plus the stamps they ask for (stamps from the world itself do not count towards it); Elementa needs the map stars; coin-bought worlds stay. A removed world also unequips its skins and, if you were wearing it, switches you back to Roman. Bump PRO.wq to run it again. */
function strictWorlds(){try{if((PRO.wq||0)>=1)return;PRO.own=PRO.own||{};const lost=[],stEx=w=>WALL().filter(x=>x!==w&&stampHas(x)).length;
 Object.keys(WORLDS).forEach(w=>{if(w==='roman'||!PRO.own['wd:'+w])return;const W=WORLDS[w];let ok=true;if(W.lock)ok=jglStars()>=JGL_NEED;else if(W.gem)ok=rk()>=W.rk&&stEx(w)>=(W.st||0);if(!ok){lost.push(W.n);delete PRO.own['wd:'+w];if(PRO.own['ks:'+w]){delete PRO.own['ks:'+w];if(PRO.ks===w)PRO.ks=''}}});
 let sw=0;if(PRO.wd&&!ownW(PRO.wd)){PRO.wd='';sw=1}
 try{if(PRO.ps&&SKW['ps:'+PRO.ps]&&!ownW(SKW['ps:'+PRO.ps]))PRO.ps=''}catch(e){}
 delete PRO.pv;PRO.wq=1;if(lost.length)PRO.wnQ=lost;LS.set('ms_pro',PRO);if(sw){location.reload();return}
 if(lost.length)setTimeout(()=>{try{toast('🛂 <b>Worlds re-checked</b><br><small>Removed: '+lost.join(', ')+'. Earn the rank and stamps to unlock them again.</small>')}catch(e){}},1800)}catch(e){}}
strictWorlds();
setTimeout(jglCheck,2200);

/* ---------- ENTER THE ARENA: vines creep across, the board tile drops, a die tumbles, then everything parts in a leaf storm ---------- */
WG.jungle=next=>wRun('jungle',next,{
 html:'<div class="j-bg"></div><svg class="j-vn" viewBox="0 0 100 100" preserveAspectRatio="none"><path pathLength="1" d="M0 100 C10 70 -6 60 8 40 S4 14 14 0"/><path pathLength="1" d="M100 100 C90 72 106 58 92 38 S98 12 86 0"/><path pathLength="1" d="M30 0 C26 22 40 30 34 50 S42 78 36 100"/><path pathLength="1" d="M70 0 C74 20 60 34 66 52 S58 80 64 100"/><path pathLength="1" d="M0 0 C22 14 30 8 50 22 S80 18 100 4"/><path pathLength="1" d="M0 100 C20 88 36 96 52 84 S82 90 100 80"/></svg><div class="j-tile"><small>THE JUNGLE</small><b class="j-die">⚀</b><span>ROLL THE DICE</span></div><div class="j-lv"></div><div class="j-fl"></div>',
 t1:900,t2:1700,t3:3000,
 cover:(q,qa,an,g)=>{sfx('whoosh');an(q('.j-bg'),[{opacity:0},{opacity:1}],{duration:420,easing:'ease-out'});
  qa('.j-vn path').forEach((p,i)=>an(p,[{strokeDashoffset:1},{strokeDashoffset:0}],{duration:820,delay:i*70,easing:'cubic-bezier(.3,.7,.2,1)'}));
  an(q('.j-tile'),[{transform:'translate(-50%,-190%) rotate(-14deg) scale(.7)',opacity:0},{transform:'translate(-50%,-50%) rotate(0deg) scale(1)',opacity:1,offset:.7},{transform:'translate(-50%,-54%) rotate(0deg) scale(1.04)',opacity:1,offset:.85},{transform:'translate(-50%,-50%) rotate(0deg) scale(1)',opacity:1}],{duration:760,delay:360,easing:'cubic-bezier(.3,1.2,.4,1)'});
  [0,200,400].forEach(d=>setTimeout(()=>tone(78-d/20,.22,'sine',.28),d+120));setTimeout(()=>tone(60,.5,'sine',.3),980);
  const die=q('.j-die'),F=['⚀','⚁','⚂','⚃','⚄','⚅'];let n=0;const iv=setInterval(()=>{die.textContent=F[n%5];n++;tone(520+n*26,.04,'square',.04);if(n>=9){clearInterval(iv);die.textContent='⚅'}},95);
  an(die,[{transform:'rotate(0deg) scale(.6)'},{transform:'rotate(560deg) scale(1.25)',offset:.8},{transform:'rotate(720deg) scale(1)'}],{duration:980,delay:520,easing:'cubic-bezier(.2,.8,.3,1)'})},
 mid:(q)=>{tone(110,.5,'sawtooth',.12);vib([30,20,60]);const s=q('.j-tile span');if(s)s.textContent='SIX! THE GAME BEGINS'},
 open:(q,qa,an,g)=>{sfx('powerup');tone(659,.4,'triangle',.08);
  an(q('.j-fl'),[{opacity:0},{opacity:.8,offset:.25},{opacity:0}],{duration:900});
  an(q('.j-tile'),[{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:'translate(-50%,-50%) scale(2.4)',opacity:0}],{duration:620,easing:'ease-in'});
  qa('.j-vn path').forEach((p,i)=>an(p,[{strokeDashoffset:0},{strokeDashoffset:-1}],{duration:700,delay:i*50,easing:'ease-in'}));
  an(q('.j-bg'),[{opacity:1},{opacity:0}],{duration:760,delay:260});
  for(let i=0;i<34;i++){const l=document.createElement('i');l.className='j-lf';l.textContent=['🍃','🌿','🍃','🍂'][i%4];const x=wR(-5,105),y=wR(40,110);l.style.cssText=`left:${x}%;top:${y}%;font-size:${16+wR(0,22)}px`;g.appendChild(l);
   an(l,[{transform:'translate(0,0) rotate(0deg) scale(.4)',opacity:0},{opacity:1,offset:.2},{transform:`translate(${wR(-160,160)}px,${-wR(260,720)}px) rotate(${wR(-540,540)}deg) scale(1)`,opacity:0}],{duration:1000+wR(0,900),delay:wR(0,420),easing:'cubic-bezier(.2,.7,.3,1)'})}}});

// ELEMENTA: a periodic table of glowing crystal tiles flips in from the centre, an atom spins up, then the table flips away outward in a burst of crystal sparks
WG.elementa=next=>{const SY='H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd'.split(' '),C=6,R=10;
 const tiles=SY.slice(0,C*R).map((x,i)=>`<i class="e-t"><small>${i+1}</small><b>${x}</b></i>`).join('');
 const ring=a=>`<ellipse cx="50" cy="50" rx="44" ry="16" transform="rotate(${a} 50 50)"/>`;
 wRun('elementa',next,{html:`<div class="e-bg"></div><div class="e-g">${tiles}</div><div class="e-at"><svg viewBox="0 0 100 100"><g class="e-rg">${ring(0)}${ring(60)}${ring(120)}<circle class="e-el" cx="94" cy="50" r="3.4"/><circle class="e-el" cx="28" cy="35.6" r="3.4" transform="rotate(0)"/><circle class="e-el" cx="28" cy="64.4" r="3.4"/></g><circle class="e-nu" cx="50" cy="50" r="8"/></svg><div class="e-tx">FUSING THE ELEMENTS</div></div><div class="e-fl"></div>`,
 t1:1000,t2:1700,t3:3000,
 cover:(q,qa,an,g)=>{sfx('whoosh');const ts=qa('.e-t'),dist=i=>Math.hypot((i%C)-(C-1)/2,Math.floor(i/C)-(R-1)/2);
  an(q('.e-bg'),[{opacity:0},{opacity:1}],{duration:300,fill:'both'});
  ts.forEach((t,i)=>an(t,[{transform:'perspective(320px) rotateY(90deg) scale(.5)',opacity:0},{transform:'perspective(320px) rotateY(0deg) scale(1)',opacity:1}],{duration:340,delay:dist(i)*95,easing:'cubic-bezier(.3,1.3,.4,1)',fill:'both'}));
  ts.forEach((t,i)=>{if(i%7===0)setTimeout(()=>tone(520+(i%5)*130,.07,'sine',.05),dist(i)*95+120)});
  an(q('.e-at'),[{opacity:0,transform:'translate(-50%,-50%) scale(.3)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)'}],{duration:520,delay:520,easing:'cubic-bezier(.2,1.4,.4,1)',fill:'both'});
  an(q('.e-rg'),[{transform:'rotate(0deg)'},{transform:'rotate(540deg)'}],{duration:1600,easing:'ease-in-out',fill:'both'});
  an(q('.e-nu'),[{transform:'scale(1)'},{transform:'scale(1.5)'},{transform:'scale(1)'},{transform:'scale(1.7)'}],{duration:1100,delay:500,fill:'both'})},
 mid:(q,qa,an)=>{tone(98,.5,'sine',.26);tone(880,.3,'triangle',.07);shake();vib([30,20,60]);const x=q('.e-tx');if(x)x.textContent='ELEMENTA ONLINE';an(q('.e-fl'),[{opacity:0},{opacity:.85},{opacity:0}],{duration:520})},
 open:(q,qa,an,g)=>{sfx('powerup');tone(1320,.25,'triangle',.07);const ts=qa('.e-t'),dist=i=>Math.hypot((i%C)-(C-1)/2,Math.floor(i/C)-(R-1)/2);
  an(q('.e-at'),[{opacity:1,transform:'translate(-50%,-50%) scale(1)'},{opacity:0,transform:'translate(-50%,-50%) scale(2.6)'}],{duration:520,easing:'ease-in',fill:'both'});
  ts.forEach((t,i)=>an(t,[{transform:'perspective(320px) rotateY(0deg) scale(1)',opacity:1},{transform:`perspective(320px) rotateY(${i%2?-90:90}deg) scale(.5)`,opacity:0}],{duration:420,delay:dist(i)*70,easing:'ease-in',fill:'both'}));
  an(q('.e-bg'),[{opacity:1},{opacity:0}],{duration:520,delay:420,fill:'both'});
  for(let i=0;i<32;i++){const e=document.createElement('i'),z=wR(8,20);e.className='e-sp';e.textContent='◆';e.style.cssText=`left:${wR(10,90)}%;top:${wR(30,80)}%;font-size:${z}px`;g.appendChild(e);
   an(e,[{transform:'translate(0,0) rotate(0deg) scale(.4)',opacity:0},{opacity:1,offset:.2},{transform:`translate(${wR(-120,120)}px,${-wR(240,640)}px) rotate(${wR(-360,360)}deg) scale(1)`,opacity:0}],{duration:wR(900,1700),delay:wR(0,420),easing:'cubic-bezier(.2,.7,.3,1)'})}}})};

/* ---------- THE LIVING JUNGLE (sky layer): rope-physics vines, falling leaves, fireflies, quicksand timer, jaguar lurker ---------- */
(()=>{try{
const H=document.documentElement;if(!H.classList.contains('wd-jungle'))return;
const q=s=>document.querySelector(s),app=q('#app'),sky=q('#jglSky'),cv=q('#jglCv'),sandEl=q('#jglSand'),scv=q('#jglSandCv'),lurk=q('#jglLurk');
if(!app||!sky||!cv||!sandEl||!scv)return;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,rnd=(a,b)=>a+Math.random()*(b-a);
const busy=()=>{const g=q('#s-game'),m=q('#s-mg');return !!((g&&g.classList.contains('on'))||(m&&m.classList.contains('on')))};
let W=0,Hh=0,D=1,T=0,tension=0,tTarget=.04,sandLv=.05;
const ptr={x:0,y:0,vx:0,vy:0,t:0};
/* sprites */
function leafSpr(w,h,c1,c2,rib){const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const g=c.getContext('2d');g.scale(2,2);
 const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,c1);gr.addColorStop(1,c2);g.fillStyle=gr;g.beginPath();g.moveTo(0,h/2);g.quadraticCurveTo(w*.35,-h*.15,w,h/2);g.quadraticCurveTo(w*.35,h*1.15,0,h/2);g.fill();
 g.strokeStyle=rib;g.lineWidth=.8;g.beginPath();g.moveTo(1,h/2);g.lineTo(w*.92,h/2);g.stroke();return c}
const LS_=[leafSpr(36,17,'#0b3a22','#1f7a46','#0a2a18'),leafSpr(34,16,'#14552e','#35a05a','#0d3a20'),leafSpr(32,15,'#2a7a3a','#7ed06a','#1a5a2c'),leafSpr(30,14,'#8a6a1c','#d6a838','#5a4410')];
function glowSpr(c){const s=document.createElement('canvas');s.width=s.height=48;const g=s.getContext('2d'),r=g.createRadialGradient(24,24,0,24,24,24);r.addColorStop(0,'#fff');r.addColorStop(.16,c);r.addColorStop(.45,c.replace('1)','.28)'));r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,48,48);return s}
const FF=[glowSpr('rgba(214,255,120,1)'),glowSpr('rgba(255,150,70,1)')];
/* vines (verlet rope) */
let vines=[],leaves=[],flies=[],wind=0,gust=0,monkeyV=null,kickT=rnd(5,9);
function build(){vines=[];const n=W<460?6:W<800?8:11;
 for(let i=0;i<n;i++){const x=(i+.5)/n*W+rnd(-16,16),len=rnd(.16,.42)*Hh*(i%3===1?1.15:1),N=12,seg=len/N,p=[];
  for(let k=0;k<=N;k++)p.push({x:x,y:-6+k*seg,px:x,py:-6+k*seg});
  vines.push({x,len,N,seg,p,ph:rnd(0,6.28),th:rnd(3.6,6.2),leafy:[...Array(N+1)].map(()=>({s:Math.random()<.7?(Math.random()*3|0):3,side:Math.random()<.5?-1:1,sz:rnd(.8,1.25)}))})}
 /* the monkey hangs on the longest middle vine */
 monkeyV=vines.reduce((a,v,i)=>(i>0&&i<vines.length-1&&v.len>a.len)?v:a,vines[1]);
 leaves=calm?[]:[...Array(W<500?14:22)].map(()=>({x:rnd(0,W),y:rnd(-Hh,Hh),vx:0,vy:rnd(14,34),r:rnd(0,6.28),vr:rnd(-1.2,1.2),s:rnd(.7,1.3),spr:Math.random()*4|0,ph:rnd(0,6.28)}));
 flies=calm?[]:[...Array(W<500?16:26)].map(()=>({x:rnd(0,W),y:rnd(Hh*.25,Hh),a:rnd(0,6.28),sp:rnd(10,26),ph:rnd(0,6.28),sz:rnd(.5,1)}))}
function size(){D=Math.min(1.5,devicePixelRatio||1);W=app.clientWidth||innerWidth;Hh=app.clientHeight||innerHeight;
 cv.width=Math.round(W*D);cv.height=Math.round(Hh*D);cv.style.width=W+'px';cv.style.height=Hh+'px';
 const sh=Math.round(Hh*.5);scv.width=Math.round(W*D);scv.height=Math.round(sh*D);scv.style.width=W+'px';scv.style.height=sh+'px';sandEl.style.height=sh+'px';build()}
size();addEventListener('resize',()=>{clearTimeout(size.t);size.t=setTimeout(size,200)});
/* pointer: tap or swipe through the vines and they swing */
const rc=()=>app.getBoundingClientRect();
function pm(e){const r=rc(),x=e.clientX-r.left,y=e.clientY-r.top,n=performance.now(),dt=Math.max(8,n-ptr.t);ptr.vx=(x-ptr.x)/dt*1000;ptr.vy=(y-ptr.y)/dt*1000;ptr.x=x;ptr.y=y;ptr.t=n}
addEventListener('pointermove',pm,{passive:true});addEventListener('pointerdown',pm,{passive:true});
/* ---- vine physics ---- */
function stepVine(v,dt,t){const p=v.p,n=p.length,g=1500*dt*dt,pw=(Math.sin(t*.55+v.ph)*34+Math.sin(t*1.45+v.ph*2.1)*16+gust*190)*(1+tension*2.4);
 const live=performance.now()-ptr.t<90;
 for(let i=1;i<n;i++){const a=p[i],vx=(a.x-a.px)*.991,vy=(a.y-a.py)*.991;a.px=a.x;a.py=a.y;a.x+=vx+pw*dt*dt*(.35+i/n)*14;a.y+=vy+g;
  if(live){const dx=a.x-ptr.x,dy=a.y-ptr.y,d2=dx*dx+dy*dy;if(d2<4900){const f=(1-Math.sqrt(d2)/70)*.55;a.x+=ptr.vx*dt*f;a.y+=ptr.vy*dt*f*.5}}}
 if(v===monkeyV){kickT-=dt;if(kickT<0){kickT=rnd(5,10);p[n-1].x+=(Math.random()<.5?-1:1)*rnd(40,80)}}
 for(let it=0;it<7;it++){p[0].x=v.x;p[0].y=-6;for(let i=0;i<n-1;i++){const a=p[i],b=p[i+1],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1e-4,df=(d-v.seg)/d;if(i===0){b.x-=dx*df;b.y-=dy*df}else{a.x+=dx*df*.5;a.y+=dy*df*.5;b.x-=dx*df*.5;b.y-=dy*df*.5}}}}
function drawVine(g,v,k){const p=v.p,n=p.length;
 g.lineCap='round';g.lineJoin='round';
 for(let pass=0;pass<2;pass++){g.strokeStyle=pass?'#2f8f4e':'#082b18';g.lineWidth=(pass?v.th*.34:v.th)*k;g.beginPath();g.moveTo(p[0].x*k,p[0].y*k);
  for(let i=1;i<n-1;i++){g.quadraticCurveTo(p[i].x*k,p[i].y*k,(p[i].x+p[i+1].x)/2*k,(p[i].y+p[i+1].y)/2*k)}g.lineTo(p[n-1].x*k,p[n-1].y*k);g.stroke()}
 for(let i=2;i<n;i++){const a=p[i-1],b=p[i],l=v.leafy[i],ang=Math.atan2(b.y-a.y,b.x-a.x)+l.side*1.15;
  g.save();g.translate(b.x*k,b.y*k);g.rotate(ang);const sc=(.55+i/n*.7)*l.sz*k*.5;g.scale(sc,sc);g.drawImage(LS_[l.s],0,-8.5,36,17);g.restore()}}
function drawMonkey(g,v,k){const p=v.p,e=p[p.length-1],a=p[p.length-2],ang=Math.atan2(e.y-a.y,e.x-a.x)-Math.PI/2;
 g.save();g.translate(e.x*k,e.y*k);g.rotate(ang*.8);g.font=`${Math.round(34*k)}px serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('🐒',0,12*k);g.restore()}
/* ---- leaves + fireflies ---- */
function stepLeaf(l,dt,t,pw){l.vy=Math.min(70,l.vy+32*dt);l.vx+=((pw*.55)-l.vx)*dt*1.4;l.x+=l.vx*dt+Math.sin(t*1.9+l.ph)*22*dt;l.y+=l.vy*dt;l.r+=(l.vr+Math.sin(t*2.6+l.ph)*1.4)*dt;
 if(l.y>Hh+24||l.x<-40||l.x>W+40){l.x=rnd(0,W);l.y=-20;l.vy=rnd(10,30);l.vx=0}}
function drawLeaf(g,l,t,k){g.save();g.translate(l.x*k,l.y*k);g.rotate(l.r);g.scale(l.s*k*.55,l.s*k*.55*Math.cos(t*2.6+l.ph));g.globalAlpha=.9;g.drawImage(LS_[l.spr],-18,-8.5,36,17);g.restore()}
function stepFly(f,dt){f.a+=rnd(-1,1)*dt*3.4;f.x+=Math.cos(f.a)*f.sp*dt;f.y+=Math.sin(f.a)*f.sp*dt*.7-3*dt;if(f.x<-20)f.x=W+20;if(f.x>W+20)f.x=-20;if(f.y<Hh*.12)f.y=Hh*.98;if(f.y>Hh+20)f.y=Hh*.3}
/* ---- quicksand ---- */
const bub=[],rings=[],bumps=[];let bAcc=0;
function drawSand(g,dt,t){const w=scv.width,h=scv.height,k=D;g.clearRect(0,0,w,h);
 const lv=Math.min(1,sandLv/.5),top=h*(1-lv),hot=Math.max(0,tension-.7)/.3;
 bAcc+=dt*(2.5+tension*18);while(bAcc>1){bAcc--;if(bub.length<34)bub.push({x:rnd(0,W),y:h/k-rnd(0,h/k*.3),r:rnd(2.5,7)+tension*3,vy:rnd(12,30),ph:rnd(0,6.28)})}
 const R=(a,b,c)=>Math.round(a+(b-a)*c);
 const y0=x=>{let y=top+Math.sin(x/(34*k)+t*1.3)*3.2*k+Math.sin(x/(13*k)-t*2.1)*1.4*k+Math.sin(x/(70*k)+t*.6)*4*k*(.4+tension);
  for(const b of bumps){const dx=(x-b.x*k)/(b.w*k);y-=b.a*k*Math.exp(-dx*dx)*Math.max(0,1-(t-b.t)/.55)*Math.sin((t-b.t)*14)*.5+b.a*k*Math.exp(-dx*dx)*Math.max(0,1-(t-b.t)/.5)*.5}return y};
 const gr=g.createLinearGradient(0,top,0,h);gr.addColorStop(0,`rgba(${R(228,236,hot)},${R(186,140,hot)},${R(104,80,hot)},.5)`);gr.addColorStop(.35,`rgba(${R(176,190,hot)},${R(124,84,hot)},${R(54,40,hot)},.66)`);gr.addColorStop(1,'rgba(70,42,16,.84)');
 g.fillStyle=gr;g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=6*k)g.lineTo(x,y0(x));g.lineTo(w,h);g.closePath();g.fill();
 /* sinking sparkles of grit */
 g.fillStyle='rgba(255,236,170,.28)';for(let i=0;i<12;i++){const x=(i*91+30)%W,y=top/k+((t*14+i*53)%Math.max(30,(h-top)/k));g.fillRect(x*k,y*k,1.6*k,1.6*k)}
 g.lineWidth=2*k;g.strokeStyle=hot>0?`rgba(255,${R(236,170,hot)},${R(170,110,hot)},.8)`:'rgba(255,236,170,.72)';g.beginPath();for(let x=0;x<=w;x+=6*k){const y=y0(x);x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
 for(let i=bub.length-1;i>=0;i--){const b=bub[i];b.y-=b.vy*dt*(1+tension);b.x+=Math.sin(t*3+b.ph)*10*dt;const sy=y0(b.x*k)/k;
  if(b.y<=sy+b.r*.4){rings.push({x:b.x,y:sy,t:t,r:b.r});bumps.push({x:b.x,w:b.r*3.5,a:b.r*1.6,t:t});if(Math.random()<.5)tone(130+Math.random()*60,.05,'sine',.012);bub.splice(i,1);continue}
  g.strokeStyle='rgba(255,236,176,.5)';g.fillStyle='rgba(255,246,210,.14)';g.lineWidth=1.2*k;g.beginPath();g.arc(b.x*k,b.y*k,b.r*k,0,7);g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.arc((b.x-b.r*.3)*k,(b.y-b.r*.3)*k,b.r*.22*k,0,7);g.fill()}
 for(let i=rings.length-1;i>=0;i--){const r=rings[i],a=(t-r.t)/.55;if(a>=1){rings.splice(i,1);continue}g.strokeStyle=`rgba(255,240,190,${.7*(1-a)})`;g.lineWidth=1.5*k;g.beginPath();g.ellipse(r.x*k,r.y*k,(r.r+a*16)*k,(r.r*.4+a*6)*k,0,0,7);g.stroke()}
 for(let i=bumps.length-1;i>=0;i--)if(t-bumps[i].t>.6)bumps.splice(i,1)}
/* ---- driver: sand level follows the round clock (exactly like the Atlantis tide) ---- */
function tick(){let f=null;try{if(typeof S!=='undefined'&&S.timer&&typeof G!=='undefined'&&G&&!G.done){const lim=limit();if(lim>0)f=Math.max(0,Math.min(1,G.tLeft/lim))}}catch(_){}
 if(f==null){tTarget=.03;app.style.setProperty('--tf',1);return}
 tTarget=1-f;app.style.setProperty('--tf',f.toFixed(3));sandEl.classList.toggle('surge',f<=.2||G.tLeft<=5)}
if(typeof window.clockUI==='function'){const o=window.clockUI;window.clockUI=function(){const r=o.apply(this,arguments);try{tick()}catch(_){}return r}}
setInterval(()=>{const g=q('#s-game');if(g&&g.classList.contains('on'))tick();else tTarget=.03},500);
/* the jaguar: wakes as the sand climbs */
setInterval(()=>{try{const on=typeof G!=='undefined'&&G&&!G.done&&G.mode==='AI'&&q('#s-game').classList.contains('on');if(lurk){lurk.classList.toggle('vs',!!on);lurk.classList.toggle('wake',tension>.4);lurk.classList.toggle('rage',tension>.78)}}catch(e){}},400);
if(calm){/* reduced motion: a calm static sand level only */
 const g=scv.getContext('2d');const draw=()=>{drawSand(g,0,0)};draw();setInterval(()=>{tension=tTarget;sandLv=.05+tension*.4;draw()},700);return}
/* ---- main loop ---- */
const gx=cv.getContext('2d'),sx=scv.getContext('2d');let last=performance.now(),acc=0;
function frame(now){requestAnimationFrame(frame);if(document.hidden){last=now;return}
 let dt=Math.min(.04,(now-last)/1000);last=now;if(busy()){acc+=dt;if(acc<1/40)return;dt=acc;acc=0}T+=dt;
 tension+=(tTarget-tension)*Math.min(1,dt*(tTarget<tension?5:2.2));
 const lvT=.05+tension*.4;sandLv+=(lvT-sandLv)*Math.min(1,dt*(lvT<sandLv?4:2));
 gust*=Math.pow(.35,dt);if(Math.random()<dt*.18)gust=rnd(.5,1.2);
 const pw=(Math.sin(T*.55)*34+gust*190)*(1+tension*2.4);
 gx.clearRect(0,0,cv.width,cv.height);
 for(const v of vines)stepVine(v,dt,T);
 for(const l of leaves)stepLeaf(l,dt,T,pw);
 for(const f of flies)stepFly(f,dt);
 const k=D;
 /* back leaves first, then vines, then the monkey, then fireflies on top */
 for(const v of vines)drawVine(gx,v,k);
 if(monkeyV)drawMonkey(gx,monkeyV,k);
 for(const l of leaves)drawLeaf(gx,l,T,k);
 const hotF=tension>.6?1:0;gx.globalCompositeOperation='lighter';
 for(const f of flies){const a=.25+.75*Math.pow(Math.sin(T*2.4+f.ph)*.5+.5,2);gx.globalAlpha=a*.85;const s=(14+f.sz*14)*k;gx.drawImage(FF[hotF],f.x*k-s/2,f.y*k-s/2,s,s)}
 gx.globalAlpha=1;gx.globalCompositeOperation='source-over';
 drawSand(sx,dt,T)}
requestAnimationFrame(frame);
/* expose the vines so a victory can shake them */
window.jglShake=(p)=>{gust=Math.max(gust,p||1.4)};
}catch(e){console.warn('jungle sky',e)}})();

/* ---------- PHYSICS BURST: dice, fruit and leaves tumble, bounce and settle on the floor ---------- */
window.jungleBurst=function(ch,n){try{
 let c=document.getElementById('jglFx');if(!c){c=document.createElement('canvas');c.id='jglFx';document.body.appendChild(c)}
 const D=Math.min(1.5,devicePixelRatio||1),W=innerWidth,Hh=innerHeight;if(c.width!==Math.round(W*D)||c.height!==Math.round(Hh*D)){c.width=Math.round(W*D);c.height=Math.round(Hh*D);c.style.width=W+'px';c.style.height=Hh+'px'}
 const B=c._b=c._b||[];const rnd=(a,b)=>a+Math.random()*(b-a);const cnt=Math.min(40,Math.max(10,n|0));
 for(let i=0;i<cnt;i++){const r=i%5,a=-Math.PI/2+rnd(-.9,.9),sp=rnd(380,920);
  B.push({k:r===0?'die':r===1||r===2?'leaf':'emo',e:ch[i%ch.length],x:W/2+rnd(-30,30),y:Hh*.5,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:rnd(0,6),vr:rnd(-9,9),s:r===0?rnd(26,36):rnd(20,30),v:1+(Math.random()*6|0),life:rnd(2.2,3.4),t:0,rest:0})}
 if(B.length>90)B.splice(0,B.length-90);
 if(!c._run){c._run=1;let last=performance.now();const g=c.getContext('2d');
  const pips={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
  const loop=now=>{const dt=Math.min(.035,(now-last)/1000);last=now;g.clearRect(0,0,c.width,c.height);const k=D,fl=innerHeight-24;
   for(let i=B.length-1;i>=0;i--){const b=B[i];b.t+=dt;if(b.t>b.life){B.splice(i,1);continue}
    const leaf=b.k==='leaf';b.vy+=(leaf?420:1500)*dt;if(leaf){b.vx*=Math.pow(.2,dt);b.vy*=Math.pow(.35,dt);b.vx+=Math.sin(b.t*5+i)*160*dt}
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.r+=b.vr*dt;
    if(b.y>fl-b.s/2){b.y=fl-b.s/2;if(Math.abs(b.vy)>90){b.vy*=-.52;b.vx*=.78;b.vr*=.7;if(b.k==='die'&&Math.random()<.5)b.v=1+(Math.random()*6|0)}else{b.vy=0;b.vx*=Math.pow(.02,dt);b.vr*=Math.pow(.02,dt)}}
    if(b.x<b.s/2){b.x=b.s/2;b.vx*=-.6}if(b.x>innerWidth-b.s/2){b.x=innerWidth-b.s/2;b.vx*=-.6}
    g.save();g.globalAlpha=Math.min(1,(b.life-b.t)*1.6);g.translate(b.x*k,b.y*k);g.rotate(b.r);
    if(b.k==='die'){const s=b.s*k;g.fillStyle='#f6efd8';g.strokeStyle='#8a6a2a';g.lineWidth=2*k;g.beginPath();g.roundRect(-s/2,-s/2,s,s,s*.2);g.fill();g.stroke();g.fillStyle='#2a1a0a';for(const[px,py]of pips[b.v]){g.beginPath();g.arc(px*s*.24,py*s*.24,s*.08,0,7);g.fill()}}
    else{g.font=`${Math.round(b.s*k)}px serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(leaf?'🍃':b.e,0,0)}
    g.restore()}
   if(B.length)requestAnimationFrame(loop);else{c._run=0;g.clearRect(0,0,c.width,c.height)}};
  requestAnimationFrame(loop)}
 try{window.jglShake&&window.jglShake(1.6)}catch(e){}
}catch(e){}};
/* drum thump ring + leaf puff on every button tap */
(()=>{if(!document.documentElement.classList.contains('wd-jungle')||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 addEventListener('pointerdown',e=>{try{const b=e.target.closest&&e.target.closest('.bm-btn,.tiles button,.bm-opt,#play,.kp button');if(!b)return;const f=document.getElementById('fx');if(!f)return;const r=document.createElement('i');r.className='j-ring';r.style.left=e.clientX+'px';r.style.top=e.clientY+'px';document.body.appendChild(r);r.animate([{transform:'translate(-50%,-50%) scale(.2)',opacity:.9},{transform:'translate(-50%,-50%) scale(1.9)',opacity:0}],{duration:520,easing:'ease-out'}).onfinish=()=>r.remove();
  for(let i=0;i<4;i++){const l=document.createElement('i');l.className='j-puff';l.textContent='🍃';l.style.left=e.clientX+'px';l.style.top=e.clientY+'px';document.body.appendChild(l);const a=Math.random()*6.28,d=20+Math.random()*34;l.animate([{transform:'translate(-50%,-50%) scale(.4) rotate(0)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*d}px),calc(-50% + ${Math.sin(a)*d-18}px)) scale(1) rotate(${Math.random()*360}deg)`,opacity:0}],{duration:600+Math.random()*300,easing:'ease-out'}).onfinish=()=>l.remove()}}catch(_){}},{passive:true,capture:true})})();

/* ---------- MINI GAME 1 · VINE SWING (pendulum + projectile physics) ---------- */
function vsInit(){X.r=0;X.lives=3;X.cl=0;X.st=0;X.stat='Landings: 0';
 $('#mgBoard').innerHTML='<canvas id="vsC" style="width:min(86vw,330px);aspect-ratio:330/380;height:auto;touch-action:manipulation;border-radius:18px;border:1px solid #6fd07a66;box-shadow:0 0 22px #2fa35a55"></canvas><button id="vsGo" class="bm-btn" style="width:min(86vw,330px);margin-top:10px;padding:16px;font-size:1.15rem;letter-spacing:.25em;justify-content:center;text-align:center">🐒 LET GO</button>';
 const c=$('#vsC'),d=Math.min(2,devicePixelRatio||1);c.width=330*d;c.height=380*d;X.cv=c;X.d=d;
 const hit=e=>{e.preventDefault();vsTap()};$('#vsGo').onclick=vsTap;c.addEventListener('pointerdown',hit);
 X.trail=[];X.t0=performance.now();vsRound();vsLoop(X)}
function vsRound(){const x=X;x.r++;x.L=Math.max(112,158-x.r*1.6);x.amp=Math.min(1.05,.78+x.r*.014);x.g=520;x.th=(Math.random()<.5?-1:1)*x.amp;x.om=0;
 x.side=x.r<4?1:(Math.random()<.5?1:-1);x.pw=Math.max(56,112-x.r*3.2);x.py=200+Math.random()*50;
 x.px=x.side>0?230+Math.random()*(70-(x.pw-56)*.5):100-x.pw-Math.random()*(70-(x.pw-56)*.5);if(x.px<8)x.px=8;if(x.px+x.pw>322)x.px=322-x.pw;
 x.mv=x.r>=9?Math.min(34,(x.r-8)*4):0;x.mph=Math.random()*6;x.state='swing';x.hold=0;x.trail=[];x.ax=165;x.ay=16;x.t0=performance.now();mgUpd();mgSet(`🌴 Round ${x.r} · let go so the monkey lands on the golden tile`)}
function vsPlat(x,T){return x.px+(x.mv?Math.sin(T*1.4+x.mph)*x.mv:0)}
function vsLoop(x){if(X!==x||x.done)return;const now=performance.now(),dt=Math.min(.04,(now-x.t0)/1000);x.t0=now;const T=now/1000;
 if(x.state==='swing'){const n=4,h=dt/n;for(let i=0;i<n;i++){x.om+=-(x.g/x.L)*Math.sin(x.th)*h;x.th+=x.om*h}x.mx=x.ax+x.L*Math.sin(x.th);x.my=x.ay+x.L*Math.cos(x.th);x.mr=x.th}
 else if(x.state==='fly'){x.vy+=x.g*dt;x.mx+=x.vx*dt;const oy=x.my;x.my+=x.vy*dt;x.mr+=x.vr*dt;x.trail.push([x.mx,x.my]);if(x.trail.length>40)x.trail.shift();
  const px=vsPlat(x,T);if(x.vy>0&&oy+14<=x.py&&x.my+14>=x.py&&x.mx>=px-8&&x.mx<=px+x.pw+8)vsLand(px);
  else if(x.my>352)vsMiss('Splash! Into the river');else if(x.mx<-30||x.mx>360)vsMiss('Off the edge')}
 vsDraw(x,T);requestAnimationFrame(()=>vsLoop(x))}
function vsDraw(x,T){const c=x.cv,g=c.getContext('2d'),k=x.d,W=c.width,H=c.height;g.setTransform(k,0,0,k,0,0);
 const bg=g.createLinearGradient(0,0,0,380);bg.addColorStop(0,'#0a3a24');bg.addColorStop(.6,'#0b5a32');bg.addColorStop(1,'#04221a');g.fillStyle=bg;g.fillRect(0,0,330,380);
 g.globalAlpha=.16;g.fillStyle='#fff4b0';for(let i=0;i<4;i++){g.beginPath();g.moveTo(60+i*70,0);g.lineTo(100+i*70,0);g.lineTo(40+i*70+30,380);g.lineTo(i*70-10,380);g.fill()}g.globalAlpha=1;
 for(let i=0;i<10;i++){const fx=(i*61+20+Math.sin(T*.8+i)*8)%330,fy=60+((i*47+T*12)%240);g.fillStyle='rgba(210,255,130,.6)';g.beginPath();g.arc(fx,fy,1.6,0,7);g.fill()}
 /* river */
 const wy=352;g.fillStyle='rgba(30,140,150,.85)';g.beginPath();g.moveTo(0,380);for(let xx=0;xx<=330;xx+=6)g.lineTo(xx,wy+Math.sin(xx/18+T*2.4)*2.5+Math.sin(xx/7-T*3)*1);g.lineTo(330,380);g.fill();
 g.strokeStyle='rgba(210,255,255,.7)';g.lineWidth=1.6;g.beginPath();for(let xx=0;xx<=330;xx+=6){const yy=wy+Math.sin(xx/18+T*2.4)*2.5+Math.sin(xx/7-T*3)*1;xx?g.lineTo(xx,yy):g.moveTo(xx,yy)}g.stroke();
 /* cliffs */
 const cliff=(xx,w,yy)=>{g.fillStyle='#3a2a18';g.fillRect(xx,yy,w,380-yy);g.fillStyle='#5a4226';g.fillRect(xx,yy+10,w,6);g.fillStyle='#2a8a3a';g.beginPath();g.roundRect(xx-4,yy-6,w+8,12,6);g.fill();g.fillStyle='#46c25a';g.fillRect(xx,yy-6,w,4)};
 cliff(-4,40,262);cliff(294,40,262);
 /* target tile */
 const px=vsPlat(x,T),near=x.state==='swing'?0:1;
 g.shadowColor='#ffd45a';g.shadowBlur=14;g.fillStyle='#d8a838';g.beginPath();g.roundRect(px,x.py,x.pw,14,6);g.fill();g.shadowBlur=0;g.fillStyle='#f6dc7a';g.fillRect(px+4,x.py,x.pw-8,4);
 g.fillStyle='#6a4a18';g.fillRect(px+x.pw*.5-3,x.py+14,6,380-x.py);
 g.fillStyle='#8a5a10';g.font='700 10px system-ui';g.textAlign='center';g.fillText('🎲',px+x.pw/2,x.py+11);
 const by=x.py-30+Math.sin(T*4)*3;g.fillStyle='#ffd45a';g.beginPath();g.moveTo(px+x.pw/2-7,by);g.lineTo(px+x.pw/2+7,by);g.lineTo(px+x.pw/2,by+9);g.fill();
 /* anchor + rope */
 g.strokeStyle='#14522c';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(x.ax,-4);g.lineTo(x.ax,x.ay);g.stroke();g.fillStyle='#8a5a22';g.beginPath();g.arc(x.ax,x.ay,6,0,7);g.fill();
 if(x.state==='swing'){g.strokeStyle='#0c3a1e';g.lineWidth=5;g.beginPath();g.moveTo(x.ax,x.ay);g.lineTo(x.mx,x.my);g.stroke();g.strokeStyle='#3da35a';g.lineWidth=1.8;g.beginPath();g.moveTo(x.ax,x.ay);g.lineTo(x.mx,x.my);g.stroke()}
 for(let i=0;i<x.trail.length;i++){g.fillStyle=`rgba(255,235,150,${i/x.trail.length*.5})`;g.beginPath();g.arc(x.trail[i][0],x.trail[i][1],2+i*.05,0,7);g.fill()}
 if(x.mx!=null){g.save();g.translate(x.mx,x.my);g.rotate(x.state==='fly'?x.mr:x.mr*.7);g.font='30px serif';g.textAlign='center';g.textBaseline='middle';g.fillText('🐒',0,x.state==='swing'?12:0);g.restore()}}
function vsTap(){const x=X;if(!x||x.done||x.hold||x.k!=='tm_jungle'||x.state!=='swing')return;
 const v=x.L*x.om;x.vx=v*Math.cos(x.th);x.vy=-v*Math.sin(x.th);x.state='fly';x.mr=x.th;x.vr=x.vx>0?5:-5;sfx('whoosh');tone(520,.12,'triangle',.08)}
function vsLand(px){const x=X;if(!x||x.hold)return;x.hold=1;x.state='land';const off=Math.abs(x.mx-(px+x.pw/2)),pf=off<=x.pw*.2;x.st++;x.cl++;
 const pts=(10+Math.min(x.r,20)*2+Math.min(x.st,10)*3)*(pf?2:1);x.score+=pts;x.stat='Landings: '+x.cl;x.my=x.py-14;x.mx=Math.max(px+6,Math.min(px+x.pw-6,x.mx));sfx('ding');ft((pf?'🌟 PERFECT +':'+')+pts);burst(pf?['🎲','🍃','🍌','✨']:['🍃','🎲'],pf?16:8);mgUpd();
 if(x.r>=25){x.score+=100;return mgOver('🏆 King of the Vines! +100')}setTimeout(()=>{if(X===x){x.t0=performance.now();vsRound()}},800)}
function vsMiss(msg){const x=X;if(!x||x.done||x.hold)return;x.hold=1;x.state='gone';x.st=0;x.lives--;sfx('buzz');shake();mgUpd();if(x.lives<=0)return mgFail(msg+'! The jungle wins.');mgSet('💔 '+msg);setTimeout(()=>{if(X===x){x.t0=performance.now();vsRound()}},900)}

/* ---------- MINI GAME 2 · STAMPEDE COUNT (count the target animal as the herd thunders past) ---------- */
function spInit(){X.r=0;X.lives=3;X.cl=0;X.stat='Herds counted: 0';
 $('#mgBoard').innerHTML='<canvas id="spC" style="width:min(86vw,330px);aspect-ratio:330/300;height:auto;border-radius:18px;border:1px solid #d6a83866;box-shadow:0 0 22px #b8832a55"></canvas><div id="spA" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;width:min(86vw,330px);margin-top:10px"></div>';
 const c=$('#spC'),d=Math.min(2,devicePixelRatio||1);c.width=330*d;c.height=300*d;X.cv=c;X.d=d;spRound()}
function spRound(){const x=X;if(!x||x.done)return;x.r++;x.hold=0;x.ph='run';$('#spA').innerHTML='';
 const A=['🦏','🐘','🦒','🦓','🐗'],tgt=A[Math.random()*A.length|0],cnt=Math.min(14,2+Math.floor(x.r*.8)+(Math.random()*2|0)),oth=Math.min(20,5+x.r+(Math.random()*3|0)),all=[];
 for(let i=0;i<cnt;i++)all.push(tgt);for(let i=0;i<oth;i++){let a;do{a=A[Math.random()*A.length|0]}while(a===tgt);all.push(a)}
 for(let i=all.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[all[i],all[j]]=[all[j],all[i]]}
 const dur=Math.max(3.4,6.2-x.r*.12),sp=330+60;x.tgt=tgt;x.ans=cnt;x.T0=performance.now();x.dur=dur;x.dust=[];
 x.an=all.map((e,i)=>({e,lane:Math.random()*3|0,t:i/all.length*dur*.78,sp:rnd2(150,230)+x.r*5,ph:Math.random()*6,s:rnd2(30,40)}));
 mgUpd();mgSet(`🌴 Count every ${tgt} that thunders past!`);x.t0=performance.now();spLoop(x)}
const rnd2=(a,b)=>a+Math.random()*(b-a);
function spLoop(x){if(X!==x||x.done)return;const now=performance.now(),T=(now-x.T0)/1000;spDraw(x,T,now/1000);
 if(x.ph==='run'&&T>x.dur+1.2)spAsk(x);else requestAnimationFrame(()=>spLoop(x))}
function spDraw(x,T,TT){const c=x.cv,g=c.getContext('2d'),k=x.d;g.setTransform(k,0,0,k,0,0);
 const bg=g.createLinearGradient(0,0,0,300);bg.addColorStop(0,'#e8a850');bg.addColorStop(.45,'#c47a30');bg.addColorStop(1,'#6a3a14');g.fillStyle=bg;g.fillRect(0,0,330,300);
 g.fillStyle='#ffe9a0';g.beginPath();g.arc(250,60,34,0,7);g.fill();g.fillStyle='rgba(60,30,10,.7)';g.beginPath();g.moveTo(0,110);for(let i=0;i<=330;i+=30)g.lineTo(i,100+((i/30|0)%2)*14);g.lineTo(330,130);g.lineTo(0,130);g.fill();
 g.fillStyle='rgba(60,32,12,.8)';g.fillRect(0,128,330,172);const L=[160,210,260];
 g.fillStyle='#fff';g.font='700 12px system-ui';g.textAlign='left';g.fillText('COUNT',10,20);g.font='26px serif';g.fillText(x.tgt,64,26);
 const ord=x.an.slice().sort((a,b)=>a.lane-b.lane);
 for(const a of ord){const t=T-a.t;if(t<0)continue;const px=-40+t*a.sp,py=L[a.lane]+Math.sin(t*9+a.ph)*4;if(px>380)continue;
  g.save();g.translate(px,py);g.font=`${a.s}px serif`;g.textAlign='center';g.textBaseline='middle';g.scale(-1,1);g.fillText(a.e,0,0);g.restore();
  if(Math.random()<.5&&x.dust.length<90)x.dust.push({x:px-14,y:py+14,vx:-rnd2(10,50),vy:-rnd2(5,30),l:1})}
 for(let i=x.dust.length-1;i>=0;i--){const d=x.dust[i];d.l-=.025;if(d.l<=0){x.dust.splice(i,1);continue}d.x+=d.vx*.016;d.y+=d.vy*.016;g.fillStyle=`rgba(255,224,160,${d.l*.45})`;g.beginPath();g.arc(d.x,d.y,3+(1-d.l)*8,0,7);g.fill()}
 if(T<.9){g.fillStyle=`rgba(0,0,0,${.5*(1-T/.9)})`;g.fillRect(0,0,330,300);g.fillStyle='#fff';g.font='800 28px system-ui';g.textAlign='center';g.fillText('GET READY',165,160)}}
function spAsk(x){x.ph='ask';const ans=x.ans,set=new Set([ans]);while(set.size<4){const v=ans+(Math.random()*7|0)-3;if(v>=0)set.add(v)}
 const opts=[...set].sort(()=>Math.random()-.5);mgSet(`How many ${x.tgt} ran past?`);
 const A=$('#spA');A.innerHTML=opts.map(v=>`<button class="bm-btn" data-v="${v}" style="padding:14px 0;font-size:1.2rem;justify-content:center">${v}</button>`).join('');
 A.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(!X||X!==x||x.hold)return;x.hold=1;const v=+b.dataset.v;
  if(v===x.ans){b.style.background='#2fa35a';x.cl++;const pts=12+x.r*3+Math.min(x.cl,8)*2;x.score+=pts;x.stat='Herds counted: '+x.cl;sfx('ding');ft('+'+pts);burst(['🦏','🍃','🎲'],10);mgUpd();
   if(x.r>=15){x.score+=100;return mgOver('🏆 Master Tracker! +100')}setTimeout(()=>{if(X===x)spRound()},900)}
  else{b.style.background='#a8322a';x.lives--;sfx('buzz');shake();mgUpd();A.querySelectorAll('button').forEach(o=>{if(+o.dataset.v===x.ans)o.style.background='#2fa35a'});
   if(x.lives<=0)return mgFail(`It was ${x.ans}! The herd got away.`);mgSet(`💔 It was ${x.ans}`);setTimeout(()=>{if(X===x)spRound()},1300)}})}

