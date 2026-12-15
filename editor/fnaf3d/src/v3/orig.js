// Video 5 — FNaF 1 (fnaf_pizzeria.glb, escala 1,3): o Foxy dispara pelo corredor oeste (x -7,17..-3,07, z 3,2..14,1) e da o bote
// na lente; o palco com Freddy, Bonnie e Chica "ganhando vida" (match-cut da mascara 8-bit do Freddy pro rosto 3D).
import * as THREE from 'three';
import { clamp, mix, e_io, e_out, smooth } from '../core.js';
import { qAxis } from '../rig.js';
import { planWalk, pose } from '../anim.js';
import { V, head, chest } from '../v2/common.js';
import { impact } from '../v2/cam2.js';
import { path, whip5, rl } from './cam5.js';

function glints(scene, col) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const tex = new THREE.CanvasTexture(cv);
  const S = []; for (let i = 0; i < 8; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: col, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.userData.noCheck = true; s.visible = false; scene.add(s); S.push(s); }
  let n = 0;
  return { reset() { n = 0; S.forEach(s => (s.visible = false)); },
    set(c, camP, I, size = 0.05) { if (I < 0.01) return; for (const b of ['bip_eye_L', 'bip_eye_R']) { if (!c.has(b)) continue; const s = S[n++ % S.length]; const p = c.wp(b); s.position.copy(p.addScaledVector(camP.clone().sub(p).normalize(), 0.06)); s.scale.setScalar(size); s.material.opacity = I; s.visible = true; } } };
}

