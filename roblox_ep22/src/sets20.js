// EP20 "A voz da meia-noite" — sets.
//  world : the EP16 town (360°: avenue, plaza + clock tower, bakery, hill, sea) at NIGHT (deep blue sky, warm windows, street lamps) -> dawn at the end.
//          + the town RULE board on the sidewalk, the bakery door plaque, his house (right row) and the neighbour's house in front (left row, dark).
//  quarto: HIS bedroom at night: DOUBLE bed (him + the thing), quilt with humps that follow who is in bed, nightstand (lamp, radio, alarm clock),
//          window with moon + curtains (left wall), door to the corridor (right wall), dog cushion, desk, shelf, wall calendar.
//  corr  : the house corridor at night: long, family photos, runner rug; his door near the camera end, the KITCHEN doorway glowing at the far end.
//  coz   : the kitchen at night (blue tiles, red table cloth) where the real mother spent the night.
//  jantar: the neighbour's empty dining room: dinner still on the table, a chair pulled back, moonlight.
//  vo    : an old lady's pink bedroom (radio on the nightstand) for "everybody sleeps with the radio on".
import * as THREE from 'three';
import { bx, mat, TEX, canvasTex, textTex, obst, SC, room, FURN, interiorLight, WORLD_FONT } from './kit.js';
import { buildSets16, WD } from './sets16.js';
import { homeKitchen } from './sets9.js';
import { radio, curtains, bedLamp } from './props9.js';
import { alarmClock, sunDisk } from './props18.js';
import { calendar } from './props15.js';
import { plate } from './props5.js';
import { photoFrame, moon } from './props7.js';
import { pottedPlant, floorLamp } from './props17.js';
export { WD };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const add = (p, o, x, y, z, ry = 0) => { p.add(o); o.position.set(x, y, z); o.rotation.y = ry; return o; };
// ---------------- bedroom layout (his room) ----------------
//  room x -13..13, z -10..14 (cz 2). Bed: headboard on the back wall, centre x BED.x, mattress top BED.top. Sleeping spots: HIM on the right half (x BED.r), the thing on the left half (x BED.l).
export const BED = { x: -1.3, z: -5.4, L: 8.6, W: 7.6, top: 1.95, r: 0.35, l: -2.05, headZ: -8.75 };
export const QR = { stand: V(4.25, 0, -8.6), clock: V(3.85, 2.2, -8.5), radio: V(4.75, 2.2, -8.75), lamp: V(4.95, 2.2, -8.35), door: V(13, 0, 4), win: V(-13, 0, -2), dog: V(-6.6, 0, 4.6), cal: V(8.6, 7.4, -9.62) };
function stars(g, s = 256, n = 26) { return canvasTex(s, s, (q, w, h) => { q.fillStyle = '#2a3aa8'; q.fillRect(0, 0, w, h); q.fillStyle = '#3446b8'; for (let i = 0; i < 8; i++) q.fillRect(i * 32, 0, 14, h); q.fillStyle = 'rgba(255,224,120,0.85)';
  for (let i = 0; i < n; i++) { const x = (i * 97) % w, y = (i * 53) % h, r = 3 + (i % 3) * 2; q.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? r * 0.45 : r; q.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } q.fill(); } }, [5, 3]); }
