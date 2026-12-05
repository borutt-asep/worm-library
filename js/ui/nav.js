// Tombol Home & About di bagian atas halaman.
//  Home  : kembali ke tampilan pilih skin (game awal, mode Skin, semua kategori, pencarian kosong) lalu gulir ke atas.
//  About : pindah ke tab About (menggantikan daftar skin, bukan popup): penjelasan, pembuat, dan cacing bergerak.
//          Cacing memakai animasi yang sama dengan Preview skin (js/ui/preview.js), skinnya berganti tiap beberapa detik.
//          Panjang cacing diatur di ABOUT_CONFIG (js/config/config.js): min, max, dan mode.
// Game awal = Wormate; kalau dikunci (LOCK_CONFIG di config.js), game pertama yang tidak terkunci.

(function(){
  const home=$('navHome'),about=$('navAbout'),cv=$('abWorm');
  const isAbout=()=>document.body.classList.contains('about');

  // skin untuk cacing di About: Abstraction, Space, dan Patterned dari Wormate (tile banyak, gambarnya ramai)
  const POOL=G.filter(g=>['Abstraction','Space','Patterned','Striped'].includes(g.name)).flatMap(g=>g.items).filter(s=>s.b.length>=6);
  let pi=Math.floor(Math.random()*Math.max(1,POOL.length)),tm=0;
  // panjang cacing (jumlah segmen) diatur di js/config/config.js -> ABOUT_CONFIG
  const AC=(typeof ABOUT_CONFIG!=='undefined'&&ABOUT_CONFIG)||{};
  const lo=Math.max(2,Math.round(+AC.min||24)),hi=Math.max(lo,Math.round(+AC.max||42));
  const lenOf=s=>{
    if(hi===lo)return lo;
    if(AC.mode==='random')return lo+Math.floor(Math.random()*(hi-lo+1));
    return lo+((((+s.id||0)*2654435761)>>>0)%(hi-lo+1));   // tetap per skin, beda antar skin
  };
  const showWorm=()=>{if(POOL.length){const s=POOL[pi%POOL.length];pvStart(cv,s,{raw:true,n:lenOf(s)})}};
  const nextWorm=()=>{pi++;showWorm()};

  function showAbout(){
    if($('dlg').open)$('dlg').close();
    document.body.classList.add('about');
    about.classList.add('on');home.classList.remove('on');
    scrollTo({top:0});
    requestAnimationFrame(()=>{showWorm();clearInterval(tm);tm=setInterval(nextWorm,4500)});
  }
  function leaveAbout(){
    if(!isAbout())return;
    document.body.classList.remove('about');
    about.classList.remove('on');home.classList.add('on');
    clearInterval(tm);pvStop();
  }

  function goHome(){
    if($('dlg').open)$('dlg').close();
    leaveAbout();
    const btns=[...document.querySelectorAll('#games .gm')],free=btns.filter(b=>!b.classList.contains('locked'));
    const start=(free.find(b=>b.dataset.gm==='wormate')||free[0]||{dataset:{gm:game}}).dataset.gm;
    if(start!==game)setGame(start);   // setGame juga mengatur ulang ke mode Skin
    else setMode('skin');             // game sama: tetap kembali ke mode Skin, semua kategori, pencarian kosong
    scrollTo({top:0,behavior:'smooth'});
  }

  home.onclick=goHome;
  about.onclick=()=>{if(!isAbout())showAbout()};
  $('abBack').onclick=goHome;
  // pilih game dari menu saat di tab About -> kembali ke daftar skin game itu
  $('games').addEventListener('click',e=>{if(e.target.closest('.gm')&&!e.target.closest('.gm').classList.contains('locked'))leaveAbout()});
})();
