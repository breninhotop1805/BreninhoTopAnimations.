// EP11 cast — official R15 bodies + classic clothes; boys = HAIR6, girls/old = HAIR4. FIXED scale per category:
// kids 1.0 (HIM, LÉO, the kids), adults 1.12 (ice-cream man, guard, mayor, townspeople). HIM = heroStd() EXACTLY.
import * as THREE from 'three';
import { realChar, heroStd } from './realbody.js';
import { HAIR4 } from './hair4.js';
import { HAIR6 } from './hair6.js';
import { plastic } from './rbx.js';
import { cap } from './props4.js';
import { mustache } from './props8.js';
export const KID = 1.0, ADULT = 1.12;
const h6 = (st, col) => head => { const g = new THREE.Group(); head.add(g); HAIR6[st](g, col, null, {}); };
const h4 = (st, col, o) => head => { const g = new THREE.Group(); head.add(g); HAIR4[st](g, col, null, o || {}); };
const glasses = (col = '#151515') => head => { const fm = plastic(col); const g = new THREE.Group(); head.add(g); for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.03, 8, 24), fm); r.position.set(s * 0.18, 0.72, 0.64); g.add(r);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.5), fm); arm.position.set(s * 0.31, 0.74, 0.4); g.add(arm); } const br = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.03, 0.03), fm); br.position.set(0, 0.74, 0.65); g.add(br); };
const both = (...fs) => (head, c) => fs.forEach(f => f(head, c));
const F = o => realChar({ body: 'fem', ...o, face: { anime: true, lashes: true, ...(o.face || {}) } });
const M = o => realChar({ body: 'masc', ...o });
export function buildCast() { const C = {};
  C.N = heroStd(); C.N.name = 'narrador';
  // LÉO (best friend): orange->yellow hoodie, jeans, dark spiky hair
  C.LEO = M({ name: 'leo', skin: '#d8a070', top: { type: 'hoodie', color: '#f47a2a', color2: '#ffd040', fade: true }, bottom: { type: 'jeans', color: '#2a4a9a' }, shoesO: { color: '#ffffff', sole: '#f47a2a' }, hat: h6('spiky', '#2a1a10') });
  // ice-cream man: white polo, pink trousers, pink cap, black moustache
  C.SORV = M({ name: 'sorveteiro', skin: '#e8b890', top: { type: 'polo', color: '#ffffff' }, bottom: { type: 'pants', color: '#ff6aa0' }, shoesO: { color: '#ffffff' }, hat: both(h6('buzz', '#2a1a10'), head => { const c = cap('#ff4a8a'); head.add(c); }, head => mustache(head, '#2a1a10')), scale: ADULT });
  // school guard: navy polo + trousers, navy cap
  C.GUARD = M({ name: 'guarda', skin: '#8a5a3a', top: { type: 'polo', color: '#1f3a8a' }, bottom: { type: 'pants', color: '#1a2a5a' }, shoesO: { color: '#1a1a1a' }, hat: both(h6('buzz', '#15110e'), head => { const c = cap('#1f3a8a'); head.add(c); }), scale: ADULT });
  // mayor: purple suit + red tie, grey hair, glasses, grey moustache
  C.MAYOR = M({ name: 'prefeito', skin: '#f0c8a0', top: { type: 'suit', color: '#4a2a8a', tie: '#e8283a', inner: '#ffffff' }, bottom: { type: 'pants', color: '#2a1a4a' }, shoesO: { color: '#1a1a1a' }, hat: both(h6('curtains', '#b8b8c0'), glasses('#2a2a2a'), head => mustache(head, '#b8b8c0')), scale: ADULT });
  const KD = [
    () => M({ name: 'k1', skin: '#c88a5a', top: { type: 'hoodie', color: '#3a8ad8', color2: '#8ad0ff', fade: true }, bottom: { type: 'jeans', color: '#1a2a5a' }, hat: h6('quiff', '#15110e') }),
    () => F({ name: 'k2', skin: '#f6e0d0', top: { type: 'tee', color: '#ffd040', print: 'star' }, bottom: { type: 'skirt', color: '#2a62d8' }, hat: h4('pigtails', '#e8c070', { tieCol: '#ff4a8a' }), face: { eyeColor: '#2a6ad8' } }),
    () => M({ name: 'k3', skin: '#6a4028', top: { type: 'jersey', color: '#1f8a4a', color2: '#ffffff', number: 10 }, bottom: { type: 'shorts', color: '#1f8a4a' }, hat: h6('buzz', '#15110e') }),
    () => M({ name: 'k4', skin: '#f0c8a0', top: { type: 'stripes', color: '#e8283a', color2: '#ffffff' }, bottom: { type: 'jeans', color: '#2a3a6a' }, hat: h6('curtains', '#7a4a22') }),
    () => F({ name: 'k5', skin: '#8a5a3a', top: { type: 'polo', color: '#b84ae8' }, bottom: { type: 'pants', color: '#3a3a40' }, hat: h4('ponytail', '#15110e', { tieCol: '#3ab0e8' }), face: { eyeColor: '#2a1a10' } }),
    () => F({ name: 'k6', skin: '#f3d2bc', top: { type: 'sweater', color: '#3ab0a0' }, bottom: { type: 'skirt', color: '#e8743a' }, hat: h4('bob', '#c0501a'), face: { eyeColor: '#3a7a3a' } }),
  ];
  C.kids = KD.map(f => f());
  const AD = [
    () => F({ name: 'a1', skin: '#eab48c', top: { type: 'sweater', color: '#e84a6a' }, bottom: { type: 'pants', color: '#2a2a40' }, hat: h4('long', '#5a3014', { tieCol: '#f4c03a' }), face: { eyeColor: '#2a6a3a' }, scale: ADULT }),
    () => M({ name: 'a2', skin: '#a8704a', top: { type: 'plaid', color: '#2a8ad8', color2: '#f4e8d8' }, bottom: { type: 'jeans', color: '#2a3a6a' }, hat: h6('surfer', '#2a1a10'), scale: ADULT }),
    () => F({ name: 'a3', skin: '#f6dcc4', top: { type: 'tee', color: '#3ab04a', print: 'star' }, bottom: { type: 'skirt', color: '#f4c03a' }, hat: both(h4('bun', '#c8c8d0'), glasses('#3a2a1a')), face: { eyeColor: '#3a2a1a', anime: false }, scale: ADULT }),
    () => M({ name: 'a4', skin: '#6a4028', top: { type: 'jacket', color: '#e8743a', color2: '#ffffff' }, bottom: { type: 'pants', color: '#3a3a48' }, hat: h6('curly', '#15110e'), scale: ADULT }),
  ];
  C.adults = AD.map(f => f());
  const grown = [C.SORV, C.GUARD, C.MAYOR, ...C.adults];
  C.all = [C.N, C.LEO, ...grown, ...C.kids];
  for (const c of grown) c.baseScale = ADULT; for (const c of [C.N, C.LEO, ...C.kids]) c.baseScale = KID;
  for (const c of C.all) c.reset(); return C; }
