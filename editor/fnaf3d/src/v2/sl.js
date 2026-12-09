// V2 — Sister Location (Ballora Gallery recolorida como o CIRCO da Baby), 49,62–60,98.
// Sala: x -4,4..4,4, z -4,2..3,6, piso y 0,41, teto 3,78; palco redondo no fundo (topo y 0,836, z -2,1..-4,2, x -0,13)
// com espelho e lampadas em arco; porta na parede esquerda; janelas/canos na direita.
// Baby guia/avisa/protege (luz quente) -> verdade (luz vermelha) -> Scooper balanca, olhos do Ennard no escuro, flash.
import * as THREE from 'three';
import { clamp, mix, e_io, e_out, noise1 } from '../core.js';
import { qAxis } from '../rig.js';
import { pose, planWalk } from '../anim.js';
import { V, head, chest } from './common.js';
import { seq, whip, impact } from './cam2.js';

// paredes listradas de circo (listras verticais pela posicao no mundo: nao depende do UV do modelo)
function circusWalls(m) {
  m.color.set(0xffffff); m.roughness = 0.6; m.metalness = 0.05;
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <color_fragment>', `#include <color_fragment>
      float u = (abs(vWP.x) > 4.2 ? vWP.z : vWP.x) * 1.45; float s = smoothstep(0.46, 0.54, abs(fract(u) - 0.5) * 2.0);
      vec3 cA = vec3(0.62, 0.05, 0.1), cB = vec3(0.92, 0.82, 0.66);
      vec3 col = mix(cA, cB, s);
      if (vWP.y < 1.45) col = vec3(0.32, 0.03, 0.07) * (0.8 + 0.2 * s);                       // rodape bordo
      if (vWP.y > 1.45 && vWP.y < 1.56) col = vec3(0.95, 0.68, 0.12);                          // faixa dourada
      if (vWP.y > 3.2) col = vec3(0.45, 0.04, 0.12);
      diffuseColor.rgb *= col;`);
  };
  m.customProgramCacheKey = () => 'circusWalls'; m.needsUpdate = true;
}
// bandeirinhas
function bunting(scene) {
  const g = new THREE.Group(); const cols = [0xd8213a, 0xf2c230, 0xf4efe6, 0x27a7b8, 0xe0559a];
  const tri = new THREE.BufferGeometry().setFromPoints([V(-0.09, 0, 0), V(0.09, 0, 0), V(0, -0.22, 0)]); tri.computeVertexNormals();
  const mats = cols.map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, side: THREE.DoubleSide, emissive: c, emissiveIntensity: 0.06 }));
  const line = (a, b, sag, n) => { for (let i = 0; i <= n; i++) { const k = i / n; const p = a.clone().lerp(b, k); p.y -= sag * 4 * k * (1 - k); const m = new THREE.Mesh(tri, mats[i % mats.length]); m.position.copy(p);
    m.lookAt(p.clone().add(V().crossVectors(b.clone().sub(a), V(0, 1, 0)).normalize())); m.rotation.z += 0.08 * Math.sin(i * 1.7); m.castShadow = false; m.userData.noCheck = true; g.add(m); } };
  line(V(-4.3, 3.55, -1.6), V(4.3, 3.55, -1.6), 0.5, 26); line(V(-4.3, 3.55, 0.4), V(4.3, 3.55, 0.4), 0.55, 26); line(V(-4.3, 3.55, 2.3), V(4.3, 3.55, 2.3), 0.5, 26);
  line(V(-0.13, 3.7, -2.4), V(-4.3, 3.4, 3.4), 0.45, 24); line(V(-0.13, 3.7, -2.4), V(4.3, 3.4, 3.4), 0.45, 24);
  scene.add(g); return g;
}
// Scooper: braco mecanico do teto com a "colher" de garras (pivo no teto, gira em z)
function scooper(scene) {
  const metal = new THREE.MeshStandardMaterial({ color: 0x5d6168, roughness: 0.48, metalness: 0.8 }), dark = new THREE.MeshStandardMaterial({ color: 0x1b1c1f, roughness: 0.5, metalness: 0.6 });
  const hazard = new THREE.MeshStandardMaterial({ color: 0xd9a21b, roughness: 0.5, metalness: 0.3 });
  const lamp = new THREE.MeshStandardMaterial({ color: 0x300000, emissive: new THREE.Color(0xff1a12), emissiveIntensity: 0 });
  const root = new THREE.Group(); const piv = new THREE.Group(); root.add(piv);
  const add = (geo, mat, p, r) => { const m = new THREE.Mesh(geo, mat); m.position.copy(p); if (r) m.rotation.set(...r); m.castShadow = true; piv.add(m); return m; };
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.3, 0.7), dark); base.position.y = 0.12; base.castShadow = true; root.add(base);
  add(new THREE.SphereGeometry(0.17, 24, 16), metal, V(0, 0, 0));
  add(new THREE.CylinderGeometry(0.1, 0.12, 1.3, 20), metal, V(0, -0.68, 0));
  add(new THREE.CylinderGeometry(0.035, 0.035, 1.2, 10), dark, V(0.14, -0.65, 0.05));              // pistao hidraulico
  add(new THREE.CylinderGeometry(0.13, 0.13, 0.12, 20), hazard, V(0, -0.3, 0));
  add(new THREE.SphereGeometry(0.14, 20, 14), metal, V(0, -1.36, 0));
  add(new THREE.CylinderGeometry(0.08, 0.1, 0.55, 18), metal, V(0, -1.66, 0));
  const head = new THREE.Group(); head.position.set(0, -1.98, 0); piv.add(head);
  const cup = new THREE.Mesh(new THREE.SphereGeometry(0.34, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x60656c, roughness: 0.42, metalness: 0.85, side: THREE.DoubleSide }));
  cup.rotation.x = Math.PI / 2; cup.position.z = 0.02; cup.castShadow = true; head.add(cup);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.03, 10, 40), hazard); ring.position.z = 0.02; head.add(ring);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 10), metal); tooth.position.set(Math.cos(a) * 0.33, Math.sin(a) * 0.33, 0.1); tooth.rotation.x = Math.PI / 2; head.add(tooth); }
  const l = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), lamp); l.position.set(0, 0, -0.33); head.add(l);
  root.traverse(o => { o.userData.noCheck = true; });
  scene.add(root);
  return { root, piv, head, lamp };
}
function glints(scene, col) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const tex = new THREE.CanvasTexture(cv);
  const S = [0, 1].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: col, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.userData.noCheck = true; s.visible = false; scene.add(s); return s; });
  return { set(c, camP, I, size = 0.08) { ['bip_eye_L', 'bip_eye_R'].forEach((b, i) => { const s = S[i]; s.visible = I > 0.01; if (!s.visible) return; const p = c.wp(b); s.position.copy(p.addScaledVector(camP.clone().sub(p).normalize(), 0.06)); s.scale.setScalar(size); s.material.opacity = I; }); },
    off() { S.forEach(s => (s.visible = false)); } };
}

export async function build(ctx) {
  const { C, L, map, scene } = ctx; const BA = C.baby, EN = C.ennard;
  let bulbs = null, mirror = null;
  map.traverse(o => { if (!o.isMesh) return; const m = o.material;
    if (m.name === 'Walls' && !m.userData.circ) { circusWalls(m); m.userData.circ = 1; }
    if (m.name === 'StageMirror') { o.material = new THREE.MeshStandardMaterial({ color: 0x5a0a2a, roughness: 0.15, metalness: 0.6, emissive: new THREE.Color(0x3a0418), emissiveIntensity: 0.6 }); mirror = o; }
    if (m.name === 'StageLights') { o.material = new THREE.MeshStandardMaterial({ color: 0xfff1c8, emissive: new THREE.Color(0xffc860), emissiveIntensity: 0, roughness: 0.3 }); bulbs = o; }
    if (m.name === 'Floor' && !m.userData.fl) { m.color.multiply(new THREE.Color(1.0, 0.78, 0.82)); m.userData.fl = 1; }
    if (m.name === 'Wires' && !m.userData.w) { m.color.multiply(new THREE.Color(1.0, 0.45, 0.45)); m.userData.w = 1; }
    if (/Stage1|Bronze|Wires|Scooper/.test(m.name)) o.castShadow = true; });
  bunting(scene);
  const SC = scooper(scene); SC.root.position.set(3.15, 3.66, 0.9); SC.root.updateMatrixWorld(true);
  const gEn = glints(scene, 0xe8f4ff), gBa = glints(scene, 0x9dffb0);
  const STG = V(-0.13, 0.836, -2.72);
  const circus = (t, I = 1, on = 1) => { L.hemi.intensity = 0.09 * I; L.hemi.color.set(0x8a4a60); L.hemi.groundColor.set(0x120406);
    L.pt(0, V(-2.6, 3.0, 1.2), 2.2 * I, 0xffb070, 7); L.pt(1, V(2.6, 3.0, 1.2), 2.0 * I, 0xff5aa0, 7); L.pt(2, V(-0.13, 2.9, -2.6), 2.4 * I * on, 0xffd890, 4); L.pt(3, V(0, 3.2, 2.6), 1.2 * I, 0xff7a6a, 6); };
  const red = (t, I = 1) => { L.hemi.intensity = 0.04; L.hemi.color.set(0x601018); L.hemi.groundColor.set(0x080203);
    const a = 0.65 + 0.35 * Math.sin(t * 9); L.pt(0, V(-2.6, 3.0, 1.2), 2.2 * I * a, 0xff1a14, 7); L.pt(1, V(2.6, 3.0, 1.2), 2.2 * I * (1.65 - a), 0xff1a14, 7); };
  const bulbsOn = (t, k) => { if (!bulbs) return; bulbs.material.emissiveIntensity = k * (1.4 + 0.5 * (Math.sin(t * 14) > 0 ? 1 : 0)); };
  const babyPose = (t, look, o = {}) => pose(BA, t, Object.assign({ pos: STG, yaw: 0, look, lookW: 1, expr: 1, breathe: 1 }, o));
  // gestos da Baby: um braco aponta / dois bracos abrem (abraco protetor)
  const gesture = (pt, wide) => c => { for (const s of ['L', 'R']) { const ua = 'bip_upperarm_' + s, la = 'bip_lowerarm_' + s, ha = 'bip_hand_' + s; if (!c.has(la)) continue;
    const d0 = c.dirBind(ua, la), sx = Math.sign(d0.x) || 1; const rest = V(sx * 0.3, -1, 0.05).normalize();
    let dir = rest.clone(); let bend = 0.25;
    if (s === 'R' && pt > 0) { dir.lerp(V(sx * 0.55, 0.15, 0.85).normalize(), pt); bend = mix(0.25, 0.1, pt); }
    if (wide > 0) { dir.lerp(V(sx * 0.85, -0.05, 0.55).normalize(), wide); bend = mix(bend, 0.55, wide); }
    c.aim(ua, d0, V(0, 0, 1), dir.normalize(), V(0, 0, 1)); const e0 = c.dirBind(ua, la); const ax = V().crossVectors(e0, V(0, 0, 1)).normalize(); c.add(la, qAxis(ax, bend)); } };
  const SH = [];
  const reset = () => { SC.piv.rotation.set(0, 0, 0.12); SC.lamp.emissiveIntensity = 0; bulbsOn(0, 0); gEn.off(); gBa.off(); };

  const fhB = () => head(BA).add(V(0, 0.05, 0));
  const keyB = (t, I = 26, from = V(0.9, 3.4, 0.6)) => { const hp = fhB(); L.spot(L.key, from, chest(BA).lerp(hp, 0.5), I, 0xffdcb0, 0.35);
    L.spot(L.rim, V(-1.4, 3.4, -4.1), hp, 28, 0xff4fa0, 0.55); L.ac(0, V(2.4, 0.5, -1.0), hp, 9, 0x27c7d8, 0.5); L.fill.position.set(0.4, 1.4, -1.2); L.fill.intensity = 0.5; L.fill.color.set(0xffb0a0); };
  const cam1 = (t, a, P, Lk, f, dr, seed, hand = 0.9) => seq(t, [{ t: a, p: P, l: Lk, f, dr }], { seed, hand });
  SC.root.visible = false;   // sem o Scooper: nada mexendo sozinho sem sentido

  // ======================= INTRO 5/5 (4,93 – 6,16): Baby no holofote abre os bracos, doce ("e voce ainda agradeceu") =======================
  SH.push({ a: 4.93, b: 6.16, name: 'intro_baby', vis: ['baby'], fn: (t, lt, u) => {
    reset(); bulbsOn(t, 1);
    const r = cam1(t, 4.93, V(1.25, 1.75, 1.3), () => chest(BA).lerp(fhB(), 0.55), 46, V(-0.32, 0.14, -0.45), 55);
    const op = e_io((t - 5.1) / 0.6);
    babyPose(t, r.pos, { headTilt: 0.2 * op + 0.05 * Math.sin(t * 2), lean: 0.04 * op, arms: gesture(0, 0.75 * op), hands: { R: { curl: mix(0.32, 0.12, op), spread: op }, L: { curl: mix(0.32, 0.12, op), spread: op } } });
    r.ap = 0.0012; r.light = () => { circus(t, 0.8); keyB(t, 30, V(1.4, 3.5, 0.4)); };
    return r;
  } });

  // ======================= "E por fim, no Sister Location," (49,62 – 51,2): o circo se revela =======================
  SH.push({ a: 49.62, b: 51.2, name: 'sl_circo', vis: ['baby'], fn: (t, lt, u) => {
    reset();
    const on = clamp((t - 50.66) / 0.35);
    babyPose(t, V(0.4, 1.5, 0.6), { lookW: 0.5, lean: -0.04 });
    bulbsOn(t, on * (Math.sin((t - 50.66) * 30) > -0.3 || t > 51.0 ? 1 : 0));
    const r = cam1(t, 49.62, V(2.6, 0.95, 3.0), V(-0.13, 1.6, -2.6), 56, V(-0.5, 0.45, -0.4), 51, 1.0);
    r.whip = whip(t, 49.62, 51.2, 1, 0); r.ap = 0.0012;
    r.light = () => { circus(t, 0.35 + 0.65 * on, on); const hp = fhB();
      L.spot(L.key, V(1.6, 3.6, 0.2), chest(BA).lerp(hp, 0.5), 6 * on, 0xffe2b8, 0.32); L.spot(L.rim, V(-1.6, 3.4, -4.0), hp, 30 * on, 0xff4fa0, 0.55); L.ac(0, V(-3.2, 0.5, 1.5), hp, 10 * on, 0x27c7d8, 0.5); };
    return r;
  } });
  // ======================= "a campea e a Circus Baby" (51,2 – 52,75): contra-plongee, holofote acende nela =======================
  SH.push({ a: 51.2, b: 52.75, name: 'sl_campea', vis: ['baby'], fn: (t, lt, u) => {
    reset(); bulbsOn(t, 1);
    const spot = e_io((t - 51.9) / 0.3);
    const r = cam1(t, 51.2, V(-1.35, 1.3, -0.1), () => fhB().add(V(0, -0.25, 0)), 50, V(0.45, 0.25, 0.05), 56);
    babyPose(t, r.pos, { lookW: 0.4 + 0.6 * spot, headTilt: 0.14 * spot, lean: -0.04, brow: 0.2 * spot });
    r.ap = 0.0012; r.light = () => { circus(t, 0.8); keyB(t, 8 + 28 * spot, V(1.6, 3.6, 0.2)); };
    return r;
  } });
  // ======================= "Ela te guia," (52,75 – 54,0): ela aponta o caminho =======================
  SH.push({ a: 52.75, b: 54.0, name: 'sl_guia', vis: ['baby'], fn: (t, lt, u) => {
    reset(); bulbsOn(t, 1);
    const g = e_io((t - 53.3) / 0.35);
    const r = cam1(t, 52.75, V(1.95, 1.95, -0.3), () => chest(BA).lerp(fhB(), 0.5), 46, V(-0.35, 0.05, 0.25), 57);
    babyPose(t, r.pos.clone().lerp(V(2.6, 1.2, 1.6), 0.6 * g), { lookW: 1, headTilt: 0.12 * Math.sin(t * 1.4), lean: 0.03 * g, arms: gesture(g, 0), hands: { R: { point: g, curl: mix(0.32, 0.75, g) } } });
    r.ap = 0.0012; r.light = () => { circus(t, 0.85); keyB(t); };
    return r;
  } });
  // ======================= "te avisa dos perigos" (54,0 – 54,9): por cima do ombro dela, apontando a porta escura =======================
  const DANGER = V(-4.3, 1.4, 1.6);
  SH.push({ a: 54.0, b: 54.9, name: 'sl_avisa', vis: ['baby'], fn: (t, lt, u) => {
    reset(); bulbsOn(t, 1);
    const w = e_io((t - 54.0) / 0.45) * (1 - e_io((t - 54.45) / 0.4));
    const r = cam1(t, 54.0, V(1.7, 1.75, -0.2), () => fhB().add(V(0, -0.3, 0)), 46, V(-0.1, -0.02, 0.1), 58);
    babyPose(t, DANGER.clone().add(V(0, 0.4, 0)), { yaw: -0.35 * w, lookW: 1, lean: 0.05 * w, brow: -0.4 * w, arms: c => { const s2 = 'L'; if (!c.has('bip_lowerarm_L')) return;
        const ua = 'bip_upperarm_L', la = 'bip_lowerarm_L'; const d0 = c.dirBind(ua, la), sx = Math.sign(d0.x) || 1; c.aim(ua, d0, V(0, 0, 1), V(sx * 0.3, -1, 0.05).normalize().lerp(V(sx * 0.95, 0.15, 0.35).normalize(), w).normalize(), V(0, 0, 1)); },
      hands: { L: { point: w, curl: mix(0.32, 0.75, w) } } });
    r.ap = 0.0012;
    r.light = () => { circus(t, 0.8); keyB(t, 36); L.pt(4, DANGER.clone().add(V(0.3, 0.4, 0)), 1.4, 0xff2a20, 3); };
    return r;
  } });
  // ======================= "e te protege a noite inteira" (54,9 – 56,48): abre os bracos pra lente =======================
  SH.push({ a: 54.9, b: 56.48, name: 'sl_protege', vis: ['baby'], fn: (t, lt, u) => {
    reset(); bulbsOn(t, 1);
    const prot = e_io((t - 55.15) / 0.5);
    const r = cam1(t, 54.9, V(-0.45, 1.95, 0.75), () => fhB().add(V(0, -0.25, 0)), 46, V(0.08, 0.04, -0.3), 59);
    babyPose(t, r.pos, { lookW: 1, lean: 0.06 * prot, headTilt: 0.1 * prot + 0.06 * Math.sin(t * 1.4), arms: gesture(0, prot), hands: { R: { curl: mix(0.32, 0.12, prot), spread: prot }, L: { curl: mix(0.32, 0.12, prot), spread: prot } } });
    r.whip = whip(t, 54.9, 56.48, 0, 1); r.ap = 0.0012; r.light = () => { circus(t, 0.85); keyB(t, 28, V(0.2, 3.4, 0.9)); };
    return r;
  } });

  // ======================= "Ate voce descobrir" (56,48 – 57,46): a luz vira vermelha =======================
  const camP0 = V(0.32, 1.66, -1.45);
  const redKey = (t, cut) => { const hp = fhB(); L.spot(L.key, V(-0.13, 0.55, -1.4), hp, 30 * cut, 0xff2a20, 0.4); L.spot(L.rim, V(-1.4, 3.4, -4.1), hp, 14 + 20 * (1 - cut), 0xff3050, 0.55); L.ac(0, V(1.5, 2.8, -1.8), hp, 2.5, 0xffb0a0, 0.4); };
  SH.push({ a: 56.48, b: 57.46, name: 'sl_verdade', vis: ['baby'], fn: (t, lt, u) => {
    reset(); bulbsOn(t, t < 56.55 ? 1 : 0);
    const cut = clamp((t - 56.5) / 0.08);
    const r = cam1(t, 56.48, V(1.25, 1.35, -0.1), () => fhB().add(V(0, 0.1, 0)), 46, V(-0.1, 0.06, -0.2), 53, 1.0);
    babyPose(t, r.pos, { lookW: 0.6 + 0.4 * e_io((t - 56.9) / 0.4), headTilt: 0.1, expr: 0.5 });
    r.ap = 0.0013; r.light = () => { if (cut < 1) circus(t, 1 - cut); red(t, cut); redKey(t, cut); L.hemi.intensity *= 0.35; };
    gBa.set(BA, r.pos, 0.35 * cut, 0.05);
    return r;
  } });
  // ======================= "que ela so te manteve vivo" (57,46 – 58,66): rosto de perto, cabeca inclina devagar =======================
  SH.push({ a: 57.46, b: 58.66, name: 'sl_vivo', vis: ['baby'], fn: (t, lt, u) => {
    reset();
    const turn = e_io((t - 57.6) / 0.7);
    const r = cam1(t, 57.46, camP0.clone().add(V(0.25, 0.05, 0.45)), () => fhB().add(V(0, 0.3, 0)), 38, V(-0.06, 0.02, -0.12), 60, 1.0);
    babyPose(t, camP0, { lookW: 1, headTilt: mix(0.1, 0.34, turn), lean: 0.08 * turn, crouch: 0.02 * turn, expr: 0.4 });
    r.whip = whip(t, 57.46, 58.66, 0, -1); r.ap = 0.0013; r.light = () => { red(t, 1); redKey(t, 1); L.hemi.intensity *= 0.35; };
    gBa.set(BA, r.pos, 0.35, 0.05);
    return r;
  } });

  // ======================= "porque precisava do seu corpo" (58,66 – 59,7): o Ennard sai do escuro atras dela =======================
  // Ennard: animacoes OFICIAIS do jogo (andar ate a porta / jumpscare) tocadas por tempo (deterministico)
  const enMix = new THREE.AnimationMixer(EN.inner.children[0]);
  const enAct = n => { const cl = EN.clips.find(a => a.name.includes(n)); const ac = enMix.clipAction(cl); ac.setLoop(THREE.LoopOnce); ac.clampWhenFinished = true; return ac; };
  const A_WALK = enAct('Walk_LeftDoor_SK'), A_JS = enAct('JumpScare');
  const enPlay = (act, x, pos, yaw) => { EN.reset(); enMix.stopAllAction(); act.reset(); act.play(); enMix.setTime(Math.max(0, x));
    EN.root.position.copy(pos); EN.root.rotation.set(0, yaw, 0); EN.root.updateMatrixWorld(true); };
  const ENCAM = V(0.45, 1.55, 1.75);
  const EN0 = V(-0.9, 0.41, -1.7);   // o clipe oficial anda ~2 m pra esquerda: comeca longe da parede
  const enYaw = Math.atan2(ENCAM.x - EN0.x, ENCAM.z - EN0.z);
  const enLight = (t, I = 1) => { red(t, 0.8); const hp = head(EN);
    L.spot(L.key, V(-0.9, 0.5, 0.6), hp, 22 * I, 0xff3a28, 0.45); L.spot(L.rim, V(-3.6, 3.2, -3.4), hp, 30 * I, 0x8aa0ff, 0.5); L.ac(0, V(0.3, 3.2, 0.2), chest(EN), 6 * I, 0xb0c0ff, 0.5);
    L.ac(1, V(-0.13, 0.55, -1.4), fhB(), 14, 0xff2a20, 0.4); };
  window.__enTest = (n, x) => enPlay(enAct(n), x, EN0, enYaw);
  SH.push({ a: 58.66, b: 59.7, name: 'sl_corpo', vis: ['baby', 'ennard'], seen: { ennard: [58.7, 59.7] }, fn: (t, lt, u) => {
    reset();
    babyPose(t, V(0.6, 1.55, 0.9), { lookW: 1, headTilt: 0.3, lean: 0.08, expr: 0.4 });
    enPlay(A_WALK, 1.2 + (t - 58.66), EN0, enYaw);
    const r = cam1(t, 58.66, EN0.clone().add(V(Math.sin(enYaw) * 2.3 + 0.5, 1.25, Math.cos(enYaw) * 2.3 - 0.3)), () => head(EN).add(V(0, -0.2, 0)), 46, V(-0.15, 0.03, -0.2), 61, 1.0);
    r.whip = whip(t, 58.66, 59.7, 1, 0); r.ap = 0.0012; r.light = () => enLight(t, e_io((t - 58.7) / 0.4));
    gEn.set(EN, r.pos, clamp((t - 58.85) / 0.25) * (0.85 + 0.15 * Math.sin(t * 13)), 0.09); gBa.set(BA, r.pos, 0.3, 0.05);
    return r;
  } });
  // ======================= "pra fugir." (59,7 – 60,98): ele estende a mao pra voce (seu corpo) -> flash =======================
  SH.push({ a: 59.7, b: 60.98, name: 'sl_fugir', vis: ['ennard'], fn: (t, lt, u) => {
    reset();
    enPlay(A_JS, 0.1 + (t - 59.7) * 0.6, EN0, enYaw);   // jumpscare oficial termina no "fugir" (60,38)
    const r = cam1(t, 59.7, V(0.9, 1.6, 1.5), () => head(EN).lerp(V(-1.7, 2.5, -2.1), 0.5), 46, V(0.05, 0.02, 0.1), 62, 1.2);
    const flash = t > 60.36 ? Math.exp(-(t - 60.36) * 5) : 0;
    r.fx = g => { g.uFlash.value = flash * 1.6; g.uFade.value = clamp((t - 60.62) / 0.3); };
    r.shake = impact(t, 60.34, 0.04, 6); r.ap = 0.0012; r.light = () => enLight(t);
    gEn.set(EN, r.pos, 0.9 + 0.1 * Math.sin(t * 13), 0.09);
    return r;
  } });
  ctx.checkAllow = (n, o, p) => !!(o && o.userData && o.userData.noCheck);
  return SH;
}
