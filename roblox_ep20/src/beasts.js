// EP18 — animals from the user's GLB models. Static meshes get an auto-rig (soft region weights -> SkinnedMesh) so they can move
// without breaking; skinned models (dragons, cerberus) use their own skeleton (+ clips for cerberus) with procedural layers on top.
import * as THREE from 'three'; import { loadGLB } from './glb18.js';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
export const ramp = (v, a, b) => sm((v - a) / (b - a)); // 0 at a, 1 at b (a>b allowed for falling ramps)
// bake a static GLB into normalized geometry: facing +z, feet at y=0, centred in x/z, height H
export async function bakeStatic(url, { face = '+z', H = 1, cx = true }) {
  const g = await loadGLB(url); g.scene.updateMatrixWorld(true); const parts = [];
  g.scene.traverse(o => { if (!o.isMesh) return; const geo = o.geometry.clone(); geo.applyMatrix4(o.matrixWorld); parts.push({ geo, mat: o.material, name: o.name }); });
  const rot = { '+z': 0, '-z': Math.PI, '+x': -Math.PI / 2, '-x': Math.PI / 2 }[face]; const b = new THREE.Box3();
  for (const p of parts) { p.geo.rotateY(rot); p.geo.computeBoundingBox(); b.union(p.geo.boundingBox); }
  const s = H / (b.max.y - b.min.y), c = b.getCenter(V());
  for (const p of parts) { p.geo.translate(cx ? -c.x : 0, -b.min.y, cx ? -c.z : 0); p.geo.scale(s, s, s); p.geo.computeBoundingBox(); p.geo.computeBoundingSphere(); if (!p.geo.attributes.normal) p.geo.computeVertexNormals(); }
  return parts; }
// auto-rig: bones = [{ name, parent, pivot:[x,y,z], r:(v)=>0..1 }] parent-first. Effective region = min(own, parent's). weight = region - children's regions.
export function autoRig(parts, bones) {
  const B = {}, list = []; const root = new THREE.Bone(); root.name = 'root'; B.root = root; list.push(root); const piv = { root: V() };
  for (const d of bones) { const b = new THREE.Bone(); b.name = d.name; const p = V(...d.pivot); piv[d.name] = p; const par = B[d.parent || 'root']; b.position.copy(p).sub(piv[d.parent || 'root']); par.add(b); B[d.name] = b; list.push(b); }
  root.updateMatrixWorld(true); const skel = new THREE.Skeleton(list); const meshes = []; const idx = Object.fromEntries(list.map((b, i) => [b.name, i]));
  const kids = {}; for (const d of bones) (kids[d.parent || 'root'] ||= []).push(d.name);
  for (const p of parts) { const pos = p.geo.attributes.position, n = pos.count; const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); const v = V();
    const uvA = p.geo.attributes.uv; const uv = new THREE.Vector2();
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(pos, i); if (uvA) uv.fromBufferAttribute(uvA, i); const R = { root: 1 };
      for (const d of bones) R[d.name] = Math.min(R[d.parent || 'root'], d.r(v, p.name, uv)); const W = [];
      for (const name of Object.keys(R)) { let w = R[name]; for (const k of (kids[name] || [])) w -= R[k]; if (w > 1e-4) W.push([idx[name], w]); }
      W.sort((a, b) => b[1] - a[1]); const top = W.slice(0, 4); const tot = top.reduce((a, w) => a + w[1], 0) || 1; top.forEach(([j, w], k) => { si[i * 4 + k] = j; sw[i * 4 + k] = w / tot; }); }
    p.geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); p.geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    const m = new THREE.SkinnedMesh(p.geo, p.mat); m.name = p.name; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; meshes.push(m); }
  const g = new THREE.Group(); g.add(root); for (const m of meshes) { g.add(m); m.bind(skel); }
  return { group: g, bones: B, meshes, skel, rest: Object.fromEntries(list.map(b => [b.name, { p: b.position.clone(), q: b.quaternion.clone(), s: b.scale.clone() }])) }; }
export function resetRig(R) { for (const [n, r] of Object.entries(R.rest)) { const b = R.bones[n]; b.position.copy(r.p); b.quaternion.copy(r.q); b.scale.copy(r.s); } }
// rotate a bone by euler (x,y,z) on top of its rest pose
export const rot = (b, x = 0, y = 0, z = 0) => { b.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'))); };
const texCache = {}; const loadTex = async url => texCache[url] ||= await new THREE.TextureLoader().loadAsync(url).then(t => { t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; return t; });
export async function texSampler(url) { const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; }); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data;
  return uv => { const x = Math.min(c.width - 1, Math.max(0, Math.floor((uv.x % 1 + 1) % 1 * c.width))), y = Math.min(c.height - 1, Math.max(0, Math.floor((uv.y % 1 + 1) % 1 * c.height))); const k = (y * c.width + x) * 4; return [d[k] / 255, d[k + 1] / 255, d[k + 2] / 255]; }; }
