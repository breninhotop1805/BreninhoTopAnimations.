// Video 7 rev2 — ATRIO do Mega Pizzaplex (atrium.glb, escala 0,5). Palco 7,5 (x -14..-4, z 212,5..224,5), elevador redondo
// centro (-8,75, 217,75) r 2,85, piso do atrio 6,9. Planos: 'intro' 0–1,34 (Bonnie sobe tocando a guitarra azul),
// 'esconde' 1,34–2,12 (luz cai, ele se agacha e desce), 'espia' 2,12–3,32 (atras dos baloes; grua revela o atrio),
// 'corre' 9,04–10,62 (Monty correndo entre baloes), 'chega' 10,62–11,86 (pula no palco, ajeita o oculos, abre os bracos),
// 'palco' 42,91–45,33 (Monty sobe no elevador no lugar do Bonnie + banda).
import * as THREE from 'three';
import { clamp, smooth, e_out, e_io } from '../core.js';
import { pose, planWalk } from '../anim.js';
import { qAxis } from '../rig.js';
import { V, chest } from '../v2/common.js';
import { path, whip5, limbIK, rl, toLocal } from './cam5.js';
import { cone, confetti, puffs, liftDisk, guitar, wearGuitar, balloons, armTo } from './sbkit.js';

const sm = (t, a, b) => smooth(rl(t, a, b));
const shk = (a, t) => (a > 0.005 ? V(0.035 * a * Math.sin(t * 87), 0.028 * a * Math.cos(t * 73)) : undefined);
const X = V(1, 0, 0);
// trilha de alvos (espaco do personagem) por chaves [t, L, R] com transicao suave entre chaves
export function armTrack(K) {   // Hermite com tangentes de Catmull-Rom (velocidade continua nas chaves: mao sem tranco)
  const n = K.length, tan = (i, k) => { if (i === 0 || i === n - 1) return new THREE.Vector3();
    return K[i + 1][k].clone().sub(K[i - 1][k]).multiplyScalar(1 / (K[i + 1][0] - K[i - 1][0])); };
  const T = K.map((_, i) => [tan(i, 1), tan(i, 2)]);
  const herm = (a, b, ma, mb, u, h) => { const u2 = u * u, u3 = u2 * u;
    return a.clone().multiplyScalar(2 * u3 - 3 * u2 + 1).add(ma.clone().multiplyScalar((u3 - 2 * u2 + u) * h)).add(b.clone().multiplyScalar(-2 * u3 + 3 * u2)).add(mb.clone().multiplyScalar((u3 - u2) * h)); };
  return t => { if (t <= K[0][0]) return [K[0][1].clone(), K[0][2].clone()];
    for (let i = 0; i < n - 1; i++) { const a = K[i], b = K[i + 1]; if (t <= b[0]) { const h = b[0] - a[0], u = (t - a[0]) / h;
      return [herm(a[1], b[1], T[i][0], T[i + 1][0], u, h), herm(a[2], b[2], T[i][1], T[i + 1][1], u, h)]; } }
    const z = K[n - 1]; return [z[1].clone(), z[2].clone()]; };
}
export const geo = c => { const sL = c.cp('bip_upperarm_L'), sR = c.cp('bip_upperarm_R'); return { sxL: Math.sign(sL.x) || 1, sxR: Math.sign(sR.x) || -1, Sy: sL.y, Hy: c.cp('bip_head').y, w: Math.abs(sL.x) }; };
export const armsIK = (tr, poleK = 1) => cc => { const [tL, tR] = tr; const g = geo(cc);
  limbIK(cc, 'bip_upperarm_L', 'bip_lowerarm_L', 'bip_hand_L', tL, V(g.sxL * 0.5, -0.5 * poleK, -0.7).normalize());
  limbIK(cc, 'bip_upperarm_R', 'bip_lowerarm_R', 'bip_hand_R', tR, V(g.sxR * 0.5, -0.5 * poleK, -0.7).normalize()); };

