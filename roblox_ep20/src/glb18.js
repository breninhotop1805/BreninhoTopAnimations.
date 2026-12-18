// EP18: GLB loader for the animal models (fixes KHR_materials_pbrSpecularGlossiness -> standard material with the diffuse map)
import * as THREE from 'three'; import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export async function loadGLB(url) {
  const L = new GLTFLoader(); const g = await L.loadAsync(url); const P = g.parser; const defs = P.json.materials || [];
  const fixed = new Map();
  for (let i = 0; i < defs.length; i++) { const sg = defs[i].extensions?.KHR_materials_pbrSpecularGlossiness; if (!sg) continue;
    const m = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, side: THREE.DoubleSide });
    if (sg.diffuseTexture) { const t = await P.getDependency('texture', sg.diffuseTexture.index); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; m.map = t; }
    if (defs[i].alphaMode === 'MASK') { m.alphaTest = defs[i].alphaCutoff ?? 0.5; }
    fixed.set(i, m); }
  g.scene.traverse(o => { if (!o.isMesh) return; const a = P.associations.get(o.material); if (a && fixed.has(a.materials)) o.material = fixed.get(a.materials); o.castShadow = o.receiveShadow = true; });
  return g; }
