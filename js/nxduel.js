/* MindStrike 2 Nexus — BOSS DUEL. Replaces the shield-layer boss phase in EVERY boss fight
   (quick matches, Conquest generals, world-map generals, 2-player). Pairs with nxduel.css.
   enterBoss() still plays the boss intro and music, then opens a 3D arena: Aris vs the boss of the world.
   ─ Each exchange both sides guess the secret; the CLOSER guess attacks (damage grows with closeness).
   ─ EXACT = critical; a new secret rolls in a range that shrinks around it (like the old shields did).
   ─ You see the boss's guess + arrow and he sees yours (fair). Your own guesses also give hot/cold.
   ─ Boss HP: Easy 120 · Medium 160 · Hard 220 (+30 per extra armour layer, −40 with Boss Bane).
   ─ PHASE 2 at 66%: ENRAGED, the world's signature attack unlocks. PHASE 3 at 33%: LAST STAND, he guesses
     sharper but your criticals hit 30% harder.
   ─ STRIKE METER: +1 per exchange won, +2 per critical; at 4 the FINISHER unlocks (slow-motion timing bar).
   ─ Your real power charges (G.pow) become moves, max 2 per exchange: SCAN halves your range · FOCUS charges = ⚡ DOUBLE STRIKE (2.0.10: two numbers, the closer counts; was: FOCUS shows the
     exact distance) · SHIELD = Guard (halve next hit) · RISK = Fury (×2 dealt, ×1.5 taken if he's closer) ·
     STEAL = Leech (heal half of what you deal) · JAM (he can't learn this exchange).
   ─ Gear: Scutum +10 HP per level · Gladius +5% damage per level and a wider Finisher zone.
   ─ Generals' tricks: ambush (free opening hit) · raid (he heals when he hits) · sand (hot/cold hidden every other exchange).
   ─ 2 players: they take turns against the boss, each with their own HP; whoever deals more damage wins the match.
   When the duel ends it calls the game's own finish(w), so rewards, quests and the cinematic ending run as before. */
