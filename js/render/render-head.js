// Render daftar KEPALA (mata, mulut, kacamata, topi) — pakai background-position di atlas kepala.

// Kelompokkan varian warna: item dengan vn>1 dipetakan ke satu "set" (s.set). Hanya untuk data Wormate (HG).
(function groupHeadVariants(){
  for(const g of [...HG,...HG25,...H24.v1.HG,...H24.v2.HG,...HG24V2,...HG24V3,...HG23,...Object.values(HX).flatMap(x=>x.HG)]){
    let k=0,key=null;
    for(const s of g.items){
      if(s.vn>1){if(s.vi===1)key=g.id+'-'+(++k);s.set=key}
      else s.set=null;
    }
  }
})();

// m: 0 = kartu penuh, 1 = kartu kecil dalam set (harga sama), 2 = kartu kecil + harga sendiri
function hcell(g,s,m){
  return `<button class="card hcard${m?' hc':''}"${s.col?` style="--gl:#${s.col}"`:''} data-g="${g.id}" data-i="${s.id}"><div class="himg" style="background-position:${hpos(s)}"></div><div class="row"><span class="nm">#${s.id}</span>${s.col?`<i class="dot" style="background:#${s.col}"></i>`:''}</div>${m===2?`<div class="row"><span class="id">${price(s)}</span></div>`:m?'':`<div class="row"><span class="tag ${s.t}">${s.t}</span><span class="id">${price(s)}</span></div>`}</button>`;
}

function renderHead(){
  const t=term.trim().toLowerCase();let out='';
  for(const g of HGL()){
    if(cur!=='all'&&cur!==g.id)continue;
    const it=g.items.filter(s=>!t||String(s.id)===t||g.name.toLowerCase().includes(t)||(g.name+' #'+s.id).toLowerCase().includes(t));
    if(!it.length)continue;

    const ev=it.filter(s=>s.t==='Event').sort((a,b)=>a.id-b.id),rest=it.filter(s=>s.t!=='Event');
    const singles=rest.filter(s=>!s.set).sort(hsort),map={};
    rest.filter(s=>s.set).forEach(s=>(map[s.set]=map[s.set]||[]).push(s));
    const sets=Object.values(map).map(a=>a.sort((x,y)=>x.vi-y.vi)).sort((x,y)=>hsort(x[0],y[0]));
    const blocks=(singles.length>0)+(sets.length>0)+(ev.length>0),sub=(n,c)=>blocks>1?`<h3 class="hsub">${n}<small>${c}</small></h3>`:'';

    out+=`<section id="h-${g.id}"><h2>${g.name}<small>${it.length} item</small></h2>`;
    if(singles.length)out+=sub('Item tunggal',singles.length+' item')+`<div class="grid hg">${singles.map(s=>hcell(g,s,0)).join('')}</div>`;
    if(sets.length){
      out+=sub('Varian warna',sets.length+' set');
      for(const a of sets){
        const ids=a.map(s=>s.id),same=a.every(s=>s.p===a[0].p);
        out+=`<div class="hset"><div class="hhead"><b>#${Math.min(...ids)}${a.length>1?'\u2013'+Math.max(...ids):''}</b><span class="id">${same?price(a[0]):a.length+' varian'}</span></div><div class="hrow">${a.map(s=>hcell(g,s,same?1:2)).join('')}</div></div>`;
      }
    }
    if(ev.length)out+=sub('Event',ev.length+' item')+`<div class="grid hg">${ev.map(s=>hcell(g,s,0)).join('')}</div>`;
    out+=`</section>`;
  }
  $('main').innerHTML=out||(HX[game]&&HX[game].none?'<p class="empty">Versi ini tidak memiliki kepala.</p>':'<p class="empty">Tidak ada item yang cocok.</p>');
}