// the quilt: a subdivided plane over the mattress whose height follows smooth humps (who lies where) — set({ a: 'lie'|'sit'|0, b: 0..1 })
function quilt(p) { const L = BED.L - 1.2, W = BED.W + 0.5; const geo = new THREE.PlaneGeometry(W, L, 60, 70); geo.rotateX(-Math.PI / 2); const pos = geo.attributes.position; const base = pos.array.slice();
  const tex = canvasTex(512, 512, (q, w, h) => { q.fillStyle = '#e8486a'; q.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) { q.fillStyle = (x + y) % 128 ? '#ffd860' : '#3ab0e8'; q.fillRect(x + 8, y + 8, 48, 48); q.fillStyle = '#e8486a'; q.beginPath(); q.arc(x + 32, y + 32, 12, 0, 7); q.fill(); } q.strokeStyle = 'rgba(255,255,255,0.7)'; q.lineWidth = 4; for (let y = 0; y <= h; y += 64) { q.beginPath(); q.moveTo(0, y); q.lineTo(w, y); q.stroke(); } }, [2, 2]);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, side: THREE.DoubleSide })); m.name = 'colcha'; m.castShadow = true; m.receiveShadow = true; m.userData.lensOk = false; p.add(m);
  const z0 = BED.z + BED.L / 2 - L / 2; m.position.set(BED.x, BED.top + 0.08, z0 + 0.4); const ox = BED.x, oz = m.position.z;
  const sst = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }; const hump = (x, z, cx, cz0, cz1, hw, hh) => { const dx = Math.abs(x - cx) / hw; if (dx >= 1) return 0; const tz = z < cz0 ? Math.max(0, 1 - (cz0 - z) / 0.8) : z > cz1 ? Math.max(0, 1 - (z - cz1) / 0.7) : 1; return hh * Math.pow(Math.cos(dx * Math.PI / 2), o_.pw) * (tz * tz * (3 - 2 * tz)); }; const o_ = { pw: 0.55 };
  let key = ''; m.set = (o = {}) => { const k = JSON.stringify(o); if (k === key) return; key = k; const a = o.a ?? 0, b = o.b ?? 0;
    for (let i = 0; i < pos.count; i++) { const x = base[i * 3] + ox, z = base[i * 3 + 2] + oz; let h = 0.12;
      if (a === 'lie') h = Math.max(h, hump(x, z, BED.r, -7.35, -6.1, 2.2, 1.12), hump(x, z, BED.r, -6.1, -3.6, 2.0, 1.4));
      if (a === 'sit') h = Math.max(h, hump(x, z, BED.r, -7.6, -5.0, 1.35, 0.95));
      if (b) h = Math.max(h, hump(x, z, BED.l, -6.3, -3.3, 2.2, 2.15 * b));
      const edge = Math.max(0, Math.abs(base[i * 3]) - (BED.W / 2 - 0.1)); h -= edge * 2.2; pos.array[i * 3 + 1] = h + (o.fold ? 0 : 0); }
    pos.needsUpdate = true; geo.computeVertexNormals(); };
  m.set({}); return m; }
