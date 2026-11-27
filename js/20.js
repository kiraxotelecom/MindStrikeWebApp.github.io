/* v174: BOSS ENDINGS. Every world's boss now has its own WIN-for-you ending (he kneels, then falls apart in a way that fits the world) and its own LOSE ending (he stands victorious and lets you see it). Table-driven: a world is one entry in ENDS (setup + a win timeline + a lose timeline), built from transforms, clipping, canvas particles, synth cues and small SVG props. KXB.end() (v160) calls KXE.play() and finish() waits for it, so the result card never covers the ending. Tap to skip. Emperors get the full ending, route generals a shorter one (steps flagged 'e' are emperor-only, time is scaled by GEN). */
(function(){
'use strict';
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],TAU=Math.PI*2;
const RMq=()=>{try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return false}};
const GEN=.72,KY=26,SPEED=1;
/* ---------- synth cues (WebAudio, no files). They honour the Sound setting ---------- */
const AU={c(){try{const C=window.AudioContext||window.webkitAudioContext;AC=AC||new C();if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}},k(){try{return(!S.mute&&S.sfx)?S.sfx:0}catch(e){return 0}}};
function tn(f,d,ty,v,t0,f2,atk){const c=AU.c(),k=AU.k();if(!c||!k)return;const t=c.currentTime+(t0||0),o=c.createOscillator(),g=c.createGain();o.type=ty||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime((v||.15)*k,t+(atk||.012));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.05)}
function ns(d,v,fl,ty,t0,f2,q){const c=AU.c(),k=AU.k();if(!c||!k)return;const n=Math.max(1,c.sampleRate*d|0),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime+(t0||0);s.buffer=b;f.type=ty||'lowpass';f.frequency.setValueAtTime(fl||1000,t);if(f2)f.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);f.Q.value=q||1;g.gain.setValueAtTime((v||.2)*k,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(c.destination);s.start(t)}
const SN={
 thud(){tn(120,.3,'sine',.55,0,36);ns(.12,.22,500)},
 crack(){ns(.08,.38,3200,'highpass');ns(.22,.2,1400,'bandpass',.02,300,4)},
 crumble(){for(let i=0;i<9;i++)ns(.2,.2,900-i*60,'lowpass',i*.1,200)},
 glitch(){for(let i=0;i<8;i++)tn(rnd(180,2600)|0,.05,'square',.11,i*.04);ns(.4,.16,4200,'bandpass',0,700,2)},
 crt(){tn(2600,.45,'sawtooth',.13,0,40);ns(.25,.22,7000,'highpass',.36);tn(70,.35,'sine',.35,.42,30)},
 blip(){tn(rnd(900,1800)|0,.04,'square',.07)},
 bass(f){tn(f||55,.5,'sawtooth',.2,0,(f||55)*.7);ns(.2,.1,300)},
 drum(f){f=f||150;tn(f,.24,'sine',.65,0,f*.4);ns(.06,.28,2600,'bandpass')},
 bell(f){[1,2.76,5.4].forEach((m,i)=>tn((f||520)*m,1.8/(i+1),'sine',.16/(i+1)))},
 click(){tn(3400,.03,'square',.18);ns(.05,.26,5200,'highpass');tn(1700,.06,'triangle',.14,.07)},
 clang(){[1,2.3,4.1,6.7].forEach((m,i)=>tn(620*m,.5/(i+1),'triangle',.14/(i+1)));ns(.08,.3,4000,'highpass')},
 wind(d){ns(d||1.3,.3,300,'bandpass',0,1900,2)},
 shatter(){ns(.35,.42,5200,'highpass');for(let i=0;i<10;i++)tn(rnd(1800,6400)|0,.13,'sine',.09,i*.032)},
 boom(){tn(70,1.1,'sine',.7,0,24);ns(.9,.5,800,'lowpass',0,60)},
 bubble(){for(let i=0;i<5;i++)tn(rnd(500,1100)|0,.08,'sine',.11,i*.11,rnd(1200,1800)|0)},
 roar(d){d=d||.9;tn(110,d,'sawtooth',.3,0,70,.08);tn(165,d,'square',.12,0,95,.1);ns(d,.3,900,'bandpass',0,260,3)},
 horn(){[98,147,196].forEach((f,i)=>tn(f,1.5,'sawtooth',.11,0,f*.97,.35));ns(1.3,.07,500,'bandpass',.1,300,2)},
 fan(){[[392,0],[392,.16],[392,.32],[523,.5],[659,.85],[523,1.0],[784,1.25]].forEach(([f,t])=>{tn(f,.3,'square',.09,t,0,.02);tn(f*2,.3,'triangle',.05,t)})},
 chime(f){[1,1.5,2,3].forEach((m,i)=>tn((f||660)*m,1.2/(i+1),'sine',.1,i*.05))},
 fizz(){ns(.6,.2,6000,'highpass');for(let i=0;i<6;i++)tn(rnd(700,1900)|0,.06,'sine',.07,i*.08)},
 pad(){[220,277,330,440].forEach(f=>tn(f,1.8,'sine',.09,0,f*1.02,.5))},
 rise(d){tn(120,d||1,'sawtooth',.1,0,1800,.4);ns(d||1,.12,400,'bandpass',0,5000,2)},
 swoosh(){ns(.4,.3,600,'bandpass',0,3000,2)},
 splash(){ns(.5,.35,2500,'lowpass',0,400);SN.bubble()}
};
/* ---------- particles (one canvas, only runs during an ending) ---------- */
const Pt={cv:null,cx:null,L:[],E:[],W:0,H:0,d:1,on:0,t0:0,sp:1,
 init(cv,sp){this.cv=cv;this.cx=cv.getContext('2d');this.sp=sp||1;const d=this.d=Math.min(devicePixelRatio||1,2);this.W=cv.clientWidth;this.H=cv.clientHeight;cv.width=this.W*d;cv.height=this.H*d;this.L=[];this.E=[];this.on=1;this.t0=performance.now();this.loop()},
 stop(){this.on=0;this.L=[];this.E=[]},
 add(o){if(this.L.length>520)return;this.L.push(Object.assign({x:0,y:0,vx:0,vy:0,ax:0,ay:0,life:1,a:0,s:3,r:0,vr:0,col:'#fff',k:'c',al:1,fo:1,fi:.08,sw:0,dr:0,t:'',gr:1.6},o))},
 loop(){if(!this.on)return;const n=performance.now(),dt=Math.min(.05,(n-this.t0)/1000/this.sp);this.t0=n;this.step(dt);this.draw();requestAnimationFrame(()=>this.loop())},
 step(dt){this.E.forEach(e=>{e.t-=dt*1000;e.acc+=e.rate*dt;while(e.acc>=1){e.acc--;e.fn()}});this.E=this.E.filter(e=>e.t>0);
  for(const p of this.L){p.a+=dt;p.vx+=(p.ax)*dt;p.vy+=p.ay*dt;if(p.dr){const k=Math.max(0,1-p.dr*dt);p.vx*=k;p.vy*=k}p.x+=p.vx*dt+(p.sw?Math.sin(p.a*3+p.r)*p.sw*dt:0);p.y+=p.vy*dt;p.r+=p.vr*dt}
  this.L=this.L.filter(p=>p.a<p.life)},
 draw(){const c=this.cx,d=this.d;c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,this.W,this.H);
  for(const p of this.L){const t=p.a/p.life;let al=p.al*(t<p.fi?t/p.fi:t>1-p.fo?(1-t)/p.fo:1);if(al<=0)continue;c.globalAlpha=Math.min(1,al);c.fillStyle=c.strokeStyle=p.col;
   switch(p.k){
    case'c':c.beginPath();c.arc(p.x,p.y,p.s*(p.gr>1?1+(p.gr-1)*t:1),0,TAU);c.fill();break;
    case'r':c.save();c.translate(p.x,p.y);c.rotate(p.r);c.fillRect(-p.s/2,-p.s*.3,p.s,p.s*.6);c.restore();break;
    case'p':c.save();c.translate(p.x,p.y);c.rotate(p.r);c.scale(1,.35+.65*Math.abs(Math.cos(p.a*4+p.r)));c.beginPath();c.ellipse(0,0,p.s,p.s*.55,0,0,TAU);c.fill();c.restore();break;
    case'l':c.lineWidth=p.s;c.lineCap='round';c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.045,p.y-p.vy*.045);c.stroke();break;
    case'o':c.lineWidth=Math.max(1,p.s*.35*(1-t*.6));c.beginPath();c.arc(p.x,p.y,p.s*(1+p.gr*t),0,TAU);c.stroke();break;
    case'b':c.lineWidth=1.4;c.beginPath();c.arc(p.x,p.y,p.s,0,TAU);c.stroke();c.globalAlpha*=.5;c.beginPath();c.arc(p.x-p.s*.35,p.y-p.s*.35,p.s*.22,0,TAU);c.fill();break;
    case'g':c.font='700 '+p.s+'px ui-monospace,Menlo,monospace';c.textAlign='center';c.textBaseline='middle';c.save();c.translate(p.x,p.y);c.rotate(p.r*.1);c.fillText(p.t,0,0);c.restore();break;
    case't':c.save();c.translate(p.x,p.y);c.rotate(p.r);c.beginPath();c.moveTo(0,-p.s);c.lineTo(p.s*.7,p.s*.6);c.lineTo(-p.s*.7,p.s*.5);c.closePath();c.fill();c.restore();break;
    case's':c.save();c.translate(p.x,p.y);c.rotate(p.r);c.scale(1,1);c.beginPath();const s=p.s;c.moveTo(0,-s);c.quadraticCurveTo(0,0,s,0);c.quadraticCurveTo(0,0,0,s);c.quadraticCurveTo(0,0,-s,0);c.quadraticCurveTo(0,0,0,-s);c.fill();c.restore();break;
    case'e':c.save();c.translate(p.x,p.y);c.rotate(p.r);c.beginPath();c.ellipse(0,0,p.s,p.s*.45,0,0,TAU);c.fill();c.restore();break}}
  c.globalAlpha=1},
 em(rate,ms,fn){this.E.push({rate,t:ms,acc:0,fn})}};
