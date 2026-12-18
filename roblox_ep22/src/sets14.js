// EP14 "O substituto" — sets (every one a closed room or a 360° world):
//  yard (EP10 pátio) · cls (EP10 classroom + names board + fire alarm + exam papers + teacher chair + science flask)
//  hall (EP10 corridor + SECRETARIA room behind the right window, breakable glass) · fotos (old photos corridor, NEW)
//  lib (EP8 library + the big book) · dir (principal's office, NEW) · profs (teachers' room, NEW)
import * as THREE from 'three';
import { SC, mat, bx, obst, canvasTex, TEX, textTex, FURN, room, interiorLight, door, WORLD_FONT } from './kit.js';
import { yard, classroom, corridor } from './sets10.js';
import { librarySet } from './sets8.js';
import { plaque, book } from './props8.js';
import { flask } from './props4.js';
import { namesBoard, fireAlarm, bigBook, classPhoto, CHAMPS } from './props14.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// classroom: door on the right wall at (16, 0, -2); desks x -6.9..6.9 (cols 4.6), z 1/6.4/11.8, chairs z+1.85; teacher desk (8.5, -6), teacher chair (8.5, -8.4)
export const CL = { door: V(15.7, 0, -2), tdesk: V(8.5, 0, -6), tchair: V(8.5, 0, -8.4), alarm: V(15.62, 4.4, 9.8), seat: (row, col) => ({ x: -6.9 + col * 4.6, z: 1.0 + row * 5.4 + 1.85, dz: 1.0 + row * 5.4 }) };
function classroom14() { const s = classroom(); const G = s.userData.room.group; namesBoard(s.userData.board);
  FURN.chair(G, s, CL.tchair.x, CL.tchair.z, 0, { color: '#4a2a1a' });
  const fl = flask('#3ae86a', 1.0); fl.position.set(CL.tdesk.x + 1.6, SC.table, CL.tdesk.z + 0.2); G.add(fl); const bk = book('#2a62d8'); bk.position.set(CL.tdesk.x + 0.2, SC.table + 0.16, CL.tdesk.z + 0.4); bk.rotation.set(-Math.PI / 2, 0, 0.3); G.add(bk);
  s.userData.alarm = fireAlarm(G, CL.alarm.x, CL.alarm.y, CL.alarm.z, -Math.PI / 2); const red = new THREE.PointLight('#ff2020', 0, 40, 1.2); red.position.set(12, 9, 6); s.add(red); s.userData.red = red;
  const ex = new THREE.Group(); G.add(ex); const pt = textTex('PROVA', { bg: '#fbfbf6', color: '#d81e2a', w: 256, h: 340, size: 0.32 }); for (let row = 0; row < 3; row++) for (let col = 0; col < 4; col++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.02, 1.2), [0, 0, new THREE.MeshStandardMaterial({ map: pt }), 0, 0, 0].map(m => m || mat('#f4f4ee'))); const st = CL.seat(row, col); p.position.set(st.x + 0.3, SC.table + 0.012, st.dz + 0.2); p.rotation.y = 0.1 * ((row + col) % 3 - 1); ex.add(p); }
  ex.visible = false; s.userData.exam = ex; s.updateMatrixWorld(true); s.traverse(o => { if (o.set && o.isGroup && !s.userData.clock) { const p = o.getWorldPosition(V(0, 0, 0)); if (Math.abs(p.x - 9) < 0.05 && Math.abs(p.y - 8.9) < 0.05) s.userData.clock = o; } }); s.name = 'sala'; return s; }
