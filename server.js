// Server statis kecil tanpa dependency. Jalankan: node server.js  (atau: npm start)
// Buka http://localhost:3000   (ganti port: PORT=8080 node server.js)
// Perlu server (bukan double-click index.html) karena canvas tidak boleh membaca gambar dari file://
// untuk export JSON (toDataURL kena blokir keamanan browser).
const http=require('http'),fs=require('fs'),path=require('path'),{exec}=require('child_process');
const PORT=+process.env.PORT||3000, ROOT=__dirname;
const MIME={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.json':'application/json; charset=utf-8','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.ico':'image/x-icon'};

http.createServer((req,res)=>{
  let p;try{p=decodeURIComponent(new URL(req.url,'http://x').pathname)}catch{res.writeHead(400);return res.end('Bad request')}
  if(p.endsWith('/'))p+='index.html';
  const file=path.join(ROOT,path.normalize(p));
  if(!file.startsWith(ROOT+path.sep)){res.writeHead(403);return res.end('Forbidden')}
  fs.readFile(file,(err,buf)=>{
    if(err){res.writeHead(404,{'Content-Type':'text/plain'});return res.end('Not found')}
    res.writeHead(200,{'Content-Type':MIME[path.extname(file).toLowerCase()]||'application/octet-stream','Cache-Control':'no-cache'});
    res.end(buf);
  });
}).listen(PORT,()=>{
  const url='http://localhost:'+PORT;
  console.log('Skin Library jalan di '+url+'  (Ctrl+C untuk berhenti)');
  if(process.argv.includes('--open')){
    const cmd=process.platform==='win32'?'start ""':process.platform==='darwin'?'open':'xdg-open';
    exec(cmd+' '+url);
  }
});
