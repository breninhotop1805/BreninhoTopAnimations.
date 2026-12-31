// usage: node scenechk.mjs <episode dir>  -> prints LOG lines of the static scene QA (scenechk.html in that dir)
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const root = path.resolve(process.argv[2]); const require = createRequire(path.join(root, '../fnaf_rockstar/package.json')); const { chromium } = require('playwright');
// shared folders of the repo are served directly (no links): fonts, hair models, official bodies, three.js
const MAPA = { '/assets/acervo/': '../roblox_base/acervo/', '/assets/tex/': '../roblox_base/v10/tex/', '/assets/fonts/': '../roblox_ep03/assets/fonts/', '/assets/glb/': '../roblox_ep22/assets/glb/', '/assets/roblox_export/': '../roblox_base/assets/roblox_export/', '/node_modules/': '../fnaf_rockstar/node_modules/' }; const alvo = u => { for (const k in MAPA) if (u.startsWith(k)) return path.join(root, MAPA[k], u.slice(k.length)); return path.join(root, u); };
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { const p = alvo(decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(r => srv.listen(0, r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const pg = await b.newPage();
pg.on('console', m => { if (m.text().startsWith('LOG') || m.type() === 'error') console.log(m.text()); }); pg.on('pageerror', e => console.log('PAGEERROR', e.message));
await pg.goto(`http://localhost:${srv.address().port}/scenechk.html${process.argv[3] ? '?set=' + process.argv[3] : ''}`); await pg.waitForFunction(() => window.DONE, null, { timeout: 600000 }); await b.close(); srv.close();
