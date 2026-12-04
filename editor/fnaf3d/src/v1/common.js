// Video 1 "mais rapidos": infraestrutura comum (um mapa por pagina; planos com tempo absoluto da narracao)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { computeBoundsTree, acceleratedRaycast } from 'three-mesh-bvh';
import { makeRenderer, makeComposer, envMap, clamp, mix, noise1, e_io } from '../core.js';
import { loadChar, loadGLB } from '../cast.js';
import { makeAtmos } from './atmos.js';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

export const MAPS = {
  f1: { file: 'fnaf_pizzeria.glb', s: 1.3, chars: ['freddy', 'foxy', 'bonnie', 'chica'], cs: 1.05, bg: 0x020203, fog: [0x07080c, 0.04], grade: { sh: [0.012, 0.0, 0.035], hi: [0.045, 0.018, -0.012], vib: 0.45, sat: 1.1 } },
  f2: { file: 'fnaf2_map.glb', s: 0.2, chars: ['puppet', 'wfoxy'], bg: 0x010204, fog: [0x04060b, 0.07], env: 0.05, dark: 0.55, grade: { sh: [0.0, 0.01, 0.045], hi: [0.02, 0.0, 0.03], vib: 0.4, sat: 1.08 } },
  f3: { file: 'fnaf3_map.glb', s: 0.38, chars: ['pfoxy'], dy: -0.031, bg: 0x010301, fog: [0x030a04, 0.05], grade: { sh: [0.0, 0.03, 0.012], hi: [0.035, 0.02, -0.01], vib: 0.35, sat: 1.06 } },
  f4: { file: 'fnaf4_map.glb', s: 1.0, chars: ['nmarionne'], bg: 0x010104, fog: [0x03040c, 0.06], env: 0.04, dark: 0.6, grade: { sh: [0.012, 0.0, 0.05], hi: [0.05, 0.02, -0.015], vib: 0.45, sat: 1.1 } },
  sl: { file: 'fnafsl_room.glb', s: 0.22, chars: ['yenndo'], dy: -0.042, bg: 0x010203, fog: [0x02060a, 0.045], env: 0.07, grade: { sh: [0.0, 0.02, 0.04], hi: [0.04, 0.0, 0.02], vib: 0.4, sat: 1.08 } },
};

export async function setup(mapKey, W, H) {
  const M = MAPS[mapKey];
  const renderer = makeRenderer(W, H);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(M.bg);
  scene.environment = envMap(renderer); scene.environmentIntensity = M.env ?? 0.18;
  scene.fog = new THREE.FogExp2(M.fog[0], M.fog[1]);
  const cam = new THREE.PerspectiveCamera(36, W / H, 0.04, 80);
  const post = makeComposer(renderer, scene, cam, W, H);
  const gl = await loadGLB('/assets/' + M.file); const map = gl.scene; map.scale.setScalar(M.s); if (M.dy) map.position.y = M.dy; scene.add(map);
  map.traverse(o => { if (!o.isMesh) return; o.receiveShadow = true; o.castShadow = false;
    if (o.material && o.material.isMeshBasicMaterial) { const b = o.material; o.material = new THREE.MeshStandardMaterial({ name: b.name, map: b.map, color: b.color, transparent: b.transparent, opacity: b.opacity, alphaTest: b.alphaTest, side: b.side, roughness: 0.85 }); }
    const ms = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of ms) { if (m.map) m.map.anisotropy = 8; m.envMapIntensity = 1.4 * (M.env ?? 0.18); if (m.emissive && !m.emissiveMap) m.emissive.set(0); if (M.dark && m.color && !m.userData.dk) { m.color.multiplyScalar(M.dark); if (m.emissiveMap) m.emissiveIntensity *= 0.12; m.userData.dk = 1; } } });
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
    const r = sh.fn(t, t - sh.a, (t - sh.a) / (sh.b - sh.a));
    if (r.light) r.light();
    if (window.__kill) window.__kill(L);
    if (window.__camOv) { r.pos = window.__camOv.pos(); r.tgt = window.__camOv.tgt(r.tgt); r.fov = window.__camOv.fov ?? r.fov; }
    cam.position.copy(r.pos); cam.fov = r.fov ?? 38; cam.up.set(0, 1, 0); cam.updateProjectionMatrix(); cam.lookAt(r.tgt);
    if (r.roll) cam.rotateZ(r.roll);
    if (r.shake) { cam.translateX(r.shake.x); cam.translateY(r.shake.y); cam.rotateZ(r.shake.x * 1.5); }   // tremor em espaco de camera
    post.bokeh.enabled = true; post.bokeh.uniforms.focus.value = r.focus ?? cam.position.distanceTo(r.tgt); post.bokeh.uniforms.aperture.value = r.ap ?? 0.0014; post.bokeh.uniforms.maxblur.value = 0.008;
    if (ctx.atm) ctx.atm.update(t, r.tgt, L.key, { dust: r.dust ?? (r.ap === 0 ? 0 : 1), shaft: r.shaft ?? (r.ap === 0 ? 0 : 1), dustCol: ctx.M.dustCol });
    if (r.fx) r.fx(g);
    if (r.pre) r.pre();
    g.uTime.value = t;
    if (!noDraw) post.composer.render();
    window.APP._shot = sh;
  };
}
