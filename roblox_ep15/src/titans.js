// EP15 titans: the user's two GLB models, rigged by me (they come as static T-pose meshes).
//  ROBOT   = rigid articulated parts: every connected component of the mesh is assigned to a joint group (head/torso/pelvis/arms/legs),
//            groups are nested at the real joints -> FK animation with no stretching.
//  MONSTER = one continuous skin: SkinnedMesh with bones inside the body and automatic weights (distance to bone segments).
// Both are scaled once to a FIXED height (ROBOT_H / MONSTER_H) and used in the whole video with that size.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const ROBOT_H = 44, MONSTER_H = 48;
let GL = null;
export async function loadTitans() { const L = new GLTFLoader(); GL = { robot: await L.loadAsync('/assets/glb/robot.glb'), monster: await L.loadAsync('/assets/glb/monster.glb') }; }

// ---------------------------------------------------------------- ROBOT
const RP = { // world rest pivots (model units, y up, faces +z; +x = its LEFT)
  root: V(0, 1.05, 0), torso: V(0, 1.32, 0), head: V(0, 1.84, 0), sh: V(0.36, 1.66, 0), el: V(0.47, 1.45, 0), wr: V(0.58, 1.05, 0.02), hip: V(0.22, 1.03, 0), kn: V(0.24, 0.55, 0), an: V(0.25, 0.17, 0) };
function robotBone(c) { // c = {cx, cy, cz, ax(|x|), side}
  const { cx, cy, ax } = c; const s = cx >= 0 ? 'L' : 'R';
  if (cy > 1.84 && ax < 0.26) return 'head';
  if (ax >= 0.285 && cy > 0.86) return cy >= 1.445 ? 'uarm' + s : (cy < 1.13 && ax > 0.44 ? 'hand' + s : 'farm' + s);
  if (cy >= 1.34 && ax < 0.285) return 'torso';
  if (cy >= 1.03) return 'pelvis';
  if (cy >= 0.52) return 'thigh' + s;
  if (cy >= 0.2) return 'shin' + s;
  return 'foot' + s; }
