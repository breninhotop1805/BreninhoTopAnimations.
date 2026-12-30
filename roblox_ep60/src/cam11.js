// v11 camera, measured on 36 references: inside a shot every move is a BELL (rises 0.3 s, peak about 2.5 screen widths/s, falls 0.4 s), never an explosion; the next key is already drifting while the camera arrives; between moves it keeps orbiting.
// K = [[t, pos, look, fov, {a: orbit rad/s, p: push per s, v: follow, l: look drift, r: roll, d: force the seconds of the move}], ...]
import * as THREE from 'three';
const Y = new THREE.Vector3(0, 1, 0), Z0 = new THREE.Vector3(); const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)); const AMIN = 0.17;
const hf = f => 2 * Math.atan(Math.tan(f * Math.PI / 360) * 0.5625);
function st(k, T) { const o = k[4] || {}, u = T - k[0]; let a = o.a ?? AMIN; if (!o.fixo && Math.abs(a) < AMIN) a = a < 0 ? -AMIN : AMIN; const D = k[1].clone().sub(k[2]).applyAxisAngle(Y, a * cl(u, -0.6, 9)); const l = k[2].clone().addScaledVector(o.v || Z0, u).addScaledVector(o.l || Z0, u); const p = k[2].clone().addScaledVector(o.v || Z0, u).add(D.multiplyScalar(cl(1 - (o.p ?? 0.07) * u, 0.45, 1.8))); const n = p.sub(l); const r = Math.max(0.3, n.length()); return { l, n: n.divideScalar(r), r: Math.log(r), f: k[3] ?? 50, z: (o.r ?? 0) + (o.rv ?? 0) * u }; }
// size of a move in screen widths
export const passo = (A, B) => { const h = hf((A.f + B.f) / 2), r = Math.exp((A.r + B.r) / 2); return Math.max(A.n.angleTo(B.n) / h * 0.8, A.l.distanceTo(B.l) / (r * 2 * Math.tan(h / 2))) + 0.55 * Math.abs(A.r - B.r) + Math.abs(Math.log(A.f / B.f)) * 0.5; };
const bell = u => { u = cl(u); const w = Math.pow(u, 0.88); return w * w * (3 - 2 * w); };
export function pose(K, L) { let P = st(K[0], L); for (let i = 1; i < K.length; i++) { const T0 = K[i][0]; if (L < T0 - 0.6) break; const o = K[i][4] || {}; const A = st(K[i - 1], T0), B = st(K[i], T0); const D = passo(A, B); const W = Math.max(cl(0.30 + 0.34 * D, 0.5, 1.15), o.d ?? 0); const e = bell((L - (T0 - 0.36 * W)) / W); if (e <= 0) continue; const Q = st(K[i], L); if (e >= 1) { P = Q; continue; }
    /* round the subject, never through it */ const n = P.n.clone().lerp(Q.n, e); if (n.lengthSq() < 0.05) n.y += 0.5; P = { l: P.l.clone().lerp(Q.l, e), n: n.normalize(), r: P.r + (Q.r - P.r) * e, f: P.f + (Q.f - P.f) * e, z: P.z + (Q.z - P.z) * e }; }
  return { l: P.l, p: P.l.clone().addScaledVector(P.n, Math.exp(P.r)), f: P.f, r: P.z }; }
