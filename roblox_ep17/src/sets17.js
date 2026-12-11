// EP17 "As fotos se mexem" — sets. Reuses the EP16 town (world: avenue, plaza, town hall). New: the family living room (the beach photo over the sofa),
// the hallway/stairwell (wall of family photos, grandpa's old camera on a hook, landing at y 12 = "the highest place in the house"),
// a school corridor (graduation photo), the neighbours' room (wedding photo), and the PHOTO WORLDS rendered into the frames: the beach + a studio
// with three sets (graduation stage x -60, wedding garden x 0, mayor's office x +60).
import * as THREE from 'three';
import { bx, mat, TEX, canvasTex, textTex, obst, SC, room, FURN, daylight, interiorLight, win, WORLD_FONT } from './kit.js';
import { skyDome, clouds } from './sets.js';
import { buildSets16, WD } from './sets16.js';
import { photoFrame, oldCamera, armchair, pottedPlant, floorLamp, coffeeTable, vase } from './props17.js';
import { cap } from './props4.js';
import { balloonD } from './props13.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const rnd = (s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)(17);
const add = (s, o, x, y, z, ry = 0, sc = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.multiplyScalar(sc); s.add(o); o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
// fixed spots used by the shots
export const RM = { photo: V(0, 7.2, -12.42), sofa: V(0, 0, -10.9), door: V(15, 0, 5), chair: V(10.2, 0, -5.4), coffee: V(0, 0, -5.2) };
export const HL = { camHook: V(-6.55, 6.6, 11.2), cam: V(-6.25, 5.55, 11.2), landY: 12, landZ: -9, top: V(0, 17.4, -17.5), win: V(0, 21.5, -17.5) };
export const PHOTO = { beach: { pos: V(0, 4.4, 17.5), look: V(0, 3.7, 0), fov: 36 }, grad: { pos: V(-60, 4.4, 17), look: V(-60, 3.8, 0), fov: 34 }, wed: { pos: V(0, 4.8, 14), look: V(0, 4.4, 0), fov: 34 }, pref: { pos: V(60, 6.0, 7.4), look: V(60, 5.75, 0), fov: 36, aspect: 0.75 } };
// ------------------------------------------------------------------ family living room
function sala() { const s = new THREE.Scene(); s.name = 'sala'; s.background = new THREE.Color('#8fcaf4'); const U = s.userData; U.bgThr = 0.97;
  const wall = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#2aa89a'; g.fillRect(0, 0, w, h); g.fillStyle = '#34b8aa'; for (let i = 0; i < 8; i++) g.fillRect(i * 32, 0, 14, h); g.fillStyle = 'rgba(255,240,180,0.55)'; for (let y = 16; y < h; y += 64) for (let x = 23; x < w; x += 64) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.beginPath(); g.arc(x + 32, y + 32, 5, 0, 7); g.fill(); } }, [5, 2]);
  const r = room(s, { w: 30, d: 26, h: 12, wallTex: wall, floor: '#c0844a', trim: '#ffffff', front: true, windows: [{ wall: 'left', x: 3, y: 3.6 }], doors: [{ wall: 'right', x: RM.door.z, name: 'porta', color: '#e8743a', hinge: 'left', inward: false }] }); U.room = r; r.doors.porta.set(0.62);
  interiorLight(s, { pos: [0, 10.6, -1], i: 150 }); s.add(new THREE.HemisphereLight('#fff0dc', '#7a5a4a', 0.65));
  const warm = new THREE.PointLight('#ffc070', 34, 16, 1.6); warm.position.set(-7.4, 6.6, -10); s.add(warm); const warm2 = new THREE.PointLight('#ffc070', 26, 16, 1.6); warm2.position.set(7.4, 6.6, -10); s.add(warm2);
  FURN.rug(s, 0, -4.2, 14, 9, '#e8503a', '#f4c03a'); const so = FURN.sofa(s, s, RM.sofa.x, RM.sofa.z, 0, { color: '#e8743a', w: 8.6 }); so.userData.top = 1.3;
  for (const sx of [-1, 1]) { FURN.nightstand(s, s, sx * 6.6, -11.4, 0, { wood: '#a86a3a', lit: true, shade: '#f6d890' }); }
  const ct = add(s, coffeeTable(), RM.coffee.x, 0, RM.coffee.z); obst(s, ct, 'mesinha'); add(s, vase(), 0.9, ct.userData.top, RM.coffee.z - 0.2);
  // the BEACH PHOTO (4:3) over the sofa
  const fr = photoFrame(4.8, 3.6, { frame: '#7a4a22' }); add(s, fr, RM.photo.x, RM.photo.y, RM.photo.z); U.photo = fr; U.reset = () => { fr.visible = true; };
  // grandpa's armchair (right), a blanket on the arm; his cap rests on it on the anniversary shot (the shot adds it)
  const ac = add(s, armchair('#2a62a8'), RM.chair.x, 0, RM.chair.z, -0.75); obst(s, ac, 'poltrona'); U.chair = ac;
  add(s, pottedPlant(4.4), -13.2, 0, -11.2); add(s, pottedPlant(3.6, '#4ac05a', '#2a8ad8'), 13.2, 0, -11.2); add(s, floorLamp(), -13.4, 0, 1.5);
  FURN.shelf(s, s, -13.6, -7.6, Math.PI / 2, { w: 5, h: 7, seed: 5 }); FURN.wallClock(s, -14.6, 8.6, 8.2, Math.PI / 2, { h: 9, m: 10, rim: '#e8283a' });
  // small frames on the side walls (baked family photos without grandpa; set by main.js)
  U.small = []; for (const [x, y, z, ry, w] of [[14.6, 7.2, -4.2, -Math.PI / 2, 2.4], [14.6, 6.8, -8.8, -Math.PI / 2, 2.0]]) { const f = photoFrame(w, w * 0.75, { frame: ['#e8283a', '#3a2a1a', '#f4c03a'][U.small.length % 3], fw: 0.22 }); add(s, f, x, y, z, ry); U.small.push(f); }
  return s; }
// ------------------------------------------------------------------ hallway / stairwell (tall): left wall = gallery of family photos, grandpa's camera on a hook near the entrance;
// right side = stairs up to a landing (y 12) along the back; the back wall above the landing = the highest place of the house (round window above)
function corredor() { const s = new THREE.Scene(); s.name = 'corredor'; s.background = new THREE.Color('#8fcaf4'); const U = s.userData; U.bgThr = 0.97; const RH = 24;
  const wall = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f2b43a'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.18)'; for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 * 16; x < w; x += 32) { g.beginPath(); g.moveTo(x + 8, y); g.lineTo(x + 16, y + 8); g.lineTo(x + 8, y + 16); g.lineTo(x, y + 8); g.fill(); } }, [3, 6]);
  const fl = canvasTex(128, 128, (g, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#2a6ab0' : '#f4eee0'; g.fillRect(i * 32, j * 32, 32, 32); } }, [7, 18]);
  const r = room(s, { w: 14, d: 36, h: RH, wallTex: wall, floorTex: fl, trim: '#ffffff', front: true, ceil: '#f4f2ee' }); U.room = r;
  // wainscot (lower wall panels) on the gallery wall
  bx(s, 0.16, 3.0, 35, '#8a4a2a', -6.62, 1.5, 0, { r: 0 }); bx(s, 0.22, 0.2, 35, '#f4f0e8', -6.6, 3.05, 0, { r: 0 });
  // ---- stairs (right side, x 2.4..6.7): bottom at z +9, top at z -9 (landing), 16 steps
  const stairs = new THREE.Group(); s.add(stairs); const N = 16, rise = 12 / N, run = 18 / N; const sw = mat('#a8683a', { rough: 0.6 }), sr = mat('#f4eee0');
  for (let i = 0; i < N; i++) { const z = 9 - (i + 0.5) * run, y = (i + 1) * rise; bx(stairs, 4.3, 0.22, run + 0.06, sw, 4.55, y - 0.11, z, { r: 0.03 }); bx(stairs, 4.3, rise - 0.22, 0.1, sr, 4.55, y - rise / 2 - 0.11, z + run / 2 - 0.05, { r: 0 }); }
  const str = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.4, Math.hypot(18, 12) + 0.4), mat('#f4f0e8')); str.position.set(2.3, 5.4, 0); str.rotation.x = Math.atan2(12, 18); s.add(str);
  // under-stairs mass (so nothing floats): a closed wooden wedge
  { const sh = new THREE.Shape(); sh.moveTo(-9, 0); sh.lineTo(9, 0); sh.lineTo(9, 12); sh.lineTo(-9, 0); const ge = new THREE.ExtrudeGeometry(sh, { depth: 4.2, bevelEnabled: false }); const m = new THREE.Mesh(ge, mat('#d8b890', { map: TEX.planks('#c89a6a', [1, 2]) })); m.rotation.y = Math.PI / 2; m.position.set(2.45, 0, 0); s.add(m); m.receiveShadow = true; obst(s, m, 'escada'); }
  // banister along the stairs
  for (let i = 0; i <= 8; i++) { const z = 9 - i * 2.25, y = 12 * i / 8; bx(stairs, 0.14, 3.0, 0.14, '#f4f0e8', 2.5, y + 1.5, z, { r: 0.02 }); } { const hr = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, Math.hypot(18, 12)), mat('#7a3a1a')); hr.position.set(2.5, 9, 0); hr.rotation.x = Math.atan2(12, 18); s.add(hr); }
  // ---- landing (y 12) across the back: z -9.2 .. -18, full width; railing along its front edge (x -7 .. 2.4)
  const land = bx(s, 13.4, 0.6, 8.5, mat('#a8683a', { map: TEX.planks('#a8683a', [2, 2]) }), 0, 11.7, -13.45, { r: 0 }); land.receiveShadow = true; obst(s, land, 'patamar'); land.userData.top = 12;
  bx(s, 13.4, 0.3, 0.3, '#f4f0e8', 0, 11.3, -9.3, { r: 0 }); for (let x = -6.4; x <= 2.0; x += 0.8) bx(s, 0.12, 2.8, 0.12, '#f4f0e8', x, 13.4, -9.5, { r: 0.02 }); bx(s, 9.4, 0.22, 0.28, '#7a3a1a', -2.25, 14.9, -9.5, { r: 0.03 });
  // round window high on the back wall + golden light coming in
  const rw = new THREE.Group(); s.add(rw); rw.position.copy(HL.win); const ring = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.28, 12, 40), mat('#f4f0e8')); rw.add(ring); const gl = new THREE.Mesh(new THREE.CircleGeometry(1.6, 40), new THREE.MeshStandardMaterial({ color: '#fff4c8', emissive: '#ffe8a0', emissiveIntensity: 1.4 })); gl.position.z = -0.05; rw.add(gl);
  for (const a of [0, Math.PI / 2]) { const b = bx(rw, 3.2, 0.14, 0.12, '#f4f0e8', 0, 0, 0.02, { r: 0 }); b.rotation.z = a; }
  const sunL = new THREE.SpotLight('#ffe0a0', 260, 40, 0.5, 0.6, 1.2); sunL.position.copy(HL.win).add(V(0, 0, 0.6)); sunL.target.position.set(0, 15, -15); s.add(sunL, sunL.target); U.topLight = sunL;
  // ---- the gallery: family photos on the left wall (x -6.62 face); camera hook kept clear (z 9.6..12.8, y 4..8)
  U.gallery = []; const cols = ['#7a4a22', '#e8283a', '#2a62d8', '#f4c03a', '#3ab04a', '#3a2a1a', '#ff5ab0', '#ffffff'];
  for (const [z, y, w] of [[-12.5, 4.9, 2.6], [-8.6, 5.3, 3.0], [-4.6, 4.8, 2.4], [-0.8, 5.2, 2.8], [3.2, 4.9, 2.6], [6.8, 5.4, 2.2], [-11.2, 8.9, 3.2], [-6.8, 9.2, 2.6], [-2.6, 8.8, 3.0], [1.6, 9.1, 2.6], [5.6, 8.9, 3.0], [9.8, 9.6, 2.4], [-4.0, 12.7, 2.6], [0.4, 13.1, 3.0], [4.8, 12.8, 2.8], [9.2, 13.4, 2.6], [12.6, 9.4, 1.8]]) {
    const f = photoFrame(w, w * 0.75, { frame: cols[U.gallery.length % cols.length], fw: 0.2, gold: false }); add(s, f, -6.62 + 0.3 + 0.13, y, z, Math.PI / 2); U.gallery.push(f); }
  // hook + grandpa's camera hanging by its strap
  const hook = new THREE.Group(); s.add(hook); hook.position.copy(HL.camHook); bx(hook, 0.3, 0.3, 0.18, '#3a2a1a', -0.0, 0, 0, { r: 0.04 }); const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.45, 8), mat('#c8a040', { metal: 0.7, rough: 0.3 })); pin.rotation.z = Math.PI / 2; pin.position.set(0.25, 0, 0); hook.add(pin);
  const cam = oldCamera(); cam.rotation.y = Math.PI / 2; cam.position.copy(HL.cam); s.add(cam); cam.traverse(m => { if (m.isMesh) m.castShadow = true; }); U.cam = cam; obst(s, cam, 'camera');
  // little shelf under the camera with a small brass plate (no text) and a pair of old glasses
  bx(s, 0.9, 0.12, 2.0, '#7a4a22', -6.15, 4.15, HL.cam.z, { r: 0.03 });
  // pendant lamps + light
  for (const z of [-4, 8]) { const c = bx(s, 0.06, 5, 0.06, '#222', -1.5, RH - 2.5, z, { r: 0 }); c.castShadow = false; const sh = new THREE.Mesh(new THREE.ConeGeometry(1.0, 0.8, 18, 1, true), new THREE.MeshStandardMaterial({ color: '#e8283a', side: THREE.DoubleSide })); sh.position.set(-1.5, RH - 5.2, z); s.add(sh); const b = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), new THREE.MeshStandardMaterial({ color: '#fff4d0', emissive: '#ffe0a0', emissiveIntensity: 2 })); b.position.set(-1.5, RH - 5.6, z); s.add(b); }
  const L1 = new THREE.PointLight('#ffe2b8', 130, 34, 1.3); L1.position.set(-1.5, RH - 6.5, 6); L1.castShadow = true; L1.shadow.mapSize.set(1024, 1024); L1.shadow.bias = -0.001; s.add(L1); const L2 = new THREE.PointLight('#ffe2b8', 70, 28, 1.4); L2.position.set(-1.5, RH - 6.5, -4); s.add(L2);
  const L3 = new THREE.PointLight('#ffd8a8', 55, 22, 1.4); L3.position.set(0, 18, -12); s.add(L3); s.add(new THREE.HemisphereLight('#fff6ea', '#8a7060', 0.6));
  add(s, pottedPlant(3.6, '#3ab04a', '#2a8ad8'), -5.6, 0, -16.6);
  return s; }
