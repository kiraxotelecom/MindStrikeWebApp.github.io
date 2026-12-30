/* MindStrike 2 Nexus — WHAT'S NEW card (2.0.29).
   When the game loads a newer version than the player last saw (LS 'nx_ver'), a small card shows the version and its highlights
   (very short lines, big emoji, items pop in). Brand-new players (no XP yet) skip it. It waits until the home screen is free
   (no pop-up, duel or overlay open). Add each release's lines to NOTES (newest first). Console test: NXNEW.show() */
(function(){
const doc=document,KEY='nx_ver';
const NOTES={
 '2.0.37':[['🦋','Come back on 2 January for a surprise party!']],
 '2.0.36':[['🐉','Phone restarted in a dragon fight? The dragon waits for you']],
 '2.0.35':[['🪶','Boss fights use less phone memory'],['🐉','Dragons are much lighter, same look']],
 '2.0.34':[['🛠️','Boss fights are lighter: no more sudden white screen'],['⚔️','If your phone restarts the game, your boss waits for you']],
 '2.0.33':[['🎁','Beaten bosses send gifts! Look on the Conquest Map'],['🔥','Grey fire? Play Daily Strike to light it'],['👑','Win the Echo week, wear the crown everywhere']],
 '2.0.32':[['🐉','Dragon fights fixed: the new dragons always show']],
 '2.0.31':[['🐉','New dragons! Real chibi poses and faces'],['❄️','5 dragons: fire, frost, poison, magic, thunder'],['🏆','Weekly Champion! Every Daily Echo adds marks'],['💎','Top 3 each week win gems']],
 '2.0.30':[['🧠','Daily Echo: play again after noon, fixed!']],
 '2.0.29':[['🐉','Dragons roar and flap their wings'],['🧠','New Daily Echo? Tap PLAY NEW ECHO'],['✨','This card shows what is new']],
 '2.0.28':[['🐉','Dragon fights! Tower floor 25, 75, 125…'],['🗺️',"Find the Dragon's Lair on Frontier maps"],['⭐','Beat dragons to level them up in the Lair'],['🧠','Daily Echo every 12 hours']]};
const cmp=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++){if((x[i]||0)!==(y[i]||0))return (x[i]||0)-(y[i]||0)}return 0};
const ver=()=>window.APP_VER||'';
const ls={get:()=>{try{return localStorage.getItem(KEY)||''}catch(e){return ''}},set:v=>{try{localStorage.setItem(KEY,v)}catch(e){}}};
const xp=()=>{try{return Function('return PRO.xp||0')()}catch(e){return 0}};
function lines(seen){return Object.keys(NOTES).filter(v=>cmp(v,ver())<=0&&(!seen||cmp(v,seen)>0)).sort((a,b)=>cmp(b,a)).slice(0,2).flatMap(v=>NOTES[v])}
function busy(){const h=doc.getElementById('s-home');if(!h||!h.classList.contains('on'))return true;
 return !!doc.querySelector('.pop.on, #nxD.on, nd-intro, nx-lt, nx-bd, nx-lair, nx-drc, nx-new, nx-swrev, #wmTut.on, .tut.on, nx-tut')}
function show(L){L=L||lines('');if(!L.length)return;const old=doc.querySelector('nx-new');if(old)old.remove();const el=doc.createElement('nx-new');
 el.innerHTML=`<nx-newx><nx-newk>✨ NEW!</nx-newk><nx-newv>Version ${ver()}</nx-newv><ul>${L.slice(0,6).map((l,i)=>`<li style="--d:${(.25+i*.12).toFixed(2)}s"><i>${l[0]}</i><span>${l[1]}</span></li>`).join('')}</ul><button type="button">LET'S GO!</button></nx-newx>`;
 doc.body.appendChild(el);requestAnimationFrame(()=>el.classList.add('on'));try{window.NXMSFX&&NXMSFX.jingle?NXMSFX.jingle():Function("sfx('fanfare')")()}catch(e){}
 el.addEventListener('click',e=>{if(e.target===el||e.target.closest('button')){try{Function("sfx('click')")()}catch(x){}el.classList.remove('on');setTimeout(()=>el.remove(),250)}})}
function check(){const v=ver();if(!v)return;const seen=ls.get();if(seen&&cmp(v,seen)<=0)return;
 if(!seen&&!xp()){ls.set(v);return}
 const L=lines(seen);ls.set(v);if(!L.length)return;let n=0;const t=setInterval(()=>{if(++n>90){clearInterval(t);return}if(!busy()){clearInterval(t);show(L)}},1000)}
setTimeout(check,3000);
window.NXNEW={show:()=>show(),NOTES};
})();
