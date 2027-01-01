// EP18 "O galo" — cast. Official R15 bodies + classic clothes + catalog hair (hairglb). FIXED scale per category: kids 1.0, adults 1.12.
// HIM = heroStd() EXACTLY (never changes).
import * as THREE from 'three';
import { realChar, heroStd } from './realbody.js';
import { plastic } from './rbx.js';
import { hairG } from './hairglb.js';
import { cap } from './props4.js';
import { fireHelmet } from './props8.js';
export const KID = 1.0, ADULT = 1.12;
const glasses = (col = '#151515', thin = false) => head => { const fm = plastic(col); const g = new THREE.Group(); g.name = 'oculos'; head.add(g); const rr = thin ? 0.018 : 0.03; for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.135, rr, 8, 24), fm); r.position.set(s * 0.18, 0.72, 0.66); g.add(r);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.5), fm); arm.position.set(s * 0.33, 0.74, 0.42); g.add(arm); } const br = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.025), fm); br.position.set(0, 0.74, 0.67); g.add(br); };
const both = (...fs) => (head, c) => fs.forEach(f => f(head, c));
const F = o => realChar({ body: 'fem', ...o, face: { anime: true, lashes: true, ...(o.face || {}) } });
const M = o => realChar({ body: 'masc', ...o });
const mustache = col => head => { const g = new THREE.Group(); g.name = 'bigode'; head.add(g); const m = plastic(col); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.2, 4, 8), m); w.rotation.z = Math.PI / 2 + s * 0.28; w.position.set(s * 0.115, 0.455, 0.655); g.add(w); } const mid = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.05), m); mid.position.set(0, 0.485, 0.655); g.add(mid); };
const capBack = (col, visor) => head => { const c = cap(col, visor); c.name = 'bone-virado'; c.rotation.set(0, Math.PI, 0); head.add(c); };
const helmet = () => head => { const h = fireHelmet(head); h.name = 'capacete'; };
// the witch's pointed hat: wide brim + bent cone + purple band with a gold buckle (sits on the head, brim above the eyes)
const witchHat = () => head => { const g = new THREE.Group(); g.name = 'chapeu-bruxa'; head.add(g); const m = plastic('#2a1a3a'); m.roughness = 0.75;
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.4, 0.08, 36), m); brim.position.y = 1.08; brim.castShadow = true; g.add(brim);
  let y = 1.1, r = 0.72, ax = 0; for (let i = 0; i < 6; i++) { const h = 0.34, r2 = r * 0.72; const seg_ = new THREE.Mesh(new THREE.CylinderGeometry(Math.max(0.03, r2), r, h, 24), m); const a = ax; seg_.position.set(0, y + h / 2, -Math.sin(a) * 0.2 * i); seg_.rotation.x = -a; seg_.castShadow = true; g.add(seg_); y += h * 0.95; r = r2; ax += 0.09; }
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.735, 0.74, 0.14, 28, 1, true), plastic('#8a3ad8')); band.material.side = THREE.DoubleSide; band.position.y = 1.2; g.add(band);
  const bk = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.04), new THREE.MeshStandardMaterial({ color: '#f4c03a', metalness: 0.7, roughness: 0.3 })); bk.position.set(0, 1.2, 0.74); g.add(bk); };
