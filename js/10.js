
/* v158: the chest MOVED from the Armory to Aris. Aris floats a 🎁 and hints 'tap me for a free gift' when it is ready; tapping her claims it (claim() below), and while it is cooling down she says when to come back. The Armory strip and the Armory FREE badge are gone; #fcAlt is a home button shown only when Aris is switched off. Timer, rewards and state are unchanged. */
/* v131: FREE CHEST (lived in the Armory; the home Armory tile shows a FREE / 2× badge and a one-time toast when it is ready). Opens every 2 hours (timer starts when you open it; a ready chest waits, it never stacks). Pays coins every time, plus sometimes an item, a skin (cheap shop cosmetics), a double-coin boost (2h; rarely a 24h double-coin day), a quick refill (next chest in 1h) and, rarely, 1 gem (at most once per 3 days). State: PRO.fc = {n: next ready time, t0: timer start, c: opened count, hi: latest clock seen (guards against setting the clock back), gl: last gem time, dbl: double-coin end time}. cx() in the main script doubles rewards while PRO.fc.dbl is in the future. Tune MN/MX, the weights in open(), SK and IT. */
(function(){
const H=36e5,MN=2*H,MX=2*H,SK=['th:azure','th:emerald','th:tyrian','th:crimson','th:sunset','ps:gladiator','ps:hoplite','ps:spartan','ps:praetorian','ps:pharaoh','ks:robot','ks:skull','ks:dragon','ks:alien'],IT=['x:SCAN','time','pack','head','tome','mag','x:FOCUS','x:SHIELD','s:DIRECTION','s:RANGE'];
const fc=()=>PRO.fc||(PRO.fc={n:0,t0:0,c:0,hi:0,gl:0,dbl:0}),now=()=>Math.max(Date.now(),fc().hi||0),
 fmt=ms=>{const m=Math.max(1,Math.ceil(ms/6e4)),h=Math.floor(m/60);return h?h+'h '+String(m%60).padStart(2,'0')+'m':m+'m'},pk=a=>a[Math.floor(Math.random()*a.length)];
let isOpen=0;
function fcUI(){const b=$('#fcAlt');if(!b)return;const f=fc(),t=now(),rd=t>=f.n,dbl=f.dbl>t,bar=rd?100:Math.max(0,Math.min(100,(t-f.t0)/Math.max(1,f.n-f.t0)*100)),
 h=`<i>${rd?'🎁':'📦'}</i><div><b>${rd?'FREE GIFT READY':'FREE GIFT'}</b><small>${rd?'Tap to open it':'Next one in '+fmt(f.n-t)}</small><span class="fcb"><u style="width:${bar.toFixed(0)}%"></u></span></div>${dbl?`<em>⚡ 2× COINS<br>${fmt(f.dbl-t)}</em>`:''}`;
 if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h}b.classList.toggle('rdy',rd);b.setAttribute('aria-label',rd?'Free gift ready, tap to open':'Free gift, next one in '+fmt(f.n-t))}
function roll(){const f=fc(),t=now(),r=Math.random(),base=Math.round((40+rk()*14)*(.8+Math.random()*.6)),o={c:cx(base)},tag=[];let dur=0,quick=0,gem=0;
 const gemOK=t-(f.gl||0)>3*24*H,fresh=SK.filter(k=>!(PRO.own&&PRO.own[k])),sk=fresh.length?pk(fresh):null;
 if(gemOK&&r<.02){gem=1;tag.push('💎 RARE FIND: +1 gem')}
 else if(r<.03){dur=24*H;tag.push('🌞 DOUBLE-COIN DAY: 2× coins for 24 hours!')}
 else if(r<.09){dur=2*H;tag.push('⚡ DOUBLE COINS for 2 hours')}
 else if(r<.14){quick=1;tag.push('⏱️ QUICK REFILL: your next gift is ready in 1 hour')}
 else if(r<.22&&sk){o.own=[sk]}
 else if(r<.46){o.inv={[pk(IT)]:1}}
 else o.c=cx(Math.round(base*1.5));
 const txt=grant(o);if(gem){gems(1,'Aris’s gift');f.gl=t}
 if(dur)f.dbl=Math.min(Math.max(f.dbl||0,t)+dur,t+24*H);
 f.t0=t;f.n=t+(quick?H:MN+Math.random()*(MX-MN));f.c=(f.c||0)+1;f.hi=Math.max(f.hi||0,Date.now());LS.set('ms_pro',PRO);return{txt,tag,rare:gem||dur>2*H}}
function show(){const f=fc(),t=now();if(t<f.n){return toast(`📦 <b>FREE GIFT</b><br><small>Your next one is ready in ${fmt(f.n-t)}</small>`)}
 isOpen=0;$('#fcBox').textContent='🎁';$('#fcTxt').innerHTML='Tap the gift to open it!';$('#fcGo').textContent='OPEN';$('#fcPop').classList.add('on')}
function act(){if(isOpen){$('#fcPop').classList.remove('on');profUI();return}
 const f=fc();if(now()<f.n)return;isOpen=1;told=0;const x=roll();$('#fcBox').textContent='✨';$('#fcBox').classList.add('pop2');setTimeout(()=>$('#fcBox').classList.remove('pop2'),300);
 $('#fcTxt').innerHTML=`<b>${x.txt}</b>${x.tag.length?'<br>'+x.tag.join('<br>'):''}<br><small>Next free gift in ${fmt(f.n-now())}</small>`;$('#fcGo').textContent='COLLECT';burst(['🪙','✨','🎁'],x.rare?44:28);sfx('powerup');fcUI();profUI()}
$('#fcAlt').onclick=()=>{sfx('click');show()};$('#fcBox').onclick=$('#fcGo').onclick=act;
let told=0;
const _pf=profUI;profUI=function(){const r=_pf.apply(this,arguments);try{fcUI()}catch(e){}return r};
setInterval(()=>{if(document.hidden)return;const f=fc(),d=Date.now();if(d>(f.hi||0)+6e4){f.hi=d;LS.set('ms_pro',PRO)}fcUI()},5000);
FCON=1;fcUI();
window.__fc={fc,roll,fcUI,ready:()=>now()>=fc().n,left:()=>Math.max(0,fc().n-now()),claim:()=>{if(now()<fc().n)return false;show();act();return true}};
})();
