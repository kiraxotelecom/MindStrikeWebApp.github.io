
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
window.addEventListener('error',e=>{const d=document.createElement('div');d.style.cssText='position:fixed;bottom:0;left:0;right:0;background:#900;color:#fff;font:12px monospace;padding:6px;z-index:99';d.textContent='Error: '+e.message;document.body.appendChild(d)});
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){if(window.__bkr)return;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let S=Object.assign({music:.35,sfx:.8,mute:false,timer:true,n1:'',n2:''},LS.get('ms_set',{}));const save=()=>LS.set('ms_set',S);
// ---- icons (inline SVG, no emoji) ----
const P={back:'<path d="M15 5l-7 7 7 7"/>',pause:'<path d="M8 5v14M16 5v14" style="stroke-width:3"/>',gear:'<circle cx="12" cy="12" r="9" style="stroke-width:3.2;stroke-dasharray:3.53 3.53"/><circle cx="12" cy="12" r="6.3"/><circle cx="12" cy="12" r="2.3"/>',
 SCAN:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',FOCUS:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
 RISK:'<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1"/><circle cx="15" cy="9" r="1"/><circle cx="9" cy="15" r="1"/><circle cx="15" cy="15" r="1"/>',SHIELD:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
 STEAL:'<circle cx="12" cy="12" r="8"/><path d="M12 7v10M9.5 9.5h4a1.8 1.8 0 010 3.6h-3a1.8 1.8 0 000 3.6H15"/>',JAM:'<path d="M2 12h3l2-6 4 12 3-9 2 3h6"/>',
 INTEL:'<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><path d="M9 9h6M9 13h6"/>',DESP:'<path d="M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-9z"/>'};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
$$('[data-ic]').forEach(b=>b.innerHTML=ic(b.dataset.ic));
const POWS=[['SCAN','SCAN'],['FOCUS','FOCUS'],['RISK','RISK'],['SHIELD','SHIELD'],['STEAL','STEAL'],['JAM','JAM'],['INTEL','🔮 SECRETS'],['DESP','DESPERATE']];
$('#pows').innerHTML=POWS.map(([k,l])=>`<button data-p="${k}">${ic(k)}<span>${l}</span><i></i></button>`).join('');
// ---- tuning (from main.py) ----
const DIFF={Easy:{lo:1,hi:10,att:3,mult:1,acc:.45,hint:'strong',boss:[1,50],layers:2,name:'LEGIONARY'},
 Medium:{lo:1,hi:25,att:4,mult:1.5,acc:.60,hint:'normal',boss:[1,100],layers:3,name:'CENTURION'},
 Hard:{lo:1,hi:100,att:5,mult:2,acc:.75,hint:'weak',boss:[1,200],layers:4,name:'IMPERATOR'}};
const MATCH={Quick:{t:30,time:20,label:'QUICK MATCH'},Standard:{t:60,time:30,label:'CAMPAIGN'},War:{t:100,time:30,label:'CONQUEST'},
 Endless:{t:9999,rounds:10,time:25,label:'ETERNAL · 10 ROUNDS'},Sudden:{t:9999,wins:3,time:25,label:'LAST STAND · 3 WINS'},Camp:{t:30,time:25,label:'CONQUEST MAP'}};
const SPECIAL={DOUBLE:['GOLDEN SPOILS',3,'double'],ONE_SHOT:['GLADIUS TRIAL',2,'oneshot'],HOT_ZONE:['KILLING GROUND',3,'hotzone'],
 KIRAXO_RAGE:["IMPERATOR'S WRATH",2,'rage'],BULLSEYE:['BULLSEYE',2,'bullseye'],SHIELD:['SHIELD',2,'shield']};
const tkh=k=>!!(G&&G.trick)&&G.trick.split('+').includes(k);
const PTS={1:15,2:10,3:6},RAGE_ACC=.88,CHIP={blazing:35,hot:15},ARMOR=100,SHRINK=.55,MINW=8,DESP_T=15;
const LEVELS=['I · RECRUIT','II · LEGIONARY','III · CENTURION','IV · LEGATUS','V · IMPERATOR KIRAXO'];
const PERS={Calculator:{mod:.15,risky:0,adapt:0},Gambler:{mod:-.10,risky:1,adapt:0},Psycho:{mod:.05,risky:0,adapt:1},Prime:{mod:.10,risky:0,adapt:1}};
const AI_WIN=['😈 Too easy, Roman.','😏 The gods favour me today.','🧠 Numbers obey me.','👑 Kneel, legionary.','⚔️ Another victim for the arena.'],AI_LOSE=['😒 Lucky. Next time.','🥶 Hmph. The dice are cold.','😤 You live another round.','🤨 Even a blind gladiator strikes true once.','🔥 Enjoy it while it lasts.'];
var PSKI={};const PSK={gladiator:['🗡️','#d35b3a','GLADIATOR'],praetorian:['🦅','#e6c15a','PRAETORIAN'],spartan:['🔱','#58a6d6','SPARTAN'],laurel:['🌿','#ffe08a','GOLDEN LAUREL'],obsidian:['💜','#9a8cff','OBSIDIAN GUARD'],hoplite:['🏺','#c98b3d','HOPLITE'],pharaoh:['🐍','#2fd0c8','PHARAOH'],titan:['⚡','#8fb6ff','TITAN'],imperator:['👑','#ffd84a','IMPERATOR'],diamond:['💎','#7fe8ff','DIAMOND GUARD'],nova:['🌟','#ffd45a','NOVA GUARD'],nebula:['🌌','#b48cff','NEBULA WARDEN'],comet:['☄️','#7fe8ff','COMET RIDER'],eclipse:['🌑','#ffb347','ECLIPSE KNIGHT'],tide:['🌊','#4fd0ff','TIDECALLER'],kraken:['🐙','#ff6ac1','KRAKEN GUARD'],pearl:['🐚','#ffe9f2','PEARL KNIGHT'],siren:['🧜','#7ff0d0','SIREN WARDEN'],safari:['🧭','#f0c84a','SAFARI EXPLORER'],monkey:['🐒','#c88a4a','MONKEY KING'],jaguar:['🐆','#e8a21a','JAGUAR HUNTER'],drummer:['🥁','#e0803a','DRUM CHIEF']};
if(typeof window.rankBrag!=='function')window.rankBrag=function(){}; /* safe stub until the online block replaces it (v1.9.45) */
/* v1.9.45: PREMIUM SKIN ART. Hand-built SVG emblems (no image files) replace the emoji for Camel/Caravan Rider, Tidecaller, Titan, Obsidian Guard, Android Sentinel, Mainframe, Robo-Kiraxo, Frost Giant, Imperator's Crown (Konungr's Crown in Frostlands), Pharaoh (Frost King in Frostlands), Golden Laurel (Golden Rune in Frostlands) and the Frost Warband set card. They plug in through PSKI (a skin key -> image), so the shop, splash, HUD, rank card and board all use them. Add a skin = one SKA_ART function and one row in MAP. */
(function(){
/* ---- MindStrike premium skin art (SVG, no image files) ---- */
const SKA_DEF={
 gold:'<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7cf"/><stop offset=".28" stop-color="#f6d66c"/><stop offset=".62" stop-color="#c8902a"/><stop offset="1" stop-color="#6d430a"/></linearGradient><linearGradient id="goldH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a4c10"/><stop offset=".3" stop-color="#f7dc7a"/><stop offset=".5" stop-color="#fff6c8"/><stop offset=".72" stop-color="#d39a30"/><stop offset="1" stop-color="#6a400a"/></linearGradient>',
 steel:'<linearGradient id="steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f8ff"/><stop offset=".3" stop-color="#b9c7da"/><stop offset=".65" stop-color="#6c7c96"/><stop offset="1" stop-color="#27313f"/></linearGradient><linearGradient id="steelH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a3446"/><stop offset=".28" stop-color="#8fa0b8"/><stop offset=".5" stop-color="#f2f7ff"/><stop offset=".74" stop-color="#7b8ba4"/><stop offset="1" stop-color="#222b3a"/></linearGradient>',
 dark:'<linearGradient id="dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a566c"/><stop offset=".5" stop-color="#1f2736"/><stop offset="1" stop-color="#0b0f18"/></linearGradient>',
 blur:'<filter id="bl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2"/></filter><filter id="bl2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter><filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="2.4" stdDeviation="2.2" flood-color="#000" flood-opacity=".6"/></filter>'
};
const SKA_P=(...k)=>k.map(x=>SKA_DEF[x]).join('');
const SKA_W=(defs,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><defs>${SKA_P('blur')}${defs}</defs>${body}</svg>`;
/* soft vignette used by every portrait */
const SKA_VIG='<rect width="128" height="128" fill="url(#vg)"/>';
const SKA_VD='<radialGradient id="vg" cx=".5" cy=".46" r=".72"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>';
const SKA_ART={};
/* ===== TITAN: storm-forged Corinthian helm ===== */
SKA_ART.titan=()=>SKA_W(SKA_P('gold','steel')+SKA_VD+`
<radialGradient id="bg" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#5f86d8"/><stop offset=".5" stop-color="#1c2f66"/><stop offset="1" stop-color="#070b1c"/></radialGradient>
<linearGradient id="tb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e3efff"/><stop offset=".3" stop-color="#7aa2ee"/><stop offset=".7" stop-color="#2f4fa0"/><stop offset="1" stop-color="#14224f"/></linearGradient>
<linearGradient id="tbR" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8d2ff" stop-opacity=".55"/><stop offset=".5" stop-color="#4a6fc8" stop-opacity="0"/></linearGradient>
<radialGradient id="eye"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#9fe6ff"/><stop offset="1" stop-color="#2aa6ff" stop-opacity="0"/></radialGradient>`,`
<rect width="128" height="128" fill="url(#bg)"/>
<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14L30 30L22 40L44 56" stroke="#7fc4ff" stroke-width="5" opacity=".5" filter="url(#bl)"/><path d="M10 14L30 30L22 40L44 56" stroke="#eaf6ff" stroke-width="1.6"/><path d="M118 10L100 28L108 36L88 52" stroke="#7fc4ff" stroke-width="5" opacity=".5" filter="url(#bl)"/><path d="M118 10L100 28L108 36L88 52" stroke="#eaf6ff" stroke-width="1.6"/><path d="M4 96L20 88L16 102L34 96" stroke="#bfe0ff" stroke-width="1.2" opacity=".7"/><path d="M124 92L108 86L112 100L96 96" stroke="#bfe0ff" stroke-width="1.2" opacity=".7"/></g>
<path d="M64 6L50 34H60L54 52L80 24H68L74 6Z" fill="#7fc4ff" opacity=".0"/>
<g filter="url(#sh)">
<path d="M58 30C56 14 62 6 64 4C66 6 72 14 70 30Z" fill="url(#goldH)" stroke="#6d430a" stroke-width="1"/>
<path d="M64 14C52 4 38 8 30 22C46 18 56 22 62 34Z" fill="url(#gold)" opacity=".95"/><path d="M64 14C76 4 90 8 98 22C82 18 72 22 66 34Z" fill="url(#gold)" opacity=".95"/>
<path d="M64 20C60 28 60 34 64 40C68 34 68 28 64 20Z" fill="#fff4b8" opacity=".8"/>
<path d="M64 24C88 24 102 42 100 68C99 84 96 98 87 110C82 116 74 114 72 106L70 88H58L56 106C54 114 46 116 41 110C32 98 29 84 28 68C26 42 40 24 64 24Z" fill="url(#tb)" stroke="#0e1838" stroke-width="1.6"/>
<path d="M64 24C88 24 102 42 100 68C99 84 96 98 87 110C82 116 74 114 72 106L70 88H64Z" fill="url(#tbR)"/>
<path d="M40 40C46 32 54 28 64 28" fill="none" stroke="#fff" stroke-width="2" opacity=".6" stroke-linecap="round"/>
</g>
<path d="M36 60L55 57L57 68L45 75Q37 71 36 60Z" fill="#060a18" stroke="url(#gold)" stroke-width="2"/><path d="M92 60L73 57L71 68L83 75Q91 71 92 60Z" fill="#060a18" stroke="url(#gold)" stroke-width="2"/>
<path d="M48 92L56 90V104Q50 104 47 98Z" fill="#060a18" stroke="#7d9be0" stroke-width="1.2"/><path d="M80 92L72 90V104Q78 104 81 98Z" fill="#060a18" stroke="#7d9be0" stroke-width="1.2"/>
<ellipse cx="49" cy="65" rx="9" ry="6" fill="url(#eye)"/><ellipse cx="79" cy="65" rx="9" ry="6" fill="url(#eye)"/><ellipse cx="49" cy="65" rx="3.4" ry="2" fill="#fff"/><ellipse cx="79" cy="65" rx="3.4" ry="2" fill="#fff"/>
<path d="M36 56C46 50 56 52 64 50C72 52 82 50 92 56" fill="none" stroke="url(#gold)" stroke-width="3" stroke-linecap="round"/>
<path d="M56 56L58 86L64 92L70 86L72 56Z" fill="url(#steelH)" opacity=".5"/>
<g fill="url(#gold)" stroke="#6d430a" stroke-width=".6"><circle cx="34" cy="50" r="2.2"/><circle cx="94" cy="50" r="2.2"/><circle cx="35" cy="82" r="2"/><circle cx="93" cy="82" r="2"/></g>
<path d="M33 84L44 100M95 84L84 100" stroke="#0e1838" stroke-width="1.4" opacity=".7"/>
${SKA_VIG}`);
/* ===== OBSIDIAN GUARD: volcanic glass, violet glow ===== */
SKA_ART.obsidian=()=>SKA_W(SKA_VD+`
<radialGradient id="bg" cx=".5" cy=".42" r=".8"><stop offset="0" stop-color="#5a3aa8"/><stop offset=".55" stop-color="#1a1038"/><stop offset="1" stop-color="#05030c"/></radialGradient>
<linearGradient id="oL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b4b86"/><stop offset=".5" stop-color="#241a3e"/><stop offset="1" stop-color="#0a0714"/></linearGradient>
<linearGradient id="oD" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a2046"/><stop offset="1" stop-color="#05030a"/></linearGradient>
<linearGradient id="oH" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a86d8"/><stop offset=".5" stop-color="#3a2c66"/><stop offset="1" stop-color="#0c0818"/></linearGradient>
<radialGradient id="vi"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#d7c6ff"/><stop offset="1" stop-color="#8a5cff" stop-opacity="0"/></radialGradient>`,`
<rect width="128" height="128" fill="url(#bg)"/>
<g opacity=".5"><path d="M64 128L10 60L30 90Z" fill="#6a4cc0"/><path d="M64 128L118 60L98 90Z" fill="#6a4cc0"/><path d="M8 40L24 60L4 74Z" fill="#8a6cff"/><path d="M120 40L104 60L124 74Z" fill="#8a6cff"/></g>
<g filter="url(#sh)">
<path d="M64 26L56 2L72 8L78 28Z" fill="url(#oH)" stroke="#b6a0ff" stroke-width=".8"/><path d="M64 26L56 2L66 10Z" fill="#c9b8ff" opacity=".5"/>
<path d="M64 22C88 22 99 40 99 62L99 84L86 106L64 120L42 106L29 84L29 62C29 40 40 22 64 22Z" fill="url(#oL)" stroke="#a48cf0" stroke-width="1.2"/>
</g>
<g stroke-linejoin="round">
<path d="M64 22L40 32L34 62L52 56Z" fill="url(#oD)"/><path d="M64 22L88 32L94 62L76 56Z" fill="url(#oH)" opacity=".85"/>
<path d="M64 22L52 56L64 50L76 56Z" fill="#3a2c66"/><path d="M34 62L29 84L44 80L52 56Z" fill="#150f28"/><path d="M94 62L99 84L84 80L76 56Z" fill="#4a3a80"/>
<path d="M29 84L44 80L50 92L42 106Z" fill="#0c0818"/><path d="M42 106L50 92L64 120Z" fill="#1c1434"/><path d="M99 84L84 80L78 92L86 106Z" fill="#3a2c66"/><path d="M86 106L78 92L64 120Z" fill="#5a4a96"/><path d="M50 92L78 92L64 120Z" fill="#2a2048"/>
</g>
<path d="M40 32L34 62M88 32L94 62M52 56L44 80M76 56L84 80M64 22L64 50" fill="none" stroke="#bda6ff" stroke-width=".9" opacity=".55"/>
<path d="M38 64L57 68L64 61L71 68L90 64L85 78L71 75L64 84L57 75L43 78Z" fill="#8a5cff" opacity=".65" filter="url(#bl)"/>
<path d="M38 64L57 68L64 61L71 68L90 64L85 78L71 75L64 84L57 75L43 78Z" fill="#150a2c" stroke="#d7c6ff" stroke-width="1.2"/>
<path d="M44 68L58 71L64 66L70 71L84 68L81 74L70 72L64 78L58 72L47 74Z" fill="url(#vi)"/>
<path d="M55 97H73M58 103H70M61 109H67" fill="none" stroke="#c9b8ff" stroke-width="1.4" stroke-linecap="round" opacity=".75"/><path d="M50 92L64 120L78 92" fill="none" stroke="#bda6ff" stroke-width=".9" opacity=".5"/>
<path d="M36 46L30 38M92 46L98 38" stroke="#e8dcff" stroke-width="1.4" opacity=".6" stroke-linecap="round"/>
<g fill="#fff" opacity=".85"><circle cx="46" cy="40" r="1.2"/><circle cx="82" cy="44" r="1"/><circle cx="20" cy="30" r="1.4"/><circle cx="108" cy="22" r="1.2"/><circle cx="14" cy="96" r="1"/><circle cx="116" cy="98" r="1.3"/></g>
${SKA_VIG}`);
/* ===== ANDROID SENTINEL: ceramic plates, mint visor ===== */
SKA_ART.android=()=>SKA_W(SKA_P('steel','dark')+SKA_VD+`
<radialGradient id="bg" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#1f6a62"/><stop offset=".55" stop-color="#0c2a2c"/><stop offset="1" stop-color="#030b0c"/></radialGradient>
<linearGradient id="cer" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#d4dde6"/><stop offset="1" stop-color="#7c8a9a"/></linearGradient>
<linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d2b2e"/><stop offset="1" stop-color="#010607"/></linearGradient>
<linearGradient id="mint" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2cffc4" stop-opacity="0"/><stop offset=".25" stop-color="#7dffd2"/><stop offset=".5" stop-color="#eafff8"/><stop offset=".75" stop-color="#7dffd2"/><stop offset="1" stop-color="#2cffc4" stop-opacity="0"/></linearGradient>`,`
<rect width="128" height="128" fill="url(#bg)"/>
<g stroke="#7dffd2" stroke-width=".8" fill="none" opacity=".35"><path d="M0 100H22L30 92H46M128 100H106L98 92H82M0 30H18L26 38H38M128 30H110L102 38H90"/><circle cx="46" cy="92" r="2"/><circle cx="82" cy="92" r="2"/><circle cx="38" cy="38" r="2"/><circle cx="90" cy="38" r="2"/></g>
<g filter="url(#sh)">
<path d="M18 128Q22 104 48 102H80Q106 104 110 128Z" fill="url(#steelH)" stroke="#27313f" stroke-width="1.2"/>
<path d="M30 128Q34 112 52 110H76Q94 112 98 128" fill="none" stroke="#7dffd2" stroke-width="1.4" opacity=".85"/>
<rect x="50" y="94" width="28" height="14" rx="3" fill="url(#dark)"/><path d="M50 98H78M50 102H78" stroke="#7dffd2" stroke-width="1.2" opacity=".7"/>
<path d="M32 32Q32 14 64 14Q96 14 96 32V66Q96 90 80 98H48Q32 90 32 66Z" fill="url(#cer)" stroke="#5a6678" stroke-width="1.4"/>
<path d="M32 32Q32 14 64 14Q96 14 96 32V40Q64 28 32 40Z" fill="#fff" opacity=".7"/>
<rect x="22" y="44" width="10" height="26" rx="4" fill="url(#steel)" stroke="#27313f" stroke-width="1"/><rect x="96" y="44" width="10" height="26" rx="4" fill="url(#steel)" stroke="#27313f" stroke-width="1"/>
<circle cx="27" cy="57" r="3" fill="#7dffd2"/><circle cx="101" cy="57" r="3" fill="#7dffd2"/>
</g>
<path d="M38 46H90Q95 46 95 52V64Q95 72 88 72H40Q33 72 33 64V52Q33 46 38 46Z" fill="url(#glass)" stroke="#9fb0c0" stroke-width="1.4"/>
<path d="M40 58H88" stroke="#7dffd2" stroke-width="7" opacity=".5" filter="url(#bl)"/><path d="M42 58H86" stroke="url(#mint)" stroke-width="3.4" stroke-linecap="round"/><circle cx="64" cy="58" r="3.4" fill="#fff"/><circle cx="64" cy="58" r="7" fill="#7dffd2" opacity=".35" filter="url(#bl)"/>
<path d="M38 50Q50 47 62 49" stroke="#fff" stroke-width="1.4" opacity=".4" fill="none" stroke-linecap="round"/>
<path d="M44 82H58M70 82H84M48 88H80" stroke="#6c7c8c" stroke-width="1.6" stroke-linecap="round"/>
<path d="M64 14V26" stroke="#9fb0c0" stroke-width="1"/><path d="M40 30Q48 26 56 28M88 30Q80 26 72 28" stroke="#7dffd2" stroke-width="1.2" fill="none" opacity=".85" stroke-linecap="round"/>
<path d="M34 74Q36 88 48 94M94 74Q92 88 80 94" fill="none" stroke="#7dffd2" stroke-width="1" opacity=".7"/>
${SKA_VIG}`);
/* ===== MAINFRAME: server monolith with a cyan data core ===== */
SKA_ART.mainframe=()=>SKA_W(SKA_P('steel','dark')+SKA_VD+`
<radialGradient id="bg" cx=".5" cy=".46" r=".8"><stop offset="0" stop-color="#0f6f86"/><stop offset=".5" stop-color="#082436"/><stop offset="1" stop-color="#02070e"/></radialGradient>
<linearGradient id="tw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0d1420"/><stop offset=".3" stop-color="#3d4c62"/><stop offset=".5" stop-color="#6d7f98"/><stop offset=".72" stop-color="#2c394c"/><stop offset="1" stop-color="#090e17"/></linearGradient>
<linearGradient id="core" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eaffff"/><stop offset=".3" stop-color="#4defff"/><stop offset="1" stop-color="#0a6a9a"/></linearGradient>
<radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#4defff" stop-opacity=".9"/><stop offset="1" stop-color="#4defff" stop-opacity="0"/></radialGradient>`,`
<rect width="128" height="128" fill="url(#bg)"/>
<ellipse cx="64" cy="60" rx="56" ry="46" fill="url(#glow)" opacity=".55"/>
<ellipse cx="64" cy="58" rx="46" ry="11" fill="none" stroke="#4defff" stroke-width="1.4" opacity=".45" stroke-dasharray="14 5"/>
<g filter="url(#sh)">
<path d="M20 108V54L30 46H46V108Z" fill="url(#tw)" stroke="#0b121c" stroke-width="1"/><path d="M82 108V46H98L108 54V108Z" fill="url(#tw)" stroke="#0b121c" stroke-width="1"/>
<path d="M44 108V22L52 12H76L84 22V108Z" fill="url(#tw)" stroke="#0b121c" stroke-width="1.2"/>
</g>
<g stroke="#02060c" stroke-width="1" opacity=".9"><path d="M24 62H42M24 72H42M24 82H42M24 92H42M86 62H104M86 72H104M86 82H104M86 92H104"/></g>
<g><rect x="26" y="57" width="5" height="2.4" fill="#4defff"/><rect x="26" y="67" width="5" height="2.4" fill="#ffb02e"/><rect x="26" y="77" width="5" height="2.4" fill="#4defff"/><rect x="26" y="87" width="5" height="2.4" fill="#4defff"/><rect x="36" y="67" width="4" height="2.4" fill="#4defff" opacity=".6"/><rect x="36" y="87" width="4" height="2.4" fill="#ff4a6a"/><rect x="88" y="57" width="5" height="2.4" fill="#4defff"/><rect x="88" y="77" width="5" height="2.4" fill="#ffb02e"/><rect x="88" y="87" width="5" height="2.4" fill="#4defff"/><rect x="98" y="67" width="4" height="2.4" fill="#4defff" opacity=".6"/></g>
<rect x="53" y="22" width="22" height="56" rx="4" fill="#031018" stroke="#9fe8ff" stroke-width="1.4"/>
<rect x="56" y="25" width="16" height="50" rx="2" fill="url(#core)"/><rect x="56" y="25" width="16" height="50" rx="2" fill="#4defff" opacity=".5" filter="url(#bl)"/>
<path d="M60 28V72" stroke="#fff" stroke-width="1.6" opacity=".8"/><path d="M56 40H72M56 52H72M56 64H72" stroke="#0a6a9a" stroke-width=".8" opacity=".6"/>
<g stroke="#9fb4c8" stroke-width="1.4" stroke-linecap="round"><path d="M50 86H78M50 92H78M50 98H78"/></g><g fill="#4defff"><circle cx="54" cy="86" r="1.2"/><circle cx="74" cy="92" r="1.2"/><circle cx="58" cy="98" r="1.2"/></g>
<path d="M76 8L82 14M52 8L46 14" stroke="#4defff" stroke-width="1.4" stroke-linecap="round"/>
<path d="M18 108H110L118 118Q64 128 10 118Z" fill="url(#dark)" stroke="#4defff" stroke-width="1.2"/><path d="M14 116Q64 124 114 116" stroke="#4defff" stroke-width="1.4" fill="none" opacity=".85"/>
<path d="M18 58A46 11 0 0 0 110 58" fill="none" stroke="#9ff6ff" stroke-width="2" opacity=".9"/>
<g fill="#4defff"><rect x="10" y="26" width="6" height="6" transform="rotate(20 13 29)" opacity=".8"/><rect x="108" y="30" width="5" height="5" transform="rotate(-18 110 32)" opacity=".7"/><rect x="100" y="12" width="4" height="4" transform="rotate(30 102 14)" opacity=".6"/><rect x="22" y="14" width="4" height="4" opacity=".6"/></g>
${SKA_VIG}`);

/* ===== ROBO-KIRAXO: gunmetal war-machine with a crimson crest ===== */
SKA_ART.robo=()=>SKA_W(SKA_P('steel','dark','gold')+SKA_VD+`
<radialGradient id="bg" cx=".5" cy=".42" r=".8"><stop offset="0" stop-color="#2a6aa8"/><stop offset=".55" stop-color="#0b1a30"/><stop offset="1" stop-color="#03060c"/></radialGradient>
<linearGradient id="gm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b3c0d2"/><stop offset=".4" stop-color="#5d6c84"/><stop offset="1" stop-color="#1b2332"/></linearGradient>
<linearGradient id="gmL" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4ecf8"/><stop offset=".5" stop-color="#7a8aa4"/><stop offset="1" stop-color="#242d3e"/></linearGradient>
<linearGradient id="crim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6a5a"/><stop offset=".5" stop-color="#c0202a"/><stop offset="1" stop-color="#5a0a14"/></linearGradient>
<radialGradient id="ey"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#9fe0ff"/><stop offset="1" stop-color="#2a9aff" stop-opacity="0"/></radialGradient>`,`
<rect width="128" height="128" fill="url(#bg)"/>
<g opacity=".35" stroke="#7fd0ff" fill="none" stroke-width="1"><circle cx="64" cy="64" r="58"/><circle cx="64" cy="64" r="48" stroke-dasharray="3 6"/></g>
<g filter="url(#sh)">
<path d="M18 128Q22 106 46 102H82Q106 106 110 128Z" fill="url(#gm)" stroke="#0e1420" stroke-width="1.2"/>
<path d="M30 114L40 108M98 114L88 108" stroke="#7fd0ff" stroke-width="1.4" opacity=".8"/>
<path d="M30 36Q64 -6 98 36L92 38Q64 8 36 38Z" fill="url(#crim)" stroke="#3a0610" stroke-width="1.2"/>
<path d="M44 30L46 18M54 24L56 12M64 21V8M74 24L72 12M84 30L82 18" stroke="#3a0610" stroke-width="1.2"/>
<path d="M33 58L38 34L52 24H76L90 34L95 58L91 84L80 104L70 112H58L48 104L37 84Z" fill="url(#gm)" stroke="#0e1420" stroke-width="1.6"/>
<path d="M95 58L90 34L76 24H64V112H70L80 104L91 84Z" fill="url(#gmL)" opacity=".55"/>
<path d="M38 34L52 24H76L90 34L82 40Q64 30 46 40Z" fill="url(#steelH)" stroke="#0e1420" stroke-width="1"/>
<path d="M60 24L64 36L68 24Z" fill="#c0202a"/>
</g>
<path d="M39 56L60 60L58 70L42 66Z" fill="#050a14" stroke="#9fb4c8" stroke-width="1.4"/><path d="M89 56L68 60L70 70L86 66Z" fill="#050a14" stroke="#9fb4c8" stroke-width="1.4"/>
<ellipse cx="51" cy="63" rx="12" ry="6" fill="#4ab4ff" opacity=".55" filter="url(#bl)"/><ellipse cx="77" cy="63" rx="12" ry="6" fill="#4ab4ff" opacity=".55" filter="url(#bl)"/>
<path d="M43 59L58 62L57 66L45 64Z" fill="url(#ey)"/><path d="M85 59L70 62L71 66L83 64Z" fill="url(#ey)"/><path d="M47 61L56 63M81 61L72 63" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>
<path d="M60 40L58 58L64 78L70 58L68 40Z" fill="url(#dark)" opacity=".8"/><path d="M62 44L61 58L64 70" stroke="#9fb4c8" stroke-width=".8" fill="none" opacity=".7"/>
<path d="M38 76L56 78L58 90L46 88ZM90 76L72 78L70 90L82 88Z" fill="url(#dark)" stroke="#9fb4c8" stroke-width="1"/><path d="M42 80L53 81M42 84L54 85M86 80L75 81M86 84L74 85" stroke="#7fd0ff" stroke-width="1" opacity=".8"/>
<path d="M54 94H74V106Q64 110 54 106Z" fill="#0b101a" stroke="#9fb4c8" stroke-width="1.2"/><path d="M58 96V105M62 96V107M66 96V107M70 96V105" stroke="#7fd0ff" stroke-width="1.2" opacity=".85"/>
<g fill="#cfd8e6" stroke="#0e1420" stroke-width=".5"><circle cx="42" cy="44" r="1.6"/><circle cx="86" cy="44" r="1.6"/><circle cx="36" cy="70" r="1.4"/><circle cx="92" cy="70" r="1.4"/></g>
<path d="M82 36L86 50L80 58" fill="none" stroke="#0e1420" stroke-width="1.4" opacity=".7" stroke-linecap="round"/><path d="M45 92L52 100" stroke="#fff" stroke-width=".8" opacity=".5"/>
${SKA_VIG}`);
/* ===== FROST GIANT: horned ice-helm, frozen beard, fur mantle ===== */
SKA_ART.frostgiant=()=>SKA_W(SKA_P('steel')+SKA_VD+`
<radialGradient id="bg" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#7ec8f4"/><stop offset=".5" stop-color="#1d4a78"/><stop offset="1" stop-color="#050e1e"/></radialGradient>
<linearGradient id="sk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d4eefc"/><stop offset=".5" stop-color="#8fbfdc"/><stop offset="1" stop-color="#4a7a9e"/></linearGradient>
<linearGradient id="bd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#cdeeff"/><stop offset="1" stop-color="#6fb4e6"/></linearGradient>
<linearGradient id="hn" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a8068"/><stop offset=".5" stop-color="#f4ecd4"/><stop offset="1" stop-color="#9a9078"/></linearGradient>
<linearGradient id="fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#8aa0b6"/></linearGradient>
<radialGradient id="ey"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#a8ecff"/><stop offset="1" stop-color="#3ac0ff" stop-opacity="0"/></radialGradient>`,`
<rect width="128" height="128" fill="url(#bg)"/>
<path d="M0 98L18 70L30 86L44 62L58 90L70 70L86 92L102 66L128 100V128H0Z" fill="#0a2038" opacity=".6"/>
<g filter="url(#sh)">
<path d="M34 38Q6 36 8 4Q26 14 44 26Z" fill="url(#hn)" stroke="#6a604a" stroke-width="1.2"/><path d="M94 38Q122 36 120 4Q102 14 84 26Z" fill="url(#hn)" stroke="#6a604a" stroke-width="1.2"/>
<path d="M10 14Q16 20 24 22M118 14Q112 20 104 22" stroke="#6a604a" stroke-width="1" fill="none" opacity=".6"/>
<path d="M12 128Q14 104 40 98H88Q114 104 116 128Z" fill="url(#fur)" stroke="#6c86a2" stroke-width="1"/>
<path d="M14 112Q20 106 26 112Q32 104 38 112Q44 106 50 114Q56 106 64 116Q72 106 78 114Q84 106 90 112Q96 104 102 112Q108 106 114 112" fill="none" stroke="#7690ac" stroke-width="1.2" opacity=".8"/>
<path d="M38 44Q38 24 64 24Q90 24 90 44V64Q90 84 64 92Q38 84 38 64Z" fill="url(#sk)" stroke="#2a4a68" stroke-width="1.4"/>
</g>
<path d="M32 46Q32 12 64 12Q96 12 96 46L90 50Q64 36 38 50Z" fill="url(#steelH)" stroke="#16202e" stroke-width="1.6"/>
<path d="M64 12V38" stroke="#16202e" stroke-width="1.4"/><path d="M44 18L48 36M84 18L80 36" stroke="#16202e" stroke-width="1" opacity=".7"/>
<g fill="#e8f4ff" stroke="#16202e" stroke-width=".5"><circle cx="40" cy="46" r="1.8"/><circle cx="88" cy="46" r="1.8"/><circle cx="64" cy="40" r="2"/></g>
<path d="M42 54Q64 44 86 54L84 62Q64 54 44 62Z" fill="#1c3550" opacity=".7"/>
<ellipse cx="52" cy="60" rx="9" ry="5" fill="#58d0ff" opacity=".6" filter="url(#bl)"/><ellipse cx="76" cy="60" rx="9" ry="5" fill="#58d0ff" opacity=".6" filter="url(#bl)"/>
<path d="M44 59Q52 55 59 60Q52 64 44 59Z" fill="url(#ey)"/><path d="M84 59Q76 55 69 60Q76 64 84 59Z" fill="url(#ey)"/><circle cx="52" cy="59.5" r="1.8" fill="#fff"/><circle cx="76" cy="59.5" r="1.8" fill="#fff"/>
<path d="M64 56L57 74Q64 79 71 74Z" fill="#6a9abc" opacity=".7"/><path d="M64 58L60 72" stroke="#e8f8ff" stroke-width="1" opacity=".6"/>
<path d="M39 64L36 88L45 82L48 108L55 88L61 118L67 88L73 108L80 82L90 88L89 64Q64 100 39 64Z" fill="url(#bd)" stroke="#4a86b8" stroke-width="1.2" stroke-linejoin="round"/>
<path d="M48 82L52 96M64 90L61 112M76 84L74 100M42 74L44 84M86 74L84 84" stroke="#fff" stroke-width="1.2" opacity=".85" stroke-linecap="round"/>
<path d="M50 78Q64 86 78 78" stroke="#2a4a68" stroke-width="2" fill="none" opacity=".55" stroke-linecap="round"/>
<path d="M40 40L36 30M88 40L92 30" stroke="#cdeeff" stroke-width="1.4" opacity=".7"/>
<g fill="#fff" opacity=".9"><path d="M104 48l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z"/><path d="M20 62l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z"/><circle cx="108" cy="84" r="1.2"/><circle cx="16" cy="40" r="1.2"/></g>
${SKA_VIG}`);
/* ===== KONUNGR'S CROWN (Frostlands): runed gold crown, ice gems ===== */
SKA_ART.konungr=()=>SKA_W(SKA_P('gold','steel')+SKA_VD+`
<radialGradient id="bg" cx=".5" cy=".55" r=".8"><stop offset="0" stop-color="#6ab0e8"/><stop offset=".5" stop-color="#173a68"/><stop offset="1" stop-color="#050c1a"/></radialGradient>
<radialGradient id="ray" cx=".5" cy=".6" r=".5"><stop offset="0" stop-color="#fff2a8" stop-opacity=".7"/><stop offset="1" stop-color="#fff2a8" stop-opacity="0"/></radialGradient>
<radialGradient id="sap" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#e8fbff"/><stop offset=".35" stop-color="#58c8ff"/><stop offset="1" stop-color="#0a4a9a"/></radialGradient>
<radialGradient id="rub" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffd0d0"/><stop offset=".35" stop-color="#ff3a4a"/><stop offset="1" stop-color="#6a0614"/></radialGradient>
<linearGradient id="vel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a5a9a"/><stop offset="1" stop-color="#0c1c3c"/></linearGradient>`,`
<rect width="128" height="128" fill="url(#bg)"/>
<circle cx="64" cy="64" r="56" fill="url(#ray)"/>
<g stroke="#bfe8ff" stroke-width="1" opacity=".5"><path d="M64 64L64 2M64 64L20 20M64 64L108 20M64 64L4 64M64 64L124 64"/></g>
<g filter="url(#sh)">
<path d="M26 82Q26 54 40 50L64 56L88 50Q102 54 102 82Z" fill="url(#vel)" stroke="#0a1630" stroke-width="1"/>
<path d="M20 84L28 40L44 60L54 18L64 52L74 18L84 60L100 40L108 84Z" fill="url(#gold)" stroke="#6d430a" stroke-width="1.4" stroke-linejoin="round"/>
<path d="M54 18L64 52L74 18" fill="url(#goldH)" opacity=".5"/>
<path d="M28 40L44 60L36 84H20ZM100 40L84 60L92 84H108Z" fill="#fff" opacity=".12"/>
<path d="M18 84Q64 96 110 84V106Q64 120 18 106Z" fill="url(#goldH)" stroke="#6d430a" stroke-width="1.4"/>
<path d="M18 84Q64 96 110 84" fill="none" stroke="#fff6c8" stroke-width="1.4" opacity=".8"/>
</g>
<g fill="url(#sap)" stroke="#fff" stroke-width=".8"><circle cx="54" cy="18" r="4.4"/><circle cx="74" cy="18" r="4.4"/><circle cx="28" cy="40" r="3.6"/><circle cx="100" cy="40" r="3.6"/></g>
<path d="M64 24L70 36L64 48L58 36Z" fill="url(#sap)" stroke="#fff" stroke-width="1"/><path d="M64 26L67 36L64 40Z" fill="#fff" opacity=".6"/>
<path d="M64 80L74 94L64 108L54 94Z" fill="url(#rub)" stroke="#ffe2a0" stroke-width="1.6"/><path d="M64 83L69 92L64 94Z" fill="#fff" opacity=".55"/>
<g fill="none" stroke="#5a3408" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".9"><path d="M30 92V104M30 94L36 98M30 98L36 102"/><path d="M42 94V105M52 94V105M42 94L52 105"/><path d="M80 94V105M80 95L88 99L80 103"/><path d="M92 105V94L98 96L92 100L98 105"/></g>
<g fill="#fff" opacity=".9"><path d="M104 18l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z"/><path d="M16 22l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z"/></g>
${SKA_VIG}`);
/* ===== IMPERATOR'S CROWN (all other worlds): radiate crown ===== */
SKA_ART.radiate=()=>SKA_W(SKA_P('gold')+SKA_VD+`
<radialGradient id="bg" cx=".5" cy=".55" r=".8"><stop offset="0" stop-color="#b8422c"/><stop offset=".5" stop-color="#4a1020"/><stop offset="1" stop-color="#12040a"/></radialGradient>
<radialGradient id="ray" cx=".5" cy=".6" r=".5"><stop offset="0" stop-color="#fff2a8" stop-opacity=".75"/><stop offset="1" stop-color="#fff2a8" stop-opacity="0"/></radialGradient>
<radialGradient id="rub" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffd0d0"/><stop offset=".35" stop-color="#ff3a4a"/><stop offset="1" stop-color="#6a0614"/></radialGradient>
<linearGradient id="pur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a3aa8"/><stop offset="1" stop-color="#3a0a48"/></linearGradient>`,`
<rect width="128" height="128" fill="url(#bg)"/><circle cx="64" cy="66" r="56" fill="url(#ray)"/>
<g filter="url(#sh)">
<path d="M24 86Q24 58 44 54L64 58L84 54Q104 58 104 86Z" fill="url(#pur)" stroke="#220a2a" stroke-width="1"/>
<g fill="url(#gold)" stroke="#6d430a" stroke-width="1" stroke-linejoin="round"><path d="M56 62L64 6L72 62Z"/><path d="M46 66L40 14L60 62Z"/><path d="M82 66L88 14L68 62Z"/><path d="M36 72L16 30L50 66Z"/><path d="M92 72L112 30L78 66Z"/><path d="M28 80L4 52L42 72Z"/><path d="M100 80L124 52L86 72Z"/></g>
<path d="M64 10L66 56L64 62" stroke="#fff6c8" stroke-width="1.4" opacity=".8"/>
<path d="M18 84Q64 96 110 84V106Q64 120 18 106Z" fill="url(#goldH)" stroke="#6d430a" stroke-width="1.4"/>
<path d="M18 84Q64 96 110 84" fill="none" stroke="#fff6c8" stroke-width="1.4" opacity=".8"/>
</g>
<path d="M64 80L75 94L64 108L53 94Z" fill="url(#rub)" stroke="#ffe2a0" stroke-width="1.6"/><path d="M64 83L70 92L64 95Z" fill="#fff" opacity=".55"/>
<g fill="url(#rub)" stroke="#ffe2a0" stroke-width="1"><circle cx="36" cy="96" r="3.4"/><circle cx="92" cy="96" r="3.4"/><circle cx="48" cy="100" r="2.6"/><circle cx="80" cy="100" r="2.6"/></g>
<g fill="#fff6c8"><circle cx="64" cy="6" r="2.6"/><circle cx="40" cy="14" r="2"/><circle cx="88" cy="14" r="2"/></g>
${SKA_VIG}`);
/* ===== FROST KING (pharaoh in Frostlands): spangenhelm, ice crown, fur ===== */
SKA_ART.frostking=()=>SKA_W(SKA_P('gold','steel','dark')+SKA_VD+`
<radialGradient id="bg" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#8ad0ff"/><stop offset=".5" stop-color="#224c82"/><stop offset="1" stop-color="#050c1c"/></radialGradient>
<linearGradient id="ic" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#a8e2ff"/><stop offset="1" stop-color="#3a86d0"/></linearGradient>
<linearGradient id="fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#8fa6bc"/></linearGradient>
<pattern id="mail" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#5a6a80"/><circle cx="2.5" cy="2.5" r="1.9" fill="none" stroke="#c8d4e4" stroke-width=".7"/></pattern>
<radialGradient id="ey"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#a8ecff"/><stop offset="1" stop-color="#3ac0ff" stop-opacity="0"/></radialGradient>`,`
<rect width="128" height="128" fill="url(#bg)"/>
<g filter="url(#sh)">
<path d="M10 128Q14 100 44 96H84Q114 100 118 128Z" fill="url(#fur)" stroke="#6c86a2" stroke-width="1"/>
<path d="M12 112Q18 104 24 112Q30 102 36 112Q42 104 48 114Q56 104 64 116Q72 104 80 114Q86 104 92 112Q98 102 104 112Q110 104 116 112" fill="none" stroke="#7690ac" stroke-width="1.2"/>
<path d="M40 84H88L94 104H34Z" fill="url(#mail)" stroke="#2a3446" stroke-width="1"/>
<path d="M38 64Q38 28 64 28Q90 28 90 64V76H38Z" fill="url(#steelH)" stroke="#1a2230" stroke-width="1.6"/>
</g>
<g filter="url(#sh)"><path d="M40 34L43 8L53 28Z" fill="url(#ic)" stroke="#2a6aa8" stroke-width="1"/><path d="M52 28L58 0L66 26Z" fill="url(#ic)" stroke="#2a6aa8" stroke-width="1"/><path d="M64 26L72 -2L78 28Z" fill="url(#ic)" stroke="#2a6aa8" stroke-width="1"/><path d="M76 28L85 8L88 34Z" fill="url(#ic)" stroke="#2a6aa8" stroke-width="1"/></g>
<path d="M44 32L47 14M60 24L62 8M76 28L80 10" stroke="#fff" stroke-width="1" opacity=".8" stroke-linecap="round"/>
<path d="M64 28V62M48 32Q44 50 42 64M80 32Q84 50 86 64" fill="none" stroke="#1a2230" stroke-width="1.6" opacity=".8"/><path d="M64 28V62" stroke="#fff" stroke-width=".8" opacity=".6"/>
<path d="M36 60H92V74H36Z" fill="url(#goldH)" stroke="#6d430a" stroke-width="1.2"/>
<g fill="#7fd0ff" stroke="#fff" stroke-width=".6"><path d="M64 62L68 67L64 72L60 67Z"/><circle cx="46" cy="67" r="2.4"/><circle cx="82" cy="67" r="2.4"/></g>
<path d="M44 74H84V86Q64 98 44 86Z" fill="#050a14"/>
<ellipse cx="53" cy="79" rx="8" ry="4" fill="#58d0ff" opacity=".6" filter="url(#bl)"/><ellipse cx="75" cy="79" rx="8" ry="4" fill="#58d0ff" opacity=".6" filter="url(#bl)"/>
<path d="M46 78Q53 75 60 79Q53 82 46 78Z" fill="url(#ey)"/><path d="M82 78Q75 75 68 79Q75 82 82 78Z" fill="url(#ey)"/><circle cx="53" cy="78.4" r="1.4" fill="#fff"/><circle cx="75" cy="78.4" r="1.4" fill="#fff"/>
<path d="M61 62L61 86L64 92L67 86L67 62Z" fill="url(#steel)" stroke="#1a2230" stroke-width="1"/>
<path d="M44 86Q64 98 84 86" fill="none" stroke="#7fd0ff" stroke-width="1" opacity=".5"/>
<g fill="#fff" opacity=".9"><path d="M108 40l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z"/><path d="M18 50l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z"/></g>
${SKA_VIG}`);
/* ===== PHARAOH (all other worlds): nemes mask, uraeus cobra, no eye symbol ===== */
SKA_ART.pharaoh=()=>SKA_W(SKA_P('gold')+SKA_VD+`
<radialGradient id="bg" cx=".5" cy=".42" r=".8"><stop offset="0" stop-color="#2fb8b0"/><stop offset=".5" stop-color="#0c3a44"/><stop offset="1" stop-color="#021014"/></radialGradient>
<linearGradient id="tq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ff0e4"/><stop offset=".5" stop-color="#1f9aa0"/><stop offset="1" stop-color="#0a4a5a"/></linearGradient>
<linearGradient id="fc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1a8"/><stop offset=".5" stop-color="#e0a83a"/><stop offset="1" stop-color="#8a5a12"/></linearGradient>
<pattern id="st" width="128" height="8" patternUnits="userSpaceOnUse"><rect width="128" height="4" fill="#e9b63a"/><rect y="4" width="128" height="4" fill="#1f9aa0"/></pattern>`,`
<rect width="128" height="128" fill="url(#bg)"/>
<g filter="url(#sh)">
<path d="M64 6Q98 6 100 40L108 118H84L82 88H46L44 118H20L28 40Q30 6 64 6Z" fill="url(#st)" stroke="#6d430a" stroke-width="1.4"/>
<path d="M64 6Q98 6 100 40L108 118H84L82 88H46L44 118H20L28 40Q30 6 64 6Z" fill="url(#vg)" opacity=".5"/>
<path d="M40 40Q40 22 64 22Q88 22 88 40V64Q88 90 64 98Q40 90 40 64Z" fill="url(#fc)" stroke="#6d430a" stroke-width="1.4"/>
</g>
<path d="M30 50Q64 36 98 50V56Q64 44 30 56Z" fill="url(#goldH)" stroke="#6d430a" stroke-width="1"/>
<path d="M64 34Q58 28 60 20Q62 14 64 18Q66 14 68 20Q70 28 64 34Z" fill="#2a8a4a" stroke="#0a3a1a" stroke-width="1"/><path d="M64 34L64 40" stroke="#0a3a1a" stroke-width="2"/><circle cx="62.4" cy="21" r=".9" fill="#ffe27a"/>
<path d="M46 62Q54 56 60 62Q54 66 46 62ZM82 62Q74 56 68 62Q74 66 82 62Z" fill="#12100c"/><path d="M44 62L36 66M84 62L92 66" stroke="#12100c" stroke-width="2.2" stroke-linecap="round"/>
<path d="M50 62Q54 59 58 62" stroke="#fff" stroke-width=".9" fill="none" opacity=".5"/>
<path d="M64 62L60 78Q64 81 68 78Z" fill="#c08a2a" opacity=".6"/><path d="M56 86Q64 90 72 86" stroke="#7a4a10" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M58 98H70V112L64 120L58 112Z" fill="url(#tq)" stroke="#6d430a" stroke-width="1.4"/><path d="M60 99V110" stroke="#fff" stroke-width="1" opacity=".5"/>
<path d="M28 100H100" stroke="#fff" opacity="0"/>
<path d="M20 104Q64 124 108 104L110 114Q64 134 18 114Z" fill="url(#goldH)" stroke="#6d430a" stroke-width="1.2" opacity=".0"/>
<g fill="url(#tq)" stroke="#6d430a" stroke-width=".8"><circle cx="30" cy="106" r="3.2"/><circle cx="40" cy="112" r="3.2"/><circle cx="98" cy="106" r="3.2"/><circle cx="88" cy="112" r="3.2"/></g>
${SKA_VIG}`);

/* ===== GOLDEN RUNE (Frostlands): carved standing stone, glowing gold Fehu ===== */
SKA_ART.runestone=()=>SKA_W(SKA_P('gold')+SKA_VD+`
<radialGradient id="bg" cx=".5" cy=".5" r=".8"><stop offset="0" stop-color="#6aa8dc"/><stop offset=".5" stop-color="#15345e"/><stop offset="1" stop-color="#040a18"/></radialGradient>
<linearGradient id="st" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a3446"/><stop offset=".35" stop-color="#6a7a92"/><stop offset=".55" stop-color="#56667e"/><stop offset="1" stop-color="#1a2232"/></linearGradient>
<radialGradient id="rg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".85"/><stop offset="1" stop-color="#ffc040" stop-opacity="0"/></radialGradient>
<filter id="rough"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .5 0" result="a"/><feComposite in="a" in2="SourceGraphic" operator="in"/></filter>`,`
<rect width="128" height="128" fill="url(#bg)"/>
<path d="M0 108Q30 96 64 104T128 100V128H0Z" fill="#dff1ff" opacity=".85"/><path d="M0 112Q34 102 64 110T128 106V128H0Z" fill="#9cc8ec" opacity=".8"/>
<circle cx="64" cy="64" r="44" fill="url(#rg)"/>
<circle cx="64" cy="62" r="40" fill="none" stroke="#ffd45a" stroke-width="1.6" stroke-dasharray="2 5" opacity=".8"/>
<g filter="url(#sh)">
<path d="M38 116L42 36Q44 14 64 12Q84 14 86 36L90 116Z" fill="url(#st)" stroke="#0e1424" stroke-width="1.6"/>
<path d="M38 116L42 36Q44 14 64 12" fill="none" stroke="#9fb4cc" stroke-width="1.6" opacity=".8"/>
<path d="M42 36Q44 14 64 12Q84 14 86 36Q76 28 64 30Q52 28 42 36Z" fill="#f4fbff" stroke="#bcd8ee" stroke-width="1"/>
<path d="M44 34Q50 40 52 34Q56 42 60 34M70 34Q74 40 78 33Q82 38 84 34" fill="none" stroke="#bcd8ee" stroke-width="1.2"/>
</g>
<path d="M50 50L54 100M74 44L78 92M60 60L58 74" fill="none" stroke="#0e1424" stroke-width="1.1" opacity=".5"/>
<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M62 46V100M62 62L82 46M62 82L82 66" stroke="#ffb020" stroke-width="9" opacity=".6" filter="url(#bl)"/><path d="M62 46V100M62 62L82 46M62 82L82 66" stroke="#4a2a04" stroke-width="7.4"/><path d="M62 46V100M62 62L82 46M62 82L82 66" stroke="url(#gold)" stroke-width="4.6"/><path d="M62 48V98" stroke="#fff6c8" stroke-width="1.2" opacity=".9"/></g>
<g stroke="#ffd45a" stroke-width="1.6" stroke-linecap="round" opacity=".9"><path d="M45 104V112M45 106L49 109"/><path d="M80 104V112M80 105L86 108L80 111"/></g>
<g fill="#fff6c8"><path d="M100 30l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z"/><path d="M22 44l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z"/><circle cx="104" cy="70" r="1.3"/><circle cx="18" cy="82" r="1.1"/></g>
${SKA_VIG}`);
/* ===== GOLDEN LAUREL (all other worlds): radiant gold wreath ===== */
SKA_ART.laurel=()=>{const leaf=(x,y,a,s,f)=>`<path d="M0 0C3.5-3.4 9-3.6 14 0C9 3.6 3.5 3.4 0 0Z" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)}) scale(${s})" fill="${f}" stroke="#6d430a" stroke-width=".45"/>`;
 let B='';const N=10;for(let i=0;i<N;i++){const t=i/(N-1),th=(104+t*152)*Math.PI/180,r=38,x=64+Math.cos(th)*r,y=62+Math.sin(th)*r,g=th*180/Math.PI+90,s=1.25+0.35*Math.sin(t*Math.PI);
  B+=leaf(x,y,g-38,s,'url(#goldH)')+leaf(x,y,g+38,s*.92,'url(#gold)')}
 B+=`<path d="M${(64+Math.cos(104*Math.PI/180)*38).toFixed(1)} ${(62+Math.sin(104*Math.PI/180)*38).toFixed(1)}A38 38 0 0 1 ${(64+Math.cos(256*Math.PI/180)*38).toFixed(1)} ${(62+Math.sin(256*Math.PI/180)*38).toFixed(1)}" fill="none" stroke="#6d430a" stroke-width="1.6"/>`;
 return SKA_W(SKA_P('gold')+SKA_VD+`
<radialGradient id="bg" cx=".5" cy=".5" r=".8"><stop offset="0" stop-color="#7a3a8a"/><stop offset=".5" stop-color="#2a1048"/><stop offset="1" stop-color="#08030f"/></radialGradient>
<radialGradient id="rg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff2a8" stop-opacity=".9"/><stop offset="1" stop-color="#fff2a8" stop-opacity="0"/></radialGradient>
<radialGradient id="rub" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffd0d0"/><stop offset=".35" stop-color="#ff3a4a"/><stop offset="1" stop-color="#6a0614"/></radialGradient>`,`
<rect width="128" height="128" fill="url(#bg)"/><circle cx="64" cy="62" r="50" fill="url(#rg)" opacity=".75"/>
<g stroke="#fff2a8" stroke-width="1" opacity=".35"><path d="M64 62L64 0M64 62L12 20M64 62L116 20M64 62L0 62M64 62L128 62"/></g>
<g filter="url(#sh)"><g>${B}</g><g transform="matrix(-1 0 0 1 128 0)">${B}</g></g>
<path d="M64 96L50 120L60 114L64 126L68 114L78 120Z" fill="#c0202a" stroke="#4a0610" stroke-width="1"/>
<path d="M64 98L56 114L64 108L72 114Z" fill="#7a0a18" opacity=".7"/>
<circle cx="64" cy="97" r="6" fill="url(#gold)" stroke="#6d430a" stroke-width="1.2"/><circle cx="64" cy="97" r="3" fill="url(#rub)" stroke="#ffe2a0" stroke-width=".8"/>
<path d="M64 38L69 50L64 62L59 50Z" fill="#fff6c8" opacity=".95"/><path d="M64 38L66 50L64 54Z" fill="#fff" opacity=".7"/>
${SKA_VIG}`)};
/* ===== FROST WARBAND SET card: round shield, crossed axes, horned helm ===== */
SKA_ART.warband=()=>SKA_W(SKA_P('gold','steel')+SKA_VD+`
<radialGradient id="bg" cx=".5" cy=".5" r=".8"><stop offset="0" stop-color="#5aa0d8"/><stop offset=".55" stop-color="#143258"/><stop offset="1" stop-color="#040a18"/></radialGradient>
<linearGradient id="wd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a220e"/><stop offset=".5" stop-color="#9a6a34"/><stop offset="1" stop-color="#3a220e"/></linearGradient>
<radialGradient id="sh1" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#4a82c8"/><stop offset=".6" stop-color="#1c3c78"/><stop offset="1" stop-color="#0a1838"/></radialGradient>
<radialGradient id="bs" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#b9c7da"/><stop offset="1" stop-color="#3a4558"/></radialGradient>
<linearGradient id="hn" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a8068"/><stop offset=".5" stop-color="#f4ecd4"/><stop offset="1" stop-color="#9a9078"/></linearGradient>`,`
<rect width="128" height="128" fill="url(#bg)"/>
<g filter="url(#sh)">
<g transform="rotate(-36 64 70)"><rect x="60.5" y="10" width="7" height="112" rx="3" fill="url(#wd)" stroke="#1a0e04" stroke-width=".8"/><path d="M64 14C40 8 30 26 38 40C46 36 56 34 64 36Z" fill="url(#steelH)" stroke="#1a2230" stroke-width="1.2"/><path d="M42 24C46 20 54 18 62 20" stroke="#fff" stroke-width="1.4" fill="none" opacity=".8"/><path d="M38 40L64 36" stroke="#1a2230" stroke-width="1"/></g>
<g transform="rotate(36 64 70)"><rect x="60.5" y="10" width="7" height="112" rx="3" fill="url(#wd)" stroke="#1a0e04" stroke-width=".8"/><path d="M64 14C88 8 98 26 90 40C82 36 72 34 64 36Z" fill="url(#steelH)" stroke="#1a2230" stroke-width="1.2"/><path d="M86 24C82 20 74 18 66 20" stroke="#fff" stroke-width="1.4" fill="none" opacity=".8"/><path d="M90 40L64 36" stroke="#1a2230" stroke-width="1"/></g>
<circle cx="64" cy="74" r="34" fill="url(#sh1)" stroke="#0a1230" stroke-width="2"/>
<circle cx="64" cy="74" r="34" fill="none" stroke="url(#steelH)" stroke-width="5"/><circle cx="64" cy="74" r="28" fill="none" stroke="#bfe0ff" stroke-width="1" opacity=".55"/>
<path d="M64 46V102M36 74H92M44 54L84 94M84 54L44 94" stroke="#dff1ff" stroke-width="2.2" opacity=".35"/>
<g fill="#cfd8e6" stroke="#2a3446" stroke-width=".6"><circle cx="64" cy="43" r="2"/><circle cx="64" cy="105" r="2"/><circle cx="33" cy="74" r="2"/><circle cx="95" cy="74" r="2"/><circle cx="42" cy="52" r="2"/><circle cx="86" cy="52" r="2"/><circle cx="42" cy="96" r="2"/><circle cx="86" cy="96" r="2"/></g>
<circle cx="64" cy="74" r="10" fill="url(#bs)" stroke="#1a2230" stroke-width="1.4"/><circle cx="60" cy="70" r="3" fill="#fff" opacity=".8"/>
<path d="M44 24Q64 34 84 24L82 34Q64 42 46 34Z" fill="none"/>
<path d="M44 34Q44 16 64 16Q84 16 84 34L80 38Q64 30 48 38Z" fill="url(#steelH)" stroke="#1a2230" stroke-width="1.4"/>
<path d="M44 30Q22 30 22 6Q36 12 48 24ZM84 30Q106 30 106 6Q92 12 80 24Z" fill="url(#hn)" stroke="#6a604a" stroke-width="1.2"/>
<path d="M60 38L64 52L68 38Z" fill="url(#steel)" stroke="#1a2230" stroke-width="1"/>
</g>
<g fill="#fff" opacity=".9"><path d="M108 56l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z"/><path d="M16 60l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z"/></g>
${SKA_VIG}`);

/* ===== CAMEL (Caravan Rider): dromedary portrait, desert dusk, caravan bridle ===== */
SKA_ART.camel=(w,bare)=>{
 const sil='M14 128C16 104 24 84 34 66C40 54 42 44 48 36C52 30 60 26 68 28C78 30 88 38 96 46C102 52 108 56 111 60C113 64 111 69 107 70C103 72 99 71 96 72C98 76 96 80 90 80C84 80 80 80 76 84C70 90 68 96 66 104C64 114 66 122 68 128Z';
 let fur='';let s=7;const rn=()=>{s=(s*9301+49297)%233280;return s/233280};
 for(let i=0;i<150;i++){const x=16+rn()*56,y=60+rn()*68,l=2.5+rn()*3.5,a=(rn()*40-70)*Math.PI/180;fur+=`M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(a)*l).toFixed(1)} ${(Math.sin(a)*l).toFixed(1)}`}
 let hl='';for(let i=0;i<80;i++){const x=44+rn()*46,y=30+rn()*48,l=2+rn()*2.5,a=(rn()*40+10)*Math.PI/180;hl+=`M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(a)*l).toFixed(1)} ${(Math.sin(a)*l).toFixed(1)}`}
 let beads='';for(let i=0;i<9;i++){const t=i/8,x=18+t*50,y=102+Math.sin(t*Math.PI)*10+(t*8);beads+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.1" fill="url(#tq)" stroke="#6d430a" stroke-width=".7"/>`}
 return SKA_W(SKA_P('gold')+SKA_VD+`
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c2058"/><stop offset=".45" stop-color="#b8486a"/><stop offset=".75" stop-color="#f08a3c"/><stop offset="1" stop-color="#ffd27a"/></linearGradient>
<radialGradient id="sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe0"/><stop offset=".45" stop-color="#ffd878"/><stop offset="1" stop-color="#ff9a3a" stop-opacity="0"/></radialGradient>
<linearGradient id="cm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dca2"/><stop offset=".4" stop-color="#d9a860"/><stop offset=".8" stop-color="#9a6630"/><stop offset="1" stop-color="#6a4220"/></linearGradient>
<linearGradient id="sd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".55" stop-color="#000" stop-opacity="0"/></linearGradient>
<linearGradient id="under" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2008" stop-opacity="0"/><stop offset="1" stop-color="#3a2008" stop-opacity=".6"/></linearGradient>
<radialGradient id="chk" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6d8" stop-opacity=".65"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></radialGradient>
<linearGradient id="mn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4a24"/><stop offset="1" stop-color="#3a2010"/></linearGradient>
<linearGradient id="tq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ff0e4"/><stop offset=".5" stop-color="#1f9aa0"/><stop offset="1" stop-color="#0a4a5a"/></linearGradient>
<linearGradient id="lea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e03a3a"/><stop offset="1" stop-color="#7a0e18"/></linearGradient>
<clipPath id="cc"><path d="${sil}"/></clipPath>`,`
${bare?'':`<rect width="128" height="128" fill="url(#sky)"/>
<circle cx="86" cy="44" r="30" fill="url(#sun)"/><circle cx="86" cy="44" r="13" fill="#fff4c8"/>
<path d="M0 96Q22 84 46 94T96 90T128 94V128H0Z" fill="#7a3a3a" opacity=".6"/><path d="M0 106Q30 94 60 104T128 100V128H0Z" fill="#4a2230"/>`}
<g filter="url(#sh)">
<path d="${sil}" fill="url(#cm)" stroke="#4a2c10" stroke-width="1.4" stroke-linejoin="round"/>
</g>
<g clip-path="url(#cc)">
<path d="M0 0H70V128H0Z" fill="url(#sd)"/>
<rect x="0" y="76" width="128" height="52" fill="url(#under)"/>
<path d="M66 70C80 78 92 74 104 74L100 84L74 90L64 128H128V60Z" fill="#3a2008" opacity=".28"/>
<ellipse cx="86" cy="56" rx="13" ry="10" fill="url(#chk)"/>
<path d="${fur}" stroke="#5a3814" stroke-width=".9" fill="none" opacity=".55" stroke-linecap="round"/>
<path d="${hl}" stroke="#fff2c8" stroke-width=".8" fill="none" opacity=".45" stroke-linecap="round"/>
<path d="M60 34C70 36 84 46 96 56" stroke="#fff2c8" stroke-width="2" fill="none" opacity=".5" stroke-linecap="round"/>
<path d="M62 46Q76 38 92 52" stroke="#6a4020" stroke-width="3" fill="none" opacity=".25" stroke-linecap="round"/>
</g>
<path d="M50 38C45 26 49 14 56 16C61 20 61 29 59 36Z" fill="url(#cm)" stroke="#4a2c10" stroke-width="1.2"/><path d="M52 34C49 26 52 19 56 20C58 24 58 30 57 34Z" fill="#c98a74"/>
<path d="M60 32C60 22 66 16 70 20C70 26 68 31 65 34Z" fill="#a87a44" stroke="#4a2c10" stroke-width="1"/>
<path d="M52 36C48 31 43 33 42 40C48 38 50 42 52 44Z" fill="url(#mn)" stroke="#2a1608" stroke-width=".8"/>
<path d="M66 88C60 92 58 100 54 108C60 106 62 112 59 120C65 114 68 118 70 126L74 100L72 86Z" fill="url(#mn)" stroke="#2a1608" stroke-width=".8"/><path d="M62 96L60 108M66 100L64 114M70 100L69 116" stroke="#b88a54" stroke-width=".8" opacity=".6"/>
<path d="M69 44Q76 38 84 43Q77 50 69 44Z" fill="#2a1608" stroke="#3a2008" stroke-width="1"/><circle cx="77" cy="44" r="2.8" fill="#6a3a12"/><circle cx="77" cy="44" r="1.5" fill="#050200"/><circle cx="78.4" cy="42.8" r=".9" fill="#fff"/>
<path d="M68 43Q76 36 85 42" stroke="#3a2008" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M70 41L68 38M74 39L73 36M79 39L79 36M83 41L85 38" stroke="#2a1608" stroke-width=".9" stroke-linecap="round"/>
<path d="M101 58Q105 60 103 65Q99 63 101 58Z" fill="#2a1608"/><path d="M107 69C101 72 95 71 90 73" stroke="#4a2c10" stroke-width="1.6" fill="none" stroke-linecap="round"/>
<path d="M96 72C98 76 96 80 90 80C94 78 95 75 96 72Z" fill="#e8c088" opacity=".6"/>
<g fill="none" stroke-linecap="round"><path d="M97 49C99 58 100 66 98 72" stroke="#7a0e18" stroke-width="5"/><path d="M97 49C99 58 100 66 98 72" stroke="url(#lea)" stroke-width="3.6"/><path d="M96 52C86 52 76 58 68 54C62 50 58 44 56 38" stroke="#7a0e18" stroke-width="4.4"/><path d="M96 52C86 52 76 58 68 54C62 50 58 44 56 38" stroke="url(#lea)" stroke-width="3"/><path d="M58 34C66 36 74 36 80 38C86 40 90 44 94 48" stroke="#7a0e18" stroke-width="4"/><path d="M58 34C66 36 74 36 80 38C86 40 90 44 94 48" stroke="url(#lea)" stroke-width="2.6"/></g>
<g fill="url(#gold)" stroke="#6d430a" stroke-width=".7"><circle cx="97" cy="60" r="2.4"/><circle cx="68" cy="55" r="3.6"/><circle cx="82" cy="39" r="2"/><circle cx="62" cy="35" r="2"/></g>
<circle cx="68" cy="55" r="1.5" fill="url(#tq)"/>
<g stroke-linecap="round"><path d="M68 59L66 76M70 59L70 80M72 59L74 76" stroke="#7a0e18" stroke-width="2.2"/><path d="M68 59L66 76M70 59L70 80M72 59L74 76" stroke="url(#lea)" stroke-width="1.2"/></g>
<g fill="url(#gold)" stroke="#6d430a" stroke-width=".6"><path d="M64 76h4l-1 6h-2z"/><path d="M68 80h4l-1 6h-2z"/><path d="M72 76h4l-1 6h-2z"/></g>
<g filter="url(#sh)">${beads}<circle cx="44" cy="116" r="6" fill="url(#gold)" stroke="#6d430a" stroke-width="1.2"/><circle cx="44" cy="116" r="3" fill="url(#tq)" stroke="#6d430a" stroke-width=".7"/></g>
${bare?'':SKA_VIG}`)};
/* ===== TIDECALLER (Atlantis): glowing wave curling around a golden trident ===== */
SKA_ART.tide=()=>SKA_W(SKA_P('gold')+SKA_VD+`
<radialGradient id="bg" cx=".5" cy=".3" r=".9"><stop offset="0" stop-color="#2fd0e0"/><stop offset=".45" stop-color="#0c4a80"/><stop offset="1" stop-color="#030c24"/></radialGradient>
<linearGradient id="w1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bff6ff"/><stop offset=".3" stop-color="#3ad0f0"/><stop offset=".7" stop-color="#0a70c0"/><stop offset="1" stop-color="#062a6a"/></linearGradient>
<linearGradient id="w2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fe6ff"/><stop offset=".5" stop-color="#1a8ad8"/><stop offset="1" stop-color="#082c78"/></linearGradient>
<linearGradient id="w3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a9ae0"/><stop offset="1" stop-color="#051a52"/></linearGradient>
<radialGradient id="pe" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#ffd8f4"/><stop offset="1" stop-color="#c070d0"/></radialGradient>
<radialGradient id="mo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#e8ffff" stop-opacity=".9"/><stop offset="1" stop-color="#7fe8ff" stop-opacity="0"/></radialGradient>`,`
<rect width="128" height="128" fill="url(#bg)"/>
<circle cx="96" cy="26" r="26" fill="url(#mo)"/><circle cx="96" cy="26" r="9" fill="#f4ffff"/>
<g filter="url(#sh)">
<rect x="61.6" y="30" width="4.8" height="98" fill="url(#goldH)" stroke="#6d430a" stroke-width=".8"/>
<path d="M64 4L57 26H71Z" fill="url(#gold)" stroke="#6d430a" stroke-width="1" stroke-linejoin="round"/>
<path d="M42 10L47 26Q47 40 64 42Q81 40 81 26L86 10L80 12L77 26Q77 34 64 36Q51 34 51 26L48 12Z" fill="url(#gold)" stroke="#6d430a" stroke-width="1" stroke-linejoin="round"/>
<path d="M60 12L63 26" stroke="#fff6c8" stroke-width="1.2" opacity=".9"/>
<circle cx="64" cy="46" r="4.6" fill="url(#pe)" stroke="#6d430a" stroke-width="1"/>
</g>
<g transform="translate(0 10)"><path d="M0 86C8 74 20 66 34 62C28 70 30 78 40 82C32 82 22 90 18 102L0 112Z" fill="url(#w3)" opacity=".9"/>
<path d="M-2 128V96C8 78 26 58 50 52C72 46 98 50 112 66C118 74 118 84 112 92C112 82 104 74 94 74C84 72 74 78 74 88C74 98 84 104 96 102C106 100 114 94 118 86C122 100 116 116 100 124C86 130 60 132 40 128Z" fill="url(#w1)" stroke="#04204e" stroke-width="1.2"/>
<path d="M-2 128V108C14 92 36 84 56 88C76 92 86 106 80 120C74 126 60 128 50 128Z" fill="url(#w2)" opacity=".95"/>
<path d="M-2 128V118C20 106 44 108 62 118C72 124 84 126 96 124L100 128Z" fill="url(#w3)"/>
<path d="M14 84C24 68 42 58 62 56C80 54 96 58 106 68" fill="none" stroke="#fff" stroke-width="2" opacity=".75" stroke-linecap="round"/>
<path d="M110 66C118 74 118 84 112 92C112 82 104 74 94 74C86 73 78 77 76 84" fill="none" stroke="#e8ffff" stroke-width="2.2" opacity=".9" stroke-linecap="round"/>
<path d="M30 76Q44 66 60 68M44 96Q62 88 78 96M20 106Q40 100 56 108" fill="none" stroke="#9fe8ff" stroke-width="1.4" opacity=".6" stroke-linecap="round"/>
<g fill="#fff"><circle cx="106" cy="62" r="2.4"/><circle cx="114" cy="58" r="1.6"/><circle cx="100" cy="56" r="1.8"/><circle cx="118" cy="68" r="1.4"/><circle cx="92" cy="64" r="1.4"/><circle cx="24" cy="60" r="1.6"/><circle cx="14" cy="70" r="1.2"/><circle cx="30" cy="54" r="1.2"/></g>
</g><g fill="none" stroke="#e8ffff" stroke-width="1" opacity=".8"><circle cx="20" cy="40" r="3"/><circle cx="30" cy="30" r="2"/><circle cx="14" cy="26" r="1.6"/><circle cx="108" cy="104" r="2.6"/></g>
${SKA_VIG}`);

/* ===== WARBAND / LEGION SET SKINS ===== */
const SKA_BG=(a,b,c)=>`<radialGradient id="bg" cx=".5" cy=".42" r=".8"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
const SKA_RUB='<radialGradient id="rub" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffd0d0"/><stop offset=".35" stop-color="#ff3a4a"/><stop offset="1" stop-color="#6a0614"/></radialGradient>';
const SKA_SPK='<g fill="#fff" opacity=".9"><path d="M104 22l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z"/><path d="M18 30l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z"/></g>';
/* Legionary: scutum with winged thunderbolt */
SKA_ART.legion=()=>SKA_W(SKA_P('gold','steel')+SKA_VD+SKA_BG('#c0442e','#4a1218','#10040a')+SKA_RUB+`
<linearGradient id="sc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a0e18"/><stop offset=".4" stop-color="#e03a3a"/><stop offset=".6" stop-color="#c0202a"/><stop offset="1" stop-color="#5a0a14"/></linearGradient>`,`
<rect width="128" height="128" fill="url(#bg)"/>
<g filter="url(#sh)"><path d="M30 12Q64 2 98 12Q104 64 98 112Q64 124 30 112Q24 64 30 12Z" fill="url(#sc)" stroke="url(#gold)" stroke-width="4"/>
<path d="M36 18Q64 10 92 18Q97 64 92 106Q64 116 36 106Q31 64 36 18Z" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="1.2"/>
<path d="M64 14V114" stroke="#5a0a14" stroke-width="1.2" opacity=".6"/></g>
<g fill="url(#goldH)" stroke="#6d430a" stroke-width=".8"><path d="M64 60C52 44 38 46 32 50C42 52 46 58 50 62C44 62 40 64 38 68C48 66 56 68 64 70Z"/><path d="M64 60C76 44 90 46 96 50C86 52 82 58 78 62C84 62 88 64 90 68C80 66 72 68 64 70Z"/></g>
<path d="M68 30L54 62H64L58 90L76 56H66Z" fill="url(#gold)" stroke="#6d430a" stroke-width="1.2" stroke-linejoin="round"/>
<circle cx="64" cy="64" r="9" fill="url(#steelH)" stroke="#1a2230" stroke-width="1.4" opacity="0"/>
<g fill="url(#gold)" stroke="#6d430a" stroke-width=".6"><circle cx="40" cy="22" r="2"/><circle cx="88" cy="22" r="2"/><circle cx="40" cy="104" r="2"/><circle cx="88" cy="104" r="2"/></g>
${SKA_VIG}`);
/* Centurion: transverse-crest helm */
SKA_ART.centurion=()=>SKA_W(SKA_P('gold','steel')+SKA_VD+SKA_BG('#c88a2e','#4a2a10','#100804')+`
<linearGradient id="cr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6a5a"/><stop offset=".5" stop-color="#c0202a"/><stop offset="1" stop-color="#5a0a14"/></linearGradient>`,`
<rect width="128" height="128" fill="url(#bg)"/>
<g filter="url(#sh)"><path d="M10 40Q64 -14 118 40L108 46Q64 8 20 46Z" fill="url(#cr)" stroke="#3a0610" stroke-width="1.4"/>
<path d="M26 34L28 46M40 24L42 38M54 18L55 32M64 16V30M74 18L73 32M88 24L86 38M102 34L100 46" stroke="#3a0610" stroke-width="1.2"/>
<path d="M34 58Q34 30 64 30Q94 30 94 58V84Q94 100 82 106L70 116H58L46 106Q34 100 34 84Z" fill="url(#steelH)" stroke="#1a2230" stroke-width="1.6"/>
<path d="M34 52Q64 40 94 52V60Q64 50 34 60Z" fill="url(#goldH)" stroke="#6d430a" stroke-width="1"/></g>
<path d="M42 66H58L56 82Q50 86 44 82ZM86 66H70L72 82Q78 86 84 82Z" fill="#0a0e18" stroke="#9fb0c4" stroke-width="1.2"/>
<path d="M60 62H68V100L64 108L60 100Z" fill="url(#steel)" stroke="#1a2230" stroke-width="1" opacity=".8"/>
<path d="M40 88Q44 100 54 104M88 88Q84 100 74 104" fill="none" stroke="#6d7a90" stroke-width="1.2"/>
<g fill="url(#gold)" stroke="#6d430a" stroke-width=".8"><circle cx="64" cy="124" r="0"/></g>
<g fill="url(#gold)" stroke="#6d430a" stroke-width=".8"><circle cx="40" cy="116" r="5"/><circle cx="64" cy="122" r="5.4"/><circle cx="88" cy="116" r="5"/></g><g fill="url(#steelH)"><circle cx="40" cy="116" r="2.4"/><circle cx="64" cy="122" r="2.6"/><circle cx="88" cy="116" r="2.4"/></g>
${SKA_VIG}`);
/* Senator: scroll, purple ribbon, laurel sprig */
SKA_ART.senator=()=>SKA_W(SKA_P('gold')+SKA_VD+SKA_BG('#8a4aa8','#2a1048','#08030f')+SKA_RUB+`
<linearGradient id="pp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d8c9a0"/><stop offset=".5" stop-color="#fffaf0"/><stop offset="1" stop-color="#cdbb8a"/></linearGradient>
<linearGradient id="rb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a1068"/><stop offset=".5" stop-color="#9a3aa8"/><stop offset="1" stop-color="#4a1068"/></linearGradient>`,`
<rect width="128" height="128" fill="url(#bg)"/>
<g filter="url(#sh)"><path d="M30 30L98 30L98 94L30 94Z" fill="url(#pp)" stroke="#9a8658" stroke-width="1.2"/>
<rect x="22" y="22" width="14" height="80" rx="7" fill="url(#pp)" stroke="#9a8658" stroke-width="1.2"/><rect x="92" y="22" width="14" height="80" rx="7" fill="url(#pp)" stroke="#9a8658" stroke-width="1.2"/>
<ellipse cx="29" cy="24" rx="7" ry="3" fill="#b8a46c"/><ellipse cx="99" cy="24" rx="7" ry="3" fill="#b8a46c"/><ellipse cx="29" cy="100" rx="7" ry="3" fill="#b8a46c"/><ellipse cx="99" cy="100" rx="7" ry="3" fill="#b8a46c"/></g>
<path d="M30 38H92M30 86H92" stroke="url(#gold)" stroke-width="2"/>
<g stroke="#5a4a2a" stroke-width="2" stroke-linecap="round" opacity=".75"><path d="M42 50H86M42 58H80M42 66H86M42 74H72"/></g>
<path d="M56 94L48 122L58 114L64 126L70 114L80 122L72 94Z" fill="url(#rb)" stroke="#2a0a3a" stroke-width="1"/>
<circle cx="64" cy="94" r="10" fill="url(#rub)" stroke="url(#gold)" stroke-width="3"/><path d="M60 90L64 98L68 90" stroke="#fff" stroke-width="1" fill="none" opacity=".7"/>
<g fill="url(#goldH)" stroke="#6d430a" stroke-width=".5"><path d="M10 100Q20 70 14 40Q28 56 24 80Q20 94 10 100Z"/><path d="M118 100Q108 70 114 40Q100 56 104 80Q108 94 118 100Z"/></g>
${SKA_VIG}`);
/* Vestal Flame: golden brazier with a living flame */
SKA_ART.vestal=()=>SKA_W(SKA_P('gold')+SKA_VD+SKA_BG('#c8602a','#3a1408','#0c0402')+`
<radialGradient id="fl" cx=".5" cy=".7" r=".6"><stop offset="0" stop-color="#fff8d0"/><stop offset=".35" stop-color="#ffc83a"/><stop offset=".7" stop-color="#ff6a1a"/><stop offset="1" stop-color="#c0200a"/></radialGradient>
<radialGradient id="gl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb040" stop-opacity=".8"/><stop offset="1" stop-color="#ff6a1a" stop-opacity="0"/></radialGradient>`,`
<rect width="128" height="128" fill="url(#bg)"/><circle cx="64" cy="58" r="50" fill="url(#gl)"/>
<g filter="url(#sh)"><path d="M52 124L56 96H72L76 124Z" fill="url(#goldH)" stroke="#6d430a" stroke-width="1.2"/>
<path d="M30 70H98Q96 92 76 98H52Q32 92 30 70Z" fill="url(#gold)" stroke="#6d430a" stroke-width="1.4"/><ellipse cx="64" cy="70" rx="34" ry="6" fill="#3a1408" stroke="url(#gold)" stroke-width="2"/></g>
<path d="M64 8C70 28 90 38 86 58C84 68 74 72 64 72C54 72 44 68 42 58C40 46 52 40 54 28C58 34 60 38 62 38C62 28 62 18 64 8Z" fill="url(#fl)"/>
<path d="M64 30C68 44 78 48 76 60C75 66 70 68 64 68C58 68 53 66 52 60C51 52 60 46 64 30Z" fill="#ffd860"/><path d="M64 46C66 54 70 56 69 62C68 66 66 67 64 67C62 67 60 66 59 62C58 56 63 54 64 46Z" fill="#fffbe0"/>
<g fill="#ffd860"><circle cx="38" cy="40" r="1.6"/><circle cx="92" cy="30" r="1.4"/><circle cx="30" cy="22" r="1.2"/><circle cx="100" cy="50" r="1.6"/></g>
${SKA_VIG}`);
/* ---- Frostlands set ---- */
SKA_ART.huskarl=()=>SKA_W(SKA_P('gold','steel')+SKA_VD+SKA_BG('#5aa0d8','#143258','#040a18')+`
<linearGradient id="hn" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a8068"/><stop offset=".5" stop-color="#f4ecd4"/><stop offset="1" stop-color="#9a9078"/></linearGradient>
<pattern id="mail" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#5a6a80"/><circle cx="2.5" cy="2.5" r="1.9" fill="none" stroke="#c8d4e4" stroke-width=".7"/></pattern>`,`
<rect width="128" height="128" fill="url(#bg)"/>
<g filter="url(#sh)"><path d="M34 62Q4 60 6 20Q26 30 40 46ZM94 62Q124 60 122 20Q102 30 88 46Z" fill="url(#hn)" stroke="#6a604a" stroke-width="1.4"/>
<path d="M36 80H92L98 112H30Z" fill="url(#mail)" stroke="#2a3446" stroke-width="1"/>
<path d="M36 70Q36 24 64 24Q92 24 92 70V82H36Z" fill="url(#steelH)" stroke="#1a2230" stroke-width="1.6"/></g>
<path d="M36 56H92V68H36Z" fill="url(#goldH)" stroke="#6d430a" stroke-width="1.2"/>
<path d="M62 26V56M46 34Q42 48 40 56M82 34Q86 48 88 56" stroke="#1a2230" stroke-width="1.4" fill="none" opacity=".7"/>
<path d="M42 68H86V84Q64 96 42 84Z" fill="#050a14"/><path d="M60 56H68V90L64 96L60 90Z" fill="url(#steel)" stroke="#1a2230" stroke-width="1"/>
<ellipse cx="52" cy="76" rx="6" ry="3" fill="#7fd0ff" opacity=".8"/><ellipse cx="76" cy="76" rx="6" ry="3" fill="#7fd0ff" opacity=".8"/><circle cx="52" cy="76" r="1.4" fill="#fff"/><circle cx="76" cy="76" r="1.4" fill="#fff"/>
<g fill="#7fd0ff" stroke="#fff" stroke-width=".5"><circle cx="46" cy="62" r="2"/><circle cx="82" cy="62" r="2"/></g>
${SKA_SPK}${SKA_VIG}`);
SKA_ART.hirdman=()=>SKA_W(SKA_P('gold','steel')+SKA_VD+SKA_BG('#6aa8e0','#173a68','#050c1a')+`
<linearGradient id="bn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e03a3a"/><stop offset="1" stop-color="#6a0e18"/></linearGradient>
<linearGradient id="wd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a220e"/><stop offset=".5" stop-color="#9a6a34"/><stop offset="1" stop-color="#3a220e"/></linearGradient>`,`
<rect width="128" height="128" fill="url(#bg)"/>
<g filter="url(#sh)"><rect x="30" y="8" width="5" height="120" rx="2" fill="url(#wd)" stroke="#1a0e04" stroke-width=".8"/>
<path d="M32 2L26 22H38Z" fill="url(#steelH)" stroke="#1a2230" stroke-width="1"/>
<path d="M35 24H108V78L100 70L92 80L84 70L76 80L68 70L60 80L52 70L44 80L35 72Z" fill="url(#bn)" stroke="#3a0610" stroke-width="1.4"/>
<path d="M35 24H108" stroke="url(#gold)" stroke-width="4"/></g>
<g fill="none" stroke="#f4ecd4" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><path d="M72 36L64 52L72 58L66 70M72 36L86 34L94 46L82 54L92 62"/></g>
<g fill="none" stroke="#fff" stroke-width="1" opacity=".6"><path d="M72 36L64 52"/></g>
<circle cx="88" cy="42" r="2" fill="#7fd0ff"/>
<path d="M64 116L100 100" stroke="url(#wd)" stroke-width="4" stroke-linecap="round" opacity="0"/>
<g fill="#fff" opacity=".9"><path d="M104 100l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z"/></g>${SKA_VIG}`);
SKA_ART.lawspeaker=()=>SKA_W(SKA_P('gold')+SKA_VD+SKA_BG('#4a6ac8','#16205a','#05071a')+`
<radialGradient id="rg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#bff0ff" stop-opacity=".9"/><stop offset="1" stop-color="#4ab4ff" stop-opacity="0"/></radialGradient>
<linearGradient id="wd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a220e"/><stop offset=".5" stop-color="#9a6a34"/><stop offset="1" stop-color="#3a220e"/></linearGradient>
<linearGradient id="pp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d8c9a0"/><stop offset=".5" stop-color="#fffaf0"/><stop offset="1" stop-color="#cdbb8a"/></linearGradient>`,`
<rect width="128" height="128" fill="url(#bg)"/><circle cx="64" cy="40" r="36" fill="url(#rg)"/>
<g filter="url(#sh)"><rect x="61" y="30" width="6" height="98" rx="3" fill="url(#wd)" stroke="#1a0e04" stroke-width=".8"/>
<circle cx="64" cy="34" r="20" fill="none" stroke="url(#gold)" stroke-width="5"/>
<path d="M30 96H98V114Q64 124 30 114Z" fill="url(#pp)" stroke="#9a8658" stroke-width="1.2"/><ellipse cx="30" cy="105" rx="5" ry="9" fill="#b8a46c"/><ellipse cx="98" cy="105" rx="5" ry="9" fill="#b8a46c"/></g>
<g fill="none" stroke="#7fe0ff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M64 20V48M64 26L74 20M64 36L74 30" opacity=".5" stroke-width="7" filter="url(#bl)"/><path d="M64 20V48M64 26L74 20M64 36L74 30"/></g>
<path d="M64 20V48M64 26L74 20M64 36L74 30" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>
<g stroke="#5a4a2a" stroke-width="2" stroke-linecap="round" opacity=".75"><path d="M40 103H58M70 103H88M44 109H84"/></g>
${SKA_SPK}${SKA_VIG}`);
SKA_ART.frostflame=()=>SKA_W(SKA_P('steel','dark')+SKA_VD+SKA_BG('#4a9ae0','#0e2a5a','#030814')+`
<radialGradient id="fl" cx=".5" cy=".7" r=".6"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#9ff0ff"/><stop offset=".7" stop-color="#2a9aff"/><stop offset="1" stop-color="#0a3aa0"/></radialGradient>
<radialGradient id="gl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#5ad0ff" stop-opacity=".8"/><stop offset="1" stop-color="#2a8aff" stop-opacity="0"/></radialGradient>
<linearGradient id="ic" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#a8e2ff"/><stop offset="1" stop-color="#3a86d0"/></linearGradient>`,`
<rect width="128" height="128" fill="url(#bg)"/><circle cx="64" cy="58" r="50" fill="url(#gl)"/>
<g filter="url(#sh)"><path d="M52 124L56 96H72L76 124Z" fill="url(#steelH)" stroke="#1a2230" stroke-width="1.2"/>
<path d="M30 70H98Q96 92 76 98H52Q32 92 30 70Z" fill="url(#steelH)" stroke="#1a2230" stroke-width="1.4"/><ellipse cx="64" cy="70" rx="34" ry="6" fill="#0a1a3a" stroke="#cfe6ff" stroke-width="2"/>
<path d="M24 74L16 52L34 66ZM104 74L112 52L94 66Z" fill="url(#ic)" stroke="#2a6aa8" stroke-width="1"/></g>
<path d="M64 8C70 28 90 38 86 58C84 68 74 72 64 72C54 72 44 68 42 58C40 46 52 40 54 28C58 34 60 38 62 38C62 28 62 18 64 8Z" fill="url(#fl)"/>
<path d="M64 30C68 44 78 48 76 60C75 66 70 68 64 68C58 68 53 66 52 60C51 52 60 46 64 30Z" fill="#c8f6ff"/><path d="M64 46C66 54 70 56 69 62C68 66 66 67 64 67C62 67 60 66 59 62C58 56 63 54 64 46Z" fill="#fff"/>
${SKA_SPK}${SKA_VIG}`);


const MAP={camel:()=>'camel',tide:()=>'tide',titan:()=>'titan',obsidian:()=>'obsidian',android:()=>'android',k_mainframe:()=>'mainframe',k_frostgiant:()=>'frostgiant',k_robot:()=>'robo',imperator:w=>w==='ice'?'konungr':'radiate',pharaoh:w=>w==='ice'?'frostking':'pharaoh',laurel:w=>w==='ice'?'runestone':'laurel',legion:w=>w==='ice'?'huskarl':w==='roman'?'legion':'',centurion:w=>w==='ice'?'hirdman':w==='roman'?'centurion':'',senator:w=>w==='ice'?'lawspeaker':w==='roman'?'senator':'',vestal:w=>w==='ice'?'frostflame':w==='roman'?'vestal':''};
const wd=()=>{try{return PRO.wd||'roman'}catch(e){return'roman'}},cache={};
const uri=(a,bare)=>{const id=a+'|'+wd()+(bare?'|b':'');return cache[id]||(cache[id]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(SKA_ART[a](wd(),bare)))};
Object.keys(MAP).forEach(k=>Object.defineProperty(PSKI,k,{get(){const a=MAP[k](wd());return a?uri(a):undefined},enumerable:true,configurable:true}));
window.SKA={uri,art:SKA_ART,set(){return wd()==='ice'?uri('warband'):''},icon(){return uri('camel',1)}};
})();
/* v133: world skins for Neon Grid, Shogun’s Realm, Frostlands, Buganda and Golden Sands (4 player + 2 Kiraxo each). Add more by editing the W data in this block: PSK, KS, KSC, SHOP and SKW. */
Object.assign(PSK,{"glitch":["👾","#19f2ff","GLITCH RUNNER"],"netrunner":["🕶️","#ff3df0","NETRUNNER"],"android":["🤖","#7dffd2","ANDROID SENTINEL"],"overclock":["🔋","#c8ff3a","OVERCLOCK"],"ronin":["🥷","#c0c8e8","RONIN"],"sakura":["🌸","#f4b6cc","SAKURA BLADE"],"kitsune":["🦊","#ff8a3d","KITSUNE"],"castle":["🏯","#c0281a","CASTLE GUARD"],"frostbite":["🥶","#8fdcff","FROSTBITE"],"wolf":["🐺","#9fb4d0","FROST WOLF"],"snowfall":["❄️","#e6f6ff","SNOWFALL"],"runic":["🪨","#9fe8ff","RUNE KEEPER"],"drummer":["🥁","#e8b04a","ROYAL DRUMMER"],"lionguard":["🦁","#f0cf5a","LION GUARD"],"barkcloth":["🌿","#6bbf5a","BARKCLOTH WARRIOR"],"canoe":["🛶","#4fb0d0","NILE PADDLER"],"camel":["🐪","#e8b04a","CARAVAN RIDER"],"oasis":["🌴","#4fd0a0","OASIS WARDEN"],"mirage":["🏜️","#ffc83a","MIRAGE KNIGHT"],"scorpion":["🦂","#ff9a3c","SCORPION GUARD"]});
const GEN={Easy:'GEN. NANAIA',Medium:'GEN. SHANITARI',Hard:'GEN. ELIJAHOS'};
const rnd=(a,b)=>Math.floor(Math.random()*(b-a+1))+a,rndS=(a,b)=>{let n,i=0;do{n=rnd(a,b)}while(b-a>=15&&i++<40&&/^(\d)\1+$/.test(''+n));return n},pick=a=>a[rnd(0,a.length-1)],NARROW=(a,b)=>b-a<=1,RNG=(a,b,sep='—')=>NARROW(a,b)?'🎯 Almost there!':`${a}${sep}${b}`,PAR=(a,b)=>NARROW(a,b)?'':` (${a}–${b})`;
const isPrime=n=>{if(n<2)return false;for(let i=2;i*i<=n;i++)if(n%i===0)return false;return true};
// ---- audio ----
const A={};['ding','buzz','fanfare','click','powerup','glitch','whoosh'].forEach(n=>A[n]=new Audio(`audio/${n}.wav`));
const M={};['theme','boss','pvp'].forEach(n=>{M[n]=new Audio(`audio/${n}.mp3`);M[n].loop=true});let curM=null;
var MG,SG,R;const applyVol=()=>{Object.values(M).forEach(m=>m.volume=R?1:S.music);Object.values(A).forEach(a=>a.volume=R?1:S.sfx);if(R){MG.gain.value=S.music;SG.gain.value=S.sfx}};
const sfx=n=>{if(S.mute||!A[n])return;try{A[n].currentTime=0;A[n].play().catch(()=>{})}catch(e){}};
/* 1.9.51: Memory Echo is played by ear, so the music stays off while a round is on the board */
const ecQuiet=()=>{try{return!!(X&&X.k==='echo'&&!X.done&&document.getElementById('s-mg').classList.contains('on'))}catch(e){return false}};
const musOk=()=>!S.mute&&!ecQuiet(),ecMus=()=>{try{if(!curM)return;if(ecQuiet())curM.pause();else if(!S.mute&&curM.paused&&!document.hidden)curM.play().catch(()=>{})}catch(e){}};
const play=n=>{const m=M[n]||null;if(curM&&curM!==m)curM.pause();curM=m;if(curM&&musOk())curM.play().catch(()=>{})};
applyVol();
// ---- navigation ----
let G=null,stack=['s-home'];
function show(id){try{window.ARIS&&ARIS.screen(id)}catch(e){}$$('.scr').forEach(s=>s.classList.toggle('on',s.id===id));setTimeout(()=>{try{ecMus()}catch(e){}},0);try{if(id==='s-events')evChoose();else if(id==='s-dstrike')dsRender();else if(id==='s-weekly')evHubRender();else if(id==='s-riddle')rdRender()}catch(e){}$('#pause').classList.toggle('on',id==='s-game'&&!!G&&G.paused&&!G.done)}
function go(id){stack.push(id);show(id)}
function home(){if(PRO.pv&&PRO.pv.done){pvEnd();return}stack=['s-home'];const fw=G&&G.wager&&!G.done?G.wager:0;if(fw)setTimeout(()=>toast('🎲 Wager of '+fw+' 💰 forfeited'),300);if(G)G.done=true;G=null;$('#app').classList.remove('bossm');play('theme');lbShow();show('s-home')}
function back(){const c=stack[stack.length-1];
 if(c==='s-daily'&&D&&D.used&&!D.fin&&!D.ch&&!confirm('Leave this run? It ends now and your current score is final. There are no restarts.'))return;
 if(c==='s-game'){if(G&&!G.done)openPause();else home();return}
 if(c==='s-end'){home();return}
 if(stack.length>1){stack.pop();show(stack[stack.length-1])}}
history.pushState(null,'');addEventListener('popstate',()=>{if(stack.length>1){history.pushState(null,'');back()}});
$$('.bk').forEach(b=>b.onclick=back);$$('[data-go]').forEach(b=>b.onclick=()=>{sfx('click');go(b.dataset.go)});
const openPause=()=>{if(!G||G.done||G.paused)return;G.paused=true;$('#pause').classList.add('on')};
const resume=()=>{if(G)G.paused=false;$('#pause').classList.remove('on');if(G){render0();clockUI()}};
$('#pauseBtn').onclick=openPause;$('#resume').onclick=resume;$('#quit').onclick=home;

$('#pSet').onclick=()=>{$('#pause').classList.remove('on');go('s-set')};
const popup=(img,ms=1300)=>{const el=$('#popimg'),wk=(document.documentElement.className.match(/wd-(cyber|samurai|ice|buganda|gold|astral|atlantis|jungle)/)||[])[1],base=`img/${img}.webp`;el.onerror=()=>{el.onerror=null;el.src=base};el.src=wk?`img/${img}_${wk}.webp`:base;$('#pop').classList.add('on');setTimeout(()=>$('#pop').classList.remove('on'),ms)};
// timers that respect pause and a quit game
function later(fn,ms){const g=G;setTimeout(function w(){if(G!==g||!g||g.done&&!g.finishing)return;if(g.paused)return setTimeout(w,200);fn()},ms)}
// ---- settings ----
function setUI(){try{$('#tKx').textContent='BOSS ENDINGS: '+(S.kxe===false?'OFF':'ON')}catch(e){}$('#vm').value=S.music;$('#vs').value=S.sfx;$('#vmv').textContent=Math.round(S.music*100)+'%';$('#vsv').textContent=Math.round(S.sfx*100)+'%';$('#vm').style.setProperty('--p',S.music*100+'%');$('#vs').style.setProperty('--p',S.sfx*100+'%');$('#tMute').innerHTML=(S.mute?'SOUND: OFF':'SOUND: ON');$('#tTimer').textContent='ROUND TIMER: '+(S.timer?'ON':'OFF');$('#tVib').textContent='HAPTICS: '+(S.vib===false?'OFF':'ON');$('#tCb').textContent='COLOURBLIND SYMBOLS: '+(S.cb?'ON':'OFF');$('#tWx').textContent='WEATHER: '+(S.wx===false?'OFF':'ON');try{$('#tAris').textContent=ARIS.label()}catch(e){}}
$('#vm').oninput=e=>{S.music=+e.target.value;applyVol();save();setUI()};$('#vs').oninput=e=>{S.sfx=+e.target.value;applyVol();save();setUI();sfx('ding')};
$('#tMute').onclick=()=>{S.mute=!S.mute;save();setUI();S.mute?curM&&curM.pause():curM&&musOk()&&curM.play().catch(()=>{})};
$('#tTimer').onclick=()=>{S.timer=!S.timer;rwPrev();save();setUI();if(G){timerReset();render()}};
$('#clrLb').onclick=()=>{LS.set('ms_lb',[]);lbShow()};setUI();
const HELP=`<header class="bm-hero"><div class="bm-kicker">Know the rules</div><h1>How to Play</h1><div class="bm-sub">Everything a legion needs to conquer the arena.</div><div class="bm-laurel">✦ &nbsp; SPQR &nbsp; ✦</div></header><h2>THE IMPERIUM</h2><p>Reach the target score before your rival to unlock the <b>BOSS PHASE</b>.</p>
<h2>THE ROUND</h2><p>Guess the secret number. <b>Higher/Lower</b> shows direction; <b>blazing → freezing</b> shows how close you are. Fewer attempts = more points; first-try hits are CRITICAL (×2). Chain wins for a COMBO; 5 in a row is UNSTOPPABLE.</p>
<h2>POWERS (3 charges each · max 2 per round)</h2><p>You can use at most <b>2 powers per round</b>. Pressed one by mistake? Tap the same power (lit up) again before your next guess and the charge comes back. <b>SCAN</b> reveals the upper/lower half. <b>FOCUS</b> shows exact distance on your next guess. <b>RISK</b> pays 3× but costs 2 attempts (-3 if you lose the round). <b>SHIELD</b> protects your combo. <b>STEAL</b> takes 5 points on a near-miss (within 2). <b>JAM</b> (2-player) hides your rival's temperature hint next turn.</p>
<h2>INTEL</h2><p><b>The Omen</b> is free once a match. <b>Battle Sense, Battle Range, Secret Trait</b> and <b>Last Mark</b> each use one Scroll, which you buy in the Armory or win as rewards. Each secret can be used once per match, even if you own many. There are no Secrets on Easy, Daily Strike or the Colosseum.</p>
<h2>DESPERATION</h2><p>When you trail by 15 or more, gamble once per match: win the round for +25, lose it for -10. Only in Clash of Legions (2 players): the computer and Kiraxo never get or give a Desperation button.</p>
<h2>TIMER</h2><p>You have limited time per guess; if it runs out the round is forfeited (a SHIELD still absorbs it). Turn it off in Settings.</p>
<h2>SPECIAL BATTLES</h2><p>Golden Spoils ×2 · Gladius Trial (1 attempt) · Killing Ground (tight range) · Imperator's Wrath (sharper Kiraxo; Overdrive in 2-player) · Bullseye (within 2 counts) · Shield.</p>
<h2>CONQUEST MAP</h2><p>You get <b>5 battles a day</b> on the map (they refill at midnight); after that, one extra battle costs 2 💎 gems. <b>Win the battle, or at least one round of it, and the battle is given back</b>; only a fight where you win no round at all uses it up. Fight through Gaul, Egypt, Carthage, Britannia, Germania, Parthia, Dacia and finally Rome. Every battle has its own rules; the last battle of each region is a <b>Boss fight</b>: win the scoreboard, then beat the general in a Boss Duel, with a signature trick all of his own. Earn ⭐ for a win, for the battle’s own star goal (a “win N rounds in a row” goal also counts if you win the whole match with no failed round in fewer than N rounds; shown on the briefing and above the board while you play — each one is set to fit that battle’s score target), and for a win with no powers. Stars (and the general) unlock the next region, and the gates are tight: each region needs roughly four out of every five ⭐ you could have earned before it, so winning alone is not enough. Go back and earn the star goals.</p>\n<h2>TUG OF WAR</h2><p>Play the computer, a friend on one device, or a friend online. You both chase the same secret and take turns. Against the computer the range is 1 to 25 on Easy, 1 to 50 on Medium and 1 to 100 on Hard; two players on one device use 1 to 100, and online matches use 1 to 50. The closer you land (compared with what is still possible), the harder you pull the rope; a freezing guess makes you slip. Crack the number or leave only one number left to pull extra and start a new secret. Each player has one 💥 SURGE to double a pull. Against the computer you earn coins and XP for every match you play, up to 5 rewarded matches a day (Hard pays most, and your first Hard win pays 2 💎); two-player and online games pay nothing. <b>Online:</b> make a Tug of War room in Clash Online and pull against a friend anywhere. The host keeps the secret, you take turns, and the first to win 2 ropes wins the match. The flag over your line wins. The rope is heavier near your own edge, so comebacks are possible.</p>\n<h2>MINI GAMES</h2><p>Nine ranks open one each: <b>Lightning Round</b>, <b>Codebreaker</b>, <b>Sniper Range</b>, <b>Oracle’s Sequence</b>, <b>Number Duel</b>, <b>Echo Scroll</b>, <b>Arena Gauntlet</b>, <b>Fate’s Cards</b>, <b>Treasure Hunt</b>. Every game keeps its own best score, plays and mastery level; mastery level-ups pay bonus coins.</p>\n<h2>BOSS DUEL</h2><p>Reach the target and the boss challenges you to a <b>duel in his arena</b>. Each exchange you both guess the secret: <b>the closer guess attacks</b>, and closer guesses hit harder. An <b>exact hit is a CRITICAL</b>, and a new secret rolls in a smaller range. You see his guess and he sees yours, so out-think him. At <b>66%</b> HP he becomes <b>ENRAGED</b> and uses his world's signature attack; at <b>33%</b> it's his <b>LAST STAND</b>: he guesses sharper, but your criticals hit 30% harder. Win exchanges to fill the <b>Strike meter</b>, then unleash a <b>FINISHER</b> (stop the blade in the gold zone). Your powers become moves: SCAN, FOCUS, GUARD (halves a hit), FURY (×2), LEECH (heal), JAM. Scutum gear adds HP, Gladius adds damage. Knock his HP to zero to win; in 2-player duels you take turns and whoever deals more damage wins.</p>
<h2>GEAR &amp; THE FORGE</h2><p>In the Armory, forge your <b>Galea</b> (extra SCAN/FOCUS), <b>Scutum</b> (extra SHIELDS, more Boss attempts) and <b>Gladius</b> (bonus points, wider weak point) up to level 10; levels 6 to 10 are the big late-game coin sinks. Relics are one-time buys: <b>Spy Glass</b> (free odd/even omen in your first 3 rounds), <b>Second Wind</b> (one extra attempt per match), <b>Battle Standard</b> (combo bonuses). Gear works against Kiraxo and on the Conquest Map.</p>
<h2>TODAY'S MARKET</h2><p>Five fresh discounted bundles every day, the same for everyone, plus one gear slot on sale. Each offer can be bought once per day.</p>
<h2>WAGERS &amp; GENERALS</h2><p>Before a VS match, stake coins: win to be paid ×1.5 / ×2 / ×2.5 (by difficulty), a draw refunds you, a loss or quitting forfeits it. Bigger stakes unlock with rank: 250 at Centurion, 500 at Legatus, ALL-IN at Consul. <b>Side-bets</b> add a bonus multiplier (No Powers +0.5, Swift +0.5, Flawless +1) and only lose the bonus if you miss them. <b>Insurance</b> costs 10% of the stake and returns half of it if you lose. The arena keeps a 5% rake on your winnings. Each general has a doctrine and a signature trick — Mariamne, Imrandros, Asantius and Christinea.</p>
<h2>RANK TRIALS</h2><p>XP is not enough to rise. From <b>Hastatus</b> up, every rank also needs a <b>trial</b>: win Conquest battles, defeat a region’s general, earn Conquest ⭐, play or master mini games, win matches in another world, clear world-map battles, defeat route generals, conquer world maps, finish a Daily Strike, or reach a floor in the ★ Endless Tower. The next trial is shown on your profile card.</p>
<h2>LEGACY GOALS</h2><p>In <b>Quests</b>, the Legacy Goals are endless ladders: rounds won, first-try hits, boss wins, Tower floors, streaks and more. Claim a goal and the next, bigger one appears, so there is always something to chase. Tap CLAIM ALL if several are ready.</p>\n<h2>★ ENDLESS TOWER</h2><p>One <b>permanent climb</b> in Mini Games. It is saved, so you carry on from the floor you stopped on, every day, with whatever relics are still lit. Floors get harder and your spare attempts shrink: forgiving at the start, exactly enough for a perfect search from floor 41, then tighter. Fall twice in a row on the same floor and 💗 <b>Mercy</b> gives you +1, then +2 attempts there. Every <b>5th floor</b> you pick 1 of 3 relics (you can carry <b>3</b>: once full, swap one out or amplify one you own); every <b>10th floor</b> is a 👹 Guardian (−1 attempt, bonus 💰), every <b>50th</b> a 🗿 Titan, and every <b>100th</b> a named 👑 boss (a Titan with a name). The backdrop changes every <b>25 floors</b>: 🧱 stone, ☁️ clouds, 🌌 stars, 🏆 gold. Some floors carry a twist (🎯 TIGHT, 🧊 FROZEN, 🍀 BLESSED). A failed floor drops you <b>1 floor back</b> and burns a <b>🔥 torch</b> (5 max, one relights every 45 minutes, or 3 💎 refills all): climb a little every day. Leaving mid-floor after guessing also burns one. Relics last <b>60 minutes</b> and boost packs (SCAN, FOCUS, 💗 Heart) <b>30 minutes</b>, so use them or lose them. Leave the tower for <b>3+ minutes</b> and you return with <b>half</b> your relics and boosts (and half the time left on the rest), unless you hold the ⚓ <b>Anchor</b>. Coins, relics and quest credit come only the <b>first time</b> you clear a floor. Gems come at floors 10, 20, 30… (bigger at 50 and 100). You are ranked by the <b>highest floor you reach</b>, with your 🔥 day streak beside it.</p>
<h2>ARIS’S GIFT &amp; MISSION 🎁</h2><p>When a 🎁 floats beside Aris on the home screen, tap her for a free gift: coins most times, sometimes an item, a skin or a boost. A new one is ready every 2 hours. Beside her, a glowing 💡 bulb holds <b>one small mission a day</b>: tap it to read the task, and watch its ring fill as you go. Finish it for a coin or gem bonus and keep your daily habit going. (If you switch Aris off, the gift and the mission get their own buttons on the home screen.)</p><h2>GEMS 💎 &amp; BACKUP</h2><p>Gems are a rare currency. You can buy a few a day with coins in the Gem Vault (350 💰 each), and every <b>First-try hit</b> on the secret number earns one in any mode except Easy. You also earn them from Daily Strike streaks, ranking up, mini game mastery, three-starring a Conquest region, boss wins, achievements, quest sweeps and your first Colosseum run each day. Spend them in the <b>Gem Vault</b> (Armory) on streak freezes, boosts and gem-only skins, to <b>Continue</b> a mini game after you run out of lives, or on extra Conquest battles once your 5 free ones for the day are used. In Settings, <b>Backup</b> saves your progress as a file or code so you can restore it on a new phone or browser.</p><h2>REBELLIONS</h2><p>Territories you have conquered can rise in rebellion while you are away. Each day up to 3 have <b>Rebels Rising</b>: on the Conquest Map, tap <b>Crush</b> and win one quick battle (free, no retries) to collect your reward. Crush every rebellion for a 🔥 streak bonus. If the rebels win, you only lose the reward; your stars stay.</p><h2>RIDDLE SCROLL</h2><p>One logic puzzle a day in <b>Arena Trials</b>, the same clues for every player. Every clue is true and only one number fits them all. You get 3 answers; a wrong one tells you how many clues it satisfies. Solve it for coins and XP, and keep a 🔥 streak.</p><h2>RANKS, TRIALS &amp; PRESTIGE</h2><p>There are 13 ranks; Imperator needs 135,000 XP, and early ranks come quickly. To earn <b>Proconsul, Consul and Imperator</b> you need the XP <i>and</i> a trial: three-star a whole Conquest region and defeat 3 world-map route generals, reach mastery 3 on three mini games and conquer a world map, then three-star two regions, reach mastery 5 on one game and conquer two world maps. Past Imperator, every extra stretch of XP earns <b>Prestige</b> (Imperator I, II, III…) with a reward to claim. Rank follows your XP: if your XP is below a rank, you hold the rank your XP has earned, and the mini games above it stay locked until you get there.</p><h2>WORLD MAP</h2><p>Your world’s <b>route map</b> is the heart of the game. Choose your road through the fog. Each day some battles carry a <b>twist</b> (💰 Bounty, ⛈️ Storm, 🐺 Ambush, ☠️ Curse), the same for every player. A strong clear can drop a 🎁 <b>treasure chest</b> or open a 🧭 <b>secret path</b> to a battle further along (3 surprises a day at most). Every battle costs one of your <b>6 energy bars</b> (❤️), but <b>win the battle, or at least one round of it, and the bar is given back</b> (a fight where you win no round at all keeps it spent); all six refill 2 hours after the first one was spent, or pay 3 💎 to refill at once. Every battle (except the Supreme General) shows a <b>🔎 number omen</b> chip, a true clue about its secrets: <b>ODD</b>, <b>EVEN</b>, <b>PRIME</b>, a multiple of 3 or 5, a perfect square, or the top or lower half of the range. Three stars on a node can reveal a hidden vault. The 🚪 <b>Gate</b> needs ⭐ stars on the map, so replay battles for the star goals. Each world has several <b>regions</b>, with a new one added every month: conquer a region to open the next. Every region has a <b>road style</b> (⚡ Sprint, 🏰 Siege, 🧮 Prime, 🛡️ Iron, 🎰 Jackpot) that changes how its battles play and pays better coins. Earn ⭐ in a region for 🥉 bronze (77%), 🥈 silver (90%) and 🥇 gold (97%) medals: in a 39-⭐ region that is 30, 35 and 38 stars, each paying a one-time reward. Some regions also have a <b>battle format</b> whose rules change as the match goes on (📈 Rising Tide, 🧱 Closing Walls, 🥁 Rhythm, 🌊 Surge), so read the briefing before you fight.</p><h2>WORLD GAME &amp; WORLD QUESTS</h2><p>Every world has its own mini game in <b>Mini Games</b> (Forum Trader, Cowrie Count, Binary Breach, Haiku Blade, Rune Stones, Caravan Ledger), open from the start in whichever world you wear. Each day and week also brings one quest for your current world, paying extra coins, XP and gear.</p><h2>WORLDS &amp; PASSPORT</h2><p>A world changes the look, the words and the mini game, never the rules. <b>Roman is free.</b> Every other world needs a <b>rank</b> (previews too) and some 💎 gems, bought in the 🌍 <b>Worlds</b> tab of the Armory. The cheaper worlds open at lower ranks.</p><p>Not sure about a world? Tap <b>👁 TRY</b> for a free <b>one-match preview</b>. Rewards are off in a preview, and you only get <b>3 previews in total</b>, so choose them wisely.</p><p>Your 🛂 <b>Passport</b> (on the home screen) has one stamp for every world. You earn a stamp by doing <b>both</b> in that world: <b>conquer a region</b> (defeat the Supreme General of any region on its map) <b>and earn 400 mastery points</b> (about mastery level 2) in that world’s own mini game (Market Change, Binary Breach, Haiku Blade and so on, played while you wear the world). You must own the world first. Half-filled stamps (dashed gold ring) have only one of the two. <b>Worlds unlock in steps</b> (Roman counts as your first stamp): <b>Frostlands</b> needs 1 stamp, <b>Buganda</b> 2, <b>Neon Grid</b> and <b>Golden Sands</b> 3, <b>Shogun’s Realm</b> 4, <b>Jungle Quest</b> 5, <b>Astral</b> 6 and <b>Atlantis</b> 7. So the road to the deep worlds runs through the others: you will have conquered a region in almost every world before you reach the last one. A 👁 TRY preview never needs stamps. <b>Elementa</b> is free: earn 50 ⭐ across your world maps. The top ranks, <b>Consul</b> and <b>Imperator</b>, need <b>every stamp</b>. Fill the whole Passport for 25 💎 and the <b>World Walker</b> title. Every world has a <b>collection of fact cards</b>: each win unlocks the next one (Elementa’s are real ⚛️ element cards), a general beaten for the first time on the world map unlocks a bonus card, and finishing a collection pays 3 💎. Find yours on your profile card.</p><h2>BATTLE FRIENDS</h2><p>Tap 🤝 <b>Battle Friends</b> on the home screen. <b>Live Duel</b> opens Clash Online: make a room, share the code or link and play from any network. Pick <b>Duel of Legions</b>, <b>Race for the War Code</b>, <b>Sealed Scrolls</b> or <b>🪢 Tug of War</b>. To join, paste an invite link or the 5-letter room code into <b>Join a friend</b>. Winning a live match unlocks the Rival Slain achievement.</p><h2>COINS &amp; GEMS</h2><p><b>Coins</b> buy gear, scrolls, skins, kits and Aris wardrobe outfits. <b>Gems</b> buy the big things: worlds, the Scholar’s and Warlord’s chests and special skins. Aris wardrobe outfits are cheap and cost coins. Earn gems from first-try hits, Daily Strike streaks, ranking up, achievements, quest sweeps and more. Your gem count is on the home screen.</p>
<button class="bm-cta" onclick="this.closest('.pop').classList.remove('on')" style="margin-top:12px">CLOSE</button>`;
$('#helpBody').innerHTML=HELP;const showHelp=()=>$('#help').classList.add('on');$('#how').onclick=showHelp;$('#pHow').onclick=showHelp;
// ---- engine ----
const MAXPOW=2;
const newRF=()=>({focus:0,risk:0,steal:0,shield:0,scanned:0,riskUsed:0,intelUsed:[],info:[],pu:0,us:[]});
const human=()=>!(G.mode==='AI'&&G.cur===1);
const canAct=()=>G&&!G.done&&!G.busy&&!G.paused&&!G.waiting&&human();
const nm=i=>G.names[i];
function newGame(o){const D=o.D||DIFF[o.d],Mt=o.M||MATCH[o.m];
 G={cf:o.cf||null,trick:o.cf?o.cf.tr:'',mode:o.mode,d:o.d,m:o.m,D,M:Mt,names:[...o.names],pers:o.pers,score:[0,0],combo:[0,0],wins:[0,0],round:1,cur:0,
  pow:[0,1].map(()=>({SCAN:3,FOCUS:3,RISK:3,SHIELD:3,STEAL:3,JAM:3})),intelUses:[{},{}],desp:[{used:0,active:0},{used:0,active:0}],jamFor:[0,0],
  st:[{ok:0,best:0,crit:0},{ok:0,best:0,crit:0}],pg:[],boss:false,done:false,busy:false,paused:false,waiting:false,dmg:[0,0],broken:0,tLeft:0};
 if(G.cf&&G.cf.head)G.score[1]=G.cf.head;G.gen=(!o.cf&&o.mode==='AI'&&o.gen)||'';G.opp=o.names[1];G.wager=0;if(o.w&&o.mode==='AI'&&!o.cf){G.wager=Math.min(o.w,PRO.gold);PRO.gold-=G.wager;wagerOpen(o,D,Mt);LS.set('ms_pro',PRO)}useInv();play(o.mode==='PVP'?'pvp':'theme');$('#pause').classList.remove('on');startTurn(true);
 if(PRO.ps&&PSK[PRO.ps])setTimeout(()=>{if(G&&!G.done)skSplash(PSKI[PRO.ps]||PSK[PRO.ps][0],PSK[PRO.ps][1],PSK[PRO.ps][2],'ENTERS THE ARENA')},500);
 {const _k=eKS();if(_k&&KSC[_k]&&o.mode==='AI'&&(!o.cf||o.cf.fin))setTimeout(()=>{if(G&&!G.done)skSplash(KSE(_k),KSC[_k],_k==='atlantis'&&!PRO.ks?'THE KRAKEN':'KIRAXO','AWAITS YOU')},2600)}}
function bg(){$('#app').classList.toggle('bossm',!!G.boss);const wa=(document.documentElement.className.match(/wd-(cyber|samurai|ice|buganda|gold|astral|atlantis|elementa|jungle)/)||[])[1];$('#s-game').style.setProperty('--bg',wa==='elementa'?'var(--ebg)':`url(img/${wa?wa+(G.boss?'_boss':'_menu'):G.boss?'boss_bg':G.mode==='PVP'?'pvp_bg':'game_bg'}.webp)`)}
function startTurn(first){const D=G.D;G.busy=false;G.rf=newRF();G.att=0;G.guesses=0;G.hist=[];G.jam=G.jamFor[G.cur];G.jamFor[G.cur]=0;if(tkh('sand')&&G.cur===0&&G.round%3===0)G.jam=1;
 if(G.gen==='Prime'&&G.cur===0&&G.round===4&&!G.proscr&&G.mode==='AI'&&!G.boss){G.proscr=1;G.jam=1;setTimeout(()=>toast(`👑 <b>IMPERIAL EDICT</b><br><small>${GENS.Prime.n} jams your hints this round!</small>`),400)}
 if(G.boss){G.special='BOSS';const v=G.vit[G.cur];G.maxAtt=G.mode==='PVP'?Math.max(2,v-G.broken):v}
 else{G.special=null;G.lo=D.lo;G.hi=D.hi;G.maxAtt=Math.max(2,D.att+(G.bonusA||0)-(G.mut==='lean'?1:0));
  if(!first&&Math.random()<(G.mut==='jack'?.45:.22)){const keys=Object.keys(SPECIAL);let r=Math.random()*keys.reduce((s,k)=>s+SPECIAL[k][1],0);G.special=keys.find(k=>(r-=SPECIAL[k][1])<0)||keys[0];
   if(G.special==='ONE_SHOT')G.maxAtt=1;
   if(G.special==='KIRAXO_RAGE'&&G.mode==='PVP')G.maxAtt=Math.max(2,G.maxAtt-1);
   if(G.special==='HOT_ZONE'){const span=Math.max(4,Math.floor((D.hi-D.lo)/3)),c=rnd(D.lo,D.hi);let lo=Math.max(D.lo,c-(span>>1)),hi=Math.min(D.hi,lo+span);lo=Math.max(D.lo,hi-span);G.lo=lo;G.hi=hi}
   if(G.mode==='AI')popup(SPECIAL[G.special][2])}
  try{if(G.cf&&G.cf.fmt&&window.__fmt)window.__fmt.turn(first)}catch(e){}
  G.secret=pickS();G.kLo=G.lo;G.kHi=G.hi}
 if(G.special==='SHIELD')G.rf.shield=1;
 if(G.spyLeft>0&&G.mode==='AI'&&G.cur===0&&!G.boss){G.spyLeft--;G.rf.info.push('🔭 SPY GLASS: the secret is '+(G.secret%2?'ODD':'EVEN')+'.')}
 if(G.omOn&&G.mode==='AI'&&G.cur===0&&!G.boss&&G.cf&&OM[G.cf.om])G.rf.info.push(OM[G.cf.om][0]+' <b>OMEN</b>: the secret is '+OM[G.cf.om][2]+'.');
 bg();$('#s-game').style.setProperty('--heat','#e6a633');timerReset();
 if(G.mode==='PVP'&&!first){G.waiting=true;$('#passname').textContent=nm(G.cur);$('#passsp').textContent=G.special&&G.special!=='BOSS'?(G.special==='KIRAXO_RAGE'?'OVERDRIVE':SPECIAL[G.special][0]):'';$('#pass').classList.add('on')}
 render(G.mode==='AI'&&G.cur===1?'':`${nm(G.cur)}, strike! ${NARROW(G.kLo,G.kHi)?'🎯 Almost there!':turnCue()}${G.mut==='primes'&&!G.boss?' It is PRIME.':''}`);
 if(G.mode==='AI'&&G.cur===1)later(aiPlay,700)}
$('#ready').onclick=()=>{G.waiting=false;$('#pass').classList.remove('on');timerReset();render()};
/* 2.0.6: the range and the omen already show on screen, so the turn prompt rotates a short cue instead of repeating them */
const TCUE=['Your move.','Read the hint, then strike.','Narrow it down.','Trust your clues.','Make it count.','Closer and closer…'];let tcN=0;
const turnCue=()=>TCUE[(tcN++)%TCUE.length];
function nextTurn(){G.cur=1-G.cur;if(G.cur===0)G.round++;
 if(!G.boss&&G.m==='Endless'&&G.round>G.M.rounds)return finish(G.score[0]===G.score[1]?-1:G.score[0]>G.score[1]?0:1);
 startTurn(false)}
function afterTurn(){if(G.done)return;const t=G.M.t,w=G.cur;
 if(!G.boss){
  if(G.m==='Sudden'&&(G.wins[0]>=G.M.wins||G.wins[1]>=G.M.wins))return finish(G.wins[0]>G.wins[1]?0:1);
  if(t<9999){
   if(G.mode==='AI'){if(G.score[1]>=t)return finish(1);if(G.score[0]>=t){if(G.cf&&!G.cf.boss)return finish(0);G.brd=G.round;return enterBoss(0)}}
   else if(G.score[0]>=t||G.score[1]>=t)return enterBoss(G.score[w]>=t?w:1-w)}}
 nextTurn()}
// scoring
function award(who,tries,risky){let pts=Math.round((PTS[tries]||3)*G.D.mult)*(risky?3:1),crit=tries===1;if(crit)pts*=2;
 const c=++G.combo[who];G.st[who].best=Math.max(G.st[who].best,c);G.st[who].ok++;if(crit)G.st[who].crit++;if(who===0)G.st[0].mt=Math.min(G.st[0].mt||99,tries);
 if(c>=2)pts+=4*(c-1);if(c===5)pts+=15;if(G.special==='DOUBLE')pts*=2;if(G.mut==='rush')pts=Math.round(pts*1.25);if(G.mut==='lean')pts=Math.round(pts*1.5);if(Math.random()<.05)pts+=10;
 if(who===0&&G.mode==='AI'){pts+=GPT[gl('b')];if(PRO.rel.std){if(c===3)pts+=8;if(c===5)pts+=15}}
 G.score[who]+=pts;G.wins[who]++;fxWin(who,pts,c,crit);if(who===0&&G.mode==='AI'){qEv('round');if(tries===1)qEv('first');if(crit)qEv('crit');qMax('combo',c);try{window.__am&&__am.ev({k:'hit',t:tries,d:G.d,c},1)}catch(e){}}return{pts,crit,c}}
function temp(g){const span=Math.max(1,G.hi-G.lo),c=1-Math.abs(g-G.secret)/span;
 const t=c>.85?'blazing':c>.6?'hot':c>.35?'warm':c>.15?'cold':'freezing';
 const L={blazing:'blazing hot!',hot:'hot',warm:'warm',cold:'cold',freezing:'freezing'};
 return[t,G.D.hint==='weak'?(c>.35?'warmer…':'colder…'):L[t],c]}
// ---- timer ----
const limit=()=>Math.round(G.M.time*(G.mut==='rush'?.6:1))+(G.bonusT||0);
function timerReset(){G.tLeft=S.timer?limit():0}
setInterval(()=>{if(!G||G.done||G.busy||G.paused||G.waiting||!human()||!S.timer||!$('#s-game').classList.contains('on'))return;
 G.tLeft-=.25;clockUI();if(G.tLeft<=5&&G.tLeft>0&&G.tLeft%1===0)tone(880,.06,'square',.08);if(G.tLeft<=0)failTurn(true)},250);
function clockUI(){const c=$('#clock');c.textContent=S.timer&&G?Math.max(0,Math.ceil(G.tLeft))+'s':'';c.classList.toggle('low',S.timer&&G&&G.tLeft<=5)}
// ---- player actions ----
function strike(){if(!canAct())return;const el=$('#num'),g=parseInt(el.value,10),w=G.cur,rf=G.rf;
 if(isNaN(g)||g<G.lo||g>G.hi){$('#msg').textContent=`Enter a number from ${G.lo} to ${G.hi}.`;sfx('buzz');return}
 const risky=!!rf.risk;if(risky&&G.att+2>G.maxAtt){$('#msg').textContent='Not enough attempts left for RISK.';sfx('buzz');return}
 el.value='';sfx('click');rf.us=[];G.att+=risky?2:1;G.guesses++;if(w===0)G.pg.push(g);if(risky){rf.riskUsed=1;rf.risk=0}
 const exact=g===G.secret,bull=!exact&&G.special==='BULLSEYE'&&Math.abs(g-G.secret)<=2;let[tier,text,c]=temp(g);tier=bossGlitch(tier,g===G.secret);if(w===0&&G.mode==='AI'&&window.ARIS)ARIS.guess(G.jam?'':tier,exact,G.guesses===1);if(w===0&&G.mode==='AI'&&tier==='blazing'&&!exact&&!G.jam)qEv('blaze');if(w===0&&G.mode==='AI'&&(exact||tier==='blazing'))G.st[0].blz=(G.st[0].blz||0)+(exact&&G.guesses===1?2:1);
 if(rf.focus){rf.focus=0;text=`EXACT FOCUS: ${Math.round(c*100)}% close — ${tier.toUpperCase()}!`}
 let stole=0;if(!exact&&rf.steal&&Math.abs(g-G.secret)<=2){stole=Math.min(5,G.score[1-w]);G.score[w]+=stole;G.score[1-w]-=stole;rf.steal=0}
 G.hist.push({g,t:G.jam?null:tier,d:g<G.secret?'↑':g>G.secret?'↓':'✓'});shotFx(g,G.jam?null:tier,exact);if(G._gl){G.hist[G.hist.length-1].gl=1;G._gl=0}let broke=false;
 if(G.boss&&!exact&&!bull&&CHIP[tier]){G.armor-=CHIP[tier];G.dmg[w]+=CHIP[tier];broke=G.armor<=0;if(broke&&w===0&&window.ARIS)ARIS.shield();if(!broke)hitFx(CHIP[tier])}
 if(exact||bull||broke){let r={pts:0,c:0},dm='';
  if(exact||bull){r=award(w,G.guesses,risky);if(exact&&G.guesses===1&&G.d!=='Easy')gems(1,'🎯 First-try hit');if(bull){G.score[w]+=12;r.pts+=12}
   if(G.desp[w].active){G.desp[w].active=0;G.score[w]+=25;r.pts+=25;dm=' · DESPERATION +25';if(w===0)unlock('comeback')}}
  sfx('ding');if(G.boss){if(exact||bull)G.dmg[w]+=100;return layerHit(w)}
  return turnDone(`${bull?'BULLSEYE! ':'Correct! '}+${r.pts} pts${risky?' · RISKY ×3':''}${r.crit?' · CRITICAL!':''}${r.c>=2?` · COMBO ×${r.c}`:''}${r.c===5?' · UNSTOPPABLE!':''}${stole?` · STOLE ${stole}`:''}${dm}`)}
 if(G.att>=G.maxAtt&&G.wind&&w===0&&G.mode==='AI'&&!G.boss){G.wind=0;G.maxAtt++;toast('💨 <b>SECOND WIND</b><br><small>One more attempt!</small>')}
 if(G.att>=G.maxAtt)return failTurn(false);
 const dir=g<G.secret?'Higher':'Lower';g<G.secret?G.kLo=Math.max(G.kLo,g+1):G.kHi=Math.min(G.kHi,g-1);
 if(G.jam)text='[JAMMED — no hint!]';else heat(tier,c);timerReset();
 render(`${G.jam?'❔':TE[tier]} ${dir} — ${text}${stole?` · STOLE ${stole} pts!`:''}`)}
function turnDone(msg){G.busy=true;render(msg);later(afterTurn,1500)}
function failTurn(timeout){const w=G.cur,rf=G.rf,rev=G.boss?'':` It was ${G.secret}.`;let msg,pen='';G.busy=true;
 if(w===0&&G.phx&&G.mode==='AI'&&!rf.shield){G.phx=0;rf.shield=1;toast('🕊️ <b>PHOENIX TOKEN</b><br><small>Your fall is forgiven</small>')}
 if(rf.riskUsed&&!timeout){G.score[w]=Math.max(0,G.score[w]-3);pen=' (-3 RISK PENALTY)'}
 if(rf.shield){rf.shield=0;msg=`${timeout?"Time's up — but your ":'Your '}SHIELD absorbed the loss!${rev}${pen}`}
 else{let dp='';if(G.desp[w].active){G.desp[w].active=0;G.score[w]=Math.max(0,G.score[w]-10);dp=' (-10 DESPERATION)'}
  G.combo[w]=0;if(w===0&&!G.boss)G.st[0].fail=(G.st[0].fail||0)+1;sfx('buzz');shake();vib([70,40,70]);if(w===0&&G.mode==='AI'&&window.ARIS)ARIS.fail();try{if(G.boss&&w===0)KXB.mock()}catch(e){}if(G.mode==='AI'&&w===0)ft('😈 HA!');
  msg=(timeout?`TIME'S UP! Round forfeited.${rev}`:`Out of attempts!${rev}`)+pen+dp}
 render(msg);later(afterTurn,1500)}
function snapPow(n){const w=G.cur,rf=G.rf,sn={n,w,kLo:G.kLo,kHi:G.kHi,pu:G.powUsed};if(!rf.us||!rf.us.length)rf.p0=G.powUsed;(rf.us||(rf.us=[])).push(sn);return sn}
function powLim(){if((G.rf.pu||0)>=MAXPOW){$('#msg').textContent=`⚡ Max ${MAXPOW} powers per round. Tap an active power again to take it back.`;sfx('buzz');return true}return false}
function unPow(ix){const rf=G.rf,w=G.cur,s0=rf.us[ix];if(s0&&(s0.n==='SCAN'||s0.n==='SECRET')){$('#msg').textContent=`🔒 ${s0.n==='SECRET'?'That secret':'SCAN'} is already revealed — it can't be taken back.${s0.r?' '+s0.r:''}`;sfx('buzz');return}const s=rf.us.splice(ix,1)[0],n=s.n;
 if(n==='SECRET'){if(s.c>0){PRO.inv['s:'+s.t]=(PRO.inv['s:'+s.t]||0)+s.c;LS.set('ms_pro',PRO)}rf.intelUsed=rf.intelUsed.filter(x=>x!==s.t);const k=rf.info.indexOf(s.r);if(k>=0)rf.info.splice(k,1);G.intelUses[w][s.t]=Math.max(0,(G.intelUses[w][s.t]||1)-1)}
 else{if(n!=='DESP')G.pow[w][n]++;if(n==='SCAN'){rf.scanned=0;G.kLo=s.kLo;G.kHi=s.kHi}if(n==='FOCUS')rf.focus=0;if(n==='RISK')rf.risk=0;if(n==='SHIELD')rf.shield=0;if(n==='STEAL')rf.steal=0;if(n==='JAM')G.jamFor[1-w]=0;if(n==='DESP')G.desp[w]={used:0,active:0}}
 rf.pu=Math.max(0,(rf.pu||1)-1);G.powUsed=rf.us.length?1:rf.p0;sfx('click');render(`↩️ ${n==='SECRET'?'Secret':n} taken back — charge refunded.`)}
function usePow(n){if(!canAct())return;const w=G.cur,rf=G.rf,us=rf.us||[];
 if(n==='INTEL'){if(G.d==='Easy')return;if((rf.pu||0)>=MAXPOW&&!us.some(x=>x.n==='SECRET')){powLim();return}$('#secPop').classList.add('on');return}
 const ix=us.map(x=>x.n).lastIndexOf(n);if(ix>=0)return unPow(ix);
 if(n==='DESP'){if(!despOK()||powLim())return;snapPow(n);G.powUsed=1;rf.pu=(rf.pu||0)+1;G.desp[w]={used:1,active:1};sfx('powerup');return render(`DESPERATION — win this round for +25, lose it for -10! (⚡ ${rf.pu}/${MAXPOW} · tap again to undo)`)}
 if(n==='RISK'&&!rf.risk&&G.att+2>G.maxAtt){$('#msg').textContent='RISK costs 2 attempts — you only have '+(G.maxAtt-G.att)+' left.';sfx('buzz');return}
 if(G.pow[w][n]<=0)return;const act={SCAN:rf.scanned,SHIELD:rf.shield,FOCUS:rf.focus,RISK:rf.risk,STEAL:rf.steal,JAM:0}[n];if(act)return;
 if(powLim())return;snapPow(n);G.powUsed=1;rf.pu=(rf.pu||0)+1;
 G.pow[w][n]--;sfx('powerup');let m='';
 if(n==='SCAN'){rf.scanned=1;const mid=(G.kLo+G.kHi)>>1,up=G.secret>mid;up?G.kLo=Math.max(G.kLo,mid+1):G.kHi=Math.min(G.kHi,mid);m=`SCAN: the secret lies in the ${up?'UPPER':'LOWER'} half${PAR(G.kLo,G.kHi)}.`}
 if(n==='FOCUS'){rf.focus=1;m='FOCUS active — your next guess shows the exact distance!'}
 if(n==='RISK'){rf.risk=1;m='RISK active — next guess costs 2 attempts but pays 3×!'}
 if(n==='SHIELD'){rf.shield=1;m='SHIELD raised — your combo is protected this round.'}
 if(n==='STEAL'){rf.steal=1;m='STEAL active — land within 2 numbers to steal 5 points!'}
 if(n==='JAM'){G.jamFor[1-w]=1;m=`JAM set — ${nm(1-w)} gets no temperature hint on their next turn.`}
 render(`${m} (⚡ ${rf.pu}/${MAXPOW}${n==='SCAN'?'':' · tap again to undo'})`)}
const vsKirx=()=>!!(G&&(G.boss||(G.cf&&G.cf.fin)||/KIRAXO/i.test((G.names&&G.names[1])||''))),despOK=()=>G&&G.mode==='PVP'&&!vsKirx()&&!G.desp[G.cur].used&&(G.score[1-G.cur]-G.score[G.cur])>=DESP_T;
const intelCost=t=>t==='ODDEVEN'?0:1,SCRN={DIRECTION:'Battle Sense',RANGE:'Battle Range',PROPERTY:'Secret Trait',DIGIT:'Last Mark'},scrollN=t=>G.mode==='PVP'?0:(PRO.inv['s:'+t]||0);
function useIntel(t){if(!canAct())return;if(G.rf.intelUsed.includes(t)){const ix=G.rf.us.findIndex(x=>x.n==='SECRET'&&x.t===t);if(ix>=0){$('#secPop').classList.remove('on');unPow(ix)}return}const w=G.cur,c=intelCost(t);if(G.d==='Easy')return;
 if((G.intelUses[w][t]||0)>=1){$('#msg').textContent='You already used that secret this match.';sfx('buzz');return}
 if(c>0&&scrollN(t)<c){$('#msg').textContent=G.mode==='PVP'?'Only The Omen is allowed in 2-player matches.':`You need a ${SCRN[t]} Scroll. Buy one in the Armory.`;sfx('buzz');return}
 if(powLim()){$('#secPop').classList.remove('on');return}const sn=snapPow('SECRET');sn.t=t;sn.c=c;G.powUsed=1;G.rf.pu=(G.rf.pu||0)+1;if(c>0){PRO.inv['s:'+t]-=c;LS.set('ms_pro',PRO)}G.rf.intelUsed.push(t);G.intelUses[w][t]=(G.intelUses[w][t]||0)+1;sfx('powerup');const mid=(G.lo+G.hi)>>1;let r;
 if(t==='DIRECTION')r=`BATTLE SENSE: the secret is ${G.secret>mid?'above':'at or below'} the middle.`;
 if(t==='RANGE'){const q=(G.hi-G.lo)>>2;r=`BATTLE RANGE: between ${Math.max(G.lo,G.secret-q)} and ${Math.min(G.hi,G.secret+q)}.`}
 if(t==='ODDEVEN')r=`THE OMEN: the secret is ${G.secret%2?'ODD':'EVEN'}.`;
 if(t==='DIGIT')r=`LAST MARK: the secret ends in ${G.secret%10}.`;
 if(t==='PROPERTY'){const p=[];if(isPrime(G.secret))p.push('prime');if(G.secret%3===0)p.push('multiple of 3');if(G.secret%5===0)p.push('multiple of 5');p.push(G.secret>mid?'high':'low');r=`SECRET TRAIT: ${pick(p).toUpperCase()}.`}
 G.rf.info.push(r);sn.r=r;$('#secPop').classList.remove('on');render(r)}
// ---- boss ----
function enterBoss(trig){const[lo,hi]=G.D.boss,o=1-trig;G.boss=true;G.cur=trig;G.vit=[0,0];G.vit[trig]=4;G.vit[o]=3;if(G.mode==='AI')G.vit[0]+=GAT[gl('s')];
 Object.assign(G,{lo,hi,kLo:lo,kHi:hi,secret:rndS(lo,hi),layers:G.D.layers+(G.mut==='armor'?1:0)+(G.cf?G.cf.ly:0),total:G.D.layers+(G.mut==='armor'?1:0)+(G.cf?G.cf.ly:0),armor:ARMOR,broken:0,bk:[0,0],own:[],dmg:[0,0]});
 if(G.mode==='PVP'){G.dmg[o]=40;G.pow[o].SCAN++}
 if(G.mode==='AI'){if(!G.cf)G.names[1]='KIRAXO';if(tkh('ambush')){G.vit[1]=Math.max(G.vit[1],G.vit[0]);G.dmg[1]+=30}if(G.bane){G.dmg[0]+=40;setTimeout(()=>toast('☄️ <b>BOSS BANE</b><br><small>+40 damage head start</small>'),1800)}}
 play('boss');bossIntro(bossFull());G.busy=true;bg();render(`${nm(trig)} reached the target — ${bossFull()} takes the field!`);
 later(()=>{G.busy=false;G.round=G.round;startBossFirst()},1600)}
function startBossFirst(){const first=G.cur;G.cur=first;G.rf=newRF();G.att=0;G.guesses=0;G.hist=[];G.jam=0;G.special='BOSS';const v=G.vit[G.cur];G.maxAtt=G.mode==='PVP'?Math.max(2,v-G.broken):v;timerReset();
 render(`${nm(G.cur)}, shatter his shields!`);if(G.mode==='AI'&&G.cur===1)later(aiPlay,700)}
function layerHit(who){if(G.bk){G.bk[who]++;G.own.push(who)}if(who===1&&tkh('raid')&&G.mode==='AI'){const s=Math.min(30,G.dmg[0]);G.dmg[0]-=s;G.dmg[1]+=s;if(s)setTimeout(()=>toast('🗡️ <b>RAID</b><br><small>He steals '+s+' of your damage!</small>'),300)}if(who===0&&G.mode==='AI')qEv('layer');shatter(G.broken);G.layers--;G.broken++;try{KXB.layer(who)}catch(e){}burst(['💥','🛡','✨','⚡'],26);shake();vib([60,40,100]);tone(110,.35,'sawtooth',.2);
 if(G.layers<=0){const k=G.bk,d=G.dmg;return finish(k[0]!==k[1]?(k[0]>k[1]?0:1):d[0]===d[1]?who:(d[0]>d[1]?0:1))}
 const w=Math.max(MINW,Math.floor((G.hi-G.lo)*SHRINK)),h=w>>1;let lo=Math.max(G.lo,Math.min(G.secret-h,G.hi-w)),hi=Math.min(G.hi,lo+w);lo=Math.max(G.lo,hi-w);
 G.lo=lo;G.hi=hi;G.kLo=lo;G.kHi=hi;G.secret=rndS(lo,hi);G.armor=ARMOR;G.att=0;G.guesses=0;G.hist=[];G.rf=newRF();timerReset();sfx('powerup');
 if(G.mode==='AI'&&who===1){G.busy=true;render(`${bossShort()} cracks a shield layer open! ${G.layers}/${G.total} remain.`);later(()=>{G.busy=false;aiPlay()},1500)}
 else{render(`SHIELD SHATTERED! ${G.layers}/${G.total} remain — ${nm(who)} keeps swinging!`);weakPoint(who)}}
// ---- Kiraxo AI ----
function aiGuesses(acc,maxT,onGuess,focus){const P=PERS[G.pers];let lo=G.lo,hi=G.hi,g,tries=1;
 if(focus){const mg=Math.max(1,(G.hi-G.lo)/20|0);g=rnd(Math.max(G.lo,G.secret-mg),Math.min(G.hi,G.secret+mg))}else g=(G.gen==='Calculator'&&Math.random()<.6)?(lo+hi)>>1:rnd(lo,hi);
 let bias=null;if(P.adapt&&G.pg.length){const av=G.pg.reduce((a,b)=>a+b,0)/G.pg.length;bias=av>(G.D.lo+G.D.hi)/2?'h':'l'}
 const bull=x=>G.special==='BULLSEYE'&&x!==G.secret&&Math.abs(x-G.secret)<=2;
 let stop=onGuess(g)||g===G.secret||bull(g);
 while(!stop&&tries<maxT){g<G.secret?lo=Math.max(lo,g+1):hi=Math.min(hi,g-1);
  if(P.risky&&Math.random()<.3)g=rnd(G.lo,G.hi);
  else if(Math.random()<acc&&lo<=hi){const m=(lo+hi)>>1;g=bias==='h'?rnd(m,hi):bias==='l'?rnd(lo,m):rnd(lo,hi)}else g=rnd(G.lo,G.hi);
  tries++;stop=onGuess(g)||g===G.secret||bull(g)}
 return{g,tries,bull:bull(g)}}
function aiPlay(){if(G.done||G.cur!==1)return;G.busy=true;$('#msg').textContent=`${mood()} ${nm(1)} is calculating…`;render0();
 later(()=>{G.boss?aiBoss():aiTurn()},1200)}
function aiTurn(){const acc=Math.min(.95,(G.special==='KIRAXO_RAGE'?RAGE_ACC:G.D.acc)+PERS[G.pers].mod),r=aiGuesses(acc,G.maxAtt,()=>false,false);let m;
 if(r.g===G.secret||r.bull){const a=award(1,r.tries,false);if(r.bull){G.score[1]+=12;a.pts+=12}m=`${nm(1)} ${r.bull?'landed a BULLSEYE':'guessed it'} in ${r.tries} ${r.tries>1?'tries':'try'}! +${a.pts} pts  “${aw()}”`;sfx('buzz');if(G.gen==='Gambler'){const st=Math.min(2,G.score[0]);G.score[0]-=st;G.score[1]+=st;if(st)m+=` · ⚓ PLUNDER steals ${st}`}if(G.gen==='Psycho'&&G.combo[1]===3){G.score[1]+=6;m+=' · 🗡️ BACKSTAB +6'}if(G.trick==='raid'){const s=Math.min(3,G.score[0]);G.score[0]-=s;G.score[1]+=s;if(s)m+=` · 🗡️ RAID steals ${s}`}}
 else{G.combo[1]=0;m=`${nm(1)} couldn't find it (it was ${G.secret}).  “${al()}”`}
 turnDone(m)}
function aiBoss(){const acc=Math.min(.95,G.D.acc+PERS[G.pers].mod+.07*G.broken),useF=G.pow[1].FOCUS>0;if(useF)G.pow[1].FOCUS--;let broke=false;
 const chip=x=>{if(x===G.secret)return false;const c=1-Math.abs(x-G.secret)/Math.max(1,G.hi-G.lo),t=c>.85?'blazing':c>.6?'hot':'';if(CHIP[t]){G.armor-=CHIP[t];G.dmg[1]+=CHIP[t];if(G.armor<=0)broke=true}return broke};
 const r=aiGuesses(acc,G.vit[1],chip,useF),fn=useF?'⚡ '+bossShort()+' activated FOCUS!  ':'';
 if(r.g===G.secret||broke){if(r.g===G.secret)G.dmg[1]+=100;sfx('buzz');G.busy=false;return layerHit(1)}
 G.busy=true;render(fn+bossShort()+' missed the weak point.');later(()=>nextTurn(),1500)}
// ---- v6: juice, keypad, progression, daily ----
const TC={blazing:'#ff4d1a',hot:'#ff9a3c',warm:'#e6c45a',cold:'#6fb3e0',freezing:'#a8e0ff'},TE={blazing:'🔥',hot:'🌶️',warm:'☀️',cold:'🌬️',freezing:'🧊'},
EM={DOUBLE:'💰',ONE_SHOT:'🗡️',HOT_ZONE:'🎯',KIRAXO_RAGE:'😡',BULLSEYE:'🎯',SHIELD:'🛡️'};
const KS={'':['😐','😈','😤','🤬','👹'],robot:['🤖','🦾','🥴','💢','👾'],skull:['💀','☠️','😵','👻','🧟'],dragon:['🐲','🔥','😤','💥','🐉'],alien:['👽','🛸','😵','💢','👾'],buganda:['👑','🦁','😤','💢','🔥'],gold:['🕌','🐪','😤','💢','🔥'],astral:['🌌','🌠','😤','💢','🕳️'],atlantis:['🐋','🦈','😤','💢','🐙'],cyber:['🤖','🦾','🥴','💢','⚡'],samurai:['⛩️','🗡️','😤','💢','🔥'],ice:['🏔️','🪓','😤','💢','❄️'],crystal:['🔮','💎','😤','💢','✨'],jungle:['🐆','🐅','😤','💢','🐯'],stampede:['🦏','🐘','😵','💢','🦬']},KSI={jungle:'img/ks_jungle.webp',buganda:'img/ks_buganda.webp',gold:'img/ks_gold.webp',astral:'img/ks_astral.webp',atlantis:'img/ks_atlantis.webp',cyber:'img/ks_cyber.webp',samurai:'img/ks_samurai.webp',ice:'img/ks_ice.webp'},KSE=v=>KSI[v]||KS[v][4],eKS=()=>{try{return kxAuto()}catch(e){return''}},mood=()=>KS[eKS()][G.boss?4:G.special==='KIRAXO_RAGE'?3:G.score[1]-G.score[0]>15?1:G.score[0]-G.score[1]>15?2:0];
Object.assign(KS,{"virus":["🦠","👁️","🥴","💢","☣️"],"mainframe":["🖥️","🦾","📉","💢","💥"],"oni":["👹","🗡️","😵","💢","🔥"],"tengu":["👺","🪭","🥴","💢","🌪️"],"yeti":["🦍","🧊","🥶","💢","🏔️"],"frostgiant":["🧊","🪓","🥶","💢","❄️"],"elephant":["🐘","🦷","😵","💢","🌍"],"drumlord":["🥁","👑","😵","💢","🔥"],"djinn":["🧞","🔮","😵","💢","🔥"],"scorpion":["🦂","🏜️","😵","💢","☠️"]});
let AC,shareText='',tt;const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
function tone(f,d=.08,ty='sine',v=.15){if(S.mute||!S.sfx)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(v*S.sfx,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(t+d)}catch(e){}}
const HL=document.createElement('label');HL.style.cssText='position:fixed;top:0;left:0;opacity:0;pointer-events:none';HL.innerHTML='<input type="checkbox" switch>';document.body.appendChild(HL);
const vib=p=>{if(S.vib!==false)try{if(navigator.vibrate)navigator.vibrate(p);else HL.click()}catch(e){}};
$('#tKx').onclick=()=>{S.kxe=S.kxe===false;save();setUI()};
$('#tVib').onclick=()=>{S.vib=S.vib===false;save();setUI();vib(40)};

function shake(big){if(RM)return;const a=$('#app');a.classList.remove('shk','shk2');void a.offsetWidth;a.classList.add(big?'shk2':'shk')}
function supernova(n){const f=$('#fx'),W=f.clientWidth,H=f.clientHeight||640,mk=(css,fr,o)=>{const e=document.createElement('div');e.style.cssText='position:absolute;pointer-events:none;'+css;f.appendChild(e);e.animate(fr,o).onfinish=()=>e.remove()};
 mk('left:50%;top:42%;width:40px;height:40px;margin:-20px;border-radius:50%;background:radial-gradient(circle,#fff,#ffd98a 30%,#ff7ad9 55%,#0000 72%)',[{transform:'scale(.2)',opacity:1},{transform:'scale(14)',opacity:.9,offset:.4},{transform:'scale(26)',opacity:0}],{duration:1500,easing:'cubic-bezier(.1,.7,.2,1)'});
 mk('left:50%;top:42%;width:40px;height:40px;margin:-20px;border-radius:50%;border:3px solid #c9d4ff',[{transform:'scale(.3)',opacity:1},{transform:'scale(18)',opacity:0}],{duration:1700,delay:150,easing:'ease-out'});
 const C=['#fff','#ffd45a','#c9d4ff','#b48cff','#7ff0d0'];for(let i=0;i<n*2;i++){const s=document.createElement('span');s.textContent=['✦','★','✧'][i%3];s.style.cssText=`position:absolute;left:${Math.random()*W}px;top:-20px;font-size:${12+Math.random()*16}px;color:${C[i%5]};text-shadow:0 0 8px ${C[i%5]};pointer-events:none`;f.appendChild(s);s.animate([{transform:'translateY(0) rotate(0)',opacity:1},{transform:`translateY(${H*.9}px) rotate(${Math.random()*360}deg)`,opacity:0}],{duration:1600+Math.random()*1400,delay:Math.random()*900,easing:'ease-in'}).onfinish=()=>s.remove()}}
function burst(ch,n=18){if(RM)return;if(document.documentElement.classList.contains('wd-astral'))return supernova(n);if(document.documentElement.classList.contains('wd-atlantis')&&window.deepBurst)return deepBurst(n);if(document.documentElement.classList.contains('wd-jungle')&&window.jungleBurst)return jungleBurst(ch,n);const f=$('#fx'),W=f.clientWidth;for(let i=0;i<n;i++){const e=document.createElement('span');e.className='fx';e.textContent=ch[i%ch.length];e.style.left=W/2+'px';e.style.top='42%';f.appendChild(e);
 e.animate([{transform:'translate(0,0) scale(.4)',opacity:1},{transform:`translate(${(Math.random()-.5)*W*.9}px,${-260+Math.random()*380}px) rotate(${(Math.random()-.5)*540}deg) scale(1.3)`,opacity:0}],{duration:800+Math.random()*600,easing:'cubic-bezier(.2,.8,.3,1)'}).onfinish=()=>e.remove()}}
function ft(t){const e=document.createElement('div');e.className='ft';e.textContent=t;$('#fx').appendChild(e);e.animate([{transform:'translate(-50%,10px) scale(.6)',opacity:0},{transform:'translate(-50%,-10px) scale(1.15)',opacity:1,offset:.25},{transform:'translate(-50%,-90px) scale(1)',opacity:0}],{duration:1300,easing:'ease-out'}).onfinish=()=>e.remove()}
function heat(t,c){$('#s-game').style.setProperty('--heat',TC[t]);if(t==='blazing')vib(25);tone(250+Math.max(0,c)*700,.1,'triangle')}
function fxWin(w,p,c,crit){ft(`+${p}${crit?' ⚡':''}${c>1?' 🔥×'+c:''}`);if(G.mode==='PVP'||w===0){burst((crit?['⚡','✨','🎯']:c>1?['🔥','✨']:['✨','🪙']).concat(PRO.ps&&PSK[PRO.ps]?[PSK[PRO.ps][0],PSK[PRO.ps][0]]:[]));shake();vib([40,30,60]);tone(440+c*90,.12,'triangle');setTimeout(()=>tone(660+c*90,.18,'triangle',.12),90);
 if(crit)unlock('sniper');if(c>=3)unlock('streak3');if(c>=5)unlock('unstop')}else tone(180,.3,'sawtooth')}
/* 1.9.51: digit cap follows the live range (1000–5000 needs 4 digits) */
function kpMax(inp){let hi=0;try{const id=inp&&inp.id;if(id==='num'&&G)hi=G.hi;else if(id==='dNum'&&D&&D.dr&&D.dr[D.r])hi=D.dr[D.r][1];else if(id==='mgNum'&&X)hi=X.hi;if(inp&&inp.dataset.max)hi=+inp.dataset.max}catch(e){}return Math.max(3,String(Math.floor(Math.abs(+hi||0))).length)}
function keypad(h,inp,fire,id){const up=()=>{const x=h.querySelector('.st');x&&x.classList.toggle('rdy',!!inp.value)};const b=(t,c,f)=>{const x=document.createElement('button');x.innerHTML=t;if(c)x.className=c;x.onclick=f;h.appendChild(x);return x};
 '1234567890'.split('').forEach(d=>b(d,'',()=>{if(inp.value.length<kpMax(inp)){inp.value+=d;tone(520+d*40,.04);vib(8);up()}}));
 b('⌫','',()=>{inp.value=inp.value.slice(0,-1);tone(300,.04);up()});b('⚔️ STRIKE','st',()=>{fire();up()}).id=id}
keypad($('#kp'),$('#num'),()=>strike(),'strike');keypad($('#dkp'),$('#dNum'),()=>dStrike(),'dStrike');
addEventListener('keydown',e=>{const d=$('#s-daily').classList.contains('on'),g=$('#s-game').classList.contains('on');if(!d&&!g)return;const i=d?$('#dNum'):$('#num');
 if(/^\d$/.test(e.key)&&i.value.length<kpMax(i))i.value+=e.key;else if(e.key==='Backspace')i.value=i.value.slice(0,-1);else if(e.key==='Enter')(d?dStrike:strike)()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){openPause();curM&&curM.pause()}else if(curM&&musOk())curM.play().catch(()=>{})});
// progression
const PRO=Object.assign({wd:'',gems:0,gm:{},xp:0,w:0,m:0,ds:0,dl:'',dres:null,gold:0,inv:{},own:{},th:'',ks:'',ps:'',pm:'',hs:{},q:null,lc:{last:'',s:0},rr:{},cp:{},mg:{},gear:{h:0,s:0,b:0},rel:{},dsh:{d:'',b:[]},ch:{},cd:{d:'',n:0},hk:{}},LS.get('ms_pro',{})),RANKS=[['RECRUIT',0],['VELITE',900],['LEGIONARY',2700],['HASTATUS',5400],['CENTURION',9000],['SIGNIFER',14400],['OPTIO',21600],['TRIBUNE',30600],['LEGATUS',42300],['PRAEFECT',57600],['PROCONSUL',76500],['CONSUL',99000],['IMPERATOR',135000]],rk=()=>{const x=RANKS.reduce((a,r,i)=>PRO.xp>=r[1]?i:a,0);let c=x;for(let i=3;i<=x;i++)if(!trOk(i)){c=i-1;break}return c};
/* v27: ranks went from 6 to 13. Old rank-reward claims move to the new index of the same rank. */
if((PRO.rv||0)<2){const mv={0:0,1:2,2:4,3:6,4:8,5:12},nr={};Object.keys(PRO.rr||{}).forEach(k=>{if(PRO.rr[k]&&mv[k]!=null)nr[mv[k]]=1});PRO.rr=nr;PRO.rv=2;LS.set('ms_pro',PRO)}
/* v44: stretched XP curve (Imperator 15,000). Everyone keeps the highest rank they had already reached (PRO.hr). */
if((PRO.rv||0)<3){const old=[0,40,100,200,300,450,650,900,1200,1600,2000,2250,2500];PRO.hr=Math.max(PRO.hr||0,old.reduce((a,v,i)=>PRO.xp>=v?i:a,0));PRO.rv=3;LS.set('ms_pro',PRO)}
/* v45: no more grandfathered ranks. Rank follows XP (and trials) again, so players who were kept at a high rank drop to the rank their XP earns, and mini games above it lock. Claimed rank rewards stay claimed (no double payouts). */
if((PRO.rv||0)<4){delete PRO.hr;PRO.rv=4;LS.set('ms_pro',PRO)}
if((PRO.rv||0)<5){delete PRO.rkh;PRO.rv=5;LS.set('ms_pro',PRO)}
/* v125: world economy reset. Everyone keeps coins, gems and XP. Owned worlds go back to locked (gems refunded), stamps start empty, ranks follow XP + trials only. */
if((PRO.rv||0)<6){const OP={cyber:45,samurai:90,ice:35,buganda:60,gold:65,astral:90,atlantis:100,elementa:100};let rf=0;PRO.own=PRO.own||{};Object.keys(OP).forEach(w=>{if(PRO.own['wd:'+w]){rf+=OP[w];delete PRO.own['wd:'+w]}});
 ['astral','atlantis'].forEach(k=>{if(PRO.own['ks:'+k]){delete PRO.own['ks:'+k];if(PRO.ks===k)PRO.ks=''}});
 PRO.gems=(PRO.gems||0)+rf;PRO.wd='';PRO.ww={};delete PRO.pv;PRO.pvd={};delete PRO.ppd;if(rf>0||(PRO.m||0)>0)PRO.wn=rf;PRO.rv=6;LS.set('ms_pro',PRO)}
/* v128: gem inflation control + world lock-down. Everyone's gems are cut in half (one-time notice), every bought world is removed (no refund), and the Passport counts conquered regions instead of won matches. */
if((PRO.rv||0)<7){const had=PRO.gems||0,half=Math.floor(had/2),lost=[];PRO.own=PRO.own||{};Object.keys(WORLDS).forEach(w=>{if(w!=='roman'&&PRO.own['wd:'+w]){lost.push(w);delete PRO.own['wd:'+w]}});
 ['astral','atlantis'].forEach(k=>{if(PRO.own['ks:'+k]){delete PRO.own['ks:'+k];if(PRO.ks===k)PRO.ks=''}});
 PRO.gems=half;PRO.wd='';delete PRO.pv;delete PRO.wn;if(had>0||lost.length)PRO.wn7={from:had,to:half,lost};PRO.rv=7;LS.set('ms_pro',PRO)}
if(PRO.pv&&(PRO.pv.done||Date.now()-(PRO.pv.t||0)>36e5)){PRO.wd=PRO.pv.back||'';delete PRO.pv;LS.set('ms_pro',PRO)}

/* v44: rank trials (Proconsul, Consul, Imperator) and Prestige (Imperator I, II, III...) */
function rom(n){const t=[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];let o='';t.forEach(([v,c])=>{while(n>=v){o+=c;n-=v}});return o}
function trSt(){const f=CAMP.map((R,r)=>cStars(r)),full=CAMP.filter((R,r)=>f[r]>=R.nodes.length*3).length,bi=f.reduce((a,v,i)=>v/CAMP[i].nodes.length>f[a]/CAMP[a].nodes.length?i:a,0),ml=Object.values(PRO.mg||{}).map(m=>mlv(m.t));return{full,bi,f,m3:ml.filter(l=>l>=3).length,mx:Math.max(0,...ml)}}
/* v101: a rank needs more than XP. Ranks 3-12 each have a trial mixing Conquest, mini games, other worlds and the Endless Tower. No grandfathering: players drop to the rank their trials allow. Conquest checks are counts and region numbers, so new regions just work. */
const trN=()=>Object.values(PRO.cp||{}).filter(v=>v>0).length,trMg=()=>Object.keys(PRO.mg||{}).filter(k=>(PRO.mg[k].p||0)>0).length,trMl=l=>Object.values(PRO.mg||{}).filter(m=>mlv(m.t)>=l).length,trWw=()=>Object.keys(PRO.ww||{}).filter(w=>w!=='roman').reduce((a,w)=>a+PRO.ww[w],0),trTw=()=>(PRO.mg&&PRO.mg.tower&&PRO.mg.tower.f)||0;
/* v113: world maps join the rank trials (ranks 5-12). Counts come from PRO.wm[world].s (stars per node) and .d (conquered); route generals are the 'g' nodes of each map (via window.__wm). */
const trWn=()=>wmO().reduce((a,m)=>a+Object.values((m&&m.s)||{}).filter(v=>v>0).length,0),trWs=()=>wmO().reduce((a,m)=>a+Object.values((m&&m.s)||{}).reduce((x,y)=>x+y,0),0),trWx=()=>wmO().filter(m=>m&&Object.values(m.s||{}).some(v=>v>0)).length,trWd=()=>wmO().filter(m=>m&&m.d).length;
function trWg(){try{const W=window.__wm;return Object.keys(PRO.wm||{}).reduce((a,w)=>{if(!W.WMAPS[w]||!ownW(w))return a;const S=PRO.wm[w].s||{};return a+W.build(w).N.filter(n=>n.kind==='g'&&(S[n.id]||0)>0).length},0)}catch(e){return 0}}

/* v179: PASSPORT RESTORED. The v177 reset is undone: nothing earned is ever lost. Conquered regions are rebuilt from the world maps (PRO.wm[key].d, key = world or world~n) and the mastery baseline (PRO.sb) is cleared, so a player's whole history counts. The rule is the same for everyone: conquered region + STAMP_PTS lifetime mastery points in that world's game. No free stamps. */
if((PRO.sv||0)<179){PRO.sr=PRO.sr||{};PRO.sb={};delete PRO.wn177;let back=0;Object.keys(PRO.wm||{}).forEach(k=>{if(PRO.wm[k]&&PRO.wm[k].d){const w=k.split('~')[0];if(!PRO.sr[w]){PRO.sr[w]=1;back++}}});PRO.sv=179;if(back||Object.keys(PRO.mg||{}).some(k=>/^tm_/.test(k)&&PRO.mg[k]&&PRO.mg[k].t>0))PRO.wn179=1;LS.set('ms_pro',PRO)}
/* v125: PASSPORT. A stamp = a conquered region in that world (Roman included; v128). Premium worlds and the top two ranks need stamps. World-map trial progress only counts for worlds you currently own. */
function ownW(w){return w==='roman'||!!(PRO.own&&PRO.own['wd:'+w])}
function WALL(){return Object.keys(WORLDS)}
/* v177: PASSPORT RESET. A stamp needs BOTH (1) a region conquered on that world's map SINCE the reset (PRO.sr[world]=1, set when its Supreme General falls; replay the general to earn it again) AND (2) STAMP_PTS mastery points earned in that world's own game SINCE the reset (key tm_<world> in PRO.mg, minus the baseline saved in PRO.sb). Mastery level = floor(sqrt(points/60)): L2 starts at 240, L3 at 540, so 400 points sits inside L2. Old stamps (earned under any earlier rule) are gone for everyone. Retune STAMP_PTS to change the requirement. */
const STAMP_PTS=400,GAMEN={roman:['🛒','MARKET CHANGE'],buganda:['🐚','COWRIE COUNT'],cyber:['💾','BINARY BREACH'],samurai:['🗡️','HAIKU BLADE'],ice:['🪨','STONE SUMS'],astral:['🪐','ORBIT LOCK'],atlantis:['🌊','TIDE TURN'],gold:['🐪','CARAVAN LEDGER'],jungle:['🐒','VINE SWING'],elementa:['⚛️','PROTON COUNT']};
function themePts(w){const m=(PRO.mg||{})['tm_'+w];return (m&&m.t)||0}
function regionDone(w){if(PRO.sr&&PRO.sr[w])return true;try{const wm=PRO.wm||{};for(const k in wm){if(wm[k]&&wm[k].d&&k.split('~')[0]===w)return true}}catch(e){}return false}
function stampHas(w){return regionDone(w)&&themePts(w)>=STAMP_PTS}
function stampNote(w){const g=GAMEN[w],W=WORLDS[w];if(!g||!W)return'';const r=regionDone(w),t=themePts(w),ok=t>=STAMP_PTS;
 if(r&&ok)return'<br>🛂 <b>'+W.n+' stamp earned!</b>';
 if(r)return'<br>🛂 Region conquered. Stamp pending: earn '+STAMP_PTS+' points in '+g[0]+' <b>'+g[1]+'</b> ('+t+'/'+STAMP_PTS+')';
 if(ok)return'<br>🛂 '+STAMP_PTS+' points done in '+g[0]+' '+g[1]+'. Conquer a region in '+W.n+' to earn the stamp';return''}
function stampN(){return WALL().filter(stampHas).length}
function wmO(){return Object.entries(PRO.wm||{}).filter(([w])=>ownW(w)).map(x=>x[1])}
function ppCheck(){setTimeout(()=>{try{jglCheck()}catch(e){}},2500);if(!PRO.ppd&&stampN()>=WALL().length){PRO.ppd=1;PRO.gems=(PRO.gems||0)+25;setTimeout(()=>toast('🛂 <b>PASSPORT COMPLETE</b><br><small>World Walker · +25 💎</small>'),2200)}}
function ppHtml(){const n=stampN(),all=WALL();return`<div class="pp" role="button" tabindex="0"><b>🛂 PASSPORT ${n}/${all.length} ›</b><div>${all.map(w=>{const W=WORLDS[w],on=stampHas(w),rd=regionDone(w),g=GAMEN[w]||['',''],pt=Math.min(STAMP_PTS,themePts(w)),hf=!on&&(rd||pt>=STAMP_PTS);return`<span data-nx="1" class="pps${on?' on':hf?' half':''}" ${hf?'style="outline:2px dashed #f2c14e;outline-offset:-2px" ':''}title="${W.n}: region ${rd?'✓':'✗'} · ${g[1]} ${pt}/${STAMP_PTS} pts">${W.e}</span>`}).join('')}</div>${PRO.ppd?'<small>✨ World Walker</small>':''}</div>`}
function ppOpen(){const old=document.getElementById('ppPop');if(old)old.remove();const all=WALL(),n=stampN();const rows=all.map(w=>{const W=WORLDS[w],g=GAMEN[w]||['',''],rd=regionDone(w),t=Math.min(STAMP_PTS,themePts(w)),on=stampHas(w),pc=Math.round(t/STAMP_PTS*100);return`<div class="ppr${on?' on':''}"><span class="ppe">${W.e}</span><div><b data-nx="1">${W.n}${on?' ✓':''}</b><div class="ppc"><span class="${rd?'ok':''}">${rd?'✓':'○'} Region</span><span class="${t>=STAMP_PTS?'ok':''}">${t>=STAMP_PTS?'✓':'○'} ${g[1]} ${t}/${STAMP_PTS}</span></div><div class="qb"><i style="width:${pc}%"></i></div></div></div>`}).join('');const o=document.createElement('div');o.id='ppPop';o.innerHTML=`<div class="card"><h2>🛂 Passport ${n}/${all.length}</h2><p class="ppn">A stamp needs a conquered region and ${STAMP_PTS} points in that world’s game.</p>${rows}<button id="ppOk" style="width:100%;margin-top:8px">CLOSE</button></div>`;document.body.appendChild(o);o.onclick=e=>{if(e.target===o||e.target.id==='ppOk')o.remove()}}
document.addEventListener('click',e=>{const p=e.target.closest&&e.target.closest('.pp');if(p){try{ppOpen()}catch(x){}}});
function pvLeft(){return Math.max(0,3-Object.keys(PRO.pvd||{}).length)}
function pvEnd(){if(!PRO.pv)return;PRO.wd=PRO.pv.back||'';delete PRO.pv;LS.set('ms_pro',PRO);toast('👁 Preview over<br><small>Back to your world…</small>');setTimeout(()=>location.reload(),600)}

/* v126: ELEMENTA element cards. Win a match in Elementa to unlock the next real-chemistry fact (order: lightest first). */
let _elf=null;function ELF(){return _elf||(_elf=[[1,'H','Hydrogen','The lightest element, and the most common in the universe. Stars like our Sun shine by turning it into helium.'],[2,'He','Helium','Scientists found helium on the Sun in 1868, long before anyone found it on Earth. It is why party balloons float.'],[3,'Li','Lithium','The lightest metal. It is so soft you can cut it with a knife, and it powers many phone batteries.'],[4,'Be','Beryllium','Emeralds get their green gem from a mineral called beryl, which is made with beryllium.'],[5,'B','Boron','Boron makes glass tough against heat. Oven-safe glassware is often borosilicate glass.'],[6,'C','Carbon','Diamond and pencil graphite are both pure carbon, just arranged differently. All life on Earth is built on it.'],[7,'N','Nitrogen','About 78 out of every 100 gulps of air you breathe is nitrogen.'],[8,'O','Oxygen','Roughly 1 in 5 parts of air is oxygen. You need it to breathe, and fire needs it to burn.'],[9,'F','Fluorine','Fluoride in toothpaste helps harden your tooth enamel. Fluorine itself is the most reactive of all elements.'],[10,'Ne','Neon','Neon glows red-orange when electricity passes through it. That is the light in many shop signs.'],[11,'Na','Sodium','A soft metal that fizzes wildly in water. Joined with chlorine, it makes table salt. Its symbol comes from the Latin natrium.'],[12,'Mg','Magnesium','It burns with a dazzling white light, so it is used in fireworks. It also sits at the centre of chlorophyll in plants.'],[13,'Al','Aluminium','Aluminium was once so hard to make that it cost more than gold. Today it is in drink cans and aeroplanes.'],[14,'Si','Silicon','Computer chips are made from silicon. Ordinary sand is silicon joined with oxygen.'],[15,'P','Phosphorus','Your bones and teeth contain phosphorus, and so does the DNA in every cell of your body.'],[16,'S','Sulfur','Volcanoes leave bright yellow sulfur crystals around their vents.'],[17,'Cl','Chlorine','Chlorine keeps swimming pools clean. Joined with sodium, it makes the salt on your food.'],[18,'Ar','Argon','Argon is the third most common gas in air. Its name comes from a Greek word meaning lazy, because it hardly reacts.'],[19,'K','Potassium','Bananas are rich in potassium. Its symbol K comes from the Latin kalium.'],[20,'Ca','Calcium','Calcium builds your bones and teeth. It is also in seashells and chalk.'],[22,'Ti','Titanium','Titanium is as strong as steel but much lighter, so it is used in aeroplanes and artificial hips.'],[24,'Cr','Chromium','Shiny chrome plating on bikes and cars is chromium. Its name comes from the Greek word for colour.'],[26,'Fe','Iron','Earth’s core is mostly iron, and the haemoglobin that carries oxygen in your blood needs iron too. Its symbol comes from the Latin ferrum.'],[28,'Ni','Nickel','Many coins are made partly from nickel, because it resists wear and rust.'],[29,'Cu','Copper','People have used copper for thousands of years. Old copper turns green, like the Statue of Liberty.'],[30,'Zn','Zinc','Steel is often coated in zinc to protect it from rust. This is called galvanising.'],[36,'Kr','Krypton','Its name comes from the Greek word kryptos, meaning hidden, because it was so hard to find in air.'],[47,'Ag','Silver','Silver carries electricity better than any other metal. Its symbol comes from the Latin argentum.'],[50,'Sn','Tin','Food cans were first made with a thin coating of tin to keep the food safe.'],[53,'I','Iodine','Your thyroid gland needs iodine to work, which is why some salt has iodine added.'],[54,'Xe','Xenon','Xenon lights up very brightly. It is used in some car headlamps and in spacecraft ion engines.'],[74,'W','Tungsten','Tungsten has the highest melting point of any metal, over 3,400 degrees Celsius. Its symbol W comes from the name wolfram.'],[78,'Pt','Platinum','Platinum is rarer than gold and does not rust or tarnish. It is used in jewellery and in car exhaust cleaners.'],[79,'Au','Gold','Gold does not rust or tarnish. Its symbol Au comes from the Latin aurum.'],[80,'Hg','Mercury','Mercury is the only metal that is liquid at normal room temperature.'],[82,'Pb','Lead','Its symbol Pb comes from the Latin plumbum, which is where the word plumber comes from.'],[92,'U','Uranium','One of the heaviest elements found naturally on Earth. It fuels nuclear power stations.']])}
const COLS={
roman:{m:['🏛️','LEGACY OF ROME','ROMAN FACT','#e6b86a','#5a3512','#2e1a08'],c:[
['🐺','Romulus and Remus','Legend says Rome was founded in 753 BC by twin brothers raised by a wolf. Romulus became its first king.'],
['🏛️','The Republic','Around 509 BC the Romans sent away their last king. Elected leaders called consuls ruled instead.'],
['🐘','Hannibal','In 218 BC the general Hannibal crossed the Alps with war elephants to attack Rome.'],
['⚔️','Julius Caesar','Caesar conquered Gaul and was stabbed by senators in 44 BC. His Julian calendar, with leap years, is the base of ours.'],
['👑','Augustus','Augustus became the first emperor in 27 BC. The month August is named after him, and July after Julius Caesar.'],
['🛣️','Roman roads','Romans built straight, strong roads across their empire. Many modern roads in Europe still follow them.'],
['💧','Aqueducts','Stone channels carried fresh water to Roman cities for many kilometres. Only a gentle downhill slope moved the water.'],
['🏟️','The Colosseum','Opened in AD 80, the Colosseum held about 50,000 people for shows and games.'],
['🧱','Roman concrete','The Pantheon’s dome was finished around AD 126. It is still the biggest dome of its kind made of plain concrete.'],
['🗺️','Ptolemy','A scholar in Roman Egypt, Ptolemy listed places by latitude and longitude around AD 150. Map makers used his ideas for centuries.'],
['🔢','Roman numerals','Romans wrote numbers with letters: I, V, X, L, C, D and M. So XIV means 14.'],
['🏰','The Empire falls','In AD 476 the last emperor in the west lost his throne. The eastern half lasted almost 1,000 more years.']]},
buganda:{m:['🇺🇬','PEARL OF AFRICA','UGANDA FACT','#f2b705','#4a2a06','#2a1503'],c:[
['🌍','On the equator','The equator crosses Uganda. You can stand on it at Kayabwe, on the road from Kampala to Masaka.'],
['🌊','Lake Victoria','Lake Victoria is the biggest lake in Africa. Uganda, Kenya and Tanzania all share it.'],
['💧','Source of the Nile','At Jinja the White Nile begins its long journey north from Lake Victoria to Egypt.'],
['🏔️','Rwenzori Mountains','The Rwenzori are called the Mountains of the Moon. Margherita Peak is over 5,000 metres, with snow on the equator.'],
['🦍','Mountain gorillas','About half of the world’s mountain gorillas live in Bwindi Impenetrable Forest in Uganda.'],
['🌉','Murchison Falls','At Murchison Falls the whole Nile squeezes through a gap about 7 metres wide and drops down in a roar.'],
['🏛️','Kasubi Tombs','The Kasubi Tombs in Kampala are the burial place of Buganda kings. They are a UNESCO World Heritage Site.'],
['🗣️','Many languages','English and Swahili are Uganda’s official languages, and over 40 languages are spoken here. Luganda is very widely used.'],
['🇺🇬','Independence','Uganda became independent on 9 October 1962. Its flag shows the grey crowned crane, the national bird.'],
]},
cyber:{m:['💾','TECH CODEX','TECH FACT','#19f2ff','#06303c','#031820'],c:[
['🔢','Binary','Computers think in only 0 and 1. Eight of them together make one byte.'],
['👩‍💻','Ada Lovelace','In the 1840s Ada Lovelace wrote what many call the first computer program, for a machine that was never finished.'],
['🏠','ENIAC','ENIAC, finished in 1945, filled a whole room and weighed about 30 tons.'],
['🪲','The first bug','In 1947 engineers found a moth stuck inside a computer. It made the word bug famous for computer faults.'],
['🔬','Transistors','A computer chip holds billions of tiny switches called transistors.'],
['🎮','Pong','Pong, from 1972, was one of the first video games people played all over the world.'],
['🎨','Hex colours','Screen colours can be written in base 16. #FF0000 means full red and no green or blue.'],
['🌐','The Web','Tim Berners-Lee invented the World Wide Web in 1989. The first website went online in 1991.'],
['🤖','AI','The words artificial intelligence were first used at a meeting in 1956.'],
['📱','Your phone','Your phone is far stronger than the computers that guided Apollo to the Moon in 1969.']]},
samurai:{m:['🏯','TALES OF JAPAN','JAPAN FACT','#e8505b','#4a0f18','#2a0810'],c:[
['🗻','Land of islands','Japan has more than 6,000 islands. Mount Fuji, at 3,776 metres, is its tallest mountain.'],
['👑','First emperor','Legend says Emperor Jimmu began Japan’s royal line in 660 BC. It is one of the oldest in the world.'],
['📖','Tale of Genji','Around the year 1000 Murasaki Shikibu wrote The Tale of Genji. Many call it the first novel.'],
['⚔️','First shogun','In 1192 Minamoto no Yoritomo became the first shogun. Warriors now ruled in the emperor’s name.'],
['🌪️','Divine wind','Storms wrecked Mongol fleets that tried to invade Japan in 1274 and 1281. People called them kamikaze, the divine wind.'],
['🔫','Oda Nobunaga','In the 1500s Oda Nobunaga began uniting warring Japan, and used guns in his battles.'],
['🏆','Tokugawa Ieyasu','Ieyasu became shogun in 1603. His family kept Japan at peace for over 250 years.'],
['⛵','Doors open','Japan limited trade with outsiders for over 200 years, until American ships came in 1853. The shogun era ended in 1868.'],
['🗺️','Ino Tadataka','Ino Tadataka walked and measured the coast of Japan for years. His map, finished in 1821, was amazingly exact.'],
['🧮','The soroban','The soroban is the Japanese abacus. People use it to add and subtract very fast.'],
['🚄','Bullet train','The first Shinkansen bullet train ran in 1964. Japan’s trains are famous for arriving on time.'],
['🌊','Tsunami','Tsunami is a Japanese word meaning harbour wave. Japan has many earthquakes, so it builds quake-proof buildings.']]},
ice:{m:['❄️','FROST SAGA','NORSE FACT','#bfe8ff','#123a5c','#0a2038'],c:[
['❄️','Snowflakes','Snowflakes have six sides, because of the way water freezes into crystals.'],
['🌳','Yggdrasil','In Norse stories a giant tree called Yggdrasil holds up nine worlds.'],
['⚡','Thor','Thor swung the hammer Mjölnir. Thursday means Thor’s day.'],
['👁️','Odin','Odin gave up an eye to gain wisdom. Wednesday comes from his name Woden.'],
['🪨','Runes','Vikings carved letters called runes into wood and stone. The old rune alphabet is called the Futhark.'],
['⛵','Longships','Viking longships were light enough to sail rivers and strong enough for the sea. Vikings reached North America around the year 1000.'],
['🧊','Glaciers','Glaciers are rivers of ice made from snow pressed down over many years. Most of Earth’s fresh water is frozen.'],
['🌌','Aurora','The northern lights glow when particles from the Sun hit the air high above the Arctic.'],
['🐻‍❄️','Polar bears','A polar bear’s skin is black, and its fur is clear, not white. It only looks white.'],
['🧊','Ice floats','Water grows bigger when it freezes, so ice floats. Fish stay alive under frozen lakes.']]},
gold:{m:['🐪','ROAD OF GOLD','SAND FACT','#ffd45a','#5a4208','#2e2204'],c:[
['🐪','Camels','A thirsty camel can drink over 100 litres of water in a few minutes.'],
['🏜️','The Sahara','The Sahara is the biggest hot desert on Earth, about as big as the whole United States.'],
['🧭','Silk Road','Traders carried silk, spices and paper across Asia on the Silk Road. Ideas travelled with them.'],
['🔢','Our numerals','The digits 0 to 9 came to Europe through Arab scholars, who learned them from India.'],
['📘','Al-Khwarizmi','Al-Khwarizmi worked in Baghdad around the year 820. His book gave us the word algebra, and his name gave us algorithm.'],
['🏛️','House of Wisdom','The House of Wisdom in Baghdad was a great library where scholars translated and wrote books.'],
['⭐','Astrolabe','An astrolabe measured the height of stars. Travellers used it to find the time and their direction.'],
['👁️','Ibn al-Haytham','Around 1021 Ibn al-Haytham explained that we see because light enters our eyes.'],
['🗺️','Ibn Battuta','Ibn Battuta travelled more than 100,000 kilometres across the Muslim world in the 1300s.'],
['☕','Coffee','Drinking coffee spread to the world from Yemen.']]},
astral:{m:['🪐','STAR ATLAS','SPACE FACT','#b48cff','#2e1a66','#180e38'],c:[
['☀️','The Sun','About 1.3 million Earths could fit inside the Sun.'],
['☿','Mercury','Mercury is the smallest planet. It circles the Sun in just 88 days.'],
['♀','Venus','Venus is the hottest planet, about 465 degrees Celsius. One day there is longer than its year.'],
['🌍','Earth','Sunlight takes about 8 minutes to reach Earth. The Moon drifts about 3.8 centimetres farther away every year.'],
['🔴','Mars','Mars has Olympus Mons, the tallest volcano known. It is about 22 kilometres high.'],
['🟤','Jupiter','Jupiter’s Great Red Spot is a storm bigger than Earth. It has raged for over 150 years.'],
['🪐','Saturn','Saturn’s rings are ice and rock. Saturn is so light for its size that it would float on water.'],
['🧊','Uranus','Uranus spins on its side, like a rolling ball.'],
['🌀','Neptune','Neptune has the fastest winds of any planet, over 2,000 kilometres an hour.'],
['✨','Light-year','A light-year is how far light travels in one year, about 9.5 trillion kilometres.']]},
atlantis:{m:['🔱','DEPTHS OF ATLANTIS','SEA FACT','#3df2e0','#08425a','#04283a'],c:[
['💧','Ocean water','The oceans hold about 97 out of every 100 parts of all the water on Earth.'],
['🌙','Tides','The sea rises and falls twice a day because the Moon’s pull tugs on the water.'],
['🐬','Dolphin','A dolphin sleeps with half its brain at a time, so it can keep swimming and breathing.'],
['🐢','Sea turtle','Sea turtles return to the beaches where they hatched to lay their own eggs.'],
['🪼','Jellyfish','A jellyfish has no brain, no heart and no bones. Its body is mostly water.'],
['🦈','Shark','A shark’s skeleton is made of cartilage, the same bendy stuff as your ears.'],
['🐙','Octopus','An octopus has three hearts and blue blood.'],
['🐋','Blue whale','The blue whale is the biggest animal ever known, up to about 30 metres long. It eats tiny shrimp-like krill.'],
['🦑','Giant squid','A giant squid has eyes as big as dinner plates, to see in the dark deep water.'],
['🔦','Anglerfish','The anglerfish hangs a glowing lure in the dark. Making light like this is called bioluminescence.'],
['🕳️','Mariana Trench','The Mariana Trench is about 11 kilometres deep. Mount Everest would sink inside it with room to spare.'],
['🧂','Salty sea','Rivers wash tiny bits of salt from rocks into the sea. Over millions of years the water became salty.']]},
jungle:{m:['🌴','WILD BOOK','WILD FACT','#8be04a','#1c4a12','#0e2808'],c:[
['🌳','Rainforest','Rainforests cover little of Earth’s land, yet more than half of its kinds of plants and animals live in them.'],
['🐆','Jaguar','A jaguar has one of the strongest bites of all big cats. It can crack a turtle’s shell.'],
['🐒','Chimpanzees','Chimpanzees are our closest animal relatives. Uganda’s Kibale Forest is home to many.'],
['🦍','Mountain gorillas','Gorilla families are led by an older male called a silverback. Some live in Uganda’s Bwindi Forest.'],
['🦜','Parrots','Parrots can copy human words, and some live for over 50 years.'],
['🐍','Anaconda','The anaconda is among the heaviest snakes. It squeezes its food and does not need to bite.'],
['🐸','Poison dart frog','Bright colours on a poison dart frog warn other animals to stay away.'],
['🦥','Sloth','A sloth moves so slowly that green algae grows in its fur.'],
['🐜','Leafcutter ants','Leafcutter ants carry pieces of leaf many times their own weight. They use them to grow food.'],
['🌧️','Forest layers','A rainforest has layers: the floor, the middle, the canopy, and the tallest trees above it all.']]}
};
COLS.buganda.c.push(
['🏙️','Kampala','Kampala is the capital and biggest city. It is famously built across many hills.'],
['🛬','Entebbe','Entebbe, beside Lake Victoria, has the main international airport.'],
['🗺️','No sea coast','Uganda has no sea. Its neighbours are Kenya, South Sudan, DR Congo, Rwanda and Tanzania.'],
['📐','Size','Uganda covers about 241,000 square kilometres, close to the size of the United Kingdom.'],
['🌡️','Mild weather','Most of Uganda is over 1,000 metres above sea level, which keeps it pleasantly mild even on the equator.'],
['🌧️','Two rainy seasons','Much of Uganda has two rainy seasons a year, roughly March to May and September to November.'],
['🏞️','Lake Kyoga','The Nile flows through shallow Lake Kyoga in central Uganda on its way north.'],
['🌅','Lake Albert','Below Murchison Falls the Nile pours into Lake Albert, on the border with DR Congo.'],
['🏝️','Lake Bunyonyi','Lake Bunyonyi in the south-west is dotted with islands. Its name is said to mean place of little birds.'],
['🌋','Virunga volcanoes','Mgahinga, in Uganda’s far south-west, sits among the Virunga volcanoes.'],
['⛰️','Mount Elgon','Mount Elgon, on the Kenya border, is an old volcano with a huge crater.'],
['💦','Sipi Falls','Sipi Falls are three waterfalls on the slopes of Mount Elgon.'],
['🦁','Tree-climbing lions','In Queen Elizabeth National Park, lions in the Ishasha area are famous for resting in trees.'],
['🦒','Giraffes','Murchison Falls National Park, Uganda’s biggest, is home to Rothschild’s giraffes.'],
['🦏','Rhinos return','Wild rhinos vanished from Uganda in the 1980s. White rhinos now live again at Ziwa Rhino Sanctuary.'],
['🐦','Shoebill','The shoebill is a huge bird with a beak like a shoe. You can look for it at Mabamba Swamp near Entebbe.'],
['🦜','Birds','Uganda has over 1,000 kinds of birds, one of the highest counts in Africa.'],
['🐒','Primates','More than a dozen kinds of primates live in Uganda, from gorillas to colobus monkeys.'],
['🍌','Matooke','Matooke, steamed and mashed green bananas, is a favourite Ugandan food.'],
['☕','Coffee','Uganda is one of Africa’s biggest coffee growers, and wild robusta coffee grows in its forests.'],
['🌯','The rolex','A Ugandan rolex is a chapati rolled around eggs. The name comes from rolled eggs.'],
['💃','Dances','Uganda’s many peoples have their own dances. The Baganda are known for the bakisimba.'],
['🧵','Bark cloth','Cloth made from the bark of the mutuba tree is part of Buganda’s heritage. UNESCO has honoured it.'],
['👑','Kingdoms','Uganda has several traditional kingdoms, among them Buganda, Bunyoro, Busoga and Toro.'],
['⛪','Namugongo','Every 3 June, pilgrims gather at Namugongo to remember the Uganda Martyrs.'],
['🛕','Baha’i Temple','Kampala has the only Baha’i temple in Africa, on Kikaaya Hill.'],
['🏁','First leaders','At independence Milton Obote was prime minister. Kabaka Mutesa II became the first president in 1963.'],
['🏃','Joshua Cheptegei','Runner Joshua Cheptegei from Uganda has set world records and won Olympic gold.'],
['🎓','Makerere','Makerere University began in 1922 and is one of the oldest universities in Africa.'],
['⚡','Power from the Nile','Dams on the Nile at Jinja make electricity for homes and businesses.'],
['👧','Young country','Uganda has one of the youngest populations on Earth, with most people under 25.']);
COLS.roman.c.push(
['🔥','Rome burns','In AD 64 a great fire burned much of Rome for days. Emperor Nero was emperor at the time.'],
['🌋','Vesuvius','In AD 79 Mount Vesuvius buried the towns of Pompeii and Herculaneum in ash.'],
['🧱','Hadrian’s Wall','From AD 122 Romans built a wall about 117 kilometres long across northern Britain.'],
['🌐','Trajan','Under Emperor Trajan the empire grew to its biggest size, soon after AD 100.'],
['📖','Marcus Aurelius','Emperor Marcus Aurelius wrote Meditations, a book of his thoughts on being calm and fair.'],
['✝️','Constantine','Emperor Constantine ended the punishment of Christians and in AD 330 made Constantinople a new capital.'],
['⚖️','Twelve Tables','Around 450 BC Romans wrote their laws on twelve tables so everyone could read them.'],
['🏛️','The Senate','The Senate was a council of leading citizens that advised Rome’s leaders.'],
['⛓️','Spartacus','In 73 BC a gladiator named Spartacus led a huge revolt of enslaved people.'],
['🛡️','Legions','A Roman legion had about 5,000 soldiers. They also built roads, bridges and forts.'],
['🚢','Actium','In 31 BC Octavian beat Antony and Cleopatra at sea. He soon became Augustus.'],
['🕊️','Pax Romana','The Pax Romana was about 200 years of peace across most of the empire, starting with Augustus.'],
['🩺','Galen','Galen, a doctor in Rome, studied how bodies work. Doctors followed his ideas for over 1,000 years.'],
['📚','Pliny the Elder','Pliny wrote Natural History, 37 books about nature. He died after sailing to see Vesuvius erupt.'],
['🧭','Road map','A long scroll map, the Peutinger Map, shows Roman roads and towns across the empire.'],
['🌉','Arches','Romans used arches to build strong bridges, aqueducts and buildings that still stand.'],
['🚰','Cloaca Maxima','The Cloaca Maxima was one of the first great sewers. Parts of it are still used.'],
['🛁','Roman baths','Romans heated bath floors with hot air from a furnace below. This was called a hypocaust.'],
['🏥','Army hospitals','The Roman army built hospitals for its soldiers and trained doctors to treat them.'],
['🗣️','Latin','Latin became Italian, French, Spanish, Portuguese and Romanian.'],
['📰','Daily news','The Acta Diurna were daily notices posted in Rome. They were like an early newspaper.'],
['📏','Milestones','Roman roads had stone markers for distance. The word mile comes from a thousand paces.'],
['🐎','Circus Maximus','Chariots raced at the Circus Maximus, which held well over 100,000 fans.'],
['🪙','Denarius','The denarius was a Roman silver coin. Old British pennies were written d. because of it.'],
['🌊','Our Sea','Romans called the Mediterranean Mare Nostrum, which means our sea.'],
['🏺','Carthage','Rome destroyed Carthage in 146 BC. Later it rebuilt the city as a Roman one.'],
['🏝️','Britannia','Emperor Claudius invaded Britain in AD 43 and Rome ruled it for about 400 years.'],
['📐','Vitruvius','Vitruvius, a Roman architect, wrote ten books about how to build well.']);
COLS.samurai.c.push(
['⛩️','Shinto','Shinto is Japan’s old faith. Its shrines are marked by red torii gates.'],
['🏯','Himeji Castle','Himeji Castle, built in the early 1600s, is white like a bird and still stands today.'],
['🗾','Four main islands','Japan’s four biggest islands are Honshu, Hokkaido, Kyushu and Shikoku.'],
['🌸','Cherry blossom','Cherry trees flower for only a short time. Families picnic under them in a custom called hanami.'],
['🏙️','Tokyo','Tokyo was once called Edo. The Tokugawa shoguns ruled from there.'],
['⛩️','Kyoto','Kyoto was Japan’s capital for over 1,000 years, from 794 until 1868.'],
['🗡️','The katana','Swordsmiths hammered and folded steel to make the strong, curved blade of the samurai.'],
['🥋','Bushido','Bushido, the way of the warrior, taught loyalty, courage and honour.'],
['🥷','Ninja','Ninja were secret spies and scouts in old Japan, trained to move quietly.'],
['🤼','Sumo','Sumo is Japan’s national sport. Its rules and rituals are hundreds of years old.'],
['🥋','Judo','Judo was created by Kano Jigoro in 1882. It became an Olympic sport in 1964.'],
['🌳','Bonsai','A bonsai is a tree kept tiny by careful pruning and care for many years.'],
['🍵','Tea ceremony','The Japanese tea ceremony turns making tea into a calm, careful art.'],
['📜','Haiku','A haiku has three lines of 5, 7 and 5 sounds. Matsuo Basho was its great master.'],
['🦢','Origami','Origami is the art of folding paper into shapes, such as a crane.'],
['🌊','Hokusai','Around 1831 Hokusai painted The Great Wave, one of the most famous pictures in the world.'],
['📚','Manga','Manga are Japanese comics. They are read from right to left.'],
['🛕','Horyu-ji','Horyu-ji, near Nara, is among the oldest wooden buildings in the world, about 1,300 years old.'],
['⚛️','Hideki Yukawa','In 1949 Hideki Yukawa became the first Japanese person to win a Nobel Prize, for physics.'],
['🧬','Shinya Yamanaka','Shinya Yamanaka won a Nobel Prize in 2012 for turning ordinary cells back into stem cells.'],
['🍜','Instant noodles','Momofuku Ando invented instant noodles in 1958.'],
['🎮','Nintendo','Nintendo began in 1889 making playing cards, long before video games.'],
['🤖','ASIMO','Honda built ASIMO, a robot that could walk, run and climb stairs.'],
['🌋','Mount Fuji','Mount Fuji is a volcano. It last erupted in 1707.'],
['🔥','Many volcanoes','Japan has over 100 active volcanoes, because several of Earth’s plates meet there.'],
['🌅','Nihon','Nihon, Japan’s own name for itself, means origin of the sun. That is why it is the Land of the Rising Sun.'],
['🚂','Meiji era','After 1868 Japan built schools, factories and railways. The first railway opened in 1872.'],
['🍣','Sushi','Sushi began as a way to keep fish fresh by packing it in rice.']);
COLS.atlantis.c.push(
['🐠','Clownfish','Clownfish live safely among the stinging arms of sea anemones.'],
['🪸','Coral reefs','Coral reefs cover very little of the sea floor, yet about a quarter of sea life lives on them.'],
['🐳','Humpback song','Male humpback whales sing long songs that can travel far through the water.'],
['🦦','Sea otters','Sea otters often hold paws while they sleep so they do not drift apart.'],
['🐴','Seahorse','The male seahorse carries the babies in a pouch until they are born.'],
['🐚','Hermit crab','A hermit crab lives in an empty shell and swaps to a bigger one as it grows.'],
['⭐','Starfish','A starfish has no brain and can grow back an arm it has lost.'],
['🦐','Mantis shrimp','The mantis shrimp punches so fast it can crack a shell.'],
['🐡','Pufferfish','A pufferfish swallows water to puff up into a ball when it is scared.'],
['🦈','Whale shark','The whale shark is the biggest fish in the sea. It is harmless and eats tiny plankton.'],
['⚡','Electric eel','The electric eel lives in rivers and can give a shock strong enough to stun its prey.'],
['🐟','Salmon','Salmon swim from the sea up rivers, even leaping waterfalls, to lay their eggs.'],
['🐊','Saltwater crocodile','The saltwater crocodile is the biggest reptile alive today.'],
['🐧','Penguins','Penguins cannot fly, but their wings work like flippers and they swim very fast.'],
['🦑','Cuttlefish','A cuttlefish can change colour in a blink to hide or to talk to others.'],
['🐟','Flying fish','Flying fish leap out of the water and glide on their wide fins to escape danger.'],
['🦄','Narwhal','A narwhal’s long spiral tusk is really a tooth.'],
['🏝️','Great Barrier Reef','The Great Barrier Reef off Australia is about 2,300 kilometres long and can be seen from space.'],
['🌊','Waves','Wind makes most ocean waves. Underwater earthquakes make giant waves called tsunamis.'],
['🧊','Icebergs','About nine tenths of an iceberg is hidden under the water.'],
['☁️','Water cycle','The Sun warms the sea, water rises as vapour, forms clouds and falls again as rain.'],
['🚰','Fresh water','Only about 3 out of every 100 parts of Earth’s water are fresh, and most of that is frozen.'],
['🧪','H2O','A water molecule has two hydrogen atoms and one oxygen atom. That is why water is H2O.'],
['🌡️','Freeze and boil','Pure water freezes at 0 degrees Celsius and boils at 100 degrees at sea level.'],
['🧭','Ocean currents','The Gulf Stream carries warm water across the Atlantic and keeps parts of Europe mild.'],
['✨','Glowing waves','Tiny plankton can make the sea glow blue when the water is disturbed at night.'],
['🦪','Pearls','An oyster makes a pearl by coating a tiny irritating grain with layers of shiny nacre.'],
['🚢','Titanic','The wreck of the Titanic lies about 3,800 metres deep on the Atlantic sea floor.']);
COLS.jungle.c.push(
['🦎','Chameleon','A chameleon’s eyes move on their own, so it can look two ways at once.'],
['🐘','Forest elephants','Forest elephants are smaller than savanna elephants and spread tree seeds across the forest.'],
['🦧','Orangutans','Orangutan means person of the forest. They build a new leafy nest each night.'],
['🐆','Okapi','The okapi looks like a zebra-legged giraffe relative and lives in the Congo rainforest.'],
['🦋','Blue morpho','A blue morpho butterfly’s wings look blue because of tiny scales that bend light.'],
['🐅','Tigers','Tigers are the biggest wild cats. Each one has its own pattern of stripes.'],
['🦚','Peacock','Only male peafowl have the big fan of feathers, used to impress a mate.'],
['🐊','Caiman','Caimans are cousins of alligators and live in the rivers of South America.'],
['🕷️','Giant spiders','The goliath birdeater is one of the biggest spiders, with legs as wide as a dinner plate.'],
['🐜','Army ants','Army ants have no nest. Millions march together and move on every few days.'],
['🌺','Rafflesia','The rafflesia in Asian rainforests has the biggest single flower, over a metre wide.'],
['🌿','Medicine plants','Many medicines come from rainforest plants, such as one that helps treat malaria.'],
['🍫','Cacao','Chocolate comes from the seeds of the cacao tree, which grows in rainforests.'],
['🍌','Bananas','Wild bananas first grew in the forests of south-east Asia and Africa.'],
['🪵','Giant trees','Some rainforest trees grow over 60 metres tall, higher than a 15-storey building.'],
['🌧️','Rain','Some rainforests get over 2,000 millimetres of rain a year, enough to cover a door.'],
['🌬️','Making rain','Trees release water vapour from their leaves, which helps form rain clouds.'],
['🦠','Fungi','Fungi on the forest floor break down fallen leaves and feed the soil.'],
['🐢','River turtles','The giant river turtle of the Amazon lays its eggs on sandy banks each dry season.'],
['🐬','River dolphins','The Amazon river dolphin can be pink, and it can turn its head to look around.'],
['🦅','Harpy eagle','The harpy eagle has talons as big as a bear’s claws and hunts sloths and monkeys.'],
['🦇','Bats','Bats help the forest by spreading seeds and pollen as they feed at night.'],
['🐝','Bees','Bees visit flowers and carry pollen, which helps fruits to grow.'],
['🦍','Silverback','A silverback gorilla can weigh about 160 kilograms and eats mainly plants.'],
['🐒','Colobus monkeys','Colobus monkeys of Uganda have long white tails and no thumbs.'],
['🦜','Grey parrot','The African grey parrot is a clever bird that can learn many words.'],
['🌍','Congo Basin','The Congo Basin holds the second biggest rainforest on Earth, after the Amazon.'],
['🌎','Amazon','The Amazon rainforest covers parts of nine countries and has the biggest river by volume.'],
['🌱','Saving forests','Planting trees and protecting old forests helps animals, rain and the climate.'],
['🔢','Counting species','Scientists have named over a million animal kinds, and many rainforest ones are still unknown.']);
COLS.astral.c.push(
['🌙','The Moon','The Moon is about a quarter of Earth’s width, and its pull makes ocean tides.'],
['🌑','Phases','The Moon’s phases change over about 29.5 days as we see more or less of its sunny side.'],
['🌘','Eclipses','A solar eclipse happens when the Moon passes between the Sun and Earth.'],
['🚀','First on the Moon','Neil Armstrong and Buzz Aldrin walked on the Moon in 1969.'],
['🛰️','Sputnik','In 1957 the Soviet Union launched Sputnik, the first satellite to circle Earth.'],
['👩‍🚀','First person in space','Yuri Gagarin became the first person in space in 1961.'],
['🛸','ISS','The International Space Station circles Earth about every 90 minutes.'],
['🔭','Telescopes','Galileo used a telescope in 1610 to see the moons of Jupiter.'],
['🌌','Milky Way','Our galaxy, the Milky Way, has hundreds of billions of stars.'],
['🌠','Shooting stars','A shooting star is a tiny space rock burning up as it enters our air.'],
['☄️','Comets','A comet is a ball of ice and dust that grows a glowing tail near the Sun.'],
['🪨','Asteroids','Most asteroids orbit the Sun between Mars and Jupiter.'],
['🌕','Pluto','Pluto was called a planet until 2006, when it became a dwarf planet.'],
['🕳️','Black holes','A black hole pulls so strongly that even light cannot escape.'],
['⭐','North Star','Polaris, the North Star, stays almost still in the sky, so travellers use it to find north.'],
['♈','Constellations','Constellations are star patterns, such as Orion and the Great Bear.'],
['🌟','Star colours','Blue stars are hotter than red stars.'],
['💥','Supernova','When a huge star runs out of fuel it can explode as a supernova.'],
['🌞','Sun’s age','The Sun is about 4.6 billion years old, and has billions of years left.'],
['🔥','Sun’s heat','The surface of the Sun is about 5,500 degrees Celsius.'],
['🌈','Light colours','Sunlight looks white but contains all the colours of the rainbow.'],
['🏜️','Mars rovers','Robot rovers have driven on Mars and sent back pictures.'],
['🪐','Titan','Titan, a moon of Saturn, has thick air and lakes of liquid methane.'],
['💧','Europa','Jupiter’s moon Europa has an ocean of water under its icy shell.'],
['🌋','Io','Io, a moon of Jupiter, has the most active volcanoes in the solar system.'],
['🕰️','Day and year','A day is Earth spinning once, and a year is Earth circling the Sun once.'],
['🧲','Magnetic Earth','Earth acts like a giant magnet and its field shields us from harmful particles.'],
['🌌','Universe age','The universe is about 13.8 billion years old.'],
['🔢','Zero gravity','Astronauts float on the space station because they are falling around Earth, not because gravity is gone.'],
['🌍','Seen from space','From space, Earth looks like a blue marble, because oceans cover most of it.']);
COLS.ice.c.push(
['🔨','Mjölnir','Thor’s hammer Mjölnir always came back to his hand after being thrown.'],
['🐺','Fenrir','Fenrir was a giant wolf in Norse stories. The gods bound him with a magic ribbon.'],
['🐍','Midgard Serpent','In Norse stories a huge sea serpent circled the world and bit its own tail.'],
['🌈','Bifröst','Bifröst was a burning rainbow bridge between the world of people and the gods.'],
['🛡️','Valkyries','Valkyries were warrior maidens who chose heroes to join Odin in Valhalla.'],
['🐴','Sleipnir','Odin rode Sleipnir, a horse with eight legs.'],
['🐦‍⬛','Huginn and Muninn','Odin’s two ravens flew the world each day and told him what they saw.'],
['🌿','Freya and Frigg','Friday is named after Freya or Frigg, a Norse goddess.'],
['🪓','Vikings','Vikings were sailors, farmers and traders from Norway, Sweden and Denmark.'],
['🏴','Leif Eriksson','Leif Eriksson sailed from Greenland to North America around the year 1000.'],
['🏘️','Iceland','Vikings settled Iceland around 870. Its parliament, the Althing, began in 930.'],
['🌋','Fire and ice','Iceland has both glaciers and volcanoes. Hot springs heat many of its homes.'],
['♨️','Geysers','A geyser shoots hot water into the air. The word geyser comes from Iceland.'],
['🐧','Penguins','Emperor penguins huddle together in Antarctica to stay warm.'],
['🦭','Seals','Seals have a thick layer of fat called blubber to keep warm in icy water.'],
['🦌','Reindeer','Reindeer grow new antlers each year. Both males and females have them.'],
['🐺','Arctic wolf','Arctic wolves have thick white fur, and live in the far north where it stays cold.'],
['🦊','Arctic fox','The Arctic fox changes from brown to white fur to blend into the snow.'],
['🧭','North Pole','The North Pole is in the Arctic Ocean, on drifting sea ice.'],
['🧊','Antarctica','Antarctica is the coldest, windiest and driest continent. Almost all of it is covered in ice.'],
['🌡️','Coldest place','The coldest temperature measured on Earth was about minus 89 degrees Celsius in Antarctica.'],
['❄️','Snow is air','Fresh snow is mostly air, which is why it is soft and keeps things warm.'],
['🏔️','Avalanche','An avalanche happens when a layer of snow slides down a mountain.'],
['🌊','Sea ice','Sea ice is frozen seawater. It melts and re-forms with the seasons.'],
['🫧','Ice cores','Scientists drill ice cores to read tiny air bubbles from thousands of years ago.'],
['🌏','Warming','As Earth warms, glaciers and sea ice are melting.'],
['⛷️','Skiing','Skiing began thousands of years ago as a way to travel over snow in Scandinavia.'],
['🛷','Sledge dogs','Huskies pulled sledges across the Arctic and Antarctic for travellers.'],
['🔢','Runes as letters','Each rune stood for a sound and had a name, like fehu for wealth.'],
['🔥','Midwinter','Norse peoples held a midwinter feast called Yule, which gave us the word.']);
COLS.cyber.c.push(
['⌨️','Keyboard','The QWERTY keyboard layout comes from typewriters of the 1870s.'],
['🖱️','First mouse','The first computer mouse, built in the 1960s, was made of wood.'],
['💾','Floppy disk','A floppy disk held about 1.4 megabytes, less than a single photo from a phone today.'],
['📏','Bytes','A kilobyte is about 1,000 bytes and a megabyte is about 1,000 kilobytes.'],
['🧠','Processor','A modern processor does billions of tiny steps every second.'],
['⚙️','Babbage','In the 1830s Charles Babbage designed a mechanical computer, but it was never finished in his lifetime.'],
['🔑','Passwords','A long password made of several words is harder to guess than a short one.'],
['📧','First email','Ray Tomlinson sent the first email between computers in 1971 and chose the @ sign.'],
['🌐','Internet and Web','The internet is the network of cables and machines. The Web is the pages we visit on it.'],
['🔎','Search','Google began in 1998 as a search engine built by two students.'],
['📶','Wi-Fi','Wi-Fi sends information through the air using radio waves.'],
['🛰️','GPS','Your phone finds where you are by listening to signals from at least four satellites.'],
['📈','Moore’s law','For many years the number of transistors on a chip doubled about every two years.'],
['🧩','Algorithm','An algorithm is a step-by-step set of instructions, like a recipe.'],
['🐍','Python','The Python programming language is named after the comedy group Monty Python.'],
['📱','First iPhone','The first iPhone came out in 2007.'],
['🕹️','First console','The Magnavox Odyssey of 1972 was the first home video game console.'],
['🧱','Tetris','Alexey Pajitnov made Tetris in 1984 in the Soviet Union.'],
['🔲','Pixels','Every picture on a screen is made of tiny dots called pixels.'],
['🎨','RGB','Screens mix red, green and blue light to make every other colour.'],
['🔊','Digital sound','A song on a computer is stored as a long list of numbers.'],
['☁️','The cloud','The cloud means files kept on computers in faraway buildings called data centres.'],
['🔐','Encryption','Encryption scrambles a message so only the right person can read it.'],
['🦠','Viruses','A computer virus is a harmful program that copies itself. Updates help protect against them.'],
['🤝','Open source','Some programs are open source, which means anyone can read, share and improve them.'],
['👩‍🔬','Grace Hopper','Grace Hopper built one of the first tools that turned human-style words into computer code.'],
['🧑‍🔬','Alan Turing','Alan Turing helped break secret codes in World War II and imagined thinking machines.'],
['🔳','QR codes','QR codes were invented in Japan in 1994 and store data in black and white squares.'],
['🖨️','3D printing','A 3D printer builds an object layer by layer from a computer design.'],
['🌊','Sea cables','Most data between continents travels through cables laid on the sea floor.']);
COLS.gold.c.push(
['🏜️','Dunes','Wind piles sand into dunes, and some are taller than 100 metres.'],
['🌴','Oasis','An oasis is a place in the desert where water reaches the surface and plants grow.'],
['🍯','Dates','Date palms grow in oases and give sweet fruit that keeps well on long trips.'],
['🐫','One hump or two','The dromedary camel has one hump and the Bactrian camel has two.'],
['🦊','Fennec fox','The fennec fox has huge ears that help it lose heat in the hot desert.'],
['🦂','Scorpions','Desert scorpions glow a bright blue-green under ultraviolet light.'],
['🌙','Cold nights','Deserts can be very hot by day and cold at night, because there are few clouds to keep the heat.'],
['🏛️','Petra','Petra in Jordan is a city carved into rose-red rock by the Nabataeans.'],
['🎓','Al-Azhar','Al-Azhar in Cairo, founded around 970, is one of the oldest universities in the world.'],
['📚','Al-Qarawiyyin','Fatima al-Fihri founded al-Qarawiyyin in Fez in 859, a school still running today.'],
['🕌','Timbuktu','Timbuktu in Mali was a famous city of learning and trade, with thousands of old handwritten books.'],
['👑','Mansa Musa','In 1324 Mali’s king Mansa Musa travelled to Mecca with so much gold that prices changed on the way.'],
['🧂','Salt and gold','Camel caravans carried salt across the Sahara and traded it for gold.'],
['🔭','Star names','Many star names, like Altair and Aldebaran, come from Arabic.'],
['🧪','Arabic words','The words alcohol, alkali and alchemy come from Arabic.'],
['🩺','Ibn Sina','Around 1025 Ibn Sina wrote the Canon of Medicine, which doctors used for centuries.'],
['⚙️','Al-Jazari','Al-Jazari wrote about clever machines in 1206, including water clocks and pumps.'],
['🗺️','Al-Idrisi','In 1154 al-Idrisi made a world map for a king of Sicily, with south at the top.'],
['🧵','Silk','Silk comes from silkworm cocoons. It was first made in China and travelled the Silk Road.'],
['📄','Paper','Paper-making spread from China to the Arab world and then to Europe.'],
['🌶️','Spices','Pepper, cinnamon and cloves were once so precious that traders crossed deserts and seas for them.'],
['🛖','Caravanserai','A caravanserai was a roadside inn where traders and camels could rest safely.'],
['🏙️','Baghdad','Baghdad was founded in 762 and was built as a round city.'],
['🏰','Alhambra','The Alhambra, a palace in Granada, Spain, is famous for its carved patterns and gardens.'],
['🔷','Patterns','Islamic art uses repeating geometric patterns, which are built from careful maths.'],
['0️⃣','Zero','The Arabic word sifr, meaning empty, became our words zero and cipher.'],
['📐','Al-Battani','Around 900 al-Battani improved sine and cosine tables used in astronomy.'],
['🔬','Dark room','Ibn al-Haytham studied how light passes through a tiny hole into a dark room, an early camera.'],
['🐎','Arabian horse','The Arabian horse is one of the oldest horse breeds and is famous for its stamina.'],
['🔺','Great Pyramid','The Great Pyramid of Giza was built about 4,500 years ago for the pharaoh Khufu.']);
(function(){PRO.col=PRO.col||{};Object.keys(COLS).forEach(w=>{if(PRO.col[w]===undefined)PRO.col[w]=Math.min((PRO.ww||{})[w]||0,COLS[w].c.length)});LS.set('ms_pro',PRO)})();

function cW(){return WID||'roman'}
function cMeta(){const w=cW();return w==='elementa'?['⚛️','ELEMENT TABLE','ELEMENT','','','']:(COLS[w]||COLS.roman).m}
function cList(){const w=cW();return w==='elementa'?ELF():(COLS[w]||COLS.roman).c.map((c,i)=>[i+1,c[0],c[1],c[2]])}
function cN(){const w=cW();return w==='elementa'?(PRO.el||0):Math.min((PRO.col||{})[w]||0,cList().length)}
function cOv(){const m=cMeta(),o=document.createElement('div');o.className='elOv';if(m[3])o.style.cssText=`--ea:${m[3]};--e1:${m[4]};--e2:${m[5]}`;return o}
function elCard(i,isNew,bn){const E=cList()[i];if(!E)return;const m=cMeta(),o=cOv();o.innerHTML=`<div class="elC"><small>${isNew?m[0]+(bn?' BONUS ':' NEW ')+m[2]+' UNLOCKED':m[2]+' CARD'}</small><div class="elT"><i>${E[0]}</i><b>${E[1]}</b></div><h2>${E[2]}</h2><p>${E[3]}</p><button class="elX">${isNew?'NICE!':'CLOSE'}</button></div>`;document.body.appendChild(o);o.onclick=e=>{if(e.target===o||e.target.classList.contains('elX'))o.remove()}}
function elTable(){const n=cN(),L=cList(),m=cMeta(),o=cOv();o.innerHTML=`<div class="elC elTb"><small>${m[0]} ${m[1]}</small><h2>${n} / ${L.length} unlocked</h2><div class="elG">${L.map((E,i)=>`<button class="elK${i<n?' on':''}" data-ek="${i}"><i>${E[0]}</i><b>${i<n?E[1]:'?'}</b></button>`).join('')}</div><p class="elH">${n<L.length?'Win a match in this world to unlock the next card.':'🎉 Complete! You know them all.'}</p><button class="elX">CLOSE</button></div>`;document.body.appendChild(o);o.onclick=e=>{if(e.target===o||e.target.classList.contains('elX')){o.remove();return}const k=e.target.closest('[data-ek]');if(k&&+k.dataset.ek<cN()){o.remove();elCard(+k.dataset.ek,false)}}}
function elUnlock(bn){const w=cW(),n=cN(),L=cList();if(n>=L.length)return;if(w==='elementa')PRO.el=n+1;else{PRO.col=PRO.col||{};PRO.col[w]=n+1}const done=n+1===L.length;if(done)PRO.gems=(PRO.gems||0)+3;LS.set('ms_pro',PRO);const t=cMeta()[1];const aft=f=>{const h=window.__kxH;h&&h.then?Promise.race([h,new Promise(r=>setTimeout(r,25000))]).then(()=>setTimeout(f,600),()=>setTimeout(f,600)):f()};aft(()=>setTimeout(()=>elCard(n,true,bn),bn?300:500));if(done)aft(()=>setTimeout(()=>toast(`🎉 <b>${t} complete!</b><br><small>+3 💎</small>`),3200))}
function elBtnHtml(){const m=cMeta();return `<button class="elB" data-elt="1">${m[0]} ${m[1]} · ${cN()}/${cList().length}</button>`}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-elt]')){sfx&&sfx('click');elTable()}});
function TRI(i){const a=trSt(),b=CAMP[a.bi],pt=(ok,d,p)=>({ok,d,p}),cap=(v,n)=>Math.min(n,v),bs=r=>pt(bossDone(r),'Defeat the general of '+CAMP[r].n+' in Conquest',bossDone(r)?'done':'not yet'),
 bt=n=>pt(trN()>=n,'Win '+n+' Conquest battles',cap(trN(),n)+'/'+n),st=n=>pt(cTotal()>=n,'Earn '+n+' ⭐ in Conquest',cap(cTotal(),n)+'/'+n),mg=n=>pt(trMg()>=n,'Play '+n+' different mini games',cap(trMg(),n)+'/'+n),ml=(n,l)=>pt(trMl(l)>=n,'Reach mastery level '+l+' on '+n+' different mini games',cap(trMl(l),n)+'/'+n+' games'),
 wd=n=>pt(trWw()>=n,'Win '+n+' matches while another world (not Roman) is on',cap(trWw(),n)+'/'+n),tw=n=>pt(trTw()>=n,'Reach floor '+n+' in the ★ Endless Tower','best floor '+trTw()+'/'+n),dl=pt(!!PRO.dl,'Finish a Daily Strike',PRO.dl?'done':'not yet'),
 wn=n=>pt(trWn()>=n,'Clear '+n+' battles on your world maps',cap(trWn(),n)+'/'+n),wg=n=>pt(trWg()>=n,'Defeat '+n+' route general'+(n>1?'s':'')+' on world maps',cap(trWg(),n)+'/'+n),ws=n=>pt(trWs()>=n,'Earn '+n+' ⭐ on world maps',cap(trWs(),n)+'/'+n),wx=n=>pt(trWx()>=n,'Clear battles on '+n+' different world maps',cap(trWx(),n)+'/'+n),wc=n=>pt(trWd()>=n,'Conquer '+n+' world map'+(n>1?'s':'')+' (defeat its Supreme General)',cap(trWd(),n)+'/'+n);
 const pp=n=>pt(stampN()>=n,'Earn '+n+' Passport stamps (conquered region + 400 points in that world’s game)',cap(stampN(),n)+'/'+n);const T={3:[bt(2),mg(2)],4:[bs(0),mg(3)],5:[st(10),dl,wn(3)],6:[bs(1),mg(5),wn(8)],7:[ml(3,1),st(20),wg(1)],8:[bs(2),tw(5),ws(15)],9:[wd(3),ml(2,2),wx(2)],
 10:[pt(a.full>=1,'Three-star every battle in one Conquest region',`best region ⭐ ${a.f[a.bi]}/${b.nodes.length*3}`),wg(3)],
 11:[pt(a.m3>=3,'Reach mastery level 3 on 3 different mini games',`${Math.min(3,a.m3)}/3 games`),tw(10),wc(1),pp(WALL().length)],
 12:[pt(a.full>=2&&a.mx>=5,'Three-star every battle in 2 regions and reach mastery level 5 on a mini game',`${Math.min(2,a.full)}/2 regions · best mastery L${a.mx}/5`),tw(15),wc(2),pp(WALL().length)]}[i];
 return T?{ok:T.every(x=>x.ok),d:T.map(x=>x.d).join(' · '),p:T.map(x=>x.p).join(' · ')}:undefined}
function trOk(i){if(i<3||i>12)return true;try{return TRI(i).ok}catch(e){return false}}
const PXP=n=>135000+36000*n+4500*n*(n+1);
function pr(){if(rk()<12)return 0;let n=0;while(PRO.xp>=PXP(n+1))n++;return n}
/* v187 (1.8.7): STONE SUMS readability. Runes replaced by big colour+shape stones (red circle, gold square, cyan triangle) so they are easy to tell apart, and the timer is slower (50s start, 32s minimum). */
/* v186 (1.8.6): RANK XP x3. Everyone keeps all XP, coins, gems and items; rank now follows the new XP table. Rank rewards (and Imperator prestige rewards) for ranks a player no longer reaches by XP are unclaimed again, so they can be claimed when the rank is earned. Gems are paid once per highest rank (gm.rk), so no gem double-pay. Runs once (PRO.rv 8); an old backup restored later runs it again. */
let RXP3=null;
if((PRO.rv||0)<10){try{const OLD=[0,300,900,1800,3000,4800,7200,10200,14100,19200,25500,33000,45000],xo=OLD.reduce((a,v,i)=>PRO.xp>=v?i:a,0),xn=RANKS.reduce((a,r,i)=>PRO.xp>=r[1]?i:a,0);let np=0;while(PRO.xp>=PXP(np+1))np++;let reopened=0;PRO.rr=PRO.rr||{};reopened=Object.keys(PRO.rr).filter(k=>PRO.rr[k]).length+(PRO.pc||0);PRO.rr={};PRO.pc=0;RXP3={dropped:xo>xn,reopened,xp:PRO.xp};PRO.rv=10;LS.set('ms_pro',PRO)}catch(e){}}
if(RXP3&&(RXP3.dropped||RXP3.reopened)){setTimeout(()=>{try{const i=rk(),nx=i<12?RANKS[i+1]:['',PXP(pr()+1)],o=document.createElement('div');o.id='wnPop';o.innerHTML=`<div class="card"><h2>🎖️ Ranks are tougher now</h2><p>Every rank now needs <b>3× the XP</b>. You keep <b>all</b> your XP, coins, gems and items; only your rank follows the new table.</p><p>You are now <b>${RANKS[i][0]}</b> with <b>${Number(PRO.xp).toLocaleString('en-US')} XP</b>; next: <b>${nx[0]||'Prestige'}</b> at <b>${Number(nx[1]).toLocaleString('en-US')} XP</b>.</p>${RXP3.reopened?'<p>🎁 <b>Every rank reward has been reset.</b> Claim them again in Quests for each rank you hold.</p>':''}<button id="wnOk" style="width:100%">GOT IT</button></div>`;document.body.appendChild(o);o.querySelector('#wnOk').onclick=()=>o.remove();try{profUI()}catch(e){}}catch(e){}},1300)}
function trLine(i){const n=i+1;if(n<3||n>12||trOk(n))return'';const t=TRI(n);return`<div class="st">🎖️ TRIAL for ${RANKS[n][0]}: ${t.d} (${t.p})</div>`}
function prow(){const c=PRO.pc||0,n=c+1,ok=pr()>=n,r={c:cx(1000+250*n),inv:{tome:1,pack:1}},t=[`💰 ${r.c}`,`1× ${nmOf('tome')}`,`1× ${nmOf('pack')}`].join(' · ');return `<div class="card" style="margin:0;display:flex;align-items:center;gap:10px;border-color:var(--gold)"><div style="flex:1"><b>👑 IMPERATOR ${rom(n)}</b> · prestige<br><small>${PXP(n)} XP · ${t}</small></div><button data-pc="1" style="min-width:84px;padding:8px" ${ok?'':'disabled'}>${ok?'CLAIM':'🔒'}</button></div>`}
/* v27: prices are per item — bigger upgrades and stronger power-ups cost more, rank does not matter */
const PR=n=>Math.max(10,Math.round(n*2/5)*5);let FCON=0;const COINX=1.2,cx=n=>Math.max(1,Math.round(n*COINX*(FCON&&PRO.fc&&PRO.fc.dbl>Date.now()?2:1))),FZC=1440;
/* v33: Worlds runtime. Lives here (after PRO, PR, toast, tone, qEv exist) so worldsH is initialised before the Armory uses it. WORLDS itself stays in <head>. */
/* v148: one-time JUNGLE reset. Players who got Jungle Quest under the old rule (beat a Region 1 general) lose it unless they already have 50 map stars; they must earn it again with 50 stars (see jglCheck). */
try{if(!PRO.jgl50){PRO.jgl50=1;const _js=Object.values(PRO.wm||{}).reduce((t,m)=>t+Object.values((m&&m.s)||{}).reduce((x,y)=>x+(+y||0),0),0);PRO.own=PRO.own||{};if(PRO.own['wd:jungle']&&_js<50){delete PRO.own['wd:jungle'];if(PRO.wd==='jungle')PRO.wd='';if(PRO.pv&&PRO.pv.w==='jungle')delete PRO.pv;LS.set('ms_pro',PRO)}else LS.set('ms_pro',PRO)}}catch(e){}
const WID=PRO.wd&&WORLDS[PRO.wd]&&(PRO.own['wd:'+PRO.wd]||(PRO.pv&&PRO.pv.w===PRO.wd))?PRO.wd:'';
{const hc=document.documentElement;[...hc.classList].filter(x=>/^wd-/.test(x)&&x!=='wd-'+WID).forEach(x=>hc.classList.remove(x));if(WID)hc.classList.add('wd-'+WID)}
if(PRO.pv&&!PRO.pv.done){const c=document.createElement('button');c.id='pvChip';c.textContent='👁 PREVIEW · win or lose one solo match · tap to leave';c.onclick=()=>{PRO.wd=PRO.pv.back||'';delete PRO.pv;LS.set('ms_pro',PRO);location.reload()};document.body.appendChild(c)}
if(PRO.wn179){delete PRO.wn179;LS.set('ms_pro',PRO);setTimeout(()=>{const o=document.createElement('div');o.id='wnPop';o.innerHTML=`<div class=\"card\"><h2>🛂 Passport Restored</h2><p>Nothing you earned is lost. Your conquered regions and mini game mastery all count toward your stamps.</p><p>A stamp needs a <b>conquered region</b> plus <b>${STAMP_PTS} mastery points</b> in that world’s own game. Tap your Passport to see what each stamp still needs.</p><button id=\"wnOk\" style=\"width:100%\">GOT IT</button></div>`;document.body.appendChild(o);o.querySelector('#wnOk').onclick=()=>o.remove()},1200)}
if(PRO.wn7){const w7=PRO.wn7;delete PRO.wn7;LS.set('ms_pro',PRO);setTimeout(()=>{const o=document.createElement('div');o.id='wnPop';const ls=(w7.lost||[]).map(w=>WORLDS[w]?WORLDS[w].e+' '+WORLDS[w].n:'').filter(Boolean);
 o.innerHTML=`<div class="card"><h2>💎 Preventing inflation</h2><p>To stop gems losing their value, every player's gems were <b>cut in half</b>${w7.from?`: <b>${w7.from} → ${w7.to} 💎</b>`:''}. Your coins and XP are safe.</p><p>Every world except Roman now needs a <b>rank</b>, and your 🛂 <b>Passport</b> grows when you <b>conquer a region</b> in a world.${ls.length?` The worlds you had bought were removed: <b>${ls.join(', ')}</b>.`:''}</p><button id="wnOk" style="width:100%">GOT IT</button></div>`;document.body.appendChild(o);o.querySelector('#wnOk').onclick=()=>o.remove()},900)}
{const wm=WORLDS[WID]&&WORLDS[WID].mus;if(wm){const a=new Audio(`audio/theme_${wm}.mp3`);a.loop=true;M.theme=a;applyVol()}}
const LX=(()=>{const W=WID&&WORLDS[WID];if(!W||!W.lex)return null;const map={},esc=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),
  up=x=>x.toUpperCase(),cf=x=>x[0].toUpperCase()+x.slice(1),te=x=>x.replace(/\b[a-z]/g,c=>c.toUpperCase()),tt=x=>te(x).replace(/ (Of|The|To|And|A)\b/g,m=>m.toLowerCase());
 W.lex.forEach(([a,b])=>[[a,b],[cf(a),cf(b)],[up(a),up(b)],[te(a),te(b)],[tt(a),tt(b)]].forEach(([k,v])=>{map[k]=v}));
 const keys=Object.keys(map).sort((x,y)=>y.length-x.length),em={};(W.emo||[]).forEach(([a,b])=>{em[a]=b});
 const ek=Object.keys(em).sort((x,y)=>y.length-x.length);
 return{map,em,re:new RegExp('\\b(?:'+keys.map(k=>esc(k)+(/\w$/.test(k)?'\\b':'')).join('|')+')','g'),ere:ek.length?new RegExp(ek.map(esc).join('|'),'g'):null}})();
const lexStr=t=>{if(!LX)return t;let r=t.replace(LX.re,m=>LX.map[m]);if(LX.ere)r=r.replace(LX.ere,m=>LX.em[m]);return r};
function lexNode(n){if(n.nodeType===3){const p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)||(p.closest&&p.closest('[data-nx]')))return;const v=n.nodeValue,r=lexStr(v);if(r!==v)n.nodeValue=r;return}
 if(n.nodeType!==1||/^(SCRIPT|STYLE)$/.test(n.nodeName)||n.closest&&n.closest('[data-nx]'))return;
 for(const at of['title','aria-label']){const v=n.getAttribute(at);if(v){const r=lexStr(v);if(r!==v)n.setAttribute(at,r)}}
 for(let c=n.firstChild;c;c=c.nextSibling)lexNode(c)}
if(LX){lexNode(document.body);document.title=lexStr(document.title);
 new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')lexNode(m.target);else m.addedNodes.forEach(lexNode)}}).observe(document.body,{childList:true,characterData:true,subtree:true})}
const worldsH=(card,h2,bt)=>'<div data-nx="1">'+h2('🌍 WORLDS · same game, new look')+ppHtml()+'<div class="pvl">👁 Free previews left: '+pvLeft()+' / 3</div>'+Object.keys(WORLDS).map(id=>{const W=WORLDS[id],own=id==='roman'||PRO.own['wd:'+id],on=(WID||'roman')===id;
 return card(W.e,W.n,W.d+(own?'':W.lock?'<br><small class="jglLock">🔒 Earn \u2b50 '+Math.min(jglStars(),JGL_NEED)+'/'+JGL_NEED+' map stars to unlock · free</small>':!W.gem?'':'<br><small>🔒 '+RANKS[W.rk][0]+(W.st?' · 🛂 '+W.st+' stamp'+(W.st>1?'s':''):'')+' · 💎 '+W.gem+(rk()>=W.rk&&stampN()>=(W.st||0)?' · ✨ ready':'')+'</small>'),`<div class="wbs"><button data-wd="${id}" ${bt} ${on?'disabled':''}>${on?'✓ ON':own?'EQUIP':W.lock?'🔒 LOCKED':W.gem?(rk()<W.rk?'🔒 '+RANKS[W.rk][0]:stampN()<(W.st||0)?'🛂 '+stampN()+'/'+W.st:'💎 '+W.gem):'💰 '+PR(W.price)}</button>${!own&&W.gem&&rk()>=W.rk&&!PRO.pv&&pvLeft()>0&&!(PRO.pvd||{})[id]?`<button data-pv="${id}" ${bt} class="wtry">👁 TRY</button>`:''}</div>`)}).join('')+'</div>';
shopOn(e=>{const pv=e.target.closest('[data-pv]');if(pv){const w=pv.dataset.pv,V=WORLDS[w];if(!V||PRO.own['wd:'+w]||(PRO.pvd||{})[w]||PRO.pv||(V.gem&&rk()<V.rk))return;if(pvLeft()<=0){tone(150,.2,'square');toast('👁 <b>No previews left</b><br><small>You used all 3 free previews</small>');return}PRO.pvd=PRO.pvd||{};PRO.pvd[w]=1;PRO.pv={w,back:PRO.wd||'',t:Date.now()};PRO.wd=w;LS.set('ms_pro',PRO);toast(`${V.e} <b data-nx="1">${V.n}</b><br><small>Free one-match preview…</small>`);setTimeout(()=>location.reload(),700);return}const b=e.target.closest('[data-wd]');if(!b||b.disabled)return;const id=b.dataset.wd,W=WORLDS[id];if(!W)return;
 if(W.lock&&!PRO.own['wd:'+id]){tone(150,.2,'square');toast('🔒 <b>'+W.n+'</b><br><small>Earn '+JGL_NEED+' \u2b50 map stars (you have '+jglStars()+') to unlock it. It is free.</small>');return}if(W.gem&&!PRO.own['wd:'+id]){if(rk()<W.rk){tone(150,.2,'square');toast('🔒 <b>'+W.n+'</b><br><small>Reach rank '+RANKS[W.rk][0]+' first</small>');return}if(stampN()<(W.st||0)){tone(150,.2,'square');toast('🛂 <b>'+W.n+'</b><br><small>'+(W.st===1?'Earn your first stamp: conquer a World Map region (defeat its Supreme General) and earn 400 points in that world’s game':'Earn '+(W.st-stampN())+' more stamp'+(W.st-stampN()>1?'s':'')+' first ('+stampN()+'/'+W.st+'): each needs a conquered region plus 400 points in that world’s game')+'</small>');return}if((PRO.gems||0)<W.gem){tone(150,.2,'square');toast('Not Enough Gems 💎<br><small>'+W.gem+' needed · you have '+(PRO.gems||0)+'</small>');return}PRO.gems-=W.gem;PRO.own['wd:'+id]=1;if(id==='astral'){PRO.own['ks:astral']=1;PRO.ks='astral'}if(id==='atlantis'){PRO.own['ks:atlantis']=1;PRO.ks='atlantis'}qEv('buy');tone(660,.1,'triangle')}else if(id!=='roman'&&!PRO.own['wd:'+id]){const pr=PR(W.price);if(PRO.gold<pr){tone(150,.2,'square');toast('Not Enough Gold');return}PRO.gold-=pr;PRO.own['wd:'+id]=1;qEv('buy');tone(660,.1,'triangle')}
 delete PRO.pv;PRO.wd=id==='roman'?'':id;LS.set('ms_pro',PRO);toast(`${W.e} <b data-nx="1">${W.n}</b><br><small>Switching world…</small>`);setTimeout(()=>location.reload(),700)});
const KSC={robot:'#7fd0ff',skull:'#c9c9d6',dragon:'#ff7a2a',alien:'#6dff9a',buganda:'#f2c94c',gold:'#ffb83a',astral:'#b48cff',atlantis:'#3df2e0',cyber:'#19f2ff',samurai:'#ff4a3a',ice:'#8fdcff',crystal:'#b48cff',virus:'#7dff3a',mainframe:'#19f2ff',oni:'#e0281a',tengu:'#d94a3a',yeti:'#bfe8ff',frostgiant:'#7fc8ff',elephant:'#9a8a6a',drumlord:'#e8b04a',djinn:'#7a5cff',scorpion:'#ff9a3c',jungle:'#8be04a',stampede:'#d8a040'},THC={azure:'#5db7ff',emerald:'#4fd68a',tyrian:'#c77dff',crimson:'#ff6b5e',sunset:'#ffa24a',onyx:'#cfd6dd',imperial:'#ffd84a'};
const SKC=k=>{const f=k.slice(0,2),v=k.slice(3);return f==='ps'?(PSK[v]||[])[1]:f==='ks'?KSC[v]:f==='th'?THC[v]:''};
function skSplash(em,col,name,sub){const lite=/ARENA/i.test(sub||'');document.querySelectorAll('.skS.hero').forEach(x=>x.remove());const e=document.createElement('div');e.className='skS hero'+(lite?' lite':'');e.style.setProperty('--sk',col||'#ffd27a');const im=/^(img\/|data:)/.test(em);e.innerHTML=`<div class="skF${im?'':' em'}">${im?`<img src="${em}" alt="" onerror="this.parentNode.classList.add('em');this.replaceWith(Object.assign(document.createElement('span'),{textContent:'🛡️'}))">`:`<span>${em}</span>`}</div><div class="skN">${name||''}</div><div class="skT">${sub||''}</div>`;e.onclick=()=>e.remove();document.body.appendChild(e);setTimeout(()=>e.remove(),lite?1900:2900);try{burst(im?['✨','⭐']:[em,'✨'],16)}catch(x){}tone(523,.15,'triangle');setTimeout(()=>tone(784,.25,'triangle'),140)}
const ACH={first:['🏆','FIRST BLOOD','Win your first match'],sniper:['🎯','SNIPER','First-try critical hit'],streak3:['🔥','ON FIRE','3-win combo'],unstop:['⚡','UNSTOPPABLE','5-win combo'],boss:['👹','BOSS BREAKER','Beat Kiraxo in Boss Phase'],comeback:['😤','COMEBACK KID','Win a Desperation round (2 players)'],daily3:['📅','HABIT FORMED','3-day Daily streak']};

// ---- v12: Conquest Map ----
ACH.conq=['🗺️','CONQUEROR','Defeat Kiraxo on the Conquest Map'];
// node: [name, target score, rules {hi range, a attempts delta, mut, head AI head start}, opponent]
// v109: EIGHT regions. `need` = total ⭐ needed (on top of beating the previous general), about 80% of the max of every earlier region, so winning alone stalls: players must go back and earn the goal star. `rw` = reward tier for coins/XP (kept below the region index so the economy stays tight).
// Gaul, Egypt and Carthage keep their indexes (rank trials point at regions 0, 1, 2). Rome stays last: Kiraxo is still the final boss.
const CAMP=[
 {id:'gaul',n:'GAUL',e:'🌲',d:'Easy',pers:'Calculator',need:0,rw:0,twist:'Dark forests. Standard rules, a gentle start.',
  gen:{n:'CHIEF ASANTORIX',s:'ASANTORIX',ly:1,tr:'ambush',trd:'Ambush — he starts 10 points ahead and gets a full set of swings in the shield phase.'},
  win:['🪓 The forest takes another Roman.','🐗 Run back to your walls!','🔥 Gaul does not kneel.'],lose:['😠 Lucky strike, Roman.','🪓 The forest remembers…','😤 This is not over.'],
  nodes:[['Forest Ambush',15,{},'SCOUT ELIJAHRIX'],['River Crossing',20,{hi:12},'RAIDER IMRANIX'],['Druid Grove',25,{mut:'jack'},'DRUID SHANITEA'],['Hillfort Siege',30,{a:-1,head:5},'CHIEF KIRABIX'],['Asantorix’ Stronghold',40,{},'CHIEF ASANTORIX']]},
 {id:'egypt',n:'EGYPT',e:'🏜️',d:'Medium',pers:'Psycho',need:12,rw:1,dx:{hi:15,att:3,acc:.7},twist:'Desert sands. Tighter range (1–15) and only 3 attempts.',
  gen:{n:'PHARAOH KIRABOTEP',s:'KIRABOTEP',ly:1,tr:'sand',trd:'Sandstorm — your temperature hint vanishes every 3rd round, even inside the shield phase.'},
  win:['🏺 The sands bury all who dare.','🐍 The gods are not on your side.','☀️ Ra blinds you, Roman.'],lose:['😒 Even the Nile floods…','🏺 A fluke, mortal.','👁️ The pharaoh sees all… still.'],
  nodes:[['Nile Delta',25,{},'SCRIBE SHANITARI'],['Oasis Raid',30,{mut:'rush'},'NOMAD IMRANKHET'],['Sandstorm Pass',30,{hi:12},'SCOUT ELIJAMOSE'],['Valley of Kings',35,{mut:'primes'},'PRIESTESS MARIAMUN'],['Sphinx Riddle',35,{mut:'lean',hi:10},'GUARD NANAMUN'],['Kirabotep’s Tomb',50,{},'PHARAOH KIRABOTEP']]},
 {id:'carth',n:'CARTHAGE',e:'🐘',d:'Medium',pers:'Gambler',need:26,rw:2,twist:'Mercenary generals take risky, reckless guesses.',
  gen:{n:'GEN. IMRANDROS',s:'IMRANDROS',ly:1,tr:'raid',trd:'Raid — every round he wins steals 3 of your points, and every shield he breaks steals 30 of your damage.'},
  win:['🐘 My elephants crush your plans.','💰 Everything has a price, Roman.','⚓ Carthage rules the seas.'],lose:['😤 A gamble lost, nothing more.','💰 I will double the stakes.','🐘 You were lucky.'],
  nodes:[['Harbor Fight',30,{},'SAILOR ELIJAHOS'],['Elephant Pass',35,{mut:'jack'},'DRIVER ASANTEOS'],['Salt Mines',35,{a:-1},'FOREMAN KIRABOS'],['Tyrian Docks',40,{mut:'lean',head:5},'CAPT. CHRISTINEA'],['Walls of Carthage',40,{hi:40},'GUARD NANAIA'],['Imrandros’ Fleet',50,{},'GEN. IMRANDROS']]},
 {id:'brit',n:'BRITANNIA',e:'🌫️',d:'Medium',pers:'Calculator',need:41,rw:2,dx:{hi:30,att:3,acc:.68},twist:'Mist and moors. A 1–30 range, only 3 attempts and an enemy who checks the middle first.',
  gen:{n:'QUEEN CHRISTINAWEN',s:'CHRISTINAWEN',ly:1,tr:'sand',trd:'Sea Fog — your temperature hint vanishes every 3rd round, even inside the shield phase.'},
  win:['🌫️ The mist swallows another Roman.','🗡️ Britannia will never be yours.','🔥 Burn the forts, free the isle!'],lose:['😠 The fog lifted too soon.','🌫️ We will rise again.','👑 The queen is not finished.'],
  nodes:[['Chalk Cliffs',30,{},'SCOUT ELIJAWEN'],['Misty Moors',35,{mut:'lean'},'HUNTER IMRANOC'],['Stone Circle',35,{mut:'primes'},'DRUIDESS SHANITAWEN'],['Hadrian’s Wall',40,{a:-1},'SENTRY ASANTUS'],['Isle of Mona',45,{mut:'jack',hi:25},'PRIESTESS MARIAMWEN'],['Queen’s Hillfort',55,{},'QUEEN CHRISTINAWEN']]},
 {id:'germ',n:'GERMANIA',e:'🦌',d:'Hard',pers:'Psycho',need:55,rw:3,dx:{hi:50,att:4,acc:.78},twist:'Black forests and bogs. A 1–50 range and an enemy who ambushes from the trees.',
  gen:{n:'WARLORD ASANTMAR',s:'ASANTMAR',ly:2,tr:'ambush',trd:'Teutoburg Ambush — he starts 10 points ahead and gets a full set of swings in the shield phase.'},
  win:['🦌 The forest buries legions.','🪓 Not one eagle will return.','🌲 Germania keeps what it takes.'],lose:['😤 You slipped the trap, Roman.','🌲 The woods are not done.','🪓 Next time, no mercy.'],
  nodes:[['Rhine Crossing',35,{},'SCOUT NANAHILD'],['Black Forest',40,{mut:'primes',hi:40},'HUNTER ELIJAMAR'],['Bog Road',45,{a:-1},'RAIDER IMRANULF'],['Amber Coast',45,{mut:'rush'},'TRADER SHANITHILD'],['Mead Hall',50,{head:5},'SKALD MARIAMHILD'],['Teutoburg Pass',55,{mut:'lean'},'CHIEF KIRABULF'],['Warlord’s Longhouse',65,{},'WARLORD ASANTMAR']]},
 {id:'parth',n:'PARTHIA',e:'🏹',d:'Hard',pers:'Gambler',need:72,rw:3,dx:{hi:70,att:4,acc:.8},twist:'Horse archers on open plains. A 1–70 range and reckless, fast guessing.',
  gen:{n:'SHAH IMRANSHAR',s:'IMRANSHAR',ly:2,tr:'raid',trd:'Parthian Shot — every round he wins steals 3 of your points, and every shield he breaks steals 30 of your damage.'},
  win:['🏹 Every arrow finds a Roman.','🐎 You cannot catch the wind.','☀️ The plains are ours.'],lose:['😠 Even the Shah bleeds.','🏹 Mark my words, Roman.','🐎 A lucky retreat.'],
  nodes:[['Euphrates Ford',40,{},'ARCHER ELIJASHIR'],['Silk Bazaar',45,{mut:'rush'},'MERCHANT SHANITAZ'],['Horse Plains',45,{hi:50},'RIDER KIRABSHAH'],['Ctesiphon Gates',50,{mut:'primes'},'GUARD NANASHAR'],['Fire Temple',50,{mut:'jack',a:-1},'MAGUS MARIAMDAD'],['Carrhae Dust',55,{mut:'lean',head:5},'CATAPHRACT ASANTSHIR'],['Shah’s Palace',70,{},'SHAH IMRANSHAR']]},
 {id:'dacia',n:'DACIA',e:'⛰️',d:'Hard',pers:'Calculator',pers2:'Prime',need:89,rw:3,dx:{hi:100,att:4,acc:.84},twist:'Mountain fortresses. Full 1–100 range with only 4 attempts.',
  gen:{n:'KING KIRABALUS',s:'KIRABALUS',ly:2,tr:'ambush+raid',trd:'Wolf Pack — he starts 10 points ahead, gets a full set of swings in the shield phase, and every shield he breaks steals 30 of your damage.'},
  win:['🐺 The wolves are hungry, Roman.','⛰️ The mountains do not yield.','🗡️ Dacia stands unbroken.'],lose:['😤 The wolf bites back soon.','⛰️ Our walls are not finished.','🐺 You were lucky.'],
  nodes:[['Iron Gates',45,{},'SCOUT ELIJABAL'],['Carpathian Trail',50,{mut:'primes'},'HUNTER IMRANBAL'],['Salt Caves',50,{a:-1},'MINER NANABAL'],['Gold Mines',55,{mut:'rush'},'FOREMAN ASANTBAL'],['Sarmizegetusa',55,{mut:'lean',head:5},'PRIESTESS SHANITBAL'],['Wolf Watch',60,{mut:'jack'},'CAPTAIN MARIAMBAL'],['Kirabalus’ Citadel',75,{},'KING KIRABALUS']]},
 {id:'rome',n:'ROME',e:'🏛️',d:'Hard',pers:'Calculator',pers2:'Prime',need:106,rw:3,final:1,twist:'The heart of the empire. Full 1–100 range at the end.',
  gen:{n:'KIRAXO',s:'KIRAXO',ly:0,tr:'',trd:'Imperator Kiraxo Prime — win the scoreboard, then beat him in a Boss Duel.'},
  win:AI_WIN,lose:AI_LOSE,
  nodes:[['Appian Way',35,{hi:60},'LEGIONARY ASANTIUS'],['Circus Maximus',40,{mut:'jack',hi:80},'DRIVER ELIJAHUS'],['Colosseum Floor',45,{},'GLAD. IMRANUS'],['Senate Intrigue',45,{mut:'primes'},'SENATOR CHRISTINEA'],['Praetorian Guard',50,{mut:'lean'},'PREFECT KIRABUS'],['Palatine Hill',55,{head:10},'TRIBUNE MARIAMNA'],['Kiraxo’s Throne',70,{mut:'armor'},'KIRAXO']]}];
const camp={sel:null,next:null};
// ---- v31: every battle has its own star goal (replaces the fixed "combo x3", which some battles could never allow) ----
// [icon, title, describe(n), progress(G,n) -> {v,ok,dead}, latching?]
const OBJ={
 cmb:['🔥','COMBO',n=>`Win ${n} rounds in a row (or win the match without a failed round in fewer than ${n})`,(g,n,fin)=>({v:`${g.st[0].best}/${n}`,ok:g.st[0].best>=n||!!(fin&&!g.st[0].fail&&g.wins[0]>0&&g.wins[0]<n)}),1],
 clean:['🛡️','FLAWLESS',()=>'Lose at most 1 round (one slip is forgiven)',g=>{const f=g.st[0].fail||0;return{v:f?`${f} lost · 1 allowed`:'intact',ok:f<=1,dead:f>1}}],
 fast:['⚡','SWIFT',n=>`Win within ${n} rounds`,(g,n)=>{const r=g.brd||g.round;return{v:`round ${r}/${n}`,ok:r<=n,dead:r>n}}],
 lead:['👑','DOMINANT',n=>`Win by ${n}+ points`,(g,n)=>{const d=g.score[0]-g.score[1];return{v:`${d>=0?'+':''}${d} / +${n}`,ok:d>=n}}],
 sharp:['🎯','SHARP',n=>`Crack a number in ${n} guesses or fewer`,(g,n)=>({v:(g.st[0].mt||99)<=n?'done':'not yet',ok:(g.st[0].mt||99)<=n}),1],
 blaze:['🌡️','HEAT-SEEKER',n=>`Land ${n} blazing-hot guess${n>1?'es':''} or exact hit${n>1?'s':''} (a first-try exact hit counts 2)`,(g,n)=>({v:`${g.st[0].blz||0}/${n}`,ok:(g.st[0].blz||0)>=n}),1]};
// one goal per battle, in map order. objOf() re-checks every goal against the battle's own numbers.
const OBJS={
 gaul:[['cmb',2],['fast',3],['cmb',3],['blaze',2],['cmb',3]],
 egypt:[['cmb',3],['fast',4],['blaze',2],['clean',0],['lead',12],['cmb',4]],
 carth:[['cmb',3],['sharp',2],['fast',4],['blaze',3],['lead',10],['cmb',4]],
 brit:[['cmb',3],['blaze',2],['sharp',2],['clean',0],['lead',12],['cmb',4]],
 germ:[['cmb',3],['blaze',3],['fast',4],['clean',0],['lead',14],['lead',15],['cmb',4]],
 parth:[['cmb',3],['fast',5],['blaze',3],['lead',14],['clean',0],['blaze',4],['cmb',4]],
 dacia:[['blaze',3],['blaze',4],['lead',14],['fast',5],['lead',16],['clean',0],['cmb',5]],
 rome:[['cmb',3],['blaze',4],['fast',5],['lead',14],['blaze',4],['cmb',4],['cmb',5]]};

// typical points for one solved round in this battle (between a 2nd-try and a last-try solve), then the points after k rounds in a row
function objMath(r,i){const R=CAMP[r],N=R.nodes[i],x=N[2]||{},D=Object.assign({},DIFF[R.d],R.dx||{});if(x.hi)D.hi=x.hi;
 const att=Math.max(2,D.att+(x.a||0)-(x.mut==='lean'?1:0)),mf=(x.mut==='rush'?1.25:1)*(x.mut==='lean'?1.5:1),
  pts=k=>Math.round((PTS[Math.min(k,att)]||3)*D.mult)*mf,rp=(pts(2)+pts(Math.min(att,3)))/2,
  S=k=>{let a=0;for(let j=1;j<=k;j++)a+=rp+4*(j-1);return a};
 return{t:N[1],att,hi:D.hi,rp,S}}
function objFeasible(r,i,o){const m=objMath(r,i),[k,n]=o;
 if(k==='cmb')return n>=2&&m.S(n-1)<m.t*.8;                 // the match must still be running when the n-th round in a row lands
 if(k==='fast')return n>=Math.ceil(m.t/(m.rp+4))+1;          // needs at least one round of slack over a normal pace
 if(k==='lead')return n>=1&&n<=Math.floor(m.t*.5);
 if(k==='sharp')return n>=1&&n<m.att;                         // with n >= attempts it would be the same as just winning a round
 if(k==='blaze')return n>=1&&m.hi>=6;
 return k==='clean'}
function objOf(r,i){let o=(OBJS[CAMP[r].id]||[])[i]||['cmb',2];if(objFeasible(r,i,o))return o;
 const m=objMath(r,i);
 if(o[0]==='cmb'){for(let n=o[1]-1;n>=2;n--)if(objFeasible(r,i,['cmb',n]))return['cmb',n]}
 else if(o[0]==='fast')return['fast',Math.ceil(m.t/(m.rp+4))+1];
 else if(o[0]==='lead')return['lead',Math.max(1,Math.floor(m.t*.4))];
 return objFeasible(r,i,['blaze',1])?['blaze',1]:['clean',0]}
const objDesc=o=>OBJ[o[0]][2](o[1]),objCheck=(g,o,fin)=>OBJ[o[0]][3](g,o[1],fin).ok;
function objChip(){const e=$('#objChip');if(!e)return;
 if(G&&!G.cf&&G.wager&&G.wsb&&G.wsb.length){const r=G.brd||G.round,st=k=>k==='np'?(G.powUsed?0:1):k==='flaw'?(G.st[0].fail?0:1):(r<=G.wfn?1:0),
  txt=k=>k==='fast'?`${WB[k][0]} ${r}/${G.wfn}`:`${WB[k][0]} ${st(k)?'✓':'✗'}`;e.style.display='';e.className=G.wsb.every(k=>!st(k))?'dead':'';e.textContent='🎲 SIDE-BETS · '+G.wsb.map(txt).join(' · ');return}
 if(!G||!G.cf||!G.cf.ob){e.style.display='none';return}
 const o=G.cf.ob,O=OBJ[o[0]],s=O[3](G,o[1]);e.style.display='';e.className=s.dead?'dead':s.ok&&O[4]?'ok':'';e.textContent=`⭐ ${O[1]} · ${O[2](o[1])} · ${s.v}`}
const ck=(r,i)=>CAMP[r].id+i,cStars=r=>CAMP[r].nodes.reduce((a,_,i)=>a+(PRO.cp[ck(r,i)]||0),0),cTotal=()=>CAMP.reduce((a,_,r)=>a+cStars(r),0),cMax=()=>CAMP.reduce((a,R)=>a+R.nodes.length*3,0);
const bossDone=r=>(PRO.cp[ck(r,CAMP[r].nodes.length-1)]||0)>0,rOpen=r=>r===0||(bossDone(r-1)&&cTotal()>=CAMP[r].need)||cStars(r)>0,nOpen=(r,i)=>rOpen(r)&&(i===0||(PRO.cp[ck(r,i-1)]||0)>0);
const lockWhy=r=>!bossDone(r-1)?`Defeat ${CAMP[r-1].gen.n} first`:`Earn ⭐ ${CAMP[r].need} in total (you have ${cTotal()})`;
const aw=()=>pick(G.cf&&G.cf.win?G.cf.win:G.gen?GENS[G.gen].win:AI_WIN),al=()=>pick(G.cf&&G.cf.lose?G.cf.lose:G.gen?GENS[G.gen].lose:AI_LOSE);
function campOpts(r,i){const R=CAMP[r],N=R.nodes[i],x=N[2]||{},last=i===R.nodes.length-1,D=Object.assign({},DIFF[R.d],R.dx||{},{name:R.n});
 if(x.hi)D.hi=x.hi;if(x.a)D.att=Math.max(2,D.att+x.a);
 return{mode:'AI',d:R.d,m:'Camp',D,M:{t:N[1],time:MATCH.Camp.time,label:last?'BOSS · '+R.gen.n:'BATTLE '+(i+1)},pers:last&&R.pers2?R.pers2:R.pers,names:[S.n1||'LEGIONARY',N[3]],
  cf:{k:ck(r,i),ri:r,ni:i,ob:objOf(r,i),rn:R.n,nn:N[0],boss:last,fin:!!(R.final&&last),bn:last?(R.final?'IMPERATOR KIRAXO PRIME':R.gen.n):'',bs:last?R.gen.s:'',ly:last?(R.gen.ly||0):0,mut:x.mut||'',head:x.head||(last&&/ambush/.test(R.gen.tr)?10:0),tr:last?R.gen.tr:'',win:R.win,lose:R.lose}}}
function mapUI(){$('#mapTot').innerHTML=`⭐ ${cTotal()} / ${cMax()}<div style="font-size:.8rem;font-weight:400;margin-top:2px">🎟️ ${cqLeft()} / ${cqCap()} battles left today</div>`;
 $('#mapList').innerHTML=CAMP.map((R,r)=>{const open=rOpen(r),st=cStars(r);
  return `<div class="mreg ${open?'':'lk'}"><h3><span>${R.e} ${R.n}</span><span>⭐ ${st}/${R.nodes.length*3}</span></h3><p>${open?R.twist+' · General: <b>'+R.gen.n+'</b>':'🔒 '+lockWhy(r)}</p><div class="mrow">`+
  R.nodes.map((N,i)=>{const s=PRO.cp[ck(r,i)]||0,ok=nOpen(r,i),boss=i===R.nodes.length-1;return `<button class="cn ${ok?'':'lk'} ${boss?'bs':''} ${s?'dn':''}" data-cr="${r}" data-cn="${i}" ${ok?'':'disabled'} aria-label="${N[0]}"><span>${boss?(R.final?'👑':'👹'):i+1}</span><small>${s?'⭐'.repeat(s)+'☆'.repeat(3-s):ok?'☆☆☆':'🔒'}</small></button>`}).join('')+`</div></div>`}).join('');try{grUI()}catch(e){}}
function mapOpen(){mapUI();go('s-map')}
const toMap=()=>{home();mapOpen()};
function cbrief(r,i){camp.gr=null;camp.ev=null;const R=CAMP[r],o=campOpts(r,i),D=o.D,c=o.cf,x=R.nodes[i][2]||{},mu=x.mut&&MUT.find(m=>m[0]===x.mut),old=PRO.cp[c.k]||0;camp.sel=[r,i];
 const L=[`🎯 First to <b>${R.nodes[i][1]}</b>${c.boss?` — then <b>${R.gen.s[0]+R.gen.s.slice(1).toLowerCase()}’s</b> shield phase`:''}`,`🔢 Range <b>1–${D.hi}</b> · <b>${Math.max(2,D.att-(x.mut==='lean'?1:0))}</b> attempts`];
 if(mu)L.push(`${mu[1]} <b>${mu[2].replace(' WEEK','')}</b> — ${mu[3]}`);
 if(c.head)L.push(`🏁 ${o.names[1]} starts <b>${c.head}</b> points ahead`);
 if(o.pers==='Gambler')L.push('🎲 Mercenary — takes risky guesses');
 if(c.boss&&R.gen.trd)L.push(`⚔️ <b>Signature:</b> ${R.gen.trd}`);
 L.push(`⭐ <b>Star goal:</b> ${objDesc(c.ob)}`);L.push(`🎟️ Battles left today: <b>${cqLeft()}</b> / ${cqCap()}`);L.push(`<small>⭐ win · ⭐ goal · ⭐ no powers${old?' — your best: '+'⭐'.repeat(old)+'☆'.repeat(3-old):''}</small>`);
 $('#cbT').innerHTML=`${c.boss?(c.fin?'👑':'👹'):'⚔️'} ${c.nn}<br><small style="letter-spacing:.05em">${R.e} ${R.n} · vs ${o.names[1]}</small>`;
 $('#cbB').innerHTML=L.map(l=>`<div>${l}</div>`).join('');$('#cbrief').classList.add('on')}
function startCamp(r,i){const o=campOpts(r,i),R=CAMP[r];setup.lastOpts=o;if(launch()===false)return;$('#cbrief').classList.remove('on');
 setTimeout(()=>{if(G&&G.cf)toast(`${o.cf.boss?'👹':'⚔️'} <b>${o.names[1]}</b><br><small>“${pick(R.win)}”</small>`)},700)}
function campEnd(win){const c=G.cf;if(c.gr)return grEnd(win);let h=`<br><b>🗺️ ${c.rn} · ${c.nn}</b>`;
 if(!win)return{html:h+`<br><small>Defeated — try again. ⭐ win · ⭐ star goal · ⭐ no powers<br>Goal: ${objDesc(c.ob)}</small>`};
 qEv('conq');const cb=objCheck(G,c.ob,true),np=!G.powUsed,st=1+(cb?1:0)+(np?1:0),old=PRO.cp[c.k]||0,first=!old,gain=Math.max(0,st-old);let coins=cx(gain*(15+10*CAMP[c.ri].rw)),note='';
 if(c.boss&&first){const b=cx(100+50*CAMP[c.ri].rw);coins+=b;note+=`<br>🏴 General defeated · +${b} 💰 bonus`}
 const rb=rk();if(st>old)PRO.cp[c.k]=st;PRO.gold+=coins;if(rk()>rb)rankBrag(rk());if(rk()>rb)setTimeout(()=>toast(`⬆️ RANK UP<br><b>${RANKS[rk()][0]}</b><br><small>Reward Waiting in Quests</small>`),1800);LS.set('ms_pro',PRO);
 if(c.boss&&first){if(c.fin){unlock('conq');note+='<br>👑 <b>Kiraxo falls — Rome is yours!</b>';try{(G.bq=1,ARIS.bragConq)('wd',{name:'Rome',world:'🏛️',tot:CAMP.length})}catch(e){}}else{const nr=c.ri+1;try{(G.bq=1,ARIS.bragConq)('rg',{name:CAMP[c.ri].n,n:c.ri+1,tot:CAMP.length})}catch(e){}note+=rOpen(nr)?`<br>🔓 <b>${CAMP[nr].n} unlocked!</b>`:`<br>🔒 ${CAMP[nr].n} needs ⭐ ${CAMP[nr].need} in total (you have ${cTotal()})`}}
 return{html:h+`<br><span class="vstars">${'⭐'.repeat(st)}${'☆'.repeat(3-st)}</span>${gain?` · <b>+${coins} 💰</b>`:' · no new stars'}<br><small>⭐ win ✓ · ⭐ ${objDesc(c.ob)} ${cb?'✓':'✗'} · ⭐ no powers ${np?'✓':'✗'}</small>${note}`}}
function campBtns(win){const c=G.cf;let nx=null;
 if(c&&win&&!c.gr){const R=CAMP[c.ri];if(c.ni+1<R.nodes.length)nx=[c.ri,c.ni+1];else if(c.ri+1<CAMP.length&&rOpen(c.ri+1))nx=[c.ri+1,0]}
 camp.next=nx;$('#nextB').style.display=nx?'':'none';$('#mapB').style.display=c?'':'none';$('#again').textContent=c&&win?'🔁 REPLAY FOR STARS':'FIGHT AGAIN';if(c&&c.gr)$('#again').style.display='none'}
$('#mapBtn').onclick=()=>{sfx('click');play('theme');mapOpen()};
$('#mapList').onclick=e=>{const b=e.target.closest('.cn');if(!b||b.disabled)return;sfx('click');cbrief(+b.dataset.cr,+b.dataset.cn)};
$('#cbGo').onclick=()=>{if(camp.ev!=null){const i=camp.ev;camp.ev=null;evStart(i);return}if(camp.gr!=null){const r=camp.gr;camp.gr=null;grStart(r);return}if(!camp.sel){$('#cbrief').classList.remove('on');return}const[r,i]=camp.sel;startCamp(r,i)};$('#cbX').onclick=()=>{camp.ev=null;camp.gr=null;$('#cbrief').classList.remove('on')};
$('#nextB').onclick=()=>{if(camp.evNext!=null){sfx('click');evBrief(camp.evNext);return}if(camp.next){sfx('click');cbrief(camp.next[0],camp.next[1])}};$('#mapB').onclick=()=>{sfx('click');if(G&&G.cf&&G.cf.ev){home();svOpen();return}toMap()};

/* v104: GARRISONS. Every territory you hold (region boss beaten) can be raided each day. Defend it with one quick battle for tribute. Raids roll from the date, 1-3 a day, free (no Conquest tickets), one attempt each. An ignored or lost raid just forfeits the tribute: stars and conquests are never touched. State: PRO.gr {d,z:{regionId:{a,n,f}},ds,dl,cl}; a: 0 quiet, 1 raided, 2 held, 3 plundered; f: battle started. */
function grS(){return PRO.gr||(PRO.gr={d:'',z:{},ds:0,dl:'',cl:''})}
function grHeld(){return CAMP.map((R,r)=>r).filter(r=>bossDone(r))}
function grA(r){const z=grS().z[CAMP[r].id];return z?(z.a===1&&z.f?3:z.a):0}
function grN(){try{grRoll()}catch(e){}return grHeld().filter(r=>grA(r)===1).length}
function grStreak(){const g=grS();return g.dl===today()||g.dl===ydy()?g.ds:0}
function grRoll(){const g=grS();if(g.d===today())return;const pre=g.d,lost=[];
 CAMP.forEach((R,r)=>{const z=g.z[R.id];if(z&&z.a!==2&&z.a!==0)lost.push(R.n)});
 const held=grHeld(),p={};held.forEach(r=>{p[r]=mul(seed('gr'+today()+CAMP[r].id))()});
 let at=held.filter(r=>p[r]<.55).sort((a,b)=>p[a]-p[b]).slice(0,3);if(!at.length&&held.length)at=[held.slice().sort((a,b)=>p[a]-p[b])[0]];
 g.z={};at.forEach(r=>{const R=CAMP[r];g.z[R.id]={a:1,n:Math.floor(mul(seed('gn'+today()+R.id))()*(R.nodes.length-1))}});
 if(pre&&lost.length)g.ds=0;g.d=today();LS.set('ms_pro',PRO);
 if(at.length)setTimeout(()=>toast(`🛡️ ${at.length===1?'<b>'+CAMP[at[0]].n+'</b> is in revolt!':'<b>'+at.length+' territories</b> are in revolt!'}<br><small>${pre&&lost.length?lost.join(', ')+' fell to rebels while you were away':'Crush the rebels from the Conquest Map'}</small>`),2800)}
function grOpts(r){const R=CAMP[r],z=grS().z[R.id],o=campOpts(r,z.n),N=R.nodes[z.n];o.M=Object.assign({},o.M,{t:Math.max(10,Math.round(N[1]*.6)),label:'REBELS · '+R.n});Object.assign(o.cf,{gr:1,ob:null,k:'gr'+R.id,boss:false,bn:'',bs:'',ly:0});return o}
function grBrief(r){const R=CAMP[r],z=grS().z[R.id],o=grOpts(r),D=o.D,x=R.nodes[z.n][2]||{},mu=x.mut&&MUT.find(m=>m[0]===x.mut);camp.gr=r;camp.sel=null;camp.ev=null;
 const L=[`🎯 First to <b>${o.M.t}</b> points`,`🔢 Range <b>1–${D.hi}</b> · <b>${Math.max(2,D.att-(x.mut==='lean'?1:0))}</b> attempts`];if(mu)L.push(`${mu[1]} <b>${mu[2].replace(' WEEK','')}</b> — ${mu[3]}`);
 L.push(`💰 Reward <b>${cx(50+30*r)}</b> · one battle, no retry`);
 $('#cbT').innerHTML=`🔥 Crush the rebels in ${R.n}<br><small style="letter-spacing:.05em">vs ${o.names[1]}</small>`;$('#cbB').innerHTML=L.map(l=>`<div>${l}</div>`).join('');$('#cbrief').classList.add('on')}
function grStart(r){const R=CAMP[r],z=grS().z[R.id];if(!z||z.a!==1||z.f)return;z.f=1;LS.set('ms_pro',PRO);const o=grOpts(r);setup.lastOpts=o;$('#cbrief').classList.remove('on');launch();
 setTimeout(()=>toast(`🛡️ <b>${o.names[1]}</b><br><small>“${pick(R.win)}”</small>`),700)}
function grEnd(win){const c=G.cf,R=CAMP[c.ri],g=grS(),z=g.z[R.id]||(g.z[R.id]={a:1,n:c.ni,f:1}),h=`<br><b>🔥 Rebellion in ${R.n}</b>`;
 if(z.a!==1)return{html:h};
 if(!win){z.a=3;LS.set('ms_pro',PRO);return{html:h+'<br>The rebels won this round and seized the reward.<br><small>New rebellions tomorrow.</small>'}}
 z.a=2;const coins=cx(50+30*CAMP[c.ri].rw),xp=xpg(10+5*CAMP[c.ri].rw);let note='',bonus=0;PRO.gold+=coins;PRO.xp+=xp;
 const all=Object.values(g.z);if(g.cl!==today()&&all.every(x=>x.a===2)){g.cl=today();g.ds=g.dl===ydy()?g.ds+1:1;g.dl=today();bonus=cx(Math.min(60,g.ds*5));PRO.gold+=bonus;note=`<br>🔥 All rebellions crushed · ${g.ds}-day streak · +${bonus} 💰`}
 LS.set('ms_pro',PRO);return{html:h+`<br><b>Rebels crushed in ${R.n}!</b> · +${coins} 💰 · +${xp} XP${note}`}}
function grUI(){const held=grHeld(),b=$('#grBox');if(!b)return;if(!held.length){b.innerHTML='';return}grN();
 const hot=held.some(r=>grA(r)===1),st=grStreak(),lab=['Quiet','Rebels Rising','Crushed','Rebels Won'];
 b.innerHTML=`<div class="mreg gr${hot?' hot':''}"><h3><span>🔥 REBELLIONS</span><span>${st?'🔥 '+st+'-day':''}</span></h3>`+held.map(r=>{const a=grA(r);return `<div class="grr"><span>${CAMP[r].e} ${CAMP[r].n}</span><b class="a${a}">${lab[a]}</b>${a===1?`<button data-gr="${r}">CRUSH</button>`:''}</div>`}).join('')+`</div>`}
$('#grBox').addEventListener('click',e=>{const b=e.target.closest('[data-gr]');if(b){sfx('click');grBrief(+b.dataset.gr)}});

// ---- v12: mini games ----
const BRD=['hunt','echo','cards','tm_astral','tm_cons','tm_atlantis','tm_roman','tm_buganda','tm_cyber','tm_samurai','tm_ice','tm_gold','tm_elementa','tm_jungle','tm_stampede'],MINI=[
 {k:'rush',n:'★ BOSS RUSH',e:'👑',rk:8,d:'All ten world bosses back to back. No shop, no refills: your gear sets what you carry. One run, ranked worldwide.'},
 {k:'tower',n:'★ ENDLESS TOWER',e:'🗼',rk:3,d:'One climb that never resets. Your floor is saved, so come back any day and carry on. A relic every 5 floors. Ranked by floor.'},
 {k:'light',n:'LIGHTNING ROUND',e:'⚡',rk:1,d:'The timer shrinks after every correct guess. Play until you fail.'},
 {k:'code',n:'CODEBREAKER',e:'🔐',rk:2,d:'Crack a secret 3-digit vault code. 🎯 right digit, right place · 🔸 right digit, wrong place. 5 vaults.'},
 {k:'sniper',n:'SNIPER RANGE',e:'🎯',rk:3,d:'Only 2 shots at a huge range (1–999). Hit the zone — streaks multiply the payout.'},
 {k:'oracle',n:'NEXT NUMBER',e:'🔮',rk:4,d:'Find the next number in the pattern. Two tries per riddle, three lives, and the patterns get nastier.'},
 {k:'duel',n:'NUMBER DUEL',e:'🤺',rk:5,d:'You and a rival each hide a number. First to crack the other wins.'},
 {k:'echo',n:'MEMORY ECHO',e:'🧠',rk:6,d:'Watch the numbers light up, then repeat them. One more number every round.'},
 {k:'gaunt',n:'NON-STOP CHALLENGE',e:'🛡️',rk:7,d:'12 back-to-back rounds, no breaks. Powers never refill.'},
 {k:'cards',n:'HIGHER OR LOWER',e:'🃏',rk:8,d:'Higher or lower? Count the deck, build a streak, and BANK it before luck turns.'},
 {k:'hunt',n:'TREASURE HUNT',e:'💎',rk:9,d:'Dig the grid. Hot/cold hints lead you to the treasure.'}];
const mlv=t=>Math.min(10,Math.floor(Math.sqrt(t/60))),mgOpen=i=>MINI[i].wd?MINI[i].wd===TW:rk()>=MINI[i].rk,mgm=k=>PRO.mg[k]||(PRO.mg[k]={b:0,p:0,t:0,s:0});
const miniNew=()=>{const n=MINI.filter(m=>m.rk===rk());return n.length?'<br>🎮 New mini game: '+n.map(m=>m.e+' '+m.n).join(', '):''};
const LBL={blazing:'blazing hot!',hot:'hot',warm:'warm',cold:'cold',freezing:'freezing'},GT=[10,15,20,30,40,50,70,100,150,200,300,500],DUEL=[['GEN. NANAIA',.7],['GEN. SHANITARI',.8],['GEN. ELIJAHOS',.9],['KIRAXO',.97]];
let X=null;
const _show=show;show=function(id){if(id!=='s-mg'){try{twThOff()}catch(e){}}if(id!=='s-mg'&&X&&!X.fin){if(X.k==='tower')try{twBank()}catch(e){}X.abandon=1;X.done=1}try{if(id!=='s-daily'&&id!=='s-end'&&D&&D.used&&!D.fin&&!D.ch&&!QUIT)dQuit()}catch(e){}_show(id)};
/* v167: MINI GAMES, organised in three sections. 1) RANK GAMES: the ladder that unlocks by rank (Tower first); every run pays XP and feeds the rank trials (games tried, mastery levels, Tower floors). 2) WORLD GAMES: the themed games of the world you wear, plus a teaser of the other worlds. 3) OVERALL: totals across every game. To move a game between sections, change its entry in MINI (a game with a wd field is a world game). */
const WNM={roman:'Roman',buganda:'Buganda',cyber:'Cyber',samurai:'Samurai',ice:'Norse Ice',astral:'Astral',atlantis:'Atlantis',gold:'Golden Sands',jungle:'Jungle Quest',elementa:'Elementa'};
function mgCard(M){const i=MINI.indexOf(M),open=mgOpen(i),m=PRO.mg[M.k]||{b:0,p:0,t:0},l=mlv(m.t),lo=60*l*l,pc=l>=10?100:Math.round((m.t-lo)/(60*(l+1)*(l+1)-lo)*100);
 const nextUp=!open&&M.rk===rk()+1;
 const meta=open?`<div class="mgchips2">${M.k==='tower'?`<span>🗼 Floor ${m.f||0}</span>`:''}${M.k==='rush'?`<span>👑 ${m.bb||0}/${RH_N} bosses</span>`:''}<span>🏆 Best ${m.b}</span><span>▶︎ ${m.p} ${m.p===1?'play':'plays'}</span><span class="mgl">⭐ Mastery L${l}${l>=10?' MAX':''}</span></div><div class="qb"><i style="width:${pc}%"></i></div>`:'';
 const lock=open?'':`<small class="mglock">🔒 Reach rank ${RANKS[M.rk][0]} (${RANKS[M.rk][1]} XP) to unlock${nextUp?' · <b>next up!</b>':''}</small>`;
 return `<button class="mgc ${open?'':'lk'} ${nextUp?'nx':''}" data-mg="${M.k}" ${open?'':'disabled'}><span class="mge">${M.e}</span><div><b>${M.n}</b><small>${open?M.d.replace(/^⭐ WORLD GAME · /,''):''}</small>${lock}${meta}</div></button>`}
function mgSec(ic,title,cap,pill,body){return `<section class="mgsec"><div class="bm-head"><h2>${ic} ${title}</h2></div><div class="mgcap"><span>${cap}</span><em>${pill}</em></div>${body}</section>`}
function miniUI(){
 const rankG=MINI.filter(M=>!M.wd),worldG=MINI.filter(M=>M.wd&&M.wd===TW);
 const rOpen=rankG.filter(M=>mgOpen(MINI.indexOf(M))).length,wTried=worldG.filter(M=>(PRO.mg[M.k]||{}).p>0).length;
 const all=[...rankG,...worldG],tried=all.filter(M=>(PRO.mg[M.k]||{}).p>0).length;
 const plays=Object.values(PRO.mg||{}).reduce((a,x)=>a+(x.p||0),0),mast=Object.values(PRO.mg||{}).reduce((a,x)=>a+mlv(x.t||0),0);
 const other=[];Object.keys(TG).forEach(w=>{if(w!==TW)other.push([w,TG[w].e,TG[w].n.split(' · ')[0]])});MINI.forEach(M=>{if(M.wd&&M.wd!==TW)other.push([M.wd,M.e,M.n])});
 const wn=WNM[TW]||TW;
 const tw=(PRO.mg.tower&&PRO.mg.tower.f)||0,m3=Object.values(PRO.mg||{}).filter(x=>mlv(x.t||0)>=3).length,m5=Object.values(PRO.mg||{}).filter(x=>mlv(x.t||0)>=5).length;
 const R=mgSec('🏅','Rank Games','Climb the ranks: every run pays XP and counts toward your rank trials.',`${rOpen}/${rankG.length} unlocked`,rankG.map(mgCard).join(''));
 const W=mgSec('🌍',wn+' World Games','Themed games of the world you are wearing. Open from the start.',`${wTried}/${worldG.length} played`,worldG.map(mgCard).join('')+(other.length?`<div class="mgoth"><b>Other Worlds</b><div class="mgog">${other.map(o=>`<div class="mgot${ownW(o[0])?' own':''}"><span class="mgoe">${o[1]}</span><div><strong>${o[2]}</strong><em data-nx="1">${WNM[o[0]]||o[0]}</em></div></div>`).join('')}</div></div>`:''));
 const O=mgSec('📊','Overall','Your totals across every mini game.',`${tried}/${all.length} tried`,`<div class="mgov"><div><b>${tried}</b><small>Games tried</small></div><div><b>${plays}</b><small>Total plays</small></div><div><b>${mast}</b><small>Mastery levels</small></div><div><b>${tw}</b><small>Tower floor</small></div></div><div class="mgtr"><small>Rank trials look at: <b>games tried ${trMg()}</b> · <b>mastery L3+ on ${m3}</b> · <b>mastery L5+ on ${m5}</b> · <b>Tower floor ${tw}</b></small></div>`);
 $('#miniList').innerHTML=R+W+O}
const mtemp=(g,s,lo,hi)=>{const c=1-Math.abs(g-s)/Math.max(1,hi-lo);return[c>.85?'blazing':c>.6?'hot':c>.35?'warm':c>.15?'cold':'freezing',c]};
const mgSet=t=>{$('#mgMsg').textContent=t};
function mgChips(){$('#mgChips').innerHTML=X.hist.map(h=>`<span style="border-color:${h.txt?h.c:TC[h.t]};color:${h.txt?h.c:TC[h.t]}">${h.txt||h.d+h.g+TE[h.t]}</span>`).join('')}
const mgRangeUI=()=>{$('#mgRange').textContent=X.kLo==null?'':RNG(X.kLo,X.kHi)};
function mgUpd(){if(!X)return;const k=X.k,set=(a,b,c,d)=>{$('#mgMt').textContent=a;$('#mgMv').textContent=b;$('#mgRt').textContent=c;$('#mgRv').textContent=d};$('#mgS').textContent=X.score;
 if(k==='light')set('ROUND',X.r,'TIME',Math.max(0,Math.ceil(X.tLeft))+'s');
 else if(k==='sniper')set('STREAK',`${X.st} · ×${snMult().toFixed(1)}`,'LIVES','❤️'.repeat(X.lives)+'🖤'.repeat(3-X.lives));
 else if(k==='duel')set('VS',X.foe.replace('GEN. ',''),'WIN STREAK',mgm('duel').s||0);
 else if(k==='gwell')set('WELL',`${X.r}/5`,'SHOTS',(7-X.att)+' left');
 else if(k==='sonar')set('DEPTH',`${X.r}/5`,'PINGS',(7-X.att)+' left');
  else if(k==='gaunt')set('ROUND',`${X.r}/${GT.length}`,'SHIELDS','🛡️'.repeat(X.sh)||'—');
 else if(k==='code')set('VAULT',`${X.r}/5`,'TRIES',(X.maxA-X.att)+' left');
 else if(k==='oracle')set('RIDDLE',X.r,'LIVES','❤️'.repeat(X.lives)+'🖤'.repeat(3-X.lives));
 else if(k==='echo')set('LENGTH',X.seq.length,'LIVES','❤️'.repeat(X.lives)+'🖤'.repeat(2-X.lives));
 else if(k==='cards')set('STREAK',X.st,'LIVES','❤️'.repeat(X.lives)+'🖤'.repeat(3-X.lives));
 else if(k==='tower')set('FLOOR',X.f||'—','TRIES',X.f?(X.maxA-X.att)+' left':'—');
 else if(k==='rush')set('BOSS',X.bi<0?'—':(X.bi+1)+'/'+RH_N,'TRIES',X.bi<0||!X.maxA?'—':(X.maxA-X.att)+' left');
 else if(k.startsWith('tm_'))set('ROUND',X.r,'LIVES','❤️'.repeat(X.lives)+'🖤'.repeat(3-X.lives));else set('HUNT',`${X.n}/5`,'DIGS',X.digs)}
function mgHint(g,foc){const[t,c]=mtemp(g,X.secret,X.lo,X.hi),up=g<X.secret;up?X.kLo=Math.max(X.kLo,g+1):X.kHi=Math.min(X.kHi,g-1);X.hist.push({g,t,d:up?'↑':'↓'});tone(250+Math.max(0,c)*700,.1,'triangle');mgChips();mgRangeUI();
 mgSet(foc?`EXACT FOCUS: ${Math.round(c*100)}% close — ${t.toUpperCase()}! ${up?'Higher':'Lower'}`:`${TE[t]} ${up?'Higher':'Lower'} — ${LBL[t]}`)}
function mgOver(sum){X.done=1;X.sum=sum;try{if(X.k==='echo')setTimeout(ecMus,900)}catch(e){}setTimeout(mgEnd,1300)}
function mgFail(msg){sfx('buzz');shake();vib([70,40,70]);mgSet(msg);mgOver(msg)}
function mgEnd(){if(!X||X.abandon||X.fin)return;if(rvOffer())return;X.fin=1;const rr0=rk(),k=X.k,M=MINI.find(m=>m.k===k),m=mgm(k),nb=X.score>m.b,l0=mlv(m.t);m.p++;qEv('mini');if(k.startsWith('tm_')){qEv('tm');qMax('tms',X.score)}m.t+=rhPaySc();if(nb)m.b=X.score;if(k==='tower')twEnd(m);if(k==='rush')rhEnd(m,nb);const l1=mlv(m.t);
 const coins=cx(Math.round(rhPaySc()/5)+2+(l1>l0?25*l1:0)),xp=xpg(rhPaySc()/4+3),r0=rr0;PRO.gold+=coins;PRO.xp+=xp;LS.set('ms_pro',PRO);
 try{if(/^tm_/.test(k))ppCheck()}catch(e){}
 if(rk()>r0)rankBrag(rk());if(rk()>r0)setTimeout(()=>toast(`⬆️ RANK UP<br><b>${RANKS[rk()][0]}</b><br><small>Reward waiting in Quests${miniNew()}</small>`),1500);
 const stat=({light:()=>`Rounds cleared: ${X.r-1}`,sniper:()=>`Targets hit: ${X.hits}`,duel:()=>X.won?'🏆 You cracked it first!':'💀 Your rival cracked you first',gaunt:()=>`Rounds cleared: ${X.cl}/${GT.length}`,hunt:()=>`Treasures found: ${X.found}`,code:()=>`Vaults cracked: ${X.cl}/5`,oracle:()=>`Riddles solved: ${X.cl}`,echo:()=>`Longest echo: ${X.cl}`,cards:()=>`Right calls: ${X.hits}`}[k]||(()=>X.stat))();
 $('#mgRT').innerHTML=`${M.e} ${M.n}`;
 {const lo=60*l1*l1,pc=l1>=10?100:Math.round((m.t-lo)/(60*(l1+1)*(l1+1)-lo)*100);$('#mgRB').innerHTML=`<div class="rsHero"><small>${nb&&X.score>0?'🏆 NEW BEST':'SCORE'}</small><b>${X.score}</b><span>Best ${m.b}</span></div><div class="rsStat">${X.sum&&X.sum!==stat?X.sum+'<br>':''}${stat}</div><div class="rsRew"><span>+${coins} 💰</span><span>+${xp} XP</span></div>${l1>l0?`<div class="rsUp">⭐ MASTERY LEVEL ${l1}!<small>+${25*l1} 💰 bonus included</small></div>`:''}${(()=>{try{if(!/^tm_/.test(k))return'';const w=k.slice(3),t1=themePts(w),t0=Math.max(0,t1-X.score);return(t1>=STAMP_PTS&&t0<STAMP_PTS||(X.score>0&&t1<STAMP_PTS&&regionDone(w)))&&stampNote(w)?'<div class="rsStat"><small>'+stampNote(w).replace(/^<br>/,'')+'</small></div>':''}catch(e){return''}})()}<div class="rsMast"><small>⭐ Mastery L${l1}${l1>=10?' MAX':''} · ${m.p} ${m.p===1?'play':'plays'}</small><div class="qb"><i style="width:${pc}%"></i></div></div>`}
 try{const bb=$('#mgBrag');MGB=null;if(bb){bb.style.display='none';if(k!=='tower'&&X.score>0&&l1>l0){MGB={kind:'mini',o:{name:M.n,em:M.e,title:l1>l0?'MASTERY LEVEL '+l1:M.n.toUpperCase(),big:X.score,lab:nb?'NEW BEST':'SCORE',meta:M.e+' '+M.n+' · best '+m.b+' · mastery L'+l1+' · '+m.p+' plays',share:M.e+' New best of '+X.score+' in '+M.n+' on MindStrike! Can you beat it?'}};bb.style.display=''}}}catch(e){}
 $('#mgRes').classList.add('on');sfx(X.score>0?'fanfare':'buzz');if(nb&&X.score>0)burst(['🏆','⭐','✨','🪙'],30)}
function startMini(k){const i=MINI.findIndex(m=>m.k===k);if(i<0||!mgOpen(i))return;const M=MINI[i];try{twThOff()}catch(e){}
 X={k,done:0,fin:0,abandon:0,score:0,busy:false,hist:[],lo:1,hi:10,kLo:null,kHi:null};$('#s-mg').style.setProperty('--bg','url(img/game_bg.webp)');try{ecTheme(k==='echo')}catch(e){}
 $('#mgRes').classList.remove('on');$('#mgTitle').textContent=M.e+' '+M.n;$('#mgNum').value='';$('#mgChips').innerHTML='';$('#mgBoard').innerHTML='';$('#mgRange').textContent='';
 $('#mgBar').style.display=k==='light'?'block':'none';$('#mgPw').style.display=k==='gaunt'||k==='tower'||k==='rush'?'grid':'none';$('#mgPw').style.gridTemplateColumns='repeat(3,1fr)';$('#mgIn').style.display=BRD.includes(k)?'none':'flex';$('#mgRange').style.display=BRD.includes(k)?'none':'';
 if(k==='gaunt'||k==='rush')$('#mgPw').innerHTML=['SCAN','FOCUS','SHIELD'].map(n=>`<button data-mp="${n}">${ic(n)}<span>${n}</span><i></i></button>`).join('');
 if(!$('#s-mg').classList.contains('on'))go('s-mg');
 (({light:lgInit,code:cbInit,sniper:snInit,oracle:orInit,duel:duInit,echo:ecInit,gaunt:gtInit,tower:twInit,rush:rhInit,cards:cdInit,hunt:huInit,tm_astral:olInit,tm_cons:ccInit,tm_atlantis:tdInit,gwell:gwInit,sonar:snrInit,tm_jungle:vsInit,tm_stampede:spInit})[k]||tmInit)();mgUpd()}
function mgFire(){if(!X||X.done||X.busy||BRD.includes(X.k))return;const el=$('#mgNum'),g=parseInt(el.value,10);
 if(isNaN(g)||g<X.lo||g>X.hi){mgSet(`Enter a number from ${X.lo} to ${X.hi}.`);sfx('buzz');return}
 el.value='';const st=$('#mgKp .st');st&&st.classList.remove('rdy');sfx('click');({gwell:gwFire,sonar:snrFire,light:lgFire,code:cbFire,sniper:snFire,oracle:orFire,duel:duFire,gaunt:gtFire,tower:twFire,rush:rhFire})[X.k](g);mgUpd()}
// -- Lightning Round --
function lgInit(){X.r=0;lgRound(true)}
function lgRound(first){X.r++;const r=X.r;X.lo=1;X.hi=Math.min(100,30+5*(r-1));X.secret=rndS(X.lo,X.hi);X.tl=X.tLeft=Math.max(4,20*Math.pow(.92,r-1));X.ls=0;X.att=0;X.kLo=X.lo;X.kHi=X.hi;X.hist=[];mgChips();mgRangeUI();
 if(first)mgSet('⚡ Beat the clock! 7 attempts per round — it gets faster every round.')}
function lgFire(g){X.att++;if(g===X.secret){const pts=10+2*X.r+Math.floor(X.tLeft);X.score+=pts;sfx('ding');ft('+'+pts);lgRound();mgSet(`⚡ Cracked it! +${pts}`);return}
 if(X.att>=7)return mgFail(`Out of attempts — it was ${X.secret}.`);mgHint(g)}
setInterval(()=>{if(!X||X.done||X.k!=='light'||document.hidden||!$('#s-mg').classList.contains('on'))return;X.tLeft-=.1;$('#mgBar i').style.width=Math.max(0,X.tLeft/X.tl*100)+'%';
 const sc=Math.ceil(X.tLeft);if(sc!==X.ls){X.ls=sc;if(sc<=3&&sc>0)tone(880,.05,'square',.08)}mgUpd();if(X.tLeft<=0)mgFail(`Time's up! It was ${X.secret}.`)},100);
// -- Sniper Range --
const snTol=()=>Math.max(15,40-3*Math.floor(X.hits/3)),snMult=()=>1+.5*Math.min(X.st,6);
function snInit(){X.lives=3;X.st=0;X.hits=0;X.hi=999;snTarget()}
function snTarget(){X.secret=rndS(1,999);X.shot=0;X.kLo=1;X.kHi=999;X.hist=[];X.busy=false;mgChips();mgRangeUI();mgUpd();mgSet(`🎯 New target. Hit zone: ±${snTol()}. You have 2 shots.`)}
function snFire(g){X.shot++;const d=Math.abs(g-X.secret);
 if(d<=snTol()){const pts=Math.round(((X.shot===1?60:25)+(d===0?100:0))*snMult());X.score+=pts;X.st++;X.hits++;X.busy=true;sfx('ding');burst(['🎯','✨'],14);ft('+'+pts);
  mgSet(`🎯 HIT! ${d===0?'DEAD CENTER! ':''}+${pts} · target was ${X.secret}`);setTimeout(()=>{if(!X.done)snTarget()},1100);return}
 if(X.shot>=2){X.lives--;X.st=0;sfx('buzz');shake();mgSet(`💨 Missed — it was ${X.secret}.`);if(X.lives<=0){mgUpd();return mgOver('Out of lives')}X.busy=true;setTimeout(()=>{if(!X.done)snTarget()},1200);return}
 mgHint(g)}
// -- Number Duel --
function duInit(){const m=mgm('duel'),L=mlv(m.t),f=DUEL[Math.min(3,L>>1)];X.foe=f[0];X.acc=f[1];X.hi=Math.min(100,30+10*L);X.secret=rndS(1,X.hi);X.mine=0;X.ph='pick';X.g=0;X.ai={lo:1,hi:X.hi,n:0};X.first=m.p%2===0;
 mgSet(`Choose your SECRET number (1–${X.hi}). ${X.foe} will try to crack it.`)}
function duBoard(){$('#mgBoard').innerHTML=`<div>🔒 Your number: <b>${X.mine}</b> &nbsp;·&nbsp; ${X.foe}: <b>??</b></div>`}
function duFire(g){if(X.ph==='pick'){X.mine=g;X.ph='play';X.kLo=1;X.kHi=X.hi;duBoard();mgRangeUI();
  if(X.first)mgSet('Secret locked 🔒 You strike first — guess your rival’s number!');else{X.busy=true;mgSet(`Secret locked 🔒 ${X.foe} strikes first…`);setTimeout(duAI,900)}return}
 X.g++;if(g===X.secret){const m=mgm('duel'),pts=Math.max(30,110-10*X.g)+15*Math.min(m.s||0,5);X.score=pts;X.won=1;m.s=(m.s||0)+1;burst(['🏆','✨'],24);sfx('ding');mgSet(`🏆 You cracked it in ${X.g}! +${pts}`);return mgOver('Victory')}
 const up=g<X.secret;up?X.kLo=Math.max(X.kLo,g+1):X.kHi=Math.min(X.kHi,g-1);X.hist.push({txt:`YOU ${up?'↑':'↓'}${g}`,c:'#e6c15a'});mgChips();mgRangeUI();
 mgSet(`${up?'Higher':'Lower'}! ${X.foe} is thinking…`);X.busy=true;setTimeout(duAI,900)}
function duAI(){if(X.done)return;const a=X.ai;a.n++;const g=Math.random()<X.acc&&a.lo<=a.hi?(a.lo+a.hi)>>1:rnd(1,X.hi),fn=X.foe.replace('GEN. ','');
 if(g===X.mine){X.hist.push({txt:`${fn} ✓${g}`,c:'#ff4d1a'});mgChips();const m=mgm('duel');m.s=0;X.score=10;X.won=0;sfx('buzz');shake();mgSet(`💀 ${X.foe} cracked your number (${X.mine}) in ${a.n}!`);return mgOver('Defeat')}
 const low=g<X.mine;low?a.lo=Math.max(a.lo,g+1):a.hi=Math.min(a.hi,g-1);X.hist.push({txt:`${fn} ${low?'↑':'↓'}${g}`,c:'#6fb3e0'});mgChips();X.busy=false;
 mgSet(`${X.foe} guessed ${g} — ${low?'too low':'too high'}. Your turn!`)}
// -- Arena Gauntlet --
function gtInit(){X.r=0;X.sc=3;X.fo=2;X.sh=2;X.cl=0;X.focus=0;gtRound(true)}
function gtRound(first){X.r++;X.lo=1;X.hi=GT[X.r-1];X.secret=rndS(1,X.hi);X.kLo=1;X.kHi=X.hi;X.att=0;X.maxA=Math.floor(Math.log2(X.hi))+2;X.hist=[];X.busy=false;X.scanned=0;mgChips();mgRangeUI();gtPw();mgUpd();
 mgSet(first?'🛡️ No breaks. SCAN ×3 · FOCUS ×2 · SHIELD ×2 — they never refill.':`Round ${X.r}: 1–${X.hi}, ${X.maxA} attempts.`)}
function gtPw(){const b=n=>$(`#mgPw [data-mp=${n}]`);if(!b('SCAN'))return;b('SCAN').querySelector('i').textContent=X.sc;b('FOCUS').querySelector('i').textContent=X.fo;b('SHIELD').querySelector('i').textContent=X.sh;
 b('SCAN').disabled=X.sc<=0||!!X.scanned||X.busy;b('FOCUS').disabled=X.fo<=0||!!X.focus||X.busy;b('SHIELD').disabled=true}
function gtPow(n){if(n==='SCAN'&&X.sc>0&&!X.scanned){X.sc--;X.scanned=1;const mid=(X.kLo+X.kHi)>>1,up=X.secret>mid;up?X.kLo=Math.max(X.kLo,mid+1):X.kHi=Math.min(X.kHi,mid);mgRangeUI();mgSet(`SCAN: the secret lies in the ${up?'UPPER':'LOWER'} half${PAR(X.kLo,X.kHi)}.`)}
 else if(n==='FOCUS'&&X.fo>0&&!X.focus){X.fo--;X.focus=1;mgSet('FOCUS active — your next guess shows the exact closeness!')}else return;
 sfx('powerup');gtPw()}
function gtFire(g){X.att++;const foc=X.focus;X.focus=0;
 if(g===X.secret){const left=X.maxA-X.att,pts=8+4*X.r+3*left;X.score+=pts;X.cl++;sfx('ding');ft('+'+pts);
  if(X.r>=GT.length){X.score+=150;burst(['🏆','✨'],30);return mgOver('🏆 CHALLENGE CLEARED! +150')}
  X.busy=true;gtPw();mgSet(`✅ Round ${X.r} cleared! +${pts} — next round…`);setTimeout(()=>{if(!X.done)gtRound()},650);return}
 if(X.att>=X.maxA){if(X.sh>0){X.sh--;X.busy=true;gtPw();sfx('powerup');mgSet(`🛡️ SHIELD absorbed the loss (it was ${X.secret}).`);mgUpd();
   setTimeout(()=>{if(X.done)return;if(X.r>=GT.length)return mgOver('Challenge survived');gtRound()},900);return}
  return mgFail(`Fallen in round ${X.r}. It was ${X.secret}.`)}
 mgHint(g,foc);gtPw()}
// ---- v100: ★ Endless Tower (solo roguelike: ranges grow every floor, draft a relic between floors, ranked by floor reached) ----
const TWR={wind:['❤️','Extra Attempt','+1 attempt on every floor',3],free:['🎁','Free Guess','Every 3rd guess on a floor is free',1],oracle:['🔮','Odd or Even','Every floor, you learn if the secret is odd or even',1],halve:['🧭','Which Half?','Every floor starts by showing which half the secret is in',1],head:['🔦','Head Start','Every floor starts with a fifth of the range ruled out',2],scan:['🔍','Scan Pack','+2 SCANs: each one shows which half the secret is in',5],focus:['🎯','Focus Pack','+2 FOCUS: your next guess shows how close you are, in %',5],gold:['💰','Bonus Points','+50% points for every floor you clear',1],lucky:['⚡','Lucky Shot','Win a floor on your first guess for triple points',1],net:['🛡️','Safety Net','Lose a floor and get one more try, with a new secret',2],
 digit:['🔢','Last Digit','Every floor starts by showing the last digit of the secret',1],prime:['🧮','Prime Sense','Every floor starts by telling you if the secret is PRIME or not',1],combo:['🔥','Streak Fire','+6% points for each floor cleared in a row (up to +30%). A fall or a Safety Net resets it',2],torch:['🕯️','Torch Keeper','When the tower stops you, a chance (35%, or 70% with 2) that no torch is burned. Climb only',2],ward:['🧱','Warden’s Ward','Tight, Guardian and Titan floors no longer take attempts away',1],
 heart:['💗','Heart Pack','+2 spare hearts: when your tries run out, a spare heart gives you 1 more try (auto). Boost, lasts 30 min',5],anchor:['⚓','Anchor','Leave the tower and come back with every relic and boost, no halving. Lasts 60 min',1]};
const twHi=f=>{const v=Math.round(10*Math.pow(1.4,f-1));return Math.min(999,v>=50?Math.round(v/5)*5:v)},twAtt=f=>Math.max(2,Math.ceil(Math.log2(twHi(f)+1))+3-Math.floor((f-1)/4)),twShuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function twInit(){X.f=0;X.sc=1;X.fo=1;X.net=0;X.hr=0;X.rest=0;X.cm=0;X.rel={};X.focus=0;X.busy=true;X.intro=1;X.drafting=0;X.maxA=0;X.att=0;$('#mgIn').style.display='none';
 $('#mgPw').style.gridTemplateColumns='repeat(2,1fr)';$('#mgPw').innerHTML=['SCAN','FOCUS'].map(n=>`<button data-mp=\"${n}\">${ic(n)}<span>${n}</span><i></i></button>`).join('');twPw();
 twIntro()}

/* v138: the seasonal marathon tower now drafts a relic every EV_REL (5) floors instead of every floor; tower titles (TW_T) show on the intro and rankings, and 📤 BRAG shares your floor. */
/* v135: PERMANENT CLIMB. The tower is now one saved climb (PRO.twc: f floor, rel relics, sc/fo/net stock, pd pending drafts, tq torches, sd streak). Relics only every 5th floor; Guardian every 10th, Titan every 50th, random twists from floor 12. Falls burn torches. The seasonal marathon (X.ev) keeps the old fresh-run rules. Tune: TQ_N/TQ_MS/TQ_G, twHiP, twAttP, twTw. */
const EV_REL=5,TW_T=[[1000,'👑','Eternal'],[500,'🌌','Cloud Breaker'],[250,'🦅','Sky Sovereign'],[200,'🌠','Sky Rider'],[100,'🏛️','Tower Warden'],[50,'⚔️','Spire Walker'],[25,'🧗','Climber'],[10,'🪜','Apprentice']],twTitle=f=>TW_T.find(t=>f>=t[0])||null,TQ_N=5,TQ_MS=27e5,TQ_G=3,twDn=d=>Date.UTC(Math.floor(d/1e4),Math.floor(d/100)%100-1,d%100)/864e5,twDay=()=>{const d=new Date();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()};
function twc(){if(!PRO.twc){const b=(PRO.mg&&PRO.mg.tower&&PRO.mg.tower.f)||0;PRO.twc={f:Math.max(1,b),rel:{},sc:1,fo:1,net:0,pd:b>1?Math.min(6,Math.floor(b/5)):0,tq:{n:TQ_N,t:0},sd:0,ld:0}}const c=PRO.twc;if(!c.ex)c.ex={};if(c.hr==null)c.hr=0;if(c.hw==null)c.hw=Math.max(0,c.f-1);return c}
function twTq(){const q=twc().tq,now=Date.now();if(q.n<TQ_N){const k=Math.floor((now-q.t)/TQ_MS);if(k>0){q.n=Math.min(TQ_N,q.n+k);q.t=q.n>=TQ_N?now:q.t+k*TQ_MS}}else q.t=now;return q}
const twTqTxt=()=>{const q=twTq();if(q.n>=TQ_N)return'';const m=Math.max(1,Math.ceil((q.t+TQ_MS-Date.now())/6e4));return m>=60?Math.floor(m/60)+'h '+(m%60)+'m':m+'m'};
function twBurn(){const q=twTq();if(q.n>=TQ_N)q.t=Date.now();q.n=Math.max(0,q.n-1);LS.set('ms_pro',PRO)}
function twSave(){if(!X||X.ev)return;const c=twc();c.rel=X.rel;c.sc=X.sc;c.fo=X.fo;c.net=X.net;c.hr=X.hr||0;c.cm=X.cm||0;LS.set('ms_pro',PRO)}
/* v170: TIMED RELICS + LEAVING COSTS. Relics last TW_RT (60 min), boost packs (SCAN/FOCUS/Heart) TW_BT (30 min); the clock runs in real time, c.ex {id:expiry}. Leaving the tower (back button or closing the app) for more than TW_GR (3 min) costs half your relics and boosts on return (twReturn), unless you hold the Anchor. Running out of torches never counts as leaving. A fall steps you back 1 floor (twFall); rewards, drafts and quest credit only come the first time a floor is cleared (c.hw = highest cleared floor). Tune: TW_RT, TW_BT, TW_GR. */
const TW_RT=36e5,TW_BT=18e5,TW_GR=18e4;
const twLeft=id=>{const e=(twc().ex||{})[id];if(!e)return'';const m=Math.max(1,Math.ceil((e-Date.now())/6e4));return m>=60?Math.floor(m/60)+'h'+(m%60?(m%60)+'m':''):m+'m'};
const twExpToast=g=>toast('⌛ <b>'+g.map(id=>TWR[id][0]+' '+TWR[id][1]).join(', ')+' faded</b><br><small>Relics last 60 min, boosts 30</small>');
function twExp(){if(!X||X.ev)return[];const c=twc(),now=Date.now(),ex=c.ex,gone=[];
 for(const id of Object.keys(X.rel)){if(X.rel[id]>0&&!ex[id])ex[id]=now+(twSup(id)?TW_BT:TW_RT)}
 for(const id of Object.keys(ex)){if(ex[id]>now)continue;delete ex[id];if(!(X.rel[id]>0))continue;gone.push(id);delete X.rel[id];
  if(id==='scan')X.sc=Math.min(X.sc,1);else if(id==='focus')X.fo=Math.min(X.fo,1);else if(id==='heart')X.hr=0;else if(id==='net')X.net=0}
 if(gone.length)twSave();else LS.set('ms_pro',PRO);return gone}
function twStamp(){if(!X||X.k!=='tower'||X.ev)return;const c=twc();if(X.rest){c.lv=0;return}if(X.intro||!X.f)return;c.lv=Date.now();LS.set('ms_pro',PRO)}
function twReturn(){const c=twc(),lv=c.lv;c.lv=0;if(!lv||Date.now()-lv<TW_GR){LS.set('ms_pro',PRO);return false}
 if(c.rel.anchor>0){toast('⚓ <b>The Anchor holds</b><br><small>You keep every relic and boost</small>');LS.set('ms_pro',PRO);return false}
 const now=Date.now(),ex=c.ex,ids=Object.keys(c.rel).filter(id=>!twSup(id)&&c.rel[id]>0);
 twShuf(ids).slice(0,Math.floor(ids.length/2)).forEach(id=>{delete c.rel[id];delete ex[id]});
 for(const id of Object.keys(c.rel)){if(c.rel[id]>0&&ex[id]&&ex[id]>now)ex[id]=now+Math.floor((ex[id]-now)/2)}
 c.sc=Math.ceil((c.sc||0)/2);c.fo=Math.ceil((c.fo||0)/2);c.hr=Math.ceil((c.hr||0)/2);c.net=Math.ceil((c.net||0)/2);if(!c.net)delete c.rel.net;
 LS.set('ms_pro',PRO);toast('🪫 <b>Welcome back</b><br><small>The tower took half your relics and boosts. Floor '+c.f+' is still yours.</small>');return true}
function twTimer(){clearInterval(window._twT);window._twT=setInterval(()=>{if(!X||X.k!=='tower'){clearInterval(window._twT);return}if(X.ev||X.intro||X.busy||X.drafting||X.fin||X.done)return;const g=twExp();if(g.length){twExpToast(g);twPw();mgUpd()}twRelBar()},20000)}
document.addEventListener('visibilitychange',()=>{try{if(!X||X.k!=='tower'||X.ev||X.intro||X.fin||X.abandon)return;if(document.hidden)twStamp();else if(twReturn()){const c=twc();X.sc=c.sc;X.fo=c.fo;X.net=c.net;X.hr=c.hr;twRelBar();twPw();mgUpd()}}catch(e){}});
addEventListener('pagehide',()=>{try{twStamp()}catch(e){}});
function twStreak(c){const d=twDay();if(c.ld===d)return;c.sd=c.ld&&twDn(d)-twDn(c.ld)===1?(c.sd||0)+1:1;c.ld=d}
const twHiP=f=>{const v=Math.round(10*Math.pow(1.09,f-1));return Math.min(999,v>=50?Math.round(v/5)*5:v)},twSpare=f=>f<=10?2:f<=40?1:f<=120?0:-Math.min(2,1+Math.floor((f-121)/150)),twAttP=f=>Math.max(2,Math.ceil(Math.log2(twHiP(f)+1))+twSpare(f));
/* v169: TOWER TRIES. Perfect play (halving the range) needs ceil(log2(range+1)) guesses. Spare guesses on top of that: +2 floors 1-10, +1 to floor 40, 0 to floor 120, then -1 (and -2 from floor 271), so deep floors need SCANs, relics and clean play. Guardian/Titan penalties never push a floor below k-2. Mercy: falling on the same floor twice in a row gives +1, then +2 attempts there (twMercy). Tune: twSpare, twMaxP, TQ_MS. */
const twMercy=f=>{const m=PRO.twc&&PRO.twc.mf;return m&&m.f===f?Math.min(2,m.n):0};
function twMaxP(f,hi){const k=Math.ceil(Math.log2(hi+1)),a=X.tw&&X.tw.a?X.tw.a:0,pen=a&&!(X.rel.ward&&a<0)?a:0,base=twAttP(f);let b=base+pen;if(pen<0)b=Math.max(b,Math.min(base,k-2));return Math.max(2,b+(X.rel.wind||0)+twMercy(f))}
const twTw=f=>{if(f%50===0)return{e:'🗿',n:'TITAN',d:'−2 attempts · big reward',a:-2,g:3};if(f%10===0)return{e:'👹',n:'GUARDIAN',d:'−1 attempt · bonus coins',a:-1,g:1};if(f<12)return null;const r=(f*2654435761>>>0)%100;return r<8?{e:'🎯',n:'TIGHT',d:'−1 attempt',a:-1}:r<16?{e:'🧊',n:'FROZEN',d:'SCAN and FOCUS locked',l:1}:r<24?{e:'🍀',n:'BLESSED',d:'+1 attempt',a:1}:null};
function twIntro(){if(!X||X.k!=='tower'||!X.intro)return;const m=mgm('tower');let h;try{twTh(X.ev?1:twc().f)}catch(e){}
 if(X.ev)h=`<b>★ ENDLESS TOWER</b><p style="margin:8px 0"><small>Climb as high as you can. Each floor has a bigger range and fewer spare attempts. Every 5th floor, pick 1 of 3 relics. You hold 3: after that, swap one out or amplify one. A fall ends the climb.</small></p><div>🗼 Best floor <b>${m.f||0}</b></div><button data-tw="go" style="width:100%;margin-top:10px">▶ START CLIMB</button>`;
 else{const c=twc(),q=twTq(),w=twTqTxt(),fresh=c.f<=1&&!(m.f>1);h=`<b>★ ENDLESS TOWER</b><p style="margin:8px 0"><small>Saved climb · a relic every 5 floors · a fall drops you 1 floor and burns a 🔥 torch.</small></p><div>🗼 You are on floor <b>${c.f}</b> · best <b>${m.f||0}</b><br>${TWZ[twZi(c.f)].e} ${twZn(c.f)}${(t=>t?'<br>'+t[1]+' <b>'+t[2]+'</b>':'')(twTitle(m.f||0))}<br>🔥 Torches <b>${q.n}/${TQ_N}</b>${w?' · next in '+w:''}${c.sd>1?'<br>📅 '+c.sd+'-day climbing streak':''}<br><small id="twRank">${m.f?'…':'Climb to get ranked'}</small><br><small>💎 Next gem: floor ${twNextGem()[0]} (+${twNextGem()[1]})</small></div><p style="margin:8px 0"><small>⏳ Relics last 60 min, boosts 30 min.<br>⚠️ Leave for 3+ min and you return with <b>half</b> your relics and boosts (⚓ Anchor protects).</small></p><button data-tw="go" style="width:100%;margin-top:10px">▶ ${fresh?'START CLIMB':'CONTINUE · FLOOR '+c.f}</button><button data-tw="board" style="width:100%;margin-top:8px">🏆 RANKINGS</button><button data-tw=\"brag\" style=\"width:100%;margin-top:8px\">📤 BRAG ABOUT MY FLOOR</button>`}
 $('#mgBoard').innerHTML=`<div class="card" style="width:min(94%,360px);text-align:center">${h}</div>`;mgSet('');
 if(m.f)evTop('tower').then(a=>{const el=document.getElementById('twRank');if(el&&X&&X.k==='tower'&&X.intro)el.textContent=evRtxt(a,m.f)}).catch(()=>{const el=document.getElementById('twRank');if(el)el.textContent=''});twSync()}
function twRest(msg){X.busy=true;X.rest=1;$('#mgIn').style.display='none';$('#mgRange').textContent='';twPw();const g=PRO.gems||0;mgSet(msg);
 $('#mgBoard').innerHTML=`<div class="card" style="width:min(94%,360px);text-align:center"><b>🕯️ THE TORCHES ARE OUT</b><p style="margin:8px 0"><small>Your climb is saved at floor <b>${X.f}</b> with all your relics. A torch relights in <b>${twTqTxt()||'a moment'}</b>. Come back later and carry on.</small></p><button data-tw="again" style="width:100%">🔥 TRY AGAIN</button><button data-tw="refill" style="width:100%;margin-top:8px">💎 REFILL TORCHES · ${TQ_G} gems (you have ${g})</button><button data-tw="board" style="width:100%;margin-top:8px">🏆 RANKINGS</button></div>`}
function twResume(){if(!X||X.k!=='tower'||X.ev)return;if(twTq().n<1)return twRest('🕯️ No torches yet.');X.rest=0;X.busy=false;$('#mgIn').style.display='flex';twFloor(true)}
function twFall(){{const c=twc();c.mf=c.mf&&c.mf.f===X.f?{f:X.f,n:c.mf.n+1}:{f:X.f,n:1}}X.busy=true;sfx('buzz');shake();vib([70,40,70]);X.cm=0;twc().cm=0;const kept=!!X.rel.torch&&Math.random()<Math.min(.8,.35*X.rel.torch);if(kept)toast('🕯️ <b>Torch Keeper</b><br><small>Your torch stays lit.</small>');else twBurn();const q=twTq();let msg=`🕯️ The tower stops you on floor ${X.f}. It was ${X.secret}.`;if(X.f>1){X.f--;twc().f=X.f;msg+=` ⬇️ You drop back to floor ${X.f}.`}twSave();
 if(q.n>0){mgSet(msg+` 🔥 ${q.n}/${TQ_N} torches left.`);setTimeout(()=>{if(X&&X.k==='tower'&&!X.done)twFloor(true)},1700)}else twRest(msg+' No torches left.')}
function twNext(){if(X.ev)return X.f%EV_REL===0?twDraft():twFloor();const c=twc(),m=mgm('tower'),f=X.f,r0=rk(),l0=mlv(m.t);c.f=f+1;const nw=f>(c.hw||0);if(nw)c.hw=f;if(nw)try{qEv('tfloor')}catch(e){}twStreak(c);if(nw&&f%5===0)c.pd=(c.pd||0)+1;
 if(nw)m.t+=X.lp||0;if(X.score>m.b)m.b=X.score;let co=!nw||f%5?0:8+Math.min(42,Math.floor(f/10));if(nw&&X.tw&&X.tw.g)co+=30*X.tw.g;if(co){PRO.gold+=cx(co);ft('+'+co+' 💰')}if(nw&&f%5===0)PRO.xp+=xpg(4);
 const l1=mlv(m.t);if(l1>l0)PRO.gold+=cx(25*l1);if(rk()>r0)rankBrag(rk());if(rk()>r0)toast(`⬆️ RANK UP<br><b>${RANKS[rk()][0]}</b>`);
 twSave();if(f%5===0)twSync();try{twMile(f,c)}catch(e){}if(nw)try{twDown(f)}catch(e){}if(c.pd>0)twDraft();else twFloor()}
/* v156: milestone floors show Aris's brag card once each (c.bg remembers which). Floors: BGS in the Aris script. */
const TW_MS=[25,50,100,200,500,1000];
/* v157: ENDLESS TOWER ZONES. The backdrop changes every 25 floors (stone, clouds, stars, gold, then round again, with a roman numeral from floor 101 on) on a layer (#twBd) behind the tower screen. The 100th floor of every 100 is a NAMED BOSS: it keeps the Titan rules (-2 attempts, big reward) and only gains a name, a banner, a red glow and a "falls" toast. Retune: TWZ (zones), TW_ZF (floors per zone), TW_BOSS (names), and the CSS block ENDLESS TOWER ZONES. */
const TWZ=[{e:'🧱',n:'STONE KEEP'},{e:'☁️',n:'CLOUD TERRACES'},{e:'🌌',n:'STARLIT SPIRE'},{e:'🏆',n:'GOLDEN SUMMIT'}],TW_ZF=25,TW_RN=['','I','II','III','IV','V','VI','VII','VIII','IX','X'];
const TW_BOSS=['Gorgath the Gatekeeper','Nimbra Stormcaller','Vexar the Starless','Auric the Gilded King','Hollowmaw','Seraphex the Unbroken','Morthal Ironcrown','Ysolde of the Void','Kragnar the Colossus','Kiraxo the Eternal'];
const twZi=f=>Math.floor((Math.max(1,f)-1)/TW_ZF)%TWZ.length,twZn=f=>{const t=Math.floor((Math.max(1,f)-1)/(TW_ZF*TWZ.length))+1;return TWZ[twZi(f)].n+(t>1?' '+(TW_RN[t]||t):'')};
const twBossName=f=>{const k=Math.max(1,Math.round(f/100)),r=Math.floor((k-1)/TW_BOSS.length);return TW_BOSS[(k-1)%TW_BOSS.length]+(r?' '+(TW_RN[r+1]||r+1):'')};
const twBs=(f,t)=>f%100===0&&t?Object.assign({},t,{e:'👑',n:twBossName(f).toUpperCase(),b:1}):t;
let twBd=null,twBdK=-1;
function twTh(f){const m=$('#s-mg');if(!m)return;const z=twZi(f),R=Math.random;
 if(!twBd||!twBd.isConnected){twBd=document.createElement('div');twBd.id='twBd';twBd.setAttribute('aria-hidden','true');m.appendChild(twBd);twBdK=-1}
 if(twBdK!==z){twBdK=z;let h='<div class="bs"></div><div class="twZn"></div>',k;
  if(z===1){for(k=0;k<6;k++)h+=`<div class="cl" style="top:${(8+R()*70).toFixed(0)}%;width:${(40+R()*35).toFixed(0)}%;height:${(34+R()*30).toFixed(0)}px;opacity:${(.35+R()*.35).toFixed(2)};animation-duration:${(40+R()*50).toFixed(0)}s;animation-delay:-${(R()*60).toFixed(0)}s"></div>`}
  else if(z===2){h+='<span class="mn"></span>';for(k=0;k<44;k++){const sz=R()<.15?3:R()<.5?2:1;h+=`<i style="left:${(R()*100).toFixed(1)}%;top:${(R()*100).toFixed(1)}%;width:${sz}px;height:${sz}px;animation-delay:-${(R()*5).toFixed(1)}s;animation-duration:${(2+R()*3).toFixed(1)}s"></i>`}h+='<em class="sh" style="top:12%;left:78%"></em><em class="sh" style="top:34%;left:96%;animation-delay:-3.5s"></em>'}
  else if(z===3){for(k=0;k<16;k++)h+=`<b style="left:${(R()*98).toFixed(0)}%;font-size:${(9+R()*12).toFixed(0)}px;animation-duration:${(7+R()*8).toFixed(1)}s;animation-delay:-${(R()*12).toFixed(1)}s">✦</b>`}
  twBd.innerHTML=h;twBd.className='z'+z}
 const lo=Math.floor((Math.max(1,f)-1)/TW_ZF)*TW_ZF+1,l=twBd.querySelector('.twZn');if(l)l.textContent=TWZ[z].e+' '+twZn(f)+' · FLOORS '+lo+'–'+(lo+TW_ZF-1);
 m.classList.add('twT');m.classList.toggle('twB',f%100===0&&!(X&&X.ev))}
function twThOff(){const m=$('#s-mg');if(m)m.classList.remove('twT','twB')}
function twZone(f,retry){twTh(f);if(retry)return;
 if(f%100===0&&!X.ev){toast(`👑 <b>FLOOR ${f} BOSS</b><br><small>${twBossName(f)} bars the way · −2 attempts</small>`);try{shake();vib([40,30,80])}catch(e){}}
 else if(f>1&&(f-1)%TW_ZF===0){const Z=TWZ[twZi(f)];toast(`${Z.e} <b>${twZn(f)}</b><br><small>Floors ${f}–${f+TW_ZF-1} · the tower changes around you</small>`);try{burst([Z.e,'✨'],18)}catch(e){}}}
function twDown(f){if(f%100!==0)return;toast(`👑 <b>${twBossName(f)} falls!</b><br><small>Floor ${f} cleared · the way up is open</small>`);try{burst(['👑','✨','💥'],26)}catch(e){}}
function twMile(f,c){if(!TW_MS.includes(f)||!window.ARIS||!ARIS.brag)return;c.bg=c.bg||{};if(c.bg[f])return;c.bg[f]=1;twSave();setTimeout(()=>ARIS.brag(f,{share:twShare}),450)}
function twAct(a){if(!X||X.k!=='tower')return;sfx('click');if(a==='go'&&X.intro)twBegin();else if(a==='board')twBoard();else if(a==='brag')twBrag();else if(a==='again'){if(twTq().n>0)twResume();else{toast('🕯️ <b>No torch yet</b><br><small>Next one in '+twTqTxt()+'</small>')}}else if(a==='refill'){if((PRO.gems||0)>=TQ_G&&confirm('Spend '+TQ_G+' 💎 to relight all '+TQ_N+' torches?')){PRO.gems-=TQ_G;const q=twc().tq;q.n=TQ_N;q.t=Date.now();LS.set('ms_pro',PRO);twResume()}else if((PRO.gems||0)<TQ_G)toast('💎 You need '+TQ_G+' gems')}}
function twBegin(){if(!X||X.k!=='tower'||!X.intro)return;X.intro=0;if(X.ev){$('#mgIn').style.display='flex';return twFloor()}
 const c=twc(),m=mgm('tower'),lp=twReturn();X.rel=c.rel;X.sc=c.sc;X.fo=c.fo;X.net=c.net;X.hr=c.hr||0;X.rest=0;X.cm=c.cm||0;X.f=c.f-1;m.p++;qEv('mini');{const g=twExp();if(g.length&&!lp)twExpToast(g)}twTimer();twPw();
 if(twTq().n<1){X.f=c.f;return twRest('🕯️ The torches are out.')}
 if(c.pd>0)return twDraft();$('#mgIn').style.display='flex';twFloor()}
const TW_SLOTS=3,twSup=id=>id==='scan'||id==='focus'||id==='heart',twSlotIds=()=>Object.keys(X.rel).filter(id=>!twSup(id)&&X.rel[id]>0);
function twRelBar(){const e=twSlotIds(),q=X.ev?null:twTq(),all=e.concat(X.hr>0?['heart']:[]),t=id=>!X.ev&&twLeft(id)?`<small style="display:block;font-size:.4em;opacity:.8">${twLeft(id)}</small>`:'';$('#mgBoard').innerHTML=all.length?`<div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;font-size:1.5rem">${all.map(id=>`<span data-ri="${id}" style="cursor:pointer;text-align:center">${TWR[id][0]}${id==='heart'?'<sup style="font-size:.55em">×'+X.hr+'</sup>':X.rel[id]>1?'<sup style="font-size:.55em">×'+X.rel[id]+'</sup>':''}${t(id)}</span>`).join('')}</div><small>Relics ${e.length}/${TW_SLOTS} · tap to read</small>`:''}
function twInfo(id){if(!X||X.k!=='tower'||!(X.rel[id]||(id==='heart'&&X.hr>0)))return;sfx('click');const L=!X.ev&&twLeft(id)?' ⏳ '+twLeft(id)+' left':'';mgSet(`${TWR[id][0]} ${TWR[id][1]}${id==='heart'?' ×'+(X.hr||0):X.rel[id]>1?' ×'+X.rel[id]:''}: ${TWR[id][2]}${L}`)}
const twGemAt=f=>f%10?0:f%100===0?5:f%50===0?3:1,twNextGem=()=>{const m=(Math.floor(((PRO.gm&&PRO.gm.tw)||0)/10)+1)*10;return[m,twGemAt(m)]};
function twFloor(retry){if(!retry)X.f++;if(!X.ev){const g=twExp();if(g.length)twExpToast(g)}const f=X.f,hi=twHi(f);
 if(!retry&&twGemAt(f)&&f>((PRO.gm&&PRO.gm.tw)||0)){PRO.gm=PRO.gm||{};PRO.gm.tw=f;gems(twGemAt(f),'🗼 Endless Tower floor '+f);ft('💎 +'+twGemAt(f))}const P=!X.ev,hi2=P?twHiP(f):hi;X.tw=P?twBs(f,twTw(f)):null;if(P){const c=twc(),m=mgm('tower');c.f=f;if(f>(m.f||0))m.f=f;LS.set('ms_pro',PRO)}X.lo=1;X.hi=hi2;X.secret=rndS(1,hi2);X.maxA=P?twMaxP(f,hi2):twAtt(f)+(X.rel.wind||0);X.att=0;X.gc=0;X.focus=0;X.hist=[];X.busy=false;X.drafting=0;
 const hi3=X.hi;let a=1,b=hi3;const n=X.rel.head||0;if(n){const sz=Math.max(3,Math.ceil(hi3*Math.pow(.8,n))),st=Math.min(hi3-sz+1,Math.max(1,X.secret-rnd(0,sz-1)));a=st;b=st+sz-1}
 const notes=[];if(X.rel.oracle)notes.push(`🔮 ${X.secret%2?'ODD':'EVEN'}`);if(X.rel.digit)notes.push(`🔢 ends in ${X.secret%10}`);if(X.rel.prime)notes.push(isPrime(X.secret)?'🧮 PRIME':'🧮 not prime');if(X.rel.combo&&X.cm>0)notes.push(`🔥 ${X.cm} in a row`);
 if(X.rel.halve&&b-a>1){const mid=(a+b)>>1,up=X.secret>mid;up?a=mid+1:b=mid;notes.push(`🧭 ${up?'UPPER':'LOWER'} half`)}
 X.kLo=a;X.kHi=b;mgChips();mgRangeUI();twRelBar();twPw();mgUpd();const q2=X.ev?null:twTq(),bits=notes.slice();if(X.tw)bits.unshift(`${X.tw.e} ${X.tw.n}: ${X.tw.d}`);if(!X.ev&&twMercy(f))bits.push(`💗 Mercy: +${twMercy(f)} attempt${twMercy(f)>1?'s':''}`);if(q2&&q2.n<=2)bits.push(`🔥 ${q2.n} torch${q2.n===1?'':'es'} left`);mgSet(bits.length?bits.join(' · '):'Strike a number!');
 if(f>1&&f%5===0){burst(['🗼','✨'],16);ft('FLOOR '+f)}try{twZone(f,retry)}catch(e){}}
function twPw(){const b=n=>$(`#mgPw [data-mp=${n}]`);if(!b('SCAN'))return;b('SCAN').querySelector('i').textContent=X.sc;b('FOCUS').querySelector('i').textContent=X.fo;
 const lk=!!(X.tw&&X.tw.l);b('SCAN').disabled=lk||X.sc<=0||X.busy||!X.f||X.kHi-X.kLo<1;b('FOCUS').disabled=lk||X.fo<=0||X.busy||!X.f||!!X.focus}
function twPow(n){if(!X||X.k!=='tower'||X.busy||!X.f)return;
 if(n==='SCAN'&&X.sc>0&&X.kHi-X.kLo>=1){X.sc--;const mid=(X.kLo+X.kHi)>>1,up=X.secret>mid;up?X.kLo=Math.max(X.kLo,mid+1):X.kHi=Math.min(X.kHi,mid);mgRangeUI();mgSet(`🔍 SCAN: the secret is in the ${up?'UPPER':'LOWER'} half${PAR(X.kLo,X.kHi)}.`)}
 else if(n==='FOCUS'&&X.fo>0&&!X.focus){X.fo--;X.focus=1;mgSet('🎯 FOCUS on — your next guess shows how close you are!')}else return;
 sfx('powerup');twPw()}
function twFire(g){X.gc++;const free=!!X.rel.free&&X.gc%3===0,foc=X.focus;X.focus=0;if(!free)X.att++;
 if(g===X.secret){const left=X.maxA-X.att;let pts=8+2*X.f+2*left;if(X.rel.gold)pts=Math.round(pts*1.5);if(X.rel.lucky&&X.gc===1)pts*=3;if(X.rel.combo)pts=Math.round(pts*(1+Math.min(.3,.06*(X.cm||0))*X.rel.combo));X.cm=(X.cm||0)+1;X.score+=pts;X.lp=pts;sfx('ding');ft('+'+pts);X.busy=true;twPw();mgUpd();mgSet(`✅ Floor ${X.f} cleared! +${pts}`);setTimeout(()=>{if(!X.done&&X.k==='tower')twNext()},700);return}
 if(!free&&X.att>=X.maxA){if(X.hr>0){X.hr--;X.maxA++;sfx('powerup');mgHint(g,foc);mgSet($('#mgMsg').textContent+' 💗 Spare heart: +1 try!');twSave();twRelBar();twPw();mgUpd();return}if(X.net>0){X.net--;X.cm=0;X.busy=true;sfx('powerup');twPw();mgUpd();mgSet(`🛡️ Safety Net! It was ${X.secret}. Same floor, new secret…`);setTimeout(()=>{if(!X.done&&X.k==='tower')twFloor(true)},1100);return}
  if(!X.ev)return twFall();return mgFail(`The tower stops you on floor ${X.f}. It was ${X.secret}.`)}
 mgHint(g,foc);if(free)mgSet($('#mgMsg').textContent+' 🎁 Free guess!');twPw()}
/* v140: VARIETY. A draft offers relics you do not own yet first, never repeats the previous offer (when enough others remain), and shows at most one Scan/Focus pack unless nothing else is left. Stackable relics you already hold only fill empty slots. Last offer is kept in PRO.twc.lo (X.lo in the marathon). */
function twDraft(){const own=id=>X.rel[id]||0,PK=twSup,full=twSlotIds().length>=TW_SLOTS,pool=Object.keys(TWR).filter(id=>X.ev?(id!=='torch'&&id!=='anchor'&&own(id)<TWR[id][3]):PK(id)||(id==='net'?X.net<3:own(id)<TWR[id][3]));if(!pool.length){if(!X.ev){twc().pd=0;twSave()}return twFloor()}
 const lo=(X.ev?X.lo:twc().lo)||[];let fr=pool.filter(id=>!lo.includes(id));if(fr.length<3)fr=pool;
 const nw=fr.filter(id=>!own(id)&&!PK(id)),pk=twShuf(fr.filter(PK)),od=fr.filter(id=>own(id)&&!PK(id));let o;
 if(full){/* slots full: always one amplify when one exists, then new relics (they replace one), then a pack */
  o=twShuf(od).slice(0,1);o=o.concat(twShuf(nw).slice(0,3-o.length));
  for(const l of [pk.slice(0,1),twShuf(od.filter(id=>!o.includes(id)))]){if(o.length>=3)break;o=o.concat(l.filter(id=>!o.includes(id)).slice(0,3-o.length))}}
 else{o=twShuf(nw.concat(pk.slice(0,1))).slice(0,3);for(const l of [od,pk.slice(1)]){if(o.length>=3)break;o=o.concat(twShuf(l.filter(id=>!o.includes(id))).slice(0,3-o.length))}}
 if(o.length<3)o=o.concat(twShuf(pool.filter(id=>!o.includes(id))).slice(0,3-o.length));
 if(X.ev)X.lo=o.slice();else{twc().lo=o.slice();twSave()}
 X.offer=o;X.busy=true;X.drafting=1;X.rp=null;$('#mgIn').style.display='none';$('#mgRange').textContent='';twPw();twOffer();
 mgSet(`✅ Floor ${X.f} cleared!${twGemAt(X.f+1)&&X.f+1>((PRO.gm&&PRO.gm.tw)||0)?' 💎 +'+twGemAt(X.f+1)+' waiting on the next floor':''}`)}
function twOffer(){const full=twSlotIds().length>=TW_SLOTS,tag=id=>{if(twSup(id))return'';if(X.rel[id])return' · ⬆ AMPLIFY to ×'+(X.rel[id]+1);return full?' · 🔁 REPLACES ONE':' · ✨ NEW'};
 $('#mgBoard').innerHTML=`<div style="width:min(94%,360px);display:flex;flex-direction:column;gap:8px"><div class="bm-head"><h2>${full?'Relics full · '+TW_SLOTS+'/'+TW_SLOTS:'Choose a relic'}</h2></div>${X.offer.map(id=>`<button class="bm-btn oRelic" data-tr="${id}"><span class="e">${TWR[id][0]}</span><span><b>${TWR[id][1]}${tag(id)}</b><br><small>${TWR[id][2]}</small></span></button>`).join('')}${full?'<button class="bm-btn" data-ts="1" style="justify-content:center">KEEP MY RELICS</button>':''}</div>`}
function twReplace(id){const o=twSlotIds();X.rp=id;$('#mgBoard').innerHTML=`<div style="width:min(94%,360px);display:flex;flex-direction:column;gap:8px"><div class="bm-head"><h2>${TWR[id][0]} ${TWR[id][1]} replaces…</h2></div>${o.map(k=>`<button class="bm-btn oRelic" data-tx="${k}"><span class="e">${TWR[k][0]}</span><span><b>${TWR[k][1]}${X.rel[k]>1?' ×'+X.rel[k]:''}</b><br><small>Lose this relic</small></span></button>`).join('')}<button class="bm-btn" data-tc="1" style="justify-content:center">← BACK</button></div>`}
function twDone(){if(!X.ev){const c=twc();c.pd=Math.max(0,(c.pd||0)-1);twSave();if(c.pd>0)return twDraft()}$('#mgIn').style.display='flex';twFloor()}
function twPick(id){if(!X||X.k!=='tower'||!X.drafting||!X.offer.includes(id))return;
 if(!twSup(id)&&!X.rel[id]&&twSlotIds().length>=TW_SLOTS){sfx('click');return twReplace(id)}
 twApply(id,null)}
function twApply(id,drop){X.drafting=0;X.rp=null;if(drop&&X.rel[drop]){delete X.rel[drop];if(!X.ev)delete twc().ex[drop];if(drop==='net')X.net=0}
 X.rel[id]=(X.rel[id]||0)+1;if(id==='scan')X.sc+=2;else if(id==='focus')X.fo+=2;else if(id==='net')X.net++;else if(id==='heart')X.hr=(X.hr||0)+2;if(!X.ev)twc().ex[id]=Date.now()+(twSup(id)?TW_BT:TW_RT);
 sfx('powerup');burst([TWR[id][0],'✨'],12);twDone()}
function twSwap(k){if(!X||X.k!=='tower'||!X.drafting||!X.rp||!X.rel[k]||!X.offer.includes(X.rp))return;twApply(X.rp,k)}
function twKeep(){if(!X||X.k!=='tower'||!X.drafting)return;X.drafting=0;X.rp=null;sfx('click');twDone()}
function twBank(){const m=mgm('tower');if(!X)return;if(X.f>(m.f||0))m.f=X.f;if(!X.ev&&X.f&&!X.busy&&X.att>0&&!X.drafting)twBurn();twStamp();LS.set('ms_pro',PRO);twSync()}
function twEnd(m){const nb=X.f>(m.f||0);m.f=Math.max(m.f||0,X.f);const rc=Object.values(X.rel||{}).reduce((a,b)=>a+b,0);
 X.stat=`🗼 <b>Floor reached: ${X.f}</b>${nb&&X.f>1?' · NEW BEST!':''}<br>Best floor: ${m.f} · Relics: ${rc}<br><small id=\"twRk\"></small>`;
 twSync().then(()=>evTop('tower')).then(a=>{const el=document.getElementById('twRk');if(el)el.textContent=evRtxt(a,m.f)}).catch(()=>{})}
async function twSync(force){const m=mgm('tower');if(!m.f||(!force&&m.f<=(m.fs||0)))return;try{const fx=await msFb(),{D:Z,db}=fx.F;await Z.set(Z.ref(db,'tower/'+fx.uid),{n:evSafe(S.n1),s:m.f,d:(PRO.twc&&PRO.twc.sd)||0});m.fs=m.f;LS.set('ms_pro',PRO)}catch(e){}}
function twShare(){const c=twc(),m=mgm('tower'),f=Math.max(c.f,m.f||0),t=twTitle(f),text=`🗼 I'm on floor ${f} of the MindStrike Endless Tower${t?' ('+t[1]+' '+t[2]+')':''}${c.sd>1?' · 🔥 '+c.sd+'-day climbing streak':''}. Can you climb higher?`,url=location.href.split('#')[0].split('?')[0];try{if(navigator.share)navigator.share({text,url}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(text+' '+url).then(()=>toast('📋 <b>Copied</b><br><small>Paste it anywhere to brag</small>'))}catch(e){}}
function twBrag(){try{const c=twc(),m=mgm('tower'),f=Math.max(c.f,m.f||0),ms=TW_MS.filter(x=>x<=f).pop();if(ms&&window.ARIS&&ARIS.brag)return ARIS.brag(ms,{share:twShare})}catch(e){}twShare()}
async function twBoard(){let ov=document.getElementById('twOv');
 if(!ov){ov=document.createElement('div');ov.id='twOv';ov.style.cssText='position:fixed;inset:0;z-index:99;background:rgba(0,0,0,.78);display:flex;align-items:center;justify-content:center;padding:16px';ov.onclick=e=>{if(e.target===ov||e.target.id==='twX')ov.remove()};document.body.appendChild(ov)}
 const paint=h=>{ov.innerHTML=`<div class=\"card\" style=\"width:min(92%,360px);text-align:center;max-height:80vh;overflow:auto\"><h2>🗼 TOWER RANKINGS</h2><div style=\"line-height:1.8;margin:8px 0\">${h}</div><button id=\"twX\" style=\"width:100%\">CLOSE</button></div>`};
 paint('Loading…');
 try{await twSync(true);const a=await evTop('tower'),rk=v=>1+a.filter(y=>y.s>v.s).length,row=v=>{const r=rk(v);return `${['🥇','🥈','🥉'][r-1]||r+'.'} ${evName(v.n)} — Floor <b>${v.s}</b>${(t=>t?' '+t[1]:'')(twTitle(v.s))}${v.d>1?' · 🔥'+v.d+'d':''}${v.me?' ← you':''}`},mi=a.findIndex(x=>x.me);
  let h=a.length?a.slice(0,20).map(row).join('<br>'):'No climbers yet. Be the first!';
  if(mi>=20)h+='<br>⋯<br>'+row(a[mi]);else if(mi<0)h+=`<br><small>${(mgm('tower').f||0)>0?(a.length>=100?'You are outside the top 100.':'Your floor is syncing…'):'Reach a floor to join the board.'}</small>`;
  paint(h)}catch(e){paint('Board unavailable. Check your connection, and make sure the updated Firebase rules are published.')}}
// -- Boss Rush --
/* v174: BOSS RUSH. One run through the ten world bosses (the top of each world's Kiraxo ladder, Rome's Imperator last), no shop and no refills between fights. SCAN / FOCUS / SHIELD are set by your Armory gear when the run starts and have to last all ten bosses: Galea = SCAN + FOCUS, Scutum = SHIELD charges + an extra try per layer (L3+), Gladius = bonus points per layer. Bought kits and relics are NOT used, so the board compares gear and skill. A boss has several shield layers; each layer is one hidden number (the range narrows layer by layer, like the real boss phase). Out of tries on a layer: a SHIELD charge absorbs it and the layer reforms with a new number; with none left the run ends. Score = points; ranked on Firebase path rush/<uid> = {n, s, b} (needs the rush rules in firebase-rules.json). Tune: RH (roster/order), RH_LY (layers), RH_HI (first-layer range), RH_SP (spare tries over perfect play). */
const RH=[
 {w:'ice',k:'frostgiant',n:'FROST GIANT KIRAXO',e:'\u{1F3D4}️',c:'#8fe0ff',t:'The cold remembers you.',f:'The glacier… cracks…'},
 {w:'buganda',k:'drumlord',n:'DRUM LORD KIRAXO',e:'\u{1F941}',c:'#f2b705',t:'Every drum calls your name.',f:'The drums… go quiet…'},
 {w:'gold',k:'scorpion',n:'SCORPION KIRAXO',e:'\u{1F982}',c:'#ffd45a',t:'The sands bite back.',f:'The dunes… take me…'},
 {w:'samurai',k:'tengu',n:'TENGU KIRAXO',e:'⛩️',c:'#ff4a68',t:'Strike true, or not at all.',f:'Honour… is yours…'},
 {w:'cyber',k:'mainframe',n:'MAINFRAME KIRAXO',e:'\u{1F306}',c:'#00e5ff',t:'Access denied.',f:'System… offline…'},
 {w:'jungle',k:'stampede',n:'STAMPEDE KIRAXO',e:'\u{1F334}',c:'#8be04a',t:'Feel the ground shake.',f:'The herd… scatters…'},
 {w:'elementa',k:'alchemist',n:'ALCHEMIST KIRAXO',e:'⚗️',c:'#f78fff',t:'Everything reacts to me.',f:'The reaction… ends…'},
 {w:'atlantis',k:'leviathan',n:'LEVIATHAN KIRAXO',e:'\u{1F531}',c:'#53d0ff',t:'The deep has no floor.',f:'I sink… at last…'},
 {w:'astral',k:'starmaw',n:'STAR MAW KIRAXO',e:'\u{1F30C}',c:'#c9a8ff',t:'Stars are only snacks.',f:'The stars… go dark…'},
 {w:'roman',k:'caesar',n:'IMPERATOR KIRAXO PRIME',e:'\u{1F3DB}️',c:'#ffb347',t:'Kneel before Rome.',f:'Rome… falls…'}];
/* Boss Rush scores run ~4x higher than other games, so coins, XP and mastery use score/4 (RH_PAY) */
const RH_PAY=4,rhPaySc=()=>Math.round(X&&X.k==='rush'?X.score/RH_PAY:X.score);
const RH_N=RH.length,RH_LY=[2,2,2,3,3,3,3,4,4,5],RH_HI=[15,25,40,60,90,130,200,300,500,800],RH_SP=[3,3,3,2,2,2,1,1,1,1];
const rhRange=(bi,li)=>Math.max(8,Math.round(RH_HI[bi]*Math.pow(.8,li)));
function rhGear(){const h=gl('h'),s=gl('s'),b=gl('b');return{sc:3+GSC[h],fo:2+GFO[h],sh:2+GSH[s],at:GAT[s],pt:GPT[b]}}
const rhLive=x=>X===x&&!x.done&&!x.abandon&&x.k==='rush';
function rhBg(B){const u=B.w==='elementa'?'var(--ebg)':B.w==='roman'?'url(img/boss_bg.webp)':`url(img/${B.w}_boss.webp)`;$('#s-mg').style.setProperty('--bg',u)}
function rhInit(){X.g=rhGear();X.sc=X.g.sc;X.fo=X.g.fo;X.sh=X.g.sh;X.bi=-1;X.li=0;X.lyN=0;X.bd=0;X.focus=0;X.scanned=0;X.intro=1;X.busy=true;X.maxA=0;X.att=0;X.t0=0;X.lp=0;
 $('#mgIn').style.display='none';$('#mgRange').textContent='';rhPw();rhIntro()}
function rhIntro(){const m=mgm('rush'),g=X.g;$('#s-mg').style.setProperty('--bg','url(img/boss_bg.webp)');
 $('#mgBoard').innerHTML=`<div class="card" style="width:min(94%,360px);text-align:center"><b>\u{1F451} BOSS RUSH</b><p style="margin:8px 0"><small>The generals of all ten worlds, back to back. No shop, no breaks, no refills: your gear sets what you carry and it has to last the whole run. Run out of tries on a layer with no 🛡️ left and the run is over.</small></p>
 <div class="rhKit"><span>🔍 SCAN <b>${g.sc}</b></span><span>🎯 FOCUS <b>${g.fo}</b></span><span>🛡️ SHIELD <b>${g.sh}</b></span></div>
 <small>${g.at?'🛡️ Scutum: +'+g.at+' try per layer · ':''}${g.pt?'🗡️ Gladius: +'+g.pt+' pts per layer':'Upgrade your gear in the Armory to carry more'}</small>
 <div class="rhRoad">${RH.map((b,i)=>`<i title="${b.n}" style="${i<(m.bb||0)?'':'opacity:.4'}">${b.e}</i>`).join('')}</div>
 <div>🏆 Best <b>${m.b||0}</b> · 👑 ${m.bb||0}/${RH_N} bosses${m.cl?' · ✅ cleared ×'+m.cl:''}<br><small id="rhRank">${m.b?'…':'Beat a boss to get ranked'}</small></div>
 <button data-rh="go" style="width:100%;margin-top:10px">▶ START THE RUSH</button><button data-rh="board" style="width:100%;margin-top:8px">🏆 RANKINGS</button></div>`;mgSet('');
 if(m.b)evTop('rush').then(a=>{const el=document.getElementById('rhRank');if(el&&X&&X.k==='rush'&&X.intro)el.textContent=evRtxt(a,m.b)}).catch(()=>{const el=document.getElementById('rhRank');if(el)el.textContent=''});rhSync()}
function rhAct(a){if(!X||X.k!=='rush')return;sfx('click');if(a==='go'&&X.intro)rhBegin();else if(a==='board')rhBoard()}
function rhBegin(){X.intro=0;X.t0=Date.now();rhBoss(0)}
function rhCard(){const B=RH[X.bi],pips=Array.from({length:X.lyN},(_,k)=>k<X.li?'💥':'🛡️').join('');
 $('#mgBoard').innerHTML=`<div class="rhB" style="--rc:${B.c}"><div class="rhP">${BZ.svg(B.k,'emperor',B.k)}</div><div class="rhI"><small>${WNM[B.w]||B.w} · BOSS ${X.bi+1}/${RH_N}</small><b>${B.n}</b><div class="rhS">${pips}</div></div></div>`;
 try{BZ.mood($('#mgBoard'),X.li>=X.lyN-1&&X.li>0?'rage':X.li>0?'hurt':'idle')}catch(e){}}
function rhBoss(i){const x=X,B=RH[i];x.bi=i;x.li=0;x.lyN=RH_LY[i];x.busy=true;x.hist=[];x.kLo=null;x.kHi=null;rhBg(B);rhCard();mgChips();$('#mgIn').style.display='none';$('#mgRange').textContent='';rhPw();mgUpd();
 sfx('powerup');shake(i===RH_N-1);toast(`${B.e} <b>BOSS ${i+1}/${RH_N}</b><br><small>${B.n}</small>`);try{BZ.mood($('#mgBoard'),'smug')}catch(e){}
 mgSet(`${B.n}: “${B.t}”`);setTimeout(()=>{if(!rhLive(x))return;x.busy=false;$('#mgIn').style.display='flex';rhLayer()},i===RH_N-1?2600:1900)}
function rhLayer(){const bi=X.bi,hi=rhRange(bi,X.li);X.lo=1;X.hi=hi;X.secret=rndS(1,hi);X.kLo=1;X.kHi=hi;X.maxA=Math.ceil(Math.log2(hi+1))+RH_SP[bi]+X.g.at;X.att=0;X.hist=[];X.scanned=0;X.focus=0;X.busy=false;
 rhCard();mgChips();mgRangeUI();rhPw();mgUpd();mgSet(`Shield layer ${X.li+1}/${X.lyN}: 1–${hi}, ${X.maxA} tries.`)}
function rhPw(){const b=n=>$(`#mgPw [data-mp=${n}]`);if(!b('SCAN'))return;b('SCAN').querySelector('i').textContent=X.sc;b('FOCUS').querySelector('i').textContent=X.fo;b('SHIELD').querySelector('i').textContent=X.sh;
 const off=X.busy||X.intro||X.done;b('SCAN').disabled=off||X.sc<=0||!!X.scanned||X.kHi==null||X.kHi-X.kLo<1;b('FOCUS').disabled=off||X.fo<=0||!!X.focus;b('SHIELD').disabled=true}
function rhPow(n){if(!X||X.k!=='rush'||X.busy||X.intro||X.done)return;
 if(n==='SCAN'&&X.sc>0&&!X.scanned&&X.kHi-X.kLo>=1){X.sc--;X.scanned=1;const mid=(X.kLo+X.kHi)>>1,up=X.secret>mid;up?X.kLo=Math.max(X.kLo,mid+1):X.kHi=Math.min(X.kHi,mid);mgRangeUI();mgSet(`🔍 SCAN: the secret lies in the ${up?'UPPER':'LOWER'} half${PAR(X.kLo,X.kHi)}.`)}
 else if(n==='FOCUS'&&X.fo>0&&!X.focus){X.fo--;X.focus=1;mgSet('🎯 FOCUS active — your next guess shows the exact closeness!')}else return;
 sfx('powerup');rhPw()}
function rhFire(g){const x=X;x.att++;const foc=x.focus;x.focus=0;
 if(g===x.secret){const left=x.maxA-x.att;let pts=10+3*x.bi+2*left+x.g.pt;const crit=x.att===1;if(crit)pts*=2;x.score+=pts;x.lp=pts;x.li++;x.busy=true;sfx('ding');ft('+'+pts+(crit?' ⚡':''));
  if(x.li>=x.lyN){const bonus=50+25*x.bi;x.score+=bonus;x.bd=x.bi+1;rhFall(bonus);return}
  burst(['💥','🛡','✨','⚡'],18);shake();vib([50,30,70]);rhPw();mgUpd();mgChips();rhCard();mgSet(`💥 Shield layer broken! +${pts}${crit?' (first-strike ×2)':''}`);
  setTimeout(()=>{if(rhLive(x))rhLayer()},900);return}
 if(x.att>=x.maxA){
  if(x.sh>0){x.sh--;x.busy=true;rhPw();sfx('powerup');try{BZ.mood($('#mgBoard'),'smug')}catch(e){}mgSet(`🛡️ SHIELD holds! It was ${x.secret}. The layer reforms with a new number…`);mgUpd();setTimeout(()=>{if(rhLive(x))rhLayer()},1300);return}
  return rhLose()}
 mgHint(g,foc)}
function rhFall(bonus){const x=X,B=RH[x.bi];x.busy=true;rhPw();rhCard();try{BZ.mood($('#mgBoard'),'dead')}catch(e){}sfx('fanfare');shake(true);vib([80,40,120]);burst([B.e,'👑','✨','💥'],36);ft('👑 +'+bonus);mgUpd();
 if(x.bi>=RH_N-1){const bn=500+25*x.sh+10*x.sc+10*x.fo;x.score+=bn;x.clr=bn;mgSet(`👑 ${B.n} falls! “${B.f}” — ALL TEN GENERALS DOWN! +${bonus+bn}`);setTimeout(()=>{if(rhLive(x))mgOver('🏆 BOSS RUSH CLEARED! +'+bn+' (kit bonus)')},2200);return}
 mgSet(`👑 ${B.n} falls! +${bonus} · “${B.f}”`);setTimeout(()=>{if(rhLive(x))rhBoss(x.bi+1)},2400)}
function rhLose(){const B=RH[X.bi];try{BZ.mood($('#mgBoard'),'smug')}catch(e){}mgFail(`${B.n} stands. The number was ${X.secret}.`)}
function rhEnd(m,nb){const bd=X.bd,t=Math.max(1,Math.round((Date.now()-(X.t0||Date.now()))/1000)),clr=bd>=RH_N;if(nb)m.bs=bd;m.bb=Math.max(m.bb||0,bd);if(clr){m.cl=(m.cl||0)+1;if(!m.ft||t<m.ft)m.ft=t}
 X.stat=`👑 <b>Bosses defeated: ${bd}/${RH_N}</b>${nb&&X.score>0?' · NEW BEST!':''}<br>${clr?'🏆 Every general down':'Stopped by '+RH[Math.min(X.bi,RH_N-1)].n} · ${Math.floor(t/60)}m ${t%60}s${clr&&m.ft?' (fastest '+Math.floor(m.ft/60)+'m '+m.ft%60+'s)':''}<br><small id="rhRk"></small>`;LS.set('ms_pro',PRO);
 rhSync().then(()=>evTop('rush')).then(a=>{const el=document.getElementById('rhRk');if(el)el.textContent=evRtxt(a,m.b)}).catch(()=>{})}
async function rhSync(force){const m=mgm('rush');if(!m.b||(!force&&m.b<=(m.fs||0)))return;try{const fx=await msFb(),{D:Z,db}=fx.F;await Z.set(Z.ref(db,'rush/'+fx.uid),{n:evSafe(S.n1),s:m.b,b:Math.min(RH_N,m.bs||0)});m.fs=m.b;LS.set('ms_pro',PRO)}catch(e){}}
async function rhBoard(){let ov=document.getElementById('rhOv');
 if(!ov){ov=document.createElement('div');ov.id='rhOv';ov.style.cssText='position:fixed;inset:0;z-index:99;background:rgba(0,0,0,.78);display:flex;align-items:center;justify-content:center;padding:16px';ov.onclick=e=>{if(e.target===ov||e.target.id==='rhX')ov.remove()};document.body.appendChild(ov)}
 const paint=h=>{ov.innerHTML=`<div class="card" style="width:min(92%,360px);text-align:center;max-height:80vh;overflow:auto"><h2>👑 BOSS RUSH RANKINGS</h2><div style="line-height:1.8;margin:8px 0">${h}</div><button id="rhX" style="width:100%">CLOSE</button></div>`};
 paint('Loading…');
 try{await rhSync(true);const a=await evTop('rush'),rk=v=>1+a.filter(y=>y.s>v.s).length,row=v=>{const r=rk(v);return `${['🥇','🥈','🥉'][r-1]||r+'.'} ${evName(v.n)} — <b>${v.s}</b> pts · 👑 ${v.b||0}/${RH_N}${v.me?' ← you':''}`},mi=a.findIndex(x=>x.me);
  let h=a.length?a.slice(0,20).map(row).join('<br>'):'No challengers yet. Be the first!';
  if(mi>=20)h+='<br>⋯<br>'+row(a[mi]);else if(mi<0)h+=`<br><small>${(mgm('rush').b||0)>0?(a.length>=100?'You are outside the top 100.':'Your score is syncing…'):'Finish a run to join the board.'}</small>`;
  paint(h)}catch(e){paint('Board unavailable. Check your connection, and make sure the updated Firebase rules are published.')}}
// -- Treasure Hunt --
function huInit(){X.base=Math.min(6,4+(mlv(mgm('hunt').t)>>1));X.n=0;X.found=0;huNext()}
function huNext(){X.n++;const s=X.size=Math.min(8,X.base+((X.n-1)>>1));X.digs=s+1;X.tr=[rnd(0,s-1),rnd(0,s-1)];X.dug={};X.dugT={};X.busy=false;huGrid();mgUpd();mgSet(`💎 Hunt ${X.n}/5 — grid ${s}×${s}. Dig up the treasure! ${X.digs} digs.`)}
function huGrid(){const s=X.size;$('#mgBoard').innerHTML=`<div class="mgg" style="grid-template-columns:repeat(${s},1fr)">`+Array.from({length:s*s},(_,i)=>{const d=X.dug[i];return `<button data-hc="${i}" class="${d?'dug':''}" ${d?'disabled':''} style="${d&&d!=='💎'?'color:'+TC[X.dugT[i]]:''}">${d||i+1}</button>`}).join('')+'</div>'}
function huDig(i){if(!X||X.done||X.busy||X.dug[i])return;X.dugT=X.dugT||{};const s=X.size,d=Math.abs((i/s|0)-X.tr[0])+Math.abs(i%s-X.tr[1]);X.digs--;sfx('click');
 if(d===0){X.dug[i]='💎';const pts=40+15*X.digs+10*X.n;X.score+=pts;X.found++;X.busy=true;sfx('ding');burst(['💎','✨','🪙'],22);huGrid();mgUpd();
  if(X.n>=5){X.score+=100;mgSet(`💎 FOUND! +${pts} — all 5 treasures! +100 bonus`);return mgOver('All 5 treasures found!')}
  mgSet(`💎 FOUND! +${pts}`);setTimeout(()=>{if(!X.done){X.dugT={};huNext()}},1100);return}
 const t=d<=1?'blazing':d<=2?'hot':d<=3?'warm':d<=5?'cold':'freezing';X.dug[i]=TE[t];X.dugT[i]=t;tone(300+(6-Math.min(d,6))*110,.1,'triangle');huGrid();mgUpd();
 if(X.digs<=0){X.dug[X.tr[0]*s+X.tr[1]]='💎';huGrid();return mgFail('The treasure slipped away…')}
 mgSet(`${TE[t]} ${LBL[t]} — ${X.digs} digs left`)}

// -- Codebreaker (v31) --
const CBN=[9,8,8,7,7];
function cbInit(){X.r=0;X.cl=0;cbRound(true)}
function cbRound(first){X.r++;X.lo=100;X.hi=999;const d=[1,2,3,4,5,6,7,8,9];for(let i=d.length-1;i>0;i--){const j=rnd(0,i);[d[i],d[j]]=[d[j],d[i]]}
 X.code=d.slice(0,3).join('');X.att=0;X.maxA=CBN[X.r-1];X.hist=[];X.busy=false;X.kLo=null;mgChips();mgRangeUI();mgUpd();
 mgSet(first?'🔐 A 3-digit vault code: digits 1–9, none repeated. 🎯 right digit, right place · 🔸 right digit, wrong place.':`🔐 Vault ${X.r}/5 — ${X.maxA} tries.`)}
function cbFire(g){const s=''+g;if(s.length!==3||/0/.test(s)||new Set(s).size<3){mgSet('Use 3 different digits, 1–9 (no zeros).');sfx('buzz');return}
 X.att++;let ex=0,mi=0;for(let i=0;i<3;i++){if(s[i]===X.code[i])ex++;else if(X.code.includes(s[i]))mi++}
 X.hist.push({txt:`${s} · 🎯${ex} 🔸${mi}`,c:ex===3?'#7ee08a':'#e6c15a'});mgChips();tone(300+ex*200+mi*60,.1,'triangle');
 if(ex===3){const left=X.maxA-X.att,pts=30+10*X.r+8*left;X.score+=pts;X.cl++;X.busy=true;sfx('ding');burst(['🔐','✨'],14);ft('+'+pts);
  if(X.r>=5){X.score+=100;mgSet(`🔓 Vault ${X.r} open! +${pts} — all 5 cracked! +100 bonus`);return mgOver('🏆 All vaults cracked!')}
  mgSet(`🔓 Cracked in ${X.att}! +${pts}`);setTimeout(()=>{if(!X.done)cbRound()},1100);return}
 if(X.att>=X.maxA)return mgFail(`The vault locks forever. The code was ${X.code}.`);
 mgSet(`${ex} in place · ${mi} misplaced — ${X.maxA-X.att} tries left.`)}
// -- Oracle's Sequence (v31) --
const ORP=[2,3,5,7,11,13,17,19,23,29,31,37,41,43,47],ORI=[0,1,2,3,4,5],
 ORG=[[0,()=>{const a=rnd(1,15),d=rnd(2,9);return[ORI.map(i=>a+d*i),`+${d} each step`]}],
 [0,()=>{const a=rnd(45,90),d=rnd(3,9);return[ORI.map(i=>a-d*i),`−${d} each step`]}],
 [0,()=>{const a=rnd(1,3),r=rnd(2,3);return[ORI.map(i=>a*r**i),`×${r} each step`]}],
 [1,()=>{const a=rnd(1,6);return[ORI.map(i=>(a+i)**2),'square numbers']}],
 [1,()=>{const a=rnd(1,9),x=rnd(2,5),y=rnd(6,9),q=[a];for(let i=0;i<5;i++)q.push(q[i]+(i%2?y:x));return[q,`+${x}, then +${y}, repeating`]}],
 [1,()=>{const a=rnd(1,9),d=rnd(1,3),q=[a];for(let i=1;i<6;i++)q.push(q[i-1]+d*i);return[q,`the gap grows by ${d} each step`]}],
 [1,()=>{const a=rnd(1,3);return[ORI.map(i=>a*3**(5-i)),'÷3 each step']}],
 [2,()=>{const a=rnd(1,5),b=rnd(1,5),q=[a,b];for(let i=2;i<6;i++)q.push(q[i-1]+q[i-2]);return[q,'each number is the sum of the two before it']}],
 [2,()=>{const a=rnd(1,3),q=[a];for(let i=1;i<6;i++)q.push(q[i-1]*2+1);return[q,'double it, then +1']}],
 [2,()=>{const a=rnd(1,3),q=[a];for(let i=1;i<6;i++)q.push(q[i-1]*3-1);return[q,'triple it, then −1']}],
 [2,()=>{const a=rnd(1,4);return[ORI.map(i=>(a+i)**3),'cube numbers']}],
 [2,()=>{const a=rnd(0,9);return[ORI.map(i=>ORP[a+i]),'consecutive primes']}]];
function orInit(){X.r=0;X.cl=0;X.lives=3;X.lg=null;orRound(true)}
function orRound(first){X.r++;X.lo=0;X.hi=999;const tr=X.r<=3?0:X.r<=7?1:2;let g,q,n=0;
 do{g=pick(ORG.filter(o=>o[0]<=tr&&o!==X.lg));q=g[1]()}while(!q[0].every(v=>v>=0&&v<=999)&&n++<30);
 X.lg=g;X.seq=q[0];X.rule=q[1];X.show=tr===2&&g[0]===2&&X.r%2?4:5;X.ans=q[0][X.show];X.tr=0;X.busy=false;X.t0=Date.now();X.hist=[];mgChips();orShow(false);mgUpd();
 mgSet(first?'🔮 What number comes next? Two tries per riddle.':`🔮 Riddle ${X.r}`)}
function orShow(rev){const q=X.seq.slice(0,X.show).join(' · ');$('#mgBoard').innerHTML=`<div class="orq">${q} · ${rev?`<i>${X.ans}</i>`:'<b>?</b>'}</div>`}
function orFire(g){X.tr++;
 if(g===X.ans){const t=Math.floor((Date.now()-X.t0)/1000),pts=Math.round((12+3*X.r+Math.max(0,12-t))*(X.tr===1?1:.5));X.score+=pts;X.cl++;X.busy=true;sfx('ding');ft('+'+pts);orShow(true);
  if(X.r>=15){X.score+=100;mgSet(`🔮 Correct! +${pts} — every riddle solved! +100 bonus`);return mgOver('🏆 All 15 riddles solved!')}
  mgSet(`🔮 Correct! +${pts} — rule: ${X.rule}.`);setTimeout(()=>{if(!X.done)orRound()},1800);return}
 if(X.tr>=2){X.lives--;X.busy=true;orShow(true);if(X.lives<=0)return mgFail(`Out of lives — it was ${X.ans} (${X.rule}).`);
  sfx('buzz');shake();mgSet(`💔 It was ${X.ans} — ${X.rule}.`);setTimeout(()=>{if(!X.done)orRound()},2200);return}
 sfx('buzz');mgSet('Not quite — one more try!')}
// -- Memory Echo (1.9.18): themed background + one instrument per key --
const EC_HZ=[261.63,293.66,329.63,392,440,523.25,587.33,659.25,783.99],EC_HUE=[350,24,46,128,172,202,232,272,314];
function ecTheme(on){const m=$('#s-mg');if(!m)return;setTimeout(()=>{try{ecMus()}catch(e){}},0);m.classList.toggle('ecoBg',!!on);let f=$('#ecoFx');if(on&&!f){f=document.createElement('div');f.id='ecoFx';f.setAttribute('aria-hidden','true');f.innerHTML='<span class="ew"></span>'+Array.from({length:14},(_,i)=>`<i style="left:${(i*37+11)%100}%;--d:${9+(i*5)%8}s;--w:${(-1.3*((i*53)%7)).toFixed(1)}s;--s:${2+i%3}px"></i>`).join('');m.insertBefore(f,m.firstChild)}}
function ecPulse(n,bad){try{const m=document.getElementById('s-mg'),fx=document.getElementById('ecoFx'),b=document.querySelector('#mgBoard [data-ec="'+n+'"]');if(!m||!fx||!b||!m.classList.contains('ecoBg'))return;const r=b.getBoundingClientRect(),q=m.getBoundingClientRect(),e=document.createElement('b');e.className='rp'+(bad?' bad':'');e.style.cssText=`left:${r.left+r.width/2-q.left+m.scrollLeft}px;top:${r.top+r.height/2-q.top+m.scrollTop}px;--h:${EC_HUE[n-1]}`;fx.appendChild(e);setTimeout(()=>e.remove(),1200)}catch(x){}}
// 1 kalimba · 2 marimba · 3 bell · 4 harp · 5 flute · 6 glass chime · 7 steel drum · 8 synth pluck · 9 horn pad
function ecVoice(n,gain=1){if(S.mute||!S.sfx||!EC_HZ[n-1])return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
 const t=AC.currentTime,f=EC_HZ[n-1],out=AC.createGain();out.gain.value=.2*S.sfx*gain;out.connect(AC.destination);
 const o=(ty,fr,pk,at,dc,dest=out,dt=0)=>{const s=AC.createOscillator(),g=AC.createGain();s.type=ty;s.frequency.value=fr;if(dt)s.detune.value=dt;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(pk,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+at+dc);s.connect(g);g.connect(dest);s.start(t);s.stop(t+at+dc+.05);return s},
 lp=(a,b,dc,q=1)=>{const F=AC.createBiquadFilter();F.type='lowpass';F.Q.value=q;F.frequency.setValueAtTime(a,t);F.frequency.exponentialRampToValueAtTime(b,t+dc);F.connect(out);return F},
 fm=(ratio,idx,pk,dc)=>{const c=o('sine',f,pk,.004,dc),m=AC.createOscillator(),g=AC.createGain();m.frequency.value=f*ratio;g.gain.setValueAtTime(f*idx,t);g.gain.exponentialRampToValueAtTime(1,t+dc);m.connect(g);g.connect(c.frequency);m.start(t);m.stop(t+dc+.1)};
 switch(n){
  case 1:o('sine',f,.9,.003,.75);o('sine',f*6.3,.22,.002,.09);break;
  case 2:o('sine',f,.9,.004,.45);o('sine',f*4,.35,.002,.12);break;
  case 3:fm(3.5,2.2,.8,1.3);break;
  case 4:{const F=lp(f*10,f*2,.5);o('triangle',f,.9,.003,.9,F);o('sine',f*2,.25,.003,.4,F);break}
  case 5:{const s=o('sine',f,.8,.07,.5),l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=5.5;lg.gain.value=f*.012;l.connect(lg);lg.connect(s.frequency);l.start(t);l.stop(t+.7);
   const nb=AC.createBuffer(1,AC.sampleRate*.25,AC.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const ns=AC.createBufferSource(),bp=AC.createBiquadFilter(),ng=AC.createGain();ns.buffer=nb;bp.type='bandpass';bp.frequency.value=f*2;bp.Q.value=6;ng.gain.setValueAtTime(.0001,t);ng.gain.linearRampToValueAtTime(.35,t+.04);ng.gain.exponentialRampToValueAtTime(.0001,t+.22);ns.connect(bp);bp.connect(ng);ng.connect(out);ns.start(t);break}
  case 6:o('sine',f,.6,.002,1.1);o('sine',f*2.76,.3,.002,.7);o('sine',f*5.4,.15,.002,.35);break;
  case 7:fm(2,1.4,.85,.6);break;
  case 8:{const F=lp(f*7,f*1.2,.3,5);o('sawtooth',f,.5,.004,.36,F);o('square',f/2,.25,.004,.3,F);break}
  case 9:{const F=AC.createBiquadFilter();F.type='lowpass';F.frequency.setValueAtTime(f*1.5,t);F.frequency.linearRampToValueAtTime(f*4,t+.14);F.connect(out);o('sawtooth',f,.4,.07,.55,F,-7);o('sawtooth',f,.4,.07,.55,F,7);break}
 }}catch(e){}}
// -- Echo Scroll (v31) --
function ecInit(){X.seq=[];X.lives=2;X.cl=0;X.run=0;ecPlay(true)}
function ecGrid(n){const x=X,len=x&&x.seq?x.seq.length:0,pos=x&&x.ph==='in'?(x.pos||0):0,sh=!x||x.ph!=='in';$('#mgBoard').innerHTML=`<div class="ecp"><b>${sh?'👀 WATCH':'👆 YOUR TURN'}</b><span>${Array.from({length:len},(_,i)=>`<i class="${i<pos?'on':''}"></i>`).join('')}</span></div><div class="mgg ecg">`+[1,2,3,4,5,6,7,8,9].map(i=>`<button data-ec="${i}" class="${n===i?'lit':''}">${i}</button>`).join('')+'</div>'}
function ecPlay(add){const x=X;if(add)x.seq.push(rnd(1,9));x.ph='show';x.busy=true;x.pos=0;x.run++;const run=x.run,sp=Math.max(280,650-30*x.seq.length),ok=()=>X===x&&!x.done&&x.run===run;
 ecGrid();mgUpd();mgSet(add?`🧠 Echo ${x.seq.length} — watch closely…`:'🧠 Watch again…');
 x.seq.forEach((n,i)=>setTimeout(()=>{if(!ok())return;ecGrid(n);ecVoice(n);ecPulse(n);setTimeout(()=>{if(ok())ecGrid()},sp*.7)},800+i*sp));
 setTimeout(()=>{if(!ok())return;x.ph='in';x.busy=false;ecGrid();mgSet('Your turn — repeat the sequence!')},800+x.seq.length*sp)}
function ecTap(n){if(!X||X.k!=='echo'||X.done||X.busy||X.ph!=='in')return;const x=X;ecVoice(n,1.1);const tb=document.querySelector('#mgBoard [data-ec="'+n+'"]');if(tb){tb.classList.add('tap');setTimeout(()=>tb.classList.remove('tap'),170)}
 ecPulse(n,n!==x.seq[x.pos]);
 if(n===x.seq[x.pos]){x.pos++;{const dd=document.querySelectorAll('#mgBoard .ecp i')[x.pos-1];if(dd)dd.classList.add('on')}if(x.pos>=x.seq.length){const pts=6*x.seq.length;x.score+=pts;x.cl=x.seq.length;x.busy=true;sfx('ding');ft('+'+pts);mgUpd();
   if(x.seq.length>=20){x.score+=100;mgSet('🧠 Perfect memory! +100');return mgOver('🏆 Echo mastered!')}
   mgSet(`✅ +${pts}`);setTimeout(()=>{if(X===x&&!x.done)ecPlay(true)},900)}return}
 x.lives--;sfx('buzz');shake();if(tb){tb.classList.remove('tap');tb.classList.add('bad')}
 if(x.lives<=0)return mgFail(`Wrong! The echo was ${x.seq.join(' ')}.`);
 x.busy=true;mgUpd();mgSet('💔 Wrong — a life lost. Same echo again…');setTimeout(()=>{if(X===x&&!x.done)ecPlay(false)},1200)}
// -- Fate's Cards (v31) --
function cdInit(){X.deck=[];for(let v=1;v<=10;v++)for(let c=0;c<3;c++)X.deck.push(v);for(let i=X.deck.length-1;i>0;i--){const j=rnd(0,i);[X.deck[i],X.deck[j]]=[X.deck[j],X.deck[i]]}
 X.cur=X.deck.pop();X.lives=3;X.st=0;X.pot=0;X.hits=0;X.busy=false;X.hist=[{txt:''+X.cur,c:'#e6c15a'}];mgChips();cdUI();mgSet('🃏 Three of each card, 1–10. Equal cards are a push. BANK your pot before a wrong call wipes it.')}
function cdUI(){const rem=X.deck.length,hi=X.deck.filter(v=>v>X.cur).length,lo=X.deck.filter(v=>v<X.cur).length,pc=n=>rem?Math.round(n/rem*100):0,cnt=Array.from({length:10},(_,i)=>X.deck.filter(v=>v===i+1).length);
 $('#mgBoard').innerHTML=`<div class="cdc">${X.cur}</div><small>${rem} cards left · pot <b>${X.pot}</b></small><div class="cdr"><button data-cd="hi" ${hi?'':'disabled'}>⬆️ HIGHER ${pc(hi)}%</button><button data-cd="lo" ${lo?'':'disabled'}>⬇️ LOWER ${pc(lo)}%</button></div><button data-cd="bank" style="width:min(94%,360px)" ${X.pot?'':'disabled'}>🏦 BANK ${X.pot}</button><div class="cdt">${cnt.map((n,i)=>`<span class="${n?'':'z'}">${i+1}<sup>${n}</sup></span>`).join('')}</div>`}
function cdGo(a){if(!X||X.k!=='cards'||X.done||X.busy)return;
 if(a==='bank'){if(!X.pot)return;X.score+=X.pot;sfx('powerup');ft('+'+X.pot);mgSet(`🏦 Banked ${X.pot}!`);X.pot=0;X.st=0;mgUpd();return cdUI()}
 const nx=X.deck.pop(),ok=a==='hi'?nx>X.cur:nx<X.cur;let end='';
 if(nx===X.cur){mgSet(`🤝 Another ${nx} — a push.`);X.hist.push({txt:''+nx,c:'#d9c6a3'})}
 else if(ok){X.st++;X.hits++;const pts=10+6*(X.st-1);X.pot+=pts;sfx('ding');mgSet(`✅ ${nx}! +${pts} to the pot.`);X.hist.push({txt:''+nx,c:'#7ee08a'})}
 else{X.lives--;const lost=X.pot;X.pot=0;X.st=0;sfx('buzz');shake();mgSet(`❌ It was ${nx}. ${lost?`Pot of ${lost} lost. `:''}${X.lives} ${X.lives===1?'life':'lives'} left.`);X.hist.push({txt:''+nx,c:'#ff6a4d'});if(X.lives<=0)end='Out of lives'}
 X.cur=nx;X.hist=X.hist.slice(-10);mgChips();
 if(!end&&!X.deck.length){X.score+=X.pot+20*X.lives;X.pot=0;end='🏆 Deck cleared! +'+20*X.lives+' for lives left'}
 mgUpd();cdUI();if(end){X.busy=true;mgOver(end)}}
keypad($('#mgKp'),$('#mgNum'),()=>mgFire(),'mgStrike');
$('#mgBoard').onclick=e=>{const rh=e.target.closest('[data-rh]');if(rh)return rhAct(rh.dataset.rh);const tr=e.target.closest('[data-tr]');if(tr)return twPick(tr.dataset.tr);const tx=e.target.closest('[data-tx]');if(tx)return twSwap(tx.dataset.tx);if(e.target.closest('[data-tc]')){sfx('click');return twOffer()}if(e.target.closest('[data-ts]'))return twKeep();const tw=e.target.closest('[data-tw]');if(tw)return twAct(tw.dataset.tw);const ri=e.target.closest('[data-ri]');if(ri)return twInfo(ri.dataset.ri);const b=e.target.closest('[data-hc]');if(b)return huDig(+b.dataset.hc);const c=e.target.closest('[data-ec]');if(c)return ecTap(+c.dataset.ec);const d=e.target.closest('[data-cd]');if(d&&!d.disabled)cdGo(d.dataset.cd)};
$('#mgPw').onclick=e=>{const b=e.target.closest('[data-mp]');if(!b||b.disabled||!X||X.done||X.busy)return;X.k==='tower'?twPow(b.dataset.mp):X.k==='rush'?rhPow(b.dataset.mp):gtPow(b.dataset.mp)};
addEventListener('keydown',e=>{if(!$('#s-mg').classList.contains('on')||!X||X.done||X.busy||BRD.includes(X.k))return;const i=$('#mgNum');
 if(/^\d$/.test(e.key)){if(i.value.length<kpMax(i))i.value+=e.key}else if(e.key==='Backspace')i.value=i.value.slice(0,-1);else if(e.key==='Enter')mgFire()});
$('#miniBtn').onclick=()=>{sfx('click');play('theme');miniUI();go('s-mini')};
// ---- v56: gem continue for mini games ----
const rvOK=()=>X&&!X.rv&&X.lives<=0&&(/^tm_/.test(X.k)||['cards','echo','oracle'].includes(X.k))&&(X.k!=='cards'||X.deck.length>0)&&X.score>0;
function rvOffer(){if(!rvOK()||(PRO.gems||0)<RVC)return false;$('#mgRvT').innerHTML=`Keep your score of <b>${X.score}</b> and carry on with 1 life?<br><small>You have 💎 ${PRO.gems}</small>`;$('#mgRvYes').textContent='💎 CONTINUE · '+RVC+' GEMS';$('#mgRvPop').classList.add('on');return true}
$('#mgRvYes').onclick=()=>{if(!X||X.rv||(PRO.gems||0)<RVC)return;PRO.gems-=RVC;LS.set('ms_pro',PRO);X.rv=1;X.done=0;X.fin=0;X.lives=1;X.busy=false;$('#mgRvPop').classList.remove('on');sfx('powerup');const k=X.k;
 if(k.startsWith('tm_'))tmNext();else if(k==='cards'){cdUI();mgSet('💎 Second wind! One life left.')}else if(k==='echo')ecPlay(false);else if(k==='oracle')orRound(false);mgUpd();profUI()};
$('#mgRvNo').onclick=()=>{$('#mgRvPop').classList.remove('on');if(X){X.rv=1;mgEnd()}};
// ---- v56: backup & restore (progress lives in this browser; this moves it between devices or browsers) ----
const BKK=['ms_pro','ms_ach','ms_lb','ms_set','ms_fam','ms_oopt','ms_tour'],bkH=t=>{let h=5381;for(let i=0;i<t.length;i++)h=(h*33^t.charCodeAt(i))>>>0;return h.toString(36)};
function bkMake(){LS.set('ms_pro',PRO);const d={};BKK.forEach(k=>{const v=localStorage.getItem(k);if(v!=null)d[k]=v});const body=JSON.stringify({a:'mindstrike',v:56,t:Date.now(),d});return{body,code:'MS1.'+btoa(unescape(encodeURIComponent(body)))+'.'+bkH(body)}}
function bkRead(txt){txt=(txt||'').trim();let body;if(txt[0]==='{')body=txt;else{const m=/^MS1\.([A-Za-z0-9+\/=]+)\.([a-z0-9]+)$/.exec(txt.replace(/\s+/g,''));if(!m)throw 0;body=decodeURIComponent(escape(atob(m[1])));if(bkH(body)!==m[2])throw 0}
 const o=JSON.parse(body);if(o.a!=='mindstrike'||!o.d||typeof o.d.ms_pro!=='string')throw 0;const p=JSON.parse(o.d.ms_pro);if(!p||typeof p!=='object'||!isFinite(p.xp))throw 0;return o}
function bkApply(o){const cur=bkMake().body;try{localStorage.setItem('ms_undo',cur)}catch(e){}window.__bkr=1;BKK.forEach(k=>{if(typeof o.d[k]==='string')localStorage.setItem(k,o.d[k]);else localStorage.removeItem(k)});toast('✅ <b>PROGRESS RESTORED</b><br><small>Reloading…</small>');setTimeout(()=>location.reload(),900)}
const bkNote=()=>{const u=$('#bkUndo');if(u)u.hidden=!localStorage.getItem('ms_undo')};
function bkCopy(t){return(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).catch(()=>{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();if(!ok)throw 0})}
$('#bkSave').onclick=()=>{sfx('click');const{code}=bkMake(),d=new Date(),f=`mindstrike-backup-${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}.txt`;try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([code],{type:'text/plain'}));a.download=f;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);toast('💾 <b>BACKUP SAVED</b><br><small>Keep the file somewhere safe</small>')}catch(e){toast('Could not save a file. Use COPY CODE instead.')}};
$('#bkCopy').onclick=()=>{sfx('click');bkCopy(bkMake().code).then(()=>toast('📋 <b>BACKUP CODE COPIED</b><br><small>Paste it into a note or message to yourself</small>')).catch(()=>toast('Could not copy. Use SAVE FILE instead.'))};
$('#bkRestore').onclick=()=>{sfx('click');$('#bkTxt').value='';$('#bkPop').classList.add('on')};
$('#bkX').onclick=()=>$('#bkPop').classList.remove('on');
$('#bkPick').onclick=()=>$('#bkFile').click();
$('#bkFile').onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{$('#bkTxt').value=String(r.result||'').slice(0,2e6)};r.readAsText(f);e.target.value=''};
$('#bkGo').onclick=()=>{let o;try{o=bkRead($('#bkTxt').value)}catch(e){tone(150,.2,'square');return toast('That backup code looks wrong or incomplete.')}
 const p=JSON.parse(o.d.ms_pro);if(!confirm(`Replace the progress on this device with the backup (${p.xp||0} XP, 💰 ${p.gold||0})? You can undo this once.`))return;$('#bkPop').classList.remove('on');bkApply(o)};
$('#bkUndo').onclick=()=>{let o;try{o=bkRead(localStorage.getItem('ms_undo'))}catch(e){return toast('Nothing to Undo')}if(!confirm('Go back to the progress you had before the last restore?'))return;bkApply(o)};
bkNote();


// ---- v43: one special mini game per world (themed) ----
const TW=WID||'roman';
const TG={
 roman:{k:'tm_roman',n:'MARKET CHANGE',e:'🛒',d:'Shopping at the market: work out your change before the seller loses patience. Streaks and speed pay.',mk:r=>{const p=rnd(2,8+(r>>1)),q=rnd(2,6+(r>>2)),t=p*q,pay=Math.ceil((t+1)/10)*10+(r>6?10*rnd(0,2):0);return{q:`🛒 ${q} jars at ${p} coins each. You pay ${pay}. Your change?`,a:pay-t}}},
 buganda:{k:'tm_buganda',n:'COWRIE COUNT · ENSIMBI',e:'🐚',d:'Count the royal tribute: bundles of cowries plus loose shells. Quick, the Kabaka is waiting.',mk:r=>{const a=rnd(2,4+(r>>1)),b=pick([5,10,12]),c=rnd(1,9);return{q:`🐚 ${a} bundles of ${b} cowries and ${c} loose. How many cowries in all?`,a:a*b+c}}},
 cyber:{k:'tm_cyber',n:'BINARY BREACH',e:'💾',d:'Decode the firewall: turn binary into decimal. The key gets longer as you go deeper.',mk:r=>{const n=Math.min(8,3+(r>>1)),v=rnd(2**(n-1),2**n-1);return{q:`💾 Decode ${v.toString(2)}₂ to decimal`,a:v}}},
 samurai:{k:'tm_samurai',n:'HAIKU BLADE',e:'🗡️',d:'Each haiku has a missing line. Count the syllables to complete it and strike true.',mk:r=>{const a=rnd(3,9+(r>>1)),c=rnd(3,9+(r>>1)),b=rnd(4,12+(r>>1));const m=pick([0,1,2]),v=[a,b,c];return{q:`🗡️ Syllables: ${v.map((x,i)=>i===m?'?':x).join(' + ')} = ${a+b+c}. What is missing?`,a:v[m]}}},
 ice:{k:'tm_ice',n:'STONE SUMS',e:'🪨',tf:[50,32,3],d:'Every rune stone has a number. The same shape and rune always mean the same number. Add up the stones in the row. Extra time on every round.',mk:r=>{const C=['#ff5a5a','#ffd45a','#4de1ff'],RU=['ᚠ','ᛟ','ᛏ'],SH=['border-radius:50%','border-radius:6px','clip-path:polygon(50% 4%,98% 94%,2% 94%);border-radius:0;padding-top:'],st=(i,z)=>`<span style="box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;width:${z}px;height:${z}px;background:${C[i]};${SH[i]}${i==2?Math.round(z*.22)+'px':''};box-shadow:inset 0 0 0 3px #fff9,0 0 10px ${C[i]}99;margin:0 4px;font:900 ${Math.round(z*.64)}px/1 'Noto Sans Runic','Segoe UI Historic','Segoe UI Symbol',serif;color:#1b1410;text-shadow:0 1px 0 #fff8">${RU[i]}</span>`,v=C.map(()=>rnd(2,6+(r>>1))),n=rnd(4,5+(r>>3)),s=Array.from({length:n},()=>rnd(0,2));return{q:`<div style="display:flex;justify-content:center;gap:10px;margin-bottom:12px">${v.map((x,i)=>`<div style="display:flex;align-items:center;gap:4px;background:#0006;border:1px solid #fff4;border-radius:12px;padding:6px 10px;font-size:1.5rem;font-weight:bold">${st(i,38)}= ${x}</div>`).join('')}</div><div style="font-size:1.05rem;margin-bottom:6px">Add up all the stones:</div><div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px 2px;background:#0005;border-radius:12px;padding:10px 6px">${s.map(i=>st(i,44)).join('')}</div>`,a:s.reduce((t,i)=>t+v[i],0)}}},
 astral:{k:'tm_astral',n:'ORBIT LOCK',e:'🪐',d:'A planet circles its star. Tap LOCK as it crosses the golden target. Perfect locks pay double, the orbit speeds up, and the target shrinks.',mk:()=>({q:'',a:0})},
 atlantis:{k:'tm_atlantis',n:'TIDE TURN',e:'🌊',d:'The tide rises and falls. Tap CATCH the moment the water touches the glowing pearl shelf. Perfect catches pay double, the tide runs faster, and the shelf shrinks.',mk:()=>({q:'',a:0})},
 gold:{k:'tm_gold',n:'CARAVAN LEDGER',e:'🐪',d:'Keep the caravan books: camels, dates and raiders. How much cargo reaches the bazaar?',mk:r=>{const n=rnd(3,6+(r>>1)),k=rnd(4,9+(r>>2)),l=rnd(2,Math.min(n*k-1,12+r));return{q:`🐪 ${n} camels carry ${k} sacks of dates each. Raiders steal ${l}. Sacks left?`,a:n*k-l}}},
 jungle:{k:'tm_jungle',n:'VINE SWING',e:'🐒',d:'A monkey swings on a jungle vine. Tap LET GO at the right moment so it flies and lands on the golden tile. Perfect landings pay double, the vine gets shorter and the tiles get smaller and start to move.',mk:()=>({q:'',a:0})},
 elementa:{k:'tm_elementa',n:'PROTON COUNT',e:'⚛️',tf:[16,6,3],d:'Atoms are counted by their protons. Answer questions about atomic numbers, electrons and neutrons before the timer drains. Every question is real chemistry, so you learn as you win.',mk:r=>{const E=[['Hydrogen','H',1,1],['Helium','He',2,4],['Lithium','Li',3,7],['Beryllium','Be',4,9],['Boron','B',5,11],['Carbon','C',6,12],['Nitrogen','N',7,14],['Oxygen','O',8,16],['Fluorine','F',9,19],['Neon','Ne',10,20],['Sodium','Na',11,23],['Magnesium','Mg',12,24],['Aluminium','Al',13,27],['Silicon','Si',14,28],['Phosphorus','P',15,31],['Sulfur','S',16,32],['Chlorine','Cl',17,35],['Argon','Ar',18,40],['Potassium','K',19,39],['Calcium','Ca',20,40],['Iron','Fe',26,56],['Copper','Cu',29,63],['Silver','Ag',47,107],['Gold','Au',79,197],['Uranium','U',92,238]];
  if(r<=2){const e=pick(E.slice(0,10));return{q:`⚛️ What is the <b>atomic number</b> of <b>${e[0]}</b> (${e[1]})?`,a:e[2]}}
  if(r<=5){const e=pick(E.slice(0,20));return Math.random()<.5?{q:`🔬 How many <b>protons</b> are in one atom of <b>${e[0]}</b> (${e[1]})?`,a:e[2]}:{q:`⚡ A neutral <b>${e[0]}</b> atom has how many <b>electrons</b>?`,a:e[2]}}
  if(r<=9){const e=pick(E.slice(1,20));return{q:`🧪 The isotope <b>${e[0]}-${e[3]}</b> has atomic number ${e[2]}.<br>How many <b>neutrons</b> does it have?`,a:e[3]-e[2]}}
  const x=pick(E),y=pick(E.filter(z=>z!==x));return Math.random()<.5?{q:`🧮 Add the atomic numbers of <b>${x[0]}</b> and <b>${y[0]}</b>.`,a:x[2]+y[2]}:{q:`🧮 Atomic number of <b>${x[2]>y[2]?x[0]:y[0]}</b> minus that of <b>${x[2]>y[2]?y[0]:x[0]}</b>?`,a:Math.abs(x[2]-y[2])}}}};
const TGM=TG[TW];MINI.unshift({k:TGM.k,n:TGM.n,e:TGM.e,rk:-1,wd:TW,d:'⭐ WORLD GAME · '+TGM.d});
MINI.push({k:'sonar',n:'SONAR DIVE',e:'📡',rk:-1,wd:'atlantis',d:'⭐ WORLD GAME · A wreck lies hidden between the surface (1) and the abyss (100). You have 7 sonar pings per dive. The stronger the echo, the closer you are. 5 dives.'},{k:'gwell',n:'GRAVITY WELL',e:'🕳️',rk:-1,wd:'astral',d:'⭐ WORLD GAME · Higher or lower in 1–100, 7 shots per well. The closer you get, the harder the planet is pulled toward the hidden number. 5 wells.'},{k:'tm_cons',n:'CONSTELLATION CONNECT',e:'✨',rk:-1,wd:'astral',d:'⭐ WORLD GAME · Numbers appear as stars. Tap them from smallest to largest to draw the constellation before the stars fade.'});
MINI.push({k:'tm_stampede',n:'STAMPEDE COUNT',e:'🦏',rk:-1,wd:'jungle',d:'⭐ WORLD GAME · A herd thunders across the plains. Count every animal of the target kind as they run past, then pick the right number. The herds get bigger and faster.'});
function tmInit(){X.r=0;X.lives=3;X.cl=0;X.st=0;X.stat='Correct answers: 0';tmNext()}
function tmNext(){const x=X;if(!x||x.done)return;x.r++;if(x.r>25){x.score+=100;mgSet('🏆 Flawless! +100');return mgOver('🏆 You mastered it!')}
 const g=TGM.mk(x.r),a=g.a,sp=Math.max(1,Math.round(a*.08)),o=new Set([a]);let i=0;while(o.size<4&&i++<60){const d=Math.max(1,sp*rnd(1,3))*(Math.random()<.5?-1:1);if(a+d>0)o.add(a+d)}for(let j=1;o.size<4;j++)o.add(a+j);
 x.cur=g;x.opts=[...o].sort(()=>Math.random()-.5);const tf=TGM.tf||[14,5,2];x.T=Math.max(tf[1],tf[0]-Math.floor(x.r/tf[2]));x.t0=Date.now();x.busy=false;
 $('#mgBoard').innerHTML=`<div class="card" style="margin:0;width:min(94%,390px);text-align:center;font-size:1.05rem;line-height:1.5">${g.q}</div><div class="mgg" style="grid-template-columns:1fr 1fr;width:min(94%,390px)">${x.opts.map((v,j)=>`<button data-tm="${j}" style="font-size:1.4rem">${v}</button>`).join('')}</div>`;
 $('#mgBar').style.display='block';mgUpd();mgSet(`${TGM.e} Round ${x.r} · ${x.T}s`);tmTick(x,x.r)}
function tmTick(x,r){const l=x.T-(Date.now()-x.t0)/1000,b=$('#mgBar i');if(b)b.style.width=Math.max(0,l/x.T*100)+'%';
 if(X!==x||x.done||x.r!==r||x.busy)return;if(l<=0)return tmAns(-1);setTimeout(()=>tmTick(x,r),100)}
function tmAns(j){const x=X;if(!x||x.done||x.busy||!x.k.startsWith('tm_'))return;x.busy=true;const left=Math.max(0,x.T-(Date.now()-x.t0)/1000),ok=j>=0&&x.opts[j]===x.cur.a;
 $$('#mgBoard [data-tm]').forEach(b=>{if(x.opts[+b.dataset.tm]===x.cur.a)b.classList.add('lit');b.disabled=true});
 if(ok){x.st++;x.cl++;const pts=10+Math.min(x.r,20)*2+Math.min(x.st,10)*3+Math.ceil(left);x.score+=pts;x.stat='Correct answers: '+x.cl;sfx('ding');ft('+'+pts);mgUpd();mgSet(`✅ +${pts}${x.st>2?' · 🔥 streak '+x.st:''}`);setTimeout(tmNext,700)}
 else{x.st=0;x.lives--;sfx('buzz');shake();mgUpd();if(x.lives<=0)return mgFail(`${j<0?'Time is up!':'Wrong!'} The answer was ${x.cur.a}.`);mgSet(`💔 ${j<0?'Too slow':'Wrong'} — it was ${x.cur.a}`);setTimeout(tmNext,1200)}}

// ---- v62: Astral Dominion · Orbit Lock (real-time timing game) ----
function olInit(){X.r=0;X.lives=3;X.cl=0;X.st=0;X.stat='Locks: 0';X.dir=1;X.a=0;X.laps=0;
 $('#mgBoard').innerHTML='<canvas id="olC" style="width:min(86vw,330px);height:min(86vw,330px);touch-action:manipulation;border-radius:50%"></canvas><button id="olGo" class="bm-btn" style="width:min(86vw,330px);margin-top:10px;padding:16px;font-size:1.15rem;letter-spacing:.25em;justify-content:center;text-align:center">🔒 LOCK</button>';
 const c=$('#olC'),d=Math.min(2,devicePixelRatio||1);c.width=c.height=330*d;X.cv=c;X.d=d;
 const hit=e=>{e.preventDefault();olTap()};$('#olGo').onclick=olTap;c.addEventListener('pointerdown',hit);
 olRound();X.t0=performance.now();olLoop(X)}
function olRound(){const x=X;x.r++;x.sp=Math.min(4.6,1.6+x.r*.15);x.tw=Math.max(.22,.7-x.r*.032);x.ta=Math.random()*6.283;if(x.r>7&&Math.random()<.5)x.dir*=-1;x.laps=0;x.last=x.a;x.hold=0;mgUpd();mgSet(`🪐 Round ${x.r} · lock the planet on the target`)}
function olLoop(x){if(X!==x||x.done)return;const now=performance.now(),dt=Math.min(.05,(now-x.t0)/1000);x.t0=now;
 if(!x.hold){const o=x.a;x.a=(x.a+x.dir*x.sp*dt+6.283)%6.283;if(Math.abs(x.a-o)>3)x.laps++;if(x.laps>=3){x.laps=0;olMiss('Drifted away')}}
 olDraw(x);requestAnimationFrame(()=>olLoop(x))}
function olDraw(x){const c=x.cv,g=c.getContext('2d'),S=c.width,m=S/2,R=S*.34,k=x.d;g.clearRect(0,0,S,S);
 const sg=g.createRadialGradient(m,m,0,m,m,S*.12);sg.addColorStop(0,'#fff');sg.addColorStop(.35,'#ffd98a');sg.addColorStop(1,'#0000');g.fillStyle=sg;g.beginPath();g.arc(m,m,S*.12,0,7);g.fill();
 g.lineWidth=2*k;g.strokeStyle='#c9d4ff55';g.beginPath();g.arc(m,m,R,0,7);g.stroke();
 g.lineWidth=14*k;g.lineCap='round';g.strokeStyle='#ffd45a';g.shadowColor='#ffb347';g.shadowBlur=16*k;g.beginPath();g.arc(m,m,R,x.ta-x.tw/2,x.ta+x.tw/2);g.stroke();
 g.lineWidth=4*k;g.strokeStyle='#fff';g.shadowBlur=0;g.beginPath();g.arc(m,m,R,x.ta-x.tw*.06,x.ta+x.tw*.06);g.stroke();
 const px=m+Math.cos(x.a)*R,py=m+Math.sin(x.a)*R;for(let i=1;i<7;i++){const a=x.a-x.dir*i*.05*x.sp/2;g.fillStyle=`rgba(160,190,255,${.35-i*.045})`;g.beginPath();g.arc(m+Math.cos(a)*R,m+Math.sin(a)*R,(11-i)*k,0,7);g.fill()}
 const pg=g.createRadialGradient(px-4*k,py-4*k,1,px,py,13*k);pg.addColorStop(0,'#fff');pg.addColorStop(.4,'#8fa8ff');pg.addColorStop(1,'#3a2fa8');g.fillStyle=pg;g.shadowColor='#8fa8ff';g.shadowBlur=14*k;g.beginPath();g.arc(px,py,12*k,0,7);g.fill();g.shadowBlur=0}
function olMiss(msg){const x=X;if(!x||x.done||x.hold)return;x.hold=1;x.st=0;x.lives--;sfx('buzz');shake();mgUpd();if(x.lives<=0)return mgFail(msg+'! The orbit slipped away.');mgSet('💔 '+msg);setTimeout(()=>{if(X===x){x.t0=performance.now();olRound()}},900)}
function olTap(){const x=X;if(!x||x.done||x.hold||x.k!=='tm_astral')return;let d=Math.abs(x.a-x.ta);d=Math.min(d,6.283-d);
 if(d>x.tw/2)return olMiss('Missed the lock');x.hold=1;x.st++;x.cl++;const pf=d<=x.tw*.14,pts=(10+Math.min(x.r,20)*2+Math.min(x.st,10)*3)*(pf?2:1);x.score+=pts;x.stat='Locks: '+x.cl;sfx('ding');ft((pf?'🌟 PERFECT +':'+')+pts);if(pf)burst(['✨','🪐'],14);mgUpd();
 if(x.r>=25){x.score+=100;return mgOver('🏆 Master of the Orbits! +100')}setTimeout(()=>{if(X===x){x.t0=performance.now();olRound()}},650)}

// ---- v63: Gravity Well + Constellation Connect (Astral Dominion exclusives) ----
function gwInit(){X.r=0;X.cl=0;X.stat='Wells cleared: 0';gwNext(true)}
function gwNext(first){X.r++;X.lo=1;X.hi=100;X.secret=rndS(1,100);X.att=0;X.kLo=1;X.kHi=100;X.hist=[];X.pos=null;mgChips();mgRangeUI();gwDraw();mgUpd();if(first||1)mgSet(`🕳️ Well ${X.r}/5 · find the hidden number in 7 shots`)}
function gwDraw(){const x=X,c=x.pos==null?0:1-Math.abs(x.pos-x.secret)/99,left=x.pos==null?50:x.pos,dir=x.pos==null?0:x.secret>x.pos?1:-1,pull=Math.round(c*100);
 $('#mgBoard').innerHTML=`<div style="position:relative;width:min(92%,380px);height:150px;border:1px solid #c9d4ff66;border-radius:12px;background:radial-gradient(ellipse at ${x.pos==null?50:x.secret}% 50%,rgba(120,80,255,${.08+c*.5}),#0000 60%),#06042266;overflow:hidden"><div style="position:absolute;left:${left}%;top:50%;transform:translate(-50%,-50%);font-size:2.2rem;filter:drop-shadow(0 0 ${6+c*18}px #8fa8ff)">🪐</div>${dir?`<div style="position:absolute;left:${Math.min(88,Math.max(4,left+dir*8))}%;top:76%;transform:translateX(-50%);font-size:${1+c*1.4}rem;color:#ffd45a;text-shadow:0 0 10px #ffb347">${dir>0?'➜':'⬅'}</div>`:''}<div style="position:absolute;left:8px;bottom:6px;font-size:.7rem;opacity:.7">1</div><div style="position:absolute;right:8px;bottom:6px;font-size:.7rem;opacity:.7">100</div></div><div style="font-size:.9rem">${x.pos==null?'No pull yet':'Gravity pull: <b>'+pull+'%</b>'}</div>`}
function gwFire(g){const x=X;x.att++;x.pos=g;if(g===x.secret){const pts=40+12*(7-x.att)+10*x.r;x.score+=pts;x.cl++;x.stat='Wells cleared: '+x.cl;sfx('ding');burst(['🪐','✨'],16);ft('+'+pts);if(x.r>=5){x.score+=80;return mgOver('🏆 All five wells conquered! +80')}mgSet(`🕳️ Captured in ${x.att}! +${pts}`);x.busy=true;return setTimeout(()=>{if(X===x){x.busy=false;gwNext()}},1100)}
 if(x.att>=7)return mgFail(`The well swallowed you. It was ${x.secret}.`);mgHint(g);gwDraw()}
function ccInit(){X.r=0;X.lives=3;X.cl=0;X.stat='Constellations drawn: 0';ccNext()}
function ccNext(){const x=X;if(!x||x.done)return;x.r++;const n=Math.min(9,4+(x.r>>1)),mx=x.r<4?20:x.r<8?60:99,v=new Set();while(v.size<n)v.add(rnd(1,mx));x.vals=[...v].sort((a,b)=>a-b);x.idx=0;x.pts=[];
 for(let i=0;i<n;i++){let p,k=0;do{p=[rnd(8,92),rnd(10,88)];k++}while(k<60&&x.pts.some(q=>Math.hypot(q[0]-p[0],(q[1]-p[1])*1.2)<20));x.pts.push(p)}
 const order=x.vals.map((_,i)=>i).sort(()=>Math.random()-.5);x.T=Math.max(5,n*1.7-x.r*.12);x.t0=Date.now();x.busy=false;
 $('#mgBoard').innerHTML=`<div id="ccS" style="position:relative;width:min(94%,380px);height:min(94vw,360px);border:1px solid #c9d4ff66;border-radius:12px;background:#06042255;overflow:hidden"><svg id="ccL" viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%"></svg>${order.map(i=>`<button data-cc="${i}" style="position:absolute;left:${x.pts[i][0]}%;top:${x.pts[i][1]}%;transform:translate(-50%,-50%);width:42px;height:42px;padding:0;border-radius:50%;font-size:.95rem;font-weight:bold">${x.vals[i]}</button>`).join('')}</div>`;
 $('#mgBar').style.display='block';mgUpd();mgSet(`✨ Constellation ${x.r} · tap smallest to largest`);ccTick(x,x.r)}
function ccTick(x,r){const l=x.T-(Date.now()-x.t0)/1000,b=$('#mgBar i');if(b)b.style.width=Math.max(0,l/x.T*100)+'%';const S=$('#ccS');if(S)S.style.opacity=Math.max(.45,Math.min(1,l/x.T*1.6));
 if(X!==x||x.done||x.r!==r||x.busy)return;if(l<=0)return ccBad('The stars faded');setTimeout(()=>ccTick(x,r),100)}
function ccBad(m){const x=X;if(!x||x.done||x.busy)return;x.busy=true;x.lives--;sfx('buzz');shake();mgUpd();if(x.lives<=0)return mgFail(m+'!');mgSet('💔 '+m);setTimeout(()=>{if(X===x)ccNext()},1000)}
$('#mgBoard').addEventListener('click',e=>{const b=e.target.closest('[data-cc]'),x=X;if(!b||b.disabled||!x||x.done||x.busy||x.k!=='tm_cons')return;const i=+b.dataset.cc;
 if(i!==x.idx)return ccBad('Wrong order');b.disabled=true;b.style.background='#ffd45a';b.style.color='#06042a';sfx('click');
 if(x.idx>0){const a=x.pts[x.idx-1],c=x.pts[i];$('#ccL').insertAdjacentHTML('beforeend',`<line x1="${a[0]}" y1="${a[1]}" x2="${c[0]}" y2="${c[1]}" stroke="#ffd45a" stroke-width=".9" stroke-linecap="round"/>`)}x.idx++;
 if(x.idx>=x.vals.length){x.busy=true;const left=Math.max(0,x.T-(Date.now()-x.t0)/1000),pts=Math.round(20+x.vals.length*8+x.r*3+left*4);x.score+=pts;x.cl++;x.stat='Constellations drawn: '+x.cl;sfx('ding');burst(['✨','⭐'],14);ft('+'+pts);mgUpd();
  if(x.r>=15){x.score+=100;return mgOver('🏆 Cartographer of the heavens! +100')}setTimeout(()=>{if(X===x)ccNext()},900)}});
// ---- v79: Atlantis · Tide Turn (real-time timing game) + Sonar Dive (Atlantis exclusives) ----
function tdInit(){X.r=0;X.lives=3;X.cl=0;X.st=0;X.stat='Catches: 0';X.ph=0;X.laps=0;
 $('#mgBoard').innerHTML='<canvas id="tdC" style="width:min(86vw,330px);aspect-ratio:330/380;height:auto;touch-action:manipulation;border-radius:18px;border:1px solid #3df2e055;box-shadow:0 0 22px #1aa6c855"></canvas><button id="tdGo" class="bm-btn" style="width:min(86vw,330px);margin-top:10px;padding:16px;font-size:1.15rem;letter-spacing:.25em;justify-content:center;text-align:center">🌊 CATCH</button>';
 const c=$('#tdC'),d=Math.min(2,devicePixelRatio||1);c.width=330*d;c.height=380*d;X.cv=c;X.d=d;
 const hit=e=>{e.preventDefault();tdTap()};$('#tdGo').onclick=tdTap;c.addEventListener('pointerdown',hit);
 tdRound();X.t0=performance.now();tdLoop(X)}
function tdLvl(x){const w=x.r>8?.35:0;return(Math.sin(x.ph)+w*Math.sin(x.ph*2.3+1))/(1+w)}
function tdRound(){const x=X;x.r++;x.sp=Math.min(3.6,1.1+x.r*.13);x.tw=Math.max(.11,.4-x.r*.014);x.ta=(Math.random()*1.2-.6);x.laps=0;x.hold=0;x.last=x.ph;mgUpd();mgSet(`🌊 Round ${x.r} · catch the tide at the pearl shelf`)}
function tdLoop(x){if(X!==x||x.done)return;const now=performance.now(),dt=Math.min(.05,(now-x.t0)/1000);x.t0=now;
 if(!x.hold){const o=x.ph;x.ph+=x.sp*dt;if(Math.floor(x.ph/6.283)>Math.floor(o/6.283))x.laps++;if(x.laps>=3){x.laps=0;tdMiss('The tide drifted on')}}
 tdDraw(x,now/1000);requestAnimationFrame(()=>tdLoop(x))}
function tdDraw(x,T){const c=x.cv,g=c.getContext('2d'),W=c.width,H=c.height,k=x.d,Y=l=>H*(.5-l*.36),L=tdLvl(x),near=Math.abs(L-x.ta)<=x.tw/2;
 const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#04344f');bg.addColorStop(.55,'#021a33');bg.addColorStop(1,'#010812');g.fillStyle=bg;g.fillRect(0,0,W,H);
 for(let i=0;i<14;i++){const bx=(i*79+30)%W,by=H-((T*14*k+i*97)%H);g.fillStyle='rgba(190,245,255,.35)';g.beginPath();g.arc(bx+Math.sin(T+i)*8*k,by,(1.5+i%3)*k,0,7);g.fill()}
 const y1=Y(x.ta+x.tw/2),y2=Y(x.ta-x.tw/2);g.fillStyle=near?'rgba(255,230,140,.34)':'rgba(61,242,224,.16)';g.fillRect(0,y1,W,y2-y1);
 g.lineWidth=2*k;g.strokeStyle=near?'#ffe08a':'#3df2e0';g.shadowColor=g.strokeStyle;g.shadowBlur=12*k;g.beginPath();g.moveTo(0,y1);g.lineTo(W,y1);g.moveTo(0,y2);g.lineTo(W,y2);g.stroke();g.shadowBlur=0;
 g.fillStyle='#02101e';g.beginPath();g.moveTo(W*.7,Y(x.ta)+16*k);g.lineTo(W*.74,Y(x.ta)+2*k);g.lineTo(W,Y(x.ta)+2*k);g.lineTo(W,H);g.lineTo(W*.7,H);g.fill();
 const px=W*.85,py=Y(x.ta)-8*k,pg=g.createRadialGradient(px-3*k,py-3*k,1,px,py,16*k);pg.addColorStop(0,'#fff');pg.addColorStop(.45,'#ffd9ec');pg.addColorStop(1,'#b98aff');
 g.shadowColor=near?'#ffe08a':'#ff9bd8';g.shadowBlur=(near?30:16)*k;g.fillStyle=pg;g.beginPath();g.arc(px,py,13*k,0,7);g.fill();g.shadowBlur=0;
 const sy=Y(L),wf=g.createLinearGradient(0,sy,0,H);wf.addColorStop(0,'rgba(61,242,224,.62)');wf.addColorStop(.35,'rgba(20,130,190,.7)');wf.addColorStop(1,'rgba(3,40,90,.88)');
 g.fillStyle=wf;g.beginPath();g.moveTo(0,H);for(let xx=0;xx<=W;xx+=6*k)g.lineTo(xx,sy+Math.sin(xx/(22*k)+x.ph*3)*4*k+Math.sin(xx/(9*k)-T*3)*1.5*k);g.lineTo(W,H);g.fill();
 g.lineWidth=3*k;g.strokeStyle='#d8fffb';g.shadowColor='#3df2e0';g.shadowBlur=14*k;g.beginPath();for(let xx=0;xx<=W;xx+=6*k){const yy=sy+Math.sin(xx/(22*k)+x.ph*3)*4*k+Math.sin(xx/(9*k)-T*3)*1.5*k;xx?g.lineTo(xx,yy):g.moveTo(xx,yy)}g.stroke();g.shadowBlur=0}
function tdMiss(msg){const x=X;if(!x||x.done||x.hold)return;x.hold=1;x.st=0;x.lives--;sfx('buzz');shake();mgUpd();if(x.lives<=0)return mgFail(msg+'! The tide has turned.');mgSet('💔 '+msg);setTimeout(()=>{if(X===x){x.t0=performance.now();tdRound()}},900)}
function tdTap(){const x=X;if(!x||x.done||x.hold||x.k!=='tm_atlantis')return;const d=Math.abs(tdLvl(x)-x.ta);
 if(d>x.tw/2)return tdMiss('Missed the tide');x.hold=1;x.st++;x.cl++;const pf=d<=x.tw*.14,pts=(10+Math.min(x.r,20)*2+Math.min(x.st,10)*3)*(pf?2:1);x.score+=pts;x.stat='Catches: '+x.cl;sfx('ding');ft((pf?'🌟 PERFECT +':'+')+pts);if(pf)burst(['🫧','🐚'],14);mgUpd();
 if(x.r>=25){x.score+=100;return mgOver('🏆 Master of the Tides! +100')}setTimeout(()=>{if(X===x){x.t0=performance.now();tdRound()}},650)}
function snrInit(){X.r=0;X.cl=0;X.stat='Wrecks found: 0';snrNext()}
function snrNext(){X.r++;X.lo=1;X.hi=100;X.secret=rndS(1,100);X.att=0;X.kLo=1;X.kHi=100;X.hist=[];X.pings=[];mgChips();mgRangeUI();snrDraw();mgUpd();mgSet(`📡 Dive ${X.r}/5 · locate the wreck in 7 pings`)}
function snrDraw(){const x=X,p=x.pings,last=p.length?p[p.length-1]:null,c=last==null?0:1-Math.abs(last-x.secret)/99,dir=last==null?0:x.secret>last?1:-1;
 $('#mgBoard').innerHTML=`<div style="position:relative;width:min(92%,380px);height:210px;border:1px solid #3df2e066;border-radius:14px;background:linear-gradient(180deg,#0a6a88,#04284a 40%,#010812);overflow:hidden;box-shadow:0 0 18px #1aa6c844"><div style="position:absolute;left:0;right:0;top:0;height:3px;background:linear-gradient(90deg,#0000,#bff,#0000)"></div><div style="position:absolute;left:50%;top:${x.secret}%;transform:translate(-50%,-50%);font-size:1.7rem;opacity:${(c*c*.95).toFixed(2)};filter:drop-shadow(0 0 ${4+c*16}px #3df2e0)">🚢</div>${p.map((g,i)=>`<div style="position:absolute;left:50%;top:${g}%;width:22px;height:22px;margin:-11px;border-radius:50%;border:2px solid #3df2e0;opacity:${(.3+(i+1)/p.length*.7).toFixed(2)};box-shadow:0 0 10px #3df2e0;${i===p.length-1?'animation:snrRing 1.3s ease-out':''}"></div>`).join('')}${dir?`<div style="position:absolute;right:12px;top:50%;transform:translateY(-50%);font-size:${1+c*1.3}rem;color:#ffe08a;text-shadow:0 0 10px #ffb347">${dir>0?'⬇':'⬆'}</div>`:''}<div style="position:absolute;left:8px;top:6px;font-size:.7rem;opacity:.75">1 · SURFACE</div><div style="position:absolute;left:8px;bottom:6px;font-size:.7rem;opacity:.75">100 · ABYSS</div></div><div style="font-size:.9rem">${last==null?'No echo yet':'Echo strength: <b>'+Math.round(c*100)+'%</b>'}</div>`}
function snrFire(g){const x=X;x.att++;x.pings.push(g);if(g===x.secret){const pts=40+12*(7-x.att)+10*x.r;x.score+=pts;x.cl++;x.stat='Wrecks found: '+x.cl;sfx('ding');burst(['📡','🫧'],16);ft('+'+pts);if(x.r>=5){x.score+=80;return mgOver('🏆 Every wreck found! +80')}mgSet(`📡 Wreck found in ${x.att}! +${pts}`);x.busy=true;return setTimeout(()=>{if(X===x){x.busy=false;snrNext()}},1100)}
 if(x.att>=7)return mgFail(`Your sonar went silent. The wreck lay at ${x.secret}.`);mgHint(g);snrDraw()}
$('#mgBoard').addEventListener('click',e=>{const b=e.target.closest('[data-tm]');if(b&&!b.disabled)tmAns(+b.dataset.tm)});
$('#miniList').onclick=e=>{const b=e.target.closest('[data-mg]');if(!b||b.disabled)return;sfx('click');startMini(b.dataset.mg)};
$('#mgAgain').onclick=()=>{sfx('click');const k=X.k;startMini(k);if(k==='tower'&&X&&X.k==='tower')twBegin()};$('#mgHub').onclick=()=>{sfx('click');$('#mgRes').classList.remove('on');miniUI();back()};$('#mgHome').onclick=()=>{$('#mgRes').classList.remove('on');home()};
function toast(h){const t=$('#toast');t.innerHTML=h;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2800);tone(784,.12,'triangle')}
function unlock(k){const a=LS.get('ms_ach',{});if(a[k])return;a[k]=1;LS.set('ms_ach',a);gems(GACH[k]||1,ACH[k][1]);toast(`${ACH[k][0]} <b>${ACH[k][1]}</b><br><small>${ACH[k][2]}</small>`)}
const dk=d=>`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`,today=()=>dk(new Date()),ydy=()=>dk(new Date(Date.now()-864e5));
/* v58: Conquest daily battle limit. CQ_FREE free battles a day (local midnight reset); each extra battle costs CQ_COST gems.
   Gems can also be bought with coins in the Gem Vault: GEM_COIN coins each, no daily limit (1.9.9). */
const CQ_FREE=5,CQ_COST=2,GEM_COIN=700,GEM_COIN_DAY=5;
const gxWk=()=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return dk(d)};
function gxS(){const g=PRO.gx||(PRO.gx={w:'',n:0});if(g.w!==gxWk()){g.w=gxWk();g.n=0}return g}
const gemCost=()=>Math.round(GEM_COIN*Math.pow(1.15,gxS().n)/10)*10;
function cqS(){const c=PRO.cq||(PRO.cq={d:'',n:0,x:0,g:0});if(c.d!==today()){c.d=today();c.n=0;c.x=0;c.g=0}return c}
const cqCap=()=>CQ_FREE+cqS().x,cqLeft=()=>Math.max(0,cqCap()-cqS().n);
function cqUse(){cqS().n++;LS.set('ms_pro',PRO)}
function buyGemCoins(){const c=cqS(),x=gxS(),p=gemCost();
 if(PRO.gold<p){tone(150,.2,'square');toast('Not Enough Coins 💰<br><small>A gem costs '+p+' 💰 right now</small>');return false}
 PRO.gold-=p;PRO.gems=(PRO.gems||0)+1;c.g++;x.n++;LS.set('ms_pro',PRO);tone(660,.1,'triangle');toast('💎 <b>+1 GEM</b><br><small>−'+p+' 💰 · next gem '+gemCost()+' 💰 (resets Monday)</small>');return true}
let cqAfter=null;
function cqPaint(){const c=cqS(),can=(PRO.gems||0)>=CQ_COST,gl=1;
 $('#cqT').innerHTML=`You used all <b>${cqCap()}</b> Conquest battles for today. They refill at midnight.<br><small>You have 💎 ${PRO.gems||0} · 💰 ${PRO.gold}</small>`;
 $('#cqBuy').textContent=`💎 ONE MORE BATTLE · ${CQ_COST} GEMS`;$('#cqBuy').disabled=!can;
 $('#cqGem').style.display=can?'none':'';$('#cqGem').textContent=gl>0?`💰 ${gemCost()} → BUY 1 💎 GEM`:'💎 coin gems sold out today';$('#cqGem').disabled=gl<=0||PRO.gold<gemCost()}
function cqAsk(fn){cqAfter=fn;cqPaint();$('#cqPop').classList.add('on')}
$('#cqBuy').onclick=()=>{if((PRO.gems||0)<CQ_COST)return;PRO.gems-=CQ_COST;cqS().x++;LS.set('ms_pro',PRO);sfx('powerup');$('#cqPop').classList.remove('on');profUI();const f=cqAfter;cqAfter=null;if(f)f()};
$('#cqGem').onclick=()=>{if(buyGemCoins()){cqPaint();profUI()}};
$('#cqNo').onclick=()=>{$('#cqPop').classList.remove('on');cqAfter=null};

/* v56: GEMS. A rarer currency (earned, or bought with coins) (no purchases, so online play stays fair). gemSync() is idempotent: it pays rank, region, boss and mastery gems once each, and doubles as the one-time welcome gift for existing players. */
const GRK=[0,1,1,1,1,2,2,2,3,3,4,5,8],GSTK={3:1,7:2,14:4,30:8},GACH={boss:3,conq:5},RVC=3,XPF=.5,xpg=n=>Math.max(1,Math.round(n*XPF));
let gemPend=0,gemWhy=[],gemT=0;
function gems(n,why){if(n<=0)return;PRO.gems=(PRO.gems||0)+n;gemPend+=n;if(why)gemWhy.push(why);LS.set('ms_pro',PRO);clearTimeout(gemT);gemT=setTimeout(()=>{toast(`💎 <b>+${gemPend} GEM${gemPend>1?'S':''}</b><br><small>${gemWhy.slice(0,3).join(' · ')}</small>`);gemPend=0;gemWhy=[]},1700)}
function gemSync(){const g=PRO.gm||(PRO.gm={});g.rg=g.rg||{};g.bd=g.bd||{};g.ml=g.ml||{};let n=0;
 /* 1.9.7: rank gems reset for everyone (runs once, PRO.rv 11). The 'highest rank paid' marker goes back to 0, so the gems for every rank a player holds are paid again right now, and each higher rank pays when it is reached. Gems already owned are kept; region, boss and mastery gems are untouched. */
 if((PRO.rv||0)<11){const had=g.rk!==undefined;g.rk=0;PRO.rv=11;LS.set('ms_pro',PRO);if(had)setTimeout(()=>{try{let t=0;for(let i=1;i<=rk();i++)t+=GRK[i]||0;if(!t)return;const o=document.createElement('div');o.id='wnPop';o.innerHTML=`<div class="card"><h2>💎 Rank gems reset</h2><p>Rank gems were reset for everyone. You keep every gem you already have, and you are paid the rank gems again for the ranks you hold now: <b>+${t} 💎</b>. Each higher rank pays its gems when you reach it.</p><button id="wnOk" style="width:100%">GOT IT</button></div>`;document.body.appendChild(o);o.querySelector('#wnOk').onclick=()=>o.remove()}catch(e){}},2200)}
 const w=[],r=rk(),pd=g.rk===undefined?0:g.rk;
 if(r>pd){for(let i=pd+1;i<=r;i++)n+=GRK[i]||0;g.rk=r;w.push('rank '+RANKS[r][0])}else if(g.rk===undefined)g.rk=r;
 CAMP.forEach((R,i)=>{if(!g.rg[R.id]&&cStars(i)>=R.nodes.length*3){g.rg[R.id]=1;n+=5;w.push('region ⭐')}if(!g.bd[R.id]&&bossDone(i)){g.bd[R.id]=1;n+=2;w.push('boss')}});
 Object.keys(PRO.mg||{}).forEach(k=>{const l=mlv(PRO.mg[k].t),q=g.ml[k]||0;if(l>q){for(let i=q+1;i<=l;i++)n+=i>=10?4:i>=5?2:1;g.ml[k]=l;w.push('mastery')}});
 const first=g.v===undefined;g.v=56;
 if(n>0){if(first&&(PRO.xp>0||PRO.m>0))setTimeout(()=>gems(n,'🎁 Welcome gift for your progress so far'),1400);else gems(n,w.join(' · '))}else LS.set('ms_pro',PRO)}
$('#prof').addEventListener('click',e=>{const t=e.target.closest('.pkt,.pkm');if(t)t.classList.toggle('open')});
function profUI(){try{gemSync()}catch(e){}const i=rk(),n=RANKS[i],nx=i<12?RANKS[i+1]:['',PXP(pr()+1)],b0=i<12?n[1]:(pr()?PXP(pr()):135000),p=Math.max(0,Math.min(100,(PRO.xp-b0)/(nx[1]-b0)*100)),ac=Object.keys(LS.get('ms_ach',{})).length,ds=PRO.dl===today()||PRO.dl===ydy()?PRO.ds:0;
 const tl=(e,t,sb)=>`<i class="ti">${e}</i><span>${t}</span>${sb?`<small>${sb}</small>`:''}`,md=MINI.filter((_,i)=>mgOpen(i)).length;
 const skE=PRO.ps&&PSK[PRO.ps]?PSK[PRO.ps][0]:'🛡️',skC=PRO.ps&&PSK[PRO.ps]?PSK[PRO.ps][1]:'#ffd27a',tN=i+1,tp=!(tN<3||tN>12||trOk(tN)),tI=tp?TRI(tN):null,full=PRO.xp>=nx[1],ch=evBadgeTxt().replace(/^ · /,''),f=v=>Number(v).toLocaleString('en-US');
 $('#prof').innerHTML=`<div class="pk"><div class="pkav" style="--sk:${skC}">${PRO.ps&&PSKI[PRO.ps]?`<img class="skP im" src="${PSKI[PRO.ps]}" alt="">`:`<span class="skP">${skE}</span>`}</div><div class="pkmain"><div class="pkr">${n[0]}${pr()?`<em>${rom(pr())}</em>`:''}</div><div class="pkx"><span><b>${f(tp&&full?nx[1]:PRO.xp)}</b>${nx?' / '+f(nx[1]):''} XP</span>${tp&&full?'<span class="pkgo">⚔️ MAX · PASS THE TRIAL</span>':''}</div><div id="xp"><i style="width:${p}%"></i></div></div></div>${tp?`<div class="pkt"><div class="h"><span>🎖️ <b>TRIAL · ${RANKS[tN][0]}</b></span><em>${tI.p}</em></div><div class="d">${tI.d}</div></div>`:''}<div class="pks"><span><i>🔥</i><b>${ds||0}</b><small>Streak</small></span><span><i>⚔️</i><b>${PRO.w}</b><small>Wins</small></span><span><i>💰</i><b>${f(PRO.gold||0)}</b><small>Coins</small></span><span><i>💎</i><b>${PRO.gems||0}</b><small>Gems</small></span><span><i>⭐</i><b>${trWs()}</b><small>Map stars</small></span><span><i>🥇</i><b>${wmO().filter(m=>m&&m.md).length}</b><small>Medals</small></span><span><i>🏰</i><b>${(()=>{try{return mgm('tower').f||0}catch(e){return 0}})()}</b><small>Tower floor</small></span><span><i>🪢</i><b>${(PRO.tgs||{}).w||0}</b><small>Tug wins</small></span></div>${ppHtml()}${elBtnHtml()}${ch?`<div class="pkch">${ch}</div>`:''}<div class="pkm"><span class="t">${CM()[1]} <b>${CM()[2]}</b> — ${CM()[3]}</span></div>`;
 try{evTile()}catch(e){$('#dailyBtn').innerHTML=tl('⚔️','ARENA TRIALS',PRO.dl===today()?'✓ Daily Done':'Daily Ready')}$('#shopBtn').innerHTML=tl('🛒','ARMORY','');$('#mapBtn').innerHTML=tl('🗺️','CONQUEST',`🎟️ ${cqLeft()} left · ⭐ ${cTotal()}/${cMax()}`)+(x=>x?`<em class="bd" style="font-style:normal">${x}</em>`:'')(grN());$('#miniBtn').innerHTML=tl('🎮','MINI GAMES',`${md}/${MINI.length} Unlocked`);
 qBadge()}
const CDIF={Easy:1,Medium:1.6,Hard:2.4},MXP={Quick:1,Standard:1.3,War:1.7,Endless:1.4,Sudden:1.5,Camp:1.5};
const tmul=m=>S.timer?(MATCH[m].time<=20?1.5:1.3):1,rwx=(d,m)=>CDIF[d]*MXP[m]*tmul(m);
function hsCheck(w){if(G.cf){G.hs={old:0,sc:0,isNew:false};return}const key=`${G.mode}|${G.d}|${G.m}`,sc=G.mode==='PVP'?(w>=0?G.score[w]:0):G.score[0];PRO.hs=PRO.hs||{};const old=PRO.hs[key]||0;G.hs={old,sc,isNew:sc>old&&sc>0};if(G.hs.isNew){PRO.hs[key]=sc;LS.set('ms_pro',PRO)}}
function xpEnd(win){if(G.mode!=='AI')return 0;const k=rwx(G.d,G.m),r0=rk();
 const xp=xpg((G.score[0]/2+(win?50:10))*k*(G.tome?1.5:1)*(PRO.rel&&PRO.rel.quill?1.1:1)),gd=cx(Math.round((G.score[0]/3+(win?30:8))*k*(G.mag?1.5:1)*(PRO.rel&&PRO.rel.seal?1.1:1))+(G.hs&&G.hs.isNew?25:0));
 const pvm=!!PRO.pv;PRO.xp+=pvm?0:xp;G.gg=pvm?0:gd;G.rwk=k;PRO.gold+=pvm?0:gd;PRO.m++;if(win){PRO.w++;PRO.ww=PRO.ww||{};PRO.ww[WID||'roman']=(PRO.ww[WID||'roman']||0)+1;unlock('first');if(G.boss)unlock('boss')}if(pvm){PRO.pv.done=1;PRO.pvd=PRO.pvd||{};PRO.pvd[WID||'roman']=1;const ch=document.getElementById('pvChip');if(ch)ch.remove();setTimeout(()=>toast('👁 <b>Preview complete</b><br><small>Rewards are off in previews. Buy the world in the Armory to keep playing.</small>'),1200)}ppCheck();if(win&&!pvm)elUnlock();LS.set('ms_pro',PRO);if(rk()>r0)rankBrag(rk());if(rk()>r0)setTimeout(()=>toast(`⬆️ RANK UP<br><b>${RANKS[rk()][0]}</b><br><small>Reward waiting in Quests${miniNew()}</small>`),1500);return pvm?0:xp}
const rwHtml=xg=>xg?`<br><b>+${xg} XP · 💰 +${G.gg}</b><br><small>×${G.rwk.toFixed(1)} rewards · rank ×${CDIF[G.d]} · mode ×${MXP[G.m]}${S.timer?' · timed ×'+tmul(G.m):''}${G.hs&&G.hs.isNew?' · +25 high-score bonus':''}${G.tome||G.mag?'<br>📜🧲 boosts applied':''}</small>`:'';
const hsHtml=()=>G.hs&&!G.cf?(G.hs.isNew?`<div class="hs">🏆 NEW HIGH SCORE! ${G.hs.sc}<br><small>${G.D.name} · ${G.M.label}${G.hs.old?' · previous best '+G.hs.old:''}</small></div>`:`<br><small>Best here: ${G.hs.old}</small>`):'';
function shareIt(){if(navigator.share)navigator.share({text:shareText}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(shareText).then(()=>toast('📋 Copied!'))}
// daily strike: same numbers for everyone, once per day
const mul=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},seed=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const DR=[[1,10,4],[1,25,5],[1,50,6],[1,100,7],[1,200,8]],tr=(g,s,sp)=>{const c=1-Math.abs(g-s)/sp;return c>.85?'blazing':c>.6?'hot':c>.35?'warm':c>.15?'cold':'freezing'};let D=null;
function dStart(sd,ch,ev){const r=mul(seed(sd)),dr=ev?evRng(ev.ev.r):DR,pr0=ev?(ev.ev.pr||100)*evMul():100;D={r:0,dr,ev:ev?ev.ev:null,k:ev?ev.k:0,pr:pr0,mx:dr.length*pr0,sec:dr.map(([a,b])=>ev&&ev.ev.primes?evPrime(r,a,b):a+Math.floor(r()*(b-a+1))),tries:0,trail:[],lines:[],score:0,kLo:dr[0][0],kHi:dr[0][1],ch:ch||null,rs:[]};D.gh=ch?null:RACE;RACE=null;$('#dTitle').textContent=ev?ev.ev.e+' '+ev.ev.n:ch?'⚔️ FRIEND CHALLENGE':'☀️ DAILY STRIKE';$('#dNum').value='';go('s-daily');dRender(ev?`${evDw()===6?'👑 COLOSSEUM FINALE: points ×2! ':EV_DIFF[evDw()][1]+' day. '}${ev.ev.d} Run ${ev.k} of ${evCap()}.`:ch?(ch.fs!=null?`${ch.from} scored ${ch.fs}. Same numbers — beat it!`:'You set the numbers. 5 rounds — then send the link!'):'Same numbers for everyone today. 5 rounds — each solvable with smart guesses!')}
function dailyOpen(){if(PRO.dl===today())return dailyEnd();dStart(today())}
function dRender(m){const mx=D.dr[D.r][2];let ge=$('#dGh');if(!ge){ge=document.createElement('div');ge.id='dGh';ge.style.cssText='font-size:.8rem;text-align:center;margin:2px 0';$('#dInfo').after(ge)}ge.textContent=D.gh?`👤 ${D.gh.n}: ${gp(D.gh,D.r)} pts · you: ${D.score}`:'';$('#dInfo').textContent=`ROUND ${D.r+1}/${D.dr.length} · ${D.score} pts`+(D.ev?` · ${D.ev.e} run ${D.k}/${evCap()}`:'')+(D.ch&&D.ch.fs!=null?` · 🎯 beat ${D.ch.fs}`:'');$('#dRange').textContent=RNG(D.kLo,D.kHi);$('#dPips').innerHTML=Array.from({length:mx},(_,i)=>`<i class="${i<D.tries?'u':''}"></i>`).join('');$('#dTrail').textContent=D.trail.join(' ');if(m!==undefined)$('#dMsg').textContent=m}
function dStrike(){if(!D||D.fin||!D.dr||!D.dr[D.r])return;/* 2.0: a late tap after the last round ended threw a TypeError */const el=$('#dNum'),g=+el.value,[a,b,mx]=D.dr[D.r],s=D.sec[D.r];if(!el.value||g<a||g>b){$('#dMsg').textContent=`Enter a number from ${a} to ${b}.`;tone(150,.15,'square');return}
 el.value='';D.tries++;if(!D.used){D.used=1;if(D.ev)evUse();runSave()}
 if(g===s){D.rs.push(D.tries);D.trail.push('🎯');D.score+=Math.round((mx-D.tries+1)/mx*D.pr);sfx('ding');burst(['✨','🎯','🪙'],14);vib(40);try{ARIS.guess('',true,D.tries===1)}catch(e){}return dNext(`✅ Got it in ${D.tries}!`)}
 const t=tr(g,s,b-a),bl=D.ev&&D.ev.blind;D.trail.push(bl?(g<s?'⬆️':'⬇️'):TE[t]);
 if(D.tries>=mx){D.rs.push(-D.tries);D.trail.push('💀');sfx('buzz');shake();vib([70,40,70]);try{ARIS.fail()}catch(e){}return dNext(`💀 It was ${s}.`)}
 g<s?D.kLo=Math.max(D.kLo,g+1):D.kHi=Math.min(D.kHi,g-1);tone(bl?440:250+(1-Math.abs(g-s)/(b-a))*700,.1,'triangle');try{ARIS.guess(bl?'':t,false)}catch(e){}dRender(bl?(g<s?'⬆️ Higher':'⬇️ Lower'):`${TE[t]} ${g<s?'Higher':'Lower'} — ${t}`)}
function dNext(m){D.lines.push(D.trail.join(''));D.trail=[];D.tries=0;D.r++;runSave();if(D.r>=D.dr.length)return dDone();const[a,b]=D.dr[D.r];D.kLo=a;D.kHi=b;dRender(m+` Next: ${a}–${b}`)}
function dDone(){if(D.fin)return;D.fin=1;PRO.run=null;if(D.ev)return evDone();if(D.ch)return chalDone();qEv('daily');const y2=dk(new Date(Date.now()-1728e5));let fzn='';if(PRO.dl===ydy())PRO.ds++;else if(PRO.dl===y2&&(PRO.fz||0)>0){PRO.fz--;PRO.ds++;fzn='🧊 Streak freeze saved your streak! '}else PRO.ds=1;PRO.dl=today();{PRO.dh=PRO.dh||{};PRO.dh[today()]=D.score;const hk=Object.keys(PRO.dh);while(hk.length>40)delete PRO.dh[hk.shift()]}const gs=GSTK[PRO.ds]||0;if(gs)gems(gs,'🔥 '+PRO.ds+'-day streak');const big=new Date().getDay()===6,ML={3:50,7:150,14:300,30:700},sb=Math.min(40,PRO.ds*2),ms=ML[PRO.ds]||0,mul=big?2:1,dg=cx(25+sb+ms)*mul;PRO.dres={l:D.lines,s:D.score,n:fzn+(big?'🎊 BIG PRIZE SATURDAY: coins doubled! ':'')+`💰 +${dg} (streak bonus +${sb}${ms?`, 🔥 ${PRO.ds}-day milestone +${ms}`:''})${gs?` · 💎 +${gs}`:''}`};PRO.xp+=xpg(20+D.score/10);PRO.gold+=dg;try{const g=ghostRace('y|'+today(),500,D.score);PRO.dres.n+=` · 👻 ghosts beaten ${g.b}/5${g.c?` (💰 +${g.c})`:''}`;if(D.gh)PRO.dres.n+='<br>'+raceRes()}catch(e){}PRO.dres.r=(D.rs||[]).join(',');lbPut(D.score,PRO.dres.r);if(PRO.ds>=3)unlock('daily3');LS.set('ms_pro',PRO);burst(['🎉','✨','🏆','🪙'],36);dailyEnd();try{const bk='s'+PRO.ds+'|'+today();if([7,14,30].includes(PRO.ds)&&PRO.bgd!==bk&&window.ARIS&&ARIS.bragStreak){PRO.bgd=bk;LS.set('ms_pro',PRO);ARIS.bragStreak(PRO.ds)}}catch(e){}}
function fzLbl(){return `🧊 STREAK FREEZE<br><small style="font-weight:normal;letter-spacing:.04em">owned ${PRO.fz||0}/3 · 💰 ${FZC}</small>`}
function rsParse(n){const t=String(n||'').replace(/!\s*(?=💰)/,'! · '),ch=[];let vs='';t.split('<br>').forEach(p=>{p=p.trim();if(!p)return;if(/You (beat|tied with|lost to)/.test(p))vs=p;else p.split(' · ').forEach(c=>{c=c.trim();if(c)ch.push(c)})});return{ch,vs}}
function rsRowOf(c){let m;if(m=c.match(/^💰\s*\+(\d+)(?:\s*\((.*)\))?$/))return['💰','Coins','+'+m[1],m[2]||''];if(m=c.match(/^💎\s*\+(\d+)/))return['💎','Gems','+'+m[1],''];if(m=c.match(/^✨\s*\+(\d+)\s*XP/))return['✨','XP','+'+m[1],''];if(m=c.match(/^👻\s*ghosts beaten\s*(\d+\/\d+)(?:\s*\(💰\s*\+(\d+)\))?/))return['👻','Ghosts beaten',m[1],m[2]?'+'+m[2]+' coins':''];m=c.match(/^(\S+)\s+(.*)$/);return m?[m[1],m[2],'','']:['•',c,'','']}
const rsLedger=rows=>rows.length?`<div class="rsL">${rows.map(r=>`<div><i>${r[0]}</i><span>${r[1]}${r[3]?`<small>${r[3]}</small>`:''}</span><b>${r[2]}</b></div>`).join('')}</div>`:'';
const rsVs=h=>{if(!h)return'';const m=h.match(/You (beat|tied with|lost to) <b>(.*?)<\/b> \((\d+) vs (\d+)\)(?: · 💰 \+(\d+))?/);if(!m)return`<div class="rsVs"><span>${h}</span></div>`;const k=m[1]==='beat'?'w':m[1]==='lost to'?'l':'t';return`<div class="rsVs ${k}"><div><small>YOU</small><b>${m[3]}</b></div><em>${k==='w'?'WIN':k==='l'?'LOSS':'TIE'}</em><div><small>${m[2]}</small><b>${m[4]}</b></div>${m[5]?`<u>💰 +${m[5]}</u>`:''}</div>`};
const rsHero=(cap,sc,mx,tags)=>`<div class="rsH"><div class="in"><small class="cap">${cap}</small><div class="rsN"><b data-v="${sc}">${sc}</b><span>/ ${mx}</span></div><div class="rsBar"><u style="width:${Math.max(2,Math.min(100,Math.round(sc/mx*100)))}%"></u></div>${tags.length?`<div class="rsTg">${tags.map(t=>`<span class="${t[1]||''}">${t[0]}</span>`).join('')}</div>`:''}</div></div>`;
const rsRun=l=>`<div class="rsRun"><small>YOUR RUN</small>${l.join('<br>')}</div>`;
/* v198: result screens 2.0. Shared helpers for Daily Strike, Colosseum and Friend Challenge. Grades use the share of the maximum score (S 70%+, A 55%, B 40%, C 28%). Per-round points are rebuilt from the tries (same formula as dStrike). */
const rsGrade=f=>f>=.7?['S','LEGENDARY']:f>=.55?['A','EXCELLENT']:f>=.4?['B','STRONG']:f>=.28?['C','SOLID']:['D','WARMING UP'];
const rsPts=(rs,mxs,pr)=>(rs||[]).map((t,i)=>{const m=mxs[i]||5,n=Math.abs(t);return{n,ok:t>0,p:t>0?Math.round((m-n+1)/m*pr):0}});
const rsLn=l=>{const ok=l.includes('🎯'),n=[...l.replace(/\uFE0F/g,'')].length-(ok?0:1);return{n:Math.max(1,n),ok,p:null}};
const rsEsc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const rsLine=o=>{try{return ARIS.line(o)}catch(e){return''}};
const rsVi=h=>{const m=String(h||'').match(/You (beat|tied with|lost to) <b>(.*?)<\/b>/);return m?{w:m[1]==='beat'?1:m[1]==='lost to'?-1:0,n:m[2].replace(/<[^>]*>/g,'')}:{w:null,n:''}};
const rsRowsH=(l,p)=>`<div class="rsR"><small>YOUR RUN</small>${l.map((t,i)=>{const q=p[i]||{n:0,ok:0,p:null};return`<div class="rr${q.ok?'':' x'}" style="animation-delay:${(.12*i+.1).toFixed(2)}s"><i>${i+1}</i><span class="tr${(n=>n>11?' xl':n>8?' lg':'')([...String(t).replace(/<[^>]*>/g,'').replace(/\uFE0F/g,'')].length)}">${t}</span><em>${q.ok?q.n+(q.n===1?' TRY':' TRIES'):'MISSED'}</em><b>${q.p==null?'':q.ok?'+'+q.p:'0'}</b></div>`}).join('')}</div>`;
const rsGhH=(v,sub)=>{const m=String(v).match(/(\d+)\/(\d+)/);if(!m)return'';const b=+m[1],n=+m[2];return`<div class="rsGh"><span class="l">GHOSTS<br>BEATEN</span><span class="gs">${Array.from({length:n},(_,i)=>`<i class="${i<b?'':'off'}">👻</i>`).join('')}</span><span class="r"><b>${b}/${n}</b>${sub?`<small>${sub}</small>`:''}</span></div>`};
function rsMsH(){const ds=PRO.ds||0,ML=[[3,50],[7,150],[14,300],[30,700]],nx=ML.find(m=>m[0]>ds);if(!nx)return'';let p0=0;ML.forEach(m=>{if(m[0]<=ds)p0=m[0]});const left=nx[0]-ds,g=GSTK[nx[0]],pc=Math.max(4,Math.round((ds-p0)/(nx[0]-p0)*100));return`<div class="rsMs"><div class="t"><span>🔥 NEXT MILESTONE · DAY ${nx[0]}</span><b>+${cx(nx[1])} 💰${g?` · +${g} 💎`:''} · ${left} day${left===1?'':'s'} to go</b></div><div class="rsMb"><u style="width:${pc}%"></u></div></div>`}
const rsScreen=o=>`<div class="rs rs2">${rsHero(o.cap,o.sc,o.mx,o.tags||[])}${o.run||''}${o.tiles&&o.tiles.length?`<div class="rsTl" style="--n:${o.tiles.length}">${o.tiles.map(t=>`<div><i>${t[0]}</i><span><b>${t[1]}</b><small>${t[2]}</small>${t[3]?`<em>${t[3]}</em>`:''}</span></div>`).join('')}</div>`:''}${o.gh||''}${o.ms||''}${o.vs||''}${o.notes&&o.notes.length?`<div class="rsNt">${o.notes.join(' · ')}</div>`:''}${o.mid||''}${o.btn||''}</div>`;
const rsBtn2='<div class="rsBtns rsB2"><button id="rsBrag" class="rsPri">📸 BRAG CARD</button><button id="rsMenu">MAIN MENU</button></div>';
function rsCount(){const el=document.querySelector('#ends .rsN b[data-v]');if(!el)return;const v=+el.dataset.v;if(RM||v<2)return;const t0=performance.now();el.textContent='0';const st=t=>{const k=Math.min(1,(t-t0-250)/800);el.textContent=Math.round(v*(k<0?0:1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st)}
function rsFit(){const e=$('#ends'),r=e&&e.querySelector('.rs2'),se=$('#s-end');if(!r||!se)return;r.style.zoom='';let k=1;for(let i=0;i<6&&se.scrollHeight>se.clientHeight+1&&k>.6;i++){k=Math.max(.6,k*Math.min(.97,(se.clientHeight-2)/se.scrollHeight));r.style.zoom=k.toFixed(3)}}
function rsAfter(kind,bo,ao){const b=$('#rsBrag');if(b)b.onclick=()=>{sfx('click');try{ARIS.bragWin(kind,bo)}catch(e){}};const m=$('#rsMenu');if(m)m.onclick=()=>$('#home').click();try{ARIS.result(ao,bo.L[0])}catch(e){}rsCount();rsFit();setTimeout(rsFit,300);setTimeout(rsFit,1200)}
function dailyEnd(){const R=PRO.dres,pr=rsParse(R.n),rows=pr.ch.map(rsRowOf),mxs=DR.map(x=>x[2]),
 rr=String(R.r==null?'':R.r).split(',').filter(x=>x!=='').map(Number),
 pts=rr.length===R.l.length?rsPts(rr,mxs,100):R.l.map((l,i)=>{const q=rsLn(l);q.p=q.ok?Math.round((mxs[i]-q.n+1)/mxs[i]*100):0;return q}),
 g=rsGrade(R.s/500),kv=k=>{const a=String(k).split('-').map(Number);return a[0]*400+a[1]*32+a[2]},tk=kv(today()),
 ks=Object.keys(PRO.dh||{}).filter(k=>kv(k)<tk).sort((a,b)=>kv(a)-kv(b)),dx=ks.length?R.s-PRO.dh[ks[ks.length-1]]:null,
 co=rows.find(r=>r[0]==='💰'),gm=rows.find(r=>r[0]==='💎'),gh=rows.find(r=>r[0]==='👻'),notes=rows.filter(r=>!r[2]).map(r=>r[0]+' '+r[1]),
 vi=rsVi(pr.vs),hit=[3,7,14,30].includes(PRO.ds),
 ao={k:'daily',g:g[0],s:R.s,ds:PRO.ds,dx:dx==null?0:dx,ms:hit,vs:vi.w,n:vi.n},ln=rsLine(ao)||'Daily Strike done!',
 tags=[[g[0]+' · '+g[1],'gr g'+g[0]],['🔥 '+PRO.ds+'-DAY STREAK','hot']],tiles=[];
 if(dx!=null&&dx!==0)tags.push([dx>0?'▲ +'+dx:'▼ −'+(-dx),dx>0?'up':'dn']);
 if(co){const cp=String(co[3]||'').split(',');tiles.push(['💰',co[2],'COINS',cp[0].trim()]);if(cp.length>1)notes.push(cp.slice(1).join(',').trim())}tiles.push(['✨','+'+xpg(20+R.s/10),'XP','']);if(gm)tiles.push(['💎',gm[2],'GEMS','streak reward']);
 const bo={big:R.s,title:g[0]+' · '+g[1],em:'🔥',meta:R.l.join('  ')+'\n🔥 '+PRO.ds+'-day streak · '+R.s+'/500',L:[ln],share:'🔥 I scored '+R.s+'/500 on today’s MindStrike Daily Strike ('+g[0]+' · '+g[1]+', '+PRO.ds+'-day streak) ⚔️ Can you beat it?'};
 $('#s-end').dataset.k='';$('#vemb').innerHTML='<span>🔥</span>';$('#endt').textContent='DAILY STRIKE';
 $('#ends').innerHTML=rsScreen({cap:'TODAY’S SCORE',sc:R.s,mx:500,tags,run:rsRowsH(R.l,pts),tiles,gh:gh?rsGhH(gh[2],(gh[3]||'').replace(' coins',' 💰')):'',ms:rsMsH(),vs:rsVs(pr.vs),notes,mid:'<div class="rsNote">NEW NUMBERS TOMORROW</div><div class="rsBtns"><button id="fzB">'+fzLbl()+'</button><button id="lbB">🏆 TODAY’S BOARD</button></div>',btn:rsBtn2});
 $('#again').style.display='none';$('#nextB').style.display=$('#mapB').style.display='none';if(QUIT)return;stack.push('s-end');show('s-end');rsAfter('daily',bo,ao)}
$('#dailyBtn').onclick=()=>{sfx('click');evHubOpen()};
/* v45: streak freeze + daily leaderboard (Firebase: daily/<date>/<uid>) */
async function lbPut(sc,r){try{const X=await msFb(),uid=X.uid,{D:Z,db}=X.F;await Z.set(Z.ref(db,'daily/'+today()+'/'+uid),{n:evSafe(S.n1),s:sc,...(r?{r}:{})})}catch(e){}}
async function dayBoardShow(){let ov=document.getElementById('lbOv');if(!ov){ov=document.createElement('div');ov.id='lbOv';ov.style.cssText='position:fixed;inset:0;z-index:99;background:rgba(0,0,0,.78);display:flex;align-items:center;justify-content:center;padding:16px';ov.onclick=e=>{if(e.target===ov||e.target.id==='lbX')ov.remove()};document.body.appendChild(ov)}
const card=h=>{ov.innerHTML=`<div class="card" style="width:min(92%,360px);text-align:center;max-height:80vh;overflow:auto"><h2>🏆 TODAY’S BOARD</h2><div style="line-height:1.8;margin:8px 0">${h}</div><button id="lbX" style="width:100%">CLOSE</button></div>`};card('Loading…');
try{const X=await msFb(),uid=X.uid;if(PRO.dl===today()&&PRO.dres)await lbPut(PRO.dres.s,PRO.dres.r);const{D:Z,db}=X.F,r=await Z.get(Z.query(Z.ref(db,'daily/'+today()),Z.orderByChild('s'),Z.limitToLast(20))),a=[];r.forEach(c=>{a.push({...c.val(),me:c.key===uid})});a.reverse();const M=ghostMerge(a,'y|'+today(),PRO.dl===today()&&PRO.dres?PRO.dres.s:0,500);card((M.length?boardRows(M):'No scores yet today.')+ghostNote(M)+(PRO.dl===today()?'':'<br><small>Finish today’s Daily Strike to put your score on the board.</small>'))}catch(e){card('Board unavailable. Check your connection, and make sure the updated Firebase rules are published.<br><small>'+String((window.msWhy||String)(e)).replace(/[<>&]/g,'')+'</small>')}}
document.addEventListener('click',e=>{const t=e.target.closest('#fzB,#lbB');if(!t)return;if(t.id==='lbB')return dayBoardShow();if((PRO.fz||0)>=3)return toast('🧊 You can hold 3 freezes');if(PRO.gold<FZC)return toast('Not Enough Coins');PRO.gold-=FZC;PRO.fz=(PRO.fz||0)+1;LS.set('ms_pro',PRO);t.innerHTML=fzLbl();toast('🧊 Freeze bought. It saves one missed day.')});

/* v57: no quitting a started Daily/Weekly run. Leaving, closing or refreshing ends it with the score so far. */
let QUIT=0;
function runSave(){if(!D||D.ch||!D.used||D.fin)return;PRO.run={ev:D.ev?D.ev.k:'',k:D.k,day:D.ev?evToday():today(),wk:D.ev?evWk():'',score:D.score,lines:D.lines.slice(),trail:D.trail.join('')};LS.set('ms_pro',PRO)}
function dQuit(){if(!D||D.ch||!D.used||D.fin)return;if(D.trail.length)D.lines.push(D.trail.join('')+'🚪');else D.lines.push('🚪');D.trail=[];QUIT=1;try{dDone()}finally{QUIT=0}}
function runRecover(){const R=PRO.run;if(!R)return;PRO.run=null;if(D&&!D.fin)return;const ev=R.ev?EVS.find(e=>e.k===R.ev):null;if(R.ev){if(!ev||R.wk!==evWk()||R.day!==evToday())return}else if(R.day!==today()||PRO.dl===today())return;
 D={ev,k:R.k,score:R.score,lines:(R.lines||[]).concat([(R.trail||'')+'🚪']),trail:[],used:1,fin:0,ch:null};QUIT=1;try{dDone()}finally{QUIT=0}}
addEventListener('pagehide',()=>{try{dQuit()}catch(e){}});

/* ===== v51: DAILY & EVENTS hub + Weekly Global Event ===== */
let EVOFF=+LS.get('ms_off',0)||0;
const EV_PLAYS=1,EV_BUY=[3,5],EV_SYM='💎',evBal=()=>PRO.gems||0,evSpend=n=>{PRO.gems=(PRO.gems||0)-n},
EVS=[
 {k:'gauntlet',e:'🏛️',n:'GAUNTLET WEEK',d:'Five brutal ranges, from 1–20 up to 1–1000. Efficient guessing wins.',r:[[1,20,5],[1,60,6],[1,150,8],[1,400,9],[1,1000,10]]},
 {k:'blind',e:'🌑',n:'BLIND WEEK',d:'No temperature hints this week: only higher or lower. Pure logic.',blind:1,r:[[1,10,4],[1,25,5],[1,50,6],[1,100,7],[1,200,8]]},
 {k:'primes',e:'🧮',n:'PRIME WEEK',d:'Every secret is a prime number. Think like a mathematician.',primes:1,r:[[1,10,4],[1,25,5],[1,50,6],[1,100,7],[1,200,8]]},
 {k:'sniper',e:'🎯',n:'SNIPER WEEK',d:'Four huge ranges, up to 1–5000. Each round is worth up to 125 pts.',pr:125,r:[[1,100,7],[1,300,9],[1,1000,10],[1,5000,13]]}
],
EV_BASE=Math.floor(Date.UTC(2026,10,9)/6048e5),
evNow=()=>Date.now()+EVOFF,
evEat=()=>new Date(evNow()+108e5),
evKey=d=>`${d.getUTCFullYear()}-${d.getUTCMonth()+1}-${d.getUTCDate()}`,
evToday=()=>evKey(evEat()),
evMon=()=>{const d=evEat();return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()-((d.getUTCDay()+6)%7))},
evWk=()=>evKey(new Date(evMon())),
evNum=()=>Math.floor(evMon()/6048e5),
evWn=n=>n-EV_BASE+1,
EV_DIFF=[['Mon','Warm-up',.4],['Tue','Easy',.55],['Wed','Steady',.7],['Thu','Tough',.85],['Fri','Fierce',1],['Sat','Brutal',1.25],['Sun','FINALE',1.5]],
evDw=()=>(evEat().getUTCDay()+6)%7,
evRng=r=>{const m=EV_DIFF[evDw()][2];return r.map(([a,b,t])=>[a,Math.max(a+4,Math.round(b*m)),t])},
evMul=()=>evDw()===6?2:1,
evWid=w=>{const[y,m,d]=w.split('-').map(Number);return evWn(Math.floor(Date.UTC(y,m-1,d)/6048e5))},
EVC=()=>EVS[evNum()%EVS.length],
evLeftMs=()=>evMon()+7*864e5-108e5-evNow(),
evLeftParts=()=>{const ms=Math.max(0,evLeftMs());return[Math.floor(ms/864e5),Math.floor(ms%864e5/36e5),Math.floor(ms%36e5/6e4)]},
evLeftTxt=()=>{const[d,h,m]=evLeftParts();return 'ends in '+(d?d+'d '+h+'h':h+'h '+m+'m')},
evShort=()=>{const[d,h,m]=evLeftParts();return (d?d+'d '+h+'h':h+'h '+m+'m')+' left'};
let EVCK=0;
async function evClock(){if(Date.now()-EVCK<6e4)return;EVCK=Date.now();try{const X=await msFb(),{D:Z,db}=X.F,off=await new Promise((res,rej)=>{const to=setTimeout(rej,6000);Z.onValue(Z.ref(db,'.info/serverTimeOffset'),s=>{clearTimeout(to);res(s.val())},()=>rej(),{onlyOnce:true})});if(typeof off==='number'&&isFinite(off)){EVOFF=off;LS.set('ms_off',off)}}catch(e){}}
/* basic name filter (substring list for long words, whole-word list for short ones) */
const EV_BSUB=['fuck','bitch','cunt','nigg','pussy','whore','motherf','asshole','bastard','wank','blowjob'],
 EV_BWORD=['shit','shithead','ass','sex','fag','cock','dick','anal','anus','tit','tits','rape','rapist','nazi','hitler','porn','penis','vagina','poop','kkk','dildo','cum','piss','twat','slut'];
function evBad(n){const m={0:'o',1:'i',3:'e',4:'a',5:'s','$':'s','@':'a','!':'i',7:'t'},s=String(n||'').toLowerCase().replace(/[013457$@!]/g,c=>m[c]),w=s.split(/[^a-z]+/).filter(Boolean);return w.some(x=>EV_BWORD.includes(x)||EV_BSUB.some(b=>x.includes(b)))}
const evName=n=>evBad(n)?'LEGIONARY':String(n).replace(/[<>&]/g,''),evSafe=n=>evBad(n)?'LEGIONARY':String(n||'PLAYER').toUpperCase().replace(/[<>&]/g,'').slice(0,12);
function evBadgeTxt(){const b=(PRO.ev&&PRO.ev.badges||[]).filter(x=>x.t==='champ');return b.length?' · 👑 Week '+b[b.length-1].n+' Champion':''}
const evBadgeList=()=>(PRO.ev&&PRO.ev.badges||[]).map(b=>(b.t==='champ'?'👑 Week '+b.n+' Champion':'🥈 Week '+b.n+' Podium')).join(' · ');
function evPrime(r,a,b){const p=[];for(let i=a;i<=b;i++)if(isPrime(i)&&!/^(\d)\1+$/.test(''+i))p.push(i);return p[Math.floor(r()*p.length)]}
function evS(){const w=evWk();let E=PRO.ev;if(!E||typeof E!=='object')E=PRO.ev={w:'',d:{},pend:[],best:0,dirty:0};
 if(E.w!==w){const tot=Object.values(E.d||{}).reduce((a,x)=>a+(x.b||0),0);
  if(E.w&&tot>0){E.pend=(E.pend||[]).concat([{w:E.w,t:tot,dy:Object.values(E.d||{}).filter(x=>(x.b||0)>0).length}]).slice(-3);if(E.dirty)evSync({w:E.w,d:JSON.parse(JSON.stringify(E.d)),dirty:1})}
  E.w=w;E.d={};E.dirty=0;E.last=null;LS.set('ms_pro',PRO)}
 E.pend=E.pend||[];return E}
const evDay=()=>{const E=evS(),k=evToday();return E.d[k]||(E.d[k]={p:0,b:0})},
 evCap=()=>EV_PLAYS+(evDay().x||0),evCost=()=>EV_BUY[evDay().x||0]||0,evCanBuy=()=>evLeft()===0&&(evDay().x||0)<EV_BUY.length,
 evLeft=()=>Math.max(0,evCap()-evDay().p),
 evTot=()=>Object.values(evS().d).reduce((a,x)=>a+(x.b||0),0);
function evUse(){evDay().p++;LS.set('ms_pro',PRO)}
function evPlay(){if(evLeft()<=0){toast('⏳ No Runs Left Today');tone(150,.2,'square');return}dStart(`ev|${evWk()}|${evToday()}|${evDay().p+1}`,null,{ev:EVC(),k:evDay().p+1})}
function evTile(){const left=evLeft(),dn=PRO.dl===today(),rn=rdS().done,n=(dn?0:1)+(left>0?1:0)+(rn?0:1),ev=EVC();
 $('#dailyBtn').innerHTML=`<i class="ti">⚔️</i><span>ARENA TRIALS</span>${n?'':'<small>All Done Today</small>'}`+(n?`<em class="bd" style="font-style:normal">${n}</em>`:'')}
async function evSync(E){E=E||evS();if(!E.dirty)return;try{const X=await msFb(),{D:Z,db}=X.F,uid=X.uid,n=evSafe(S.n1),w=E.w,pr=[];let tot=0;
 for(const k in E.d){const b=E.d[k].b||0;tot+=b;if(b>0)pr.push(Z.set(Z.ref(db,`events/${w}/day/${k}/${uid}`),{n,s:b,...(E.d[k].r?{r:E.d[k].r}:{})}))}
 if(tot>0)pr.push(Z.set(Z.ref(db,`events/${w}/total/${uid}`),{n,s:tot}));await Promise.all(pr);E.dirty=0;LS.set('ms_pro',PRO)}catch(e){}}
async function evTop(path){const X=await msFb(),{D:Z,db}=X.F,r=await Z.get(Z.query(Z.ref(db,path),Z.orderByChild('s'),Z.limitToLast(100))),a=[];r.forEach(c=>{a.push({...c.val(),me:c.key===X.uid})});a.reverse();return a}
const evRank=a=>{const m=a.find(x=>x.me);return m?1+a.filter(x=>x.s>m.s).length:null},
 evRtxt=(a,sc)=>{const r=evRank(a);return r?`rank #${r}${a.length<100?' of '+a.length:''}`:sc>0?(a.length>=100?'outside top 100':'syncing…'):'play to get ranked'};
function evDone(){const ev=D.ev,d=evDay(),E=evS(),sc=D.score,nb=sc>d.b,pb=d.b||0;if(nb){d.b=sc;d.r=(D.rs||[]).join(',')}if(PRO.gm.ed!==today()){PRO.gm.ed=today();gems(1,'Colosseum run')}
 const dg=cx(6+Math.round(sc/20)),xp=xpg(5+sc/20);PRO.gold+=dg;PRO.xp+=xp;const gr=ghostRace('d|'+evToday(),D.mx||500,sc),rr=D.gh?raceRes():'';E.last={l:D.lines,s:sc,k:D.k,dg,xp,nb,mx:D.mx||500,gr,rr,dy:evToday(),pb,rs:(D.rs||[]).slice(),mxs:D.dr.map(x=>x[2]),pr:D.pr};E.dirty=1;LS.set('ms_pro',PRO);
 qEv('evrun');qMax('evhi',sc);burst(['🏟️','✨','🏆','🪙'],28);evEnd()}
function evRkFill(){const E=evS();evSync().then(async()=>{try{const a=await evTop(`events/${E.w}/total`),b=await evTop(`events/${E.w}/day/${evToday()}`),eD=document.getElementById('evRkD'),eW=document.getElementById('evRkW');if(eD)eD.textContent='🏅 '+evRtxt(b,evDay().b);if(eW)eW.textContent='🏅 '+evRtxt(a,evTot())}catch(e){['evRkD','evRkW'].forEach(i=>{const el=document.getElementById(i);if(el)el.textContent='rank unavailable offline'})}})}
function evEnd(){const E=evS(),L=E.last,left=evLeft(),ev=EVC(),b=evDay().b,mx=L.mx||500,
 pts=L.rs&&L.rs.length===L.l.length?rsPts(L.rs,L.mxs||[],L.pr||100):L.l.map(l=>rsLn(l)),
 g=rsGrade(L.s/mx),vi=rsVi(L.rr),tags=[[g[0]+' · '+g[1],'gr g'+g[0]],['RUN '+L.k+'/'+evCap(),'']];
 if(L.pb>0&&L.s!==L.pb)tags.push([L.s>L.pb?'▲ +'+(L.s-L.pb)+' vs best':'▼ −'+(L.pb-L.s)+' vs best',L.s>L.pb?'up':'dn']);
 if(L.nb)tags.splice(1,0,['🌟 NEW BEST TODAY','nb']);
 const ao={k:'evt',g:g[0],s:L.s,nb:!!L.nb,vs:vi.w,n:vi.n},ln=rsLine(ao)||'What a run!',
 bo={big:L.s,title:g[0]+' · '+g[1],em:ev.e,meta:L.l.join('  ')+'\n🏟️ today’s best '+b+' · week '+evTot(),L:[ln],share:ev.e+' I scored '+L.s+'/'+mx+' in the MindStrike '+ev.n+' ('+g[0]+' · '+g[1]+') ⚔️ Can you beat it?'},
 tiles=[['💰','+'+L.dg,'COINS',''],['✨','+'+L.xp,'XP','']],
 top=left?`<button id="evAgain" class="rsPri">▶ RUN AGAIN · ${left} left</button>`:evCanBuy()?`<button data-ev="buy" class="rsPri">💎 BONUS RUN · ${EV_SYM} ${evCost()}</button>`:'<button disabled class="rsPri" style="opacity:.55">⏳ No runs left today</button>';
 $('#s-end').dataset.k='';$('#vemb').innerHTML='<span>'+ev.e+'</span>';$('#endt').textContent=ev.n;
 $('#ends').innerHTML=rsScreen({cap:'THIS RUN',sc:L.s,mx,tags,run:rsRowsH(L.l,pts),tiles,gh:L.gr?rsGhH(L.gr.b+'/5',L.gr.nw?'+'+L.gr.nw+' new · 💰 +'+L.gr.c:''):'',vs:rsVs(L.rr||''),mid:`<div class="rsT" id="evRk"><div><small>TODAY’S BEST</small><b>${b}</b><em id="evRkD">checking rank…</em></div><div><small>WEEK TOTAL</small><b>${evTot()}</b><em id="evRkW">checking rank…</em></div></div>${top}<div class="rsBtns"><button id="evBd">🏆 LEADERBOARD</button><button id="evHub">🏟️ THE COLOSSEUM</button></div>`,btn:rsBtn2});
 $('#again').style.display='none';$('#nextB').style.display=$('#mapB').style.display='none';evRkFill();if(QUIT)return;stack.push('s-end');show('s-end');rsAfter('colo',bo,ao)}
function evHubOpen(){go('s-events')}
function evChoose(){const E=evS(),left=evLeft(),dn=PRO.dl===today(),ds=PRO.dl===today()||PRO.dl===ydy()?PRO.ds:0,cl=E.pend.length;
 $('#evBody').innerHTML=`<div class="tiles one"><button data-ev="goDaily"><i class="ti">☀️</i><span>DAILY STRIKE</span>${dn||ds?`<small>${dn?'✓ Done Today':''}${ds?(dn?' · 🔥 ':' · 🔥 '.replace(/^\s*\S+\s*/,''))+ds+'-day streak':''}</small>`:''}${dn?'':'<em class="bd" style="font-style:normal">1</em>'}</button><button data-ev="goWeekly"><i class="ti">🏆</i><span>COLOSSEUM</span><small>${cl?'🎁 Reward Waiting · ':''}${left?left+' Run Left Today':'Done Today'} · ${evShort()}</small>${left>0||cl?`<em class="bd" style="font-style:normal">${cl||left}</em>`:''}</button><button data-ev="goRiddle"><i class="ti">📜</i><span>RIDDLE SCROLL</span>${rdS().done||rdStreak()?`<small>${rdS().done?(rdS().ok?'✓ Solved Today':'Back Tomorrow'):''}${rdStreak()?(rdS().done?' · 🔥 ':' · 🔥 '.replace(/^\s*\S+\s*/,''))+rdStreak()+'-day streak':''}</small>`:''}${rdS().done?'':'<em class="bd" style="font-style:normal">1</em>'}</button></div>`}
function dsRender(){const dn=PRO.dl===today(),ds=PRO.dl===today()||PRO.dl===ydy()?PRO.ds:0;
 $('#dsBody').innerHTML=`<div class="card ev evx"><div class="evh"><span>☀️ DAILY STRIKE</span><b>${dn?'✓ DONE':'READY'}</b></div>
 <p>5 rounds, same numbers for everyone. ${ds?`🔥 ${ds}-day streak.`:'Build a 🔥 streak for bonus coins.'}</p>
 <button data-ev="daily">${dn?'📜 VIEW TODAY’S RESULT':'☀️ PLAY DAILY STRIKE'}</button>${dn?'':'<button data-ev="dsRace">👤 RACE A REAL PLAYER</button>'}
 <button data-ev="dsBoard">🏆 TODAY’S BOARD</button></div>`}
/* v103: RIDDLE SCROLLS. One logic puzzle a day in Arena Trials, same clues for every player; one number fits them all. 3 answers; a wrong one shows how many clues it satisfies. */
const RD_T=[{lo:10,hi:99,max:5,n:'Easy'},{lo:50,hi:299,max:5,n:'Medium'},{lo:100,hi:999,max:6,n:'Hard'}],RD_TD=[2,0,0,1,1,1,2],RD_TRY=3,
 rdDg=n=>[...''+n].map(Number),rdSum=n=>rdDg(n).reduce((a,b)=>a+b,0),rdPrd=n=>rdDg(n).reduce((a,b)=>a*b,1);
function rdClues(S,T,r){const c=[],add=(k,t,f)=>{if(f(S))c.push({k,t,f})},d=rdDg(S),sp=T.hi-T.lo,s=rdSum(S),W=['','one','two','three'];
 add('p','It is a prime number.',isPrime);add('p','It is not a prime number.',n=>!isPrime(n));
 add('s',`Its digits add up to ${s}.`,n=>rdSum(n)===s);add('s','Its digits add up to a prime number.',n=>isPrime(rdSum(n)));
 add('e','It is even.',n=>n%2===0);add('e','It is odd.',n=>n%2===1);
 [3,4,5,6,7,9,11].forEach(m=>{add('m',`It is a multiple of ${m}.`,n=>n%m===0);add('m',`It is not a multiple of ${m}.`,n=>n%m!==0)});
 [4,7,9].forEach(m=>{const q=S%m;if(q)add('r',`Divide it by ${m} and ${q} is left over.`,n=>n%m===q)});
 const tg=S-Math.ceil(sp*(.04+.3*r())),tl=S+Math.ceil(sp*(.04+.3*r()));add('g',`It is greater than ${tg}.`,n=>n>tg);add('l',`It is less than ${tl}.`,n=>n<tl);
 add('z','It is a perfect square.',n=>Number.isInteger(Math.sqrt(n)));add('z','It is a perfect cube.',n=>Math.round(Math.cbrt(n))**3===n);
 add('u',`It ends in ${d[d.length-1]}.`,n=>n%10===d[d.length-1]);add('f',`It starts with ${d[0]}.`,n=>+(''+n)[0]===d[0]);
 if(T.lo<100&&T.hi>=100)add('d',`It has ${W[d.length]} digits.`,n=>(''+n).length===d.length);
 if(d.length>1){const P=rdPrd(S);if(P>0)add('x',`Its digits multiply to ${P}.`,n=>rdPrd(n)===P);
  add('o','Its digits only rise, left to right.',n=>rdDg(n).every((v,i,a)=>!i||v>a[i-1]));add('o','Its first digit is bigger than its last.',n=>{const q=rdDg(n);return q[0]>q[q.length-1]});
  add('o','Its first digit is smaller than its last.',n=>{const q=rdDg(n);return q[0]<q[q.length-1]});add('w','It reads the same forwards and backwards.',n=>''+n===[...''+n].reverse().join(''))}
 return c}
function rdMake(ds){const T=RD_T[RD_TD[new Date(ds.split('-').join('/')).getDay()]],r=mul(seed('rs'+ds)),all=[];for(let n=T.lo;n<=T.hi;n++)all.push(n);
 for(let k=0;k<2000;k++){const S=T.lo+Math.floor(r()*(T.hi-T.lo+1));if(/^(\d)\1+$/.test(''+S))continue;let pool=rdClues(S,T,r),cand=all,out=[],cat={};
  while(cand.length>1&&out.length<T.max){const o=pool.filter(c=>(cat[c.k]||0)<(c.k==='m'?2:1)).map(c=>({c,n:cand.filter(c.f).length})).filter(o=>o.n<cand.length&&(out.length>=2||o.n>1));if(!o.length)break;
   o.sort((a,b)=>a.n-b.n);const t=o.slice(0,Math.max(2,Math.ceil(o.length/2))),p=t[Math.floor(r()*t.length)];out.push(p.c);cat[p.c.k]=(cat[p.c.k]||0)+1;cand=cand.filter(p.c.f);pool=pool.filter(c=>c!==p.c)}
  if(cand.length===1&&out.length>=3)return{S,T,cl:out}}
 return{S:53,T,cl:[{t:'It is a prime number.',f:isPrime},{t:'Its digits add up to 8.',f:n=>rdSum(n)===8},{t:'It is greater than 50.',f:n=>n>50},{t:'It ends in 3.',f:n=>n%10===3}]}}
let RDP=null;const rdGet=()=>(RDP&&RDP.d===today())?RDP:(RDP={d:today(),...rdMake(today())}),
 rdS=()=>{const R=PRO.rd||(PRO.rd={d:'',g:[],done:0,ok:0,ds:0,dl:'',n:''});if(R.d!==today()){R.d=today();R.g=[];R.done=0;R.ok=0;R.n=''}return R},
 rdStreak=()=>{const R=rdS();return R.dl===today()||R.dl===ydy()?R.ds:0};
function rdWin(){const R=rdS(),left=RD_TRY-R.g.length;R.done=R.ok=1;R.ds=R.dl===ydy()?R.ds+1:1;R.dl=today();
 const gs=GSTK[R.ds]||0,dg=cx(40+30*left+Math.min(30,R.ds*2)),xp=xpg(12+8*left);PRO.gold+=dg;PRO.xp+=xp;
 try{if(left===RD_TRY-1)gems(1,'🎯 First-try riddle');if(gs)gems(gs,'🔥 '+R.ds+'-day riddle streak')}catch(e){}
 R.n=`💰 +${dg} · +${xp} XP${gs?` · 💎 +${gs}`:''}`;try{qEv('riddle');sfx('fanfare');burst(['📜','✨','🏆','🪙'],30);evTile()}catch(e){}}
function rdLose(){const R=rdS();R.done=1;R.ok=0;const xp=xpg(4);PRO.xp+=xp;R.n=`+${xp} XP · A new riddle comes tomorrow.`;try{sfx('buzz');evTile()}catch(e){}}
function rdGuess(){const R=rdS(),P=rdGet(),i=$('#rdNum'),v=+i.value;if(R.done||!i.value)return;
 if(v<P.T.lo||v>P.T.hi){toast(`📜 Between ${P.T.lo} And ${P.T.hi}`);tone(150,.2,'square');return}
 if(R.g.some(x=>x.v===v)){toast('📜 Already Tried '+v);tone(150,.2,'square');return}
 R.g.push({v,h:P.cl.filter(c=>c.f(v)).length});i.value='';if(v===P.S)rdWin();else if(R.g.length>=RD_TRY)rdLose();else{sfx('buzz');vib(40)}LS.set('ms_pro',PRO);rdRender()}
function rdRender(){const R=rdS(),P=rdGet(),n=P.cl.length,st=rdStreak(),hearts='❤️'.repeat(Math.max(0,RD_TRY-R.g.length))+'🖤'.repeat(Math.min(RD_TRY,R.g.length));
 $('#rdMain').innerHTML=`<div class="card ev evx"><div class="evh"><span>📜 ${P.T.n.toUpperCase()}</span><b>${R.done?(R.ok?'✓ SOLVED':'SEALED'):hearts}</b></div>
 <p>One number from <b>${P.T.lo}</b> to <b>${P.T.hi}</b> fits every clue.</p><ol class="rdc">${P.cl.map(c=>`<li>${c.t}</li>`).join('')}</ol>
 ${R.g.length?`<div class="rdg">${R.g.map(x=>`<span class="${x.v===P.S?'ok':''}"><b>${x.v}</b> · ${x.v===P.S?'✓ All clues':x.h+'/'+n+' clues'}</span>`).join('')}</div>`:''}
 ${R.done?`<p style="margin-top:10px">${R.ok?'🏛️ <b>Riddle solved.</b>':'The number was <b>'+P.S+'</b>.'}<br><small>${R.n}</small></p>`:''}
 ${st?`<span class="evn">🔥 ${st}-day riddle streak</span>`:''}</div>`;$('#rdIn').style.display=R.done?'none':''}
keypad($('#rdkp'),$('#rdNum'),rdGuess,'rdGo');$('#rdGo').innerHTML='📜 Seal Answer';
addEventListener('keydown',e=>{if(!$('#s-riddle').classList.contains('on')||rdS().done)return;const i=$('#rdNum');if(/^\d$/.test(e.key)&&i.value.length<3)i.value+=e.key;else if(e.key==='Backspace')i.value=i.value.slice(0,-1);else if(e.key==='Enter')rdGuess()});
const evRew=(r,dy)=>r==null||r>100?(dy>=3?{c:cx(320),x:60}:{c:cx(200),x:40}):r===1?{c:cx(2500),x:300,inv:{tome:1,mag:1,'s:DIGIT':2}}:r<=3?{c:cx(1500),x:200,inv:{tome:1,'s:DIGIT':1}}:r<=10?{c:cx(800),x:140}:r<=25?{c:cx(500),x:90}:{c:cx(320),x:60};
function evHubRender(nc){const E=evS(),ev=EVC(),left=evLeft(),dd=evDay(),dn=PRO.dl===today(),ds=PRO.dl===today()||PRO.dl===ydy()?PRO.ds:0,tot=evTot(),
 pips=Array.from({length:evCap()},(_,i)=>`<i class="${i<dd.p?'u':''}"></i>`).join('');
 $('#wkBody').innerHTML=`<div id="evClaim"></div>
 <div class="card ev evx"><div class="evh"><span>${ev.e} THE COLOSSEUM · WEEK ${evWn(evNum())}</span><b>${evLeftTxt()}</b></div>
 <h3>${ev.n}</h3><p>${ev.d}</p>${(()=>{const dw=evDw();return `<div style="display:flex;gap:4px;margin:6px 0 4px">${EV_DIFF.map((x,i)=>{const k=evKey(new Date(evMon()+i*864e5)),b=(E.d[k]||{}).b,on=i===dw,fin=i===6;return `<div style="flex:1;text-align:center;padding:4px 0;border-radius:6px;border:1px solid ${on?'var(--gold)':'rgba(255,255,255,.18)'};background:${on?'rgba(255,200,58,.16)':'transparent'};opacity:${i<dw&&!b?.55:1};font-size:.62rem;line-height:1.25"><b>${fin?'👑':x[0][0]}</b><br>${b!=null&&i<=dw?b:'·'}</div>`}).join('')}</div>${dw===6?'<small class="evn" style="margin:0 0 6px">👑 <b>Finale:</b> hardest ranges, points ×2.</small>':''}`})()}${evBadgeList()?`<small class="evn" style="margin:0 0 6px">🏅 ${evBadgeList()}</small>`:''}
 <div class="evp"><span>RUNS TODAY</span><span class="evpips">${pips}</span><small>${left} left</small></div>
 <div class="evs"><div><small>TODAY’S BEST</small><b>${dd.b}</b><em id="evRd">rank …</em></div><div><small>WEEK TOTAL</small><b>${tot}</b><em id="evRw">rank …</em></div></div>
 ${E.last&&E.last.dy===evToday()?`<div class="rsHub"><div class="cap">📜 TODAY’S RESULT · RUN ${E.last.k}</div><div class="rn">${E.last.l.join('<br>')}</div><div class="sc"><b>${E.last.s}</b> / ${E.last.mx||500} · 💰 +${E.last.dg} · ✨ +${E.last.xp} XP</div><button data-ev="resView">📜 VIEW FULL RESULT</button></div>`:''}
 ${left?`<button data-ev="play">⚔️ PLAY</button><button data-ev="race">👤 RACE A REAL PLAYER</button>`:evCanBuy()?`<button data-ev="buy">BONUS RUN · ${EV_SYM} ${evCost()}</button>`:'<button disabled>⏳ NO RUNS LEFT · back tomorrow</button>'}
 <button data-ev="board">🏆 LEADERBOARDS</button>
 <small class="evn" data-ev="rules" style="cursor:pointer;text-decoration:underline;opacity:.85">ℹ️ Rules</small><small class="evn" id="evRules" hidden>1 free run a day, up to ${EV_BUY.length} more for 💎. Your best run each day counts, and the highest week total wins (max 4,000). Quitting mid-run ends it with your score so far. Weeks run Mon–Sun, East Africa Time. Rewards at week’s end.</small></small></div>`;
 (async()=>{const set=(id,x)=>{const el=document.getElementById(id);if(el)el.textContent=x};
  if(!nc){const o=EVOFF;await evClock();if(Math.abs(EVOFF-o)>6e4&&document.querySelector('#s-weekly.on'))return evHubRender(1)}
  try{await evSync();const[b,a]=await Promise.all([evTop(`events/${E.w}/day/${evToday()}`),evTop(`events/${E.w}/total`)]);set('evRd',evRtxt(b,dd.b));set('evRw',evRtxt(a,tot))}catch(e){set('evRd','offline');set('evRw','offline')}
  evClaimUI()})()}
async function evClaimUI(){const E=evS(),box=document.getElementById('evClaim');if(!box||!E.pend.length)return;const q=E.pend[0];let rank=null,off=false;
 try{const a=await evTop(`events/${q.w}/total`);rank=evRank(a)}catch(e){off=true}
 if(!document.getElementById('evClaim'))return;const R=evRew(rank,q.dy==null?3:q.dy),wn=evWid(q.w);
 document.getElementById('evClaim').innerHTML=`<div class="card ev evc"><div class="evh"><span>🏛️ LAST WEEK’S RESULT</span></div><h3>Week ${wn}: ${rank?'Rank #'+rank:'complete'}</h3><p>${rank===1?'👑 <b>You are the Week '+wn+' Champion!</b><br>':''}You scored <b>${q.t}</b> over the week.${off?'<br><small>Connect to the internet to see your final rank. Claiming now gives the participation reward.</small>':''}</p><button data-ev="claim">🎁 CLAIM · 💰 ${R.c}${R.inv?' + items':''}</button></div>`;
 box.dataset.rank=rank==null?'':rank}
/* v71: ghost rivals. Local only (never written to Firebase). Names reshuffle each day (Today / Daily boards) and each week (Week board). Fill the board to 10 with ghosts; each real player pushes one out. */
const GH_F=['KATO','NAMULI','MUBIRU','NAKATO','WASSWA','BABIRYE','SSALI','NANTONGO','KIZZA','NALWOGA','MUGISHA','ATIM','OKELLO','AKELLO','TUMWINE','KAMYA','NAMATOVU','LUBEGA','MUKASA','NABIRYE','OPIO','ACHEN','SSEMBA','KANSIIME','ODONGO','AMONGIN','MATOVU','NAKAYIMA','KIRYA','BIRUNGI','NAMBI','SSEKI','LIAM','EMMA','NOAH','OLIVIA','JAMES','SOPHIA','DANIEL','GRACE','MARCUS','ELLA','JACK','NINA','LEO','MAYA','OWEN','ZARA','ETHAN','HANNAH','CALEB','RUTH','SAM','LILY','ADAM','CHLOE','DAVID','IRIS','LUKE','AMY'],GH_E=['Swift','Bold','Quiet','Sly','Lucky','Iron','Kind','Wild','Calm','Brave','Fierce','Noble'];
function ghostMerge(a,key,ref,mx,n){const ng=n!=null?n:Math.max(0,10-a.length);if(!ng)return a;const r=mul(seed('ghost|'+key)),used=new Set(),g=[];
 for(let i=0;i<ng;i++){let nm,t=0;do{nm=(r()<.5?GH_E[Math.floor(r()*GH_E.length)]+' ':'')+GH_F[Math.floor(r()*GH_F.length)]}while(used.has(nm)&&t++<30);used.add(nm);const u=r(),k=i<2?.72+u*.18:.2+u*.5;g.push({n:nm.toUpperCase(),s:Math.round(Math.min(mx*.92,Math.max(15,mx*k))),g:1})}
 return a.concat(g).sort((x,y)=>y.s-x.s||(x.g?1:0)-(y.g?1:0))}
/* v73: race the ghosts. The 5 ghost racers of a board (same seed as the board) pay 💰 for each one you newly beat that day. */
function ghostRace(key,mx,sc){const f=ghostMerge([],key,0,mx,5).filter(v=>v.g),b=f.filter(v=>v.s<sc).length,G=PRO.gh||(PRO.gh={n:0,d:{}});if(Object.keys(G.d).length>40)G.d={};const nw=Math.max(0,b-(G.d[key]||0)),c=nw*cx(4);G.d[key]=Math.max(G.d[key]||0,b);G.n+=nw;if(c)PRO.gold+=c;return{b,nw,c}}
const lbRow=(v,rk)=>{const n=rk+1,t=n<4?' m'+n:'';return v.g?`<div class="lbr g${t}" style="--p:${v.p||0}%"><span class="lbk">${n}</span><span class="lbn"><i>👻</i>${v.n}</span><b class="lbs">${v.s}</b></div>`:`<div class="lbr${t}${v.me?' me':''}" style="--p:${v.p||0}%"><span class="lbk">${n}</span><span class="lbn">${evName(v.n)}${v.me?'<em>YOU</em>':''}</span><b class="lbs">${v.s}</b></div>`};
/* v172: LEADERBOARD ROWS. Cards with a medal/rank badge, a score bar relative to the leader, a gold glow on your row, dashed ghost rows (ghosts take no rank). CSS: .lb / .lbr. */
function boardRows(L){const mx=Math.max(1,...L.map(v=>v.s));return '<div class="lb">'+L.map((v,i)=>lbRow(Object.assign({},v,{p:Math.round(v.s/mx*100)}),i)).join('')+'</div>'}
const ghostNote=M=>{const mi0=M.findIndex(x=>x.me),gp0=mi0>0?M[mi0-1]:null,gl=gp0&&gp0.s>M[mi0].s?`<div class="lbg">⬆️ <b>${gp0.s-M[mi0].s}</b> points to pass ${gp0.g?'👻 '+gp0.n:evName(gp0.n)}</div>`:'';if(!M.some(v=>v.g))return gl;const mi=M.findIndex(x=>x.me),ah=mi>0?M.slice(0,mi).filter(v=>v.g).length:0;return gl+`<small>${ah?`👻 ${ah} ghost rival${ah>1?'s':''} ahead of you. Catch ${ah>1?'them':'it'}!<br>`:''}👻 = ghost rival · beat them for bonus coins</small>`};
/* v74: race a real player. Opponent = a recorded run (per-round tries in field r) from today's board; same seeded numbers, so the two runs are directly comparable. */
var RACE=null;
const gp=(g,k)=>g.rs.slice(0,k).reduce((a,t,i)=>a+(t>0?Math.round((D.dr[i][2]-t+1)/D.dr[i][2]*D.pr):0),0);
async function raceFind(kind){const E=evS(),ev=kind==='ev',a=await evTop(ev?`events/${E.w}/day/${evToday()}`:'daily/'+today()),need=ev?EVC().r.length:DR.length,ref=ev?evDay().b:0,
 c=a.filter(v=>!v.me&&v.r).map(v=>({n:evName(v.n),s:v.s,rs:String(v.r).split(',').map(Number)})).filter(v=>v.rs.length===need&&v.rs.every(Number.isFinite)).sort((x,y)=>x.s-y.s);
 if(!c.length)return null;if(ref>0)return c.find(v=>v.s>=ref)||c[c.length-1];return c[Math.floor(c.length/2)]}
async function raceStart(kind){if(kind==='ev'?evLeft()<=0:PRO.dl===today())return;toast('👤 Finding a Rival…');let o=null;try{o=await raceFind(kind)}catch(e){}
 if(!o){tone(150,.2,'square');return toast('👤 No recorded runs to race yet<br><small>Play normally; yours will be raceable for others.</small>')}
 RACE=o;kind==='ev'?evPlay():dailyOpen()}
function raceRes(){const g=D.gh,t=gp(g,99),w=D.score>t,c=w?cx(8):0;if(c)PRO.gold+=c;return`👤 ${w?'You beat':D.score===t?'You tied with':'You lost to'} <b>${g.n}</b> (${D.score} vs ${t})${c?` · 💰 +${c}`:''}`}
async function evBoard(tab){tab=tab||'d';let ov=document.getElementById('evOv');
 if(!ov){ov=document.createElement('div');ov.id='evOv';ov.style.cssText='position:fixed;inset:0;z-index:99;background:rgba(0,0,0,.78);display:flex;align-items:center;justify-content:center;padding:16px';ov.onclick=e=>{if(e.target===ov||e.target.id==='evX')ov.remove();const b=e.target.closest('[data-tab]');if(b)evBoard(b.dataset.tab)};document.body.appendChild(ov)}
 const ev=EVC(),E=evS(),tabs=[['d','TODAY'],['w','WEEK'],['y','DAILY STRIKE']].map(([k,l])=>`<button data-tab="${k}" class="${k===tab?'on':''}">${l}</button>`).join('');
 const paint=(h,ch,ft)=>{ov.innerHTML=`<div class="card lbCard"><div class="lbHd"><h2>🏆 ${tab==='y'?'DAILY STRIKE':ev.n}</h2><div class="lbSub">ONE CONTEST · ALL PLAYERS</div><div class="evtabs">${tabs}</div></div><div class="lbBody">${ch||''}${h}</div><div class="lbFt">${ft||''}<button id="evX">CLOSE</button></div></div>`};
 paint('Loading…');
 try{if(tab==='y'){if(PRO.dl===today()&&PRO.dres)await lbPut(PRO.dres.s,PRO.dres.r)}else await evSync();
  const a=await evTop(tab==='d'?`events/${E.w}/day/${evToday()}`:tab==='w'?`events/${E.w}/total`:'daily/'+today()),clean=evName,row=(v,i)=>`${['🥇','🥈','🥉'][i]||(i+1)+'.'} ${clean(v.n)} — <b>${v.s}</b>${v.me?' ← you':''}`;
  const dm=ev.r.length*(ev.pr||100)*evMul(),M=ghostMerge(a,tab==='y'?'y|'+today():tab==='w'?'w|'+E.w:'d|'+evToday(),tab==='y'?(PRO.dl===today()&&PRO.dres?PRO.dres.s:0):tab==='d'?evDay().b:evTot(),tab==='y'?500:tab==='d'?dm:dm*(evDw()+1)*.9);
  let h=M.length?boardRows(M.slice(0,20)):'No scores yet.';const mi=M.findIndex(x=>x.me);
  if(mi>=20)h+='<div class="lbd">⋯</div>'+lbRow(a.find(x=>x.me),mi);else if(mi<0)h+=`<br><small>${(tab==='y'?PRO.dl===today():(tab==='d'?evDay().b:evTot())>0)?(a.length>=100?'You are outside the top 100.':'Your score is syncing…'):(tab==='y'?'Finish today’s Daily Strike to join the board.':'Play a run to join the board.')}</small>`;
  {const me=M.find(x=>x.me),gn=ghostNote(M),mm=gn.match(/^<div class="lbg">.*?<\/div>/),ft=mm?gn.slice(mm[0].length):gn;let top='';if(me){const nx=mi>0?M[mi-1]:null,av=PRO.ps&&PSKI[PRO.ps]?`<img src="${PSKI[PRO.ps]}" alt="">`:(PRO.ps&&PSK[PRO.ps]?PSK[PRO.ps][0]:'🛡️');top=`<div class="lbMe"><div class="lbAv">${av}</div><div class="lbMt"><small>YOUR SCORE</small><b>${me.s}</b></div><div class="lbMp"><small>POSITION</small><b>#${mi+1}</b><em>of ${M.length}</em></div></div>`;if(nx&&nx.s>me.s)top+=`<div class="lbCh"><span>⬆️ <b>${nx.s-me.s}</b> points to pass ${nx.g?'👻 '+nx.n:evName(nx.n)}</span><i><u style="width:${Math.round(me.s/nx.s*100)}%"></u></i></div>`;else if(mi===0)top+='<div class="lbCh top">👑 YOU LEAD THIS BOARD</div>'}paint(h,top,ft)}}catch(e){paint('Board unavailable. Check your connection, and make sure the updated Firebase rules are published.')}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ev],#evAgain,#evBd,#evHub');if(!b)return;const k=b.dataset.ev||b.id;
 if(k==='play'){sfx('click');evPlay()}
 else if(k==='board'||k==='evBd'){sfx('click');evBoard('d')}
 else if(k==='daily'){sfx('click');dailyOpen()}
 else if(k==='race'){sfx('click');raceStart('ev')}
 else if(k==='dsRace'){sfx('click');raceStart('ds')}
 else if(k==='buy'){if(!evCanBuy())return;if(evBal()<evCost()){toast('💎 Not Enough Gems');tone(150,.2,'square');return}evSpend(evCost());evDay().x=(evDay().x||0)+1;LS.set('ms_pro',PRO);sfx('click');toast('💎 Bonus Run Unlocked');if(document.querySelector('#s-end').classList.contains('on')){stack=['s-home','s-events','s-weekly'];evPlay()}else{evHubRender();profUI()}}
 else if(k==='evAgain'){sfx('click');stack=['s-home','s-events','s-weekly'];evPlay()}
 else if(k==='evHub'){sfx('click');stack=['s-home','s-events','s-weekly'];show('s-weekly')}
  else if(k==='rules'){sfx('click');const r=document.getElementById('evRules');if(r)r.hidden=!r.hidden}
  else if(k==='goDaily'){sfx('click');go('s-dstrike')}
  else if(k==='goWeekly'){sfx('click');go('s-weekly')}
  else if(k==='resView'){sfx('click');evEnd()}
  else if(k==='goRiddle'){sfx('click');go('s-riddle')}
  else if(k==='dsBoard'){sfx('click');dayBoardShow()}
 else if(k==='claim'){const E=evS(),q=E.pend.shift(),box=document.getElementById('evClaim'),rk=box&&box.dataset.rank?+box.dataset.rank:null,R=evRew(rk,q&&q.dy!=null?q.dy:3);if(!q)return;if(rk&&(!E.best||rk<E.best))E.best=rk;let bt='';if(rk&&rk<=3){const n=evWid(q.w);E.badges=E.badges||[];if(!E.badges.some(b=>b.n===n))E.badges.push({n,t:rk===1?'champ':'podium'});bt=rk===1?`<br>👑 <b>Week ${n} Champion</b> badge earned!`:`<br>🥈 Week ${n} Podium badge earned`}toast(`🏛️ <b>${rk?'RANK #'+rk:'CHALLENGE REWARD'}</b>${bt}<br><small>${grant(R)} · ${R.x} XP</small>`);burst(['🏆','🪙','✨','🎁'],30);LS.set('ms_pro',PRO);evHubRender();profUI()}});
addEventListener('online',()=>{try{evClock().then(()=>evSync())}catch(e){}});
try{runRecover()}catch(e){}

// ---- v7: boss UI, weak point, armory, weekly mutators ----
const MUT=[['primes','🧮','PRIME WEEK','Every secret is a prime number.'],['rush','⏱️','BLITZ WEEK','Guess timer −40%, points +25%.'],['lean','⏳','LEAN WEEK','One fewer attempt per round, points +50%.'],['jack','🎰','JACKPOT WEEK','Special rounds twice as common.'],['armor','🛡️','IRON WEEK','Kiraxo has +30 HP in the Boss Duel.']],
CM=()=>MUT[Math.floor((Date.now()/864e5+3)/7)%MUT.length];
/* v139: NUMBER OMENS. Every world-map battle (except the Supreme General) carries one fixed clue about its secrets: ODD, EVEN, PRIME, a multiple of 3 or 5, a perfect square, or the top/lower half of the range. The clue shows as a chip on the map node, on the briefing and during the fight, and pickS() really picks secrets that obey it. A battle whose road is already PRIME shows PRIME. Retune: OM below and omOf() in the world-map block. */
const OM={odd:['🔸','ODD','an ODD number',n=>n%2===1],even:['🔹','EVEN','an EVEN number',n=>n%2===0],prime:['🧮','PRIME','a PRIME number',n=>isPrime(n)],three:['3️⃣','×3','a multiple of 3',n=>n%3===0],five:['5️⃣','×5','a multiple of 5',n=>n%5===0],square:['🔲','n²','a perfect SQUARE (1, 4, 9, 16…)',n=>Number.isInteger(Math.sqrt(n))],high:['⬆️','TOP','in the TOP half of the range',(n,a,b)=>n>(a+b)/2],low:['⬇️','LOW','in the LOWER half of the range',(n,a,b)=>n<=(a+b)/2]};
function pickS(){G.omOn=0;const pr=[];if(G.mut==='primes')for(let i=G.lo;i<=G.hi;i++)if(isPrime(i)&&!/^(\d)\1+$/.test(''+i))pr.push(i);if(pr.length)return pick(pr);
 const om=G.cf&&G.cf.om&&OM[G.cf.om];if(om){const c=[];for(let i=Math.max(1,G.lo);i<=G.hi;i++)if(om[3](i,G.lo,G.hi)&&!(G.hi-G.lo>=15&&/^(\d)\1+$/.test(''+i)))c.push(i);if(c.length>=2){G.omOn=1;return pick(c)}}
 return rndS(G.lo,G.hi)}
function flash(){const e=$('#fl');e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}
const bossFull=()=>G&&G.cf&&G.cf.bn?G.cf.bn:'IMPERATOR KIRAXO PRIME',bossShort=()=>{const x=G&&G.cf&&G.cf.bs?G.cf.bs:'KIRAXO';return x[0]+x.slice(1).toLowerCase()};
function bossIntro(nmv){shake(true);sfx('glitch');const re=i=>{const e=$(i);e.classList.remove('on');void e.offsetWidth;e.classList.add('on');return e};re('#bolt');const b=re('#bt');b.innerHTML=(nmv||'IMPERATOR KIRAXO PRIME').replace(' ','<br>');setTimeout(()=>b.classList.remove('on'),2100);
 vib([200,80,200,80,400]);tone(55,1.2,'sawtooth',.3);setTimeout(()=>tone(48,.8,'square',.2),400);burst(['⚡','🔥','💀'],30)}
function hitFx(v){try{KXB.chip(v)}catch(e){}ft('🛡️ −'+v);vib(30);tone(200,.12,'square',.12);const e=$('#shield');e.classList.remove('hit');void e.offsetWidth;e.classList.add('hit')}
function shatter(i){const el=$('#layers').children[i];if(!el)return;flash();ft('💥 SHIELD SHATTERED!');if(RM)return;const f=$('#fx').getBoundingClientRect(),r=el.getBoundingClientRect(),x=r.left-f.left+r.width/2,y=r.top-f.top+r.height/2;
 for(let k=0;k<18;k++){const e=document.createElement('i');e.className='sh';e.style.left=x+'px';e.style.top=y+'px';$('#fx').appendChild(e);
  e.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(${(Math.random()-.5)*320}px,${(Math.random()-.3)*320}px) rotate(${Math.random()*720}deg) scale(.2)`,opacity:0}],{duration:700+Math.random()*500,easing:'cubic-bezier(.1,.7,.3,1)'}).onfinish=()=>e.remove()}
 el.animate([{transform:'scale(1)'},{transform:'scale(1.5)'},{transform:'scale(.1) rotate(60deg)',opacity:0}],{duration:320})}
function weakPoint(who){const g=G;g.busy=true;render0();setTimeout(()=>{if(G!==g||g.done)return;const w=$('#wp'),z=$('#wpz'),m=$('#wpm'),zw=Math.max(10,24-4*g.broken)+(who===0&&g.mode==='AI'?GWP[gl('b')]:0),zl=10+Math.random()*(80-zw),sp=1+.35*g.broken,t0=performance.now();let fin=0,raf;
 z.style.left=zl+'%';z.style.width=zw+'%';w.classList.add('on');$('#wpt').textContent='TAP TO STRIKE THE WEAK POINT';
 const pos=()=>{const t=((performance.now()-t0)/1000*sp)%2;return(t<1?t:2-t)*100},tick=()=>{m.style.left=pos()+'%';raf=requestAnimationFrame(tick)};tick();
 const stop=()=>{if(fin)return;fin=1;cancelAnimationFrame(raf);removeEventListener('keydown',kd);const d=Math.abs(pos()-(zl+zw/2)),v=d<=zw*.15?40:d<=zw/2?20:0;g.dmg[who]+=v;
  $('#wpt').textContent=v>=40?'PERFECT! +40 DAMAGE':v?'HIT! +20 DAMAGE':'MISSED!';if(v){burst(['⚡','💥','✨'],16);vib([30,20,60]);tone(880,.15,'square',.12)}else tone(140,.2,'sawtooth');
  setTimeout(()=>{w.classList.remove('on');if(G!==g||g.done)return;g.busy=false;timerReset();render()},900)},
 kd=e=>{if(e.key===' '||e.key==='Enter')stop()};w.onpointerdown=stop;addEventListener('keydown',kd);setTimeout(stop,4000)},800)}
// armory
const SHOP=[['pack','🎒','ARMORY PACK','+1 charge of every power',80,'c'],['x:SCAN','👁️','SCAN CACHE','+2 SCAN charges',40,'c'],['s:DIRECTION','🧭','BATTLE SENSE SCROLL','One Battle Sense secret (1 per match)',30,'c'],['s:RANGE','📏','BATTLE RANGE SCROLL','One Battle Range secret (1 per match)',50,'c'],['s:PROPERTY','🗝️','SECRET TRAIT SCROLL','One Secret Trait secret (1 per match)',60,'c'],['s:DIGIT','🔢','LAST MARK SCROLL','One Last Mark secret (1 per match)',140,'c'],['x:FOCUS','🎯','FOCUS LENS','+2 FOCUS charges',40,'c'],['x:RISK','🎲','WAGER DICE','+2 RISK charges',40,'c'],['x:SHIELD','🛡️','AEGIS PLATE','+2 SHIELD charges',50,'c'],['x:STEAL','🪙','THIEF’S GLOVE','+2 STEAL charges',40,'c'],
['time','⏳','HOURGLASS','+10s per guess',50,'c'],['att','🍀','LUCKY CHARM','+1 attempt every round',120,'c'],['phx','🕊️','PHOENIX TOKEN','Forgives your first failed round',90,'c'],['bane','☄️','BOSS BANE','+40 damage head start in the Boss Phase',110,'c'],['head','🏁','HEAD START','Begin the match with +15 points',70,'c'],['tome','📜','SCHOLAR’S TOME','×1.5 XP this match',100,'c'],['mag','🧲','COIN MAGNET','×1.5 coins this match',100,'c'],
['ps:hoplite','🏺','HOPLITE','Player skin · bronze frame',150,''],['ps:gladiator','🗡️','GLADIATOR','Player skin · crimson frame',120,''],['ps:spartan','🔱','SPARTAN','Player skin · azure frame',200,''],['ps:praetorian','🦅','PRAETORIAN','Player skin · imperial gold',200,''],['ps:pharaoh','🐍','PHARAOH','Player skin · turquoise frame',250,''],['ps:obsidian','💜','OBSIDIAN GUARD','Player skin · violet frame',300,''],['ps:laurel','🌿','GOLDEN LAUREL','Player skin · radiant gold',350,''],['ps:titan','⚡','TITAN','Player skin · storm blue',400,''],['ps:imperator','👑','IMPERATOR’S CROWN','Player skin · pure gold',900,''],
['ks:robot','🤖','ROBO-KIRAXO','Kiraxo skin',200,''],['ks:skull','💀','DEATH KIRAXO','Kiraxo skin',250,''],['ks:dragon','🐲','DRAGON KIRAXO','Kiraxo skin',280,''],['ks:alien','👽','ALIEN KIRAXO','Kiraxo skin',280,''],['ks:buganda','img/ks_buganda.webp','KABAKA KIRAXO','Boss skin · Buganda · royal gold',600,''],['ks:gold','img/ks_gold.webp','SULTAN KIRAXO','Boss skin · Golden Sands · desert gold',650,''],['ks:ice','img/ks_ice.webp','VIKING KIRAXO','Boss skin · Frostlands · glacier blue',650,''],['ks:samurai','img/ks_samurai.webp','SHOGUN KIRAXO','Boss skin · Shogun’s Realm · crimson',750,''],['ks:cyber','img/ks_cyber.webp','CYBER-GOD KIRAXO','Boss skin · Neon Grid · neon cyan',800,''],['ks:astral','img/ks_astral.webp','VOID EATER KIRAXO','Boss skin · Astral Dominion · black hole',0,'',45],
['th:azure','🌊','AZURE ARENA','Blue theme',150,''],['th:emerald','🌿','EMERALD ARENA','Green theme',150,''],['th:tyrian','🟣','TYRIAN ARENA','Purple theme',150,''],['th:crimson','🩸','CRIMSON ARENA','Red theme',150,''],['th:sunset','🌅','SUNSET ARENA','Orange theme',180,''],['th:onyx','🌑','ONYX ARENA','Silver & black theme',0,'',8],['th:imperial','👑','IMPERIAL ARENA','Royal gold & violet theme',0,'',12],
['pm:ring','⌛','TIMEKEEPER’S RING','Upgradeable · +2s per level on every guess',300,''],['pm:vigil','🧿','AUGUR’S EYE','Upgradeable · +1 SCAN per level every match',280,''],['pm:eagle','🦅','LEGION EAGLE','Upgradeable · +1 FOCUS per level every match',280,''],['pm:bulwark','🧱','BULWARK','Upgradeable · +1 SHIELD per level every match',280,''],
['ps:diamond','💎','DIAMOND GUARD','Gem-only player skin · ice-blue diamond frame',0,'',30],['ks:crystal','🔮','CRYSTAL KIRAXO','Gem-only Kiraxo skin · amethyst crystal',0,'',40],['ps:comet','☄️','COMET RIDER','Astral skin · icy trail · Astral Dominion owners',0,'',30],['ps:nova','🌟','NOVA GUARD','Astral skin · golden star · Astral Dominion owners',0,'',35],['ps:nebula','🌌','NEBULA WARDEN','Astral skin · violet nebula · Astral Dominion owners',0,'',40],['ps:eclipse','🌑','ECLIPSE KNIGHT','Astral skin · golden corona · Astral Dominion owners',0,'',50],['ps:tide','🌊','TIDECALLER','Atlantis skin · rolling tide · Atlantis owners',0,'',30],['ps:kraken','🐙','KRAKEN GUARD','Atlantis skin · violet glow · Atlantis owners',0,'',35],['ps:pearl','🐚','PEARL KNIGHT','Atlantis skin · pearl shine · Atlantis owners',0,'',40],['ps:siren','🧜','SIREN WARDEN','Atlantis skin · teal song · Atlantis owners',0,'',50],['ks:atlantis','img/ks_atlantis.webp','THE KRAKEN','Boss skin · Atlantis · abyssal glow',0,'',45],['ps:safari','🧭','SAFARI EXPLORER','Jungle skin · compass gold · Jungle owners',0,'',24],['ps:monkey','🐒','MONKEY KING','Jungle skin · vine swing · Jungle owners',0,'',28],['ps:jaguar','🐆','JAGUAR HUNTER','Jungle skin · emerald eyes · Jungle owners',0,'',32],['ps:drummer','🥁','DRUM CHIEF','Jungle skin · thunder beat · Jungle owners',0,'',36],
["ps:glitch","👾","GLITCH RUNNER","Neon Grid skin · cyan static halo · Neon Grid owners",0,"",30],["ps:netrunner","🕶️","NETRUNNER","Neon Grid skin · magenta visor glow · Neon Grid owners",0,"",35],["ps:android","🤖","ANDROID SENTINEL","Neon Grid skin · mint circuit frame · Neon Grid owners",0,"",40],["ps:overclock","🔋","OVERCLOCK","Neon Grid skin · lime power surge · Neon Grid owners",0,"",50],["ks:virus","🦠","VIRUS KIRAXO","Neon Grid boss skin · toxic green glitch · Neon Grid owners",0,"",40],["ks:mainframe","💠","MAINFRAME KIRAXO","Neon Grid boss skin · cold cyan core · Neon Grid owners",0,"",50],["ps:ronin","🥷","RONIN","Shogun’s Realm skin · steel moon frame · Shogun’s Realm owners",0,"",30],["ps:sakura","🌸","SAKURA BLADE","Shogun’s Realm skin · falling blossoms · Shogun’s Realm owners",0,"",35],["ps:kitsune","🦊","KITSUNE","Shogun’s Realm skin · ember fox fire · Shogun’s Realm owners",0,"",40],["ps:castle","🏯","CASTLE GUARD","Shogun’s Realm skin · crimson hanko seal · Shogun’s Realm owners",0,"",50],["ks:oni","👹","ONI KIRAXO","Shogun’s Realm boss skin · red demon mask · Shogun’s Realm owners",0,"",40],["ks:tengu","👺","TENGU KIRAXO","Shogun’s Realm boss skin · storm mountain spirit · Shogun’s Realm owners",0,"",50],["ps:frostbite","🥶","FROSTBITE","Frostlands skin · glacier-blue frame · Frostlands owners",0,"",30],["ps:wolf","🐺","FROST WOLF","Frostlands skin · silver pack howl · Frostlands owners",0,"",35],["ps:snowfall","❄️","SNOWFALL","Frostlands skin · drifting white flakes · Frostlands owners",0,"",40],["ps:runic","🪨","RUNE KEEPER","Frostlands skin · glowing norse rune · Frostlands owners",0,"",50],["ks:yeti","🦍","YETI KIRAXO","Frostlands boss skin · icy mountain beast · Frostlands owners",0,"",40],["ks:frostgiant","🧊","FROST GIANT KIRAXO","Frostlands boss skin · frozen titan · Frostlands owners",0,"",50],["ps:drummer","🥁","ROYAL DRUMMER","Buganda skin · ngoma gold beat · Buganda owners",0,"",30],["ps:lionguard","🦁","LION GUARD","Buganda skin · royal mane glow · Buganda owners",0,"",35],["ps:barkcloth","🌿","BARKCLOTH WARRIOR","Buganda skin · forest green frame · Buganda owners",0,"",40],["ps:canoe","🛶","NILE PADDLER","Buganda skin · river-blue ripples · Buganda owners",0,"",50],["ks:elephant","🐘","ELEPHANT KIRAXO","Buganda boss skin · savannah giant · Buganda owners",0,"",40],["ks:drumlord","🥁","DRUM LORD KIRAXO","Buganda boss skin · thunder of the ngoma · Buganda owners",0,"",50],["ps:camel","🐪","CARAVAN RIDER","Golden Sands skin · dune-gold frame · Golden Sands owners",0,"",30],["ps:oasis","🌴","OASIS WARDEN","Golden Sands skin · palm-green shimmer · Golden Sands owners",0,"",35],["ps:mirage","🏜️","MIRAGE KNIGHT","Golden Sands skin · heat-haze glow · Golden Sands owners",0,"",40],["ps:scorpion","🦂","SCORPION GUARD","Golden Sands skin · amber sting · Golden Sands owners",0,"",50],["ks:djinn","🧞","DJINN KIRAXO","Golden Sands boss skin · violet lamp spirit · Golden Sands owners",0,"",40],["ks:scorpion","🦂","SCORPION KIRAXO","Golden Sands boss skin · desert stinger · Golden Sands owners",0,"",50]];
const SKW={"ps:glitch":"cyber","ps:netrunner":"cyber","ps:android":"cyber","ps:overclock":"cyber","ks:virus":"cyber","ks:mainframe":"cyber","ps:ronin":"samurai","ps:sakura":"samurai","ps:kitsune":"samurai","ps:castle":"samurai","ks:oni":"samurai","ks:tengu":"samurai","ps:frostbite":"ice","ps:wolf":"ice","ps:snowfall":"ice","ps:runic":"ice","ks:yeti":"ice","ks:frostgiant":"ice","ps:drummer":"buganda","ps:lionguard":"buganda","ps:barkcloth":"buganda","ps:canoe":"buganda","ks:elephant":"buganda","ks:drumlord":"buganda","ps:camel":"gold","ps:oasis":"gold","ps:mirage":"gold","ps:scorpion":"gold","ks:djinn":"gold","ks:scorpion":"gold","ps:comet":"astral","ps:nova":"astral","ps:nebula":"astral","ps:eclipse":"astral","ps:tide":"atlantis","ps:kraken":"atlantis","ps:pearl":"atlantis","ps:siren":"atlantis","ps:safari":"jungle","ps:monkey":"jungle","ps:jaguar":"jungle","ps:drummer":"jungle"};
/* v136: SKIN PRICES. A world skin now costs a fraction of its world (it used to cost as much as, or more than, the world itself). Gem skins scale with the world's gem price; coin skins are about 40% cheaper. Already-owned skins are untouched. */
(function(){const OLDG={cyber:35,samurai:55,ice:25,buganda:35,gold:45,astral:75,atlantis:75,jungle:70},wg=w=>OLDG[w]||(WORLDS[w]&&WORLDS[w].gem)||40,fr={30:.15,35:.18,40:.22,50:.28};
 SHOP.forEach(it=>{const k=it[0],g=it[6];
  if(g&&SKW[k]){it[6]=Math.max(4,Math.round(wg(SKW[k])*(fr[g]||.22)));return}
  if(k==='ps:diamond'){it[6]=20;return}if(k==='ks:crystal'){it[6]=25;return}
  if(!g&&it[4]>0&&(k.slice(0,3)==='ps:'||k.slice(0,3)==='ks:'))it[4]=Math.max(5,Math.round(it[4]*.6/5)*5)})})();
const SEC={c:'🎒 CONSUMABLES · used next VS match',ps:'⚔️ PLAYER SKINS',ks:'😈 KIRAXO SKINS',th:'🏛️ ARENAS',pm:'⭐ BATTLE UPGRADES · equip one'};
function applyTheme(){const a=$('#app');a.className=a.className.replace(/\bth-\S+/g,'').trim();if(PRO.th)a.classList.add('th-'+PRO.th)}
function shopOn(fn){$('#shopList').addEventListener('click',fn);$('#shopPopB').addEventListener('click',fn)}
function shopOld(S){return SHOP.map(([k,e,n,d,c,t,gp])=>{const cons=t==='c',own=cons?PRO.inv[k]||0:PRO.own[k],on=!cons&&PRO[k.slice(0,2)]===k.slice(3),sec=gp&&!SKW[k]?'gm':cons?'c':k.slice(0,2),h='';if(sec!==S)return '';
 const col=cons?'':SKC(k),fx={ps:' · big glowing emblem on your HUD, arena aura &amp; victory bursts',ks:' · big emblem on Kiraxo + entrance splash',th:' · recolours the whole game'}[k.slice(0,2)]||'';
 return h+`<div class="card" style="margin:0;display:flex;align-items:center;gap:10px"><span ${col?`data-pv="${k}" title="Tap to preview" style="font-size:2.9rem;line-height:1;cursor:pointer;filter:drop-shadow(0 0 10px ${col}) drop-shadow(0 0 20px ${col})"`:'style="font-size:1.8rem"'}>${(e2=>/^(img\/|data:)/.test(e2)?`<img class="skTh" src="${e2}" alt="">`:e2)(k.slice(0,3)==="ps:"&&PSKI[k.slice(3)]||e)}</span><div style="flex:1"><b>${n}</b><br><small>${d}${fx}${col?' · <u>Tap the icon to preview</u>':''}${cons?` · owned ${own}`:''}</small></div><button data-sk="${k}" style="min-width:84px;padding:8px">${cons||!own?(gp?'💎 '+gp:'💰 '+PR(c)):on?'✓ ON':'EQUIP'}</button></div>`}).join('')}
shopOn(e=>{const b=e.target.closest('[data-sk]');if(!b)return;const k=b.dataset.sk,it=SHOP.find(x=>x[0]===k),cons=it[5]==='c',had=PRO.own[k];
 {const w=SKW[k];if(!had&&w&&!PRO.own['wd:'+w]){tone(150,.2,'square');toast((WORLDS[w]?WORLDS[w].e+' '+WORLDS[w].n:w)+' Owners Only');return}}
 if(cons||!had){if(it[6]){if((PRO.gems||0)<it[6]){tone(150,.2,'square');toast('Not Enough Gems 💎');return}PRO.gems-=it[6]}else{if(PRO.gold<PR(it[4])){tone(150,.2,'square');toast('Not Enough Gold');return}PRO.gold-=PR(it[4])}if(cons)PRO.inv[k]=(PRO.inv[k]||0)+1;else PRO.own[k]=1;tone(660,.1,'triangle');qEv('buy')}
 if(!cons){const f=k.slice(0,2),v=k.slice(3);PRO[f]=had&&PRO[f]===v?'':v;if(PRO[f]===v){if(f==='ps'&&PSK[v])skSplash(PSKI[k.slice(3)]||PSK[v][0],PSK[v][1],PSK[v][2],'EQUIPPED');if(f==='ks'&&KS[v])skSplash(KSE(v),KSC[v],it[2],'EQUIPPED')}}
 LS.set('ms_pro',PRO);applyTheme();shopUI();profUI()});
/* v56: Gem Vault */
const GMI=[['fz','🧊','STREAK FREEZE','Saves your Daily Strike streak if you miss a day. Hold up to 3.',3],['phx','🕊️','PHOENIX TOKEN','Forgives your first failed round in your next match.',2,{inv:{phx:1}}],['pack','🎒','2× ARMORY PACK','+1 charge of every power, two matches.',3,{inv:{pack:2}}],['bane','☄️','2× BOSS BANE','+40 damage head start in the Boss Phase, two matches.',3,{inv:{bane:2}}],['boost','📚','DOUBLE BOOST','×1.5 XP and ×1.5 coins in your next match.',4,{inv:{tome:1,mag:1}}],['chestS','📚','SCHOLAR’S CHEST','×1.5 XP and ×1.5 coins, two matches.',7,{inv:{tome:2,mag:2}}],['chestW','👑','WARLORD’S CHEST','2 Armory Packs · 2 Boss Banes · Lucky Charm · Hourglass.',9,{inv:{pack:2,bane:2,att:1,time:1}}]];
function gmH(card,bt){return `<div class="card" style="margin:0"><b>💎 ${PRO.gems||0} gems</b><br><small>Gems buy <b>Worlds</b> and the two big chests. Earn them with a 🎯 first-try hit on the secret number (1 gem, any mode except Easy), Daily Strike streaks (3, 7, 14, 30 days), ranking up, mini game mastery, three-starring a Conquest region, beating bosses, achievements, quest sweeps and your first Colosseum run each day.<br>You can also spend ${RVC} 💎 to <b>Continue</b> a mini game after you run out of lives, or ${CQ_COST} 💎 for one extra Conquest battle after your ${CQ_FREE} free ones each day.</small></div>`+card('💎','BUY A GEM','Price rises 15% per gem this week · bought '+gxS().n+' · resets Monday',`<button data-gc="1" ${bt}>💰 ${gemCost()}</button>`)+GMI.map((it,i)=>card(it[1],it[2],it[3]+(it[0]==='fz'?` · owned ${PRO.fz||0}/3`:''),`<button data-gm="${i}" ${bt}>💎 ${it[4]}</button>`)).join('')+shopOld('gm')}
shopOn(e=>{if(e.target.closest('[data-gc]')){if(buyGemCoins()){shopUI();profUI()}return}const b=e.target.closest('[data-gm]');if(!b)return;const it=GMI[+b.dataset.gm];if(it[0]==='fz'&&(PRO.fz||0)>=3)return toast('🧊 You can hold 3 freezes');if((PRO.gems||0)<it[4]){tone(150,.2,'square');return toast('Not Enough Gems 💎')}
 PRO.gems-=it[4];if(it[0]==='fz')PRO.fz=(PRO.fz||0)+1;else grant(it[5]);qEv('buy');tone(660,.1,'triangle');toast(`${it[1]} <b>${it[2]}</b><br><small>Added. 💎 ${PRO.gems} left</small>`);LS.set('ms_pro',PRO);shopUI();profUI()});
$('#shopBtn').onclick=()=>{sfx('click');SHCAT='';shopUI();go('s-shop')};applyTheme();
function useInv(){if(G.cf)G.mut=G.cf.mut;else{G.mut=CM()[0];setTimeout(()=>toast(`${CM()[1]} <b>${CM()[2]}</b><br><small>${CM()[3]}</small>`),600)}if(G.mode!=='AI')return;const u=[];
 if(PRO.inv.pack>0){PRO.inv.pack--;Object.keys(G.pow[0]).forEach(k=>G.pow[0][k]++);u.push('🎒')}
 if(PRO.inv.time>0){PRO.inv.time--;G.bonusT=(G.bonusT||0)+10;u.push('⏳')}
 if(PRO.inv.att>0){PRO.inv.att--;G.bonusA=1;u.push('🍀')}
 ['SCAN','FOCUS','RISK','SHIELD','STEAL'].forEach(n=>{const k='x:'+n;if(PRO.inv[k]>0){PRO.inv[k]--;G.pow[0][n]+=2;u.push('+'+n)}});
 [['phx','🕊️'],['bane','☄️'],['tome','📜'],['mag','🧲']].forEach(([k,e])=>{if(PRO.inv[k]>0){PRO.inv[k]--;G[k]=1;u.push(e)}});
 if(PRO.inv.head>0){PRO.inv.head--;G.score[0]+=15;u.push('🏁')}
 if(PRO.pm==='ring')G.bonusT=(G.bonusT||0)+2*pml('ring');
 if(PRO.pm==='vigil'){G.pow[0].SCAN+=pml('vigil');u.push('🧿')}if(PRO.pm==='eagle'){G.pow[0].FOCUS+=pml('eagle');u.push('🦅')}if(PRO.pm==='bulwark'){G.pow[0].SHIELD+=pml('bulwark');u.push('🧱')}
 const gh=gl('h'),gs=gl('s'),gb=gl('b');
 if(gh){G.pow[0].SCAN+=GSC[gh];G.pow[0].FOCUS+=GFO[gh];u.push('🪖')}
 if(gs){G.pow[0].SHIELD+=GSH[gs];u.push('🛡️')}
 if(gb)u.push('🗡️');
 if(PRO.rel.spy){G.spyLeft=3;u.push('🔭')}if(PRO.rel.wind){G.wind=1;u.push('💨')}if(PRO.rel.std)u.push('🚩');
 
 if(u.length){LS.set('ms_pro',PRO);setTimeout(()=>toast(u.join(' ')+' Gear & items active!'),G.gen?6500:3600)}}
// ---- v8: audio routing (iOS volume), gate transition ----
function route(){if(R)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();MG=AC.createGain();SG=AC.createGain();MG.connect(AC.destination);SG.connect(AC.destination);
 Object.values(M).forEach(m=>AC.createMediaElementSource(m).connect(MG));Object.values(A).forEach(a=>AC.createMediaElementSource(a).connect(SG));R=1;applyVol()}catch(e){}}
addEventListener('pointerdown',()=>{route();if(AC&&AC.state==='suspended')AC.resume()});
let gating=0;function gate(next){if(gating)return;{const w=(document.documentElement.className.match(/wd-(\w+)/)||[])[1];if(!RM&&w==='atlantis'){atlGate(next);return}if(!RM&&w&&WG[w]){WG[w](next);return}}gating=1;const g=$('#gate'),d=[...g.children],mv=(a,b,t,e)=>d.forEach((x,i)=>x.animate([{transform:`translateX(${a(i)})`},{transform:`translateX(${b(i)})`}],{duration:t,easing:e,fill:'forwards'})),out=i=>i?'100%':'-100%';
 if(RM){go(next);gating=0;return}g.classList.add('on');sfx('whoosh');mv(out,()=>'0',200,'ease-in');
 setTimeout(()=>{go(next);tone(70,.5,'sawtooth',.2);shake();vib([30,20,60]);mv(()=>'0',out,450,'cubic-bezier(.6,0,.2,1)');setTimeout(()=>{g.classList.remove('on');gating=0},480)},240)}

// ---- v87: ATLANTIS SEA GATES. Two coral-trimmed bulkhead doors slide shut, the trident seal blazes, then the doors part on a surge of light, water and bubbles. ----
function atlGate(next){gating=1;const g=document.getElementById('atlGate'),dl=g.querySelector('.agl'),dr=g.querySelector('.agr'),seal=g.querySelector('.ag-seal'),ray=g.querySelector('.ag-rays'),wash=g.querySelector('.ag-wash'),bub=g.querySelector('.ag-bub');
 g.getAnimations({subtree:true}).forEach(a=>a.cancel());bub.innerHTML='';g.classList.add('on');
 const an=(el,kf,o)=>el.animate(kf,Object.assign({fill:'forwards'},o)),T='translate(-50%,-50%)';
 const bubbles=(n,y0,spread,dur)=>{for(let i=0;i<n;i++){const b=document.createElement('i'),z=6+Math.random()*18;b.style.cssText=`left:${50+(Math.random()-.5)*spread}%;top:${y0+Math.random()*12}%;width:${z}px;height:${z}px`;bub.appendChild(b);const rise=160+Math.random()*420,dx=(Math.random()-.5)*60;an(b,[{transform:'translate(0,0) scale(.5)',opacity:0},{opacity:.95,offset:.15},{transform:`translate(${dx}px,${-rise}px) scale(1)`,opacity:0}],{duration:dur*(.7+Math.random()*.7),delay:Math.random()*dur*.45,easing:'ease-out'})}};
 sfx('whoosh');
 an(wash,[{transform:'translateY(70%)',opacity:0},{opacity:1,offset:.3},{transform:'translateY(-10%)',opacity:.9}],{duration:520,easing:'ease-in'});
 an(dl,[{transform:'translateX(-101%)'},{transform:'translateX(0)'}],{duration:480,easing:'cubic-bezier(.55,0,.25,1)'});
 an(dr,[{transform:'translateX(101%)'},{transform:'translateX(0)'}],{duration:480,easing:'cubic-bezier(.55,0,.25,1)'});
 an(seal,[{opacity:0,transform:T+' scale(.3) rotate(-120deg)'},{opacity:1,transform:T+' scale(1) rotate(0deg)'}],{duration:560,delay:330,easing:'cubic-bezier(.2,1.5,.4,1)'});
 bubbles(14,70,90,1200);
 setTimeout(()=>{go(next);tone(58,.7,'sine',.28);shake();vib([30,20,60]);tone(440,.25,'sine',.06)},560);
 setTimeout(()=>{sfx('powerup');tone(660,.5,'triangle',.08);
  an(wash,[{transform:'translateY(-10%)',opacity:.9},{transform:'translateY(-80%)',opacity:0}],{duration:1100,easing:'ease-out'});
  an(seal,[{opacity:1,transform:T+' scale(1) rotate(0deg)'},{opacity:1,transform:T+' scale(1.25) rotate(60deg)',offset:.35},{opacity:0,transform:T+' scale(2.6) rotate(200deg)'}],{duration:760,easing:'ease-in'});
  an(ray,[{opacity:0,transform:'translateX(-50%) scaleX(.15)'},{opacity:1,offset:.4,transform:'translateX(-50%) scaleX(1)'},{opacity:0,transform:'translateX(-50%) scaleX(2.1)'}],{duration:1150,delay:120,easing:'ease-out'});
  an(dl,[{transform:'translateX(0)'},{transform:'translateX(-101%)'}],{duration:980,delay:200,easing:'cubic-bezier(.75,0,.2,1)'});
  an(dr,[{transform:'translateX(0)'},{transform:'translateX(101%)'}],{duration:980,delay:200,easing:'cubic-bezier(.75,0,.2,1)'});
  bubbles(30,60,60,1500)},1130);
 setTimeout(()=>{g.classList.remove('on');g.getAnimations({subtree:true}).forEach(a=>a.cancel());bub.innerHTML='';gating=0},2500)}
// ---- v88: one opening per world. Roman keeps the wooden doors, Atlantis keeps the sea gates, every other world gets its own. ----
const WG={};
function wRun(th,next,o){gating=1;const g=document.getElementById('wGate');g.getAnimations({subtree:true}).forEach(a=>a.cancel());g.className='on wg-'+th;g.innerHTML=o.html;
 const q=x=>g.querySelector(x),qa=x=>[...g.querySelectorAll(x)],an=(el,kf,op)=>el.animate(kf,Object.assign({fill:'forwards'},op));
 o.cover(q,qa,an,g);
 setTimeout(()=>{go(next);o.mid&&o.mid(q,qa,an,g)},o.t1);
 setTimeout(()=>o.open(q,qa,an,g),o.t2);
 setTimeout(()=>{g.getAnimations({subtree:true}).forEach(a=>a.cancel());g.className='';g.innerHTML='';gating=0},o.t3)}
const wR=(a,b)=>a+Math.random()*(b-a);
// CYBER: hazard-striped steel shutters slam shut, ACCESS GRANTED flickers, a laser flash tears them apart
WG.cyber=next=>wRun('cyber',next,{html:'<i class="c-t"></i><i class="c-b"></i><div class="c-ln"></div><div class="c-tx">ACCESS GRANTED</div>',t1:480,t2:1150,t3:2000,
 cover:(q,qa,an)=>{sfx('whoosh');an(q('.c-t'),[{transform:'translateY(-101%)'},{transform:'translateY(0)'}],{duration:380,easing:'steps(7,end)'});an(q('.c-b'),[{transform:'translateY(101%)'},{transform:'translateY(0)'}],{duration:380,easing:'steps(7,end)'});
  an(q('.c-ln'),[{opacity:0,transform:'scaleX(0)'},{opacity:1,transform:'scaleX(1)'}],{duration:300,delay:330,easing:'ease-out'});
  an(q('.c-tx'),[{opacity:0},{opacity:1},{opacity:.15},{opacity:1},{opacity:.35},{opacity:1}],{duration:620,delay:380})},
 mid:()=>{sfx('glitch');shake();vib([20,30,20]);tone(140,.3,'square',.12)},
 open:(q,qa,an)=>{tone(880,.12,'square',.07);an(q('.c-tx'),[{opacity:1},{opacity:0}],{duration:160});
  an(q('.c-ln'),[{opacity:1,transform:'scaleX(1) scaleY(1)'},{opacity:1,transform:'scaleX(1) scaleY(70)',offset:.35},{opacity:0,transform:'scaleX(1) scaleY(70)'}],{duration:620});
  an(q('.c-t'),[{transform:'translateY(0)'},{transform:'translateY(-101%)'}],{duration:640,delay:120,easing:'steps(8,end)'});an(q('.c-b'),[{transform:'translateY(0)'},{transform:'translateY(101%)'}],{duration:640,delay:120,easing:'steps(8,end)'})}});
// SAMURAI: four shoji paper screens slide across, a crimson sun is stamped, then they part in a storm of blossom petals
WG.samurai=next=>wRun('samurai',next,{html:'<i class="s-p"></i><i class="s-p"></i><i class="s-p"></i><i class="s-p"></i><div class="s-sun"></div>',t1:620,t2:1250,t3:2500,
 cover:(q,qa,an)=>{sfx('whoosh');qa('.s-p').forEach((p,i)=>{const L=i<2,x=L?'-101%':'101%';an(p,[{transform:`translateX(${x})`},{transform:'translateX(0)'}],{duration:440,delay:(i%2)*110,easing:'cubic-bezier(.4,0,.2,1)'})});
  an(q('.s-sun'),[{opacity:0,transform:'translate(-50%,-50%) scale(.2)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)'}],{duration:420,delay:380,easing:'cubic-bezier(.2,1.4,.4,1)'})},
 mid:()=>{sfx('click');tone(160,.35,'triangle',.18);shake();vib([20,20,40])},
 open:(q,qa,an,g)=>{sfx('powerup');an(q('.s-sun'),[{opacity:1,transform:'translate(-50%,-50%) scale(1)'},{opacity:0,transform:'translate(-50%,-50%) scale(2.6)'}],{duration:520,easing:'ease-in'});
  qa('.s-p').forEach((p,i)=>{const L=i<2;an(p,[{transform:'translateX(0)'},{transform:`translateX(${L?'-101%':'101%'})`}],{duration:900,delay:120+(i%2?0:90),easing:'cubic-bezier(.7,0,.2,1)'})});
  for(let i=0;i<26;i++){const e=document.createElement('i'),z=wR(8,16);e.className='s-pet';e.style.cssText=`left:${wR(-5,105)}%;top:${wR(-12,30)}%;width:${z}px;height:${z*.65}px`;g.appendChild(e);
   an(e,[{transform:'translate(0,0) rotate(0deg)',opacity:0},{opacity:.95,offset:.15},{transform:`translate(${wR(-140,60)}px,${wR(500,900)}px) rotate(${wR(240,720)}deg)`,opacity:0}],{duration:wR(1300,2000),delay:wR(0,450),easing:'ease-in'})}}});
// ICE: frost floods outward from the centre, a crack races down the middle, then the sheet shatters and falls away
WG.ice=next=>wRun('ice',next,{html:'<div class="i-w"><i class="i-l"></i><i class="i-r"></i><svg class="i-cr" viewBox="0 0 100 100" preserveAspectRatio="none"><path pathLength="1" d="M52 0 L47 12 L55 25 L46 38 L54 52 L47 66 L55 80 L48 92 L52 100"/></svg></div><div class="i-fl"></div>',t1:920,t2:1250,t3:2400,
 cover:(q,qa,an)=>{sfx('whoosh');tone(1400,.2,'sine',.05);an(q('.i-w'),[{clipPath:'circle(0% at 50% 50%)'},{clipPath:'circle(76% at 50% 50%)'}],{duration:540,easing:'cubic-bezier(.3,.6,.3,1)'});
  an(q('.i-cr path'),[{strokeDashoffset:1},{strokeDashoffset:0}],{duration:380,delay:520,easing:'cubic-bezier(.5,0,.8,.4)'});setTimeout(()=>tone(2200,.07,'square',.06),620)},
 mid:(q,qa,an)=>{tone(90,.4,'sine',.28);shake();vib([30,20,50]);an(q('.i-fl'),[{opacity:0},{opacity:.65},{opacity:0}],{duration:420})},
 open:(q,qa,an,g)=>{sfx('powerup');tone(1800,.1,'triangle',.06);an(q('.i-cr'),[{opacity:1},{opacity:0}],{duration:200});
  an(q('.i-l'),[{transform:'translate(0,0) rotate(0deg)',opacity:1},{transform:'translate(-38%,95%) rotate(-16deg)',opacity:0}],{duration:1000,easing:'cubic-bezier(.5,0,.9,.5)'});
  an(q('.i-r'),[{transform:'translate(0,0) rotate(0deg)',opacity:1},{transform:'translate(38%,95%) rotate(16deg)',opacity:0}],{duration:1000,delay:60,easing:'cubic-bezier(.5,0,.9,.5)'});
  for(let i=0;i<18;i++){const e=document.createElement('i'),z=wR(14,40);e.className='i-sh';e.style.cssText=`left:${wR(44,56)}%;top:${wR(6,94)}%;width:${z}px;height:${z}px`;g.appendChild(e);
   an(e,[{transform:'translate(0,0) rotate(0deg)',opacity:1},{transform:`translate(${wR(-200,200)}px,${wR(300,700)}px) rotate(${wR(-400,400)}deg)`,opacity:0}],{duration:wR(800,1300),easing:'cubic-bezier(.4,0,.9,.6)'})}}});
// BUGANDA: drums beat, two woven reed gates swing shut on bark-cloth stripes under a golden sun, then swing open in dust
WG.buganda=next=>wRun('buganda',next,{html:'<i class="b-g b-gl"></i><i class="b-g b-gr"></i><div class="b-sun"></div><div class="b-lt"></div>',t1:620,t2:1350,t3:2500,
 cover:(q,qa,an)=>{[0,170,340].forEach(t=>setTimeout(()=>tone(88,.16,'sine',.3),t));
  an(q('.b-gl'),[{transform:'rotateY(88deg)'},{transform:'rotateY(0deg)'}],{duration:560,easing:'cubic-bezier(.3,0,.2,1)'});an(q('.b-gr'),[{transform:'rotateY(-88deg)'},{transform:'rotateY(0deg)'}],{duration:560,easing:'cubic-bezier(.3,0,.2,1)'});
  an(q('.b-sun'),[{opacity:0,transform:'translate(-50%,-50%) scale(.3) rotate(-90deg)'},{opacity:1,transform:'translate(-50%,-50%) scale(1) rotate(0deg)'}],{duration:520,delay:420,easing:'cubic-bezier(.2,1.4,.4,1)'})},
 mid:()=>{tone(60,.6,'sine',.35);shake();vib([40,30,60])},
 open:(q,qa,an,g)=>{sfx('fanfare');an(q('.b-sun'),[{opacity:1,transform:'translate(-50%,-50%) scale(1) rotate(0deg)'},{opacity:0,transform:'translate(-50%,-50%) scale(2.4) rotate(120deg)'}],{duration:700,easing:'ease-in'});
  an(q('.b-lt'),[{opacity:0},{opacity:1,offset:.4},{opacity:0}],{duration:1100,delay:150});
  an(q('.b-gl'),[{transform:'rotateY(0deg)'},{transform:'rotateY(88deg)'}],{duration:950,delay:220,easing:'cubic-bezier(.7,0,.2,1)'});an(q('.b-gr'),[{transform:'rotateY(0deg)'},{transform:'rotateY(-88deg)'}],{duration:950,delay:220,easing:'cubic-bezier(.7,0,.2,1)'});
  for(let i=0;i<20;i++){const e=document.createElement('i'),z=wR(30,80);e.className='b-du';e.style.cssText=`left:${wR(10,90)}%;bottom:${wR(-6,10)}%;width:${z}px;height:${z}px`;g.appendChild(e);
   an(e,[{transform:'translate(0,0) scale(.4)',opacity:0},{opacity:.7,offset:.25},{transform:`translate(${wR(-60,60)}px,${-wR(120,420)}px) scale(1.6)`,opacity:0}],{duration:wR(900,1500),delay:wR(0,300),easing:'ease-out'})}}});
// GOLD: a colossal vault door rushes in, the wheel spins and the bolts retract, then the door rolls away in a shower of coins
const gvSvg=()=>{let r='<svg viewBox="0 0 200 200" width="100%" height="100%"><defs><radialGradient id="ggd" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#e9b436"/><stop offset="1" stop-color="#7a4e0a"/></radialGradient></defs><circle cx="100" cy="100" r="100" fill="url(#ggd)"/>';
 for(let i=0;i<36;i++){const a=i*Math.PI/18;r+=`<line x1="${100+42*Math.cos(a)}" y1="${100+42*Math.sin(a)}" x2="${100+100*Math.cos(a)}" y2="${100+100*Math.sin(a)}" stroke="#5a3a05" stroke-opacity=".28" stroke-width=".5"/>`}
 [78,56,40].forEach((x,i)=>r+=`<circle cx="100" cy="100" r="${x}" fill="none" stroke="${i==2?'#fff2b0':'#5a3a05'}" stroke-opacity=".7" stroke-width="${i==2?1.2:.8}"/>`);
 for(let i=0;i<12;i++){const a=i*Math.PI/6;r+=`<circle class="bo" cx="${100+28*Math.cos(a)}" cy="${100+28*Math.sin(a)}" r="2.6" fill="#6b4408" stroke="#fff2b0" stroke-width=".7"/>`}
 r+='<g class="wh">';for(let i=0;i<6;i++){const a=i*Math.PI/3;r+=`<line x1="100" y1="100" x2="${100+21*Math.cos(a)}" y2="${100+21*Math.sin(a)}" stroke="#5a3a05" stroke-width="3.2" stroke-linecap="round"/><circle cx="${100+21*Math.cos(a)}" cy="${100+21*Math.sin(a)}" r="3" fill="#e9b436" stroke="#5a3a05" stroke-width="1"/>`}
 return r+'<circle cx="100" cy="100" r="9" fill="#e9b436" stroke="#5a3a05" stroke-width="1.5"/></g></svg>'};
WG.gold=next=>wRun('gold',next,{html:'<div class="g-disc">'+gvSvg()+'</div><div class="g-fl"></div>',t1:480,t2:1450,t3:2650,
 cover:(q,qa,an)=>{sfx('whoosh');an(q('.g-disc'),[{opacity:0,transform:'scale(.12)'},{opacity:1,transform:'scale(1)'}],{duration:460,easing:'cubic-bezier(.2,.7,.2,1)'});
  an(q('.wh'),[{transform:'rotate(0deg)'},{transform:'rotate(-420deg)'}],{duration:800,delay:480,easing:'cubic-bezier(.4,0,.2,1)'});
  qa('.bo').forEach((b,i)=>an(b,[{transform:'scale(1)'},{transform:'scale(.25)'}],{duration:260,delay:620+i*35,easing:'ease-in'}));[560,700,840,980].forEach(t=>setTimeout(()=>tone(420+t/4,.07,'square',.06),t))},
 mid:(q,qa,an)=>{tone(55,.5,'sine',.35);shake();vib([30,20,60]);an(q('.g-fl'),[{opacity:0},{opacity:.35},{opacity:0}],{duration:360})},
 open:(q,qa,an,g)=>{sfx('powerup');an(q('.g-fl'),[{opacity:0},{opacity:.8,offset:.3},{opacity:0}],{duration:700});
  an(q('.g-disc'),[{transform:'translateX(0) rotate(0deg)'},{transform:'translateX(-72%) rotate(-540deg)'}],{duration:1000,easing:'cubic-bezier(.65,0,.3,1)'});
  for(let i=0;i<28;i++){const e=document.createElement('i'),z=wR(14,26);e.className='g-cn';e.style.cssText=`left:${wR(30,70)}%;top:${wR(55,80)}%;width:${z}px;height:${z}px`;g.appendChild(e);const dx=wR(-170,170),up=wR(160,430);
   an(e,[{transform:'translate(0,0)',opacity:0},{transform:`translate(${dx*.6}px,${-up}px)`,opacity:1,offset:.4},{transform:`translate(${dx}px,${wR(250,500)}px)`,opacity:0}],{duration:wR(1000,1500),delay:wR(0,320),easing:'ease-in-out'});setTimeout(()=>tone(1500+wR(0,900),.06,'triangle',.05),wR(100,900))}}});
// ASTRAL: a nebula iris blooms from the centre with spinning galaxy arms, then the screen warps open in a star-streak jump
WG.astral=next=>wRun('astral',next,{html:'<div class="a-n"><i class="a-sw"></i><i class="a-st"></i><i class="a-co"></i></div><div class="a-fl"></div>',t1:640,t2:1050,t3:2100,
 cover:(q,qa,an)=>{sfx('whoosh');an(q('.a-n'),[{clipPath:'circle(0% at 50% 50%)'},{clipPath:'circle(76% at 50% 50%)'}],{duration:580,easing:'cubic-bezier(.4,0,.2,1)'});
  an(q('.a-sw'),[{transform:'rotate(0deg)'},{transform:'rotate(260deg)'}],{duration:2000,easing:'linear'});an(q('.a-st'),[{transform:'scale(.3)',opacity:.4},{transform:'scale(1.3)',opacity:1}],{duration:700,easing:'ease-out'});
  an(q('.a-co'),[{transform:'translate(-50%,-50%) scale(.2)',opacity:.4},{transform:'translate(-50%,-50%) scale(1)',opacity:1}],{duration:620,delay:100})},
 mid:()=>{tone(196,.7,'sine',.18);tone(392,.5,'triangle',.07);vib([20,20,30])},
 open:(q,qa,an)=>{sfx('powerup');tone(784,.5,'triangle',.07);an(q('.a-fl'),[{opacity:0},{opacity:.85,offset:.25},{opacity:0}],{duration:800});
  an(q('.a-st'),[{transform:'scale(1.3)',opacity:1},{transform:'scale(5)',opacity:0}],{duration:900,easing:'ease-in'});
  an(q('.a-n'),[{transform:'scale(1)',opacity:1},{transform:'scale(3.2)',opacity:0}],{duration:950,delay:80,easing:'cubic-bezier(.6,0,.9,.4)'})}});

$('#kp').insertBefore($('#pows [data-p=RISK]'),$('#strike'));
$('#secX').onclick=()=>$('#secPop').classList.remove('on');$('#restart').onclick=()=>{if(G&&G.cf&&G.cf.gr){toast('🛡️ No Restarts Against Rebels');return}const wg=G&&G.wager&&!G.done?G.wager:0,fresh=!!G&&!G.guesses&&G.round===1&&!G.powUsed;if(confirm(wg&&!fresh?`Restart this match?\n\nYour 🎲 wager of ${wg} 💰 will be forfeited.`:'Restart this match?')){if(wg){if(fresh)PRO.gold+=G.wager+(G.wfee||0);else setTimeout(()=>toast('🎲 Wager of '+wg+' 💰 forfeited'),300);G.wager=0;LS.set('ms_pro',PRO)}launch()}};
// ---- render ----
function skinHud(){const p=PRO.ps&&PSK[PRO.ps],h=$('#h0');h.style.borderColor=p?p[1]:'';h.style.boxShadow=p?`0 0 12px ${p[1]}88`:'';
 const g=$('#s-game');g.classList.toggle('skin',!!p);if(p)g.style.setProperty('--sk',p[1]);
 let e=$('#skE');if(!e){e=document.createElement('i');e.id='skE';e.className='skE';h.appendChild(e)}{const pi=p&&PSKI[PRO.ps];e.classList.toggle('im',!!pi);if(pi)e.innerHTML=`<img src="${pi}" alt="">`;else e.textContent=p?p[0]:''}e.style.display=p?'':'none';if(p)e.style.setProperty('--sk',p[1]);
 const kc=eKS()&&KSC[eKS()],h1=$('#h1');let e1=$('#skE1');if(!e1){e1=document.createElement('i');e1.id='skE1';e1.className='skE';h1.appendChild(e1)}const on=!!kc&&G&&G.mode==='AI';const ki=on&&KSI[eKS()];e1.classList.toggle('im',!!ki);if(ki)e1.innerHTML=`<img src="${KSI[eKS()]}" alt=""><u>${mood()}</u>`;else e1.textContent=on?mood():'';e1.style.display=on?'':'none';if(kc)e1.style.setProperty('--sk',kc)}
/* ---- v97: per-world boss victory burst ---- */
const WINB={roman:[['\u{1F3DB}\uFE0F','\u2694\uFE0F','\u{1F985}','\u{1FA99}'],'VICTORIA!','#ffb347'],buganda:[['\u{1F941}','\u{1F41A}','\u{1F451}','\u2728'],'THE KINGDOM IS VICTORIOUS','#f2b705'],cyber:[['\u{1F4BE}','\u26A1','\u{1F513}','\u2728'],'SYSTEM BREACHED','#00e5ff'],samurai:[['\u{1F338}','\u26E9\uFE0F','\u{1F5E1}\uFE0F','\u{1F3EE}'],'HONOUR EARNED','#ff4a68'],ice:[['\u2744\uFE0F','\u{1F9CA}','\u2694\uFE0F','\u2728'],'VALHALLA AWAITS','#8fe0ff'],gold:[['\u{1FA99}','\u{1F451}','\u{1F4B0}','\u2728'],'GOLDEN TRIUMPH','#ffd45a'],astral:[['\u{1F31F}','\u2604\uFE0F','\u{1FA90}','\u2728'],'THE STARS ALIGN','#c9a8ff'],atlantis:[['\u{1FAE7}','\u{1F531}','\u{1F41A}','\u{1F30A}'],'THE KRAKEN SINKS','#53d0ff'],elementa:[['⚛️','🧪','💎','✨'],'THE REACTION IS COMPLETE','#f78fff'],jungle:[['🌴','🎲','🍃','🐒'],'THE JAGUAR KING FALLS','#8be04a']};
const STG={roman:[[392,523,659,784],'triangle'],buganda:[[330,392,494,659],'sine'],cyber:[[440,660,880,1320],'square'],samurai:[[294,370,440,587],'triangle'],ice:[[523,659,784,1047],'sine'],gold:[[523,659,784,1047,1319],'triangle'],astral:[[392,587,784,988,1175],'sine'],atlantis:[[262,330,392,523],'sine'],elementa:[[330,415,523,659,831],'sine'],jungle:[[220,262,330,392,440],'triangle']};
function bossCelebrate(){const k=wdKey(),[em,tt,col]=WINB[k];setTimeout(()=>{try{burst(em,56);sfx('powerup');shake(true);{const[ns,ty]=STG[k];ns.forEach((f,i)=>setTimeout(()=>tone(f,.3,ty,ty==='square'?.1:.18),300+i*130))}toast(`\u{1F3C6} <b>${tt}</b><br><small>The boss has fallen!</small>`);
 if(!RM){const f=document.createElement('div');f.style.cssText=`position:fixed;inset:0;z-index:75;pointer-events:none;background:radial-gradient(circle at 50% 45%,${col}cc,${col}00 65%)`;document.body.appendChild(f);f.animate([{opacity:0},{opacity:1,offset:.25},{opacity:0}],{duration:900,easing:'ease-out'}).onfinish=()=>f.remove();
  const r=document.createElement('div');r.style.cssText=`position:fixed;left:50%;top:45%;width:40px;height:40px;margin:-20px;border-radius:50%;border:4px solid ${col};box-shadow:0 0 24px ${col};z-index:76;pointer-events:none`;document.body.appendChild(r);r.animate([{transform:'scale(.3)',opacity:1},{transform:'scale(16)',opacity:0}],{duration:1100,easing:'cubic-bezier(.2,.7,.3,1)'}).onfinish=()=>r.remove()}}catch(e){}},350)}
/* ---- v95: colourblind symbols + weather particles ---- */
const CBS={blazing:'\u25B2\u25B2',hot:'\u25B2',warm:'\u25CF',cold:'\u25BC',freezing:'\u25BC\u25BC'},CBB={blazing:'double',hot:'solid',warm:'dotted',cold:'dashed',freezing:'groove'};
function cbHist(){if(!G||!S.cb)return;const ch=$$('#hist span');G.hist.forEach((h,i)=>{const e=ch[i];if(e&&h.t){e.textContent=h.d+h.g+CBS[h.t];e.style.borderStyle=CBB[h.t];e.style.borderWidth='3px'}});$$('#spec .pin').forEach((e,i)=>{const h=G.hist[i];if(h&&h.t){e.textContent=CBS[h.t][0];e.style.color=TC[h.t]}})}
const WXC={roman:{n:36,c:'255,150,60',k:'dot',vy:-.5,vx:.15,r:[1,2.6]},buganda:{n:30,c:'255,205,80',k:'dot',vy:-.25,vx:.2,r:[1,2.2],tw:1},cyber:{n:55,c:'0,229,255',k:'rain',vy:6,vx:0,r:[8,16]},samurai:{n:26,c:'255,183,197',k:'petal',vy:.9,vx:.7,r:[3,5]},ice:{n:60,c:'255,255,255',k:'dot',vy:1,vx:.3,r:[1,2.8]},gold:{n:30,c:'255,214,90',k:'dot',vy:.4,vx:0,r:[1,2.4],tw:1},astral:{n:36,c:'210,190,255',k:'star',vy:-.3,vx:0,r:[2,5],tw:1},atlantis:{n:28,c:'170,225,255',k:'bub',vy:-.8,vx:0,r:[2,6]},elementa:{n:34,c:'250,170,255',k:'star',vy:-.35,vx:0,r:[1.5,4],tw:1},jungle:{n:16,c:'210,255,130',k:'star',vy:-.25,vx:0,r:[1.5,3.5],tw:1}};
(function(){const sg=$('#s-game');if(!sg)return;const cv=document.createElement('canvas');cv.id='wx';cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';sg.appendChild(cv);const x=cv.getContext('2d');let P=[],key='',W=0,H=0;
 const mk=(c,init)=>({x:Math.random()*W,y:init?Math.random()*H:(c.vy<0?H+10:-10),r:c.r[0]+Math.random()*(c.r[1]-c.r[0]),s:.6+Math.random()*.8,p:Math.random()*6.28});
 function loop(){requestAnimationFrame(loop);const cur=['s-game','s-home','s-map'].map(id=>document.getElementById(id)).find(e=>e&&e.classList.contains('on'));if(RM||S.wx===false||document.hidden||!cur){if(P.length){x.clearRect(0,0,W,H);P=[]}return}if(cv.parentNode!==cur)cur.appendChild(cv);
  const k=wdKey(),c=WXC[k];if(cv.width!==cur.clientWidth||cv.height!==cur.clientHeight){cv.width=W=cur.clientWidth;cv.height=H=cur.clientHeight}
  if(key!==k||!P.length){key=k;P=Array.from({length:c.n},()=>mk(c,1))}
  x.clearRect(0,0,W,H);const t=performance.now()/1000;
  P.forEach(q=>{q.y+=c.vy*q.s;q.x+=c.vx*q.s+Math.sin(t*1.3+q.p)*(c.k==='petal'?.8:.25);if(q.y>H+16||q.y<-16||q.x>W+12||q.x<-12){Object.assign(q,mk(c,0));if(c.k==='petal'||c.k==='rain')q.x=Math.random()*W}
   const a=(c.tw?.35+.45*Math.abs(Math.sin(t*2+q.p)):.7)*.8;x.fillStyle=x.strokeStyle=`rgba(${c.c},${a})`;x.lineWidth=1.2;
   if(c.k==='rain'){x.beginPath();x.moveTo(q.x,q.y);x.lineTo(q.x,q.y-q.r);x.stroke()}
   else if(c.k==='bub'){x.beginPath();x.arc(q.x,q.y,q.r,0,6.28);x.stroke()}
   else if(c.k==='petal'){x.save();x.translate(q.x,q.y);x.rotate(t+q.p);x.beginPath();x.ellipse(0,0,q.r,q.r*.55,0,0,6.28);x.fill();x.restore()}
   else if(c.k==='star'){x.save();x.translate(q.x,q.y);x.beginPath();for(let j=0;j<4;j++){x.rotate(1.5708);x.moveTo(0,0);x.lineTo(q.r,0)}x.stroke();x.restore()}
   else{x.beginPath();x.arc(q.x,q.y,q.r,0,6.28);x.fill()}})}
 requestAnimationFrame(loop);
 setTimeout(()=>{const ap=()=>document.documentElement.classList.toggle('cb',!!S.cb);ap();
  $('#tCb').onclick=()=>{S.cb=!S.cb;save();setUI();ap();if(G)render()};$('#tWx').onclick=()=>{S.wx=S.wx===false;save();setUI()}},0)})();
/* ---- v93: projectile feedback + boss tricks ---- */
const SHOT={roman:['\u27B6','#e6b86a'],buganda:['\u27B6','#f2b705'],cyber:['\u25B0','#00e5ff'],samurai:['\u2734','#f3dfb0'],ice:['\u2744','#cfefff'],gold:['\u{1FA99}','#ffd45a'],astral:['\u2726','#d9c2ff'],atlantis:['\u{1FAE7}','#9fe3ff'],elementa:['\u269B','#f99fff'],jungle:['🍃','#9af27a']};
function shotFx(g,tier,exact){if(RM||!G)return;const sp=$('#spec'),sb=$('#strike');if(!sp||!sb)return;const a=sb.getBoundingClientRect(),b=sp.getBoundingClientRect(),s=Math.max(1,G.hi-G.lo),
 x=b.left+b.width*Math.min(1,Math.max(0,(g-G.lo)/s)),y=b.top+b.height/2,sx=a.left+a.width/2,sy=a.top,[ch,col]=SHOT[wdKey()],c=tier?TC[tier]:'#fff',
 e=document.createElement('div');e.textContent=ch;e.style.cssText=`position:fixed;left:0;top:0;z-index:70;pointer-events:none;font-size:26px;line-height:1;color:${col};text-shadow:0 0 8px ${col}`;document.body.appendChild(e);
 const ang=Math.atan2(y-sy,x-sx)*180/Math.PI+(ch==='\u27B6'?-35:0),spin=['\u2734','\u2744','\u2726'].includes(ch),mx=(sx+x)/2,my=Math.min(sy,y)-70;
 e.animate([{transform:`translate(${sx-13}px,${sy-13}px) rotate(${spin?0:ang}deg) scale(.7)`},{transform:`translate(${mx-13}px,${my-13}px) rotate(${spin?360:ang}deg) scale(1.15)`,offset:.5},{transform:`translate(${x-13}px,${y-13}px) rotate(${spin?720:ang}deg) scale(.9)`}],{duration:420,easing:'cubic-bezier(.3,.1,.7,1)'}).onfinish=()=>{e.remove();
  const r=document.createElement('div');r.style.cssText=`position:fixed;left:${x-6}px;top:${y-6}px;width:12px;height:12px;border-radius:50%;border:3px solid ${c};box-shadow:0 0 12px ${c};z-index:70;pointer-events:none`;document.body.appendChild(r);
  r.animate([{transform:'scale(.4)',opacity:1},{transform:`scale(${exact?5:3})`,opacity:0}],{duration:450,easing:'ease-out'}).onfinish=()=>r.remove()}}
const TIERS=['freezing','cold','warm','hot','blazing'];
function bossGlitch(tier,exact){if(exact||!G||!G.boss||G.mode!=='AI'||G.cur!==0||wdKey()!=='cyber'||G.guesses%3)return tier;const i=TIERS.indexOf(tier);if(i<0)return tier;const n=Math.min(4,Math.max(0,i+(Math.random()<.5?-1:1)));setTimeout(()=>toast('\u26A1 <b>GLITCH</b><br><small>That hint may be corrupted!</small>'),150);G._gl=1;return TIERS[n]}
var _eb=enterBoss;enterBoss=function(t){_eb(t);const k=wdKey();if(G&&G.mode==='AI'&&(k==='cyber'||k==='atlantis'))setTimeout(()=>toast(k==='cyber'?'\u26A1 <b>FIREWALL GLITCH</b><br><small>Every 3rd boss hint may lie.</small>':'\u{1F991} <b>KRAKEN INK</b><br><small>Only your last 2 hints stay clear.</small>'),900)};
/* ---- v92: hearts. One row per player, themed shape + colours per world ---- */
const HSH={
 roman:'<path d="M12 21.5C5 16.6 2 13 2 8.9 2 6.2 4 4.2 6.6 4.2c1.9 0 3.6 1 5.4 3 1.8-2 3.5-3 5.4-3C20 4.2 22 6.2 22 8.9c0 4.1-3 7.7-10 12.6z"/><path class="hl" d="M6.2 7.2c.7-.8 1.7-.9 2.4-.4-.9-.1-1.8.4-2.4.4z"/>',
 buganda:'<path fill-rule="evenodd" d="M12 2.5c-4.6 0-7.5 4-7.5 9.5s2.9 9.5 7.5 9.5 7.5-4 7.5-9.5S16.6 2.5 12 2.5zM11.2 6c.6-.5 1.4-.5 1.6 0 .4 3.2.4 8.8 0 12-.2.5-1 .5-1.6 0-.4-3.2-.4-8.8 0-12z"/>',
 cyber:'<path d="M3 1.5h6v3h-6zM15 1.5h6v3h-6zM0 4.5h24v3h-24zM0 7.5h24v3h-24zM0 10.5h24v3h-24zM3 13.5h18v3h-18zM6 16.5h12v3h-12zM9 19.5h6v3h-6z"/>',
 samurai:'<g><path d="M12 12C8.6 9.6 8.4 4.6 10.6 2.8 11.3 3.5 11.7 3.8 12 3.4 12.3 3.8 12.7 3.5 13.4 2.8 15.6 4.6 15.4 9.6 12 12z"/><path d="M12 12C8.6 9.6 8.4 4.6 10.6 2.8 11.3 3.5 11.7 3.8 12 3.4 12.3 3.8 12.7 3.5 13.4 2.8 15.6 4.6 15.4 9.6 12 12z" transform="rotate(72 12 12)"/><path d="M12 12C8.6 9.6 8.4 4.6 10.6 2.8 11.3 3.5 11.7 3.8 12 3.4 12.3 3.8 12.7 3.5 13.4 2.8 15.6 4.6 15.4 9.6 12 12z" transform="rotate(144 12 12)"/><path d="M12 12C8.6 9.6 8.4 4.6 10.6 2.8 11.3 3.5 11.7 3.8 12 3.4 12.3 3.8 12.7 3.5 13.4 2.8 15.6 4.6 15.4 9.6 12 12z" transform="rotate(216 12 12)"/><path d="M12 12C8.6 9.6 8.4 4.6 10.6 2.8 11.3 3.5 11.7 3.8 12 3.4 12.3 3.8 12.7 3.5 13.4 2.8 15.6 4.6 15.4 9.6 12 12z" transform="rotate(288 12 12)"/></g><circle class="hl" cx="12" cy="12" r="1.5"/>',
 ice:'<path d="M12 21.5 2.5 10.5 5.5 4.5h4.2L12 7.5l2.3-3h4.2l3 6z"/><path class="fc" d="M2.5 10.5h19M9.7 4.5 12 10.5l2.3-6M12 10.5v11"/>',
 gold:'<path d="M3 18.5 2 7l5.5 4.5L12 4l4.5 7.5L22 7l-1 11.5z"/><circle class="hl" cx="12" cy="14.5" r="1.7"/>',
 astral:'<path d="M12 1.5c.8 5.6 3.2 8.4 10.5 10.5-7.3 2.1-9.7 4.9-10.5 10.5C11.2 16.9 8.8 14.1 1.5 12 8.8 9.9 11.2 7.1 12 1.5z"/>',
 atlantis:'<path d="M12 2.2S4.5 10 4.5 15a7.5 7.5 0 0 0 15 0C19.5 10 12 2.2 12 2.2z"/><circle class="hl" cx="9" cy="14.5" r="1.7"/>',
 elementa:'<path d="M12 1.8 20.6 7v10L12 22.2 3.4 17V7z"/><path class="fc" d="M3.4 7 12 12l8.6-5M12 12v10.2"/>',
 jungle:'<path d="M12 21c0-6 1-11 8-16-1 7-3 11-8 16z"/><path class="fc" d="M12 21C9 15 6 12 3 11c3 1 7 3 9 10z"/>'};
function wdKey(){return(document.documentElement.className.match(/wd-(cyber|samurai|ice|buganda|gold|astral|atlantis|elementa|jungle)/)||[])[1]||'roman'}
function hrtRow(n,u,p,risk){const s=HSH[wdKey()];return Array.from({length:n},(_,i)=>`<svg class="hrt p${p}${i<u?' u':risk&&i<u+2?' pend':''}" viewBox="0 0 24 24" aria-hidden="true" style="--i:${i}">${s}</svg>`).join('')}
/* each player keeps their own record: the one on turn is live, the other shows how their last turn ended */
function hpRender(){if(!G)return;if(G.hpB!==!!G.boss){G.hpB=!!G.boss;G.hp=[null,null]}G.hp=G.hp||[null,null];G.hp[G.cur]={m:G.maxAtt,u:G.att,r:G.rf&&G.rf.risk?1:0};
 [0,1].forEach(p=>{const e=$('#hp'+p);if(!e)return;const s=G.hp[p]||{m:G.maxAtt,u:0,r:0},on=p===G.cur;e.className='hp p'+p+(on?' on':' off');e.innerHTML=hrtRow(s.m,s.u,p,on&&s.r);e.setAttribute('aria-label',nm(p)+': '+(s.m-s.u)+' attempts left')})}
function render(msg){if(!G)return;const b=G.boss;
 $('#n0').textContent=nm(0)+(G.combo[0]>1?' 🔥'+G.combo[0]:'');$('#n1h').textContent=nm(1)+(G.mode==='AI'?(eKS()&&KSC[eKS()]?'':' '+mood()):G.combo[1]>1?' 🔥'+G.combo[1]:'');$('#s0').textContent=G.score[0];skinHud();try{KXB.sync()}catch(e){}$('#s1').textContent=G.score[1];
 $('#h0').classList.toggle('act',G.cur===0&&G.mode==='PVP');$('#h1').classList.toggle('act',G.cur===1&&G.mode==='PVP');
 $('#lvl').textContent=b?'BOSS PHASE':`ROUND ${G.round}`;
 $('#tgt').textContent=b?`${G.layers}/${G.total} SHIELDS`:(G.M.t<9999?`TARGET ${G.M.t}`:G.M.label);
 $('#shield').style.display=b?'block':'none';if(b)$('#shield i').style.width=Math.max(0,G.armor)+'%';
 $('#layers').style.display=b?'flex':'none';if(b)$('#layers').innerHTML=Array.from({length:G.total},(_,i)=>`<div class="ly ${i<G.broken?'brk '+(G.own[i]===0?'me':'foe'):i===G.broken?'cur':''}" style="--cr:${i<G.broken?1:i===G.broken?(1-Math.max(0,G.armor)/100).toFixed(2):0}"></div>`).join('');
 const lv=Math.min(4,Math.floor(Math.max(0,G.score[0])/(G.M.t<9999?G.M.t:200)*4));
 $('#banner').textContent=(b?'👹 ':G.special?(EM[G.special]||'')+' ':'')+(b?bossFull():(G.special?(G.special==='KIRAXO_RAGE'&&G.mode==='PVP'?'OVERDRIVE':SPECIAL[G.special][0]):(G.mode==='PVP'?nm(G.cur):LEVELS[lv])));
 $('#range').textContent=RNG(G.kLo,G.kHi);
 hpRender();
 $('#hist').innerHTML=G.hist.map(h=>`<span style="border-color:${h.t?TC[h.t]:'#d9c6a3'};color:${h.t?TC[h.t]:'#d9c6a3'}">${h.d}${h.g}${h.t?TE[h.t]:'❔'}</span>`).join('');
 cbHist();
 G.hist.forEach((h,i)=>{if(h.gl){const e=$$('#hist span')[i];if(e)e.textContent+='\u26A1'}});
 if(b&&G.mode==='AI'&&wdKey()==='atlantis')$$('#hist span').forEach((e,i,a)=>{if(i<a.length-2){e.style.color=e.style.borderColor='#5b7894';e.textContent=e.textContent.replace(/[^\d\u2191\u2193\u2713]+$/u,'')+'\u{1F991}'}});
 const sp=Math.max(1,G.hi-G.lo),pc=x=>Math.min(100,Math.max(0,(x-G.lo)/sp*100));
 $('#spec').innerHTML=`<div class="win" style="left:${pc(G.kLo)}%;width:${Math.max(2,pc(G.kHi)-pc(G.kLo))}%"></div>`+G.hist.map(h=>`<i class="pin" style="left:${pc(h.g)}%;background:${h.t?TC[h.t]:'#fff'}"></i>`).join('');
 if(msg!==undefined)$('#msg').textContent=msg;
 $('#info').innerHTML=G.rf.info.map(x=>`<div>${x}</div>`).join('');
 $('#strike').textContent='⚔️ STRIKE';
 render0();clockUI();objChip()}
function render0(){if(!G)return;const off=!canAct()||false,w=G.cur,rf=G.rf;$('#strike').disabled=off;const arm=rf.risk?'RISK':rf.focus?'FOCUS':rf.steal?'STEAL':rf.shield?'SHIELD':'';$('#strike').dataset.arm=arm;$('#strike').textContent='⚔️ STRIKE'+(arm?' · '+arm:'');$('#secCh').textContent='📜 Scrolls: Sense '+scrollN('DIRECTION')+' · Range '+scrollN('RANGE')+' · Trait '+scrollN('PROPERTY')+' · Last Mark '+scrollN('DIGIT');
 const us=rf.us||[],pu=rf.pu||0,cap=pu>=MAXPOW;
 $$('[data-p]').forEach(b=>{const n=b.dataset.p,i=b.querySelector('i');const used=us.some(x=>x.n===n);b.style.display=(n==='INTEL'&&G.d==='Easy')||(n==='JAM'&&G.mode!=='PVP')||(n==='DESP'&&!despOK()&&!G.desp[w].active)?'none':'';
  const act={SCAN:rf.scanned,SHIELD:rf.shield,FOCUS:rf.focus,RISK:rf.risk,STEAL:rf.steal,DESP:G.desp[w].active,JAM:0}[n];
  if(n==='INTEL'){i.textContent=['DIRECTION','RANGE','PROPERTY','DIGIT'].reduce((a,x)=>a+scrollN(x),0)+' 📜';b.disabled=off;return}if(n==='DESP'){i.textContent='';b.disabled=off||(!used&&cap);b.classList.toggle('sel',!!act||used);return}
  i.textContent=G.pow[w][n];b.disabled=off||(!used&&(G.pow[w][n]<=0||!!act||cap||(n==='RISK'&&G.att+2>G.maxAtt)));b.classList.toggle('sel',!!act||used)});
 $$('[data-i]').forEach(b=>{const t=b.dataset.i,c=intelCost(t),n=scrollN(t),u=rf.intelUsed.includes(t),done=(G.intelUses[w][t]||0)>=1&&!u;b.querySelector('i').textContent=c===0?'FREE':done?'USED':'×'+n;b.disabled=off||(!u&&(cap||done||(c>0&&n<c)));b.classList.toggle('sel',u)})}
$$('[data-p]').forEach(b=>b.onclick=()=>usePow(b.dataset.p));$$('[data-i]').forEach(b=>b.onclick=()=>useIntel(b.dataset.i));
$('#strike').onclick=strike;$('#num').addEventListener('keydown',e=>{if(e.key==='Enter')strike()});
// ---- end & leaderboard ----
const lbGet=()=>LS.get('ms_lb',[]);
function lbShow(){profUI();const l=lbGet();$('#lb').innerHTML=l.length?l.map((e,i)=>`<div class="card" style="margin:0"><b>${['🥇','🥈','🥉','IV','V'][i]} ${e.n||'UNKNOWN'}</b> · ${e.s} pts<br><small>${e.d}</small></div>`).join(''):'<p style="text-align:center">No champions yet. Enter the arena!</p>'}
function finish(w){let kxH=null;try{kxH=KXB.end(w)||null}catch(e){}const g0=G,kxL=f=>{const r=()=>{if(G===g0)f()};kxH?kxH.then(r):r()};G.finishing=true;G.done=true;G.busy=true;resume();$('#pass').classList.remove('on');
 const draw=w<0,win=!draw&&(G.mode==='PVP'||w===0);play('theme');kxL(()=>sfx(win?'fanfare':'buzz'));kxL(()=>{try{window.ARIS&&ARIS.end(win,draw,!!G.boss)}catch(e){}});if(win&&PRO.ps&&PSK[PRO.ps])kxL(()=>setTimeout(()=>burst([PSK[PRO.ps][0],'✨','🪙'],32),300));hsCheck(w);const xg=xpEnd(win),cr=G.cf?campEnd(win):null;wagerEnd(win,draw);houseMark(win);if(win&&G.boss&&G.mode==='PVP')bossCelebrate();if(G.mode==='AI'){qEv('match');if(win){qEv('win');if(G.boss){qEv('boss');kxL(bossCelebrate)}if(!G.powUsed)qEv('clean');if(G.d==='Hard')qEv('hardwin')}}if(G.hs.isNew){const hs=G.hs,tl=`${G.D.name} · ${G.M.label}`;kxL(()=>setTimeout(()=>{burst(['🏆','⭐','✨','🪙'],50);sfx('fanfare')},700))}$('#again').style.display='';if(win)kxL(()=>burst(['🎉','🏆','✨','🪙'],40));shareText=`MindStrike ⚔️ ${draw?'DRAW':win?'VICTORY':'DEFEAT'} · ${G.D.name} · ${G.M.label}\n${G.score[0]}–${G.score[1]} · 🔥 best combo ${G.st[0].best}\n${location.href.split('#')[0]}`;
 if(!draw&&(G.mode==='PVP'||w===0)){const l=lbGet();l.push({n:nm(w),s:G.score[w],d:G.D.name+' · '+G.M.label});l.sort((a,b)=>b.s-a.s);LS.set('ms_lb',l.slice(0,5));
  /* 2.0.8: a top 5 for every match type (Hall of Glory tabs, js/nxhall.js) */try{if(!G.cf){const L=LS.get('ms_lbm',{}),k=G.m||'Quick',t=L[k]||[];t.push({n:nm(w),s:G.score[w],d:G.D.name+(G.mode==='PVP'?' · 2 players':''),t:Date.now()});t.sort((a,b)=>b.s-a.s);L[k]=t.slice(0,5);LS.set('ms_lbm',L)}}catch(e){}}
 $('#endt').textContent=draw?'DRAW':(G.mode==='PVP'?`${nm(w)} WINS`:win?'VICTORY':'DEFEAT');
 const kind=draw?'draw':win?'vic':'def',wi=draw?-1:w;$('#s-end').dataset.k=kind;$('#vemb').innerHTML='<span>'+(draw?'⚖️':win?(G.boss?'👑':'🏆'):'💀')+'</span>';
 const tag=`${draw?'The arena is split.':G.mode==='PVP'?'Glory to the victor.':win?(G.boss?(G.cf&&G.cf.bs&&!G.cf.fin?bossShort()+' falls. The region is yours.':'Imperator Kiraxo bows before the legion.'):'The general yields the arena.'):(G.boss?(G.cf&&G.cf.bs&&!G.cf.fin?bossShort()+' holds the region.':'Imperator Kiraxo claims the arena.'):nm(1)+' claims the arena.')}`;
 const card=i=>`<div class="vp${wi===i?' w':''}${wi>=0&&wi!==i?' l':''}">${wi===i?'<i class="vcr">👑</i>':''}<span class="vn">${nm(i)}</span><b class="cnt" data-to="${G.score[i]}">0</b><small>POINTS</small><div class="vm"><span>✅ ${G.st[i].ok} correct</span><span>🔥 combo ${G.st[i].best}</span><span>⚡ ${G.st[i].crit} critical${G.st[i].crit===1?'':'s'}</span></div></div>`;
 const hsN=G.hs&&!G.cf&&G.hs.isNew,hsO=G.hs&&!G.cf&&!G.hs.isNew&&G.hs.old;
 const hsB=hsN?`<div class="vhs">🏆 NEW HIGH SCORE · ${G.hs.sc}${G.hs.old?`<small>Previous best ${G.hs.old}</small>`:''}</div>`:hsO?`<div class="vbest">Best here: ${G.hs.old}</div>`:'';
 const shB=G.boss&&G.duel?`<div class="vsh">⚔️ Boss Duel · ${G.duel.pvp?`${nm(0)} <b>${G.duel.dealt[0]}</b> dmg · ${nm(1)} <b>${G.duel.dealt[1]}</b> dmg`:`you dealt <b>${G.duel.dealt[0]}</b> · 🎯 <b>${G.duel.crits[0]}</b> crit · ❤️ <b>${Math.max(0,Math.round(G.duel.hp[0]))}</b>/${G.duel.mhp[0]} left`}${G.duel.win===1&&!G.duel.pvp?`<br><small>${bossShort()} had ${Math.round(G.duel.bhp)}/${G.duel.bmax} HP left</small>`:''}</div>`:G.boss&&G.bk?`<div class="vsh">🛡️ Shields broken · ${nm(0)} <b>${G.bk[0]}</b> · ${nm(1)} <b>${G.bk[1]}</b>${G.bk[0]===G.bk[1]?`<br><small>⚖️ Tied on shields, so damage decided it: ${G.dmg[0]} vs ${G.dmg[1]}</small>`:''}</div>`:'';
 const rwB=xg?`<div class="vrw"><div class="vt"><i>✨</i><b class="cnt" data-pre="+" data-to="${xg}">+0</b><small>XP</small></div><div class="vt"><i>💰</i><b class="cnt" data-pre="+" data-to="${G.gg}">+0</b><small>COINS</small></div></div><details class="vdt"><summary>How rewards were counted ▾</summary>×${G.rwk.toFixed(1)} rewards · rank ×${CDIF[G.d]} · mode ×${MXP[G.m]}${S.timer?' · timed ×'+tmul(G.m):''}${hsN?' · +25 high-score bonus':''}${G.tome||G.mag?' · 📜🧲 boosts applied':''}</details>`:'';
 const wgB=G.wtxt?`<div class="vwg">${G.wtxt.replace(/^<br>/,'')}</div>`:'';
 const cpB=cr?`<div class="vcamp">${cr.html.replace(/^<br>/,'')}</div>`:'';
 $('#ends').innerHTML=`<div class="vx"><div class="vq">${tag}</div><div class="vmode">${G.D.name} · ${G.M.label}</div><div class="vf">${card(0)}<div class="vs">VS</div>${card(1)}</div>${hsB}${cpB}${shB}${rwB}${wgB}</div>`;
 render0();campBtns(win);try{endBrag(win,draw,cr,kxH)}catch(e){}{const nb=$('#nextB');$$('#s-end .vbt button').forEach(b=>b.classList.remove('pri'));(G.cf&&G.cf.gr?$('#mapB'):nb.style.display==='none'?$('#again'):nb).classList.add('pri')}kxL(()=>{stack.push('s-end');show('s-end');vCount();if(win&&!RM){setTimeout(()=>burst(['🎉','✨','🪙','⭐'],26),900);setTimeout(()=>burst(['✨','🏆','🎊'],20),1700)}})}
function vCount(){$$('#ends .cnt').forEach(e=>{const to=+e.dataset.to,pre=e.dataset.pre||'';if(RM||to<2){e.textContent=pre+to;return}const t0=performance.now(),d=Math.min(1400,500+to*1.2);e.textContent=pre+'0';const f=n=>{const q=Math.min(1,Math.max(0,(n-t0-350)/d));e.textContent=pre+Math.round(to*(1-Math.pow(1-q,3)));if(q<1)requestAnimationFrame(f)};requestAnimationFrame(f)})}

/* v166 (narrowed in 1.8.9): end-of-battle brag. The 📸 BRAG CARD is a reward, so it shows only for a boss, a region general or a region medal (not 3-star clears, Hard wins or high scores any more); the first win over each boss or general (and each new medal) also opens the card by itself, unless a Conquest card is already coming. Tune what counts in endBrag. */
let ENDB=null,MGB=null;
function endBrag(win,draw,cr,hold){ENDB=null;const b=$('#bragB');if(b)b.classList.remove('on');
 if(!win||draw||!window.ARIS||!ARIS.bragWin||!G||!(G.mode==='AI'||(G.mode==='PVP'&&G.boss)))return;
 const h=(cr&&cr.html)||'',stars=(((h.match(/vstars">([^<]*)/)||[])[1])||'').split('⭐').length-1,md=h.match(/(BRONZE|SILVER|GOLD) MEDAL<\/b> · ([^<]*)/),cfg=G.cf||{},sc=G.score[0]+'–'+G.score[1],foe=cfg.bn||(G.D&&G.D.name)||'the boss',
  base=(G.M&&G.M.label?G.M.label+' · ':'')+(G.d?G.d+' · ':'')+'🔥 combo '+G.st[0].best+' · '+sc;
 let kind=null,o=null,auto=false;
 if(md){const T={BRONZE:['#cd7f32','🥉'],SILVER:['#c9d4e8','🥈'],GOLD:['#ffd45a','🥇']}[md[1]],t=document.createElement('textarea');t.innerHTML=md[2];kind='medal';auto=true;
  o={tc:1,name:t.value,title:md[1]+' MEDAL',em:T[1],c:T[0],mc:T[0],big:md[1],meta:'🗺️ '+t.value+' · '+base,share:T[1]+' I earned a '+md[1].toLowerCase()+' medal for '+t.value+' in MindStrike 2 Nexus! Can you?'}}
 else if(G.boss){const W=WINB[wdKey()]||WINB.roman,gen=!!(cfg.bs&&!cfg.fin);kind=gen?'gen':'boss';auto=true;
  o={tc:1,name:foe,big:G.score[0],meta:'👹 '+foe+' · '+base,share:(gen?'🏴 I defeated ':'👑 I defeated ')+foe+' in MindStrike 2 Nexus! Can you?'};
  if(!gen){o.ban=W[1];o.c=W[2];o.cf=W[0].concat(['✨'])}}
 if(!kind)return;ENDB={kind,o};if(b)b.classList.add('on');
 if(auto&&!G.bq){PRO.bgw=PRO.bgw||{};const bk=kind+'|'+(o.name||'')+(md?'|'+md[1]:'');if(!PRO.bgw[bk]){PRO.bgw[bk]=1;LS.set('ms_pro',PRO);const me=ENDB,fire=()=>setTimeout(()=>{if(ENDB===me&&document.querySelector('#s-end.on')&&!document.querySelector('#arBrag.on'))try{ARIS.bragWin(kind,o)}catch(e){}},3600);hold?hold.then(fire):fire()}}}
$('#bragB').onclick=()=>{sfx('click');if(ENDB)try{ARIS.bragWin(ENDB.kind,ENDB.o)}catch(e){}};
$('#mgBrag').onclick=()=>{sfx('click');if(MGB)try{ARIS.bragWin(MGB.kind,MGB.o)}catch(e){}};
// ---- v14: gear, daily market, relics, wagers, generals, friend challenges ----
const gl=k=>(PRO.gear&&PRO.gear[k])||0,GMAX=10,GSC=[0,1,2,3,4,5,6,6,7,7,8],GFO=[0,0,0,1,1,2,2,3,3,4,4],GSH=[0,1,2,2,3,4,4,5,5,6,7],GAT=[0,0,0,1,1,2,2,2,3,3,3],GPT=[0,1,2,3,4,6,7,8,9,10,12],GWP=[0,4,8,12,15,18,20,22,24,26,28];
const ptxt=n=>Math.round(n/5)*5;
Object.assign(PSK,{legion:['🛡️','#b22222','LEGIONARY'],centurion:['🪖','#cd7f32','CENTURION'],senator:['📜','#f5eedc','SENATOR'],vestal:['🔥','#ff8a3d','VESTAL FLAME']});
ACH.rival=['🤝','RIVAL SLAIN','Beat a friend in a live online match'];
// -- gear
const GEAR={h:['🪖','GALEA','Helmet',['+1 SCAN each match','+2 SCAN each match','+3 SCAN & +1 FOCUS each match','+4 SCAN & +1 FOCUS each match','+5 SCAN & +2 FOCUS each match','+6 SCAN & +2 FOCUS each match','+6 SCAN & +3 FOCUS each match','+7 SCAN & +3 FOCUS each match','+7 SCAN & +4 FOCUS each match','+8 SCAN & +4 FOCUS each match'],[120,240,420,700,1100,1600,2200,3000,4000,5200]],
 s:['🛡️','SCUTUM','Shield',['+1 SHIELD charge each match','+2 SHIELD charges each match','+2 SHIELD charges · +1 Boss Phase attempt','+3 SHIELD charges · +1 Boss Phase attempt','+4 SHIELD charges · +2 Boss Phase attempts','+4 SHIELD charges · +2 attempts · tougher in duels','+5 SHIELD charges · +2 attempts · tougher in duels','+5 SHIELD charges · +3 attempts · tougher in duels','+6 SHIELD charges · +3 attempts · tougher in duels','+7 SHIELD charges · +3 attempts · tougher in duels'],[120,240,420,700,1100,1600,2200,3000,4000,5200]],
 b:['🗡️','GLADIUS','Blade',['+1 pt per round won · weak point +4% wider','+2 pts per round won · weak point +8% wider','+3 pts per round won · weak point +12% wider','+4 pts per round won · weak point +15% wider','+6 pts per round won · weak point +18% wider','+7 pts per round won · harder duel hits','+8 pts per round won · harder duel hits','+9 pts per round won · harder duel hits','+10 pts per round won · harder duel hits','+12 pts per round won · harder duel hits'],[150,300,500,800,1250,1800,2500,3400,4500,6000]]};
const RELICS=[['spy','🔭','SPY GLASS','Your first 3 rounds each match start with a free odd/even omen',180],['wind','💨','SECOND WIND','Once per match: one extra attempt when you run out',220],['std','🚩','BATTLE STANDARD','Combo ×3 = +8 pts, combo ×5 = +15 more',260],['seal','🪙','MERCHANT’S SEAL','+10% coins from every match',240],['quill','🪶','SCRIBE’S QUILL','+10% XP from every match',240]];
const BUNDLES=[['🧰','SCOUT’S KIT','+4 SCAN · +2 FOCUS',130,{inv:{'x:SCAN':2,'x:FOCUS':1}}],['🏰','FORTRESS KIT','+4 SHIELD · a Phoenix Token',170,{inv:{'x:SHIELD':2,phx:1}}],['🎲','GAMBLER’S KIT','+4 RISK · +2 STEAL · +15 pts start',160,{inv:{'x:RISK':2,'x:STEAL':1,head:1}}]];
const SETK=['legion','centurion','senator','vestal'],SETP=1350;
// -- rotating daily market (seeded like the Daily Strike)
const DPOOL=[['🎒','2× ARMORY PACK','+1 of every power, two matches',160,{inv:{pack:2}}],['👁️','SCAN HOARD','+2 SCAN for three matches',120,{inv:{'x:SCAN':3}}],['🎯','FOCUS BUNDLE','+2 FOCUS for two matches',80,{inv:{'x:FOCUS':2}}],
 ['🛡️','AEGIS PAIR','+2 SHIELD for two matches',100,{inv:{'x:SHIELD':2}}],['☄️','BOSS BANE ×2','+40 boss damage, two matches',220,{inv:{bane:2}}],['🕊️','PHOENIX ×2','Forgive a failed round, twice',180,{inv:{phx:2}}],
 ['📜','SCHOLAR + MAGNET','×1.5 XP and ×1.5 coins for a match',200,{inv:{tome:1,mag:1}}],['⏳','HOURGLASS ×3','+10s per guess, three matches',150,{inv:{time:3}}],['🍀','LUCKY CHARM ×2','+1 attempt every round, two matches',240,{inv:{att:2}}],['🏁','HEAD START ×3','+15 points, three matches',140,{inv:{head:3}}],
 ['🧰','SCOUT’S KIT','+4 SCAN · +2 FOCUS',130,{inv:{'x:SCAN':2,'x:FOCUS':1}}],['🏰','FORTRESS KIT','+4 SHIELD · a Phoenix Token',170,{inv:{'x:SHIELD':2,phx:1}}],['🎲','GAMBLER’S KIT','+4 RISK · +2 STEAL · +15 pts',160,{inv:{'x:RISK':2,'x:STEAL':1,head:1}}],['🪙','THIEF’S HAUL','+4 STEAL charges',80,{inv:{'x:STEAL':2}}],['🎲','WAGER BAG','+4 RISK charges',80,{inv:{'x:RISK':2}}],['🎒','TRIPLE PACK','+1 of every power, three matches',240,{inv:{pack:3}}],['📚','SCHOLAR’S CHEST','×1.5 XP, two matches',180,{inv:{tome:2}}],['💰','MERCHANT’S CHEST','×1.5 coins, two matches',180,{inv:{mag:2}}],['☄️','BOSS BANE ×3','+40 boss damage, three matches',300,{inv:{bane:3}}]];
function dsDay(){if(!PRO.dsh||PRO.dsh.d!==today())PRO.dsh={d:today(),b:[],r:0};const pick=r=>{const ix=DPOOL.map((_,i)=>i),o=[];for(let i=0;i<5;i++){const id=ix.splice(Math.floor(r()*ix.length),1)[0],pct=[20,25,30,40][Math.floor(r()*4)];o.push({id,pct})}return o};
 const r=mul(seed('shop'+today()));let offers=pick(r);const gs=['h','s','b'][Math.floor(r()*3)],gp=[20,25,30][Math.floor(r()*3)];
 if(PRO.dsh.r)offers=pick(mul(seed('shop'+today()+'#'+PRO.dsh.r)));
 return{offers,gs,gp}}
const MK_RR=[250,500,1000],mkRR=()=>{dsDay();return MK_RR[PRO.dsh.r||0]};
const dPrice=(it,pct)=>PR(it[3]*(1-pct/100));
function gearPrice(k,l){const b=GEAR[k][4][l],d=dsDay();return PR(d.gs===k?b*(1-d.gp/100):b)}
let SHCAT='';
const SHCATS=[['gm','💎','GEM VAULT',''],['wd','🌍','WORLDS',''],['mk','🏺','TODAY’S MARKET','Daily Deals'],['fg','⚒️','THE FORGE',''],['rl','📿','RELICS',''],['bn','🎁','WAR CHESTS',''],['c','🎒','CONSUMABLES',''],['ps','⚔️','PLAYER SKINS',''],['aw','👗','ARIS WARDROBE','Outfits'],['pm','⭐','UPGRADES','Level up']];
/* 1.9.9 ECONOMY. Items bought with coins cost 3x, items bought with gems cost 2x. Already-owned items stay owned. */
(function(){SHOP.forEach(it=>{if(it[6])it[6]*=2;else if(it[4]>0)it[4]*=3});GMI.forEach(it=>{it[4]*=2});DPOOL.forEach(it=>{it[3]*=3});Object.keys(GEAR).forEach(k=>{GEAR[k][4]=GEAR[k][4].map(x=>x*3)});RELICS.forEach(r=>{r[4]*=3});BUNDLES.forEach(b=>{b[3]*=3});Object.keys(WORLDS).forEach(w=>{if(WORLDS[w].gem>0)WORLDS[w].gem*=2})})();
/* 1.9.9 UPGRADES (were the Permanent items). Each can be levelled up to its max; one is equipped at a time. Level = PRO.pml[k]; an item owned before levels existed (PRO.own['pm:k']) counts as level 1. */
const PMU={ring:['⌛','TIMEKEEPER’S RING',[1800,3600,5400,7200],l=>`+${2*l}s on every guess`],vigil:['🧿','AUGUR’S EYE',[1680,3360,5040],l=>`+${l} SCAN every match`],eagle:['🦅','LEGION EAGLE',[1680,3360,5040],l=>`+${l} FOCUS every match`],bulwark:['🧱','BULWARK',[1680,3360,5040],l=>`+${l} SHIELD every match`]};
const pml=k=>{const v=PRO.pml&&PRO.pml[k];return v||(PRO.own&&PRO.own['pm:'+k]?1:0)};
function pmH(card,bt){return Object.keys(PMU).map(k=>{const u=PMU[k],l=pml(k),mx=u[2].length,full=l>=mx,on=l&&PRO.pm===k;return card(u[0],u[1],`LEVEL ${l}/${mx} ${'■'.repeat(l)}${'□'.repeat(mx-l)}<br>`+(l?`NOW: ${u[3](l)}<br>`:'')+(full?'MAX LEVEL':`NEXT: ${u[3](l+1)}`),`<div style="display:flex;flex-direction:column;gap:6px"><button data-pu="${k}" ${bt} ${full?'disabled':''}>${full?'MAX':(l?'⬆ ':'')+'💰 '+u[2][l]}</button>${l?`<button data-pe="${k}" ${bt}>${on?'✓ ON':'EQUIP'}</button>`:''}</div>`)}).join('')+'<small class="bm-note">Upgrades get stronger with every level, up to the max. Equip one at a time.</small>'}
shopOn(e=>{const b=e.target.closest('[data-pu],[data-pe]');if(!b||b.disabled)return;
 if(b.dataset.pu){const k=b.dataset.pu,u=PMU[k],l=pml(k);if(l>=u[2].length)return;const pr=u[2][l];if(PRO.gold<pr){tone(150,.2,'square');toast('Not Enough Gold');return}PRO.gold-=pr;PRO.pml=PRO.pml||{};PRO.pml[k]=l+1;PRO.own['pm:'+k]=1;if(l===0)PRO.pm=k;qEv('buy');toast(`${u[0]} <b>${u[1]} LEVEL ${l+1}</b><br><small>${u[3](l+1)}</small>`);burst(['⭐','✨','🪙'],18)}
 else{const k=b.dataset.pe;if(!pml(k))return;PRO.pm=PRO.pm===k?'':k}
 tone(660,.1,'triangle');LS.set('ms_pro',PRO);shopUI();profUI()});
function shopUI(){$('#gold').textContent='💰 '+PRO.gold+' · 💎 '+(PRO.gems||0);const dd=dsDay(),m=new Date(),ms=new Date(m.getFullYear(),m.getMonth(),m.getDate()+1)-m,hh=Math.floor(ms/36e5),mm=Math.floor(ms%36e5/6e4);
 const card=(e,n,d,btn)=>`<div class="card" style="margin:0;display:flex;align-items:center;gap:10px"><span style="font-size:1.8rem">${e}</span><div style="flex:1"><b>${n}</b><br><small>${d}</small></div>${btn}</div>`,h2=()=>'',bt='style="min-width:84px;padding:8px"';
 const SHG=[['🏺','Deals',['mk','bn']],['💎','Spend gems',['gm','wd']],['⚒️','Power up',['fg','rl','c','pm']],['🎭','Looks',['ps','aw']]],other=SHCATS.filter(c=>!SHG.some(g=>g[2].includes(c[0]))).map(c=>c[0]);if(other.length)SHG.push(['✦','More',other]);
 const tsub=c=>c[0]==='mk'?'Refreshes in '+hh+'h '+mm+'m':c[0]==='gm'?'💎 '+(PRO.gems||0):c[0]==='fg'?'Levels '+['h','s','b'].map(k=>gl(k)).join(' · '):c[0]==='rl'?'Owned '+RELICS.filter(r=>PRO.rel[r[0]]).length+'/'+RELICS.length:c[3],
 tile=c=>{const t=tsub(c);return `<button class="shTile" data-cat="${c[0]}"><span class="e">${c[1]}</span><b>${c[2]}</b>${t?`<small>${t}</small>`:''}</button>`};
 $('#shopList').innerHTML=SHG.map(g=>`<div class="shgh">${g[0]} ${g[1]}</div>`+g[2].map(id=>SHCATS.find(c=>c[0]===id)).filter(Boolean).map(tile).join('')).join('');
 const P=$('#shopPop');if(!SHCAT){P.classList.remove('on');return}
 const C=SHCATS.find(x=>x[0]===SHCAT);let h='',g='';
 if(SHCAT==='gm'){g='💎 '+(PRO.gems||0);h=gmH(card,bt)}
 else if(SHCAT==='wd')h=worldsH(card,h2,bt);
 else if(SHCAT==='aw'){g='💰 '+(PRO.gold||0);h=window.awH?awH(card,bt):''}
 else if(SHCAT==='mk'){const rc=mkRR();g='Refreshes in '+hh+'h '+mm+'m';h=card('🎲','REROLL THE MARKET','Five new deals now'+(rc?' · '+(3-(PRO.dsh.r||0))+' left today':' · no rerolls left today'),`<button data-mrr="1" ${bt} ${rc?'':'disabled'}>${rc?'💰 '+rc:'TOMORROW'}</button>`)+dd.offers.map(o=>{const it=DPOOL[o.id],got=PRO.dsh.b.includes(o.id);return card(it[0],it[1],`${it[2]}<br><s>${PR(it[3])}</s> −${o.pct}%`,`<button data-dp="${o.id}" ${bt} ${got?'disabled':''}>${got?'SOLD':'💰 '+dPrice(it,o.pct)}</button>`)}).join('')}
 else if(SHCAT==='fg')h=['h','s','b'].map(k=>{const g=GEAR[k],l=gl(k),sale=dd.gs===k&&l<GMAX;
  return card(g[0],`${g[1]} · ${g[2]} <nx-lv>LV ${l}/${GMAX}</nx-lv>`,(l?`NOW: ${g[3][l-1]}<br>`:'')+(l<GMAX?`NEXT: ${g[3][l]}${sale?` · 🔥 −${dd.gp}% today`:''}`:'MAX LEVEL'),`<button data-gu="${k}" ${bt} ${l>=GMAX?'disabled':''}>${l>=GMAX?'MAX':'⬆ 💰 '+gearPrice(k,l)}</button>`)}).join('');
 else if(SHCAT==='rl')h=RELICS.map(r=>{const own=PRO.rel[r[0]];return card(r[1],r[2],r[3],`<button data-rl="${r[0]}" ${bt} ${own?'disabled':''}>${own?'OWNED':'💰 '+PR(r[4])}</button>`)}).join('');
 else if(SHCAT==='bn')h=BUNDLES.map((bn,i)=>card(bn[0],bn[1],bn[2],`<button data-bn="${i}" ${bt}>💰 ${PR(bn[3])}</button>`)).join('');
 else if(SHCAT==='pm')h=pmH(card,bt);
 else{if(SHCAT==='ps'){const so=PRO.own.romanset;h=card((window.SKA&&SKA.set()?`<img class="skTh" src="${SKA.set()}" alt="">`:'🏛️'),'ROMAN LEGION SET','Four player skins: Legionary, Centurion, Senator, Vestal Flame',`<button data-set="1" ${bt} ${so?'disabled':''}>${so?'OWNED':'💰 '+PR(SETP)}</button>`);
  if(so)h+=`<div class="row" style="gap:6px">${SETK.map(k=>`<button data-eq="${k}" style="min-width:0;flex:1;padding:8px 4px${PRO.ps===k?';box-shadow:0 0 14px var(--gold)':''}">${PSKI[k]?`<img src="${PSKI[k]}" alt="" style="width:46px;height:46px;max-height:none;border-radius:50%;display:block;margin:0 auto 3px">`:PSK[k][0]}<br><small>${PSK[k][2]}</small></button>`).join('')}</div>`}
  h+=shopOld(SHCAT)}
 const b=$('#shopPopB'),sc=b.scrollTop;$('#shopPopT').textContent=C[1]+' '+C[2];$('#shopPopG').textContent=(g?g+' · ':'')+'💰 '+PRO.gold;b.innerHTML=h;b.scrollTop=sc;P.classList.add('on')}
function shopOpen(c){SHCAT=c;$('#shopPopB').scrollTop=0;shopUI()}
function shopClose(){SHCAT='';shopUI()}
$('#shopList').addEventListener('click',e=>{const b=e.target.closest('[data-cat]');if(!b)return;sfx('click');shopOpen(b.dataset.cat)});
$('#shopPopX').onclick=()=>{sfx('click');shopClose()};
$('#shopPop').addEventListener('click',e=>{if(e.target.id==='shopPop')shopClose()});
shopOn(e=>{const b=e.target.closest('[data-mrr],[data-dp],[data-gu],[data-rl],[data-set],[data-eq],[data-bn]');if(!b||b.disabled)return;let ok=0;const pay=p=>{if(PRO.gold<p){tone(150,.2,'square');toast('Not Enough Gold');return false}PRO.gold-=p;return true};
 if(b.dataset.mrr){const c=mkRR();if(c&&pay(c)){PRO.dsh.r=(PRO.dsh.r||0)+1;PRO.dsh.b=[];toast('🎲 <b>MARKET REROLLED</b><br><small>Five new deals</small>');ok=1}}
 else if(b.dataset.dp!=null){const id=+b.dataset.dp,o=dsDay().offers.find(x=>x.id===id),it=DPOOL[id];if(o&&!PRO.dsh.b.includes(id)&&pay(dPrice(it,o.pct))){grant(it[4]);PRO.dsh.b.push(id);qEv('buy');toast(`${it[0]} <b>${it[1]}</b><br><small>Added to your pack</small>`);ok=1}}
 else if(b.dataset.gu){const k=b.dataset.gu,l=gl(k);if(l<GMAX&&pay(gearPrice(k,l))){PRO.gear[k]=l+1;qEv('buy');toast(`${GEAR[k][0]} <b>${GEAR[k][1]} LEVEL ${l+1}</b><br><small>${GEAR[k][3][l]}</small>`);burst(['⚒️','✨','🪙'],18);ok=1}}
 else if(b.dataset.rl){const k=b.dataset.rl,r=RELICS.find(x=>x[0]===k);if(!PRO.rel[k]&&pay(PR(r[4]))){PRO.rel[k]=1;qEv('buy');toast(`${r[1]} <b>${r[2]}</b><br><small>${r[3]}</small>`);ok=1}}
 else if(b.dataset.set){if(!PRO.own.romanset&&pay(PR(SETP))){PRO.own.romanset=1;qEv('buy');toast('🏛️ <b>ROMAN LEGION SET</b><br><small>Equip a skin below</small>');ok=1}}
 else if(b.dataset.bn!=null){const bn=BUNDLES[+b.dataset.bn];if(pay(PR(bn[3]))){grant(bn[4]);qEv('buy');toast(`${bn[0]} <b>${bn[1]}</b><br><small>${bn[2]} — added to your pack</small>`);ok=1}}
 else if(b.dataset.eq){PRO.ps=PRO.ps===b.dataset.eq?'':b.dataset.eq;if(PRO.ps)skSplash(PSKI[PRO.ps]||PSK[PRO.ps][0],PSK[PRO.ps][1],PSK[PRO.ps][2],'EQUIPPED');ok=1}
 if(ok){tone(660,.1,'triangle');LS.set('ms_pro',PRO);shopUI();profUI()}});
shopOn(e=>{const b=e.target.closest('[data-pv]');if(!b)return;const k=b.dataset.pv,f=k.slice(0,2),v=k.slice(3),it=SHOP.find(x=>x[0]===k);
 if(f==='th'){const a=$('#app');a.className=a.className.replace(/\bth-\S+/g,'').trim();a.classList.add('th-'+v);toast('🎨 Previewing '+it[2]+'…');setTimeout(applyTheme,2600)}
 else if(f==='ps')skSplash(PSKI[v]||PSK[v][0],PSK[v][1],PSK[v][2],'PREVIEW');else if(f==='ks')skSplash(KSE(v),KSC[v],it[2],'PREVIEW')});
// -- coin wagers
// v50: rank-unlocked stakes, side-bets, loss insurance, a 5% rake on winnings (the coin sink)
const WM={Easy:1.5,Medium:2,Hard:2.5},WS=[0,25,50,100,250,500],WR={250:4,500:8},ALLR=11,ALLMIN=600,ALLCAP=2500,RAKE=.10,INS_FEE=.10,INS_BACK=.5;
const WB={np:['🛡️','NO POWERS',.5,'Win without using a single power'],flaw:['💎','FLAWLESS',1,'Win with no failed or timed-out round'],fast:['⚡','SWIFT',.5,'Win at or under the match’s normal pace (the round limit shows in the match)']};
const wsList=()=>WS.filter(w=>!WR[w]||rk()>=WR[w]),wsAll=()=>rk()>=ALLR&&PRO.gold>=ALLMIN&&typeof setup!=='undefined'&&setup.d!=='Easy';
const wpay=(w,m)=>{const gr=Math.round(w*m),r=Math.max(1,Math.ceil((gr-w)*RAKE));return gr-r};
function wbN(D,M){const t=M.t;if(!t||t>=9999)return 0;const p=k=>Math.round((PTS[Math.min(k,D.att)]||3)*D.mult),rp=(p(2)+p(Math.min(D.att,3)))/2;return Math.max(2,Math.ceil(t/(rp+4)))}
function wagerOpen(o,D,M){G.wsb=[];G.wfee=0;G.wfn=wbN(D,M);G.wsb=G.d==='Easy'?[]:(o.wb||[]).filter(k=>WB[k]&&(k!=='fast'||G.wfn));
 if(o.wi){const fee=Math.ceil(G.wager*INS_FEE);if(PRO.gold>=fee){PRO.gold-=fee;G.wfee=fee}}
 if((o.wb||[]).includes('fast')&&!G.wfn)setTimeout(()=>toast('⚡ <b>SWIFT side-bet dropped</b><br><small>This match has no round pace</small>'),400)}
const wbOK=k=>k==='np'?!G.powUsed:k==='flaw'?!G.st[0].fail:k==='fast'?(G.brd||G.round)<=G.wfn:false,
 wbName=k=>WB[k][0]+' '+WB[k][1]+(k==='fast'&&G.wfn?' (≤'+G.wfn+' rounds)':'');
function wgUI(){const g=document.getElementById('wgrid');if(!g||typeof setup==='undefined')return;if(setup.w==null)setup.w=0;setup.wb=setup.wb||[];
 if(setup.wa){if(wsAll())setup.w=Math.min(PRO.gold,ALLCAP);else{setup.wa=0;setup.w=0}}
 if(setup.w>PRO.gold){setup.wa=0;setup.w=wsList().slice().reverse().find(x=>x<=PRO.gold)||0}
 if(!setup.w){setup.wb=[];setup.wi=0}
 if(setup.d==='Easy')setup.wb=[];
 const m=WM[setup.d]||2,sel=w=>setup.w===w&&!setup.wa&&w>0||(!w&&!setup.w);
 let h=WS.map(w=>{const lock=WR[w]&&rk()<WR[w],dis=lock||w>PRO.gold;
  return `<button class="bm-opt${sel(w)?' sel':''}" data-w="${w}" ${dis?'disabled style="opacity:.4"':''}><span class="bm-sym">${w?'🪙':'🕊️'}</span><strong>${w?w+' 💰':'No wager'}</strong><small>${lock?'🔒 '+RANKS[WR[w]][0]:w?'Win → '+wpay(w,m)+' 💰':'Play for glory'}</small></button>`}).join('');
 const aEz=setup.d==='Easy',aLock=rk()<ALLR,aDis=aLock||aEz||PRO.gold<ALLMIN,aAmt=Math.min(PRO.gold,ALLCAP);
 h+=`<button class="bm-opt${setup.wa?' sel':''}" data-all="1" ${aDis?'disabled style="opacity:.4"':''}><span class="bm-sym">🔥</span><strong>ALL-IN${aDis?'':' · '+aAmt+' 💰'}</strong><small>${aLock?'🔒 '+RANKS[ALLR][0]:aEz?'Medium or Hard only':PRO.gold<ALLMIN?'Needs '+ALLMIN+' 💰':'Win → '+wpay(aAmt,m)+' 💰'}</small></button>`;
 g.innerHTML=h;
 $('#wsbH').textContent=setup.w?(setup.d==='Easy'?'SIDE-BETS · Medium or Hard only':'SIDE-BETS · bonus multiplier, lose only the bonus'):'';
 $('#wsb').innerHTML=setup.w&&setup.d!=='Easy'?Object.keys(WB).map(k=>`<button class="bm-opt${setup.wb.includes(k)?' sel':''}" data-sb="${k}" title="${WB[k][3]}"><span class="bm-sym">${WB[k][0]}</span><strong>${WB[k][1]}</strong><small>+${WB[k][2]}×</small></button>`).join(''):'';
 const fee=Math.ceil((setup.w||0)*INS_FEE),insOK=setup.w&&!setup.wa&&PRO.gold>=setup.w+fee;if(!insOK)setup.wi=0;
 $('#wins').innerHTML=setup.w?`<button class="bm-opt${setup.wi?' sel':''}" data-ins="1" ${insOK?'':'disabled style="opacity:.4"'} style="width:100%"><span class="bm-sym">🧾</span><strong>INSURANCE · ${fee} 💰</strong><small>${insOK?'Lose and get half your stake back':'Not available for all-in'}</small></button>`:'';
 const bon=setup.wb.reduce((a,k)=>a+WB[k][2],0);
 $('#wgInfo').textContent=`Win ×${m}${bon?' + '+bon+' side-bets':''} · 5% rake on winnings · draw refunds · loss or quitting forfeits · you hold 💰 ${PRO.gold}`;
 const wb=$('#wgBtn');if(wb)wb.textContent=setup.w?`🎲 Wager ${setup.wa?'ALL-IN ':''}${setup.w} 💰 → win ${wpay(setup.w,m)}${setup.wb.length?' +':''}${setup.wb.length?setup.wb.length+' bet'+(setup.wb.length>1?'s':''):''}${setup.wi?' · 🧾':''} ▸`:'🎲 Wager: none ▸'}
$('#wgPop').onclick=e=>{const b=e.target.closest('[data-w],[data-sb],[data-all],[data-ins]');if(!b||b.disabled)return;sfx('click');
 if(b.dataset.w!=null){setup.w=+b.dataset.w;setup.wa=0}
 else if(b.dataset.all){setup.wa=1;setup.w=Math.min(PRO.gold,ALLCAP)}
 else if(b.dataset.sb){const k=b.dataset.sb,i=(setup.wb=setup.wb||[]).indexOf(k);i<0?setup.wb.push(k):setup.wb.splice(i,1)}
 else if(b.dataset.ins)setup.wi=setup.wi?0:1;
 wgUI()};
$('#wgBtn').onclick=()=>{sfx('click');wgUI();$('#wgPop').classList.add('on')};$('#wgOk').onclick=()=>{sfx('click');$('#wgPop').classList.remove('on')};
function wagerEnd(win,draw){G.wtxt='';if(!G.wager)return;const w=G.wager;let p=0,rake=0;
 if(win){qEv('wager');const hit=(G.wsb||[]).filter(wbOK),m=WM[G.d]+hit.reduce((a,k)=>a+WB[k][2],0),gr=Math.round(w*m);rake=Math.max(1,Math.ceil((gr-w)*RAKE));p=gr-rake}
 else if(draw)p=w;else if(G.wfee)p=Math.floor(w*INS_BACK);
 PRO.gold+=p;LS.set('ms_pro',PRO);G.wp=p;
 const sbl=(G.wsb||[]).map(k=>`${wbName(k)} ${win&&wbOK(k)?'✓ +'+WB[k][2]+'×':'✗'}`).join(' · ');
 G.wtxt=`<br>🎲 <b>Wager ${w} 💰</b> · ${win?`WON — paid ${p} (+${p-w}) after a ${rake} 💰 rake`:draw?'draw — refunded':p?`lost — insurance returned ${p} 💰`:'lost'}${G.wfee?` · 🧾 insurance ${G.wfee} 💰`:''}${sbl?`<br><small>${sbl}</small>`:''}`;
 if(win)setTimeout(()=>burst(['🪙','💰','✨'],24),900)}
// -- generals
const GENS={Calculator:{n:'QUEEN MARIAMNE',e:'♟️',t:'COLD LOGIC',d:'Opens most rounds at the exact midpoint — she rarely wastes a guess.',
  win:['♟️ Check. And mate.','🧠 Every move was counted.','📐 Predictable, Roman.'],lose:['♟️ A sacrifice. Calculated.','🤔 Impossible. Recounting…','📐 Even queens lose a pawn.']},
 Gambler:{n:'GEN. IMRANDROS',e:'⚓',t:'PLUNDER',d:'Reckless guesses, but every round he wins plunders 2 of your points.',
  win:['⚓ The tide favours me.','🪙 Pay up, legionary.','😏 Fortune sails with me.'],lose:['🌊 A bad wave. I will return.','🪙 Keep your coin… for now.','😒 I will buy my revenge.']},
 Psycho:{n:'GEN. ASANTIUS',e:'🛡️',t:'BACKSTAB',d:'Learns your habits — and a 3-win combo lands a free +6 strike on you.',
  win:['🗡️ Too slow, legionary.','🔥 You never saw it coming.','😈 Never turn your back on a shield-bearer.'],lose:['😤 Lucky. I hate lucky.','🗡️ The blade will find you yet.','🔥 This is not over!']},
 Prime:{n:'EMPRESS CHRISTINEA',e:'👑',t:'IMPERIAL EDICT',d:'Ruthless and adaptive. In round 4 she decrees your hints jammed.',
  win:['👑 By imperial decree: you lose.','☠️ Your name is on the list.','😈 The empire obeys me.'],lose:['👑 The decree stands… next time.','🥶 You live. For now.','☠️ I will remember this.']}};
function genUI(){const g=GENS[setup.k];$('#genInfo').innerHTML=`<b>${g.e} ${g.n}</b> — <b>${g.t}</b><br>${g.d}`}
$$('[data-k]').forEach(b=>b.addEventListener('click',genUI));
// -- friend challenges (seeded rounds, shared by link)
const chalCode=()=>Math.random().toString(36).slice(2,7);
function chalParse(t){t=String(t||'').trim();let m=/ch=([a-z0-9]{3,12})(?:\.(\d{1,3}))?(?:\.([^\s&#]*))?/i.exec(t);if(!m){const b=/^([a-z0-9]{3,12})$/i.exec(t);if(!b)return null;m=[0,b[1]]}
 let n='';try{n=decodeURIComponent(m[3]||'')}catch(e){}n=n.replace(/[^A-Z0-9 ]/gi,'').toUpperCase().slice(0,12);
 return{code:m[1].toLowerCase(),fs:m[2]!=null?Math.min(500,+m[2]):null,from:n||(m[2]!=null?'A FRIEND':null)}}
const chalLink=(c,s,n)=>`${location.href.split('#')[0]}#ch=${c}.${s}.${encodeURIComponent((n||'FRIEND').replace(/[^A-Z0-9 ]/gi,'').slice(0,12)||'FRIEND')}`;
function chalStart(c){$('#chal').classList.remove('on');dStart('chal'+c.code,c)}
function chalMenu(c,nj){const on=$('#chal');$('#chalJ').style.display=(c||nj)?'none':'';
 if(c){const done=PRO.ch[c.code];$('#chalB').innerHTML=c.fs!=null?`<b>${c.from}</b> scored <b>${c.fs}/500</b>.<br>Same 5 rounds, same secret numbers — can you beat it?${done!=null?`<br><small>Your best on this one: ${done}</small>`:''}`:`Challenge <b>${c.code.toUpperCase()}</b> — play the 5 seeded rounds.`;$('#chalGo').textContent='⚔️ ACCEPT';$('#chalGo').onclick=()=>chalStart(c)}
 else{$('#chalB').innerHTML='Play 5 seeded rounds, then send your link. Your friend plays the <b>Exact same numbers</b> and sees your score.';$('#chalGo').textContent='🎲 NEW CHALLENGE';$('#chalGo').onclick=()=>chalStart({code:chalCode(),fs:null,from:null})}
 on.classList.add('on')}
$('#chalX').onclick=()=>$('#chal').classList.remove('on');
$('#chalJoin').onclick=()=>{const c=chalParse($('#chalIn').value);if(!c){toast('Paste a challenge link or code');tone(150,.2,'square');return}$('#chalIn').value='';chalMenu(c)};
$('#chalBtn').innerHTML='<i class="ti">🤝</i><span>BATTLE FRIENDS</span>';$('#chalBtn').onclick=()=>{sfx('click');openOnline()};
function chalDone(){const c=D.ch,s=D.score,old=PRO.ch[c.code],first=old==null,beat=c.fs!=null&&s>c.fs;let rw='',rc=0,rx=0,rcap='';PRO.ch[c.code]=Math.max(old||0,s);const ks=Object.keys(PRO.ch);if(ks.length>40)delete PRO.ch[ks[0]];
 if(c.fs!=null&&first){if(PRO.cd.d!==today())PRO.cd={d:today(),n:0};if(PRO.cd.n<3){PRO.cd.n++;const g=cx(10+(beat?25:0));PRO.gold+=g;PRO.xp+=xpg(10);rc=g;rx=xpg(10)}else rcap='Challenge rewards maxed for today (3 links)'}
 if(beat)unlock('rival');LS.set('ms_pro',PRO);
 const name=S.n1||'LEGIONARY',link=chalLink(c.code,s,name),vs=c.fs!=null?`<br>${beat?'🏆 You beat':s===c.fs?'🤝 You tied':'💀 You fell to'} <b>${c.from}</b> (${c.fs})`:'';
 shareText=`MindStrike ⚔️ ${name} scored ${s}/500 on challenge ${c.code.toUpperCase()}${c.fs!=null?` (${beat?'beat':s===c.fs?'tied':'lost to'} ${c.from}’s ${c.fs})`:''} — can you beat it?\n${link}`;
 {const mxs=DR.map(x=>x[2]),pts=rsPts(D.rs,mxs,100),g=rsGrade(s/500),w=c.fs==null?null:beat?1:s===c.fs?0:-1,tags=[[g[0]+' · '+g[1],'gr g'+g[0]]];
 if(w!=null)tags.push([w===1?'🏆 BEAT '+rsEsc(c.from):w===0?'🤝 TIED '+rsEsc(c.from):'💀 FELL TO '+rsEsc(c.from),w===1?'up':w===0?'':'dn']);else tags.push(['🎲 CHALLENGE '+c.code.toUpperCase(),'']);
 const ao={k:'chal',w,g:g[0],s,n:c.from||''},ln=rsLine(ao)||'Challenge played!',
 bo={big:s,title:g[0]+' · '+g[1],em:'🤝',meta:D.lines.join('  ')+'\n'+(w!=null?'vs '+c.from+' ('+c.fs+')':'challenge '+c.code.toUpperCase()),L:[ln],share:'🤝 I scored '+s+'/500 on a MindStrike friend challenge'+(w!=null?' ('+(w===1?'beat':w===0?'tied':'lost to')+' '+c.from+'’s '+c.fs+')':'')+' ⚔️ Can you beat it?'},
 tiles=rc?[['💰','+'+rc,'COINS',beat?'beat-the-score bonus':''],['✨','+'+rx,'XP','']]:[];
 $('#s-end').dataset.k='';$('#vemb').innerHTML='<span>🤝</span>';$('#endt').textContent='FRIEND CHALLENGE';
 $('#ends').innerHTML=rsScreen({cap:'YOUR SCORE',sc:s,mx:500,tags,run:rsRowsH(D.lines,pts),tiles,vs:w!=null?rsVs('You '+(w===1?'beat':w===0?'tied with':'lost to')+' <b>'+rsEsc(c.from)+'</b> ('+s+' vs '+c.fs+')'):'',notes:rcap?[rcap]:[],btn:rsBtn2});
 $('#again').style.display='none';$('#nextB').style.display=$('#mapB').style.display='none';burst(beat?['🏆','🎉','✨','🪙']:['⚔️','✨'],30);stack.push('s-end');show('s-end');rsAfter('chal',bo,ao)}}
function chalHash(){if(!/^#ch=/i.test(location.hash))return;const c=chalParse(location.hash);history.replaceState(null,'',location.pathname+location.search);if(c)setTimeout(()=>toast('🤝 <b>Challenges are retired</b><br><small>Play live in Clash Online instead.</small>'),1300)}
chalHash();addEventListener('hashchange',chalHash);

// ---- v16: the House (kids as Greek/Roman/Egyptian champions) ----
ACH.house=['👑','HOUSE OF HEROES','Win a match against all eight champions of the House'];
const KIDS=[['ASANTE','ASANTIUS','Roman','The Unbroken Shield','ASANT','🛡️'],['ELIJAH','ELIJAHOS','Greek','Sun-Runner','ELIJA','☀️'],['IMRAN','IMRANDROS','Greek','Lord of Ships','IMRAN','⚓'],['CHRISTINE','CHRISTINEA','Roman','Empress of the Edict','CHRISTIN','👑'],
 ['KIRABO','KIRABOTEP','Egyptian','Pharaoh of the Golden Dune','KIRAB','🏺'],['SHANITA','SHANITARI','Egyptian','Queen of the Nile','SHANIT','🪷'],['MARIAM','MARIAMNE','Greek','Queen of Strategy','MARIAM','♟️'],['NANA','NANAIA','Greek','Star of the Arena','NANA','⭐']];
function kidSpots(r){const rg=CAMP.filter(R=>R.gen.n.includes(r)||R.nodes.some(x=>x[3].includes(r))).map(R=>R.n[0]+R.n.slice(1).toLowerCase()),o=[...rg];if(Object.values(GENS).some(g=>g.n.includes(r)))o.push('Quick match');if(DUEL.some(d=>d[0].includes(r)))o.push('Number Duel');return o.join(' · ')}
function houseUI(){const n=Object.keys(PRO.hk||{}).length;$('#houseList').innerHTML=`<div class="card" style="margin:0;text-align:center"><b>🌿 ${n} / ${KIDS.length} laurels</b></div>`+KIDS.map((k,i)=>{const W=WID&&WORLDS[WID]||{},nm=lexStr(k[1]),real=nm.toLowerCase()===k[0].toLowerCase(),lab=W.kt?(real?'real name of '+k[0]:W.cul+' of '+k[0]):k[2]+' form of '+k[0],ti=W.kt?W.kt[i]:k[3];return `<div class="card" style="margin:0;display:flex;gap:10px;align-items:center"><span style="font-size:1.8rem">${k[5]}</span><div style="flex:1"><b>${nm}</b> <small>· ${lab}</small><br><small>${ti}</small><br><small style="opacity:.75">${lexStr(kidSpots(k[4]))}</small></div><span style="font-size:1.5rem">${PRO.hk[k[1]]?'🌿':'🔒'}</span></div>`}).join('')}
function houseMark(win){if(!win||!G||G.mode!=='AI')return;const n=(G.opp||'').toUpperCase(),k=KIDS.find(x=>n.includes(x[4]));if(!k||PRO.hk[k[1]])return;PRO.hk[k[1]]=1;LS.set('ms_pro',PRO);
 setTimeout(()=>toast(`🌿 <b>${k[1]}</b> bows to you<br><small>Laurel earned · ${Object.keys(PRO.hk).length}/${KIDS.length}</small>`),1800);if(Object.keys(PRO.hk).length>=KIDS.length)setTimeout(()=>unlock('house'),4800)}
$('#houseBtn').onclick=()=>{sfx('click');houseUI();go('s-house')};
// ---- setup wiring ----
let setup={mode:'AI',d:'Medium',k:'Calculator',lastOpts:null};
const PLAYSVG='<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M8.5 5.2l10 6.8-10 6.8z" fill="currentColor"/></svg>';
const MI={Quick:['Quick Match','⚔️','First to 30 · 20s per guess'],Standard:['Campaign','🏛️','First to 60 · then Kiraxo'],War:['Conquest','🦅','First to 100 · then Kiraxo'],Endless:['Eternal','♾️','10 rounds · highest score wins'],Sudden:['Last Stand','💀','First to 3 · sudden death']};
$('#matches').innerHTML=Object.keys(MATCH).filter(k=>k!=='Camp').map(k=>`<button class="bm-battle" data-m="${k}"><div class="bm-bi">${MI[k][1]}</div><div><div class="bm-bn">${MI[k][0]}</div><div class="bm-bt">${MI[k][2]}</div></div><div class="bm-bd"><em data-rw="${k}"></em></div><span class="bm-play">${PLAYSVG}</span></button>`).join('');
function rwPrev(){$$('[data-rw]').forEach(e=>e.textContent=`×${rwx(setup.d,e.dataset.rw).toFixed(1)} coins & XP`);wgUI()}
const selIn=(attr,val)=>$$(`[${attr}]`).forEach(x=>x.classList.toggle('sel',x.getAttribute(attr)===val));
$('#play').onclick=()=>{play('theme');gate('s-mode')};
$$('[data-mode]').forEach(b=>b.onclick=()=>{setup.mode=b.dataset.mode;sfx('click');$('#f2').style.display=setup.mode==='PVP'?'':'none';$('#f1t').textContent=setup.mode==='PVP'?'⚔️ Player 1':'⚔️ Your warrior';$('#n1').value=S.n1;$('#n2').value=S.n2;
 $('#n1').placeholder=setup.mode==='PVP'?'PLAYER 1':'YOUR NAME';$('#styleBox').style.display=setup.mode==='PVP'?'none':'contents';go('s-name')});
$('#nameOk').onclick=()=>{wgUI();S.n1=$('#n1').value.trim().toUpperCase();S.n2=$('#n2').value.trim().toUpperCase();save();sfx('click');go('s-diff')};
$$('[data-d]').forEach(b=>b.onclick=()=>{setup.d=b.dataset.d;selIn('data-d',setup.d);sfx('click');rwPrev()});
$$('[data-k]').forEach(b=>b.onclick=()=>{setup.k=b.dataset.k;selIn('data-k',setup.k);sfx('click')});
selIn('data-d','Medium');selIn('data-k','Calculator');rwPrev();genUI();
function launch(){const o=setup.lastOpts;if(!o){try{home()}catch(e){}return false}if(o.cf&&o.cf.wm&&window.__hp){if(window.__hp.left()<=0){window.__hp.ask(()=>launch());return false}window.__hp.use()}if(o.cf&&!o.cf.gr&&!o.cf.ev){if(cqLeft()<=0){cqAsk(()=>launch());return false}cqUse()}if(o.w&&PRO.gold<o.w){o.w=wsList().slice().reverse().find(x=>x>0&&x<=PRO.gold)||0;if(!o.w){o.wb=[];o.wi=0}toast('🎲 Wager lowered to '+o.w+' 💰')}newGame(o);stack=stack.filter(x=>x!=='s-end'&&x!=='s-game');go('s-game')}
$$('[data-m]').forEach(b=>b.onclick=()=>{sfx('click');const pvp=setup.mode==='PVP';
 setup.lastOpts={mode:setup.mode,d:setup.d,m:b.dataset.m,pers:setup.k,names:[S.n1||(pvp?'PLAYER 1':'LEGIONARY'),pvp?(S.n2||'PLAYER 2'):GENS[setup.k].n],gen:pvp?'':setup.k,w:pvp?0:(setup.w||0),wb:pvp?[]:(setup.wb||[]).slice(),wi:pvp?0:(setup.wi?1:0)};launch()});
$('#again').onclick=launch;$('#home').onclick=home;
// ---- v11: quests, daily chest, rank rewards ----
const QD=[['d30','Clear 3 Endless Tower floors','tfloor',3,55,30],['d31','Clear 6 Endless Tower floors','tfloor',6,95,50,{'x:SCAN':1}],['d32','Play 2 world games','tm',2,45,25],['d34','Land 2 critical hits','crit',2,50,30],['d36','Land 2 boss criticals','layer',2,45,25],['d38','Win a Hard match','hardwin',1,70,40],['d40','Reach a 3-win combo','combo',3,40,25],['d41','Hit 5 blazing-hot guesses','blaze',5,55,30],['d19','Play a Colosseum run','evrun',1,40,25],['d20','Solve the Riddle Scroll','riddle',1,40,25],['d1','Win 3 rounds','round',3,30,20],['d2','Hit the number on the first try','first',2,40,25,{'x:FOCUS':1}],['d3','Win a VS match','win',1,50,30],['d4','Play 2 VS matches','match',2,30,20],['d5','Land a critical hit','crit',1,35,20],['d6','Reach a 3-win combo','combo',3,45,25],['d7','Win a match without powers','clean',1,70,40,{head:1}],['d8','Land 2 boss criticals','layer',2,50,30],
 ['d9','Win a Conquest Map battle','conq',1,60,35,{'x:SCAN':1}],['d10','Play a Mini Game','mini',1,35,20],['d11','Finish the Daily Strike','daily',1,45,25,{head:1}],['d12','Win a wagered match','wager',1,60,30],['d13','Hit 3 blazing-hot guesses','blaze',3,40,25],['d14','Win 5 rounds','round',5,55,30,{time:1}],['d15','Visit the market and buy something','buy',1,20,15],['d16','Land 4 boss criticals','layer',4,70,40,{'x:SHIELD':1}],['d17','Win 2 VS matches','win',2,70,40,{time:1}],['d18','Reach a 4-win combo','combo',4,60,35,{'x:RISK':1}],
 ['d20','Win 2 Conquest Map battles','conq',2,85,50,{'x:SCAN':1}],['d21','Play 3 Mini Games','mini',3,60,35,{'x:FOCUS':1}],['d22','Win 8 rounds','round',8,70,40,{head:1}],['d23','Hit the number on the first try 4 times','first',4,60,35,{'x:SHIELD':1}],
 ['d24','Land 2 critical hits','crit',2,55,30],['d25','Hit 6 blazing-hot guesses','blaze',6,60,35,{time:1}],['d26','Win 2 matches without powers','clean',2,110,60,{head:1}],['d27','Win 2 wagered matches','wager',2,90,50],
 ['d28','Defeat the Boss Phase','boss',1,80,45,{'x:RISK':1}],['d29','Score 150+ in one Colosseum run','evhi',150,70,40],['d30','Play 4 VS matches','match',4,55,30],['d31','Reach a 5-win combo','combo',5,80,45,{phx:1}],
 ['d32','Land 6 boss criticals','layer',6,90,50,{'x:SHIELD':1}],['d33','Play 2 Colosseum runs','evrun',2,60,35],['d34','Win 3 VS matches','win',3,100,55,{time:1}],['d35','Buy 2 things at the market','buy',2,40,25]];
const QW=[['w30','Clear 25 Endless Tower floors','tfloor',25,340,160,{'x:SCAN':2}],['w31','Clear 50 Endless Tower floors','tfloor',50,520,240,{tome:1}],['w32','Play 6 world games','tm',6,260,120],['w33','Land 10 critical hits','crit',10,320,150],['w34','Solve 3 Riddle Scrolls','riddle',3,300,140],['w35','Win 5 Hard matches','hardwin',5,420,200,{att:1}],['w36','Reach an 8-win combo','combo',8,380,180,{phx:1}],['w37','Land 20 boss criticals','layer',20,380,180],['w17','Score 300+ in one Colosseum run','evhi',300,320,150,{tome:1}],['w1','Win 5 VS matches','win',5,200,100,{pack:1}],['w2','Win 25 rounds','round',25,180,90,{'x:FOCUS':1}],['w3','Defeat Kiraxo in the Boss Phase twice','boss',2,300,150,{bane:1}],['w4','Win an Imperator-difficulty match','hardwin',1,250,120,{tome:1}],['w5','Hit 10 numbers on the first try','first',10,220,110,{att:1}],
 ['w6','Win 6 Conquest Map battles','conq',6,350,160,{pack:1,'x:SCAN':1}],['w7','Play 8 Mini Games','mini',8,260,120,{'x:SCAN':2}],['w8','Finish 4 Daily Strikes','daily',4,300,140,{tome:1}],['w9','Win 3 wagered matches','wager',3,320,150,{mag:1}],['w10','Land 5 critical hits','crit',5,230,110,{bane:1}],['w11','Reach a 6-win combo','combo',6,280,130,{phx:1}],['w12','Win 3 matches without powers','clean',3,350,170,{att:1,head:1}],['w13','Land 12 boss criticals','layer',12,330,150,{'x:SHIELD':2}],['w14','Win 40 rounds','round',40,300,140,{pack:1}],['w15','Buy 3 things in the market','buy',3,200,90,{head:2}],['w16','Hit 15 blazing-hot guesses','blaze',15,260,120,{'x:FOCUS':2}],
 ['w18','Win 10 VS matches','win',10,380,180,{pack:1}],['w19','Win 60 rounds','round',60,400,190,{tome:1}],['w20','Win 10 Conquest Map battles','conq',10,500,230,{pack:1,'x:SCAN':2}],['w21','Defeat Kiraxo in the Boss Phase 4 times','boss',4,520,240,{bane:2}],
 ['w22','Hit 20 numbers on the first try','first',20,400,190,{att:1}],['w23','Play 12 Mini Games','mini',12,380,170,{'x:FOCUS':2}],['w24','Finish 6 Daily Strikes','daily',6,420,200,{tome:1}],['w25','Win 5 wagered matches','wager',5,460,210,{mag:1}],
 ['w26','Land 10 critical hits','crit',10,400,190,{bane:1}],['w27','Reach an 8-win combo','combo',8,450,210,{phx:1}],['w28','Win 5 matches without powers','clean',5,520,250,{att:1,head:2}],['w29','Land 20 boss criticals','layer',20,480,220,{'x:SHIELD':3}],
 ['w30','Score 500+ in one Colosseum run','evhi',500,480,230,{tome:1}],['w31','Win 2 Imperator-difficulty matches','hardwin',2,480,220,{mag:1}],['w32','Play 10 Colosseum runs','evrun',10,420,200,{pack:1}],['w33','Hit 25 blazing-hot guesses','blaze',25,400,190,{'x:FOCUS':3}]];

// ---- v43: themed quests (one daily + one weekly per world, plus world-flavoured rewards) ----
const TN={roman:'Rome',buganda:'Buganda',cyber:'the Neon Grid',samurai:"the Shogun's Realm",ice:'the Frostlands',gold:'Golden Sands',astral:'the Astral Dominion',atlantis:'the Deep',elementa:'the Crystal Lab',jungle:'the Jungle'};
function TQ(){const w=TW,N=TN[w],G=TG[w],E=x=>'w:'+w+':'+x,I=(...a)=>'T'+w+a[0];
 return{d:[[I('d1'),`${G.e} Win a Conquest Map battle in ${N}`,E('conq'),1,60,35,{'x:SCAN':1}],[I('d2'),`${G.e} Play ${G.n}`,E('tm'),1,45,25,{head:1}],[I('d3'),`${G.e} Win 3 rounds in ${N}`,E('round'),3,45,25,{'x:FOCUS':1}],[I('d4'),`${G.e} Score 80+ in ${G.n}`,E('tms'),80,55,30,{time:1}],[I('d5'),`${G.e} Hit the number first try in ${N}`,E('first'),2,50,28,{'x:FOCUS':1}],[I('d6'),`${G.e} Land a critical hit in ${N}`,E('crit'),1,45,25,{head:1}],[I('d7'),`${G.e} Win a VS match in ${N}`,E('win'),1,60,35,{'x:SHIELD':1}],[I('d8'),`${G.e} Hit 3 blazing-hot guesses in ${N}`,E('blaze'),3,45,25,{time:1}]],
 w:[[I('w1'),`${G.e} Win 4 Conquest Map battles in ${N}`,E('conq'),4,320,160,{pack:1,'x:SCAN':1}],[I('w2'),`${G.e} Score 200+ in ${G.n}`,E('tms'),200,360,170,{tome:1}],[I('w3'),`${G.e} Win 3 VS matches in ${N}`,E('win'),3,300,150,{mag:1}],[I('w4'),`${G.e} Play ${G.n} 5 times`,E('tm'),5,280,130,{bane:1,'x:SHIELD':1}],[I('w5'),`${G.e} Win 20 rounds in ${N}`,E('round'),20,340,160,{pack:1}],[I('w6'),`${G.e} Hit 8 numbers first try in ${N}`,E('first'),8,300,150,{att:1}],[I('w7'),`${G.e} Land 8 boss criticals in ${N}`,E('layer'),8,330,160,{'x:SHIELD':2}],[I('w8'),`${G.e} Win 2 matches without powers in ${N}`,E('clean'),2,360,170,{mag:1}]]}}
function tqFix(){let c=0;const T=TQ(),swap=(arr,pool,sd)=>{if(arr.some(q=>q.id[0]==='T'&&q.id.startsWith('T'+TW)))return;const i=arr.map((q,k)=>k).reverse().find(k=>!arr[k].p&&!arr[k].cl);if(i==null)return;const[id,n,e,t,cc,x,it]=pool[Math.floor(mul(seed(sd))()*pool.length)];arr[i]={id,n,e,t,c:cc,x,it,p:0,cl:0};c=1};
 if(PRO.q.d&&!PRO.q.d.some(q=>q.id.startsWith('T')))swap(PRO.q.d,T.d,'tqd'+today());
 if(PRO.q.w&&!PRO.q.w.some(q=>q.id.startsWith('T')))swap(PRO.q.w,T.w,'tqw'+Math.floor((Date.now()/864e5+3)/7));return c}
const SW={d:{c:130,x:80,inv:{pack:1,'s:DIRECTION':1}},w:{c:600,x:300,inv:{tome:1,mag:1,bane:1,'s:DIGIT':1}}};SW.d.c=cx(SW.d.c);SW.w.c=cx(SW.w.c);
const CHEST=[{c:25},{c:35},{c:50,inv:{'x:SCAN':1}},{c:60},{c:80,inv:{time:1}},{c:100,inv:{pack:1}},{c:150,inv:{phx:1,bane:1}}].map(x=>({...x,c:cx(x.c)}));
const RR={1:{c:60,inv:{'x:SCAN':1,'s:DIRECTION':1}},2:{c:100,inv:{pack:1}},3:{c:160,inv:{head:1,'x:FOCUS':1,'s:RANGE':1}},4:{c:220,inv:{phx:1,'x:SHIELD':1}},5:{c:300,own:['ps:hoplite'],inv:{time:1}},
 6:{c:400,own:['ps:gladiator'],inv:{tome:1,'s:PROPERTY':1}},7:{c:500,inv:{att:1,time:2,mag:1}},8:{c:650,own:['ps:praetorian'],inv:{bane:2}},9:{c:800,own:['ps:k_dragon'],inv:{tome:1,'x:SCAN':2,'s:DIGIT':1}},
 10:{c:1000,own:['ps:pharaoh'],inv:{mag:1,bane:2,'x:SHIELD':2}},11:{c:1300,own:['th:imperial','ps:titan'],inv:{phx:2,pack:2}},12:{c:2000,own:['ps:imperator','ps:laurel','th:tyrian'],inv:{mag:2,tome:2,bane:2,pack:2}}};Object.values(RR).forEach(x=>x.c=cx(x.c));
const nmOf=k=>{const it=SHOP.find(x=>x[0]===k);return it?it[1]+' '+it[2]:k};
function grant(r){PRO.gold+=r.c||0;const t=[`💰 ${r.c||0}`];for(const k in r.inv||{}){PRO.inv[k]=(PRO.inv[k]||0)+r.inv[k];t.push(`${r.inv[k]}× ${nmOf(k)}`)}(r.own||[]).forEach(k=>{PRO.own[k]=1;t.push('NEW: '+nmOf(k))});if(r.x)PRO.xp+=r.x;LS.set('ms_pro',PRO);return t.join(' · ')}
function qInit(){PRO.q=PRO.q||{};const dk=today(),wk=String(Math.floor((Date.now()/864e5+3)/7));let ch=0;
 const draw=(pool,n,sd)=>{const r=mul(seed(sd)),p=[...pool],o=[];while(o.length<n){const[id,nme,e,t,c,x,it]=p.splice(Math.floor(r()*p.length),1)[0];o.push({id,n:nme,e,t,c,x,it,p:0,cl:0})}return o};
 if(PRO.q.dk!==dk){PRO.q.d=draw(QD,5,'qd'+dk).concat(draw(TQ().d,1,'tqd'+dk));PRO.q.dk=dk;PRO.q.sd=0;ch=1}
 if(PRO.q.wk!==wk){PRO.q.w=draw(QW,4,'qw'+wk).concat(draw(TQ().w,1,'tqw'+wk));PRO.q.wk=wk;PRO.q.sw=0;ch=1}
 if(!PRO.q.w.some(q=>q.id==='wev')){PRO.q.w.push({id:'wev',n:'Play 6 Colosseum runs',e:'evrun',t:6,c:cx(300),x:140,it:{pack:1},p:0,cl:0});PRO.q.sw=PRO.q.sw&&PRO.q.w.every(q=>q.cl)?PRO.q.sw:0;ch=1}
 const _ex=(a,pool,sd)=>{const ex=pool.filter(z=>!a.some(q=>q.id===z[0])),[id,nme,e,t,c,x,it]=ex[Math.floor(mul(seed(sd))()*ex.length)];a.push({id,n:nme,e,t,c,x,it,p:0,cl:0});ch=1};
 if(PRO.q.d.length<6&&!PRO.q.sd)_ex(PRO.q.d,QD,'qx'+dk);if(PRO.q.w.length<6&&!PRO.q.sw)_ex(PRO.q.w,QW,'qxw'+wk);
 if(tqFix())ch=1;{const fi=PRO.q.d.findIndex(q=>q.id==='fotd');if(fi>=0){PRO.q.d.splice(fi,1);ch=1}}/* v1.9.46: Fact of the Day is no longer a quest; it lives on the home screen beside Aris. Old saves drop the leftover quest here. */if(ch)LS.set('ms_pro',PRO)}
function qEach(f){qInit();[...PRO.q.d,...PRO.q.w].forEach(q=>{if(!q.cl&&q.p<q.t)f(q)})}
function qDone(q){if(q.p>=q.t){toast(`📜 <b>QUEST COMPLETE</b><br><small>${q.n} — claim it in Quests</small>`);qBadge()}}
function qEv(e,n=1){qEach(q=>{if(q.e===e){q.p=Math.min(q.t,q.p+n);qDone(q)}});LS.set('ms_pro',PRO)}
var _qEv=qEv;qEv=function(e,n=1){_qEv(e,n);_qEv('w:'+TW+':'+e,n)};
function qMax(e,v){qEach(q=>{if(q.e===e&&v>q.p){q.p=Math.min(q.t,v);qDone(q)}});LS.set('ms_pro',PRO)}
function qCount(){qInit();return[...PRO.q.d,...PRO.q.w].filter(q=>q.p>=q.t&&!q.cl).length+Object.keys(RR).filter(i=>rk()>=i&&!PRO.rr[i]).length+(pr()>(PRO.pc||0)?1:0)+['d','w'].filter(k=>PRO.q[k].every(q=>q.cl)&&!PRO.q['s'+k]).length+lgReady()}
/* v169: LEGACY GOALS. Endless ladders: each goal tracks a lifetime stat (PRO.lg: c counts, m bests, t claimed tiers). When you claim one, the next target appears (rising), so a long-time player always has something to chase. Counts come from the quest event bus (qEv/qMax), so any new qEv('name') can get a goal. Tune: LGT (ladders), lgRew (rewards). */
var LGT=[
 {id:'rd',ic:'🎯',k:'c',e:'round',a:[20,50,100,200,350,500,750,1000],l:n=>`Win ${n} rounds`},
 {id:'ft',ic:'🎲',k:'c',e:'first',a:[3,10,25,50,100,200],l:n=>`Hit the secret on the first try ${n} times`},
 {id:'vs',ic:'⚔️',k:'c',e:'win',a:[3,10,25,50,100,200],l:n=>`Win ${n} VS matches`},
 {id:'hw',ic:'🔥',k:'c',e:'hardwin',a:[1,5,15,30,60,100],l:n=>`Win ${n} Hard matches`},
 {id:'bs',ic:'👹',k:'c',e:'boss',a:[1,3,6,10,20,35],l:n=>`Defeat Kiraxo in the Boss Phase ${n} time${n>1?'s':''}`},
 {id:'ly',ic:'🛡️',k:'c',e:'layer',a:[10,30,75,150,300,500],l:n=>`Land ${n} boss criticals`},
 {id:'bz',ic:'☄️',k:'c',e:'blaze',a:[10,30,75,150,300,500],l:n=>`Hit ${n} blazing-hot guesses`},
 {id:'cr',ic:'💥',k:'c',e:'crit',a:[3,10,25,50,100,200],l:n=>`Land ${n} critical hits`},
 {id:'cb',ic:'🔗',k:'m',e:'combo',a:[3,5,7,10,12,15,20],l:n=>`Reach a ${n}-win combo`},
 {id:'cq',ic:'🗺️',k:'c',e:'conq',a:[3,8,15,30,50,80,120],l:n=>`Win ${n} Conquest battles`},
 {id:'dy',ic:'📅',k:'c',e:'daily',a:[3,7,14,30,50,100],l:n=>`Finish ${n} Daily Strikes`},
 {id:'sk',ic:'🔥',k:'f',f:()=>{const g=LG();g.m.streak=Math.max(g.m.streak||0,(PRO.dl===today()||PRO.dl===ydy())?PRO.ds:0);return g.m.streak},a:[3,7,14,30,60,100,200,365],l:n=>`Reach a ${n}-day Daily Strike streak`},
 {id:'mn',ic:'🎮',k:'c',e:'mini',a:[5,15,30,60,100,200],l:n=>`Play ${n} mini game runs`},
 {id:'tm',ic:'🌍',k:'c',e:'tm',a:[5,15,30,60,100,200],l:n=>`Play ${n} world games`},
 {id:'tf',ic:'🗼',k:'c',e:'tfloor',a:[10,30,60,120,250,500],l:n=>`Clear ${n} Endless Tower floors`},
 {id:'tb',ic:'🏔️',k:'f',f:()=>Math.max((PRO.mg.tower&&PRO.mg.tower.f)||0,(PRO.twc&&PRO.twc.f)||0),a:[5,10,15,20,30,40,50,75,100,150,200],l:n=>`Reach floor ${n} of the Endless Tower`},
 {id:'rl',ic:'📜',k:'c',e:'riddle',a:[1,5,15,30,60,100],l:n=>`Solve ${n} Riddle Scrolls`},
 {id:'ev',ic:'🏟️',k:'c',e:'evrun',a:[3,7,15,30,60,100],l:n=>`Play ${n} Colosseum runs`},
 {id:'by',ic:'🏺',k:'c',e:'buy',a:[3,10,25,50,100],l:n=>`Buy ${n} things in the market`}
];
function LG(){if(!PRO.lg){const mp=Object.values(PRO.mg||{}).reduce((a,x)=>a+(x.p||0),0),cp=Object.values(PRO.cp||{}).filter(v=>v>0).length;PRO.lg={c:{mini:mp,conq:cp},m:{},t:{}}}return PRO.lg}
{const _a=qEv;qEv=function(e,n){try{if(typeof e==='string'&&e.indexOf('w:')!==0){const c=LG().c;c[e]=(c[e]||0)+(n===undefined?1:n)}}catch(x){}return _a.apply(this,arguments)}}
{const _b=qMax;qMax=function(e,v){try{const m=LG().m;if(v>(m[e]||0))m[e]=v}catch(x){}return _b.apply(this,arguments)}}
function lgTg(T,i){const a=T.a;return i<a.length?a[i]:a[a.length-1]+Math.round(a[a.length-1]*.5)*(i-a.length+1)}
function lgVal(T){const g=LG();return T.k==='c'?(g.c[T.e]||0):T.k==='m'?(g.m[T.e]||0):T.f()}
function lgRew(i){return{c:cx(Math.round(50+35*i+1.5*i*i)),x:25+12*i,inv:i%3===2?{pack:1}:i%5===4?{tome:1}:{},g:i%10===9?3:i%5===4?1:0}}
function lgRows(){const g=LG();return LGT.map(T=>{const i=g.t[T.id]||0,tg=lgTg(T,i),v=lgVal(T);return{T,i,tg,v,ok:v>=tg,p:Math.min(1,v/tg)}}).sort((a,b)=>(b.ok-a.ok)||(b.p-a.p))}
function lgReady(){try{return lgRows().filter(r=>r.ok).length}catch(e){return 0}}
function lgClaim(id){const T=LGT.find(t=>t.id===id),g=LG(),i=g.t[id]||0;if(!T||lgVal(T)<lgTg(T,i))return null;const r=lgRew(i);g.t[id]=i+1;let t=grant({c:r.c,x:r.x,inv:r.inv});if(r.g){gems(r.g,'Legacy goal');t+=` · 💎 ${r.g}`}LS.set('ms_pro',PRO);return t}
function lgClaimAll(){let n=0,k=0,again=true;while(again&&k++<300){again=false;LGT.forEach(T=>{if(lgClaim(T.id)!==null){n++;again=true}})}return n}
function lgCard(r){const R=lgRew(r.i),t=[`💰 ${R.c}`,`${R.x} XP`,...Object.entries(R.inv).map(([k,n])=>n+'× '+nmOf(k)),...(R.g?[`💎 ${R.g}`]:[])].join(' · ');return `<div class="card qr ${r.ok?'qrdy':''}" style="margin:0;display:flex;align-items:center;gap:10px"><span style="font-size:1.6rem">${r.T.ic}</span><div style="flex:1"><b>${r.T.l(r.tg)}</b><br><small>${t}</small><div class="qb"><i style="width:${r.p*100}%"></i></div><small>${Math.min(r.v,r.tg)}/${r.tg} · Goal ${r.i+1}</small></div><button data-lg="${r.T.id}" style="min-width:84px;padding:8px" ${r.ok?'':'disabled'}>${r.ok?'CLAIM':'…'}</button></div>`}
function lgSec(){const rs=lgRows(),rd=rs.filter(r=>r.ok),pr=rs.filter(r=>!r.ok),done=Object.values(LG().t).reduce((a,b)=>a+b,0);
 const body=(rd.length>1?`<button class="bm-btn bm-center" data-lga="1" style="width:100%">🎁 CLAIM ALL (${rd.length})</button>`:'')+rd.map(lgCard).join('')+pr.slice(0,4).map(lgCard).join('')+(pr.length>4?`<details class="qdet"><summary>🏅 More goals (${pr.length-4})</summary><div class="qdin">${pr.slice(4).map(lgCard).join('')}</div></details>`:'');
 return mgSec('🏅','Legacy Goals','Endless targets. Claim one and the next, bigger one appears.',rd.length?rd.length+' ready':done+' claimed',body)}
$('#qList').addEventListener('click',e=>{const a=e.target.closest('[data-lg]'),b=e.target.closest('[data-lga]');if(!a&&!b)return;if(a&&a.disabled)return;let t;if(b){const n=lgClaimAll();if(!n)return;t=n+' goals claimed'}else{t=lgClaim(a.dataset.lg);if(t===null)return}toast('🏅 <b>LEGACY GOAL</b><br><small>'+t+'</small>');burst(['🪙','✨','🏅'],24);tone(780,.12,'triangle');LS.set('ms_pro',PRO);qUI();profUI();qBadge()});
function qBadge(){const b=$('#questBtn');if(!b)return;const n=qCount();b.innerHTML=`<i class="ti">📜</i><span>QUESTS</span>`+(n?`<em class="bd" style="font-style:normal">${n}</em>`:'')}
function qUI(){qInit();const row=(q,id)=>{const done=q.p>=q.t;return `<div class="card qr ${q.cl?'qcl':done?'qrdy':''}" style="margin:0;display:flex;align-items:center;gap:10px"><div style="flex:1"><b>${q.n}</b><br><small>💰 ${q.c} · ${q.x} XP${q.it?' · '+Object.entries(q.it).map(([k,n])=>n+'× '+nmOf(k)).join(', '):''}</small><div class="qb"><i style="width:${q.p/q.t*100}%"></i></div><small>${q.p}/${q.t}</small></div><button data-qc="${id}" style="min-width:84px;padding:8px" ${done&&!q.cl?'':'disabled'}>${q.cl?'✓':done?'CLAIM':'…'}</button></div>`};
 const rrow=i=>{const ok=rk()>=i,cl=PRO.rr[i],r=RR[i],t=[`💰 ${r.c}`,...Object.entries(r.inv||{}).map(([k,n])=>`${n}× ${nmOf(k)}`),...(r.own||[]).map(nmOf)].join(' · ');return `<div class="card qr ${cl?'qcl':ok?'qrdy':''}" style="margin:0;display:flex;align-items:center;gap:10px"><div style="flex:1"><b>${RANKS[i][0]}</b><br><small>${t}</small>${i>=10&&!ok&&TRI(i)?`<br><small>🎖️ Trial: ${TRI(i).d} (${TRI(i).p})</small>`:''}</div><button data-rc="${i}" style="min-width:84px;padding:8px" ${ok&&!cl?'':'disabled'}>${cl?'✓':ok?'CLAIM':'🔒'}</button></div>`};
 const sweep=k=>{const ok=PRO.q[k].every(q=>q.cl),cl=PRO.q['s'+k],r=SW[k],t=[`💰 ${r.c}`,`${r.x} XP`,...Object.entries(r.inv).map(([a,n])=>`${n}× ${nmOf(a)}`)].join(' · ');return `<div class="card qr ${cl?'qcl':ok?'qrdy':''}" style="margin:0;display:flex;align-items:center;gap:10px;border-color:var(--gold)"><div style="flex:1"><b>🌟 ${k==='d'?'DAILY':'WEEKLY'} SWEEP</b><br><small>Claim every ${k==='d'?'daily':'weekly'} quest · ${t}</small></div><button data-qs="${k}" style="min-width:84px;padding:8px" ${ok&&!cl?'':'disabled'}>${cl?'✓':ok?'CLAIM':'🔒'}</button></div>`};
 const stt=q=>q.cl?2:q.p>=q.t?0:1,ord=(arr,pre)=>arr.map((q,i)=>[q,i]).sort((x,y)=>stt(x[0])-stt(y[0])).map(([q,i])=>row(q,pre+i)).join(''),cnt=a=>a.filter(q=>q.cl).length,det=(t,h)=>`<details class="qdet"><summary>${t}</summary><div class="qdin">${h}</div></details>`;
 const rks=Object.keys(RR).map(Number),rcl=rks.filter(i=>PRO.rr[i]),rrdy=rks.filter(i=>!PRO.rr[i]&&rk()>=i),rlk=rks.filter(i=>!PRO.rr[i]&&rk()<i),swr=k=>PRO.q[k].every(q=>q.cl)&&!PRO.q['s'+k]?1:0;
 const D=PRO.q.d,W=PRO.q.w,ready=D.filter(q=>q.p>=q.t&&!q.cl).length+W.filter(q=>q.p>=q.t&&!q.cl).length+swr('d')+swr('w')+rrdy.length+lgReady();
 const sum=`<div class="mgov qsum"><div><b>${ready}</b><small>Ready to claim</small></div><div><b>${cnt(D)}/${D.length}</b><small>Daily</small></div><div><b>${cnt(W)}/${W.length}</b><small>Weekly</small></div></div>`;
 const rb=rrdy.map(rrow).join('')+rlk.slice(0,2).map(rrow).join('')+(rlk.length>2?det('🔒 Later ranks ('+(rlk.length-2)+')',rlk.slice(2).map(rrow).join('')):'')+(rcl.length?det('✓ Claimed ('+rcl.length+')',rcl.map(rrow).join('')):'')+prow();
 $('#qList').innerHTML=sum+mgSec('☀️','Daily','Resets at midnight. Ready quests come first.',cnt(D)+'/'+D.length+' claimed',ord(D,'d')+sweep('d'))+mgSec('🗓️','Weekly','Resets on Monday.',cnt(W)+'/'+W.length+' claimed',ord(W,'w')+sweep('w'))+lgSec()+mgSec('🎖️','Rank Rewards','Reach a rank, then claim its reward.',rcl.length+'/'+rks.length+' claimed',rb)}
$('#qList').onclick=e=>{const a=e.target.closest('[data-qc]'),b=e.target.closest('[data-rc]'),sw=e.target.closest('[data-qs]');
 if(a){const q=PRO.q[a.dataset.qc[0]==='d'?'d':'w'][+a.dataset.qc.slice(1)];if(!q||q.cl||q.p<q.t)return;q.cl=1;toast('✅ <b>QUEST REWARD</b><br><small>'+grant({c:q.c,x:q.x,inv:q.it})+` · ${q.x} XP</small>`)}
 else if(sw){const k=sw.dataset.qs;if(PRO.q['s'+k]||!PRO.q[k].every(q=>q.cl))return;PRO.q['s'+k]=1;gems(k==='d'?1:3,(k==='d'?'Daily':'Weekly')+' sweep');toast(`🌟 <b>${k==='d'?'DAILY':'WEEKLY'} SWEEP</b><br><small>${grant(SW[k])} · ${SW[k].x} XP</small>`)}
 else if(b){const i=+b.dataset.rc;if(PRO.rr[i]||rk()<i)return;PRO.rr[i]=1;toast(`🎖️ <b>${RANKS[i][0]} REWARD</b><br><small>${grant(RR[i])}</small>`)}else if(e.target.closest('[data-pc]')){const n=(PRO.pc||0)+1;if(pr()<n)return;PRO.pc=n;toast(`👑 <b>IMPERATOR ${rom(n)}</b><br><small>${grant({c:cx(1000+250*n),inv:{tome:1,pack:1}})}</small>`)}else return;
 burst(['🪙','✨','🎁'],24);tone(780,.12,'triangle');LS.set('ms_pro',PRO);qUI();profUI()};
$('#questBtn').onclick=()=>{sfx('click');qUI();go('s-quests')};
/* v189: the Daily Chest uses the realistic chest from Aris's Treasure Chest (window.kcChestSVG); the old emoji stays as a fallback */
function chestFace(o){const b=$('#chestBox');if(!b)return;if(window.kcChestSVG){b.innerHTML=window.kcChestSVG();b.classList.toggle('open',!!o)}else b.textContent=o?'✨':'🎁'}
let chestN=0,chestOpen=0;
function chestCheck(){if(PRO.lc.last===today())return;const s=PRO.lc.last===ydy()?PRO.lc.s+1:1;chestN=s;chestOpen=0;const day=(s-1)%7;
 $('#chestDays').innerHTML=CHEST.map((r,i)=>`<span style="padding:4px 7px;border:1px solid var(--gold);border-radius:6px;font-size:.75rem;${i<day?'opacity:.5;':''}${i===day?'background:#8e1b16;font-weight:bold':''}">${i<day?'✓':'D'+(i+1)}</span>`).join('');
 chestFace(0);$('#chestTxt').innerHTML=`Day ${day+1} of 7 · 🔥 ${s}-day streak<br><small>Tap the chest to open it!</small>`;$('#chestBtn').textContent='OPEN';$('#chest').classList.add('on')}
function chestAct(){if(chestOpen){$('#chest').classList.remove('on');profUI();return}
 chestOpen=1;const day=(chestN-1)%7,t=grant(CHEST[day]);PRO.lc={last:today(),s:chestN};LS.set('ms_pro',PRO);
 chestFace(1);$('#chestBox').classList.add('pop2');setTimeout(()=>$('#chestBox').classList.remove('pop2'),300);$('#chestTxt').innerHTML=`<b>${t}</b>${day===6?'<br><small>7-day streak complete — it starts over tomorrow!</small>':''}`;$('#chestBtn').textContent='COLLECT';burst(['🪙','✨','🎁'],30);sfx('powerup')}
$('#chestBox').onclick=$('#chestBtn').onclick=chestAct;
setTimeout(chestCheck,900);
lbShow();
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));

// ---- v30: first-time guided tour (replay from Settings) ----
(()=>{
const app=$('#app'),el=document.createElement('div');el.id='tour';
el.innerHTML='<div id="tSpot"></div><div id="tCard"><h3 id="tH"></h3><p id="tP"></p><div id="tDots"></div><div id="tBtns"><button id="tSkip">SKIP</button><button id="tNext" class="bm-cta">NEXT</button></div></div>';
app.appendChild(el);
const ST=[
 [null,'⚔️ WELCOME, LEGIONARY','Welcome to <b>MindStrike 2: Nexus</b>! The goal is simple: <b>Guess the secret number</b>. Every guess tells you <b>Higher or lower</b> and how <b>Hot or cold</b> you are. Fewer tries = more points. Let’s take a quick tour (20 seconds).'],
 ['#prof','🛡️ YOUR RANK CARD','This shows your <b>rank, XP, win streak and wins</b>. Win matches to earn XP, rank up, and unlock new modes and rewards.'],
 ['#mapBtn','🗺️ CONQUEST MAP','Fight through <b>eight regions, from Gaul to Rome</b>. Win battles to collect ⭐ stars and unlock the next region. Conquered lands can rise in rebellion, so come back to crush the rebels!'],
 ['#miniBtn','🎮 MINI GAMES','Special game modes that <b>Unlock as your rank grows</b>, each with its own best score.'],
 ['#dailyBtn','⚔️ ARENA TRIALS','<b>Your daily and weekly challenges.</b> Pick ☀️ <b>Daily Strike</b> (same numbers for everyone, build a 🔥 streak), 📜 <b>Riddle Scroll</b> (a daily logic puzzle) or 🏆 <b>Colosseum</b> (a world contest all week — 1 run a day (extra runs cost gems), your best run each day counts, climb the 🏆 leaderboard for rewards).'],
 ['#chalBtn','🤝 BATTLE FRIENDS','<b>Duel a friend live</b> from any network. Pick a mode to make a room and share the code, or paste a friend\'s code or invite link to join.'],
 ['#shopBtn','🛒 THE ARMORY','Spend the 💰 coins you win on <b>Gear, powers and daily market deals</b> to get stronger.'],
 ['#questBtn','📜 QUESTS','Complete deeds, then <b>claim coins and XP</b>. A red number means rewards are waiting for you.'],
 ['#play','🏛️ ENTER THE ARENA','Ready to fight? Tap here to play <b>against the Imperator (1 player)</b> or <b>2 players on one phone</b>.'],
 ['.sub2','🏆 HALL · ❓ HELP · ⚙️ SETTINGS','See the <b>Best scores</b>, read the <b>Full rules</b>, or open <b>Settings</b>.'],
 ['#setRow','⚙️ SETTINGS','Sound, timer and <b>Daily reminders</b> live here. You can <b>Replay this tutorial anytime</b> from Settings. Good luck, legionary! 🏆']];
let i=0;const $t=id=>el.querySelector(id);
function pos(){
 const st=ST[i],t=st[0]?$(t0()):null;
 function t0(){return st[0]}
 el.classList.toggle('mid',!t);
 const card=$t('#tCard'),sp=$t('#tSpot'),ar=app.getBoundingClientRect();
 if(!t){card.style.top='50%';card.style.bottom='auto';card.style.transform='translate(-50%,-50%)';return}
 card.style.transform='translateX(-50%)';
 const r=t.getBoundingClientRect(),pd=6;
 sp.style.cssText=`left:${r.left-ar.left-pd}px;top:${r.top-ar.top-pd}px;width:${r.width+pd*2}px;height:${r.height+pd*2}px`;
 const below=ar.bottom-r.bottom,above=r.top-ar.top;
 if(below>=above){card.style.top=Math.min(r.bottom-ar.top+16,ar.height-card.offsetHeight-8)+'px';card.style.bottom='auto'}
 else{card.style.top=Math.max(r.top-ar.top-16-card.offsetHeight,8)+'px';card.style.bottom='auto'}
}
function draw(){
 const st=ST[i];$t('#tH').textContent=st[1];$t('#tP').innerHTML=st[2];
 $t('#tDots').innerHTML=ST.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join('');
 $t('#tNext').textContent=i===ST.length-1?'LET’S GO!':i===0?'START TOUR':'NEXT';
 $t('#tSkip').style.display=i===ST.length-1?'none':'';
 const t=st[0]?$(st[0]):null;if(t)t.scrollIntoView({block:'center',behavior:'instant'});
 requestAnimationFrame(()=>requestAnimationFrame(pos));
 try{window.ARIS&&ARIS.tour(i,ST.length)}catch(e){}
}
function open(){i=0;app.classList.add('touring');el.classList.add('on');draw()}
function close(){el.classList.remove('on');app.classList.remove('touring');LS.set('ms_tour',1);const h=$('#s-home');h&&(h.scrollTop=0)}
$t('#tNext').onclick=()=>{try{sfx('click')}catch(e){}if(i>=ST.length-1)close();else{i++;draw()}};
$t('#tSkip').onclick=close;
addEventListener('resize',()=>{if(el.classList.contains('on'))draw()});
$('#tutBtn').onclick=()=>{try{sfx('click')}catch(e){}home();setTimeout(open,450)};
// auto-start once for brand-new players
addEventListener('load',()=>{if(LS.get('ms_tour',0)||PRO.m||PRO.xp)return;let n=0;const w=setInterval(()=>{if(++n>60||LS.get('ms_tour',0)){clearInterval(w);return}
 if($('#chest').classList.contains('on')||!$('#s-home').classList.contains('on'))return;clearInterval(w);open()},800)});
})();

// ---- v29: install help + daily reminders ----
(()=>{
const UA=navigator.userAgent,iOS=/iPhone|iPad|iPod/.test(UA)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),
 android=/Android/.test(UA),inApp=/FBAN|FBAV|Instagram|Line\/|musical_ly|TikTok|Bytedance|Snapchat|Twitter|MicroMessenger|; wv\)/i.test(UA),
 samsung=/SamsungBrowser/.test(UA),ffox=/Firefox|FxiOS/.test(UA),edge=/Edg|EdgA|EdgiOS/.test(UA),
 safari=/Safari/.test(UA)&&!/CriOS|FxiOS|EdgiOS|Chrome|Android/.test(UA),
 standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
let dp=null;const box=$('#inst');
const done=()=>LS.get('ms_inst',0);
const canNotify='Notification'in window&&'serviceWorker'in navigator;
function how(){
 if(inApp)return `<b>📲 Install MindStrike</b><br>You opened this inside another app. Tap <b>⋮ / ⋯</b> and choose <b>Open in browser</b> (Chrome${iOS?' or Safari':''}), then install from there.`;
 if(iOS)return safari?`<b>📲 Add MindStrike 2 Nexus to your Home Screen</b><br>Tap the <b>Share</b> button <b>⬆︎</b> at the bottom, scroll down and tap <b>Add to Home Screen</b>, then <b>Add</b>.`:`<b>📲 Add MindStrike 2 Nexus to your Home Screen</b><br>Tap the <b>Share</b> button <b>⬆︎</b>, then <b>Add to Home Screen</b>. If you can't see it, open this link in <b>Safari</b> first.`;
 if(samsung)return `<b>📲 Install MindStrike</b><br>Tap the <b>≡ menu</b>, then <b>Add page to</b> → <b>Home screen</b>.`;
 if(android)return ffox?`<b>📲 Install MindStrike</b><br>Tap <b>⋮</b>, then <b>Install</b> (or <b>Add to Home screen</b>).`:`<b>📲 Install MindStrike</b><br>Tap <b>⋮</b> at the top right, then <b>Install app</b> (or <b>Add to Home screen</b>).`;
 if(ffox||safari)return `<b>📲 Install MindStrike</b><br>For the full app experience open this link in <b>Chrome</b> or <b>Edge</b> and click the install icon in the address bar.`;
 return `<b>📲 Install MindStrike</b><br>Click the <b>install icon ⊕</b> in the address bar, or open the browser menu and choose <b>Install MindStrike</b>.`}
function paint(){
 if(!box)return;
 if(standalone()){LS.set('ms_inst',1);box.hidden=true;return}
 const showInst=!done(),showBell=canNotify&&Notification.permission==='default'&&!LS.get('ms_remx',0)&&!LS.get('ms_rem',0);
 if(!showInst&&!showBell){box.hidden=true;return}
 let h='';
 if(showInst){h+=`<button class="ix" id="instX" aria-label="Dismiss">✕</button>${how()}`+(dp?`<br><button class="ib2" id="instGo">INSTALL NOW</button>`:'')}
 if(showBell)h+=`<div class="${showInst?'bell':''}">🔔 Get a reminder when new <b>Daily Strike</b> numbers arrive.<br><button class="ib2" id="bellGo">TURN ON REMINDERS</button>${showInst?'':'<button class="ix" id="bellX" aria-label="Dismiss">✕</button>'}</div>`;
 box.innerHTML=h;box.hidden=false;
 const g=id=>box.querySelector(id);
 g('#instX')&&(g('#instX').onclick=()=>{LS.set('ms_inst',1);paint()});
 g('#bellX')&&(g('#bellX').onclick=()=>{LS.set('ms_remx',1);paint()});
 g('#instGo')&&(g('#instGo').onclick=async()=>{try{dp.prompt();const r=await dp.userChoice;if(r.outcome==='accepted')LS.set('ms_inst',1)}catch(e){}dp=null;paint()});
 g('#bellGo')&&(g('#bellGo').onclick=()=>remOn());
}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;paint()});
addEventListener('appinstalled',()=>{LS.set('ms_inst',1);dp=null;paint()});
matchMedia('(display-mode: standalone)').addEventListener&&matchMedia('(display-mode: standalone)').addEventListener('change',paint);
// reminders: a local notification from the service worker (needs the app installed on Android/Chrome; iOS needs the Home Screen app, iOS 16.4+)
async function syncMeta(){try{const c=await caches.open('ms-meta');await c.put('dl',new Response(PRO.dl||''))}catch(e){}}
async function remOn(){
 if(!canNotify){toast('🔔 This browser can’t show notifications');return}
 if(iOS&&!standalone()){toast('🔔 On iPhone, first add MindStrike to your Home Screen, then turn reminders on');return}
 let p=Notification.permission;if(p==='default')try{p=await Notification.requestPermission()}catch(e){}
 if(p!=='granted'){LS.set('ms_rem',0);toast('🔔 Reminders blocked — allow notifications in your browser settings');setUI&&setUI();paint();return}
 LS.set('ms_rem',1);
 try{const reg=await navigator.serviceWorker.ready;
  if('periodicSync'in reg)try{await reg.periodicSync.register('daily-numbers',{minInterval:12*36e5})}catch(e){}
  await syncMeta();
  reg.showNotification('MindStrike ⚔️',{body:'Reminders on! We’ll nudge you when new Daily Strike numbers arrive.',icon:'icons/icon-192.png',badge:'icons/icon-192.png',tag:'ms-on'})}catch(e){}
 toast('🔔 Daily Reminders On');setUI&&setUI();paint()}
async function remOff(){LS.set('ms_rem',0);try{const reg=await navigator.serviceWorker.ready;'periodicSync'in reg&&await reg.periodicSync.unregister('daily-numbers')}catch(e){}toast('🔕 Daily Reminders Off');setUI&&setUI();paint()}
window.remLabel=()=>!canNotify?'REMINDERS: N/A':(LS.get('ms_rem',0)&&Notification.permission==='granted')?'DAILY REMINDER: ON':'DAILY REMINDER: OFF';
$('#tRem').onclick=()=>{(LS.get('ms_rem',0)&&Notification.permission==='granted')?remOff():remOn()};
$('#tRem').textContent=remLabel();
const _su=setUI;setUI=function(){_su.apply(this,arguments);$('#tRem').textContent=remLabel()};
// when the player finishes the Daily, tell the worker so it won't nag
document.addEventListener('visibilitychange',()=>{if(document.hidden)syncMeta()});addEventListener('pagehide',syncMeta);
setInterval(syncMeta,60000);syncMeta();
addEventListener('load',()=>setTimeout(paint,1200));paint();
})();
