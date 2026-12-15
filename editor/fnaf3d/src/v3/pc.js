// Video 5 — Prize Corner do FNaF 2 (fnaf2_map.glb, escala 0,2): a caixa de presente da Puppet (tampa com dobradica e fisica),
// o fliperama com o minijogo 8-bit GIVE GIFTS, GIVE LIFE (gifts.js) e o fim no escuro so com os olhos.
// Prize Corner: caixa x 29,2–30,7, z -13,3..-12, altura 1,0; fliperama em (25,9, 0, -10,75) com a tela virada pra +z.
import * as THREE from 'three';
import { clamp, mix, e_io, e_out, smooth } from '../core.js';
import { qAxis } from '../rig.js';
import { pose } from '../anim.js';
import { V, head, chest } from '../v2/common.js';
import { hand } from '../v2/cam2.js';
import { path, whip5 } from './cam5.js';
import { makePuppetEyes } from './ext.js';
import * as GG from './gifts.js';
import * as ST from './savethem.js';

const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
const gauss = (t, c, w) => Math.exp(-(((t - c) / w) ** 2));
// progresso 0..1 com rampa de ~0,25 s no inicio e velocidade constante ate o corte (camera nunca para seco nem arranca seco)
const rl0 = (t, a, b, r = 0.25) => { const T = b - a, x = clamp(t - a, 0, T), v = 1 / (T - r / 2); return x < r ? v * x * x / (2 * r) : v * (x - r / 2); };
const yawTo = (p, q) => Math.atan2(q.x - p.x, q.z - p.z);
function glints(scene, col) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const tex = new THREE.CanvasTexture(cv);
  const mk = () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: col, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.userData.noCheck = true; s.visible = false; scene.add(s); return s; };
  const S = []; for (let i = 0; i < 10; i++) S.push(mk());
  let n = 0;
  return { reset() { n = 0; S.forEach(s => (s.visible = false)); },
    set(c, camP, I, size = 0.05, push = 0.05) { if (I < 0.01) return; for (const b of ['bip_eye_L', 'bip_eye_R']) { if (!c.has(b)) continue; const s = S[n++ % S.length]; const p = c.wp(b); s.position.copy(p.addScaledVector(camP.clone().sub(p).normalize(), push)); s.scale.setScalar(size); s.material.opacity = I; s.visible = true; } } };
}
function makeHud(cam, scene) {
  scene.add(cam);
  const cv = document.createElement('canvas'); cv.width = 540; cv.height = 960; const g = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }));
  m.renderOrder = 999; m.frustumCulled = false; m.userData.noCheck = true; m.visible = false; cam.add(m);
  return { draw(fn) { g.clearRect(0, 0, 540, 960); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; fn(g, 540, 960); tex.needsUpdate = true; m.visible = true; const d = 0.06; m.position.set(0, 0, -d); const h = 2 * d * Math.tan(cam.fov * Math.PI / 360); m.scale.set(h * cam.aspect, h, 1); },
    off() { m.visible = false; } };
}

