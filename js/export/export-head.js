// Export KEPALA ke JSON: tile 128px dipotong sesuai geometri registry, jadi PNG (data URL).

// Kotak pembatas semua bagian item + skala agar muat di 116px
function headGeom(gid,id){
  const base=(HRL()[gid][id]||{}).base||[];
  if(!base.length)return null;
  const L=Math.min(...base.map(b=>b.px-b.w/2)),R=Math.max(...base.map(b=>b.px+b.w/2)),T=Math.min(...base.map(b=>b.py-b.h/2)),B=Math.max(...base.map(b=>b.py+b.h/2));
  const W=R-L,H=B-T;
  return{W,H,cx:(L+R)/2,cy:(T+B)/2,s:Math.min(116/W,116/H,2)};
}

async function buildHeadJson(g,s){
  const im=await loadA2(),r2=n=>Math.round(n*100)/100,gm=headGeom(g.id,s.id);
  const tile=document.createElement('canvas');tile.width=tile.height=128;
  tile.getContext('2d').drawImage(im,(s.x%COLS2)*128,Math.floor(s.x/COLS2)*128,128,128,0,0,128,128);
  const o={type:g.id==='hat'?'hats':g.id,id:s.id,color:s.col?'#'+s.col:null};
  if(!gm){o.x=0;o.y=0;o.file=tile.toDataURL('image/png');return JSON.stringify(o,null,2)}
  const cw=Math.min(128,2*Math.ceil(gm.W*gm.s/2)+2),ch=Math.min(128,2*Math.ceil(gm.H*gm.s/2)+2),tw=Math.round(cw/gm.s),th=Math.round(ch/gm.s),cv=document.createElement('canvas');
  cv.width=tw;cv.height=th;
  const cx2=cv.getContext('2d');cx2.imageSmoothingEnabled=true;cx2.imageSmoothingQuality='high';
  cx2.drawImage(tile,(128-cw)/2,(128-ch)/2,cw,ch,0,0,tw,th);
  Object.assign(o,{x:0,y:0,w:tw,h:th,px:r2(gm.cx),py:r2(gm.cy),scale:1,file:cv.toDataURL('image/png')});
  return JSON.stringify(o,null,2);
}
