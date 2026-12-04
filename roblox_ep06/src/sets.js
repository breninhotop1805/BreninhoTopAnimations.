// EP06 sets — 360° WORLD everywhere (every outdoor set has buildings/trees on ALL sides + saturated sky). Colourful interiors.
// saturated sky. Colourful interiors (no white rooms). Kit proportions: character 5.2, door 4.6×7.8, ceiling 12.
import * as THREE from 'three';
import { SC, mat, bx, obst, canvasTex, TEX, textTex, wall, door, win, FURN, room, house, daylight, interiorLight, WORLD_FONT } from './kit.js';
import { schoolFront, cityHall, fridge } from './props.js';

import { calendar } from "./props5.js";
import { fence, car, goal } from "./props6.js";
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// ---------- sky dome (saturated, never white at the horizon) + clouds ----------
export function skyDome(s, top = '#2f86e8', bot = '#8fcaf4') { const u = { top: { value: new THREE.Color(top) }, bot: { value: new THREE.Color(bot) } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: u, vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top, bot; varying vec3 vP; void main(){ float k = smoothstep(-0.05, 0.5, vP.y); gl_FragColor = vec4(mix(bot, top, k), 1.0); }' })); m.name = 'ceu'; m.renderOrder = -10; s.add(m); s.userData.sky = m; return m; }
export function clouds(s, list) { for (const [x, y, z, k] of list) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(k); s.add(g); for (const [px, py, r] of [[0, 0, 3], [3, -0.5, 2.3], [-3, -0.6, 2.2], [1.4, 1.2, 2.2]]) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat('#ffffff', { rough: 1 })); m.position.set(px, py, 0); g.add(m); } } }
const tree = (s, x, z, k = 1) => { const t = new THREE.Group(); s.add(t); t.position.set(x, 0, z); t.scale.setScalar(k); const tr = bx(t, 0.9, 6, 0.9, '#7a4a2a', 0, 3, 0); for (const [px, py, r, c] of [[0, 8, 3.4, '#3ea84a'], [1.8, 6.6, 2.3, '#4ab84a'], [-1.8, 6.8, 2.4, '#35a040']]) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat(c, { rough: 0.8 })); m.position.set(px, py, 0); m.castShadow = true; t.add(m); } obst(s, tr, 'árvore'); return t; };
const hill = (s, x, z, r, h, col) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mat(col, { rough: 1 })); m.position.set(x, h / 2 - 1, z); s.add(m); return m; };
// far skyline: colourful blocks with lit windows (beyond the rows) so the horizon is never empty
const skyline = (s, x0, x1, z, night) => { let x = x0, i = 0; while (x < x1) { const w = 8 + (i * 7) % 6, h = 18 + (i * 13) % 22; const col = ['#e8a0c0', '#a0c8f0', '#f4d08a', '#b0e0a0', '#c8b0f0'][i % 5];
    const t = canvasTex(64, 128, (q, W, H) => { q.fillStyle = col; q.fillRect(0, 0, W, H); for (let yy = 8; yy < H - 8; yy += 14) for (let xx = 6; xx < W - 6; xx += 14) { q.fillStyle = night ? (((xx + yy + i) % 3) ? '#ffd890' : '#3a3a5a') : '#5a8ac8'; q.fillRect(xx, yy, 8, 9); } });
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 8), new THREE.MeshStandardMaterial({ map: t, emissive: night ? '#ffffff' : '#000000', emissiveMap: night ? t : null, emissiveIntensity: night ? 0.35 : 0 })); b.position.set(x + w / 2, h / 2, z); s.add(b); x += w + 1.5; i++; } };
function surroundRows(s, zFront, zBack, night) { const cols = ['#f2a4c8', '#7ec8f0', '#f6c25a', '#8fd47a', '#f08a5a', '#b89cf0']; const g = new THREE.Group(); s.add(g); g.position.set(0, 0, zBack); g.rotation.y = Math.PI;
  [-51, -34, -17, 0, 17, 34, 51].forEach((x, i) => house(g, s, { x, z: 0, w: 15, color: cols[i % 6], shutters: '#2a5ab0', doorX: (i % 2 ? -2.6 : 2.6), night, alt: i % 2 }));
  const road = new THREE.Mesh(new THREE.BoxGeometry(200, 0.3, 14), new THREE.MeshStandardMaterial({ map: TEX.cobble('#b8b4ae', [25, 2]) })); road.position.set(0, -0.12, zBack - 13); road.receiveShadow = true; road.userData.ground = true; s.add(road);
  for (const tx of [-40, -20, 20, 40]) tree(s, tx, zBack - 22, 0.9); skyline(s, -110, 110, zBack + 40, night); for (const ex of [-1, 1]) skyline(s, ex > 0 ? 70 : -130, ex > 0 ? 130 : -70, zFront + 20, night); }
