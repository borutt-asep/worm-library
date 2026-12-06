// Satu tombol di bagian atas untuk ganti tema: Ungu (bawaan, gelap) <-> Putih (terang).
// Tombol hanya berisi ikon tema yang sedang dipakai (bulan = Ungu, matahari = Putih); klik untuk pindah ke tema satunya.
// Pilihan disimpan di localStorage (kunci 'skinlib-theme') dan dipasang lebih awal oleh skrip kecil di <head> index.html.
// Warna tiap tema diatur lewat variabel CSS di css/variables.css (blok :root dan :root[data-theme="light"]).

(function(){
  const KEY='skinlib-theme',root=document.documentElement,btn=$('themeBtn');
  if(!btn)return;
  const ico=$('themeIco');
  const meta=document.querySelector('meta[name="theme-color"]');
  const COL={purple:'#050507',light:'#f6f4fc'};
  let cur='purple';

  function apply(name,save){
    cur=name==='light'?'light':'purple';
    if(cur==='light')root.setAttribute('data-theme','light');else root.removeAttribute('data-theme');
    ico.innerHTML=cur==='light'?'&#9728;':'&#9790;';
    btn.title=btn.ariaLabel='Ganti ke tema '+(cur==='light'?'Ungu':'Putih');
    if(meta)meta.setAttribute('content',COL[cur]);
    if(save){try{localStorage.setItem(KEY,cur)}catch(e){}}
  }

  btn.addEventListener('click',()=>apply(cur==='light'?'purple':'light',true));

  let saved='purple';try{saved=localStorage.getItem(KEY)==='light'?'light':'purple'}catch(e){}
  apply(saved,false);
})();
