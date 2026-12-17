// Video 7 rev2 — ROCKSTAR ROW (rockstar.glb, escala 0,5): corredor de neon dos camarins. Piso y 0; trecho reto x -10..9,
// parede dos camarins z ~-16,3, parede interna z ~1,4. A PORTA DO CAMARIM DO BONNIE (prop) fica na parede interna em x 3.
// Planos: 'porta' 3,32–4,18 (Bonnie espia pela porta entreaberta, olhos acendem), 'corredor' 4,18–6,16 (corredor vazio +
// cartela SB), 'aviso' 6,16–7,66 (porta lacrada com o AVISO OFICIAL), 'some' 7,66–9,04 (Bonnie nervoso; pisca-pisca e some).
import * as THREE from 'three';
import { smooth, clamp } from '../core.js';
import { pose } from '../anim.js';
import { qAxis } from '../rig.js';
import { V, chest } from '../v2/common.js';
import { path, whip5, limbIK, rl } from './cam5.js';
import { geo } from './sbat.js';
import { cone, softTex, puffs, armTo } from './sbkit.js';
import { bonnieDoor } from './sbprops.js';

const sm = (t, a, b) => smooth(rl(t, a, b));
const shk = (a, t) => (a > 0.005 ? V(0.03 * a * Math.sin(t * 87), 0.024 * a * Math.cos(t * 73)) : undefined);