const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
// ======================= HEN / ROOSTER (white) =======================
// normalized hen (H=1): faces +z; head ~ (0,0.87,0.38), beak tip z 0.49; legs x ±0.1 below y 0.27; tail to z -0.48.
export async function buildHen(Hgt = 2.2) {
  const parts = await bakeStatic('/assets/glb/chicken.glb', { face: '+x', H: 1 }); const wt = await loadTex('/assets/hen_white.png'); const smp = await texSampler('/assets/hen_white.png'); const isRed = uv => { const [r, g] = smp(uv); return r > 0.5 && g < 0.42 ? 1 : 0; };
  for (const p of parts) { p.mat = p.mat.clone(); p.mat.map = wt; p.mat.roughness = 0.8; p.mat.needsUpdate = true; }
  const AX = V(-0.075, 0.42, 0.38).normalize(), C0 = V(0, 0.45, 0), LEN = 0.571; const sAx = v => v.clone().sub(C0).dot(AX) / LEN;
  const neckR = v => ramp(sAx(v), 0.46, 0.62), headR = v => ramp(sAx(v), 0.8, 0.9);
  const R = autoRig(parts, [
    { name: 'body', pivot: [0, 0.27, 0], r: v => ramp(v.y, 0.2, 0.29) },
    { name: 'legL', pivot: [-0.1, 0.29, -0.03], r: v => ramp(v.y, 0.29, 0.2) * ramp(v.x, 0.02, -0.02) },
    { name: 'legR', pivot: [0.1, 0.29, -0.03], r: v => ramp(v.y, 0.29, 0.2) * ramp(v.x, -0.02, 0.02) },
    { name: 'chest', parent: 'body', pivot: [0, 0.4, 0.1], r: v => ramp(v.z, 0.04, 0.17) * ramp(v.y, 0.27, 0.36) * (1 - neckR(v)) },
    { name: 'neck', parent: 'body', pivot: [-0.03, 0.62, 0.2], r: neckR },
    { name: 'head', parent: 'neck', pivot: [-0.07, 0.8, 0.33], r: headR },
    { name: 'comb', parent: 'head', pivot: [-0.08, 0.925, 0.37], r: (v, n, uv) => ramp(v.z, 0.27, 0.29) * (isRed(uv) ? ramp(v.y, 0.912, 0.93) : 0.85 * ramp(v.y, 0.93, 0.975)) },
    { name: 'watt', parent: 'head', pivot: [-0.075, 0.848, 0.4], r: v => ramp(v.y, 0.853, 0.846) * ramp(v.z, 0.352, 0.368) * ramp(v.y, 0.72, 0.73) },
    { name: 'jaw', parent: 'head', pivot: [-0.1, 0.872, 0.433], r: v => { const L = 0.872 - (v.z - 0.433) * 0.115; return ramp(v.z, 0.434, 0.442) * ramp(v.z, 0.483, 0.479) * ramp(v.y, L + 0.0005, L - 0.0015) * ramp(v.y, 0.852, 0.856) * ramp(v.x, -0.135, -0.128) * ramp(v.x, -0.065, -0.072); } },
    { name: 'tail', parent: 'body', pivot: [0, 0.55, -0.22], r: v => ramp(-v.z, 0.2, 0.3) * ramp(v.y, 0.42, 0.52) },
    { name: 'wingL', parent: 'body', pivot: [-0.15, 0.58, 0.12], r: v => ramp(-v.x, 0.12, 0.19) * ramp(v.y, 0.33, 0.4) * ramp(v.y, 0.66, 0.6) * ramp(v.z, 0.24, 0.16) * ramp(v.z, -0.32, -0.24) * (1 - neckR(v)) },
    { name: 'wingR', parent: 'body', pivot: [0.15, 0.58, 0.12], r: v => ramp(v.x, 0.12, 0.19) * ramp(v.y, 0.33, 0.4) * ramp(v.y, 0.66, 0.6) * ramp(v.z, 0.24, 0.16) * ramp(v.z, -0.32, -0.24) * (1 - neckR(v)) },
  ]);
  const comb = R.bones.comb, watt = R.bones.watt; const cav = { visible: false };
  const fm = new THREE.MeshStandardMaterial({ color: '#fbf8f0', roughness: 0.5, metalness: 0.0, side: THREE.DoubleSide }); const tailG = new THREE.Group(); tailG.name = 'cauda-galo';
  const feather = (h, back, droop, w) => { const cur = new THREE.QuadraticBezierCurve3(V(0, 0, 0), V(0, h, -back * 0.35), V(0, h - droop, -back)); const NS = 28, RS = 8; const g = new THREE.TubeGeometry(cur, NS, 1, RS, false); const p = g.attributes.position;
    for (let i = 0; i <= NS; i++) { const u = i / NS; const rad = w * Math.min(1, u * 5 + 0.3) * (1 - 0.92 * Math.pow(u, 1.6)); const c = cur.getPointAt(u); for (let j = 0; j <= RS; j++) { const k = i * (RS + 1) + j; if (k >= p.count) continue; const v = V().fromBufferAttribute(p, k).sub(c); v.x *= rad * 0.16; v.y *= rad; v.z *= rad; v.add(c); p.setXYZ(k, v.x, v.y, v.z); } } g.computeVertexNormals(); const m = new THREE.Mesh(g, fm); m.castShadow = true; return m; };
  [[0, 0.36, 0.52, 0.34, 0.042], [-0.03, 0.32, 0.46, 0.3, 0.04], [0.03, 0.32, 0.46, 0.3, 0.04], [-0.058, 0.27, 0.4, 0.27, 0.036], [0.058, 0.27, 0.4, 0.27, 0.036], [-0.016, 0.22, 0.34, 0.22, 0.034], [0.016, 0.22, 0.34, 0.22, 0.034], [-0.075, 0.2, 0.3, 0.2, 0.03], [0.075, 0.2, 0.3, 0.2, 0.03]].forEach(([x, h, back, droop, w]) => { const f = feather(h, back, droop, w); f.position.set(x, 0, 0); f.rotation.set(0, -x * 2.2, -x * 3); tailG.add(f); });
  R.bones.tail.add(tailG); tailG.position.set(0, 0.6, -0.36).sub(V(0, 0.55, -0.22));
  const root = new THREE.Group(); root.name = 'galinha'; const inner = R.group; inner.scale.setScalar(Hgt); root.add(inner);
  const A = { root, R, H: Hgt, comb, watt, tailG, cav, rooster: 0, isBeast: true, name: 'galinha' };
  // pose: { t, walk (0..1 speed), phase, look:[yaw,pitch], peck, puff, beak, wing, rooster(0..1), crouch, tilt }
  A.pose = (o = {}) => { resetRig(R); const B = R.bones, t = o.t || 0; const w = o.walk || 0, ph = o.phase ?? t * 6.5;
    const bob = w * Math.abs(Math.sin(ph)) * 0.025 + 0.004 * Math.sin(t * 2.6); B.body.position.y += bob; rot(B.body, (o.crouch || 0) * 0.15 + w * 0.06, 0, w * 0.04 * Math.sin(ph));
    rot(B.legL, w * 0.55 * Math.sin(ph), 0, 0); rot(B.legR, -w * 0.55 * Math.sin(ph), 0, 0);
    // chickens move the head in quick jerks: hold/snap
    const [ly, lp] = o.look || [0, 0]; const jerk = o.still ? 0 : (Math.floor(t * 1.6) % 3 - 1) * 0.12 * (1 - w); const neckFwd = w * 0.25 * Math.sin(ph * 2);
    rot(B.neck, -lp * 0.5 + neckFwd - (o.stretch || 0) * 0.35, ly * 0.5 + jerk * 0.5, (o.tilt || 0) * 0.5); rot(B.head, -lp * 0.6 + (o.peck || 0) * 1.1, ly * 0.5 + jerk * 0.5, (o.tilt || 0) * 0.6);
    rot(B.jaw, (o.beak || 0) * 0.6, 0, 0); rot(B.head, -(o.beak || 0) * 0.12, 0, 0); 
    const pf = 1 + (o.puff || 0) * 0.16; B.chest.scale.set(pf, pf, pf * 1.05); B.body.scale.set(1 + (o.puff || 0) * 0.04, 1 + (o.puff || 0) * 0.03, 1);
    const wg = o.wing || 0; rot(B.wingL, -wg * 0.15, 0, -wg * 0.9); rot(B.wingR, -wg * 0.15, 0, wg * 0.9); rot(B.tail, -(o.tailUp || 0) * 0.4 + 0.04 * Math.sin(t * 2.1), 0.05 * Math.sin(t * 1.3), 0);
    const rr = o.rooster ?? A.rooster; const er = ease(rr); A.tailG.visible = rr > 0.01; B.comb.scale.set(1 + 0.2 * er, 1 + 0.7 * er, 1 + 0.3 * er); B.watt.scale.set(1 + 0.15 * er, 1 + 0.4 * er, 1 + 0.1 * er);
    A.tailG.scale.setScalar(Math.max(0.001, ease(rr))); A.tailG.rotation.x = (1 - ease(rr)) * 0.8; };
  A.pose({});
  return A; }
