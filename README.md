# Skin Library (Wormate / Timap)

Versi terstruktur dari satu file HTML besar (~15 MB). Fungsinya sama persis, tapi kode, style, data, dan gambar
sekarang terpisah.

## Cara jalan

```bash
node server.js        # atau: npm start   -> buka http://localhost:3000
```
Windows: klik dua kali `start.bat` (otomatis buka browser). Ganti port: `PORT=8080 node server.js`.

> Wajib lewat server (bukan klik dua kali `index.html`). Kalau dibuka dari `file://`, kartu tetap tampil
> tapi export JSON gagal karena browser memblokir canvas yang membaca gambar dari file lokal.
> Tanpa Node: `python -m http.server 3000` di folder ini juga bisa.

## Struktur

```
skin-library/
├─ index.html                 kerangka halaman + urutan load script
├─ server.js / start.bat      server statis kecil (tanpa dependency)
├─ css/
│  ├─ variables.css           warna & tema light/dark
│  ├─ base.css                reset, body, judul, section
│  ├─ layout.css              header, bar sticky, search, pills, tab mode, config, nav game
│  ├─ cards.css               grid & kartu skin/kepala, tag, set varian
│  ├─ worm.css                canvas .worm dan segmen .seg
│  └─ dialog.css              dialog detail, toast, preview, tombol aksi
├─ js/
│  ├─ data/                   DATA SAJA (tanpa logika)
│  │  ├─ wormate-skins.js        G, COLS, T
│  │  ├─ wormate-heads.js        HG, COLS2
│  │  ├─ wormate-head-registry.js HREG
│  │  ├─ timap-skins.js          GT
│  │  ├─ timap-heads.js          HGT, R2T
│  │  ├─ timap-head-registry.js  HREGT
│  │  └─ skins-w2025 / w2024 / w2024v2 / w2024v3 / w2022 / w2021.js
│  ├─ config/
│  │  ├─ assets.js            path atlas gambar, TM_ATLASES, GATL
│  │  └─ games.js             SKG (daftar game Wormate 2024/2022/2021)
│  ├─ core/
│  │  ├─ dom.js               $ dan toast
│  │  ├─ state.js             game, mode, cur, term + LST/HGL/HRL
│  │  ├─ format.js            nameOf, price, hpos, hsort, tsrc, segN
│  │  └─ atlas-loader.js      loadAtlas, loadAtlas2, loadA2, loadTM
│  ├─ render/
│  │  ├─ render.js            render() + pills()
│  │  ├─ render-skin.js       kartu skin (HTML)
│  │  ├─ skin-canvas.js       gambar cacing di <canvas> (drawOne/drawAll)
│  │  ├─ render-head.js       kartu kepala + grup varian warna
│  │  └─ render-skin-css.js   LEGACY, tidak dipakai (boleh dihapus)
│  ├─ export/
│  │  ├─ export-skin.js       buildJson (skin -> JSON + PNG)
│  │  ├─ export-head.js       headGeom, buildHeadJson
│  │  └─ save.js              tombol Download / Salin JSON
│  ├─ ui/
│  │  ├─ modal.js             dialog detail skin & kepala
│  │  ├─ games.js             setGame, setMode, teks subjudul
│  │  └─ controls.js          semua event listener + config segmen
│  └─ main.js                 start aplikasi
└─ assets/atlas/*.webp        gambar sprite (dulu base64 di dalam HTML)
```

Semua script biasa (bukan ES module), dimuat berurutan di `index.html`:
data -> config -> core -> render -> export -> ui -> main. Urutan itu penting karena antar file berbagi variabel global.

## Mau menambah / mengubah

- **Skin baru di game yang ada**: edit file di `js/data/`.
- **Game baru (skin saja)**: buat `js/data/skins-xxx.js`, tambah atlas di `config/assets.js` (`TM_ATLASES` + `GATL`),
  tambah entri di `config/games.js` (`SKG`), tambah tombol `.gm` di `index.html`.
- **Tampilan kartu**: `render/render-skin.js` (skin) atau `render/render-head.js` (kepala) + `css/cards.css`.
- **Format JSON export**: `export/export-skin.js` atau `export/export-head.js`.

## Catatan

- `render/render-skin-css.js`, rule `.seg` di `css/worm.css`, dan baris `--a` di `js/main.js` sisa cara lama
  (cacing dari elemen `<i class="seg">`). Sekarang tidak dipakai, aman dihapus bersama-sama.
