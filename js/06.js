
(function(){const H=document.documentElement;if(!H.classList.contains('wd-atlantis'))return;
const sky=document.getElementById('atlSky');if(!sky)return;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,R=(a,b)=>a+Math.random()*(b-a);
const PAL=[['#ffb0ea','#c050e0'],['#a8ecff','#2f86e6'],['#cdb4ff','#7a44e0'],['#ffc2dd','#ec5fa6'],['#a6fff2','#34b4ee']];
function svg(c1,c2,u){let t='',a='';
 for(let i=0;i<15;i++){const x=24+i*3.8+R(-1,1),L=R(26,48),w=R(2.5,5)*(i%2?1:-1);t+=`<path d="M${x.toFixed(1)} 66q${w.toFixed(1)} ${(L/3).toFixed(1)} 0 ${(L/3).toFixed(1)}t0 ${(L/3).toFixed(1)}t0 ${(L/3).toFixed(1)}t0 ${(L/3).toFixed(1)}" stroke="${c1}" stroke-width="${R(.5,1).toFixed(2)}" fill="none" opacity="${R(.35,.7).toFixed(2)}" stroke-linecap="round"/>`}
 for(let i=0;i<4;i++){const x=36+i*9,w=R(4,8)*(i%2?1:-1);a+=`<path d="M${x} 62q${w.toFixed(1)} 16 0 26t${(-w).toFixed(1)} 26t${w.toFixed(1)} 24" stroke="${c1}" stroke-width="${R(3,4.4).toFixed(1)}" fill="none" opacity=".42" stroke-linecap="round" stroke-dasharray="7 2.5"/>`}
 return `<svg viewBox="0 0 100 160"><defs><radialGradient id="b${u}" cx="50%" cy="28%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".35" stop-color="${c1}" stop-opacity=".5"/><stop offset="1" stop-color="${c2}" stop-opacity=".22"/></radialGradient><radialGradient id="g${u}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="${c1}" stop-opacity=".2"/></radialGradient></defs>
 <g class="trail2">${t}</g><g class="trail">${a}</g>
 <g class="bell"><path d="M8 66C8 26 28 6 50 6s42 20 42 60c-8-5-14 5-22 0-6 5-14 5-20 0-6 5-14 5-20 0-8 5-14-5-22 0z" fill="url(#b${u})" stroke="${c1}" stroke-opacity=".8" stroke-width="1.2"/>
 <path d="M50 8C28 12 14 30 12 60M50 8C40 18 34 38 34 62M50 8C60 18 66 38 66 62M50 8C72 12 86 30 88 60" stroke="#fff" stroke-opacity=".25" stroke-width=".7" fill="none"/>
 <g fill="url(#g${u})" opacity=".85"><ellipse cx="38" cy="40" rx="8" ry="10"/><ellipse cx="62" cy="40" rx="8" ry="10"/><ellipse cx="50" cy="30" rx="7" ry="9"/><ellipse cx="50" cy="48" rx="7" ry="8"/></g>
 <path d="M14 62q36 10 72 0" stroke="#fff" stroke-opacity=".6" stroke-width="1.6" fill="none" stroke-linecap="round"/><ellipse cx="38" cy="16" rx="12" ry="5" fill="#fff" opacity=".28" transform="rotate(-18 38 16)"/></g></svg>`}
const J=[];let u=0;
function place(j,first){const W=sky.clientWidth||innerWidth,Hh=sky.clientHeight||innerHeight,w=j.w,x=R(-.05*W,W-w*.9),y=R(.04*Hh,Hh-w*1.3),dx=x-j.x,dist=Math.hypot(dx,y-j.y),d=first?0:Math.max(7,dist/R(28,48));
 j.e.style.setProperty('--pd',(R(2.2,3.4)).toFixed(2)+'s');
 j.e.style.transition=first||calm?'none':`transform ${d.toFixed(1)}s cubic-bezier(.45,0,.55,1)`;
 j.e.style.transform=`translate(${x.toFixed(0)}px,${y.toFixed(0)}px) rotate(${Math.max(-22,Math.min(22,dx/(dist||1)*22)).toFixed(0)}deg)`;j.x=x;j.y=y;
 if(!calm)setTimeout(()=>place(j),(first?R(500,2500):d*1000+R(300,2200)))}
for(let i=0;i<8;i++){const c=PAL[i%PAL.length],e=document.createElement('div'),w=Math.round(i<5?R(54,112):R(130,175));e.className='jfx';e.style.width=w+'px';e.style.setProperty('--g',c[1]+'aa');e.style.opacity=(i<5?R(.6,.9):R(.3,.45)).toFixed(2);e.innerHTML=svg(c[0],c[1],++u);sky.appendChild(e);const j={e,w,x:R(0,300),y:R(0,600)};J.push(j);place(j,true)}
})();
/* Kraken: shown only in AI matches; wakes (eyes flare) when the tide is high */
(function(){const H=document.documentElement;if(!H.classList.contains('wd-atlantis'))return;const k=document.getElementById('atlKraken');if(!k)return;
setInterval(()=>{try{const on=typeof G!=='undefined'&&G&&!G.done&&G.mode==='AI';k.classList.toggle('vs',!!on);const tl=parseFloat(document.getElementById('atlSky').style.getPropertyValue('--tl'))||.08;k.classList.toggle('wake',tl>.4)}catch(e){}},400)})();
