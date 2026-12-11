// EP05 props: REAL 3D golden house numbers (TextGeometry, glowing), the neighbour's cat, plates/food, birthday cake with a lit candle,
// scissors, family photo, Lia's crayon drawing (5 stick figures), toothbrush cup (+ the small wet blue one), guest bed with a body
// imprint, hallway closet with hinged doors, the blue box (hospital bracelet, tiny blanket, note "Tomás / 14 de março"), bassinets
// with swaddled babies, flipping wall calendar. Every piece is solid 3D; texts are world objects (Montserrat).
import * as THREE from 'three';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { mat, bx, obst, canvasTex, textTex, SC, WORLD_FONT } from './kit.js';
import { drawFace } from './rbx.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (g, geo, m, x = 0, y = 0, z = 0) => { const me = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m); me.position.set(x, y, z); me.castShadow = me.receiveShadow = true; g.add(me); return me; };
let FONT = null; export const setFont = f => { FONT = f; };
const GOLD = () => new THREE.MeshStandardMaterial({ color: '#ffcf40', metalness: 0.55, roughness: 0.28, emissive: '#ffa818', emissiveIntensity: 0.9 });
const GEO = new Map(); const textGeo = (t, size) => { const k = t + size; if (!GEO.has(k)) { const g = new TextGeometry(t, { font: FONT, size, height: size * 0.22, depth: size * 0.22, curveSegments: 6, bevelEnabled: true, bevelThickness: size * 0.05, bevelSize: size * 0.035, bevelSegments: 3 }); g.center(); GEO.set(k, g); } return GEO.get(k); };
// golden number above a door: g.set(text) swaps instantly; g.flip(a, b, k) = a shrinks/b pops with overshoot (k 0..1); g.glow(k) = brightness
export function houseNumber(p, x, y, z, text = '4', o = {}) { const g = new THREE.Group(); p.add(g); g.position.set(x, y, z); if (o.ry) g.rotation.y = o.ry; const size = o.size || 1.6; const m = GOLD(); const meshes = new Map();
  const get = t => { if (!meshes.has(t)) { const me = new THREE.Mesh(textGeo(t, size), m); me.castShadow = true; g.add(me); meshes.set(t, me); } return meshes.get(t); };
  const plate = bx(g, (o.plateW || 2.4), size * 1.45, 0.12, '#3a2a1e', 0, 0, -size * 0.25, { r: 0.08 }); // dark wooden plaque behind the number (never coplanar with the wall)
  const light = new THREE.PointLight('#ffc060', o.li ?? 6, 6, 1.6); light.position.set(0, 0, 1.2); g.add(light);
  const spring = x => { x = Math.min(1, Math.max(0, x)); return x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(9.5 * x); };
  g.set = t => { for (const [k, me] of meshes) me.visible = false; const me = get(t); me.visible = true; me.scale.setScalar(1); g.cur = t; };
  g.flip = (a, b, k) => { for (const [kk, me] of meshes) me.visible = false; const A = get(a), B = get(b); if (k < 0.35) { A.visible = true; A.scale.setScalar(Math.max(0.001, 1 - k / 0.35)); A.rotation.y = k * 4; } else { B.visible = true; B.scale.setScalar(Math.max(0.001, spring((k - 0.35) / 0.65))); B.rotation.y = 0; } };
  g.glow = k => { m.emissiveIntensity = 0.9 * k; light.intensity = (o.li ?? 6) * k; }; g.mat = m; g.light = light;
  g.set(text); return g; }