function bedroom(o = {}) { const s = new THREE.Scene(); s.name = o.name || 'quarto'; s.background = new THREE.Color('#0e1640'); const U = s.userData; U.bgThr = 0.97;
  const r = room(s, { w: 26, d: 24, cz: 2, front: true, wallTex: o.wallTex || stars(), trim: o.trim || '#f4c03a', floorTex: TEX.planks('#a8683a', [4, 4]), windows: [{ wall: 'left', x: -QR.win.z + 2 - 12 + 12, w: 4.6, h: 5 }], doors: [{ wall: 'right', x: QR.door.z - 2, name: 'porta', color: o.door || '#e8743a', inward: true }], hall: '#3a3050', night: true, lampX: 1, lampZ: 2 }); const G = r.group; U.room = r; U.door = r.doors.porta;
  // ---- the double bed
  const bed = new THREE.Group(); G.add(bed); bed.position.set(BED.x, 0, BED.z); const wood = o.wood || '#8a4a2a';
  const frame = bx(bed, BED.W, 0.9, BED.L, wood, 0, 0.75, 0); bx(bed, BED.W - 0.2, 0.7, BED.L - 0.3, '#f4f0ea', 0, 1.55, 0.1, { r: 0.22 });
  const hb = bx(bed, BED.W + 0.6, 4.6, 0.5, wood, 0, 2.3, -BED.L / 2 - 0.05, { r: 0.18 }); bx(bed, BED.W - 0.6, 2.4, 0.2, o.hbPad || '#f4c03a', 0, 3.4, -BED.L / 2 + 0.25, { r: 0.12 }); bx(bed, BED.W + 0.6, 1.8, 0.45, wood, 0, 0.9, BED.L / 2, { r: 0.14 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(bed, 0.45, 0.5, 0.45, '#5a2a14', sx * (BED.W / 2 - 0.3), 0.25, sz * (BED.L / 2 - 0.3));
  U.pillows = []; for (const px of [BED.r, BED.l]) { const pw = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), mat(o.pillow || '#ffffff', { rough: 0.9 })); pw.scale.set(1.5, 0.42, 0.85); pw.position.set(px - BED.x, BED.top + 0.3, BED.headZ - BED.z - 0.55); pw.castShadow = pw.receiveShadow = true; bed.add(pw); U.pillows.push(pw); }
  obst(s, frame, 'cama'); obst(s, hb, 'cabeceira'); U.bed = bed; U.quilt = quilt(s);
  // ---- nightstand: lamp + radio + alarm clock
  FURN.nightstand(G, s, QR.stand.x, QR.stand.z, 0, { lamp: false, wood: '#b07040' }); U.lamp = bedLamp(G, QR.lamp.x, QR.lamp.y, QR.lamp.z); U.radio = radio(G, QR.radio.x - 0.15, QR.radio.y, QR.radio.z, -0.25); U.radio.scale.setScalar(0.55);
  const ck = alarmClock(); ck.traverse(o => { if (o.isMesh && o.geometry.type === 'PlaneGeometry') o.position.z = 0.63; }); ck.scale.setScalar(0.42); add(G, ck, QR.clock.x - 0.6, QR.clock.y, QR.clock.z + 0.45, -0.35); U.clock = ck; ck.set('23:30');
  { const l = new THREE.PointLight('#ffb860', 9, 11, 1.6); l.position.set(QR.lamp.x - 0.3, 4.3, QR.lamp.z + 0.8); s.add(l); U.lampL = l; }
  // ---- window (moon + night town behind) and curtains
  U.curt = curtains(G, -12.25, 5.6, -2, Math.PI / 2, 5.4, 6.4, o.curt || '#e84a6a');
  const mn = moon(); mn.position.set(-44, 16, -6); s.add(mn); for (let i = 0; i < 40; i++) { const st = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffffff' })); st.position.set(-32 - (i % 6) * 5, 3 + (i * 7) % 18, -22 + (i * 11) % 40); s.add(st); }
  { const hs = new THREE.Group(); s.add(hs); for (let k = 0; k < 6; k++) { bx(hs, 8, 10 + (k % 3) * 4, 8, ['#2a2a60', '#3a2a6a', '#2a3a6a'][k % 3], -44, 5 + (k % 3) * 2, -26 + k * 10, { r: 0 }); for (let w = 0; w < 4; w++) { const wl = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.4), new THREE.MeshBasicMaterial({ color: w % 2 ? '#ffd070' : '#ffb850' })); wl.position.set(-39.9, 4 + (w % 2) * 3, -28 + k * 10 + Math.floor(w / 2) * 3.5); wl.rotation.y = Math.PI / 2; hs.add(wl); } } }
  const moonL = new THREE.DirectionalLight('#8ab0ff', 1.1); moonL.position.set(-30, 16, -2); moonL.castShadow = true; moonL.shadow.mapSize.set(1024, 1024); s.add(moonL, moonL.target); U.moonL = moonL;
  const hemi = new THREE.HemisphereLight('#7a8ae8', '#3a2a40', 0.75); s.add(hemi); U.hemi = hemi; const top = new THREE.PointLight('#c8b0ff', 14, 26, 1.2); top.position.set(0, 9, 4); s.add(top); U.top = top;
  const ceil = new THREE.PointLight('#fff0d8', 0, 30, 1.2); ceil.position.set(1, 10.4, 2); s.add(ceil); U.ceil = ceil;
  // ---- the rest of the room (colour!)
  FURN.rug(G, 1.0, 4.2, 10, 6, '#8a3ad8', '#f4c03a'); FURN.desk(G, s, 9.6, -7.6, 0, { top: '#ffd060' }); FURN.chair(G, s, 9.6, -5.6, Math.PI, { color: '#3ab0e8' }); FURN.shelf(G, s, -12.0, 9.4, Math.PI / 2, { seed: 21, w: 4, h: 6 });
  { const tb = new THREE.Group(); G.add(tb); tb.position.set(-9.6, 0, 11.2); const b = bx(tb, 3.0, 2.0, 2.0, '#e8283a', 0, 1.0, 0, { r: 0.12 }); bx(tb, 3.1, 0.3, 2.1, '#f4c03a', 0, 2.1, 0, { r: 0.08 }); obst(s, b, 'bau'); }
  // dog cushion (round, plaid)
  { const cu = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.0, 0.42, 32), mat('#ffffff', { map: TEX.tiles('#3ab04a', '#f4c03a', [3, 3]) })); cu.position.set(QR.dog.x, 0.21, QR.dog.z); cu.castShadow = cu.receiveShadow = true; G.add(cu); const rim = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.3, 10, 32), mat('#2a8a3a')); rim.rotation.x = Math.PI / 2; rim.position.set(QR.dog.x, 0.45, QR.dog.z); G.add(rim); U.cushion = cu; }
  U.cal = calendar(); add(G, U.cal, QR.cal.x, QR.cal.y, QR.cal.z + 0.35); U.cal.scale.setScalar(0.62);
  photoFrame(G, -6.4, 8.6, -9.62, 0, 0, 2.0, 1.6); photoFrame(G, 4.0, 8.4, -9.62, 0, 2, 1.4, 1.8);
  return s; }