(function(){
 /* painted battlefields per world (CraftPix battle backgrounds, 2.0.3); ice and cyber reuse a scene with a colour grade until they get their own */
 /* 2.0.15: Envato graveyard joins the dark Astral arenas */
 const ARENA={roman:['elven3','vamp1','vamp2','nsummer','elven1'],samurai:['nspring','forest2','nautumn','vamp4'],gold:['elven1','nautumn','vamp2','vamp1'],
  jungle:['forest4','nsummer','forest3','forest1','vamp4'],buganda:['forest3','nsummer','forest4','beach3','vamp4'],cyber:['city2','city3','city4','city1'],
  ice:['winterhol1','winterhol2','winterhol3','nwinter','vamp3'],astral:['elven2','nspring','vamp3','grave1','nwinter'],elementa:['forest1','nautumn','elven2','vamp4'],
  atlantis:['beach2','sea1','sea2','sea4','sea3']},
  ADARK=/^(vamp|city1|sea3|grave)/,AFRONT=/^(forest|elven)/,APIX=/^(war|city)/;
 /* three different scenes per fight (one per phase), shuffled each time; never opens on last fight's scene; the darkest one is kept for LAST STAND */
 function pickScenes(w){const pool=(ARENA[w]||ARENA.roman).slice();for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
  let last='';try{last=localStorage.getItem('nx_arena_'+w)||''}catch(e){}
  if(pool[0]===last&&pool.length>1)pool.push(pool.shift());
  const dk=pool.findIndex((x,i)=>i>0&&ADARK.test(x));if(dk>0&&!ADARK.test(pool[2]||'')){const d=pool.splice(dk,1)[0];pool.splice(Math.min(2,pool.length),0,d)}
  if(ADARK.test(pool[0])&&pool.length>2){const k=pool.findIndex(x=>!ADARK.test(x));if(k>0){const a=pool.splice(k,1)[0];pool.unshift(a)}}
  try{localStorage.setItem('nx_arena_'+w,pool[0])}catch(e){}
  const out=[pool[0],pool[1]||pool[0],pool[2]||pool[1]||pool[0]];out.forEach(a=>{const i=new Image();i.src=`img/arenas/${a}_bg.webp`;if(AFRONT.test(a)){const f=new Image();f.src=`img/arenas/${a}_fr.webp`}});return out}
 function paintScene(el,a){el.style.backgroundImage=`url(img/arenas/${a}_bg.webp)`;el.classList.toggle('px',APIX.test(a));const b=$('#ndBlur');if(b&&el.id!=='ndBlurX'){b.style.backgroundImage=`url(img/arenas/${a}_bg.webp)`}}
 function sceneTo(i){if(!D||!D.scn)return;const a=D.scn[Math.max(0,Math.min(2,i))],old=$('#ndScene');if(!old)return;
  const fr=$('#ndFront');if(fr)fr.style.backgroundImage=AFRONT.test(a)?`url(img/arenas/${a}_fr.webp)`:'none';
  if(old.dataset.a===a)return;const nw=doc.createElement('nd-scene');paintScene(nw,a);nw.dataset.a=a;nw.style.opacity='0';old.after(nw);old.removeAttribute('id');nw.id='ndScene';
  requestAnimationFrame(()=>requestAnimationFrame(()=>{nw.style.opacity='1'}));setTimeout(()=>old.remove(),900)}
 /* gear levels 6-10 count half in the duel (2.0.2) */const gEff=l=>l<=5?l:5+(l-5)/2;
if(typeof window.enterBoss!=='function')return;
const doc=document,$=s=>doc.querySelector(s),RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const g=n=>{try{return Function('return typeof '+n+'!=="undefined"?'+n+':undefined')()}catch(e){return undefined}};
const TEMP=[[.03,'blazing','🔥','#ff4d1a'],[.08,'hot','🌶️','#ff9a3c'],[.18,'warm','☀️','#e6c45a'],[.38,'cold','🌬️','#6fb3e0'],[2,'freezing','🧊','#a8e0ff']];
const AC={roman:'#ffb347',cyber:'#00e5ff',samurai:'#ff4a68',ice:'#8fe0ff',buganda:'#f2b705',gold:'#ffd45a',astral:'#c9a8ff',atlantis:'#53d0ff',jungle:'#8be04a',elementa:'#f78fff'};
const PROJ={roman:'🔱',cyber:'⚡',samurai:'🗡️',ice:'❄️',buganda:'🥁',gold:'🦂',astral:'☄️',atlantis:'🌊',jungle:'🌿',elementa:'⚗️'};
const MOVE={roman:['LEGION VOLLEY','next hit +50%'],ice:['DEEP FREEZE','a key is frozen'],gold:['SANDSTORM','hint hidden'],
 cyber:['GLITCH','hint scrambled'],samurai:['IAIDO','next strike ×2'],buganda:['WAR DRUMS','he heals'],astral:['ECLIPSE','range hidden'],
 atlantis:['RIPTIDE','hint hidden'],jungle:['AMBUSH','he strikes first'],elementa:['VOLATILE MIX','you burn 3 turns']};
const HPB={Easy:120,Medium:160,Hard:220},BDM={Easy:.8,Medium:1,Hard:1.2};
const POW=[['FOCUS','⚡','DOUBLE'],['SHIELD','🛡️','GUARD'],['RISK','🔥','FURY'],['HEAL','🧪','HEAL']];/* 2.0.24: LEECH removed (the potion already heals) */
const snd=(f,d,t,v)=>{try{tone(f,d,t,v)}catch(e){}},fx=n=>{try{sfx(n)}catch(e){}},vb=p=>{try{vib(p)}catch(e){}};
let D=null,root=null,tmr=0,D_SP=null,A_SP=null;
/* boss reactions: sprite animation when a placeholder sprite is mounted, otherwise the old SVG moods */
function bmood(m){if(D_SP){if(m==='hurt')D_SP.play('hurt');else if(m==='dead')D_SP.play('die',{hold:true});else if(m==='attack')D_SP.play('attack');else if(m==='idle'||m==='rage'||m==='smug')D_SP.play('idle');return}try{BZ.mood($('#ndBB'),m)}catch(e){}}

let RUSHW=null;/* ---- COMPANIONS (2.0.9, js/nxcomp.js): one helper per duel, two powers with limited uses, tapped on the keypad panel ---- */
const compOn=()=>{try{const c=window.NXCOMP&&NXCOMP.cur();return !!(c&&window.NXSP&&NXSP.has(c.key)&&D&&!D.pvp&&!D.preview)}catch(e){return false}};
let COMP_SP=null;
function compMount(){const old=doc.querySelector('#nxD nd-seer');if(old)old.remove();const ob=doc.querySelector('#nxD nd-cbar');if(ob)ob.remove();COMP_SP=null;compMenu(false);if(!compOn())return;
 const C=NXCOMP.cur(),w=doc.querySelector('#nxD nf-world');D.cp={};C.pw.forEach(x=>D.cp[x.id]=x.u);
 if(w){const el=doc.createElement('nd-seer');el.className='c-'+C.id;w.appendChild(el);COMP_SP=NXSP.mount(el,C.key)}
 compBar()}
/* SUMMON button (in the powers row) + the companion's menu with their two powers */
function compBtn(){if(!D||!D.cp||!compOn())return '';const C=NXCOMP.cur(),left=C.pw.reduce((n,x)=>n+(D.cp[x.id]||0),0);
 return `<button data-pw="COMP" class="comp ${doc.querySelector('#nxD nd-cbar')?'on':''}" ${!left||D.lock?'disabled':''}>${C.e}<small>SUMMON</small><em>${left}</em></button>`}
let COMP_T=0;
function compIn(){clearTimeout(COMP_T);const el=doc.querySelector('#nxD nd-seer');if(!el||el.classList.contains('in'))return;el.classList.add('in');
 try{const p=doc.createElement('nd-poof');el.appendChild(p);setTimeout(()=>p.remove(),700)}catch(e){}try{COMP_SP&&COMP_SP.play('jump',{then:'idle'})}catch(e){}}
function compOut(ms){clearTimeout(COMP_T);COMP_T=setTimeout(()=>{if(doc.querySelector('#nxD nd-cbar'))return;const el=doc.querySelector('#nxD nd-seer');if(el)el.classList.remove('in')},ms)}
/* last power used: a flying monster from the boss's side swoops in and gobbles the companion up (2.0.10) */
function compEat(){clearTimeout(COMP_T);COMP_T=setTimeout(()=>{const el=doc.querySelector('#nxD nd-seer'),w=doc.querySelector('#nxD nf-world');if(!el||!w||!D||D.done)return;
 const gone=()=>{const p=doc.createElement('nd-poof');p.className='gulp';el.appendChild(p);el.classList.add('eaten');setTimeout(()=>{el.remove();COMP_SP=null},650)};
 if(!(window.NXSP&&NXSP.has('tw_m4'))){gone();return}
 const m=doc.createElement('nd-chomp');w.appendChild(m);const S=NXSP.mount(m,'tw_m4');S.play('run',{loop:true});const C=NXCOMP.cur();
 try{info(`👾 <b>A boss monster gobbled up ${C?'the '+C.n.replace('THE ','').charAt(0)+C.n.replace('THE ','').slice(1).toLowerCase():'your companion'}!</b>`)}catch(e){}
 const a=m.animate([{left:'104%'},{left:'20%'}],{duration:900,easing:'cubic-bezier(.3,.1,.5,1)',fill:'forwards'});
 a.onfinish=()=>{S.play('attack',{rate:1.6});try{snd(180,.18,'sawtooth',.06)}catch(e){}setTimeout(()=>{gone();const g=doc.createElement('nd-gulp');g.textContent='GULP!';w.appendChild(g);setTimeout(()=>g.remove(),1100)},280);
  setTimeout(()=>{m.classList.add('back');S.play('run',{loop:true});m.animate([{left:'20%'},{left:'110%'}],{duration:800,easing:'ease-in',fill:'forwards'}).onfinish=()=>m.remove()},900)}},3200)}
function compMenu(open){const old=doc.querySelector('#nxD nd-cbar');if(!open){if(old)old.remove();return}if(old)return;const pad=root.querySelector('nf-pad');if(!pad)return;const bar=doc.createElement('nd-cbar');pad.prepend(bar);compBar()}
function compBar(){const bar=doc.querySelector('#nxD nd-cbar');if(!bar||!D||!D.cp)return;const C=NXCOMP.cur();if(!C)return;
 bar.innerHTML=`<nd-cn>${C.e} TALK TO ${C.n.replace('THE ','')}</nd-cn>`+C.pw.map(x=>`<button type="button" data-cpw="${x.id}" ${!D.cp[x.id]||D.lock||D.done?'disabled':''}>${x.e} ${x.n}<em>${D.cp[x.id]}</em></button>`).join('')+`<button type="button" class="cx" data-cpw="x" aria-label="Close">✕</button>`}
function compSay(t){const C=NXCOMP.cur(),b=doc.createElement('nd-seerbub');b.innerHTML=`${C?C.e:'🔮'} <b>${t}</b>`;const el=doc.querySelector('#nxD nd-seer');(el||doc.querySelector('#ndStage')).appendChild(b);setTimeout(()=>b.remove(),3400);
 try{snd(990,.12,'sine',.05);setTimeout(()=>snd(1320,.14,'sine',.04),120)}catch(e){}info(`${C?C.e:''} <b>${C?C.n.replace('THE ',''):''}:</b> ${t}`)}
function compUse(id){if(id==='x'){compMenu(false);compOut(1200);hud();return}if(!D||D.lock||D.done||!D.cp||!D.cp[id])return;compMenu(false);compIn();D.cp[id]--;Object.values(D.cp).some(v=>v>0)?compOut(4200):compEat();try{COMP_SP&&COMP_SP.play('attack',{rate:1.4})}catch(e){}const s=D.sec;
 if(id==='parity')compSay(`The secret is ${s%2?'ODD':'EVEN'}.`);
 else if(id==='half'){const mid=Math.floor((D.lo+D.hi)/2);if(s>mid)D.lo=mid+1;else D.hi=mid;compSay(`It lies in the ${s>mid?'TOP':'LOWER'} half: ${D.lo}–${D.hi}.`)}
 else if(id==='pin')compSay(`Its last digit is ${s%10<=4?'0 to 4':'5 to 9'}.`);
 else if(id==='mend'){const c=D.cur,amt=Math.min(D.mhp[c]-D.hp[c],Math.round(D.mhp[c]*.25));D.hp[c]+=amt;compSay(amt?`Mend: +${amt} HP.`:'You are already at full health.');if(amt)try{NXPFX.heal($('#ndA'))}catch(e){}
  try{const fl=$('#ndFx'),r=$('#ndA').getBoundingClientRect(),sf=fl.getBoundingClientRect(),d=doc.createElement('nf-dmg');d.className='heal';d.textContent='💚';d.style.cssText=`left:${r.left+r.width/2-sf.left}px;top:${r.top+r.height*.35-sf.top}px`;fl.appendChild(d);setTimeout(()=>d.remove(),1200)}catch(e){}}
 else if(id==='ward'){D.ward=1;compSay('A ward surrounds Aris. His next hit does nothing.');try{$('#ndA').classList.add('ndWard')}catch(e){}}
 else if(id==='volley'){compSay('Volley! 18 damage.');try{const fl=$('#ndFx'),src=doc.querySelector('#nxD nd-seer')||$('#ndA'),ra=src.getBoundingClientRect(),rb=$('#ndB').getBoundingClientRect(),sf=fl.getBoundingClientRect();
   for(let i=0;i<5;i++)setTimeout(()=>{const a=doc.createElement('nd-arrow');a.style.cssText=`left:${ra.left+ra.width*.7-sf.left}px;top:${ra.top+ra.height*.4-sf.top+(i-2)*6}px`;fl.appendChild(a);
    const dx=rb.left+rb.width*.4-ra.left-ra.width*.7,dy=rb.top+rb.height*.4-ra.top-ra.height*.4;a.style.rotate=Math.atan2(dy,dx)*57.3+'deg';
    a.animate([{transform:'translateX(0)'},{transform:`translateX(${Math.hypot(dx,dy)}px)`}],{duration:240,easing:'ease-in',fill:'forwards'}).onfinish=()=>a.remove()},i*70)}catch(e){}
  setTimeout(()=>{if(!D||D.done)return;D.bhp=Math.max(0,D.bhp-18);D.dealt[D.cur]+=18;try{D_SP&&D_SP.play('hurt',{rate:1.6})}catch(e){}hud();if(D.bhp<=0)return bossDown();checkPhase()},520)}
 hud()}
const fairyId=()=>{try{const i=NXARM.eq().id;return /^fairy/.test(i)?i:''}catch(e){return ''}};
function W(){return RUSHW||g('WID')||'roman'}
function arisSVG(){const s=doc.querySelector('.arWrap svg');if(!s)return '<span class="nfEmo">🧒</span>';let h=s.outerHTML;
 [...h.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]).forEach(id=>{const e=id.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');h=h.replace(new RegExp('id="'+e+'"','g'),'id="'+id+'_nd"').replace(new RegExp('#'+e+'([)"\'])','g'),'#'+id+'_nd$1')});
 return h.replace(/^<svg([^>]*?)\sclass="[^"]*"/,'<svg$1').replace(/^<svg/,'<svg class="nfSvg"')}
function bossSVG(){const L=(window.__klad||{})[W()]||[];try{const G0=g('G'),k=(G0&&G0.cf&&G0.cf.k)||L[0]||'caesar';if(window.BZ)return BZ.svg(BZ.has(k)?k:(L[0]||'caesar'),'emperor','DUEL',true)}catch(e){}return '<span class="nfEmo">😈</span>'}
const RUSHN={roman:'IMPERATOR KIRAXO PRIME',cyber:'KIRAXO.EXE',samurai:'SHOGUN KIRAXO',ice:'KONUNGR KIRAXO',buganda:'KABAKA KIRAXO',gold:'SULTAN KIRAXO',astral:'THE VOID EATER',atlantis:'THE GREAT KRAKEN',elementa:'THE MASTER ALCHEMIST',jungle:'THE JAGUAR KING PRIME'};
const blKey=(G,w)=>{try{return w+'|'+bossName()}catch(e){return w}};
const blGet=k=>{try{const p=g('PRO');return (p&&p.bl&&p.bl[k])||0}catch(e){return 0}};
const blSet=(k,v)=>{try{const p=g('PRO');if(!p)return;p.bl=p.bl||{};if(v)p.bl[k]=v;else delete p.bl[k];LS.set('ms_pro',p)}catch(e){}};
const XBN={};/* extra bosses (dragons, js/nxdragon.js): kept out of RUSHN so Boss Blitz never rolls them */
const bossName=()=>{if(RUSHW)return RUSHN[RUSHW]||XBN[RUSHW]||'KIRAXO';try{return bossFull()}catch(e){return 'KIRAXO'}};
const pname=i=>{try{return nm(i)}catch(e){return i?'PLAYER 2':'YOU'}};

function build(){root=doc.createElement('div');root.id='nxD';root.setAttribute('role','dialog');root.setAttribute('aria-label','Boss Duel');
 root.innerHTML=`<nd-blur id="ndBlur"></nd-blur><nf-top><nx-pf id="ndPfA" class="a"></nx-pf><nf-hp class="a"><nf-nm id="ndPn">YOU</nf-nm><nf-bar><b></b><i></i><u></u></nf-bar></nf-hp><nf-clock id="ndClock">⚔</nf-clock>
  <nf-hp class="b"><nf-nm id="ndBn">BOSS</nf-nm><nf-bar><b></b><i></i><u></u><s style="left:66%"></s><s style="left:33%"></s></nf-bar></nf-hp><nx-pf id="ndPfB" class="b"></nx-pf></nf-top>
 <nd-sub><nd-phase id="ndPh">PHASE 1</nd-phase><nd-meter id="ndMeter"><i></i><i></i><i></i><i></i></nd-meter><nd-tally id="ndTally"></nd-tally></nd-sub>
 <nf-stage id="ndStage"><nf-cam id="ndCam"><nf-world>
  <nd-scene id="ndScene"></nd-scene>
  <nf-wall id="ndWall"></nf-wall><nf-floor><nf-circle></nf-circle></nf-floor>
  <nf-pillar class="p1"><nf-pf></nf-pf><nf-pr></nf-pr></nf-pillar><nf-pillar class="p2"><nf-pf></nf-pf><nf-pl></nf-pl></nf-pillar>
  <nf-fighter id="ndA" class="a"><nf-shadow></nf-shadow><nf-body id="ndAB"></nf-body></nf-fighter>
  <nf-fighter id="ndB" class="b boss"><nf-shadow></nf-shadow><nd-aura></nd-aura><nf-body id="ndBB"></nf-body></nf-fighter>
  <nd-front id="ndFront"></nd-front>
 </nf-world></nf-cam><nf-fxl id="ndFx"></nf-fxl><nf-ann id="ndAnn"></nf-ann><nd-range id="ndRange"></nd-range></nf-stage>
 <nf-info id="ndInfo" aria-live="polite"></nf-info><nf-hist id="ndHist"></nf-hist>
 <nf-pad><nf-num id="ndNum">?</nf-num><nd-pw id="ndPw"></nd-pw>
  <nf-keys id="ndKeys">${'1234567890'.split('').map(d=>`<button data-k="${d}">${d}</button>`).join('')}<button data-k="del" class="del">⌫</button><button data-k="go" class="go">⚔️ STRIKE</button></nf-keys><nd-fin id="ndFin"><nd-fbox><b>⚡ FINISHER</b><small>Tap in the gold!</small><nd-track><nd-zone id="ndZone"></nd-zone><nd-mark id="ndMark"></nd-mark></nd-track><button id="ndFinGo">⚡ STRIKE!</button></nd-fbox></nd-fin></nf-pad><nd-btm><button type="button" id="ndRulesB" aria-label="How to win">?</button><button type="button" id="ndPauseB" aria-label="Pause">⏸</button></nd-btm>`;
 (doc.getElementById('app')||doc.body).appendChild(root);
 root.addEventListener('click',e=>{const k=e.target.closest('[data-k]'),p=e.target.closest('[data-pw]');if(k)key(k.dataset.k);if(p)power(p.dataset.pw)});
 const st=$('#ndStage');st.addEventListener('pointermove',e=>{if(RM())return;const r=st.getBoundingClientRect();root.style.setProperty('--oy',(((e.clientX-r.left)/r.width-.5)*12).toFixed(1)+'deg')});
 st.addEventListener('pointerleave',()=>root.style.setProperty('--oy','0deg'))}

/* ---------- start ---------- */
function open(G,trig){if(!root)build();['#ndA','#ndB'].forEach(q=>{const e=$(q);if(!e)return;try{e.getAnimations().forEach(x=>x.cancel())}catch(_){}e.style.translate='';e.classList.remove('ndKO','ndDown','ndDazed','ndRage','ndCharge','ndDash')});root.classList.remove('ndSlowmo','ndStop','ndFinish');const w=W(),R=G.D.boss;root.style.setProperty('--ac',AC[w]||'#ffb347');root.dataset.w=w;
 root.classList.add('scn');root.dataset.arena=w;const scnList=pickScenes(w);
 $('#ndWall').style.backgroundImage=`linear-gradient(rgba(0,0,0,.25),rgba(0,0,0,.65)),url(img/${w==='roman'?'boss_bg':w+'_boss'}.webp)`;
 const AR=window.NXARM?NXARM.stats():{hp:0,guard:0,dmg:0,meter:0,imm:0,revive:0,crit:0,healCrit:0};const akey='aris_'+((window.NXARM&&NXARM.eq().id)||'tunic');A_SP=null;if(window.NXSP&&NXSP.has(akey)){A_SP=NXSP.mount($('#ndAB'),akey);root.classList.add('asp')}else{root.classList.remove('asp');$('#ndAB').innerHTML=window.NXBF?NXBF.svg(window.NXARM?NXARM.eq():null):(window.NXARM?NXARM.dress(arisSVG()):arisSVG());root.classList.toggle('bf',!!window.NXBF)}try{portrait($('#ndPfA'),akey,false);portrait($('#ndPfB'),w,true);bodyC(akey);bodyC(w)}catch(e){}if(window.NXSP&&NXSP.has(w)){D_SP=NXSP.mount($('#ndBB'),w);root.classList.add('spr')}else{D_SP=null;root.classList.remove('spr');$('#ndBB').innerHTML=bossSVG()}
 const extra=(G.mut==='armor'?1:0)+(G.cf&&G.cf.ly?G.cf.ly:0),gs=G.mode==='AI'?gEff((PRO.gear&&PRO.gear.s)||0):0;
 /* 2.0.11b: boss stats are the same for every match difficulty. A Frontier SUPREME GENERAL (the map's final boss) is tougher:
   +35% HP, strikes 20% harder, 2s less per turn, and monsters arrive sooner. */
 G.fin=!!(G.cf&&G.cf.wm&&/^SUPREME/i.test((G.M&&G.M.label)||''));
 /* 2.0.23: three tiers. ROUTE GENERAL (Frontier 'GENERAL · …'): +20% HP, 10% harder strikes, a shield and a key shuffle.
   SUPREME GENERAL: +50% HP, 25% harder strikes, a healer that keeps coming back, a shield, a second form and key shuffles.
   Base boss HP 160 → 180 so normal bosses are not trivial for a skilled adult. */
 G.tier=G.fin?'sup':(G.cf&&G.cf.wm&&/^GENERAL/i.test((G.M&&G.M.label)||''))?'gen':'';
 let bhp=Math.round((180+30*extra-(G.bane?40:0))*(TIER[G.tier||'n'].hp));
 /* 2.0.11 comeback: every loss to the same boss takes 10% off his starting HP (max 40%) until you beat him */
 const lk=blKey(G,w),ln=G.mode==='AI'?blGet(lk):0;if(ln)bhp=Math.round(bhp*(1-Math.min(.4,.1*ln)));
 const ah=G.mode==='AI'?AR.hp:0;D={G,w,pvp:G.mode==='PVP',cur:G.mode==='PVP'?trig:0,hp:[100+10*gs+ah,100],mhp:[100+10*gs+ah,100],AR:G.mode==='AI'?AR:{},revived:false,bhp,bmax:bhp,ph:1,meter:0,lo:R[0],hi:R[1],rlo:R[0],rhi:R[1],
  dealt:[0,0],crits:[0,0],ex:0,used:[],guard:[0,0],fury:false,leech:false,jam:false,focus:false,frozen:-1,hideT:0,scr:0,burn:[0,0],volley:false,dbl:false,last:null,done:false,lock:true,in:'',hist:[],
  gb:G.mode==='AI'?gEff((PRO.gear&&PRO.gear.b)||0):0};
 D.scn=scnList;{const sc=$('#ndScene');paintScene(sc,scnList[0]);sc.dataset.a=scnList[0];sc.style.opacity='1';const fr=$('#ndFront');fr.style.backgroundImage=AFRONT.test(scnList[0])?`url(img/arenas/${scnList[0]}_fr.webp)`:'none'}
 if(D.pvp)D.hp[1]=D.mhp[1]=100;D.potions=2;D.mon=null;D.lastMon='';D.monCd=0;D.monRage=0;D.revenge=0;D.blind=0;D.monAt=D.G.tier?2:2+Math.floor(Math.random()*3);D.btier=G.tier||'';D.shield=0;D.healQ=D.btier==='sup'?1:0;D.healN=0;D.form2=0;D.shuf=0;root.classList.toggle('ndSup',D.btier==='sup');root.classList.toggle('ndGen',D.btier==='gen');root.classList.remove('ndForm2');shieldFx();
 D.knock=[false,false];if(D.AR.meter)D.meter=Math.min(4,D.AR.meter);if(D.AR.guard){try{G.pow[0].SHIELD=(G.pow[0].SHIELD||0)+D.AR.guard}catch(e){}}newSecret(true);
 try{compMount()}catch(e){}try{allyMount()}catch(e){}
 $('#ndBn').textContent=bossName();root.classList.add('on');root.classList.remove('p2','p3','ended');setPhase(1,true);hud();
 ann(D.pvp?'BOSS DUEL':D.btier==='sup'?'👑 SUPREME!':D.btier==='gen'?'⚔️ GENERAL!':'FIGHT!',1300);
 try{if(g('tkh')&&tkh('ambush')){setTimeout(()=>{info(`⚔️ <b>AMBUSH!</b> ${bossName()} strikes first.`);attack(1,15,false,()=>startTurn())},1200);return}}catch(e){}
 setTimeout(startTurn,1100)}

function newSecret(first){const G=D.G;if(!first){const w=Math.max(8,Math.floor((D.rhi-D.rlo)*.55)),h=w>>1;let lo=Math.max(D.rlo,Math.min(D.sec-h,D.rhi-w)),hi=Math.min(D.rhi,lo+w);lo=Math.max(D.rlo,hi-w);D.rlo=lo;D.rhi=hi}
 try{D.sec=rndS(D.rlo,D.rhi)}catch(e){D.sec=D.rlo+Math.floor(Math.random()*(D.rhi-D.rlo+1))}
 D.lo=D.blo=D.rlo;D.hi=D.bhi=D.rhi;D.hist=[];$('#ndHist').innerHTML='';G.secret=D.sec;G.lo=D.rlo;G.hi=D.rhi;
 if(!first)info(`⚡ <b>New secret</b> between ${D.rlo} and ${D.rhi}.`)}

/* ---------- HUD ---------- */
function hud(){const c=D.cur,pa=Math.max(0,D.hp[c]/D.mhp[c]*100),pb=Math.max(0,D.bhp/D.bmax*100);
 const A=root.querySelector('nf-hp.a'),B=root.querySelector('nf-hp.b');A.querySelector('i').style.width=pa+'%';B.querySelector('i').style.width=pb+'%';
 setTimeout(()=>{A.querySelector('b').style.width=pa+'%';B.querySelector('b').style.width=pb+'%'},450);
 $('#ndPn').textContent=pname(c)+` · ${Math.max(0,Math.round(D.hp[c]))}`;$('#ndBn').textContent=bossName()+` · ${Math.max(0,Math.round(D.bhp))}`;
 try{compBar()}catch(e){}
 [...$('#ndMeter').children].forEach((e,i)=>e.classList.toggle('on',i<D.meter));$('#ndMeter').classList.toggle('full',D.meter>=4);
 $('#ndTally').innerHTML=D.pvp?`${pname(0)} ⚔️${D.dealt[0]} · ${pname(1)} ⚔️${D.dealt[1]}`:'';
 const p=D.G.pow[c]||{};$('#ndPw').innerHTML=compBtn()+POW.map(([k,e,l])=>{const n=k==='HEAL'?(D.potions||0):(p[k]||0),on=D.used.includes(k);return `<button data-pw="${k}" class="${on?'on':''}${k==='FOCUS'?' risk':''}" ${(!n&&!on)||D.lock?'disabled':''}>${e}<small>${l}</small><em>${n}</em>${k==='FOCUS'?'<i class="rk" aria-label="risky">💥</i>':''}</button>`}).join('')+
  `<button data-pw="FIN" class="fin ${D.meter>=4?'ready':''}" ${D.meter<4||D.lock?'disabled':''}>⚡<small>FINISHER</small></button>`;
 $('#ndNum').textContent=D.first!=null?`⚡${D.first} · ${D.in||'?'}`:(D.in||'?');
 $('#ndRange').textContent=(D.lo>=D.hi?'ALMOST THERE!':D.hideRange?'??? — ???':`${D.lo} — ${D.hi}`);
 root.querySelectorAll('#ndKeys [data-k]').forEach(b=>{b.classList.toggle('frz',b.dataset.k===String(D.frozen));if(/^\d$/.test(b.dataset.k)){const x=!kFits(D.in||'',b.dataset.k)&&!kFits('',b.dataset.k);b.classList.toggle('kx',x);b.classList.toggle('k0',x&&b.dataset.k==='0'&&!D.in)}})}
function info(h){$('#ndInfo').innerHTML=h}
function ann(t,ms){const a=$('#ndAnn');a.textContent=t;a.style.fontSize=t.length>11?'clamp(1.5rem,7.6vw,2.3rem)':t.length>8?'clamp(1.8rem,9vw,2.7rem)':'';a.classList.remove('on');void a.offsetWidth;a.classList.add('on');clearTimeout(a._t);a._t=setTimeout(()=>a.classList.remove('on'),ms)}
function setPhase(p,quiet){D.ph=p;root.classList.toggle('p2',p>=2);root.classList.toggle('p3',p>=3);try{sceneTo(p-1)}catch(e){}$('#ndPh').textContent=p===1?'PHASE 1':p===2?'PHASE 2 · ENRAGED':'PHASE 3 · LAST STAND';
 if(quiet)return;const mv=MOVE[D.w]||MOVE.roman;ann(p===2?'ENRAGED!':'LAST STAND!',1500);fx('glitch');snd(90,.6,'sawtooth',.08);vb([80,40,120]);
 try{bmood('rage')}catch(e){}
 if(!RM()){const cam=$('#ndCam');cam.animate([{transform:'translateZ(0)'},{transform:'translateZ(-90px) rotateX(4deg)',offset:.35},{transform:'translateZ(0)'}],{duration:1500,easing:'cubic-bezier(.3,.8,.3,1)'})}
 info(p===2?`🔥 <b>${bossName()} is ENRAGED!</b> New move: <b>${mv[0]}</b>, ${mv[1]}.`:`💀 <b>LAST STAND!</b> He guesses sharper, but your criticals hit 30% harder.`)}


/* ---------- Aris's battle face: real expressions instead of a constant smile ----------
   Uses her own face variants ([data-s] lists of moods) plus angry brows added for the duel. */
const FACE={focus:['think',1],attack:['hot',1],hurt:['panic',0],low:['sad',1],crit:['wow',0],win:['cheer',0],ko:['sleep',0]};
function face(st,ms){if(A_SP){if(st==='attack'||st==='crit')A_SP.play('attack');else if(st==='hurt')A_SP.play('hurt');else if(st==='ko')A_SP.play('die',{hold:true});else if(st==='win')A_SP.play('jump',{loop:true});else if(A_SP.cur!=='die')A_SP.play('idle');return}if(window.NXBF&&doc.querySelector('#ndAB .bfSvg')){NXBF.face($('#ndAB'),st);clearTimeout(face._t);if(ms)face._t=setTimeout(()=>{if(D&&!D.done)face(D.hp[D.cur]<D.mhp[D.cur]*.3?'low':'focus')},ms);return}const sv=doc.querySelector('#ndAB .nfSvg');if(!sv)return;const f=FACE[st]||FACE.focus,m=f[0];
 sv.querySelectorAll('[data-s]').forEach(e=>{e.style.display=e.getAttribute('data-s').split(' ').indexOf(m)>=0?'':'none'});
 sv.querySelectorAll('.chk').forEach(c=>c.setAttribute('opacity',m==='hot'||m==='panic'?'.85':'.42'));
 const look=m==='think'?[2,-1]:m==='sad'?[0,2.5]:m==='panic'?[-2,1]:[0,0];sv.querySelectorAll('.pup').forEach(p=>{p.style.transform=`translate(${look[0]}px,${look[1]}px)`});
 let br=sv.querySelector('.ndBrow');if(!br){br=doc.createElementNS('http://www.w3.org/2000/svg','g');br.setAttribute('class','ndBrow');
  br.innerHTML='<path d="M36 33.5L55 38" /><path d="M65 38L84 33.5" />';sv.appendChild(br)}
 br.style.display=f[1]?'':'none';br.classList.toggle('sad',m==='sad');
 clearTimeout(face._t);if(ms)face._t=setTimeout(()=>{if(D&&!D.done)face(D.hp[D.cur]<D.mhp[D.cur]*.3?'low':'focus')},ms)}

/* ---------- turn ---------- */
function startTurn(){if(D.done)return;
 if(D.ex===0&&!D.preview){let seen=0;try{seen=localStorage.getItem('nx_duel_rules2')==='1'}catch(e){}if(!seen)setTimeout(()=>rules(true),60)}
 if(D.pvp&&D.knock[D.cur]){D.cur=1-D.cur}
 D.lock=false;D.poked=0;D.in='';D.used=[];D.focus=false;D.ds=false;D.first=null;D.fury=false;D.leech=false;D.jam=false;D.hideRange=false;
 /* world move fires in phase 2+, on every 3rd exchange */
 /* 2.0.13: only ONE short message shows at the start of a turn: the most important wins (monster > world move > burn > ally) */
 const msg=[];let pre='';if(D.ph>=2&&D.ex>0&&D.ex%3===0){const m=worldMove();if(m)msg.push([2,m])}
 if(D.burn[D.cur]>0){D.burn[D.cur]--;D.hp[D.cur]-=4;msg.push([1,'🔥 Burning']);if(D.hp[D.cur]<=0){hud();return knocked(D.cur)}}
 /* 2.0.11b: monsters act, then maybe a new one is summoned */
 if(!D.preview){if(D.ally&&D.ex>0&&D.ex%3===0){const al=allyAct();if(al)msg.push([0,al])}if(D.hp[D.cur]<=0){hud();return knocked(D.cur)}const w2=monPlan();if(w2){const t2=monSpawn(w2,w2==='healer'?'healer':undefined);if(t2){msg.push([3,t2]);if(D.mon)D.mon.fresh=1}}}
 msg.sort((a,b)=>b[0]-a[0]);pre=msg.length?msg[0][1]:'';
 keyOrder(D.shuf>0);if(D.shuf>0){D.shuf--;ann('🔀 SHUFFLE!',900);if(!pre)pre='🔀 <b>Keys shuffled!</b> Look before you tap.'}
 hud();face(D.hp[D.cur]<D.mhp[D.cur]*.3?'low':'focus');info(`${D.pvp?`<b>${pname(D.cur)}</b> · `:''}${pre||cue()}`);
 /* the timer is always on in boss duels (even when it is off in Settings), longer while a monster is out */
 clearInterval(tmr);const TL=(TLP[D.ph]||18)+(D.mon?3:0)-TIER[D.btier||'n'].t;let t=TL;D.tmax=TL;D.tl=TL;$('#ndClock').textContent=t;$('#ndClock').classList.remove('low');
 tmr=setInterval(()=>{if(!D||D.lock||D.done)return;try{if(D.G.paused)return}catch(e){}t--;D.tl=t;$('#ndClock').textContent=t;try{monPulse(TL-t)}catch(e){}if(TL-t===10&&!D.poked)slowStrike();if(t<=4){$('#ndClock').classList.add('low');snd(880,.04,'square',.03)}if(t<=0){clearInterval(tmr);resolve(null)}},1000)}
/* dragon fights (js/nxdragon.js): a dragon uses its own move name with a world move's effect (MVA alias) */
const MVA={};
function worldMove(){const w0=D.w,w=MVA[w0]||w0,mv=MOVE[w0]||MOVE[w]||MOVE.roman;try{window.NXDRAGON&&NXDRAGON.move&&NXDRAGON.move(w0)}catch(e){}if(D.AR.imm&&['ice','gold','atlantis','cyber','astral','elementa'].includes(w)){ann('RESISTED!',1000);return `❄️ <b>${mv[0]}</b> slides off your Frost Warden armour!`}ann(mv[0],1100);let h=`🌀 <b>${mv[0]}</b> · ${mv[1]}`;
 switch(w){case'roman':D.volley=true;break;case'ice':D.frozen=Math.floor(Math.random()*10);break;case'gold':case'atlantis':D.hideT=1;break;case'cyber':D.scr=1;break;
  case'samurai':D.dbl=true;break;case'buganda':D.bhp=Math.min(D.bmax,D.bhp+12);break;case'astral':D.hideRange=true;break;
  case'jungle':D.hp[D.cur]-=8;try{hit($('#ndA'),1,8,false)}catch(e){}if(D.hp[D.cur]<=0){setTimeout(()=>knocked(D.cur),400)}break;case'elementa':D.burn[D.cur]=3;break}
 try{bmood('smug')}catch(e){}return h}
function key(k){if(!D||D.lock||D.done)return;if(k==='del')D.in=D.in.slice(0,-1);
 else if(k==='go'){const v=parseInt(D.in,10);if(isNaN(v)||v<D.rlo||v>D.rhi){D.in='';hud();kNo(null,true);return}if(D.ds&&D.first==null){D.first=v;D.in='';info(`⚡ <b>DOUBLE STRIKE:</b> <b>${v}</b> is locked in. Now enter your second number.`);try{snd(760,.08,'triangle',.06)}catch(e){}hud();return}
 clearInterval(tmr);if(D.first!=null){const a=D.first,b=v,pick=Math.abs(a-D.sec)<=Math.abs(b-D.sec)?a:b;D.first=null;learn(pick===a?b:a,'p');D.dsMsg=`⚡ ${a} & ${b} → <b>${pick}</b> counts`;resolve(pick);return}resolve(v);return}
 else{if(String(D.frozen)===k){info('❄️ That key is frozen this turn!');fx('buzz');return}if(!kFits(D.in,k)){/* 2.0.23: start a new number with this digit instead of emptying the box */if(kFits('',k)){D.in=k;snd(640,.04);hud();return}D.in='';hud();kNo(k);return}D.in+=k;snd(520+(+k)*40,.04)}hud()}
/* Phase 6: a digit that would pass the range (222 when it is 1–100) is refused on the spot: the key flashes red, the number shakes */
const kFits=(v,d)=>{const lo=D.rlo||1,hi=D.rhi||0;if(!hi)return v.length<3;if(v===''&&d==='0'&&lo>=1)return false;const t=v+d;return t.length<=String(hi).length&&+t<=hi};
function kNo(k,range){const b=k?doc.querySelector(`#ndKeys [data-k="${k}"]`):null,n=$('#ndNum');if(b){b.classList.remove('kno');void b.offsetWidth;b.classList.add('kno');setTimeout(()=>b.classList.remove('kno'),450)}
 if(n){n.animate([{translate:'0 0'},{translate:'-8px 0'},{translate:'7px 0'},{translate:'-4px 0'},{translate:'0 0'}],{duration:320});let t=n.querySelector('nx-kpmax');if(!t){t=doc.createElement('nx-kpmax');n.appendChild(t)}t.textContent=range?D.rlo+'–'+D.rhi:'max '+D.rhi;t.classList.remove('on');void t.offsetWidth;t.classList.add('on')}
 fx('buzz');vb(30)}
function power(k){if(!D||D.lock||D.done)return;const p=D.G.pow[D.cur];
 if(k==='COMP'){const op=!doc.querySelector('#nxD nd-cbar');compMenu(op);if(op)compIn();else compOut(1200);try{snd(880,.08,'sine',.05)}catch(e){}hud();return}
 /* 2.0.8: healing potion replaces JAM: instant, does not use a power slot */
 if(k==='HEAL'){if(!D.potions){info('🧪 No potions left this duel.');fx('buzz');return}const c=D.cur;if(D.hp[c]>=D.mhp[c]){info('❤️ Already at full health.');return}
  const amt=Math.min(D.mhp[c]-D.hp[c],Math.round(D.mhp[c]*.25));D.potions--;D.hp[c]+=amt;hud();info(`🧪 <b>POTION:</b> +${amt} HP. ${D.potions} left.`);try{window.NXPFX?NXPFX.heal($('#ndA')):(snd(520,.12,'sine',.07),setTimeout(()=>snd(780,.16,'sine',.06),110))}catch(e){}
  try{const fl=$('#ndFx'),r=$('#ndA').getBoundingClientRect(),sf=fl.getBoundingClientRect(),d=doc.createElement('nf-dmg');d.className='heal';d.textContent='💚';d.style.cssText=`left:${r.left+r.width/2-sf.left}px;top:${r.top+r.height*.35-sf.top}px`;fl.appendChild(d);setTimeout(()=>d.remove(),1200);
   $('#ndA').animate([{filter:'none'},{filter:'drop-shadow(0 0 14px #5aff8a) brightness(1.3)'},{filter:'none'}],{duration:700})}catch(e){}return}
 if(k==='FIN'){if(D.meter>=4)finisher();return}
 if(D.used.includes(k)){if(k==='SCAN'){info('🔒 SCAN is already revealed.');return}D.used=D.used.filter(x=>x!==k);p[k]++;apply(k,false);fx('click');hud();return}
 if(!p[k]||D.used.length>=2){if(D.used.length>=2)info('⚡ Max 2 powers per exchange.');fx('buzz');return}
 p[k]--;D.used.push(k);apply(k,true);try{window.NXPFX?NXPFX.power(k,$('#ndA')):snd(660,.08,'triangle',.06)}catch(e){}hud()}
function apply(k,on){if(k==='SCAN'&&on){const mid=(D.lo+D.hi)>>1;if(D.sec>mid)D.lo=mid+1;else D.hi=mid;info(`👁️ <b>SCAN:</b> the secret is in the ${D.sec>mid?'UPPER':'LOWER'} half (${D.lo}–${D.hi}).`)}
 if(k==='FOCUS'){D.ds=on;if(!on)D.first=null}if(k==='SHIELD')D.guard[D.cur]=on?1:0;if(k==='RISK')D.fury=on;if(k==='STEAL')D.leech=on;if(k==='JAM')D.jam=on;
 if(on&&k!=='SCAN')info({FOCUS:'⚡ <b>DOUBLE:</b> two numbers, closer counts. 💥 Miss = he hits harder!',SHIELD:'🛡️ <b>GUARD:</b> the next hit you take is halved.',RISK:'🔥 <b>FURY:</b> ×2 damage if you win, ×1.5 taken if you lose.',STEAL:'🩸 <b>LEECH:</b> heal half the damage you deal.',JAM:'🌀 <b>JAM:</b> he learns nothing from this exchange.'}[k])}

/* boss AI: narrows his range from every result he sees, aims near the middle, accuracy by difficulty + phase */
function bossGuess(){const G=D.G;let acc=.6;try{acc=Math.min(.95,(G.special==='KIRAXO_RAGE'?RAGE_ACC:G.D.acc)+(PERS[G.pers]||{mod:0}).mod)}catch(e){}acc+=D.ph===2?.07:D.ph===3?.12:0;
 const lo=D.blo,hi=D.bhi;if(D.jam||lo>=hi)return D.jam?D.rlo+Math.floor(Math.random()*(D.rhi-D.rlo+1)):lo;const mid=(lo+hi)/2,sp=(hi-lo)/2;
 const v=Math.random()<Math.min(.97,acc)?mid+(Math.random()-.5)*sp*.5:lo+Math.random()*(hi-lo);return Math.max(D.rlo,Math.min(D.rhi,Math.round(v)))}
/* 2.0.11: the boss only learns from HIS OWN guesses, except on Hard and in his LAST STAND (phase 3), so reading his arrow
   gives the player the edge. Before this he copied everything you learned and aimed at the middle, which made duels coin flips. */
const bossReads=()=>D.G.d==='Hard'||D.ph===3;
function learn(v,who){if(v==null)return;const up=v<D.sec,dn=v>D.sec;if(who==='b'||(!D.jam&&bossReads())){if(up)D.blo=Math.max(D.blo,v+1);if(dn)D.bhi=Math.min(D.bhi,v-1)}if(up)D.lo=Math.max(D.lo,v+1);if(dn)D.hi=Math.min(D.hi,v-1)}

/* 2.0.11b: BOSS DUEL v3. The boss no longer guesses: every turn is YOU against the clock.
   Your hit = how close x how fast (fast = first third of the timer x1.5, middle x1, last third x0.7; exact = critical).
   His counter-strike = how far off you were (blazing = full dodge, freezing = heavy, timer out = full strike).
   Timer always on in boss duels: 20s, 16s enraged, 13s last stand, +3s while a monster is out.
   Monsters (MONS) help him; see monPlan(). Boss stats are the same for every match difficulty. No damage numbers on the arena. */
const RANK={freezing:0,cold:1,warm:2,hot:3,blazing:4,perfect:5};
const HIT={freezing:0,cold:6,warm:12,hot:19,blazing:27},STRK={blazing:0,hot:6,warm:12,cold:18,freezing:24},STRK_T=28,TLP=[0,18,15,12];
/* 2.0.23 tiers: n = normal boss · gen = Frontier route general · sup = Frontier supreme general (hp ×, strike ×, seconds off the timer) */
const TIER={n:{hp:1,k:1,t:0},gen:{hp:1.2,k:1.1,t:1},sup:{hp:1.5,k:1.25,t:2}};
function resolve(pg){if(pg==null&&D.first!=null){pg=D.first;D.first=null}D.lock=true;D.ex++;clearInterval(tmr);hud();
 const s=D.sec,R=Math.max(1,D.rhi-D.rlo),dp=pg==null?1e9:Math.abs(pg-s),exact=dp===0,T=pg==null?null:TEMP.find(t=>dp/R<=t[0]),tier=pg==null?'none':exact?'perfect':T[1];
 learn(pg,'p');D.tier=exact?'perfect':(T?T[1]:'cold');
 const fr=D.tmax?Math.max(0,D.tl)/D.tmax:.5,sp=pg==null?0:fr>=2/3?1.5:fr>=1/3?1:.7,spd=sp>1?'fast':sp<1?'slow':'';
 /* hint + history (a Dark Sprite or a world move can hide the temperature) */
 const blind=D.blind||(!D.AR.imm&&(D.hideT||(g('tkh')&&tkh('sand')&&D.ex%2===0)));let hint='';
 if(T&&!exact){hint=blind?`<b>${s>pg?'↑ Higher':'↓ Lower'}</b>`:D.scr?`<b>${s>pg?'↑':'↓'}</b> ${['▒▒▒','???','ERR'][Math.floor(Math.random()*3)]}`:`${T[2]} <b>${s>pg?'↑ Higher':'↓ Lower'}</b>`;D.hideT=0;D.scr=0}
 if(pg!=null){D.hist.push({g:pg,T:blind?null:T,up:s>pg});$('#ndHist').innerHTML=D.hist.slice(-6).map(h=>`<nf-chip style="--c:${h.T?h.T[3]:'#888'}">${h.g===s?'🎯':h.up?'↑':'↓'}${h.g}</nf-chip>`).join('')}
 D.frozen=-1;
 /* your strike */
 let dmg=pg==null?0:exact?38:HIT[T[1]];dmg=Math.round(dmg*sp*(1+.05*D.gb+(D.AR.dmg||0)+(exact?(D.AR.crit||0):0))*(exact&&D.ph===3?1.3:1)*(D.fury?2:1));if(exact)dmg+=3*D.gb;
 /* a monster takes your strike first when your guess is good enough (troll guard soaks damage instead) */
 let mon=D.mon,monRes=null;if(mon&&pg!=null&&dmg>0){const M=MONS[mon.id];if(M.kill==='hp'){const used=Math.min(dmg,mon.hp);mon.hp-=used;dmg=exact?dmg:dmg-used;monRes=mon.hp<=0?'kill':'chip'}
  else if(RANK[tier]>=RANK[M.kill]){monRes='kill';if(!exact)dmg=0}}
 /* 2.0.23 SHIELD: soaks your hits; an EXACT guess shatters it */
 let shRes='';if(D.shield>0&&dmg>0){if(exact){D.shield=0;shRes='break'}else{const a=Math.min(dmg,D.shield);D.shield-=a;dmg-=a;shRes=D.shield<=0?'break':'soak'}}
 /* his counter-strike */
 const dodge=tier==='blazing'||exact;let bd=pg==null?STRK_T:exact?0:STRK[T[1]];
 /* 2.0.23 DOUBLE risk: two numbers, but if he still strikes back he hits 25% harder, and a bad pick (warm or worse) BACKFIRES: +6 and your meter empties */
 const dsBack=D.ds&&pg!=null&&!exact&&RANK[tier]<RANK.hot;
 bd=Math.round(bd*[1,1,1.1,1.2][D.ph]*TIER[D.btier||'n'].k*(D.volley?1.5:1)*(D.fury?1.5:1)*(D.ds&&bd?1.25:1)*(D.rage||1))+(dsBack?6:0);if(dsBack)D.meter=0;if(bd&&D.guard[D.cur]){bd=Math.ceil(bd/2);D.guard[D.cur]=0;D.gHit=1}if(bd&&D.ward){bd=0;D.ward=0;setTimeout(()=>{try{$('#ndA').classList.remove('ndWard')}catch(e){}},600)}D.volley=false;
 if(mon&&mon.id==='troll'&&monRes!=='kill'&&bd)bd=Math.round(bd*1.15);
 const two=bd>0&&D.dbl;D.dbl=false;if(two)bd*=2;
 if(pg==null)D.revenge=1;
 /* the line under the arena (the arena itself shows only animation) */
 /* 2.0.13: one short line: what happened + the hint */
 const you=pg==null?'⏰ <b>Time up!</b>':exact?'🎯 <b>CRITICAL!</b>':monRes==='kill'?'👹 Monster down!':dmg>0?(spd==='fast'?'⚡ Fast hit!':spd==='slow'?'🐢 Slow hit':'⚔️ Hit!'):'💨 Missed';
 const him=pg==null||exact?'':dsBack?' · 💥 <b>Backfire!</b>':dodge?' · 🌀 Dodged!':bd>=STRK.cold?' · 💥 Ouch!':'';
 const shT=shRes==='break'?' · 🛡️💥 <b>Shield broken!</b>':shRes==='soak'?' · 🛡️ Shield!':'';
 info(`${you}${shT}${him}${hint?' · '+hint:''}`);D.dsMsg='';if(shRes){shieldFx(shRes);if(shRes==='break')ann('SHIELD BROKEN!',1000)}if(dsBack)backfireFx();
 /* 2.0.24 Aris voices + combo + finisher-ready (js/nxpfx.js) */
 try{if(!D.pvp&&window.NXPFX){const V=NXPFX.voice,won=dmg>0||monRes==='kill';D.combo=won?(D.combo||0)+1:0;
  if(pg!=null&&!won&&!shRes&&Math.random()<.7)setTimeout(()=>{if(D&&!D.done)V('aris_miss',.85)},bd?2300:700);
  else if(won&&(exact||D.bhp-dmg<=D.bmax*.35||D.combo>=3)&&D.bhp-dmg>0&&Math.random()<.6)setTimeout(()=>{if(D&&!D.done)V('aris_cheer',.9)},1500);
  if(D.combo>=3)setTimeout(()=>{if(D&&!D.done)NXPFX.combo($('#ndA'),D.combo)},700);
  if(D.meter<4)D.rdy=0;const m2=Math.min(4,D.meter+(dmg>0?(exact?2:1):0));if(m2>=4&&!D.rdy){D.rdy=1;setTimeout(()=>{const fb=doc.querySelector('#nxD [data-pw="FIN"]');if(D&&!D.done)NXPFX.ready(fb||$('#ndA'))},1200)}}}catch(e){}
 const after=()=>{D.last=dmg>0?0:1;hud();if(D.bhp<=0)return bossDown();if(D.hp[D.cur]<=0)return knocked(D.cur);if(exact)newSecret(false);checkPhase();setTimeout(next,450)};
 const counter=()=>{if(D.done)return;if(!bd){if(dodge&&pg!=null)dodgeFx();setTimeout(after,dodge?650:150);return}
  if(bd>=14)setTimeout(()=>{vb(pg==null?[140,60,200]:bd>=20?[110,50,170]:[90,40,110])},420);
  attack(1,bd,false,()=>{D.hp[D.cur]-=bd;D.meter=Math.max(0,D.meter-1);if(g('tkh')&&tkh('raid'))D.bhp=Math.min(D.bmax,D.bhp+Math.round(bd/2));hud();after()})};
 const struck=()=>{if(dmg>0){D.bhp-=dmg;D.dealt[D.cur]+=dmg;D.G.dmg[D.cur]=(D.G.dmg[D.cur]||0)+dmg;D.meter=Math.min(4,D.meter+(exact?2:1));
   if(exact){D.crits[D.cur]++;try{if(!D.pvp)qEv('layer')}catch(e){}if(D.AR.healCrit)D.hp[D.cur]=Math.min(D.mhp[D.cur],D.hp[D.cur]+D.AR.healCrit)}if(D.leech)D.hp[D.cur]=Math.min(D.mhp[D.cur],D.hp[D.cur]+Math.round(dmg/2))}
  hud();if(D.bhp<=0)return bossDown();setTimeout(counter,250)};
 speedFx(spd);
 if(monRes){monStrike(monRes,()=>{if(dmg>0)attack(0,dmg,exact,struck);else struck()});return}
 if(dmg>0){attack(0,dmg,exact,struck);return}
 if(pg!=null)fizzleFx();setTimeout(struck,pg==null?100:450)}
/* 2.0.13: take more than 10 seconds to guess and the boss strikes (once per turn); the timer keeps running */
function slowStrike(){if(!D||D.done||D.lock||D.preview)return;D.poked=1;let bd=Math.round(10*[1,1,1.1,1.2][D.ph]*TIER[D.btier||'n'].k*(D.rage||1));
 if(D.guard[D.cur]){bd=Math.ceil(bd/2);D.guard[D.cur]=0}if(D.ward){bd=0;D.ward=0;try{$('#ndA').classList.remove('ndWard')}catch(e){}}
 const s=$('#ndInfo');if(s){const old=s.querySelector('nd-mline');if(old)old.remove();const l=doc.createElement('nd-mline');l.innerHTML=bd?'🐢 <b>Too slow!</b>':'🛡️ Blocked!';s.appendChild(l)}
 if(!bd)return;D.lock=true;vb([90,40,110]);
 attack(1,bd,false,()=>{D.hp[D.cur]-=bd;D.meter=Math.max(0,D.meter-1);hud();if(D.hp[D.cur]<=0){clearInterval(tmr);return knocked(D.cur)}D.lock=false})}
/* ---------- arena effects (no numbers) ---------- */
function speedFx(k){if(!k||RM())return;const A=$('#ndA'),e=doc.createElement('nd-spd');e.className=k;A.appendChild(e);setTimeout(()=>e.remove(),900)}
function dodgeFx(){const A=$('#ndA');face('win',700);try{A_SP&&A_SP.play('jump',{rate:1.4})}catch(e){}if(RM())return;
 A.animate([{transform:'translate3d(0,0,0)'},{transform:'translate3d(-34px,-30%,10px) rotate(-8deg)',offset:.4},{transform:'translate3d(-18px,0,0)',offset:.75},{transform:'translate3d(0,0,0)'}],{duration:620,easing:'cubic-bezier(.3,.7,.4,1)'});
 const w=doc.createElement('nd-whoosh');A.appendChild(w);setTimeout(()=>w.remove(),620);snd(900,.08,'sine',.04)}
function fizzleFx(){face('attack',600);try{A_SP&&A_SP.play('attack',{rate:1.6})}catch(e){}if(RM())return;const A=$('#ndA'),f=doc.createElement('nd-fizz');A.appendChild(f);setTimeout(()=>f.remove(),700);try{bmood('smug')}catch(e){}}
/* ---------- shots (2.0.11): anything thrown across the arena, from element a to element b ---------- */
function shot(cls,a,b,ms,done){const fl=$('#ndFx');if(!fl||!a||!b||RM()){setTimeout(()=>done&&done(),RM()?60:ms);return}const sf=fl.getBoundingClientRect(),ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect();
 const x0=ra.left+ra.width*.5-sf.left,y0=ra.top+ra.height*.4-sf.top,x1=rb.left+rb.width*.5-sf.left,y1=rb.top+rb.height*.45-sf.top,e=doc.createElement('nd-shot');e.className=cls;e.style.cssText=`left:${x0}px;top:${y0}px`;fl.appendChild(e);
 e.style.rotate=Math.atan2(y1-y0,x1-x0)*57.3+'deg';const arc=/bone|glob|fire/.test(cls)?-40:0;
 e.animate([{translate:'0 0',scale:.6},{translate:`${(x1-x0)/2}px ${(y1-y0)/2+arc}px`,scale:1.1,offset:.5},{translate:`${x1-x0}px ${y1-y0}px`,scale:1}],{duration:ms,easing:'ease-in',fill:'forwards'}).onfinish=()=>{e.remove();const p=doc.createElement('nd-pop2');p.className=cls;p.style.cssText=`left:${x1}px;top:${y1}px`;fl.appendChild(p);setTimeout(()=>p.remove(),500);done&&done()}}
/* heart dropped by a beaten monster: flies to Aris and heals a little */
function heartDrop(from){const A=$('#ndA');shot('heart',from,A,650,()=>{D.hp[D.cur]=Math.min(D.mhp[D.cur],D.hp[D.cur]+6);hud();try{A.animate([{filter:'none'},{filter:'drop-shadow(0 0 14px #ff6a8a) brightness(1.25)'},{filter:'none'}],{duration:600})}catch(e){}snd(880,.1,'sine',.05)})}
/* ---------- BATTLE ALLIES (js/nxallies.js): fight on their own every 3rd turn ---------- */
let AL_SP=null;
function allyMount(){const old=doc.querySelector('#nxD nd-ally');if(old)old.remove();AL_SP=null;if(D.pvp||D.preview||!window.NXALLY||!window.NXSP)return;const A=NXALLY.cur();if(!A||!NXSP.has(A.key))return;
 const w=doc.querySelector('#nxD nf-world');if(!w)return;const el=doc.createElement('nd-ally');el.className='a-'+A.id;w.appendChild(el);AL_SP=NXSP.mount(el,A.key);if(AL_SP&&!AL_SP.meta.a.idle)AL_SP.play('fly',{loop:true});D.ally=A}
function allyAct(){const A=D.ally,el=doc.querySelector('#nxD nd-ally');if(!A||!el||D.done)return '';const m=D.mon,M=m&&MONS[m.id],tgt=m?m.el:$('#ndB'),strong=!!(m&&A.strong.includes(m.id));
 if(m&&(strong||M.kill!=='hp'))m.dazed=1;try{AL_SP&&AL_SP.play('attack',{rate:1.3})}catch(e){}snd(600,.08,'triangle',.05);
 const land=()=>{if(D.done)return;if(m&&D.mon===m){if(strong){monGone(true)}else if(M.kill==='hp'){m.hp=Math.max(0,m.hp-14);m.el.querySelector('nd-mbar i').style.width=Math.max(0,m.hp/M.hp*100)+'%';monHud();hit(m.el,0,6,false);if(m.hp<=0)monGone(true)}else{hit(m.el,0,6,false)}}
  if(!m||A.splash){const dmg=m?6:A.boss;D.bhp-=dmg;D.dealt[D.cur]+=dmg;hit($('#ndB'),0,dmg,false);try{bmood('hurt')}catch(e){}}
  if(A.heal){D.hp[D.cur]=Math.min(D.mhp[D.cur],D.hp[D.cur]+A.heal);try{NXPFX.heal($('#ndA'),0)}catch(e){}try{$('#ndA').animate([{filter:'none'},{filter:'drop-shadow(0 0 12px #ffb3f0)'},{filter:'none'}],{duration:600})}catch(e){}}
  hud();if(D.bhp<=0){clearInterval(tmr);D.lock=true;setTimeout(bossDown,300)}};
 if(A.fx==='blade'&&!RM()){const sf=el.getBoundingClientRect(),tr=tgt.getBoundingClientRect(),dx=tr.left-sf.left-sf.width*.3;try{AL_SP&&AL_SP.play('run',{loop:true})}catch(e){}
  el.animate([{translate:'0 0'},{translate:`${dx}px 0`,offset:.45},{translate:`${dx}px 0`,offset:.6},{translate:'0 0'}],{duration:1100,easing:'ease-in-out'});setTimeout(()=>{try{AL_SP&&AL_SP.play('attack',{rate:1.6})}catch(e){}const sl=doc.createElement('nd-slash');sl.className='heavy';tgt.appendChild(sl);setTimeout(()=>sl.remove(),500);land()},520);setTimeout(()=>{try{AL_SP&&AL_SP.play('idle')}catch(e){}},1150)}
 else if(A.fx==='arrows'){for(let i=0;i<3;i++)setTimeout(()=>shot('arrow2',el,tgt,320,i===2?land:null),i*110)}
 else shot(A.fx==='fire'?'fire':'aorb',el,tgt,520,land);
 return `${A.e} <b>${A.n.replace('THE ','')}</b> ${m?(strong?'beats the monster!':'hits the monster'):'strikes!'}`}
/* ---------- MONSTERS: they come to help the boss ---------- */
const MONS={
 bats:{k:'tw_m3',n:'BAT SWARM',fly:1,kill:'warm',tip:'It keeps biting you until you beat it. A <b>warm</b> guess or better swats it.'},
 zombie:{k:'mon_zombie',sk:['mon_zombie','mon_zombie2','mon_zombie3'],n:'ZOMBIE',kill:'hot',tip:'It throws bones as it shambles closer, then bites hard. Stop it with a <b>hot</b> guess.'},
 bug:{k:'tw_m1',n:'BLOOD BUG',fly:1,kill:'warm',tip:'It drinks your health to heal the boss. A <b>warm</b> guess squashes it.'},
 chomper:{k:'tw_m6',n:'BIG-MOUTH',kill:'hot',tip:'It keeps spitting away your powers. A <b>hot</b> guess chases it off.'},
 troll:{k:'tw_troll2',n:'TROLL GUARD',kill:'hp',hp:34,tip:'It blocks your strikes and slams the ground. Break through its health first.'},
 skel:{k:'mon_skel',sk:['mon_skel','mon_skel2','mon_skel3'],n:'SKELETON WARRIOR',kill:'warm',tip:'It hurls bones at you nonstop. A <b>warm</b> guess shatters it.'},
 crus:{k:'mon_crus',sk:['mon_crus','mon_crus1','mon_crus3'],n:'SKELETON CRUSADER',kill:'hp',hp:30,tip:'An armoured guard: it blocks your strikes and slashes hard. Break through its health first.'},
 reaper:{k:'mon_reaper',sk:['mon_reaper','mon_reaper2','mon_reaper3'],n:'REAPER',kill:'hot',tip:'It reaps a big chunk of your health and gives it to the boss. Only a <b>hot</b> guess banishes it!'},
 mino:{k:'mon_mino',sk:['mon_mino','mon_mino3'],n:'MINOTAUR',kill:'hot',tip:'It charges you again and again with heavy blows. A <b>hot</b> guess stops the charge.'},
 mage:{k:'mon_necro2',sk:['mon_necro2','mon_necro3','mon_oracle1','mon_oracle2'],n:'DARK MAGE',kill:'hot',tip:'It fires magic bolts at you. A <b>hot</b> guess breaks its spell.'},
 brewer:{k:'mon_alch2',sk:['mon_alch2','mon_alch3'],n:'POTION BREWER',kill:'warm',tip:'It throws potions at you and feeds the boss. A <b>warm</b> guess stops it.'},
 sprite:{k:'minion_fairy2',n:'DARK SPRITE',fly:1,kill:'warm',tip:'It hides your hot/cold hints. A <b>warm</b> guess banishes it.'},
 /* 2.0.23: only for supreme generals (never random): keeps healing the boss until you beat it, and comes back once per phase */
 healer:{k:'minion_fairy1',sk:['minion_fairy1','minion_fairy3','mon_oracle1'],n:'DARK FAIRY',only:1,fly:1,kill:'hot',tip:'It keeps healing the boss! A <b>hot</b> guess beats it.'}};
/* when they come: one surprise in turns 3–5 · one when he enrages, then a small chance · always one in his last stand · a revenge one after a timeout. One at a time. */
function monPlan(){if(D.mon||D.preview||!window.NXSP)return null;if(D.healQ&&D.healN<4){D.healQ=0;D.healN++;return 'healer'}if(D.monCd>0){D.monCd--;return null}
 if(D.revenge){D.revenge=0;return 'revenge'}
 if(D.ph===1&&D.ex===D.monAt)return 'surprise';
 if(D.ph===2&&!D.monRage){D.monRage=1;return 'rage'}
 if(D.ph===2&&Math.random()<.15)return 'surprise';
 if(D.ph===3)return 'desperate';return null}
/* 2.0.13: the monster's health shows under the boss's bar (top right) */
const KTAG={warm:'☀️ WARM beats it',hot:'🌶️ HOT beats it',blazing:'🔥 BLAZING beats it'};
function monHud(){let h=doc.querySelector('#nxD nd-mhud');const m=D&&D.mon;if(!m){if(h){h.classList.add('out');setTimeout(()=>h.remove(),350)}return}const M=MONS[m.id];
 if(!h){h=doc.createElement('nd-mhud');const hp=doc.querySelector('#nxD nf-hp.b');if(!hp)return;hp.appendChild(h)}
 h.classList.remove('out');const pct=M.kill==='hp'?Math.max(0,m.hp/M.hp*100):100;
 h.innerHTML=`<nd-mhn><b>${m.nm||M.n}</b>${M.kill==='hp'?'':`<em>${KTAG[M.kill]||''}</em>`}</nd-mhn><nd-mhb><i style="width:${pct.toFixed(0)}%"></i></nd-mhb>`;
 h.animate([{scale:'1 1'},{scale:'1.04 1.15'},{scale:'1 1'}],{duration:260})}
function monSpawn(why,force){const rdy=k=>!window.NXLOAD||NXLOAD.ok(k);let ids=Object.keys(MONS).filter(id=>!MONS[id].only&&id!==D.lastMon&&NXSP.has(MONS[id].k));{const r=ids.filter(id=>rdy(MONS[id].k));if(r.length)ids=r}if(!ids.length)return;const id=force&&MONS[force]?force:ids[Math.floor(Math.random()*ids.length)],M=MONS[id];let sks=(M.sk||[M.k]).filter(k=>NXSP.has(k));{const r=sks.filter(rdy);if(r.length)sks=r}const K=sks[Math.floor(Math.random()*sks.length)]||M.k;
 const el=doc.createElement('nd-mon');el.className=(M.fly?'fly ':'')+id;el.innerHTML='<nd-mbar><i></i></nd-mbar><nd-mspr></nd-mspr>';$('#ndB').before(el);
 const P=NXSP.mount(el.querySelector('nd-mspr'),K);if(id==='bats')for(let i=2;i<=3;i++){const x=doc.createElement('nd-mspr');x.className='b'+i;el.appendChild(x);const Q=NXSP.mount(x,M.k);Q&&Q.play('run',{loop:true,rate:.8+i*.15})}P&&P.play(K.startsWith('minion_fairy')?'fly':'run',{loop:true});
 D.mon={id,el,P,hp:M.hp||0,step:0,born:D.ex,nm:id==='healer'?(K.startsWith('minion_fairy')?'DARK FAIRY':'EVIL MAGE'):''};if(id==='healer'){ann(D.mon.nm==='DARK FAIRY'?'🧚 HEALER!':'🧙 HEALER!',1200);el.classList.add('healer')}try{window.NXSFX&&NXSFX.play('mon_growl',.8)}catch(e){}setTimeout(monHud,0);D.lastMon=id;el.classList.toggle('hpbar',M.kill==='hp');if(id==='sprite')D.blind=1;
 try{D_SP&&D_SP.play('attack')}catch(e){}try{bmood('rage')}catch(e){}snd(90,.4,'sawtooth',.06);vb([40,30,40]);
 if(!RM())el.animate(M.fly?[{transform:'translate3d(60%,-70%,0)',opacity:0},{transform:'translate3d(0,0,0)',opacity:1}]:[{transform:'translate3d(70%,0,0)',opacity:0},{transform:'translate3d(0,0,0)',opacity:1}],{duration:700,easing:'cubic-bezier(.2,.8,.3,1)'});
 setTimeout(()=>{if(D.mon&&D.mon.el===el&&P)P.play(K.startsWith('minion_fairy')?'fly':'idle'in(NXSP.META[K].a)?'idle':'run',{loop:true})},720);
 return id==='healer'?`💚 <b>${D.mon.nm}</b> heals him! ${KTAG.hot}`:`👹 <b>${M.n}!</b> ${M.kill==='hp'?'Break its shield':(KTAG[M.kill]||'')}`}
/* what the monster does at the start of each of your turns (from the turn after it arrived) */
/* 2.0.12: monsters keep attacking on their own while your timer runs (each at its own pace), until you beat them */
const MPACE={healer:5,mage:5,brewer:6,bats:4,bug:5,sprite:6,chomper:7,zombie:6,troll:6,skel:4,crus:6,reaper:7,mino:8};
function monPulse(sec){const m=D.mon;if(!m||D.lock||D.done||sec<=0)return;if(m.born===D.ex&&sec<2)return;if(sec%(MPACE[m.id]||6))return;const t=monAct();if(t&&/step|stolen|Reaped|Bite|Magic|Potion|heals/.test(t)){const s=$('#ndInfo');if(s){const old=s.querySelector('nd-mline');if(old)old.remove();const l=doc.createElement('nd-mline');l.innerHTML=t;s.appendChild(l)}}}
function monAct(){const m=D.mon;if(!m)return '';const M=MONS[m.id],A=$('#ndA');
 if(m.dazed){m.dazed=0;return `The <b>${M.n}</b> is stunned and does nothing.`}
 const pose=()=>{try{m.P&&m.P.play('attack')}catch(e){}};
 const ouch=(n)=>{D.hp[D.cur]-=n;hit(A,1,n,false,'mon');face('hurt',700);hud();if(D.hp[D.cur]<=0&&!D.done){clearInterval(tmr);D.lock=true;setTimeout(()=>knocked(D.cur),300)}};
 if(m.id==='bats'){pose();if(!RM()){const ar=A.getBoundingClientRect(),mr=m.el.getBoundingClientRect(),dx=ar.left+ar.width*.6-(mr.left+mr.width*.5),dy=ar.top+ar.height*.3-(mr.top+mr.height*.5);m.el.animate([{translate:'0 0'},{translate:`${dx*.5}px ${dy*.2-30}px`,offset:.35},{translate:`${dx}px ${dy}px`,offset:.55},{translate:`${dx*.4}px ${dy*.3-40}px`,offset:.8},{translate:'0 0'}],{duration:1100,easing:'ease-in-out'})}setTimeout(()=>{shot('rings',m.el,A,300,()=>{});ouch(3)},560);return 'The bats swoop and bite!'}
 if(m.id==='bug'){pose();shot('beam',A,$('#ndB'),600,()=>{ouch(4);D.bhp=Math.min(D.bmax,D.bhp+4);hud();$('#ndB').animate([{filter:'none'},{filter:'drop-shadow(0 0 14px #ff2a4a)'},{filter:'none'}],{duration:600})});return 'The blood bug drains your health into the boss.'}
 if(m.id==='chomper'){const p=D.G.pow[D.cur]||{},ks=Object.keys(p).filter(k=>p[k]>0&&POW.some(x=>x[0]===k&&k!=='HEAL'));pose();if(!ks.length){shot('glob',m.el,A,520,()=>{});return 'Big-Mouth spits at you, but you have no powers left to lose.'}
  const k=ks[Math.floor(Math.random()*ks.length)];shot('glob',m.el,A,520,()=>{p[k]--;hud();const b=doc.querySelector(`#ndPw [data-pw="${k}"]`);if(b)b.animate([{transform:'scale(1)'},{transform:'scale(1.3) rotate(-10deg)',filter:'brightness(.4)'},{transform:'scale(1)'}],{duration:500})});
  const nm=(POW.find(x=>x[0]===k)||[k,'',k])[2];return `<b>${nm}</b> stolen!`}
 if(m.id==='sprite'){D.blind=1;pose();shot('dorb',m.el,A,560,()=>{ouch(2);try{A.animate([{filter:'none'},{filter:'brightness(.45) blur(1px)'},{filter:'none'}],{duration:700})}catch(e){}});return 'The dark sprite throws a shadow orb and clouds your hints.'}
 if(m.id==='zombie'){m.step++;if(!RM())m.el.style.translate=`${-m.step*14}% 0`;
  if(m.step>=3){pose();setTimeout(()=>{try{NXSFX.play('mon_bite')}catch(e){}ouch(18);monGone(false)},350);return '🧟 <b>Bite!</b>'}
  pose();shot('bone',m.el,A,520,()=>ouch(2));return m.step===2?'🧟 <b>One step away!</b>':''}
 if(m.id==='skel'){pose();shot('bone',m.el,A,480,()=>ouch(3));return 'The skeleton hurls a bone at you.'}
 if(m.id==='crus'){pose();lungeTo(m,A,()=>ouch(5));return 'The crusader charges in and slashes!'}
 if(m.id==='reaper'){pose();shot('dorb',m.el,A,520,()=>{ouch(7);D.bhp=Math.min(D.bmax,D.bhp+7);hud();$('#ndB').animate([{filter:'none'},{filter:'drop-shadow(0 0 16px #9a5aff)'},{filter:'none'}],{duration:700})});return '☠️ <b>Reaped!</b>'}
 if(m.id==='mino'){pose();lungeTo(m,A,()=>{ouch(9);try{$('#ndStage').animate([{transform:'translate(0,0)'},{transform:'translate(-10px,4px)'},{transform:'translate(8px,-4px)'},{transform:'translate(0,0)'}],{duration:380})}catch(e){}});return 'The Minotaur <b>charges</b> and slams into you!'}
 if(m.id==='mage'){pose();shot('dorb',m.el,A,560,()=>{ouch(6);try{A.animate([{filter:'none'},{filter:'hue-rotate(220deg) brightness(1.4)'},{filter:'none'}],{duration:600})}catch(e){}});return '🔮 <b>Magic bolt!</b>'}
 if(m.id==='brewer'){pose();shot('glob',m.el,A,520,()=>{ouch(4);D.bhp=Math.min(D.bmax,D.bhp+3);hud();try{NXPFX.heal($('#ndB'))}catch(e){}$('#ndB').animate([{filter:'none'},{filter:'drop-shadow(0 0 14px #5aff7a)'},{filter:'none'}],{duration:600})});return '🧪 <b>Potion!</b>'}
 if(m.id==='healer'){pose();const B=$('#ndB');shot('heal',m.el,B,600,()=>{if(!D||D.done)return;D.bhp=Math.min(D.bmax,D.bhp+5);hud();try{NXPFX.heal(B)}catch(e){}B.animate([{filter:'none'},{filter:'drop-shadow(0 0 18px #5aff8a) brightness(1.3)'},{filter:'none'}],{duration:700});
   try{const fl=$('#ndFx'),r=B.getBoundingClientRect(),sf=fl.getBoundingClientRect(),d=doc.createElement('nf-dmg');d.className='heal';d.textContent='💚';d.style.cssText=`left:${r.left+r.width/2-sf.left}px;top:${r.top+r.height*.3-sf.top}px`;fl.appendChild(d);setTimeout(()=>d.remove(),1200)}catch(e){}snd(700,.12,'sine',.05)});return `💚 <b>${m.nm}</b> heals him!`}
 if(m.id==='troll'){pose();setTimeout(()=>{const w=doc.createElement('nd-quake');$('#ndStage').appendChild(w);setTimeout(()=>w.remove(),700);$('#ndStage').animate([{transform:'translate(0,0)'},{transform:'translate(0,6px)'},{transform:'translate(0,0)'}],{duration:300});setTimeout(()=>ouch(3),280)},260);return 'The troll slams its club. The ground shakes!'}
 return ''}
/* a monster rushes at Aris, hits, and goes back */
function lungeTo(m,A,hitFn){if(RM()){hitFn();return}const ar=A.getBoundingClientRect(),mr=m.el.getBoundingClientRect(),dx=ar.left+ar.width*.55-(mr.left+mr.width*.5);try{m.P&&m.P.play('run',{loop:true})}catch(e){}
 m.el.animate([{translate:'0 0'},{translate:`${dx}px 0`,offset:.45},{translate:`${dx}px 0`,offset:.6},{translate:'0 0'}],{duration:1000,easing:'ease-in-out'});setTimeout(()=>{try{m.P&&m.P.play('attack',{rate:1.4})}catch(e){}hitFn()},470);setTimeout(()=>{try{m.P&&m.P.play('idle',{loop:true})}catch(e){}},1050)}
/* your strike lands on the monster */
function monStrike(res,done){const m=D.mon;if(!m){done();return}const A=$('#ndA');face('attack',700);try{A_SP&&A_SP.play('attack',{rate:1.4})}catch(e){}
 if(!RM()){const sl=doc.createElement('nd-slash');sl.className='heavy';A.appendChild(sl);setTimeout(()=>sl.remove(),600);A.animate([{transform:'translate3d(0,0,0)'},{transform:'translate3d(28px,-6px,10px)',offset:.5},{transform:'translate3d(0,0,0)'}],{duration:520})}
 setTimeout(()=>{hit(m.el,0,0,res==='kill');if(res==='chip'){const M=MONS[m.id];m.el.querySelector('nd-mbar i').style.width=Math.max(0,m.hp/M.hp*100)+'%';monHud();try{m.P&&m.P.meta.a.hurt&&m.P.play('hurt')}catch(e){}setTimeout(done,350)}else{monGone(true);setTimeout(done,550)}},280)}
function monGone(killed){const m=D.mon;if(!m)return;D.mon=null;monHud();D.monCd=1;if(m.id==='sprite')D.blind=0;const M=MONS[m.id];
 try{if(killed&&m.P&&m.P.meta.a.die)m.P.play('die',{hold:true})}catch(e){}
 m.el.animate(killed?[{opacity:1},{opacity:1,offset:.6},{opacity:0}]:[{opacity:1,transform:'translate3d(0,0,0)'},{opacity:0,transform:'translate3d(60%,0,0)'}],{duration:killed?900:600,fill:'forwards'}).onfinish=()=>m.el.remove();
 if(killed){snd(520,.12,'triangle',.06);try{window.NXSFX&&NXSFX.play('poof')}catch(e){}try{D.G.mk=(D.G.mk||0)+1}catch(e){}setTimeout(()=>{if(D&&!D.done)heartDrop(m.el)},250)}}
/* 2.0.11: big plain verdict after every exchange: who was closer, and how close each guess was */
function verdict(who,exact,pg,bg,s,R){const st=$('#ndStage');if(!st)return;const old=st.querySelector('nd-verdict');if(old)old.remove();
 const tp=v=>{if(v==null)return '⏰ no guess';const d=Math.abs(v-s);if(!d)return '🎯 exact';const T=TEMP.find(t=>d/R<=t[0]);return T[2]+' '+T[1]};
 const t=who===0?(exact?'🎯 PERFECT HIT!':'⚔️ YOU WERE CLOSER!'):who===1?(exact?'💀 HE HIT IT EXACTLY':'🛡️ HE WAS CLOSER'):(pg===s&&bg===s?'⚔️ BLADES LOCK!':'⚔️ CLASH: SAME DISTANCE');
 const sub=who===0?(exact?'Critical hit! A new number is drawn.':'Your guess was nearer the number, so you strike.'):who===1?(exact?'Critical! A new number is drawn.':'His guess was nearer the number, so he strikes.'):'Nobody strikes this time.';
 const v=doc.createElement('nd-verdict');v.className=who===0?'win':who===1?'lose':'tie';
 v.innerHTML=`<b>${t}</b><small>${sub}</small><nd-vrow><span class="me">YOU <i>${pg==null?'—':pg}</i> ${tp(pg)}</span><span class="bo">BOSS <i>${bg}</i> ${tp(bg)}</span></nd-vrow>`;
 st.appendChild(v);setTimeout(()=>{v.classList.add('out');setTimeout(()=>v.remove(),400)},2100)}
/* 2.0.11: how-to-win card (first duel ever, and the ? button). Pauses the turn timer while open. */
function rules(first){if(!D||D.done)return;let c=doc.querySelector('#nxD nd-rules');if(c)return;const was=!!D.G.paused;D.G.paused=1;
 const ln=D.pvp?0:blGet(blKey(D.G,D.w));
 c=doc.createElement('nd-rules');c.innerHTML=`<nd-rc><b>⚔️ HOW TO BEAT THE BOSS</b>
  <nd-rl><em>1</em><span>🔢</span><p><b>Guess the secret number</b> before the timer runs out.</p></nd-rl>
  <nd-rl><em>2</em><span>🔥</span><p><b>Closer = bigger hit.</b> Blazing hits hardest, freezing misses. <b>Exact = CRITICAL</b>, then a new number.</p></nd-rl>
  <nd-rl><em>3</em><span>⚡</span><p><b>Faster = stronger.</b> Answer early in the timer for an extra-strong strike.</p></nd-rl>
  <nd-rl><em>4</em><span>🛡️</span><p><b>He strikes back</b> after every guess: the further off you are, the harder he hits. A <b>blazing</b> guess dodges him completely.</p></nd-rl>
  <nd-rl><em>5</em><span>⏰</span><p>Take <b>more than 10 seconds</b> and he strikes you. Run out of time and he hits with <b>full force</b> and calls a monster.</p></nd-rl>
  <nd-rl><em>6</em><span>👹</span><p><b>Monsters</b> come to help him and <b>keep attacking you</b> until you beat them. A good enough guess beats them first. The message under the arena tells you how.</p></nd-rl>
  <nd-rl><em>7</em><span>⚡</span><p><b>DOUBLE</b> (💥) gives two numbers, but a bad pick <b>backfires</b>: he hits harder.</p></nd-rl>
  ${D.btier?`<nd-rtip>${D.btier==='sup'?'👑 <b>Supreme General:</b> beat his 💚 healer fast. 🛡️ Shields break on 🎯 exact.':'⚔️ <b>General:</b> 🛡️ shields break on 🎯 exact. Watch for tricks!'}</nd-rtip>`:''}
  ${ln?`<nd-rtip>💪 You have tried ${ln} time${ln>1?'s':''}: he starts with <b>${Math.min(40,10*ln)}% less health</b>.</nd-rtip>`:''}
  <label class="nd-rno"><input type="checkbox" data-rno="1" ${(()=>{try{return localStorage.getItem('nx_duel_rules2')==='1'?'checked':''}catch(e){return ''}})()}> Don’t show this again</label><button type="button" data-rz="1">${first?'GOT IT, FIGHT!':'BACK TO THE FIGHT'}</button></nd-rc>`;
 root.appendChild(c);c.querySelector('[data-rz]').onclick=()=>{const no=c.querySelector('[data-rno]').checked;c.remove();D.G.paused=was?1:0;try{if(no)localStorage.setItem('nx_duel_rules2','1');else localStorage.removeItem('nx_duel_rules2')}catch(e){}try{sfx('click')}catch(e){}}}
function next(){if(D.done)return;if(D.pvp&&!D.knock[1-D.cur])D.cur=1-D.cur;startTurn()}
function checkPhase(){const f=D.bhp/D.bmax;if(D.ph===1&&f<=.66){setPhase(2);tierPhase(2)}else if(D.ph===2&&f<=.33){setPhase(3);tierPhase(3)}
 /* supreme generals shuffle the keys every 4th exchange once enraged */
 else if(D.btier==='sup'&&D.ph>=2&&D.ex%4===0&&!D.shuf)D.shuf=1}
/* 2.0.23: generals' surprises, each telegraphed with a big word + an animation (ann text appears after the phase banner) */
function tierPhase(p){if(!D.btier||D.pvp||D.preview)return;const say=(t,h,ms)=>setTimeout(()=>{if(!D||D.done)return;ann(t,ms||1300);info(h);try{snd(140,.4,'sawtooth',.07);vb([60,30,90])}catch(e){}},1700);
 if(p===2){D.shield=D.btier==='sup'?36:24;D.shmax=D.shield;setTimeout(()=>shieldFx('up'),1700);say('SHIELD UP!','🛡️ <b>Shield up!</b> 🎯 Exact breaks it.');if(D.btier==='sup')D.healQ=1}
 if(p===3){if(D.btier==='sup'&&!D.form2){D.form2=1;D.healQ=1;D.shuf=1;setTimeout(()=>{if(!D||D.done)return;D.bhp=Math.min(D.bmax,D.bhp+Math.round(D.bmax*.2));root.classList.add('ndForm2');flash(.85,700);try{D_SP&&D_SP.play('attack')}catch(e){}hud()},1700);say('SECOND FORM!','👑 <b>Second form!</b> He heals and grows. Hold on!',1500)}
  else{D.shuf=1;say('🔀 TRICK!','🔀 <b>Trick!</b> Your keys get shuffled.')}}}
/* shield bubble on the boss: its glow fades as it soaks hits */
function shieldFx(st){const B=$('#ndB');if(!B)return;let b=B.querySelector('nd-bub');if(!D||D.shield<=0){if(b){if(st==='break'){b.classList.add('pop');setTimeout(()=>b.remove(),450);try{window.NXPFX?NXPFX.shield(B,'break'):snd(1200,.15,'square',.05)}catch(e){}}else b.remove()}return}
 if(!b){b=doc.createElement('nd-bub');B.appendChild(b)}b.style.setProperty('--sh',Math.max(.25,D.shield/(D.shmax||1)).toFixed(2));if(st==='soak'||st==='up')b.animate([{scale:'1'},{scale:'1.12'},{scale:'1'}],{duration:320});try{if(st==='up'||st==='soak')NXPFX.shield(B,st)}catch(e){}}
/* DOUBLE backfire: red burst on Aris */
function backfireFx(){const A=$('#ndA');if(!A)return;ann('BACKFIRE!',900);if(RM())return;const e=doc.createElement('nd-bfire');A.appendChild(e);setTimeout(()=>e.remove(),800)}
/* key shuffle: digits swap places for one turn, then go back */
function keyOrder(mix){const k=$('#ndKeys');if(!k)return;const ds=[...k.querySelectorAll('[data-k]')].filter(b=>/^\d$/.test(b.dataset.k)),tail=[...k.querySelectorAll('[data-k="del"],[data-k="go"]')];
 let o=mix?ds.slice().sort(()=>Math.random()-.5):ds.slice().sort((a,b)=>'1234567890'.indexOf(a.dataset.k)-'1234567890'.indexOf(b.dataset.k));o.concat(tail).forEach(b=>k.appendChild(b));k.classList.toggle('shuf',!!mix);
 if(mix&&!RM())o.forEach((b,i)=>b.animate([{transform:'rotateY(90deg)'},{transform:'none'}],{duration:260,delay:i*25,fill:'backwards'}))}

/* ---------- finisher: slow-motion timing bar ---------- */
function finisher(){D.lock=true;clearInterval(tmr);hud();const f=$('#ndFin'),z=$('#ndZone'),m=$('#ndMark'),zw=18+3*D.gb,zl=10+Math.random()*(80-zw),sp=D.G.d==='Hard'?1.6:D.G.d==='Easy'?.9:1.25,t0=performance.now();
 z.style.left=zl+'%';z.style.width=zw+'%';f.classList.add('on');root.classList.add('nfSlow');ann('FINISHER',900);let raf,fin=0;
 const pos=()=>{const t=((performance.now()-t0)/1000*sp)%2;return(t<1?t:2-t)*100},tick=()=>{m.style.left=pos()+'%';raf=requestAnimationFrame(tick)};tick();
 const go=()=>{if(fin)return;fin=1;cancelAnimationFrame(raf);const p=pos(),inZ=p>=zl&&p<=zl+zw,perf=inZ&&Math.abs(p-(zl+zw/2))<zw*.18;
  const dmg=perf?45+3*D.gb:inZ?30+2*D.gb:6;D.meter=0;D.rdy=0;if(inZ)try{if(!D.pvp)qEv('layer')}catch(e){}setTimeout(()=>{f.classList.remove('on');root.classList.remove('nfSlow');
   info(perf?'⚡ <b>PERFECT FINISHER!</b>':inZ?'⚡ <b>FINISHER LANDS!</b>':'💨 The finisher glances off…');
   attack(0,dmg,perf||inZ,()=>{D.bhp-=dmg;D.dealt[D.cur]+=dmg;D.G.dmg[D.cur]=(D.G.dmg[D.cur]||0)+dmg;hud();if(D.bhp<=0)return bossDown();checkPhase();setTimeout(()=>{D.lock=false;hud();startTurn()},500)})},250)};
 $('#ndFinGo').onclick=go;f.onclick=e=>{if(e.target===f)go()}}

/* ---------- boss surprise moves (2.0.3): built from the packs' JUMP / RUN frames, zombie and fairy minions ---------- */
const SUR={charge:{e:'🐂',m:1.2,ph:1},leap:{e:'💥',m:1.35,ph:2},summon:{e:'🧟',m:1,add:8,ph:3}};
const MIN={ice:'fairy2',astral:'fairy2',elementa:'fairy1',jungle:'fairy3',buganda:'fairy3',roman:'zombie',samurai:'zombie',gold:'zombie',cyber:'zombie',atlantis:'zombie'};
const MIN_N={zombie:'RISEN GRUNT',fairy1:'FIRE SPRITE',fairy2:'FROST SPRITE',fairy3:'THORN SPRITE'};
const surIcon=k=>k==='summon'?((MIN[D.w]||'zombie')==='zombie'?'🧟':'🧚'):SUR[k].e;
const surName=k=>k==='charge'?'CHARGE':k==='leap'?'LEAP SLAM':MIN_N[MIN[D.w]||'zombie']+' SUMMONED';
function rollSur(exact){if(D.forceSur&&!exact){const k=D.forceSur;D.forceSur=null;return k}if(D.pvp||exact||!D_SP||!window.NXSP)return null;const ch=[0,.17,.26,.36][D.ph]*(D.G.d==='Easy'?.5:1);if(Math.random()>ch)return null;
 const opts=Object.keys(SUR).filter(k=>SUR[k].ph<=D.ph&&k!==D.lastSur&&(k!=='summon'||NXSP.has('minion_'+(MIN[D.w]||'zombie'))));return opts.length?opts[Math.floor(Math.random()*opts.length)]:null}
function gap(){const a=$('#ndA').getBoundingClientRect(),b=$('#ndB').getBoundingClientRect();return Math.max(40,(b.left+b.width*.35)-(a.left+a.width*.6))}
/* turn prompt: the range already sits on the arena chip, so this line rotates short battle cues by phase instead of repeating it */
const CUES=[0,['<b>Guess close and fast!</b> Exact = critical.','Read the hint. <b>Strike true.</b>','A <b>blazing</b> guess dodges his strike.','Far guesses get hit hard. <b>Narrow it down.</b>','Fast answers hit harder. <b>Don’t wait!</b>'],
 ['He is <b>ENRAGED</b>. Stay sharp.','Every miss feeds his fury.','He hits harder now. <b>Hit first.</b>','Watch his signature move.','Keep the pressure on!'],
 ['<b>LAST STAND</b>. Your criticals hit 30% harder.','One clean hit could end this.','He is desperate. <b>Finish it.</b>','Hold your nerve.','Now or never!']];
function cue(){D.cueN=(D.cueN||0)+1;if(D.cueN===1){const ln=D.pvp?0:blGet(blKey(D.G,D.w));return '<b>Guess close and fast!</b>'+(D.G.fin?' · 👑 <b>Supreme</b>':'')+(ln?` · 💪 Boss −${Math.min(40,10*ln)}%`:'')}const L=CUES[D.ph]||CUES[1];return L[(D.cueN+Math.floor(Math.random()*2))%L.length]}
function surprise(k,dmg,crit,done){const B=$('#ndB'),A=$('#ndA'),px=gap();try{bmood('rage')}catch(e){}ann(surName(k),1100);snd(70,.5,'sawtooth',.07);vb([60,30,60]);
 const land=(heavy)=>{hit(A,1,dmg,crit||heavy);face('hurt',1100);if(heavy){$('#ndStage').animate([{transform:'translate(0,0)'},{transform:'translate(0,8px)'},{transform:'translate(-6px,-4px)'},{transform:'translate(0,0)'}],{duration:420});const r=doc.createElement('nd-dust');A.appendChild(r);setTimeout(()=>r.remove(),700)}};
 if(k==='charge'){D_SP.play('run',{loop:true});
  const an=B.animate([{transform:'translate3d(0,0,0)'},{transform:`translate3d(${-px}px,0,30px)`,offset:.42},{transform:`translate3d(${-px+10}px,0,30px)`,offset:.6},{transform:'translate3d(0,0,0)'}],{duration:1500,easing:'cubic-bezier(.5,0,.4,1)'});
  setTimeout(()=>D_SP.play('attack'),560);setTimeout(()=>land(false),760);setTimeout(()=>D_SP.play('run',{loop:true}),1000);an.onfinish=()=>{D_SP.play('idle');done&&done()};return}
 if(k==='leap'){D_SP.play('jump');
  const an=B.animate([{transform:'translate3d(0,0,0)'},{transform:'translate3d(10px,6px,0)',offset:.12},{transform:`translate3d(${-px*.5}px,-46%,40px)`,offset:.38},{transform:`translate3d(${-px}px,0,30px)`,offset:.56},{transform:`translate3d(${-px}px,0,30px)`,offset:.7},{transform:'translate3d(0,0,0)'}],{duration:1600,easing:'ease-in-out'});
  setTimeout(()=>land(true),900);an.onfinish=()=>{D_SP.play('idle');done&&done()};return}
 /* summon: the boss casts, a minion rushes or flies in, strikes, and is gone */
 const mk=MIN[D.w]||'zombie',fairy=mk!=='zombie',m=doc.createElement('nd-minion');m.className=fairy?'fly':'run';m.style.translate='0 0 60px';B.before(m);const P=NXSP.mount(m,'minion_'+mk);D_SP.play('attack');
 const mr=m.getBoundingClientRect(),ar=A.getBoundingClientRect(),dx=Math.max(40,mr.left-(ar.left+ar.width*.55));
 if(!fairy){P.play('run',{loop:true});const an=m.animate([{transform:'translate3d(40%,0,0)',opacity:0},{transform:'translate3d(0,0,0)',opacity:1,offset:.15},{transform:`translate3d(${-dx}px,0,0)`,offset:.55},{transform:`translate3d(${-dx}px,0,0)`,offset:1}],{duration:1700,easing:'linear',fill:'forwards'});
  setTimeout(()=>P.play('attack'),930);setTimeout(()=>land(false),1150);setTimeout(()=>P.play('die',{hold:true}),1450);an.onfinish=()=>{m.animate([{opacity:1},{opacity:0}],{duration:400,fill:'forwards'}).onfinish=()=>m.remove();D_SP.play('idle');done&&done()};return}
 P.play('fly',{loop:true});const an=m.animate([{transform:'translate3d(30%,-60%,0)',opacity:0},{transform:'translate3d(0,0,0)',opacity:1,offset:.3},{transform:'translate3d(-10px,-6px,0)',offset:.6},{transform:'translate3d(30%,-70%,0)',opacity:0}],{duration:2100,easing:'ease-in-out',fill:'forwards'});
 setTimeout(()=>{P.play('attack');setTimeout(()=>{const b=doc.createElement('nd-ball');b.style.backgroundImage=`url(img/bosses/minion_${mk}_ball.webp)`;m.appendChild(b);
  b.animate([{transform:'translate(0,0) scale(.6)'},{transform:`translate(${-dx}px,${Math.round(ar.top+ar.height*.45-mr.top-mr.height*.4)}px) scale(1.1)`}],{duration:380,easing:'ease-in',fill:'forwards'}).onfinish=()=>{b.remove();land(false)}},380)},640);
 an.onfinish=()=>{m.remove();D_SP.play('idle');done&&done()}}

/* ---------- 3D moves ---------- */
function attack(who,dmg,crit,done){if(who===1&&!D.pvp){try{NXSFX.play('boss_atk',.8)}catch(e){}}if(who===1&&D.sur){const k=D.sur;D.sur=null;D.lastSur=k;if(!RM()&&D_SP)return surprise(k,dmg,crit,done)}
 const A=$(who===0?'#ndA':'#ndB'),B=$(who===0?'#ndB':'#ndA'),dir=who===0?1:-1,rm=RM();face(who===0?(crit?'crit':'attack'):'attack');
 if(crit&&!rm){root.classList.add('nfSlow');ann(who===0?'CRITICAL!':'OUCH!',900);$('#ndCam').animate([{transform:'translateZ(0)'},{transform:`translateZ(140px) translateX(${-dir*40}px)`,offset:.4},{transform:'translateZ(0)'}],{duration:1300,easing:'cubic-bezier(.3,.8,.3,1)'})}
 /* 2.0.8: Aris's strike depends on how close her guess was: JAB (cold), SLASH (warm), HEAVY STRIKE (hot), PERFECT POWER STRIKE (exact) */
 const sty=who!==0?'slash':crit?'power':(['freezing','cold'].includes(D.tier)?'jab':['hot','blazing'].includes(D.tier)?'heavy':'slash');
 const dur=rm?60:crit?900:sty==='jab'?420:sty==='heavy'?780:560,lunge=sty==='jab'?14:sty==='heavy'?48:26,lift=sty==='heavy'?-14:-6;
 if(who===0&&A_SP&&!crit)A_SP.play('attack',{rate:sty==='jab'?2.2:sty==='heavy'?1.05:1.5});
 
 A.classList.remove('bfSwing');void A.offsetWidth;A.classList.add('bfSwing');setTimeout(()=>A.classList.remove('bfSwing'),dur);
 const leap=A.animate([{transform:'translate3d(0,0,0)'},{transform:`translate3d(${dir*-8}px,0,0)`,offset:.2},{transform:`translate3d(${dir*(who===0?lunge:26)}px,${who===0?lift:-6}px,12px)`,offset:.5},{transform:'translate3d(0,0,0)'}],{duration:dur,easing:'cubic-bezier(.3,.7,.4,1)'});
 {const ra=A.getBoundingClientRect(),rb=B.getBoundingClientRect();root.style.setProperty('--pd',Math.round(Math.abs((rb.left+rb.width/2)-(ra.left+ra.width/2)))+'px')}
 if(who===0&&!rm){const sl=doc.createElement('nd-slash'),bow=A_SP&&/aris_(tunic|ember|fairy)/.test(doc.querySelector('#ndAB nd-sprite')?.style.backgroundImage||''),fz=fairyId();sl.className=(crit?'crit ':'')+(bow?'arrow ':'')+(fz?'magic '+fz+' ':'')+sty;A.appendChild(sl);setTimeout(()=>sl.remove(),dur);
  if(bow){const extra=sty==='jab'?0:sty==='slash'?1:sty==='heavy'?2:3;for(let i=1;i<=extra;i++)setTimeout(()=>{const a2=doc.createElement('nd-slash');a2.className='arrow '+(fz?'magic '+fz+' ':'')+sty;a2.style.marginTop=(i%2?-10:10)*Math.ceil(i/2)+'px';A.appendChild(a2);setTimeout(()=>a2.remove(),dur)},i*80)}
  if(sty==='heavy')setTimeout(()=>{$('#ndStage').animate([{transform:'translate(0,0)'},{transform:'translate(-9px,4px)'},{transform:'translate(8px,-4px)'},{transform:'translate(0,0)'}],{duration:340})},dur*.55)}
 const pr=doc.createElement('nd-proj');pr.textContent=who===0?(crit&&D.sec!=null?D.sec:(fairyId()?'✨':/aris_(tunic|ember)/.test(doc.querySelector('#ndAB nd-sprite')?.style.backgroundImage||'')?'🏹':'🗡️')):(PROJ[D.w]||'🔱');if(crit)pr.className='crit';
 A.appendChild(pr);setTimeout(()=>pr.remove(),dur);
 snd(who===0?330:180,.12,'sawtooth',.05);if(who===1&&D_SP)D_SP.play('attack');
 setTimeout(()=>{hit(B,who,dmg,crit);if(who===1)face('hurt',1100);else if(crit)face('win',1100);try{bmood(who===0?'hurt':'smug');setTimeout(()=>{try{if(D&&!D.done)bmood(D.ph>=2?'rage':'idle')}catch(e){}},900)}catch(e){}},dur*.55);
 leap.onfinish=()=>{root.classList.remove('nfSlow');done&&done()}}
function hit(B,who,dmg,crit,src){try{window.NXSFX&&NXSFX.play(who===0?'hit':'swing',crit?1:.8)}catch(e){}
 try{if(window.NXPFX){if(who===0&&crit)NXPFX.strike(B,$('#ndStage'));if(who===1&&D.gHit){D.gHit=0;NXPFX.block(B)}}}catch(e){}
 try{const V=window.NXSFX&&NXSFX.voice;if(V){if(who===0){if(crit||Math.random()<.6)V(crit?'aris_atk':'aris_grunt',.9);if(B&&B.id==='ndB')setTimeout(()=>V('boss_hurt',.9),320)}else{setTimeout(()=>{try{NXSFX.play('aris_hurt',.85)}catch(e){}},60);if(src!=='mon'&&(crit||Math.random()<.5))setTimeout(()=>V('boss_laugh',.85),620)}}}catch(e){}const dir=who===0?1:-1,rm=RM();B.classList.remove('nfHurt');void B.offsetWidth;B.classList.add('nfHurt');
 if(!rm){B.animate([{transform:'translate3d(0,0,0)'},{transform:`translate3d(${dir*(crit?40:20)}px,-8px,0) rotateZ(${dir*(crit?16:7)}deg)`,offset:.3},{transform:'translate3d(0,0,0)'}],{duration:crit?700:420,easing:'cubic-bezier(.2,.8,.3,1)'});
  $('#ndStage').animate([{transform:'translate(0,0)'},{transform:'translate(-6px,3px)'},{transform:'translate(5px,-3px)'},{transform:'translate(0,0)'}],{duration:crit?420:260})}
 fx(crit?'fanfare':'click');snd(crit?140:220,crit?.3:.12,'square',.06);vb(crit?[50,30,90]:[30]);
 const fl=$('#ndFx'),r=B.getBoundingClientRect(),s=fl.getBoundingClientRect(),x=r.left+r.width/2-s.left,y=r.top+r.height*.4-s.top;
 /* 2.0.11b: no damage numbers; the size of the burst shows how hard the hit was */
 const ring=doc.createElement('nf-ring');ring.style.cssText=`left:${x}px;top:${y}px;--rs:${Math.min(2.6,.6+dmg/14)}`;if(crit)ring.className='crit';fl.appendChild(ring);setTimeout(()=>ring.remove(),600);
 if(!rm)for(let i=0;i<(crit?24:Math.max(4,Math.round(dmg/2)));i++){const p=doc.createElement('nf-spark');const a=Math.random()*Math.PI*2,v=30+Math.random()*(crit?110:60);p.style.cssText=`left:${x}px;top:${y}px`;fl.appendChild(p);
  p.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*v}px),calc(-50% + ${Math.sin(a)*v}px)) scale(.2)`,opacity:0}],{duration:500+Math.random()*300,easing:'ease-out'}).onfinish=()=>p.remove()}
 if(crit){const f=doc.createElement('nf-flash');fl.appendChild(f);f.animate([{opacity:.9},{opacity:0}],{duration:450}).onfinish=()=>f.remove()}}
function clash(){face('attack',900);if(RM())return;$('#ndA').animate([{transform:'none'},{transform:'translate3d(65px,-20px,20px)',offset:.45},{transform:'none'}],{duration:600});$('#ndB').animate([{transform:'none'},{transform:'translate3d(-65px,-20px,20px)',offset:.45},{transform:'none'}],{duration:600});
 setTimeout(()=>{const fl=$('#ndFx'),s=fl.getBoundingClientRect();for(let i=0;i<16;i++){const p=doc.createElement('nf-spark');p.style.cssText=`left:${s.width/2}px;top:${s.height*.45}px`;fl.appendChild(p);const a=Math.random()*Math.PI*2,v=40+Math.random()*70;
  p.animate([{transform:'translate(-50%,-50%)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*v}px),calc(-50% + ${Math.sin(a)*v}px)) scale(.2)`,opacity:0}],{duration:600}).onfinish=()=>p.remove()}snd(1200,.08,'square',.05)},270)}

