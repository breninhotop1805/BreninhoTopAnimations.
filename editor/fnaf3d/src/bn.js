import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const L = new GLTFLoader(); window.APP = {}; const out = {};
for (const n of ['freddy','foxy']) { const g = await new Promise(r => L.load(`/assets/${n}.glb`, r)); const a=[]; g.scene.traverse(o=>{ if(o.isMesh){const m=o.material; if(m.emissive && (m.emissive.r+m.emissive.g+m.emissive.b>0 || m.emissiveMap)) a.push(o.name+'|'+m.name+'|'+m.emissive.getHexString()+'|'+!!m.emissiveMap+'|'+m.emissiveIntensity);} }); out[n]=a; }
window.APP.probe = () => out; window.APP.ready = true;
