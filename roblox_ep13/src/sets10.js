// EP10 sets — every set is a 360° world.
//  yard:  the school PÁTIO enclosed by a U-shaped 2-storey school (gable roofs with red tiles — the roof matters: the 301 pink birds
//         come down from it), court, trees in planters, benches, flower beds, hoops; the open side has a fence, a street and houses.
//  cls:   classroom (yellow walls, chalkboard with live text, 3x4 desks, window, door, posters, clock)
//  hall:  corridor with lockers (the HERO's locker opens), classroom + principal doors, weekday flip board, bulletin board
//  room:  HIS bedroom at night: desk with lamp (writing notes), bed, window with an inner sill (the paper feathers land there)
import * as THREE from 'three';
import { SC, mat, bx, obst, canvasTex, TEX, textTex, FURN, room, interiorLight, daylight, win, door, WORLD_FONT } from './kit.js';
import { skyDome, clouds, tree, hill, skyline, surroundRows } from './sets.js';
import { bench, moon, photoFrame } from './props7.js';
import { plaque } from './props8.js';
import { trashCan } from './props4.js';
import { chalkBoard, heroLocker, dayBoard, shoeBox } from './props10.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const poster = (p, x, y, z, ry, w, h, draw) => { const g = new THREE.Group(); p.add(g); g.position.set(x, y, z); g.rotation.y = ry; bx(g, w + 0.16, h + 0.16, 0.06, '#ffffff', 0, 0, 0, { r: 0.02 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: canvasTex(256, Math.round(256 * h / w), draw), roughness: 0.85 })); m.position.z = 0.04; g.add(m); return g; };
const P1 = (a, b, c) => (q, w, h) => { q.fillStyle = a; q.fillRect(0, 0, w, h); q.fillStyle = b; q.beginPath(); q.arc(w * 0.5, h * 0.42, w * 0.26, 0, 7); q.fill(); q.fillStyle = c; q.fillRect(w * 0.15, h * 0.78, w * 0.7, h * 0.08); };
const P2 = (a, b) => (q, w, h) => { q.fillStyle = a; q.fillRect(0, 0, w, h); q.fillStyle = b; for (let i = 0; i < 5; i++) { q.beginPath(); q.moveTo(w * 0.5, h * 0.15); q.lineTo(w * (0.1 + i * 0.2), h * 0.85); q.lineTo(w * (0.2 + i * 0.2), h * 0.85); q.fill(); } };
const flowerBed = (p, s, x, z, L, ry = 0) => { const g = new THREE.Group(); p.add(g); g.position.set(x, 0, z); g.rotation.y = ry; const box = bx(g, L, 1.0, 1.4, '#c86a3a', 0, 0.5, 0); bx(g, L - 0.2, 0.1, 1.2, '#5a3a1a', 0, 1.02, 0, { r: 0 }); if (s) obst(s, box, 'canteiro');
  const cols = ['#e8283a', '#f4d03a', '#ff7ab8', '#ffffff', '#b84ae8']; for (let i = 0; i < L * 2.2; i++) { const fx = -L / 2 + 0.3 + i * (L - 0.6) / (L * 2.2), fz = ((i * 0.37) % 1 - 0.5) * 0.8; bx(g, 0.08, 0.6, 0.08, '#3a9a3a', fx, 1.3, fz, { r: 0 }); const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 0), mat(cols[i % 5])); f.position.set(fx, 1.65, fz); g.add(f); } return g; };
