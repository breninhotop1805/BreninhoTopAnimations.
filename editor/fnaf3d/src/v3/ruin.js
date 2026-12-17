// Video 7 — BONNIE BOWL EM RUINAS (bowling.glb, escala 0,5; preset 'ruin': escuro, frio, poeira).
// Medidas: pistas no piso ~0,6 correndo em x (de x ~-6 ate o fundo); pinos de cada pista em x ~-31,8..-32,6 (pista z -3,12);
// parede do fundo (cartazes) em x -31,5 a partir de y ~1,5; colunas em x -16 (z ~-7 e ~3). Parede do letreiro BONNIE BOWL em
// z ~-27,8 (x ~8,5), piso de cima ~1,95.
// Planos: 'enterrado' (17,60–20,10: mergulho do alto ate os escombros sob o letreiro que falha), 'pista' (20,10–23,57: cartela
// RUIN sobre a pista vazia; a Cassie passa rente a lente com a lanterna) e 'parede' (23,57–27,37: ela aperta o botao, a parede
// DESCE com poeira e a camera mergulha no escuro da abertura).
import * as THREE from 'three';
import { clamp, smooth, hash, e_io } from '../core.js';
import { pose, planWalk } from '../anim.js';
import { V, chest } from '../v2/common.js';
import { path, whip5, rl, toLocal } from './cam5.js';
import { armTrack, geo, armsIK } from './sbat.js';
import { cone, puffs, sparks, floorAt, flashlight, rubble, pile } from './sbkit.js';

const sm = (t, a, b) => smooth(rl(t, a, b));
const flick = (t, seed = 0) => { const a = hash(Math.floor(t * 24) + seed * 101); return a > 0.82 ? 0.1 : a > 0.7 ? 0.55 : 1; };   // neon falhando

function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }

export async function build(ctx) {
  const { C, L, scene, map } = ctx;
  const { cassie: K } = C;
  const LY = floorAt(map, -20, -3.1);            // piso da pista
  const F1 = floorAt(map, 8.5, -24.5);           // piso do letreiro
  const lamp = flashlight(scene);
  const beam = cone(scene, 0xfff1d8, 9, 1.35);
  const shaft = cone(scene, 0x9fb8d8, 7, 1.6);
  const dust = puffs(scene, 60, 0x8e8a80);
  const spk = sparks(scene, 50, 0xffd28a);

  // ---- pinos: some com os 10 pinos da pista z -3,12 (vao pra parede secreta) e espalha copias deitadas pela pista
  let pinGeo = null, pinMat = null; const hidePins = [];
  map.updateMatrixWorld(true);
  map.traverse(o => { if (!o.isMesh || !/skittle/i.test(o.name)) return; const b = new THREE.Box3().setFromObject(o); const c = b.getCenter(V());
    if (c.y < 1.2 && Math.abs(c.z + 3.1) < 0.5 && c.x < -31.4) { hidePins.push(o); if (!pinGeo) { pinGeo = o.geometry.clone().applyMatrix4(o.matrixWorld); pinGeo.computeBoundingBox(); const bb = pinGeo.boundingBox, cc = bb.getCenter(V()); pinGeo.translate(-cc.x, -bb.min.y, -cc.z); pinMat = o.material; } } });
  const PINS = new THREE.Group(); PINS.visible = false; scene.add(PINS);
  if (pinGeo) [[-12.2, -3.45, 1.4, 0.3], [-12.9, -2.75, 1.57, 2.1], [-13.6, -3.3, 1.5, 1.0], [-14.9, -2.5, 1.62, 2.6], [-17.5, -3.6, 1.52, 0.4], [-21.0, -2.9, 1.5, 1.9], [-29.0, -2.2, 1.55, 0.8], [-28.4, -3.8, 0, 0]]
    .forEach(([x, z, lay, yw]) => { const m = new THREE.Mesh(pinGeo, pinMat); m.position.set(x, LY + (lay ? 0.055 : 0), z); m.rotation.set(0, yw, lay); m.userData.noCheck = true; PINS.add(m); });

  // ---- escombros: na pista (forro caido, placas) e sob o letreiro BONNIE BOWL (pilha + placa encostada + vigas)
  const R1 = rubble(scene, [...pile(V(-19.5, LY, 4.2), 26, 2.0, 3, 0.45), ...pile(V(-25.5, LY, -7.6), 18, 1.6, 7, 0.4), ...pile(V(-11, LY, -6.8), 10, 1.0, 11, 0.3),
    ['slab', V(-19.8, LY + 0.5, 2.6), [0.55, 0.3, 0.1], [2.6, 1, 1.6]], ['beam', V(-23, LY + 0.7, 0.8), [0.2, 0.9, 0.45], 1], ['tile', V(-16.4, LY + 0.02, -1.8), [0, 0.6, 0.04], 1.3],
    ['tile', V(-24.4, LY + 0.03, -2.4), [0.05, 1.9, 0], 1.1], ['tile', V(-27.2, LY + 0.02, -4.0), [0, 0.3, 0.03], 1.2]], 2);
  const R2 = rubble(scene, [...pile(V(8.4, F1, -26.0), 46, 2.4, 5, 0.65), ['slab', V(7.0, F1 + 0.45, -27.3), [-1.2, 0.25, 0.1], [1.3, 1, 0.9]], ['slab', V(10.0, F1 + 0.35, -25.4), [0.3, -0.6, 0.25], [1.6, 1, 1.2]],
    ['beam', V(9.2, F1 + 0.9, -24.8), [0.75, 0.5, 0.3], 1.1], ['pipe', V(6.6, F1 + 2.9, -22.6), [0.12, 0, 0.18], [0.5, 1.9, 0.5]], ['pipe', V(10.4, F1 + 3.1, -23.6), [-0.1, 0, -0.15], [0.4, 1.6, 0.4]]], 9);

  // ---- parede secreta: painel de concreto com faixa de perigo, moldura metalica, botao; atras, a abertura ESCURA
  const PX = -30.95, PZ = -3.08, PW = 2.3, PH = 2.25;
  const wallTex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#3b3a38'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const v = 40 + 40 * Math.random(); g.fillStyle = `rgba(${v},${v},${v - 4},0.25)`; g.fillRect(Math.random() * w, Math.random() * h, 2 + 3 * Math.random(), 2 + 3 * Math.random()); }
    g.strokeStyle = 'rgba(0,0,0,0.55)'; g.lineWidth = 4; for (const y of [170, 340]) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
    for (let x = -60; x < w; x += 56) { g.fillStyle = '#c9a21c'; g.beginPath(); g.moveTo(x, h); g.lineTo(x + 28, h); g.lineTo(x + 68, h - 46); g.lineTo(x + 40, h - 46); g.fill(); }
    g.fillStyle = 'rgba(15,15,15,0.85)'; g.fillRect(0, h - 50, w, 4);
    g.fillStyle = 'rgba(210,200,170,0.32)'; g.font = 'bold 54px monospace'; g.fillText('B-02', 36, 92);
    g.fillStyle = 'rgba(0,0,0,0.35)'; for (let i = 0; i < 9; i++) { g.fillRect(40 + i * 50, 120 + 30 * Math.sin(i), 3, 120 + 80 * Math.random()); }   // escorridos
  });
  const SECRET = new THREE.Group(); SECRET.visible = false; scene.add(SECRET);
  const panel = new THREE.Mesh(new THREE.BoxGeometry(0.14, PH, PW), new THREE.MeshStandardMaterial({ map: wallTex, color: 0x6a6a6a, roughness: 0.92, metalness: 0.05 }));
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshBasicMaterial({ color: 0x000000, fog: false }));
  hole.rotation.y = Math.PI / 2; hole.position.set(PX - 0.12, LY + PH / 2, PZ);
  const holeGlow = new THREE.Mesh(new THREE.PlaneGeometry(PW * 0.9, 0.5), new THREE.MeshBasicMaterial({ map: canvasTex(64, 64, (g) => { const gr = g.createLinearGradient(0, 64, 0, 0); gr.addColorStop(0, 'rgba(255,40,30,0.55)'); gr.addColorStop(1, 'rgba(255,40,30,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  holeGlow.rotation.y = Math.PI / 2; holeGlow.position.set(PX - 0.11, LY + 0.25, PZ);
  const trimM = new THREE.MeshStandardMaterial({ color: 0x202226, roughness: 0.5, metalness: 0.85 });
  const trims = [[0.2, 0.18, PW + 0.36, 0, PH + 0.09, 0], [0.2, PH + 0.18, 0.18, 0, PH / 2, -(PW / 2 + 0.09)], [0.2, PH + 0.18, 0.18, 0, PH / 2, PW / 2 + 0.09]]
    .map(([sx, sy, sz, x, y, z]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), trimM); m.position.set(PX - 0.02 + x, LY + y, PZ + z); return m; });
  const btnBox = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.16), trimM); btnBox.position.set(PX + 0.1, LY + 1.02, PZ - PW / 2 - 0.09);
  const btn = new THREE.Mesh(new THREE.CircleGeometry(0.035, 16), new THREE.MeshBasicMaterial({ color: 0xff2a1a, toneMapped: false }));
  btn.rotation.y = Math.PI / 2; btn.position.set(PX + 0.145, LY + 1.04, PZ - PW / 2 - 0.09);
  SECRET.add(panel, hole, holeGlow, btnBox, btn, ...trims); SECRET.traverse(o => { o.userData.noCheck = true; });
  const setPanel = (drop, lit) => { panel.position.set(PX, LY + PH / 2 - drop * (PH + 0.05), PZ); panel.visible = drop < 0.999;
    btn.material.color.set(lit ? 0x2aff5a : 0xff2a1a).multiplyScalar(lit ? 5 : 3); };

  ctx.extraReset = () => { lamp.off(); beam.off(); shaft.off(); dust.off(); spk.off(); R1.on(false); R2.on(false); PINS.visible = false; SECRET.visible = false; hidePins.forEach(o => (o.visible = true)); };
  ctx.checkAllow = (n, o) => !!(o && o.userData && o.userData.noCheck);
  const lanesSet = () => { setPanel(0, false); R1.on(true); PINS.visible = true; SECRET.visible = true; hidePins.forEach(o => (o.visible = false)); };
  const ruinAmb = (k = 1) => { L.hemi.intensity = 0.15 * k; L.hemi.color.set(0x6a7a90); L.hemi.groundColor.set(0x0a0c10); };
  // lanterna na mao direita da Cassie, mirando 'aim' (mundo)
  const lampAt = (aim, on = 1) => { const h = K.wp('bip_hand_R'); const d = aim.clone().sub(h).normalize(); lamp.set(h.clone().addScaledVector(d, 0.05), d, on); const tip = lamp.tip();
    beam.set(tip, aim, 0.07 * on); return { tip, d }; };
  const lampLight = (tip, aim, I = 50, ang = 0.38) => { L.spot(L.key, tip, aim, I, 0xfff0d8, ang); L.key.distance = 20; L.key.penumbra = 0.55; };
  const gK = geo(K); const Sy = gK.Sy;
  const KL = (x, y, z) => V(gK.sxL * x, y, z), KR = (x, y, z) => V(gK.sxR * x, y, z);
  const SH = [];

  // ===== 5) 17,60 – 20,10 "Mas o segredo dele estava muito bem enterrado." — letreiro BONNIE BOWL falhando, mergulho ate os escombros
  {
    const KC = [
      { t: 17.6, p: V(7.0, F1 + 3.3, -17.6), l: V(8.5, F1 + 1.9, -27.8), f: 52 },
      { t: 18.9, p: V(8.1, F1 + 2.0, -21.6), l: V(8.5, F1 + 0.95, -27.2), f: 48 },
      { t: 20.1, p: V(8.65, F1 + 0.5, -23.9), l: V(8.5, F1 + 0.25, -27.2), f: 44 }];
    SH.push({ name: 'enterrado', a: 17.6, b: 20.1, vis: [], seen: {},
      fn(t) {
        R2.on(true); const cam = path(t, KC);
        const nf = flick(t, 3) * sm(t, 17.75, 17.95);
        shaft.set(V(9.3, F1 + 5.2, -25.2), V(8.4, F1, -26.0), 0.05);
        spk.set(t, 18.62, V(10.2, F1 + 2.6, -27.6), V(-0.3, 0.2, 1), 1.3, 3);
        dust.set(t, 16, V(8.4, F1 + 0.6, -25.8), { r: 2.2, rise: 1.6, size: 1.6, op: 0.12, life: 4 });
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, mbk: 1.1, dust: 0.9, shaft: 0,
          light: () => { ruinAmb(1.4);
            L.pt(0, V(8.5, F1 + 2.4, -26.9), 4.5 * nf, 0xff6ab8, 5); L.pt(1, V(6.8, F1 + 2.2, -26.9), 3 * nf, 0x4af0d0, 4);
            L.spot(L.rim, V(9.3, F1 + 5.2, -25.2), V(8.4, F1, -26.0), 28, 0xa8c0e0, 0.32); L.rim.distance = 12;
            L.pt(2, V(10.2, F1 + 2.6, -27.4), 10 * Math.max(0, 1 - Math.abs(t - 18.7) * 5), 0xffc070, 5); },
          fx: g => { g.uFade.value = 1 - sm(t, 17.6, 18.0); g.uFlash.value = 0.85 * sm(t, 19.95, 20.1); g.uVig.value = 0.5; } };
      } });
  }

  // ===== 6) 20,10 – 23,57 "No DLC Ruin, se você for até o fundo da velha pista de boliche" — cartela RUIN (20,87) sobre a pista vazia
  {
    const W = planWalk(K, { p0: V(-9.9, LY, -2.55), p1: V(-18.0, LY, -3.5), t0: 21.55, t1: 25.3, step: 0.5, ramp: 0.25 });   // passa rente a lente
    const AR = armTrack([[20, KL(0.3, Sy - 0.62, 0.05), KR(0.22, Sy - 0.22, 0.42)], [24, KL(0.3, Sy - 0.62, 0.05), KR(0.22, Sy - 0.2, 0.44)]]);
    const KC = [
      { t: 20.1, p: V(-10.4, LY + 0.32, -3.12), l: V(-31, LY + 0.75, -3.1), f: 46 },
      { t: 21.9, p: V(-11.2, LY + 0.42, -3.12), l: V(-31, LY + 0.85, -3.1), f: 46 },
      { t: 23.57, p: V(-12.1, LY + 0.9, -3.15), l: V(-30, LY + 0.95, -3.1), f: 48 }];
    SH.push({ name: 'pista', a: 20.1, b: 23.57, vis: ['cassie'], seen: { cassie: [22.95, 23.57] },
      fn(t) {
        lanesSet(); const cam = path(t, KC);
        const aim = V(-27 + 1.5 * Math.sin(t * 0.9), LY + 0.4 + 0.25 * Math.sin(t * 1.3), -3.1 + 0.9 * Math.sin(t * 0.7));
        pose(K, t, { walk: W, look: aim, lookW: 0.6, expr: 0.3, breathe: 1.3, guard: false, arms: armsIK(AR(t)), hands: { L: { curl: 0.4 }, R: { curl: 1 } } });
        const { tip } = lampAt(aim);
        dust.set(t, 15, V(-16, LY + 0.8, -3.0), { r: 3.5, rise: 0.8, size: 1.4, op: 0.06, life: 5 });
        const wh = whip5(t, 20.1, 23.57, 0, 1, 0.3, 0.26, 0.6);
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, whip: wh, mbk: 1.1, dust: 1.0, shaft: 0,
          light: () => { ruinAmb(1); lampLight(tip, aim, 55);
            L.pt(0, V(-24, LY + 3.2, 3.5), 8 * flick(t, 1), 0xff3f8a, 12); L.pt(1, V(-28, LY + 3.0, -8), 7 * flick(t + 0.3, 2), 0x3ad8ff, 12); L.pt(3, V(-18, LY + 3.4, -3), 5, 0x5a7ab0, 14);
            L.spot(L.rim, V(-31, LY + 3.5, -3.1), V(-20, LY + 0.8, -3.1), 25, 0x6a90c8, 0.5); L.rim.distance = 26;
            const kc = chest(K); L.ac(0, kc.clone().add(V(-2.2, 1.6, 1.4)), kc, 18, 0x8fb0ff, 0.5); L.acc[0].distance = 6; L.ac(1, kc.clone().add(V(2.0, 0.6, -1.2)), kc, 10, 0xffb070, 0.6); L.acc[1].distance = 5; },
          fx: g => { g.uFlash.value = 0.8 * (1 - sm(t, 20.1, 20.4)); g.uVig.value = 0.5; } };
      } });
  }

  // ===== 7) 23,57 – 27,37 "e desativar uma parede secreta, vai acessar uma área que ninguém deveria ver." — a parede DESCE
  {
    const W = planWalk(K, { p0: V(-27.4, LY, -3.6), p1: V(-29.85, LY, -4.0), t0: 23.1, t1: 24.42, step: 0.46, ramp: 0.3 });
    const BTN = V(PX + 0.16, LY + 1.04, PZ - PW / 2 - 0.09);
    const DROP0 = 25.0, DROP1 = 25.95;
    const KC = [
      { t: 23.57, p: V(-26.6, LY + 1.25, -1.0), l: V(-30.2, LY + 1.0, -4.1), f: 48 },
      { t: 24.9, p: V(-27.4, LY + 1.2, -1.5), l: V(-30.4, LY + 1.05, -3.9), f: 46 },
      { t: 26.05, p: V(-28.3, LY + 1.3, -2.25), l: V(-31.1, LY + 1.15, -3.1), f: 44 },
      { t: 27.37, p: V(-30.86, LY + 1.12, -3.08), l: V(-32.0, LY + 1.1, -3.08), f: 38 }];
    SH.push({ name: 'parede', a: 23.57, b: 27.37, vis: ['cassie'], seen: { cassie: [23.57, 25.38] },
      fn(t) {
        lanesSet(); const cam = path(t, KC);
        const reach = sm(t, 24.35, 24.7) * (1 - sm(t, 24.95, 25.25)), flinch = sm(t, 25.0, 25.2) * (1 - sm(t, 25.9, 26.4));
        const lit = t > 24.72, drop = e_io(clamp((t - DROP0) / (DROP1 - DROP0)));
        setPanel(drop, lit);
        const aim = V(PX, LY + 1.1 + 0.4 * Math.sin(t * 1.1), PZ + 0.5 * Math.sin(t * 0.8)).lerp(V(PX, LY + 0.8, PZ), sm(t, 25.3, 25.8));
        pose(K, t, { walk: W, look: aim.clone().lerp(BTN, reach), lookW: 0.8, crouch: 0.08 * flinch, lean: -0.12 * flinch + 0.08 * reach, headTilt: -0.1 * flinch, expr: 0.3 + 0.7 * flinch, breathe: 1.5, guard: false,
          arms: cc => { const g = geo(cc); const base = [KL(0.3, Sy - 0.62, 0.05), KR(0.22, Sy - 0.2, 0.44)];
            if (reach > 0.001) base[0] = base[0].lerp(toLocal(cc, BTN), reach);
            base[1].y += 0.06 * flinch; armsIK(base)(cc); },
          hands: { L: { curl: 0.3 + 0.2 * (1 - reach), point: reach }, R: { curl: 1 } } });
        const { tip } = lampAt(aim, 1); beam.mat.uniforms.uI.value *= 1 - sm(t, 25.8, 26.3);
        dust.set(t, DROP0 + 0.05, V(PX + 0.5, LY + 0.2, PZ), { r: 1.2, rise: 1.1, size: 0.9, op: 0.12, life: 1.35, mode: 'burst', dir: V(0.35, 0.3, 0) });
        const sh = t > DROP0 && t < DROP1 + 0.25 ? 0.012 * (1 - sm(t, DROP1 - 0.1, DROP1 + 0.25)) : 0;
        const wh = whip5(t, 23.57, 27.37, -1, 0, 0.26, 0.3, 0.6);
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, whip: wh, mbk: 1.15, dust: 1.0, shaft: 0, shake: sh ? V(sh * Math.sin(t * 83), sh * Math.cos(t * 71), 0) : null,
          light: () => { ruinAmb(1); lampLight(tip, aim, 45, 0.36); const kc = chest(K); L.ac(0, kc.clone().add(V(2.4, 1.4, 1.6)), kc, 16, 0x8fb0ff, 0.5); L.acc[0].distance = 6;
            L.pt(0, V(PX + 0.3, LY + 1.05, PZ - PW / 2 - 0.1), lit ? 2.5 : 1.8, lit ? 0x40ff70 : 0xff3020, 2.2);
            L.pt(1, V(-26, LY + 3.2, -9), 5 * flick(t, 4), 0xff3f8a, 9);
            L.spot(L.rim, V(-27, LY + 3.6, 2.5), V(-30, LY + 0.8, -3.8), 30, 0x6a90c8, 0.45); L.rim.distance = 14;
            L.pt(2, V(PX - 0.4, LY + 0.3, PZ), 3 * drop, 0xff2a18, 3); },
          fx: g => { g.uVig.value = 0.5 + 0.3 * sm(t, 26.4, 27.37); g.uFade.value = 0.85 * sm(t, 27.0, 27.37); } };
      } });
  }
  return SH;
}
