/* MindStrike 2 Nexus — tidier Conquest Map and Seasonal Marathon screens (2.0.9). Layout only: the game still draws
   #mapList / #svList; this regroups them after every redraw (MutationObserver), so all buttons keep their handlers.
   Conquest: a strip of region chips, only the chosen region's card shown, painted backdrop per region.
   Marathon: tabs (Map · Rewards · Quests · Trophies) instead of one long scroll, painted backdrop on the event card. */
(function(){
const doc=document,$=s=>doc.querySelector(s);
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const ART=n=>`url(img/arenas/${n}_bg.webp)`;
/* ---------- Conquest ---------- */
const REG={GAUL:'forest1',EGYPT:'elven1',CARTHAGE:'beach3',BRITANNIA:'forest2',GERMANIA:'nwinter',PARTHIA:'nautumn',DACIA:'winterhol3',ROME:'elven3'};
let cBusy=0;
function conquest(){const L=$('#mapList');if(!L||cBusy)return;const regs=[...L.querySelectorAll(':scope>.mreg')];if(!regs.length)return;cBusy=1;try{
 let strip=L.querySelector(':scope>nx-rsel');if(!strip){strip=doc.createElement('nx-rsel');L.prepend(strip)}
 const info=regs.map((r,i)=>{const h=r.querySelector('h3'),sp=h?h.querySelectorAll('span'):[],name=(sp[0]?sp[0].textContent:'').replace(/[^A-Z ]/g,'').trim(),ic=sp[0]?sp[0].querySelector('ms-ea,img'):null;
  return{r,i,name,icon:sp[0]?(sp[0].querySelector('ms-ea')?sp[0].querySelector('ms-ea').outerHTML:''):'',stars:sp[1]?sp[1].textContent.trim():'',lk:r.classList.contains('lk')}});
 let sel=parseInt(ls('nx_conq_sel'),10);const lastOpen=info.filter(x=>!x.lk).pop();if(isNaN(sel)||!info[sel])sel=lastOpen?lastOpen.i:0;
 strip.innerHTML=info.map(x=>`<button type="button" data-rs="${x.i}" class="${x.i===sel?'on':''} ${x.lk?'lk':''}">${x.icon}<b>${x.name}</b><small>${x.lk?'🔒':x.stars}</small></button>`).join('');
 info.forEach(x=>{x.r.classList.toggle('nxHide',x.i!==sel);const a=REG[x.name];if(a)x.r.style.setProperty('--rbg',ART(a));x.r.classList.add('nxReg')});
 const on=strip.querySelector('.on');if(on&&on.scrollIntoView)try{on.scrollIntoView({inline:'center',block:'nearest'})}catch(e){}
 }finally{setTimeout(()=>{cBusy=0},0)}}
doc.addEventListener('click',e=>{const b=e.target.closest('#mapList nx-rsel [data-rs]');if(!b)return;ls('nx_conq_sel',b.dataset.rs);try{sfx('click')}catch(_){}conquest()});
/* ---------- Seasonal marathon ---------- */
const EV=[[/frost/i,'winterhol2'],[/tidal/i,'beach2'],[/sun/i,'elven1'],[/blossom/i,'nspring'],[/monsoon/i,'forest2'],[/harvest/i,'nautumn'],[/midnight|firework/i,'city1'],[/heart/i,'vamp2'],[/crypt|ghost|hollow|witch|grave/i,'vamp4']];
const TABS=[['map','🗺️','MAP'],['rw','🎁','REWARDS'],['q','📜','QUESTS'],['tr','🏆','TROPHIES']];
let sBusy=0;
function season(){const L=$('#svList');if(!L||sBusy)return;const hero=L.querySelector(':scope>.svh');if(!hero)return;sBusy=1;try{
 const name=hero.innerText||'',ev=EV.find(x=>x[0].test(name));hero.style.setProperty('--ebg',ART(ev?ev[1]:'forest4'));hero.classList.add('nxEv');
 /* group the children that follow each section heading */
 const kids=[...L.children];let cur=null;const sec={map:[],rw:[],q:[],tr:[]},order=['map','rw','q','tr'];let si=-1;
 kids.forEach(k=>{if(k===hero||k.tagName==='NX-STABS')return;if(k.matches('h2.qh')){si++;k.classList.add('nxHide');return}if(si>=0&&si<4)sec[order[si]].push(k);else if(si>=4)sec.tr.push(k)});
 let tab=ls('nx_sv_tab');if(!sec[tab])tab='map';
 const claim=list=>list.reduce((n,k)=>n+[...k.querySelectorAll('button')].filter(b=>!b.disabled&&/CLAIM|COLLECT/i.test(b.textContent)).length,0);
 let bar=L.querySelector(':scope>nx-stabs');if(!bar){bar=doc.createElement('nx-stabs');hero.after(bar)}
 bar.innerHTML=TABS.map(([k,e,l])=>{const c=k==='rw'||k==='q'?claim(sec[k]):0;return `<button type="button" data-st="${k}" class="${tab===k?'on':''}">${e} ${l}${c?`<em>${c}</em>`:''}</button>`}).join('');
 order.forEach(k=>sec[k].forEach(el=>el.classList.toggle('nxHide',k!==tab)));
 sec.map.forEach(el=>{if(el.classList.contains('mreg')){el.classList.add('nxReg');el.style.setProperty('--rbg',ART(ev?ev[1]:'forest4'))}});
 }finally{setTimeout(()=>{sBusy=0},0)}}
doc.addEventListener('click',e=>{const b=e.target.closest('#svList nx-stabs [data-st]');if(!b)return;ls('nx_sv_tab',b.dataset.st);try{sfx('click')}catch(_){}season()});
/* watch both lists */
[['#mapList',conquest],['#svList',season]].forEach(([q,fn])=>{const el=$(q);if(!el)return;new MutationObserver(()=>fn()).observe(el,{childList:true});fn()});
})();