// gable roof: triangular prism along the local x axis, width w (x), depth d (z), rise h; red tiles
const tileTex = () => canvasTex(256, 256, (q, w, h) => { q.fillStyle = '#c8402a'; q.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { q.fillStyle = ['#d8502e', '#c04028', '#e0603a'][(x * 3 + y * 5) % 3]; q.beginPath(); q.ellipse(x * 32 + (y % 2) * 16 + 16, y * 32 + 26, 15, 12, 0, 0, Math.PI); q.fill(); q.fillStyle = 'rgba(0,0,0,0.18)'; q.fillRect(0, y * 32 + 29, w, 3); } }, [10, 4]);
function roof(p, x, y, z, w, d, h, ry = 0) { const sh = new THREE.Shape(); sh.moveTo(-d / 2 - 1.2, -0.3); sh.lineTo(d / 2 + 1.2, -0.3); sh.lineTo(0, h); sh.closePath(); const geo = new THREE.ExtrudeGeometry(sh, { depth: w + 2, bevelEnabled: false }); geo.translate(0, 0, -(w + 2) / 2); geo.rotateY(Math.PI / 2);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tileTex(), roughness: 0.8 })); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; p.add(m);
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, w + 2.2, 12), mat('#a83020')); ridge.rotation.z = Math.PI / 2; ridge.position.set(0, h, 0); const rg = new THREE.Group(); rg.position.set(x, y, z); rg.rotation.y = ry; rg.add(ridge); p.add(rg); return m; }
// a school wing: body box (2 storeys) + windows on the face toward the yard + gable roof. face: +1 => windows on local +z
function wing(p, s, cx, cz, w, d, h, ry, o = {}) { const g = new THREE.Group(); p.add(g); g.position.set(cx, 0, cz); g.rotation.y = ry;
  const wm = new THREE.MeshStandardMaterial({ map: TEX.plaster(o.col || '#f6d26a', [w / 8, h / 8]), roughness: 0.9 }); const body = bx(g, w, h, d, wm, 0, h / 2, 0, { r: 0 }); obst(s, body, 'escola');
  bx(g, w + 0.3, 0.8, d + 0.3, '#ffffff', 0, h - 0.4, 0, { r: 0 }); bx(g, w + 0.3, 0.6, d + 0.3, '#ffffff', 0, 11, 0, { r: 0 }); bx(g, w + 0.3, 1.2, d + 0.3, '#e8743a', 0, 0.6, 0, { r: 0 });
  const nx = Math.floor((w - 4) / 7.5); for (let i = 0; i < nx; i++) { const wx = -((nx - 1) * 7.5) / 2 + i * 7.5; if (o.skip && Math.abs(wx) < o.skip) continue; for (const wy of [3.6, 14.6]) win(g, { x: wx, y: wy, z: d / 2 + 0.06, w: 3.6, h: 4.4, opaque: true, shutters: o.shut || '#2a62d8' }); }
  roof(g, 0, h, 0, w, d, o.rise || 7); return g; }
