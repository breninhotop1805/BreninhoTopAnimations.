// EP10 cast — official R15 bodies + classic clothes; boys = HAIR6, girls/old = HAIR4. FIXED scale per category:
// kids 1.0 (HIM, the liar, soccer kids, promise kids), adults 1.12 (grandma, baker, mayor, townspeople).
// HIM = heroStd() EXACTLY (rule: his model never changes).
import * as THREE from 'three';
import { realChar, heroStd } from './realbody.js';
import { HAIR4 } from './hair4.js';
import { HAIR6 } from './hair6.js';
import { plastic } from './rbx.js';
import { cap } from './props4.js';
import { mustache } from './props8.js';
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
  // LIA: long dark hair with a pink clip, pink->lilac hoodie WITH a front pocket (crumbs + the note 302), green anime eyes
  C.LIA = F({ name: 'lia', skin: '#eab48c', top: { type: 'hoodie', color: '#ff6aa8', color2: '#c8a0ff', fade: true }, bottom: { type: 'jeans', color: '#3a5ab8' }, shoesO: { color: '#ffffff', sole: '#ff6aa8' }, hat: h4('long', '#3a2014', { tieCol: '#ff4a8a' }), face: { eyeColor: '#2aa05a' } });
  // history teacher: brown suit + tie, grey side-parted hair, glasses, moustache
  C.PROF = M({ name: 'professor', skin: '#f0c8a0', top: { type: 'suit', color: '#7a4a28', tie: '#2a62d8' }, bottom: { type: 'pants', color: '#5a3a20' }, shoesO: { color: '#2a1a10' }, hat: both(h6('curtains', '#9a9aa2'), glasses('#3a2a1a'), head => mustache(head, '#8a8a92')), scale: ADULT });
  // the shyest boy: big round glasses, green hoodie, ginger messy hair
  C.TIM = M({ name: 'timido', skin: '#f6dcc4', top: { type: 'hoodie', color: '#3ab06a', color2: '#9ae0b0', fade: true }, bottom: { type: 'pants', color: '#3a3a48' }, hat: both(h6('messy', '#c0501a'), glasses('#1a1a1a')) });
  // principal: purple suit, grey bun, glasses
  C.DIR = F({ name: 'diretora', skin: '#8a5a3a', top: { type: 'suit', color: '#6a3a9a', tie: '#f4c03a', inner: '#ffffff' }, bottom: { type: 'skirt', color: '#4a2a6a' }, shoesO: { color: '#1a1a1a' }, hat: both(h4('bun', '#4a4a52'), glasses('#1a1a1a')), face: { eyeColor: '#3a2a1a', anime: false }, scale: ADULT });
  // janitor: blue work clothes, cap, grey moustache
  C.ZEL = M({ name: 'zelador', skin: '#c88a5a', top: { type: 'polo', color: '#2a6ab8' }, bottom: { type: 'pants', color: '#2a5aa0' }, shoesO: { color: '#3a2414' }, hat: both(h6('buzz', '#d8d8d8'), head => { const c = cap('#f4a03a'); head.add(c); }, head => mustache(head, '#e0e0e0')), scale: ADULT });
  const KD = [
    () => M({ name: 'k1', skin: '#c88a5a', top: { type: 'hoodie', color: '#3a8ad8', color2: '#8ad0ff', fade: true }, bottom: { type: 'jeans', color: '#1a2a5a' }, hat: h6('quiff', '#15110e') }),
    () => F({ name: 'k2', skin: '#f6e0d0', top: { type: 'tee', color: '#ffd040', print: 'star' }, bottom: { type: 'skirt', color: '#2a62d8' }, hat: h4('pigtails', '#e8c070', { tieCol: '#ff4a8a' }), face: { eyeColor: '#2a6ad8' } }),
    () => M({ name: 'k3', skin: '#6a4028', top: { type: 'jersey', color: '#1f8a4a', color2: '#ffffff', number: 10 }, bottom: { type: 'shorts', color: '#1f8a4a' }, hat: h6('buzz', '#15110e') }),
    () => M({ name: 'k4', skin: '#f0c8a0', top: { type: 'stripes', color: '#e8283a', color2: '#ffffff' }, bottom: { type: 'jeans', color: '#2a3a6a' }, hat: h6('spiky', '#7a4a22') }),
    () => F({ name: 'k5', skin: '#8a5a3a', top: { type: 'polo', color: '#b84ae8' }, bottom: { type: 'pants', color: '#3a3a40' }, hat: h4('ponytail', '#15110e', { tieCol: '#3ab0e8' }), face: { eyeColor: '#2a1a10' } }),
    () => F({ name: 'k6', skin: '#f3d2bc', top: { type: 'sweater', color: '#3ab0a0' }, bottom: { type: 'skirt', color: '#e8743a' }, hat: h4('bob', '#c0501a'), face: { eyeColor: '#3a7a3a' } }),
    () => M({ name: 'k7', skin: '#a8704a', top: { type: 'plaid', color: '#e8743a', color2: '#f4e8d8' }, bottom: { type: 'shorts', color: '#3a4a6a' }, hat: h6('curly', '#2a1a10') }),
    () => F({ name: 'k8', skin: '#6a4028', top: { type: 'tee', color: '#2a8ad8', print: 'star' }, bottom: { type: 'jeans', color: '#2a2a50' }, hat: h4('long', '#15110e', { buns: true, tieCol: '#ffd040' }), face: { eyeColor: '#3a2a1a' } }),
  ];
  C.kids = KD.map(f => f());
  const grown = [C.PROF, C.DIR, C.ZEL];
  C.all = [C.N, C.LIA, C.TIM, ...grown, ...C.kids];
  for (const c of grown) c.baseScale = ADULT; for (const c of [C.N, C.LIA, C.TIM, ...C.kids]) c.baseScale = KID;
  for (const c of C.all) c.reset(); return C; }
