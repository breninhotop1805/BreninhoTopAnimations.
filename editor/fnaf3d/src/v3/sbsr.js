// Video 7 rev2 — SALA SECRETA atras da parede do boliche (Ruin), construida aqui (sem mapa), na escala dos Glamrocks (~3 m):
// camarim abandonado do Bonnie — cartazes rasgados, neon BONNIE quebrado, espelho de camarim com lampadas estouradas, cabos
// soltando faisca, caixas, luz de emergencia vermelha, poeira. Corpo do Glamrock Bonnie (quebrado) SENTADO contra a parede do fundo.
// Planos: 'acha' 27,37–29,33, 'rosto' 29,33–30,73, 'perfil' 30,73–32,95, 'braco' 32,95–34,93, 'marcas' 34,93–38,19,
// 'tinta' 38,19–39,73, 'vira' 45,33–47,67, 'final' 47,67–49,68.
import * as THREE from 'three';
import { clamp, smooth, hash } from '../core.js';
import { pose } from '../anim.js';
import { qAxis } from '../rig.js';
import { V } from '../v2/common.js';
import { DecalGeometry } from 'three/addons/geometries/DecalGeometry.js';
import { path, rl, whip5 } from './cam5.js';
import { armTo, cone, puffs, rubble, pile, flashlight, softTex, sparks } from './sbkit.js';
import { neonSign, star } from './sbprops.js';