// ---------------- corridor (z long axis). Kitchen doorway glowing at the far end (back wall), his door on the right wall near the front ----------------
export const CR = { kitchen: V(0, 0, -21), hisDoor: V(6, 0, 12), len: 44 };
function corridor() { const s = new THREE.Scene(); s.name = 'corredor'; s.background = new THREE.Color('#0e1640'); const U = s.userData; U.bgThr = 0.97;
  const wt = canvasTex(256, 256, (q, w, h) => { q.fillStyle = '#2a8a7a'; q.fillRect(0, 0, w, h); q.fillStyle = '#34a090'; for (let x = 0; x < w; x += 32) q.fillRect(x, 0, 12, h); q.fillStyle = 'rgba(255,220,140,0.35)'; for (let y = 16; y < h; y += 48) for (let x = 8; x < w; x += 32) { q.beginPath(); q.arc(x, y, 4, 0, 7); q.fill(); } }, [4, 2]);
  const r = room(s, { w: 12, d: 44, cz: 0, front: true, wallTex: wt, trim: '#f4c03a', floorTex: TEX.planks('#9a5a32', [2, 8]), doors: [{ wall: 'right', x: 12, name: 'porta-quarto', color: '#e8743a' }, { wall: 'left', x: -6, name: 'porta2', color: '#c84a6a' }], holes: [{ wall: 'back', x: 0, w: 5.2, y: 0, h: 8.4 }], hall: '#3a3050', night: true, lampX: 0, lampZ: 0 }); U.room = r; const G = r.group;
  // kitchen nook seen through the far doorway (warm), with a table corner + chair
  { const k = new THREE.Group(); s.add(k); k.position.set(0, 0, -22); const km = mat('#ffffff', { map: TEX.tiles('#4aa8e8', '#9ad8ff', [4, 3]) }); bx(k, 14, 12, 0.4, km, 0, 6, -8.2, { r: 0 }); for (const sx of [-1, 1]) bx(k, 0.4, 12, 8.4, km, sx * 7, 6, -4, { r: 0 }); bx(k, 14, 0.3, 8.4, mat('#ffffff', { map: TEX.tiles('#2a62d8', '#f4f4f0', [4, 3]) }), 0, -0.14, -4, { r: 0 }); bx(k, 14, 0.3, 8.4, '#f4f2ee', 0, 12.1, -4, { r: 0 });
    const tb = new THREE.Group(); k.add(tb); tb.position.set(1.6, 0, -4.6); bx(tb, 4.4, 0.25, 3, '#b07a4a', 0, SC.table - 0.12, 0); bx(tb, 4.6, 0.06, 3.2, mat('#ffffff', { map: TEX.tiles('#e8283a', '#ffffff', [3, 2]) }), 0, SC.table + 0.02, 0, { r: 0 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(tb, 0.25, SC.table - 0.2, 0.25, '#8a5a32', sx * 1.9, (SC.table - 0.2) / 2, sz * 1.2);
    const kl = new THREE.PointLight('#ffc880', 60, 22, 1.3); kl.position.set(0, 9, -3); k.add(kl); U.kLight = kl; const lc = new THREE.Mesh(new THREE.ConeGeometry(1.2, 0.9, 24, 1, true), mat('#e8283a', { side: THREE.DoubleSide, em: '#ff9040', ei: 0.4 })); lc.position.set(1.6, 9.2, -4.6); k.add(lc);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 8.4), new THREE.MeshBasicMaterial({ color: '#ffb060', transparent: true, opacity: 0.0, depthWrite: false, toneMapped: false })); glow.position.set(0, 4.2, 0.5); k.add(glow); U.kGlow = glow; U.kitchenNook = k; }
  // runner rug + photos + console table + plant (colour), dim moon/night lights
  { const ru = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.06, 36), mat('#ffffff', { map: canvasTex(128, 512, (q, w, h) => { q.fillStyle = '#c8283a'; q.fillRect(0, 0, w, h); q.strokeStyle = '#f4c03a'; q.lineWidth = 8; q.strokeRect(10, 10, w - 20, h - 20); for (let y = 40; y < h; y += 48) { q.fillStyle = '#f4c03a'; q.beginPath(); q.moveTo(w / 2, y - 14); q.lineTo(w / 2 + 14, y); q.lineTo(w / 2, y + 14); q.lineTo(w / 2 - 14, y); q.fill(); } }) })); ru.position.set(0, 0.03, -1); ru.receiveShadow = true; G.add(ru); }
  for (let i = 0; i < 5; i++) photoFrame(G, -5.62, 6.8 + (i % 2) * 1.2, -16 + i * 6.4, Math.PI / 2, i % 3, 1.6, 2.0); for (let i = 0; i < 3; i++) photoFrame(G, 5.62, 7.0, -14 + i * 7, -Math.PI / 2, (i + 1) % 3, 1.8, 1.5);
  { const ct = new THREE.Group(); G.add(ct); ct.position.set(-4.7, 0, 4); bx(ct, 1.4, 0.2, 3.4, '#a86a3a', 0, 3.1, 0); for (const sz of [-1, 1]) bx(ct, 1.2, 3.0, 0.2, '#8a5a32', 0, 1.5, sz * 1.5); obst(s, ct, 'aparador'); const pl = pottedPlant(2.2, '#3ab04a', '#e8743a'); pl.position.set(0, 3.2, 0.6); ct.add(pl); }
  const moonL = new THREE.DirectionalLight('#8ab0ff', 0.5); moonL.position.set(20, 30, 10); s.add(moonL, moonL.target); const hemi = new THREE.HemisphereLight('#6a7ae0', '#3a2a40', 0.7); s.add(hemi); U.hemi = hemi;
  const nl = new THREE.PointLight('#b8a0ff', 16, 24, 1.3); nl.position.set(0, 9, 8); s.add(nl); U.nl = nl; return s; }
