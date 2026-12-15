// Video 5 — pizzaria POR FORA, de noite, na tempestade: fachada enviada (pz_out.glb, escala 1,51, girada pra +X) colada
// na parede externa do mapa do FNaF 2 (escala 0,2). A porta da fachada abre de verdade: um VAO recortado (shader) nas
// duas paredes liga a calcada ao vestibulo de entrada do FNaF 2 (x 37,1..40, z -24,9..-21,6). Ceu PNG, chao e
// estacionamento originais escondidos; chao novo de asfalto com pocas espelhadas (ondinhas de gota), chuva, respingos,
// raios, postes com luz de sodio, letreiro aceso e um BECO montado ao lado (x 28..41, z -44,4..-40,5).
import * as THREE from 'three';
import { clamp, mix, e_io, e_out, smooth, noise1 } from '../core.js';
import { qAxis } from '../rig.js';
import { planWalk, pose, legIK } from '../anim.js';
import { loadGLB } from '../cast.js';
import { V, head, chest, shake } from '../v2/common.js';
import { seq, impact, hand } from '../v2/cam2.js';
import { lightCone } from '../v2/props2.js';
import { path, whip5, limbIK, toLocal, rl, yawTo } from './cam5.js';
import { makeCut, asphaltTex, puddleTex, brickTex, puddleMirror, makeRain, makeSplash, lightningAt } from './wet.js';
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
export const FS = 1.76, DOOR = V(40.35, 0, -23.4), DW = 1.1 * FS, DH = 1.39 * FS;          // porta (centro no chao), largura e altura do vao
export const INDOOR = [[-20, 40.3, -43.2, 12]];                       // onde NAO chove (predio)

