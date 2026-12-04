// EP11 sets — every set is a 360° world.
//  plaza: the town square. CLOCK TOWER (0,-34) (front face z -28.5, blue door, iron fence + gate z -25, ledge under the clock y 26.5),
//         ice-cream cart (-13,-8), CITY HALL (x -46, faces +x, mayor's podium at -39.5,-6), SCHOOL with fence + GATE (gate x 38, z -6;
//         Léo stands at 35.6,-6), weekday board on posts by the gate, fountain, trees, lamps, bunting, houses on every side.
//         setDusk(k): day -> 7 pm (orange/purple sky, warm lamps, clock face backlit).
//  tin:   inside the tower — straight staircase of 14 steps along the back wall (the 7th is cracked), blue door on the left wall.
//  mech:  the clock room at the top — the back of the glowing clock face, big turning gears, the shaft.
//  pool:  the club pool with two diving towers (one INTERDITADO) — 360° (houses, trees, hills).
//  hall / room: corridor + his bedroom from EP10 (the bedroom gets the cork board with the plan).
import * as THREE from 'three';
import { SC, mat, bx, obst, canvasTex, TEX, textTex, FURN, room, interiorLight, daylight, win, door, wall, house, WORLD_FONT } from './kit.js';
import { skyDome, clouds, tree, hill, skyline, surroundRows } from './sets.js';
import { cityHall, schoolFront } from './props.js';
import { bench } from './props7.js';
import { podium } from './props3.js';
import { bunting } from './props4.js';
import { dayBoard } from './props10.js';
import { corridor, bedroom } from './sets10.js';
import { iceCart, clockFace, gear, corkBoard, divingTower } from './props11.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const TW = { x: 0, z: -34, front: -28.5, clockY: 33, ledgeY: 26.5, ledgeZ: -27.3, gateZ: -25, door: V(0, 0, -28.5) };
export const PZ = { cart: V(-13, 0, -8), vendor: V(-13, 0, -11.3), mayor: V(-38.2, 0, -6), podium: V(-36.4, 0, -6), gate: V(38, 0, -6), leo: V(35.4, 0, -6), board: V(37.6, 0, 3.2), curb: V(-33.5, 0, -15.5), years: V(-41.5, 0, 6.5) };
const brick = (a, b, rep) => canvasTex(256, 256, (q, w, h) => { q.fillStyle = b; q.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { q.fillStyle = [a, '#c8784a', '#b8603a'][(x + y * 3) % 3]; q.fillRect(((y % 2) * 32 + x * 64) % w + 3, y * 32 + 3, 58, 26); } }, rep);
function houseRow(s, z, xs, o = {}) { const g = new THREE.Group(); s.add(g); g.position.set(0, 0, z); if (o.flip) g.rotation.y = Math.PI; const cols = [['#f2a4c8', '#3a8a5a'], ['#7ec8f0', '#2a5ab0'], ['#f6c25a', '#c83a2a'], ['#8fd47a', '#2a6ab0'], ['#f08a5a', '#2a8a8a'], ['#b89cf0', '#3a6a3a']];
  xs.forEach((x, i) => { const [c, sh] = cols[(i + (o.seed || 0)) % 6]; house(g, s, { x, z: 0, w: 15, color: c, shutters: sh, doorX: (i % 2 ? -2.6 : 2.6), flowers: i % 2 === 0, roof: ['#c8502a', '#a84a3a', '#d8603a'][i % 3], alt: i % 2 }); }); return g; }
