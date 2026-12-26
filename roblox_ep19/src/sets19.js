// EP19 "Mãos grudadas" — sets. Every set is a closed room or a 360° world.
//  yard  (sets10 pátio, 360°) + STAGE with mic in front of the school door, soccer goal on the court, the FIRE TRUCK on the street outside the gate
//  cls   classroom with DOUBLE desks (2 seats each: the stuck pair shares one), chalkboard, wall calendar
//  hall  corridor (sets10) + BALÉ plaque over the far door, Valentine hearts on the walls
//  caf   cafeteria: serving counter (pots, trays, sneeze guard), long tables + benches, menu board, colorful tiles
//  bal   ballet studio: lilac walls, barres, big mirror panel, piano, wooden floor
//  room  HIS bedroom at night (sets10) — flashback: writing her name
import * as THREE from 'three';
import { SC, mat, bx, obst, canvasTex, TEX, textTex, FURN, room, interiorLight, win, WORLD_FONT } from './kit.js';
import { yard, corridor, bedroom } from './sets10.js';
import { chalkBoard } from './props10.js';
import { plaque } from './props8.js';
import { goal } from './props6.js';
import { calendar } from './props15.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const poster = (p, x, y, z, ry, w, h, draw) => { const g = new THREE.Group(); p.add(g); g.position.set(x, y, z); g.rotation.y = ry; bx(g, w + 0.16, h + 0.16, 0.06, '#ffffff', 0, 0, 0, { r: 0.02 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: canvasTex(256, Math.round(256 * h / w), draw), roughness: 0.85 })); m.position.z = 0.04; g.add(m); return g; };
const heartPath = (q, x, y, s) => { q.beginPath(); q.moveTo(x, y + s * 0.35); q.bezierCurveTo(x - s * 0.9, y - s * 0.25, x - s * 0.45, y - s * 0.95, x, y - s * 0.45); q.bezierCurveTo(x + s * 0.45, y - s * 0.95, x + s * 0.9, y - s * 0.25, x, y + s * 0.35); q.closePath(); };
// 3D heart (extruded) for wall decorations
export function heart3(col = '#ff3a7a', s = 1) { const sh = new THREE.Shape(); sh.moveTo(0, -0.55); sh.bezierCurveTo(-1.0, 0.1, -0.55, 0.95, 0, 0.45); sh.bezierCurveTo(0.55, 0.95, 1.0, 0.1, 0, -0.55); const g = new THREE.ExtrudeGeometry(sh, { depth: 0.18, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3 }); g.center();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: col, roughness: 0.35, emissive: col, emissiveIntensity: 0.12 })); m.scale.setScalar(s); m.castShadow = true; return m; }
// double desk (two kids side by side): top 6.6 wide, thin apron, 4 legs
function doubleDesk(p, s, x, z) { const g = new THREE.Group(); p.add(g); g.position.set(x, 0, z); bx(g, 6.6, 0.2, 2.2, '#f4d06a', 0, SC.table - 0.1, 0); bx(g, 6.3, 0.26, 1.9, '#4a6aa8', 0, SC.table - 0.33, -0.05); for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(g, 0.15, SC.table - 0.2, 0.15, '#606a78', sx * 3.0, (SC.table - 0.2) / 2, sz * 0.9);
  obst(s, g, 'carteira'); return g; }
