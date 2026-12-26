// near crowd: the real cast baked in poses and instanced. SP = static poses (each checked: nothing inside the own body)
import * as THREE from 'three'; import { reach } from './act.js'; import { sit3, run3, walk3 } from './move35.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const T = (c, s, p, o = { out: 1.3 }) => { c.root.updateMatrixWorld(true); reach(c, c['arm' + s], c.torso.localToWorld(p), 1, o); };
export const SP = {
  idle: c => { T(c, 'R', V(-1.0, 0.6, 0.35)); T(c, 'L', V(1.0, 0.6, 0.35)); c.setFace({ eyes: 'normal', mouth: 'smile' }); },
  thirst: c => { T(c, 'R', V(-0.55, 2.55, 0.95)); T(c, 'L', V(1.0, 0.5, 0.45)); c.torso.rotation.x = 0.2; c.head.rotation.x = -0.1; c.setFace({ eyes: 'tired', mouth: 'open', brow: -1, sweat: 1 }); },
  droop: c => { T(c, 'R', V(-0.95, 0.35, 0.5)); T(c, 'L', V(0.95, 0.35, 0.5)); c.torso.rotation.x = 0.3; c.head.rotation.x = 0.22; c.setFace({ eyes: 'sad', mouth: 'frown', brow: -1 }); },
  cheerA: c => { T(c, 'R', V(-1.45, 3.4, 0.5)); T(c, 'L', V(1.45, 3.4, 0.5)); c.torso.rotation.x = -0.06; c.setFace({ eyes: 'happy', mouth: 'laugh' }); },
  cheerB: c => { T(c, 'R', V(-1.3, 3.5, 0.5)); T(c, 'L', V(1.1, 1.2, 0.8)); c.torso.rotation.z = 0.08; c.setFace({ eyes: 'happy', mouth: 'bigsmile' }); },
  jump: c => { T(c, 'R', V(-1.4, 3.4, 0.5)); T(c, 'L', V(1.4, 3.4, 0.5)); c.legR.piv.rotation.x = -0.8; c.legR.knee.rotation.x = 1.5; c.legL.piv.rotation.x = -0.2; c.legL.knee.rotation.x = 1.3; c.setFace({ eyes: 'happy', mouth: 'laugh' }); },
  danceA: c => { T(c, 'R', V(-1.5, 3.1, 0.6)); T(c, 'L', V(1.25, 0.9, 0.8)); c.torso.rotation.z = 0.14; c.legR.piv.rotation.x = -0.7; c.legR.knee.rotation.x = 1.0; c.setFace({ eyes: 'happy', mouth: 'laugh' }); },
  danceB: c => { T(c, 'L', V(1.5, 3.1, 0.6)); T(c, 'R', V(-1.25, 0.9, 0.8)); c.torso.rotation.z = -0.14; c.legL.piv.rotation.x = -0.7; c.legL.knee.rotation.x = 1.0; c.setFace({ eyes: 'happy', mouth: 'bigsmile' }); },
  shockA: c => { T(c, 'R', V(-0.95, 1.1, 0.8)); T(c, 'L', V(0.95, 1.1, 0.8)); c.setFace({ eyes: 'shock', mouth: 'o', browUp: 1 }); },
  shockB: c => { T(c, 'R', V(-1.2, 2.5, 0.7)); T(c, 'L', V(1.0, 0.7, 0.4)); c.setFace({ eyes: 'circle', mouth: 'smallo', brow: -0.6 }); },
  look: c => { T(c, 'R', V(-1.0, 0.7, 0.4)); T(c, 'L', V(1.0, 0.7, 0.4)); c.head.rotation.x = -0.5; c.setFace({ eyes: 'wide', mouth: 'o', browUp: 1 }); },
  sitA: c => { sit3(c, 1.15, 1); c.setFace({ eyes: 'normal', mouth: 'smile' }); } };
for (let i = 0; i < 4; i++) { SP['run' + i] = c => { run3(c, i / 4, 1); c.setFace({ eyes: 'happy', mouth: 'laugh' }); }; SP['fug' + i] = c => { run3(c, i / 4, 1, { arms: 'up' }); c.setFace({ eyes: 'circle', mouth: 'scream', brow: -1 }); }; SP['wk' + i] = c => { walk3(c, i / 4, 1); c.setFace({ eyes: 'tired', mouth: 'frown', brow: -1 }); }; }
export function crowdSetup(C, S, crowd) { const g = crowd(C, SP, 40, 'town'); g.userData.dyn = true; return { g, reset() { g.clear_(); g.removeFromParent(); }, place(s, list) { s.add(g); g.set(list); } }; }