// ======================= THE PÁTIO =======================
// map: back wing z -34..-20 (x -32..32, door at x 0), side wings x ±32..±46 (z -20..16), court x -13..13 z -3..15,
// fence z 30 (gate x -6..6), street z 39, houses z 52. Lia's "middle of the yard" = (0, 6). Roof ridge of the back wing: y 29, z -27.
export const YD = { mid: V(0, 0, 6), ridgeY: 22 + 7, ridgeZ: -27, eaveY: 22, eaveZ: -18.8, door: V(0, 0, -19.7) };
export function yard() { const s = new THREE.Scene(); skyDome(s, '#2f86e8', '#8fcaf4'); const sun = daylight(s, { sunPos: [-35, 60, 50] }); const c = sun.shadow.camera; c.left = -70; c.right = 70; c.top = 70; c.bottom = -70; c.far = 220; c.updateProjectionMatrix();
  clouds(s, [[-40, 62, -90, 2.2], [45, 70, -100, 2.6], [0, 80, -130, 2.4], [-70, 55, 30, 2], [80, 60, 40, 2.2], [20, 75, 120, 2.4]]);
  const gr = new THREE.Mesh(new THREE.BoxGeometry(320, 0.2, 320), new THREE.MeshStandardMaterial({ map: TEX.tiles('#e8d8c0', '#f4e8d4', [80, 80]) })); gr.position.set(0, -0.1, 0); gr.receiveShadow = true; gr.userData.ground = true; s.add(gr);
  const lines = canvasTex(512, 352, (g, w, h) => { g.fillStyle = '#2a9a5a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); g.beginPath(); g.moveTo(w / 2, 10); g.lineTo(w / 2, h - 10); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, 50, 0, 7); g.stroke(); });
  const court = new THREE.Mesh(new THREE.BoxGeometry(26, 0.06, 18), new THREE.MeshStandardMaterial({ map: lines, roughness: 0.8 })); court.position.set(0, 0.03, 6); court.receiveShadow = true; court.userData.ground = true; s.add(court);
  // hopscotch painted near the left wing
  const hop = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 9), new THREE.MeshStandardMaterial({ map: canvasTex(128, 480, (q, w, h) => { q.clearRect(0, 0, w, h); q.strokeStyle = '#ffffff'; q.lineWidth = 6; q.fillStyle = '#ffd040'; for (let i = 0; i < 8; i++) { q.strokeRect(10, i * 58 + 10, w - 20, 54); } q.font = `900 40px ${WORLD_FONT}`; q.textAlign = 'center'; for (let i = 0; i < 8; i++) q.fillText(String(8 - i), w / 2, i * 58 + 50); }), transparent: true })); hop.rotation.x = -Math.PI / 2; hop.position.set(-22, 0.04, 22); s.add(hop);
  // school: back wing + side wings (inward), central door with porch, ESCOLA sign + clock
  const back = wing(s, s, 0, -27, 64, 14, 22, 0, { skip: 5, shut: '#2a62d8' }); wing(s, s, -39, -2, 36, 14, 22, Math.PI / 2, { col: '#f4c0d8', shut: '#8a3ad8' }); wing(s, s, 39, -2, 36, 14, 22, -Math.PI / 2, { col: '#a8d8f0', shut: '#e8743a' });
  // corners (fill the gaps between the wings) + far back skyline/hills so a high camera never sees the void
  for (const sx of [-1, 1]) { const cb = bx(s, 14, 22, 14, mat('#f6d26a', { rough: 0.9 }), sx * 39, 11, -27, { r: 0 }); obst(s, cb, 'escola'); roof(s, sx * 39, 22, -27, 14, 14, 7); }
  const dr = door(s, s, { x: 0, z: -19.58, w: 5.4, h: 8.2, color: '#e8283a', name: 'porta-escola' }); bx(s, 9, 0.4, 3.2, '#ffffff', 0, 9.0, -18.6); for (const sx of [-1, 1]) { const col = bx(s, 0.5, 9, 0.5, '#ffffff', sx * 4.0, 4.5, -17.4); obst(s, col, 'coluna'); }
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(10, 2.2), new THREE.MeshStandardMaterial({ map: textTex('ESCOLA', { bg: '#2a62d8', color: '#ffffff', w: 1024, h: 225, size: 0.8 }) })); sign.position.set(0, 12.6, -19.9); s.add(sign);
  { const cl = FURN.wallClock(s, 0, 17.4, -19.88, 0, { h: 10, m: 10 }); }
  // court furniture
  for (const hx of [-14.5, 14.5]) { const hp = new THREE.Group(); s.add(hp); hp.position.set(hx, 0, 6); const pole = bx(hp, 0.35, 9, 0.35, '#e8e8e8', hx < 0 ? -1.2 : 1.2, 4.5, 0); bx(hp, 0.2, 2.6, 3.6, '#ffffff', hx < 0 ? -0.9 : 0.9, 9.2, 0); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.06, 8, 24), mat('#e8743a')); rim.rotation.x = Math.PI / 2; rim.position.set(hx < 0 ? 0 : 0, 8.4, 0); hp.add(rim); obst(s, pole, 'poste'); }
  const planter = (x, z) => { const pl = bx(s, 3.4, 1.0, 3.4, '#c86a3a', x, 0.5, z, { r: 0.1 }); obst(s, pl, 'árvore'); tree(s, x, z, 0.95); };
  planter(-22, -10); planter(22, -10); planter(-22, 16); planter(22, 16);
  bench(s, s, -24, 3, Math.PI / 2); bench(s, s, 24, 3, -Math.PI / 2); for (const b of s.children.slice(-2)) obst(s, b, 'banco');
  flowerBed(s, s, -14, -17.6, 9); flowerBed(s, s, 14, -17.6, 9); trashCan(s, s, 7.6, -16.4); trashCan(s, s, -27, 10);
  // fence with a gate (z 30), street, houses, skyline (surroundRows), hills + skyline behind the school
  const fence = new THREE.Group(); s.add(fence); for (let x = -46; x <= 46; x += 1.2) { if (Math.abs(x) < 6) continue; bx(fence, 0.14, 4.2, 0.14, '#2a8a5a', x, 2.1, 30, { r: 0 }); } for (const y of [0.8, 3.8]) for (const sx of [-1, 1]) bx(fence, 39.6, 0.2, 0.2, '#2a8a5a', sx * 26.2, y, 30, { r: 0 });
  for (const sx of [-1, 1]) { const gp = bx(fence, 0.8, 5.4, 0.8, '#f4f0e8', sx * 6.4, 2.7, 30); obst(s, gp, 'portao'); }
  surroundRows(s, -40, 52, false); skyline(s, -140, 140, -90, false); for (const [hx, hz, r, h, col] of [[-60, -75, 30, 30, '#5aa860'], [10, -80, 36, 40, '#4a9a58'], [80, -70, 28, 26, '#62b068'], [-110, 0, 30, 30, '#5aa860'], [110, 10, 30, 32, '#4a9a58']]) hill(s, hx, hz, r, h, col);
  for (const sx of [-1, 1]) for (const z of [-30, -5, 20]) tree(s, sx * 58, z, 1.2);
  s.userData.door = dr; s.userData.backWing = back; return s; }
