// node test.mjs <cases.js (exports default [[label, code], ...]) > <out.jpg> [w h cols]   -> contact sheet of code-driven test renders
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { execFileSync } from 'child_process';
const root = path.dirname(new URL(import.meta.url).pathname); const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const types = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream' };
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(r => srv.listen(0, r)); const [cf, out, w = 360, h = 480, cols = 4] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const pg = await b.newPage({ viewport: { width: +w, height: +h } });
pg.on('pageerror', e => console.log('PAGEERROR', e.message)); pg.on('console', m => console.log('[page]', m.text()));
await pg.goto(`http://localhost:${srv.address().port}/${process.env.PAGE || 'test.html'}?w=${w}&h=${h}`); await pg.waitForFunction(() => window.READY, null, { timeout: 180000 });
const L = (await import(path.resolve(cf) + '?' + Date.now())).default; const dir = '/tmp/tst'; fs.mkdirSync(dir, { recursive: true }); const files = [];
for (let i = 0; i < L.length; i++) { await pg.evaluate(c => window.RUN(c), L[i][1]); const fn = `${dir}/${String(i).padStart(2, '0')}.png`; fs.writeFileSync(fn, await pg.screenshot()); files.push([fn, L[i][0]]); }
fs.writeFileSync(`${dir}/list.json`, JSON.stringify(files)); await b.close(); srv.close();
execFileSync('python3', ['-c', `
import json; from PIL import Image, ImageDraw, ImageFont
L = json.load(open('${dir}/list.json')); F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18); cols = ${cols}; w, h = ${w}, ${h}
S = Image.new('RGB', (cols * w, ((len(L) + cols - 1) // cols) * (h + 28)), (24, 24, 28)); d = ImageDraw.Draw(S)
for i, (f, lab) in enumerate(L):
    x, y = (i % cols) * w, (i // cols) * (h + 28); S.paste(Image.open(f), (x, y)); d.text((x + 8, y + h + 4), lab, font=F, fill=(255, 255, 255))
S.save('${out}', quality=88)`]); console.log('ok', out);
