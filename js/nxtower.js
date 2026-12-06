/* MindStrike 2 Nexus — ENDLESS TOWER, visual climb (2.0.10). The rules stay in js/02.js (twFloor/twFire/twNext/twFall/twDraft);
   this wraps those functions and draws on top:
   1. CLIMB   — a tower floor with Aris (equipped armour). Clear a floor: she runs up the stairs and the tower scrolls to the next floor.
                Fall: she tumbles down a floor and one wall torch goes out (torches = PRO.twc.tq).
   2. GUARDS  — every 10th floor a monster guardian (tw_m1..10) stands on the stairs, every 50th a world boss (Titan), every 100th a
                named boss (the two pirates first, then the world bosses). Each guess hits it; its health bar follows how much of the
                range is left. Clear the floor and it falls; fall and it strikes Aris.
   3. RELICS  — the relic draft becomes three cards that flip over; the relic bar becomes a shelf; a relic glows when it helps.
   4. SURPRISE floors (from floor 6, never on 5th/10th floors or twist floors; seeded by floor number, so a retry gets the same one):
                🌑 DARK     the range readout is hidden, only your guess history shows · +1 try
                🌀 SHIFTING after your 2nd miss the secret moves by up to 3 (staying inside your range) · +1 try
                💰 TREASURE clear it the first time for a chest of coins
                🪞 MIRROR   every Higher/Lower hint is backwards, range and history hidden · +1 try
   Tune: SUR (chances), CHEST (coins). */
