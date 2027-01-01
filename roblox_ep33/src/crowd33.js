// near crowd: the real cast baked in poses and instanced
import * as THREE from 'three'; import { reach } from './act.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const T = (c, s, p, o = { out: 1.3 }) => { c.root.updateMatrixWorld(true); reach(c, c['arm' + s], c.torso.localToWorld(p), 1, o); };
export const SP = {
  idle: c => { T(c, 'R', V(-1.0, 0.6, 0.35)); T(c, 'L', V(1.0, 0.6, 0.35)); c.setFace({ eyes: 'normal', mouth: 'smile' }); },
  cheerA: c => { T(c, 'R', V(-1.45, 3.4, 0.5)); T(c, 'L', V(1.45, 3.4, 0.5)); c.torso.rotation.x = -0.06; c.setFace({ eyes: 'happy', mouth: 'laugh' }); },
  cheerB: c => { T(c, 'R', V(-1.3, 3.5, 0.5)); T(c, 'L', V(1.1, 1.2, 0.8)); c.torso.rotation.z = 0.08; c.setFace({ eyes: 'happy', mouth: 'grin' }); },
  booA: c => { T(c, 'R', V(-1.5, 2.6, 1.0)); T(c, 'L', V(1.0, 1.2, 0.9)); c.torso.rotation.x = 0.1; c.setFace({ eyes: 'angry', mouth: 'scream', brow: 1 }); },
  booB: c => { T(c, 'R', V(-0.95, 2.1, 1.3)); T(c, 'L', V(1.35, 2.9, 0.9)); c.torso.rotation.x = 0.14; c.setFace({ eyes: 'angry', mouth: 'o', brow: 1 }); },
  shockA: c => { T(c, 'R', V(-0.95, 1.1, 0.8)); T(c, 'L', V(0.95, 1.1, 0.8)); c.setFace({ eyes: 'shock', mouth: 'o', browUp: 1 }); },
  shockB: c => { T(c, 'R', V(-1.2, 2.5, 0.7)); T(c, 'L', V(1.0, 0.7, 0.4)); c.setFace({ eyes: 'circle', mouth: 'smallo', brow: -0.6 }); },
  lookD: c => { T(c, 'R', V(-1.0, 0.7, 0.4)); T(c, 'L', V(1.0, 0.7, 0.4)); c.setFace({ eyes: 'normal', mouth: 'flat', brow: 0.7 }); } };
export function crowdSetup(C, S, crowd) { const g = crowd(C, SP, 40, 'town'); g.userData.dyn = true; return { g, reset() { g.clear_(); g.removeFromParent(); }, place(s, list) { s.add(g); g.set(list); } }; }
