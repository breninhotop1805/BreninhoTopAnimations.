// EP14 cast — official R15 bodies + classic clothes + catalog hair (hairglb). FIXED scale per category: kids 1.0, adults 1.12. HIM = heroStd() EXACTLY.
//  SUB  = the eternal substitute: charcoal suit, dark-red tie, pale skin, slick black hair, thin glasses, blank badge "???"
//  RAFA = the boy who came back polite; DIR = principal; PROFS = teachers' room; SEC = secretary; kids = the class
import * as THREE from 'three';
import { realChar, heroStd } from './realbody.js';
import { plastic } from './rbx.js';
import { hairG } from './hairglb.js';
import { canvasTex, WORLD_FONT } from './kit.js';
export const KID = 1.0, ADULT = 1.12;
const glasses = (col = '#151515', thin = false) => head => { const fm = plastic(col); const g = new THREE.Group(); g.name = 'oculos'; head.add(g); const rr = thin ? 0.018 : 0.03; for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.135, rr, 8, 24), fm); r.position.set(s * 0.18, 0.72, 0.66); g.add(r);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.5), fm); arm.position.set(s * 0.33, 0.74, 0.42); g.add(arm); } const br = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.025), fm); br.position.set(0, 0.74, 0.67); g.add(br); };
const both = (...fs) => (head, c) => fs.forEach(f => f(head, c));
const F = o => realChar({ body: 'fem', ...o, face: { anime: true, lashes: true, ...(o.face || {}) } });
const M = o => realChar({ body: 'masc', ...o });
// name badge pinned on the chest (child of the torso, in front of the left pec)
function badge(c, text) { c.root.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(c.torsoMesh); const sz = bb.getSize(new THREE.Vector3()); const g = new THREE.Group(); g.name = 'cracha';
  const tex = canvasTex(256, 128, (q, w, h) => { q.fillStyle = '#f4f2ea'; q.fillRect(0, 0, w, h); q.fillStyle = '#7a1a22'; q.fillRect(0, 0, w, 30); q.fillStyle = '#ffffff'; q.font = `900 22px ${WORLD_FONT}`; q.textAlign = 'center'; q.fillText('PROFESSOR', w / 2, 22); q.fillStyle = '#1a1a1a'; q.font = `900 64px ${WORLD_FONT}`; q.fillText(text, w / 2, 100); });
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.21, 0.025), [0, 0, 0, 0, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }), 0].map(x => x || new THREE.MeshStandardMaterial({ color: '#d8d4c8' }))); g.add(m);
  const lp = c.torso.worldToLocal(new THREE.Vector3(c.root.position.x + sz.x * 0.2, bb.min.y + sz.y * 0.72, bb.max.z + 0.015)); g.position.copy(lp); c.torso.add(g); return g; }
export function buildCast() { const C = {};
  C.N = heroStd(); C.N.name = 'narrador';
  C.SUB = M({ name: 'substituto', skin: '#eadfd4', top: { type: 'suit', color: '#2c2e36', tie: '#7a1a22', inner: '#f2f2f2' }, bottom: { type: 'pants', color: '#22232a' }, shoesO: { color: '#151515', sole: '#151515' }, hat: both(hairG('side', '#141210'), glasses('#1a1a1a', true)), scale: ADULT });
  C.RAFA = M({ name: 'rafa', skin: '#c88a5a', top: { type: 'polo', color: '#f4f6fa' }, bottom: { type: 'pants', color: '#2a3a6a' }, shoesO: { color: '#151515' }, hat: hairG('side', '#2a1a10') });
  C.DIR = F({ name: 'diretora', skin: '#f0c8a0', top: { type: 'suit', color: '#8a3ad8', inner: '#ffffff' }, bottom: { type: 'skirt', color: '#5a2a98' }, shoesO: { color: '#2a1a1a' }, hat: both(hairG('bun', '#b8b8c0'), glasses('#3a1a4a')), face: { eyeColor: '#3a6a3a' }, scale: ADULT });
  C.SEC = F({ name: 'secretaria', skin: '#8a5a3a', top: { type: 'sweater', color: '#ff8a3a' }, bottom: { type: 'pants', color: '#3a3a48' }, hat: hairG('bob', '#15110e'), face: { eyeColor: '#2a1a10' }, scale: ADULT });
  C.P1 = M({ name: 'prof1', skin: '#eab48c', top: { type: 'plaid', color: '#2a8a5a', color2: '#f4e8d8' }, bottom: { type: 'pants', color: '#5a4a3a' }, hat: both(hairG('short', '#5a3014'), glasses('#3a2a1a')), scale: ADULT });
  C.P2 = F({ name: 'prof2', skin: '#6a4028', top: { type: 'stripes', color: '#2a62d8', color2: '#ffffff' }, bottom: { type: 'skirt', color: '#e8743a' }, hat: hairG('pony', '#15110e'), face: { eyeColor: '#2a1a10' }, scale: ADULT });
  C.P3 = M({ name: 'prof3', skin: '#f0c8a0', top: { type: 'sweater', color: '#e8283a' }, bottom: { type: 'pants', color: '#2a2a3a' }, hat: hairG('messy', '#c0501a'), scale: ADULT });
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
  const grown = [C.SUB, C.DIR, C.SEC, C.P1, C.P2, C.P3];
  C.all = [C.N, C.RAFA, ...grown, ...C.kids];
  for (const c of grown) c.baseScale = ADULT; for (const c of [C.N, C.RAFA, ...C.kids]) c.baseScale = KID;
  for (const c of C.all) c.reset(); badge(C.SUB, '???'); return C; }
