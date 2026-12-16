// Video 6 — "teoria do sonho": o QUARTO do FNaF 4 (fnaf4_map.glb, escala 1,0) a noite. Na comoda lateral ficam os 3
// bonequinhos dos Toys (Toy Freddy, Toy Bonnie e a Toy Chica SEM bico) sob o abajur quente; lua azul pela janela.
// Planos: 'quarto' (push-in, a tela 8-bit liga no meio do quadro), 'mini' (minijogo 8-bit da Noite 3, f4mini.js),
// 'sonho' (os pixels EXPLODEM e revelam o quarto; camera flutua sobre a cama ate a comoda e empurra no rostinho da Toy
// Chica) e 'volta' (match do rosto gigante pro bonequinho; orbita lenta; sai em chicote).
// Medidas: quarto x -3,43..3,43, z -6..2, teto 3; cama x -1,57..1,57, z -1,78..2,01 (colchao 0,75); mesa de cabeceira
// x 1,87..2,62, z 1,45..2,0 (tampo 0,78, abajur em (2,06, 1,05, 1,8)); comoda lateral x 2,60..3,43, z -5,76..-4,24
// (tampo 1,30; abajur x 2,75..3,43, z -5,77..-5,09); portas laterais x ±3,48, z -1,94..-3,32; armario z < -6,1.
import * as THREE from 'three';
import { clamp, e_io, e_out, smooth } from '../core.js';
import { pose } from '../anim.js';
import { V, head } from '../v2/common.js';
import { path, whip5, rl } from './cam5.js';
import * as MI from './f4mini.js';
import * as ST from './savethem.js';

const gauss = (t, c, w) => Math.exp(-(((t - c) / w) ** 2));
const sm = (t, a, b) => smooth(rl(t, a, b));
const hash = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function makeHud(cam, scene) {
  scene.add(cam);
  const cv = document.createElement('canvas'); cv.width = 540; cv.height = 960; const g = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }));
  m.renderOrder = 999; m.frustumCulled = false; m.userData.noCheck = true; m.visible = false; cam.add(m);
  return { draw(fn) { g.clearRect(0, 0, 540, 960); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; fn(g, 540, 960); tex.needsUpdate = true; m.visible = true; const d = 0.06; m.position.set(0, 0, -d); const h = 2 * d * Math.tan(cam.fov * Math.PI / 360); m.scale.set(h * cam.aspect, h, 1); },
    off() { m.visible = false; } };
}
function glints(scene) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const tex = new THREE.CanvasTexture(cv);
  const S = [0, 1].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.userData.noCheck = true; s.visible = false; scene.add(s); return s; });
  return { off() { S.forEach(s => (s.visible = false)); },
    set(c, camP, I, size, push) { ['bip_eye_L', 'bip_eye_R'].forEach((b, i) => { const s = S[i]; s.visible = I > 0.01 && c.has(b); if (!s.visible) return; const p = c.wp(b); s.position.copy(p.addScaledVector(camP.clone().sub(p).normalize(), push)); s.scale.setScalar(size); s.material.opacity = I; }); } };
}