function lampPost(p, s, x, z, list) { const lp = new THREE.Group(); p.add(lp); lp.position.set(x, 0, z); const pole = bx(lp, 0.32, 10, 0.32, '#2a2a34', 0, 5, 0); bx(lp, 0.9, 0.3, 0.9, '#2a2a34', 0, 0.15, 0); const arm = bx(lp, 0.2, 0.2, 1.6, '#2a2a34', 0, 9.8, 0.7);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12), new THREE.MeshStandardMaterial({ color: '#fff4d0', emissive: '#ffd890', emissiveIntensity: 0.3 })); bulb.position.set(0, 9.3, 1.4); lp.add(bulb); const cap = bx(lp, 1.1, 0.25, 1.1, '#2a2a34', 0, 9.95, 1.4); obst(s, pole, 'poste'); list.push(bulb); return lp; }
// ======================= PLAZA =======================
export function plaza() { const s = new THREE.Scene(); s.name = 'praca'; const sky = skyDome(s, '#2f86e8', '#8fcaf4'); const sun = daylight(s, { sunPos: [-45, 70, 45] }); const c = sun.shadow.camera; c.left = -85; c.right = 85; c.top = 85; c.bottom = -85; c.far = 260; sun.shadow.mapSize.set(2048, 2048); c.updateProjectionMatrix();
  const hemi = s.children.find(o => o.isHemisphereLight); clouds(s, [[-50, 70, -110, 2.4], [40, 78, -120, 2.8], [100, 62, -40, 2], [-100, 60, 40, 2.2], [20, 72, 120, 2.4], [-30, 82, -150, 2.6]]);
  const gr = new THREE.Mesh(new THREE.BoxGeometry(400, 0.2, 400), new THREE.MeshStandardMaterial({ map: TEX.cobble('#d8c8a8', [60, 60]) })); gr.position.set(0, -0.1, 0); gr.receiveShadow = true; gr.userData.ground = true; s.add(gr);
  // decorative compass rose in the middle of the square (flat, ground)
  const rose = new THREE.Mesh(new THREE.CircleGeometry(9, 48), new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, (q, w, h) => { const c_ = w / 2; q.fillStyle = '#e8d8b8'; q.beginPath(); q.arc(c_, c_, c_, 0, 7); q.fill(); for (let r = 0; r < 4; r++) { q.strokeStyle = ['#c86a3a', '#2a62d8', '#c86a3a', '#f4c03a'][r]; q.lineWidth = 14; q.beginPath(); q.arc(c_, c_, c_ * (0.95 - r * 0.2), 0, 7); q.stroke(); } q.fillStyle = '#c84a3a'; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; q.beginPath(); q.moveTo(c_, c_); q.lineTo(c_ + Math.cos(a - 0.12) * c_ * 0.3, c_ + Math.sin(a - 0.12) * c_ * 0.3); q.lineTo(c_ + Math.cos(a) * c_ * 0.88, c_ + Math.sin(a) * c_ * 0.88); q.closePath(); q.fill(); q.fillStyle = i % 2 ? '#c84a3a' : '#2a62d8'; } }), roughness: 0.85 }));
  rose.rotation.x = -Math.PI / 2; rose.position.set(0, 0.02, -4); rose.receiveShadow = true; rose.userData.ground = true; s.add(rose);
  // ---------- CLOCK TOWER ----------
  const tg = new THREE.Group(); s.add(tg); tg.position.set(TW.x, 0, TW.z); const bm = new THREE.MeshStandardMaterial({ map: brick('#d8885a', '#efe2cc', [2, 8]), roughness: 0.9 }); const stone = mat('#f2e8d4', { rough: 0.8 });
  wall(tg, s, 11, 40, 0.6, bm, [{ x0: 5.5 - 2.65, x1: 5.5 + 2.65, y0: 0, y1: 8.2 }], { pos: [-5.5, 0, 5.2], name: 'torre' });
  { const b1 = bx(tg, 11, 40, 7.8, bm, 0, 20, -2.3, { r: 0 }); obst(s, b1, 'torre'); for (const sx of [-1, 1]) { const b2 = bx(tg, 2.4, 40, 3.3, bm, sx * 4.3, 20, 3.25, { r: 0 }); obst(s, b2, 'torre'); } bx(tg, 6.2, 31.3, 3.3, bm, 0, 8.65 + 31.3 / 2, 3.25, { r: 0 }); }
  // vestibule behind the blue door: warm light + the first steps (the door never opens onto a solid block)
  const vg = new THREE.Group(); tg.add(vg); vg.position.set(0, 0, 3.4); bx(vg, 5.6, 0.2, 3.4, '#8a5a3a', 0, 0.02, 0, { r: 0 }); for (const sx of [-1, 1]) bx(vg, 0.3, 8.6, 3.4, '#e8c89a', sx * 2.85, 4.3, 0, { r: 0 }); bx(vg, 5.6, 8.6, 0.3, '#e8c89a', 0, 4.3, -1.6, { r: 0 }); bx(vg, 5.6, 0.3, 3.4, '#e8c89a', 0, 8.5, 0, { r: 0 });
  for (let i = 0; i < 4; i++) bx(vg, 2.2, 0.8 * (i + 1), 0.9, '#a86a3a', 1.2, 0.4 * (i + 1), -1.0 + 0 * i - 0.0 + i * 0.0, { r: 0.02 }).position.x = -1.4 + i * 0.95;
  const vl = new THREE.PointLight('#ffc070', 26, 10, 1.4); vl.position.set(0, 6.5, 3.6); tg.add(vl);
  const td = door(tg, s, { x: 0, z: 5.2, w: 4.6, h: 7.8, color: '#2a62d8', frame: '#f2e8d4', name: 'porta-azul', inward: true }); s.userData.towerDoor = td;
  bx(tg, 12.0, 1.0, 12.6, stone, 0, 14, -0.5, { r: 0.05 });
  // ledge under the front clock (stands out 2.4) + low gold rail on its edge
  const ledge = bx(tg, 9.4, 0.5, 2.6, stone, 0, TW.ledgeY - 0.25, 5.5 + 1.25, { r: 0.05 }); obst(s, ledge, 'beiral'); for (const sx of [-1, 1]) for (let i = 0; i < 2; i++) { }
  const rail = bx(tg, 9.2, 0.14, 0.14, '#e8b83a', 0, TW.ledgeY + 0.95, 5.5 + 2.45, { r: 0 }); for (let i = 0; i < 9; i++) bx(tg, 0.1, 0.95, 0.1, '#e8b83a', -4.4 + i * 1.1, TW.ledgeY + 0.47, 5.5 + 2.45, { r: 0 });
  // four clocks
  const clocks = []; for (const [ry, px, pz] of [[0, 0, 5.56], [Math.PI, 0, -6.26], [Math.PI / 2, 5.56, -0.7], [-Math.PI / 2, -5.56, -0.7]]) { const cf = clockFace(4.4); tg.add(cf); cf.position.set(px, TW.clockY, pz); cf.rotation.y = ry; clocks.push(cf); }
  bx(tg, 12.6, 1.2, 13.0, stone, 0, 40.6, -0.5, { r: 0.05 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const pin = new THREE.Mesh(new THREE.ConeGeometry(0.8, 3.6, 4), mat('#2a3a8a')); pin.position.set(sx * 5.4, 43, -0.7 + sz * 5.4); pin.rotation.y = Math.PI / 4; tg.add(pin); }
  const roofC = new THREE.Mesh(new THREE.ConeGeometry(8.2, 13, 4), new THREE.MeshStandardMaterial({ map: TEX.roof('#3a4aa8', [3, 3]), roughness: 0.7 })); roofC.position.set(0, 47.7, -0.7); roofC.rotation.y = Math.PI / 4; roofC.castShadow = true; tg.add(roofC);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 12), new THREE.MeshStandardMaterial({ color: '#ffcc3a', metalness: 0.7, roughness: 0.3 })); ball.position.set(0, 54.6, -0.7); tg.add(ball); bx(tg, 0.15, 3, 0.15, '#c8c8d0', 0, 56.3, -0.7, { r: 0 }); const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.2), new THREE.MeshStandardMaterial({ color: '#e8283a', side: THREE.DoubleSide })); flag.position.set(1.15, 57.1, -0.7); tg.add(flag);
  // iron fence around the tower + double gate at the front (z -25): leaves hinge at x ±2.6, open toward -z (inside)
  const fm = mat('#2a2a34', { metal: 0.4, rough: 0.5 }); const fx0 = -9.5, fx1 = 9.5, fz0 = -45, fz1 = TW.gateZ; const fence = new THREE.Group(); s.add(fence);
  const posts = (ax, az, bx_, bz, skip) => { const L = Math.hypot(bx_ - ax, bz - az), n = Math.round(L / 0.7); for (let i = 0; i <= n; i++) { const px = ax + (bx_ - ax) * i / n, pz = az + (bz - az) * i / n; if (skip && skip(px, pz)) continue; const b = bx(fence, 0.1, 3.0, 0.1, fm, px, 1.5, pz, { r: 0 }); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.35, 6), mat('#e8b83a', { metal: 0.6 })); tip.position.set(px, 3.15, pz); fence.add(tip); } };
  posts(fx0, fz1, fx1, fz1, (px) => Math.abs(px) < 2.75); posts(fx0, fz0, fx1, fz0); posts(fx0, fz0, fx0, fz1); posts(fx1, fz0, fx1, fz1);
  for (const y of [0.5, 2.6]) { for (const sx of [-1, 1]) bx(fence, 6.8, 0.12, 0.12, fm, sx * 6.15, y, fz1, { r: 0 }); bx(fence, 19, 0.12, 0.12, fm, 0, y, fz0, { r: 0 }); for (const sx of [-1, 1]) bx(fence, 0.12, 0.12, 20, fm, sx * 9.5, y, (fz0 + fz1) / 2, { r: 0 }); }
  const gateL = []; for (const sx of [-1, 1]) { const gp = bx(fence, 0.4, 3.8, 0.4, '#f2e8d4', sx * 2.85, 1.9, fz1); obst(s, gp, 'portao-torre'); const h = new THREE.Group(); h.position.set(sx * 2.62, 0, fz1); s.add(h); const leaf = new THREE.Group(); leaf.position.set(-sx * 1.28, 0, 0); h.add(leaf);
    for (let i = 0; i < 4; i++) bx(leaf, 0.09, 2.8, 0.09, fm, -1.0 + i * 0.66, 1.55, 0, { r: 0 }); for (const y of [0.5, 1.6, 2.7]) bx(leaf, 2.4, 0.1, 0.1, fm, 0, y, 0, { r: 0 }); const orn = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.05, 8, 20), mat('#e8b83a', { metal: 0.6 })); orn.position.set(0, 2.15, 0); leaf.add(orn);
    const lk = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.9, 0.15)); lk.visible = false; lk.position.set(0, 1.5, 0); leaf.add(lk); obst(s, lk, 'portao-torre', true); gateL.push([h, sx]); }
  s.userData.gate = { set(k) { for (const [h, sx] of gateL) h.rotation.y = sx * 1.6 * k; } }; s.userData.gate.set(0);
  for (const sx of [-1, 1]) { const fb = bx(s, 6, 0.7, 1.6, '#c86a3a', sx * 6.4, 0.35, -23.6, { r: 0.05 }); for (let k = 0; k < 7; k++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 0), mat(['#e8283a', '#f4d03a', '#ff7ab8', '#ffffff', '#b84ae8'][k % 5])); f.position.set(sx * 6.4 - 2.5 + k * 0.85, 1.0, -23.6 + (k % 2 ? 0.3 : -0.3)); s.add(f); } obst(s, fb, 'canteiro'); }
  // ---------- ice cream cart ----------
  const cart = iceCart(s, s, PZ.cart.x, PZ.cart.z, 0); s.userData.cart = cart;
  // ---------- CITY HALL (faces +x) + podium + flags ----------
  const ch = cityHall(s, s, -46, -6); ch.rotation.y = Math.PI / 2; s.userData.cityHall = ch; const pd = podium(s, s, PZ.podium.x, PZ.podium.z, Math.PI / 2); s.userData.podium = pd;
  { const curb = bx(s, 7, 1.1, 1.4, mat('#e8e0d0', { rough: 0.8 }), PZ.curb.x, 0.55, PZ.curb.z, { r: 0.08 }); obst(s, curb, 'meio-fio'); for (let k = 0; k < 6; k++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 0), mat(['#e8283a', '#f4d03a', '#ff7ab8'][k % 3])); f.position.set(PZ.curb.x - 2.8 + k * 1.1, 1.3, PZ.curb.z - 0.4); s.add(f); } }
  { const yb = new THREE.Group(); s.add(yb); yb.position.set(PZ.years.x, 0, PZ.years.z); yb.rotation.y = Math.PI / 2; for (const sx of [-1, 1]) { const p_ = bx(yb, 0.3, 7.4, 0.3, '#3a3a44', sx * 2.9, 3.7, -0.3); obst(s, p_, 'quadro'); } s.userData.years = dayBoard(yb, 0, 6.2, 0, 0); s.userData.years.set('2022', '2022', 1, '#4a2a8a', '#4a2a8a'); }
  // ---------- SCHOOL (faces -x) + fence with the GATE ----------
  const n0_ = s.children.length;
  const sc = schoolFront(s, s, 50, -6, { door: '#2aa05a' }); sc.rotation.y = -Math.PI / 2; const sf = new THREE.Group(); s.add(sf); const gm = mat('#2aa05a', { rough: 0.5 });
  for (let z = -26; z <= 14; z += 0.9) { if (Math.abs(z + 6) < 2.9) continue; bx(sf, 0.12, 3.4, 0.12, gm, PZ.gate.x, 1.7, z, { r: 0 }); } for (const y of [0.6, 3.0]) for (const [a, b] of [[-26, -8.9], [-3.1, 14]]) bx(sf, 0.14, 0.14, b - a, gm, PZ.gate.x, y, (a + b) / 2, { r: 0 });
  const sgl = []; for (const sz of [-1, 1]) { const gp = bx(sf, 0.6, 4.4, 0.6, '#f4f0e8', PZ.gate.x, 2.2, -6 + sz * 2.95); obst(s, gp, 'portao'); const h = new THREE.Group(); h.position.set(PZ.gate.x, 0, -6 + sz * 2.6); s.add(h); const leaf = new THREE.Group(); leaf.position.set(0, 0, -sz * 1.27); h.add(leaf);
    for (let i = 0; i < 4; i++) bx(leaf, 0.1, 3.2, 0.1, gm, 0, 1.7, -0.95 + i * 0.63, { r: 0 }); for (const y of [0.6, 1.8, 3.0]) bx(leaf, 0.1, 0.1, 2.4, gm, 0, y, 0, { r: 0 }); sgl.push([h, sz]); }
  s.userData.schoolGate = { set(k) { for (const [h, sz] of sgl) h.rotation.y = -sz * 1.5 * k; } }; s.userData.schoolGate.set(0);
  { const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.9), new THREE.MeshStandardMaterial({ map: textTex('PORTÃO', { bg: '#2aa05a', color: '#ffffff', w: 1024, h: 210, size: 0.7 }) })); sg.position.set(PZ.gate.x - 0.33, 4.9, -6); sg.rotation.y = -Math.PI / 2; s.add(sg); bx(s, 0.3, 0.3, 6.4, '#f4f0e8', PZ.gate.x, 4.4, -6); }
  s.userData.school = sc; s.userData.schoolParts = s.children.slice(n0_);
  // weekday board on two posts by the gate (faces -x)
  const bdg = new THREE.Group(); s.add(bdg); bdg.position.set(PZ.board.x, 0, PZ.board.z); bdg.rotation.y = -Math.PI / 2; for (const sx of [-1, 1]) { const p_ = bx(bdg, 0.3, 7.4, 0.3, '#3a3a44', sx * 2.9, 3.7, -0.3); obst(s, p_, 'quadro'); } s.userData.day = dayBoard(bdg, 0, 6.2, 0, 0);
  // ---------- square furniture ----------
  const bulbs = []; for (const [x, z] of [[-9, -18], [9, -18], [-22, 2], [22, 2], [-22, -20], [22, -20]]) lampPost(s, s, x, z, bulbs); s.userData.bulbs = bulbs;
  const planter = (x, z) => { const pl = bx(s, 3.4, 1.0, 3.4, '#c86a3a', x, 0.5, z, { r: 0.1 }); obst(s, pl, 'árvore'); tree(s, x, z, 0.95); }; planter(-28, -24); planter(28, -24); planter(-26, 16); planter(26, 16);
  bench(s, s, -27, -2, Math.PI / 2); bench(s, s, 27, 8, -Math.PI / 2); for (const b of s.children.slice(-2)) obst(s, b, 'banco');
  { const fnt = new THREE.Group(); s.add(fnt); fnt.position.set(15, 0, 12); const bowl = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.9, 1.3, 40), mat('#d8d4cc')); bowl.position.y = 0.65; bowl.castShadow = bowl.receiveShadow = true; fnt.add(bowl); const water = new THREE.Mesh(new THREE.CylinderGeometry(3.25, 3.25, 0.1, 40), new THREE.MeshPhysicalMaterial({ color: '#4ab0f0', roughness: 0.1 })); water.position.y = 1.2; fnt.add(water); const col = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 2.6, 16), mat('#d8d4cc')); col.position.y = 2.2; fnt.add(col); const top = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.0, 0.45, 24), mat('#d8d4cc')); top.position.y = 3.5; fnt.add(top); obst(s, bowl, 'fonte'); }
  bunting(s, V(-9, 9.6, -16.6), V(-22, 9.6, 0.6), 16, 1.0); bunting(s, V(9, 9.6, -16.6), V(22, 9.6, 0.6), 16, 1.0); bunting(s, V(-22, 9.6, 3.4), V(-26, 6, 14), 6, 0.5);
  // ---------- houses on every side + far skyline + hills ----------
  surroundRows(s, 30, 44, false); houseRow(s, -64, [-85, -68, -51, -34, -17, 17, 34, 51, 68, 85], { seed: 2 }); skyline(s, -150, 150, -110, false);
  { const L = houseRow(s, 0, [-34, -17, 0, 17, 34], { seed: 4 }); L.rotation.y = Math.PI / 2; L.position.set(-88, 0, -6); const R = houseRow(s, 0, [-34, -17, 0, 17, 34], { seed: 1 }); R.rotation.y = -Math.PI / 2; R.position.set(88, 0, -6); }
  for (const [hx, hz, r, h, col] of [[-90, -130, 40, 40, '#5aa860'], [20, -140, 46, 50, '#4a9a58'], [110, -120, 36, 34, '#62b068'], [-150, 20, 40, 40, '#5aa860'], [150, 30, 40, 42, '#4a9a58'], [0, 130, 50, 40, '#5aa860']]) hill(s, hx, hz, r, h, col);
  for (const [x, z] of [[-70, -40], [-70, 20], [70, -40], [70, 24], [-40, -50], [40, -50]]) tree(s, x, z, 1.15);
  // ---------- lights for dusk ----------
  const lampL = []; for (const [x, z] of [[-9, -16.6], [9, -16.6], [22, 3.4], [-22, 3.4]]) { const pl = new THREE.PointLight('#ffc070', 0, 26, 1.6); pl.position.set(x, 9.0, z); s.add(pl); pl.visible = false; lampL.push(pl); }
  const clockL = new THREE.PointLight('#ffd890', 0, 18, 1.5); clockL.position.set(0, TW.clockY, TW.front + 4); s.add(clockL); clockL.visible = false;
  s.userData.clocks = clocks; s.userData.setClock = (h, m, glow = 0) => clocks.forEach(c_ => c_.set(h, m, glow));
  const C0 = { top: new THREE.Color('#2f86e8'), bot: new THREE.Color('#8fcaf4'), sun: new THREE.Color('#fff1dc') }; const C1 = { top: new THREE.Color('#3a2a8a'), bot: new THREE.Color('#ff8a4a'), sun: new THREE.Color('#ff9a50') };
  s.userData.setDusk = (k) => { sky.material.uniforms.top.value.copy(C0.top).lerp(C1.top, k); sky.material.uniforms.bot.value.copy(C0.bot).lerp(C1.bot, k); sun.color.copy(C0.sun).lerp(C1.sun, k); sun.intensity = 3.0 - 1.5 * k; sun.position.set(-45 - 30 * k, 70 - 40 * k, 45);
    hemi.intensity = 1.3 - 0.45 * k; hemi.color.set(k > 0.5 ? '#c8a0e8' : '#cfe6ff'); for (const l of lampL) { l.intensity = 70 * k; l.visible = k > 0.02; } for (const b of bulbs) b.material.emissiveIntensity = 0.3 + 3.0 * k; clockL.intensity = 40 * k; clockL.visible = k > 0.02; };
  s.userData.setDusk(0); s.userData.setClock(10, 10); return s; }