// ======================= CHICK (white fluff ball) =======================
// normalized (H=1): head ball centre (0,0.58,0) r~0.29; body ball (0,0.18,0) r~0.13; wings hang at |x| 0.13..0.27, y 0.07..0.22
export async function buildChick(Hgt = 0.9) {
  const parts = await bakeStatic('/assets/glb/chick.glb', { face: '+z', H: 1 }); const wt = await loadTex('/assets/chick_white.png');
  for (const p of parts) { p.mat = p.mat.clone(); p.mat.map = wt; p.mat.roughness = 0.9; p.mat.side = THREE.FrontSide; p.mat.needsUpdate = true;
    // the sculpted fluff has terraced normals (fingerprint rings): blend normals toward the ball's radial direction
    const P = p.geo.attributes.position, N = p.geo.attributes.normal, v = V(), n = V(), c1 = V(0, 0.58, 0), c2 = V(0, 0.18, 0);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); n.fromBufferAttribute(N, i); const d1 = v.distanceTo(c1), d2 = v.distanceTo(c2); let c = null, k = 0;
      if (Math.abs(d1 - 0.29) < 0.04) { c = c1; k = 0.8; } else if (Math.abs(d2 - 0.13) < 0.03 && Math.abs(v.x) < 0.115) { c = c2; k = 0.7; }
      if (c) { const r = v.clone().sub(c).normalize(); if (r.dot(n) > 0.3) { n.lerp(r, k).normalize(); N.setXYZ(i, n.x, n.y, n.z); } } } N.needsUpdate = true; }
  const R = autoRig(parts, [
    { name: 'head', pivot: [0, 0.31, 0], r: v => ramp(v.y, 0.285, 0.315) },
    { name: 'wingL', pivot: [-0.12, 0.22, 0], r: v => ramp(-v.x, 0.115, 0.14) * ramp(v.y, 0.26, 0.23) * ramp(v.y, 0.05, 0.07) },
    { name: 'wingR', pivot: [0.12, 0.22, 0], r: v => ramp(v.x, 0.115, 0.14) * ramp(v.y, 0.26, 0.23) * ramp(v.y, 0.05, 0.07) },
  ]);
  const root = new THREE.Group(); root.name = 'pintinho'; const mid = new THREE.Group(); root.add(mid); R.group.scale.setScalar(Hgt); mid.add(R.group);
  const A = { root, mid, R, H: Hgt, isBeast: true, name: 'pintinho' };
  // pose: { t, hop (0..1 phase-driven), flap, tilt, look:[yaw,pitch], squash, peep }
  A.pose = (o = {}) => { resetRig(R); const B = R.bones, t = o.t || 0; const hop = o.hop || 0, ph = o.phase ?? t * 9;
    const jump = hop * Math.max(0, Math.sin(ph)); const sq = (o.squash || 0) + hop * (Math.sin(ph) < 0 ? -Math.sin(ph) * 0.12 : 0) + (o.peep || 0) * 0.06 * Math.max(0, Math.sin(t * 22));
    mid.position.y = jump * 0.35 * Hgt; mid.scale.set(1 + sq * 0.6, 1 - sq, 1 + sq * 0.6);
    const fl = o.flap || 0; const fw = fl * (0.5 + 0.5 * Math.sin(t * 30)); rot(B.wingL, 0, 0, -fw * 1.1 - 0.05 * Math.sin(t * 3)); rot(B.wingR, 0, 0, fw * 1.1 + 0.05 * Math.sin(t * 3));
    const [ly, lp] = o.look || [0, 0]; rot(B.head, -lp * 0.5 + (o.peep || 0) * 0.15 * Math.sin(t * 22), ly * 0.7, (o.tilt || 0) * 0.5 + 0.06 * Math.sin(t * 2.3)); };
  A.pose({}); return A; }
