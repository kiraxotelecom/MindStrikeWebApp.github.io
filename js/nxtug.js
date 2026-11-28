/* MindStrike 2 Nexus — TUG OF WAR redesign (2.0.7). Visual layer only; the game logic stays in js/08.js.
   Wraps the rope canvas in an arena: the world's battlefield behind, a mud pit on the centre line, and real fighters
   holding the rope ends (warrior Aris in the equipped armour on the left; the world's boss vs the computer, or a second
   Aris in 2-player). They lean back, heave when they win a pull, stagger when they lose one; at the end the loser is
   dragged into the mud and the winner celebrates. Also adds two player cards (name, wins, whose turn). */
(function(){
const doc=document,$=s=>doc.querySelector(s);
const cv=$('#tgCv');if(!cv||!window.NXSP)return;
window.NXTUG_ON=1;
const wrap=doc.createElement('nx-tugst');cv.before(wrap);
wrap.innerHTML=`<nx-tbg></nx-tbg><nx-tmud></nx-tmud><nx-tp class="a"></nx-tp><nx-tp class="b"></nx-tp><nx-tfr></nx-tfr>`;wrap.insertBefore(cv,wrap.querySelector('nx-tfr'));
const cards=doc.createElement('nx-tcards');cards.innerHTML=`<nx-tc class="a"><b></b><small></small></nx-tc><nx-tvs>VS</nx-tvs><nx-tc class="b"><b></b><small></small></nx-tc>`;wrap.before(cards);
const PA=wrap.querySelector('nx-tp.a'),PB=wrap.querySelector('nx-tp.b');
let SA=null,SB=null,keyA='',keyB='',lastMid=null,cdA=0,cdB=0,ended=0,setFor='';let lastPos=null;
/* kid-friendly feedback: every pull gets a big label and an arrow showing which way the flag moved */
function pullLabel(d){const a=Math.abs(d);if(a<.015)return;const left=d<0,el=doc.createElement('nx-tpull');
 el.className=left?'l':'r';el.innerHTML=`<b>${a>.24?'💪 MIGHTY PULL!':a>.12?'STRONG PULL!':'little tug'}</b><i>${left?'◀◀':'▶▶'}</i>`;wrap.appendChild(el);setTimeout(()=>el.remove(),1300)}
/* first game: three-step picture rules */
function help(){let seen=0;try{seen=localStorage.getItem('nx_tug_help')==='1'}catch(e){}if(seen||wrap.querySelector('nx-thelp'))return;
 const h=doc.createElement('nx-thelp');h.innerHTML=`<nx-th1><b>HOW TO WIN</b></nx-th1><nx-ths><nx-st><em>1</em><span>🔢</span><small>Guess the secret number</small></nx-st><nx-st><em>2</em><span>🎯</span><small>Closer guess = stronger pull</small></nx-st><nx-st><em>3</em><span>🚩</span><small>Pull the flag to YOUR side</small></nx-st></nx-ths><button type="button">GOT IT!</button>`;
 h.querySelector('button').onclick=()=>{try{localStorage.setItem('nx_tug_help','1')}catch(e){}h.remove()};wrap.appendChild(h)}
const S=()=>{try{return window.__tugS&&window.__tugS()}catch(e){return null}};
function cast(){const st=S();if(!st)return;const arm=(()=>{try{return NXARM.eq().id}catch(e){return 'tunic'}})(),w=(()=>{try{return NXDUEL.world()}catch(e){return 'roman'}})();
 const kA='aris_'+arm,kB=st.ai?w:('aris_'+((['tunic','ember'].includes(arm)||/^fairy/.test(arm))?'lorica':'tunic'));const tag=kA+'|'+kB;if(tag===setFor)return;setFor=tag;
 keyA=NXSP.has(kA)?kA:'aris_tunic';keyB=NXSP.has(kB)?kB:'aris_lorica';SA=NXSP.mount(PA,keyA);SB=NXSP.mount(PB,keyB);PB.classList.toggle('boss',st.ai);
 try{const sc=NXDUEL.scene(w);wrap.querySelector('nx-tbg').style.backgroundImage=`url(${sc.bg})`;wrap.querySelector('nx-tfr').style.backgroundImage=sc.fr?`url(${sc.fr})`:'none';wrap.dataset.w=w}catch(e){}}
function reset(){ended=0;lastPos=null;[PA,PB].forEach(p=>{p.getAnimations().forEach(a=>a.cancel());p.classList.remove('lose','win')});if(SA)SA.play('idle');if(SB)SB.play('idle')}
function tick(){requestAnimationFrame(tick);const scr=$('#s-tug');if(!scr||!scr.classList.contains('on')||doc.hidden)return;const st=S();if(!st||!st.P||!st.T)return;cast();
 const{P,W,N,T}=st,y=118,l=P[0],r=P[N-1],mid=P[N>>1].x;
 /* fighters follow the rope ends: hands at the rope, feet on the ground */
 PA.style.left=(l.x/W*100)+'%';PB.style.left=(r.x/W*100)+'%';
 /* cards */
 const ca=cards.querySelector('.a'),cb=cards.querySelector('.b');ca.querySelector('b').textContent=st.nm[0];cb.querySelector('b').textContent=st.nm[1];
 ca.querySelector('small').textContent='🏆 '+st.wins[0];cb.querySelector('small').textContent='🏆 '+st.wins[1];ca.classList.toggle('on',!T.over&&T.turn===0);cb.classList.toggle('on',!T.over&&T.turn===1);
 /* pulls: whoever the flag is moving toward heaves, the other staggers */
 const now=performance.now();if(lastMid!=null&&!ended){const v=mid-lastMid;
  if(v<-1.1&&now>cdA){cdA=now+650;SA&&SA.play('attack',{rate:1.3});SB&&SB.play('hurt',{rate:1.5});PA.animate([{translate:'0 0'},{translate:'-6px 0'},{translate:'0 0'}],{duration:420});PB.animate([{translate:'0 0'},{translate:'-10px 2px'},{translate:'0 0'}],{duration:420})}
  if(v>1.1&&now>cdB){cdB=now+650;SB&&SB.play('attack',{rate:1.3});SA&&SA.play('hurt',{rate:1.5});PB.animate([{translate:'0 0'},{translate:'6px 0'},{translate:'0 0'}],{duration:420});PA.animate([{translate:'0 0'},{translate:'10px 2px'},{translate:'0 0'}],{duration:420})}}
 lastMid=mid;
 if(lastPos!=null&&T.pos!==lastPos&&!T.over)pullLabel(T.pos-lastPos);lastPos=T.pos;help();
 /* end of the match: the loser is dragged into the mud, the winner celebrates */
 const over=!!T.over;if(over&&!ended){ended=1;const leftWon=st.fx<W/2,win=leftWon?PA:PB,lose=leftWon?PB:PA,SW=leftWon?SA:SB,SL=leftWon?SB:SA;
  setTimeout(()=>{SL&&SL.play('die',{hold:true,rate:.8});lose.classList.add('lose');lose.animate([{translate:'0 0',rotate:'0deg'},{translate:`${leftWon?'-':''}66px 6px`,rotate:`${leftWon?'-':''}14deg`}],{duration:700,easing:'cubic-bezier(.4,0,.6,1)',fill:'forwards'});
   const sp=doc.createElement('nx-tsplash');wrap.appendChild(sp);setTimeout(()=>sp.remove(),1200);
   SW&&SW.play('jump',{loop:true});win.classList.add('win')},250)}
 if(!over&&ended)reset()}
requestAnimationFrame(tick);
})();