const rl = (t, a, b) => clamp((t - a) / (b - a));
export async function build(ctx) {
  const { C, L, map, scene, renderer, cam } = ctx; renderer.localClippingEnabled = true;
  const PU = C.puppet;
  const puPlane = new THREE.Plane(V(0, 1, 0), 100);
  PU.root.traverse(o => { if (o.isMesh) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(m => { m.clippingPlanes = [puPlane]; }); } });
  const hud = makeHud(cam, scene);
  const PE = makePuppetEyes(PU, scene);
  const stCv = document.createElement('canvas'); stCv.width = 320; stCv.height = 256; const stG = stCv.getContext('2d');
  const stTex = new THREE.CanvasTexture(stCv); stTex.colorSpace = THREE.SRGBColorSpace; stTex.magFilter = THREE.NearestFilter;
  const ARC = new THREE.Group(); ARC.position.set(25.9, 0, -10.75); scene.add(ARC);
  { const dark = new THREE.MeshStandardMaterial({ color: 0x17121f, roughness: 0.55, metalness: 0.2 }), side = new THREE.MeshStandardMaterial({ color: 0x3b1f6e, roughness: 0.6 });
    const add = (geo, m, x, y, z, rx = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.x = rx; o.castShadow = o.receiveShadow = true; ARC.add(o); return o; };
    add(new THREE.BoxGeometry(0.78, 1.05, 0.72), dark, 0, 0.525, 0);                 // base
    add(new THREE.BoxGeometry(0.78, 0.18, 0.42), dark, 0, 1.0, 0.24, -0.35);          // painel de controle
    add(new THREE.BoxGeometry(0.78, 0.82, 0.5), dark, 0, 1.45, -0.08);               // gabinete da tela
    add(new THREE.BoxGeometry(0.04, 1.9, 0.76), side, -0.41, 0.95, 0); add(new THREE.BoxGeometry(0.04, 1.9, 0.76), side, 0.41, 0.95, 0);
    const mq = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, '#2a0b4a'); gr.addColorStop(0.5, '#6a2bb5'); gr.addColorStop(1, '#2a0b4a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 64);
      g.fillStyle = '#ffd21e'; for (let i = 0; i < 26; i++) g.fillRect((i * 37) % 250, (i * 23) % 58, 4, 4); return c; })()); mq.colorSpace = THREE.SRGBColorSpace;
    add(new THREE.BoxGeometry(0.78, 0.22, 0.3), new THREE.MeshBasicMaterial({ map: mq }), 0, 1.98, -0.02);
    add(new THREE.CylinderGeometry(0.012, 0.012, 0.09), new THREE.MeshStandardMaterial({ color: 0x111111 }), -0.15, 1.12, 0.26);
    add(new THREE.SphereGeometry(0.03), new THREE.MeshStandardMaterial({ color: 0xc41e2a, roughness: 0.3 }), -0.15, 1.17, 0.26);
    for (const [x, c] of [[0.08, 0xffd21e], [0.18, 0x2ad1ff]]) add(new THREE.CylinderGeometry(0.025, 0.025, 0.02), new THREE.MeshStandardMaterial({ color: c, roughness: 0.3 }), x, 1.1, 0.27, -0.35);
    // tela INTEIRA na frente do gabinete (antes a metade de cima, inclinada, afundava dentro da caixa): moldura preta + tela
    add(new THREE.PlaneGeometry(0.68, 0.56), new THREE.MeshStandardMaterial({ color: 0x050407, roughness: 0.4 }), 0, 1.47, 0.205, -0.12);
    const scr = add(new THREE.PlaneGeometry(0.6, 0.48), new THREE.MeshBasicMaterial({ map: stTex, toneMapped: false }), 0, 1.47, 0.212, -0.12); scr.userData.noCheck = true; ARC.userData.scr = scr; }
  const arcGlow = new THREE.PointLight(0x8a7bff, 0, 3.5, 2); arcGlow.position.set(25.9, 1.5, -10.1); scene.add(arcGlow);
  // (minijogo: gifts.js)
  // com px pensado pra HUD de 540 px de largura; k reescala pra outra largura (tela do fliperama)
  const LID = (() => {
    scene.updateMatrixWorld(true);
    const bx = scene.getObjectByName('Object_5'); const g0 = bx.geometry.index ? bx.geometry.toNonIndexed() : bx.geometry;
    const P = g0.attributes.position, N = g0.attributes.normal, UV = g0.attributes.uv; const M = bx.matrixWorld, NM = new THREE.Matrix3().getNormalMatrix(M);
    const body = { p: [], n: [], uv: [] }, lid = { p: [], n: [], uv: [] }; const a = V(), nn = V(); const bb = new THREE.Box3();
    for (let i = 0; i < P.count; i += 3) {
      const ys = [], ws = []; for (let k = 0; k < 3; k++) { a.fromBufferAttribute(P, i + k).applyMatrix4(M); ws.push(a.clone()); ys.push(a.y); bb.expandByPoint(a); }
      const e1 = ws[1].clone().sub(ws[0]), e2 = ws[2].clone().sub(ws[0]); const fn = e1.cross(e2).normalize();
      const lo = Math.min(...ys), hi = Math.max(...ys);
      let dst = body;
      if (lo > 0.95 && hi < 0.97) dst = fn.y < 0 ? lid : null;        // faces horizontais em 0,96: topo do corpo (sai) / fundo da tampa (vai na tampa)
      else if (lo > 0.95) dst = lid;                                   // laje da tampa (topo e laterais)
      if (!dst) continue;
      for (let k = 0; k < 3; k++) { dst.p.push(ws[k].x, ws[k].y, ws[k].z); nn.fromBufferAttribute(N, i + k).applyMatrix3(NM).normalize(); dst.n.push(nn.x, nn.y, nn.z); if (UV) dst.uv.push(UV.getX(i + k), UV.getY(i + k)); }
    }
    const mk = (d, off) => { const g = new THREE.BufferGeometry(); const p = new Float32Array(d.p); for (let i = 0; i < p.length; i += 3) { p[i] -= off.x; p[i + 1] -= off.y; p[i + 2] -= off.z; }
      g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(d.n, 3)); if (d.uv.length) g.setAttribute('uv', new THREE.Float32BufferAttribute(d.uv, 2)); g.computeBoundingSphere(); return g; };
    const hinge = V(bb.max.x, bb.max.y, (bb.min.z + bb.max.z) / 2);   // dobradica na borda DIREITA do topo (lado livre da sala)
    const mat = bx.material.clone(); mat.side = THREE.DoubleSide;
    const bodyM = new THREE.Mesh(mk(body, V()), mat); bodyM.name = 'Object_5'; bodyM.castShadow = bodyM.receiveShadow = true; scene.add(bodyM);
    const piv = new THREE.Group(); piv.position.copy(hinge); scene.add(piv);
    const lidM = new THREE.Mesh(mk(lid, hinge), mat); lidM.name = 'Object_5_lid'; lidM.castShadow = lidM.receiveShadow = true; piv.add(lidM);
    // fundo escuro do interior (a luz do Prize Corner nao entra na caixa)
    const inner = new THREE.Mesh(new THREE.PlaneGeometry(bb.max.x - bb.min.x - 0.06, bb.max.z - bb.min.z - 0.06), new THREE.MeshStandardMaterial({ color: 0x07050c, roughness: 0.9 }));
    inner.rotation.x = -Math.PI / 2; inner.position.set(hinge.x, 0.05, (bb.min.z + bb.max.z) / 2); scene.add(inner);
    const on = v => { bx.visible = !v; bodyM.visible = lidM.visible = inner.visible = v; }; on(false);
    // tampa = placa rigida presa na dobradica (I = mL²/3 -> alfa = -3g/(2L)·cos θ). A cabeca da Puppet empurra por baixo
    // (restricao: a tampa nunca fica abaixo da cabeca; no choque, placa leve x corpo pesado quase elastico -> sai com ~1,9x
    // a velocidade); no embalo passa da vertical, tomba pro lado de fora, bate no CHAO (θw: ponta no piso), quica
    // (restituicao 0,25) e assenta apoiada — posicao estavel
    const Lz = bb.max.x - bb.min.x, dHead = hinge.x - (bb.min.x + bb.max.x) / 2;
    const thW = Math.PI + Math.asin(Math.min(1, (hinge.y - 0.02) / Lz));
    const memo = new Map();
    const sim = (t, headTop, kick = 1.9, T0 = 39.3) => { const key = t.toFixed(4); if (memo.has(key)) return memo.get(key);
      const dt = 1 / 1200; let th = 0, w = 0, prevP = 0;
      for (let s = T0; s < t; s += dt) {
        const h = headTop(s), push = h > hinge.y - 0.02 ? Math.atan((h - hinge.y + 0.02) / dHead) : 0;   // ponto da tampa acima do centro da cabeca
        if (push > th) { w = Math.max(w, kick * (push - prevP) / dt); th = push; }
        prevP = push;
        w += -3 * 9.81 / (2 * Lz) * Math.cos(th) * dt; th += w * dt;
        if (th > thW) { th = thW; w = -0.25 * w; }
        if (th < 0) { th = 0; w = 0; }
      }
      memo.set(key, th); return th; };
    return { on, piv, lidM, bodyM, sim, hinge, thW, open: th => { piv.rotation.set(0, 0, -th); piv.updateMatrixWorld(true); } };
  })();
  const cold = (I = 0.05) => { L.hemi.intensity = I; L.hemi.color.set(0x4a5a86); L.hemi.groundColor.set(0x05060a); };
  const prize = (I = 1) => { cold(0.05); L.pt(0, V(29.96, 2.5, -14.2), 2.0 * I, 0xffd9b0, 5); L.spot(L.key, V(29.0, 2.6, -15.8), V(29.96, 1.5, -12.6), 30 * I, 0xe8eeff, 0.5); L.key.penumbra = 0.6; L.spot(L.rim, V(32.2, 2.7, -12.3), V(29.96, 1.8, -12.6), 30 * I, 0x8a63ff, 0.6); L.ac(0, V(27.8, 0.5, -14.4), V(29.96, 2.0, -12.6), 14 * I, 0x3aa0ff, 0.6); L.pt(1, V(29.96, 1.15, -13.6), 0.9 * I, 0xff4aa0, 3); };
  const SH = []; const envSave = scene.environment;
  ctx.extraReset = () => { scene.environment = envSave; hud.off(); PE.eyes(0); puPlane.constant = 100; LID.on(false); LID.open(0); arcGlow.intensity = 0; map.visible = true; ARC.visible = true; };
  ctx.checkAllow = (n, o, p) => { if (o && o.userData && o.userData.noCheck) return true;
    if (puPlane.constant < 50 && o && o.name === 'Object_5') return true;
    if (n === 'puppet' && puPlane.constant < 50 && p && p.y < 1.03) return true;
    if (n === null && puPlane.constant < 50 && p && p.y < 1.03) return true;
    return false; };
  const BOX = V(29.96, 0, -12.64), PU_TOP = 2.35, FACE = V(29.2, 0, -16.0);
  const puppetBox = (t, rise, o = {}, lidTh = LID.thW) => { puPlane.constant = -0.03; LID.on(true); LID.open(lidTh);
    pose(PU, t, Object.assign({ pos: V(BOX.x, mix(-1.75, -0.62, rise), BOX.z), yaw: yawTo(BOX, FACE), breathe: 0.6, twitch: false,
      arms: c => { for (const s of ['L', 'R']) { c.add('bip_upperarm_' + s, qAxis(Z, (s === 'L' ? -1 : 1) * 0.12 * rise)); c.add('bip_lowerarm_' + s, qAxis(X, -0.15 * rise)); } } }, o)); };
  const base = (r, I = 1, eyeK = 0) => { r.ap = 0.001; r.dust = 0.6; r.shaft = 0.4; const ol = r.light; r.light = () => { prize(I); if (ol) ol(); };
    const op = r.pre; r.pre = () => { if (op) op(); PE.eyes(eyeK); PE.place(r.pos); }; return r; };

  // ===== 1) 0 – 4,56 "Voce sabe a verdadeira historia de Puppet, a personagem mais importante de FNAF?"
  // ABERTURA: mergulho rapido do alto do Salao Principal ate o Prize Corner (a caixa ja no quadro desde o 1o quadro);
  // no "Puppet" (1,86) a tampa estoura e ela sobe; a camera ARQUEIA subindo ate o rosto; clarao no fim
  const riseAt = s => e_out(clamp((s - 1.86) / 0.85, 0, 1));
  const headTop = s => mix(-1.75, -0.62, riseAt(s)) + PU_TOP;
  SH.push({ a: 0, b: 4.56, name: 'abre', vis: ['puppet'], seen: { puppet: [2.2, 4.56] }, noMove: 1, fn: (t) => {
    const rise = riseAt(t);
    const K = [
      { t: 0.0, p: V(24.6, 3.7, -24.4), l: V(29.7, 0.9, -13.0), f: 50 },
      { t: 0.85, p: V(27.2, 2.2, -19.6), l: V(29.9, 0.95, -12.9), f: 46 },
      { t: 1.75, p: V(28.9, 1.25, -15.9), l: V(29.96, 1.05, -12.8), f: 44 },
      { t: 2.8, p: V(30.55, 1.6, -15.5), l: () => head(PU).add(V(0, -0.35, 0)), f: 42 },
      { t: 3.8, p: V(30.5, 2.3, -14.75), l: () => head(PU).add(V(0, -0.1, 0)), f: 38 },
      { t: 4.56, p: V(30.1, 2.28, -14.45), l: () => head(PU), f: 34 }];
    const r = path(t, K, { v0: true, v1: true }); r.mbk = 1.3;
    puppetBox(t, rise, { look: r.pos, lookW: 0.8 * rise, headTilt: 0.14 * rise }, LID.sim(t, headTop, 1.9, 1.7));
    r.light = () => { L.pt(2, V(27.4, 3.9, -19.5), 5 * (1 - 0.6 * smooth((t - 1.2) / 1.0)), 0x7f8cff, 14); L.pt(3, V(29.96, 3.2, -13.6), 2.5 * (1 - smooth((t - 1.6) / 0.4)), 0xffd9b0, 6); };
    r.fx = g => { g.uFlash.value = 0.9 * smooth((t - 4.4) / 0.16); };
    return base(r, 1, 0.55 * smooth((t - 2.3) / 0.5));
  } });

  // ===== 12) 43,60 – 45,30 "a marionete tem consciencia.": chicote entra; a Puppet calma na caixa inclina a cabeca —
  // PUSH-IN em arco ate o rosto; chicote sai pro fliperama
  SH.push({ a: 43.60, b: 45.30, name: 'consc', vis: ['puppet'], noMove: 1, fn: (t) => {
    const K = [
      { t: 43.60, p: V(28.55, 1.55, -15.7), l: () => head(PU).add(V(0, -0.5, 0)), f: 46 },
      { t: 44.5, p: V(29.2, 1.9, -15.0), l: () => head(PU).add(V(0, -0.15, 0)), f: 40 },
      { t: 45.30, p: V(29.75, 2.12, -14.4), l: () => head(PU).add(V(0.12, -0.05, 0)), f: 34 }];
    const r = path(t, K, { v0: true, v1: true });
    const tilt = smooth(rl(t, 44.15, 44.9));
    puppetBox(t, 1, { look: r.pos, lookW: 0.85, headTilt: 0.1 + 0.22 * tilt });
    r.whip = whip5(t, 43.60, 45.30, -1, 1, 0.3, 0.22);
    return base(r, 1, 0.75);
  } });

  // ===== 13) 45,30 – 48,72 "Foi ela quem colocou as mascaras nas outras criancas mortas,": chicote entra no Game Area;
  // TRAVELLING ate o fliperama e MERGULHO: a imagem 8-bit cresce do retangulo da tela ate o quadro inteiro (nada cortado);
  // GIVE GIFTS -> GIVE LIFE: as 4 mascaras (46,3 / 46,8 / 47,3 / 47,75); no fim aproxima o Freddy (match-cut com o 3D)
  const stK = 320 / 540;
  SH.push({ a: 45.30, b: 48.72, name: 'arcade', vis: [], noMove: 1, fn: (t) => {
    GG.draw(stG, 320, 256, t, GG.camAt(t, 320, 256)); ST.crt(stG, 320, 256, 0.8); stTex.needsUpdate = true;
    const scr = ARC.userData.scr; scr.updateMatrixWorld(true); const sc = scr.getWorldPosition(V()); const nrm = V(0, 0, 1).applyQuaternion(scr.getWorldQuaternion(new THREE.Quaternion()));
    const fov1 = 36, D = 0.37 / (Math.tan(fov1 * Math.PI / 360) * (9 / 16));
    const K = [
      { t: 45.30, p: V(26.85, 1.95, -6.2), l: V(26.3, 1.35, -10.4), f: 50 },
      { t: 45.75, p: V(27.0, 1.6, -8.0), l: () => sc.clone().add(V(0.15, -0.05, 0)), f: 44 },
      { t: 46.05, p: () => sc.clone().addScaledVector(nrm, D), l: () => sc, f: fov1 },
      { t: 48.72, p: () => sc.clone().addScaledVector(nrm, D * 0.98), l: () => sc, f: fov1 }];
    const r = path(t, K, { v0: true }); r.whip = whip5(t, 45.30, 48.72, 1, 0, 0.28);
    const grow = e_io(clamp((t - 45.98) / 0.3));
    r.ap = 0; r.dust = 0.4; r.shaft = 0;
    r.light = () => { cold(0.04); arcGlow.intensity = 2.2; L.spot(L.key, V(24.3, 3.6, -7.6), V(25.3, 1.0, -10.6), 22, 0xc8d4f0, 0.55); L.spot(L.rim, V(27.8, 3.0, -12.8), V(25.9, 1.4, -10.6), 18, 0x8a63ff, 0.6); };
    r.pre = () => { if (grow <= 0.001) return;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [cx, cy] of [[-0.3, -0.24], [0.3, -0.24], [-0.3, 0.24], [0.3, 0.24]]) {
        const q = V(cx, cy, 0).applyMatrix4(scr.matrixWorld).project(cam); const X1 = (q.x + 1) / 2 * 540, Y1 = (1 - q.y) / 2 * 960; x0 = Math.min(x0, X1); x1 = Math.max(x1, X1); y0 = Math.min(y0, Y1); y1 = Math.max(y1, Y1); }
      const rx = mix(x0, 0, grow), ry = mix(y0, 0, grow), rw = mix(x1 - x0, 540, grow), rh = mix(y1 - y0, 960, grow);
      hud.draw(g => { g.globalAlpha = 1; g.save(); g.beginPath(); g.rect(rx, ry, rw, rh); g.clip(); g.translate(rx, ry);
        GG.draw(g, rw, rh, t, GG.camAt(t, rw, rh)); ST.crt(g, rw, rh, 1); g.restore(); }); };
    return r;
  } });

  // ===== 15) 52,30 – 56,40 "Mas e ai, sabia dessa historia? Comenta e segue pra mais misterios!": ARCO lento ao redor da
  // Puppet na caixa, cabeca inclinada; as luzes piscam e apagam (54,9 – 55,6) — no escuro ficam so os olhos
  SH.push({ a: 52.30, b: 56.40, name: 'fim', vis: ['puppet'], noMove: 1, fn: (t) => {
    const K = [
      { t: 52.30, p: V(28.3, 1.45, -15.6), l: () => head(PU).add(V(0, -0.45, 0)), f: 44 },
      { t: 54.4, p: V(29.55, 1.75, -15.75), l: () => head(PU).add(V(0, -0.3, 0)), f: 40 },
      { t: 56.40, p: V(30.65, 2.0, -15.1), l: () => head(PU).add(V(0, -0.12, 0)), f: 36 }];
    const r = path(t, K, { v0: true });
    puppetBox(t, 1, { look: r.pos, lookW: 0.7, headTilt: 0.28 });
    const fl = t < 54.9 ? 1 : t > 55.6 ? 0 : (Math.sin(t * 57) > 0.2 ? 0.7 : 0.05) * (1 - smooth((t - 55.2) / 0.4));
    r.light = () => { const dk = 1 - fl; scene.environment = dk > 0.6 ? null : envSave; if (dk > 0.6) scene.traverse(o => { if (o.isLight) o.intensity *= fl; }); };
    return base(r, fl, 0.75 + 0.1 * (1 - fl));
  } });
  return SH;
}
