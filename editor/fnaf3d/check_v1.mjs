// uso: node check_v1.mjs <mapa> [passo_em_quadros=2] [filtro]  -> out/v1/check_<mapa>.json + resumo
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const root = path.dirname(new URL(import.meta.url).pathname); const [map, stepA, filt] = process.argv.slice(2); const step = +(stepA || 2);
const types = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(r => srv.listen(0, r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage({ viewport: { width: 108, height: 192 } });
pg.on('pageerror', e => { console.log('ERRO', e.message); process.exit(1); });
await pg.goto(`http://localhost:${srv.address().port}/v1.html?w=108&h=192&map=${map}&check=1`);
await pg.waitForFunction(() => window.APP && (window.APP.check || window.APP.error), null, { timeout: 600000 });
const shots = (await pg.evaluate(() => window.APP.shots)).filter(s => !filt || new RegExp(filt).test(s.name));
if (!filt) fs.writeFileSync(path.join(root, 'out/v1/shots_' + map + '.json'), JSON.stringify(shots.map(s => ({ a: s.a, b: s.b, name: s.name, map }))));
const res = {}; let total = 0;
for (const s of shots) {
  const probs = {};
  for (let f = Math.ceil(s.a * 60 + 0.01); f < Math.round(s.b * 60); f += step) {
    const r = await pg.evaluate(t => window.APP.check(t), f / 60);
    for (const p of r.probs) { const k = p.replace(/@[-\d.,]+|[\d.]+ (cm|m)|\d+ pts|\([\d.]+ m\)/g, '#'); (probs[k] = probs[k] || []).push(+(f / 60).toFixed(2) + ' ' + p); }
  }
  res[s.name] = probs; const n = Object.values(probs).reduce((a, l) => a + l.length, 0); total += n;
  console.log(`${n ? 'XX' : 'ok'} ${s.name} ${n ? JSON.stringify(Object.fromEntries(Object.entries(probs).map(([k, l]) => [k, `${l.length}x  ex: ${l[Math.floor(l.length / 2)]}`])), null, 0) : ''}`);
}
fs.writeFileSync(`out/v1/check_${map}.json`, JSON.stringify(res, null, 1)); console.log('TOTAL', total);
await b.close(); srv.close(); process.exit(0);