export async function buildEnv(ctx) {
  const { scene, map, L, renderer, post } = ctx; const W = renderer.domElement.width, H = renderer.domElement.height;
  // ---------- FNaF 2: esconde calcada/estacionamento/carro; abre o vao da porta ----------
  map.traverse(o => { if (o.isMesh && ['Object_3', 'Object_30', 'Object_29'].includes(o.name)) o.visible = false; });
  const cutA = makeCut(), cutB = makeCut();
  const hole = [V(39.55, -0.2, DOOR.z - DW / 2), V(40.8, DH, DOOR.z + DW / 2)];
  cutA.hole(...hole); cutB.hole(...hole); cutB.plane(X, -40.22);        // fachada: some tudo que fica DENTRO do FNaF 2
  const seenA = new Set(); map.traverse(o => { if (!o.isMesh) return; for (const m of [o.material].flat()) if (!seenA.has(m)) { seenA.add(m); cutA.apply(m); } });
  // ---------- fachada ----------
  const F = (await loadGLB('/assets/pz_out.glb')).scene; F.scale.setScalar(FS); F.rotation.y = Math.PI / 2; F.position.set(DOOR.x + 0.36 * FS, 2.86 * FS, DOOR.z);
  scene.add(F); F.updateMatrixWorld(true);
  const neon = [];
  F.traverse(o => { if (!o.isMesh) return; o.receiveShadow = true;
    if (['Object_4', 'Object_6', 'Object_17', 'Object_19'].includes(o.name)) { o.visible = false; return; }
    const b = o.material; let m = b;
    if (b.isMeshBasicMaterial || !b.isMeshStandardMaterial) m = new THREE.MeshStandardMaterial({ name: b.name, map: b.map, color: b.color, transparent: b.transparent, opacity: b.opacity, alphaTest: b.alphaTest, side: b.side });
    else m = b.clone();
    m.roughness = 0.55; m.metalness = 0; m.envMapIntensity = 0.35; if (m.color) m.color.multiplyScalar(0.62);
    if (['main', 'lights', 'glow', 'gold', 'green', 'material_21', 'checker', 'material_24', 'place'].includes(b.name)) { m.emissive = new THREE.Color(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = 0; neon.push(m); }
    else if (m.emissive) m.emissive.set(0);
    cutB.apply(m); o.material = m; });
  // ---------- portas novas (vidro escuro, moldura de aluminio, barras) abrindo pra fora ----------
  const glass = new THREE.MeshStandardMaterial({ color: 0x07090c, roughness: 0.06, metalness: 0.4, transparent: true, opacity: 0.62, envMapIntensity: 1.2 });
  const alu = new THREE.MeshStandardMaterial({ color: 0x8a8e94, roughness: 0.3, metalness: 0.9, envMapIntensity: 1.0 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x111214, roughness: 0.5, metalness: 0.6 });
  const leaf = (sgn) => {   // sgn +1: dobradica em z-; a folha cresce pra +z
    const g = new THREE.Group(); g.position.set(DOOR.x + 0.02, 0, DOOR.z - sgn * DW / 2); const w = DW / 2 - 0.01;
    const box = (sx, sy, sz, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m); b.position.set(x, y, z); b.castShadow = true; g.add(b); return b; };
    box(0.03, DH - 0.12, w - 0.1, 0, DH / 2, sgn * w / 2, glass);
    box(0.05, 0.08, w, 0, 0.04, sgn * w / 2, alu); box(0.05, 0.08, w, 0, DH - 0.04, sgn * w / 2, alu);
    box(0.05, DH, 0.06, 0, DH / 2, sgn * 0.03, alu); box(0.05, DH, 0.06, 0, DH / 2, sgn * (w - 0.03), alu);
    box(0.04, 0.5, 0.03, 0.06, 1.1, sgn * (w - 0.12), alu);                                  // puxador de fora
    box(0.04, 0.04, w - 0.2, -0.07, 1.0, sgn * w / 2, alu);                                   // barra de dentro
    g.traverse(o => { o.userData.door = true; }); scene.add(g); return g; };
  const LA = leaf(1), LB = leaf(-1);
  // trava (borboleta) por dentro da folha B
  const lockG = new THREE.Group(); lockG.position.set(DOOR.x - 0.035, 1.22, DOOR.z + 0.12); LB.attach(lockG);
  const lk = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 20).rotateZ(Math.PI / 2), alu); lockG.add(lk);
  const lkT = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.065, 0.016), dark); lkT.position.x = -0.02; lockG.add(lkT);
  const jamb = new THREE.MeshStandardMaterial({ color: 0x1c1d20, roughness: 0.6, metalness: 0.5 });
  for (const [sx, sy, sz, x, y, z] of [[0.8, DH + 0.06, 0.06, 40.3, DH / 2, DOOR.z - DW / 2 - 0.03], [0.8, DH + 0.06, 0.06, 40.3, DH / 2, DOOR.z + DW / 2 + 0.03], [0.8, 0.07, DW + 0.12, 40.3, DH + 0.03, DOOR.z], [0.36, 0.02, DW, 40.3, 0.01, DOOR.z]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), jamb); b.position.set(x, y, z); scene.add(b); }
  const doorOpen = (a, b) => { LA.rotation.y = a; LB.rotation.y = -b; };
  // ---------- chao: asfalto com pocas (recorte) + espelho por baixo ----------
  const asp = asphaltTex(55), pud = puddleTex(13), asp2 = asphaltTex(4), pud2 = puddleTex(1.2, 0.8);
  const gm = new THREE.MeshStandardMaterial({ map: asp, alphaMap: pud, alphaTest: 0.5, roughness: 0.32, metalness: 0.05, envMapIntensity: 0.5, color: 0xb8bcc4 });
  const G1 = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), gm); G1.position.set(140.3, 0, -20); G1.receiveShadow = true; scene.add(G1);
  const gm2 = gm.clone(); gm2.map = asp2; gm2.alphaMap = pud2;
  const G2 = new THREE.Mesh(new THREE.PlaneGeometry(12.4, 3.8).rotateX(-Math.PI / 2), gm2); G2.position.set(34.1, 0, -45.35); G2.receiveShadow = true; scene.add(G2);
  const mir = puddleMirror(scene, W, H, [260, 260], V(90, -0.004, -20));
  mir.material.uniforms.uFogC.value.set(ctx.M.fog[0]); mir.material.uniforms.uFogD.value = ctx.M.fog[1];
  // ---------- beco ----------
  const brick = new THREE.MeshStandardMaterial({ map: brickTex(1), roughness: 0.55, metalness: 0, color: 0x9a8a84, envMapIntensity: 0.4 });
  const brick2 = brick.clone(); brick2.map = brickTex(1, '#463634'); brick2.color.set(0x8a8a90);
  const wall = (sx, sy, sz, x, y, z, m, rx = 1, ry = 1) => { const mm = m.clone(); mm.map = m.map.clone(); mm.map.needsUpdate = true; mm.map.repeat.set(rx, ry);
    const b = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mm); b.position.set(x, y, z); b.receiveShadow = true; b.castShadow = true; scene.add(b); return b; };
  wall(13.2, 8.6, 0.3, 34.5, 4.3, -43.35, brick, 10, 7);             // lateral do proprio predio (vira o beco)
  wall(17.0, 9.0, 0.4, 36.5, 4.5, -47.45, brick2, 13, 7.5);          // predio vizinho
  wall(0.4, 4.0, 4.0, 27.9, 2.0, -45.4, brick2, 3.2, 3.2);           // fundo
  // cacamba, sacos, cano, porta lateral com lampada de grade
  const dmp = new THREE.MeshStandardMaterial({ color: 0x1f3a2a, roughness: 0.4, metalness: 0.6 });
  const dumpster = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.25, 1.2), dmp); dumpster.position.set(30.4, 0.63, -46.6); dumpster.castShadow = true; dumpster.receiveShadow = true; scene.add(dumpster);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.06, 1.28), dmp); lid.position.set(30.4, 1.29, -46.57); lid.rotation.x = -0.12; scene.add(lid);
  const bagM = new THREE.MeshStandardMaterial({ color: 0x0c0c0e, roughness: 0.18, metalness: 0.1 });
  for (const [x, z, s] of [[32.0, -46.9, 0.42], [32.6, -46.7, 0.36], [29.0, -46.75, 0.4], [32.25, -46.4, 0.3]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(s, 18, 12), bagM); b.scale.y = 0.72; b.position.set(x, s * 0.68, z); b.castShadow = true; scene.add(b); }
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 7.2, 12), alu); pipe.position.set(38.2, 3.6, -43.12); scene.add(pipe);
  const sdoor = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.1, 0.06), dark); sdoor.position.set(33.0, 1.05, -43.18); scene.add(sdoor);
  const bulbM = new THREE.MeshStandardMaterial({ color: 0x223322, emissive: 0xc8ffd0, emissiveIntensity: 2.5 });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 10), bulbM); bulb.position.set(33.0, 2.55, -43.05); scene.add(bulb);
  // ---------- postes (sodio) ----------
  const poleM = new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.5, metalness: 0.7 });
  const lampM = new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0xffb36a, emissiveIntensity: 3.0 });
  const LAMPS = [V(47.2, 5.4, -15.0), V(47.2, 5.4, -33.0)];
  const cones = [];
  for (const p of LAMPS) {
    const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 5.6, 12), poleM); pl.position.set(p.x + 1.1, 2.8, p.z); scene.add(pl);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 0.1), poleM); arm.position.set(p.x + 0.5, 5.55, p.z); scene.add(arm);
    const hd = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.1, 0.28), lampM); hd.position.set(p.x, 5.48, p.z); scene.add(hd);
    const c = lightCone(5.3, 2.1, 0xffb070); c.mesh.position.set(p.x, 5.42, p.z); scene.add(c.mesh); cones.push(c); }
  const wipePole = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 9, 20), new THREE.MeshStandardMaterial({ color: 0x1a1612, roughness: 0.7 })); wipePole.position.set(41.66, 4.5, -23.98); wipePole.userData.wipe = true; wipePole.castShadow = true; scene.add(wipePole);
  // ---------- chuva + respingos + luz do raio ----------
  const rain = makeRain(scene, { N: 9000, indoor: INDOOR });
  const splash = makeSplash(scene, { indoor: INDOOR });
  const sky = new THREE.DirectionalLight(0xc8d6ff, 0); sky.position.set(70, 60, -10); sky.target.position.set(40, 0, -23); scene.add(sky, sky.target);
  const bg0 = new THREE.Color(ctx.M.bg), fog0 = new THREE.Color(ctx.M.fog[0]);
  const STRIKES = [[12.66, 1.0], [18.40, 1.25], [20.06, 1.4], [20.93, 1.6], [29.95, 0.8], [36.2, 0.45]];
  // tempo da chuva (camera lenta na possessao: 38,6–40,9)
  const slowK = t => 1 - 0.88 * smooth((t - 38.5) / 0.6) * (1 - smooth((t - 40.7) / 0.5));
  const RT = []; { let acc = 0; for (let i = 0; i <= 6000; i++) { RT.push(acc); acc += slowK(i * 0.01) * 0.01; } }
  const rainT = t => { const i = clamp(Math.floor(t * 100), 0, 5999), f = t * 100 - i; return mix(RT[i], RT[i + 1], f); };
  const env = {
    F, LA, LB, lockG, doorOpen, neon, LAMPS, cones, rain, splash, sky, mir, slowK, rainT, STRIKES, bulb,
    // luz base da noite (chamar em r.light): postes, letreiro, vestibulo, beco, raio
    night(t, o = {}) {
      const fl = lightningAt(t, STRIKES) * (o.flash ?? 1);
      L.hemi.intensity = 0.12 + 1.3 * fl; L.hemi.color.set(0x5d6c94); L.hemi.groundColor.set(0x0a0a10);
      LAMPS.forEach((p, i) => L.pt(i, V(p.x, 5.2, p.z), 26, 0xffad62, 22)); cones.forEach(c => c.set(0.09));
      const nf = 0.85 + 0.15 * Math.sin(t * 37) * Math.sin(t * 13.1) * (noise1(t * 3, 4) > 0.6 ? 1 : 0.15);
      neon.forEach(m => (m.emissiveIntensity = (o.neon ?? 1) * nf * (m.name === 'main' || m.name === 'material_24' ? 0.32 : m.name === 'lights' ? 1.4 : 0.6)));
      L.pt(2, V(42.2, 6.0, DOOR.z), 9 * nf * (o.neon ?? 1), 0xff5a3a, 13);
      L.pt(3, V(37.9, 1.95, -22.4), (o.lobby ?? 3.2) * 0.8, 0xffc890, 6);
      L.pt(4, V(33.0, 2.4, -43.6), o.alley ?? 2.4, 0xb8ffc8, 9);
      sky.intensity = 5.5 * fl;
      scene.background.copy(bg0).lerp(new THREE.Color(0x8fa2c8), 0.35 * Math.min(1, fl)); scene.fog.color.copy(fog0).lerp(new THREE.Color(0x6a7aa0), 0.4 * Math.min(1, fl));
      const rt = rainT(t); rain.U.uT.value = rt; splash.U.uT.value = rt; mir.material.uniforms.uT.value = rt; rain.U.uFlash.value = fl; splash.U.uFlash.value = fl;
      rain.U.uSlow.value = slowK(t); rain.U.uL.value[0].set(LAMPS[0].x, 4.5, LAMPS[0].z, 3.2); rain.U.uL.value[1].set(LAMPS[1].x, 4.5, LAMPS[1].z, 3.2); rain.U.uL.value[2].set(42, 5.6, DOOR.z, 2.4);
      return fl; },
    rainAt(camPos, focus) { rain.U.uC.value.copy(camPos); splash.U.uC.value.copy(focus ?? camPos); splash.U.uPx.value = H / 576 * 1.0; },
    reset() { rain.mesh.visible = splash.p.visible = mir.visible = true; },
  };
  return env;
}

