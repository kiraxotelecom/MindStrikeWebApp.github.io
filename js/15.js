
/* v159: the bulb. Reads the mission through the __amHook that the v158 mission script calls after every repaint: (state, task text, reward label, habit streak). The ring fills as you progress, the bulb glows until you have opened it once today, and turns green with a tick when the mission is done. Tapping it opens a small note above it for 7 seconds. */
(function(){
const C=119.38;let el=null,pop=null,S=null,tm=0,wasOk=null;
const seenK='ms_amseen',seen=()=>{try{return localStorage.getItem(seenK)===today()}catch(e){return true}},mark=()=>{try{localStorage.setItem(seenK,today())}catch(e){}};
function build(){const w=document.querySelector('.arWrap.arHome');if(!w)return false;if(el&&w.contains(el))return true;
 el=document.createElement('button');el.type='button';el.className='amBulb';el.setAttribute('aria-haspopup','dialog');el.setAttribute('aria-expanded','false');
 el.innerHTML='<svg viewBox="0 0 44 44" aria-hidden="true" focusable="false"><circle class="amBd" cx="22" cy="22" r="21"/><circle class="amTk" cx="22" cy="22" r="19"/><circle class="amRg" cx="22" cy="22" r="19" transform="rotate(-90 22 22)"/><g class="amG"><path class="amGs" d="M22 10c-4.6 0-8 3.3-8 7.6 0 2.7 1.3 4.4 2.7 5.9.9 1 1.3 1.8 1.3 2.9h7.9c0-1.1.4-1.9 1.3-2.9 1.4-1.5 2.7-3.2 2.7-5.9C30 13.3 26.6 10 22 10z"/><rect class="amCp" x="18" y="27.6" width="8" height="2.2" rx="1.1"/><rect class="amCp" x="19.3" y="30.5" width="5.4" height="2" rx="1"/><path class="amFi" d="M19.4 17.4l2.6 3.2 2.6-3.2"/><path class="amCk" d="M18.2 19.2l2.9 2.9 5-5.7"/></g></svg>';
 el.addEventListener('click',e=>{e.stopPropagation();toggle()});w.appendChild(el);return true}
function ensurePop(){if(pop)return pop;pop=document.createElement('div');pop.className='amPop';pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Aris’s mission');
 pop.innerHTML='<div class="amPh"><b></b><span></span></div><p></p><div class="amPb"><u></u></div><div class="amPf"><span></span><em></em></div><i class="amPt"></i>';document.body.appendChild(pop);return pop}
function fill(){if(!S||!pop)return;const a=S.a,q=s=>pop.querySelector(s),f=a.ok?100:(a.t>1?a.p/a.t*100:0);
 q('.amPh b').textContent=a.ok?'Mission done':'Aris’s mission';q('.amPh span').textContent=S.hs>1?'🔥 '+S.hs+'-day habit':'';q('p').textContent=S.text;q('.amPb u').style.width=f.toFixed(0)+'%';
 q('.amPf span').textContent=a.ok?'Done':(a.t>1?a.p+' of '+a.t:'Not yet');q('.amPf em').textContent=a.ok?'Back tomorrow':'Reward '+S.rw;pop.classList.toggle('dn',!!a.ok)}
function place(){if(!el||!pop)return;const r=el.getBoundingClientRect(),pw=pop.offsetWidth,ph=pop.offsetHeight;let l=Math.max(8,Math.min(innerWidth-pw-8,r.left+r.width/2-pw/2)),t=r.top-ph-12,dw=false;if(t<8){t=r.bottom+12;dw=true}
 pop.classList.toggle('dwn',dw);pop.style.left=l+'px';pop.style.top=t+'px';pop.style.setProperty('--tx',(r.left+r.width/2-l)+'px')}
function open(){if(!S){try{window.__am.ui()}catch(e){}}if(!S||!build())return;ensurePop();fill();place();pop.classList.add('on');el.setAttribute('aria-expanded','true');mark();el.classList.remove('nw');clearTimeout(tm);tm=setTimeout(close,7500);try{ARIS.mood('think',2200)}catch(e){}}
function close(){clearTimeout(tm);if(pop)pop.classList.remove('on');if(el)el.setAttribute('aria-expanded','false')}
function toggle(){try{sfx('click')}catch(e){}if(pop&&pop.classList.contains('on'))close();else open()}
function paint(){if(!S||!build())return;const a=S.a,f=a.ok?1:(a.t>1?a.p/a.t:0);
 el.classList.toggle('dn',!!a.ok);el.classList.toggle('nw',!a.ok&&!seen());el.querySelector('.amRg').style.strokeDashoffset=(C*(1-f)).toFixed(1);
 el.setAttribute('aria-label','Aris’s mission: '+S.text+(a.ok?', done':a.t>1?', '+a.p+' of '+a.t+', reward '+S.rw:', reward '+S.rw));
 if(wasOk===0&&a.ok){el.classList.remove('win');void el.offsetWidth;el.classList.add('win');setTimeout(()=>el&&el.classList.remove('win'),1000)}
 wasOk=a.ok?1:0;fill()}
window.__amHook=function(a,text,rw,hs){S={a:a,text:text,rw:rw,hs:hs};paint()};
document.addEventListener('pointerdown',e=>{if(pop&&pop.classList.contains('on')&&!pop.contains(e.target)&&!(el&&el.contains(e.target)))close()},true);
addEventListener('resize',close);
setInterval(()=>{if(pop&&pop.classList.contains('on')&&(!el||!el.getClientRects().length))close()},400);
function go(){build();try{window.__am.ui()}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(go,0));else go();
setTimeout(go,900);
})();