// ------------------------------------------------------------------ school corridor: lockers, trophy shelf, the graduation photo
function escola() { const s = new THREE.Scene(); s.name = 'escola'; s.background = new THREE.Color('#8fcaf4'); const U = s.userData; U.bgThr = 0.97;
  const r = room(s, { w: 26, d: 22, h: 12, wall: '#5a8ae8', floorTex: TEX.tiles('#f4eee0', '#e8283a', [6, 5]), trim: '#ffffff', front: true, windows: [{ wall: 'left', x: 0, y: 3.6 }] }); U.room = r;
  interiorLight(s, { pos: [0, 10.6, -2], i: 140 }); s.add(new THREE.HemisphereLight('#f4f8ff', '#7a6a5a', 0.6));
  FURN.lockers(s, s, 12.1, 0, -Math.PI / 2, { n: 9 }); const fr = photoFrame(5.6, 4.2, { frame: '#3a2a1a' }); add(s, fr, 0, 7.0, -10.42); U.photo = fr;
  const tro = new THREE.Group(); s.add(tro); tro.position.set(0, 0, -10.0); bx(tro, 8, 3.2, 1.2, '#6a3a1a', 0, 1.6, 0, { r: 0.05 }); obst(s, tro, 'armario-trofeus');
  for (const [x, c] of [[-2.8, '#e8c060'], [-1, '#c8c8d0'], [1, '#e8c060'], [2.8, '#d8904a']]) { const t = new THREE.Group(); tro.add(t); t.position.set(x, 3.2, 0); bx(t, 0.7, 0.3, 0.7, '#2a2a2a', 0, 0.15, 0); const cu = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.2, 0.8, 16), mat(c, { metal: 0.8, rough: 0.25 })); cu.position.y = 0.8; t.add(cu); }
  FURN.board(s, -6.0, 6.6, -10.55, 0, { w: 6.2, h: 3.4, text: ['QUÍMICA', 'H2O'], bg: '#2a6a4a' });
  add(s, pottedPlant(3.4), 9.6, 0, -9.6);
  return s; }
