/* MindStrike 2 Nexus — TIDY RESULT FOOTER (2.0.25). Daily Strike / Daily Echo, Colosseum (weekly) and Friend Challenge results used to end in a
   2×2 grid of mixed buttons. After the game draws the result (rsAfter in js/02.js) this re-arranges the same buttons (ids and click handlers kept):
     🧊 streak-freeze card (daily only): icon, 3 owned pips, price button (#fzB, bought by the game's own click handler)
     📸 BRAG CARD: the one primary action, full width
     secondary row: equal icon buttons (🏆 Board, 🏟️ Arena, 🏠 Menu)
   Styles: nxresbar.css. No edits to js/02.js. */
(function(){
const doc=document,$=s=>doc.querySelector(s);
const g=n=>{try{return Function('return typeof '+n+'!=="undefined"?'+n+':undefined')()}catch(e){return undefined}};
const SEC={lbB:['🏆','BOARD'],evBd:['🏆','BOARD'],evHub:['🏟️','ARENA'],rsMenu:['🏠','MENU']};
function fzPaint(c){const P=g('PRO')||{},n=Math.min(3,P.fz||0),cost=g('FZC')||0,full=n>=3;
 c.classList.toggle('full',full);
 c.querySelector('nx-fzp').innerHTML=[0,1,2].map(i=>`<u class="${i<n?'on':''}"></u>`).join('');
 const b=c.querySelector('#fzB');b.innerHTML=full?'✓ FULL':`💰 ${cost}`;b.setAttribute('aria-label',full?'Streak freezes full':'Buy a streak freeze for '+cost+' coins')}
function tidy(){const rs=$('#ends .rs2');if(!rs||rs.dataset.nxrb)return;const pri=rs.querySelector('#rsBrag');if(!pri)return;rs.dataset.nxrb=1;
 const foot=doc.createElement('nx-rfoot');
 const fz=rs.querySelector('#fzB');
 if(fz){const c=doc.createElement('nx-rfz');c.innerHTML='<i>🧊</i><span><b>STREAK FREEZE</b><nx-fzp></nx-fzp></span>';c.appendChild(fz);foot.appendChild(c);fzPaint(c);
  fz.addEventListener('click',()=>setTimeout(()=>fzPaint(c),0))}
 /* Colosseum: RUN AGAIN / BONUS RUN is the one primary; Brag moves into the row. "No runs left" becomes a quiet strip. */
 const alt=[...rs.querySelectorAll('button.rsPri')].find(x=>x!==pri);const row=doc.createElement('nx-rrow');
 if(alt&&!alt.disabled){foot.appendChild(alt);pri.classList.remove('rsPri');pri.classList.add('nxSec');pri.innerHTML='<i>📸</i><small>BRAG</small>';row.appendChild(pri)}
 else{if(alt){alt.classList.remove('rsPri');alt.classList.add('nxDone');foot.appendChild(alt)}pri.innerHTML='📸 BRAG CARD';foot.appendChild(pri)}
 Object.keys(SEC).forEach(id=>{const b=rs.querySelector('#'+id);if(!b)return;b.innerHTML=`<i>${SEC[id][0]}</i><small>${SEC[id][1]}</small>`;b.classList.add('nxSec');row.appendChild(b)});
 row.style.setProperty('--n',row.children.length);if(row.children.length)foot.appendChild(row);
 rs.querySelectorAll('.rsBtns').forEach(x=>{if(!x.children.length)x.remove()});
 rs.appendChild(foot);try{g('rsFit')()}catch(e){}}
const o=window.rsAfter;
if(typeof o==='function')window.rsAfter=function(){const r=o.apply(this,arguments);try{tidy()}catch(e){}return r};
})();