// ---------------- kitchen at night (blue tiles) ----------------
function kitchen() { const s = homeKitchen(); s.name = 'cozinha'; const U = s.userData; U.bgThr = 0.97; for (const p of U.plates || []) p.visible = false; const ch = s.children.find(o => o.isGroup && Math.abs(o.position.x) < 0.01 && Math.abs(o.position.z - 4.6) < 0.01); s.traverse(o => { if (o.isMesh && o.geometry.type === 'ConeGeometry') o.userData.lensOk = true; }); if (ch) { s.remove(ch); U.obst = (U.obst || []).filter(e => e.obj !== ch && !(e.obj && e.obj.parent === ch)); } return s; }
// ---------------- the neighbour's dining room: dinner still on the table, chair pulled back, moonlight ----------------
export const JT = { table: V(0, 0, -2), chairOut: V(3.6, 0, 1.4) };
function dining() { const s = new THREE.Scene(); s.name = 'jantar'; s.background = new THREE.Color('#0e1640'); const U = s.userData; U.bgThr = 0.97;
  const wp = canvasTex(256, 256, (q, w, h) => { q.fillStyle = '#2a7a4a'; q.fillRect(0, 0, w, h); q.fillStyle = '#3a9a5a'; for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) { q.beginPath(); q.ellipse(x + 32, y + 32, 14, 24, 0, 0, 7); q.fill(); q.beginPath(); q.ellipse(x, y, 10, 16, 0, 0, 7); q.fill(); } }, [5, 3]);
  const r = room(s, { w: 24, d: 22, cz: 2, front: true, wallTex: wp, trim: '#f4e0b0', floorTex: TEX.planks('#8a5a32', [3, 3]), windows: [{ wall: 'left', x: 0, w: 4.6, h: 5.2 }], doors: [{ wall: 'right', x: 6, name: 'porta', color: '#7a3a2a', inward: true }], hall: '#202a50', night: true, ceiling: true }); U.room = r; const G = r.group; r.doors.porta.set(0.85);
  const tb = FURN.table(G, s, JT.table.x, JT.table.z, 0, { w: 6.4, d: 3.8, cloth: '#c8283a' }); U.table = tb;
  const seats = [[-2.0, -4.6, 0], [2.0, -4.6, 0], [-2.0, 0.6, Math.PI]]; for (const [x, z, ry] of seats) FURN.chair(G, s, x, z, ry, { color: '#a8582a' }); { const c = FURN.chair(G, s, JT.chairOut.x, JT.chairOut.z, Math.PI - 0.5, { color: '#a8582a' }); U.chairOut = c; }
  const food = [[-2.0, -3.1], [2.0, -3.1], [-2.0, -0.9], [2.0, -0.9]]; U.plates = food.map(([x, z], i) => { const p = plate(true, '#ffffff'); p.position.set(x, SC.table + 0.06, z); G.add(p); return p; });
  for (const [x, z] of [[-0.9, -3.0], [3.0, -1.0], [-0.9, -1.0], [3.0, -3.1]]) { const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.62, 14), new THREE.MeshStandardMaterial({ color: '#c8e8ff', transparent: true, opacity: 0.55, roughness: 0.1 })); gl.position.set(x, SC.table + 0.37, z); G.add(gl); const ju = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.32, 14), mat('#e8743a')); ju.position.set(x, SC.table + 0.22, z); G.add(ju); }
  { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.7, 0.8, 22), mat('#e8283a', { rough: 0.35 })); pot.position.set(0, SC.table + 0.45, -2); G.add(pot); const lid = new THREE.Mesh(new THREE.SphereGeometry(0.76, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#c81a2a', { rough: 0.35 })); lid.scale.y = 0.35; lid.position.set(0, SC.table + 0.85, -2); G.add(lid); }
  for (const x of [-0.5, 0.5]) { const cd = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.2, 10), mat('#fff6e0')); cd.position.set(x, SC.table + 0.65, -0.4); G.add(cd); }
  FURN.rug(G, 0, -2, 11, 8, '#e8b030', '#c8283a'); FURN.shelf(G, s, 9.6, -7.6, 0, { seed: 5, w: 4, h: 7 }); photoFrame(G, -6, 8.4, -8.62, 0, 1, 2.4, 1.8); FURN.wallClock(G, 4, 9.4, -8.64, 0, { h: 7, m: 40 });
  const moonL = new THREE.DirectionalLight('#8ab0ff', 2.0); moonL.position.set(-30, 14, -1); moonL.castShadow = true; moonL.shadow.mapSize.set(1024, 1024); s.add(moonL, moonL.target); const hemi = new THREE.HemisphereLight('#7a8ae8', '#3a2a40', 0.8); s.add(hemi);
  const cl = new THREE.PointLight('#b0a0ff', 22, 22, 1.2); cl.position.set(0, 8.5, 4); s.add(cl); const lamp = new THREE.PointLight('#ffb070', 14, 14, 1.4); lamp.position.set(-8, 5, 6); s.add(lamp);
  const fl = floorLamp(true); fl.position.set(-9.6, 0, 7.4); G.add(fl);
  const mn = moon(); mn.position.set(-44, 16, -2); s.add(mn); return s; }