// orange tabby cat (blocky Roblox-style), sits proud: c.proud(k)
export function cat() { const g = new THREE.Group(); g.name = 'gato'; const o = '#f09a3a', w = '#fbe8d0';
  const body = M(g, new THREE.CapsuleGeometry(0.45, 0.9, 6, 12), o, 0, 0.55, 0); body.rotation.x = Math.PI / 2 - 0.5;
  const chest = M(g, new THREE.SphereGeometry(0.42, 14, 10), w, 0, 0.75, 0.42); chest.scale.set(1, 1.2, 0.8);
  const head = new THREE.Group(); g.add(head); head.position.set(0, 1.35, 0.45); const hm = M(head, new THREE.SphereGeometry(0.42, 18, 14), o); hm.scale.set(1.1, 0.95, 1);
  for (const s of [-1, 1]) { const e = M(head, new THREE.ConeGeometry(0.15, 0.32, 4), o, s * 0.26, 0.38, -0.02); e.rotation.z = -s * 0.25; const ei = M(head, new THREE.ConeGeometry(0.08, 0.18, 4), '#ff9ab0', s * 0.26, 0.36, 0.04); ei.rotation.z = -s * 0.25; }
  const fc = document.createElement('canvas'); fc.width = fc.height = 256; const fg = fc.getContext('2d'); const ft = new THREE.CanvasTexture(fc); ft.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), new THREE.MeshStandardMaterial({ map: ft, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })); face.position.set(0, 0, 0.415); head.add(face);
  g.setFace = (eyes = 'normal') => { fg.clearRect(0, 0, 256, 256); fg.fillStyle = '#2a2a1a'; for (const s of [-1, 1]) { if (eyes === 'happy') { fg.lineWidth = 12; fg.strokeStyle = '#2a2a1a'; fg.beginPath(); fg.arc(128 + s * 52, 112, 22, 1.15 * Math.PI, 1.85 * Math.PI); fg.stroke(); } else { fg.fillStyle = '#3ab04a'; fg.beginPath(); fg.ellipse(128 + s * 52, 108, 20, 26, 0, 0, 7); fg.fill(); fg.fillStyle = '#111'; fg.beginPath(); fg.ellipse(128 + s * 52, 108, 7, 20, 0, 0, 7); fg.fill(); } }
    fg.fillStyle = '#ff7a9a'; fg.beginPath(); fg.moveTo(116, 140); fg.lineTo(140, 140); fg.lineTo(128, 154); fg.fill(); fg.strokeStyle = '#2a2a1a'; fg.lineWidth = 5; fg.beginPath(); fg.arc(116, 160, 12, 0, Math.PI * 0.8); fg.stroke(); fg.beginPath(); fg.arc(140, 160, 12, Math.PI * 0.2, Math.PI); fg.stroke();
    fg.lineWidth = 3; for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { fg.beginPath(); fg.moveTo(128 + s * 40, 150 + k * 8); fg.lineTo(128 + s * 105, 144 + k * 14); fg.stroke(); } ft.needsUpdate = true; };
  g.setFace('normal'); for (const s of [-1, 1]) { M(g, new THREE.CapsuleGeometry(0.12, 0.45, 4, 8), o, s * 0.22, 0.32, 0.5); M(g, new THREE.SphereGeometry(0.14, 10, 8), w, s * 0.22, 0.08, 0.6); }
  const tail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0.4, -0.6), V(0.3, 0.5, -1.0), V(0.55, 1.0, -0.95), V(0.5, 1.45, -0.7)]), 20, 0.1, 8), mat(o)); tail.castShadow = true; g.add(tail);
  g.head = head; g.proud = k => { head.rotation.x = -0.35 * k; g.scale.set(1, 1 + 0.06 * k, 1); }; return g; }
// plate (+ optional food) on a table: top of plate at y 0.12
export function plate(food = true, col = '#ffffff') { const g = new THREE.Group(); M(g, new THREE.CylinderGeometry(0.75, 0.55, 0.12, 28), col, 0, 0.06, 0); M(g, new THREE.TorusGeometry(0.66, 0.05, 8, 28), '#3ab0e8', 0, 0.12, 0).rotation.x = Math.PI / 2;
  const fd = new THREE.Group(); g.add(fd); const F = [['#f4f0e0', -0.2, -0.1, 0.32], ['#6a3a1a', 0.22, -0.12, 0.28], ['#3ab04a', 0.0, 0.25, 0.24], ['#e8743a', 0.28, 0.2, 0.18]]; for (const [c, x, z, r] of F) { const f = M(fd, new THREE.SphereGeometry(r, 12, 8), c, x, 0.16, z); f.scale.y = 0.55; }
  fd.visible = food; g.food = fd; return g; }
