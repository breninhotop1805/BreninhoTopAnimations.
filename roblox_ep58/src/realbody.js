// ======================= REAL Roblox R15 bodies (exported by him from Roblox Studio: 2016 "Woman"/"Man" + 2012 blocky) =======================
// The official part meshes are baked into OUR rig (same API as Rbx: root/hip/torso/neck/head/armR.piv/elbow/handMesh/legR.piv/knee),
// rotated to face +z, feet at y 0. Joints at the official RigAttachments (shoulder, elbow, wrist, hip, knee, ankle, waist, neck).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Rbx, plastic } from './rbx.js';
import { bakeOutfit } from './outfit.js'; import { roupa } from './tex.js';
const FILES = { fem: 'Feminino', masc: 'Masculino', bloco: 'Masculino quadrado' };
const T = {}; // templates: { parts: {name: geometry (baked, world coords facing +z)}, P: {att: Vector3} }
export async function loadBodies(base = '/assets/roblox_export/ROBLOX_EXPORT/') { const L = new GLTFLoader();
  for (const [k, f] of Object.entries(FILES)) { const g = await L.loadAsync(base + encodeURIComponent(f) + '.gltf'); const rigs = []; g.scene.traverse(o => { if (o.name === 'Rig') rigs.push(o); }); const score = r => { let n = 0; r.traverse(o => { if (/Rig_Att$/.test(o.name)) n++; }); return n; }; const rig = rigs.sort((a, b) => score(b) - score(a))[0] || g.scene; g.scene.updateMatrixWorld(true);
    const rc = new THREE.Box3().setFromObject(rig).getCenter(new THREE.Vector3()); const wp = n => { let best = null, bd = 1e9; g.scene.traverse(o => { if (o.name === n) { const p = o.getWorldPosition(new THREE.Vector3()); const d = p.distanceTo(rc); if (d < bd) { bd = d; best = p; } } }); return best; };
    let root = wp('RootRig_Att'); if (!root) { const a = wp('LeftHipRig_Att'), b = wp('RightHipRig_Att'); root = a.clone().add(b).multiplyScalar(0.5); } let feet = Infinity; rig.traverse(o => { if (o.isMesh && /Foot_Geo$/.test(o.name)) { const b = new THREE.Box3().setFromObject(o); feet = Math.min(feet, b.min.y); } });
    const M = new THREE.Matrix4().makeRotationY(Math.PI).multiply(new THREE.Matrix4().makeTranslation(-root.x, -feet, -root.z));
    const parts = {}; rig.traverse(o => { if (o.isMesh && /_Geo$/.test(o.name)) { const nm = o.name.replace('_Geo', ''); if (parts[nm]) return; const geo = o.geometry.clone(); geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(M, o.matrixWorld)); geo.computeVertexNormals(); parts[nm] = geo; } });
    const P = {}; for (const a of ['RootRig', 'WaistRig', 'NeckRig', 'LeftShoulderRig', 'RightShoulderRig', 'LeftElbowRig', 'RightElbowRig', 'LeftWristRig', 'RightWristRig', 'LeftHipRig', 'RightHipRig', 'LeftKneeRig', 'RightKneeRig', 'LeftAnkleRig', 'RightAnkleRig']) { const p = wp(a + '_Att'); if (p) P[a] = p.applyMatrix4(M); } if (!P.RootRig) P.RootRig = root.clone().applyMatrix4(M); if (!P.WaistRig) P.WaistRig = P.RootRig.clone(); if (!P.NeckRig) { let top = -1e9; rig.traverse(o => { if (o.isMesh && /UpperTorso_Geo$/.test(o.name)) top = new THREE.Box3().setFromObject(o).max.y; }); P.NeckRig = new THREE.Vector3(0, top, 0).applyMatrix4(M); P.NeckRig.x = P.RootRig.x; P.NeckRig.z = P.RootRig.z; }
    // ALIGN parts and joints (the blocky export had two rigs: parts and attachments came offset). Parts: centred on x/z by the torso;
    // joints: y aligned so the neck sits exactly on top of the upper torso.
    { const tb = new THREE.Box3(); parts.UpperTorso.computeBoundingBox(); tb.copy(parts.UpperTorso.boundingBox); const cx = (tb.min.x + tb.max.x) / 2, cz = (tb.min.z + tb.max.z) / 2;
      if (Math.abs(cx) > 0.05 || Math.abs(cz) > 0.05) for (const g of Object.values(parts)) g.translate(-cx, 0, -cz);
      const dy = tb.max.y - P.NeckRig.y; if (Math.abs(dy) > 0.08) for (const v of Object.values(P)) v.y += dy; }
    console.log('LOG ' + k + ' ' + Object.entries(P).map(([a, v]) => a + ':' + v.toArray().map(x => x.toFixed(2)).join(',')).join(' ') + ' parts:' + Object.entries(parts).map(([n, g]) => { g.computeBoundingBox(); const b = g.boundingBox; return n + '[' + b.min.toArray().map(v => v.toFixed(2)) + '/' + b.max.toArray().map(v => v.toFixed(2)) + ']'; }).join(' ')); T[k] = { parts, P }; } derive(); return T; }

