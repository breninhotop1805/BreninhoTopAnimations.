// ======================= HAIR from the real Roblox catalog meshes he sent (girl_b long hair, bacon_f bun, bacon_m messy) =======================
// Each source hair is skinned on the CPU (exact rendered pose), its own head is found and REMOVED, and the hair is fitted to OUR head
// (box of the source head -> our head: y 0.04..1.27, r 0.62, face +z). Colour = the original strand texture converted to luminance and
// tinted (keeps every strand/shine, any colour). New styles are DERIVED from the meshes (cut lengths, bob, ponytail from the bun, etc.).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { hairMat6 } from './hair6.js';
const SRC = {
  long: { f: 'girl_b.glb', mesh: 'Object_22', head: { mesh: 'Object_22', comp: 606 }, flip: true },
  bun: { f: 'bacon_f.glb', mesh: 'Object_2', head: { mesh: 'Object_5', comp: 136 }, flip: true },
  messy: { f: 'bacon_m.glb', mesh: 'Object_46', head: { mesh: 'Object_64' }, flip: false },
};
const HEAD = { cy: 0.655, w: 1.24, h: 1.23, d: 1.24 }; // our classic head (local to c.head)
const G = {}; // name -> { geo (fitted, head-local), tex (luminance map) }
function worldVerts(m) { const P = m.geometry.attributes.position, v = new THREE.Vector3(), out = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) { if (m.isSkinnedMesh) m.getVertexPosition(i, v); else v.fromBufferAttribute(P, i); v.applyMatrix4(m.matrixWorld); out.set([v.x, v.y, v.z], i * 3); } return out; }
function comps(m, W) { const n = W.length / 3, par = new Int32Array(n).map((_, i) => i); const f = a => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; }; const u = (a, b) => { a = f(a); b = f(b); if (a !== b) par[a] = b; };
  const idx = m.geometry.index ? m.geometry.index.array : [...Array(n).keys()]; for (let i = 0; i < idx.length; i += 3) { u(idx[i], idx[i + 1]); u(idx[i], idx[i + 2]); }
  const key = new Map(); for (let i = 0; i < n; i++) { const k = W[i * 3].toFixed(4) + ',' + W[i * 3 + 1].toFixed(4) + ',' + W[i * 3 + 2].toFixed(4); if (key.has(k)) u(i, key.get(k)); else key.set(k, i); }
  const C = new Map(); for (let i = 0; i < n; i++) { const r = f(i); if (!C.has(r)) C.set(r, []); C.get(r).push(i); } return [...C.values()]; }
const boxOf = (W, ids) => { const b = new THREE.Box3(), v = new THREE.Vector3(); for (const i of ids) b.expandByPoint(v.set(W[i * 3], W[i * 3 + 1], W[i * 3 + 2])); return b; };
function lumTex(img) { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), a = d.data;
  let s = 0, n = 0; for (let i = 0; i < a.length; i += 4) { if (a[i + 3] < 20) continue; s += 0.299 * a[i] + 0.587 * a[i + 1] + 0.114 * a[i + 2]; n++; } const mean = s / Math.max(1, n), k = 200 / mean;
  for (let i = 0; i < a.length; i += 4) { const l = Math.min(255, (0.299 * a[i] + 0.587 * a[i + 1] + 0.114 * a[i + 2]) * k) * 0.6 + 100; a[i] = a[i + 1] = a[i + 2] = l; } g.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 8; return t; }
export async function loadHairs(base = '/assets/glb/') { const L = new GLTFLoader();
  for (const [k, S] of Object.entries(SRC)) { const g = await L.loadAsync(base + S.f); g.scene.updateMatrixWorld(true); const byName = n => { let r; g.scene.traverse(o => { if (o.isMesh && o.name === n) r = o; }); return r; };
    const hm = byName(S.mesh), W = worldVerts(hm); let keep = null, hb;
    const hmH = byName(S.head.mesh), WH = hmH === hm ? W : worldVerts(hmH);
    if (S.head.comp) { const cs = comps(hmH, WH); const hc = cs.sort((a, b) => Math.abs(a.length - S.head.comp) - Math.abs(b.length - S.head.comp))[0]; hb = boxOf(WH, hc); if (hmH === hm) { keep = new Uint8Array(W.length / 3).fill(1); for (const i of hc) keep[i] = 0; } }
    else hb = boxOf(WH, [...Array(WH.length / 3).keys()]);
    const sz = hb.getSize(new THREE.Vector3()), c = hb.getCenter(new THREE.Vector3()); const sx = HEAD.w / sz.x, sy = HEAD.h / sz.y, sz2 = HEAD.d / sz.z; const inf = 1.035;
    const geo = new THREE.BufferGeometry(); const n = W.length / 3, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { let x = (W[i * 3] - c.x) * sx * inf, y = (W[i * 3 + 1] - c.y) * sy * inf + HEAD.cy, z = (W[i * 3 + 2] - c.z) * sz2 * inf; if (S.flip) { x = -x; z = -z; } pos.set([x, y, z], i * 3); }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); if (hm.geometry.attributes.uv) geo.setAttribute('uv', hm.geometry.attributes.uv.clone());
    let idx = hm.geometry.index ? [...hm.geometry.index.array] : [...Array(n).keys()]; if (keep) { const f = []; for (let i = 0; i < idx.length; i += 3) if (keep[idx[i]] && keep[idx[i + 1]] && keep[idx[i + 2]]) f.push(idx[i], idx[i + 1], idx[i + 2]); idx = f; }
    geo.setIndex(idx); smoothN(geo); geo.computeBoundingBox();
    const map = hm.material.map ? lumTex(hm.material.map.image) : null; G[k] = { geo, map }; console.log(`LOG hair ${k} tris=${idx.length / 3} box=${geo.boundingBox.min.toArray().map(v => v.toFixed(2))}/${geo.boundingBox.max.toArray().map(v => v.toFixed(2))}`); } }
