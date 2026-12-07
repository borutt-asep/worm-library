// Titik masuk render: pilih render skin atau render kepala, plus pills kategori.

function render(){
  if(mode==='head')return renderHead();   // js/render/render-head.js
  renderSkin();                           // js/render/render-skin.js
}

// Tombol kategori (pill) di bawah kolom pencarian
function pills(){
  const L=HX[game]&&mode==='head'?HX[game].HG:game==='timap'?(mode==='skin'?GT:HGT):game==='w25'&&mode==='head'?HG25:game==='w24'&&mode==='head'?H24[hv].HG:game==='w24v2'&&mode==='head'?HG24V2:game==='w24v3'&&mode==='head'?HG24V3:game==='w23'&&mode==='head'?HG23:SKG[game]?SKG[game].L:mode==='skin'?G:HG;
  const tot=L.reduce((a,g)=>a+g.items.length,0);
  const vsw=game==='w24'&&mode==='head'?`<span class="vsw"><button class="pill vbtn ${hv==='v1'?'on':''}" data-v="v1">V1</button><button class="pill vbtn ${hv==='v2'?'on':''}" data-v="v2">V2</button></span>`:'';
  if(HX[game]&&HX[game].none&&mode==='head'){$('pills').innerHTML='';return}
  $('pills').innerHTML=vsw+
    `<button class="pill ${cur==='all'?'on':''}" data-g="all">Semua<b>${tot}</b></button>`+
    L.map(g=>`<button class="pill ${cur===g.id?'on':''}" data-g="${g.id}">${g.name}<b>${g.items.length}</b></button>`).join('');
}
