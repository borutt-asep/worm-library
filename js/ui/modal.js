// Dialog detail: klik kartu -> lihat info, preview, kode JSON, download / salin.

async function showHead(c){
  const g=HGL().find(x=>x.id===c.dataset.g),s=g.items.find(x=>x.id==c.dataset.i),fn=(HX[game]?HX[game].pre:game==='timap'?'timap_':game==='w25'?'w2025_':game==='w24'?'w2024'+hv+'_':game==='w24v2'?'w2024v2_':game==='w24v3'?'w2024v3_':game==='w23'?'w2023_':'')+g.id+'_'+s.id+'.json';
  $('dbody').innerHTML='<h2 style="margin-top:6px"></h2><div class="meta" id="dm"></div><div class="himg big2"></div><div class="meta" id="dx"></div><div class="act"><button class="pill on" id="dd" type="button">\u2B07 Download JSON</button><button class="pill" id="cp" type="button">Salin JSON</button></div><details open><summary class="meta">Lihat kode JSON (struktur dari registry)</summary><textarea class="js" readonly></textarea></details>';
  $('dbody').querySelector('h2').textContent=g.name+' #'+s.id;
  $('dm').textContent='ID '+s.id+(s.vn>1?' \u00B7 varian '+s.vi+' dari '+s.vn:'')+' \u00B7 '+price(s)+' \u00B7 '+fn;
  $('dbody').querySelector('.big2').style.backgroundPosition=hpos(s);
  if(s.c)$('dx').textContent=s.c;
  $('dlg').showModal();

  let json='';try{json=await buildHeadJson(g,s)}catch(err){toast('Gagal membuat JSON');return}
  const det=$('dbody').querySelector('details'),ta=$('dbody').querySelector('textarea');ta.value=json;
  bindExport(fn,json,det,ta);
}

async function showSkin(c){
  const g=LST().find(x=>x.id===c.dataset.g),s=g.items.find(x=>x.id==c.dataset.i);
  const fn=(SKG[game]?SKG[game].pre:'')+nameOf(g,s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'')+'.json';
  pvStop();
  $('dbody').innerHTML='<h2 style="margin-top:6px"></h2><div class="meta" id="dm"></div><div class="pvtabs"><button class="pill on" id="tbT" type="button">Preview tile</button><button class="pill" id="tbS" type="button">Preview skin</button></div><div id="pvT"></div><div id="pvS" hidden><canvas id="pvc" class="pvc"></canvas></div><div class="act"><button class="pill on" id="dd" type="button">\u2B07 Download JSON</button><button class="pill" id="cp" type="button">Salin JSON</button></div><details><summary class="meta">Lihat kode JSON</summary><textarea class="js" readonly></textarea></details>';
  $('dbody').querySelector('h2').textContent=nameOf(g,s);
  // tombol 1: Preview tile (strip tile hasil export), tombol 2: Preview skin (cacing bergerak)
  const tab=sk=>{
    $('tbT').classList.toggle('on',!sk);$('tbS').classList.toggle('on',sk);
    $('pvT').hidden=sk;$('pvS').hidden=!sk;
    if(sk)pvStart($('pvc'),s);else pvStop();
  };
  $('tbT').onclick=()=>tab(false);$('tbS').onclick=()=>tab(true);
  $('dm').textContent=g.name+' \u00B7 ID '+s.id+' \u00B7 '+fit(s).b.length+(s.b.length>fit(s).b.length?' tile (asli '+s.b.length+')':' tile')+' \u00B7 '+fit(s).g.length+' warna glow \u00B7 '+fn;
  $('dlg').showModal();

  let json='';try{json=await buildJson(s)}catch(err){toast('Gagal membuat JSON');return}
  const det=$('dbody').querySelector('details'),ta=$('dbody').querySelector('textarea');ta.value=json;
  try{const im2=new Image();im2.src=JSON.parse(json).file;im2.className='strip';$('pvT').appendChild(im2)}catch(x){}
  bindExport(fn,json,det,ta);
}
