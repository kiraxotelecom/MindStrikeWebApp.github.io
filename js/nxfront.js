/* MindStrike 2 Nexus — Imperial Frontier layout (2.0.3).
   The map screen used to stack 8+ cards above the map. After the game draws #wmGen this regroups them:
   regions + energy stay on top (moved, not copied, so the energy timer keeps working), the generals become one
   card with three chips, the Gate and today's twists show only when they matter, and the guides (vault hints,
   number omens, a quiet twist day) fold into one "Field Notes" row below the map. */
(function(){
 const doc=document,KEY='nx_wmNotes';let busy=0;
 const txt=e=>(e&&e.textContent||'').trim();
 const role=s=>/defeated/i.test(s)?'✔ Defeated':/Supreme/i.test(s)?'Supreme · beyond the Gate':/Route/i.test(s)?'Route general':s;
 function reorg(){const box=doc.getElementById('wmGen'),map=doc.getElementById('wmBox');if(!box||!map||box.querySelector('nx-gens'))return;
  busy=1;try{
  const cards=[...box.children],gens=[],notes=[];let twist=null,gate=null;
  cards.forEach(c=>{if(!c.classList.contains('wmG'))return;
   if(c.classList.contains('wmRg')){c.classList.add('nxTight');return}
   if(c.classList.contains('wmHp')){c.classList.add('nxTight');return}
   const t=txt(c.querySelector('b'));
   if(c.classList.contains('wmTw')){
    if(/TWISTS/i.test(t)){if(/Quiet day/i.test(txt(c.querySelector('small'))))notes.push(c);else{twist=c;c.classList.add('nxTight')}}
    else if(/GATE/i.test(t)){gate=c;c.classList.add('nxTight','nxGate')}
    else notes.push(c);return}
   gens.push(c)});
  /* generals → one card with chips */
  if(gens.length){const g=doc.createElement('nx-gens');g.className='wmG nxGens';
   g.innerHTML='<nx-gh>⚔️ GENERALS OF THIS REGION</nx-gh><nx-grow></nx-grow>';const row=g.querySelector('nx-grow');
   gens.forEach(c=>{const ch=doc.createElement('nx-gc');if(c.classList.contains('dn'))ch.className='dn';
    const ic=c.querySelector('span'),nm=txt(c.querySelector('b')),rl=role(txt(c.querySelector('small')));
    ch.innerHTML=`<nx-gi>${ic?ic.innerHTML:'🎖️'}</nx-gi><nx-gn></nx-gn><nx-gr></nx-gr>`;ch.querySelector('nx-gn').textContent=nm;ch.querySelector('nx-gr').textContent=rl;
    if(/Supreme/i.test(rl))ch.classList.add('sup');row.appendChild(ch)});
   gens[0].before(g);gens.forEach(c=>c.remove())}
  if(gate)box.appendChild(gate);if(twist)box.appendChild(twist);
  /* guides → collapsible Field Notes under the map */
  const old=doc.querySelector('nx-notes');if(old)old.remove();
  if(notes.length){const n=doc.createElement('nx-notes');let open=0;try{open=localStorage.getItem(KEY)==='1'}catch(e){}
   const bits=notes.map(c=>{const t=txt(c.querySelector('b')),s=txt(c.querySelector('small'));
    return /VAULT/i.test(t)?'🗝️ '+((s.match(/^\d+ hidden vaults?/)||['vault hints'])[0]):/OMEN/i.test(t)?'🔎 omen guide':/TWIST/i.test(t)?'🎲 quiet day':'📜 '+t.toLowerCase()});
   n.innerHTML=`<nx-nh role="button" tabindex="0" aria-expanded="${open}"><nx-nt>📜 FIELD NOTES</nx-nt><nx-ns></nx-ns><nx-nc>${open?'▲':'▼'}</nx-nc></nx-nh><nx-nb></nx-nb>`;
   n.querySelector('nx-ns').textContent=bits.join(' · ');const body=n.querySelector('nx-nb');notes.forEach(c=>{c.classList.add('nxTight');body.appendChild(c)});
   if(open)n.classList.add('open');
   const tog=()=>{const o=!n.classList.contains('open');n.classList.toggle('open',o);n.querySelector('nx-nc').textContent=o?'▲':'▼';n.querySelector('nx-nh').setAttribute('aria-expanded',o);try{localStorage.setItem(KEY,o?'1':'0')}catch(e){}try{sfx('click')}catch(e){}};
   const h=n.querySelector('nx-nh');h.onclick=tog;h.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tog()}};
   map.after(n)}
  }catch(e){}finally{busy=0}}
 function init(){const box=doc.getElementById('wmGen');if(!box)return;
  new MutationObserver(()=>{if(!busy)reorg()}).observe(box,{childList:true});reorg()}
 if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',init);else init();
})();
