// Visualizador de cenarios: ?map=arquivo&mode=probe|top|persp&cam=x,y,z&tgt=x,y,z&clip=y&s=escala
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { makeRenderer, envMap } from './core.js';
const qs = new URLSearchParams(location.search); const W = +qs.get('w'), H = +qs.get('h');
const nums = k => (qs.get(k) || '').split(',').map(Number);
window.APP = { duration: 1 };
try {
  const r = makeRenderer(W, H); r.localClippingEnabled = true;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x202024);
  scene.environment = envMap(r); scene.environmentIntensity = 0.9;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 1.2));
  const g = await new Promise((res, rej) => new GLTFLoader().load('/assets/' + qs.get('map'), res, undefined, rej));
  const m = g.scene; const s = +(qs.get('s') || 1); m.scale.setScalar(s); scene.add(m); m.updateMatrixWorld(true);
  if (qs.get('hide')) { const H = qs.get('hide').split(','); m.traverse(o => { if (o.isMesh && H.includes(o.name)) o.visible = false; }); }
  const box = new THREE.Box3().setFromObject(m);
  const clipY = qs.get('clip') ? +qs.get('clip') : null;
  if (clipY !== null) { const pl = new THREE.Plane(new THREE.Vector3(0, -1, 0), clipY); m.traverse(o => { if (o.isMesh) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(mm => { mm.clippingPlanes = [pl]; mm.side = THREE.DoubleSide; }); } }); }
  let cam;
  const mode = qs.get('mode') || 'top';
  if (mode === 'top') {
    const rg = qs.get('rg') ? nums('rg') : null; if (rg) { box.min.x = rg[0]; box.max.x = rg[1]; box.min.z = rg[2]; box.max.z = rg[3]; }
    const c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
    const half = Math.max(sz.x, sz.z * W / H) / 2 * 1.02; const hh = half * H / W;
    cam = new THREE.OrthographicCamera(-half, half, hh, -hh, 0.1, 1000); cam.position.set(c.x, box.max.y + 10, c.z); cam.up.set(0, 0, -1); cam.lookAt(c.x, 0, c.z);
    const grid = new THREE.GridHelper(Math.ceil(Math.max(sz.x, sz.z) / 2) * 2 + 4, Math.ceil(Math.max(sz.x, sz.z) / 2) + 2, 0xff3030, 0x30ff30); grid.position.set(Math.round(c.x), box.min.y + 0.01, Math.round(c.z)); grid.material.depthTest = false; grid.renderOrder = 9; scene.add(grid);
  } else {
    cam = new THREE.PerspectiveCamera(+(qs.get('fov') || 60), W / H, 0.03, 500); if (qs.get('cam')) { const p = nums('cam'), t = nums('tgt'); cam.position.set(...p); cam.lookAt(...t); }
    if (qs.get('lamp') && qs.get('cam')) { const l = new THREE.PointLight(0xffffff, 30, 20, 2); l.position.set(...nums('cam')); scene.add(l); }
  }
  const views = (qs.get('views') || '').split(';').filter(Boolean).map(v => v.split(',').map(Number));
  const pl = new THREE.PointLight(0xfff2e0, 0, 40, 1.2); scene.add(pl);
  window.APP.renderAt = (t) => {
    if (views.length) { const v = views[Math.round(t)]; cam.position.set(v[0], v[1], v[2]); cam.lookAt(v[3], v[4], v[5]); if (qs.get('lamp')) { pl.position.set(v[0], v[1], v[2]); pl.intensity = +qs.get('lamp'); } }
    r.render(scene, cam);
  };
  window.APP.probe = () => {
    const mats = {}; m.traverse(o => { if (o.isMesh) { const b = new THREE.Box3().setFromObject(o); const k = (o.material.name || '?'); (mats[k] ||= []).push([o.name, ...b.min.toArray().map(x => +x.toFixed(2)), ...b.max.toArray().map(x => +x.toFixed(2))]); } });
    const lights = []; m.traverse(o => { if (o.isLight) lights.push([o.type, o.name, o.getWorldPosition(new THREE.Vector3()).toArray().map(x => +x.toFixed(2))]); });
    return { box: [box.min.toArray(), box.max.toArray()].map(a => a.map(x => +x.toFixed(2))), lights, mats };
  };
  window.APP.m = m; window.APP.THREE = THREE;
  window.APP.ray = (o, d) => { const rc = new THREE.Raycaster(new THREE.Vector3(...o), new THREE.Vector3(...d).normalize()); const h = rc.intersectObject(m, true)[0]; return h ? [h.object.name, h.object.material.name, ...h.point.toArray().map(x => +x.toFixed(3))] : null; };
  window.APP.ready = true;
} catch (e) { window.APP.error = String(e) + e.stack; }
