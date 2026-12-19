// Video 2 "mais inteligentes": infraestrutura comum (um mapa por pagina; planos com tempo absoluto da narracao)
// + borrao de movimento de camera (chicotes/mergulhos) calculado do quadro anterior
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { computeBoundsTree, acceleratedRaycast } from 'three-mesh-bvh';
import { makeRenderer, makeComposer, envMap, clamp, mix, noise1, e_io } from '../core.js';
import { loadChar, loadGLB } from '../cast.js';
import { makeAtmos } from '../v1/atmos.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

export const MAPS = {
  // video 7 (Security Breach / Ruin): Pizzaplex colorido e quente; Ruin frio e sujo; sala secreta; blueprint (arte conceitual)
  sbat: { file: 'atrium.glb', s: 0.5, keepEm: 1, chars: ['gbonnie', 'monty', 'gfreddy', 'gchica', 'roxy'], bg: 0x05030a, fog: [0x14081c, 0.012], env: 0.22, grade: { sh: [0.02, 0.0, 0.04], hi: [0.05, 0.02, -0.01], vib: 0.5, sat: 1.14 } },
  sbrr: { file: 'rockstar.glb', s: 0.5, keepEm: 1, chars: ['gbonnie', 'monty'], bg: 0x030206, fog: [0x0c0614, 0.03], env: 0.12, dark: 0.6, grade: { sh: [0.015, 0.0, 0.045], hi: [0.05, 0.015, 0.0], vib: 0.48, sat: 1.12 } },
  sbbo: { file: 'bowling.glb', s: 0.5, keepEm: 1, chars: ['gbonnie', 'monty'], bg: 0x030308, fog: [0x0a0814, 0.02], env: 0.14, dark: 0.7, grade: { sh: [0.01, 0.0, 0.04], hi: [0.05, 0.02, -0.01], vib: 0.45, sat: 1.1 } },
  ruin: { file: 'bowling.glb', s: 0.5, keepEm: 1, chars: ['cassie'], bg: 0x010203, fog: [0x050a0c, 0.035], env: 0.04, dark: 0.32, dustCol: [0.6, 0.65, 0.63], grade: { sh: [0.0, 0.02, 0.035], hi: [0.02, 0.025, 0.01], vib: 0.25, sat: 0.86 } },
  sbsr: { file: null, chars: ['bonnie_broken', 'cassie'], bg: 0x010101, fog: [0x040606, 0.09], env: 0.03, dustCol: [0.62, 0.66, 0.62], grade: { sh: [0.0, 0.018, 0.03], hi: [0.025, 0.02, 0.0], vib: 0.22, sat: 0.84 } },
  cliptest: { file: 'fnaf4_map.glb', s: 1.0, chars: ['nfoxy', 'nbonnie', 'nchica', 'nfreddy'], bg: 0x2a2018, fog: [0x3a2a1c, 0.0], env: 0.3, dark: 0.95 },
  nftest: { file: 'fnaf4_map.glb', s: 1.0, chars: [], bg: 0x010104, fog: [0x04050e, 0.0], env: 0.3, dark: 1 },
  nfa: { file: 'fnaf4_map.glb', s: 1.0, chars: ['nfoxy', 'nbonnie', 'nchica', 'nfreddy', 'cchild'], bg: 0x010104, fog: [0x04050e, 0.05], env: 0.05, dark: 0.62, grade: { sh: [0.012, 0.0, 0.05], hi: [0.05, 0.02, -0.015], vib: 0.48, sat: 1.12 } },
  nfb: { file: 'fnaf4_map.glb', s: 1.0, chars: ['nfoxy', 'mafton', 'cchild'], bg: 0x010104, fog: [0x04050e, 0.05], env: 0.05, dark: 0.62, grade: { sh: [0.012, 0.0, 0.05], hi: [0.05, 0.02, -0.015], vib: 0.48, sat: 1.12 } },
  motest: { file: 'fnaf4_map.glb', s: 1.0, chars: ['mafton', 'cchild', 'nbonnie', 'nfreddy', 'nchica', 'nfoxy'], bg: 0x2a2018, fog: [0x3a2a1c, 0.0], env: 0.3, dark: 0.95 },
  nfc: { file: 'fnaf4_map.glb', s: 1.0, chars: ['mafton', 'cchild', 'nfoxy'], bg: 0x2a2018, fog: [0x3a2a1c, 0.025], env: 0.3, dark: 0.95, dustCol: [1.0, 0.85, 0.6], grade: { sh: [0.02, 0.01, 0.0], hi: [0.06, 0.03, -0.02], vib: 0.4, sat: 1.0 } },
  sbbp: { file: null, chars: ['gbonnie', 'gfreddy', 'gchica', 'roxy', 'monty'], bg: 0x07050a, fog: [0x0c0810, 0.05], env: 0.1, grade: { sh: [0.015, 0.008, 0.03], hi: [0.05, 0.025, -0.01], vib: 0.35, sat: 1.05 } },
  lin: { file: null, chars: ['freddy', 'bb', 'springtrap', 'nfredbear', 'baby'], bg: 0x010102, fog: [0x030308, 0.05], env: 0.06, grade: { sh: [0.01, 0.0, 0.04], hi: [0.045, 0.02, -0.01], vib: 0.45, sat: 1.1 } },
  f1: { file: 'fnaf_pizzeria.glb', s: 1.3, chars: ['freddy', 'foxy', 'bonnie', 'chica'], cs: 1.05, bg: 0x020203, fog: [0x07080c, 0.04], grade: { sh: [0.012, 0.0, 0.035], hi: [0.045, 0.018, -0.012], vib: 0.45, sat: 1.1 } },
  f2: { file: 'fnaf2_map.glb', s: 0.2, chars: ['bb', 'wfoxy', 'mike'], bg: 0x010204, fog: [0x04060b, 0.07], env: 0.05, dark: 0.55, grade: { sh: [0.0, 0.01, 0.045], hi: [0.02, 0.0, 0.03], vib: 0.4, sat: 1.08 } },
  f3: { file: 'fnaf3_map.glb', s: 0.38, chars: ['springtrap', 'pfreddy', 'pfoxy'], dy: -0.031, bg: 0x010301, fog: [0x030a04, 0.05], grade: { sh: [0.0, 0.03, 0.012], hi: [0.035, 0.02, -0.01], vib: 0.35, sat: 1.06 } },
  f4: { file: 'fnaf4_map.glb', s: 1.0, chars: ['nfredbear'], bg: 0x010104, fog: [0x03040c, 0.06], env: 0.04, dark: 0.6, grade: { sh: [0.012, 0.0, 0.05], hi: [0.05, 0.02, -0.015], vib: 0.45, sat: 1.1 } },
  pz: { file: 'fnaf_pizzeria.glb', s: 1.3, chars: ['freddy', 'bonnie', 'chica', 'endo', 'afton'], cs: 1.05, bg: 0x020203, fog: [0x07080c, 0.04], grade: { sh: [0.012, 0.0, 0.035], hi: [0.045, 0.018, -0.012], vib: 0.45, sat: 1.1 } },
  toys: { file: 'fnaf2_map.glb', s: 0.2, chars: ['tfreddy', 'tbonnie', 'tchica', 'mangle', 'puppet'], bg: 0x010204, fog: [0x04060b, 0.06], env: 0.05, dark: 0.55, grade: { sh: [0.0, 0.01, 0.045], hi: [0.02, 0.0, 0.03], vib: 0.42, sat: 1.1 } },
  o1: { file: 'fnaf_pizzeria.glb', s: 1.3, chars: ['freddy', 'bonnie', 'chica', 'foxy'], cs: 1.05, bg: 0x020203, fog: [0x07080c, 0.04], grade: { sh: [0.012, 0.0, 0.035], hi: [0.045, 0.018, -0.012], vib: 0.45, sat: 1.1 } },
  casa: { file: 'fnaf4_map.glb', s: 1.0, chars: ['freddy'], bg: 0x010104, fog: [0x03040c, 0.06], env: 0.04, dark: 0.6, grade: { sh: [0.012, 0.0, 0.05], hi: [0.05, 0.02, -0.015], vib: 0.45, sat: 1.1 } },
  orig: { file: 'fnaf_pizzeria.glb', s: 1.3, chars: ['freddy', 'bonnie', 'chica', 'foxy'], cs: 1.05, bg: 0x020203, fog: [0x07080c, 0.04], grade: { sh: [0.012, 0.0, 0.035], hi: [0.045, 0.018, -0.012], vib: 0.45, sat: 1.1 } },
  ws: { file: 'backstage.glb', s: 1.85, chars: ['fredbear', 'sbonnie', 'charlie', 'puppet'], bg: 0x020203, fog: [0x07060a, 0.04], env: 0.06, grade: { sh: [0.012, 0.004, 0.03], hi: [0.05, 0.025, -0.01], vib: 0.42, sat: 1.08 } },
  alma: { file: null, chars: ['charlie'], bg: 0x010102, fog: [0x030308, 0.05], env: 0.05, grade: { sh: [0.01, 0.0, 0.05], hi: [0.03, 0.01, 0.03], vib: 0.45, sat: 1.05 } },
  pc: { file: 'fnaf2_map.glb', s: 0.2, chars: ['puppet', 'charlie'], bg: 0x010204, fog: [0x04060b, 0.06], env: 0.05, dark: 0.55, grade: { sh: [0.0, 0.01, 0.045], hi: [0.02, 0.0, 0.03], vib: 0.42, sat: 1.1 } },
  ext: { file: 'fnaf2_map.glb', s: 0.2, chars: ['charlie', 'puppet', 'afton'], bg: 0x020309, fog: [0x04060d, 0.03], env: 0.07, dark: 0.55, grade: { sh: [0.0, 0.012, 0.05], hi: [0.035, 0.012, 0.01], vib: 0.42, sat: 1.06 } },
  bico: { file: 'fnaf2_map.glb', s: 0.2, chars: ['tchica', 'tfreddy', 'tbonnie'], bg: 0x010204, fog: [0x04060b, 0.06], env: 0.05, dark: 0.55, grade: { sh: [0.0, 0.01, 0.045], hi: [0.02, 0.0, 0.03], vib: 0.42, sat: 1.1 } },
  sonho: { file: 'fnaf4_map.glb', s: 1.0, chars: ['tchica', 'tfreddy', 'tbonnie'], bg: 0x010104, fog: [0x03040c, 0.05], env: 0.05, dark: 0.6, grade: { sh: [0.012, 0.0, 0.05], hi: [0.05, 0.02, -0.015], vib: 0.45, sat: 1.1 } },
  sl: { file: 'ballora_gallery.glb', s: 1.0, chars: ['baby'], bg: 0x020103, fog: [0x0a0206, 0.05], env: 0.06, grade: { sh: [0.02, 0.0, 0.03], hi: [0.05, 0.01, 0.0], vib: 0.45, sat: 1.1 } },
};

