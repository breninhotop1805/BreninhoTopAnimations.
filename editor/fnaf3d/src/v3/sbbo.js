// Video 7 rev2 — FLASHBACK no Bonnie Bowl ACESO (bowling.glb, escala 0,5; preset 'sbbo'): cor quente, lavada, grao.
// 24) 39,73–41,33 "Ou seja, o Monty realmente" — o Bonnie TOCANDO a guitarra na pista, feliz; a camera gira dele pra tras
//     e o Monty entra em primeiro plano, a garra se erguendo contra as luzes.
// 25) 41,33–42,91 "destruiu ele pelas costas" — GOLPE nas costas (faiscas + tinta VERDE, marcas de garra ficam nas costas),
//     a correia arrebenta e a guitarra voa; o Bonnie arqueia, cai de joelhos e tomba; orbita rapida + tremor; chicote W.
import * as THREE from 'three';
import { smooth } from '../core.js';
import { pose, planWalk } from '../anim.js';
import { V, chest } from '../v2/common.js';
import { DecalGeometry } from 'three/addons/geometries/DecalGeometry.js';
import { path, limbIK, rl, toLocal, whip5 } from './cam5.js';
import { armTrack, geo } from './sbat.js';
import { sparks, puffs, floorAt, guitar, wearGuitar, armTo } from './sbkit.js';
import { canvasTex } from './sbprops.js';

const sm = (t, a, b) => smooth(rl(t, a, b));
const shk = (a, t) => (a > 0.005 ? V(0.035 * a * Math.sin(t * 87), 0.028 * a * Math.cos(t * 73), 0) : undefined);

