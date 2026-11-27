/* MindStrike 2 Nexus — PLACEHOLDER BOSS SPRITES for the Boss Duel (CraftPix free packs: knights, trolls, wizards, pirate).
   Licence: CraftPix freebie licence — commercial use in games allowed, no attribution required; raw files may not be resold
   or used for AI training (https://craftpix.net/file-licenses/). Sheets are built from the packs' PNG frames: one WebP strip
   per animation in img/bosses/<world>_<anim>.webp, frames trimmed to a shared box, 300 px tall. Swap these files (same names,
   update META) when the final boss art arrives.
   Aris uses the same player: keys aris_<armour> (the CraftPix woman warriors recoloured to Aris: brown skin, purple-black hair,
   blue eyes, armour tinted per armour; built by assets_review/aris.html). Aris also has a jump animation for victories.
   NXSP.mount(el, key) → player; player.play(anim, {loop, hold, then}) with anim in idle|attack|hurt|die|jump. */
(function(){
const META={"roman":{"fw":440,"fh":300,"a":{"idle":10,"attack":10,"hurt":10,"die":10,"jump":10,"run":10}},"samurai":{"fw":352,"fh":300,"a":{"idle":10,"attack":10,"hurt":10,"die":10,"jump":10,"run":10}},"gold":{"fw":336,"fh":300,"a":{"idle":10,"attack":10,"hurt":10,"die":10,"jump":10,"run":10}},"jungle":{"fw":382,"fh":300,"a":{"idle":10,"attack":10,"hurt":10,"die":10,"jump":10,"run":10}},"cyber":{"fw":380,"fh":300,"a":{"idle":10,"attack":10,"hurt":10,"die":10,"jump":10,"run":10}},"buganda":{"fw":376,"fh":300,"a":{"idle":10,"attack":10,"hurt":10,"die":10,"jump":10,"run":10}},"ice":{"fw":474,"fh":300,"a":{"idle":5,"attack":5,"hurt":5,"die":5,"jump":5,"run":5}},"astral":{"fw":487,"fh":300,"a":{"idle":5,"attack":5,"hurt":5,"die":5,"jump":5,"run":5}},"elementa":{"fw":448,"fh":300,"a":{"idle":5,"attack":5,"hurt":5,"die":5,"jump":5,"run":5}},"atlantis":{"fw":393,"fh":300,"a":{"idle":7,"attack":7,"hurt":7,"die":7,"jump":7,"run":7}},"aris_tunic":{"fw":356,"fh":300,"a":{"idle":10,"attack":10,"hurt":10,"die":10,"jump":10}},"aris_lorica":{"fw":328,"fh":300,"a":{"idle":10,"attack":10,"hurt":10,"die":10,"jump":10}},"aris_centurion":{"fw":328,"fh":300,"a":{"idle":10,"attack":10,"hurt":10,"die":10,"jump":10}},"aris_ember":{"fw":356,"fh":300,"a":{"idle":10,"attack":10,"hurt":10,"die":10,"jump":10}},"aris_frost":{"fw":328,"fh":300,"a":{"idle":10,"attack":10,"hurt":10,"die":10,"jump":10}},"aris_phoenix":{"fw":301,"fh":300,"a":{"idle":10,"attack":10,"hurt":10,"die":10,"jump":10}},"aris_regalia":{"fw":301,"fh":300,"a":{"idle":10,"attack":10,"hurt":10,"die":10,"jump":10}},"minion_zombie":{"fw":337,"fh":300,"a":{"run":10,"attack":6,"die":8}},"minion_fairy1":{"fw":436,"fh":300,"a":{"fly":10,"attack":10,"die":10}},"minion_fairy2":{"fw":443,"fh":300,"a":{"fly":10,"attack":10,"die":10}},"minion_fairy3":{"fw":431,"fh":300,"a":{"fly":10,"attack":10,"die":10}}};
/* empty space under the feet in each idle frame (fraction of frame height), measured from the sheets; the sprite is shifted down by it so every fighter stands on the same floor line */
const FOOT={roman:.203,samurai:.133,gold:.203,jungle:.023,cyber:.04,buganda:.023,ice:.093,astral:.18,elementa:.073,atlantis:.11,aris_tunic:.057,aris_lorica:.07,aris_centurion:.07,aris_ember:.057,aris_frost:.07,aris_phoenix:.077,aris_regalia:.077};
const FPS={idle:9,attack:14,hurt:12,die:11,jump:12,run:15,fly:14};
function mount(el,w){const M=META[w];if(!M||!el)return null;el.innerHTML='';const s=document.createElement('nd-sprite');s.style.aspectRatio=M.fw+'/'+M.fh;s.style.translate=`0 ${((FOOT[w]||0)*100).toFixed(1)}%`;el.appendChild(s);
 Object.keys(M.a).forEach(a=>{const i=new Image();i.src=`img/bosses/${w}_${a}.webp`});
 const base=M.a.idle?'idle':Object.keys(M.a)[0];let cur=base,fr=0,t0=0,opt={loop:true},raf=0;
 const set=()=>{const n=M.a[cur];s.style.backgroundImage=`url(img/bosses/${w}_${cur}.webp)`;s.style.backgroundSize=`${n*100}% 100%`;s.style.backgroundPosition=`${n>1?fr/(n-1)*100:0}% 0`};
 let paused=0,lastT=0;const tick=t=>{raf=requestAnimationFrame(tick);if(!s.isConnected){cancelAnimationFrame(raf);return}if(paused){t0+=t-(lastT||t);lastT=t;return}lastT=t;const n=M.a[cur],f=Math.max(0,Math.floor((t-t0)/1000*(FPS[cur]||10)*(opt.rate||1)));
  if(f>=n){if(opt.loop)fr=f%n;else{fr=n-1;set();if(!opt.done){opt.done=1;if(opt.hold)return;const th=opt.then;cur=base;opt={loop:true};t0=t;if(th)th()}return}}else fr=f;set()};
 const P={pause(b){paused=b?1:0},play(a,o){if(!M.a[a])a=base;cur=a;opt=Object.assign({loop:a===base},o||{});t0=performance.now();fr=0;set()},get cur(){return cur},el:s,meta:M};
 set();raf=requestAnimationFrame(tick);return P}
window.NXSP={has:w=>!!META[w],mount,META};
})();