// brilho aditivo (sprite radial)
export function glowSprite(col = 0xffffff, size = 0.3) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,255,255,0.75)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const m = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), color: col, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false });
  const s = new THREE.Sprite(m); s.scale.setScalar(size); s.userData.noCheck = true; return s;
}
// faiscas: cada uma nasce num instante fixo com origem dada por uma FUNCAO DO TEMPO de nascimento (deterministico)
export function makeSparks(scene, list) {   // list: [{tb, o: Vector3, v: Vector3, life}]
  const N = list.length; const g = new THREE.BufferGeometry(); const P = new Float32Array(N * 6); g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  const m = new THREE.LineBasicMaterial({ color: 0xffd9a0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const ls = new THREE.LineSegments(g, m); ls.frustumCulled = false; ls.userData.noCheck = true; scene.add(ls);
  const at = (s, d) => { const p = s.o.clone().addScaledVector(s.v, d); p.y -= 4.9 * d * d; if (p.y < 0.01) p.y = 0.01 + Math.abs(p.y - 0.01) * 0.25; return p; };
  return { ls, update(t) { let k = 0; for (const s of list) { const d = t - s.tb; let a = V(0, -50, 0), b = a;
      if (d >= 0 && d <= s.life) { a = at(s, d); b = at(s, Math.max(0, d - 0.035)); }
      P.set([a.x, a.y, a.z, b.x, b.y, b.z], k); k += 6; } g.attributes.position.needsUpdate = true; },
    alive(t) { return list.some(s => t >= s.tb && t <= s.tb + s.life); } };
}

export function makePuppetEyes(PU, scene) {
  // olhos da Puppet (brilho) presos na cabeca
  PU.reset(); PU.root.position.set(0, 0, 0); PU.root.rotation.set(0, 0, 0); PU.root.updateMatrixWorld(true);
  // furo do olho = media dos vertices da mascara (Object_9) mais proximos do osso do olho, deformados a cada quadro
  let MK = null; PU.root.traverse(o => { if (o.isSkinnedMesh && o.name === 'Object_9') MK = o; });
  const vtx = (i, o = V()) => { MK.getVertexPosition(i, o); MK.applyBoneTransform(i, o); return o.applyMatrix4(MK.matrixWorld); };
  const NV = MK.geometry.attributes.position.count, eyeIdx = ['bip_eye_L', 'bip_eye_R'].map(nm => { const e = PU.wp(nm), d = [];   // anel do furo: vertices mais proximos no plano xy, na frente (+z)
    for (let i = 0; i < NV; i++) { const p = vtx(i); if (p.z > e.z - 0.02) d.push([Math.hypot(p.x - e.x, p.y - e.y), i]); } d.sort((x, y) => x[0] - y[0]); return d.slice(0, 14).map(x => x[1]); });
  // furos dos olhos em coordenadas locais do osso da mascara (vertices 100% presos a bip_mask)
  const MB = PU.bones.bip_mask; PU.root.updateMatrixWorld(true);
  const avg = ids => ids.reduce((acc, i) => acc.add(vtx(i)), V()).multiplyScalar(1 / ids.length);
  const eyeW = eyeIdx.map(ids => avg(ids)); const eyeL = eyeW.map(c => MB.worldToLocal(c.clone())), eyeFL = eyeW.map(c => MB.worldToLocal(c.clone().add(V(0, 0, 0.045))));
  const eyeG = [0, 1].map(() => { const s = glowSprite(0xf4f2ff, 0.16); scene.add(s); s.visible = false; return s; });
  let eyeK = 0; const eyes = k => { eyeK = k; eyeG.forEach(s => { s.visible = k > 0.01; s.material.opacity = Math.min(0.95, k); s.scale.setScalar(0.035 + 0.06 * k + 0.2 * Math.max(0, k - 0.8)); }); };
  eyeG.forEach(s => { s.material.depthTest = false; s.renderOrder = 5; });   // sem oclusao pela borda do furo; some quando o rosto nao encara a camera
  const eyesPlace = (cp) => { if (eyeK <= 0.01) return; PU.root.updateMatrixWorld(true);
    eyeG.forEach((s, i) => { const a = MB.localToWorld(eyeL[i].clone()), b = MB.localToWorld(eyeFL[i].clone()); s.position.copy(a).lerp(b, 0.5);
      const f = smooth((b.clone().sub(a).normalize().dot(cp.clone().sub(a).normalize()) - 0.15) / 0.35); s.material.opacity = Math.min(0.95, eyeK) * f; s.visible = f > 0.01; }); };
  return { eyes, place: eyesPlace };
}

export async function build(ctx) {
  const { scene, C, L } = ctx;
  const E = await buildEnv(ctx);
  const CH = C.charlie, PU = C.puppet, AF = C.afton;
  const SH = [];
  const DZ = DOOR.z;
  // personagens molhados (brilho de agua)
  for (const c of [PU]) c.root.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.roughness = Math.min(o.material.roughness ?? 0.6, 0.36); o.material.envMapIntensity = 0.9; } });
  const PE = makePuppetEyes(PU, scene); const eyes = PE.eyes, eyesPlace = PE.place;
  // alma: orbe + rastro + luz
  const orb = glowSprite(0xd6c8ff, 0.5); scene.add(orb); const orb2 = glowSprite(0x9a7cff, 1.4); scene.add(orb2);
  const trail = []; for (let i = 0; i < 14; i++) { const s = glowSprite(0xc8b8ff, 0.12); scene.add(s); trail.push(s); }
  const soulOff = () => { orb.visible = orb2.visible = false; trail.forEach(s => (s.visible = false)); };
  const ext = { CHP: V(40.76, 0, -22.95), AFP: V(38.9, 0, -22.95), AFL: V(39.42, 0, -22.95) };
  const knockArm = (c, s, T, k, pole) => { if (k <= 0.001) return; c.root.updateMatrixWorld(true); const rest = c.wp('bip_hand_' + s); const tg = rest.lerp(T, k);
    limbIK(c, 'bip_upperarm_' + s, 'bip_lowerarm_' + s, 'bip_hand_' + s, toLocal(c, tg), pole); };
  const charlieDoor = (t, mode = 'knock', k0 = 1) => {   // Charlie na porta, de frente pro vidro (-x)
    pose(CH, t, { pos: ext.CHP, yaw: -Math.PI / 2, look: V(ext.AFP.x, 1.72, ext.AFP.z), lookW: 0.85, breathe: 1.4, lean: 0.05 });
    const f = mode === 'pound' ? 3.4 : 2.3;
    for (const s of mode === 'pound' ? ['R', 'L'] : ['R']) { const ph = t * f * Math.PI * 2 + (s === 'L' ? Math.PI : 0); const hit = 0.5 + 0.5 * Math.sin(ph);
      const T = V(DOOR.x + 0.2 + 0.1 * (1 - hit), (mode === 'pound' ? 1.12 : 1.02) + 0.04 * hit, ext.CHP.z + (s === 'R' ? -0.15 : 0.15));
      knockArm(CH, s, T, k0, V(s === 'L' ? 0.6 : -0.6, -1, 0).normalize()); } };
  const aftonAt = (t, o = {}) => pose(AF, t, Object.assign({ pos: ext.AFP, yaw: Math.PI / 2, look: V(ext.CHP.x, 1.05, ext.CHP.z), lookW: 0.8, breathe: 0.5, expr: 0.5 }, o));
  const base = (t, r, o = {}) => { r.ap = 0; r.dust = 0; r.shaft = 0; const ol = r.light; r.light = () => { E.night(t, o); if (ol) ol(); }; const op = r.pre; r.pre = () => { E.rainAt(r.pos, o.focus ?? r.tgt); if (op) op(); eyesPlace(r.pos); }; return r; };
  // liberacoes do checador (so o que e INTENCIONAL): o push atravessa o vidro da porta fechada (14,6-14,9); dentro do saguao a
  // Charlie fica atras do caixilho enquanto o assunto e o Afton (>15,0); o poste e a cortina de saida do 'saiu' (>31,7)
  ctx.checkAllow = (n, o, p) => { if (o && o.userData && o.userData.noCheck) return true; if (n !== null && n !== 'cam') return false;
    const sh = window.APP._shot, T = window.APP._t ?? 0, ud = (o && o.userData) || {};
    if (sh.name === 'vitima' && ud.door && (n === null ? T > 15.0 : (T > 14.55 && T < 14.95))) return true;
    if (sh.name === 'saiu' && ud.wipe && T > 31.7) return true;
    return false; };
  ctx.extraReset = () => { eyes(0); soulOff(); E.doorOpen(0, 0); E.lockG.rotation.x = 0; SP.ls.visible = false; };

  // ===== 4–5) 11,36 – 16,60 "Ela tambem foi a primeira vitima de todas. William Afton nao a pegou em uma sala secreta,"
  // chicote entra; GRUA DESCENDO do letreiro ate a Charlie batendo no vidro (raio no "vitima"); PUSH atravessa o vidro;
  // la dentro o Afton, parado, olhando pra ela — a camera contorna e para na frente do rosto dele
  SH.push({ a: 11.36, b: 16.60, name: 'vitima', vis: ['charlie', 'afton'], seen: { charlie: [12.2, 13.9], afton: [14.4, 16.5] }, noMove: 1, fn: (t) => {
    charlieDoor(t, 'knock', smooth((t - 12.9) / 0.4));
    aftonAt(t, { look: V(ext.CHP.x, 1.15, ext.CHP.z), lookW: t < 15.6 ? 0.85 : 0.85 - 0.6 * smooth((t - 15.6) / 0.6) });
    if (t > 15.6) { AF.root.updateMatrixWorld(true); }
    const K = [
      { t: 11.36, p: V(49.5, 6.4, -18.6), l: V(40.9, 6.0, DZ), f: 44 },
      { t: 12.35, p: V(47.0, 4.4, -20.6), l: V(40.7, 3.4, DZ), f: 44 },
      { t: 13.35, p: V(44.0, 2.0, -22.9), l: V(40.6, 1.25, -23.2), f: 46 },
      { t: 14.15, p: V(41.75, 1.52, -23.72), l: V(38.6, 1.45, -23.4), f: 50 },
      { t: 14.75, p: V(40.35, 1.52, -23.95), l: V(38.4, 1.55, -23.3), f: 52 },
      { t: 15.55, p: V(39.6, 1.6, -24.15), l: V(38.9, 1.7, -22.95), f: 48 },
      { t: 16.60, p: V(39.82, 1.66, -23.6), l: V(38.9, 1.72, -22.95), f: 42 }];
    const r = path(t, K, { v1: true });
    if (t > 14.5) { const w = smooth((t - 14.5) / 0.8); r.tgt.lerp(head(AF), w); }
    r.whip = whip5(t, 11.36, 16.60, 1, -1, 0.32, 0.22);
    return base(t, r, { lobby: 2.0 + 1.0 * smooth((t - 14.2) / 0.6), focus: t < 14.4 ? ext.CHP : V(41.2, 0, -23.4) });
  } });
  // ===== 6a) 16,60 – 18,40 "ele simplesmente a trancou": chicote entra; ARCO BAIXO na mao do Afton girando a trava (17,36)
  const AW = planWalk(AF, { p0: ext.AFP, p1: ext.AFL, t0: 16.62, t1: 17.1, step: 0.55 });
  SH.push({ a: 16.60, b: 18.40, name: 'tranca', vis: ['charlie', 'afton'], seen: { charlie: [16.8, 18.4] }, noMove: 1,   // insert na mao do Afton girando a trava (a Charlie esmurra o vidro ao fundo)
 fn: (t) => {
    charlieDoor(t, 'pound', 1);
    pose(AF, t, { walk: AW, yaw: Math.PI / 2, look: V(ext.CHP.x, 1.1, ext.CHP.z), lookW: 0.9, breathe: 0.5, expr: 0.5 });
    const turn = e_io(rl(t, 17.26, 17.5)); E.lockG.rotation.x = -Math.PI / 2 * turn;
    const reach = smooth(rl(t, 16.85, 17.2)) * (1 - smooth(rl(t, 17.8, 18.25)));
    AF.root.updateMatrixWorld(true); const lp = E.lockG.getWorldPosition(V()).add(V(-0.13, -0.04, -0.02));
    knockArm(AF, 'L', lp, reach, V(0.6, -1, 0).normalize());
    const lk = () => E.lockG.getWorldPosition(V());
    const K = [
      { t: 16.60, p: V(38.55, 1.62, -24.3), l: () => lk().lerp(head(AF), 0.4), f: 46 },
      { t: 17.45, p: V(38.9, 1.5, -24.1), l: () => lk().add(V(-0.05, 0, 0.1)), f: 42 },
      { t: 18.40, p: V(39.15, 1.3, -23.85), l: () => lk().lerp(head(CH), 0.5), f: 44 }];
    const r = path(t, K, { v1: true });
    r.whip = whip5(t, 16.60, 18.40, -1, 0, 0.3);
    return base(t, r, { lobby: 2.6, focus: V(41.3, 0, -23.4) });
  } });
  // ===== 6b) 18,40 – 20,96 "para fora do restaurante no meio de uma forte tempestade": corte no clarao do raio;
  // do lado de fora a Charlie esmurra o vidro; PULL-OUT longo ate a fachada inteira (raio no "tempestade" 20,06 e clarao final)
  SH.push({ a: 18.40, b: 20.96, name: 'tempestade', vis: ['charlie', 'afton'], noMove: 1, fn: (t) => {
    charlieDoor(t, 'pound', 1 - 0.3 * smooth(rl(t, 20.2, 20.9)));
    // o Afton vira as costas e some no escuro
    const W = (ctx._afW ||= planWalk(AF, { p0: ext.AFL, p1: V(37.2, 0, -23.3), t0: 18.75, t1: 20.6, step: 0.55 }));
    pose(AF, t, { walk: W, yaw: t < 18.75 ? Math.PI / 2 + (-Math.PI / 2 - 0.1 - Math.PI / 2) * smooth((t - 18.45) / 0.3) : undefined, breathe: 0.5, expr: 0.4 });
    const K = [
      { t: 18.40, p: V(42.1, 1.05, -22.35), l: () => head(CH).add(V(-0.2, -0.05, 0)), f: 46 },
      { t: 19.4, p: V(45.0, 1.5, -22.2), l: V(40.4, 1.4, -23.1), f: 44 },
      { t: 20.96, p: V(56.5, 2.7, -21.0), l: V(40.5, 3.6, DZ), f: 46 }];
    const r = path(t, K, { v1: true });
    r.fx = g => { g.uFlash.value = 0.85 * smooth((t - 20.86) / 0.1); };
    return base(t, r, { focus: V(mix(41.2, 47, rl(t, 18.4, 20.96)), 0, -23.0) });
  } });

  // ===== 8) 27,44 – 31,90 "Quando a Puppet percebeu que a Charlotte estava la fora, ela saiu no meio da chuva."
  // vestibulo: o rosto da Puppet (olhos acesos) vira pra porta (27,8); a camera contorna por tras do ombro e SEGUE:
  // ela empurra as portas (abrem com inercia, 30,05) e sai na chuva; o poste passa rente a lente (cortina)
  // ate a porta (para e empurra) e, com as folhas abrindo (30,03), atravessa o vao e sai na chuva
  const PW1 = planWalk(PU, { p0: V(38.0, 0, -23.45), p1: V(39.35, 0, -23.5), t0: 28.5, t1: 29.62, step: 0.68 });
  const PW = planWalk(PU, { p0: V(39.35, 0, -23.5), p1: V(42.9, 0, -23.35), t0: 30.0, t1: 31.9, step: 0.8 });
  const DOORS = (() => { const sim = (t0, w0) => { const T = []; let th = 0, w = 0, hit = false; for (let i = 0; i <= 600; i++) { T.push(th); if (i * 0.01 + 27 >= t0) { if (w === 0 && th === 0 && !hit) w = w0; w -= w * (hit ? 9 : 1.6) * 0.01; th += w * 0.01; if (th > 1.78) { th = 1.78; w = -0.22 * w; hit = true; } } } return T; };   // bate no batente, quica curto e assenta
    const A = sim(30.03, 7.8), B = sim(30.07, 7.1); const at = (T, t) => { const i = clamp(Math.floor((t - 27) * 100), 0, 599), f = (t - 27) * 100 - i; return t < 27 ? 0 : mix(T[i], T[i + 1], clamp(f)); };
    return t => [at(A, t), at(B, t)]; })();
  const puExit = (t) => {
    const yaw0 = Math.PI, yw = PW1.yaw; const tw = smooth(rl(t, 28.15, 28.7));
    const ang = (yaw0 + (((yw - yaw0) + Math.PI * 3) % (Math.PI * 2) - Math.PI) * tw);
    pose(PU, t, { walk: t < 29.8 ? PW1 : PW, yaw: t < 28.8 ? ang : undefined, look: V(41.5, 1.2, DZ).lerp(V(42.5, 1.0, -30), smooth(rl(t, 30.2, 30.9))), lookW: smooth(rl(t, 27.75, 27.95)) * 0.95, breathe: 0.4, twitch: false });
    const push = smooth(rl(t, 29.4, 29.85)) * (1 - smooth(rl(t, 30.1, 30.5)));
    for (const s of ['L', 'R']) knockArm(PU, s, V(DOOR.x + 0.05, 1.28, DZ + (s === 'L' ? -0.42 : 0.42)), push, V(s === 'L' ? 0.5 : -0.5, -1, 0).normalize());
    eyes(0.75);
  };
  SH.push({ a: 27.44, b: 31.90, name: 'saiu', vis: ['puppet'], noMove: 1, fn: (t) => {
    puExit(t); E.doorOpen(...DOORS(t));
    const K = [
      { t: 27.44, p: V(37.95, 2.22, -24.25), l: V(38.0, 2.2, -23.45), f: 40 },
      { t: 28.35, p: V(37.2, 2.15, -24.15), l: V(38.6, 2.0, -23.3), f: 46 },
      { t: 29.4, p: V(37.2, 2.0, -23.5), l: V(40.4, 1.5, -23.5), f: 50 },
      { t: 30.5, p: V(38.7, 1.95, -23.8), l: V(42.2, 1.6, -24.0), f: 52 },
      { t: 30.98, p: V(39.95, 1.9, -23.45), l: V(42.6, 1.6, -23.8), f: 52 },
      { t: 31.45, p: V(40.75, 1.88, -23.5), l: V(43.2, 1.55, -23.7), f: 54 },
      { t: 31.90, p: V(41.2, 1.8, -23.98), l: V(43.6, 1.5, -23.98), f: 56 }];
    const r = path(t, K, { v1: true });
    { const hp = head(PU).add(V(0, -0.45, 0)); r.tgt.lerp(hp, 0.55 * smooth(rl(t, 28.3, 29.2))); }
    return base(t, r, { lobby: 3.4, focus: V(mix(39.5, 42.9, rl(t, 29.5, 31.9)), 0, -23.8) });
  } });

  // ===== 9–10) 31,90 – 41,24 beco: curto-circuito, queda abracada, alma, possessao (rev2: Charlie DEITADA DE COSTAS no chao,
  // queda em etapas, cameras baixas e niveladas — nada de camera de cima)
  // Charlie deitada ao longo de z (pes em -45,7, cabeca em -44,4), rosto pra cima virado pro lado -x; a Puppet vem andando
  // pelo beco (-x), cambaleia com as faiscas, os joelhos cedem (ajoelha com canelas no chao), o tronco tomba sobre a Charlie
  // e os bracos a envolvem. Na alma: o orbe sobe do peito dela e entra na mascara; olhos acendem; a cabeca levanta (40,54)
  const CHL = V(35.3, 0, -45.7);
  const LIE = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(-1, 0, 0), V(0, 0, 1), V(0, 1, 0)));
  const charlieLie = (t) => {
    pose(CH, t, { pos: V(0, 0, 0), yaw: 0, blinks: false, lid: 1, breathe: 0, expr: 0, armsOut: 0.16, twitch: false });
    CH.add('bip_hip_R', qAxis(X, -0.38)); CH.add('bip_knee_R', qAxis(X, 0.75)); CH.add('bip_hip_L', qAxis(X, -0.06)); CH.add('bip_knee_L', qAxis(X, 0.1));
    CH.add('bip_head', qAxis(Y, 0.55).multiply(qAxis(X, -0.1)));
    CH.root.quaternion.copy(LIE); CH.root.position.copy(CHL); CH.root.updateMatrixWorld(true);
    const b = CH.skinBox(CH.root); CH.root.position.y -= b.min.y - 0.004; CH.root.updateMatrixWorld(true);
  };
  const BW = planWalk(PU, { p0: V(39.4, 0, -44.9), p1: V(36.15, 0, -44.9), t0: 31.9, t1: 33.6, step: 0.6 });
  // pernas ajoelhadas: quadril na altura H (mundo), joelho no chao, canela deitada pra tras (IK com o polo pra frente)
  const PL = { hip: PU.cp('bip_hip_L').y, l1: PU.cp('bip_hip_L').distanceTo(PU.cp('bip_knee_L')), l2: PU.cp('bip_knee_L').distanceTo(PU.cp('bip_foot_L')), ank: PU.cp('bip_foot_L').y };
  const kneelLegs = (k, H) => {   // k 0..1 (em pe -> ajoelhado); H altura final do quadril
    const r0 = PU.root.position.y, hipY = mix(PL.hip + r0, H, k); const ry = hipY - PL.hip, drop = -ry; PU.root.position.y = ry; PU.root.updateMatrixWorld(true);
    const kneeY = 0.075, zk = Math.sqrt(Math.max(0, PL.l1 * PL.l1 - (H - kneeY) ** 2)), za = zk - Math.sqrt(Math.max(0, PL.l2 * PL.l2 - (0.1 - kneeY) ** 2));
    for (const f of ['L', 'R']) { const hp = PU.cur('bip_hip_' + f); const bind = PU.cp('bip_foot_' + f);
      const stand = V(bind.x, bind.y + drop, bind.z), kn = V(hp.x, 0.15 + drop, hp.z + za);
      legIK(PU, f, stand.lerp(kn, smooth(k)).add(V(0, 0.1 * Math.sin(Math.PI * k), 0)), -1.1 * smooth(k)); }
  };
  const STG = t => (t > 32.75 && t < 34.6 ? Math.sin(t * 23) * Math.sin(t * 9.1) * smooth(rl(t, 32.75, 32.95)) * (1 - smooth(rl(t, 34.3, 34.6))) : 0);   // tranco eletrico
  const puFall = (t) => {
    const kn = smooth(rl(t, 33.85, 34.25)), fold = clamp(e_io(rl(t, 34.15, 34.7)) + 0.07 * Math.sin(Math.PI * clamp((t - 34.62) / 0.3)), 0, 1.1),
      hug = smooth(rl(t, 34.3, 34.85)), lift = smooth(rl(t, 40.35, 40.95)), j = STG(t);
    const look = V(35.3, 0.3, -44.9);
    const st = { breathe: 0.1, twitch: false, expr: 0, look, lookW: 0.6 * smooth(rl(t, 32.4, 33.0)) * (1 - kn), headTilt: 0.18 * j };
    if (t < 33.85) pose(PU, t, Object.assign({ walk: BW }, st)); else pose(PU, t, Object.assign({ pos: BW.p1, yaw: BW.yaw }, st));
    PU.add('bip_spine', qAxis(Z, 0.09 * j).multiply(qAxis(X, 0.1 * j * j)));
    for (const s of ['L', 'R']) PU.add('bip_upperarm_' + s, qAxis(Z, (s === 'L' ? -1 : 1) * 0.2 * j * j));
    if (t >= 33.85) {
      const F = 1.12 * fold - 0.55 * lift;
      PU.add('bip_pelvis', qAxis(X, 0.25 * kn + F)); PU.add('bip_spine', qAxis(X, 0.35 * fold - 0.3 * lift)); PU.add('bip_neck', qAxis(X, 0.3 * fold - 0.25 * lift));
      PU.add('bip_head', qAxis(X, 0.2 * fold - 0.75 * lift).multiply(qAxis(Y, 0.7 * fold * (1 - lift))));
      PU.root.updateMatrixWorld(true); kneelLegs(kn, mix(0.5, 0.32, fold));
      // abraco: maos no chao dos dois lados do peito da Charlie
      const cc = CH.wp('bip_spine');
      const TL = cc.clone().add(V(-0.1, 0.06, 0.32)), TR = cc.clone().add(V(-0.1, 0.06, -0.32));
      if (hug > 0.001) { PU.root.updateMatrixWorld(true);
        for (const [s, T, pl] of [['L', TL, V(1, 0.3, 0)], ['R', TR, V(-1, 0.3, 0)]]) { const tg = PU.wp('bip_hand_' + s).lerp(T, hug * (1 - 0.35 * lift));
          limbIK(PU, 'bip_upperarm_' + s, 'bip_lowerarm_' + s, 'bip_hand_' + s, toLocal(PU, tg), pl); } }
      PU.root.updateMatrixWorld(true);
    }
  };
  // faiscas: surtos no pescoco/ombros durante a caminhada e na queda
  const spl = []; { let sd = 7; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const burst = (tb, n, hgt) => { for (let i = 0; i < n; i++) { const tt = tb + R() * 0.12; const s = Math.max(0, Math.min(BW.D, BW.sAt(Math.min(tt, 33.85))));
      const o = BW.p0.clone().addScaledVector(BW.dir, s).add(V((R() - 0.5) * 0.4, hgt + (R() - 0.5) * 0.25, (R() - 0.5) * 0.3));
      spl.push({ tb: tt, o, v: V((R() - 0.5) * 3.2, 0.6 + R() * 2.6, (R() - 0.5) * 3.2), life: 0.28 + R() * 0.4 }); } };
    burst(32.78, 26, 1.95); burst(33.12, 14, 1.75); burst(33.42, 22, 1.95); burst(33.86, 30, 1.6); burst(34.3, 16, 0.9); burst(35.0, 8, 0.7); burst(36.1, 5, 0.6); }
  const SP = makeSparks(scene, spl);
  SH.push({ a: 31.90, b: 41.24, name: 'beco', vis: ['puppet', 'charlie'], seen: { puppet: [31.9, 41.24], charlie: [31.9, 33.0] }, noMove: 1, fn: (t) => {
    charlieLie(t); puFall(t);
    const pos0 = () => BW.p0.clone().addScaledVector(BW.dir, BW.sAt(clamp(t, BW.t0, BW.t1)));
    const pc = V(35.65, 0.3, -44.9);                         // centro do abraco
    const u = rl(t, 38.55, 39.92); const on = t > 38.45 && t < 40.15;
    const a = CH.wp('bip_spine').add(V(0, 0.08, 0)), b = PU.wp('bip_mask');
    const sp = a.clone().lerp(b, e_io(u)).add(V(0, 0.35 * Math.sin(Math.PI * u), 0));
    const K = [
      { t: 31.90, p: V(33.75, 0.36, -44.05), l: () => pos0().add(V(0, 0.95, 0)).lerp(V(35.3, 0.15, -44.4), 0.3), f: 48 },
      { t: 33.0, p: V(33.95, 0.46, -44.25), l: () => pos0().add(V(0, 0.95, 0)).lerp(V(35.3, 0.15, -44.4), 0.25), f: 47 },
      { t: 33.85, p: V(34.2, 0.85, -46.3), l: () => pos0().add(V(-0.1, 0.95, 0)), f: 48 },
      { t: 34.75, p: V(34.4, 0.7, -46.35), l: () => pc.clone().add(V(0.15, 0.1, 0)), f: 46 },
      { t: 36.5, p: V(34.0, 0.9, -43.85), l: pc.clone().add(V(-0.2, 0, 0.2)), f: 44 },
      { t: 38.3, p: V(34.5, 0.62, -44.2), l: () => CH.wp('bip_spine').add(V(0, 0.05, 0)), f: 42 },
      { t: 39.4, p: V(34.55, 0.82, -44.9), l: () => sp, f: 42 },
      { t: 40.1, p: V(34.5, 0.78, -44.95), l: () => PU.wp('bip_mask'), f: 40 },
      { t: 41.24, p: V(34.75, 0.98, -44.92), l: () => head(PU), f: 34 }];
    const r = path(t, K, { v1: true });
    r.whip = whip5(t, 31.90, 41.24, 0, 1, 0.3, 0.22);
    r.shake = shake(t, 0.035 * Math.exp(-Math.max(0, t - 34.68) * 6) * (t > 34.66 ? 1 : 0) + 0.012 * Math.exp(-Math.max(0, t - 34.25) * 8) * (t > 34.22 ? 1 : 0), 4);
    orb.visible = orb2.visible = on; orb.position.copy(sp); orb2.position.copy(sp); const pul = 0.85 + 0.15 * Math.sin(t * 22);
    orb.scale.setScalar(0.3 * pul * (1 - 0.6 * smooth(rl(t, 39.85, 40.1)))); orb2.scale.setScalar(0.6 * pul * (1 - smooth(rl(t, 39.9, 40.15)))); orb.material.opacity = 0.95; orb2.material.opacity = 0.55;
    trail.forEach((s, i) => { const uu = clamp(u - i * 0.025); const pp = a.clone().lerp(b, e_io(uu)).add(V(0, 0.35 * Math.sin(Math.PI * uu), 0)); s.visible = on && u > i * 0.025; s.position.copy(pp); s.material.opacity = 0.5 * (1 - i / 14); });
    const ign = smooth(rl(t, 39.92, 40.12)); eyes(t < 33.9 ? 0.75 * (1 - 0.8 * smooth(rl(t, 33.2, 33.9))) * (t > 32.75 && t < 33.9 ? (Math.sin(t * 47) > 0 ? 1 : 0.2) : 1) : 0.15 + 1.05 * ign);
    r.light = () => { L.spot(L.key, V(33.3, 2.5, -43.35), pc, 16, 0xc8ffd8, 0.65); L.key.penumbra = 0.7;
      if (on) L.pt(5, sp, 4.5 * pul, 0xb9a4ff, 4.5); if (ign > 0) L.pt(6, head(PU).add(V(-0.5, 0.0, 0)), 0.45 * ign * (1 - 0.5 * smooth(rl(t, 40.3, 41.2))), 0xe8e4ff, 3.5);
      if (SP.alive(t)) L.pt(7, pos0().add(V(0, 1.5, 0)), 3.5 * (0.5 + 0.5 * Math.sin(t * 90)), 0xffc070, 4); };
    r.pre = () => { SP.ls.visible = true; SP.update(t); };
    r.fx = g => { g.uFlash.value = 0.55 * Math.exp(-Math.max(0, t - 39.95) * 9) * (t > 39.95 ? 1 : 0); };
    return base(t, r, { alley: 2.8, focus: t < 34 ? pos0() : pc });
  } });
  return SH;
}
