
/* v77: Astral Dominion extras. Skipped completely in every other world and when the player prefers reduced motion. */
(()=>{try{
const q=s=>document.querySelector(s),H=document.documentElement,ast=()=>H.classList.contains('wd-astral'),
 calm=matchMedia('(prefers-reduced-motion:reduce)').matches,
 busy=()=>{const g=q('#s-game'),m=q('#s-mg');return !!((g&&g.classList.contains('on'))||(m&&m.classList.contains('on')))},
 sky=q('#astSky'),rnd=(a,b)=>a+Math.random()*(b-a);
if(!sky||calm)return;
function shoot(){if(document.hidden||!ast()||busy())return;
 const W=sky.clientWidth,Hh=sky.clientHeight,L=rnd(90,170),a=rnd(18,38),d=W*rnd(.5,.85),e=document.createElement('i');
 e.style.cssText=`position:absolute;left:${rnd(W*.05,W*.8)}px;top:${rnd(0,Hh*.35)}px;width:${L}px;height:2px;border-radius:2px;background:linear-gradient(90deg,#0000,#c9d4ff,#fff);box-shadow:0 0 8px #fff,0 0 16px #8fa0ff;transform-origin:100% 50%;opacity:0`;
 sky.appendChild(e);const r=a*Math.PI/180;
 e.animate([{transform:`translate(0,0) rotate(${a}deg)`,opacity:0},{opacity:1,offset:.15},{transform:`translate(${d*Math.cos(r)}px,${d*Math.sin(r)}px) rotate(${a}deg)`,opacity:0}],{duration:rnd(900,1400),easing:'ease-in'}).onfinish=()=>e.remove()}
function constel(){if(document.hidden||!ast()||busy())return;
 const W=sky.clientWidth,Hh=sky.clientHeight,N=Math.round(rnd(4,7)),ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
 svg.setAttribute('style','position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;opacity:0');
 let x=rnd(W*.1,W*.5),y=rnd(Hh*.06,Hh*.4);const P=[[x,y]];
 for(let i=1;i<N;i++){x=Math.min(W*.95,Math.max(W*.05,x+rnd(35,85)*(Math.random()<.2?-1:1)));y=Math.min(Hh*.6,Math.max(Hh*.04,y+rnd(-45,45)));P.push([x,y])}
 const pl=document.createElementNS(ns,'polyline');pl.setAttribute('points',P.map(p=>p.join(',')).join(' '));pl.setAttribute('fill','none');pl.setAttribute('stroke','#c9d4ff');pl.setAttribute('stroke-opacity','.75');pl.setAttribute('stroke-width','1');svg.appendChild(pl);
 const dots=P.map(p=>{const c=document.createElementNS(ns,'circle');c.setAttribute('cx',p[0]);c.setAttribute('cy',p[1]);c.setAttribute('r','2.6');c.setAttribute('fill','#ffe9a8');c.style.cssText='transform-box:fill-box;transform-origin:center;filter:drop-shadow(0 0 4px #ffd45a)';svg.appendChild(c);return c});
 sky.appendChild(svg);let len=400;try{len=pl.getTotalLength()}catch(_){}
 pl.style.strokeDasharray=len;pl.animate([{strokeDashoffset:len},{strokeDashoffset:0}],{duration:2200,fill:'forwards',easing:'ease-out'});
 dots.forEach((c,i)=>c.animate([{transform:'scale(0)'},{transform:'scale(1.7)',offset:.6},{transform:'scale(1)'}],{duration:500,delay:i*(2200/N),fill:'backwards'}));
 svg.animate([{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.8},{opacity:0}],{duration:6500}).onfinish=()=>svg.remove()}
const loop=(fn,a,b)=>{const go=()=>setTimeout(()=>{fn();go()},rnd(a,b));go()};
loop(shoot,4500,10000);loop(constel,16000,28000);setTimeout(shoot,1500);
/* tap ripple: a ring plus a few sparks from the fingertip on any button */
document.addEventListener('pointerdown',e=>{if(!ast())return;const b=e.target.closest&&e.target.closest('button');if(!b)return;
 const f=q('#fx'),app=q('#app');if(!f||!app)return;const r=app.getBoundingClientRect(),sc=r.width/app.offsetWidth||1,x=(e.clientX-r.left)/sc,y=(e.clientY-r.top)/sc,mk=(css,fr,o)=>{const n=document.createElement('i');n.style.cssText='position:absolute;pointer-events:none;'+css;f.appendChild(n);n.animate(fr,o).onfinish=()=>n.remove()};
 mk(`left:${x}px;top:${y}px;width:30px;height:30px;margin:-15px;border-radius:50%;border:2px solid #c9d4ff;box-shadow:0 0 10px #b48cff`,[{transform:'scale(.2)',opacity:.9},{transform:'scale(2.4)',opacity:0}],{duration:550,easing:'ease-out'});
 if(b.closest('.kp'))return;
 for(let i=0;i<5;i++){const a=rnd(0,6.283),d=rnd(24,48);mk(`left:${x}px;top:${y}px;width:5px;height:5px;margin:-2.5px;border-radius:50%;background:${['#fff','#ffe9a8','#b48cff','#7ff0d0'][i%4]};box-shadow:0 0 6px currentColor`,[{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) scale(.2)`,opacity:0}],{duration:rnd(450,700),easing:'ease-out'})}},{passive:true});
/* hyperspace jump when a match starts */
function warp(){const f=q('#fx');if(!f)return;const W=f.clientWidth,Hh=f.clientHeight||640,R=Math.hypot(W,Hh)*.6,C=['#b48cff','#7ff0d0','#ffd45a','#c9d4ff'];
 for(let i=0;i<30;i++){const a=rnd(0,360),l=rnd(40,130),e=document.createElement('i');
  e.style.cssText=`position:absolute;left:${W/2}px;top:${Hh*.45}px;width:2px;height:${l}px;margin-left:-1px;transform-origin:50% 0;background:linear-gradient(#fff,${C[i%4]},#0000);pointer-events:none;opacity:0`;f.appendChild(e);
  e.animate([{transform:`rotate(${a}deg) translateY(${R*.08}px) scaleY(.2)`,opacity:0},{opacity:1,offset:.25},{transform:`rotate(${a}deg) translateY(${R}px) scaleY(2.2)`,opacity:0}],{duration:rnd(650,1000),delay:rnd(0,120),easing:'cubic-bezier(.5,0,.9,.6)'}).onfinish=()=>e.remove()}}
if(typeof window.show==='function'){const o=window.show;window.show=function(id){const was=(q('#s-game')||{classList:{contains:()=>true}}).classList.contains('on'),r=o.apply(this,arguments);try{if(id==='s-game'&&!was&&ast())warp()}catch(_){}return r}}

/* Armory: a spend of coins or gems makes the balance pulse and throws a little stardust */
const gd=q('#gold');if(gd){let last=gd.textContent;new MutationObserver(()=>{const t=gd.textContent,was=last;last=t;if(!was||t===was||!ast())return;const pop=q('#shopPop'),lab=q('#shopPopG');if(!pop||!pop.classList.contains('on')||!lab)return;
 lab.animate([{transform:'scale(1)'},{transform:'scale(1.14)',filter:'brightness(1.7)'},{transform:'scale(1)'}],{duration:520,easing:'ease-out'});
 const f=q('#fx'),app=q('#app');if(!f||!app)return;const r=lab.getBoundingClientRect(),a=app.getBoundingClientRect(),sc=a.width/app.offsetWidth||1,cx=(r.left+r.width/2-a.left)/sc,cy=(r.top+r.height/2-a.top)/sc;
 for(let i=0;i<14;i++){const n=document.createElement('i');n.textContent=['✦','✧','★'][i%3];n.style.cssText=`position:absolute;pointer-events:none;left:${cx+rnd(-60,60)}px;top:${cy}px;color:${['#fff','#ffe9a8','#b48cff','#7ff0d0'][i%4]};font-style:normal;font-size:${rnd(10,20)}px;text-shadow:0 0 8px currentColor`;f.appendChild(n);
  n.animate([{transform:'translateY(0) scale(.4)',opacity:1},{transform:`translate(${rnd(-30,30)}px,${rnd(-70,-30)}px) scale(1)`,opacity:1,offset:.4},{transform:`translate(${rnd(-50,50)}px,${rnd(20,60)}px) scale(.3)`,opacity:0}],{duration:rnd(800,1300),delay:rnd(0,200),easing:'ease-out'}).onfinish=()=>n.remove()}
 }).observe(gd,{childList:true,characterData:true,subtree:true})}
}catch(e){}})();
