// Fungsi format/hitung kecil yang dipakai render & export.

const nameOf=(g,s)=>s.n||`${g.name} #${s.id}`;

// Batas jumlah tile per skin (diatur di js/config/config.js -> TILE_CONFIG).
// Skin yang tile-nya lebih banyak dari MAXT dipadatkan jadi MAXT tile. Ukuran tile tetap sama, data asli di js/data/ tidak diubah.
//
// Cara kerja (mode 'refit', bawaan): tiap tile skin ternyata "jendela" bulat dari SATU gambar panjang yang bergeser
// T/4 px per tile (tumpang tindih 75%). Jadi gambar panjang itu disusun ulang utuh dari semua tile, dirapatkan
// (dipadatkan searah panjang cacing) sampai muat di MAXT tile, lalu dipotong ulang jadi MAXT tile bulat baru.
// Hasilnya: SELURUH gambar tetap ada (tidak terpotong), tidak ada gambar dobel/transparan, tepi tetap bulat dan bersih.
// Skin yang tile-nya bukan "jendela" (tiap tile berdiri sendiri, mis. selang-seling warna) otomatis memakai cara 'pick':
// pilih tile asli yang tersebar merata tanpa diubah (tidak dicampur).
//   mode 'pick': paksa semua skin memakai cara 'pick'.
// Kepala dan ekor selalu ikut. Warna glow mengikuti posisi yang sama.
const _TC=(typeof TILE_CONFIG!=='undefined'&&TILE_CONFIG)||{};
const MAXT=Math.max(1,+_TC.max||9);
const TMODE=_TC.mode==='pick'?'pick':'refit';
let _fit=new WeakMap();
let MAINIM=null;   // gambar atlas utama Wormate (diisi oleh core/atlas-loader.js)

const lerpRgb=(c1,c2,f)=>{
  const ch=sh=>Math.round(((c1>>sh)&255)*(1-f)+((c2>>sh)&255)*f);
  return (ch(16)<<16)|(ch(8)<<8)|ch(0);
};

// gambar atlas untuk satu tile (null kalau belum dimuat)
const tileImg=k=>Array.isArray(k)?TMI[k[0]]:MAINIM;
const tilesReady=s=>s.b.every(k=>!!tileImg(k));

// Versi "pick": MAXT tile asli yang tersebar merata + glow-nya
function fitPick(s){
  const n=s.b.length,gl=(s.g&&s.g.length)?s.g:null,b=[],g=[];
  for(let j=0;j<MAXT;j++){
    const i=MAXT>1?Math.round(j*(n-1)/(MAXT-1)):0;
    b.push(s.b[i]);if(gl)g.push(gl[i%gl.length]);
  }
  return Object.assign({},s,{b,g:gl?g:s.g,fitted:1});
}

// Warna glow campuran di posisi pecahan (untuk skin yang disusun ulang)
function fitGlow(s){
  const n=s.b.length,gl=(s.g&&s.g.length)?s.g:null;if(!gl)return s.g;
  const g=[];
  for(let j=0;j<MAXT;j++){
    const pos=MAXT>1?j*(n-1)/(MAXT-1):0,i0=Math.floor(pos+1e-9),i1=Math.min(n-1,i0+1),f=pos-i0;
    g.push(f<1e-9?gl[i0%gl.length]:lerpRgb(gl[i0%gl.length],gl[i1%gl.length],f));
  }
  return g;
}