// ======================= OWL (principal's giant owl) =======================
// normalized (H=1): stilt legs y<0.37 (x ±0.13), torso 0.37..0.6, head 0.6..0.85 (eyes ~0.74, z front 0.16), arms out from (±0.15,0.53,0.12)
// to claws at x ±0.32 (y 0.41..0.5); wings = mesh 'Handle1' (x>0.06, root (±0.07,0.55,-0.1), spread up to y 1.0); its tail = Handle |x|<0.07, y<0.4
export async function buildOwl(Hgt = 12) {
  const parts = await bakeStatic('/assets/glb/owl.glb', { face: '+z', H: 1 }); const isW = n => n.includes('Handle');
  for (const p of parts) { p.mat = p.mat.clone(); p.mat.roughness = 0.85; p.mat.side = THREE.FrontSide; p.mat.needsUpdate = true; }
  const body = (v, n) => isW(n) ? (Math.abs(v.x) < 0.07 && v.y > 0.4 ? 1 : ramp(v.y, 0.36, 0.4)) : ramp(v.y, 0.355, 0.385);
  const R = autoRig(parts, [
    { name: 'body', pivot: [0, 0.37, 0.05], r: body },
    { name: 'legL', pivot: [-0.07, 0.37, 0.06], r: (v, n) => isW(n) ? 0 : ramp(v.y, 0.385, 0.355) * ramp(v.x, 0.01, -0.01) },
    { name: 'legR', pivot: [0.07, 0.37, 0.06], r: (v, n) => isW(n) ? 0 : ramp(v.y, 0.385, 0.355) * ramp(v.x, -0.01, 0.01) },
    { name: 'tail', pivot: [0, 0.38, -0.05], r: (v, n) => isW(n) && Math.abs(v.x) < 0.075 && v.y < 0.4 ? 1 : 0 },
    { name: 'head', parent: 'body', pivot: [0, 0.61, 0.04], r: (v, n) => isW(n) ? 0 : ramp(v.y, 0.585, 0.625) },
    { name: 'armL', parent: 'body', pivot: [-0.15, 0.53, 0.12], r: (v, n) => isW(n) ? 0 : ramp(-v.x, 0.135, 0.165) * ramp(v.y, 0.36, 0.4) * ramp(v.y, 0.575, 0.56) },
    { name: 'armR', parent: 'body', pivot: [0.15, 0.53, 0.12], r: (v, n) => isW(n) ? 0 : ramp(v.x, 0.135, 0.165) * ramp(v.y, 0.36, 0.4) * ramp(v.y, 0.575, 0.56) },
    { name: 'wingL', parent: 'body', pivot: [-0.07, 0.56, -0.1], r: (v, n) => isW(n) ? ramp(-v.x, 0.06, 0.085) * ramp(v.y, 0.42, 0.48) : 0 },
    { name: 'wingR', parent: 'body', pivot: [0.07, 0.56, -0.1], r: (v, n) => isW(n) ? ramp(v.x, 0.06, 0.085) * ramp(v.y, 0.42, 0.48) : 0 },
  ]);
  const root = new THREE.Group(); root.name = 'coruja'; const mid = new THREE.Group(); root.add(mid); R.group.scale.setScalar(Hgt); mid.add(R.group);
  const A = { root, mid, R, H: Hgt, isBeast: true, name: 'coruja' };
  // pose: { t, fold (0 = wings up as modelled, 1 = folded down behind), flap, look:[yaw,pitch], tilt, sleep, arm:[lift, fwd] (both), armR:[..], bob, write }
  A.pose = (o = {}) => { resetRig(R); const B = R.bones, t = o.t || 0; const sl = o.sleep || 0; const br = Math.sin(t * 1.7) * (1 - sl * 0.5);
    rot(B.body, 0.04 * br * 0.2 + sl * 0.2 + (o.lean || 0), 0, 0); B.body.position.y += 0.004 * br - sl * 0.02; rot(B.legL, -sl * 0.25, 0, 0); rot(B.legR, -sl * 0.25, 0, 0); B.body.position.z -= sl * 0.03;
    const fd = Math.max(o.fold ?? 0.65, sl); const fl = o.flap || 0; const fa = fl * Math.sin(t * 9);
    rot(B.wingL, fd * 0.35, 0, 0); rot(B.wingL, 0, 0, fd * 2.05 - fa * 0.7); rot(B.wingR, fd * 0.35, 0, 0); rot(B.wingR, 0, 0, -fd * 2.05 + fa * 0.7); const ws = 1 - fd * 0.32; B.wingL.scale.setScalar(ws); B.wingR.scale.setScalar(ws);
    const [ly, lp] = o.look || [0, 0]; rot(B.head, -lp + sl * 0.55 + 0.03 * br, ly, (o.tilt || 0) + sl * 0.25);
    const [al, af] = o.arm || [0, 0]; const [rl, rf] = o.armR || [al, af]; const hang = 0.7 * sl;
    rot(B.armL, -af, 0, al + hang * 0.8 - 0.05 * br); rot(B.armR, -rf - (o.write ? 0.12 * Math.sin(t * 14) : 0), 0, -rl - hang * 0.8 + 0.05 * br);
    rot(B.tail, 0.05 * Math.sin(t * 1.3), 0, 0); };
  A.pose({}); return A; }
