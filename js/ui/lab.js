// Skin Lab: pembuat skin. Gambar -> N tile bulat yang saling tumpang tindih (75%, sama seperti cacing di game) -> JSON skin.
//
//  Cara kerja
//   - Bingkai editor berbanding (N+3):4. Tile ke-i adalah kotak (tinggi bingkai) yang digeser 1/4 lebarnya per tile,
//     jadi N tile menutup bingkai persis dan gambarnya tersambung antar segmen cacing.
//   - Tiap tile dipotong bulat dan disimpan 128x128 px (sama dengan tile hasil export library).
//   - JSON: {len, glow:[warna glow (angka RGB)], file:"data:image/png;base64,..."}, urutan tile: kepala dulu
//     (bisa diubah di panel: kepala di sisi kanan gambar, atau urutan file ekor dulu).
// Fungsi publik: labInit() dan labStop() (dipanggil dari js/ui/nav.js saat tab Skin Lab dibuka / ditutup).

(function(){
  const PAL=['#ff8ef5','#ffffff','#0049c0','#77b9e7','#18d2f2','#71e7d9','#e77279','#e7876f','#ff6944','#e7cb80','#26c6da','#fedeb5','#83c13b','#000000','#fc714a','#606060','#3196f0','#feec64','#f44336','#7042ba','#fca637','#31a79b','#22a8f5','#58c4f5','#ec4243','#8760c7'];
  const L={img:null,fname:'',n:4,sc:1,rot:0,fx:1,fy:1,ox:0,oy:0,
           shape:'circle',bg:'',headRight:true,wear:{hat:null,eyes:0,mouth:0,glasses:null},wearTab:'hat',bx:0,by:0,bh:1,mv:false,anim:true,pvT:0,pvLast:0,pvLong:false,tailFirst:false,layout:'h',eyes:true,
           glow:[],auto:true,rz:null,sel:0,tiles:[],raf:0,pvraf:0,dirty:true,ready:false};

  const $c=()=>$('labCv');
  const HND=[[-1,-1],[1,-1],[1,1],[-1,1],[0,-1],[1,0],[0,1],[-1,0]];   // sudut dulu, lalu tengah sisi
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

  /* ---------- geometri bingkai (satuan: piksel CSS kanvas) ---------- */
  // Gambar tidak bisa diseret. Bingkai crop (di layar) bisa digeser dan diubah ukurannya lewat pegangan; scroll mengubah ukuran GAMBAR.
  //   L.bx/L.by : pusat bingkai relatif ke tengah kanvas (px)      L.bh : tinggi bingkai (pecahan dari tinggi maksimum)
  //   L.sc/L.ox/L.oy : skala & posisi gambar terhadap bingkai dalam satuan S (S = tinggi bingkai), dipakai juga oleh buildTiles
  const PADV=14;
  const asp=()=>(L.n+3)/4;
  const fhMax=(cw,ch)=>Math.max(40,Math.min(ch-2*PADV,(cw-2*PADV)/asp()));
  function geo(cw,ch){
    const fhm=fhMax(cw,ch),fh=L.bh*fhm,a=asp(),X=cw/2+L.bx,Y=ch/2+L.by;
    return{f:{x:X-fh*a/2,y:Y-fh/2,w:fh*a,h:fh,S:fh},ic:[X,Y],u:fh,fhm,fixed:false};
  }
  function bbox(){   // kotak pembatas gambar yang sudah diputar, dalam satuan S
    const t=L.rot*Math.PI/180,c=Math.abs(Math.cos(t)),s=Math.abs(Math.sin(t)),w=L.img.naturalWidth*L.sc,h=L.img.naturalHeight*L.sc;
    return{w:w*c+h*s,h:w*s+h*c};
  }
  function coverSc(){   // skala saat gambar tepat menutupi bingkai (sama dengan Auto Fit)
    const a=asp(),t=L.rot*Math.PI/180,c=Math.abs(Math.cos(t)),s=Math.abs(Math.sin(t));
    return Math.max((a*c+s)/L.img.naturalWidth,(a*s+c)/L.img.naturalHeight);
  }
  const scLimits=()=>{const mn=coverSc();return[mn*.1,Math.max(mn,1/32)]};   // gambar boleh dikecilkan sampai 10% ukuran pas; terbesar: bingkai 32 px gambar
  // Jepit pusat bingkai (satuan S, relatif pusat gambar) agar bingkai setinggi h berada di dalam gambar (benar juga saat gambar diputar).
  // Sumbu yang gambarnya tidak lebih besar dari bingkai dikunci di tengah. ok=true bila bingkai memang sudah di dalam gambar.
  function fitCenter(cx,cy,sc,h){
    const t=L.rot*Math.PI/180,co=Math.cos(t),si=Math.sin(t),ac=Math.abs(co),as=Math.abs(si),a=asp(),
          W=L.img.naturalWidth*sc,H=L.img.naturalHeight*sc,ex=h*(a*ac+as)/2,ey=h*(a*as+ac)/2,
          lx=cx*co+cy*si,ly=-cx*si+cy*co,mx=Math.max(0,W/2-ex),my=Math.max(0,H/2-ey),
          nx=clamp(lx,-mx,mx),ny=clamp(ly,-my,my);
    return{x:nx*co-ny*si,y:nx*si+ny*co,ok:W>=2*ex-1e-9&&H>=2*ey-1e-9&&Math.abs(lx)<=mx+1e-9&&Math.abs(ly)<=my+1e-9};
  }
  // Rapikan semua batas: skala gambar, ukuran bingkai, bingkai di dalam gambar, bingkai di dalam kanvas.
  // fixIC=true: gambar diam di layar (saat bingkai digeser/diubah ukurannya), bingkai yang berhenti di tepi.
  // fixIC=false: bingkai diam di layar, gambar yang menyesuaikan (saat zoom/putar).
  function settle(fixIC){
    const cv=$c(),cw=cv.clientWidth,ch=cv.clientHeight;if(!L.img||!cw)return;
    const [mn,mx]=scLimits();L.sc=clamp(L.sc,mn,mx);
    const fhm=fhMax(cw,ch);L.bh=clamp(L.bh,Math.min(1,24/fhm),1);
    const fh=L.bh*fhm,hw=fh*asp()/2,hh=fh/2,icx=cw/2+L.bx+L.ox*fh,icy=ch/2+L.by+L.oy*fh;   // pusat gambar di layar
    for(let k=0;k<3;k++){
      const r=fitCenter(-L.ox,-L.oy,L.sc,1);L.ox=-r.x;L.oy=-r.y;
      if(fixIC){L.bx=icx-cw/2-L.ox*fh;L.by=icy-ch/2-L.oy*fh}
      const X=clamp(cw/2+L.bx,PADV+hw,Math.max(PADV+hw,cw-PADV-hw)),Y=clamp(ch/2+L.by,PADV+hh,Math.max(PADV+hh,ch-PADV-hh));
      L.bx=X-cw/2;L.by=Y-ch/2;
      if(fixIC){L.ox=(icx-X)/fh;L.oy=(icy-Y)/fh}
    }
  }
  function zoomBy(k){   // ubah ukuran gambar di sekitar pusat bingkai (bingkai tetap)
    if(!L.img)return;
    const [mn,mx]=scLimits(),o=L.sc;L.sc=clamp(L.sc*k,mn,mx);const r=L.sc/o;L.ox*=r;L.oy*=r;change();
  }

  /* ---------- transformasi gambar ---------- */
  // sc = tinggi gambar (piksel gambar -> satuan S). Offset ox/oy dalam satuan S dari pusat bingkai.
  function autoFit(){   // gambar menutupi bingkai, dan seluruh gambar muat di kanvas
    if(!L.img)return;
    L.sc=coverSc();L.ox=L.oy=L.bx=L.by=0;L.bh=1;
    const cv=$c(),cw=cv.clientWidth,ch=cv.clientHeight;
    if(cw){const b=bbox(),fhm=fhMax(cw,ch);L.bh=clamp(Math.min(fhm,(cw-2*PADV)/b.w,(ch-2*PADV)/b.h)/fhm,.05,1)}
  }
  function resetAll(){L.rot=0;L.fx=L.fy=1;$('labRot').value=0;autoFit();change()}
  function applyTf(c,cx,cy,u,fixed){
    if(fixed)c.translate(cx,cy);else c.translate(cx+L.ox*u,cy+L.oy*u);c.rotate(L.rot*Math.PI/180);c.scale(L.fx*L.sc*u,L.fy*L.sc*u);
  }

  /* ---------- gambar editor ---------- */
  function checker(c,f){
    const k=12;c.save();c.beginPath();c.rect(f.x,f.y,f.w,f.h);c.clip();
    for(let y=0;y*k<f.h;y++)for(let x=0;x*k<f.w;x++){c.fillStyle=(x+y)%2?'#2b2b34':'#23232b';c.fillRect(f.x+x*k,f.y+y*k,k,k)}
    c.restore();
  }
  function drawEditor(){
    const cv=$c();if(!cv)return;
    const dpr=Math.min(2,window.devicePixelRatio||1),cw=cv.clientWidth,ch=cv.clientHeight;
    if(!cw)return;
    if(cv.width!==Math.round(cw*dpr)||cv.height!==Math.round(ch*dpr)){cv.width=Math.round(cw*dpr);cv.height=Math.round(ch*dpr)}
    const c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.imageSmoothingQuality='high';
    c.fillStyle='#14141a';c.fillRect(0,0,cw,ch);
    const g=geo(cw,ch),f=g.f,cx=g.ic[0],cy=g.ic[1],fy=f.y+f.h/2;
    checker(c,f);
    if(L.img){
      c.save();c.globalAlpha=.32;applyTf(c,cx,cy,f.S,g.fixed);c.drawImage(L.img,-L.img.naturalWidth/2,-L.img.naturalHeight/2);c.restore();   // gambar penuh, redup
      c.save();c.beginPath();c.rect(f.x,f.y,f.w,f.h);c.clip();
      applyTf(c,cx,cy,f.S,g.fixed);c.drawImage(L.img,-L.img.naturalWidth/2,-L.img.naturalHeight/2);c.restore();                              // bagian di dalam bingkai
    }else{
      c.fillStyle='rgba(255,255,255,.55)';c.font='600 15px Inter,sans-serif';c.textAlign='center';
      c.fillText('Seret gambar ke sini, tempel (Ctrl+V), atau klik Upload',cw/2,ch/2-6);
      c.font='400 12.5px Inter,sans-serif';c.fillStyle='rgba(255,255,255,.4)';c.fillText('Gambar panjang (mis. lebar 4x tinggi) cocok untuk skin banyak tile',cw/2,ch/2+16);
    }
    // bingkai
    c.lineWidth=1.5;c.strokeStyle='rgba(255,255,255,.85)';c.strokeRect(f.x+.5,f.y+.5,f.w-1,f.h-1);
    // lingkaran tile
    for(let i=0;i<L.n;i++){
      const x=f.x+f.S/2+i*f.S/4,sel=i===L.sel;
      c.beginPath();c.arc(x,fy,f.S/2-.5,0,Math.PI*2);
      c.lineWidth=sel?2.2:1;c.strokeStyle=sel?'#ff4f8b':(i%2?'rgba(255,255,255,.42)':'rgba(139,92,246,.75)');
      c.setLineDash(sel?[]:[5,4]);c.stroke();c.setLineDash([]);
    }
    // kisi sepertiga, tanda pusat, dan titik pegangan (hanya saat bingkai yang digeser)
    if(L.img){
      c.save();c.beginPath();c.rect(f.x,f.y,f.w,f.h);c.clip();
      c.lineWidth=1;c.strokeStyle='rgba(255,255,255,.22)';c.setLineDash([3,4]);c.beginPath();
      for(let k=1;k<3;k++){c.moveTo(f.x+f.w*k/3,f.y);c.lineTo(f.x+f.w*k/3,f.y+f.h);c.moveTo(f.x,f.y+f.h*k/3);c.lineTo(f.x+f.w,f.y+f.h*k/3)}
      c.stroke();c.setLineDash([]);
      const mx=f.x+f.w/2;c.strokeStyle='rgba(255,255,255,.55)';c.beginPath();c.moveTo(mx-5,fy);c.lineTo(mx+5,fy);c.moveTo(mx,fy-5);c.lineTo(mx,fy+5);c.stroke();
      c.restore();
      HND.forEach(([a,b])=>{const x=f.x+f.w/2+a*f.w/2,y=fy+b*f.h/2;c.fillStyle='#3b9bff';c.strokeStyle='#0b1b33';c.lineWidth=1;c.beginPath();c.rect(x-4.5,y-4.5,9,9);c.fill();c.stroke()});
    }
    // label kepala
    const hx=L.headRight?f.x+f.w-16:f.x+16;
    c.font='700 11px Inter,sans-serif';c.textAlign=L.headRight?'right':'left';
    c.fillStyle='rgba(0,0,0,.6)';c.fillText('KEPALA',hx+1,f.y+f.h-13);c.fillStyle='#fff';c.fillText('KEPALA',hx,f.y+f.h-14);
  }

  /* ---------- bangun tile ---------- */
  function buildTiles(){
    if(!L.img){L.tiles=[];return}
    const n=L.n,sw=32*(n+3),strip=document.createElement('canvas');strip.width=sw;strip.height=128;
    const c=strip.getContext('2d');c.imageSmoothingQuality='high';
    c.save();applyTf(c,sw/2,64,128);c.drawImage(L.img,-L.img.naturalWidth/2,-L.img.naturalHeight/2);c.restore();
    L.tiles=[];
    for(let i=0;i<n;i++){
      const t=document.createElement('canvas');t.width=t.height=128;
      const tc=t.getContext('2d');tc.imageSmoothingQuality='high';
      tc.save();tc.beginPath();
      if(L.shape==='circle')tc.arc(64,64,64,0,Math.PI*2);else tc.rect(0,0,128,128);
      tc.clip();
      if(L.bg){tc.fillStyle=L.bg;tc.fillRect(0,0,128,128)}
      tc.drawImage(strip,i*32,0,128,128,0,0,128,128);
      tc.restore();
      L.tiles.push(t);
    }
    if(L.auto)autoGlow();
  }
  // warna glow otomatis: rata-rata warna tile, dibuat lebih hidup
  function autoGlow(){
    const g=[];
    L.tiles.forEach(t=>{
      const s=document.createElement('canvas');s.width=s.height=16;const x=s.getContext('2d');x.drawImage(t,0,0,16,16);
      const d=x.getImageData(0,0,16,16).data;let r=0,gg=0,b=0,a=0;
      for(let i=0;i<d.length;i+=4){const w=d[i+3]/255;r+=d[i]*w;gg+=d[i+1]*w;b+=d[i+2]*w;a+=w}
      g.push(a?vivid(r/a,gg/a,b/a):'#ffffff');
    });
    L.glow=g;syncGlowUI();
  }
  function vivid(r,g,b){
    r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let h=0,s=0,l=(mx+mn)/2;
    if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);
      h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h/=6}
    s=Math.min(1,s*1.25+.1);l=clamp(l,.45,.62);
    const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q,f=t=>{t=(t+1)%1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p};
    const hx=v=>Math.round(v*255).toString(16).padStart(2,'0');
    return'#'+hx(f(h+1/3))+hx(f(h))+hx(f(h-1/3));
  }

  /* ---------- UI: tile, glow, hasil ---------- */
  function orderIdx(){   // indeks tile (posisi di gambar) mulai dari kepala
    const a=[...Array(L.n).keys()];return L.headRight?a.reverse():a;
  }
  function syncGlowUI(){
    const box=$('labGlow');
    while(L.glow.length<L.n)L.glow.push(PAL[L.glow.length%PAL.length]);
    L.glow.length=L.n;
    if(box.childElementCount!==L.n){
      box.innerHTML='';
      for(let i=0;i<L.n;i++){
        const w=document.createElement('label');w.className='lbchip';w.dataset.i=i;
        w.innerHTML='<span class="lbt"></span><input type="color" aria-label="Warna glow tile '+(i+1)+'"><b></b>';
        w.querySelector('input').oninput=e=>{L.glow[i]=e.target.value;L.auto=false;$('labAuto').checked=false;L.sel=i;paintGlow();refreshOut()};
        w.onclick=()=>{L.sel=i;paintGlow();drawEditor()};
        box.appendChild(w);
      }
    }
    paintGlow();
  }
  function paintGlow(){
    const hd=orderIdx()[0];
    [...$('labGlow').children].forEach((w,i)=>{
      w.classList.toggle('on',i===L.sel);
      w.querySelector('input').value=L.glow[i];
      w.querySelector('.lbt').style.background=L.glow[i];
      w.querySelector('b').textContent=i===hd?'Kepala':'Tile '+(i+1);
    });
  }
  function thumbs(){
    const box=$('labTiles');box.innerHTML='';
    L.tiles.forEach((t,i)=>{const im=document.createElement('canvas');im.width=im.height=128;im.getContext('2d').drawImage(t,0,0);im.className='lbth'+(i===L.sel?' on':'');im.title='Tile '+(i+1);im.onclick=()=>{L.sel=i;paintGlow();thumbs();drawEditor()};box.appendChild(im)});
  }
  const ints=()=>orderIdx().map(i=>parseInt(L.glow[i].slice(1),16));
  function exportTiles(){let a=orderIdx().map(i=>L.tiles[i]);if(L.tailFirst)a=a.reverse();return a}
  function exportGlow(){let a=ints();if(L.tailFirst)a=a.reverse();return a}
  function buildJson(){
    const a=exportTiles(),n=a.length,h=L.layout==='h',cv=document.createElement('canvas');
    cv.width=h?128*n:128;cv.height=h?128:128*n;const c=cv.getContext('2d');
    a.forEach((t,i)=>c.drawImage(t,h?i*128:0,h?0:i*128));
    return JSON.stringify({len:n,glow:exportGlow(),file:cv.toDataURL('image/png')});
  }
  function refreshOut(){
    const has=!!L.tiles.length;
    ['labDl','labCp','labPng'].forEach(id=>$(id).disabled=!has);
    $('labInfo').textContent=has?L.n+' tile, '+(L.n===1?'1 segmen':'ukuran bingkai '+(L.n+3)+':4')+', tile 128x128 px'+(L.shape==='circle'?' (bulat)':' (persegi)'):'Belum ada gambar.';
  }
  function change(){
    settle(false);L.dirty=true;
    cancelAnimationFrame(L.raf);
    L.raf=requestAnimationFrame(()=>{
      if(L.dirty){L.dirty=false;buildTiles();syncGlowUI();thumbs();refreshOut()}
      drawEditor();
    });
    drawEditor();
  }

  /* ---------- wear: topi, mata, mulut, kacamata (hanya untuk preview; JSON game tidak memuatnya) ---------- */
  const WEAR=[['hat','Topi'],['eyes','Mata'],['mouth','Mulut'],['glasses','Kacamata']];
  const wearItems=cat=>((typeof HG!=='undefined'&&HG.find(g=>g.id===cat))||{items:[]}).items;
  function wearDefaults(){
    const C=(typeof FACE_CONFIG!=='undefined'&&FACE_CONFIG)||{};
    L.wear={hat:null,eyes:C.eyes!=null?C.eyes:0,mouth:C.mouth!=null?C.mouth:0,glasses:null};
  }
  function wearThumb(cat,it){   // gambar kecil item dari atlas kepala
    const cv=document.createElement('canvas');cv.width=cv.height=96;
    if(typeof FACE!=='undefined'&&FACE.img){
      const c=cv.getContext('2d');
      c.drawImage(FACE.img,(it.x%COLS2)*128,Math.floor(it.x/COLS2)*128,128,128,0,0,96,96);
    }
    return cv;
  }
  function paintWear(){
    const tabs=$('labWTabs'),grid=$('labWGrid');if(!tabs||!grid)return;
    tabs.innerHTML='';
    WEAR.forEach(([k,nm])=>{
      const b=document.createElement('button');b.type='button';b.className='lbb'+(k===L.wearTab?' pri':'');
      b.textContent=nm+(L.wear[k]!==null?' #'+L.wear[k]:'');
      b.onclick=()=>{L.wearTab=k;paintWear()};tabs.appendChild(b);
    });
    grid.innerHTML='';
    const cat=L.wearTab,none=document.createElement('button');
    none.type='button';none.className='lbwi none'+(L.wear[cat]===null?' on':'');none.textContent='Tanpa';
    none.onclick=()=>{L.wear[cat]=null;paintWear()};grid.appendChild(none);
    wearItems(cat).forEach(it=>{
      const b=document.createElement('button');b.type='button';b.className='lbwi'+(L.wear[cat]===it.id?' on':'');
      b.title='#'+it.id+(it.t?' · '+it.t:'');b.setAttribute('aria-label',WEAR.find(w=>w[0]===cat)[1]+' #'+it.id);
      b.appendChild(wearThumb(cat,it));b.onclick=()=>{L.wear[cat]=it.id;paintWear()};grid.appendChild(b);
    });
    if(!(typeof FACE!=='undefined'&&FACE.img)&&typeof faceLoad==='function'&&!L.wearWait){   // atlas belum siap: gambar ulang setelah dimuat
      L.wearWait=true;faceLoad().then(()=>{L.wearWait=false;paintWear()},()=>{L.wearWait=false});
    }
  }
  function drawWear(c,x,y,D,ang){   // urutan layer: mata, mulut, kacamata, topi; pusat = segmen kepala, ikut sudut kepala
    if(!(typeof FACE!=='undefined'&&FACE.img&&typeof faceGeom==='function'))return;
    c.save();c.translate(x,y);if(ang)c.rotate(ang);
    for(const cat of ['eyes','mouth','glasses','hat']){
      const id=L.wear[cat];if(id===null)continue;
      const it=wearItems(cat).find(s=>s.id===id),gm=it&&faceGeom(cat,id);if(!gm)continue;
      const sz=D/gm.s,ox=(gm.cx-64)/128*D,oy=(gm.cy-64)/128*D;
      c.drawImage(FACE.img,(it.x%COLS2)*128,Math.floor(it.x/COLS2)*128,128,128,ox-sz/2,oy-sz/2,sz,sz);
    }
    c.restore();
  }

  /* ---------- preview cacing (gerak sama seperti preview skin library) ---------- */
  function pvFrame(){
    const cv=$('labPv');if(!cv||!cv.isConnected||!document.body.classList.contains('lab')){L.pvraf=0;return}
    const dpr=Math.min(2,window.devicePixelRatio||1),W=cv.clientWidth||520,H=cv.clientHeight||150;
    if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
    const c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.imageSmoothingQuality='medium';
    if(L.tiles.length&&L.tiles.length===L.n&&L.glow.length===L.n){
      const idx=orderIdx(),vj=H/4,D=2*vj,mMax=Math.max(2,Math.min(30,Math.floor((W-1.3*D)/(.5*vj))+1)),
        m=L.pvLong?mMax:Math.max(1,Math.min(L.n,mMax)),   // pas = N segmen -> gambar tampil utuh satu kali, tanpa ulangan
        headX=W-.5*(W-.5*vj*(m-1)),PI=Math.PI,now=Date.now();
      if(L.anim)L.pvT+=(now-(L.pvLast||now))/200;L.pvLast=now;
      const f=L.pvT,amp=L.anim?1:0;   // animasi berhenti = cacing lurus (gambar terlihat sempurna)
      const X=[],Y=[],A=[];let pb=amp*Math.cos(-1/12*PI-f)*(1-Math.pow(16,1/12)),ub=-1;
      for(let u=0;u<m;u++){const p=amp*Math.cos(u/12*PI-f)*(1-Math.pow(16,-u/12));X[u]=(headX-.5*vj*u)*dpr;Y[u]=(H/2+.5*vj*p)*dpr;A[u]=Math.atan2(pb-p,u-ub);pb=p;ub=u}
      for(let u=m-1;u>=0;u--){
        const k=u%L.n,t=L.tiles[idx[k]],g=L.glow[idx[k]];
        c.save();c.translate(X[u],Y[u]);c.rotate(A[u]);
        c.shadowColor=g;c.shadowBlur=14*dpr;
        c.drawImage(t,-vj*dpr,-vj*dpr,D*dpr,D*dpr);
        c.shadowBlur=0;
        if(u===0&&L.eyes&&!(typeof FACE!=='undefined'&&FACE.img)){   // cadangan (atlas kepala belum siap): mata buatan
          const e=vj*dpr;
          [-1,1].forEach(sg=>{c.beginPath();c.arc(e*.36,sg*e*.38,e*.27,0,PI*2);c.fillStyle='#fff';c.fill();
            c.beginPath();c.arc(e*.44,sg*e*.38,e*.13,0,PI*2);c.fillStyle='#111';c.fill()});
        }
        c.restore();
        if(u===0&&L.eyes)drawWear(c,X[u],Y[u],D*dpr,A[u]);   // mata, mulut, kacamata, topi asli game (atlas kepala), sama seperti preview library
      }
    }
    L.pvraf=requestAnimationFrame(pvFrame);
  }

  /* ---------- muat gambar ---------- */
  function loadFile(file){
    if(!file||!/^image\//.test(file.type)){toast('Pilih file gambar (PNG, JPG, WEBP, GIF)');return}
    const url=URL.createObjectURL(file),im=new Image();
    im.onload=()=>{L.img=im;L.fname=(file.name||'skin').replace(/\.[^.]+$/,'');
      if(!$('labName').value)$('labName').value='skin_'+L.fname.replace(/[^\w-]+/g,'_').slice(0,24);
      L.rot=0;L.fx=L.fy=1;$('labRot').value=0;L.auto=true;$('labAuto').checked=true;autoFit();change();
      $('labCv').classList.add('has');};
    im.onerror=()=>toast('Gambar tidak bisa dibaca');
    im.src=url;
  }

  /* ---------- interaksi kanvas ---------- */
  function bindCanvas(){
    const cv=$c(),P=new Map();let pd=0;
    const rel=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
    const hit=(x,y)=>{   // pegangan terdekat (sudut diutamakan), atau 'inside' bila di dalam bingkai
      if(!L.img)return null;
      const f=geo(cv.clientWidth,cv.clientHeight).f,fy=f.y+f.h/2,tol=11;
      for(const [a,b] of HND){if(Math.hypot(x-(f.x+f.w/2+a*f.w/2),y-(fy+b*f.h/2))<=tol)return{hx:a,hy:b}}
      return x>=f.x&&x<=f.x+f.w&&y>=f.y&&y<=f.y+f.h?{hx:0,hy:0,inside:true}:null;
    };
    const cur=h=>!h?'':h.inside?'move':(h.hx&&h.hy?(h.hx*h.hy>0?'nwse-resize':'nesw-resize'):h.hx?'ew-resize':'ns-resize');
    const dist=()=>{const a=[...P.values()];return Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])};
    cv.addEventListener('pointerdown',e=>{
      cv.setPointerCapture(e.pointerId);
      if(P.size===0){const [x,y]=rel(e),h=hit(x,y);L.rz=h&&!h.inside?{ax:-h.hx,ay:-h.hy}:null;L.mv=!!(h&&h.inside);cv.style.cursor=cur(h);if(h)cv.classList.add('drag')}
      P.set(e.pointerId,[e.clientX,e.clientY]);
      if(P.size===2){pd=dist();L.rz=null;L.mv=false}
    });
    cv.addEventListener('pointermove',e=>{
      if(!P.has(e.pointerId)){const [x,y]=rel(e);cv.style.cursor=cur(hit(x,y));return}
      if(!L.img)return;
      const o=P.get(e.pointerId),cw=cv.clientWidth,ch=cv.clientHeight;
      if(L.rz&&P.size===1){   // ubah ukuran bingkai (rasio tetap): sisi/sudut seberangnya diam, gambar diam di layar
        const [x,y]=rel(e),g=geo(cw,ch),a=asp(),fh=g.u,{ax,ay}=L.rz,hx=-ax,hy=-ay,
              icx=g.ic[0]+L.ox*fh,icy=g.ic[1]+L.oy*fh,px=(x-icx)/fh,py=(y-icy)/fh,Ax=-L.ox+ax*a/2,Ay=-L.oy+ay/2;
        let h=Math.max(hx?Math.max(0,(px-Ax)*hx)/a:0,hy?Math.max(0,(py-Ay)*hy):0);
        const lo=Math.max(24/fh,L.sc*32),hi=Math.max(lo,g.fhm/fh);
        const ok=hh=>fitCenter(Ax+hx*a*hh/2,Ay+hy*hh/2,L.sc,hh).ok;   // bingkai baru masih di dalam gambar?
        h=clamp(h,lo,hi);
        if(ok(1)){ if(!ok(h)){let l=lo,r=h;if(!ok(l))r=l;else{for(let i=0;i<28;i++){const m=(l+r)/2;ok(m)?l=m:r=m}}h=l} }
        else h=Math.min(h,1);   // gambar lebih kecil dari bingkai: boleh mengecil, tidak boleh membesar
        const cxr=Ax+hx*a*h/2,cyr=Ay+hy*h/2;
        L.bx=icx+cxr*fh-cw/2;L.by=icy+cyr*fh-ch/2;L.sc/=h;L.ox=-cxr/h;L.oy=-cyr/h;L.bh=h*fh/g.fhm;
        P.set(e.pointerId,[e.clientX,e.clientY]);settle(true);change();return;
      }
      if(L.mv&&P.size===1){   // geser bingkai; gambar diam di layar
        const fh=geo(cw,ch).u,dx=e.clientX-o[0],dy=e.clientY-o[1];
        L.bx+=dx;L.by+=dy;L.ox-=dx/fh;L.oy-=dy/fh;P.set(e.pointerId,[e.clientX,e.clientY]);settle(true);change();return;
      }
      P.set(e.pointerId,[e.clientX,e.clientY]);
      if(P.size===2){const d=dist();if(pd)zoomBy(d/pd);pd=d}
    });
    const up=e=>{P.delete(e.pointerId);pd=0;if(!P.size){L.rz=null;L.mv=false;cv.classList.remove('drag')}};
    cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
    cv.addEventListener('wheel',e=>{if(!L.img)return;e.preventDefault();zoomBy(Math.exp(-e.deltaY*.0015))},{passive:false});
    // drag & drop
    ['dragenter','dragover'].forEach(t=>cv.addEventListener(t,e=>{e.preventDefault();cv.classList.add('over')}));
    ['dragleave','drop'].forEach(t=>cv.addEventListener(t,e=>{e.preventDefault();cv.classList.remove('over')}));
    cv.addEventListener('drop',e=>{const f=e.dataTransfer&&e.dataTransfer.files[0];if(f)loadFile(f)});
    // tempel gambar dari clipboard
    window.addEventListener('paste',e=>{
      if(!document.body.classList.contains('lab'))return;
      const it=[...(e.clipboardData?e.clipboardData.items:[])].find(i=>/^image\//.test(i.type));
      if(it){e.preventDefault();loadFile(it.getAsFile())}
    });
    // ukuran kanvas berubah (rotasi layar, resize)
    if(window.ResizeObserver)new ResizeObserver(()=>drawEditor()).observe(cv);
  }

  function paintAnim(){const b=$('labAnim');b.innerHTML=L.anim?'&#9208; Stop animasi':'&#9654; Mulai animasi';b.setAttribute('aria-pressed',L.anim?'false':'true')}

  /* ---------- tombol & kontrol ---------- */
  function bindUI(){
    const nudge=(dx,dy)=>{if(!L.img)return;const fh=geo($c().clientWidth,$c().clientHeight).u;L.bx+=dx*fh;L.by+=dy*fh;L.ox-=dx;L.oy-=dy;settle(true);change()};   // geser bingkai, gambar diam
    $('labUp').onclick=()=>$('labFile').click();
    $('labFile').onchange=e=>{loadFile(e.target.files[0]);e.target.value=''};
    $('labZi').onclick=()=>zoomBy(1.1);$('labZo').onclick=()=>zoomBy(1/1.1);
    $('labL').onclick=()=>nudge(-.03,0);$('labR').onclick=()=>nudge(.03,0);$('labU').onclick=()=>nudge(0,-.03);$('labD').onclick=()=>nudge(0,.03);
    $('labFh').onclick=()=>{L.fx*=-1;change()};$('labFv').onclick=()=>{L.fy*=-1;change()};
    $('labRl').onclick=()=>{L.rot=((L.rot-45+540)%360)-180;$('labRot').value=L.rot;change()};
    $('labRr').onclick=()=>{L.rot=((L.rot+45+540)%360)-180;$('labRot').value=L.rot;change()};
    $('labRot').oninput=e=>{L.rot=+e.target.value;change()};
    $('labFit').onclick=()=>{autoFit();change()};
    $('labRst').onclick=resetAll;
    $('labN').onchange=e=>{L.n=+e.target.value;L.sel=Math.min(L.sel,L.n-1);if(L.img)autoFit();change()};
    $('labShape').onchange=e=>{L.shape=e.target.value;change()};
    $('labBgOn').onchange=e=>{L.bg=e.target.checked?$('labBg').value:'';$('labBg').disabled=!e.target.checked;change()};
    $('labBg').oninput=e=>{if($('labBgOn').checked){L.bg=e.target.value;change()}};
    $('labHeadR').onchange=e=>{L.headRight=e.target.checked;change()};
    $('labTail').onchange=e=>{L.tailFirst=e.target.value==='t'};
    $('labLay').onchange=e=>{L.layout=e.target.value};
    $('labEyes').onchange=e=>{L.eyes=e.target.checked};
    $('labWOff').onclick=()=>{L.wear={hat:null,eyes:null,mouth:null,glasses:null};paintWear()};
    $('labWDef').onclick=()=>{wearDefaults();paintWear()};
    $('labAnim').onclick=()=>{L.anim=!L.anim;L.pvLast=0;paintAnim()};
    $('labPvLen').onchange=e=>{L.pvLong=e.target.value==='l'};
    $('labAuto').onchange=e=>{L.auto=e.target.checked;if(L.auto)change()};
    $('labSame').onclick=()=>{const v=L.glow[L.sel];L.glow=L.glow.map(()=>v);L.auto=false;$('labAuto').checked=false;paintGlow()};
    const nm=()=>($('labName').value.trim()||'skin_buatan').replace(/[^\w.-]+/g,'_');
    $('labDl').onclick=async()=>{
      const fn=nm()+'.json',json=buildJson();
      let d=DL;if(!d){try{d=await claude.use('downloads')}catch(x){}}
      if(d){try{await d.save({filename:fn,data:json});toast('Disimpan: '+fn)}catch(err){if(!err||err.code!=='declined')toast('Gagal menyimpan')}return}
      const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([json],{type:'application/json'}));a.download=fn;document.body.appendChild(a);a.click();a.remove();
      toast('Mencoba download '+fn);
    };
    $('labCp').onclick=()=>{
      const json=buildJson(),ok=()=>toast('JSON tersalin');
      try{navigator.clipboard.writeText(json).then(ok,()=>toast('Gagal menyalin, pakai Download'))}catch(x){toast('Gagal menyalin, pakai Download')}
    };
    $('labPng').onclick=()=>{
      const a=exportTiles(),cv=document.createElement('canvas');cv.width=128*a.length;cv.height=128;
      const c=cv.getContext('2d');a.forEach((t,i)=>c.drawImage(t,i*128,0));
      const l=document.createElement('a');l.href=cv.toDataURL('image/png');l.download=nm()+'.png';document.body.appendChild(l);l.click();l.remove();
    };
  }

  /* ---------- siklus hidup ---------- */
  window.labInit=function(){
    if(!L.ready){L.ready=true;
      $('labN').innerHTML=Array.from({length:9},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+' tile ('+(i+4)+':4)</option>').join('');
      $('labN').value=L.n;$('labHeadR').checked=L.headRight;bindCanvas();paintAnim();wearDefaults();paintWear();bindUI();syncGlowUI();thumbs();refreshOut();
    }
    if(typeof faceLoad==='function')faceLoad();
    requestAnimationFrame(()=>{drawEditor();L.pvLast=0;cancelAnimationFrame(L.pvraf);L.pvraf=requestAnimationFrame(pvFrame)});
  };
  window.labStop=function(){cancelAnimationFrame(L.pvraf);L.pvraf=0};
})();