// ======================= TOWN STREET: HIS house (row A, centre, picket fence + gate), GRANDMA's house (row B, world x=34),
// the BAKERY (row A, world x=-34, awning + sign + "VOLTO JÁ"), parked car, a lamp post that can fall =======================
export const GRAN_X = 34;
function townStreet() { const s = new THREE.Scene(); skyDome(s, '#2f86e8', '#8fcaf4');
  const sun = daylight(s, { sunPos: [-30, 55, 60] }); sun.shadow.camera.left = -70; sun.shadow.camera.right = 70; sun.shadow.camera.top = 70; sun.shadow.camera.bottom = -70; sun.shadow.camera.updateProjectionMatrix(); clouds(s, [[-40, 60, -80, 2], [30, 70, -90, 2.4], [80, 55, 90, 1.8], [-70, 65, 100, 2.2]]);
  const gr = new THREE.Mesh(new THREE.BoxGeometry(420, 0.2, 420), mat('#5ab84a', { rough: 1 })); gr.position.set(0, -0.62, 16); gr.receiveShadow = true; gr.userData.ground = true; s.add(gr);
  const road = new THREE.Mesh(new THREE.BoxGeometry(200, 0.3, 16), new THREE.MeshStandardMaterial({ map: TEX.cobble('#b8b4ae', [25, 2]) })); road.position.set(0, -0.45, 16); road.receiveShadow = true; road.userData.ground = true; s.add(road);
  for (const zc of [4, 28]) { const wk = new THREE.Mesh(new THREE.BoxGeometry(200, 0.3, 8), new THREE.MeshStandardMaterial({ map: TEX.tiles('#f0e4d0', '#e0d2bc', [50, 2]) })); wk.position.set(0, -0.15, zc); wk.receiveShadow = true; wk.userData.ground = true; s.add(wk); bx(s, 200, 0.4, 0.5, '#c8c4bc', 0, -0.15, zc + (zc < 16 ? 4.0 : -4.0), { r: 0.08 }); }
  const cols = [['#f2a4c8', '#3a8a5a'], ['#7ec8f0', '#2a5ab0'], ['#f6c25a', '#c83a2a'], ['#8fd47a', '#2a6ab0'], ['#f08a5a', '#2a8a8a'], ['#b89cf0', '#3a6a3a']];
  const H_ = { A: [], B: [] }; const rowA = new THREE.Group(); s.add(rowA); const rowB = new THREE.Group(); s.add(rowB); rowB.position.set(0, 0, 32); rowB.rotation.y = Math.PI;
  const xsA = [[-68, 15], [-51, 15], [-34, 16], [-17, 15], [0, 16], [17, 15], [34, 16], [51, 15], [68, 15]];
  const build = (row, seed) => xsA.forEach(([x, w], i) => { let [c, sh] = cols[(i + seed) % cols.length]; let dx = (i % 2 ? -1 : 1) * (w * 0.18);
    const gran = row === rowB && x === -GRAN_X, bake = row === rowA && x === -34, ours = row === rowA && x === 0; if (gran) { c = '#ff9ec8'; sh = '#2a8a8a'; dx = -2.88; } if (bake) { c = '#f6c25a'; sh = '#c83a2a'; dx = 0; } if (ours) { c = '#7ec8f0'; sh = '#2a5ab0'; dx = 2.88; }
    const h = house(row, s, { x, z: 0, w, color: c, shutters: sh, doorX: dx, flowers: i % 2 === 0 || gran, roof: ['#c8502a', '#a84a3a', '#d8603a'][i % 3], alt: i % 2, doorColor: gran ? '#3ab0a0' : undefined }); h.dx = dx; (row === rowA ? H_.A : H_.B).push(h); });
  build(rowA, 0); build(rowB, 3);
  const ours = H_.A[4], gran = H_.B[2], bake = H_.A[2]; { const d = gran.door, orig = d.set.bind(d); d.set = k => { orig(k * 0.85); d.hinge.rotation.y *= -1; }; /* grandma's door opens OUTWARD onto her step */ } gran.door.set(0);
  // HIS yard: white picket fence + gate in front of the door, porch sofa
  s.userData.fence = fence(rowA, s, -7.6, 7.6, 5.7, [ours.dx - 1.3, ours.dx + 1.3]); s.userData.sofa = FURN.sofa(rowA, s, -3.6, 2.6, 0, { color: '#e8743a', w: 5.0 });
  // GRANDMA's window: warm lit interior + lace curtains (the dog stares at it)
  { const g = gran.group; const lit = new THREE.PointLight('#ffc070', 45, 9, 1.5); lit.position.set(gran.dx > 0 ? -4.6 : 4.6, 6.4, -0.7); g.add(lit); s.userData.granLight = lit; }
  // BAKERY decoration on its facade (inside its 16-wide face): striped awning, sign, "VOLTO JÁ" board on the door, bread in the windows
  { const g = bake.group; const aw = new THREE.Mesh(new THREE.BoxGeometry(14.4, 0.25, 2.4), new THREE.MeshStandardMaterial({ map: TEX.stripes('#e8283a', '#ffffff', [8, 1]) })); aw.position.set(0, 8.75, 1.5); aw.rotation.x = 0.22; aw.castShadow = true; g.add(aw);
    const sg = bx(g, 9.5, 1.6, 0.25, '#7a3a1a', 0, 10.4, 0.55, { r: 0.08 }); const st = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 1.3), new THREE.MeshStandardMaterial({ map: textTex('PADARIA', { color: '#ffd24a', w: 1024, h: 150, size: 0.85 }), transparent: true })); st.position.set(0, 10.4, 0.69); g.add(st);
    const vb = new THREE.Group(); g.add(vb); vb.position.set(0, 5.6, 0.32); bx(vb, 2.3, 1.2, 0.08, '#fff6e0', 0, 0, 0.0, { r: 0.04 }); const vt = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.0), new THREE.MeshStandardMaterial({ map: textTex(['VOLTO', 'JÁ!'], { color: '#c8283a', w: 256, h: 128, size: 0.8 }), transparent: true })); vt.position.z = 0.05; vb.add(vt);
    for (const sx of [-0.8, 0.8]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.3, 6), mat('#4a3a2a')); c.position.set(sx * 0.6, 1.1, 0.0); c.rotation.z = -sx * 0.5; vb.add(c); } s.userData.volto = vb; }
  s.userData.car = car(s, s, -14, 11.2, Math.PI / 2, '#e8283a'); car(s, s, 46, 20.8, -Math.PI / 2, '#3a8ad8');
  // lamp posts (static) + ONE that falls (pivot at its base, on HIS side between his house and grandma's route)
  for (const lx of [-42, -25, -8, 8, 25, 42]) for (const lz of [8.6, 23.4]) { if (lx === 25 && lz === 23.4) continue; const lp = new THREE.Group(); s.add(lp); lp.position.set(lx, 0, lz); const pole = bx(lp, 0.35, 11, 0.35, '#2a2a30', 0, 5.5, 0); bx(lp, 1.0, 1.3, 1.0, '#2a2a30', 0, 11.4, 0);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 10), mat('#fff4d0', { em: '#ffe8a0', ei: 0.3 })); bulb.position.set(0, 10.8, 0); lp.add(bulb); obst(s, pole, 'poste'); }
  { const lp = new THREE.Group(); s.add(lp); lp.position.set(25, 0, 23.4); bx(lp, 0.35, 11, 0.35, '#2a2a30', 0, 5.5, 0); bx(lp, 1.0, 1.3, 1.0, '#2a2a30', 0, 11.4, 0); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 10), mat('#fff4d0', { em: '#ffe8a0', ei: 0.3 })); bulb.position.set(0, 10.8, 0); lp.add(bulb); lp.traverse(o => { o.userData.dyn = true; }); s.userData.fallPost = lp; }
  for (const tx of [-60, -26, 26, 60]) { tree(s, tx, 7.0, 0.85); if (Math.abs(tx) !== 26) tree(s, tx + 8, 25.0, 0.85); }
  skyline(s, -110, 110, -60, false); skyline(s, -110, 110, 95, false); for (const ex of [-1, 1]) { for (let k = 0; k < 4; k++) { const hz = -10 + k * 14; const b = house(s, s, { x: ex * (81 + (k % 2) * 2), z: hz, w: 14, color: cols[k % 6][0], shutters: cols[k % 6][1] }); b.group.rotation.y = -ex * Math.PI / 2; } skyline(s, ex > 0 ? 100 : -160, ex > 0 ? 160 : -100, 16, false); }
  for (let i = 0; i < 10; i++) hill(s, -180 + i * 40, -110 - (i % 3) * 10, 30 + (i % 4) * 6, 28 + (i % 3) * 10, '#6ac85a');
  // PERF: keep only a few point lights (his door lamp, grandma's door lamp + window, bakery door lamp)
  { const keep = new Set([s.userData.granLight]); for (const h of [ours, gran, bake]) h.group.traverse(o => { if (o.isPointLight) keep.add(o); }); const rm = []; s.traverse(o => { if (o.isPointLight && !keep.has(o)) rm.push(o); }); rm.forEach(o => o.removeFromParent()); }
  s.userData.ours = ours; s.userData.gran = gran; s.userData.bake = bake; s.userData.H = H_; return s; }
