/* MindStrike 2 Nexus — THE CHAMPION'S CROWN (2.0.33). Builds on js/nxechowk.js (Daily Echo week, marks).
   1. CROWN: last week's #1 (by Firebase uid, so a copied name gets nothing) wears 👑 and a gold glowing name on every ranking board
      for the whole week. evTop() tags the champion's row, NXNAME.show() turns the tag into the crown. If it is you: crown on your profile too.
   2. HOME BAR under the Frontier card: 👑 champion on the left, the player just above you this week on the right. Tap = Daily Strike.
   3. RIVAL: "▲ NANA is 40 ahead" on the Weekly Champion card and on the Echo result.
   4. ALERTS on the home screen (never in a match): "👑 New champion: MARA" once a week, "😱 NANA passed you!" when someone overtakes you.
   Checked 9 s after opening, on coming back, and every 5 min. Local only: ms key 'nx_champ' {w,uid,n,me} · 'nx_chS' week already announced ·
   'nx_chA' {w,ids: players ahead of me at the last check}. Reads only, writes nothing online.
   Console test: NXCHAMP.say('😱','<b>NANA</b> passed you!',1) · NXCHAMP.state() */
(function(){
const doc=document,W=window,TAG='\u2060',$=s=>doc.querySelector(s);
const G=n=>{try{return Function('return typeof '+n+'!=="undefined"?'+n+':undefined')()}catch(e){return undefined}};
const ls=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
const E=()=>W.NXECHOWK,esc=t=>String(t==null?'':t).replace(/[<>&"]/g,'');
const show=n=>{try{return esc(G('evName')(n))}catch(e){return esc(n)}},plain=n=>show(String(n).split(TAG).join(''));
let champ=null,rows=null,loading='',last=0;
const cur=()=>champ&&E()&&champ.w===E().prevWk()?champ:null;
champ=ls('nx_champ');

/* ---------- 1. crown on every board ---------- */
W.evTop=async function(path){const X=await msFb(),{D:Z,db}=X.F,r=await Z.get(Z.query(Z.ref(db,path),Z.orderByChild('s'),Z.limitToLast(100))),a=[],c=cur();
 r.forEach(k=>{const v={...k.val(),me:k.key===X.uid,uid:k.key};v.n=String(v.n==null?'':v.n).split(TAG).join('');if(c&&c.uid===k.key)v.n+=TAG;a.push(v)});a.reverse();return a};
if(W.NXNAME&&NXNAME.show){const _s=NXNAME.show;NXNAME.show=function(n){const t=String(n==null?'':n);return t.includes(TAG)?'👑 '+_s.call(this,t.split(TAG).join(''))+TAG:_s.apply(this,arguments)}}
const NM='.lbn,nx-rkn,nx-ewl span,nx-ewp span,nx-ewt span';
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.nodeType!==1)continue;const L=[...(n.matches(NM)?[n]:[]),...n.querySelectorAll(NM)];L.forEach(e=>{if(e.textContent.includes(TAG))e.classList.add('chGl')})}}).observe(doc.body,{childList:true,subtree:true});
function prof(){const r=$('#prof .pkr');if(!r)return;const c=cur(),on=!!(c&&c.me),i=r.querySelector('.chMe');if(on&&!i){const e=doc.createElement('i');e.className='chMe';e.textContent='👑';e.title='Weekly Champion';r.prepend(e)}else if(!on&&i)i.remove();
 const a=$('#prof .pkav');a&&a.classList.toggle('chAv',on)}

/* ---------- data ---------- */
async function getChamp(){const w=E().prevWk();if(cur())return champ;if(loading===w)return null;loading=w;
 try{const a=await E().top(w,true),v=a[0];champ=v&&v.s>0?{w,uid:v.uid,n:v.n.split(TAG).join(''),me:!!v.me,s:v.s}:{w,uid:'',n:''};ls('nx_champ',champ)}finally{loading=''}return champ}
const mine=()=>{const m=E().marks(),me=(rows||[]).find(v=>v.me);return Math.max(m,me?me.s:0)};
/* the nearest player above me */
function rival(){if(!rows)return null;const m=mine(),up=rows.filter(v=>!v.me&&v.s>m);return m&&up.length?{n:plain(up[up.length-1].n),d:up[up.length-1].s-m}:null}
const lead=()=>{const m=mine();return !!(m&&rows&&!rows.some(v=>!v.me&&v.s>=m))};
const rivTx=()=>{const r=rival();return r?`▲ <b>${r.n}</b> is ${r.d} ahead`:lead()?'👑 <b>You lead!</b>':''};