// Susun ulang gambar panjang skin -> MAXT tile baru (array canvas T x T), atau null kalau skin bukan tipe "jendela".
function refitTiles(s){
  const n=s.b.length,m=MAXT;
  const k0=s.b[0],T=Array.isArray(k0)?TMC[k0[0]].T:T_MAIN();
  if(s.b.some(k=>(Array.isArray(k)?TMC[k[0]].T:T_MAIN())!==T))return null;
  const d=T/4;

  // pixel tiap tile
  const px=s.b.map(k=>{
    const[ii,sx,sy,sw]=tsrc(k,Array.isArray(k)?TMI:MAINIM);
    const c=document.createElement('canvas');c.width=c.height=T;
    const x=c.getContext('2d');x.drawImage(ii,sx,sy,sw,sw,0,0,T,T);
    return x.getImageData(0,0,T,T).data;
  });

  // 1) cek tipe "jendela": tile i+1 = tile i digeser d px ke kanan (hanya di piksel yang sama-sama solid)
  let measured=0;
  for(let i=0;i<n-1;i++){
    let sum=0,cnt=0;
    for(let y=0;y<T;y+=2)for(let x=0;x<T-d;x+=2){
      const a=(y*T+x)*4,b=(y*T+x+d)*4;
      if(px[i][a+3]>250&&px[i+1][b+3]>250){
        sum+=Math.abs(px[i][a]-px[i+1][b])+Math.abs(px[i][a+1]-px[i+1][b+1])+Math.abs(px[i][a+2]-px[i+1][b+2]);cnt++;
      }
    }
    if(cnt>=150){measured++;if(sum/cnt/3>24)return null;}
  }
  if(measured<(n-1)/2)return null;

  // 2) mask bulat = alpha maksimum dari semua tile; hanya skin opaque (isi bulat penuh) yang disusun ulang
  const M=new Uint8Array(T*T);let semi=0,inner=0;const R=T/2;
  const rr=new Float32Array(T*T);
  for(let y=0;y<T;y++)for(let x=0;x<T;x++){
    const r=Math.hypot(x+.5-R,y+.5-R);rr[y*T+x]=r;
    let mx=0;for(let i=0;i<n;i++){const a=px[i][(y*T+x)*4+3];if(a>mx)mx=a;
      if(r<R*.85){inner++;if(a>10&&a<245)semi++}}
    M[y*T+x]=mx;
  }
  if(semi/inner>=.02)return null;

  // 3) susun ulang gambar panjang P: q = posisi sepanjang cacing (0 = ujung ekor); tile i menutup [(n-1-i)d, (n-1-i)d+T)
  //    P(q,y) = rata-rata semua tile yang menutup titik itu (jadi tidak ada sambungan/garis vertikal),
  //    dikoreksi redup tepi (rim) tile: v(r) diukur dari tile itu sendiri.
  const L=T+(n-1)*d,rim=4;     // rim = lebar tepi (px) yang dikoreksi, bin 0.5 px
  const bins=Math.ceil(rim*2)+1,vs=new Float64Array(bins),vc=new Float64Array(bins);
  const P=new Float32Array(L*T*3),W=new Float32Array(L*T);
  const accumulate=(useV,V)=>{
    P.fill(0);W.fill(0);
    for(let i=0;i<n;i++){
      const base=(n-1-i)*d,A=px[i];
      for(let y=0;y<T;y++)for(let x=0;x<T;x++){
        const k=(y*T+x)*4;if(A[k+3]<250)continue;
        const r=rr[y*T+x],inRim=r>R-rim;
        if(!useV&&inRim)continue;
        const v=(useV&&inRim)?V[Math.min(bins-1,Math.floor((r-(R-rim))*2))]:1,w=inRim?.5:1,o=((base+x)*T+y);
        P[o*3]+=A[k]/v*w;P[o*3+1]+=A[k+1]/v*w;P[o*3+2]+=A[k+2]/v*w;W[o]+=w;
      }
    }
  };
  accumulate(false);   // pass 1: hanya piksel dalam (tanpa tepi)
  // ukur redup tepi: rasio piksel tepi terhadap P pass 1
  for(let i=0;i<n;i++){
    const base=(n-1-i)*d,A=px[i];
    for(let y=0;y<T;y++)for(let x=0;x<T;x++){
      const k=(y*T+x)*4,r=rr[y*T+x];if(A[k+3]<250||r<=R-rim)continue;
      const o=((base+x)*T+y);if(W[o]<=0)continue;
      let num=0,den=0;for(let c=0;c<3;c++){const pv=P[o*3+c]/W[o];if(pv>40){num+=A[k+c];den+=pv}}
      if(den>0){const bi=Math.min(bins-1,Math.floor((r-(R-rim))*2));vs[bi]+=num/den;vc[bi]++}
    }
  }
  const V=new Float64Array(bins);for(let b=0;b<bins;b++)V[b]=vc[b]>20?Math.min(1,Math.max(.4,vs[b]/vc[b])):1;
  accumulate(true,V);    // pass 2: semua piksel, tepi dikoreksi
  const vAt=r=>r>R-rim?V[Math.min(bins-1,Math.floor((r-(R-rim))*2))]:1;

  // 4) potong ulang jadi m tile bulat (gambar panjang dirapatkan dari L ke L2)
  const L2=T+(m-1)*d,sc=L/L2,out=[];
  const sample=(q,y,c)=>{   // interpolasi linear sepanjang q; mengabaikan titik tanpa data
    q=Math.max(0,Math.min(L-1.001,q));const q0=Math.floor(q),f=q-q0;let sum=0,w=0;
    for(let t=0;t<2;t++){const o=((q0+t)*T+y),ww=W[o]*(t?f:1-f);if(ww>0){sum+=P[o*3+c]/W[o]*ww;w+=ww}}
    return w>0?sum/w:-1;
  };
  for(let j=0;j<m;j++){
    const c=document.createElement('canvas');c.width=c.height=T;
    const x2=c.getContext('2d'),im=x2.createImageData(T,T),o=im.data;
    for(let x=0;x<T;x++){
      const q0=((m-1-j)*d+x+.5)*sc-.5,taps=[q0-sc/3,q0,q0+sc/3];
      for(let y=0;y<T;y++){
        const k=(y*T+x)*4,a=M[y*T+x];if(a===0)continue;
        // bila titik ini belum punya data (baris paling atas/bawah), pakai baris terdekat ke arah tengah
        let yy=y;const mid=T>>1;
        while(yy!==mid&&sample(q0,yy,0)<0)yy+=yy<mid?1:-1;
        const v=vAt(rr[y*T+x]);
        for(let c3=0;c3<3;c3++){
          let sum=0,cnt=0;for(const q of taps){const val=sample(q,yy,c3);if(val>=0){sum+=val;cnt++}}
          o[k+c3]=Math.max(0,Math.min(255,(cnt?sum/cnt:0)*v));
        }
        o[k+3]=a;
      }
    }
    x2.putImageData(im,0,0);out.push(c);
  }
  return out;
}

