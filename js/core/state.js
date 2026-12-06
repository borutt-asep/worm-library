// State global aplikasi + pemilih data sesuai game yang aktif.
let game='wormate';   // wormate | timap | w24 | w24v2 | w24v3 | w23 | w22 | w21 | w20 | w20v2 | w16
let mode='skin';      // skin | head
let cur='all';        // kategori (pill) yang dipilih
let term='';          // teks pencarian
let N=14;             // jumlah segmen cacing (di-set dari panel config)

let TMI=[null,null,null,null,null,null,null,null,null,null,null,null]; // gambar atlas TM_ATLASES yang sudah dimuat
let TMP=[];                                   // promise loading tiap atlas

// Data sesuai game aktif
const LST=()=>game==='timap'?GT:SKG[game]?SKG[game].L:G;           // daftar skin
const HGL=()=>game==='timap'?HGT:game==='w25'?HG25:HG;                               // daftar item kepala
const HRL=()=>game==='timap'?HREGT:game==='w25'?HREG25:HREG;                           // registry geometri kepala

// Total & jumlah baris atlas kepala Wormate
const total=G.reduce((a,g)=>a+g.items.length,0);
const htotal=HG.reduce((a,g)=>a+g.items.length,0);
const R2=Math.ceil(htotal/COLS2);
