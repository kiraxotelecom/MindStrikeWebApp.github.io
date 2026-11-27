
/* v160: the boss portrait. Only in boss phase vs the computer (G.boss && G.mode==='AI'). Hooks in the main script: render() -> KXB.sync(), layerHit() -> KXB.layer(who), hitFx() -> KXB.chip(), failTurn() -> KXB.mock(), finish() -> KXB.end(w). Taunts live in KXL (retune freely; keep them 2-3 words so they never cover the timer). Next pass: one fall + taunt set per world. */
(function(){
const KXL={start:['Kneel.','Come, then.','Show me.'],hurt:['Argh!','My armour!','Impossible!','You dare?!','Gah!'],smug:['Mine!','Ha!','Cracked.','Kneel!'],ahead:['I lead now.','Feel that?','Struggling?'],behind:['Lucky…','Not yet…','Hm.'],last:['ENOUGH!','No more!','Last layer…'],mock:['Too slow.','Hah.','Weak.'],fall:['Not… like this…','Impossible…'],win:['Kneel.','Bow.']};
const KXW={roman:{start:['Kneel, boy.','Rome rules.'],smug:['Ave me!','Fall back!'],fall:['Rome… falls…','My eagle…']},cyber:{start:['Jacked in.','Hack me.'],smug:['Packet loss.','Rekt.'],fall:['Shutting down…','Error… 404…']},samurai:{start:['Draw.','Honour me.'],smug:['Too slow.','My blade.'],fall:['Well cut…','I yield…']},ice:{start:['Skål!','Freeze, fool.'],smug:['Cold, eh?','Ha! Frost!'],fall:['Valhalla…','The ice breaks…']},buganda:{start:['Bow, child.','The drums!'],smug:['Yee! Mine!','Hear that?'],fall:['The drums… stop…','Pole… sana…']},gold:{start:['Kneel, dust.','Sands obey.'],smug:['A mirage.','Dust to you.'],fall:['Sands… settle…','My throne…']},astral:{start:['Void waits.','Dim, mortal.'],smug:['Stars fall.','Gone dark.'],fall:['Light…','Dying star…']},atlantis:{start:['Drown.','The deep.'],smug:['Sink!','Tide turns.'],fall:['Back… to the deep…','Surface…']},jungle:{start:['Hunt begins.','Prey.'],smug:['Roar!','Caught.'],fall:['Beaten… cat…','The king… falls…']}};
const wid=()=>{try{return window.__curW()}catch(e){return''}},L=k=>pk((KXW[wid()]&&KXW[wid()][k])||KXL[k]);
const role=()=>{const c=G&&G.cf;return(!c||c.fin||c.ly===1||/^(boss|z)/.test(c.wm||''))?'emperor':'general'},seed=()=>{const c=G&&G.cf;return(c&&(c.bs||c.bn))||'KIRAXO'};
const pk=a=>a[Math.floor(Math.random()*a.length)],on=()=>typeof G!=='undefined'&&G&&G.boss&&G.mode==='AI'&&!G.done;
const CR=['<svg class="c1" viewBox="0 0 54 54"><path d="M30 2l-4 11 6 7-5 9" fill="none" stroke="#000" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 2l-4 11 6 7-5 9" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>','<svg class="c2" viewBox="0 0 54 54"><path d="M2 34l12-3 6 8 10-2" fill="none" stroke="#000" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 34l12-3 6 8 10-2" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>','<svg class="c3" viewBox="0 0 54 54"><path d="M52 18l-12 6 3 9-9 6 4 13" fill="none" stroke="#000" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M52 18l-12 6 3 9-9 6 4 13" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>','<svg class="c4" viewBox="0 0 54 54"><path d="M14 8l8 10-7 8M24 52l3-10 10-3M44 4l-3 10" fill="none" stroke="#000" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 8l8 10-7 8M24 52l3-10 10-3M44 4l-3 10" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'];
let el=null,tTm=0,lastSay=0,mockT=0,key='',lvl=0,lastLayers=0;
const WK={elementa:'alchemist'};try{KSC.alchemist='#c04bd8'}catch(e){}
const faceOf=()=>{let k='';try{k=eKS()}catch(e){}if(window.BZ){let Lw=[];try{Lw=(window.__klad||{})[wid()]||[]}catch(e){}if(Lw.length){if(role()==='general')k=Lw[BZ.hs(String(seed()))%Lw.length];else if(!k)k=Lw[0]}else if(WK[wid()])k=WK[wid()]}const im=KSI&&KSI[k];return{k,img:im||'',em:im?'':((KS[k]||KS[''])[4]),col:(KSC&&KSC[k])||'#ff3b2a'}};
const faceHTML=f=>(window.BZ&&BZ.has(f.k))?BZ.svg(f.k,role(),seed()):f.img?'<img src="'+f.img+'" alt="">':f.em;
function build(){const h=document.getElementById('s-game');if(!h)return null;if(el&&h.contains(el))return el;
 el=document.createElement('div');el.id='kxB';el.setAttribute('aria-hidden','true');el.innerHTML='<div class="kxF"></div><div class="kxC">'+CR.join('')+'</div><div class="kxT" role="status"></div>';h.appendChild(el);key='';return el}
function say(kind,force){if(!el)return;const n=Date.now();if(!force&&n-lastSay<1100)return;lastSay=n;const t=el.querySelector('.kxT');t.textContent=L(kind);t.classList.add('on');clearTimeout(tTm);tTm=setTimeout(()=>t.classList.remove('on'),1700)}
let mT=0;const base=()=>el&&el.classList.contains('rage')?'rage':'idle',setM=(m,ms)=>{if(!el)return;BZ.mood(el,m);clearTimeout(mT);mT=0;if(ms)mT=setTimeout(()=>{mT=0;BZ.mood(el,base())},ms)};
function pulse(c,ms){if(!el)return;setM(c==='smug'?'smug':'hurt',ms);el.classList.remove('hit','tap','smug');void el.offsetWidth;el.classList.add(c);setTimeout(()=>el&&el.classList.remove(c),ms)}
function level(){if(!on()||!G.bk)return 0;const t=Math.max(1,G.total||1),b=G.bk[0]||0;return b?Math.min(4,Math.max(1,Math.round(4*b/t))):0}
function shards(){if(!el||RM)return;const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,col=getComputedStyle(el).getPropertyValue('--sk')||'#ff3b2a';
 for(let i=0;i<5;i++){const s=document.createElement('i');s.className='kxShard';s.style.setProperty('--sk',col);s.style.left=cx+'px';s.style.top=cy+'px';document.body.appendChild(s);
  const dx=(Math.random()-.5)*130,up=-30-Math.random()*50,dn=120+Math.random()*80,rot=(Math.random()-.5)*540;
  s.animate([{transform:'translate(0,0) rotate(0)',opacity:1},{transform:'translate('+(dx*.6)+'px,'+up+'px) rotate('+(rot*.5)+'deg)',opacity:1,offset:.35},{transform:'translate('+dx+'px,'+dn+'px) rotate('+rot+'deg)',opacity:0}],{duration:900+Math.random()*300,easing:'ease-in'}).onfinish=()=>s.remove()}}
function sync(){const g=document.getElementById('s-game');if(!g)return;
 if(!on()){g.classList.remove('kxb');if(el){el.classList.remove('rage','hit','smug','tap','d1','d2','d3','d4')}key='';lvl=0;lastLayers=0;return}
 if(!build())return;const wasOn=g.classList.contains('kxb'),f=faceOf(),k=f.k+'|'+(f.img||f.em)+'|'+role()+seed();
 if(k!==key){key=k;el.querySelector('.kxF').innerHTML=faceHTML(f);el.style.setProperty('--sk',f.col);el.dataset.sk=f.col}
 g.classList.add('kxb');const L=level();if(L!==lvl){lvl=L;el.className=el.className.replace(/\bd[0-4]\b/g,'').trim();if(L)el.classList.add('d'+L)}
 el.style.setProperty('--kd',(L/4).toFixed(2));
 const rg=G.layers===1&&G.total>1;el.classList.toggle('rage',rg);if(!mT)BZ.mood(el,base());
 if(!wasOn){lastSay=0;setTimeout(()=>{if(on())say('start',true)},1900)}}
window.KXB={sync,
 layer(who){try{if(typeof G==='undefined'||!G||!G.boss||G.mode!=='AI')return;sync();if(!el)return;
  if(who===0){pulse('hit',600);shards();const lead=G.bk[0]>G.bk[1];say(G.layers===1?'last':(lead&&G.bk[0]>=2?'behind':'hurt'),true)}
  else{pulse('smug',950);say(G.bk[1]>G.bk[0]?'ahead':'smug',true)}}catch(e){}},
 chip(){try{if(on()&&el)pulse('tap',300)}catch(e){}},
 mock(){try{const n=Date.now();if(on()&&el&&n-mockT>6000&&Math.random()<.6){mockT=n;pulse('smug',950);say('mock')}}catch(e){}},
 end(w){try{if(typeof G==='undefined'||!G||!G.boss||G.mode!=='AI'||w<0||G.kxEnd||(typeof S!=='undefined'&&S&&S.kxe===false))return;G.kxEnd=1;try{if(window.KXE){const f0=faceOf(),h=KXE.play({win:w===0,world:wid(),role:role(),seed:seed(),k:f0.k,name:(G.cf&&G.cf.bn)||''});if(h){if(el)el.classList.remove('rage');window.__kxH=h;return h}}}catch(e){}const win=w===0,f=faceOf(),d=document.createElement('div');d.className='kxFall';d.style.setProperty('--sk',f.col);
  d.innerHTML='<div class="kxF">'+faceHTML(f)+'</div><div class="kxC">'+CR.join('')+'</div><div class="kxT">'+(win?L('fall'):L('win'))+'</div>';
  BZ.mood(d,win?'dead':'smug');if(win){d.querySelectorAll('.kxC svg').forEach(s=>s.style.display='block')}else{d.querySelectorAll('.kxC').forEach(c=>c.remove())}
  document.body.appendChild(d);if(el){el.classList.remove('rage')}
  if(RM||!d.animate){setTimeout(()=>d.remove(),1400);return}
  const A=win?[{transform:'scale(.5) translateY(30px)',opacity:0,filter:'brightness(1)',offset:0},{transform:'scale(1)',opacity:1,offset:.12},{transform:'translate(-8px,0) rotate(-4deg)',filter:'brightness(2.4)',offset:.22},{transform:'translate(8px,0) rotate(4deg)',filter:'brightness(1)',offset:.32},{transform:'translate(-5px,0) rotate(-3deg)',offset:.42},{transform:'translate(0,10px) rotate(8deg) scale(.96)',opacity:1,filter:'grayscale(.6) brightness(.8)',offset:.55},{transform:'translate(10px,260px) rotate(50deg) scale(.5)',opacity:0,filter:'grayscale(1) brightness(.4)',offset:1}]
  :[{transform:'scale(.6)',opacity:0,offset:0},{transform:'scale(1.18)',opacity:1,offset:.2},{transform:'scale(1.08) rotate(-3deg)',opacity:1,offset:.6},{transform:'scale(1.12)',opacity:0,offset:1}];
  d.animate(A,{duration:win?2100:1500,easing:'ease-in-out'}).onfinish=()=>d.remove();
  if(win){const r=d.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;setTimeout(()=>{for(let i=0;i<10;i++){const s=document.createElement('i');s.className='kxShard';s.style.setProperty('--sk',f.col);s.style.left=cx+'px';s.style.top=cy+'px';document.body.appendChild(s);
   const a=Math.random()*6.283,sp=70+Math.random()*120,dx=Math.cos(a)*sp,dy=Math.sin(a)*sp,rot=(Math.random()-.5)*720;
   s.animate([{transform:'translate(0,0) rotate(0)',opacity:1},{transform:'translate('+dx+'px,'+(dy-30)+'px) rotate('+rot*.5+'deg)',opacity:1,offset:.4},{transform:'translate('+dx*1.2+'px,'+(dy+170)+'px) rotate('+rot+'deg)',opacity:0}],{duration:1100+Math.random()*400,easing:'ease-in'}).onfinish=()=>s.remove()}},470)}
 }catch(e){}}};
})();
