
/* MindStrike Online v25: Firebase Realtime Database. Whoever holds a secret judges guesses against it; secrets never go into the database.
   Modes: "turn" (Duel of Legions), "race" (War Code), "swap" (Sealed Scrolls: each player seals a number for the other, with a commit hash).
   v25: connection-lost alerts + presence + grace period, rising ranges per round, info powers (SCAN / FOCUS / MARK), screen wake lock. */
(()=>{
const CFG={apiKey:"AIzaSyCjcXLy2T0pqsIUg1b4o05E_T7eb7yCsWc",authDomain:"mindstrike-4cabd.firebaseapp.com",databaseURL:"https://mindstrike-4cabd-default-rtdb.europe-west1.firebasedatabase.app",projectId:"mindstrike-4cabd",storageBucket:"mindstrike-4cabd.firebasestorage.app",messagingSenderId:"763536842719",appId:"1:763536842719:web:1cdb5d764ba3336c4fae6a"};
const SDK='https://www.gstatic.com/firebasejs/10.14.1/',CH='ABCDEFGHJKMNPQRSTUVWXYZ23456789',PANELS=['oMenu','oLobby','oGame'];
const HP='M12 21.5C5 16.6 2 13 2 8.9 2 6.2 4 4.2 6.6 4.2c1.9 0 3.6 1 5.4 3 1.8-2 3.5-3 5.4-3C20 4.2 22 6.2 22 8.9c0 4.1-3 7.7-10 12.6z';
const GRACE=30000,SET_T=30;
/* rising ranges: [highest number, attempts, points multiplier] per round; the last entry repeats for a tiebreak */
const LAD={turn:[[20,4,1],[50,5,1],[100,5,1.5],[250,6,1.5],[500,7,2]],race:[[30,5,1],[100,6,1.5],[300,8,2]],swap:[[25,5,1],[80,6,1.5],[200,7,2]]};
const MODES={turn:{mode:'turn',lo:1,hi:100,att:5,rounds:5,tl:20},race:{mode:'race',lo:1,hi:100,att:6,rounds:3},swap:{mode:'swap',lo:1,hi:100,att:6,rounds:3},tug:{mode:'tug',lo:1,hi:50,att:99,rounds:3,tl:25}};
const MN={turn:'Duel of Legions',race:'Race for the War Code',swap:'Sealed Scrolls',tug:'Tug of War'},MR={tug:'Take turns guessing the same secret from 1 to 50. The closer you land, the harder you pull the rope; a freezing guess makes you slip. Each of you has one 💥 SURGE per rope to double a pull. 25 seconds a turn. First to win 2 ropes wins the match, and the loser of a rope starts the next.',turn:'Take turns guessing the same secret. Everyone sees every hint. 20 seconds per turn, 5 rounds, the starter alternates. Draft a relic after each round.',race:'Both guess at the same time with private hints. First to crack the war code wins the round. 3 rounds, with a relic draft between rounds.',swap:'Each of you seals a secret number for the other, then you race to crack the scroll your rival sealed. Their phone judges your guesses, so you can feel them closing in on yours. 3 rounds.'};
const RELICS={wind:['❤️','Extra Attempt','Get 1 extra attempt every round'],free:['🎁','Free Guess','Every 3rd guess is free (no attempt used)'],gold:['💰','Bonus Points','Win a round and score 50% more points'],crit:['⚡','Lucky Shot','Guess right on the first try for triple points'],oracle:['🔮','Odd or Even','Each round, you learn if the secret is odd or even'],halve:['🧭','Which Half?','Each round, you learn which half the secret is in'],time:['⏳','Extra Time','+10 seconds on every turn (duel only)'],pity:['🛡️','Safety Points','Lose a round and still get +5 points']};
/* v39: quick chat is emoji + one short word. Same six slots as before, so old and new phones still understand each other. */
const TZ=[['🐢','Slow!'],['😬','Close!'],['👏','Nice!'],['👑','Bow!'],['🍀','Lucky!'],['⚔️','GG']];
/* powers: information only, so they can never change attempts or scores by accident. One per round, -5 pts if you win that round. */
const PW={scan:['🔭','SCAN','Which half of what you have not ruled out'],focus:['🎯','FOCUS','Your next guess shows exact closeness'],mark:['🔢','MARK','The last digit of the secret']};
const OPT=Object.assign({lad:1,pw:1},LS.get('ms_oopt',{}));
let F=null,uid='',code='',role='',R=null,unsub=null,conn=null,secret=0,hostK={h:0,g:0},lastG=0,ended=true,hist=[],myK=0,lastFin='',left=true,timer=0,tt=0,dt=0,sentTk=-1,tkSeen=-1,tkAt=0,tick=0,tk=0,logN=0,tzSeen={h:0,g:0},tzLast=0,tzT=0,recId='',drSig='';
let net=true,fbOn=true,away=false,awayAt=0,backAt=0,rKey='',curMid=-1,sealKey='',salt='',jP={},feed=[],lastJ=0,rvKey='',sealOk=null,vDone='',goKey='',setKey='',setAt=0,chg={scan:2,focus:2,mark:1},pwKey='',wl=null;
const showP=id=>PANELS.forEach(p=>$('#'+p).hidden=p!==id),err=m=>{$('#oErr').textContent=m||''};
const rname=()=>{const v=$('#oName').value.trim().toUpperCase().slice(0,12);return window.NXNAME?(NXNAME.ok(v)?NXNAME.clean(v):''):v};
const ref=p=>F.D.ref(F.db,p),upd=o=>F.D.update(ref('rooms/'+code),o).catch(()=>{});
const why=e=>{const m=String(e&&(e.code||e.message)||e);return /operation-not-allowed|admin-restricted/i.test(m)?'Turn on Anonymous sign-in in Firebase (Authentication, then Sign-in method).':/permission/i.test(m)?'The database rules are not set yet (Realtime Database, then Rules).':navigator.onLine?'Could not reach the online service. Try again.':'You are offline. Online play needs internet.'};
const has=(w,id)=>!!(R&&R.relics&&R.relics[w]&&R.relics[w].split(',').includes(id));
const oppOf=()=>role==='h'?'g':'h';
const rgFor=(c,n)=>{if(!c.lad)return{lo:c.lo,hi:c.hi,att:c.att,m:1};const L=LAD[c.mode]||LAD.turn,e=L[Math.min(n,L.length)-1];return{lo:1,hi:e[0],att:e[1],m:e[2]}};
const RG=()=>R.rg||R.cfg;
const attOf=w=>RG().att+(has(w,'wind')?1:0),usedN=(w,n)=>n-(has(w,'free')?Math.floor(n/3):0),tlOf=w=>R.cfg.tl+(has(w,'time')?10:0);
const usedOf=w=>{if(R.cfg.mode==='swap'){const x=R.res&&R.res[w];return usedN(w,x&&x.n===R.rd?x.k:0)}return usedN(w,hostK[w])};
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
async function hash(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return[...new Uint8Array(b)].slice(0,8).map(x=>x.toString(16).padStart(2,'0')).join('')}
// ---- family record (stored on this phone) ----
function famGet(){return LS.get('ms_fam',{})}
function famRecord(a,b,win){if(!a||!b||a===b)return;const f=famGet(),k=[a,b].sort(),key=k.join('|'),e=f[key]||{a:k[0],b:k[1],aw:0,bw:0};if((win?a:b)===e.a)e.aw++;else e.bw++;f[key]=e;LS.set('ms_fam',f)}
/* 1.9.0: RANK UP brag card. Once per rank (PRO.bgr), a few seconds after the rank-up toast. It waits (up to ~18 s) while a boss ending, another brag card or a live game is on screen, so it never covers them. */
function rankBrag(r){try{if(!window.ARIS||!ARIS.bragWin||!RANKS[r])return;PRO.bgr=PRO.bgr||{};if(PRO.bgr[r])return;PRO.bgr[r]=1;LS.set('ms_pro',PRO);let n=0;const busy=()=>!!(document.getElementById('kxE')||document.querySelector('#arBrag.on')||document.querySelector('#s-game.on')),go=()=>{if(busy()){if(n++<12)setTimeout(go,1500);return}const nm=RANKS[r][0];try{ARIS.bragWin('rank',{name:nm,big:nm,meta:'🎖️ '+nm+' · '+Math.round(PRO.xp)+' XP · '+PRO.w+' wins',share:'🎖️ I just reached the rank of '+nm+' in MindStrike 2 Nexus! Can you?'})}catch(e){}};setTimeout(go,3000)}catch(e){}}
window.rankBrag=rankBrag; /* v1.9.45: rankBrag lives inside the online block, so rank-ups at the end of campaign, mini game and world map matches threw a ReferenceError and froze the game. It is global now. */
/* 1.8.9: an online win only earns a brag card at a rivalry milestone: your 5th, 10th, 25th, 50th or 100th win over the same opponent. Call after famRecord. */
function onBragOK(a,b){try{const e=famGet()[[a,b].sort().join('|')];if(!e)return false;const w=e.a===a?e.aw:e.bw;return [5,10,25,50,100].includes(w)}catch(x){return false}}
function famLine(a,b){const e=famGet()[[a,b].sort().join('|')];return e?e.a+' '+e.aw+' – '+e.bw+' '+e.b:''}
function famUI(){const rows=Object.values(famGet()).sort((x,y)=>(y.aw+y.bw)-(x.aw+x.bw)).slice(0,5);
 $('#oFam').innerHTML=rows.length?rows.map(e=>`<div class="card famr"><span>${e.a}</span><b>${e.aw} – ${e.bw}</b><span>${e.b}</span></div>`).join(''):'<small class="bm-note">Play a match to start your family record.</small>'}
function optUI(){$('#oLad').textContent='📈 Rising ranges: '+(OPT.lad?'ON':'OFF');$('#oPwT').textContent='⚡ Powers: '+(OPT.pw?'ON':'OFF')}
async function fb(){if(F)return F;const[A,Au,D]=await Promise.all([import(SDK+'firebase-app.js'),import(SDK+'firebase-auth.js'),import(SDK+'firebase-database.js')]);
 const app=A.initializeApp(CFG),auth=Au.getAuth(app),cr=await Au.signInAnonymously(auth);uid=cr.user.uid;F={D,db:D.getDatabase(app)};return F}
function openOnline(){go('s-online');showP('oMenu');err('');$('#oName').value=S.n1||'';famUI();optUI()}window.openOnline=openOnline;
async function create(mode){const name=rname();if(!name)return err('Enter your name first.');err('Connecting…');sfx('click');
 try{await fb()}catch(e){return err(why(e))}
 for(let i=0;i<6;i++){const c=Array.from({length:5},()=>CH[Math.floor(Math.random()*CH.length)]).join('');
  try{await F.D.set(ref('rooms/'+c),{host:{uid,name},cfg:{...MODES[mode],lad:mode==='tug'?0:(OPT.lad?1:0),pw:mode==='tug'?0:(OPT.pw?1:0)},st:'lobby',scores:{h:0,g:0},rd:0,ts:Date.now()});code=c;role='h';return enter()}
  catch(e){if(i===5||!/permission/i.test(String(e&&(e.code||e.message))))return err(why(e))}}}
async function join(c){const name=rname();c=(c||'').trim().toUpperCase();if(!name)return err('Enter your name first.');if(c.length<4)return err('Type the room code.');err('Connecting…');sfx('click');
 try{await fb();const s=await F.D.get(ref('rooms/'+c));if(!s.exists())return err('No room with that code.');const v=s.val();
  if(v.host&&v.host.uid===uid)return err('That is your own room.');if(v.guest&&v.guest.uid!==uid)return err('That room is full.');
  await F.D.set(ref('rooms/'+c+'/guest'),{uid,name});code=c;role='g';enter()}catch(e){err(why(e))}}
function enter(){left=false;err('');S.n1=rname();save();hist=[];myK=0;lastFin='';tkSeen=-1;sentTk=-1;tk=0;tzSeen={h:Date.now(),g:Date.now()};drSig='';
 rKey='';curMid=-1;sealKey='';pwKey='';rvKey='';goKey='';setKey='';jP={};feed=[];sealOk=null;vDone='';chg={scan:2,focus:2,mark:1};away=false;backAt=0;net=true;fbOn=true;
 $('#oTz').innerHTML=TZ.map((t,i)=>`<button data-i="${i}" aria-label="${t[1]}">${t[0]}</button>`).join('');$$('#oTz button').forEach(b=>b.onclick=()=>sendTaunt(+b.dataset.i));
 $('#oPw').innerHTML=Object.keys(PW).map(t=>`<button data-t="${t}" title="${PW[t][2]}"><span>${PW[t][0]}</span><b>${PW[t][1]}</b><i></i></button>`).join('');$$('#oPw button').forEach(b=>b.onclick=()=>usePower(b.dataset.t));
 clearInterval(tick);tick=setInterval(tickUi,250);wake();
 conn=F.D.onValue(ref('.info/connected'),s=>setNet(s.val()===true));
 unsub=F.D.onValue(ref('rooms/'+code),s=>{R=s.val();onRoom()},e=>{leave(why(e))})}
// ---- connection alerts ----
function setNet(on){if(left)return;fbOn=on;if(on){const pr=ref('rooms/'+code+'/pres/'+role);F.D.onDisconnect(pr).set(0).then(()=>F.D.set(pr,1)).catch(()=>{})}applyNet()}
function applyNet(){if(left||!code)return;const n=fbOn&&navigator.onLine!==false;if(n===net)return;net=n;
 if(!n){clearTimeout(tt);sfx('buzz');typeof vib==='function'&&vib([80,60,80])}else{backAt=Date.now();sfx('ding');resumeTimer()}
 netUi();if(R)render()}
function netUi(){const b=$('#oNet');if(!b)return;let t='',k='';
 if(code&&!left){if(!net)t='📡 You are offline. Reconnecting…';
  else if(away&&R){const s=Math.max(0,Math.ceil((GRACE-(Date.now()-awayAt))/1000));t='📡 '+nmOf(oppOf())+' lost connection · waiting '+s+'s';if(s<=0)giveUp()}
  else if(backAt&&Date.now()-backAt<2500){t='✅ Back online';k=' ok'}}
 b.textContent=t;b.className=t?'on'+k:''}
function giveUp(){away=false;if(role==='h')upd({guest:null,'pres/g':null});else leave('The host lost connection, so the match ended.')}
function resumeTimer(){if(role==='h'&&R&&R.st==='play'&&(R.cfg.mode==='turn'||R.cfg.mode==='tug')&&!ended&&R.turn&&!(R.fin&&R.fin.n===R.rd)&&net&&!away){upd({tk:++tk});armTimer()}}
async function wake(){try{if(navigator.wakeLock&&!wl&&document.visibilityState==='visible'){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>{wl=null})}}catch(e){}}
// ---- room updates ----
function syncRound(){const k=R.mid+':'+R.rd;if(k===rKey)return;rKey=k;hist=[];myK=0;lastJ=0;feed=[];sealOk=null;vDone='';if(R.mid!==curMid){curMid=R.mid;chg={scan:2,focus:2,mark:1}}}
function onRoom(){if(left)return;
 if(!R){leave('The room was closed.');return}
 syncRound();const opp=oppOf(),c=R.cfg,sw=c.mode==='swap';
 if(role==='h'&&R.st!=='lobby'&&!R.guest){clearTimeout(tt);clearTimeout(timer);clearTimeout(dt);ended=true;away=false;upd({st:'lobby',rd:0,res:null,in:null,gs:null,fin:null,log:null,turn:null,winner:null,relics:null,offer:null,pick:null,hint:null,rg:null,pt:null,pu:null,pq:null,sw:null,rv:null,tg:null,scores:{h:0,g:0}});toast('👋 Your Friend Left');return}
 if(role==='g'&&!R.guest){leave('You were removed from the room.');return}
 const na=(R.pres&&R.pres[opp])===0&&(role==='g'||!!R.guest);
 if(na&&!away){away=true;awayAt=Date.now();clearTimeout(tt);sfx('buzz');typeof vib==='function'&&vib([80,60,80])}
 else if(!na&&away){away=false;backAt=Date.now();sfx('ding');resumeTimer()}
 netUi();
 const t=R.tz&&R.tz[opp];if(t&&t.n!==tzSeen[opp]){tzSeen[opp]=t.n;if(Date.now()-t.n<6000)showTaunt(nmOf(opp),TZ[t.i])}
 if(R.st==='lobby'){lobby();return}
 showP('oGame');
 if(c.mode==='tug'){if(role==='h'&&R.st==='play'&&!ended&&R.in&&R.in.g&&R.in.g.n===R.rd&&R.in.g.k>lastG){lastG=R.in.g.k;tugPlay('g',R.in.g.g,R.in.g.s)}render();return}
 const live=R.st==='play'&&!(R.fin&&R.fin.n===R.rd);
 if(role==='h'){
  if(!sw&&R.st==='play'&&!ended&&R.in&&R.in.g&&R.in.g.n===R.rd&&R.in.g.k>lastG){lastG=R.in.g.k;evalGuess('g',R.in.g.g)}
  if(sw&&R.st==='play'&&!ended)swapCheck();
  if(sw&&R.st==='set'&&R.sw&&R.sw.h&&R.sw.g&&R.sw.h.n===R.rd&&R.sw.g.n===R.rd&&goKey!==rKey){goKey=rKey;upd({st:'play',tk:++tk})}
  if(R.st==='draft'&&R.pick&&R.pick.h&&R.pick.g)finishDraft()}
 if(c.pw&&live){const pjs=sw?[opp]:(role==='h'?['g']:[]);pjs.forEach(w=>{const q=R.pq&&R.pq[w],j=jP[w];if(q&&q.n===R.rd&&j&&!j.u&&(!sw||sealKey===rKey))judgePower(w,q.t)})}
 if(sw&&R.st==='play'&&sealKey===rKey){const e=R.gs&&R.gs[opp];if(live&&e&&e.n===R.rd&&e.k>lastJ){lastJ=e.k;judgeSwap(opp,e)}
  if(R.fin&&R.fin.n===R.rd&&rvKey!==rKey){rvKey=rKey;upd({['rv/'+role]:{n:R.rd,v:secret,s:salt}})}}
 render()}
function lobby(){showP('oLobby');const g=R.guest,m=R.cfg.mode||'turn',extra=(R.cfg.lad?'<br>📈 Rising ranges: '+(LAD[m]||[]).map(e=>'1–'+e[0]).join(' → '):'')+(R.cfg.pw?'<br>⚡ Powers on: SCAN, FOCUS, MARK':'');$('#oCodeBig').textContent=code;$('#oModeNm').innerHTML='<b>'+MN[m]+'</b><br>'+MR[m]+extra;
 $('#oWait').textContent=role==='h'?(g?g.name+' has joined. Start when ready.':'Waiting for your friend to enter the code…'):'Joined '+R.host.name+'’s room. Waiting for the host to start…';
 $('#oStart').textContent=m==='tug'?'START TUG OF WAR':'START THE DUEL';$('#oStart').style.display=role==='h'&&g?'':'none';$('#oShare').style.display=role==='h'?'':'none'}
const hearts=(n,u,p)=>hrtRow(n,u,p||0);
const nmOf=r=>{const n=r==='h'?R.host.name:(R.guest?R.guest.name:'?');return window.NXNAME&&n!=='?'?NXNAME.show(n):n};
const relStr=w=>(R.relics&&R.relics[w]||'').split(',').filter(Boolean).map(id=>`<span title="${RELICS[id][1]}: ${RELICS[id][2]}">${RELICS[id][0]}</span>`).join(' ');
function logOf(){return R.log?Object.keys(R.log).sort().map(k=>R.log[k]):[]}
function tickUi(){netUi();const t=$('#oTurn');if(!t)return;if(!R||left){t.textContent='';t.className='';return}
 const c=R.cfg,rg=RG();
 if(R.st==='set'){if(setKey!==rKey){setKey=rKey;setAt=Date.now()}const rem=Math.max(0,Math.ceil(SET_T-(Date.now()-setAt)/1000)),done=sealKey===rKey;
  t.className=done?'':'my';t.textContent=done?'🔏 SEALED · '+nmOf(oppOf())+' is still sealing':'🔏 SEAL YOUR SCROLL · '+rem+'s';
  if(!done&&rem<=0&&net){sealKey=rKey;doSeal(rndS(rg.lo,rg.hi))}return}
 if(R.st!=='play'||(c.mode!=='turn'&&c.mode!=='tug')||(R.fin&&R.fin.n===R.rd)||!R.turn){t.textContent='';t.className='';return}
 if(away||!net){t.className='';t.textContent='⏸ PAUSED';return}
 if(tkSeen!==R.tk){tkSeen=R.tk;tkAt=Date.now()}
 const rem=Math.max(0,Math.ceil(tlOf(R.turn)-(Date.now()-tkAt)/1000)),mine=R.turn===role;
 if(mine&&c.mode==='tug'&&rem>0&&rem<=6)try{ARIS.tugTimer(R.tk,nmOf(role),true)}catch(e){}t.className=mine?'my':'';t.textContent=mine?(c.mode==='tug'?'🪢 YOUR PULL · ':'🎯 YOUR SHOT · ')+rem+'s':'🤔 '+nmOf(R.turn)+' IS GUESSING · '+rem+'s'}
function pwUI(){const on=!!R.cfg.pw&&R.st==='play';$('#oPw').style.display=on?'':'none';$('#oPwN').style.display=on?'':'none';if(!on)return;
 const fin=R.fin&&R.fin.n===R.rd,used=pwKey===rKey;$$('#oPw button').forEach(b=>{const t=b.dataset.t;b.querySelector('i').textContent='×'+chg[t];b.disabled=!net||fin||used||chg[t]<=0})}
function render(){if(R.cfg.mode==='tug'){renderTug();return}$('#oTug').hidden=true;const c=R.cfg,md=c.mode,tm=md==='turn',sw=md==='swap',opp=oppOf(),sc=R.scores||{h:0,g:0},pl=R.st==='play',dr=R.st==='draft',se=R.st==='set',rg=RG(),sealed=sealKey===rKey;
 $('#oN0').textContent=nmOf(role);$('#oN1').textContent=nmOf(opp);$('#oS0').textContent=sc[role]||0;$('#oS1').textContent=sc[opp]||0;
 $('#oRd').textContent=(R.rd>c.rounds?'TIEBREAK':'ROUND '+R.rd+'/'+c.rounds)+(rg.m>1?' · ×'+rg.m:'');$('#oRg').textContent=(tm?'Shared secret: ':sw?'Scroll: ':'Secret: ')+rg.lo+'–'+rg.hi;
 $('#oRel').innerHTML='<span>'+relStr(role)+'</span><span>'+relStr(opp)+'</span>';
 $('#oHint').textContent=pl?[R.hint&&R.hint[role]].concat(Object.values(R.pt&&R.pt[role]||{})).filter(Boolean).join('\n'):'';
 const fin=R.fin&&R.fin.n===R.rd?R.fin:null;let used=0,oused=0,busy=false,chips='';
 if(tm){const L=logOf();used=usedN(role,L.filter(e=>e.w===role).length);oused=usedN(opp,L.filter(e=>e.w===opp).length);busy=sentTk===R.tk;
  chips=L.map(e=>`<span class="${e.w===role?'me':'foe'}"><b>${nmOf(e.w)[0]}</b>${e.to?'⏱':e.g+' '+e.dir+' '+(TE[e.tier]||'')}</span>`).join('')}
 else{const mr=R.res&&R.res[role],or=R.res&&R.res[opp];if(mr&&mr.n===R.rd&&mr.k>hist.length)hist.push(mr);
  used=mr&&mr.n===R.rd?usedN(role,mr.k):0;oused=or&&or.n===R.rd?usedN(opp,or.k):0;busy=myK>(mr&&mr.n===R.rd?mr.k:0);
  chips=hist.map(h=>`<span style="border-color:${TC[h.tier]||'#fff'}">${h.g} ${h.dir} ${TE[h.tier]||''}</span>`).join('')}
 $('#oPips').innerHTML=hearts(attOf(role),used,0);$('#oOpPips').innerHTML=hearts(attOf(opp),oused,1);$('#oHist').innerHTML=chips;
 $('#oFeed').innerHTML=sw&&sealed&&(se||pl)?`<div class="sc">🔏 YOUR SCROLL <b>${secret}</b></div>`+(feed.length?'<div class="oh" style="flex-wrap:wrap">'+feed.map(f=>`<span class="fd" style="border-color:${TC[f.tier]||'#fff'}">${nmOf(opp)[0]} ${f.g} ${f.dir} ${TE[f.tier]||''}</span>`).join('')+'</div>':''):'';
 const or2=R.res&&R.res[opp];
 $('#oOpp').textContent=tm?nmOf(opp)+' · '+(attOf(opp)-oused)+' attempts left':sw?nmOf(opp)+' · '+(attOf(opp)-oused)+' attempts left on your scroll':(or2&&or2.n===R.rd?nmOf(opp)+' · last hint '+(TE[or2.tier]||'🎯'):nmOf(opp)+' is thinking…');
 let msg='';
 if(fin&&lastFin!==rKey){lastFin=rKey;if(fin.w===role){sfx('fanfare');burst(['🎉','✨','🏆'],24)}else{sfx('buzz');shake()}}
 if(sw&&fin)verify();
 if(R.st==='over'){const win=R.winner===role,id=code+'_'+R.ts+'_'+(R.mid||0);if(recId!==id){recId=id;famRecord(nmOf(role),nmOf(opp),win);if(win&&typeof unlock==='function')try{unlock('rival')}catch(e){}if(win&&onBragOK(nmOf(role),nmOf(opp)))try{const o1={name:nmOf(opp),tc:0,big:(sc[role]||0)+'–'+(sc[opp]||0),meta:(MN[R.cfg.mode]||'Clash Online')+' · vs '+nmOf(opp)+' · '+famLine(nmOf(role),nmOf(opp)),share:'🌐 I won a Clash Online match against '+nmOf(opp)+' in MindStrike 2 Nexus! Rematch?'};setTimeout(()=>{try{ARIS.bragWin('online',o1)}catch(e){}},1800)}catch(e){}}
  msg=(win?'🏆 VICTORY':'💀 DEFEAT')+'<br><small>'+(sc[role]||0)+' – '+(sc[opp]||0)+'</small><br><small>Family record: '+famLine(nmOf(role),nmOf(opp))+'</small>'}
 else if(dr)msg='🎴 Pick a boost';
 else if(se)msg=sealed?'🔏 Scroll sealed. '+nmOf(opp)+' is still sealing…':'Pick a secret number for '+nmOf(opp)+'. Make it tricky!';
 else if(fin){if(sw){const rv=R.rv&&R.rv[opp];msg=(fin.w===role?'🏆 You cracked their scroll! +'+fin.pts:fin.w==='-'?'Nobody cracked a scroll.':nmOf(fin.w)+' cracked your scroll +'+fin.pts)+'<br><small>Your scroll: '+(sealed?secret:'?')+' · Their scroll: '+(rv&&rv.n===R.rd?rv.v:'…')+(sealOk===false?' · ⚠️ seal broken':'')+'</small>'}
  else msg=fin.w===role?`🏆 You cracked ${fin.secret}! +${fin.pts}`:fin.w==='-'?`Nobody got it. It was ${fin.secret}.`:`${nmOf(fin.w)} cracked it (${fin.secret}) +${fin.pts}`}
 else if(tm)msg=R.turn===role?(used>=attOf(role)?'Out of attempts.':'👇 Tap your guess'):nmOf(R.turn)+' is thinking… 🤔';
 else if(used>=attOf(role))msg='Out of attempts. '+nmOf(opp)+' is still guessing…';
 else if(busy)msg=sw?nmOf(opp)+' is checking your guess…':'Checking your guess…';
 else if(hist.length){const h=hist[hist.length-1];msg=(TE[h.tier]||'')+' '+(h.dir==='↑'?'Higher':'Lower')}
 else msg=sw?'Crack their scroll first!':'Crack the war code first!';
 $('#oMsg').innerHTML=msg;
 const can=pl&&!fin&&net&&used<attOf(role)&&!busy&&(!tm||R.turn===role),canSeal=se&&!sealed&&net;
 $('#oStrike').textContent=se?'🔏 SEAL SCROLL':'⚔️ STRIKE';$('#oStrike').disabled=!(can||canSeal);$('#oNum').disabled=!(can||canSeal);
 $('#oStrike').style.display=pl||se?'':'none';$('#oNum').style.display=pl||se?'':'none';
 {const kb=$('#oKpGo');if(kb){kb.textContent=$('#oStrike').textContent;$$('#okp button').forEach(b=>b.disabled=!(can||canSeal));$('#okp').style.display=pl||se?'':'none'}}
 const hide=dr||se;$('#oHist').style.display=hide?'none':'';$('#oPips').style.display=hide?'none':'';$('#oOpPips').style.display=hide?'none':'';$('#oOpp').style.display=hide?'none':'';
 $('#oRe').style.display=R.st==='over'&&role==='h'?'':'none';if(R.st==='over'&&role==='g')$('#oMsg').innerHTML+='<br><small>The host will start the next match…</small>';
 draftUI();pwUI();tickUi()}
function draftUI(){const d=$('#oDraft'),dr=R.st==='draft';d.style.display=dr?'':'none';if(!dr){drSig='';return}
 const opp=oppOf(),mine=(R.offer&&R.offer[role]||'').split(',').filter(Boolean),pk=R.pick&&R.pick[role],sig=mine.join()+'|'+pk+'|'+!!(R.pick&&R.pick[opp]);if(sig===drSig)return;drSig=sig;
 d.innerHTML='<div class="bm-head"><h2>Choose a boost</h2></div>'+mine.map(id=>`<button class="bm-btn oRelic${pk===id?' sel':''}" data-r="${id}" ${pk?'disabled':''}><span class="e">${RELICS[id][0]}</span><span><b>${RELICS[id][1]}</b><br><small>${RELICS[id][2]}</small></span></button>`).join('')+`<small class="bm-note">${pk?nmOf(opp)+' is choosing…':'Pick one. It lasts the whole match.'}</small>`;
 $$('#oDraft .oRelic').forEach(b=>b.onclick=()=>pickRelic(b.dataset.r))}
function pickRelic(id){if(!R||R.st!=='draft'||(R.pick&&R.pick[role]))return;sfx('click');if(role==='h')upd({'pick/h':id});else F.D.set(ref('rooms/'+code+'/pick/g'),id).catch(()=>{})}
function showTaunt(who,t){const b=$('#oBubble');t=t||['💬',''];b.textContent=(who+'').slice(0,12)+'  '+t[0]+' '+t[1];b.classList.add('on');sfx('click');clearTimeout(tzT);tzT=setTimeout(()=>b.classList.remove('on'),2600)}
function sendTaunt(i){if(!R||!net||!TZ[i]||Date.now()-tzLast<2500)return;tzLast=Date.now();const n=Date.now();tzSeen[role]=n;showTaunt('You',TZ[i]);F.D.set(ref('rooms/'+code+'/tz/'+role),{i,n}).catch(()=>{})}
// ---- powers (the player who holds the secret answers) ----
function jInit(w,rg){jP[w]={u:0,fx:0,lo:rg.lo,hi:rg.hi,t:{}}}
function trk(ws,g){ws.forEach(w=>{const j=jP[w];if(!j)return;if(g<secret)j.lo=Math.max(j.lo,g+1);else j.hi=Math.min(j.hi,g-1)})}
function judgePower(w,t){const j=jP[w];if(!j||j.u||!PW[t])return;j.u=1;
 if(t==='scan'){const mid=(j.lo+j.hi)>>1,up=secret>mid;up?j.lo=Math.max(j.lo,mid+1):j.hi=Math.min(j.hi,mid);j.t.s='🔭 SCAN: the secret lies in the '+(up?'UPPER':'LOWER')+' half'+PAR(j.lo,j.hi)}
 else if(t==='mark')j.t.m='🔢 MARK: the secret ends in '+(secret%10);
 else{j.fx=1;j.t.f='🎯 FOCUS armed: your next guess shows its exact closeness'}
 upd({['pt/'+w]:j.t,['pu/'+w]:1})}
function focusNote(w,g){const j=jP[w];if(!j||!j.fx)return;j.fx=0;const rg=RG(),cl=Math.max(0,mtemp(g,secret,rg.lo,rg.hi)[1]);j.t.f='🎯 FOCUS: '+g+' is '+Math.round(cl*100)+'% close';upd({['pt/'+w]:j.t})}
function usePower(t){if(!R||R.st!=='play'||(R.fin&&R.fin.n===R.rd)||pwKey===rKey||!chg[t]||!R.cfg.pw||!net)return;chg[t]--;pwKey=rKey;sfx('powerup');
 if(role==='h'&&R.cfg.mode!=='swap')judgePower('h',t);else F.D.set(ref('rooms/'+code+'/pq/'+role),{n:R.rd,t}).catch(()=>{});render()}
// ---- Sealed Scrolls (swap) ----
const relHint=(w,s,rg)=>{let h='';if(has(w,'oracle'))h='🔮 The secret is '+(s%2?'ODD':'EVEN');if(has(w,'halve')){const m=Math.floor((rg.lo+rg.hi)/2);h=(h?h+' · ':'')+'🧭 '+(s<=m?'LOWER half ('+rg.lo+'–'+m+')':'UPPER half ('+(m+1)+'–'+rg.hi+')')}return h};
async function doSeal(g){secret=g;salt=Math.random().toString(36).slice(2,10);const opp=oppOf(),rg=RG(),n=R.rd;let c='x';
 try{c=await hash(n+':'+code+':'+role+':'+g+':'+salt)}catch(e){}
 jInit(opp,rg);const u={['sw/'+role]:{n,c}},h=relHint(opp,g,rg);if(h)u['hint/'+opp]=h;upd(u);if(R)render()}
async function verify(){const o=oppOf(),v=R.rv&&R.rv[o],c=R.sw&&R.sw[o];if(!v||!c||v.n!==R.rd||vDone===rKey)return;vDone=rKey;let ok=true;
 if(c.c!=='x'){try{ok=(await hash(R.rd+':'+code+':'+o+':'+v.v+':'+v.s))===c.c}catch(e){}}
 sealOk=ok;if(!ok)toast('⚠️ <b>'+nmOf(o)+'’s seal was broken</b><br><small>The scroll changed after sealing.</small>');if(R&&!left)render()}
function judgeSwap(o,e){const r=RG();if(!Number.isInteger(e.g)||e.g<r.lo||e.g>r.hi||usedN(o,e.k-1)>=attOf(o)||!jP[o])return;
 if(e.g===secret){feed.push({g:e.g,tier:'blazing',dir:'✓'});return upd({['res/'+o]:{n:R.rd,k:e.k,g:e.g,tier:'blazing',dir:'✓',ok:1}})}
 const tier=mtemp(e.g,secret,r.lo,r.hi)[0],dir=e.g<secret?'↑':'↓';trk([o],e.g);feed.push({g:e.g,tier,dir});
 if(tier==='blazing'||tier==='hot'){sfx('click');typeof vib==='function'&&vib(50)}
 upd({['res/'+o]:{n:R.rd,k:e.k,g:e.g,tier,dir}});focusNote(o,e.g)}
function swapCheck(){const ok=['h','g'].filter(w=>{const x=R.res&&R.res[w];return x&&x.n===R.rd&&x.ok});
 if(ok.length){const w=ok.length===1?ok[0]:(R.res.h.k<=R.res.g.k?'h':'g');return endRound(w,R.res[w].k,null)}
 if(usedOf('h')>=attOf('h')&&usedOf('g')>=attOf('g')&&R.res&&R.res.h&&R.res.g){ended=true;setTimeout(()=>{ended=false;endRound('-',0,0)},700)}}
// ---- host only ----
function armTimer(){clearTimeout(tt);if(!R||(R.cfg.mode!=='turn'&&R.cfg.mode!=='tug'))return;tt=setTimeout(()=>{if(left||ended||!R||(R.cfg.mode!=='turn'&&R.cfg.mode!=='tug')||!net||away)return;const who=R.turn;if(R.cfg.mode==='tug')return tugSlow(who);hostK[who]++;turnMiss(who,{w:who,to:1})},(tlOf(R.turn)+2)*1000)}
function startRound(n){if(R.cfg.mode==='tug')return tugStart(n);const c=R.cfg,tm=c.mode==='turn',sw=c.mode==='swap',rg=rgFor(c,n);hostK={h:0,g:0};lastG=0;ended=false;logN=0;tk++;
 const u={st:sw?'set':'play',rd:n,rg,res:null,in:null,gs:null,fin:null,log:null,winner:null,offer:null,pick:null,hint:null,pt:null,pu:null,pq:null,sw:null,rv:null,turn:tm?(n%2?'h':'g'):null,tk};
 if(!sw){secret=rndS(rg.lo,rg.hi);jInit('h',rg);jInit('g',rg);const hint={};for(const w of['h','g']){const t=relHint(w,secret,rg);if(t)hint[w]=t}u.hint=Object.keys(hint).length?hint:null}
 if(n===1){u.mid=(R.mid||0)+1;u.relics=null}
 upd(u);if(tm)armTimer()}
function startDraft(rd){const c=R.cfg,offer={};for(const w of['h','g']){const own=(R.relics&&R.relics[w]||'').split(',');offer[w]=shuf(Object.keys(RELICS).filter(k=>!own.includes(k)&&!(k==='time'&&c.mode!=='turn'))).slice(0,3).join(',')}
 upd({st:'draft',offer,pick:null,res:null,in:null,gs:null,hint:null,pt:null,turn:null});clearTimeout(dt);dt=setTimeout(finishDraft,22000)}
function finishDraft(){clearTimeout(dt);if(left||!R||R.st!=='draft')return;const rel={h:(R.relics&&R.relics.h)||'',g:(R.relics&&R.relics.g)||''};
 for(const w of['h','g']){let p=R.pick&&R.pick[w];if(!p){const o=R.offer[w].split(',');p=o[Math.floor(Math.random()*o.length)]}rel[w]=rel[w]?rel[w]+','+p:p}
 upd({relics:rel,offer:null,pick:null});startRound(R.rd+1)}
function turnMiss(who,entry){const o=who==='h'?'g':'h',u={['log/'+String(logN++).padStart(2,'0')]:entry};
 if(usedOf('h')>=attOf('h')&&usedOf('g')>=attOf('g')){clearTimeout(tt);upd(u);setTimeout(()=>endRound('-',0,0),700);return}
 u.turn=usedOf(o)<attOf(o)?o:who;u.tk=++tk;upd(u);armTimer()}
function evalGuess(who,g){const c=R.cfg,tm=c.mode==='turn',rg=RG();if(ended||!Number.isInteger(g)||g<rg.lo||g>rg.hi||usedOf(who)>=attOf(who))return;if(tm&&R.turn!==who)return;const k=++hostK[who];
 if(g===secret)return endRound(who,k,tm?{['log/'+String(logN++).padStart(2,'0')]:{w:who,g,tier:'blazing',dir:'✓'}}:null);
 const tier=mtemp(g,secret,rg.lo,rg.hi)[0],dir=g<secret?'↑':'↓';trk(tm?['h','g']:[who],g);focusNote(who,g);
 if(tm)return turnMiss(who,{w:who,g,tier,dir});
 upd({['res/'+who]:{n:R.rd,k,g,tier,dir}});if(usedOf('h')>=attOf('h')&&usedOf('g')>=attOf('g'))setTimeout(()=>endRound('-',0,0),700)}
function endRound(w,k,extra){if(ended)return;ended=true;clearTimeout(tt);const c=R.cfg,rd=R.rd,sc={h:R.scores.h||0,g:R.scores.g||0},rg=RG();
 let pts=0;if(w!=='-'){pts=(10+5*(attOf(w)-usedOf(w)))*(k===1?(has(w,'crit')?3:2):1)*(has(w,'gold')?1.5:1)*(rg.m||1)-5*((R.pu&&R.pu[w])||0);pts=Math.max(5,Math.round(pts));sc[w]+=pts;const l=w==='h'?'g':'h';if(has(l,'pity'))sc[l]+=5}
 const u={fin:{n:rd,w,secret:c.mode==='swap'?0:secret,pts},scores:sc,turn:null};if(extra&&typeof extra==='object')Object.assign(u,extra);else if(w!=='-'&&c.mode!=='swap')u['res/'+w]={n:rd,k,g:secret,tier:'blazing',dir:'✓'};upd(u);
 clearTimeout(timer);timer=setTimeout(()=>{if(left||!R||R.rd!==rd)return;if(rd>=c.rounds){if(sc.h!==sc.g)upd({st:'over',winner:sc.h>sc.g?'h':'g'});else startRound(rd+1)}else startDraft(rd)},3800)}
// ---- v141: TUG OF WAR online. Host keeps the secret and judges, like Duel of Legions. Rope state lives in R.tg: p rope position (-1 host wins .. +1 guest wins), lo/hi the range still open, s surges left {h,g}, w ropes won, l last guesses, m last move text, k move counter, ov winner of the rope just finished. R.scores = ropes won. R.rd = rope number. Retune: TGW, tgPull(), tl in MODES.tug. ----
const TGW=2,tgCl=(v,a,b)=>Math.max(a,Math.min(b,v));let tgArm=0,tgSeenK=-1;
function tgPull(d,span){const f=d/span;if(!d)return[.5,'🎯 BULLSEYE!'];if(f<=.12)return[.22,'🔥 Blazing'];if(f<=.28)return[.14,'♨️ Hot'];if(f<=.5)return[.08,'🌡️ Warm'];if(f<=.75)return[.04,'❄️ Cold'];return[0,'🧊 Freezing, no pull']}
function tgArisOn(T,ov,my,sg,moved){if(!window.ARIS||ov)return;const l=T.l||[],e=l[l.length-1];
 if(moved&&e){const c=e.t||'',tier=e.to?'slow':c.includes('\u{1F3AF}')?'bull':c.includes('\u{1F525}')?'blazing':c.includes('\u2668')?'hot':c.includes('\u{1F321}')?'warm':c.includes('\u2744')?'cold':c.includes('\u{1F9CA}')?'freezing':'';
  ARIS.tugMove({neutral:true,tier,n:nmOf(e.w),d:T.p||0,surge:(T.m||'').includes('\u{1F4A5}')})}
 ARIS.tugTurn({human:!!my,key:R.rd+'_'+T.k,n:nmOf(role),neutral:true,sg,armed:()=>!!tgArm,pr:(role==='g'?1:-1)*(T.p||0),span:T.hi-T.lo,btn:'#oSurge'})}
function tugStart(n,first){clearTimeout(tt);clearTimeout(timer);hostK={h:0,g:0};lastG=0;ended=false;secret=rndS(1,50);tk++;
 const w=n===1?{h:0,g:0}:{h:(R.scores&&R.scores.h)||0,g:(R.scores&&R.scores.g)||0};
 const u={st:'play',rd:n,rg:{lo:1,hi:50,att:99,m:1},res:null,in:null,gs:null,fin:null,log:null,winner:null,offer:null,pick:null,hint:null,pt:null,pu:null,pq:null,sw:null,rv:null,turn:first||(n%2?'h':'g'),tk,scores:w,tg:{p:0,lo:1,hi:50,s:{h:1,g:1},w,l:[],k:0,m:'Pull the rope! The closer your guess, the harder you pull.'}};
 if(n===1){u.mid=(R.mid||0)+1;u.relics=null}
 upd(u);armTimer()}
function tugApply(who,T,p,lo,hi,sg,l,msg){const w=p<=-1?'h':p>=1?'g':null,k=(T.k||0)+1,o=who==='h'?'g':'h';
 if(w){ended=true;clearTimeout(tt);const wins={h:(T.w&&T.w.h)||0,g:(T.w&&T.w.g)||0};wins[w]++;const rd=R.rd;
  upd({tg:{p,lo,hi,s:sg,w:wins,l,k,ov:w,m:msg+' The flag crosses the line!'},scores:wins,turn:null,tk:++tk});
  clearTimeout(timer);timer=setTimeout(()=>{if(left||!R||R.rd!==rd)return;if(wins[w]>=TGW)upd({st:'over',winner:w});else tugStart(rd+1,w==='h'?'g':'h')},3300);return}
 upd({tg:{p,lo,hi,s:sg,w:{h:(T.w&&T.w.h)||0,g:(T.w&&T.w.g)||0},l,k,m:msg},turn:o,tk:++tk});armTimer()}
function tugPlay(who,g,sur){const T=R.tg;if(!T||T.ov||ended||R.turn!==who||!Number.isInteger(g)||g<T.lo||g>T.hi)return;
 const dir=who==='g'?1:-1,span=Math.max(1,T.hi-T.lo),d=Math.abs(g-secret),pl=tgPull(d,span),pull=pl[0],txt=pl[1],pr=dir*(T.p||0);
 let e=(pull>0?pull*(1-.15*pr):pull)*1.7,sg={h:(T.s&&T.s.h)||0,g:(T.s&&T.s.g)||0},sx='';if(sur&&sg[who]>0){e*=2;sg[who]--;sx=' 💥×2'}
 let p=tgCl((T.p||0)+dir*e,-1,1),lo=T.lo,hi=T.hi,hint='';
 if(!d){hint='The secret was '+g+'. A new secret appears!';secret=rndS(1,50);lo=1;hi=50}
 else{hint=g<secret?'⬆️ Higher':'⬇️ Lower';if(g<secret)lo=g+1;else hi=g-1;if(lo===hi){p=tgCl(p+dir*.15,-1,1);hint='🔒 Only '+lo+' was left: '+nmOf(who)+' cornered it, +15% pull. New secret!';secret=rndS(1,50);lo=1;hi=50}}
 const l=(T.l||[]).concat([{w:who,g,t:txt.split(' ')[0]}]).slice(-8);
 tugApply(who,T,p,lo,hi,sg,l,nmOf(who)+': '+g+' → '+txt+sx+' ('+(e>0?'+':'')+Math.round(e*100)+'%) '+hint)}
function tugSlow(who){const T=R.tg;if(!T||T.ov||ended||R.turn!==who||!who)return;const dir=who==='g'?1:-1,p=tgCl(T.p||0,-1,1),l=(T.l||[]).concat([{w:who,g:0,to:1,t:''}]).slice(-8);
 tugApply(who,T,p,T.lo,T.hi,{h:(T.s&&T.s.h)||0,g:(T.s&&T.s.g)||0},l,'⏱️ '+nmOf(who)+' was too slow, the turn passes.')}
function renderTug(){const c=R.cfg,opp=oppOf(),T=R.tg||{p:0,lo:1,hi:100,s:{h:1,g:1},w:{h:0,g:0},l:[],k:0,m:''},sc=R.scores||{h:0,g:0},over=R.st==='over',ov=T.ov,mine=R.turn===role,pl=R.st==='play'&&!ov,sg=(T.s&&T.s[role])||0,fl=role==='h'?(T.p||0):-(T.p||0);
 $('#oN0').textContent=nmOf(role);$('#oN1').textContent=nmOf(opp);$('#oS0').textContent=sc[role]||0;$('#oS1').textContent=sc[opp]||0;
 $('#oRd').textContent=over?'FINAL':'ROPE '+R.rd+' · FIRST TO '+TGW;$('#oRg').textContent='Secret: '+T.lo+'–'+T.hi;{const sp=T.hi-T.lo+1;$('#oTugRg').innerHTML=over?'':'🔢 Secret is between <b>'+T.lo+'</b> and <b>'+T.hi+'</b><small>'+(sp<=1?'Only one number left':sp+' numbers still possible')+'</small>';$('#oNum').placeholder=T.lo+'–'+T.hi}
 $('#oRel').innerHTML='';$('#oHint').textContent='';$('#oFeed').innerHTML='';$('#oDraft').style.display='none';$('#oPw').style.display='none';$('#oPwN').style.display='none';
 $('#oPips').style.display='none';$('#oOpPips').style.display='none';$('#oOpp').style.display='';$('#oOpp').textContent='💥 Surge: you ×'+sg+' · '+nmOf(opp)+' ×'+((T.s&&T.s[opp])||0);
 $('#oTug').hidden=false;$('#oTugL').textContent=role==='h'?'🛡️':'⚔️';$('#oTugR').textContent=role==='h'?'⚔️':'🛡️';$('#oTugFlag').style.left=(50+fl*44)+'%';
 const sb=$('#oSurge');sb.textContent=tgArm&&mine&&pl?'💥 SURGE ARMED · tap to cancel':'💥 SURGE ×'+sg+' · double your next pull';sb.classList.toggle('on',!!(tgArm&&mine&&pl));sb.disabled=!pl||!mine||!sg||!net;if(!mine||!pl)tgArm=0;
 $('#oHist').style.display='';$('#oHist').innerHTML=(T.l||[]).map(e=>`<span class="${e.w===role?'me':'foe'}"><b>${nmOf(e.w)[0]}</b>${e.to?'⏱':e.g+' '+(e.t||'')}</span>`).join('');
 if(T.k!==tgSeenK){const wasK=tgSeenK;if(wasK>=0&&T.k>0)sfx('click');tgSeenK=T.k;try{tgArisOn(T,ov,mine&&pl,sg,wasK>=0&&T.k>0)}catch(e){}}
 if(ov&&lastFin!==rKey){lastFin=rKey;try{ARIS.tugMove({neutral:true,tier:'blazing',n:nmOf(ov),d:0})}catch(e){}if(ov===role){sfx('fanfare');burst(['🪢','🏆','✨'],24)}else{sfx('buzz');shake()}}
 let msg='';
 if(over){const win=R.winner===role,id=code+'_'+R.ts+'_'+(R.mid||0);if(recId!==id){recId=id;try{ARIS.tugWin(nmOf(R.winner),nmOf(R.winner===role?opp:role))}catch(e){}famRecord(nmOf(role),nmOf(opp),win);if(win&&typeof unlock==='function')try{unlock('rival')}catch(e){}if(win&&onBragOK(nmOf(role),nmOf(opp)))try{const o1={name:nmOf(opp),tc:0,big:(sc[role]||0)+'–'+(sc[opp]||0),meta:(MN[R.cfg.mode]||'Clash Online')+' · vs '+nmOf(opp)+' · '+famLine(nmOf(role),nmOf(opp)),share:'🌐 I won a Clash Online match against '+nmOf(opp)+' in MindStrike 2 Nexus! Rematch?'};setTimeout(()=>{try{ARIS.bragWin('online',o1)}catch(e){}},1800)}catch(e){}}
  msg=(win?'🏆 VICTORY':'💀 DEFEAT')+'<br><small>Ropes '+(sc[role]||0)+' – '+(sc[opp]||0)+'</small><br><small>Family record: '+famLine(nmOf(role),nmOf(opp))+'</small>'}
 else if(ov)msg=(ov===role?'🏆 You win the rope!':nmOf(ov)+' wins the rope.')+'<br><small>'+T.m+'<br>Next rope starting…</small>';
 else msg=(mine?'👇 Your pull! Tap a guess':nmOf(R.turn)+' is thinking… 🤔')+'<br><small>'+(T.m||'')+'</small>';
 $('#oMsg').innerHTML=msg;
 const busy=sentTk===R.tk&&role==='g',can=pl&&net&&mine&&!busy;$('#oStrike').textContent='🪢 PULL';$('#oStrike').disabled=!can;$('#oNum').disabled=!can;$('#oStrike').style.display=over?'none':'';$('#oNum').style.display=over?'none':'';
 {const kb=$('#oKpGo');if(kb){kb.textContent='🪢 PULL';$$('#okp button').forEach(b=>b.disabled=!can);$('#okp').style.display=over?'none':''}}
 $('#oRe').style.display=over&&role==='h'?'':'none';if(over&&role==='g')$('#oMsg').innerHTML+='<br><small>The host will start the next match…</small>';tickUi()}
// ---- actions ----
function strike(){if(!R||!net||(R.st!=='play'&&R.st!=='set'))return;const g=parseInt($('#oNum').value,10),c=R.cfg,tg=c.mode==='tug'&&R.tg,rg=tg?{lo:tg.lo,hi:tg.hi}:RG();
 if(tg&&(tg.ov||R.turn!==role||R.st!=='play'))return;
 if(isNaN(g)||g<rg.lo||g>rg.hi){$('#oMsg').textContent='Enter a number from '+rg.lo+' to '+rg.hi+'.';sfx('buzz');return}
 $('#oNum').value='';sfx('click');
 if(R.st==='set'){if(sealKey===rKey)return;sealKey=rKey;doSeal(g);return}
 if(c.mode==='swap'){myK++;F.D.set(ref('rooms/'+code+'/gs/'+role),{n:R.rd,k:myK,g}).catch(()=>{});render();return}
 if(role==='h'){if(c.mode==='tug'){const a=tgArm;tgArm=0;tugPlay('h',g,a)}else evalGuess('h',g)}else{myK++;if(c.mode==='turn'||c.mode==='tug')sentTk=R.tk;const o={n:R.rd,k:myK,g};if(c.mode==='tug'){o.s=tgArm?1:0;tgArm=0}F.D.set(ref('rooms/'+code+'/in/g'),o).catch(()=>{});render()}}
async function leave(msg){if(left)return;left=true;ended=true;clearTimeout(timer);clearTimeout(tt);clearTimeout(dt);clearInterval(tick);if(unsub){unsub();unsub=null}if(conn){conn();conn=null}
 try{if(F&&code){F.D.onDisconnect(ref('rooms/'+code+'/pres/'+role)).cancel().catch(()=>{});if(role==='h')await F.D.remove(ref('rooms/'+code));else if(role==='g')await F.D.update(ref('rooms/'+code),{guest:null,'pres/g':null})}}catch(e){}
 if(wl){try{wl.release()}catch(e){}wl=null}
 away=false;net=true;fbOn=true;role='';code='';R=null;netUi();showP('oMenu');home();if(msg)setTimeout(()=>toast(msg),400)}
async function share(){const url=location.origin+location.pathname+'#room='+code,text='Join my MindStrike 2 Nexus room! Code: '+code;
 try{if(navigator.share)await navigator.share({title:'MindStrike 2: Nexus',text,url});else{await navigator.clipboard.writeText(text+' '+url);toast('📋 <b>Invite copied</b>')}}catch(e){}}

$('#oCreateT').onclick=()=>create('turn');$('#oCreateR').onclick=()=>create('race');$('#oCreateS').onclick=()=>create('swap');$('#oCreateG').onclick=()=>create('tug');const roomFrom=v=>{v=(v||'').trim();if(/ch=/i.test(v)){err('Challenges are retired. Ask your friend for a live room code.');return null}const m=/room=([A-Za-z0-9]{4,6})/i.exec(v);return(m?m[1]:v.replace(/[^A-Za-z0-9]/g,'').slice(0,6)).toUpperCase()};
$('#oJoin').onclick=()=>{const c=roomFrom($('#oCode').value);if(c!==null)join(c)};
$('#oCode').oninput=()=>{const m=/room=([A-Za-z0-9]{4,6})/i.exec($('#oCode').value);if(m)$('#oCode').value=m[1].toUpperCase()};
$('#oCode').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#oJoin').click()}};
['oFamPop','oOptPop'].forEach(id=>{const q=$('#'+id);q.addEventListener('click',e=>{if(e.target===q||e.target.dataset.close)q.classList.remove('on')})});$('#oFamB').onclick=()=>{$('#oFamPop').classList.add('on');sfx('click')};$('#oOptB').onclick=()=>{optUI();$('#oOptPop').classList.add('on');sfx('click')};$('#oLad').onclick=()=>{OPT.lad=OPT.lad?0:1;LS.set('ms_oopt',OPT);optUI();sfx('click')};$('#oPwT').onclick=()=>{OPT.pw=OPT.pw?0:1;LS.set('ms_oopt',OPT);optUI();sfx('click')};
$('#oStart').onclick=()=>{sfx('click');startRound(1)};$('#oSurge').onclick=()=>{if(!R||R.cfg.mode!=='tug'||!R.tg||R.tg.ov||R.turn!==role||!((R.tg.s||{})[role]>0))return;sfx('click');tgArm=tgArm?0:1;render()};$('#oShare').onclick=share;$('#oStrike').onclick=strike;if(typeof keypad==='function')keypad($('#okp'),$('#oNum'),()=>strike(),'oKpGo');
$('#oNum').addEventListener('keydown',e=>{if(e.key==='Enter')strike()});
$('#oRe').onclick=()=>{sfx('click');upd({scores:{h:0,g:0},relics:null}).then(()=>startRound(1))};
$('#oLeave').onclick=()=>{if(confirm('Leave the match?'))leave()};$('#oLeave2').onclick=()=>leave();
$('#oBack').onclick=()=>{if(code)leave();else home()};
addEventListener('offline',applyNet);addEventListener('online',applyNet);document.addEventListener('visibilitychange',()=>{if(code&&!left)wake()});
const hj=()=>{const m=/^#room=([A-Za-z0-9]{4,6})/.exec(location.hash);if(!m)return;const c=m[1].toUpperCase();history.replaceState(null,'',location.pathname+location.search);setTimeout(()=>{openOnline();$('#oCode').value=c},1300)};
hj();addEventListener('hashchange',hj);
window.msFb=async()=>{const f=await fb();return{F:f,uid}};window.msWhy=why;
})();