const T_MAIN=()=>T;   // ukuran tile atlas utama (konstanta T di data/wormate-skins.js)

// fit(s)       : hasil akhir (bisa agak berat: menyusun ulang gambar skin, ~10 ms, lalu di-cache).
// fit(s,true)  : cepat. Kalau hasil akhir belum ada, kembalikan versi 'pick' dulu (dipakai kartu; hasil akhir dihitung bertahap di latar).
function fit(s,quick){
  if(!s||!s.b||s.b.length<=MAXT)return s;
  let r=_fit.get(s);
  if(r&&r.final)return r;
  if(!r){r=fitPick(s);r.final=false;_fit.set(s,r)}   // sementara: versi pick
  if(TMODE==='pick'){r.final=true;return r}
  if(quick)return r;
  if(!tilesReady(s))return r;
  let tiles=null;try{tiles=refitTiles(s)}catch(e){}
  const f=tiles?Object.assign({},s,{b:tiles.map(c=>({bl:1,c})),g:fitGlow(s),fitted:1}):fitPick(s);
  f.final=true;_fit.set(s,f);return f;
}

const price=s=>s.t==='Beli'
  ?(s.p?s.p.toLocaleString('id-ID')+' koin':'Harga tidak tercatat')
  :s.t==='Gratis'?'Gratis'
  :s.t==='Timap'?(s.b?fit(s).b.length+' tile':'Tidak dijual')
  :'Event';

// Jumlah segmen yang digambar: skin Timap bisa punya lebih banyak tile dari N
// Skin yang dipadatkan (fit) digambar persis sebanyak tile-nya, supaya tidak ada tile yang diulang/"sisa" di ujung ekor.
const segN=(s,n)=>s.fitted?s.b.length:Array.isArray(s.b[0])?Math.max(n,s.b.length):n;

