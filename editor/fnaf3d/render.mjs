// node render.mjs <page.html> stills <t1,t2,...> <outdir> [scale]
// node render.mjs <page.html> video <out.mp4> [from] [to] [fps]
// node render.mjs <page.html> probe
import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process';
import { createRequire } from 'module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const root = path.dirname(new URL(import.meta.url).pathname);
const types = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.png': 'image/png', '.json': 'application/json', '.glb': 'model/gltf-binary', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
const [pageName, mode, a1, a2, a3, a4] = process.argv.slice(2);
const W = 1080, H = 1920; const scale = mode === 'stills' ? parseFloat(a3 || '0.5') : (mode === 'video' ? parseFloat(process.env.SCALE || '1') : 0.5);
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--max-old-space-size=8192'] });
const page = await browser.newPage({ viewport: { width: Math.round(W * scale), height: Math.round(H * scale) } });
page.on('console', m => { const t = m.text(); if (m.type() === 'error' || t.startsWith('LOG')) console.log('[page]', t); });
page.on('pageerror', e => { console.log('[pageerror]', e.message); if (!globalThis.__ready) { console.log('ERRO ao carregar'); process.exit(1); } });
await page.goto(`http://localhost:${port}/${pageName}?w=${Math.round(W * scale)}&h=${Math.round(H * scale)}&${process.env.QX || ''}`);
await page.waitForFunction(() => window.APP && (window.APP.ready || window.APP.error), null, { timeout: 900000 });
const err = await page.evaluate(() => window.APP.error); if (err) { console.log('ERRO', err); process.exit(1); } globalThis.__ready = true;
async function grab(t) {      // renderiza, espera 2 quadros do navegador (garante o frame completo) e captura
  await page.evaluate(t => new Promise(r => { window.APP.renderAt(t); requestAnimationFrame(() => requestAnimationFrame(r)); }), t);
  return page.screenshot({ type: 'png' });
}
if (mode === 'probe') {
  console.log(await page.evaluate(() => JSON.stringify(window.APP.probe(), null, 1)));
} else if (mode === 'stills') {
  const out = a2 || 'out/stills'; fs.mkdirSync(out, { recursive: true });
  for (const t of a1.split(',').map(Number)) { const t0 = Date.now(); const b = await grab(t); fs.writeFileSync(`${out}/t${t.toFixed(2).padStart(6, '0')}.png`, b); console.log('still', t, ((Date.now() - t0) / 1000).toFixed(1) + 's'); }
} else if (mode === 'video') {
  const FPS = parseFloat(a4 || '60'); const dur = await page.evaluate(() => window.APP.duration);
  const from = parseFloat(a2 || '0'), to = parseFloat(a3 || dur);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-', '-vf', `scale=${W}:${H}:flags=lanczos`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '13', '-pix_fmt', 'yuv420p', a1], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n0 = Math.round(from * FPS), n1 = Math.round(to * FPS); const t0 = Date.now();
  for (let i = n0; i < n1; i++) {
    const b = await grab(i / FPS); if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r));
    if ((i - n0) % 30 === 0) console.log(`frame ${i}/${n1}  ${((Date.now() - t0) / 1000 / (i - n0 + 1)).toFixed(2)}s/f`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
}
await browser.close(); srv.close(); process.exit(0);
