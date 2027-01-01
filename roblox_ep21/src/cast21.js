// EP21 "Os espantalhos" — cast. Official R15 bodies + classic clothes + catalog hair (hairglb). FIXED scale per category: kids 1.0, the little
// sister 0.88 (canonically smaller, defined once here), adults 1.12. HIM = heroStd() EXACTLY. PAI wears the gold WATCH (same as his scarecrow's).
// Scarecrows (not R15) are built once here too: pai (blue plaid + watch), torto (crooked, torn hat, 1.15), heroi (red tank + HIS top hat), viz (sofa), field ones.
import * as THREE from 'three';
import { realChar, heroStd } from './realbody.js';
import { plastic } from './rbx.js';
import { hairG } from './hairglb.js';
import { cap } from './props4.js';
import { scarecrow, strawHat } from './scarecrow.js';
export const KID = 1.0, SIS = 0.88, ADULT = 1.12;
const glasses = (col = '#151515', thin = false) => head => { const fm = plastic(col); const g = new THREE.Group(); g.name = 'oculos'; head.add(g); const rr = thin ? 0.018 : 0.03; for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.135, rr, 8, 24), fm); r.position.set(s * 0.18, 0.72, 0.66); g.add(r);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.5), fm); arm.position.set(s * 0.33, 0.74, 0.42); g.add(arm); } const br = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.025), fm); br.position.set(0, 0.74, 0.67); g.add(br); };
const both = (...fs) => (head, c) => fs.forEach(f => f(head, c));
const F = o => realChar({ body: 'fem', ...o, face: { anime: true, lashes: true, ...(o.face || {}) } });
const M = o => realChar({ body: 'masc', ...o });
const mustache = col => head => { const g = new THREE.Group(); g.name = 'bigode'; head.add(g); const m = plastic(col); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.2, 4, 8), m); w.rotation.z = Math.PI / 2 + s * 0.28; w.position.set(s * 0.115, 0.455, 0.655); g.add(w); } const mid = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.05), m); mid.position.set(0, 0.47, 0.67); g.add(mid); };
const capOn = (col, visor) => head => { const c = cap(col, visor); c.name = 'bone'; head.add(c); };
const straw = (seed, band) => head => { const h = strawHat({ seed, band, clean: true }); h.name = 'chapeu'; h.scale.setScalar(1.08); h.position.set(0, 0.96, -0.02); h.rotation.x = -0.06; head.add(h); };
// gold wrist watch on the LEFT forearm, just above the wrist (same look as the scarecrow's)
export function wristWatch(c, side = 'L') { const A = c['arm' + side]; const g = new THREE.Group(); g.name = 'relogio'; const el = A.elbow; el.add(g); const wp = A.wrist.position.clone(); g.position.copy(wp.multiplyScalar(0.86));
  const bb = new THREE.Box3().setFromObject(A.lower); const sz = bb.getSize(new THREE.Vector3()); const r = Math.max(0.16, Math.min(sz.x, sz.z) * 0.5 / (c.root.scale.x || 1) + 0.03);
  const strap = new THREE.Mesh(new THREE.TorusGeometry(r, 0.06, 8, 28), new THREE.MeshStandardMaterial({ color: '#5a3018', roughness: 0.6 })); strap.rotation.x = Math.PI / 2; g.add(strap);
  const cs = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 24), new THREE.MeshStandardMaterial({ color: '#e0b040', metalness: 0.9, roughness: 0.25 })); cs.rotation.z = Math.PI / 2; cs.position.set(side === 'L' ? r + 0.02 : -r - 0.02, 0, 0); g.add(cs);
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.12, 24), new THREE.MeshStandardMaterial({ color: '#f8f4e8', roughness: 0.4 })); dial.rotation.y = side === 'L' ? Math.PI / 2 : -Math.PI / 2; dial.position.set(side === 'L' ? r + 0.065 : -r - 0.065, 0, 0); g.add(dial); c.watch = g; return g; }
export function buildCast21() { const C = {};
  C.N = heroStd(); C.N.name = 'narrador'; C.N.hatG = C.N.head.children.find(o => o.isGroup && Math.abs(o.position.y - 1.04) < 0.01); if (C.N.hatG) C.N.hatG.userData.p0 = C.N.hatG.position.clone();
  C.IRMA = F({ name: 'irma', skin: '#f6d8c0', top: { type: 'pajama', color: '#ff8ac0', color2: '#ffffff' }, bottom: { type: 'pajama', color: '#ff6aa8', color2: '#ffffff' }, shoesO: { color: '#ffffff', sole: '#ff8ac0' }, hat: hairG('pony', '#e8b048'), face: { eyeColor: '#2a7ad8' }, scale: SIS });
  C.PAI = M({ name: 'pai', skin: '#f0c8a0', top: { type: 'plaid', color: '#3a6ac8', color2: '#e8e8f0' }, bottom: { type: 'jeans', color: '#2a4a7a' }, shoesO: { color: '#5a3a22' }, hat: both(hairG('short', '#5a2a12'), capOn('#e8283a', '#ffffff'), mustache('#5a2a12')), scale: ADULT });
  C.VIZ = M({ name: 'vizinho', skin: '#e0a880', top: { type: 'sweater', color: '#2a8a5a' }, bottom: { type: 'pants', color: '#5a4a3a' }, shoesO: { color: '#3a2a1a' }, hat: both(hairG('side', '#b8b8c4'), glasses('#1a1a1a'), mustache('#b8b8c4')), scale: ADULT });
  C.FAZ1 = M({ name: 'fazendeiro', skin: '#c88a5a', top: { type: 'plaid', color: '#c83a2a', color2: '#f4e0b0' }, bottom: { type: 'jeans', color: '#2a4a8a' }, shoesO: { color: '#5a3a22' }, hat: both(hairG('short', '#2a1a10'), straw(5, '#2a62d8')), scale: ADULT });
  C.FAZ2 = F({ name: 'fazendeira', skin: '#8a5a3a', top: { type: 'plaid', color: '#3a9a4a', color2: '#f4e8c0' }, bottom: { type: 'jeans', color: '#3a4a7a' }, shoesO: { color: '#5a3a22' }, hat: both(hairG('pony', '#15110e'), straw(7, '#e8283a')), face: { eyeColor: '#3a1a0a' }, scale: ADULT });
  C.PROF = F({ name: 'professora', skin: '#f0c8a0', top: { type: 'sweater', color: '#8a3ad8' }, bottom: { type: 'pants', color: '#2a2a48' }, hat: both(hairG('bun', '#6a2a1a'), glasses('#c83a3a')), face: { eyeColor: '#2a6a3a' }, scale: ADULT });
  C.A1 = M({ name: 'aluno1', skin: '#8a5a3a', top: { type: 'hoodie', color: '#f4a03a', color2: '#e8503a', fade: true }, bottom: { type: 'jeans', color: '#2a3a6a' }, hat: hairG('messy', '#15110e') });
  C.A2 = F({ name: 'aluna2', skin: '#f6e0d0', top: { type: 'stripes', color: '#3ab0e8', color2: '#ffffff' }, bottom: { type: 'skirt', color: '#e84a6a' }, hat: hairG('long', '#c0501a'), face: { eyeColor: '#3a8a3a' } });
  C.A3 = M({ name: 'aluno3', skin: '#f0c8a0', top: { type: 'jersey', color: '#3ab04a', color2: '#ffffff', number: 10 }, bottom: { type: 'shorts', color: '#1a1a2a' }, hat: hairG('short', '#e8c048') });
  C.A4 = F({ name: 'aluna4', skin: '#c88a5a', top: { type: 'tee', color: '#f4d03a' }, bottom: { type: 'jeans', color: '#3a5a9a' }, hat: hairG('bun', '#2a1a10'), face: { eyeColor: '#3a1a0a' } });
  C.all = [C.N, C.IRMA, C.PAI, C.VIZ, C.FAZ1, C.FAZ2, C.PROF, C.A1, C.A2, C.A3, C.A4];
  for (const c of [C.PAI, C.VIZ, C.FAZ1, C.FAZ2, C.PROF]) c.baseScale = ADULT; C.IRMA.baseScale = SIS; for (const c of C.all) if (!c.baseScale || c.baseScale === 1) c.baseScale = KID;
  for (const c of C.all) c.reset(); wristWatch(C.PAI, 'L'); return C; }
