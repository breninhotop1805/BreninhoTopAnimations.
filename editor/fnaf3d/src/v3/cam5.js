// Video 5 — camera desenhada por chaves com tempo: spline de Hermite (Catmull-Rom nao uniforme) em posicao, alvo e fov.
// Velocidade continua em todas as chaves (sem tranco); extremos com velocidade nula opcional. Chicote que COMPLETA:
// saida acelera ate o corte, entrada comeca girada e desacelera — com o borrao do runner parece um giro unico.
import * as THREE from 'three';
import { clamp } from '../core.js';
import { qFrame, qAxis } from '../rig.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const val = (x, t) => (typeof x === 'function' ? x(t) : x);
function herm(t, T, P, vel0, vel1) {   // T tempos, P valores (Vector3 ou numero)
  const n = T.length; if (t <= T[0]) return P[0].clone ? P[0].clone() : P[0]; if (t >= T[n - 1]) return P[n - 1].clone ? P[n - 1].clone() : P[n - 1];
  let i = 0; while (i < n - 2 && t > T[i + 1]) i++;
  const isV = !!P[0].clone; const tan = k => { if (k === 0) return vel0 ? (isV ? P[1].clone().sub(P[0]).divideScalar(T[1] - T[0]) : (P[1] - P[0]) / (T[1] - T[0])) : (isV ? V() : 0);
    if (k === n - 1) return vel1 ? (isV ? P[k].clone().sub(P[k - 1]).divideScalar(T[k] - T[k - 1]) : (P[k] - P[k - 1]) / (T[k] - T[k - 1])) : (isV ? V() : 0);
    return isV ? P[k + 1].clone().sub(P[k - 1]).divideScalar(T[k + 1] - T[k - 1]) : (P[k + 1] - P[k - 1]) / (T[k + 1] - T[k - 1]); };
  const h = T[i + 1] - T[i], u = (t - T[i]) / h, u2 = u * u, u3 = u2 * u;
  const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  const m0 = tan(i), m1 = tan(i + 1);
  if (isV) return P[i].clone().multiplyScalar(h00).addScaledVector(m0, h10 * h).addScaledVector(P[i + 1], h01).addScaledVector(m1, h11 * h);
  return P[i] * h00 + m0 * h10 * h + P[i + 1] * h01 + m1 * h11 * h;
}
/** keys: [{t, p, l, f}] (p/l podem ser funcoes de t). o.v0/o.v1: entra/sai com velocidade (nao para nas pontas) */
export function path(t, keys, o = {}) {
  const T = keys.map(k => k.t);
  const P = keys.map(k => val(k.p, t)), Lk = keys.map(k => val(k.l, t)); let ff = keys[0].f ?? 40; const F = keys.map(k => (ff = k.f ?? ff));
  return { pos: herm(t, T, P, o.v0, o.v1), tgt: herm(t, T, Lk, o.v0, o.v1), fov: herm(t, T, F, false, false) };
}
/** chicote: entrada (dirIn) nos primeiros dIn s, saida (dirOut) nos ultimos dOut s; yaw em radianos */
export function whip5(t, a, b, dirIn = 0, dirOut = 0, dIn = 0.3, dOut = 0.24, amt = 0.55) {
  let x = 0;
  if (dirIn) { const u = clamp((t - a) / dIn); x += dirIn * amt * (1 - u) ** 3; }
  if (dirOut) { const u = clamp((t - (b - dOut)) / dOut); x += -dirOut * amt * u * u * u; }
  return { x, y: 0 };
}
/** IK de 2 ossos (braco/perna) no espaco do personagem: alvo T, polo (direcao do cotovelo/joelho) */
export function limbIK(c, a, b, e, T, pole) {
  const Ab = c.cp(a), Bb = c.cp(b), Eb = c.cp(e); const l1 = Ab.distanceTo(Bb), l2 = Bb.distanceTo(Eb);
  const A = c.cur(a); const D = T.clone().sub(A); let dist = clamp(D.length(), Math.abs(l1 - l2) + 1e-3, (l1 + l2) * 0.995);
  const Dn = D.normalize(); const ang = Math.acos(clamp((l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist), -1, 1));
  const pp = pole.clone().addScaledVector(Dn, -pole.dot(Dn)).normalize();
  const K = A.clone().addScaledVector(Dn, l1 * Math.cos(ang)).addScaledVector(pp, l1 * Math.sin(ang)); const Tn = A.clone().addScaledVector(Dn, dist);
  const up0 = Bb.clone().sub(Ab).normalize(), lo0 = Eb.clone().sub(Bb).normalize(); const pole0 = V(0, 0, 1);
  c.orient(a, qFrame(up0, pole0, K.clone().sub(A).normalize(), pp));
  c.orient(b, qFrame(lo0, pole0, Tn.clone().sub(K).normalize(), pp));
}
export const toLocal = (c, w) => { c.root.updateMatrixWorld(true); return c.root.worldToLocal(w.clone()); };
export const rl = (t, a, b) => clamp((t - a) / (b - a));
export const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