// ======================= GRIFFIN =======================
// normalized (H=1): faces +z; head top y 1.0 at z ~0.33, beak to z 0.5; neck/chest z 0.15..0.45; belly y ~0.4; front legs z 0..0.46, back legs z -0.45..-0.15;
// tail from (0,0.55,-0.42) curling down to the ground (tuft z -0.52); wings from x ±0.2 (y 0.6..0.72) spread to ±1.4 (as modelled)
export async function buildGriffin(Hgt = 5) {
  const parts = await bakeStatic('/assets/glb/griffin.glb', { face: '+z', H: 1 });
  for (const p of parts) { p.mat = p.mat.clone(); p.mat.roughness = 0.85; p.mat.needsUpdate = true; }
  const wingR = v => ramp(Math.abs(v.x), 0.17, 0.23) * ramp(v.y, 0.52, 0.58), tailR = v => ramp(-v.z, 0.38, 0.44) * ramp(Math.abs(v.x), 0.06, 0.045);
  const legY = v => ramp(v.y, 0.47, 0.39);
  const R = autoRig(parts, [
    { name: 'body', pivot: [0, 0.5, 0], r: () => 1 },
    { name: 'legFL', parent: 'body', pivot: [-0.08, 0.44, 0.2], r: v => legY(v) * ramp(v.z, -0.02, 0.03) * ramp(v.x, 0.01, -0.01) * (1 - wingR(v)) },
    { name: 'legFR', parent: 'body', pivot: [0.08, 0.44, 0.2], r: v => legY(v) * ramp(v.z, -0.02, 0.03) * ramp(v.x, -0.01, 0.01) * (1 - wingR(v)) },
    { name: 'legBL', parent: 'body', pivot: [-0.09, 0.46, -0.3], r: v => legY(v) * ramp(v.z, -0.12, -0.17) * ramp(v.x, 0.01, -0.01) * (1 - tailR(v)) },
    { name: 'legBR', parent: 'body', pivot: [0.09, 0.46, -0.3], r: v => legY(v) * ramp(v.z, -0.12, -0.17) * ramp(v.x, -0.01, 0.01) * (1 - tailR(v)) },
    { name: 'footFL', parent: 'legFL', pivot: [-0.08, 0.06, 0.2], r: v => ramp(v.y, 0.075, 0.05) },
    { name: 'footFR', parent: 'legFR', pivot: [0.08, 0.06, 0.2], r: v => ramp(v.y, 0.075, 0.05) },
    { name: 'footBL', parent: 'legBL', pivot: [-0.09, 0.06, -0.33], r: v => ramp(v.y, 0.075, 0.05) },
    { name: 'footBR', parent: 'legBR', pivot: [0.09, 0.06, -0.33], r: v => ramp(v.y, 0.075, 0.05) },
    { name: 'neck', parent: 'body', pivot: [0, 0.66, 0.24], r: v => ramp(v.z, 0.16, 0.26) * ramp(v.y, 0.6, 0.7) * (1 - wingR(v)) },
    { name: 'head', parent: 'neck', pivot: [0, 0.86, 0.32], r: v => ramp(v.y, 0.82, 0.88) },
    { name: 'tail', parent: 'body', pivot: [0, 0.55, -0.42], r: tailR },
    { name: 'wingL', parent: 'body', pivot: [-0.19, 0.67, 0.08], r: v => wingR(v) * ramp(v.x, -0.1, -0.15) },
    { name: 'wingR', parent: 'body', pivot: [0.19, 0.67, 0.08], r: v => wingR(v) * ramp(v.x, 0.1, 0.15) },
  ]);
  const root = new THREE.Group(); root.name = 'grifo'; const mid = new THREE.Group(); root.add(mid); R.group.scale.setScalar(Hgt); mid.add(R.group);
  const A = { root, mid, R, H: Hgt, isBeast: true, name: 'grifo' };
  // pose: { t, fold (1 = wings folded on the back), flap, walk, phase, look:[yaw,pitch], tilt, sleep, rear (stand on hind legs 0..1), cry (beak) }
  A.pose = (o = {}) => { resetRig(R); const B = R.bones, t = o.t || 0; const sl = o.sleep || 0, w = o.walk || 0, ph = o.phase ?? t * 6; const br = Math.sin(t * 1.6);
    B.body.position.y += 0.004 * br * (1 - sl) - sl * 0.355 + w * 0.01 * Math.abs(Math.sin(ph)); const rear = o.rear || 0; rot(B.body, -rear * 0.5 + sl * 0.04, 0, 0); B.body.position.y += rear * 0.08;
    const lg = (b, s, sx) => rot(b, s, 0, 0); const sw = w * 0.45 * Math.sin(ph);
    const la = Math.acos(Math.min(1, (0.38 - sl * 0.355) / 0.38)); /* legs fold so the feet stay on the ground while the body lowers */
    lg(B.legFL, sw - la + rear * 0.6, 0); lg(B.legFR, -sw - la + rear * 0.9, 0); lg(B.legBL, -sw + la + rear * 0.5, 0); lg(B.legBR, sw + la + rear * 0.5, 0); rot(B.footFL, la, 0, 0); rot(B.footFR, la, 0, 0); rot(B.footBL, -la * 0.8, 0, 0); rot(B.footBR, -la * 0.8, 0, 0);
    const fd = Math.max(o.fold ?? 1, sl); const fl = o.flap || 0; const fa = fl * Math.sin(t * 7.5);
    // fold = collapse the fan (span 0.42, chord 0.55), sweep it back along the body and roll it like a roof over the back/flanks
    B.wingL.scale.set(1 - fd * 0.58, 1, 1 - fd * 0.45); B.wingR.scale.set(1 - fd * 0.58, 1, 1 - fd * 0.45);
    rot(B.wingL, 0, 0, fd * 0.75); rot(B.wingL, 0, -fd * 1.5, 0); rot(B.wingL, 0, 0, fa * 0.75 + fl * 0.2);
    rot(B.wingR, 0, 0, -fd * 0.75); rot(B.wingR, 0, fd * 1.5, 0); rot(B.wingR, 0, 0, -fa * 0.75 - fl * 0.2);
    const [ly, lp] = o.look || [0, 0]; rot(B.neck, -lp * 0.5 + sl * 0.75 + 0.02 * br, ly * 0.5, (o.tilt || 0) * 0.4); rot(B.head, -lp * 0.5 + sl * 0.3 - (o.cry || 0) * 0.3, ly * 0.5, (o.tilt || 0) * 0.5);
    rot(B.tail, 0.08 * Math.sin(t * 1.4), 0.15 * Math.sin(t * 1.1), 0); };
  A.pose({}); return A; }
