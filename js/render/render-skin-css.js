// LEGACY (tidak dipakai lagi): versi lama render cacing pakai elemen <i class="seg"> + CSS background.
// Sekarang cacing digambar di <canvas> (skin-canvas.js). Aman dihapus bersama bagian .seg di css/worm.css
// dan baris '--a' di js/main.js.
const body=s=>Array.from({length:N},(_,j)=>s.b[j%s.b.length]);
const seg=(k,s,j=0)=>`<i class="seg" style="z-index:${20-j};background-size:calc(var(--sz)*${COLS}) auto;background-position:calc(var(--sz)*${-(k%COLS)}) calc(var(--sz)*${-Math.floor(k/COLS)})"></i>`;
