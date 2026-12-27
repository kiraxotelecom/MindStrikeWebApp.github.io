/* MindStrike 2 Nexus — LIGHT FIRST LOAD (2.0.21). The service worker now precaches only the page, scripts, styles, home art and
   small sounds (CORE in sw.js, ~5.5 MB instead of ~46 MB). Sprite sheets, arenas, world art and music are cached on first use
   (sw.js asset cache 'ms-assets', kept across versions). This file makes sure nothing is missing when a mode shows:
   - NXLOAD.duel(card,trig,w): the Boss Duel / Boss Rush title card waits until the fighters' sheets, arenas and boss music are
     cached (instant when they are; a thin progress strip appears on the card only if it has to wait). Monsters that come mid-fight
     are warmed during the match, and nxduel.js picks a cached one if the one it rolled is not here yet.
   - Endless Tower, KiraVault and Tug of War: a small loading cover over the screen, only if their art is not cached yet.
   - A quiet background warm-up after the home screen is idle: first the current world's duel, monsters, armour and allies;
     on a fast connection (or no connection info) then everything else, so returning players have it all, offline too.
   REST lists the non-sprite files outside CORE (sprites come from NXSP.META). Regenerate it when adding art outside img/bosses:
   every file in img/, img/arenas/ and audio/ that is not in CORE (codes: I: img/, A: img/arenas/, S: audio/). */