// birthday cake with one lit candle (flame flickers with c.tick(t))
export function cake(p, x, y, z) { const g = new THREE.Group(); p.add(g); g.position.set(x, y, z); M(g, new THREE.CylinderGeometry(1.1, 1.1, 0.25, 32), '#ffffff', 0, 0.12, 0);
  M(g, new THREE.CylinderGeometry(0.9, 0.9, 0.9, 32), '#ff9ac8', 0, 0.7, 0); M(g, new THREE.CylinderGeometry(0.93, 0.93, 0.18, 32), '#ffffff', 0, 1.1, 0); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; M(g, new THREE.SphereGeometry(0.09, 8, 6), ['#e8283a', '#3ab0e8', '#f4c03a'][i % 3], Math.cos(a) * 0.7, 1.22, Math.sin(a) * 0.7); }
  M(g, new THREE.CylinderGeometry(0.05, 0.05, 0.55, 10), '#3a8ad8', 0, 1.47, 0); const fl = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd070' })); fl.scale.set(1, 1.8, 1); fl.position.set(0, 1.86, 0); g.add(fl);
  const L = new THREE.PointLight('#ffb050', 4, 6, 1.6); L.position.set(0, 2.0, 0); g.add(L); g.tick = t => { const k = 0.85 + 0.15 * Math.sin(t * 23) * Math.sin(t * 7); fl.scale.set(1, 1.8 * k, 1); L.intensity = 4 * k; }; g.flame = fl; return g; }
export function scissors() { const g = new THREE.Group(); for (const s of [-1, 1]) { const b = M(g, new THREE.BoxGeometry(0.08, 0.9, 0.03), '#c8ccd4', s * 0.06, 0.5, 0); b.rotation.z = s * 0.18; const r = M(g, new THREE.TorusGeometry(0.16, 0.05, 8, 16), '#e8283a', s * 0.16, -0.05, 0); } return g; }
// a printed photo (texture filled later: the family portrait) — the right side CUT irregularly (missing piece)
export function photo(cut = true) { const g = new THREE.Group(); const W = 2.4, H = 1.7; const shape = new THREE.Shape(); shape.moveTo(-W / 2, -H / 2); shape.lineTo(W / 2 - (cut ? 0.55 : 0), -H / 2);
  if (cut) { for (let i = 1; i <= 6; i++) shape.lineTo(W / 2 - 0.55 + (i % 2 ? 0.12 : -0.05), -H / 2 + i * H / 6); } else shape.lineTo(W / 2, H / 2); shape.lineTo(-W / 2, H / 2); shape.lineTo(-W / 2, -H / 2);
  const geo = new THREE.ShapeGeometry(shape); const uv = geo.attributes.uv, pos = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + W / 2) / W, (pos.getY(i) + H / 2) / H);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#e8e8e8', side: THREE.DoubleSide })); g.add(m); g.pic = m; return g; }
// Lia's crayon drawing: house + 5 stick figures (the 5th a little apart, smaller, with a yellow glow)
export function drawing() { const g = new THREE.Group(); const t = canvasTex(640, 460, (q, w, h) => { q.fillStyle = '#fffdf4'; q.fillRect(0, 0, w, h); q.lineCap = 'round'; q.lineJoin = 'round';
    q.fillStyle = '#ffd84a'; q.beginPath(); q.arc(560, 70, 42, 0, 7); q.fill(); q.strokeStyle = '#3ab04a'; q.lineWidth = 10; q.beginPath(); q.moveTo(0, 420); q.lineTo(w, 420); q.stroke();
    const fig = (x, s, col) => { q.strokeStyle = col; q.lineWidth = 8; q.beginPath(); q.arc(x, 420 - 150 * s, 26 * s, 0, 7); q.stroke(); q.beginPath(); q.moveTo(x, 420 - 124 * s); q.lineTo(x, 420 - 60 * s); q.moveTo(x - 34 * s, 420 - 100 * s); q.lineTo(x + 34 * s, 420 - 100 * s); q.moveTo(x, 420 - 60 * s); q.lineTo(x - 26 * s, 420 - 4); q.moveTo(x, 420 - 60 * s); q.lineTo(x + 26 * s, 420 - 4); q.stroke(); };
    fig(80, 1.15, '#2a62d8'); fig(190, 1.1, '#e8283a'); fig(300, 0.85, '#1a1a1a'); fig(390, 0.7, '#ff5ab0'); q.fillStyle = 'rgba(255,210,80,0.55)'; q.beginPath(); q.arc(520, 330, 70, 0, 7); q.fill(); fig(520, 0.85, '#f4a020');
    q.fillStyle = '#e8283a'; q.font = `800 40px ${WORLD_FONT}`; q.fillText('MINHA FAMÍLIA', 40, 56); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.87), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide })); g.add(m); return g; }
