
/* v158: ARIS'S DAILY MISSION. One small, specific task from Aris each day (same one for every player, picked by the date, never the same as yesterday). Done = a coin bonus, or on about 1 day in 5 a gem (the reward is shown on the card, so it is never a surprise). Paid automatically when the task is done. A habit streak counts days in a row you finished it. State: PRO.am = {d: day, id, p: progress, t: target, b: base coins, g: gem reward (0/1), ok: done, hs: habit streak, ld: last day done, li: last mission id}. Events: round hits come from award() (tries, difficulty, combo) and everything else rides on qEv (win, clean, hardwin, blaze, daily). Add a mission = one row in AM: [id, text, target, test(event), reward weight]. */
(function(){
const AM=[
 ['h3','Hit a number in 3 guesses or fewer on Medium or Hard',1,e=>e.k==='hit'&&e.d!=='Easy'&&e.t<=3,1],
 ['h4','Hit a number in 4 guesses or fewer on Hard',1,e=>e.k==='hit'&&e.d==='Hard'&&e.t<=4,1.3],
 ['cb3','Win 3 rounds in a row (a ×3 combo)',1,e=>e.k==='hit'&&e.c>=3,.9],
 ['bl','Make 2 blazing-hot guesses',2,e=>e.k==='blaze',1],
 ['cl','Win a match without using a power-up',1,e=>e.k==='clean',1],
 ['hw','Win a match on Hard',1,e=>e.k==='hardwin',1.1],
 ['m2','Win 2 matches against Kiraxo',2,e=>e.k==='win',1],
 ['ds','Play today’s Daily Strike',1,e=>e.k==='daily',.8]];
function amInit(){const dk=today();let a=PRO.am;if(a&&a.d===dk&&AM.some(x=>x[0]===a.id))return a;
 const r=mul(seed('am'+dk)),pool=AM.filter(x=>x[0]!==(a&&a.id)),m=pool[Math.floor(r()*pool.length)],g=r()<.2?1:0;
 a=PRO.am={d:dk,id:m[0],p:0,t:m[2],b:Math.round((60+rk()*12)*m[4]/5)*5,g,ok:0,hs:(a&&a.hs)||0,ld:(a&&a.ld)||'',li:a&&a.id||''};LS.set('ms_pro',PRO);return a}
const hab=a=>(a.ld===today()||a.ld===ydy())?(a.hs||0):0;
function amUI(){const b=$('#amCard');if(!b)return;const a=amInit(),m=AM.find(x=>x[0]===a.id),hs=hab(a),hb=hs>1?' · 🔥 '+hs+'-DAY HABIT':'',rw=a.g?'💎 1 gem':'💰 '+a.b,
 h=a.ok?`<i>✅</i><div><b>ARIS’S MISSION · DONE${hb}</b><small>${m[1]}</small><span class="amb"><u style="width:100%"></u></span></div><em>Back<br>tomorrow</em>`
 :`<i>🏛️</i><div><b>ARIS’S MISSION${hb}</b><small>${m[1]}${a.t>1?' · '+a.p+'/'+a.t:''}</small><span class="amb"><u style="width:${(a.p/a.t*100).toFixed(0)}%"></u></span></div><em>${rw}</em>`;
 if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h}b.classList.toggle('dn',!!a.ok);b.setAttribute('aria-label','Aris’s mission: '+m[1]+(a.ok?', done':', reward '+rw));try{if(window.__amHook)window.__amHook(a,m[1],rw,hs)}catch(e){}}
function done(){const a=amInit();if(a.ok)return;a.ok=1;a.p=a.t;a.hs=(a.ld===ydy()?(a.hs||0):0)+1;a.ld=today();
 if(a.g)gems(1,'Aris’s mission');else grant({c:cx(a.b)});LS.set('ms_pro',PRO);
 try{if(!a.g)toast(`🏛️ <b>ARIS’S MISSION COMPLETE</b><br><small>💰 +${cx(a.b)}${a.hs>1?' · 🔥 '+a.hs+'-day habit':''}</small>`);burst(['🪙','✨','🏛️'],30);sfx('powerup')}catch(e){}
 try{ARIS.amDone()}catch(e){}amUI();try{profUI()}catch(e){}}
function amEv(ev,n){const a=amInit();if(a.ok)return;const m=AM.find(x=>x[0]===a.id);if(!m||!m[3](ev))return;a.p=Math.min(a.t,a.p+(n||1));LS.set('ms_pro',PRO);if(a.p>=a.t)done();else amUI()}
const _q=qEv;qEv=function(e,n){const r=_q.apply(this,arguments);try{amEv({k:e},n===undefined?1:n)}catch(x){}return r};
const _pf2=profUI;profUI=function(){const r=_pf2.apply(this,arguments);try{amUI()}catch(e){}return r};
$('#amCard').onclick=()=>{sfx('click');const a=amInit(),m=AM.find(x=>x[0]===a.id),t=a.ok?'Today’s mission is done! Come back tomorrow for a new one.':'Today’s mission: '+m[1]+'. Reward: '+(a.g?'1 gem':a.b+' coins')+'.';
 if(!document.documentElement.classList.contains('noaris')&&window.ARIS&&ARIS.homeSay)ARIS.homeSay(t,'think');else toast('🏛️ <b>ARIS’S MISSION</b><br><small>'+t+'</small>')};
setInterval(()=>{if(!document.hidden)amUI()},30000);
amUI();window.__am={ev:amEv,ui:amUI};
})();
