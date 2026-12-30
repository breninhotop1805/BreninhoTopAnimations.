// one-frame pose jumps (found by trancos.sh): the person leaves the pose of frame q-1 and reaches the new one in d seconds. LISO[shot] = [[character, q, d], ...]
import * as THREE from 'three';
export const LISO = { // EP56
  enterrado: [['irmao', 53, 0.23]],
  vai_embora: [['irmao', 21, 0.2], ['irmao', 32, 0.23]],
  achei_bola: [['menino_bola', 25, 0.15]],
  distancia: [['menino_bola', 26, 0.2]],
  nao_sou_bola: [['menino_bola', 26, 0.15]],
  vinte_criancas: [['c0', 14, 0.15], ['c10', 24, 0.15], ['c10', 48, 0.2]],
  juiz_corda: [['juiz', 14, 0.23]],
  que_realista: [['juiz', 19, 0.15]],
  amigo_pula: [['amigo', 24, 0.2], ['amigo', 44, 0.2]],
  so_artista: [['juiz', 17, 0.15]],
  eu_que_fiz: [['irmao', 18, 0.2]],
  relaxa_so_areia: [['irmao', 33, 0.2], ['irmao', 77, 0.2], ['irmao', 84, 0.2]],
  foi_o_canudo: [['amigo', 34, 0.15], ['juiz', 16, 0.23]],
  canudo_pode: [['juiz', 17, 0.15]],
  perde_buggy: [['irmao', 73, 0.2]],
  pula_e_cava: [['irmao', 47, 0.23], ['irmao', 87, 0.2]],
  braco: [['nukzi', 32, 0.15]],
  corda_de_novo: [['juiz', 13, 0.2], ['juiz', 46, 0.2]],
  primeiro_lugar: [['juiz', 23, 0.2]],
  todos_apontam: [['c0', 3, 0.15], ['c1', 5, 0.25], ['c2', 6, 0.15], ['c4', 9, 0.25], ['c5', 10, 0.15], ['c7', 13, 0.25], ['c9', 14, 0.15], ['c12', 17, 0.25], ['c13', 18, 0.15]],
  mae_conta: [['mae', 32, 0.15]],
  tchauzinho: [['pai', 14, 0.15]]
};
const PO = new Map(); const nos = c => { const L = []; c.root.traverse(o => { if (!o.isMesh || o.isSkinnedMesh) L.push(o); }); return L; };
// before anything else in renderAt: poses of frame q-1 (once per shot and character)
export function lisoGrava(sh, C, roda) { for (const [n, q] of LISO[sh.name] || []) { const k = sh.name + n + q; if (PO.has(k)) continue; roda(sh.t + 0.004 + (q - 1) / 30); const c = C.find(c => c.name === n); PO.set(k, nos(c).map(o => [o, o.position.clone(), o.quaternion.clone()])); } }
export function lisoAplica(sh, x) { for (const [n, q, d, voo] of LISO[sh.name] || []) { const w0 = (x.t - sh.t - (0.004 + (q - 1) / 30)) / d; if (w0 <= 0 || w0 >= 1) continue; const w = w0 * w0 * (3 - 2 * w0); for (const [o, p, r] of PO.get(sh.name + n + q)) { o.position.lerpVectors(p, o.position, w); o.quaternion.copy(r.clone().slerp(o.quaternion, w)); } if (voo) { const c = x.live.find(c => c.name === n); if (c) c.voo = voo; } if (x.tq) x.tq = x.tq.filter(z => !z.nm.split('_').includes(n)); } }
