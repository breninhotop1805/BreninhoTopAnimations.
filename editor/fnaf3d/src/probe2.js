import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
window.APP = {};
const g = await new Promise((r, j) => new GLTFLoader().load('/assets/bonnie.glb', r, undefined, j));
const out = []; g.scene.updateMatrixWorld(true);
g.scene.traverse(o => { if (o.isMesh) { const b = new THREE.Box3().setFromObject(o); out.push([o.name, o.parent.name, o.isSkinnedMesh, (Array.isArray(o.material) ? o.material[0] : o.material).name, b.getCenter(new THREE.Vector3()).toArray().map(v => +v.toFixed(1)), b.getSize(new THREE.Vector3()).toArray().map(v => +v.toFixed(1))]); } });
window.APP.probe = () => out; window.APP.ready = true;
