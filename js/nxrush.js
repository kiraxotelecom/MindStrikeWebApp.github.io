/* MindStrike 2 Nexus — THE GAUNTLET tile in the Mini Games menu (2.0.7). The mode itself lives in js/nxduel.js (NXDUEL.rush). */
(function(){
const doc=document;
function card(){const L=doc.getElementById('miniList');if(!L||L.querySelector('#nrCard')||!window.NXDUEL||!NXDUEL.rush)return;let b0={k:0,t:0};try{b0=NXDUEL.rushBest()}catch(e){}
 const b=doc.createElement('button');b.id='nrCard';b.className='mgc';b.type='button';
 const bt=b0.t?` · ${Math.floor(b0.t/60)}:${String(b0.t%60).padStart(2,'0')}`:'';
 b.innerHTML=`<span class="mge">⚔️</span><div><b>THE GAUNTLET <em class="nvNew">NEW</em></b><small>Five bosses from five worlds, back to back. One life bar. How far can Aris go?</small><div class="mgchips2"><span>🏆 Best ${b0.k}/5${bt}</span><span>💰 rewards 3×/day</span></div></div>`;
 b.onclick=()=>{try{sfx('click')}catch(e){}NXDUEL.rush()};const v=L.querySelector('#nvCard');v?v.after(b):L.prepend(b)}
if(typeof window.miniUI==='function'){const _m=window.miniUI;window.miniUI=function(){const r=_m.apply(this,arguments);try{const o=doc.getElementById('nrCard');if(o)o.remove();card()}catch(e){}return r}}
const ml=doc.getElementById('miniList');if(ml)new MutationObserver(()=>{if(!ml.querySelector('#nrCard'))card()}).observe(ml,{childList:true});
card();
})();
