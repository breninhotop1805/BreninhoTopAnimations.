// V2 — FNaF 2 (escala 0.2), 21,5–35,24: Balloon Boy sai da ventilacao esquerda, entra no escritorio, apaga a
// lanterna e fica rindo; sem lanterna o Withered Foxy (que so e segurado piscando a luz no corredor) vem e ganha.
// Escritorio: mesa z 4,72–5,64 (largura toda), cadeira ~z 6,2; ventilacoes laterais x=±3,2, z 3,9–5,0, y ate 1,2;
// corredor x 0,3 (paredes ±1,16) indo de z ~2 ate -26.
import * as THREE from 'three';
import { clamp, mix, e_io, e_out } from '../core.js';
import { qAxis } from '../rig.js';
import { planWalk, pose } from '../anim.js';
import { V, head, chest } from './common.js';
import { seq, whip, impact } from './cam2.js';

// brilho de olho (sprite aditivo) — so aparece no escuro
function glints(scene, col) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const tex = new THREE.CanvasTexture(cv);
  const mk = () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: col, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.userData.noCheck = true; s.visible = false; scene.add(s); return s; };
  const S = [mk(), mk()];
  return { set(c, camP, I, size = 0.05) { ['bip_eye_L', 'bip_eye_R'].forEach((b, i) => { const s = S[i]; s.visible = I > 0.01; if (!s.visible) return; const p = c.wp(b); s.position.copy(p.addScaledVector(camP.clone().sub(p).normalize(), 0.035)); s.scale.setScalar(size); s.material.opacity = I; }); },
    off() { S.forEach(s => (s.visible = false)); } };
}