const smin = (a, b, k = 0.6) => b - k * Math.log1p(Math.exp((b - a) / k));   // minimo suave (sem freada seca)
export async function build(ctx) {
  const { C, L, map, scene } = ctx;
  const { freddy: FR, bonnie: BO, chica: CH, foxy: FX } = C;
  const lampPts = [];
  map.traverse(o => {
    if (!o.isMesh) return; const m = o.material;
    if (m.name === 'floor') { m.roughness = 0.55; m.envMapIntensity = 0.3; }
    if (/mesa|respaldar|metal|mantel|gorro|Door|cortina|Estantes|escritorio|ventilador|puerta/.test(m.name)) o.castShadow = true;
    if (m.name === 'foco') {
      const p = o.geometry.attributes.position; const v = V(); const cells = new Map();
      for (let i = 0; i < p.count; i += 3) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); const k = Math.round(v.x / 1.1) + ',' + Math.round(v.z / 1.1); const c = cells.get(k) || [0, 0, 0, 0]; c[0] += v.x; c[1] += v.y; c[2] += v.z; c[3]++; cells.set(k, c); }
      for (const c of cells.values()) if (c[3] > 20) lampPts.push(V(c[0] / c[3], c[1] / c[3] - 0.15, c[2] / c[3]));
      m.emissive = new THREE.Color(0xffd7a0); m.emissiveIntensity = 0.3;
    }
  });
  const lamps = (p, I = 6, n = 4) => lampPts.slice().sort((a, b) => a.distanceToSquared(p) - b.distanceToSquared(p)).slice(0, n).forEach((q, i) => L.pt(i, q, I, 0xffcf96, 8));
  const warm = (k = 0.14) => { L.hemi.intensity = k; L.hemi.color.set(0x6a6050); };
  const stY = 0.73, pF = V(0, stY, -10.86), pB = V(-1.8, stY + 0.07, -11.0), pC = V(1.95, stY, -11.05);
  const stageLight = (I = 1) => { warm(); L.spot(L.key, V(0.4, 3.6, -7.2), V(0, 1.4, -10.9), 34 * I, 0xffe2bf, 0.62); L.spot(L.rim, V(0, 3.6, -12.9), V(0, 2.2, -10.9), 46 * I, 0x8a63ff, 0.7); L.ac(0, V(-3.2, 0.5, -8.5), V(-1.8, 2.0, -11.0), 26 * I, 0xff3a9a, 0.5); L.ac(1, V(3.2, 0.5, -8.5), V(1.9, 2.0, -11.0), 26 * I, 0x3aa0ff, 0.5); L.pt(5, V(0, 0.9, -9.6), 1.4 * I, 0xffb060, 3);
    lamps(V(0, 3, -8.5), 5 * I); L.fill.position.set(-1.5, 1.6, -8.2); L.fill.intensity = 1.6 * I; };
  const GL = glints(scene, 0xffffff);
  ctx.extraReset = () => GL.reset();
  const SH = [];
  const hall = (p, I = 1) => { warm(); lamps(p, 6 * I, 4); L.ac(0, V(p.x - 1.4, 3.2, p.z + 2.5), V(p.x - 1.8, 1.2, p.z - 1.5), 26 * I, 0xb04cff, 0.7); L.ac(1, V(p.x + 1.6, 0.4, p.z - 3), V(p.x + 1.2, 2.2, p.z + 1), 10 * I, 0x2a6bff, 0.8); };

  // ===== 11) 41,24 – 43,60 "Diferente dos outros que atacam por puro instinto,": chicote entra no corredor oeste; o Foxy
  // dispara contra a lente ("atacam" 42,36) — DOLLY RECUANDO rapido; bote com tremor no "instinto" (43,10); chicote sai
  const RUN = planWalk(FX, { p0: V(-5.0, 0, 1.2), p1: V(-5.0, 0, 11.7), t0: 41.55, t1: 43.3, step: 1.1, lift: 0.2, run: true, ramp: 0.3 });
  const LG = 43.08;
  SH.push({ a: 41.24, b: 43.60, name: 'foxy', vis: ['foxy'], seen: { foxy: [41.3, 43.6] }, noMove: 1, fn: (t) => {
    const lg = e_io(clamp((t - LG) / 0.25));
    const o = { yaw: 0, look: undefined, jaw: t > LG ? 0.45 * e_out(clamp((t - LG) / 0.12)) : 0.12 + 0.06 * Math.sin(t * 9), brow: -1, lid: 0.15, ears: 1, blinks: false, lean: 0.35 * lg,
      arms: c => { if (lg <= 0) return; for (const s of ['L', 'R']) c.add('bip_upperarm_' + s, qAxis(V(1, 0, 0), -1.2 * lg)); } };
    o.walk = RUN;
    pose(FX, t, o);
    const fz = FX.root.position.z;
    const K = [
      { t: 41.24, p: V(-4.75, 1.35, 7.2), l: V(-5.0, 1.4, 1.5), f: 54 },
      { t: 42.0, p: () => V(-4.7, 1.2, smin(fz + 4.2, 12.4)), l: () => V(-5.0, 1.6, fz + 0.2).lerp(head(FX), 0.35), f: 52 },
      { t: 43.0, p: () => V(-4.65, 1.15, smin(fz + 2.4, 13.4)), l: () => V(-5.0, 1.6, fz + 0.2).lerp(head(FX), 0.35), f: 54 },
      { t: 43.60, p: V(-4.6, 1.2, 13.6), l: () => V(-5.0, 1.7, fz + 0.2).lerp(head(FX), 0.35), f: 58 }];
    const r = path(t, K, { v0: true, v1: true });
    r.shake = impact(t, LG + 0.1, 0.035, 6);
    r.whip = whip5(t, 41.24, 43.60, 1, -1, 0.3, 0.26);
    r.ap = 0.0012; r.mbk = 1.3;
    r.light = () => { const fp = FX.root.position; hall(V(-5, 3, fp.z + 1)); L.spot(L.key, V(-4.1, 3.3, fp.z + 2.4), chest(FX), 36, 0xffd9b0, 0.55); L.spot(L.rim, V(-5.8, 3.2, fp.z - 2.4), head(FX), 48, 0xa35cff); L.fill.position.set(-4.6, 1.0, fp.z + 1.6); L.fill.intensity = 1.1; };
    r.pre = () => GL.set(FX, r.pos, 0.85, 0.045);
    return r;
  } });

  // ===== 14) 48,72 – 52,30 "dando vida aos robos originais no famoso minigame de FNAF 2.": match-cut da mascara 8-bit pro rosto
  // do Freddy — os olhos acendem (48,8); PULL-OUT longo revela Bonnie e Chica no palco (49,34) acordando um a um
  SH.push({ a: 48.72, b: 52.30, name: 'palco', vis: ['freddy', 'bonnie', 'chica'], seen: { freddy: [48.72, 52.3], bonnie: [50.9, 52.3], chica: [50.9, 52.3] }, noMove: 1, fn: (t) => {
    const K = [
      { t: 48.72, p: () => head(FR).add(V(0.0, 0.26, 1.0)), l: () => head(FR).add(V(0, 0.2, 0)), f: 38 },
      { t: 49.25, p: V(0.2, 2.25, -8.4), l: () => head(FR).add(V(0, -0.35, 0)), f: 46 },
      { t: 50.6, p: V(0.35, 2.25, -5.7), l: V(0.08, 1.8, -10.9), f: 58 },
      { t: 52.30, p: V(0.25, 2.0, -4.45), l: V(0.08, 1.75, -10.9), f: 64 }];
    const r = path(t, K, { v1: true });
    const wake = (t0) => e_io(clamp((t - t0) / 0.45));
    const lk = (c, t0) => ({ look: V(c.x, 2.4, -6.0).lerp(r.pos.clone().setY(Math.max(r.pos.y, 2.6)), wake(t0)), lookW: mix(0.2, 0.85, wake(t0)), brow: mix(0, -0.45, wake(t0)), lid: mix(0.35, 0.18, wake(t0)), headTilt: mix(-0.12, 0.04, wake(t0)) });
    pose(FR, t, Object.assign({ pos: pF, yaw: 0 }, lk(pF, 48.72)));
    pose(BO, t - 2.6, { pos: pB, yaw: 0.22, look: V(-1.6, 1.9, -6.0).lerp(V(-0.9, 2.25, -6.0), wake(49.5)), lookW: mix(0.2, 0.85, wake(49.5)), brow: mix(0, -0.45, wake(49.5)), lid: mix(0.35, 0.18, wake(49.5)), headTilt: mix(-0.12, 0.04, wake(49.5)) });
    pose(CH, t, Object.assign({ pos: pC, yaw: -0.22 }, lk(pC, 49.9)));
    const up = 0.3 + 0.7 * smooth((t - 48.9) / 0.8);
    r.ap = 0.0012; r.light = () => stageLight(up);
    r.fx = g => { g.uFlash.value = 0.25 * (1 - smooth((t - 48.72) / 0.2)); };
    r.pre = () => { GL.set(FR, r.pos, 0.9 * wake(48.75), 0.05); GL.set(BO, r.pos, 0.8 * wake(49.5), 0.05); GL.set(CH, r.pos, 0.8 * wake(49.9), 0.05); };
    return r;
  } });
  return SH;
}
