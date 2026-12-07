// State global aplikasi + pemilih data sesuai game yang aktif.
let game='wormate';   // wormate | timap | w24 | w24v2 | w24v3 | w23 | w22 | w21 | w20 | w20v2 | w16
let mode='skin';      // skin | head
let hv='v1';          // versi kepala Wormate 2024: v1 | v2
let cur='all';        // kategori (pill) yang dipilih
let term='';          // teks pencarian
let N=14;             // jumlah segmen cacing (di-set dari panel config)

let TMI=[null,null,null,null,null,null,null,null,null,null,null,null]; // gambar atlas TM_ATLASES yang sudah dimuat
let TMP=[];                                   // promise loading tiap atlas

// Data sesuai game aktif
const LST=()=>game==='timap'?GT:SKG[game]?SKG[game].L:G;           // daftar skin
const HGL=()=>HX[game]?HX[game].HG:game==='timap'?HGT:game==='w25'?HG25:game==='w24'?H24[hv].HG:game==='w24v2'?HG24V2:game==='w24v3'?HG24V3:game==='w23'?HG23:HG;                               // daftar item kepala
const HRL=()=>HX[game]?HX[game].REG:game==='timap'?HREGT:game==='w25'?HREG25:game==='w24'?H24[hv].REG:game==='w24v2'?HREG24V2:game==='w24v3'?HREG24V3:game==='w23'?HREG23:HREG;                           // registry geometri kepala

// Total & jumlah baris atlas kepala Wormate
const total=G.reduce((a,g)=>a+g.items.length,0);
const htotal=HG.reduce((a,g)=>a+g.items.length,0);
const R2=Math.ceil(htotal/COLS2);
