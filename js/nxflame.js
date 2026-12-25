/* MindStrike 2 Nexus — COLD FIRE (2.0.33): every Daily Strike streak flame is grey and still until today's run is played, then it burns.
   Places: the Streak box on home, the DAILY STRIKE tile in Arena Trials, the Daily Strike card. "Played" = PRO.dl is today (one play per day keeps the streak).
   Coming home after today's first run plays a short ignite animation once (LS 'nx_lit' = the day it was shown).
   Console test: NXFLAME.ignite() */
(function(){
const doc=document,W=window,$=s=>doc.querySelector(s);
const lit=()=>{try{return PRO.dl===today()}catch(e){return true}};
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const box=()=>$('#prof .pks>span:first-child');
function ignite(){const b=box();if(!b)return;b.classList.remove('nxIgn');void b.offsetWidth;b.classList.add('nxIgn');
 try{sfx('whoosh')}catch(e){}setTimeout(()=>{const x=box();x&&x.classList.remove('nxIgn')},1300)}
function home(){const b=box();if(!b)return;const on=lit();b.classList.toggle('nxCold',!on);b.setAttribute('aria-label',on?'Daily streak, done today':'Daily streak, play Daily Strike to light the fire');
 if(on&&ls('nx_lit')!==today()&&$('#s-home').classList.contains('on')){ls('nx_lit',today());setTimeout(ignite,450)}}
function trials(){if(lit())return;const s=$('#evBody [data-ev="goDaily"] small');if(!s||s.querySelector('.nxCold'))return;
 const e=s.querySelector('ms-ea');if(e){e.classList.add('nxCold');return}
 if(s.innerHTML.includes('🔥'))s.innerHTML=s.innerHTML.replace('🔥','<i class="nxCold">🔥</i>')}
function card(){const c=!lit();doc.querySelectorAll('#dsBody .dxFl').forEach(f=>f.classList.toggle('nxCold',c))}
[['evChoose',trials],['dsRender',card]].forEach(([n,f])=>{const o=W[n];if(o)W[n]=function(){const r=o.apply(this,arguments);try{f()}catch(e){}return r}});
const p=$('#prof');if(p)new MutationObserver(home).observe(p,{childList:true});
const h=$('#s-home');if(h)new MutationObserver(home).observe(h,{attributes:true,attributeFilter:['class']});
/* a new day while the game is open puts the fire out */
setInterval(home,60000);doc.addEventListener('visibilitychange',()=>{if(!doc.hidden)home()});
if(lit())ls('nx_lit',today());home();
W.NXFLAME={ignite,home};
})();
