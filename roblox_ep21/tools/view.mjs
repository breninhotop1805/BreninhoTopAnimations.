// generic page screenshot: node tools/view.mjs page.html out.png [w h]
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright'); const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.ttf': 'font/ttf' };
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(r => srv.listen(0, r)); const port = srv.address().port; const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const W = +process.argv[4] || 1200, H = +process.argv[5] || 900; const pg = await b.newPage({ viewport: { width: W, height: H } });
pg.on('console', m => console.log(m.text())); pg.on('pageerror', e => console.log('ERR', e.message)); await pg.goto(`http://localhost:${port}/${process.argv[2]}`); await pg.waitForFunction(() => window.DONE, null, { timeout: 300000 });
await pg.screenshot({ path: process.argv[3] }); await b.close(); srv.close();
