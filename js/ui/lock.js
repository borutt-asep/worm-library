// Kunci tombol game dan tab "Config segmen". Daftar yang dikunci diatur di js/config/config.js (LOCK_CONFIG).
// Tombol terkunci: tidak bisa dipencet, tampil redup dengan ikon gembok. Tab Config terkunci: tidak bisa dibuka.

(function(){
  const C=(typeof LOCK_CONFIG!=='undefined'&&LOCK_CONFIG)||{};
  const games=Array.isArray(C.games)?C.games:[];

  document.querySelectorAll('#games .gm').forEach(b=>{
    if(!games.includes(b.dataset.gm))return;
    b.classList.add('locked');b.setAttribute('aria-disabled','true');
    const k=document.createElement('span');k.className='lk';k.textContent='🔒';b.appendChild(k);
  });

  // fase capture: jalan lebih dulu dari handler setGame di controls.js
  $('games').addEventListener('click',e=>{
    const b=e.target.closest('.gm');
    if(b&&b.classList.contains('locked')){e.stopImmediatePropagation();e.preventDefault()}
  },true);

  const cfg=document.querySelector('details.cfg'),sm=cfg&&cfg.querySelector('summary');
  // Game awal: kalau game bawaan (Wormate) terkunci, buka game pertama yang tidak terkunci
  if(games.includes(game)){
    const first=[...document.querySelectorAll('#games .gm')].find(b=>!games.includes(b.dataset.gm));
    if(first)setGame(first.dataset.gm);
  }

  if(cfg&&C.configTab){
    cfg.classList.add('locked');cfg.open=false;
    const k=document.createElement('span');k.className='lk lk-cfg';k.textContent='🔒';sm.appendChild(k);
    sm.addEventListener('click',e=>e.preventDefault(),true);   // cegah details terbuka
  }
})();
