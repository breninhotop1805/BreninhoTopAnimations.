const {chromium}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
module.exports=async(jobs)=>{const srv=http.createServer((q,s)=>{const p=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]));fs.readFile(p,(e,d)=>{if(e){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':p.endsWith('.js')?'text/javascript':p.endsWith('.html')?'text/html':'image/png'});s.end(d)})}).listen(0);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage();pg.on('console',m=>{if(m.type()=='error')console.log(m.text())});pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.goto(`http://localhost:${srv.address().port}/eng.html`);await pg.waitForFunction('window.ready',null,{timeout:20000});
fs.mkdirSync('out',{recursive:true});for(const[n,j]of Object.entries(jobs)){const t=Date.now();const r=await pg.evaluate(j=>window.shoot(j),j);fs.writeFileSync(`out/${n}.png`,Buffer.from(r[0].split(',')[1],'base64'));fs.writeFileSync(`out/${n}_id.png`,Buffer.from(r[1].split(',')[1],'base64'));console.log(n,Date.now()-t)}
await b.close();srv.close()};
