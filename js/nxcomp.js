/* MindStrike 2 Nexus — COMPANIONS (2.0.9). Bought in the Armory (🔮 COMPANIONS tile); stored in PRO.comp = {own:{id:1}, eq:id|''}.
   One companion goes into each Boss Duel. Each has TWO powers with limited uses per duel; the player taps them on the duel
   keypad panel when needed (handled in js/nxduel.js: compBar / compUse).
     🔮 THE SEER   (seer)        ODD OR EVEN ×1 · HALF SIGHT ×1 (top/lower half, narrows the range)
     💚 THE HEALER (comp_healer) MEND ×2 (+25% HP) · WARD ×1 (the boss's next hit does nothing)
     🏹 THE HUNTER (comp_hunter) VOLLEY ×1 (18 damage to the boss) · PINPOINT ×1 (last digit 0–4 or 5–9) */
(function(){
const doc=document,P=()=>Function('return typeof PRO!=="undefined"?PRO:null')();
const COMP=[
 {id:'seer',e:'🔮',n:'THE SEER',gems:30,key:'seer',d:'A wandering oracle. She reads the secret for Aris.',
  pw:[{id:'parity',e:'⚖️',n:'ODD OR EVEN',u:1,d:'Reveals whether the secret is odd or even.'},{id:'half',e:'🌗',n:'HALF SIGHT',u:1,d:'Reveals the top or lower half and narrows your range to it.'}]},
 {id:'healer',e:'💚',n:'THE HEALER',gems:35,key:'comp_healer',d:'A temple healer who keeps Aris on her feet.',
  pw:[{id:'mend',e:'💚',n:'MEND',u:2,d:'Heals Aris for a quarter of her health.'},{id:'ward',e:'🛡️',n:'WARD',u:1,d:'The boss’s next hit does nothing.'}]},
 {id:'hunter',e:'🏹',n:'THE HUNTER',gems:40,key:'comp_hunter',d:'An elf ranger who fights at Aris’s side.',
  pw:[{id:'volley',e:'🏹',n:'VOLLEY',u:1,d:'A volley of arrows: 18 damage straight to the boss.'},{id:'pin',e:'📍',n:'PINPOINT',u:1,d:'Reveals whether the last digit is 0–4 or 5–9.'}]}];
const byId=id=>COMP.find(c=>c.id===id)||COMP[0];
function st(){const p=P();if(!p)return{own:{},eq:''};const c=p.comp||(p.comp={own:{},eq:''});c.own=c.own||{};return c}
const save=()=>{try{Function('LS.set("ms_pro",PRO)')()}catch(e){}};
let room=null,sel=null;
function openRoom(){if(!room){room=doc.createElement('div');room.id='nxComp';room.setAttribute('role','dialog');room.setAttribute('aria-label','Companions');(doc.getElementById('app')||doc.body).appendChild(room);
  room.addEventListener('click',e=>{if(e.target.closest('.naX')){room.classList.remove('on');return}const b=e.target.closest('[data-c]');if(!b)return;const id=b.dataset.c,act=b.dataset.act;
   if(act==='sel'){sel=id;try{sfx('click')}catch(x){}draw();return}
   if(act==='buy')buy(id);else if(act==='eq'){const s=st();s.eq=s.eq===id?'':id;save();try{sfx(s.eq?'powerup':'click')}catch(x){}draw()}})}
 sel=st().eq||sel||'seer';room.classList.add('on');draw()}
function draw(){const s=st(),C=byId(sel),own=!!s.own[C.id],on=s.eq===C.id,p=P()||{};
 room.innerHTML=`<nx-ah><button class="naX" aria-label="Close">‹</button><b>🔮 COMPANIONS</b><small>💎 ${p.gems||0}</small></nx-ah>
 <nx-stagea><nx-spot></nx-spot><nx-cfig data-k="${C.key}"></nx-cfig></nx-stagea>
 <nx-info><b>${C.e} ${C.n}</b><small>${C.d}</small><em>TWO POWERS · TAP THEM IN BOSS DUELS</em>
  <nx-cpw>${C.pw.map(x=>`<nx-cp><nx-ce>${x.e}</nx-ce><b>${x.n} <i>×${x.u}</i></b><small>${x.d}</small></nx-cp>`).join('')}</nx-cpw>
 ${own?`<button data-c="${C.id}" data-act="eq" class="${on?'naOn':''}">${on?'✔ BY ARIS’S SIDE · TAP TO DISMISS':'BRING TO BATTLE'}</button>`:`<button data-c="${C.id}" data-act="buy" class="naBuy">HIRE · 💎 ${C.gems}</button>`}</nx-info>
 <nx-list>${COMP.map(c=>`<button data-c="${c.id}" data-act="sel" class="${c.id===C.id?'sel':''} ${s.eq===c.id?'eq':''}"><nx-ico>${c.e}</nx-ico><b>${c.n}</b><small>${s.eq===c.id?'IN BATTLE':s.own[c.id]?'HIRED':'💎 '+c.gems}</small></button>`).join('')}</nx-list>`;
 setTimeout(()=>{const f=room.querySelector('nx-cfig');if(f&&window.NXSP&&NXSP.has(C.key))NXSP.mount(f,C.key)},0)}
function buy(id){const C=byId(id),s=st(),p=P();if(!p||s.own[id])return;if((p.gems||0)<C.gems){try{toast('Not Enough Gems 💎')}catch(e){}try{sfx('buzz')}catch(e){}return}
 p.gems-=C.gems;s.own[id]=1;s.eq=id;save();try{sfx('fanfare')}catch(e){}try{burst([C.e,'✨','💎'],24)}catch(e){}try{toast(`${C.e} <b>${C.n}</b> joins Aris<br><small>Tap their powers in Boss Duels</small>`)}catch(e){}try{profUI()}catch(e){}draw()}
function tile(){const L=doc.getElementById('shopList');if(!L||L.querySelector('#nxCompTile'))return;const t=doc.createElement('button');t.id='nxCompTile';t.type='button';t.className='shTile';
 const s=st();t.innerHTML=`<span class="e">🔮</span><b>COMPANIONS</b><small>${s.eq?byId(s.eq).n:'Hire a helper'}</small>`;t.onclick=e=>{e.stopPropagation();try{sfx('click')}catch(x){}openRoom()};
 const f=L.querySelector('#nxFinTile')||L.querySelector('#nxArmTile');f?f.after(t):L.prepend(t)}
const sl=doc.getElementById('shopList');if(sl)new MutationObserver(()=>{if(!sl.querySelector('#nxCompTile'))tile()}).observe(sl,{childList:true});
tile();
window.NXCOMP={list:COMP,byId,eq:()=>st().eq,cur:()=>{const e=st().eq;return e&&st().own[e]?byId(e):null},open:openRoom};
})();