// corridor: right wall x 8 — SALA 5 door z 10, DIRETORIA z -12, window z 0 (y 3.4..7.8) => SECRETARIA room behind it (x 8.3..20)
export const HL = { win: V(8, 5.6, 0), secChair: V(14.4, 0, 0.6), classDoor: V(8, 0, 10) };
function hall14() { const s = corridor(); const G = s.userData.room.group; plaque(G, 7.62, 9.0, 0, -Math.PI / 2, 'SECRETARIA', { w: 3.4, h: 0.8, board: '#2a8a5a' });
  // find the window glass on the right wall (the plane 4 x 4.4 near x 8, z 0)
  s.updateMatrixWorld(true); let glass = null; s.traverse(o => { if (!glass && o.isMesh && o.geometry.type === 'PlaneGeometry' && Math.abs(o.geometry.parameters.width - 4) < 0.01 && Math.abs(o.geometry.parameters.height - 4.4) < 0.01) { const p = o.getWorldPosition(V(0, 0, 0)); if (p.x > 7 && Math.abs(p.z) < 1) glass = o; } }); s.userData.glass = glass;
  const R = new THREE.Group(); s.add(R); const wm = mat('#f4b860', { rough: 0.9 }); bx(R, 12, 0.3, 12, mat('#ffffff', { map: TEX.tiles('#f4f0e8', '#2a8ad8', [3, 3]) }), 14.3, -0.15, 0, { r: 0 }); bx(R, 0.4, 12, 12, wm, 20.3, 6, 0, { r: 0 }); for (const sz of [-1, 1]) bx(R, 12, 12, 0.4, wm, 14.3, 6, sz * 6.2, { r: 0 }); bx(R, 12, 0.3, 12, '#f4f2ee', 14.3, 12.15, 0, { r: 0 });
  const desk = FURN.table(R, s, 12.4, 0.6, Math.PI / 2, { w: 4.2, d: 2.2, wood: '#e8e8ee' }); FURN.chair(R, s, HL.secChair.x, HL.secChair.z, -Math.PI / 2, { color: '#2a62d8' });
  FURN.shelf(R, s, 19.4, -3.4, -Math.PI / 2, { seed: 41, w: 4, h: 7 }); for (let i = 0; i < 3; i++) { const cab = bx(R, 1.6, 4.4, 1.4, ['#8a9ab8', '#7a8aa8', '#8a9ab8'][i], 19.2, 2.2, 2.0 + i * 1.65, { r: 0.05 }); obst(s, cab, 'arquivo'); }
  const sl = new THREE.PointLight('#fff0d0', 40, 20, 1.4); sl.position.set(14, 10, 0); s.add(sl);
  for (let i = 0; i < 5; i++) { const pp = bx(R, 0.8, 0.04, 1.0, '#fbfbf6', 12.2 + (i % 2) * 0.3, SC.table + 0.02 + i * 0.045, -0.4 + (i % 3) * 0.1, { r: 0 }); }
  s.name = 'corredor'; return s; }
