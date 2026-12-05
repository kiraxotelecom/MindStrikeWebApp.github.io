/* MindStrike 2 Nexus — FINISHERS (2.0.6). Buyable finishing moves for the Boss Duel's FINAL BLOW, sold in the Armory
   (💥 FINISHERS tile, next to Battle Armour). Stored in PRO.fin = {own:{id:1}, eq:id|'rand'}.
   The moves themselves live in js/nxduel.js (FIN_MOVES); each has a sword version and an archer version (Tunic/Ember armour).
   NXFIN.pick() returns the move to play: the equipped one, or a random owned one when SURPRISE ME is equipped. */
(function(){
const doc=document;
const P=()=>Function('return typeof PRO!=="undefined"?PRO:null')();
const FIN=[
 {id:'blade',e:'⚔️',n:'BLADE STORM',price:0,d:'Dash in, three hits, a launcher and a slow-motion X-slash.',bow:'Archer: an arrow volley, then a piercing shot.'},
 {id:'sky',e:'☄️',n:'SKY BREAKER',price:6000,d:'Aris leaps out of sight, locks on, and crashes down on him like a meteor.',bow:'Archer: arrows rain from the sky, then one giant arrow.'},
 {id:'phantom',e:'👥',n:'PHANTOM RUSH',price:9000,d:'Four afterimages cut through him from every side. Time freezes. Every cut lands at once.',bow:'Archer: four phantom archers fire together.'},
 {id:'wrath',e:'🌋',n:'ELEMENTAL WRATH',price:14000,rk:5,d:'The world itself erupts beneath him: Inferno, Blizzard, Thunderstrike… a different eruption in every world.',bow:'Same for every weapon.'},
 {id:'whirl',e:'🌪️',n:'WHIRLWIND',price:7500,d:'Aris spins into him: six whirling cuts lift him off his feet, then a crossing slam.',bow:'Archer: a spiral of arrows from every side.'},
 {id:'nova',e:'🌟',n:'STAR NOVA',price:11000,d:'Aris gathers a star of light, fires it as a beam, and it bursts on him three times.',bow:'Same for every weapon.'},
 {id:'quake',e:'🪨',n:'QUAKE SMASH',price:6500,d:'Aris slams the ground: three shockwaves bounce him higher and higher.',bow:'Archer: a heavy arrow splits the ground.'},
 {id:'thunder',e:'⚡',n:'THUNDER CHAIN',price:9500,d:'Five lightning bolts chain down on him. The last one is huge.',bow:'Same for every weapon.'},
 {id:'rand',e:'🎲',n:'SURPRISE ME',price:0,d:'A random finisher you own, every boss.',bow:'Needs at least two finishers.'}];
const byId=id=>FIN.find(f=>f.id===id)||FIN[0];
function st(){const p=P();if(!p)return{own:{blade:1},eq:'blade'};const f=p.fin||(p.fin={own:{blade:1},eq:'blade'});f.own=f.own||{};f.own.blade=1;f.own.rand=1;if(!f.eq)f.eq='blade';return f}
const owned=()=>FIN.filter(f=>f.id!=='rand'&&st().own[f.id]);
function pick(){const s=st();if(s.eq==='rand'){const o=owned();return o[Math.floor(Math.random()*o.length)].id}return s.own[s.eq]?s.eq:'blade'}
const rank=()=>{try{return rk()}catch(e){return 0}};
const save=()=>{try{Function('LS.set("ms_pro",PRO)')()}catch(e){}};
const price=f=>f.price?`💰 ${f.price.toLocaleString('en-US')}`:'FREE';
let room=null,sel='blade';
function openRoom(){if(!room){room=doc.createElement('div');room.id='nxFin';room.setAttribute('role','dialog');room.setAttribute('aria-label','Finishers');(doc.getElementById('app')||doc.body).appendChild(room);
  room.addEventListener('click',e=>{if(e.target.closest('.naX')){room.classList.remove('on');return}const b=e.target.closest('[data-f]');if(!b)return;const id=b.dataset.f,act=b.dataset.act;
   if(act==='sel'){sel=id;try{sfx('click')}catch(x){}draw();return}if(act==='pv'){try{sfx('click')}catch(x){}if(!(window.NXDUEL&&NXDUEL.preview&&NXDUEL.preview(id)))try{toast('Preview needs the battle sprites to load first')}catch(x){}return}if(act==='buy')buy(id);if(act==='eq'){st().eq=id;save();try{sfx('powerup')}catch(x){}draw()}})}
 sel=st().eq;room.classList.add('on');draw()}
function draw(){const s=st(),F=byId(sel),p=P()||{},own=!!s.own[F.id],on=s.eq===F.id,lock=F.rk&&rank()<F.rk,randOff=F.id==='rand'&&owned().length<2;
 const ranks=(()=>{try{return RANKS}catch(e){return[]}})();
 const pv=F.id!=='rand'?`<button data-f="${F.id}" data-act="pv" class="naPv">▶ PREVIEW</button>`:'';
 let btn;if(on)btn=`<button class="naOn" disabled>✔ EQUIPPED</button>`;else if(randOff)btn=`<button disabled>BUY ANOTHER FINISHER FIRST</button>`;else if(own)btn=`<button data-f="${F.id}" data-act="eq">EQUIP</button>`;
 else if(lock)btn=`<button disabled>🔒 RANK ${(ranks[F.rk]||['?'])[0]}</button>`;else btn=`<button data-f="${F.id}" data-act="buy" class="naBuy">BUY · ${price(F)}</button>`;
 room.innerHTML=`<nx-ah><button class="naX" aria-label="Close">‹</button><b>💥 FINISHERS</b><small>💰 ${(p.gold||0).toLocaleString('en-US')}</small></nx-ah>
 <nx-stagea><nx-spot></nx-spot><nx-emb data-f="${F.id}">${F.e}</nx-emb></nx-stagea>
 <nx-info><b>${F.e} ${F.n}</b><small>${F.d}</small><small class="nxaWhere">${F.bow}</small><em>FINAL BLOW · BOSS DUEL</em>${pv}${btn}</nx-info>
 <nx-list>${FIN.map(f=>`<button data-f="${f.id}" data-act="sel" class="${f.id===F.id?'sel':''} ${s.eq===f.id?'eq':''}"><nx-ico>${f.e}</nx-ico><b>${f.n}</b><small>${s.eq===f.id?'EQUIPPED':s.own[f.id]?'OWNED':f.rk&&rank()<f.rk?'🔒 '+((ranks[f.rk]||['?'])[0]):price(f)}</small></button>`).join('')}</nx-list>`}
function buy(id){const F=byId(id),s=st(),p=P();if(!p||s.own[id])return;if(F.rk&&rank()<F.rk)return;
 if((p.gold||0)<F.price){try{toast('Not Enough Gold')}catch(e){}try{sfx('buzz')}catch(e){}return}
 p.gold-=F.price;s.own[id]=1;s.eq=id;save();try{qEv('buy')}catch(e){}try{sfx('fanfare')}catch(e){}try{burst([F.e,'✨','💥'],24)}catch(e){}
 try{toast(`💥 <b>${F.n}</b><br><small>Equipped · your next FINAL BLOW</small>`)}catch(e){}try{profUI()}catch(e){}draw()}
function tile(){const L=doc.getElementById('shopList');if(!L||L.querySelector('#nxFinTile'))return;const t=doc.createElement('button');t.id='nxFinTile';t.type='button';t.className='shTile';
 const s=st();t.innerHTML=`<span class="e">💥</span><b>FINISHERS</b><small>${byId(s.eq).n}</small>`;t.onclick=e=>{e.stopPropagation();try{sfx('click')}catch(x){}openRoom()};
 const arm=L.querySelector('#nxArmTile'),first=L.querySelector('.shgh');arm?arm.after(t):first?first.before(t):L.prepend(t)}
const sl=doc.getElementById('shopList');if(sl)new MutationObserver(()=>{if(!sl.querySelector('#nxFinTile')||(sl.querySelector('#nxArmTile')&&sl.querySelector('#nxArmTile').nextElementSibling!==sl.querySelector('#nxFinTile'))){const t=sl.querySelector('#nxFinTile');if(t)t.remove();tile()}}).observe(sl,{childList:true});
tile();
window.NXFIN={list:FIN,pick,open:openRoom,eq:()=>st().eq};
})();
