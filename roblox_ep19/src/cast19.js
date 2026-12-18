// EP19 "Mãos grudadas" — cast. Official R15 bodies + classic clothes + catalog hair (hairglb). FIXED scale per category: kids 1.0, adults 1.12.
// HIM = heroStd() EXACTLY (never changes). BIA = the girl whose hand sticks to his (always: HIS LEFT hand <-> HER RIGHT hand).
import * as THREE from 'three';
import { realChar, heroStd } from './realbody.js';
import { plastic } from './rbx.js';
import { hairG } from './hairglb.js';
import { cap } from './props4.js';
import { fireHelmet } from './props8.js';
import { apron } from './props6.js';
export const KID = 1.0, ADULT = 1.12;
const glasses = (col = '#151515', thin = false) => head => { const fm = plastic(col); const g = new THREE.Group(); g.name = 'oculos'; head.add(g); const rr = thin ? 0.018 : 0.03; for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.135, rr, 8, 24), fm); r.position.set(s * 0.18, 0.72, 0.66); g.add(r);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.5), fm); arm.position.set(s * 0.33, 0.74, 0.42); g.add(arm); } const br = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.025), fm); br.position.set(0, 0.74, 0.67); g.add(br); };
const both = (...fs) => (head, c) => fs.forEach(f => f(head, c));
const F = o => realChar({ body: 'fem', ...o, face: { anime: true, lashes: true, ...(o.face || {}) } });
const M = o => realChar({ body: 'masc', ...o });
const mustache = col => head => { const g = new THREE.Group(); g.name = 'bigode'; head.add(g); const m = plastic(col); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.2, 4, 8), m); w.rotation.z = Math.PI / 2 + s * 0.28; w.position.set(s * 0.115, 0.455, 0.655); g.add(w); } const mid = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.05), m); mid.position.set(0, 0.485, 0.655); g.add(mid); };
const capOn = (col, visor) => head => { const c = cap(col, visor); c.name = 'bone'; head.add(c); };
const helmet = () => head => { const h = fireHelmet(head); h.name = 'capacete'; };
// whistle on a cord (PE teacher): cord ring around the neck + small whistle on the chest
const whistle = () => (head, c) => { const g = new THREE.Group(); g.name = 'apito'; c.torso.add(g); const cord = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.025, 6, 32), plastic('#e8283a')); cord.rotation.x = Math.PI / 2 - 0.9; cord.position.set(0, 2.05, 0.2); g.add(cord);
  const w = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.16, 4, 10), new THREE.MeshStandardMaterial({ color: '#d8d8e0', metalness: 0.8, roughness: 0.25 })); w.rotation.z = Math.PI / 2; w.position.set(0, 1.55, 0.62); g.add(w); c.whistle = w; const wm = w.clone(); wm.rotation.set(Math.PI / 2, 0, 0); wm.position.set(0, 0.46, 0.78); head.add(wm); wm.visible = false; c.whistleM = wm; };
// lunch-lady hair net (soft dome over the bun)
const hairNet = () => head => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.86, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), new THREE.MeshStandardMaterial({ color: '#f4f4f8', roughness: 0.9, transparent: true, opacity: 0.82 })); m.name = 'touca'; m.scale.set(1.02, 0.7, 1.05); m.position.set(0, 0.92, -0.04); m.castShadow = true; head.add(m); };
// ballet tutu: layered flared rings at the waist (child of the hip, so it follows the body) + hair bun
function tutu(c, col = '#ff8ac8') { const g = new THREE.Group(); g.name = 'tutu'; c.hip.add(g); const m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.7, side: THREE.DoubleSide });
  for (let i = 0; i < 3; i++) { const r0 = 0.66, r1 = 1.6 - i * 0.16; const geo = new THREE.CylinderGeometry(r0, r1, 0.16, 40, 1, true); const pos = geo.attributes.position; for (let k = 0; k < pos.count; k++) { const a = Math.atan2(pos.getZ(k), pos.getX(k)); if (pos.getY(k) < 0) { const w = 1 + 0.06 * Math.sin(a * 14); pos.setX(k, pos.getX(k) * w); pos.setZ(k, pos.getZ(k) * w); } } geo.computeVertexNormals();
    const r = new THREE.Mesh(geo, m); r.position.y = -0.02 - i * 0.07; r.castShadow = true; r.scale.z = 0.86; g.add(r); } c.tutu = g; return g; }