(function(){
const doc=document,AC='ms-assets',g=n=>{try{return Function('return typeof '+n+'!=="undefined"?'+n+':undefined')()}catch(e){return undefined}};
/* world boss voices + Aris hurt/fall/KO (js/nxaudio.js) */
const BWS=['roman','cyber','samurai','ice','buganda','gold','astral','atlantis','jungle','elementa'],BWF=w=>BWS.includes(w)?['atk','vo','hurt','die'].map(k=>`audio/bw_${w}_${k}.m4a`):[],ARIS_VO=['audio/vo_aris_hurt1.m4a','audio/vo_aris_hurt2.m4a','audio/vo_aris_hurt3.m4a','audio/vo_aris_ouch.m4a','audio/sfx_impact.m4a','audio/sfx_crit.m4a','audio/sfx_heal1.m4a','audio/sfx_scan.m4a','audio/sfx_charge.m4a','audio/vo_aris_miss1.m4a','audio/vo_aris_cheer1.m4a'];
const REST=['audio/sfx_heal1.m4a','audio/sfx_heal2.m4a','audio/sfx_shield_up.m4a','audio/sfx_clang1.m4a','audio/sfx_clang2.m4a','audio/sfx_clang3.m4a','audio/sfx_shield_break.m4a','audio/sfx_charge.m4a','audio/sfx_scan.m4a','audio/sfx_fury.m4a','audio/sfx_buff.m4a','audio/sfx_impact.m4a','audio/sfx_crit.m4a','audio/sfx_combo.m4a','audio/sfx_sparkle.m4a','audio/sfx_fire.m4a','img/dragons/dragon5.png','img/dragons/face_ember.webp','img/dragons/face_shadow.webp','img/dragons/face_twin.webp','img/dragons/face_frost.webp','audio/dr_cute1.m4a','audio/dr_cute2.m4a','audio/dr_cute3.m4a','audio/dr_cute4.m4a','audio/dr_roar_big.m4a','audio/dr_wing.m4a','audio/vo_aris_ouch.m4a','audio/vo_aris_cheer1.m4a','audio/vo_aris_cheer2.m4a','audio/vo_aris_win.m4a','audio/vo_aris_miss1.m4a','audio/vo_aris_miss2.m4a','audio/gv_troll_vo.m4a','audio/gv_troll_hurt.m4a','audio/gv_troll_die.m4a','audio/gv_mage_vo.m4a','audio/gv_skel_vo.m4a','audio/gv_skel_hurt.m4a','audio/gv_skel_hurt2.m4a','audio/gv_skel_die.m4a','audio/gv_beast_vo.m4a','audio/gv_beast_hurt.m4a','audio/gv_beast_hurt2.m4a','audio/gv_beast_die.m4a','audio/gv_pirate_vo.m4a','audio/gv_pirate_vo2.m4a','I:astral_boss.webp','I:astral_menu.webp','I:atlantis_boss.webp','I:atlantis_menu.webp','I:buganda_boss.webp','I:buganda_menu.webp','I:bullseye_astral.webp','I:bullseye_atlantis.webp','I:bullseye_buganda.webp','I:bullseye_cyber.webp','I:bullseye_gold.webp','I:bullseye_ice.webp','I:bullseye_jungle.webp','I:bullseye_samurai.webp','I:cyber_boss.webp','I:cyber_menu.webp','I:double_astral.webp','I:double_atlantis.webp','I:double_buganda.webp','I:double_cyber.webp','I:double_gold.webp','I:double_ice.webp','I:double_jungle.webp','I:double_samurai.webp','I:fmap_lava.webp','I:fmap_mine.webp','I:fmap_snow.webp','I:fmap_swamp.webp','I:frontier_map.webp','I:gold_boss.webp','I:gold_menu.webp','I:hotzone_astral.webp','I:hotzone_atlantis.webp','I:hotzone_buganda.webp','I:hotzone_cyber.webp','I:hotzone_gold.webp','I:hotzone_ice.webp','I:hotzone_jungle.webp','I:hotzone_samurai.webp','I:ice_boss.webp','I:ice_menu.webp','I:jungle_boss.webp','I:jungle_menu.webp','I:ks_astral.webp','I:ks_atlantis.webp','I:ks_buganda.webp','I:ks_cyber.webp','I:ks_gold.webp','I:ks_ice.webp','I:ks_jungle.webp','I:ks_samurai.webp','I:logo.webp','I:oneshot_astral.webp','I:oneshot_atlantis.webp','I:oneshot_buganda.webp','I:oneshot_cyber.webp','I:oneshot_gold.webp','I:oneshot_ice.webp','I:oneshot_jungle.webp','I:oneshot_samurai.webp','I:pvp_bg.webp','I:rage_astral.webp','I:rage_atlantis.webp','I:rage_buganda.webp','I:rage_cyber.webp','I:rage_gold.webp','I:rage_ice.webp','I:rage_jungle.webp','I:rage_samurai.webp','I:samurai_boss.webp','I:samurai_menu.webp','I:shield_astral.webp','I:shield_atlantis.webp','I:shield_buganda.webp','I:shield_cyber.webp','I:shield_gold.webp','I:shield_ice.webp','I:shield_jungle.webp','I:shield_samurai.webp','I:taunt_astral.webp','I:taunt_atlantis.webp','I:taunt_buganda.webp','I:taunt_cyber.webp','I:taunt_gold.webp','I:taunt_ice.webp','I:taunt_jungle.webp','I:taunt_samurai.webp','I:title.webp','A:beach2_bg.webp','A:beach3_bg.webp','A:castle1_bg.webp','A:castle2_bg.webp','A:castle3_bg.webp','A:castle4_bg.webp','A:castle5_bg.webp','A:city1_bg.webp','A:city2_bg.webp','A:city3_bg.webp','A:city4_bg.webp','A:elven1_bg.webp','A:elven1_fr.webp','A:elven2_bg.webp','A:elven2_fr.webp','A:elven3_bg.webp','A:elven3_fr.webp','A:elven4_bg.webp','A:elven4_fr.webp','A:forest1_bg.webp','A:forest1_fr.webp','A:forest2_bg.webp','A:forest2_fr.webp','A:forest3_bg.webp','A:forest3_fr.webp','A:forest4_bg.webp','A:forest4_fr.webp','A:grave1_bg.webp','A:nautumn_bg.webp','A:nspring_bg.webp','A:nsummer_bg.webp','A:nwinter_bg.webp','A:sea1_bg.webp','A:sea2_bg.webp','A:sea3_bg.webp','A:sea4_bg.webp','A:vamp1_bg.webp','A:vamp2_bg.webp','A:vamp3_bg.webp','A:vamp4_bg.webp','A:winterhol1_bg.webp','A:winterhol2_bg.webp','A:winterhol3_bg.webp','S:boss_battle.m4a','S:frontier_epic.m4a','S:glitch.wav','S:pvp.mp3','S:theme.mp3','S:theme_astral.mp3','S:theme_atlantis.mp3','S:theme_buganda.mp3','S:theme_cyber.mp3','S:theme_gold.mp3','S:theme_jungle.mp3','S:theme_samurai.mp3','S:theme_viking.mp3','S:tower_forest.m4a','S:vo_aris_hurt1.m4a','S:vo_aris_hurt2.m4a','S:vo_aris_hurt3.m4a','S:vo_aris_fall.m4a','S:vo_aris_ko.m4a',...BWS.flatMap(w=>BWF(w).map(u=>u.replace('audio/','S:'))),'I:bosses/minion_fairy1_ball.webp','I:bosses/minion_fairy2_ball.webp','I:bosses/minion_fairy3_ball.webp'].map(p=>p.replace(/^A:/,'img/arenas/').replace(/^I:/,'img/').replace(/^S:/,'audio/'));
const META=()=>(window.NXSP&&NXSP.META)||{};
const spr=k=>{const M=META()[k];if(!M)return[];const L=Object.keys(M.a).map(a=>`img/bosses/${k}_${a}.webp`);if(/^minion_fairy/.test(k))L.push(`img/bosses/${k}_ball.webp`);return L};
const uniq=a=>[...new Set(a.filter(Boolean))];
/* ---------- cache check + fetch ---------- */
const READY=new Set(),BUSY=new Map(),KEEP=[];
const ctl=()=>!!(navigator.serviceWorker&&navigator.serviceWorker.controller);
async function cached(u){if(READY.has(u))return true;try{if(await caches.match(u,{ignoreSearch:true})){READY.add(u);return true}}catch(e){}return false}
function get(u){if(READY.has(u))return Promise.resolve(true);if(BUSY.has(u))return BUSY.get(u);
 const p=(async()=>{if(await cached(u))return true;try{const r=await fetch(u,{cache:'no-cache'});if(!r.ok)return false;
  /* before the service worker controls the page (very first visit) the page stores the file itself */
  if(!ctl()){try{const c=await caches.open(AC);await c.put(new URL(u,location.href).href,r.clone())}catch(e){}}
  await r.blob();READY.add(u);got++;return true}catch(e){return false}})();
 BUSY.set(u,p);p.finally(()=>BUSY.delete(u));return p}
const ok=k=>spr(k).every(u=>READY.has(u));
/* 2.0.34: decode only what the next screen shows first (idle + attack sheets, the first arena) and let it go after 12 s. It used to decode
   every sheet, twice, and hold up to 120 of them for the whole session: about 100 MB more per boss fight until the phone restarted the page. */
let keepT=0;function warmImgs(list){const bg=list.find(u=>/_bg\.webp$/.test(u)),L=list.filter(u=>u===bg||/_(idle|attack)\.webp$/.test(u)).slice(0,9);KEEP.length=0;
 L.forEach(u=>{const i=new Image();i.src=u;KEEP.push(i);try{i.decode().catch(()=>{})}catch(e){}});clearTimeout(keepT);keepT=setTimeout(()=>{KEEP.length=0},12e3)}
/* ---------- the gate: fetch what is missing (4 at a time), report progress ---------- */
let gates=0;
async function ensure(list,onProg){list=uniq(list);const miss=[];await Promise.all(list.map(async u=>{if(!(await cached(u)))miss.push(u)}));
 if(!miss.length){warmImgs(list);return 0}gates++;let done=0;const tot=miss.length;onProg&&onProg(0,tot);
 let fail=0;const q=miss.slice();const run=async()=>{while(q.length){const u=q.shift();if(!(await get(u)))fail++;done++;onProg&&onProg(done,tot)}};
 try{await Promise.all([run(),run(),run(),run()])}finally{gates--;pump()}warmImgs(list);return fail}
/* ---------- what each mode needs ---------- */
const W=()=>{try{return NXDUEL.world()}catch(e){return g('WID')||'roman'}};
const armK=()=>{try{const k='aris_'+((window.NXARM&&NXARM.eq().id)||'tunic');return META()[k]?k:'aris_tunic'}catch(e){return 'aris_tunic'}};
const curK=f=>{try{const c=f();return c&&c.key}catch(e){return null}};
/* each mode: [needed before it shows, wanted soon after]. Music streams, so it is never waited for; it is fetched right after. */
function duelSets(w,boss){w=w||W();const G=g('G'),pvp=!!(G&&G.mode==='PVP');let ar=[];try{ar=NXDUEL.arenas(w)}catch(e){}
 const keys=[armK(),boss||w];if(!pvp)keys.push(curK(()=>window.NXALLY&&NXALLY.cur()),curK(()=>window.NXCOMP&&NXCOMP.cur()));
 const need=[];uniq(keys).forEach(k=>need.push(...spr(k)));ar.forEach(a=>{need.push(`img/arenas/${a}_bg.webp`);try{if(NXDUEL.afront(a))need.push(`img/arenas/${a}_fr.webp`)}catch(e){}});
 /* the summoned minion (last stand) and the companion-eating monster come late in a fight */
 const soon=[...spr((()=>{try{return NXDUEL.minion(w)}catch(e){return 'minion_zombie'}})()),...spr('tw_m4'),'audio/boss_battle.m4a','audio/glitch.wav',...BWF(w),...ARIS_VO,'audio/vo_aris_ko.m4a'];
 return[uniq(need),uniq(soon)]}
const duelSet=(w,boss)=>{const[a,b]=duelSets(w,boss);return uniq(a.concat(b))};
function monSet(){const L=[];try{const M=NXDUEL.mons();for(const id in M)(M[id].sk||[M[id].k]).forEach(k=>L.push(...spr(k)))}catch(e){}return uniq(L)}
const floorArt=f=>{const L=[];try{(NXTOWER.need(f)||[]).forEach(x=>L.push(...(/^img\//.test(x)?[x]:spr(x))))}catch(e){}return L};
function towerSets(f){f=Math.max(1,f||1);return[uniq([...spr(armK()),...floorArt(f)]),uniq([...floorArt(f+1),...floorArt(f+2),'audio/tower_forest.m4a',...ARIS_VO,'audio/vo_aris_fall.m4a'])]}
const towerSet=f=>{const[a,b]=towerSets(f);return uniq(a.concat(b))};
const kvSets=()=>[uniq(spr(W())),['audio/tower_forest.m4a']];
const tugSets=()=>{let ar=[];try{ar=NXDUEL.arenas(W())}catch(e){}return[uniq([...spr(armK()),...spr(W()),...ar.map(a=>`img/arenas/${a}_bg.webp`)]),uniq([...spr('aris_lorica'),...spr('aris_tunic')])]};
const tugSet=()=>{const[a,b]=tugSets();return uniq(a.concat(b))};
/* ---------- UI: progress strip on a title card, or a cover over a screen ---------- */
const css=doc.createElement('style');css.textContent=`nd-intro nx-ld,nx-ld{position:fixed!important;left:50%!important;right:auto!important;top:auto!important;bottom:calc(env(safe-area-inset-bottom,0px) + 9%)!important;transform:translateX(-50%)!important;margin:0!important;width:min(64%,240px);text-align:center;font:700 12px/1.4 system-ui,sans-serif;letter-spacing:.12em;color:#ffe9b0;opacity:0;transition:opacity .3s;z-index:5;pointer-events:none}
nx-ld.on{opacity:1}nx-ld b{display:block;height:6px;margin-top:6px;border-radius:3px;background:rgba(255,255,255,.18);overflow:hidden}nx-ld b i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffb347,#ffe08a);transition:width .25s}
nx-ldc{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 40%,rgba(40,22,18,.94),rgba(10,6,5,.97));opacity:0;transition:opacity .25s}
nx-ldc.on{opacity:1}nx-ldc nx-ld{position:static!important;transform:none!important;opacity:1;font-size:13px}nx-ldc nx-ld em{display:block;font-style:normal;font-size:30px;margin-bottom:8px;animation:nxldS 1.1s ease-in-out infinite}
@keyframes nxldS{50%{transform:translateY(-6px) rotate(-8deg)}}@media(prefers-reduced-motion:reduce){nx-ldc nx-ld em{animation:none}}`;doc.head.appendChild(css);
/* ---------- offline and this mode's art was never downloaded: a short friendly card, then back to the menu ---------- */
css.textContent+=`nx-off{position:fixed;inset:0;z-index:2147483001;display:flex;align-items:center;justify-content:center;background:rgba(8,5,4,.82);opacity:0;transition:opacity .2s}
nx-off.on{opacity:1}nx-off nx-oc{display:flex;flex-direction:column;align-items:center;gap:10px;width:min(82%,300px);padding:18px 18px 16px;border-radius:18px;background:linear-gradient(#3a2219,#1d110c);border:2px solid #d9a441;box-shadow:0 10px 40px rgba(0,0,0,.6);text-align:center;color:#ffe9b0;font:700 17px/1.3 system-ui,sans-serif}
nx-off nx-ofig{display:block;width:120px;height:110px;position:relative}nx-off nx-ofig nd-sprite{display:block;height:100%;margin:0 auto}nx-off nx-ofig b{display:block;font-size:64px;line-height:110px}
nx-off small{font:600 13px/1.35 system-ui,sans-serif;color:#e8cfa0;opacity:.9}nx-off button{margin-top:4px;min-width:120px;padding:10px 22px;border:0;border-radius:999px;background:linear-gradient(#ffd36b,#e09a2c);color:#3a1d08;font:800 16px system-ui,sans-serif;letter-spacing:.06em}
i.nxoffi{position:absolute;top:6px;right:8px;font-style:normal;font-size:13px;line-height:1;opacity:.85;pointer-events:none;z-index:2}`;
let offOpen=0;
function offCard(back){if(offOpen)return;offOpen=1;const C=doc.createElement('nx-off');C.setAttribute('role','dialog');C.setAttribute('aria-label','Connect once to unlock this mode');
 C.innerHTML=`<nx-oc><nx-ofig><b>🧭</b></nx-ofig><span>📶 Connect once to unlock this mode!</span><small>Then you can play it offline too.</small><button type="button">OK</button></nx-oc>`;doc.body.appendChild(C);
 try{const k=armK();if(window.NXSP&&spr(k).every(u=>READY.has(u))){const P=NXSP.mount(C.querySelector('nx-ofig'),k);P&&P.play&&setTimeout(()=>{try{P.play(P.meta.a.jump?'jump':'attack')}catch(e){}},250)}}catch(e){}
 requestAnimationFrame(()=>C.classList.add('on'));try{g('sfx')&&Function("sfx('buzz')")()}catch(e){}
 const done=()=>{C.classList.remove('on');setTimeout(()=>C.remove(),200);offOpen=0;try{back&&back()}catch(e){}};C.querySelector('button').onclick=done;C.querySelector('button').focus()}
const isOff=()=>navigator.onLine===false;
const allReady=L=>L.every(u=>READY.has(u));
const toMenu=()=>{try{Function('home()')()}catch(e){}};
const toMinis=()=>{try{Function("go('s-mini');try{miniUI()}catch(e){}")()}catch(e){toMenu()}};
const LINES=['SHARPENING BLADES…','FORGING THE ARENA…','SUMMONING THE FIGHTERS…'];
function strip(host,txt){const s=doc.createElement('nx-ld');s.innerHTML=`${txt||LINES[Math.floor(Math.random()*LINES.length)]}<b><i></i></b>`;host.appendChild(s);
 return{show(){s.classList.add('on')},prog(d,t){s.querySelector('i').style.width=(t?Math.round(d/t*100):0)+'%'},gone(){s.classList.remove('on');setTimeout(()=>s.remove(),300)}}}
/* the duel / rush title card: wait for the art; show the strip only if the card has been up its usual time and it is still loading */
function duel(card,trig,w){const boss=(()=>{try{return !w&&window.NXGEN&&NXGEN.cur()}catch(e){return null}})();const[list,soon]=duelSets(w,boss||null);
 warm(soon,-2);warm(monSet(),-1);if(!started)start();let S=null,shown=0;const t=setTimeout(()=>{if(S){S.show();shown=1}},2000);
 if(card)S=strip(card);
 return ensure(list,(d,n)=>{S&&S.prog(d,n)}).catch(()=>1).then(f=>{clearTimeout(t);if(S)S.gone();if(f&&!allReady(list)){
  /* 2.0.26: a missing download never ends the fight: js/nxbwait.js waits with a progress bar (online) or saves the boss for later (offline) */
  if(window.NXBWAIT)return NXBWAIT.gate({card,list,w:w||null,trig});
  return new Promise(()=>offCard(()=>{try{card&&card.remove()}catch(e){}toMenu()}))}})}
/* a cover over a screen that is already showing, while its art loads (only if something is missing) */
let covering=0;
function cover(list,emoji,back){if(covering)return Promise.resolve();covering=1;let C=null;const t=setTimeout(()=>{C=doc.createElement('nx-ldc');C.innerHTML=`<nx-ld><em>${emoji||'⚔️'}</em>${LINES[Math.floor(Math.random()*LINES.length)]}<b><i></i></b></nx-ld>`;doc.body.appendChild(C);requestAnimationFrame(()=>C.classList.add('on'))},200);
 return ensure(list,(d,n)=>{if(C)C.querySelector('i').style.width=Math.round(d/n*100)+'%'}).catch(()=>1).then(f=>{clearTimeout(t);covering=0;if(C){C.querySelector('i').style.width='100%';C.classList.remove('on');setTimeout(()=>C.remove(),300)}if(f&&!allReady(list))offCard(back)})}
/* ---------- background warm-up: priority queue, 2 at a time, paused while a gate loads ---------- */
const Q=[],QS=new Set();let act=0,started=0;
function warm(list,pri){list.forEach(u=>{if(READY.has(u)||QS.has(u))return;QS.add(u);Q.push([pri,u])});Q.sort((a,b)=>a[0]-b[0]);pump()}
function pump(){if(!started)return;while(act<2&&!gates&&Q.length){const[,u]=Q.shift();act++;get(u).finally(()=>{QS.delete(u);act--;setTimeout(pump,60)})}}
const conn=()=>navigator.connection||{};
const fast=()=>{const c=conn();if(c.saveData)return false;return !c.effectiveType||c.effectiveType==='4g'};
function plan(){const w=W();warm(duelSet(w),0);warm(spr('aris_tunic'),0);warm(monSet(),1);
 try{const f=(g('PRO')&&g('PRO').twc&&g('PRO').twc.f)||1;warm(towerSet(f+1),2)}catch(e){}
 warm(tugSet(),2);warm([`img/${w}_boss.webp`,'audio/frontier_epic.m4a','img/frontier_map.webp'].filter(u=>REST.includes(u)),2);
 /* 2.0.26: everything else is the Battle Pack (js/nxpack.js): downloaded when the player says so, or quietly on Wi-Fi */
 if(!fast()||window.NXPACK)return;
 const all=[];for(const k in META())all.push(...spr(k));warm(uniq(all),3);warm(REST,4)}
/* what is already cached (from earlier visits) counts as ready straight away */
const base=new URL('.',location.href).href;
const known=(async()=>{try{for(const k of await caches.keys()){if(k==='ms-meta')continue;const c=await caches.open(k);for(const q of await c.keys()){if(q.url.startsWith(base))READY.add(q.url.slice(base.length).split('?')[0])}}}catch(e){}})();
/* the warm-up waits until the service worker is installed and in control, so the offline copy of the game comes first */
const swOn=()=>new Promise(r=>{const sw=navigator.serviceWorker;if(!sw||sw.controller)return r();sw.addEventListener('controllerchange',r,{once:true});setTimeout(r,90000)});
function start(){if(started)return;started=1;Promise.all([known,swOn()]).then(go1)}
function go1(){if(conn().saveData){/* data saver: only what the current world's duel needs */warm(duelSet(W()),0);return}plan();pump()}
const idle=f=>('requestIdleCallback'in window)?requestIdleCallback(f,{timeout:4000}):setTimeout(f,1500);
if(doc.readyState==='complete')setTimeout(()=>idle(start),2500);else addEventListener('load',()=>setTimeout(()=>idle(start),2500));
/* the connection got better: warm the rest */
try{conn().addEventListener&&conn().addEventListener('change',()=>{if(started&&fast()){plan()}})}catch(e){}
/* ---------- hooks ---------- */
/* a match starts: its boss duel's art moves to the front of the queue (no wait now; the duel card waits if it must) */
{const o=window.launch;if(typeof o==='function')window.launch=function(){
 try{if(isOff()){const op=g('setup')&&g('setup').lastOpts;if(op&&op.mode!=='PVP'){let b=null;try{if(op.cf&&op.cf.boss&&op.cf.bn&&window.NXGEN)b=NXGEN.keyOf(op.cf.bn)}catch(e){}if(!allReady(duelSets(null,b)[0])){offCard();return false}}}}catch(e){}
 const r=o.apply(this,arguments);try{if(r!==false){const b=window.NXGEN&&NXGEN.cur();warm(duelSet(null,b||null),-1);warm(monSet(),0);started||start()}}catch(e){}return r}}
/* Endless Tower: cover the intro until the tower's first floors are here; warm the next floors as you climb */
{const o=window.startMini;if(typeof o==='function')window.startMini=function(k){const r=o.apply(this,arguments);try{const X=g('X');if(X&&X.k==='tower'){const[a,b]=towerSets(X.f||1);warm(b,-2);cover(a,'🗼',toMinis)}}catch(e){}return r}}
/* KiraVault and Tug of War: cover while their fighters load */
function onShow(el,fn){if(!el)return;let was=el.classList.contains('on');new MutationObserver(()=>{const on=el.classList.contains('on');if(on&&!was)try{fn()}catch(e){}was=on}).observe(el,{attributes:true,attributeFilter:['class']})}
function hookKV(){const kv=doc.getElementById('nxKV');if(kv)onShow(kv,()=>{const[a,b]=kvSets();warm(b,-2);cover(a,'🔐',()=>{const kv=doc.getElementById('nxKV');kv&&kv.classList.remove('on');toMinis()})});else setTimeout(hookKV,1000)}hookKV();
onShow(doc.getElementById('s-tug'),()=>{const[a,b]=tugSets();warm(b,-2);cover(a,'🪢',()=>{try{doc.getElementById('tgSetup').classList.remove('on')}catch(e){}toMenu()})});
/* Boss Rush/Blitz offline: needs five worlds' fighters (nxduel picks cached worlds first when offline) */
const rushWorlds=()=>{try{return Object.keys(META()).filter(k=>['roman','samurai','gold','jungle','cyber','buganda','ice','astral','elementa','atlantis'].includes(k))}catch(e){return[]}};
const rushOk=()=>rushWorlds().filter(w=>allReady(duelSets(w)[0])).length>=5;
if(window.NXDUEL&&NXDUEL.rush){const o=NXDUEL.rush;NXDUEL.rush=function(){if(isOff()&&!rushOk()){offCard();return false}return o.apply(this,arguments)}}
/* mode tiles: when offline, a small 📶 on the ones whose art is not downloaded yet; tapping one shows the card instead of opening it */
const TILES=[['#miniList [data-mg="tower"]',()=>{let f=1;try{f=(g('PRO').twc.f||0)+1}catch(e){}return towerSets(f)[0]}],['#kvCard',()=>kvSets()[0]],['#tgBtn',()=>tugSets()[0]],['#nrCard',null]];
const tileOk=fn=>fn?allReady(fn()):rushOk();
async function rescan(){try{for(const k of await caches.keys()){if(k==='ms-meta')continue;const c=await caches.open(k);for(const q of await c.keys())if(q.url.startsWith(base))READY.add(q.url.slice(base.length).split('?')[0])}}catch(e){}}
function marks(){const off=isOff();TILES.forEach(([sel,fn])=>doc.querySelectorAll(sel).forEach(el=>{let m=el.querySelector('i.nxoffi');const want=off&&!el.disabled&&!tileOk(fn);
 if(want&&!m){m=doc.createElement('i');m.className='nxoffi';m.textContent='📶';m.setAttribute('aria-label','needs internet once');if(getComputedStyle(el).position==='static')el.style.position='relative';el.appendChild(m)}else if(!want&&m)m.remove()}))}
doc.addEventListener('click',e=>{if(!isOff())return;for(const[sel,fn]of TILES){const el=e.target.closest&&e.target.closest(sel);if(el&&!tileOk(fn)){e.preventDefault();e.stopImmediatePropagation();offCard();return}}},true);
addEventListener('offline',()=>rescan().then(marks));addEventListener('online',marks);
{const ml=doc.getElementById('miniList');if(ml)new MutationObserver(()=>{clearTimeout(ml._nxm);ml._nxm=setTimeout(marks,60)}).observe(ml,{childList:true})}
known.then(()=>{if(isOff())marks()});
/* one quiet toast the first time everything has been downloaded */
let full=0,got=0;
const _go1=go1;go1=function(){full=fast()&&!conn().saveData&&!window.NXPACK;return _go1.apply(this,arguments)};
setInterval(()=>{if(!full||Q.length||act||!got)return;full=0;try{if(localStorage.getItem('nx_offok')==='1')return;localStorage.setItem('nx_offok','1')}catch(e){return}try{Function("toast('✓ Ready to play offline')")()}catch(e){}},3000);
window.NXLOAD={ok,duel,cover,ensure,warm,spr,duelSet,duelSets,monSet,towerSet,offCard,marks,get,cached,rescan,REST,BWF,allReady,gating:()=>gates,known,_ready:READY,_q:Q};
})();