export async function setup(mapKey, W, H) {
  const M = MAPS[mapKey];
  const renderer = makeRenderer(W, H);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(M.bg);
  scene.environment = envMap(renderer); scene.environmentIntensity = M.env ?? 0.18;
  scene.fog = new THREE.FogExp2(M.fog[0], M.fog[1]);
  const cam = new THREE.PerspectiveCamera(36, W / H, 0.04, 80);
  const post = makeComposer(renderer, scene, cam, W, H);
  // borrao de movimento direcional (velocidade de tela vinda do quadro anterior)
  const MB = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uMB: { value: new THREE.Vector2() }, uZ: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uMB; uniform float uZ; varying vec2 vUv;
      void main(){ vec2 d = uMB + (vUv - .5) * uZ; if (dot(d,d) < 1e-7) { gl_FragColor = texture2D(tDiffuse, vUv); return; }
        vec4 a = vec4(0.); for (int i = 0; i < 16; i++) { float k = float(i) / 15. - .5; a += texture2D(tDiffuse, clamp(vUv + d * k, .001, .999)); } gl_FragColor = a / 16.; }` });
  post.composer.insertPass(MB, 2); post.mb = MB;
  let map;
  if (M.file) { const gl = await loadGLB('/assets/' + M.file); map = gl.scene; map.scale.setScalar(M.s); if (M.dy) map.position.y = M.dy; }
  else { map = new THREE.Group(); const fl = new THREE.Mesh(new THREE.CircleGeometry(30, 96).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ name: 'palco', color: 0x0d0c10, roughness: 0.28, metalness: 0.35 })); map.add(fl); }
  scene.add(map);
  map.traverse(o => { if (!o.isMesh) return; o.receiveShadow = true; o.castShadow = false;
    if (o.material && o.material.isMeshBasicMaterial) { const b = o.material; o.material = new THREE.MeshStandardMaterial({ name: b.name, map: b.map, color: b.color, transparent: b.transparent, opacity: b.opacity, alphaTest: b.alphaTest, side: b.side, roughness: 0.85 }); }
    const ms = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of ms) { if (m.map) m.map.anisotropy = 8; m.envMapIntensity = 1.4 * (M.env ?? 0.18); if (m.emissive && !m.emissiveMap && !M.keepEm) m.emissive.set(0); if (M.dark && m.color && !m.userData.dk) { m.color.multiplyScalar(M.dark); if (m.emissiveMap) m.emissiveIntensity *= 0.12; m.userData.dk = 1; } } });
  map.updateMatrixWorld(true);
  THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree; THREE.Mesh.prototype.raycast = acceleratedRaycast;
  map.traverse(o => { if (o.isMesh && o.geometry && o.geometry.attributes.position) o.geometry.computeBoundsTree(); });
  const C = {};
  for (const n of M.chars) { C[n] = await loadChar(n); scene.add(C[n].root); C[n].root.traverse(o => { if (o.isMesh && o.material.emissive && !o.material.emissiveMap) o.material.emissive.set(0); if (o.isMesh) o.material.envMapIntensity = 0.55 * Math.min(1, (M.env ?? 0.18) / 0.12); }); C[n].root.visible = false; if (M.cs) C[n].root.scale.multiplyScalar(M.cs); }
  // luzes (quantidade fixa: evita recompilar shaders entre planos)
  const hemi = new THREE.HemisphereLight(0x5a6890, 0x140f0a, 0.2); scene.add(hemi);
  const pts = []; for (let i = 0; i < 8; i++) { const l = new THREE.PointLight(0xffd2a0, 0, 8, 2); scene.add(l); pts.push(l); }
  const key = new THREE.SpotLight(0xffe2bf, 0, 16, 0.5, 0.65, 1.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 4; key.shadow.camera.near = 0.1; scene.add(key, key.target);
  const rim = new THREE.SpotLight(0x8a63ff, 0, 16, 0.55, 0.7, 1.6); scene.add(rim, rim.target);
  const fill = new THREE.PointLight(0x7f9bd6, 0, 7, 2); scene.add(fill);
  const acc = [0, 1].map(() => { const l = new THREE.SpotLight(0xff3a6a, 0, 14, 0.5, 0.8, 1.6); scene.add(l, l.target); return l; });
  const L = { hemi, pts, key, rim, fill, acc };
  L.reset = () => { hemi.intensity = 0.2; hemi.color.set(0x5a6890); hemi.groundColor.set(0x140f0a); pts.forEach(l => { l.intensity = 0; l.position.set(0, -50, 0); l.color.set(0xffd2a0); l.distance = 8; });
    key.intensity = 0; key.color.set(0xffe2bf); key.angle = 0.5; key.penumbra = 0.65; key.distance = 16; rim.intensity = 0; rim.color.set(0x8a63ff); rim.angle = 0.55; acc.forEach(l => { l.intensity = 0; l.angle = 0.5; l.penumbra = 0.8; }); fill.intensity = 0; fill.color.set(0x7f9bd6); fill.distance = 7; };
  // aponta spot
  L.spot = (l, p, tg, I, col, ang) => { l.position.copy(p); l.target.position.copy(tg); l.intensity = I; if (col !== undefined) l.color.set(col); if (ang) l.angle = ang; };
  L.ac = (i, p, tg, I, col, ang) => L.spot(acc[i], p, tg, I, col, ang);
  L.pt = (i, p, I, col, dist) => { const l = pts[i]; l.position.copy(p); l.intensity = I; if (col !== undefined) l.color.set(col); if (dist) l.distance = dist; };
  const atm = makeAtmos(scene);
  return { THREE, renderer, scene, cam, post, map, C, L, M, key, atm };
}

export const head = c => c.bones['bip_head'].getWorldPosition(V());
export const chest = c => c.bones['bip_spine'].getWorldPosition(V());
export const eyes = c => (c.has('bip_eye_L') && c.has('bip_eye_R')) ? c.wp('bip_eye_L').add(c.wp('bip_eye_R')).multiplyScalar(0.5) : head(c);
export const hand = (t, a, b, k = 0.006) => V(noise1(t * a, b) * k, noise1(t * a, b + 9) * k, noise1(t * a, b + 4) * k * 0.5);
export const shake = (t, amt, seed = 1) => V(noise1(t * 23, seed) * amt, noise1(t * 21, seed + 5) * amt, 0);

// REGRA rev3: variedade de camera — cada plano ganha um movimento continuo proprio (push-in, arco, grua, pull-out),
// alternando na ordem do video (nunca o mesmo movimento em planos seguidos), lento e do corte ao corte
const ORDER = 'intro_freddy intro_bb intro_springtrap intro_nfredbear intro_baby f1_gancho f1_procura f1_palco f1_portas f1_4b f1_tablet f2_ventilacao f2_lanterna f2_escuro f2_corrida f2_jumpscare f3_janela f3_matar f3_alucina f4_porta f4_rosto f4_caminhoE f4_caminhoD f4_qualquerD f4_qualquerE f4_armario f4_cama sl_circo sl_campea sl_guia sl_avisa sl_protege sl_verdade sl_vivo sl_corpo sl_fugir lin_final'.split(' ');
const STY = ['push', 'arcR', 'craneUp', 'push', 'arcL', 'craneDown', 'pull'];
export function addMove(sh, t, r) {
  if (sh.noMove || /jumpscare|matar/.test(sh.name)) return;
  const i = ORDER.indexOf(sh.name); if (i < 0 && !sh.move) return;   // video 3+: camera desenhada plano a plano const st = sh.move || (sh.name.startsWith('intro_') ? 'push' : STY[(i < 0 ? 0 : i) % STY.length]);
  const x = Math.max(0, Math.min(1, (t - sh.a) / (sh.b - sh.a))); const sm = x * x * (3 - 2 * x); const u = 0.65 * x + 0.35 * sm - 0.5;   // -0,5..0,5 quase constante
  r.pos = r.pos.clone(); r.tgt = r.tgt.clone(); const dv = r.tgt.clone().sub(r.pos); const d = dv.length(); dv.normalize();
  const k = sh.name.startsWith('intro_') ? 1.6 : 1;
  if (st === 'push') r.pos.addScaledVector(dv, u * Math.min(0.9, 0.16 * d) * k);
  else if (st === 'pull') r.pos.addScaledVector(dv, -u * Math.min(0.5, 0.1 * d));
  else if (st === 'craneUp' || st === 'craneDown') { const s = st === 'craneUp' ? 1 : -1; r.pos.y += s * u * Math.min(0.3, 0.09 * d); r.tgt.y += s * u * 0.03; }
  else { const s = st === 'arcR' ? 1 : -1; const a = s * u * 0.16; const o = r.pos.clone().sub(r.tgt); const c = Math.cos(a), sn = Math.sin(a); r.pos.set(r.tgt.x + o.x * c - o.z * sn, r.pos.y, r.tgt.z + o.x * sn + o.z * c); }
}
// pose de camera: posicao, alvo, fov, rolagem, chicote (giro rapido de yaw/pitch), tremor
export function camPose(cam, r) {
  cam.position.copy(r.pos); cam.fov = r.fov ?? 38; cam.up.set(0, 1, 0); cam.updateProjectionMatrix(); cam.lookAt(r.tgt);
  if (r.whip) { cam.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), r.whip.x || 0); cam.rotateX(r.whip.y || 0); }
  if (r.roll) cam.rotateZ(r.roll);
  if (r.shake && !window.__noShake) { cam.translateX(r.shake.x); cam.translateY(r.shake.y); cam.rotateZ(r.shake.x * 1.5); }   // tremor em espaco de camera
}
// executa um plano: aplica visibilidade, luz, camera (movimento desenhado no plano, sem orbita automatica) e pos
export function runner(ctx, SHOTS) {
  const { C, L, cam, post, M } = ctx; const G = M.grade || {};
  return (t, noDraw) => {
    let sh = SHOTS.find(s => t >= s.a && t < s.b); if (!sh) sh = t < SHOTS[0].a ? SHOTS[0] : SHOTS[SHOTS.length - 1];
    for (const [n, c] of Object.entries(C)) c.root.visible = sh.vis.includes(n);
    L.reset();
    const g = post.grade.uniforms; g.uStatic.value = 0; g.uCCTV.value = 0; g.uFlash.value = 0; g.uBars.value = 0; g.uFade.value = 0; g.uShake.value.set(0, 0);
    g.uTint.value.set(1, 1, 1); g.uSat.value = G.sat ?? 1.08; g.uVig.value = G.vig ?? 0.38; g.uContrast.value = G.con ?? 1.08; g.uVib.value = G.vib ?? 0.35;
    g.uCA.value = 0.0012; g.uShadow.value.set(...(G.sh || [0.0, 0.012, 0.03])); g.uHigh.value.set(...(G.hi || [0.03, 0.012, -0.01]));
    if (ctx.extraReset) ctx.extraReset();
    // camera meio quadro antes (obturador 180 graus) -> borrao; depois o quadro atual
    window.__shotB = sh.b;
    const tp = Math.max(sh.a, t - 1 / 120); let rp = null;
    if (tp < t - 1e-4 && !window.__noMB) { sh.fn(tp, tp - sh.a, (tp - sh.a) / (sh.b - sh.a)); rp = sh.fn(tp, tp - sh.a, (tp - sh.a) / (sh.b - sh.a)); if (!window.__noMove) addMove(sh, tp, rp); /* 2x: alvos que leem ossos usam a pose DESTE instante */ camPose(cam, rp); cam.updateMatrixWorld(true); rp.vp = cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse); }
    sh.fn(t, t - sh.a, (t - sh.a) / (sh.b - sh.a)); const r = sh.fn(t, t - sh.a, (t - sh.a) / (sh.b - sh.a)); if (!window.__noMove) addMove(sh, t, r);   // idem (sem atraso de 1 quadro entre camera e personagem)
    if (r.light) r.light();
    if (window.__kill) window.__kill(L);
    if (window.__camOv) { r.pos = window.__camOv.pos(); r.tgt = window.__camOv.tgt(r.tgt); r.fov = window.__camOv.fov ?? r.fov; }
    camPose(cam, r); cam.updateMatrixWorld(true);
    post.mb.uniforms.uMB.value.set(0, 0); post.mb.uniforms.uZ.value = 0;
    if (rp) {   // deslocamento de tela do ponto de foco + zoom (mudanca de distancia) entre os dois instantes
      const P = r.tgt.clone(), a = P.clone().applyMatrix4(rp.vp), b = P.clone().project(cam);
      const d = new THREE.Vector2((b.x - a.x) * 0.5, (b.y - a.y) * 0.5).multiplyScalar(0.55 * (r.mbk ?? 1));
      const L = d.length(), mx = 0.035; if (L > mx) d.multiplyScalar(mx / L); if (L > 0.0015) post.mb.uniforms.uMB.value.copy(d);
      const z = (rp.pos.distanceTo(rp.tgt) - r.pos.distanceTo(r.tgt)) / Math.max(0.3, r.pos.distanceTo(r.tgt)) + ((rp.fov ?? 38) - (r.fov ?? 38)) / 40;
      if (Math.abs(z) > 0.004) post.mb.uniforms.uZ.value = THREE.MathUtils.clamp(0.5 * z * (r.mbk ?? 1), -0.03, 0.03);
    }
    post.bokeh.enabled = !!window.__dof; post.bokeh.uniforms.focus.value = r.focus ?? cam.position.distanceTo(r.tgt); post.bokeh.uniforms.aperture.value = 0.5 * (r.ap ?? 0.0014); post.bokeh.uniforms.maxblur.value = 0.0028;
    if (ctx.atm) ctx.atm.update(t, r.tgt, L.key, { dust: r.dust ?? (r.ap === 0 ? 0 : 1), shaft: r.shaft ?? (r.ap === 0 ? 0 : 1), dustCol: ctx.M.dustCol });
    if (r.fx) r.fx(g);
    if (r.pre) r.pre();
    g.uTime.value = t;
    if (!noDraw) post.composer.render();
    window.APP._shot = sh; window.APP._t = t;
  };
}
