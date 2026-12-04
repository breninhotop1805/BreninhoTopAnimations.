import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
window.APP = {};
const L = new GLTFLoader();
const load = u => new Promise((res, rej) => L.load(u, res, undefined, rej));
const names = ['freddy', 'bonnie', 'chica', 'foxy'];
const out = {};
try {
  for (const n of names) {
    const g = await load(`/assets/${n}.glb`); const sc = g.scene; sc.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(sc); const o = { box: [box.min.toArray().map(v => +v.toFixed(3)), box.max.toArray().map(v => +v.toFixed(3))] };
    const bones = {}; sc.traverse(b => { if (b.isBone) { const p = new THREE.Vector3(); b.getWorldPosition(p); bones[b.name.replace(/_[a-z]+\.qc_skeleton_\d+$/, '').replace(/\.qc_skeleton.*$/, '')] = p.toArray().map(v => +v.toFixed(3)); } });
    const keep = ['bip_pelvis', 'bip_head', 'bip_eye_L', 'bip_eye_R', 'bip_foot_L', 'bip_foot_R', 'bip_hand_L', 'bip_hand_R', 'bip_knee_L', 'bip_hip_L', 'bip_upperarm_L', 'bip_upperArm_L', 'bip_lowerarm_L', 'bip_lowerArm_L', 'bip_jaw', 'bip_neck', 'bip_spine_0'];
    o.bones = Object.fromEntries(Object.entries(bones).filter(([k]) => keep.includes(k)));
    let skinned = 0, meshes = 0; sc.traverse(m => { if (m.isMesh) { meshes++; if (m.isSkinnedMesh) skinned++; } });
    o.meshes = meshes; o.skinned = skinned; o.anims = g.animations.map(a => a.name + ':' + a.duration.toFixed(2));
    out[n] = o;
  }
  const g = await load('/assets/fnaf_pizzeria.glb'); const sc = g.scene; sc.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(sc); out.pizzeria = { box: [box.min.toArray(), box.max.toArray()], nodes: [] };
  sc.traverse(m => { if (m.isMesh) { const b = new THREE.Box3().setFromObject(m); const c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3());
    out.pizzeria.nodes.push([m.name, (Array.isArray(m.material) ? m.material[0] : m.material).name, c.toArray().map(v => +v.toFixed(2)), s.toArray().map(v => +v.toFixed(2)), m.geometry.index ? m.geometry.index.count / 3 : 0]); } });
  window.APP.probe = () => out; window.APP.ready = true;
} catch (e) { window.APP.error = String(e) + e.stack; }
