// node check.mjs  -> roda APP.check em todos os quadros (60 fps) e analisa
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const root = path.dirname(new URL(import.meta.url).pathname);
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(d); }); });
await new Promise(r => srv.listen(0, r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--js-flags=--max-old-space-size=8192'] });
const pg = await b.newPage({ viewport: { width: 216, height: 384 } }); pg.on('pageerror', e => console.log('ERR', e.message));
await pg.goto(`http://localhost:${srv.address().port}/teste10.html?w=216&h=384&check=1`);
await pg.waitForFunction(() => window.APP && (window.APP.ready || window.APP.error), null, { timeout: 900000 });
const err = await pg.evaluate(() => window.APP.error); if (err) { console.log(err); process.exit(1); }
const res = []; for (let i = 0; i < 600; i++) res.push(await pg.evaluate(t => window.APP.check(t), i / 60));
fs.writeFileSync('out/check.json', JSON.stringify(res));
await b.close(); srv.close(); process.exit(0);
