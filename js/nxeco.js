/* MindStrike 2 Nexus — economy reset (2.0.2).
   One-time progressive coin conversion for existing players:
     first 10,000 coins 1:1 · next 40,000 at 3:1 · everything above 50,000 at 10:1.
   Stored in PRO.eco2 = {from, to, seen}. New players are marked done silently.
   A popup explains it once, after the launch animation. */
(function(){
 const P=()=>Function('return typeof PRO!=="undefined"?PRO:null')();
 const conv=g=>Math.round(g<=10000?g:10000+Math.min(40000,g-10000)/3+Math.max(0,g-50000)/10);
 function save(p){try{Function('p','LS.set("ms_pro",p)')(p)}catch(e){}}
 function migrate(){const p=P();if(!p||p.eco2)return null;
  const g=Math.max(0,Math.floor(p.gold||0)),old=(p.m||0)>0||g>0;
  if(!old||g<=10000){p.eco2={from:g,to:g,seen:1};save(p);return null}
  const to=conv(g);p.gold=to;p.eco2={from:g,to,seen:0};save(p);
  try{profUI()}catch(e){}return p.eco2}
 const f=n=>Number(n).toLocaleString('en-US');
 function pop(){const p=P();if(!p||!p.eco2||p.eco2.seen)return;
  if(document.getElementById('spl')&&getComputedStyle(document.getElementById('spl')).display!=='none'&&!document.getElementById('spl').classList.contains('out'))return setTimeout(pop,700);
  const e=p.eco2,st=document.createElement('style');
  st.textContent=`nx-eco{position:fixed;inset:0;z-index:99990;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(5,4,12,.78);backdrop-filter:blur(4px);font-family:inherit}
nx-eco nx-card{display:block;max-width:360px;width:100%;background:linear-gradient(160deg,#2a1d0e,#120c1e);border:2px solid #d8a84a;border-radius:18px;padding:20px 18px 16px;color:#f6ead0;text-align:center;box-shadow:0 18px 60px rgba(0,0,0,.6),inset 0 0 30px rgba(216,168,74,.15);animation:nxEcoIn .45s cubic-bezier(.2,1.4,.4,1)}
nx-eco nx-h{display:block;font-weight:900;font-size:20px;letter-spacing:.06em;color:#ffd47a;margin-bottom:6px}
nx-eco nx-p{display:block;font-size:13.5px;line-height:1.45;opacity:.92;margin:6px 0}
nx-eco nx-row{display:flex;align-items:center;justify-content:center;gap:10px;margin:12px 0;font-weight:900;font-size:22px}
nx-eco nx-row nx-o{opacity:.55;text-decoration:line-through;font-size:17px}
nx-eco nx-t{display:block;font-size:12px;opacity:.75;margin:8px 0 12px;text-align:left;background:rgba(255,255,255,.05);border-radius:10px;padding:8px 10px;line-height:1.5}
nx-eco nx-btn{display:block;background:linear-gradient(#ffcf5a,#c98a1c);color:#2a1600;font-weight:900;letter-spacing:.08em;border-radius:12px;padding:12px;cursor:pointer;box-shadow:0 4px 0 #7a4f0a}
nx-eco nx-btn:active{transform:translateY(3px);box-shadow:0 1px 0 #7a4f0a}
@keyframes nxEcoIn{from{transform:scale(.7);opacity:0}to{transform:none;opacity:1}}`;
  document.head.appendChild(st);
  const w=document.createElement('nx-eco');
  w.innerHTML=`<nx-card><nx-h>⚖️ THE NEXUS TREASURY</nx-h>
<nx-p>MindStrike 2 has a new, fairer economy. Your coins were converted once:</nx-p>
<nx-row><nx-o>💰 ${f(e.from)}</nx-o>→<span style="all:unset;color:#ffd47a">💰 ${f(e.to)}</span></nx-row>
<nx-t>• First 10,000 coins: kept 1 : 1<br>• Next 40,000: 3 : 1<br>• Above 50,000: 10 : 1<br>Your XP, cards, skins, gear and gems are untouched. Shop prices stay the same.</nx-t>
<nx-p>New in the Armory: gear levels 6–10, Market rerolls and a weekly gem exchange.</nx-p>
<nx-btn role="button" tabindex="0">GOT IT</nx-btn></nx-card>`;
  const close=()=>{e.seen=1;save(p);w.remove()};
  w.querySelector('nx-btn').onclick=close;
  document.body.appendChild(w);try{sfx('powerup')}catch(_){}}
 const run=()=>{try{migrate()}catch(e){}setTimeout(pop,1800)};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
 window.NXECO={conv};
})();
