/* MindStrike 2 Nexus — MENU SOUNDS. Small WebAudio sounds (no downloads) so menus feel as alive as the duels.
   NXMSFX.tap()    soft short tap. Played by itself on menu buttons/tiles, but only when the button made no sound of its own
                   (checked ~30 ms after the click), and never inside live games (match, mini games, duels, tower, vault, tutorial).
   NXMSFX.pop()    chest pop + sparkle. Played by itself when the Daily Chest, Aris's free gift, Aris's treasure chest or the
                   tower chest opens, and on quest / rank reward claims. Other add-ons can call it for new chest or reward pops.
   NXMSFX.jingle() short happy level-up jingle. Played by itself on every RANK UP toast (once per 4 s).
   All three respect Settings mute (S.mute) and the sound volume (S.sfx), and never block the UI. */
(function(){
const doc=document;
const st=()=>{try{return S}catch(e){return null}};
const vol=()=>{const s=st();if(!s||s.mute||!s.sfx)return 0;return +s.sfx||0};
function ctx(){try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}}
/* one note: freq f0 → f1 over d seconds, starting t0 seconds from now */
function note(c,f0,f1,d,t0,ty,v){const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+(t0||0);o.type=ty||'sine';
 o.frequency.setValueAtTime(f0,t);if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(.012,d/4));g.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.02)}
let lastTap=0;
function tap(){const v=vol();if(!v)return;const n=performance.now();if(n-lastTap<70)return;lastTap=n;const c=ctx();if(!c)return;
 try{note(c,1250,700,.045,0,'sine',.07*v);note(c,2500,1800,.02,0,'triangle',.015*v)}catch(e){}}
let lastPop=0;
function pop(){const v=vol();if(!v)return;const n=performance.now();if(n-lastPop<250)return;lastPop=n;const c=ctx();if(!c)return;
 try{note(c,320,110,.09,0,'sine',.16*v);            /* wooden thunk */
  note(c,520,1500,.06,.03,'sine',.11*v);             /* pop */
  [2093,2637,3136,4186].forEach((f,i)=>note(c,f,f,.16,.09+i*.055,'triangle',.035*v))}catch(e){}}  /* sparkle */
let lastJ=0;
function jingle(){const v=vol();if(!v)return;const n=performance.now();if(n-lastJ<4000)return;lastJ=n;const c=ctx();if(!c)return;
 try{[[523,0],[659,.1],[784,.2],[1047,.3]].forEach(([f,t])=>{note(c,f,f,.16,t,'triangle',.09*v);note(c,f*2,f*2,.1,t,'sine',.02*v)});
  note(c,1047,1047,.42,.42,'triangle',.08*v);note(c,1319,1319,.42,.42,'triangle',.06*v);note(c,1568,1568,.42,.42,'sine',.05*v);
  [2637,3136,3951].forEach((f,i)=>note(c,f,f,.14,.5+i*.06,'sine',.025*v))}catch(e){}}
window.NXMSFX={tap,pop,jingle};

/* ---- did the game make a sound by itself? (stamps every existing sound path) ---- */
let lastSnd=0;const stamp=()=>{lastSnd=performance.now()};
try{Object.values(A).forEach(a=>{const p=a.play;a.play=function(){stamp();return p.apply(this,arguments)}})}catch(e){}
try{const o=window.tone;if(typeof o==='function')window.tone=function(){stamp();return o.apply(this,arguments)}}catch(e){}
try{const X=window.NXSFX;if(X){['play','voice'].forEach(k=>{const o=X[k];if(typeof o==='function')X[k]=function(){stamp();return o.apply(this,arguments)}})}}catch(e){}
try{const o=window.ecVoice;if(typeof o==='function')window.ecVoice=function(){stamp();return o.apply(this,arguments)}}catch(e){}

/* ---- soft taps on menu buttons ---- */
const HIT='button,a[href],[role="button"],.bm-btn,[class*="tile"],[data-ev],[data-qc],[data-rc],[data-qs],[data-pc],summary,label';
const LIVE='#s-game,#s-mg,#s-tug,#s-dstrike,#s-daily,#s-weekly,#nxD,#nxKV,#nxTut,nx-tws,#chestBox,#fcBox,#kcBox,[data-nomsfx]';
doc.addEventListener('click',e=>{try{const t=e.target&&e.target.closest&&e.target.closest(HIT);if(!t||t.disabled||t.closest(LIVE))return;
 const t0=performance.now();setTimeout(()=>{if(lastSnd<t0)tap()},30)}catch(x){}},true);

/* ---- chest pops: watch the chest boxes for their open classes ---- */
const CHEST={chestBox:'open',kcBox:'open',fcBox:'pop2'};
new MutationObserver(ms=>{for(const m of ms){const el=m.target;let k=CHEST[el.id];if(!k&&el.tagName==='NX-TWCH')k='open';if(!k)continue;
 if(el.classList.contains(k)&&!(m.oldValue||'').split(/\s+/).includes(k)){setTimeout(pop,30);break}}})
 .observe(doc.body,{subtree:true,attributes:true,attributeFilter:['class'],attributeOldValue:true});

/* ---- rank-up jingle + reward-claim pops, keyed off the toasts the game already shows ---- */
try{const o=window.toast;if(typeof o==='function')window.toast=function(h){const r=o.apply(this,arguments);
 try{const s=String(h||'');if(/RANK UP/i.test(s))setTimeout(jingle,120);else if(/REWARD|SWEEP|IMPERATOR [IVXLC]+</.test(s))setTimeout(pop,40)}catch(e){}return r}}catch(e){}
})();