// toothbrush cup: 4 family brushes + the small blue one (shown with g.extra.visible; drops animated by g.drip(t))
export function brushCup(p, x, y, z) { const g = new THREE.Group(); p.add(g); g.position.set(x, y, z); M(g, new THREE.CylinderGeometry(0.42, 0.36, 0.9, 18), '#f4c03a', 0, 0.45, 0);
  const br = (col, len, a, b) => { const k = new THREE.Group(); g.add(k); M(k, new THREE.CylinderGeometry(0.045, 0.055, len, 10), col, 0, len / 2, 0); const hd = M(k, new THREE.BoxGeometry(0.11, 0.32, 0.1), col, 0, len + 0.12, 0); M(k, new THREE.BoxGeometry(0.06, 0.26, 0.14), '#ffffff', 0, len + 0.14, 0.1); k.position.set(Math.sin(a) * 0.18, 0.5, Math.cos(a) * 0.18); k.rotation.set(b, a, 0); return k; };
  br('#e8283a', 1.5, 0.3, 0.18); br('#3ab04a', 1.45, 1.9, 0.2); br('#b84ae8', 1.3, 3.4, 0.18); br('#ff7ab8', 1.1, 4.6, 0.22); const ex = br('#2a8af0', 0.95, 5.6, 0.28); g.extra = ex;
  const drops = []; for (let i = 0; i < 3; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshPhysicalMaterial({ color: '#bfe8ff', roughness: 0.05, transmission: 0.5, transparent: true, opacity: 0.85 })); d.scale.y = 1.4; ex.add(d); drops.push(d); }
  g.drip = t => drops.forEach((d, i) => { const ph = (t * 0.9 + i / 3) % 1; d.position.set(0.04 * (i - 1), 1.15 - ph * 0.9, 0.12); d.visible = true; }); g.drip(0); return g; }
// guest bed duvet with a BODY IMPRINT (sunken shape), sits on FURN.bed (top 1.75); .warm(k) = heat shimmer glow on the pillow
export function imprintDuvet(W = 4.1, L = 4.2, col = '#7ac8f0') { const geo = new THREE.PlaneGeometry(W, L, 48, 48); geo.rotateX(-Math.PI / 2); const P = geo.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); const body = Math.exp(-Math.pow(x / 0.65, 2) - Math.pow((z + 0.3) / 1.6, 4)); const edge = Math.min(1, (W / 2 - Math.abs(x)) * 3) * Math.min(1, (L / 2 - Math.abs(z)) * 3); P.setY(i, 0.26 * edge - 0.24 * body * edge + 0.02 * Math.sin(x * 4 + z * 3)); }
  geo.computeVertexNormals(); { const cl = []; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); const b = Math.exp(-Math.pow(x / 0.65, 2) - Math.pow((z + 0.3) / 1.6, 4)); const v = 1 - 0.5 * b; cl.push(v, v * 0.97, v * 0.95); } geo.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); } const t = canvasTex(256, 256, (q, w, h) => { q.fillStyle = col; q.fillRect(0, 0, w, h); q.fillStyle = 'rgba(255,255,255,0.35)'; for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 * 16; x < w; x += 32) { q.beginPath(); q.arc(x, y, 6, 0, 7); q.fill(); } }, [3, 3]);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, vertexColors: true })); m.receiveShadow = true; m.castShadow = true; return m; }
