// EP08 "O muro" — props. Solid 3D, Roblox-toy plastic, sizes in world units (character ≈ 5.2).
//  cookie (cinnamon swirl), napkin (red-white check, wrapped bundle ↔ open square), cookie jar (glass + lid + cookies),
//  wooden spoon, stock pot (on the stove), bicycle, kite (+ bow tail), ladder, brick wall (muro) with cap, fire helmet,
//  crochet blanket (granny squares), book, desk monitor, soap bubbles, mustache, chimney + TV antenna.
import * as THREE from 'three';
import { mat, bx, obst, canvasTex, SC, TEX, textTex } from './kit.js';
import { toon } from './props6.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (p, geo, m, x = 0, y = 0, z = 0) => { const me = new THREE.Mesh(geo, typeof m === 'string' ? toon(m) : m); me.position.set(x, y, z); me.castShadow = me.receiveShadow = true; p.add(me); return me; };
const dyn = g => { g.traverse(o => { o.userData.dyn = true; }); return g; };
// ---------------- cookie: golden disc with a cinnamon swirl + sugar crystals ----------------
const COOKIE_TOP = () => canvasTex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); gr.addColorStop(0, '#e8a85a'); gr.addColorStop(0.8, '#d08a3a'); gr.addColorStop(1, '#a8642a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#7a3e18'; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); for (let a = 0; a < Math.PI * 6.2; a += 0.08) { const r = 8 + a * 5.6; const x = w / 2 + Math.cos(a) * r, y = h / 2 + Math.sin(a) * r; a ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  g.fillStyle = 'rgba(255,250,235,0.9)'; for (let i = 0; i < 70; i++) { const a = i * 2.39, r = 20 + (i * 37) % 95; g.fillRect(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r, 4, 4); } });
let CT = null;
export function cookie(r = 0.36) { CT ||= COOKIE_TOP(); const g = new THREE.Group(); g.name = 'biscoito'; const side = toon('#c07a32'); const top = new THREE.MeshStandardMaterial({ map: CT, roughness: 0.8 });
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.96, r * 0.28, 32), [side, top, side]); c.castShadow = c.receiveShadow = true; g.add(c); g.userData.r = r; return dyn(g); }
// ---------------- napkin: red/white gingham; wrapped bundle (knot on top) and open square ----------------
let NT = null; const napTex = () => (NT ||= canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(220,30,50,0.55)'; g.fillRect(i * 32, 0, 16, h); g.fillRect(0, i * 32, w, 16); } g.strokeStyle = '#d81e32'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); }));
export function napkin() { const g = new THREE.Group(); g.name = 'guardanapo'; const m = new THREE.MeshStandardMaterial({ map: napTex(), roughness: 0.9, side: THREE.DoubleSide });
  const flat = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.03, 1.15), m); flat.castShadow = flat.receiveShadow = true; g.add(flat);
  const wrap = new THREE.Group(); g.add(wrap); const b = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 16), m); b.scale.set(1, 0.42, 1); b.position.y = 0.2; b.castShadow = true; wrap.add(b);
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), m); knot.position.y = 0.43; wrap.add(knot); for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.36, 8), m); t.position.set(Math.cos(i * 1.57 + 0.6) * 0.1, 0.6, Math.sin(i * 1.57 + 0.6) * 0.1); t.rotation.set(Math.sin(i * 1.57 + 0.6) * 0.7, 0, -Math.cos(i * 1.57 + 0.6) * 0.7); wrap.add(t); }
  g.set = k => { /* 0 wrapped → 1 open */ wrap.scale.setScalar(Math.max(0.001, 1 - k)); wrap.visible = k < 0.99; flat.scale.set(0.4 + 0.6 * k, 1, 0.4 + 0.6 * k); flat.visible = k > 0.02; }; g.set(0); return dyn(g); }
