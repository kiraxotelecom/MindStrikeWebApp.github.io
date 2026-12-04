/* MindStrike 2 Nexus — GIFT HINTS.
   Rare surprise: now and then a missed guess shows a TRAIT of the secret (odd/even, 3 times table, digit sum…)
   instead of the hot/cold hint. Higher/lower is always kept.
   Chance per miss: 1 in 20 in a boss fight's scoreboard (G.cf.boss), 1 in 40 in other solo matches.
   Never in the Boss Duel (G.boss / nxduel), mini games, Daily (Blind Week), online, 2-player, the tutorial or previews.
   At most one gift per turn, and each trait only once per match. The trait is always true and must cut the numbers still possible.
   Wraps the global strike() from js/02.js (and rebinds #strike, which held the old reference).
   Console test: NXGIFT.force=1 (every miss), NXGIFT.force=0 (normal). */
(function(){
 const get=s=>{try{return Function('return typeof '+s+'!=="undefined"?'+s+':null')()}catch(e){return null}};
 const API=window.NXGIFT={force:0,shown:0};

 const isPrime=n=>{if(n<2)return false;for(let i=2;i*i<=n;i++)if(n%i===0)return false;return true};
 const dsum=n=>String(Math.abs(n)).split('').reduce((a,b)=>a+ +b,0);
 const isSq=n=>n>0&&Math.round(Math.sqrt(n))**2===n;
 /* each trait: key (once per match), test(s) -> text or '' when it doesn't apply */
 const TRAITS=[
  ['par',s=>s%2?'It is ODD':'It is EVEN'],
  ['five',s=>s%5===0?'It ends in 0 or 5':'It does NOT end in 0 or 5'],
  ['three',s=>s%3===0?'It is in the 3× table':'It is NOT in the 3× table'],
  ['prime',s=>isPrime(s)?'It is a PRIME number':''],
  ['sq',s=>isSq(s)&&s>1?`It is a square: ${Math.sqrt(s)}×${Math.sqrt(s)}`:''],
  ['dsum',s=>s>=10?`Its digits add up to ${dsum(s)}`:''],
  ['last',s=>s>=10?`It ends in ${s%10}`:''],
  ['twin',s=>s>=11&&/^(\d)\1+$/.test(String(s))?'Its digits are all the same':''],
  ['dig',s=>s>=10?`It has ${String(s).length} digits`:'It has 1 digit']];
 /* the matching rule for a trait, used to measure how much it narrows the range */
 function fits(key,s,n){switch(key){
  case'par':return n%2===s%2;case'five':return(n%5===0)===(s%5===0);case'three':return(n%3===0)===(s%3===0);
  case'prime':return isPrime(n);case'sq':return isSq(n)&&n>1;case'dsum':return n>=10&&dsum(n)===dsum(s);
  case'last':return n>=10&&n%10===s%10;case'twin':return n>=11&&/^(\d)\1+$/.test(String(n));
  case'dig':return String(n).length===String(s).length}return true}

 function pick(G){const s=G.secret,lo=G.kLo,hi=G.kHi,tot=hi-lo+1;if(!(tot>=4)||tot>5000)return null;
  const used=G._gift||(G._gift={});const ok=[];
  for(const[k,f]of TRAITS){if(used[k])continue;const t=f(s);if(!t)continue;
   let c=0;for(let n=lo;n<=hi;n++)if(fits(k,s,n))c++;
   /* useful: removes at least a quarter of what's left; not a giveaway: leaves 2 or more */
   if(c>=2&&c<=tot*.75)ok.push({k,t,c})}
  if(!ok.length)return null;return ok[Math.floor(Math.random()*ok.length)]}

 function canGift(G){if(!G||G.done||G.busy||G.boss||G.mode!=='AI'||G.cur!==0||G.jam)return false;
  const P=get('PRO');if(P&&P.pv)return false;
  if(get('RUSHW'))return false;
  const tut=document.getElementById('nxTut');if(tut&&tut.getClientRects().length)return false;/* tutorial overlay open */
  return true}

 function pop(t){const old=document.querySelector('nx-gift');if(old)old.remove();
  const e=document.createElement('nx-gift');e.setAttribute('aria-live','polite');
  e.innerHTML=`<s></s><u>🎁</u><b>GIFT HINT</b><i></i>`;e.querySelector('i').textContent=t;
  document.body.appendChild(e);setTimeout(()=>e.remove(),2600);
  try{const b=get('burst');b&&b(['🎁','✨','⭐','🎀'],22)}catch(x){}
  try{const tn=get('tone');if(tn){tn(784,.1,'triangle',.12);setTimeout(()=>tn(1047,.1,'triangle',.12),110);setTimeout(()=>tn(1319,.2,'triangle',.12),220)}}catch(x){}
  try{navigator.vibrate&&navigator.vibrate([30,40,30])}catch(x){}}

 const oStrike=get('strike');if(!oStrike)return;
 window.strike=function(){const G0=get('G'),n0=G0&&G0.hist?G0.hist.length:-1,w0=G0&&G0.cur,r0=G0&&G0.round;
  const r=oStrike.apply(this,arguments);
  try{const G=get('G');if(G!==G0||!G||w0!==0||!G.hist||G.hist.length!==n0+1)return r;
   const h=G.hist[G.hist.length-1];if(!h||h.d==='✓'||!h.t||!canGift(G))return r;
   if(G._giftR===r0+':'+w0)return r;
   const rate=API.force||(G.cf&&G.cf.boss?1/20:1/40);if(Math.random()>=rate)return r;
   const tr=pick(G);if(!tr)return r;
   G._gift[tr.k]=1;G._giftR=r0+':'+w0;API.shown++;
   h.t=null;h.gift=1;/* the temperature is swapped for the gift */
   const render=get('render');if(render)render(`🎁 ${h.d==='↑'?'Higher':'Lower'} — ${tr.t}`);
   pop(tr.t)}catch(e){}
  return r};

 /* history chips: a gift guess shows 🎁 instead of ❔ */
 const oRender=get('render');
 if(oRender)window.render=function(){const r=oRender.apply(this,arguments);
  try{const G=get('G');if(G&&G.hist&&G.hist.some(h=>h.gift)){const sp=document.querySelectorAll('#hist span');
   G.hist.forEach((h,i)=>{if(h.gift&&sp[i]){sp[i].textContent=sp[i].textContent.replace('❔','🎁');sp[i].classList.add('nxgiftc')}})}}catch(e){}
  return r};

 const b=document.getElementById('strike');if(b)b.onclick=()=>window.strike();
})();
