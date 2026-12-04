/* MindStrike 2 Nexus — JAM BREAKER.
   A boss jams your hot/cold hints (sand trick every 3rd round, Empress edict in round 4)
   and you still hit the exact secret: points ×2, +15 coins (scaled like other coin rewards),
   and a quick pop. Needs at least 2 guesses (a lucky first shot already pays a gem).
   Pays once per round, solo vs computer only, never in previews.
   Wraps the global award() from js/02.js and adds a chip to the result card (#s-end). */
(function(){
 const get=s=>{try{return Function('return typeof '+s+'!=="undefined"?'+s+':null')()}catch(e){return null}};
 const css=document.createElement('style');
 css.textContent=`nx-jb{position:fixed;left:50%;top:38%;z-index:99980;pointer-events:none;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:6px;font-family:inherit;animation:nxJbIn 1.7s cubic-bezier(.2,1.4,.4,1) forwards}
nx-jb b{font-size:clamp(28px,9vw,54px);font-weight:900;letter-spacing:.04em;color:#fff;white-space:nowrap;text-shadow:0 0 12px #7af,0 0 28px #a6f,0 3px 0 #315;-webkit-text-stroke:1px #2a1650}
nx-jb i{font-style:normal;font-size:clamp(16px,5vw,24px);font-weight:800;color:#ffe066;text-shadow:0 2px 6px #000;animation:nxJbPulse .45s ease-in-out 3}
nx-jb s{position:absolute;inset:-40px -60px;text-decoration:none;background:radial-gradient(circle,rgba(140,110,255,.55),transparent 65%);z-index:-1;animation:nxJbRing 1.2s ease-out forwards}
@keyframes nxJbIn{0%{opacity:0;transform:translate(-50%,-50%) scale(.3) rotate(-8deg)}18%{opacity:1;transform:translate(-50%,-50%) scale(1.15) rotate(3deg)}30%{transform:translate(-50%,-50%) scale(1) rotate(0)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-70%) scale(1)}}
@keyframes nxJbPulse{50%{transform:scale(1.2)}}
@keyframes nxJbRing{0%{transform:scale(.2);opacity:1}100%{transform:scale(1.6);opacity:0}}
@media (prefers-reduced-motion:reduce){nx-jb,nx-jb i,nx-jb s{animation-duration:.01s;animation-iteration-count:1}nx-jb{animation:none;opacity:1}}`;
 document.head.appendChild(css);

 function pop(c){const old=document.querySelector('nx-jb');if(old)old.remove();
  const e=document.createElement('nx-jb');e.innerHTML=`<s></s><b>🌀 JAM BREAKER!</b><i>×2 · +${c} 💰</i>`;
  document.body.appendChild(e);setTimeout(()=>e.remove(),1800);
  try{const b=get('burst');b&&b(['🌀','💥','💰','⚡'],28)}catch(x){}
  try{const t=get('tone');if(t){t(660,.12,'square',.12);setTimeout(()=>t(990,.18,'square',.12),120)}}catch(x){}
  try{navigator.vibrate&&navigator.vibrate([40,30,80])}catch(x){}}

 const oAward=get('award');
 if(oAward){window.award=function(who,tries,risky){const r=oAward.apply(this,arguments);
  try{const G=get('G'),P=get('PRO');
   if(r&&who===0&&G&&G.mode==='AI'&&G.cur===0&&G.jam&&tries>=2&&G.pg&&G.pg[G.pg.length-1]===G.secret&&G._jbR!==G.round){
    G._jbR=G.round;const add=r.pts;G.score[0]+=add;r.pts+=add;
    let c=0;if(P&&!P.pv){const cx=get('cx');c=cx?cx(15):15;P.gold=(P.gold||0)+c;try{get('LS').set('ms_pro',P)}catch(x){}}
    G.jb=G.jb||{n:0,p:0,c:0};G.jb.n++;G.jb.p+=add;G.jb.c+=c;pop(c)}}catch(e){}
  return r}}

 /* result card: the boss duel can delay or rebuild it, so re-add the chip whenever it renders */
 function chip(){const G=get('G'),jb=G&&G.jb;if(!jb||!jb.n)return;const vm=document.querySelector('#s-end .vp .vm');if(!vm||vm.querySelector('.nxjb'))return;
  const s=document.createElement('span');s.className='nxjb';s.textContent=`🌀 ${jb.n>1?jb.n+'× ':''}jam break +${jb.p} · 💰${jb.c}`;vm.appendChild(s)}
 const end=document.getElementById('s-end');
 if(end)new MutationObserver(chip).observe(end,{childList:true,subtree:true});
})();
