// EP09 "Os monstros" — props: tall kid bed WITH a real gap underneath (monster space), pullable blanket, bedside lamp (switchable light),
// retro radio with glowing dial, ceiling fan (spinning blades), curtains (a panel that swings when Gorvo jumps out), the CONTRACT
// (tears in two halves), fear-coin jar, banknote fan, balloons, lightning bolt, mom's headscarf (for the impression).
import * as THREE from 'three';
import { mat, bx, obst, canvasTex, textTex, SC, TEX } from './kit.js';
import { plast, taperTube } from './monsters.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (p, geo, m, x = 0, y = 0, z = 0) => { const me = new THREE.Mesh(geo, typeof m === 'string' ? plast(m) : m); me.position.set(x, y, z); me.castShadow = me.receiveShadow = true; p.add(me); return me; };
const dyn = g => { g.traverse(o => { o.userData.dyn = true; }); return g; };
// ---------------- tall bed: legs 2.4 high (clear gap under it), frame, mattress top 3.25, headboard, pillow, BLANKET (separate, can be pulled) ----------------
export const BED = { legH: 2.4, top: 3.25, W: 4.6, L: 7.2 };
export function tallBed(p, s, x, z, ry = 0, o = {}) { const g = new THREE.Group(); p.add(g); g.position.set(x, 0, z); g.rotation.y = ry; const W = BED.W, L = BED.L, wood = o.wood || '#8a5a3a', H = BED.legH;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const lg = bx(g, 0.42, H, 0.42, wood, sx * (W / 2 - 0.25), H / 2, sz * (L / 2 - 0.25), { r: 0.08 }); if (s) obst(s, lg, 'pe-cama'); }
  const fr = bx(g, W, 0.45, L - 0.9, wood, 0, H + 0.2, 0, { r: 0.08 }); const mt = bx(g, W - 0.25, 0.6, L - 0.8, '#f8f4ec', 0, H + 0.7, -0.05, { r: 0.22 });
  const hb = bx(g, W + 0.3, 4.6, 0.4, wood, 0, H + 1.3, -L / 2, { r: 0.18 }); for (const sx of [-1, 1]) bx(g, 0.5, 0.5, 0.5, shade(wood), sx * (W / 2 + 0.05), H + 3.65, -L / 2, { r: 0.2 }); const fb = bx(g, W + 0.3, 1.6, 0.35, wood, 0, H + 0.5, L / 2, { r: 0.12 });
  const pil = bx(g, W * 0.68, 0.48, 1.2, '#ffffff', 0, BED.top + 0.25, -L / 2 + 1.0, { r: 0.22 }); if (s) { obst(s, fr, 'cama'); obst(s, mt, 'colchao'); obst(s, hb, 'cabeceira'); obst(s, fb, 'pe-cama'); }
  const bt = canvasTex(256, 256, (q, w, h) => { q.fillStyle = o.quilt || '#3a6ae8'; q.fillRect(0, 0, w, h); q.fillStyle = '#ffd23a'; for (let i = 0; i < 18; i++) { const cx = (i * 53) % w, cy = (i * 97) % h; q.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 - Math.PI / 2, r = k % 2 ? 7 : 16; q.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } q.fill(); } }, [2, 2]);
  const blanket = new THREE.Group(); g.add(blanket); blanket.position.set(0, BED.top + 0.04, 0.9); const bm = bx(blanket, W + 0.15, 0.22, L * 0.66, new THREE.MeshStandardMaterial({ map: bt, roughness: 0.85 }), 0, 0, 0, { r: 0.1 }); bx(blanket, W + 0.12, 0.26, 0.55, '#ffffff', 0, 0.02, -L * 0.33, { r: 0.1 });
  for (const sx of [-1, 1]) { const fold = bx(blanket, 0.2, 0.9, L * 0.66, new THREE.MeshStandardMaterial({ map: bt, roughness: 0.85 }), sx * (W / 2 + 0.16), -0.42, 0, { r: 0.08 }); }
  blanket.traverse(m => { m.userData.dyn = true; }); g.userData = { blanket, W, L, top: BED.top, legH: H }; return g; }
const shade = (hex, k = 0.8) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
// ---------------- bedside lamp with a real light ----------------
export function bedLamp(p, x, y, z) { const g = new THREE.Group(); p.add(g); g.position.set(x, y, z); M(g, new THREE.CylinderGeometry(0.35, 0.45, 0.15, 20), '#f4c03a', 0, 0.08, 0); M(g, new THREE.CylinderGeometry(0.07, 0.07, 1.1, 10), '#f4c03a', 0, 0.65, 0);
  const sm = new THREE.MeshStandardMaterial({ color: '#ffe8a8', emissive: '#ffcf70', emissiveIntensity: 0.9, side: THREE.DoubleSide, roughness: 0.6 }); const sh = M(g, new THREE.CylinderGeometry(0.45, 0.7, 0.8, 24, 1, true), sm, 0, 1.35, 0); sh.castShadow = false;
  const L = new THREE.PointLight('#ffc878', 38, 16, 1.4); L.position.set(0, 1.2, 0.25); L.castShadow = true; L.shadow.bias = -0.002; L.shadow.normalBias = 0.05; L.shadow.mapSize.set(1024, 1024); g.add(L);
  g.set = k => { L.intensity = 38 * k; sm.emissiveIntensity = 0.1 + 0.8 * k; }; g.light = L; return g; }