/* preset particle kinds; every call is (stage W,H aware) in screen px. o overrides anything */
function mk(kind,x,y,o){o=o||{};const b={x,y};
 switch(kind){
  case'dust':return Object.assign(b,{k:'c',s:rnd(3,8),vx:rnd(-40,40),vy:rnd(-45,-8),ay:12,life:rnd(.9,1.7),col:'#b8a58c',al:.45,gr:1.8,dr:1},o);
  case'chunk':return Object.assign(b,{k:'t',s:rnd(3,8),vx:rnd(-90,90),vy:rnd(-160,-30),ay:520,vr:rnd(-9,9),life:rnd(.8,1.3),col:'#cfc7bb',fo:.3},o);
  case'spark':return Object.assign(b,{k:'l',s:rnd(1.2,2.4),vx:rnd(-160,160),vy:rnd(-220,-30),ay:520,life:rnd(.35,.8),col:'#ffd45a',fo:.5},o);
  case'petal':return Object.assign(b,{k:'p',s:rnd(3.5,6.5),vx:rnd(-20,20),vy:rnd(20,60),ay:0,sw:rnd(25,60),r:rnd(0,TAU),vr:rnd(-2,2),life:rnd(2.4,4),col:pick(['#ffb7c9','#ff8fab','#ffd1dc','#ff6b8e']),al:.95},o);
  case'snow':return Object.assign(b,{k:'c',s:rnd(1.2,3.4),vx:rnd(-14,14),vy:rnd(30,80),sw:rnd(10,30),r:rnd(0,TAU),life:rnd(2.5,4.5),col:'#eaf8ff',al:.9,gr:1},o);
  case'code':return Object.assign(b,{k:'g',s:rnd(10,16),vx:0,vy:rnd(110,230),life:rnd(1.4,2.6),col:pick(['#19f2ff','#3dff9a','#ff2bd6']),t:pick('01ｱｲｳｴｵｶｷｸ{}<>/#$%'.split('')),al:.85,fo:.4},o);
  case'sand':return Object.assign(b,{k:'r',s:rnd(1.6,3.8),vx:rnd(60,190),vy:rnd(-70,20),ay:25,vr:rnd(-5,5),life:rnd(.9,1.8),col:pick(['#e8c27a','#f3d896','#d4a24a','#fff0c0']),al:.95,fo:.5},o);
  case'bubble':return Object.assign(b,{k:'b',s:rnd(2.5,8),vx:rnd(-12,12),vy:rnd(-110,-50),sw:rnd(12,30),r:rnd(0,TAU),life:rnd(1.4,2.6),col:'#bff6ff',al:.8},o);
  case'leaf':return Object.assign(b,{k:'e',s:rnd(4,8),vx:rnd(-160,160),vy:rnd(-200,40),ay:90,sw:rnd(20,50),r:rnd(0,TAU),vr:rnd(-6,6),life:rnd(1.6,3),col:pick(['#4fb82e','#8be04a','#2f8a2a','#c7f06a']),al:.95},o);
  case'glyph':return Object.assign(b,{k:'g',s:rnd(13,22),vx:rnd(-25,25),vy:rnd(-110,-40),sw:rnd(10,24),r:rnd(-3,3),life:rnd(1.4,2.4),col:'#e6a8ff',t:pick(['H','He','O','C','N','Fe','Au','Na','Cl','Ag','Ne','Cu','Zn','U','K','Si']),al:.95,fo:.5},o);
  case'star':return Object.assign(b,{k:'s',s:rnd(3,7),vx:rnd(-40,40),vy:rnd(-40,40),dr:1.2,r:rnd(0,1),vr:rnd(-2,2),life:rnd(.5,1.1),col:'#fff6c8',fo:.6},o);
  case'ring':return Object.assign(b,{k:'o',s:10,gr:o.gr||9,life:o.life||.9,col:'#fff',fo:.9,fi:.02},o);
  case'steam':return Object.assign(b,{k:'c',s:rnd(5,10),vx:rnd(8,34),vy:rnd(-26,-8),life:rnd(.9,1.5),col:'#e8f6ff',al:.35,gr:2.6,dr:.4},o);
  case'fire':return Object.assign(b,{k:'c',s:rnd(2,5),vx:rnd(-18,18),vy:rnd(-90,-30),life:rnd(.5,1),col:pick(['#ff9a3c','#ffd45a','#ff5a2a']),al:.8,gr:.2},o);
  case'shard':return Object.assign(b,{k:'t',s:rnd(4,10),vx:rnd(-170,170),vy:rnd(-230,-40),ay:560,vr:rnd(-12,12),life:rnd(.8,1.5),col:'#cfeeff',fo:.35},o);
  case'rect':return Object.assign(b,{k:'r',s:rnd(4,16),vx:rnd(-200,200),vy:rnd(-200,200),dr:2,vr:rnd(-8,8),life:rnd(.4,.9),col:pick(['#19f2ff','#ff2bd6','#fff']),fo:.4},o);
 }return Object.assign(b,{k:'c',s:3,life:1},o)}
window.KXP={Pt,mk,SN,tn,ns,rnd,pick,TAU,KY,GEN};
})();
