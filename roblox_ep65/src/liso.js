// one-frame pose jumps (found by trancos.sh): the person leaves the pose of frame q-1 and reaches the new one in d seconds. LISO[shot] = [[character, q, d], ...]
import * as THREE from 'three';
export const LISO = {
  sobe_cerca: [['mae', 18, 0.14]], desmaia: [['noiva', 12, 0.2]], um_lado: [['nukzi', 36, 0.14], ['irmao', 36, 0.14]], agua: [['nukzi', 5, 0.12]], orelha: [['mae', 32, 0.16]], pula: [['nukzi', 8, 0.12], ['irmao', 8, 0.12], ['nukzi', 35, 0.12], ['irmao', 35, 0.12]], conta: [['mae', 42, 0.14]],
  igreja: [['p1', 23, 0.16], ['p2', 23, 0.16], ['p3', 29, 0.16], ['p4', 29, 0.16], ['p5', 34, 0.16], ['p6', 34, 0.16], ['p7', 40, 0.16], ['p8', 34, 0.16]],
  puxa: [['nukzi', 8, 0.14], ['irmao', 8, 0.14]],
  pula_lado: [['nukzi', 5, 0.14], ['irmao', 5, 0.14], ['nukzi', 28, 0.14], ['irmao', 28, 0.14]],
};
const PO = new Map(); const nos = c => { const L = []; c.root.traverse(o => { if (!o.isMesh || o.isSkinnedMesh) L.push(o); }); return L; };
// before anything else in renderAt: poses of frame q-1 (once per shot and character)
export function lisoGrava(sh, C, roda) { for (const [n, q] of LISO[sh.name] || []) { const k = sh.name + n + q; if (PO.has(k)) continue; roda(sh.t + 0.004 + (q - 1) / 30); const c = C.find(c => c.name === n); PO.set(k, nos(c).map(o => [o, o.position.clone(), o.quaternion.clone()])); } }
export function lisoAplica(sh, x) { for (const [n, q, d, voo] of LISO[sh.name] || []) { const w0 = (x.t - sh.t - (0.004 + (q - 1) / 30)) / d; if (w0 <= 0 || w0 >= 1) continue; const w = w0 * w0 * (3 - 2 * w0); for (const [o, p, r] of PO.get(sh.name + n + q)) { o.position.lerpVectors(p, o.position, w); o.quaternion.copy(r.clone().slerp(o.quaternion, w)); } if (voo) { const c = x.live.find(c => c.name === n); if (c) c.voo = voo; } if (x.tq) x.tq = x.tq.filter(z => !z.nm.split('_').includes(n)); } }