/* ---------- endings: everything happens in the arena (no separate ending scene) ---------- */
function knocked(i){if(!D.pvp&&D.AR.revive&&!D.revived){D.revived=true;D.hp[0]=D.AR.revive;hud();ann('PHOENIX RISES!',1500);try{sfx('fanfare')}catch(e){}info('🦅 <b>Phoenix Aegis!</b> You rise again with '+D.AR.revive+' HP.');face('attack',1500);const A=$('#ndA');A.classList.add('ndRise');setTimeout(()=>A.classList.remove('ndRise'),1500);D.lock=false;setTimeout(startTurn,1500);return}if(!D.pvp){return bossWins()}D.knock[i]=true;try{NXSFX.play('aris_ko',.9)}catch(e){}ann(pname(i)+' DOWN!',1300);
 if(D.knock[0]&&D.knock[1]){const w=D.dealt[0]===D.dealt[1]?(D.last===0?D.cur:1-D.cur):(D.dealt[0]>D.dealt[1]?0:1);return end(w)}
 info(`💀 <b>${pname(i)}</b> is out! ${pname(1-i)} fights on alone.`);D.cur=1-i;setTimeout(startTurn,1400)}
function bossDown(){try{if(!D.pvp&&!D.preview)blSet(blKey(D.G,D.w),0)}catch(e){}D.done=true;D.lock=true;clearInterval(tmr);hud();const w=D.pvp?(D.dealt[0]===D.dealt[1]?D.cur:(D.dealt[0]>D.dealt[1]?0:1)):0;
 if(D.pvp)$('#ndPn').textContent=pname(w);
 const B=$('#ndB');B.classList.add('ndDazed');try{bmood('hurt')}catch(e){}try{if(D_SP)D_SP.play('hurt',{loop:true,rate:.55})}catch(e){}
 const st=doc.createElement('nd-stars');st.innerHTML='<i>⭐</i><i>✨</i><i>⭐</i>';B.appendChild(st);
 face('attack');root.classList.add('ndFinish');fx('glitch');snd(70,.8,'sawtooth',.06);
 info(`${D.pvp?`<b>${pname(w)}</b>, `:''}⚡ <b>He's dazed!</b> Tap to deliver the final blow!`);
 /* 2.0.26: the FINAL BLOW button lives on the keypad with a 3-second fuse. Miss it and the boss gets back up with some HP and the fight resumes
   (vs a player, or in a preview, it still lands by itself). */
 const solo=!D.pvp&&!D.preview,FUSE=3000;
 const btn=doc.createElement('button');btn.className='ndFB';btn.innerHTML=`<nd-fbe>⚡</nd-fbe><b>FINAL BLOW</b><small>TAP NOW!</small>${solo?'<nd-fuse><i></i></nd-fuse>':''}`;const pad=root.querySelector('nf-pad');root.classList.add('fbOn');(pad||$('#ndStage')).appendChild(btn);
 if(solo){const f=btn.querySelector('nd-fuse i');if(f)f.animate([{width:'100%'},{width:'0%'}],{duration:FUSE,easing:'linear',fill:'forwards'})}
 let fired=0;const go=()=>{if(fired)return;fired=1;btn.remove();root.classList.remove('fbOn');st.remove();try{if(!D.pvp)NXSFX.play('boss_die')}catch(e){}finalBlow(w)};btn.onclick=go;
 const recover=()=>{if(fired||!D||D!==dRef)return;fired=1;btn.remove();root.classList.remove('fbOn','ndFinish');st.remove();
  const heal=Math.max(25,Math.round(D.bmax*.22));D.bhp=heal;D.done=false;D.lock=true;D.rage=1.4;B.classList.remove('ndDazed');B.classList.add('ndRage');try{bmood('rage')}catch(e){}try{if(D_SP)D_SP.play('idle',{loop:true})}catch(e){}
  try{const[x,y]=(()=>{const r=B.getBoundingClientRect(),s2=$('#ndFx').getBoundingClientRect();return[r.left+r.width/2-s2.left,r.top+r.height*.3-s2.top]})();const e=doc.createElement('nd-pop');e.className='big';e.textContent='+'+heal+' ❤️';e.style.cssText=`left:${x}px;top:${y}px`;$('#ndFx').appendChild(e);setTimeout(()=>e.remove(),900)}catch(e){}
  ann('HE’S ENRAGED!',1200);try{NXSFX.play('boss_laugh')}catch(e){}try{g('shake')(true)}catch(e){}snd(120,.5,'sawtooth',.06);face('hurt',900);
  info(`😤 <b>Too slow!</b> ${esc(bossName())} is back with ${heal} HP and hits <b>harder</b>!`);hud();try{newSecret(false)}catch(e){}try{checkPhase()}catch(e){}
  setTimeout(()=>{if(D===dRef&&!D.done){D.lock=false;hud();startTurn()}},1300)};
 const dRef=D;setTimeout(solo?recover:go,solo?FUSE:(RM()?600:5000))}
