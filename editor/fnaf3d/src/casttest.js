// teste do elenco: ?char=nome&shot=full|face&pose=neutro|pisca|boca|susto|raiva&yaw=graus
import * as THREE from 'three';
import { makeRenderer, makeComposer, envMap } from './core.js';
import { loadChar } from './cast.js';
import { pose } from './anim.js';
const qs = new URLSearchParams(location.search); const W = +qs.get('w'), H = +qs.get('h');
window.APP = {};
try {
  const r = makeRenderer(W, H); const scene = new THREE.Scene(); scene.background = new THREE.Color(0x2a2a30);
  scene.environment = envMap(r); scene.environmentIntensity = 0.5;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x333333, 0.6)); const dl = new THREE.DirectionalLight(0xfff0e0, 2.2); dl.position.set(1.5, 3, 4); scene.add(dl);
  const rim = new THREE.DirectionalLight(0x8a63ff, 2); rim.position.set(-2, 3, -3); scene.add(rim);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshStandardMaterial({ color: 0x555555 })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const c = await loadChar(qs.get('char')); scene.add(c.root); window.APP.c = c;
  if (qs.get('hide')) { const H = qs.get('hide').split(','); c.root.traverse(o => { if (o.isMesh && (H.includes(o.name) || H.includes(o.material.name))) o.visible = false; }); }
  if (qs.get('mat')) { const [mn, col] = qs.get('mat').split(':'); c.root.traverse(o => { if (o.isMesh && o.material.name === mn) { o.material = o.material.clone(); o.material.map = null; o.material.color.set('#' + col); } }); }
  const cam = new THREE.PerspectiveCamera(30, W / H, 0.05, 50);
  const post = makeComposer(r, scene, cam, W, H);
  const P = { neutro: {}, pisca: { lid: 1, blinks: false }, boca: { jaw: 0.35 }, susto: { lid: -0.3, brow: 1, jaw: 0.2 }, raiva: { lid: 0.35, brow: -1, ears: 1 } };
  window.APP.renderAt = (t) => {
    const pp = qs.get('multi') ? Object.values(P)[Math.round(t)] : P[qs.get('pose') || 'neutro'];
    if (qs.get('clip')) { if (!c.mixer) { c.mixer = new THREE.AnimationMixer(c.inner.children[0]); const cl = c.clips.find(a => a.name.includes(qs.get('clip'))); c.act = c.mixer.clipAction(cl); c.act.play(); }
      c.mixer.setTime(t); c.root.updateMatrixWorld(true); }
    else pose(c, t, { pos: new THREE.Vector3(0, 0, 0), yaw: 0, blinks: false, ...pp, ...(qs.get('jaw') ? { jaw: +qs.get('jaw') } : {}), ...(qs.get('down') ? { look: new THREE.Vector3(0, c.height * 0.25, 1.6), lookW: 1 } : {}) });
    if (qs.get('ex')) { const T = THREE, V = (x, y, z) => new THREE.Vector3(x, y, z); eval(qs.get('ex')); c.root.updateMatrixWorld(true); }
    const hd = c.bones['bip_head'].getWorldPosition(new THREE.Vector3());
    const yaw = +(qs.get('yaw') || 0) * Math.PI / 180;
    if (qs.get('shot') === 'face') { const d = +(qs.get('d') || 0.95) * c.height / 2; cam.position.set(hd.x + Math.sin(yaw) * d, hd.y + 0.05, hd.z + Math.cos(yaw) * d); cam.lookAt(hd.x, hd.y + 0.02, hd.z); }
    else { const d = c.height * 2.1; cam.position.set(Math.sin(yaw) * d, c.height * 0.55, Math.cos(yaw) * d); cam.lookAt(0, c.height * 0.5, 0); }
    post.composer.render();
  };
  window.APP.ready = true;
} catch (e) { window.APP.error = String(e) + e.stack; }
