// near crowd: the real cast baked in poses and instanced
import * as THREE from 'three'; import { reach, sit15 } from './act.js';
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
  sitA: c => { sit15(c, 1.15, 1); T(c, 'R', V(-0.5, -0.05, 0.95)); T(c, 'L', V(0.5, -0.05, 0.95)); c.setFace({ eyes: 'normal', mouth: 'smile' }); },
  sitB: c => { sit15(c, 1.15, 1); T(c, 'R', V(-0.5, 0.0, 0.95)); T(c, 'L', V(0.95, 1.3, 0.95)); c.head.rotation.y = 0.5; c.setFace({ eyes: 'normal', mouth: 'grin' }); },
  sitZ: c => { sit15(c, 1.15, 1); T(c, 'R', V(-0.35, 0.1, 0.95)); T(c, 'L', V(0.35, 0.1, 0.95)); c.head.rotation.set(0.32, 0.2, 0.15); c.setFace({ eyes: 'closed', mouth: 'flat' }); },
  sitX: c => { sit15(c, 1.15, 1); T(c, 'R', V(-1.3, 2.6, 0.6)); T(c, 'L', V(1.3, 2.6, 0.6)); c.torso.rotation.x = 0.25; c.setFace({ eyes: 'circle', mouth: 'scream', brow: -1 }); },
  pA: c => { T(c, 'R', V(-1.0, 1.7, 1.5)); T(c, 'L', V(0.9, 0.7, 0.6)); c.torso.rotation.x = 0.06; c.setFace({ eyes: 'happy', mouth: 'laugh' }); },
  pB: c => { T(c, 'R', V(-0.9, 0.7, 0.6)); T(c, 'L', V(0.9, 1.7, 1.5)); c.torso.rotation.x = -0.1; c.setFace({ eyes: 'happy', mouth: 'laugh' }); },
  fly: c => { T(c, 'R', V(-1.7, 2.7, 0.4)); T(c, 'L', V(1.7, 2.6, 0.2)); c.legR.piv.rotation.x = -0.9; c.legR.knee.rotation.x = 1.1; c.legL.piv.rotation.x = 0.4; c.legL.knee.rotation.x = 0.7; c.setFace({ eyes: 'circle', mouth: 'scream', brow: -1 }); },
  lookD: c => { T(c, 'R', V(-1.0, 0.7, 0.4)); T(c, 'L', V(1.0, 0.7, 0.4)); c.setFace({ eyes: 'normal', mouth: 'flat', brow: 0.7 }); } };
export function crowdSetup(C, S, crowd) { const g = crowd(C, SP, 40, 'town'); g.userData.dyn = true; return { g, reset() { g.clear_(); g.removeFromParent(); }, place(s, list) { s.add(g); g.set(list); } }; }
