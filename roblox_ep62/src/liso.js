// one-frame pose jumps (found by trancos.sh): the person leaves the pose of frame q-1 and reaches the new one in d seconds. LISO[shot] = [[character, q, d], ...]
import * as THREE from 'three';
export const LISO = {
  beleza: [['chefe', 15, 0.2]], porta_bate: [['nukzi', 23, 0.14]], pula_frente: [['mae', 33, 0.14]], e_cachorro: [['irmaozinho', 20, 0.14]], tem_alguem: [['chefe', 51, 0.2]], ninguem: [['irmaozinho', 17, 0.14]], cade_feijoada: [['chefe', 19, 0.2]], dois: [['irmaozinho', 12, 0.12]],
  ploc: [['nukzi', 8.6, 0.2, 'escorregando para fora da portinha']], livro_regra: [['estranho', 29, 0.16]], sai_correndo: [['irmaozinho', 20, 0.12], ['irmaozinho', 35, 0.16]], puxa: [['chefe', 41, 0.24]], abraca: [['irmaozinho', 17, 0.3], ['nukzi', 17, 0.24]],
};
const PO = new Map(); const nos = c => { const L = []; c.root.traverse(o => { if (!o.isMesh || o.isSkinnedMesh) L.push(o); }); return L; };
// before anything else in renderAt: poses of frame q-1 (once per shot and character)
export function lisoGrava(sh, C, roda) { for (const [n, q] of LISO[sh.name] || []) { const k = sh.name + n + q; if (PO.has(k)) continue; roda(sh.t + 0.004 + (q - 1) / 30); const c = C.find(c => c.name === n); PO.set(k, nos(c).map(o => [o, o.position.clone(), o.quaternion.clone()])); } }
export function lisoAplica(sh, x) { for (const [n, q, d, voo] of LISO[sh.name] || []) { const w0 = (x.t - sh.t - (0.004 + (q - 1) / 30)) / d; if (w0 <= 0 || w0 >= 1) continue; const w = w0 * w0 * (3 - 2 * w0); for (const [o, p, r] of PO.get(sh.name + n + q)) { o.position.lerpVectors(p, o.position, w); o.quaternion.copy(r.clone().slerp(o.quaternion, w)); } if (voo) { const c = x.live.find(c => c.name === n); if (c) c.voo = voo; } if (x.tq) x.tq = x.tq.filter(z => !z.nm.split('_').includes(n)); } }
