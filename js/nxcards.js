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
const medal=(key,cls,i,ac)=>`<nx-cm class="${cls}" style="--d:${(.1+i*.06).toFixed(2)}s;--ac:${ac||'#ffb347'}"><nx-cms data-k="${key}"></nx-cms>${cls==='lock'?'<nx-lk>🔒</nx-lk>':''}</nx-cm>`;
function mountMedals(root){root.querySelectorAll('nx-cms').forEach(s=>{try{const k=s.dataset.k;if(!window.NXSP||!NXSP.has(k))return;const P=NXSP.mount(s,k);const sp=s.querySelector('nd-sprite');if(sp)sp.style.transform='scaleX(-1)';P&&P.play('idle',{loop:s.parentElement.classList.contains('next')})}catch(e){}})}
const rankTag=(a,score)=>{try{const t=String(g('evRtxt')(a,score)||''),m=t.match(/#\d+/);return m?m[0]:'—'}catch(e){return '—'}};

/* ---------- 1. BOSS RUSH ---------- */
wrap('rhIntro',function(){const X=g('X');if(!X||X.k!=='rush'||!X.intro)return;const B=$('#mgBoard');if(!B)return;
 const RH=g('RH')||[],m=g('mgm')('rush')||{},gx=X.g||{},bb=m.bb||0,N=RH.length;
 const beat=w=>{try{return !!(window.NXRHA&&NXRHA.beaten(w))}catch(e){return false}},meds=RH.map((b,i)=>medal(b.w,beat(b.w)?'won':'lock',i,b.c)).join('');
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
/* shorter words for the title line (display only) */
const QS=[[/Conquest Map battles/gi,'map battles'],[/Conquest Map battle/gi,'map battle'],[/Endless Tower floors/gi,'tower floors'],[/blazing-hot guess(es)?/gi,'🔥 guess$1'],
 [/ in the market/gi,''],[/Visit the market and buy something/gi,'Buy something'],[/Imperator-difficulty/gi,'Imperator'],[/ in the Boss Phase/gi,''],[/ in one Colosseum run/gi,' in a Colosseum run'],
 [/Hit the (number|secret) on the first try/gi,'First-try hit'],[/numbers on the first try/gi,'first-try hits'],[/without powers/gi,'with no powers'],[/Claim every (daily|weekly) quest/gi,''],[/\b1 (\w+ )?matches\b/g,'1 $1match'],[/\b1 (\w+ )?(battle|game|run|round|floor|hit)s\b/g,'1 $1$2']];
const short=t=>QS.reduce((a,[re,to])=>a.replace(re,to),t).replace(/\s{2,}/g,' ').trim();
/* reward text "💰 280 · 130 XP · 1× 🔥 PHOENIX TOKEN, 2× 🏁 HEAD START" → icon chips */
const chips=txt=>txt.split(/ · |, /).map(p=>{p=p.trim();let m;
 if(!p)return '';if((m=p.match(/^💰\s*([\d,]+)/)))return `<em>💰${m[1]}</em>`;if((m=p.match(/^([\d,]+)\s*XP$/i)))return `<em>✨${m[1]}</em>`;if((m=p.match(/^✨\s*([\d,]+)/)))return `<em>✨${m[1]}</em>`;
 if((m=p.match(/^💎\s*(\d+)/)))return `<em>💎${m[1]}</em>`;
 if((m=p.match(/^(\d+)×\s*(\S+)/))){const e=/\p{Extended_Pictographic}/u.test(m[2])?m[2]:'🎁';return `<em>${e}${+m[1]>1?'×'+m[1]:''}</em>`}
 const e=p.split(' ')[0];return /\p{Extended_Pictographic}/u.test(e)?`<em>${e}</em>`:''}).join('');
wrap('qUI',function(){doc.querySelectorAll('#s-quests .qr,#s-quests .card:has(>button[data-pc])').forEach(r=>{if(r.dataset.nxq)return;r.dataset.nxq=1;r.classList.add('qr','nxq');
 if(r.querySelector(':scope>button[data-pc]')){const d=r.querySelector(':scope>div'),bb=d&&d.querySelector('b'),sm0=d&&d.querySelector('small');if(bb&&bb.nextSibling&&bb.nextSibling.nodeType===3)bb.nextSibling.remove();if(sm0)sm0.textContent=sm0.textContent.replace(/^\s*[\d,]+\s*XP\s*·\s*/,'')}
 const own=r.querySelector(':scope>span');const b=r.querySelector('b'),t=(b||{}).textContent||'';
 const bt0=r.querySelector(':scope>button'),ic=own?own.textContent:bt0&&bt0.dataset.rc?'🎖️':bt0&&bt0.dataset.pc?'👑':(QI.find(([re])=>re.test(t))||[0,'✨'])[1];if(own)own.remove();r.insertAdjacentHTML('afterbegin',`<nx-qi>${ic}</nx-qi>`);
 if(b){b.textContent=short(t);b.title=t}
 const sm=[...r.querySelectorAll('small')],bt=r.querySelector('button');
 if(sm[0]){sm[0].classList.add('nxqrw');sm[0].innerHTML=chips(sm[0].textContent)}
 /* rank rewards: the long trial line becomes one short line (first trial not done yet) + ✓ marks; tap the row for the full list */
 const ri=bt&&bt.dataset.rc;if(ri&&sm[1]){let T;try{T=g('TRI')(+ri)}catch(e){}
  if(T&&T.L){const nx=T.L.find(x=>!x.ok)||T.L[0];sm[1].className='nxqt';sm[1].innerHTML=`<span>${T.L.map(x=>x.ok?'✅':'⬜').join('')}</span> ${short(nx.d)}`;
   r.dataset.nxtr=T.L.map(x=>(x.ok?'✅ ':'⬜ ')+x.d+' ('+x.p+')').join('<br>')}else sm[1].remove()}
 else if(sm[1]){sm[1].classList.add('nxqn');const qb=r.querySelector('.qb');if(qb){const w=doc.createElement('nx-qp');qb.before(w);w.append(qb,sm[1]);sm[1].textContent=sm[1].textContent.replace(/ · Goal \d+/,'')}}
 r.querySelectorAll('br').forEach(x=>x.remove())})});
doc.addEventListener('click',e=>{const r=e.target.closest&&e.target.closest('#s-quests .qr[data-nxtr]');if(!r||e.target.closest('button'))return;try{g('toast')('🎖️ <b>TRIAL</b><br><small>'+r.dataset.nxtr+'</small>')}catch(x){}});
/* ---------- 3. FRONTIER ---------- */
function front(){const box=doc.getElementById('wmGen');if(!box)return;
 const rg=box.querySelector('.wmRg');if(rg&&!rg.dataset.nxc){rg.dataset.nxc=1;rg.querySelectorAll('small').forEach(sm=>{const t=sm.textContent.replace(/\s+/g,' ');
  const m=t.match(/next:?\s*(\S+)\s+([A-Z]+)\s+at\s+(\d+).*?(\d+)\s*\/\s*(\d+)/);
  if(m){const have=+m[4],need=+m[3],pct=Math.min(100,have/need*100);sm.outerHTML=`<nx-fmd><span>${m[1]}</span><i><b style="width:${pct.toFixed(0)}%"></b></i><em>${have}/${need} ⭐</em></nx-fmd>`;return}
  if(/Standard rules/i.test(t)){const b=sm.querySelector('b');sm.outerHTML=`<nx-frd>📜 ${b?b.textContent.replace(/ ROAD$/,''):'CLASSIC'}</nx-frd>`}})}
 const hp=box.querySelector('.wmHp small');if(hp&&hp.textContent.includes(' · '))hp.textContent=hp.textContent.split(' · ')[0];
 box.querySelectorAll('nx-gr').forEach(r=>{if(/^Supreme/.test(r.textContent))r.textContent='👑 Supreme'})}
{const mo=new MutationObserver(()=>{try{front()}catch(e){}});const st=()=>{const b=doc.getElementById('wmGen');if(b){mo.observe(b,{childList:true,subtree:true});front()}else setTimeout(st,1000)};st()}
/* ---------- 4. RIDDLE SCROLL: wax-seal clue marks. Each clue gets a seal; the picked guess (newest by default, tap a guess to pick
   another) stamps ✓ on the clues it fits and ✗ on the ones it breaks. ---------- */
let rdPick=-1,rdN=-1;
wrap('rdRender',function(){const R=g('rdS')(),P=g('rdGet')(),box=$('#rdMain');if(!R||!P||!box)return;const ol=box.querySelector('.rdc');if(!ol)return;
 const gs=R.g||[];if(gs.length!==rdN){rdN=gs.length;rdPick=-1}const k=rdPick>=0&&rdPick<gs.length?rdPick:gs.length-1,v=k>=0?gs[k].v:null;
 ol.classList.add('nxrd');ol.querySelectorAll('li').forEach((li,i)=>{const c=P.cl[i];let st='';if(v!=null&&c&&c.f)st=c.f(v)?'ok':'no';
  li.className=st;li.style.setProperty('--d',(i*.08).toFixed(2)+'s');li.insertAdjacentHTML('afterbegin',`<nx-seal>${st==='ok'?'✓':st==='no'?'✗':['I','II','III','IV','V','VI'][i]||i+1}</nx-seal>`)});
 const rg=box.querySelector('.rdg');if(rg){rg.classList.add('nxrd');rg.querySelectorAll('span').forEach((sp,i)=>{sp.dataset.rg=i;sp.classList.toggle('pick',i===k);
  const x=gs[i];if(x)sp.innerHTML=`<b>${x.v}</b> ${x.v===P.S?'✓':`${x.h}/${P.cl.length}`}`})}});
doc.addEventListener('click',e=>{const sp=e.target.closest&&e.target.closest('#rdMain .rdg [data-rg]');if(!sp)return;rdPick=+sp.dataset.rg;try{g('sfx')('click')}catch(x){}g('rdRender')()});
window.NXCARDS={medal,mountMedals,front};
})();
