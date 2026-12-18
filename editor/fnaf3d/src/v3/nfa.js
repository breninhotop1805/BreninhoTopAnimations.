// Video 8 — NOITE na casa do FNaF 4 (fnaf4_map.glb, escala 1). Planos 1–16: intro no armario, o rosto do Nightmare Foxy,
// planta do quarto, a porta fechando, cartela FNaF 4 no corredor do relogio, cama/portas, janela com luar, Nightmare
// Bonnie/Chica/Freddy nos corredores, Chica na porta, Foxy no armario, olho, POV pela fresta, garra abrindo, JUMPSCARE.
// Medidas: quarto x ±3,43, z -6..2 (teto 3); cama x ±1,57, z -1,78..2,01; armario (vao) x -0,8..1,3 em z -6,06, dentro
// x ±3,43, z -13..-6,1; corredores laterais x ±(3,53..6,53), z -17..2; corredor do fundo z -17..-14; portas x ±3,48, z -1,94..-3,32.
import * as THREE from 'three';
import { smooth, clamp, e_io, e_out } from '../core.js';
import { pose, planWalk } from '../anim.js';
import { V, head, chest } from '../v2/common.js';
import { path, whip5, rl } from './cam5.js';
import { puffs, armTo, flashlight } from './sbkit.js';
import { closet, CL, clipper, eyeGlow, louverCookie } from './nfkit.js';
import { loadMocap, mocap } from '../mocap.js';

const sm = (t, a, b) => smooth(rl(t, a, b));
const shk = (a, t) => (a > 0.005 ? V(0.03 * a * Math.sin(t * 83), 0.024 * a * Math.cos(t * 71), 0) : undefined);
export const FXN = g => { g.uVig.value = 0.55; g.uSat.value = 1.1; };

// luz de noite compartilhada (quarto) — lua azul, roxo de lado, rosa baixo, abajur da comoda bem fraco
export function nightRoom(L, I = 1) {
  L.hemi.intensity = 0.06 * I; L.hemi.color.set(0x3a4a90); L.hemi.groundColor.set(0x08060a);
  L.ac(0, V(-2.6, 2.9, 1.7), V(0.4, 0.2, -4.5), 16 * I, 0x5a7cff, 0.6);
  L.ac(1, V(3.0, 0.35, -0.8), V(0.0, 1.8, -5.5), 7 * I, 0xff3a8a, 0.65);
  L.pt(0, V(3.05, 1.68, -5.38), 0.9 * I, 0xffbf73, 2.6);
  L.pt(1, V(0, 2.75, -2.0), 0.45 * I, 0x8ea0ff, 7);
}

