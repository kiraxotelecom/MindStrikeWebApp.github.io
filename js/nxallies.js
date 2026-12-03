/* MindStrike 2 Nexus — BATTLE ALLIES (2.0.11). Bought with coins in the Armory (🗡️ ALLIES tile). Characters are ones no world boss uses; stored in PRO.ally = {own:{id:1}, eq:id|''}.
   One ally fights at Aris's side in each Boss Duel and attacks on its own every 3rd turn (js/nxduel.js: allyMount / allyAct):
   it targets the monster when one is out (beating it outright when it is "strong against" it), otherwise it strikes the boss.
   Companions (js/nxcomp.js) give advice powers; allies fight. You can bring one of each. */
(function(){
const doc=document,P=()=>Function('return typeof PRO!=="undefined"?PRO:null')();
const ALLY=[
 {id:'nordic',e:'🪓',n:'THE NORDIC WARRIOR',gold:3000,key:'ally_nordic',fx:'blade',boss:12,strong:['zombie','troll','chomper','crus'],d:'A fearless warrior from the frozen north. Charges in and cuts down ground monsters.',vs:'Strong against: Zombie, Troll Guard, Big-Mouth, Crusader'},
 {id:'elf',e:'🏹',n:'THE ELF ARCHER',gold:3500,key:'ally_elf',fx:'arrows',boss:11,strong:['bats','bug','skel'],d:'A sharp-eyed archer. Shoots flying monsters out of the air.',vs:'Strong against: Bat Swarm, Blood Bug, Skeleton'},
 {id:'fairy',e:'🧚',n:'THE FAIRY',gold:4000,key:'minion_fairy1',fx:'magic',boss:8,heal:6,strong:['sprite','reaper','mage'],d:'A bright fairy. Her magic orb also heals Aris a little.',vs:'Strong against: Dark Sprite, Reaper · heals Aris every attack'},
 {id:'ranger',e:'🌿',n:'THE JUNGLE RANGER',gold:4500,key:'ally_ranger',fx:'arrows',boss:11,strong:['mino','zombie','reaper'],d:'A camouflaged hunter. Her trap-arrows stop charging beasts.',vs:'Strong against: Minotaur, Zombie, Reaper'},
 {id:'mage',e:'⚡',n:'THE STORM MAGE',gold:6000,key:'ally_mage',fx:'fire',boss:10,splash:1,strong:['bats','bug','sprite','chomper','brewer'],d:'A storm mage. Her blast hits the monster AND the boss.',vs:'Strong against: most monsters · always hits the boss too'}];
const byId=id=>ALLY.find(a=>a.id===id)||ALLY[0];
function st(){const p=P();if(!p)return{own:{},eq:''};const a=p.ally||(p.ally={own:{},eq:''});a.own=a.own||{};return a}
const save=()=>{try{Function('LS.set("ms_pro",PRO)')()}catch(e){}};
const fmt=n=>Number(n||0).toLocaleString('en-US');
let room=null,sel=null;
function openRoom(){if(!room){room=doc.createElement('div');room.id='nxAlly';room.setAttribute('role','dialog');room.setAttribute('aria-label','Battle allies');(doc.getElementById('app')||doc.body).appendChild(room);
  room.addEventListener('click',e=>{if(e.target.closest('.naX')){room.classList.remove('on');return}const b=e.target.closest('[data-a]');if(!b)return;const id=b.dataset.a,act=b.dataset.act;
   if(act==='sel'){sel=id;try{sfx('click')}catch(x){}draw();return}
   if(act==='buy')buy(id);else if(act==='eq'){const s=st();s.eq=s.eq===id?'':id;save();try{sfx(s.eq?'powerup':'click')}catch(x){}draw()}})}
 sel=st().eq||sel||'nordic';room.classList.add('on');draw()}
function draw(){const s=st(),A=byId(sel),own=!!s.own[A.id],on=s.eq===A.id,p=P()||{};
 room.innerHTML=`<nx-ah><button class="naX" aria-label="Close">‹</button><b>🗡️ BATTLE ALLIES</b><small>💰 ${fmt(p.gold)}</small></nx-ah>
 <nx-stagea><nx-spot></nx-spot><nx-cfig data-k="${A.key}"></nx-cfig></nx-stagea>
 <nx-info><b>${A.e} ${A.n}</b><small>${A.d}</small><em>FIGHTS ON ITS OWN EVERY 3RD TURN</em>
  <nx-cpw><nx-cp><nx-ce>⚔️</nx-ce><b>${A.vs}</b><small>No monster out? It strikes the boss instead.</small></nx-cp></nx-cpw>
 ${own?`<button data-a="${A.id}" data-act="eq" class="${on?'naOn':''}">${on?'✔ FIGHTING BESIDE ARIS · TAP TO DISMISS':'BRING TO BATTLE'}</button>`:`<button data-a="${A.id}" data-act="buy" class="naBuy">HIRE · 💰 ${fmt(A.gold)}</button>`}</nx-info>
 <nx-list>${ALLY.map(a=>`<button data-a="${a.id}" data-act="sel" class="${a.id===A.id?'sel':''} ${s.eq===a.id?'eq':''}"><nx-ico>${a.e}</nx-ico><b>${a.n}</b><small>${s.eq===a.id?'IN BATTLE':s.own[a.id]?'HIRED':'💰 '+fmt(a.gold)}</small></button>`).join('')}</nx-list>`;
 setTimeout(()=>{const f=room.querySelector('nx-cfig');if(f&&window.NXSP&&NXSP.has(A.key)){const S=NXSP.mount(f,A.key);if(S&&!S.meta.a.idle)S.play(Object.keys(S.meta.a)[0],{loop:true})}},0)}
function buy(id){const A=byId(id),s=st(),p=P();if(!p||s.own[id])return;if((p.gold||0)<A.gold){try{toast('Not Enough Coins 💰')}catch(e){}try{sfx('buzz')}catch(e){}return}
 p.gold-=A.gold;s.own[id]=1;s.eq=id;save();try{qEv('buy')}catch(e){}try{sfx('fanfare')}catch(e){}try{burst([A.e,'✨','💰'],24)}catch(e){}try{toast(`${A.e} <b>${A.n}</b> joins Aris<br><small>Fights every 3rd turn in Boss Duels</small>`)}catch(e){}try{profUI()}catch(e){}draw()}
function tile(){const L=doc.getElementById('shopList');if(!L||L.querySelector('#nxAllyTile'))return;const t=doc.createElement('button');t.id='nxAllyTile';t.type='button';t.className='shTile';
 const s=st();t.innerHTML=`<span class="e">🗡️</span><b>ALLIES</b><small>${s.eq?byId(s.eq).n:'Hire a fighter'}</small>`;t.onclick=e=>{e.stopPropagation();try{sfx('click')}catch(x){}openRoom()};
 const f=L.querySelector('#nxCompTile')||L.querySelector('#nxFinTile');f?f.after(t):L.prepend(t)}
const sl=doc.getElementById('shopList');if(sl)new MutationObserver(()=>{if(!sl.querySelector('#nxAllyTile'))tile()}).observe(sl,{childList:true});
tile();
window.NXALLY={list:ALLY,byId,eq:()=>st().eq,cur:()=>{const e=st().eq;return e&&st().own[e]?byId(e):null},open:openRoom};
})();
