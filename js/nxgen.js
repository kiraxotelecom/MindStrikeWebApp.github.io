/* MindStrike 2 Nexus — FRONTIER GENERALS (2.0.21).
   Route generals on every world map are played by the saved characters (old troll/wizard bosses, tower trolls,
   chibi monster variants, pirates). The Supreme General stays the world's own boss.
   - Map: each chip in #wmGen (after nxfront.js groups them) gets the character's head as its picture.
   - Fight: while a route-general battle is on, the Boss Duel mounts the general's sprite instead of the world boss
     (wraps NXSP.mount for the boss slots only) and repaints the HUD portrait. nxduel.js is not touched.
   Pick = world pool, rotated by slot (A,B,C) and region, so every region has new faces. Save keys are untouched. */
(function(){
const doc=document;
if(!window.NXSP)return;
const POOL={
 roman:['mon_crus','troll_brown','mon_mino','mon_crus1'],
 cyber:['troll_grey','mon_oracle2','mon_skel3','mon_necro2'],
 samurai:['mon_reaper2','mon_skel2','mon_necro2','mon_crus3'],
 ice:['wiz_ice','tw_troll2','mon_skel','mon_reaper'],
 buganda:['troll_brown','mon_mino3','troll_green','mon_alch3'],
 gold:['mon_alch2','mon_mino','mon_alch3','mon_skel2'],
 astral:['wiz_astral','mon_necro3','mon_oracle1','mon_reaper3'],
 atlantis:['tw_p2','tw_p3','mon_skel3','mon_zombie2'],
 elementa:['mon_alch3','wiz_astral','mon_alch2','mon_oracle2'],
 jungle:['troll_green','mon_zombie3','mon_mino3','troll_brown']};
const SLOT={A:0,B:1,C:2};
/* hand picks by short name (fit the title); anyone not listed (future regions) falls back to the pool */
const PICK={ASANTIKOS:'mon_crus',NANOZI:'mon_oracle1',ASANTORIX:'troll_brown',NANOBRIGA:'mon_necro3',
 ASANT:'troll_grey',IMRANOID:'mon_oracle2','ASANT-X':'mon_reaper',
 ASANTOMARU:'mon_crus3',NAMUDDU:'mon_reaper2',ASANTORYU:'mon_skel2',
 ELIJASKJOLD:'tw_troll2',ELIJAMURK:'troll_grey',NANOFLAME:'mon_alch2',
 MUWANGUZI:'troll_brown',NALUMOSO:'mon_mino3',NAMAGANDA:'mon_alch3',SSEBUNYA:'troll_green',NAKATO:'mon_mino',
 ELIJAKHAN:'mon_alch2',IMRAZIZ:'mon_mino',ELIJASALT:'troll_brown',
 ASANTARA:'wiz_astral',IMRANOVA:'mon_necro3',ASANTRION:'mon_oracle1',IMRANEBULA:'mon_reaper3',
 ELIJANEUS:'tw_p2',IMRANKORAL:'tw_p3',ELIJARCHON:'mon_skel3',IMRANSCRIBE:'mon_zombie2',
 ELIJANON:'mon_alch3',IMRANIDE:'wiz_astral',
 SIMBALO:'troll_green',FARUNDI:'mon_mino3',SIMBARU:'mon_necro2',FARUNMO:'mon_mino'};
/* same short name, different world: per-world picks win */
const PICKW={'cyber:NANOZI':'mon_necro2','samurai:NANOZI':'mon_oracle2','ice:NANOZI':'wiz_ice','gold:NAMUDDU':'mon_alch3'};
const g=n=>{try{return Function('return typeof '+n+'!=="undefined"?'+n+':undefined')()}catch(e){return undefined}};
/* general name → sprite key, built from the map data (base map + every region) */
let NAMES=null;
function names(){if(NAMES)return NAMES;const M=window.__wm;if(!M||!M.WMAPS)return null;NAMES={};
 const put=(nm,sh,w,s,i)=>{const P=POOL[w];if(!nm||!P||s==='Z')return;sh=String(sh||'').toUpperCase();let k=PICKW[w+':'+sh]||PICK[sh];if(!k||!NXSP.has(k))k=P[(SLOT[s]+i)%P.length];if(NXSP.has(k)&&!NAMES[nm.toUpperCase()])NAMES[nm.toUpperCase()]=k};
 for(const w in M.WMAPS){const gn=M.WMAPS[w].gen||{};for(const s in gn)put(gn[s].name,gn[s].short,w,s,0);
  (M.WREG&&M.WREG[w]||[]).forEach((r,i)=>{if(r.ga)put(r.ga[0],r.ga[1],w,'A',i+1);if(r.gb)put(r.gb[0],r.gb[1],w,'B',i+1);if(r.gc)put(r.gc[0],r.gc[1],w,'C',i+1)})}
 return NAMES}
const keyOf=nm=>{const N=names();return N&&nm?N[String(nm).trim().toUpperCase()]||null:null};
const world=()=>g('WID')||'roman';
/* head crop of idle frame 0 (same idea as the duel HUD portrait) */
const HEAD={},IMG={};
function head(key,cb){if(HEAD[key])return cb(HEAD[key]);const M=NXSP.META[key];if(!M)return;
 const done=im=>{const t=doc.createElement('canvas');t.width=M.fw;t.height=M.fh;const x=t.getContext('2d');x.drawImage(im,0,0);let d;try{d=x.getImageData(0,0,M.fw,M.fh).data}catch(e){return}
  let top=-1;for(let y=0;y<M.fh&&top<0;y++)for(let X=0;X<M.fw;X++)if(d[(y*M.fw+X)*4+3]>60){top=y;break}
  const band=Math.round(M.fh*.16);let sx=0,n=0;for(let y=Math.max(0,top);y<Math.min(M.fh,top+band);y++)for(let X=0;X<M.fw;X++)if(d[(y*M.fw+X)*4+3]>60){sx+=X;n++}
  let bot=top;for(let y=M.fh-1;y>top&&bot===top;y--)for(let X=0;X<M.fw;X++)if(d[(y*M.fw+X)*4+3]>60){bot=y;break}
  const sz=Math.min(M.fw,Math.max(M.fh*.3,(bot-top)*.68)),cx=n?sx/n:M.fw/2;HEAD[key]={im:t,x:Math.max(0,Math.min(M.fw-sz,cx-sz/2)),y:Math.max(0,top-sz*.04),sz};cb(HEAD[key])};
 const fin=()=>{const h=HEAD[key];if(h)cb(h)};
 if(IMG[key]){IMG[key].push(fin);return}IMG[key]=[];const im=new Image();im.onload=()=>{done(im);IMG[key].forEach(f=>f());IMG[key]=null};im.src=`img/bosses/${key}_idle.webp`}
function paint(cv,key,flip){head(key,h=>{const c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);c.save();if(flip){c.translate(cv.width,0);c.scale(-1,1)}c.drawImage(h.im,h.x,h.y,h.sz,h.sz,0,0,cv.width,cv.height);c.restore()})}
/* ---------- map chips ---------- */
function chips(){const box=doc.getElementById('wmGen');if(!box)return;
 box.querySelectorAll('nx-gens nx-gc').forEach(ch=>{const nm=(ch.querySelector('nx-gn')||{}).textContent||'',sup=ch.classList.contains('sup'),key=sup?world():keyOf(nm);
  if(!key||!NXSP.has(key)||ch.dataset.nxg===key)return;ch.dataset.nxg=key;const gi=ch.querySelector('nx-gi');if(!gi)return;
  gi.classList.add('nxgPic');gi.innerHTML=`<canvas width="96" height="96"></canvas>${sup?'<nx-gb>👑</nx-gb>':''}`;paint(gi.querySelector('canvas'),key,true)})}
{let t=0;const mo=new MutationObserver(()=>{clearTimeout(t);t=setTimeout(()=>{try{chips()}catch(e){}},30)});
 const st=()=>{const b=doc.getElementById('wmGen');if(b){mo.observe(b,{childList:true,subtree:true});chips()}else setTimeout(st,800)};
 if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',st);else st()}
/* ---------- duel ---------- */
/* the general of the battle now on (route generals only; Supreme stays the world boss) */
function cur(){const G=g('G');if(!G||G.done||!G.cf||!G.cf.wm||!G.cf.boss||g('RUSHW'))return null;if(/^SUPREME/i.test((G.M&&G.M.label)||''))return null;return keyOf(G.cf.bn)}
const _mount=NXSP.mount;
NXSP.mount=function(el,key){try{if(el&&key===world()&&(el.id==='ndBB'||(el.matches&&el.matches('nd-iv.b')))){const k=cur();if(k){const P=_mount.call(this,el,k);if(el.id==='ndBB')setTimeout(hud,0,k);return P}}}catch(e){}return _mount.apply(this,arguments)};
function hud(k){const pf=doc.getElementById('ndPfB');if(!pf)return;let cv=pf.querySelector('canvas');if(!cv){cv=doc.createElement('canvas');cv.width=cv.height=96;pf.innerHTML='';pf.appendChild(cv)}
 /* the duel paints its own portrait when the world sheet loads; paint ours after that */
 paint(cv,k,true);setTimeout(()=>{const c2=pf.querySelector('canvas');if(c2)paint(c2,k,true)},400);setTimeout(()=>{const c2=pf.querySelector('canvas');if(c2)paint(c2,k,true)},1200)}
window.NXGEN={keyOf,POOL,cur,chips,paint};
})();
