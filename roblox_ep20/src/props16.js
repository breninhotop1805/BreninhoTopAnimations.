// EP16 "A gravidade desliga" — props: dentures + tagged box, dog Pipoca (pivoting legs, removable collar + leash), cage, GRAVITY lever panel,
// feather, bathroom scale, seat belts, giant water bubbles, balloon bunch, kites, caps, cars in colours, "lost things" (loot) pool.
import * as THREE from 'three';
import { bx, mat, canvasTex, textTex, WORLD_FONT } from './kit.js';
import { dog as dog15, car as car15, calendar, soccerBall, suitcase } from './props15.js';
import { balloonD } from './props13.js';
import { kite } from './props8.js';
import { cap } from './props4.js';
import { podium } from './props3.js';
import { loaf } from './props7.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (g, geo, m, x = 0, y = 0, z = 0) => { const me = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m); me.position.set(x, y, z); me.castShadow = true; g.add(me); return me; };
const dyn = g => { g.traverse(o => { o.userData.dyn = true; }); return g; };

// ---------------- dentures (≈0.62 wide: a hand-size object). origin = centre, front of the teeth toward +z
export function dentures() { const g = new THREE.Group(); g.name = 'dentadura'; const gum = mat('#f07a92', { rough: 0.3 }), tooth = mat('#fbfbf2', { rough: 0.15 });
  for (const sgn of [1, -1]) { const arch = new THREE.Group(); arch.position.y = sgn * 0.1; g.add(arch);
    const gm = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.07, 10, 28, Math.PI), gum); gm.rotation.x = Math.PI / 2; gm.scale.set(1, 1.25, 1); gm.position.y = sgn * 0.04; gm.castShadow = true; arch.add(gm);
    const pal = new THREE.Mesh(new THREE.CircleGeometry(0.27, 24, 0, Math.PI), gum); pal.rotation.x = -sgn * Math.PI / 2; pal.position.y = sgn * 0.075; arch.add(pal);
    for (let i = 0; i < 12; i++) { const a = Math.PI * (i + 0.5) / 12; const t = bx(arch, 0.085, 0.12, 0.07, tooth, Math.cos(a) * 0.275, -sgn * 0.045, Math.sin(a) * 0.275, { r: 0.025 }); t.rotation.y = Math.PI / 2 - a; } }
  g.userData.jaw = g.children[1]; return dyn(g); }
// ---------------- the little box with the tag (origin = box bottom centre); lid hinged at the back, open
export function tagBox() { const g = new THREE.Group(); g.name = 'caixinha'; const wood = mat('#6a3a8a', { rough: 0.5 }), vel = mat('#c8203a', { rough: 0.9 });
  bx(g, 1.3, 0.12, 1.0, wood, 0, 0.06, 0, { r: 0.02 }); for (const sx of [-1, 1]) bx(g, 0.1, 0.6, 1.0, wood, sx * 0.6, 0.3, 0, { r: 0.02 }); for (const sz of [-1, 1]) bx(g, 1.3, 0.6, 0.1, wood, 0, 0.3, sz * 0.45, { r: 0.02 });
  bx(g, 1.1, 0.1, 0.8, vel, 0, 0.17, 0, { r: 0.02 }); const lid = new THREE.Group(); lid.position.set(0, 0.6, -0.5); g.add(lid); bx(lid, 1.3, 0.1, 1.0, wood, 0, 0.05, 0.5, { r: 0.02 }); bx(lid, 1.1, 0.04, 0.8, vel, 0, -0.02, 0.5, { r: 0 }); lid.rotation.x = -1.9; g.userData.lid = lid;
  const tag = new THREE.Group(); tag.position.set(0.66, 0.5, 0.3); g.add(tag); const tx = textTex(['SEU WILSON', '1998'], { w: 256, h: 160, bg: '#f6ecc8', color: '#3a2412', size: 0.36 });
  const tm = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.39), new THREE.MeshStandardMaterial({ map: tx, side: THREE.DoubleSide, roughness: 0.9 })); tm.position.set(0.32, -0.3, 0); tm.rotation.y = -0.25; tag.add(tm); const st = M(tag, new THREE.CylinderGeometry(0.01, 0.01, 0.32, 4), '#d8c8a0', 0.12, -0.08, 0); st.rotation.z = 1.0;
  const hole = M(tm, new THREE.CircleGeometry(0.03, 10), '#3a2412', -0.24, 0.13, 0.002); hole.castShadow = false; g.userData.tag = tag;
  const dt = dentures(); dt.scale.setScalar(0.95); dt.position.set(0, 0.42, 0.02); dt.rotation.x = -0.15; g.add(dt); g.userData.dent = dt; return dyn(g); }
