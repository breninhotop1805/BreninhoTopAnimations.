// EP09 "Os monstros" — sets.
//  kidRoom: HIS bedroom at night (starry blue walls), TALL BED with a real gap under it (Gorvo's home), bedside lamp + radio, ceiling fan
//           with a light (flickers), curtains at the window (moon outside), desk, toy chest, wall calendar, door to the hall (right wall).
//  girlRoom: the neighbour girl's pink room; her door (right wall) where BLUB gets stuck; a bed.
//  partySet: the town plaza dressed for a birthday (balloons, cake table, presents) — the mayor's monster is rented here.
//  homeKitchen: HIS kitchen at night: two plates on the table (one goes cold).
import * as THREE from 'three';
import { SC, mat, bx, obst, canvasTex, TEX, textTex, FURN, room, interiorLight } from './kit.js';
import { hallSet } from './sets.js';
import { aurKitchen } from './sets8.js';
import { calendar, plate, cake } from './props5.js';
import { photoFrame, moon } from './props7.js';
import { tallBed, bedLamp, radio, ceilingFan, curtains, balloon, BED } from './props9.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// HIS ROOM map: room x -13..13, z -10..16 (cz 3). Bed centre (-3.5, -5.6): x -5.8..-1.2, z -9.2..-2.0, top 3.25, gap under it 0..2.37.
// Nightstand (0.6, -8.4) with lamp + radio on top (y 2.2). Window left wall z 1 + curtains at x -12.3. Door right wall at z 4. Fan centre (1, 12, 2).
export const KR = { bed: V(-3.5, 0, -5.6), lamp: V(0.2, 2.2, -8.5), radio: V(1.2, 2.2, -8.2), door: V(13, 0, 4), fan: V(1, 12, 2), curtain: V(-12.25, 5.6, 1) };
export function kidRoom() { const s = new THREE.Scene(); s.background = new THREE.Color('#0e1640');
  const r = room(s, { w: 26, d: 26, cz: 3, front: true, wallTex: TEX.dots('#3a48b8', '#ffe890', [7, 3]), trim: '#f4c03a', floorTex: TEX.planks('#a8683a', [4, 4]), windows: [{ wall: 'left', x: -2, w: 4.6, h: 5 }], doors: [{ wall: 'right', x: 1, name: 'porta', color: '#e8743a', inward: true }], hall: '#3a3050', night: true, lampX: 1, lampZ: 2 }); const G = r.group;
  const bed = tallBed(G, s, KR.bed.x, KR.bed.z, 0, { quilt: '#3a6ae8' }); s.userData.bed = bed;
  FURN.nightstand(G, s, 0.6, -8.4, 0, { lamp: false, wood: '#b07040' }); s.userData.lamp = bedLamp(G, KR.lamp.x, KR.lamp.y, KR.lamp.z); s.userData.radio = radio(G, KR.radio.x, KR.radio.y, KR.radio.z, -0.3);
  s.userData.fan = ceilingFan(G, KR.fan.x, KR.fan.y, KR.fan.z); s.userData.curtain = curtains(G, KR.curtain.x, KR.curtain.y, KR.curtain.z, Math.PI / 2, 5.4, 6.4, '#e84a6a');
  FURN.desk(G, s, 9.0, -6.8, 0); FURN.chair(G, s, 9.0, -4.8, Math.PI, { color: '#f4843a' }); FURN.shelf(G, s, 12.0, 10.4, -Math.PI / 2, { seed: 17, w: 4, h: 6 }); FURN.rug(G, -1.0, 2.2, 9, 6, '#8a3ad8', '#f4c03a');
  { const tb = new THREE.Group(); G.add(tb); tb.position.set(-9.6, 0, -7.4); const b = bx(tb, 3.0, 2.0, 2.0, '#e8283a', 0, 1.0, 0, { r: 0.12 }); bx(tb, 3.1, 0.3, 2.1, '#f4c03a', 0, 2.1, 0, { r: 0.08 }); obst(s, b, 'bau');
    for (const [x, c] of [[-0.8, '#3ab04a'], [0.6, '#2a8ad8']]) { const ball = new THREE.Mesh(new THREE.SphereGeometry(0.45, 18, 12), mat(c, { rough: 0.4 })); ball.position.set(x, 2.7, 0); ball.castShadow = true; tb.add(ball); } }
  s.userData.cal = calendar(G, 6.4, 7.6, -9.62, 0); photoFrame(G, -3.5, 9.6, -9.62, 0, 0, 2.0, 1.6); photoFrame(G, 9.0, 8.4, -9.62, 0, 2, 1.6, 2.0);
  const mn = moon(); mn.position.set(-40, 13, -2); s.add(mn); for (let i = 0; i < 40; i++) { const st = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffffff' })); st.position.set(-30 - (i % 6) * 5, 3 + (i * 7) % 18, -18 + (i * 11) % 40); s.add(st); }
  { const hs = new THREE.Group(); s.add(hs); for (let k = 0; k < 6; k++) { const h = bx(hs, 8, 10 + (k % 3) * 4, 8, ['#2a2a50', '#3a2a5a', '#2a3a5a'][k % 3], -42, 5 + (k % 3) * 2, -24 + k * 10, { r: 0 }); for (let w = 0; w < 4; w++) { const wl = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.4), new THREE.MeshBasicMaterial({ color: w % 2 ? '#ffd070' : '#ffb850' })); wl.position.set(-37.9, 4 + (w % 2) * 3, -26 + k * 10 + Math.floor(w / 2) * 3.5); wl.rotation.y = Math.PI / 2; hs.add(wl); } } }
  const moonL = new THREE.DirectionalLight('#8ab0ff', 0.9); moonL.position.set(-30, 14, 2); moonL.castShadow = true; s.add(moonL, moonL.target);
  const fill = new THREE.HemisphereLight('#7a8ae8', '#3a2a40', 0.6); s.add(fill); const ceil = new THREE.PointLight('#e8f0ff', 0, 28, 1.2); ceil.position.set(KR.fan.x, 10.2, KR.fan.z); s.add(ceil); s.userData.ceil = ceil;
  const top = new THREE.PointLight('#ffd8b0', 18, 26, 1.2); top.position.set(4, 8, 8); s.add(top); s.userData.room = r; s.userData.door = r.doors.porta; return s; }
