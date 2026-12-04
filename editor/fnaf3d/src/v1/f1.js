// FNaF 1 (pizzaria, escala 1.3): Foxy correndo, Freddy invadindo o escritorio, porta, palco final
import * as THREE from 'three';
import { clamp, mix, smooth, e_io, e_out, e_back, rampLin, noise1 } from '../core.js';
import { qAxis } from '../rig.js';
import { planWalk, pose } from '../anim.js';
import { V, head, chest, eyes, hand, shake } from './common.js';
import { ease, dolly, orbit, follow, impact, breathe } from './cam.js';
import { doorPanel } from './props.js';

export async function build(ctx) {
  const { C, L, map, scene, post } = ctx; const S = 1.3;
  // ---- cenario: luminarias do teto, portas de seguranca, chao ----
  const lampPts = []; let doorW = null, doorE = null;
  map.traverse(o => {
    if (!o.isMesh) return; const m = o.material;
    if (m.name === 'floor') { m.roughness = 0.6; m.envMapIntensity = 0.3; }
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
  const doorOpen = (o, y0, k) => { o.position.y = y0 + 1.87 * k; o.updateMatrixWorld(true); };   // k=1 aberta (sobe pro teto)
  // painel de botoes (DOOR vermelho / LIGHT branco) na parede do escritorio, ao lado da porta oeste
  const panel = doorPanel(); panel.group.position.set(-2.555, 1.78, 10.62); panel.group.rotation.y = Math.PI / 2; scene.add(panel.group);
  const nearLamps = (p, n) => lampPts.slice().sort((a, b) => a.distanceToSquared(p) - b.distanceToSquared(p)).slice(0, n);
  const lamps = (p, I = 6, n = 4) => nearLamps(p, n).forEach((q, i) => L.pt(i, q, I, 0xffcf96, 8));
  const { freddy: FR, foxy: FX, bonnie: BO, chica: CH } = C;
  FR.showProps(true);                          // microfone

  // ---- movimentos planejados ----
  const runA = planWalk(FX, { p0: V(-5.0, 0, -0.5), p1: V(-5.0, 0, 12.4), t0: -1.0, t1: 2.2, step: 1.05, lift: 0.2, run: true, ramp: 0.3 });
  const runB = planWalk(FX, { p0: V(-4.0, 0, 0.0), p1: V(-4.0, 0, 13.0), t0: -0.1, t1: 2.9, step: 1.05, lift: 0.2, run: true });
  const runC = planWalk(FX, { p0: V(-9.4, 0, -0.45), p1: V(-5.0, 0, 3.4), t0: 11.42, t1: 13.05, step: 1.0, lift: 0.2, run: true, ramp: 0.35 });
  const runF = planWalk(FX, { p0: V(-4.4, 0, -1.0), p1: V(-4.4, 0, 13.0), t0: 11.3, t1: 14.6, step: 1.05, lift: 0.2, run: true });
  const runD = planWalk(FX, { p0: V(-5.0, 0, 1.4), p1: V(-5.0, 0, 11.2), t0: 12.6, t1: 14.9, step: 1.05, lift: 0.2, run: true });
  const runE = planWalk(FX, { p0: V(-5.6, 0, 8.4), p1: V(-3.7, 0, 11.35), t0: 15.15, t1: 16.25, step: 0.95, lift: 0.18, run: true });
  const frW = planWalk(FR, { p0: V(-4.35, 0, 11.41), p1: V(-0.95, 0, 11.41), t0: 6.62, t1: 8.5, step: 0.62, lift: 0.1 });
  const at = (W, t) => W.p0.clone().addScaledVector(W.dir, W.sAt(clamp(t, W.t0, W.t1)));
  const warm = () => { L.hemi.intensity = 0.14; L.hemi.color.set(0x6a6050); };

  const SH = [];
  const fx0 = (W, t) => at(W, t).add(V(0, 1.25, 0));             // alvo estavel do Foxy (sem tremer com os ossos)
  // luz FNaF da pizzaria: luminarias quentes reais + lavagem roxa/magenta nas paredes + azul de preenchimento
  const hall = (p, I = 1) => { warm(); lamps(p, 6 * I, 4); L.ac(0, V(p.x - 1.4, 3.2, p.z + 2.5), V(p.x - 1.8, 1.2, p.z - 1.5), 26 * I, 0xb04cff, 0.7); L.ac(1, V(p.x + 1.6, 0.4, p.z - 3), V(p.x + 1.2, 2.2, p.z + 1), 10 * I, 0x2a6bff, 0.8); };
  // 1 — ABERTURA (0–1,55): a chegada de camera mais brusca do video — vem do fundo do corredor e crava na frente do Foxy correndo (desfoque so aqui)
  SH.push({ a: 0.0, b: 1.55, name: 'f1_chegada', vis: ['foxy'], blur: true, fn: (t, lt, u) => {
    pose(FX, t, { walk: runA, look: null, jaw: 0.14 + 0.06 * Math.sin(t * 9), brow: -0.9, lid: 0.15, ears: 1 });
    const fp = at(runA, t); const e = ease.expo(lt / 1.25);
    const near = fp.clone().add(V(0.45, 1.05, 2.35)), far = V(-5.25, 2.5, 13.2);
    const camP = V().lerpVectors(far, near, e);
    return { pos: camP, tgt: V().lerpVectors(V(-5, 1.0, fp.z), fx0(runA, t), e), fov: mix(30, 44, e), ap: 0.0014, focus: camP.distanceTo(fx0(runA, t)),
      shake: impact(t, 0.95, 0.012, 6),
      light: () => { hall(V(-5, 3, fp.z + 1)); L.spot(L.key, V(-4.2, 3.3, fp.z + 2.6), chest(FX), 34, 0xffd9b0, 0.5); L.spot(L.rim, V(-5.6, 3.2, fp.z - 2.2), head(FX), 46, 0xa35cff); L.fill.position.set(-5.8, 1.0, fp.z + 1.4); L.fill.intensity = 1.2; } };
  } });
  // 2 — "rapidos de": camera baixa na parede, Foxy passa zunindo; panoramica acompanha com atraso
  SH.push({ a: 1.55, b: 2.24, name: 'f1_passa', vis: ['foxy'], fn: (t, lt, u) => {
    pose(FX, t, { walk: runB, jaw: 0.1, brow: -0.8, ears: 1 });
    const camP = V(-6.7, 0.65, mix(9.0, 9.35, ease.sine(u)));
    return { pos: camP, tgt: fx0(runB, t - 0.08).add(V(0, -0.05, 0)), fov: 54, ap: 0.0012,
      light: () => { hall(V(-5, 3, 8)); L.spot(L.key, V(-3.4, 3.3, 7.6), V(-4.8, 1, 8.3), 36, 0xffd9b0, 0.6); L.spot(L.rim, V(-4.0, 3.2, 12.5), head(FX), 34, 0xa35cff); } };
  } });
  // 8 — "Mas o Freddy vai": porta oeste escura; push-in lento; a luz do corredor acende (falhando) e revela o Freddy em "Freddy"
  SH.push({ a: 5.92, b: 6.68, name: 'f1_porta_luz', vis: ['freddy'], fn: (t, lt, u) => {
    const on = t > 6.2 ? (t < 6.26 ? 0.3 : (t > 6.31 && t < 6.35 ? 0.4 : 1)) : 0;
    pose(FR, t, { walk: frW, look: V(-0.3, 1.5, 12.7), lookW: 0.25 + 0.6 * e_io((t - 6.25) / 0.4), brow: -0.5, lid: 0.25 });
    const m = dolly(u, V(0.6, 1.55, 11.8), V(-0.15, 1.5, 11.55), V(-3.3, 1.55, 11.41), { ease: ease.cruise });
    return { pos: m.pos.add(breathe(t, 1, 4)), tgt: m.tgt, fov: 40, ap: 0.0012, focus: m.pos.distanceTo(V(-4.3, 1.8, 11.4)),
      light: () => { warm(); L.pt(0, V(0.2, 2.9, 11.6), 1.6, 0xffcf96, 6); L.pt(1, V(1.0, 1.3, 10.0), 0.9, 0x6f9bff, 3); L.pt(2, V(0.3, 1.0, 12.9), 0.7, 0x58ffd0, 2.5);
        L.spot(L.key, V(-3.3, 3.4, 11.4), V(-4.4, 0.6, 11.4), 75 * on, 0xfff0d8, 0.62); L.spot(L.rim, V(-6.4, 2.8, 10.2), head(FR), 26 * on, 0x5a7bff); L.ac(0, V(-6.5, 3, 12.5), V(-4.4, 1.5, 11.4), 18 * on, 0xb04cff, 0.6); } };
  } });
  // 9 — "invadir a casa": Freddy atravessa a porta; camera baixa recuando devagar (pull) e subindo um pouco
  SH.push({ a: 6.68, b: 7.40, name: 'f1_entra', vis: ['freddy'], fn: (t, lt, u) => {
    pose(FR, t, { walk: frW, look: V(0.8, 0.9, 11.9), lookW: 0.7, brow: -0.7, lid: 0.2, jaw: 0.05, armsOut: 0.22 });
    const m = dolly(u, V(0.75, 0.7, 11.8), V(1.15, 0.85, 12.05), null, { ease: ease.cruise });
    return { pos: m.pos.add(breathe(t, 1, 5)), tgt: at(frW, t).add(V(0, 1.55, 0)), fov: 46, ap: 0.0012,
      light: () => { warm(); L.pt(0, V(0.2, 2.9, 11.6), 3.2, 0xffcf96, 7); L.pt(1, V(0.4, 1.0, 9.9), 1.0, 0x6f9bff, 3); L.spot(L.key, V(1.4, 3.2, 12.6), chest(FR), 26, 0xffdcb4, 0.5);
        L.spot(L.rim, V(-4.8, 3.0, 11.4), head(FR), 44, 0x5a7bff); L.ac(0, V(-5.5, 3.2, 12.8), V(-3.2, 1.4, 11.4), 20, 0xb04cff, 0.6); L.fill.position.set(0.3, 1.0, 12.4); L.fill.intensity = 0.8; } };
  } });
  // 10 — "de quem nao deixou o like e nao": travelling lateral SEGUINDO o Freddy pela sala
  SH.push({ a: 7.40, b: 8.38, name: 'f1_procura', vis: ['freddy'], fn: (t, lt, u) => {
    const look = V().lerpVectors(V(0.5, 1.2, 9.3), V(1.6, 1.4, 13.4), e_io((t - 7.55) / 0.7));
    pose(FR, t, { walk: frW, look, lookW: 0.9, brow: -0.4, lid: 0.15 });
    const m = follow(t, tt => at(frW, tt), V(2.3, 1.4, 0.55), V(2.0, 1.3, 1.3), u, { lag: 0.15, look: V(0, 1.35, 0) });
    return { pos: m.pos.add(breathe(t, 1, 6)), tgt: m.tgt, fov: 58, ap: 0.0012,
      light: () => { warm(); const fp = at(frW, t); L.pt(0, V(0.2, 2.9, 11.6), 3.6, 0xffcf96, 7); L.pt(1, V(0.0, 1.5, 9.8), 1.4, 0x6f9bff, 3); L.pt(2, V(0.6, 1.0, 9.9), 0.8, 0x58ffd0, 2);
        L.spot(L.key, V(fp.x + 1.0, 3.2, 13.4), chest(FR), 24, 0xffdcb4, 0.55); L.spot(L.rim, V(fp.x - 1.6, 3.0, 10.0), head(FR), 36, 0x5a7bff); } };
  } });
  // 11 — "se inscrever no canal": Freddy para e encara a lente; push-in suave ate o rosto (termina no FLASH, 9,30)
  SH.push({ a: 8.38, b: 9.30, name: 'f1_encara', vis: ['freddy'], fn: (t, lt, u) => {
    const camF = V(1.3, 1.75, 11.75);
    const jaw = 0.28 * e_out((t - 8.9) / 0.18) * (1 - 0.4 * smooth((t - 9.2) / 0.15));
    pose(FR, t, { walk: frW, look: camF, lookW: mix(0.6, 1, e_io(lt / 0.4)), jaw, brow: mix(-0.3, -1, e_io((t - 8.8) / 0.3)), lid: 0.0, headTilt: 0.06 * Math.sin(Math.PI * clamp((t - 8.4) / 0.6)) });
    const fh = at(frW, t).add(V(0, 1.3, 0)); const m = dolly(u, V(1.55, 1.3, 11.7), V(1.3, 1.34, 11.65), fh, { ease: ease.sine });   // corpo inteiro (regra 14)
    return { pos: m.pos.add(breathe(t, 1, 7)), tgt: m.tgt, fov: mix(50, 46, ease.sine(u)), ap: 0.0012,
      light: () => { warm(); L.pt(0, V(0.2, 2.9, 11.6), 3.2, 0xffcf96, 7); L.pt(1, V(0.6, 1.2, 10.4), 1.2, 0x6f9bff, 3); L.spot(L.key, V(0.9, 2.9, 12.6), head(FR), 24, 0xffdcb4, 0.45);
        L.spot(L.rim, V(-2.9, 2.8, 10.6), head(FR), 40, 0x5a7bff); L.ac(0, V(-1.5, 0.6, 12.6), head(FR), 10, 0xff2a55, 0.5); L.fill.position.set(0.8, 1.2, 11.9); L.fill.intensity = 0.7; } };
  } });
  // 12 — "No FNaF 1 e o" (cartela): Pirate Cove VAZIO — cortina fechada, luz roxa; push-in lento ate a cortina
  const foxCove = V(-9.55, 0, -0.45);
  const coveLight = (I = 1) => { warm(); lamps(V(-8, 3, 0), 3, 2); L.spot(L.key, V(-7.0, 3.4, 1.8), V(-10.4, 1.5, -0.4), 20 * I, 0xffd9b0, 0.55);
    L.spot(L.rim, V(-12.0, 3.4, -0.4), V(-10, 1.8, -0.4), 50, 0xa35cff, 0.65); L.ac(0, V(-8.0, 0.3, 1.5), V(-10.5, 2.6, -0.5), 30, 0xff2fa0, 0.5); L.ac(1, V(-6.5, 3.0, -2.5), V(-10.5, 1.0, 0.5), 14, 0x3a6bff, 0.7);
    L.fill.position.set(-11.2, 1.5, 0.8); L.fill.color.set(0xb070ff); L.fill.intensity = 3.0; };
  SH.push({ a: 9.30, b: 10.68, name: 'f1_cove', vis: [], fn: (t, lt, u) => {
    const m = dolly(u, V(-5.3, 1.35, 2.3), V(-6.9, 1.45, 1.1), V(-10.4, 1.65, -0.45), { ease: ease.cruise });
    return { pos: m.pos.add(breathe(t, 1, 8)), tgt: m.tgt, fov: 44, ap: 0.0013, light: () => coveLight() };
  } });
  // 13 — "Foxy,": ele SURGE na frente da cortina (em "Foxy"), rosnando; camera recua de susto (pull) com leve tremor
  SH.push({ a: 10.68, b: 11.28, name: 'f1_foxy_close', vis: ['foxy'], fn: (t, lt, u) => {
    const up = e_out(lt / 0.25);
    pose(FX, t, { pos: foxCove.clone().add(V(0.35 * (1 - up), 0, 0)), yaw: Math.PI / 2 + 0.25, lean: mix(0.4, 0.2, up), crouch: mix(0.25, 0.12, up), look: V(-8.0, 1.6, 0.05), lookW: 1, jaw: 0.32 * e_out((t - 10.74) / 0.12) * (1 - 0.45 * smooth((t - 11.05) / 0.2)), brow: -1, lid: 0.3, ears: 1, blinks: false });
    const m = dolly(u, V(-7.5, 1.3, 0.1), V(-7.1, 1.25, 0.25), null, { ease: ease.out });
    return { pos: m.pos, tgt: foxCove.clone().add(V(0, 1.05, 0)), fov: 48, ap: 0.002, shake: impact(t, 10.70, 0.012, 9),
      fx: g => { g.uStatic.value = lt < 0.05 ? 0.4 : 0; },
      light: () => { coveLight(); L.spot(L.key, V(-7.6, 2.7, 0.9), head(FX), 20, 0xffd9b0, 0.4); L.spot(L.rim, V(-11.6, 3.0, -1.0), head(FX), 55, 0xa35cff, 0.5); } };
  } });
  // 14 — "ja que ele sai": a arrancada — camera baixa na frente, recuando enquanto ele dispara (follow)
  SH.push({ a: 11.28, b: 11.94, name: 'f1_arrancada', vis: ['foxy'], fn: (t, lt, u) => {
    pose(FX, t, { walk: runC, jaw: 0.15, brow: -1, lid: 0.25, ears: 1, look: null, crouch: 0 });
    const m = follow(t, tt => at(runC, tt), V(1.3, 0.55, 2.0), V(0.9, 0.62, 1.7), u, { lag: 0.18, look: V(0, 1.0, 0) });
    return { pos: m.pos, tgt: m.tgt, fov: 50, ap: 0.0012,
      light: () => { coveLight(0.6); hall(V(-7, 3, 1), 0.8); L.spot(L.key, V(-6.0, 3.3, 2.6), chest(FX), 28, 0xffd9b0, 0.55); L.spot(L.rim, V(-11.6, 3.2, -0.6), head(FX), 50, 0xa35cff, 0.6); } };
  } });
  // 15 — "disparado pelo": travelling lateral colado nele (follow de lado)
  SH.push({ a: 11.94, b: 12.80, name: 'f1_travelling', vis: ['foxy'], fn: (t, lt, u) => {
    pose(FX, t, { walk: runF, jaw: 0.12, brow: -1, ears: 1, look: null });
    const m = follow(t, tt => at(runF, tt), V(-2.45, 1.05, -0.7), V(-2.45, 1.0, 0.15), u, { lag: 0.06, look: V(0, 1.15, 0.2) });
    return { pos: m.pos, tgt: m.tgt, fov: 50, ap: 0.0012,
      light: () => { const fp = at(runF, t); hall(V(-5, 3, fp.z)); L.spot(L.key, V(-6.4, 3.3, fp.z + 1.2), chest(FX), 28, 0xffd9b0, 0.6); L.spot(L.rim, V(-3.3, 3.2, fp.z - 1.5), head(FX), 38, 0xa35cff); } };
  } });
  // 16 — "corredor em poucos": camera de seguranca CAM 2A (fixa, so um pan mecanico lento)
  SH.push({ a: 12.80, b: 13.66, name: 'f1_cctv', vis: ['foxy'], fn: (t, lt, u) => {
    pose(FX, t, { walk: runD, jaw: 0.1, brow: -1, ears: 1 });
    return { pos: V(-3.3, 3.05, 9.6), tgt: V(-5.0 + 0.25 * ease.sine(u), 0.7, 3.2), fov: 56, ap: 0.0, fx: g => { g.uCCTV.value = 1; g.uStatic.value = 0.12 + 0.5 * Math.exp(-(((lt) / 0.06) ** 2)); g.uVig.value = 0.6; },
      light: () => { L.hemi.intensity = 0.1; lamps(V(-5, 3, 4), 8); L.spot(L.key, V(-4.2, 3.4, 7.0), V(-5, 0.5, 3.0), 45, 0xfff2dc, 0.7); } };
  } });
  // 17 — "segundos e": teleobjetiva no fim do corredor, ele vindo de frente; push-in lento
  SH.push({ a: 13.66, b: 14.32, name: 'f1_tele', vis: ['foxy'], fn: (t, lt, u) => {
    pose(FX, t, { walk: runD, jaw: 0.18, brow: -1, lid: 0.2, ears: 1, look: V(-5.7, 0.8, 13.6), lookW: 0.5 });
    const m = dolly(u, V(-5.65, 0.75, 13.8), V(-5.6, 0.85, 13.55), null, { ease: ease.cruise });
    return { pos: m.pos, tgt: fx0(runD, t).add(V(0, 0.1, 0)), fov: mix(26, 22, ease.sine(u)), ap: 0.0016,
      light: () => { hall(V(-5, 3, 8)); L.spot(L.key, V(-4.0, 3.3, 12.8), chest(FX), 36, 0xffd9b0, 0.45); L.spot(L.rim, V(-5.8, 3.2, 3.0), head(FX), 42, 0xa35cff); } };
  } });
  const office = () => { warm(); L.pt(0, V(0.2, 2.9, 11.6), 3, 0xffcf96, 7); L.pt(1, V(-0.6, 1.2, 9.8), 1.0, 0x6f9bff, 3); L.pt(2, V(0.4, 1.0, 9.9), 0.8, 0x58ffd0, 2.5); };
  // 18 — "exige um reflexo": push-in no painel (DOOR/LIGHT), luz da porta piscando
  SH.push({ a: 14.32, b: 15.10, name: 'f1_painel', vis: [], fn: (t, lt, u) => {
    panel.set(0, 0, 0.25 + 0.1 * Math.sin(t * 40));
    const m = dolly(u, V(-0.9, 1.86, 11.45), V(-1.6, 1.82, 10.95), V(-2.52, 1.78, 10.62), { ease: ease.cruise });
    return { pos: m.pos.add(breathe(t, 1, 10)), tgt: m.tgt, fov: 34, ap: 0.0016,
      light: () => { office(); L.spot(L.key, V(-1.0, 2.8, 10.6), V(-2.5, 1.78, 10.62), 9, 0xffdcb4, 0.5); L.ac(0, V(-1.2, 0.6, 10.0), V(-2.5, 1.9, 10.6), 6, 0xff2a55, 0.4); } };
  } });
  // 19 — "absurdo pra": macro no botao DOOR que afunda e acende vermelho
  SH.push({ a: 15.10, b: 15.78, name: 'f1_botao', vis: [], fn: (t, lt, u) => {
    const press = e_out((t - 15.5) / 0.08) * (1 - e_io((t - 15.66) / 0.1) * 0.6);
    panel.set(press, 0, t > 15.52 ? 1 : 0.25);
    const m = dolly(u, V(-1.9, 1.86, 10.78), V(-2.05, 1.87, 10.7), V(-2.53, 1.87, 10.62), { ease: ease.cruise });
    return { pos: m.pos.add(breathe(t, 0.6, 11)), tgt: m.tgt, fov: 30, ap: 0.0022, shake: impact(t, 15.5, 0.004, 14),
      light: () => { office(); L.spot(L.key, V(-1.4, 2.7, 10.5), V(-2.5, 1.8, 10.62), 7, 0xffdcb4, 0.5); L.pt(3, V(-2.3, 1.9, 10.62), t > 15.52 ? 0.8 : 0, 0xff2020, 1.2); } };
  } });
  // 20 — "fechar a porta.": POV — a porta de metal desce com tudo; Foxy se choca do outro lado (16,18) e bate de novo (16,42)
  SH.push({ a: 15.78, b: 16.72, name: 'f1_porta_bate', vis: ['foxy'], fn: (t, lt, u) => {
    const fall = clamp((t - 15.8) / 0.16); const bounce = t > 15.96 ? 0.035 * Math.exp(-(t - 15.96) * 14) * Math.abs(Math.sin((t - 15.96) * 40)) : 0;
    const hit = (t > 16.18 ? Math.exp(-(t - 16.18) * 9) * Math.sin((t - 16.18) * 55) : 0) + (t > 16.42 ? 0.6 * Math.exp(-(t - 16.42) * 9) * Math.sin((t - 16.42) * 55) : 0);
    doorW.position.x += 0.02 * hit / S; doorOpen(doorW, dW0, (1 - fall * fall) + bounce);
    panel.set(0, 0, 1);
    pose(FX, t, { walk: runE, jaw: 0.25, brow: -1, ears: 1, lid: 0.2 });
    const m = dolly(u, V(-0.1, 1.4, 12.8), V(-0.35, 1.38, 12.6), V(-2.8, 1.25, 11.41), { ease: ease.cruise });
    return { pos: m.pos, tgt: m.tgt, fov: 50, ap: 0.0012, shake: impact(t, 15.96, 0.028, 7).add(impact(t, 16.18, 0.022, 8)).add(impact(t, 16.42, 0.014, 9)),
      light: () => { office(); L.spot(L.key, V(-3.4, 3.4, 11.4), V(-4.4, 0.6, 11.0), 50, 0xfff0d8, 0.62);
        L.spot(L.rim, V(-6.4, 2.8, 9.0), head(FX), 30, 0xa35cff); L.pt(3, V(-2.3, 1.9, 10.62), 0.8, 0xff2020, 1.2); } };
  } });
  // 59..61 — palco: "Mas e ai? Faltou algum? Comenta ai embaixo!"
  const stY = 0.73, pF = V(0, stY, -10.86), pB = V(-1.8, stY + 0.045, -11.0), pC = V(1.95, stY, -11.05);
  const band = (t, camP, o = {}) => {
    pose(FR, t, { pos: pF, yaw: 0, look: o.fLook || camP, lookW: 1, jaw: o.fJaw || 0, brow: o.fBrow ?? 0, lid: o.fLid ?? 0, headTilt: o.fTilt || 0, arms: o.fArms });
    pose(BO, t, { pos: pB, yaw: 0.22, look: o.bLook || camP, lookW: 0.85, headTilt: 0.06, brow: o.bBrow ?? 0.2, jaw: o.bJaw || 0 });
    pose(CH, t, { pos: pC, yaw: -0.22, look: o.cLook || camP, lookW: 0.8, headTilt: -0.05, brow: o.cBrow ?? 0.3, jaw: o.cJaw || 0 });
  };
  const stageLight = (I = 1) => { warm(); L.spot(L.key, V(0.4, 3.6, -7.2), V(0, 1.4, -10.9), 34 * I, 0xffe2bf, 0.62); L.spot(L.rim, V(0, 3.6, -12.9), V(0, 2.2, -10.9), 46, 0x8a63ff, 0.7); L.ac(0, V(-3.2, 0.5, -8.5), V(-1.8, 2.0, -11.0), 26, 0xff3a9a, 0.5); L.ac(1, V(3.2, 0.5, -8.5), V(1.9, 2.0, -11.0), 26, 0x3aa0ff, 0.5); L.pt(5, V(0, 0.9, -9.6), 1.4, 0xffb060, 3);
    lamps(V(0, 3, -8.5), 5); L.fill.position.set(-1.5, 1.6, -8.2); L.fill.intensity = 1.6; };
  SH.push({ a: 55.80, b: 56.70, name: 'f1_palco', vis: ['freddy', 'bonnie', 'chica'], fn: (t, lt, u) => {
    const m = dolly(u, V(0.4, 2.1, -5.9), V(0.6, 2.3, -4.4), V(0.05, 1.5, -10.95), { ease: ease.cruise }); const camP = m.pos;
    band(t, camP, { fLook: V().lerpVectors(V(-1.95, 2.3, -11), camP, e_io((t - 55.9) / 0.4)), fJaw: 0.18 * Math.sin(Math.PI * clamp((t - 56.15) / 0.4)), bBrow: 0.6, cBrow: 0.6 });
    return { pos: camP.clone().add(breathe(t, 1, 13)), tgt: m.tgt, fov: 66, ap: 0.0008, light: () => stageLight() };
  } });
  SH.push({ a: 56.70, b: 57.52, name: 'f1_faltou', vis: ['freddy', 'bonnie', 'chica'], fn: (t, lt, u) => {
    const m = dolly(u, V(0.5, 1.95, -7.7), V(0.25, 2.0, -8.55), null, { ease: ease.sine }); const camP = m.pos;
    const tilt = e_io((t - 56.78) / 0.35) * 0.2;
    band(t, camP, { fTilt: tilt, fBrow: 1 * e_io((t - 56.8) / 0.3), fLid: -0.15, fJaw: 0.14 * Math.sin(Math.PI * clamp((t - 56.95) / 0.35)) });
    return { pos: camP.clone().add(breathe(t, 1, 14)), tgt: pF.clone().add(V(0, 1.35, 0)), fov: 50, ap: 0.0014, light: () => stageLight() };
  } });
  const point = (k) => (c, t) => {      // braco esquerdo aponta pra frente/baixo (area dos comentarios)
    if (k <= 0) return; const ua = 'bip_upperarm_L', la = 'bip_lowerarm_L', X = V(1, 0, 0), Z = V(0, 0, 1);
    const d0 = c.dirBind(ua, la); const sideX = Math.sign(d0.x); const th = 0.85 * k;
    const dir = V(sideX * mix(0.3, 0.1, clamp(k)), -1, 0.05).normalize().applyQuaternion(qAxis(X, -th));
    c.aim(ua, d0, Z, dir, Z.clone().applyQuaternion(qAxis(X, -th)));
    const e0 = c.dirBind(la, 'bip_hand_L'); c.add(la, qAxis(V().crossVectors(e0, Z).normalize(), 0.1));
  };
  SH.push({ a: 57.52, b: 58.49, name: 'f1_comenta', vis: ['freddy', 'bonnie', 'chica'], fn: (t, lt, u) => {
    const k = ease.sine((t - 57.58) / 0.55); const camP = orbit(u, V(0, 1.3, -10.86), 3.2, 3.0, 0.05, 0.15, 0.32, -0.12, { ease: ease.sine }).pos;
    band(t, camP, { fArms: point(k), fLook: V().lerpVectors(camP, V(0.3, 0.2, -7.4), 0.35 * e_io((t - 57.7) / 0.4)), fBrow: 0.4, fJaw: 0.16 * Math.sin(Math.PI * clamp((t - 57.55) / 0.35)), bBrow: 0.4, cBrow: 0.5 });
    return { pos: camP.clone().add(breathe(t, 1, 15)), tgt: pF.clone().add(V(0, 1.35, 0)), fov: 50, ap: 0.0012, light: () => stageLight() };
  } });
  const x0 = doorW.position.x;
  for (const sh of SH) { const f = sh.fn; sh.fn = (...a) => { doorW.position.x = x0; doorOpen(doorW, dW0, 1); doorOpen(doorE, dE0, 1); panel.set(0, 0, 0.25); return f(...a); }; }
  return SH;
}
