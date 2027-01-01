// EP17 "As fotos se mexem" — cast. Official R15 bodies + classic clothes + catalog hair (hairglb). FIXED scale per category: kids 1.0, small sister 0.86, adults 1.12.
// HIM = heroStd() EXACTLY. Two instances of the family: C (the real world) and C.PH (the people INSIDE the photos, rendered in the photo studio scenes).
import * as THREE from 'three';
import { realChar, heroStd } from './realbody.js';
import { plastic } from './rbx.js';
import { hairG } from './hairglb.js';
import { cap, bouquet } from './props4.js';
export const KID = 1.0, ADULT = 1.12, SMALL = 0.86;
const glasses = (col = '#151515', thin = false) => head => { const fm = plastic(col); const g = new THREE.Group(); g.name = 'oculos'; head.add(g); const rr = thin ? 0.018 : 0.03; for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.135, rr, 8, 24), fm); r.position.set(s * 0.18, 0.72, 0.66); g.add(r);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.5), fm); arm.position.set(s * 0.33, 0.74, 0.42); g.add(arm); } const br = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.025), fm); br.position.set(0, 0.74, 0.67); g.add(br); };
const both = (...fs) => (head, c) => fs.forEach(f => f(head, c));
const F = o => realChar({ body: 'fem', ...o, face: { anime: true, lashes: true, ...(o.face || {}) } });
const M = o => realChar({ body: 'masc', ...o });
const mustache = col => head => { const g = new THREE.Group(); g.name = 'bigode'; head.add(g); const m = plastic(col); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.2, 4, 8), m); w.rotation.z = Math.PI / 2 + s * 0.28; w.position.set(s * 0.115, 0.455, 0.655); g.add(w); } const mid = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.05), m); mid.position.set(0, 0.485, 0.655); g.add(mid); };
// grandpa's cap: worn CROOKED (tilted to his left + visor turned a bit) — his trademark
// grandpa's hair: just a grey fringe around the back and the ears, under the cap (no tufts poking through the cap)
const sideHair = col => head => { const m = plastic(col); const g = new THREE.Group(); g.name = 'cabelo-lado'; head.add(g); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.665, 0.64, 0.42, 28, 1, true, Math.PI * 0.32, Math.PI * 1.36), m); sh.material = m.clone(); sh.material.side = THREE.DoubleSide; sh.position.y = 0.86; g.add(sh); };
const capTorto = (col, visor) => head => { const c = cap(col, visor); c.name = 'bone-torto'; c.rotation.set(0.04, 0.42, 0.2); c.position.set(0.05, 0.02, 0); head.add(c); };
// graduation cap (mortarboard)
const mortar = (col = '#1a2448', tas = '#f4c03a') => head => { const g = new THREE.Group(); g.name = 'capelo'; head.add(g); const m = plastic(col);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.68, 0.34, 28), m); b.position.y = 1.2; g.add(b); const top = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.07, 1.7), m); top.position.y = 1.4; top.rotation.y = Math.PI / 4; g.add(top);
  const bt = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), plastic(tas)); bt.position.y = 1.46; g.add(bt); const tl = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.62, 6), plastic(tas)); tl.position.set(0.58, 1.14, 0.1); g.add(tl); };
const tiara = col => head => { const g = new THREE.Group(); g.name = 'tiara'; head.add(g); const m = new THREE.MeshStandardMaterial({ color: col, metalness: 0.8, roughness: 0.25, emissive: '#5a4a10', emissiveIntensity: 0.3 });
  const t = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.035, 8, 32, Math.PI * 0.9), m); t.rotation.set(-0.35, 0, Math.PI * 0.05); t.position.set(0, 1.1, 0.05); g.add(t);
  for (let i = -2; i <= 2; i++) { const p = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.2, 6), m); const a = Math.PI / 2 + i * 0.32; p.position.set(Math.cos(a) * 0.6, 1.1 + Math.sin(a) * 0.6 * 0.94 + 0.08, 0.05 + Math.sin(a) * 0.22); g.add(p); } };
function family(C, tag = '') {
  C.DAD = M({ name: 'pai' + tag, skin: '#e0a880', top: { type: 'polo', color: '#2a8ad8' }, bottom: { type: 'shorts', color: '#f4e0b8' }, shoesO: { color: '#f2f2f2' }, hat: hairG('short', '#3a2412'), scale: ADULT });
  C.MOM = F({ name: 'mae' + tag, skin: '#f0c8a0', top: { type: 'tee', color: '#ff5a8a' }, bottom: { type: 'skirt', color: '#ffc83a' }, shoesO: { color: '#ffffff' }, hat: hairG('long', '#5a2a12'), face: { eyeColor: '#6a3a1a' }, scale: ADULT });
  C.SIS = F({ name: 'irma' + tag, skin: '#f0c8a0', top: { type: 'stripes', color: '#2ad0c0', color2: '#ffffff' }, bottom: { type: 'shorts', color: '#ff8a3a' }, shoesO: { color: '#ff5ab0' }, hat: hairG('pony', '#5a2a12'), face: { eyeColor: '#6a3a1a' }, scale: SMALL });
  C.VO = M({ name: 'avo' + tag, skin: '#e8b890', top: { type: 'plaid', color: '#c8322a', color2: '#f4e8d8' }, bottom: { type: 'pants', color: '#6a5a48' }, shoesO: { color: '#4a2a12', sole: '#1a1a1a' }, hat: both(sideHair('#e4e4ea'), glasses('#3a2a1a'), mustache('#e4e4ea'), capTorto('#2a62d8', '#f4f4f4')), scale: ADULT }); }