// ---------------- cookie jar: glass cylinder, red lid with knob, cookies stacked inside ----------------
export function cookieJar() { const g = new THREE.Group(); g.name = 'pote'; const glass = new THREE.MeshPhysicalMaterial({ color: '#dff4ff', roughness: 0.05, transmission: 0, transparent: true, opacity: 0.32, clearcoat: 1, depthWrite: false });
  const jt = canvasTex(256, 128, (q, w, h) => { q.fillStyle = '#fff4e0'; q.fillRect(0, 0, w, h); q.fillStyle = '#e8283a'; q.fillRect(0, 10, w, 10); q.fillRect(0, h - 20, w, 10); q.fillStyle = '#f4b0b8'; for (let i = 0; i < 16; i++) { q.beginPath(); q.arc(8 + i * 16, 36 + (i % 2) * 54, 5, 0, 7); q.fill(); } }, [1, 1]);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.6, 1.3, 36, 1, true), new THREE.MeshPhysicalMaterial({ map: jt, roughness: 0.25, clearcoat: 0.8, side: THREE.DoubleSide })); body.position.y = 0.67; body.castShadow = body.receiveShadow = true; g.add(body); M(g, new THREE.CylinderGeometry(0.64, 0.64, 0.06, 36), new THREE.MeshPhysicalMaterial({ color: '#cfeaf8', roughness: 0.1, transparent: true, opacity: 0.6 }), 0, 0.03, 0);
  const rim = M(g, new THREE.TorusGeometry(0.62, 0.045, 8, 36), new THREE.MeshPhysicalMaterial({ color: '#e8f6ff', roughness: 0.1, transparent: true, opacity: 0.55 }), 0, 1.32, 0); rim.rotation.x = Math.PI / 2;
  for (let i = 0; i < 7; i++) { const c = cookie(0.42); c.position.set(Math.sin(i * 2.1) * 0.06, 0.32 + i * 0.14, Math.cos(i * 2.1) * 0.06); c.rotation.set(0.22 * Math.sin(i * 1.7), i, 0.2 * Math.cos(i * 1.3)); g.add(c); }
  const lid = new THREE.Group(); g.add(lid); lid.position.y = 1.36; M(lid, new THREE.CylinderGeometry(0.7, 0.7, 0.16, 36), toon('#e8283a', { rough: 0.3, cc: 0.8 }), 0, 0.08, 0); M(lid, new THREE.SphereGeometry(0.17, 16, 12), toon('#f4c03a', { rough: 0.3, cc: 0.8 }), 0, 0.26, 0);
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.38), new THREE.MeshStandardMaterial({ map: canvasTex(256, 160, (q, w, h) => { q.fillStyle = '#fff4d8'; q.beginPath(); q.roundRect(4, 4, w - 8, h - 8, 26); q.fill(); q.strokeStyle = '#e8283a'; q.lineWidth = 8; q.beginPath(); q.roundRect(10, 10, w - 20, h - 20, 22); q.stroke();
    q.fillStyle = '#c07a32'; for (const [x, y] of [[70, 80], [128, 80], [186, 80]]) { q.beginPath(); q.arc(x, y, 26, 0, 7); q.fill(); q.strokeStyle = '#7a3e18'; q.lineWidth = 5; q.beginPath(); q.arc(x, y, 12, 0, 5); q.stroke(); } }), transparent: true })); lab.position.set(0, 0.78, 0.635); g.add(lab);
  g.userData.lid = lid; return dyn(g); }