// OLD PHOTOS corridor (NEW): x -8..8, z -30..30. Photos on the left wall (x -7.6, facing +x) at z = PZ[i]; plates under them.
export const FT = { PZ: [-22.5, -13.5, -4.5, 4.5, 13.5, 22.5], X: -7.58, Y: 6.4 };
function fotos(photoTex) { const s = new THREE.Scene(); s.background = new THREE.Color('#bfe0ff');
  const r = room(s, { w: 16, d: 60, front: true, wallTex: TEX.plaster('#2a8a62', [4, 2]), trim: '#c8a040', floorTex: TEX.tiles('#f4e8d0', '#b8402a', [6, 22]), doors: [{ wall: 'right', x: -14, name: 'sala1', color: '#e8743a', sign: 'SALA 1' }, { wall: 'right', x: 12, name: 'sala2', color: '#2a62d8', sign: 'SALA 2' }, { wall: 'front', x: 0, name: 'saida', color: '#8a3ad8' }], windows: [{ wall: 'right', x: -1, w: 4, h: 4.4 }, { wall: 'back', x: 0, w: 5, h: 4.4 }], hall: '#f4e8d0', lampZ: -12 }); const G = r.group;
  // wainscot (dark wood) on both long walls, cut around the doors/window
  for (const sx of [-1, 1]) { const segs = sx < 0 ? [[-29.6, 29.6]] : [[-29.6, -19.0], [-9.0, 7.0], [17.0, 29.6]]; for (const [a, b] of segs) bx(G, 0.16, 3.0, b - a, '#6a3a1a', sx * 7.62, 1.5, (a + b) / 2, { r: 0 }); }
  s.userData.photos = FT.PZ.map((z, i) => { const lab = i < 5 ? `${CHAMPS[i][0]} — ${CHAMPS[i][1]}` : '2026 — NUKZI'; return classPhoto(G, FT.X, FT.Y, z, Math.PI / 2, photoTex[i], lab, { frame: i < 5 ? '#6a3a18' : '#c8a040' }); });
  s.userData.photos[5].visible = false;
  const ban = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.3), new THREE.MeshStandardMaterial({ map: textTex('NOSSA HISTÓRIA', { bg: '#c8283a', color: '#ffffff', w: 1024, h: 190, size: 0.7 }) })); ban.position.set(0, 10.2, -29.62); G.add(ban);
  for (const z of [-18, -6, 6, 18]) { const sc = new THREE.Group(); G.add(sc); sc.position.set(-7.55, 9.4, z); bx(sc, 0.3, 0.5, 0.6, '#c8a040', 0, 0, 0, { r: 0.05 }); const gl = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), mat('#fff4d0', { em: '#ffd890', ei: 1.4 })); gl.position.set(0.3, 0.3, 0); sc.add(gl); }
  const b = FURN.sofa ? null : null; FURN.rug(G, 0, 0, 5, 40, '#c8283a', '#f4c03a');
  { const bn = new THREE.Group(); G.add(bn); bn.position.set(6.6, 0, -4.0); bx(bn, 1.4, 0.25, 4.0, '#8a5a2a', 0, 1.5, 0); for (const sz of [-1, 1]) bx(bn, 1.2, 1.4, 0.2, '#5a3a1a', 0, 0.7, sz * 1.7); obst(s, bn, 'banco'); }
  for (const z of [26.5, -26.5]) { const pot = new THREE.Group(); G.add(pot); pot.position.set(6.2, 0, z); bx(pot, 1.2, 1.4, 1.2, '#e8743a', 0, 0.7, 0, { r: 0.12 }); const lf = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 1), mat('#3aa84a')); lf.position.y = 2.3; pot.add(lf); obst(s, pot, 'vaso'); }
  interiorLight(s, { pos: [0, 10.2, -10], i: 140 }); const l2 = new THREE.PointLight('#ffe0b0', 110, 34, 1.4); l2.position.set(0, 10.2, 12); s.add(l2); const wl = new THREE.PointLight('#ffd8a0', 30, 16, 1.5); wl.position.set(-4.5, 8.5, 0); s.add(wl);
  s.userData.room = r; s.userData.doors = r.doors; s.name = 'fotos'; return s; }
// library + the big book on the reading table (the small books removed)
export const LB = { book: V(-7, SC.table, 2.75), stand: V(-7, 0, 5.4) };
function lib14() { const s = librarySet(); const rm = []; s.traverse(o => { if (o.name === 'livro' && o.position.y > 2 && o.position.y < 3.5 && Math.abs(o.position.z - 2.2) < 0.3) rm.push(o); }); rm.forEach(o => o.removeFromParent());
  const bk = bigBook(); bk.position.copy(LB.book); bk.rotation.y = 0; s.add(bk); s.userData.book = bk; s.name = 'biblioteca'; return s; }
// principal's office: desk (0,-3.4) facing +z, her chair (0,-5.7)
export const DR = { chair: V(0, 0, -5.9), desk: V(0, 0, -3.4) };
function office() { const s = new THREE.Scene(); s.background = new THREE.Color('#bfe0ff');
  const r = room(s, { w: 22, d: 22, cz: 2, front: true, wallTex: TEX.dots('#a84ad8', '#c87ae8', [5, 3]), trim: '#f4c03a', floorTex: TEX.planks('#8a4a22', [3, 3]), windows: [{ wall: 'left', x: -2, w: 4, h: 4.4 }], doors: [{ wall: 'right', x: 2, name: 'porta', color: '#e8283a' }] }); const G = r.group;
  FURN.table(G, s, DR.desk.x, DR.desk.z, 0, { w: 5.6, d: 2.6, wood: '#6a3a1a' }); FURN.chair(G, s, DR.chair.x, DR.chair.z, 0, { color: '#2a1a1a' }); plaque(G, 0, SC.table + 0.32, DR.desk.z + 1.05, 0, 'DIRETORA', { w: 2.2, h: 0.6, board: '#2a1a1a' });
  FURN.shelf(G, s, -6, -8.2, 0, { seed: 51, w: 4.4, h: 7.4 }); FURN.shelf(G, s, 6, -8.2, 0, { seed: 52, w: 4.4, h: 7.4 }); FURN.rug(G, 0, 1.6, 9, 6, '#e8283a', '#f4c03a');
  const fr = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.2), new THREE.MeshStandardMaterial({ map: canvasTex(256, 190, (q, w, h) => { q.fillStyle = '#3a8ad8'; q.fillRect(0, 0, w, h); q.fillStyle = '#ffd040'; q.beginPath(); q.arc(w * 0.75, h * 0.3, 22, 0, 7); q.fill(); q.fillStyle = '#3ab04a'; q.beginPath(); q.moveTo(0, h); q.lineTo(w * 0.3, h * 0.45); q.lineTo(w * 0.6, h); q.fill(); q.beginPath(); q.moveTo(w * 0.4, h); q.lineTo(w * 0.7, h * 0.55); q.lineTo(w, h); q.fill(); }) })); fr.position.set(0, 8.6, -8.62); G.add(fr); bx(G, 3.3, 2.5, 0.1, '#c8a040', 0, 8.6, -8.7, { r: 0.03 });
  for (let i = 0; i < 3; i++) { const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.14, 0.6, 14), mat('#ffcc3a', { metal: 0.7, rough: 0.3 })); tr.position.set(-1.8 + i * 0.6, SC.table + 0.3, DR.desk.z - 0.6); G.add(tr); }
  interiorLight(s, { pos: [0, 10.4, 2], i: 140 }); const sun = new THREE.DirectionalLight('#fff0d0', 1.4); sun.position.set(-30, 18, 4); sun.castShadow = true; s.add(sun, sun.target); s.userData.room = r; s.name = 'diretoria'; return s; }
