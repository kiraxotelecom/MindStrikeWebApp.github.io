
/* v107: SEASONAL MARATHON, rebuilt. Global schedule (East Africa Time): every cycle is 30 days = 20 days LIVE + 10 days INTERMISSION, so a new marathon never starts until 10 days after the last one ended. The game type rotates every cycle (light > duel > code > tower > oracle > gaunt), so it is not always guessing battles. Theme/name follows the calendar month the event starts in. Harder trials, 8 milestones up to a huge Grand Prize, 6 quests. State: PRO.sev {id:'c<n>',v,mp,s:{stage:stars},ms:{claimed},q:[],dd:{d,n},dy,sk,seen,end}; trophies in PRO.str. Unclaimed rewards are auto-delivered when the event ends. Legacy v105 states ('YYYY-M') are paid out with the old table. To retune: EPOCH/LEN/GAP, GM (score benchmarks per mini game), MS (rewards), QP (quests). */
(function(){
const FOE=['RUNNER KIRABOS','WARDEN ASANTEL','CAPT. IMRANOR','SCOUT ELIJAHEM','HUNTER ELIJAKOS','KEEPER KIRABEL','PIPER NANOZI','RANGER ASANTOR','BARD IMRANAX','SENTRY KIRABAX','MARSHAL ASANTIX','ACE ELIJARIX','TITAN KIRABTEP','WITCH NAMUDDU','KNIGHT IMRANOS','DASHER ELIJAHNOR','JESTER KIRABOR','QUEEN NANOZI','LORD IMRANDAR','SAGE ASANTUN'];
const TRK={ambush:'Ambush — he starts 20 points ahead and gets a full set of swings in the shield phase.',sand:'Sandstorm — your temperature hint vanishes every 3rd round, even inside the shield phase.',raid:'Raid — every round he wins steals 3 of your points, and every shield he breaks steals 30 of your damage.'};
const A=(e,n,tag,a,b,boss,tr,st)=>({e,n,tag,a,b,boss,tr,st:st.split('|')});
const SEA=[
A('🎆','Midnight Marathon','Race the clock to the stroke of midnight.','#ffd45a','#3a1a6b','THE MIDNIGHT TITAN','ambush','Eve Gate|Confetti Alley|Sparkler Bridge|Champagne Cellar|Clocktower Climb|Ballroom Brawl|Rooftop Rush|Fireworks Field|Final Minute|Midnight Throne'),
A('💘','Heartstrike Festival','Hearts are racing and so are the rivals.','#ff7aa8','#5a0f36','THE HEARTBREAKER','raid','Rose Garden|Love Letter Lane|Candy Bridge|Chocolate Fountain|Velvet Ballroom|Lantern Pier|Cupid’s Arcade|Sweetheart Summit|Crimson Gate|Heartbreak Keep'),
A('🌸','Blossom Rush','Sprint through the orchard before the petals fall.','#ff9ccf','#3d1450','THE THORN QUEEN','sand','Petal Path|Orchard Gate|Dewdrop Bridge|Bee Meadow|Willow Falls|Lantern Grove|Kite Hill|Pollen Storm|Thorn Maze|Thorn Queen’s Court'),
A('🌧️','Monsoon Run','Storm clouds gather. Keep your footing.','#6ed0ff','#0b2a55','THE STORM SERPENT','raid','Puddle Lane|Umbrella Market|River Bend|Thunder Bridge|Mudslide Pass|Rainforest Roots|Flood Gate|Lightning Ridge|Eye of the Storm|Serpent’s Lair'),
A('☀️','Sunfire Trials','Cross the blazing sands to the Sun Tyrant.','#ffb23a','#5a1a06','THE SUN TYRANT','sand','Dawn Gate|Gold Dunes|Mirage Market|Oasis Raid|Furnace Road|Solar Temple|Glass Canyon|Heatwave Pass|Zenith Stair|Tyrant’s Throne'),
A('🏖️','Tidal Rush','Ride the waves from shore to the deep.','#4fe3d6','#073a5a','THE TIDE KRAKEN','ambush','Shell Shore|Driftwood Dock|Coral Cove|Lighthouse Run|Smuggler’s Cave|Reef Race|Sunken Deck|Whirlpool Gate|Storm Surge|Kraken’s Maw'),
A('🎇','Firework Frenzy','Light the fuse and outrun the blast.','#ff6a5a','#2a1060','THE BIG BANG','ambush','Fuse Lane|Rocket Alley|Sparkler Square|Cannon Hill|Smoke Bridge|Lantern Parade|Powder Vault|Skyburst Tower|Finale Gate|Grand Finale'),
A('🌾','Harvest Moon','Reap the fields under a golden moon.','#f2c94c','#3a2a06','THE SCARECROW LORD','raid','Barley Gate|Windmill Road|Hay Maze|Cider Press|Moonlit Meadow|Granary Heist|Crow Hill|Lantern Barn|Pumpkin Patch|Scarecrow Throne'),
A('🍂','Falling Leaves','Chase the wind through the autumn woods.','#ff8a3c','#3a1406','THE AUTUMN WRAITH','sand','Maple Gate|Acorn Alley|Leaf Pile Bridge|Misty Orchard|Foxfire Path|Cider Hollow|Rustwood Ridge|Gale Pass|Ember Glade|Wraith’s Hollow'),
A('🎃','Haunted Hollows','Lanterns flicker. Something is counting.','#ff8a1f','#1d0a2e','THE HOLLOW KING','ambush','Cobweb Gate|Lantern Lane|Crooked Bridge|Bone Orchard|Whisper Crypt|Witch’s Kitchen|Graveyard Shift|Ghost Train|Moonlit Spire|Hollow King’s Keep'),
A('🌨️','Frostfall Expedition','Climb the glacier to the Frost Wyrm’s nest.','#9fe3ff','#0a1e45','THE FROST WYRM','raid','Basecamp|Snowdrift Trail|Icicle Bridge|Aurora Ridge|Whiteout Pass|Frozen Falls|Glacier Cave|Blizzard Gate|Wyrm’s Nest|Wyrm’s Crown'),
A('🎄','Starlit Solstice','The longest night, the biggest prizes.','#ff6b6b','#0b3a2a','THE SOLSTICE GIANT','sand','Tinsel Gate|Gingerbread Row|Bell Bridge|Candle Cellar|Snow Globe Square|Sleigh Run|Star Tower|Wreath Pass|Midwinter Eve|Giant’s Hall')];
/* ---- schedule ---- */
const EAT=3*36e5,DAY=864e5,LEN=20,GAP=10,CYC=(LEN+GAP)*DAY,EPOCH=Date.UTC(2026,10,14)-EAT;
const mod=(a,b)=>((a%b)+b)%b;
const ph=(t)=>{t=t==null?Date.now():t;const n=Math.floor((t-EPOCH)/CYC),st=EPOCH+n*CYC,en=st+LEN*DAY;return{n,st,en,nx:st+CYC,live:t<en}};
const aid=()=>{const p=ph();return p.live?'c'+p.n:null};
const evOf=id=>id[0]==='c'?SEA[new Date(EPOCH+(+id.slice(1))*CYC+EAT).getUTCMonth()]:SEA[+id.split('-')[1]-1];
/* ---- game types (rotation) ---- */
const ROT=['light','duel','code','tower','oracle','gaunt'],tyOf=id=>ROT[mod(+id.slice(1),ROT.length)];
const TL={duel:['⚔️','BATTLE MARATHON','Beat a fresh rival in every trial'],light:['⚡','LIGHTNING SPRINT','Chain right guesses while the clock shrinks'],code:['🔐','VAULT HEIST','Crack the 3-digit vault codes'],tower:['🗼','TOWER CLIMB','Climb floors and draft relics'],oracle:['🔮','ORACLE TRIALS','Solve the number patterns'],gaunt:['🏃','NON-STOP GAUNTLET','12 rounds, no breaks, powers never refill']};
/* bm = a very strong run, mx = practical ceiling (0 = no ceiling). Estimates: retune here after play-testing. */
const GM={light:{bm:360,mx:0},code:{bm:300,mx:560},tower:{bm:310,mx:0},oracle:{bm:310,mx:700},gaunt:{bm:360,mx:670}};
const TRIAL=[.10,.17,.24,.32,.41,.51,.61,.73,.86,1.0];
/* ---- rewards: 8 milestones, last one is the Grand Prize ---- */
const MS=[[150,{c:1500,inv:{pack:1}}],[400,{c:3000,g:3,inv:{'x:SCAN':3}}],[800,{c:5000,g:5}],[1300,{c:8000,g:8,inv:{tome:1,bane:1}}],[1900,{c:12000,g:12,inv:{mag:1,pack:3}}],[2600,{c:18000,g:20,inv:{phx:3}}],[3200,{c:28000,g:35,inv:{tome:2,bane:2}}],[3800,{c:60000,g:100,inv:{phx:5,tome:5,pack:5},gp:1}]];
const OLD_MS=[[80,{c:250,inv:{pack:1}}],[200,{c:400,inv:{'x:SCAN':2}}],[380,{c:600,g:2}],[600,{c:800,inv:{tome:1,bane:1}}],[900,{c:1200,g:3}],[1300,{c:1600,inv:{mag:1,pack:2}}],[1800,{c:2200,g:5}],[2400,{c:3500,g:10,inv:{phx:2,tome:2},gp:1}]];
const PREM=['ps:diamond','ps:k_crystal','pm:ring','pm:vigil','pm:eagle'],prem=()=>PREM.find(k=>!(PRO.own&&PRO.own[k]));
const QP=[['win','Clear {t} Marathon trials',10,200,2500,3],['star','Earn {t} ⭐ on the Marathon Map',20,350,5000,6],['two','Earn ⭐⭐ or better on {t} trials',6,300,4000,5],['three','Earn a perfect ⭐⭐⭐ on {t} trials',3,450,7000,8],['streak','Clear {t} trials in a row without a defeat',5,300,4500,5],['days','Compete on {t} different days',10,350,5000,6],['runs','Finish {t} trial attempts',40,250,3000,3],['boss','Defeat {boss}',1,500,9000,15]];
function shuf(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function cfg(id){const E=evOf(id),ty=tyOf(id),r=mul(seed('sev'+id)),foe=shuf(FOE,r);let st;
 if(ty==='duel'){const HI=[30,40,50,60,70,80,90,100,100,100],T=[30,35,40,45,50,55,60,70,80,100],PE=['Calculator','Psycho','Gambler','Calculator','Psycho','Prime','Psycho','Prime','Psycho','Prime'],MP=['jack','rush','primes','lean'];
  st=HI.map((hi,i)=>{const boss=i===9,t=T[i],g=i%3,hd=i<3?0:i<5?5:i<8?10:15;return{n:E.st[i],hi,t,boss,d:i<4?'Medium':'Hard',pers:PE[i],foe:boss?E.boss:foe[i],mut:boss?'armor':i<1?'':MP[Math.floor(r()*MP.length)],a:i>=7?-1:(i>=4&&r()<.5?-1:0),head:boss&&E.tr==='ambush'?20:hd,ob:g===0?['blaze',i<3?2:i<7?3:4]:g===1?['lead',Math.max(8,Math.floor(t*.4))]:['clean',0]}})}
 else{const M=GM[ty],r5=v=>Math.round(v/5)*5;
  st=TRIAL.map((f,i)=>{const t=r5(M.bm*f);let s2=r5(t*1.12),s3=r5(t*1.25);if(M.mx){s2=Math.min(s2,Math.max(t+5,r5(M.mx*.9)));s3=Math.min(s3,Math.max(s2+5,r5(M.mx*.97)))}return{n:E.st[i],boss:i===9,k:ty,t,s2,s3,foe:i===9?E.boss:E.st[i]}})}
 const q=shuf(QP.slice(0,7),r).slice(0,5).concat([QP[7]]).map(([k,n,t,m,c,g])=>({k,n:n.replace('{t}',t).replace('{boss}',E.boss),t,mp:m,c,g,p:0,cl:0}));
 return{id,E,ty,st,q}}
let C=null;const cur=()=>{const id=aid();if(!id)return null;if(!C||C.id!==id)C=cfg(id);return C};
function trophy(id){PRO.str=PRO.str||[];if(!PRO.str.some(x=>x.id===id)){const E=evOf(id);PRO.str.push({id,e:E.e,n:E.n})}}
/* pays one milestone; returns the reward text */
function payMs(s,m,E){const o=m[1].gp?prem():0,t=grant({c:cx(m[1].c),inv:m[1].inv,own:o?[o]:[]});if(m[1].g)gems(m[1].g,E.n);let x=t+(m[1].g?' · 💎 '+m[1].g:'');if(m[1].gp){trophy(s.id);if(!o){gems(25,E.n+' grand prize');x+=' · 💎 25 bonus'}}return x}
function deliver(s){const E=evOf(s.id),tb=s.v?MS:OLD_MS,it=[];let n=0;tb.forEach((m,i)=>{if(!s.ms[i]&&s.mp>=m[0]){s.ms[i]=1;n++;it.push((m[1].gp?'🏆 Grand Prize: ':'🎁 Milestone '+(i+1)+': ')+payMs(s,m,E))}});
 (s.q||[]).forEach(q=>{if(!q.cl&&q.p>=q.t){q.cl=1;n++;const t=grant({c:cx(q.c)});if(q.g)gems(q.g,E.n);it.push('📜 '+q.n+': '+t+(q.g?' · 💎 '+q.g:''))}});
 if(n){const h=PRO.svh=PRO.svh||[];h.unshift({id:s.id,e:E.e,n:E.n,mp:s.mp,it,t:Date.now(),seen:0});h.length=Math.min(h.length,6);LS.set('ms_pro',PRO);setTimeout(()=>toast(`${E.e} <b>${E.n} ended</b><br><small>${n} unclaimed reward${n>1?'s were':' was'} delivered to you</small>`),3200)}}
function settle(s){deliver(s);s.end=1;LS.set('ms_pro',PRO)}
function roll(){const a=aid();let s=PRO.sev;
 if(!a){if(s&&s.id&&!s.end)settle(s);return s}
 if(s&&s.id===a)return s;const first=!s;if(s&&s.id&&!s.end)deliver(s);const c=cfg(a);C=c;PRO.sev={id:a,v:107,mp:0,s:{},ms:{},q:c.q,dd:{d:'',n:0},dy:0,sk:0,seen:0};LS.set('ms_pro',PRO);
 if(!first)setTimeout(()=>toast(`${c.E.e} <b>NEW MARATHON</b><br><small>${c.E.n} is live — ${TL[c.ty][1].toLowerCase()}!</small>`),2600);return PRO.sev}
function addMP(n){const s=roll(),b=s.mp;s.mp+=n;LS.set('ms_pro',PRO);const k=MS.filter(m=>b<m[0]&&s.mp>=m[0]).length;if(k)setTimeout(()=>toast(`${cur().E.e} <b>MILESTONE REACHED</b><br><small>${k>1?k+' rewards':'A reward'} waiting in the Marathon</small>`),2200)}
function qv(k,n,mx){roll().q.forEach(q=>{if(q.k!==k||q.cl||q.p>=q.t)return;q.p=Math.min(q.t,mx?Math.max(q.p,n):q.p+n);if(q.p>=q.t)setTimeout(()=>toast(`📜 <b>MARATHON QUEST COMPLETE</b><br><small>${q.n} — claim it in the Marathon</small>`),1600)})}
const fx=n=>{burst(['🪙','✨','🎁'],n);sfx('powerup')};
const refresh=()=>aid()?svUI():brUI();
function claimMs(i){const s=roll(),m=MS[i],E=cur().E;if(s.ms[i]||s.mp<m[0])return;s.ms[i]=1;const t=payMs(s,m,E);
 toast(`${m[1].gp?'🏆':E.e} <b>${m[1].gp?'GRAND PRIZE':'MILESTONE'}</b><br><small>${t}</small>`);fx(m[1].gp?60:22);refresh();profUI()}
function claimQ(i){const s=roll(),q=s.q[i];if(!q||q.cl||q.p<q.t)return;q.cl=1;const t=grant({c:cx(q.c)});if(q.g)gems(q.g,'Marathon quest');addMP(q.mp);toast(`✅ <b>QUEST REWARD</b><br><small>${t}${q.g?' · 💎 '+q.g:''} · +${q.mp} ${cur().E.e}</small>`);fx(18);refresh();profUI()}
/* day counter + streak bookkeeping shared by every game type */
function dayTick(s){const dd=s.dd;if(dd.d!==today()){dd.d=today();dd.n=0;s.dy=(s.dy||0)+1;qv('days',s.dy,1)}return dd}
function lost(){const s=roll();dayTick(s);s.sk=0;qv('runs',1);LS.set('ms_pro',PRO)}
function award(i,stars){const s=roll(),C=cur(),E=C.E,N=C.st[i],old=s.s[i]||0,first=!old,gain=Math.max(0,stars-old);let coins=cx(gain*(60+25*i)),mp=gain*(15+6*i),note='';
 if(N.boss&&first){coins+=cx(1500);mp+=100;gems(10,E.n+' boss');note+=`<br>🏴 ${E.boss} defeated · +${cx(1500)} 💰 · +10 💎`}
 const dd=dayTick(s);if(dd.n<4){dd.n++;mp+=25;note+=`<br>🔥 Daily bonus +25 ${E.e} (${dd.n}/4 today)`}
 if(stars>old)s.s[i]=stars;PRO.gold+=coins;s.sk=(s.sk||0)+1;qv('runs',1);qv('win',1);qv('star',gain);qv('streak',s.sk,1);if(stars>=2)qv('two',1);if(stars>=3)qv('three',1);if(N.boss)qv('boss',1);addMP(mp);LS.set('ms_pro',PRO);
 return{coins,mp,gain,note}}
/* ---- battle type (duel) ---- */
function evOpts(i){const C=cur(),E=C.E,N=C.st[i],D=Object.assign({},DIFF[N.d],{name:E.n.toUpperCase()});D.hi=N.hi;if(N.a)D.att=Math.max(2,D.att+N.a);
 return{mode:'AI',d:N.d,m:'Camp',D,M:{t:N.t,time:MATCH.Camp.time,label:N.boss?'BOSS · '+E.boss:'STAGE '+(i+1)},pers:N.pers,names:[S.n1||'LEGIONARY',N.foe],
 cf:{k:'ev'+C.id+'_'+i,ev:1,eid:C.id,ri:0,ni:i,ob:N.ob,rn:E.n,nn:N.n,boss:N.boss,fin:0,bn:N.boss?E.boss:'',bs:N.boss?E.boss:'',ly:N.boss?1:0,mut:N.mut,head:N.head||0,tr:N.boss?E.tr:'',
 win:[E.e+' The marathon is mine!',E.e+' Run faster, challenger!','🏁 Not even close…'],lose:[E.e+' Impressive… for now.','😤 You win this lap.',E.e+' I will be back.']}}}
function evBrief(i){const C=cur();if(!C)return;const E=C.E,N=C.st[i],old=roll().s[i]||0;camp.gr=null;camp.sel=null;camp.ev=i;let L;
 if(C.ty==='duel'){const o=evOpts(i),D=o.D,c=o.cf,mu=N.mut&&MUT.find(m=>m[0]===N.mut);
  L=[`🎯 First to <b>${N.t}</b>${N.boss?` — then <b>${E.boss}’s</b> shield phase`:''}`,`🔢 Range <b>1–${D.hi}</b> · <b>${Math.max(2,D.att-(N.mut==='lean'?1:0))}</b> attempts`];
  if(mu)L.push(`${mu[1]} <b>${mu[2].replace(' WEEK','')}</b> — ${mu[3]}`);if(c.head)L.push(`🏁 ${N.foe} starts <b>${c.head}</b> points ahead`);if(N.pers==='Gambler')L.push('🎲 Takes risky, reckless guesses');if(N.boss)L.push(`⚔️ <b>Signature:</b> ${TRK[E.tr]}`);
  L.push(`⭐ <b>Star goal:</b> ${objDesc(c.ob)}`)}
 else{const T=TL[C.ty];L=[`${T[0]} <b>${T[1]}</b> — ${T[2]}`,`⭐ Score <b>${N.t}</b>+ in one run`,`⭐⭐ Score <b>${N.s2}</b>+`,`⭐⭐⭐ Score <b>${N.s3}</b>+`];if(N.boss)L.push(`👹 <b>${E.boss}</b> guards this trial — the hardest targets of the marathon`)}
 L.push(`${E.e} Each new ⭐ pays <b>+${15+6*i}</b> points and <b>${cx(60+25*i)}</b> 💰${N.boss?` · first boss clear: +100 points, +${cx(1500)} 💰, +10 💎`:''}`,`<small>${C.ty==='duel'?'⭐ win · ⭐ goal · ⭐ no powers':'Stars are for your best run'}${old?' — your best: '+'⭐'.repeat(old)+'☆'.repeat(3-old):''} · free of Conquest tickets</small>`);
 $('#cbT').innerHTML=`${N.boss?'👹':E.e} ${N.n}<br><small style="letter-spacing:.05em">${E.n} · ${C.ty==='duel'?'vs '+N.foe:TL[C.ty][1]}</small>`;$('#cbB').innerHTML=L.map(l=>`<div>${l}</div>`).join('');$('#cbrief').classList.add('on')}
function evStart(i){const C=cur();if(!C)return;if(C.ty!=='duel')return evMini(i);const o=evOpts(i),E=C.E;setup.lastOpts=o;if(launch()===false)return;$('#cbrief').classList.remove('on');setTimeout(()=>{if(G&&G.cf&&G.cf.ev)toast(`${o.cf.boss?'👹':E.e} <b>${o.names[1]}</b><br><small>“${pick(o.cf.win)}”</small>`)},700)}
function evEnd(win){const c=G.cf,s=roll(),a=aid(),i=c.ni,E=evOf(c.eid);if(!a||c.eid!==a)return{html:`<br><b>${E.e} Marathon</b><br><small>That marathon has ended, so no rewards this time.</small>`};
 const C=cur(),N=C.st[i],t0=G.st[0];let h=`<br><b>${E.e} ${E.n} · ${N.n}</b>`;
 if(!win){lost();return{html:h+`<br><small>Defeated — try again. ⭐ win · ⭐ star goal · ⭐ no powers<br>Goal: ${objDesc(c.ob)}</small>`}}
 const cb=objCheck(G,c.ob,true),np=!G.powUsed,stars=1+(cb?1:0)+(np?1:0),R=award(i,stars);
 return{html:h+`<br><span class="vstars">${'⭐'.repeat(stars)}${'☆'.repeat(3-stars)}</span>${R.gain?` · <b>+${R.coins} 💰</b>`:' · no new stars'} · <b>+${R.mp} ${E.e}</b><br><small>⭐ win ✓ · ⭐ ${objDesc(c.ob)} ${cb?'✓':'✗'} · ⭐ no powers ${np?'✓':'✗'}</small>${R.note}`}}
/* ---- mini-game types ---- */
function evMini(i){const C=cur(),N=C.st[i],M=MINI.find(m=>m.k===N.k);if(!M)return;$('#cbrief').classList.remove('on');const o=M.rk;M.rk=-1;try{startMini(N.k)}finally{M.rk=o}if(X&&X.k===N.k&&!X.abandon){X.ev={eid:C.id,ni:i};if(X.k==='tower')try{twIntro()}catch(e){}}}
const btnA=$('#mgAgain'),btnH=$('#mgHub'),tA=btnA.textContent,tH=btnH.textContent;
function miniDone(x){const ev=x.ev,a=aid(),E=evOf(ev.eid),box=h=>$('#mgRB').insertAdjacentHTML('beforeend',`<div style="text-align:left;margin-top:8px;padding-top:8px;border-top:1px solid #ffffff33">${h}</div>`);
 if(!a||ev.eid!==a){box(`<b>${E.e} Marathon</b><br><small>That marathon has ended, so no rewards this time.</small>`);return}
 const C=cur(),N=C.st[ev.ni],sc=x.score,stars=sc>=N.t?1+(sc>=N.s2?1:0)+(sc>=N.s3?1:0):0;
 btnA.dataset.ev=ev.ni;btnA.textContent='🔁 RETRY TRIAL';btnH.dataset.ev='1';btnH.textContent='🏁 MARATHON';
 if(!stars){lost();box(`<b>${E.e} ${N.n}</b><br>Score <b>${sc}</b> — you need <b>${N.t}</b> for the first ⭐.<br><small>⭐ ${N.t} · ⭐⭐ ${N.s2} · ⭐⭐⭐ ${N.s3}</small>`);return}
 const R=award(ev.ni,stars);
 box(`<b>${E.e} ${E.n} · ${N.n}</b><br><span class="vstars">${'⭐'.repeat(stars)}${'☆'.repeat(3-stars)}</span>${R.gain?` · <b>+${R.coins} 💰</b>`:' · no new stars'} · <b>+${R.mp} ${E.e}</b><br><small>⭐ ${N.t} ${sc>=N.t?'✓':'✗'} · ⭐⭐ ${N.s2} ${sc>=N.s2?'✓':'✗'} · ⭐⭐⭐ ${N.s3} ${sc>=N.s3?'✓':'✗'}</small>${R.note}`)}
const _me=mgEnd;mgEnd=function(){const pre=X&&X.fin,r=_me.apply(this,arguments);if(X&&X.fin&&!pre){if(X.ev){try{miniDone(X)}catch(e){console.error(e)}}else{delete btnA.dataset.ev;delete btnH.dataset.ev;btnA.textContent=tA;btnH.textContent=tH}}return r};
const _ag=btnA.onclick,_hb=btnH.onclick;
btnA.onclick=function(e){const d=this.dataset.ev;if(d!=null&&d!==''&&aid()){sfx('click');$('#mgRes').classList.remove('on');evMini(+d);return}return _ag&&_ag.apply(this,arguments)};
btnH.onclick=function(e){if(this.dataset.ev){sfx('click');$('#mgRes').classList.remove('on');home();svOpen();return}return _hb&&_hb.apply(this,arguments)};
/* ---- UI ---- */
function left(){const p=ph(),ms=Math.max(0,(p.live?p.en:p.nx)-Date.now()),d=Math.floor(ms/DAY),h=Math.floor(ms%DAY/36e5),m=Math.floor(ms%36e5/6e4);return{d,txt:d>0?`${d}d ${h}h`:`${h}h ${m}m`}}
function cd(){const e=$('#svCd');if(!e)return;const l=left(),lv=!!aid();e.textContent=(lv?'⏳ Ends in ':'⏳ Next marathon in ')+l.txt;e.classList.toggle('hot',lv&&l.d<3)}
const rt=r=>[`💰 ${cx(r.c)}`,r.g?`💎 ${r.g}`:'',...Object.entries(r.inv||{}).map(([k,n])=>`${n}× ${nmOf(k)}`)].filter(Boolean).join(' · ');
const tcase=()=>(PRO.str||[]).map(x=>`${x.e} ${x.n}`).join(' · ');
function svUI(){const s=roll(),C=cur(),E=C.E,T=TL[C.ty],mp=s.mp,nx=MS.find(m=>mp<m[0]),pv=[0,...MS.map(m=>m[0])].filter(v=>v<=mp).pop(),pct=nx?(mp-pv)/(nx[0]-pv)*100:100,stars=Object.values(s.s).reduce((a,b)=>a+b,0),sc=$('#s-season');
 sc.style.setProperty('--sa',E.a);sc.style.setProperty('--sb',E.b);s.seen=1;LS.set('ms_pro',PRO);
 const row=(t,sb,btn,hl)=>`<div class="card" style="margin:0;display:flex;align-items:center;gap:10px${hl?';border-color:var(--sa)':''}"><div style="flex:1">${t}<br><small>${sb}</small></div>${btn}</div>`,bt=(a,i,ok,cl,w)=>`<button data-${a}="${i}" style="min-width:84px;padding:8px" ${ok&&!cl?'':'disabled'}>${cl?'✓':ok?'CLAIM':w}</button>`;
 const ms=MS.map((m,i)=>row(`<b>${m[1].gp?'🏆 GRAND PRIZE':'🎁 Milestone '+(i+1)}</b> · ${m[0]} ${E.e}`,rt(m[1])+(m[1].gp?' · 🏆 Trophy · ✨ premium cosmetic':''),bt('svm',i,mp>=m[0],s.ms[i],'🔒'),m[1].gp)).join('');
 const map=`<div class="mreg" style="align-self:center"><h3><span>${E.e} ${E.n.toUpperCase()}</span><span>⭐ ${stars}/30</span></h3><p>10 ${C.ty==='duel'?'stages':'trials'} · ${E.boss} waits at the end. Every new ⭐ earns ${E.e} points.</p><div class="mrow">`+C.st.map((N,i)=>{const v=s.s[i]||0,ok=i===0||(s.s[i-1]||0)>0;return `<button class="cn ${ok?'':'lk'} ${N.boss?'bs':''} ${v?'dn':''}" data-svs="${i}" ${ok?'':'disabled'} aria-label="${N.n}"><span>${N.boss?'👹':i+1}</span><small>${v?'⭐'.repeat(v)+'☆'.repeat(3-v):ok?'☆☆☆':'🔒'}</small></button>`}).join('')+`</div></div>`;
 const qs=s.q.map((q,i)=>row(`<b>${q.n}</b>`,`💰 ${cx(q.c)} · +${q.mp} ${E.e}${q.g?' · 💎 '+q.g:''}<div class="qb"><i style="width:${q.p/q.t*100}%"></i></div>${q.p}/${q.t}`,bt('svq',i,q.p>=q.t,q.cl,'…'))).join('');
 $('#svList').innerHTML=`<div class="svh"><div class="e">${E.e}</div><h2>${E.n.toUpperCase()}</h2><p>${E.tag}</p><p style="margin:-2px 0 8px"><b>${T[0]} ${T[1]}</b> · ${T[2]}</p><div class="cd" id="svCd"></div><div class="svb"><i style="width:${pct}%"></i></div><small>${E.e} <b>${mp}</b> / ${nx?nx[0]:MS[7][0]} points${nx?' to the next reward':' · every reward unlocked'}</small></div><h2 class="qh">🗺️ LIMITED-TIME MAP</h2>${map}<h2 class="qh">🎁 MARATHON REWARDS</h2>${ms}<h2 class="qh">📜 SEASON QUESTS</h2>${qs}<h2 class="qh">🏆 TROPHY CASE</h2><div class="card" style="margin:0"><small>${tcase()||'Claim the Grand Prize to earn a permanent trophy.'}</small></div><small class="bm-note">Each marathon lasts ${LEN} days, then the arena rests for ${GAP} days. The game type changes every time. Rewards you reached but forgot to claim are delivered automatically when it ends, and a 📬 notice on the home screen lists them until you tap it.</small>`;cd()}
function brUI(){const p=ph(),id='c'+(p.n+1),E=evOf(id),T=TL[tyOf(id)],sc=$('#s-season'),when=new Date(p.nx).toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
 sc.style.setProperty('--sa',E.a);sc.style.setProperty('--sb',E.b);const s=PRO.sev,pr=MS.map((m,i)=>`<div class="card" style="margin:0${m[1].gp?';border-color:var(--sa)':''}"><b>${m[1].gp?'🏆 GRAND PRIZE':'🎁 Milestone '+(i+1)}</b> · ${m[0]} ${E.e}<br><small>${rt(m[1])}${m[1].gp?' · 🏆 Trophy · ✨ premium cosmetic':''}</small></div>`).join('');
 $('#svList').innerHTML=`<div class="svh"><div class="e">💤</div><h2>INTERMISSION</h2><p>The arena is resting. Rewards from the last marathon have been delivered.</p><div class="cd" id="svCd"></div></div>${lastCard()}<h2 class="qh">🔜 UP NEXT</h2><div class="card" style="margin:0;text-align:center"><div style="font-size:2.2rem">${E.e}</div><b>${E.n.toUpperCase()}</b><br><small>${E.tag}</small><br><br><b>${T[0]} ${T[1]}</b><br><small>${T[2]}</small><br><small>Starts ${when}</small></div><h2 class="qh">🎁 PRIZES UP FOR GRABS</h2>${pr}<h2 class="qh">🏆 TROPHY CASE</h2><div class="card" style="margin:0"><small>${tcase()||'Claim the Grand Prize to earn a permanent trophy.'}</small></div><small class="bm-note">Marathons run ${LEN} days with a ${GAP}-day break between them, and the game type changes every time. Warm up on the mini games and stock up on powers.</small>`;cd()}
function svTile(){const b=$('#seasonBtn');if(!b)return;roll();const l=left();
 if(!aid()){const p=ph(),id='c'+(p.n+1),E=evOf(id),T=TL[tyOf(id)];b.style.setProperty('--sa',E.a);b.style.setProperty('--sb',E.b);b.innerHTML=`<i class="sv-e">💤</i><div><b>NEXT: ${E.n.toUpperCase()}</b><small>${T[0]} ${T[1]} · starts in ${l.txt}</small></div>`;return}
 const s=roll(),Cx=cur(),E=Cx.E,T=TL[Cx.ty],n=MS.filter((m,i)=>s.mp>=m[0]&&!s.ms[i]).length+s.q.filter(q=>q.p>=q.t&&!q.cl).length;b.style.setProperty('--sa',E.a);b.style.setProperty('--sb',E.b);
 b.innerHTML=`<i class="sv-e">${E.e}</i><div><b>${E.n.toUpperCase()}</b><small>⏳ ${l.txt} left · ${T[0]} ${T[1]} · ${E.e} ${s.mp}/${MS[7][0]}</small></div>${n?`<em class="bd" style="font-style:normal">${n}</em>`:!s.seen?`<em class="bd" style="font-style:normal;width:auto;padding:0 7px">NEW</em>`:''}`}
function svOpen(){refresh();go('s-season')}
window.svOpen=svOpen;window.evBrief=evBrief;window.evStart=evStart;
const _ce=campEnd;campEnd=function(w){return G&&G.cf&&G.cf.ev?evEnd(w):_ce.apply(this,arguments)};
const _cb=campBtns;campBtns=function(w){camp.evNext=null;const m=$('#mapB'),c=G&&G.cf;if(c&&c.ev){camp.next=null;const lv=c.eid===aid(),nx=w&&lv&&c.ni+1<cur().st.length?c.ni+1:null;camp.evNext=nx;$('#nextB').style.display=nx!=null?'':'none';m.style.display='';m.textContent=evOf(c.eid).e+' MARATHON';$('#again').textContent=w?'🔁 REPLAY FOR STARS':'FIGHT AGAIN';return}m.textContent='🗺️ CONQUEST MAP';return _cb.apply(this,arguments)};
const _pu=profUI;profUI=function(){const r=_pu.apply(this,arguments);try{svTile()}catch(e){}return r};
$('#seasonBtn').onclick=()=>{sfx('click');play('theme');svOpen()};
/* v116: the Marathon banner shows 2 days before a marathon starts, all through it, and 1 day after it ends. Rewards left unclaimed are delivered automatically (deliver) and listed in a 📬 notice on the home screen (PRO.svh) until the player taps it, so nothing is lost if the phone was away at the end. */
/* 2.0.24: shows 3 days before and hides as soon as the marathon ends (user request) */
const PRE=3*DAY,POST=0;
const lastCard=()=>{const h=(PRO.svh||[])[0];return h?`<h2 class="qh">📬 LAST MARATHON</h2><div class="card" style="margin:0"><b>${h.e} ${h.n}</b> · ${h.mp} ${h.e}<br><small>Delivered automatically:<br>${h.it.join('<br>')}</small></div>`:''};
function svVis(){const b=$('#seasonBtn');if(!b)return;const p=ph(),t=Date.now(),post=!p.live&&t<p.en+POST,pre=!p.live&&p.nx-t<=PRE;
 if(p.live||post||pre)b.style.removeProperty('display');else b.style.setProperty('display','none','important');
 if(post){const E=evOf('c'+p.n),h=(PRO.svh||[]).find(x=>x.id==='c'+p.n);b.style.setProperty('--sa',E.a);b.style.setProperty('--sb',E.b);b.innerHTML=`<i class="sv-e">🏁</i><div><b>${E.n.toUpperCase()} ENDED</b><small>${h?'Rewards delivered ✓ · ':''}next marathon in ${left().txt}</small></div>`}}
function mailUI(){let m=$('#svMail');if(!m){m=document.createElement('button');m.id='svMail';$('#seasonBtn').insertAdjacentElement('beforebegin',m);m.onclick=()=>{sfx('click');mailOpen()}}
 const h=(PRO.svh||[]).filter(x=>!x.seen);if(!h.length){m.style.display='none';return}m.style.display='';m.innerHTML=`<i class="sv-e">📬</i><div><b>${h[0].e} MARATHON REWARDS DELIVERED</b><small>${h[0].n} ended. Tap to see what you received.</small></div><em class="bd" style="font-style:normal">${h.length}</em>`}
function mailOpen(){const h=(PRO.svh||[]).filter(x=>!x.seen);$('#svMailB').innerHTML=h.map(x=>`<div style="margin-bottom:10px"><b>${x.e} ${x.n}</b> · ${x.mp} ${x.e}<br><small>${x.it.join('<br>')}</small></div>`).join('');$('#svMailPop').classList.add('on')}
$('#svMailOk').onclick=()=>{(PRO.svh||[]).forEach(x=>x.seen=1);LS.set('ms_pro',PRO);$('#svMailPop').classList.remove('on');mailUI();sfx('click')};
const _svt=svTile;svTile=function(){const r=_svt.apply(this,arguments);try{svVis();mailUI()}catch(e){}return r};
try{svTile()}catch(e){}
$('#svList').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;if(d.svs!=null){sfx('click');evBrief(+d.svs)}else if(d.svm!=null)claimMs(+d.svm);else if(d.svq!=null)claimQ(+d.svq)};
setInterval(()=>{try{svTile();cd()}catch(e){}},30000);try{svTile()}catch(e){}
})();