// ======================= CLASSROOM =======================
// room x -16..16, z -12..20 (cz 4). Board on the back wall (z -11.6). Double desks: rows z 0.5/6.5/12.5, cols x -7.4/+7.4. Chairs at x±1.65, z+1.85 (students face -z).
// THE PAIR's desk = row 0, col 1 (x 7.4, z 0.5): Bia at x 5.75 (her right hand at +x), HIM at x 9.05 (his left hand at -x... facing -z his LEFT is -x).
export const CL = { pair: V(7.4, 0, 0.5) };
function classroom19() { const s = new THREE.Scene(); s.background = new THREE.Color('#bfe0ff'); const r = room(s, { w: 32, d: 32, cz: 4, front: true, wall: '#ffb84a', trim: '#2a62d8', floorTex: TEX.planks('#b07a4a', [4, 4]), windows: [{ wall: 'left', x: -2, w: 4, h: 4.4 }, { wall: 'left', x: 7, w: 4, h: 4.4 }], doors: [{ wall: 'right', x: -6, name: 'sala', color: '#e8283a' }] }); const G = r.group;
  s.userData.board = chalkBoard(G, -1, 6.6, -11.55, 0, {}); FURN.wallClock(G, 9, 8.9, -11.62, 0, { h: 10, m: 30 });
  poster(G, -12.5, 8.2, -11.62, 0, 3, 3.8, (q, w, h) => { q.fillStyle = '#2a8ad8'; q.fillRect(0, 0, w, h); q.fillStyle = '#f4d03a'; q.beginPath(); q.arc(w * 0.5, h * 0.42, w * 0.26, 0, 7); q.fill(); q.fillStyle = '#ffffff'; q.fillRect(w * 0.15, h * 0.78, w * 0.7, h * 0.08); });
  poster(G, 15.62, 7.6, 6.5, -Math.PI / 2, 3.2, 2.6, (q, w, h) => { q.fillStyle = '#3ab04a'; q.fillRect(0, 0, w, h); q.fillStyle = '#ffffff'; q.font = `900 ${h * 0.5}px ${WORLD_FONT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('A B C', w / 2, h / 2); });
  poster(G, 15.62, 7.6, 13, -Math.PI / 2, 3.2, 2.6, (q, w, h) => { q.fillStyle = '#8a3ad8'; q.fillRect(0, 0, w, h); q.fillStyle = '#f4d03a'; q.font = `900 ${h * 0.45}px ${WORLD_FONT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('1+1=2', w / 2, h / 2); });
  const td = new THREE.Group(); G.add(td); td.position.set(-8.5, 0, -6.6); bx(td, 5.4, 0.25, 2.6, '#c83a3a', 0, SC.table - 0.12, 0); bx(td, 5.2, SC.table - 0.25, 0.2, '#9a2a2a', 0, (SC.table - 0.25) / 2, -1.1); for (const sx of [-1, 1]) bx(td, 0.25, SC.table - 0.25, 2.4, '#9a2a2a', sx * 2.5, (SC.table - 0.25) / 2, 0); obst(s, td, 'mesa da professora');
  const apple = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), mat('#e8283a')); apple.position.set(-1.8, SC.table + 0.3, 0.5); td.add(apple);
  const seats = []; const dcol = ['#2a8ad8', '#e8743a', '#3ab04a', '#b84ae8', '#ff5ab0', '#f4c03a']; let k = 0; for (let row = 0; row < 3; row++) for (const x of [-7.4, 7.4]) { const z = 0.5 + row * 6; doubleDesk(G, s, x, z); for (const sx of [-1.65, 1.65]) { FURN.chair(G, s, x + sx, z + 1.85, Math.PI, { color: dcol[k++ % 6] }); seats.push({ x: x + sx, z: z + 1.85, dz: z, row }); } }
  FURN.rug(G, 0, -7.5, 8, 3, '#e84a6a', '#f4d03a'); FURN.shelf(G, s, -14.6, 14, Math.PI / 2, { seed: 7, w: 4, h: 6 }); s.userData.seats = seats;
  // wall calendar (SEGUNDA..QUINTA / 14 FEV) on the right wall near the board
  const cal = calendar(); G.add(cal); cal.position.set(15.55, 6.6, -4.5); cal.rotation.y = -Math.PI / 2; cal.scale.setScalar(0.62); s.userData.cal = cal;
  interiorLight(s, { pos: [0, 10.4, 2], i: 170 }); const sun = new THREE.DirectionalLight('#fff0d0', 1.6); sun.position.set(-30, 20, 6); sun.target.position.set(0, 0, 0); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); s.add(sun, sun.target); s.add(new THREE.HemisphereLight('#fff4e0', '#8a6a4a', 0.35)); s.userData.room = r; s.userData.door = r.doors.sala; return s; }
