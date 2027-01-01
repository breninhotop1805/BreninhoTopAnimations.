// EP12 "Comando de admin" props: the ADMIN PHONE (live screen UI drawn by me: lock, command panel, typing, results, lists), pizza rain
// (instanced, real fall + spin + lands flat), calabresa slice, TV + console, blanket (folded / draped), ADMIN badge (billboard).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, bx, canvasTex, WORLD_FONT, TEX } from './kit.js';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const F = (w, px) => `${w} ${px}px ${WORLD_FONT}`;
// ======================= ADMIN PHONE =======================
// st = { mode, day, time, ...per mode }  modes: home | lock | panel | type | done | list | search | none | create | final | off | count
const SW = 540, SH = 1000;
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function hat(g, x, y, s) { g.fillStyle = '#2a4ad8'; g.fillRect(x - s * 0.5, y - s * 0.9, s, s * 0.8); g.fillRect(x - s * 0.8, y - s * 0.12, s * 1.6, s * 0.2); g.fillStyle = '#e8283a'; g.fillRect(x - s * 0.5, y - s * 0.38, s, s * 0.16); }
function drawUI(g, st, t) { const P = { bg0: '#141a3a', bg1: '#3a1a5a', gold: '#ffc83a', cy: '#3ad8ff', red: '#ff4a5a', grn: '#3ae87a', wh: '#ffffff' };
  const gr = g.createLinearGradient(0, 0, 0, SH); gr.addColorStop(0, st.bgA || P.bg0); gr.addColorStop(1, st.bgB || P.bg1); g.fillStyle = gr; g.fillRect(0, 0, SW, SH);
  if (st.mode === 'off') { g.fillStyle = '#05060a'; g.fillRect(0, 0, SW, SH); return; }
  g.textBaseline = 'middle'; g.textAlign = 'center';
  // status bar
  g.fillStyle = 'rgba(255,255,255,0.85)'; g.font = F(800, 30); g.textAlign = 'left'; g.fillText(st.time || '19:42', 34, 40); g.textAlign = 'right'; g.fillText('▮▮▮  87%', SW - 30, 40); g.textAlign = 'center';
  const head = (txt, col = P.gold, y = 128) => { g.fillStyle = col; g.font = F(900, 54); g.fillText(txt, SW / 2, y); };
  const badge = (y = 210) => { rr(g, SW / 2 - 120, y - 30, 240, 60, 30); g.fillStyle = 'rgba(255,200,58,0.18)'; g.fill(); g.lineWidth = 4; g.strokeStyle = P.gold; g.stroke(); g.fillStyle = P.gold; g.font = F(900, 32); g.fillText('ADMIN', SW / 2, y + 2); };
  if (st.day) { g.fillStyle = 'rgba(255,255,255,0.95)'; g.font = F(900, 76); g.fillText(st.day, SW / 2, 150); }
  if (st.mode === 'lock') { g.fillStyle = '#fff'; g.font = F(900, 120); g.fillText(st.time || '19:42', SW / 2, st.day ? 280 : 210); g.font = F(800, 34); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillText('DIGITE A SENHA', SW / 2, 400);
    const n = st.n || 0; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(SW / 2 - 147 + i * 42, 470, 13, 0, 7); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke(); if (i < n) { g.fillStyle = st.ok ? P.grn : '#fff'; g.fill(); } }
    if (st.digits) { g.font = F(900, 50); g.fillStyle = P.gold; g.fillText(st.digits, SW / 2, 540); }
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '']; keys.forEach((k, i) => { if (!k) return; const x = SW / 2 + ((i % 3) - 1) * 150, y = 640 + Math.floor(i / 3) * 105; g.beginPath(); g.arc(x, y, 44, 0, 7); g.fillStyle = st.press === k ? 'rgba(255,200,58,0.9)' : 'rgba(255,255,255,0.16)'; g.fill(); g.fillStyle = '#fff'; g.font = F(800, 46); g.fillText(k, x, y + 2); });
    if (st.ok) { g.fillStyle = 'rgba(30,200,110,' + cl(st.ok) * 0.9 + ')'; g.fillRect(0, 0, SW, SH); g.fillStyle = '#fff'; g.font = F(900, 92); g.fillText('ENTROU', SW / 2, 470); g.lineWidth = 22; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(SW / 2 - 70, 620); g.lineTo(SW / 2 - 15, 675); g.lineTo(SW / 2 + 85, 565); g.stroke(); }
    return; }
  if (st.mode === 'home') { badge(st.day ? 240 : 140); return; }
  if (st.mode === 'panel' || st.mode === 'list') { const T = st.mode === 'list'; head(T ? 'MAIS USADOS' : 'COMANDOS', P.gold, st.day ? 250 : 130); badge(st.day ? 320 : 205);
    const rows = st.rows || []; const y0 = st.day ? 400 : 290; rows.forEach((r, i) => { const a = cl((st.reveal ?? 99) - i); if (a <= 0) return; const y = y0 + i * 118 - (st.scroll || 0); if (y < 250 || y > SH - 40) return; g.globalAlpha = a;
      rr(g, 30, y, SW - 60, 100, 24); g.fillStyle = st.hl === i ? 'rgba(255,200,58,0.35)' : 'rgba(255,255,255,0.1)'; g.fill(); if (st.hl === i) { g.lineWidth = 5; g.strokeStyle = P.gold; g.stroke(); }
      g.fillStyle = r[2] || P.cy; rr(g, 48, y + 18, 64, 64, 16); g.fill(); g.fillStyle = '#fff'; g.font = F(900, 40); g.fillText(r[3] || '/', 80, y + 52);
      g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = F(900, r[0].length > 14 ? 30 : 38); g.fillText(r[0], 130, y + 40); g.font = F(700, 25); g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillText(r[1] || '', 130, y + 76);
      if (T && r[4]) { hat(g, SW - 78, y + 62, 34); } g.textAlign = 'center'; g.globalAlpha = 1; }); return; }
  if (st.mode === 'type' || st.mode === 'search' || st.mode === 'none' || st.mode === 'create' || st.mode === 'done' || st.mode === 'final') {
    const S = st.mode === 'search' || st.mode === 'none'; head(st.title || (S ? 'BUSCAR' : st.mode === 'create' ? 'NOVO COMANDO' : 'COMANDO'), st.mode === 'create' ? P.gold : P.cy, st.day ? 250 : 140); if (!S) badge(st.day ? 320 : 215);
    const y = st.day ? 400 : 300; rr(g, 34, y, SW - 68, 110, 26); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fill(); g.lineWidth = 5; g.strokeStyle = st.err ? P.red : st.mode === 'create' || st.mode === 'final' ? P.gold : P.cy; g.stroke();
    const txt = (S ? '' : '/') + (st.text || ''); const cur = (Math.floor(t * 3) % 2 === 0 && !st.noCur) ? '|' : ''; g.textAlign = 'left'; g.font = F(900, txt.length > 11 ? 50 : 60); g.fillStyle = st.mode === 'create' || st.mode === 'final' ? P.gold : '#fff'; g.fillText(txt + cur, 64, y + 57); g.textAlign = 'center';
    if (st.target) { g.font = F(800, 34); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillText('ALVO:', SW / 2, y + 170); g.font = F(900, 54); g.fillStyle = '#fff'; g.fillText(st.target, SW / 2, y + 230); }
    // ENTER button
    if (st.enter != null) { const p = cl(st.enter); const by = SH - 210; rr(g, 70, by + p * 8, SW - 140, 120, 34); g.fillStyle = p > 0.5 ? '#ffe070' : P.gold; g.fill(); g.fillStyle = '#2a1a0a'; g.font = F(900, 56); g.fillText('ENTER', SW / 2, by + 62 + p * 8); }
    if (st.mode === 'none') { g.fillStyle = P.red; g.font = F(900, 64); g.fillText(st.big || '0 COMANDOS', SW / 2, 620); g.font = F(800, 32); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillText(st.small || 'NENHUM RESULTADO', SW / 2, 690); }
    if (st.err) { rr(g, 40, 560, SW - 80, 200, 30); g.fillStyle = 'rgba(255,74,90,0.25)'; g.fill(); g.lineWidth = 5; g.strokeStyle = P.red; g.stroke(); g.fillStyle = P.red; g.font = F(900, 52); g.fillText('COMANDO', SW / 2, 625); g.fillText('NÃO EXISTE', SW / 2, 695); }
    if (st.ok) { const a = cl(st.ok); g.globalAlpha = a; g.beginPath(); g.arc(SW / 2, 660, 110, 0, 7); g.fillStyle = st.mode === 'create' || st.mode === 'final' ? P.gold : P.grn; g.fill(); g.lineWidth = 24; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(SW / 2 - 52, 662); g.lineTo(SW / 2 - 10, 705); g.lineTo(SW / 2 + 60, 615); g.stroke();
      g.fillStyle = '#fff'; g.font = F(900, 42); g.fillText(st.okTxt || 'EXECUTADO', SW / 2, 820); g.globalAlpha = 1; }
    return; }
  if (st.mode === 'count') { head('/comer', P.cy, 150); g.fillStyle = '#fff'; g.font = F(900, 170); g.fillText(st.text || '00:10', SW / 2, 470); g.font = F(800, 34); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillText('TEMPO RESTANTE', SW / 2, 600);
    rr(g, 60, 680, SW - 120, 40, 20); g.fillStyle = 'rgba(255,255,255,0.15)'; g.fill(); rr(g, 60, 680, (SW - 120) * cl(st.p ?? 1), 40, 20); g.fillStyle = P.grn; g.fill(); return; }
}
export function adminPhone(col = '#1c1c26') { const g = new THREE.Group(); g.name = 'celular';
  bx(g, 0.44, 0.82, 0.07, col, 0, 0, 0, { r: 0.05 }); const c = document.createElement('canvas'); c.width = SW; c.height = SH; const ctx = c.getContext('2d'); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.39, 0.74), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); sc.position.z = 0.0365; g.add(sc); g.screen = sc;
  const cam = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.01, 12), mat('#0a0a10')); cam.rotation.x = Math.PI / 2; cam.position.set(0.12, 0.33, -0.037); g.add(cam);
  let last = ''; g.draw = (st, t = 0) => { const k = JSON.stringify(st) + (st.mode === 'type' || st.mode === 'search' || st.mode === 'create' ? Math.floor(t * 3) % 2 : ''); if (k === last) return; last = k; drawUI(ctx, st, t); tex.needsUpdate = true; };
  g.draw({ mode: 'home' }); return g; }