// ---------------- Pipoca: dog15 with leg pivots (paddling), the collar as its own mesh (it slips), tail/head handles
export function pipoca() { const g = dog15(); g.name = 'pipoca'; const legs = []; const kids = [...g.children];
  const caps = kids.filter(o => o.isMesh && o.geometry.type === 'CapsuleGeometry'), paws = kids.filter(o => o.isMesh && o.geometry.type === 'SphereGeometry');
  for (const lg of caps) { const pv = new THREE.Group(); pv.position.set(lg.position.x, 1.15, lg.position.z); g.add(pv); lg.position.set(0, lg.position.y - 1.15, 0); pv.add(lg); const pw = paws.find(p => Math.abs(p.position.x - 0.06 - (pv.position.x)) < 0.01 && Math.abs(p.position.z - pv.position.z) < 0.01); if (pw) { pw.position.set(0.06, pw.position.y - 1.15, 0); pv.add(pw); } legs.push(pv); }
  let collar = null; g.userData.body.traverse(o => { if (o.isMesh && o.geometry.type === 'TorusGeometry') collar = o; }); g.userData.legs = legs; g.userData.collar = collar;
  const tongue = g.userData.hd.children.find(o => o.isMesh && o.material.color && o.material.color.getHexString() === 'e85a6a'); g.userData.tongue = tongue; return dyn(g); }
// ---------------- the loose collar + leash (a tube redrawn every frame from the hand to the collar)
export function leash() { const g = new THREE.Group(); g.name = 'coleira'; const col = M(g, new THREE.TorusGeometry(0.5, 0.09, 8, 20), '#e8283a'); M(col, new THREE.CylinderGeometry(0.14, 0.14, 0.05, 12), mat('#f4c03a', { metal: 0.6, rough: 0.3 }), 0, -0.55, 0.05).rotation.x = Math.PI / 2;
  g.userData.collar = col; const lm = mat('#2a62d8', { rough: 0.6 }); let tube = null;
  g.userData.set = (a, b, sag = 0.6) => { const m = a.clone().lerp(b, 0.5); m.y -= sag; const cv = new THREE.QuadraticBezierCurve3(a, m, b); if (tube) { tube.geometry.dispose(); tube.removeFromParent(); } tube = new THREE.Mesh(new THREE.TubeGeometry(cv, 20, 0.05, 6), lm); tube.castShadow = true; tube.userData.dyn = true; g.add(tube); };
  return dyn(g); }