// ======================= SKINNED BEASTS (own skeleton + baked take) =======================
// generic: load, orient to +z (head ahead of pelvis), feet at 0, height H measured from bones+mesh at a reference clip time.
const pingpong = (t, a, b) => { const L = b - a; const u = ((t % (2 * L)) + 2 * L) % (2 * L); return a + (u < L ? u : 2 * L - u); };
export async function loadSkinned(url, { H, refT = 0, clip = null, headN, pelvisN, tint = null, hide = null, anchor = null }) {
  const g = await loadGLB(url); const o = g.scene; const bones = {}; o.traverse(x => { if (x.isBone) bones[x.name] = x; if (x.isMesh) { x.frustumCulled = false; if (tint) tint(x); } });
  const anims = g.animations; const mix = new THREE.AnimationMixer(o); const acts = {}; for (const a of anims) { const ac = mix.clipAction(a); acts[a.name] = ac; }
  const find = s => Object.values(bones).find(b => b.name.includes(s)); const inner = new THREE.Group(); inner.add(o); const wrap = new THREE.Group(); wrap.add(inner);
  const play = (name, time) => { for (const ac of Object.values(acts)) { ac.stop(); } const ac = acts[name] || Object.values(acts)[0]; ac.play(); ac.setEffectiveWeight(1); mix.setTime(0); ac.time = time; mix.update(0); };
  play(clip, refT); wrap.updateMatrixWorld(true);
  const hp = find(headN).getWorldPosition(V()), pp = find(pelvisN).getWorldPosition(V()); const yaw = Math.atan2(hp.x - pp.x, hp.z - pp.z); inner.rotation.y = -yaw; wrap.updateMatrixWorld(true);
  // bbox from skinned vertices (accurate)
  const b = new THREE.Box3(); for (const x of Object.values(bones)) b.expandByPoint(x.getWorldPosition(V())); if (hide) o.traverse(m => { if (m.isMesh && hide(m)) m.visible = false; });
  const s = H / (b.max.y - b.min.y); const c = b.getCenter(V()); inner.position.set(-c.x, -b.min.y, -c.z); const sc = new THREE.Group(); sc.scale.setScalar(s); sc.add(wrap); const adj = new THREE.Group(); adj.add(sc); const root = new THREE.Group(); root.add(adj);
  let anc0 = null; const ancB = anchor ? find(anchor) : null; if (ancB) { root.updateMatrixWorld(true); anc0 = root.worldToLocal(ancB.getWorldPosition(V())); }
  const fixAnchor = () => { if (!ancB) return; adj.position.set(0, 0, 0); root.updateMatrixWorld(true); const p = root.worldToLocal(ancB.getWorldPosition(V())); adj.position.set(anc0.x - p.x, 0, anc0.z - p.z); root.updateMatrixWorld(true); };
  const BL = Object.values(bones); const snap = () => BL.map(x => [x.position.clone(), x.quaternion.clone()]);
  // sample(ta, tb, w): pose = blend of clip time ta and tb (w = weight of tb)
  const sample = (ta, tb = null, w = 0) => { play(clip, ta); if (tb != null && w > 0) { const A0 = snap(); play(clip, tb); if (w < 1) BL.forEach((x, i) => { x.position.lerpVectors(A0[i][0], x.position, w); x.quaternion.slerpQuaternions(A0[i][1], x.quaternion.clone(), w); }); } fixAnchor(); };
  // lowest skinned vertex in world space (ground contact check)
  const minY = (step = 7) => { root.updateMatrixWorld(true); let m = 1e9; const v = V(); o.traverse(x => { if (!x.isSkinnedMesh || !x.visible) return; const P = x.geometry.attributes.position; for (let i = 0; i < P.count; i += step) { v.fromBufferAttribute(P, i); x.applyBoneTransform(i, v); v.applyMatrix4(x.matrixWorld); if (v.y < m) m = v.y; } }); return m; };
  return { root, o, bones, find, mix, acts, play, sample, minY, pingpong, s, adj, box: b.clone() }; }
