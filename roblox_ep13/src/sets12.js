// EP12 sets — every one a 360° world.
//  city  : EP11 square (clock tower, city hall x -46, SCHOOL x 50 that can vanish -> empty dirt LOT, weekday board, houses all round, road z 31)
//          + 4 cars on the road (they freeze in the air on Thursday).
//  living: mom's living room (pink sofa, rug, TV + console, wall clock) with setNight(k).
//  kitchen: the dinner kitchen (night) — table AK.table.
//  bath  : colourful tiled bathroom with a SHOWER stall (shower head + water), sink, toilet, towels, bath mat.
//  room  : his bedroom (night).
//  hall  : the mayor's office window seen from the street (shutters open outward), PREFEITURA sign, office lit inside.
import * as THREE from 'three';
import { SC, mat, bx, obst, canvasTex, TEX, textTex, FURN, room, interiorLight, daylight, win, wall, WORLD_FONT } from './kit.js';
import { skyDome, clouds, tree, surroundRows, granLiving } from './sets.js';
import { plaza } from './sets11.js';
import { homeKitchen, kidRoom } from './sets9.js';
import { car } from './props6.js';
import { sink, toilet, towel, podium } from './props3.js';
import { photoFrame } from './props7.js';
import { tvSet } from './props12.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const CARS = [[-14, 29.5, '#e8283a'], [-2, 32.5, '#2a8ad8'], [10, 29.5, '#f4c03a'], [22, 32.5, '#3ab04a']];
function city() { const s = plaza(); const U = s.userData;
  // the empty lot where the school was (dirt + weeds + a few stakes) — appears when the school dissolves
  const lot = new THREE.Group(); s.add(lot); lot.visible = false; const dirt = new THREE.Mesh(new THREE.BoxGeometry(18, 0.1, 46), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (q, w, h) => { q.fillStyle = '#a8784a'; q.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { q.fillStyle = ['#946640', '#b88a58', '#8a5a36'][i % 3]; q.fillRect((i * 37) % w, (i * 91) % h, 3 + i % 4, 3 + (i >> 2) % 3); } }, [3, 6]), roughness: 1 }));
  dirt.position.set(56, -0.03, -6); dirt.receiveShadow = true; dirt.userData.ground = true; lot.add(dirt); const gm = mat('#4aa83a');
  for (let i = 0; i < 40; i++) { const w_ = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.7, 5), gm); w_.position.set(48.5 + ((i * 7.3) % 15), 0.4, -27 + ((i * 11.7) % 42)); lot.add(w_); }
  for (const z of [-26, -14, 2, 14]) { bx(lot, 0.25, 1.6, 0.25, '#c8a070', 64.5, 0.8, z); } bx(lot, 0.08, 0.08, 40, '#e8d040', 64.5, 1.4, -6, { r: 0 });
  U.lot = lot; U.setSchool = k => { // k 1 = school there, 0 = gone (fade/shrink upward is done by the caller per part)
    for (const o of U.schoolParts) { o.visible = k > 0.001; o.scale.y = Math.max(0.001, k); } lot.visible = k < 0.999; };
  // cars on the road (z ~31) — set(k lift, t) floats them, frozen mid-air
  U.cars = CARS.map(([x, z, c], i) => { const g = car(s, null, x, z, Math.PI / 2, c); g.userData.dyn = true; g.traverse(o => { o.userData.dyn = true; }); g.userData.x0 = x; return g; });
  U.setCars = (lift, drive = 0, t = 0) => U.cars.forEach((g, i) => { g.position.x = g.userData.x0 + drive; g.position.y = lift * (2.5 + 1.6 * (i % 2)) + lift * 0.12 * Math.sin(t * 2 + i); g.rotation.z = lift * (i % 2 ? 0.12 : -0.1); g.rotation.x = lift * 0.06 * (i % 3 - 1); });
  U.setSchool(1); U.setCars(0); return s; }
