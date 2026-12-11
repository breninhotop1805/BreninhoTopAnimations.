// Video 4 — trecho no FNaF 1 (mapa antigo da pizzaria, escala 1,3): "ela deu vida aos animatronics originais do primeiro jogo".
// Palco: Freddy z -10,86 (tampo 0,73), Bonnie x -1,8, Chica x 1,95. Salao: mesas em x≈-4,4 / 0 / 4,5 (z -7,6..-4,5 e -2,6..0,6).
import * as THREE from 'three';
import { clamp, mix, e_io, smooth } from '../core.js';
import { pose } from '../anim.js';
import { V, head } from '../v2/common.js';
import { hand } from '../v2/cam2.js';

function glints(scene, col) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const tex = new THREE.CanvasTexture(cv);
  const S = []; for (let i = 0; i < 8; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: col, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.userData.noCheck = true; s.visible = false; scene.add(s); S.push(s); }
  let n = 0;
  return { reset() { n = 0; S.forEach(s => (s.visible = false)); },
    set(c, camP, I, size = 0.05) { if (I < 0.01) return; for (const b of ['bip_eye_L', 'bip_eye_R']) { if (!c.has(b)) continue; const s = S[n++ % S.length]; const p = c.wp(b); s.position.copy(p.addScaledVector(camP.clone().sub(p).normalize(), 0.06)); s.scale.setScalar(size); s.material.opacity = I; s.visible = true; } } };
}

export async function build(ctx) {
  const { C, L, map, scene } = ctx;
  const { freddy: FR, bonnie: BO, chica: CH } = C;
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
  // 27) 40,99 – 43,09 "deu vida aos animatronics originais do primeiro": o palco do FNaF 1 no escuro; as luzes sobem e, um a um,
  //     Bonnie, Freddy e Chica "acordam" (cabeca vira pra lente, brilho no olho) — travelling lateral + push-in
  SH.push({ a: 40.99, b: 43.09, name: 'originais', vis: ['freddy', 'bonnie', 'chica'], seen: { bonnie: [40.99, 41.8], freddy: [40.99, 43.09], chica: [42.25, 43.09] }, noMove: 1, fn: (t) => {
    const u = (t - 40.99) / 2.1, k = 0.85 * u + 0.15 * smooth(u);
    const r = { pos: V(mix(-2.2, 2.2, k), mix(1.85, 2.0, k), mix(-5.2, -5.8, k)).add(hand(t, 0.8, 31)), tgt: V(mix(-1.5, 1.6, k), 1.9, -10.95), fov: 52 };
    const wake = (t0) => e_io((t - t0) / 0.45);
    const lk = (c, t0) => ({ look: V(c.x, 1.6, -6.0).lerp(r.pos, wake(t0)), lookW: mix(0.2, 0.95, wake(t0)), brow: mix(0, -0.45, wake(t0)), lid: mix(0.35, 0.18, wake(t0)), headTilt: mix(-0.12, 0.04, wake(t0)) });
    pose(BO, t, Object.assign({ pos: pB, yaw: 0.22 }, lk(pB, 41.35)));
    pose(FR, t, Object.assign({ pos: pF, yaw: 0 }, lk(pF, 41.8)));
    pose(CH, t, Object.assign({ pos: pC, yaw: -0.22 }, lk(pC, 42.25)));
    const up = 0.35 + 0.65 * smooth((t - 41.05) / 0.6);
    r.ap = 0.0012; r.light = () => stageLight(up);
    r.pre = () => { GL.set(BO, r.pos, 0.8 * wake(41.35), 0.05); GL.set(FR, r.pos, 0.8 * wake(41.8), 0.05); GL.set(CH, r.pos, 0.8 * wake(42.25), 0.05); };
    return r;
  } });
  // 28) 43,09 – 44,13 "jogo. e ela": salao VAZIO do FNaF 1 (a cartela com a LOGO do FNaF 1 entra na pos-producao) — push lento
  SH.push({ a: 43.09, b: 44.13, name: 'cartela1', vis: [], noMove: 1, fn: (t) => {
    const u = clamp((t - 43.09) / 1.04);
    const r = { pos: V(2.2, mix(1.6, 1.5, u), mix(1.6, 0.6, u)).add(hand(t, 0.5, 32)), tgt: V(0.6, 1.35, -9.0), fov: 56 };
    r.ap = 0.0012; r.light = () => { warm(0.12); lamps(V(0, 3, -3), 5, 5); L.spot(L.rim, V(0, 3.6, -12.9), V(0, 2.2, -10.9), 30, 0x8a63ff, 0.7); };
    return r;
  } });
  return SH;
}
