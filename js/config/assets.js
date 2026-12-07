// Lokasi file atlas (sprite sheet) dan metadata grid-nya.
// Semua gambar sekarang file .webp asli di assets/atlas/ (bukan base64 di dalam kode).

// Wormate 2026: skin (COLS/T ada di data/wormate-skins.js) dan kepala (COLS2 di data/wormate-heads.js)
const ATLAS ='assets/atlas/wormate-2026-skins.webp';   // Wormate 2026 (registry rev 100700), lossless
const ATLAS2='assets/atlas/wormate-2026-heads.webp';   // kepala Wormate 2026 (registry rev 100700), lossless

const W25A2='assets/atlas/w2025-heads.webp';        // kepala Wormate 2025 (dari atlas mentah game)

const W23A2='assets/atlas/w2023-heads.webp';   // kepala Wormate 2023 (registry rev 80000)
const W24V3A2='assets/atlas/w2024v3-heads.webp';   // kepala Wormate 2024 v3 (registry rev 100101)
const W24V2A2='assets/atlas/w2024v2-heads.webp';   // kepala Wormate 2024 v2 (registry rev 100500)
const W24A2={v1:'assets/atlas/w2024-heads-v1.webp',v2:'assets/atlas/w2024-heads-v2.webp'};   // kepala Wormate 2024, versi 1 dan 2

// Timap: atlas kepala (R2T baris, lihat data/timap-heads.js)
const TMA2='assets/atlas/timap-heads.webp';

// Atlas tambahan untuk Timap & Wormate 2024/2022/2021.
// Urutan = indeks atlas yang dipakai di data (b:[indeksAtlas, indeksTile]).
const TM_ATLASES=[
  {src:'assets/atlas/timap-skins-a.webp',  cols:40,T:64}, // 0 Timap bagian 1
  {src:'assets/atlas/timap-skins-b.webp',  cols:40,T:96, parts:['assets/atlas/timap-skins-b1.webp','assets/atlas/timap-skins-b2.webp','assets/atlas/timap-skins-b3.webp','assets/atlas/timap-skins-b4.webp','assets/atlas/timap-skins-b5.webp','assets/atlas/timap-skins-b6.webp']}, // 1 Timap bagian 2 (dipotong jadi 6 file setinggi 960 px agar tidak macet; file utuh dipakai bila potongan tidak ada)
  {src:'assets/atlas/w2024-skins.webp',    cols:40,T:64}, // 2 Wormate 2024 (dasar untuk v1/v2/v3)
  {src:'assets/atlas/w2024v2-extra.webp',  cols:40,T:64}, // 3 tambahan Wormate 2024 v2
  {src:'assets/atlas/w2024v3-extra.webp',  cols:40,T:64}, // 4 tambahan Wormate 2024 v3
  {src:'assets/atlas/w2022-skins.webp',    cols:40,T:64}, // 5 Wormate 2022 (dasar untuk 2022/2021)
  {src:'assets/atlas/w2021-extra.webp',    cols:40,T:64},  // 6 tambahan Wormate 2021
  {src:'assets/atlas/w2025-skins.webp',  cols:40,T:64}, // 7 Wormate 2025 (registry rev 100602)
  {src:'assets/atlas/w2020-skins.webp',  cols:40,T:64}, // 8 Wormate 2020 (registry rev 71100)
  {src:'assets/atlas/w2020v2-skins.webp',cols:40,T:64}, // 9 Wormate 2020 v2 (registry rev 74000)
  {src:'assets/atlas/w2016-skins.webp',  cols:40,T:64}, // 10 Wormate 2016 (game.js versi 10000)
  {src:'assets/atlas/w2023-skins.webp',  cols:40,T:64}  // 11 Wormate 2023 (registry rev 80000)
];
const TMC  =TM_ATLASES.map(a=>({cols:a.cols,T:a.T}));
const TMSRC=TM_ATLASES.map(a=>a.src);

// Atlas mana saja yang harus dimuat untuk tiap game
const GATL={timap:[0,1],w25:[7],w24:[2],w24v2:[2,3],w24v3:[2,4],w22:[5],w21:[5,6],w20:[8],w20v2:[9],w16:[10],w23:[11]};

// Nilai url() untuk CSS variable. Dibuat absolut supaya tidak tergantung lokasi file css.
const cssUrl=p=>'url("'+new URL(p,document.baseURI).href+'")';
