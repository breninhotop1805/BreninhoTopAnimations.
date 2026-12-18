// EP05 cast — official R15 bodies + classic clothes; boys = HAIR6, girls = HAIR4. FIXED scale per category:
// kids 1.0 (HIM, classmates), adults 1.12, little kids 0.72 (Lia, 5 years old; her kindergarten classmates).
// HIM = heroStd() EXACTLY (rule: his model never changes).
import * as THREE from 'three';
import { realChar, heroStd } from './realbody.js';
import { HAIR4 } from './hair4.js';
import { HAIR6 } from './hair6.js';
import { plastic } from './rbx.js';
export const KID = 1.0, ADULT = 1.12, LITTLE = 0.72;
const h6 = (st, col) => head => { const g = new THREE.Group(); head.add(g); HAIR6[st](g, col, null, {}); };
const h4 = (st, col, o) => head => { const g = new THREE.Group(); head.add(g); HAIR4[st](g, col, null, o || {}); };
const glasses = (col = '#151515') => head => { const fm = plastic(col); const g = new THREE.Group(); head.add(g); for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.03, 8, 24), fm); r.position.set(s * 0.18, 0.72, 0.64); g.add(r);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.5), fm); arm.position.set(s * 0.31, 0.74, 0.4); g.add(arm); } const br = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.03, 0.03), fm); br.position.set(0, 0.74, 0.65); g.add(br); };
const both = (...fs) => (head, c) => fs.forEach(f => f(head, c));
const F = o => realChar({ body: 'fem', ...o, face: { anime: true, lashes: true, ...(o.face || {}) } });
const M = o => realChar({ body: 'masc', ...o });
export function buildCast() { const C = {};
  C.N = heroStd(); C.N.name = 'narrador';
  C.MAE = F({ name: 'mae', skin: '#f3d6c0', top: { type: 'sweater', color: '#2ab0a0' }, bottom: { type: 'pants', color: '#2a3a6a' }, shoesO: { color: '#6a3a1a', sole: '#2a1a10' }, hat: h4('ponytail', '#6a3a1e', { tieCol: '#ff7ab8' }), face: { eyeColor: '#5a3a1a' }, scale: ADULT });
  C.PAI = M({ name: 'pai', skin: '#f0c8a0', top: { type: 'plaid', color: '#d8503a', color2: '#f4e8d8' }, bottom: { type: 'jeans', color: '#2a3a6a' }, shoesO: { color: '#3a2a1a' }, hat: h6('curtains', '#3a2414'), scale: ADULT });
  C.LIA = F({ name: 'lia', skin: '#f6dcc4', top: { type: 'tee', color: '#ff7ab8', print: 'star' }, bottom: { type: 'skirt', color: '#b84ae8' }, shoesO: { color: '#ffffff', stripe: '#ff7ab8' }, hat: h4('pigtails', '#7a4a22', { tieCol: '#ffd040' }), face: { eyeColor: '#5a3a1a' }, scale: LITTLE });
  C.PROF = F({ name: 'professora', skin: '#c88a5a', top: { type: 'blouse', color: '#f4c03a' }, bottom: { type: 'skirt', color: '#2a62d8' }, shoesO: { color: '#4a2a1a', sole: '#2a1a10' }, hat: h4('bob', '#15110e'), face: { eyeColor: '#5a3a1a' }, scale: ADULT });
  C.VIZ = M({ name: 'vizinho', skin: '#8a5a3a', top: { type: 'polo', color: '#3a8ad8' }, bottom: { type: 'pants', color: '#6a4a2a' }, shoesO: { color: '#3a2a1a' }, hat: both(h6('buzz', '#c8c8cc'), glasses('#2a2a2a')), scale: ADULT });
  C.MED = M({ name: 'medico', skin: '#6a4028', top: { type: 'jacket', color: '#f8f8f8', inner: '#5ab0e8' }, bottom: { type: 'pants', color: '#3a4a6a' }, shoesO: { color: '#151515' }, hat: both(h6('boy', '#15110e'), glasses('#3a3a3a')), scale: ADULT });
  C.PREF = M({ name: 'prefeito', skin: '#f3d6c0', top: { type: 'suit', color: '#2a46a8', tie: '#e8283a' }, bottom: { type: 'pants', color: '#2a46a8' }, shoesO: { color: '#151515', sole: '#151515' }, hat: both(h4('old', '#c8c8c8'), glasses('#2a2a2a')), scale: ADULT });
  const KD = [
    () => M({ name: 'k1', skin: '#f0c8a0', top: { type: 'hoodie', color: '#e8743a', color2: '#f4c03a', fade: true }, bottom: { type: 'jeans', color: '#1a2a5a' }, hat: h6('messy', '#5a3420') }),
    () => F({ name: 'k2', skin: '#c88a5a', top: { type: 'sweater', color: '#3ab04a' }, bottom: { type: 'skirt', color: '#2a3a6a' }, hat: h4('ponytail', '#2a1a10', { tieCol: '#ff7ab8' }), face: { eyeColor: '#5a3a1a' } }),
    () => M({ name: 'k3', skin: '#6a4028', top: { type: 'stripes', color: '#f4c03a', color2: '#2a62d8' }, bottom: { type: 'shorts', color: '#2a2a30' }, hat: h6('spiky', '#15110e') }),
    () => F({ name: 'k4', skin: '#f6e0d0', top: { type: 'tee', color: '#3ab0e8', print: 'heart' }, bottom: { type: 'skirt', color: '#f4c03a' }, hat: h4('bob', '#c0501a'), face: { eyeColor: '#3a7a3a' } }),
    () => M({ name: 'k5', skin: '#e8b890', top: { type: 'jersey', color: '#1f8a4a', color2: '#ffffff', number: 9 }, bottom: { type: 'shorts', color: '#1f8a4a' }, hat: h6('quiff', '#e8c070') }),
    () => F({ name: 'k6', skin: '#8a5a3a', top: { type: 'polo', color: '#e84a8a' }, bottom: { type: 'pants', color: '#3a3a40' }, hat: h4('long', '#15110e', { tieCol: '#e84a8a' }), face: { eyeColor: '#2a1a10' } }),
  ];
  C.kids = KD.map(f => f());
  // Lia's kindergarten classmates (same small scale as Lia)
  C.little = [KD[0](), KD[3](), KD[4]()]; C.little.forEach((k, i) => { k.name = 'p' + i; });
  C.adults = [C.MAE, C.PAI, C.PROF, C.VIZ, C.MED, C.PREF];
  C.all = [C.N, C.LIA, ...C.adults, ...C.kids, ...C.little];
  for (const c of C.adults) c.baseScale = ADULT; for (const c of C.kids) c.baseScale = KID; for (const c of C.little) c.baseScale = LITTLE; C.N.baseScale = KID; C.LIA.baseScale = LITTLE;
  for (const c of C.all) c.reset(); return C; }
