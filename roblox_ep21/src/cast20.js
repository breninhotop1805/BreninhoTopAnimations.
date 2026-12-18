// EP20 "A voz da meia-noite" — cast. Official R15 bodies + classic clothes + catalog hair (hairglb). FIXED scale per category: kids 1.0, adults 1.12.
// HIM = heroStd() EXACTLY (never changes). MAE = his real mother. FAKE = the thing that imitates her: SAME clothes/hair, pale skin, never blinks.
import * as THREE from 'three';
import { realChar, heroStd } from './realbody.js';
import { plastic } from './rbx.js';
import { hairG } from './hairglb.js';
import { cap } from './props4.js';
import { apron, chefHat } from './props6.js';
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
export function buildCast20() { const C = {};
  C.N = heroStd(); C.N.name = 'narrador'; C.N.hatG = C.N.head.children.find(o => o.isGroup && Math.abs(o.position.y - 1.04) < 0.01); if (C.N.hatG) C.N.hatG.userData.p0 = C.N.hatG.position.clone();
  const mom = (name, skin) => F({ name, skin, top: { type: 'pajama', color: '#8a5ad8', color2: '#ffe08a' }, bottom: { type: 'pajama', color: '#6a3ab8', color2: '#ffe08a' }, shoesO: { color: '#ff8ab8', sole: '#ffffff' }, hat: hairG('long', '#5a2a12'), face: { eyeColor: '#6a3a1a' }, scale: ADULT });
  C.MAE = mom('mae', '#f0c8a0');
  C.FAKE = mom('falsa', '#e4e2e6'); C.FAKE.fake = true;
  C.PAD = M({ name: 'padeiro', skin: '#c88a5a', top: { type: 'tee', color: '#ffffff' }, bottom: { type: 'pants', color: '#3a3a48' }, shoesO: { color: '#1a1a1a' }, hat: both(chefHat, mustache('#2a1a10')), scale: ADULT });
  C.VIZ = M({ name: 'vizinho', skin: '#e0a880', top: { type: 'sweater', color: '#2a8a5a' }, bottom: { type: 'pants', color: '#5a4a3a' }, shoesO: { color: '#3a2a1a' }, hat: both(hairG('side', '#b8b8c4'), glasses('#1a1a1a'), mustache('#b8b8c4')), scale: ADULT });
  C.VO = F({ name: 'vovo', skin: '#f0c8a0', top: { type: 'pajama', color: '#ff8ab8', color2: '#ffffff' }, bottom: { type: 'pajama', color: '#e85a9a', color2: '#ffffff' }, hat: both(hairG('bun', '#d8d8e0'), glasses('#8a4a2a', true)), face: { eyeColor: '#3a6ab8' }, scale: ADULT });
  C.A1 = F({ name: 'moradora', skin: '#8a5a3a', top: { type: 'sweater', color: '#ff6a3a' }, bottom: { type: 'pants', color: '#2a3a6a' }, hat: hairG('bun', '#15110e'), face: { eyeColor: '#3a1a0a' }, scale: ADULT });
  C.A2 = M({ name: 'morador', skin: '#f6e0d0', top: { type: 'plaid', color: '#2a62d8', color2: '#f4e8d8' }, bottom: { type: 'jeans', color: '#2a3a6a' }, hat: hairG('short', '#c0501a'), scale: ADULT });
  C.all = [C.N, C.MAE, C.FAKE, C.PAD, C.VIZ, C.VO, C.A1, C.A2];
  for (const c of [C.MAE, C.FAKE, C.PAD, C.VIZ, C.VO, C.A1, C.A2]) c.baseScale = ADULT; for (const c of C.all) if (!c.baseScale || c.baseScale === 1) c.baseScale = KID;
  for (const c of C.all) c.reset(); apron(C.PAD, { col: '#ffffff', dot: 'rgba(200,120,40,0.4)' }); return C; }
