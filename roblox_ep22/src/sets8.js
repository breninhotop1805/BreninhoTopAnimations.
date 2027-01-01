// EP08 "O muro" — new sets. 360° worlds, saturated colour, every solid piece is an obstacle.
//  yardSet: the two BACKYARDS side by side (his blue house, Seu Aurélio's purple house), the brick WALL between them (the cookie
//           waits on its cap), his climbing tree with a branch, bike, swing, flowers; Aurélio's side: veg garden, lit kitchen window.
//  aurKitchen: small kitchen with YELLOW TILES, stove + pot (cinnamon), the cookie JAR on the table, plates, door on the right wall.
//  librarySet: tall colourful shelves, reading armchair (the teacher is reborn hugging a book).
//  officeSet: night office (parents working late): two desks with laptops, wall clock at 8, city lights in the windows.
import * as THREE from 'three';
import { SC, mat, bx, obst, canvasTex, TEX, textTex, FURN, room, house, daylight, interiorLight } from './kit.js';
import { skyDome, clouds, tree, hill, skyline, surroundRows } from './sets.js';
import { fence } from './props6.js';
import { stove, photoFrame } from './props7.js';
import { brickWall, stockPot, cookieJar, napkin, bicycle, book, plaque } from './props8.js';
import { plate } from './props5.js';
import { stackPapers } from './props3.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const flowerBed = (p, x, z, w, cols) => { const g = new THREE.Group(); p.add(g); g.position.set(x, 0, z); bx(g, w, 0.5, 1.4, '#7a4a2a', 0, 0.25, 0, { r: 0.08 }); for (let i = 0; i < Math.round(w * 1.6); i++) { const fx = -w / 2 + 0.35 + i * (w - 0.7) / Math.max(1, Math.round(w * 1.6) - 1);
  const st = bx(g, 0.08, 0.7, 0.08, '#3a9a3a', fx, 0.8, (i % 2 ? 0.25 : -0.25), { r: 0 }); const f = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 8), mat(cols[i % cols.length], { em: cols[i % cols.length], ei: 0.08 })); f.position.set(fx, 1.2, (i % 2 ? 0.25 : -0.25)); f.castShadow = true; g.add(f); } return g; };