export function buildCast17() { const C = {};
  C.N = heroStd(); C.N.name = 'narrador'; family(C);
  // passers-by / street photographer
  C.A1 = F({ name: 'moradora', skin: '#f0c8a0', top: { type: 'sweater', color: '#ff6a9a' }, bottom: { type: 'pants', color: '#3a4a8a' }, hat: hairG('bun', '#8a3a1a'), scale: ADULT });
  C.A2 = M({ name: 'morador', skin: '#8a5a3a', top: { type: 'plaid', color: '#2a8a5a', color2: '#f4e8d8' }, bottom: { type: 'jeans', color: '#2a3a6a' }, hat: hairG('short', '#15110e'), scale: ADULT });
  C.FOT = M({ name: 'fotografo', skin: '#c88a5a', top: { type: 'jacket', color: '#3a3a48', inner: '#f4c03a' }, bottom: { type: 'jeans', color: '#2a3a6a' }, hat: both(hairG('messy', '#2a1a10'), glasses('#151515')), scale: ADULT });
  C.K1 = M({ name: 'k-rua', skin: '#6a4028', top: { type: 'jersey', color: '#e8283a', color2: '#ffffff', number: 10 }, bottom: { type: 'shorts', color: '#ffffff' }, hat: hairG('short', '#15110e') });
  C.K2 = F({ name: 'k-rua2', skin: '#f6e0d0', top: { type: 'tee', color: '#ffd040', print: 'star' }, bottom: { type: 'skirt', color: '#2a62d8' }, hat: hairG('long', '#e8c070'), face: { eyeColor: '#2a6ad8' } });
  // ---- the people inside the photos
  const P = {}; P.N = heroStd(); P.N.name = 'narrador-foto'; family(P, '-foto');
  P.TEACH = M({ name: 'professor', skin: '#c88a5a', top: { type: 'jacket', color: '#f6f6f6', inner: '#2a8ad8' }, bottom: { type: 'pants', color: '#3a3a48' }, hat: hairG('short', '#8a8a92'), scale: ADULT });
  const gown = (name, skin, hair, fem, eye) => (fem ? F : M)({ name, skin, top: { type: 'plain', color: '#22306a' }, bottom: { type: 'pants', color: '#22306a' }, shoesO: { color: '#151515' }, hat: both(hairG(hair[0], hair[1]), mortar()), ...(eye ? { face: { eyeColor: eye } } : {}) });
  P.STU = [gown('aluno1', '#f6e0d0', ['long', '#e8c070'], true, '#2a6ad8'), gown('aluno2', '#6a4028', ['short', '#15110e'], false), gown('aluno3', '#d8a070', ['pony', '#15110e'], true, '#3a1a0a'), gown('aluno4', '#f0c8a0', ['messy', '#c0501a'], false)];
  P.BRIDE = F({ name: 'noiva', skin: '#f6e0d0', top: { type: 'plain', color: '#fbfbff' }, bottom: { type: 'skirt', color: '#fbfbff' }, shoesO: { color: '#fbfbff' }, hat: both(hairG('bun', '#c8902a'), tiara('#f4d86a')), face: { eyeColor: '#2a8a5a' }, scale: ADULT });
  P.GROOM = M({ name: 'noivo', skin: '#8a5a3a', top: { type: 'suit', color: '#1c1c26', tie: '#e8283a', inner: '#f6f6f6' }, bottom: { type: 'pants', color: '#1c1c26' }, shoesO: { color: '#101010' }, hat: hairG('short', '#15110e'), scale: ADULT });
  P.MAYOR = M({ name: 'prefeito', skin: '#e0a880', top: { type: 'suit', color: '#2a4a8a', tie: '#e8b830', inner: '#f2f2f2' }, bottom: { type: 'pants', color: '#1f2c52' }, shoesO: { color: '#151515', sole: '#151515' }, hat: both(hairG('side', '#cfcfd8'), glasses('#3a2a1a'), mustache('#cfcfd8')), scale: ADULT });
  P.bouquet = bouquet();
  P.all = [P.N, P.DAD, P.MOM, P.SIS, P.VO, P.TEACH, ...P.STU, P.BRIDE, P.GROOM, P.MAYOR];
  for (const c of [P.DAD, P.MOM, P.VO, P.TEACH, P.BRIDE, P.GROOM, P.MAYOR]) c.baseScale = ADULT; P.SIS.baseScale = SMALL; for (const c of [P.N, ...P.STU]) c.baseScale = KID;
  // silhouette mode for the photo grandpa: k 0 = normal colours, 1 = dark shadow figure (all his materials are private clones)
  { const ms = []; P.VO.root.traverse(o => { if (o.isMesh && o.material) { o.material = Array.isArray(o.material) ? o.material.map(m => m.clone()) : o.material.clone(); for (const m of [].concat(o.material)) { m.userData.c0 = m.color ? m.color.clone() : null; m.userData.e0 = m.emissive ? m.emissive.clone() : null; ms.push(m); } } });
    const DK = new THREE.Color('#141822'); P.VO.dark = k => { for (const m of ms) { if (m.userData.c0) m.color.copy(m.userData.c0).lerp(DK, k); if (m.userData.e0) m.emissive.copy(m.userData.e0).multiplyScalar(1 - k); if (m.map) m.userData.k = k; } P.VO.darkK = k; }; P.VO.dark(0); }
  C.PH = P;
  const grown = [C.DAD, C.MOM, C.VO, C.A1, C.A2, C.FOT];
  C.world = [C.N, C.DAD, C.MOM, C.SIS, C.VO, C.A1, C.A2, C.FOT, C.K1, C.K2];
  for (const c of grown) c.baseScale = ADULT; C.SIS.baseScale = SMALL; for (const c of [C.N, C.K1, C.K2]) c.baseScale = KID;
  C.all = [...C.world, ...P.all];
  for (const c of C.all) c.reset(); return C; }
