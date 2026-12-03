// EP12 cast — official R15 bodies + classic clothes; HAIR = real catalog meshes he sent (hairglb.js: long/mid/bob/pony/bun/bunLow/messy/short/side),
// recoloured and restyled (NO bacon look). FIXED scale per category: kids 1.0, adults 1.12. HIM = heroStd() EXACTLY.
import * as THREE from 'three';
import { realChar, heroStd } from './realbody.js';
import { plastic } from './rbx.js';
import { hairG } from './hairglb.js';
import { mustache } from './props8.js';
export const KID = 1.0, ADULT = 1.12;
const glasses = (col = '#151515') => head => { const fm = plastic(col); const g = new THREE.Group(); g.name = 'oculos'; head.add(g); for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.03, 8, 24), fm); r.position.set(s * 0.18, 0.72, 0.66); g.add(r);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.5), fm); arm.position.set(s * 0.33, 0.74, 0.42); g.add(arm); } const br = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.03, 0.03), fm); br.position.set(0, 0.74, 0.67); g.add(br); };
const both = (...fs) => (head, c) => fs.forEach(f => f(head, c));
const F = o => realChar({ body: 'fem', ...o, face: { anime: true, lashes: true, ...(o.face || {}) } });
const M = o => realChar({ body: 'masc', ...o });
export function buildCast() { const C = {};
  C.N = heroStd(); C.N.name = 'narrador';
  // MÃE: warm coral sweater, dark jeans, chestnut low bun, green eyes
  C.MAE = F({ name: 'mae', skin: '#f0c4a0', top: { type: 'sweater', color: '#ef6a6a' }, bottom: { type: 'jeans', color: '#2a3a6a' }, shoesO: { color: '#f4f0e8', sole: '#d8c8b0' }, hat: hairG('bunLow', '#6a3a1c'), face: { eyeColor: '#2a7a4a' }, scale: ADULT });
  // AVÓ: lilac cardigan (jacket + white blouse), grey bun, glasses
  C.AVO = F({ name: 'avo', skin: '#f3d0b4', top: { type: 'jacket', color: '#9a6ad8', inner: '#fff4f8' }, bottom: { type: 'skirt', color: '#4a3a7a' }, shoesO: { color: '#6a3a2a' }, hat: both(hairG('bunLow', '#d4d4dc'), glasses('#4a2a1a')), face: { eyeColor: '#3a2a1a', anime: false }, scale: ADULT });
  // neighbour kid + his dad
  C.VIZ = M({ name: 'vizinho', skin: '#a8704a', top: { type: 'stripes', color: '#2a9ad8', color2: '#ffffff' }, bottom: { type: 'shorts', color: '#2a3a6a' }, shoesO: { color: '#ffffff', sole: '#2a9ad8' }, hat: hairG('messy', '#1a120c') });
  C.PAIV = M({ name: 'paiviz', skin: '#8a5a3a', top: { type: 'plaid', color: '#2a8a5a', color2: '#f4e8d8' }, bottom: { type: 'jeans', color: '#2a3050' }, shoesO: { color: '#3a2a1a' }, hat: both(hairG('short', '#15110e'), head => mustache(head, '#15110e')), scale: ADULT });
  // teachers (hold chalk)
  C.PROF1 = F({ name: 'prof1', skin: '#eab48c', top: { type: 'polo', color: '#3ab0a0' }, bottom: { type: 'skirt', color: '#2a3a5a' }, shoesO: { color: '#2a1a10' }, hat: both(hairG('pony', '#2a1a10'), glasses('#7a2a3a')), face: { eyeColor: '#2a1a10' }, scale: ADULT });
  C.PROF2 = M({ name: 'prof2', skin: '#f0c8a0', top: { type: 'jacket', color: '#c8743a', inner: '#f4f0e0' }, bottom: { type: 'pants', color: '#3a3a48' }, shoesO: { color: '#2a1a10' }, hat: hairG('side', '#8a5a2a'), scale: ADULT });
  // mayor: navy suit + red tie, grey side hair, glasses, moustache
  C.MAYOR = M({ name: 'prefeito', skin: '#f0c8a0', top: { type: 'suit', color: '#24306a', tie: '#e8283a', inner: '#ffffff' }, bottom: { type: 'pants', color: '#1a2048' }, shoesO: { color: '#1a1a1a' }, hat: both(hairG('side', '#b8b8c0'), glasses('#2a2a2a'), head => mustache(head, '#b8b8c0')), scale: ADULT });
  const KD = [
    () => F({ name: 'k1', skin: '#f6e0d0', top: { type: 'tee', color: '#ffd040', print: 'star' }, bottom: { type: 'skirt', color: '#2a62d8' }, hat: hairG('long', '#e8c070'), face: { eyeColor: '#2a6ad8' } }),
    () => M({ name: 'k2', skin: '#6a4028', top: { type: 'jersey', color: '#e8283a', color2: '#ffffff', number: 7 }, bottom: { type: 'shorts', color: '#ffffff' }, hat: hairG('short', '#15110e') }),
    () => F({ name: 'k3', skin: '#8a5a3a', top: { type: 'hoodie', color: '#b84ae8', color2: '#ff8ad0', fade: true }, bottom: { type: 'pants', color: '#3a3a40' }, hat: hairG('pony', '#15110e'), face: { eyeColor: '#3a1a0a' } }),
    () => M({ name: 'k4', skin: '#f0c8a0', top: { type: 'hoodie', color: '#3ab04a', color2: '#d8f040', fade: true }, bottom: { type: 'jeans', color: '#2a3a6a' }, hat: hairG('messy', '#c0501a') }),
    () => F({ name: 'k5', skin: '#f3d2bc', top: { type: 'sweater', color: '#3a8ad8' }, bottom: { type: 'skirt', color: '#ff8a3a' }, hat: hairG('bob', '#3a2010'), face: { eyeColor: '#3a7a3a' } }),
    () => M({ name: 'k6', skin: '#d8a070', top: { type: 'polo', color: '#f47a2a' }, bottom: { type: 'pants', color: '#2a2a3a' }, hat: hairG('side', '#e0b860') }),
  ];
  C.kids = KD.map(f => f());
  const AD = [
    () => F({ name: 'a1', skin: '#c88a5a', top: { type: 'stripes', color: '#ff6a9a', color2: '#ffffff' }, bottom: { type: 'jeans', color: '#2a3a6a' }, hat: hairG('mid', '#15110e'), face: { eyeColor: '#2a1a10' }, scale: ADULT }),
    () => M({ name: 'a2', skin: '#eab48c', top: { type: 'plaid', color: '#d83a3a', color2: '#f4e8d8' }, bottom: { type: 'jeans', color: '#2a3a6a' }, hat: hairG('short', '#5a3014'), scale: ADULT }),
    () => F({ name: 'a3', skin: '#f6dcc4', top: { type: 'polo', color: '#3ab04a' }, bottom: { type: 'pants', color: '#f4e8c8' }, hat: hairG('bun', '#a83a1a'), face: { eyeColor: '#2a6ad8' }, scale: ADULT }),
    () => M({ name: 'a4', skin: '#6a4028', top: { type: 'jacket', color: '#2a6ad8', inner: '#ffffff' }, bottom: { type: 'pants', color: '#3a3a48' }, hat: hairG('messy', '#15110e'), scale: ADULT }),
  ];
  C.adults = AD.map(f => f());
  const grown = [C.MAE, C.AVO, C.PAIV, C.PROF1, C.PROF2, C.MAYOR, ...C.adults];
  C.all = [C.N, C.VIZ, ...grown, ...C.kids];
  for (const c of grown) c.baseScale = ADULT; for (const c of [C.N, C.VIZ, ...C.kids]) c.baseScale = KID;
  for (const c of C.all) c.reset(); return C; }
