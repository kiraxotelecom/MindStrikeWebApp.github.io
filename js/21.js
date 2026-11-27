(function(){
'use strict';
const {Pt,mk,SN,rnd,pick,TAU,KY,GEN}=window.KXP;
const NS='http://www.w3.org/2000/svg',RMq=()=>{try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return false}};
let cur=null,TEST=1;
const ENDS={};
function look(world,k){const L=(window.__klad||{})[world]||[];return(window.BZ&&BZ.has(k))?k:(L[0]||'caesar')}
function build(o){
 const app=document.getElementById('app')||document.body,el=document.createElement('div');el.id='kxE';el.dataset.w=o.world;el.dataset.k=o.win?'win':'lose';
 el.innerHTML='<div class="kSc"><div class="kSh"><div class="kBg"></div><div class="kWr"><div class="kFig"><svg class="kPb" viewBox="0 0 120 168"></svg><div class="kInner"></div><svg class="kPs" viewBox="0 0 120 168"></svg></div></div><canvas class="kCv"></canvas><div class="kLt"></div></div></div><div class="kBar t"></div><div class="kBar b"></div><div class="kSay"></div><div class="kTtl"><b></b><small></small></div><div class="kSkip">TAP TO SKIP</div>';
 app.appendChild(el);app.classList.add('kxEon');return el}
function make(o){
 const R=ENDS[o.world]||ENDS.roman,rec=o.win?R.win:R.lose,el=build(o),q=s=>el.querySelector(s),W=el.clientWidth||360,H=el.clientHeight||640,emp=o.role!=='general';
 const tf=(emp?1:GEN)*TEST,rm=RMq();
 const fw=Math.min(W*.6,H*.43*120/168),fh=fw*1.4,u=fw/120,x0=(W-fw)/2,gy=H*(R.gy||.7),y0=gy-163*u;
 const fig=q('.kFig');fig.style.cssText='left:'+x0+'px;top:'+y0+'px;width:'+fw+'px;height:'+fh+'px';
 const inner=q('.kInner'),k=look(o.world,o.k);inner.innerHTML=BZ.svg(k,o.role,o.seed,true);
 const svg=inner.firstChild,P={A:'.zA',C:'.zC',Lg:'.zLg',Kn:'.zKn',W:'.zW',Up:'.zUp',Bw:'.zBw',Pl:'.zPl',L:'.zL',R:'.zR',H:'.zH'};
 for(const n in P)P[n]=svg.querySelector(P[n]);P.cam=q('.kWr');P.fig=fig;P.inner=inner;
 const c={el,o,W,H,fw,fh,u,x0,y0,gy,tf,emp,rm,P,svg,fig,inner,ps:q('.kPs'),pb:q('.kPb'),kSh:q('.kSh'),kSc:q('.kSc'),kLt:q('.kLt'),kSay:q('.kSay'),kTtl:q('.kTtl'),T:[],A:[],st:new Map(),dead:0,wAtt:true,col:R.ac||'#fff',R,rec};
 q('.kBg').innerHTML=R.bg||'';el.style.setProperty('--ac',c.col);
 c.t=ms=>ms*tf;
 c.at=(ms,f)=>{c.T.push(setTimeout(()=>{if(!c.dead){try{f(c)}catch(e){console.error('kxE',e)}}},ms*tf))};
 c.an=(t,fr,ms,op)=>{if(!t||!t.animate)return;op=op||{};try{const a=t.animate(fr,{duration:Math.max(1,ms*tf*(rm?.02:1)),delay:(op.d||0)*tf,easing:op.e||'ease-in-out',fill:'forwards',iterations:op.n||1,direction:op.dir||'normal'});c.A.push(a);return a}catch(e){}};
 c.tw=(k,to,ms,e,d)=>{const t=typeof k==='string'?c.P[k]:k;if(!t)return;const fr=c.st.get(k)||'none';c.st.set(k,to);return c.an(t,[{transform:fr},{transform:to}],ms,{e,d})};
 c.armR=(deg,ms,e,d)=>{c.tw('R','rotate('+deg+'deg)',ms,e,d);if(c.wAtt)c.tw('W','translateY('+(c.wy||0)+'px) rotate('+deg+'deg)',ms,e,d)};
 c.raiseR=(deg,ms,e)=>{c.tw('R','rotate('+deg+'deg)',ms,e);if(!c.wAtt)return;const a=deg*Math.PI/180,rx=12,ry=32,dx=rx*Math.cos(a)-ry*Math.sin(a)-rx,dy=rx*Math.sin(a)+ry*Math.cos(a)-ry;c.tw('W','translate('+dx.toFixed(1)+'px,'+(dy+(c.wy||0)).toFixed(1)+'px)',ms,e)};
 c.kneel=(ms,e)=>{ms=ms||520;e=e||'cubic-bezier(.4,0,.7,1)';c.wy=KY;c.tw('Up','translateY('+KY+'px)',ms,e);if(c.wAtt)c.tw('W','translateY('+KY+'px)',ms,e);c.an(c.P.Lg,[{opacity:1},{opacity:1,offset:.5},{opacity:0}],ms);c.an(c.P.Kn,[{opacity:0},{opacity:0,offset:.5},{opacity:1}],ms);c.tw('C','scaleY(.78)',ms,e);c.at(ms*.9,()=>{c.snd('thud');c.fx('dust',28,160,6);c.fx('dust',92,160,6);c.shake(4,240)})};
 c.html=(cls,html,back)=>{const d=document.createElement('div');d.className=cls;d.innerHTML=html;if(back)c.kSh.insertBefore(d,c.P.cam);else c.kSh.insertBefore(d,c.el.querySelector('.kCv'));return d};
 c.zoom=(px,py,s,ms,e)=>{const ox=c.W/2,oy=c.H*.62,tx=c.W/2-ox-s*(px-ox),ty=c.H*.42-oy-s*(py-oy);c.P.cam.style.transformOrigin='50% 62%';c.tw('cam','translate('+tx.toFixed(1)+'px,'+ty.toFixed(1)+'px) scale('+s+')',ms,e)};
 c.type=(txt,ms,cls)=>{const b=c.kTtl.firstChild;c.kTtl.classList.add('on','typ');c.kTtl.lastChild.textContent='';const n=txt.length;for(let i=1;i<=n;i++)c.at(ms*i/n,()=>{b.textContent=txt.slice(0,i)+'_';c.snd('blip')});c.at(ms+250,()=>{b.textContent=txt})};
 c.armL=(deg,ms,e,d)=>c.tw('L','rotate('+deg+'deg)',ms,e,d);
 c.mood=m=>{try{BZ.mood(svg,m)}catch(e){}};
 c.pos=(x,y)=>[x0+x*u,y0+y*u];
 c.fx=(kind,x,y,n,op)=>{if(rm)return;const[px,py]=c.pos(x,y);for(let i=0;i<n;i++)Pt.add(mk(kind,px+rnd(-3,3),py+rnd(-3,3),typeof op==='function'?op(i):op))};
 c.fxs=(kind,px,py,n,op)=>{if(rm)return;for(let i=0;i<n;i++)Pt.add(mk(kind,typeof px==='function'?px():px,typeof py==='function'?py():py,typeof op==='function'?op(i):op))};
 c.stream=(ms,rate,fn)=>{if(!rm)Pt.em(rate,ms,()=>{const p=fn();if(p)Pt.add(p)})};
 c.snd=(n,a)=>{try{if(SN[n])SN[n](a)}catch(e){}};
 c.vib=p=>{try{vib(p)}catch(e){}};
 c.shake=(px,ms)=>{if(rm)return;const f=[{transform:'none'}];for(let i=1;i<10;i++){const k=1-i/10;f.push({transform:'translate('+rnd(-px,px)*k+'px,'+rnd(-px,px)*k+'px) rotate('+rnd(-.5,.5)*k*px/5+'deg)'})}f.push({transform:'none'});c.an(c.kSh,f,ms||360,{e:'linear'});c.vib(px>8?[50,30,80]:25)};
 c.cam=(s,ty,ms,e,ox)=>{c.P.cam.style.transformOrigin=(ox||'50%')+' 62%';c.tw('cam','translateY('+ty+'px) scale('+s+')',ms,e)};
 c.flash=(col,ms,pk)=>{const d=document.createElement('div');d.className='kFl';d.style.background=col||'#fff';c.kLt.appendChild(d);const a=d.animate([{opacity:0},{opacity:pk==null?.9:pk,offset:.14},{opacity:0}],{duration:Math.max(1,ms*tf),easing:'ease-out'});a.onfinish=()=>d.remove()};
 c.tint=(col,op,ms)=>{let d=c.kLt.querySelector('.kTn');if(!d){d=document.createElement('div');d.className='kTn';d.style.opacity=0;c.kLt.appendChild(d)}d.style.background=col;c.an(d,[{opacity:+d.style.opacity||0},{opacity:op}],ms||400);d.style.opacity=op};
 c.say=(t,ms)=>{const e=c.kSay;e.textContent=t;e.classList.remove('on');void e.offsetWidth;e.classList.add('on');c.at(ms||1500,()=>e.classList.remove('on'))};
 c.title=(t,s)=>{const e=c.kTtl;e.firstChild.textContent=t;e.lastChild.textContent=s||'';e.classList.add('on')};
 c.prop=(p,html)=>{p.insertAdjacentHTML('beforeend',html);return p.lastElementChild};
 c.settle=()=>{const L=c.A.filter(a=>{try{return a.effect&&a.effect.target&&(c.fig.contains(a.effect.target))&&a.playState!=='idle'}catch(e){return false}});L.forEach(a=>{try{a.commitStyles()}catch(e){}});L.forEach(a=>{try{a.cancel()}catch(e){}})};
 c.cracks=(paths,col,ms,w)=>{const g=document.createElementNS(NS,'g');g.setAttribute('class','kCr');c.ps.appendChild(g);paths.forEach((d,i)=>{[['#000',(w||2.2)+1.6],[col||'#fff',w||2.2]].forEach(([s,sw])=>{const p=document.createElementNS(NS,'path');p.setAttribute('d',d);p.setAttribute('fill','none');p.setAttribute('stroke',s);p.setAttribute('stroke-width',sw);p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-linejoin','round');g.appendChild(p);let L=60;try{L=p.getTotalLength()}catch(e){}p.style.strokeDasharray=L;p.style.strokeDashoffset=L;c.an(p,[{strokeDashoffset:L},{strokeDashoffset:0}],ms||400,{d:i*60,e:'ease-out'})})});return g};
 c.deco=(html,grow,ms,under)=>{const g=document.createElementNS(NS,'g');(under?c.pb:c.ps).appendChild(g);g.innerHTML=html;g.style.transformOrigin='60px 163px';if(grow)c.an(g,[{transform:'scale(.2)',opacity:0},{transform:'scale(1)',opacity:1}],ms||400,{e:'ease-out'});return g};
 /* shatter: the current pose is cloned into jagged pieces that fall (rest:true piles up) or burst */
 c.shatter=(o2)=>{o2=o2||{};c.settle();const R2=o2.rows||4,C2=o2.cols||3,fr=document.createElement('div');fr.className='kFr';c.fig.appendChild(fr);
  const V=[];for(let r=0;r<=R2;r++){V[r]=[];for(let k=0;k<=C2;k++){const jx=(r>0&&r<R2&&k>0&&k<C2)?rnd(-.5,.5)/C2:(r>0&&r<R2?0:rnd(-.2,.2)/C2*(k>0&&k<C2?1:0)),jy=(k>0&&k<C2&&r>0&&r<R2)?rnd(-.4,.4)/R2:0;V[r][k]=[.03+.94*k/C2+jx*.94,r/R2+jy]}}
  const pcs=[],tri=(a,b,d,r)=>pcs.push([[a,b,d],r]);
  for(let r=0;r<R2;r++)for(let k=0;k<C2;k++){const a=V[r][k],b=V[r][k+1],d=V[r+1][k+1],e=V[r+1][k];if((r+k)%2){tri(a,b,d,r);tri(a,d,e,r)}else{tri(a,b,e,r);tri(b,d,e,r)}}
  c.inner.style.visibility='hidden';c.ps.querySelectorAll('.kCr').forEach(n=>n.remove());
  pcs.forEach(([pt,r],i)=>{const d=document.createElement('div');d.className='kPc';d.style.clipPath=d.style.webkitClipPath='polygon('+pt.map(p=>(p[0]*100).toFixed(1)+'% '+(p[1]*100).toFixed(1)+'%').join(',')+')';
   const cl=c.inner.cloneNode(true);cl.style.visibility='visible';cl.style.webkitMaskImage=cl.style.maskImage='none';d.appendChild(cl);fr.appendChild(d);
   const cx=(pt[0][0]+pt[1][0]+pt[2][0])/3,cy=(pt[0][1]+pt[1][1]+pt[2][1])/3,rot=rnd(-60,60),dx=(cx-.5)*(o2.vx==null?60:o2.vx)*u/1.2+rnd(-8,8);
   const dl=(o2.from==='top'?r*(o2.stag||90):rnd(0,o2.stag||90))+rnd(0,40);let fa;
   if(o2.rest){const dist=Math.max(0,(163-cy*168)*u-rnd(0,8)),ty=dist+rnd(-3,6)*u/2;fa=[{transform:'none',opacity:1,offset:0},{transform:'translate('+dx*.4+'px,'+(ty*.12)+'px) rotate('+rot*.2+'deg)',offset:.18},{transform:'translate('+dx+'px,'+ty+'px) rotate('+rot+'deg)',offset:.7},{transform:'translate('+dx*1.05+'px,'+(ty-7)+'px) rotate('+rot*1.05+'deg)',offset:.82},{transform:'translate('+dx*1.1+'px,'+ty+'px) rotate('+rot*1.1+'deg)',opacity:1,offset:.9},{transform:'translate('+dx*1.1+'px,'+ty+'px) rotate('+rot*1.1+'deg)',opacity:o2.keep?1:0}];c.an(d,fa,o2.ms||1300,{d:dl,e:'cubic-bezier(.5,0,.9,.6)'})}
   else{const vy=(o2.up==null?-1:o2.up)*rnd(20,90)*u/1.2,ty=H*.6;fa=[{transform:'none',opacity:1,offset:0},{transform:'translate('+dx*.9+'px,'+vy+'px) rotate('+rot*.5+'deg)',opacity:1,offset:.35},{transform:'translate('+dx*1.4+'px,'+ty+'px) rotate('+rot*1.6+'deg)',opacity:0}];c.an(d,fa,o2.ms||1200,{d:dl,e:'cubic-bezier(.3,.6,.6,1)'})}});
  return fr};
 /* dissolve: a soft mask band sweeps over the figure while particles stream from its edge */
 c.dissolve=(o2)=>{o2=o2||{};const el2=c.inner,ms=o2.ms||1200,up=o2.dir==='up',g=up?'to top':'to bottom',m='linear-gradient('+g+',transparent 0%,transparent 40%,#000 60%,#000 100%)';
  el2.style.webkitMaskImage=el2.style.maskImage=m;el2.style.webkitMaskSize=el2.style.maskSize='100% 300%';el2.style.webkitMaskRepeat=el2.style.maskRepeat='no-repeat';
  const a=c.an(el2,[{maskPosition:'0% 100%',webkitMaskPosition:'0% 100%'},{maskPosition:'0% 0%',webkitMaskPosition:'0% 0%'}],ms,{e:'linear',d:o2.d});
  if(!rm&&o2.emit){const rate=40,n=Math.round(rate*ms/1000);let i=0;const dl=(o2.d||0);setTimeout(()=>{if(c.dead)return;Pt.em(rate,ms,()=>{const f=Math.min(1,i++/n),y=up?c.y0+c.fh*(1-f):c.y0+c.fh*f;o2.emit(f,c.x0+rnd(.1,.9)*c.fw,y)})},dl*tf)}return a};
 return c}
function end(c,quick){if(c.dead)return;c.dead=1;c.T.forEach(clearTimeout);const el=c.el;Pt.stop();
 const fin=()=>{try{c.A.forEach(a=>a.cancel())}catch(e){}el.remove();const app=document.getElementById('app');if(app)app.classList.remove('kxEon');if(cur===c)cur=null;c.hold.fire()};
 try{el.animate([{opacity:1},{opacity:0}],{duration:quick?140:650,fill:'forwards'}).onfinish=fin}catch(e){fin()}}
function play(o){
 try{if(cur)end(cur,1)}catch(e){}
 o=Object.assign({world:'roman',win:true,role:'emperor',seed:'KIRAXO',k:''},o);
 const R=ENDS[o.world]||ENDS.roman,rec=o.win?R.win:R.lose;if(!rec)return null;
 const hold={done:0,q:[],then(f){this.done?f():this.q.push(f)},fire(){if(this.done)return;this.done=1;this.q.splice(0).forEach(f=>{try{f()}catch(e){console.error(e)}})}};
 let c;try{c=make(o)}catch(e){console.error('kxE build',e);try{document.getElementById('kxE').remove()}catch(_){}document.getElementById('app')&&document.getElementById('app').classList.remove('kxEon');return null}
 c.hold=hold;cur=c;const cv=c.el.querySelector('.kCv');if(!c.rm)Pt.init(cv,c.tf);
 requestAnimationFrame(()=>c.el.classList.add('on'));
 const t0=Date.now();c.el.addEventListener('pointerdown',e=>{e.stopPropagation();if(c.dead||Date.now()-t0<1200)return;end(c,1)},true);
 const skip=c.el.querySelector('.kSkip');c.at(2200,()=>skip&&skip.classList.add('off'));
 try{if(R.setup)R.setup(c,o.win)}catch(e){console.error('kxE setup',e)}
 (rec.s||[]).forEach(([t,f,fl])=>{if(fl==='e'&&!c.emp)return;c.at(t,f)});
 c.at(c.rm?1400/c.tf:rec.dur+(c.emp?0:-300)+(c.emp?3600:2800)/(c.emp?1:GEN),()=>end(c));
 return hold}
window.KXE={play,ENDS,end:()=>{if(cur)end(cur,1)},demo(world,win,emp,slow,k){TEST=slow||1;const L=(window.__klad||{})[world]||[];return play({world,win:win!==false,role:emp===false?'general':'emperor',seed:'DEMO',k:k||(world==='elementa'?'alchemist':L[emp===false?L.length-1:0])})},lastCtx:()=>cur};
})();
