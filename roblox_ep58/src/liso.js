// one-frame pose jumps (found by trancos.sh): the person leaves the pose of frame q-1 and reaches the new one in d seconds. LISO[shot] = [[character, q, d], ...]
import * as THREE from 'three';
export const LISO = { // EP58
  busca: [['nukzi', 33, 0.17]],
  nunca_mais: [['nukzi', 19, 0.17]],
  monte_coisa: [['nukzi', 28, 0.17]],
  elefante: [['nukzi', 41, 0.17]],
  anota: [['mae', 42, 0.17]],
  amarrar: [['nukzi', 36, 0.17]],
  atravessa: [['nukzi', 70, 0.17], ['velhinha', 40, 0.17], ['nukzi', 40, 0.17], ['velhinha', 70, 0.17]],
  oitava: [['nukzi', 20, 0.13], ['velhinha', 50, 0.17]],
  sobe_onibus: [['nukzi', 32, 0.17], ['mae', 35, 0.17], ['velhinha', 14, 0.17]],
  salvo: [['mae', 37, 0.13]],
  agarra_policial: [['nukzi', 29, 0.17], ['policial', 29, 0.13]],
  me_prende: [['nukzi', 37, 0.17], ['policial', 20, 0.17]],
  mae_chega: [['nukzi', 15, 0.13], ['mae', 59, 0.17]],
  boa_sorte: [['policial', 31, 0.17]],
  transito: [['policial', 30, 0.17]],
  emprego: [['nukzi', 27, 0.17], ['palhaco', 99, 0.17]],
  pula_canhao: [['nukzi', 19, 0.17]],
  outro_pais: [['nukzi', 23, 0.17]],
  pof: [['nukzi', 52, 0.13], ['nukzi', 4, 0.17]],
  espera: [['nukzi', 27, 0.17]],
  elefante_quebrado: [['nukzi', 49, 0.17], ['nukzi', 28, 0.17]],
  anota2: [['mae', 6, 0.17]],
  azul_peixe_rato: [['nukzi', 47, 0.17]],
  acaba_tinta: [['mae', 23, 0.17]],
  controle_feijao: [['mae', 17, 0.17]],
  tinha_esquecido: [['nukzi', 34, 0.17]],
  era_isso: [['nukzi', 32, 0.17], ['mae', 32, 0.17]],
  trinta: [['mae', 44, 0.17]],
  nunca_acaba: [['nukzi', 16, 0.17], ['motorista', 45, 0.17], ['policial', 45, 0.17], ['palhaco', 45, 0.17], ['professora', 45, 0.17], ['vizinha', 45, 0.17], ['pai', 45, 0.17], ['amigo', 45, 0.17], ['menina_festa', 45, 0.17], ['convidado0', 45, 0.17], ['convidado1', 45, 0.17], ['convidado2', 45, 0.17], ['convidado3', 45, 0.17], ['convidado4', 45, 0.17], ['convidado5', 45, 0.17], ['convidado6', 45, 0.17], ['convidado7', 45, 0.17], ['convidado8', 45, 0.17], ['convidado9', 45, 0.17], ['convidado10', 45, 0.17], ['convidado11', 45, 0.17], ['convidado12', 45, 0.17], ['convidado13', 45, 0.17], ['convidado14', 45, 0.17], ['convidado15', 45, 0.17], ['convidado18', 45, 0.17], ['convidado19', 45, 0.17], ['nukzi', 30, 0.17]],
  bingo: [['nukzi', 66, 0.17], ['palhaco', 33, 0.17], ['nukzi', 46, 0.17], ['palhaco', 66, 0.17]],
  primeiro: [['mae', 79, 0.17]],
  caderno_cai: [['mae', 32, 0.17]],
  mae_branca: [['nukzi', 26, 0.17], ['mae', 45, 0.17]],
  correm: [['nukzi', 40, 0.17], ['mae', 40, 0.17]],
};
const PO = new Map(); const nos = c => { const L = []; c.root.traverse(o => { if (!o.isMesh || o.isSkinnedMesh) L.push(o); }); return L; };
// before anything else in renderAt: poses of frame q-1 (once per shot and character)
export function lisoGrava(sh, C, roda) { for (const [n, q] of LISO[sh.name] || []) { const k = sh.name + n + q; if (PO.has(k)) continue; roda(sh.t + 0.004 + (q - 1) / 30); const c = C.find(c => c.name === n); PO.set(k, nos(c).map(o => [o, o.position.clone(), o.quaternion.clone()])); } }
export function lisoAplica(sh, x) { for (const [n, q, d, voo] of LISO[sh.name] || []) { const w0 = (x.t - sh.t - (0.004 + (q - 1) / 30)) / d; if (w0 <= 0 || w0 >= 1) continue; const w = w0 * w0 * (3 - 2 * w0); for (const [o, p, r] of PO.get(sh.name + n + q)) { o.position.lerpVectors(p, o.position, w); o.quaternion.copy(r.clone().slerp(o.quaternion, w)); } if (voo) { const c = x.live.find(c => c.name === n); if (c) c.voo = voo; } if (x.tq) x.tq = x.tq.filter(z => !z.nm.split('_').includes(n)); } }