// ------------------------------------------------------------------ the neighbours' living room: floral wallpaper, sideboard with flowers, the wedding photo
function vizinhos() { const s = new THREE.Scene(); s.name = 'vizinhos'; s.background = new THREE.Color('#8fcaf4'); const U = s.userData; U.bgThr = 0.97;
  const wall = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f48ab0'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 64) for (let x = (y / 64) % 2 * 32; x < w; x += 64) { g.fillStyle = '#ffffff'; for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; g.beginPath(); g.arc(x + 16 + Math.cos(a) * 7, y + 16 + Math.sin(a) * 7, 6, 0, 7); g.fill(); } g.fillStyle = '#f4c03a'; g.beginPath(); g.arc(x + 16, y + 16, 5, 0, 7); g.fill(); } }, [5, 2]);
  const r = room(s, { w: 26, d: 22, h: 12, wallTex: wall, floor: '#a86a3a', trim: '#ffffff', front: true, windows: [{ wall: 'right', x: 0, y: 3.6 }] }); U.room = r;
  interiorLight(s, { pos: [0, 10.6, -2], i: 140 }); s.add(new THREE.HemisphereLight('#fff0f4', '#7a5a5a', 0.6)); const wl = new THREE.PointLight('#ffc890', 30, 14, 1.6); wl.position.set(-6, 6.5, -8); s.add(wl);
  const sb = new THREE.Group(); s.add(sb); sb.position.set(0, 0, -9.8); bx(sb, 7.2, 2.6, 1.8, '#6a3a8a', 0, 1.3, 0, { r: 0.06 }); for (const sx of [-1, 0, 1]) bx(sb, 2.0, 1.8, 0.06, '#7a4a9a', sx * 2.3, 1.3, 0.92, { r: 0.03 }); obst(s, sb, 'aparador');
  add(s, vase(['#ffffff', '#ff5a8a', '#ffd040']), -2.6, 2.6, -9.8, 0, 1.3); add(s, vase(['#ff8a3a', '#ffffff']), 2.6, 2.6, -9.8, 0, 1.1);
  const fr = photoFrame(5.6, 4.2, { frame: '#f4f0e8', matCol: '#ffffff' }); add(s, fr, 0, 7.0, -10.42); U.photo = fr;
  FURN.sofa(s, s, -8.5, -2, Math.PI / 2, { color: '#3ab0a0', w: 6 }); add(s, floorLamp(), 10.8, 0, -9.4); add(s, pottedPlant(4.2), -10.8, 0, -9.4); FURN.rug(s, 0, -3, 11, 7, '#3ab0a0', '#ffffff');
  return s; }
