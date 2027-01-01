// EP21 "Os espantalhos" — sets.
//  farm : ONE 360° farm world. Farmhouse (light blue wood siding, white trim, red gable roof) at the origin facing +z, raised porch with posts,
//         railing, steps and a lamp; sister's ground-floor window (x +7, opens onto the porch, real little room behind it); his window upstairs
//         (x -7). Yard with a dirt path to the gate in the rail fence (z 45). CORNFIELD behind the fence (instanced, swaying), a path through it
//         to a clearing (0,110) where the scarecrow post stands. Red barn + silo (left/back), windmill in the yard, yard lamp, hay bales in the
//         left pasture, the neighbour's yellow house (right, beyond the side fence, with a gap), dirt road + power poles behind, hills, trees.
//         Moods: U.mood('day'|'morning'|'sunset'|'night'|'dawn').
//  quarto: his upstairs bedroom (green walls), window (back wall) looking DOWN at the yard/corn (outside ground at y = -12), bed, desk, calendar.
//  irma  : sister's pink bedroom (ground floor), window (back wall) opening onto the porch (deck outside), bed with star quilt, door to the corridor.
//  corr  : the corridor at night (sister's door on the left wall, window at the far end to the yard with OUR scarecrow under the lamp).
//  sala  : the neighbour's living room (sofa where his scarecrow sits).
//  aula  : the classroom (board "AULA: OLHAR SEM PISCAR", big timer).
import * as THREE from 'three';
import { bx, mat, TEX, canvasTex, textTex, obst, SC, room, FURN, door, wall, win, WORLD_FONT } from './kit.js';
import { skyDome, clouds } from './sets.js';
import { field, cornPlant, CORN_T } from './corn.js';
import { classroom } from './sets10.js';
import { calendar } from './props15.js';
import { moon, photoFrame } from './props7.js';
import { curtains } from './props9.js';
import { pottedPlant, floorLamp } from './props17.js';
export { CORN_T };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const rng = seed => { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
const shade = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
// ---------------- layout (world) ----------------
export const FM = { porchY: 1.0, porchZ: [8, 15], sisWin: V(7, 0, 8), hisWin: V(-7, 0, 8), door: V(0, 0, 8), gate: V(0, 0, 45), fenceZ: 45, cornZ: 48.5,
  clearing: V(0, 0, 110), path: [-2.4, 2.4], mill: V(-28, 0, 27), lamp: V(-13, 0, 31), barn: V(-58, 0, -22), silo: V(-76, 0, -8), neigh: V(88, 0, 30), sideFence: 60, gap: [25, 35],
  sc: { mon: V(0, 0, 110), tue: V(-12, 0, 47.2), wed: V(-9, 0, 43.4), thu: V(7, 1.0, 12.2), yard: V(-7, 0, 34) } };
// ---------------- textures ----------------
const siding = (col, rep) => canvasTex(512, 512, (g, w, h) => { const r = rng(4); for (let i = 0; i < 16; i++) { g.fillStyle = shade(col, 0.92 + r() * 0.12); g.fillRect(0, i * 32, w, 32); g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(0, i * 32 + 29, w, 3); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(0, i * 32, w, 3); }
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.04})`; g.fillRect(r() * w, r() * h, 8 + r() * 40, 1); } }, rep);
const grassTex = (rep, a = '#5aa83a', b = '#78c048') => canvasTex(512, 512, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); const r = rng(11); for (let i = 0; i < 9000; i++) { g.fillStyle = r() < 0.5 ? b : shade(a, 0.82); g.fillRect(r() * w, r() * h, 2, 3 + r() * 4); }
  for (let i = 0; i < 30; i++) { const gr = g.createRadialGradient(r() * w, r() * h, 0, r() * w, r() * h, 40 + r() * 60); gr.addColorStop(0, 'rgba(255,240,120,0.10)'); gr.addColorStop(1, 'rgba(255,240,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } }, rep);
const dirtTex = rep => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#a87a4a'; g.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < 3000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,230,180,0.12)' : 'rgba(60,30,10,0.14)'; g.fillRect(r() * w, r() * h, 2 + r() * 3, 2); } }, rep);
const woodM = (col = '#8a6a4a') => mat('#ffffff', { map: TEX.planks(col, [1, 1]) });
// ---------------- farmhouse (front face at local z = D/2) ----------------
function farmhouse(p, s, o) { const g = new THREE.Group(); p.add(g); g.position.set(o.x || 0, o.y || 0, o.z || 0); g.rotation.y = o.ry || 0; const W = o.W || 26, D = o.D || 16, ST = o.storeys || 2, SH = 11, H = SH * ST, trim = o.trim || '#ffffff';
  const wm = new THREE.MeshStandardMaterial({ map: siding(o.col || '#7ab8e0', [W / 14, H / 14]), roughness: 0.85 });
  const holes = []; const dW = SC.doorW, dH = SC.doorH; const fy = o.floorY ?? 1.0; if (o.door !== false) holes.push({ x0: W / 2 + (o.doorX || 0) - dW / 2 - 0.35, x1: W / 2 + (o.doorX || 0) + dW / 2 + 0.35, y0: 0, y1: fy + dH + 0.35 });
  const wins = o.wins || []; for (const w_ of wins) holes.push({ x0: W / 2 + w_.x - w_.w / 2 - 0.25, x1: W / 2 + w_.x + w_.w / 2 + 0.25, y0: w_.y - 0.25, y1: w_.y + w_.h + 0.25 });
  wall(g, s, W, H, 0.6, wm, holes, { pos: [-W / 2, 0, D / 2 - 0.3], name: o.name || 'casa' });
  const body = bx(g, W, H, D - 1.4, wm, 0, H / 2, -0.7 - 0.3, { r: 0 }); body.name = 'casa-corpo'; if (s) obst(s, body, o.name || 'casa');
  // interior shell right behind the front wall (so open windows / the door show a lit room, never the void)
  const inner = new THREE.Group(); g.add(inner); const im = mat(o.inner || '#f4e0c0'); bx(inner, W - 1.4, H - 0.4, 0.3, im, 0, H / 2, D / 2 - 1.65, { r: 0 });
  for (let k = 0; k < ST; k++) bx(inner, W - 1.4, 0.3, 1.1, mat('#a07850'), 0, fy + k * SH - 0.15, D / 2 - 1.05, { r: 0 });
  for (const w_ of wins.filter(w => w.room)) { const r = new THREE.Group(); inner.add(r); r.position.set(w_.x, 0, D / 2 - 1.6); const rm = mat(w_.room); bx(r, w_.w + 3, SH - 0.6, 0.2, rm, 0, w_.y - 1.4 + (SH - 0.6) / 2 - 1, 0.1, { r: 0 });
    if (w_.picture) { const pf = bx(r, 1.6, 1.3, 0.12, '#f4c03a', 0.8, w_.y + 2.8, 0.3, { r: 0 }); bx(r, 1.3, 1.0, 0.05, '#8ad0ff', 0.8, w_.y + 2.8, 0.38, { r: 0 }); }
    const l = new THREE.PointLight(w_.lightCol || '#ffc890', 0, 9, 1.6); l.position.set(w_.x, w_.y + 2.5, D / 2 - 1.0); g.add(l); (g.userData.roomLights ||= []).push(l); }
  // trim: corners, storey band, eaves
  for (const sx of [-1, 1]) bx(g, 0.7, H, 0.7, trim, sx * (W / 2 - 0.05), H / 2, D / 2 - 0.05, { r: 0 }); for (let k = 1; k < ST; k++) bx(g, W + 0.3, 0.45, 0.4, trim, 0, k * SH + fy - 0.2, D / 2 + 0.08, { r: 0 });
  // windows (frame, sill, shutters) ; glass opaque by day, warm at night (material kept for moods); w.open = no glass (real room behind)
  g.userData.glass = []; for (const w_ of wins) { const wg = new THREE.Group(); g.add(wg); wg.position.set(w_.x, w_.y, D / 2 + 0.02); const fr = '#ffffff';
    for (const [w, h, x, y] of [[w_.w + 0.5, 0.3, 0, -0.12], [w_.w + 0.5, 0.3, 0, w_.h + 0.12], [0.3, w_.h + 0.5, -w_.w / 2 - 0.12, w_.h / 2], [0.3, w_.h + 0.5, w_.w / 2 + 0.12, w_.h / 2]]) bx(wg, w, h, 0.36, fr, x, y, 0.08, { r: 0 });
    bx(wg, w_.w + 1.0, 0.24, 0.8, fr, 0, -0.3, 0.32, { r: 0 });
    if (!w_.open) { const gm = new THREE.MeshStandardMaterial({ color: '#86b8da', roughness: 0.15, metalness: 0.3, emissive: '#ffb860', emissiveIntensity: 0 }); const gl = new THREE.Mesh(new THREE.PlaneGeometry(w_.w, w_.h), gm); gl.position.set(0, w_.h / 2, -0.12); wg.add(gl); g.userData.glass.push(gm);
      bx(wg, 0.14, w_.h, 0.1, fr, 0, w_.h / 2, -0.04, { r: 0 }); bx(wg, w_.w, 0.14, 0.1, fr, 0, w_.h * 0.52, -0.04, { r: 0 }); }
    else { bx(wg, w_.w, 0.16, 0.14, fr, 0, w_.h - 0.9, -0.16, { r: 0 }); /* raised sash */ }
    if (w_.shutters) for (const sx of [-1, 1]) { const sh = bx(wg, w_.w * 0.42, w_.h + 0.2, 0.16, w_.shutters, sx * (w_.w / 2 + 0.3 + w_.w * 0.21), w_.h / 2, 0.06, { r: 0 }); for (let k = 1; k < 7; k++) bx(wg, w_.w * 0.36, 0.06, 0.06, shade(w_.shutters, 0.75), sx * (w_.w / 2 + 0.3 + w_.w * 0.21), k * (w_.h / 7), 0.17, { r: 0 }); }
    if (w_.flowers) { const fb = bx(wg, w_.w + 0.4, 0.7, 0.8, '#8a4a2a', 0, -0.8, 0.55, { r: 0.05 }); for (let k = 0; k < 7; k++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 0), mat(['#ff4a6a', '#f4d03a', '#ffffff', '#ff8a3a'][k % 4])); f.position.set(-w_.w / 2 + 0.3 + k * (w_.w - 0.6) / 6, -0.3, 0.55); wg.add(f); } } }
  // gable roof: two slabs + gable triangles in siding
  const hw = W / 2 + 1.2, rise = o.rise || 7.5, L = Math.hypot(hw, rise), a = Math.atan2(rise, hw); const rm = new THREE.MeshStandardMaterial({ map: TEX.roof(o.roof || '#c8402a', [W / 6, D / 5]), roughness: 0.8 });
  for (const sx of [-1, 1]) { const sl = new THREE.Mesh(new THREE.BoxGeometry(L + 0.4, 0.5, D + 2.4), rm); sl.position.set(-sx * hw / 2, H + rise / 2 + 0.25, -0.7 + 0.3); sl.rotation.z = sx * a; sl.castShadow = true; sl.receiveShadow = true; g.add(sl); }
  const tri = new THREE.Shape([new THREE.Vector2(-W / 2, 0), new THREE.Vector2(W / 2, 0), new THREE.Vector2(0, rise * (W / 2) / hw)]); const tg = new THREE.ShapeGeometry(tri); const uv = tg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 14, uv.getY(i) / 14);
  for (const sz of [D / 2 - 0.3, -D / 2 - 1.3]) { const t = new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ map: siding(o.col || '#7ab8e0', [1, 1]), roughness: 0.85, side: THREE.DoubleSide })); t.position.set(0, H, sz + 0.3); t.castShadow = true; g.add(t); }
  if (o.chimney !== false) { bx(g, 2.2, 7, 2.2, '#b0503a', W / 4, H + rise * 0.6, -2, { r: 0 }); bx(g, 2.6, 0.5, 2.6, '#7a3a2a', W / 4, H + rise * 0.6 + 3.6, -2, { r: 0 }); }
  const d = o.door !== false ? door(g, s, { x: o.doorX || 0, z: D / 2 - 0.3, color: o.doorCol || '#c83a2a', frame: trim, name: 'porta-casa' }) : null; if (d) d.group.position.y = fy;
  return { group: g, door: d, W, D, H }; }
// ---------------- small builders ----------------
function fenceRun(g, s, x0, z0, x1, z1, o = {}) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / (o.span || 4.2))); const ang = Math.atan2(z1 - z0, x1 - x0); const wd = o.col || '#9a7a52';
  const grp = new THREE.Group(); g.add(grp); grp.position.set(x0, 0, z0); grp.rotation.y = -ang;
  for (let i = 0; i <= n; i++) { const p = bx(grp, 0.42, 4.2, 0.42, shade(wd, 0.85 + ((i * 7) % 5) * 0.04), i * L / n, 2.1, 0, { r: 0.04 }); if (s && o.obst !== false) obst(s, p, 'cerca'); }
  for (const y of [1.6, 3.3]) { const r = bx(grp, L, 0.32, 0.2, wd, L / 2, y, 0.24, { r: 0.03 }); if (s && o.obst !== false) obst(s, r, 'cerca'); }
  return grp; }
function tree(g, s, x, z, k = 1, col = '#3ea84a', seed = 1) { const r = rng(seed); const t = new THREE.Group(); g.add(t); t.position.set(x, 0, z); t.scale.setScalar(k); const tr = bx(t, 1.0, 7, 1.0, '#6a4228', 0, 3.5, 0, { r: 0.1 });
  for (const [px, py, rr] of [[0, 9.2, 4.0], [2.3, 7.6, 2.8], [-2.2, 7.8, 2.9], [0.4, 11.4, 2.6], [-0.8, 7.2, 2.6]]) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(rr, 1), mat(shade(col, 0.85 + r() * 0.3), { rough: 0.85 })); m.position.set(px, py, (r() - 0.5) * 2); m.castShadow = true; m.receiveShadow = true; t.add(m); }
  if (s) obst(s, tr, 'árvore'); t.userData.tree = true; return t; }
function hayBale(g, x, z, ry = 0) { const b = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 3.2, 28), new THREE.MeshStandardMaterial({ map: canvasTex(256, 128, (q, w, h) => { q.fillStyle = '#d8b050'; q.fillRect(0, 0, w, h); const r = rng(8); for (let i = 0; i < 1600; i++) { q.strokeStyle = r() < 0.5 ? '#f0d080' : '#a8803a'; q.lineWidth = 1; q.beginPath(); const xx = r() * w, yy = r() * h; q.moveTo(xx, yy); q.lineTo(xx + 6 + r() * 10, yy + (r() - 0.5) * 3); q.stroke(); } }, [3, 1]), roughness: 1 }));
  b.rotation.set(0, ry, Math.PI / 2); b.position.set(x, 2.0, z); b.castShadow = true; b.receiveShadow = true; g.add(b); return b; }
function windmill(g, s, x, z) { const w = new THREE.Group(); g.add(w); w.position.set(x, 0, z); const st = '#c8ccd4'; const H = 17;
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, H + 0.4, 6), mat(st, { metal: 0.5, rough: 0.4 })); l.position.set(sx * 1.1, H / 2, sz * 1.1); l.rotation.set(-sz * 0.07, 0, sx * 0.07); l.castShadow = true; w.add(l); }
  for (let k = 1; k < 6; k++) { const y = k * H / 6, hw = 1.9 - 0.13 * k * 1.2; for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) { const p0 = V(a[0] * hw, y, a[1] * hw), p1 = V(b[0] * hw, y, b[1] * hw); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, p0.distanceTo(p1), 4), mat(st)); m.position.copy(p0).lerp(p1, 0.5); m.lookAt(p1); m.rotateX(Math.PI / 2); w.add(m); } }
  const hub = new THREE.Group(); hub.position.set(0, H + 0.6, 1.1); w.add(hub); const fan = new THREE.Group(); hub.add(fan); bx(hub, 0.6, 0.6, 1.6, '#3a3a40', 0, 0, -0.6, { r: 0.1 });
  for (let i = 0; i < 16; i++) { const bl = new THREE.Mesh(new THREE.BoxGeometry(0.55, 3.2, 0.06), mat(i % 2 ? '#e8e8ee' : '#e8283a', { metal: 0.3, rough: 0.5 })); bl.geometry.translate(0, 2.2, 0); bl.rotation.set(0, 0.35, i / 16 * Math.PI * 2); fan.add(bl); }
  const tail = new THREE.Group(); hub.add(tail); bx(tail, 0.12, 0.12, 4.2, '#3a3a40', 0, 0, -2.6, { r: 0 }); const vane = bx(tail, 0.08, 2.0, 2.6, '#e8283a', 0, 0.4, -4.6, { r: 0 });
  const ob = new THREE.Mesh(new THREE.BoxGeometry(2.4, H, 2.4), new THREE.MeshBasicMaterial({ visible: false })); ob.position.y = H / 2; w.add(ob); if (s) obst(s, ob, 'moinho'); w.userData.fan = fan; return w; }
function barn(g, s, x, z, ry) { const b = farmhouse(g, s, { x, z, ry, W: 22, D: 26, storeys: 1, col: '#c8322a', trim: '#ffffff', roof: '#5a5a62', rise: 9, door: false, chimney: false, name: 'celeiro', wins: [{ x: 0, y: 12.5 - 11 + 0.5 + 6, w: 3, h: 2.6 }] });
  const dg = new THREE.Group(); b.group.add(dg); dg.position.set(0, 0, 13.05); for (const sx of [-1, 1]) { const leaf = new THREE.Group(); dg.add(leaf); leaf.position.set(sx * 3.2, 0, 0); bx(leaf, 6.2, 8.5, 0.3, '#b02a24', 0, 4.25, 0, { r: 0 }); for (const [w, h, xx, yy, rz] of [[6.2, 0.45, 0, 0.3, 0], [6.2, 0.45, 0, 8.2, 0], [0.45, 8.5, -2.9, 4.25, 0], [0.45, 8.5, 2.9, 4.25, 0]]) bx(leaf, w, h, 0.42, '#ffffff', xx, yy, 0.05, { r: 0 }); for (const sg of [1, -1]) { const d_ = bx(leaf, 0.42, 9.6, 0.4, '#ffffff', 0, 4.25, 0.05, { r: 0 }); d_.rotation.z = sg * Math.atan2(5.8, 7.8); } }
  return b; }
function silo(g, s, x, z) { const t = new THREE.Group(); g.add(t); t.position.set(x, 0, z); const body = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 24, 32), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (q, w, h) => { q.fillStyle = '#b8bcc4'; q.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { q.fillStyle = 'rgba(0,0,0,0.18)'; q.fillRect(0, y, w, 2); } for (let x = 0; x < w; x += 32) { q.fillStyle = 'rgba(255,255,255,0.12)'; q.fillRect(x, 0, 3, h); } }, [4, 3]), metalness: 0.5, roughness: 0.45 }));
  body.position.y = 12; body.castShadow = true; t.add(body); const dome = new THREE.Mesh(new THREE.SphereGeometry(4.3, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('#d8443a', { metal: 0.3, rough: 0.5 })); dome.position.y = 24; dome.castShadow = true; t.add(dome); if (s) obst(s, body, 'silo'); return t; }
function powerPole(g, x, z) { const p = new THREE.Group(); g.add(p); p.position.set(x, 0, z); bx(p, 0.6, 16, 0.6, '#6a4a30', 0, 8, 0, { r: 0.1 }); bx(p, 5.0, 0.4, 0.4, '#6a4a30', 0, 14.8, 0, { r: 0 }); for (const sx of [-2, 0, 2]) { const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.5, 8), mat('#5aa0c8')); ins.position.set(sx, 15.2, 0); p.add(ins); } return p; }
function wire(g, a, b, sag = 1.6) { const mid = a.clone().lerp(b, 0.5); mid.y -= sag; const c = new THREE.QuadraticBezierCurve3(a, mid, b); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 16, 0.05, 4), mat('#1a1a1a')); g.add(m); }
function yardLamp(g, s, x, z) { const l = new THREE.Group(); g.add(l); l.position.set(x, 0, z); const pole = bx(l, 0.5, 12, 0.5, '#6a4a30', 0, 6, 0, { r: 0.08 }); bx(l, 0.3, 0.3, 2.4, '#2a2a30', 0, 11.6, 1.0, { r: 0 });
  const shadeM = new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.7, 20, 1, true), mat('#2a5a3a', { side: THREE.DoubleSide })); shadeM.position.set(0, 11.3, 2.1); shadeM.userData.lensOk = true; l.add(shadeM);
  const bulbM = mat('#fff4d0', { em: '#ffd890', ei: 0.3 }); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), bulbM); bulb.position.set(0, 10.95, 2.1); l.add(bulb); if (s) obst(s, pole, 'poste');
  const pl = new THREE.PointLight('#ffd890', 0, 34, 1.4); pl.position.set(x, 10.6, z + 2.1); pl.castShadow = true; pl.shadow.mapSize.set(1024, 1024); pl.shadow.bias = -0.002; g.add(pl); l.userData.light = pl; l.userData.bulbM = bulbM; return l; }
// ---------------- the FARM world ----------------
function farm() { const s = new THREE.Scene(); s.name = 'fazenda'; const U = s.userData; U.bgMaxD = 420; U.bgThr = 0.5; const G = new THREE.Group(); s.add(G);
  U.sky = skyDome(s, '#2f86e8', '#9ad0f4'); clouds(s, [[-120, 70, -160, 3.2], [60, 80, -200, 3.8], [180, 65, 40, 3.0], [-200, 75, 120, 3.4], [30, 90, 300, 4.2], [-80, 70, 260, 3.0], [220, 85, 220, 3.6]]);
  U.cloudMats = []; s.traverse(o => { if (o.isMesh && o.parent !== s && o.material?.color?.getHexString() === 'ffffff' && o.geometry.type === 'IcosahedronGeometry') { o.material = o.material.clone(); U.cloudMats.push(o.material); } });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshStandardMaterial({ map: grassTex([160, 160]), roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.userData.ground = true; ground.name = 'chao'; s.add(ground);
  // dirt under the corn (darker soil) + path + yard path
  const soil = new THREE.Mesh(new THREE.PlaneGeometry(240, 200), new THREE.MeshStandardMaterial({ map: dirtTex([40, 34]), color: '#8a6a4a', roughness: 1 })); soil.rotation.x = -Math.PI / 2; soil.position.set(0, 0.03, 147); soil.receiveShadow = true; soil.userData.ground = true; s.add(soil);
  const yp = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 30), new THREE.MeshStandardMaterial({ map: dirtTex([1, 6]), roughness: 1 })); yp.rotation.x = -Math.PI / 2; yp.position.set(0, 0.05, 31); yp.receiveShadow = true; yp.userData.ground = true; s.add(yp);
  const rd = new THREE.Mesh(new THREE.PlaneGeometry(900, 9), new THREE.MeshStandardMaterial({ map: dirtTex([150, 2]), roughness: 1 })); rd.rotation.x = -Math.PI / 2; rd.position.set(0, 0.04, -46); rd.receiveShadow = true; rd.userData.ground = true; s.add(rd);
  const dw = new THREE.Mesh(new THREE.PlaneGeometry(7, 38), new THREE.MeshStandardMaterial({ map: dirtTex([1, 6]), roughness: 1 })); dw.rotation.x = -Math.PI / 2; dw.position.set(-20, 0.05, -27); dw.receiveShadow = true; dw.userData.ground = true; s.add(dw);
  // ---- the house
  const H = farmhouse(G, s, { x: 0, z: 0, W: 26, D: 16, col: '#7ab8e0', trim: '#ffffff', roof: '#c8402a', doorCol: '#c83a2a', inner: '#f4e0c0', floorY: FM.porchY,
    wins: [{ x: -7, y: 2.6, w: 3.8, h: 4.4, shutters: '#2a62a8', flowers: true }, { x: 7, y: 2.4, w: 3.8, h: 4.6, shutters: '#2a62a8', open: true, room: '#ff9ac8', picture: true, lightCol: '#ffc8a0' },
      { x: -7, y: 14.2, w: 3.8, h: 4.4, shutters: '#2a62a8', open: true, room: '#5ac87a', lightCol: '#ffd8a0' }, { x: 7, y: 14.2, w: 3.8, h: 4.4, shutters: '#2a62a8' }] });
  U.house = H; U.houseDoor = H.door;
  // sister's little room behind the open window: bed corner + lamp (seen at night)
  { const r = new THREE.Group(); G.add(r); r.position.set(7, FM.porchY, 5.2); const bed = bx(r, 4.6, 1.2, 2.4, '#ff6aa8', -0.5, 0.6, -0.6, { r: 0.12 }); bx(r, 1.6, 0.5, 1.2, '#ffffff', -2.0, 1.45, -0.6, { r: 0.2 }); U.sisBedOut = bed; }
  // ---- porch
  const deck = bx(G, 26.4, FM.porchY, 7.2, woodM('#b08050'), 0, FM.porchY / 2, 11.6, { r: 0 }); deck.name = 'varanda'; deck.userData.ground = true;
  for (let i = 0; i < 3; i++) { const st = bx(G, 6.2, FM.porchY * (3 - i) / 3, 0.9, woodM('#a07048'), 0, FM.porchY * (3 - i) / 6, 15.65 + i * 0.9, { r: 0 }); st.userData.ground = true; }
  const PY = 10.2; for (const px of [-12.6, -5.4, 5.4, 12.6]) { const p = bx(G, 0.6, PY - FM.porchY, 0.6, '#ffffff', px, FM.porchY + (PY - FM.porchY) / 2, 14.8, { r: 0.06 }); obst(s, p, 'pilar'); }
  for (const px of [-12.6, 12.6]) { const p = bx(G, 0.6, PY - FM.porchY, 0.6, '#ffffff', px, FM.porchY + (PY - FM.porchY) / 2, 8.7, { r: 0.06 }); obst(s, p, 'pilar'); }
  const proof = new THREE.Mesh(new THREE.BoxGeometry(27.4, 0.4, 7.8), new THREE.MeshStandardMaterial({ map: TEX.roof('#c8402a', [6, 2]) })); proof.position.set(0, PY + 0.6, 11.9); proof.rotation.x = 0.12; proof.castShadow = true; G.add(proof); bx(G, 27.2, 0.6, 0.5, '#ffffff', 0, PY + 0.15, 15.0, { r: 0 });
  const rail = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(z1 - z0, x1 - x0); const g = new THREE.Group(); G.add(g); g.position.set(x0, FM.porchY, z0); g.rotation.y = -a; const top = bx(g, L, 0.3, 0.35, '#ffffff', L / 2, 2.8, 0, { r: 0.04 }); bx(g, L, 0.2, 0.25, '#ffffff', L / 2, 0.5, 0, { r: 0 }); for (let k = 0.6; k < L - 0.3; k += 0.75) bx(g, 0.16, 2.3, 0.16, '#ffffff', k, 1.65, 0, { r: 0 }); obst(s, top, 'grade'); return g; };
  rail(-12.25, 14.8, -5.75, 14.8); rail(5.75, 14.8, 12.25, 14.8); rail(-12.9, 9.05, -12.9, 14.45); rail(12.9, 9.05, 12.9, 14.45);
  { const pl = new THREE.PointLight('#ffd0a0', 0, 16, 1.5); pl.position.set(3.4, 8.6, 9.2); s.add(pl); U.porchL = pl; const lb = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 10), mat('#fff0d0', { em: '#ffc880', ei: 0.3 })); lb.position.set(3.4, 8.5, 8.6); G.add(lb); U.porchBulb = lb.material; bx(G, 0.5, 0.7, 0.4, '#2a2a30', 3.4, 9.0, 8.4, { r: 0 }); }
  // porch rocking chair + plant (colour)
  { const ch = new THREE.Group(); G.add(ch); ch.position.set(-9.5, FM.porchY, 11.2); ch.rotation.y = 0.5; bx(ch, 1.8, 0.2, 1.7, '#e8743a', 0, 1.15, 0, { r: 0.05 }); bx(ch, 1.8, 2.4, 0.2, '#e8743a', 0, 2.3, -0.78, { r: 0.05 }); for (const sx of [-1, 1]) { bx(ch, 0.15, 1.05, 0.15, '#a8502a', sx * 0.8, 0.55, 0.6, { r: 0 }); bx(ch, 0.15, 1.05, 0.15, '#a8502a', sx * 0.8, 0.55, -0.6, { r: 0 }); bx(ch, 0.18, 0.18, 2.4, '#a8502a', sx * 0.85, 0.0, 0, { r: 0.08 }); } obst(s, ch, 'cadeira-varanda'); }
  { const pp = pottedPlant(3.2, '#3ab04a', '#e84a3a'); pp.position.set(-3.8, FM.porchY, 9.3); G.add(pp); const pp2 = pottedPlant(3.2, '#3ab04a', '#2a8ad8'); pp2.position.set(3.8 + 7.4, FM.porchY, 9.3); G.add(pp2); }
  // ---- fence (yard front with the gate gap; sides with the gap to the neighbour)
  fenceRun(G, s, -64, FM.fenceZ, -3.2, FM.fenceZ); fenceRun(G, s, 3.2, FM.fenceZ, 64, FM.fenceZ);
  fenceRun(G, s, -64, 16, -64, FM.fenceZ); fenceRun(G, s, FM.sideFence, 16, FM.sideFence, FM.gap[0]); fenceRun(G, s, FM.sideFence, FM.gap[1], FM.sideFence, FM.fenceZ);
  { const gt = new THREE.Group(); G.add(gt); gt.position.set(3.2, 0, FM.fenceZ); gt.rotation.y = -1.2; for (const y of [1.3, 2.4, 3.5]) bx(gt, 5.6, 0.28, 0.18, '#a8845a', -2.8, y, 0, { r: 0.03 }); const dg = bx(gt, 6.3, 0.24, 0.16, '#a8845a', -2.8, 2.4, 0.05, { r: 0 }); dg.rotation.z = 0.36; }
  // ---- yard props: windmill, yard lamp, trough, wheelbarrow, hay, tractor-tyre swing tree
  U.mill = windmill(G, s, FM.mill.x, FM.mill.z); U.lamp = yardLamp(G, s, FM.lamp.x, FM.lamp.z);
  { const tr = new THREE.Group(); G.add(tr); tr.position.set(-36, 0, 36); const b = bx(tr, 6, 1.6, 2.2, '#8a9098', 0, 0.8, 0, { r: 0.1 }); bx(tr, 5.4, 0.1, 1.6, '#4a90c8', 0, 1.5, 0, { r: 0 }); obst(s, b, 'cocho'); }
  tree(G, s, 26, 30, 1.1, '#3ea84a', 3); tree(G, s, -46, 18, 1.0, '#4ab84a', 5); tree(G, s, 44, 6, 1.2, '#35a040', 7);
  for (const [x, z, ry] of [[-74, 26, 0.2], [-82, 34, 1.1], [-90, 22, 0.6], [-78, 12, 2.0], [-96, 38, 0.3]]) hayBale(G, x, z, ry);
  fenceRun(G, s, -64, 16, -64, 6, { obst: true }); fenceRun(G, s, -110, FM.fenceZ, -64, FM.fenceZ);
  // ---- barn, silo, behind the house
  U.barn = barn(G, s, FM.barn.x, FM.barn.z, 0.5); silo(G, s, FM.silo.x, FM.silo.z);
  tree(G, s, -22, -20, 1.2, '#3ea84a', 9); tree(G, s, 18, -22, 1.3, '#4ab84a', 11); tree(G, s, 36, -12, 1.0, '#35a040', 13); tree(G, s, -36, -2, 1.1, '#4ab84a', 15); tree(G, s, 30, 20, 0.9, '#5ab84a', 17);
  // road + power poles + wires
  { const poles = []; for (let x = -240; x <= 240; x += 40) { powerPole(G, x, -52); poles.push(x); } for (let i = 0; i < poles.length - 1; i++) for (const sx of [-2, 0, 2]) wire(G, V(poles[i] + sx, 15.4, -52), V(poles[i + 1] + sx, 15.4, -52)); }
  for (let i = 0; i < 14; i++) tree(G, s, -260 + i * 40 + (i % 3) * 7, -70 - (i % 2) * 8, 1.2 + (i % 3) * 0.2, ['#3ea84a', '#4ab84a', '#35a040'][i % 3], 20 + i);
  // ---- the neighbour's house (yellow, faces -x)
  U.neigh = farmhouse(G, s, { x: FM.neigh.x, z: FM.neigh.z, ry: -Math.PI / 2, W: 20, D: 14, storeys: 1, col: '#f4c84a', trim: '#ffffff', roof: '#2a5aa8', doorCol: '#2a8a5a', inner: '#ffe0b0', name: 'casa-vizinho', floorY: 0.6,
    wins: [{ x: -5.5, y: 2.8, w: 3.4, h: 4.0, shutters: '#2a8a5a', flowers: true }, { x: 5.5, y: 2.8, w: 3.4, h: 4.0, shutters: '#2a8a5a', flowers: true }] });
  { const st = bx(G, 3.2, 0.6, 6.2, woodM('#a07048'), FM.neigh.x - 8.6, 0.3, FM.neigh.z, { r: 0 }); st.userData.ground = true; const pl = new THREE.PointLight('#ffd0a0', 0, 14, 1.5); pl.position.set(FM.neigh.x - 9.5, 8.2, FM.neigh.z); s.add(pl); U.neighL = pl; }
  tree(G, s, FM.neigh.x + 4, FM.neigh.z + 18, 1.1, '#3ea84a', 31); tree(G, s, FM.neigh.x + 2, FM.neigh.z - 18, 1.0, '#4ab84a', 33);
  // ---- CORNFIELD: detailed near block + low far mass (+ side patches)
  const clear = [{ x0: FM.path[0], x1: FM.path[1], z0: 40, z1: 104 }, { x: 0, z: 110, r: 8.5 }];
  U.cornHi = field({ x0: -46, x1: 46, z0: 49.5, z1: 128, row: 2.7, step: 1.35, level: 'hi', clear, shadow: true, seed: 3 }); G.add(U.cornHi);
  U.cornLo = field({ x0: -130, x1: 130, z0: 49.5, z1: 240, row: 3.2, step: 1.7, level: 'lo', clear: [...clear, { x0: -47, x1: 47, z0: 45, z1: 129 }], seed: 5 }); G.add(U.cornLo);
  U.cornSide = field({ x0: 100, x1: 160, z0: -30, z1: 48, row: 3.2, step: 1.7, level: 'lo', seed: 7 }); G.add(U.cornSide);
  // clearing: trampled ring + the scarecrow's (empty) post hole mound
  { const m = new THREE.Mesh(new THREE.CircleGeometry(8.5, 40), new THREE.MeshStandardMaterial({ map: dirtTex([3, 3]), color: '#c89a6a', roughness: 1 })); m.rotation.x = -Math.PI / 2; m.position.set(0, 0.06, 110); m.receiveShadow = true; m.userData.ground = true; G.add(m); }
  // hills all around (horizon never empty)
  const hill = (x, z, r, h, col) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: grassTex([8, 8], col, shade(col, 1.15)), roughness: 1 })); m.scale.set(r, h, r); m.position.set(x, -0.5, z); m.receiveShadow = true; s.add(m); return m; };
  for (const [x, z, r, h, c] of [[-260, -200, 120, 46, '#4aa03a'], [-40, -240, 140, 60, '#5ab04a'], [200, -210, 130, 52, '#4aa83a'], [330, 60, 120, 48, '#5ab04a'], [300, 300, 140, 56, '#4aa03a'], [0, 380, 160, 62, '#58a84a'], [-300, 320, 140, 50, '#4aa83a'], [-340, 60, 120, 52, '#5ab04a']]) hill(x, z, r, h, c);
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, R = 250 + (i % 4) * 22; tree(G, null, Math.cos(a) * R, 60 + Math.sin(a) * R, 1.6 + (i % 3) * 0.3, ['#3ea84a', '#4ab84a', '#35a040'][i % 3], 50 + i); }
  // ---- moon + stars (night only)
  U.moon = moon(); U.moon.scale.setScalar(4); U.moon.position.set(-90, 130, -300); s.add(U.moon);
  { const sg = new THREE.BufferGeometry(); const P = []; const r = rng(21); for (let i = 0; i < 900; i++) { const a = r() * Math.PI * 2, e = 0.12 + r() * 1.3; P.push(Math.cos(a) * Math.cos(e) * 380, Math.sin(e) * 380, Math.sin(a) * Math.cos(e) * 380); } sg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); U.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.9 })); U.stars.userData.dyn = true; s.add(U.stars); }
  // ---- lights
  const sun = new THREE.DirectionalLight('#fff0d8', 3.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -45; sc.right = 45; sc.top = 45; sc.bottom = -45; sc.near = 1; sc.far = 260; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.06; s.add(sun, sun.target); U.sun = sun;
  const hemi = new THREE.HemisphereLight('#cfe6ff', '#8a7a5a', 1.2); s.add(hemi); U.hemi = hemi;
  s.fog = new THREE.Fog('#bfe0f8', 180, 620);
  // sun follows the focus (shadow box 90 wide): U.aim(p)
  U.aim = p => { sun.target.position.copy(p); sun.position.copy(p).add(U.sunDir.clone().multiplyScalar(120)); sun.target.updateMatrixWorld(); };
  U.sunDir = V(-0.45, 0.7, 0.55).normalize();
  U.mood = (m) => { const night = m === 'night'; const M = { day: ['#2f86e8', '#9ad0f4', '#fff0d8', 3.0, V(-0.45, 0.7, 0.55), '#cfe6ff', '#8a7a5a', 1.2, '#bfe0f8'], morning: ['#3a8ae8', '#ffd8a8', '#ffd8a0', 2.7, V(-0.75, 0.38, 0.5), '#d8e4ff', '#8a6a4a', 1.1, '#f0d8c0'],
      sunset: ['#4a5ac8', '#ff9a6a', '#ffb070', 2.4, V(0.8, 0.28, 0.45), '#c8b0e0', '#6a4a3a', 0.9, '#e8a888'], dawn: ['#5a7ad8', '#ffc8a0', '#ffcc90', 2.4, V(-0.8, 0.3, 0.45), '#d0d8ff', '#7a6a5a', 1.0, '#f0c8b0'],
      night: ['#0a1238', '#2a3a78', '#8ab0ff', 0.75, V(-0.35, 0.6, 0.72), '#4a5ab8', '#1a1a2a', 0.55, '#1a2450'] }[m] || null; if (!M) return;
    U.sky.material.uniforms.top.value.set(M[0]); U.sky.material.uniforms.bot.value.set(M[1]); sun.color.set(M[2]); sun.intensity = M[3]; U.sunDir = M[4].normalize(); hemi.color.set(M[5]); hemi.groundColor.set(M[6]); hemi.intensity = M[7]; s.fog.color.set(M[8]);
    for (const cm of U.cloudMats) { cm.color.set(night ? '#3a4a8a' : m === 'sunset' ? '#ffd0c0' : '#ffffff'); cm.emissive?.set(night ? '#101830' : '#000000'); }
    U.moon.visible = night; U.stars.visible = night; for (const gm of [...H.group.userData.glass, ...U.neigh.group.userData.glass]) { gm.emissiveIntensity = night ? 0.9 : 0; gm.color.set(night ? '#ffd890' : '#86b8da'); }
    for (const l of [...(H.group.userData.roomLights || []), ...(U.neigh.group.userData.roomLights || [])]) l.intensity = night ? 18 : 3;
    U.lamp.userData.light.intensity = night ? 160 : 0; U.lamp.userData.bulbM.emissiveIntensity = night ? 3 : 0.3; U.porchL.intensity = night ? 40 : 0; U.porchBulb.emissiveIntensity = night ? 2.5 : 0.3; U.neighL.intensity = night ? 30 : 0; U.night = night; };
  U.mood('day'); U.aim(V(0, 0, 30));
  U.reset = () => { U.mood('day'); U.aim(V(0, 0, 30)); if (H.door) H.door.set(0); };
  U.tick = t => { CORN_T.value = t; if (U.mill) U.mill.userData.fan.rotation.z = -t * 1.6; };
  return s; }
// ---------------- interiors ----------------
const starsWall = (base, star) => canvasTex(256, 256, (q, w, h) => { q.fillStyle = base; q.fillRect(0, 0, w, h); q.fillStyle = shade(base, 1.08); for (let i = 0; i < 8; i++) q.fillRect(i * 32, 0, 14, h); q.fillStyle = star; for (let i = 0; i < 22; i++) { const x = (i * 97) % w, y = (i * 53) % h, r = 4 + (i % 3) * 2; q.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? r * 0.45 : r; q.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } q.fill(); } }, [5, 3]);
// outside world seen through a window on the BACK wall (z = -D/2 + cz): ground at gy, yard, fence, corn rows, sky dome, trees (+ porch deck when o.porch)
function outside(s, o) { const U = s.userData; const gz = o.z; const gy = o.gy; U.sky = skyDome(s, '#2f86e8', '#9ad0f4');
  const og = new THREE.Group(); s.add(og); og.position.set(0, gy, 0); U.out = og;
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(600, 400), new THREE.MeshStandardMaterial({ map: grassTex([60, 40]), roughness: 1 })); gr.rotation.x = -Math.PI / 2; gr.position.set(0, 0, gz - 200); gr.receiveShadow = true; gr.userData.ground = true; og.add(gr);
  const fz = gz - (o.fence ?? 30); fenceRun(og, null, -80, fz, 80, fz, { obst: false });
  const corn = field({ x0: -70, x1: 70, z0: fz - 64, z1: fz - 4, row: 2.7, step: 1.45, level: 'hi', seed: 9 }); og.add(corn); U.corn = corn;
  const far = field({ x0: -160, x1: 160, z0: fz - 200, z1: fz - 66, row: 3.4, step: 1.9, level: 'lo', seed: 13 }); og.add(far);
  if (o.porch) { const d = bx(og, 30, 1.0, 7.2, woodM('#b08050'), 0, 0.5, gz - 3.6, { r: 0 }); d.userData.ground = true; for (const px of [-12.6, -5.4, 5.4, 12.6]) bx(og, 0.6, 9.2, 0.6, '#ffffff', px, 1.0 + 4.6, gz - 6.8, { r: 0.06 });
    bx(og, 30, 0.3, 0.35, '#ffffff', 0, 1.0 + 2.8, gz - 6.8, { r: 0 }); for (let k = -14.5; k < 14.5; k += 0.75) if (Math.abs(k) > 3.2) bx(og, 0.16, 2.3, 0.16, '#ffffff', k, 1.0 + 1.65, gz - 6.8, { r: 0 });
    const pr = new THREE.Mesh(new THREE.BoxGeometry(31, 0.4, 7.8), new THREE.MeshStandardMaterial({ map: TEX.roof('#c8402a', [6, 2]) })); pr.position.set(0, 10.8, gz - 3.6); pr.rotation.x = -0.12; og.add(pr); }
  for (const [x, z, k] of [[-40, -60, 1.2], [46, -50, 1.1], [-70, -120, 1.4], [80, -110, 1.3]]) tree(og, null, x, gz + z + 30, k, '#3ea84a', 40 + x);
  if (o.mill) windmill(og, null, -26, gz - 16); if (o.lamp) { const l = yardLamp(og, null, o.lamp[0], gz + o.lamp[1]); U.lampOut = l; }
  const hl = (x, z, r, h, c) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: grassTex([6, 6], c, shade(c, 1.15)), roughness: 1 })); m.scale.set(r, h, r); m.position.set(x, -0.5, z); og.add(m); };
  hl(-120, gz - 320, 140, 55, '#4aa03a'); hl(110, gz - 300, 120, 48, '#5ab04a'); hl(0, gz - 380, 160, 62, '#58a84a');
  U.moonO = moon(); U.moonO.scale.setScalar(4); U.moonO.position.set(60, 110, gz - 300); s.add(U.moonO);
  const sun = new THREE.DirectionalLight('#fff0d8', 2.4); sun.position.set(-30, 50, gz - 40); sun.target.position.set(0, 0, gz - 30); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); const sc = sun.shadow.camera; sc.left = -40; sc.right = 40; sc.top = 40; sc.bottom = -40; sc.far = 200; s.add(sun, sun.target); U.sunO = sun;
  U.outMood = night => { U.sky.material.uniforms.top.value.set(night ? '#0a1238' : '#2f86e8'); U.sky.material.uniforms.bot.value.set(night ? '#2a3a78' : '#ffd8a8'); sun.color.set(night ? '#8ab0ff' : '#ffe0b0'); sun.intensity = night ? 0.7 : 2.4; U.moonO.visible = night; if (U.lampOut) { U.lampOut.userData.light.intensity = night ? 140 : 0; U.lampOut.userData.bulbM.emissiveIntensity = night ? 3 : 0.3; } }; }
// his room (upstairs): room x -11..11, z -10..10; window on the back wall at x 0 (looks down at the yard); bed on the right, desk left, calendar on the left wall
export const QH = { win: V(0, 0, -10), bed: V(6.6, 0, -4.8), cal: V(-10.6, 7.2, -2.2), door: V(11, 0, 5), desk: V(-8.2, 0, -7.6) };
function quarto() { const s = new THREE.Scene(); s.name = 'quarto'; s.background = new THREE.Color('#9ad0f4'); const U = s.userData; U.bgThr = 0.97;
  const r = room(s, { w: 22, d: 20, front: true, wallTex: starsWall('#3aa86a', 'rgba(255,230,120,0.8)'), trim: '#f4c03a', floorTex: TEX.planks('#a8683a', [4, 4]), windows: [{ wall: 'back', x: 0, w: 4.6, h: 5.2, y: 3.0 }], doors: [{ wall: 'right', x: -5, name: 'porta', color: '#e8743a' }], hall: '#f4e0c0' }); const G = r.group; U.room = r;
  outside(s, { z: -10.4, gy: -12, mill: true, lamp: [-12, -16] });
  U.curt = curtains(G, 0, 3.0 + 2.6, -9.55, 0, 6.6, 6.4, '#e84a6a');
  FURN.bed(G, s, QH.bed.x, QH.bed.z, 0, { quilt: '#e84a3a', wood: '#8a4a2a' }); FURN.nightstand(G, s, 3.2, -8.6, 0, { wood: '#b07040' }); FURN.desk(G, s, QH.desk.x, QH.desk.z, 0, { top: '#ffd060' }); FURN.chair(G, s, QH.desk.x, QH.desk.z + 2, Math.PI, { color: '#3ab0e8' });
  FURN.rug(G, 0, 2.5, 9, 6, '#2a62d8', '#f4c03a'); FURN.shelf(G, s, -10.0, 6.0, Math.PI / 2, { seed: 21, w: 4, h: 6 }); { const tb = new THREE.Group(); G.add(tb); tb.position.set(-7.6, 0, 8.4); const b = bx(tb, 3.0, 2.0, 2.0, '#e8283a', 0, 1.0, 0, { r: 0.12 }); bx(tb, 3.1, 0.3, 2.1, '#f4c03a', 0, 2.1, 0, { r: 0.08 }); obst(s, b, 'bau'); }
  U.cal = calendar(); U.cal.scale.setScalar(0.6); U.cal.position.copy(QH.cal); U.cal.rotation.y = Math.PI / 2; G.add(U.cal);
  photoFrame(G, 5.0, 8.4, -9.62, 0, 1, 1.6, 2.0); photoFrame(G, 8.4, 8.0, -9.62, 0, 3, 1.4, 1.4);
  const day = interiorLight_(s, [0, 10.4, 1], 70); const sunIn = new THREE.DirectionalLight('#ffd8a0', 1.6); sunIn.position.set(-6, 20, -30); sunIn.target.position.set(2, 0, 2); sunIn.castShadow = true; sunIn.shadow.mapSize.set(1024, 1024); s.add(sunIn, sunIn.target);
  const hemi = new THREE.HemisphereLight('#e8f0ff', '#8a6a4a', 0.8); s.add(hemi); const nl = new THREE.PointLight('#ffb860', 0, 12, 1.6); nl.position.set(9.2, 3.8, -8.0); s.add(nl);
  U.mood = night => { U.outMood(night); day.intensity = night ? 8 : 70; sunIn.color.set(night ? '#7a9aff' : '#ffd8a0'); sunIn.intensity = night ? 0.7 : 1.6; hemi.intensity = night ? 0.4 : 0.8; hemi.color.set(night ? '#5a6ad8' : '#e8f0ff'); nl.intensity = night ? 12 : 0; s.background.set(night ? '#0e1640' : '#9ad0f4'); U.night = night; };
  U.mood(false); U.reset = () => U.mood(false); U.tick = t => { CORN_T.value = t; }; return s; }
function interiorLight_(s, pos, i) { const p = new THREE.PointLight('#fff0d8', i, 40, 1.4); p.position.set(...pos); p.castShadow = true; p.shadow.mapSize.set(1024, 1024); p.shadow.bias = -0.001; p.shadow.normalBias = 0.05; s.add(p); return p; }
// sister's room (ground floor): window on the back wall at x 3 (low sill, opens onto the porch); bed (head on the left wall) at IH.bed; door on the right wall
export const IH = { win: V(-3.6, 0, -10), bed: V(-6.2, 0, -3.8), door: V(11, 0, 4), sill: 1.6 };
function irma() { const s = new THREE.Scene(); s.name = 'irma'; s.background = new THREE.Color('#9ad0f4'); const U = s.userData; U.bgThr = 0.97;
  const r = room(s, { w: 22, d: 20, front: true, wallTex: starsWall('#ff8ac0', 'rgba(255,255,255,0.85)'), trim: '#ffffff', floorTex: TEX.planks('#b8784a', [4, 4]), windows: [{ wall: 'back', x: IH.win.x, w: 4.4, h: 5.4, y: IH.sill }], doors: [{ wall: 'right', x: -IH.door.z, name: 'porta', color: '#8a3ad8', inward: true }], hall: '#3a3a5a' }); const G = r.group; U.room = r; U.door = r.doors.porta;
  outside(s, { z: -10.4, gy: -1.0, porch: true, fence: 32, lamp: [-14, -20] });
  U.curt = curtains(G, IH.win.x, IH.sill + 2.7, -9.55, 0, 6.4, 6.4, '#8a3ad8');
  { const bd = new THREE.Group(); G.add(bd); bd.position.copy(IH.bed); bd.rotation.y = Math.PI / 2; const L = 6.6, W = 3.8; const fr = bx(bd, W, 0.9, L, '#f4f0ea', 0, 0.75, 0); bx(bd, W - 0.2, 0.55, L - 0.3, '#ffffff', 0, 1.45, 0.1, { r: 0.2 });
    const qm = mat('#ffffff', { map: starsWall('#ffd040', '#ff4a8a') }); U.quilt = bx(bd, W + 0.12, 0.3, L * 0.62, qm, 0, 1.82, L * 0.18, { r: 0.12 }); U.pillow = bx(bd, W * 0.7, 0.45, 1.1, '#ffffff', 0, 1.97, -L / 2 + 0.9, { r: 0.2 });
    const hb = bx(bd, W + 0.5, 3.8, 0.45, '#ff6aa8', 0, 1.9, -L / 2, { r: 0.15 }); bx(bd, W + 0.5, 1.7, 0.4, '#ff6aa8', 0, 0.85, L / 2, { r: 0.12 }); obst(s, fr, 'cama'); obst(s, hb, 'cabeceira'); U.bed = bd; U.bedTop = 2.0; }
  FURN.nightstand(G, s, -9.6, -8.3, 0, { wood: '#f4f0ea', shade: '#ffb0d8' }); FURN.rug(G, 2, 3, 8, 5, '#3ab0e8', '#ffffff'); FURN.shelf(G, s, 9.6, -6.5, -Math.PI / 2, { seed: 5, w: 4, h: 6, wood: '#f4f0ea' });
  { const dh = new THREE.Group(); G.add(dh); dh.position.set(6.5, 0, 7.6); for (let k = 0; k < 5; k++) { const t = new THREE.Mesh(new THREE.SphereGeometry(0.6 + (k % 2) * 0.15, 16, 12), mat(['#c8864a', '#ffffff', '#ff9ac8', '#8ad0ff', '#f4d03a'][k])); t.position.set(-1.6 + k * 0.8, 0.6, (k % 2) * 0.4); dh.add(t); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), t.material); hd.position.set(-1.6 + k * 0.8, 1.4, (k % 2) * 0.4); dh.add(hd); } }
  photoFrame(G, -4, 8.4, -9.62, 0, 2, 1.6, 2.0);
  const top = interiorLight_(s, [0, 10.4, 2], 60); const sunIn = new THREE.DirectionalLight('#ffd8a0', 1.4); sunIn.position.set(10, 22, -30); sunIn.target.position.set(0, 0, 0); sunIn.castShadow = true; sunIn.shadow.mapSize.set(1024, 1024); s.add(sunIn, sunIn.target);
  const hemi = new THREE.HemisphereLight('#ffe8f4', '#8a6a5a', 0.8); s.add(hemi); const nl = new THREE.PointLight('#ff9ac8', 0, 12, 1.6); nl.position.set(-9.2, 3.8, -7.4); s.add(nl);
  U.straw = new THREE.Group(); G.add(U.straw);
  U.mood = night => { U.outMood(night); top.intensity = night ? 6 : 60; sunIn.color.set(night ? '#7a9aff' : '#ffd8a0'); sunIn.intensity = night ? 0.8 : 1.4; hemi.intensity = night ? 0.45 : 0.8; hemi.color.set(night ? '#5a6ad8' : '#ffe8f4'); nl.intensity = night ? 14 : 0; s.background.set(night ? '#0e1640' : '#9ad0f4'); U.night = night; };
  U.mood(false); U.reset = () => { U.mood(false); U.door.set(0); }; U.tick = t => { CORN_T.value = t; }; return s; }
// corridor at night: x -6..6, z -20..20. Sister's door on the LEFT wall at z -10 (opens into her room); window at the far end (back wall, x 0) to the yard; his door on the right wall z 12
export const CH = { sisDoor: V(-6, 0, -10), win: V(0, 0, -20), hisDoor: V(6, 0, 12) };
function corr() { const s = new THREE.Scene(); s.name = 'corredor'; s.background = new THREE.Color('#0e1640'); const U = s.userData; U.bgThr = 0.97;
  const wt = canvasTex(256, 256, (q, w, h) => { q.fillStyle = '#2a7a9a'; q.fillRect(0, 0, w, h); q.fillStyle = '#3490b0'; for (let x = 0; x < w; x += 32) q.fillRect(x, 0, 12, h); }, [6, 3]);
  const r = room(s, { w: 12, d: 40, front: true, wallTex: wt, trim: '#f4c03a', floorTex: TEX.planks('#9a5a32', [2, 8]), windows: [{ wall: 'back', x: 0, w: 4.4, h: 5.2, y: 2.8 }], doors: [{ wall: 'left', x: -CH.sisDoor.z, name: 'irma', color: '#8a3ad8', inward: true }, { wall: 'right', x: CH.hisDoor.z, name: 'dele', color: '#e8743a' }], hall: '#2a2a48', lampZ: 0 }); const G = r.group; U.room = r; U.sisDoor = r.doors.irma;
  outside(s, { z: -20.4, gy: -1.0, fence: 34, lamp: [-8, -14] }); U.outMood(true);
  FURN.rug(G, 0, 0, 4.4, 30, '#c83a3a', '#f4c03a'); for (const [z, k] of [[4, 0], [-2, 2], [-14, 3]]) photoFrame(G, 5.62, 7.6, z, -Math.PI / 2, k, 1.6, 2.0); photoFrame(G, -5.62, 7.4, 6, Math.PI / 2, 1, 1.6, 2.0);
  { const tb = new THREE.Group(); G.add(tb); tb.position.set(4.6, 0, -4); const b = bx(tb, 1.6, 2.6, 3.0, '#8a4a2a', 0, 1.3, 0, { r: 0.06 }); obst(s, b, 'aparador'); const lmp = floorLamp(true); lmp.scale.setScalar(0.5); lmp.position.set(0, 2.6, 0.6); tb.add(lmp); }
  const moonL = new THREE.DirectionalLight('#8ab0ff', 1.0); moonL.position.set(4, 14, -60); moonL.target.position.set(0, 0, -6); moonL.castShadow = true; moonL.shadow.mapSize.set(1024, 1024); s.add(moonL, moonL.target);
  const hemi = new THREE.HemisphereLight('#5a6ad8', '#2a2030', 0.7); s.add(hemi); const nl = new THREE.PointLight('#ffb070', 22, 14, 1.6); nl.position.set(4.0, 4.4, -3.4); s.add(nl); U.nl = nl;
  const sisL = new THREE.PointLight('#ff9ac8', 12, 12, 1.6); sisL.position.set(-9.5, 6, -10); s.add(sisL); U.sisL = sisL;
  U.reset = () => { U.sisDoor.set(0); }; U.tick = t => { CORN_T.value = t; }; return s; }
// neighbour's living room: x -12..12, z -10..10; sofa on the back wall (faces +z) at SL.sofa; armchair; tv on the right; window left
export const SL = { sofa: V(0, 0, -7.4), chair: V(-6.6, 0, -1.2), tv: V(9.2, 0, 0) };
function sala() { const s = new THREE.Scene(); s.name = 'sala'; s.background = new THREE.Color('#9ad0f4'); const U = s.userData; U.bgThr = 0.97;
  const r = room(s, { w: 24, d: 20, front: true, wallTex: TEX.stripes('#f4b84a', '#f8c860', [6, 1]), trim: '#2a62d8', floorTex: TEX.planks('#9a5a32', [4, 4]), windows: [{ wall: 'left', x: 2, w: 4, h: 4.6 }], doors: [{ wall: 'right', x: 5, name: 'porta', color: '#2a8a5a' }] }); const G = r.group; U.room = r;
  outside(s, { z: -10.4, gy: 0, fence: 40 }); U.out.rotation.y = -Math.PI / 2; U.out.position.x = -1.6;
  FURN.sofa(G, s, SL.sofa.x, SL.sofa.z, 0, { color: '#2a8ad8', w: 8 }); FURN.rug(G, 0, -1.6, 10, 6, '#e84a3a', '#f4d03a');
  { const ac = new THREE.Group(); G.add(ac); ac.position.copy(SL.chair); ac.rotation.y = 0.9; const c = '#c83a6a'; bx(ac, 3.0, 1.0, 2.6, c, 0, 0.6, 0, { r: 0.25 }); bx(ac, 3.0, 2.6, 0.7, c, 0, 1.7, -1.0, { r: 0.3 }); for (const sx of [-1, 1]) bx(ac, 0.6, 1.6, 2.6, c, sx * 1.4, 1.1, 0, { r: 0.25 }); obst(s, ac, 'poltrona'); }
  { const ct = new THREE.Group(); G.add(ct); ct.position.set(0.4, 0, -2.6); const t_ = bx(ct, 4.0, 0.25, 2.0, '#8a4a2a', 0, 1.3, 0, { r: 0.08 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(ct, 0.2, 1.2, 0.2, '#6a3a1a', sx * 1.7, 0.6, sz * 0.8, { r: 0 }); obst(s, t_, 'mesinha'); const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.22, 0.5, 16), mat('#ffffff')); mug.position.set(1.2, 1.68, 0.2); ct.add(mug); }
  FURN.tv(G, SL.tv.x, SL.tv.z, -Math.PI / 2); FURN.shelf(G, s, -9.0, -9.2, 0, { seed: 9, w: 4, h: 7 }); FURN.wallClock(G, 6.0, 8.6, -9.62, 0, { h: 7, m: 40 }); photoFrame(G, -3, 8.2, -9.62, 0, 0, 2.0, 1.6); photoFrame(G, 2.4, 8.2, -9.62, 0, 2, 1.6, 1.6);
  { const pp = pottedPlant(4.2, '#3ab04a', '#e8743a'); pp.position.set(10.2, 0, -8.4); G.add(pp); const fl = floorLamp(true); fl.position.set(-5.2, 0, -8.6); G.add(fl); }
  interiorLight_(s, [0, 10.4, 1], 80); const sunIn = new THREE.DirectionalLight('#ffd8a0', 1.5); sunIn.position.set(-40, 22, 4); sunIn.target.position.set(0, 0, 0); sunIn.castShadow = true; sunIn.shadow.mapSize.set(1024, 1024); s.add(sunIn, sunIn.target); s.add(new THREE.HemisphereLight('#fff0e0', '#8a6a4a', 0.8));
  U.outMood(false); U.tick = t => { CORN_T.value = t; }; return s; }
function aula() { const s = classroom(); s.name = 'aula'; const U = s.userData; U.board.set(['AULA DE', 'OLHAR SEM PISCAR']);
  // big wall timer (digital) above the board
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 192; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const q = cv.getContext('2d');
  const tm = new THREE.Group(); s.add(tm); tm.position.set(-1, 10.3, -11.5); bx(tm, 5.6, 2.2, 0.4, '#1a1a22', 0, 0, 0, { r: 0.12 }); const pl = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 1.8), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); pl.position.z = 0.22; tm.add(pl);
  U.timer = sec => { const k = Math.max(0, Math.floor(sec)); const str = `${String(Math.floor(k / 60)).padStart(2, '0')}:${String(k % 60).padStart(2, '0')}`; if (U._tk === str) return; U._tk = str; q.fillStyle = '#0a0a10'; q.fillRect(0, 0, 512, 192); q.fillStyle = '#ff4a3a'; q.font = `900 140px ${WORLD_FONT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(str, 256, 100); tx.needsUpdate = true; }; U.timer(0);
  return s; }
export function buildSets21() { return { farm: farm(), quarto: quarto(), irma: irma(), corr: corr(), sala: sala(), aula: aula() }; }