export async function build(ctx) {
  const { C, L, map, scene, cam } = ctx;
  const { tfreddy: TF, tbonnie: TB, tchica: TC } = C;
  if (!TC.bones.bip_spine) { TC.bones.bip_spine = TC.bones.bip_spine_0; TC.bind.bip_spine = TC.bind.bip_spine_0; }
  map.traverse(o => { if (!o.isMesh) return; if (/Bed|Dresser|Table|Lamp/.test(o.name)) o.castShadow = true; if (/^Clothes/.test(o.name)) o.visible = false;
    if (/^(Table|Lamp)_(Left|Right)/.test(o.name)) o.visible = false; });
  // ---------- bonequinhos (escala 0,12) em cima da comoda lateral, virados pro quarto (-x) ----------
  const FS = 0.12, TOP = 1.33;   // tampo 1,30 (+0,03 que o pose abaixa)
  for (const c of [TF, TB, TC]) c.root.scale.multiplyScalar(FS);
  const FP = { tfreddy: V(3.0, TOP, -4.47), tbonnie: V(3.02, TOP, -4.71), tchica: V(3.0, TOP, -4.95) };
  const skBeak = []; TC.root.traverse(o => { if (o.isMesh && ['beak', 'white', 'mouth'].includes(o.material.name)) skBeak.push(o); });
  const blackM = new THREE.MeshStandardMaterial({ color: 0x030303, roughness: 0.3 });
  TC.root.traverse(o => { if (o.isMesh && o.material.name === 'pskmat1') o.material = blackM; });
  skBeak.forEach(o => (o.visible = false));                                  // a miniatura da Toy Chica tambem esta SEM bico
  const GL = glints(scene);
  const hud = makeHud(cam, scene);
  const MG = document.createElement('canvas'); MG.width = 540; MG.height = 960; const mg = MG.getContext('2d');
  const drawMini = t => { MI.draw(mg, 540, 960, t, MI.camAt(t, 540, 960)); ST.crt(mg, 540, 960, 0.9); };
  const figs = (t, look = null, lw = 0) => {
    pose(TF, t, { pos: FP.tfreddy, yaw: -Math.PI / 2 + 0.18, breathe: 0, twitch: false, lean: 0 });
    pose(TB, t, { pos: FP.tbonnie, yaw: -Math.PI / 2, breathe: 0, twitch: false, lean: 0 });
    pose(TC, t, { pos: FP.tchica, yaw: -Math.PI / 2 - 0.2, breathe: 0, twitch: false, lean: 0, jaw: 0.08, look: look || V(0, 1.5, -4.9), lookW: lw, headTilt: 0.12 * lw });
  };
  const face = () => head(TC).add(V(0, 0.008, 0));
  // ---------- luzes do quarto ----------
  const night = (I = 0.05) => { L.hemi.intensity = I; L.hemi.color.set(0x3a4a90); L.hemi.groundColor.set(0x08060a); };
  const room = (I = 1, warm = 1) => { night(0.07 * I);
    L.ac(0, V(-2.6, 3.0, 1.6), V(0.5, 0.0, -3.5), 18 * I, 0x5a7cff, 0.55);                        // lua (janela atras da cama)
    L.ac(1, V(2.8, 0.3, -1.0), V(0.5, 2.0, -4.5), 8 * I, 0xff3a8a, 0.6);                          // rosa de baixo (luz de presenca)
    L.pt(2, V(3.05, 1.68, -5.38), 1.5 * warm, 0xffbf73, 3.2);                                     // abajur da comoda
    L.pt(3, V(2.06, 1.3, 1.8), 0.9 * I, 0xffb46a, 3.0);                                            // abajur da cabeceira
    L.pt(4, V(0, 2.8, -2.0), 0.5 * I, 0x8ea0ff, 7); };
  ctx.extraReset = () => { hud.off(); GL.off(); };
  ctx.checkAllow = (n, o) => { if (o && o.userData && o.userData.noCheck) return true; const sh = window.APP._shot; if (n === null && sh && sh.feed) return true;
    if (n && FP[n] && o && /Dresser/.test(o.name)) return true;   // bonequinho pisando no tampo da comoda (pes encostados)
    return false; };
  const SH = [];

  // ===== 11) 34,85 – 37,07 "Ele apontou para um minigame de FNAF 4," — QUARTO do FNaF 4 a noite (sem animatronico: cartela
  // FNaF 4 entra por cima na pos). Push-in lento por cima da cama; a camera PARA e a imagem 8-bit liga como um CRT
  // (linha horizontal -> quadro) em 0,75 s com fade de 0,3 s.
  const TG = 36.3;
  const KQ = [
    { t: 34.85, p: V(-2.55, 2.35, -5.2), l: V(0.4, 0.75, 0.2), f: 54 },
    { t: 35.7, p: V(-2.0, 2.15, -4.15), l: V(0.35, 0.8, 0.6), f: 50 },
    { t: TG, p: V(-1.45, 1.95, -3.15), l: V(0.25, 0.85, 0.9), f: 46 }];
  SH.push({ a: 34.85, b: 37.07, name: 'quarto', vis: [], noMove: 1, fn: (t) => {
    figs(t);
    const r = path(Math.min(t, TG), KQ);
    r.ap = 0.0016; r.dust = 0.65; r.shaft = 0.55;
    r.light = () => room(1.05, 1);
    const k = clamp((t - TG) / 0.75), gA = smooth(clamp((t - TG) / 0.3));
    r.fx = g => { g.uStatic.value = 0.1 * gauss(t, TG + 0.05, 0.08); };
    r.pre = () => { if (t < TG) return; drawMini(MI.T0); hud.draw((g, W, H) => {
      const w = W * e_io(clamp(k / 0.45)), h = Math.max(4, H * e_io(clamp((k - 0.3) / 0.7)));
      g.globalAlpha = gA; g.fillStyle = '#000'; g.fillRect(W / 2 - w / 2 - 6, H / 2 - h / 2 - 6, w + 12, h + 12);
      g.drawImage(MG, W / 2 - w / 2, H / 2 - h / 2, w, h);
      if (k < 1) { g.globalAlpha = gA * (1 - k) * 0.8; g.fillStyle = '#e8f0ff'; g.fillRect(W / 2 - w / 2, H / 2 - Math.max(2, h * 0.04), w, Math.max(4, h * 0.08)); } }); };
    return r;
  } });

  // ===== 12) 37,07 – 42,57 "onde vemos uma garotinha brincando com a miniatura da Toy Chica, que tambem esta sem o bico." —
  // MINIJOGO 8-bit em tela cheia (Noite 3): o menino anda pela calcada ate a garota da colecao; fala; ZOOM na Toy Chica.
  SH.push({ a: 37.07, b: 42.57, name: 'mini', vis: [], feed: 1, noMove: 1, fn: (t) => {
    figs(t);
    const r = path(TG, KQ);
    r.ap = 0; r.light = () => room(1, 1);
    r.fx = g => { g.uStatic.value = 0.05 + 0.12 * gauss(t, MI.TZ[1], 0.06); };
    r.pre = () => { drawMini(t); hud.draw((g) => g.drawImage(MG, 0, 0)); };
    return r;
  } });

  // ===== 13) 42,57 – 49,87 "Isso explodiu a cabeca da comunidade... teoria do sonho, sugerindo que os jogos anteriores eram
  // apenas" — os PIXELS ESTOURAM (blocos voando pra fora) e revelam o quarto 3D; a camera FLUTUA sobre a cama (balanco de
  // sonho, poeira na luz da lua) ate a comoda; empurra no rostinho da Toy Chica, que vira a cabeca pra lente.
  const TX = 42.57;
  let lastDone = false; const LAST = document.createElement('canvas'); LAST.width = 540; LAST.height = 960;
  SH.push({ a: 42.57, b: 49.87, name: 'sonho', vis: ['tchica', 'tfreddy', 'tbonnie'], seen: { tchica: [45.5, 49.87] }, noMove: 1, fn: (t) => {
    const lw = sm(t, 48.3, 49.2); figs(t, cam.position.clone(), 0.75 * lw);
    const K = [
      { t: TX, p: V(-0.7, 2.3, 1.15), l: V(1.0, 0.95, -2.4), f: 52 },
      { t: 44.6, p: V(0.25, 2.15, -0.7), l: V(2.4, 1.15, -4.0), f: 48 },
      { t: 46.7, p: V(1.35, 1.8, -2.75), l: () => face().add(V(0, -0.05, 0.12)), f: 42 },
      { t: 48.5, p: () => face().add(V(-0.55, 0.05, 0.12)), l: () => face().add(V(0, -0.015, 0.02)), f: 40 },
      { t: 49.87, p: () => face().add(V(-0.115, 0.0, 0.0)), l: face, f: 40 }];
    const r = path(t, K, { v1: true });
    const fl = 1 - sm(t, 47.6, 49.87);
    r.pos.add(V(0.04 * Math.sin(t * 0.9) * fl, 0.03 * Math.sin(t * 1.3 + 1) * fl, 0.03 * Math.cos(t * 0.7) * fl));   // balanco de sonho
    r.ap = 0.0012; r.dust = 0.9; r.shaft = 0.75;
    r.light = () => { room(1.15, 1.25); L.spot(L.key, V(2.0, 2.4, -3.6), FP.tchica.clone().add(V(0, 0.16, 0)), 6 + 10 * sm(t, 46, 48.5), 0xffe2c0, 0.35); L.key.penumbra = 0.7; L.key.distance = 6;
      L.spot(L.rim, V(3.3, 1.9, -5.9), face(), 4, 0x8a63ff, 0.5); L.rim.distance = 5; };
    r.fx = g => { g.uFlash.value = 0.5 * gauss(t, TX + 0.03, 0.05); g.uCA.value = 0.0015 + 0.004 * gauss(t, TX + 0.1, 0.2); g.uStatic.value = 0.15 * gauss(t, TX + 0.05, 0.1); };
    r.pre = () => {
      GL.set(TC, r.pos, 0.9 * sm(t, 45, 46), 0.0035, 0.006);
      const k = clamp((t - TX) / 0.8); if (k >= 1) return;
      if (!lastDone) { const lg = LAST.getContext('2d'); MI.draw(lg, 540, 960, TX - 0.01, MI.camAt(TX - 0.01, 540, 960)); ST.crt(lg, 540, 960, 0.9); lastDone = true; }
      hud.draw((g, W, H) => { const bs = 30;
        for (let by = 0, i = 0; by < H; by += bs) for (let bx = 0; bx < W; bx += bs, i++) {
          const cx = bx + bs / 2 - W / 2, cy = by + bs / 2 - H / 2, dl = Math.hypot(cx, cy) + 1;
          const del = 0.25 * Math.max(0, 1 - dl / 560) * hash(i + 7); const kk = clamp((k - del) / (1 - del)); if (kk <= 0) { g.drawImage(LAST, bx, by, bs, bs, bx, by, bs, bs); continue; }
          const ek = e_out(kk), sp = (380 + 520 * hash(i)) * ek, ang = Math.atan2(cy, cx) + (hash(i + 3) - 0.5) * 0.8;
          const x = bx + Math.cos(ang) * sp, y = by + Math.sin(ang) * sp + 160 * kk * kk, s = 1 + 0.9 * ek;
          g.save(); g.globalAlpha = Math.max(0, 1 - Math.pow(kk, 1.4)); g.translate(x + bs / 2, y + bs / 2); g.rotate((hash(i + 5) - 0.5) * 5 * ek); g.drawImage(LAST, bx, by, bs, bs, -bs * s / 2, -bs * s / 2, bs * s, bs * s); g.restore(); } }); };
    return r;
  } });

  // ===== 15) 53,61 – 55,49 "E voce, acha que e tudo um sonho" — MATCH de volta: o rostinho do bonequinho; a camera recua em
  // orbita lenta mostrando os 3 na comoda sob o abajur e o quarto calmo; sai em CHICOTE pro palco.
  SH.push({ a: 53.61, b: 55.49, name: 'volta', vis: ['tchica', 'tfreddy', 'tbonnie'], seen: { tchica: [53.61, 55.49] }, noMove: 1, fn: (t) => {
    figs(t, cam.position.clone(), 0.75 * (1 - sm(t, 54.2, 55.0)));
    const K = [
      { t: 53.61, p: () => face().add(V(-0.106, 0.0, 0.0)), l: face, f: 38 },
      { t: 54.45, p: () => face().add(V(-0.42, 0.06, 0.24)), l: () => face().add(V(0, -0.06, 0.1)), f: 42 },
      { t: 55.49, p: V(2.05, 1.72, -3.55), l: V(3.0, 1.38, -4.7), f: 46 }];
    const r = path(t, K, { v0: true }); r.whip = whip5(t, 53.61, 55.49, 0, 1, 0.3, 0.24);
    r.ap = 0.0012; r.dust = 0.7; r.shaft = 0.6;
    r.light = () => { room(1.1, 1.3); L.spot(L.key, V(2.0, 2.4, -3.6), FP.tchica.clone().add(V(0, 0.16, 0)), 16, 0xffe2c0, 0.35); L.key.penumbra = 0.7; L.key.distance = 6;
      L.spot(L.rim, V(3.3, 1.9, -5.9), face(), 4, 0x8a63ff, 0.5); L.rim.distance = 5; };
    r.pre = () => GL.set(TC, r.pos, 0.9, 0.0035, 0.006);
    return r;
  } });
  return SH;
}