// Posisi tile kepala di atlas kepala (background-position, dalam %)
const hpos=s=>`${(s.x%COLS2)*100/(COLS2-1)}% ${Math.floor(s.x/COLS2)*100/((HX[game]?HX[game].rows:game==='timap'?R2T:game==='w25'?R2_25:game==='w24'?H24[hv].rows:game==='w24v2'?R2_24V2:game==='w24v3'?R2_24V3:game==='w23'?R2_23:R2)-1)}%`;

// Urutan item kepala: yang punya harga dulu, lalu id
const hsort=(a,b)=>((a.p==null)-(b.p==null))||((a.p||0)-(b.p||0))||(a.id-b.id);

// Ambil [gambar, sx, sy, ukuran] dari satu tile.
//  k angka          -> tile atlas Wormate utama (im)
//  k [atlas,tile]   -> tile atlas di TM_ATLASES (im = array TMI)
// Tile warna polos yang pinggirnya "kebawa" warna tile tetangga di atlas (mis. kuning dengan sisa oranye di kiri
// dan hijau di kanan) otomatis dipotong tepat di bagian bersihnya lewat cleanTile() di bawah (tekstur tidak diubah).
const tsrc=(k,im)=>{
  const r=k&&k.bl?[k.c,0,0,k.c.width]:Array.isArray(k)?tmTile(im[k[0]],k,TMC[k[0]])
    :[im,(k%COLS)*T,Math.floor(k/COLS)*T,T];
  return k&&k.bl?r:cleanTile(r);
};