// ---------------- NEW BASE MODELS (dec/2026): derived from the official meshes, measured on the references ----------------
// moc = male (torso 1.50, arm/leg 0.75) · forte = big adult · magro = starving · fem = slim female (torso 1.35, roundish limbs)
function derive() { const clone = (src, f) => { const parts = {}, P = {}; for (const [n, g] of Object.entries(T[src].parts)) { const q = g.clone(); const a = q.attributes.position; const v = new THREE.Vector3(); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); f(n, v); a.setXYZ(i, v.x, v.y, v.z); } a.needsUpdate = true; q.computeVertexNormals(); q.computeBoundingBox(); parts[n] = q; }
    for (const [n, p] of Object.entries(T[src].P)) { const v = p.clone(); f(n.replace(/^(Left|Right)(Shoulder|Elbow|Wrist)Rig$/, '$1Arm_$2').replace(/^(Left|Right)(Hip|Knee|Ankle)Rig$/, '$1Leg_$2'), v); P[n] = v; } return { parts, P }; };
  const box = (tw, aw, lw, dz) => (n, v) => { const s = /^Left/.test(n) ? 1 : /^Right/.test(n) ? -1 : 0; if (/Shoulder/.test(n)) { v.x = s * tw / 2; } else if (/Arm|Hand/.test(n)) v.x = s * (tw / 2 + aw / 2 + 0.012) + (v.x - s * 1.5) * aw; else if (/Leg|Foot/.test(n)) v.x = s * (lw / 2 + 0.006) + (v.x - s * 0.5) * lw; else v.x *= tw / 2; v.z *= dz; };
  T.moc = clone('bloco', box(1.5, 0.75, 0.75, 0.8)); T.forte = clone('bloco', box(1.9, 0.92, 0.94, 0.98)); T.magro = clone('bloco', box(1.12, 0.52, 0.52, 0.62));
  const K = 0.75; T.fem = clone('fem', (n, v) => { const s = /^Left/.test(n) ? 1 : /^Right/.test(n) ? -1 : 0; if (/Arm|Hand|Shoulder/.test(n)) v.x -= s * 0.91 * (1 - K); else if (/Leg|Foot/.test(n)) v.x = v.x * 0.86; else { const w = 1 - 0.09 * Math.max(0, 1 - Math.abs(v.y - 2.75) / 0.7); v.x *= K * w; } v.z *= 0.86; }); }
