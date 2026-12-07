// Loader gambar atlas (di-cache, dimuat sekali saja).
// decode() dulu supaya gambar atlas besar sudah siap dipakai (tidak ada hentakan saat pertama kali digambar)
const loadImg=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>(i.decode?i.decode().then(()=>ok(i),()=>ok(i)):ok(i));i.onerror=no;i.src=src});

let atlasP=null;                                   // atlas skin Wormate
const loadAtlas=()=>atlasP||(atlasP=loadImg(ATLAS).then(i=>(MAINIM=i)));

let atlas2P=null;                                  // atlas kepala Wormate
const loadAtlas2=()=>atlas2P||(atlas2P=loadImg(ATLAS2));

let TA2P=null;                                     // atlas kepala sesuai game aktif
const W24P={};
let W23P=null;
let W24V3P=null;
let W24V2P=null;
let W25P=null;
const HXP={};
const loadA2=()=>HX[game]&&HX[game].atlas?(HXP[game]||(HXP[game]=loadImg(HX[game].atlas))):game==='timap'?(TA2P||(TA2P=loadImg(TMA2))):game==='w25'?(W25P||(W25P=loadImg(W25A2))):game==='w24'?(W24P[hv]||(W24P[hv]=loadImg(W24A2[hv]))):game==='w24v2'?(W24V2P||(W24V2P=loadImg(W24V2A2))):game==='w24v3'?(W24V3P||(W24V3P=loadImg(W24V3A2))):game==='w23'?(W23P||(W23P=loadImg(W23A2))):loadAtlas2();

// Atlas tambahan (Timap / Wormate 2024-2021) sesuai game aktif
// Atlas yang sangat tinggi (timap-skins-b: 3840x5760 px, ~88 MB saat didekode) melebihi batas tekstur GPU dan bikin
// halaman Timap macet. Karena itu dipotong jadi beberapa file setinggi BAND px (lihat `parts` di config/assets.js, isi pikselnya sama persis).
// BAND harus kelipatan ukuran tile. Hasilnya {bands:[...]} yang dibaca oleh tsrc() di core/format.js.
const BAND=960;
const loadAtlasTM=i=>{
  const a=TM_ATLASES[i];
  if(!a.parts)return loadImg(TMSRC[i]);
  return Promise.all(a.parts.map(loadImg)).then(bands=>({bands,naturalWidth:bands[0].naturalWidth,naturalHeight:bands.reduce((s,b)=>s+b.naturalHeight,0)}))
    .catch(()=>loadImg(TMSRC[i]));   // potongan tidak ada -> pakai file utuh
};
const loadTM=()=>Promise.all((GATL[game]||[]).map(i=>TMP[i]||(TMP[i]=loadAtlasTM(i).then(im=>(TMI[i]=im)))));
