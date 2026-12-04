// Movimentos de camera desenhados (rev3): cada plano usa UM movimento controlado e fluido.
// push = aproxima | pull = afasta | orbit = gira em volta (arco limitado) | follow = segue o personagem | crane = sobe/desce | hold = quase parado
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cl = x => Math.max(0, Math.min(1, x));
// curva padrao: seno (comeca e termina suave, sem tranco); 'cruise' = ja entra andando e sai andando (cortes em movimento)
export const ease = {
  sine: u => 0.5 - 0.5 * Math.cos(Math.PI * cl(u)),
  cruise: u => { u = cl(u); return 0.15 * u + 0.85 * (0.5 - 0.5 * Math.cos(Math.PI * u)); },
  out: u => { u = cl(u); return 1 - (1 - u) ** 3; },
  in: u => { u = cl(u); return u * u * u; },
  expo: u => { u = cl(u); return u >= 1 ? 1 : 1 - Math.pow(2, -10 * u); },   // chegada brusca que assenta
};
// respiracao de camera na mao: baixissima frequencia, amplitude milimetrica (nunca treme)
const hn = (t, s) => Math.sin(t * 0.9 + s) * 0.6 + Math.sin(t * 1.7 + s * 2.3) * 0.4;
export const breathe = (t, k = 1, seed = 1) => V(hn(t, seed) * 0.004 * k, hn(t, seed + 4) * 0.003 * k, 0);

/** dolly em linha reta de A ate B (push ou pull), alvo fixo ou funcao */
export function dolly(u, A, B, tgt, o = {}) {
  const e = (o.ease || ease.sine)(u);
  return { pos: V().lerpVectors(A, B, e), tgt: typeof tgt === 'function' ? tgt(e) : (tgt ? tgt.clone() : null), fov: o.fov0 !== undefined ? o.fov0 + (o.fov1 - o.fov0) * e : o.fov };
}
/** orbita: gira em volta do centro C, raio r (pode variar), altura h, do angulo a0 ao a1 (radianos, em torno de Y) */
export function orbit(u, C, r0, r1, h0, h1, a0, a1, o = {}) {
  const e = (o.ease || ease.sine)(u); const a = a0 + (a1 - a0) * e, r = r0 + (r1 - r0) * e, h = h0 + (h1 - h0) * e;
  return { pos: V(C.x + Math.sin(a) * r, C.y + h, C.z + Math.cos(a) * r), tgt: (o.tgt || C).clone(), fov: o.fov };
}
/** follow: camera presa ao personagem com atraso suave (posicao do sujeito em t-lag), offset fixo ou variando */
export function follow(t, subj, off0, off1, u, o = {}) {
  const lag = o.lag ?? 0.12; const p = subj(t - lag), pt = subj(t - lag * 0.5);
  const e = (o.ease || ease.sine)(u); const off = V().lerpVectors(off0, off1, e);
  return { pos: p.clone().add(off), tgt: pt.clone().add(o.look || V(0, 1.2, 0)), fov: o.fov };
}
/** shake de impacto (jumpscare/porta): decai, frequencia alta mas amplitude controlada */
export function impact(t, t0, amp = 0.03, dec = 7) {
  if (t < t0) return V(); const k = amp * Math.exp(-(t - t0) * dec);
  return V(Math.sin(t * 61) * k + Math.sin(t * 37) * k * 0.5, Math.cos(t * 53) * k + Math.sin(t * 29) * k * 0.4, 0);
}
