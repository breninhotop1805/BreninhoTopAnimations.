// V2 — FNaF 3 (escala 0.38), 35,24–41,7: Springtrap passa atras da janela do escritorio e ganha "por W.O.";
// avanca no corredor ("o unico que pode te matar"); Phantom Freddy e Phantom Foxy sao alucinacoes: piscam com
// estatica e somem; alarme de erro de ventilacao (luz vermelha).
// Escritorio: x -4,9..4,9, z -1,6..3,5; mesa z ~-1,2..-0,3; janela (vidro + tela) em z -1,6, x 0..4.
// Corredor atras da janela: z -1,64..-4,66, ao longo de x (-4,8..18), teto 2,75.
import * as THREE from 'three';
import { clamp, mix, e_io, e_out, noise1 } from '../core.js';
import { qAxis } from '../rig.js';
import { planWalk, pose } from '../anim.js';
import { V, head } from './common.js';
import { seq, whip, impact } from './cam2.js';

export async function build(ctx) {
  const { C, L, map } = ctx; const ST = C.springtrap, PF = C.pfreddy, PX = C.pfoxy;
  const green = new THREE.Color(0.62, 0.8, 0.6);
  map.traverse(o => { if (!o.isMesh) return; const m = o.material;
    if (/^(office_walls|walls|white|material_26|green|tile_floor|office_floor)$/.test(m.name) && !m.userData.g) { m.color.multiply(m.name.includes('floor') ? new THREE.Color(0.7, 0.85, 0.7) : green); m.userData.g = 1; }
    if (/desk|metal|black|Freddy|wires|trashcan/.test(m.name)) o.castShadow = true; });
  const greenAmb = (I = 0.07) => { L.hemi.intensity = I; L.hemi.color.set(0x5f9a62); L.hemi.groundColor.set(0x0a140a); };
  const bulb = t => V(3.55 + 0.06 * Math.sin(t * 1.3), 2.32, 0.45 + 0.04 * Math.sin(t * 1.1 + 1));
  const flick = t => (Math.sin(t * 37) > 0.93 ? 0.55 : 1) * (0.92 + 0.08 * Math.sin(t * 9));
  const office = (t, I = 1) => { greenAmb(0.06); L.pt(0, bulb(t), 2.6 * I * flick(t), 0xffe9a8, 6); L.pt(1, V(2.6, 1.3, -0.2), 0.7 * I, 0x7fffd0, 3); L.pt(2, V(1.2, 1.1, -1.4), 0.9 * I, 0x58e0ff, 2.5); };
  const hallLamp = t => (noise1(t * 6, 3) > 0.55 ? 0.3 : 1);
  const at = (W, t) => W.p0.clone().addScaledVector(W.dir, W.sAt(clamp(t, W.t0, W.t1)));
  const SH = [];

  // ======================= INTRO 3/5 (2,46 – 3,70): Springtrap avanca no corredor, luz falhando =======================
  const stIntro = planWalk(ST, { p0: V(7.4, 0, -3.1), p1: V(5.9, 0, -3.1), t0: 2.46, t1: 3.7, step: 0.5, lift: 0.12 });
  SH.push({ a: 2.46, b: 3.7, name: 'intro_springtrap', vis: ['springtrap'], fn: (t, lt, u) => {
    const P = at(stIntro, t);
    const r = seq(t, [
      { t: 2.46, p: () => V(P.x - 3.3, 0.7, -3.3), l: () => P.clone().add(V(0, 1.55, 0)), f: 46, dr: V(0.3, 0.25, 0.02) },
    ], { seed: 34, hand: 1.2 });
    const tl = e_io((t - 2.9) / 0.45);
    pose(ST, t, { walk: stIntro, yaw: -Math.PI / 2, look: r.pos, lookW: 0.5 + 0.5 * tl, brow: -0.7 * tl, lid: 0.2, jaw: 0.06 + 0.14 * Math.sin(Math.PI * clamp((t - 3.2) / 0.4)), headTilt: 0.18 * tl, expr: 1.0 });
    r.ap = 0.0012;
    r.light = () => { greenAmb(0.05); const hp = head(ST); const hl = hallLamp(t * 1.3);
      L.pt(0, V(P.x - 0.6, 2.5, -3.1), 2.0 * hl, 0xc8ffb0, 4.5); L.spot(L.key, V(P.x - 1.6, 0.3, -2.5), hp, 28 * hl, 0xd8ffc8, 0.5);
      L.spot(L.rim, V(P.x + 1.8, 2.6, -4.3), hp, 46, 0x76ff7a, 0.55); L.ac(0, V(P.x - 1.2, 0.3, -4.4), hp, 12, 0xff3020, 0.55); };
    return r;
  } });

  // ======================= Springtrap na janela: "No FNAF 3 e o Springtrap por W.O." (35,24 – 37,9) =======================
  const stWalk = planWalk(ST, { p0: V(0.6, 0, -3.05), p1: V(2.15, 0, -3.05), t0: 35.24, t1: 36.5, step: 0.5, lift: 0.13 });
  const stStop = V(2.15, 0, -3.05);
  const POV = V(2.3, 1.55, 1.25);
  SH.push({ a: 35.24, b: 37.9, name: 'f3_janela', vis: ['springtrap'], seen: { springtrap: [35.6, 37.85] }, fn: (t, lt, u) => {
    const turn = e_io((t - 36.35) / 0.5);
    const shrug = Math.sin(Math.PI * clamp((t - 37.05) / 0.75)); const sh2 = e_io((t - 37.0) / 0.4);   // segura o dar de ombros ate o corte (soltar = pulo do balanco ocioso)
    const walking = t < 36.75;
    pose(ST, t, { walk: walking ? stWalk : null, pos: walking ? undefined : stStop, yaw: mix(Math.PI / 2, 0.05, turn), look: at(stWalk, t + 1).add(V(0, 1.6, 0)).lerp(POV, e_io((t - 36.0) / 0.5)), lookW: mix(0.5, 1, e_io((t - 36.0) / 0.5)),
      brow: -0.3, lid: 0.25 - 0.2 * sh2, jaw: 0.05 + 0.08 * sh2, headTilt: 0.2 * shrug, expr: 0.9,
      arms: c => { if (sh2 <= 0) return; for (const s of ['L', 'R']) { const ua = 'bip_upperarm_' + s, la = 'bip_lowerarm_' + s, ha = 'bip_hand_' + s; if (!c.has(la)) continue;
        const d0 = c.dirBind(ua, la), sx = Math.sign(d0.x) || 1; c.aim(ua, d0, V(0, 0, 1), V(sx * 0.55, -0.8, 0.25).normalize().lerp(V(sx * 0.3, -1, 0.05).normalize(), 1 - sh2).normalize(), V(0, 0, 1));
        const e0 = c.dirBind(ua, la); const ax = V().crossVectors(e0, V(0, 0, 1)).normalize(); c.add(la, qAxis(ax, 1.25 * sh2)); } } });
    const sp = () => head(ST);
    const r = seq(t, [
      // escritorio vazio, empurrando pra janela; ele passa atras do vidro
      { t: 35.24, p: V(3.95, 1.58, 1.35), l: () => at(stWalk, t).add(V(0, 1.4, 0)), f: 46, dr: V(-0.08, 0, -0.25) },
      // "Springtrap": mergulho ate o vidro, ele vira pra lente
      { t: 36.25, d: 0.5, p: V(2.28, 1.68, -0.62), l: sp, f: 40 },
      // "por W.O.": aperta no rosto, ele da de ombros
      { t: 37.05, d: 0.35, e: 'settle', p: V(2.22, 1.66, -0.9), l: () => sp().add(V(0, -0.12, 0)), f: 36, dr: V(0, 0, -0.03) },
    ], { seed: 31, hand: 1.1 });
    r.whip = whip(t, 35.24, 37.9, 1, 1); r.ap = 0.0012;
    r.light = () => { office(t, 0.8); L.pt(1, V(2.6, 1.3, -0.2), 0.25, 0x7fffd0, 2); L.pt(2, V(1.2, 1.1, -1.4), 0.4, 0x58e0ff, 2); const hp = sp();
      L.spot(L.key, V(stStop.x + 0.2, 0.25, -2.0), hp, 34 * hallLamp(t + 0.3), 0xd8ffc8, 0.5);              // de baixo, pela janela
      L.spot(L.rim, V(stStop.x - 0.8, 2.6, -4.4), hp, 40, 0x76ff7a, 0.55); L.ac(0, V(5.6, 0.4, -2.6), hp, 14, 0xff3020, 0.6);
      L.pt(3, V(at(stWalk, t).x, 2.5, -3.2), 1.6 * hallLamp(t), 0xc8ffb0, 4); L.fill.position.set(2.3, 1.7, 0.6); L.fill.intensity = 0.25; L.fill.color.set(0x7fd09a); };
    return r;
  } });

  // ======================= corredor: "o unico que pode te matar" (37,9 – 39,5) =======================
  const stHall = planWalk(ST, { p0: V(2.15, 0, -3.05), p1: V(3.75, 0, -3.1), t0: 37.95, t1: 38.95, step: 0.55, lift: 0.12 });
  SH.push({ a: 37.9, b: 39.5, name: 'f3_matar', vis: ['springtrap'], fn: (t, lt, u) => {
    const kill = e_io((t - 39.1) / 0.25);
    const P = at(stHall, t);
    const r = seq(t, [
      // camera baixa no corredor, recuando enquanto ele vem
      { t: 37.9, p: () => V(P.x + 2.4, 0.75, -3.25), l: () => P.clone().add(V(0, 1.75, 0)), f: 44, dr: V(0.05, 0, 0) },
      // "matar": avanca e aperta no rosto
      { t: 39.12, d: 0.2, e: 'settle', p: () => V(P.x + 1.15, 1.45, -3.15), l: () => P.clone().add(V(0.15, 1.85, 0)), f: 36 },
    ], { seed: 32, hand: 1.3 });
    pose(ST, t, { walk: t < 39.2 ? stHall : null, pos: t >= 39.2 ? stHall.p1 : undefined, yaw: Math.PI / 2, look: r.pos, lookW: 0.9, brow: -0.8, lid: 0.2 - 0.3 * kill, jaw: 0.08 + 0.3 * kill, lean: 0.18 * kill, expr: 0.9 });
    r.shake = impact(t, 39.24, 0.03, 6); r.ap = 0.0013;
    r.light = () => { greenAmb(0.05); const hp = head(ST); const hl = hallLamp(t);
      L.pt(0, V(P.x + 0.4, 2.5, -3.1), 1.8 * hl, 0xc8ffb0, 4.5); L.spot(L.key, V(P.x + 1.6, 0.3, -2.4), hp, 26 * hl, 0xd8ffc8, 0.5);
      L.spot(L.rim, V(P.x - 1.8, 2.6, -4.3), hp, 44, 0x76ff7a, 0.55); L.ac(0, V(P.x + 1.2, 0.3, -4.4), hp, 12 + 8 * kill, 0xff3020, 0.55); };
    return r;
  } });

  // ======================= alucinacoes: Phantom Freddy e Phantom Foxy (39,5 – 41,7) =======================
  const pfP = V(4.3, 0, 0.45), pxP = V(0.55, 0, 0.35);
  const CAM = V(2.0, 1.5, 2.4);
  // aparicao com falha: some/volta em quadros aleatorios
  const ghost = (t, t0, t1) => { if (t < t0 || t > t1) return 0; const a = clamp((t - t0) / 0.25), b = clamp((t1 - t) / 0.3); const k = Math.min(a, b); return noise1(t * 30, t0) > 0.6 - 1.4 * k ? 1 : 0; };
  SH.push({ a: 39.5, b: 41.7, name: 'f3_alucina', vis: ['pfreddy', 'pfoxy'], fn: (t, lt, u) => {
    const gF = ghost(t, 39.55, 40.95), gX = ghost(t, 39.95, 41.0);
    pose(PF, t, { pos: pfP, yaw: Math.atan2(CAM.x - pfP.x, CAM.z - pfP.z), look: CAM, lookW: 1, crouch: 0.04, lean: 0.12, brow: -0.6, lid: 0.25, jaw: 0.12 + 0.06 * Math.sin(t * 7), headTilt: 0.18 * Math.sin(t * 3), expr: 1.4 });
    pose(PX, t, { pos: pxP, yaw: Math.atan2(CAM.x - pxP.x, CAM.z - pxP.z), look: CAM, lookW: 1, lean: 0.1, brow: -0.8, lid: 0.15, jaw: 0.15 + 0.08 * Math.sin(t * 9), headTilt: -0.15 * Math.sin(t * 2.6), expr: 1.4 });
    PF.root.visible = gF > 0; PX.root.visible = gX > 0;
    const r = seq(t, [
      { t: 39.5, p: CAM.clone().add(V(-0.2, 0.05, 0.2)), l: V(3.0, 1.3, -0.6), f: 48, dr: V(0.1, 0, -0.08) },
      // "o resto": vira pro Phantom Freddy no canto
      { t: 39.72, d: 0.35, p: () => CAM.clone().add(V(0.6, 0, -0.3)), l: () => pfP.clone().add(V(0, 1.45, 0)), f: 40, dr: V(0.15, 0, -0.1) },
      // "sao so": chicote pro Phantom Foxy do outro lado
      { t: 40.1, d: 0.22, p: () => CAM.clone().add(V(-0.3, 0, -0.4)), l: () => pxP.clone().add(V(0, 1.4, 0)), f: 38, dr: V(-0.1, 0, -0.1) },
      // "alucinacoes": abre o quadro, os dois somem na estatica, alarme
      { t: 40.6, d: 0.5, e: 'settle', p: V(2.3, 1.75, 2.9), l: V(2.4, 1.1, -0.6), f: 52 },
    ], { seed: 33, hand: 1.4 });
    const glitch = Math.max(gF !== ghost(t - 0.03, 39.55, 40.95) ? 1 : 0, gX !== ghost(t - 0.03, 39.95, 41.0) ? 1 : 0);
    const alarm = t > 40.9 ? (Math.sin((t - 40.9) * 12) > 0 ? 1 : 0.15) : 0;
    r.fx = g => { g.uStatic.value = 0.04 + 0.3 * glitch + (t > 40.75 && t < 41.0 ? 0.25 : 0); g.uCA.value = 0.0012 + 0.006 * glitch; if (alarm) g.uTint.value.set(1.12, 0.92, 0.92); };
    r.shake = V(glitch * 0.012 * Math.sin(t * 90), glitch * 0.008, 0);
    r.whip = whip(t, 39.5, 41.7, 0, 1); r.ap = 0.0012;
    r.light = () => { office(t, 1 - 0.5 * alarm);
      L.spot(L.key, V(3.2, 2.6, 1.6), pfP.clone().add(V(0, 1.2, 0)), 16, 0xd8ffc8, 0.55); L.spot(L.rim, V(5.0, 2.5, -1.4), pfP.clone().add(V(0, 1.6, 0)), 30, 0x76ff7a, 0.6);
      L.ac(0, V(1.3, 2.5, 1.4), pxP.clone().add(V(0, 1.2, 0)), 16, 0xd8ffc8, 0.55); L.ac(1, V(-0.6, 2.4, -1.2), pxP.clone().add(V(0, 1.6, 0)), 26, 0x76ff7a, 0.6);
      L.pt(4, V(2.4, 2.4, 0.8), 6 * alarm, 0xff1a10, 7); L.pt(5, V(-1.5, 2.2, 1.5), 3 * alarm, 0xff1a10, 6); };
    return r;
  } });
  return SH;
}