export function buildRobot() { const root = new THREE.Group(); root.name = 'robot'; const mk = (parent, pw, ppw) => { const g = new THREE.Group(); g.position.copy(pw).sub(ppw || V(0, 0, 0)); parent.add(g); g.userData.pw = pw.clone(); return g; };
  const B = { root: mk(root, RP.root) }; const R = B.root; B.torso = mk(R, RP.torso, RP.root); B.head = mk(B.torso, RP.head, RP.torso);
  for (const s of ['L', 'R']) { const k = s === 'L' ? 1 : -1; const f = p => V(p.x * k, p.y, p.z);
    B['uarm' + s] = mk(B.torso, f(RP.sh), RP.torso); B['farm' + s] = mk(B['uarm' + s], f(RP.el), f(RP.sh)); B['hand' + s] = mk(B['farm' + s], f(RP.wr), f(RP.el));
    B['thigh' + s] = mk(R, f(RP.hip), RP.root); B['shin' + s] = mk(B['thigh' + s], f(RP.kn), f(RP.hip)); B['foot' + s] = mk(B['shin' + s], f(RP.an), f(RP.kn)); }
  B.pelvis = R; const bones = {}; const P = new THREE.Vector3();
  GL.robot.scene.updateMatrixWorld(true);
  GL.robot.scene.traverse(o => { if (!o.isMesh) return; const geo = o.geometry, pos = geo.attributes.position, nor = geo.attributes.normal, uv = geo.attributes.uv, idx = geo.index ? geo.index.array : null, n = pos.count;
    const wp = new Float32Array(n * 3), wn = new Float32Array(n * 3); const nm = new THREE.Matrix3().getNormalMatrix(o.matrixWorld); const tv = new THREE.Vector3();
    for (let i = 0; i < n; i++) { tv.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld); wp.set([tv.x, tv.y, tv.z], i * 3); tv.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize(); wn.set([tv.x, tv.y, tv.z], i * 3); }
    const par = new Int32Array(n); const rep = new Int32Array(n); const key = new Map(); for (let i = 0; i < n; i++) { par[i] = i; const k = `${wp[i * 3].toFixed(4)},${wp[i * 3 + 1].toFixed(4)},${wp[i * 3 + 2].toFixed(4)}`; if (key.has(k)) rep[i] = key.get(k); else { key.set(k, i); rep[i] = i; } }
    const f = a => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; }; const T = idx ? idx.length : n; const vi = t => (idx ? idx[t] : t);
    for (let t = 0; t < T; t += 3) { const a = rep[vi(t)], b = rep[vi(t + 1)], c = rep[vi(t + 2)]; par[f(a)] = f(b); par[f(b)] = f(c); }
    const bb = new Map(); for (let i = 0; i < n; i++) { const r = f(rep[i]); let c = bb.get(r); if (!c) bb.set(r, c = { min: V(1e9, 1e9, 1e9), max: V(-1e9, -1e9, -1e9) }); P.set(wp[i * 3], wp[i * 3 + 1], wp[i * 3 + 2]); c.min.min(P); c.max.max(P); }
    for (const c of bb.values()) { const m = c.min.clone().add(c.max).multiplyScalar(0.5); c.name = robotBone({ cx: m.x, cy: m.y, cz: m.z, ax: Math.abs(m.x) }); }
    const per = {}; for (let t = 0; t < T; t += 3) { const nmB = bb.get(f(rep[vi(t)])).name; (per[nmB] ||= []).push(vi(t), vi(t + 1), vi(t + 2)); }
    for (const [nmB, ids] of Object.entries(per)) { const map = new Map(); const ps = [], ns = [], us = [], ix = []; for (const v of ids) { let j = map.get(v); if (j === undefined) { j = ps.length / 3; map.set(v, j); ps.push(wp[v * 3], wp[v * 3 + 1], wp[v * 3 + 2]); ns.push(wn[v * 3], wn[v * 3 + 1], wn[v * 3 + 2]); us.push(uv.getX(v), uv.getY(v)); } ix.push(j); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(ns, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(us, 2)); g.setIndex(ix);
      const me = new THREE.Mesh(g, o.material); me.castShadow = true; me.receiveShadow = true; const bone = B[nmB]; me.position.copy(bone.userData.pw).multiplyScalar(-1); me.name = 'rb_' + nmB; bone.add(me); } });
  // armour is tinted a bit warmer/lighter so it reads as "friendly"
  const k = ROBOT_H / 2.24; root.add(B.root); const wrap = new THREE.Group(); wrap.add(root); root.scale.setScalar(k); wrap.name = 'robotW';
  const o = { root: wrap, inner: root, B, k, H: ROBOT_H, hipY: RP.root.y * k, footY: 0 };
  o.reset = () => { for (const g of Object.values(B)) { g.rotation.set(0, 0, 0); } B.root.position.copy(RP.root); wrap.position.set(0, 0, 0); wrap.rotation.set(0, 0, 0); wrap.scale.setScalar(1); };
  o.reset(); wrap.traverse(m => { m.userData.dyn = true; }); return o; }

// ---------------------------------------------------------------- MONSTER
// joints in model units (25 tall, faces +z), arms hang diagonally in the T-ish rest pose
const MJ = { hips: V(0, 11.0, 0), spine: V(0, 14.2, 0), chest: V(0, 18.0, 0), neck: V(0, 21.2, 0), head: V(0, 22.2, 0), top: V(0, 25.0, 0),
  sh: V(3.9, 20.2, 0), el: V(6.9, 16.0, 0), wr: V(8.9, 13.3, 0), tip: V(9.9, 11.2, 0), hip: V(1.5, 10.8, 0), kn: V(2.0, 6.0, 0), an: V(2.3, 1.8, 0), toe: V(2.4, 0.4, 3.0) };