// ======================= ADMIN BADGE (floats over a parent's head) =======================
export function adminBadge() { const g = new THREE.Group(); g.name = 'admin'; g.userData.billboard = true; g.userData.dyn = true; g.userData.noOcc = true;
  const t = canvasTex(512, 200, (q, w, h) => { q.clearRect(0, 0, w, h); q.fillStyle = '#ffc83a'; q.beginPath(); q.roundRect(8, 30, w - 16, h - 46, 60); q.fill(); q.lineWidth = 12; q.strokeStyle = '#ffffff'; q.stroke(); q.fillStyle = '#3a1a00'; q.font = F(900, 96); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('ADMIN', w / 2, h / 2 + 12); });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; const p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.6), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false })); g.add(p);
  // little 3D crown on top
  const cm = new THREE.MeshStandardMaterial({ color: '#ffd23a', metalness: 0.6, roughness: 0.3, emissive: '#7a5000', emissiveIntensity: 0.4 }); const cr = new THREE.Group(); cr.position.y = 0.42; g.add(cr);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.12, 20, 1, true), cm); cr.add(band); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const sp = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 8), cm); sp.position.set(Math.sin(a) * 0.24, 0.15, Math.cos(a) * 0.24); cr.add(sp); }
  g.set = (k, t = 0) => { const e = cl(k); g.visible = e > 0.001; const s = e < 1 ? e * (1 + 0.25 * Math.sin(e * Math.PI)) : 1; g.scale.setScalar(Math.max(0.001, s) * (g.userData.sc || 1)); cr.rotation.y = t * 1.5; }; return g; }