const bush = (p, x, z, r = 1.4, col = '#3aa84a') => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat(col, { rough: 0.85 })); m.position.set(x, r * 0.75, z); m.castShadow = true; p.add(m); return m; };
// ======================= BACKYARDS =======================
// world map: house facades (back side) at z = -16 facing +z; HIS house x 0 (w 16), AURÉLIO x 17.5 (w 16, purple). WALL at x = 8.75 from z -15.6 to 14,
// height 4.4 (cap top 4.7). His yard x < 8.75, Aurélio's x > 8.75. Climbing tree at (-3.5, 2.0) with a branch toward +x at y 5.0. Back fence z = 16.
export const WALLX = 8.75, WALLTOP = 4.7, COOKIE = V(8.75, 4.7, 3.6);
export function yardSet() { const s = new THREE.Scene(); skyDome(s, '#2f86e8', '#8fcaf4');
  const sun = daylight(s, { sunPos: [-40, 60, 30] }); sun.shadow.camera.left = -60; sun.shadow.camera.right = 60; sun.shadow.camera.top = 60; sun.shadow.camera.bottom = -60; sun.shadow.camera.updateProjectionMatrix(); clouds(s, [[-40, 60, 80, 2], [30, 70, 90, 2.4], [70, 55, -90, 1.8], [-70, 65, -100, 2.2]]);
  const gt = canvasTex(256, 256, (q, w, h) => { q.fillStyle = '#5ab84a'; q.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { q.fillStyle = ['#4aa83a', '#6ac85a', '#52b042'][i % 3]; q.fillRect((i * 37) % w, (i * 91) % h, 3, 7); } }, [60, 60]);
  const gr = new THREE.Mesh(new THREE.BoxGeometry(400, 0.2, 400), new THREE.MeshStandardMaterial({ map: gt, roughness: 1 })); gr.position.set(0, -0.1, 0); gr.receiveShadow = true; gr.userData.ground = true; s.add(gr);
  const row = [[-34, 16, '#f6c25a', '#c83a2a'], [-17, 16, '#8fd47a', '#2a6ab0'], [0, 16, '#7ec8f0', '#2a5ab0'], [17.5, 16, '#b89cf0', '#3a6a3a'], [34.5, 16, '#f2a4c8', '#3a8a5a'], [51.5, 16, '#f08a5a', '#2a8a8a']];
  const H = row.map(([x, w, c, sh], i) => house(s, s, { x, z: -16, w, color: c, shutters: sh, doorX: i === 3 ? -2.7 : 2.88, flowers: i % 2 === 0, roof: ['#c8502a', '#a84a3a', '#d8603a'][i % 3], alt: i % 2, balcony: false }));
  s.userData.ours = H[2]; s.userData.aur = H[3];
  // Aurélio's kitchen window glows warm (yellow tiles inside)
  { const l = new THREE.PointLight('#ffd070', 30, 10, 1.6); l.position.set(17.5 + 4.8, 5.6, -16.8); s.add(l); }
  // THE WALL (muro) + the cookie spot on the cap
  s.userData.wall = brickWall(s, s, WALLX, -15.4, WALLX, 14.0, 4.4); bx(s, 0.9, 4.8, 0.9, '#f4ead8', WALLX, 2.4, 14.2, { r: 0.08 });
  // back fence + hedges between the other yards
  fence(s, s, -40, 60, 16.2, null, { col: '#f4f0e8' }); for (const hx of [-8.6, 26.2]) for (let z = -13; z < 15; z += 2.6) bush(s, hx, z, 1.3, z % 2 ? '#3aa84a' : '#2f9a40');
  // HIS yard: climbing tree with a branch, bike leaning on the house, swing frame, flowers, toys
  { const t = new THREE.Group(); s.add(t); t.position.set(-3.5, 0, 2.0); const tr = bx(t, 1.3, 9.5, 1.3, '#7a4a2a', 0, 4.75, 0, { r: 0.12 }); obst(s, tr, 'árvore');
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.45, 5.4, 10), mat('#7a4a2a')); br.rotation.z = -Math.PI / 2 + 0.06; br.position.set(3.0, 4.95, 0); br.castShadow = true; t.add(br); s.userData.branch = { x: -3.5 + 2.9, y: 5.2, z: 2.0 };
    for (const [px, py, pz, r, c] of [[0, 10.6, 0, 3.4, '#3ea84a'], [-2.6, 9.0, 0.4, 2.5, '#4ab84a'], [-0.6, 12.4, -0.6, 2.2, '#35a040'], [1.2, 11.6, -1.2, 1.8, '#4ab84a'], [-3.4, 10.6, -1.4, 2.0, '#3ea84a']]) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat(c, { rough: 0.8 })); m.position.set(px, py, pz); m.castShadow = true; t.add(m); }
    for (let i = 0; i < 5; i++) { const a = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), mat('#e8283a', { rough: 0.4 })); a.position.set(-1.0 + Math.cos(i * 1.3) * 2.4, 9.6 + (i % 2) * 1.2, Math.sin(i * 1.3) * 2.4 + 0.6); t.add(a); } }
  { const b = bicycle('#2a8ad8'); b.position.set(-6.6, 0, -13.6); b.rotation.set(0, Math.PI / 2, 0.12); s.add(b); }
  flowerBed(s, -4.0, -14.2, 4.0, ['#e84a6a', '#f4c03a', '#ffffff']); bush(s, 6.4, -14.0, 1.2, '#3aa84a');
  { const sw = new THREE.Group(); s.add(sw); sw.position.set(-1.5, 0, 11.0); for (const sx of [-2.2, 2.2]) { const p = bx(sw, 0.3, 6.4, 0.3, '#e84a6a', sx, 3.2, 0); obst(s, p, 'balanço'); } bx(sw, 4.8, 0.3, 0.3, '#e84a6a', 0, 6.4, 0); for (const sx of [-0.6, 0.6]) bx(sw, 0.05, 4.2, 0.05, '#2a2a30', sx, 4.2, 0, { r: 0 }); bx(sw, 1.6, 0.18, 0.6, '#f4c03a', 0, 2.1, 0); }
  // AURÉLIO's yard: vegetable rows, a garden chair, a watering can, the ball that fell over
  for (let i = 0; i < 3; i++) flowerBed(s, 16.5, -6 + i * 4.2, 6.0, i === 1 ? ['#e8283a', '#f4843a'] : ['#3ab04a', '#e8283a', '#f4c03a']);
  FURN.chair(s, s, 13.4, 8.6, -0.8, { color: '#3ab0a0' }); { const b = new THREE.Mesh(new THREE.SphereGeometry(0.6, 20, 14), new THREE.MeshPhysicalMaterial({ color: '#ffffff', map: canvasTex(128, 64, (q, w, h) => { q.fillStyle = '#ffffff'; q.fillRect(0, 0, w, h); q.fillStyle = '#e8283a'; for (let i = 0; i < 6; i++) { q.beginPath(); q.arc(i * 24 + 10, (i % 2) * 30 + 16, 9, 0, 7); q.fill(); } }), roughness: 0.4, clearcoat: 0.5 }));
    b.position.set(15.4, 0.6, 11.0); b.castShadow = true; s.add(b); s.userData.ball = b; }
  // world beyond: houses behind the back fence, rows to the sides, skyline, hills
  surroundRows(s, 16, 34, false); for (const ex of [-1, 1]) for (let k = 0; k < 3; k++) { const b = house(s, s, { x: ex * 72, z: -10 + k * 15, w: 14, color: ['#f2a4c8', '#7ec8f0', '#f6c25a'][k], shutters: '#2a5ab0' }); b.group.rotation.y = -ex * Math.PI / 2; }
  skyline(s, -120, 120, -70, false); for (let i = 0; i < 10; i++) hill(s, -180 + i * 40, -110 - (i % 3) * 10, 30 + (i % 4) * 6, 28 + (i % 3) * 10, '#6ac85a');
  for (const tx of [-24, 40]) tree(s, tx, 6, 0.9);
  { const keep = new Set(); s.traverse(o => { if (o.isPointLight && o.position.x > 20 && o.position.x < 25 && o.position.z < -16) keep.add(o); }); const rm = []; s.traverse(o => { if (o.isPointLight && !keep.has(o)) rm.push(o); }); rm.forEach(o => o.removeFromParent()); }
  return s; }