// hallway closet with two hinged doors (pivots on the outer edges): g.open(k) 0..1 ; inside: shelves + the blue box (g.box)
export function closet(p, s, x, z, ry = 0) { const g = new THREE.Group(); p.add(g); g.position.set(x, 0, z); g.rotation.y = ry; const W = 4.4, H = 8.4, D = 2.0, wood = '#8a4a2a';
  const back = bx(g, W, H, 0.2, '#6a3a20', 0, H / 2, -D / 2 + 0.1); for (const sx of [-1, 1]) bx(g, 0.2, H, D, wood, sx * (W / 2 - 0.1), H / 2, 0); bx(g, W, 0.2, D, wood, 0, H - 0.1, 0); bx(g, W, 0.3, D, wood, 0, 0.15, 0);
  for (const sy of [2.6, 4.8, 6.8]) bx(g, W - 0.4, 0.12, D - 0.3, '#a8643a', 0, sy, -0.1); // shelves
  for (let i = 0; i < 3; i++) bx(g, 0.9, 0.8, 0.9, ['#d8c09a', '#c8a070', '#e8d4b0'][i], -1.2 + i * 1.2, 2.66 + 0.4 + 0.02, -0.2, { r: 0.04 }); // other boxes
  const bg = new THREE.Group(); g.add(bg); bg.position.set(0, 4.86, 0.1); bx(bg, 1.3, 0.7, 0.9, '#2a7ae8', 0, 0.35, 0, { r: 0.05 }); const lid = bx(bg, 1.36, 0.14, 0.96, '#1f5fc8', 0, 0.75, 0, { r: 0.04 }); bg.lid = lid; g.box = bg;
  const doors = [-1, 1].map(sx => { const piv = new THREE.Group(); g.add(piv); piv.position.set(sx * (W / 2 - 0.02), 0, D / 2 + 0.06); const lf = bx(piv, W / 2 - 0.06, H - 0.4, 0.14, '#b0683a', -sx * (W / 4 - 0.01), H / 2, 0, { r: 0.04 }); M(piv, new THREE.SphereGeometry(0.12, 10, 8), '#f4c03a', -sx * (W / 2 - 0.4), H * 0.5, 0.14); return piv; });
  g.open = k => { doors[0].rotation.y = -1.9 * k; doors[1].rotation.y = 1.9 * k; }; g.open(0); if (s) { obst(s, back, 'armario'); } return g; }
// the blue box contents (hand props)
export function bracelet() { const g = new THREE.Group(); M(g, new THREE.TorusGeometry(0.32, 0.05, 8, 24), '#ffffff'); const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.22), new THREE.MeshStandardMaterial({ map: textTex(['TOMÁS'], { w: 256, h: 112, bg: '#ffffff', color: '#2a62d8', size: 0.55 }), side: THREE.DoubleSide })); tag.position.set(0, -0.32, 0.06); g.add(tag); return g; }
export function tinyBlanket() { const g = new THREE.Group(); const t = canvasTex(128, 128, (q, w, h) => { q.fillStyle = '#bfe0ff'; q.fillRect(0, 0, w, h); q.fillStyle = '#ffffff'; for (let y = 8; y < h; y += 24) for (let x = 8; x < w; x += 24) { q.beginPath(); q.arc(x, y, 4, 0, 7); q.fill(); } });
  const m = bx(g, 1.1, 0.22, 0.8, new THREE.MeshStandardMaterial({ map: t, roughness: 1 }), 0, 0, 0, { r: 0.08 }); return g; }
export function note() { const g = new THREE.Group(); const t = canvasTex(512, 380, (q, w, h) => { q.fillStyle = '#fffbe8'; q.fillRect(0, 0, w, h); q.strokeStyle = 'rgba(80,120,200,0.3)'; q.lineWidth = 2; for (let y = 70; y < h; y += 48) { q.beginPath(); q.moveTo(20, y); q.lineTo(w - 20, y); q.stroke(); }
    q.fillStyle = '#1a3a8a'; q.textAlign = 'center'; q.font = `italic 800 120px ${WORLD_FONT}`; q.fillText('Tomás', w / 2, 160); q.font = `800 54px ${WORLD_FONT}`; q.fillText('14 de março', w / 2, 300); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.19), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, side: THREE.DoubleSide })); g.add(m); return g; }
