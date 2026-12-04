/* MindStrike 2: Nexus — safe player names (kids' game).
   Names are 2–12 letters/numbers/spaces, uppercase, and pass the word list in nxnamebad.js.
   - Typing: name fields drop other characters live, show a short hint, and block saving a bad name.
     A 🎲 button picks a safe name (adjective + animal + number, e.g. "BOLD FOX 42").
   - Old saves: a bad or too-long S.n1/S.n2 is quietly swapped for a safe name (same save keys).
   - Others' names: evName()/evSafe() in 02.js and nmOf() in 03.js call NXNAME.show()/send(), so names
     already in the online rankings, online rooms and challenge links show as a safe generated name.
   Max stays 12 because the online boards and rooms already store up to 12 characters. */
(()=>{
const MIN=2,MAX=12,B=window.NXBAD||{sub:[],word:[]};
const ADJ=['BRAVE','BOLD','SWIFT','CALM','KIND','WISE','LUCKY','HAPPY','SUNNY','QUICK','MIGHTY','NOBLE','JOLLY','CLEVER','GOLD','SILVER','STAR','ROYAL','FIERY','ICY','COOL','EPIC','TURBO','MAGIC','SHINY','NINJA','COSMIC','RAPID','MERRY','PROUD'],
 ANI=['FALCON','LION','TIGER','EAGLE','OWL','FOX','WOLF','BEAR','PANDA','KOALA','OTTER','ZEBRA','RHINO','HIPPO','LYNX','HAWK','SEAL','YAK','EMU','CRANE','GECKO','LLAMA','BISON','DOLPHIN','SHARK','PUMA','IBEX','KIWI','MOOSE','CROW','DUCK','FROG','HERON','ROBIN','CAMEL'];
const lc1=s=>s.replace(/(.)\1+/g,'$1');
// two leet maps: 1 can be i or l
const LEET=[{0:'o',1:'i',2:'z',3:'e',4:'a',5:'s',6:'g',7:'t',8:'b',9:'g','$':'s','@':'a','!':'i','|':'i','+':'t','€':'e','£':'l'},
 {0:'o',1:'l',2:'z',3:'e',4:'a',5:'s',6:'g',7:'t',8:'b',9:'g','$':'s','@':'a','!':'l','|':'l','+':'t','€':'e','£':'l'}];
// collapsed input ("fuuuck"->"fuck") is only compared with words that have no double letters, so "bob" never matches "boob"
const nd=w=>lc1(w)===w,SUB=B.sub,SUB1=SUB.filter(nd),
 WORD=new Set(B.word.concat(B.sub)),WORD1=new Set([...WORD].filter(nd));
function badOne(raw,map){
 const s=String(raw).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/[0-9$@!|+€£]/g,c=>map[c]||' ');
 const tk=s.split(/[^a-z]+/).filter(Boolean);
 // join runs of single letters ("a s s", "f.u.c.k")
 const runs=[];let cur='';tk.forEach(t=>{if(t.length===1)cur+=t;else{if(cur.length>1)runs.push(cur);cur=''}});if(cur.length>1)runs.push(cur);
 const sq=tk.join(''),all=tk.concat(runs,[sq]);
 if(all.some(t=>WORD.has(t)||WORD1.has(lc1(t))))return true;
 const sq1=lc1(sq);return SUB.some(w=>sq.includes(w))||SUB1.some(w=>sq1.includes(w))}
const bad=n=>!!n&&LEET.some(m=>badOne(n,m));
const clean=n=>String(n==null?'':n).toUpperCase().normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/[^A-Z0-9 ]/g,'').replace(/\s+/g,' ').trim();
// why a typed name is not ok ('' = fine)
function why(n){const c=clean(n);if(!c)return '';if(c.length<MIN)return 'short';if(c.length>MAX)return 'long';if(bad(c)||bad(n))return 'bad';return ''}
const ok=n=>{const c=clean(n);return c.length>=MIN&&c.length<=MAX&&!bad(c)&&!bad(n)};
function hash(s){let h=2166136261;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
// safe name; same seed -> same name, so a masked player keeps one stable name
function gen(seed){let r=seed==null?Math.floor(Math.random()*4294967296):hash(seed);const nx=()=>(r=Math.imul(r^(r>>>15),2246822519)+1013904223>>>0);
 for(let i=0;i<60;i++){const a=ADJ[nx()%ADJ.length],b=ANI[nx()%ANI.length],room=MAX-a.length-b.length-2;if(room<1)continue;
  const num=room>=2?10+nx()%90:1+nx()%9,n=a+' '+b+' '+num;if(!bad(n))return n}
 return 'BOLD FOX '+(1+(r%9))}
// how to show someone else's name
function show(n){const raw=String(n==null?'':n),c=clean(raw);return ok(raw)?c:gen('nx|'+raw)}
// what to upload for my own name
function send(n){const c=clean(n);return !c?'PLAYER':ok(n)?c:gen('nx|'+c)}
window.NXNAME={clean,bad,ok,why,gen,show,send,MIN,MAX};

/* ---- old saves: quietly fix a bad/too-long saved name ---- */
try{let ch=0;['n1','n2'].forEach(k=>{const v=S[k];if(v&&!ok(v)){const c=clean(v);S[k]=c&&ok(c)?c:gen();ch=1}});if(ch)save()}catch(e){}

/* ---- name fields: live filter, hint, 🎲 button, block saving ---- */
const FIELDS=['n1','n2','oName','tgN1','tgN2'],MSG={short:'✏️ 2–12 letters',long:'✏️ 12 letters max',bad:'🙈 Try a nicer name'};
const css=document.createElement('style');css.textContent=`.nxnm-row{display:flex;gap:6px;align-items:stretch;width:100%}.nxnm-row input{flex:1;min-width:0}
.nxnm-row>.nxnm-dice{flex:0 0 46px!important;width:46px!important;min-width:0!important;max-width:46px!important;margin:0!important;height:auto!important;border-radius:5px;border:1px solid #c9a24f88;background:rgba(0,0,0,.35);font-size:20px;line-height:1;cursor:pointer;padding:0}
.nxnm-dice:active{transform:scale(.92)}.nxnm-hint{font:700 11px system-ui,sans-serif;color:#ff9a8a;min-height:0;display:none;letter-spacing:.5px}.nxnm-hint.on{display:block}
.nxnm-shake{animation:nxnmS .3s}@keyframes nxnmS{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}`;document.head.appendChild(css);
function hintOf(inp){return inp.parentNode&&inp.parentNode.parentNode?inp.parentNode.parentNode.querySelector('.nxnm-hint'):null}
function check(inp){const w=why(inp.value),h=hintOf(inp);if(h){h.textContent=w?MSG[w]:'';h.classList.toggle('on',!!w)}return !w}
function setup(id){const inp=document.getElementById(id);if(!inp||inp.dataset.nxnm)return;inp.dataset.nxnm=1;inp.maxLength=MAX;
 const row=document.createElement('span');row.className='nxnm-row';inp.parentNode.insertBefore(row,inp);row.appendChild(inp);
 const b=document.createElement('button');b.type='button';b.className='nxnm-dice';b.textContent='🎲';b.setAttribute('aria-label','Pick a safe name');row.appendChild(b);
 const h=document.createElement('small');h.className='nxnm-hint';row.parentNode.insertBefore(h,row.nextSibling);
 b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();inp.value=gen();check(inp);inp.dispatchEvent(new Event('input',{bubbles:true}));try{sfx('click')}catch(x){}});
 inp.addEventListener('input',()=>{const v=inp.value,f=v.replace(/[^A-Za-z0-9 ]/g,'').replace(/ {2,}/g,' ');if(f!==v){const p=inp.selectionStart;inp.value=f;try{const q=Math.max(0,p-(v.length-f.length));inp.setSelectionRange(q,q)}catch(x){}}check(inp)});
 inp.addEventListener('blur',()=>check(inp))}
FIELDS.forEach(setup);
function stop(e,ids){const badI=ids.map(i=>document.getElementById(i)).filter(i=>i&&i.offsetParent!==null&&!check(i));
 if(!badI.length)return false;e.preventDefault();e.stopImmediatePropagation();badI.forEach(i=>{i.classList.remove('nxnm-shake');void i.offsetWidth;i.classList.add('nxnm-shake')});badI[0].focus();try{tone(150,.15,'square')}catch(x){}return true}
// capture phase runs before the buttons' own onclick
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#nameOk,#tgStart,#oCreateT,#oCreateR,#oCreateS,#oCreateG,#oJoin');if(!t)return;
 if(t.id==='nameOk')stop(e,['n1','n2']);else if(t.id==='tgStart')stop(e,['tgN1','tgN2']);else stop(e,['oName'])},true);

/* ---- challenge links: the sender's name comes from the link ---- */
if(typeof window.chalParse==='function'){const o=window.chalParse;window.chalParse=t=>{const c=o(t);if(c&&c.from&&c.from!=='A FRIEND')c.from=show(c.from);return c}}
})();
