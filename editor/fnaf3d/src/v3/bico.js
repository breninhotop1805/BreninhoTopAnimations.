// Video 6 — "Por que a Toy Chica nao tem o bico?": pizzaria do FNaF 2 (fnaf2_map.glb, escala 0,2) com a Toy Chica (e o Toy
// Freddy / Toy Bonnie parados no Show Stage). O BICO e uma PECA de verdade: as 3 malhas do bico (bico, dentes do bico, boca)
// sao "assadas" na pose de repouso e viram um objeto rigido que ela arranca com a mao, segura, larga (cai, quica e assenta
// no chao com gravidade) e no fim recoloca.
// Medidas (raycast): escritorio x -3,2..3,2, z 2..7 (mesa z 4,72–5,64); corredor x -2,24..2,24, z -3,5..-23;
// Party Room dir. baixo: mesas (tampo 0,71) x 5,6..6,4 e 7,2..8,0, z -9,6..-7,6 e -6,8..-4,8; livre x 8,4..10,8.
// Party Room esq. baixo: mesas x -9,4..-8,2 e -7,0..-5,8; livre x -5,4..-2,4. Party Room esq. cima: mesas x -9,0..-8,2 e
// -7,0..-5,8 (z -21,2..-16,4); livre x -5,4..-2,8. Salao principal: mesas em z -24,5..-21,5 (x 14,4–16,4 / 18,9–20,9 /
// 23,4–25,4 / 27,9–29,4); corredor livre x 21,4..22,9; Show Stage tampo 0,64, borda da frente z -28,16.
// Prize Corner: caixa x 29,2–30,7, z -13,3..-12 (altura 1,0). Game Area: fliperama em (25,9, 0, -10,75) tela pra +z.
import * as THREE from 'three';
import { clamp, mix, e_io, e_out, smooth } from '../core.js';
import { qAxis } from '../rig.js';
import { planWalk, pose } from '../anim.js';
import { V, head, chest } from '../v2/common.js';
import { impact, hand } from '../v2/cam2.js';
import { camTablet } from '../v2/props2.js';
import { path, whip5, limbIK, toLocal, rl } from './cam5.js';

