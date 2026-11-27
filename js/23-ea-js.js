(function(){
/* v202: premium art replaces the most common emojis. Add a symbol to the sprite, then one line here. Faces, animals and place emojis stay as emoji on purpose. */
const A={'⭐':'star','💎':'gem','💰':'coin','🪙':'coin','✨':'spark','🔥':'flame','🏆':'trophy','⚔':'swords','👑':'crown','🛡':'shield','🎯':'target','⚡':'bolt','🎁':'gift','🔒':'lock','❤':'heart','🗺':'map','🏅':'medal','🎖':'honor','📜':'scroll','🗡':'dagger','🏛':'temple','🪐':'planet','🌍':'globe','🌌':'galaxy','🌆':'city','⛩':'torii','🏔':'mountain','🌊':'wave','🌴':'palm','🔱':'trident','🧊':'ice','🕌':'mosque','⚛':'atom','🦁':'lion','🐘':'elephant','🦅':'eagle','🐺':'wolf','🐪':'camel','☀':'sun','❄':'snow','🔮':'orb','🧭':'compass','🏺':'amphora','🥁':'drum','⏳':'hourglass','🎲':'dice','💥':'boom','⚓':'anchor','🏜':'desert','🏰':'castle','🌋':'volcano','🗼':'tower','☄':'comet','🌿':'herb','🧱':'bricks','🪖':'helmet','🧮':'abacus','🔢':'numbers','🗝':'key','🌟':'star2','🏁':'flag','🌲':'pine'};
const re=/(?:⭐|💎|💰|🪙|✨|🔥|🏆|⚔|👑|🛡|🎯|⚡|🎁|🔒|❤|🗺|🏅|🎖|📜|🗡|🏛|🪐|🌍|🌌|🌆|⛩|🏔|🌊|🌴|🔱|🧊|🕌|⚛|🦁|🐘|🦅|🐺|🐪|☀|❄|🔮|🧭|🏺|🥁|⏳|🎲|💥|⚓|🏜|🏰|🌋|🗼|☄|🌿|🧱|🪖|🧮|🔢|🗝|🌟|🏁|🌲)\uFE0F?/g,SKIP=/^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION|TITLE|NOSCRIPT)$/;
function art(n){
 if(n.nodeType===3){const p=n.parentNode;if(!p||SKIP.test(p.nodeName)||(p.closest&&p.closest('.ea,svg,[data-noart]')))return;
  const v=n.nodeValue;re.lastIndex=0;if(!re.test(v))return;re.lastIndex=0;
  const f=document.createDocumentFragment();let i=0,m;
  while((m=re.exec(v))){if(m.index>i)f.appendChild(document.createTextNode(v.slice(i,m.index)));
   if(v[m.index-1]==='\u200D'||v[m.index+m[0].length]==='\u200D')continue;const e=document.createElement('ms-ea');e.className='ea';e.innerHTML='<ms-eg class="eg">'+m[0]+'</ms-eg><svg viewBox="0 0 32 32"><use href="#ea-'+A[m[0].replace('\uFE0F','')]+'"/></svg>';f.appendChild(e);i=m.index+m[0].length}
  if(i<v.length)f.appendChild(document.createTextNode(v.slice(i)));p.replaceChild(f,n);return}
 if(n.nodeType===1&&!SKIP.test(n.nodeName)&&!n.classList.contains('ea')&&!n.closest('svg,[data-noart]'))for(let c=n.firstChild,x;c;c=x){x=c.nextSibling;art(c)}}
art(document.body);
new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')art(m.target);else m.addedNodes.forEach(art)}}).observe(document.body,{childList:true,characterData:true,subtree:true});
})();