// ---------------- retro radio: wood box, speaker grille, glowing dial, antenna ----------------
export function radio(p, x, y, z, ry = 0) { const g = new THREE.Group(); p.add(g); g.position.set(x, y, z); g.rotation.y = ry; bx(g, 1.5, 0.95, 0.7, '#c8743a', 0, 0.48, 0, { r: 0.14 });
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshStandardMaterial({ map: canvasTex(64, 64, (q, w, h) => { q.fillStyle = '#3a2a1a'; q.fillRect(0, 0, w, h); q.fillStyle = '#e8c890'; for (let yy = 4; yy < h; yy += 8) for (let xx = 4; xx < w; xx += 8) { q.beginPath(); q.arc(xx, yy, 2, 0, 7); q.fill(); } }) })); gr.position.set(-0.32, 0.5, 0.356); g.add(gr);
  const dm = new THREE.MeshStandardMaterial({ color: '#ffe090', emissive: '#ffb030', emissiveIntensity: 1.2 }); const dial = M(g, new THREE.BoxGeometry(0.5, 0.22, 0.04), dm, 0.38, 0.62, 0.35); dial.castShadow = false; for (const kx of [0.22, 0.54]) { const k = M(g, new THREE.CylinderGeometry(0.08, 0.08, 0.08, 14), '#3a2a1a', kx, 0.3, 0.38); k.rotation.x = Math.PI / 2; }
  const an = M(g, new THREE.CylinderGeometry(0.02, 0.02, 1.3, 6), '#c8c8d0', 0.55, 1.4, -0.15); an.rotation.z = -0.35; const L = new THREE.PointLight('#ffb050', 3, 3, 1.6); L.position.set(0.38, 0.62, 0.6); g.add(L); g.set = k => { dm.emissiveIntensity = 0.2 + 1.0 * k; L.intensity = 3 * k; }; return g; }
// ---------------- ceiling fan ----------------
export function ceilingFan(p, x, y, z) { const g = new THREE.Group(); p.add(g); g.position.set(x, y, z); M(g, new THREE.CylinderGeometry(0.06, 0.06, 1.0, 8), '#e8e8ee', 0, -0.5, 0); M(g, new THREE.CylinderGeometry(0.45, 0.35, 0.4, 20), '#e8e8ee', 0, -1.1, 0);
  const rot = new THREE.Group(); g.add(rot); rot.position.y = -1.2; for (let i = 0; i < 4; i++) { const b = bx(rot, 2.6, 0.06, 0.6, '#b07a4a', 1.5, 0, 0, { r: 0.03 }); b.position.set(Math.cos(i * Math.PI / 2) * 1.5, 0, Math.sin(i * Math.PI / 2) * 1.5); b.rotation.y = -i * Math.PI / 2; b.rotation.x = 0.12; }
  const bulb = M(g, new THREE.SphereGeometry(0.3, 16, 12), new THREE.MeshStandardMaterial({ color: '#fff4d0', emissive: '#fff0c0', emissiveIntensity: 1.0 }), 0, -1.45, 0); g.spin = a => { rot.rotation.y = a; }; g.bulb = bulb; return dyn(g); }
// ---------------- curtains (two panels with folds on a rod); panel R can swing open (pivot at the rod end) ----------------
export function curtains(p, x, y, z, ry, w = 5.4, h = 6.0, col = '#e84a6a') { const g = new THREE.Group(); p.add(g); g.position.set(x, y, z); g.rotation.y = ry; const rod = M(g, new THREE.CylinderGeometry(0.07, 0.07, w + 1.2, 10), '#c8a040', 0, h / 2 + 0.1, 0); rod.rotation.z = Math.PI / 2;
  const cm = new THREE.MeshStandardMaterial({ color: col, roughness: 0.85, side: THREE.DoubleSide }); const panels = [];
  for (const s of [-1, 1]) { const pv = new THREE.Group(); g.add(pv); pv.position.set(s * (w / 2 + 0.5), 0, 0); const pw = w * 0.42; const geo = new THREE.PlaneGeometry(pw, h, 24, 1); const pos = geo.attributes.position; for (let i = 0; i < pos.count; i++) pos.setZ(i, 0.16 * Math.sin(pos.getX(i) / pw * Math.PI * 7)); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, cm); m.position.set(-s * pw / 2, 0, 0); m.castShadow = true; pv.add(m); panels.push(pv); }
  g.panels = panels; return dyn(g); }
