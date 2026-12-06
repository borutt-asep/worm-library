// Titik masuk render: pilih render skin atau render kepala, plus pills kategori.

function render(){
  if(mode==='head')return renderHead();   // js/render/render-head.js
  renderSkin();                           // js/render/render-skin.js
}

// Tombol kategori (pill) di bawah kolom pencarian
function pills(){
  const L=game==='timap'?(mode==='skin'?GT:HGT):game==='w25'&&mode==='head'?HG25:SKG[game]?SKG[game].L:mode==='skin'?G:HG;
  const tot=L.reduce((a,g)=>a+g.items.length,0);
  $('pills').innerHTML=
    `<button class="pill ${cur==='all'?'on':''}" data-g="all">Semua<b>${tot}</b></button>`+
    L.map(g=>`<button class="pill ${cur===g.id?'on':''}" data-g="${g.id}">${g.name}<b>${g.items.length}</b></button>`).join('');
}
