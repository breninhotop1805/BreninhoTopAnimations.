// EP22 "Pensamentos" — cast. Official R15 bodies + classic clothes + catalog hair (hairglb). FIXED scale per category: kids 1.0, adults 1.12.
// HIM = heroStd() EXACTLY (never changes). LIA = the quiet girl in the back desk (dark long hair, round glasses, blue sweater).
import * as THREE from 'three';
import { realChar, heroStd } from './realbody.js';
import { plastic } from './rbx.js';
import { hairG } from './hairglb.js';
export const KID = 1.0, ADULT = 1.12;
const glasses = (col = '#151515', thin = false) => head => { const fm = plastic(col); const g = new THREE.Group(); g.name = 'oculos'; head.add(g); const rr = thin ? 0.018 : 0.03; for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.135, rr, 8, 24), fm); r.position.set(s * 0.18, 0.72, 0.66); g.add(r);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.5), fm); arm.position.set(s * 0.33, 0.74, 0.42); g.add(arm); } const br = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.025), fm); br.position.set(0, 0.74, 0.67); g.add(br); };
const both = (...fs) => (head, c) => fs.forEach(f => f(head, c));
const F = o => realChar({ body: 'fem', ...o, face: { anime: true, lashes: true, ...(o.face || {}) } });
const M = o => realChar({ body: 'masc', ...o });
const mustache = col => head => { const g = new THREE.Group(); g.name = 'bigode'; head.add(g); const m = plastic(col); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.2, 4, 8), m); w.rotation.z = Math.PI / 2 + s * 0.28; w.position.set(s * 0.115, 0.455, 0.655); g.add(w); } const mid = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.05), m); mid.position.set(0, 0.485, 0.655); g.add(mid); };
// over-ear headphones (popular boy): padded band over the hair + two big cups on the ears. Built in head space; sized after a close test.
export const headphones = (band = '#f4f4f8', cup = '#e8283a') => head => { const g = new THREE.Group(); g.name = 'fone'; head.add(g); const bm = plastic(band), cm = plastic(cup), pm = plastic('#26262e');
  const arc = new THREE.Mesh(new THREE.TorusGeometry(0.80, 0.075, 10, 40, Math.PI), bm); arc.scale.set(1, 1.04, 1.25); arc.position.set(0, 0.70, 0.02); g.add(arc);
  for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.24, 28), cm); c.rotation.z = Math.PI / 2; c.position.set(s * 0.80, 0.62, 0.02); g.add(c); const pd = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.07, 8, 24), pm); pd.rotation.y = Math.PI / 2; pd.position.set(s * 0.70, 0.62, 0.02); g.add(pd);
    const lg = new THREE.Mesh(new THREE.CircleGeometry(0.17, 24), plastic('#ffffff')); lg.position.set(s * 0.925, 0.62, 0.02); lg.rotation.y = s * Math.PI / 2; g.add(lg); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); };
const sash = (col = '#e8283a', col2 = '#f4d03a') => (head, c) => { const g = new THREE.Group(); g.name = 'faixa'; c.torso.add(g); const m = new THREE.Mesh(new THREE.BoxGeometry(0.4, 2.0, 0.05), plastic(col)); m.position.set(0, 0.85, 0.62); m.rotation.z = 0.72; g.add(m);
  const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.0, 0.055), plastic(col2)); s2.position.copy(m.position); s2.position.z += 0.005; s2.rotation.z = 0.72; g.add(s2); };
