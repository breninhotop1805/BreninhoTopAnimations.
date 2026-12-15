// mede fluidez: picos de aceleracao (tranco) da camera, da direcao de olhar e das cabecas/maos, por plano
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const [map, filt] = [process.argv[2], process.argv[3]];
const root = path.dirname(new URL(import.meta.url).pathname);
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(d); }); });
await new Promise(r => srv.listen(0, r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage({ viewport: { width: 108, height: 192 } });
pg.on('pageerror', e => { console.log('ERRO', e.message); process.exit(1); });
await pg.goto(`http://localhost:${srv.address().port}/v3.html?w=108&h=192&map=${map}&check=1`);
await pg.waitForFunction(() => window.APP && (window.APP.motion || window.APP.error), null, { timeout: 600000 });
const shots = (await pg.evaluate(() => window.APP.shots)).filter(s => !filt || new RegExp(filt).test(s.name));
const acc = (a, b, c) => Math.hypot(...a.map((_, i) => (c[i] - 2 * b[i] + a[i]) * 3600));
for (const s of shots) {
  const F = []; for (let f = Math.ceil(s.a * 60 + 0.01); f < Math.round(s.b * 60) - 0; f++) F.push(await pg.evaluate(t => { window.APP.motionVis = true; window.__noShake = true; return window.APP.motion(t); }, f / 60));
  let cm = 0, dm = 0, hm = 0, hw = '', tc = 0, td = 0, wv = 0, tw = 0;
  for (let i = 1; i < F.length - 1; i++) {
    const edge = i < 20 || i > F.length - 16;   // chicote de entrada/saida: so a velocidade angular conta
    const a = acc(F[i - 1].cam, F[i].cam, F[i + 1].cam), d = edge ? 0 : acc(F[i - 1].dir, F[i].dir, F[i + 1].dir);
    if (a > cm) { cm = a; tc = (s.a + i / 60).toFixed(2); } if (d > dm) { dm = d; td = (s.a + i / 60).toFixed(2); }
    const w = Math.hypot(...F[i].dir.map((x, k) => (F[i + 1].dir[k] - x) * 60)); if (w > wv) { wv = w; tw = (s.a + i / 60).toFixed(2); }
    for (const n of Object.keys(F[i].ch)) if (F[i - 1].ch[n] && F[i + 1].ch[n]) F[i].ch[n].forEach((p, k) => { const x = acc(F[i - 1].ch[n][k], p, F[i + 1].ch[n][k]); if (x > hm) { hm = x; hw = `${n}.${['cabeca', 'maoE', 'maoD', 'giroCabeca'][k]}@${(s.a + i / 60).toFixed(2)}`; } });
  }
  // sujeito escondido: algum personagem do plano invisivel (fora do quadro/atras de parede) em mais de 45% dos quadros
  const hid = {}; F.forEach((f, i) => { const tt = s.a + (i + 1) / 60; for (const [n, v] of Object.entries(f.vis || {})) { const w = s.seen && s.seen[n]; if (s.seen && !w) continue; if (w && (tt < w[0] || tt > w[1])) continue; hid[n] = hid[n] || [0, 0]; hid[n][1]++; if (!v) hid[n][0]++; } });
  if (process.env.HIDT) { const L = {}; F.forEach((f, i) => { const tt = s.a + (i + 1) / 60; for (const [n, v] of Object.entries(f.vis || {})) if (!v) (L[n] = L[n] || []).push(tt.toFixed(2)); }); for (const n in L) console.log('  escondido', n, L[n].filter((x, i, A) => i === 0 || i === A.length - 1 || +A[i - 1] < +x - 0.02 || +A[i + 1] > +x + 0.02).join(' ')); }
  const hide = Object.entries(hid).filter(([n, [h, T]]) => h / T > (s.seen ? 0.12 : 0.45)).map(([n, [h, T]]) => `${n} ESCONDIDO ${Math.round(100 * h / T)}%`).join(' ');
  const bad = cm > 60 || dm > 30 || hm > 260 || wv > 6 || hide;
  console.log(`${bad ? 'XX' : 'ok'} ${s.name.padEnd(20)} cam ${cm.toFixed(1).padStart(6)} m/s2 @${tc}  olhar ${dm.toFixed(1).padStart(6)} @${td}  giro ${wv.toFixed(1)} rad/s @${tw}  corpo ${hm.toFixed(0).padStart(5)} ${hw} ${hide}`);
}
await b.close(); srv.close(); process.exit(0);
