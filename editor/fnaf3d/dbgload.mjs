// node dbgload.mjs page.html "query" [segundos] -> mostra console, erros, requests 404 e estado do APP periodicamente
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const root = path.dirname(new URL(import.meta.url).pathname);
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { console.log('404', q.url); r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(d); }); });
await new Promise(r => srv.listen(0, r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--js-flags=--max-old-space-size=8192'] });
const pg = await b.newPage({ viewport: { width: 108, height: 192 } });
pg.on('console', m => console.log('[c]', m.type(), m.text().slice(0, 300))); pg.on('pageerror', e => console.log('[err]', e.message));
pg.on('requestfailed', r => console.log('[fail]', r.url()));
await pg.goto(`http://localhost:${srv.address().port}/${process.argv[2]}?w=108&h=192&${process.argv[3] || ''}`);
const T = +(process.argv[4] || 120);
for (let i = 0; i < T; i += 5) { await new Promise(r => setTimeout(r, 5000)); const s = await pg.evaluate(() => window.APP ? JSON.stringify({ ready: window.APP.ready, error: window.APP.error, shots: window.APP.shots }) : 'noapp'); console.log(i, s.slice(0, 600)); if (s.includes('"ready":true') || s.includes('"error"')) break; }
await b.close(); srv.close(); process.exit(0);
