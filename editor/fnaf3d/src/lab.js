import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { makeRenderer, envMap } from './core.js';
import { Char, qAxis } from './rig.js';
const qs = new URLSearchParams(location.search); const W = +qs.get('w'), H = +qs.get('h'); const mode = qs.get('mode') || 'top';
window.APP = {};
const L = new GLTFLoader(); const load = u => new Promise((res, rej) => L.load(u, res, undefined, rej));
try {
  const renderer = makeRenderer(W, H); renderer.localClippingEnabled = true;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x101010);
  scene.environment = envMap(renderer);
  const piz = (await load('/assets/fnaf_pizzeria.glb')).scene; scene.add(piz);
  const clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), +(qs.get('clip') || 2.55));
  piz.traverse(o => { if (o.isMesh) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(m => { m.clippingPlanes = [clip]; m.side = THREE.DoubleSide; }); } });
  scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 2.2));
  let cam;
  const chars = {};
  if (mode === 'top') {
    const a = W / H; const hh = 13.2; cam = new THREE.OrthographicCamera(-hh * a * 1.0, hh * a, hh, -hh, 0.1, 100);
    const cx = +(qs.get('cx') || 1.1); cam.position.set(cx, 30, 0.7); cam.up.set(0, 0, -1); cam.lookAt(cx, 0, 0.7);
    // grade de referencia (1 m) e eixos
    const g = new THREE.GridHelper(30, 30, 0xff0000, 0x00ffaa); g.position.set(0, 0.05, 0); scene.add(g);
  } else {
    const HT = { freddy: 2.1, bonnie: 2.2, chica: 1.98, foxy: 2.05 }; const n = qs.get('char') || 'freddy';
    const c = new Char(await load(`/assets/${n}.glb`), { name: n, height: HT[n] }); chars[n] = c; scene.add(c.root);
    c.root.position.set(6, 0, -3);
    piz.traverse(o => { if (o.isMesh) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(m => { m.clippingPlanes = []; m.side = THREE.FrontSide; }); } });
    cam = new THREE.PerspectiveCamera(40, W / H, 0.05, 80); cam.position.set(6, 1.15, 0.6); cam.lookAt(6, 1.05, -3);
    if (qs.get('side')) { cam.position.set(9.6 - 1.2, 1.15, -3); cam.lookAt(6, 1.05, -3); }
    if (qs.get('face')) { const hp = c.wp('bip_head'); cam.fov = 30; cam.updateProjectionMatrix(); cam.position.set(6 + (qs.get('side') ? 1.4 : 0), hp.y + 0.1, -3 + (qs.get('side') ? 0 : 1.4)); cam.lookAt(6, hp.y + 0.1, -3); }
  }
  window.APP.probe = () => Object.fromEntries(Object.entries(chars).map(([k, c]) => [k, { legLen: c.legLen, bones: Object.keys(c.bones) }]));
  window.APP.renderAt = t => {
    for (const c of Object.values(chars)) {
      c.reset();
      const ex = qs.get('pose');
      if (ex === 'arms') {
        for (const s of ['L', 'R']) {
          const ua = c.has('bip_upperarm_' + s) ? 'bip_upperarm_' + s : 'bip_upperArm_' + s, la = ua.replace('upper', 'lower');
          const d0 = c.dirBind(ua, la); const side = Math.sign(d0.x);
          c.aim(ua, d0, new THREE.Vector3(0, 0, 1), new THREE.Vector3(side * 0.28, -1, 0.06).normalize(), new THREE.Vector3(0, 0, 1));
        }
        c.add('bip_jaw', qAxis(new THREE.Vector3(1, 0, 0), +(qs.get('jaw') || 0)));
      }
    }
    renderer.render(scene, cam);
  };
  window.APP.duration = 1; window.APP.ready = true;
} catch (e) { window.APP.error = String(e) + e.stack; }
