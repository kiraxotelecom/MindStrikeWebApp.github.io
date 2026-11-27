
/* v121: TUG OF WAR rebuilt. Play vs the computer (Easy/Medium/Hard) or a friend on one device, set names on a setup card (no more trip to Clash). Both chase the same secret (1-100) and take turns; closer guesses pull the rope harder, freezing guesses slip. v121 fixes: heat is measured against the CURRENT range (it used to be absolute, so late guesses were all "blazing" luck); a range that collapses to one number is no longer a free bullseye for the next player (the player who cornered it gets a pull and a new secret starts); a slip that dragged the flag over the line used to award the win to the player who slipped (now decided by which side the flag crossed); the rope gets heavier near your own edge and lighter when you are behind; each player has one 💥 SURGE (double the next pull or slip); optional 25s turn timer. Tune: tiers in play(), AI noise in aiGo(), TIME. State: S.tg = {m:'ai'|'2p', l:level, t:timer}. */
(function(){
const W=360,N=16,TIME=40,TGCAP=5,cv=$('#tgCv'),x=cv.getContext('2d'),inp=$('#tgNum'),COL=['#f0c565','#ff6b5e'],ICO=['🛡️','⚔️'],E=q=>String(q).replace(/&/g,'&amp;').replace(/</g,'&lt;');
let T,P,fx=W/2,fv=0,raf=0,wins=[0,0],lastLoser=-1,CF=Object.assign({m:'ai',l:'Easy',t:0},S.tg||{});if(!S.tgE){S.tgE=1;CF.l='Easy';CF.t=0;S.tg=CF;try{save()}catch(e){}}
const ai=()=>CF.m==='ai',nm=i=>i?(ai()?'KIRAXO':(S.n2||'PLAYER 2')):(S.n1||'PLAYER 1'),onScr=()=>$('#s-tug').classList.contains('on'),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),aiTurn=()=>ai()&&T&&T.turn===1;
function ropeInit(){P=[];for(let i=0;i<N;i++){const px=36+(W-72)*i/(N-1);P.push({x:px,y:118,ox:px,oy:118})}}
/* v191: secret range depends on the level: vs computer Easy 1-25, Medium 1-50, Hard 1-100; 2 players 1-100. Online is 1-50 (TGR_ON). */
const RNG=()=>ai()?({Easy:25,Medium:50,Hard:100}[CF.l]||100):100;
function round(){const h=RNG();T.sec=rndS(1,h);T.lo=1;T.hi=h}
function newGame(){ICO[1]=ai()?'👹':'⚔️';T={id:Date.now(),pos:0,turn:lastLoser>=0?lastLoser:(Math.random()<.5?0:1),over:0,sg:[1,1],arm:0,tEnd:Date.now()+TIME*1e3};round();ropeInit();fx=W/2;fv=0;inp.value='';$('#tgEnd').classList.remove('on');ui('Pull the rope! The closer your guess, the harder you pull.');try{ARIS.tugStart()}catch(e){}tgArisTurn();if(aiTurn())aiGo()}
const tgTier=(d,f)=>!d?'bull':f<=.12?'blazing':f<=.28?'hot':f<=.5?'warm':f<=.75?'cold':'freezing';
function tgArisTurn(){try{if(!window.ARIS||T.over)return;const t=T.turn;ARIS.tugTurn({human:!aiTurn(),key:T.tEnd,n:nm(t),neutral:!ai(),sg:T.sg[t],armed:()=>!!T.arm,pr:(t?1:-1)*T.pos,span:T.hi-T.lo,btn:'#tgSurge'})}catch(e){}}
function ui(msg){const t=T.turn,h=aiTurn(),sg=T.sg[t];
 $('#tgTop').innerHTML=`<b style="color:${COL[t]}">${ICO[t]} ${E(nm(t))}</b>${h?' is thinking…':', your pull!'}<br><small>🏆 ${E(nm(0))} ${wins[0]} – ${wins[1]} ${E(nm(1))}</small>`;
 $('#tgInfo').innerHTML=`🔢 Secret is between <b>${T.lo}</b> and <b>${T.hi}</b><br><small>${msg||''}</small>`;
 const sb=$('#tgSurge');sb.textContent=T.arm?'💥 SURGE ARMED · tap to cancel':'💥 SURGE ×'+sg+' · double your next pull';sb.classList.toggle('on',!!T.arm);sb.disabled=h||!sg||!!T.over;
 $('#tgKp').classList.toggle('tgoff',h);$('#s-tug .plate').classList.toggle('tgoff',h);$('#tgTm').style.display=CF.t&&!h?'':'none'}
function settle(who){const w=T.pos<=-1?0:T.pos>=1?1:-1;if(w<0)return false;T.over=1;wins[w]++;lastLoser=1-w;setTimeout(()=>end(w),1100);return true}
function ripple(e){const amp=Math.abs(e)*30*(RM?0:1);P.forEach((p,i)=>{p.oy+=amp*Math.sin(i/(N-1)*Math.PI)})}
function play(v){if(T.over)return;const who=T.turn,dir=who?1:-1,span=Math.max(1,T.hi-T.lo),d=Math.abs(v-T.sec),f=d/span;let pull,txt;
 if(!d){pull=.5;txt='🎯 BULLSEYE!'}else if(f<=.12){pull=.22;txt='🔥 Blazing'}else if(f<=.28){pull=.14;txt='♨️ Hot'}else if(f<=.5){pull=.08;txt='🌡️ Warm'}else if(f<=.75){pull=.04;txt='❄️ Cold'}else{pull=0;txt='🧊 Freezing, no pull'}
 const pr=dir*T.pos;let e=(pull>0?pull*(1-.15*pr):pull)*(who===0||!ai()?1.7:({Easy:.8,Medium:1.1,Hard:1.5}[CF.l]||1.4)),sg='';if(T.arm){e*=2;T.sg[who]--;T.arm=0;sg=' 💥×2'}
 T.pos=cl(T.pos+dir*e,-1,1);ripple(e);
 let hint;if(!d){hint=`The secret was <b>${T.sec}</b>. A new secret appears!`;round()}else{const s0=T.sec;if(v<T.sec)T.lo=v+1;else T.hi=v-1;hint=v<s0?'⬆️ Higher':'⬇️ Lower';
  if(T.lo===T.hi){T.pos=cl(T.pos+dir*.15,-1,1);ripple(.15);hint=`🔒 Only <b>${T.lo}</b> was left: ${E(nm(who))} cornered it, +15% pull. New secret!`;round()}}
 e>0?(d===0?sfx('powerup'):sfx('click')):sfx('buzz');if(d===0)burst(['🪢','✨'],18);
 if(settle(who)){ui(`${txt}${sg} The flag crosses the line!`);return}
 T.turn=1-who;T.tEnd=Date.now()+TIME*1e3;ui(`${E(nm(who))}: <b>${v}</b> → ${txt}${sg} (${e>0?'+':''}${Math.round(e*100)}%) ${hint}`);try{ARIS.tugMove({tier:tgTier(d,f),neutral:!ai(),mine:who===0,n:nm(who),d:T.pos,surge:!!sg})}catch(e){}tgArisTurn();if(aiTurn())aiGo()}
function fire(){if(!T||T.over||aiTurn())return;const v=parseInt(inp.value,10);inp.value='';if(!v||v<T.lo||v>T.hi){tone(150,.2,'square');toast(`Pick a number from ${T.lo} to ${T.hi}`);return}play(v)}
function slow(){if(T.over)return;const who=T.turn,dir=who?1:-1;T.arm=0;sfx('buzz');inp.value='';
 if(settle(who)){ui('⏱️ Too slow! The flag crosses the line!');return}T.turn=1-who;T.tEnd=Date.now()+TIME*1e3;ui(`⏱️ ${E(nm(who))} was too slow, the turn passes.`);try{ARIS.tugMove({tier:'slow',neutral:!ai(),mine:who===0,n:nm(who),d:T.pos})}catch(e){}tgArisTurn();if(aiTurn())aiGo()}
function aiGo(){const id=T.id;setTimeout(()=>{if(!T||T.id!==id||T.over||!onScr()||T.turn!==1)return;const L=CF.l,span=T.hi-T.lo,nz=L==='Easy'?.7:L==='Medium'?.3:.1;
 const v=(L==='Easy'&&Math.random()<.35)?T.lo+Math.floor(Math.random()*(T.hi-T.lo+1)):cl(Math.round((T.lo+T.hi)/2+(Math.random()*2-1)*nz*span),T.lo,T.hi);
 if(T.sg[1]>0&&L!=='Easy'&&span<=(L==='Hard'?14:8)&&(L==='Hard'?T.pos<.2:Math.random()<.3))T.arm=1;play(v)},800+Math.random()*700)}
function tgPay(w){if(!ai())return'';const q=PRO.tgs=PRO.tgs||{d:'',n:0,w:0,h:0},t=today(),L=CF.l;if(q.d!==t){q.d=t;q.n=0}if(w===0)q.w=(q.w||0)+1;
 let h='';if(q.n>=TGCAP){h=`<br><small>🎁 Daily Tug rewards done (${TGCAP}/${TGCAP}). Wins still count on your profile!</small>`}
 else{q.n++;const c=w===0?cx({Easy:10,Medium:25,Hard:50}[L]):(L==='Easy'?0:cx(5)),xp=w===0?{Easy:2,Medium:5,Hard:10}[L]:1;PRO.gold+=c;try{PRO.xp+=xpg(xp)}catch(e){}
  h=`<br>🎁 <b>+${c} 💰</b> · +${xp} XP <small>(${L}${w===0?' win':' · well fought'} · ${q.n}/${TGCAP} today)</small>`;
  if(w===0&&L==='Hard'&&!q.h){q.h=1;gems(2,'First Hard Tug win');h+='<br>💎 <b>+2 💎</b> · first win on HARD!'}}
 LS.set('ms_pro',PRO);try{profUI()}catch(e){}return h}
function end(w){const rw=tgPay(w);try{ARIS.tugEnd({neutral:!ai(),win:w===0,w:nm(w),l:nm(1-w)})}catch(e){}sfx('fanfare');burst(['🏆','✨','🎉'],34);$('#tgEndT').innerHTML=`${ICO[w]} <b style="color:${COL[w]}">${E(nm(w))}</b> WINS!<br><small>🏆 ${E(nm(0))} ${wins[0]} – ${wins[1]} ${E(nm(1))}${lastLoser>=0?'<br>'+E(nm(lastLoser))+' starts the rematch':''}</small>${rw}`;$('#tgEnd').classList.add('on')}
function step(){const ON=window.NXTUG_ON,EDGE=ON?96:36;fv+=(W/2+T.pos*W*(ON?.19:.34)-fx)*.08;fv*=.86;fx+=fv;const lean=(fx-W/2)*.22,hl=EDGE+lean,hr=W-EDGE+lean,y0=118,m=N>>1,rest=(hr-hl)/(N-1)*1.04;
 P.forEach((p,i)=>{if(i&&i<N-1){const vx=(p.x-p.ox)*.985,vy=(p.y-p.oy)*.985;p.ox=p.x;p.oy=p.y;p.x+=vx;p.y+=vy+.32}});
 for(let k=0;k<8;k++){P[0].x=hl;P[0].y=y0;P[N-1].x=hr;P[N-1].y=y0;P[m].x=fx;
  for(let i=0;i<N-1;i++){const a=P[i],b=P[i+1],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,f=(d-rest)/d*.5;if(i){a.x+=dx*f;a.y+=dy*f}if(i+1<N-1){b.x-=dx*f;b.y-=dy*f}}}}
function draw(){const y0=118;x.clearRect(0,0,W,190);if(!window.NXTUG_ON){x.fillStyle='#f0c56526';x.fillRect(0,0,50,190);x.fillStyle='#ff6b5e26';x.fillRect(W-50,0,50,190)}
 x.setLineDash([4,5]);x.strokeStyle='#ffffff55';x.lineWidth=1.5;x.beginPath();x.moveTo(W/2,20);x.lineTo(W/2,176);x.stroke();
 x.fillStyle='#0008';x.beginPath();x.ellipse(W/2,y0+44,34,7,0,0,7);x.fill();
 x.setLineDash([]);x.lineCap='round';x.lineJoin='round';const path=()=>{x.beginPath();x.moveTo(P[0].x,P[0].y);for(let i=1;i<N-1;i++){const a=P[i],b=P[i+1];x.quadraticCurveTo(a.x,a.y,(a.x+b.x)/2,(a.y+b.y)/2)}x.lineTo(P[N-1].x,P[N-1].y)};
 path();x.strokeStyle='#5a3d1a';x.lineWidth=7;x.stroke();path();x.strokeStyle='#d1a766';x.lineWidth=4.5;x.stroke();path();x.strokeStyle='#8a6128';x.lineWidth=4.5;x.setLineDash([2,6]);x.stroke();x.setLineDash([]);
 const m=P[N>>1];x.fillStyle='#ff3b30';x.beginPath();x.moveTo(m.x-1,m.y+3);x.lineTo(m.x+16,m.y+12);x.lineTo(m.x-1,m.y+22);x.closePath();x.fill();x.strokeStyle='#fff';x.lineWidth=1.5;x.stroke();
 x.font='34px serif';x.textAlign='center';if(!window.NXTUG_ON)[0,1].forEach(i=>{const p=P[i?N-1:0],act=!T.over&&T.turn===i;x.save();x.translate(p.x+(i?20:-20),y0+10);x.scale(i?-1:1,1);if(act){x.shadowColor=COL[i];x.shadowBlur=16}x.fillText(ICO[i],0,0);x.restore()});
 if(!window.NXTUG_ON){x.font='bold 11px sans-serif';x.fillStyle=COL[0];x.fillText(nm(0).slice(0,10),42,28);x.fillStyle=COL[1];x.fillText(nm(1).slice(0,10),W-42,28)}}
/* 2.0.7: read-only view of the rope for the sprite layer (js/nxtug.js) */
window.__tugS=()=>({P,fx,W,N,T,ai:ai(),nm:[nm(0),nm(1)],wins:wins.slice()});
function loop(){raf=requestAnimationFrame(loop);if(document.hidden||!$('#s-tug').classList.contains('on'))return;step();draw()}

setInterval(()=>{const b=$('#tgTm i');if(!T||T.over||!onScr()||!CF.t||aiTurn())return;if(document.hidden){T.tEnd+=250;return}const l=T.tEnd-Date.now();b.style.width=Math.max(0,Math.min(100,l/(TIME*10)))+'%';if(l>0&&l<=6e3)try{ARIS.tugTimer(T.tEnd,nm(T.turn),!ai())}catch(e){}if(l<=0)slow()},250);
/* setup card */
function setupUI(){const m=ai();$('#tgRgT').textContent='1–'+RNG();$$('#tgM button').forEach(b=>b.classList.toggle('on',b.dataset.m===CF.m));$$('#tgL button').forEach(b=>b.classList.toggle('on',b.dataset.l===CF.l));$('#tgLw').style.display=m?'':'none';$('#tgN2w').style.display=m?'none':'';$('#tgN1t').textContent=m?'⚔️ Your name':'🛡️ Player 1 name';$('#tgT').textContent=CF.t?'⏱️ TIMER ON · '+TIME+'s a turn':'⏱️ TIMER OFF';$('#tgT').classList.toggle('on',!!CF.t)}
function openSetup(){$('#tgN1').value=S.n1||'';$('#tgN2').value=S.n2||'';setupUI();$('#tgEnd').classList.remove('on');$('#tgSetup').classList.add('on')}
$$('#tgM button').forEach(b=>b.onclick=()=>{sfx('click');if(b.dataset.m==='on'){$('#tgSetup').classList.remove('on');openOnline();return}CF.m=b.dataset.m;setupUI()});$$('#tgL button').forEach(b=>b.onclick=()=>{sfx('click');CF.l=b.dataset.l;setupUI()});$('#tgT').onclick=()=>{sfx('click');CF.t=CF.t?0:1;setupUI()};
$('#tgStart').onclick=()=>{sfx('click');S.n1=$('#tgN1').value.trim().toUpperCase().slice(0,12);if(!ai())S.n2=$('#tgN2').value.trim().toUpperCase().slice(0,12);S.tg=CF;save();wins=[0,0];lastLoser=-1;$('#tgSetup').classList.remove('on');newGame();if(!onScr())go('s-tug');if(!raf)loop()};
$('#tgCancel').onclick=()=>{sfx('click');$('#tgSetup').classList.remove('on');if(onScr()&&T&&T.over)$('#tgEnd').classList.add('on')};
$('#tgSurge').onclick=()=>{if(!T||T.over||aiTurn()||!T.sg[T.turn])return;sfx('click');T.arm=T.arm?0:1;ui($('#tgInfo small').innerHTML)};
keypad($('#tgKp'),inp,fire,'tgKpGo');
$('#tgBtn').onclick=()=>{sfx('click');openSetup()};
$('#tgAgain').onclick=()=>{sfx('click');newGame()};$('#tgSet').onclick=()=>{sfx('click');openSetup()};$('#tgHome').onclick=()=>{$('#tgEnd').classList.remove('on');home()};
})();