const sub = (a, b) => new THREE.Vector3().subVectors(a, b);
function part(geo, origin, mat, parent) { const g = geo.clone(); g.translate(-origin.x, -origin.y, -origin.z); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; parent.add(m); return m; }
// o = { name, body: 'fem'|'masc'|'bloco', skin, shirt (color), sleeves: 'long'|'short'|'none', pants (color), shorts, shoes (color), head opts for Rbx (hat fn), face }
export function realChar(o) { const t = T[o.body || 'fem']; if (!t) throw new Error('loadBodies() first'); const { parts: G, P } = t;
  const c = new Rbx(o.name, { head: o.skin, torso: '#fff', arms: '#fff', legs: '#fff', faceDefault: o.face });
  // remove the R6 meshes, keep the groups
  for (const m of [c.torsoMesh, c.armR.mesh, c.armL.mesh, c.legR.mesh, c.legL.mesh]) m.removeFromParent();
  // ONE baked texture (classic shirt/pants composited in the official R15 atlas) shared by every body part
  const fit = { skin: o.skin || '#f3c99a', top: o.top || { type: 'plain', color: o.shirt || '#3a7ae8', sleeves: o.sleeves || 'long' }, bottom: o.bottom || { type: o.shorts ? 'shorts' : 'pants', color: o.pants || '#2a3a6a' }, shoes: o.shoesO || { color: o.shoes || '#f2f2f2' }, gloves: o.gloves };
  const omap = bakeOutfit(G, P, fit); const bodyMat = new THREE.MeshStandardMaterial({ map: omap, bumpMap: omap.bump, bumpScale: 2.2, roughness: 0.8, metalness: 0 }); roupa(bodyMat);
  const skin = bodyMat, shirt = bodyMat, pants = bodyMat, shoes = bodyMat; const upperArmM = bodyMat, lowerArmM = bodyMat, lowerLegM = bodyMat;
  const R = P.RootRig; c.hip.position.copy(R); c.torso.position.set(0, 0, 0);
  c.lowerTorso = part(G.LowerTorso, R, pants, c.hip); c.torsoMesh = part(G.UpperTorso, R, shirt, c.torso);
  c.neck.position.copy(sub(P.NeckRig, R)); c.head.position.y = -0.06;
  for (const [A, s] of [[c.armR, 'Right'], [c.armL, 'Left']]) { const S = P[s + 'ShoulderRig'], E = P[s + 'ElbowRig'], W = P[s + 'WristRig'];
    A.piv.position.copy(sub(S, R)); A.mesh = part(G[s + 'UpperArm'], S, upperArmM, A.piv);
    const el = new THREE.Group(); el.position.copy(sub(E, S)); A.piv.add(el); A.elbow = el; A.lower = part(G[s + 'LowerArm'], E, lowerArmM, el);
    const wr = new THREE.Group(); wr.position.copy(sub(W, E)); el.add(wr); A.wrist = wr; A.handMesh = part(G[s + 'Hand'], W, skin, wr); }
  for (const [Lg, s] of [[c.legR, 'Right'], [c.legL, 'Left']]) { const Hh = P[s + 'HipRig'], K = P[s + 'KneeRig'], An = P[s + 'AnkleRig'];
    Lg.piv.position.copy(sub(Hh, R)); Lg.mesh = part(G[s + 'UpperLeg'], Hh, pants, Lg.piv);
    const kn = new THREE.Group(); kn.position.copy(sub(K, Hh)); Lg.piv.add(kn); Lg.knee = kn; Lg.lower = part(G[s + 'LowerLeg'], K, lowerLegM, kn);
    const an = new THREE.Group(); an.position.copy(sub(An, K)); kn.add(an); Lg.ankle = an; Lg.foot = part(G[s + 'Foot'], An, shoes, an);
    // a real gap between the legs (it was 0.012: thinner than a pixel, it blinked in every shot). Only the inner face moves.
    const hx = Lg.piv.position.x, sg = Math.sign(hx) || 1; for (const m of [Lg.mesh, Lg.lower, Lg.foot]) { const g = m.geometry = m.geometry.clone(); g.computeBoundingBox(); const bb0 = g.boundingBox, inn = sg > 0 ? bb0.min.x : bb0.max.x, out = sg > 0 ? bb0.max.x : bb0.min.x; const gap = Math.abs(hx) - Math.abs(inn), need = 0.034; if (gap >= need || Math.abs(inn - out) < 0.2) continue; const k = (Math.abs(inn - out) - (need - gap)) / Math.abs(inn - out); const pp = g.attributes.position; for (let i = 0; i < pp.count; i++) pp.setX(i, out + (pp.getX(i) - out) * k); g.computeBoundingBox(); g.computeBoundingSphere(); } }
  if (o.trim) garment(c, o.trim);
  if (o.hat) o.hat(c.head, c);
  const hipY = R.y; const r0 = c.reset.bind(c); const J0 = [c.head, c.torso, c.armR.piv, c.armL.piv, c.legR.piv, c.legL.piv].map(o => [o, o.position.clone()]); c.joints0 = J0; c.reset = () => { r0(); for (const [o, p] of J0) o.position.copy(p); c.hip.position.set(0, hipY, 0); for (const X of [c.armR, c.armL]) { X.elbow.rotation.set(0, 0, 0); X.wrist.rotation.set(0, 0, 0); } for (const X of [c.legR, c.legL]) { X.knee.rotation.set(0, 0, 0); X.ankle.rotation.set(0, 0, 0); } };
  c.hipY = hipY; c.body = o.body || 'fem'; c.baseScale = o.scale || 1; c.reset(); c.root.traverse(m => { if (m.isMesh) { m.castShadow = !m.userData.hair; m.receiveShadow = true; } }); return c; }