// ---------------- the CONTRACT (paper with seal) — two halves that can split ----------------
export function contract() { const g = new THREE.Group(); g.name = 'contrato'; const t = textTex(['CONTRATO', '~~~~~~~', '~~~~~~~', '~~~~~'], { bg: '#fff8e4', color: '#2a1a10', w: 512, h: 700, size: 0.42 });
  const halves = []; for (const s of [-1, 1]) { const h = new THREE.Group(); g.add(h); const geo = new THREE.PlaneGeometry(0.75, 2.0); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, s < 0 ? uv.getX(i) * 0.5 : 0.5 + uv.getX(i) * 0.5);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.8 })); m.position.x = s * 0.375; h.add(m); halves.push(h); }
  const seal = new THREE.Mesh(new THREE.CircleGeometry(0.18, 20), new THREE.MeshStandardMaterial({ color: '#c81e1e', side: THREE.DoubleSide })); seal.position.set(0.4, -0.7, 0.01); halves[1].add(seal);
  g.tear = k => { halves[0].position.set(-0.35 * k, -0.15 * k, 0); halves[0].rotation.z = 0.5 * k; halves[1].position.set(0.35 * k, 0.1 * k, 0); halves[1].rotation.z = -0.45 * k; }; g.tear(0); return dyn(g); }
// ---------------- fear-coin (glowing purple-gold coin) ----------------
export function fearCoin() { const g = new THREE.Group(); const c = M(g, new THREE.CylinderGeometry(0.28, 0.28, 0.07, 24), plast('#ffcc2a', { metal: 0.8, rough: 0.2, em: '#b05aff', ei: 0.25 })); c.rotation.x = Math.PI / 2; const st = M(g, new THREE.CylinderGeometry(0.15, 0.15, 0.08, 5), plast('#b05aff', { em: '#b05aff', ei: 0.6 })); st.rotation.x = Math.PI / 2; return dyn(g); }
// ---------------- banknote fan ----------------
export function cashFan(n = 7) { const g = new THREE.Group(); g.name = 'dinheiro'; const t = canvasTex(128, 64, (q, w, h) => { q.fillStyle = '#5ac86a'; q.fillRect(0, 0, w, h); q.strokeStyle = '#2a8a3a'; q.lineWidth = 5; q.strokeRect(5, 5, w - 10, h - 10); q.fillStyle = '#2a8a3a'; q.font = 'bold 40px sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('$', w / 2, h / 2 + 2); });
  for (let i = 0; i < n; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.5), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide })); const a = (i - (n - 1) / 2) * 0.22; b.position.set(Math.sin(a) * 0.45, Math.cos(a) * 0.45, i * 0.006); b.rotation.z = -a; g.add(b); } return dyn(g); }
// ---------------- balloon ----------------
export function balloon(col) { const g = new THREE.Group(); const b = M(g, new THREE.SphereGeometry(0.6, 24, 18), plast(col, { rough: 0.2, cc: 1 }), 0, 2.6, 0); b.scale.set(1, 1.2, 1); M(g, new THREE.ConeGeometry(0.1, 0.16, 8), plast(col), 0, 1.84, 0); const s = M(g, new THREE.CylinderGeometry(0.012, 0.012, 1.8, 4), '#f4f4f4', 0, 0.9, 0); return g; }
// ---------------- lightning bolt (thunder voice) ----------------
export function bolt() { const sh = new THREE.Shape(); sh.moveTo(0, 1); sh.lineTo(0.35, 1); sh.lineTo(0.12, 0.45); sh.lineTo(0.42, 0.45); sh.lineTo(-0.2, -0.6); sh.lineTo(0.02, 0.1); sh.lineTo(-0.25, 0.1); sh.closePath();
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }), new THREE.MeshBasicMaterial({ color: '#fff06a', toneMapped: false, transparent: true })); const g = new THREE.Group(); g.add(m); return dyn(g); }
// ---------------- headscarf (Gorvo imitating mom): knotted kerchief on top of the head ----------------
export function scarf(col = '#ff6aa8') { const g = new THREE.Group(); const m = M(g, new THREE.SphereGeometry(1.0, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.45), plast(col, { side: THREE.DoubleSide })); m.scale.set(1.3, 0.85, 1.15);
  for (let i = 0; i < 12; i++) { const d = M(g, new THREE.SphereGeometry(0.08, 8, 6), plast('#ffffff'), Math.cos(i * 0.55) * 0.9, 0.55 + 0.25 * Math.sin(i * 1.3), Math.sin(i * 0.55) * 0.75); }
  const k = M(g, new THREE.SphereGeometry(0.2, 12, 8), plast(col), 0, 0.1, -1.1); for (const s of [-1, 1]) { const t = M(g, new THREE.ConeGeometry(0.16, 0.6, 8), plast(col), s * 0.2, -0.15, -1.2); t.rotation.set(-0.6, 0, s * 0.5); } return dyn(g); }