// ======================= CAFETERIA =======================
// room x -18..18, z -14..16 (cz 1). Serving counter along the back wall (z -10.5, x -12..4) with the cooks behind it (z -12.6). Long tables along x: z -1 / 7, benches at z ±2.0 from the table centre.
export const CF = { counter: V(-4, 0, -10.5), cookZ: -12.4, frontZ: -8.4, tables: [V(2, 0, -1), V(2, 0, 7)], benchOff: 2.05 };
function cafeteria() { const s = new THREE.Scene(); s.background = new THREE.Color('#bfe0ff');
  const r = room(s, { w: 36, d: 30, cz: 1, front: true, wallTex: TEX.plaster('#4ac8b8', [4, 2]), trim: '#f4c03a', floorTex: TEX.tiles('#ffffff', '#e84a4a', [9, 8]), windows: [{ wall: 'right', x: -4, w: 4.4, h: 4.4 }, { wall: 'right', x: 6, w: 4.4, h: 4.4 }], doors: [{ wall: 'left', x: 6, name: 'refeitorio', color: '#2a62d8' }] }); const G = r.group;
  // back-wall kitchen tiles (lower half) + menu board + fruit posters
  const tile = new THREE.Mesh(new THREE.PlaneGeometry(35, 5), new THREE.MeshStandardMaterial({ map: TEX.tiles('#f4c03a', '#ffffff', [14, 2]), roughness: 0.6 })); tile.position.set(0, 2.5, -13.68); G.add(tile);
  FURN.board(G, 9.5, 8.2, -13.55, 0, { w: 8, h: 3.6, text: ['CARDÁPIO', 'ARROZ · FEIJÃO', 'FRANGO · SUCO'], bg: '#2a3a5a' });
  poster(G, -15.0, 8.6, -13.62, 0, 2.6, 3.2, (q, w, h) => { q.fillStyle = '#ff8a3a'; q.fillRect(0, 0, w, h); q.fillStyle = '#e8283a'; q.beginPath(); q.arc(w * 0.5, h * 0.5, w * 0.3, 0, 7); q.fill(); q.fillStyle = '#3ab04a'; q.fillRect(w * 0.47, h * 0.12, w * 0.06, h * 0.12); });
  poster(G, 17.62, 8.6, 12, -Math.PI / 2, 3.2, 2.6, (q, w, h) => { q.fillStyle = '#f4d03a'; q.fillRect(0, 0, w, h); q.fillStyle = '#3ab04a'; for (let i = 0; i < 3; i++) { q.beginPath(); q.ellipse(w * (0.25 + i * 0.25), h * 0.55, w * 0.1, h * 0.25, 0.4, 0, 7); q.fill(); } });
  // serving counter: body + steel top + sneeze guard (glass on posts) + 4 pots with steam + stacked trays
  const ct = new THREE.Group(); G.add(ct); ct.position.copy(CF.counter); const body = bx(ct, 16, 3.0, 2.2, '#e8743a', 0, 1.5, 0); bx(ct, 16.3, 0.2, 2.5, mat('#c8ccd4', { metal: 0.7, rough: 0.3 }), 0, 3.1, 0); for (let i = 0; i < 4; i++) bx(ct, 3.4, 0.12, 0.12, '#c86030', -5.7 + i * 3.8, 0.9, 1.12, { r: 0 });
  
  const potC = ['#e8e8f0', '#d8d8e0']; const food = ['#f4f0e0', '#6a3a1a', '#f4c03a', '#e85a3a']; for (let i = 0; i < 4; i++) { const px = -5.4 + i * 3.6; const pot = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.0, 0.9, 24), mat(potC[i % 2], { metal: 0.6, rough: 0.3 })); pot.position.set(px, 3.6, -0.2); pot.castShadow = true; ct.add(pot); const f = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.1, 24), mat(food[i], { rough: 0.8 })); f.position.set(px, 4.1, -0.2); ct.add(f); }
  for (let i = 0; i < 8; i++) bx(ct, 2.4, 0.12, 1.6, ['#2a8ad8', '#ff5ab0', '#3ab04a', '#f4c03a'][i % 4], 6.6, 3.26 + i * 0.13, 0.2, { r: 0.03 });
  obst(s, body, 'balcão'); s.userData.counter = ct;
  // back kitchen shelves behind the cooks (pots, plates)
  for (const sx of [-11, 3]) { const sh = new THREE.Group(); G.add(sh); sh.position.set(sx, 0, -13.2); for (const y of [7.4, 9.4]) { bx(sh, 6, 0.2, 0.9, '#c8ccd4', 0, y, 0); for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.45, 0.8, 16), mat(['#e8283a', '#2a62d8', '#f4c03a', '#3ab04a'][(i + (y > 8 ? 2 : 0)) % 4])); p.position.set(-2.1 + i * 1.4, y + 0.52, 0); sh.add(p); } } }
  // long tables + benches
  const tcols = [['#ff5ab0', '#2a62d8'], ['#3ab04a', '#f4c03a']]; CF.tables.forEach((tp, i) => { const t = new THREE.Group(); G.add(t); t.position.copy(tp); bx(t, 14, 0.25, 3.0, tcols[i][0], 0, SC.table - 0.12, 0); for (const sx of [-6.2, 6.2]) bx(t, 0.3, SC.table - 0.25, 2.4, '#606a78', sx, (SC.table - 0.25) / 2, 0); obst(s, t, 'mesa');
    for (const sz of [-1, 1]) { const b = new THREE.Group(); G.add(b); b.position.set(tp.x, 0, tp.z + sz * CF.benchOff); bx(b, 14, 0.22, 1.1, tcols[i][1], 0, SC.seat - 0.11, 0); for (const sx of [-6.2, 6.2]) bx(b, 0.25, SC.seat - 0.22, 0.9, '#606a78', sx, (SC.seat - 0.22) / 2, 0); obst(s, b, 'banco'); } });
  // trays/plates left on the tables (not where the pair sits: x -2..6 of table 0 stays free)
  for (const [x, z, c] of [[-3.4, 7, '#2a8ad8'], [7.2, 7, '#ff5ab0'], [-3.0, -1, '#f4c03a']]) { bx(G, 2.2, 0.1, 1.5, c, x, SC.table + 0.06, z, { r: 0.03 }); const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.45, 0.1, 20), mat('#ffffff')); pl.position.set(x, SC.table + 0.17, z); G.add(pl); }
  FURN.wallClock(G, -17.62, 9.2, 4, Math.PI / 2, { h: 12, m: 5 }); FURN.shelf(G, s, 15.8, 12.5, -Math.PI / 2, { seed: 5, w: 4, h: 6 });
  // wall calendar near the door (weekday flips)
  const cal = calendar(); G.add(cal); cal.position.set(-17.55, 6.4, -4.0); cal.rotation.y = Math.PI / 2; cal.scale.setScalar(0.62); s.userData.cal = cal;
  for (const [x, z] of [[-9, -4], [9, 2], [-9, 9]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.2, 24), mat('#fffbe8', { em: '#fff4d0', ei: 1.0 })); l.position.set(x, SC.ceil - 0.12, z); G.add(l); }
  interiorLight(s, { pos: [-4, 10.2, -3], i: 150 }); const l2 = new THREE.PointLight('#fff0d8', 90, 34, 1.4); l2.position.set(4, 10.2, 8); s.add(l2); s.add(new THREE.HemisphereLight('#fff4e0', '#8a6a4a', 0.4));
  const sun = new THREE.DirectionalLight('#fff0d0', 1.2); sun.position.set(40, 20, 0); sun.target.position.set(0, 0, 0); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); s.add(sun, sun.target); s.userData.room = r; return s; }