// ---------------- wooden spoon ----------------
export function woodSpoon() { const g = new THREE.Group(); g.name = 'colher'; const w = toon('#d8a060', { rough: 0.7 }); M(g, new THREE.CylinderGeometry(0.06, 0.075, 1.7, 10), w, 0, 0.85, 0); const b = M(g, new THREE.SphereGeometry(0.2, 16, 10), w, 0, 1.85, 0.02); b.scale.set(1, 1.35, 0.42); return dyn(g); }
// ---------------- stock pot (replaces the kettle on the stove) with simmering cinnamon tea ----------------
export function stockPot() { const g = new THREE.Group(); g.name = 'panela'; const st = toon('#2a62d8', { rough: 0.3, cc: 0.8 }); M(g, new THREE.CylinderGeometry(0.66, 0.6, 0.72, 32, 1, true), new THREE.MeshStandardMaterial({ color: '#2a62d8', roughness: 0.3, side: THREE.DoubleSide }), 0, 0.36, 0);
  M(g, new THREE.CylinderGeometry(0.6, 0.6, 0.04, 32), st, 0, 0.02, 0); const rim = M(g, new THREE.TorusGeometry(0.66, 0.05, 8, 32), '#f4f4f0', 0, 0.72, 0); rim.rotation.x = Math.PI / 2;
  const liq = M(g, new THREE.CircleGeometry(0.62, 32), new THREE.MeshStandardMaterial({ color: '#a8541e', roughness: 0.2, emissive: '#3a1a08', emissiveIntensity: 0.2 }), 0, 0.6, 0); liq.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) { const h = M(g, new THREE.TorusGeometry(0.16, 0.05, 8, 14, Math.PI), '#26262c', s * 0.68, 0.56, 0); h.rotation.set(0, s * Math.PI / 2, 0); }
  g.userData.liq = liq; return dyn(g); }
// ---------------- bicycle (red frame, black tyres, spokes) — local +z = forward, ground at y 0 ----------------
export function bicycle(col = '#e8283a') { const g = new THREE.Group(); g.name = 'bicicleta'; const fm = toon(col, { rough: 0.3, cc: 0.8 }), tyre = toon('#1a1a1e'), chrome = toon('#d8dce4', { rough: 0.2 });
  const tube = (a, b, r = 0.08, m = fm) => { const d = b.clone().sub(a); const t = M(g, new THREE.CylinderGeometry(r, r, d.length(), 10), m); t.position.copy(a).add(b).multiplyScalar(0.5); t.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return t; };
  const R = 0.8, wb = 1.25, wheels = []; for (const z of [-wb, wb]) { const w = new THREE.Group(); g.add(w); w.position.set(0, R, z); M(w, new THREE.TorusGeometry(R, 0.09, 10, 40), tyre).rotation.y = Math.PI / 2; M(w, new THREE.TorusGeometry(R - 0.1, 0.03, 6, 40), chrome).rotation.y = Math.PI / 2;
    for (let i = 0; i < 8; i++) { const sp = M(w, new THREE.CylinderGeometry(0.015, 0.015, (R - 0.1) * 2, 4), chrome); sp.rotation.x = i / 8 * Math.PI; } M(w, new THREE.CylinderGeometry(0.1, 0.1, 0.18, 12), chrome).rotation.z = Math.PI / 2; wheels.push(w); }
  const BB = V(0, R * 0.95, -0.15), SEAT = V(0, 2.05, -0.55), HEAD = V(0, 2.05, 0.95); tube(V(0, R, -wb), BB); tube(V(0, R, -wb), SEAT.clone().add(V(0, -0.15, 0))); tube(BB, SEAT); tube(SEAT.clone().add(V(0, -0.15, 0)), HEAD.clone().add(V(0, -0.15, 0))); tube(BB, HEAD.clone().add(V(0, -0.3, 0)));
  tube(HEAD.clone().add(V(0, -0.3, 0)), V(0, R, wb), 0.07); tube(HEAD.clone().add(V(0, -0.3, 0)), HEAD.clone().add(V(0, 0.35, 0)), 0.07, chrome); const bar = M(g, new THREE.CylinderGeometry(0.05, 0.05, 1.5, 10), chrome, 0, 2.42, 0.9); bar.rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) M(g, new THREE.CylinderGeometry(0.08, 0.08, 0.34, 10), toon('#1a1a1e'), s * 0.6, 2.42, 0.9).rotation.z = Math.PI / 2;
  const seat = bx(g, 0.42, 0.14, 0.75, '#1a1a1e', 0, 2.12, -0.6, { r: 0.07 }); const crank = new THREE.Group(); g.add(crank); crank.position.copy(BB); M(crank, new THREE.TorusGeometry(0.28, 0.04, 6, 20), chrome).rotation.y = Math.PI / 2;
  for (const s of [-1, 1]) { const arm = new THREE.Group(); crank.add(arm); arm.position.x = s * 0.18; arm.rotation.x = s > 0 ? 0 : Math.PI; bx(arm, 0.06, 0.5, 0.08, chrome, 0, -0.25, 0, { r: 0.02 }); bx(arm, 0.4, 0.08, 0.22, '#26262c', s * 0.18, -0.5, 0, { r: 0.02 }); }
  const basket = bx(g, 0.9, 0.5, 0.6, '#f4c03a', 0, 2.25, 1.35, { r: 0.08 });
  g.userData = { wheels, crank, seat: V(0, 2.2, -0.6), grips: [V(-0.6, 2.42, 0.9), V(0.6, 2.42, 0.9)], pedals: crank }; g.spin = a => { for (const w of wheels) w.rotation.x = a; crank.rotation.x = a * 0.5; }; return dyn(g); }