// ---------------- the old lady's room (pink) ----------------
export const VR = { bed: V(-2.6, 0, -4.0), radio: V(1.6, 2.2, -6.6) };
function vroom() { const s = new THREE.Scene(); s.name = 'quarto-vo'; s.background = new THREE.Color('#0e1640'); const U = s.userData; U.bgThr = 0.97;
  const wt = canvasTex(256, 256, (q, w, h) => { q.fillStyle = '#d84a8a'; q.fillRect(0, 0, w, h); q.fillStyle = '#e866a0'; for (let x = 0; x < w; x += 32) q.fillRect(x, 0, 14, h); q.fillStyle = 'rgba(255,240,200,0.6)'; for (let y = 20; y < h; y += 64) for (let x = 16; x < w; x += 64) { q.beginPath(); q.arc(x, y, 7, 0, 7); q.fill(); } }, [5, 3]);
  const r = room(s, { w: 22, d: 20, cz: 2, front: true, wallTex: wt, trim: '#ffffff', floorTex: TEX.planks('#b07a4a', [3, 3]), windows: [{ wall: 'left', x: 0, w: 4.0, h: 4.6 }], night: true }); U.room = r; const G = r.group;
  const bed = FURN.bed(G, s, VR.bed.x, VR.bed.z, 0, { quilt: '#8a5ad8', w: 4.6, wood: '#c8a070' }); U.bed = bed; for (const o of bed.children) if (o.position.y > 1.7 && o.position.y < 1.85) U.vQuilt = o;
  FURN.nightstand(G, s, 1.6, -6.7, 0, { lamp: false, wood: '#c8a070' }); U.radio = radio(G, VR.radio.x, VR.radio.y, VR.radio.z, -0.35); U.radio.scale.setScalar(0.7); bedLamp(G, 2.3, 2.2, -6.5);
  { const l = new THREE.PointLight('#ffc070', 16, 12, 1.5); l.position.set(2.0, 4.4, -5.4); s.add(l); U.vl = l; } FURN.rug(G, 0, 1.5, 8, 5, '#3ab0a0', '#ffffff'); FURN.shelf(G, s, 8.0, -6.6, 0, { seed: 9, w: 4, h: 6 }); photoFrame(G, -2.6, 8.2, -7.62 - 0.0, 0, 1, 2.2, 1.7);
  U.curt = curtains(G, -10.25, 5.0, 2, Math.PI / 2, 5.0, 6.0, '#f4c03a');
  const moonL = new THREE.DirectionalLight('#8ab0ff', 1.0); moonL.position.set(-30, 14, 2); s.add(moonL, moonL.target); s.add(new THREE.HemisphereLight('#8a8ae8', '#3a2a40', 0.8)); const top = new THREE.PointLight('#d8b0ff', 12, 24, 1.2); top.position.set(0, 9, 5); s.add(top);
  const mn = moon(); mn.position.set(-40, 14, 0); s.add(mn); return s; }