// ======================= AURÉLIO's KITCHEN (yellow tiles) =======================
// room centre z 3 (z -8..14), x -11..11. Door on the RIGHT wall at z -1 (he comes in from the hall, opens INTO the kitchen).
// Table (0, 1.6), HIS chair at (0, -0.6) facing +z (he faces the camera), the JAR on the table at (-1.6, 2.4+, 1.4). Stove + pot at the back (5.0, -6.8).
export const AK = { chair: { x: 0, z: -0.6, ry: 0 }, table: V(0, 0, 1.6), jar: V(-1.7, SC.table, 1.5), plateSpot: V(0.0, SC.table, 0.9), stove: V(5.0, 0, -6.8), plates: V(-0.6, 2.95, -6.6) };
export function aurKitchen(o = {}) { const s = new THREE.Scene(); s.background = new THREE.Color(o.bg || '#9ad0f4');
  const r = room(s, { w: 22, d: 22, cz: 3, front: true, night: o.night, wallTex: o.wallTex || TEX.tiles('#f4c81e', '#ffe26a', [9, 5]), trim: '#2a62d8', floorTex: TEX.tiles('#2a62d8', '#f4f4f0', [6, 6]), windows: [{ wall: 'left', x: 1, w: 4.4, h: 4.4 }], doors: [{ wall: 'right', x: -4, name: 'porta', color: '#9a5a2a', inward: true }], hall: '#f4d8a8' }); const G = r.group;
  const st = stove(G, s, AK.stove.x, AK.stove.z, 0); st.userData.kettle.visible = false; const pot = stockPot(); pot.position.set(0.85, 2.86, 0.55); st.add(pot); s.userData.stove = st; s.userData.pot = pot;
  const ct = new THREE.Group(); G.add(ct); ct.position.set(-2.6, 0, -6.8); const cb = bx(ct, 8.6, 2.7, 2.4, '#3ab0a0', 0, 1.35, 0); bx(ct, 8.9, 0.25, 2.6, '#f4f0e8', 0, 2.82, 0.05); for (let i = 0; i < 3; i++) bx(ct, 2.4, 2.2, 0.08, '#2a9a8a', -2.8 + i * 2.8, 1.3, 1.23, { r: 0.03 }); obst(s, cb, 'balcao');
  bx(ct, 8.6, 2.6, 1.4, '#3ab0a0', 0, 8.6, -0.5); for (let i = 0; i < 3; i++) bx(ct, 2.6, 2.3, 0.08, '#2a9a8a', -2.8 + i * 2.8, 8.6, 0.24, { r: 0.03 });
  for (let i = 0; i < 6; i++) { const pl = plate(false, '#ffffff'); pl.position.set(AK.plates.x + 2.6, AK.plates.y - 0.05 + i * 0.13, AK.plates.z + 6.8 - 0.05); pl.scale.setScalar(0.9); ct.add(pl); }
  const canis = [['#e8283a', -3.6], ['#f4843a', -2.6], ['#3a8ad8', -1.6]]; for (const [c, x] of canis) { const cn = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.8, 18), mat(c, { rough: 0.35 })); cn.position.set(x, 3.35, -0.5); cn.castShadow = true; ct.add(cn); }
  const tb = FURN.table(G, s, AK.table.x, AK.table.z, 0, { w: 5.0, d: 3.4, cloth: '#e8283a' }); s.userData.table = tb; FURN.chair(G, s, AK.chair.x, AK.chair.z, AK.chair.ry, { color: '#f4843a' }); FURN.chair(G, s, -3.3, 1.6, Math.PI / 2, { color: '#f4843a' });
  const jar = cookieJar(); jar.position.copy(AK.jar); jar.scale.setScalar(1.1); G.add(jar); s.userData.jar = jar; for (let i = 0; i < 3; i++) { const n = napkin(); n.set(1); n.position.set(1.6, SC.table + 0.03 + i * 0.035, 2.5); n.rotation.y = i * 0.3; n.scale.setScalar(0.7); G.add(n); }
  const pl = plate(false, '#ffffff'); pl.visible = false; G.add(pl); s.userData.plate = pl;
  FURN.wallClock(G, -6.0, 9.2, -7.64, 0, { h: 4, m: 20 }); photoFrame(G, 10.62, 7.6, 7.0, -Math.PI / 2, 0, 1.6, 2.0); FURN.rug(G, 0, 6.6, 6, 3, '#3ab04a', '#f4c03a');
  for (const [px, c] of [[-9.7, '#e84a6a']]) { const pot2 = new THREE.Group(); G.add(pot2); pot2.position.set(px, 0, 7.5); bx(pot2, 1.2, 1.2, 1.2, '#c8583a', 0, 0.6, 0, { r: 0.12 }); const lf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.85, 1), mat('#3aa84a')); lf.position.y = 2.0; pot2.add(lf); obst(s, pot2, 'vaso'); }
  const lampC = new THREE.Mesh(new THREE.ConeGeometry(1.3, 1.0, 24, 1, true), mat('#e8283a', { side: THREE.DoubleSide })); lampC.position.set(0, 9.6, 1.6); G.add(lampC); bx(G, 0.06, 1.9, 0.06, '#26262e', 0, 11.05, 1.6, { r: 0 });
  const warm = new THREE.PointLight('#ffd8a0', 50, 18, 1.4); warm.position.set(0, 8.6, 2.0); s.add(warm); const stl = new THREE.PointLight('#ffb070', 18, 8, 1.5); stl.position.set(AK.stove.x, 5.6, AK.stove.z + 3); s.add(stl);
  interiorLight(s, { pos: [1.0, 10.4, 8.0], i: 105 }); const sun = new THREE.DirectionalLight('#fff0d0', 1.4); sun.position.set(-30, 20, 4); sun.castShadow = true; s.add(sun, sun.target); s.userData.room = r; s.userData.door = r.doors.porta; return s; }