// ======================= INSIDE THE TOWER: the staircase =======================
// room x -12..12, z -7..7 (h 22). 14 steps along the back wall (z -6.9..-3.6) from x -8: step i (1..14) spans x [-8+(i-1)*1.15, -8+i*1.15], top y = 0.8 i.
// Landing at the top (x 8.1..11.7, y 11.2). Blue door on the LEFT wall (x -12) at z 2 (opens into the room).
export const ST = { x0: -8, w: 1.15, rise: 0.8, z: -5.25, n: 14 };
export const stairTop = x => { const i = Math.floor((x - ST.x0) / ST.w) + 1; if (x < ST.x0) return 0; if (i > ST.n) return ST.n * ST.rise; return i * ST.rise; };
export function towerIn() { const s = new THREE.Scene(); s.name = 'torre-dentro'; s.background = new THREE.Color('#2a1a3a');
  const r = room(s, { w: 24, d: 14, h: 22, front: true, wallTex: brick('#d8885a', '#efe2cc', [4, 4]), trim: '#8a5a3a', floorTex: TEX.planks('#8a5a3a', [3, 2]), doors: [{ wall: 'left', x: -2, name: 'porta', color: '#2a62d8', inward: true }], hall: '#ffb870', lampX: 0, lampZ: 0 }); const G = r.group;
  const sm_ = new THREE.MeshStandardMaterial({ map: TEX.planks('#a86a3a', [1, 1]), roughness: 0.75 }); const steps = [];
  for (let i = 1; i <= ST.n; i++) { const x = ST.x0 + (i - 0.5) * ST.w, h = i * ST.rise; const st = bx(G, ST.w, h, 3.3, i === 7 ? new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (q, w, hh) => { q.fillStyle = '#a86a3a'; q.fillRect(0, 0, w, hh); q.strokeStyle = '#2a1408'; q.lineWidth = 5; q.beginPath(); q.moveTo(0, 40); q.lineTo(30, 52); q.lineTo(46, 30); q.lineTo(70, 66); q.lineTo(96, 44); q.lineTo(128, 70); q.stroke(); q.beginPath(); q.moveTo(46, 30); q.lineTo(52, 0); q.stroke(); q.beginPath(); q.moveTo(70, 66); q.lineTo(64, 128); q.stroke(); }), roughness: 0.8 }) : sm_, x, h / 2, ST.z, { r: 0.03 }); obst(s, st, i === 7 ? 'degrau-7' : 'degrau'); steps.push(st);
    const nose = bx(G, ST.w + 0.02, 0.12, 3.36, '#6a3a1a', x, h - 0.04, ST.z, { r: 0.02 }); if (i === 7) { st.position.y -= 0.12; st.scale.x = 0.97; nose.position.y -= 0.12; nose.scale.x = 0.97; } }
  { const glow = new THREE.PointLight('#ff7a3a', 6, 5, 1.6); glow.position.set(ST.x0 + 6.5 * ST.w, 4.2, ST.z + 1.9); s.add(glow); s.userData.glow7 = glow; }
  const land = bx(G, 3.6, 0.6, 3.3, sm_, 9.9, ST.n * ST.rise - 0.3, ST.z, { r: 0.03 }); obst(s, land, 'patamar'); bx(G, 3.6, ST.n * ST.rise - 0.6, 3.3, mat('#8a5a3a'), 9.9, (ST.n * ST.rise - 0.6) / 2, ST.z, { r: 0 });
  // banister (gold) along the steps' front edge
  const bn = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, Math.hypot(ST.n * ST.w, ST.n * ST.rise), 8), mat('#e8b83a', { metal: 0.6, rough: 0.3 })); bn.position.set(ST.x0 + ST.n * ST.w / 2, ST.n * ST.rise / 2 + 2.4, ST.z + 1.72); bn.rotation.z = -(Math.PI / 2 - Math.atan2(ST.n * ST.rise, ST.n * ST.w)); G.add(bn);
  for (let i = 1; i <= ST.n; i += 2) bx(G, 0.08, 2.4, 0.08, '#e8b83a', ST.x0 + (i - 0.5) * ST.w, i * ST.rise + 1.2, ST.z + 1.72, { r: 0 });
  // decor: gears on the right wall turning, a slit window with dusk light, sconces, rope + pulleys
  const gears = []; for (const [y, z, rr, col] of [[15, -2, 3.2, '#c89a3a'], [18.5, 2.6, 2.0, '#a87a2a'], [12.6, 3.4, 1.4, '#d8aa4a']]) { const g = gear(rr, Math.round(rr * 7), 0.5, col); g.position.set(11.4, y, z); g.rotation.y = -Math.PI / 2; G.add(g); gears.push([g, rr]); } s.userData.gears = gears;
  for (const [x, y] of [[-6, 8], [4, 15]]) { const sc_ = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 10), mat('#fff0c0', { em: '#ffc060', ei: 2.5 })); sc_.position.set(x, y, -6.55); G.add(sc_); bx(G, 0.5, 0.6, 0.3, '#3a2a1a', x, y - 0.5, -6.6); }
  const pl1 = new THREE.PointLight('#ffb860', 90, 26, 1.4); pl1.position.set(-4, 9, 1); pl1.castShadow = true; s.add(pl1); const pl2 = new THREE.PointLight('#ffb060', 70, 24, 1.4); pl2.position.set(6, 16, 1); s.add(pl2);
  s.add(new THREE.HemisphereLight('#ffd8b0', '#5a3a4a', 0.7)); { const win_ = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 4.0), new THREE.MeshBasicMaterial({ color: '#ff9a5a' })); win_.position.set(-2, 15, -6.68); G.add(win_); bx(G, 1.8, 4.4, 0.2, '#6a3a1a', -2, 15, -6.72, { r: 0 }); win_.position.z = -6.6; }
  s.userData.room = r; s.userData.door = r.doors.porta; s.userData.steps = steps; return s; }