// ---------------- kite (diamond, 4 colour panels, cross sticks, bow tail) ----------------
export function kite() { const g = new THREE.Group(); g.name = 'pipa'; const pts = [[0, 1.4], [0.95, 0.25], [0, -1.25], [-0.95, 0.25]]; const cols = ['#e8283a', '#f4c03a', '#2a62d8', '#3ab04a'];
  for (let i = 0; i < 4; i++) { const a = pts[i], b = pts[(i + 1) % 4]; const sh = new THREE.Shape(); sh.moveTo(0, 0.25); sh.lineTo(a[0], a[1]); sh.lineTo(b[0], b[1]); sh.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshStandardMaterial({ color: cols[i], side: THREE.DoubleSide, roughness: 0.6 })); m.castShadow = true; g.add(m); }
  const st = toon('#7a4a22'); const s1 = M(g, new THREE.CylinderGeometry(0.03, 0.03, 2.65, 6), st, 0, 0.075, 0.02); const s2 = M(g, new THREE.CylinderGeometry(0.03, 0.03, 1.9, 6), st, 0, 0.25, 0.02); s2.rotation.z = Math.PI / 2;
  const tail = new THREE.Group(); g.add(tail); tail.position.set(0, -1.25, 0); const bows = []; for (let i = 0; i < 6; i++) { const b = new THREE.Group(); tail.add(b); b.position.set(0, -0.42 * (i + 1), 0); for (const s of [-1, 1]) { const c = M(b, new THREE.ConeGeometry(0.13, 0.32, 4), cols[i % 4]); c.rotation.z = s * Math.PI / 2; c.position.x = s * 0.15; } bows.push(b); }
  g.wave = t => bows.forEach((b, i) => { b.position.x = 0.18 * Math.sin(t * 5 + i * 0.9) * (i + 1) * 0.4; });
  return dyn(g); }
// ---------------- ladder ----------------
export function ladder(L = 9, col = '#d8d8e0') { const g = new THREE.Group(); g.name = 'escada'; for (const s of [-1, 1]) bx(g, 0.18, L, 0.18, col, s * 0.65, L / 2, 0, { r: 0.04 }); for (let y = 0.6; y < L - 0.2; y += 0.9) bx(g, 1.3, 0.12, 0.14, col, 0, y, 0, { r: 0.03 }); return dyn(g); }
// ---------------- brick wall (the MURO) from (x0,z0) to (x1,z1), height h; cream cap on top ----------------
export function brickWall(p, s, x0, z0, x1, z1, h = 4.4, o = {}) { const L = Math.hypot(x1 - x0, z1 - z0); const g = new THREE.Group(); p.add(g); g.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); g.rotation.y = Math.atan2(x1 - x0, z1 - z0) - Math.PI / 2;
  const t = canvasTex(256, 256, (q, w, hh) => { q.fillStyle = '#e8e0d0'; q.fillRect(0, 0, w, hh); for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) { const ox = (y % 2) * 26; q.fillStyle = ['#c8583a', '#b84a30', '#d0643e', '#bc5236'][(x * 3 + y * 5) % 4]; q.fillRect(x * 52 + ox - 26 + 2, y * 32 + 2, 48, 28); } }, [L / 4, h / 4]);
  const wm = bx(g, L, h, 0.8, new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }), 0, h / 2, 0, { r: 0.02 }); if (s) obst(s, wm, o.name || 'muro');
  const cap = bx(g, L + 0.2, 0.3, 1.1, o.cap || '#f4ead8', 0, h + 0.15, 0, { r: 0.06 }); g.userData.top = h + 0.3; return g; }