/* 2.0.6: sprite finishing sequence. Uses the fighters' real animations (attack / jump / hurt / die), no camera zoom (keeps sprites sharp),
   hit-stop on every impact, slash streaks in the world colour, afterimages on the dash, a slow-motion X-slash and the boss's death frames. */
/* 2.0.26: a different victory word each time (never the same twice in a row) */
const WINW=['ANNIHILATION!','VICTORY!','UNSTOPPABLE!','LEGENDARY!','K.O.!','DEMOLISHED!','TOTAL TRIUMPH!','CHAMPION!','FLAWLESS!','BOSS DOWN!','GLORIOUS!','DOMINATION!'];let WINL='';
const winWord=()=>{let w;do{w=WINW[Math.floor(Math.random()*WINW.length)]}while(w===WINL&&WINW.length>1);WINL=w;return w};
function finalBlow(w){if(A_SP&&D_SP&&!RM())return finisher2(w);return finalBlowOld(w)}
function finisher2(w,force){const A=$('#ndA'),B=$('#ndB'),fl=$('#ndFx'),stg=$('#ndStage'),ac=getComputedStyle(root).getPropertyValue('--ac').trim()||'#ffb347';
 const at=(ms,f)=>setTimeout(()=>{try{f()}catch(e){console.error('finisher',e)}},ms);
 const ctr=el=>{const r=el.getBoundingClientRect(),s=fl.getBoundingClientRect();return[r.left+r.width/2-s.left,r.top+r.height*.5-s.top,r,s]};
 const shake=(ms,a)=>stg.animate([{transform:'translate(0,0)'},{transform:`translate(${-a}px,${a*.5}px)`},{transform:`translate(${a}px,${-a*.4}px)`},{transform:`translate(${-a*.5}px,${a*.3}px)`},{transform:'translate(0,0)'}],{duration:ms});
 const spark=(x,y,n,c,v,up)=>{for(let i=0;i<n;i++){const p=doc.createElement('nf-spark');p.style.cssText=`left:${x}px;top:${y}px;background:${c}`;fl.appendChild(p);const a=up?(-Math.PI/2+(Math.random()-.5)*1.2):Math.random()*Math.PI*2,d=v*(.4+Math.random());
  p.animate([{transform:'translate(-50%,-50%) scale(1.2)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*d}px),calc(-50% + ${Math.sin(a)*d}px)) scale(.2)`,opacity:0}],{duration:420+Math.random()*(up?700:320),easing:'cubic-bezier(.1,.7,.3,1)'}).onfinish=()=>p.remove()}};
 const slash=(x,y,ang,big)=>{const e=doc.createElement('nd-cut');if(big)e.className='big';e.style.cssText=`left:${x}px;top:${y}px;--a:${ang}deg`;fl.appendChild(e);setTimeout(()=>e.remove(),big?900:420)};
 const pop=(t,x,y,big)=>{const e=doc.createElement('nd-pop');e.textContent=t;if(big)e.className='big';e.style.cssText=`left:${x}px;top:${y}px`;fl.appendChild(e);setTimeout(()=>e.remove(),900)};
 const mv=(el,from,to,ms,ease)=>el.animate([{translate:from},{translate:to}],{duration:ms,easing:ease||'ease-out',fill:'forwards'});
 const bow=(()=>{try{return ['tunic','ember'].includes(NXARM.eq().id)||!!fairyId()}catch(e){return false}})(),gapPx=gap();
 /* melee reach from the fighters' BODIES (torso centres), not their sprite frames, so wide frames (wizards) don't pull Aris inside the boss */
 const bodyReach=()=>{try{const sa=A.querySelector('nd-sprite'),sb=B.querySelector('nd-sprite'),ra=sa.getBoundingClientRect(),rb=sb.getBoundingClientRect(),ak='aris_'+((window.NXARM&&NXARM.eq().id)||'tunic');
   const ea=BODYE[ak],eb=BODYE[D.w];if(ea&&eb){const aFront=ra.left+ra.width*ea[1],bFront=rb.left+rb.width*(1-eb[1]);return Math.max(16,bFront-aFront-8)}
   const ca=BODYC[ak]!=null?BODYC[ak]:.42,cb=BODYC[D.w]!=null?BODYC[D.w]:.45,ax=ra.left+ra.width*ca,bx=rb.left+rb.width*(1-cb);return Math.max(20,bx-ax-rb.height*.30-ra.height*.12)}catch(e){return Math.max(24,gapPx-62)}};
 const reach=bow?14:bodyReach();
 const S={ax:'0px',ay:'0',bx:0,by:0,rot:0};
 const aTo=(x,y,ms,ease)=>{mv(A,`${S.ax} ${S.ay}`,`${x} ${y}`,ms,ease);S.ax=x;S.ay=y};
 const bTo=(dx,y,rot,ms,ease)=>{const nx=S.bx+dx;B.animate([{translate:`${S.bx}px ${S.by}%`,rotate:`${S.rot}deg`},{translate:`${nx}px ${y}%`,rotate:`${rot}deg`}],{duration:ms,easing:ease||'cubic-bezier(.2,.9,.3,1)',fill:'forwards'});S.bx=nx;S.by=y;S.rot=rot};
 const flinch=(i,heavy)=>{D_SP.play('hurt',{rate:2});root.classList.add('ndStop');setTimeout(()=>root.classList.remove('ndStop'),70);shake(170,heavy?9:5);fx('click');snd(280-i*40,.09,'square',.07);vb([25]);bTo(heavy?10:6,S.by,S.rot,160)};
 const arrow=(big,cb,from,to,ang)=>{const[ax,ay]=from||ctr(A),[tx,ty]=to||ctr(B),e=doc.createElement('nd-arrow');e.className=(big||'')+(fairyId()?' magic '+fairyId():'');const dx=tx-ax-30,dy=ty-ay,len=Math.hypot(dx,dy),deg=ang!=null?ang:Math.atan2(dy,dx)*57.3;
  e.style.cssText=`left:${ax}px;top:${ay}px;rotate:${deg}deg`;fl.appendChild(e);e.animate([{transform:'translateX(0) scaleX(.6)'},{transform:`translateX(${len}px) scaleX(1)`}],{duration:big==='final'?260:150,easing:'cubic-bezier(.5,0,1,.6)',fill:'forwards'}).onfinish=()=>{e.remove();cb&&cb()}};
 const volley=(n,big,cb,from)=>{const[ax,ay]=from||ctr(A),[tx,ty,r]=ctr(B);let left=n;for(let i=0;i<n;i++)setTimeout(()=>{const oy=ty+(i-(n-1)/2)*r.height*.09,ox=tx+(Math.random()-.5)*r.width*.15;
   arrow(big&&i===n-1?big:'',()=>{spark(ox,oy,5,'#fff',35);if(--left===0&&cb)cb()},[ax+20,ay-6+(i-(n-1)/2)*6],[ox,oy])},i*45)};
 const wave=(n,cb)=>{const[ax,ay]=ctr(A),[tx,ty,r]=ctr(B);let left=n;for(let i=0;i<n;i++)setTimeout(()=>{const e=doc.createElement('nd-wave');const oy=ty+(i-(n-1)/2)*r.height*.12;e.style.cssText=`left:${ax+20}px;top:${ay}px;--r:${(i-(n-1)/2)*18}deg`;fl.appendChild(e);
   e.animate([{transform:`translate(0,0) rotate(var(--r)) scale(.6)`,opacity:1},{transform:`translate(${tx-ax-30}px,${oy-ay}px) rotate(var(--r)) scale(1.15)`,opacity:1}],{duration:200,easing:'cubic-bezier(.4,0,1,.7)',fill:'forwards'}).onfinish=()=>{e.remove();spark(tx,oy,6,ac,45);if(--left===0&&cb)cb()}},i*55)};
 const ghost=(tx,ty,life,tint,front,flip)=>{const sp=A.querySelector('nd-sprite');if(!sp)return null;const g=sp.cloneNode(true),wr=doc.createElement('nd-ghost');if(tint)wr.className='ph';if(flip)g.style.transform='scaleX(-1)';wr.appendChild(g);wr.style.translate=`${tx} ${ty}`;if(front)B.after(wr);else A.parentNode.insertBefore(wr,A);
  if(life)wr.animate([{opacity:.6},{opacity:0}],{duration:life,fill:'forwards'}).onfinish=()=>wr.remove();return wr};
 const lb=doc.createElement('nd-lb');stg.appendChild(lb);
 let style=force||'blade';if(!force)try{if(window.NXFIN)style=NXFIN.pick()}catch(e){}if(!FIN_MOVES[style])style='blade';
 const ctx={A,B,fl,stg,ac,at,ctr,shake,spark,slash,pop,mv,aTo,bTo,flinch,arrow,volley,wave,ghost,bow,gapPx,reach,S};
 info('⚡ <b>FINAL BLOW!</b>');B.classList.remove('ndDazed');
 /* lock-in: letterbox + charge */
 requestAnimationFrame(()=>lb.classList.add('on'));A.classList.add('ndCharge');face('attack');snd(220,.45,'sawtooth',.05);setTimeout(()=>snd(440,.35,'sawtooth',.05),180);vb([30]);
 at(470,()=>A.classList.remove('ndCharge'));
 /* the killing blow, shared by every style: label, flash, death frames, thrown back, crash, victory */
 ctx.kill=(t,o)=>{o=o||{};at(t,()=>{const[x,y]=ctr(B);flash(1,520);shake(520,16);snd(55,.9,'square',.11);vb([90,40,160]);spark(x,y,34,ac,140);spark(x,y,16,'#fff',90);
   if(o.beam!==false){const bm=doc.createElement('nd-beam');bm.style.top=y+'px';fl.appendChild(bm);setTimeout(()=>bm.remove(),700)}
   pop(o.label||'FINAL BLOW!',x,y-70,true);try{bmood('dead')}catch(e){}D_SP.play('die',{hold:true,rate:.75});
   const air=S.by<0,fall=air?760:480;B.animate([{translate:`${S.bx}px ${S.by}%`,rotate:`${S.rot}deg`},{translate:`${S.bx+(o.knock||38)*.75}px ${S.by*.4}%`,rotate:'6deg',offset:.55},{translate:`${S.bx+(o.knock||38)}px 0`,rotate:'0deg'}],{duration:fall,easing:'cubic-bezier(.25,.6,.4,1)',fill:'forwards'});S.bx+=(o.knock||38);S.by=0;S.rot=0;
   at(fall,()=>{root.classList.remove('ndSlowmo');const[x2,,r,s]=ctr(B),gy=r.bottom-s.top-r.height*.08;
    const ring=doc.createElement('nd-crater');ring.style.cssText=`left:${x2}px;top:${gy}px`;fl.appendChild(ring);setTimeout(()=>ring.remove(),1100);
    for(let i=0;i<8;i++){const sm=doc.createElement('nd-smoke');sm.style.cssText=`left:${x2+(i-3.5)*18}px;top:${gy-8}px`;fl.appendChild(sm);setTimeout(()=>sm.remove(),1600)}
    spark(x2,gy,24,'#c9b796',100);shake(420,12);snd(50,.6,'square',.1);vb([80,40,120]);B.classList.add('ndKO')});
   at(fall+300,()=>{A_SP.play('jump',{rate:1.2});aTo('0px','0',600,'ease-in-out')});
   at(fall+950,()=>{lb.classList.remove('on');face('win');const perfect=!D.pvp&&D.hp[0]>=D.mhp[0];ann(winWord(),1800);try{if(!D.pvp)NXSFX.voice('aris_win',.95)}catch(e){};if(perfect)setTimeout(()=>ann('PERFECT DUEL',1200),1300);fx('fanfare');
    A_SP.play('jump',{loop:true});try{burst(['🏆','⚔️','✨','🪙'],34)}catch(e){}});
   at(fall+2700,()=>{lb.remove();end(w)})})};
 FIN_MOVES[style](ctx)}
const WRATH_N={roman:'THUNDERSTRIKE',cyber:'OVERLOAD',samurai:'STORM OF BLADES',ice:'BLIZZARD',buganda:'EARTHQUAKE',gold:'SANDSTORM',astral:'SUPERNOVA',atlantis:'TIDAL GEYSER',jungle:'WILD ROOTS',elementa:'INFERNO'};
const FIN_MOVES={
 /* ⚔️ BLADE STORM: dash (or step and draw), three hits, launcher, slow-motion X-slash */
 blade(c){const{A,B,at,ctr,slash,spark,pop,aTo,bTo,flinch,arrow,volley,wave,ghost,bow,reach,ac}=c;
  at(480,()=>{if(bow){aTo(reach+'px','0',200);return}for(let i=0;i<4;i++)setTimeout(()=>{const g=ghost(`${reach*i/4}px`,'0',380);},i*40);aTo(reach+'px','0',170,'cubic-bezier(.6,0,.9,.6)');snd(600,.08,'sine',.04)});
  [[700,-28,'HIT!'],[1000,24,'HIT!'],[1300,-8,'CRUSH!']].forEach(([t,ang,txt],i)=>{at(t,()=>A_SP.play('attack',{rate:bow?2.2:1.7}));
   at(t+(bow?160:110),()=>(bow?(f=>volley(4,i===2?'heavy':'',f)):(f=>wave(i===2?3:2,f)))(()=>{const[x,y]=ctr(B);slash(x-10,y-10,ang,false);spark(x,y,i===2?20:12,i===2?ac:'#fff',i===2?95:60);pop(txt,x+(i-1)*22,y-50-i*8,i===2);flinch(i,i===2)}))});
  at(1650,()=>{if(bow)A_SP.play('attack',{rate:1.6});else{A_SP.play('jump',{rate:1.5});aTo((reach+10)+'px','-34%',330,'cubic-bezier(.2,.8,.4,1)')}
   (bow?(f=>setTimeout(()=>volley(5,'heavy',f),180)):(f=>f()))(()=>{const[x,y]=ctr(B);slash(x,y,-70,false);spark(x,y,22,'#fff',110);flash(.6,260);c.shake(260,10);snd(140,.3,'square',.08);vb([50,30,70]);pop('LAUNCH!',x,y-60,true);D_SP.play('hurt',{rate:1.4});bTo(22,-24,16,420,'cubic-bezier(.2,.8,.4,1)')})});
  at(2120,()=>{root.classList.add('ndSlowmo');A_SP.play('attack',{rate:.8});snd(90,.9,'sawtooth',.06);fx('glitch');if(bow){setTimeout(()=>volley(6,''),0);setTimeout(()=>arrow('final'),200)}else setTimeout(()=>wave(4),60)});
  at(2420,()=>{const[x,y]=ctr(B);slash(x,y,-35,true);setTimeout(()=>slash(x,y,35,true),90);if(!bow)aTo((reach-10)+'px','0',420,'cubic-bezier(.5,0,.8,.5)')});
  c.kill(2420,{label:bow?'PIERCING SHOT!':'FINAL BLOW!'})},
 /* ☄️ SKY BREAKER: up out of frame, target lock, meteor slam (archer: arrow rain, then one giant arrow) */
 sky(c){const{A,B,fl,at,ctr,spark,pop,aTo,flinch,arrow,bow,gapPx,ac}=c;
  at(480,()=>{A_SP.play('jump',{rate:1.3});aTo(bow?'0px':Math.round(gapPx*.45)+'px','-190%',420,'cubic-bezier(.3,.6,.5,1)');snd(500,.2,'sine',.05);D_SP.play('hurt',{loop:true,rate:.6})});
  at(900,()=>{const[x,,r,s]=ctr(B);const t=doc.createElement('nd-target');t.style.cssText=`left:${x}px;top:${r.bottom-s.top-r.height*.06}px`;fl.appendChild(t);setTimeout(()=>t.remove(),1400);snd(880,.1,'square',.03);setTimeout(()=>snd(880,.1,'square',.03),250)});
  if(!bow){at(1500,()=>{A.style.translate='';const tx=Math.max(20,gapPx-40)+'px';c.S.ax=tx;c.S.ay='-190%';A.animate([{translate:`${tx} -190%`},{translate:`${tx} 0`}],{duration:230,easing:'cubic-bezier(.7,0,1,.5)',fill:'forwards'});c.S.ay='0';A_SP.play('attack',{rate:1.3});root.classList.add('ndSlowmo')});
   at(1730,()=>{const[x,y,r,s]=ctr(B);const p=doc.createElement('nd-vbeam');p.style.left=x+'px';fl.appendChild(p);setTimeout(()=>p.remove(),900);spark(x,r.bottom-s.top,30,ac,130,true)});
   c.kill(1730,{label:'SKY BREAKER!',knock:24,beam:false});return}
  at(1250,()=>{aTo('0px','0',260,'cubic-bezier(.7,0,1,.5)');A_SP.play('attack',{rate:1.4})});
  at(1500,()=>{const[x,y,r,s]=ctr(B);for(let i=0;i<14;i++)setTimeout(()=>{const ox=x+(Math.random()-.5)*r.width*.6,oy=y+(Math.random()-.3)*r.height*.4;arrow(i%5===4?'heavy':'',()=>{spark(ox,oy,6,'#fff',40);if(i%3===0)flinch(i,false)},[ox-70,oy-260],[ox,oy],75)},i*45)});
  at(2150,()=>{root.classList.add('ndSlowmo');const[x,y]=ctr(B);arrow('final',null,[x-60,y-300],[x,y],78)});
  c.kill(2420,{label:'ARROW STORM!',knock:30})},
 /* 👥 PHANTOM RUSH: four afterimages cut through from every side, freeze, every cut lands at once */
 phantom(c){const{A,B,fl,at,ctr,slash,spark,pop,aTo,flinch,arrow,volley,ghost,bow,ac}=c;const cuts=[];const cc=Math.max(60,ctr(B)[0]-ctr(A)[0]),gapPx=cc;
  const spots=bow?[['-4%','-40%'],['10%','-8%'],['-10%','6%'],['18%','-30%']]:[[(cc+60)+'px','-10%'],[(cc-10)+'px','-40%'],[(cc+40)+'px','5%'],[(cc-30)+'px','-20%']];
  at(480,()=>{A.classList.add('ndPhase');snd(300,.3,'sine',.05);setTimeout(()=>snd(600,.2,'sine',.05),120)});
  spots.forEach(([gx,gy],i)=>at(640+i*170,()=>{const g=ghost(gx,gy,bow?900:520,true,!bow,!bow&&i%2===0);
   if(g)g.animate([{scale:'1.4',filter:'brightness(3)'},{scale:'1',filter:'brightness(1.4)'}],{duration:140,easing:'ease-out'});
   setTimeout(()=>{const[x,y]=ctr(B);if(bow){const[ax,ay,r]=ctr(A);volley(3,'heavy',()=>{spark(x,y,10,ac,60);flinch(i,false)},[ax+r.width*parseFloat(gx)/100,ay+r.height*parseFloat(gy)/100])}else{const a=[-40,35,-10,60][i];cuts.push(a);slash(x,y,a,false);spark(x,y,10,'#fff',55);flinch(i,false)}},bow?120:150)}));
  at(1400,()=>{if(bow){A_SP.play('attack',{rate:1.6});setTimeout(()=>volley(6,''),40);setTimeout(()=>arrow('final'),260)}else{A_SP.play('attack',{rate:2});aTo((gapPx+90)+'px','0',170,'cubic-bezier(.6,0,.9,.6)');for(let i=0;i<4;i++)setTimeout(()=>ghost(`${(gapPx+90)*i/4}px`,'0',360),i*35)}});
  at(1620,()=>{root.classList.add('ndFreeze');A_SP.pause&&A_SP.pause(1);D_SP.pause&&D_SP.pause(1);A.classList.remove('ndPhase');pop('…',ctr(B)[0],ctr(B)[1]-60,false);snd(1200,.05,'sine',.03)});
  at(2050,()=>{root.classList.remove('ndFreeze');A_SP.pause&&A_SP.pause(0);D_SP.pause&&D_SP.pause(0);const[x,y]=ctr(B);(cuts.length?cuts:[-40,35,-10,60]).forEach((a,i)=>setTimeout(()=>slash(x,y,a,true),i*40))});
  c.kill(2050,{label:'PHANTOM RUSH!',knock:bow?30:-30})},
 /* 🌋 ELEMENTAL WRATH: the world's element erupts beneath him, lifts him, and he falls */
 wrath(c){const{A,B,fl,at,ctr,spark,pop,aTo,bTo,flinch,bow,ac}=c;
  at(480,()=>{A.classList.add('ndCharge');A_SP.play('attack',{rate:.5});snd(110,1.2,'sawtooth',.05)});
  at(650,()=>{const[x,,r,s]=ctr(B);const cr=doc.createElement('nd-rune');cr.style.cssText=`left:${x}px;top:${r.bottom-s.top-r.height*.06}px`;fl.appendChild(cr);setTimeout(()=>cr.remove(),2600);
   const iv=setInterval(()=>{spark(x+(Math.random()-.5)*r.width*.6,r.bottom-s.top,3,ac,90,true)},70);setTimeout(()=>clearInterval(iv),1000);c.shake(900,3)});
  at(1350,()=>{A.classList.remove('ndCharge');const[x,y,r,s]=ctr(B);const p=doc.createElement('nd-erupt');p.style.left=x+'px';fl.appendChild(p);setTimeout(()=>p.remove(),1400);
   flash(.85,380);c.shake(420,14);snd(60,.9,'sawtooth',.09);fx('glitch');spark(x,r.bottom-s.top,40,ac,160,true);D_SP.play('hurt',{rate:1.2});bTo(6,-30,-8,520,'cubic-bezier(.2,.8,.4,1)');pop(WRATH_N[D.w]||'WRATH',x,y-80,true)});
  at(1600,()=>{const[x,y]=ctr(B);spark(x,y,20,'#fff',90);flinch(2,true)});
  c.kill(1900,{label:(WRATH_N[D.w]||'WRATH')+'!',knock:20})},
 /* 🌪️ WHIRLWIND (2.0.26): Aris spins into him, six whirling cuts lift him off the ground, then a crossing slam (archer: a spiral of arrows from every side) */
 whirl(c){const{A,B,at,ctr,slash,spark,pop,aTo,bTo,flinch,arrow,ghost,bow,reach,ac}=c;
  at(480,()=>{if(!bow){aTo(reach+'px','0',180,'cubic-bezier(.6,0,.9,.6)');for(let i=0;i<3;i++)setTimeout(()=>ghost(`${reach*i/3}px`,'0',320),i*45)}snd(520,.25,'sine',.05)});
  for(let i=0;i<6;i++)at(680+i*140,()=>{A_SP.play('attack',{rate:2.6});if(!bow)A.animate([{scale:'1 1'},{scale:'-1 1'},{scale:'1 1'}],{duration:140});
   const hitIt=()=>{const[x,y]=ctr(B);slash(x,y,[-60,30,-15,70,-40,10][i],false);spark(x,y,10+i*2,i%2?ac:'#fff',55+i*8);if(i%2)pop(['SPIN!','WHIRL!','SPIN!'][i>>1],x+(i%3-1)*26,y-56-i*5,i===5);flinch(i,i===5);bTo(2,-7*(i+1),i%2?10:-10,130)};
   if(bow){const[x,y,r]=ctr(B),a=i*1.05,R0=r.height*.9;arrow(i===5?'heavy':'',hitIt,[x+Math.cos(a)*R0,y+Math.sin(a)*R0*.7],[x,y])}else hitIt();snd(380+i*60,.07,'square',.05)});
  at(1600,()=>{root.classList.add('ndSlowmo');A_SP.play(bow?'attack':'jump',{rate:1.2});if(!bow)aTo((reach+6)+'px','-38%',260,'cubic-bezier(.2,.8,.4,1)');snd(90,.8,'sawtooth',.06);fx('glitch')});
  at(1880,()=>{const[x,y]=ctr(B);if(bow)arrow('final',null,null,[x,y]);slash(x,y,-45,true);setTimeout(()=>slash(x,y,45,true),80);if(!bow)aTo((reach-8)+'px','0',300,'cubic-bezier(.6,0,.9,.5)')});
  c.kill(1950,{label:'WHIRLWIND!',knock:34})},
 /* 🌟 STAR NOVA (2.0.26): Aris gathers a star of light, it fires as a beam, and the star bursts on him */
 nova(c){const{A,B,fl,at,ctr,spark,pop,flinch,bow,ac}=c;let orb=null;
  at(480,()=>{A.classList.add('ndCharge');A_SP.play('attack',{rate:.45});const[ax,ay]=ctr(A);orb=doc.createElement('nd-orb');orb.style.cssText=`left:${ax+24}px;top:${ay-10}px`;fl.appendChild(orb);
   orb.animate([{scale:'.1'},{scale:'1'}],{duration:800,easing:'cubic-bezier(.2,.8,.4,1)',fill:'forwards'});snd(160,1,'sine',.06);
   const iv=setInterval(()=>{const a=Math.random()*Math.PI*2,d=70;const p=doc.createElement('nf-spark');p.style.cssText=`left:${ax+24+Math.cos(a)*d}px;top:${ay-10+Math.sin(a)*d}px;background:${ac}`;fl.appendChild(p);
    p.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${-Math.cos(a)*d}px),calc(-50% + ${-Math.sin(a)*d}px)) scale(.3)`,opacity:.2}],{duration:380,easing:'ease-in'}).onfinish=()=>p.remove()},45);setTimeout(()=>clearInterval(iv),800)});
  at(1300,()=>{A.classList.remove('ndCharge');A_SP.play('attack',{rate:1.4});const[x,y]=ctr(B);if(orb){const[ox,oy]=[parseFloat(orb.style.left),parseFloat(orb.style.top)];orb.animate([{translate:'0 0',scale:'1'},{translate:`${x-ox}px ${y-oy}px`,scale:'.6'}],{duration:220,easing:'cubic-bezier(.6,0,1,.6)',fill:'forwards'}).onfinish=()=>{orb.remove();orb=null}}
   const bm=doc.createElement('nd-beam');bm.style.top=y+'px';fl.appendChild(bm);setTimeout(()=>bm.remove(),600);snd(880,.3,'sawtooth',.05)});
  [1540,1660,1780].forEach((t,i)=>at(t,()=>{const[x,y,r]=ctr(B);spark(x+(Math.random()-.5)*r.width*.4,y+(Math.random()-.5)*r.height*.3,14,i%2?'#fff':ac,80);pop(['★','★★','★★★'][i],x+(i-1)*30,y-60-i*8,i===2);flinch(i,i===2);flash(.4,160)}));
  at(1880,()=>{root.classList.add('ndSlowmo');fx('glitch')});
  c.kill(2000,{label:'STAR NOVA!',knock:40})},
 /* 🪨 QUAKE SMASH (2.0.26): Aris leaps and slams the ground; three shockwaves race to him and bounce him higher each time (archer: a heavy arrow splits the ground) */
 quake(c){const{A,B,fl,at,ctr,spark,pop,aTo,bTo,flinch,arrow,bow,ac}=c;
  at(480,()=>{A_SP.play('jump',{rate:1.3});if(!bow)aTo('20px','-70%',300,'cubic-bezier(.2,.8,.4,1)');snd(400,.2,'sine',.05)});
  at(820,()=>{A_SP.play('attack',{rate:1.6});if(!bow)aTo('20px','0',160,'cubic-bezier(.7,0,1,.5)');else{const[bx,,rb,s2]=ctr(B);arrow('heavy',null,null,[bx,rb.bottom-s2.top-rb.height*.1])}});
  for(let i=0;i<3;i++)at(1000+i*260,()=>{const[ax,,ra,s]=ctr(A),[bx,by,rb]=ctr(B),gy=ra.bottom-s.top-ra.height*.06;
   const ring=doc.createElement('nd-crater');ring.style.cssText=`left:${ax}px;top:${gy}px`;fl.appendChild(ring);ring.animate([{translate:'0 0'},{translate:`${bx-ax}px 0`}],{duration:240,easing:'ease-in',fill:'forwards'});setTimeout(()=>ring.remove(),700);
   c.shake(260,6+i*3);snd(70-i*8,.35,'square',.08);vb([40]);
   setTimeout(()=>{spark(bx,rb.bottom-s.top,14+i*6,'#c9b796',70+i*20,true);pop(['BOOM!','BOOM!!','QUAKE!'][i],bx+(i-1)*24,by-60-i*10,i===2);flinch(i,i===2);bTo(2,-12*(i+1),i%2?8:-8,180)},240)});
  at(1900,()=>{root.classList.add('ndSlowmo');flash(.5,240);fx('glitch')});
  c.kill(2000,{label:'QUAKE SMASH!',knock:30})},
 /* ⚡ THUNDER CHAIN (2.0.26): Aris raises her weapon, five lightning bolts chain down on him, the last one is huge */
 thunder(c){const{A,B,fl,at,ctr,spark,pop,flinch,ac}=c;
  at(480,()=>{A.classList.add('ndCharge');A_SP.play('attack',{rate:.5});root.classList.add('ndStorm');snd(90,1.4,'sawtooth',.04);c.shake(1200,2)});
  for(let i=0;i<5;i++)at(900+i*190,()=>{const[x,y,r,s]=ctr(B),ox=x+(i===4?0:(Math.random()-.5)*r.width*.5);const b=doc.createElement('nd-vbeam');b.className='bolt'+(i===4?' big':'');b.style.left=ox+'px';fl.appendChild(b);setTimeout(()=>b.remove(),i===4?700:260);
   flash(i===4?.9:.35,i===4?300:120);spark(ox,r.bottom-s.top-r.height*.3,10+i*3,i%2?'#fff':ac,60+i*10);snd(1400-i*150,.12,'square',.05);vb([30]);
   if(i<4){pop(['ZAP!','ZAP!','CRACK!','ZAP!'][i],ox,y-60-i*6,false);flinch(i,i===3)}});
  at(1660,()=>{A.classList.remove('ndCharge');root.classList.add('ndSlowmo')});
  at(2000,()=>root.classList.remove('ndStorm'));
  c.kill(1660,{label:'THUNDER CHAIN!',knock:26,beam:false})}};
function finalBlowOld(w){const A=$('#ndA'),B=$('#ndB'),cam=$('#ndCam'),fl=$('#ndFx'),stg=$('#ndStage'),rm=RM(),ac=getComputedStyle(root).getPropertyValue('--ac').trim()||'#ffb347';
 const at=(ms,f)=>setTimeout(()=>{try{f()}catch(e){console.error('finalBlow',e)}},rm?ms*.15:ms);
 const pos=el=>{const r=el.getBoundingClientRect(),s=fl.getBoundingClientRect();return[r.left+r.width/2-s.left,r.top+r.height*.45-s.top]};
 const spark=(x,y,n,c,v)=>{if(rm)return;for(let i=0;i<n;i++){const p=doc.createElement('nf-spark');p.style.cssText=`left:${x}px;top:${y}px;background:${c||'#fff6c0'}`;fl.appendChild(p);const a=Math.random()*Math.PI*2,d=(v||60)*(.4+Math.random());
  p.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*d}px),calc(-50% + ${Math.sin(a)*d}px)) scale(.2)`,opacity:0}],{duration:450+Math.random()*350,easing:'ease-out'}).onfinish=()=>p.remove()}};
 const pop=(t,x,y,big)=>{const e=doc.createElement('nd-pop');e.textContent=t;if(big)e.className='big';e.style.cssText=`left:${x}px;top:${y}px`;fl.appendChild(e);setTimeout(()=>e.remove(),900)};
 const shake=(ms,a)=>{if(!rm)stg.animate([{transform:'translate(0,0)'},{transform:`translate(${-a}px,${a/2}px)`},{transform:`translate(${a}px,${-a/2}px)`},{transform:`translate(${-a/2}px,${a/3}px)`},{transform:'translate(0,0)'}],{duration:ms})};
 info('⚡ <b>FINAL BLOW!</b>');
 /* 1 · charge up */
 face('attack');A.classList.add('ndCharge');snd(220,.5,'sawtooth',.05);setTimeout(()=>snd(440,.4,'sawtooth',.05),200);
 if(!rm)cam.animate([{transform:'translateZ(0)'},{transform:'translateZ(110px) translateX(70px)'}],{duration:420,fill:'forwards',easing:'cubic-bezier(.3,.8,.3,1)'});
 /* 2 · dash + three-hit combo */
 at(420,()=>{A.classList.remove('ndCharge');A.classList.add('ndDash');if(!rm)A.animate([{transform:'translate3d(0,0,0)'},{transform:'translate3d(118px,0,24px)'}],{duration:160,fill:'forwards',easing:'ease-in'});
  if(!rm)cam.animate([{transform:'translateZ(110px) translateX(70px)'},{transform:'translateZ(130px) translateX(-30px)'}],{duration:500,fill:'forwards'})});
 ['HIT!','HIT!','SMASH!'].forEach((t,i)=>at(600+i*170,()=>{const[x,y]=pos(B);pop(t,x+(i-1)*24,y-20-i*10,i===2);spark(x,y,i===2?18:10,i===2?ac:'#fff',i===2?90:55);shake(160,i===2?9:5);
  fx('click');snd(300-i*60,.08,'square',.07);vb([20]);B.animate([{transform:'translate3d(0,0,0)'},{transform:`translate3d(${10+i*6}px,-4px,0) rotateZ(${6+i*4}deg)`},{transform:'translate3d(0,0,0)'}],{duration:150});
  try{bmood('hurt')}catch(e){}}));
 /* 3 · uppercut launch */
 at(1150,()=>{const[x,y]=pos(B);pop('UPPERCUT!',x,y-40,true);spark(x,y,26,'#fff',120);flash(.85,350);shake(300,12);snd(120,.35,'square',.08);vb([60,30,90]);
  A.classList.remove('ndDash');if(!rm)A.animate([{transform:'translate3d(118px,0,24px)'},{transform:'translate3d(110px,-70px,24px) rotateZ(-12deg)'},{transform:'translate3d(0,0,0)'}],{duration:700,fill:'forwards',easing:'cubic-bezier(.3,.7,.4,1)'});
  B.classList.remove('ndDazed');if(!rm)B.animate([{transform:'translate3d(0,0,0) rotate(0)'},{transform:'translate3d(30px,-330px,0) rotate(540deg)'}],{duration:520,fill:'forwards',easing:'cubic-bezier(.2,.8,.4,1)'});
  if(!rm)cam.animate([{transform:'translateZ(130px) translateX(-30px)'},{transform:'translateZ(30px) translateX(-40px) rotateX(-9deg)'}],{duration:600,fill:'forwards'});
  /* his weapon and helmet fly off */
  ['🪖',PROJ[D.w]||'🔱'].forEach((e,k)=>{const f=doc.createElement('nd-piece');f.textContent=e;f.style.cssText=`left:${x}px;top:${y-30}px`;fl.appendChild(f);
   f.animate([{transform:'translate(-50%,-50%) rotate(0)',opacity:1},{transform:`translate(calc(-50% + ${k?110:-90}px),calc(-50% - 120px)) rotate(${k?400:-360}deg)`,opacity:1,offset:.5},{transform:`translate(calc(-50% + ${k?150:-130}px),calc(-50% + 90px)) rotate(${k?720:-640}deg)`,opacity:.9}],{duration:rm?50:1100,easing:'cubic-bezier(.3,.6,.4,1)',fill:'forwards'})})});
 /* 4 · lightning pillar */
 at(1700,()=>{const[x]=pos(B);const pl=doc.createElement('nd-pillar');pl.style.left=x+'px';fl.appendChild(pl);flash(1,420);snd(60,.9,'sawtooth',.09);fx('glitch');shake(420,14);setTimeout(()=>pl.remove(),900)});
 /* 5 · crash into the floor */
 at(2050,()=>{if(!rm)B.animate([{transform:'translate3d(30px,-330px,0) rotate(540deg)'},{transform:'translate3d(40px,0,0) rotate(720deg)'}],{duration:240,fill:'forwards',easing:'cubic-bezier(.7,0,1,.6)'})});
 at(2290,()=>{const[x,y]=pos(B);B.classList.add('ndDown');try{bmood('dead')}catch(e){}
  const ring=doc.createElement('nd-crater');ring.style.cssText=`left:${x+20}px;top:${y+60}px`;fl.appendChild(ring);setTimeout(()=>ring.remove(),1100);
  spark(x+20,y+60,30,'#c9b796',110);shake(500,16);snd(55,.7,'square',.1);vb([100,50,150]);
  for(let i=0;i<7;i++){const s2=doc.createElement('nd-smoke');s2.style.cssText=`left:${x+20+(i-3)*16}px;top:${y+55}px`;fl.appendChild(s2);setTimeout(()=>s2.remove(),1600)}
  if(!rm)cam.animate([{transform:'translateZ(30px) translateX(-40px) rotateX(-9deg)'},{transform:'translateZ(0)'}],{duration:900,fill:'forwards',easing:'ease-out'})});
 /* 6 · banner, 7 · victory pose */
 at(2750,()=>{face('win');const perfect=!D.pvp&&D.hp[0]>=D.mhp[0];ann(winWord(),1800);try{if(!D.pvp)NXSFX.voice('aris_win',.95)}catch(e){};if(perfect)setTimeout(()=>ann('PERFECT DUEL',1200),1300);fx('fanfare');
  if(!rm)A.animate([{transform:'translate3d(0,0,0)'},{transform:'translate3d(0,-60px,0) rotateY(360deg)',offset:.5},{transform:'translate3d(0,0,0) rotateY(720deg)'}],{duration:900,easing:'cubic-bezier(.3,.7,.4,1)'});
  try{burst(['🏆','⚔️','✨','🪙'],34)}catch(e){}});
 at(4300,()=>end(w))}
function flash(o,ms){const f=doc.createElement('nf-flash');$('#ndFx').appendChild(f);f.animate([{opacity:o},{opacity:0}],{duration:ms}).onfinish=()=>f.remove()}
function bossWins(){try{if(!D.pvp&&!D.preview&&!D.G.rush){const k=blKey(D.G,D.w);blSet(k,Math.min(4,blGet(k)+1))}}catch(e){}D.done=true;D.lock=true;clearInterval(tmr);hud();face('hurt');setTimeout(()=>{try{NXSFX.play('aris_ko',.95)}catch(e){}},250);const A=$('#ndA'),B=$('#ndB');
 if(A_SP&&!RM()){try{if(D_SP)D_SP.play('attack');A_SP.play('die',{hold:true,rate:.9});A.animate([{translate:'0 0',rotate:'0deg'},{translate:'-18% -6%',rotate:'-8deg',offset:.25},{translate:'-70% 0',rotate:'-14deg',offset:.6},{translate:'-160% 4%',rotate:'-20deg'}],{duration:1300,delay:250,easing:'cubic-bezier(.3,.2,.5,1)',fill:'forwards'})}catch(e){}}else A.classList.add('ndFall');setTimeout(()=>face('ko'),700);
 setTimeout(()=>{try{const fl=$('#ndFx'),r=A.getBoundingClientRect(),s0=fl.getBoundingClientRect();for(let i=0;i<6;i++){const e=doc.createElement('nd-smoke');e.style.cssText=`left:${r.left-s0.left+r.width*(.1+i*.12)}px;top:${r.bottom-s0.top-6}px`;fl.appendChild(e);setTimeout(()=>e.remove(),1600)}snd(70,.4,'square',.08);vb([60,40,80])}catch(e){}},1000);ann('DEFEATED',1600);fx('buzz');snd(90,.6,'sawtooth',.07);
 try{bmood('smug')}catch(e){}if(!RM())B.animate([{transform:'translate3d(0,0,0)'},{transform:'translate3d(0,-26px,0) scale(1.05)'},{transform:'translate3d(0,0,0)'},{transform:'translate3d(0,-18px,0) scale(1.04)'},{transform:'translate3d(0,0,0)'}],{duration:1100,easing:'ease-in-out'});
 info(`💀 <b>${bossName()}</b> laughs over the arena… Train harder and come back!`);setTimeout(()=>end(1),2300)}
function end(w){if(D&&D.G&&D.G.rush)return rushEnd(w);if(D&&D.preview){root.classList.add('ended');setTimeout(()=>{root.classList.remove('on','ndFinish','pv','ended');root.querySelectorAll('#ndA,#ndB').forEach(e=>{e.getAnimations().forEach(a=>a.cancel());e.classList.remove('ndKO')});D=null},600);return}
 D.done=true;clearInterval(tmr);const G=D.G;
 G.duel={hp:D.hp.slice(),mhp:D.mhp.slice(),bhp:Math.max(0,D.bhp),bmax:D.bmax,dealt:D.dealt.slice(),crits:D.crits.slice(),ex:D.ex,ph:D.ph,pvp:D.pvp,win:w};
 G.secret=D.sec;G.busy=false;G.kxEnd=1; /* the boss already died in the arena: skip the separate ending scene */
 root.classList.add('ended');setTimeout(()=>{root.classList.remove('on','ndFinish');root.querySelectorAll('.nfKO,.ndDown,.ndDazed,.ndCharge,.ndDash,.ndFall').forEach(e=>e.classList.remove('nfKO','ndDown','ndDazed','ndCharge','ndDash','ndFall'));
  root.querySelectorAll('#ndA,#ndB').forEach(e=>e.getAnimations().forEach(a=>a.cancel()));$('#ndCam').getAnimations().forEach(a=>a.cancel());D=null;try{finish(w)}catch(e){console.error('duel finish',e)}},700)}

/* ---------- replace the shield phase ---------- */
const _enter=window.enterBoss;
window.enterBoss=function(trig){const G=g('G');if(!G)return _enter.apply(this,arguments);
 /* 2.0.11b: no boss in 2-player matches: the first to reach the target wins the match */
 if(G.mode==='PVP'){G.busy=true;try{toast(`🏆 <b>${(G.names&&G.names[trig])||'Player '+(trig+1)}</b> reaches the target first!`)}catch(e){}setTimeout(()=>{try{if(g('G')===G&&!G.done)Function('w','finish(w)')(trig)}catch(e){}},900);return}
 const[lo,hi]=G.D.boss;G.boss=true;G.cur=trig;Object.assign(G,{lo,hi,kLo:lo,kHi:hi,layers:0,total:0,broken:0,bk:null,own:[],dmg:[0,0],armor:0,vit:[0,0]});
 if(G.mode==='AI'&&!G.cf)G.names[1]='KIRAXO';
 G.busy=true;try{play('boss')}catch(e){}
 /* 2.0.3: a full-screen duel title card covers the game straight away, so the old shield-phase screen never shows */
 let gone=0;const it=intro(trig),go=()=>{if(gone)return;gone=1;if(g('G')===G&&!G.done)open(G,trig);it.classList.add('out');setTimeout(()=>it.remove(),600)};
 /* 2.0.21: the card also waits until the duel's sprites and music are cached (js/nxload.js; instant when they already are) */
 const rd=window.NXLOAD?NXLOAD.duel(it,trig):Promise.resolve();
 it.addEventListener('click',()=>{if(Date.now()-it._t0>700)rd.then(go)});setTimeout(()=>rd.then(go),RM()?1400:2600)};
/* fighter portrait for the HUD: crops the head (topmost opaque part) out of frame 0 of the idle sheet */
const PFC={};
function portrait(el,key,flip){if(!el||!window.NXSP||!NXSP.has(key))return;const M=NXSP.META[key];el.innerHTML='';const c=doc.createElement('canvas');c.width=c.height=96;el.appendChild(c);
 const draw=im=>{const t=doc.createElement('canvas');t.width=M.fw;t.height=M.fh;const x=t.getContext('2d');x.drawImage(im,0,0);
  let hd=PFC[key];if(!hd){const d=x.getImageData(0,0,M.fw,M.fh).data;let top=-1;for(let y=0;y<M.fh&&top<0;y++)for(let X=0;X<M.fw;X++)if(d[(y*M.fw+X)*4+3]>60){top=y;break}
   const band=Math.round(M.fh*.16);let sx=0,n=0;for(let y=top;y<Math.min(M.fh,top+band);y++)for(let X=0;X<M.fw;X++)if(d[(y*M.fw+X)*4+3]>60){sx+=X;n++}
   hd=PFC[key]={cx:n?sx/n:M.fw/2,top:Math.max(0,top)}}
  const sz=M.fh*.4,sx0=Math.max(0,Math.min(M.fw-sz,hd.cx-sz/2)),sy0=Math.max(0,hd.top+sz*.04),cx=c.getContext('2d');
  if(flip){cx.translate(96,0);cx.scale(-1,1)}cx.drawImage(t,sx0,sy0,sz,sz,0,0,96,96)};
 const im=new Image();im.onload=()=>draw(im);im.src=`img/bosses/${key}_idle.webp`}
/* body centre of a sprite (torso band of idle frame 0), so wide frames (wizards) do not push the character off-centre */
const BODYC={},BODYE={};
function bodyC(key){if(BODYE[key]||!window.NXSP||!NXSP.has(key))return;const M=NXSP.META[key],im=new Image();im.onload=()=>{const t=doc.createElement('canvas');t.width=M.fw;t.height=M.fh;const x=t.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,M.fw,M.fh).data;
 let sx=0,n=0,rows=0;const col=new Uint16Array(M.fw);for(let y=Math.floor(M.fh*.35);y<Math.floor(M.fh*.85);y+=2){rows++;for(let X=0;X<M.fw;X++)if(d[(y*M.fw+X)*4+3]>60){sx+=X;n++;col[X]++}}
 /* solid body only: columns filled in at least a third of the band (skips thin spears, staffs, swords) */
 let l=-1,r=-1;for(let X=0;X<M.fw;X++)if(col[X]>=rows*.33){if(l<0)l=X;r=X}BODYC[key]=n?sx/n/M.fw:.5;BODYE[key]=l<0?null:[l/M.fw,r/M.fw]};im.src=`img/bosses/${key}_idle.webp`}
function centreBody(box,key,flip){const sp=box&&box.querySelector('nd-sprite');if(!sp)return;const M=NXSP.META[key];
 const apply=c=>{const f=flip?1-c:c;requestAnimationFrame(()=>{const w=sp.getBoundingClientRect().width;sp.style.position='absolute';sp.style.bottom='0';sp.style.left=`calc(50% - ${(f*w).toFixed(1)}px)`})};
 if(BODYC[key]!=null)return apply(BODYC[key]);const im=new Image();im.onload=()=>{const t=doc.createElement('canvas');t.width=M.fw;t.height=M.fh;const x=t.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,M.fw,M.fh).data;
  let sx=0,n=0;for(let y=Math.floor(M.fh*.35);y<Math.floor(M.fh*.75);y+=2)for(let X=0;X<M.fw;X++)if(d[(y*M.fw+X)*4+3]>60){sx+=X;n++}
  BODYC[key]=n?sx/n/M.fw:.5;apply(BODYC[key])};im.src=`img/bosses/${key}_idle.webp`}
const TAG={roman:'The Legion\u2019s champion bars the gate.',cyber:'The machine has already calculated your defeat.',samurai:'One cut. One answer. No mercy.',
 ice:'The cold remembers every mistake.',buganda:'The war drums are calling for your fall.',gold:'The desert keeps everything it buries.',astral:'The stars have already chosen a winner.',
 atlantis:'The tide drags the careless under.',jungle:'Something in the leaves is hunting you.',elementa:'Every element answers to him.'};
function intro(trig){const w=W(),it=doc.createElement('nd-intro');it._t0=Date.now();it.style.setProperty('--ac',AC[w]||'#ffb347');
 let who='YOU';try{who=nm(trig)}catch(e){}const nmv=bossName();
 it.innerHTML=`<nd-ib></nd-ib><nd-ik>${who} reached the target</nd-ik><nd-it>⚔️ BOSS DUEL ⚔️</nd-it>
 <nd-vs><nd-iv class="a"></nd-iv><nd-ix>VS</nd-ix><nd-iv class="b"></nd-iv></nd-vs>
 <nd-in>${nmv}</nd-in><nd-ig>${TAG[w]||TAG.roman}</nd-ig><nd-ir>Closer guess attacks · Exact guess = critical</nd-ir><nd-iskip>tap to start</nd-iskip>`;
 doc.body.appendChild(it);
 try{const ak='aris_'+((window.NXARM&&NXARM.eq().id)||'tunic');if(window.NXSP&&NXSP.has(ak)){NXSP.mount(it.querySelector('nd-iv.a'),ak);centreBody(it.querySelector('nd-iv.a'),ak,false)}if(window.NXSP&&NXSP.has(w)){NXSP.mount(it.querySelector('nd-iv.b'),w);centreBody(it.querySelector('nd-iv.b'),w,true)}}catch(e){}
 try{shake(true);sfx('glitch');vib([200,80,200,80,400]);tone(55,1.2,'sawtooth',.3);setTimeout(()=>tone(48,.8,'square',.2),400)}catch(e){}
 return it}
/* finisher preview from the Armory: same arena, equipped armour, a dazed boss as the training dummy; no game state is touched */
function preview(style){if(D&&!D.preview)return;if(!root)build();['#ndA','#ndB'].forEach(q=>{const e=$(q);if(!e)return;try{e.getAnimations().forEach(x=>x.cancel())}catch(_){}e.style.translate='';e.classList.remove('ndKO','ndDown','ndDazed','ndRage','ndCharge','ndDash','ndFall')});
 root.classList.remove('ndSlowmo','ndStop','ndFinish','p2','p3','ended','fbOn','ndStorm');root.querySelectorAll('nd-mon,.ndFB,nd-stars').forEach(e=>e.remove());const w=W();root.style.setProperty('--ac',AC[w]||'#ffb347');root.dataset.w=w;root.classList.add('scn');root.dataset.arena=w;
 const akey='aris_'+((window.NXARM&&NXARM.eq().id)||'tunic');if(!(window.NXSP&&NXSP.has(akey)&&NXSP.has(w)))return false;A_SP=NXSP.mount($('#ndAB'),akey);root.classList.add('asp');D_SP=NXSP.mount($('#ndBB'),w);root.classList.add('spr');
 try{portrait($('#ndPfA'),akey,false);portrait($('#ndPfB'),w,true);bodyC(akey);bodyC(w)}catch(e){}
 const sc=pickScenes(w);D={preview:true,G:{d:'Medium',mode:'AI',dmg:[0,0],pow:[{},{}]},w,pvp:false,cur:0,hp:[100,100],mhp:[100,100],AR:{},ph:3,meter:4,bhp:0,bmax:100,dealt:[0,0],crits:[0,0],used:[],hist:[],done:true,lock:true,scn:sc};try{monHud()}catch(e){}
 {const e=$('#ndScene');paintScene(e,sc[2]);e.dataset.a=sc[2];e.style.opacity='1';$('#ndFront').style.backgroundImage=AFRONT.test(sc[2])?`url(img/arenas/${sc[2]}_fr.webp)`:'none'}
 $('#ndPn').textContent='TRAINING';$('#ndBn').textContent=bossName()+' · DUMMY';$('#ndPh').textContent='▶ FINISHER PREVIEW';info('');
 root.classList.add('on','pv');D_SP.play('hurt',{loop:true,rate:.55});$('#ndB').classList.add('ndDazed');
 setTimeout(()=>{if(D&&D.preview)finisher2(0,style)},900);return true}
/* ---------- BOSS RUSH (2.0.7): five bosses from different worlds, back to back. HP carries over (+25 between stages),
   each boss tougher than the last. Rewards for the first 3 runs a day; best = most bosses, then fastest time. PRO.rush ---------- */
let RU=null;
const rushSt=()=>{const p=g('PRO');if(!p)return{best:{k:0,t:0},d:'',runs:0};const r=p.rush||(p.rush={best:{k:0,t:0},d:'',runs:0});let td='';try{td=today()}catch(e){}if(r.d!==td){r.d=td;r.runs=0}return r};
/* 2.0.26: rush(opt) also runs the ★ BOSS RUSH mini game as real duels: opt={list (fixed order), label, pow (player powers), onEnd({kills,t,hp,mhp,list})} */
function rush(opt){if(D)return false;if(opt&&opt.list){const L=opt.list.filter(w=>window.NXSP&&NXSP.has(w));if(!L.length)return false;RU={list:L,stage:0,kills:0,hp:null,mhp:null,t0:Date.now(),paid:false,opt};rushStage();return true}
 const all=Object.keys(RUSHN).filter(w=>window.NXSP&&NXSP.has(w));for(let i=all.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[all[i],all[j]]=[all[j],all[i]]}
 /* 2.0.21: offline, worlds whose fighters are downloaded go first (js/nxload.js) */
 if(navigator.onLine===false&&window.NXLOAD){const r=w=>NXLOAD.ok(w)?0:1;all.sort((a,b)=>r(a)-r(b))}
 const st=rushSt();RU={list:all.slice(0,5),stage:0,kills:0,hp:null,mhp:null,t0:Date.now(),paid:st.runs<3};st.runs++;try{LS.set('ms_pro',g('PRO'))}catch(e){}rushStage();return true}
function rushStage(){const n=RU.list.length,o=RU.opt,i=o&&o.lv!=null?o.lv:o&&n>1?RU.stage*4/(n-1):RU.stage,w=RU.list[RU.stage];RUSHW=w;let pn='YOU';try{pn=(g('PRO')&&g('S')&&g('S').n1)||'YOU'}catch(e){}
 const G={rush:1,d:i<2?'Medium':'Hard',mode:'AI',D:{boss:[1,Math.round(60+30*i)],acc:Math.min(.85,.55+.07*i),name:bossName()},pow:[Object.assign({SCAN:2,FOCUS:1,SHIELD:2,RISK:1,STEAL:1,JAM:1},o&&o.pow||{}),{}],dmg:[0,0],mut:'',cf:null,bane:0,special:'',pers:(()=>{try{return Object.keys(PERS)[0]}catch(e){return ''}})(),names:[pn,bossName()],score:[0,0]};
 RU.G=G;let gone=0;const it=rushCard(),rd=window.NXLOAD?NXLOAD.duel(it,0,w):Promise.resolve(),go=()=>{if(gone)return;gone=1;it.classList.add('out');setTimeout(()=>it.remove(),600);open(G,0);
  D.bhp=D.bmax=Math.round((o&&o.bhp)||(130+35*i));if(RU.hp!=null){D.hp[0]=RU.hp;D.mhp[0]=RU.mhp}D.potions=1;hud()};
 it.addEventListener('click',()=>{if(Date.now()-it._t0>700)rd.then(go)});setTimeout(()=>rd.then(go),RM()?1200:2400)}
function rushCard(){const w=RUSHW,it=doc.createElement('nd-intro');it._t0=Date.now();it.style.setProperty('--ac',AC[w]||'#ffb347');
 it.innerHTML=`<nd-ib></nd-ib><nd-ik>${RU.opt&&RU.opt.kick?RU.opt.kick:(RU.opt?RU.opt.label||'BOSS RUSH':'BOSS BLITZ')+' · BOSS '+(RU.stage+1)+' OF '+RU.list.length}</nd-ik><nd-it>${RU.opt?(RU.opt.icon||'👑')+' '+(RU.opt.label||'BOSS RUSH')+' '+(RU.opt.icon||'👑'):'⚡ BOSS BLITZ ⚡'}</nd-it><nd-vs><nd-iv class="a"></nd-iv><nd-ix>VS</nd-ix><nd-iv class="b"></nd-iv></nd-vs>
 <nd-in>${bossName()}</nd-in><nd-ig>${(TAG[w]||'')}</nd-ig><nd-ir>${RU.opt&&RU.opt.sub?RU.opt.sub:RU.hp!=null?`❤️ ${Math.round(RU.hp)}/${RU.mhp} carried over`:RU.list.length+' bosses. One life bar.'}</nd-ir><nd-iskip>tap to start</nd-iskip>`;doc.body.appendChild(it);
 try{const ak='aris_'+((window.NXARM&&NXARM.eq().id)||'tunic');NXSP.mount(it.querySelector('nd-iv.a'),ak);centreBody(it.querySelector('nd-iv.a'),ak,false);NXSP.mount(it.querySelector('nd-iv.b'),w);centreBody(it.querySelector('nd-iv.b'),w,true)}catch(e){}
 try{play('boss')}catch(e){}try{sfx('glitch')}catch(e){}return it}
function rushEnd(w){const hp=D.hp[0],mhp=D.mhp[0];D.done=true;clearInterval(tmr);root.classList.add('ended');
 setTimeout(()=>{root.classList.remove('on','ndFinish','ended');root.querySelectorAll('#ndA,#ndB').forEach(e=>{e.getAnimations().forEach(a=>a.cancel());e.classList.remove('ndKO','ndFall','ndDazed')});D=null;
  if(w===0){RU.kills++;RU.hp=Math.min(mhp,Math.max(1,hp)+25);RU.mhp=mhp;RU.stage++;if(RU.stage<RU.list.length){rushStage();return}}
  if(RU.opt&&RU.opt.onEnd){const o=RU.opt,r={kills:RU.kills,t:Math.round((Date.now()-RU.t0)/1000),hp:w===0?RU.hp:0,mhp:RU.mhp||mhp,list:RU.list};RU=null;RUSHW=null;try{play('theme')}catch(x){}try{o.onEnd(r)}catch(x){}return}
  rushResult()},700)}
function rushResult(){const k=RU.kills,t=Math.round((Date.now()-RU.t0)/1000),st=rushSt(),clear=k>=RU.list.length;RUSHW=null;
 const better=k>st.best.k||(k===st.best.k&&k>0&&(!st.best.t||t<st.best.t));if(better)st.best={k,t};
 let coins=0,gm=0;if(RU.paid&&k){try{coins=cx(80*k+(clear?400:0))}catch(e){coins=80*k}try{const P=g('PRO');P.gold+=coins}catch(e){}if(clear){gm=2;try{gems(2,'Boss Blitz')}catch(e){}}}
 try{LS.set('ms_pro',g('PRO'));profUI()}catch(e){}
 const mm=Math.floor(t/60),ss=String(t%60).padStart(2,'0'),el=doc.createElement('nd-rres');
 /* Phase 6: picture result card: the five bosses as medallions (beaten ✓ / the one that stopped you 💀 / not reached = silhouette),
    three stat chips, one short reward line and two short buttons */
 const L=RU.list,bt=t2=>`${Math.floor(t2/60)}:${String(t2%60).padStart(2,'0')}`;el.className=clear?'win':'lose';
 const med=L.map((w,i)=>`<nd-gm class="${i<k?'won':i===k&&!clear?'lost':'next'}" style="--d:${(.15+i*.12).toFixed(2)}s;--ac:${AC[w]||'#ffb347'}"><nd-gs data-w="${w}"></nd-gs><nd-gb>${i<k?'✓':i===k&&!clear?'💀':'?'}</nd-gb></nd-gm>`).join('');
 const rew=RU.paid?(coins?`<nd-gr class="pay">💰 <b>${coins}</b>${gm?` · 💎 <b>${gm}</b>`:''}</nd-gr>`:'<nd-gr>No reward · beat a boss to earn coins</nd-gr>'):'<nd-gr>⭐ Glory run · rewards back tomorrow</nd-gr>';
 el.innerHTML=`<nd-gx><nd-gh><nd-gi>${clear?'👑':'💀'}</nd-gi><nd-gt>${clear?'BLITZ CONQUERED':'BLITZ OVER'}</nd-gt></nd-gh>
  <nd-gms>${med}</nd-gms>
  <nd-gc><nd-gk><small>BOSSES</small><b>${k}/${L.length}</b></nd-gk><nd-gk><small>TIME</small><b>${bt(t)}</b></nd-gk><nd-gk class="${better?'nb':''}"><small>${better?'NEW BEST':'BEST'}</small><b>${st.best.k}/5</b></nd-gk></nd-gc>
  ${rew}
  <nd-gbt><button type="button" data-r="again">🔁 AGAIN</button><button type="button" data-r="close">CLOSE</button></nd-gbt></nd-gx>`;
 el.querySelectorAll('nd-gs').forEach(s2=>{try{const w=s2.dataset.w,P=NXSP.mount(s2,w);const sp=s2.querySelector('nd-sprite');if(sp)sp.style.transform='scaleX(-1)';if(P){P.play('idle',{loop:s2.parentElement.classList.contains('won')})}}catch(e){}});
 doc.body.appendChild(el);try{sfx(clear?'fanfare':'buzz')}catch(e){}if(clear)try{burst(['👑','⚔️','✨','🪙'],40)}catch(e){}
 el.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(!b)return;el.remove();try{play('theme')}catch(x){}if(b.dataset.r==='again')rush()});RU=null}