// ======================= THE CLOCK ROOM (top) =======================
// room x -11..11, z -9..9 (h 16). The clock face is in the FRONT wall (z +9, seen from behind, glowing with the dusk), centre y 8.
// Floor hatch (where he comes up) at (-6, 0, -4). Gears on the side walls, a shaft from the big gear to the clock centre.
export const MR = { face: V(0, 8, 8.6), hatch: V(-6, 0, -4) };
export function mechRoom() { const s = new THREE.Scene(); s.name = 'sala-relogio'; s.background = new THREE.Color('#2a1a3a');
  const r = room(s, { w: 22, d: 18, h: 16, front: true, wallTex: brick('#c8784a', '#e8d4b8', [4, 3]), trim: '#6a3a1a', floorTex: TEX.planks('#7a4a2a', [3, 3]), holes: [{ wall: 'front', x: 0, w: 9.6, y: 3.2, h: 9.6 }], lampX: 0, lampZ: -4 }); const G = r.group;
  const cf = clockFace(4.4); G.add(cf); cf.position.set(0, 8, 8.75); cf.rotation.y = Math.PI; cf.children[0].scale.x = -1; cf.children[0].material = cf.children[0].material.clone(); cf.children[0].material.side = THREE.DoubleSide; cf.children[0].material.emissive = new THREE.Color('#ffb060'); cf.children[0].material.emissiveIntensity = 0.85; s.userData.clock = cf;
  const back = new THREE.PointLight('#ffa050', 80, 14, 1.5); back.position.set(0, 8, 5.4); s.add(back);
  const gears = []; for (const [x, y, z, rr, ry, col] of [[-10.6, 7, 0, 3.6, Math.PI / 2, '#c89a3a'], [-10.6, 11.6, 4.2, 2.0, Math.PI / 2, '#a87a2a'], [10.6, 6, -2, 3.0, -Math.PI / 2, '#d8aa4a'], [10.6, 10.8, 2.4, 1.8, -Math.PI / 2, '#c89a3a'], [0, 8, 4.2, 1.6, 0, '#e8b83a']]) { const g = gear(rr, Math.round(rr * 7), 0.6, col); g.position.set(x, y, z); g.rotation.y = ry; G.add(g); gears.push([g, rr]); }
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 4.6, 14), mat('#5a4a3a', { metal: 0.6 })); shaft.rotation.x = Math.PI / 2; shaft.position.set(0, 8, 6.4); G.add(shaft);
  const bigShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 21, 14), mat('#5a4a3a', { metal: 0.6 })); bigShaft.rotation.z = Math.PI / 2; bigShaft.position.set(0, 7, 0); G.add(bigShaft);
  const hatch = bx(G, 3.4, 0.2, 3.4, '#3a2a1a', MR.hatch.x, 0.02, MR.hatch.z, { r: 0 }); const hl = bx(G, 3.0, 0.06, 3.0, '#6a4a2a', MR.hatch.x - 1.5, 0.15, MR.hatch.z, { r: 0 }); hl.position.set(MR.hatch.x + 0.2, 1.6, MR.hatch.z - 1.55); hl.rotation.x = -1.4;
  const shelf = FURN.shelf(G, s, -9.8, -6, Math.PI / 2, { seed: 3, w: 4, h: 6 }); const oil = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.9, 14), mat('#e8283a')); oil.position.set(6, 0.45, -7); G.add(oil);
  const pl = new THREE.PointLight('#ffc070', 60, 24, 1.4); pl.position.set(0, 13, -4); pl.castShadow = true; s.add(pl); s.add(new THREE.HemisphereLight('#ffd8b0', '#4a2a3a', 0.75));
  s.userData.room = r; s.userData.gears = gears; return s; }
