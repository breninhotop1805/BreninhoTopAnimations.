// Video 8 — NOITE parte 2 (fnaf4_map.glb). Planos 17–24 e 34–41: a lanterna na cama, o menino anda ate o armario e
// LIGA a lanterna, o feixe entra, o Foxy se protege, contra-plongee gigante, ENCOLHE em pelucia, a sombra na parede ainda
// e a do monstro; depois do flashback: match-cut do pulo, espiral, o menino na cama, o Foxy se ergue atras, voo pelo
// corredor, o Foxy vira fumaca, e no escuro do armario quem esta e o IRMAO de mascara.
import * as THREE from 'three';
import { smooth, clamp, e_io } from '../core.js';
import { pose, planWalk } from '../anim.js';
import { V, head } from '../v2/common.js';
import { path, whip5, rl } from './cam5.js';
import { puffs, sparks, armTo, flashlight, cone } from './sbkit.js';
import { closet, CL, clipper, eyeGlow, plush, tears, JC, shadowOnly, fader, louverCookie } from './nfkit.js';
import { FXN, nightRoom } from './nfa.js';
import { loadMocap, mocap, groundLift } from '../mocap.js';

const sm = (t, a, b) => smooth(rl(t, a, b));
const shk = (a, t) => (a > 0.005 ? V(0.03 * a * Math.sin(t * 83), 0.024 * a * Math.cos(t * 71), 0) : undefined);
const X = V(1, 0, 0);
const qx = a => new THREE.Quaternion().setFromAxisAngle(X, a);

