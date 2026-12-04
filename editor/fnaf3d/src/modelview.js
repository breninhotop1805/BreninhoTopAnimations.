// ?m=arquivo&yaw=graus -> frente do modelo, nomes/posicoes de ossos e meshes
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { makeRenderer, envMap } from './core.js';
const qs = new URLSearchParams(location.search); const W = +qs.get('w'), H = +qs.get('h');
window.APP = {};
try {
  const r = makeRenderer(W, H); const scene = new THREE.Scene(); scene.background = new THREE.Color(0x404048);
  scene.environment = envMap(r); scene.add(new THREE.HemisphereLight(0xffffff, 0x333333, 1.5)); const dl = new THREE.DirectionalLight(0xffffff, 2); dl.position.set(2, 4, 5); scene.add(dl);
  const g = await new Promise((res, rej) => new GLTFLoader().load('/assets/' + qs.get('m'), res, undefined, rej));
  const m = g.scene; scene.add(m); m.updateMatrixWorld(true);
  const box = new THREE.Box3(); m.traverse(o => { if (o.isMesh) { o.frustumCulled = false; if (o.isSkinnedMesh) { o.skeleton.update(); o.computeBoundingBox && o.computeBoundingBox(); } box.expandByObject(o, true); } });
  const c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
  const yaw = +(qs.get('yaw') || 0) * Math.PI / 180; const d = Math.max(sz.x, sz.y, sz.z) * 1.6;
  const cam = new THREE.PerspectiveCamera(30, W / H, d / 100, d * 10); cam.position.set(c.x + Math.sin(yaw) * d, c.y, c.z + Math.cos(yaw) * d); cam.lookAt(c);
  if (qs.get('up') === 'z') { cam.up.set(0, 0, 1); cam.position.set(c.x + Math.sin(yaw) * d, c.y - Math.cos(yaw) * d, c.z); cam.lookAt(c); }
  window.APP.renderAt = () => r.render(scene, cam);
  window.APP.probe = () => {
    const bones = []; m.traverse(o => { if (o.isBone) bones.push([o.name, ...o.getWorldPosition(new THREE.Vector3()).toArray().map(x => +x.toFixed(3)), o.parent && o.parent.isBone ? o.parent.name : '-']); });
    const meshes = []; m.traverse(o => { if (o.isMesh) { const b = new THREE.Box3().setFromObject(o, true); meshes.push([o.name, o.material.name, o.isSkinnedMesh ? 'S' : 'R', o.geometry.attributes.position.count, ...b.min.toArray().map(x => +x.toFixed(2)), ...b.max.toArray().map(x => +x.toFixed(2))]); } });
    return { box: [box.min.toArray(), box.max.toArray()], anims: g.animations.map(a => [a.name, a.duration, a.tracks.length]), bones, meshes };
  };
  window.APP.slices = (names, nb = 30) => {      // por faixa de altura: grupos de x (pra achar pernas/bracos/articulacoes)
    const pts = []; m.traverse(o => { if (o.isMesh && (!names || names.includes(o.name))) { const p = o.geometry.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i += 2) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); pts.push([v.x, v.y, v.z]); } } });
    const y0 = Math.min(...pts.map(p => p[1])), y1 = Math.max(...pts.map(p => p[1])); const out = [];
    for (let b = 0; b < nb; b++) { const a = y0 + (y1 - y0) * b / nb, c = y0 + (y1 - y0) * (b + 1) / nb; const xs = pts.filter(p => p[1] >= a && p[1] < c).map(p => p[0]).sort((u, w) => u - w);
      const grp = []; let g = null; const gap = (y1 - y0) * 0.012; for (const x of xs) { if (!g || x - g[1] > gap) { g = [x, x, 0]; grp.push(g); } g[1] = x; g[2]++; }
      out.push([+((a + c) / 2).toFixed(2), grp.filter(g => g[2] > 3).map(g => [+g[0].toFixed(1), +g[1].toFixed(1)])]); }
    return out; };
  window.APP.ready = true;
} catch (e) { window.APP.error = String(e) + e.stack; }