// ======================= BALLET STUDIO =======================
// room x -15..15, z -12..16 (cz 2). Mirror on the back wall (z -11.6), barres on back + left walls, piano in the right-front corner. Dance floor centre (0, 0, 3).
export const BL = { mid: V(0, 0, 3) };
function ballet() { const s = new THREE.Scene(); s.background = new THREE.Color('#bfe0ff');
  const r = room(s, { w: 30, d: 28, cz: 2, front: true, wallTex: TEX.plaster('#a060e0', [4, 2]), trim: '#ff8ac8', floorTex: TEX.planks('#d8a070', [4, 4]), windows: [{ wall: 'left', x: 6, w: 4.4, h: 4.4 }, { wall: 'right', x: 0, w: 4.4, h: 4.4 }], doors: [{ wall: 'front', x: -8, name: 'bale', color: '#ff5ab0' }] }); const G = r.group;
  // mirror panel (bluish steel, slightly reflective) with a thick frame
  const mf = new THREE.Group(); G.add(mf); mf.position.set(0, 6.2, -11.62); bx(mf, 22.6, 7.6, 0.15, '#ffffff', 0, 0, 0, { r: 0.04 }); const mir = new THREE.Mesh(new THREE.PlaneGeometry(22, 7), new THREE.MeshStandardMaterial({ color: '#78aee8', metalness: 0.5, roughness: 0.38 })); mir.position.z = 0.09; mf.add(mir);
  // barres (wooden rail on steel brackets) in front of the mirror and along the left wall
  const barre = (x, z, len, ry) => { const g = new THREE.Group(); G.add(g); g.position.set(x, 0, z); g.rotation.y = ry; const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, len, 12), mat('#b07a4a')); rail.rotation.z = Math.PI / 2; rail.position.set(0, 3.6, 0.9); g.add(rail);
    for (let i = 0; i <= 3; i++) { const bxp = -len / 2 + 0.4 + i * (len - 0.8) / 3; bx(g, 0.1, 0.1, 0.95, '#c8ccd4', bxp, 3.6, 0.45, { r: 0 }); } };
  barre(0, -11.3, 20, 0); barre(-14.3, 4, 16, Math.PI / 2);
  // piano (upright) in the corner
  const pn = new THREE.Group(); G.add(pn); pn.position.set(11.6, 0, 12.6); pn.rotation.y = -Math.PI * 0.75; const pb = bx(pn, 5, 4.4, 1.8, '#1a1a22', 0, 2.2, 0); bx(pn, 4.8, 0.3, 1.0, '#ffffff', 0, 2.6, 1.3); for (let i = 0; i < 12; i++) bx(pn, 0.18, 0.12, 0.6, '#1a1a22', -2.1 + i * 0.38, 2.82, 1.1, { r: 0 }); obst(s, pb, 'piano');
  // posters: ballerina silhouettes (drawn), stars garland on top of the mirror
  for (const [x, c] of [[-13.5, '#ff8ac8'], [13.5, '#8ad0ff']]) poster(G, x, 7.6, -11.62, 0, 2.4, 3.4, (q, w, h) => { q.fillStyle = c; q.fillRect(0, 0, w, h); q.fillStyle = '#ffffff'; q.beginPath(); q.arc(w / 2, h * 0.22, w * 0.09, 0, 7); q.fill(); q.fillRect(w * 0.47, h * 0.3, w * 0.06, h * 0.3); q.beginPath(); q.ellipse(w / 2, h * 0.55, w * 0.3, h * 0.06, 0, 0, 7); q.fill(); q.fillRect(w * 0.42, h * 0.58, w * 0.04, h * 0.3); q.fillRect(w * 0.54, h * 0.58, w * 0.04, h * 0.3); q.fillRect(w * 0.2, h * 0.32, w * 0.6, h * 0.03); });
  for (let i = 0; i < 11; i++) { const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.3, 0), mat(['#f4c03a', '#ff5ab0', '#ffffff'][i % 3], { em: '#ffd070', ei: 0.3 })); st.position.set(-10 + i * 2, 10.4, -11.4); G.add(st); }
  FURN.rug(G, 0, 3, 12, 0.01 + 8, '#ff5aa0', '#ffd0e8');
  for (const [x, z] of [[-7, -3], [7, -3], [-7, 8], [7, 8]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.2, 24), mat('#fffbe8', { em: '#fff4d0', ei: 1.0 })); l.position.set(x, SC.ceil - 0.12, z); G.add(l); }
  interiorLight(s, { pos: [0, 10.2, 2], i: 130, color: '#fff0e8' }); s.add(new THREE.HemisphereLight('#ffe8f4', '#8a6a6a', 0.35)); const sun = new THREE.DirectionalLight('#fff0d0', 1.2); sun.position.set(-40, 20, 6); sun.target.position.set(0, 0, 2); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); s.add(sun, sun.target);
  s.userData.room = r; return s; }