// classroom kid: girl or boy, outfit varied
export function buildCast19() { const C = {};
  C.N = heroStd(); C.N.name = 'narrador';
  C.BIA = F({ name: 'bia', skin: '#f6dcc8', top: { type: 'hoodie', color: '#ff5a9a', color2: '#b84ae8', fade: true }, bottom: { type: 'skirt', color: '#2a2a5a' }, shoesO: { color: '#ffffff' }, hat: hairG('pony', '#6a2a14'), face: { eyeColor: '#2a9a5a' } });
  // the PE teacher stuck to the lunch lady for 11 years
  C.PEF = M({ name: 'profEF', skin: '#c88a5a', top: { type: 'jacket', color: '#e8283a', inner: '#ffffff' }, bottom: { type: 'track', color: '#e8283a' }, shoesO: { color: '#ffffff' }, hat: both(hairG('short', '#15110e'), whistle(), mustache('#15110e')), scale: ADULT });
  C.MER = F({ name: 'merendeira', skin: '#e0a880', top: { type: 'plain', color: '#3ab0a0', sleeves: 'short' }, bottom: { type: 'pants', color: '#2a6a6a' }, shoesO: { color: '#ffffff' }, hat: both(hairG('bun', '#3a1a0a'), hairNet()), face: { eyeColor: '#6a3a1a' }, scale: ADULT });
  C.DIR = F({ name: 'diretora', skin: '#f0c8a0', top: { type: 'suit', color: '#6a2a8a', tie: '#f4c03a', inner: '#f6f6f6' }, bottom: { type: 'skirt', color: '#3a1a4a' }, shoesO: { color: '#1a1a1a' }, hat: both(hairG('bun', '#b8b8c4'), glasses('#3a2a1a')), face: { eyeColor: '#3a6ab8' }, scale: ADULT });
  C.PROF = M({ name: 'professor', skin: '#f0c8a0', top: { type: 'sweater', color: '#2a8a5a' }, bottom: { type: 'pants', color: '#5a4a3a' }, shoesO: { color: '#3a2a1a' }, hat: both(hairG('side', '#8a5a2a'), glasses('#1a1a1a')), scale: ADULT });
  C.BOM = M({ name: 'bombeiro', skin: '#c88a5a', top: { type: 'jacket', color: '#d8a028', inner: '#2a2a34' }, bottom: { type: 'pants', color: '#d8a028' }, shoesO: { color: '#1a1a1a', sole: '#1a1a1a' }, hat: both(mustache('#2a1a10'), helmet()), scale: ADULT });
  C.BOM2 = M({ name: 'bombeiro2', skin: '#f0c8a0', top: { type: 'jacket', color: '#d8a028', inner: '#2a2a34' }, bottom: { type: 'pants', color: '#d8a028' }, shoesO: { color: '#1a1a1a', sole: '#1a1a1a' }, hat: both(helmet()), scale: ADULT });
  // the 9th-grade couple who broke up
  C.NA = M({ name: 'nono1', skin: '#8a5a3a', top: { type: 'jersey', color: '#2a62d8', color2: '#ffffff', number: 9 }, bottom: { type: 'shorts', color: '#1a2a5a' }, shoesO: { color: '#f4c03a' }, hat: hairG('messy', '#15110e') });
  C.NB = F({ name: 'nono2', skin: '#f6e0d0', top: { type: 'stripes', color: '#f4c03a', color2: '#ffffff' }, bottom: { type: 'skirt', color: '#e8743a' }, shoesO: { color: '#ffffff' }, hat: hairG('long', '#e8c070'), face: { eyeColor: '#2a6ad8' } });
  // ballerinas (pink tutus)
  C.BL = [['#ffd0e0', '#15110e', '#6a4028', '#ff8ac8'], ['#e8f0ff', '#e8c070', '#f6e0d0', '#8ad0ff'], ['#f4e0ff', '#5a2a12', '#d8a070', '#c89aff']].map(([tc, hc, sk, tu], i) => { const c = F({ name: 'bailarina' + (i + 1), skin: sk, top: { type: 'plain', color: tc, sleeves: 'none' }, bottom: { type: 'pants', color: '#ffe8f0' }, shoesO: { color: '#ffb0d0', sole: '#ffb0d0' }, hat: hairG('bun', hc), face: { eyeColor: ['#3a1a0a', '#2a6ad8', '#2a8a5a'][i] } }); tutu(c, tu); return c; });
  // classmates
  C.K1 = F({ name: 'k1', skin: '#6a4028', top: { type: 'stripes', color: '#f4c03a', color2: '#ffffff' }, bottom: { type: 'shorts', color: '#2a62d8' }, shoesO: { color: '#ff5ab0' }, hat: hairG('bun', '#15110e'), face: { eyeColor: '#3a1a0a' } });
  C.K2 = M({ name: 'k2', skin: '#f6e0d0', top: { type: 'plaid', color: '#2a8a5a', color2: '#f4e8d8' }, bottom: { type: 'jeans', color: '#2a3a6a' }, hat: hairG('short', '#c0501a') });
  C.K3 = F({ name: 'k3', skin: '#d8a070', top: { type: 'sweater', color: '#2ad0c0' }, bottom: { type: 'pants', color: '#e8743a' }, shoesO: { color: '#ffffff' }, hat: hairG('bob', '#5a2a12'), face: { eyeColor: '#6a3a1a' } });
  C.K4 = M({ name: 'k4', skin: '#8a5a3a', top: { type: 'polo', color: '#ff8a2a' }, bottom: { type: 'shorts', color: '#f4e0b8' }, hat: hairG('short', '#15110e') });
  C.K5 = M({ name: 'k5', skin: '#e0a880', top: { type: 'hoodie', color: '#3ab04a', color2: '#f4c03a' }, bottom: { type: 'jeans', color: '#2a3a6a' }, shoesO: { color: '#e8283a' }, hat: both(hairG('messy', '#3a1a0a'), capOn('#2a62d8', '#f4c03a')) });
  C.K6 = F({ name: 'k6', skin: '#f6e0d0', top: { type: 'tee', color: '#8ad0ff', print: 'star' }, bottom: { type: 'skirt', color: '#ff5a8a' }, shoesO: { color: '#ffffff' }, hat: hairG('mid', '#15110e'), face: { eyeColor: '#5a2a8a' } });
  C.kids = [C.K1, C.K2, C.K3, C.K4, C.K5, C.K6];
  // Valentine's day: the same kind of kids, all wearing big colorful gloves
  C.GL = [['#e8283a', 'k1'], ['#2a8ad8', 'k2'], ['#f4c03a', 'k3'], ['#b84ae8', 'k4']].map(([g, k], i) => { const base = { k1: ['fem', '#6a4028', { type: 'stripes', color: '#f4c03a', color2: '#ffffff' }, 'bun', '#15110e'], k2: ['masc', '#f6e0d0', { type: 'plaid', color: '#2a8a5a', color2: '#f4e8d8' }, 'short', '#c0501a'], k3: ['fem', '#d8a070', { type: 'sweater', color: '#2ad0c0' }, 'bob', '#5a2a12'], k4: ['masc', '#8a5a3a', { type: 'polo', color: '#ff8a2a' }, 'short', '#15110e'] }[k];
    const o = { name: 'luva' + (i + 1), skin: base[1], top: base[2], bottom: { type: 'jeans', color: '#2a3a6a' }, gloves: g, hat: hairG(base[3], base[4]) }; return base[0] === 'fem' ? F(o) : M(o); });
  C.all = [C.N, C.BIA, C.PEF, C.MER, C.DIR, C.PROF, C.BOM, C.BOM2, C.NA, C.NB, ...C.BL, ...C.kids, ...C.GL];
  for (const c of [C.PEF, C.MER, C.DIR, C.PROF, C.BOM, C.BOM2]) c.baseScale = ADULT; for (const c of C.all) if (!c.baseScale || c.baseScale === 1) c.baseScale = KID;
  for (const c of C.all) c.reset(); apron(C.MER, { col: '#ffffff', dot: 'rgba(232,40,58,0.55)' }); return C; }