// scarecrows: built once; field ones = colour variants (shirts / pants / sacks / hats)
export function buildScare(heroHat) { const E = {};
  E.pai = scarecrow({ seed: 1, watch: true, name: 'pai', shirt: ['#3a6ac8', '#e8e8f0', '#1a2a5a'], pants: '#2a4a7a' });
  E.torto = scarecrow({ seed: 2, crooked: true, hat: 'torn', shirt: ['#3a3a3a', '#6a5a4a', '#1a1a1a'], pants: '#4a3a2a', sack: '#a08050', scale: 1.15, name: 'torto' });
  E.heroi = scarecrow({ seed: 3, tank: true, pants: '#1e1e22', name: 'heroi', hat: heroHat });
  E.viz = scarecrow({ seed: 4, shirt: ['#2a8a5a', '#f4e0b0', '#1a3a2a'], pants: '#5a4a3a', name: 'vizinho' });
  E.faz = scarecrow({ seed: 5, shirt: ['#3a9a4a', '#f4e8c0', '#1a3a1a'], pants: '#3a4a7a', name: 'fazendeira' });
  const V_ = [['#c83a2a', '#f4e0b0', '#3a1a0a', '#3a5a8a', '#b8925a'], ['#e8a03a', '#fff0c0', '#5a3a0a', '#4a3a2a', '#c8a060'], ['#6a3ac8', '#e8d8ff', '#2a1a4a', '#2a2a3a', '#a88a58'], ['#2a8ad8', '#ffffff', '#1a3a6a', '#5a4a3a', '#b89a62'], ['#8a2a2a', '#d8b080', '#2a0a0a', '#3a3a2a', '#a07a48'], ['#3a7a3a', '#d8e8b0', '#1a2a1a', '#4a5a7a', '#c09a5a']];
  E.field = V_.map((v, i) => scarecrow({ seed: 11 + i, shirt: [v[0], v[1], v[2]], pants: v[3], sack: v[4], name: 'campo' + i, crooked: i % 3 === 2, hat: i % 2 ? 'torn' : 'straw' }));
  E.all = [E.pai, E.torto, E.heroi, E.viz, E.faz, ...E.field]; return E; }
