// V2 — Sister Location (Ballora Gallery recolorida como o CIRCO da Baby), 49,62–60,98.
// Sala: x -4,4..4,4, z -4,2..3,6, piso y 0,41, teto 3,78; palco redondo no fundo (topo y 0,836, z -2,1..-4,2, x -0,13)
// com espelho e lampadas em arco; porta na parede esquerda; janelas/canos na direita.
// Baby guia/avisa/protege (luz quente) -> verdade (luz vermelha) -> Scooper balanca, olhos do Ennard no escuro, flash.
import * as THREE from 'three';
import { clamp, mix, e_io, e_out, noise1 } from '../core.js';
import { qAxis } from '../rig.js';
import { pose } from '../anim.js';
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

  // ======================= "E por fim, no Sister Location, a campea e a Circus Baby" (49,62 – 52,1) =======================
  SH.push({ a: 49.62, b: 52.1, name: 'sl_circo', vis: ['baby'], fn: (t, lt, u) => {
    reset();
    const on = clamp((t - 50.66) / 0.35), spot = e_io((t - 51.95) / 0.25);
    babyPose(t, V(0.4, 1.5, 0.6), { lookW: 0.5 + 0.5 * spot, headTilt: 0.12 * spot, lean: -0.04 });
    bulbsOn(t, on * (Math.sin((t - 50.66) * 30) > -0.3 || t > 51.0 ? 1 : 0));
    const fh = () => head(BA).add(V(0, 0.05, 0));
    const r = seq(t, [
      // chicote de entrada: baixo na entrada da galeria, sobe revelando o circo
      { t: 49.62, p: V(2.6, 0.95, 3.0), l: V(-0.13, 1.6, -2.6), f: 56, dr: V(-0.45, 0.42, -0.35) },
      // "a campea e a": avanca pro palco
      { t: 51.3, d: 0.7, p: V(0.55, 1.75, 0.4), l: () => fh().add(V(0, -0.25, 0)), f: 46, dr: V(-0.05, -0.04, -0.12) },
      // "Circus Baby": mergulho no rosto dela sob o holofote
      { t: 52.0, d: 0.1, p: V(0.4, 1.68, 0.1), l: fh, f: 40 },
    ], { seed: 51, hand: 1.0 });
    r.whip = whip(t, 49.62, 52.1, 1, 0); r.ap = 0.0012;
    r.light = () => { circus(t, 0.35 + 0.65 * on, on); const hp = fh();
      L.spot(L.key, V(1.6, 3.6, 0.2), chest(BA).lerp(hp, 0.5), 60 * spot + 6 * on, 0xffe2b8, 0.32);
      L.spot(L.rim, V(-1.6, 3.4, -4.0), hp, 30 * on, 0xff4fa0, 0.55); L.ac(0, V(-3.2, 0.5, 1.5), hp, 10 * on, 0x27c7d8, 0.5); };
    return r;
  } });

  // ======================= "Ela te guia, te avisa dos perigos e te protege a noite inteira" (52,1 – 56,48) =======================
  SH.push({ a: 52.1, b: 56.48, name: 'sl_guia', vis: ['baby'], fn: (t, lt, u) => {
    reset(); bulbsOn(t, 1);
    const orb = a => V(-0.13 + Math.sin(a) * 2.35, 1.62, -2.72 + Math.cos(a) * 2.35);
    const ang = mix(0.55, -0.45, e_io((t - 52.1) / 4.3));
    const camP = orb(ang);
    const guide = e_io((t - 53.4) / 0.3) * (1 - e_io((t - 54.0) / 0.25));
    const warn = e_io((t - 54.0) / 0.25) * (1 - e_io((t - 54.95) / 0.3));
    const prot = e_io((t - 55.15) / 0.35);
    const lookAt = warn > 0.3 ? V(3.0, 1.9, 0.9) : camP;
    babyPose(t, lookAt, { lookW: 1, lean: 0.06 * prot + 0.03 * guide, headTilt: 0.14 * Math.sin(t * 1.4) + 0.1 * prot, arms: gesture(Math.max(guide, warn), prot),
      hands: { R: { point: Math.max(guide, warn), curl: mix(0.32, 0.75, Math.max(guide, warn)) * (1 - prot) + 0.12 * prot, spread: prot }, L: { curl: mix(0.32, 0.12, prot), spread: prot } } });
    const fh = () => head(BA).add(V(0, 0.05, 0));
    const r = seq(t, [
      // orbita suave e "confiavel" ao redor dela
      { t: 52.1, p: () => orb(ang), l: () => chest(BA).lerp(fh(), 0.55), f: 44 },
      // "avisa dos perigos": ela aponta pro lado do Scooper — a camera acompanha o gesto
      { t: 54.05, d: 0.5, p: () => orb(ang).add(V(0, 0.08, 0.25)), l: () => chest(BA).lerp(fh(), 0.4).add(V(0.35, 0, 0)), f: 48 },
      // "te protege a noite inteira": aproxima, ela abre os bracos pra lente
      { t: 55.2, d: 0.6, e: 'settle', p: () => orb(ang * 0.6).add(V(0, 0.1, -0.35)).lerp(fh(), 0.1), l: () => chest(BA).lerp(fh(), 0.8), f: 46 },
    ], { seed: 52, hand: 0.8 });
    r.ap = 0.0012;
    r.light = () => { circus(t); const hp = fh();
      L.spot(L.key, camP.clone().add(V(0.6, 1.6, 0.4)), chest(BA).lerp(hp, 0.5), 46, 0xffdcb0, 0.35);
      L.spot(L.rim, V(-1.4, 3.4, -4.1), hp, 40, 0xff4fa0, 0.55); L.ac(0, V(2.4, 0.5, -1.0), hp, 12, 0x27c7d8, 0.5); L.fill.position.set(0.4, 1.4, -1.2); L.fill.intensity = 0.8; L.fill.color.set(0xffb0a0); };
    return r;
  } });

  // ======================= "Ate voce descobrir que ela so te manteve vivo" (56,48 – 58,66) =======================
  SH.push({ a: 56.48, b: 58.66, name: 'sl_verdade', vis: ['baby'], fn: (t, lt, u) => {
    reset(); bulbsOn(t, t < 56.55 ? 1 : 0);
    const turn = e_io((t - 57.05) / 0.5);
    const camP0 = V(0.32, 1.66, -1.45);
    babyPose(t, camP0, { lookW: 1, headTilt: mix(0.1, 0.34, turn), lean: 0.08 * turn, crouch: 0.02 * turn, expr: 0.4 });
    const fh = () => head(BA).add(V(0, 0.05, 0));
    const r = seq(t, [
      { t: 56.48, p: V(0.9, 1.6, -0.3), l: () => fh().add(V(0, 0.08, 0)), f: 44 },
      // "descobrir": aperta forte no rosto
      { t: 57.05, d: 0.32, e: 'settle', p: camP0.clone().add(V(0.05, 0.12, 0.3)), l: () => fh().add(V(0, 0.12, 0)), f: 36, dr: V(-0.02, 0, -0.04) },
    ], { seed: 53, hand: 1.0 });
    r.whip = whip(t, 56.48, 58.66, 0, 1); r.ap = 0.0013;
    const cut = clamp((t - 56.5) / 0.08);
    r.light = () => { if (cut < 1) circus(t, 1 - cut); red(t, cut); const hp = fh();
      L.spot(L.key, V(-0.13, 0.55, -1.4), hp, 30 * cut, 0xff2a20, 0.4);                 // de baixo, vermelho
      L.spot(L.rim, V(-1.4, 3.4, -4.1), hp, 14 + 20 * (1 - cut), 0xff3050, 0.55); L.ac(0, V(1.5, 2.8, -1.8), hp, 2.5, 0xffb0a0, 0.4); L.hemi.intensity *= 0.35; };
    gBa.set(BA, r.pos, 0.35 * cut, 0.05);
    return r;
  } });

  // ======================= "porque precisava do seu corpo pra fugir": Scooper + olhos do Ennard + flash (58,66 – 60,98) =======================
  const enP = V(-2.7, 0.41, -3.4);
  SH.push({ a: 58.66, b: 60.98, name: 'sl_scooper', vis: ['baby', 'ennard'], fn: (t, lt, u) => {
    reset();
    // Scooper: arma pra tras (58,7–59,4), espera, golpeia na lente (60,05–60,36)
    const wind = e_io((t - 58.7) / 0.6), strike = clamp((t - 60.05) / 0.31) ** 2;
    SC.piv.rotation.set(0.0 + 0.55 * strike, 0, 0.12 + 0.45 * wind - 1.05 * strike); SC.piv.updateMatrixWorld(true);
    SC.lamp.emissiveIntensity = 2.5 + 1.5 * Math.sin(t * 20);
    babyPose(t, V(0.6, 1.55, 0.9), { lookW: 1, headTilt: 0.3, lean: 0.08, expr: 0.4 });
    pose(EN, t, { pos: enP, yaw: 0.65, look: V(0.6, 1.6, 0.9), lookW: 1, lean: 0.15, crouch: 0.1, expr: 0.6, jaw: 0.05 });
    const sh = () => SC.head.localToWorld(V(0, 0, 0));
    const r = seq(t, [
      // "porque precisava": vira pro Scooper que se arma no teto
      { t: 58.66, p: V(1.4, 1.35, 2.4), l: () => sh().lerp(V(3.15, 3.0, 0.9), 0.35), f: 46, dr: V(0.05, 0.03, -0.05) },
      // "do seu corpo": chicote de volta pro palco: Baby no vermelho, olhos do Ennard no escuro atras
      { t: 59.5, d: 0.3, p: V(1.6, 1.5, 0.4), l: V(-0.95, 1.55, -2.75), f: 46, dr: V(-0.03, 0, -0.08) },
      // "pra fugir": o Scooper vem na lente
      { t: 60.02, d: 0.25, p: V(1.45, 1.6, 1.85), l: () => sh(), f: 46 },
    ], { seed: 54, hand: 1.2 });
    const flash = t > 60.36 ? Math.exp(-(t - 60.36) * 5) : 0;
    r.fx = g => { g.uFlash.value = flash * 1.6; g.uFade.value = clamp((t - 60.62) / 0.3); };
    r.shake = impact(t, 60.34, 0.05, 6);
    r.whip = { x: (t > 59.36 && t < 59.5 ? -1.3 * ((t - 59.36) / 0.14) ** 3 : 0) + (t >= 59.5 ? 1.3 * (1 - clamp((t - 59.5) / 0.2)) ** 3 : 0), y: 0 };
    r.ap = 0.0012;
    r.light = () => { red(t); const hp = head(BA);
      L.spot(L.key, V(-0.13, 0.55, -1.4), hp, 26, 0xff2a20, 0.4); L.spot(L.rim, V(2.6, 3.5, 2.2), sh(), 16, 0xffb8a0, 0.45);
      L.ac(0, V(-1.0, 3.3, -1.5), head(EN), 5, 0x8aa0ff, 0.35); L.pt(5, sh().add(V(0, 0, -0.5)), 1.6, 0xff1a12, 2.2); };
    gEn.set(EN, r.pos, clamp((t - 59.55) / 0.2) * (0.85 + 0.15 * Math.sin(t * 13)), 0.09); gBa.set(BA, r.pos, 0.3, 0.05);
    return r;
  } });
  ctx.checkAllow = (n, o, p) => !!(o && o.userData && o.userData.noCheck);
  return SH;
}
