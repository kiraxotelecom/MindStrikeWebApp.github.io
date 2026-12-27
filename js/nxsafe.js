/* MindStrike 2 Nexus — LIGHT + SAFE BOSS FIGHTS (2.0.34). Phones ran out of memory in boss fights and restarted the page: white screen, then the menu.
   1. LIGHT: while the duel is open the screen behind it is not drawn (html.nxfight); when it closes, fighters, helpers and arena pictures are unloaded.
   2. SAFE: a fight writes 'nx_fight' (the match as data). It is removed when the fight ends. If the page starts and it is still there, and the
      game was in front when it stopped (hid 0), the phone restarted the page: energy/ticket/wager go back and the "⚔️ BOSS WAITING" card shows
      (js/nxbwait.js). Leaving or closing the game sets hid 1 first, so closing it is not a way out of a losing fight.
      Boss Blitz comes back at the same boss. Dragon's Lair fights come back too (2.0.36, from the start). Boss Rush cannot be restored (its rewards live in the mini game).
   3. LITE: after such a restart, fights on this phone drop the heaviest effects for 14 days ('nx_crash' = {n, t}).
   Console test: NXSAFE.crash() then reload. */
(function(){
const doc=document,H=doc.documentElement,KEY='nx_fight',DAY=864e5;
const g=n=>{try{return Function('return typeof '+n+'!=="undefined"?'+n+':undefined')()}catch(e){return undefined}};
const ls={get:k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},set:(k,v)=>{try{v?localStorage.setItem(k,JSON.stringify(v)):localStorage.removeItem(k)}catch(e){}}};
const css=doc.createElement('style');css.textContent=`html.nxfight #app>.scr{content-visibility:hidden;background:none!important;box-shadow:none!important;animation:none!important}
html.nxfight #app>.scr .arWrap,html.nxfight #nxAmb{display:none!important}
html.nxfight #app>.scr .hrt{animation:none!important}
html.nxfight nx-upd,html.nxfight nx-cha{visibility:hidden!important}
html.nxlite #nxD nd-blur,html.nxlite #nxD nf-stage::after{display:none!important}
html.nxlite #nxD nd-aura{filter:none!important;animation:none!important}
html.nxlite #nxD nd-ghost,html.nxlite #nxD nf-fighter.ndDash nf-body{filter:none!important;mix-blend-mode:normal!important}
html.nxlite nx-drf{mix-blend-mode:normal!important}`;doc.head.appendChild(css);
{const c=ls.get('nx_crash');if(c&&Date.now()-c.t<14*DAY)H.classList.add('nxlite')}
let mark=null,root=null,was=false,ct=0;

/* ---------- recover (before a new fight can overwrite the mark) ---------- */
const old=ls.get(KEY);ls.set(KEY,null);
if(old&&!old.hid&&Date.now()-old.t<3*DAY){const c=ls.get('nx_crash')||{n:0};ls.set('nx_crash',{n:c.n+1,t:Date.now()});H.classList.add('nxlite');
 setTimeout(()=>{try{const B=window.NXBWAIT;if(!B)return;
  if(old.k==='r'){old.ru.t0=Date.now()-(old.el||0);B._rush({k:'r',ru:old.ru,w:old.w,t:Date.now()})}
  else if(old.k==='d'){NXDRAGON.refund(old.dr.wid);try{g('hpPaint')()}catch(e){}B._set({k:'d',w:old.w,dr:old.dr,t:Date.now()})}
  else if(old.k==='m'){B.refund(old.o.cf,old.wager);g('LS').set('ms_pro',g('PRO'));try{g('profUI')()}catch(e){}try{g('hpPaint')()}catch(e){}B._set(Object.assign({},old,{t:Date.now()}))}
  else return;setTimeout(()=>{try{g('toast')((old.k==='d'?'🐉 <b>Your dragon':'⚔️ <b>Your boss')+' is waiting!</b><br><small>Nothing lost</small>')}catch(e){}},2500)}catch(e){console.error('boss recover',e)}},600)}

/* ---------- mark a running fight ---------- */
function start(){clearTimeout(ct);H.classList.add('nxfight');mark=null;const D=window.NXDUEL&&NXDUEL._state();if(!D||D.preview||D.pvp)return;
 try{if(D.G&&D.G.rush){const r=NXDUEL._ru();if(!r||(r.opt&&!r.opt.dr))return;const{G,opt,...ru}=r;mark=opt?{k:'d',w:D.w,dr:opt.dr}:{k:'r',w:D.w,ru:JSON.parse(JSON.stringify(ru)),el:Date.now()-r.t0}}
  else{const h=NXBWAIT.snap(D.G.cur);if(!h)return;mark=Object.assign(h,{wager:D.G.wager||0})}
  mark.t=Date.now();mark.hid=doc.hidden?1:0;ls.set(KEY,mark)}catch(e){mark=null}}
function stop(){H.classList.remove('nxfight');mark=null;ls.set(KEY,null);clearTimeout(ct);ct=setTimeout(unload,1500)}
const hid=v=>{if(mark){mark.hid=v;ls.set(KEY,mark)}};
doc.addEventListener('visibilitychange',()=>hid(doc.hidden?1:0));addEventListener('pagehide',()=>hid(1));addEventListener('pageshow',()=>{if(!doc.hidden)hid(0)});

/* ---------- unload the closed arena (open() builds all of it again) ---------- */
function unload(){if(!root||root.classList.contains('on')||NXDUEL._state())return;
 root.querySelectorAll('#ndAB,#ndBB').forEach(e=>{e.innerHTML=''});root.querySelectorAll('nd-ally,nd-seer,nd-mon,nd-minion,nd-chomp,nd-ghost').forEach(e=>e.remove());
 root.querySelectorAll('nd-scene,#ndBlur,#ndFront,#ndWall').forEach(e=>{e.style.backgroundImage='none'})}
function hook(){root=doc.getElementById('nxD');if(!root)return false;const f=()=>{const on=root.classList.contains('on');if(on!==was){was=on;on?start():stop()}};new MutationObserver(f).observe(root,{attributes:true,attributeFilter:['class']});f();return true}
if(!hook()){const m=new MutationObserver(()=>{if(hook())m.disconnect()});m.observe(doc.getElementById('app')||doc.body,{childList:true})}
/* ---------- 2.0.35: two css rules looked inside every style="" on the page (:has([style*=none])), so each sprite step cost twice the style work.
   The same two rules now use a class, set here when the watched button or box is shown or hidden ---------- */
{const watch=(el,f)=>{if(!el)return;new MutationObserver(f).observe(el,{attributes:true,attributeFilter:['style']});f()},hid0=e=>/none/.test(e.getAttribute('style')||'');
 const kp=doc.getElementById('kp'),fk=()=>kp.classList.toggle('nxHasP',[...kp.children].some(b=>b.matches('[data-p]')&&!hid0(b)));if(kp)kp.querySelectorAll(':scope>[data-p]').forEach(b=>watch(b,fk));
 const n=doc.getElementById('oNum'),pad=doc.getElementById('oPad');if(pad)watch(n,()=>pad.classList.toggle('nxNoNum',hid0(n)))}
window.NXSAFE={mark:()=>mark,unload,crash(){if(mark){const k=JSON.stringify(mark);addEventListener('pagehide',()=>localStorage.setItem(KEY,k))}}};
})();
