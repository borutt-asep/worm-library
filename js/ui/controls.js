// Semua event listener UI: pencarian, pills, tab mode, nav game, config segmen, dialog.

const R=document.documentElement.style;

// --- Config segmen (ukuran, overlap, jumlah segmen, mata, susunan JSON) ---
function applyCfg(){
  const sz=+$('cSz').value,ov=+$('cOv').value,n=+$('cN').value;
  R.setProperty('--csz',sz+'px');R.setProperty('--ov',ov/100);
  $('vSz').textContent=sz+'px';$('vOv').textContent=ov+'%';$('vN').textContent=n;$('vOff').textContent=$('cOff').value;
  document.body.classList.toggle('noeyes',!$('cEye').checked);
  $('vCrop').textContent=$('cCrop').value+'px';
  if(+$('cCrop').value!==CROP_PX)setCrop($('cCrop').value);
  N=n;drawAll();
}
document.querySelector('.cfg').oninput=applyCfg;
$('cRst').onclick=()=>{
  $('cCrop').value=CROP_DEFAULT;$('cSz').value=36;$('cOv').value=75;$('cN').value=14;$('cEye').checked=true;$('cGlow').checked=true;$('cOff').value=0;
  applyCfg();
};

// --- Navigasi & filter ---
$('games').onclick=e=>{const b=e.target.closest('.gm');if(b)setGame(b.dataset.gm)};
document.querySelector('.modes').onclick=e=>{const b=e.target.closest('.mode');if(b&&b.dataset.m!==mode)setMode(b.dataset.m)};
$('pills').onclick=e=>{const b=e.target.closest('.pill');if(!b)return;if(b.dataset.v){setHv(b.dataset.v);return}cur=b.dataset.g;pills();render();scrollTo({top:0})};
// pencarian ditunda sebentar supaya tidak render ulang di tiap ketukan
let qT=0;
$('q').oninput=e=>{term=e.target.value;clearTimeout(qT);qT=setTimeout(render,140)};

// --- Klik kartu -> dialog detail ---
$('main').onclick=e=>{
  const hc=e.target.closest('.hcard');if(hc){showHead(hc);return}
  const c=e.target.closest('.card');if(c)showSkin(c);
};
$('x').onclick=()=>$('dlg').close();
$('dlg').onclick=e=>{if(e.target===$('dlg'))$('dlg').close()};

// --- Animasi & efek visual (tema premium) ---

// Sorotan cahaya mengikuti kursor (dibatasi 1x per frame)
let pmRaf=0;
$('main').addEventListener('pointermove',e=>{
  if(pmRaf)return;
  const c=e.target.closest('.card'),x=e.clientX,y=e.clientY;if(!c)return;
  pmRaf=requestAnimationFrame(()=>{
    pmRaf=0;const r=c.getBoundingClientRect();
    c.style.setProperty('--mx',(x-r.left)+'px');
    c.style.setProperty('--my',(y-r.top)+'px');
  });
},{passive:true});

// Cacing bergelombang saat kartu di-hover (sementara mati: WORM_ANIM=false di skin-canvas.js)
$('main').addEventListener('pointerover',e=>{
  if(e.pointerType!=='mouse')return;
  const c=e.target.closest('.card');if(!c||c.contains(e.relatedTarget))return;
  const cv=c.querySelector('canvas.worm');if(cv)wiggleStart(cv);
});
$('main').addEventListener('pointerout',e=>{
  const c=e.target.closest('.card');if(!c||c.contains(e.relatedTarget))return;
  wiggleStop();
});

// Tombol kembali ke atas
const topBtn=$('top');
addEventListener('scroll',()=>topBtn.classList.toggle('on',scrollY>700),{passive:true});
topBtn.onclick=()=>scrollTo({top:0,behavior:'smooth'});
