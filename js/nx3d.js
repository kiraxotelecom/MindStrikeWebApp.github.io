/* MindStrike 2 Nexus — 2.5D layer (pairs with nx3d.css).
   - html.nx3d turns it on; Settings → 3D EFFECTS toggles it (saved in localStorage 'ms_nx3d').
   - Home depth parallax follows the mouse, Android tilt, iPhone tilt (after the player taps MOTION TILT,
     because iOS asks permission), or a slow idle drift so the depth is always visible.
   - Press-tilt with a light sheen on tiles, shop tiles, options and unlocked cards. */
(function(){
const H=document.documentElement,RM=matchMedia('(prefers-reduced-motion: reduce)');
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let on=get('ms_nx3d')!=='0'&&!RM.matches;
const apply=()=>H.classList.toggle('nx3d',on);apply();

/* ---------- depth parallax ---------- */
let tx=0,ty=0,cx=0,cy=0,src='idle',lastIn=0,raf=0;
const home=()=>{const h=document.getElementById('s-home');return h&&h.classList.contains('on')};
function feed(x,y,s){tx=Math.max(-1,Math.min(1,x));ty=Math.max(-1,Math.min(1,y));src=s;lastIn=performance.now()}
addEventListener('pointermove',e=>{if(e.pointerType==='mouse')feed(e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1,'mouse')},{passive:true});
let base=null;
function ori(e){if(e.beta==null)return;if(!base)base={b:e.beta,g:e.gamma};feed((e.gamma-base.g)/22,(e.beta-base.b)/22,'tilt')}
const needPerm=typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function';
if(!needPerm)addEventListener('deviceorientation',ori,{passive:true});
else if(get('ms_nx3d_tilt')==='1')addEventListener('deviceorientation',ori,{passive:true}); /* granted before; iOS keeps it for the site */
/* 2.0.34: the drift goes only on the four parts that move, in small steps. On <html> every frame it made the browser restyle the whole page (12,000+ elements). */
let sx=9,sy=9;const PARTS='img.logo,.arWrap.arHome,#prof,.tiles',put3=(x,y)=>{const h=document.getElementById('s-home');h&&h.querySelectorAll(PARTS).forEach(e=>{if(x==null){e.style.removeProperty('--nxx');e.style.removeProperty('--nxy')}else{e.style.setProperty('--nxx',x);e.style.setProperty('--nxy',y)}})};
function loop(t){raf=requestAnimationFrame(loop);if(!on||document.hidden||!home()||H.classList.contains('nxfight'))return;
 if(performance.now()-lastIn>2500){src='idle';tx=Math.sin(t/4200)*.3;ty=Math.cos(t/5200)*.2}
 cx+=(tx-cx)*.08;cy+=(ty-cy)*.08;if(Math.abs(cx-sx)>.03||Math.abs(cy-sy)>.03){sx=cx;sy=cy;put3(cx.toFixed(3),cy.toFixed(3))}
 if(Math.abs(cx)<.002&&Math.abs(cy)<.002&&src!=='idle')return}
raf=requestAnimationFrame(loop);
if(window.ARIS&&0){}/* (Aris keeps her own idle animation; she only gets the parallax offset) */

/* ---------- press-tilt ---------- */
const SEL='.tiles button,.shTile,.bm-opt,.elK.on,.mgc,.wmS,.pl,.bm-battle';
let cur=null;
function shine(el){if(!el.querySelector(':scope>nx-shine')){const s=document.createElement('nx-shine');el.appendChild(s);const p=getComputedStyle(el).position;if(p==='static')el.style.position='relative'}}
function tilt(el,e){const r=el.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height,big=r.width>240?.45:1;
 el.style.setProperty('--ry',((px-.5)*9*big).toFixed(2)+'deg');el.style.setProperty('--rx',((.5-py)*8*big).toFixed(2)+'deg');
 el.style.setProperty('--mx',(px*100).toFixed(1)+'%');el.style.setProperty('--my',(py*100).toFixed(1)+'%')}
function start(el,e){if(!on)return;if(cur&&cur!==el)end();cur=el;el.classList.add('nx-t');shine(el);el.classList.remove('nx-off');tilt(el,e);el.style.setProperty('--ts',e.pointerType==='mouse'?'1.03':'.98');el.classList.add('nx-on')}
function end(){if(!cur)return;const el=cur;cur=null;el.classList.remove('nx-on');el.classList.add('nx-off');setTimeout(()=>el.classList.remove('nx-off'),500)}
document.addEventListener('pointerdown',e=>{const el=e.target.closest&&e.target.closest(SEL);if(el&&!el.disabled)start(el,e)},{passive:true});
document.addEventListener('pointermove',e=>{if(cur){tilt(cur,e);return}if(e.pointerType!=='mouse')return;const el=e.target.closest&&e.target.closest(SEL);if(el&&!el.disabled)start(el,e)},{passive:true});
['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,e=>{if(e.pointerType!=='mouse')end()},{passive:true}));
document.addEventListener('pointerout',e=>{if(cur&&e.pointerType==='mouse'&&!cur.contains(e.relatedTarget))end()},{passive:true});

/* ---------- collection cards: stagger the flip-in ---------- */
const stag=root=>{if(!root.querySelectorAll)return;root.querySelectorAll('.elG').forEach(G=>[...G.children].forEach((k,i)=>k.style.setProperty('--i',i)));
 [['#miniList,#s-mini','.mgc'],['#shopList','.shTile']].forEach(([w,c])=>{const box=root.matches&&root.matches(w)?root:root.querySelector(w);if(box)box.querySelectorAll(c).forEach((k,i)=>k.style.setProperty('--i',Math.min(i,14)))})};
new MutationObserver(ms=>{const seen=new Set();for(const m of ms){const t=m.target.closest?m.target.closest('#s-mini,#shopList,.elG')||m.target:m.target;if(!seen.has(t)){seen.add(t);stag(t)}}}).observe(document.body,{childList:true,subtree:true});

/* ---------- Settings: 3D EFFECTS + MOTION TILT ---------- */
function ui(){const box=document.querySelector('#s-set .bm-toggles');if(!box)return;
 let b=document.getElementById('t3d');if(!b){b=document.createElement('button');b.className='bm-btn';b.id='t3d';box.appendChild(b);
  b.onclick=()=>{on=!on;put('ms_nx3d',on?'1':'0');apply();if(!on){put3(null);sx=sy=9}try{sfx('click')}catch(e){}ui()}}
 b.textContent='3D EFFECTS: '+(on?'ON':'OFF');
 if(needPerm){let m=document.getElementById('tTilt');if(!m){m=document.createElement('button');m.className='bm-btn';m.id='tTilt';box.appendChild(m);
  m.onclick=async()=>{try{const r=await DeviceOrientationEvent.requestPermission();if(r==='granted'){put('ms_nx3d_tilt','1');base=null;addEventListener('deviceorientation',ori,{passive:true})}else put('ms_nx3d_tilt','0')}catch(e){}ui()}}
  m.textContent='MOTION TILT: '+(get('ms_nx3d_tilt')==='1'?'ON':'OFF')}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ui);else ui();
RM.addEventListener&&RM.addEventListener('change',()=>{if(RM.matches){on=false;apply()}});
window.NX3D={on:()=>on,set:v=>{on=!!v;put('ms_nx3d',on?'1':'0');apply();ui()}};
})();
