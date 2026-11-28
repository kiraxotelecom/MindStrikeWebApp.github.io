/* MindStrike 2 Nexus — BATTLE ARMOUR for Aris (Boss Duel only). Pairs with nxarmor.css.
   Bought and equipped from a new ⚔️ BATTLE ARMOUR tile in the Armory. Stored in PRO.arm = {own:{id:1}, eq:id}.
   Every armour is drawn in code as layers over Aris's own 120×150 drawing: cape behind her, then helmet, war paint,
   pauldrons, chest plate, belt, shield (left hand) and weapon (right hand) on top. Bonuses are read by js/nxduel.js:
     hp      extra max HP          guard  extra Guard charges     dmg   damage multiplier bonus
     meter   Strike meter at start imm    immune to boss tricks   revive revive once at 30 HP
     crit    extra critical damage healCrit HP healed per critical */
(function(){
const doc=document;
const ARM=[
 {id:'tunic',n:'RECRUIT TUNIC',e:'🧥',price:0,d:'Leather vest, headband, wooden sword and buckler. Every warrior starts here.',b:{},
  c:{m1:'#a8743e',m2:'#6a4420',tr:'#3a2410',cape:'#7a4a24',acc:'#d8b07a'},helm:'band',chest:'vest',shield:'buckler',weap:'wood'},
 {id:'lorica',n:'LEGION LORICA',e:'🛡️',price:1500,d:'Segmented steel armour of the legions.',b:{hp:15},bt:'+15 HP',
  c:{m1:'#e6ebf0',m2:'#7d8894',tr:'#3a424c',cape:'#a8201a',acc:'#c8302a'},helm:'galea',chest:'seg',shield:'round',weap:'gladius'},
 {id:'centurion',n:'CENTURION PLATE',e:'🪖',price:4000,d:'Bronze muscle cuirass with the transverse crest of a centurion.',b:{hp:25,guard:1},bt:'+25 HP · +1 GUARD',
  c:{m1:'#f3c27a',m2:'#a8682a',tr:'#4a2a0c',cape:'#b0181a',acc:'#d02a1a'},helm:'crest',chest:'muscle',shield:'scutum',weap:'gladius'},
 {id:'ember',n:'EMBER GLADIATOR',e:'🔥',price:7500,d:'Black iron forged in the arena fires. Hits harder, starts charged.',b:{dmg:.12,meter:1},bt:'+12% DAMAGE · STRIKE METER STARTS AT 1',
  c:{m1:'#5a5f68',m2:'#1e2126',tr:'#0a0b0d',cape:'#3a0e06',acc:'#ff6a1a'},helm:'ember',chest:'ember',shield:'none',weap:'flame'},
 {id:'frost',n:'FROST WARDEN',e:'❄️',price:9000,d:'Ice-forged plate. Boss tricks slide right off it.',b:{imm:1},bt:'IMMUNE TO BOSS TRICKS',
  c:{m1:'#e8fbff',m2:'#6fb3e0',tr:'#1c4a6a',cape:'#2a6aa0',acc:'#bff0ff'},helm:'horn',chest:'frost',shield:'kite',weap:'axe'},
 {id:'phoenix',n:'PHOENIX AEGIS',e:'🦅',gems:45,d:'Crimson and gold. Rises once from defeat.',b:{revive:30},bt:'REVIVE ONCE AT 30 HP',
  c:{m1:'#ffd36a',m2:'#c0300a',tr:'#5a1004',cape:'#d8400c',acc:'#ffe9a0'},helm:'wing',chest:'phoenix',shield:'round',weap:'spear'},
 {id:'regalia',n:'IMPERATOR REGALIA',e:'👑',price:15000,rk:7,d:'The gold of emperors. For true legends only.',b:{hp:20,crit:.15,healCrit:10},bt:'+20 HP · CRITICALS +15% & HEAL 10',
  c:{m1:'#fff2b8',m2:'#d4a017',tr:'#5a3e06',cape:'#5a1a7a',acc:'#ffffff'},helm:'laurel',chest:'eagle',shield:'scutum',weap:'goldsword'},
 /* 2.0.9: fairy forms of Aris (CraftPix fairy sprites). Ranged: she hurls glowing magic bolts. */
 {id:'fairyfire',n:'FIRE FAIRY FORM',e:'🔥',gems:40,fairy:1,d:'Aris takes the form of a fire fairy and hurls blazing bolts from the air.',b:{dmg:.12},bt:'+12% DAMAGE · FIRE BOLTS',c:{m1:'#a8743e',m2:'#6a4420',tr:'#3a2410',cape:'#7a4a24',acc:'#d8b07a'},helm:'band',chest:'vest',shield:'buckler',weap:'wood'},
 {id:'fairyfrost',n:'FROST FAIRY FORM',e:'❄️',gems:40,fairy:1,d:'A frost fairy. Ice bolts, and boss tricks freeze before they reach her.',b:{hp:10,imm:1},bt:'+10 HP · IMMUNE TO BOSS TRICKS',c:{m1:'#a8743e',m2:'#6a4420',tr:'#3a2410',cape:'#7a4a24',acc:'#d8b07a'},helm:'band',chest:'vest',shield:'buckler',weap:'wood'},
 {id:'fairythorn',n:'THORN FAIRY FORM',e:'🌿',gems:45,fairy:1,d:'A forest fairy. Thorn bolts, and every critical hit heals her.',b:{hp:10,healCrit:12},bt:'+10 HP · CRITICALS HEAL 12',c:{m1:'#a8743e',m2:'#6a4420',tr:'#3a2410',cape:'#7a4a24',acc:'#d8b07a'},helm:'band',chest:'vest',shield:'buckler',weap:'wood'}];
const byId=id=>ARM.find(a=>a.id===id)||ARM[0];
const st=()=>{try{PRO.arm=PRO.arm||{own:{tunic:1},eq:'tunic'};PRO.arm.own.tunic=1;return PRO.arm}catch(e){return{own:{tunic:1},eq:'tunic'}}};
const eq=()=>byId(st().eq);
let uid=0;

/* ---------- art (all coordinates in Aris's 0 0 120 150 frame) ---------- */
function defs(A,u){const c=A.c;return `<defs><linearGradient id="m${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".18" stop-color="${c.m1}"/><stop offset=".7" stop-color="${c.m2}"/><stop offset="1" stop-color="${c.tr}"/></linearGradient>
 <linearGradient id="k${u}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c.m2}"/><stop offset=".5" stop-color="${c.m1}"/><stop offset="1" stop-color="${c.m2}"/></linearGradient>
 <linearGradient id="c${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.cape}"/><stop offset="1" stop-color="${c.tr}"/></linearGradient>
 <radialGradient id="g${u}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${c.acc}" stop-opacity=".9"/><stop offset="1" stop-color="${c.acc}" stop-opacity="0"/></radialGradient></defs>`}
const S=(c)=>`stroke="${c}" stroke-width="1.6" stroke-linejoin="round"`;
function cape(A,u){const c=A.c;return `<svg class="nxaCape" viewBox="0 0 120 150" aria-hidden="true">${defs(A,u)}<path d="M28 102Q60 94 92 102L112 150Q60 160 8 150Z" fill="url(#c${u})" ${S(c.tr)}/><path d="M40 106L30 150M60 104V152M80 106L90 150" stroke="${c.tr}" stroke-width="1.2" opacity=".45"/></svg>`}
function helm(A,u){const c=A.c,t=A.helm,m=`url(#m${u})`,o=S(c.tr);
 if(t==='band')return `<path d="M20 30Q60 18 100 30L100 36Q60 25 20 36Z" fill="${c.acc}" ${o}/><path d="M98 32l10 4-9 3z" fill="${c.acc}" ${o}/>`;
 const shell=`<path d="M17 40C17 0 103 0 103 40L97 38C93 18 27 18 23 38Z" fill="${m}" ${o}/><path d="M18 34Q60 22 102 34L101 40Q60 28 19 40Z" fill="url(#k${u})" ${o}/>`;
 const cheeks=`<path d="M17 38L26 38L28 64Q22 66 18 60Z" fill="${m}" ${o}/><path d="M103 38L94 38L92 64Q98 66 102 60Z" fill="${m}" ${o}/>`;
 const rivets=[30,45,60,75,90].map(x=>`<circle cx="${x}" cy="${x===60?27:29}" r="1.6" fill="${c.m1}" stroke="${c.tr}" stroke-width=".8"/>`).join('');
 let top='';
 if(t==='galea')top=`<path d="M60 4C50 -14 70 -14 60 4" fill="none"/><ellipse cx="60" cy="-6" rx="7" ry="14" fill="${c.acc}" ${o}/><path d="M60 -18V6" stroke="${c.tr}" stroke-width="1" opacity=".5"/>`;
 if(t==='crest')top=`<ellipse cx="60" cy="1" rx="34" ry="7" fill="${c.acc}" ${o}/><path d="M28 1H92" stroke="${c.tr}" stroke-width="1" opacity=".5"/>`;
 if(t==='horn')top=`<path d="M24 20C8 14 6 -2 14 -8C14 6 22 12 30 14Z" fill="#f4f0e2" ${o}/><path d="M96 20C112 14 114 -2 106 -8C106 6 98 12 90 14Z" fill="#f4f0e2" ${o}/>`;
 if(t==='wing')top=`<ellipse cx="16" cy="18" rx="4.5" ry="13" transform="rotate(-52 16 18)" fill="${c.m1}" ${o}/><ellipse cx="9" cy="11" rx="4.5" ry="13" transform="rotate(-66 9 11)" fill="${c.acc}" ${o}/><ellipse cx="2" cy="4" rx="4.5" ry="13" transform="rotate(-80 2 4)" fill="${c.m1}" ${o}/><ellipse cx="104" cy="18" rx="4.5" ry="13" transform="rotate(52 104 18)" fill="${c.m1}" ${o}/><ellipse cx="111" cy="11" rx="4.5" ry="13" transform="rotate(66 111 11)" fill="${c.acc}" ${o}/><ellipse cx="118" cy="4" rx="4.5" ry="13" transform="rotate(80 118 4)" fill="${c.m1}" ${o}/>`;
 if(t==='ember')top=`<path d="M30 12L34 -4L40 10L46 -8L52 8L60 -12L68 8L74 -8L80 10L86 -4L90 12Z" fill="${c.m2}" ${o}/><path d="M34 26L44 18L52 24M68 24L76 18L86 26" stroke="${c.acc}" stroke-width="2" fill="none" class="nxaGlow"/>`;
 if(t==='laurel'){let l='';for(let i=0;i<9;i++){const a=Math.PI*(1.05+i*.1125),x=60+46*Math.cos(a),y=40+30*Math.sin(a);l+=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="6" ry="3" transform="rotate(${(a*180/Math.PI+90).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#7fbf3a" stroke="#2f5a10" stroke-width=".8"/>`}
  return `<path d="M18 36Q60 20 102 36L101 42Q60 27 19 42Z" fill="${m}" ${o}/>${l}<circle cx="60" cy="27" r="5" fill="#c0101a" stroke="${c.tr}" stroke-width="1"/>`}
 return top+shell+cheeks+rivets}
function paint(A){return `<g opacity=".75"><path d="M31 56h9M30 60h8" stroke="${A.id==='frost'?'#2a6aa0':A.id==='tunic'?'#6a3a1a':'#a8101a'}" stroke-width="2.4" stroke-linecap="round"/><path d="M80 56h9M82 60h8" stroke="${A.id==='frost'?'#2a6aa0':A.id==='tunic'?'#6a3a1a':'#a8101a'}" stroke-width="2.4" stroke-linecap="round"/></g>`}
function chest(A,u){const c=A.c,m=`url(#m${u})`,o=S(c.tr),body=`<path d="M30 107Q60 99 90 107L88 137Q60 146 32 137Z" fill="${m}" ${o}/>`;let d='';
 if(A.chest==='vest')return `<path d="M32 108Q60 102 88 108L86 136Q60 143 34 136Z" fill="${m}" ${o}/><path d="M60 104V140" stroke="${c.tr}" stroke-width="1.2"/><circle cx="56" cy="116" r="1.4" fill="${c.acc}"/><circle cx="56" cy="124" r="1.4" fill="${c.acc}"/>`;
 if(A.chest==='seg')d=[114,121,128].map(y=>`<path d="M31 ${y}Q60 ${y-6} 89 ${y}" stroke="${c.tr}" stroke-width="1.3" fill="none"/>`).join('');
 if(A.chest==='muscle')d=`<path d="M44 112Q52 118 58 112M62 112Q68 118 76 112M60 116V134M50 126Q60 130 70 126" stroke="${c.tr}" stroke-width="1.3" fill="none"/>`;
 if(A.chest==='ember')d=`<path d="M40 112L50 120L46 128L56 134M78 112L70 122L76 130" stroke="${c.acc}" stroke-width="2" fill="none" class="nxaGlow"/>`;
 if(A.chest==='frost')d=`<path d="M60 110V136M50 116L70 130M70 116L50 130" stroke="#ffffff" stroke-width="1.6" opacity=".9"/><circle cx="60" cy="123" r="3" fill="#bff0ff"/>`;
 if(A.chest==='phoenix')d=`<path d="M60 112C50 118 46 126 52 134C54 128 58 126 60 130C62 126 66 128 68 134C74 126 70 118 60 112Z" fill="${c.acc}" ${S(c.tr)}/>`;
 if(A.chest==='eagle')d=`<path d="M60 112L54 118L44 116L50 124L46 132L56 128L60 136L64 128L74 132L70 124L76 116L66 118Z" fill="#fff" ${S(c.tr)}/><circle cx="60" cy="122" r="2.4" fill="#c0101a"/>`;
 const pauld=A.chest==='ember'?`<path d="M80 102Q104 98 102 118L88 116Z" fill="${m}" ${o}/><path d="M86 104l4-8 3 9 4-7 2 10" fill="${c.m2}" ${o}/>`:`<ellipse cx="29" cy="110" rx="13" ry="8" fill="${m}" ${o}/><ellipse cx="91" cy="110" rx="13" ry="8" fill="${m}" ${o}/>`;
 const belt=`<rect x="31" y="135" width="58" height="6" rx="2" fill="${c.tr}"/><rect x="56" y="134" width="8" height="8" rx="1.5" fill="${c.m1}" ${S(c.tr)}/>`;
 const skirt=A.chest==='vest'?'':[34,42,50,58,66,74,82].map(x=>`<rect x="${x}" y="140" width="6" height="8" rx="1.5" fill="${c.m2}" ${S(c.tr)}/>`).join('');
 return body+d+skirt+belt+pauld}
function shield(A,u){const c=A.c,o=S(c.tr);
 if(A.shield==='none')return '';
 if(A.shield==='buckler')return `<circle cx="24" cy="128" r="11" fill="#8a5a2a" ${o}/><circle cx="24" cy="128" r="4" fill="${c.acc}" ${o}/>`;
 if(A.shield==='round')return `<circle cx="22" cy="126" r="16" fill="url(#m${u})" ${o}/><circle cx="22" cy="126" r="11" fill="none" stroke="${c.acc}" stroke-width="2.4"/><circle cx="22" cy="126" r="4" fill="${c.m1}" ${o}/>`;
 if(A.shield==='scutum')return `<path d="M8 108Q22 104 36 108L36 146Q22 150 8 146Z" fill="${c.acc}" ${o}/><rect x="10" y="110" width="24" height="34" rx="3" fill="none" stroke="${c.m1}" stroke-width="2"/><circle cx="22" cy="127" r="5" fill="${c.m1}" ${o}/><path d="M22 112V122M22 132V142" stroke="${c.m1}" stroke-width="2"/>`;
 if(A.shield==='kite')return `<path d="M8 110Q22 104 36 110L34 128Q30 142 22 150Q14 142 10 128Z" fill="url(#m${u})" ${o}/><path d="M22 112V146M12 124H32" stroke="${c.tr}" stroke-width="1.5"/>`;
 return ''}
function weap(A,u){const c=A.c,o=S(c.tr),g=(inner,rot)=>`<g transform="translate(90 133) rotate(${rot||-24})">${inner}</g>`;
 const grip=`<rect x="-8" y="-6" width="16" height="4" rx="1.5" fill="${c.m1==='#e8fbff'?'#9ab':c.acc}" ${o}/><rect x="-2" y="-2" width="4" height="10" rx="1" fill="#3a2414"/><circle cy="10" r="2.6" fill="${c.m1}" ${o}/>`;
 if(A.weap==='wood')return g(`<rect x="-3" y="-40" width="6" height="36" rx="2" fill="#b58a52" ${o}/>${grip}`);
 if(A.weap==='gladius')return g(`<path d="M-3 -6L-3 -40L0 -48L3 -40L3 -6Z" fill="url(#k${u})" ${o}/><path d="M0 -44V-8" stroke="${c.tr}" stroke-width=".8"/>${grip}`);
 if(A.weap==='goldsword')return g(`<path d="M-3.5 -6L-3.5 -46L0 -55L3.5 -46L3.5 -6Z" fill="url(#k${u})" ${o}/><circle cy="-4" r="3" fill="#c0101a"/>${grip}`);
 if(A.weap==='flame')return g(`<path d="M-3 -6L-3 -40L0 -48L3 -40L3 -6Z" fill="#2a2d33" ${o}/><path d="M0 -50C6 -40 -4 -34 3 -24C7 -16 -2 -12 1 -6" stroke="${c.acc}" stroke-width="3" fill="none" class="nxaGlow"/>${grip}`);
 if(A.weap==='axe')return g(`<rect x="-1.8" y="-46" width="3.6" height="54" rx="1.5" fill="#6a4a2a" ${o}/><path d="M2 -44C16 -46 18 -30 2 -30Z" fill="url(#m${u})" ${o}/><path d="M-2 -44C-12 -42 -12 -32 -2 -32Z" fill="url(#m${u})" ${o}/>`,-18);
 if(A.weap==='spear')return g(`<rect x="-1.6" y="-52" width="3.2" height="62" rx="1.5" fill="#6a3a14" ${o}/><path d="M0 -66L5 -52L0 -48L-5 -52Z" fill="${c.m1}" ${o}/><path d="M-5 -48h10" stroke="${c.acc}" stroke-width="2.4"/>`,22);
 return ''}
function front(A,u){return `<svg class="nxaFront" viewBox="0 0 120 150" aria-hidden="true">${defs(A,u)}${chest(A,u)}${paint(A)}${helm(A,u)}${shield(A,u)}${weap(A,u)}${A.id==='phoenix'||A.id==='ember'?`<ellipse cx="60" cy="122" rx="40" ry="30" fill="url(#g${u})" opacity=".35" class="nxaGlow"/>`:''}</svg>`}
/* wrap an Aris <svg> string in her armour */
function dress(arisHtml,A){A=A||eq();const u='a'+(++uid);return `<nx-dress data-arm="${A.id}">${cape(A,u)}${arisHtml}${front(A,u)}</nx-dress>`}
function arisSrc(){const s=doc.querySelector('.arWrap svg');if(!s)return '<span class="nfEmo">🧒</span>';let h=s.outerHTML;
 [...h.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]).forEach(id=>{const e=id.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),n=id+'_x'+(uid+1);h=h.replace(new RegExp('id="'+e+'"','g'),'id="'+n+'"').replace(new RegExp('#'+e+'([)"\'])','g'),'#'+n+'$1')});
 return h.replace(/^<svg([^>]*?)\sclass="[^"]*"/,'<svg$1').replace(/^<svg/,'<svg class="nfSvg"')}

/* ---------- bonuses for the duel ---------- */
function stats(){return Object.assign({hp:0,guard:0,dmg:0,meter:0,imm:0,revive:0,crit:0,healCrit:0},eq().b,{id:eq().id,n:eq().n})}

/* ---------- Armory: tile + armour room ---------- */
let room=null,sel=null;
const rank=()=>{try{return rk()}catch(e){return 0}};
function price(A){return A.gems?`💎 ${A.gems}`:A.price?`💰 ${A.price.toLocaleString('en-US')}`:'FREE'}
function openRoom(){if(!room){room=doc.createElement('div');room.id='nxArm';room.setAttribute('role','dialog');room.setAttribute('aria-label','Battle Armour');(doc.getElementById('app')||doc.body).appendChild(room);
  room.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(e.target.closest('.naX')){room.classList.remove('on');return}if(!b)return;const id=b.dataset.a,act=b.dataset.act;
   if(act==='sel'){sel=id;try{sfx('click')}catch(x){}draw();return}if(act==='buy')buy(id);if(act==='eq'){st().eq=id;try{LS.set('ms_pro',PRO)}catch(x){}try{sfx('powerup')}catch(x){}draw()}})}
 sel=st().eq;room.classList.add('on');draw()}
function draw(){setTimeout(()=>{const f=room&&room.querySelector('nx-fig.sp');if(f&&window.NXSP)NXSP.mount(f,f.dataset.k)},0);const s=st(),A=byId(sel||s.eq),own=!!s.own[A.id],on=s.eq===A.id,lock=A.rk&&rank()<A.rk;let gold=0,gems=0;try{gold=PRO.gold||0;gems=PRO.gems||0}catch(e){}
 const ranks=(()=>{try{return RANKS}catch(e){return[]}})();
 room.innerHTML=`<nx-ah><button class="naX" aria-label="Close">‹</button><b>⚔️ BATTLE ARMOUR</b><small>💰 ${gold.toLocaleString('en-US')} · 💎 ${gems}</small></nx-ah>
 <nx-stagea><nx-spot></nx-spot><nx-fig class="${window.NXSP&&NXSP.has('aris_'+A.id)?'sp':window.NXBF?'bf':''}" data-k="aris_${A.id}">${window.NXSP&&NXSP.has('aris_'+A.id)?'':window.NXBF?NXBF.svg(A):dress(arisSrc(),A)}</nx-fig></nx-stagea>
 <nx-info><b>${A.e} ${A.n}</b><small>${A.d}</small><em>${A.bt||'No bonus'}</em><small class="nxaWhere">Bonuses apply in Boss Duels.</small>
  ${on?`<button class="naOn" disabled>✔ EQUIPPED</button>`:own?`<button data-a="${A.id}" data-act="eq">EQUIP</button>`:lock?`<button disabled>🔒 RANK ${(ranks[A.rk]||['?'])[0]}</button>`:`<button data-a="${A.id}" data-act="buy" class="naBuy">BUY · ${price(A)}</button>`}</nx-info>
 <nx-list>${ARM.map(a=>`<button data-a="${a.id}" data-act="sel" class="${a.id===A.id?'sel':''} ${s.eq===a.id?'eq':''}"><nx-ico>${a.e}</nx-ico><b>${a.n}</b><small>${s.eq===a.id?'EQUIPPED':s.own[a.id]?'OWNED':a.rk&&rank()<a.rk?'🔒 '+((ranks[a.rk]||['?'])[0]):price(a)}</small></button>`).join('')}</nx-list>`}
function buy(id){const A=byId(id),s=st();if(s.own[id])return;if(A.rk&&rank()<A.rk)return;
 try{if(A.gems){if((PRO.gems||0)<A.gems){toast('Not Enough Gems 💎');try{sfx('buzz')}catch(e){}return}PRO.gems-=A.gems}else{if((PRO.gold||0)<A.price){toast('Not Enough Gold');try{sfx('buzz')}catch(e){}return}PRO.gold-=A.price}
  s.own[id]=1;s.eq=id;LS.set('ms_pro',PRO);try{qEv('buy')}catch(e){}try{sfx('fanfare')}catch(e){}try{burst([A.e,'✨','⚔️'],24)}catch(e){}toast(`⚔️ <b>${A.n}</b><br><small>Equipped · ${A.bt||''}</small>`);try{profUI()}catch(e){}}catch(e){}draw()}
function tile(){const L=doc.getElementById('shopList');if(!L||L.querySelector('#nxArmTile'))return;const t=doc.createElement('button');t.id='nxArmTile';t.type='button';t.className='shTile';
 const A=eq();t.innerHTML=`<span class="e">⚔️</span><b>BATTLE ARMOUR</b><small>${A.n}</small>`;t.onclick=e=>{e.stopPropagation();try{sfx('click')}catch(x){}openRoom()};
 const first=L.querySelector('.shgh');first?first.before(t):L.prepend(t)}
const sl=doc.getElementById('shopList');if(sl)new MutationObserver(()=>{if(!sl.querySelector('#nxArmTile'))tile()}).observe(sl,{childList:true});
tile();
window.NXARM={list:ARM,stats,dress,arisSrc,open:openRoom,eq};
})();