export async function build(ctx) {
  const { C, L, scene } = ctx;
  const { gbonnie: B } = C;
  const D = bonnieDoor(scene); D.g.position.set(3.0, 0, 0.87 - 1.75); D.g.rotation.y = Math.PI - 0.093; D.g.updateMatrixWorld(true);
  const DW = v => D.g.localToWorld(v.clone());   // frente pro corredor (-z)
  
  const beam = cone(scene, 0xb8a4ff, 5.5, 1.3);
  const haze = puffs(scene, 40, 0x7a5ab8);
  const eyeS = [0, 1].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex(), color: 0xff4fd8, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.userData.noCheck = true; s.visible = false; scene.add(s); return s; });
  const eyes = (I, t) => ['bip_eye_L', 'bip_eye_R'].forEach((b, i) => { const s = eyeS[i]; if (I <= 0.01) { s.visible = false; return; } s.visible = true;
    const fw = V(0, 0, 1).applyQuaternion(B.bones['bip_head'].getWorldQuaternion(new THREE.Quaternion())); s.position.copy(B.wp(b)).addScaledVector(fw, 0.06);
    s.scale.setScalar(0.16 * I * (0.92 + 0.08 * Math.sin(t * 37 + i))); s.material.opacity = Math.min(1, I); });
  ctx.extraReset = () => { beam.off(); haze.off(); eyeS.forEach(s => (s.visible = false)); D.open(0); D.sealed(false); };
  ctx.checkAllow = (n, o) => !!(o && o.userData && o.userData.noCheck);
  const SH = [];
  const amb = (k = 1) => {
    L.pt(2, V(0.5, 2.6, -1.2), 6 * k, 0x7a5bff, 7);
    L.hemi.intensity = 0.34 * k; L.hemi.color.set(0x8a5ad8); L.hemi.groundColor.set(0x14061c);
    L.pt(3, V(12, 3.6, -6), 16 * k, 0xff3fc8, 14); L.pt(4, V(6, 3.6, -10), 16 * k, 0x9a5bff, 14);
    L.pt(5, V(-4, 3.6, -9), 16 * k, 0x38d8ff, 14); L.pt(6, V(-14, 3.4, -10), 18 * k, 0xff4fc8, 16); L.pt(7, V(-26, 3.2, -8), 18 * k, 0xff8a3a, 18);
  };
  // luz da porta (neon azul/rosa batendo na frente) — comum
  const doorLight = (k = 1) => { L.pt(0, DW(V(0, 4.3, 0.7)), 9 * k, 0x38d8ff, 6); L.pt(1, DW(V(1.6, 4.4, 0.5)), 4 * k, 0xff3fc8, 5); };

  // ===== 4) 3,32 – 4,18 "…até hoje?" — porta entreaberta, Bonnie espia de dentro, contraluz roxa; olhos acendem; push rapido
  {
    const BP = DW(V(0.05, 0, -0.85)), EDGE = DW(V(0.93, 2.05, 0.02));
    const KC = [
      { t: 3.32, p: DW(V(1.7, 1.9, 5.2)), l: DW(V(0.2, 2.45, -0.5)), f: 44 },
      { t: 4.18, p: DW(V(0.95, 2.55, 2.7)), l: DW(V(0.3, 2.75, -0.4)), f: 40 }];
    SH.push({ name: 'porta', a: 3.32, b: 4.181, vis: ['gbonnie'], seen: { gbonnie: [3.32, 4.18] },
      fn(t) {
        const cam = path(t, KC, { v1: true });
        const op = 0.75 + 0.35 * sm(t, 3.35, 3.7); D.open(op); D.sealed(false);
        const lean = sm(t, 3.38, 3.72);
        pose(B, t, { pos: BP.clone().lerp(DW(V(0.32, 0, -0.5)), lean), yaw: Math.PI - 0.093 - 0.3, crouch: 0.08, lean: 0.12 * lean,
          look: cam.pos.clone().add(V(0, 0.2, 0)), lookW: 0.95 * sm(t, 3.5, 3.75), headTilt: -0.3 * lean, expr: -0.2, breathe: 1.5,
          arms: cc => { const g = geo(cc), h = cc.height, Sy = g.Sy;   // mao esquerda agarrada no batente
            armTo(cc, 'L', EDGE, V(0.6, -0.4, -0.5).normalize());
            limbIK(cc, 'bip_upperarm_R', 'bip_lowerarm_R', 'bip_hand_R', V(g.sxR * 0.15 * h, Sy - 0.3 * h, 0.06 * h), V(g.sxR * 0.6, -0.6, -0.4).normalize()); },
          hands: { L: { curl: 0.7 }, R: { curl: 0.85 } } });
        B.add('bip_spine', qAxis(V(0, 0, 1), -0.16 * lean));
        eyes(sm(t, 3.78, 3.9) * 1.1, t);
        haze.set(t, 0, DW(V(0.3, 0.4, -0.8)), { r: 1.6, rise: 0.4, size: 2.2, op: 0.12, life: 5 });
        const wh = whip5(t, 3.32, 4.181, -1, 0, 0.26, 0.2, 0.55);
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, whip: wh, mbk: 1.2, dust: 0.4, shaft: 0,
          light: () => { amb(0.55); doorLight(1);
            const c = chest(B); L.spot(L.rim, DW(V(-0.4, 3.9, -1.5)), c, 140, 0x9a5bff, 0.7); L.rim.distance = 6; L.pt(2, DW(V(0.55, 1.9, -1.4)), 3, 0xffd9a0, 3);           // contraluz roxa de dentro
            L.spot(L.key, V(0.0, 3.6, -2.8), c, 34, 0xd8e4ff, 0.32); L.key.distance = 10; L.key.penumbra = 0.6;
            L.ac(0, V(5.5, 2.0, -1.5), c, 20, 0xff3fc8, 0.4); L.acc[0].distance = 8; },
          fx: g => { g.uVig.value = 0.5; g.uFlash.value = 0.9 * sm(t, 4.08, 4.181) + 0.5 * (1 - sm(t, 3.32, 3.42)); } };
      } });
  }

  // ===== 5) 4,18 – 6,16 "Durante o jogo base de Security Breach…" — corredor vazio de neon; travelling rasante + cartela SB
  {
    const KC = [
      { t: 4.18, p: V(11.3, 0.55, -3.8), l: V(3, 0.95, -9.8), f: 58 },
      { t: 5.2, p: V(7.5, 0.75, -6.6), l: V(-4, 1.6, -11.0), f: 54 },
      { t: 6.16, p: V(1.5, 1.35, -7.8), l: V(-12, 2.2, -12.0), f: 50 }];
    SH.push({ name: 'corredor', a: 4.181, b: 6.161, vis: [], seen: {},
      fn(t) {
        const cam = path(t, KC, { v0: true, v1: true }); D.open(0); D.sealed(true);
        const wh = whip5(t, 4.181, 6.161, 0, 1, 0.3, 0.22, 0.5);
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, whip: wh, roll: -0.06 + 0.08 * sm(t, 4.2, 6.1), mbk: 1.3, dust: 0.6, shaft: 0,
          light: () => { amb(1.3); doorLight(0.8); L.spot(L.key, V(2, 5.5, -8), V(-6, 0, -10), 60, 0xc8a0ff, 0.5); L.key.distance = 22;
            L.spot(L.rim, V(-10, 5, -6), V(-14, 0, -14), 90, 0xff3fc8, 0.5); L.rim.distance = 20;
            L.ac(0, V(10, 4, -12), V(6, 0, -8), 40, 0x38d8ff, 0.5); L.acc[0].distance = 14; },
          fx: g => { g.uFlash.value = 0.75 * (1 - sm(t, 4.181, 4.5)); g.uVig.value = 0.4; } };
      } });
  }

  // ===== 6) 6,16 – 7,66 "…a desculpa oficial da empresa…" — porta lacrada: fita + AVISO OFICIAL; arco + push no papel
  {
    const NOTE = DW(V(0, 2.0, 0.06));
    const KC = [
      { t: 6.16, p: DW(V(-4.2, 3.0, 5.0)), l: DW(V(0, 2.6, 0)), f: 46 },
      { t: 6.95, p: DW(V(-1.6, 2.4, 3.6)), l: DW(V(-0.2, 2.2, 0)), f: 40 },
      { t: 7.66, p: DW(V(0.2, 2.05, 1.55)), l: NOTE, f: 34 }];
    SH.push({ name: 'aviso', a: 6.161, b: 7.661, vis: [], seen: {},
      fn(t) {
        const cam = path(t, KC, { v0: true }); D.open(0); D.sealed(true);
        const wh = whip5(t, 6.161, 7.661, 1, -1, 0.28, 0.22, 0.5);
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, whip: wh, mbk: 1.1, dust: 0.4, shaft: 0,
          light: () => { amb(0.8); doorLight(1.1);
            L.spot(L.key, DW(V(2.0, 4.6, 3.2)), NOTE, 22, 0xfff2dc, 0.35); L.key.distance = 10; L.key.penumbra = 0.5;
            L.spot(L.rim, DW(V(-3.5, 4.5, 3.8)), DW(V(0, 1.5, 0)), 50, 0x38d8ff, 0.5); L.rim.distance = 12; },
          fx: g => { g.uVig.value = 0.45; } };
      } });
  }

  // ===== 7) 7,66 – 9,04 "…ele simplesmente sumiu…" — Bonnie diante da propria porta lacrada, nervoso; pisca-pisca e SOME (8,56)
  {
    const BP = DW(V(0.9, 0, 1.0));
    const blk = t => (t > 8.3 && t < 8.36) || (t > 8.44 && t < 8.49) || (t > 8.53 && t < 8.68) ? 1 : 0;
    const KC = [
      { t: 7.66, p: DW(V(3.6, 1.6, 4.4)), l: DW(V(0.9, 2.2, 0.9)), f: 42 },
      { t: 8.4, p: DW(V(2.4, 1.9, 5.0)), l: DW(V(0.8, 2.3, 0.9)), f: 40 },
      { t: 9.04, p: DW(V(1.0, 2.1, 5.2)), l: DW(V(0.3, 2.0, 0.2)), f: 40 }];
    SH.push({ name: 'some', a: 7.661, b: 9.041, vis: ['gbonnie'], seen: { gbonnie: [7.66, 8.3] },
      fn(t) {
        const cam = path(t, KC); D.open(0); D.sealed(true);
        const side = Math.sin((t - 7.7) * 4.2) * sm(t, 7.7, 7.9);
        const back = sm(t, 7.95, 8.25);
        pose(B, t, { pos: BP.clone().add(V(0, 0, -0.25 * back)), yaw: Math.PI - 0.093 - 0.5 - 0.15 * side, crouch: 0.1 + 0.08 * back, lean: 0.12,
          look: cam.pos.clone().add(V(2.2 * side, 0.3, 0)), lookW: 0.9, headTilt: 0.15 * side, expr: -0.8, breathe: 3.2,
          arms: cc => { const g = geo(cc), h = cc.height, Sy = g.Sy;   // maos juntas no peito, apertando (nervoso)
            const w = 0.02 * Math.sin(t * 15);
            limbIK(cc, 'bip_upperarm_L', 'bip_lowerarm_L', 'bip_hand_L', V(g.sxL * (0.02 + w) * h, Sy - 0.02 * h, 0.15 * h), V(g.sxL * 0.7, -0.6, -0.2).normalize());
            limbIK(cc, 'bip_upperarm_R', 'bip_lowerarm_R', 'bip_hand_R', V(g.sxR * (0.01 - w) * h, Sy - 0.06 * h, 0.16 * h), V(g.sxR * 0.7, -0.6, -0.2).normalize()); },
          hands: { L: { curl: 0.9 }, R: { curl: 0.9 } } });
        if (t >= 8.56) B.root.visible = false;
        eyes(t < 8.56 ? 0.5 * blk(t) : 0, t);
        const k = 1 - 0.9 * blk(t);
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, whip: whip5(t, 7.661, 9.041, -1, 0, 0.26, 0.2, 0.5), mbk: 1.0, dust: 0.4, shaft: 0, shake: shk(blk(t) * 0.6, t),
          light: () => { amb(0.7 * k); doorLight(k);
            const c = V(BP.x, 2.2, BP.z); L.spot(L.key, DW(V(3.5, 4.8, 4.6)), c, 70 * k, 0xe0e8ff, 0.35); L.key.distance = 12; L.key.penumbra = 0.5;
            L.spot(L.rim, DW(V(-0.5, 4.2, 0.3)), c, 110 * k, 0x9a5bff, 0.5); L.rim.distance = 10;
            L.ac(0, DW(V(-1, 2, 5)), c, 25 * k, 0xff3fc8, 0.4); L.acc[0].distance = 9; },
          fx: g => { g.uFade.value = 0.85 * blk(t) + sm(t, 8.88, 9.04); g.uVig.value = 0.5; g.uStatic.value = 0.4 * blk(t); } };
      } });
  }
  return SH;
}
