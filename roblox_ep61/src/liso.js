// one-frame pose jumps (found by trancos.sh): the person leaves the pose of frame q-1 and reaches the new one in d seconds. LISO[shot] = [[character, q, d], ...]
import * as THREE from 'three';
export const LISO = {
  enrosca: [['nukzi', 11, 0.14], ['amigo', 11, 0.14]], boing1: [['vizinha', 11, 0.12]], minha_casa: [['vizinha', 28, 0.3]], escorrega: [['amigo', 20, 0.14]], presa: [['policial', 16, 0.16]], balanca: [['policial', 23, 0.14]], pulei: [['nukzi', 15, 0.24]], carteiro_sai: [['carteiro', 29, 0.16]], tudo_nosso: [['nukzi', 17, 0.14]], le_senta: [['vizinha', 27, 0.16]],
};
const PO = new Map(); const nos = c => { const L = []; c.root.traverse(o => { if (!o.isMesh || o.isSkinnedMesh) L.push(o); }); return L; };
// before anything else in renderAt: poses of frame q-1 (once per shot and character)
export function lisoGrava(sh, C, roda) { for (const [n, q] of LISO[sh.name] || []) { const k = sh.name + n + q; if (PO.has(k)) continue; roda(sh.t + 0.004 + (q - 1) / 30); const c = C.find(c => c.name === n); PO.set(k, nos(c).map(o => [o, o.position.clone(), o.quaternion.clone()])); } }
export function lisoAplica(sh, x) { for (const [n, q, d, voo] of LISO[sh.name] || []) { const w0 = (x.t - sh.t - (0.004 + (q - 1) / 30)) / d; if (w0 <= 0 || w0 >= 1) continue; const w = w0 * w0 * (3 - 2 * w0); for (const [o, p, r] of PO.get(sh.name + n + q)) { o.position.lerpVectors(p, o.position, w); o.quaternion.copy(r.clone().slerp(o.quaternion, w)); } if (voo) { const c = x.live.find(c => c.name === n); if (c) c.voo = voo; } if (x.tq) x.tq = x.tq.filter(z => !z.nm.split('_').includes(n)); } }
