// Video 7 — SALA SECRETA atras da parede do boliche (Ruin): sala de concreto construida aqui (sem mapa), canos, fios,
// escombros, a guitarra quebrada e o CORPO do Glamrock Bonnie largado sentado contra a parede do fundo.
// Coordenadas: piso y 0; parede do fundo z -3; laterais x +-3,4; teto 3,3. Bonnie sentado com o quadril em (0, ~0,3, -2,55).
// Planos: 'corpo' (27,37–32,95: lanterna varre o chao, acha os pes e sobe ate o rosto; push-in em "destruido"; recua
// em "esquecido no escuro"), 'marcas' (36,87–39,73: macro das 4 marcas de garra + tinta VERDE) e 'final' (45,33–49,68:
// lanterna falha, o olho ACENDE em "escuro" e a cabeca da um tranco; a camera recua pro breu).
import * as THREE from 'three';
import { clamp, smooth, hash } from '../core.js';
import { pose } from '../anim.js';
import { qAxis } from '../rig.js';
import { V } from '../v2/common.js';
import { DecalGeometry } from 'three/addons/geometries/DecalGeometry.js';
import { path, rl } from './cam5.js';
import { armTo, cone, puffs, rubble, pile, flashlight, softTex } from './sbkit.js';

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
  const W = 3.4, ZB = -3, ZF = 4, HT = 3.3;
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
  const CABLES = [[-1.4, -1.6, 1.3], [1.1, -2.1, 1.6], [0.4, 0.6, 1.0], [-2.3, 1.4, 1.9], [2.2, -0.4, 1.2]].map(([x, z, drop], i) => {
    const pts = []; for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push(V(x + 0.35 * Math.sin(u * 3 + i), HT - drop * Math.sin(u * Math.PI * 0.5), z + 0.3 * u)); }
    const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.012, 6), cableM); ROOM.add(o); return o; });
  // caixas e placas encostadas
  const crateM = new THREE.MeshStandardMaterial({ color: 0x3a3226, roughness: 0.9 });
  [[-2.5, 0.35, -2.3, 0.7, 0.7, 0.7, 0.3], [-2.55, 1.0, -2.25, 0.55, 0.55, 0.55, 0.8], [2.45, 0.3, -2.2, 0.8, 0.6, 0.6, -0.2], [2.7, 0.75, 1.5, 0.5, 1.5, 1.2, 0.05]].forEach(([x, y, z, a, b, c, ry]) => { const o = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), crateM); o.position.set(x, y, z); o.rotation.y = ry; ROOM.add(o); });
  // luminaria de emergencia vermelha (a unica luz da sala, falhando)
  const emM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff2a1a).multiplyScalar(2.5), toneMapped: false });
  const em = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.08), emM); em.position.set(-1.9, 2.55, ZB + 0.05); ROOM.add(em);
  // a guitarra do Bonnie, partida em dois (corpo + braco)
  const gtrM = new THREE.MeshStandardMaterial({ color: 0x2a5ad8, roughness: 0.35, metalness: 0.3 }), neckM = new THREE.MeshStandardMaterial({ color: 0x1a1410, roughness: 0.7 });
  const gBody = new THREE.Group();   // corpo em "8" (duas elipses achatadas) + captador
  for (const [r, z] of [[0.2, 0.0], [0.15, 0.25]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.06, 28), gtrM); m.position.z = z; gBody.add(m); }
  const pick = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.065, 0.05), neckM); pick.position.z = 0.08; gBody.add(pick);
  const nb = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.12), neckM); nb.position.z = 0.42; gBody.add(nb);
  gBody.position.set(1.25, 0.035, -1.4); gBody.rotation.set(0, 0.7, 0.04); ROOM.add(gBody);
  const gNeck = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.035, 0.7), neckM); gNeck.position.set(1.85, 0.03, -0.75); gNeck.rotation.set(0, -0.5, 0.1); ROOM.add(gNeck);
  ROOM.traverse(o => { o.userData.noCheck = true; });
  const RB = rubble(scene, [...pile(V(-1.4, 0, -2.4), 22, 0.9, 13, 0.35), ...pile(V(1.7, 0, -2.5), 16, 0.7, 17, 0.3), ...pile(V(0.4, 0, 0.6), 8, 1.4, 21, 0.18),
    ['tile', V(-0.9, 0.03, -0.6), [0.05, 0.4, 0], 1.2], ['beam', V(2.0, 0.5, -1.9), [0.6, 0.4, 0.9], 0.9]], 4); RB.on(true);
  const lamp = flashlight(scene);
  const beam = cone(scene, 0xfff1d8, 7, 1.1);
  const dust = puffs(scene, 40, 0x8a8a84);
  const eyeS = [0, 1].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex(), color: 0xff3a5a, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.userData.noCheck = true; s.visible = false; scene.add(s); return s; });

  // ---- corpo SENTADO: coxas pra frente, joelhos meio dobrados, tronco caido pra tras contra a parede, cabeca tombada
  const HIP = V(0, 0.3, -2.5);
  const SIT = { hip: -1.45, knee: 0.55, foot: -0.2, splay: 0.22, lean: -0.18, tilt: 0.42 };
  const sit = (t, o = {}) => { const S = Object.assign({}, SIT, window.__sit || {});
    pose(BB, t, Object.assign({ pos: V(HIP.x, 0, HIP.z + 0.25), yaw: 0.12, breathe: 0, twitch: false, blinks: false, lean: S.lean, headTilt: S.tilt, look: V(0.9, 0, 0.6), lookW: 0.8, expr: 0 }, o));
    for (const s of ['L', 'R']) { const sg = s === 'L' ? 1 : -1; BB.set('bip_hip_' + s, qAxis(X, S.hip).multiply(qAxis(Y, S.splay * sg))); BB.set('bip_knee_' + s, qAxis(X, S.knee * (s === 'L' ? 1 : 0.6))); BB.set('bip_foot_' + s, qAxis(X, S.foot)); }
    BB.root.updateMatrixWorld(true); const hp = BB.wp('bip_hip_L').lerp(BB.wp('bip_hip_R'), 0.5);
    BB.root.position.add(V(HIP.x - hp.x, HIP.y - hp.y, HIP.z - hp.z)); BB.root.updateMatrixWorld(true);
    armTo(BB, 'L', V(HIP.x + 0.62, 0.1, HIP.z + 0.35)); armTo(BB, 'R', V(HIP.x - 0.55, 0.16, HIP.z + 0.55));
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
      for (let j = 0; j < 40; j++) { const o = (r() - 0.5) * wd, l = len * (0.4 + 0.6 * r()); g.strokeStyle = `rgba(${58 + 25 * r()},${118 + 35 * r()},${34 + 18 * r()},${0.15 + 0.35 * r()})`; g.lineWidth = 1 + 2.5 * r();
        g.beginPath(); g.moveTo(x0 - Math.sin(ang) * o, y0 + Math.cos(ang) * o); g.lineTo(x0 - Math.sin(ang) * o + Math.cos(ang) * l, y0 + Math.cos(ang) * o + Math.sin(ang) * l); g.stroke(); } }
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${60 + 25 * r()},${125 + 35 * r()},${36 + 20 * r()},${0.5 + 0.4 * r()})`; g.beginPath(); g.arc(100 + 320 * r(), 80 + 360 * r(), 1.5 + 6 * r() * r(), 0, 6.3); g.fill(); }
  });
  // decal que ABRACA a superficie: geometria da pose atual (skinning "assado") + DecalGeometry; depois preso no osso do tronco
  const dMat = (tex, rough) => new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: rough, metalness: 0, polygonOffset: true, polygonOffsetFactor: -4 });
  const MC = new THREE.MeshBasicMaterial({ map: clawTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, fog: true }), MP = dMat(paintTex, 0.85);
  let DEC = null, anchorP = null, anchorN = null;
  const bake = sm_ => { const g = sm_.geometry, n = g.attributes.position.count, pos = new Float32Array(n * 3), v = V();
    for (let i = 0; i < n; i++) { sm_.getVertexPosition(i, v); pos.set([v.x, v.y, v.z], i * 3); }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); if (g.attributes.normal) bg.setAttribute('normal', g.attributes.normal); if (g.attributes.uv) bg.setAttribute('uv', g.attributes.uv); if (g.index) bg.setIndex(g.index); bg.computeVertexNormals();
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
    const targets = meshes.filter(m => m.isSkinnedMesh || m.isMesh).filter(m => { const b = new THREE.Box3().setFromObject(m); return b.distanceToPoint(p) < 0.3; }).map(m => m.isSkinnedMesh ? bake(m) : m);
    const bone = BB.bones['bip_spine']; DEC = [];
    for (const tm of targets) for (const [mat, sz, r, off] of [[MC, 0.42, 0.25, V()], [MP, 0.42, 0.25, sd.clone().multiplyScalar(0.03)], [MP, 0.28, -0.8, sd.clone().multiplyScalar(-0.2).add(V(0, 0.13, 0))]]) {
      const g = new DecalGeometry(tm, p.clone().add(off), eul(r), V(sz, sz, 0.35)); if (!g.attributes.position.count) continue;
      const m = new THREE.Mesh(g, mat); m.userData.noCheck = true; m.renderOrder = 2; scene.add(m); bone.attach(m); DEC.push(m); }
  };
  const eyes = (I, t) => { ['bip_eye_L', 'bip_eye_R'].forEach((b, i) => { const s = eyeS[i]; if (I <= 0.01 || !BB.has(b)) { s.visible = false; return; } s.visible = true; s.position.copy(BB.wp(b)).add(V(0, 0, 0.03)); s.scale.setScalar(0.085 * I * (0.9 + 0.1 * Math.sin(t * 40 + i))); s.material.opacity = Math.min(1, I); }); };

  ctx.extraReset = () => { lamp.off(); beam.off(); dust.off(); if (DEC) DEC.forEach(d => (d.visible = false)); eyeS.forEach(s => (s.visible = false)); };
  ctx.checkAllow = (n, o) => !!(o && o.userData && o.userData.noCheck);
  const roomAmb = (k = 1, emOn = 1) => { L.hemi.intensity = 0.035 * k; L.hemi.color.set(0x7088a0); L.hemi.groundColor.set(0x060606);
    emM.color.set(0xff2a1a).multiplyScalar(0.3 + 2.2 * emOn); L.pt(0, V(-1.9, 2.4, ZB + 0.4), 3.5 * emOn * k, 0xff2a18, 6); };
  const torch = (from, aim, I = 1, ang = 0.34) => { L.spot(L.key, from, aim, 38 * I, 0xfff0d8, ang); L.key.distance = 12; L.key.penumbra = 0.55; beam.set(from, aim, 0.05 * I); };
  const sway = t => CABLES.forEach((c, i) => { c.rotation.z = 0.02 * Math.sin(t * 0.9 + i); });
  const SH = [];
  const FACE = () => BB.wp('bip_head').add(V(0, 0.05, 0.12));

  // ===== 8) 27,37 – 32,95 "É exatamente lá que o corpo oficial do Glamrock Bonnie está largado, totalmente destruído e esquecido no escuro."
  {
    const KP = V(0.75, 0, 1.25);   // Cassie (silhueta em primeiro plano no recuo)
    const KC = [
      { t: 27.37, p: V(0.2, 1.25, 1.6), l: V(0.6, 0.0, -0.2), f: 46 },
      { t: 28.4, p: V(0.15, 1.2, 1.1), l: V(0.15, 0.15, -1.2), f: 44 },     // pes
      { t: 29.6, p: V(0.05, 1.3, 0.6), l: V(0.0, 1.25, -2.4), f: 42 },      // rosto ("Glamrock Bonnie")
      { t: 31.0, p: V(0.0, 1.32, -0.1), l: V(0.0, 1.3, -2.5), f: 40 },
      { t: 31.6, p: V(0.0, 1.3, -0.55), l: V(0.0, 1.28, -2.5), f: 38 },     // push-in "destruido"
      { t: 32.95, p: V(-0.2, 1.5, 2.6), l: V(0.05, 0.9, -2.5), f: 44 }];    // recua "esquecido no escuro"
    const aimK = [[27.37, V(1.4, 0, -0.2)], [27.9, V(-0.6, 0, -0.6)], [28.4, V(0.15, 0.15, -1.1)], [29.5, V(0.02, 1.25, -2.35)], [31.6, V(0.0, 1.15, -2.4)], [32.95, V(0.1, 0.9, -2.4)]];
    const aimAt = t => { for (let i = 0; i < aimK.length - 1; i++) if (t <= aimK[i + 1][0]) { const u = smooth(clamp((t - aimK[i][0]) / (aimK[i + 1][0] - aimK[i][0]))); return aimK[i][1].clone().lerp(aimK[i + 1][1], u); } return aimK[aimK.length - 1][1].clone(); };
    SH.push({ name: 'corpo', a: 27.37, b: 32.95, vis: ['bonnie_broken', 'cassie'], seen: { bonnie_broken: [28.2, 32.95] },
      fn(t) {
        const cam = path(t, KC); sway(t); sit(t, { look: V(0.8 + 0.2 * Math.sin(t * 0.3), 0, 0.6) });
        const aim = aimAt(t);
        pose(K, t, { pos: KP, yaw: Math.PI + 0.1, look: aim, lookW: 0.7, expr: 0.6, breathe: 1.6,
          arms: cc => { armTo(cc, 'R', cc.wp('bip_upperarm_R').lerp(aim, 0.0).add(aim.clone().sub(cc.wp('bip_upperarm_R')).normalize().multiplyScalar(0.42))); } });
        const h = K.wp('bip_hand_R'); const d = aim.clone().sub(h).normalize(); lamp.set(h, d, 1); const tip = lamp.tip();
        dust.set(t, 25, V(0, 1.2, -1.0), { r: 1.6, rise: 0.4, size: 0.9, op: 0.05, life: 6 });
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, mbk: 1.0, dust: 0.8, shaft: 0,
          light: () => { roomAmb(1, 0.6 + 0.4 * (hash(Math.floor(t * 12)) > 0.15 ? 1 : 0)); torch(tip, aim, 1, 0.3); },
          fx: g => { g.uFade.value = 1 - sm(t, 27.37, 27.8); g.uStatic.value = 0.55 * sm(t, 32.8, 32.95); g.uVig.value = 0.55; } };
      } });
  }

  // ===== 10) 36,87 – 39,73 "marcas gigantes de garras e restos de tinta verde." — macro (continua o golpe do Monty)
  {
    SH.push({ name: 'marcas', a: 36.87, b: 39.73, vis: ['bonnie_broken'], seen: {},
      fn(t) {
        sway(t); sit(t); placeDecals(true);
        const c = anchorP.clone(), n = anchorN.clone();
        const side = V().crossVectors(Y, n).normalize();
        const u = sm(t, 36.87, 39.73);
        const pos = c.clone().addScaledVector(n, 0.95 - 0.2 * u).addScaledVector(side, 0.28 - 0.5 * u).add(V(0, 0.1 - 0.12 * u, 0));
        const tgt = c.clone().addScaledVector(side, 0.04 - 0.08 * u).add(V(0, 0.02 - 0.06 * u, 0));
        const lp = c.clone().addScaledVector(n, 0.9).addScaledVector(side, -0.9 + 1.7 * sm(t, 37.0, 38.7)).add(V(0, 0.5, 0));   // a luz desliza
        const kick = 1 - sm(t, 36.87, 37.1);
        return { pos, tgt, fov: 34 + 6 * kick, mbk: 1.3, dust: 0.5, shaft: 0, shake: kick > 0.02 ? V(0.01 * kick * Math.sin(t * 90), 0.008 * kick * Math.cos(t * 80), 0) : null,
          light: () => { roomAmb(1, 0.6); L.spot(L.key, lp, c, 5, 0xfff0dc, 0.3); L.key.distance = 4; L.key.penumbra = 0.6;
            L.spot(L.rim, c.clone().addScaledVector(side, 0.9).addScaledVector(n, 0.3).add(V(0, 0.6, 0)), c, 6 * sm(t, 38.6, 39.0), 0xe8ffe0, 0.4); L.rim.distance = 3; },
          fx: g => { g.uFlash.value = 0.5 * kick; g.uVig.value = 0.6; } };
      } });
  }

  // ===== 13) 45,33 – 49,68 "Mas e você, já tinha visto ele lá no escuro? Comenta aí e me segue para mais mistérios."
  {
    const KC = [
      { t: 45.33, p: V(0.55, 1.05, -0.6), l: V(0.0, 1.2, -2.5), f: 40 },
      { t: 47.1, p: V(0.35, 1.12, -0.9), l: V(0.0, 1.25, -2.5), f: 38 },
      { t: 47.5, p: V(0.33, 1.13, -0.95), l: V(0.0, 1.32, -2.5), f: 36 },
      { t: 49.68, p: V(0.1, 1.5, 2.9), l: V(0.0, 1.1, -2.5), f: 44 }];
    SH.push({ name: 'final', a: 45.33, b: 49.68, vis: ['bonnie_broken'], seen: { bonnie_broken: [45.33, 49.68] },
      fn(t) {
        const cam = path(t, KC); sway(t);
        const jerk = t > 47.18 ? Math.exp(-(t - 47.18) * 7) * Math.sin((t - 47.18) * 38) : 0;
        const wake = sm(t, 47.15, 47.3);
        sit(t, { headTilt: SIT.tilt * (1 - 0.6 * wake) + 0 * jerk, look: V(0.8, 0, 0.6).lerp(cam.pos, 0.6 * wake), lookW: 0.85 });
        if (jerk) BB.add('bip_head', qAxis(X, -0.15 * Math.max(0, jerk)));   // so pra cima: o queixo quebrado nao afunda no peito
        const fl = t < 46.2 ? 1 : t < 47.1 ? (hash(Math.floor(t * 18)) > 0.45 ? 1 : 0.05) : t < 47.18 ? 0 : 0.0;
        eyes(wake * (0.85 + 0.15 * Math.sin(t * 9)), t);
        const from = cam.pos.clone().add(V(0.35, -0.25, 0.2)), aim = FACE().add(V(0.1 * Math.sin(t * 0.8), -0.3, 0));
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, mbk: 1.0, dust: 0.6, shaft: 0, shake: jerk ? V(0.006 * jerk, 0.005 * jerk, 0) : null,
          light: () => { roomAmb(1, fl > 0.5 ? 0.4 : 0.05); torch(from, aim, fl, 0.32); if (fl < 0.5) beam.off();
            const e = BB.wp('bip_head'); L.pt(1, e.clone().add(V(0, 0, 0.25)), 0.5 * wake, 0xff2a4a, 1.2); },
          fx: g => { g.uFlash.value = 0.12 * sm(t, 47.18, 47.22) * (1 - sm(t, 47.22, 47.5)); g.uFade.value = 0.85 * sm(t, 49.1, 49.68); g.uVig.value = 0.6; } };
      } });
  }
  return SH;
}