// ======================= THE CLUB POOL =======================
// pool water x -9..9, z -16..4 (deck y 0, water y -1.2). Two diving towers at the deep end facing +z... : good (x -5) and INTERDITADO (x 5).
export function pool() { const s = new THREE.Scene(); s.name = 'piscina'; skyDome(s, '#2f86e8', '#8fcaf4'); const sun = daylight(s, { sunPos: [-40, 60, 50] }); sun.shadow.camera.left = -60; sun.shadow.camera.right = 60; sun.shadow.camera.top = 60; sun.shadow.camera.bottom = -60; sun.shadow.camera.updateProjectionMatrix();
  clouds(s, [[-40, 60, -90, 2.2], [40, 66, -100, 2.6], [90, 55, 20, 2], [-90, 60, 40, 2.2]]);
  const deck = TEX.tiles('#f4f0e8', '#e0dcd4', [30, 30]); for (const [w, d, x, z] of [[120, 50, 0, -41], [120, 50, 0, 29], [50.3, 20, -34.35, -6], [50.3, 20, 34.35, -6]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.4, d), new THREE.MeshStandardMaterial({ map: deck })); m.position.set(x, -0.2, z); m.receiveShadow = true; m.userData.ground = true; s.add(m); }
  const basin = new THREE.Mesh(new THREE.BoxGeometry(18.2, 0.3, 20.2), new THREE.MeshStandardMaterial({ map: TEX.tiles('#3ab0e8', '#5ac8f4', [6, 6]) })); basin.position.set(0, -4.2, -6); s.add(basin); for (const [w, d, x, z] of [[18.2, 0.3, 0, 4], [18.2, 0.3, 0, -16], [0.3, 19.68, -9, -6], [0.3, 19.68, 9, -6]]) bx(s, w, 4.2, d, new THREE.MeshStandardMaterial({ map: TEX.tiles('#3ab0e8', '#5ac8f4', [4, 2]) }), x, -2.1, z, { r: 0 });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(18, 20, 40, 40), new THREE.MeshPhysicalMaterial({ color: '#2ab0f0', roughness: 0.05, transparent: true, opacity: 0.82, clearcoat: 1 })); water.rotation.x = -Math.PI / 2; water.position.set(0, -0.6, -6); water.userData.ground = true; s.add(water); s.userData.water = water;
  for (const [x, c] of [[-4.5, '#e8283a'], [0, '#ffffff'], [4.5, '#f4c03a']]) { for (let k = 0; k < 20; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), mat(k % 2 ? c : '#2a62d8')); b.position.set(x, -0.55, -15.5 + k * 1.0); s.add(b); } }
  bx(s, 19.2, 0.3, 1.0, '#f4f0e8', 0, 0.05, 4.5, { r: 0.04 }); bx(s, 19.2, 0.3, 1.0, '#f4f0e8', 0, 0.05, -16.5, { r: 0.04 });
  const good = divingTower(s, s, -5, -19, 0, { h: 6.5 }); const bad = divingTower(s, s, 5, -19, 0, { h: 10, bad: true }); s.userData.good = good; s.userData.bad = bad;
  // umbrellas + loungers + life ring + fence + houses
  for (const [x, z, col] of [[-16, 6, '#e8283a'], [16, 6, '#3ab04a'], [-16, -14, '#f4c03a'], [16, -14, '#2a8ad8']]) { const p = bx(s, 0.2, 6, 0.2, '#e8e8f0', x, 3, z, { r: 0 }); obst(s, p, 'guarda-sol'); const um = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.2, 12, 1, true), new THREE.MeshStandardMaterial({ map: TEX.stripes(col, '#ffffff', [6, 1]), side: THREE.DoubleSide })); um.position.set(x, 6.4, z); um.castShadow = true; s.add(um);
    const lo = bx(s, 1.6, 0.5, 4.2, '#ffffff', x + (x < 0 ? 2.4 : -2.4), 0.6, z, { r: 0.1 }); obst(s, lo, 'espreguicadeira'); }
  const ringM = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.25, 12, 24), new THREE.MeshStandardMaterial({ map: TEX.stripes('#e8283a', '#ffffff', [4, 1]) })); ringM.position.set(-12, 3.2, -16.6 - 0.4); s.add(ringM);
  const fz = 22; const fg = new THREE.Group(); s.add(fg); for (let x = -40; x <= 40; x += 1.0) bx(fg, 0.1, 3.4, 0.1, '#3a8ad8', x, 1.7, fz, { r: 0 }); for (const y of [0.4, 3.2]) bx(fg, 80, 0.12, 0.12, '#3a8ad8', 0, y, fz, { r: 0 });
  surroundRows(s, 26, 40, false); houseRow(s, -50, [-51, -34, -17, 0, 17, 34, 51], { seed: 3 }); { const L = houseRow(s, 0, [-34, -17, 0, 17, 34], { seed: 5 }); L.rotation.y = Math.PI / 2; L.position.set(-64, 0, -6); const R = houseRow(s, 0, [-34, -17, 0, 17, 34], { seed: 0 }); R.rotation.y = -Math.PI / 2; R.position.set(64, 0, -6); }
  skyline(s, -150, 150, -95, false); for (const [hx, hz, r, h, col] of [[-80, -130, 40, 44, '#5aa860'], [30, -140, 46, 52, '#4a9a58'], [-140, 30, 40, 40, '#62b068'], [140, 20, 40, 42, '#4a9a58']]) hill(s, hx, hz, r, h, col);
  for (const [x, z] of [[-26, -26], [26, -26], [-30, 14], [30, 14]]) tree(s, x, z, 1.0);
  return s; }
export function buildSets11() { const room_ = bedroom(); const B = corkBoard(room_.userData.room.group, 7.9, 8.4, -8.62, 0); B.scale.setScalar(0.75); room_.userData.board = B; return { plaza: plaza(), tin: towerIn(), mech: mechRoom(), pool: pool(), hall: corridor(), room: room_ }; }