(function(){
const doc=document,$=s=>doc.querySelector(s);
const g=n=>{try{return Function('return typeof '+n+'!=="undefined"?'+n+':undefined')()}catch(e){return undefined}};
const X_=()=>g('X');
const scr=$('#s-mg');if(!scr||!window.NXSP)return;
const WORLD=['roman','samurai','gold','jungle','cyber','buganda','ice','astral','elementa','atlantis'];
const BOSS=['tw_p3','tw_p2'].concat(WORLD);
const SUR=[['dark',7],['shift',7],['treasure',7],['mirror',5],['double',6],['armory',4]];
const CHEST=f=>20+Math.min(80,f);
const hash=f=>{let h=Math.imul(f^0x5bd1e995,0x27d4eb2d);h^=h>>>15;h=Math.imul(h,0x85ebca6b);h^=h>>>13;return (h>>>0)%100};
/* ---------- stage ---------- */
const st=doc.createElement('nx-tws');
st.innerHTML=`<nx-twfls></nx-twfls><nx-twtq></nx-twtq><nx-twa></nx-twa><nx-twg><nx-twhp><i></i></nx-twhp><nx-twgs></nx-twgs><nx-twgn></nx-twgn></nx-twg><nx-twch><img src="img/chests/chest1_closed.webp" alt=""></nx-twch><nx-twtag></nx-twtag><nx-twdk></nx-twdk><nx-twtr></nx-twtr><nx-twahit></nx-twahit>`;
st.insertAdjacentHTML('beforeend','<nx-twg2><nx-twgs></nx-twgs></nx-twg2><nx-twsw><img src="img/col/col_sword7.webp" alt=""></nx-twsw>');
const anchor=$('#mgRange');(anchor||scr.firstChild).before(st);
const TR=st.querySelector('nx-twtr'),FLS=st.querySelector('nx-twfls'),TQ=st.querySelector('nx-twtq'),A=st.querySelector('nx-twa'),GU=st.querySelector('nx-twg'),GS=st.querySelector('nx-twgs'),GN=st.querySelector('nx-twgn'),HP=st.querySelector('nx-twhp i'),CH=st.querySelector('nx-twch'),TAG=st.querySelector('nx-twtag');
const G2=st.querySelector('nx-twg2'),GS2=G2.querySelector('nx-twgs'),SWS=st.querySelector('nx-twsw');let SG2=null;
let SA=null,aKey='',SG=null,gKey='',shown=-1,busyAnim=0,pendingF=0;
const zone=f=>{try{return twZi(f)}catch(e){return 0}};
/* every 10 floors a new room (2.0.10): picture from img/arenas, name on the floor sign; the cycle repeats every 100 floors */
const ROOMS=[['castle5','CASTLE GATE'],['castle2','GALLERY'],['castle4','GREAT HALL'],['castle1','COURTYARD'],['castle3','ROOFTOP'],['elven2','SKY ISLES'],['winterhol1','SNOW TERRACE'],['vamp1','NIGHT HALL'],['grave1','GRAVEYARD'],['vamp2','THRONE ROOM']];
const room=f=>ROOMS[Math.floor((Math.max(1,f)-1)/10)%ROOMS.length];
function floorEl(f){const e=doc.createElement('nx-twfl'),R=room(f);e.dataset.z=zone(f);e.dataset.r=R[0];e.style.backgroundImage=`url(img/arenas/${R[0]}_bg.webp)`;
 e.innerHTML=`<nx-twpl>FLOOR <b>${f}</b><small>${R[1]}</small></nx-twpl><nx-twledge></nx-twledge>`;return e}
function aris(){const id=(()=>{try{return NXARM.eq().id}catch(e){return 'tunic'}})(),k=NXSP.has('aris_'+id)?'aris_'+id:'aris_tunic';if(k!==aKey||!A.firstChild){aKey=k;SA=NXSP.mount(A,k)}}
function torches(){const x=X_();if(!x||x.ev){TQ.innerHTML='';return}let n=5,N=5;try{n=twTq().n;N=g('TQ_N')||5}catch(e){}
 TQ.innerHTML=Array.from({length:N},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}
/* 2.0.10: every floor has a monster. Normal floors: a small one (picked by floor number); 10th: Guardian; 50th: Titan; 100th: named boss */
const big=x=>{const t=x&&x.tw;return !!(t&&!x.ev&&(t.b||t.dr||t.n==='TITAN'||t.n==='GUARDIAN'))};
/* dragon fights (js/nxdragon.js): every 25th floor that is not a Titan/boss floor is a DRAGON floor */
const DRG=()=>window.NXDRAGON||null;
/* 2.0.17: more monsters in the tower: the chibi monsters join normal floors, and guardians (every 10th floor) use the big
   saved characters (trolls, retired wizards, crusader, minotaur) as well as the tower monsters */
const MINI_POOL=['tw_m1','tw_m2','tw_m3','tw_m4','tw_m5','tw_m6','tw_m7','tw_m8','tw_m9','tw_m10','mon_zombie','mon_skel','mon_crus','mon_reaper','mon_mino',
 'mon_zombie2','mon_zombie3','mon_skel2','mon_skel3','mon_necro2','mon_necro3','mon_oracle1','mon_oracle2','mon_alch2','mon_alch3','mon_reaper2','mon_reaper3'];
const GUARD_POOL=['troll_green','tw_m6','wiz_ice','mon_crus','troll_brown','tw_m9','wiz_astral','mon_mino','troll_grey','tw_m3','mon_crus1','mon_mino3','mon_crus3','mon_oracle2','mon_reaper3'];
const has=k=>window.NXSP&&NXSP.has(k);
function guardKey(x){if(!x)return'';const t=x.tw,f=x.f;if(big(x)){if(t.dr&&has('dragon_'+t.dr))return 'dragon_'+t.dr;if(t.b)return BOSS[(Math.round(f/100)-1)%BOSS.length];if(t.n==='TITAN')return WORLD[(Math.round(f/50)-1)%WORLD.length];
  const gk=GUARD_POOL[(Math.round(f/10)-1)%GUARD_POOL.length];return has(gk)?gk:'tw_m'+((Math.round(f/10)-1)%10+1)}
 const pool=MINI_POOL.filter(has);return pool[hash(f*7+3)%pool.length]||'tw_m1'}
function guard(x){const k=guardKey(x);GU.classList.toggle('on',!!k);GU.classList.remove('dead');GU.className=GU.className.replace(/\b(boss|titan|minion|dragon)\b/g,'').trim();
 if(!k){gKey='';return}if(!big(x))GU.classList.add('minion');else if(x.tw.dr)GU.classList.add('dragon');else if(x.tw.b)GU.classList.add('boss');else if(x.tw.n==='TITAN')GU.classList.add('titan');
 if(k!==gKey||!GS.firstChild){gKey=k;SG=NXSP.has(k)?NXSP.mount(GS,k):null;if(x.tw&&x.tw.dr&&SG)setTimeout(()=>{if(gKey===k&&SG&&!busyAnim)SG.play('jump')},700)}else if(SG)SG.play('idle');
 GN.textContent=!big(x)?'':x.tw.dr?'🐉 '+(DRG()?DRG().D[x.tw.dr].n:'DRAGON'):x.tw.b?x.tw.n:x.tw.n==='TITAN'?'🗿 TITAN':'👹 GUARDIAN';hp(x)}
function hp(x){if(!GU.classList.contains('on'))return;const r=Math.max(1,(x.kHi-x.kLo+1)||1),r0=Math.max(2,x.R0||r),v=Math.max(.06,Math.min(1,Math.log2(r)/Math.log2(r0),1-(x.gd||0)));HP.style.width=(v*100).toFixed(0)+'%'}
function tag(x){const t=x.tw,s=x.sur,L=[];if(s==='dark')L.push('🌑 DARK FLOOR');if(s==='shift')L.push('🌀 SHIFTING FLOOR');if(s==='treasure')L.push('💰 TREASURE FLOOR');if(s==='mirror')L.push('🪞 MIRROR FLOOR');if(s==='double')L.push('👹👹 DOUBLE TROUBLE');if(s==='armory')L.push('⚔️ ARMORY');
 if(t&&!big(x))L.push(t.e+' '+t.n);TAG.textContent=L.join(' · ');TAG.classList.toggle('on',!!L.length)}
function render(f){const x=X_();if(!x)return;try{window.NXLOAD&&NXLOAD.warm(NXLOAD.towerSet((x.f||f||1)+1),-1)}catch(e){}aris();torches();
 if(shown!==f){FLS.innerHTML='';FLS.appendChild(floorEl(f));shown=f}
 guard(x);tag(x);CH.classList.toggle('on',x.sur==='treasure'&&x.nwF);CH.classList.remove('open');{const ci=CH.querySelector('img');if(ci)ci.src='img/chests/chest1_closed.webp'}st.dataset.sur=x.sur||'';
 twin(x);SWS.classList.toggle('on',x.sur==='armory'&&!!x.nwF);
 if(SA)SA.play('idle')}
function twin(x){const on=x.sur==='double'&&GU.classList.contains('on');G2.classList.toggle('on',on);G2.classList.remove('dead');if(!on)return;
 const pool=MINI_POOL.filter(k=>has(k)&&k!==gKey),k=pool[hash(x.f*11+5)%pool.length]||'tw_m2';SG2=NXSP.mount(GS2,k);SG2&&SG2.play('idle',{loop:true})}
/* Aris's health = tries left: one segment per try, shown above her. Held while a hit is playing so the bar drops when the shot lands */
let trKey='',hold=0;function tries(force){if(hold&&!force)return;const x=X_();if(!x||x.k!=='tower'||!x.maxA){TR.innerHTML='';trKey='';return}const left=Math.max(0,x.maxA-x.att),tot=x.maxA,k=left+'/'+tot;if(k===trKey)return;trKey=k;
 TR.classList.toggle('low',left<=1);TR.innerHTML=`<nx-trb>${tot>12?`<i class="on" style="flex:${left}"></i><i style="flex:${tot-left}"></i>`:Array.from({length:tot},(_,i)=>`<i class="${i<left?'on':''}"></i>`).join('')}</nx-trb><b>${left}</b>`}
/* ---------- visibility ---------- */
function vis(){const x=X_(),on=!!(x&&x.k==='tower'&&!x.intro&&!x.rest&&scr.classList.contains('on'));scr.classList.toggle('nxTw',on);if(!on){scr.classList.remove('nxDark','nxMirror')}return on}
setInterval(()=>{if(vis())tries()},200);
/* ---------- animations ---------- */
const wait=ms=>new Promise(r=>setTimeout(r,ms));
/* Phase 6: FINAL BLOWS. Clearing a guarded floor plays one of four finishers (picked by floor number):
   spin slash · sky leap with a shockwave · triple slash · star burst */
const FIN=['spin','leap','triple','star'];
async function finisher(x){const k=FIN[hash(x.f*5+1)%FIN.length];if(RM()){await wait(200);return}const f=doc.createElement('nx-twfin');f.className=k;
 f.innerHTML=k==='triple'?'<i></i><i></i><i></i>':k==='star'?'<i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>':'<i></i>';st.appendChild(f);setTimeout(()=>f.remove(),1100);
 if(k==='leap')A.animate([{translate:'-50% 0'},{translate:'-30% -70%',offset:.45},{translate:'-50% 0'}],{duration:620,easing:'ease-in-out'});
 if(k==='spin')A.animate([{rotate:'0deg'},{rotate:'360deg'}],{duration:480,easing:'ease-out'});
 await wait(k==='leap'?560:340);st.animate([{translate:'0 0'},{translate:'0 5px'},{translate:'0 0'}],{duration:260});try{NXSFX.play('hit',1);window.NXPFX&&NXPFX.strike(GU.classList.contains('on')?GU:A,st)}catch(e){}}
async function climb(){const x=X_();if(!x)return;busyAnim=1;try{
 hold=0;st.classList.add('anim');if(GU.classList.contains('on')){SA&&SA.play('attack',{rate:1.5});try{NXSFX.voice('aris_atk',.9)}catch(e){}await finisher(x);bub('💥','hot');GU.classList.add('dead');if(G2.classList.contains('on')){G2.classList.add('dead');SG2&&SG2.play('die',{hold:true})}try{if(GU.classList.contains('dragon'))NXSFX.play('bw_dragon_'+(X_().tw.dr||'ember')+'_die');else if(GU.classList.contains('boss')||GU.classList.contains('titan'))NXSFX.play('boss_die');else NXSFX.play('poof')}catch(e){}SG&&SG.play('die',{hold:true})}
 if(CH.classList.contains('on')){CH.classList.add('open');const ci=CH.querySelector('img');if(ci)ci.src='img/chests/chest1_full.webp'}
 await wait(GU.classList.contains('on')?380:120);
 /* 2.0.10: no stairs. A fairy flies down, lifts Aris out of the top of the room and sets her down on the next floor.
    In a fairy armour she flies up by herself. */
 const self=/^aris_fairy/.test(aKey),h=st.clientHeight,ah=A.offsetHeight||h*.46,fb=8+ah*.78;let F=null,FS=null;
 if(!self){F=doc.createElement('nx-twfy');st.appendChild(F);FS=NXSP.mount(F,'minion_fairy'+(1+hash(x.f)%3));FS&&FS.play('fly',{loop:true});
  await F.animate([{left:'92%',bottom:(h+20)+'px'},{left:A.style.left||getComputedStyle(A).left,bottom:fb+'px'}],{duration:620,easing:'cubic-bezier(.2,.7,.4,1)',fill:'forwards'}).finished}
 A.classList.add('lift');SA&&SA.play(self?'jump':'idle',{loop:true});const spark=setInterval(()=>{const p=doc.createElement('nx-twsp');p.style.left=getComputedStyle(A).left;p.style.bottom=(parseFloat(getComputedStyle(A).bottom)+ah*.3)+'px';st.appendChild(p);setTimeout(()=>p.remove(),700)},90);
 const lift=(el,b0,b1,d,e)=>el.animate([{bottom:b0+'px'},{bottom:b1+'px'}],{duration:d,easing:e,fill:'forwards'}).finished;
 await Promise.all([lift(A,8,h+30,720,'cubic-bezier(.5,0,.8,.6)'),F?lift(F,fb,fb+h+22,720,'cubic-bezier(.5,0,.8,.6)'):0]);
 const nf=floorEl((shown>0?shown:x.f)+1);nf.style.transform='translateY(-100%)';FLS.appendChild(nf);const old=FLS.firstChild;
 GU.classList.remove('on');CH.classList.remove('on');
 await Promise.all([old.animate([{transform:'translateY(0)'},{transform:'translateY(100%)'}],{duration:480,easing:'ease-in-out',fill:'forwards'}).finished,nf.animate([{transform:'translateY(-100%)'},{transform:'translateY(0)'}],{duration:480,easing:'ease-in-out',fill:'forwards'}).finished]);
 old.remove();nf.style.transform='';shown=(shown>0?shown:x.f)+1;
 await Promise.all([lift(A,h+30,8,620,'cubic-bezier(.2,.8,.4,1)'),F?lift(F,fb+h+22,fb,620,'cubic-bezier(.2,.8,.4,1)'):0]);
 clearInterval(spark);A.classList.remove('lift');
 if(F){F.getAnimations().forEach(a=>a.commitStyles&&a.commitStyles());F.getAnimations().forEach(a=>a.cancel());F.animate([{left:F.style.left,bottom:fb+'px',opacity:1},{left:'-10%',bottom:(h+10)+'px',opacity:.6}],{duration:600,easing:'ease-in',fill:'forwards'}).onfinish=()=>F.remove()}
 A.getAnimations().forEach(a=>a.cancel());A.style.opacity='';SA&&SA.play('idle');
 }catch(e){}st.classList.remove('anim');busyAnim=0;trKey='';if(pendingF){const f=pendingF;pendingF=0;render(f)}}
async function fall(){const x=X_();if(!x)return;busyAnim=1;hold=1;try{try{if(GU.classList.contains('on'))setTimeout(()=>NXSFX.voice(GU.classList.contains('minion')?'mon_growl':'boss_laugh',.85),250)}catch(e){}
 await wait(250);await shoot();ouch(1);trKey='';tries(true);await wait(250);st.classList.add('anim');
 SA&&SA.play('hurt',{rate:1.2});const lit=TQ.querySelectorAll('i.on'),last=lit[lit.length-1];
 await wait(300);
 const f0=shown>0?shown:x.f,nf=floorEl(Math.max(1,f0-1));nf.style.transform='translateY(100%)';FLS.appendChild(nf);const old=FLS.firstChild;
 GU.classList.remove('on');try{NXSFX.play('aris_fall',.9)}catch(e){}A.animate([{bottom:'8px',rotate:'0deg'},{bottom:'-60px',rotate:'-25deg'}],{duration:360,easing:'ease-in',fill:'forwards'});
 await Promise.all([old.animate([{transform:'translateY(0)'},{transform:'translateY(-100%)'}],{duration:520,easing:'ease-in-out',fill:'forwards'}).finished,nf.animate([{transform:'translateY(100%)'},{transform:'translateY(0)'}],{duration:520,easing:'ease-in-out',fill:'forwards'}).finished]);
 old.remove();nf.style.transform='';shown=Math.max(1,f0-1);GU.classList.remove('on');
 A.getAnimations().forEach(a=>a.cancel());A.animate([{bottom:'110%'},{bottom:'8px'}],{duration:380,easing:'cubic-bezier(.5,0,.8,1.4)'});SA&&SA.play('idle');
 torches();if(last&&!TQ.querySelectorAll('i.on')[lit.length-1]){const i=TQ.children[lit.length-1];if(i){i.classList.add('out');setTimeout(()=>i.classList.remove('out'),900)}}
 }catch(e){}st.classList.remove('anim');hold=0;trKey='';busyAnim=0;if(pendingF){const f=pendingF;pendingF=0;render(f)}}
/* each guess: Aris strikes; a guardian reacts to how close it was (2.0.10).
   far (more than a quarter of the floor's range away): it laughs, the spark fizzles · warm: a normal hit · hot (within 8%): a big OUCH hit */
function bub(t,cls,on){const b=doc.createElement('nx-twbub');b.className=cls;b.textContent=t;(on||GU).appendChild(b);setTimeout(()=>b.remove(),1100)}
const AH=st.querySelector('nx-twahit');
/* the monster fires an orb at Aris; resolves when it lands */
function shoot(){return new Promise(res=>{if(!GU.classList.contains('on')){res();return}SG&&SG.play('attack',{rate:1.3});if(GU.classList.contains('dragon')){setTimeout(res,RM()?300:820);return}const o=doc.createElement('nx-tworb');st.appendChild(o);
 const a=o.animate([{left:'74%',bottom:'26%',scale:.6},{left:'20%',bottom:'24%',scale:1.1}],{duration:380,easing:'ease-in',fill:'forwards'});a.onfinish=()=>{o.remove();res()};setTimeout(()=>{if(o.isConnected){o.remove();res()}},700)})}
function ouch(dmg){SA&&SA.play('hurt',{rate:1.3});if(!busyAnim){try{NXSFX.play('aris_hurt',.8)}catch(e){}}A.animate([{filter:'none'},{filter:'drop-shadow(0 0 10px #ff3a2a) brightness(1.25)'},{filter:'none'}],{duration:380});
 if(dmg){const d=doc.createElement('nx-twdmg');d.textContent='-1 ❤';AH.appendChild(d);setTimeout(()=>d.remove(),900)}}
function hit(g,free){const x=X_();if(!x)return;SA&&SA.play('attack',{rate:1.5});if(!GU.classList.contains('on')){tries(true);return}hold=1;
 const R=Math.max(2,x.R0||x.hi||10),d=Math.abs(g-x.secret)/R,lvl=d>.25?0:d>.08?1:2;
 const z=doc.createElement('nx-twzap');z.className='l'+lvl;st.appendChild(z);setTimeout(()=>z.remove(),480);
 setTimeout(()=>{if(lvl===0){GS.animate([{translate:'0 0'},{translate:'0 -10px'},{translate:'0 0'},{translate:'0 -6px'},{translate:'0 0'}],{duration:520});bub(['HA HA!','MISSED!','TOO FAR!','HEH HEH!'][Math.floor(Math.random()*4)],'far');hp(x);return}
  const bg=lvl===2;x.gd=Math.min(.9,(x.gd||0)+(bg?.25:.12));GS.animate(bg?[{translate:'0 0',filter:'brightness(2.2)'},{translate:'14px -4px'},{translate:'-6px 0'},{translate:'0 0',filter:'none'}]:[{translate:'0 0'},{translate:'8px 0'},{translate:'-4px 0'},{translate:'0 0'}],{duration:bg?420:300});
  if(SG&&SG.meta.a.hurt)SG.play('hurt');if(bg){bub('OUCH!','hot');try{st.animate([{translate:'0 0'},{translate:'-4px 2px'},{translate:'3px -2px'},{translate:'0 0'}],{duration:260})}catch(e){}}hp(x)},lvl===0?300:230);
 setTimeout(async()=>{const y=X_();if(!y||y.k!=='tower'||y.f!==x.f){hold=0;return}
  if(free){bub('🎁 FREE!','free',AH);hold=0;tries(true);return}
  if(lvl===0)await heavy();else await shoot();ouch(1);hold=0;tries(true)},lvl===0?820:700)}
/* Phase 6: a far-off guess (more than a quarter of the range away) earns a HEAVY attack: the monster charges and slams Aris,
   the floor shakes. Twin monster on Double Trouble joins in. Same cost (1 try), just a scarier hit. */
async function heavy(){if(!GU.classList.contains('on'))return;const bigG=!GU.classList.contains('minion'),drg=GU.classList.contains('dragon');try{NXSFX.voice(drg?'dr_roar':bigG?'boss_laugh':'mon_growl',.85)}catch(e){}
 if(RM()){await shoot();return}SG&&SG.play('run',{loop:true});if(drg)try{NXSFX.play('dr_wing',.8)}catch(e){}const dx=-(st.clientWidth*(bigG?.42:.48));
 const go=GU.animate([{translate:'50% 0'},{translate:`calc(50% + ${dx}px) -4px`,offset:.5},{translate:`calc(50% + ${dx}px) 0`,offset:.62},{translate:'50% 0'}],{duration:900,easing:'ease-in-out'});
 if(G2.classList.contains('on'))G2.animate([{translate:'0 0'},{translate:`${dx*.8}px -18px`,offset:.55},{translate:'0 0'}],{duration:900,easing:'ease-in-out'});
 await wait(430);if(drg){GS._drQuiet=1;setTimeout(()=>{GS._drQuiet=0},900);try{DRG().tail()}catch(e){}}SG&&SG.play('attack',{rate:1.6});const sl=doc.createElement('nx-twslam');st.appendChild(sl);setTimeout(()=>sl.remove(),700);
 st.animate([{translate:'0 0'},{translate:'-7px 4px'},{translate:'6px -3px'},{translate:'-3px 2px'},{translate:'0 0'}],{duration:380});try{navigator.vibrate&&navigator.vibrate([50,30,50])}catch(e){}
 A.animate([{translate:'-50% 0'},{translate:'calc(-50% - 22px) -10px'},{translate:'-50% 0'}],{duration:420,easing:'ease-out'});
 await go.finished.catch(()=>{});SG&&SG.play('idle',{loop:true})}
/* ---------- relics: glow, shelf, cards ---------- */
function glow(ids){ids.forEach(id=>{const e=st.querySelector(`nx-twshelf [data-ri="${id}"]`);if(e){e.classList.remove('glow');void e.offsetWidth;e.classList.add('glow')}})}
function shelf(){const B=$('#mgBoard'),items=[...B.querySelectorAll('[data-ri]')];let s=st.querySelector('nx-twshelf');
 if(!items.length){if(s)s.remove();return}if(!s){s=doc.createElement('nx-twshelf');st.appendChild(s)}s.innerHTML='';
 items.forEach(it=>{const b=doc.createElement('button');b.type='button';b.dataset.ri=it.dataset.ri;b.innerHTML=it.innerHTML;s.appendChild(b)});B.innerHTML=''}
st.addEventListener('click',e=>{const b=e.target.closest('nx-twshelf [data-ri]');if(b)try{twInfo(b.dataset.ri)}catch(_){}});
function cards(){const B=$('#mgBoard'),bt=[...B.querySelectorAll('button[data-tr]')];if(!bt.length||B.querySelector('nx-twcards'))return;const h=B.querySelector('h2'),keep=B.querySelector('[data-ts]');
 const w=doc.createElement('nx-twdraft');w.innerHTML=`<b>${h?h.textContent:'Choose a relic'}</b><nx-twcards></nx-twcards>`;const row=w.querySelector('nx-twcards');
 bt.forEach((b,i)=>{const e=b.querySelector('.e'),t=b.querySelector('b'),d=b.querySelector('small'),nm=t?t.textContent:'',parts=nm.split(' · ');
  const c=doc.createElement('button');c.type='button';c.dataset.tr=b.dataset.tr;c.style.setProperty('--d',(i*.22)+'s');
  c.innerHTML=`<nx-tcin><nx-tcb>🗼</nx-tcb><nx-tcf><nx-tce>${e?e.textContent:'✨'}</nx-tce><b>${parts[0]}</b>${parts[1]?`<em>${parts[1]}</em>`:''}<small>${d?d.textContent:''}</small></nx-tcf></nx-tcin>`;row.appendChild(c)});
 B.innerHTML='';B.appendChild(w);if(keep){keep.classList.add('nxKeep');B.appendChild(keep)}try{sfx('click')}catch(e){}}
/* ---------- surprises ---------- */
function surprise(x){if(x.ev||x.tw||x.f<6||x.f%5===0)return'';let r=hash(x.f),acc=0;for(const[k,p]of SUR){acc+=p;if(r<acc)return k}return''}
function msgPre(t){const m=$('#mgMsg');if(m)m.innerHTML=t+(m.textContent?' · '+m.innerHTML:'')}
/* ---------- wraps ---------- */
function wrap(name,before,after){const o=window[name];if(typeof o!=='function')return;window[name]=function(){let pre;try{pre=before&&before.apply(this,arguments)}catch(e){}const r=o.apply(this,arguments);try{after&&after.call(this,pre,arguments)}catch(e){}return r}}
wrap('twFloor',null,(pre,args)=>{const x=X_();if(!x||x.k!=='tower')return;const retry=!!args[0];
 {const dk=!x.ev&&DRG()&&DRG().towerAt(x.f);if(dk){x.tw={e:'🐉',n:'DRAGON',d:'−1 attempt · dragon loot',a:-1,g:2,dr:dk};try{x.maxA=twMaxP(x.f,x.hi);mgUpd()}catch(e){}}}
 x.sur=surprise(x);x.shifted=0;x.gd=0;x.R0=Math.max(1,x.kHi-x.kLo+1);try{x.nwF=!x.ev&&x.f>(twc().hw||0)}catch(e){x.nwF=false}
 if(x.sur==='dark'||x.sur==='shift'||x.sur==='mirror'){x.maxA++;try{mgUpd()}catch(e){}}
 if(x.sur==='double'&&x.maxA>3){x.maxA--;try{mgUpd()}catch(e){}}
 scr.classList.toggle('nxDark',x.sur==='dark'||x.sur==='mirror');scr.classList.toggle('nxMirror',x.sur==='mirror');
 if(x.tw&&x.tw.dr)msgPre(`🐉 <b>Dragon floor!</b> ${DRG().D[x.tw.dr].n} guards it · −1 try`);
 const T={dark:'🌑 <b>Dark floor</b> · +1 try',shift:'🌀 <b>Shifting floor</b> · +1 try',treasure:x.nwF?'💰 <b>Treasure floor!</b>':'',mirror:'🪞 <b>Mirror floor</b> · hints flipped · +1 try',double:'👹👹 <b>Double trouble!</b> · −1 try · double loot',armory:x.nwF?'⚔️ <b>Armory!</b> A sword waits here':''}[x.sur];if(T)msgPre(T);
 vis();if(busyAnim)pendingF=x.f;else render(x.f);
 const R=x.rel||{},glo=['oracle','digit','prime','halve','head'].filter(id=>R[id]);if(R.combo&&x.cm>0)glo.push('combo');if(glo.length)setTimeout(()=>glow(glo),300)});
wrap('twFire',function(gs){const x=X_();return x?{f:x.f,s:x.secret,att:x.att,net:x.net,hr:x.hr,g:+gs}:null},(pre)=>{const x=X_();if(!x||!pre||x.k!=='tower')return;
 if(pre.g===pre.s)return;
 if(x.f!==pre.f||x.busy&&x.net<pre.net){if(x.net<pre.net)glow(['net']);return}
 hit(pre.g,x.att===pre.att);if(x.att===pre.att)glow(['free']);if(x.hr<pre.hr)glow(['heart']);
 if(x.sur==='mirror'){const m=$('#mgMsg');if(m)m.innerHTML='🪞 '+m.innerHTML.replace(/\b(Higher|Lower)\b/,w=>w==='Higher'?'Lower':'Higher')}
 if(x.sur==='shift'&&!x.shifted&&x.att>=2&&!x.busy){const used=new Set((x.hist||[]).map(h=>h.g)),c=[];for(let v=Math.max(x.kLo,x.secret-3);v<=Math.min(x.kHi,x.secret+3);v++)if(v!==x.secret&&!used.has(v))c.push(v);
  if(c.length){x.secret=c[Math.floor(Math.random()*c.length)];x.shifted=1;msgPre('🌀 <b>The number shifted!</b> (still inside your range)');st.animate([{translate:'0 0'},{translate:'-5px 0'},{translate:'5px 0'},{translate:'0 0'}],{duration:350,iterations:2})}}});
/* 2.0.10: the three point relics give real rewards now that the tower has no score on screen.
   💰 Coin Purse (was Bonus Points): coins for every NEW floor cleared, 15 + 2 per 10 floors.
   ⚡ Lucky Leap (was Lucky Shot): clear a floor on your first guess and Aris leaps past the next floor too (not onto a
      Guardian/Titan/boss/twist floor). The skipped floor still counts as cleared, with its gems and coins.
   🔥 Streak Fire: every 5 floors in a row (3 with ×2) relights a burnt-out torch. A fall still resets the streak. */
try{TWR.gold=['💰','Coin Purse','Coins for every new floor you clear, more the higher you climb',1];
 TWR.lucky=['⚡','Lucky Leap','Clear a floor on your first guess and leap past the next floor too',1];
 TWR.combo=['🔥','Streak Fire','Clear 5 floors in a row without falling (3 with ×2) and a burnt-out torch relights',2]}catch(e){}
const PURSE=f=>15+2*Math.floor(f/10);
wrap('twNext',function(){const x=X_();if(!x||x.k!=='tower')return;let nw=false;try{nw=x.ev?true:x.f>(twc().hw||0)}catch(e){}const R=x.rel||{};
 if(x.sur==='treasure'&&nw&&!x.ev){let c=CHEST(x.f);try{c=cx(c)}catch(e){}try{PRO.gold+=c}catch(e){}try{ft('+'+c+' 💰')}catch(e){}try{burst(['💰','🪙','✨'],18)}catch(e){}try{toast(`💰 <b>Treasure chest!</b><br><small>+${c} coins</small>`)}catch(e){}}
 if(R.gold&&nw){let c=PURSE(x.f);try{c=cx(c)}catch(e){}try{PRO.gold+=c}catch(e){}setTimeout(()=>{try{ft('💰 +'+c)}catch(e){}glow(['gold'])},250)}
 if(R.combo&&!x.ev&&x.cm>0&&x.cmLit!==x.cm){const need=R.combo>=2?3:5;if(x.cm%need===0){x.cmLit=x.cm;try{const q=twTq(),N=g('TQ_N')||5;if(q.n<N){q.n++;if(q.n>=N)q.t=Date.now();LS.set('ms_pro',PRO);torches();
   const i=TQ.children[q.n-1];if(i){i.classList.add('relit');setTimeout(()=>i.classList.remove('relit'),1200)}glow(['combo']);toast(`🔥 <b>Streak Fire!</b><br><small>${x.cm} floors in a row · a torch relights (${q.n}/${N})</small>`)}}catch(e){}}}
 if(R.lucky&&x.gc===1){x.leap=1;glow(['lucky'])}
 /* 2.0.18: beaten guardians drop power-ups (first clear only): guardian +1 SCAN or FOCUS (taking turns), Titan +1 of each, named boss +2 of each */
 if(nw&&x.tw&&x.tw.dr&&DRG())try{DRG().towerWin(x.tw.dr,x.f)}catch(e){}
 if(nw&&big(x)){const t=x.tw;let sc=0,fo=0;if(t.b){sc=2;fo=2}else if(t.dr){sc=1;fo=1}else if(t.n==='TITAN'){sc=1;fo=1}else if(Math.round(x.f/10)%2)sc=1;else fo=1;
  x.sc=(x.sc||0)+sc;x.fo=(x.fo||0)+fo;try{twSave();twPw()}catch(e){}lootFx(sc,fo)}
 if(nw&&!x.ev&&x.sur==='double'){x.sc=(x.sc||0)+1;x.fo=(x.fo||0)+1;try{twSave();twPw()}catch(e){}lootFx(1,1)}
 if(nw&&!x.ev&&(x.sur==='armory'||hash(x.f*13+7)<12)){const id=swDrop();if(id)setTimeout(()=>swReveal(id),1700)}
 climb()},null);
function lootFx(sc,fo){const items=[];for(let i=0;i<sc;i++)items.push('scan');for(let i=0;i<fo;i++)items.push('focus');
 items.forEach((k,i)=>setTimeout(()=>{const l=doc.createElement('nx-twloot');l.className=k;l.innerHTML=k==='scan'?'<b>🔍</b><small>+1 SCAN</small>':'<b>🎯</b><small>+1 FOCUS</small>';st.appendChild(l);setTimeout(()=>l.remove(),1300);try{window.NXSFX&&NXSFX.play('poof',.6)}catch(e){}},200+i*260));
 const m=doc.getElementById('mgMsg');if(m)m.innerHTML=`🎁 <b>Loot!</b> ${sc?`🔍 +${sc} `:''}${fo?`🎯 +${fo}`:''}`}
/* Lucky Leap: once the next floor is ready, clear it straight away and climb again */
wrap('twFloor',null,(pre,args)=>{const x=X_();if(!x||x.k!=='tower'||!x.leap)return;x.leap=0;if(args[0]||x.tw||x.drafting)return;
 x.busy=true;try{twPw()}catch(e){}const f=x.f;msgPre(`⚡ <b>LUCKY LEAP!</b> Aris jumps past floor ${f}`);try{burst(['⚡','✨'],16)}catch(e){}
 setTimeout(()=>{const y=X_();if(!y||y.k!=='tower'||y.done||y.f!==f||y.drafting)return;y.lp=0;y.gc=0;try{twNext()}catch(e){}},1500)});
wrap('twFall',null,()=>{fall()});
/* Phase 6: COMEBACK CARD. The saved-climb intro becomes a picture card: the room you return to with Aris in it, a big floor number,
   flame torches, a bar to the next gem floor and short buttons. The long rules sit behind "How it works". Buttons keep data-tw. */
wrap('twIntro',null,()=>{const x=X_();if(!x||x.k!=='tower'||!x.intro||x.ev)return;const B=$('#mgBoard');if(!B)return;
 let c,m,q,N=5,w='',ti=null,zi=0,zn='',gem=[10,1];try{c=twc();m=mgm('tower');q=twTq();N=g('TQ_N')||5;w=twTqTxt();ti=twTitle(m.f||0);zi=twZi(c.f);zn=twZn(c.f);gem=twNextGem()}catch(e){return}
 const f=c.f,fresh=f<=1&&!(m.f>1),R=room(f),ze=(g('TWZ')||[])[zi]||{e:'🗼'},lo=gem[0]-10,pct=Math.max(4,Math.min(100,(f-lo)/10*100));
 const fl=Array.from({length:N},(_,i)=>`<i class="${i<q.n?'on':''}"></i>`).join('');
 B.innerHTML=`<nx-twcb>
  <nx-twcbh style="background-image:url(img/arenas/${R[0]}_bg.webp)"><nx-twcbz>${ze.e} ${zn}</nx-twcbz><nx-twcba></nx-twcba>
   <nx-twcbf><small>${fresh?'START':'FLOOR'}</small><b>${f}</b><em>${R[1]}</em></nx-twcbf></nx-twcbh>
  <nx-twcbg><span>💎 +${gem[1]}</span><nx-twcbbar><i style="width:${pct.toFixed(0)}%"></i></nx-twcbbar><span>${gem[0]}</span></nx-twcbg>
  <nx-twcbs><nx-twcbt title="Torches">${fl}${w&&q.n<N?`<small>+1 in ${w}</small>`:''}</nx-twcbt>
   <nx-twcbk><small>BEST</small><b>${m.f||0}</b></nx-twcbk><nx-twcbk><small>RANK</small><b id="twRank">${m.f?'…':'—'}</b></nx-twcbk></nx-twcbs>
  ${ti?`<nx-twcbr>${ti[1]} ${ti[2]}${c.sd>1?` · 📅 ${c.sd} days`:''}</nx-twcbr>`:''}
  <button data-tw="go" class="nxGo">▶ ${fresh?'START CLIMB':'CONTINUE'}</button>
  <nx-twcbb><button data-tw="board">🏆 Top</button><button data-tw="swords">⚔️ ${owned().length}/12</button><button data-tw="brag">📤 Brag</button></nx-twcbb>
  <details><summary>How it works</summary><p>🔥 A fall drops you 1 floor and burns a torch.<br>🏺 A relic every 10 floors (max 3). Relics last 60 min, boosts 30.<br>⚠️ Away 3+ min: you keep half (⚓ Anchor protects).</p></details>
 </nx-twcb>`;
 try{const P=NXSP.mount(B.querySelector('nx-twcba'),aKey||(()=>{const id=(()=>{try{return NXARM.eq().id}catch(e){return 'tunic'}})();return NXSP.has('aris_'+id)?'aris_'+id:'aris_tunic'})());P&&P.play('idle',{loop:true})}catch(e){}
 if(m.f)try{evTop('tower').then(a=>{const el=doc.getElementById('twRank');if(el){const t=String(evRtxt(a,m.f)||''),r=t.match(/#\d+/);el.textContent=r?r[0]:'—'}}).catch(()=>{})}catch(e){}
 if(!RM())B.querySelector('nx-twcbf b').animate([{transform:'scale(.6)',opacity:0},{transform:'scale(1.15)',opacity:1,offset:.7},{transform:'scale(1)'}],{duration:600,easing:'ease-out'})});


/* ---------- Phase 6: SWORD COLLECTION (PRO.twsw = owned sword numbers 1..12, art img/col/col_swordN.webp, Envato) ----------
   Drops on NEW floors only: 12% (seeded by floor), always on an ⚔️ Armory floor. Rarer swords drop less often.
   Collect 4 / 8 / 12 for +1 / +2 / +3 gems. With all 12, a drop gives coins instead. */
const SW={1:['Sky Blade','c'],2:['Leaf Blade','r'],3:['Shadow Fang','e'],4:['Bone Cleaver','r'],5:['Frost Crystal','l'],6:["Knight's Edge",'r'],7:['Iron Sword','c'],8:['Squire Sword','c'],9:['Ranger Blade','c'],10:['Royal Blade','e'],11:['Trident Blade','r'],12:['Desert Moon','e']};
const RAR={c:['COMMON',10,'#b9c4cf'],r:['RARE',6,'#4ad0ff'],e:['EPIC',3,'#c07aff'],l:['LEGENDARY',1,'#ffd34a']},SWM=[[4,1],[8,2],[12,3]];
const owned=()=>{try{return Array.isArray(PRO.twsw)?PRO.twsw:(PRO.twsw=[])}catch(e){return[]}};
function swDrop(){const o=owned(),left=Object.keys(SW).map(Number).filter(i=>!o.includes(i));
 if(!left.length){let c=40;try{c=cx(c);PRO.gold+=c;LS.set('ms_pro',PRO);ft('+'+c+' 💰')}catch(e){}return 0}
 const tot=left.reduce((a,i)=>a+RAR[SW[i][1]][1],0);let r=Math.random()*tot,id=left[0];for(const i of left){r-=RAR[SW[i][1]][1];if(r<=0){id=i;break}}
 o.push(id);let gem=0;const m=SWM.find(v=>v[0]===o.length);if(m){gem=m[1];try{PRO.gems=(PRO.gems||0)+gem}catch(e){}}try{LS.set('ms_pro',PRO)}catch(e){}swDrop.gem=gem;return id}
function swReveal(id){const x=X_();if(!x||x.k!=='tower')return;const [n,r]=SW[id],R=RAR[r],c=owned().length,gem=swDrop.gem||0;
 const ov=doc.createElement('nx-swrev');ov.style.setProperty('--rc',R[2]);ov.className='r'+r;
 ov.innerHTML=`<nx-swc><nx-swray></nx-swray><img src="img/col/col_sword${id}.webp" alt=""><em>${R[0]}</em><b>${n}</b><small>⚔️ ${c}/12</small>${gem?`<nx-swg>💎 +${gem}</nx-swg>`:''}</nx-swc>`;
 ov.addEventListener('click',()=>ov.remove());doc.body.appendChild(ov);setTimeout(()=>{if(ov.isConnected)ov.remove()},3600);
 try{NXSFX.play('poof',.8)}catch(e){}try{burst(r==='l'||r==='e'?['✨','⭐','💎']:['✨','⭐'],r==='l'?30:16)}catch(e){}}
function swBook(){let ov=doc.getElementById('swBook');if(ov)ov.remove();const o=owned();ov=doc.createElement('nx-swbook');ov.id='swBook';
 const cells=Object.keys(SW).map(Number).map(i=>{const [n,r]=SW[i],h=o.includes(i);return `<nx-swi class="${h?'has':''}" style="--rc:${RAR[r][2]}"><img src="img/col/col_sword${i}.webp" alt=""><small>${h?n:'?'}</small></nx-swi>`}).join('');
 const ms=SWM.map(([k,g])=>`<span class="${o.length>=k?'ok':''}">${o.length>=k?'✅':'⚔️'} ${k} → 💎${g}</span>`).join('');
 ov.innerHTML=`<nx-swbc><b>⚔️ SWORDS ${o.length}/12</b><nx-swgrid>${cells}</nx-swgrid><nx-swms>${ms}</nx-swms><p>New floors · ⚔️ Armory = sure drop</p><button type="button" data-swx="1">CLOSE</button></nx-swbc>`;
 ov.addEventListener('click',e=>{if(e.target===ov||e.target.closest('[data-swx]'))ov.remove()});doc.body.appendChild(ov)}
window.NXSWORDS={book:swBook,drop:swDrop,reveal:swReveal,owned};
doc.addEventListener('click',e=>{if(e.target.closest('[data-tw="swords"]')){e.stopPropagation();swBook()}},true);
wrap('twRelBar',null,()=>{const x=X_();if(x&&x.k==='tower')shelf()});
wrap('twOffer',null,()=>{const x=X_();if(x&&x.k==='tower')cards()});
wrap('twBegin',null,()=>{shown=-1;vis()});

/* ---------- 2.0.17: TOWER RANKINGS: a podium for the top 3, styled rows below, your place pinned ---------- */
const esc=t=>String(t==null?'':t).replace(/[<>&"]/g,'');
window.twBoard=async function(){let ov=doc.getElementById('twOv');
 if(!ov){ov=doc.createElement('nx-twrk');ov.id='twOv';ov.addEventListener('click',e=>{if(e.target===ov||e.target.closest('[data-rkx]'))ov.remove()});doc.body.appendChild(ov)}
 const paint=h=>{ov.innerHTML=`<nx-rkc><nx-rkh><img src="img/ico/tower.webp" alt=""><b>TOWER RANKINGS</b></nx-rkh>${h}<button type="button" data-rkx="1">CLOSE</button></nx-rkc>`};
 paint('<nx-rkl><nx-rke>Loading…</nx-rke></nx-rkl>');
 try{try{await twSync(true)}catch(e){}const a=await evTop('tower'),nm=v=>esc(evName(v.n)),rk=v=>1+a.filter(y=>y.s>v.s).length,ti=v=>{try{const t=twTitle(v.s);return t?t[1]:''}catch(e){return ''}};
  if(!a.length){paint('<nx-rkl><nx-rke>No climbers yet. Be the first!</nx-rke></nx-rkl>');return}
  const top=a.slice(0,3),pod=[top[1],top[0],top[2]].map((v,i)=>{if(!v)return '<nx-rkp class="empty"></nx-rkp>';const place=[2,1,3][i];
   return `<nx-rkp class="p${place}${v.me?' me':''}"><nx-rkm>${['','🥇','🥈','🥉'][place]}</nx-rkm><nx-rkn>${nm(v)}</nx-rkn><nx-rkf><small>FLOOR</small>${v.s}</nx-rkf><nx-rkb>${place}</nx-rkb></nx-rkp>`}).join('');
  const row=v=>`<nx-rkr class="${v.me?'me':''}"><nx-rkk>${rk(v)}</nx-rkk><nx-rkn>${nm(v)}${v.me?' <em>YOU</em>':''}</nx-rkn><nx-rki>${ti(v)}${v.d>1?` <span>🔥${v.d}</span>`:''}</nx-rki><nx-rkf>${v.s}</nx-rkf></nx-rkr>`;
  const mi=a.findIndex(x=>x.me);let list=a.slice(3,20).map(row).join('');if(mi>=20)list+='<nx-rkd>⋯</nx-rkd>'+row(a[mi]);
  paint(`<nx-rkpod>${pod}</nx-rkpod><nx-rkl>${list||''}</nx-rkl>${mi<0?'<nx-rke>Climb a floor to join the rankings!</nx-rke>':''}`)}
 catch(e){paint('<nx-rkl><nx-rke>Rankings need an internet connection.</nx-rke></nx-rkl>')}};
/* ---------- 2.0.17: SCAN and FOCUS power up Aris ---------- */
const RM=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
function powerFx(kind){try{NXSFX.play(kind==='scan'?'scan':'charge')}catch(e){}if(RM())return;const fx=doc.createElement('nx-twpow');fx.className=kind;fx.innerHTML='<i></i><i></i><i></i>';st.appendChild(fx);setTimeout(()=>fx.remove(),1400);
 A.classList.remove('pw-scan','pw-focus');void A.offsetWidth;A.classList.add('pw-'+kind);setTimeout(()=>A.classList.remove('pw-'+kind),1400);
 try{SA&&SA.play('attack',{rate:1.2})}catch(e){}
 if(kind==='focus'&&GU.classList.contains('on')){const r=doc.createElement('nx-twlock');GU.appendChild(r);setTimeout(()=>r.remove(),1400)}
 if(kind==='scan'){const rg=doc.getElementById('mgRange');if(rg)rg.animate([{filter:'none'},{filter:'drop-shadow(0 0 12px #6fd3ff) brightness(1.5)'},{filter:'none'}],{duration:900})}}
wrap('twPow',function(){const x=X_();return x?{sc:x.sc,fo:x.fo}:null},(pre)=>{const x=X_();if(!x||!pre||x.k!=='tower')return;if(x.sc<pre.sc)powerFx('scan');else if(x.fo<pre.fo)powerFx('focus')});
/* 2.0.21: the art a floor can show (guardian, double-trouble second monster, room picture), for js/nxload.js to preload */
function need(f){const dk=DRG()&&DRG().towerAt(f),t=dk?{n:'DRAGON',dr:dk}:f%100===0?{b:1,n:''}:f%50===0?{n:'TITAN'}:f%10===0?{n:'GUARDIAN'}:{n:''},k=guardKey({f,tw:t}),p=MINI_POOL.filter(q=>has(q)&&q!==k);
 return [k,p[hash(f*11+5)%p.length],`img/arenas/${room(f)[0]}_bg.webp`].filter(Boolean)}
window.NXTOWER={render,surprise,stage:st,need};
})();