// student desk: top + THIN apron (knees of a seated kid pass under it) + 4 legs
function schoolDesk(p, s, x, z) { const g = new THREE.Group(); p.add(g); g.position.set(x, 0, z); bx(g, 3.2, 0.2, 2.2, '#f4d06a', 0, SC.table - 0.1, 0); bx(g, 3.0, 0.26, 1.9, '#4a6aa8', 0, SC.table - 0.33, -0.05); for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(g, 0.15, SC.table - 0.2, 0.15, '#606a78', sx * 1.4, (SC.table - 0.2) / 2, sz * 0.9);
  obst(s, g, 'carteira'); return g; }
// ======================= CLASSROOM =======================
// room x -16..16, z -12..20 (cz 4). Board on the back wall (z -11.6). Desks: rows z 1.0/6.4/11.8, cols x -10.5/-4.3/1.9/8.1; chairs at z+1.85 (students face -z).
export function classroom() { const s = new THREE.Scene(); s.background = new THREE.Color('#bfe0ff'); const r = room(s, { w: 32, d: 32, cz: 4, front: true, wall: '#ffd25a', trim: '#2a62d8', floorTex: TEX.planks('#b07a4a', [4, 4]), windows: [{ wall: 'left', x: -2, w: 4, h: 4.4 }, { wall: 'left', x: 7, w: 4, h: 4.4 }], doors: [{ wall: 'right', x: -6, name: 'sala', color: '#e8283a' }] }); const G = r.group;
  s.userData.board = chalkBoard(G, -1, 6.6, -11.55, 0, { timeline: true }); FURN.wallClock(G, 9, 8.9, -11.62, 0, { h: 7, m: 30 });
  poster(G, -12.5, 8.2, -11.62, 0, 3, 3.8, P1('#2a8ad8', '#f4d03a', '#ffffff')); poster(G, 13.0, 6.2, -11.62, 0, 2.4, 3.2, P2('#e84a6a', '#ffffff'));
  poster(G, 15.62, 7.6, 6.5, -Math.PI / 2, 3.2, 2.6, P1('#3ab04a', '#ffffff', '#f4d03a')); poster(G, 15.62, 7.6, 13, -Math.PI / 2, 3.2, 2.6, P2('#8a3ad8', '#f4d03a'));
  const td = new THREE.Group(); G.add(td); td.position.set(8.5, 0, -6.0); bx(td, 5.4, 0.25, 2.6, '#c83a3a', 0, SC.table - 0.12, 0); bx(td, 5.2, SC.table - 0.25, 0.2, '#9a2a2a', 0, (SC.table - 0.25) / 2, -1.1); for (const sx of [-1, 1]) bx(td, 0.25, SC.table - 0.25, 2.4, '#9a2a2a', sx * 2.5, (SC.table - 0.25) / 2, 0); obst(s, td, 'mesa da professora');
  const apple = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), mat('#3ab04a')); apple.position.set(-1.8, SC.table + 0.3, 0.5); td.add(apple);
  const seats = []; const dcol = ['#2a8ad8', '#e8743a', '#3ab04a', '#b84ae8']; for (let row = 0; row < 3; row++) for (let col = 0; col < 4; col++) { const x = -6.9 + col * 4.6, z = 1.0 + row * 5.4; schoolDesk(G, s, x, z); FURN.chair(G, s, x, z + 1.85, Math.PI, { color: dcol[(row + col) % 4] }); seats.push({ x, z: z + 1.85, dz: z, row, col }); }
  FURN.rug(G, 2, -6.5, 10, 4, '#e84a6a', '#f4d03a'); FURN.shelf(G, s, -14.6, 14, Math.PI / 2, { seed: 7, w: 4, h: 6 }); s.userData.seats = seats;
  interiorLight(s, { pos: [0, 10.4, 2], i: 170 }); const sun = new THREE.DirectionalLight('#fff0d0', 1.6); sun.position.set(-30, 20, 6); sun.target.position.set(0, 0, 0); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); s.add(sun, sun.target); s.userData.room = r; s.userData.door = r.doors.sala; return s; }