// generic extra rotations: rb = { 'BoneSubstr': [x,y,z] } (local, multiplied on top of the clip pose)
const applyRB = (S, rb) => { if (!rb) return; for (const [k, e] of Object.entries(rb)) { const b = S.find(k); if (b) rot(b, ...e); } };
export async function buildDragon(Hgt = 6, o0 = {}) {
  const S = await loadSkinned('/assets/glb/dragon.glb', { H: Hgt, refT: 72, headN: 'Head', pelvisN: 'Pelvis', hide: m => m.name === 'Object_108',
    tint: m => { m.material = m.material.clone(); m.material.color.setRGB(...(o0.color || [2.1, 1.45, 1.1])); m.material.roughness = 0.6; } });
  S.play(null, 72); const lift = -S.minY(3); S.root.children[0].position.y = lift; // idle feet exactly on the ground
  const A = { root: S.root, S, H: Hgt, isBeast: true, name: 'dragao', lift };
  // clip segments inside the single take (measured): idle loop 72-74, roar/fire 13.4-17.0, hover-flap loop 26-28, collapse 49.0-49.7 (lying asleep)
  // pose: { t, roar (0..1 progress), fly (bool), sleep (0..1: 0 idle, 1 lying), look:[yaw,pitch], breathe }
  A.pose = (o = {}) => { const t = o.t || 0; const idleT = 72 + ((t % 2) + 2) % 2; const sl = o.sleep || 0;
    if (o.at != null) S.sample(o.at);
    else if (o.fly) S.sample(26 + ((t * (o.speed || 1)) % 2 + 2) % 2);
    else if (o.roar != null && o.roar > 0 && o.roar < 1) S.sample(idleT, 13.4 + 3.6 * o.roar, Math.min(1, o.roar * 12, (1 - o.roar) * 12));
    else if (sl > 0) S.sample(idleT, 49.0 + 0.7 * Math.min(1, sl), Math.min(1, sl * 5));
    else S.sample(idleT);
    S.root.updateMatrixWorld(true); const hd = S.find('Head'), n3 = S.find('Neck3'); const [ly, lp] = o.look || [0, 0];
    if (ly || lp) { rot(n3, 0, ly * 0.45, lp * 0.45); rot(hd, 0, ly * 0.55, lp * 0.55); }
    if (sl >= 1) { const sp = S.find('Spine1'); const k = 1 + 0.025 * Math.sin(t * 1.6); sp.scale.set(1, k, k); } else S.find('Spine1').scale.set(1, 1, 1);
    applyRB(S, o.rb); };
  A.pose({}); return A; }
export async function buildDragonT(which = 0) { const S = await loadSkinned('/assets/glb/dragon.glb', { H: 1, refT: 56, headN: 'Head', pelvisN: 'Pelvis', hide: m => m.name !== ['Object_107', 'Object_108'][which] }); const A = { root: S.root, S, H: 1 }; A.pose = o => { S.play(null, o.at ?? 56); }; return A; }
export async function buildIceT() { const S = await loadSkinned('/assets/glb/icedragon.glb', { H: 1, refT: 1, headN: 'Bone001', pelvisN: 'Bone001' }); const A = { root: S.root, S, H: 1 }; A.pose = o => { S.sample(o.at ?? 1); applyRB(S, o.rb); }; return A; }