// ======================= PIZZA =======================
function sliceGeo(top = 'pep') { const L = 1.25, A = 0.42; const sh = new THREE.Shape(); sh.moveTo(0, 0); for (let i = 0; i <= 10; i++) { const a = -A + 2 * A * i / 10; sh.lineTo(Math.sin(a) * L, Math.cos(a) * L); } sh.lineTo(0, 0);
  const base = new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: false }); base.rotateX(-Math.PI / 2); const col = (geo, c) => { const C = new THREE.Color(c); const n = geo.attributes.position.count; const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) C.toArray(a, i * 3); geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); geo.deleteAttribute('uv'); return geo; };
  const G = [col(base.toNonIndexed(), '#ffc83a')]; const crust = new THREE.TorusGeometry(L, 0.11, 6, 12, 2 * A); crust.rotateZ(Math.PI / 2 - A); crust.rotateX(-Math.PI / 2); crust.translate(0, 0.08, 0); G.push(col(crust.toNonIndexed(), '#c8782a'));
  const dots = top === 'cal' ? [[0, 0.5], [0.22, 0.82], [-0.22, 0.82], [0, 1.0], [0.12, 0.3]] : [[0, 0.45], [0.2, 0.8], [-0.2, 0.8], [0, 1.0]];
  for (const [x, z] of dots) { const d = new THREE.CylinderGeometry(top === 'cal' ? 0.1 : 0.12, top === 'cal' ? 0.1 : 0.12, 0.05, 14); d.translate(x, 0.0, z); G.push(col(d.toNonIndexed(), top === 'cal' ? '#a8283a' : '#d8282a'));
    if (top === 'cal') { const r = new THREE.TorusGeometry(0.1, 0.018, 4, 14); r.rotateX(Math.PI / 2); r.translate(x, 0.03, z); G.push(col(r.toNonIndexed(), '#e8a0a0')); } }
  if (top === 'cal') for (const [x, z] of [[0.1, 0.62], [-0.12, 0.45], [0.05, 0.9]]) { const o = new THREE.TorusGeometry(0.07, 0.02, 4, 10); o.rotateX(Math.PI / 2); o.translate(x, 0.0, z); G.push(col(o.toNonIndexed(), '#f4f0e0')); }
  for (const g of G) if (!g.attributes.normal) g.computeVertexNormals(); const m = mergeGeometries(G.map(g => { const k = g.clone(); for (const a of Object.keys(k.attributes)) if (!['position', 'normal', 'color'].includes(a)) k.deleteAttribute(a); return k; })); m.translate(0, 0, -0.62); return m; }
const PMAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 });
export function pizzaSlice(top = 'pep') { const m = new THREE.Mesh(sliceGeo(top), PMAT); m.castShadow = true; m.name = top === 'cal' ? 'calabresa' : 'pizza'; return m; }
// rain: n slices over the box [x0,x1]x[z0,z1]; set(t, k) k = 0..1 amount falling (k<0 = going back UP, the undo)
export function pizzaRain(n = 260) { const geo = sliceGeo('pep'); const im = new THREE.InstancedMesh(geo, PMAT, n); im.castShadow = true; im.name = 'chuva-pizza'; im.frustumCulled = false; im.userData.dyn = true;
  const R = []; for (let i = 0; i < n; i++) R.push({ u: (i * 0.618034) % 1, v: (i * 0.7548776) % 1, ph: (i * 0.5698403) % 1, s: 0.85 + ((i * 0.31) % 0.4), a: i * 2.39 });
  const O = new THREE.Object3D(); im.box = [-40, 40, -30, 30]; im.ground = 0.06; im.H = 46;
  // t = seconds since the rain started; rate = how many seconds it takes for all to start; fall speed v (u/s); undo u0..1 brings them back up
  im.set = (t, o = {}) => { const [x0, x1, z0, z1] = im.box; const rate = o.rate ?? 2.0, v = o.v ?? 22, up = o.up ?? 0; let k = 0;
    for (let i = 0; i < n; i++) { const r = R[i]; const t0 = r.ph * rate; const dt = t - t0; const x = x0 + (x1 - x0) * r.u, z = z0 + (z1 - z0) * r.v; let y, rx, rz, ry = r.a;
      if (dt < 0) { y = im.H + 20; rx = 0; rz = 0; } else { y = im.H - v * dt - 4 * dt * dt; if (y <= im.ground + (i % 3) * 0.06) { y = im.ground + (i % 3) * 0.06; rx = 0; rz = 0; } else { rx = dt * 7 + r.a; rz = dt * 5; ry += dt * 3; } }
      if (up > 0) { const e = up * up; y = y + e * (im.H + 10 - y); rx += up * 9; }
      O.position.set(x, y, z); O.rotation.set(rx, ry, rz); O.scale.setScalar(r.s * (o.scale ?? 1)); O.updateMatrix(); im.setMatrixAt(k++, O.matrix); }
    im.count = k; im.instanceMatrix.needsUpdate = true; }; im.set(-1); return im; }
