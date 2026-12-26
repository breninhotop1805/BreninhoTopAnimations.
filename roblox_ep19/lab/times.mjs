// node lab/times.mjs model "t1,t2,..." out.jpg [VQ env]
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright'); const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(d); }); });
await new Promise(r => srv.listen(0, r)); const [m, ts] = process.argv.slice(2); const S = 360;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const pg = await b.newPage({ viewport: { width: S, height: S } });
await pg.goto(`http://localhost:${srv.address().port}/lab/view.html?m=${m}&w=${S}&h=${S}&bones=1${process.env.VQ || ''}`); await pg.waitForFunction(() => window.APP?.ready, null, { timeout: 120000 });
const files = []; for (const t of ts.split(',').map(Number)) { await pg.evaluate(t => window.VIEW1(t), t); const f = `/tmp/claude-0/s/810331919108/scratchpad/strip/${files.length}.jpg`; fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, await pg.screenshot({ type: 'jpeg', quality: 85 })); files.push([f, t]); }
fs.writeFileSync('/tmp/claude-0/s/810331919108/scratchpad/strip/list.json', JSON.stringify(files)); await b.close(); srv.close();