export async function build(ctx) {
  const { C, L, scene, map, cam } = ctx;
  const { nfoxy: F, nbonnie: B, nchica: CH, nfreddy: FR, cchild: KC } = C;
  const MO = await loadMocap(['77_29', '120_08', '120_15', '91_18']); const LV = louverCookie();
  const D = closet(scene, map);
  const FLs = flashlight(scene); FLs.g.scale.setScalar(1.6); FLs.set(V(0.15, 0.8, -1.25), V(1, 0, -0.35).normalize(), 0);   // lanterna largada na cama
  const FC = clipper(F), FRC = clipper(FR), BC = clipper(B);
  const EG = eyeGlow(scene, 0xffc23a);
  const dust = puffs(scene, 26, 0x6a6a8a);
  // porta lateral DIREITA do quarto (folha do mapa) numa dobradica (z -3,319): abre pra dentro do quarto (-x)
  const doorR = new THREE.Group(); doorR.position.set(3.48, 0, -3.319); scene.add(doorR);
  { const dl = []; map.traverse(o => { if (o.isMesh && /^BDoor_Right_(Doorframe|DoorHandle)_0$/.test(o.name)) dl.push(o); }); dl.forEach(o => doorR.attach(o)); }
  const setDoorR = a => { doorR.rotation.y = -a; doorR.updateMatrixWorld(true); };
  ctx.extraReset = () => { EG.off(); dust.off(); D.set(0); setDoorR(0); F.root.userData.hang = false; L.key.map = null; FLs.g.scale.setScalar(1.6); FLs.set(V(0.15, 0.8, -1.25), V(1, 0, -0.35).normalize(), 0); };
  ctx.checkAllow = (n, o, p) => { if (o && o.userData && o.userData.noCheck) return true; const sh = window.APP._shot, T = window.APP._t ?? 0; if (!sh || !o) return false;
    // Foxy ESCONDIDO atras das folhas do armario (e a ideia do plano) / a Chica ainda no corredor antes da porta abrir
    if (n === null && /portaArmario|batente/.test(o.name) && /^(intro|unico|esconde|fresta)$/.test(sh.name)) return true;
    if (n === null && sh.name === 'invadir' && T < 13.35) return true;
    if (n === null && /portaArmario/.test(o.name) && sh.name === 'nome' && T < 1.75) return true;   // as folhas ainda ESTOURANDO pra fora
    // a garra agarra a BORDA da folha por fora: o ponto (vertice) fica fora do solido da folha
    if (n === 'nfoxy' && o.name === 'portaArmario' && sh.name === 'fresta') { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); return !o.geometry.boundingBox.containsPoint(o.worldToLocal(p.clone())); }
    return false; };
  F.root.traverse(o => { if (o.isMesh) o.castShadow = true; });

  const FP = V(CL.cx, 0, -7.45);                     // Foxy dentro do armario, de frente pra porta (+z)
  const foxIdle = (t, k = 0) => FC.pose('Hallway_Idle', 8 + t * 0.9 + k, { pos: FP, yaw: 0 });
  const eye = () => F.wp('bip_eye_L').add(F.wp('bip_eye_R')).multiplyScalar(0.5);
  const inCloset = (I = 1, crack = 0.3) => {        // dentro do armario: luz da fresta (azul) + vermelho de baixo
    L.hemi.intensity = 0.03; L.hemi.color.set(0x3a4a90);
    L.spot(L.key, V(CL.cx + 0.6, 2.2, -3.6), V(CL.cx - 0.1, 1.3, -7.2), 10 * I * (0.25 + crack), 0x8aa2ff, 0.32); L.key.penumbra = 0.5; L.key.distance = 9;
    L.spot(L.rim, V(CL.cx - 2.2, 2.6, -9.6), head(F), 18 * I, 0x9a4dff, 0.5); L.rim.distance = 7;
    L.pt(2, V(CL.cx + 0.4, 0.2, -6.6), 1.6 * I, 0xff2a3a, 3.2);
  };
  const SH = [];

  // ===== 1) 0,00 – 1,62 "Existe um motivo perturbador" — INTRO: DENTRO do armario, colado no rosto do Nightmare Foxy;
  // a lanterna do menino varre la fora e as LISTRAS da veneziana correm pelo rosto dele; orbita rapida do perfil pra frente
  {
    SH.push({ name: 'intro', a: 0, b: 1.62, vis: ['nfoxy'], seen: { nfoxy: [0.0, 1.62] }, fn(t) {
      D.set(0, 0); foxIdle(t, 2); const h = head(F); const u = e_io(clamp(t / 1.62));
      const ang = 1.35 - 0.8 * u, R = 1.02 - 0.24 * u;
      const r = { pos: h.clone().add(V(Math.sin(ang) * R, -0.18 + 0.12 * u, Math.cos(ang) * R)), tgt: h.clone().add(V(0, -0.02, 0.15)), fov: 64 - 14 * u, roll: 0.12 * (1 - u) };
      r.whip = whip5(t, 0, 1.62, 0, 1, 0.3, 0.22, 0.5); r.mbk = 1.3; r.dust = 0.9; r.shaft = 0.6; r.ap = 0.0016;
      const sw = Math.sin(t * 3.2) * 0.55;   // feixe varrendo
      r.light = () => { inCloset(0.9, 0.2); L.key.map = LV;
        L.spot(L.key, V(CL.cx + 0.2 + sw, 1.55, -6.12), h.clone().add(V(-sw * 0.4, 0, 0)), 55, 0xb8c8ff, 0.5); L.key.penumbra = 0.35; L.key.distance = 4; L.key.decay = 1.2;
        L.pt(3, V(CL.cx - 0.1, 0.5, -6.6), 1.6, 0xff3a2a, 2.0); };
      r.fx = g => { FXN(g); g.uFlash.value = 0.5 * (1 - sm(t, 0, 0.14)); };
      r.pre = () => EG.set(F, r.pos, sm(t, 0.25, 0.5), 0.07, 0.1);
      return r; } });
  }
  // ===== 2) 1,62 – 2,84 "pelo qual Nightmare Foxy" — as portas ESTOURAM: ele aparece INTEIRO no batente, contra-plongee do
  // carpete, camera recuando rapido
  {
    SH.push({ name: 'nome', a: 1.62, b: 2.84, vis: ['nfoxy'], seen: { nfoxy: [1.7, 2.84] }, fn(t) {
      const op = 1.55 * e_out(clamp((t - 1.66) / 0.18)); D.set(op, op);
      const lean = sm(t, 1.68, 2.2);
      FC.pose('Hallway_Idle', 14 + t, { pos: FP.clone().add(V(0, 0, 0.55 * lean)), yaw: 0 });
      const h = head(F), u = sm(t, 1.62, 2.84);
      const r = { pos: V(0.55 - 0.15 * u, 0.32 + 0.1 * u, -4.15 + 1.0 * u), tgt: h.clone().add(V(0, -0.45 + 0.2 * u, 0)), fov: 54 - 6 * u };
      r.whip = whip5(t, 1.62, 2.84, 1, 0, 0.3, 0.22, 0.5); r.mbk = 1.2; r.dust = 1.0; r.shaft = 0.8; r.ap = 0.0014;
      const slam = Math.exp(-Math.max(0, t - 1.84) * 7) * (t > 1.84 ? 1 : 0); r.shake = shk(0.9 * slam, t);
      r.light = () => { nightRoom(L, 1.0); inCloset(1.3, 1.0); L.spot(L.key, V(1.2, 0.2, -3.6), h, 30, 0x8aa2ff, 0.45); L.key.distance = 8;
        L.spot(L.rim, V(CL.cx, 2.6, -8.2), h, 40, 0xff3a2a, 0.6); L.rim.distance = 6; };
      r.fx = FXN; r.pre = () => { EG.set(F, r.pos, 1.0, 0.07, 0.1); dust.set(t, 1.84, V(CL.cx, 0.1, -5.9), { r: 1.0, rise: 0.5, size: 0.5, op: 0.3, life: 0.9, mode: 'burst' }); };
      return r; } });
  }
  // ===== 3) 2,84 – 3,70 "e o unico monstro que" — os OUTROS tres andando (mocap) em fila pelo corredor do fundo, silhuetas
  // contra a luz vermelha; camera baixa no fim do corredor subindo
  {
    SH.push({ name: 'unico', a: 2.84, b: 3.70, vis: ['nfreddy', 'nbonnie', 'nchica'], seen: { nfreddy: [2.84, 3.7] }, fn(t) {
      const tc = 3.5 + (t - 2.84) * 1.3;
      mocap(FR, MO['77_29'], tc, { pos: V(0.9, 0, -15.2), yaw: Math.PI / 2, ref: 3.5, dir: [3.5, 7], headUp: 0.2, liftAuto: [3.5, 4.65] });
      mocap(B, MO['77_29'], tc + 2.0, { pos: V(-1.7, 0, -15.85), yaw: Math.PI / 2, ref: 5.5, dir: [5.5, 9], headUp: 0.2, liftAuto: [5.5, 6.65] });
      mocap(CH, MO['77_29'], tc + 4.5, { pos: V(-4.4, 0, -15.35), yaw: Math.PI / 2, ref: 8.0, dir: [8, 11.5], headUp: 0.2, liftAuto: [8.0, 9.15] });
      const u = sm(t, 2.84, 3.7), hf = head(FR);
      const r = { pos: V(4.9 - 0.35 * u, 2.3 + 0.12 * u, -14.95 - 0.1 * u), tgt: V(-1.2, 0.55, -15.5), fov: 48 - 3 * u };
      r.dust = 1.0; r.shaft = 1.0; r.ap = 0.0012; r.whip = whip5(t, 2.84, 3.7, -1, 0, 0.26, 0.22, 0.5);
      r.light = () => { L.hemi.intensity = 0.04; L.hemi.color.set(0x3a4a90);
        L.spot(L.rim, V(-4.6, 2.4, -15.5), hf, 60, 0xff2a3a, 0.5); L.rim.distance = 12;
        L.spot(L.key, V(3.6, 2.8, -14.8), hf, 14, 0x7a8cff, 0.6); L.key.distance = 9; L.pt(0, V(-2.0, 2.7, -15.5), 1.0, 0xffb070, 4); };
      r.fx = FXN; return r; } });
  }
  // ===== 4) 3,70 – 4,88 "se esconde dentro do armario" — travelling lateral rente as portas; os olhos recuam e a folha FECHA
  {
    const K = [
      { t: 3.70, p: V(2.3, 1.5, -3.7), l: V(0.75, 1.38, -5.75), f: 42 },
      { t: 4.88, p: V(-1.2, 1.25, -3.75), l: V(0.05, 1.3, -5.75), f: 42 }];
    SH.push({ name: 'esconde', a: 3.70, b: 4.88, vis: ['nfoxy'], seen: {}, fn(t) {
      const r = path(t, K); const back = sm(t, 3.8, 4.5);
      FC.pose('Hallway_Idle', 12 + t, { pos: FP.clone().add(V(0, 0, -0.5 * back)), yaw: 0 });
      const op = 0.42 * (1 - sm(t, 4.1, 4.62) ** 1.6); D.set(op, 0.0);
      const slam = Math.exp(-Math.max(0, t - 4.62) * 9) * (t > 4.62 ? 1 : 0);
      r.shake = shk(0.5 * slam, t); r.dust = 0.6; r.shaft = 0.5; r.ap = 0.0018;
      r.light = () => { nightRoom(L, 1.1); inCloset(1.0, op); L.spot(L.key, V(1.6, 2.8, -1.2), V(0.25, 1.0, -6.06), 12, 0xaac0ff, 0.45); L.key.distance = 10; L.pt(3, V(CL.cx - 0.1, 1.2, -6.5), 2.0 * (1 - sm(t, 4.3, 4.62)), 0xff4a30, 2.0); };
      r.fx = FXN; r.pre = () => { EG.set(F, r.pos, 0.9 * (1 - sm(t, 4.3, 4.6)), 0.08, 0.12); dust.set(t, 4.62, V(CL.cx, 0.1, -5.9), { r: 0.9, rise: 0.4, size: 0.5, op: 0.25, life: 0.9, mode: 'burst' }); };
      return r; } });
  }
  // ===== 5) 4,88 – 5,96 "em FNAF 4." — FLASH + cartela (na pos) sobre o corredor do fundo com o relogio de pendulo (vazio)
  {
    const K = [{ t: 4.88, p: V(-2.4, 1.55, -14.55), l: V(-5.5, 1.35, -16.6), f: 48 }, { t: 5.96, p: V(-3.55, 1.45, -15.05), l: V(-5.5, 1.4, -16.6), f: 44 }];
    SH.push({ name: 'fnaf4', a: 4.88, b: 5.96, vis: [], seen: {}, fn(t) {
      const r = path(t, K); r.dust = 0.8; r.shaft = 0.7; r.ap = 0.0014;
      r.light = () => { L.hemi.intensity = 0.07; L.hemi.color.set(0x3a4a90);
        L.spot(L.key, V(-3.0, 2.85, -14.3), V(-5.5, 1.0, -16.7), 22, 0xffc890, 0.5); L.key.distance = 8;
        L.ac(0, V(-0.5, 2.6, -15.5), V(-5.5, 1.6, -16.5), 14, 0x6a5cff, 0.5); L.pt(0, V(-5.0, 2.7, -15.5), 1.2, 0xffd2a0, 5); };
      r.fx = g => { FXN(g); g.uFlash.value = 0.9 * (1 - sm(t, 4.88, 5.1)); };
      return r; } });
  }
  // ===== 6) 5,96 – 7,88 "Repara bem na diferenca de comportamento" — o MENINO anda devagar pelo quarto escuro olhando em
  // volta (mocap), lanterna na mao; a camera gira em volta dele
  {
    SH.push({ name: 'repara', a: 5.96, b: 7.88, vis: ['cchild'], seen: { cchild: [5.96, 7.88] }, fn(t) {
      FLs.off(); mocap(KC, MO['91_18'], 3.0 + (t - 5.96) * 1.1, { pos: V(0.9, 0, -2.0), yaw: Math.PI, ref: 3.0, dir: [3.0, 5.2] });
      const hp = KC.wp('bip_hand_R'), d = hp.clone().sub(KC.wp('bip_lowerarm_R')).normalize();
      FLs.set(hp.clone().addScaledVector(d, 0.04), d, 1); FLs.g.scale.setScalar(1.15);
      const h = head(KC), u = e_io(clamp((t - 5.96) / 1.92)), a = 2.55 + 1.2 * u, R = 1.35 - 0.2 * u;
      const r = { pos: h.clone().add(V(Math.sin(a) * R, -0.15 + 0.1 * u, Math.cos(a) * R)), tgt: h.clone().add(V(0, -0.2, 0)), fov: 48 };
      r.dust = 0.8; r.shaft = 0.6; r.ap = 0.0012; r.whip = whip5(t, 5.96, 7.88, 0, 1, 0.3, 0.22, 0.5);
      r.light = () => { nightRoom(L, 0.9); const tip = hp.clone().addScaledVector(d, 0.12);
        L.spot(L.key, tip, tip.clone().addScaledVector(d, 3), 40, 0xfff0d0, 0.42); L.key.penumbra = 0.35; L.key.distance = 9;
        L.spot(L.rim, V(-1.5, 2.6, -4.5), h, 16, 0x8a4dff, 0.5); L.rim.distance = 6; L.pt(5, V(4.6, 1.2, -2.6), 1.6, 0xffa040, 3.5); };
      r.fx = FXN; return r; } });
  }
  // ===== 7) 7,88 – 9,80 "entre os animatronicos durante a noite." — corredor da direita, LUAR em fachos: a Nightmare Chica
  // vem andando curvada (mocap) direto pra lente; camera baixa recuando na frente dela
  {
    SH.push({ name: 'noite', a: 7.88, b: 9.80, vis: ['nchica'], seen: { nchica: [8.0, 9.8] }, fn(t) {
      mocap(CH, MO['77_29'], 3.5 + (t - 7.88) * 1.25, { pos: V(5.0, 0, -12.6), yaw: 0, ref: 3.5, dir: [3.5, 7.5], headUp: 0.2, liftAuto: [3.5, 5.9] });
      const h = head(CH), cz = CH.root.position.z, u = sm(t, 7.88, 9.8);
      const r = { pos: V(4.55 + 0.2 * u, 0.6 + 0.2 * u, cz + 2.3 - 0.5 * u), tgt: CH.root.position.clone().add(V(0, 1.55, 0)), fov: 48 - 4 * u, roll: 0.05 * Math.sin(t * 1.7) };
      r.dust = 1.0; r.shaft = 1.0; r.ap = 0.0012; r.whip = whip5(t, 7.88, 9.80, 1, 0, 0.26, 0.22, 0.5);
      r.light = () => { L.hemi.intensity = 0.05; L.hemi.color.set(0x3a4a90);
        L.spot(L.key, V(6.42, 2.25, -9.0), V(4.2, 0.0, -9.5), 34, 0x8fb0ff, 0.42); L.key.penumbra = 0.35; L.key.distance = 8;
        L.ac(0, V(6.42, 2.25, -11.5), V(4.2, 0.0, -12.0), 26, 0x8fb0ff, 0.42); L.acc[0].penumbra = 0.35; L.acc[0].distance = 8;
        L.spot(L.rim, V(4.0, 2.8, -15.0), h, 40, 0xff3a8a, 0.5); L.rim.distance = 8; L.pt(0, V(5.6, 1.4, -8.0), 1.0, 0xffb070, 3.5); };
      r.fx = FXN; return r; } });
  }
  // ===== 8) 9,80 – 10,70 "Enquanto o Bonnie," — Nightmare Bonnie ESPREITANDO rapido (mocap) pelo corredor da esquerda
  {
    SH.push({ name: 'bonnie', a: 9.80, b: 10.70, vis: ['nbonnie'], seen: { nbonnie: [9.8, 10.7] }, fn(t) {
      mocap(B, MO['120_08'], 2.0 + (t - 9.8) * 1.3, { pos: V(-5.0, 0, -9.8), yaw: 0, ref: 2.0, dir: [2.0, 6.0], headUp: 0.2, liftAuto: [2.0, 3.2] });
      const hb = head(B), bz = B.root.position.z;
      const bt = B.root.position.clone().add(V(0, 1.7, 0)); const K = [{ t: 9.80, p: V(-4.45, 0.45, bz + 2.0), l: bt.clone().add(V(0, -0.1, 0)), f: 52 }, { t: 10.70, p: V(-4.7, 0.4, bz + 1.6), l: bt.clone().add(V(0, 0.05, 0)), f: 48 }];
      const r = path(t, K); r.dust = 0.7; r.shaft = 0.6; r.ap = 0.0014; r.whip = whip5(t, 9.8, 10.7, -1, 0, 0.26, 0.22, 0.5);
      r.light = () => { L.hemi.intensity = 0.05; L.hemi.color.set(0x3a4a90);
        L.spot(L.key, V(-4.2, 2.85, bz + 2.5), chest(B), 26, 0xb8c6ff, 0.5); L.key.distance = 8;
        L.spot(L.rim, V(-5.8, 2.8, bz - 3.0), hb, 40, 0x8a4dff, 0.5); L.rim.distance = 7; L.pt(0, V(-6.3, 1.35, -3.2), 1.6, 0xffb070, 4); };
      r.fx = FXN; return r; } });
  }
  // ===== 9) 10,70 – 11,44 "a Chica" — contra-plongee da Nightmare Chica na porta do quarto; a cabeca vira pra lente
  {
    const CP = V(4.75, 0, -2.75);
    SH.push({ name: 'chica', a: 10.70, b: 11.44, vis: ['nchica'], seen: { nchica: [10.7, 11.44] }, fn(t) {
      const K = [{ t: 10.70, p: V(3.95, 0.42, -0.95), l: CP.clone().add(V(0, 1.95, 0)), f: 46 }, { t: 11.44, p: V(4.25, 0.38, -1.15), l: CP.clone().add(V(0, 1.85, 0)), f: 42 }];
      const r = path(t, K);
      pose(CH, t, { pos: CP, yaw: -Math.PI / 2 + 0.25, look: r.pos.clone().add(V(0, 1.1, 0)), lookW: 0.55 * sm(t, 10.85, 11.2), twitch: false, jaw: 0.25 + 0.2 * sm(t, 11.0, 11.3), expr: 1.2, breathe: 1.3, lean: 0.12 });
      r.dust = 0.6; r.shaft = 0.5; r.ap = 0.0015;
      r.light = () => { L.hemi.intensity = 0.05; L.hemi.color.set(0x3a4a90);
        L.spot(L.key, V(3.9, 2.85, -1.0), chest(CH), 22, 0xffd8a8, 0.5); L.key.distance = 7;
        L.spot(L.rim, V(5.8, 2.6, -5.0), head(CH), 46, 0xff3a8a, 0.5); L.rim.distance = 7; L.ac(0, V(4.1, 0.1, -1.6), head(CH), 10, 0x5a7cff, 0.5); };
      r.fx = FXN; return r; } });
  }
  // ===== 10) 11,44 – 12,80 "e o Freddy vem pelos corredores" — Nightmare Freddy arrastando o corpo (mocap) pelo corredor
  // do fundo; travelling lateral acompanhando, perto
  {
    SH.push({ name: 'freddy', a: 11.44, b: 12.80, vis: ['nfreddy'], seen: { nfreddy: [11.44, 12.8] }, fn(t) {
      mocap(FR, MO['120_15'], 3.4 + (t - 11.44) * 1.1, { pos: V(2.6, 0, -15.6), yaw: -Math.PI / 2, ref: 3.4, dir: [3.4, 5.0], headUp: 0.12, liftAuto: [3.4, 4.95] });
      const fp = FR.wp('bip_pelvis'), c = FR.root.position.clone().add(V(0, 1.5, 0));   // alvo na raiz (macio), nao no peito que balanca
      const K = [{ t: 11.44, p: V(fp.x - 1.9, 0.75, -14.25), l: c.clone().add(V(-0.2, 0.42, 0)), f: 50 }, { t: 12.80, p: V(fp.x - 2.2, 1.0, -14.3), l: c.clone().add(V(-0.25, 0.5, 0)), f: 48 }];
      const r = path(t, K); r.dust = 0.7; r.shaft = 0.5; r.ap = 0.0014;
      r.light = () => { L.hemi.intensity = 0.05; L.hemi.color.set(0x3a4a90);
        L.spot(L.key, V(fp.x - 1.6, 2.85, -14.4), c, 24, 0xffcfa0, 0.55); L.key.distance = 7;
        L.spot(L.rim, V(fp.x + 2.4, 2.6, -16.6), head(FR), 40, 0x6a5cff, 0.5); L.rim.distance = 7; L.pt(0, V(0, 2.75, -15.5), 1.4, 0xffd2a0, 5); };
      r.fx = FXN; return r; } });
  }
  // ===== 11) 12,80 – 13,92 "tentando invadir o quarto," — de dentro do quarto: a porta da direita ABRE e a Chica entra
  {
    const CW = planWalk(CH, { p0: V(4.7, 0, -2.63), p1: V(4.05, 0, -2.63), t0: 13.05, t1: 13.75, step: 0.5, ramp: 0.25 });
    SH.push({ name: 'invadir', a: 12.80, b: 13.92, vis: ['nchica'], seen: { nchica: [13.4, 13.92] }, fn(t) {
      setDoorR(1.25 * sm(t, 12.82, 13.2));
      pose(CH, t, { walk: CW, look: V(0.5, 1.2, -1.0), lookW: 0.6, jaw: 0.3 + 0.35 * sm(t, 13.4, 13.8), expr: 1.3, lean: 0.18, breathe: 1.4,
        arms: cc => { const k = sm(t, 13.2, 13.8); const q = cc.root.quaternion, fw = V(0, 0, 1).applyQuaternion(q), up = V(0, 1, 0), lf = V(1, 0, 0).applyQuaternion(q);
          for (const [sd, sg] of [['L', 1], ['R', -1]]) { const sh_ = cc.wp('bip_upperarm_' + sd); const tg = sh_.clone().addScaledVector(fw, 0.55 * k + 0.1).addScaledVector(up, -0.45 + 0.4 * k).addScaledVector(lf, sg * (0.06 + 0.02 * k)); armTo(cc, sd, tg, V(sg * 0.5, -0.6, -0.3).normalize()); } } });
      const K = [{ t: 12.80, p: V(2.0, 0.62, -1.0), l: V(3.4, 1.3, -2.6), f: 46 }, { t: 13.92, p: V(2.2, 0.56, -1.3), l: V(3.4, 1.4, -2.6), f: 42 }];
      const r = path(t, K); r.tgt = r.tgt.clone().lerp(head(CH).add(V(-0.1, -0.25, 0)), 0.85 * sm(t, 13.15, 13.65)); r.dust = 0.7; r.shaft = 0.6; r.ap = 0.0014; r.shake = shk(0.35 * Math.exp(-Math.max(0, t - 13.2) * 8) * (t > 13.2 ? 1 : 0), t);
      r.light = () => { nightRoom(L, 0.9); L.spot(L.key, V(5.5, 2.8, -2.6), V(3.4, 0.6, -2.6), 34 * sm(t, 12.82, 13.15), 0xffc890, 0.55); L.key.distance = 9;
        L.spot(L.rim, V(5.6, 2.6, -4.5), head(CH), 30, 0xff3a8a, 0.5); L.rim.distance = 7; };
      r.fx = FXN; return r; } });
  }
  // ===== 12) 13,92 – 15,52 "o Foxy ja esta la dentro," — CHICOTE pro armario fechado: Foxy agachado, grua descendo
  {
    SH.push({ name: 'dentro', a: 13.92, b: 15.52, vis: ['nfoxy'], seen: { nfoxy: [13.92, 15.52] }, fn(t) {
      foxIdle(t, 20); const h = head(F);
      const K = [{ t: 13.92, p: V(-1.15, 2.6, -6.45), l: h.clone().add(V(0, -0.35, 0)), f: 46 }, { t: 15.52, p: V(-0.95, 1.65, -6.4), l: h.clone().add(V(0, -0.1, 0)), f: 42 }];
      const r = path(t, K); r.whip = whip5(t, 13.92, 15.52, 1, 0, 0.26, 0.22, 0.5); r.dust = 0.5; r.shaft = 0.4; r.ap = 0.0016;
      r.light = () => { inCloset(1.1, 0.05); L.ac(0, V(-1.0, 0.3, -6.5), h, 6, 0xff4a30, 0.5); L.acc[0].distance = 4; L.pt(3, V(-2.8, 2.6, -9.5), 1.0, 0x5a6cff, 5); };
      r.fx = FXN; r.pre = () => EG.set(F, r.pos, 0.85, 0.06, 0.1); return r; } });
  }
  // ===== 13) 15,52 – 16,56 "trancado no escuro," — o OLHO brilhando no escuro, push minimo
  {
    SH.push({ name: 'escuro', a: 15.52, b: 16.56, vis: ['nfoxy'], seen: {}, fn(t) {
      foxIdle(t, 24); const e = F.wp('bip_eye_L'); const q = F.root.quaternion; const fw = V(0, 0, 1).applyQuaternion(q);
      const cz = p => { p.z = Math.min(p.z, -6.2); return p; };
      const K = [{ t: 15.52, p: cz(e.clone().addScaledVector(fw, 0.3).add(V(0.55, 0.06, 0))), l: e, f: 30 }, { t: 16.56, p: cz(e.clone().addScaledVector(fw, 0.26).add(V(0.44, 0.03, 0))), l: e, f: 28 }];
      const r = path(t, K); r.dust = 0.3; r.shaft = 0; r.ap = 0.003;
      r.light = () => { L.hemi.intensity = 0.02; L.ac(0, e.clone().add(V(0.3, -0.6, 0.4)), e, 5, 0xff3a2a, 0.5); L.acc[0].distance = 3; L.spot(L.rim, V(CL.cx - 2.2, 2.6, -9.6), e, 12, 0x9a4dff, 0.5); };
      r.fx = g => { FXN(g); g.uVig.value = 0.75; }; r.pre = () => EG.set(F, r.pos, 1.0, 0.045, 0.1); return r; } });
  }
  // ===== 14) 16,56 – 18,24 "so esperando voce baixar a guarda" — POV por cima do ombro do Foxy: pela FRESTA, o quarto la fora
  {
    SH.push({ name: 'guarda', a: 16.56, b: 18.24, vis: [], seen: {}, fn(t) {
      D.set(0.6, 0.0);
      const br = V(0.012 * Math.sin(t * 2.1), 0.018 * Math.sin(t * 3.3), 0);   // respiracao (POV do Foxy)
      const K = [{ t: 16.56, p: V(0.18, 1.72, -6.95), l: V(0.05, 1.0, -1.0), f: 46 }, { t: 18.24, p: V(0.14, 1.66, -6.62), l: V(-0.05, 0.92, -1.0), f: 40 }];
      const r = path(t, K); r.pos.add(br); r.dust = 0.6; r.shaft = 0.6; r.ap = 0.0012;
      r.light = () => { nightRoom(L, 1.2); L.spot(L.key, V(-1.0, 2.8, 0.2), V(-0.4, 0.6, -2.0), 20, 0x9ab4ff, 0.6); L.key.distance = 10; };
      r.fx = g => { FXN(g); g.uVig.value = 0.95; g.uTint.value.set(1.12, 0.92, 0.92); g.uStatic.value = 0.04; };
      return r; } });
  }
  // ===== 15) 18,24 – 19,55 "para abrir a fresta da porta" — por fora: a GARRA agarra a borda e abre; o olho aparece
  {
    SH.push({ name: 'fresta', a: 18.24, b: 19.55, vis: ['nfoxy'], seen: {}, fn(t) {
      const op = 0.26 * sm(t, 18.3, 18.62) + 0.34 * sm(t, 18.95, 19.4); D.set(op, 0.0);
      FC.pose('Hallway_Idle', 30 + t, { pos: FP.clone().add(V(0.05, 0, 0.08)), yaw: -0.08 });
      const a_ = op, n = V(-Math.sin(a_), 0, Math.cos(a_)), along = V(Math.cos(a_), 0, Math.sin(a_));
      const ed = D.edgeL(); const g = sm(t, 18.6, 18.92);
      const grip = ed.clone().add(V(0, 1.3, 0)).addScaledVector(n, 0.16).addScaledVector(along, -0.08);
      const hp = F.wp('bip_hand_L'); armTo(F, 'L', hp.lerp(grip, g).addScaledVector(along, -0.1 * Math.sin(Math.PI * g)), V(0.7, -0.4, -0.5).normalize());
      const K = [{ t: 18.24, p: V(1.15, 1.3, -4.75), l: V(0.2, 1.35, -5.85), f: 40 }, { t: 19.55, p: V(0.9, 1.45, -4.85), l: V(0.1, 1.5, -5.85), f: 38 }];
      const r = path(t, K); r.dust = 0.5; r.shaft = 0.5; r.ap = 0.0018;
      r.light = () => { nightRoom(L, 1.0); L.spot(L.key, V(1.8, 2.8, -2.4), V(0.25, 1.2, -6.0), 12, 0x9ab4ff, 0.45); L.key.distance = 9;
        L.pt(3, V(CL.cx - 0.1, 1.2, -6.5), 1.8 * sm(t, 18.6, 19.2), 0xff4a30, 2.0); };
      r.fx = FXN; r.pre = () => EG.set(F, r.pos, sm(t, 19.0, 19.3), 0.07, 0.12); return r; } });
  }
  // ===== 16) 19,55 – 20,70 "e pular na sua cara." — JUMPSCARE (animacao oficial): as portas estouram, ele voa na lente
  {
    const CAM = V(0.25, 1.9, -3.3), HEND = V(0.25, 2.0, -3.85);
    const T0 = 19.66;
    SH.push({ name: 'cara', a: 19.55, b: 20.70, vis: ['nfoxy'], seen: { nfoxy: [19.75, 20.5] }, fn(t) {
      D.set(1.62, 1.62);
      const ct = 0.42 + 0.68 * clamp((t - T0) / (20.7 - T0));
      const pos = V(HEND.x - 0.2, HEND.y + 0.13 - 1.2 + 0.0 - 0.6 + 0.6 - 0.6, HEND.z + 0.14 - 0.75 + 0.13 - 0.4);
      const fly = 1 - sm(t, T0, T0 + 0.3);
      FC.pose('JumpScare', Math.min(1.56, Math.max(0.42, ct)), { pos: pos.clone().add(V(0, -0.1 * fly, -1.4 * fly)), yaw: 0, mode: 'anchor', refT: 1.7, floor: 0.02 }); F.root.userData.hang = true;
      const imp = t > T0 + 0.28 ? Math.exp(-(t - T0 - 0.28) * 4) : 0;
      const tg0 = V(0.25, 1.5, -5.8), tg1 = HEND.clone().add(V(0, -0.1, 0)).lerp(head(F), 0.7 * sm(t, T0 + 0.1, T0 + 0.5));
      const r = { pos: CAM.clone(), tgt: tg0.lerp(tg1, sm(t, T0 - 0.1, T0 + 0.45)), fov: 50 + 6 * sm(t, T0, T0 + 0.4) };
      r.shake = shk(1.6 * imp + 0.4 * sm(t, T0, T0 + 0.2), t); r.dust = 0.5; r.shaft = 0.3; r.ap = 0; r.mbk = 1.5;
      r.light = () => { nightRoom(L, 1.1); L.spot(L.key, V(0.9, 2.8, -2.6), head(F), 30, 0xb8c6ff, 0.6); L.key.distance = 8;
        L.ac(0, V(0.25, 0.3, -3.4), head(F), 14, 0xff3a2a, 0.6); L.acc[0].distance = 5; };
      r.fx = g => { FXN(g); g.uFlash.value = 0.6 * Math.exp(-Math.max(0, t - T0 - 0.28) * 10) * (t > T0 + 0.28 ? 1 : 0); g.uStatic.value = 0.25 * sm(t, 20.35, 20.7); g.uFade.value = sm(t, 20.5, 20.7); };
      r.pre = () => EG.set(F, r.pos, 1.0, 0.08, 0.08); return r; } });
  }
  return SH;
}
