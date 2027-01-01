// Usage: node render.mjs stills <t1,t2,...> [outdir] [scale]   |   node render.mjs video <out.mp4> [from] [to]
import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process';
import { createRequire } from 'module';
const require = createRequire(new URL('../fnaf_rockstar/package.json', import.meta.url)); const { chromium } = require('playwright');
const root = path.dirname(new URL(import.meta.url).pathname);
// shared folders of the repo are served directly (no links): fonts, hair models, official bodies, three.js
const MAPA = { '/assets/tex/': '../roblox_base/v10/tex/', '/assets/fonts/': '../roblox_ep03/assets/fonts/', '/assets/acervo/': '../roblox_base/acervo/', '/assets/glb/': '../roblox_ep22/assets/glb/', '/assets/roblox_export/': '../roblox_base/assets/roblox_export/', '/node_modules/': '../fnaf_rockstar/node_modules/' }; const alvo = u => { for (const k in MAPA) if (u.startsWith(k)) return path.join(root, MAPA[k], u.slice(k.length)); return path.join(root, u); };
const types = { '.js': 'text/javascript', '.html': 'text/html', '.png': 'image/png', '.json': 'application/json', '.ttf': 'font/ttf', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { const p = alvo(decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e) { if (/\.js$/.test(p)) { console.log('FALTA ARQUIVO', p); process.exit(4); } r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
const [mode, a1, a2, a3] = process.argv.slice(2);
const W = 1080, H = 1920; const scale = mode === 'lab' ? parseFloat(a2 || '0.5') : (mode === 'stills' || mode === 'view') ? parseFloat(a3 || '0.5') : parseFloat(process.env.RS || '1');
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: Math.round(W * scale), height: Math.round(H * scale) } });
page.on('console', m => { if (m.type() === 'error' || m.text().startsWith('LOG')) console.log('[page]', m.text()); });
page.on('pageerror', e => { console.log('[pageerror]', e.message, (e.stack || '').split('\n').slice(1, 5).map(l => l.trim().replace(/http:..localhost:\d+/, '')).join(' < ')); process.exit(3); });
await page.goto(`http://localhost:${port}/${process.env.PAGE||'index.html'}?${process.env.QX||''}&w=${Math.round(W * scale)}&h=${Math.round(H * scale)}`);
await page.waitForFunction(() => window.APP && window.APP.ready, null, { timeout: 240000 }); if (process.env.DBG) await page.evaluate(() => window.DBG = 1);
const FPS = mode === "check" || mode === "cor" ? 30 : +(process.env.FPS || 60); // film = 60 fps; checks sample every 1/30 s
async function grab(t) { for (let k = 0; ; k++) { try { await page.evaluate(t => window.APP.renderAt(t), t); return await page.screenshot({ type: 'jpeg', quality: 98 }); } catch (e) { if (k >= 4 || /TypeError|ReferenceError|SyntaxError/.test(e.message)) throw e; console.log('retry', t, e.message, (e.stack || '').split('\n').slice(1, 4).join(' | ')); await new Promise(r => setTimeout(r, 2000)); } } }
if (mode === 'eval') { for (const e of a1.split(';;')) console.log(JSON.stringify(await page.evaluate(e))); await browser.close(); process.exit(0); } // node render.mjs eval 'js;;js'
if (mode === 'lab') { // node render.mjs lab outdir scale : jobs in env JOBS = [[index, js, t], ...]; one page load, many stills
  fs.mkdirSync(a1, { recursive: true }); await page.evaluate(() => { window.NOQA = window.LABON = 1; }); for (const [i, js, t] of JSON.parse(process.env.JOBS)) { try { await page.evaluate(js); fs.writeFileSync(`${a1}/${String(i).padStart(2, '0')}.jpg`, await grab(t ?? 0.5)); } catch (e) { console.log('LAB', i, e.message.slice(0, 300)); } }
} else if (mode === 'stills') { if (process.env.EV) await page.evaluate(process.env.EV); if (process.env.NOQA) await page.evaluate(() => window.NOQA = 1);
  const out = a2 || 'stills'; fs.mkdirSync(out, { recursive: true });
  for (const t of a1.split(',').map(Number)) { let b; try { b = await grab(t); } catch (e) { console.log('ERRO t=' + t + ' ' + e.message.split('\n').slice(0, 3).join(' | ').slice(0, 260)); continue; } fs.writeFileSync(`${out}/t${t.toFixed(2).padStart(6, '0')}.jpg`, b); }
} else if (mode === 'view') {
  await page.evaluate(t => window.VIEW(t), parseFloat(a2 || '0')); fs.writeFileSync(a1, await page.screenshot({ type: 'jpeg', quality: 92 }));
} else if (mode === 'eval') { // node render.mjs eval <t> '<js expression>'
  await page.evaluate(() => window.NORENDER = 1); await page.evaluate(t => window.APP.renderAt(t), parseFloat(a1)); console.log(JSON.stringify(await page.evaluate(a2), null, 0));
} else if (mode === 'perf') { // node render.mjs perf "t1,t2" : ms of every pass, then ms of each object drawn alone in the main pass
  await page.evaluate(() => { window.NOQA = 1; const R = window.RENDERER, gl = R.getContext(), px = new Uint8Array(4); window.FIN = () => { const old = gl.getParameter(gl.FRAMEBUFFER_BINDING); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, old); }; window.PT = null; window.PP.composer.passes.forEach((p, i) => { const f = p.render.bind(p); p.render = (...a) => { if (!window.PT) return f(...a); window.FIN(); const t0 = performance.now(); f(...a); window.FIN(); window.PT[i + p.constructor.name] = Math.round(performance.now() - t0); }; }); });
  for (const t of a1.split(',').map(Number)) { const r = await page.evaluate(t => { const R = window.RENDERER; for (let k = 0; k < 3; k++) { window.PT = {}; const a = performance.now(); window.APP.renderAt(t + k / 30); window.FIN(); window.PT.total = Math.round(performance.now() - a); } const P = window.PT; window.PT = null; const s = window.LASTS, c = window.CAM, L = [], M = {}; s.traverseVisible(o => { if (o.isMesh || o.isPoints || o.isSprite) L.push(o); }); const au = R.shadowMap.autoUpdate; const b0 = performance.now(); R.shadowMap.needsUpdate = true; R.setRenderTarget(window.MSRT); R.render(s, c); window.FIN(); P.cena = Math.round(performance.now() - b0); R.shadowMap.autoUpdate = false; const b1 = performance.now(); R.render(s, c); window.FIN(); P.cenaSemSombra = Math.round(performance.now() - b1); const mk = c.layers.mask; c.layers.mask = 1 << 29; for (const o of L) { const m = o.layers.mask; o.layers.mask = 1 << 29; const t0 = performance.now(); R.render(s, c); window.FIN(); const d = performance.now() - t0; o.layers.mask = m; const k = o.name || o.parent?.name || '?'; M[k] = M[k] || [0, 0]; M[k][0] += d; M[k][1]++; } c.layers.mask = mk; R.shadowMap.autoUpdate = au; R.setRenderTarget(null); return [P, Object.entries(M).sort((a, b) => b[1][0] - a[1][0]).slice(0, 16).map(([k, v]) => k + ':' + Math.round(v[0]) + (v[1] > 1 ? 'x' + v[1] : ''))]; }, t); console.log('T', t, JSON.stringify(r)); }
} else if (mode === 'bench') { // node render.mjs bench "shot1,shot2" [n] : real seconds per frame of each shot
  await page.evaluate(() => window.NOQA = 1); console.log('carregou', process.uptime().toFixed(1)); const SH = await page.evaluate(() => window.APP.shots); for (const nm of a1.split(',')) { const i = SH.findIndex(s => s[1] === nm); if (i < 0) { console.log('nao existe', nm); continue; } await grab(SH[i][0] + 0.3); const t0 = Date.now(), n = +(a2 || 3); for (let k = 1; k <= n; k++) await grab(SH[i][0] + 0.3 + k / FPS); console.log(nm, ((Date.now() - t0) / 1000 / n).toFixed(2) + 's/f'); }
} else if (mode === 'check') {
  await page.evaluate(() => window.NORENDER = 1); await page.evaluate(() => window.USE_BVH?.()); const c0 = Date.now(); let cn = 0; const dur = await page.evaluate(() => window.APP.duration); const from = parseFloat(a1 || '0'), to = parseFloat(a2 || dur);
  const RG = String(a1 || '').includes(':') ? a1.split(',').map(r => r.split(':').map(Number)) : [[from, to]]; /* "a:b,c:d" = several ranges in one browser */
  for (const [f_, t_] of RG) for (let i = Math.round(f_ * FPS); i < Math.round(t_ * FPS); i++) { await page.evaluate(t => window.APP.renderAt(t), i / FPS); cn++; }
  console.log(`check ${from}-${to}: ${((Date.now() - c0) / cn).toFixed(0)} ms/frame`);
} else if (mode === 'cor') { // node render.mjs cor <part> <parts> <names,comma> : shots where the OLD compact list made pieces swap colour (or lose their blur)
  const SH = await page.evaluate(() => window.APP.shots), dur = await page.evaluate(() => window.APP.duration); const only = a3 ? new Set(a3.split(',')) : { has: () => true }; const k0 = +a1, kn = +a2; await page.evaluate(() => { window.NOQA = 1; window.NORENDER = 1; window.CORLOG = (im, k, d, x, y, z) => { (window.CK ||= new Map()).set(im.name + k, [d, x, y, z]); }; });
  let j = 0; for (let i = 0; i < SH.length; i++) { if (!only.has(SH[i][1]) || j++ % kn !== k0) continue; const t0 = SH[i][0], t1 = SH[i + 1]?.[0] ?? dur; const f0 = Math.ceil(t0 * FPS), f1 = Math.ceil(t1 * FPS); let sw = 0, fr = 0, mx = 0; await page.evaluate(() => window.CP = null);
    for (let f = f0; f < f1; f++) { const n = await page.evaluate(t => { window.CK = new Map(); window.APP.renderAt(t); let n = 0; if (window.CP) for (const [k, v] of window.CK) { const p = window.CP.get(k); if (p && p[0] !== v[0]) n++; } window.CP = window.CK; return n; }, f / FPS); sw += n; if (n) fr++; mx = Math.max(mx, n); }
    console.log(`COR ${SH[i][1]} t=${t0} quadros=${fr}/${f1 - f0} trocas=${sw} max=${mx}`); }
} else if (mode === 'zf') { // node render.mjs zf <part> <parts> [names,comma] : coplanar surfaces seen by the camera, 2 moments of every shot
  const SH = await page.evaluate(() => window.APP.shots), dur = await page.evaluate(() => window.APP.duration); const only = a3 ? new Set(a3.split(',')) : null; await page.evaluate(d => { window.NOQA = 1; if (d) window.ZFD = []; }, !!process.env.ZFD); let bad = 0; const k0 = parseInt(a1 || '0'), kn = parseInt(a2 || '1');
  for (let i = 0; i < SH.length; i++) { if (i % kn !== k0 || (only && !only.has(SH[i][1]))) continue; const t0 = SH[i][0], t1 = SH[i + 1]?.[0] ?? dur; for (const f of [0.3, 0.85]) { const r = await page.evaluate(t => window.ZFT(t), t0 + (t1 - t0) * f); if (r[0] > 2) { bad++; if (process.env.ZFD) console.log('ZFD ' + (await page.evaluate(() => { const l = window.ZFD; window.ZFD = []; return l; })).join('\nZFD ')); console.log(`LOG ZFIGHT ${SH[i][1]} t=${(t0 + (t1 - t0) * f).toFixed(2)} blocos=${r[0]} ${JSON.stringify(r[1])}`); } } } console.log('zf fim', bad);
} else if (mode === 'frames') { await page.evaluate(() => window.NOQA = 1);  // node render.mjs frames <outdir> <list.json of frame numbers>  (RS scale) -> f%05d.jpg
  fs.mkdirSync(a1, { recursive: true }); const L = JSON.parse(fs.readFileSync(a2, 'utf8')); const t0 = Date.now(); let k = 0;
  for (const i of L) { const f = `${a1}/f${String(i).padStart(5, '0')}.jpg`; if (fs.existsSync(f)) continue; fs.writeFileSync(f, await grab(i / FPS)); if (++k % 60 === 0) console.log(`frame ${k}/${L.length}  ${((Date.now() - t0) / 1000 / k).toFixed(2)}s/f`); }
  console.log('FRAMES_DONE');
} else if (mode === 'fila') { await page.evaluate(() => window.NOQA = 1); // node render.mjs fila <dir> [names.json] : takes shots from the queue (lock = name.lock), one mp4 per shot, resumable
  fs.mkdirSync(a1, { recursive: true }); const SH = await page.evaluate(() => window.APP.shots), dur = await page.evaluate(() => window.APP.duration); const only = a2 ? new Set(JSON.parse(fs.readFileSync(a2, 'utf8'))) : null; const ord = SH.map((s, i) => i); const t0 = Date.now(); let fr = 0;
  for (const i of ord) { const [ta, nm] = SH[i]; if (only && !only.has(nm)) continue; const n0 = Math.ceil(ta * FPS - 1e-6), n1 = i + 1 < SH.length ? Math.ceil(SH[i + 1][0] * FPS - 1e-6) : Math.round(dur * FPS); const out = `${a1}/${nm}.mp4`; if (fs.existsSync(out)) continue; try { fs.writeFileSync(`${a1}/${nm}.lock`, (process.env.DONO || '0') + '\n', { flag: 'wx' }); } catch { continue; } if (fs.existsSync(out)) { fs.unlinkSync(`${a1}/${nm}.lock`); continue; }
    const tmp = `${a1}/${nm}.tmp.mp4`; const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'fast', '-crf', process.env.CRF || '14', '-pix_fmt', 'yuv420p', '-g', '60', '-video_track_timescale', '15360', '-threads', '1', tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let k = n0; k < n1; k++) { const b = await grab(k / FPS); fr++; if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r)); } const fim = new Promise(r => ff.on('close', r)); ff.stdin.end(); const cod = await fim; if (cod !== 0) { console.log('FFMPEG_CAIU', nm, cod); process.exit(1); } fs.renameSync(tmp, out); fs.unlinkSync(`${a1}/${nm}.lock`); console.log(`${nm} ${n1 - n0}f  ${((Date.now() - t0) / 1000 / fr).toFixed(2)}s/f`); { const mb = +fs.readFileSync('/proc/meminfo', 'utf8').match(/MemAvailable:\s+(\d+)/)[1] / 1024; if (mb < +(process.env.MEMIN || 2500)) { console.log('RECICLA memoria livre', Math.round(mb)); await browser.close(); process.exit(9); } } }
  console.log('FILA_FIM');
} else if (mode === 'video') { await page.evaluate(() => window.NOQA = 1);
  const dur = await page.evaluate(() => window.APP.duration);
  const from = parseFloat(a2 || '0'), to = parseFloat(a3 || dur);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=1080:1920:flags=lanczos', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', a1], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n0 = Math.round(from * FPS), n1 = Math.round(to * FPS); const t0 = Date.now();
  for (let i = n0; i < n1; i++) {
    const b = await grab(i / FPS); if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 60 === 0) console.log(`frame ${i}/${n1}  ${((Date.now() - t0) / 1000 / (i - n0 + 1)).toFixed(2)}s/f`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
}
await browser.close(); srv.close();