// ---- Potong tile polos tepat di bagian bersihnya (tekstur TIDAK diubah) ----
// Tile di atlas dipotong rapat, jadi beberapa piksel di tepi tile warna polos berisi warna tile tetangga (mis. kuning dengan
// sisa oranye di kiri dan hijau di kanan, sedalam sekitar 4-11 px dari tepi 64 px). Kalau bulatan ditumpuk, sisa itu terlihat
// sebagai garis di tiap sambungan. Cara kerja: tile yang benar-benar polos (warna di dalam bulatan rata) dipotong ke bulatan
// bersih di tengahnya dan dipakai penuh sebagai tile. Ukuran potongan SAMA untuk semua tile polos (crop px per 64 px), jadi
// semua bulatan rapi dan seragam. Piksel yang dipakai 100% piksel asli atlas, tidak ada warna yang digambar ulang.
// Tile bercorak (bendera, garis, pola, dst) tidak pernah disentuh. Hasil di-cache per tile.
// Seberapa dekat potongannya diatur lewat TILE_CONFIG.crop (js/config/config.js) dan slider "Potong tile" di tab Config segmen.
//   crop = tebal pinggiran yang dibuang, dalam px untuk tile 64 px (tile lain diskalakan). 0 = tanpa potong (tile asli atlas).
//   Makin besar = potongan makin ke tengah (lebih bersih, tapi isi tile makin diperbesar). Sisa warna tetangga paling dalam ~11 px.
const _TCC=(typeof TILE_CONFIG!=='undefined'&&TILE_CONFIG)||{};
const CROP_DEFAULT=_TCC.clean===false?0:Math.max(0,Math.min(24,_TCC.crop==null?12:+_TCC.crop||0));
const BLEED_MAX=12;   // sisa warna tetangga yang lebih dalam dari ini dianggap isi gambar, tile dibiarkan
let CROP_PX=CROP_DEFAULT;
let _cl=new WeakMap();
function setCrop(v){CROP_PX=Math.max(0,Math.min(24,+v||0));_cl=new WeakMap();_fit=new WeakMap()}
function cleanTile(r){
  if(CROP_PX<=0)return r;
  const[img,sx,sy,sw]=r;if(!img||!sw)return r;
  let m=_cl.get(img);if(!m){m=new Map();_cl.set(img,m)}
  const key=sx+','+sy+','+sw;
  if(m.has(key)){const v=m.get(key);return v?[v,0,0,sw]:r}
  let out=null;try{out=cropTile(img,sx,sy,sw)}catch(e){}
  m.set(key,out);
  return out?[out,0,0,sw]:r;
}
function cropTile(img,sx,sy,S){
  const c=document.createElement('canvas');c.width=c.height=S;
  const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,sx,sy,S,S,0,0,S,S);
  const d=x.getImageData(0,0,S,S).data,R=S/2,sc=S/64,nb=S*2+1,bs=nb/S;
  if(d[((S>>1)*S+(S>>1))*4+3]<250)return null;
  const bi=new Uint16Array(S*S),rr=new Float32Array(S*S);
  // 1) hanya tile POLOS: sebaran warna di dalam bulatan (r < 70% radius) sangat kecil. Tile bercorak dilewati.
  let n0=0;const s0=[0,0,0],q0=[0,0,0];
  for(let y=0;y<S;y++)for(let xx=0;xx<S;xx++){
    const r=Math.hypot(xx+.5-R,y+.5-R),o=y*S+xx;rr[o]=r;bi[o]=Math.min(nb-1,Math.floor(r*bs));
    if(r<R*.70){n0++;for(let k=0;k<3;k++){const v=d[o*4+k];s0[k]+=v;q0[k]+=v*v}}
  }
  for(let k=0;k<3;k++){const mu=s0[k]/n0;if(Math.sqrt(Math.max(0,q0[k]/n0-mu*mu))>6)return null}
  // 2) pengaman: sisa warna tetangga tidak pernah lebih dalam dari CROP_PX. Kalau ada yang lebih dalam, itu isi gambar
  //    (bukan sisa tetangga), jadi tile dibiarkan apa adanya.
  const bins=Array.from({length:nb},()=>[[],[],[]]);
  for(let o=0;o<S*S;o++)if(d[o*4+3]>=250){const b=bins[bi[o]];b[0].push(d[o*4]);b[1].push(d[o*4+1]);b[2].push(d[o*4+2])}
  const med=a=>{a.sort((p,q)=>p-q);return a[a.length>>1]};
  const prof=new Array(nb),ok=new Array(nb).fill(false);
  for(let b=0;b<nb;b++)if(bins[b][0].length>=8){prof[b]=[med(bins[b][0]),med(bins[b][1]),med(bins[b][2])];ok[b]=true}
  for(let b=nb-2;b>=0;b--)if(!ok[b]&&ok[b+1]){prof[b]=prof[b+1];ok[b]=true}
  for(let b=1;b<nb;b++)if(!ok[b]&&ok[b-1]){prof[b]=prof[b-1];ok[b]=true}
  if(!ok[0])return null;
  const m=CROP_PX*sc,lim=BLEED_MAX*sc;
  for(let o=0;o<S*S;o++){
    if(d[o*4+3]<=0)continue;
    const p=prof[bi[o]];
    if(Math.max(Math.abs(d[o*4]-p[0]),Math.abs(d[o*4+1]-p[1]),Math.abs(d[o*4+2]-p[2]))>22&&R-rr[o]>lim)return null;
  }
  // 3) potong bulatan bersih (radius R-m) dari gambar asli, dipakai penuh sebagai tile (klip bulat, tepi halus)
  const c2=document.createElement('canvas');c2.width=c2.height=S;
  const y2=c2.getContext('2d');y2.imageSmoothingQuality='high';
  y2.beginPath();y2.arc(R,R,R-.25*sc,0,7);y2.clip();
  y2.drawImage(img,sx+m,sy+m,S-2*m,S-2*m,0,0,S,S);
  return c2;
}
// tile atlas tambahan; atlas yang dipotong jadi pita (.bands, lihat atlas-loader.js) -> pilih pita yang sesuai
function tmTile(img,k,c){
  const sx=(k[1]%c.cols)*c.T,sy=Math.floor(k[1]/c.cols)*c.T;
  if(img&&img.bands){const b=Math.floor(sy/BAND);return[img.bands[b],sx,sy-b*BAND,c.T]}
  return[img,sx,sy,c.T];
}
