// Mata + mulut ASLI game untuk cacing (kartu & Preview skin), SAMA untuk semua game (Timap, Wormate 2025, dst):
// selalu memakai atlas kepala Wormate (mata #0 + mulut #0 secara bawaan).
// Susunan di game: tiap bagian kepala adalah layer sprite 128x128 (atlas kepala) yang digambar di pusat segmen kepala,
// ukurannya = diameter tile, ikut berputar mengikuti sudut kepala. Urutan layer: mata (z .002) lalu mulut (z .003) di atasnya.
// Posisi di game = px/py di registry kepala (titik tengah sprite pada kanvas 128x128 yang dipetakan ke diameter tile);
// tile di atlas hanya gambar sprite yang diperbesar (faceGeom().s) dan ditaruh di tengah, jadi digeser & diskalakan sesuai registry.
// Item yang dipakai diatur di js/config/config.js (FACE_CONFIG); null = mata #0 dan mulut #0.

const FACE={img:null,items:null,p:null};

// geometri sprite dari registry kepala Wormate (HREG): kotak pembatas + skala tile -> ukuran asli sprite
function faceGeom(cat,id){
  const base=((HREG[cat]||{})[id]||{}).base||[];
  if(!base.length)return null;
  const L=Math.min(...base.map(b=>b.px-b.w/2)),R=Math.max(...base.map(b=>b.px+b.w/2)),T=Math.min(...base.map(b=>b.py-b.h/2)),B=Math.max(...base.map(b=>b.py+b.h/2));
  const W=R-L,H=B-T;
  return{cx:(L+R)/2,cy:(T+B)/2,s:Math.min(116/W,116/H,2)};
}

function faceItems(){
  const C=(typeof FACE_CONFIG!=='undefined'&&FACE_CONFIG)||{};
  const pick=(cat,id)=>{
    const g=HG.find(x=>x.id===cat),s=g&&((id!=null&&g.items.find(s=>s.id===id))||g.items[0]);
    const gm=s&&faceGeom(cat,s.id);
    return s&&gm?{x:s.x,gm}:null;
  };
  return[pick('eyes',C.eyes),pick('mouth',C.mouth)].filter(Boolean);
}

// muat atlas kepala Wormate (sekali saja)
function faceLoad(){
  if(FACE.img)return Promise.resolve(true);
  return FACE.p||(FACE.p=loadAtlas2().then(im=>{FACE.img=im;FACE.items=faceItems();return true},()=>{FACE.p=null;return false}));
}

// gambar mata + mulut di (x,y) (pusat segmen kepala, piksel kanvas), lebar D, sudut ang (radian). false = belum siap.
function drawFace(cx,x,y,D,ang){
  if(!FACE.img||!FACE.items||!FACE.items.length)return false;
  cx.save();cx.translate(x,y);if(ang)cx.rotate(ang);
  for(const s of FACE.items){
    const g=s.gm,sz=D/g.s,ox=(g.cx-64)/128*D,oy=(g.cy-64)/128*D;   // ukuran tile di layar & pergeseran dari pusat kepala
    cx.drawImage(FACE.img,(s.x%COLS2)*128,Math.floor(s.x/COLS2)*128,128,128,ox-sz/2,oy-sz/2,sz,sz);
  }
  cx.restore();
  return true;
}
