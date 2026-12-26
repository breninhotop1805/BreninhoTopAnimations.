// EP08 cast (from EP07) — official R15 bodies + classic clothes; boys = HAIR6, girls/old = HAIR4. FIXED scale per category:
// kids 1.0 (HIM, the liar, soccer kids, promise kids), adults 1.12 (grandma, baker, mayor, townspeople).
// HIM = heroStd() EXACTLY (rule: his model never changes).
import * as THREE from 'three';
import { realChar, heroStd } from './realbody.js';
import { HAIR4 } from './hair4.js';
import { HAIR6 } from './hair6.js';
import { plastic } from './rbx.js';
import { chefHat } from './props6.js';
import { fireHelmet, mustache } from './props8.js';
export const KID = 1.0, ADULT = 1.12, BABY = 0.46;
const h6 = (st, col) => head => { const g = new THREE.Group(); head.add(g); HAIR6[st](g, col, null, {}); };
const h4 = (st, col, o) => head => { const g = new THREE.Group(); head.add(g); HAIR4[st](g, col, null, o || {}); };
const glasses = (col = '#151515') => head => { const fm = plastic(col); const g = new THREE.Group(); head.add(g); for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.03, 8, 24), fm); r.position.set(s * 0.18, 0.72, 0.64); g.add(r);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.5), fm); arm.position.set(s * 0.31, 0.74, 0.4); g.add(arm); } const br = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.03, 0.03), fm); br.position.set(0, 0.74, 0.65); g.add(br); };
const bunTop = col => head => { const m = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.55, clearcoat: 0.3 }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 18), m); b.position.set(0, 1.42, -0.32); b.scale.set(1, 0.9, 0.95); b.castShadow = true; head.add(b); const r = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 8, 20), new THREE.MeshPhysicalMaterial({ color: '#e84a6a', roughness: 0.4 })); r.position.set(0, 1.22, -0.36); r.rotation.x = Math.PI / 2 - 0.5; head.add(r); };
const both = (...fs) => (head, c) => fs.forEach(f => f(head, c));
const F = o => realChar({ body: 'fem', ...o, face: { anime: true, lashes: true, ...(o.face || {}) } });
const M = o => realChar({ body: 'masc', ...o });
export function buildCast() { const C = {};
  C.N = heroStd(); C.N.name = 'narrador';
  C.AVO = F({ name: 'avo', skin: '#f3d2bc', top: { type: 'sweater', color: '#f27cc0' }, bottom: { type: 'skirt', color: '#6a3a8a' }, shoesO: { color: '#6a3a1a', sole: '#2a1a10' }, hat: both(h6('curly', '#e2e2e8'), bunTop('#e2e2e8'), glasses('#8a4a2a')), face: { eyeColor: '#4a6a3a', anime: false, lashes: false }, scale: ADULT });
  C.AUR = M({ name: 'aurelio', skin: '#eac2a2', top: { type: 'sweater', color: '#7a6a2e' }, bottom: { type: 'pants', color: '#4a3424' }, shoesO: { color: '#2a1a10' }, hat: both(h4('old', '#d4d4d8'), head => mustache(head, '#d4d4d8')), scale: ADULT });
  C.BOMB = M({ name: 'bombeiro', skin: '#d8a070', top: { type: 'jacket', color: '#e8a82a', inner: '#2a2a30' }, bottom: { type: 'pants', color: '#e8a82a' }, shoesO: { color: '#151515' }, hat: head => fireHelmet(head), scale: ADULT });
  C.PROFA = F({ name: 'professora', skin: '#c88a5a', top: { type: 'blouse', color: '#e84a6a' }, bottom: { type: 'skirt', color: '#2a3a6a' }, shoesO: { color: '#151515', sole: '#151515' }, hat: both(h4('bun', '#2a1a10'), glasses('#7a2a4a')), face: { eyeColor: '#5a3a1a' }, scale: ADULT });
  C.VOVO = M({ name: 'vovo', skin: '#f0c8a0', top: { type: 'plaid', color: '#c8383a', color2: '#f4e8d8' }, bottom: { type: 'pants', color: '#3a3a48' }, shoesO: { color: '#2a1a10' }, hat: both(h4('old', '#f0f0f2'), glasses('#3a2a1a')), scale: ADULT });
  const KD = [
    () => M({ name: 'k1', skin: '#c88a5a', top: { type: 'hoodie', color: '#3a8ad8', color2: '#8ad0ff', fade: true }, bottom: { type: 'jeans', color: '#1a2a5a' }, hat: h6('messy', '#15110e') }),
    () => F({ name: 'k2', skin: '#f6e0d0', top: { type: 'tee', color: '#ffd040', print: 'star' }, bottom: { type: 'skirt', color: '#2a62d8' }, hat: h4('pigtails', '#e8c070', { tieCol: '#ff4a8a' }), face: { eyeColor: '#2a6ad8' } }),
    () => M({ name: 'k3', skin: '#6a4028', top: { type: 'jersey', color: '#1f8a4a', color2: '#ffffff', number: 10 }, bottom: { type: 'shorts', color: '#1f8a4a' }, hat: h6('buzz', '#15110e') }),
    () => M({ name: 'k4', skin: '#f0c8a0', top: { type: 'jersey', color: '#e8283a', color2: '#ffffff', number: 7 }, bottom: { type: 'shorts', color: '#ffffff' }, hat: h6('quiff', '#7a4a22') }),
    () => F({ name: 'k5', skin: '#8a5a3a', top: { type: 'polo', color: '#b84ae8' }, bottom: { type: 'pants', color: '#3a3a40' }, hat: h4('ponytail', '#15110e', { tieCol: '#3ab0e8' }), face: { eyeColor: '#2a1a10' } }),
  ];
  C.kids = KD.map(f => f());
  const AD = [
    () => F({ name: 'a1', skin: '#c88a5a', top: { type: 'blouse', color: '#3ab0a0' }, bottom: { type: 'skirt', color: '#f4c03a' }, hat: h4('bob', '#2a1a10'), face: { eyeColor: '#5a3a1a' }, scale: ADULT }),
    () => M({ name: 'a2', skin: '#f0c8a0', top: { type: 'plaid', color: '#2a62d8', color2: '#f4e8d8' }, bottom: { type: 'jeans', color: '#2a3a6a' }, hat: h6('curtains', '#3a2414'), scale: ADULT }),
    () => M({ name: 'a3', skin: '#6a4028', top: { type: 'polo', color: '#f4a03a' }, bottom: { type: 'pants', color: '#4a3a2a' }, hat: both(h6('boy', '#15110e'), glasses('#2a2a2a')), scale: ADULT }),
    () => F({ name: 'a4', skin: '#f6dcc4', top: { type: 'sweater', color: '#e84a8a' }, bottom: { type: 'pants', color: '#2a3a6a' }, hat: h4('long', '#c0501a', { tieCol: '#f4c03a' }), face: { eyeColor: '#3a7a3a' }, scale: ADULT }),
  ];
  C.adults = AD.map(f => f());
  const grown = [C.AVO, C.AUR, C.BOMB, C.PROFA, C.VOVO, ...C.adults];
  C.all = [C.N, ...grown, ...C.kids];
  for (const c of grown) c.baseScale = ADULT; for (const c of C.kids) c.baseScale = KID; C.N.baseScale = KID;
  for (const c of C.all) c.reset(); return C; }