function living() { const s = granLiving(); const U = s.userData; const G = U.room.group || s;
  U.tv = tvSet(s, s, -1.5, 7.6, Math.PI, obst); const L = []; s.traverse(o => { if (o.isLight) L.push([o, o.intensity]); }); const bg0 = s.background.clone();
  U.setNight = k => { for (const [l, i0] of L) { if (l.isDirectionalLight) l.intensity = i0 * (1 - 0.85 * k); else if (l.isHemisphereLight) l.intensity = i0 * (1 - 0.6 * k); else if (l.isPointLight) l.intensity = i0 * (l.distance <= 16 ? 1 + 0.8 * k : 1 - 0.45 * k); } s.background.copy(bg0).lerp(new THREE.Color('#0e1640'), k); };
  U.setNight(0); return s; }
function bath() { const s = new THREE.Scene(); s.name = 'banheiro'; s.background = new THREE.Color('#9ad0f4');
  const r = room(s, { w: 22, d: 22, cz: 3, front: true, wallTex: TEX.tiles('#2ab0c8', '#8ae0f0', [9, 5]), trim: '#f4c03a', floorTex: TEX.tiles('#f4c03a', '#ffffff', [7, 7]), windows: [{ wall: 'left', x: 2, w: 3.6, h: 3.6 }], doors: [{ wall: 'right', x: 4, name: 'porta', color: '#e84a6a', inward: true }], hall: '#ffe0b8' }); const G = r.group;
  // SHOWER STALL in the back-left corner: tray, pink-tiled side wall, glass-free opening toward the room, chrome pipe + big round head
  const st = new THREE.Group(); G.add(st); st.position.set(-6.4, 0, -6.6); const pink = new THREE.MeshStandardMaterial({ map: TEX.tiles('#ff7aa8', '#ffd0e0', [3, 5]), roughness: 0.5 });
  bx(st, 8.2, 0.3, 6.2, '#ffffff', 0, 0.15, 2.6, { r: 0.1 }); const sw = bx(st, 0.5, 10.4, 6.2, pink, 4.3, 5.2, 2.6, { r: 0.04 }); obst(s, sw, 'box');
  const chrome = mat('#d8dde4', { metal: 0.9, rough: 0.18 }); bx(st, 0.18, 7.6, 0.18, chrome, 0, 5.4, -0.25, { r: 0.05 }); bx(st, 0.18, 0.18, 1.7, chrome, 0, 9.15, 0.55, { r: 0.05 });
  const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.5, 0.35, 28), chrome); hd.position.set(0, 9.0, 1.45); hd.castShadow = true; st.add(hd); for (const sx of [-1, 1]) { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.2, 16), mat(sx < 0 ? '#e8283a' : '#2a8ad8')); k.rotation.x = Math.PI / 2; k.position.set(sx * 0.7, 4.6, -0.2); st.add(k); }
  // shower curtain rail + gathered curtain at the side (open)
  bx(st, 0.12, 0.12, 6.2, chrome, -3.6, 10.2, 2.6, { r: 0.03 }); { const cm = new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (q, w, h) => { q.fillStyle = '#ffe24a'; q.fillRect(0, 0, w, h); q.fillStyle = '#ff6a9a'; for (let i = 0; i < 16; i++) { q.beginPath(); q.arc((i % 4) * 32 + 16, Math.floor(i / 4) * 32 + 16, 8, 0, 7); q.fill(); } }, [2, 4]), side: THREE.DoubleSide, roughness: 0.8 });
    const cu = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 9.6, 16, 1, false), cm); cu.position.set(-3.6, 5.3, 5.0); cu.castShadow = true; st.add(cu); obst(s, cu, 'cortina'); }
  s.userData.showerHead = V(-6.4, 9.0, -6.6 + 1.45); s.userData.showerSpot = V(-6.4, 0.3, -5.0);
  const sk = sink(G, s, 4.4, -6.4, { w: 5 }); toilet(G, s, -0.8, -6.3, 0); towel(G, 9.6, 6.2, -2, -Math.PI / 2, '#3ab04a'); towel(G, 9.6, 6.2, 1.8, -Math.PI / 2, '#e8743a');
  FURN.rug(G, -1.0, 1.5, 6, 3.6, '#8a3ad8', '#ffffff'); FURN.shelf(G, s, -10.4, 6.0, Math.PI / 2, { seed: 21, w: 3.6, h: 6 }); photoFrame(G, 4.4, 8.6, -7.62, 0, 2, 2.6, 2.4);
  const warm = new THREE.PointLight('#ffd8a0', 30, 14, 1.4); warm.position.set(-3, 8.5, -2); s.add(warm); interiorLight(s, { pos: [1, 10.4, 2], i: 100 }); const sun = new THREE.DirectionalLight('#ffe8c0', 1.3); sun.position.set(-30, 16, 2); sun.castShadow = true; s.add(sun, sun.target);
  s.userData.room = r; s.userData.door = r.doors.porta; return s; }