doc.addEventListener('click',e=>{const b=e.target.closest('#nxD [data-cpw]');if(b){e.stopPropagation();compUse(b.dataset.cpw)}},true);
/* ---------- pause (2.0.10): the duel covers the match's own pause button, so it has its own ---------- */
function duelPause(on){if(!D||D.done)return;let pz=doc.querySelector('#nxD nd-pause');
 if(on){if(pz)return;try{D.G.paused=true}catch(e){}pz=doc.createElement('nd-pause');
  pz.innerHTML=`<nd-pc><nd-pt>⏸ PAUSED</nd-pt><nd-ps>${esc(bossName())} waits…</nd-ps><button type="button" data-pz="go">▶ RESUME</button><button type="button" data-pz="quit" class="q">🏳️ LEAVE DUEL</button></nd-pc>`;
  root.appendChild(pz);try{snd(440,.08,'sine',.05)}catch(e){}}
 else{if(pz)pz.remove();try{D.G.paused=false}catch(e){}try{snd(660,.08,'sine',.05)}catch(e){}}}
const esc=x=>String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;');
doc.addEventListener('click',e=>{if(e.target.closest('#nxD #ndRulesB')){e.stopPropagation();try{sfx('click')}catch(_){}rules(false);return}});
doc.addEventListener('click',e=>{const b=e.target.closest('#nxD #ndPauseB,#nxD [data-pz]');if(!b)return;e.stopPropagation();
 if(b.id==='ndPauseB')return duelPause(true);
 if(b.dataset.pz==='go')return duelPause(false);
 if(b.dataset.pz==='quit'){if(!b.classList.contains('sure')){b.classList.add('sure');b.textContent='TAP AGAIN: COUNTS AS A LOSS';return}
  duelPause(false);if(D&&!D.done){if(D.preview)return end(0);D.hp[D.cur]=0;D.lock=true;clearInterval(tmr);hud();bossWins()}}},true);
