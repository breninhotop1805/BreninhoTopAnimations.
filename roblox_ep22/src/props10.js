// EP10 props: shoebox (hinged lid, full of folded notes), umbrella, eraser, bread crumbs, weekday board, folded note "302",
// the hero's LOCKER (hollow, hinged door, padlock, shelf), chalkboard with live text, history teacher's letter bundle.
import * as THREE from 'three';
import { mat, bx, obst, canvasTex, textTex, WORLD_FONT } from './kit.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (p, geo, m, x = 0, y = 0, z = 0) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true; p.add(me); return me; };
// ---- shoebox: base 1.9 x 0.9 x 1.2, lid hinged on the back edge (set(k): 0 closed .. 1 open), notes inside (fill 0..1)
export function shoeBox(o = {}) { const g = new THREE.Group(); g.name = 'caixa'; const W = 1.9, H = 0.9, D = 1.2, t = 0.05; const c = o.col || '#e8743a';
  bx(g, W, t, D, c, 0, t / 2, 0, { r: 0 }); for (const sx of [-1, 1]) bx(g, t, H, D, c, sx * (W / 2 - t / 2), H / 2, 0, { r: 0 }); for (const sz of [-1, 1]) bx(g, W, H, t, c, 0, H / 2, sz * (D / 2 - t / 2), { r: 0 });
  bx(g, W * 0.5, 0.36, 0.02, '#ffffff', 0, H * 0.5, D / 2 + 0.005, { r: 0 }); // label
  const hinge = new THREE.Group(); hinge.position.set(0, H, -D / 2); g.add(hinge); const lid = new THREE.Group(); hinge.add(lid); bx(lid, W + 0.08, 0.08, D + 0.08, o.lid || '#f4a03a', 0, 0.04, D / 2, { r: 0.02 }); for (const sx of [-1, 1]) bx(lid, 0.04, 0.3, D + 0.08, o.lid || '#f4a03a', sx * (W / 2 + 0.06), -0.1, D / 2, { r: 0 }); bx(lid, W + 0.08, 0.3, 0.04, o.lid || '#f4a03a', 0, -0.1, D + 0.06, { r: 0 });
  // folded notes stacked inside (instanced small folded papers)
  const nm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 0.05, 0.3), new THREE.MeshStandardMaterial({ color: '#fbfbf6', roughness: 0.9 }), 60); nm.castShadow = true; g.add(nm); const q = new THREE.Matrix4(), e = new THREE.Euler();
  g.fill = k => { const n = Math.round(60 * k); for (let i = 0; i < n; i++) { const L = Math.floor(i / 12), j = i % 12; e.set(0.1 * Math.sin(i * 3.1), i * 0.7, 0.12 * Math.cos(i * 2.3)); q.makeRotationFromEuler(e).setPosition(-0.7 + (j % 4) * 0.46, 0.1 + L * 0.13, -0.38 + Math.floor(j / 4) * 0.38); nm.setMatrixAt(i, q); } nm.count = n; nm.instanceMatrix.needsUpdate = true; };
  g.set = k => { hinge.rotation.x = -1.9 * k; }; g.fill(1); g.set(0); g.userData.size = { W, H, D }; return g; }
// ---- umbrella (canopy 8 coloured panels, shaft, J handle). Local: handle grip at origin, canopy above (+y)
export function umbrella() { const g = new THREE.Group(); g.name = 'guarda-chuva'; const R = 2.3, SH = 3.7;
  const tex = canvasTex(512, 64, (q, w, h) => { const cs = ['#ff4a8a', '#ffffff', '#3ab0e8', '#ffffff']; for (let i = 0; i < 8; i++) { q.fillStyle = cs[i % 4]; q.fillRect(i * w / 8, 0, w / 8 + 1, h); } });
  const can = new THREE.Mesh(new THREE.ConeGeometry(R, 0.95, 8, 3, true), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, side: THREE.DoubleSide })); can.position.y = SH + 0.45; can.castShadow = true; g.add(can);
  const shaft = M(g, new THREE.CylinderGeometry(0.05, 0.05, SH + 0.9, 10), mat('#2a2a30', { metal: 0.5, rough: 0.4 }), 0, (SH + 0.9) / 2, 0); M(g, new THREE.SphereGeometry(0.1, 10, 8), mat('#2a2a30'), 0, SH + 0.95, 0);
  const hd = M(g, new THREE.TorusGeometry(0.22, 0.07, 10, 16, Math.PI), mat('#e8283a', { rough: 0.4 }), 0.22, -0.02, 0); hd.rotation.z = Math.PI;
  g.userData.R = R; g.userData.top = SH + 0.95; g.userData.canY = SH; g.surfY = r => SH + 0.92 - (Math.min(r, R) / R) * 0.95; return g; }