export function buildCast22() { const C = {};
  C.N = heroStd(); C.N.name = 'narrador'; C.N.hatG = C.N.head.children.find(o => o.isGroup && Math.abs(o.position.y - 1.04) < 0.01); if (C.N.hatG) C.N.hatG.userData.p0 = C.N.hatG.position.clone();
  C.LIA = F({ name: 'lia', skin: '#f6dcc4', top: { type: 'sweater', color: '#4a6ad8' }, bottom: { type: 'skirt', color: '#2a2a4a' }, shoesO: { color: '#2a2a3a', sole: '#ffffff' }, hat: both(hairG('long', '#1c1424'), glasses('#3a2a4a', true)), face: { eyeColor: '#5a3a22' } });
  C.MAE = F({ name: 'mae', skin: '#f0c8a0', top: { type: 'polo', color: '#3ab09a' }, bottom: { type: 'pants', color: '#3a3a58' }, shoesO: { color: '#e8743a', sole: '#ffffff' }, hat: hairG('mid', '#6a3a1a'), face: { eyeColor: '#3a6ab8' }, scale: ADULT });
  C.POPB = M({ name: 'popular', skin: '#c88a5a', top: { type: 'jacket', color: '#1e1e2a', color2: '#e8283a' }, bottom: { type: 'jeans', color: '#2a3a6a' }, shoesO: { color: '#ffffff', sole: '#e8283a' }, hat: both(hairG('messy', '#f0c840'), headphones()) });
  C.PREF = M({ name: 'prefeito', skin: '#f0c8a0', top: { type: 'suit', color: '#2a2a48', color2: '#e8283a' }, bottom: { type: 'pants', color: '#2a2a48' }, shoesO: { color: '#1a1a1a' }, hat: both(hairG('side', '#3a2416'), mustache('#3a2416'), sash()), scale: ADULT });
  C.PROF = F({ name: 'professora', skin: '#8a5a3a', top: { type: 'sweater', color: '#e84a6a' }, bottom: { type: 'pants', color: '#3a3a52' }, shoesO: { color: '#5a2a3a' }, hat: both(hairG('bun', '#15110e'), glasses('#c83a3a')), face: { eyeColor: '#3a1a0a' }, scale: ADULT });
  C.DIRT = M({ name: 'diretor', skin: '#e0a880', top: { type: 'suit', color: '#6a4a2a', color2: '#2a62d8' }, bottom: { type: 'pants', color: '#4a3a2a' }, shoesO: { color: '#2a1a10' }, hat: both(hairG('short', '#d8d8e0'), glasses('#1a1a1a'), mustache('#d8d8e0')), scale: ADULT });
  C.POPG = F({ name: 'popularA', skin: '#f6e0d0', top: { type: 'tee', color: '#ff5ab0' }, bottom: { type: 'skirt', color: '#ffffff' }, shoesO: { color: '#ff8ac0', sole: '#ffffff' }, hat: hairG('pony', '#f4d040'), face: { eyeColor: '#2a8ad8' } });
  C.NOVA = F({ name: 'nova', skin: '#c88a5a', top: { type: 'stripes', color: '#f4c03a', color2: '#2a62d8' }, bottom: { type: 'jeans', color: '#3a5a9a' }, shoesO: { color: '#3ab04a', sole: '#ffffff' }, hat: hairG('bob', '#c0501a'), face: { eyeColor: '#3a9a4a' } });
  C.K1 = F({ name: 'aluna1', skin: '#6a4028', top: { type: 'hoodie', color: '#3ab04a', color2: '#2a8a5a', fade: true }, bottom: { type: 'jeans', color: '#2a3a6a' }, hat: hairG('pony', '#15110e'), face: { eyeColor: '#3a1a0a' } });
  C.K2 = M({ name: 'aluno2', skin: '#f6e0d0', top: { type: 'plaid', color: '#c83a2a', color2: '#f4e0b0' }, bottom: { type: 'jeans', color: '#2a4a8a' }, hat: hairG('short', '#5a3a1a') });
  C.K3 = M({ name: 'aluno3', skin: '#8a5a3a', top: { type: 'jersey', color: '#2a62d8', color2: '#ffffff', number: 10 }, bottom: { type: 'shorts', color: '#1a1a2a' }, hat: hairG('short', '#15110e') });
  C.K4 = F({ name: 'aluna4', skin: '#f0c8a0', top: { type: 'polo', color: '#f4843a' }, bottom: { type: 'skirt', color: '#8a3ad8' }, hat: hairG('mid', '#8a4a1a'), face: { eyeColor: '#3a6a2a' } });
  C.kids = [C.K1, C.K2, C.K3, C.K4];
  C.all = [C.N, C.LIA, C.MAE, C.POPB, C.PREF, C.PROF, C.DIRT, C.POPG, C.NOVA, C.K1, C.K2, C.K3, C.K4];
  for (const c of [C.MAE, C.PREF, C.PROF, C.DIRT]) c.baseScale = ADULT; for (const c of C.all) if (!c.baseScale || c.baseScale === 1) c.baseScale = KID;
  for (const c of C.all) c.reset(); return C; }
