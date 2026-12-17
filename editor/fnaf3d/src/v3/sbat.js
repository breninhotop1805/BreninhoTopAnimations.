// Video 7 — ATRIO do Mega Pizzaplex (atrium.glb, escala 0,5): palco principal com ELEVADOR redondo no centro.
// Medidas (escala 0,5): piso do atrio 6,9; palco 7,5 (x -14..-4, z 212,5..224,5); buraco do elevador centro (-8,75, 217,75),
// raio 2,85; cortina do fundo z 224,5; arco MEGA PIZZAPLEX acima (y ~11..16). Area dos premios: piso 6,9 em x -18..3, z 169..211.
// Planos: 'intro' (0–4,18: Bonnie sobe no elevador, rock, SHHH, abre os bracos, da de ombros), 'substitui' (9,04–11,86:
// Monty entra correndo e para derrapando no foco) e 'palco' (43,23–45,33: Monty sobe no elevador no lugar do Bonnie + banda).
import * as THREE from 'three';
import { clamp, smooth, e_out, e_io } from '../core.js';
import { pose, planWalk } from '../anim.js';
import { qAxis } from '../rig.js';
import { V, chest } from '../v2/common.js';
import { path, whip5, limbIK, rl, toLocal } from './cam5.js';
import { cone, confetti, puffs, liftDisk } from './sbkit.js';

