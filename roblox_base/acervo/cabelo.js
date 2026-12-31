// cabelo.js : real Roblox catalog hairs, already fitted to our head (local to c.head, head centre y 0.655). Rigid: only a soft sway, no strand moves.
// await carregaCabelos(['bacon', ...]) once; h = poeCabelo(c, 'bacon', '#5a3520') hides the old hair; ventoCabelo(h, t, forca) every frame.
import * as THREE from 'three'; import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export const CORES = { preto: '#1d1a1c', castanhoEscuro: '#3a2418', castanho: '#6a4226', castanhoClaro: '#96653a', loiroEscuro: '#b98a4a', loiro: '#e0b566', loiroClaro: '#f0d490', ruivo: '#a8512a', grisalho: '#a9a6a2' }; // natural Roblox colours only
const G = {}; export async function carregaCabelos(L, base = '/assets/acervo/cabelos/') { const ld = new GLTFLoader(); await Promise.all(L.filter(n => !G[n]).map(async n => { G[n] = (await ld.loadAsync(base + n + '.glb')).scene; })); }
export function poeCabelo(c, nome, cor = CORES.castanho, o = {}) { if (c.cab11) c.cab11.removeFromParent(); c.head.traverse(m => { if (m.userData.hair) m.visible = false; });
  const g = new THREE.Group(); g.name = 'cabelo_' + nome; const piv = new THREE.Group(); piv.position.y = 1.0; g.add(piv); const s = G[nome].clone(true); s.position.y = -1.0; piv.add(s); g.userData.piv = piv;
  s.traverse(m => { if (!m.isMesh) return; m.material = m.material.clone(); const cab = m.material.name === 'cabelo'; if (cab) m.material.color.multiply(new THREE.Color(cor)); m.material.roughness = 0.62; m.castShadow = true; m.receiveShadow = true; m.userData.hair = true; if (m.material.map) m.material.map.anisotropy = 8; });
  c.head.add(g); c.cab11 = g; return g; }
// soft wind: the whole piece turns around the top of the head by ~1 degree; small enough to never open a gap or enter the head
export function ventoCabelo(g, t, f = 1, fase = 0) { const p = g.userData.piv; const w = 0.55 + 0.45 * Math.sin(t * 0.9 + fase); p.rotation.x = -0.012 * f * w - 0.008 * f * Math.sin(t * 2.3 + fase); p.rotation.z = 0.014 * f * w * Math.sin(t * 1.7 + fase * 1.3); }
