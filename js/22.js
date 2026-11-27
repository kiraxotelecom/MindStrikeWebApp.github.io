(function(){
'use strict';
const {mk,rnd,pick,TAU,SN}=window.KXP,E=KXE.ENDS;
const LN={roman:{f:['Rome… falls…','My eagle…','Ave… atque… vale…'],w:['Vae victis!','Rome endures.']},cyber:{f:['Shutting down…','Error… 404…'],w:['You have been deleted.','Access denied.']},samurai:{f:['Well cut…','I yield…','An honourable end…'],w:['Too slow.','Already cut.']},ice:{f:['Valhalla…','The ice breaks…'],w:['Skål!','Valhalla is closed.']},buganda:{f:['The drums… stop…','Pole… sana…'],w:['The drums speak.','Bow, child.']},gold:{f:['Sands… settle…','My throne…'],w:['A mirage.','Dust to you.']},astral:{f:['Light…','A dying star…'],w:['Dim, mortal.','The void wins.']},atlantis:{f:['Back… to the deep…','The tide… turns…'],w:['Drown.','The deep wins.']},jungle:{f:['Beaten… cat…','The king… falls…'],w:['PREY!','The jungle roars.']},elementa:{f:['Unstable…','The reaction… ends…'],w:['Reaction: you.','Dissolve.']}};
const SV=s=>'<svg viewBox="0 0 400 700" preserveAspectRatio="xMidYMax slice">'+s+'</svg>';
const R_=(n,s)=>{let x=s||7;return()=>{x=(x*9301+49297)%233280;return x/233280}};
const stars=(n,s,y1,col)=>{const r=R_(0,s);let o='';for(let i=0;i<n;i++)o+='<circle cx="'+(r()*400|0)+'" cy="'+(r()*y1|0)+'" r="'+(.6+r()*1.4).toFixed(1)+'" fill="'+(col||'#fff')+'" opacity="'+(.35+r()*.6).toFixed(2)+'"/>';return o};
const grad=(id,stops,dir)=>'<linearGradient id="'+id+'" x1="0" y1="0" x2="'+(dir==='h'?1:0)+'" y2="'+(dir==='h'?0:1)+'">'+stops.map(s=>'<stop offset="'+s[0]+'" stop-color="'+s[1]+'"/>').join('')+'</linearGradient>';
const rad=(id,c,o0,o1)=>'<radialGradient id="'+id+'"><stop offset="0" stop-color="'+c+'" stop-opacity="'+o0+'"/><stop offset="1" stop-color="'+c+'" stop-opacity="'+o1+'"/></radialGradient>';
/* ---------- props (hand-drawn SVG, figure units 120x168) ---------- */
const EAGLE='<g class="pEg"><path d="M100 66V118" stroke="#5a3410" stroke-width="3.8" stroke-linecap="round"/><path d="M100 66V118" stroke="#a8702c" stroke-width="2" stroke-linecap="round"/><g fill="#f2c14e" stroke="#6b3d00" stroke-width=".8"><rect x="97.4" y="84" width="5.2" height="3.2" rx="1"/><rect x="97.4" y="98" width="5.2" height="3.2" rx="1"/></g><circle cx="100" cy="114" r="3.4" fill="#f2c14e" stroke="#6b3d00" stroke-width=".8"/><use href="#ea-eagle" x="74" y="10" width="52" height="52"/><rect x="89" y="57" width="22" height="12" rx="1.6" fill="#a8171f" stroke="#f2c14e" stroke-width="1.3"/><path d="M91.5 60h17M91.5 66h17" stroke="#f2c14e" stroke-width=".7" opacity=".8"/><text x="100" y="65" text-anchor="middle" font-family="Georgia,serif" font-weight="800" font-size="5.2" fill="#ffe08a">SPQR</text></g>';
const LAUREL=(()=>{let s='<g class="pLa" fill="#8fbf3a" stroke="#3f6a10" stroke-width=".6">';for(let i=0;i<9;i++){const a=(206+i*16)*Math.PI/180,x=60+27*Math.cos(a),y=46+25*Math.sin(a),r=(a*180/Math.PI)+90;s+='<ellipse cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" rx="6.2" ry="2.8" transform="rotate('+r.toFixed(0)+' '+x.toFixed(1)+' '+y.toFixed(1)+')"/>'}return s+'<circle cx="60" cy="21" r="3.4" fill="#f2c14e" stroke="#8a5a10" stroke-width=".8"/></g>'})();
const SAYA='<g class="pSy" opacity="0"><path d="M104 114L28 140" stroke="#120808" stroke-width="7.5" stroke-linecap="round"/><path d="M104 114L28 140" stroke="#ff4a68" stroke-width="1.1" opacity=".55" transform="translate(0,-2.4)"/><path d="M104 113L113 110" stroke="#2a1818" stroke-width="5.5" stroke-linecap="round"/><path d="M100 107L102 121" stroke="#d9b25a" stroke-width="3" stroke-linecap="round"/></g>';
const HORN='<g class="pHn" opacity="0"><g transform="rotate(156 20 110)"><path d="M20 111Q42 118 64 96Q76 84 80 62Q66 82 52 92Q36 104 20 103Z" fill="#efe6d2" stroke="#8a7a5a" stroke-width="1.6" stroke-linejoin="round"/><path d="M80 62Q86 58 84 52Q74 56 66 74Z" fill="#d6c8a8" stroke="#8a7a5a" stroke-width="1.4"/><path d="M30 105l2 9M44 104l3 9" stroke="#d9a02a" stroke-width="3.4" stroke-linecap="round"/></g></g>';
const DRUM='<g class="pDr"><path d="M32 118Q35 142 44 162H76Q85 142 88 118Z" fill="#8a4a1a" stroke="#2e1406" stroke-width="2.2"/><path d="M36 124L47 156M48 122L56 158M60 121V158M72 122L64 158M84 124L73 156" stroke="#e8c88a" stroke-width="1.6" opacity=".75"/><path d="M33 130Q60 140 87 130M35 146Q60 156 85 146" stroke="#d9a02a" stroke-width="3" fill="none"/><ellipse cx="60" cy="118" rx="29" ry="8" fill="#f0d9a0" stroke="#2e1406" stroke-width="2.2"/><ellipse cx="60" cy="118" rx="22" ry="5.5" fill="none" stroke="#b5532a" stroke-width="1.6" opacity=".7"/></g>';
const FLASK=(x,y,s,col)=>'<g class="pFk" transform="translate('+x+' '+y+') scale('+s+')"><path d="M-7 -26h14v18l17 32q4 9-5 12h-38q-9-3-5-12l17-32z" fill="#e8d8ff" fill-opacity=".18" stroke="'+col+'" stroke-width="2.2" stroke-linejoin="round"/><path d="M-18 14Q0 8 18 14l5 10q3 6-4 8h-38q-7-2-4-8z" fill="'+col+'" opacity=".75"/><path d="M-9 -26h18" stroke="'+col+'" stroke-width="3" stroke-linecap="round"/></g>';
/* ---------- backdrops ---------- */
const B={
roman:()=>SV('<defs>'+grad('a',[[0,'#12060f'],[.45,'#5a1c22'],[.72,'#e07a35'],[1,'#2a1208']])+rad('g','#ffd890',.9,0)+'</defs><rect width="400" height="700" fill="url(#a)"/><circle cx="200" cy="430" r="170" fill="url(#g)"/><circle cx="200" cy="440" r="60" fill="#ffd38a"/><path d="M26 526V474Q26 440 62 438H338Q374 440 374 474V526Z" fill="#2a0f10"/>'+Array.from({length:8},(_,i)=>'<path d="M'+(48+i*40)+' 526v-36a12 12 0 0 1 24 0v36z" fill="#10050a"/>').join('')+'<g fill="#3a1614"><rect x="12" y="236" width="32" height="420"/><rect x="6" y="224" width="44" height="16"/><rect x="356" y="236" width="32" height="420"/><rect x="350" y="224" width="44" height="16"/></g><rect y="540" width="400" height="160" fill="#241010"/><path d="M0 566H400M0 610H400M0 664H400" stroke="#4a2018" stroke-width="2"/>'),
cyber:()=>SV('<defs>'+grad('a',[[0,'#07001a'],[.55,'#2a0a5a'],[.7,'#ff2bd6']])+grad('s',[[0,'#ffe85a'],[1,'#ff2bd6']])+'</defs><rect width="400" height="700" fill="url(#a)"/>'+stars(40,3,300,'#9fe8ff')+'<circle cx="200" cy="410" r="100" fill="url(#s)"/><g fill="#2a0a5a">'+[0,1,2,3,4,5].map(i=>'<rect x="0" y="'+(430+i*14)+'" width="400" height="'+(2+i*1.6)+'"/>').join('')+'</g><g fill="#0b0420">'+Array.from({length:12},(_,i)=>{const h=30+((i*37)%90);return'<rect x="'+(i*34)+'" y="'+(500-h)+'" width="30" height="'+h+'"/>'}).join('')+'</g><g fill="#19f2ff" opacity=".7">'+Array.from({length:30},(_,i)=>'<rect x="'+(6+(i*47)%380)+'" y="'+(430+(i*29)%60)+'" width="3" height="3"/>').join('')+'</g><rect y="500" width="400" height="200" fill="#0a0220"/><g stroke="#ff2bd6" stroke-width="1.4" opacity=".8">'+Array.from({length:15},(_,i)=>'<path d="M200 500L'+(-300+i*70)+' 700"/>').join('')+[0,1,2,3,4,5].map(i=>'<path d="M0 '+(506+i*i*5.5)+'H400"/>').join('')+'</g><path d="M0 500H400" stroke="#19f2ff" stroke-width="2.4"/>'),
samurai:()=>SV('<defs>'+grad('a',[[0,'#14060f'],[.5,'#5a1a2a'],[.8,'#d8805a'],[1,'#1a0a10']])+rad('m','#fff3e0',.9,0)+'</defs><rect width="400" height="700" fill="url(#a)"/>'+stars(30,5,260,'#ffe9e0')+'<circle cx="262" cy="330" r="150" fill="url(#m)"/><circle cx="262" cy="330" r="90" fill="#fff0dc"/><path d="M0 500Q60 430 120 470Q190 400 260 470Q330 420 400 480V700H0Z" fill="#2a0e1a"/><path d="M0 540Q80 490 150 530Q240 480 320 530Q370 505 400 520V700H0Z" fill="#1a0810"/><g fill="#8e1b1b"><rect x="26" y="300" width="14" height="250"/><rect x="104" y="300" width="14" height="250"/><rect x="10" y="296" width="124" height="14" rx="3"/><rect x="20" y="322" width="104" height="8"/></g><rect y="548" width="400" height="152" fill="#12060b"/><path d="M0 590H400" stroke="#3a1420" stroke-width="2"/>'),
ice:()=>SV('<defs>'+grad('a',[[0,'#020a1c'],[.5,'#0b2a4a'],[.85,'#2a6a8a'],[1,'#dff3ff']])+grad('au',[[0,'#3dffb0'],[1,'#3d9aff']],'h')+'</defs><rect width="400" height="700" fill="url(#a)"/>'+stars(70,9,360)+'<g opacity=".55"><path d="M-20 200Q100 120 200 190T420 150V250Q300 300 200 240T-20 280Z" fill="url(#au)"/><path d="M-20 260Q120 200 220 250T420 220V290Q300 330 200 290T-20 330Z" fill="#7a5aff" opacity=".6"/></g><path d="M0 520L90 400L150 470L230 360L310 470L370 410L400 450V700H0Z" fill="#9ccbe8" opacity=".35"/><path d="M0 560L70 480L130 540L220 450L300 540L400 490V700H0Z" fill="#cfe9f7" opacity=".55"/><rect y="560" width="400" height="140" fill="#dff3ff"/><ellipse cx="200" cy="570" rx="260" ry="16" fill="#fff" opacity=".7"/>'),
buganda:()=>SV('<defs>'+grad('a',[[0,'#1a0606'],[.4,'#8a2410'],[.7,'#f2a010'],[1,'#3a1406']])+rad('g','#ffe08a',.95,0)+'</defs><rect width="400" height="700" fill="url(#a)"/><circle cx="200" cy="440" r="190" fill="url(#g)"/><circle cx="200" cy="450" r="84" fill="#ffd36a"/><g fill="#1a0a06"><path d="M0 520Q80 490 170 520T400 500V700H0Z"/><path d="M60 520V430M60 450L30 410M60 450L96 408" stroke="#1a0a06" stroke-width="7" stroke-linecap="round" fill="none"/><ellipse cx="60" cy="406" rx="60" ry="14"/><path d="M330 520V450M330 470L306 436M330 470L358 438" stroke="#1a0a06" stroke-width="6" stroke-linecap="round" fill="none"/><ellipse cx="330" cy="430" rx="46" ry="11"/></g><rect y="560" width="400" height="140" fill="#1e0c06"/><path d="M0 560Q100 548 200 560T400 556" stroke="#5a2a10" stroke-width="3" fill="none"/>'),
gold:()=>SV('<defs>'+grad('a',[[0,'#2a1006'],[.4,'#d9792a'],[.75,'#ffd98a'],[1,'#7a4a1a']])+rad('g','#fff3c0',1,0)+'</defs><rect width="400" height="700" fill="url(#a)"/><circle cx="270" cy="360" r="170" fill="url(#g)"/><circle cx="270" cy="370" r="62" fill="#fff7d8"/><g fill="#c98a3a" opacity=".8"><path d="M40 520L100 420L160 520Z"/><path d="M110 520L150 450L190 520Z"/></g><path d="M0 540Q90 490 190 536T400 500V700H0Z" fill="#e0a64e"/><path d="M0 580Q110 540 220 580T400 560V700H0Z" fill="#c98a3a"/><rect y="610" width="400" height="90" fill="#a8702a"/><path d="M0 626Q100 618 200 626T400 622" stroke="#d9a04a" stroke-width="2" fill="none"/>'),
astral:()=>SV('<defs>'+rad('n1','#b48cff',.55,0)+rad('n2','#ff7ad9',.4,0)+rad('n3','#4fa8ff',.4,0)+'</defs><rect width="400" height="700" fill="#06030f"/><circle cx="90" cy="170" r="210" fill="url(#n1)"/><circle cx="330" cy="330" r="190" fill="url(#n2)"/><circle cx="160" cy="520" r="240" fill="url(#n3)"/>'+stars(120,11,700)+'<g transform="rotate(-18 300 150)"><ellipse cx="300" cy="150" rx="70" ry="16" fill="none" stroke="#d9c4ff" stroke-width="5" opacity=".7"/><circle cx="300" cy="150" r="34" fill="#8a6ad0"/><ellipse cx="300" cy="150" rx="70" ry="16" fill="none" stroke="#d9c4ff" stroke-width="5" stroke-dasharray="70 300" stroke-dashoffset="-110"/></g><ellipse cx="200" cy="585" rx="150" ry="28" fill="#1a1040" stroke="#b48cff" stroke-width="2"/><ellipse cx="200" cy="585" rx="104" ry="18" fill="none" stroke="#b48cff" stroke-width="1.4" stroke-dasharray="6 8" opacity=".8"/>'),
atlantis:()=>SV('<defs>'+grad('a',[[0,'#0a8fa0'],[.4,'#06506a'],[1,'#02141f']])+'</defs><rect width="400" height="700" fill="url(#a)"/><g fill="#bff6ff" opacity=".13"><path d="M80 0L150 0L90 600L-10 600Z"/><path d="M220 0L290 0L260 600L150 600Z"/><path d="M340 0L400 0L420 600L330 600Z"/></g><g fill="#03283a"><rect x="30" y="360" width="26" height="230"/><rect x="24" y="350" width="38" height="12"/><path d="M340 400h24v190h-24z"/><path d="M330 392h44v10h-44z"/><path d="M0 560Q100 520 200 560T400 540V700H0Z"/></g><rect y="580" width="400" height="120" fill="#06283a"/>'+Array.from({length:14},(_,i)=>'<circle cx="'+(10+i*29)+'" cy="'+(120+(i*83)%360)+'" r="'+(2+(i%3))+'" fill="none" stroke="#bff6ff" opacity=".4"/>').join('')),
jungle:()=>SV('<defs>'+grad('a',[[0,'#020d05'],[.5,'#0a3a14'],[1,'#071a0a']])+rad('g','#d8ffb0',.5,0)+'</defs><rect width="400" height="700" fill="url(#a)"/><circle cx="210" cy="250" r="140" fill="url(#g)"/><circle cx="210" cy="250" r="50" fill="#eaffd0" opacity=".7"/><g fill="#04200a"><path d="M-10 0Q80 60 40 240Q30 330 -10 380Z"/><path d="M410 0Q320 70 370 250Q380 340 410 400Z"/><path d="M80 0Q150 40 120 130Q60 100 80 0Z"/><path d="M300 0Q250 50 290 140Q350 90 300 0Z"/></g><g stroke="#0e5a1a" stroke-width="3" fill="none" opacity=".8"><path d="M120 0Q132 90 112 170"/><path d="M280 0Q262 100 288 190"/><path d="M200 0Q210 60 196 120"/></g><rect y="570" width="400" height="130" fill="#05150a"/><g fill="#0b4a14"><path d="M0 570Q40 520 70 570Z"/><path d="M330 570Q370 510 400 570Z"/><path d="M150 570Q180 530 210 570Z"/></g>'),
elementa:()=>SV('<defs>'+grad('a',[[0,'#14041e'],[.6,'#3a0a4a'],[1,'#1a0624']])+rad('g','#f78fff',.5,0)+'</defs><rect width="400" height="700" fill="url(#a)"/><circle cx="200" cy="400" r="240" fill="url(#g)"/><g opacity=".14" stroke="#f9c4ff" fill="none">'+Array.from({length:6},(_,r)=>Array.from({length:8},(_,c)=>'<rect x="'+(28+c*44)+'" y="'+(70+r*40)+'" width="38" height="34"/>').join('')).join('')+'</g><g fill="#1a0624" stroke="#c04bd8" stroke-width="2"><rect x="0" y="420" width="400" height="10"/><rect x="0" y="330" width="130" height="8"/><rect x="270" y="330" width="130" height="8"/></g><g fill="#c04bd8" opacity=".55"><path d="M20 330V300h10V280h12v20h10v30z"/><path d="M70 330V308h22v22z"/><path d="M300 330V298h12v-16h12v16h12v32z"/><path d="M350 330V304h26v26z"/></g><rect y="560" width="400" height="140" fill="#1a0624"/><path d="M0 560H400M0 610H400M100 560V700M200 560V700M300 560V700" stroke="#4a1a5a" stroke-width="2"/>')
};
/* ---------- shared timeline pieces ---------- */
const nm=c=>c.o.name||'';
function beat(c,arm,f,amp,col){const A=arm==='L'?{from:-8,to:-40}:{from:8,to:40};const[cx,cy]=c.pos(60,118);c.an(c.P[arm],[{transform:'rotate('+A.from+'deg)'},{transform:'rotate('+A.to+'deg)',offset:.45},{transform:'rotate('+A.from+'deg)'}],200,{e:'ease-out'});c.st.set(arm,'rotate('+A.from+'deg)');c.snd('drum',f);c.vib(14);c.an(c.dr,[{transform:'scale(1)'},{transform:'scale('+(1+.03*amp)+')'},{transform:'scale(1)'}],220);c.fxs('ring',cx,cy,1,{col:col||'#ffd45a',gr:6+amp*8,life:.7+amp*.2,s:16});if(amp>.5)c.fx('spark',60,116,Math.round(4*amp),{col:'#ffd45a'})}
const GLINT=(c,ms,rate)=>c.stream(ms,rate,()=>({k:'s',x:c.x0+rnd(.12,.88)*c.fw,y:c.y0+rnd(.05,.95)*c.fh,s:rnd(3,7),r:rnd(0,1),vr:rnd(-2,2),life:rnd(.4,.8),col:'#fff6c8',fo:.6,vx:0,vy:0}));
const SWIRL=(c,ms,rate,cols)=>{const cx=c.W/2,cy=c.y0+c.fh*.55;c.stream(ms,rate,()=>{const a=rnd(0,TAU),r=rnd(c.fw*.5,c.fw*.95);return{k:'p',x:cx+Math.cos(a)*r,y:cy+Math.sin(a)*r*.55,vx:-Math.sin(a)*110,vy:Math.cos(a)*60-30,ax:-Math.cos(a)*30,ay:0,s:rnd(3.5,6),r:rnd(0,TAU),vr:rnd(-3,3),sw:20,life:rnd(1.6,2.6),col:pick(cols)}})};
/* =============== ROMAN =============== */
E.roman={ac:'#ffb347',bg:B.roman(),
 setup(c,win){c.P.W.innerHTML=EAGLE;c.eg=c.P.W.firstChild;c.P.W.style.transformOrigin='88px 78px';if(win)c.dr=null},
 win:{dur:3700,s:[
  [0,c=>{c.mood('hurt');c.say(pick(LN.roman.f),1500);c.cam(1.08,5,3500,'ease-out');c.armL(-8,300);c.armR(16,300);c.tw('A','rotate(-3deg)',300)}],
  [380,c=>{c.kneel(560);c.armL(26,520);c.armR(8,520);c.tw('A','rotate(0deg)',400)}],
  [1080,c=>{c.wAtt=false;c.an(c.eg,[{transform:'none'},{transform:'translate(-4px,6px) rotate(-14deg)',offset:.2},{transform:'translate(-30px,40px) rotate(-70deg)',offset:.76},{transform:'translate(-40px,38px) rotate(-92deg)',offset:.86},{transform:'translate(-42px,28px) rotate(-100deg)',offset:.93},{transform:'translate(-42px,38px) rotate(-106deg)'}],820,{e:'cubic-bezier(.45,0,.9,.7)'});c.at(660,()=>{c.snd('clang');c.fx('spark',34,162,12);c.shake(5,260)})}],
  [1500,c=>{c.snd('crack');c.cracks(['M60 36L55 50L63 60L57 74','M42 104L52 120L45 134L54 150','M80 100L74 116L83 128','M62 96L67 114L58 128L64 150','M40 74L50 80'],'#fff',420,1.8);c.an(c.inner,[{filter:'none'},{filter:'grayscale(1) contrast(.95) brightness(1.45) sepia(.2)'}],700);c.mood('dead');c.shake(4,300)}],
  [2050,c=>{c.snd('crumble');c.shatter({rows:5,cols:3,from:'top',stag:95,rest:true,keep:true,ms:1100,vx:80});c.stream(1400,46,()=>mk('dust',c.x0+rnd(.1,.9)*c.fw,c.y0+rnd(.2,.95)*c.fh,{col:'#a89a88',s:rnd(4,10)}));c.fx('chunk',60,110,14)}],
  [2900,c=>c.title('THE EMPIRE FALLS',nm(c))]]},
 lose:{dur:2900,s:[
  [0,c=>{c.mood('smug');c.deco('<g class="kRay">'+Array.from({length:12},(_,i)=>'<path d="M60 60L'+(60+160*Math.cos(i*TAU/12)).toFixed(1)+' '+(60+160*Math.sin(i*TAU/12)).toFixed(1)+'L'+(60+160*Math.cos((i+.5)*TAU/12)).toFixed(1)+' '+(60+160*Math.sin((i+.5)*TAU/12)).toFixed(1)+'Z" fill="#ffd890" opacity=".2"/>').join('')+'</g>',true,500,true);c.an(c.pb.querySelector('.kRay'),[{transform:'rotate(0deg)'},{transform:'rotate(40deg)'}],3000,{e:'linear'});c.cam(1.1,6,2600,'ease-out')}],
  [200,c=>{c.raiseR(-158,560,'cubic-bezier(.3,1.4,.5,1)');c.armL(26,500)}],
  [500,c=>{const l=c.prop(c.P.H,LAUREL);c.an(l,[{transform:'scale(.3)',opacity:0},{transform:'scale(1.15)',opacity:1,offset:.7},{transform:'scale(1)',opacity:1}],420);l.style.transformOrigin='60px 46px';c.snd('fan');c.flash('#ffd890',520,.55);c.fx('spark',60,30,16,{col:'#ffd45a'})}],
  [1000,c=>{c.say(pick(LN.roman.w),1500);c.stream(1800,22,()=>mk('fire',c.W*rnd(.1,.9),c.H*.86,{vy:-rnd(60,130),col:pick(['#ffb347','#ffd890','#ff7a3c'])}))}],
  [1250,c=>c.title('VAE VICTIS','Woe to the vanquished')]]}};
/* =============== NEON GRID =============== */
function glitch(c,ms,amt){const n=Math.round(ms/70);for(let i=0;i<n;i++)c.at(i*70,()=>{const f=c.inner;c.an(f,[{transform:'translate('+rnd(-amt,amt)+'px,0)',filter:'drop-shadow(-4px 0 0 #19f2ff) drop-shadow(4px 0 0 #ff2bd6)'},{transform:'none',filter:'none'}],60,{e:'steps(2)'});if(i%2==0){const s=c.inner.cloneNode(true);s.style.cssText='position:absolute;inset:0;clip-path:inset('+(rnd(5,80)|0)+'% 0 '+(rnd(5,60)|0)+'% 0);transform:translateX('+rnd(-amt*3,amt*3)+'px);filter:drop-shadow(-3px 0 0 #19f2ff)';c.fig.appendChild(s);setTimeout(()=>s.remove(),90*c.tf)}})}
E.cyber={ac:'#19f2ff',bg:B.cyber(),
 setup(c,win){if(!win)c.inner.style.filter='drop-shadow(0 0 6px #19f2ff)'},
 win:{dur:3300,s:[
  [0,c=>{c.mood('hurt');c.say(pick(LN.cyber.f),1300);c.snd('glitch');c.cam(1.05,4,3000,'linear');c.armL(-8,200);c.armR(14,200)}],
  [350,c=>{c.kneel(520);c.armL(28,500);c.armR(8,500)}],
  [1000,c=>{c.settle();glitch(c,1100,5);c.snd('glitch');c.stream(1300,40,()=>mk('rect',c.x0+rnd(0,1)*c.fw,c.y0+rnd(.1,1)*c.fh,{s:rnd(3,12)}));const e=c.html('kErr','ERROR 404<small>BOSS NOT FOUND</small>');c.an(e,[{opacity:0},{opacity:1,offset:.1},{opacity:.3,offset:.2},{opacity:1,offset:.3},{opacity:.5,offset:.5},{opacity:1,offset:.6},{opacity:1}],1300,{e:'steps(12)'})}],
  [2100,c=>{c.snd('crt');c.an(c.kSc,[{transform:'scale(1,1)',filter:'brightness(1)'},{transform:'scale(1.03,.012)',filter:'brightness(5)',offset:.55},{transform:'scale(.01,.012)',filter:'brightness(8)',offset:.85},{transform:'scale(0,0)',filter:'brightness(8)'}],620,{e:'cubic-bezier(.6,0,.4,1)'});c.kSay.classList.remove('on')}],
  [2800,c=>c.title('CONNECTION TERMINATED','Boss offline')]]},
 lose:{dur:2900,s:[
  [0,c=>{c.mood('smug');c.cam(1.09,5,2700,'ease-out');c.an(c.inner,[{filter:'drop-shadow(0 0 4px #19f2ff)'},{filter:'drop-shadow(0 0 16px #19f2ff) drop-shadow(0 0 34px #ff2bd6)'}],420,{n:7,dir:'alternate'});c.stream(2800,46,()=>mk('code',rnd(0,c.W),-10,{}));[0,520,1040,1560].forEach((t,i)=>c.at(t,()=>{const[x,y]=c.pos(60,70);c.fxs('ring',x,y,1,{col:i%2?'#ff2bd6':'#19f2ff',gr:16,life:1,s:14});c.snd('bass',55+i*6);c.vib(16)}))}],
  [300,c=>{c.armL(-30,380);c.armR(30,380)}],
  [800,c=>{c.type('YOU HAVE BEEN DELETED',1100,'cyber')}],
  [2000,c=>{c.snd('glitch');c.settle();glitch(c,600,4)}]]}};
/* =============== SHOGUN =============== */
E.samurai={ac:'#ff4a68',bg:B.samurai(),
 setup(c,win){if(!win)c.prop(c.P.Pl,SAYA)},
 win:{dur:3800,s:[
  [0,c=>{c.mood('hurt');c.say(pick(LN.samurai.f),1500);c.cam(1.06,4,3600,'ease-out');c.stream(3600,13,()=>mk('petal',rnd(0,c.W),-8,{}))}],
  [350,c=>{c.kneel(600);c.armL(24,560)}],
  [1150,c=>{c.wAtt=false;c.armR(-34,380,'ease-out');c.tw('W','translateY(26px) rotate(-34deg)',380,'ease-out')}],
  [1550,c=>{c.armR(12,460,'ease-in');c.tw('W','translate(-24px,93px) rotate(-104deg)',460,'cubic-bezier(.4,0,.8,.8)');c.at(430,()=>{c.snd('click');c.fx('dust',44,160,5,{col:'#e8d8d0'})})}],
  [2050,c=>{c.mood('idle');c.tw('Bw','scaleY(.9)',800,'ease-in-out');c.tw('H','translateY(10px) rotate(8deg)',800);c.snd('bell',392);c.flash('#ffd1dc',600,.28)}],
  [3000,c=>{c.tint('#12040a',.5,700);c.title('THE BLADE IS LAID DOWN',nm(c)||'Shogun yields')}]]},
 lose:{dur:3000,s:[
  [0,c=>{c.mood('idle');c.cam(1.05,3,2800,'ease-out');SWIRL(c,2800,24,['#ffb7c9','#ff8fab','#ffd1dc','#ff6b8e'])}],
  [450,c=>{c.armR(-24,240,'ease-out');c.tw('W','translateY(0px) rotate(-24deg)',240)}],
  [750,c=>{c.armR(-70,130,'ease-in');c.tw('W','translateY(0px) rotate(-70deg)',130,'ease-in');c.snd('swoosh');const s=c.html('kSlash','');c.an(s,[{opacity:0,transform:'rotate(-26deg) scaleX(0)'},{opacity:1,transform:'rotate(-26deg) scaleX(1)',offset:.3},{opacity:0,transform:'rotate(-26deg) scaleX(1)'}],420,{e:'ease-out'})}],
  [1100,c=>{c.armR(-6,420);c.tw('W','translate(-8px,57px) rotate(-122deg)',460,'ease-in-out')}],
  [1560,c=>{c.tw('W','translate(-58px,74px) rotate(-122deg)',380,'ease-in');c.at(300,()=>{c.snd('click');c.flash('#fff',300,.5);c.shake(5,260);const[x,y]=c.pos(100,114);c.fxs('ring',x,y,1,{col:'#fff',gr:5,life:.6,s:10});const sy=c.P.Pl.querySelector('.pSy');sy.setAttribute('opacity','1');c.an(c.P.W,[{opacity:1},{opacity:0}],120)})}],
  [2000,c=>{c.mood('idle');c.title('ALREADY CUT','You were too slow')}]]}};
/* =============== FROSTLANDS =============== */
E.ice={ac:'#8fe0ff',bg:B.ice(),
 setup(c,win){c.snowW=1;if(!win)c.prop(c.P.L,HORN)},
 win:{dur:3800,s:[
  [0,c=>{c.mood('hurt');c.say(pick(LN.ice.f),1500);c.cam(1.07,4,3600,'ease-out');c.stream(3600,24,()=>mk('snow',rnd(0,c.W),-8,{}))}],
  [250,c=>{c.snd('crack');c.cracks(['M60 14L55 30L64 42','M40 78L50 92L44 106L52 120','M82 84L76 100L84 112','M30 60L42 66'],'#e8fbff',420,1.6);c.an(c.inner,[{filter:'none'},{filter:'grayscale(.5) sepia(.7) hue-rotate(165deg) saturate(2.6) brightness(1.25) drop-shadow(0 0 8px #8fe0ff)'}],900)}],
  [800,c=>{c.kneel(580);c.armL(24,560);c.armR(8,560)}],
  [1500,c=>{c.wAtt=false;c.tw('W','translateY(47px) rotate(4deg)',420,'cubic-bezier(.5,0,.9,.7)');c.at(400,()=>{c.snd('thud');c.fx('dust',92,160,12,{col:'#eaf8ff',al:.8})})}],
  [2050,c=>{const w=c.P.W.cloneNode(true);c.P.W.style.display='none';c.ps.appendChild(w);c.snd('shatter');c.shatter({rows:5,cols:3,ms:1100,vx:120,up:1.4});c.fx('shard',60,90,30);c.flash('#dff6ff',420,.7);c.shake(8,360)}],
  [2150,c=>{c.deco('<path d="M70 163Q92 148 116 163Z" fill="#f4fbff" opacity=".95"/>',true,500)}],
  [3000,c=>c.title('VALHALLA AWAITS',nm(c))]]},
 lose:{dur:3000,s:[
  [0,c=>{c.mood('smug');c.cam(1.08,5,2800,'ease-out');c.stream(2900,18,()=>mk('snow',rnd(0,c.W),-8,{}));const f=c.html('kFrost','');c.an(f,[{opacity:0},{opacity:1}],2200)}],
  [250,c=>{c.armL(-156,520,'cubic-bezier(.3,1.2,.5,1)');c.at(380,()=>{const h=c.P.L.querySelector('.pHn');c.an(h,[{opacity:0},{opacity:1}],160)})}],
  [900,c=>{c.snd('horn');c.shake(5,1100);c.vib([40,30,60,30,90]);const[x,y]=c.pos(66,60);[0,260,520].forEach(t=>c.at(t,()=>c.fxs('ring',x,y,1,{col:'#dff6ff',gr:14,life:1,s:12})));c.stream(1500,34,()=>({k:'l',x:rnd(-20,0),y:rnd(c.H*.1,c.H*.8),vx:rnd(500,820),vy:rnd(-30,30),s:1.6,life:rnd(.5,.9),col:'#eaf8ff',al:.8}));c.stream(1400,18,()=>mk('steam',x-8,y+6,{vx:rnd(-10,30)}));c.say(pick(LN.ice.w),1500)}],
  [1800,c=>c.title('THE HORN SOUNDS','You are frozen out')]]}};
/* =============== BUGANDA =============== */
E.buganda={ac:'#f2b705',bg:B.buganda(),
 setup(c,win){c.P.W.style.display='none';c.dr=c.deco(DRUM,false,0);c.dr.style.transformOrigin='60px 163px'},
 win:{dur:3800,s:[
  [0,c=>{c.mood('hurt');c.say(pick(LN.buganda.f),1500);c.cam(1.05,3,3600,'ease-out');beat(c,'L',150,1)}],
  [380,c=>beat(c,'R',140,.9)],[800,c=>beat(c,'L',130,.7)],[1350,c=>beat(c,'R',120,.5)],[2000,c=>{beat(c,'L',105,.3);c.tw('Up','translateY(8px)',700)}],
  [2500,c=>{c.armL(-4,500);c.armR(4,500);c.tw('Bw','scaleY(.84)',900,'ease-in-out');c.tw('H','translateY(14px) rotate(6deg)',900);c.mood('idle');c.tint('#1a0a04',.4,1200);c.stream(1300,10,()=>mk('fire',rnd(0,c.W),c.H*.84,{vy:-rnd(24,50),col:'#ffd45a',al:.5}))}],
  [3200,c=>c.title('THE DRUM FALLS SILENT',nm(c))]]},
 lose:{dur:3200,s:[
  [0,c=>{c.mood('smug');c.cam(1.05,4,3000,'ease-out');c.stream(3000,14,()=>mk('fire',rnd(0,c.W),c.H*.86,{vy:-rnd(40,90),col:'#ffd45a',al:.7}))}],
  [200,c=>beat(c,'L',140,.6)],[600,c=>beat(c,'R',140,.7)],[1000,c=>beat(c,'L',145,.8)],[1300,c=>beat(c,'R',150,.85)],[1550,c=>beat(c,'L',155,.9)],[1760,c=>beat(c,'R',160,.95)],[1930,c=>beat(c,'L',165,1)],[2060,c=>beat(c,'R',170,1)],
  [2300,c=>{beat(c,'L',90,1);c.snd('boom');c.flash('#ffd45a',500,.6);c.shake(10,420);c.say(pick(LN.buganda.w),1400)}],
  [2500,c=>c.title('THE DRUMS HAVE SPOKEN','You are defeated')]]}};
/* =============== GOLDEN SANDS =============== */
E.gold={ac:'#ffd45a',bg:B.gold(),
 win:{dur:3900,s:[
  [0,c=>{c.mood('hurt');c.say(pick(LN.gold.f),1500);c.cam(1.06,4,3700,'ease-out');c.stream(3800,22,()=>mk('sand',-10,rnd(c.H*.3,c.H*.85),{vx:rnd(140,300),vy:rnd(-20,20),s:rnd(1.4,3)}))}],
  [350,c=>{c.kneel(560);c.armL(30,500);c.armR(-6,500)}],
  [1150,c=>{c.armL(46,500);c.armR(-34,500);GLINT(c,600,24);c.snd('chime',880)}],
  [1500,c=>{c.snd('wind',2);c.dissolve({ms:1500,dir:'down',emit:(f,x,y)=>c.fxs('sand',x,y,6,{vx:rnd(90,280),vy:rnd(-70,20),s:rnd(2.4,5)})});c.deco('<path d="M10 163Q44 134 80 163Z" fill="#9a6422"/><path d="M28 163Q62 122 102 163Z" fill="#b87a2c"/><path d="M40 156Q62 132 84 156" stroke="#e8c27a" stroke-width="2" fill="none"/>',true,1500)}],
  [3000,c=>{c.deco('<path d="M58 160l3-5 3 5-3 5z" fill="#fff6c8"/>',false,0);GLINT(c,700,10);c.title('BURIED BY THE SANDS',nm(c))}]]},
 lose:{dur:3200,s:[
  [0,c=>{c.mood('smug');c.html('kMir','<svg width="0" height="0"><filter id="kxM"><feTurbulence type="fractalNoise" baseFrequency="0.01 0.05" numOctaves="1" seed="3"><animate attributeName="baseFrequency" dur="1.6s" values="0.01 0.05;0.016 0.08;0.01 0.05" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" scale="9"/></filter></svg>',true);c.P.cam.style.filter='url(#kxM)';c.cam(1.1,5,2800,'ease-out');GLINT(c,3000,18);c.stream(3000,14,()=>mk('sand',-10,rnd(c.H*.3,c.H*.85),{vx:rnd(60,130),vy:rnd(-10,10),s:rnd(1.2,2.4),al:.5}))}],
  [500,c=>{c.armR(-12,500);c.armL(14,500)}],
  [900,c=>{c.zoom(c.W/2,c.y0+46*c.u,1.8,1500,'ease-in-out');c.mood('smug')}],
  [1500,c=>{c.say(pick(LN.gold.w),1400);c.snd('chime',1040)}],
  [2300,c=>c.title('IT WAS ALWAYS A MIRAGE','You were never close')]]}};
/* =============== ASTRAL =============== */
E.astral={ac:'#c9a8ff',bg:B.astral(),
 setup(c,win){c.P.A.style.transformOrigin='60px 100px'},
 win:{dur:4000,s:[
  [0,c=>{c.mood('hurt');c.say(pick(LN.astral.f),1500);c.cam(1.05,3,3800,'ease-out');c.stream(3600,10,()=>mk('star',rnd(0,c.W),rnd(0,c.H),{vx:0,vy:0,life:rnd(.8,1.4),s:rnd(2,4)}))}],
  [350,c=>{c.kneel(560);c.armL(24,500);c.armR(8,500)}],
  [1000,c=>{c.an(c.inner,[{filter:'none'},{filter:'brightness(1.5) drop-shadow(0 0 14px #c9a8ff) drop-shadow(0 0 30px #7a5aff)'}],800);c.snd('rise',1.4)}],
  [1500,c=>{c.snd('pad');c.tw('A','translateY(-30px) scale(.04)',900,'cubic-bezier(.6,0,.9,.5)');c.an(c.inner,[{filter:'brightness(1.5) drop-shadow(0 0 14px #c9a8ff)'},{filter:'brightness(10) saturate(0) drop-shadow(0 0 24px #fff) drop-shadow(0 0 50px #c9a8ff)'}],900,{e:'ease-in'})}],
  [2400,c=>{const p=c.html('kPt','');const[px,py]=c.pos(60,70);p.style.left=(px-26)+'px';p.style.top=(py-26)+'px';c.an(p,[{opacity:0,transform:'scale(.2)'},{opacity:1,transform:'scale(1)'}],400);c.kp=p}],
  [2500,c=>{[0,330,660].forEach((t,i)=>c.at(t,()=>{const[x,y]=c.pos(60,70);c.an(c.kp,[{transform:'scale(1)'},{transform:'scale('+(1.5+i*.5)+')'},{transform:'scale(1)'}],320);c.fxs('star',x,y,1,{s:16+i*10,life:.5,col:'#fff',vx:0,vy:0,fo:.9,fi:.1});c.snd('chime',700+i*220)}))}],
  [3300,c=>{c.inner.style.display='none';if(c.kp)c.kp.remove();const[x,y]=c.pos(60,70);c.snd('boom');c.flash('#fff',900,1);c.shake(14,600);[0,150,320].forEach((t,i)=>c.at(t,()=>c.fxs('ring',x,y,1,{col:['#fff','#c9a8ff','#7ad0ff'][i],gr:40,life:1.4,s:14})));c.fxs('star',x,y,60,{s:rnd(3,8),vx:()=>0,life:1.4,dr:.8});for(let i=0;i<60;i++){const a=rnd(0,TAU),v=rnd(80,320);c.fxs('star',x,y,1,{vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:rnd(2,6),life:rnd(.8,1.6),col:pick(['#fff','#e0d0ff','#a8d8ff','#ffd8f0'])})}}],
  [3400,c=>c.title('THE STARS ALIGN',nm(c))]]},
 lose:{dur:3300,s:[
  [0,c=>{c.mood('smug');c.html('kSun','',true);c.html('kMoon','',true);const sun=c.el.querySelector('.kSun'),mn=c.el.querySelector('.kMoon');const sz=c.fw*1.5,[cx,cy]=c.pos(60,40);for(const e of[sun,mn]){e.style.width=e.style.height=sz+'px';e.style.left=(cx-sz/2)+'px';e.style.top=(cy-sz/2)+'px'}mn.style.width=mn.style.height=sz*.62+'px';mn.style.left=(cx-sz*.31)+'px';mn.style.top=(cy-sz*.31)+'px';c.sun=sun;c.mn=mn;c.an(sun,[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'scale(1)'}],500);c.an(mn,[{transform:'translateX('+(-sz*1.15)+'px)'},{transform:'translateX(0)'}],1700,{e:'cubic-bezier(.4,0,.6,1)',d:350});c.snd('rise',1.7);c.an(c.inner,[{filter:'none'},{filter:'brightness(1.35) drop-shadow(0 0 14px #c9a8ff) drop-shadow(0 0 30px #7a5aff)'}],1900,{d:300});c.tint('#02020c',.72,1700);c.stream(2600,16,()=>mk('star',rnd(0,c.W),rnd(0,c.H*.7),{vx:0,vy:0,life:rnd(.8,1.5),s:rnd(2,4)}))}],
  [1500,c=>{c.armR(-120,500);c.armL(120,500)}],
  [2000,c=>{c.sun.classList.add('tot');c.flash('#e8dcff',700,.55);c.snd('pad');c.say(pick(LN.astral.w),1300);c.cam(1.12,5,1200)}],
  [2300,c=>c.title('TOTAL ECLIPSE','Your light is gone')]]}};
/* =============== ATLANTIS =============== */
E.atlantis={ac:'#53d0ff',bg:B.atlantis(),
 setup(c,win){c.html('kFgr','<svg viewBox="0 0 400 700" preserveAspectRatio="xMidYMax slice"><path d="M0 560Q90 530 190 556T400 540V700H0Z" fill="#031c2a"/><path d="M0 590Q120 570 230 592T400 580V700H0Z" fill="#021420"/><g stroke="#0a5a50" stroke-width="5" fill="none" stroke-linecap="round"><path d="M30 600Q20 570 34 540"/><path d="M52 604Q60 580 48 556"/><path d="M360 600Q372 572 356 546"/></g></svg>',false)},
 win:{dur:4000,s:[
  [0,c=>{c.mood('hurt');c.say(pick(LN.atlantis.f),1500);c.cam(1.05,3,3800,'ease-out');c.stream(3800,12,()=>mk('bubble',c.W*rnd(.15,.85),c.H*rnd(.7,.9),{}))}],
  [350,c=>{c.kneel(560);c.armL(24,500);c.armR(8,500);c.snd('bubble')}],
  [1050,c=>{c.html('kWv','<svg width="0" height="0"><filter id="kxW"><feTurbulence type="fractalNoise" baseFrequency="0.01 0.03" numOctaves="1" seed="5"><animate attributeName="baseFrequency" dur="2s" values="0.01 0.03;0.02 0.05;0.01 0.03" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" scale="8"/></filter></svg>',true);c.inner.style.filter='url(#kxW)';c.wAtt=false;c.snd('splash');c.tw('A','translateY(26px) rotate(-4deg)',700,'ease-in-out');c.tw('W','translateY(26px) rotate(-8deg)',700)}],
  [1500,c=>{c.tw('A','translateY(150px) rotate(10deg)',1700,'cubic-bezier(.4,0,.8,.7)');c.an(c.inner,[{opacity:1},{opacity:.0}],1700,{e:'ease-in'});c.stream(1700,28,()=>mk('bubble',c.x0+rnd(.2,.8)*c.fw,c.y0+rnd(.5,1)*c.fh,{}));c.snd('bubble');c.tw('W','translate(-14px,52px) rotate(-22deg)',2000,'cubic-bezier(.3,.6,.5,1)')}],
  [3000,c=>c.title('THE KRAKEN SINKS','into the deep')]]},
 lose:{dur:3300,s:[
  [0,c=>{c.mood('smug');const wv=(col,o,y)=>'<svg viewBox="0 0 400 700" preserveAspectRatio="xMidYMax slice"><path d="M0 '+y+'Q50 '+(y-40)+' 100 '+y+'T200 '+y+'T300 '+y+'T400 '+y+'V700H0Z" fill="'+col+'" opacity="'+o+'"/></svg>';const b=c.html('kWaveB',wv('#2fa8c8',.85,300),true),f=c.html('kWaveF',wv('#53d0ff',.55,330));c.an(b,[{transform:'translateY(100%)'},{transform:'translateY(14%)'}],1500,{e:'cubic-bezier(.3,.6,.4,1)'});c.an(f,[{transform:'translateY(100%)'},{transform:'translateY(2%)'}],1700,{e:'cubic-bezier(.3,.6,.4,1)',d:150});c.snd('wind',1.6);c.tw('A','translateY(-48px)',1500,'cubic-bezier(.3,.6,.4,1)')}],
  [500,c=>{c.raiseR(-150,560,'cubic-bezier(.3,1.3,.5,1)');c.armL(30,500)}],
  [1400,c=>{c.snd('splash');c.flash('#d8fbff',700,.7);c.shake(8,500);c.cam(1.1,6,1400,'ease-out');c.fx('bubble',60,60,16,{vy:()=>-rnd(80,200)});c.say(pick(LN.atlantis.w),1400)}],
  [1800,c=>{c.stream(1000,40,()=>mk('bubble',rnd(0,c.W),c.H*rnd(.5,.95),{s:rnd(3,9)}))}],
  [2100,c=>c.title('SWEPT AWAY','The deep wins')]]}};
/* =============== JUNGLE =============== */
E.jungle={ac:'#8be04a',bg:B.jungle(),
 setup(c,win){c.P.A.style.transformOrigin='60px 120px'},
 win:{dur:3900,s:[
  [0,c=>{c.mood('rage');c.snd('roar',.9);c.shake(7,700);const[x,y]=c.pos(60,58);[0,200,420].forEach((t,i)=>c.at(t,()=>c.fxs('ring',x,y,1,{col:'#c7f06a',gr:12-i*3,life:.8,s:12})));c.fx('leaf',60,40,14);c.armL(100,260);c.armR(-100,260)}],
  [700,c=>{c.mood('hurt');c.say(pick(LN.jungle.f),1500);c.cam(1.06,4,3000,'ease-out');c.armL(10,400);c.armR(-10,400);c.stream(3000,8,()=>mk('leaf',rnd(0,c.W),-10,{vx:rnd(-30,30),vy:rnd(40,80),ay:0,life:rnd(2,3.5)}))}],
  [1200,c=>{c.kneel(560);c.armL(26,500);c.armR(8,500)}],
  [1950,c=>{c.mood('hurt');c.tw('A','translateY(36px) rotate(84deg)',1100,'cubic-bezier(.4,0,.7,1)');c.at(1000,()=>{c.snd('thud');c.fx('dust',70,160,10,{col:'#8a7a50'});c.fx('leaf',60,150,10);c.shake(5,260)})}],
  [3050,c=>{c.mood('dead');c.tint('#020a04',.4,700);c.stream(1000,9,()=>mk('fire',c.W*rnd(.2,.8),c.y0+c.fh*rnd(.6,.9),{vx:rnd(-8,8),vy:-rnd(20,50),col:'#d8ff7a',al:.7,s:rnd(1.5,3)}))}],
  [3200,c=>c.title('THE JAGUAR KING FALLS',nm(c))]]},
 lose:{dur:3000,s:[
  [0,c=>{c.mood('rage');c.tw('A','scale(1.1)',500,'ease-out');c.armL(110,300);c.armR(-110,300);c.cam(1.1,6,2800,'ease-out')}],
  [350,c=>{c.snd('roar',1.1);c.shake(14,1100);c.flash('#c7f06a',500,.35);const[x,y]=c.pos(60,58);[0,200,420,640].forEach(t=>c.at(t,()=>c.fxs('ring',x,y,1,{col:'#c7f06a',gr:16,life:1,s:14})));for(let i=0;i<70;i++){const a=rnd(0,TAU),v=rnd(120,420);c.fxs('leaf',x,y,1,{vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7-60})}}],
  [1500,c=>{c.say(pick(LN.jungle.w),1300)}],
  [1900,c=>c.title('YOU ARE PREY','The jungle roars')]]}};
/* =============== ELEMENTA =============== */
E.elementa={ac:'#c04bd8',bg:B.elementa(),
 win:{dur:4100,s:[
  [0,c=>{c.mood('hurt');c.say(pick(LN.elementa.f),1500);c.cam(1.05,3,3900,'ease-out');c.stream(3800,12,()=>mk('bubble',c.W*rnd(.1,.9),c.H*rnd(.75,.95),{col:'#e6a8ff'}))}],
  [350,c=>{c.kneel(560);c.armL(24,500);c.armR(8,500)}],
  [1000,c=>{c.snd('crack');c.cracks(['M96 86L101 100L96 108L102 118'],'#fff',320,1.6);c.fx('spark',99,104,10,{col:'#f78fff'});c.snd('fizz')}],
  [1400,c=>{c.ps.querySelectorAll('.kCr').forEach(n=>n.remove());c.wAtt=false;c.tw('W','translateY(26px)',1,'linear');c.tw('W','translate(-10px,70px) rotate(34deg)',420,'cubic-bezier(.5,0,.9,.7)');c.at(400,()=>{c.snd('shatter');c.fx('shard',92,160,18,{col:'#f1d0ff'});c.fx('spark',92,160,22,{col:'#f78fff'});c.shake(5,300);c.P.W.style.display='none';c.deco('<ellipse cx="82" cy="160" rx="22" ry="4.5" fill="#c04bd8" opacity=".8"/>',true,300)})}],
  [1900,c=>{c.snd('fizz');c.dissolve({ms:1500,dir:'down',emit:(f,x,y)=>c.fxs('glyph',x,y,4,{s:rnd(15,26),col:pick(['#f0b8ff','#ffffff','#d77aff'])})})}],
  [3300,c=>c.title('THE REACTION IS COMPLETE',nm(c))]]},
 lose:{dur:3300,s:[
  [0,c=>{c.mood('smug');c.cam(1.07,4,3000,'ease-out');[[16,128,.9],[104,128,.9],[60,152,.75]].forEach(([x,y,s],i)=>{const f=c.deco(FLASK(x,y,s,'#c04bd8'),true,400);c.an(f,[{transform:'translateY(0)'},{transform:'translateY(-3px)'}],500,{n:8,dir:'alternate',d:i*60})});c.stream(2000,34,()=>{const x=[16,104,60][Math.random()*3|0],[px,py]=c.pos(x,x==60?124:100);return mk('bubble',px+rnd(-8,8),py,{col:'#e6a8ff',s:rnd(2,6)})})}],
  [500,c=>{c.armR(-30,400);c.snd('fizz');c.stream(1800,16,()=>{const[px,py]=c.pos(60,70);const a=rnd(0,TAU),r=rnd(c.fw*.5,c.fw*.9);return mk('glyph',c.W/2+Math.cos(a)*r,py+Math.sin(a)*r*.6,{vx:-Math.sin(a)*50,vy:Math.cos(a)*30-20,life:1.6})})}],
  [1400,c=>{c.snd('boom');c.flash('#f78fff',650,.75);c.shake(10,420);const[x,y]=c.pos(60,110);c.fxs('ring',x,y,2,{col:'#f78fff',gr:26,life:1.1,s:14});for(let i=0;i<50;i++){const a=rnd(-Math.PI,0),v=rnd(120,340);c.fxs('spark',x,y,1,{vx:Math.cos(a)*v,vy:Math.sin(a)*v,col:pick(['#f78fff','#ffffff','#d77aff'])})}c.say(pick(LN.elementa.w),1300)}],
  [1900,c=>c.title('YOU WERE THE EXPERIMENT','Reaction: failed')]]}};
})();