// ======================= CITY HALL plaza (mayor + elephants) =======================
function hallSet() { const s = new THREE.Scene(); skyDome(s); const sun = daylight(s, { sunPos: [-30, 55, 50] }); sun.shadow.camera.left = -60; sun.shadow.camera.right = 60; sun.shadow.camera.updateProjectionMatrix(); clouds(s, [[-30, 60, -80, 2], [40, 70, 90, 2.2]]);
  const gr = new THREE.Mesh(new THREE.BoxGeometry(260, 0.2, 200), new THREE.MeshStandardMaterial({ map: TEX.cobble('#d8c8a8', [40, 30]) })); gr.position.set(0, -0.1, 20); gr.receiveShadow = true; gr.userData.ground = true; s.add(gr);
  cityHall(s, s, 0, -14); for (const tx of [-24, 24]) tree(s, tx, 4); for (const [fx, c] of [[-20, '#e8283a'], [20, '#2a62d8']]) { const p = bx(s, 0.25, 9, 0.25, '#d8d8e0', fx, 4.5, -4); const f = bx(s, 2.4, 1.5, 0.06, c, fx + 1.3, 8.2, -4, { r: 0 }); }
  surroundRows(s, -14, 56, false); return s; }
// ======================= SCHOOL CORRIDOR: rainbow lockers, the classroom door JAMMED with dragons =======================
function schoolSet() { const s = new THREE.Scene(); s.background = new THREE.Color('#9ad0f4'); const r = room(s, { w: 22, d: 26, cz: 3, front: true, wall: '#6ad0c0', trim: '#f4c03a', floorTex: TEX.tiles('#f46a6a', '#fff0d8', [6, 7]), doors: [{ wall: 'back', x: 0, name: 'sala', color: '#2a62d8' }], hall: '#ffd8a0', windows: [{ wall: 'left', x: 6, w: 4, h: 4.4 }] }); const G = r.group;
  r.doors.sala.set(1); FURN.lockers(G, s, 7.9, -2, -Math.PI / 2, { n: 8 }); FURN.lockers(G, s, -10.2, -2.5, Math.PI / 2, { n: 5 });
  const sg = bx(G, 3.6, 1.2, 0.16, '#2a62d8', 0, 9.6, -9.6, { r: 0.06 }); const st = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 1.0), new THREE.MeshStandardMaterial({ map: textTex('SALA 5', { color: '#ffffff', w: 512, h: 150, size: 0.8 }), transparent: true })); st.position.set(0, 9.6, -9.5); G.add(st);
  for (const [fx, c] of [[-6.5, '#e84a6a'], [5.0, '#f4c03a']]) bx(G, 2.6, 1.8, 0.1, c, fx, 8.2, -9.64, { r: 0.04 }); FURN.wallClock(G, -4.2, 9.6, -9.64, 0, { h: 8, m: 5 });
  interiorLight(s, { pos: [0, 10.4, 0], i: 120 }); const sun = new THREE.DirectionalLight('#fff0d0', 1.4); sun.position.set(-30, 20, 4); sun.castShadow = true; s.add(sun, sun.target); s.userData.room = r; return s; }