// ---------------- cage (r 2.0, h 3.2) with a door (3 bars) on +z, hinge at the left edge of the door
export function cage() { const g = new THREE.Group(); g.name = 'gaiola'; const gold = mat('#d8b040', { metal: 0.7, rough: 0.3 }); const R = 2.0, H = 3.2;
  M(g, new THREE.CylinderGeometry(R + 0.15, R + 0.2, 0.3, 28), mat('#7a3a1a', { rough: 0.6 }), 0, 0.15, 0); M(g, new THREE.TorusGeometry(R, 0.06, 6, 32), gold, 0, H, 0).rotation.x = Math.PI / 2; M(g, new THREE.TorusGeometry(R, 0.06, 6, 32), gold, 0, 1.6, 0).rotation.x = Math.PI / 2;
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI; const ar = M(g, new THREE.TorusGeometry(R, 0.05, 6, 20, Math.PI), gold, 0, H, 0); ar.rotation.y = a; ar.scale.y = 0.6; }
  M(g, new THREE.TorusGeometry(0.35, 0.07, 8, 16), gold, 0, H + R * 0.6 + 0.3, 0);
  const nb = 26; for (let i = 0; i < nb; i++) { const a = i / nb * Math.PI * 2; const ang = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(ang - Math.PI / 2) < 0.42) continue; M(g, new THREE.CylinderGeometry(0.045, 0.045, H - 0.3, 6), gold, Math.cos(a) * R, 0.15 + (H - 0.3) / 2 + 0.15, Math.sin(a) * R); }
  const hinge = new THREE.Group(); const a0 = Math.PI / 2 + 0.42; hinge.position.set(Math.cos(a0) * R, 0, Math.sin(a0) * R); g.add(hinge); const dw = 2 * R * Math.sin(0.42);
  for (let k = 0; k < 4; k++) M(hinge, new THREE.CylinderGeometry(0.045, 0.045, H - 0.4, 6), gold, (k + 0.5) / 4 * dw, 0.2 + (H - 0.4) / 2 + 0.1, 0); for (const y of [0.45, H - 0.25]) M(hinge, new THREE.BoxGeometry(dw, 0.08, 0.08), gold, dw / 2, y, 0);
  M(hinge, new THREE.SphereGeometry(0.1, 10, 8), mat('#f4c03a', { metal: 0.6 }), dw - 0.1, 1.7, 0.1); g.userData.door = hinge; g.userData.setDoor = k => { hinge.rotation.y = 1.9 * k; }; return dyn(g); }
// ---------------- GRAVITY lever panel (origin = panel back centre on the wall, front +z). set(k): 0 = ON (up), 1 = OFF (down)
export function leverPanel() { const g = new THREE.Group(); g.name = 'alavanca'; bx(g, 3.2, 4.6, 0.5, '#3a3d48', 0, 0, 0.25, { r: 0.08 });
  const stripe = canvasTex(256, 32, (q, w, h) => { for (let i = 0; i < 16; i++) { q.fillStyle = i % 2 ? '#1a1a1a' : '#f4c03a'; q.beginPath(); q.moveTo(i * 20 - 10, h); q.lineTo(i * 20 + 6, 0); q.lineTo(i * 20 + 22, 0); q.lineTo(i * 20 + 6, h); q.fill(); } });
  for (const [w, h, x, y] of [[3.2, 0.26, 0, 2.17], [3.2, 0.26, 0, -2.17]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: stripe })); m.position.set(x, y, 0.51); g.add(m); }
  const lab = (t, col, y, s = 0.42, w = 2.8) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.62), new THREE.MeshStandardMaterial({ map: textTex([t], { w: 512, h: 112, bg: '#2a2c34', color: col, size: s * 1.5 }), emissive: '#ffffff', emissiveIntensity: 0.05 })); m.position.set(0, y, 0.51); g.add(m); return m; };
  lab('GRAVIDADE', '#ffffff', 1.62, 0.5); const on = lab('ON', '#3ae86a', 0.85, 0.55, 1.1), off = lab('OFF', '#ff3a3a', -1.6, 0.55, 1.1); on.position.x = 0.85; off.position.x = 0.85;
  const slot = bx(g, 0.34, 2.6, 0.1, '#111216', -0.45, -0.35, 0.52, { r: 0.03 }); slot.castShadow = false;
  const piv = new THREE.Group(); piv.position.set(-0.45, -0.35, 0.6); g.add(piv); const rod = M(piv, new THREE.CylinderGeometry(0.11, 0.11, 1.7, 12), mat('#c8c8d0', { metal: 0.8, rough: 0.3 }), 0, 0, 0.85); rod.rotation.x = Math.PI / 2;
  const knob = M(piv, new THREE.SphereGeometry(0.34, 18, 14), mat('#e8202a', { rough: 0.25, cc: 1 }), 0, 0, 1.75); M(piv, new THREE.CylinderGeometry(0.3, 0.3, 0.25, 16), mat('#5a5d68', { metal: 0.6 }), 0, 0, 0.1).rotation.x = Math.PI / 2;
  const lampOn = M(g, new THREE.SphereGeometry(0.2, 14, 10), new THREE.MeshStandardMaterial({ color: '#3ae86a', emissive: '#3ae86a', emissiveIntensity: 1.5 }), 1.55, 0.85, 0.55), lampOff = M(g, new THREE.SphereGeometry(0.2, 14, 10), new THREE.MeshStandardMaterial({ color: '#ff2a2a', emissive: '#ff2a2a', emissiveIntensity: 0 }), 1.55, -1.6, 0.55);
  g.userData.knob = knob; g.userData.set = k => { piv.rotation.x = -0.75 + 1.5 * k; lampOn.material.emissiveIntensity = 1.6 * (1 - k); lampOff.material.emissiveIntensity = 2.0 * k; lampOn.material.color.set(k < 0.5 ? '#3ae86a' : '#1a4a2a'); lampOff.material.color.set(k > 0.5 ? '#ff2a2a' : '#4a1a1a'); };
  g.userData.knobW = () => knob.getWorldPosition(V(0, 0, 0)); g.userData.set(0); return dyn(g); }
