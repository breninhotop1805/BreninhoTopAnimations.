// EP10 "Os bilhetes passarinho" — ORIGAMI paper birds (not real birds): folded paper cranes made of flat facets.
// One bird = 11 triangles. Each triangle has a FOLDED position (the crane) and a SHEET position (a flat note, fan-triangulated),
// so the same mesh can morph from the written note lying on a desk into the bird (fold animation) and the handwriting stays on
// the paper. Flocks use 3 InstancedMeshes (body, right wing, left wing) — hundreds of birds, wings hinged on the spine.
import * as THREE from 'three';
import { canvasTex, WORLD_FONT } from './kit.js';
const HY = 0.10;                                   // spine height (wing hinge) in bird-local units
// ---- folded triangles (bird-local: forward +z, up +y). part: 'b' body (rigid), 'R'/'L' wing (hinge-local: hinge line = z axis)
const A = [0, 0.10, 0.28], BK = [0, 0.10, -0.28], KL = [-0.075, -0.2, 0], KR = [0.075, -0.2, 0];
const N1 = [0, 0.56, 0.62], NA = [0, -0.095, 0.25], NC = [0, 0.012, 0.11], T1 = [0, 0.6, -0.7], TA = [0, 0.015, -0.11], TC = [0, -0.095, -0.25];
const W0 = [0, 0, 0.25], W1 = [0, 0, -0.25], WT = [0.86, 0.03, -0.16], WM = [0.43, 0.075, -0.205];
const mx = p => [-p[0], p[1], p[2]];
const TRIS = [
  ['b', [A, KL, BK]], ['b', [A, BK, KR]], ['b', [A, KR, KL]], ['b', [BK, KL, KR]],        // body (closed pyramid)
  ['b', [NC, NA, N1]], ['b', [N1, [0, 0.47, 0.585], [0, 0.44, 0.84]]], ['b', [TA, T1, TC]],   // neck, head (bent down), tail
  ['R', [W0, W1, WM]], ['R', [W0, WM, WT]], ['L', [mx(W0), mx(WM), mx(W1)]], ['L', [mx(W0), mx(WT), mx(WM)]] ];
// fan order around the sheet (adjacent paper regions -> neighbouring parts, so the writing flows over the bird)
const ORDER = [6, 0, 9, 10, 4, 5, 8, 7, 1, 2, 3];
export const SHEET = { w: 1.25, h: 0.9 };
const perim = (() => { const { w, h } = SHEET, P = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], L = 2 * (w + h), out = [];
  for (let i = 0; i <= 11; i++) { let d = (i / 11) * L + 0.21; d %= L; let k = 0; for (; k < 4; k++) { const a = P[k], b = P[(k + 1) % 4], s = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= s) { out.push([a[0] + (b[0] - a[0]) * d / s, a[1] + (b[1] - a[1]) * d / s]); break; } d -= s; } } return out; })();