// ---------------- fire helmet (on a head: head-local, classic head ≈ radius 0.66 at y 0.66) ----------------
export function fireHelmet(head) { const g = new THREE.Group(); head.add(g); const red = toon('#d81e1e', { rough: 0.3, cc: 0.9 }); const dome = M(g, new THREE.SphereGeometry(0.78, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.52), red, 0, 1.05, -0.02); dome.scale.set(1.02, 0.85, 1.08);
  const brim = M(g, new THREE.CylinderGeometry(1.05, 1.12, 0.07, 32), red, 0, 1.06, -0.12); brim.scale.set(1, 1, 1.22); M(g, new THREE.BoxGeometry(0.1, 0.16, 1.4), red, 0, 1.68, -0.05);
  const sh = bx(g, 0.62, 0.5, 0.08, '#f4c03a', 0, 1.52, 0.72, { r: 0.08 }); sh.rotation.x = -0.25; return g; }
// ---------------- crochet blanket (granny squares) ----------------
let CRT = null; export const crochetTex = () => (CRT ||= canvasTex(512, 512, (g, w, h) => { const cols = ['#e84a6a', '#f4c03a', '#3ab0a0', '#8a5ad8', '#3a8ad8', '#f4843a', '#7ac84a']; const n = 6, sz = w / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.fillStyle = '#fff4e0'; g.fillRect(x * sz, y * sz, sz, sz); for (let r = 0; r < 4; r++) { g.fillStyle = cols[(x * 2 + y * 3 + r) % cols.length]; const m = 5 + r * 10; g.fillRect(x * sz + m, y * sz + m, sz - 2 * m, sz - 2 * m); }
    g.fillStyle = 'rgba(255,255,255,0.25)'; for (let k = 0; k < 40; k++) g.fillRect(x * sz + 4 + (k * 13) % (sz - 8), y * sz + 4 + (k * 29) % (sz - 8), 3, 3); }
  g.strokeStyle = '#fff4e0'; g.lineWidth = 4; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * sz, 0); g.lineTo(i * sz, h); g.stroke(); g.beginPath(); g.moveTo(0, i * sz); g.lineTo(w, i * sz); g.stroke(); } }));
// ---------------- book ----------------
export function book(col = '#2a62d8') { const g = new THREE.Group(); g.name = 'livro'; bx(g, 1.2, 1.6, 0.3, col, 0, 0, 0, { r: 0.04 }); bx(g, 1.08, 1.5, 0.24, '#fff8e8', 0.07, 0, 0, { r: 0.02 }); bx(g, 0.6, 0.2, 0.02, '#f4c03a', 0, 0.35, 0.155, { r: 0 }); return dyn(g); }
// ---------------- desk monitor (glowing screen with "work" windows) + keyboard ----------------
export function monitor(p, x, y, z, ry = 0) { const g = new THREE.Group(); p.add(g); g.position.set(x, y, z); g.rotation.y = ry; bx(g, 0.8, 0.1, 0.6, '#26262c', 0, 0.05, 0); bx(g, 0.18, 0.8, 0.12, '#26262c', 0, 0.45, -0.05); bx(g, 2.3, 1.5, 0.12, '#1a1a20', 0, 1.45, 0);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.3), new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(256, 160, (q, w, h) => { q.fillStyle = '#3a7ad8'; q.fillRect(0, 0, w, h); q.fillStyle = '#ffffff'; q.fillRect(14, 14, 140, 100); q.fillStyle = '#f4c03a'; q.fillRect(166, 14, 76, 60); q.fillStyle = '#3ab04a'; q.fillRect(166, 84, 76, 60);
    q.fillStyle = '#8a9ab8'; for (let i = 0; i < 6; i++) q.fillRect(24, 26 + i * 14, 60 + (i * 37) % 60, 6); }) })); scr.position.set(0, 1.45, 0.065); g.add(scr); bx(g, 1.7, 0.08, 0.55, '#e8e8ee', 0, 0.04, 0.9, { r: 0.03 }); return g; }
