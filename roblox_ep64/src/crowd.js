// EP40 crowd: townsfolk baked in poses + instanced; far rows = simple figures
import * as THREE from 'three'; import { SP } from './crowd35.js'; import { lpCrowd } from './p24.js'; import { sit3 } from './move35.js'; import { reach } from './act.js'; export { SP };
const V = (x, y, z) => new THREE.Vector3(x, y, z); const T = (c, s, p, o = { out: 1.3 }) => { c.root.updateMatrixWorld(true); reach(c, c['arm' + s], c.torso.localToWorld(p), 1, o); };
Object.assign(SP, {
  susto: c => { T(c, 'R', V(-1.2, 1.9, 1.0)); T(c, 'L', V(1.2, 1.9, 1.0)); c.torso.rotation.x = -0.15; c.setFace({ eyes: 'circle', mouth: 'o', browUp: 1 }); },
  corre: c => { T(c, 'R', V(-0.8, 1.4, 1.0)); T(c, 'L', V(0.9, 0.7, -0.6)); c.torso.rotation.x = 0.2; c.legR.piv.rotation.x = 0.5; c.legR.knee.rotation.x = 0.7; c.legL.piv.rotation.x = -0.7; c.legL.knee.rotation.x = 0.5; c.setFace({ eyes: 'normal', mouth: 'smile' }); },
  acena: c => { T(c, 'R', V(-1.5, 2.9, 0.4)); T(c, 'L', V(1.0, 0.6, 0.35)); c.setFace({ eyes: 'happy', mouth: 'bigsmile' }); },
  festa: c => { T(c, 'R', V(-1.3, 3.2, 0.5)); T(c, 'L', V(1.3, 3.2, 0.5)); c.head.rotation.x = -0.2; c.setFace({ eyes: 'happy', mouth: 'laugh' }); },
  medo: c => { T(c, 'R', V(-0.75, 1.35, 1.05)); T(c, 'L', V(0.75, 1.35, 1.05)); c.torso.rotation.x = 0.14; c.setFace({ eyes: 'circle', mouth: 'wavy', brow: -1, sweat: 1 }); },
  serio: c => { T(c, 'R', V(-1.0, 0.45, 0.4)); T(c, 'L', V(1.0, 0.45, 0.4)); c.setFace({ eyes: 'normal', mouth: 'flat' }); },
  admira: c => { T(c, 'R', V(-1.0, 0.7, 0.4)); T(c, 'L', V(1.0, 0.7, 0.4)); c.head.rotation.x = -0.32; c.setFace({ eyes: 'wide', mouth: 'smile', browUp: 1 }); },
  palmas: c => { T(c, 'R', V(-0.42, 1.55, 1.25)); T(c, 'L', V(0.42, 1.55, 1.25)); c.setFace({ eyes: 'happy', mouth: 'bigsmile' }); },
  conf: c => { T(c, 'R', V(-1.25, 2.3, 0.9)); T(c, 'L', V(1.3, 2.7, 0.8)); c.torso.rotation.x = 0.1; c.head.rotation.x = -0.18; c.setFace({ eyes: 'squeeze', mouth: 'scream', brow: -1 }); },
  conf2: c => { T(c, 'R', V(-0.95, 1.0, 1.0)); T(c, 'L', V(1.4, 3.1, 0.6)); c.head.rotation.x = -0.12; c.setFace({ eyes: 'closed', mouth: 'wail', brow: -1, cry: 1 }); },
  agarra: c => { c.root.position.y = 0; T(c, 'R', V(-0.9, 2.2, 1.3)); T(c, 'L', V(0.9, 2.3, 1.3)); c.torso.rotation.x = 0.35; c.head.rotation.x = -0.3; c.legR.piv.rotation.x = -0.5; c.legR.knee.rotation.x = 0.9; c.setFace({ eyes: 'circle', mouth: 'scream', brow: -1 }); },
  perdao: c => { T(c, 'R', V(-0.3, 1.7, 1.2)); T(c, 'L', V(0.3, 1.7, 1.2)); c.torso.rotation.x = 0.25; c.head.rotation.x = 0.12; c.setFace({ eyes: 'sad', mouth: 'wavy', brow: -1, cry: 0.7 }); } });