const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
const gauss = (t, c, w) => Math.exp(-(((t - c) / w) ** 2));
const sm = (t, a, b) => smooth(rl(t, a, b));
function glints(scene, col) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const tex = new THREE.CanvasTexture(cv);
  const mk = () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: col, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.userData.noCheck = true; s.visible = false; scene.add(s); return s; };
  const S = []; for (let i = 0; i < 6; i++) S.push(mk());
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
const camUI = (g, W, H, t, id, name) => {
  g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 4; g.beginPath(); g.roundRect(18, 18, W - 36, H - 36, 14); g.stroke();
  g.fillStyle = '#fff'; g.font = 'bold 46px Arial'; g.fillText('CAM ' + id, 44, 86); g.font = '28px Arial'; g.fillText(name, 44, 124);
  if (Math.floor(t * 2) % 2 === 0) { g.fillStyle = '#e02020'; g.beginPath(); g.arc(W - 58, 64, 13, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 24px Arial'; g.fillText('REC', W - 140, 73); }
};

export async function build(ctx) {
  const { C, L, map, scene, renderer, cam } = ctx;
  const { tfreddy: TF, tbonnie: TB, tchica: TC } = C;
  if (!TC.bones.bip_spine) { TC.bones.bip_spine = TC.bones.bip_spine_0; TC.bind.bip_spine = TC.bind.bip_spine_0; }   // a coluna da Toy Chica chama bip_spine_0
  map.traverse(o => { if (!o.isMesh) return;
    if (o.name === 'Object_4') { o.material = new THREE.MeshBasicMaterial({ color: 0x0b111a, side: THREE.DoubleSide }); o.material.userData.dk = 1; }
    if (/Object_(34|12|39|18|23|5)$/.test(o.name)) o.castShadow = true; });
  // ---------- olhos: no palco azuis com palpebra; fora dele pretos de pupila branca ----------
  const EYE = { tfreddy: 'Char_Mat_Eye_Toy_Freddy', tbonnie: 'material_15', tchica: 'pskmat1' };
  const blackM = new THREE.MeshStandardMaterial({ color: 0x030303, roughness: 0.3, metalness: 0.0 });
  const eyeMeshes = {}; for (const [n, mn] of Object.entries(EYE)) { eyeMeshes[n] = []; C[n].root.traverse(o => { if (o.isMesh && o.material.name === mn) eyeMeshes[n].push([o, o.material]); }); }
  const blackEyes = (c, on) => eyeMeshes[c.name].forEach(([o, m]) => (o.material = on ? blackM : m));
  const GL = glints(scene, 0xffffff);
  const hud = makeHud(cam, scene);

  // ---------- O BICO (peca rigida) ----------
  const BEAK_MESH = ['beak', 'white', 'mouth'];
  const skBeak = []; TC.root.traverse(o => { if (o.isMesh && BEAK_MESH.includes(o.material.name)) skBeak.push(o); });
  const beakOn = on => skBeak.forEach(o => (o.visible = on));
  const hb = TC.bones.bip_head;
  const headM = () => { hb.updateWorldMatrix(true, false); return hb.matrixWorld.clone(); };
  const PROP = new THREE.Group(); PROP.matrixAutoUpdate = false; PROP.visible = false; PROP.userData.noCheck = true; scene.add(PROP);
  let BC = V();   // centro do bico no espaco do osso da cabeca
  {
    pose(TC, 0, { pos: V(0, 0, 0), yaw: 0, breathe: 0, expr: 0, twitch: false });
    TC.root.updateMatrixWorld(true); const Hinv = headM().invert(); const box = new THREE.Box3(); const geos = [];
    for (const m of skBeak) {
      const P = m.geometry.attributes.position, n = P.count, arr = new Float32Array(n * 3), v = V();
      for (let i = 0; i < n; i++) { m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld).applyMatrix4(Hinv); arr[i * 3] = v.x; arr[i * 3 + 1] = v.y; arr[i * 3 + 2] = v.z; box.expandByPoint(v); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(arr, 3)); if (m.geometry.attributes.uv) g.setAttribute('uv', m.geometry.attributes.uv);
      if (m.geometry.index) g.setIndex(m.geometry.index); g.computeVertexNormals(); geos.push([g, m.material]);
    }
    BC = box.getCenter(V());
    for (const [g, mt] of geos) { g.translate(-BC.x, -BC.y, -BC.z); const mm = new THREE.Mesh(g, mt.clone()); mm.castShadow = true; mm.userData.noCheck = true; mm.frustumCulled = false; PROP.add(mm); }
  }
  const TBC = new THREE.Matrix4().makeTranslation(BC.x, BC.y, BC.z);
  const onHeadM = () => headM().multiply(TBC);                                // bico encaixado no rosto (pivo no centro)
  const HS = (() => { const e = onHeadM().elements; return Math.hypot(e[0], e[1], e[2]); })(), HSV = V(HS, HS, HS);   // escala do osso (~0,0085)
  const setProp = M => { PROP.matrix.copy(M); PROP.matrixWorld.copy(M); PROP.visible = true; PROP.children.forEach(c => c.updateMatrixWorld(true)); };
  const handM = s => { const b = TC.bones['bip_hand_' + s]; b.updateWorldMatrix(true, false); return b.matrixWorld.clone(); };
  // fisica da queda: corpo rigido com gravidade, quique (restituicao 0,33), atrito e assentamento deitado
  const REST = new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.45, 0.5, 0.0));
  const drop = (M0, v0, w0, t, floorY = 0) => {
    const p = V(), q = new THREE.Quaternion(), sc = V(); M0.decompose(p, q, sc); const v = v0.clone(), w = w0.clone();
    const r = 0.055, dt = 1 / 600;
    for (let s = 0; s < t; s += dt) {
      v.y -= 9.81 * dt; p.addScaledVector(v, dt);
      const wl = w.length(); if (wl > 1e-5) q.premultiply(new THREE.Quaternion().setFromAxisAngle(w.clone().divideScalar(wl), wl * dt));
      if (p.y < floorY + r) { p.y = floorY + r; if (v.y < 0) { v.y = -v.y * 0.33; if (v.y < 0.25) v.y = 0; v.x *= 0.62; v.z *= 0.62; w.multiplyScalar(0.55); } }
      if (p.y < floorY + r + 0.004) { v.x *= 1 - 3.5 * dt; v.z *= 1 - 3.5 * dt; w.multiplyScalar(1 - 4 * dt); q.slerp(REST, 6 * dt); }
    }
    return new THREE.Matrix4().compose(p, q, HSV);
  };
  const restM = (p, yaw = 0) => new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromAxisAngle(Y, yaw).multiply(REST), HSV);
  // IK do braco (alvo = punho no mundo) — usado no "extra" do pose (depois da cabeca)
  const reach = (c, s, T, k, pole) => { if (k <= 0.001) return; c.root.updateMatrixWorld(true); const tg = c.wp('bip_hand_' + s).lerp(T, k);
    limbIK(c, 'bip_upperArm_' + s, 'bip_lowerArm_' + s, 'bip_hand_' + s, toLocal(c, tg), pole || V(s === 'L' ? 0.6 : -0.6, -1, -0.4).normalize()); };

  // ---------- luzes do FNaF 2 ----------
  const cold = (I = 0.05) => { L.hemi.intensity = I; L.hemi.color.set(0x4a5a86); L.hemi.groundColor.set(0x05060a); };
  const torch = (p, tg, I = 60, ang = 0.33) => { L.spot(L.key, p, tg, I, 0xeaf2ff, ang); L.key.penumbra = 0.45; L.key.distance = 26; };
  const office = (I = 1) => { cold(0.05); L.pt(0, V(0.9, 1.5, 4.8), 0.7 * I, 0x6f9bff, 3); L.pt(1, V(0.4, 3.4, 4.0), 1.4 * I, 0x9aa6c8, 6); L.pt(2, V(-2.6, 2.6, 2.8), 0.5 * I, 0xff4aa0, 4); L.pt(3, V(2.6, 2.6, 2.8), 0.8 * I, 0x7a5cff, 4); };
  const SC = V(25.0, 0.64, -30.05), SF = V(23.6, 0.64, -30.25), SB = V(22.2, 0.64, -30.0);
  // Show Stage ACESO (intro / fecho): spots brancos, recorte roxo, rosa e azul nas laterais, salao legivel
  const stage = (I = 1, ch = SC) => { L.hemi.intensity = 0.14 * I; L.hemi.color.set(0x6a78b0); L.hemi.groundColor.set(0x0c0a14);
    L.spot(L.key, V(ch.x + 0.6, 4.6, -24.2), ch.clone().add(V(0, 1.1, 0)), 42 * I, 0xfff1dc, 0.55); L.key.penumbra = 0.6;
    L.spot(L.rim, V(ch.x - 0.4, 4.5, -33.3), ch.clone().add(V(0, 1.6, 0)), 50 * I, 0x8a63ff, 0.7);
    L.ac(0, V(18.5, 0.9, -26.5), V(21.2, 2.0, -30), 20 * I, 0xff3a9a, 0.5); L.ac(1, V(29.2, 0.9, -26.0), V(26, 2.0, -30), 22 * I, 0x3aa0ff, 0.5);
    L.pt(4, V(23.6, 3.4, -27.5), 2.2 * I, 0xb4bedc, 9); L.pt(5, V(23.6, 3.0, -31.8), 1.6 * I, 0xff5ab0, 6); L.pt(6, V(22.5, 3.6, -20.0), 4.0 * I, 0x8f9cff, 14);
    L.fill.position.set(24.4, 1.4, -25.0); L.fill.intensity = 0.7 * I; };
  const party = (p, I = 1, col = 0x8a63ff) => { cold(0.05); L.pt(0, V(p.x, 3.5, p.z + 0.8), 2.4 * I, 0xbcc8e8, 6); L.spot(L.rim, V(p.x - 1.6, 3.0, p.z - 2.2), p.clone().add(V(0, 1.6, 0)), 30 * I, col, 0.6); L.ac(0, V(p.x + 2.2, 0.6, p.z - 1.0), p.clone().add(V(0, 1.8, 0)), 12 * I, 0xff3a9a, 0.6); };

  // tablet (CAM 09 Show Stage)
  const feed09 = new THREE.PerspectiveCamera(60, 10 / 16, 0.05, 50); feed09.position.set(26.6, 3.7, -23.2); feed09.lookAt(24.3, 1.5, -30.1);
  const tab = camTablet(renderer, scene, [{ id: '09', name: 'Show Stage', cam: feed09, x: 0.5, y: 0.1 }, { id: '07', name: 'Main Hall', cam: feed09, x: 0.5, y: 0.3 }, { id: '04', name: 'Party Room 4', cam: feed09, x: 0.72, y: 0.62 }, { id: '11', name: 'Prize Corner', cam: feed09, x: 0.85, y: 0.25 }], { portrait: true });
  tab.group.visible = false; scene.add(tab.group);
  const POV = V(0.42, 1.42, 6.15);   // guarda sentado atras da mesa

  // baloes (Party Room esq. baixo): maco preso num peso no chao
  const BAL = new THREE.Group(); scene.add(BAL); BAL.visible = false;
  { const cols = [0xd8203a, 0x2a6cff, 0xffc21e, 0x22b85a, 0xb43cff];
    const anchor = V(-3.6, 0, -6.1);
    const wt = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.1, 16), new THREE.MeshStandardMaterial({ color: 0x5a5a62, roughness: 0.4, metalness: 0.6 })); wt.position.copy(anchor).add(V(0, 0.05, 0)); wt.castShadow = true; BAL.add(wt);
    const tops = [V(-0.05, 1.95, 0.02), V(0.2, 1.78, 0.12), V(-0.22, 1.7, -0.1), V(0.08, 1.55, -0.18), V(-0.12, 2.12, 0.2)];
    tops.forEach((d, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 18), new THREE.MeshPhysicalMaterial({ color: cols[i], roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.15 }));
      m.scale.set(1, 1.18, 1); const p = anchor.clone().add(d); m.position.copy(p); m.castShadow = true; m.userData.base = p.clone(); BAL.add(m);
      const sg = new THREE.BufferGeometry().setFromPoints([anchor.clone().add(V(0, 0.1, 0)), p.clone().add(V(0, -0.24, 0))]); BAL.add(new THREE.Line(sg, new THREE.LineBasicMaterial({ color: 0xdddddd, transparent: true, opacity: 0.6 }))); });
    BAL.traverse(o => (o.userData.noCheck = true)); }
  const balSway = t => BAL.children.forEach((m, i) => { if (m.userData.base) m.position.copy(m.userData.base).add(V(0.03 * Math.sin(t * 1.3 + i), 0.015 * Math.sin(t * 1.9 + i * 2), 0.03 * Math.cos(t * 1.1 + i))); });

  ctx.extraReset = () => { hud.off(); GL.reset(); if (typeof ARC !== 'undefined' && ARC) ARC.visible = false; tab.group.visible = false; tab.glow.intensity = 0; beakOn(true); PROP.visible = false; BAL.visible = false; for (const n of Object.keys(EYE)) blackEyes(C[n], false); map.visible = true; };
  ctx.checkAllow = (n, o, p) => { if (o && o.userData && o.userData.noCheck) return true; const sh = window.APP._shot; if (n === null && sh && sh.feed) return true; return false; };
  const SH = [];
  const stageToys = (t, look, w = 0.5) => { pose(TF, t, { pos: SF, yaw: 0.05, look, lookW: w, breathe: 0.8 }); pose(TB, t, { pos: SB, yaw: 0.2, look, lookW: w * 0.9, breathe: 0.8 }); };
  // aceno: punho (IK) sobe ao lado da cabeca e balanca de um lado pro outro; cotovelo pra fora/baixo
  const waveArm = (wave, wv) => c => { if (wave < 0.01) return; c.root.updateMatrixWorld(true);
    const q = c.root.getWorldQuaternion(new THREE.Quaternion()), fw = V(0, 0, 1).applyQuaternion(q), sd = V(-1, 0, 0).applyQuaternion(q);
    const sh = c.wp('bip_upperArm_R'); const T = sh.clone().addScaledVector(sd, 0.3 + 0.07 * wv).addScaledVector(fw, 0.16).add(V(0, 0.36 + 0.03 * Math.abs(wv), 0));
    reach(c, 'R', T, wave, V(-0.8, -0.6, -0.1).normalize()); c.add('bip_hand_R', qAxis(Z, 0.35 * wv * wave)); };

  // ===== 1) 0 – 2,64 "Voce ja reparou que em FNAF 2, quando a Chica sai do palco,"
  // ABERTURA: Show Stage aceso; a Toy Chica (COM bico) ja acenando pra lente no 1o quadro; anda ate a borda e no "sai do
  // palco" (2,22) PULA: antecipacao (agacha), voo (0,64 m + 0,12 de subida), aterrissa agachando e amortece.
  // Camera: ARCO rapido do salao (alto, esquerda) pra direita + GRUA descendo ate o chao junto com o pulo; sai em chicote.
  const HOP0 = 2.02, HOP1 = 2.4, EDGE = V(25.0, 0.64, -28.45), LAND = V(25.0, 0, -27.55);
  const W1 = planWalk(TC, { p0: SC.clone(), p1: EDGE.clone(), t0: 1.15, t1: 1.9, step: 0.5, lift: 0.1 });
  const chicaHop = (t, look, lookW, o = {}) => {
    if (t < 1.15) return pose(TC, t, Object.assign({ pos: SC, yaw: 0, look, lookW, breathe: 0.9 }, o));
    if (t < HOP0) { const ant = sm(t, 1.86, HOP0); return pose(TC, t, Object.assign({ walk: W1, look, lookW, crouch: 0.16 * ant, lean: 0.12 * ant }, o)); }
    const u = clamp((t - HOP0) / (HOP1 - HOP0)), land = sm(t, HOP1 - 0.02, HOP1 + 0.08) * (1 - sm(t, HOP1 + 0.1, 2.84));
    const p = EDGE.clone().lerp(LAND, smooth(u)); p.y = mix(0.64, 0, u * u) + 0.26 * Math.sin(Math.PI * u) * (1 - u * 0.3);
    if (t >= HOP1) p.copy(LAND);
    const air = t < HOP1 ? Math.sin(Math.PI * u) : 0;
    return pose(TC, t, Object.assign({ pos: p, yaw: 0, look, lookW, crouch: t < HOP1 ? 0.16 * (1 - u) + 0.05 * air : 0.24 * land, lean: t < HOP1 ? 0.12 * (1 - u) : 0.14 * land, armsOut: 0.3 + 0.45 * air + 0.2 * land, expr: 0.6 }, o));
  };
  SH.push({ a: 0, b: 2.64, name: 'abre', vis: ['tchica', 'tfreddy', 'tbonnie'], seen: { tchica: [0, 2.64] }, noMove: 1, fn: (t) => {
    const K = [
      { t: 0.0, p: V(22.6, 2.5, -24.6), l: V(24.8, 1.6, -30.0), f: 40 },
      { t: 0.7, p: V(23.5, 1.95, -25.6), l: () => chest(TC).add(V(0, 0.25, 0)), f: 40 },
      { t: 1.5, p: V(25.6, 1.75, -25.4), l: () => chest(TC).add(V(0, 0.2, 0)), f: 42 },
      { t: 2.1, p: V(26.9, 1.35, -25.9), l: () => chest(TC).add(V(0, 0.05, 0)), f: 44 },
      { t: 2.64, p: V(27.2, 0.95, -25.6), l: () => chest(TC).add(V(0, -0.05, 0)), f: 46 }];
    const r = path(t, K, { v0: true, v1: true }); r.whip = whip5(t, 0, 2.64, 0, 1, 0.3, 0.24);
    const wave = (1 - sm(t, 0.95, 1.3)), wv = Math.sin(t * 9.5);
    chicaHop(t, r.pos, 0.9, { headTilt: 0.16 * wave * Math.sin(t * 4.2) + 0.05, arms: waveArm(wave, wv), hands: { R: { spread: 1 * wave } } });
    stageToys(t, chest(TC), 0.6);
    r.shake = impact(t, HOP1, 0.025, 8);
    r.ap = 0.0014; r.mbk = 1.2; r.dust = 0.6; r.shaft = 0.45;
    r.light = () => stage(1.05, V(25.0, t > HOP0 ? mix(0.64, 0, sm(t, HOP0, HOP1)) : 0.64, mix(-30.05, -27.6, sm(t, 1.2, HOP1))));
    r.pre = () => { GL.set(TC, r.pos, 0.25, 0.035, 0.04); };
    return r;
  } });

  // ===== 2) 2,64 – 4,64 "ela perde o seu bico do nada?" — Party Room esq. baixo (escura, baloes). Ela vem andando pra lente; a
  // camera corre de lado e o MACO DE BALOES passa na frente: quando revela (~3,98 "bico") ela esta SEM bico e de olhos pretos;
  // "do nada" (4,38) vira a cabeca pra lente. FLASH no fim.
  const W2 = planWalk(TC, { p0: V(-4.55, 0, -9.7), p1: V(-4.4, 0, -6.6), t0: 2.4, t1: 4.45, step: 0.62, lift: 0.1 });
  SH.push({ a: 2.64, b: 4.64, name: 'some', vis: ['tchica'], noMove: 1, fn: (t) => {
    BAL.visible = true; balSway(t);
    const gone = t > 3.98; beakOn(!gone); blackEyes(TC, gone);
    const K = [
      { t: 2.64, p: V(-2.9, 1.55, -4.8), l: V(-4.4, 1.45, -8.6), f: 44 },
      { t: 3.6, p: V(-3.35, 1.42, -4.25), l: () => chest(TC).add(V(0, 0.2, 0)), f: 42 },
      { t: 4.64, p: V(-4.55, 1.5, -4.05), l: () => chest(TC).add(V(0, 0.3, 0)), f: 38 }];
    const r = path(t, K, { v0: true }); r.whip = whip5(t, 2.64, 4.64, 1, 0, 0.3);
    const tk = sm(t, 4.3, 4.62);
    pose(TC, t, { walk: W2, look: r.pos, lookW: 0.35 + 0.6 * tk, headTilt: 0.05 + 0.24 * tk, jaw: gone ? 0.08 : 0, twitch: false });
    r.ap = 0.0013; r.dust = 0.5; r.shaft = 0.3;
    const fl = 1 - 0.75 * gauss(t, 3.98, 0.05);
    r.light = () => { party(V(-4.4, 0, -7.6), 1.15 * fl, 0x3aa0ff); L.spot(L.key, V(-2.6, 3.4, -3.8), chest(TC), 34 * fl, 0xdfe8ff, 0.42); L.key.penumbra = 0.55; L.pt(1, V(-3.6, 2.4, -5.2), 1.2, 0xff4aa0, 3.5); };
    r.fx = g => { g.uFlash.value = 0.95 * smooth((t - 4.5) / 0.14); };
    r.pre = () => { if (gone) GL.set(TC, r.pos, 0.85, 0.03, 0.035); };
    return r;
  } });

  // ===== 3) 4,64 – 10,04 "Quando a gente olha na camera do palco principal, ela esta com seu visual perfeito e amigavel,"
  // POV do guarda: o tablet SOBE na CAM 09; a camera mergulha na tela ate ela encher o quadro (6,35); dali a imagem de CCTV
  // vira o 3D (a camera sai da posicao da camera de seguranca e voa ate o palco); "perfeito" (8,70) push no rosto;
  // "amigavel" (9,36) ela acena e inclina a cabeca.
  const TSW = 6.35;
  SH.push({ a: 4.64, b: 10.04, name: 'tablet', vis: ['tchica', 'tfreddy', 'tbonnie'], seen: { tchica: [7.2, 10.04] }, feed: 1, noMove: 1, fn: (t) => {
    if (t < TSW) {
      const look0 = feed09.position;
      pose(TC, t, { pos: SC, yaw: -0.15, look: look0, lookW: 0.45, breathe: 0.9 }); stageToys(t, look0, 0.4);
      const up = e_out(clamp((t - 4.75) / 0.45));
      tab.update(t, 0, 0.5 * gauss(t, 5.05, 0.08));
      const fwd = V(0.0, -0.3, -1).normalize();
      const tp = POV.clone().addScaledVector(fwd, 0.6).add(V(0, -0.55 * (1 - up), 0));
      tab.group.position.copy(tp); tab.group.lookAt(POV.clone().add(V(0, -0.03, 0))); tab.group.updateMatrixWorld(true); tab.group.visible = true;
      const scrC = tab.group.localToWorld(V(0, 0, 0)); const dv = smooth(rl(t, 5.3, TSW)) ** 1.4;
      const pos = POV.clone().add(V(0, 0.02, 0.04)).lerp(scrC.clone().addScaledVector(fwd, -0.2), dv).add(hand(t, 0.7 * (1 - dv), 46));
      const r = { pos, tgt: scrC.clone().add(V(0, 0.06 * (1 - up), 0)), fov: mix(52, 40, dv) };
      r.ap = 0; r.light = () => { office(0.7); tab.glow.intensity = 0.7 + 0.6 * dv; stage(0.9); };
      r.fx = g => { g.uFlash.value = 0.9 * (1 - smooth((t - 4.64) / 0.32)); g.uStatic.value = 0.4 * gauss(t, TSW, 0.06); };
      r.pre = () => tab.render([tab.group]);
      return r;
    }
    // do CCTV pro 3D
    const K = [
      { t: TSW, p: feed09.position.clone(), l: V(24.3, 1.5, -30.1), f: 60 },
      { t: 7.5, p: V(25.9, 2.1, -26.3), l: () => chest(TC).add(V(0, 0.25, 0)), f: 42 },
      { t: 8.6, p: V(24.2, 1.95, -27.0), l: () => chest(TC).add(V(0, 0.35, 0)), f: 38 },
      { t: 9.3, p: V(24.8, 1.8, -27.3), l: () => head(TC).add(V(0, -0.35, 0)), f: 38 },
      { t: 10.04, p: V(25.45, 1.65, -27.05), l: () => chest(TC).add(V(0, 0.15, 0)), f: 41 }];
    const r = path(t, K, { v1: true }); r.whip = whip5(t, TSW, 10.04, 0, -1, 0.3, 0.24);
    const wave = sm(t, 9.15, 9.45) * (1 - sm(t, 9.95, 10.3)), wv = Math.sin((t - 9.2) * 10);
    const tilt = sm(t, 9.3, 9.75);
    pose(TC, t, { pos: SC, yaw: mix(-0.15, 0.1, sm(t, 7.0, 8.4)), look: r.pos, lookW: 0.4 + 0.55 * sm(t, 7.6, 8.3), headTilt: 0.03 + 0.2 * tilt, breathe: 1, jaw: 0.07 * gauss(t, 9.5, 0.25), lid: -0.1 * gauss(t, 8.75, 0.25),
      arms: waveArm(wave, wv), hands: { R: { spread: wave } } });
    stageToys(t, chest(TC), 0.5);
    const cc = 1 - smooth((t - 6.75) / 0.4);
    r.ap = mix(0, 0.0013, sm(t, 6.8, 7.4)); r.dust = 0.5; r.shaft = 0.4;
    r.light = () => stage(1.0);
    r.fx = g => { g.uCCTV.value = cc; g.uStatic.value = 0.55 * gauss(t, 6.85, 0.12) + 0.4 * gauss(t, TSW, 0.06) + 0.12 * cc; };
    r.pre = () => { if (cc > 0.02) hud.draw((g, W, H) => { g.globalAlpha = cc; camUI(g, W, H, t, '09', 'Show Stage'); }); GL.set(TC, r.pos, 0.2, 0.03, 0.035); };
    return r;
  } });

  // ===== 4) 10,04 – 14,36 "mas logo que ela sai para cacar o guarda noturno, os olhos e o bico desaparecem."
  // CORREDOR rumo ao escritorio: ela anda cacando (lanterna do escritorio la na frente); a camera corre DE LADO junto (travelling
  // lateral) e gira pra frente dela; a lanterna falha: "olhos" (12,64) pretos, "bico" (13,02) some; "desaparecem" ela para e encara.
  const W4 = planWalk(TC, { p0: V(0.25, 0, -15.2), p1: V(0.15, 0, -10.6), t0: 9.9, t1: 13.55, step: 0.64, lift: 0.1 });
  SH.push({ a: 10.04, b: 14.36, name: 'caca', vis: ['tchica'], noMove: 1, fn: (t) => {
    const eyes = t > 12.64, gone = t > 13.02; beakOn(!gone); blackEyes(TC, eyes);
    const K = [
      { t: 10.04, p: V(1.85, 1.25, -12.0), l: () => chest(TC).add(V(0, -0.1, 0)), f: 44 },
      { t: 11.6, p: V(1.6, 1.35, -10.2), l: () => chest(TC).add(V(0, 0.0, 0)), f: 42 },
      { t: 12.6, p: V(0.95, 1.5, -8.8), l: () => chest(TC).add(V(0, 0.15, 0)), f: 40 },
      { t: 14.36, p: V(0.45, 1.62, -8.2), l: () => chest(TC).add(V(0, 0.38, 0)), f: 38 }];
    const r = path(t, K, { v1: true }); r.whip = whip5(t, 10.04, 14.36, -1, 0, 0.3);
    const st = sm(t, 13.3, 13.8);
    pose(TC, t, { walk: W4, look: V(0.4, 1.6, 4).lerp(r.pos, 0.3 + 0.65 * st), lookW: 0.55 + 0.4 * st, headTilt: 0.04 + 0.16 * st, jaw: gone ? 0.06 : 0, lean: 0.04, twitch: false });
    const fl = (Math.abs(t - 12.64) < 0.045 || Math.abs(t - 13.02) < 0.05 || Math.abs(t - 12.75) < 0.02) ? 0.08 : 1;
    r.ap = 0.0013; r.dust = 0.55; r.shaft = 0.5;
    r.light = () => { cold(0.045); torch(V(0.4, 1.5, 2.2), chest(TC), 95 * fl, 0.2); L.spot(L.rim, V(-1.9, 3.5, -19), head(TC), 26, 0x8a63ff, 0.6); L.pt(0, V(1.9, 3.3, -12.5), 0.9 * fl, 0x9aa6c8, 5); L.pt(1, V(-2.0, 0.4, -11.0), 0.6, 0xff4aa0, 3); };
    r.fx = g => { g.uStatic.value = 0.25 * (gauss(t, 12.64, 0.04) + gauss(t, 13.02, 0.04)); };
    r.pre = () => { if (eyes) GL.set(TC, r.pos, 0.85 * fl + 0.1, 0.03, 0.035); };
    return r;
  } });

  // ===== 5) 14,36 – 16,94 "Para onde vai esse bico e por que ela tira?" — Party Room dir. baixo: o BICO largado na mesa entre
  // os chapeus de festa; GRUA descendo ate ele; "por que ela tira?" a camera sobe/gira e revela a Toy Chica sem bico atras da mesa.
  const BT = V(8.3, 0.71 + 0.05, -8.6), CP5 = V(9.62, 0, -8.5);   // mesa x 7,8..9,1 z -9,8..-7,6 (chapeus nas bordas x 7,75/8,85)
  SH.push({ a: 14.36, b: 16.94, name: 'onde', vis: ['tchica'], seen: { tchica: [15.6, 16.94] }, noMove: 1, fn: (t) => {
    beakOn(false); blackEyes(TC, true); setProp(restM(BT, 0.8));
    const K = [
      { t: 14.36, p: V(6.6, 2.5, -6.9), l: BT.clone().add(V(0, -0.05, 0)), f: 46 },
      { t: 15.35, p: V(7.3, 1.18, -7.6), l: BT.clone(), f: 40 },
      { t: 16.0, p: V(7.4, 1.3, -7.15), l: () => BT.clone().lerp(chest(TC).add(V(0, 0.4, 0)), 0.6), f: 44 },
      { t: 16.94, p: V(7.45, 1.5, -6.55), l: () => chest(TC).add(V(0, 0.25, 0)).lerp(BT, 0.2), f: 46 }];
    const r = path(t, K, { v0: true });
    const tk = sm(t, 15.9, 16.45);
    pose(TC, t, { pos: CP5, yaw: -1.25, look: BT.clone().lerp(r.pos, tk), lookW: 0.85, headTilt: 0.05 + 0.28 * tk, jaw: 0.05, breathe: 1.1, twitch: false });
    r.ap = 0.0016; r.dust = 0.45; r.shaft = 0.35;
    r.light = () => { party(CP5, 0.9, 0xff4aa0); L.spot(L.key, V(6.5, 3.4, -7.4), BT, 26, 0xffe8cc, 0.32); L.key.penumbra = 0.6; L.pt(1, V(8.6, 2.2, -7.2), 0.8, 0x7a5cff, 4); };
    r.pre = () => GL.set(TC, r.pos, 0.85, 0.03, 0.035);
    return r;
  } });

  // ===== 6–7) 16,94 – 25,51 A TEORIA: no SALAO PRINCIPAL ela vem andando COM bico, para, leva as maos ao bico e ARRANCA no
  // "peca" (21,27); olha a peca e depois a lente; no 7) SOLTA o bico (22,95): ele cai, quica e assenta; boca abre nos dentes.
  const W6 = planWalk(TC, { p0: V(21.85, 0, -25.2), p1: V(21.85, 0, -21.55), t0: 17.0, t1: 19.75, step: 0.62, lift: 0.1 });
  const TG = 21.12, TPULL = 21.27, TREL = 22.95;
  let G6 = null;   // bico no espaco da mao direita (pega no TG)
  const rmPose = (t, look, lookW = 0.9, o = {}) => {
    const q0 = new THREE.Quaternion();
    const rise = sm(t, 20.05, 20.72), pull = sm(t, TG, TPULL + 0.1), hold = sm(t, 21.4, 21.9), relL = sm(t, 21.4, 21.85), show = sm(t, 22.3, 22.75);
    const drop = t > TREL ? sm(t, TREL, TREL + 0.5) : 0;
    const P = { walk: W6, look, lookW, twitch: false, lean: 0.03 - 0.07 * gauss(t, TPULL + 0.05, 0.08), jaw: t > TPULL ? 0.06 : 0,
      headTilt: 0.04 - 0.1 * gauss(t, TPULL + 0.03, 0.07) + 0.12 * show,
      hands: { L: { curl: 0.55 * rise * (1 - relL) }, R: { curl: t > TREL ? 0.35 * (1 - drop) : 0.55 * rise } },
      extra: c => {
        c.root.updateMatrixWorld(true); c.root.getWorldQuaternion(q0); const fw = V(0, 0, 1).applyQuaternion(q0), sd = V(1, 0, 0).applyQuaternion(q0);
        const bc = V().setFromMatrixPosition(onHeadM());
        const tug = fw.clone().multiplyScalar(0.3 * pull).add(V(0, -0.12 * pull, 0));
        const grip = s => bc.clone().addScaledVector(sd, (s === 'L' ? 1 : -1) * 0.13).addScaledVector(fw, -0.02).add(V(0, -0.07, 0)).add(tug);
        const chestP = chest(c);
        const holdP = chestP.clone().addScaledVector(fw, 0.42).addScaledVector(sd, -0.1).add(V(0, 0.12 + 0.12 * show, 0));
        const R = grip('R').lerp(holdP, hold);
        const Lr = grip('L').lerp(chestP.clone().addScaledVector(sd, 0.25).addScaledVector(fw, 0.12).add(V(0, -0.25, 0)), relL);
        reach(c, 'L', Lr, rise * (1 - relL * 0.999), V(0.7, -0.7, -0.2).normalize());
        reach(c, 'R', R.add(V(0, -0.05 * drop, 0.02 * drop)), rise, V(-0.7, -0.7, -0.2).normalize());
      } };
    pose(TC, t, Object.assign(P, o));
  };
  const beakAt = (t, look) => {   // decide onde esta o bico no instante t (no rosto, na mao, caindo, no chao)
    if (t < TG) { beakOn(true); PROP.visible = false; return; }
    if (!G6) { rmPose(TG, look); G6 = handM('R').invert().multiply(onHeadM()); rmPose(t, look); }
    beakOn(false);
    if (t < TREL) { setProp(handM('R').multiply(G6)); return; }
    const t0 = TREL; rmPose(t0, look); const M0 = handM('R').multiply(G6); rmPose(t, look);
    setProp(drop(M0, V(0.05, -0.3, 0.25), V(2.8, 1.2, -1.5), t - t0));
  };
  SH.push({ a: 16.94, b: 22.84, name: 'arranca', vis: ['tchica', 'tfreddy', 'tbonnie'], seen: { tchica: [16.94, 22.84] }, noMove: 1, fn: (t) => {
    const K = [
      { t: 16.94, p: V(19.7, 3.6, -16.2), l: V(22.6, 1.2, -25.8), f: 52 },
      { t: 18.6, p: V(20.9, 2.0, -19.45), l: () => chest(TC).add(V(0, 0.1, 0)), f: 46 },
      { t: 19.9, p: V(24.2, 1.55, -20.0), l: () => chest(TC).add(V(0, 0.25, 0)), f: 42 },
      { t: 21.2, p: V(22.75, 1.75, -19.95), l: () => head(TC).add(V(0, -0.3, 0)), f: 38 },
      { t: 22.84, p: V(22.25, 1.8, -19.85), l: () => head(TC).add(V(0, -0.35, 0)), f: 36 }];
    const r = path(t, K, { v0: true, v1: true }); r.whip = whip5(t, 16.94, 22.84, 1, 0, 0.3);
    const lk = sm(t, 21.55, 21.9) * (1 - sm(t, 22.25, 22.6));
    const lookP = r.pos.clone().lerp(V(21.85, 1.5, -20.9), lk);
    const blk = t > TPULL + 0.02; blackEyes(TC, blk);
    rmPose(t, lookP, 0.85); beakAt(t, lookP);
    stageToys(t, chest(TC), 0.4);
    r.shake = impact(t, TPULL, 0.012, 9);
    r.ap = 0.0013; r.dust = 0.5; r.shaft = 0.45;
    r.light = () => { cold(0.07); L.pt(6, V(22.5, 3.8, -19.5), 3.2, 0x8f9cff, 12); L.spot(L.key, V(23.8, 3.8, -18.4), chest(TC).add(V(0, 0.4, 0)), 38, 0xfff0dc, 0.42); L.key.penumbra = 0.6;
      L.spot(L.rim, V(20.0, 3.4, -24.6), head(TC), 36, 0x8a63ff, 0.6); L.ac(0, V(19.5, 0.8, -20.0), head(TC), 10, 0xff3a9a, 0.5); L.ac(1, V(25.5, 0.6, -22.0), V(23.6, 1.6, -30), 16, 0x3aa0ff, 0.6); L.pt(4, V(23.6, 3.4, -27.5), 1.6, 0xb4bedc, 9); };
    r.pre = () => { if (blk) GL.set(TC, r.pos, 0.8, 0.03, 0.035); };
    return r;
  } });
  SH.push({ a: 22.84, b: 25.51, name: 'dentes', vis: ['tchica'], seen: { tchica: [23.9, 25.51] }, noMove: 1, fn: (t) => {
    blackEyes(TC, true);
    const lookP = V(22.6, 1.0, -19.6);
    const K = [
      { t: 22.84, p: V(20.6, 1.45, -20.3), l: () => chest(TC).add(V(0, 0.05, 0)), f: 44 },
      { t: 23.6, p: V(21.3, 0.42, -19.8), l: V(21.85, 0.85, -21.4), f: 62 },
      { t: 24.35, p: V(21.3, 1.0, -19.65), l: () => chest(TC).add(V(0, 0.1, 0)), f: 42 },
      { t: 25.51, p: V(21.65, 1.72, -20.0), l: () => head(TC).add(V(0, -0.05, 0)), f: 34 }];
    const r = path(t, K, { v1: true });
    const op = sm(t, 24.5, 24.95);
    rmPose(t, lookP.clone().lerp(r.pos, sm(t, 23.9, 24.5)), 0.9, { jaw: 0.06 + 0.32 * op, headTilt: 0.06 - 0.08 * op, lean: 0.05 + 0.08 * op });
    beakAt(t, lookP);
    r.ap = 0.0016; r.dust = 0.5; r.shaft = 0.35;
    r.light = () => { cold(0.05); L.pt(6, V(22.5, 3.8, -19.5), 2.0, 0x8f9cff, 12); L.spot(L.key, V(22.2, 0.25, -19.2), head(TC), 26 + 18 * op, 0xffe6c8, 0.38); L.key.penumbra = 0.5;
      L.spot(L.rim, V(20.0, 3.4, -24.6), head(TC), 36, 0x8a63ff, 0.6); L.pt(0, V(21.8, 0.5, -20.2), 0.8, 0xdfe8ff, 2.5); };
    r.pre = () => GL.set(TC, r.pos, 0.9, 0.03, 0.035);
    return r;
  } });

  // ===== 8) 25,51 – 29,45 "do endoesqueleto, o que facilita na hora de dar o jumpscare e atacar o jogador." — POV do guarda:
  // ela na entrada do escritorio sob a lanterna falhando, se inclina; "jumpscare" (27,59) BOTE na lente; estatica no fim.
  const EF = V(0.2, 0, 0.7);
  SH.push({ a: 25.51, b: 29.45, name: 'bote', vis: ['tchica'], noMove: 1, fn: (t) => {
    beakOn(false); blackEyes(TC, true);
    const k = e_io(clamp((t - 27.55) / 0.3)), lean = sm(t, 25.7, 27.3);
    const p = V(0.2, 0, mix(0.7, 3.55, k));
    const pos = POV.clone().add(V(0.02 * Math.sin(t * 1.7), 0.01 * Math.sin(t * 2.3), -0.15 * k)).add(hand(t, 1, 61));
    pose(TC, t, { pos: p, yaw: 0.0, look: pos, lookW: 1, jaw: 0.1 * lean + 0.5 * k, lean: 0.1 * lean + 0.25 * k, headTilt: 0.18 * lean * (1 - k) + 0.05 * Math.sin(t * 40) * k, twitch: false, crouch: 0.05 * lean,
      arms: c => { for (const s of ['L', 'R']) { c.add('bip_upperArm_' + s, qAxis(X, -0.7 * k)); c.add('bip_lowerArm_' + s, qAxis(X, -0.25 * k)); } }, hands: { L: { spread: k }, R: { spread: k } } });
    const r = { pos, tgt: V(0.25, 1.45, -3).lerp(head(TC).add(V(0, -0.12, 0)), 0.6 + 0.4 * k), fov: mix(48, 64, k) };
    r.shake = impact(t, 27.62, 0.045, 6).add(impact(t, 28.25, 0.03, 7));
    const fl = t < 27.5 ? ((Math.abs(t - 26.15) < 0.05 || Math.abs(t - 26.85) < 0.07 || Math.abs(t - 27.05) < 0.03) ? 0.08 : 1) : 1;
    r.ap = 0; r.light = () => { office(0.9); torch(V(0.45, 1.5, 5.2), chest(TC), 75 * fl, 0.26); L.spot(L.rim, V(-1.4, 2.8, -2.0), head(TC), 28, 0x8a63ff, 0.6); };
    r.fx = g => { g.uStatic.value = smooth((t - 28.55) / 0.6) + 0.2 * gauss(t, 26.85, 0.05); g.uFlash.value = 0.22 * gauss(t, 27.64, 0.04); };
    r.pre = () => GL.set(TC, r.pos, 0.95 * fl, 0.03, 0.035);
    return r;
  } });

  // ===== 9) 29,45 – 31,23 "Mas o buraco e mais embaixo." — PRIZE CORNER no escuro: o bico largado no chao ao lado da caixa de
  // presente; "mais embaixo" a camera DESCE rapido rente a caixa ate o chao. La no fundo escuro, os olhos dela.
  const BP = V(29.35, 0.055, -14.05), CP9 = V(31.05, 0, -12.35);   // balcao x 31,1..31,9 z -15,85..-13,85; parede x 32,9
  SH.push({ a: 29.45, b: 31.23, name: 'buraco', vis: ['tchica'], seen: {}, noMove: 1, fn: (t) => {
    beakOn(false); blackEyes(TC, true); setProp(restM(BP, -0.6));
    pose(TC, t, { pos: CP9, yaw: -2.36, look: V(29.6, 0.3, -14.2), lookW: 0.8, headTilt: 0.18, breathe: 0.8, twitch: false });
    const K = [
      { t: 29.45, p: V(30.2, 2.45, -15.9), l: V(29.95, 0.8, -13.2), f: 50 },
      { t: 30.25, p: V(29.75, 2.0, -15.45), l: BP.clone().add(V(0.3, 0.4, 0.4)), f: 46 },
      { t: 31.23, p: V(29.05, 0.3, -14.95), l: BP.clone().add(V(0.25, 0.03, 0)), f: 44 }];
    const r = path(t, K, { v1: true });
    r.ap = 0.002; r.dust = 0.6; r.shaft = 0.5;
    r.light = () => { cold(0.04); L.spot(L.key, V(28.4, 3.6, -15.6), BP, 30, 0xe8eeff, 0.3); L.key.penumbra = 0.6; L.spot(L.rim, V(32.2, 2.7, -12.3), V(29.96, 1.0, -12.6), 18, 0x8a63ff, 0.6); L.pt(1, V(29.96, 1.15, -13.6), 0.6, 0xff4aa0, 3); };
    r.fx = g => { g.uStatic.value = 0.55 * (1 - smooth((t - 29.45) / 0.22)); };
    r.pre = () => GL.set(TC, r.pos, 0.9, 0.035, 0.035);
    return r;
  } });

  // ===== 10) 31,23 – 34,85 "O proprio criador, Scott Cawthon, ja provocou os fas com isso." — GAME AREA: a tela do fliperama
  // mostra uma imagem-teaser escura (estilo dos teasers do jogo) com a Toy Chica sem bico; "provocou" (33,23) a imagem clareia.
  // A Toy Chica real fica ao lado do fliperama, na luz da tela. Travelling em ARCO ate a tela.
  const tzCv = document.createElement('canvas'); tzCv.width = 300; tzCv.height = 240; const tzG = tzCv.getContext('2d');
  const tzTex = new THREE.CanvasTexture(tzCv); tzTex.colorSpace = THREE.SRGBColorSpace;
  const drawTeaser = (t, br) => { const g = tzG, W = 300, H = 240; g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    g.save(); g.globalAlpha = 0.25 + 0.75 * br; g.translate(W / 2, H / 2 + 6);
    g.fillStyle = '#d9a514'; g.beginPath(); g.ellipse(0, 0, 78, 74, 0, 0, 7); g.fill();                       // cabeca
    g.fillStyle = '#e0457b'; for (const x of [-56, 56]) { g.beginPath(); g.arc(x, 18, 17, 0, 7); g.fill(); }  // bochechas
    for (const x of [-30, 30]) { g.fillStyle = '#050505'; g.beginPath(); g.ellipse(x, -16, 20, 24, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 2, -14, 4.5, 0, 7); g.fill(); }
    g.fillStyle = '#1a0d08'; g.beginPath(); g.ellipse(0, 34, 40, 17, 0, 0, 7); g.fill();                       // boca aberta
    g.fillStyle = '#e8e2d2'; for (let i = -3; i <= 3; i++) { g.fillRect(i * 10 - 4, 21, 8, 9); g.fillRect(i * 10 - 4, 40, 8, 8); }   // dentes do endo
    g.restore();
    const vg = g.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 190); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${0.95 - 0.4 * br})`); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 700; i++) { const v = Math.random() * 60; g.fillStyle = `rgba(${v},${v},${v},0.35)`; g.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
    g.fillStyle = 'rgba(0,0,0,0.25)'; for (let y = 0; y < H; y += 3) g.fillRect(0, y, W, 1); tzTex.needsUpdate = true; };
  const ARC = new THREE.Group(); ARC.position.set(25.9, 0, -10.75); scene.add(ARC); ARC.visible = false;
  { const dark = new THREE.MeshStandardMaterial({ color: 0x17121f, roughness: 0.55, metalness: 0.2 }), side = new THREE.MeshStandardMaterial({ color: 0x3b1f6e, roughness: 0.6 });
    const add = (geo, m, x, y, z, rx = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.x = rx; o.castShadow = o.receiveShadow = true; ARC.add(o); return o; };
    add(new THREE.BoxGeometry(0.78, 1.05, 0.72), dark, 0, 0.525, 0); add(new THREE.BoxGeometry(0.78, 0.18, 0.42), dark, 0, 1.0, 0.24, -0.35); add(new THREE.BoxGeometry(0.78, 0.82, 0.5), dark, 0, 1.45, -0.08);
    add(new THREE.BoxGeometry(0.04, 1.9, 0.76), side, -0.41, 0.95, 0); add(new THREE.BoxGeometry(0.04, 1.9, 0.76), side, 0.41, 0.95, 0);
    const mq = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, '#2a0b4a'); gr.addColorStop(0.5, '#6a2bb5'); gr.addColorStop(1, '#2a0b4a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 64);
      g.fillStyle = '#ffd21e'; for (let i = 0; i < 26; i++) g.fillRect((i * 37) % 250, (i * 23) % 58, 4, 4); return c; })()); mq.colorSpace = THREE.SRGBColorSpace;
    add(new THREE.BoxGeometry(0.78, 0.22, 0.3), new THREE.MeshBasicMaterial({ map: mq }), 0, 1.98, -0.02);
    add(new THREE.SphereGeometry(0.03), new THREE.MeshStandardMaterial({ color: 0xc41e2a, roughness: 0.3 }), -0.15, 1.17, 0.26);
    add(new THREE.PlaneGeometry(0.68, 0.56), new THREE.MeshStandardMaterial({ color: 0x050407, roughness: 0.4 }), 0, 1.47, 0.205, -0.12);
    const scr = add(new THREE.PlaneGeometry(0.6, 0.48), new THREE.MeshBasicMaterial({ map: tzTex, toneMapped: false }), 0, 1.47, 0.212, -0.12); scr.userData.noCheck = true; ARC.userData.scr = scr; }
  const CP10 = V(27.0, 0, -10.45);
  SH.push({ a: 31.23, b: 34.85, name: 'criador', vis: ['tchica'], seen: { tchica: [31.23, 33.9] }, noMove: 1, fn: (t) => {
    ARC.visible = true; beakOn(false); blackEyes(TC, true);
    const br = sm(t, 33.15, 33.6) * (0.85 + 0.15 * Math.sin(t * 13));
    drawTeaser(t, br);
    const scr = ARC.userData.scr; scr.updateMatrixWorld(true); const sc = scr.getWorldPosition(V());
    const K = [
      { t: 31.23, p: V(23.6, 1.5, -7.4), l: () => sc.clone().lerp(chest(TC), 0.5), f: 44 },
      { t: 32.6, p: V(24.7, 1.55, -8.1), l: () => sc.clone().lerp(chest(TC), 0.35), f: 42 },
      { t: 34.85, p: V(25.85, 1.5, -9.25), l: () => sc.clone().add(V(0.12, -0.02, 0)), f: 40 }];
    const r = path(t, K, { v0: true, v1: true }); r.whip = whip5(t, 31.23, 34.85, 0, 0);
    pose(TC, t, { pos: CP10, yaw: -0.55, look: sc.clone().lerp(r.pos, sm(t, 33.3, 33.9)), lookW: 0.85, headTilt: 0.2, breathe: 0.9, twitch: false, jaw: 0.05 });
    r.ap = 0.0016; r.dust = 0.5; r.shaft = 0.3;
    r.light = () => { cold(0.04); L.pt(0, sc.clone().add(V(0, 0, 0.5)), 1.6 + 3.5 * br, 0xd8c8a0, 4); L.spot(L.rim, V(28.6, 3.0, -12.4), head(TC), 26, 0x8a63ff, 0.6); L.spot(L.key, V(24.0, 3.4, -6.8), V(25.9, 1.3, -10.6), 14, 0xc8d4f0, 0.55); L.ac(0, V(23.0, 0.5, -9.0), V(25.9, 1.6, -10.6), 8, 0x3aa0ff, 0.6); };
    r.fx = g => { g.uStatic.value = 0.12 * gauss(t, 33.2, 0.06) + 0.85 * smooth((t - 34.6) / 0.25); };
    r.pre = () => GL.set(TC, r.pos, 0.8, 0.03, 0.035);
    return r;
  } });

  // ===== 14) 49,87 – 53,61 "pesadelos daquela crianca, baseados nos brinquedos que ela via." — PESADELO: MATCH do rostinho do
  // bonequinho pro rosto da Toy Chica gigante numa Party Room escura (esq. cima), so lanterna; ela avanca e a camera recua
  // (pull-out); no fim empurra de novo pro rosto (match de volta pro bonequinho).
  const W14 = planWalk(TC, { p0: V(-4.05, 0, -21.3), p1: V(-4.05, 0, -18.4), t0: 50.2, t1: 53.0, step: 0.6, lift: 0.1 });
  SH.push({ a: 49.87, b: 53.61, name: 'pesadelo', vis: ['tchica'], noMove: 1, fn: (t) => {
    beakOn(false); blackEyes(TC, true);
    const face = () => head(TC).add(V(0, 0.08, 0));
    const K = [
      { t: 49.87, p: () => face().add(V(0.0, 0.02, 0.95)), l: () => face().add(V(0, -0.06, 0)), f: 40 },
      { t: 51.4, p: () => face().add(V(0.25, -0.35, 1.9)), l: () => chest(TC).add(V(0, 0.3, 0)), f: 44 },
      { t: 52.6, p: () => face().add(V(0.15, -0.25, 1.55)), l: () => chest(TC).add(V(0, 0.4, 0)), f: 42 },
      { t: 53.61, p: () => face().add(V(0.0, 0.02, 0.88)), l: () => face().add(V(0, -0.05, 0)), f: 38 }];
    pose(TC, t, { walk: W14, look: V(-4.05, 1.7, -14), lookW: 0.95, headTilt: 0.1 + 0.06 * Math.sin(t * 1.3), jaw: 0.1 + 0.08 * Math.sin(t * 2.1), twitch: false });
    const r = path(t, K, { v1: true });
    r.ap = 0.0016; r.dust = 0.6; r.shaft = 0.5;
    const fl = (Math.abs(t - 51.1) < 0.04 || Math.abs(t - 52.2) < 0.05) ? 0.15 : 1;
    r.light = () => { cold(0.03); torch(V(-3.6, 1.6, -15.2), chest(TC).add(V(0, 0.3, 0)), 80 * fl, 0.28); L.spot(L.rim, V(-6.2, 3.3, -22.5), head(TC), 30, 0xb43cff, 0.6); L.pt(1, V(-2.9, 0.5, -19.0), 0.7, 0x3aa0ff, 3.5); };
    r.fx = g => { g.uStatic.value = 0.12 + 0.2 * (1 - fl); g.uCA.value = 0.003; };
    r.pre = () => GL.set(TC, r.pos, 0.95, 0.03, 0.035);
    return r;
  } });

  // ===== 16) 55,49 – 60,00 "ou ela so tira o bico para ficar assustadora mesmo? Comenta ai e me segue para mais misterios." —
  // DE VOLTA AO SHOW STAGE (fecha o circulo): no pe do palco, no escuro, segurando o bico; "tira o bico" mostra a peca;
  // "assustadora" se inclina sorrindo com os dentes; "Comenta ai" RECOLOCA o bico, os spots do palco acendem e os olhos voltam
  // azuis; acena; "misterios" (59,19) tudo apaga e so sobram os olhos.
  const FP = V(23.75, 0, -27.0), TON = 58.45, TOFF = 59.3;
  const fimPose = (t, look) => {
    const q0 = new THREE.Quaternion();
    const showB = sm(t, 55.7, 56.1) * (1 - sm(t, 56.5, 56.9)), back = sm(t, 57.9, TON - 0.05), on = t > TON;
    const wave = sm(t, 58.6, 58.9) * (1 - sm(t, 59.35, 59.7)), wv = Math.sin((t - 58.6) * 10);
    const sc = sm(t, 56.75, 57.2) * (1 - sm(t, 57.7, 58.0));
    pose(TC, t, { pos: FP, yaw: 0.12, look, lookW: 0.95, twitch: false, jaw: on ? 0.04 : 0.08 + 0.28 * sc, lean: 0.03 + 0.16 * sc, headTilt: 0.05 + 0.22 * sc + 0.15 * wave, crouch: 0.04 * sc,
      hands: { R: { curl: on ? 0 : 0.55 }, L: { curl: 0.5 * back * (on ? 0 : 1) } },
      extra: c => {
        c.root.updateMatrixWorld(true); c.root.getWorldQuaternion(q0); const fw = V(0, 0, 1).applyQuaternion(q0), sd = V(1, 0, 0).applyQuaternion(q0);
        const chestP = chest(c), bc = V().setFromMatrixPosition(onHeadM());
        const holdP = chestP.clone().addScaledVector(fw, 0.42).addScaledVector(sd, -0.1).add(V(0, 0.18, 0));
        const showP = chestP.clone().addScaledVector(fw, 0.62).addScaledVector(sd, -0.18).add(V(0, 0.32, 0));
        const gripR = bc.clone().addScaledVector(sd, -0.13).addScaledVector(fw, -0.02).add(V(0, -0.07, 0)), gripL = bc.clone().addScaledVector(sd, 0.13).addScaledVector(fw, -0.02).add(V(0, -0.07, 0));
        if (!on) { reach(c, 'R', holdP.clone().lerp(showP, showB).lerp(gripR, back), 1, V(-0.7, -0.7, -0.2).normalize()); reach(c, 'L', gripL, back, V(0.7, -0.7, -0.2).normalize()); }
        else { const rel = 1 - sm(t, TON, TON + 0.35); reach(c, 'R', gripR, rel, V(-0.7, -0.7, -0.2).normalize()); reach(c, 'L', gripL, rel, V(0.7, -0.7, -0.2).normalize()); if (wave > 0.01) waveArm(wave, wv)(c); }
      } });
  };
  SH.push({ a: 55.49, b: 60.0, name: 'fim', vis: ['tchica', 'tfreddy', 'tbonnie'], seen: { tchica: [55.49, 59.4] }, noMove: 1, fn: (t) => {
    const on = t > TON;
    const K = [
      { t: 55.49, p: V(26.1, 0.75, -24.6), l: () => chest(TC).add(V(0, 0.2, 0)), f: 44 },
      { t: 56.9, p: V(24.9, 1.15, -24.75), l: () => chest(TC).add(V(0, 0.35, 0)), f: 40 },
      { t: 58.4, p: V(23.3, 1.45, -24.95), l: () => chest(TC).add(V(0, 0.38, 0)), f: 42 },
      { t: 60.0, p: V(23.5, 1.62, -25.55), l: () => head(TC).add(V(0, -0.2, 0)), f: 40 }];
    const r = path(t, K, { v1: true }); r.whip = whip5(t, 55.49, 60.0, -1, 0, 0.3);
    fimPose(t, r.pos);
    if (!G6) { rmPose(TG, r.pos); G6 = handM('R').invert().multiply(onHeadM()); fimPose(t, r.pos); }
    if (on) { beakOn(true); PROP.visible = false; } else { beakOn(false); setProp(handM('R').multiply(G6)); }
    const dark = t > TOFF; blackEyes(TC, !on || dark);
    stageToys(t, chest(TC), 0.45);
    const lit = on ? 1 - sm(t, TOFF, TOFF + 0.25) : 0, pop = on ? sm(t, TON, TON + 0.18) : 0;
    r.ap = 0.0014; r.dust = 0.55; r.shaft = 0.45 * lit;
    r.light = () => { if (lit > 0.02) stage(1.05 * lit * pop + 0.0001, V(23.75, 0, -27.0)); else { cold(0.03); }
      if (!on) { L.spot(L.key, V(25.2, 0.3, -24.8), head(TC), 30, 0xffe6c8, 0.38); L.key.penumbra = 0.5; L.spot(L.rim, V(23.0, 3.8, -29.5), head(TC), 32, 0x8a63ff, 0.6); L.pt(0, V(24.6, 1.0, -25.6), 0.5, 0x3aa0ff, 3); } };
    r.fx = g => { g.uFlash.value = 0.25 * gauss(t, TON + 0.05, 0.06); };
    r.pre = () => { if (!on || dark) GL.set(TC, r.pos, dark ? 1 : 0.85, 0.03, 0.035); };
    return r;
  } });

  // exportados pros proximos planos (mesmo arquivo)
  Object.assign(ctx, { _b: { beakOn, PROP, setProp, onHeadM, handM, drop, restM, reach, blackEyes, GL, hud, cold, torch, office, party, stage, stageToys, waveArm, POV, SC } });
  return SH;
}