export async function build(ctx) {
  const { C, L, map, scene } = ctx;
  const BB = C.bb, WF = C.wfoxy;
  map.traverse(o => { if (!o.isMesh) return;
    if (o.name === 'Object_4') { o.material = new THREE.MeshBasicMaterial({ color: 0x0b111a, side: THREE.DoubleSide }); o.material.userData.dk = 1; }   // tela branca crua -> monitor apagado
    if (/Object_(34|12|39|18|23|25[0-9]|26[0-4])$/.test(o.name)) o.castShadow = true; });
  const gB = glints(scene, 0xcfe6ff), gF = glints(scene, 0xfff1d6);
  const at = (W, t) => W.p0.clone().addScaledVector(W.dir, W.sAt(clamp(t, W.t0, W.t1)));
  const cold = (I = 0.05) => { L.hemi.intensity = I; L.hemi.color.set(0x4a5a86); L.hemi.groundColor.set(0x05060a); };
  const flashlight = (p, tg, I, ang = 0.3) => { L.spot(L.key, p, tg, I, 0xeaf2ff, ang); L.key.penumbra = 0.5; L.key.distance = 24; };
  // escritorio: monitores (azul), festa (rosa/roxo), luz fria de teto bem baixa
  const office = (I = 1) => { cold(0.05); L.pt(0, V(-0.3, 1.3, 5.2), 0.6 * I, 0x6f9bff, 3); L.pt(1, V(0.4, 3.4, 4.0), 1.6 * I, 0x9aa6c8, 6); L.pt(2, V(-2.6, 2.6, 2.8), 0.5 * I, 0xff4aa0, 4); L.pt(3, V(2.6, 2.6, 2.8), 0.9 * I, 0x7a5cff, 4); };
  const VENT = V(-3.2, 0, 4.45);
  const SH = [];
  const smin = (a, b, k) => -k * Math.log(Math.exp(-a / k) + Math.exp(-b / k));

  // ======================= BB: ventilacao (21,5 – 26,14) =======================
    const bbIn = planWalk(BB, { p0: V(-2.85, 0, 4.47), p1: V(-1.95, 0, 3.8), t0: 26.2, t1: 26.95, step: 0.3, lift: 0.1 });
  const bbSpot = V(-1.95, 0, 3.8), POV = V(0.42, 1.42, 6.15);
  // ENTRADA: vem andando agachado por dentro do duto ate a boca da ventilacao (nada de aparecer do nada)
  const bbDuct = planWalk(BB, { p0: V(-5.6, 0, 4.55), p1: V(-4.15, 0, 4.55), t0: 22.55, t1: 23.25, step: 0.26, lift: 0.07 });
  const faceYaw = p => Math.atan2(POV.x - p.x, POV.z - p.z);
  const wave = (k, t, s = 'L') => c => { if (k <= 0) return; /* acena com a mao da PLACA (a outra segura o balao) */ const ua = 'bip_upperarm_' + s, la = 'bip_lowerarm_' + s, ha = 'bip_hand_' + s;
    const d0 = c.dirBind(ua, la), sx = Math.sign(d0.x) || 1; const cur = V(sx * 0.3, -1, 0.05).normalize(); const up = V(sx * 0.95, 0.25, 0.3).normalize();
    c.aim(ua, d0, V(0, 0, 1), cur.lerp(up, k).normalize(), V(0, 0, 1)); const e0 = c.dirBind(ua, la); const ax = V().crossVectors(e0, V(0, 0, 1)).normalize();
    c.add(la, qAxis(ax, k * (0.2 + 0.28 * Math.sin(t * 11)))); };
  const bbPose = (t, o) => pose(BB, t, Object.assign({ brow: 0, lid: 0, expr: 1.1, breathe: 1.2 }, o));
  SH.push({ a: 21.5, b: 26.14, name: 'f2_ventilacao', vis: ['bb'], seen: { bb: [23.4, 26.1] }, fn: (t, lt, u) => {
    // BB: espia (23,7), pula a soleira da ventilacao (24,66–25,02), acena no "BOST-", inclina a cabeca inocente no "matar"
    const peek = e_out((t - 23.7) / 0.3); const crouch = 0.07 * (1 - e_io((t - 24.9) / 0.5));
    const wk = e_io((t - 24.18) / 0.2) * (1 - e_io((t - 25.2) / 0.3));
    const tilt = 0.22 * e_io((t - 25.45) / 0.3);
    const hu = clamp((t - 24.66) / 0.36), hop = Math.sin(Math.PI * hu) * 0.2;
    const squat = 0.04 * Math.exp(-(((t - 24.6) / 0.05) ** 2)) + 0.045 * Math.exp(-(((t - 25.06) / 0.07) ** 2));
    const hx = mix(-4.15 + 0.4 * peek, -2.85, e_io(hu));
    // olhar continuo: frente do duto -> escritorio -> jogador
    const lk = V(0, 0.8, 4.4).lerp(POV.clone().lerp(V(-1.6, 0.9, 3.9), 0.5), e_io((t - 23.75) / 0.35)).lerp(POV, e_io((t - 24.75) / 0.4));
    const o = { yaw: mix(Math.PI / 2, faceYaw(V(-2.85, 0, 4.47)), e_io((t - 25.05) / 0.5)), look: lk, lookW: 0.85, headTilt: tilt, arms: wave(wk, t) };
    if (t < 23.7) Object.assign(o, { walk: bbDuct }); else Object.assign(o, { pos: V(hx, hop, mix(4.55, 4.47, hu)), crouch: crouch * e_io((t - 23.7) / 0.35) + squat });
    bbPose(t, o);
    BB.root.visible = true;
    const bh = () => head(BB).add(V(0, 0.1, 0));
    const r = seq(t, [
      // entra pelo corredor, olhando o escritorio (mesa, ventilador, monitores)
      { t: 21.5, p: V(0.3, 1.8, 0.6), l: V(0.4, 1.0, 5.2), f: 54, dr: V(0, -0.06, 0.42) },
      // "por mais que pareca": desliza pra direita e vira pra ventilacao esquerda
      { t: 22.55, d: 0.8, p: V(1.7, 1.45, 3.2), l: VENT.clone().add(V(0, 0.6, 0)), f: 50, dr: V(-0.1, -0.05, 0.05) },
      // "e o": aproxima baixo da boca da ventilacao
      { t: 23.0, d: 0.7, e: 'settle', p: V(-1.05, 0.72, 4.1), l: V(-4.4, 0.55, 4.55), f: 44, dr: V(-0.08, 0, 0.0) },
      // "Balloon": ele aparece
      { t: 23.92, d: 0.3, p: V(-1.7, 0.82, 3.55), l: bh, f: 42 },
      // "BOST-": zoom comico na cara
      { t: 24.3, d: 0.5, e: 'settle', p: V(-2.8, 1.12, 4.22), l: bh, f: 32, roll: -0.07 },
      // "ele nem tenta te matar": abre de novo, ele sai e encara
      { t: 24.62, d: 0.7, p: () => V(-0.85, 1.0, 2.75), l: () => chest(BB).add(V(0, 0.12, 0)), f: 46, dr: V(0.05, 0, 0.04) },
      { t: 25.5, d: 0.6, e: 'settle', p: () => V(-1.35, 0.95, 3.05), l: () => bh().add(V(0, -0.06, 0)), f: 40 },
    ], { seed: 21, hand: 1.1 });
    r.whip = whip(t, 21.5, 26.14, 1, 1); r.ap = 0.0012;
    r.light = () => { office(); const bp = chest(BB); if (t < 23.4) { L.hemi.intensity = 0.11; L.pt(4, V(0.4, 2.2, 4.3), 1.6, 0xbcd0ff, 4); L.pt(5, V(-2.4, 1.0, 4.4), 1.2, 0xff4aa0, 3); }
      L.spot(L.key, V(-0.6, 2.9, 3.0), bp, 26, 0xdfe8ff, 0.5); L.spot(L.rim, V(-3.0, 2.4, 6.2), bh(), 18, 0xff6ab8, 0.55); if (t < 23.3) L.spot(L.key, V(0.9, 3.2, 2.2), V(0.3, 0.9, 4.8), 45 * (1 - e_io((t - 22.9) / 0.4)), 0xdfe8ff, 0.7); else
      L.ac(0, V(-1.4, 0.2, 2.6), bh(), 10, 0x5a7bff, 0.6); L.fill.position.set(-1.2, 1.0, 3.4); L.fill.intensity = 0.6; L.fill.color.set(0x8a9ad0); };
    gB.off(); gF.off();
    return r;
  } });

  // ======================= INTRO 2/5 (1,23 – 2,46): Balloon Boy acena com o balao, inocente =======================
  SH.push({ a: 1.23, b: 2.46, name: 'intro_bb', vis: ['bb'], fn: (t, lt, u) => {
    const r = seq(t, [
      { t: 1.23, p: V(-1.3, 0.62, 5.45), l: V(-1.95, 0.75, 3.8), f: 47, dr: V(0.3, 0.1, -0.22) },
    ], { seed: 32 });
    const wk = e_io((t - 1.35) / 0.25);
    bbPose(t, { pos: bbSpot.clone().add(V(0, 0.05 * Math.abs(Math.sin((t - 1.23) * 7.5)) * (1 - e_io((t - 2.0) / 0.3)), 0)), yaw: faceYaw(bbSpot) - 0.15, look: r.pos, lookW: 0.95, headTilt: 0.2 * Math.sin((t - 1.3) * 3.2), crouch: 0.015 * Math.sin(t * 7), arms: wave(wk, t), expr: 1.2 });
    const bh = () => head(BB).add(V(0, 0.08, 0));
    r.ap = 0.0012;
    r.light = () => { office(1.1); L.hemi.intensity = 0.1; L.spot(L.key, V(-0.6, 2.9, 3.0), chest(BB), 26, 0xdfe8ff, 0.5); L.spot(L.rim, V(-3.0, 2.4, 2.2), bh(), 22, 0xff6ab8, 0.55);
      L.ac(0, V(-0.9, 0.3, 2.6), bh(), 10, 0x5a7bff, 0.6); L.fill.position.set(-1.0, 1.0, 3.0); L.fill.intensity = 0.6; L.fill.color.set(0x8a9ad0); };
    gB.off(); gF.off();
    return r;
  } });

  // ======================= BB entra, apaga a lanterna e ri (26,14 – 29,4) =======================
  const flick = (t, t0) => { const pat = [0.06, 0.05, 0.09, 0.04, 0.05, 0.12]; let x = t - t0; if (x < 0) return 1; let on = 0; for (const d of pat) { if (x < d) return on; x -= d; on = 1 - on; } return 0; };
  SH.push({ a: 26.14, b: 29.4, name: 'f2_lanterna', vis: ['bb'], fn: (t, lt, u) => {
    const fl = flick(t, 27.08);
    const laugh = clamp((t - 28.3) / 0.15) * (1 - clamp((t - 29.3) / 0.2)); const lb = Math.abs(Math.sin((t - 28.3) * 11)) * laugh;
    if (t < 27.2) bbPose(t, { walk: bbIn, yaw: mix(faceYaw(bbIn.p0), faceYaw(bbSpot), e_io((t - 26.7) / 0.4)), look: POV, lookW: 0.9 });
    else bbPose(t, { pos: bbSpot.clone().add(V(0, 0.018 * lb, 0)), yaw: faceYaw(bbSpot), look: POV.clone().add(V(0, 0.15 * lb, 0)), lookW: 1, crouch: 0.02 * lb,
      headTilt: 0.12 * Math.sin((t - 28.3) * 5.5) * laugh + 0.1 * e_io((t - 27.6) / 0.3), lid: 0.35 * laugh, lean: -0.12 * laugh, arms: wave(e_io((t - 27.7) / 0.25) * (1 - e_io((t - 28.25) / 0.2)), t) });
    const bh = () => head(BB).add(V(0, 0.08, 0));
    const r = seq(t, [
      // ombro do jogador: lanterna iluminando o corredor
      { t: 26.14, p: POV.clone().add(V(0.12, 0.02, 0.05)), l: V(0.3, 1.15, -1.2), f: 50, dr: V(0, 0, -0.03) },
      // "entra no escritorio": vira pra esquerda e pega ele andando
      { t: 26.4, d: 0.55, p: POV.clone().add(V(0.0, 0.0, -0.05)), l: () => chest(BB).add(V(0, 0.15, 0)), f: 44 },
      // "apaga a sua lanterna": aperta no rosto enquanto a luz morre
      { t: 27.0, d: 0.5, e: 'settle', p: () => V(-0.25, 1.22, 5.2), l: () => bh(), f: 36 },
      // "fica ali rindo da sua cara": mergulho no rosto dele no escuro
      { t: 27.85, d: 0.45, e: 'settle', p: () => bh().add(V(0.95, 0.08, 0.9)), l: () => bh().add(V(0, 0.02, 0)), f: 34, dr: V(-0.03, 0, -0.04) },
    ], { seed: 22, hand: 1.2 });
    r.whip = whip(t, 26.14, 29.4, 0, -1); r.ap = 0.0013;
    const lamp = t < 27.08 ? 1 : fl;
    r.light = () => { office(0.75);
      const fp = r.pos.clone().add(V(0.18, -0.22, 0)); flashlight(fp, r.tgt, 40 * lamp, 0.3);
      L.spot(L.rim, V(-3.0, 2.4, 6.0), bh(), 22 + 10 * (1 - lamp), 0xff5ab4, 0.55); L.ac(0, V(-0.2, 0.3, 4.4), bh(), 7 + 7 * (1 - lamp), 0x5a7bff, 0.6);
      L.fill.position.set(-1.0, 1.1, 4.0); L.fill.intensity = 0.35; L.fill.color.set(0x8a9ad0); };
    gB.set(BB, r.pos, (1 - lamp) * 0.55, 0.035); gF.off();
    return r;
  } });

  // ======================= sem lanterna: corredor escuro (29,4 – 31,86) =======================
  const fxStart = V(0.3, 0, -8.6);
  SH.push({ a: 29.4, b: 31.86, name: 'f2_escuro', vis: ['wfoxy'], fn: (t, lt, u) => {
    pose(WF, t, { pos: fxStart, yaw: 0, look: POV, lookW: 0.9, lean: 0.12, crouch: 0.06, brow: -0.8, lid: 0.2, ears: 1, expr: 0.8, jaw: 0.08 });
    // tentativas de ligar a lanterna: estalos curtos que falham
    const tries = [29.98, 30.2, 30.82]; let sp = 0; for (const a of tries) if (t > a && t < a + 0.05) sp = 0.4;
    const r = seq(t, [
      { t: 29.4, p: POV.clone().add(V(-0.03, 0.03, -0.2)), l: V(0.3, 1.2, -6.0), f: 46, dr: V(0, -0.01, -0.12) },
      // "segurar o": empurra devagar pro fundo; olhos acendem
      { t: 30.8, d: 0.9, e: 'settle', p: V(0.36, 1.38, 4.4), l: () => head(WF), f: 30 },
      { t: 31.55, d: 0.3, p: V(0.34, 1.36, 3.6), l: () => head(WF), f: 20 },
    ], { seed: 23, hand: 1.4 });
    r.ap = 0.0011;
    r.light = () => { cold(0.035); L.pt(0, V(-0.3, 1.3, 5.2), 0.4, 0x6f9bff, 3); L.pt(1, V(0.3, 2.9, -5.5), 0.35, 0x7a5cff, 5);
      flashlight(r.pos.clone().add(V(0.18, -0.22, 0)), V(0.3, 1.0, -5), 40 * sp, 0.28);
      L.spot(L.rim, V(0.3, 2.9, -12.5), head(WF), 10 + 10 * clamp((t - 31.2) / 0.5), 0xff3a50, 0.35); };
    gF.set(WF, r.pos, clamp((t - 30.55) / 0.25) * (0.85 + 0.15 * Math.sin(t * 17)), 0.11); gB.off();
    r.whip = whip(t, 29.4, 31.86, -1, 0);
    return r;
  } });

  // ======================= Withered Foxy corre e ganha (31,86 – 35,24) =======================
  const run = planWalk(WF, { p0: fxStart, p1: V(0.3, 0, 3.15), t0: 31.86, t1: 33.08, step: 1.1, lift: 0.2, run: true, ramp: 0.3 });
  const lungeT = 33.36;
  const fxPose = t => {
    if (t < 33.3) { pose(WF, t, { walk: run, yaw: 0, look: POV, lookW: 0.6, brow: -1, lid: 0.15, ears: 1, jaw: 0.12 + 0.06 * Math.sin(t * 9) }); return; }
    const lg = e_io((t - lungeT) / 0.3), back = e_io((t - 33.85) / 0.4);
    const hook = e_io((t - 33.9) / 0.45);
    pose(WF, t, { pos: V(mix(0.3, 0.12, lg), 0, mix(3.15, 3.42, lg * (1 - 0.6 * back))), yaw: 0, look: POV.clone().lerp(WF.wp('bip_hand_R').lerp(POV, 0.3), hook), lookW: mix(0.6, 1, e_io((t - 33.3) / 0.3)), lean: 0.38 * lg * (1 - back), crouch: 0.05,
      jaw: t > lungeT ? 0.45 * e_out((t - lungeT) / 0.08) * (1 - back * 0.85) : 0.15, brow: -1, lid: t > lungeT ? -0.25 : 0.1, ears: 1, blinks: false, expr: 0.6,
      arms: c => { for (const s of ['L', 'R']) { const ua = 'bip_upperarm_' + s; if (!c.has(ua)) continue; c.add(ua, qAxis(V(1, 0, 0), -1.38 * lg * (1 - back) - (s === 'R' ? 1.35 * hook : 0))); }
        if (hook > 0) { const la = 'bip_lowerarm_R'; const e0 = c.dirBind(la, 'bip_hand_R'); const ax = V().crossVectors(e0, V(0, 0, 1)).normalize(); c.add(la, qAxis(ax, 0.9 * hook)); } } });
  };
  SH.push({ a: 31.86, b: 32.95, name: 'f2_corrida', vis: ['wfoxy'], fn: (t, lt, u) => {
    fxPose(t); const P = at(run, t);
    const r = seq(t, [
      // recua na frente dele, baixo, enquanto ele dispara pelo corredor
      { t: 31.86, p: V(0.5, 1.05, 3.9), l: () => P.clone().add(V(0, 1.35, 0)).lerp(head(WF), e_io((t - 31.9) / 1.0)), f: 50, dr: V(-0.15, 0.12, 0.0) },
    ], { seed: 24, hand: 2.0 });
    r.whip = whip(t, 31.86, 32.95, 1, -1, { outD: 0.12 }); r.ap = 0.0012; r.shake = V(Math.sin(t * 40) * 0.006, Math.abs(Math.sin(t * 20)) * 0.008, 0);
    r.light = () => { cold(0.04); const hp = head(WF);
      L.spot(L.key, V(0.9, 2.9, P.z + 2.2), chest(WF), 22, 0xb8c6ff, 0.5); L.spot(L.rim, V(0.0, 2.9, P.z - 2.6), hp, 40, 0xff3a50, 0.5);
      L.ac(0, V(-0.8, 0.3, P.z + 1.0), hp, 10, 0x7a5cff, 0.6); L.pt(0, V(0.3, 2.8, P.z), 0.6, 0x8a9ad0, 4); };
    gF.set(WF, r.pos, 0.35, 0.06); gB.off();
    return r;
  } });
  SH.push({ a: 32.95, b: 35.24, name: 'f2_jumpscare', vis: ['wfoxy'], fn: (t, lt, u) => {
    fxPose(t);
    const hk = () => WF.wp('bip_hand_R');
    const r = seq(t, [
      // POV na cadeira: ele sai do corredor
      { t: 32.95, p: POV.clone().add(V(0, 0.02, 0)), l: () => head(WF).lerp(V(0.3, 1.3, 1.5), 0.3), f: 46 },
      // "ganha": bote na lente
      { t: lungeT, d: 0.12, e: 'settle', p: POV.clone().add(V(0, -0.02, -0.25)), l: () => head(WF).add(V(0, -0.08, 0)), f: 38 },
      // "sem nem sujar a mao": desce e contorna o gancho limpinho
      { t: 33.95, d: 0.6, e: 'settle', p: () => hk().add(V(-0.95, 0.3, 0.8)), l: () => hk().lerp(head(WF), 0.3), f: 38, dr: V(0.1, 0.02, 0.0) },
    ], { seed: 25, hand: t < 33.9 ? 2.2 : 1.0 });
    r.shake = impact(t, lungeT + 0.05, 0.045, 5.5);
    r.whip = whip(t, 32.95, 35.24, -1, 1); r.ap = 0.0012;
    const strobe = t > lungeT && t < 33.85 ? 0.55 + 0.45 * Math.sign(Math.sin(t * 60)) : 1;
    r.light = () => { office(0.6); const hp = head(WF);
      L.spot(L.key, V(0.6, 2.6, 5.4), chest(WF).lerp(hp, 0.5), 32 * strobe, 0xd8e2ff, 0.5); L.spot(L.rim, V(-0.6, 3.0, 0.8), hp, 44, 0xff3a50, 0.55);
      L.ac(0, V(1.6, 0.4, 5.0), hp, 9, 0x7a5cff, 0.6); L.ac(1, hk().add(V(0.6, 0.7, 0.4)), hk(), t > 33.9 ? 30 * (1 + 1.5 * Math.exp(-(((t - 34.9) / 0.08) ** 2))) : 0, 0xffffff, 0.25);
      L.fill.position.set(0.4, 1.2, 5.0); L.fill.intensity = 0.5; L.fill.color.set(0x8a9ad0); };
    gF.off(); gB.off();
    return r;
  } });

  ctx.checkAllow = (n, o, p) => p.x < -3.15 && Math.abs(p.z - 4.45) < 0.7;   // BB saindo de dentro da ventilacao
  return SH;
}