function townHall() { const s = new THREE.Scene(); s.name = 'janela-prefeito'; skyDome(s, '#2f86e8', '#8fcaf4'); const sun = daylight(s, { sunPos: [-30, 60, 50] }); clouds(s, [[-40, 60, -80, 2.4], [40, 70, -90, 2.6], [70, 55, 40, 2], [-70, 50, 50, 2]]);
  const gr = new THREE.Mesh(new THREE.BoxGeometry(300, 0.2, 300), new THREE.MeshStandardMaterial({ map: TEX.cobble('#d8c8a8', [45, 45]) })); gr.position.y = -0.1; gr.receiveShadow = true; gr.userData.ground = true; s.add(gr);
  // facade (orange plaster) with a REAL window opening; office behind (lit), shutters hinge outward
  const fm = new THREE.MeshStandardMaterial({ map: TEX.plaster('#f6b85a', [5, 2]), roughness: 0.9 }); const W = 44, H = 16, WX0 = W / 2 - 2.6, WX1 = W / 2 + 2.6, WY0 = 4.2, WY1 = 9.6;
  wall(s, s, W, H, 0.8, fm, [{ x0: WX0, x1: WX1, y0: WY0, y1: WY1 }], { pos: [-W / 2, 0, 0], name: 'fachada' });
  bx(s, W + 1, 1.2, 1.6, '#f4ece0', 0, H + 0.6, 0.2, { r: 0.05 }); bx(s, 6.6, 0.35, 1.1, '#f4ece0', 0, WY0 - 0.2, 0.75, { r: 0.04 }); for (const sx of [-1, 1]) bx(s, 0.5, WY1 - WY0 + 0.66, 0.3, '#f4ece0', sx * 2.9, (WY0 + WY1) / 2, 0.52, { r: 0.03 }); bx(s, 6.3, 0.5, 0.3, '#f4ece0', 0, WY1 + 0.28, 0.54, { r: 0.03 });
  // flower box under the sill
  const fb = bx(s, 5.2, 0.8, 0.9, '#2a8a5a', 0, WY0 - 0.75, 0.95, { r: 0.08 }); for (let i = 0; i < 8; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), mat(['#ff4a8a', '#ffd040', '#ff7a3a', '#ffffff'][i % 4])); f.position.set(-2.2 + i * 0.63, WY0 - 0.2, 1.0 + (i % 2) * 0.15); s.add(f); }
  // PREFEITURA sign + columns + flags + other (closed) windows
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.6), new THREE.MeshStandardMaterial({ map: textTex('PREFEITURA', { bg: '#24306a', color: '#ffd23a', w: 1024, h: 180, size: 0.72 }) })); sg.position.set(0, 12.2, 0.43); s.add(sg); bx(s, 9.4, 2.0, 0.1, '#f4ece0', 0, 12.2, 0.4, { r: 0.04 });
  for (const sx of [-1, 1]) for (const k of [1, 2]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.7, H, 20), mat('#ffffff')); c.position.set(sx * (5 + k * 5.5), H / 2, 1.0); c.castShadow = c.receiveShadow = true; s.add(c); obst(s, c, 'coluna'); }
  for (const sx of [-1, 1]) for (const x of [7.8, 13.3, 18.8]) win(s, { x: sx * x, y: 4.6, z: 0.42, w: 3, h: 4, opaque: true });
  for (const sx of [-1, 1]) { const pole = bx(s, 0.15, 6, 0.15, '#d8dde4', sx * 4.6, 13.6, 1.6, { r: 0 }); pole.rotation.x = 0.5; const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.4), mat(sx < 0 ? '#3ab04a' : '#2a62d8', { side: THREE.DoubleSide })); fl.position.set(sx * 4.6 + 1.1 * sx, 15.4, 3.0); fl.rotation.y = 0; s.add(fl); }
  // office behind the window
  const of = new THREE.Group(); s.add(of); const owm = new THREE.MeshStandardMaterial({ map: TEX.plaster('#3a8ad8', [2, 1]), roughness: 0.9 }); bx(of, 14, 0.3, 10, '#8a5a3a', 0, -0.15 + 0.01, -5.4, { r: 0 }); bx(of, 14, 12, 0.3, owm, 0, 6, -10.4, { r: 0 }); for (const sx of [-1, 1]) bx(of, 0.3, 12, 10, owm, sx * 7, 6, -5.4, { r: 0 }); bx(of, 14, 0.3, 10, '#f4f0ea', 0, 12, -5.4, { r: 0 });
  photoFrame(of, -3.2, 7.2, -10.2, 0, 0, 2.2, 2.6); photoFrame(of, 3.2, 7.2, -10.2, 0, 1, 2.2, 2.6); FURN.shelf(of, s, 5.4, -9.2, 0, { seed: 5, w: 3, h: 7 }); { const d = bx(of, 5, 2.4, 2.2, '#7a4a2a', -2.0, 1.2, -6.8, { r: 0.08 }); obst(s, d, 'mesa'); }
  { const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.1), mat('#3ab04a', { side: THREE.DoubleSide })); fl.position.set(-5.2, 7.2, -9.0); of.add(fl); bx(of, 0.1, 7.6, 0.1, '#d8c070', -6.05, 3.8, -9.0, { r: 0 }); }
  const ol = new THREE.PointLight('#ffe0b0', 34, 16, 1.3); ol.position.set(1, 9.5, -5); s.add(ol);
  // shutters (2 leaves) hinge at the opening sides, open OUTWARD (+z)
  const leaves = []; for (const sx of [-1, 1]) { const h = new THREE.Group(); h.position.set(sx * 2.6, (WY0 + WY1) / 2, 0.42); s.add(h); const lf = new THREE.Group(); lf.position.x = -sx * 1.3; h.add(lf); bx(lf, 2.5, WY1 - WY0 - 0.1, 0.16, '#2a6ab0', 0, 0, 0.0, { r: 0.04 });
    for (let k = 0; k < 7; k++) bx(lf, 2.1, 0.12, 0.08, '#1f5a98', 0, -2.2 + k * 0.72, 0.1, { r: 0.02 }); leaves.push([h, sx]); h.traverse(o => { o.userData.dyn = true; }); }
  s.userData.shutters = { set(k) { for (const [h, sx] of leaves) h.rotation.y = sx * 1.75 * k; } }; s.userData.shutters.set(0); s.userData.win = { x: 0, y0: WY0, y1: WY1 };
  surroundRows(s, 34, 46, false); { const g = new THREE.Group(); g.rotation.y = Math.PI; s.add(g); } for (const x of [-30, 30]) tree(s, x, 14, 1.0); for (const x of [-34, 34]) { const h = new THREE.Group(); s.add(h); }
  return s; }
export function buildSets12() { return { city: city(), living: living(), kitchen: homeKitchen(), bath: bath(), room: kidRoom(), hall: townHall() }; }