export async function build(ctx) {
  const { C, L, scene, map } = ctx;
  const { nfoxy: F, mafton: M, cchild: K } = C;
  const D = closet(scene, map);
  const FL = flashlight(scene); const BEAM = cone(scene, 0xfff0d6, 6.5, 0.85);
  const FC = clipper(F);
  const EG = eyeGlow(scene, 0xffc23a);
  const PL = await plush(scene, 0.46);
  const TR = tears(scene);
  const dust = puffs(scene, 40, 0x7a6a8a), smoke = puffs(scene, 50, 0x3a2a3a), SP = sparks(scene, 110, 0xff8a3a), SP2 = sparks(scene, 70, 0xffd27a);
  const SHD = shadowOnly(F), FAD = fader(F);
  const COOK = louverCookie();
  F.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  M.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  K.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  ctx.extraReset = () => { EG.off(); dust.off(); smoke.off(); SP.off(); SP2.off(); D.set(0); FL.off(); BEAM.off(); PL.off(); TR.off(); SHD.off(); FAD.off(); FC.stop(); L.key.map = null; F.root.userData.hang = false; };
  ctx.checkAllow = (n, o, p) => { if (o && o.userData && o.userData.noCheck) return true; const sh = window.APP._shot; if (!sh || !o) return false;
    if (n === null && /portaArmario|batente/.test(o.name) && (/^(ergue|calma)$/.test(sh.name) || (sh.name === 'match' && (window.APP._t ?? 0) < 47.98))) return true;
    if (n === null && sh.name === 'corredor' && (window.APP._t ?? 0) < 55.08) return true;   // o Foxy ainda nao entrou no corredor do fundo   // Foxy la no fundo, atras das folhas
    return false; };

  const FP = V(CL.cx, 0, -7.45);
  const foxIdle = (t, k = 0, o = {}) => FC.pose('Hallway_Idle', 8 + t * 0.9 + k, Object.assign({ pos: FP, yaw: 0 }, o));
  const BED = 0.74;                                   // altura do colchao
  // ---- o menino ----
  const kq = () => K.root.getWorldQuaternion(new THREE.Quaternion());
  const kfw = () => V(0, 0, 1).applyQuaternion(kq()), krt = () => V(-1, 0, 0).applyQuaternion(kq());
  // segura a lanterna na mao direita apontando pra 'aim'
  const holdFL = (aim, on, lift = 0) => { const sh = K.wp('bip_upperarm_R'); const fw = kfw(), rt = krt();
    const tg = sh.clone().addScaledVector(fw, 0.36).addScaledVector(rt, 0.02).add(V(0, -0.08 + lift, 0)); armTo(K, 'R', tg, V(-0.6, -0.7, -0.2).normalize());
    const hp = K.wp('bip_hand_R'); const d = aim.clone().sub(hp).normalize(); FL.set(hp.clone().addScaledVector(d, 0.05), d, on); FL.g.scale.setScalar(1.15); return FL.tip(); };
  // sentado na cama encostado na cabeceira, pernas esticadas, abracado em si mesmo
  const kidBed = (t, o = {}) => {
    const P = V(0.05, 0, 1.25);
    pose(K, t, Object.assign({ pos: P, yaw: Math.PI, expr: 0.5, breathe: 1.6, twitch: false, look: V(0.25, 1.0, -6), lookW: 0.8,
      arms: cc => { const fw = kfw(), rt = krt(); const uL = cc.wp('bip_upperarm_L'), uR = cc.wp('bip_upperarm_R');
        armTo(cc, 'R', uL.clone().lerp(cc.wp('bip_lowerarm_L'), 0.35).addScaledVector(fw, 0.07).add(V(0, -0.02, 0)), V(-0.3, -0.8, -0.4).normalize());
        armTo(cc, 'L', uR.clone().lerp(cc.wp('bip_lowerarm_R'), 0.45).addScaledVector(fw, 0.1).add(V(0, -0.05, 0)), V(0.3, -0.8, -0.4).normalize()); } }, o));
    for (const s of ['L', 'R']) { K.set('bip_hip_' + s, qx(-1.62)); K.set('bip_knee_' + s, qx(0.1)); K.set('bip_foot_' + s, qx(-0.2)); }
    K.root.updateMatrixWorld(true); const hp = K.wp('bip_hip_L').lerp(K.wp('bip_hip_R'), 0.5);
    K.root.position.add(V(P.x - hp.x, BED + 0.15 - hp.y, P.z - hp.z)); K.root.updateMatrixWorld(true);
  };
  const MO = await loadMocap(['120_19', '79_88', '80_43', '80_44']);
  const LEGS = { bip_pelvis: 1, bip_hip_L: 1, bip_knee_L: 1, bip_foot_L: 1, bip_hip_R: 1, bip_knee_R: 1, bip_foot_R: 1 };
  // menino sentado na cama com o tronco/bracos/cabeca de MOCAP de verdade (pernas esticadas no colchao)
  const kidBedMo = (clip, tc, ref = 0) => { const P = V(0.05, 0, 1.25);
    mocap(K, MO[clip], tc, { pos: P, yaw: Math.PI, inPlace: true, ground: false, ref, skip: LEGS });
    K.set('bip_pelvis', new THREE.Quaternion());
    for (const s of ['L', 'R']) { K.set('bip_hip_' + s, qx(-1.62)); K.set('bip_knee_' + s, qx(0.1)); K.set('bip_foot_' + s, qx(-0.2)); }
    K.offset('bip_pelvis', V()); K.root.updateMatrixWorld(true); const hp = K.wp('bip_hip_L').lerp(K.wp('bip_hip_R'), 0.5);
    K.root.position.add(V(P.x - hp.x, BED + 0.175 - hp.y, P.z - hp.z)); K.root.updateMatrixWorld(true); };
  // o menino andando devagar ate o armario (mocap) — mesmos parametros nos dois planos = continuidade no corte
  const KWP = V(0.78, 0, -2.25), KWY = Math.PI + 0.22;
  const kidWalk = tc => mocap(K, MO['120_19'], tc, { pos: KWP, yaw: KWY, ref: 9.9, dir: [9.9, 11.4] });
  const beamLight = (tip, tg, I = 1, ang = 0.3) => { L.spot(L.key, tip, tg, 60 * I, 0xfff0d6, ang); L.key.penumbra = 0.35; L.key.distance = 14; L.key.decay = 1.6; };
  const SH = [];

  // ===== 17) 20,70 – 22,77 "E tem outro detalhe bizarro que quase ninguem conecta:" — calma: a LANTERNA largada na cama,
  // orbita macro lenta rente ao lencol; no fundo, fora de foco, o armario com uma fresta e dois pontinhos amarelos.
  SH.push({ name: 'calma', a: 20.70, b: 22.77, vis: ['nfoxy'], seen: {}, fn(t) {
    const FLP = V(0.35, BED + 0.035, -1.35), FLD = V(-0.25, 0, -1).normalize();
    FL.set(FLP, FLD, 0); FL.g.scale.setScalar(1.6); foxIdle(t); D.set(0.14, 0);
    const u = (t - 20.70) / 2.07, a = 0.55 - 0.7 * u, R = 0.95 - 0.15 * u;
    const pos = FLP.clone().add(V(Math.sin(a) * R, 0.2 + 0.12 * u, Math.cos(a) * R));
    const tgt = FLP.clone().lerp(V(CL.cx, 1.25, -6.06), 0.3 + 0.25 * sm(t, 21.4, 22.6));
    const r = { pos, tgt, fov: 40, ap: 0.0034, focus: pos.distanceTo(FLP) * (1 + 4.5 * sm(t, 21.6, 22.5)), dust: 1.2, shaft: 1.1 };
    r.whip = whip5(t, 20.70, 22.77, 0, -1, 0.26, 0.22, 0.5);
    r.light = () => { nightRoom(L, 1.0); L.spot(L.key, V(-2.9, 2.6, 1.2), FLP, 24, 0x6a86ff, 0.35); L.key.penumbra = 0.8; L.key.distance = 12;
      L.pt(3, V(CL.cx, 1.2, -6.5), 0.8, 0xff4a30, 2.0); };
    r.fx = g => { FXN(g); g.uFlash.value = 0; }; r.pre = () => EG.set(F, r.pos, 0.8, 0.09, 0.1); return r; } });

  // ===== 18) 22,77 – 24,27 "se voce apontar" — o MENINO (o jogador do FNaF 4) anda devagar ate o armario, lanterna
  // desligada na mao; camera atras dele, na altura dele, acompanhando
  {
    SH.push({ name: 'apontar', a: 22.77, b: 24.27, vis: ['cchild'], seen: { cchild: [22.77, 24.27] }, fn(t) {
      D.set(0.0, 0);
      kidWalk(9.9 + (t - 22.77));
      const hp = K.wp('bip_hand_R'), d = hp.clone().sub(K.wp('bip_lowerarm_R')).normalize();
      FL.set(hp.clone().addScaledVector(d, 0.04), d, 0); FL.g.scale.setScalar(1.15);
      // travelling LATERAL rente ao chao: comeca nos pes/lanterna e sobe ate o rosto olhando o armario
      const kp = K.root.position.clone(), h = head(K); const u = e_io(clamp((t - 22.77) / 1.5));
      const r = { pos: kp.clone().add(V(1.15 - 0.2 * u, 0.32 + 0.75 * u, 0.25 - 0.45 * u)), tgt: hp.clone().lerp(h, 0.15 + 0.65 * u), fov: 50 - 8 * u }; r.dust = 0.9; r.shaft = 0.7; r.ap = 0.0016; r.mbk = 1.2;
      r.whip = whip5(t, 22.77, 24.27, -1, 0, 0.26, 0.22, 0.5);
      r.light = () => { nightRoom(L, 1.0); L.spot(L.key, V(-2.9, 2.6, 1.2), V(0.5, 0.8, -3.6), 22, 0x6a86ff, 0.5); L.key.penumbra = 0.8; L.key.distance = 12;
        L.spot(L.rim, V(2.9, 2.2, -5.4), head(K), 10, 0xff3a8a, 0.5); L.rim.distance = 6; };
      r.fx = FXN; return r; } });

    // ===== 19) 24,27 – 25,53 "a lanterna na hora certa" — de FRENTE pro menino (do lado do armario): CLICK, o feixe acende
    // na lente e ilumina o rosto dele de baixo
    SH.push({ name: 'clique', a: 24.27, b: 25.53, vis: ['cchild'], seen: { cchild: [24.27, 25.53] }, fn(t) {
      D.set(0.0, 0);
      kidWalk(11.4 + (t - 24.27) * 0.9);
      const on = sm(t, 24.42, 24.47);
      const aim = V(CL.cx + 0.1, 1.0, -6.06);
      const tip = holdFL(aim, on, 0.05 * sm(t, 24.3, 24.6));
      const h = head(K);
      const K2 = [{ t: 24.27, p: V(0.05, 0.95, -4.75), l: h.clone().add(V(0.05, -0.12, 0)), f: 36 }, { t: 25.53, p: V(0.2, 1.05, -4.55), l: h.clone().add(V(0.05, -0.08, 0)), f: 33 }];
      const r = path(t, K2); r.dust = 1.0 + 1.5 * on; r.shaft = 1.0; r.ap = 0.002;
      r.light = () => { nightRoom(L, 0.8); beamLight(tip, aim, on); L.pt(2, tip.clone().add(V(0, 0.1, -0.35)), 1.6 * on, 0xffe8c8, 2.2);
        L.spot(L.rim, V(-1.6, 2.4, -1.0), head(K), 9, 0x6a86ff, 0.5); L.rim.distance = 6; };
      r.fx = g => { FXN(g); g.uFlash.value = 0.5 * Math.exp(-Math.max(0, t - 24.44) * 9) * (t > 24.44 ? 1 : 0); };
      r.pre = () => BEAM.set(tip, aim, 0.5 * on); return r; } });
  }
  // ===== 20) 25,53 – 26,43 "para dentro do armario," — DENTRO do armario: o feixe entra pela fresta e o Foxy se encolhe,
  // braco na frente da cara
  SH.push({ name: 'feixe', a: 25.53, b: 26.43, vis: ['nfoxy'], seen: { nfoxy: [25.53, 26.43] }, fn(t) {
    const op = 0.45 + 0.1 * sm(t, 25.53, 26.43); D.set(op, 0.0);
    const k = sm(t, 25.6, 25.95);
    FC.pose('Hallway_Idle', 40 + t * 0.6, { pos: FP.clone().add(V(0.15 * k, 0, -0.12 * k)), yaw: 0.35 * k });
    const h = head(F); const fw = V(Math.sin(0.35 * k), 0, Math.cos(0.35 * k));
    const shR = F.wp('bip_upperarm_R');
    armTo(F, 'R', F.wp('bip_hand_R').lerp(h.clone().addScaledVector(fw, 0.45).add(V(-0.12, -0.05, 0)), k), V(-0.4, -0.7, -0.5).normalize());
    const src = V(-0.2, 1.0, -3.9), aim = V(CL.cx + 0.2, 1.6, -7.8);
    const K2 = [{ t: 25.53, p: V(-2.4, 1.45, -6.45), l: V(CL.cx - 0.15, 1.45, -6.75), f: 50 }, { t: 26.43, p: V(-2.15, 1.6, -6.5), l: V(CL.cx - 0.1, 1.55, -6.7), f: 46 }];
    const r = path(t, K2); r.dust = 1.6; r.shaft = 1.4; r.ap = 0.0014; r.shake = shk(0.5 * sm(t, 25.6, 25.8) * (1 - sm(t, 25.9, 26.3)), t);
    r.light = () => { L.hemi.intensity = 0.03; L.hemi.color.set(0x3a4a90); beamLight(src, aim, 1.3, 0.22); L.pt(2, V(CL.cx + 0.4, 0.2, -6.6), 1.2, 0xff2a3a, 3.2);
      L.spot(L.rim, V(CL.cx - 2.2, 2.6, -9.6), h, 12, 0x9a4dff, 0.5); L.rim.distance = 7; };
    r.fx = FXN; r.pre = () => { EG.set(F, r.pos, 0.4 * (1 - k), 0.06, 0.1); BEAM.set(src, aim, 0.16); }; return r; } });

  // ===== 21) 26,43 – 27,73 "aquele monstro gigante" — CONTRA-PLONGEE do chao: o Foxy enorme no feixe, boca abrindo
  SH.push({ name: 'gigante', a: 26.43, b: 27.73, vis: ['nfoxy'], seen: { nfoxy: [26.43, 27.73] }, fn(t) {
    D.set(1.25, 1.25);
    FC.pose('Hallway_Idle', 12 + t * 0.8, { pos: V(CL.cx, 0, -7.0), yaw: 0 });
    const h = head(F);
    const K2 = [{ t: 26.43, p: V(0.75, 0.22, -4.95), l: h.clone().add(V(0, -0.35, 0)), f: 62 }, { t: 27.73, p: V(0.55, 0.2, -5.35), l: h.clone().add(V(0, -0.1, 0)), f: 58 }];
    const r = path(t, K2); r.dust = 1.5; r.shaft = 1.3; r.ap = 0.0012; r.roll = -0.06 + 0.05 * sm(t, 26.43, 27.73);
    const src = V(0.2, 0.75, -3.2);
    r.light = () => { nightRoom(L, 0.6); beamLight(src, h.clone().add(V(0, -0.5, 0)), 1.2, 0.3); L.spot(L.rim, V(-1.8, 2.8, -10.5), h, 30, 0xff2a4a, 0.5); L.rim.distance = 8;
      L.ac(0, V(2.2, 0.1, -8.4), h, 10, 0x9a4dff, 0.5); L.acc[0].distance = 6; };
    r.fx = FXN; r.pre = () => { EG.set(F, r.pos, 1.0, 0.1, 0.1); BEAM.set(src, h.clone().add(V(0, -0.5, 0)), 0.3); }; return r; } });

  // ===== 22) 27,73 – 28,75 "simplesmente encolhe" — do quarto, plano medio: CLARAO, fumaca, o monstro encolhe ate sumir
  // e no lugar fica a pelucia
  {
    const TS = 28.22, TE = 28.5;
    SH.push({ name: 'encolhe', a: 27.73, b: 28.75, vis: ['nfoxy'], seen: { nfoxy: [27.73, 28.4] }, fn(t) {
      D.set(1.25, 1.25);
      const s = 1 - 0.93 * sm(t, TS, TE);
      FC.pose('Hallway_Idle', 14 + t * 0.8, { pos: V(CL.cx, 0, -7.0), yaw: 0, scale: s });
      F.root.visible = t < 28.36;
      PL.set(V(CL.cx, 0, -7.0), 0, sm(t, 28.36, 28.52));
      const K2 = [{ t: 27.73, p: V(0.5, 1.35, -3.25), l: V(CL.cx, 1.3, -7.0), f: 42 }, { t: 28.75, p: V(0.42, 1.0, -3.85), l: V(CL.cx, 0.45, -7.0), f: 36 }];
      const r = path(t, K2); r.dust = 1.4; r.shaft = 1.2; r.ap = 0.0014; r.shake = shk(1.0 * Math.exp(-Math.max(0, t - TS) * 6) * (t > TS ? 1 : 0), t);
      const src = V(0.6, 1.0, -3.6);
      r.light = () => { nightRoom(L, 0.8); beamLight(src, V(CL.cx, 0.9, -7.0), 1.2, 0.3); L.pt(3, V(CL.cx, 0.6, -6.6), 6 * Math.exp(-Math.abs(t - TS - 0.1) * 6), 0xffd2a0, 4); };
      r.fx = g => { FXN(g); g.uFlash.value = 0.5 * Math.exp(-Math.abs(t - TS - 0.08) * 14); };
      r.pre = () => { EG.set(F, r.pos, (1 - sm(t, TS, TS + 0.15)), 0.09 * s, 0.1); BEAM.set(src, V(CL.cx, 0.9, -7.0), 0.35);
        smoke.set(t, TS, V(CL.cx, 0.3, -7.0), { r: 0.45, rise: 1.6, size: 1.1, op: 0.45, life: 1.4, mode: 'burst' }); SP2.set(t, TS + 0.02, V(CL.cx, 0.6, -7.0), V(0, 1, 0.3), 2.2, 3.5); };
      return r; } });
  }
  // ===== 23) 28,75 – 30,51 "e vira uma pelucia inofensiva." — grua descendo ate a pelucia no feixe (a fumaca assentando)
  SH.push({ name: 'pelucia', a: 28.75, b: 30.51, vis: [], seen: {}, fn(t) {
    D.set(1.25, 1.25); const PP = V(CL.cx, 0, -7.0); PL.set(PP, 0, 1);
    const K2 = [{ t: 28.75, p: V(0.7, 2.15, -5.15), l: PP.clone().add(V(0, 0.1, 0)), f: 44 }, { t: 30.51, p: V(0.55, 0.42, -6.05), l: PP.clone().add(V(0, 0.24, 0)), f: 34 }];
    const r = path(t, K2); r.dust = 1.6; r.shaft = 1.3; r.ap = 0.004; r.focus = r.pos.distanceTo(PP);
    r.whip = whip5(t, 28.75, 30.51, 0, 1, 0.26, 0.22, 0.5);
    const src = V(0.6, 0.9, -4.0);
    r.light = () => { nightRoom(L, 0.6); beamLight(src, PP.clone().add(V(0, 0.2, 0)), 1.0, 0.22); L.pt(3, V(CL.cx - 0.6, 1.6, -8.5), 0.8, 0x9a4dff, 4); };
    r.fx = FXN; r.pre = () => { BEAM.set(src, PP.clone().add(V(0, 0.2, 0)), 0.3); smoke.set(t, 28.22, V(CL.cx, 0.3, -7.0), { r: 0.45, rise: 1.6, size: 1.1, op: 0.45, life: 2.4, mode: 'burst' }); }; return r; } });

  // ===== 24) 30,51 – 32,89 "Mas por que ele e o unico que funciona assim?" — rente a pelucia; atras dela, na parede do
  // fundo do armario, a SOMBRA projetada ainda e a do Nightmare Foxy
  SH.push({ name: 'sombra', a: 30.51, b: 32.89, vis: ['nfoxy'], seen: {}, fn(t) {
    D.set(1.3, 1.3); const PP = V(CL.cx + 0.05, 0, -7.2); PL.set(PP, -0.3, 1);
    FC.pose('Hallway_Idle', 20 + t * 0.7, { pos: V(CL.cx - 0.15, 0, -8.9), yaw: 0 });
    const src = V(CL.cx + 0.1, 0.4, -4.4);
    const K2 = [{ t: 30.51, p: V(0.95, 0.32, -6.35), l: PP.clone().add(V(0, 0.25, 0)), f: 40 }, { t: 32.89, p: V(0.75, 0.42, -6.6), l: V(CL.cx - 0.2, 1.9, -13.0), f: 46 }];
    const r = path(t, K2); r.dust = 1.0; r.shaft = 1.0; r.ap = 0.0036; r.focus = r.pos.distanceTo(PP) * (1 + 8 * sm(t, 31.3, 32.3)); r.whip = whip5(t, 30.51, 32.89, 1, 0, 0.26, 0.22, 0.5);
    r.light = () => { L.hemi.intensity = 0.02; L.hemi.color.set(0x3a4a90); L.spot(L.key, src, V(CL.cx - 0.2, 1.6, -13.0), 90, 0xfff0d6, 0.42); L.key.penumbra = 0.25; L.key.distance = 16; L.key.decay = 1.2;
      L.pt(3, V(CL.cx + 0.6, 0.25, -6.6), 0.5, 0xff3a3a, 2.5); };
    r.fx = FXN; r.pre = () => { SHD.on(); EG.off(); }; return r; } });

  // ===== 34) 47,75 – 49,15 "Ou seja, o Nightmare Foxy" — MATCH-CUT: a MESMA lente do pulo do irmao no flashback; agora e
  // noite e quem salta do armario e o Nightmare Foxy
  {
    const T0 = 47.9;
    SH.push({ name: 'match', a: 47.75, b: 49.15, vis: ['nfoxy'], seen: { nfoxy: [47.95, 49.15] }, fn(t) {
      D.set(1.5 * sm(t, T0 - 0.05, T0 + 0.12), 1.5 * sm(t, T0 - 0.04, T0 + 0.13));
      const u = sm(t, T0, T0 + 0.62), air = Math.sin(Math.PI * clamp((t - T0) / 0.62));
      FC.pose('Hallway_Idle', 21.5 + (t - T0) * 0.5, { pos: V(CL.cx - 0.22 + 0.08 * u, 0.08 * air, -7.4 + 2.3 * u), yaw: 0.1, ground: true, floor: 0.04, scale: 0.9 }); F.root.userData.hang = true;
      { const fw = V(Math.sin(0.22), 0, Math.cos(0.22)); const k = sm(t, T0 - 0.05, T0 + 0.25);
        for (const [sd, sg] of [['L', 1], ['R', -1]]) { const sh_ = F.wp('bip_upperarm_' + sd); armTo(F, sd, F.wp('bip_hand_' + sd).lerp(sh_.clone().addScaledVector(fw, 0.6).add(V(sg * 0.2, 0.12, 0)), k), V(sg * 0.6, -0.4, -0.5).normalize()); } }
      const r = { pos: JC.p0.clone().lerp(JC.p1, sm(t, 47.75, 49.15)), tgt: JC.l0.clone().lerp(JC.l1, sm(t, T0, T0 + 0.8)), fov: JC.f };
      r.shake = shk(1.2 * Math.exp(-Math.max(0, t - T0 - 0.3) * 4) * (t > T0 + 0.3 ? 1 : 0), t); r.dust = 1.2; r.shaft = 0.9; r.ap = 0.0012; r.mbk = 1.3;
      r.light = () => { nightRoom(L, 1.0); L.spot(L.key, V(-1.4, 2.85, -2.0), head(F), 40, 0x9ab4ff, 0.5); L.key.distance = 10;
        L.pt(3, V(CL.cx, 0.4, -6.5), 2.5, 0xff3a2a, 3.5); L.spot(L.rim, V(2.6, 2.6, -8.5), head(F), 20, 0x9a4dff, 0.5); L.rim.distance = 7; };
      r.fx = g => { FXN(g); g.uFlash.value = 0.55 * Math.exp(-Math.abs(t - 47.75) * 14); };
      r.pre = () => EG.set(F, r.pos, 1.0, 0.09, 0.1); return r; } });
  }
  // ===== 35) 49,15 – 50,43 "nao e um monstro aleatorio," — de CIMA, do canto do teto, girando: o Foxy parado no pe da
  // cama, olhando o menino encolhido — ele existe POR CAUSA do menino
  SH.push({ name: 'vigia', a: 49.15, b: 50.43, vis: ['nfoxy', 'cchild'], seen: { nfoxy: [49.15, 50.43] }, fn(t) {
    D.set(1.35, 1.35); kidBedMo('79_88', 2.0 + (t - 49.15), 2.0);
    const FPm = V(1.45, 0, -2.75); FC.pose('Hallway_Idle', 30 + t * 0.8, { pos: FPm, yaw: -0.34, ground: true });
    const u = sm(t, 49.15, 50.43);
    const pos = V(3.05 - 0.12 * u, 2.6 - 0.1 * u, -5.25 - 0.15 * u);
    const r = { pos, tgt: V(0.25 - 0.1 * u, 1.05, 0.2), fov: 50, roll: 0.12 - 0.2 * u, dust: 0.9, shaft: 0.7, ap: 0.0008, mbk: 1.2 };
    r.whip = whip5(t, 49.15, 50.43, 0, 1, 0.26, 0.22, 0.5);
    r.light = () => { nightRoom(L, 1.2); L.spot(L.key, V(-2.6, 2.9, 1.5), V(0.4, 0.6, -1.2), 30, 0x7a96ff, 0.6); L.key.distance = 12;
      L.pt(3, V(FPm.x + 0.3, 0.4, FPm.z - 0.8), 2.0, 0xff3a8a, 3.5); L.pt(4, V(1.9, 1.05, 1.75), 1.0, 0xffb466, 3.0); };
    r.fx = FXN; r.pre = () => EG.set(F, r.pos, 0.9, 0.09, 0.1); return r; } });

  // ===== 36) 50,43 – 51,77 "ele e o trauma real do garoto" — o menino na cama a noite, encolhido, chorando; push no rosto
  SH.push({ name: 'menino', a: 50.43, b: 51.77, vis: ['cchild'], seen: { cchild: [50.43, 51.77] }, fn(t) {
    D.set(0, 0); kidBedMo('80_43', 1.6 + (t - 50.43), 1.6);
    const h = head(K);
    const K2 = [{ t: 50.43, p: V(0.6, 1.35, 0.15), l: h.clone().add(V(0, -0.08, 0)), f: 40 }, { t: 51.77, p: V(0.25, 1.32, 0.62), l: h.clone().add(V(0, -0.02, 0)), f: 32 }];
    const r = path(t, K2); r.dust = 0.9; r.shaft = 0.8; r.ap = 0.0026;
    r.whip = whip5(t, 50.43, 51.77, 1, 0, 0.26, 0.22, 0.5);
    r.light = () => { nightRoom(L, 1.1); L.spot(L.key, V(-2.6, 2.7, -0.6), h, 18, 0x6a86ff, 0.45); L.key.penumbra = 0.7; L.key.distance = 9;
      L.pt(3, V(1.9, 1.05, 1.75), 1.6, 0xffb466, 3.0); };
    r.fx = FXN; r.pre = () => TR.set(t, K, 1); return r; } });

  // ===== 37) 51,77 – 53,33 "ganhando vida no pesadelo." — por tras da cabeca do menino: la no fundo o armario abre e o
  // Foxy da um passo pra fora, os olhos acendem
  SH.push({ name: 'ergue', a: 51.77, b: 53.33, vis: ['nfoxy', 'cchild'], seen: { nfoxy: [52.4, 53.33] }, fn(t) {
    kidBedMo('79_88', 4.0 + (t - 51.77), 4.0);
    const op = 1.2 * sm(t, 51.95, 52.5); D.set(op, op * 0.9);
    const u = sm(t, 52.2, 53.2);
    FC.pose('Hallway_Idle', 50 + t * 0.9, { pos: V(CL.cx, 0, -7.6 + 0.85 * u), yaw: 0 });
    const K2 = [{ t: 51.77, p: V(0.5, 1.62, 1.72), l: V(CL.cx, 1.25, -6.0), f: 34 }, { t: 53.33, p: V(0.35, 1.58, 1.45), l: V(CL.cx, 1.4, -6.0), f: 28 }];
    const r = path(t, K2); r.dust = 1.0; r.shaft = 0.9; r.ap = 0.0022; r.focus = r.pos.distanceTo(V(CL.cx, 1.4, -6.4));
    r.light = () => { nightRoom(L, 1.0); L.spot(L.key, V(-2.6, 2.7, -1.5), V(CL.cx, 1.2, -6.2), 20, 0x6a86ff, 0.5); L.key.distance = 12;
      L.pt(3, V(CL.cx, 0.6, -6.8), 2.6 * sm(t, 52.0, 52.6), 0xff2a2a, 4.0); L.pt(4, V(0.4, 2.4, 1.6), 0.6, 0x9a7cff, 3); };
    r.fx = FXN; r.pre = () => { EG.set(F, r.pos, sm(t, 52.5, 52.8), 0.14, 0.1); TR.set(t, K, 0.8); }; return r; } });

  // ===== 38) 53,33 – 55,59 "Na mente dele, o verdadeiro terror daquela casa" — VOO pelo corredor escuro (lado esquerdo),
  // la no fim o Foxy cruza correndo na frente do relogio
  SH.push({ name: 'corredor', a: 53.33, b: 55.59, vis: ['nfoxy'], seen: { nfoxy: [55.08, 55.59] }, fn(t) {
    D.set(0, 0);
    FC.pose('Hallway_Run', 2 + (t - 53.33), { pos: V(3.5, 0, -15.32), yaw: -Math.PI / 2 + 0.34, mode: 'anchor', refT: 2, ground: true }); groundLift(F, 0); const x = F.wp('bip_pelvis').x;
    const K2 = [{ t: 53.33, p: V(-5.0, 2.2, 0.9), l: V(-5.0, 1.6, -6.0), f: 50 }, { t: 54.5, p: V(-5.1, 1.85, -6.5), l: V(-4.9, 1.4, -14.0), f: 46 }, { t: 55.59, p: V(-4.85, 1.5, -11.4), l: V(-4.3, 1.3, -15.5), f: 40 }];
    const r = path(t, K2, { v0: true }); r.roll = 0.08 * Math.sin((t - 53.33) * 2.2); r.dust = 1.3; r.shaft = 1.0; r.ap = 0.0012; r.mbk = 1.4;
    r.whip = whip5(t, 53.33, 55.59, 1, -1, 0.26, 0.22, 0.5);
    r.light = () => { L.hemi.intensity = 0.05; L.hemi.color.set(0x3a4a90); L.spot(L.key, V(-5.0, 2.9, -9.0), V(-5.0, 0.2, -14.0), 22, 0x6a86ff, 0.6); L.key.distance = 12;
      L.pt(0, V(-5.5, 1.6, -16.2), 2.0, 0xffb060, 5); L.pt(1, V(-4.5, 2.6, -3.0), 0.8, 0x9a7cff, 6); L.pt(3, F.wp('bip_spine').add(V(0, 0.4, 1.2)), 2.4, 0xff3a3a, 5); L.spot(L.rim, V(-3.0, 2.8, -12.5), F.wp('bip_spine'), 25, 0x9a7cff, 0.5); L.rim.distance = 8; };
    r.fx = FXN; r.pre = () => EG.set(F, r.pos, 0.9, 0.1, 0.1); return r; } });

  // ===== 39) 55,59 – 57,03 "nunca foi um robo assassino," — o Foxy no quarto se DESFAZ em fumaca e fagulhas
  {
    const TD = 55.85;
    SH.push({ name: 'fumaca', a: 55.59, b: 57.03, vis: ['nfoxy'], seen: { nfoxy: [55.59, 56.3] }, fn(t) {
      D.set(1.3, 1.3);
      const FPd = V(-0.9, 0, -3.9); FC.pose('Hallway_Idle', 60 + t * 0.7, { pos: FPd, yaw: 0.35 });
      const k = 1 - sm(t, TD, 56.75); FAD.set(Math.max(0.0, k)); F.root.visible = k > 0.02;
      const h = head(F);
      const K2 = [{ t: 55.59, p: V(0.9, 1.5, -1.95), l: h.clone().add(V(0, -0.35, 0)), f: 40 }, { t: 57.03, p: V(0.45, 1.35, -2.25), l: V(-0.9, 1.4, -3.9), f: 44 }];
      const r = path(t, K2); r.dust = 1.4; r.shaft = 1.0; r.ap = 0.0016; r.whip = whip5(t, 55.59, 57.03, -1, 0, 0.26, 0.22, 0.5);
      r.light = () => { nightRoom(L, 1.1); L.spot(L.key, V(2.5, 2.8, -0.5), FPd.clone().add(V(0, 1.2, 0)), 30, 0x7a96ff, 0.45); L.key.distance = 10;
        L.pt(3, FPd.clone().add(V(0, 1.2, 0.4)), 2.2 * (1 - k) * k * 4, 0xff7a2a, 3.5); };
      r.fx = FXN;
      r.pre = () => { EG.set(F, r.pos, k, 0.08, 0.1); smoke.set(t, TD, FPd.clone().add(V(0, 0.9, 0)), { r: 0.5, rise: 1.4, size: 1.0, op: 0.5, life: 1.6, mode: 'rise', dir: V(0, 0.6, 0) });
        SP.set(t, TD + 0.1, FPd.clone().add(V(0, 1.4, 0)), V(0, 1, 0), 2.6, 2.2); }; return r; } });
  }
  // ===== 40) 57,03 – 58,45 "mas o proprio irmao" — no escuro do ARMARIO, entre as listras de luz da veneziana: o Michael
  // de mascara de Foxy, parado, a cabeca inclinada
  const mich = (t, o = {}) => mocap(M, MO['80_44'], 6.0 + (t - 57.03) * 0.55, { pos: V(CL.cx, 0, -7.85), yaw: 0, inPlace: true, ref: 6.0 });
  const michOld = (t, o = {}) => pose(M, t, Object.assign({ pos: V(CL.cx, 0, -7.85), yaw: 0, expr: 0.4, breathe: 1.4, twitch: false, look: V(CL.cx, 1.35, -4.0), lookW: 0.6, headTilt: 0.12,
    arms: cc => { for (const [s, sg] of [['L', 1], ['R', -1]]) { const sh = cc.wp('bip_upperarm_' + s); armTo(cc, s, sh.clone().add(V(sg * 0.12, -0.52, 0.16)), V(sg * 0.5, -0.5, -0.6).normalize()); } } }, o));
  SH.push({ name: 'irmao', a: 57.03, b: 58.45, vis: ['mafton'], seen: { mafton: [57.03, 58.45] }, fn(t) {
    D.set(0.0, 0); mich(t);
    const h = head(M);
    const K2 = [{ t: 57.03, p: V(0.95, 1.1, -6.3), l: h.clone().add(V(0, -0.35, 0)), f: 44 }, { t: 58.45, p: V(0.6, 1.3, -6.45), l: h.clone().add(V(0, -0.15, 0)), f: 38 }];
    const r = path(t, K2); r.dust = 0.8; r.shaft = 1.2; r.ap = 0.002;
    r.light = () => { L.hemi.intensity = 0.015; L.hemi.color.set(0x3a4a90); L.spot(L.key, V(CL.cx - 0.3, 1.45, -6.2), h.clone().add(V(0, -0.3, 0)), 14, 0x8aa2ff, 0.55); L.key.penumbra = 0.2; L.key.distance = 8; L.key.map = COOK;
      L.spot(L.rim, V(CL.cx - 1.8, 2.6, -9.6), h, 10, 0xff3a5a, 0.5); L.rim.distance = 6; };
    r.fx = FXN; return r; } });
  // ===== 41) 58,45 – 60,0 "atras daquela mascara." — push lento nos OLHOS de verdade atras dos buracos da mascara; apaga
  SH.push({ name: 'olhos', a: 58.45, b: 60.0, vis: ['mafton'], seen: { mafton: [58.45, 59.6] }, fn(t) {
    D.set(0.0, 0); mich(t, { lookW: 0.85, look: V(CL.cx, 1.45, -5.0) });
    const e = M.wp('bip_eye_L').lerp(M.wp('bip_eye_R'), 0.5);
    const K2 = [{ t: 58.45, p: e.clone().add(V(0.12, -0.02, 0.75)), l: e.clone(), f: 34 }, { t: 60.0, p: e.clone().add(V(0.03, 0.0, 0.26)), l: e.clone(), f: 28 }];
    const r = path(t, K2); r.dust = 0.4; r.shaft = 0.6; r.ap = 0.0028; r.focus = r.pos.distanceTo(e);
    r.light = () => { L.hemi.intensity = 0.012; L.hemi.color.set(0x3a4a90); L.spot(L.key, V(CL.cx - 0.25, 1.5, -6.2), e, 12, 0x8aa2ff, 0.45); L.key.penumbra = 0.2; L.key.distance = 6; L.key.map = COOK;
      L.pt(3, e.clone().add(V(0, -0.35, 0.3)), 0.25, 0xff3a3a, 1.2); };
    r.fx = g => { FXN(g); g.uFade.value = sm(t, 59.55, 59.95); }; return r; } });

  return SH;
}
