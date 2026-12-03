/* MindStrike 2 Nexus — MUSIC & SOUND EFFECTS from Envato Elements (2.0.15). Licensed under the owner's Envato account.
   Music (looped, uses the game's music volume via M / applyVol / play in js/02.js):
     boss    → audio/boss_battle.m4a   "Boss Battle Video Game Loop" (DariusMusicProduction): boss duels
     epic    → audio/frontier_epic.m4a "Majestic Epic Video Game Loop" (LindsjoMusic): the Imperial Frontier map
     forest  → audio/tower_forest.m4a  "Fantasy & Magic Forest Village" (Joel_Loopez): Endless Tower and KiraVault
   Sound effects (game's sound volume and mute): NXSFX.play('hit'|'swing'|'poof')
     hit   → Magic Sword Hit 1/3 (GameChestAudio) · swing → Sword Swing And Hits 2/4 (applehillstudios) · poof → Ancient Game Magic Poof Hit (Ghetty) */
(function(){
const doc=document,g=n=>{try{return Function('return typeof '+n+'!=="undefined"?'+n+':undefined')()}catch(e){return undefined}};
const M=g('M'),S=()=>g('S')||{};if(!M)return;
/* music */
try{M.boss.pause();M.boss.src='audio/boss_battle.m4a';M.boss.loop=true}catch(e){}
[['epic','audio/frontier_epic.m4a'],['forest','audio/tower_forest.m4a']].forEach(([k,src])=>{if(!M[k]){const a=new Audio(src);a.loop=true;a.preload='none';M[k]=a}});
try{Function('applyVol()')()}catch(e){}
const play=n=>{try{Function('n','play(n)')(n)}catch(e){}};
const cur=()=>{try{return Function('return curM')()}catch(e){return null}};
let mine='';
function pick(){const on=id=>{const e=doc.getElementById(id);return !!(e&&e.classList.contains('on'))};const X=g('X');
 const kv=doc.getElementById('nxKV');let want='';
 if(on('s-wmap'))want='epic';else if(kv&&kv.classList.contains('on'))want='forest';else if(on('s-mg')&&X&&X.k==='tower')want='forest';
 if(want){if(cur()!==M[want]){play(want);mine=want}}else if(mine){if(cur()===M[mine])play('theme');mine=''}}
setInterval(pick,700);
/* sound effects: small pools so quick hits can overlap */
const SFX={hit:['audio/sfx_hit1.m4a','audio/sfx_hit2.m4a'],swing:['audio/sfx_swing1.m4a','audio/sfx_swing2.m4a'],poof:['audio/sfx_poof.m4a'],
 /* Phase 6 voices (Envato): boss laugh/hurt/defeat, monster growl/bite, Aris attack shouts */
 boss_laugh:['audio/vo_boss_laugh.m4a'],boss_hurt:['audio/vo_boss_hurt1.m4a','audio/vo_boss_hurt2.m4a','audio/vo_boss_hurt3.m4a'],boss_die:['audio/vo_boss_die1.m4a','audio/vo_boss_die2.m4a'],
 mon_growl:['audio/vo_mon_growl1.m4a','audio/vo_mon_growl2.m4a'],mon_bite:['audio/vo_mon_bite.m4a'],aris_atk:['audio/vo_aris_atk.m4a'],aris_grunt:['audio/vo_aris_grunt.m4a']};
const pool={};
const VOICE=new Set(['boss_laugh','boss_hurt','boss_die','mon_growl','mon_bite','aris_atk','aris_grunt']);
function sfx(k,vol){const s=S();if(s.mute)return;if(s.vo===false&&VOICE.has(k))return;const L=SFX[k];if(!L)return;const src=L[Math.floor(Math.random()*L.length)];pool[src]=pool[src]||[];
 let a=pool[src].find(x=>x.paused||x.ended);if(!a){if(pool[src].length>=3)a=pool[src][0];else{a=new Audio(src);pool[src].push(a)}}
 try{a.currentTime=0;a.volume=Math.max(0,Math.min(1,(s.sfx==null?.7:s.sfx)*(vol||1)));a.play().catch(()=>{})}catch(e){}}
/* voices never pile up: one voice at a time, at least 700 ms apart */
let vT=0;function voice(k,vol){const n=Date.now();if(n-vT<700)return;vT=n;sfx(k,vol)}
window.NXSFX={play:sfx,voice};
/* Phase 6: VOICES switch in Settings (S.vo, default on). Off = no boss laughs/groans, monster growls or Aris shouts; music and
   other sound effects stay. Added next to HAPTICS in the Gameplay toggles. */
function voBtn(){const row=doc.getElementById('tVib');if(!row)return null;let b=doc.getElementById('tVo');if(!b){b=doc.createElement('button');b.className='bm-btn';b.id='tVo';row.after(b);
 b.onclick=()=>{const s=S();s.vo=s.vo===false;try{Function('save()')()}catch(e){}lab();if(s.vo!==false)voice('boss_laugh',.8)}}return b}
function lab(){const b=voBtn();if(b)b.textContent='VOICES: '+(S().vo===false?'OFF':'ON')}
lab();{const o=window.setUI;if(typeof o==='function')window.setUI=function(){const r=o.apply(this,arguments);try{lab()}catch(e){}return r}}
})();