// ---------------- feather (origin = quill tip, feather along +y, ~1.3 long)
export function feather() { const g = new THREE.Group(); g.name = 'pena'; const sh = new THREE.Shape(); sh.moveTo(0, 0.18); sh.bezierCurveTo(0.34, 0.4, 0.3, 1.05, 0, 1.32); sh.bezierCurveTo(-0.26, 1.0, -0.3, 0.42, 0, 0.18);
  const tx = canvasTex(128, 256, (q, w, h) => { const gr = q.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, '#d8e4f4'); gr.addColorStop(1, '#ffffff'); q.fillStyle = gr; q.fillRect(0, 0, w, h); q.strokeStyle = 'rgba(140,160,200,0.55)'; q.lineWidth = 2; for (let y = 20; y < h; y += 9) { q.beginPath(); q.moveTo(w / 2, y); q.lineTo(4, y - 22); q.moveTo(w / 2, y); q.lineTo(w - 4, y - 22); q.stroke(); } });
  const geo = new THREE.ShapeGeometry(sh, 18); const uv = geo.attributes.uv, p = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + 0.35) / 0.7, p.getY(i) / 1.35);
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.12 * Math.sin(p.getY(i) * 2.2) - 0.18 * p.getX(i) * p.getX(i)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tx, side: THREE.DoubleSide, roughness: 0.9 })); m.castShadow = true; g.add(m); const q = M(g, new THREE.CylinderGeometry(0.018, 0.012, 1.3, 6), '#c8c0b0', 0, 0.66, 0.02); q.castShadow = false; return dyn(g); }
// ---------------- bathroom scale (2.3 x 0.3 x 2.3) with a round dial on the front; set(v) = needle 0..1 (0..100 kg)
export function bathScale() { const g = new THREE.Group(); g.name = 'balanca'; bx(g, 2.3, 0.3, 2.3, '#f4f4f8', 0, 0.15, 0, { r: 0.12 }); bx(g, 1.9, 0.04, 1.1, '#3a8ad8', 0, 0.31, -0.3, { r: 0.04 });
  const dial = canvasTex(256, 256, (q, w, h) => { q.fillStyle = '#fbfbf6'; q.beginPath(); q.arc(128, 128, 124, 0, 7); q.fill(); q.lineWidth = 8; q.strokeStyle = '#2a2a3a'; q.stroke(); q.fillStyle = '#2a2a3a'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = `900 26px ${WORLD_FONT}`;
    for (let i = 0; i <= 10; i++) { const a = -Math.PI * 0.75 + i / 10 * Math.PI * 1.5 - Math.PI / 2; q.save(); q.translate(128, 128); q.rotate(a + Math.PI / 2); q.fillRect(-2, -118, 4, i % 5 ? 14 : 24); q.restore(); if (i % 5 === 0) q.fillText(String(i * 10), 128 + Math.cos(a) * 82, 128 + Math.sin(a) * 82); } q.fillStyle = '#e8283a'; q.font = `900 22px ${WORLD_FONT}`; q.fillText('kg', 128, 176); });
  const d = new THREE.Mesh(new THREE.CircleGeometry(0.42, 36), new THREE.MeshStandardMaterial({ map: dial, roughness: 0.3 })); d.rotation.x = -Math.PI / 2; d.position.set(0, 0.315, 0.7); g.add(d);
  const rim = M(g, new THREE.TorusGeometry(0.43, 0.035, 8, 30), mat('#c8c8d0', { metal: 0.7 }), 0, 0.32, 0.7); rim.rotation.x = Math.PI / 2;
  const nd = new THREE.Group(); nd.position.set(0, 0.33, 0.7); g.add(nd); const n = M(nd, new THREE.BoxGeometry(0.03, 0.01, 0.36), mat('#e8283a', { em: '#e8283a', ei: 0.3 }), 0, 0, -0.16); n.castShadow = false;
  g.userData.set = v => { nd.rotation.y = Math.PI * 0.75 - v * Math.PI * 1.5; }; g.userData.set(0); g.userData.dial = () => d.getWorldPosition(V(0, 0, 0)); return dyn(g); }
