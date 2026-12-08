// Camera do video 2 (linguagem das referencias): continua, sempre viva, seguindo o sujeito;
// MERGULHOS rapidos (0,3-0,6 s) sincronizados com a palavra; CHICOTES (whip pan) com borrao entre cenas.
import * as THREE from 'three';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cl = x => Math.max(0, Math.min(1, x));
// curva do mergulho: arranca rapido e assenta macio (sem parar seco)
export const swoopE = u => { u = cl(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
export const settleE = u => { u = cl(u); return 1 - Math.pow(1 - u, 4); };       // chegada "expo": rapida e longa assentada
const val = (x, t) => (typeof x === 'function' ? x(t) : x);
// camera na mao: deriva lenta + micro tremor organico (amplitude em metros)
const hn = (t, s) => Math.sin(t * 1.1 + s) * 0.55 + Math.sin(t * 2.3 + s * 1.7) * 0.3 + Math.sin(t * 4.1 + s * 3.1) * 0.15;
export const hand = (t, k = 1, s = 1) => V(hn(t, s) * 0.006 * k, hn(t, s + 5) * 0.0045 * k, hn(t, s + 9) * 0.003 * k);

/**
 * seq(t, keys): keys = [{ t, p, l, f, d, e, dr }]
 *  p/l = posicao/alvo (Vector3 ou funcao de t: segue o sujeito), f = fov, d = duracao do mergulho ate essa chave,
 *  e = curva ('swoop' | 'settle' | funcao), dr = deriva (m/s) aplicada a partir da chave (camera nunca parada).
 * Mistura cada chave sobre a anterior: o movimento e continuo mesmo com sujeitos em movimento.
 */
export function seq(t, keys, o = {}) {
  let P = null, L = null, F = 0, R = 0;
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i]; if (i > 0 && t < k.t) break;
    const tt = Math.max(0, t - k.t);
    const p = val(k.p, t).clone(); if (k.dr) p.addScaledVector(k.dr, tt);
    const l = val(k.l, t).clone(); if (k.drl) l.addScaledVector(k.drl, tt);
    const f = val(k.f ?? keys[0].f ?? 40, t), r = k.roll ?? 0;
    if (P === null) { P = p; L = l; F = f; R = r; continue; }
    const ef = k.e === 'settle' ? settleE : (typeof k.e === 'function' ? k.e : swoopE);
    const w = ef((t - k.t) / (k.d ?? 0.45));
    P.lerp(p, w); L.lerp(l, w); F += (f - F) * w; R += (r - R) * w;
  }
  P.add(hand(t, o.hand ?? 1, o.seed ?? 1));
  return { pos: P, tgt: L, fov: F, roll: R };
}
/** chicote de saida: nos ultimos `d` s antes de tEnd, gira forte (acelerando) na direcao dir (+1 direita, -1 esquerda) */
export function whipOut(t, tEnd, dir = 1, d = 0.16, amt = 1.25) { const u = cl((t - (tEnd - d)) / d); return { x: -dir * amt * u * u * u, y: 0 }; }
/** chicote de entrada: comeca girado e desacelera ate o enquadramento nos primeiros `d` s depois de tStart */
export function whipIn(t, tStart, dir = 1, d = 0.2, amt = 1.25) { const u = cl((t - tStart) / d); const k = (1 - u) ** 3; return { x: dir * amt * k, y: 0 }; }
export function whip(t, a, b, dIn, dOut, o = {}) {
  const w = { x: 0, y: 0 };
  if (dIn) { const q = whipIn(t, a, dIn, o.inD ?? 0.2, o.amt ?? 1.25); w.x += q.x; }
  if (dOut) { const q = whipOut(t, b, dOut, o.outD ?? 0.16, o.amt ?? 1.25); w.x += q.x; }
  return w;
}
/** tremor de impacto (decai) */
export function impact(t, t0, amp = 0.03, dec = 7) {
  if (t < t0) return V(); const k = amp * Math.exp(-(t - t0) * dec);
  return V(Math.sin(t * 61) * k + Math.sin(t * 37) * k * 0.5, Math.cos(t * 53) * k + Math.sin(t * 29) * k * 0.4, 0);
}
