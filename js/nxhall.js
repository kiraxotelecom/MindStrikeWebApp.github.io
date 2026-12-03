/* MindStrike 2 Nexus — Hall of Glory with a high-score table per game (2.0.8).
   Tabs: each match type (top 5 from ms_lbm, old ms_lb entries sorted in by their label once), Boss Blitz (PRO.rush.best)
   and every mini game's own best (PRO.mg[key].b). Wraps the game's lbShow(). */
(function(){
const doc=document,$=s=>doc.querySelector(s);
const g=n=>{try{return Function('return typeof '+n+'!=="undefined"?'+n+':undefined')()}catch(e){return undefined}};
const MODES=[['Quick','⚔️','QUICK'],['Standard','🏛️','CAMPAIGN'],['War','🦅','CONQUEST'],['Endless','♾️','ETERNAL'],['Sudden','💀','LAST STAND']];
const TABS=MODES.map(m=>m[0]).concat(['gaunt','mini']);
let tab=null;try{tab=localStorage.getItem('nx_hall_tab')}catch(e){}if(!TABS.includes(tab))tab='Quick';
const LSg=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},LSs=(k,v)=>{try{Function('k','v','LS.set(k,v)')(k,v)}catch(e){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}};
const esc=x=>String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;');
/* one-time: sort the old mixed top 5 into the right tabs */
function migrate(){if(LSg('nx_lbm_mig',0))return;const L=LSg('ms_lbm',{}),old=LSg('ms_lb',[]),M=g('MATCH')||{};
 old.forEach(e=>{const d=String(e.d||'');let k='Quick';for(const key in M){if(M[key]&&M[key].label&&d.toUpperCase().endsWith(String(M[key].label).toUpperCase())){k=key;break}}
  const t=L[k]||[];t.push({n:e.n,s:e.s,d:d.replace(/ · [^·]*$/,'')});t.sort((a,b)=>b.s-a.s);L[k]=t.slice(0,5)});
 LSs('ms_lbm',L);LSs('nx_lbm_mig',1)}
const medal=i=>['🥇','🥈','🥉','IV','V'][i]||'';
function rows(list,empty){return list.length?list.map((e,i)=>`<nx-hr class="${i<3?'top':''}"><nx-hm>${medal(i)}</nx-hm><nx-hn><b>${esc(e.n||'UNKNOWN')}</b><small>${esc(e.d||'')}</small></nx-hn><nx-hs>${esc(e.s)}<small>${esc(e.u||'pts')}</small></nx-hs></nx-hr>`).join(''):`<nx-he>${empty}</nx-he>`}
function body(){const P=g('PRO')||{};
 if(MODES.some(m=>m[0]===tab)){const L=LSg('ms_lbm',{}),m=MODES.find(x=>x[0]===tab);return rows(L[tab]||[],`No ${m[2].toLowerCase()} champions yet. Win one to claim the top spot!`)}
 if(tab==='gaunt'){const b=(P.rush&&P.rush.best)||{k:0,t:0};if(!b.k)return `<nx-he>No Boss Blitz run yet. Find it in Mini Games.</nx-he>`;
  const t=b.t?`${Math.floor(b.t/60)}:${String(b.t%60).padStart(2,'0')}`:'';return rows([{n:(g('S')&&g('S').n1)||'YOU',d:t?'Best time '+t:'',s:b.k+'/5',u:'bosses'}],'')}
 const MI=g('MINI')||[],mg=P.mg||{},list=MI.filter(x=>!x.hid&&mg[x.k]&&mg[x.k].b>0).map(x=>({n:(x.e?x.e+' ':'')+String(x.n||x.k).replace(/^★\s*/,''),d:(mg[x.k].p||0)+' plays',s:mg[x.k].b,u:'best'}));
 if(mg.kiravault&&mg.kiravault.b>0)list.unshift({n:'🔐 KIRAVAULT',d:(mg.kiravault.p||0)+' plays',s:mg.kiravault.b,u:'best'});
 list.sort((a,b)=>b.s-a.s);return rows(list,'Play a mini game to set your first record.')}
function show(){migrate();const lb=$('#lb');if(!lb)return;
 const tabs=MODES.map(m=>`<button type="button" data-ht="${m[0]}" class="${tab===m[0]?'on':''}">${m[1]} ${m[2]}</button>`).join('')+`<button type="button" data-ht="gaunt" class="${tab==='gaunt'?'on':''}">⚔️ BOSS BLITZ</button><button type="button" data-ht="mini" class="${tab==='mini'?'on':''}">🎮 MINI GAMES</button>`;
 lb.innerHTML=`<nx-htabs>${tabs}</nx-htabs><nx-hbody>${body()}</nx-hbody>`;
 const sub=doc.querySelector('#s-hall .bm-sub');if(sub)sub.textContent='Your best in every game.'}
doc.addEventListener('click',e=>{const b=e.target.closest('#lb [data-ht]');if(!b)return;tab=b.dataset.ht;try{localStorage.setItem('nx_hall_tab',tab)}catch(_){}try{sfx('click')}catch(_){}show()});
const _ls=window.lbShow;window.lbShow=function(){try{_ls&&_ls.apply(this,arguments)}catch(e){}show()};
const clr=$('#clrLb');if(clr)clr.addEventListener('click',()=>{LSs('ms_lbm',{});show()});
const hall=$('#s-hall');if(hall)new MutationObserver(()=>{if(hall.classList.contains('on'))show()}).observe(hall,{attributes:true,attributeFilter:['class']});
})();