// teachers' room: long table (0,0) 8 x 3.2, mugs; coffee counter on the back wall; teachers stand behind the table (z -3.6) facing +z
export const PR = { table: V(0, 0, 0) };
export function teachers() { const s = new THREE.Scene(); s.background = new THREE.Color('#bfe0ff');
  const r = room(s, { w: 24, d: 22, cz: 2, front: true, wallTex: TEX.plaster('#f48a3a', [3, 2]), trim: '#2a62d8', floorTex: TEX.tiles('#2a8ad8', '#f4f0e8', [5, 5]), windows: [{ wall: 'left', x: 0, w: 4, h: 4.4 }, { wall: 'right', x: 2, w: 4, h: 4.4 }] }); const G = r.group;
  FURN.table(G, s, 0, 0, 0, { w: 8, d: 3.2, wood: '#f4f0e8', cloth: '#3ab04a' }); const mugs = ['#e8283a', '#2a62d8', '#f4c03a', '#8a3ad8', '#ffffff']; mugs.forEach((c, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.46, 14), mat(c)); m.position.set(-3.2 + i * 1.6, SC.table + 0.27, -0.8 + (i % 2) * 0.5); m.castShadow = true; G.add(m); });
  const ct = bx(G, 7, 3.2, 1.8, '#2a62d8', 4, 1.6, -7.8, { r: 0.05 }); obst(s, ct, 'balcão'); bx(G, 7.2, 0.2, 2.0, '#f4f0e8', 4, 3.3, -7.8, { r: 0.03 }); const cm = bx(G, 1.4, 1.8, 1.2, '#26262e', 2.2, 4.3, -7.9, { r: 0.08 }); bx(G, 0.5, 0.3, 0.1, '#ff3a3a', 2.2, 4.6, -7.28);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 1.3), new THREE.MeshStandardMaterial({ map: textTex('SALA DOS PROFESSORES', { bg: '#2a62d8', color: '#ffffff', w: 1024, h: 160, size: 0.55 }) })); sg.position.set(-1, 9.4, -8.68); G.add(sg);
  FURN.shelf(G, s, -8.5, -8.2, 0, { seed: 61, w: 4, h: 6 }); FURN.wallClock(G, 9.8, 8.6, -8.66, 0, { h: 10, m: 20 });
  interiorLight(s, { pos: [0, 10.4, 2], i: 150 }); const sun = new THREE.DirectionalLight('#fff0d0', 1.3); sun.position.set(-30, 18, 4); sun.castShadow = true; s.add(sun, sun.target); s.userData.room = r; s.name = 'professores'; return s; }
export function buildSets14(photoTex) { return { yard: yard(), cls: classroom14(), hall: hall14(), fotos: fotos(photoTex), lib: lib14(), dir: office(), profs: teachers() }; }