// ---------------- the world at night ----------------
function night(s, k, U) { const top = U.sky.material.uniforms.top.value, bot = U.sky.material.uniforms.bot.value; top.set('#2f86e8').lerp(new THREE.Color('#0c1236'), k); bot.set('#8fcaf4').lerp(new THREE.Color('#2a2a6a'), k);
  U.sun.color.set('#fff1dc').lerp(new THREE.Color('#8aa8ff'), k); U.sun.intensity = U.sunI0 * (1 - k) + 1.5 * k; U.hemi.color.copy(U.hemiC0).lerp(new THREE.Color('#5a6ab8'), k); U.hemi.groundColor.copy(U.hemiG0).lerp(new THREE.Color('#2a2a48'), k); U.hemi.intensity = U.hemiI0 * (1 - k) + 1.4 * k;
  if (s.fog) s.fog.color.copy(U.fog0).lerp(new THREE.Color('#1a1e48'), k); for (const m of U.lampMats) m.emissiveIntensity = 0.3 + 2.6 * k; for (const m of U.winMats) m.emissiveIntensity = m.userData.ei0 + 1.4 * k;
  for (const m of U.cloudMats) { m.color.set('#ffffff').lerp(new THREE.Color('#4a5296'), k); if (m.emissive && m.userData.em0) { m.emissive.copy(m.userData.em0).lerp(new THREE.Color('#2a3060'), k); m.emissiveIntensity = m.userData.ei0 * (1 - 0.6 * k); } } U.nightK = k; }