export function buildMonster(hue = 80) { const gm = GL.monster.scene; gm.updateMatrixWorld(true); let src; gm.traverse(o => { if (o.isMesh) src = o; });
  const geo = src.geometry.clone(); geo.applyMatrix4(src.matrixWorld); const pos = geo.attributes.position, n = pos.count;
  const defs = [['hips', null, 'hips', 'spine'], ['spine', 'hips', 'spine', 'chest'], ['chest', 'spine', 'chest', 'neck'], ['neck', 'chest', 'neck', 'head'], ['head', 'neck', 'head', 'top']];
  const bones = []; const byName = {}; const add = (name, parent, pw) => { const b = new THREE.Bone(); b.name = name; b.userData.pw = pw.clone(); b.position.copy(pw).sub(parent ? byName[parent].userData.pw : V(0, 0, 0)); if (parent) byName[parent].add(b); byName[name] = b; bones.push(b); return b; };
  add('hips', null, MJ.hips); add('spine', 'hips', MJ.spine); add('chest', 'spine', MJ.chest); add('neck', 'chest', MJ.neck); add('head', 'neck', MJ.head);
  const segs = [['hips', MJ.hips, V(0, 12.4, 0)], ['spine', MJ.spine, V(0, 16.2, 0)], ['chest', V(0, 17.6, 0), V(0, 20.0, 0)], ['neck', V(0, 20.8, 0), V(0, 22.0, 0)], ['head', V(0, 22.6, 0), MJ.top]];
  for (const s of ['L', 'R']) { const k = s === 'L' ? 1 : -1, f = p => V(p.x * k, p.y, p.z);
    add('uarm' + s, 'chest', f(MJ.sh)); add('farm' + s, 'uarm' + s, f(MJ.el)); add('hand' + s, 'farm' + s, f(MJ.wr));
    add('thigh' + s, 'hips', f(MJ.hip)); add('shin' + s, 'thigh' + s, f(MJ.kn)); add('foot' + s, 'shin' + s, f(MJ.an));
    segs.push(['uarm' + s, f(MJ.sh), f(MJ.el)], ['farm' + s, f(MJ.el), f(MJ.wr)], ['hand' + s, f(MJ.wr), f(MJ.tip)], ['thigh' + s, f(MJ.hip), f(MJ.kn)], ['shin' + s, f(MJ.kn), f(MJ.an)], ['foot' + s, f(MJ.an), f(MJ.toe)]); }
  const idx = Object.fromEntries(bones.map((b, i) => [b.name, i])); const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); const p = V(0, 0, 0), q = V(0, 0, 0);
  const dist = (P, a, b) => { const ab = q.copy(b).sub(a); const t = Math.max(0, Math.min(1, P.clone().sub(a).dot(ab) / ab.lengthSq())); return P.distanceTo(a.clone().addScaledVector(ab, t)); };
  for (let i = 0; i < n; i++) { p.fromBufferAttribute(pos, i); const ds = segs.map(([nm, a, b]) => [nm, dist(p, a, b)]).sort((x, y) => x[1] - y[1]).slice(0, 3);
    // arm/leg vertices belong to the limb unless clearly closer to the trunk: sharpen with a power
    const w = ds.map(([nm, d]) => 1 / Math.pow(d + 0.35, 5)); const tot = w.reduce((a, b) => a + b, 0); for (let k = 0; k < 3; k++) { si[i * 4 + k] = idx[ds[k][0]]; sw[i * 4 + k] = w[k] / tot; } si[i * 4 + 3] = 0; sw[i * 4 + 3] = 0; }
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  // green skin: hue-shift the colour map on a canvas (the model is pink/red) — keep the details, change only the colour
  const mat = src.material.clone(); if (mat.map?.image) { const im = mat.map.image; const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.filter = `hue-rotate(${hue}deg) saturate(1.25) brightness(0.95)`; g.drawImage(im, 0, 0); const t = new THREE.CanvasTexture(c); t.flipY = mat.map.flipY; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = mat.map.wrapS; t.wrapT = mat.map.wrapT; mat.map = t; }
  mat.roughness = 0.6; mat.metalness = 0.0;
  const sm = new THREE.SkinnedMesh(geo, mat); sm.castShadow = true; sm.receiveShadow = true; sm.frustumCulled = false; sm.add(bones[0]); sm.updateMatrixWorld(true); sm.bind(new THREE.Skeleton(bones));
  const k = MONSTER_H / 25, wrap = new THREE.Group(); const inner = new THREE.Group(); inner.add(sm); wrap.add(inner); inner.scale.setScalar(k); wrap.name = 'monstro';
  const B = byName; const o = { root: wrap, inner, B, k, H: MONSTER_H, mesh: sm, hipY: MJ.hips.y * k };
  o.reset = () => { for (const b of bones) b.rotation.set(0, 0, 0); B.hips.position.copy(MJ.hips); wrap.position.set(0, 0, 0); wrap.rotation.set(0, 0, 0); wrap.scale.setScalar(1); };
  o.reset(); wrap.traverse(m => { m.userData.dyn = true; }); return o; }
export const MJOINT = MJ, RJOINT = RP;
