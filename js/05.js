
/* v79: Atlantis extras. Skipped in every other world; the motion parts also skip when the player prefers reduced motion. */
(()=>{try{
const q=s=>document.querySelector(s),H=document.documentElement,atl=()=>H.classList.contains('wd-atlantis'),
 calm=matchMedia('(prefers-reduced-motion:reduce)').matches,rnd=(a,b)=>a+Math.random()*(b-a),sky=q('#atlSky'),tide=q('#atlTide'),app=q('#app'),
 busy=()=>{const g=q('#s-game'),m=q('#s-mg');return !!((g&&g.classList.contains('on'))||(m&&m.classList.contains('on')))};
if(!sky||!app)return;
/* THE TIDE: the sea level is the round clock */
let lastL=.08;
function tideSet(l,surge){if(!tide)return;if(lastL-l>.15)tide.style.transition='height 1.4s ease-out';else tide.style.transition='';lastL=l;tide.style.setProperty('--tl',l.toFixed(3));sky.style.setProperty('--tl',l.toFixed(3));tide.classList.toggle('surge',!!surge)}
function tideTick(){if(!atl()||!tide)return;let f=null;
 try{if(typeof S!=='undefined'&&S.timer&&typeof G!=='undefined'&&G&&!G.done){const lim=limit();if(lim>0)f=Math.max(0,Math.min(1,G.tLeft/lim))}}catch(_){}
 if(f==null){tideSet(.08+.025*Math.sin(Date.now()/2600),false);app.style.setProperty('--tf',1);return}
 app.style.setProperty('--tf',f.toFixed(3));tideSet(.07+(1-f)*.5,f<=.2||G.tLeft<=5)}
if(typeof window.clockUI==='function'){const o=window.clockUI;window.clockUI=function(){const r=o.apply(this,arguments);try{tideTick()}catch(_){}return r}}
setInterval(()=>{const g=q('#s-game');if(g&&g.classList.contains('on'))tideTick()},500);
if(calm)return;
/* rising bubbles and passing schools of fish behind the glass */
function bubble(){if(document.hidden||!atl()||sky.querySelectorAll('i').length>26)return;
 const W=sky.clientWidth,Hh=sky.clientHeight,r=rnd(4,13),x=rnd(0,W),e=document.createElement('i'),w=rnd(10,28);
 e.style.cssText=`position:absolute;left:${x}px;top:${Hh}px;width:${r}px;height:${r}px;border-radius:50%;border:1.5px solid rgba(190,250,255,.55);background:radial-gradient(circle at 30% 28%,#ffffffaa 0 12%,#ffffff14 30%,#0000 60%)`;sky.appendChild(e);
 e.animate([{transform:'translate(0,0)',opacity:0},{opacity:.9,offset:.1},{transform:`translate(${w}px,${-Hh*.35}px)`,offset:.4},{transform:`translate(${-w}px,${-Hh*.7}px)`,offset:.7},{transform:`translate(${w/2}px,${-Hh-20}px)`,opacity:0}],{duration:rnd(7000,13000),easing:'ease-in'}).onfinish=()=>e.remove()}
function school(){if(document.hidden||!atl()||busy())return;const W=sky.clientWidth,Hh=sky.clientHeight,dir=Math.random()<.5?1:-1,y0=rnd(Hh*.15,Hh*.6),n=Math.round(rnd(5,9)),dur=rnd(14000,22000),fl=dir>0?-1:1;
 for(let i=0;i<n;i++){const f=document.createElement('i'),sz=rnd(10,16),dx=rnd(0,60);
  f.style.cssText=`position:absolute;left:0;top:${y0+rnd(-30,30)}px;width:${sz}px;height:${sz*.45}px;background:linear-gradient(90deg,#6ff5d8,#bffcff);clip-path:polygon(0 50%,28% 0,100% 28%,100% 72%,28% 100%);opacity:.55;filter:drop-shadow(0 0 4px #6ff5d8)`;sky.appendChild(f);
  const sx=dir>0?-40-dx:W+40+dx,ex=dir>0?W+40:-40-sz;
  f.animate([{transform:`translate(${sx}px,0) scaleX(${fl})`},{transform:`translate(${(sx+ex)/2}px,${rnd(-24,24)}px) scaleX(${fl})`,offset:.5},{transform:`translate(${ex}px,${rnd(-12,12)}px) scaleX(${fl})`}],{duration:dur+i*220,easing:'ease-in-out'}).onfinish=()=>f.remove()}}
const loop=(fn,a,b)=>{const go=()=>setTimeout(()=>{fn();go()},rnd(a,b));go()};
loop(bubble,700,1500);loop(school,12000,22000);setTimeout(school,2500);
/* bioluminescent ripple + plankton sparks from any tapped button */
const mk=(host,css,fr,o)=>{const n=document.createElement('i');n.style.cssText='position:absolute;pointer-events:none;'+css;host.appendChild(n);n.animate(fr,o).onfinish=()=>n.remove()};
document.addEventListener('pointerdown',e=>{if(!atl())return;const b=e.target.closest&&e.target.closest('button');if(!b)return;const f=q('#fx');if(!f)return;
 const r=app.getBoundingClientRect(),sc=r.width/app.offsetWidth||1,x=(e.clientX-r.left)/sc,y=(e.clientY-r.top)/sc;
 mk(f,`left:${x}px;top:${y}px;width:30px;height:30px;margin:-15px;border-radius:50%;border:2px solid #6ff5d8;box-shadow:0 0 12px #6ff5d8,inset 0 0 8px #6ff5d855`,[{transform:'scale(.2)',opacity:.95},{transform:'scale(2.6)',opacity:0}],{duration:650,easing:'ease-out'});
 mk(f,`left:${x}px;top:${y}px;width:30px;height:30px;margin:-15px;border-radius:50%;border:1.5px solid #ff8fd8`,[{transform:'scale(.1)',opacity:.8},{transform:'scale(1.8)',opacity:0}],{duration:800,delay:120,easing:'ease-out'});
 if(b.closest('.kp'))return;
 for(let i=0;i<6;i++){const d=rnd(24,54),a=rnd(0,6.283);mk(f,`left:${x}px;top:${y}px;width:5px;height:5px;margin:-2.5px;border-radius:50%;background:${['#fff','#6ff5d8','#ff8fd8','#8f9bff'][i%4]};box-shadow:0 0 8px currentColor`,[{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d-26}px) scale(.2)`,opacity:0}],{duration:rnd(600,1000),easing:'ease-out'})}},{passive:true});
/* victory / strike bursts become iridescent bubbles */
window.deepBurst=function(n){const f=q('#fx');if(!f)return;const W=f.clientWidth,C=['#ff8fd855','#6ff5d855','#8f9bff55'];
 for(let i=0;i<n;i++){const r=rnd(8,22),dx=rnd(-120,120),dy=rnd(-220,-80);
  mk(f,`left:${W/2+rnd(-30,30)}px;top:42%;width:${r}px;height:${r}px;border-radius:50%;border:1.5px solid rgba(200,255,255,.8);background:radial-gradient(circle at 30% 28%,#fffffff0 0 12%,${C[i%3]} 40%,#0000 72%);box-shadow:0 0 10px #6ff5d8aa`,[{transform:'translate(0,0) scale(.3)',opacity:1},{transform:`translate(${dx*.5}px,${dy*.6}px) scale(1)`,opacity:1,offset:.6},{transform:`translate(${dx}px,${dy}px) scale(1.3)`,opacity:0}],{duration:rnd(900,1500),easing:'ease-out'})}};
/* Armory: a purchase makes the balance pulse and a stream of bubbles rises from it */
const gd=q('#gold');if(gd){let last=gd.textContent;new MutationObserver(()=>{const t=gd.textContent,was=last;last=t;if(!was||t===was||!atl())return;const pop=q('#shopPop'),lab=q('#shopPopG');if(!pop||!pop.classList.contains('on')||!lab)return;
 lab.animate([{transform:'scale(1)'},{transform:'scale(1.14)',filter:'brightness(1.7)'},{transform:'scale(1)'}],{duration:520,easing:'ease-out'});
 const f=q('#fx'),a=app.getBoundingClientRect(),r=lab.getBoundingClientRect(),sc=a.width/app.offsetWidth||1,cx=(r.left+r.width/2-a.left)/sc,cy=(r.top+r.height/2-a.top)/sc;if(!f)return;
 for(let i=0;i<12;i++){const s=rnd(6,16);mk(f,`left:${cx+rnd(-60,60)}px;top:${cy}px;width:${s}px;height:${s}px;border-radius:50%;border:1.5px solid #bffcff;background:radial-gradient(circle at 30% 28%,#fff 0 14%,#6ff5d833 50%,#0000 72%)`,[{transform:'translate(0,0) scale(.4)',opacity:1},{transform:`translate(${rnd(-24,24)}px,${rnd(-90,-50)}px) scale(1)`,opacity:.9,offset:.6},{transform:`translate(${rnd(-30,30)}px,${rnd(-140,-90)}px) scale(1.1)`,opacity:0}],{duration:rnd(900,1400),delay:rnd(0,200),easing:'ease-out'})}
 }).observe(gd,{childList:true,characterData:true,subtree:true})}
}catch(e){}})();