const sm = (t, a, b) => smooth(rl(t, a, b));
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
  const conf = confetti(scene, 360);
  const smoke = puffs(scene, 70, 0x9c7ad8);
  ctx.extraReset = () => { lift.off(); cones.forEach(c => c.off()); conf.off(); smoke.off(); };
  ctx.checkAllow = (n, o) => { if (o && o.userData && o.userData.noCheck) return true; return false; };
  const SH = [];
  // luzes de show (comuns aos planos do palco); k = intensidade geral
  const stageLights = (t, k = 1, who = LC) => {
    L.hemi.intensity = 0.22 * k; L.hemi.color.set(0x8a6ad8); L.hemi.groundColor.set(0x1a0a20);
    const c = who.clone().add(V(0, 1.4, 0));
    L.spot(L.key, V(CX + 2.5, 14.5, 208.5), c, 50 * k, 0xf4f0ff, 0.16); L.key.distance = 22; L.key.penumbra = 0.5;
    L.spot(L.rim, V(CX - 1.5, 14, 225.5), c, 120 * k, 0xff3fc8, 0.35); L.rim.distance = 20;
    L.ac(0, V(CX - 6, 12, 211), c.clone().add(V(Math.sin(t * 1.3) * 1.2, 0, 0)), 70 * k, 0x34d8ff, 0.3);
    L.ac(1, V(CX + 6, 12, 211), c.clone().add(V(Math.sin(t * 1.1 + 2) * 1.2, 0, 0)), 70 * k, 0xa05bff, 0.3);
    L.acc.forEach(l => (l.distance = 22));
    L.pt(0, V(CX, TOP + 1.6, CZ - 3.6), 5 * k, 0xff7ad8, 6);           // ribalta rosa
    L.pt(1, V(CX, FLOOR + 1.2, 207), 12 * k, 0xffd2a0, 14);             // plateia quente (preenche o rosto)
    L.pt(2, V(CX - 7, 9, 214), 14 * k, 0x38d8ff, 12); L.pt(3, V(CX + 7, 9, 214), 14 * k, 0xff4fc8, 12);   // laterais neon
    L.pt(4, V(CX, 13, 200), 30 * k, 0xc8a0ff, 30);                      // atrio (paredes rosas acesas)
    L.pt(5, V(-20, 12, 185), 25 * k, 0xff8ad8, 30); L.pt(6, V(5, 12, 185), 25 * k, 0x7ac8ff, 30);
    const sw = [[-4.5, 0.9], [-2, 1.4], [2, 1.2], [4.5, 0.8], [-6, 1.7], [6, 1.5]];
    cones.forEach((cn, i) => { const [dx, sp] = sw[i]; const o = V(CX + dx, 15.2, 214.5 + (i % 2) * 1.5); const tg = c.clone().add(V(Math.sin(t * sp + i * 1.7) * 2.2, -1.2 + 0.6 * Math.sin(t * 0.9 + i), Math.cos(t * sp * 0.8 + i) * 1.2));
      cn.set(o, tg, 0.06 * k * (i === 3 ? 0.7 : 1)); });
  };

  // ===== 1) 0,00 – 4,18 INTRO: "O Glamrock Bonnie realmente está escondido dentro do Pizzaplex até hoje?"
  {
    const gB = geo(B); const Sy = gB.Sy, Hy = gB.Hy;
    const L_ = (x, y, z) => V(gB.sxL * x, y, z), R_ = (x, y, z) => V(gB.sxR * x, y, z);
    const AR = armTrack([
      [0.0, L_(0.46, Sy - 0.86, 0.16), R_(0.46, Sy - 0.86, 0.16)],
      [0.32, L_(0.40, Sy - 0.92, 0.04), R_(0.40, Sy - 0.95, 0.02)],               // antecipacao (encolhe)
      [0.7, L_(0.5, Sy - 0.32, 0.46), R_(0.34, Sy + 0.78, 0.28)],                 // ROCK: punho pra cima
      [1.38, L_(0.52, Sy - 0.28, 0.42), R_(0.3, Sy + 0.84, 0.34)],
      [1.78, L_(0.44, Sy - 0.72, 0.06), R_(0.06, Hy + 0.12, 0.42)],               // SHHH: dedo na boca
      [2.38, L_(0.44, Sy - 0.7, 0.08), R_(0.05, Hy + 0.14, 0.44)],
      [2.8, L_(1.0, Sy + 0.3, 0.38), R_(1.0, Sy + 0.32, 0.38)],                   // "Pizzaplex": abre os bracos
      [3.32, L_(1.02, Sy + 0.36, 0.34), R_(1.02, Sy + 0.36, 0.34)],
      [3.72, L_(0.56, Sy - 0.55, 0.5), R_(0.56, Sy - 0.55, 0.5)],                 // "ate hoje?": ombros
      [4.3, L_(0.6, Sy - 0.5, 0.52), R_(0.6, Sy - 0.5, 0.52)]]);
    const liftY = t => TOP - 1.2 * (1 - e_out(clamp(t / 1.05)));
    const KC = [
      { t: 0.0, p: V(CX + 0.9, 8.0, 213.4), l: V(CX, 8.55, CZ), f: 50 },
      { t: 1.3, p: V(CX + 1.9, 8.35, 212.6), l: V(CX, 9.15, CZ), f: 46 },
      { t: 2.65, p: V(CX + 2.3, 9.35, 212.0), l: V(CX, 9.45, CZ), f: 50 },
      { t: 4.25, p: V(CX + 1.2, 9.8, 211.3), l: V(CX, 9.6, CZ), f: 51 }];
    SH.push({ name: 'intro', a: 0, b: 4.181, vis: ['gbonnie'], seen: { gbonnie: [0.0, 4.18] },
      fn(t) {
        const y = liftY(t); lift.set(LC, y);
        const cam = path(t, KC, { v1: true });
        const shh = sm(t, 1.55, 1.8) * (1 - sm(t, 2.4, 2.65)), open = sm(t, 2.55, 2.85) * (1 - sm(t, 3.35, 3.65)), shrug = sm(t, 3.4, 3.75);
        const crouch = 0.13 * Math.sin(Math.PI * clamp(t / 0.62)) + 0.06 * shh;
        const side = Math.sin((t - 1.6) * 5.2) * shh;                             // olha de um lado pro outro
        const look = cam.pos.clone().add(V(-1.6 * side, -0.2, 0)).lerp(V(CX, 12.5, 205), open * 0.6);
        pose(B, t, { pos: V(CX, y, CZ), yaw: Math.PI + 0.12 * Math.sin(t * 0.8) - 0.18 * side, crouch, lean: 0.1 * shh - 0.08 * open,
          look, lookW: 0.85, headTilt: 0.2 * shrug + 0.05 * Math.sin(t * 3), expr: 0.6, breathe: 1.4,
          arms: armsIK(AR(t)), hands: { L: { curl: 0.95 - 0.8 * open - 0.6 * shrug, spread: open + shrug }, R: { curl: 0.9 - 0.85 * open - 0.6 * shrug, point: shh, spread: open + shrug } } });
        if (t > 0.62 && t < 1.5) B.add('bip_spine', qAxis(X, -0.08 * sm(t, 0.62, 0.8) * (1 - sm(t, 1.3, 1.5))));   // peito estufado no ROCK
        conf.set(t, 0.6, V(CX, 12.2, CZ - 1.8), 7, 4.5, 0.35);
        smoke.set(t, -3, V(CX, y - 0.1, CZ), { r: 2.6, rise: 2.4, size: 2.2, op: 0.09 * (1 - sm(t, 1.0, 2.4)) + 0.03, life: 3 });
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, mbk: 1.1, dust: 0, shaft: 0, light: () => stageLights(t, 1, V(CX, y, CZ)),
          fx: g => { g.uFlash.value = 0.9 * sm(t, 4.06, 4.181) + 0.5 * (1 - sm(t, 0, 0.12)); g.uVig.value = 0.3; } };
      } });
  }

  // ===== 3) 9,04 – 11,86 "e precisou ser substituído pelo Monty às pressas." — area dos premios do atrio
  {
    const P0 = V(-5.45, FLOOR, 186.0), P1 = V(-5.45, FLOOR, 199.5);   // corredor entre as 2 fileiras de baloes (x -6,3..-4,6)
    const W = planWalk(M, { p0: P0, p1: P1, t0: 8.55, t1: 10.62, run: true, step: 1.15, ramp: 0.2, lift: 0.16 });
    const gM = geo(M); const Sy = gM.Sy;
    const L_ = (x, y, z) => V(gM.sxL * x, y, z), R_ = (x, y, z) => V(gM.sxR * x, y, z);
    const AR = armTrack([[10.35, L_(0.5, Sy - 0.8, 0.3), R_(0.5, Sy - 0.8, 0.3)], [10.75, L_(0.85, Sy + 0.15, 0.55), R_(0.85, Sy + 0.15, 0.55)], [11.9, L_(0.9, Sy + 0.22, 0.5), R_(0.9, Sy + 0.22, 0.5)]]);
    const KC = [
      { t: 9.04, p: V(-4.3, 7.75, 207.4), l: V(-5.3, 8.4, 191.0), f: 40 },
      { t: 10.3, p: V(-4.9, 7.8, 206.6), l: V(-5.4, 8.35, 197.4), f: 42 },
      { t: 11.3, p: V(-5.9, 8.05, 205.4), l: V(-5.45, 8.5, 200.6), f: 42 },
      { t: 11.86, p: V(-6.1, 8.1, 205.2), l: V(-5.45, 8.55, 200.6), f: 42 }];
    SH.push({ name: 'substitui', a: 9.04, b: 11.86, vis: ['monty'], seen: { monty: [9.04, 11.86] },
      fn(t) {
        const cam = path(t, KC);
        const pre = sm(t, 10.35, 10.75);
        pose(M, t, { walk: W, look: cam.pos.clone().add(V(0, 0.2, 0)), lookW: 0.4 + 0.5 * pre, expr: 1.2, lean: 0.12 * sm(t, 10.4, 10.62) * (1 - sm(t, 10.62, 10.95)),
          arms: pre > 0.001 ? (cc => { const tr = AR(t); const g = geo(cc); const k = pre;
            const runL = toLocal(cc, cc.wp('bip_hand_L')), runR = toLocal(cc, cc.wp('bip_hand_R'));   // parte do balanco da corrida (sem estalo)
            limbIK(cc, 'bip_upperarm_L', 'bip_lowerarm_L', 'bip_hand_L', runL.lerp(tr[0], k), V(g.sxL * 0.5, -0.4, -0.7).normalize());
            limbIK(cc, 'bip_upperarm_R', 'bip_lowerarm_R', 'bip_hand_R', runR.lerp(tr[1], k), V(g.sxR * 0.5, -0.4, -0.7).normalize()); }) : undefined,
          hands: { L: { curl: 0.5 - 0.4 * pre, spread: 1.2 * pre }, R: { curl: 0.5 - 0.4 * pre, spread: 1.2 * pre } } });
        M.root.position.y += 0.07 * sm(t, 10.42, 10.52) * (1 - sm(t, 10.62, 10.8)); M.root.updateMatrixWorld(true);   // ultima pisada da freada: a ponta do pe nao afunda no marmore
        const wh = whip5(t, 9.04, 11.86, 0, -1, 0.3, 0.26, 0.55);
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, whip: wh, mbk: 1.2, dust: 0.5, shaft: 0,
          light: () => { L.hemi.intensity = 0.4; L.hemi.color.set(0x9a7ad8); L.hemi.groundColor.set(0x200a24);
            const c = chest(M); L.spot(L.key, V(-3.5, 14, 203), c, 70 + 60 * sm(t, 10.5, 10.8), 0xfff0e0, 0.28); L.key.distance = 22;
            L.spot(L.rim, V(-6, 13, 186), c, 110, 0x37e0ff, 0.4); L.rim.distance = 22;
            L.ac(0, V(-14, 11, 192), c, 50, 0xff3fc8, 0.35); L.ac(1, V(2, 11, 200), c, 40, 0xa05bff, 0.35); L.acc.forEach(l => (l.distance = 22));
            L.pt(0, V(-8, 9.5, 192), 22, 0xffc0e0, 16); L.pt(1, V(-8, 13, 175), 40, 0xc8a0ff, 34); L.pt(2, V(-20, 12, 200), 30, 0xff6ad0, 30); L.pt(3, V(4, 12, 190), 30, 0x6ac8ff, 30); },
          fx: g => { g.uStatic.value = 0.5 * (1 - sm(t, 9.04, 9.2)); } };
      } });
  }

  // ===== 12) 43,23 – 45,33 "só para roubar o lugar dele no palco principal." — Monty sobe no elevador (espelho da intro) + banda
  {
    const gM = geo(M); const Sy = gM.Sy;
    const L_ = (x, y, z) => V(gM.sxL * x, y, z), R_ = (x, y, z) => V(gM.sxR * x, y, z);
    const AR = armTrack([[43.23, L_(0.5, Sy - 0.8, 0.2), R_(0.5, Sy - 0.8, 0.2)], [43.7, L_(0.42, Sy - 0.9, 0.05), R_(0.42, Sy - 0.9, 0.05)],
      [44.15, L_(0.55, Sy + 0.85, 0.2), R_(0.55, Sy + 0.85, 0.2)], [45.4, L_(0.6, Sy + 0.9, 0.25), R_(0.6, Sy + 0.9, 0.25)]]);
    const liftY = t => TOP - 1.3 * (1 - e_out(clamp((t - 43.23) / 0.95)));
    const KC = [
      { t: 43.23, p: V(CX + 0.8, 8.9, 211.9), l: V(CX, 9.0, CZ), f: 46 },
      { t: 44.3, p: V(CX + 0.2, 9.9, 207.6), l: V(CX, 9.3, CZ), f: 52 },
      { t: 45.33, p: V(CX - 0.5, 11.0, 203.6), l: V(CX, 9.45, CZ), f: 56 }];
    const BAND = [[F, V(-12.2, TOP, 216.0), 0.45], [CH, V(-11.0, TOP, 221.2), 0.3], [R, V(-5.3, TOP, 216.0), -0.45]];   // cortina em z 222,2; buraco r 2,85
    SH.push({ name: 'palco', a: 43.23, b: 45.33, vis: ['monty', 'gfreddy', 'gchica', 'roxy'], seen: { monty: [43.23, 45.33], gchica: [43.23, 45.33], gfreddy: [44.96, 45.33], roxy: [44.98, 45.33] },
      fn(t) {
        const y = liftY(t); lift.set(LC, y);
        const cam = path(t, KC);
        const up = sm(t, 43.85, 44.2);
        pose(M, t, { pos: V(CX, y, CZ), yaw: Math.PI + 0.1 * Math.sin(t * 1.4), crouch: 0.16 * Math.sin(Math.PI * clamp((t - 43.23) / 0.85)), look: cam.pos, lookW: 0.8,
          headTilt: -0.1 * up, lean: -0.1 * up, expr: 1.3, jaw: 0.25 * up, arms: armsIK(AR(t), 1.2), hands: { L: { curl: 0.2, spread: 1.3 * up }, R: { curl: 0.2, spread: 1.3 * up } } });
        for (const [c, p, yw] of BAND) pose(c, t, { pos: p, yaw: Math.PI + yw, look: V(CX, y + 1.8, CZ), lookW: 0.7, expr: 1.0 });
        conf.set(t, 44.0, V(CX, 12.2, CZ - 1.5), 8, 4.5, 0.35);
        smoke.set(t, 40, V(CX, y - 0.1, CZ), { r: 2.6, rise: 2.4, size: 2.2, op: 0.05 + 0.06 * (1 - sm(t, 43.5, 44.5)), life: 3 });
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, mbk: 1.0, dust: 0, shaft: 0, light: () => stageLights(t, 1.05, V(CX, y, CZ)),
          fx: g => { g.uFlash.value = 0.35 * (1 - sm(t, 43.23, 43.35)); } };
      } });
  }
  return SH;
}