// ======================= HIS LIVING ROOM: sofa, TV + console, wall calendar, phone =======================
function livingSet() { const s = new THREE.Scene(); s.background = new THREE.Color('#9ad0f4'); const r = room(s, { w: 26, d: 26, cz: 3, front: true, wall: '#8a8af4', trim: '#ffffff', floorTex: TEX.planks('#c08a5a', [3, 3]), windows: [{ wall: 'left', x: 0, w: 4.4, h: 4.4 }] }); const G = r.group;
  s.userData.sofa = FURN.sofa(G, s, 0, -6.5, 0, { color: '#f4a03a', w: 6.4 }); FURN.rug(G, 0, -1.5, 9, 5, '#e84a6a', '#f4c03a'); const tvg = FURN.tv(G, 0, 4.5, Math.PI); s.userData.tv = tvg; FURN.shelf(G, s, 9.6, -6, -Math.PI / 2, { seed: 7 }); FURN.nightstand(G, s, -5.0, -7.6, 0, { lit: true, shade: '#7ad0f4' });
  s.userData.cal = calendar(G, 6.5, 7.6, -9.62, 0); FURN.wallClock(G, -3.0, 9.4, -9.64, 0, { h: 12, m: 0 }); for (const [fx, c] of [[-8.5, '#3ab04a'], [-6.4, '#f4c03a']]) bx(G, 1.7, 2.2, 0.1, c, fx, 7.8, -9.64, { r: 0.04 });
  interiorLight(s, { pos: [0, 10.4, -1], i: 115 }); const sun = new THREE.DirectionalLight('#ffe8c0', 1.6); sun.position.set(-30, 18, 2); sun.castShadow = true; s.add(sun, sun.target); s.userData.room = r; return s; }