export async function build(ctx) {
  const { C, L, scene } = ctx; if (C.monty) C.monty.maxDown = 0.05;
  const { gbonnie: B, monty: M, gfreddy: F, gchica: CH, roxy: R } = C;
  const CX = -8.75, CZ = 217.75, TOP = 7.5, FLOOR = 6.9;
  const LC = V(CX, TOP, CZ);
  const lift = liftDisk(scene, 2.83);
  const cones = [0xff4fc8, 0x38d8ff, 0x9a5bff, 0xfff1dc, 0xff4fc8, 0x38d8ff].map(c => cone(scene, c, 11, 1.5));
  const conf = confetti(scene, 420);
  const smoke = puffs(scene, 70, 0x9c7ad8);
  const G = guitar(scene, 1.6);
  // baloes: corredor de cachos na area de premios (por onde o Monty corre) + cacho grande onde o Bonnie se esconde
  const BAL = [];
  for (let i = 0; i < 6; i++) { BAL.push(balloons(scene, V(-7.35, FLOOR, 187.5 + i * 2.6), 11, 0.34, 3 + i, 3.0)); BAL.push(balloons(scene, V(-3.55, FLOOR, 188.8 + i * 2.6), 11, 0.34, 11 + i, 3.0)); }
  const HIDE = V(-11.2, FLOOR, 203.6);
  BAL.push(balloons(scene, HIDE, 22, 0.42, 41, 3.3), balloons(scene, HIDE.clone().add(V(-1.0, 0, 0.5)), 16, 0.4, 43, 2.6));
  const balT = (t, w = 0) => BAL.forEach(b => b.update(t, w));
  ctx.extraReset = () => { lift.off(); cones.forEach(c => c.off()); conf.off(); smoke.off(); G.off(); };
  ctx.checkAllow = (n, o) => !!(o && o.userData && o.userData.noCheck);
  const SH = [];
  const stageLights = (t, k = 1, who = LC) => {
    L.hemi.intensity = 0.26 * k; L.hemi.color.set(0x8a6ad8); L.hemi.groundColor.set(0x1a0a20);
    const c = who.clone().add(V(0, 1.7, 0));
    L.spot(L.key, V(CX + 3, 15, 207.5), c, 65 * k, 0xf4f0ff, 0.18); L.key.distance = 24; L.key.penumbra = 0.5;
    L.spot(L.rim, V(CX - 1.5, 14.5, 225.5), c, 140 * k, 0xff3fc8, 0.35); L.rim.distance = 22;
    L.ac(0, V(CX - 6, 12, 210), c.clone().add(V(Math.sin(t * 1.3) * 1.2, 0, 0)), 80 * k, 0x34d8ff, 0.3);
    L.ac(1, V(CX + 6, 12, 210), c.clone().add(V(Math.sin(t * 1.1 + 2) * 1.2, 0, 0)), 80 * k, 0xa05bff, 0.3);
    L.acc.forEach(l => (l.distance = 24));
    L.pt(0, V(CX, TOP + 1.6, CZ - 3.8), 6 * k, 0xff7ad8, 6);
    L.pt(1, V(CX, FLOOR + 1.4, 207), 16 * k, 0xffd2a0, 14);
    L.pt(2, V(CX - 7, 9, 214), 14 * k, 0x38d8ff, 12); L.pt(3, V(CX + 7, 9, 214), 14 * k, 0xff4fc8, 12);
    L.pt(4, V(CX, 13, 200), 30 * k, 0xc8a0ff, 30);
    L.pt(5, V(-20, 12, 185), 25 * k, 0xff8ad8, 30); L.pt(6, V(5, 12, 185), 25 * k, 0x7ac8ff, 30);
    const sw = [[-4.5, 0.9], [-2, 1.4], [2, 1.2], [4.5, 0.8], [-6, 1.7], [6, 1.5]];
    cones.forEach((cn, i) => { const [dx, sp] = sw[i]; const o = V(CX + dx, 15.2, 214.5 + (i % 2) * 1.5); const tg = c.clone().add(V(Math.sin(t * sp + i * 1.7) * 2.2, -1.2 + 0.6 * Math.sin(t * 0.9 + i), Math.cos(t * sp * 0.8 + i) * 1.2));
      cn.set(o, tg, 0.06 * k * (i === 3 ? 0.7 : 1)); });
  };
  // mao no braco/palheta da guitarra (alvos em mundo, calculados depois do corpo posado)
  const play = (t, o) => cc => { const w = wearGuitar(cc, G, o); const h = cc.height;
    let Rw = w.R; if (o.wind) Rw = Rw.clone().add(w.up.clone().multiplyScalar(0.42 * h * o.wind)).add(w.fwd.clone().multiplyScalar(0.12 * h * o.wind)).add(w.left.clone().multiplyScalar(-0.12 * h * o.wind));
    if (o.blendR) Rw = cc.wp('bip_hand_R').clone().lerp(Rw, o.blendR);
    armTo(cc, 'L', w.L, V(0.6, -0.5, -0.4).normalize()); armTo(cc, 'R', Rw, V(-0.7, -0.5, -0.3).normalize()); };

  // ===== 1) 0,00 – 1,34 "O Glamrock Bonnie realmente…" — sobe no elevador ja tocando; acorde + pulo no "Bonnie" (0,64)
  {
    const liftY = t => TOP - 1.5 * (1 - e_out(clamp(t / 0.6)));
    const KC = [
      { t: 0.0, p: V(CX + 3.0, 10.9, 210.9), l: V(CX, 9.4, CZ), f: 42 },
      { t: 0.66, p: V(CX - 0.6, 9.5, 212.2), l: V(CX, 9.7, CZ), f: 41 },
      { t: 1.34, p: V(CX - 2.3, 8.5, 213.7), l: V(CX, 9.85, CZ), f: 43 }];
    SH.push({ name: 'intro', a: 0, b: 1.341, vis: ['gbonnie'], seen: { gbonnie: [0, 1.34] },
      fn(t) {
        const y = liftY(t); lift.set(LC, y); balT(t);
        const cam = path(t, KC, { v1: true });
        const wind = sm(t, 0.4, 0.56) * (1 - sm(t, 0.62, 0.7));            // braco sobe (moinho) e desce no acorde
        const hop = Math.max(0, Math.sin(Math.PI * clamp((t - 0.64) / 0.34)));
        const pre = Math.sin(Math.PI * clamp((t - 0.46) / 0.2));
        const land = Math.sin(Math.PI * clamp((t - 0.96) / 0.26));
        pose(B, t, { pos: V(CX, y + 0.32 * hop, CZ), yaw: Math.PI + 0.22 * Math.sin(t * 2.2) - 0.1, crouch: 0.16 * pre + 0.14 * land + 0.04 * Math.sin(t * 14) ** 2,
          lean: 0.06 - 0.16 * hop + 0.1 * land, look: cam.pos.clone().add(V(0, 0.3, 0)), lookW: 0.75, headTilt: 0.14 * Math.sin(t * 7) - 0.2 * hop, expr: 1.2, breathe: 1.4, jaw: 0.35 * hop,
          arms: play(t, { t, strum: 1 - 0.7 * wind, rate: 16, fret: 0.35 + 0.15 * Math.sin(t * 3), wind, tilt: 0.45 + 0.15 * hop }),
          hands: { L: { curl: 0.75 }, R: { curl: 0.85 } } });
        G.vibrate(t, 1);
        conf.set(t, 0.64, V(CX, 12.4, CZ - 1.6), 8, 4.5, 0.4);
        smoke.set(t, -3, V(CX, y - 0.1, CZ), { r: 2.6, rise: 2.4, size: 2.4, op: 0.12, life: 3 });
        const wh = whip5(t, 0, 1.341, 0, 1, 0.3, 0.22, 0.6);
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, whip: wh, mbk: 1.2, dust: 0, shaft: 0, shake: shk(0.5 * Math.exp(-(((t - 0.66) / 0.05) ** 2)), t),
          light: () => stageLights(t, 1.15 + 0.3 * Math.exp(-(((t - 0.66) / 0.08) ** 2)), V(CX, y, CZ)),
          fx: g => { g.uFlash.value = 0.16 * Math.exp(-(((t - 0.65) / 0.05) ** 2)); g.uVig.value = 0.28; } };
      } });
  }

  // ===== 2) 1,34 – 2,12 "…está escondido…" — o show apaga; sobra um foco frio; ele se agacha e afunda com o elevador
  {
    const liftY = t => TOP - 1.7 * e_io(clamp((t - 1.5) / 0.62));
    const KC = [
      { t: 1.34, p: V(CX - 3.3, TOP + 0.75, CZ - 3.6), l: V(CX, TOP + 1.9, CZ), f: 40 },
      { t: 2.12, p: V(CX - 2.5, TOP + 1.25, CZ - 3.0), l: V(CX, TOP + 0.95, CZ), f: 36 }];
    SH.push({ name: 'esconde', a: 1.34, b: 2.121, vis: ['gbonnie'], seen: { gbonnie: [1.34, 2.0] },
      fn(t) {
        const y = liftY(t); lift.set(LC, y); balT(t);
        const cam = path(t, KC, { v0: true });
        const dn = sm(t, 1.36, 1.6), side = Math.sin((t - 1.55) * 7.5) * sm(t, 1.5, 1.65);
        pose(B, t, { pos: V(CX, y, CZ), yaw: Math.PI - 0.55 + 0.25 * side, crouch: 0.32 * dn, lean: 0.22 * dn, look: V(CX - 3 * side - 1, TOP + 2.2, CZ - 4), lookW: 0.9, headTilt: 0.15 * side, expr: -0.6 * dn, breathe: 2.2,
          arms: play(t, { t, strum: 0.0, fret: 0.3, tilt: 0.5, out: 1.05 }), hands: { L: { curl: 0.8 }, R: { curl: 0.9 } } });
        const wh = whip5(t, 1.34, 2.121, 1, 0, 0.26, 0.2, 0.6);
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, whip: wh, mbk: 1.1, dust: 0, shaft: 0,
          light: () => { stageLights(t, 0.25 * (1 - dn) + 0.04, V(CX, y, CZ));
            L.spot(L.key, V(CX + 0.5, 15, CZ - 1), V(CX, y + 1.2, CZ), 120, 0xbcd4ff, 0.12); L.key.penumbra = 0.35; L.key.distance = 20;
            L.spot(L.rim, V(CX - 2, 14, CZ + 5), V(CX, y + 2, CZ), 60, 0x7a5bff, 0.3); },
          fx: g => { g.uFade.value = sm(t, 1.96, 2.12); g.uVig.value = 0.5; } };
      } });
  }

  // ===== 3) 2,12 – 3,32 "…dentro do Pizzaplex…" — atras do cacho de baloes; grua sobe e revela o atrio aceso
  {
    const BP = HIDE.clone().add(V(0.55, 0, -1.2));
    const KC = [
      { t: 2.12, p: V(-11.1, 9.15, 206.6), l: V(-10.35, 9.4, 202.4), f: 42 },
      { t: 2.8, p: V(-8.7, 10.5, 205.4), l: V(-10.2, 9.5, 202.4), f: 44 },
      { t: 3.32, p: V(-9.4, 13.2, 208.2), l: V(-10.6, 8.4, 195.5), f: 54 }];
    SH.push({ name: 'espia', a: 2.12, b: 3.321, vis: ['gbonnie'], seen: { gbonnie: [2.12, 3.32] },
      fn(t) {
        balT(t, 0.03); lift.set(LC, TOP);
        const cam = path(t, KC, { v1: true });
        const peek = sm(t, 2.25, 2.6), back = sm(t, 3.0, 3.3);
        pose(B, t, { pos: BP.clone().add(V(0.5 * peek - 0.2 * back, 0, 0)), yaw: -0.1, crouch: 0.2 + 0.06 * back, lean: 0.08,
          look: V(-6.5, 9.6, 214).lerp(cam.pos, 0.8 * sm(t, 2.6, 2.85) * (1 - back)), lookW: 0.9, headTilt: -0.3 * peek + 0.25 * back, expr: 0.2, breathe: 2,
          arms: cc => { const g = geo(cc), Sy = g.Sy, h = cc.height;   // segura os baloes com a mao esquerda, direita no peito
            const tl = V(g.sxL * 0.07 * h, Sy + 0.03 * h, 0.17 * h), tr = V(g.sxR * 0.03 * h, Sy - 0.02 * h, 0.19 * h);
            limbIK(cc, 'bip_upperarm_L', 'bip_lowerarm_L', 'bip_hand_L', tl, V(g.sxL * 0.6, -0.5, -0.5).normalize());
            limbIK(cc, 'bip_upperarm_R', 'bip_lowerarm_R', 'bip_hand_R', tr, V(g.sxR * 0.6, -0.6, -0.3).normalize()); },
          hands: { L: { curl: 0.9 }, R: { curl: 0.9 } } });
        B.add('bip_spine', qAxis(V(0, 0, 1), -0.16 * peek * (1 - back)));
        const wh = whip5(t, 2.12, 3.321, 0, -1, 0.3, 0.22, 0.6);
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, whip: wh, mbk: 1.1, dust: 0.3, shaft: 0,
          light: () => { stageLights(t, 1.0, LC);
            const c = chest(B); L.spot(L.key, V(-6.5, 13, 198.5), c, 55, 0xffe2f2, 0.3); L.key.distance = 18;
            L.spot(L.rim, V(-11, 12.5, 210), c, 120, 0x38d8ff, 0.35); L.rim.distance = 18; L.pt(1, V(-9.5, 8.8, 201), 10, 0xff9ad8, 8); },
          fx: g => { g.uFade.value = 1 - sm(t, 2.12, 2.3); g.uVig.value = 0.3; } };
      } });
  }

  // ===== 8) 9,04 – 10,62 "…e precisou ser substituído pelo Monty…" — Monty corre entre os baloes, camera recua na frente
  {
    const P0 = V(-5.45, FLOOR, 186.0), P1 = V(-5.45, FLOOR, 204.5);
    const W = planWalk(M, { p0: P0, p1: P1, t0: 8.7, t1: 11.0, run: true, step: 1.35, ramp: 0.15, lift: 0.2 });
    const KC = [
      { t: 9.04, p: V(-4.6, 7.9, 194.0), l: V(-5.45, 8.6, 188.5), f: 40 },
      { t: 9.8, p: V(-6.3, 8.1, 199.8), l: V(-5.45, 8.9, 194.5), f: 38 },
      { t: 10.62, p: V(-4.3, 8.3, 205.8), l: V(-5.45, 9.2, 200.6), f: 36 }];
    SH.push({ name: 'corre', a: 9.04, b: 10.621, vis: ['monty'], seen: { monty: [9.04, 10.62] },
      fn(t) {
        balT(t, 0.08); lift.set(LC, TOP);
        const cam = path(t, KC, { v0: true, v1: true });
        pose(M, t, { walk: W, look: cam.pos.clone().add(V(0, 0.5, 0)), lookW: 0.55, expr: 1.3, lean: 0.14, jaw: 0.2, hands: { L: { curl: 0.85 }, R: { curl: 0.85 } } });
        const wh = whip5(t, 9.04, 10.621, 0, 1, 0.3, 0.22, 0.6);
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, whip: wh, mbk: 1.3, dust: 0.5, shaft: 0, shake: shk(0.12 * Math.abs(Math.sin(t * 9)), t),
          light: () => { L.hemi.intensity = 0.42; L.hemi.color.set(0x9a7ad8); L.hemi.groundColor.set(0x200a24);
            const c = chest(M); L.spot(L.key, V(-3.0, 14, c.z + 6), c, 90, 0xfff0e0, 0.3); L.key.distance = 22;
            L.spot(L.rim, V(-6, 13, c.z - 8), c, 140, 0x37e0ff, 0.4); L.rim.distance = 22;
            L.ac(0, V(-14, 11, 192), c, 50, 0xff3fc8, 0.35); L.ac(1, V(2, 11, 200), c, 40, 0xa05bff, 0.35); L.acc.forEach(l => (l.distance = 22));
            L.pt(0, V(-5.5, 9.5, c.z + 2), 18, 0xffc0e0, 10); L.pt(1, V(-8, 13, 175), 40, 0xc8a0ff, 34); L.pt(2, V(-20, 12, 200), 30, 0xff6ad0, 30); L.pt(3, V(4, 12, 190), 30, 0x6ac8ff, 30); L.pt(4, V(CX, 13, 214), 40, 0xff7ad8, 20); },
          fx: g => { g.uVig.value = 0.3; } };
      } });
  }

  // ===== 9) 10,62 – 11,86 "…às pressas." — pula no palco, freia, ajeita o oculos e abre os bracos pro publico
  {
    const J0 = V(CX + 1.9, FLOOR, 210.6), J1 = V(CX + 1.2, TOP, 213.9), J2 = V(CX + 0.9, TOP, 214.5);
    const KC = [
      { t: 10.62, p: V(CX + 5.8, 8.3, 207.4), l: V(CX + 1.6, 9.2, 212.4), f: 46 },
      { t: 11.2, p: V(CX + 3.6, 8.2, 210.2), l: V(CX + 1.0, 9.9, 214.2), f: 36 },
      { t: 11.86, p: V(CX + 2.6, 8.6, 210.9), l: V(CX + 0.9, 10.1, 214.5), f: 31 }];
    SH.push({ name: 'chega', a: 10.62, b: 11.861, vis: ['monty'], seen: { monty: [10.62, 11.86] },
      fn(t) {
        balT(t); lift.set(LC, TOP);
        const cam = path(t, KC, { v0: true });
        const u = clamp((t - 10.62) / 0.3), air = t < 10.92;
        const slide = e_out(clamp((t - 10.92) / 0.22));
        const p = air ? J0.clone().lerp(J1, u).add(V(0, 0.9 * Math.sin(Math.PI * u), 0)) : J1.clone().lerp(J2, slide);
        const absorb = Math.sin(Math.PI * clamp((t - 10.92) / 0.3));
        const gl = sm(t, 11.0, 11.15) * (1 - sm(t, 11.36, 11.5)), wide = sm(t, 11.45, 11.7);
        pose(M, t, { pos: p, yaw: Math.PI + 0.35 - 0.25 * wide, crouch: (air ? 0.3 * Math.sin(Math.PI * u) : 0) + 0.34 * absorb, lean: (air ? 0.25 : 0.25 * (1 - slide) - 0.15 * absorb) - 0.1 * wide,
          look: cam.pos.clone().add(V(0, 0.4, 0)), lookW: 0.8 * sm(t, 10.9, 11.1), headTilt: 0.12 * gl - 0.12 * wide, expr: 1.4, jaw: 0.4 * wide, breathe: 2,
          arms: cc => { const g = geo(cc), Sy = g.Sy, Hy = g.Hy, h = cc.height;
            const back = [V(g.sxL * 0.3 * h, Sy - 0.15 * h, -0.16 * h), V(g.sxR * 0.3 * h, Sy - 0.15 * h, -0.16 * h)];
            const brace = [V(g.sxL * 0.3 * h, Sy - 0.2 * h, 0.16 * h), V(g.sxR * 0.3 * h, Sy - 0.2 * h, 0.16 * h)];
            const glas = V(g.sxR * 0.05 * h, Hy - 0.01 * h, 0.17 * h), wideL = V(g.sxL * 0.42 * h, Sy + 0.2 * h, 0.12 * h), wideR = V(g.sxR * 0.42 * h, Sy + 0.2 * h, 0.12 * h);
            const k1 = sm(t, 10.78, 10.98);
            let tl = back[0].clone().lerp(brace[0], k1).lerp(wideL, wide), tr = back[1].clone().lerp(brace[1], k1).lerp(glas, gl).lerp(wideR, wide);
            limbIK(cc, 'bip_upperarm_L', 'bip_lowerarm_L', 'bip_hand_L', tl, V(g.sxL * 0.6, -0.5, -0.5).normalize());
            limbIK(cc, 'bip_upperarm_R', 'bip_lowerarm_R', 'bip_hand_R', tr, V(g.sxR * 0.6, -0.7 + 0.4 * gl, -0.3).normalize()); },
          hands: { L: { curl: 0.7 - 0.6 * wide, spread: wide }, R: { curl: 0.7 - 0.4 * gl - 0.3 * wide, point: 0.6 * gl, spread: wide } } });
        const wh = whip5(t, 10.62, 11.861, 1, 0, 0.26, 0.2, 0.6);
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, whip: wh, mbk: 1.2, dust: 0, shaft: 0, shake: shk(0.6 * Math.exp(-(((t - 10.93) / 0.05) ** 2)), t),
          light: () => stageLights(t, 1.0 + 0.4 * wide, V(CX + 1, TOP, 214.5)),
          fx: g => { g.uFlash.value = 0.95 * sm(t, 11.74, 11.861); g.uVig.value = 0.3; } };
      } });
  }

  // ===== 26) 42,91 – 45,33 "…roubar o lugar dele no palco principal." — Monty sobe no elevador (rima com a intro) + banda
  {
    const liftY = t => TOP - 1.6 * (1 - e_out(clamp((t - 42.91) / 0.9)));
    const KC = [
      { t: 42.91, p: V(CX - 1.6, 8.1, 212.0), l: V(CX, 9.3, CZ), f: 40 },
      { t: 44.1, p: V(CX + 1.8, 9.6, 208.6), l: V(CX, 9.8, CZ), f: 46 },
      { t: 45.33, p: V(CX + 1.2, 12.4, 202.4), l: V(CX - 0.6, 10.0, CZ), f: 56 }];
    const BAND = [[F, V(-13.3, TOP, 214.0), 0.5], [CH, V(-11.4, TOP, 221.0), 0.3], [R, V(-5.5, TOP, 214.6), -0.45]];
    SH.push({ name: 'palco', a: 42.91, b: 45.331, vis: ['monty', 'gfreddy', 'gchica', 'roxy'], seen: { monty: [42.91, 45.33], gfreddy: [44.3, 45.33], roxy: [44.3, 45.33] },
      fn(t) {
        const y = liftY(t); lift.set(LC, y); balT(t);
        const cam = path(t, KC, { v1: true });
        const up = sm(t, 43.9, 44.3), gl = sm(t, 43.35, 43.5) * (1 - sm(t, 43.7, 43.85));
        pose(M, t, { pos: V(CX, y, CZ), yaw: Math.PI + 0.12 * Math.sin(t * 1.4), crouch: 0.2 * Math.sin(Math.PI * clamp((t - 42.91) / 0.9)) + 0.03 * Math.sin(t * 9) ** 2,
          look: cam.pos, lookW: 0.8, headTilt: -0.12 * up, lean: -0.1 * up, expr: 1.4, jaw: 0.3 * up, breathe: 1.5,
          arms: cc => { const g = geo(cc), Sy = g.Sy, Hy = g.Hy, h = cc.height;
            const rest = [V(g.sxL * 0.27 * h, Sy - 0.24 * h, 0.06 * h), V(g.sxR * 0.27 * h, Sy - 0.24 * h, 0.06 * h)];
            const glas = V(g.sxR * 0.05 * h, Hy - 0.01 * h, 0.17 * h);
            const vic = [V(g.sxL * 0.3 * h, Sy + 0.32 * h, 0.08 * h), V(g.sxR * 0.3 * h, Sy + 0.32 * h, 0.08 * h)];
            const tl = rest[0].clone().lerp(vic[0], up), tr = rest[1].clone().lerp(glas, gl).lerp(vic[1], up);
            limbIK(cc, 'bip_upperarm_L', 'bip_lowerarm_L', 'bip_hand_L', tl, V(g.sxL * 0.6, -0.5, -0.5).normalize());
            limbIK(cc, 'bip_upperarm_R', 'bip_lowerarm_R', 'bip_hand_R', tr, V(g.sxR * 0.6, -0.6, -0.4).normalize()); },
          hands: { L: { curl: 0.85 }, R: { curl: 0.85 - 0.4 * gl, point: 0.6 * gl } } });
        for (const [c, p, yw] of BAND) pose(c, t, { pos: p, yaw: Math.PI + yw, look: V(CX, y + 2.2, CZ), lookW: 0.7, expr: 1.0, crouch: 0.04 * Math.sin(t * 8 + p.x) ** 2, headTilt: 0.08 * Math.sin(t * 4 + p.x) });
        conf.set(t, 43.95, V(CX, 12.6, CZ - 1.5), 9, 4.5, 0.4);
        smoke.set(t, 40, V(CX, y - 0.1, CZ), { r: 2.6, rise: 2.4, size: 2.4, op: 0.06 + 0.06 * (1 - sm(t, 43.2, 44.3)), life: 3 });
        const wh = whip5(t, 42.91, 45.331, -1, 0, 0.28, 0.2, 0.6);
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, whip: wh, mbk: 1.0, dust: 0, shaft: 0, light: () => stageLights(t, 1.1 + 0.4 * up, V(CX, y, CZ)),
          fx: g => { g.uFlash.value = 0.35 * Math.exp(-(((t - 43.95) / 0.06) ** 2)); g.uVig.value = 0.28; } };
      } });
  }
  return SH;
}