// ---------------- seat belt across a seated lap: a band (w 1.7) + metal buckle (origin = buckle). open(k) = the right half swings away
export function belt(col = '#2a2a34') { const g = new THREE.Group(); g.name = 'cinto'; const bm = mat(col, { rough: 0.8 }); const L = new THREE.Group(), R = new THREE.Group(); g.add(L, R);
  bx(L, 0.85, 0.06, 0.26, bm, -0.45, 0, 0, { r: 0.02 }); bx(R, 0.85, 0.06, 0.26, bm, 0.45, 0, 0, { r: 0.02 }); bx(L, 0.2, 0.1, 0.34, mat('#d8d8e0', { metal: 0.8, rough: 0.25 }), -0.05, 0.02, 0, { r: 0.03 }); bx(R, 0.24, 0.13, 0.36, mat('#e8283a', { rough: 0.4 }), 0.1, 0.03, 0, { r: 0.04 });
  g.userData.open = k => { R.rotation.z = -1.1 * k; R.position.x = 0.15 * k; }; return dyn(g); }
// ---------------- giant water bubble (r 1): glassy, light-blue, with a highlight
export function waterBubble() { const g = new THREE.Group(); g.name = 'bolha-agua'; const m = new THREE.MeshPhysicalMaterial({ color: '#8ad8ff', roughness: 0.05, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.5, depthWrite: false, emissive: '#3a9ad8', emissiveIntensity: 0.15 });
  const s = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 22), m); g.add(s); const hl = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75 })); hl.position.set(-0.42, 0.5, 0.62); hl.scale.set(1.2, 0.7, 0.4); g.add(hl); return dyn(g); }
// ---------------- balloon bunch: n balloons on strings converging at the origin (the hand); along +y
export function bunch(n = 7) { const g = new THREE.Group(); g.name = 'cacho-baloes'; const cols = ['#e8283a', '#f4c03a', '#2a8ad8', '#3ab04a', '#ff5ab0', '#b84ae8', '#ff8a2a', '#2ad0c0']; const bs = [];
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + 0.3, r = i === 0 ? 0 : 1.05 + 0.25 * (i % 2); const top = V(Math.cos(a) * r, 5.0 + (i % 3) * 0.6 + (i ? 0 : 1.0), Math.sin(a) * r);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.78, 24, 18), new THREE.MeshPhysicalMaterial({ color: cols[i % 8], roughness: 0.18, clearcoat: 1 })); b.scale.set(1, 1.18, 1); b.position.copy(top); b.castShadow = true; g.add(b);
    const k = M(g, new THREE.ConeGeometry(0.11, 0.2, 8), cols[i % 8], top.x * 0.86, top.y - 0.95, top.z * 0.86); k.castShadow = false; const bot = top.clone().add(V(0, -0.95, 0)); const L = bot.length(); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, L, 4), mat('#f4f4f4')); st.position.copy(bot.clone().multiplyScalar(0.5)); st.quaternion.setFromUnitVectors(V(0, 1, 0), bot.clone().normalize()); g.add(st);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55 })); hl.position.copy(top).add(V(-0.28, 0.32, 0.6)); hl.scale.set(1, 1.6, 0.4); g.add(hl); bs.push(b); }
  g.userData.balls = bs; return dyn(g); }
