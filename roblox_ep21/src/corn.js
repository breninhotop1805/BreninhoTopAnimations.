// EP21 — CORN: one merged plant geometry (tapered stalk with nodes, curved ribbon leaves that droop, husked ears with silk, tassel on top),
// vertex coloured (dark green base -> lighter tips, dry yellowish lower leaves), drawn with InstancedMesh. Wind = vertex shader sway (∝ height²),
// uniform CORN_T.value = time. Two levels: 'hi' (near) and 'lo' (far mass). field(s, o) fills a rectangle with rows, skipping clearings.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const CORN_T = { value: 0 };
const rng = seed => { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
const C = (h) => new THREE.Color(h);
function paint(g, fn) { const p = g.attributes.position, n = p.count, col = new Float32Array(n * 3); const c = new THREE.Color(); for (let i = 0; i < n; i++) { fn(c, p.getX(i), p.getY(i), p.getZ(i), i); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g; }
// a leaf: ribbon along a curve leaving the stalk at height y0, direction ang, rising then drooping; width tapered, slight fold (V section)
function leaf(y0, ang, len, w, droop, segs, base, tip, r) { const pos = [], idx = []; const P = []; for (let i = 0; i <= segs; i++) { const u = i / segs; const out = len * u; const up = len * (0.55 * u - droop * u * u); P.push([out, y0 + up]); }
  for (let i = 0; i <= segs; i++) { const u = i / segs; const hw = w * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.08)) * (1 - 0.15 * u); const [o, y] = P[i]; const fold = hw * 0.35;
    pos.push(o, y, -hw, o, y + fold * 0.6, 0, o, y, hw); }
  for (let i = 0; i < segs; i++) for (let k = 0; k < 2; k++) { const a = i * 3 + k, b = a + 1, c = a + 3, d = a + 4; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.rotateY(ang); g.translate(Math.cos(ang) * 0.06, 0, -Math.sin(ang) * 0.06);
  const cb = C(base), ct = C(tip); paint(g, (c, x, y, z) => { const d = Math.min(1, Math.hypot(x, z) / len); c.copy(cb).lerp(ct, d * d).multiplyScalar(0.92 + r() * 0.16); });
  return g; }
function plant(level, seed) { const r = rng(seed); const H = 6.6 + r() * 1.4; const parts = [];
  const st = new THREE.CylinderGeometry(0.05, 0.11, H, level === 'hi' ? 6 : 4, level === 'hi' ? 4 : 1); st.translate(0, H / 2, 0);
  paint(st, (c, x, y) => { c.copy(C('#4e7a2a')).lerp(C('#8ab04a'), y / H); if (level === 'hi' && Math.abs(((y / H) * 6) % 1 - 0.5) < 0.05) c.multiplyScalar(0.75); }); parts.push(st);
  const NL = level === 'hi' ? 9 : 5; for (let i = 0; i < NL; i++) { const u = (i + 0.6) / NL; const y0 = H * (0.12 + 0.72 * u); const ang = i * 2.4 + r() * 0.8; const len = (2.6 - 1.2 * u) * (0.85 + r() * 0.3); const dry = i < 2 && r() < 0.7;
    parts.push(leaf(y0, ang, len, 0.2 + 0.06 * (1 - u), 1.0 + r() * 0.5, level === 'hi' ? 6 : 3, dry ? '#9a9a4a' : '#3e7a26', dry ? '#c8b060' : (r() < 0.5 ? '#86b84a' : '#6aa83a'), r)); }
  if (level === 'hi') { const ne = r() < 0.5 ? 2 : 1; for (let e = 0; e < ne; e++) { const ey = H * (0.42 + 0.12 * e), ea = r() * 6.28; const ear = new THREE.CylinderGeometry(0.07, 0.14, 0.95, 7, 2); ear.translate(0, 0.47, 0); const pa = ear.attributes.position; for (let i = 0; i < pa.count; i++) { const y = pa.getY(i); const k = Math.sin(Math.PI * Math.min(1, y / 0.95)) * 0.06; pa.setX(i, pa.getX(i) * (1 + k * 4)); pa.setZ(i, pa.getZ(i) * (1 + k * 4)); }
      ear.rotateZ(-0.45); ear.rotateY(ea); ear.translate(Math.cos(ea) * 0.12, ey, -Math.sin(ea) * 0.12); paint(ear, (c, x, y) => c.copy(C('#9ab84a')).lerp(C('#d8c870'), Math.max(0, (y - ey) / 0.9))); parts.push(ear);
      const silk = new THREE.ConeGeometry(0.06, 0.3, 4); silk.translate(0, 1.05, 0); silk.rotateZ(-0.45); silk.rotateY(ea); silk.translate(Math.cos(ea) * 0.12, ey, -Math.sin(ea) * 0.12); paint(silk, c => c.set('#b8743a')); parts.push(silk); } }
  const nt = level === 'hi' ? 6 : 3; for (let i = 0; i < nt; i++) { const a = i / nt * 6.28 + r(); const tl = new THREE.PlaneGeometry(0.06, 0.9); tl.translate(0, 0.45, 0); tl.rotateZ(0.35 + r() * 0.3); tl.rotateY(a); tl.translate(0, H - 0.05, 0); paint(tl, c => c.set(r() < 0.5 ? '#d8b860' : '#c8a050')); parts.push(tl); }
  const g = mergeGeometries(parts.map(p => p.index ? p.toNonIndexed() : p).map(p => { for (const k of Object.keys(p.attributes)) if (!['position', 'normal', 'color'].includes(k)) p.deleteAttribute(k); if (!p.attributes.normal) p.computeVertexNormals(); return p; }));
  g.computeVertexNormals(); g.userData.H = H; return g; }
let MAT = null;
export function cornMat() { if (MAT) return MAT; MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide });
  MAT.onBeforeCompile = sh => { sh.uniforms.cT = CORN_T; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float cT;').replace('#include <begin_vertex>', `#include <begin_vertex>
    #ifdef USE_INSTANCING
    float ph = instanceMatrix[3].x * 0.13 + instanceMatrix[3].z * 0.07; float hk = position.y * position.y * 0.0042;
    transformed.x += hk * (sin(cT * 1.3 + ph) * 0.8 + sin(cT * 2.9 + ph * 1.7) * 0.25); transformed.z += hk * cos(cT * 1.1 + ph * 0.8) * 0.45;
    #endif`); }; MAT.customProgramCacheKey = () => 'corn21'; return MAT; }
const GEO = {}; function geos(level) { return GEO[level] ||= [1, 2, 3, 4].map(s => plant(level, s * 17 + (level === 'lo' ? 5 : 0))); }
// field: rows parallel to x (rows every o.row along z), plants every o.step along x; clearings = [{x,z,r}] circles or {x0,x1,z0,z1} boxes; returns group
export function field(o) { const g = new THREE.Group(); g.name = 'milharal'; const r = rng(o.seed || 3); const P = [[], [], [], []]; const level = o.level || 'hi';
  const skip = (x, z) => (o.clear || []).some(c => c.r ? Math.hypot(x - c.x, z - c.z) < c.r : x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1);
  for (let z = o.z0; z <= o.z1; z += o.row) for (let x = o.x0; x <= o.x1; x += o.step) { const px = x + (r() - 0.5) * o.step * 0.6, pz = z + (r() - 0.5) * o.row * 0.25; if (skip(px, pz)) continue; P[Math.floor(r() * 4)].push([px, pz, r() * 6.28, 0.88 + r() * 0.24]); }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  geos(level).forEach((geo, k) => { if (!P[k].length) return; const im = new THREE.InstancedMesh(geo, cornMat(), P[k].length); P[k].forEach(([x, z, a, sc], i) => { q.setFromAxisAngle(up, a); s.set(sc, sc * (0.92 + ((i * 0.37) % 0.16)), sc); p.set(x, 0, z); im.setMatrixAt(i, m4.compose(p, q, s)); });
    im.castShadow = !!o.shadow; im.receiveShadow = true; im.name = 'milho'; im.userData.corn = true; im.computeBoundingSphere(); im.computeBoundingBox(); g.add(im); });
  g.userData.count = P.reduce((a, b) => a + b.length, 0); return g; }
// a single plant mesh (for props / close-ups near characters)
export function cornPlant(seed = 1) { const m = new THREE.Mesh(geos('hi')[seed % 4], cornMat()); m.castShadow = true; m.receiveShadow = true; return m; }