// ======================= GRANDMA's KITCHEN: warm, gingham table, HIS plate waiting, stove pot, red wall phone, door to the street =======================
function granKitchen() { const s = new THREE.Scene(); s.background = new THREE.Color('#9ad0f4'); const r = room(s, { w: 26, d: 26, cz: 3, front: true, wall: '#f4c45a', trim: '#e84a6a', floorTex: TEX.tiles('#e8283a', '#fff4e4', [7, 7]), windows: [{ wall: 'left', x: -2, w: 4.4, h: 4.4 }], doors: [{ wall: 'right', x: 2, name: 'porta-vo', color: '#3ab0a0', inward: true }] }); const G = r.group;
  const ct = new THREE.Group(); G.add(ct); ct.position.set(-2, 0, -9.0); bx(ct, 13, 2.7, 2.4, '#3ab0a0', 0, 1.35, 0); bx(ct, 13.3, 0.25, 2.6, '#f4f0e8', 0, 2.82, 0.05); for (let i = 0; i < 5; i++) bx(ct, 2.2, 2.2, 0.08, '#2a9a8a', -4.8 + i * 2.4, 1.3, 1.23, { r: 0.03 }); bx(ct, 13, 3.0, 1.4, '#3ab0a0', 0, 8.0, -0.5); obst(s, ct.children[0], 'balcao');
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.8, 1.0, 24), mat('#e8283a', { metal: 0.2, rough: 0.35 })); pot.position.set(3.5, 3.45, 0); ct.add(pot); s.userData.pot = pot.getWorldPosition ? pot : null;
  const flour = bx(ct, 1.0, 1.4, 0.8, '#f4ead8', -4.0, 3.65, 0.2, { r: 0.15 }); const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.6, 12), mat('#d8a060')); pin.rotation.z = Math.PI / 2; pin.position.set(-1.6, 3.1, 0.3); ct.add(pin);
  const tb = FURN.table(G, s, 0, 2.6, 0, { w: 6.0, d: 3.6, cloth: '#2a62d8' }); s.userData.table = tb; s.userData.seats = [[-1.6, 0.3, 0], [1.6, 4.9, Math.PI]].map(([x, z, ry]) => ({ x, z, ry, chair: FURN.chair(G, s, x, z, ry, { color: '#c8864a' }) }));
  const ph = new THREE.Group(); G.add(ph); ph.position.set(-12.6, 6.0, 4.5); ph.rotation.y = Math.PI / 2; bx(ph, 1.0, 1.5, 0.3, '#e8283a', 0, 0, 0, { r: 0.12 }); s.userData.wallPhone = ph;
  FURN.wallClock(G, 6.0, 9.0, -9.64, 0, { h: 12, m: 10 }); for (const [fx, c] of [[-7, '#3ab04a'], [-4.5, '#2a62d8']]) bx(G, 1.8, 1.4, 0.1, c, fx, 9.2, -9.64, { r: 0.04 }); FURN.rug(G, 7.5, 8, 4, 3, '#3ab04a', '#ffffff');
  const lampC = new THREE.Mesh(new THREE.ConeGeometry(1.3, 1.0, 24, 1, true), mat('#3ab0a0', { side: THREE.DoubleSide })); lampC.position.set(0, 9.6, 2.6); G.add(lampC); bx(G, 0.06, 1.9, 0.06, '#26262e', 0, 11.05, 2.6, { r: 0 });
  const warm = new THREE.PointLight('#ffd8a0', 50, 18, 1.4); warm.position.set(0, 8.6, 2.6); warm.castShadow = true; s.add(warm);
  interiorLight(s, { pos: [0, 10.4, 0], i: 100 }); const sun = new THREE.DirectionalLight('#fff0d0', 1.4); sun.position.set(-30, 20, 4); sun.castShadow = true; s.add(sun, sun.target); s.userData.room = r; s.userData.door = r.doors['porta-vo']; return s; }
