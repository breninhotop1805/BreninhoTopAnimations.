// Video 5 — Prize Corner do FNaF 2 (fnaf2_map.glb, escala 0,2): a caixa de presente da Puppet (tampa com dobradica e fisica),
// o fliperama com o minijogo 8-bit GIVE GIFTS, GIVE LIFE (gifts.js) e o fim no escuro so com os olhos.
// Prize Corner: caixa x 29,2–30,7, z -13,3..-12, altura 1,0; fliperama em (25,9, 0, -10,75) com a tela virada pra +z.
import * as THREE from 'three';
import { clamp, mix, e_io, e_out, smooth } from '../core.js';
import { qAxis } from '../rig.js';
import { pose, planWalk } from '../anim.js';
import { V, head, chest, shake } from '../v2/common.js';
import { hand } from '../v2/cam2.js';
import { path, whip5, limbIK, toLocal } from './cam5.js';
import { makePuppetEyes, glowSprite } from './ext.js';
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
  const PU = C.puppet, CH = C.charlie;
  const puPlane = new THREE.Plane(V(0, 1, 0), 100);
  PU.root.traverse(o => { if (o.isMesh) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(m => { m.clippingPlanes = [puPlane]; }); } });
  const hud = makeHud(cam, scene);
  const soul = glowSprite(0xc8b0ff, 0.4); soul.visible = false; scene.add(soul);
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
  ctx.extraReset = () => { GIFT.visible = false; soul.visible = false; scene.environment = envSave; hud.off(); PE.eyes(0); puPlane.constant = 100; LID.on(false); LID.open(0); arcGlow.intensity = 0; map.visible = true; ARC.visible = true; };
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
  // ABERTURA (rev2): ja no 1o quadro a caixa iluminada e a camera avancando RAPIDO; a tampa da dois trancos (0,18 / 0,32) e
  // ESTOURA em 0,45; a Puppet sobe de uma vez com overshoot; a camera TRANCA pra tras e SOBE junto; no "Puppet" (1,86) a
  // cabeca levanta, os olhos acendem e os bracos se abrem; ARCO rapido por baixo dela; PUSH no rosto enquanto ela se
  // inclina pra lente; clarao no fim (4,4)
  const spring = (u) => u <= 0 ? 0 : u >= 1.6 ? 1 : (u < 0.55 ? 1.12 * smooth(u / 0.55) : 1 + 0.12 * Math.cos((u - 0.55) / 1.05 * Math.PI * 1.5) * Math.exp(-(u - 0.55) * 3.2));
  const riseAt = s => { const bump = 0.4 * (gauss(s, 0.18, 0.065) + 0.85 * gauss(s, 0.36, 0.06)); return Math.max(bump, spring((s - 0.42) / 0.62)); };
  const headTop = s => mix(-1.75, -0.62, Math.min(1, riseAt(s))) + PU_TOP + 0.12 * Math.max(0, riseAt(s) - 1);
  const bright = (t, I = 1) => { L.hemi.intensity = 0.16; L.hemi.color.set(0x6a78b0); L.hemi.groundColor.set(0x0c0a14);
    L.pt(2, V(27.0, 3.9, -17.5), 9 * I, 0x8f9cff, 16);                        // luz do salao (azul fria, fundo legivel)
    L.pt(3, V(29.96, 3.4, -15.0), 1.8 * I, 0xffe2c0, 7);                      // geral quente em cima do Prize Corner
    L.pt(4, V(22.0, 3.6, -22.0), 6 * I, 0xff6ab8, 14);                        // neon rosa la no fundo (mesas de festa)
    L.key.intensity *= 1.1; L.rim.intensity *= 1.5; L.pts[0].intensity *= 0.45;
    // rev3: o Prize Corner ja ACESO desde o 1o quadro (antes so a Puppet tinha luz e o comeco ficava apagado)
    L.ac(1, V(28.4, 3.2, -17.2), V(29.96, 0.7, -12.8), 26 * I, 0xffe4c8, 0.62);   // key quente na frente da caixa e no chao
    L.pt(6, V(30.6, 1.3, -15.6), 1.6 * I, 0xb8c4ff, 6);                         // preenchimento frio na altura da lente
  };
  const reach = (c, s, T, k) => { if (k <= 0.001) return; c.root.updateMatrixWorld(true); const tg = c.wp('bip_hand_' + s).lerp(T, k);
    limbIK(c, 'bip_upperarm_' + s, 'bip_lowerarm_' + s, 'bip_hand_' + s, toLocal(c, tg), V(s === 'L' ? 0.7 : -0.7, -1, -0.5).normalize()); };
  SH.push({ a: 0, b: 4.56, name: 'abre', vis: ['puppet'], seen: { puppet: [0.9, 4.56] }, noMove: 1, fn: (t) => {
    const rise = Math.min(1.12, riseAt(t)), rr = Math.min(1, rise);
    const K = [
      { t: 0.0, p: V(29.05, 1.55, -17.2), l: V(29.96, 0.9, -12.7), f: 48 },
      { t: 0.44, p: V(29.75, 1.2, -14.55), l: V(29.96, 1.0, -12.7), f: 40 },
      { t: 1.15, p: V(30.75, 1.75, -15.85), l: () => head(PU).add(V(0, -0.55, 0)), f: 48 },
      { t: 1.9, p: V(31.55, 2.05, -15.0), l: () => head(PU).add(V(0, -0.3, 0)), f: 44 },
      { t: 2.75, p: V(30.8, 1.05, -14.45), l: () => head(PU).add(V(0, -0.15, 0)), f: 44 },
      { t: 3.45, p: V(29.0, 1.2, -14.55), l: () => head(PU).add(V(0, -0.12, 0)), f: 42 },
      { t: 4.56, p: () => head(PU).add(V(-0.12, -0.02, -0.82)), l: () => head(PU), f: 34 }];
    const r = path(t, K, { v0: true, v1: true }); r.mbk = 1.4;
    // trancos da tampa e o estouro: a camera sente
    const hit = 0.5 * gauss(t, 0.2, 0.03) + 0.45 * gauss(t, 0.33, 0.03) + 1.2 * Math.exp(-Math.max(0, t - 0.45) * 7) * (t > 0.45 ? 1 : 0);
    r.shake = shake(t, 0.05 * hit, 3);
    const up = smooth(rl(t, 1.62, 2.12)), open = e_io(rl(t, 1.95, 2.75)), lean = smooth(rl(t, 3.2, 4.3));
    const sway = Math.sin(t * 3.1) * (1 - smooth(rl(t, 1.6, 2.4))) * clamp(rise);
    puppetBox(t, rr, { look: r.pos, lookW: 0.95 * up, headTilt: 0.22 * (1 - up) + 0.24 * lean + 0.1 * sway, breathe: 0.9, lean: 0.06 + 0.22 * lean,
      arms: c => { for (const s of ['L', 'R']) { const sg = s === 'L' ? -1 : 1; c.add('bip_upperarm_' + s, qAxis(Z, sg * (0.05 + 0.08 * sway))); } },
      extra: c => {
        c.add('bip_head', qAxis(X, 0.55 * (1 - up) * smooth(rl(t, 0.6, 1.2))));          // sobe de cabeca baixa
        c.add('bip_spine', qAxis(Z, 0.06 * sway));
        // bracos se abrem (1,95) e o direito avanca pra lente (3,3) — maos em alvos no mundo (IK)
        const fw = V(Math.sin(yawTo(BOX, FACE)), 0, Math.cos(yawTo(BOX, FACE))), sd = V(fw.z, 0, -fw.x);
        const ch = chest(c);
        for (const s of ['L', 'R']) { const sg = s === 'L' ? 1 : -1;
          const T = ch.clone().addScaledVector(sd, sg * (0.24 + (s === 'R' ? 0.16 : 0.24) * open)).addScaledVector(fw, 0.08 + 0.55 * open).add(V(0, -0.6 + 0.42 * open + 0.05 * Math.sin(t * 2.3 + sg) * open, 0));
          if (s === 'R') T.lerp(ch.clone().addScaledVector(fw, 0.75).addScaledVector(sd, -0.22).add(V(0, 0.02, 0)), smooth(rl(t, 3.3, 4.2)));
          reach(c, s, T, smooth(rl(t, 1.85, 2.0))); } } }, LID.sim(t, headTop, 2.2, 0.05));
    r.light = () => { bright(t, 1); L.pt(5, V(29.96, 1.15, -13.9), 6 * Math.exp(-Math.max(0, t - 0.45) * 5) * (t > 0.45 ? 1 : 0), 0xc8b4ff, 5); };
    r.fx = g => { g.uFlash.value = 0.25 * Math.exp(-Math.max(0, t - 0.45) * 12) * (t > 0.45 ? 1 : 0) + 0.9 * smooth((t - 4.4) / 0.16); };
    const ig = t < 1.86 ? 0 : t < 2.02 ? (Math.sin(t * 95) > 0 ? 0.9 : 0.15) : 0.7;
    return base(r, 1, ig);
  } });

  // ===== 2) 4,56 – 7,40 "A alma dentro dela e de uma garotinha chamada Charlotte." (rev2: no CENARIO REAL, sem vazio)
  // do branco: CLOSE no peito da Puppet com a alma brilhando la dentro; GRUA DESCENDO revela a Charlie de pe na frente da
  // caixa olhando pra cima; ARCO baixo em volta dela; no "Charlotte" (6,72) ela vira o rosto pra camera — PUSH no rosto;
  // clarao no fim (vira a lampada da oficina)
  const CHP = V(29.3, 0, -14.55);
  SH.push({ a: 4.56, b: 7.40, name: 'alma', vis: ['puppet', 'charlie'], seen: { charlie: [5.5, 7.25] }, noMove: 1, fn: (t) => {
    const turn = smooth(rl(t, 6.5, 6.95));
    const K = [
      { t: 4.56, p: () => chest(PU).add(V(-0.55, 0.15, -1.1)), l: () => chest(PU).add(V(0, 0.08, 0)), f: 40 },
      { t: 5.5, p: V(28.75, 1.3, -16.1), l: () => head(CH).lerp(head(PU), 0.55), f: 48 },
      { t: 6.45, p: V(28.3, 1.02, -14.2), l: () => head(CH).add(V(0, 0.05, 0)), f: 44 },
      { t: 7.40, p: () => head(CH).add(V(-0.6, -0.04, 0.12)), l: () => head(CH), f: 36 }];
    const r = path(t, K, { v0: true, v1: true });
    puppetBox(t, 1, { look: head(CH), lookW: 0.7, headTilt: 0.25, breathe: 0.6, lean: 0.12 });
    pose(CH, t, { pos: CHP, yaw: mix(yawTo(CHP, BOX), yawTo(CHP, r.pos), 0.8 * turn), look: t < 6.5 ? head(PU) : head(PU).lerp(r.pos, turn), lookW: 0.95, breathe: 0.8, expr: 0.4 + 0.4 * turn, lean: -0.05 });
    // a alma: brilho violeta pulsando no peito da Puppet (na frente do peito, do lado da camera)
    const pul = 0.8 + 0.2 * Math.sin(t * 6.5), cp = chest(PU).add(V(0, 0.05, 0)); soul.position.copy(cp.clone().add(r.pos.clone().sub(cp).normalize().multiplyScalar(0.18)));
    soul.visible = true; soul.material.opacity = 0.5 * pul * (1 - 0.6 * smooth(rl(t, 5.8, 6.6))); soul.scale.setScalar(0.3 * pul);
    r.light = () => { bright(t, 0.85); L.pt(5, cp.clone().add(V(0, 0, -0.5)), 1.4 * pul, 0xb49cff, 3); L.pt(6, V(28.4, 1.9, -15.6), 1.6, 0xffe8d0, 4); };
    r.fx = g => { g.uFlash.value = 0.9 * (1 - smooth((t - 4.56) / 0.3)) + 0.95 * smooth((t - 7.14) / 0.26); };
    return base(r, 1, 0.7);
  } });

  // ===== 7) 20,96 – 27,44 "O que poucos lembram e que a marionete original era um robo de seguranca, programado pelo pai
  // dela justamente pra protege-la." (rev2: no salao do FNaF 2 ILUMINADO, nada de 'colada no Fredbear')
  // do branco do raio: a Puppet PATRULHA o salao segurando um presente — TRAVELLING baixo na frente dela, os fliperamas e
  // os baloes atras; no "seguranca" (23,86) varredura SECURITY UNIT; ela passa pela camera, que GIRA e SOBE atras dela —
  // no "programado" (24,52) a mira trava na Charlie perto do carrossel (PROTECT: CHARLIE); ARCO pro perfil: ela AGACHA
  // (pes no chao) e entrega o presente; a Charlie pega; PUSH rapido nos olhos da Puppet (match com a Puppet saindo na chuva)
  const CHR = V(20.85, 0, -16.0);
  const PW = planWalk(PU, { p0: V(26.6, 0, -15.0), p1: V(21.8, 0, -15.45), t0: 21.0, t1: 25.35, step: 0.82, lift: 0.14 });
  const GIFT = new THREE.Group(); scene.add(GIFT); GIFT.visible = false; GIFT.userData.noCheck = true;
  { const pap = new THREE.MeshStandardMaterial({ color: 0xd8344a, roughness: 0.45 }), rib = new THREE.MeshStandardMaterial({ color: 0xf6f0e0, roughness: 0.4 });
    const bx = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.24), pap); bx.castShadow = true; GIFT.add(bx);
    const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.245, 0.205, 0.05), rib), r2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.205, 0.245), rib); GIFT.add(r1, r2);
    for (const sg of [-1, 1]) { const lp = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 8, 16), rib); lp.position.set(sg * 0.04, 0.12, 0); lp.rotation.y = Math.PI / 2; lp.rotation.x = sg * 0.5; GIFT.add(lp); } GIFT.traverse(o => (o.userData.noCheck = true)); }
  const hall = (I = 1) => { L.hemi.intensity = 0.3; L.hemi.color.set(0x7a86c0); L.hemi.groundColor.set(0x140e18);
    L.pt(0, V(24.6, 3.9, -15.4), 7 * I, 0xffd7a8, 9); L.pt(1, V(20.2, 3.7, -16.6), 6 * I, 0xff8ad0, 8); L.pt(2, V(27.4, 3.9, -17.5), 6 * I, 0x8f9cff, 12);
    L.pt(3, V(22.0, 3.6, -22.0), 5 * I, 0xff6ab8, 12); L.pt(4, V(24.4, 1.4, -17.6), 2.4 * I, 0x6af0ff, 4);   // brilho das telas dos fliperamas
    L.spot(L.key, V(23.4, 4.2, -12.9), V(22.2, 0.8, -15.8), 26 * I, 0xfff0dc, 0.6); L.key.penumbra = 0.7; L.spot(L.rim, V(18.6, 3.2, -18.6), V(21.4, 1.4, -15.8), 22 * I, 0x9a7cff, 0.65); };
  SH.push({ a: 20.96, b: 27.44, name: 'robo', vis: ['puppet', 'charlie'], seen: { puppet: [20.96, 27.44], charlie: [24.4, 27.0] }, noMove: 1, fn: (t) => {
    const P = PW.p0.clone().addScaledVector(PW.dir, PW.sAt(clamp(t, PW.t0, PW.t1)));
    const sq = smooth(rl(t, 25.75, 26.5)), give = smooth(rl(t, 25.95, 26.55)), take = smooth(rl(t, 26.45, 26.8)), back = smooth(rl(t, 26.85, 27.3));
    const lockT = smooth(rl(t, 24.4, 24.9));
    // camera
    const K = [
      { t: 20.96, p: V(25.3, 0.7, -13.25), l: () => P.clone().add(V(0, 1.3, 0)), f: 50 },
      { t: 22.3, p: V(23.9, 0.8, -13.2), l: () => P.clone().add(V(0, 1.4, 0)), f: 48 },
      { t: 23.45, p: V(22.55, 1.3, -13.85), l: () => P.clone().add(V(0, 1.7, 0)), f: 48 },
      { t: 24.0, p: V(23.1, 1.95, -13.2), l: () => head(PU).add(V(-0.1, -0.8, 0)), f: 52 },
      { t: 24.55, p: () => P.clone().add(V(1.45, 1.85, 0.95)), l: () => head(CH).lerp(head(PU), 0.42), f: 44 },
      { t: 25.45, p: V(22.95, 1.45, -14.2), l: () => head(CH).lerp(head(PU), 0.5), f: 46 },
      { t: 26.4, p: V(21.4, 1.05, -12.6), l: () => head(CH).lerp(head(PU), 0.55).add(V(0, -0.15, 0)), f: 46 },
      { t: 27.44, p: () => { const e = PU.wp('bip_eye_L').lerp(PU.wp('bip_eye_R'), 0.5); const d = V(-0.55, 0, 0.83).normalize(); return e.addScaledVector(d, 0.75).add(V(0, 0.03, 0)); },
        l: () => PU.wp('bip_eye_L').lerp(PU.wp('bip_eye_R'), 0.5).lerp(PU.wp('bip_mask'), 0.3), f: 34 }];
    const r = path(t, K, { v1: true });
    // Puppet: patrulha -> para -> agacha e entrega
    const pY = yawTo(PW.p1, CHR);
    const yaw = t < 25.0 ? PW.yaw : mix(PW.yaw, pY, smooth(rl(t, 25.0, 25.7)));
    const lookP = t < 24.3 ? undefined : head(CH).lerp(r.pos, smooth(rl(t, 26.9, 27.3)));
    const puSt = { yaw, breathe: 0.4, twitch: false, expr: 0.35, lean: 0.06 + 0.42 * sq, crouch: 0.5 * sq,
      look: lookP, lookW: t < 24.3 ? 0 : 0.85 * smooth(rl(t, 24.3, 24.8)), headTilt: 0.18 * sq,
      hands: { R: { curl: 0.75 - 0.4 * take } },
      extra: c => { const hp = chest(CH).add(V(0, -0.02, 0)).add(V(Math.sin(pY), 0, Math.cos(pY)).multiplyScalar(-0.2));
        reach(c, 'R', hp, give * (1 - 0.65 * back));
        if (sq > 0.01) reach(c, 'L', c.wp('bip_knee_L').add(V(0, 0.12, 0)), 0.8 * sq); } };
    if (t < 25.75) pose(PU, t, Object.assign({ walk: PW }, puSt)); else pose(PU, t, Object.assign({ pos: PW.p1 }, puSt));
    // Charlie: olha o carrossel; vira pra Puppet; pega o presente com as duas maos
    const cTurn = smooth(rl(t, 24.9, 25.6));
    pose(CH, t, { pos: CHR, yaw: mix(yawTo(CHR, V(18.3, 0, -17.6)), yawTo(CHR, PW.p1), cTurn), look: t < 25.3 ? V(18.3, 1.6, -17.6) : head(PU), lookW: 0.9 * Math.abs(1 - 2 * smooth(rl(t, 24.85, 25.75))), breathe: 0.8, expr: 0.5 + 0.5 * cTurn, lean: -0.04,
      extra: c => { if (take <= 0.001) return; const g = GIFT.position.clone();
        for (const s of ['L', 'R']) { const sd = V(Math.cos(yawTo(CHR, PW.p1)), 0, -Math.sin(yawTo(CHR, PW.p1))).multiplyScalar(s === 'L' ? 0.11 : -0.11);
          c.root.updateMatrixWorld(true); const tg = c.wp('bip_hand_' + s).lerp(g.clone().add(sd), take);
          limbIK(c, 'bip_upperarm_' + s, 'bip_lowerarm_' + s, 'bip_hand_' + s, toLocal(c, tg), V(s === 'L' ? 0.6 : -0.6, -1, -0.3).normalize()); } } });
    // presente: na mao direita da Puppet; depois nas maos da Charlie (na frente do peito)
    PU.root.updateMatrixWorld(true); const hR = PU.wp('bip_hand_R'), aR = PU.wp('bip_lowerarm_R');
    const inP = hR.clone().addScaledVector(hR.clone().sub(aR).normalize(), 0.1).add(V(0, -0.08, 0));
    const inC = chest(CH).add(V(Math.sin(yawTo(CHR, PW.p1)), 0, Math.cos(yawTo(CHR, PW.p1))).multiplyScalar(0.22)).add(V(0, -0.06, 0));
    GIFT.visible = true; GIFT.position.copy(t < 26.8 ? inP : inP.lerp(inC, smooth(rl(t, 26.8, 27.1)))); GIFT.rotation.y = yaw;
    r.ap = 0.0012; r.dust = 0.5; r.shaft = 0.3;
    r.light = () => hall(1);
    r.fx = g => { g.uFlash.value = 0.95 * (1 - smooth((t - 20.96) / 0.3)); };
    r.pre = () => { PE.eyes(0.8); PE.place(r.pos); const W = 540, H = 960;
      if (t > 23.86 && t < 26.0) hud.draw(g => {
        g.globalAlpha = 1 - smooth((t - 25.6) / 0.4);
        const pr = v => { const q = v.clone().project(cam); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H, q.z < 1]; };
        g.strokeStyle = '#7dffb0'; g.fillStyle = '#7dffb0'; g.shadowColor = '#7dffb0'; g.shadowBlur = 10;
        const sc = rl(t, 23.86, 24.4); const yl = mix(110, 860, e_io(sc)); if (sc < 1) { g.lineWidth = 3; g.beginPath(); g.moveTo(30, yl); g.lineTo(510, yl); g.stroke(); }
        g.lineWidth = 2; g.strokeRect(24, 24, 492, 912); g.shadowBlur = 0;
        g.font = 'bold 30px monospace'; g.fillText('SECURITY UNIT', 40, 72); g.font = '22px monospace'; g.fillText(t < 24.52 ? 'MODE: PATROL' : 'PROGRAMMED BY H. EMILY', 40, 104);
        if (t > 24.52) { const [x, y, ok] = pr(head(CH).add(V(0, -0.15, 0))); if (ok) { const k = 1 - lockT, R0 = 46 + 120 * k;
          g.shadowBlur = 12; g.lineWidth = 3; g.strokeStyle = k > 0.02 ? '#7dffb0' : '#ff5a7a';
          for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + k * 2; g.beginPath(); g.arc(x, y, R0, a + 0.25, a + Math.PI / 2 - 0.25); g.stroke(); }
          g.beginPath(); g.moveTo(x - R0 - 14, y); g.lineTo(x - R0 + 8, y); g.moveTo(x + R0 - 8, y); g.lineTo(x + R0 + 14, y); g.stroke();
          g.shadowBlur = 0; g.fillStyle = g.strokeStyle; g.font = 'bold 26px monospace'; if (lockT > 0.6) g.fillText('PROTECT: CHARLIE', Math.max(30, Math.min(W - 300, x - 130)), y + R0 + 40); } } });
      else hud.off(); };
    return r;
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
      { t: 45.95, p: V(26.95, 1.62, -7.7), l: () => sc.clone().add(V(0.1, -0.04, 0)), f: 44 },
      { t: 46.6, p: () => sc.clone().addScaledVector(nrm, D), l: () => sc, f: fov1 },
      { t: 48.72, p: () => sc.clone().addScaledVector(nrm, D * 0.97), l: () => sc, f: fov1 }];
    const r = path(t, K, { v0: true }); r.whip = whip5(t, 45.30, 48.72, 1, 0, 0.28);
    // rev3: o mergulho so comeca com a camera JA parada de frente pra tela, e a imagem cresce devagar (0,75 s)
    const grow = e_io(clamp((t - 46.5) / 0.75)), gA = smooth(clamp((t - 46.5) / 0.3));
    r.ap = 0; r.dust = 0.4; r.shaft = 0;
    r.light = () => { cold(0.04); arcGlow.intensity = 2.2; L.spot(L.key, V(24.3, 3.6, -7.6), V(25.3, 1.0, -10.6), 22, 0xc8d4f0, 0.55); L.spot(L.rim, V(27.8, 3.0, -12.8), V(25.9, 1.4, -10.6), 18, 0x8a63ff, 0.6); };
    r.pre = () => { if (grow <= 0.001) return;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [cx, cy] of [[-0.3, -0.24], [0.3, -0.24], [-0.3, 0.24], [0.3, 0.24]]) {
        const q = V(cx, cy, 0).applyMatrix4(scr.matrixWorld).project(cam); const X1 = (q.x + 1) / 2 * 540, Y1 = (1 - q.y) / 2 * 960; x0 = Math.min(x0, X1); x1 = Math.max(x1, X1); y0 = Math.min(y0, Y1); y1 = Math.max(y1, Y1); }
      const rx = mix(x0, 0, grow), ry = mix(y0, 0, grow), rw = mix(x1 - x0, 540, grow), rh = mix(y1 - y0, 960, grow);
      hud.draw(g => { g.globalAlpha = gA; g.save(); g.beginPath(); g.rect(rx, ry, rw, rh); g.clip(); g.translate(rx, ry);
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
