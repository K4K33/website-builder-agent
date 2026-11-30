const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const srv=http.createServer((q,r)=>{const f=path.join(__dirname,q.url.split('?')[0]);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}const x=path.extname(f);r.writeHead(200,{'content-type':{'.js':'text/javascript','.html':'text/html','.webp':'image/webp'}[x]||'x/y'});r.end(d)})}).listen(8768);
const ts=(process.argv[2]||'0,1').split(',').map(Number);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1200,height:800}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,300))});
await p.goto('http://localhost:8768/q.html');await p.waitForFunction('window.ok',{timeout:30000});
for(const t of ts){await p.evaluate(t=>window.m.apply(t),t);await p.waitForTimeout(200);await p.screenshot({path:`q_${String(Math.round(t*100)).padStart(3,'0')}.png`});}
await b.close();srv.close();})();
