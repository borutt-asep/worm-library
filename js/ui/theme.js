// Tombol ganti tema di bagian atas: Ungu (bawaan, gelap) dan Putih (terang).
// Pilihan disimpan di localStorage (kunci 'skinlib-theme') dan dipasang lebih awal oleh skrip kecil di <head> index.html.
// Warna tiap tema diatur lewat variabel CSS di css/variables.css (blok :root dan :root[data-theme="light"]).

(function(){
  const KEY='skinlib-theme',root=document.documentElement,sw=$('themeSw');
  if(!sw)return;
  const meta=document.querySelector('meta[name="theme-color"]');
  const COL={purple:'#050507',light:'#f6f4fc'};

  function apply(name,save){
    const light=name==='light';
    if(light)root.setAttribute('data-theme','light');else root.removeAttribute('data-theme');
    sw.querySelectorAll('button').forEach(b=>{
      const on=b.dataset.theme===(light?'light':'purple');
      b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');
    });
    if(meta)meta.setAttribute('content',light?COL.light:COL.purple);
    if(save){try{localStorage.setItem(KEY,light?'light':'purple')}catch(e){}}
  }

  sw.addEventListener('click',e=>{
    const b=e.target.closest('button[data-theme]');
    if(b)apply(b.dataset.theme,true);
  });

  let saved='purple';try{saved=localStorage.getItem(KEY)==='light'?'light':'purple'}catch(e){}
  apply(saved,false);
})();
