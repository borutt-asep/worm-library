// Ganti game (Wormate / Timap / Wormate 2024-2021) dan ganti mode (Skin / Kepala).

// Teks subjudul & placeholder pencarian sesuai game + mode
function modeText(m){
  if(game==='wormate'){
    return{
      sub:m==='skin'
        ?`${total} skin Wormate 2026 dalam ${G.length} kategori (registry revisi 100700), dari ${G[0].name} sampai ${G[G.length-1].name}. Klik skin untuk simpan sebagai JSON.`
        :`${htotal} item kepala: mata, mulut, kacamata, dan topi. Klik item untuk melihat lebih besar, lihat kode JSON, dan download.`,
      ph:m==='skin'?'Cari skin Wormate 2026 (nama negara, ID)\u2026':'Cari item kepala (ID, mata, topi\u2026)'
    };
  }
  if(HX[game]&&m==='head'){const x=HX[game];if(x.none)return{sub:`${x.name} tidak memiliki kepala (mata, mulut, kacamata, dan topi belum ada di versi ini).`,ph:'Versi ini tidak memiliki kepala'};const n=x.HG.reduce((a,g)=>a+g.items.length,0);return{sub:`${n} item kepala ${x.name}: mata, mulut, kacamata, dan topi (registry revisi ${x.rev}). Klik item untuk melihat lebih besar, lihat kode JSON, dan download.`,ph:`Cari item kepala ${x.name.replace('Wormate ','')} (ID, topi\u2026)`}}
  if(game==='w25'&&m==='head'){const h25=HG25.reduce((a,g)=>a+g.items.length,0);return{sub:`${h25} item kepala Wormate 2025: mata, mulut, kacamata, dan topi (registry revisi 100602). Klik item untuk melihat lebih besar, lihat kode JSON, dan download.`,ph:'Cari item kepala 2025 (ID, topi\u2026)'}}
  if(game==='w23'&&m==='head'){const n=HG23.reduce((a,g)=>a+g.items.length,0);return{sub:`${n} item kepala Wormate 2023: mata, mulut, kacamata, dan topi (registry revisi 80000). Klik item untuk melihat lebih besar, lihat kode JSON, dan download.`,ph:'Cari item kepala 2023 (ID, topi\u2026)'}}
  if(game==='w24v3'&&m==='head'){const n=HG24V3.reduce((a,g)=>a+g.items.length,0);return{sub:`${n} item kepala Wormate 2024 v3: mata, mulut, kacamata, dan topi (registry revisi 100101). Klik item untuk melihat lebih besar, lihat kode JSON, dan download.`,ph:'Cari item kepala 2024 v3 (ID, topi\u2026)'}}
  if(game==='w24v2'&&m==='head'){const n=HG24V2.reduce((a,g)=>a+g.items.length,0);return{sub:`${n} item kepala Wormate 2024 v2: mata, mulut, kacamata, dan topi (registry revisi 100500). Klik item untuk melihat lebih besar, lihat kode JSON, dan download.`,ph:'Cari item kepala 2024 v2 (ID, topi\u2026)'}}
  if(game==='w24'&&m==='head'){const h=H24[hv];return{sub:`${h.HG.reduce((a,g)=>a+g.items.length,0)} item kepala Wormate 2024 versi ${hv.toUpperCase()}: mata, mulut, kacamata, dan topi (registry revisi ${h.rev}). Pilih V1 atau V2 di bawah. Klik item untuk melihat lebih besar, lihat kode JSON, dan download.`,ph:'Cari item kepala 2024 '+hv.toUpperCase()+' (ID, topi\u2026)'}}
  const tt=GT.reduce((a,g)=>a+g.items.length,0),ht=HGT.reduce((a,g)=>a+g.items.length,0);
  return{
    sub:SKG[game]
      ?`${LST().reduce((a,g)=>a+g.items.length,0)} skin ${SKG[game].name} dalam ${LST().length} kategori (registry revisi ${SKG[game].rev}). Klik skin untuk simpan sebagai JSON.`
      :m==='skin'
        ?`${tt} skin Timap dalam ${GT.length} kategori (sesuai registry store). Klik skin untuk simpan sebagai JSON.`
        :`${ht} item kepala Timap: mata, mulut, kacamata, dan topi. Klik item untuk melihat lebih besar, lihat kode JSON, dan download.`,
    ph:SKG[game]
      ?'Cari skin '+SKG[game].name+' (nama negara, ID)\u2026'
      :m==='skin'?'Cari skin Timap (nama grup, ID)\u2026':'Cari item kepala Timap (ID, mata, topi\u2026)'
  };
}

function setMode(m){
  if(SKG[game]&&!HX[game]&&game!=='w25'&&game!=='w24'&&game!=='w24v2'&&game!=='w24v3'&&game!=='w23')m='skin';   // game Wormate 2024/2022/2021 hanya punya skin (Wormate 2025 punya Kepala juga)
  mode=m;cur='all';term='';$('q').value='';
  document.body.classList.toggle('head',m==='head');
  document.querySelectorAll('.mode').forEach(b=>b.classList.toggle('on',b.dataset.m===m));
  const t=modeText(m);$('sub').textContent=t.sub;$('q').placeholder=t.ph;
  pills();render();scrollTo({top:0});
}

function setGame(gm){
  if(gm===game)return;
  game=gm;
  document.body.classList.toggle('timap',gm==='timap');
  document.body.classList.toggle('w24',!!SKG[gm]&&!HX[gm]&&gm!=='w25'&&gm!=='w24'&&gm!=='w24v2'&&gm!=='w24v3'&&gm!=='w23');
  document.querySelectorAll('.gm').forEach(b=>b.classList.toggle('on',b.dataset.gm===gm));
  document.documentElement.style.setProperty('--b',cssUrl(HX[gm]&&HX[gm].atlas?HX[gm].atlas:gm==='timap'?TMA2:gm==='w25'?W25A2:gm==='w24'?W24A2[hv]:gm==='w24v2'?W24V2A2:gm==='w24v3'?W24V3A2:gm==='w23'?W23A2:ATLAS2));   // atlas kepala untuk .himg
  setMode('skin');
}

// Ganti versi kepala Wormate 2024 (V1 / V2)
function setHv(v){
  if(v===hv)return;
  hv=v;cur='all';term='';$('q').value='';
  document.documentElement.style.setProperty('--b',cssUrl(W24A2[hv]));
  const t=modeText('head');$('sub').textContent=t.sub;$('q').placeholder=t.ph;
  pills();render();scrollTo({top:0});
}
