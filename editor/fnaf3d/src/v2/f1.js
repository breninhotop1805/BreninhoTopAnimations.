// V2 — FNaF 1 (pizzaria, escala 1.3): gancho do Foxy invadindo o escritorio (6,16-9,86) e a parte do FNaF 1 (9,86-21,5)
// Mecanica fiel: Bonnie na porta esquerda, Chica na janela direita, porta de metal; Freddy parado no canto do
// corredor leste (CAM 4B) — enquanto voce olha a camera ele NAO anda; quando tira o olho, ele ja esta na porta.
import * as THREE from 'three';
import { clamp, mix, smooth, e_io, e_out } from '../core.js';
import { qAxis } from '../rig.js';
import { planWalk, pose } from '../anim.js';
import { V, head, chest } from './common.js';
import { seq, whip, impact, hand } from './cam2.js';
import { doorPanel, camTablet, lightCone } from './props2.js';

export async function build(ctx) {
  const { C, L, map, scene, renderer } = ctx; const S = 1.3;
  // ---- cenario ----
  const lampPts = []; let doorW = null, doorE = null;
  map.traverse(o => {
    if (!o.isMesh) return; const m = o.material;
    if (m.name === 'floor') { m.roughness = 0.55; m.envMapIntensity = 0.3; }
    if (/mesa|respaldar|metal|mantel|gorro|Door|cortina|Estantes|escritorio|ventilador|puerta/.test(m.name)) o.castShadow = true;
    if (o.name === 'Object_97') doorW = o; if (o.name === 'Object_99') doorE = o;
    if (m.name === 'foco') {
      const p = o.geometry.attributes.position; const v = V(); const cells = new Map();
      for (let i = 0; i < p.count; i += 3) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); const k = Math.round(v.x / 1.1) + ',' + Math.round(v.z / 1.1); const c = cells.get(k) || [0, 0, 0, 0]; c[0] += v.x; c[1] += v.y; c[2] += v.z; c[3]++; cells.set(k, c); }
      for (const c of cells.values()) if (c[3] > 20) lampPts.push(V(c[0] / c[3], c[1] / c[3] - 0.15, c[2] / c[3]));
      m.emissive = new THREE.Color(0xffd7a0); m.emissiveIntensity = 0.3;
    }
  });
  const dW0 = doorW.position.y, dE0 = doorE.position.y;
  const doorOpen = (o, y0, k) => { o.position.y = y0 + 1.87 * k; o.updateMatrixWorld(true); };
  const bE = new THREE.Box3().setFromObject(doorE); const eDoor = bE.getCenter(V()); eDoor.y = 0;    // porta leste (centro no chao)
  const bW = new THREE.Box3().setFromObject(doorW); const wDoor = bW.getCenter(V()); wDoor.y = 0;
  const panel = doorPanel(); panel.group.position.set(-2.555, 1.78, 10.62); panel.group.rotation.y = Math.PI / 2; scene.add(panel.group);
  const panelE = doorPanel(); panelE.group.position.set(2.555, 1.78, 10.62); panelE.group.rotation.y = -Math.PI / 2; scene.add(panelE.group);
  const nearLamps = (p, n) => lampPts.slice().sort((a, b) => a.distanceToSquared(p) - b.distanceToSquared(p)).slice(0, n);
  const lamps = (p, I = 6, n = 4) => nearLamps(p, n).forEach((q, i) => L.pt(i, q, I, 0xffcf96, 8));
  const coneW = lightCone(2.6, 0.95); coneW.mesh.position.set(wDoor.x - 0.55, 2.75, wDoor.z); scene.add(coneW.mesh);
  const coneE = lightCone(2.6, 0.95); coneE.mesh.position.set(eDoor.x + 0.55, 2.75, eDoor.z); scene.add(coneE.mesh);
  const { freddy: FR, foxy: FX, bonnie: BO, chica: CH } = C;
  const warm = (k = 0.14) => { L.hemi.intensity = k; L.hemi.color.set(0x6a6050); };
  const hall = (p, I = 1) => { warm(); lamps(p, 6 * I, 4); L.ac(0, V(p.x - 1.4, 3.2, p.z + 2.5), V(p.x - 1.8, 1.2, p.z - 1.5), 26 * I, 0xb04cff, 0.7); L.ac(1, V(p.x + 1.6, 0.4, p.z - 3), V(p.x + 1.2, 2.2, p.z + 1), 10 * I, 0x2a6bff, 0.8); };
  const office = (I = 1) => { warm(); L.pt(0, V(0.2, 2.9, 11.6), 3 * I, 0xffcf96, 7); L.pt(1, V(-0.6, 1.2, 9.8), 1.0 * I, 0x6f9bff, 3); L.pt(2, V(0.4, 1.0, 9.9), 0.8 * I, 0x58ffd0, 2.5); };
  const at = (W, t) => W.p0.clone().addScaledVector(W.dir, W.sAt(clamp(t, W.t0, W.t1)));
  const SH = [];
  const smin = (a, b, k) => -k * Math.log(Math.exp(-a / k) + Math.exp(-b / k));   // minimo suave (sem tranco no limite)

  // ======================= GANCHO: Foxy invade o escritorio (6,16 – 9,86) =======================
  const runA = planWalk(FX, { p0: V(-5.0, 0, -1.6), p1: V(-5.0, 0, 11.41), t0: 5.45, t1: 6.85, step: 1.1, lift: 0.2, run: true, ramp: 0.3 });
  const runB = planWalk(FX, { p0: V(-5.0, 0, 11.41), p1: V(-0.35, 0, 11.41), t0: 7.3, t1: 8.12, step: 1.05, lift: 0.18, run: true, ramp: 0.25 });
  const fxPos = t => (t < 7.3 ? at(runA, t) : at(runB, t));
  const fxYaw = t => mix(0, Math.PI / 2, e_io((t - 7.0) / 0.4));
  const lungeT = 9.32;
  const camGuess = V(1.55, 1.35, 12.55);
  // olhar continuo (sem troca seca de alvo): lente -> procura pra esquerda -> varre pra direita -> volta pra lente
  const fxLook = t => { const A = camGuess, Bq = V(-0.2, 1.5, 9.6);
    if (t < 8.2) return A.clone(); if (t < 8.9) return A.clone().lerp(Bq, e_io((t - 8.2) / 0.7));
    if (t < 8.9) return Bq.clone(); return Bq.clone().lerp(A, e_io((t - 8.9) / 0.5)); };
  const ganchoFn = (t, lt, u) => {
    // UMA pose continua: corrida -> parada -> procura -> bote (pesos misturados, nada de corte seco)
    const lg = e_io((t - lungeT) / 0.3), stop = e_io((t - 7.9) / 0.3);
    const base = V(-0.35, 0, 11.41).lerp(V(0.75, 0, 11.95), lg);
    const o = { yaw: t < 8.5 ? fxYaw(t) : mix(Math.PI / 2, 0.95, e_io((t - 9.0) / 0.35)), look: fxLook(t), lookW: mix(0.15, 0.55, e_io((t - 7.3) / 0.5)) + 0.35 * stop,
      jaw: mix(0.16 + 0.06 * Math.sin(t * 9), t > lungeT ? 0.42 * e_out((t - lungeT) / 0.12) : 0.1 + 0.05 * Math.sin(t * 6), stop), brow: -0.9 - 0.1 * stop, lid: 0.15 + 0.05 * stop - (t > lungeT ? 0.4 * lg : 0), ears: 1, blinks: t < 9.1,
      lean: 0.3 * lg, crouch: 0.12 * Math.sin(Math.PI * clamp((t - 8.9) / 0.4)),
      arms: (c) => { if (lg <= 0) return; for (const s of ['L', 'R']) { const ua = 'bip_upperarm_' + s; if (!c.has(ua)) continue; c.add(ua, qAxis(V(1, 0, 0), -1.1 * lg)); } } };
    if (t < 8.5) o.walk = t < 7.3 ? runA : runB; else o.pos = base;   // troca so depois do andar zerar (t1+0,25)
    pose(FX, t, o);
    const fh = () => fxPos(t).add(V(0, 1.5, 0)).lerp(head(FX), 0.4);
    const P = fxPos(t);
    const K = [
      // corredor oeste: camera na frente, recuando enquanto ele dispara pra lente
      { t: 6.16, p: () => V(-4.55, 1.05, smin(13.05, P.z + 2.9, 1.2)), l: () => P.clone().add(V(-0.05, 1.5, 0)), f: 56, dr: V(0, 0.02, 0) },
      // "invadir": ele vira na porta — a camera (ainda no corredor) o acompanha de perfil
      { t: 6.95, d: 0.7, p: () => V(-4.4, 1.45, 12.85), l: fh, f: 66 },
      // CORTE: dentro do escritorio, gira pela frente dele enquanto procura
      { t: 7.75, e: 'settle', p: () => V(1.15, 1.5, 12.95), l: () => head(FX).lerp(chest(FX), 0.35), f: 46, dr: V(0.1, 0, -0.03) },
      // "canal": encara e da o bote na lente
      { t: 9.05, d: 0.45, p: () => V(1.55, 1.35, 12.55), l: () => fxPos(t).add(V(0, 1.2, 0)).lerp(head(FX), 0.6), f: 46 },
    ];
    const r = seq(t, t < 7.75 ? K.filter(k => k.t < 7.75) : K.filter(k => k.t >= 7.75), { hand: t > lungeT ? 2.2 : 1.2, seed: 3 });
    r.shake = impact(t, lungeT + 0.12, 0.03, 6);
    r.whip = t < 7.75 ? whip(t, 6.16, 7.75, 0, -1) : whip(t, 7.75, 9.86, 1, 1);
    r.ap = 0.0012;
    r.light = () => {
      const fp = fxPos(t);
      if (t < 7.6) { hall(V(-5, 3, fp.z + 1)); L.spot(L.key, V(-4.1, 3.3, fp.z + 2.4), chest(FX), 36, 0xffd9b0, 0.55); L.spot(L.rim, V(-5.8, 3.2, fp.z - 2.4), head(FX), 48, 0xa35cff); L.fill.position.set(-4.6, 1.0, fp.z + 1.6); L.fill.intensity = 1.1; }
      else { office(1.1); L.spot(L.key, V(1.4, 3.0, 12.9), chest(FX), 30, 0xffdcb4, 0.55); L.spot(L.rim, V(-3.6, 3.0, 11.0), head(FX), 46, 0xa35cff); L.ac(0, V(-1.0, 0.5, 12.9), head(FX), 12, 0xff2a55, 0.5); L.fill.position.set(0.8, 1.0, 12.2); L.fill.intensity = 0.8; }
    };
    return r;
  };
  SH.push({ a: 6.16, b: 7.75, name: 'f1_gancho', vis: ['foxy'], fn: ganchoFn });
  SH.push({ a: 7.75, b: 9.86, name: 'f1_procura', vis: ['foxy'], fn: ganchoFn });

  // ======================= FNAF 1 =======================
  const stY = 0.73, pF = V(0, stY, -10.86), pB = V(-1.8, stY + 0.07, -11.0), pC = V(1.95, stY, -11.05);
  const stageLight = (I = 1) => { warm(); L.spot(L.key, V(0.4, 3.6, -7.2), V(0, 1.4, -10.9), 34 * I, 0xffe2bf, 0.62); L.spot(L.rim, V(0, 3.6, -12.9), V(0, 2.2, -10.9), 46, 0x8a63ff, 0.7); L.ac(0, V(-3.2, 0.5, -8.5), V(-1.8, 2.0, -11.0), 26, 0xff3a9a, 0.5); L.ac(1, V(3.2, 0.5, -8.5), V(1.9, 2.0, -11.0), 26, 0x3aa0ff, 0.5); L.pt(5, V(0, 0.9, -9.6), 1.4, 0xffb060, 3);
    lamps(V(0, 3, -8.5), 5); L.fill.position.set(-1.5, 1.6, -8.2); L.fill.intensity = 1.6; };
  // ======================= INTRO 1/5 (0 – 1,23): Freddy no palco vira a cabeca pra lente =======================
  SH.push({ a: 0, b: 1.23, name: 'intro_freddy', noMove: 1, vis: ['freddy', 'bonnie', 'chica'], fn: (t, lt, u) => {
    // REGRA: o video comeca de LONGE e aproxima no personagem (push-in continuo, desacelerando ate o rosto)
    // abertura AGRESSIVA: mergulho rapido de longe (expo-out em 0,8 s) e assenta colado no rosto com leve push
    const x = clamp(t / 0.8), ee = (1 - Math.pow(1 - x, 4)) * 0.93 + 0.07 * clamp(t / 1.23);
    const r = { pos: V(1.3, 2.9, -1.2).lerp(V(-0.38, 2.12, -7.9), ee), tgt: V(0, 1.7, -10.9).lerp(V(-0.04, 2.2, -10.9), ee), fov: 52 - 16 * ee, roll: 0.06 * (1 - ee), mbk: 1.6 };
    r.pos.add(hand(t, 1, 31));
    const turn = e_io((t - 0.35) / 0.6);
    const lk = V(r.pos.x * turn, 2.45, mix(-8.5, r.pos.z, turn));   // olha pra frente na altura da cabeca (nunca pra cima)
    pose(FR, t, { pos: pF, yaw: mix(0.18, 0, turn), look: lk, lookW: 0.55, brow: mix(0, -0.5, turn), lid: mix(0.1, 0.25, turn), jaw: 0.1 * Math.sin(Math.PI * clamp((t - 0.75) / 0.4)), headTilt: 0.04 * turn });
    pose(BO, t, { pos: pB, yaw: 0.22, look: V(0, 2.3, -7), lookW: 0.4, headTilt: 0.05 });
    pose(CH, t, { pos: pC, yaw: -0.22, look: V(0, 2.3, -7), lookW: 0.4, headTilt: -0.04 });
    r.ap = 0.0012; r.light = () => stageLight(0.6 + 0.4 * e_out(t / 0.25));
    return r;
  } });
  // "No FNAF 1 o mais inteligente e o Freddy": palco; no nome a camera mergulha no Freddy
  SH.push({ a: 9.86, b: 12.32, name: 'f1_palco', vis: ['freddy', 'bonnie', 'chica'], fn: (t, lt, u) => {
    const r = seq(t, [
      { t: 9.86, p: V(0.9, 2.35, -4.2), l: V(0.1, 1.45, -10.95), f: 56, dr: V(-0.06, -0.05, -0.55) },
      { t: 11.12, d: 0.5, p: V(0.45, 1.55, -7.35), l: pF.clone().add(V(0, 1.15, 0)), f: 46, dr: V(-0.05, 0, -0.12) },
    ], { seed: 5 });
    const named = e_io((t - 11.15) / 0.3);
    pose(FR, t, { pos: pF, yaw: 0, look: r.pos, lookW: 0.4 + 0.6 * named, brow: mix(0, -0.5, named), lid: 0.1, jaw: 0.12 * Math.sin(Math.PI * clamp((t - 11.3) / 0.35)), headTilt: 0.05 * named });
    pose(BO, t, { pos: pB, yaw: 0.22, look: r.pos, lookW: 0.6, headTilt: 0.06 });
    pose(CH, t, { pos: pC, yaw: -0.22, look: r.pos, lookW: 0.6, headTilt: -0.05 });
    r.whip = whip(t, 9.86, 12.32, 1, 1); r.ap = 0.0012; r.light = () => stageLight();
    return r;
  } });
  // "Bonnie e Chica vem ate a sua porta": escritorio — chicote pra porta esquerda (Bonnie), chicote pra janela direita (Chica), porta desce
  const bonP = V(wDoor.x - 0.85, 0.035, wDoor.z), chiP = V(eDoor.x + 0.85, 0.035, eDoor.z);   // Chica NA PORTA direita (a porta fecha na cara dela)
  SH.push({ a: 12.32, b: 14.44, name: 'f1_portas', vis: ['bonnie', 'chica'], seen: { bonnie: [12.32, 12.6], chica: [13.1, 13.85] }, fn: (t, lt, u) => {
    const slam = clamp((t - 13.92) / 0.15); const bounce = t > 14.07 ? 0.035 * Math.exp(-(t - 14.07) * 14) * Math.abs(Math.sin((t - 14.07) * 40)) : 0;
    doorOpen(doorE, dE0, (1 - slam * slam) + bounce); panelE.set(t > 13.9 ? 1 : 0, 0, t > 13.9 ? 1 : 0.25);
    const cp = V(0.0, 1.4, 12.0);
    pose(BO, t, { pos: bonP, yaw: Math.PI / 2, look: cp, lookW: 0.9, brow: -0.6, lid: 0.25, jaw: 0.05 + 0.05 * Math.sin(t * 3), headTilt: 0.08 * Math.sin(t * 1.7) });
    pose(CH, t, { pos: chiP, yaw: -Math.PI / 2, look: cp, lookW: 0.9, brow: -0.4, lid: 0.2, jaw: 0.12 + 0.08 * Math.sin(t * 5), headTilt: -0.1 });
    const r = seq(t, [
      { t: 12.32, p: V(-0.2, 1.42, 12.05), l: bonP.clone().add(V(0, 1.25, 0)), f: 52, dr: V(-0.18, 0, -0.03) },
      { t: 12.62, d: 0.6, p: V(0.25, 1.42, eDoor.z + 0.1), l: chiP.clone().add(V(0, 1.25, 0)), f: 50, dr: V(0.22, 0, 0) },
      { t: 13.66, d: 0.4, e: 'settle', p: V(0.85, 1.4, eDoor.z + 0.45), l: V(eDoor.x, 1.25, eDoor.z), f: 48 },
    ], { seed: 6 });
    r.shake = impact(t, 14.07, 0.03, 7);
    r.whip = whip(t, 12.32, 14.44, 1, 1); r.ap = 0.0012;
    r.light = () => { office(); const lw = t < 12.7 ? 1 : 0.55, le = t > 12.55 && t < 14.0 ? 1 : 0;
      L.spot(L.key, V(wDoor.x - 0.6, 3.0, wDoor.z + 0.3), bonP.clone().add(V(0, 0.9, 0)), 60 * lw, 0xfff0d8, 0.55); L.spot(L.rim, V(wDoor.x - 2.5, 2.6, wDoor.z - 1.5), head(BO), 30, 0x5a7bff);
      L.ac(0, V(eDoor.x + 0.55, 3.0, eDoor.z + 0.3), chiP.clone().add(V(0, 0.9, 0)), 30 * le, 0xfff0d8, 0.55); L.ac(1, V(eDoor.x + 2.6, 2.6, eDoor.z - 1.5), head(CH), 30, 0xb04cff, 0.6);
      coneW.set(0.08 * lw); coneE.set(0.08 * le); L.pt(3, V(2.3, 1.9, 10.62), t > 13.9 ? 0.8 : 0, 0xff2020, 1.2); };
    return r;
  } });
  // "Mas o Freddy nunca corre. Ele fica parado no canto do corredor": CAM 4B ao vivo — orbita lenta; no "corredor" sobe e revela o corredor
  const fc = V(5.05, 0, 12.55);
  const cornerLight = () => { warm(0.1); lamps(V(5, 3, 11), 3.5, 2); L.spot(L.key, V(4.2, 3.3, 10.6), V(5.05, 1.2, 12.5), 30, 0xffe0b8, 0.5); L.spot(L.rim, V(6.4, 3.2, 13.6), head(FR), 40, 0x8a63ff, 0.6);
    L.ac(0, V(4.0, 0.4, 11.2), head(FR), 8, 0xff3050, 0.6); L.ac(1, V(5.6, 3.0, 6.0), V(5, 0.5, 11), 14, 0x3a6bff, 0.8); L.fill.position.set(4.4, 1.2, 11.3); L.fill.intensity = 0.7; };
  SH.push({ a: 14.44, b: 17.02, name: 'f1_4b', vis: ['freddy'], fn: (t, lt, u) => {
    const r = seq(t, [
      { t: 14.44, p: V(3.95, 1.25, 9.95), l: fc.clone().add(V(0, 1.2, 0)), f: 46, dr: V(0.2, 0.02, 0.05) },
      { t: 15.28, d: 0.55, e: 'settle', p: V(5.85, 1.05, 10.1), l: fc.clone().add(V(0, 1.15, 0)), f: 44, dr: V(-0.08, 0.04, 0.04) },
      { t: 16.25, d: 0.6, p: V(4.85, 2.35, 8.3), l: fc.clone().add(V(0, 0.9, 0)), f: 52, dr: V(0, 0.05, -0.25) },
    ], { seed: 7 });
    pose(FR, t, { pos: fc, yaw: Math.PI - 0.12, look: V(5.0, 1.6, 9.0), lookW: 0.8, brow: -0.6, lid: 0.3, expr: 0.25, twitch: false, breathe: 0.4 });
    r.whip = whip(t, 14.44, 17.02, 1, 0); r.ap = 0.0012; r.light = cornerLight;
    return r;
  } });
  // tablet: CAM 4B com o Freddy (ele nao anda enquanto voce olha); troca pra 1A; volta: canto VAZIO; baixa o tablet: ele ja esta na porta
  const feed4B = new THREE.PerspectiveCamera(62, 10 / 16, 0.05, 40); feed4B.position.set(4.4, 2.85, 8.2); feed4B.lookAt(5.05, 1.1, 12.6);
  const feed1A = new THREE.PerspectiveCamera(66, 10 / 16, 0.05, 40); feed1A.position.set(0.0, 3.0, -5.2); feed1A.lookAt(0, 1.2, -10.9);
  const tab = camTablet(renderer, scene, [{ id: '4B', name: 'E. Hall Corner', cam: feed4B, x: 0.62, y: 0.78 }, { id: '1A', name: 'Show Stage', cam: feed1A, x: 0.5, y: 0.12 },
    { id: '2B', name: 'W. Hall Corner', cam: feed4B, x: 0.38, y: 0.78 }, { id: '5', name: 'Backstage', cam: feed1A, x: 0.1, y: 0.3 }, { id: '7', name: 'Restrooms', cam: feed1A, x: 0.9, y: 0.35 }], { portrait: true });
  tab.group.visible = false; scene.add(tab.group);
  const POV = V(-0.15, 1.32, 12.35);
  const frDoor = V(eDoor.x - 0.6, 0, eDoor.z + 0.05);
  SH.push({ a: 17.02, b: 21.5, name: 'f1_tablet', vis: ['freddy', 'bonnie', 'chica'], fn: (t, lt, u) => {
    // Freddy: no canto ate 19,4; some; na porta do escritorio a partir de 19,9
    const inCorner = t < 19.42; const entering = t > 19.9;
    BO.root.visible = false; CH.root.visible = false;
    if (inCorner) pose(FR, t, { pos: fc, yaw: Math.PI - 0.12, look: feed4B.position, lookW: 1, brow: -0.7, lid: 0.25, expr: 0.2, twitch: false, breathe: 0.4 });
    else if (entering) { const st = e_io((t - 20.6) / 0.7); pose(FR, t, { pos: frDoor.clone().add(V(-0.75 * st, 0, 0.05 * st)), yaw: -Math.PI / 2 + 0.25, look: POV.clone().add(V(0, 0.1, 0)), lookW: 1,
      jaw: t > 20.8 ? 0.22 * Math.abs(Math.sin((t - 20.8) * 7)) * e_out((t - 20.8) / 0.15) : 0, brow: -1, lid: 0.15, headTilt: 0.1 * e_io((t - 20.8) / 0.3) }); }
    FR.root.visible = inCorner || entering;
    // tablet: sobe (17,02-17,3), segura, troca camera em 19,42 (1A), volta 4B em 19,92 (vazio), abaixa 20,45-20,7
    const up = e_out((t - 17.0) / 0.28), down = e_io((t - 20.42) / 0.3);
    const ci = t < 19.42 ? 0 : (t < 19.92 ? 1 : 0);
    const st = Math.max(Math.exp(-(((t - 19.45) / 0.07) ** 2)), Math.exp(-(((t - 19.95) / 0.07) ** 2)));
    tab.update(t, ci, st);
    const fwd = V(0.55, -0.35, -1).normalize();   // olhando o tablet (mesa a frente, levemente pra direita)
    const tp = POV.clone().addScaledVector(fwd, 0.72).add(V(0, -0.45 * (1 - up) - 0.55 * down, 0));
    tab.group.position.copy(tp); tab.group.lookAt(POV.clone().add(V(0, -0.02, 0))); tab.group.rotateX(-0.75 * down); tab.group.updateMatrixWorld(true);
    tab.group.visible = down < 0.99;
    const scrC = tab.group.localToWorld(V(0, 0, 0));
    const r = seq(t, [
      { t: 17.02, p: POV.clone().add(V(0, 0.02, 0.08)), l: scrC.clone().add(V(0, 0.08, 0)), f: 52, dr: V(0, 0, -0.015) },
      { t: 18.2, d: 0.4, p: POV.clone().addScaledVector(fwd, 0.12), l: scrC.clone(), f: 46, dr: V(0, 0, -0.01) },   // "exato momento": aproxima da tela
      { t: 20.44, d: 0.42, p: POV.clone().add(V(0.2, 0.06, -0.1)), l: () => (entering ? head(FR).lerp(chest(FR), 0.35) : V(eDoor.x, 1.4, eDoor.z)), f: 48, dr: V(0.04, 0, -0.04) },
    ], { seed: 8, hand: 1.3 });
    r.shake = impact(t, 20.85, 0.02, 6);
    r.whip = whip(t, 17.02, 21.5, 0, 1); r.ap = 0.001; r.focus = t < 20.5 ? 0.5 : undefined;
    r.light = () => { office(t > 20.45 ? 0.9 : 0.55); tab.glow.intensity = (1 - down) * 0.6;
      L.spot(L.key, V(eDoor.x - 1.0, 3.0, eDoor.z + 1.2), V(eDoor.x - 0.6, 1.0, eDoor.z), 40 * (t > 20.4 ? 1 : 0.2), 0xfff0d8, 0.55); L.spot(L.rim, V(eDoor.x + 1.6, 2.8, eDoor.z + 0.6), head(FR), 36, 0x5a7bff);
      L.ac(0, V(eDoor.x - 0.5, 0.4, eDoor.z + 0.8), head(FR), 10, 0xff2a55, 0.5); cornerLight2(); };
    r.pre = () => { if (!tab.group.visible) return; const v = FR.root.visible; FR.root.visible = inCorner; if (inCorner) { /* pose do canto ja aplicada */ } tab.render([tab.group]); FR.root.visible = v; };
    return r;
  } });
  function cornerLight2() { L.pt(6, V(5, 2.8, 11.2), 2.0, 0xffcf96, 6); L.pt(7, V(5.4, 1.0, 12.0), 0.8, 0x8a63ff, 3); }
  // reset por plano
  const x0 = doorW.position.x;
  for (const sh of SH) { const f = sh.fn; sh.fn = (...a) => { doorW.position.x = x0; doorOpen(doorW, dW0, 1); doorOpen(doorE, dE0, 1); panel.set(0, 0, 0.25); panelE.set(0, 0, 0.25); coneW.set(0); coneE.set(0); tab.group.visible = false; tab.glow.intensity = 0; return f(...a); }; }
  ctx.checkAllow = (n, o, p) => (window.APP._shot.name === 'f1_tablet' && n === null);
  return SH;
}
