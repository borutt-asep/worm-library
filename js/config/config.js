// KONFIGURASI KUNCI (hanya bisa diubah lewat file ini, pengunjung tidak bisa mengubahnya dari halaman).
// Ubah, simpan, lalu refresh halaman.

const LOCK_CONFIG={
  // Tombol game yang dikunci (tidak bisa dipencet). Tulis id-nya di dalam [ ].
  // Daftar id:
  //   'timap'  'wormate'  'w25'  'w24'  'w24v2'  'w24v3'  'w23'  'w22'  'w21'  'w20'  'w20v2'  'w16'
  // Contoh: games:['w24','w22','timap'],
  games:[],

  // true = tab "Config segmen" dikunci (tidak bisa dibuka)
  configTab:false
};

// KONFIGURASI TILE per skin.
const TILE_CONFIG={
  // Jumlah tile maksimal per skin. Skin yang lebih panjang (mis. 12) dipadatkan jadi segini, ukuran tile tidak berubah.
  max:9,

  // 'refit' = gambar panjang skin disusun ulang utuh lalu dipotong ulang jadi 9 tile bulat (tidak ada yang terpotong,
  //           tidak dobel/transparan). Skin yang tiap tilenya berdiri sendiri otomatis pakai 'pick'. (bawaan)
  // 'pick'  = semua skin: pilih tile asli yang tersebar merata tanpa diubah (sebagian tile terlewat).
  mode:'refit',

  // Potong tile polos: seberapa dekat potongannya ke tengah bulatan, dalam px (untuk tile 64 px). Bisa juga diubah lewat
  // slider "Potong tile" di tab Config segmen (nilai di sini = nilai awal / setelah Reset).
  //   0  = tanpa potong, tile persis seperti di atlas (garis oranye/hijau dari tile tetangga akan terlihat)
  //   12 = bawaan, membuang seluruh sisa warna tetangga
  //   makin besar = potong makin ke tengah (maks. 24). Hanya tile warna polos; tile bercorak tidak pernah dipotong.
  crop:0.5
};

// KONFIGURASI MATA + MULUT cacing di kartu & Preview skin (diambil dari atlas kepala game).
// Isi dengan id item kepala Wormate (lihat nomor "#id" di tab Kepala). null = mata #0 dan mulut #0. Berlaku untuk semua game.
const FACE_CONFIG={
  eyes:null,
  mouth:null
};

// KONFIGURASI PANJANG CACING di banner tab About (cacing bergerak di atas background heksagon).
// Satuan = jumlah segmen (1 segmen = 1 bulatan tile). Ubah, simpan, lalu refresh halaman.
const ABOUT_CONFIG={
  // Panjang terpendek dan terpanjang. Tiap skin dapat panjang di antara dua angka ini.
  //   Mau semua cacing panjangnya sama persis: isi min dan max dengan angka yang sama (mis. 30 dan 30).
  //   Cacing otomatis dipotong kalau lebih lebar dari banner (di HP angkanya jadi lebih kecil sendiri).
  min:150,
  max:150,

  // 'skin'   = tiap skin punya panjang sendiri yang tetap (skin yang sama selalu sama panjang, antar skin beda)
  // 'random' = panjang diacak tiap kali cacing ditampilkan
  mode:'skin'
};