// ======================= CORRIDOR =======================
// room x -8..8, z -28..28. Lockers on the left wall (faces +x) z -16..16; HIS locker at z 2 (x -7.0). Right wall: classroom door z -10, principal z 12.
export const HL = { locker: V(-7.05, 0, 2), office: V(8, 0, -12), classDoor: V(8, 0, 10) };
export function corridor() { const s = new THREE.Scene(); s.background = new THREE.Color('#bfe0ff');
  const r = room(s, { w: 16, d: 56, front: true, wallTex: TEX.plaster('#5ac8c0', [4, 2]), trim: '#f4c03a', floorTex: TEX.tiles('#f4f0e8', '#e84a4a', [6, 20]), doors: [{ wall: 'right', x: 10, name: 'sala', color: '#e8283a', sign: 'SALA 5' }, { wall: 'right', x: -12, name: 'diretoria', color: '#8a3ad8', sign: 'DIRETORIA' }, { wall: 'front', x: 0, name: 'saida', color: '#2a62d8' }], windows: [{ wall: 'back', x: 0, w: 5, h: 4.4 }, { wall: 'right', x: 0, w: 4, h: 4.4 }], hall: '#f4e8d0', lampZ: -14 }); const G = r.group;
  const cols = ['#e83a3a', '#f4a03a', '#f4d03a', '#3ab04a', '#6a3ad8', '#d83aa8'];
  FURN.lockers(G, s, -7.0, -8.5, Math.PI / 2, { n: 13, colors: cols }); FURN.lockers(G, s, -7.0, 11.5, Math.PI / 2, { n: 11, colors: cols.slice(2).concat(cols.slice(0, 2)) });
  const lk = heroLocker(s, '#2a8ad8'); G.add(lk); lk.position.set(-6.9, 0, 2.25); lk.rotation.y = Math.PI / 2; s.userData.locker = lk; const box = shoeBox(); lk.add(box); box.position.set(0, 3.38, 0.05); box.rotation.y = Math.PI / 2; box.scale.setScalar(0.66); s.userData.box = box;
  s.userData.day = dayBoard(G, 0, 10.0, -27.55, 0); plaque(G, 7.62, 9.6, 10.0, -Math.PI / 2, 'SALA 5', { w: 2.4, h: 0.8, board: '#e8283a' }); plaque(G, 7.62, 9.6, -12.0, -Math.PI / 2, 'DIRETORIA', { w: 3.2, h: 0.8, board: '#8a3ad8' });
  // bulletin board (cork) with pinned papers + drawings
  const bb = new THREE.Group(); G.add(bb); bb.position.set(7.62, 5.4, 20); bb.rotation.y = -Math.PI / 2; bx(bb, 6, 3.6, 0.15, '#c8904a', 0, 0, 0, { r: 0.05 }); const pc = ['#ffffff', '#ffd040', '#8ad0ff', '#ff9ac8', '#9ae06a']; for (let i = 0; i < 8; i++) bx(bb, 1.1, 1.3, 0.04, pc[i % 5], -2.1 + (i % 4) * 1.4, i < 4 ? 0.8 : -0.8, 0.1 + i * 0.002, { r: 0 });
  for (let z = -22; z <= 22; z += 11) { const l = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.15, 1.0), mat('#fffbe8', { em: '#fff4d0', ei: 1.2 })); l.position.set(0, 11.8, z); G.add(l); }
  interiorLight(s, { pos: [0, 10.2, -6], i: 150 }); const l2 = new THREE.PointLight('#fff0d8', 110, 36, 1.4); l2.position.set(0, 10.2, 14); s.add(l2); s.userData.room = r; s.userData.doors = r.doors; return s; }
