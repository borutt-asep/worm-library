// Tombol "Download JSON" dan "Salin JSON" di dialog (dipakai bersama oleh dialog skin & kepala).

// Handle 'downloads' dari runtime Claude (artifact). Di luar Claude, objek `claude` tidak ada
// dan error-nya ditangkap -> otomatis pakai download biasa lewat <a download>.
let DL=null;
try{window.claude&&claude.use&&claude.use('downloads').then(x=>{DL=x}).catch(()=>{})}catch(e){}

function bindExport(fn,json,det,ta){
  $('dd').onclick=async()=>{
    let d=DL;if(!d){try{d=await claude.use('downloads')}catch(x){}}
    if(d){
      try{await d.save({filename:fn,data:json});toast('Disimpan: '+fn)}
      catch(err){if(!err||err.code!=='declined')toast('Gagal menyimpan ('+((err&&err.code)||'error')+')')}
      return;
    }
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([json],{type:'application/json'}));
    a.download=fn;document.body.appendChild(a);a.click();a.remove();
    toast('Mencoba download. Kalau tidak muncul, pakai Salin JSON');
  };
  $('cp').onclick=()=>{
    const ok=()=>toast('Tersalin');
    try{navigator.clipboard.writeText(json).then(ok,()=>{det.open=true;ta.select();document.execCommand('copy');ok()})}
    catch(x){det.open=true;ta.select();document.execCommand('copy');ok()}
  };
}
