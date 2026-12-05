// Preview skin: cacing bergerak di dialog detail.
// Sistem geraknya diambil dari kode game (layar pilih skin, fungsi qg di file game):
//   - ukuran: vj = tinggi/4, diameter tile = 2*vj, jarak antar segmen = 0.5*vj (tumpang tindih 75%)
//   - jumlah segmen: clamp(2*floor(lebar/vj) - 5, 1, 100), cacing di tengah, kepala di kanan (skin yang dipadatkan: sebanyak tile-nya)
//   - gelombang: tiap segmen u (0 = kepala)   p = cos(u/12*PI - waktu/200) * (1 - 16^(-u/12))
//       x = kepala - 0.5*vj*u      y = tengah + 0.5*vj*p      sudut = atan2(p_sebelumnya - p, u - u_sebelumnya)
//   - tile diputar mengikuti sudut segmen, digambar dari ekor ke kepala (kepala paling atas)
// Tile yang dipakai sama dengan hasil export (maks. 9 tile, lihat fit() di core/format.js); diulang berurutan bila segmen > tile.

let PVraf=0;
const pvStop=()=>{cancelAnimationFrame(PVraf);PVraf=0};

async function pvStart(cv,s0,opt){
  pvStop();
  try{await Promise.all([loadAtlas(),game!=='wormate'?loadTM():null,faceLoad()])}catch(e){return}
  const im0=(await loadAtlas());
  // opt.raw (dipakai banner About): pakai tile ASLI skin tanpa dipadatkan; opt.n = jumlah segmen (tile diulang berurutan kalau segmen > tile)
  const raw=!!(opt&&opt.raw);
  const s=raw?s0:fit(s0);if(!s)return;
  const dpr=Math.min(2,window.devicePixelRatio||1),W=cv.clientWidth||520,H=cv.clientHeight||180;
  cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
  const cx=cv.getContext('2d');cx.imageSmoothingQuality='medium';
  const vj=H/4,D=2*vj;
  // skin yang dipadatkan (asli > 9 tile) ditampilkan persis sebanyak tile-nya supaya gambarnya utuh sekali, tidak diulang
  const n=raw?Math.max(1,Math.min((opt.n>0?Math.round(opt.n):s.b.length),Math.floor((W-1.3*D)/(.5*vj))+1)):s.fitted?s.b.length:Math.max(1,Math.min(2*Math.floor(W/vj)-5,100));
  const headX=W-.5*(W-.5*vj*(n-1));
  const eyes=CF?CF.eyes:true,glow=CF?CF.glow:true;
  const PI=Math.PI,rgb=v=>((v>>16)&255)+','+((v>>8)&255)+','+(v&255);

  const frame=()=>{
    if(!cv.isConnected){PVraf=0;return}
    const f=Date.now()/200;
    // titik tiap segmen (index 0 = kepala)
    const X=[],Y=[],A=[];
    let pb=Math.cos(-1/12*PI-f)*(1-Math.pow(16,1/12)),ub=-1;
    for(let u=0;u<n;u++){
      const p=Math.cos(u/12*PI-f)*(1-Math.pow(16,-u/12));
      X[u]=(headX-.5*vj*u)*dpr;Y[u]=(H/2+.5*vj*p)*dpr;A[u]=Math.atan2(pb-p,u-ub);
      pb=p;ub=u;
    }
    cx.clearRect(0,0,cv.width,cv.height);
    // halo glow (ekor -> kepala)
    if(glow&&s.g&&s.g.length){
      for(let u=n-1;u>=0;u--){
        const c=rgb(s.g[u%s.g.length]),r0=D*.40*dpr,r1=D*.80*dpr,gr=cx.createRadialGradient(X[u],Y[u],r0,X[u],Y[u],r1);
        gr.addColorStop(0,'rgba('+c+',.40)');gr.addColorStop(.5,'rgba('+c+',.16)');gr.addColorStop(1,'rgba('+c+',0)');
        cx.fillStyle=gr;cx.beginPath();cx.arc(X[u],Y[u],r1,0,7);cx.fill();
      }
    }
    // tile (ekor -> kepala), diputar sesuai sudut segmen
    for(let u=n-1;u>=0;u--){
      const k=s.b[u%s.b.length],[im,sx,sy,sw]=tsrc(k,Array.isArray(k)?TMI:im0);
      cx.save();cx.translate(X[u],Y[u]);cx.rotate(A[u]);
      cx.drawImage(im,sx,sy,sw,sw,-D/2*dpr,-D/2*dpr,D*dpr,D*dpr);
      cx.restore();
    }
    // mata di kepala
    if(eyes&&!drawFace(cx,X[0],Y[0],D*dpr,A[0])){   // mata + mulut asli game (cadangan: mata buatan)
      cx.save();cx.translate(X[0],Y[0]);cx.rotate(A[0]);
      const r=D*.16*dpr;
      [-.22,.22].forEach(oy=>{
        const ex=D*.24*dpr,ey=D*oy*dpr;
        cx.fillStyle='#fff';cx.beginPath();cx.arc(ex,ey,r,0,7);cx.fill();
        cx.fillStyle='#111';cx.beginPath();cx.arc(ex+r*.2,ey,r*.5,0,7);cx.fill();
      });
      cx.restore();
    }
    PVraf=requestAnimationFrame(frame);
  };
  PVraf=requestAnimationFrame(frame);
}

$('dlg').addEventListener('close',pvStop);   // dialog ditutup -> animasi berhenti
