import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright'); const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(d); }); });
await new Promise(r => srv.listen(0, r)); const [m, args, expr] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const pg = await b.newPage({ viewport: { width: 64, height: 64 } });
await pg.goto(`http://localhost:${srv.address().port}/lab/bt.html?b=${m}&args=${encodeURIComponent(args)}&w=64&h=64`); await pg.waitForFunction(() => window.APP?.ready, null, { timeout: 120000 });
console.log(JSON.stringify(await pg.evaluate(expr))); await b.close(); srv.close();
