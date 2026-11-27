
/* v134: KIRAXO LOOKS ARE EARNED, SKINS ARE FOR PLAYERS. Kiraxo now wears the look of the world you play, chosen by progress (KLAD: conquering region n of a world gives look n, shown with a splash). Players no longer buy Kiraxo looks: every old Kiraxo skin is now a PLAYER skin (ps:k_<name>, same price), and anything already owned or equipped is converted once (PRO.kmig). Gallery in Hall of Glory; override per world in PRO.kx. To add a look for a future region, push its key onto KLAD[world] and add KS / KSC / KNAME entries. */
(function(){
Object.assign(KS,{caesar:['🏛️','🗡️','😵','💢','👑'],warlord:['🪖','🛡️','😵','💢','⚔️'],starmaw:['🔭','☄️','😵','💢','🌠'],leviathan:['🐳','🦑','😵','💢','🌊']});
Object.assign(KSC,{caesar:'#e6c15a',warlord:'#d35b3a',starmaw:'#ffd45a',leviathan:'#3df2e0'});
const KLAD={roman:['caesar','warlord'],cyber:['cyber','virus','mainframe'],samurai:['samurai','oni','tengu'],ice:['ice','yeti','frostgiant'],buganda:['buganda','elephant','drumlord'],gold:['gold','djinn','scorpion'],astral:['astral','starmaw'],atlantis:['atlantis','leviathan'],jungle:['jungle','stampede']},
KORD=['roman','cyber','samurai','ice','buganda','gold','astral','atlantis','jungle'],
KNAME={caesar:'CAESAR KIRAXO',warlord:'WARLORD KIRAXO',cyber:'CYBER-GOD KIRAXO',virus:'VIRUS KIRAXO',mainframe:'MAINFRAME KIRAXO',samurai:'SHOGUN KIRAXO',oni:'ONI KIRAXO',tengu:'TENGU KIRAXO',ice:'VIKING KIRAXO',yeti:'YETI KIRAXO',frostgiant:'FROST GIANT KIRAXO',buganda:'KABAKA KIRAXO',elephant:'ELEPHANT KIRAXO',drumlord:'DRUM LORD KIRAXO',gold:'SULTAN KIRAXO',djinn:'DJINN KIRAXO',scorpion:'SCORPION KIRAXO',astral:'VOID EATER KIRAXO',starmaw:'STAR MAW KIRAXO',atlantis:'THE KRAKEN',leviathan:'LEVIATHAN KIRAXO',jungle:'THE JAGUAR KING',stampede:'STAMPEDE KIRAXO'};
const curW=()=>PRO.wd||'roman';
function kxN(w){let n=0;const wm=PRO.wm||{};for(;;){const q=wm[n?w+'~'+n:w];if(q&&q.d)n++;else break}return n}
window.__klad=KLAD;window.__curW=curW;const kxAuto=window.kxAuto=function(w){w=w||curW();const L=KLAD[w]||[],n=Math.min(kxN(w),L.length);if(!n)return'';const o=(PRO.kx||{})[w],i=L.indexOf(o);return o&&i>=0&&i<n?o:L[n-1]};
/* old Kiraxo skins become player skins */
const ND={};
SHOP.forEach(it=>{if(it[0].slice(0,3)!=='ks:')return;const k=it[0].slice(3),face=KSI[k]?KS[k][0]:it[1];it[0]='ps:k_'+k;it[2]=it[2].replace(/ KIRAXO$/,'').replace(/^THE /,'');it[3]=it[3].replace(/^Gem-only Kiraxo skin/,'Gem-only player skin').replace(/^Kiraxo skin/,'Player skin').replace(/^Boss skin/,'Player skin').replace(/ boss skin/,' skin');PSK['k_'+k]=[face,KSC[k]||'#ffd45a',it[2]];if(KSI[k])PSKI['k_'+k]=KSI[k];ND[k]=1});
Object.keys(SKW).forEach(k=>{if(k.slice(0,3)==='ks:'){SKW['ps:k_'+k.slice(3)]=SKW[k];delete SKW[k]}});
const ix=SHCATS.findIndex(c=>c[0]==='ks');if(ix>=0)SHCATS.splice(ix,1);
function kxMig(){let ch=0;const o=PRO.own||(PRO.own={});Object.keys(o).forEach(k=>{if(k.slice(0,3)==='ks:'){const v=k.slice(3);if(ND[v])o['ps:k_'+v]=1;delete o[k];ch=1}});
 if(PRO.ks){if(ND[PRO.ks]&&!PRO.ps)PRO.ps='k_'+PRO.ks;PRO.ks='';ch=1}
 if(!PRO.kmig){PRO.kmig=1;PRO.kxs=PRO.kxs||{};KORD.forEach(w=>{PRO.kxs[w]=Math.min(kxN(w),KLAD[w].length)});ch=1}
 if(ch)LS.set('ms_pro',PRO)}
function kxCheck(){kxMig();const w=curW(),n=Math.min(kxN(w),KLAD[w].length),q=PRO.kxs=PRO.kxs||{};if(q[w]===undefined)q[w]=0;
 if(n>q[w]){q[w]=n;LS.set('ms_pro',PRO);const k=KLAD[w][n-1];setTimeout(()=>{try{skSplash(KSE(k),KSC[k],KNAME[k],'KIRAXO HAS CHANGED')}catch(e){}},900)}}
/* gallery */
function kxOpen(){const cur=curW(),M=window.__wm||{},WM=M.WMAPS||{},WR=M.WREG||{};
 $('#kxBody').innerHTML=KORD.map(w=>{const L=KLAD[w],n=Math.min(kxN(w),L.length),V=WORLDS[w],now=kxAuto(w);
  return `<div class="kxh">${V.e} <b>${V.n}</b>${w===cur?' · <em>this world</em>':''}</div>`+L.map((k,i)=>{const ok=i<n,img=KSI[k],f=window.BZ&&BZ.has(k)?BZ.svg(k,'emperor',k):img?`<img src="${img}" alt="">`:KS[k][4],t=i===0?(WM[w]||{}).title:((WR[w]||[])[i-1]||{}).t,need=t?'Conquer '+t:'Arrives with a future region';
   return `<div class="kxr ${ok?'':'lk'}"><span class="f">${f}</span><div style="flex:1"><b>${ok?KNAME[k]:'???'}</b><br><small>${ok?(i===L.length-1&&n===L.length?'Final look so far':'Earned in '+V.n):'🔒 '+need}</small></div>${ok?`<button data-kx="${w}|${k}" ${now===k?'disabled':''}>${now===k?'✓ WORN':'WEAR'}</button>`:''}</div>`}).join('')}).join('')}
$('#kxBody').onclick=e=>{const b=e.target.closest('[data-kx]');if(!b)return;const [w,k]=b.dataset.kx.split('|'),L=KLAD[w],n=Math.min(kxN(w),L.length);PRO.kx=PRO.kx||{};if(L.indexOf(k)===n-1)delete PRO.kx[w];else PRO.kx[w]=k;LS.set('ms_pro',PRO);sfx('click');kxOpen()};
$('#kxBtn').onclick=()=>{sfx('click');kxOpen();$('#kxPop').classList.add('on')};$('#kxX').onclick=()=>$('#kxPop').classList.remove('on');
const _pk=profUI;profUI=function(){const r=_pk.apply(this,arguments);try{kxCheck()}catch(e){}return r};
kxMig();window.__kx={KLAD,kxN,kxOpen};
})();