// ======================= additions to the yard (stage + mic, soccer goal, banner) =======================
// stage: x -6.5..6.5, z -16..-10.5, top y 1.2 (steps at z -10). Mic at (0, 1.2, -11.6). Goal at x -12 (court), opening toward +x.
export const YD2 = { stage: V(0, 1.2, -13.2), mic: V(0, 1.2, -11.4), goal: V(-12, 0, 6), gate: V(0, 0, 30), street: V(0, 0, 39) };
function yard19() { const s = yard(); const st = new THREE.Group(); s.add(st); const top = bx(st, 13, 1.2, 5.5, '#8a3ad8', 0, 0.6, -13.25); obst(s, top, 'palco'); bx(st, 13.2, 0.12, 5.7, '#f4c03a', 0, 1.26, -13.25, { r: 0 });
  for (let i = 0; i < 2; i++) bx(st, 4, 0.4, 0.8, '#b8a8d8', 0, 0.2 + i * 0.4, -10.1 + 0.8 * (1 - i) - 0.4, { r: 0.02 });
  // heart banner over the door
  const bn = new THREE.Group(); s.add(bn); bn.position.set(0, 10.6, -19.0); for (let i = 0; i < 7; i++) { const h = heart3(['#ff3a7a', '#ff8ac8', '#e8283a'][i % 3], 0.9); h.position.set(-6 + i * 2, -0.4 * Math.sin(i / 6 * Math.PI), 0.2); bn.add(h); }
  const g = goal(s, YD2.goal.x, YD2.goal.z, Math.PI / 2); g.traverse(o => { if (o.isMesh) o.userData.noOcc = true; }); s.userData.goal = g;
  // two speakers on the stage sides
  for (const sx of [-1, 1]) { const sp = bx(st, 1.6, 2.6, 1.4, '#1a1a22', sx * 5.6, 2.5, -14.8); for (const y of [2.0, 3.1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 20), mat('#3a3a44')); c.rotation.x = Math.PI / 2; c.position.set(sx * 5.6, y, -14.08); st.add(c); } }
  return s; }
function hall19() { const s = corridor(); const G = s.userData.room.group; plaque(G, 0, 9.6, 27.62, Math.PI, 'BALÉ', { w: 3.0, h: 0.9, board: '#ff5ab0' });
  for (let i = 0; i < 8; i++) { const h = heart3(['#ff3a7a', '#ff8ac8', '#e8283a', '#ffffff'][i % 4], 0.6); h.position.set(7.55, 10.0, -20 + i * 5.5); h.rotation.y = -Math.PI / 2; G.add(h); }
  s.userData.day.set('ESCOLA', 'ESCOLA', 1, '#ff5ab0', '#ff5ab0'); return s; }
export function buildSets19() { return { yard: yard19(), cls: classroom19(), hall: hall19(), caf: cafeteria(), bal: ballet(), room: bedroom() }; }
