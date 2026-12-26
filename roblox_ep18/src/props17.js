// EP17 props: photo frames (the photo plane takes a render-target texture), grandpa's old camera (hangs by its strap), the tripod camera, the armchair, small decor.
import * as THREE from 'three';
import { bx, mat } from './kit.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (g, geo, m, x = 0, y = 0, z = 0) => { const me = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m); me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true; g.add(me); return me; };
// framed photo, facing +z. W,H = photo size. The frame moulding sits OUTSIDE the photo; the mat (passe-partout) between; photo at +0.1 (never coplanar with anything).
export function photoFrame(W, H, o = {}) { const g = new THREE.Group(); g.name = o.name || 'quadro'; const fw = o.fw ?? Math.max(0.32, W * 0.06), mw = o.mat ?? W * 0.05, col = o.frame || '#7a4a22', D = 0.26;
  const fm = mat(col, { rough: 0.45 }); const OW = W + 2 * mw + 2 * fw, OH = H + 2 * mw + 2 * fw;
  bx(g, OW, fw, D, fm, 0, OH / 2 - fw / 2, 0, { r: 0.05 }); bx(g, OW, fw, D, fm, 0, -OH / 2 + fw / 2, 0, { r: 0.05 }); bx(g, fw, OH - 2 * fw + 0.02, D, fm, -OW / 2 + fw / 2, 0, 0, { r: 0.05 }); bx(g, fw, OH - 2 * fw + 0.02, D, fm, OW / 2 - fw / 2, 0, 0, { r: 0.05 });
  if (o.gold !== false) { const gm = mat('#e8c060', { metal: 0.7, rough: 0.3 }); for (const [w, h, x, y] of [[OW - fw * 1.2, 0.06, 0, OH / 2 - fw * 0.6], [OW - fw * 1.2, 0.06, 0, -OH / 2 + fw * 0.6], [0.06, OH - fw * 1.2, -OW / 2 + fw * 0.6, 0], [0.06, OH - fw * 1.2, OW / 2 - fw * 0.6, 0]]) bx(g, w, h, 0.04, gm, x, y, D / 2 + 0.01, { r: 0 }); }
  bx(g, W + 2 * mw + 0.02, H + 2 * mw + 0.02, 0.06, o.matCol || '#f6f0e2', 0, 0, -0.02, { r: 0 }); bx(g, OW - 0.1, OH - 0.1, 0.06, '#3a2a1a', 0, 0, -D / 2 + 0.03, { r: 0 });
  const pm = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, emissive: '#ffffff', emissiveIntensity: o.glow ?? 0.32 }); const ph = new THREE.Mesh(new THREE.PlaneGeometry(W, H), pm); ph.position.z = 0.04; g.add(ph); g.userData.photo = ph;
  g.userData.setTex = tex => { pm.map = tex; pm.emissiveMap = tex; pm.needsUpdate = true; }; g.userData.W = W; g.userData.H = H; g.userData.OW = OW; g.userData.OH = OH; return g; }
// grandpa's old camera (body ~1.25 x 0.85 x 0.7, lens toward +z), strap loop on top; origin = body centre
export function oldCamera(o = {}) { const g = new THREE.Group(); g.name = 'camera-velha'; const lea = mat('#1c1816', { rough: 0.8 }), sil = mat('#c8c8d0', { metal: 0.85, rough: 0.25 }), brn = mat('#6a3a1a', { rough: 0.6 });
  bx(g, 1.3, 0.82, 0.7, lea, 0, 0, 0, { r: 0.08 }); bx(g, 1.36, 0.16, 0.74, sil, 0, 0.47, 0, { r: 0.04 }); bx(g, 0.5, 0.22, 0.4, sil, 0, 0.66, 0, { r: 0.05 });
  const l1 = M(g, new THREE.CylinderGeometry(0.33, 0.36, 0.3, 28), sil, 0, -0.02, 0.48); l1.rotation.x = Math.PI / 2; const l2 = M(g, new THREE.CylinderGeometry(0.27, 0.3, 0.22, 28), lea, 0, -0.02, 0.72); l2.rotation.x = Math.PI / 2;
  const gl = M(g, new THREE.CircleGeometry(0.22, 28), new THREE.MeshStandardMaterial({ color: '#1a3a5a', metalness: 0.9, roughness: 0.08, emissive: '#1a2a4a', emissiveIntensity: 0.4 }), 0, -0.02, 0.855); gl.castShadow = false;
  const hl = M(g, new THREE.CircleGeometry(0.06, 12), new THREE.MeshBasicMaterial({ color: '#ffffff' }), -0.08, 0.06, 0.87); hl.castShadow = false;
  M(g, new THREE.CylinderGeometry(0.08, 0.08, 0.12, 14), sil, 0.42, 0.6, 0.12); bx(g, 0.34, 0.24, 0.06, sil, -0.4, 0.2, 0.37, { r: 0.02 }); bx(g, 0.18, 0.12, 0.02, '#8ad8ff', -0.4, 0.2, 0.41, { r: 0 });
  // flash bulb unit on the side (lights up when it fires)
  const fl = new THREE.Group(); g.add(fl); fl.position.set(-0.85, 0.5, 0.05); bx(fl, 0.12, 0.6, 0.12, sil, 0, -0.1, 0, { r: 0.02 }); const ref = M(fl, new THREE.CylinderGeometry(0.34, 0.12, 0.24, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#e8e8f0', metalness: 0.9, roughness: 0.15, side: THREE.DoubleSide }), 0, 0.32, 0.12); ref.rotation.x = Math.PI / 2;
  const bulb = M(fl, new THREE.SphereGeometry(0.12, 14, 10), new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#fff4d0', emissiveIntensity: 0 }), 0, 0.32, 0.16); g.userData.bulb = bulb; g.userData.flash = k => { bulb.material.emissiveIntensity = 6 * k; };
  if (o.strap !== false) { const st = M(g, new THREE.TorusGeometry(0.62, 0.045, 8, 32, Math.PI), brn, 0, 0.4, -0.05); st.rotation.z = 0; st.name = 'alca'; g.userData.strapTop = V(0, 1.02, -0.05); }
  return g; }
// tripod with the old camera on top (camera height ~4.4 = an adult's eye level). origin = floor centre
export function tripodCam() { const g = new THREE.Group(); g.name = 'tripe'; const wd = mat('#8a5a2a', { rough: 0.6 }), sil = mat('#a8a8b0', { metal: 0.8, rough: 0.3 });
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.5; const L = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 4.3, 8), wd); L.position.set(Math.sin(a) * 0.75, 1.95, Math.cos(a) * 0.75); L.rotation.set(Math.cos(a) * 0.19, 0, -Math.sin(a) * 0.19); L.castShadow = true; g.add(L); }
  M(g, new THREE.CylinderGeometry(0.28, 0.3, 0.25, 16), sil, 0, 4.0, 0); const cam = oldCamera({ strap: false }); cam.position.set(0, 4.55, 0); g.add(cam); g.userData.cam = cam; return g; }