// ======================= LIBRARY =======================
export const LIB = { chair: { x: 1.0, z: -3.4, ry: 0 } };
export function librarySet() { const s = new THREE.Scene(); s.background = new THREE.Color('#9ad0f4');
  const r = room(s, { w: 28, d: 26, cz: 3, front: true, wall: '#3aa8a0', trim: '#f4c03a', floorTex: TEX.planks('#a8683a', [4, 4]), windows: [{ wall: 'left', x: 2, w: 4.4, h: 5 }] }); const G = r.group;
  for (let i = 0; i < 5; i++) FURN.shelf(G, s, -10.4 + i * 5.2, -8.4, 0, { w: 4.8, h: 9.4, seed: 11 + i, wood: ['#8a4a22', '#9a5a32'][i % 2] }); for (let i = 0; i < 2; i++) FURN.shelf(G, s, 12.6, -1.5 + i * 5.2, -Math.PI / 2, { w: 4.8, h: 9.4, seed: 21 + i });
  const ac = FURN.sofa(G, s, LIB.chair.x, LIB.chair.z, 0, { color: '#e84a6a', w: 3.6 }); s.userData.armchair = ac; FURN.rug(G, 1, 1.0, 9, 5, '#8a3ad8', '#f4c03a');
  const tb = FURN.table(G, s, -7.0, 2.5, 0, { w: 5, d: 3, wood: '#7a4a22' }); for (const [lx, lc] of [[-8.4, '#3ab04a'], [-5.6, '#3ab04a']]) { const lg = new THREE.Group(); G.add(lg); lg.position.set(lx, SC.table, 2.5); bx(lg, 0.1, 1.0, 0.1, '#c8a040', 0, 0.5, 0, { r: 0 }); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.55, 0.45, 16, 1, true), mat(lc, { side: THREE.DoubleSide, em: '#2a8a2a', ei: 0.2 })); sh.position.y = 1.05; lg.add(sh); }
  for (let i = 0; i < 4; i++) { const b = book(['#e8283a', '#2a62d8', '#f4c03a', '#3ab04a'][i]); b.position.set(-7.6 + i * 0.5, SC.table + 0.17 + (i % 2) * 0.32, 2.2); b.rotation.set(-Math.PI / 2, 0, i * 0.4); G.add(b); }
  for (const z of [1.2, 3.8]) FURN.chair(G, s, -10.7, z, Math.PI / 2, { color: '#f4843a' }); FURN.nightstand(G, s, 4.6, -4.8, 0, { lit: true, shade: '#ffd060' });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.4), new THREE.MeshStandardMaterial({ map: textTex('BIBLIOTECA', { color: '#ffffff', bg: '#c8283a', w: 1024, h: 240, size: 0.7 }) })); sg.position.set(0, 10.6, -9.68); G.add(sg);
  const warm = new THREE.PointLight('#ffd8a0', 40, 18, 1.4); warm.position.set(4.4, 6, -2); s.add(warm); interiorLight(s, { pos: [0, 10.4, 2], i: 105 }); const sun = new THREE.DirectionalLight('#fff0d0', 1.5); sun.position.set(-30, 18, 4); sun.castShadow = true; s.add(sun, sun.target); s.userData.room = r; return s; }