export async function build(ctx) {
  const { C, L, scene, map } = ctx; C.monty.maxDown = 0.05;
  const { gbonnie: B, monty: M } = C;
  const LY = floorAt(map, -18, -3.1, 3);
  const spk = sparks(scene, 120, 0xffd890), spk2 = sparks(scene, 80, 0x7aff6a);
  const smoke = puffs(scene, 24, 0x9a8a80), goo = puffs(scene, 30, 0x5adf3a);
  const G = guitar(scene, 1.6);
  const BP = V(-18.2, LY, -3.1);                       // Bonnie olhando os pinos (-x); a esquerda dele = +z
  const P1 = BP.clone().add(V(1.5, 0, 0.6));           // onde o Monty para (atras dele)
  const WM = planWalk(M, { p0: BP.clone().add(V(4.4, 0, 2.7)), p1: P1, t0: 39.95, t1: 40.95, step: 0.62, ramp: 0.35 });
  const gM = geo(M); const Sy = gM.Sy;
  const L_ = (x, y, z) => V(gM.sxL * x, y, z), R_ = (x, y, z) => V(gM.sxR * x, y, z);
  const AR = armTrack([
    [40.45, L_(0.5, Sy - 0.8, 0.25), R_(0.5, Sy - 0.8, 0.25)],
    [41.05, L_(0.58, Sy - 0.5, 0.3), R_(0.62, Sy + 0.78, -0.22)],            // ergue a garra
    [41.2, L_(0.6, Sy - 0.45, 0.32), R_(0.6, Sy + 0.86, -0.3)],             // segura no alto
    [41.44, L_(0.55, Sy - 0.62, 0.35), R_(0.05, Sy - 0.2, 0.95)],            // GOLPE diagonal nas costas
    [41.8, L_(0.5, Sy - 0.7, 0.3), R_(-0.15, Sy - 0.6, 0.75)],
    [42.7, L_(0.5, Sy - 0.78, 0.25), R_(0.45, Sy - 0.72, 0.4)]]);
  const TH = 41.36;                                    // impacto

  // ---- marcas de garra VERDES nas costas (decal que abraca a superficie, preso no osso do tronco)
  const clawTex = canvasTex(512, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h); let s = 11; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 4; i++) { const x0 = 110 + i * 82, y0 = 50 + i * 8, x1 = x0 + 110 - i * 8, y1 = 460 - i * 12;
      for (const [lw, col] of [[38, 'rgba(70,210,40,0.55)'], [22, 'rgba(10,8,6,0.95)'], [7, 'rgba(50,40,34,0.9)']]) { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + 16, (y0 + y1) / 2, x1, y1); g.stroke(); } }
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${60 + 30 * r()},${190 + 50 * r()},${30 + 30 * r()},${0.6 + 0.4 * r()})`; g.beginPath(); g.arc(90 + 340 * r(), 60 + 400 * r(), 2 + 7 * r() * r(), 0, 6.3); g.fill(); }
  });
  const MC = new THREE.MeshStandardMaterial({ map: clawTex, roughness: 0.8, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
  let DEC = null;
  const bake = m_ => { const g = m_.geometry, n = g.attributes.position.count, pos = new Float32Array(n * 3), v = V();
    for (let i = 0; i < n; i++) { m_.getVertexPosition(i, v); pos.set([v.x, v.y, v.z], i * 3); }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); if (g.attributes.uv) bg.setAttribute('uv', g.attributes.uv.clone()); if (g.index) bg.setIndex(g.index.clone()); bg.computeVertexNormals();
    const m = new THREE.Mesh(bg); m.matrixWorld.copy(m_.matrixWorld); m.matrixAutoUpdate = false; return m; };

  // ---- Bonnie: toca balancando a cabeca; golpe -> arqueia, joelhos, tomba de cara na pista
  let HC = null;   // maos no instante do golpe (continuidade: guitarra -> bracos jogados)
  const poseB = t => {
    if (!HC && t >= TH) { poseB(TH - 0.001); B.root.updateMatrixWorld(true); HC = { L: B.root.worldToLocal(B.wp('bip_hand_L')), R: B.root.worldToLocal(B.wp('bip_hand_R')) }; }
    const hit = sm(t, TH - 0.02, TH + 0.2), buckle = sm(t, 41.5, 41.85), fall = sm(t, 41.82, 42.4) ** 1.6;
    const bob = Math.sin(t * 9.4) * (1 - hit);
    pose(B, t, { pos: BP, yaw: -Math.PI / 2 + 0.06 * Math.sin(t * 1.3), look: V(-30, LY + 1.6 + 0.8 * hit, -3.1 + 1.5 * Math.sin(t * 0.8)), lookW: 0.6 * (1 - buckle),
      crouch: 0.12 * Math.abs(bob) * (1 - hit) + 0.55 * buckle, lean: 0.06 * bob - 0.38 * hit * (1 - buckle) + 0.4 * buckle, headTilt: 0.12 * bob + 0.3 * buckle, expr: 0.9 * (1 - hit), jaw: 0.25 * hit * (1 - buckle), breathe: 1.2 * (1 - hit),
      arms: t < TH ? cc => { const w = wearGuitar(cc, G, { t, strum: 1, rate: 15, fret: 0.35 + 0.2 * Math.sin(t * 2.6), tilt: 0.48 });
        armTo(cc, 'L', w.L, V(0.6, -0.5, -0.4).normalize()); armTo(cc, 'R', w.R, V(-0.7, -0.5, -0.3).normalize()); }
        : cc => { const k = hit * (1 - sm(t, 41.7, 42.1)); const q = cc.root.getWorldQuaternion(new THREE.Quaternion()); const up = V(0, 1, 0).applyQuaternion(q), fw = V(0, 0, 1).applyQuaternion(q), lf = V(1, 0, 0).applyQuaternion(q);
          const h = cc.height; const fl = 1 - k;   // bracos jogados pra tras no impacto; depois vao pra frente pra amortecer a queda
          for (const [s, sg] of [['L', 1], ['R', -1]]) { const sh_ = cc.wp('bip_upperarm_' + s);
            const tgt = sh_.clone().addScaledVector(lf, sg * 0.16 * h).addScaledVector(up, (0.05 * k - 0.2 * fl) * h).addScaledVector(fw, (-0.12 * k + 0.2 * fl) * h);
            cc.root.updateMatrixWorld(true); armTo(cc, s, cc.root.localToWorld(HC[s].clone()).lerp(tgt, sm(t, TH, TH + 0.34)), V(sg * 0.6, -0.4, -0.5).normalize()); } },
      hands: t < TH ? { L: { curl: 0.75 }, R: { curl: 0.85 } } : { L: { curl: 0.2, spread: 1 }, R: { curl: 0.2, spread: 1 } } });
    if (fall > 0) {   // tomba em torno da ponta dos pes (pra -x)
      const piv = BP.clone().add(V(-0.45, 0, 0)); const q = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), 1.3 * fall);
      const off = B.root.position.clone().sub(piv).applyQuaternion(q); B.root.position.copy(piv.add(off)); B.root.quaternion.premultiply(q); B.root.position.y += 0.25 * fall; B.root.updateMatrixWorld(true);
    }
    B.root.userData.hang = fall > 0.05;
  };
  const placeDecal = () => {
    if (DEC) return; poseB(TH); B.root.updateMatrixWorld(true);
    const meshes = []; B.root.traverse(o => { if (o.isMesh && !o.userData.dec) meshes.push(o); });
    const q = B.root.getWorldQuaternion(new THREE.Quaternion()); const back = V(0, 0, -1).applyQuaternion(q), lf = V(1, 0, 0).applyQuaternion(q);
    const c0 = B.wp('bip_spine').lerp(B.wp('bip_neck'), 0.35); let best = null;
    for (const ox of [0, 0.15, -0.15]) { const st = c0.clone().addScaledVector(lf, ox).addScaledVector(back, 1.5); const R = new THREE.Raycaster(st, back.clone().negate(), 0, 2); const h = R.intersectObjects(meshes, false)[0]; if (h && (!best || h.distance < best.distance)) best = h; }
    const p = best ? best.point.clone() : c0.clone().addScaledVector(back, 0.35);
    const qq = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(p.clone().add(back), p, V(0, 1, 0))).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), 0.35));
    const targets = meshes.filter(m => new THREE.Box3().setFromObject(m).distanceToPoint(p) < 0.5).map(m => (m.isSkinnedMesh ? bake(m) : m));
    const bone = B.bones['bip_spine']; DEC = [];
    for (const tm of targets) { const g = new DecalGeometry(tm, p, new THREE.Euler().setFromQuaternion(qq), V(0.95, 0.95, 0.7)); if (!g.attributes.position.count) continue;
      const m = new THREE.Mesh(g, MC); m.userData.noCheck = true; m.userData.dec = true; m.renderOrder = 2; scene.add(m); bone.attach(m); DEC.push(m); }
  };
  ctx.extraReset = () => { spk.off(); spk2.off(); smoke.off(); goo.off(); if (DEC) DEC.forEach(d => (d.visible = false)); };
  ctx.checkAllow = (n, o) => !!(o && o.userData && o.userData.noCheck);
  // ---- guitarra: presa no corpo ate o golpe; a correia arrebenta e ela voa girando pra frente e cai na pista
  let G0 = null;
  const guitarFly = t => {
    if (!G0) { poseB(TH - 0.001); G0 = { p: G.g.position.clone(), q: G.g.quaternion.clone() }; poseB(t); }
    const dt = Math.max(0, t - TH), v = V(-2.2, 2.4, -2.1), gr = 9.8;
    const tl = (v.y + Math.sqrt(v.y * v.y + 2 * gr * (G0.p.y - (LY + 0.07)))) / gr;   // tempo ate o chao
    const d = Math.min(dt, tl); const p = G0.p.clone().addScaledVector(v, d); p.y = G0.p.y + v.y * d - 0.5 * gr * d * d;
    if (dt > tl) { const s = Math.min(dt - tl, 0.35); p.x += v.x * 0.3 * (s - s * s / 0.7); p.z += v.z * 0.3 * (s - s * s / 0.7); p.y = LY + 0.07; }
    const flat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0.6));
    const spin = new THREE.Quaternion().setFromAxisAngle(V(0.3, 0.2, 1).normalize(), 9 * d);
    const q = G0.q.clone().premultiply(spin); if (dt > tl) q.slerp(flat, sm(dt - tl, 0, 0.12));
    G.g.position.copy(p); G.g.quaternion.copy(q); G.g.visible = true; G.g.updateMatrixWorld(true);
  };
  const poseM = t => {
    const hit = sm(t, 41.3, 41.42), step = sm(t, 42.55, 43.0);
    pose(M, t, { walk: WM, look: chest(B).add(V(0, 0.6, 0)).lerp(B.wp('bip_head').add(V(0, 1.2, 0)), sm(t, 41.6, 42.3)), lookW: 0.85, expr: 0.6 + 0.8 * hit, jaw: 0.35 * sm(t, 41.0, 41.28) * (1 - sm(t, 41.8, 42.2)),
      lean: 0.2 * sm(t, 41.25, 41.42) * (1 - sm(t, 41.8, 42.3)) + 0.1 * step, crouch: 0.1 * sm(t, 41.1, 41.3) * (1 - sm(t, 41.5, 41.9)),
      arms: cc => { const k = sm(t, 40.0, 40.65); const [tL, tR] = AR(t).map((v, i) => toLocal(cc, cc.wp(i ? 'bip_hand_R' : 'bip_hand_L')).lerp(v, k)); const g = geo(cc);
        limbIK(cc, 'bip_upperarm_L', 'bip_lowerarm_L', 'bip_hand_L', tL, V(g.sxL * 0.5, -0.5, -0.7).normalize());
        limbIK(cc, 'bip_upperarm_R', 'bip_lowerarm_R', 'bip_hand_R', tR, V(g.sxR * 0.6, -0.2, -0.7).normalize()); },
      hands: { L: { curl: 0.4 }, R: { curl: 0.15 * (1 - sm(t, 40.8, 41.1)), spread: 1.5 * sm(t, 40.8, 41.1) } } });
  };
  const light = (t, back) => { L.hemi.intensity = 0.42; L.hemi.color.set(0xffd2a8); L.hemi.groundColor.set(0x2a1410);
    const c = BP.clone().add(V(0.8, 1.9, 0));
    L.spot(L.key, V(-14.5, LY + 6, 2.0), c, 46, 0xffe2bc, 0.55); L.key.distance = 18; L.key.penumbra = 0.6;
    L.spot(L.rim, V(-22, LY + 5, -5.5), c, 95, 0xff5ac8, 0.5); L.rim.distance = 18;
    L.ac(0, V(-13, LY + 4, -7.5), c, 38, 0x4ad8ff, 0.5); L.acc[0].distance = 18;
    L.pt(1, V(-12, LY + 4.5, 4), 20, 0xff9ad8, 20);
    L.pt(2, back, t > TH ? 6 * Math.exp(-(t - TH) * 6) : 0, 0x9aff70, 4); };
  const fxBase = g => { g.uSat.value = 0.8; g.uTint.value.set(1.05, 0.98, 0.9); g.uVig.value = 0.6; g.uStatic.value = 0.06; };

  const SH = [];
  // ===== 24) 39,73 – 41,33 — de frente pro Bonnie tocando -> gira pras costas; o Monty entra por tras com a garra erguida
  {
    const KC = [
      { t: 39.73, p: BP.clone().add(V(-2.5, 2.5, -1.7)), l: BP.clone().add(V(0, 2.15, 0)), f: 40 },
      { t: 40.45, p: BP.clone().add(V(0.6, 2.1, -3.6)), l: BP.clone().add(V(1.3, 2.2, 0.8)), f: 48 },
      { t: 41.0, p: BP.clone().add(V(3.0, 1.35, -2.0)), l: BP.clone().add(V(0.7, 2.4, 0.2)), f: 46 },
      { t: 41.331, p: BP.clone().add(V(4.3, 1.0, -0.6)), l: BP.clone().add(V(0.9, 2.6, 0.3)), f: 50 }];
    SH.push({ name: 'toca', a: 39.73, b: 41.331, vis: ['gbonnie', 'monty'], seen: { gbonnie: [39.73, 40.4], monty: [40.52, 40.94] },
      fn(t) {
        const cam = path(t, KC, { v1: true }); poseB(t); poseM(t);
        const wh = whip5(t, 39.73, 41.331, 0, 0, 0.3, 0.22, 0.5);
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, whip: wh, mbk: 1.2, dust: 0.4, shaft: 0,
          light: () => light(t, B.wp('bip_spine')),
          fx: g => { fxBase(g); g.uFlash.value = 0.85 * (1 - sm(t, 39.73, 39.88)) + 0.7 * sm(t, 41.27, 41.331); } };
      } });
  }
  // ===== 25) 41,33 – 42,91 — GOLPE: perfil -> orbita rapida pela frente enquanto ele cai; termina no Monty de pe; chicote W
  {
    const KC = [
      { t: 41.331, p: BP.clone().add(V(0.8, 2.1, -4.9)), l: BP.clone().add(V(0.75, 2.3, 0.3)), f: 48 },
      { t: 41.85, p: BP.clone().add(V(-1.8, 1.8, -4.4)), l: BP.clone().add(V(0.0, 1.8, 0.2)), f: 48 },
      { t: 42.4, p: BP.clone().add(V(-3.6, 1.2, -3.0)), l: BP.clone().add(V(-0.8, 1.0, 0.1)), f: 50 },
      { t: 42.91, p: BP.clone().add(V(-4.2, 0.8, -1.0)), l: BP.clone().add(V(-0.4, 1.5, 0.2)), f: 50 }];
    SH.push({ name: 'golpe', a: 41.331, b: 42.91, vis: ['gbonnie', 'monty'], seen: { gbonnie: [41.33, 42.91], monty: [41.33, 42.91] },
      fn(t) {
        const cam = path(t, KC);
        placeDecal(); guitarFly(t); poseB(t); poseM(t); guitarFly(t); DEC.forEach(d => (d.visible = t >= TH));
        const back = B.wp('bip_spine').lerp(B.wp('bip_neck'), 0.35).add(V(0.35, 0, 0.05));
        spk.set(t, TH, back, V(1, 0.5, -0.7), 1.5, 6); spk2.set(t, TH + 0.01, back, V(0.5, 0.8, -0.8), 1.3, 4.5);
        goo.set(t, TH, back, { r: 0.3, rise: 0.2, size: 0.35, op: 0.6, life: 0.5, mode: 'burst', dir: V(0.6, 0.4, -0.6) });
        smoke.set(t, 42.3, BP.clone().add(V(-1.8, 0.1, 0)), { r: 1.4, rise: 0.7, size: 1.3, op: 0.2, life: 1.6, mode: 'burst', dir: V(0, 0.2, 0) });
        const sh = Math.max(t > TH ? Math.exp(-(t - TH) * 6) : 0, t > 42.35 ? 0.6 * Math.exp(-(t - 42.35) * 7) : 0);
        const wh = whip5(t, 41.331, 42.91, 0, -1, 0.26, 0.22, 0.5);
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov - 4 * (t > TH ? Math.exp(-(t - TH) * 8) : 0), whip: wh, mbk: 1.3, dust: 0.4, shaft: 0, shake: shk(sh, t),
          light: () => light(t, back),
          fx: g => { fxBase(g); g.uFlash.value = 0.7 * Math.exp(-(t - 41.331) * 14); } };
      } });
  }
  return SH;
}
