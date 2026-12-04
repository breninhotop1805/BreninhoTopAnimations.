// FNaF Sister Location (Private Room, metros): Yenndo surge instantaneamente no escritorio e drena o oxigenio (Custom Night)
import * as THREE from 'three';
import { clamp, mix, smooth, e_io, e_out, rampLin } from '../core.js';
import { pose, planWalk } from '../anim.js';
import { V, head, chest, eyes, hand, shake } from './common.js';
import { pupilsAt } from './props.js';
import { ease, dolly, orbit, impact, breathe } from './cam.js';

const e_in3 = x => { x = clamp(x); return x * x * x; };

// tela de monitor = plano com canvas na frente da tela original
function screen(scene, cx, cy, w, h, px = 384) {
  const cv = document.createElement('canvas'); cv.width = px; cv.height = Math.round(px * h / w); const g = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mat = new THREE.MeshBasicMaterial({ map: tex, color: 0xd8d8d8, fog: false });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(cx, cy, 0.4565); scene.add(m);
  return { m, g, cv, tex, W: cv.width, H: cv.height, center: V(cx, cy, 0.4565) };
}
// ruido de estatica cinza (blocos 4px)
function drawStatic(s, t, k = 1) {
  const { g, W, H } = s; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); if (k <= 0) return;
  const seed = Math.floor(t * 30);
  for (let y = 0; y < H; y += 4) for (let x = 0; x < W; x += 4) { const r = Math.abs(Math.sin((x * 12.9898 + y * 78.233 + seed * 37.719)) * 43758.5453) % 1; const v = Math.floor((40 + 150 * r) * k); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 4, 4); }
  const by = ((t * 0.7) % 1) * H; g.fillStyle = `rgba(255,255,255,${0.12 * k})`; g.fillRect(0, by, W, 10);
}
function scan(s, a = 0.18) { const { g, W, H } = s; g.fillStyle = `rgba(0,0,0,${a})`; for (let y = 0; y < H; y += 3) g.fillRect(0, y, W, 1); }
// rostinho do Yenndo (card da Custom Night)
function yenndoFace(g, x, y, r) {
  g.fillStyle = '#16181a'; g.beginPath(); g.ellipse(x, y, r * 0.8, r, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#5a5f63'; g.lineWidth = r * 0.06; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(x + i * r * 0.2, y - r * 0.95); g.lineTo(x + i * r * 0.22, y + r * 0.2); g.stroke(); }
  g.fillStyle = '#e8e8e8'; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * r * 0.33, y - r * 0.15, r * 0.2, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#000'; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * r * 0.33, y - r * 0.15, r * 0.08, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#ddd'; for (let i = 0; i < 6; i++) g.fillRect(x - r * 0.45 + i * r * 0.16, y + r * 0.35, r * 0.11, r * 0.22);
}
function drawCustom(s, t, k) {   // k: 0..1 destaque do card do Yenndo
  const { g, W, H } = s; g.fillStyle = '#05060a'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#fff'; g.font = `bold ${Math.round(W * 0.1)}px sans-serif`; g.textAlign = 'center'; g.fillText('CUSTOM NIGHT', W / 2, H * 0.17);
  const cw = W * 0.27, ch = H * 0.5, y0 = H * 0.27; const xs = [W * 0.06, W * 0.365, W * 0.67];
  const names = ['BALLORA', 'YENNDO', 'FUNTIME FREDDY'];
  xs.forEach((x, i) => {
    const sel = i === 1; g.fillStyle = sel ? '#1c1c22' : '#121217'; g.fillRect(x, y0, cw, ch);
    if (sel) yenndoFace(g, x + cw / 2, y0 + ch * 0.45, cw * 0.36);
    else { g.fillStyle = '#2a2a33'; g.beginPath(); g.arc(x + cw / 2, y0 + ch * 0.45, cw * 0.28, 0, Math.PI * 2); g.fill(); g.fillStyle = '#555'; g.font = `bold ${Math.round(cw * 0.3)}px sans-serif`; g.fillText('?', x + cw / 2, y0 + ch * 0.56); }
    g.fillStyle = sel ? '#fff' : '#777'; g.font = `bold ${Math.round(cw * (i === 2 ? 0.085 : 0.12))}px sans-serif`; g.fillText(names[i], x + cw / 2, y0 + ch + H * 0.07);
    g.fillStyle = sel ? '#ffd23a' : '#666'; g.font = `bold ${Math.round(cw * 0.2)}px sans-serif`; g.fillText(sel ? '20' : '0', x + cw / 2, y0 + ch + H * 0.17);
    if (sel) { const p = 0.5 + 0.5 * Math.sin(t * 9); g.strokeStyle = `rgba(255,210,58,${0.55 + 0.45 * p * k})`; g.lineWidth = 3 + 4 * k; g.strokeRect(x - 2, y0 - 2, cw + 4, ch + 4); }
  });
  g.textAlign = 'left'; scan(s, 0.15);
}
function drawO2(s, t, lvl) {
  const { g, W, H } = s; g.fillStyle = '#030303'; g.fillRect(0, 0, W, H); g.textAlign = 'center';
  const red = lvl < 0.4; const bl = Math.sin(t * 14) > 0;
  g.fillStyle = red ? '#ff3b30' : '#9fe3a0'; g.font = `bold ${Math.round(W * 0.13)}px sans-serif`; g.fillText('OXYGEN', W / 2, H * 0.2);
  const bx = W * 0.1, by = H * 0.32, bw = W * 0.8, bh = H * 0.24; g.strokeStyle = '#ddd'; g.lineWidth = 4; g.strokeRect(bx, by, bw, bh);
  const c = lvl > 0.6 ? '#3ad65a' : (lvl > 0.35 ? '#ffb02a' : '#ff2a2a'); g.fillStyle = c; g.fillRect(bx + 5, by + 5, (bw - 10) * clamp(lvl), bh - 10);
  g.fillStyle = '#fff'; g.font = `bold ${Math.round(W * 0.15)}px sans-serif`; g.fillText(Math.round(lvl * 100) + '%', W / 2, H * 0.78);
  if (red && bl) { g.fillStyle = '#ff2a2a'; g.font = `bold ${Math.round(W * 0.1)}px sans-serif`; g.fillText('! WARNING !', W / 2, H * 0.94); }
  g.textAlign = 'left'; scan(s, 0.2);
}

export async function build(ctx) {
  const { C, L, map, scene } = ctx; const Y = C.yenndo;
  map.traverse(o => { if (o.isMesh && /Canister|Mat\.017|Knopf|Mat\.013/.test(o.material.name)) o.castShadow = true; });
  Y.root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.material.envMapIntensity *= 0.35; } });
  const pL = pupilsAt(Y, 'bip_eye_L', [[-0.15, 17.6, 1.45]], 0.0075), pR = pupilsAt(Y, 'bip_eye_R', [[-1.8, 17.6, 1.45]], 0.0075);
  const pup = k => { pL.set(k); pR.set(k); };
  // 3 telas (2 de baixo + 1 em cima)
  const sA = screen(scene, 0.015, 0.89, 0.245, 0.215), sB = screen(scene, 0.34, 0.89, 0.255, 0.215), sC = screen(scene, 0.18, 1.20, 0.255, 0.215, 512);
  const scrs = [sA, sB, sC];
  const setScreens = (t, mode = {}) => {   // mode.on[i] 0..1, mode.custom, mode.o2
    scrs.forEach((s, i) => { const on = mode.on ? mode.on[i] : 1;
      if (mode.custom && i === 2) drawCustom(s, t, mode.custom);
      else if (mode.o2 !== undefined && i === 0) drawO2(s, t, mode.o2);
      else if (mode.o2 !== undefined && i === 1) { drawStatic(s, t, 0.35); const g = s.g; if (Math.sin(t * 14) > 0) { g.fillStyle = 'rgba(255,30,30,0.85)'; g.font = `bold ${Math.round(s.W * 0.16)}px sans-serif`; g.textAlign = 'center'; g.fillText('O2 LOW', s.W / 2, s.H * 0.58); g.textAlign = 'left'; } }
      else drawStatic(s, t + i * 3.1, on);
      s.m.material.color.setScalar(on > 0 ? 0.85 : 0.0); s.tex.needsUpdate = true; });
  };
  const scrGlow = (I = 1) => L.pt(1, V(0.18, 1.08, 0.85), 0.9 * I, 0xdfe8ff, 2.6);
  const alarm = t => Math.pow(0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 1.4), 2);
  // luz padrao do Private Room: teto frio + telas; alarme vermelho pulsando
  const room = (t, I = 1, red = 0) => { L.hemi.intensity = 0.06 * I; L.hemi.color.set(0x7d93a8); L.hemi.groundColor.set(0x0a0c10);
    L.pt(0, V(0.05, 2.15, 2.75), 1.0 * I, 0xcfe2ff, 5); scrGlow(I);
    if (red) L.pt(2, V(0.0, 2.35, 2.7), 2.6 * red * alarm(t), 0xff1d12, 5.5); };
  const tanks = (t, I = 1, red = 1) => { L.hemi.intensity = 0.05 * I; L.hemi.color.set(0x6c87a8); L.hemi.groundColor.set(0x0a0c10);
    L.pt(0, V(-3.1, 2.3, -9.0), 2.2 * I, 0xbfd6ff, 5); L.pt(2, V(-2.5, 2.3, -7.6), 2.4 * red * alarm(t), 0xff1d12, 5.5); };
  const yPose = (t, p, camP, o = {}) => pose(Y, t, { pos: p, yaw: o.yaw ?? 0, look: o.look || camP, lookW: o.lookW ?? 1, headTilt: o.tilt || 0, jaw: o.jaw || 0, lean: o.lean || 0, crouch: o.crouch || 0, armsOut: o.armsOut ?? 0.12, ears: o.ears ?? 0.6, breathe: 1, blinks: false });
  const Yp = V(0.05, 0, 1.2);                 // Yenndo dentro do escritorio, entre a cadeira e a mesa
  const SH = [];

  pose(Y, 0, { pos: V(0, 0, 0), yaw: 0 }); Y.root.updateMatrixWorld(true); const FY = eyes(Y).y;
  const yT = (p, dy = 0) => p.clone().add(V(0, FY + dy, 0));     // alvo estavel na altura dos olhos
  // acentos coloridos do Private Room: ciano dos tanques/telas, magenta baixo, contraluz frio
  const acc = (I = 1) => { L.ac(0, V(-1.4, 0.35, 2.2), V(0.1, 1.2, 0.6), 7 * I, 0xff2f7a, 0.7); L.ac(1, V(1.6, 2.3, -0.6), V(0.1, 1.0, 1.4), 9 * I, 0x2fd8ff, 0.6); };
  const yLight = (t, I = 1) => { L.spot(L.key, V(0.5, 2.4, 2.4), chest(Y), 6.5 * I, 0xdce8ff, 0.5); L.spot(L.rim, V(-0.7, 2.4, 0.4), head(Y), 20, 0x7fd6ff, 0.6); };

  // ---------- abertura (3,24-5,92): "Ultimo e tao rapido que ele te mata em menos de um segundo" ----------
  SH.push({ a: 3.24, b: 4.52, name: 'sl_intro_sala', vis: [], fn: (t, lt, u) => {
    setScreens(t); const m = dolly(u, V(0.14, 1.4, 3.05), V(0.05, 1.3, 2.35), V(0.15, 1.02, 0.3), { ease: ease.cruise });
    return { pos: m.pos.add(breathe(t, 1, 61)), tgt: m.tgt, fov: 50, ap: 0.0009, focus: 2.2, light: () => { room(t, 0.9, 1); acc(0.8); } };
  } });
  SH.push({ a: 4.52, b: 5.26, name: 'sl_intro_surge', vis: ['yenndo'], fn: (t, lt, u) => {
    setScreens(t); const on = t > 4.57; Y.root.visible = on; pup(on ? 1 : 0);
    const m = dolly(u, V(0.34, 1.0, 2.85), V(0.26, 1.06, 2.66), yT(Yp, -0.35), { ease: ease.out });
    yPose(t, Yp, m.pos, { jaw: 0.25 * e_out((lt - 0.2) / 0.15), ears: 1, lean: 0.06 });
    const fl = on && lt < 0.2 ? (Math.sin(t * 95) > 0 ? 1 : 0.3) : 1;
    return { pos: m.pos, tgt: m.tgt, fov: 50, ap: 0.0012, shake: impact(t, 4.57, 0.03, 7),
      fx: g => { g.uStatic.value = lt > 0.04 && lt < 0.13 ? 0.7 : 0; g.uFlash.value = lt > 0.04 && lt < 0.08 ? 0.12 : 0; },
      light: () => { room(t, 0.9 * fl, 1); acc(fl); if (on) yLight(t, fl); } };
  } });
  SH.push({ a: 5.26, b: 5.92, name: 'sl_intro_cara', vis: ['yenndo'], fn: (t, lt, u) => {
    setScreens(t); pup(1); const m = dolly(u, V(0.1, 1.3, 2.85), V(0.2, 1.28, 2.69), yT(Yp, -0.42), { ease: ease.cruise });
    yPose(t, Yp, m.pos, { jaw: 0.35 * e_out((lt - 0.05) / 0.2), ears: 1, lean: 0.1 * ease.sine(u), tilt: -0.12 * ease.sine(u) });
    return { pos: m.pos.add(breathe(t, 1, 63)), tgt: m.tgt, fov: 58, ap: 0.0016, light: () => { room(t, 0.85, 1); acc(); yLight(t); } };
  } });

  // ---------- final (43,38-55,80) ----------
  // "E por fim no FNaF SL" (cartela): grua descendo ate a mesa, sala VAZIA, alarme pulsando
  SH.push({ a: 43.38, b: 44.80, name: 'sl_tanques', vis: [], fn: (t, lt, u) => {
    setScreens(t); const m = dolly(u, V(0.75, 2.2, 2.85), V(0.3, 1.45, 2.05), e => V(mix(0.1, 0.17, e), mix(0.75, 1.0, e), 0.45), { ease: ease.sine });
    return { pos: m.pos.add(breathe(t, 1, 64)), tgt: m.tgt, fov: 52, ap: 0.0009, focus: m.pos.distanceTo(V(0.17, 1.0, 0.45)), light: () => { room(t, 1.0, 1); acc(); } };
  } });
  // "o campeao de velocidade e o": sala dos tanques ainda VAZIA, push lento para o canto escuro
  const Yt = V(-3.0, 0, -8.7);
  SH.push({ a: 44.80, b: 46.20, name: 'sl_revela', vis: [], fn: (t, lt, u) => {
    const m = dolly(u, V(-2.6, 1.15, -6.95), V(-2.72, 1.3, -7.25), yT(Yt, -0.3), { ease: ease.cruise });
    return { pos: m.pos.add(breathe(t, 1, 65)), tgt: m.tgt, fov: 48, ap: 0.0012, focus: m.pos.distanceTo(yT(Yt)),
      light: () => { tanks(t, 0.9, 1); L.ac(0, V(-1.2, 0.3, -6.2), V(-3, 1, -8.7), 6, 0x2fd8ff, 0.7); L.ac(1, V(-4.6, 2.3, -7.0), V(-3, 0.5, -8.7), 5, 0xff2f7a, 0.6); } };
  } });
  // "Yenndo": luz pisca e ELE esta ali — impacto, push no rosto
  SH.push({ a: 46.20, b: 46.80, name: 'sl_close', vis: ['yenndo'], fn: (t, lt, u) => {
    const m = dolly(u, V(-2.6, 1.2, -6.9), V(-2.68, 1.28, -7.1), yT(Yt, -0.42), { ease: ease.out });
    yPose(t, Yt, m.pos, { tilt: 0.22 * e_io(lt / 0.4), ears: 1, jaw: 0.12 });
    pup(0.8 + 0.4 * e_io(lt / 0.3)); const fl = lt < 0.12 ? (Math.sin(t * 120) > 0 ? 1 : 0.2) : 1;
    return { pos: m.pos, tgt: m.tgt, fov: 56, ap: 0.0013, shake: impact(t, 46.2, 0.025, 7),
      fx: g => { g.uStatic.value = lt < 0.06 ? 0.6 : 0; },
      light: () => { tanks(t, 0.8 * fl, 1); L.spot(L.key, V(-2.6, 2.35, -7.6), head(Y), 5.5 * fl, 0xdce8ff, 0.5); L.spot(L.rim, V(-3.3, 2.35, -9.8), head(Y), 22, 0x7fd6ff, 0.6); L.ac(0, V(-1.6, 0.4, -7.0), head(Y), 5, 0x2fd8ff, 0.6); L.ac(1, V(-4.4, 0.6, -7.8), head(Y), 4, 0xff2f7a, 0.6); } };
  } });
  // "So que especificamente": telas ligando uma a uma, orbita lenta na mesa
  SH.push({ a: 46.80, b: 48.28, name: 'sl_monitores', vis: [], fn: (t, lt, u) => {
    const on = [0, 1, 2].map(i => { const t0 = 46.95 + i * 0.22; if (t < t0) return 0; const w = t - t0; return w < 0.14 ? (Math.sin(w * 140) > 0 ? 1 : 0) : 1; });
    setScreens(t, { on }); const sc = (on[0] + on[1] + on[2]) / 3;
    const m = orbit(u, V(0.18, 1.05, 0.35), 1.2, 1.1, 0.3, 0.26, -0.5, 0.4, { ease: ease.sine, tgt: V(0.18, 1.04, 0.4) });
    return { pos: m.pos.add(breathe(t, 1, 67)), tgt: m.tgt, fov: 46, ap: 0.0012, light: () => { room(t, 0.55 + 0.45 * sc, 0); scrGlow(0.15 + sc); acc(0.5 + 0.5 * sc); } };
  } });
  // "na Custom Night": push na tela de cima com o card do Yenndo
  SH.push({ a: 48.28, b: 49.38, name: 'sl_custom', vis: [], fn: (t, lt, u) => {
    setScreens(t, { custom: e_io((t - 48.45) / 0.3) }); const m = dolly(u, V(0.18, 1.22, 1.4), V(0.18, 1.21, 1.08), sC.center, { ease: ease.cruise });
    return { pos: m.pos.add(breathe(t, 0.6, 68)), tgt: m.tgt, fov: 44, ap: 0.0014, focus: m.pos.distanceTo(sC.center), light: () => { room(t, 0.8, 0); scrGlow(1.1); acc(0.6); } };
  } });
  // "Ja que nessa noite ele": escritorio vazio, POV do jogador — push lento
  SH.push({ a: 49.38, b: 50.48, name: 'sl_vazio', vis: [], fn: (t, lt, u) => {
    setScreens(t); const m = dolly(u, V(0.06, 1.2, 2.1), V(0.06, 1.2, 1.95), V(0.12, 1.08, 0.4), { ease: ease.cruise });
    return { pos: m.pos.add(breathe(t, 1, 69)), tgt: m.tgt, fov: 54, ap: 0.0009, focus: 1.6, light: () => { room(t, 0.85, 0); acc(0.8); } };
  } });
  // "surge instantaneamente no seu escritorio": pisca e ele esta ali — tranco + pull-out
  SH.push({ a: 50.48, b: 51.90, name: 'sl_surge', vis: ['yenndo'], fn: (t, lt, u) => {
    setScreens(t); const on = t > 50.62; Y.root.visible = on; pup(on ? 1 : 0);
    const m = dolly(u, V(0.06, 1.22, 2.3), V(0.06, 1.24, 2.62), yT(Yp, -0.25), { ease: ease.sine });
    yPose(t, Yp, m.pos, { jaw: on ? 0.18 * e_out((t - 50.7) / 0.18) * (1 - 0.5 * smooth((t - 51.3) / 0.4)) : 0, ears: 1, lean: 0.05 });
    const fl = on && t < 50.85 ? (Math.sin(t * 90) > 0 ? 1 : 0.25) : 1;
    return { pos: m.pos, tgt: m.tgt, fov: 50, ap: 0.0011, shake: impact(t, 50.62, 0.035, 6),
      fx: g => { g.uStatic.value = t > 50.6 && t < 50.7 ? 0.75 : 0; g.uFlash.value = t > 50.61 && t < 50.65 ? 0.12 : 0; },
      light: () => { room(t, 0.85 * fl, 0); acc(fl); if (on) yLight(t, fl); } };
  } });
  // "e": cabeca inclina — orbita curta pelo lado
  SH.push({ a: 51.90, b: 52.70, name: 'sl_inclina', vis: ['yenndo'], fn: (t, lt, u) => {
    setScreens(t); pup(1); const m = orbit(u, V(0.05, 1.25, 1.2), 1.5, 1.5, 0.0, 0.0, 0.3, 0.1, { ease: ease.sine, tgt: yT(Yp, -0.42) });
    yPose(t, Yp, m.pos, { tilt: 0.35 * Math.sin(Math.PI * clamp(lt / 0.8)), ears: 1, jaw: 0.08, lookW: 0.85 });
    return { pos: m.pos.add(breathe(t, 1, 72)), tgt: m.tgt, fov: 58, ap: 0.0015, light: () => { room(t, 0.85, 0.6); acc(); yLight(t); } };
  } });
  // "drena seu oxigenio": push no medidor de O2 caindo, alarme vermelho
  SH.push({ a: 52.70, b: 53.68, name: 'sl_oxigenio', vis: [], fn: (t, lt, u) => {
    const lvl = mix(0.78, 0.09, e_io(lt / 0.95)); setScreens(t, { o2: lvl }); const k = ease.sine(u);
    const m = dolly(u, V(0.0, 0.93, 1.3), V(0.02, 0.9, 1.06), sA.center, { ease: ease.cruise });
    return { pos: m.pos.add(breathe(t, 0.8 + k, 73)), tgt: m.tgt, fov: 46, ap: 0.0013, focus: m.pos.distanceTo(sA.center),
      fx: g => { g.uSat.value = mix(1.12, 0.92, k); g.uVig.value = mix(0.34, 0.6, k); },
      light: () => { room(t, 0.7, 1.4); scrGlow(0.9); acc(0.6); } };
  } });
  // "antes mesmo de voce conseguir": ele avanca (2 passos), camera recua devagar, visao escurecendo
  const ap = planWalk(Y, { p0: Yp, p1: V(0.05, 0, 1.75), t0: 53.78, t1: 54.62, step: 0.3, lift: 0.08 });
  SH.push({ a: 53.68, b: 54.78, name: 'sl_aproxima', vis: ['yenndo'], fn: (t, lt, u) => {
    setScreens(t, { o2: 0.08 }); pup(1); const m = dolly(u, V(0.06, 1.22, 2.62), V(0.06, 1.2, 2.86), null, { ease: ease.sine });
    pose(Y, t, { walk: ap, yaw: 0, look: m.pos, lookW: 1, lean: 0.08 + 0.1 * e_io(lt / 1.1), ears: 1, jaw: 0.1 + 0.08 * e_io(lt / 1.1), armsOut: 0.2, breathe: 1, blinks: false });
    const yp = Y.root.position;
    return { pos: m.pos.add(breathe(t, 1.3, 74)), tgt: yT(V(yp.x, 0, yp.z), -0.3), fov: 64, ap: 0.0011,
      fx: g => { g.uSat.value = 0.88; g.uVig.value = mix(0.55, 0.85, lt / 1.1); },
      light: () => { room(t, 0.75, 1.4); acc(0.8); yLight(t); } };
  } });
  // "piscar": POV — ele da o bote, o rosto ENCHE a tela, tremor forte, piscada + estatica
  SH.push({ a: 54.78, b: 55.80, name: 'sl_ataque', vis: ['yenndo'], fn: (t, lt, u) => {
    setScreens(t, { o2: 0.05 }); pup(1.3); const lunge = e_in3((t - 54.9) / 0.3);
    const camP = V(0.06, 1.2, 2.95); const p = V(0.05, 0, mix(1.75, 2.42, lunge));
    yPose(t, p, camP, { lean: mix(0.18, 0.45, lunge), jaw: mix(0.2, 0.6, e_out((t - 54.95) / 0.15)), ears: 1, armsOut: mix(0.2, 0.75, lunge), crouch: 0.12 * lunge });
    const bars = t < 55.18 ? 0 : (t < 55.28 ? e_io((t - 55.18) / 0.1) : (t < 55.36 ? 1 : (t < 55.44 ? 1 - e_io((t - 55.36) / 0.08) : 0)));
    return { pos: camP.clone().add(breathe(t, 1.5, 75)), tgt: V().lerpVectors(yT(V(0.05, 0, 1.75), -0.25), yT(p, -0.08 - 0.1 * lunge), lunge), fov: mix(50, 58, lunge), ap: 0.0013, shake: impact(t, 55.05, 0.05, 4.5),
      fx: g => { g.uSat.value = 0.88; g.uVig.value = 0.8; g.uCA.value = 0.0012 + 0.006 * lunge; g.uBars.value = bars; g.uStatic.value = t > 55.44 ? clamp((t - 55.44) / 0.1) * 0.9 : 0; g.uFade.value = t > 55.62 ? clamp((t - 55.62) / 0.12) : 0; },
      light: () => { room(t, 0.75, 1.4); acc(); L.spot(L.key, V(0.4, 2.4, 2.9), head(Y), 6.5, 0xdce8ff, 0.55); L.spot(L.rim, V(-0.6, 2.4, 0.8), head(Y), 18, 0x7fd6ff, 0.6); } };
  } });
  SH.sort((a, b) => a.a - b.a);
  return SH;
}