// ---------------- recolourable car
export function carC(col) { const g = car15(); g.traverse(o => { if (o.isMesh && o.material.color && o.material.color.getHexString() === 'e8283a') { o.material = o.material.clone(); o.material.color.set(col); } }); return dyn(g); }
// ---------------- "lost things": small objects (all ~1–2.5 units) for the barn push-out and the rain over the city
export const TEDDY = col => { const g = new THREE.Group(); g.name = 'ursinho'; const f = mat(col, { rough: 0.9 }); M(g, new THREE.SphereGeometry(0.55, 16, 12), f, 0, 0.55, 0); M(g, new THREE.SphereGeometry(0.42, 16, 12), f, 0, 1.35, 0); for (const s of [-1, 1]) { M(g, new THREE.SphereGeometry(0.16, 10, 8), f, s * 0.3, 1.7, 0); M(g, new THREE.SphereGeometry(0.18, 10, 8), f, s * 0.5, 0.65, 0.1); M(g, new THREE.SphereGeometry(0.06, 8, 6), '#111', s * 0.14, 1.42, 0.38); } M(g, new THREE.SphereGeometry(0.14, 10, 8), mat('#f4e0c0'), 0, 1.26, 0.36); return g; };
export const SHOE = col => { const g = new THREE.Group(); g.name = 'tenis'; bx(g, 0.6, 0.18, 1.2, '#f4f4f4', 0, 0.09, 0, { r: 0.08 }); bx(g, 0.56, 0.42, 0.95, col, 0, 0.36, -0.1, { r: 0.18 }); return g; };
export const UMB = col => { const g = new THREE.Group(); g.name = 'guarda-chuva'; M(g, new THREE.ConeGeometry(1.3, 0.6, 8, 1, true), new THREE.MeshStandardMaterial({ color: col, side: THREE.DoubleSide }), 0, 1.6, 0); M(g, new THREE.CylinderGeometry(0.04, 0.04, 1.9, 6), '#3a3a3a', 0, 0.85, 0); return g; };
export const BOOK = col => { const g = new THREE.Group(); g.name = 'livro'; bx(g, 1.0, 0.25, 1.3, col, 0, 0.12, 0, { r: 0.03 }); bx(g, 0.92, 0.2, 1.24, '#fbfbf2', 0.065, 0.12, 0, { r: 0 }); return g; };
export const DUCK = () => { const g = new THREE.Group(); g.name = 'patinho'; M(g, new THREE.SphereGeometry(0.42, 14, 10), mat('#f4d02a', { rough: 0.3 }), 0, 0.38, 0).scale.set(1.2, 0.85, 1); M(g, new THREE.SphereGeometry(0.26, 14, 10), mat('#f4d02a', { rough: 0.3 }), 0.3, 0.8, 0); M(g, new THREE.ConeGeometry(0.1, 0.22, 8), '#f47a1a', 0.58, 0.78, 0).rotation.z = -Math.PI / 2; return g; };
export const LOOT_N = 44;
export function lootPool() { const cols = ['#e8283a', '#f4c03a', '#2a8ad8', '#3ab04a', '#ff5ab0', '#b84ae8', '#ff8a2a', '#2ad0c0']; const L = [];
  for (let i = 0; i < LOOT_N; i++) { const k = i % 11; const c = cols[(i * 3) % 8]; let o;
    if (k === 0) { o = balloonD(c); o.scale.setScalar(1.2); } else if (k === 1) o = kite(); else if (k === 2) { o = cap(c); o.position.y = -1; } else if (k === 3) { o = soccerBall(false); o.scale.setScalar(0.55); } else if (k === 4) o = TEDDY(['#c8843a', '#f4f0e8', '#ff8ac0'][i % 3]);
    else if (k === 5) o = SHOE(c); else if (k === 6) o = UMB(c); else if (k === 7) o = BOOK(c); else if (k === 8) o = DUCK(); else if (k === 9) { o = suitcase(c); o.scale.setScalar(0.7); } else { o = TEDDY('#8a5a3a'); o.scale.setScalar(0.8); }
    const w = new THREE.Group(); w.name = 'coisa-perdida'; w.add(o); w.userData.kind = k; L.push(dyn(w)); } return L; }