doc.addEventListener('visibilitychange',()=>{if(doc.hidden&&D&&!D.done&&!D.preview&&root&&root.classList.contains('on'))duelPause(true)});
window.NXDUEL={reg:(k,o)=>{XBN[k]=o.name;AC[k]=o.ac;TAG[k]=o.tag;ARENA[k]=o.arena;if(o.proj)PROJ[k]=o.proj;MOVE[k]=o.move;MVA[k]=o.alias},arenas:w=>(ARENA[w]||ARENA.roman).slice(),afront:a=>AFRONT.test(a),mons:()=>MONS,minion:w=>'minion_'+(MIN[w]||'zombie'),_state:()=>D,_rres:k=>{if(!RU)return;RU.kills=k;rushResult()},_mon:(id)=>{if(D&&!D.mon){const t=monSpawn('surprise',id);info(t||'')}},pause:duelPause,rush,rushName:w=>RUSHN[w]||XBN[w],rushBest:()=>rushSt().best,_sur:k=>{if(D)D.forceSur=k},preview,/* 2.0.26 js/nxbwait.js: a rush held for a download resumes at the same boss */_ru:()=>RU,_ruGo:r=>{if(D||!r)return false;RU=r;rushStage();return true},scene:w=>{const a=(ARENA[w]||ARENA.roman)[0];return{bg:`img/arenas/${a}_bg.webp`,fr:AFRONT.test(a)?`img/arenas/${a}_fr.webp`:'',px:APIX.test(a)}},world:()=>W()};
})();