// armchair (grandpa's): wingback, plaid cushion; seat top at y 1.3, faces +z. origin = floor centre
export function armchair(col = '#8a3a2a') { const g = new THREE.Group(); g.name = 'poltrona'; const c = mat(col, { rough: 0.85 });
  bx(g, 3.2, 1.1, 2.8, c, 0, 0.7, 0, { r: 0.25 }); bx(g, 3.2, 3.2, 0.7, c, 0, 2.2, -1.05, { r: 0.3 }); for (const sx of [-1, 1]) bx(g, 0.6, 1.0, 2.6, c, sx * 1.45, 1.6, 0.05, { r: 0.25 }); bx(g, 2.2, 0.36, 2.0, mat('#e8c060', { rough: 0.9 }), 0, 1.36, 0.2, { r: 0.15 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(g, 0.3, 0.3, 0.3, '#4a2a12', sx * 1.3, 0.15, sz * 1.1, { r: 0.05 }); g.userData.seat = 1.54; return g; }
export function pottedPlant(h = 4, col = '#3ab04a', pot = '#e8743a') { const g = new THREE.Group(); g.name = 'planta'; M(g, new THREE.CylinderGeometry(0.8, 0.6, 1.3, 20), pot, 0, 0.65, 0);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.35 + (i % 3) * 0.25; const l = M(g, new THREE.SphereGeometry(0.75 - (i % 3) * 0.1, 12, 8), mat(i % 2 ? col : '#2a9a3a', { rough: 0.8 }), Math.cos(a) * r, 1.6 + (i / 9) * (h - 2), Math.sin(a) * r); l.scale.set(1, 1.3, 1); } return g; }
export function floorLamp(on = true) { const g = new THREE.Group(); g.name = 'abajur'; M(g, new THREE.CylinderGeometry(0.6, 0.7, 0.15, 18), '#3a2a1a', 0, 0.08, 0); M(g, new THREE.CylinderGeometry(0.07, 0.07, 5.4, 8), '#3a2a1a', 0, 2.8, 0);
  const sh = M(g, new THREE.CylinderGeometry(0.75, 1.1, 1.2, 22, 1, true), new THREE.MeshStandardMaterial({ color: '#f6d890', emissive: '#ffcf70', emissiveIntensity: on ? 0.9 : 0, side: THREE.DoubleSide, roughness: 0.8 }), 0, 5.6, 0); sh.castShadow = false; return g; }
// low coffee table
export function coffeeTable(col = '#a86a3a') { const g = new THREE.Group(); g.name = 'mesinha'; bx(g, 4.2, 0.25, 2.4, col, 0, 1.3, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(g, 0.22, 1.2, 0.22, '#5a3a1a', sx * 1.8, 0.6, sz * 0.95); bx(g, 3.8, 0.12, 2.0, '#d8b080', 0, 0.45, 0); g.userData.top = 1.42; return g; }
// little vase with flowers (on furniture)
export function vase(cols = ['#ff5a8a', '#f4c03a', '#ffffff']) { const g = new THREE.Group(); g.name = 'vaso'; M(g, new THREE.CylinderGeometry(0.28, 0.2, 0.8, 16), '#2a8ad8', 0, 0.4, 0);
  for (let i = 0; i < 7; i++) { const a = i * 2.4, r = 0.18; M(g, new THREE.CylinderGeometry(0.02, 0.02, 0.9, 4), '#2a8a3a', Math.cos(a) * r * 0.5, 1.1, Math.sin(a) * r * 0.5); M(g, new THREE.SphereGeometry(0.17, 10, 8), cols[i % cols.length], Math.cos(a) * r, 1.55 + (i % 3) * 0.08, Math.sin(a) * r); } return g; }