// ======================= CLASSROOM (exam) =======================
function classSet() { const s = new THREE.Scene(); s.background = new THREE.Color('#9ad0f4'); const r = room(s, { w: 26, d: 26, cz: 3, front: true, wall: '#f4a06a', trim: '#2a62d8', floorTex: TEX.tiles('#3ab0e8', '#f4f0e8', [7, 7]), windows: [{ wall: 'left', x: -2, w: 4, h: 4.4 }, { wall: 'left', x: 6, w: 4, h: 4.4 }] }); const G = r.group;
  FURN.board(G, 0, 6.6, -9.6, 0, { text: 'PROVA', w: 10, h: 4.2 }); FURN.wallClock(G, 8.5, 9.4, -9.64, 0, { h: 10, m: 40 }); s.userData.desks = [];
  for (const [dx, dz] of [[-6, -2.5], [0, -2.5], [6, -2.5], [-6, 3.5], [0, 3.5], [6, 3.5]]) { FURN.desk(G, s, dx, dz, 0); const ch = FURN.chair(G, s, dx, dz + 2.0, Math.PI, { color: '#e84a6a' }); s.userData.desks.push({ x: dx, z: dz + 2.0, ry: Math.PI }); }
  interiorLight(s, { pos: [0, 10.4, 0], i: 125 }); const sun = new THREE.DirectionalLight('#fff0d0', 1.5); sun.position.set(-30, 20, 4); sun.castShadow = true; s.add(sun, sun.target); s.userData.room = r; return s; }
// ======================= SOCCER FIELD ("tinha jogo") =======================
function fieldSet() { const s = new THREE.Scene(); skyDome(s); const sun = daylight(s, { sunPos: [30, 55, 50] }); sun.shadow.camera.left = -60; sun.shadow.camera.right = 60; sun.shadow.camera.updateProjectionMatrix(); clouds(s, [[-30, 55, -70, 2], [40, 65, 80, 2.4]]);
  const ft = canvasTex(512, 512, (q, w, h) => { for (let i = 0; i < 8; i++) { q.fillStyle = i % 2 ? '#4ab84a' : '#3aa83e'; q.fillRect(0, i * h / 8, w, h / 8); } q.strokeStyle = '#ffffff'; q.lineWidth = 6; q.strokeRect(20, 20, w - 40, h - 40); q.beginPath(); q.moveTo(20, h / 2); q.lineTo(w - 20, h / 2); q.stroke(); q.beginPath(); q.arc(w / 2, h / 2, 60, 0, 7); q.stroke(); q.strokeRect(w / 2 - 110, 20, 220, 90); });
  const gr = new THREE.Mesh(new THREE.BoxGeometry(70, 0.2, 90), new THREE.MeshStandardMaterial({ map: ft })); gr.position.set(0, -0.1, 0); gr.receiveShadow = true; gr.userData.ground = true; s.add(gr);
  const out = new THREE.Mesh(new THREE.BoxGeometry(300, 0.2, 300), mat('#5ab84a', { rough: 1 })); out.position.set(0, -0.25, 0); out.receiveShadow = true; out.userData.ground = true; s.add(out);
  goal(s, 0, -40, 0); for (const sx of [-1, 1]) { const st = new THREE.Group(); s.add(st); st.position.set(sx * 42, 0, 0); for (let k = 0; k < 4; k++) bx(st, 3, 1.0 + k * 1.2, 60, ['#e8283a', '#f4c03a', '#2a62d8', '#3ab04a'][k], -sx * (-k * 3), 0.5 + k * 0.6, 0, { r: 0.05 }); }
  for (const tx of [-30, -10, 10, 30]) tree(s, tx, -52, 1.0); surroundRows(s, -56, 70, false); skyline(s, -110, 110, -90, false); return s; }
export function buildSets() { return { street: townStreet(), hall: hallSet(), school: schoolSet(), living: livingSet(), kitchen: granKitchen(), classroom: classSet(), field: fieldSet() }; }