// hospital bassinet (+ swaddled baby bundle with a tiny classic head): b.baby (group), b.glow (sprite slot)
export function bassinet(p, s, x, z, ry = 0, wrap = '#9ad0ff') { const g = new THREE.Group(); p.add(g); g.position.set(x, 0, z); g.rotation.y = ry; for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(g, 0.12, 2.6, 0.12, '#c8ccd4', sx * 0.9, 1.3, sz * 0.5);
  const tm = new THREE.MeshStandardMaterial({ color: '#cfeaff', roughness: 0.25, transparent: true, opacity: 0.5, depthWrite: false }); const tub = bx(g, 2.2, 0.08, 1.4, tm, 0, 2.6, 0, { r: 0.03 }); for (const sz of [-1, 1]) bx(g, 2.2, 0.8, 0.08, tm, 0, 3.0, sz * 0.66, { r: 0.03 }).userData.noQA = true; for (const sx of [-1, 1]) bx(g, 0.08, 0.8, 1.24, tm, sx * 1.06, 3.0, 0, { r: 0.03 }).userData.noQA = true; tub.userData.noQA = true; bx(g, 2.0, 0.12, 1.2, '#ffffff', 0, 2.66, 0, { r: 0.04 });
  const baby = new THREE.Group(); g.add(baby); baby.position.set(0, 2.95, 0); const b = M(baby, new THREE.CapsuleGeometry(0.32, 0.8, 6, 12), wrap); b.rotation.z = Math.PI / 2; b.scale.set(1, 1, 0.8);
  const fc = document.createElement('canvas'); fc.width = fc.height = 256; const fg = fc.getContext('2d'); drawFace(fg, { eyes: 'closed', mouth: 'smallo', blush: 0.8 }, 256); const ft = new THREE.CanvasTexture(fc); ft.colorSpace = THREE.SRGBColorSpace;
  const hd = M(baby, new THREE.CylinderGeometry(0.3, 0.3, 0.42, 20), '#f6dcc4', 0.72, 0.1, 0); hd.rotation.z = Math.PI / 2; const f = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshStandardMaterial({ map: ft, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })); f.position.set(0.72, 0.1, 0.31); baby.add(f);
  M(baby, new THREE.SphereGeometry(0.31, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), wrap, 0.82, 0.12, 0).rotation.z = -Math.PI / 2;
  if (s) obst(s, g.children[0], 'berco'); g.baby = baby; return g; }
// flipping wall calendar (old page swings up): g.set(oldTop, oldNum, newTop, newNum, k)
const calCanvas = (day, num, col) => canvasTex(512, 640, (g, w, h) => { g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h); g.fillStyle = col || '#e8342a'; g.fillRect(0, 0, w, 150); g.fillStyle = '#ffffff'; g.font = `900 92px ${WORLD_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = 92; while (g.measureText(day).width > w * 0.88) { fs -= 4; g.font = `900 ${fs}px ${WORLD_FONT}`; } g.fillText(day, w / 2, 80);
  g.fillStyle = '#1a1a22'; let ns = 300; g.font = `900 ${ns}px ${WORLD_FONT}`; while (g.measureText(String(num)).width > w * 0.9) { ns -= 10; g.font = `900 ${ns}px ${WORLD_FONT}`; } g.fillText(String(num), w / 2, 400); g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(0, h - 40, w, 40); });
export function calendar(p, x, y, z, ry = 0) { const g = new THREE.Group(); p.add(g); g.position.set(x, y, z); g.rotation.y = ry; bx(g, 3.0, 3.8, 0.12, '#c8a070', 0, 0, -0.05);
  const mk = () => { const piv = new THREE.Group(); piv.position.set(0, 1.75, 0.04); g.add(piv); const m = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 3.4), new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide })); m.position.y = -1.7; piv.add(m); return { piv, m }; };
  const back = mk(), front = mk(); front.piv.position.z = 0.07; for (const sx of [-0.8, 0, 0.8]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.04, 8, 16), mat('#888888', { metal: 0.6 })); r.position.set(sx, 1.78, 0.1); g.add(r); }
  const tex = {}; const T = (d, n, c) => tex[d + n + c] ||= calCanvas(d, n, c);
  g.set = (oldD, oldN, newD, newN, k, col) => { back.m.material.map = T(newD, newN, col); back.m.material.needsUpdate = true; front.m.material.map = T(oldD, oldN, col); front.m.material.needsUpdate = true; front.piv.rotation.x = -Math.PI * 0.95 * k; front.m.visible = k < 0.999; };
  return g; }