// GIRL's ROOM: room x -12..12, z -9..15 (cz 3). Door on the right wall at z 1 (hall beyond, x 12..19). Bed against the back wall.
export const GR = { door: V(12, 0, 1), bed: V(-4.0, 0, -5.2) };
export function girlRoom() { const s = new THREE.Scene(); s.background = new THREE.Color('#1a2260');
  const r = room(s, { w: 24, d: 24, cz: 3, front: true, wallTex: TEX.dots('#f48ac8', '#ffffff', [7, 3]), trim: '#ffffff', floorTex: TEX.planks('#c08a5a', [3, 3]), windows: [{ wall: 'left', x: -2, w: 4.4, h: 4.4 }], doors: [{ wall: 'right', x: -2, name: 'porta', color: '#8a3ad8', inward: true }], hall: '#f4d8e8', night: true }); const G = r.group;
  s.userData.bed = FURN.bed(G, s, GR.bed.x, GR.bed.z, 0, { quilt: '#b84ae8', w: 4.4 }); FURN.nightstand(G, s, -0.2, -7.4, 0, { lit: true, shade: '#ffb0d8' }); FURN.rug(G, 0, 1.6, 8, 5, '#3ab0e8', '#ffffff'); FURN.shelf(G, s, -11.0, 6, Math.PI / 2, { seed: 5 });
  FURN.table(G, s, 3.0, -6.0, 0, { w: 3.2, d: 2.4, wood: '#7a4a22' }); photoFrame(G, 3.5, 8.0, -8.62, 0, 1, 1.6, 2.0); const lamp = new THREE.PointLight('#ffc0e0', 30, 14, 1.4); lamp.position.set(-0.2, 4.6, -6.6); s.add(lamp);
  interiorLight(s, { pos: [0, 10.4, 2], i: 70, hemi: 0.6 }); const moonL = new THREE.DirectionalLight('#8ab0ff', 0.7); moonL.position.set(-30, 14, 2); moonL.castShadow = true; s.add(moonL, moonL.target);
  s.userData.room = r; s.userData.door = r.doors.porta; return s; }
// PARTY: the plaza (hallSet) + birthday decor around the cake table at (5.5, 22)
export function partySet() { const s = hallSet(); const tb = FURN.table(s, s, 6.0, 22.5, 0, { w: 4.4, d: 2.8, cloth: '#ff5ab0' }); s.userData.cake = cake(s, 6.0, SC.table, 22.5);
  const cols = ['#ff3a7a', '#ffd23a', '#3ab0e8', '#3ad86a', '#b84ae8', '#ff8a2a']; s.userData.balloons = [];
  for (let i = 0; i < 12; i++) { const b = balloon(cols[i % 6]); const a = i / 12 * Math.PI * 2; b.position.set(6.0 + Math.cos(a) * 2.6, SC.table + 0.1, 22.5 + Math.sin(a) * 1.6); if (Math.abs(Math.sin(a)) < 0.5) b.position.set(6.0 + Math.cos(a) * 2.0, SC.table, 22.5 + Math.sin(a) * 1.1); b.rotation.z = 0.15 * Math.sin(a * 3); s.add(b); s.userData.balloons.push(b); }
  for (const [x, z, c] of [[3.4, 21.0, '#3ab0e8'], [8.6, 24.0, '#ffd23a']]) { const p = new THREE.Group(); s.add(p); p.position.set(x, SC.table, z); bx(p, 0.8, 0.7, 0.8, c, 0, 0.35, 0, { r: 0.06 }); bx(p, 0.18, 0.72, 0.84, '#ff3a7a', 0, 0.36, 0, { r: 0.02 }); }
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.6), new THREE.MeshStandardMaterial({ map: textTex('FELIZ ANIVERSÁRIO', { color: '#ffffff', bg: '#ff3a7a', w: 1024, h: 180, size: 0.62 }) })); sg.position.set(0, 9.2, 30.15); sg.rotation.y = Math.PI; s.add(sg);
  return s; }
// HIS KITCHEN at night (blue tiles, dark window): two plates on the table — his (front of the chair) and his mum's (across)
export function homeKitchen() { const s = aurKitchen({ wallTex: TEX.tiles('#4aa8e8', '#9ad8ff', [9, 5]), night: true, bg: '#101a40' }); s.userData.jar.visible = false;
  s.userData.plates = [[0.0, 0.7], [0.0, 2.6]].map(([x, z]) => { const p = plate(true, '#ffffff'); p.position.set(x, SC.table + 0.02, z); s.add(p); p.traverse(o => { o.userData.dyn = true; }); return p; });
  FURN.chair(s, s, 0.0, 4.6, Math.PI, { color: '#f4843a' }); return s; }
