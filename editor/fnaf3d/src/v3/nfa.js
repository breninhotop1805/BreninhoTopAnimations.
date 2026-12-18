// Video 8 — NOITE na casa do FNaF 4 (fnaf4_map.glb, escala 1). Planos 1–16: intro no armario, o rosto do Nightmare Foxy,
// planta do quarto, a porta fechando, cartela FNaF 4 no corredor do relogio, cama/portas, janela com luar, Nightmare
// Bonnie/Chica/Freddy nos corredores, Chica na porta, Foxy no armario, olho, POV pela fresta, garra abrindo, JUMPSCARE.
// Medidas: quarto x ±3,43, z -6..2 (teto 3); cama x ±1,57, z -1,78..2,01; armario (vao) x -0,8..1,3 em z -6,06, dentro
// x ±3,43, z -13..-6,1; corredores laterais x ±(3,53..6,53), z -17..2; corredor do fundo z -17..-14; portas x ±3,48, z -1,94..-3,32.
import * as THREE from 'three';
import { smooth, clamp } from '../core.js';
import { pose, planWalk } from '../anim.js';
import { V, head, chest } from '../v2/common.js';
import { path, whip5, rl } from './cam5.js';
import { puffs, armTo, flashlight } from './sbkit.js';
import { closet, CL, clipper, eyeGlow } from './nfkit.js';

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
  const { nfoxy: F, nbonnie: B, nchica: CH, nfreddy: FR } = C;
  const D = closet(scene, map);
  const FLs = flashlight(scene); FLs.g.scale.setScalar(1.6); FLs.set(V(0.15, 0.8, -1.25), V(1, 0, -0.35).normalize(), 0);   // lanterna largada na cama
  const FC = clipper(F), FRC = clipper(FR), BC = clipper(B);
  const EG = eyeGlow(scene, 0xffc23a);
  const dust = puffs(scene, 26, 0x6a6a8a);
  // porta lateral DIREITA do quarto (folha do mapa) numa dobradica (z -3,319): abre pra dentro do quarto (-x)
  const doorR = new THREE.Group(); doorR.position.set(3.48, 0, -3.319); scene.add(doorR);
  { const dl = []; map.traverse(o => { if (o.isMesh && /^BDoor_Right_(Doorframe|DoorHandle)_0$/.test(o.name)) dl.push(o); }); dl.forEach(o => doorR.attach(o)); }
  const setDoorR = a => { doorR.rotation.y = -a; doorR.updateMatrixWorld(true); };
  ctx.extraReset = () => { EG.off(); dust.off(); D.set(0); setDoorR(0); F.root.userData.hang = false; };
  ctx.checkAllow = (n, o, p) => { if (o && o.userData && o.userData.noCheck) return true; const sh = window.APP._shot, T = window.APP._t ?? 0; if (!sh || !o) return false;
    // Foxy ESCONDIDO atras das folhas do armario (e a ideia do plano) / a Chica ainda no corredor antes da porta abrir
    if (n === null && /portaArmario|batente/.test(o.name) && /^(intro|unico|esconde|fresta)$/.test(sh.name)) return true;
    if (n === null && sh.name === 'invadir' && T < 13.35) return true;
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

  // ===== 1) 0,00 – 1,62 "Existe um motivo perturbador" — INTRO: dolly rasteiro e rapido pelo carpete, entre os brinquedos,
  // ate o armario; sobe no fim; a folha esquerda abre uma FRESTA e os olhos do Nightmare Foxy acendem no escuro.
  {
    const K = [
      { t: 0.0, p: V(0.75, 0.28, -1.95), l: V(0.3, 0.52, -5.85), f: 50 },
      { t: 0.8, p: V(0.45, 0.45, -3.05), l: V(0.24, 1.0, -5.85), f: 46 },
      { t: 1.62, p: V(0.6, 1.32, -4.05), l: V(0.05, 1.47, -5.9), f: 42 }];
    SH.push({ name: 'intro', a: 0, b: 1.62, vis: ['nfoxy'], seen: { nfoxy: [0.45, 1.62] }, fn(t) {
      const r = path(t, K, { v1: true }); foxIdle(t);
      const op = 0.72 * sm(t, 0.05, 0.75) + 0.18 * sm(t, 1.0, 1.62); D.set(op, 0.0);
      r.whip = whip5(t, 0, 1.62, 0, 1, 0.3, 0.22, 0.5); r.mbk = 1.3; r.dust = 1.0; r.shaft = 0.9; r.ap = 0.0016;
      r.light = () => { nightRoom(L, 1.0); inCloset(1.0, op);
        L.spot(L.key, V(-1.4, 2.85, 0.4), V(0.25, 0.6, -5.6), 14, 0x9ab4ff, 0.42); L.key.penumbra = 0.7; L.key.distance = 11;
        L.pt(3, V(CL.cx - 0.1, 1.2, -6.5), 2.4, 0xff4a30, 2.0); };
      r.fx = g => { FXN(g); g.uFlash.value = 0.35 * (1 - sm(t, 0, 0.12)); };
      r.pre = () => EG.set(F, r.pos, sm(t, 0.3, 0.55), 0.1, 0.12);
      return r; } });
  }
  // ===== 2) 1,62 – 2,84 "pelo qual Nightmare Foxy" — DENTRO do armario: orbita do lado pra frente do rosto
  {
    SH.push({ name: 'nome', a: 1.62, b: 2.84, vis: ['nfoxy'], seen: { nfoxy: [1.62, 2.84] }, fn(t) {
      foxIdle(t, 3); const h = head(F);
      const K = [
        { t: 1.62, p: V(2.35, 1.25, -7.25), l: h.clone().add(V(0, -0.1, 0.05)), f: 40 },
        { t: 2.84, p: V(1.35, 1.5, -6.3), l: h.clone().add(V(0, -0.05, 0.12)), f: 36 }];
      const r = path(t, K, { v0: true });
      D.set(0.12, 0.02); r.whip = whip5(t, 1.62, 2.84, 1, 0, 0.3, 0.22, 0.5); r.mbk = 1.2; r.dust = 0.5; r.shaft = 0.4; r.ap = 0.002;
      r.light = () => { inCloset(1.3, 0.5); L.ac(0, V(1.6, 0.6, -6.3), head(F), 9, 0xff5a3a, 0.5); L.acc[0].distance = 5; };
      r.fx = FXN; r.pre = () => EG.set(F, r.pos, 0.9, 0.05, 0.1);
      return r; } });
  }
  // ===== 3) 2,84 – 3,70 "e o unico monstro que" — PLANTA de cima do quarto escuro, girando: so a fresta do armario brilha
  {
    const K = [
      { t: 2.84, p: V(0.9, 2.82, -1.6), l: V(0.25, 0.0, -4.4), f: 58 },
      { t: 3.70, p: V(0.2, 2.86, -2.4), l: V(0.3, 0.0, -4.9), f: 54 }];
    SH.push({ name: 'unico', a: 2.84, b: 3.70, vis: ['nfoxy'], seen: {}, fn(t) {
      const r = path(t, K); foxIdle(t, 5); D.set(0.14, 0.02);
      r.roll = 0.35 - 0.3 * sm(t, 2.84, 3.7); r.dust = 0.6; r.shaft = 0.3;
      r.light = () => { nightRoom(L, 0.8); inCloset(1.2, 0.6); L.pt(3, V(CL.cx, 0.4, -6.4), 2.2, 0xffb040, 2.4); };
      r.fx = FXN; r.pre = () => EG.set(F, r.pos, 0.8, 0.12, 0.05);
      return r; } });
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
  // ===== 6) 5,96 – 7,88 "Repara bem na diferenca de comportamento" — GRUA subindo do travesseiro e virando da porta da
  // esquerda pra da direita (as duas entradas do quarto)
  {
    const K = [{ t: 5.96, p: V(0.3, 1.0, 1.55), l: V(-3.4, 1.15, -2.6), f: 50 }, { t: 6.9, p: V(0.15, 1.7, 1.2), l: V(-0.3, 1.0, -4.0), f: 52 },
      { t: 7.88, p: V(-0.1, 2.35, 0.95), l: V(3.4, 1.1, -2.6), f: 50 }];
    SH.push({ name: 'repara', a: 5.96, b: 7.88, vis: [], seen: {}, fn(t) {
      const r = path(t, K); r.dust = 0.7; r.shaft = 0.6; r.ap = 0.0012; r.whip = whip5(t, 5.96, 7.88, 0, 1, 0.3, 0.22, 0.5);
      r.light = () => { nightRoom(L, 1.1); L.spot(L.key, V(0.0, 2.85, 0.5), V(0, 0.2, -3.0), 10, 0x9ab4ff, 0.7); L.key.distance = 9;
        L.pt(4, V(-4.6, 1.2, -2.6 + 0.8 * Math.sin(t * 2)), 2.0, 0x8a4dff, 3.5); L.pt(5, V(4.6, 1.2, -2.6), 1.6, 0xffa040, 3.5); };
      r.fx = FXN; return r; } });
  }
  // ===== 7) 7,88 – 9,80 "entre os animatronicos durante a noite." — corredor da direita: o LUAR entra pelas janelas em
  // fachos; la no fundo o Nightmare Freddy cruza o corredor de tras (silhueta)
  {
    const K = [{ t: 7.88, p: V(4.35, 1.35, -0.6), l: V(5.0, 1.25, -13.5), f: 44 }, { t: 9.80, p: V(4.75, 1.55, -3.0), l: V(4.9, 1.35, -13.8), f: 40 }];
    SH.push({ name: 'noite', a: 7.88, b: 9.80, vis: ['nfreddy'], seen: { nfreddy: [8.6, 9.8] }, fn(t) {
      FRC.pose('Hallway_Walk', 20 + t, { pos: V(5.7 - 0.75 * (t - 7.88), 0, -15.5), yaw: -Math.PI / 2, ground: true });
      const r = path(t, K); r.dust = 1.0; r.shaft = 1.0; r.ap = 0.0008; r.whip = whip5(t, 7.88, 9.80, 1, 0, 0.26, 0.22, 0.5);
      r.light = () => { L.hemi.intensity = 0.05; L.hemi.color.set(0x3a4a90);
        L.spot(L.key, V(6.42, 2.25, -5.0), V(4.2, 0.0, -5.5), 34, 0x8fb0ff, 0.42); L.key.penumbra = 0.35; L.key.distance = 8;
        L.ac(0, V(6.42, 2.25, -7.0), V(4.2, 0.0, -7.5), 26, 0x8fb0ff, 0.42); L.acc[0].penumbra = 0.35; L.acc[0].distance = 8;
        L.pt(0, V(6.3, 1.4, -11.8), 1.4, 0xffb070, 3.5); L.spot(L.rim, V(3.8, 2.8, -13.2), V(5.5, 1.6, -15.5), 30, 0xa04dff, 0.5); L.rim.distance = 6; };
      r.fx = FXN; return r; } });
  }
  // ===== 8) 9,80 – 10,70 "Enquanto o Bonnie," — Nightmare Bonnie VEM pelo corredor da esquerda; camera baixa recuando
  {
    const BW = (t) => V(-5.0, 0, -10.3 + 1.15 * (t - 9.8));
    SH.push({ name: 'bonnie', a: 9.80, b: 10.70, vis: ['nbonnie'], seen: { nbonnie: [9.8, 10.7] }, fn(t) {
      BC.pose('JackOBonnie_Walk_Fast', (t - 9.8) * 1.0 + 0.3, { pos: BW(t), yaw: 0, ground: true });
      const hb = head(B);
      const K = [{ t: 9.80, p: V(-4.55, 0.5, -8.0), l: hb.clone().add(V(0, -0.25, 0)), f: 50 }, { t: 10.70, p: V(-4.75, 0.42, -7.25), l: hb.clone().add(V(0, -0.15, 0)), f: 48 }];
      const r = path(t, K); r.dust = 0.7; r.shaft = 0.6; r.ap = 0.0014; r.whip = whip5(t, 9.8, 10.7, -1, 0, 0.26, 0.22, 0.5);
      r.light = () => { L.hemi.intensity = 0.05; L.hemi.color.set(0x3a4a90);
        L.spot(L.key, V(-4.2, 2.85, -7.0), chest(B), 26, 0xb8c6ff, 0.5); L.key.distance = 8;
        L.spot(L.rim, V(-5.8, 2.8, -12.5), hb, 40, 0x8a4dff, 0.5); L.rim.distance = 7; L.pt(0, V(-6.3, 1.35, -3.2), 1.6, 0xffb070, 4); };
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
  // ===== 10) 11,44 – 12,80 "e o Freddy vem pelos corredores" — Nightmare Freddy andando (animacao oficial), travelling lateral
  {
    SH.push({ name: 'freddy', a: 11.44, b: 12.80, vis: ['nfreddy'], seen: { nfreddy: [11.44, 12.8] }, fn(t) {
      const fp = V(2.4 - 0.75 * (t - 11.44), 0, -15.6);
      FRC.pose('Hallway_Walk', 40 + t, { pos: fp, yaw: -Math.PI / 2, ground: true });
      const c = chest(FR);
      const K = [{ t: 11.44, p: V(fp.x - 2.1, 0.75, -14.2), l: c.clone().add(V(-0.2, 0.15, 0)), f: 46 }, { t: 12.80, p: V(fp.x - 2.4, 1.05, -14.25), l: c.clone().add(V(-0.25, 0.3, 0)), f: 46 }];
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
