// NOVA FASE (32 references, 30/12): every cut is hidden inside a camera whip. Speed measured per frame (screen widths/s): leaving .3 .6 1 1.5 2.2 3 | arriving 4 3 2.3 1.6 1 .7 .5 .3 .2, same direction on both sides.
// Pure rotation / zoom on top of the shot's own camera: the lens never moves into anything. dir: R L U D (where the camera turns to), Z (zoom through), 0 (dry cut)
import * as THREE from 'three';
const Y = new THREE.Vector3(0, 1, 0); const h = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
export function dirs(SHOTS) { let last = 'R'; SHOTS.forEach((s, i) => { if (s.w != null) { s.wd = s.w; } else if (i === 0) s.wd = 0; else { const r = h(i * 1.37 + 5); s.wd = r < 0.4 ? 'R' : r < 0.8 ? 'L' : r < 0.87 ? 'D' : r < 0.93 ? 'U' : 'Z'; if (s.wd === last && h(i + 90) < 0.6) s.wd = s.wd === 'R' ? 'L' : 'R'; } last = s.wd; }); }
const IN = L => 0.29 * Math.exp(-Math.max(0, L) / 0.115) - 0.003, OUT = R => 0.25 * Math.exp(-Math.max(0, R) / 0.095);
export function varre(cam, SHOTS, i, t, end) { const s = SHOTS[i], n = SHOTS[i + 1]; const L = t - s.t, R = end - t, d = end - s.t; const k = Math.min(1, 0.45 + d * 0.5); /* very short shots whip a little less */
  const go = (dir, a) => { if (!dir || Math.abs(a) < 0.0015) return; const vf = cam.fov * Math.PI / 180, hf = 2 * Math.atan(Math.tan(vf / 2) * cam.aspect); if (dir === 'Z') { cam.fov = 2 * Math.atan(Math.tan(vf / 2) * Math.exp(-a * 1.05)) * 180 / Math.PI; return; } const g = a * hf * 1.08; if (dir === 'R' || dir === 'L') { cam.rotateOnWorldAxis(Y, (dir === 'R' ? -1 : 1) * g); } else cam.rotateX((dir === 'U' ? 1 : -1) * g * 1.15); };
  go(s.wd, -Math.max(0, IN(L)) * k * (s.wk ?? 1)); if (n) go(n.wd, OUT(R) * k * (n.wk ?? 1)); }
// extra angle in screen widths, used by the meters
export const quanto = (L, R) => Math.max(0, IN(L)) + OUT(R);