// ---- derived shapes: transform the base geometry (cut length, squash, tilt locks into a ponytail, etc.)
function smoothN(g) { g.computeVertexNormals(); const P = g.attributes.position, N = g.attributes.normal, acc = new Map();
  for (let i = 0; i < P.count; i++) { const k = P.getX(i).toFixed(3) + ',' + P.getY(i).toFixed(3) + ',' + P.getZ(i).toFixed(3); let a = acc.get(k); if (!a) acc.set(k, a = [0, 0, 0, []]); a[0] += N.getX(i); a[1] += N.getY(i); a[2] += N.getZ(i); a[3].push(i); }
  for (const a of acc.values()) { const l = Math.hypot(a[0], a[1], a[2]) || 1; for (const i of a[3]) N.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); } N.needsUpdate = true; }
function derive(base, fn) { const g = base.clone(); const P = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); fn(v); P.setXYZ(i, v.x, v.y, v.z); } smoothN(g); return g; }
// cut: hair below y=cut is pulled up (folded) to the cut line with a soft rounded end -> clean shoulder/bob length, never a hole
const cutAt = (cut, soft = 0.25) => v => { if (v.y < cut + soft) { const d = cut + soft - v.y; v.y = cut + soft - soft * (1 - Math.exp(-d / soft)); } };
const tailAt = (y0) => v => { // gather everything below y0 behind the head into a ponytail (from the nape)
  if (v.y < y0 && v.z < 0.25) { const k = Math.min(1, (y0 - v.y) / 1.6); v.x *= 1 - 0.75 * k; v.z = Math.min(v.z, -0.55 - 0.15 * k); } };
const MATS = new Map();
function hmat(kind, col) { const key = kind + col; if (MATS.has(key)) return MATS.get(key); const m = G[kind].map ? new THREE.MeshPhysicalMaterial({ color: col, map: G[kind].map, roughness: 0.72, clearcoat: 0.06, clearcoatRoughness: 0.6, sheen: 0.15, sheenColor: new THREE.Color(col).lerp(new THREE.Color('#ffffff'), 0.4), side: THREE.DoubleSide, alphaTest: 0.5, transparent: false })
    : hairMat6(col, 26); MATS.set(key, m); return m; }
const GEO = new Map(); const dgeo = (name, base, fn) => { if (!GEO.has(name)) GEO.set(name, fn ? derive(G[base].geo, fn) : G[base].geo); return GEO.get(name); };
// styles: [base, derive-fn]
export const GLBSTYLES = {
  long: ['long', null], // long straight to the back
  mid: ['long', cutAt(-0.55)], // shoulder length
  bob: ['long', cutAt(0.1, 0.18)], // chin bob
  pony: ['long', tailAt(0.25)], // long pulled into a low ponytail
  bun: ['bun', null], // high bun + bangs
  bunLow: ['bun', null], // (deformed version was ugly) = bun
  messy: ['messy', null], // boys: messy fringe
  short: ['messy', v => { if (v.y > 0.9) v.y = 0.9 + (v.y - 0.9) * 0.72; v.x *= 0.98; }], // flatter, neat
  side: ['messy', v => { if (v.y > 0.95) { v.x += 0.12 * (v.y - 0.95); v.y = 0.95 + (v.y - 0.95) * 0.85; } }], // swept to the side
};
export function glbHair(style, col) { const [base, fn] = GLBSTYLES[style]; const geo = dgeo(style, base, fn); const m = new THREE.Mesh(geo, hmat(base, col)); m.userData.hair = true; m.castShadow = false; /* no hard fringe shadow over the face */ m.receiveShadow = true; m.name = 'cabelo-' + style; return m; }
export const hairG = (style, col) => head => { const m = glbHair(style, col); head.add(m); return m; };
