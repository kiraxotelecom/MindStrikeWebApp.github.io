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
/* Aris hurt / tower fall / knocked out (built from her own Envato grunt + shout, plus soft cartoon bonks, slide whistle, dizzy stars:
   no screams). Lazy: listed in REST and the duel/tower warm lists in js/nxload.js. Generator: assets_review/gen_voices.py */
SFX.aris_hurt=['audio/vo_aris_hurt1.m4a','audio/vo_aris_hurt2.m4a','audio/vo_aris_hurt3.m4a'];SFX.aris_fall=['audio/vo_aris_fall.m4a'];SFX.aris_ko=['audio/vo_aris_ko.m4a'];
/* World boss voices: in a boss duel (not PvP, not a route general) boss_laugh / boss_hurt / boss_die / boss_atk play the world's own
   bw_<world>_vo|hurt|die|atk (roman horn + clang, cyber glitch robot + laser, samurai taiko + blade, ice deep roar + ice shards,
   buganda royal drums, gold sand + scorpion clicks + oud, astral echo + shimmer, atlantis underwater kraken + bubbles,
   jungle big-cat snarl + vine whip + birds, elementa potion bubbles + fireball). Falls back to the generic voice if a file can't load. */
const BW=['roman','cyber','samurai','ice','buganda','gold','astral','atlantis','jungle','elementa'],BWK={boss_laugh:'vo',boss_hurt:'hurt',boss_die:'die',boss_atk:'atk'};
BW.forEach(w=>{for(const k in BWK)SFX['bw_'+w+'_'+BWK[k]]=['audio/bw_'+w+'_'+BWK[k]+'.m4a']});
function bwWorld(){try{const r=doc.getElementById('nxD');if(!r||!r.classList.contains('on')||!window.NXDUEL)return null;const D=NXDUEL._state();if(!D||D.pvp)return null;
 if(window.NXGEN&&NXGEN.cur&&NXGEN.cur())return null;const w=NXDUEL.world();return BW.includes(w)||SFX['bw_'+w+'_vo']?w:null}catch(e){return null}}
/* dragon fights (js/nxdragon.js), Envato: fire = "Fire Burst into Flames"; roars = "Cartoon Dragon" (TibaSFX, 4 cute roars) + "Dragon Fantasy Roar"
   (sonic-boom, trimmed to 2.6 s) for big moves; wings = "Large Dragon Wing Flap" (sonic-boom). Lazy: listed in REST in js/nxload.js. */
SFX.dr_fire=['audio/sfx_fire.m4a'];SFX.dr_roar=['audio/dr_cute1.m4a','audio/dr_cute3.m4a','audio/dr_cute4.m4a'];SFX.dr_roar_big=['audio/dr_roar_big.m4a'];SFX.dr_wing=['audio/dr_wing.m4a'];
['ember','rosie','twin','shadow','frost'].forEach(d=>{const w='bw_dragon_'+d+'_';SFX[w+'vo']=SFX.dr_roar;SFX[w+'hurt']=['audio/dr_cute2.m4a','audio/dr_cute4.m4a'];SFX[w+'die']=['audio/dr_cute3.m4a'];SFX[w+'atk']=SFX.dr_wing});
/* 2.0.24 fight sounds (Envato, see nxpfx.js): heal, shields, powers, perfect strike, combo, finisher ready, more Aris voices,
   and a voice set for every Frontier route general (troll / mage / skeleton / beast / pirate). Lazy: listed in REST in js/nxload.js. */
Object.assign(SFX,{heal:['audio/sfx_heal1.m4a','audio/sfx_heal2.m4a'],shield_up:['audio/sfx_shield_up.m4a'],clang:['audio/sfx_clang1.m4a','audio/sfx_clang2.m4a','audio/sfx_clang3.m4a'],
 shield_break:['audio/sfx_shield_break.m4a'],charge:['audio/sfx_charge.m4a'],scan:['audio/sfx_scan.m4a'],fury:['audio/sfx_fury.m4a'],buff:['audio/sfx_buff.m4a'],
 impact:['audio/sfx_impact.m4a'],crit:['audio/sfx_crit.m4a'],combo:['audio/sfx_combo.m4a'],sparkle:['audio/sfx_sparkle.m4a'],
 aris_cheer:['audio/vo_aris_cheer1.m4a','audio/vo_aris_cheer2.m4a'],aris_win:['audio/vo_aris_win.m4a'],aris_miss:['audio/vo_aris_miss1.m4a','audio/vo_aris_miss2.m4a']});