// ---------------- soap bubbles (iridescent spheres) ----------------
export function bubblePool(n = 14) { const g = new THREE.Group(); g.name = 'bolhas'; for (let i = 0; i < n; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshPhysicalMaterial({ color: '#e8f6ff', roughness: 0.05, iridescence: 1, iridescenceIOR: 1.3, transparent: true, opacity: 0.38, depthWrite: false, clearcoat: 1, envMapIntensity: 1 }));
  b.userData.ph = (i * 0.618) % 1; b.userData.a = i * 2.4; b.userData.r = 0.25 + ((i * 0.37) % 1) * 0.3; b.renderOrder = 4; g.add(b); } return dyn(g); }
// ---------------- grey mustache (head-local) ----------------
export function mustache(head, col = '#dcdcdc') { const g = new THREE.Group(); head.add(g); for (const s of [-1, 1]) { const m = M(g, new THREE.CapsuleGeometry(0.08, 0.2, 6, 10), toon(col, { rough: 0.6 }), s * 0.14, 0.5, 0.62); m.rotation.z = s * 1.2; m.scale.set(1, 1, 0.7); } return g; }
// ---------------- thick grey eyebrows (head-local, grumpy) ----------------
export function brows(head, col = '#dcdcdc') { const g = new THREE.Group(); head.add(g); for (const s of [-1, 1]) { const b = bx(g, 0.3, 0.08, 0.08, col, s * 0.19, 0.92, 0.635, { r: 0.03 }); b.rotation.z = s * 0.28; } return g; }
// ---------------- roof chimney + TV antenna ----------------
export function chimney(p, s, x, y, z) { const g = new THREE.Group(); p.add(g); g.position.set(x, y, z); const t = canvasTex(128, 128, (q, w, h) => { q.fillStyle = '#e8e0d0'; q.fillRect(0, 0, w, h); for (let yy = 0; yy < 8; yy++) for (let xx = 0; xx < 3; xx++) { q.fillStyle = ['#a84a30', '#c0583a'][(xx + yy) % 2]; q.fillRect(xx * 44 + (yy % 2) * 22 - 22 + 2, yy * 16 + 2, 40, 13); } }, [1, 2]);
  const c = bx(g, 1.8, 3.6, 1.8, new THREE.MeshStandardMaterial({ map: t }), 0, 1.8, 0, { r: 0.04 }); bx(g, 2.1, 0.3, 2.1, '#6a6a72', 0, 3.7, 0); if (s) obst(s, c, 'chamine'); return g; }
export function antenna(p, x, y, z) { const g = new THREE.Group(); p.add(g); g.position.set(x, y, z); const m = toon('#9aa0aa', { rough: 0.3 }); M(g, new THREE.CylinderGeometry(0.06, 0.08, 4.2, 8), m, 0, 2.1, 0); for (let i = 0; i < 5; i++) { const r = M(g, new THREE.CylinderGeometry(0.035, 0.035, 2.4 - i * 0.3, 6), m, 0, 2.8 + i * 0.32, 0); r.rotation.z = Math.PI / 2; } return g; }
// ---------------- sign plaque (Montserrat) on a board ----------------
export function plaque(p, x, y, z, ry, text, o = {}) { const g = new THREE.Group(); p.add(g); g.position.set(x, y, z); g.rotation.y = ry; const W = o.w || 2.6, H = o.h || 0.9; bx(g, W, H, 0.1, o.board || '#7a4a22', 0, 0, 0, { r: 0.05 });
  const t = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.9, H * 0.8), new THREE.MeshStandardMaterial({ map: textTex(text, { color: o.color || '#ffffff', w: 1024, h: Math.round(1024 * H / W), size: 0.62 }), transparent: true })); t.position.z = 0.06; g.add(t); return g; }
