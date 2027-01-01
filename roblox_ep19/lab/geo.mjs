import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright'); const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(d); }); });
await new Promise(r => srv.listen(0, r)); const b = await chromium.launch({ args: ['--use-angle=swiftshader'] }); const pg = await b.newPage();
await pg.goto(`http://localhost:${srv.address().port}/lab/geo.html`); await pg.waitForFunction(() => window.APP?.ready);
for (const e of process.argv.slice(2)) console.log(e.slice(0, 90), '=>', JSON.stringify(await pg.evaluate(e))); await b.close(); srv.close();