- `js/export/save.js` masih memanggil `claude.use('downloads')` (sisa dari runtime Claude). Di luar Claude dia
  otomatis gagal senyap dan pindah ke download biasa, jadi tidak perlu diubah.

## Tema Premium Black (update tampilan)

Tampilan dirombak jadi tema hitam premium dengan animasi. Logika aplikasi (data, export JSON, atlas) **tidak berubah**.

- `css/variables.css`  token warna (hitam #050507, aksen pink -> ungu), easing, radius.
- `css/base.css`  latar aurora bergerak + grid halus, hero header (teks gradien berkilau), progress scroll, `prefers-reduced-motion`.
- `css/layout.css`  nav game berkilau, bar sticky kaca (blur), search dengan ikon & glow fokus, pills gradien, tab mode, tombol ke atas.
- `css/cards.css`  kartu kaca, masuk berjenjang, sorotan mengikuti kursor, glow sesuai warna skin, tag berwarna.
- `css/dialog.css`  dialog kaca + animasi buka, toast kaca.
- `js/render/skin-canvas.js`  cacing bergelombang saat kartu di-hover (`wiggleStart/wiggleStop`), otomatis mati bila reduced-motion.
- `js/render/render-skin.js` & `render-head.js`  tiap kartu punya `--gl` (warna glow dari data skin / warna kepala).
- `js/ui/controls.js`  sorotan kursor, hover cacing, tombol kembali ke atas.
- Font Inter + Sora dari Google Fonts (opsional; offline otomatis pakai font sistem).

## Wormate 2025 (registry rev 100602)

- `js/data/skins-w2025.js`  `GW25`: 194 skin di 9 kategori (termasuk Christmas), 114 di antaranya punya nama (mis. nama negara).
- `assets/atlas/w2025-skins.webp`  1562 tile 64px hasil repack dari `100602_skins.png`, urutan sesuai kemunculan pertama (atlas indeks 7).
- Warna glow dihitung dari rata-rata sprite glow (berbobot alpha, dibulatkan ke kelipatan 4); cara ini cocok 100% dengan data Wormate 2024 yang sudah ada.
- Urutan tombol: Timap, Wormate (skin + kepala), Wormate 2025, 2024, 2024 v2, 2024 v3, 2022, 2021.

## Performa & glow (update)

- Lag diperbaiki: efek berat dibuang (blur besar di latar, `backdrop-filter`, animasi kilau/shimmer/pulse yang memicu repaint terus-menerus, `drop-shadow` di tiap canvas). Hasil ukur: idle ~13 fps -> 60 fps, beban load 1,65 s -> 0,54 s.
- Latar sekarang statis. Hanya 14 kartu pertama yang dianimasikan masuk; sorotan kursor hanya dibuat saat hover; pencarian ditunda 140 ms.
- **Glow pinggiran cacing**: digambar di canvas (`js/render/skin-canvas.js`), warna tiap segmen dari data glow skin (`s.g`). Bisa dimatikan lewat checkbox "Glow" di Config segmen.
- **Animasi gerak cacing dimatikan dulu.** Kodenya masih ada; aktifkan nanti dengan mengubah `WORM_ANIM=false` menjadi `true` di `js/render/skin-canvas.js`.

## Wormate 2020 (registry rev 71100)

- `js/data/skins-w2020.js`  `GW20`: 121 skin di 8 kategori (Simple 4, Striped 10, Patterned 15, Flags 51, Abstraction 8, Treats 10, Spring 14, Space 9).
- `assets/atlas/w2020-skins.webp`  656 tile 64px hasil repack dari `70000_skins.png` (atlas indeks 8). Warna glow diambil dari `colorDict` registry; untuk 114 ID yang juga ada di Wormate 2021, glow dan harganya identik.
- Tombol **Wormate 2020** ada paling bawah (setelah Wormate 2021).

## Wormate 2020 v2 (registry rev 74000)

- `js/data/skins-w2020v2.js`  `GW20V2`: 141 skin di 9 kategori (Halloween 12 skin baru, Spring 7, Flags 66, dst).
- `assets/atlas/w2020v2-skins.webp`  tile 64px hasil repack dari `74000_skins.png` (atlas indeks 9).
- Tombol **Wormate 2020 v2** ada paling bawah (setelah Wormate 2020).

## Wormate 2016 (game.js lama, versi 10000)

- Versi lama tidak pakai JSON registry; datanya ada di objek `segmentDict` di dalam `game.js` (35 skin, id 0-34, tanpa nama dan harga). Dikelompokkan sendiri: Striped 0-14, Patterned 15-31, Christmas 32-34.
- `js/data/skins-w2016.js`  `GW16`. `assets/atlas/w2016-skins.webp`  164 tile 64px dari atlas `T0` (atlas indeks 10).
- Tombol **Wormate 2016** ada paling bawah (setelah Wormate 2020 v2).

## Wormate 2023 (registry rev 80000)

- `js/data/skins-w2023.js`  `GW23`: 140 skin di 9 kategori (termasuk Valentine's Day 6 skin baru). ID 125 ada di daftar Flags tapi tidak punya definisi di registry, jadi dilewati.
- `assets/atlas/w2023-skins.webp`  tile 64px hasil repack dari `80000_skins.png` (atlas indeks 11).
- Tombol **Wormate 2023** ada tepat di bawah Wormate 2024 v3 (sebelum Wormate 2022).

## Batas 9 tile per skin

- Skin yang punya lebih dari 9 tile (mis. 12) dipadatkan jadi 9 tile di kartu, dialog, dan export JSON (`len`, gambar PNG, dan `glow` ikut 9). Ukuran gambar per tile tidak berubah.
- Tiap tile skin adalah "jendela" bulat dari satu gambar panjang yang bergeser T/4 px per tile. Mode `'refit'` (bawaan) menyusun ulang gambar panjang itu dari rata-rata semua tile yang menutup titik yang sama (tanpa garis sambungan), merapatkannya agar muat di 9 tile, lalu memotong ulang jadi 9 tile bulat dengan mask bulat dan redup tepi (rim) yang sama seperti tile asli. Seluruh gambar tetap ada, tidak dobel.
- Skin yang tile-nya berdiri sendiri (mis. selang-seling warna) otomatis memakai `'pick'`: 9 tile asli yang tersebar merata tanpa diubah.
- Kartu skin yang dipadatkan digambar persis 9 segmen (tidak diulang sampai 14), jadi tidak ada sisa potongan di ekor.
- Diatur di `js/config/config.js` (`TILE_CONFIG`: `max`, `mode`). Logika di `js/core/format.js` (`fit()`, `refitTiles()`). Data di `js/data/` tidak diubah.

## Kunci tombol game

- Diatur HANYA lewat `js/config/config.js` (`LOCK_CONFIG`), tidak ada pengaturan di halaman, jadi pengunjung tidak bisa mengubahnya.
- `games:['w24','timap']` = tombol game itu terkunci (tidak bisa dipencet, tampil redup + gembok). `configTab:true` = tab Config segmen tidak bisa dibuka.
- Kalau Wormate (game awal) dikunci, saat web dibuka langsung masuk ke game pertama yang tidak terkunci.
- Kode: `js/ui/lock.js` + blok "Kunci tombol game" di akhir `css/layout.css`.

## Preview tile / Preview skin (dialog detail skin)

- Dialog skin punya 2 tombol: **Preview tile** (strip tile hasil export, bawaan) dan **Preview skin** (cacing bergerak).
- Gerak cacing memakai rumus dari kode game (layar pilih skin): gelombang `p = cos(u/12*PI - waktu/200) * (1 - 16^(-u/12))`, jarak segmen 0.5*vj, tile diputar mengikuti sudut segmen. Kode: `js/ui/preview.js`.

## Mata + mulut asli game

- Kartu skin dan Preview skin memakai mata + mulut asli game (atlas kepala), bukan gambaran buatan lagi. Susunan: layer sprite di pusat segmen kepala, ukuran = diameter tile, berputar mengikuti sudut kepala, mata dulu lalu mulut di atasnya; posisi/ukuran sprite dari registry kepala (px/py). Kode: `js/render/face.js`.
- Sama untuk SEMUA game (Timap juga): selalu atlas kepala Wormate. Item diatur di `js/config/config.js` (`FACE_CONFIG`: `eyes`, `mouth`; `null` = mata #0 dan mulut #0). Centang "Mata" di Config segmen untuk menampilkan/menyembunyikan.
