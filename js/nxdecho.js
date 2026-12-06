/* nxdecho: DAILY ECHO. Memory Echo is now the Daily Strike game.
   - Same seeded 20-note echo for every player every 12 h (seed 'echo|'+dhk(): today()+'a' before noon, 'b' after), one scored run per half, 3 lives.
   - Streak stays per day (dDone in 02.js): a second run the same day keeps it and pays coins/XP/rival coins, but no streak gems or milestone again.
   - Score: +25 per echo cleared clean, +15 if it took a replay. Max 500 (fits the daily board, ghosts, grades).
   - Runs inside #s-daily (class .dxOn) so the existing no-restart rules (back confirm, quit on leave, pagehide) apply.
   - Results go through dDone(): streak, freezes, coins, gems, XP, ghosts, quests, daily/<date> board.
   - Board field r = 'E' + one digit per echo (2 clean, 1 replayed, 0 failed). Old guess-runs (5 numbers) are not raced.
   - Extras: rival race track (rivals = ghost players, shown with random avatars, never as ghosts) during the run, streak flame, live rank card on the result.
   Friend Challenge and the weekly Colosseum stay as number guessing. Memory Echo stays in Mini Games. */
(function(){
 const G=n=>{try{return Function('return '+n)()}catch(e){return undefined}};
 const $=s=>document.querySelector(s);
 const N=20,PTS=25,PTS2=15,MX=N*PTS;
 const sc=document.getElementById('s-daily');if(!sc)return;
 const tdy=()=>G('today')(),hk=()=>G('dhk')(),dn=()=>G('dDn')(),pro=()=>G('PRO');
 const seqFor=d=>{const r=G('mul')(G('seed')('echo|'+d)),a=[];while(a.length<N){const n=1+Math.floor(r()*9);if(a.length>1&&a[a.length-1]===n&&a[a.length-2]===n)continue;a.push(n)}return a};
 const box=()=>{let b=document.getElementById('dxBox');if(!b){b=document.createElement('div');b.id='dxBox';$('#dMsg').before(b)}return b};
 const ghosts=()=>{try{return G('ghostMerge')([],'y|'+hk(),0,MX,5).filter(v=>v.g).sort((a,b)=>a.s-b.s)}catch(e){return[]}};
 const streakNow=()=>{const P=pro();return P.dl===tdy()?P.ds:P.dl===G('ydy')()?P.ds:0};
 const nxs=()=>pro().dl===tdy()?0:1,/* 2nd run today: streak does not grow */
 flame=(ds,big)=>{const k=Math.min(1.6,.85+ds*.05);return `<span class="dxFl${big?' big':''}" style="--k:${k.toFixed(2)}"><i>🔥</i><b>${ds}</b></span>`};
 const cdTxt=()=>{const s=Math.max(0,Math.ceil(G('dhMs')()/1e3)),h=Math.floor(s/3600),m=Math.floor(s%3600/60),z=n=>String(n).padStart(2,'0');return (h?h+'h ':'')+z(m)+'m '+z(s%60)+'s'},cdH=()=>`<b class="dxCd">${cdTxt()}</b>`;
 const musOff=()=>{try{const m=G('curM');if(m&&!m.paused)m.pause()}catch(e){}};

 /* ---------- the run ---------- */
 function start(){
  const P=pro(),RV=G('RACE');try{Function('RACE=null')()}catch(e){}
  const D={echo:1,r:0,dr:G('DR'),ev:null,k:0,pr:100,mx:MX,sec:[],tries:0,trail:[],lines:[],score:0,rs:[],gh:null,ch:null,
   seq:seqFor(hk()),len:0,pos:0,lives:3,miss:0,code:'',busy:true,ph:'show',run:0,rv:RV&&RV.ec?RV:null,passed:0};
  Function('d','D=d')(D);
  P.ecd=hk();G('LS').set('ms_pro',P);
  sc.classList.add('dxOn');$('#dTitle').textContent='🧠 DAILY ECHO';$('#dMsg').textContent='';
  G('go')('s-daily');musOff();
  const b=box(),gh=ghosts(),ds=streakNow();
  b.innerHTML=`<div class="dxHud"><span class="dxLv">🧠 <b id="dxLv">0</b></span><span class="dxHp" id="dxHp"></span>${flame(ds+nxs())}<span class="dxSc"><b id="dxSc">0</b> pts</span></div>
  <div class="dxTr" id="dxTr"><u id="dxFill"></u>${gh.map((g,i)=>`<i class="gh" data-s="${g.s}" style="left:${(g.s/MX*100).toFixed(1)}%" title="${g.n}">${G('rvAv')(g.n)}</i>`).join('')}${D.rv?`<i class="rv" style="left:${(D.rv.s/MX*100).toFixed(1)}%">👤</i>`:''}<i class="me" id="dxMe" style="left:0%">🧠</i></div>
  <div class="dxSt" id="dxSt"></div><div class="mgg ecg dxG" id="dxG">${[1,2,3,4,5,6,7,8,9].map(i=>`<button data-dx="${i}" data-ec="${i}">${i}</button>`).join('')}</div>`;
  hud();
  intro(ds,()=>{if(cur()!==D||!sc.classList.contains('on'))return;D.used=1;try{G('runSave')()}catch(e){}next(true)});
 }
 const cur=()=>{const D=G('D');return D&&D.echo&&!D.fin?D:null};
 function intro(ds,go){const b=box(),o=document.createElement('div');o.className='dxIn';o.innerHTML=`<div>${flame(ds+nxs(),1)}<b>${!nxs()?'🔥 Round 2!':streakNow()?'Keep it lit!':'Day 1!'}</b><small>Same echo for everyone · 1 try</small></div>`;b.appendChild(o);setTimeout(()=>{o.classList.add('out');setTimeout(()=>o.remove(),400);go()},1700)}
 function hud(){const D=cur()||G('D');if(!D||!D.echo)return;const s=v=>{const e=document.getElementById(v[0]);if(e)e.innerHTML=v[1]};
  s(['dxLv',(D.code.match(/[12]/g)||[]).length]);s(['dxSc',D.score]);s(['dxHp','❤️'.repeat(Math.max(0,D.lives))+'<em>🖤</em>'.repeat(3-Math.max(0,D.lives))]);
  const me=document.getElementById('dxMe'),fl=document.getElementById('dxFill'),p=Math.min(100,D.score/MX*100);if(me)me.style.left=p.toFixed(1)+'%';if(fl)fl.style.width=p.toFixed(1)+'%';
  document.querySelectorAll('#dxTr i.gh:not(.pass)').forEach(g=>{if(D.score>+g.dataset.s){g.classList.add('pass');D.passed++;pop('⭐ Passed '+(g.title||'a rival')+'!');G('sfx')('powerup')}});
  const rv=document.querySelector('#dxTr i.rv:not(.pass)');if(rv&&D.rv&&D.score>D.rv.s){rv.classList.add('pass');pop('👤 You passed '+D.rv.n+'!')}}
 function pop(t){const e=document.createElement('div');e.className='dxPop';e.textContent=t;const tr=document.getElementById('dxTr');if(!tr)return;tr.appendChild(e);setTimeout(()=>e.remove(),1300)}
 function dots(){const D=cur();if(!D)return;const st=document.getElementById('dxSt');if(st)st.innerHTML=`<b>${D.ph==='in'?'👆 YOUR TURN':'👀 WATCH'}</b><span>${Array.from({length:D.len},(_,i)=>`<i class="${D.ph==='in'&&i<D.pos?'on':''}"></i>`).join('')}</span>`}
 function lit(n){document.querySelectorAll('#dxG button').forEach(b=>b.classList.toggle('lit',+b.dataset.dx===n))}
 function next(add){const D=cur();if(!D)return;if(add)D.len++;D.ph='show';D.busy=true;D.pos=0;D.run++;const run=D.run,sp=Math.max(280,650-30*D.len),ok=()=>cur()===D&&D.run===run;
  dots();hud();$('#dMsg').textContent=add?`Echo ${D.len}`:'Again…';musOff();
  for(let i=0;i<D.len;i++)setTimeout(()=>{if(!ok())return;const n=D.seq[i];lit(n);try{G('ecVoice')(n)}catch(e){}ripple(n);setTimeout(()=>{if(ok())lit(0)},sp*.7)},800+i*sp);
  setTimeout(()=>{if(!ok())return;D.ph='in';D.busy=false;dots();$('#dMsg').textContent='Your turn!'},800+D.len*sp)}
 function ripple(n,bad){const b=document.querySelector('#dxG [data-dx="'+n+'"]');if(!b)return;const e=document.createElement('b');e.className='dxRp'+(bad?' bad':'');b.appendChild(e);setTimeout(()=>e.remove(),700)}
 function tap(n){const D=cur();if(!D||D.busy||D.ph!=='in')return;try{G('ecVoice')(n,1.1)}catch(e){}const tb=document.querySelector('#dxG [data-dx="'+n+'"]');if(tb){tb.classList.add('tap');setTimeout(()=>tb.classList.remove('tap'),170)}
  if(n===D.seq[D.pos]){ripple(n);D.pos++;dots();if(D.pos>=D.len){const p=D.miss?PTS2:PTS;D.score+=p;D.code+=D.miss?'1':'2';D.lines.push(D.miss?'🟡':'🟢');D.miss=0;D.rs=['E'+D.code];D.busy=true;G('sfx')('ding');try{G('vib')(30)}catch(e){}flyPts(p);hud();try{G('runSave')()}catch(e){}
    if(D.len>=N){$('#dMsg').textContent='🏆 Perfect memory!';try{G('burst')(['🧠','✨','🏆'],30)}catch(e){}return setTimeout(()=>finish(),1100)}
    $('#dMsg').textContent=p===PTS?'✨ Clean!':'✅ Got it!';setTimeout(()=>{if(cur()===D)next(true)},900)}return}
  ripple(n,1);D.lives--;D.miss=1;G('sfx')('buzz');try{G('shake')()}catch(e){}if(tb){tb.classList.remove('tap');tb.classList.add('bad');setTimeout(()=>tb.classList.remove('bad'),600)}hud();
  if(D.lives<=0){D.busy=true;D.code+='0';D.rs=['E'+D.code];D.lines.push('💥');$('#dMsg').textContent='💥 Echo was '+D.seq.slice(0,D.len).join(' ');return setTimeout(()=>finish(),1600)}
  D.busy=true;$('#dMsg').textContent='💔 One more life — watch again';setTimeout(()=>{if(cur()===D)next(false)},1200)}
 function flyPts(p){const m=$('#dMsg');if(!m)return;const e=document.createElement('span');e.className='dxFly';e.textContent='+'+p;m.appendChild(e);setTimeout(()=>e.remove(),900)}
 function finish(){const D=cur();if(!D)return;D.rs=['E'+D.code];D.trail=[];G('dDone')()}
 document.addEventListener('pointerdown',e=>{const b=e.target.closest('#dxG [data-dx]');if(!b)return;e.preventDefault();tap(+b.dataset.dx)});
 document.addEventListener('keydown',e=>{if(!sc.classList.contains('on')||!/^[1-9]$/.test(e.key))return;if(cur())tap(+e.key)});

 /* ---------- hooks into the daily ---------- */
 const isEcho=()=>{const P=pro();return !!(P.dres&&(P.dres.k==='echo'||(P.ecd&&(P.ecd===P.dhk||P.ecd===P.dl))))};
 const _open=window.dailyOpen;window.dailyOpen=function(){if(dn())return window.dailyEnd();start()};
 const _ds=window.dStart;window.dStart=function(){sc.classList.remove('dxOn');const b=document.getElementById('dxBox');if(b)b.remove();return _ds.apply(this,arguments)};
 const _dk=window.dStrike;window.dStrike=function(){const D=G('D');if(D&&D.echo)return;return _dk.apply(this,arguments)};
 const _rs=window.runSave;window.runSave=function(){_rs.apply(this,arguments);try{const D=G('D'),P=pro();if(D&&D.echo&&P.run){P.run.ec=1;G('LS').set('ms_pro',P)}}catch(e){}};
 const _end=window.dailyEnd;window.dailyEnd=function(){if(!isEcho())return _end.apply(this,arguments);const P=pro(),D=G('D');
  if(P.dres.k!=='echo'){P.dres.k='echo';P.dres.lv=(String(P.dres.r||'').match(/[12]/g)||[]).length;
   if(D&&D.echo&&D.rv){const t=D.rv.s,w=D.score>t,c=w?G('cx')(8):0;if(c)P.gold+=c;P.dres.n+=`<br>👤 ${w?'You beat':D.score===t?'You tied with':'You lost to'} <b>${D.rv.n}</b> (${D.score} vs ${t})${c?` · 💰 +${c}`:''}`}
   G('LS').set('ms_pro',P)}
  sc.classList.remove('dxOn');try{G('ecMus')()}catch(e){}
  return result()};
 const _rr=window.raceStart;window.raceStart=async function(kind){if(kind!=='ds')return _rr.apply(this,arguments);if(dn())return;G('toast')('👤 Finding a Rival…');let o=null;
  try{const a=await G('evTop')('daily/'+hk()),c=a.filter(v=>!v.me&&/^E[012]+$/.test(String(v.r||''))).map(v=>({n:G('evName')(v.n),s:v.s,ec:1})).sort((x,y)=>x.s-y.s);o=c.length?c[Math.floor(c.length/2)]:null}catch(e){}
  if(!o){G('tone')(150,.2,'square');return G('toast')('👤 No echo runs to race yet<br><small>Play now — yours will be raceable!</small>')}
  Function('o','RACE=o')(o);window.dailyOpen()};
 const _dsr=window.dsRender;window.dsRender=function(){_dsr.apply(this,arguments);try{const P=pro(),ds=streakNow(),bd=$('#dsBody');
  const h=document.querySelector('#s-dstrike .bm-hero');if(h){h.querySelector('.bm-kicker').textContent='New echo every 12 h';h.querySelector('.bm-sub').textContent='Same echo for everyone. 1 try every 12 h.'}
  const p=bd&&bd.querySelector('p'),t=bd&&bd.querySelector('.evh span');if(t)t.textContent='🧠 DAILY ECHO';
  if(p)p.innerHTML=`<span class="dxDemo">${[3,7,1,9].map((n,i)=>`<i style="--h:${G('EC_HUE')[n-1]};--d:${i*.35}s">${n}</i>`).join('')}</span>Watch the glow. Tap it back. ${ds?flame(ds):'Start a 🔥 streak!'}`;
  const pb=bd&&bd.querySelector('[data-ev="daily"]');if(pb&&!dn())pb.textContent='🧠 PLAY DAILY ECHO';if(dn()&&pb&&!bd.querySelector('.dxNext'))pb.insertAdjacentHTML('beforebegin',`<div class="dxNext"><small>⏳ NEW ECHO IN</small>${cdH()}</div>`)}catch(e){}};
 /* live refresh countdown (.dxCd) once the run is done; when noon/midnight passes, the Daily and Arena Trials screens re-render and the result says the new echo is ready */
 let hk0='';setInterval(()=>{try{const k=hk(),t=cdTxt();document.querySelectorAll('.dxCd').forEach(e=>e.textContent=t);if(hk0&&k!==hk0){const on=id=>{const e=document.getElementById(id);return e&&e.classList.contains('on')};if(on('s-dstrike'))window.dsRender();if(on('s-events'))window.evChoose();}hk0=k;
  /* 2.0.29: when a new echo is ready, the result screen gets a PLAY button (it used to say READY with nothing to tap) */
  const n=document.querySelector('#ends .dxNx');if(n&&!dn()&&!n.querySelector('.dxGo')){n.innerHTML='<button type="button" class="dxGo">🧠 PLAY NEW ECHO</button>';try{G('sfx')('ding')}catch(e){}}}catch(e){}},1000);
 document.addEventListener('click',e=>{if(!e.target.closest('#ends .dxGo'))return;e.stopPropagation();try{G('sfx')('click')}catch(x){}window.dailyOpen()},true);
 const _evc=window.evChoose;window.evChoose=function(){_evc.apply(this,arguments);try{const b=document.querySelector('#evBody [data-ev="goDaily"]');if(b){b.querySelector('.ti').textContent='🧠';const s=b.querySelector('span');if(s)s.innerHTML='DAILY STRIKE <em class="dxTag">ECHO</em>'}}catch(e){}};

 /* ---------- result ---------- */
 function result(){const P=pro(),R=P.dres,rsParse=G('rsParse'),rsRowOf=G('rsRowOf'),pr=rsParse(R.n),rows=pr.ch.map(rsRowOf),g=G('rsGrade')(R.s/MX),
  code=String(R.r||'').replace(/^E/,''),lv=(code.match(/[12]/g)||[]).length,
  co=rows.find(r=>r[0]==='💰'),gm=rows.find(r=>r[0]==='💎'),gh=rows.find(r=>r[0]==='👻'),notes=rows.filter(r=>!r[2]).map(r=>r[0]+' '+r[1]),
  vi=G('rsVi')(pr.vs),hit=[3,7,14,30].includes(P.ds),ao={k:'daily',g:g[0],s:R.s,ds:P.ds,dx:0,ms:hit,vs:vi.w,n:vi.n},ln=G('rsLine')(ao)||'Daily Echo done!',
  tags=[[g[0]+' · '+g[1],'gr g'+g[0]],['🔥 '+P.ds+'-DAY STREAK','hot'],['🧠 ECHO '+lv,'up']],tiles=[];
  if(co){const cp=String(co[3]||'').split(',');tiles.push(['💰',co[2],'COINS',cp[0].trim()]);if(cp.length>1)notes.push(cp.slice(1).join(',').trim())}
  tiles.push(['✨','+'+G('xpg')(20+R.s/10),'XP',''])
  ;if(gm)tiles.push(['💎',gm[2],'GEMS','streak reward']);
  const lad=`<div class="rsR dxLad"><small>YOUR ECHO</small><div>${Array.from({length:N},(_,i)=>{const c=code[i],k=c==='2'?'ok':c==='1'?'mid':c==='0'?'x':(i===code.length&&/🚪/.test((R.l||[]).join(''))?'x':'off');return `<i class="${k}" style="animation-delay:${(.05*i+.15).toFixed(2)}s">${i+1}</i>`}).join('')}</div></div>`;
  const marks=Array.from(code).map(c=>c==='2'?'🟢':c==='1'?'🟡':'💥').join('');
  const bo={big:R.s,title:g[0]+' · '+g[1],em:'🧠',meta:marks+'\n🔥 '+P.ds+'-day streak · '+R.s+'/'+MX,L:[ln],share:'🧠 I remembered '+lv+'/'+N+' on today’s MindStrike Daily Echo ('+R.s+' pts, '+P.ds+'-day streak) ⚔️ Can you beat it?'};
  $('#s-end').dataset.k='';$('#vemb').innerHTML='<span>🧠</span>';$('#endt').textContent='DAILY ECHO';
  $('#ends').innerHTML=G('rsScreen')({cap:'TODAY’S ECHO',sc:R.s,mx:MX,tags,run:lad+'<div class="dxRk" id="dxRk"><i>🏅</i><span>Finding your rank…</span></div>',tiles,gh:gh?G('rsGhH')(gh[2],(gh[3]||'').replace(' coins',' 💰')):'',ms:G('rsMsH')(),vs:G('rsVs')(pr.vs),notes,
   mid:'<div class="rsNote dxNx">⏳ NEW ECHO IN '+cdH()+'</div><div class="rsBtns"><button id="fzB">'+G('fzLbl')()+'</button><button id="lbB">🏆 TODAY’S BOARD</button></div>',btn:G('rsBtn2')});
  $('#again').style.display='none';$('#nextB').style.display=$('#mapB').style.display='none';if(G('QUIT'))return;G('stack').push('s-end');G('show')('s-end');G('rsAfter')('daily',bo,ao);rank()}
 async function rank(){const el=document.getElementById('dxRk');if(!el)return;try{const P=pro(),a=await G('evTop')('daily/'+hk()),M=G('ghostMerge')(a,'y|'+hk(),P.dres.s,MX),mi=M.findIndex(x=>x.me);
   let n=mi+1,of=M.length;if(mi<0){const b=M.filter(x=>x.s>P.dres.s).length;n=b+1;of=M.length+1}
   const md=['🥇','🥈','🥉'][n-1]||'🏅';if(!document.body.contains(el))return;el.className='dxRk on'+(n<4?' m'+n:'');el.innerHTML=`<i>${md}</i><span><b>#${n}</b> today</span>`;try{G('rsFit')()}catch(e){}}
  catch(e){el.className='dxRk on';el.innerHTML='<i>📶</i><span>Rank shows when online</span>'}}
})();
