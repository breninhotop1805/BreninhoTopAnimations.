// EP15 cast (reused helpers from EP14) — official R15 bodies + classic clothes + catalog hair (hairglb). FIXED scale per category: kids 1.0, adults 1.12. HIM = heroStd() EXACTLY.
//  SUB  = the eternal substitute: charcoal suit, dark-red tie, pale skin, slick black hair, thin glasses, blank badge "???"
//  RAFA = the boy who came back polite; DIR = principal; PROFS = teachers' room; SEC = secretary; kids = the class
import * as THREE from 'three';
import { realChar, heroStd } from './realbody.js';
import { plastic } from './rbx.js';
import { hairG } from './hairglb.js';
import { canvasTex, WORLD_FONT } from './kit.js';
import { chefHat } from './props6.js';
export const KID = 1.0, ADULT = 1.12;
const glasses = (col = '#151515', thin = false) => head => { const fm = plastic(col); const g = new THREE.Group(); g.name = 'oculos'; head.add(g); const rr = thin ? 0.018 : 0.03; for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.135, rr, 8, 24), fm); r.position.set(s * 0.18, 0.72, 0.66); g.add(r);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.5), fm); arm.position.set(s * 0.33, 0.74, 0.42); g.add(arm); } const br = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.025), fm); br.position.set(0, 0.74, 0.67); g.add(br); };
const both = (...fs) => (head, c) => fs.forEach(f => f(head, c));
const F = o => realChar({ body: 'fem', ...o, face: { anime: true, lashes: true, ...(o.face || {}) } });
const M = o => realChar({ body: 'masc', ...o });
const mustache = col => head => { const g = new THREE.Group(); g.name = 'bigode'; head.add(g); const m = plastic(col); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.2, 4, 8), m); w.rotation.z = Math.PI / 2 + s * 0.28; w.position.set(s * 0.115, 0.455, 0.655); g.add(w); } const mid = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.05), m); mid.position.set(0, 0.485, 0.655); g.add(mid); };
export function buildCast() { const C = {};
  C.N = heroStd(); C.N.name = 'narrador';
  // the mayor (old, grey hair + glasses + moustache, blue suit with a gold tie) and himself as a boy (same tan skin, dark side-parted hair)
  C.MAYOR = M({ name: 'prefeito', skin: '#e0a880', top: { type: 'suit', color: '#2a4a8a', tie: '#e8b830', inner: '#f2f2f2' }, bottom: { type: 'pants', color: '#1f2c52' }, shoesO: { color: '#151515', sole: '#151515' }, hat: both(hairG('side', '#cfcfd8'), glasses('#3a2a1a'), mustache('#cfcfd8')), scale: ADULT });
  C.KM = M({ name: 'prefeito-menino', skin: '#e0a880', top: { type: 'tee', color: '#e8b830' }, bottom: { type: 'shorts', color: '#2a62d8' }, shoesO: { color: '#f2f2f2' }, hat: hairG('side', '#3a2412') });
  C.BAKER = M({ name: 'padeiro', skin: '#c88a5a', top: { type: 'tee', color: '#ffffff' }, bottom: { type: 'pants', color: '#3a3a48' }, hat: both(chefHat, mustache('#2a1a10')), scale: ADULT });
  C.A1 = F({ name: 'moradora', skin: '#f0c8a0', top: { type: 'sweater', color: '#ff6a9a' }, bottom: { type: 'pants', color: '#3a4a8a' }, hat: hairG('bun', '#8a3a1a'), scale: ADULT });
  C.A2 = M({ name: 'morador', skin: '#8a5a3a', top: { type: 'plaid', color: '#2a8a5a', color2: '#f4e8d8' }, bottom: { type: 'jeans', color: '#2a3a6a' }, hat: hairG('short', '#15110e'), scale: ADULT });
  // Seu Wilson: old man, dark skin, short white hair, white bushy moustache-free face (the toothless mouth must read), thick round glasses, brown cardigan
  C.WIL = M({ name: 'wilson', skin: '#7a4a30', top: { type: 'sweater', color: '#9a5a2a' }, bottom: { type: 'pants', color: '#8a7a62' }, shoesO: { color: '#3a2412', sole: '#1a1a1a' }, hat: both(hairG('short', '#ececf0'), glasses('#2a1a10')), scale: ADULT });
  const KD = [
    () => F({ name: 'k1', skin: '#f6e0d0', top: { type: 'tee', color: '#ffd040', print: 'star' }, bottom: { type: 'skirt', color: '#2a62d8' }, hat: hairG('long', '#e8c070'), face: { eyeColor: '#2a6ad8' } }),
    () => M({ name: 'k2', skin: '#6a4028', top: { type: 'jersey', color: '#e8283a', color2: '#ffffff', number: 10 }, bottom: { type: 'shorts', color: '#ffffff' }, hat: hairG('short', '#15110e') }),
    () => F({ name: 'k3', skin: '#8a5a3a', top: { type: 'hoodie', color: '#b84ae8', color2: '#ff8ad0', fade: true }, bottom: { type: 'pants', color: '#3a3a40' }, hat: hairG('pony', '#15110e'), face: { eyeColor: '#3a1a0a' } }),
    () => M({ name: 'k4', skin: '#f0c8a0', top: { type: 'hoodie', color: '#3ab04a', color2: '#d8f040', fade: true }, bottom: { type: 'jeans', color: '#2a3a6a' }, hat: hairG('messy', '#c0501a') }),
    () => F({ name: 'k5', skin: '#f3d2bc', top: { type: 'sweater', color: '#3a8ad8' }, bottom: { type: 'skirt', color: '#ff8a3a' }, hat: hairG('bob', '#3a2010'), face: { eyeColor: '#3a7a3a' } }),
    () => M({ name: 'k6', skin: '#d8a070', top: { type: 'polo', color: '#f47a2a' }, bottom: { type: 'pants', color: '#2a2a3a' }, hat: hairG('mid', '#e0b860') }),
    () => F({ name: 'k7', skin: '#c88a5a', top: { type: 'stripes', color: '#ff6a9a', color2: '#ffffff' }, bottom: { type: 'jeans', color: '#2a3a6a' }, hat: hairG('pony', '#a83a1a'), face: { eyeColor: '#2a1a10' } }),
    () => M({ name: 'k8', skin: '#f6e0d0', top: { type: 'tee', color: '#2ad0c0' }, bottom: { type: 'shorts', color: '#2a3a6a' }, hat: hairG('short', '#e8c070') }),
  ];
  C.kids = KD.map(f => f());
  const grown = [C.MAYOR, C.BAKER, C.A1, C.A2, C.WIL];
  C.all = [C.N, C.KM, ...grown, ...C.kids];
  for (const c of grown) c.baseScale = ADULT; for (const c of [C.N, C.KM, ...C.kids]) c.baseScale = KID;
  for (const c of C.all) c.reset(); return C; }