// ---------------- bakery string rail (on the table: two posts + dowel, 5.2 long along local z) ; car straps (2 yellow arches over a car, car-local) ; rope coil
export function rail() { const g = new THREE.Group(); g.name = 'varal-paes'; const w = mat('#8a5a2a', { rough: 0.7 }); for (const sz of [-2.4, 2.4]) M(g, new THREE.CylinderGeometry(0.08, 0.1, 1.7, 8), w, 0, 0.85, sz); const d = M(g, new THREE.CylinderGeometry(0.07, 0.07, 5.2, 8), w, 0, 1.65, 0); d.rotation.x = Math.PI / 2; return dyn(g); }
export function straps() { const g = new THREE.Group(); g.name = 'cintas'; const m = mat('#f4c03a', { rough: 0.6 }); for (const sx of [-1.9, 1.9]) { const cv = new THREE.CatmullRomCurve3([V(sx, 0.05, -2.3), V(sx, 2.3, -1.95), V(sx, 3.75, -1.0), V(sx, 3.8, 0), V(sx, 3.75, 1.0), V(sx, 2.3, 1.95), V(sx, 0.05, 2.3)]); const t = new THREE.Mesh(new THREE.TubeGeometry(cv, 40, 0.09, 6), m); t.scale.z = 1; t.castShadow = true; g.add(t); for (const sz of [-2.3, 2.3]) M(g, new THREE.CylinderGeometry(0.25, 0.3, 0.2, 10), '#5a5a66', sx, 0.1, sz); } return dyn(g); }
export function ropeCoil() { const g = new THREE.Group(); g.name = 'corda'; const m = mat('#c8a060', { rough: 0.9 }); for (let i = 0; i < 4; i++) { const t = M(g, new THREE.TorusGeometry(0.55 - i * 0.03, 0.07, 6, 24), m, 0, 0, i * 0.1 - 0.15); } return dyn(g); }
export function buildProps16(spr) { const P = { dent: dentures(), box: tagBox(), dog: pipoca(), leash: leash(), cage: cage(), lever: leverPanel(), feather: feather(), scale: bathScale(), bunch: bunch(7), cal: calendar(), ball: soccerBall(false),
    belts: Array.from({ length: 10 }, (_, i) => belt(['#e8283a', '#2a62d8', '#f48a1a'][i % 3])), bubbles: Array.from({ length: 9 }, waterBubble), cars: ['#e8283a', '#2a8ad8', '#f4c03a', '#3ab04a', '#b84ae8'].map(carC),
    kites: Array.from({ length: 5 }, kite), caps: ['#e8283a', '#2a62d8', '#3ab04a', '#f4c03a', '#ff5ab0', '#1a1a2a'].map(c => cap(c)), balloons: ['#e8283a', '#f4c03a', '#2a8ad8', '#3ab04a', '#ff5ab0', '#b84ae8'].map(balloonD),
    loaves: Array.from({ length: 6 }, (_, i) => loaf(i % 2 ? 'loaf' : 'baguette')), loot: lootPool(), rail: rail(), straps: straps(), rope: ropeCoil(), podium: podium(new THREE.Group(), null, 0, 0, 0) };
  P.podium.removeFromParent(); for (const k of ['rail', 'straps', 'rope', 'dent', 'box', 'dog', 'cage', 'lever', 'feather', 'scale', 'podium', 'ball', 'cal']) dyn(P[k]);
  P.strings = Array.from({ length: 6 }, () => { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1, 4), mat('#f4ecd8')); s.userData.dyn = true; return s; });
  P.reset = () => { const D = P.dog.userData; D.collar.visible = true; for (const l of D.legs) l.rotation.set(0, 0, 0); D.hd.rotation.set(0, 0, 0); D.tail.rotation.set(0, 0, 0); D.body.rotation.set(0, 0, 0);
    P.cage.userData.setDoor(0); P.lever.userData.set(0); P.scale.userData.set(0); for (const b of P.belts) b.userData.open(0); P.box.userData.dent.visible = true; P.box.userData.lid.rotation.x = -1.9; };
  return P; }