// recolor a textured material: luminance of the map * tint (keeps the texture detail), mixed with a bit of the original
export function lumTint(mat, col, keep = 0.2, gain = 1.6, lift = 0.25) { mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  { float lum = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); vec3 tc = vec3(${col.map(x => x.toFixed(3)).join(',')}) * (${lift.toFixed(3)} + ${gain.toFixed(3)} * lum); diffuseColor.rgb = mix(tc, diffuseColor.rgb * 2.0, ${keep.toFixed(3)}); }`); }; mat.customProgramCacheKey = () => 'lum' + col.join(',') + keep + gain + lift; mat.needsUpdate = true; }
// ======================= ICE DRAGON (firefighter's) =======================
// take 0-8.67: walk 0-2.4 (root motion), wing pump on the ground 2.5-3.6, airborne flapping 3.9-6.6 (cycle ~0.9 s from 4.5), landing roar 7.1-8.7.
// bones: Bone001 pelvis, neck Bone004..Bone008, head chain to Bone014 (snout tip). Neck rot z+ = head up, y = turn.
export async function buildIceDragon(Hgt = 7) {
  const S = await loadSkinned('/assets/glb/icedragon.glb', { H: Hgt, refT: 3.0, headN: 'Bone012', pelvisN: 'Bone001', anchor: 'Bone001', hide: m => ['Object_9', 'Object_11', 'Object_13'].includes(m.name),
    tint: m => { m.material = m.material.clone(); lumTint(m.material, [0.6, 0.9, 1.15], 0.08, 2.6, 0.5); m.material.roughness = 0.3; m.material.metalness = 0.05; m.material.emissive = new THREE.Color('#1b5470'); } });
  S.sample(3.0); const lift = -S.minY(3); S.root.children[0].children[0].position.y = lift;
  const A = { root: S.root, S, H: Hgt, isBeast: true, name: 'dragao-gelo', lift };
  const n5 = () => S.find('Bone005'), n7 = () => S.find('Bone007');
  // pose: { t, fly, sneeze (0..1 progress), look:[yaw,pitch] }
  A.pose = (o = {}) => { const t = o.t || 0;
    if (o.at != null) S.sample(o.at); else if (o.fly) S.sample(4.5 + ((t % 0.9) + 0.9) % 0.9); else S.sample(pingpong(t * 0.35, 2.55, 3.35));
    const [ly, lp] = o.look || [0, 0]; let pz = lp, py = ly;
    const sn = o.sneeze; if (sn != null && sn > 0 && sn < 1) { const up = ramp(sn, 0, 0.42) * ramp(sn, 0.5, 0.44), dn = ramp(sn, 0.44, 0.52) * ramp(sn, 1, 0.65); pz += 0.55 * up - 0.75 * dn; A.burst = dn; } else A.burst = 0;
    if (pz || py) { rot(n5(), 0, py * 0.5, pz * 0.5); rot(n7(), 0, py * 0.5, pz * 0.5); }
    S.root.updateMatrixWorld(true); applyRB(S, o.rb); };
  // world position + direction of the snout (for the ice sneeze)
  A.mouth = () => { S.root.updateMatrixWorld(true); const a = S.find('Bone011').getWorldPosition(V()), b = S.find('Bone014').getWorldPosition(V()); return { p: b, dir: b.clone().sub(a).normalize() }; };
  A.pose({}); return A; }
// ======================= CERBERUS (bully's three-headed wolf) =======================
// named clips: idleBreathe 2s, idleLookAround 10s, walk 1s, biteNormal 1.17s, deathNormal 2.33s (end pose = lying asleep), getHitNormal, blowFireAggressive
export async function buildCerberus(Hgt = 4, o0 = {}) {
  const S = await loadSkinned('/assets/glb/cerberus.glb', { H: Hgt, refT: 0.5, clip: 'CERBERUS@idleBreathe', headN: 'CERBERUS__Head', pelvisN: 'Pelvis',
    tint: m => { m.material = m.material.clone(); if (o0.color) m.material.color.setRGB(...o0.color); m.material.roughness = 0.7; } });
  const clip = n => 'CERBERUS@' + n; const dur = n => S.acts[clip(n)]?.getClip().duration || 1;
  const play = (n, tt) => { S.play(clip(n), tt); };
  const sampleN = (na, ta, nb = null, tb = 0, w = 0) => { play(na, ta); if (!nb || w <= 0) return; const BL = Object.values(S.bones); const A0 = BL.map(x => [x.position.clone(), x.quaternion.clone()]); play(nb, tb); if (w < 1) BL.forEach((x, i) => { x.position.lerpVectors(A0[i][0], x.position, w); x.quaternion.slerpQuaternions(A0[i][1], x.quaternion.clone(), w); }); };
  play('idleBreathe', 0.5); const lift = -S.minY(3); S.root.children[0].position.y = lift;
  const A = { root: S.root, S, H: Hgt, isBeast: true, name: 'cerbero', lift, dur };
  // pose: { t, walk (bool), bite (0..1 progress), sleep (0..1: progress of collapse; 1 = lying), look (bool: idleLookAround), clip:[name, time] }
  A.pose = (o = {}) => { const t = o.t || 0; const idleT = ((t % 2) + 2) % 2; const sl = o.sleep || 0;
    if (o.clip) play(o.clip[0], o.clip[1]);
    else if (sl > 0) { const d = dur('deathNormal'); sampleN('idleBreathe', idleT, 'deathNormal', Math.min(d - 0.001, sl * d), Math.min(1, sl * 6)); if (sl >= 1) { const sp = S.find('Spine1'); if (sp) { const k = 1 + 0.03 * Math.sin(t * 1.8); sp.scale.set(k, k, 1); } } }
    else if (o.bite != null && o.bite > 0 && o.bite < 1) { const d = dur('biteNormal'); sampleN('idleBreathe', idleT, 'biteNormal', o.bite * d, Math.min(1, o.bite * 10, (1 - o.bite) * 10)); }
    else if (o.walk) play('walk', ((t * (o.speed || 1)) % 1 + 1) % 1 * dur('walk'));
    else if (o.look) play('idleLookAround', ((t % 10) + 10) % 10);
    else play('idleBreathe', idleT);
    const jc = Math.max(sl, o.shut || 0); if (jc > 0) { rot(S.find('L_JAW'), 0, 0, -0.55 * jc); rot(S.find('R_JAW'), 0, 0, -0.55 * jc); rot(S.find('Queue'), 0, 0, -0.5 * jc); }
    S.root.updateMatrixWorld(true); applyRB(S, o.rb); };
  A.heads = () => ['CERBERUS__Head', 'L_HEAD', 'R_HEAD'].map(n => S.find(n).getWorldPosition(V()));
  A.pose({}); return A; }