export function buildCast18() { const C = {};
  C.N = heroStd(); C.N.name = 'narrador';
  C.AMI = M({ name: 'amigo', skin: '#6a4028', top: { type: 'hoodie', color: '#2a62d8', color2: '#2ad0c0' }, bottom: { type: 'jeans', color: '#2a3a6a' }, shoesO: { color: '#f2f2f2' }, hat: hairG('messy', '#15110e') });
  C.MEN = F({ name: 'menina', skin: '#f6e0d0', top: { type: 'tee', color: '#ff5a8a', print: 'star' }, bottom: { type: 'skirt', color: '#8a3ad8' }, shoesO: { color: '#ffffff' }, hat: hairG('pony', '#e8c070'), face: { eyeColor: '#2a8a5a' } });
  C.VAL = M({ name: 'valentao', skin: '#e0a880', top: { type: 'jersey', color: '#2a2a34', color2: '#e8283a', number: 13 }, bottom: { type: 'shorts', color: '#3a3a48' }, shoesO: { color: '#e8283a' }, hat: both(hairG('short', '#5a2a12'), capBack('#e8283a', '#1a1a1a')) });
  C.BOM = M({ name: 'bombeiro', skin: '#c88a5a', top: { type: 'jacket', color: '#d8a028', inner: '#2a2a34' }, bottom: { type: 'pants', color: '#d8a028' }, shoesO: { color: '#1a1a1a', sole: '#1a1a1a' }, hat: both(mustache('#2a1a10'), helmet()), scale: ADULT });
  C.DIR = F({ name: 'diretora', skin: '#f0c8a0', top: { type: 'suit', color: '#6a2a8a', tie: '#f4c03a', inner: '#f6f6f6' }, bottom: { type: 'skirt', color: '#3a1a4a' }, shoesO: { color: '#1a1a1a' }, hat: both(hairG('bun', '#b8b8c4'), glasses('#3a2a1a')), face: { eyeColor: '#3a6ab8' }, scale: ADULT });
  C.PREF = M({ name: 'prefeito', skin: '#e0a880', top: { type: 'suit', color: '#2a4a8a', tie: '#e8b830', inner: '#f2f2f2' }, bottom: { type: 'pants', color: '#1f2c52' }, shoesO: { color: '#151515', sole: '#151515' }, hat: both(hairG('side', '#cfcfd8'), glasses('#3a2a1a'), mustache('#cfcfd8')), scale: ADULT });
  C.BRU = F({ name: 'bruxa', skin: '#8ad07a', top: { type: 'plain', color: '#3a1a5a' }, bottom: { type: 'skirt', color: '#2a1240' }, shoesO: { color: '#151515' }, hat: both(hairG('long', '#15110e'), witchHat()), face: { eyeColor: '#c83ad8' }, scale: ADULT });
  // classmates (school / plaza / recess)
  C.K1 = F({ name: 'k1', skin: '#6a4028', top: { type: 'stripes', color: '#f4c03a', color2: '#ffffff' }, bottom: { type: 'shorts', color: '#2a62d8' }, shoesO: { color: '#ff5ab0' }, hat: hairG('bun', '#15110e'), face: { eyeColor: '#3a1a0a' } });
  C.K2 = M({ name: 'k2', skin: '#f6e0d0', top: { type: 'plaid', color: '#2a8a5a', color2: '#f4e8d8' }, bottom: { type: 'jeans', color: '#2a3a6a' }, hat: hairG('short', '#c0501a') });
  C.K3 = F({ name: 'k3', skin: '#d8a070', top: { type: 'sweater', color: '#2ad0c0' }, bottom: { type: 'pants', color: '#e8743a' }, shoesO: { color: '#ffffff' }, hat: hairG('bob', '#5a2a12'), face: { eyeColor: '#6a3a1a' } });
  C.K4 = M({ name: 'k4', skin: '#8a5a3a', top: { type: 'polo', color: '#ff8a2a' }, bottom: { type: 'shorts', color: '#f4e0b8' }, hat: hairG('short', '#15110e') });
  C.kids = [C.K1, C.K2, C.K3, C.K4];
  C.all = [C.N, C.AMI, C.MEN, C.VAL, C.BOM, C.DIR, C.PREF, C.BRU, ...C.kids];
  for (const c of [C.BOM, C.DIR, C.PREF, C.BRU]) c.baseScale = ADULT; for (const c of [C.N, C.AMI, C.MEN, C.VAL, ...C.kids]) c.baseScale = KID;
  for (const c of C.all) c.reset(); return C; }