// ------------------------------------------------------------------ PHOTO WORLD 1: the beach (family stands at z 0 facing +z; the sea starts at z -26)
function praia() { const s = new THREE.Scene(); s.name = 'praia'; const U = s.userData; s.fog = new THREE.Fog('#bfe6ff', 260, 1100); U.sky = skyDome(s, '#2a86ec', '#a8daff'); const sun = daylight(s, { sunPos: [30, 46, 60], hemi: 1.15, sky: '#d8ecff', ground: '#e8c890' }); U.sun = sun;
  const sc = sun.shadow.camera; sc.left = -60; sc.right = 60; sc.top = 60; sc.bottom = -60; sc.far = 200; sc.updateProjectionMatrix(); U.bgMaxD = 600; U.bgThr = 0.8;
  const sand = new THREE.Mesh(new THREE.BoxGeometry(900, 0.3, 160), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f2d89a'; g.fillRect(0, 0, w, h); const r = rnd; for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,250,230' : '190,150,90'},${0.25 + r() * 0.3})`; g.fillRect(r() * w, r() * h, 2, 2); } }, [60, 12]), roughness: 1 }));
  sand.position.set(0, -0.15, 54); sand.receiveShadow = true; sand.userData.ground = true; s.add(sand);
  const wt = canvasTex(256, 256, (q, w, h) => { q.fillStyle = '#1a96d8'; q.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { q.strokeStyle = `rgba(255,255,255,${0.1 + (i % 5) * 0.04})`; q.lineWidth = 2; const x = (i * 53) % w, y = (i * 97) % h; q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + 14, y - 6, x + 30, y); q.stroke(); } }, [60, 30]);
  const sea = new THREE.Mesh(new THREE.BoxGeometry(2400, 0.4, 1400), new THREE.MeshStandardMaterial({ map: wt, roughness: 0.2, metalness: 0.1, color: '#a8e4ff' })); sea.position.set(0, -0.2, -26 - 700); sea.receiveShadow = true; sea.userData.ground = true; s.add(sea); U.seaMap = wt;
  const foam = new THREE.Mesh(new THREE.BoxGeometry(900, 0.12, 2.2), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6, transparent: true, opacity: 0.85 })); foam.position.set(0, 0.02, -26); s.add(foam); U.foam = foam;
  const wet = new THREE.Mesh(new THREE.BoxGeometry(900, 0.06, 6), mat('#d8b878', { rough: 0.5 })); wet.position.set(0, 0.0, -22.6); wet.userData.ground = true; s.add(wet);
  // islands, a lighthouse and sailboats on the horizon; cliffs at both ends of the bay; palm trees, umbrella, towels on the sand
  const isl = (x, z, r, h, c = '#4aa84a') => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(c, { rough: 1 })); m.position.set(x, -0.2, z); m.scale.set(r, h, r * 0.6); s.add(m); return m; };
  isl(-120, -260, 60, 28); isl(-60, -300, 34, 16, '#3a9a4a'); isl(140, -240, 70, 34, '#5ab04a'); isl(240, -330, 50, 22); isl(30, -420, 90, 20, '#4a8a5a');
  { const lh = new THREE.Group(); s.add(lh); lh.position.set(118, 30, -232); for (let i = 0; i < 4; i++) bx(lh, 3.4 - i * 0.4, 3, 3.4 - i * 0.4, i % 2 ? '#e8283a' : '#ffffff', 0, 1.5 + i * 3, 0, { r: 0.1 }); bx(lh, 2.4, 1.6, 2.4, mat('#fff4c0', { em: '#ffe080', ei: 1 }), 0, 12.8, 0); bx(lh, 3, 0.6, 3, '#e8283a', 0, 13.9, 0); }
  for (const [x, z, c] of [[-40, -120, '#e8283a'], [60, -160, '#ffffff'], [-14, -210, '#f4c03a']]) { const b = new THREE.Group(); s.add(b); b.position.set(x, 0, z); bx(b, 6, 1.4, 2.2, '#ffffff', 0, 0.7, 0, { r: 0.4 }); const sl = new THREE.Mesh(new THREE.ConeGeometry(2.4, 7, 3), mat(c)); sl.scale.z = 0.15; sl.position.set(0, 5, 0); b.add(sl); }
  for (const sx of [-1, 1]) { const cl = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 1), mat('#a88a6a', { rough: 1 })); cl.position.set(sx * 95, 0, -40); cl.scale.set(30, 26, 40); s.add(cl); const top = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#4aa84a', { rough: 1 })); top.position.set(sx * 95, 20, -40); top.scale.set(28, 8, 36); s.add(top); }
  const palm = (x, z, h = 11, lean = 0.12) => { const g = new THREE.Group(); s.add(g); g.position.set(x, 0, z); g.rotation.z = lean; for (let i = 0; i < 8; i++) { const sg = new THREE.Mesh(new THREE.CylinderGeometry(0.42 - i * 0.02, 0.5 - i * 0.02, h / 8 + 0.05, 10), mat(i % 2 ? '#a8784a' : '#8a5a32', { rough: 0.9 })); sg.position.y = (i + 0.5) * h / 8; sg.castShadow = true; g.add(sg); }
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; const lf = new THREE.Mesh(new THREE.ConeGeometry(0.9, 6, 4), mat(k % 2 ? '#2a9a3a' : '#3ab84a', { rough: 0.8 })); lf.scale.set(1, 1, 0.18); lf.position.set(Math.cos(a) * 2.6, h + 0.2 - 0.6, Math.sin(a) * 2.6); lf.rotation.set(Math.sin(a) * 1.25, -a, -Math.cos(a) * 1.25); lf.castShadow = true; g.add(lf); } for (let k = 0; k < 3; k++) { const co = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), mat('#6a4a1a')); co.position.set(Math.cos(k * 2) * 0.5, h - 0.5, Math.sin(k * 2) * 0.5); g.add(co); } return g; };
  palm(-14, -8, 12, 0.15); palm(-19, 4, 10, 0.1); palm(16, -12, 11, -0.14); palm(24, 8, 12.5, -0.1); palm(-30, -14, 11, 0.12); palm(34, -6, 10, -0.08);
  { const u = new THREE.Group(); s.add(u); u.position.set(10.5, 0, -6.5); u.rotation.z = -0.12; bx(u, 0.16, 7.4, 0.16, '#f4f0e8', 0, 3.7, 0, { r: 0.02 }); const top = new THREE.Mesh(new THREE.ConeGeometry(4.2, 1.6, 12, 1, true), new THREE.MeshStandardMaterial({ map: canvasTex(256, 32, (g, w, h) => { for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e8283a'; g.fillRect(i * w / 12, 0, w / 12 + 1, h); } }), side: THREE.DoubleSide, roughness: 0.8 })); top.position.y = 7.6; top.castShadow = true; u.add(top); }
  for (const [x, z, c1, c2, ry] of [[7.6, -3.4, '#2a8ad8', '#ffffff', 0.3], [-9, -2, '#f4c03a', '#e8283a', -0.2]]) { const t = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.06, 6), new THREE.MeshStandardMaterial({ map: TEX.stripes(c1, c2, [1, 3]), roughness: 0.9 })); t.position.set(x, 0.04, z); t.rotation.y = ry; t.receiveShadow = true; s.add(t); }
  { const b = new THREE.Mesh(new THREE.SphereGeometry(0.9, 24, 16), new THREE.MeshStandardMaterial({ map: canvasTex(128, 64, (g, w, h) => { const c = ['#e8283a', '#ffffff', '#2a8ad8', '#ffffff', '#f4c03a', '#ffffff']; for (let i = 0; i < 6; i++) { g.fillStyle = c[i]; g.fillRect(i * w / 6, 0, w / 6 + 1, h); } }), roughness: 0.4 })); b.position.set(-6.4, 0.9, 3.4); b.castShadow = true; s.add(b); U.ball = b; }
  { const bk = new THREE.Group(); s.add(bk); bk.position.set(6.8, 0, 3.8); const bu = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.42, 0.9, 16, 1, true), new THREE.MeshStandardMaterial({ color: '#ff5ab0', side: THREE.DoubleSide })); bu.position.y = 0.45; bu.castShadow = true; bk.add(bu); const sd = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 16), mat('#e8c880')); sd.position.y = 0.7; bk.add(sd); }
  for (let i = 0; i < 5; i++) { const sh = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), mat(['#ffffff', '#ffc0a8', '#f4e0c0'][i % 3])); sh.scale.y = 0.5; sh.position.set(-4 + i * 2.3, 0.05, 6 + (i % 2)); s.add(sh); }
  // behind the photographer (+z): a boardwalk with kiosks and houses, so the world goes on everywhere
  bx(s, 160, 0.5, 6, '#b07a4a', 0, 0.25, 48, { r: 0 }); for (let i = 0; i < 9; i++) { const x = -64 + i * 16; const c = ['#f2a4c8', '#7ec8f0', '#f6c25a', '#8fd47a', '#f08a5a', '#b89cf0'][i % 6]; bx(s, 12, 12 + (i % 3) * 4, 8, mat(c, { map: TEX.plaster(c, [2, 2]) }), x, 6 + (i % 3) * 2, 60, { r: 0.1 }); bx(s, 13, 1.2, 9, '#c8502a', x, 12.6 + (i % 3) * 4, 60, { r: 0.1 }); }
  for (const x of [-20, 22]) { const k = new THREE.Group(); s.add(k); k.position.set(x, 0, 40); bx(k, 5, 3.4, 3, '#ffffff', 0, 1.7, 0, { r: 0.1 }); const aw = new THREE.Mesh(new THREE.BoxGeometry(6, 0.3, 3.6), new THREE.MeshStandardMaterial({ map: TEX.stripes('#2a8ad8', '#ffffff', [3, 1]) })); aw.position.set(0, 4.2, 0.3); aw.rotation.x = 0.15; k.add(aw); }
  clouds(s, [[-80, 70, -320, 5], [30, 86, -360, 6], [130, 74, -300, 4.5], [-160, 90, -260, 5], [220, 80, -380, 6], [-30, 64, -250, 3.5]]);
  return s; }
// ------------------------------------------------------------------ PHOTO WORLD 2: studio with 3 sets
function studio() { const s = new THREE.Scene(); s.name = 'estudio'; s.background = new THREE.Color('#2a1a3a'); const U = s.userData; U.bgThr = 0.97;
  const sun = new THREE.DirectionalLight('#fff4e4', 2.2); sun.position.set(10, 30, 40); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const c = sun.shadow.camera; c.left = -90; c.right = 90; c.top = 30; c.bottom = -10; c.far = 120; c.updateProjectionMatrix(); sun.shadow.bias = -0.0005; s.add(sun, sun.target); s.add(new THREE.HemisphereLight('#fff6ea', '#8a6a5a', 1.0));
  const floor = new THREE.Mesh(new THREE.BoxGeometry(220, 0.3, 60), mat('#5a3a2a')); floor.position.set(0, -0.15, 0); floor.receiveShadow = true; floor.userData.ground = true; s.add(floor);
  // graduation stage (x -60): wood stage, red curtain, gold/blue balloons, banner
  { const g = new THREE.Group(); s.add(g); g.position.set(-60, 0, 0); const st = bx(g, 28, 0.8, 14, mat('#b07a4a', { map: TEX.planks('#b07a4a', [3, 2]) }), 0, 0.4, -1, { r: 0 }); st.receiveShadow = true;
    for (let i = 0; i < 18; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 16, 12, 1, true, 0, Math.PI), mat(i % 2 ? '#b8182a' : '#c8202e', { rough: 0.85 })); p.position.set(-14 + i * 1.65, 8.8, -7.6); p.rotation.y = Math.PI; g.add(p); }
    bx(g, 30, 2.0, 0.8, '#8a1020', 0, 16.4, -7.4, { r: 0.1 }); const bn = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.4), new THREE.MeshStandardMaterial({ map: textTex('FORMATURA', { bg: '#1a2a6a', color: '#ffd860', w: 1024, h: 176 }), roughness: 0.6 })); bn.position.set(0, 10.6, -6.6); g.add(bn); for (const sx of [-1, 1]) bx(g, 0.1, 2.0, 0.1, '#ffd860', sx * 7, 12, -6.6, { r: 0 });
    for (let i = 0; i < 12; i++) { const b = balloonD(i % 2 ? '#f4c03a' : '#2a62d8'); b.position.set((i < 6 ? -12.5 : 9.5) + (i % 6) * 0.6, 4 + (i % 3) * 1.4, -5.6 + (i % 2) * 0.6); b.scale.setScalar(1.3); g.add(b); } }
  // wedding garden (x 0): grass, flower arch, white chairs, hedges
  { const g = new THREE.Group(); s.add(g); g.position.set(0, 0, 0); const gr = new THREE.Mesh(new THREE.BoxGeometry(30, 0.3, 26), mat('#5fbf4a', { map: TEX.plaster('#5fbf4a', [4, 4]) })); gr.position.set(0, -0.13, -2); gr.receiveShadow = true; g.add(gr);
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(40, 26), new THREE.MeshBasicMaterial({ map: canvasTex(4, 256, (q, w, h) => { const gg = q.createLinearGradient(0, 0, 0, h); gg.addColorStop(0, '#5aa8f0'); gg.addColorStop(1, '#ffd8e8'); q.fillStyle = gg; q.fillRect(0, 0, w, h); }) })); sky.position.set(0, 11, -14.5); g.add(sky);
    for (let i = 0; i < 9; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(2.2, 14, 10), mat(i % 2 ? '#2a8a3a' : '#3aa04a', { rough: 0.9 })); h.position.set(-14 + i * 3.5, 1.8, -11.5); h.scale.set(1, 1.1, 0.8); g.add(h); }
    const arch = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.28, 10, 40, Math.PI), mat('#f4f0e8')); arch.position.set(0, 4.4, -3.2); g.add(arch); for (const sx of [-1, 1]) bx(g, 0.5, 4.4, 0.5, '#f4f0e8', sx * 4.6, 2.2, -3.2, { r: 0.05 });
    for (let i = 0; i < 46; i++) { const a = (i / 45) * Math.PI; const r = 4.6; const f = new THREE.Mesh(new THREE.SphereGeometry(0.36 + (i % 3) * 0.06, 10, 8), mat(['#ff7aa8', '#ffffff', '#ffb0c8', '#f4c03a'][i % 4], { rough: 0.7 })); f.position.set(Math.cos(a) * r + (i % 2 ? 0.2 : -0.2), 4.4 + Math.sin(a) * r, -3.2 + (i % 3 - 1) * 0.25); g.add(f); }
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { const ch = new THREE.Group(); g.add(ch); ch.position.set(sx * (7.5 + i * 2.6), 0, -7); bx(ch, 1.8, 0.2, 1.7, '#ffffff', 0, 1.15, 0); bx(ch, 1.8, 2.2, 0.2, '#ffffff', 0, 2.2, -0.8); for (const ax of [-1, 1]) for (const az of [-1, 1]) bx(ch, 0.18, 1.1, 0.18, '#ffffff', ax * 0.75, 0.55, az * 0.7); const bow = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.1, 8, 16), mat('#ff7aa8')); bow.position.set(0, 2.6, -0.65); ch.add(bow); } }
  // mayor's office (x +60): wood panel wall, blue/green flags, shelf, plant — bust portrait
  { const g = new THREE.Group(); s.add(g); g.position.set(60, 0, 0); bx(g, 24, 16, 0.6, mat('#7a4a2a', { map: TEX.planks('#8a5a32', [1, 4]) }), 0, 8, -4, { r: 0 }); for (let i = -3; i <= 3; i++) bx(g, 0.3, 16, 0.3, '#5a3418', i * 3.2, 8, -3.6, { r: 0 });
    for (const [x, c1, c2] of [[-4.6, '#2a62d8', '#ffffff'], [4.6, '#3ab04a', '#f4c03a']]) { bx(g, 0.18, 12, 0.18, '#d8c070', x, 6, -2.4, { r: 0 }); const f = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.6, 8, 1), new THREE.MeshStandardMaterial({ map: TEX.stripes(c1, c2, [1, 1]), side: THREE.DoubleSide })); const pa = f.geometry.attributes.position; for (let i = 0; i < pa.count; i++) pa.setZ(i, 0.25 * Math.sin(pa.getX(i) * 2.2)); f.geometry.computeVertexNormals(); f.position.set(x + 1.25, 9.6, -2.4); g.add(f); }
    const em = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.2, 32), mat('#e8c060', { metal: 0.7, rough: 0.3 })); em.rotation.x = Math.PI / 2; em.position.set(0, 10.4, -3.6); g.add(em); const st = new THREE.Mesh(new THREE.CircleGeometry(0.9, 5), mat('#2a62d8')); st.position.set(0, 10.4, -3.48); g.add(st);
    bx(g, 9, 0.5, 3.2, '#5a3418', 0, 2.6, 3.2, { r: 0.08 }); }
  // studio key light per set (soft, warm)
  for (const x of [-60, 0, 60]) { const p = new THREE.PointLight('#fff0dc', 120, 30, 1.4); p.position.set(x + 3, 9, 9); s.add(p); }
  return s; }
export function buildSets17() { const S16 = buildSets16(); { const U = S16.world.userData; const pf = photoFrame(5.4, 7.2, { frame: '#c8a040', fw: 0.45 }); pf.position.set(0, 11.6, 5.0); U.hall.add(pf); U.portrait = pf; for (const sx of [-1, 1]) { const cd = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 6), mat('#3a2a1a')); cd.position.set(sx * 2.2, 16.0 - 0.0, 5.0); U.hall.add(cd); } } return { world: S16.world, sala: sala(), corr: corredor(), escola: escola(), viz: vizinhos(), praia: praia(), studio: studio() }; }
export { WD };