// ---- pink eraser with a blue sleeve
export function eraser() { const g = new THREE.Group(); bx(g, 0.62, 0.22, 0.32, '#ff8ab0', 0, 0.11, 0, { r: 0.06 }); bx(g, 0.34, 0.24, 0.34, '#2a62d8', 0.1, 0.11, 0, { r: 0.02 }); return g; }
// ---- bread crumbs (instanced little cubes). set(list of positions)
export function crumbs(n = 40) { const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.07, 0), new THREE.MeshStandardMaterial({ color: '#e8b866', roughness: 0.9, flatShading: true }), n); m.castShadow = true; m.frustumCulled = false; const q = new THREE.Matrix4(), e = new THREE.Euler();
  m.set = pts => { pts.slice(0, n).forEach((p, i) => { e.set(i, i * 2, i * 3); q.makeRotationFromEuler(e).setPosition(p); m.setMatrixAt(i, q); }); m.count = Math.min(n, pts.length); m.instanceMatrix.needsUpdate = true; }; m.set([]); return m; }
// ---- weekday board (flip sign): set(oldTxt, newTxt, k)
export function dayBoard(p, x, y, z, ry = 0) { const g = new THREE.Group(); p.add(g); g.position.set(x, y, z); g.rotation.y = ry; bx(g, 6.4, 2.6, 0.2, '#1a1a22', 0, 0, -0.05, { r: 0.1 }); const W = 5.9, H = 2.1;
  const mk = () => { const c = document.createElement('canvas'); c.width = 1024; c.height = 360; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { c, t }; };
  const draw = (o, txt, col) => { const q = o.c.getContext('2d'); q.fillStyle = col; q.fillRect(0, 0, 1024, 360); q.fillStyle = '#ffffff'; q.font = `900 190px ${WORLD_FONT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(txt, 512, 190); o.t.needsUpdate = true; };
  const A = mk(), B = mk(); const top = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: A.t, emissive: '#ffffff', emissiveMap: A.t, emissiveIntensity: 0.25 })); top.position.z = 0.07; g.add(top);
  const flipG = new THREE.Group(); flipG.position.set(0, H / 2, 0.1); g.add(flipG); const flip = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: B.t, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: B.t, emissiveIntensity: 0.25 })); flip.position.y = -H / 2; flipG.add(flip);
  let last = ''; g.set = (oldT, newT, k, oc = '#2a8ad8', nc = '#e8283a') => { const key = oldT + newT; if (key !== last) { last = key; draw(B, oldT, oc); draw(A, newT, nc); } flipG.rotation.x = -Math.PI * Math.min(1, Math.max(0, k)) * 0.98; flip.visible = k < 0.97; }; g.set('SEGUNDA', 'SEGUNDA', 1); return g; }
// ---- chalkboard with live text lines: set(lines[], k reveal 0..1)
export function chalkBoard(p, x, y, z, ry = 0, o = {}) { const g = new THREE.Group(); p.add(g); g.position.set(x, y, z); g.rotation.y = ry; const W = o.w || 11, H = o.h || 4.6; bx(g, W + 0.5, H + 0.5, 0.2, '#b07a4a', 0, 0, -0.05); bx(g, W * 0.9, 0.18, 0.5, '#b07a4a', 0, -H / 2 - 0.2, 0.25);
  const c = document.createElement('canvas'); c.width = 1100; c.height = 460; const q = c.getContext('2d'); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; let last = '';
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 })); pl.position.z = 0.07; g.add(pl);
  g.set = (lines, k = 1) => { k = Math.round(Math.min(1, Math.max(0, k)) * 30) / 30; const key = lines.join('|') + k; if (key === last) return; last = key; q.fillStyle = '#2a5a3a'; q.fillRect(0, 0, 1100, 460); q.fillStyle = 'rgba(255,255,255,0.06)'; for (let i = 0; i < 40; i++) q.fillRect((i * 97) % 1100, (i * 53) % 460, 120, 3);
    const tot = lines.reduce((a, l) => a + l.length, 0); let n = Math.round(tot * k); q.fillStyle = '#f4f4ec'; q.textAlign = 'center'; q.textBaseline = 'middle'; lines.forEach((l, i) => { const fs = i === 0 ? 120 : 74; q.font = `900 ${fs}px ${WORLD_FONT}`; q.fillText(l.slice(0, Math.max(0, n)), 550, lines.length === 1 ? 230 : 130 + i * 170); n -= l.length; });
    // a little timeline drawing for HISTÓRIA
    if (o.timeline && k >= 1) { q.strokeStyle = '#f4f4ec'; q.lineWidth = 8; q.beginPath(); q.moveTo(160, 380); q.lineTo(940, 380); q.stroke(); for (let i = 0; i < 5; i++) { q.beginPath(); q.moveTo(200 + i * 180, 360); q.lineTo(200 + i * 180, 400); q.stroke(); } } tex.needsUpdate = true; };
  g.set(['']); return g; }
// ---- the HERO's locker: hollow cabinet (open front), shelf, hinged door (pivot on the -x local side), padlock. Local: front faces +z
export function heroLocker(s, col = '#2a8ad8') { const g = new THREE.Group(); g.name = 'armario'; const w = 1.5, H = 7.2, D = 1.6, t = 0.08; const dark = '#1f5a9a';
  bx(g, w, t, D, dark, 0, t / 2, 0, { r: 0 }); bx(g, w, t, D, col, 0, H - t / 2, 0, { r: 0 }); for (const sx of [-1, 1]) bx(g, t, H, D, col, sx * (w / 2 - t / 2), H / 2, 0, { r: 0 }); bx(g, w, H, t, dark, 0, H / 2, -D / 2 + t / 2, { r: 0 });
  bx(g, w - 2 * t, 0.08, D - t, '#c8c8d0', 0, 3.3, 0, { r: 0 }); bx(g, w - 2 * t, 0.08, D - t, '#c8c8d0', 0, 5.4, 0, { r: 0 });
  const hinge = new THREE.Group(); hinge.position.set(-w / 2, 0, D / 2); g.add(hinge); const leaf = new THREE.Group(); leaf.position.set(w / 2, 0, 0); hinge.add(leaf);
  const slab = bx(leaf, w - 0.04, H - 0.04, 0.08, col, 0, H / 2, 0.04, { r: 0.02 }); for (let v = 0; v < 4; v++) bx(leaf, w * 0.55, 0.06, 0.05, '#1f5a9a', 0, H * 0.86 - v * 0.2, 0.1, { r: 0 }); bx(leaf, 0.1, 0.45, 0.1, '#c8c8c8', w * 0.3, H * 0.52, 0.12, { r: 0.02 });
  const lock = new THREE.Group(); lock.position.set(w * 0.3, H * 0.44, 0.2); leaf.add(lock); bx(lock, 0.34, 0.3, 0.14, '#d8b040', 0, 0, 0, { r: 0.05 }); const sh = M(lock, new THREE.TorusGeometry(0.11, 0.03, 8, 16, Math.PI), mat('#c8c8d0', { metal: 0.7, rough: 0.3 }), 0, 0.15, 0); g.userData.shackle = sh;
  g.set = k => { hinge.rotation.y = -1.9 * k; }; g.unlock = k => { sh.position.y = 0.15 + 0.12 * k; }; g.set(0); if (s) obst(s, g, 'armario'); g.userData.slab = slab; return g; }
// ---- the folded note "302" (two halves, V-folded) with set(open k): 0 folded (number outside) .. 1 open flat (message inside)
export function foldedNote(outside = '302', inside = 'ATÉ QUE\nENFIM') { const g = new THREE.Group(); const W = 1.0, H = 0.72;
  const tOut = canvasTex(512, 368, (q, w, h) => { q.fillStyle = '#ffd0e4'; q.fillRect(0, 0, w, h); q.strokeStyle = 'rgba(255,255,255,0.7)'; q.lineWidth = 3; for (let y = 40; y < h; y += 32) { q.beginPath(); q.moveTo(0, y); q.lineTo(w, y); q.stroke(); } q.fillStyle = '#c8285a'; q.font = `900 170px ${WORLD_FONT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(outside, w / 2, h / 2 + 8); });
  const tIn = canvasTex(1024, 736, (q, w, h) => { q.fillStyle = '#fff0f6'; q.fillRect(0, 0, w, h); q.strokeStyle = 'rgba(255,120,170,0.4)'; q.lineWidth = 4; for (let y = 70; y < h; y += 64) { q.beginPath(); q.moveTo(0, y); q.lineTo(w, y); q.stroke(); } q.fillStyle = '#c8285a'; q.font = `900 150px ${WORLD_FONT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; inside.split('\n').forEach((l, i, a) => q.fillText(l, w / 2, h / 2 + (i - (a.length - 1) / 2) * 170));
    const x = w * 0.86, y = h * 0.84; q.beginPath(); q.moveTo(x, y + 30); q.bezierCurveTo(x - 60, y - 10, x - 30, y - 55, x, y - 22); q.bezierCurveTo(x + 30, y - 55, x + 60, y - 10, x, y + 30); q.fill(); });
  // bottom half (fixed) shows the lower half of the inside; top half hinges on the middle crease
  const half = (tex, v0, v1, flip) => { const geo = new THREE.PlaneGeometry(W, H / 2); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) { uv.setY(i, v0 + uv.getY(i) * (v1 - v0)); if (flip) uv.setX(i, 1 - uv.getX(i)); } return geo; };
  const lowIn = new THREE.Mesh(half(tIn, 0, 0.5), new THREE.MeshStandardMaterial({ map: tIn, roughness: 0.9 })); lowIn.rotation.x = -Math.PI / 2; lowIn.position.set(0, 0.002, H / 4); g.add(lowIn);
  const lowOut = new THREE.Mesh(new THREE.PlaneGeometry(W, H / 2), mat('#ffd0e4', { rough: 0.9 })); lowOut.rotation.x = Math.PI / 2; lowOut.position.set(0, -0.002, H / 4); g.add(lowOut);
  const hinge = new THREE.Group(); g.add(hinge); const upIn = new THREE.Mesh(half(tIn, 0.5, 1), new THREE.MeshStandardMaterial({ map: tIn, roughness: 0.9 })); upIn.rotation.x = -Math.PI / 2; upIn.position.set(0, 0.002, -H / 4); hinge.add(upIn);
  const upOut = new THREE.Mesh(new THREE.PlaneGeometry(W, H / 2), new THREE.MeshStandardMaterial({ map: tOut, roughness: 0.9 })); upOut.rotation.set(Math.PI / 2, 0, 0); upOut.position.set(0, -0.002, -H / 4); hinge.add(upOut);
  for (const m of [lowIn, lowOut, upIn, upOut]) { m.castShadow = true; m.material.side = THREE.FrontSide; }
  g.set = k => { hinge.rotation.x = Math.PI * 0.985 * (1 - Math.min(1, Math.max(0, k))); }; g.set(0); g.userData.W = W; g.userData.H = H; return g; }
// ---- a bundle of resignation letters (envelopes) tied with string, for the history teacher's hands
export function letterBundle() { const g = new THREE.Group(); for (let i = 0; i < 6; i++) bx(g, 1.0, 0.05, 0.62, i % 2 ? '#f4e8c8' : '#efe0b8', 0.02 * Math.sin(i * 2), 0.03 + i * 0.055, 0.02 * Math.cos(i * 3), { r: 0.01 }); bx(g, 0.06, 0.38, 0.66, '#c8283a', 0, 0.18, 0, { r: 0.01 }); bx(g, 1.04, 0.38, 0.06, '#c8283a', 0, 0.18, 0, { r: 0.01 }); return g; }
// ---- broom (janitor): handle along +y, bristles at the bottom
export function broom() { const g = new THREE.Group(); M(g, new THREE.CylinderGeometry(0.06, 0.06, 5.4, 10), mat('#c8904a'), 0, 2.9, 0); bx(g, 1.2, 0.3, 0.3, '#e8283a', 0, 0.45, 0, { r: 0.05 }); const br = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.42, 0.26), mat('#e8c06a', { rough: 1 })); br.position.y = 0.2; br.castShadow = true; g.add(br); return g; }