Object.assign(SP, {
  segura: c => { T(c, 'R', V(-0.56, 1.42, 1.2)); T(c, 'L', V(0.56, 1.42, 1.2)); c.head.rotation.x = 0.3; c.papel?.(true); c.setFace({ eyes: 'normal', mouth: 'smallo', browUp: 0.4 }); },
  escreve: c => { T(c, 'L', V(0.58, 1.36, 1.15)); T(c, 'R', V(-0.12, 1.72, 1.3)); c.head.rotation.x = 0.36; c.head.rotation.z = 0.1; c.torso.rotation.x = 0.1; c.papel?.(true); c.setFace({ eyes: 'angry', mouth: 'flat', brow: 0.6 }); },
  vota: c => { T(c, 'R', V(-1.0, 3.0, 0.8)); T(c, 'L', V(1.15, 1.0, 0.7)); c.head.rotation.x = -0.14; c.setFace({ eyes: 'happy', mouth: 'bigsmile' }); },
  nada: c => { T(c, 'R', V(-1.7, 1.9, 0.8)); T(c, 'L', V(1.7, 1.8, 0.7)); c.setFace({ eyes: 'circle', mouth: 'wavy', brow: -1, sweat: 1 }); },
  senta: c => { sit3(c, 1.62, 1, { hands: false }); T(c, 'R', V(-1.25, 0.95, 1.0)); T(c, 'L', V(1.25, 0.95, 1.0)); c.setFace({ eyes: 'happy', mouth: 'bigsmile' }); },
  sentafesta: c => { sit3(c, 1.62, 1, { hands: false }); T(c, 'R', V(-1.3, 3.1, 0.5)); T(c, 'L', V(1.3, 3.0, 0.5)); c.head.rotation.x = -0.16; c.setFace({ eyes: 'happy', mouth: 'laugh' }); },
  sentapalma: c => { sit3(c, 1.62, 1, { hands: false }); T(c, 'R', V(-0.42, 1.6, 1.25)); T(c, 'L', V(0.42, 1.6, 1.25)); c.head.rotation.x = -0.1; c.setFace({ eyes: 'happy', mouth: 'laugh' }); },
  grita: c => { T(c, 'R', V(-1.3, 2.1, 0.9)); T(c, 'L', V(1.2, 2.4, 0.8)); c.head.rotation.x = -0.12; c.setFace({ eyes: 'angry', mouth: 'shout', brow: 1 }); } });
const FAR = [['#e0506a', '#5a2f50', '#f2c8a4', '#8a4a24'], ['#2f8f96', '#4a5f9a', '#a86a44', '#1e1218'], ['#e8a02e', '#7a4630', '#8a5434', '#1a1216'], ['#6a4ab0', '#3a3460', '#f4cca8', '#d8a040'], ['#d8503a', '#26304e', '#f0c8a8', '#ece6f2'], ['#4a7ad0', '#c0466a', '#c88a5c', '#7a2a1e']];
export function crowdSetup(C, S, crowd) { const B = crowd(C, SP, 170, "town"); const mk = p => lpCrowd(FAR.map(([top, bottom, skin, hair]) => ({ ...(p ? { pose: p } : {}), top, bottom, skin, hair })), 120); const lp = { up: mk('up'), st: mk() }; const L_ = [B, ...Object.values(lp)]; for (const g of L_) { g.userData.dyn = true; g.traverse(o => { o.raycast = () => {}; o.userData.dyn = o.userData.noOcc = o.userData.lensOk = true; }); } return { reset() { B.clear_(); for (const g of L_) g.removeFromParent(); }, place(s, L) { s.add(B); B.set(L); }, far(s, k, L) { s.add(lp[k]); lp[k].set(L); } }; }
Object.assign(SP, {
  pula: c => { T(c, 'R', V(-1.5, 2.8, 0.4)); T(c, 'L', V(1.4, 3.1, 0.3)); c.legR.piv.rotation.x = -0.9; c.legR.knee.rotation.x = 1.2; c.legL.piv.rotation.x = 0.4; c.legL.knee.rotation.x = 0.8; c.torso.rotation.x = 0.12; c.setFace({ eyes: 'happy', mouth: 'laugh' }); },
  danca: c => { T(c, 'R', V(-1.5, 2.0, 0.7)); T(c, 'L', V(1.2, 2.9, 0.5)); c.torso.rotation.z = 0.12; c.head.rotation.z = -0.14; c.legR.piv.rotation.x = -0.35; c.legR.knee.rotation.x = 0.7; c.setFace({ eyes: 'happy', mouth: 'bigsmile' }); },
  abre: c => { T(c, 'R', V(-1.6, 1.9, 1.0)); T(c, 'L', V(1.6, 1.9, 1.0)); c.setFace({ eyes: 'happy', mouth: 'laugh' }); },
  puxa: c => { T(c, 'R', V(-0.5, 1.3, 1.5)); T(c, 'L', V(0.5, 1.3, 1.5)); c.torso.rotation.x = 0.3; c.legR.piv.rotation.x = -0.5; c.legR.knee.rotation.x = 0.6; c.setFace({ eyes: 'happy', mouth: 'bigsmile' }); } });
