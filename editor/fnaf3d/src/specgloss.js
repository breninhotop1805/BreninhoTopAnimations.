// Plugin do GLTFLoader: KHR_materials_pbrSpecularGlossiness (removido do three.js) -> MeshStandardMaterial com cor/textura reais
import * as THREE from 'three';
export function SpecGloss(parser) {
  const NAME = 'KHR_materials_pbrSpecularGlossiness';
  const ext = i => { const d = parser.json.materials[i]; return d && d.extensions && d.extensions[NAME]; };
  return {
    name: NAME,
    extendMaterialParams(i, params) {
      const e = ext(i); if (!e) return Promise.resolve();
      const p = [];
      const df = e.diffuseFactor || [1, 1, 1, 1];
      params.color = new THREE.Color().fromArray(df); params.opacity = df[3]; if (df[3] < 1) params.transparent = true;
      if (e.diffuseTexture) p.push(parser.assignTexture(params, 'map', e.diffuseTexture, THREE.SRGBColorSpace));
      const g = e.glossinessFactor ?? 1, sp = e.specularFactor || [1, 1, 1];
      params.roughness = THREE.MathUtils.clamp(1 - g * 0.85, 0.15, 1); params.metalness = 0;
      if (e.specularGlossinessTexture) p.push(parser.assignTexture(params, 'roughnessMap', e.specularGlossinessTexture).then(() => { params.roughness = 0.75; }));
      return Promise.all(p);
    },
  };
}
