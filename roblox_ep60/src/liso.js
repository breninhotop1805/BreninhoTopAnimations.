// one-frame pose jumps (found by trancos.sh): the person leaves the pose of frame q-1 and reaches the new one in d seconds. LISO[shot] = [[character, q, d], ...]
import * as THREE from 'three';
export const LISO = {
  escorrega_prato: [['nukzi', 13, 0.22]], sono_leve: [['mae', 19, 0.22]], ontem: [['pai', 51, 0.22]], inscreve: [['nukzi', 27, 0.2]], pode_acordar: [['nukzi', 30, 0.2]], tabua: [['amigo', 11, 0.2]], gira_pilha: [['nukzi', 25, 0.2]], shh: [['nukzi', 29, 0.2]],
};
const PO = new Map(); const nos = c => { const L = []; c.root.traverse(o => { if (o !== c.root && (!o.isMesh || o.isSkinnedMesh)) L.push(o); }); /* the root keeps travelling (runners, bed) */ return L; };
// before anything else in renderAt: poses of frame q-1 (once per shot and character)
export function lisoGrava(sh, C, roda) { for (const [n, q] of LISO[sh.name] || []) { const k = sh.name + n + q; if (PO.has(k)) continue; roda(sh.t + 0.004 + (q - 1) / 30); const c = C.find(c => c.name === n); PO.set(k, nos(c).map(o => [o, o.position.clone(), o.quaternion.clone()])); } }
export function lisoAplica(sh, x) { for (const [n, q, d, voo] of LISO[sh.name] || []) { const w0 = (x.t - sh.t - (0.004 + (q - 1) / 30)) / d; if (w0 <= 0 || w0 >= 1) continue; const w = w0 * w0 * (3 - 2 * w0); for (const [o, p, r] of PO.get(sh.name + n + q)) { o.position.lerpVectors(p, o.position, w); o.quaternion.copy(r.clone().slerp(o.quaternion, w)); } if (voo) { const c = x.live.find(c => c.name === n); if (c) c.voo = voo; } if (x.tq) x.tq = x.tq.filter(z => !z.nm.split('_').includes(n)); } }
