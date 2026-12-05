// Export SKIN ke JSON: tile digabung jadi satu gambar PNG (data URL) + daftar warna glow.

// Urutan tile sesuai opsi di panel config (dibalik / asli, plus geser)
const arr=s=>{
  const a=$('cOrd').value==='r'?s.b.slice():s.b.slice().reverse(),o=(+$('cOff').value)%a.length;
  return a.slice(o).concat(a.slice(0,o));
};

async function buildJson(s){
  const im0=await loadAtlas();
  if(game!=='wormate')await loadTM();
  s=fit(s);   // maks. 9 tile (lihat js/core/format.js); dipanggil setelah atlas dimuat
  const im=im0,h=$('cLay').value==='h',n=s.b.length,cv=document.createElement('canvas');
  cv.width=h?128*n:128;cv.height=h?128:128*n;
  const cx=cv.getContext('2d');cx.imageSmoothingQuality='high';
  arr(s).forEach((k,i)=>{
    const[ii,sx,sy,sw]=tsrc(k,Array.isArray(k)?TMI:im);
    cx.drawImage(ii,sx,sy,sw,sw,h?i*128:0,h?0:i*128,128,128);
  });
  return JSON.stringify({len:n,glow:s.g,file:cv.toDataURL('image/png')});
}