// dawn: night k 1->0 with an orange horizon + the sun disk rising in the east (+x)
function dawn(s, k, U) { night(s, 1 - 0.75 * k, U); const bot = U.sky.material.uniforms.bot.value; bot.lerp(new THREE.Color('#ff9a50'), 0.8 * Math.sin(Math.min(1, k) * Math.PI * 0.9)); U.sun.color.lerp(new THREE.Color('#ffb070'), k); U.sunDisk.set(k); U.sunDisk.position.set(900, -60 + 160 * k, 40); }
export const TW = { rule: V(26.0, 0, 113), his: null, neigh: null };
function world20() { const S16 = buildSets16(); const w = S16.world; const U = w.userData; U.island.visible = false; U.bgMaxD = 140;
  U.sunI0 = U.sun.intensity; U.hemiC0 = U.hemi.color.clone(); U.hemiG0 = U.hemi.groundColor.clone(); U.hemiI0 = U.hemi.intensity; U.fog0 = w.fog ? w.fog.color.clone() : null;
  // his house (right row) and the neighbour's in front (left row): nearest to z 72
  w.updateMatrixWorld(true); const hp = U.houses.map((h, i) => ({ h, i, p: h.group.getWorldPosition(V(0, 0, 0)) }));
  const pick = sx => hp.filter(o => Math.sign(o.p.x) === sx).sort((a, b) => Math.abs(a.p.z - 124) - Math.abs(b.p.z - 124))[0]; const his = pick(1), nb = pick(-1); U.his = his; U.nb = nb; TW.his = his.p.clone(); TW.neigh = nb.p.clone();
  // the town RULE board on the sidewalk (two posts + a big board; text = a world object, Montserrat)
  { const g = new THREE.Group(); w.add(g); g.position.set(26.0, 0, his.p.z - 11); g.rotation.y = -Math.PI / 2 + 0.35; const pm = mat('#3a2a1a'); for (const sx of [-1, 1]) { const p = bx(g, 0.35, 8.6, 0.35, pm, sx * 2.8, 4.3, 0); obst(w, p, 'placa'); }
    bx(g, 6.8, 4.4, 0.35, '#6a3a1a', 0, 6.4, 0.05); const t = textTex(['REGRA DA CIDADE', 'DEPOIS DA MEIA-NOITE:', 'NUNCA RESPONDA'], { bg: '#f4e8c8', color: '#2a1a10', w: 1024, h: 640, size: 0.62 }); const pl = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 3.9), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 })); pl.position.set(0, 6.4, 0.25); g.add(pl);
    const lt = new THREE.PointLight('#ffe0a0', 14, 9, 1.5); lt.position.set(0, 9.6, 1.6); g.add(lt); U.ruleLight = lt; bx(g, 2.2, 0.25, 0.8, '#2a2a30', 0, 8.9, 0.6); U.rule = g; }
  // bakery door plaque
  { const g = U.bakery; const t = textTex(['SE EU TE CHAMAR', 'DEPOIS DA', 'MEIA-NOITE,', 'NÃO SOU EU.'], { bg: '#fff4d8', color: '#7a1a10', w: 768, h: 1024, size: 0.5 }); const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.2), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 })); pl.position.set(0, 4.9, 0.42); pl.name = 'placa-padaria';
    const fr = bx(g, 2.7, 3.5, 0.08, '#3a1a0a', 0, 4.9, 0.36, { r: 0.02 }); g.add(pl); U.plaque = pl; U.plaqueFrame = fr; }
  // the neighbour's house: windows dark (own materials), door left open (dark inside)
  { const g = nb.h.group; const dark = new THREE.MeshStandardMaterial({ color: '#1a1e30', roughness: 0.3, emissive: '#000000' }); g.traverse(o => { if (o.isMesh && o.geometry.type === 'PlaneGeometry' && o.material.emissive && o.material.emissive.getHex() !== 0) o.material = dark; }); nb.h.door.set(0.0); U.nbDoor = nb.h.door; }
  { const k = new THREE.PointLight('#ffd8a0', 0, 16, 1.3); k.position.set(0, -50, 0); w.add(k); U.key = k; }
  const sun = sunDisk(46); w.add(sun); sun.set(0); U.sunDisk = sun;
  U.lampMats = []; U.winMats = []; const seen = new Set(); w.traverse(o => { if (!o.isMesh || !o.material || Array.isArray(o.material)) return; const m = o.material; if (seen.has(m)) return; seen.add(m); if (!m.emissive) return; if (m.emissive.getHex() === 0) return; const hsl = {}; m.emissive.getHSL(hsl); if (hsl.h > 0.08 && hsl.h < 0.18 && hsl.l > 0.45) { m.userData.ei0 = m.emissiveIntensity; U.winMats.push(m); } });
  w.traverse(o => { if (o.isMesh && o.material && !Array.isArray(o.material) && o.geometry?.type === 'SphereGeometry' && o.material.emissive && o.parent?.parent === w && o.position.y > 10 && o.position.y < 13) if (!U.lampMats.includes(o.material)) U.lampMats.push(o.material); });
  U.cloudMats = []; w.traverse(o => { if (!o.isMesh || o.geometry?.type !== 'IcosahedronGeometry' || Array.isArray(o.material) || o.material.color.getHex() !== 0xffffff) return; const wp = o.getWorldPosition(V(0, 0, 0)); if (!o.isInstancedMesh && wp.y < 40) return; const m = o.material; if (U.cloudMats.includes(m)) return; m.userData.ei0 = m.emissiveIntensity ?? 0; m.userData.em0 = m.emissive ? m.emissive.clone() : null; U.cloudMats.push(m); });
  U.night = k => night(w, k, U); U.dawn = k => dawn(w, k, U);
  U.hidden = []; const r0 = U.reset; U.reset = () => { r0(); for (const o of U.hidden) o.visible = true; U.hidden.length = 0; U.sunDisk.set(0); U.key.intensity = 0; U.nbDoor.set(0); U.ruleLight.intensity = 14; night(w, 1, U); U.led('MEIA-NOITE', '00:00'); U.setClock(12, 0); };
  return w; }
export function buildSets20() { const S = { world: world20(), quarto: bedroom(), corr: corridor(), coz: kitchen(), jantar: dining(), vo: vroom() }; return S; }
