// EP12 cast — official R15 bodies + classic clothes; HAIR = real catalog meshes he sent (hairglb.js: long/mid/bob/pony/bun/bunLow/messy/short/side),
// recoloured and restyled (NO bacon look). FIXED scale per category: kids 1.0, adults 1.12. HIM = heroStd() EXACTLY.
import * as THREE from 'three';
import { realChar, heroStd } from './realbody.js';
import { plastic } from './rbx.js';
import { hairG } from './hairglb.js';
import { mustache } from './props8.js';
import { cap } from './props4.js';
import { chefHat } from './props6.js';
export const KID = 1.0, ADULT = 1.12;
const glasses = (col = '#151515') => head => { const fm = plastic(col); const g = new THREE.Group(); g.name = 'oculos'; head.add(g); for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.03, 8, 24), fm); r.position.set(s * 0.18, 0.72, 0.66); g.add(r);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.5), fm); arm.position.set(s * 0.33, 0.74, 0.42); g.add(arm); } const br = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.03, 0.03), fm); br.position.set(0, 0.74, 0.67); g.add(br); };
const both = (...fs) => (head, c) => fs.forEach(f => f(head, c));
const F = o => realChar({ body: 'fem', ...o, face: { anime: true, lashes: true, ...(o.face || {}) } });
const M = o => realChar({ body: 'masc', ...o });
// three chunky fingers drawn on his hands ("the fisherman he drew with three fingers"): capsules under the palm, in the wrist frame
function threeFingers(c, col) { for (const A of [c.armR, c.armL]) { const hm = A.handMesh; hm.geometry.computeBoundingBox(); const bb = hm.geometry.boundingBox.clone().applyMatrix4(hm.matrix); const ctr = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3());
    const fm = new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 }); for (let k = 0; k < 3; k++) { const f = new THREE.Mesh(new THREE.CapsuleGeometry(sz.x * 0.17, sz.y * 0.42, 6, 10), fm); f.position.set(ctr.x + (k - 1) * sz.x * 0.36, bb.min.y - sz.y * 0.16, ctr.z + sz.z * 0.08); f.rotation.x = 0.15; f.castShadow = true; A.wrist.add(f); } } }
export function buildCast() { const C = {};
  C.N = heroStd(); C.N.name = 'narrador'; C.N2 = heroStd(); C.N2.name = 'narrador2';
  // PESCADOR: yellow rain jacket, navy pants, cap, grey moustache — and THREE FINGERS
  C.PESC = M({ name: 'pescador', skin: '#d8a070', top: { type: 'jacket', color: '#f4c03a', inner: '#2a62d8' }, bottom: { type: 'pants', color: '#2a3a5a' }, shoesO: { color: '#3a2a1a' }, hat: both(hairG('short', '#9a9aa0'), head => mustache(head, '#b8b8c0'), head => { const cp = cap('#2a8a5a', '#f4f0e8'); head.add(cp); }), scale: ADULT });
  threeFingers(C.PESC, '#d8a070');
  // PADEIRO: white polo + chef hat, flour apron look (light pants)
  C.PAD = M({ name: 'padeiro', skin: '#8a5a3a', top: { type: 'polo', color: '#ffffff' }, bottom: { type: 'pants', color: '#3a3a48' }, shoesO: { color: '#2a1a10' }, hat: both(hairG('short', '#15110e'), head => chefHat(head)), scale: ADULT });
  // VIZINHO: old man, green cardigan, grey side hair, glasses
  C.VIZ = M({ name: 'vizinho', skin: '#f0c8a0', top: { type: 'sweater', color: '#2a8a5a' }, bottom: { type: 'pants', color: '#5a4a3a' }, shoesO: { color: '#3a2a1a' }, hat: both(hairG('side', '#dcdce0'), glasses('#3a2a1a'), head => mustache(head, '#dcdce0')), scale: ADULT });
  // O RAPAZ (the creator): dark suit + blue tie; after taking off the jacket: white shirt (same tie colour); and HIM at ten (flashback)
  const rapaz = { skin: '#f0c8a0', bottom: { type: 'pants', color: '#232733' }, shoesO: { color: '#1a1a1a' }, hat: hairG('messy', '#4a2a14'), scale: ADULT };
  C.RAP = M({ name: 'rapaz', top: { type: 'suit', color: '#2a2f3a', tie: '#3a8ad8', inner: '#ffffff' }, ...rapaz });
  C.RAP2 = M({ name: 'rapaz2', top: { type: 'polo', color: '#f4f6fa' }, ...rapaz });
  C.RAPK = M({ name: 'rapazk', skin: '#f0c8a0', top: { type: 'tee', color: '#ff8a1a', print: 'star' }, bottom: { type: 'shorts', color: '#2a62d8' }, shoesO: { color: '#ffffff', sole: '#e8283a' }, hat: hairG('messy', '#4a2a14') });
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
  const grown = [C.PESC, C.PAD, C.VIZ, C.RAP, C.RAP2, ...C.adults];
  C.all = [C.N, C.N2, C.RAPK, ...grown, ...C.kids];
  for (const c of grown) c.baseScale = ADULT; for (const c of [C.N, C.N2, C.RAPK, ...C.kids]) c.baseScale = KID;
  for (const c of C.all) c.reset(); return C; }
