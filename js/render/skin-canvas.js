// Menggambar cacing (rangkaian tile skin) ke <canvas class="worm">.
// Lazy: hanya canvas yang terlihat (IntersectionObserver) yang digambar.
// Glow pinggiran cacing: halo berwarna di belakang tiap segmen, warnanya dari data s.g.
// Animasi gerak cacing (gelombang): kode ada tapi dimatikan dulu -> ubah WORM_ANIM jadi true nanti.

const WORM_ANIM=false;

let KEY=0,IM=null,raf=0,CF=null;   // KEY = versi gambar, IM = atlas utama, CF = konfigurasi saat ini

const io=new IntersectionObserver(es=>{
  es.forEach(en=>{if(en.isIntersecting&&IM)drawOne(en.target)});
},{rootMargin:'300px'});

// warna glow (angka RGB 24-bit) -> "r,g,b"
const rgbOf=v=>((v>>16)&255)+','+((v>>8)&255)+','+(v&255);

// Gambar satu cacing. t = null -> diam; t = ms -> pose gelombang pada waktu t
function paint(cv,t){
  const{sz,step,n,eyes,glow,dpr,pad}=CF;
  const g=LST().find(x=>x.id===cv.dataset.g),s0=g&&g.items.find(x=>x.id==cv.dataset.i),s=fit(s0,true);   // fit = maks. 9 tile (cepat; versi akhir dihitung bertahap)
  if(!s)return;
  if(s0.b.length>MAXT&&!s.final)refineLater(cv,s0);
  const cx=cv.getContext('2d'),nn=segN(s,n),amp=pad*.5;
  cx.clearRect(0,0,cv.width,cv.height);cx.imageSmoothingQuality='medium';

  // posisi tiap segmen (i = 0 di ekor, nn-1 di kepala); pad = ruang untuk halo glow
  const xOf=i=>pad+i*step;
  const yOf=i=>pad+(t==null?0:Math.sin(t*.008-i*.65)*amp);

  // 1) halo glow di belakang (ekor -> kepala), warna per segmen dari s.g
  if(glow&&s.g&&s.g.length){
    const r0=sz*.40,r1=sz*.80;
    for(let j=nn-1;j>=0;j--){
      const i=nn-1-j,x=(xOf(i)+sz/2)*dpr,y=(yOf(i)+sz/2)*dpr,c=rgbOf(s.g[j%s.g.length]);
      const gr=cx.createRadialGradient(x,y,r0*dpr,x,y,r1*dpr);
      gr.addColorStop(0,'rgba('+c+',.40)');gr.addColorStop(.5,'rgba('+c+',.16)');gr.addColorStop(1,'rgba('+c+',0)');
      cx.fillStyle=gr;cx.beginPath();cx.arc(x,y,r1*dpr,0,7);cx.fill();
    }
  }

  // 2) segmen digambar dari ekor ke kepala
  for(let j=nn-1;j>=0;j--){
    const k=s.b[j%s.b.length],i=nn-1-j,[im,sx,sy,sw]=tsrc(k,Array.isArray(k)?TMI:IM);
    cx.drawImage(im,sx,sy,sw,sw,xOf(i)*dpr,yOf(i)*dpr,sz*dpr,sz*dpr);
  }

  // 3) mata + mulut asli game di segmen kepala (sementara atlas kepala belum siap: mata buatan)
  if(eyes&&!drawFace(cx,(xOf(nn-1)+sz/2)*dpr,(yOf(nn-1)+sz/2)*dpr,sz*dpr,0)){
    const x0=xOf(nn-1),y0=yOf(nn-1),r=sz*.16;
    [.28,.72].forEach(f=>{
      const ex=(x0+sz*.74)*dpr,ey=(y0+sz*f)*dpr;
      cx.fillStyle='#fff';cx.beginPath();cx.arc(ex,ey,r*dpr,0,7);cx.fill();
      cx.fillStyle='#111';cx.beginPath();cx.arc(ex+r*.2*dpr,ey,r*.5*dpr,0,7);cx.fill();
    });
  }
}

// Hasil akhir skin yang dipadatkan (susun ulang gambar) agak berat, jadi dihitung satu per satu di latar,
// kartu langsung tampil dengan versi cepat lalu digambar ulang kalau hasil akhirnya sudah siap -> halaman tidak macet.
const RQ=[],RS=new WeakSet();let rT=0;
function refineLater(cv,s0){
  if(RS.has(s0))return;RS.add(s0);RQ.push([cv,s0]);
  if(!rT)rT=setTimeout(refineStep,0);
}
function refineStep(){
  rT=0;
  const t0=performance.now();
  while(RQ.length&&performance.now()-t0<12){
    const[cv,s0]=RQ.shift();
    if(!cv.isConnected){RS.delete(s0);continue}   // kartu sudah tidak tampil (ganti game/filter)
    fit(s0);   // hitung hasil akhir (di-cache)
    // gambar ulang semua kartu skin ini yang masih tampil
    document.querySelectorAll('canvas.worm[data-g="'+cv.dataset.g+'"][data-i="'+cv.dataset.i+'"]').forEach(c=>{if(c._k===KEY&&CF)paint(c,null)});
  }
  if(RQ.length)rT=setTimeout(refineStep,0);
}

function drawOne(cv){
  if(cv._k===KEY||!CF)return;
  cv._k=KEY;
  paint(cv,null);
}

// ---- Animasi hover (DIMATIKAN sementara lewat WORM_ANIM) ----
let wCv=null,wRaf=0;
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');

function wiggleStop(){
  cancelAnimationFrame(wRaf);
  if(wCv&&CF)paint(wCv,null);   // kembali ke pose diam
  wCv=null;
}

function wiggleStart(cv){
  wiggleStop();
  if(!WORM_ANIM||!cv||!CF||!IM||reduceMotion.matches)return;
  wCv=cv;
  const t0=performance.now();
  const loop=now=>{if(!wCv)return;paint(wCv,now-t0);wRaf=requestAnimationFrame(loop)};
  wRaf=requestAnimationFrame(loop);
}

function drawAll(){
  RQ.forEach(q=>RS.delete(q[1]));RQ.length=0;   // antrean hasil akhir lama dibuang
  cancelAnimationFrame(raf);
  cancelAnimationFrame(wRaf);wCv=null;
  raf=requestAnimationFrame(()=>Promise.all([loadAtlas(),game!=='wormate'?loadTM():null,faceLoad()]).then(([im])=>{
    IM=im;KEY++;
    const sz=+$('cSz').value,ov=+$('cOv').value/100,n=+$('cN').value,dpr=Math.min(window.devicePixelRatio||1,2),step=sz*(1-ov);
    const glow=$('cGlow').checked,pad=Math.round(sz*.34);   // ruang di sekeliling cacing untuk halo glow
    CF={sz,step,n,eyes:$('cEye').checked,glow,dpr,pad};
    io.disconnect();
    const cs=[...document.querySelectorAll('canvas.worm')];
    cs.forEach(cv=>{
      const g=LST().find(x=>x.id===cv.dataset.g),s=g&&fit(g.items.find(x=>x.id==cv.dataset.i),true),w=sz+(segN(s,n)-1)*step+pad*2;
      cv.width=Math.round(w*dpr);cv.height=Math.round((sz+pad*2)*dpr);cv.style.width=w+'px';io.observe(cv);
    });
    const vh=innerHeight+300;
    cs.forEach(cv=>{const r=cv.getBoundingClientRect();if(r.bottom>-300&&r.top<vh)drawOne(cv)});
  }));
}