/* ---------- 2. home bar ---------- */
function bar(){const wb=$('#wmBtn')||$('#prof');if(!wb||!E())return;let b=$('nx-chb');const c=cur(),m=E().marks(),r=rival(),L=c&&c.uid?`<i>👑</i><b>${c.me?'YOU':plain(c.n)}</b>`:'<i>🏆</i><b>CROWN</b>';
 const R=r?`▲ ${r.n} <u>+${r.d}</u>`:rows&&lead()?'🔥 You lead!':m?'':c&&c.me?'Defend it!':'Take the crown!';
 if(!rows&&!(c&&c.uid)){if(b)b.remove();return}
 const h=`<nx-chl>${L}</nx-chl><nx-chr>${R}</nx-chr><em>›</em>`;
 if(!b){b=doc.createElement('nx-chb');b.setAttribute('role','button');b.tabIndex=0;b.setAttribute('aria-label','Weekly Champion, open Daily Strike');b.onclick=play;b.onkeydown=e=>{if(e.key==='Enter')play()}}
 if(b.previousElementSibling!==wb)wb.after(b);if(b._h!==h){b._h=h;b.innerHTML=h}}
function play(){try{G('sfx')('click')}catch(e){}try{G('go')('s-dstrike')}catch(e){}}

/* ---------- 3. rival lines ---------- */
async function line(){try{rows=await E().top()}catch(e){return}bar();const t=rivTx();doc.querySelectorAll('#dsBody nx-ewk,#ends nx-ewres').forEach(c=>{let e=c.querySelector('nx-chv');if(!t){if(e)e.remove();return}if(!e){e=doc.createElement('nx-chv');const at=c.querySelector('nx-ewd');at?at.after(e):c.appendChild(e)}e.innerHTML=t})}
['dsRender','dailyEnd'].forEach(n=>{const o=W[n];if(typeof o==='function')W[n]=function(){const r=o.apply(this,arguments);setTimeout(line,n==='dailyEnd'?2500:0);return r}});

/* ---------- 4. alerts ---------- */
const Q=[];let on=0;
const free=()=>{const h=$('#s-home');return h&&h.classList.contains('on')&&!doc.hidden&&!$('.pop.on, #nxD.on, #spl, nd-intro, nx-lt, nx-bd, nx-lair, nx-drc, nx-new, nx-tut, .tut.on, nx-ewcp, nx-ewb, nx-upd.on')};
function say(ic,tx,btn){Q.push([ic,tx,btn]);pump()}
function pump(){if(on||!Q.length||!free())return;on=1;const [ic,tx,btn]=Q.shift(),e=doc.createElement('nx-cha');e.setAttribute('role','status');e.innerHTML=`<i>${ic}</i><span>${tx}</span>${btn?'<button type="button">PLAY</button>':''}`;doc.body.appendChild(e);
 requestAnimationFrame(()=>requestAnimationFrame(()=>e.classList.add('on')));try{G('sfx')('ding')}catch(x){}
 let gone=0;const close=()=>{if(gone)return;gone=1;clearTimeout(t);e.classList.remove('on');setTimeout(()=>{e.remove();on=0;pump()},450)},t=setTimeout(close,6500);
 e.addEventListener('click',x=>{close();if(x.target.closest('button'))play()})}
function passed(){const w=E().wk(),m=mine(),old=ls('nx_chA'),ids=rows.filter(v=>!v.me&&v.s>m);
 if(!m)return;ls('nx_chA',{w,ids:ids.map(v=>v.uid)});if(!old||old.w!==w)return;
 const nw=ids.filter(v=>!old.ids.includes(v.uid));if(!nw.length)return;const n=nw[nw.length-1],dn=(()=>{try{return G('dDn')()}catch(e){return true}})();
 say('😱',`<b>${plain(n.n)}</b>${nw.length>1?' +'+(nw.length-1):''} passed you!`,!dn)}
async function check(force){if(!E()||doc.hidden||!navigator.onLine||(!force&&Date.now()-last<12e4))return;last=Date.now();
 try{const c=await getChamp();if(c&&c.uid&&ls('nx_chS')!==c.w){ls('nx_chS',c.w);let xp=0;try{xp=PRO.xp}catch(e){}if(!c.me&&xp)say('👑',`New champion: <b>${plain(c.n)}</b>`,0)}
  await E().sync();rows=await E().top(E().wk(),true);passed()}catch(e){}prof();bar()}
const p=$('#prof');if(p)new MutationObserver(()=>{prof();bar()}).observe(p,{childList:true});
prof();bar();setTimeout(()=>check(1),9000);setInterval(()=>check(1),3e5);setInterval(pump,2000);
doc.addEventListener('visibilitychange',()=>{if(!doc.hidden)check()});
W.NXCHAMP={say,check,state:()=>({champ,rows,rival:rival(),lead:lead()})};
})();
