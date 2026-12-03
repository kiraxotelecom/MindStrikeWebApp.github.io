/* MindStrike 2 Nexus — PICTURE CARDS (Phase 6, "fewer words everywhere"). Redraws text-heavy intro screens as picture cards,
   the same way the tower comeback card works (nxtower.js): the game draws its screen first, then this wraps that function and
   replaces the card. Buttons keep their data-* attributes so the game's own click handlers still work. Styles: nxcards.css.
   1. BOSS RUSH intro (rhIntro in js/02.js): ten boss medallions, kit chips, best/bosses/rank chips, START + Top, rules folded.
   2. QUESTS (qUI): compact rows: an icon per quest, slim bar, reward chips; the empty "…" button is hidden, CLAIM glows.
   3. FRONTIER (#wmGen after nxfront.js regroups it): medal sentence → progress bar, "Standard rules" and the energy sentence cut. */
(function(){
const doc=document,$=s=>doc.querySelector(s);
const g=n=>{try{return Function('return typeof '+n+'!=="undefined"?'+n+':undefined')()}catch(e){return undefined}};
const RM=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
function wrap(name,after){const o=window[name];if(typeof o!=='function')return;window[name]=function(){const r=o.apply(this,arguments);try{after.apply(this,arguments)}catch(e){}return r}}
const medal=(key,cls,i,ac)=>`<nx-cm class="${cls}" style="--d:${(.1+i*.06).toFixed(2)}s;--ac:${ac||'#ffb347'}"><nx-cms data-k="${key}"></nx-cms></nx-cm>`;
function mountMedals(root){root.querySelectorAll('nx-cms').forEach(s=>{try{const k=s.dataset.k;if(!window.NXSP||!NXSP.has(k))return;const P=NXSP.mount(s,k);const sp=s.querySelector('nd-sprite');if(sp)sp.style.transform='scaleX(-1)';P&&P.play('idle',{loop:s.parentElement.classList.contains('next')})}catch(e){}})}
const rankTag=(a,score)=>{try{const t=String(g('evRtxt')(a,score)||''),m=t.match(/#\d+/);return m?m[0]:'—'}catch(e){return '—'}};

/* ---------- 1. BOSS RUSH ---------- */
wrap('rhIntro',function(){const X=g('X');if(!X||X.k!=='rush'||!X.intro)return;const B=$('#mgBoard');if(!B)return;
 const RH=g('RH')||[],m=g('mgm')('rush')||{},gx=X.g||{},bb=m.bb||0,N=RH.length;
 const meds=RH.map((b,i)=>medal(b.w,i<bb?'won':i===bb?'next':'lock',i,b.c)).join('');
 const gear=[gx.at?`🛡️ +${gx.at} try`:'',gx.pt?`🗡️ +${gx.pt} pts`:''].filter(Boolean).join(' · ');
 B.innerHTML=`<nx-card class="rush"><nx-ch><nx-ci>👑</nx-ci><nx-ct>BOSS RUSH</nx-ct><nx-cs>${N} bosses · no refills</nx-cs></nx-ch>
  <nx-cms-row>${meds}</nx-cms-row>
  <nx-ckit><span><b>${gx.sc||0}</b><small>🔍 SCAN</small></span><span><b>${gx.fo||0}</b><small>🎯 FOCUS</small></span><span><b>${gx.sh||0}</b><small>🛡️ SHIELD</small></span></nx-ckit>
  ${gear?`<nx-cg>${gear}</nx-cg>`:''}
  <nx-cst><nx-ck><small>BEST</small><b>${m.b||0}</b></nx-ck><nx-ck><small>BOSSES</small><b>${bb}/${N}</b></nx-ck><nx-ck><small>RANK</small><b id="nxRhRank">${m.b?'…':'—'}</b></nx-ck></nx-cst>
  <nx-cb><button data-rh="go" class="go">▶ START</button><button data-rh="board">🏆 Top</button></nx-cb>
  <details><summary>How it works</summary><p>⚔️ All ${N} bosses, back to back.<br>🎒 No shop, no refills: your gear is all you carry.<br>🛡️ Out of tries with no shield left = run over.</p></details></nx-card>`;
 mountMedals(B);
 if(m.b)try{g('evTop')('rush').then(a=>{const el=doc.getElementById('nxRhRank');if(el)el.textContent=rankTag(a,m.b)}).catch(()=>{})}catch(e){}});


/* ---------- 2. QUESTS ---------- */
const QI=[[/conquest|map battle/i,'🗺️'],[/colosseum/i,'🏟️'],[/tower/i,'🗼'],[/blazing|hot guess/i,'🔥'],[/boss/i,'👑'],[/duel|pvp|friend/i,'⚔️'],[/daily strike/i,'☀️'],
 [/mini|game/i,'🎲'],[/streak|days?/i,'📅'],[/first.try|exact|perfect/i,'🎯'],[/frontier/i,'🏛️'],[/vault/i,'🔐'],[/win/i,'🏆'],[/play/i,'▶️']];
wrap('qUI',function(){doc.querySelectorAll('#s-quests .qr').forEach(r=>{if(r.dataset.nxq)return;r.dataset.nxq=1;r.classList.add('nxq');
 const t=(r.querySelector('b')||{}).textContent||'',ic=(QI.find(([re])=>re.test(t))||[0,'✨'])[1];r.insertAdjacentHTML('afterbegin',`<nx-qi>${ic}</nx-qi>`);
 const sm=r.querySelectorAll('small');if(sm[0]){sm[0].classList.add('nxqrw');sm[0].innerHTML=sm[0].innerHTML.replace(/(\d+)\s*XP/,'✨ $1').replace(/ · /g,'<i></i>')}if(sm[1])sm[1].classList.add('nxqn');
 const br=r.querySelector('br');if(br)br.remove()})});
/* ---------- 3. FRONTIER ---------- */
function front(){const box=doc.getElementById('wmGen');if(!box)return;
 const rg=box.querySelector('.wmRg');if(rg&&!rg.dataset.nxc){rg.dataset.nxc=1;rg.querySelectorAll('small').forEach(sm=>{const t=sm.textContent.replace(/\s+/g,' ');
  const m=t.match(/next:?\s*(\S+)\s+([A-Z]+)\s+at\s+(\d+).*?(\d+)\s*\/\s*(\d+)/);
  if(m){const have=+m[4],need=+m[3],pct=Math.min(100,have/need*100);sm.outerHTML=`<nx-fmd><span>${m[1]}</span><i><b style="width:${pct.toFixed(0)}%"></b></i><em>${have}/${need} ⭐</em></nx-fmd>`;return}
  if(/Standard rules/i.test(t)){const b=sm.querySelector('b');sm.outerHTML=`<nx-frd>📜 ${b?b.textContent.replace(/ ROAD$/,''):'CLASSIC'}</nx-frd>`}})}
 const hp=box.querySelector('.wmHp small');if(hp&&hp.textContent.includes(' · '))hp.textContent=hp.textContent.split(' · ')[0];
 box.querySelectorAll('nx-gr').forEach(r=>{if(/^Supreme/.test(r.textContent))r.textContent='👑 Supreme'})}
{const mo=new MutationObserver(()=>{try{front()}catch(e){}});const st=()=>{const b=doc.getElementById('wmGen');if(b){mo.observe(b,{childList:true,subtree:true});front()}else setTimeout(st,1000)};st()}
window.NXCARDS={medal,mountMedals,front};
})();
