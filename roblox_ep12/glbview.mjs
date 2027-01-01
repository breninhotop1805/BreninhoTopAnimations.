import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright'); const root = process.cwd();
const types = { '.js': 'text/javascript', '.html': 'text/html', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
page.on('pageerror', e => console.log('ERR', e.message));
for (const f of process.argv.slice(2)) { await page.goto(`http://localhost:${port}/glbview.html?f=${f}${process.env.QQ || ''}`); await page.waitForFunction(() => window.DONE, null, { timeout: 120000 });
  console.log('##', f, JSON.stringify(await page.evaluate(() => window.INFO))); fs.writeFileSync(`out/glb_${f.replace('.glb', '')}${process.env.TAG||''}.jpg`, await page.screenshot({ type: 'jpeg', quality: 88 })); }
await browser.close(); srv.close();