// ======================= TV + console (living room) =======================
export function tvSet(p, s, x, z, ry, obst) { const g = new THREE.Group(); p.add(g); g.position.set(x, 0, z); g.rotation.y = ry; const st = bx(g, 6.2, 1.8, 1.8, '#c8864a', 0, 0.9, 0, { r: 0.08 }); for (const sx of [-1, 1]) bx(g, 2.7, 1.2, 0.06, '#a86a3a', sx * 1.45, 0.9, 0.91, { r: 0.03 });
  bx(g, 0.5, 0.9, 0.3, '#26262c', 0, 2.25, -0.2); const fr = bx(g, 6.0, 3.5, 0.25, '#1a1a20', 0, 4.4, -0.2, { r: 0.08 });
  const tex = canvasTex(512, 300, (q, w, h) => { const gr = q.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5ac8ff'); gr.addColorStop(1, '#bfe8ff'); q.fillStyle = gr; q.fillRect(0, 0, w, h); q.fillStyle = '#3ab04a'; q.fillRect(0, h * 0.72, w, h); q.fillStyle = '#8a5a2a'; q.fillRect(0, h * 0.8, w, h);
    for (let i = 0; i < 6; i++) { q.fillStyle = '#f4c03a'; q.beginPath(); q.arc(60 + i * 75, h * 0.45 + (i % 2) * 20, 14, 0, 7); q.fill(); } q.fillStyle = '#e8283a'; q.fillRect(140, h * 0.55, 34, 50); q.fillStyle = '#ffd0a0'; q.fillRect(144, h * 0.5, 26, 24); q.fillStyle = '#fff'; q.font = F(900, 30); q.fillText('SCORE 0240', 16, 36); });
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.15), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); sc.position.set(0, 4.4, -0.05); g.add(sc);
  bx(g, 1.4, 0.3, 1.0, '#f4f4f4', -1.6, 1.95, 0.1, { r: 0.08 }); if (obst) obst(s, st, 'rack'); if (obst) obst(s, fr, 'tv'); g.screen = sc; return g; }
// ======================= BLANKET (manta) =======================
const plaidT = () => canvasTex(256, 256, (q, w, h) => { q.fillStyle = '#f2a0b8'; q.fillRect(0, 0, w, h); q.globalAlpha = 0.55; for (let i = 0; i < 8; i++) { q.fillStyle = i % 2 ? '#ffffff' : '#e8507a'; q.fillRect(i * 32, 0, 12, h); q.fillRect(0, i * 32, w, 12); } q.globalAlpha = 1; }, [2, 1]);
export function blanket() { const g = new THREE.Group(); g.name = 'manta'; const m = new THREE.MeshStandardMaterial({ map: plaidT(), roughness: 0.95, side: THREE.DoubleSide });
  // draped: unit arch (x -0.5..0.5 along the body, z -0.5..0.5 across, y 0..1 = cushion..top of the body); folded: soft block
  const geo = new THREE.PlaneGeometry(1, 1, 28, 16); geo.rotateX(-Math.PI / 2); const P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); const a = Math.abs(z); const y = Math.sqrt(Math.max(0, 1 - Math.pow(a / 0.5, 2.2))); const ex = Math.abs(x) > 0.46 ? 1 - (Math.abs(x) - 0.46) * 3 : 1; P.setY(i, Math.max(0, y) * ex); } geo.computeVertexNormals();
  const sh = new THREE.Mesh(geo, m); sh.castShadow = true; sh.receiveShadow = true; g.add(sh); const fold = bx(g, 1.5, 0.45, 1.1, m, 0, 0, 0, { r: 0.18 }); g.shell = sh; g.fold = fold;
  // set(k, box): k 0 folded (g.position = hands), 1 draped over box = THREE.Box3 of the body (world) with the cushion height `base`
  g.set = (k, box, base) => { k = cl(k); fold.visible = k < 0.2; fold.scale.setScalar(Math.max(0.001, 1 - k * 4)); sh.visible = k > 0.05 && !!box; if (!box) return; const c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
    const L = (sz.x + 0.3) * (0.12 + 0.88 * k), Wd = sz.z + 0.7, Hh = (box.max.y + 0.1 - base) ; sh.position.set(c.x - g.position.x + (1 - k) * 0.0, base - g.position.y, c.z - g.position.z); sh.scale.set(L, Math.max(0.05, Hh * (0.4 + 0.6 * k)), Wd); }; g.set(0); return g; }
// mute icon / speaker with an X — FX sprite texture is drawn in main; here the 3D zipper on the mouth is a face; nothing else needed.
