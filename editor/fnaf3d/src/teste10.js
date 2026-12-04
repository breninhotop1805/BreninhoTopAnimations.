// TESTE de 10 s — FNAF 1 realista: palco -> Freddy andando (frente) -> travelling lateral -> Foxy sai da Pirate Cove -> Freddy para e encara.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { makeRenderer, makeComposer, envMap, clamp, mix, e_io, e_out, rampLin, noise1, smooth } from './core.js';
import { Char, qAxis } from './rig.js';
import { planWalk, pose } from './anim.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const qs = new URLSearchParams(location.search); const W = +qs.get('w'), H = +qs.get('h');
window.APP = { duration: 10 };
const L = new GLTFLoader(); const load = u => new Promise((res, rej) => L.load(u, res, undefined, rej));
try {
  const renderer = makeRenderer(W, H);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x020203);
  scene.environment = envMap(renderer); scene.environmentIntensity = 0.25;
  scene.fog = new THREE.FogExp2(0x07080c, 0.045);
  const cam = new THREE.PerspectiveCamera(36, W / H, 0.05, 60);
  const post = makeComposer(renderer, scene, cam, W, H);
  // ---------- cenario ----------
  const piz = (await load('/assets/fnaf_pizzeria.glb')).scene; scene.add(piz);
  const lampPts = [];
  piz.traverse(o => {
    if (!o.isMesh) return; o.receiveShadow = true; o.castShadow = false;
    const m = o.material; if (m && m.map) m.map.anisotropy = 8;
    if (m && m.name === 'floor') { m.roughness = 0.62; m.envMapIntensity = 0.3; m.metalness = 0.0; }
    if (m && /mesa|respaldar|asiento|metal|mantel|gorro|Door|cortina|Estantes/.test(m.name)) o.castShadow = true;
    if (m && m.name === 'foco') {         // centros das luminarias do teto (agrupando vertices)
      const p = o.geometry.attributes.position; const v = V(); const cells = new Map();
      for (let i = 0; i < p.count; i += 3) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); const k = Math.round(v.x / 0.9) + ',' + Math.round(v.z / 0.9); const c = cells.get(k) || [0, 0, 0, 0]; c[0] += v.x; c[1] += v.y; c[2] += v.z; c[3]++; cells.set(k, c); }
      for (const c of cells.values()) if (c[3] > 20) lampPts.push(V(c[0] / c[3], c[1] / c[3] - 0.12, c[2] / c[3]));
      m.emissive = new THREE.Color(0xffd7a0); m.emissiveIntensity = 0.35;
    }
  });
  piz.updateMatrixWorld(true);
  // ---------- personagens ----------
  const HT = { freddy: 2.1, bonnie: 2.2, chica: 1.98, foxy: 2.05 }; const C = {};
  for (const n of Object.keys(HT)) { C[n] = new Char(await load(`/assets/${n}.glb`), { name: n, height: HT[n] }); scene.add(C[n].root); C[n].root.traverse(o => { if (o.isMesh && o.material.emissive && !o.material.emissiveMap) o.material.emissive.set(0); }); }
  // ---------- luzes (quantidade fixa; reposicionadas por plano) ----------
  const hemi = new THREE.HemisphereLight(0x5a6890, 0x140f0a, 0.35); scene.add(hemi);
  const pts = []; for (let i = 0; i < 4; i++) { const l = new THREE.PointLight(0xffd2a0, 0, 7.5, 2); scene.add(l); pts.push(l); }
  const key = new THREE.SpotLight(0xffe2bf, 0, 14, 0.5, 0.65, 1.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 4; scene.add(key, key.target);
  const rim = new THREE.SpotLight(0x8a63ff, 0, 14, 0.55, 0.7, 1.6); scene.add(rim, rim.target);
  const fill = new THREE.PointLight(0x7f9bd6, 0, 6, 2); scene.add(fill);
  const nearLamps = (p, n) => lampPts.slice().sort((a, b) => a.distanceToSquared(p) - b.distanceToSquared(p)).slice(0, n);
  function lamps(p, inten = 9) { const ls = nearLamps(p, 4); pts.forEach((l, i) => { l.position.copy(ls[i] || V(0, -50, 0)); l.intensity = inten * 0.45; }); }
  // ---------- caminhadas ----------
  const fWalk = planWalk(C.freddy, { p0: V(5.7, 0, -6.5), p1: V(5.7, 0, -1.35), t0: 1.55, t1: 9.05, step: 0.6, lift: 0.1 });
  const xWalk = planWalk(C.foxy, { p0: V(-7.55, 0, -0.35), p1: V(-6.35, 0, -0.35), t0: 5.75, t1: 7.45, step: 0.6, lift: 0.11 });
  const STAGE_Y = 0.56;
  const headOf = c => c.bones['bip_head'].getWorldPosition(V());
  const chestOf = c => c.bones['bip_spine'].getWorldPosition(V());
  const hand = (t, a, b) => V(noise1(t * a, b) * 0.006, noise1(t * a, b + 9) * 0.006, 0);   // micro-movimento organico
  // ---------- planos ----------
  const SHOTS = [
    { a: 0.0, b: 2.0, name: 'palco', vis: ['freddy', 'bonnie', 'chica'], fn: (t, u) => {
      const fpos = V(0, STAGE_Y, -8.35);
      const turn = e_io((t - 0.25) / 0.85);                                  // vira a cabeça pra camera em 0,85 s
      const camP = V(mix(0.55, 0.2, rampLin(t, 2.0, 0.3)), mix(1.35, 1.5, rampLin(t, 2.0, 0.3)), mix(-5.2, -5.6, rampLin(t, 2.0, 0.3)));
      pose(C.freddy, t, { pos: fpos, yaw: 0, look: V().lerpVectors(V(-0.55, 1.9, -6.2), camP, turn), lookW: 1, jaw: 0.2 * Math.sin(Math.PI * clamp((t - 1.15) / 0.55)) });
      pose(C.bonnie, t, { pos: V(-1.5, STAGE_Y, -8.5), yaw: 0.22, look: V().lerpVectors(headOf(C.freddy), camP, e_io((t - 1.2) / 0.7)), lookW: 0.9, headTilt: 0.05 });
      pose(C.chica, t, { pos: V(1.5, STAGE_Y, -8.5), yaw: -0.22, look: headOf(C.freddy).add(V(0, -0.1, 0.4)), lookW: 0.8, jaw: 0.05 });
      const tgt = headOf(C.freddy).add(V(0, -0.38, 0));
      return { pos: camP.add(hand(t, 0.8, 1)), tgt, fov: mix(40, 36, rampLin(t, 2, 0.3)), focus: camP.distanceTo(tgt), ap: 0.0016,
        light: () => { key.position.set(0.3, 2.85, -5.7); key.target.position.copy(chestOf(C.freddy)); key.intensity = 30; key.angle = 0.42;
          rim.position.set(0.0, 2.8, -9.9); rim.target.position.copy(headOf(C.freddy)); rim.intensity = 35; rim.color.set(0x8a63ff);
          fill.position.set(-1.2, 1.3, -6.4); fill.intensity = 1.6; lamps(V(0, 2.8, -6.5), 6); } };
    } },
    { a: 2.0, b: 4.1, name: 'andar_frente', vis: ['freddy'], fn: (t, u) => {
      pose(C.freddy, t, { walk: fWalk, look: null, lookW: 0 });
      const fp = fWalk.p0.clone().addScaledVector(fWalk.dir, fWalk.sAt(clamp(t, fWalk.t0, fWalk.t1))); const k = rampLin(t - 2.0, 2.1, 0.3);
      const camP = V(fp.x + mix(0.6, 0.35, k), 1.05, fp.z + mix(2.9, 2.6, k));
      pose(C.freddy, t, { walk: fWalk, look: camP, lookW: 0.55 });
      const tgt = chestOf(C.freddy).add(V(0, 0.32, 0));
      return { pos: camP.add(hand(t, 0.7, 2)), tgt, fov: 40, focus: camP.distanceTo(tgt), ap: 0.0012,
        light: () => { lamps(V(fp.x, 2.8, fp.z + 0.8), 9); key.position.set(fp.x - 0.4, 2.85, fp.z + 2.2); key.target.position.copy(chestOf(C.freddy)); key.intensity = 24; key.angle = 0.5;
          rim.position.set(fp.x + 1.2, 2.7, fp.z - 2.6); rim.target.position.copy(headOf(C.freddy)); rim.intensity = 32; rim.color.set(0x5a7bff);
          fill.position.set(fp.x - 1.0, 1.2, fp.z + 1.5); fill.intensity = 1.2; } };
    } },
    { a: 4.1, b: 6.1, name: 'travelling', vis: ['freddy'], fn: (t, u) => {
      pose(C.freddy, t, { walk: fWalk });
      const fp = fWalk.p0.clone().addScaledVector(fWalk.dir, fWalk.sAt(clamp(t, fWalk.t0, fWalk.t1))); const k = rampLin(t - 4.1, 2.0, 0.3);
      const camP = V(8.3, mix(1.15, 1.3, k), fp.z + mix(1.0, 0.55, k));
      const tgt = chestOf(C.freddy).add(V(0, 0.18, 0));
      return { pos: camP.add(hand(t, 0.6, 3)), tgt, fov: 42, focus: camP.distanceTo(tgt), ap: 0.0014,
        light: () => { lamps(V(fp.x, 2.8, fp.z), 9); key.position.set(fp.x + 1.2, 2.85, fp.z + 1.0); key.target.position.copy(chestOf(C.freddy)); key.intensity = 24; key.angle = 0.5;
          rim.position.set(fp.x - 1.4, 2.7, fp.z - 1.6); rim.target.position.copy(headOf(C.freddy)); rim.intensity = 34; rim.color.set(0x8a63ff);
          fill.position.set(fp.x + 1.6, 1.2, fp.z); fill.intensity = 1.0; } };
    } },
    { a: 6.1, b: 8.0, name: 'foxy', vis: ['foxy'], fn: (t, u) => {
      const k = rampLin(t - 6.1, 1.9, 0.3);
      const camP = V(mix(-4.3, -4.65, k), mix(1.2, 1.35, k), mix(1.1, 0.7, k));
      const lookOn = e_io((t - 7.05) / 0.5);
      pose(C.foxy, t, { walk: xWalk, look: V().lerpVectors(V(-4.0, 1.7, -0.35), camP, lookOn), lookW: 1, headTilt: 0.12 * lookOn,
        jaw: 0.16 * e_out((t - 7.45) / 0.22) * (1 - smooth((t - 7.85) / 0.3)) });
      const tgt = headOf(C.foxy).add(V(0, -0.4, 0));
      return { pos: camP.add(hand(t, 0.9, 4)), tgt, fov: mix(40, 36, k), focus: camP.distanceTo(tgt), ap: 0.0016,
        light: () => { const fp = C.foxy.root.position; lamps(V(-6.5, 2.8, 0), 4); key.position.set(-5.4, 2.8, 0.9); key.target.position.copy(chestOf(C.foxy)); key.intensity = 22; key.angle = 0.5;
          rim.position.set(-8.9, 2.6, -0.4); rim.target.position.copy(headOf(C.foxy)); rim.intensity = 40; rim.color.set(0xa35cff);
          fill.position.set(-8.4, 1.4, 0.8); fill.color.set(0xb070ff); fill.intensity = 2.0; } };
    } },
    { a: 8.0, b: 10.0, name: 'encara', vis: ['freddy'], fn: (t, u) => {
      const camP0 = V(5.45, 1.3, 1.05);
      const look = e_io((t - 8.35) / 0.6);
      const punch = e_io((t - 9.12) / 0.34);   // punch-in rapido mas com rampa nas duas pontas
      const jaw = 0.24 * e_io((t - 9.15) / 0.3);
      pose(C.freddy, t, { walk: fWalk, look: camP0, lookW: mix(0.5, 1, look), jaw });
      const tgt = headOf(C.freddy).add(V(0, mix(-0.2, -0.02, punch), 0));
      const camP = camP0.clone().add(V(0, mix(0, 0.06, rampLin(t - 8, 2, 0.3)), -0.25 * rampLin(t - 8, 2, 0.3)));
      return { pos: camP.add(hand(t, 0.8, 5)), tgt, fov: mix(38, 29, punch), focus: camP.distanceTo(tgt), ap: 0.0018,
        light: () => { const fp = fWalk.p0.clone().addScaledVector(fWalk.dir, fWalk.sAt(clamp(t, fWalk.t0, fWalk.t1))); lamps(V(fp.x, 2.8, fp.z), 8); key.position.set(fp.x - 0.5, 2.85, fp.z + 1.4); key.target.position.copy(headOf(C.freddy)); key.intensity = 20; key.angle = 0.45;
          rim.position.set(fp.x + 1.3, 2.7, fp.z - 2.2); rim.target.position.copy(headOf(C.freddy)); rim.intensity = 34; rim.color.set(0x5a7bff);
          fill.position.set(fp.x + 0.2, 1.0, fp.z + 1.2); fill.color.set(0x7f9bd6); fill.intensity = 0.9; } };
    } },
  ];
  window.APP.renderAt = (t, noDraw) => {
    const sh = SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
    for (const [n, c] of Object.entries(C)) c.root.visible = sh.vis.includes(n);
    fill.color.set(0x7f9bd6);
    const r = sh.fn(t, (t - sh.a) / (sh.b - sh.a));
    r.light();
    cam.position.copy(r.pos); cam.fov = r.fov; cam.updateProjectionMatrix(); cam.lookAt(r.tgt);
    post.bokeh.enabled = qs.get('dof') !== '0'; post.bokeh.uniforms.focus.value = r.focus; post.bokeh.uniforms.aperture.value = r.ap; post.bokeh.uniforms.maxblur.value = 0.008;
    post.grade.uniforms.uTime.value = t;
    if (!noDraw) post.composer.render();
    window.APP._shot = sh;
  };
  window.APP.probe = () => ({ lamps: lampPts.length, steps: fWalk.steps.map(s => [s.f, +s.tl.toFixed(2), +s.tg.toFixed(2), +s.sTo.toFixed(2)]) });
  if (qs.get('check')) await (await import('./check.js')).install({ THREE, piz, C, cam, V });
  window.APP.ready = true;
} catch (e) { window.APP.error = String(e) + e.stack; }