// ======================= HIS BEDROOM (night) =======================
// room x -11..11, z -9..15 (cz 3). Window (open frame + inner sill) on the back wall at x 2 (sill top y 3.4, sill z -8.25). Desk x 7.5 z -6.6 (lamp). Bed x -6.5. Door right wall z 8.
export const BR = { sill: V(2, 3.42, -8.0), desk: V(7.5, 0, -6.6), chair: V(7.5, 0, -4.7), door: V(11, 0, 8) };
export function bedroom() { const s = new THREE.Scene(); s.background = new THREE.Color('#0e1640');
  const r = room(s, { w: 22, d: 24, cz: 3, front: true, wallTex: TEX.dots('#3a48b8', '#ffe890', [6, 3]), trim: '#f4c03a', floorTex: TEX.planks('#a8683a', [3, 3]), holes: [{ wall: 'back', x: 2, w: 5.0, y: 3.4, h: 4.6 }], doors: [{ wall: 'right', x: 5, name: 'porta', color: '#e8743a', inward: true }], hall: '#4a3a5a', lampX: 0, lampZ: 2 }); const G = r.group;
  // window frame in the hole + inner sill + outside (night street, moon, stars)
  const wf = new THREE.Group(); G.add(wf); wf.position.set(2, 3.4, -9); for (const [w, h, x, y] of [[5.4, 0.3, 0, -0.05], [5.4, 0.3, 0, 4.65], [0.3, 4.9, -2.6, 2.3], [0.3, 4.9, 2.6, 2.3], [0.16, 4.6, 0, 2.3]]) bx(wf, w, h, 0.7, '#f6f4ee', x, y, 0, { r: 0.02 });
  const sill = bx(wf, 5.9, 0.2, 1.4, '#ffffff', 0, -0.1, 0.75, { r: 0.04 }); obst(s, sill, 'parapeito'); s.userData.sill = sill;
  const mn = moon(); mn.position.set(10, 22, -70); s.add(mn); for (let i = 0; i < 50; i++) { const st = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffffff' })); st.position.set(-30 + (i * 13) % 60, 10 + (i * 7) % 22, -50 - (i * 11) % 30); s.add(st); }
  { const hs = new THREE.Group(); s.add(hs); for (let k = 0; k < 7; k++) { const x = -27 + k * 9; bx(hs, 8, 10 + (k % 3) * 4, 8, ['#2a2a50', '#3a2a5a', '#2a3a5a'][k % 3], x, 5 + (k % 3) * 2, -36, { r: 0 }); for (let w = 0; w < 4; w++) { const wl = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.4), new THREE.MeshBasicMaterial({ color: w % 3 ? '#ffd070' : '#ffb850' })); wl.position.set(x - 2 + (w % 2) * 4, 4 + Math.floor(w / 2) * 4, -31.9); hs.add(wl); } } const gr = new THREE.Mesh(new THREE.BoxGeometry(120, 0.2, 40), mat('#1a2a3a')); gr.position.set(0, -0.5, -30); gr.userData.ground = true; s.add(gr); }
  // furniture
  FURN.bed(G, s, -6.5, -5.4, 0, { quilt: '#e8743a', w: 4.2 }); FURN.rug(G, 0, 3, 8, 5, '#8a3ad8', '#f4c03a'); FURN.shelf(G, s, -10.2, 9, Math.PI / 2, { seed: 11, w: 4, h: 6 });
  const desk = FURN.table(G, s, BR.desk.x, BR.desk.z, 0, { w: 4.2, d: 2.4, wood: '#b07040' }); FURN.chair(G, s, BR.chair.x, BR.chair.z, Math.PI, { color: '#f4843a' }); s.userData.desk = desk;
  // desk lamp (warm) + its light
  const lp = new THREE.Group(); G.add(lp); lp.position.set(9.0, SC.table, -7.2); bx(lp, 0.7, 0.12, 0.7, '#2a2a30', 0, 0.06, 0); const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 8), mat('#2a2a30')); arm.position.set(0, 0.9, 0); lp.add(arm); const shade = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.6, 18, 1, true), new THREE.MeshStandardMaterial({ color: '#f4c03a', side: THREE.DoubleSide, emissive: '#ffd080', emissiveIntensity: 0.6 })); shade.position.set(-0.3, 1.75, 0.2); shade.rotation.z = 0.5; lp.add(shade);
  const dl = new THREE.PointLight('#ffc070', 16, 14, 1.5); dl.position.set(8.4, SC.table + 1.6, -6.6); s.add(dl); s.userData.deskLight = dl;
  photoFrame(G, -6.5, 8.4, -8.62, 0, 1, 1.8, 1.4);
  const moonL = new THREE.DirectionalLight('#8ab0ff', 1.0); moonL.position.set(6, 14, -30); moonL.target.position.set(2, 2, -4); moonL.castShadow = true; s.add(moonL, moonL.target);
  s.add(new THREE.HemisphereLight('#7a8ae8', '#3a2a40', 0.65)); const top = new THREE.PointLight('#ffd8b0', 26, 30, 1.2); top.position.set(0, 9, 6); s.add(top); s.userData.top = top;
  s.userData.room = r; s.userData.door = r.doors.porta; return s; }
export function buildSets10() { return { yard: yard(), cls: classroom(), hall: corridor(), room: bedroom() }; }