// sheet triangles in the same slot order as TRIS
const SHEETT = []; ORDER.forEach((ti, slot) => { const a = perim[slot], b = perim[slot + 1]; SHEETT[ti] = [[0, 0, 0], [a[0], 0, a[1]], [b[0], 0, b[1]]]; });
const uvOf = p => [p[0] / SHEET.w + 0.5, 0.5 - p[2] / SHEET.h];
function partGeo(part) { const pos = [], uv = []; TRIS.forEach(([pp, tri], i) => { if (pp !== part) return; tri.forEach((v, k) => { pos.push(...v); uv.push(...uvOf(SHEETT[i][k])); }); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; }
// ---- paper textures (each flock has its own paper)
export function paperTex(o = {}) { return canvasTex(512, 384, (q, w, h) => { q.fillStyle = o.paper || '#fbfbf6'; q.fillRect(0, 0, w, h);
  if (o.lines !== false) { q.strokeStyle = o.lineCol || 'rgba(70,120,220,0.45)'; q.lineWidth = 3; for (let y = 46; y < h; y += 34) { q.beginPath(); q.moveTo(0, y); q.lineTo(w, y); q.stroke(); } }
  if (o.margin) { q.strokeStyle = 'rgba(230,60,70,0.55)'; q.lineWidth = 3; q.beginPath(); q.moveTo(64, 0); q.lineTo(64, h); q.stroke(); }
  if (o.scribble !== false) { q.strokeStyle = o.ink || 'rgba(30,50,150,0.75)'; q.lineWidth = 4; q.lineCap = 'round'; let s = o.seed || 3; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let y = 46 + 34; y < h - 20; y += 34) { let x = 80 + r() * 20; const x1 = w - 40 - r() * 120; q.beginPath(); q.moveTo(x, y - 8); while (x < x1) { const sw = 8 + r() * 14; q.quadraticCurveTo(x + sw / 2, y - 22 - r() * 6, x + sw, y - 8); x += sw + (r() < 0.15 ? 14 : 0); if (r() < 0.15) q.moveTo(x, y - 8); } q.stroke(); } }
  if (o.text) { q.fillStyle = o.ink || '#1e3296'; q.font = `900 ${o.size || 56}px ${WORLD_FONT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(o.text, w / 2, h * 0.5); }
  if (o.heart) { q.fillStyle = o.heart; for (const [x, y, k] of [[w * 0.82, h * 0.2, 1], [w * 0.18, h * 0.8, 0.7]]) { q.beginPath(); q.moveTo(x, y + 16 * k); q.bezierCurveTo(x - 30 * k, y - 4 * k, x - 16 * k, y - 26 * k, x, y - 10 * k); q.bezierCurveTo(x + 16 * k, y - 26 * k, x + 30 * k, y - 4 * k, x, y + 16 * k); q.fill(); } }
  if (o.age) { const gr = q.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, w * 0.7); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, o.age); q.fillStyle = gr; q.fillRect(0, 0, w, h); } }); }
export const paperMat = (tex, o = {}) => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88, side: THREE.DoubleSide, flatShading: true, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: o.glow ?? 0.07 });
// ---- bird orientation from a velocity (yaw toward v, pitch with climb, bank with turn)
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _h = new THREE.Matrix4(), _r = new THREE.Matrix4();
export function birdQuat(v, bank = 0, out = new THREE.Quaternion()) { const hz = Math.hypot(v.x, v.z); _e.set(-Math.atan2(v.y, Math.max(1e-4, hz)) * 0.7, Math.atan2(v.x, v.z), bank); return out.setFromEuler(_e); }
// flapping: angle of each wing (positive = tip up). Gliding = small amplitude; perched = folded slightly up.
export const flapA = (t, ph = 0, amp = 0.62, hz = 5.2) => 0.18 + amp * Math.sin((t * hz + ph) * Math.PI * 2);
// ---- a FLOCK: up to n birds, 3 instanced meshes. begin() / add(p, v, o) / end()
export class Flock { constructor(n, tex, o = {}) { this.n = n; this.mat = paperMat(tex, o); this.g = new THREE.Group(); this.name = o.name || 'bando'; this.g.name = this.name;
    this.body = new THREE.InstancedMesh(partGeo('b'), this.mat, n); this.wr = new THREE.InstancedMesh(partGeo('R'), this.mat, n); this.wl = new THREE.InstancedMesh(partGeo('L'), this.mat, n);
    for (const m of [this.body, this.wr, this.wl]) { m.castShadow = true; m.receiveShadow = false; m.frustumCulled = false; m.userData.dyn = true; m.userData.noOcc = true; this.g.add(m); }
    this.g.userData.dyn = true; this.g.userData.noOcc = true; this.pts = []; this.k = 0; this.scale = o.scale || 0.62; }
  begin() { this.k = 0; this.pts.length = 0; return this; }
  // p position, v velocity (heading); o: { a: wing angle, s: scale, bank, q: quaternion override }
  add(p, v, o = {}) { if (this.k >= this.n) return; const s = (o.s ?? 1) * this.scale; if (s < 0.01) return; const q = o.q || birdQuat(v, o.bank || 0, _q); _s.setScalar(s);
    _m.compose(p, q, _s); this.body.setMatrixAt(this.k, _m); const a = o.a ?? 0.2;
    _h.makeTranslation(0, HY, 0); _r.makeRotationZ(a); this.wr.setMatrixAt(this.k, _r.premultiply(_h).premultiply(_m));
    _r.makeRotationZ(-a); this.wl.setMatrixAt(this.k, _r.premultiply(_h).premultiply(_m)); this.pts.push({ p: p.clone(), s, perch: !!o.perch }); this.k++; }
  end() { for (const m of [this.body, this.wr, this.wl]) { m.count = this.k; m.instanceMatrix.needsUpdate = true; } this.g.visible = this.k > 0; return this; } }
// ---- ONE hero bird (close-ups): morphs sheet (k=0: a flat note) -> crane (k=1), wings flap with set(k, a)
export function foldBird(tex, o = {}) { const n = TRIS.length * 3; const pos = new Float32Array(n * 3), uv = []; TRIS.forEach(([pp, tri], i) => tri.forEach((v, k) => uv.push(...uvOf(SHEETT[i][k]))));
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const mesh = new THREE.Mesh(geo, o.mat || paperMat(tex, o)); mesh.castShadow = true; mesh.receiveShadow = true; const g = new THREE.Group(); g.add(mesh); g.userData.mesh = mesh;
  const sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  g.set = (k = 1, a = 0.2) => { let j = 0; TRIS.forEach(([pp, tri], i) => { const slot = ORDER.indexOf(i); const ki = sm((k - slot * 0.035) / 0.62); const lift = Math.sin(ki * Math.PI) * 0.12;
      tri.forEach((v, vi) => { let x = v[0], y = v[1], z = v[2]; if (pp !== 'b') { const ang = pp === 'R' ? a : -a; const c = Math.cos(ang), s = Math.sin(ang); const xx = x * c - y * s, yy = x * s + y * c; x = xx; y = yy + HY; }
        const f = SHEETT[i][vi]; pos[j++] = f[0] + (x - f[0]) * ki; pos[j++] = f[1] + 0.003 * slot * (1 - ki) + (y - f[1]) * ki + lift; pos[j++] = f[2] + (z - f[2]) * ki; }); });
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); };
  g.set(1, 0.2); return g; }
// ---- live note texture: handwriting appears letter by letter (k 0..1)
export function noteTex(text, o = {}) { const c = document.createElement('canvas'); c.width = 512; c.height = 384; const q = c.getContext('2d'); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; let last = -1;
  t.set = k => { const n = Math.round(Math.min(1, Math.max(0, k)) * text.length); if (n === last) return; last = n; q.fillStyle = o.paper || '#fbfbf6'; q.fillRect(0, 0, 512, 384); q.strokeStyle = 'rgba(70,120,220,0.45)'; q.lineWidth = 3; for (let y = 46; y < 384; y += 34) { q.beginPath(); q.moveTo(0, y); q.lineTo(512, y); q.stroke(); }
    q.strokeStyle = 'rgba(230,60,70,0.55)'; q.beginPath(); q.moveTo(48, 0); q.lineTo(48, 384); q.stroke(); q.fillStyle = o.ink || '#1e3296'; q.textAlign = 'center'; q.textBaseline = 'middle';
    const lines = text.split('\n'); let shown = n; const fs = o.size || 60; q.font = `900 ${fs}px ${WORLD_FONT}`; lines.forEach((ln, i) => { const s = ln.slice(0, Math.max(0, shown)); shown -= ln.length; q.fillText(s.padEnd(0), 270, 384 / 2 + (i - (lines.length - 1) / 2) * fs * 1.25); });
    if (o.heart && k >= 1) { const x = 440, y = 330; q.fillStyle = '#e8285a'; q.beginPath(); q.moveTo(x, y + 16); q.bezierCurveTo(x - 30, y - 4, x - 16, y - 26, x, y - 10); q.bezierCurveTo(x + 16, y - 26, x + 30, y - 4, x, y + 16); q.fill(); } t.needsUpdate = true; };
  t.set(1); return t; }
// ---- a paper FEATHER (pink, folded along the quill, cut fringes)
export function paperFeather(col = '#ff9ac8') { const g = new THREE.Group(); const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(0.22, 0.25, 0.2, 0.75, 0, 1.0); sh.bezierCurveTo(-0.2, 0.75, -0.22, 0.25, 0, 0);
  const tex = canvasTex(128, 256, (q, w, h) => { q.fillStyle = col; q.fillRect(0, 0, w, h); q.strokeStyle = 'rgba(255,255,255,0.7)'; q.lineWidth = 3; for (let y = 20; y < h; y += 18) { q.beginPath(); q.moveTo(w / 2, y); q.lineTo(4, y - 22); q.moveTo(w / 2, y); q.lineTo(w - 4, y - 22); q.stroke(); } q.fillStyle = 'rgba(0,0,0,0.25)'; q.fillRect(w / 2 - 2, 0, 4, h); });
  const geo = new THREE.ShapeGeometry(sh, 10); const p = geo.attributes.position; const uv = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, -Math.abs(x) * 0.35); uv.push(x / 0.5 + 0.5, y); } geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.85, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.08 })); m.rotation.x = -Math.PI / 2; m.castShadow = true; g.add(m);
  const quill = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.18, 6), new THREE.MeshStandardMaterial({ color: col })); quill.rotation.x = Math.PI / 2; quill.position.z = 0.08; g.add(quill); return g; }
export { HY };
