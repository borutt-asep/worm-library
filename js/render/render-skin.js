// Render daftar SKIN: kartu + <canvas>. Gambar cacingnya digambar di skin-canvas.js.

// Warna glow kartu = warna glow pertama skin (angka RGB 24-bit -> #rrggbb)
const glowHex=s=>'#'+((s.g&&s.g[0]||0)&0xffffff).toString(16).padStart(6,'0');

function skinCard(g,s){
  return `<button class="card" style="--gl:${glowHex(s)}" data-g="${g.id}" data-i="${s.id}"><div class="stage"><canvas class="worm" data-g="${g.id}" data-i="${s.id}"></canvas></div><div class="row"><span class="nm">${nameOf(g,s)}</span><span class="tag ${s.t}">${s.t}</span></div><div class="row"><span class="id">ID ${s.id}</span><span class="id">${price(s)}</span></div></button>`;
}

function renderSkin(){
  const t=term.trim().toLowerCase();let out='';
  for(const g of LST()){
    if(cur!=='all'&&cur!==g.id)continue;
    const it=g.items.filter(s=>!t||nameOf(g,s).toLowerCase().includes(t)||String(s.id)===t||g.name.toLowerCase().includes(t));
    if(!it.length)continue;
    out+=`<section id="${g.id}"><h2>${g.name}<small>${it.length} skin</small></h2><div class="grid">`+
      it.map(s=>skinCard(g,s)).join('')+`</div></section>`;
  }
  $('main').innerHTML=out||'<p class="empty">Tidak ada skin yang cocok.</p>';
  drawAll();   // js/render/skin-canvas.js
}