// the protagonist (him) on the STANDARD male body (decision after the demo): white skin, red sleeveless top, black pants/shoes, blue top hat
import { topHat } from './rbx.js';
export const heroStd = () => realChar({ name: 'heroi', body: 'masc', skin: '#f2f2f2', top: { type: 'plain', color: '#d4141a', sleeves: 'none' }, bottom: { type: 'pants', color: '#141416', belt: '#141416', buckle: false }, shoesO: { color: '#141416', sole: '#e8e8e8' }, hat: topHat() });

// ---------------- 3D garment pieces (refs: thick cuffs, hem, collar, boot tops, belt): sized from each part's own box ----------------
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export function garment(c, o) { const bb = m => { m.geometry.computeBoundingBox(); return m.geometry.boundingBox; }; const M = col => plastic(col, { rough: 0.76, tec: o.tec || 'la' });
  const ring = (mesh, par, y, h, gx, gz, col, name) => { const b = bb(mesh); const w = b.max.x - b.min.x + gx, d = b.max.z - b.min.z + gz; const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(0.07, h / 2.05)), M(col)); m.position.set((b.max.x + b.min.x) / 2, y, (b.max.z + b.min.z) / 2); m.castShadow = m.receiveShadow = true; m.name = name; par.add(m); return m; };
  for (const A of [c.armR, c.armL]) { if (o.cuff) { const b = bb(A.lower); ring(A.lower, A.elbow, b.min.y + 0.1, 0.26, 0.09, 0.09, o.cuff, 'punho'); } if (o.sleeve) { const b = bb(A.mesh); ring(A.mesh, A.piv, b.min.y + 0.14, 0.2, 0.1, 0.1, o.sleeve, 'manga'); } if (o.glove) { const b = bb(A.lower); ring(A.lower, A.elbow, b.min.y + 0.06, 0.34, 0.15, 0.15, o.glove, 'luva'); } }
  for (const L of [c.legR, c.legL]) { if (o.boot) { const b = bb(L.lower); ring(L.lower, L.knee, b.min.y + 0.26, 0.56, 0.09, 0.09, o.boot, 'bota'); if (o.bootTop) ring(L.lower, L.knee, b.min.y + 0.56, 0.15, 0.15, 0.15, o.bootTop, 'cano'); } if (o.hemLeg) { const b = bb(L.lower); ring(L.lower, L.knee, b.min.y + 0.1, 0.2, 0.08, 0.1, o.hemLeg, 'barra'); }
    if (o.sole) { const b = bb(L.foot); ring(L.foot, L.ankle, b.min.y + 0.045, 0.1, 0.07, 0.07, o.sole, 'sola'); } }
  if (o.hem) { const b = bb(c.lowerTorso); ring(c.lowerTorso, c.hip, b.max.y - 0.1, 0.3, 0.1, 0.12, o.hem, 'cos'); }
  if (o.collar) { const b = bb(c.torsoMesh); const y = b.max.y; const m = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.12, 8, 22), M(o.collar)); m.rotation.x = Math.PI / 2 + 0.12; m.scale.set(1.08, 0.82, 1.1); m.position.set(0, y + 0.02, 0.0); m.castShadow = m.receiveShadow = true; m.name = 'gola'; c.torso.add(m); }
  if (o.hood) { const b = bb(c.torsoMesh), z = b.min.z; const h = new THREE.Group(); h.name = 'capuz'; c.torso.add(h); for (const [w, hh, d, y, zz, rx] of [[1.3, 0.52, 0.3, b.max.y - 0.06, z - 0.02, 0.35], [1.08, 0.5, 0.26, b.max.y - 0.36, z - 0.09, 0.1]]) { const m = new THREE.Mesh(new RoundedBoxGeometry(w, hh, d, 3, 0.12), M(o.hood)); m.position.set(0, y, zz); m.rotation.x = rx; m.castShadow = m.receiveShadow = true; h.add(m); } }
}
