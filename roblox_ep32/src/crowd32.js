// background wax statues on the hall pedestals (instanced, baked poses)
import * as THREE from 'three'; import { reach } from './act.js'; import { PED } from './sets32.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const T = (c, s, p, o = { out: 1.2 }) => { c.root.updateMatrixWorld(true); reach(c, c['arm' + s], c.torso.localToWorld(p), 1, o); };
export const SP = { // statue poses
  a: c => { T(c, 'R', V(-1.5, 3.1, 0.6)); T(c, 'L', V(0.9, 0.7, 0.4)); c.torso.rotation.y = 0.12; c.head.rotation.y = -0.2; },
  b: c => { T(c, 'L', V(1.2, 1.6, 1.3)); T(c, 'R', V(-0.95, 0.6, 0.3)); c.head.rotation.x = -0.12; },
  c: c => { T(c, 'R', V(-0.2, 1.3, 0.95)); T(c, 'L', V(1.6, 2.4, 0.5)); c.head.rotation.z = 0.12; },
  d: c => { T(c, 'R', V(-0.9, 0.65, 0.35)); T(c, 'L', V(0.9, 0.65, 0.35)); c.head.rotation.y = 0.2; } };
export function crowdSetup(C, S, crowd) { const g = crowd(C, SP, 16, 'est'); g.userData.dyn = true; const K = ['a', 'b', 'c', 'd']; const L = S.sal.userData.ES.map(([x, z, ry], i) => ({ x, y: PED, z, ry, v: (i * 5 + 2) % 6, p: K[(i * 3) % 4] }));
  return { g, L, K, reset() { g.removeFromParent(); }, place(s, list = L) { s.add(g); g.set(list); } }; }