SFX.aris_hurt=SFX.aris_hurt.concat(['audio/vo_aris_ouch.m4a','audio/vo_aris_ouch.m4a']);
const GV={troll:{vo:['troll_vo'],hurt:['troll_hurt'],die:['troll_die']},mage:{vo:['mage_vo']},skel:{vo:['skel_vo'],hurt:['skel_hurt','skel_hurt2'],die:['skel_die']},
 beast:{vo:['beast_vo'],hurt:['beast_hurt','beast_hurt2'],die:['beast_die']},pirate:{vo:['pirate_vo','pirate_vo2']}};
for(const f in GV)for(const t in GV[f])SFX['gv_'+f+'_'+t]=GV[f][t].map(n=>'audio/gv_'+n+'.m4a');
function gvFam(){try{const r=doc.getElementById('nxD');if(!r||!r.classList.contains('on')||!window.NXGEN||!NXGEN.cur)return null;const k=NXGEN.cur()||'';if(!k)return null;
 return /troll/.test(k)?'troll':/^wiz_|necro|oracle|alch|reaper/.test(k)?'mage':/crus|skel/.test(k)?'skel':/mino|zombie/.test(k)?'beast':/^tw_p/.test(k)?'pirate':null}catch(e){return null}}
const pool={};
const VOICE=new Set(['dr_roar','boss_laugh','boss_hurt','boss_die','mon_growl','mon_bite','aris_atk','aris_grunt','aris_hurt','aris_fall','aris_ko','aris_cheer','aris_win','aris_miss']);
function sfx(k,vol,raw){const s=S();if(s.mute)return;if(s.vo===false&&VOICE.has(k))return;let fb=null;
 if(BWK[k]&&!raw){const w=bwWorld(),gf=w?null:gvFam(),gk=gf&&'gv_'+gf+'_'+BWK[k];if(w){fb=SFX[k]?k:null;k='bw_'+w+'_'+BWK[k]}else if(gk&&SFX[gk]){fb=SFX[k]?k:null;k=gk}else if(!SFX[k])return}
 const L=SFX[k];if(!L)return;const src=L[Math.floor(Math.random()*L.length)];pool[src]=pool[src]||[];
 let a=pool[src].find(x=>x.paused||x.ended);if(!a){if(pool[src].length>=3)a=pool[src][0];else{a=new Audio(src);pool[src].push(a)}}
 try{a.currentTime=0;a.volume=Math.max(0,Math.min(1,(s.sfx==null?.7:s.sfx)*(vol||1)));a.play().catch(()=>{if(fb)sfx(fb,vol,1)})}catch(e){}}
/* voices never pile up: one voice at a time, at least 700 ms apart */
let vT=0;function voice(k,vol){const n=Date.now();if(n-vT<700)return;vT=n;sfx(k,vol)}
window.NXSFX={play:sfx,voice,world:bwWorld,gen:gvFam};
/* Phase 6: VOICES switch in Settings (S.vo, default on). Off = no boss laughs/groans, monster growls or Aris shouts; music and
   other sound effects stay. Added next to HAPTICS in the Gameplay toggles. */
function voBtn(){const row=doc.getElementById('tVib');if(!row)return null;let b=doc.getElementById('tVo');if(!b){b=doc.createElement('button');b.className='bm-btn';b.id='tVo';row.after(b);
 b.onclick=()=>{const s=S();s.vo=s.vo===false;try{Function('save()')()}catch(e){}lab();if(s.vo!==false)voice('boss_laugh',.8)}}return b}
function lab(){const b=voBtn();if(b)b.textContent='VOICES: '+(S().vo===false?'OFF':'ON')}
lab();{const o=window.setUI;if(typeof o==='function')window.setUI=function(){const r=o.apply(this,arguments);try{lab()}catch(e){}return r}}
})();