// ======================= OFFICE at night (parents working late) =======================
export const OFF = { seats: [{ x: -3.0, z: -3.4, ry: 0 }, { x: 3.0, z: -3.4, ry: 0 }] };
const laptop = (p, x, y, z, ry) => { const g = new THREE.Group(); p.add(g); g.position.set(x, y, z); g.rotation.y = ry; bx(g, 1.6, 0.08, 1.1, '#c8ccd4', 0, 0.04, 0, { r: 0.03 }); const lid = new THREE.Group(); g.add(lid); lid.position.set(0, 0.08, -0.52); lid.rotation.x = -0.25; bx(lid, 1.6, 1.05, 0.06, '#c8ccd4', 0, 0.52, -0.03, { r: 0.03 });
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.9), new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(128, 80, (q, w, h) => { q.fillStyle = '#4a8ae8'; q.fillRect(0, 0, w, h); q.fillStyle = '#ffffff'; q.fillRect(8, 8, 70, 50); q.fillStyle = '#f4c03a'; q.fillRect(84, 8, 36, 30); q.fillStyle = '#8a9ab8'; for (let i = 0; i < 5; i++) q.fillRect(14, 16 + i * 8, 30 + (i * 13) % 30, 3); }) })); sc.position.set(0, 0.52, 0.01); lid.add(sc); g.userData.screen = sc; return g; };
export function officeSet() { const s = new THREE.Scene(); s.background = new THREE.Color('#141a3a');
  const r = room(s, { w: 24, d: 22, cz: 3, front: true, wall: '#5a8ad8', trim: '#f4c03a', floorTex: TEX.tiles('#3a3a5a', '#4a4a6a', [6, 6]), windows: [{ wall: 'back', x: -6, w: 5, h: 5 }, { wall: 'back', x: 6, w: 5, h: 5 }], night: true }); const G = r.group;
  skyline(s, -60, 60, -30, true); for (const z of [-40]) skyline(s, -60, 60, z, true);
  s.userData.desks = []; for (const st of OFF.seats) { const d = FURN.table(G, s, st.x, st.z + 2.4, 0, { w: 4.2, d: 2.4, wood: '#e8e8ee' }); const lp = laptop(G, st.x, SC.table, st.z + 2.0, Math.PI); FURN.chair(G, s, st.x, st.z, st.ry, { color: '#26262e' }); stackPapers(G, st.x + 1.4, SC.table, st.z + 2.6, 7); const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.45, 14), mat('#e8283a')); mug.position.set(st.x - 1.4, SC.table + 0.22, st.z + 2.6); G.add(mug); s.userData.desks.push(lp); }
  s.userData.clock = FURN.wallClock(G, 0, 8.8, -7.64, 0, { h: 8, m: 5, rim: '#26262e' }); FURN.shelf(G, s, -10.6, 4, Math.PI / 2, { seed: 31, w: 4, h: 6 }); for (const px of [9.6]) { const pot = new THREE.Group(); G.add(pot); pot.position.set(px, 0, -6.2); bx(pot, 1.2, 1.4, 1.2, '#f4f4f0', 0, 0.7, 0, { r: 0.12 }); const lf = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 1), mat('#3aa84a')); lf.position.y = 2.3; pot.add(lf); obst(s, pot, 'vaso'); }
  for (const st of OFF.seats) { const dl = new THREE.PointLight('#ffe0b0', 26, 9, 1.5); dl.position.set(st.x, 6.4, st.z + 3.2); s.add(dl); const sh = new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.7, 20, 1, true), mat('#f4c03a', { side: THREE.DoubleSide, em: '#f4c03a', ei: 0.3 })); sh.position.set(st.x, 9.2, st.z + 2.6); G.add(sh); bx(G, 0.05, 2.6, 0.05, '#26262e', st.x, 10.7, st.z + 2.6, { r: 0 }); }
  const hemi = new THREE.HemisphereLight('#8a9ae8', '#2a2a40', 0.6); s.add(hemi); const top = new THREE.PointLight('#cfe0ff', 30, 26, 1.2); top.position.set(0, 9.5, 5); s.add(top); const moonL = new THREE.DirectionalLight('#8ab0ff', 0.6); moonL.position.set(-10, 14, -30); moonL.castShadow = true; s.add(moonL, moonL.target);
  s.userData.room = r; return s; }