const sm = (t, a, b) => smooth(rl(t, a, b));
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
function canvasTex(w, h, draw, rep) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } t.anisotropy = 4; return t; }
const concrete = (base, seed) => (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 9000; i++) { const v = 30 + 70 * r(); g.fillStyle = `rgba(${v},${v},${v * 0.95},${0.08 + 0.12 * r()})`; const z = 1 + 4 * r(); g.fillRect(r() * w, r() * h, z, z); }
  for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h, rr = 20 + 90 * r(); const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(10,9,6,${0.25 + 0.25 * r()})`); gr.addColorStop(1, 'rgba(10,9,6,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 2; for (let i = 0; i < 7; i++) { g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (r() - 0.5) * 60; y += 10 + 30 * r(); g.lineTo(x, y); } g.stroke(); }
};

export async function build(ctx) {
  const { C, L, scene } = ctx; if (C.cassie) C.cassie.maxDown = 0.2;
  const { bonnie_broken: BB, cassie: K } = C;
  ctx.map.visible = false;   // chao padrao do mapa vazio (disco escuro em y 0)
  const W = 4.0, ZB = -3.6, ZF = 4.4, HT = 4.4;
  // ---- sala
  const ROOM = new THREE.Group(); scene.add(ROOM);
  const wallM = new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, concrete('#4a4844', 3), [3, 1.4]), color: 0x8a8680, roughness: 0.95 });
  const floorM = new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, concrete('#3c3a36', 11), [3, 3]), color: 0x8a8680, roughness: 0.8, metalness: 0.05 });
  const plane = (w, h, m, p, ry, rx = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.copy(p); o.rotation.set(rx, ry, 0); o.rotation.order = 'YXZ'; ROOM.add(o); return o; };
  plane(2 * W, ZF - ZB, floorM, V(0, 0, (ZF + ZB) / 2), 0, -Math.PI / 2);
  plane(2 * W, ZF - ZB, wallM, V(0, HT, (ZF + ZB) / 2), 0, Math.PI / 2);
  plane(2 * W, HT, wallM, V(0, HT / 2, ZB), 0); plane(ZF - ZB, HT, wallM, V(-W, HT / 2, (ZF + ZB) / 2), Math.PI / 2); plane(ZF - ZB, HT, wallM, V(W, HT / 2, (ZF + ZB) / 2), -Math.PI / 2);
  plane(2 * W, HT, wallM, V(0, HT / 2, ZF), Math.PI);
  const metal = new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.45, metalness: 0.85 });
  const rust = new THREE.MeshStandardMaterial({ color: 0x3a2618, roughness: 0.8, metalness: 0.4 });
  const cyl = (r, len, m, p, rot) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 14), m); o.position.copy(p); o.rotation.set(...rot); ROOM.add(o); return o; };
  cyl(0.09, 2 * W, metal, V(0, HT - 0.25, ZB + 0.25), [0, 0, Math.PI / 2]); cyl(0.06, 2 * W, rust, V(0, HT - 0.48, ZB + 0.2), [0, 0, Math.PI / 2]);
  cyl(0.07, HT, metal, V(-W + 0.25, HT / 2, ZB + 0.35), [0, 0, 0]); cyl(0.05, ZF - ZB, rust, V(W - 0.2, HT - 0.3, 0.5), [Math.PI / 2, 0, 0]);
  // fios pendurados (curvas) — balancam de leve
  const cableM = new THREE.MeshStandardMaterial({ color: 0x0c0c0e, roughness: 0.6 });
  const CABLES = [[-1.6, -2.0, 1.6], [1.3, -2.6, 2.0], [0.5, 0.6, 1.2], [-2.6, 1.4, 2.3], [2.6, -0.4, 1.5], [-0.6, -0.8, 2.6]].map(([x, z, drop], i) => {
    const pts = []; for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push(V(x + 0.35 * Math.sin(u * 3 + i), HT - drop * Math.sin(u * Math.PI * 0.5), z + 0.3 * u)); }
    const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.012, 6), cableM); ROOM.add(o); return o; });
  // caixas e placas encostadas
  const crateM = new THREE.MeshStandardMaterial({ color: 0x3a3226, roughness: 0.9 });
  [[-3.2, 0.4, -2.9, 0.8, 0.8, 0.8, 0.3], [-3.25, 1.12, -2.85, 0.6, 0.6, 0.6, 0.8], [-3.3, 0.35, 1.6, 0.7, 0.7, 1.1, 0.1], [3.2, 0.4, 1.8, 0.8, 0.8, 0.8, -0.2]].forEach(([x, y, z, a, b, c, ry]) => { const o = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), crateM); o.position.set(x, y, z); o.rotation.y = ry; ROOM.add(o); });
  // luminaria de emergencia vermelha (a unica luz da sala, falhando)
  const emM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff2a1a).multiplyScalar(2.5), toneMapped: false });
  const em = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.08), emM); em.position.set(-1.0, 3.4, ZB + 0.05); ROOM.add(em);
  // cartazes rasgados do Glamrock Bonnie, neon BONNIE quebrado, espelho de camarim, fios de luzinha
  const poster = (title, sub, col, seed) => canvasTex(360, 520, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a2a8a'); gr.addColorStop(1, '#4a0a5a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 14; i++) { g.strokeStyle = `rgba(255,${100 + 10 * i},220,0.25)`; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 60 + i * 30); g.lineTo(w, 20 + i * 34); g.stroke(); }
    g.fillStyle = '#ffd23a'; star(g, w / 2, 190, 110); g.fill(); g.fillStyle = col; g.font = 'bold 50px Arial Black, Impact, sans-serif'; g.textAlign = 'center'; g.fillText(title, w / 2, 380); g.fillStyle = '#fff'; g.font = 'bold 30px Arial'; g.fillText(sub, w / 2, 430);
    g.globalCompositeOperation = 'destination-out'; let r = seed; const R = () => (r = (r * 9301 + 49297) % 233280) / 233280;
    g.beginPath(); g.moveTo(w, h * (0.4 + 0.3 * R())); for (let k = 0; k < 9; k++) g.lineTo(w - 40 - 80 * R(), h * (0.45 + 0.06 * k)); g.lineTo(w, h); g.closePath(); g.fill();
    g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(20,16,10,${0.25 * R()})`; g.fillRect(R() * w, R() * h, 4, 4); } });
  const pM = (tx) => new THREE.MeshStandardMaterial({ map: tx, transparent: true, roughness: 0.9, color: 0x9a9690 });
  const pst = (tx, x, y, z, ry, rz, s_ = 1) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(1.0 * s_, 1.45 * s_), pM(tx)); o.position.set(x, y, z); o.rotation.set(0, ry, rz); ROOM.add(o); return o; };
  pst(poster('BONNIE', 'GLAMROCK TOUR', '#5ad8ff', 3), -2.4, 2.6, ZB + 0.02, 0, 0.06); pst(poster('ROCK!', 'COM O BONNIE', '#ff5ad0', 9), 2.5, 2.4, ZB + 0.02, 0, -0.1, 0.9);
  pst(poster('BONNIE', 'AO VIVO', '#ffd23a', 17), -W + 0.02, 2.3, -0.6, Math.PI / 2, 0.08, 1.1); pst(poster('GLAMROCK', 'BONNIE', '#5ad8ff', 23), W - 0.02, 2.5, 0.4, -Math.PI / 2, -0.05);
  const neon = neonSign(scene, 'BONNIE', '#38d8ff', 2.8, 0.95); neon.position.set(0.2, 3.55, ZB + 0.05); neon.rotation.z = -0.09; ROOM.add(neon);
  const mirG = new THREE.Group(); ROOM.add(mirG); mirG.position.set(W - 0.05, 0, -2.0); mirG.rotation.y = -Math.PI / 2;
  const mfr = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.2, 0.06), new THREE.MeshStandardMaterial({ color: 0x241a30, roughness: 0.5 })); mfr.position.set(0, 2.1, 0); mirG.add(mfr);
  const mgl = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.95), new THREE.MeshStandardMaterial({ color: 0x6a7890, metalness: 1, roughness: 0.25 })); mgl.position.set(0, 2.1, 0.035); mirG.add(mgl);
  const crack = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.95), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(256, 200, (g, w, h) => { g.strokeStyle = 'rgba(230,235,255,0.7)'; g.lineWidth = 1.5; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(90, 80); let x = 90, y = 80; for (let k = 0; k < 5; k++) { const a = i * 0.52 + k * 0.2; x += Math.cos(a) * 22; y += Math.sin(a) * 22; g.lineTo(x, y); } g.stroke(); } }) })); crack.position.set(0, 2.1, 0.037); mirG.add(crack);
  const MB = []; for (let i = 0; i < 10; i++) { const top = i < 5; const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffd9a0, emissiveIntensity: 0 })); b.position.set(top ? -0.6 + i * 0.3 : (i < 8 ? -0.72 : 0.72), top ? 2.72 : 1.7 + ((i - 5) % 3) * 0.35, 0.06); mirG.add(b); MB.push(b); }
  const desk = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.55), new THREE.MeshStandardMaterial({ color: 0x2a1e18, roughness: 0.7 })); desk.position.set(0, 1.05, 0.28); mirG.add(desk);
  const legM = new THREE.MeshStandardMaterial({ color: 0x1a1410 }); for (const x of [-0.72, 0.72]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.05, 0.5), legM); l.position.set(x, 0.52, 0.28); mirG.add(l); }
  const lights = []; for (let i = 0; i < 18; i++) { const u = i / 17; const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshStandardMaterial({ color: 0x222222, emissive: [0xff3fc8, 0x38d8ff, 0xffd23a][i % 3], emissiveIntensity: 0 })); b.position.set(-W + 0.6 + u * (2 * W - 1.2), HT - 0.35 - 0.5 * Math.sin(u * Math.PI), ZB + 0.25); ROOM.add(b); lights.push(b); }
  ROOM.traverse(o => { o.userData.noCheck = true; });
  const RB = rubble(scene, [...pile(V(-1.8, 0, -3.0), 22, 1.0, 13, 0.4), ...pile(V(2.0, 0, -3.1), 16, 0.8, 17, 0.32), ...pile(V(0.5, 0, 0.9), 8, 1.6, 21, 0.2),
    ['tile', V(-1.1, 0.03, -0.8), [0.05, 0.4, 0], 1.2], ['beam', V(2.4, 0.5, -2.3), [0.6, 0.4, 0.9], 0.9], ['pipe', V(-2.2, 0.08, 0.6), [Math.PI / 2, 0.6, 0], [1, 1.2, 1]]], 4); RB.on(true);
  const spk = sparks(scene, 40, 0xffd28a);
  const lamp = flashlight(scene);
  const beam = cone(scene, 0xfff1d8, 7, 1.1);
  const dust = puffs(scene, 40, 0x8a8a84);
  const eyeS = [0, 1].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex(), color: 0xff3a5a, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.userData.noCheck = true; s.visible = false; scene.add(s); return s; });

  // ---- corpo SENTADO: coxas pra frente, joelhos meio dobrados, tronco caido pra tras contra a parede, cabeca tombada
  const HIP = V(0, 0.36, -3.05);
  const SIT = { hip: -1.45, knee: 0.55, foot: -0.2, splay: 0.22, lean: -0.18, tilt: 0.42 };
  const sit = (t, o = {}) => { const S = Object.assign({}, SIT, window.__sit || {});
    pose(BB, t, Object.assign({ pos: V(HIP.x, 0, HIP.z + 0.25), yaw: 0.12, breathe: 0, twitch: false, blinks: false, lean: S.lean, headTilt: S.tilt, look: V(0.9, 0, 0.6), lookW: 0.8, expr: 0 }, o));
    for (const s of ['L', 'R']) { const sg = s === 'L' ? 1 : -1; BB.set('bip_hip_' + s, qAxis(X, S.hip).multiply(qAxis(Y, S.splay * sg))); BB.set('bip_knee_' + s, qAxis(X, S.knee * (s === 'L' ? 1 : 0.6))); BB.set('bip_foot_' + s, qAxis(X, S.foot)); }
    BB.root.updateMatrixWorld(true); const hp = BB.wp('bip_hip_L').lerp(BB.wp('bip_hip_R'), 0.5);
    BB.root.position.add(V(HIP.x - hp.x, HIP.y - hp.y, HIP.z - hp.z)); BB.root.updateMatrixWorld(true);
    armTo(BB, 'L', V(HIP.x + 0.74, 0.12, HIP.z + 0.42)); armTo(BB, 'R', V(HIP.x - 0.66, 0.19, HIP.z + 0.66));
    BB.root.updateMatrixWorld(true); };

  // ---- marcas de garra no peito (4 sulcos) + tinta VERDE; decal preso no osso do tronco (posicao achada por raio)
  const clawTex = canvasTex(512, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) { const x0 = 120 + i * 78, y0 = 40 + i * 10, x1 = x0 + 120 - i * 10, y1 = 470 - i * 14;
      for (const [lw, col] of [[34, 'rgba(20,10,10,0.55)'], [20, 'rgba(8,4,4,0.95)'], [6, 'rgba(60,40,36,0.9)']]) { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + 18, (y0 + y1) / 2, x1, y1); g.stroke(); }
      g.strokeStyle = 'rgba(150,140,130,0.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 - 14, y0 + 6); g.quadraticCurveTo((x0 + x1) / 2 + 2, (y0 + y1) / 2, x1 - 14, y1 + 4); g.stroke(); }
  });
  const paintTex = canvasTex(512, 512, (g, w, h) => {   // tinta verde RASPADA: borroes com fiapos + respingos (fosca)
    g.clearRect(0, 0, w, h); let s = 7; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let k = 0; k < 5; k++) { const x0 = 110 + r() * 260, y0 = 140 + r() * 260, ang = -0.35 + r() * 0.3, len = 60 + 110 * r(), wd = 14 + 22 * r();
      for (let j = 0; j < 40; j++) { const o = (r() - 0.5) * wd, l = len * (0.4 + 0.6 * r()); g.strokeStyle = `rgba(${50 + 30 * r()},${170 + 50 * r()},${30 + 25 * r()},${0.35 + 0.45 * r()})`; g.lineWidth = 2 + 3.5 * r();
        g.beginPath(); g.moveTo(x0 - Math.sin(ang) * o, y0 + Math.cos(ang) * o); g.lineTo(x0 - Math.sin(ang) * o + Math.cos(ang) * l, y0 + Math.cos(ang) * o + Math.sin(ang) * l); g.stroke(); } }
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${60 + 25 * r()},${180 + 45 * r()},${36 + 20 * r()},${0.6 + 0.4 * r()})`; g.beginPath(); g.arc(100 + 320 * r(), 80 + 360 * r(), 1.5 + 6 * r() * r(), 0, 6.3); g.fill(); }
  });
  // decal que ABRACA a superficie: geometria da pose atual (skinning "assado") + DecalGeometry; depois preso no osso do tronco
  const dMat = (tex, rough) => new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: rough, metalness: 0, polygonOffset: true, polygonOffsetFactor: -4 });
  const MC = new THREE.MeshStandardMaterial({ map: clawTex, roughness: 1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, fog: true }), MP = dMat(paintTex, 0.85);
  let DEC = null, anchorP = null, anchorN = null;
  const bake = sm_ => { const g = sm_.geometry, n = g.attributes.position.count, pos = new Float32Array(n * 3), v = V();
    for (let i = 0; i < n; i++) { sm_.getVertexPosition(i, v); pos.set([v.x, v.y, v.z], i * 3); }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); if (g.attributes.uv) bg.setAttribute('uv', g.attributes.uv.clone()); if (g.index) bg.setIndex(g.index.clone()); bg.computeVertexNormals();
    const m = new THREE.Mesh(bg); m.matrixWorld.copy(sm_.matrixWorld); m.matrixAutoUpdate = false; return m; };
  const placeDecals = (on) => {
    if (DEC) DEC.forEach(d => (d.visible = on)); if (!on || DEC) return;
    BB.root.updateMatrixWorld(true);
    const meshes = []; BB.root.traverse(o => { if (o.isMesh) meshes.push(o); });
    const c0 = BB.wp('bip_spine').lerp(BB.wp('bip_neck'), 0.25); const fwd = V(Math.sin(0.12), 0, Math.cos(0.12)); const sd = V(Math.cos(0.12), 0, -Math.sin(0.12));
    let best = null;   // casco inteiro (fora do buraco do peito): o lado com a superficie mais na frente
    for (const ox of [0.24, -0.24, 0.18, -0.18]) { const st = c0.clone().addScaledVector(sd, ox).addScaledVector(fwd, 1.2); const R = new THREE.Raycaster(st, fwd.clone().negate(), 0, 2); const h = R.intersectObjects(meshes, false)[0]; if (h && (!best || h.distance < best.distance)) best = h; }
    const p = best ? best.point.clone() : c0.clone().addScaledVector(fwd, 0.3); anchorP = p.clone(); anchorN = fwd.clone();
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(p.clone().add(fwd), p, Y));
    const eul = r => new THREE.Euler().setFromQuaternion(q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(Z, r)));
    const targets = meshes.filter(m => m.isSkinnedMesh || m.isMesh).filter(m => { const b = new THREE.Box3().setFromObject(m); return b.distanceToPoint(p) < 0.45; }).map(m => m.isSkinnedMesh ? bake(m) : m);
    const bone = BB.bones['bip_spine']; DEC = [];
    for (const tm of targets) for (const [mat, sz, r, off] of [[MC, 0.72, 0.25, V()], [MP, 0.7, 0.25, sd.clone().multiplyScalar(0.04)], [MP, 0.45, -0.8, sd.clone().multiplyScalar(-0.3).add(V(0, 0.2, 0))], [MP, 0.4, 1.2, sd.clone().multiplyScalar(0.3).add(V(0, -0.15, 0))]]) {
      const g = new DecalGeometry(tm, p.clone().add(off), eul(r), V(sz, sz, 0.5)); if (!g.attributes.position.count) continue;
      const m = new THREE.Mesh(g, mat); m.userData.noCheck = true; m.renderOrder = 2; scene.add(m); bone.attach(m); DEC.push(m); }
  };
  const eyes = (I, t) => { ['bip_eye_L', 'bip_eye_R'].forEach((b, i) => { const s = eyeS[i]; if (I <= 0.01 || !BB.has(b)) { s.visible = false; return; } s.visible = true; s.position.copy(BB.wp(b)).add(V(0, 0, 0.05)); s.scale.setScalar(0.12 * I * (0.9 + 0.1 * Math.sin(t * 40 + i))); s.material.opacity = Math.min(1, I); }); };

  ctx.extraReset = () => { spk.off(); lamp.off(); beam.off(); dust.off(); if (DEC) DEC.forEach(d => (d.visible = false)); eyeS.forEach(s => (s.visible = false)); };
  ctx.checkAllow = (n, o) => !!(o && o.userData && o.userData.noCheck);
  const roomAmb = (k = 1, emOn = 1) => { L.hemi.intensity = 0.035 * k; L.hemi.color.set(0x7088a0); L.hemi.groundColor.set(0x060606);
    emM.color.set(0xff2a1a).multiplyScalar(0.3 + 2.2 * emOn); L.pt(0, V(-1.0, 3.2, ZB + 0.5), 6 * emOn * k, 0xff2a18, 8); };
  // vida da sala: neon BONNIE falhando (azul), lampadas do espelho, luzinhas
  const life = (t, k = 1) => { const nf = hash(Math.floor(t * 14) + 7) > 0.3 ? 1 : 0.12; neon.material.opacity = 0.85 * nf * k; L.pt(3, V(0.2, 3.4, ZB + 0.5), 4.5 * nf * k, 0x38d8ff, 6);
    MB.forEach((b, i) => { b.material.emissiveIntensity = (i % 3 === 1 ? (hash(Math.floor(t * 9) + i) > 0.5 ? 2.2 : 0) : i % 4 === 0 ? 1.6 : 0) * k; });
    lights.forEach((b, i) => { b.material.emissiveIntensity = (i % 5 === 2 ? 0 : 0.9 + 0.5 * Math.sin(t * 2 + i)) * k; });
    L.pt(4, V(W - 0.6, 2.4, -2.0), 1.8 * k, 0xffd9a0, 4); L.pt(5, V(0, HT - 0.6, ZB + 0.6), 2.2 * k, 0xff5ad0, 5); };
  const torch = (from, aim, I = 1, ang = 0.34) => { L.spot(L.key, from, aim, 38 * I, 0xfff0d8, ang); L.key.distance = 12; L.key.penumbra = 0.55; beam.set(from, aim, 0.05 * I); };
  const sway = t => CABLES.forEach((c, i) => { c.rotation.z = 0.02 * Math.sin(t * 0.9 + i); });
  const SH = [];
  const FACE = () => BB.wp('bip_head').add(V(0, 0.05, 0.14));
  const CH = () => BB.wp('bip_spine').lerp(BB.wp('bip_neck'), 0.3);
  const torchK = (t, aim, from) => { const h = from || K.wp('bip_hand_R'); const d = aim.clone().sub(h).normalize(); lamp.set(h, d, 1); return lamp.tip(); };
  const KP = V(0.95, 0, 1.6);
  const cassieAim = (t, aim) => pose(K, t, { pos: KP, yaw: Math.PI + 0.12, look: aim, lookW: 0.7, expr: 0.6, breathe: 1.8,
    arms: cc => { armTo(cc, 'R', cc.wp('bip_upperarm_R').add(aim.clone().sub(cc.wp('bip_upperarm_R')).normalize().multiplyScalar(0.48))); armTo(cc, 'L', cc.wp('bip_upperarm_L').add(V(0.05, -0.35, 0.15))); } });
  const pathA = (K_, t) => { for (let i = 0; i < K_.length - 1; i++) if (t <= K_[i + 1][0]) { const u = smooth(clamp((t - K_[i][0]) / (K_[i + 1][0] - K_[i][0]))); return K_[i][1].clone().lerp(K_[i + 1][1], u); } return K_[K_.length - 1][1].clone(); };

  // ===== 18) 27,37 – 29,33 "É exatamente lá que o corpo oficial…" — a lanterna varre o chao, acha os pes e sobe pelo corpo
  {
    const KC = [
      { t: 27.37, p: V(1.6, 2.05, 2.6), l: V(0.6, 0.2, -0.4), f: 46 },
      { t: 28.4, p: V(1.35, 1.85, 2.0), l: V(0.1, 0.25, -1.7), f: 44 },
      { t: 29.33, p: V(0.95, 1.95, 1.15), l: V(0.0, 1.25, -3.0), f: 44 }];
    const AK = [[27.37, V(1.8, 0, -0.4)], [27.95, V(-0.9, 0, -0.9)], [28.49, V(0.15, 0.15, -1.6)], [29.33, V(0.0, 1.3, -3.0)]];
    SH.push({ name: 'acha', a: 27.37, b: 29.331, vis: ['bonnie_broken', 'cassie'], seen: { bonnie_broken: [28.3, 29.33] },
      fn(t) {
        const cam = path(t, KC, { v1: true }); sway(t); sit(t);
        const aim = pathA(AK, t); cassieAim(t, aim); const tip = torchK(t, aim);
        dust.set(t, 25, V(0, 1.4, -1.2), { r: 2, rise: 0.4, size: 1.0, op: 0.05, life: 6 });
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, whip: whip5(t, 27.37, 29.331, 0, 1, 0.3, 0.22, 0.5), mbk: 1.0, dust: 0.8, shaft: 0,
          light: () => { roomAmb(1, 0.5); life(t, 0.6); torch(tip, aim, 1, 0.3); },
          fx: g => { g.uFade.value = 1 - sm(t, 27.37, 27.75); g.uVig.value = 0.55; } };
      } });
  }
  // ===== 19) 29,33 – 30,73 "…do Glamrock Bonnie está largado" — push-in no rosto/peito destruido
  {
    const KC = [
      { t: 29.33, p: V(0.75, 1.7, -0.35), l: V(0.0, 1.45, -3.0), f: 42 },
      { t: 30.73, p: V(0.22, 1.62, -1.55), l: V(0.0, 1.5, -3.0), f: 36 }];
    SH.push({ name: 'rosto', a: 29.331, b: 30.731, vis: ['bonnie_broken'], seen: { bonnie_broken: [29.33, 30.73] },
      fn(t) {
        const cam = path(t, KC, { v0: true }); sway(t); sit(t);
        const aim = FACE().add(V(0.05 * Math.sin(t * 2), -0.35, 0)); const from = cam.pos.clone().add(V(0.4, -0.25, 0.3));
        spk.set(t, 30.05, V(1.3, 3.2, -2.5), V(-0.2, -0.3, 1), 1.0, 2.4);
        const wh = whip5(t, 29.331, 30.731, 1, 1, 0.26, 0.22, 0.5);
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, whip: wh, mbk: 1.1, dust: 0.7, shaft: 0,
          light: () => { roomAmb(1, 0.6); life(t, 0.7); torch(from, aim, 0.9, 0.34); beam.off(); L.pt(6, V(1.3, 3.0, -2.4), 8 * Math.max(0, 1 - Math.abs(t - 30.15) * 6), 0xffc070, 4); },
          fx: g => { g.uVig.value = 0.55; } };
      } });
  }
  // ===== 20) 30,73 – 32,95 "…totalmente destruído e esquecido no escuro." — orbita de perfil (fios, pecas faltando); a luz morre
  {
    const C0 = V(0, 1.1, -2.9);
    SH.push({ name: 'perfil', a: 30.731, b: 32.951, vis: ['bonnie_broken'], seen: { bonnie_broken: [30.73, 32.95] },
      fn(t) {
        sway(t); sit(t);
        const u = sm(t, 30.73, 32.95), a = 1.15 - 1.05 * u, r = 1.75 + 0.9 * sm(t, 32.2, 32.95);
        const pos = C0.clone().add(V(Math.sin(a) * r, 0.45 - 0.2 * u, Math.cos(a) * r)), tgt = C0.clone().add(V(0, 0.15, 0));
        const die = sm(t, 32.25, 32.4); const fl = t > 32.0 && t < 32.25 ? (hash(Math.floor(t * 30)) > 0.5 ? 1 : 0.1) : 1 - die;
        const wh = whip5(t, 30.731, 32.951, 1, 0, 0.26, 0.2, 0.5);
        return { pos, tgt, fov: 42, whip: wh, mbk: 1.0, dust: 0.6, shaft: 0,
          light: () => { roomAmb(1, 0.4 + 0.6 * die); life(t, 0.7 * (1 - 0.8 * die)); torch(pos.clone().add(V(0.3, 0.4, 0.4)), FACE().add(V(0, -0.5, 0)), 0.9 * fl, 0.4); beam.off();
            L.spot(L.rim, V(-2.2, 3.6, -1.4), FACE(), 25 * (1 - die), 0x7a9ac8, 0.4); L.rim.distance = 6; },
          fx: g => { g.uVig.value = 0.55 + 0.2 * die; } };
      } });
  }
  // ===== 21) 32,95 – 34,93 "E o detalhe mais pesado dessa história…" — travelling rasante pelo braco ate o tronco (lanterna volta)
  {
    const KC = [
      { t: 32.95, p: V(1.7, 0.55, -1.75), l: V(0.75, 0.2, -2.55), f: 40 },
      { t: 34.93, p: V(0.55, 0.95, -1.35), l: V(0.05, 1.05, -2.85), f: 40 }];
    SH.push({ name: 'braco', a: 32.951, b: 34.931, vis: ['bonnie_broken'], seen: { bonnie_broken: [32.95, 34.93] },
      fn(t) {
        const cam = path(t, KC); sway(t); sit(t);
        const on = t < 33.15 ? (hash(Math.floor(t * 30)) > 0.5 ? 1 : 0.1) : 1;
        const aim = cam.tgt.clone(); const from = cam.pos.clone().add(V(0.5, 0.5, 0.5));
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, mbk: 1.0, dust: 0.6, shaft: 0,
          light: () => { roomAmb(1, 0.7); life(t, 0.5); torch(from, aim, 0.8 * on, 0.4); beam.off(); },
          fx: g => { g.uVig.value = 0.55; g.uStatic.value = 0.3 * (1 - sm(t, 32.95, 33.15)); } };
      } });
  }
  // ===== 22) 34,93 – 38,19 "…a carcaça dele está destruída com marcas gigantes de garras…" — o TRONCO inteiro com os 4 sulcos
  {
    SH.push({ name: 'marcas', a: 34.931, b: 38.191, vis: ['bonnie_broken'], seen: { bonnie_broken: [34.93, 38.19] },
      fn(t) {
        sway(t); sit(t); placeDecals(true);
        const c = anchorP.clone(), n = anchorN.clone(), side = V().crossVectors(Y, n).normalize();
        const push = sm(t, 36.6, 37.0);
        const pos = c.clone().addScaledVector(n, 2.2 - 0.6 * sm(t, 34.93, 36.6) - 0.5 * push).addScaledVector(side, 0.5 - 0.35 * sm(t, 34.93, 38.19)).add(V(0, 0.25 - 0.1 * push, 0));
        const tgt = c.clone().add(V(0, 0.05, 0));
        const lp = c.clone().addScaledVector(n, 1.1).addScaledVector(side, -1.2 + 2.2 * sm(t, 35.1, 37.6)).add(V(0, 0.7, 0));   // luz rasante desliza e revela os sulcos
        const kick = Math.exp(-(((t - 36.87) / 0.06) ** 2));
        return { pos, tgt, fov: 40 - 6 * push, whip: whip5(t, 34.931, 38.191, 0, 1, 0.3, 0.22, 0.5), mbk: 1.2, dust: 0.5, shaft: 0, shake: kick > 0.02 ? V(0.012 * kick * Math.sin(t * 90), 0.01 * kick * Math.cos(t * 80), 0) : undefined,
          light: () => { roomAmb(1, 0.5); life(t, 0.5); L.spot(L.key, lp, c, 14, 0xfff0dc, 0.42); L.key.distance = 8; L.key.penumbra = 0.5;
            L.spot(L.rim, c.clone().addScaledVector(side, 1.4).add(V(0, 1.2, 0.3)), c, 9, 0x9ab8e0, 0.5); L.rim.distance = 6;
            L.pt(6, pos.clone().add(V(0, 0.3, 0)), 0.6, 0xffe8d0, 4); },
          fx: g => { g.uVig.value = 0.55; g.uFlash.value = 0.12 * kick; } };
      } });
  }
  // ===== 23) 38,19 – 39,73 "…e restos de tinta verde." — arco lateral: o corpo inteiro + a tinta VERDE do Monty nos sulcos
  {
    SH.push({ name: 'tinta', a: 38.191, b: 39.73, vis: ['bonnie_broken'], seen: { bonnie_broken: [38.19, 39.73] },
      fn(t) {
        sway(t); sit(t); placeDecals(true);
        const c = anchorP.clone(), n = anchorN.clone(), side = V().crossVectors(Y, n).normalize();
        const u = sm(t, 38.19, 39.73), a = -0.75 + 1.3 * u;
        const pos = c.clone().addScaledVector(n, Math.cos(a) * 1.55).addScaledVector(side, Math.sin(a) * 1.55).add(V(0, 0.15, 0));
        const tgt = c.clone().add(V(0, -0.05, 0));
        const wh = whip5(t, 38.191, 39.73, 1, 0, 0.26, 0.2, 0.5);
        return { pos, tgt, fov: 44, whip: wh, mbk: 1.1, dust: 0.5, shaft: 0,
          light: () => { roomAmb(1, 0.4); life(t, 0.5); L.spot(L.key, pos.clone().add(V(0.2, 0.6, 0.1)), c, 14, 0xfff4e4, 0.5); L.key.distance = 8; L.key.penumbra = 0.5;
            L.spot(L.rim, c.clone().addScaledVector(side, -1.2).add(V(0, 1.2, 0.4)), c, 10, 0x8aff7a, 0.5); L.rim.distance = 6;
            L.pt(6, pos.clone().add(V(0, 0.3, 0)), 0.6, 0xffe8d0, 4); },
          fx: g => { g.uVig.value = 0.5; g.uFlash.value = 0.95 * sm(t, 39.6, 39.73); } };
      } });
  }
  // ===== 27) 45,33 – 47,67 "Mas e você, já tinha visto ele lá no escuro?" — a cabeca VIRA pra camera; os olhos acendem em "escuro" (47,17)
  {
    const KC = [
      { t: 45.33, p: V(0.75, 1.55, -1.0), l: V(0.0, 1.45, -3.0), f: 40 },
      { t: 47.67, p: V(0.32, 1.6, -1.6), l: V(0.0, 1.55, -3.0), f: 36 }];
    SH.push({ name: 'vira', a: 45.33, b: 47.671, vis: ['bonnie_broken'], seen: { bonnie_broken: [45.33, 47.67] },
      fn(t) {
        const cam = path(t, KC); sway(t);
        const turn = sm(t, 45.7, 46.9), wake = sm(t, 47.12, 47.25);
        const jerk = t > 47.17 ? Math.exp(-(t - 47.17) * 7) * Math.sin((t - 47.17) * 38) : 0;
        sit(t, { headTilt: SIT.tilt * (1 - 0.55 * turn), look: V(0.9, 0, 0.6).lerp(cam.pos, 0.85 * turn), lookW: 0.9 });
        if (jerk > 0) BB.add('bip_head', qAxis(X, -0.12 * jerk));
        const fl = t < 46.4 ? 1 : t < 47.1 ? (hash(Math.floor(t * 18)) > 0.45 ? 1 : 0.05) : 0.0;
        eyes(wake * (0.9 + 0.1 * Math.sin(t * 9)), t);
        const from = cam.pos.clone().add(V(0.4, -0.3, 0.3)), aim = FACE().add(V(0.08 * Math.sin(t * 0.8), -0.35, 0));
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, mbk: 1.0, dust: 0.6, shaft: 0, shake: jerk ? V(0.006 * jerk, 0.005 * jerk, 0) : undefined,
          light: () => { roomAmb(1, fl > 0.5 ? 0.4 : 0.08); life(t, fl > 0.5 ? 0.5 : 0.05); torch(from, aim, fl, 0.32); beam.off();
            L.pt(1, BB.wp('bip_head').add(V(0, 0, 0.3)), 0.35 * wake, 0xff2a4a, 1.2); L.spot(L.rim, V(-1.6, 3.6, -1.2), FACE(), 5 * (1 - fl), 0x6a86c0, 0.5); L.rim.distance = 7; },
          fx: g => { g.uFlash.value = 0.12 * sm(t, 47.17, 47.21) * (1 - sm(t, 47.21, 47.5)); g.uVig.value = 0.6; } };
      } });
  }
  // ===== 28) 47,67 – 49,68 "Comenta aí e me segue para mais mistérios." — recua devagar, so os olhos vermelhos no escuro
  {
    const KC = [
      { t: 47.67, p: V(0.3, 1.6, -1.65), l: V(0.0, 1.55, -3.0), f: 36 },
      { t: 49.68, p: V(-0.4, 2.0, 2.6), l: V(0.0, 1.3, -3.0), f: 44 }];
    SH.push({ name: 'final', a: 47.671, b: 49.68, vis: ['bonnie_broken'], seen: { bonnie_broken: [47.67, 49.68] },
      fn(t) {
        const cam = path(t, KC, { v0: true }); sway(t);
        sit(t, { headTilt: SIT.tilt * 0.45, look: cam.pos, lookW: 0.9 });
        eyes(0.95 + 0.05 * Math.sin(t * 9), t);
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, mbk: 1.0, dust: 0.5, shaft: 0,
          light: () => { roomAmb(1, 0.25); life(t, 0.25); L.pt(1, BB.wp('bip_head').add(V(0, 0, 0.3)), 0.9, 0xff2a4a, 1.6); L.spot(L.rim, V(-1.6, 3.6, -1.2), FACE(), 9, 0x6a86c0, 0.5); L.rim.distance = 7; },
          fx: g => { g.uFade.value = 0.9 * sm(t, 49.0, 49.68); g.uVig.value = 0.65; } };
      } });
  }
  return SH;
}
