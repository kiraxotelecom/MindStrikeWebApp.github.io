/* MindStrike 2 Nexus — KEYPAD GUARD (Phase 6). Players complained that typing 222 when the range is 1–100 meant deleting digits
   and losing time. Now a digit that would push the number past the range is refused on the spot (the key flashes red, the
   number shakes and a small "max 100" tag shows), and keys that can no longer fit are dimmed while you type.
   Covers the shared keypads built by keypad() in js/02.js (#kp → #num, #dkp → #dNum, #mgKp → #mgNum) and the physical keyboard.
   The duel keypad (#ndKeys) has the same rule inside js/nxduel.js key(). Styles: nxkeys.css. */
(function(){
const doc=document,$=s=>doc.querySelector(s);
const g=n=>{try{return Function('return typeof '+n+'!=="undefined"?'+n+':undefined')()}catch(e){return undefined}};
const INP={kp:'#num',dkp:'#dNum',mgKp:'#mgNum'};
function rng(inp){let lo=1,hi=0;try{const id=inp.id;
 if(id==='num'){const G=g('G');if(G){lo=G.lo||1;hi=G.hi||0}}
 else if(id==='dNum'){const D=g('D'),r=D&&D.dr&&D.dr[D.r];if(r){lo=r[0];hi=r[1]}}
 else if(id==='mgNum'){const X=g('X');if(X){lo=X.lo||1;hi=X.hi||0}}
 if(inp.dataset.max)hi=+inp.dataset.max}catch(e){}return [lo,hi]}
/* can digit d be added to value v and still be a number inside lo..hi (or the start of one)? */
const fits=(v,d,lo,hi)=>{if(!hi)return true;if(v===''&&d==='0'&&lo>=1)return false;const s=v+d;return s.length<=String(hi).length&&+s<=hi};
window.NXKEYS={fits};
function reject(plate,key,hi,lo){
 if(key){key.classList.remove('kno');void key.offsetWidth;key.classList.add('kno');setTimeout(()=>key.classList.remove('kno'),450)}
 if(plate){plate.animate([{translate:'0 0'},{translate:'-8px 0'},{translate:'7px 0'},{translate:'-4px 0'},{translate:'0 0'}],{duration:320});
  let t=plate.querySelector('nx-kpmax');if(!t){t=doc.createElement('nx-kpmax');plate.appendChild(t)}t.textContent=lo!=null?lo+'–'+hi:'max '+hi;t.classList.remove('on');void t.offsetWidth;t.classList.add('on')}
 try{g('tone')&&Function('tone(160,.08,"square")')()}catch(e){}try{navigator.vibrate&&navigator.vibrate(30)}catch(e){}}
const inpFor=kp=>kp&&(INP[kp.id]?$(INP[kp.id]):kp.parentElement&&kp.parentElement.querySelector('input'));
doc.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.kp button');if(!b)return;const d=b.textContent.trim();
 /* STRIKE with a number outside the range: clear it for the player instead of making them delete */
 if(b.classList.contains('st')){const inp=inpFor(b.parentElement);if(!inp||!inp.value)return;const [lo,hi]=rng(inp),v=+inp.value;if(!hi||(v>=lo&&v<=hi))return;
  e.stopPropagation();e.preventDefault();inp.value='';b.classList.remove('rdy');reject(inp.closest('.plate')||inp.parentElement,null,hi,lo);return}
 if(!/^\d$/.test(d))return;
 const inp=inpFor(b.parentElement);if(!inp)return;const [lo,hi]=rng(inp);if(fits(inp.value,d,lo,hi))return;
 e.stopPropagation();e.preventDefault();inp.value='';const st=b.parentElement.querySelector('.st');st&&st.classList.remove('rdy');reject(inp.closest('.plate')||inp.parentElement,b,hi)},true);
/* physical keyboard: same screens js/02.js listens on */
addEventListener('keydown',e=>{if(e.key==='Enter'){const on=id=>{const s=doc.getElementById(id);return !!(s&&s.classList.contains('on'))};const inp=on('s-mg')?$('#mgNum'):on('s-daily')?$('#dNum'):on('s-game')?$('#num'):null;
  if(inp&&inp.value){const [lo,hi]=rng(inp),v=+inp.value;if(hi&&(v<lo||v>hi)){e.stopImmediatePropagation();e.preventDefault();inp.value='';reject(inp.closest('.plate')||inp.parentElement,null,hi,lo)}}return}
 if(!/^\d$/.test(e.key))return;const on=id=>{const s=doc.getElementById(id);return !!(s&&s.classList.contains('on'))};
 const inp=on('s-mg')?$('#mgNum'):on('s-daily')?$('#dNum'):on('s-game')?$('#num'):null;if(!inp)return;const [lo,hi]=rng(inp);if(fits(inp.value,e.key,lo,hi))return;
 e.stopImmediatePropagation();e.preventDefault();inp.value='';const kpId=Object.keys(INP).find(k=>INP[k]==='#'+inp.id),kp=kpId&&doc.getElementById(kpId);
 const key=kp&&[...kp.querySelectorAll('button')].find(x=>x.textContent.trim()===e.key);reject(inp.closest('.plate')||inp.parentElement,key,hi)},true);
/* dim the keys that can no longer fit, and pop the number when it changes */
const last=new WeakMap();
setInterval(()=>{doc.querySelectorAll('.kp').forEach(kp=>{if(!kp.offsetParent)return;const inp=inpFor(kp);if(!inp)return;const [lo,hi]=rng(inp);
 kp.querySelectorAll('button').forEach(b=>{const d=b.textContent.trim();if(/^\d$/.test(d)){const x=!fits(inp.value,d,lo,hi);b.classList.toggle('kx',x);b.classList.toggle('k0',x&&d==='0'&&!inp.value)}});
 if(last.get(inp)!==inp.value){const grew=(inp.value||'').length>(last.get(inp)||'').length;last.set(inp,inp.value);if(grew)inp.animate([{transform:'scale(1)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],{duration:160})}})},120);
})();
