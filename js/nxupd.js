/* MindStrike 2 Nexus — NEW VERSION banner (2.0.33).
   While the game is open and online it asks for a new sw.js (when it comes back to the front, when the phone gets back online, every 20 min).
   A new service worker downloads the whole new version by itself and takes over (controllerchange); its cache is named after its version,
   so a cache newer than APP_VER means "ready". The banner shows on the home screen only, never in a match. UPDATE = reload.
   Closed game: sw.js sends a phone notification, but only with Daily Reminders on (flag 'rem' in the ms-meta cache, written here).
   Console test: NXUPD.show('9.9.9') */
(function(){
const doc=document,sw=navigator.serviceWorker;let next='',hid=0,last=0;
const cmp=(a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++)if((x[i]||0)!==(y[i]||0))return (x[i]||0)-(y[i]||0);return 0};
const free=()=>{const h=doc.getElementById('s-home');return h&&h.classList.contains('on')&&!doc.querySelector('.pop.on, #nxD.on, #spl, nd-intro, nx-lt, nx-bd, nx-lair, nx-drc, nx-new, nx-tut, .tut.on')};
function paint(){let b=doc.querySelector('nx-upd');const on=next&&!hid&&free();if(!on){if(b)b.classList.remove('on');return}
 if(!b){b=doc.createElement('nx-upd');b.setAttribute('role','status');b.innerHTML='<i>✨</i><b>New version!</b><button type="button" class="go">UPDATE</button><button type="button" class="x" aria-label="Later">✕</button>';doc.body.appendChild(b);
  b.addEventListener('click',e=>{if(e.target.closest('.x')){hid=1;paint()}else if(e.target.closest('.go')){try{LS.set('ms_pro',PRO)}catch(x){}location.reload()}})}
 requestAnimationFrame(()=>b.classList.add('on'))}
async function look(){try{const k=(await caches.keys()).filter(x=>/^\d+\.\d+\.\d+$/.test(x)).sort(cmp).pop();if(k&&k!==next&&cmp(k,window.APP_VER)>0){next=k;hid=0;paint()}}catch(e){}}
async function ask(force){if(!sw||!navigator.onLine||doc.hidden||(!force&&Date.now()-last<6e4))return;last=Date.now();try{const r=await sw.getRegistration();if(r)await r.update()}catch(e){}}
async function flag(){try{const on=LS.get('ms_rem',0)&&window.Notification&&Notification.permission==='granted';await (await caches.open('ms-meta')).put('rem',new Response(on?'1':'0'))}catch(e){}}
if(sw){sw.addEventListener('controllerchange',()=>setTimeout(look,300));
 addEventListener('online',()=>ask(1));doc.addEventListener('visibilitychange',()=>{if(doc.hidden)flag();else ask()});
 setInterval(()=>ask(1),12e5);setInterval(paint,2000);setTimeout(()=>{ask();look();flag()},8000)}
window.NXUPD={show:v=>{next=v||'9.9.9';hid=0;paint()},ask};
})();
