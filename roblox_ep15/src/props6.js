// EP06 "Bicho na cidade" — the PROMISE creatures + props. Every creature is solid 3D plastic (Roblox-toy look, clearcoat), faces are
// DecalGeometry projected on the head mesh (never a loose plane). Sizes are given at scale 1 and the shots scale them.
//  dog(): the grey puppy that grows (puppy → sofa → car → elephant → whole street). d.pose({...}) each frame.
//  elephant(text): campaign promise elephant with a saddle banner. miniDragon(): liar's dragon. pigeon(): carrier pigeon with mail pouch.
import * as THREE from 'three';
import { DecalGeometry } from 'three/addons/geometries/DecalGeometry.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { mat, bx, obst, canvasTex, textTex, SC, WORLD_FONT, TEX } from './kit.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const toon = (col, o = {}) => new THREE.MeshPhysicalMaterial({ color: col, roughness: o.rough ?? 0.42, clearcoat: o.cc ?? 0.35, clearcoatRoughness: 0.35, metalness: o.metal ?? 0, emissive: o.em || '#000000', emissiveIntensity: o.ei ?? 1 });
const M = (p, geo, m, x = 0, y = 0, z = 0) => { const me = new THREE.Mesh(geo, typeof m === 'string' ? toon(m) : m); me.position.set(x, y, z); me.castShadow = me.receiveShadow = true; p.add(me); return me; };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
// projects a canvas decal onto `mesh` (built at the identity pose) and parents it to `holder` so it follows the head
function faceDecal(root, holder, mesh, pos, size, draw, res = 256) { root.updateMatrixWorld(true); const c = document.createElement('canvas'); c.width = c.height = res; const g = c.getContext('2d'); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const geo = new DecalGeometry(mesh, holder.localToWorld(pos.clone()), new THREE.Euler(0, 0, 0), size); geo.applyMatrix4(holder.matrixWorld.clone().invert());
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, roughness: 0.35 })); m.renderOrder = 2; holder.add(m);
  const api = { mesh: m, set(...a) { g.clearRect(0, 0, res, res); draw(g, res, ...a); tex.needsUpdate = true; } }; return api; }
// ======================= THE DOG (grey puppy) =======================
// scale 1 = puppy (head top ≈ 1.75). pose: { lie, sit, yaw, pitch, tail, sigh, walk (phase rad), amp, ears, eyes: normal|sad|closed|happy|teary|look, tongue }
export function dog(o = {}) { const g = new THREE.Group(); g.name = o.name || 'cachorro'; const C0 = o.col || '#a2a8b2', CL = o.light || '#eceef2', CE = o.ear || '#737a86';
  const body = new THREE.Group(); g.add(body); body.position.set(0, 0.95, 0);
  const torso = M(body, new THREE.CapsuleGeometry(0.42, 0.62, 10, 22), C0); torso.rotation.x = Math.PI / 2; torso.scale.set(1, 1, 0.94);
  const belly = M(body, new THREE.SphereGeometry(0.36, 20, 14), CL, 0, -0.08, 0.42); belly.scale.set(0.95, 1.0, 0.8);
  const hp = new THREE.Group(); body.add(hp); hp.position.set(0, 0.36, 0.56); // neck pivot
  const head = M(hp, new THREE.SphereGeometry(0.5, 28, 20), C0, 0, 0.18, 0.12); head.scale.set(1.06, 0.96, 1.0);
  const muz = M(hp, new THREE.SphereGeometry(0.27, 22, 16), CL, 0, 0.02, 0.5); muz.scale.set(1.08, 0.78, 1.0);
  const nose = M(hp, new THREE.SphereGeometry(0.095, 16, 12), toon('#18181c', { rough: 0.2, cc: 1 }), 0, 0.11, 0.76); nose.scale.set(1.2, 0.85, 0.9);
  const tongue = M(hp, new THREE.CapsuleGeometry(0.07, 0.12, 4, 10), '#ff6a8a', 0, -0.17, 0.62); tongue.rotation.x = 0.5; tongue.scale.set(1.3, 1, 0.5);
  const ears = []; for (const s of [-1, 1]) { const ep = new THREE.Group(); hp.add(ep); ep.position.set(s * 0.4, 0.5, 0.06); const e = M(ep, new THREE.CapsuleGeometry(0.15, 0.34, 6, 12), CE, s * 0.06, -0.26, 0); e.scale.set(1, 1, 0.42); e.rotation.z = s * 0.15; ears.push(ep); }
  const legs = []; for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const lp = new THREE.Group(); body.add(lp); lp.position.set(sx * 0.25, -0.2, sz * 0.36); M(lp, new THREE.CapsuleGeometry(0.135, 0.42, 6, 12), C0, 0, -0.33, 0); M(lp, new THREE.SphereGeometry(0.16, 14, 10), CL, 0, -0.62, 0.05).scale.set(1, 0.7, 1.2); lp.userData.front = sz > 0; lp.userData.side = sx; legs.push(lp); }
  const tp = new THREE.Group(); body.add(tp); tp.position.set(0, 0.2, -0.66); const tail = M(tp, new THREE.CapsuleGeometry(0.075, 0.34, 6, 10), C0, 0, 0.2, 0); const tipT = M(tp, new THREE.SphereGeometry(0.085, 10, 8), CL, 0, 0.4, 0);
  const face = faceDecal(g, hp, head, V(0, 0.27, 0.6), V(0.9, 0.62, 0.6), (q, R, e) => { const L = R / 256; q.save(); q.scale(L, L);
    const eye = (x, ky = 1) => { q.fillStyle = '#16161c'; q.beginPath(); q.ellipse(x, 134, 27, 33 * ky, 0, 0, 7); q.fill(); q.fillStyle = '#ffffff'; q.beginPath(); q.ellipse(x - 9, 122, 10, 12, 0, 0, 7); q.fill(); q.beginPath(); q.arc(x + 9, 150, 5, 0, 7); q.fill(); };
    if (e === 'closed') { q.strokeStyle = '#16161c'; q.lineWidth = 9; q.lineCap = 'round'; for (const s of [-1, 1]) { q.beginPath(); q.arc(128 + s * 56, 128, 22, 0.15 * Math.PI, 0.85 * Math.PI); q.stroke(); } }
    else if (e === 'happy') { q.strokeStyle = '#16161c'; q.lineWidth = 10; q.lineCap = 'round'; for (const s of [-1, 1]) { q.beginPath(); q.arc(128 + s * 56, 146, 24, 1.15 * Math.PI, 1.85 * Math.PI); q.stroke(); } }
    else { for (const s of [-1, 1]) eye(128 + s * 56, e === 'look' ? 1.05 : 1); }
    if (e === 'sad' || e === 'teary') { q.strokeStyle = '#3a3e48'; q.lineWidth = 9; q.lineCap = 'round'; for (const s of [-1, 1]) { q.beginPath(); q.moveTo(128 + s * 30, 82); q.lineTo(128 + s * 80, 96); q.stroke(); } }
    if (e === 'teary') { q.fillStyle = 'rgba(90,180,255,0.95)'; for (const s of [-1, 1]) { q.beginPath(); q.ellipse(128 + s * 64, 176, 9, 14, 0, 0, 7); q.fill(); } q.fillStyle = 'rgba(160,215,255,0.9)'; for (const s of [-1, 1]) { q.beginPath(); q.ellipse(128 + s * 50, 160, 13, 9, 0, 0, 7); q.fill(); } }
    q.restore(); });
  face.set('normal'); let curEyes = 'normal';
  g.parts = { body, torso, hp, head, ears, legs, tp, tongue, face };
  g.headWorld = () => { g.updateMatrixWorld(true); return head.getWorldPosition(V(0, 0, 0)); };
  g.noseWorld = () => { g.updateMatrixWorld(true); return nose.getWorldPosition(V(0, 0, 0)); };
  g.pose = (p = {}) => { const lie = p.lie || 0, sit = p.sit || 0, amp = p.amp ?? 0, ph = p.walk || 0, sigh = p.sigh || 0;
    body.position.set(0, 0.95 - 0.5 * lie - 0.12 * sit + 0.05 * amp * Math.abs(Math.sin(ph)), 0); body.rotation.set(-0.42 * sit, 0, 0);
    const inflate = 1 + 0.1 * sigh; torso.scale.set(inflate, inflate, 0.94 * (1 + 0.04 * sigh)); belly.scale.set(0.95 * inflate, inflate, 0.8 * inflate);
    for (const l of legs) { const f = l.userData.front, s = l.userData.side; const sw = Math.sin(ph + (f ? 0 : Math.PI) + (s > 0 ? Math.PI : 0)) * 0.6 * amp;
      l.rotation.set(sw + (f ? -1.5 : 1.45) * lie + (f ? 0.42 : 1.3) * sit, 0, s * 0.18 * lie); l.position.y = -0.2 + (f ? 0 : 0.05) * sit; }
    hp.rotation.set((p.pitch || 0) - 0.1 * lie * (1 - sigh) + 0.4 * sit * 0 - 0.18 * sigh, p.yaw || 0, p.roll || 0); hp.position.y = 0.36 - 0.12 * lie + 0.42 * sit * 0.6;
    for (const [i, e] of ears.entries()) e.rotation.z = (i ? -1 : 1) * (p.ears ?? 0) * 0.5 + 0.06 * Math.sin((p.t || 0) * 2 + i);
    tp.rotation.set(-0.5 + 0.4 * lie, Math.sin((p.t || 0) * 14) * 0.55 * (p.tail || 0), 0); tongue.visible = !!p.tongue;
    const e = p.eyes || 'normal'; if (e !== curEyes) { face.set(e); curEyes = e; } };
  g.pose({}); return g; }
// ======================= ELEPHANT (campaign promise) =======================
export function elephant(text = 'PRAÇA', o = {}) { const g = new THREE.Group(); g.name = 'elefante'; const C0 = o.col || '#8e9cc0', CD = '#7584ac', CI = '#f6c8d8';
  const body = new THREE.Group(); g.add(body); const tor = M(body, new THREE.SphereGeometry(2.2, 32, 24), C0, 0, 3.5, 0); tor.scale.set(1, 0.95, 1.32);
  const head = new THREE.Group(); body.add(head); head.position.set(0, 4.3, 2.75); const hm = M(head, new THREE.SphereGeometry(1.45, 30, 22), C0); hm.scale.set(1.05, 1.0, 0.95);
  for (const s of [-1, 1]) { const ear = M(head, new THREE.SphereGeometry(1.35, 24, 16), CD, s * 1.35, 0.1, -0.35); ear.scale.set(0.16, 1.0, 0.85); ear.rotation.y = s * 0.5; const inner = M(head, new THREE.SphereGeometry(1.0, 20, 14), CI, s * 1.43, 0.05, -0.2); inner.scale.set(0.1, 0.9, 0.7); inner.rotation.y = s * 0.5;
    const tk = M(head, new THREE.ConeGeometry(0.17, 1.0, 12), '#fff8ea', s * 0.55, -0.85, 1.05); tk.rotation.x = Math.PI / 2 + 0.5; }
  const trunk = []; let par = head; let r = 0.48; for (let i = 0; i < 6; i++) { const p = new THREE.Group(); par.add(p); p.position.set(0, i ? -0.48 : -0.2, i ? 0 : 1.15); M(p, new THREE.CylinderGeometry(r * 0.92, r, 0.56, 16), C0, 0, -0.24, 0); trunk.push(p); par = p; r *= 0.86; }
  const fd = faceDecal(g, head, hm, V(0, 0.35, 1.3), V(2.0, 0.9, 0.9), (q, R) => { q.fillStyle = '#16161c'; for (const s of [-1, 1]) { q.beginPath(); q.ellipse(128 + s * 64, 132, 15, 19, 0, 0, 7); q.fill(); } q.fillStyle = '#fff'; for (const s of [-1, 1]) { q.beginPath(); q.arc(128 + s * 64 - 5, 125, 5, 0, 7); q.fill(); } }); fd.set();
  const legs = []; for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const lp = new THREE.Group(); body.add(lp); lp.position.set(sx * 1.25, 2.6, sz * 1.5); M(lp, new THREE.CylinderGeometry(0.62, 0.66, 2.6, 18), C0, 0, -1.3, 0); M(lp, new THREE.CylinderGeometry(0.7, 0.7, 0.2, 18), '#e8e2d4', 0, -2.52, 0); lp.userData.s = sx * sz; legs.push(lp); }
  const tl = new THREE.Group(); body.add(tl); tl.position.set(0, 4.2, -2.85); M(tl, new THREE.CylinderGeometry(0.07, 0.1, 1.3, 8), C0, 0, -0.6, 0).rotation.x = 0.3;
  // saddle blanket + side banners with the campaign promise (world-object text, Montserrat)
  const ring = M(body, new THREE.TorusGeometry(2.24, 0.12, 10, 40), '#f4c03a', 0, 3.5, 0); ring.rotation.y = Math.PI / 2;
  const col = o.banner || '#d8283a'; const tt = textTex([text], { bg: col, color: '#ffffff', w: 512, h: 256, size: 0.5 });
  for (const s of [-1, 1]) { const pnl = new THREE.Group(); body.add(pnl); pnl.position.set(s * 2.27, 3.55, 0); pnl.rotation.y = s * Math.PI / 2; bx(pnl, 2.7, 1.5, 0.08, '#f4c03a', 0, 0, 0, { r: 0.04 }); const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.3), new THREE.MeshStandardMaterial({ map: tt, roughness: 0.8 })); pl.position.z = 0.05; pnl.add(pl); }
  g.parts = { body, head, trunk, legs };
  g.pose = (p = {}) => { const t = p.t || 0, ph = p.walk || 0, amp = p.amp || 0; body.position.y = 0.08 * amp * Math.abs(Math.sin(ph)); body.rotation.z = 0.03 * amp * Math.sin(ph);
    for (const l of legs) l.rotation.x = 0.35 * amp * Math.sin(ph + (l.userData.s > 0 ? 0 : Math.PI)); head.rotation.set((p.pitch || 0) + 0.04 * Math.sin(t * 1.5), p.yaw || 0, 0);
    trunk.forEach((s, i) => { s.rotation.x = (p.trunkUp || 0) * -0.45 + 0.12 * Math.sin(t * 2.2 - i * 0.6) + 0.05; s.rotation.z = 0.08 * Math.sin(t * 1.7 - i * 0.5); }); tl.rotation.z = 0.3 * Math.sin(t * 3); };
  g.pose({}); return g; }
// ======================= MINI DRAGON (the liar's) =======================
export function miniDragon(col = '#3ab04a', o = {}) { const g = new THREE.Group(); g.name = 'dragaozinho'; const C0 = col, CL = o.light || '#c8f08a', SP = o.spike || '#f0a030';
  const body = M(g, new THREE.SphereGeometry(0.55, 22, 16), C0, 0, 0.62, 0); body.scale.set(0.95, 0.9, 1.15); M(g, new THREE.SphereGeometry(0.4, 18, 12), CL, 0, 0.55, 0.3).scale.set(0.9, 0.95, 0.7);
  const hp = new THREE.Group(); g.add(hp); hp.position.set(0, 1.05, 0.45); const head = M(hp, new THREE.SphereGeometry(0.4, 22, 16), C0, 0, 0.1, 0.1); head.scale.set(1.05, 0.95, 1.0); const sn = M(hp, new THREE.SphereGeometry(0.24, 16, 12), CL, 0, -0.02, 0.42); sn.scale.set(1.15, 0.7, 0.9);
  for (const s of [-1, 1]) { const h = M(hp, new THREE.ConeGeometry(0.08, 0.3, 8), SP, s * 0.2, 0.45, 0.0); h.rotation.z = -s * 0.35; h.rotation.x = -0.3; M(hp, new THREE.SphereGeometry(0.035, 8, 6), '#2a4a1a', s * 0.09, 0.02, 0.62); }
  const fd = faceDecal(g, hp, head, V(0, 0.2, 0.5), V(0.7, 0.4, 0.5), (q, R, e) => { for (const s of [-1, 1]) { q.fillStyle = '#ffffff'; q.beginPath(); q.ellipse(128 + s * 54, 128, 30, 36, 0, 0, 7); q.fill(); q.fillStyle = '#16161c'; q.beginPath(); q.ellipse(128 + s * 54 + (e === 'side' ? 12 * s : 0), 134, 17, 24, 0, 0, 7); q.fill(); q.fillStyle = '#fff'; q.beginPath(); q.arc(128 + s * 54 - 6, 124, 6, 0, 7); q.fill(); }
    if (e === 'smug') { q.strokeStyle = '#1a3a10'; q.lineWidth = 10; q.lineCap = 'round'; for (const s of [-1, 1]) { q.beginPath(); q.moveTo(128 + s * 26, 84 + (s > 0 ? 8 : 0)); q.lineTo(128 + s * 84, 92 - (s > 0 ? 6 : 0)); q.stroke(); } } }); fd.set(o.eyes || 'normal');
  for (const s of [-1, 1]) { const w = M(g, new THREE.ConeGeometry(0.42, 0.8, 3), toon(o.wing || '#2a8a3a'), s * 0.55, 1.0, -0.15); w.rotation.set(0, 0, -s * (Math.PI / 2 - 0.5)); w.scale.set(1, 1, 0.18); }
  for (let k = 0; k < 3; k++) { const c = M(g, new THREE.ConeGeometry(0.09, 0.22, 8), SP, 0, 1.12 - k * 0.12, -0.2 - k * 0.22); c.rotation.x = -0.4 - k * 0.3; }
  const tail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0.45, -0.5), V(0.1, 0.25, -0.95), V(0.45, 0.15, -1.15)]), 16, 0.12, 10), toon(C0)); tail.castShadow = true; g.add(tail);
  for (const s of [-1, 1]) for (const z of [0.25, -0.3]) M(g, new THREE.CapsuleGeometry(0.1, 0.12, 4, 8), C0, s * 0.32, 0.14, z);
  g.parts = { hp, body }; g.pose = (p = {}) => { const t = p.t || 0, ph = p.seed || 0; body.scale.set(0.95 + 0.03 * Math.sin(t * 2.4 + ph), 0.9 + 0.03 * Math.sin(t * 2.4 + ph), 1.15); hp.rotation.set((p.pitch || 0) + 0.06 * Math.sin(t * 1.8 + ph), (p.yaw || 0) + 0.18 * Math.sin(t * 1.1 + ph * 2), 0); }; return g; }
// ======================= CARRIER PIGEON (with mail pouch) =======================
export function pigeon() { const g = new THREE.Group(); g.name = 'pombo'; const C0 = '#9aa6c0', CD = '#6a7898';
  const body = M(g, new THREE.SphereGeometry(0.26, 20, 14), C0, 0, 0.3, 0); body.scale.set(0.95, 0.9, 1.35); const chest = M(g, new THREE.SphereGeometry(0.2, 16, 12), toon('#8a7ab8', { metal: 0.3 }), 0, 0.38, 0.2); chest.scale.set(1, 1, 0.8);
  const hp = new THREE.Group(); g.add(hp); hp.position.set(0, 0.58, 0.22); M(hp, new THREE.SphereGeometry(0.15, 16, 12), C0); M(hp, new THREE.TorusGeometry(0.12, 0.05, 8, 18), toon('#3ab08a', { metal: 0.4 }), 0, -0.1, -0.02).rotation.x = Math.PI / 2 - 0.3;
  const bk = M(hp, new THREE.ConeGeometry(0.045, 0.16, 8), '#f0a040', 0, -0.02, 0.18); bk.rotation.x = Math.PI / 2; for (const s of [-1, 1]) { M(hp, new THREE.SphereGeometry(0.04, 10, 8), '#f08a2a', s * 0.11, 0.04, 0.08); M(hp, new THREE.SphereGeometry(0.022, 8, 6), '#111', s * 0.135, 0.045, 0.1); }
  const wings = []; for (const s of [-1, 1]) { const wp = new THREE.Group(); g.add(wp); wp.position.set(s * 0.2, 0.42, 0.05); const w = M(wp, new THREE.SphereGeometry(0.22, 14, 10), CD, s * 0.04, -0.06, -0.12); w.scale.set(0.3, 0.55, 1.2); for (const b of [0, 1]) M(wp, new THREE.BoxGeometry(0.02, 0.05, 0.2), '#2a2a34', s * 0.11, -0.04 - b * 0.08, -0.15).rotation.x = 0.1; wings.push(wp); }
  const tl = M(g, new THREE.BoxGeometry(0.24, 0.05, 0.32), CD, 0, 0.26, -0.42); tl.rotation.x = 0.25; for (const s of [-1, 1]) M(g, new THREE.CylinderGeometry(0.02, 0.02, 0.16, 6), '#ff8a9a', s * 0.08, 0.06, 0.02);
  const pouch = bx(g, 0.2, 0.18, 0.1, '#8a5a2a', 0.0, 0.2, 0.3, { r: 0.03 }); const flap = bx(g, 0.21, 0.07, 0.11, '#6a3a1a', 0, 0.28, 0.31, { r: 0.02 }); const letter = bx(g, 0.14, 0.1, 0.02, '#fff6e0', 0.02, 0.33, 0.3, { r: 0 }); letter.rotation.z = 0.2;
  g.pose = (p = {}) => { const t = p.t || 0; hp.position.z = 0.22 + 0.05 * Math.max(0, Math.sin(t * 6)); hp.rotation.y = (p.yaw || 0) + 0.25 * Math.sin(t * 1.3); wings.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * (p.flap || 0) * (0.6 + 0.6 * Math.sin(t * 30))); }; g.pose({}); return g; }
// ======================= hand/ground props =======================
export function bowl(col = '#2a8ad8', fill = 'water') { const g = new THREE.Group(); g.name = 'tigela'; const b = M(g, new THREE.CylinderGeometry(0.45, 0.34, 0.24, 26, 1, true), toon(col, {}), 0, 0.12, 0); b.material.side = THREE.DoubleSide; M(g, new THREE.CircleGeometry(0.34, 26), col, 0, 0.01, 0).rotation.x = -Math.PI / 2; M(g, new THREE.TorusGeometry(0.44, 0.04, 8, 30), col, 0, 0.24, 0).rotation.x = Math.PI / 2;
  if (fill === 'water') { const w = M(g, new THREE.CircleGeometry(0.4, 26), new THREE.MeshPhysicalMaterial({ color: '#7ad0ff', roughness: 0.05, transmission: 0, clearcoat: 1, transparent: true, opacity: 0.85 }), 0, 0.17, 0); w.rotation.x = -Math.PI / 2; }
  else for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.28 * Math.sqrt((i + 0.5) / 26); M(g, new THREE.SphereGeometry(0.07, 8, 6), ['#a8603a', '#c8803a', '#8a4a2a'][i % 3], Math.cos(a) * r, 0.18 + 0.03 * (i % 3), Math.sin(a) * r); }
  return g; }
export function ball() { const g = new THREE.Group(); g.name = 'bola'; const t = canvasTex(256, 128, (q, w, h) => { q.fillStyle = '#e8283a'; q.fillRect(0, 0, w, h); q.fillStyle = '#ffffff'; q.fillRect(0, h * 0.42, w, h * 0.16); q.fillStyle = '#f4c03a'; for (let i = 0; i < 4; i++) { q.beginPath(); q.arc(w * (i + 0.5) / 4, h * 0.22, 12, 0, 7); q.fill(); } });
  M(g, new THREE.SphereGeometry(0.32, 24, 18), new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.35, clearcoat: 0.6 })); return g; }
export function bone() { const g = new THREE.Group(); g.name = 'osso'; const m = toon('#ff7ab0'); M(g, new THREE.CapsuleGeometry(0.11, 0.62, 6, 12), m).rotation.z = Math.PI / 2; for (const s of [-1, 1]) for (const k of [-1, 1]) M(g, new THREE.SphereGeometry(0.14, 14, 10), m, s * 0.42, k * 0.09, 0); return g; }
export function phone(col = '#2a2a34') { const g = new THREE.Group(); g.name = 'celular'; bx(g, 0.36, 0.66, 0.06, col, 0, 0, 0, { r: 0.04 }); const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.56), mat('#5ab0ff', { em: '#3a90e8', ei: 0.6 })); sc.position.z = 0.032; g.add(sc); return g; }
// old corded handset (grandma)
export function handset() { const g = new THREE.Group(); g.name = 'fone'; const m = toon('#e8283a'); M(g, new THREE.CapsuleGeometry(0.09, 0.62, 6, 10), m).rotation.z = 0; for (const s of [-1, 1]) { const c = M(g, new THREE.CylinderGeometry(0.15, 0.13, 0.14, 16), m, 0.08, s * 0.38, 0); c.rotation.z = Math.PI / 2; } return g; }
export function controller() { const g = new THREE.Group(); g.name = 'controle'; bx(g, 0.62, 0.1, 0.32, '#2a2a34', 0, 0, 0, { r: 0.05 }); for (const s of [-1, 1]) M(g, new THREE.SphereGeometry(0.15, 12, 10), '#2a2a34', s * 0.27, -0.02, -0.1); for (const [x, c] of [[0.17, '#e8283a'], [0.24, '#3ab04a']]) M(g, new THREE.CylinderGeometry(0.03, 0.03, 0.03, 8), c, x, 0.06, 0.04); return g; }
export function examPaper() { const g = new THREE.Group(); g.name = 'prova'; const t = canvasTex(256, 340, (q, w, h) => { q.fillStyle = '#ffffff'; q.fillRect(0, 0, w, h); q.fillStyle = '#e8283a'; q.font = `900 56px ${WORLD_FONT}`; q.textAlign = 'center'; q.fillText('PROVA', w / 2, 66); q.fillStyle = '#9ab0d8'; for (let y = 100; y < h - 20; y += 26) q.fillRect(20, y, w - 40, 3); q.fillStyle = '#2a2a34'; q.font = `900 22px ${WORLD_FONT}`; for (let i = 0; i < 5; i++) q.fillText(`${i + 1}) ______`, 90, 122 + i * 46); });
  const p = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.01, 1.32), [mat('#fff'), mat('#fff'), new THREE.MeshStandardMaterial({ map: t }), mat('#fff'), mat('#fff'), mat('#fff')]); p.castShadow = p.receiveShadow = true; g.add(p); return g; }
// chef toque (baker): sits on the head like a hat (head space)
export function chefHat(head) { const g = new THREE.Group(); head.add(g); g.position.set(0, 1.05, 0); const m = toon('#ffffff', { rough: 0.7, cc: 0.1 }); M(g, new THREE.CylinderGeometry(0.66, 0.66, 0.42, 30), m, 0, 0.1, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; M(g, new THREE.SphereGeometry(0.38, 16, 12), m, Math.cos(a) * 0.36, 0.62, Math.sin(a) * 0.36); } M(g, new THREE.SphereGeometry(0.45, 16, 12), m, 0, 0.78, 0); return g; }
// apron on the torso front (flour stains = canvas) — sits 0.04 in front of the torso surface
export function apron(c, o = {}) { const t = canvasTex(256, 320, (q, w, h) => { q.fillStyle = o.col || '#ff9ac0'; q.fillRect(0, 0, w, h); q.fillStyle = o.dot || 'rgba(255,255,255,0.75)'; for (let y = 14; y < h; y += 34) for (let x = (y / 34) % 2 ? 30 : 13; x < w; x += 34) { q.beginPath(); q.arc(x, y, 6, 0, 7); q.fill(); }
    q.fillStyle = o.pocket || 'rgba(0,0,0,0.12)'; q.beginPath(); q.roundRect(w * 0.3, h * 0.56, w * 0.4, h * 0.2, 14); q.fill();
    if (o.flour) { for (let i = 0; i < 60; i++) { const x = w * (0.15 + 0.7 * ((i * 0.618) % 1)), y = h * (0.3 + 0.6 * ((i * 0.377) % 1)); q.fillStyle = `rgba(255,255,255,${0.35 + 0.45 * ((i * 0.13) % 1)})`; q.beginPath(); q.ellipse(x, y, 7 + (i % 5) * 5, 5 + (i % 3) * 4, i, 0, 7); q.fill(); } } });
  const box = new THREE.Box3().setFromObject(c.torsoMesh); const sz = box.getSize(V(0, 0, 0)); const inv = new THREE.Matrix4().copy(c.torsoMesh.parent.matrixWorld).invert(); const ctr = box.getCenter(V(0, 0, 0)).applyMatrix4(inv);
  const fz = V(0, 0, box.max.z).applyMatrix4(inv).z; const sh = new THREE.Shape(); const W = sz.x * 0.62, H = sz.y * 0.84; sh.moveTo(-W * 0.32, H / 2); sh.lineTo(W * 0.32, H / 2); sh.lineTo(W * 0.38, H * 0.08); sh.lineTo(W / 2, -H / 2); sh.lineTo(-W / 2, -H / 2); sh.lineTo(-W * 0.38, H * 0.08); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false }); const uv = geo.attributes.uv; const pos = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + W / 2) / W, (pos.getY(i) + H / 2) / H);
  const a = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 })); a.position.set(ctr.x, ctr.y - sz.y * 0.05, fz + 0.03); a.castShadow = true; c.torsoMesh.parent.add(a);
  return a; }
// gold 3D word (TextGeometry, height param = depth in r160)
let FONT = null; export const setFont6 = f => { FONT = f; };
export function goldWord(text, size = 1) { const g = new THREE.Group(); const geo = new TextGeometry(text, { font: FONT, size, height: size * 0.25, depth: size * 0.25, curveSegments: 6, bevelEnabled: true, bevelThickness: size * 0.05, bevelSize: size * 0.035, bevelSegments: 3 }); geo.center();
  const m = new THREE.MeshStandardMaterial({ color: '#ffd24a', metalness: 0.5, roughness: 0.28, emissive: '#ffa818', emissiveIntensity: 0.9 }); const me = new THREE.Mesh(geo, m); me.castShadow = true; g.add(me); g.mat = m; g.mesh = me; return g; }
// white picket fence segment along x with a gate gap; planks can be knocked out (f.burst(k, dir))
export function fence(p, s, x0, x1, z, gate = null, o = {}) { const g = new THREE.Group(); p.add(g); const planks = []; const col = o.col || '#ffffff';
  for (let x = x0; x <= x1 + 1e-3; x += 0.62) { if (gate && x > gate[0] - 0.1 && x < gate[1] + 0.1) continue; const pl = new THREE.Group(); g.add(pl); pl.position.set(x, 0, z); const b = bx(pl, 0.42, 2.4, 0.14, col, 0, 1.2, 0, { r: 0.04 }); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.32, 4), mat(col)); tip.position.y = 2.55; tip.rotation.y = Math.PI / 4; tip.scale.z = 0.33; tip.castShadow = true; pl.add(tip); pl.userData.home = pl.position.clone(); planks.push(pl); }
  for (const y of [0.7, 1.8]) { const segs = gate ? [[x0, gate[0]], [gate[1], x1]] : [[x0, x1]]; for (const [a, b] of segs) if (b - a > 0.3) bx(g, b - a + 0.3, 0.2, 0.1, col, (a + b) / 2, y, z - 0.12, { r: 0.02 }); }
  if (gate) { const gt = new THREE.Group(); g.add(gt); gt.position.set(gate[0], 0, z); const gw = gate[1] - gate[0]; for (let k = 0; k < 4; k++) bx(gt, 0.36, 2.0, 0.12, col, 0.35 + k * (gw - 0.7) / 3, 1.1, 0.02, { r: 0.04 }); for (const y of [0.6, 1.6]) bx(gt, gw - 0.2, 0.18, 0.1, col, gw / 2, y, 0.1, { r: 0.02 }); for (const sx of [gate[0] - 0.25, gate[1] + 0.25]) bx(g, 0.5, 2.8, 0.5, col, sx, 1.4, z, { r: 0.06 }); g.userData.gate = gt; }
  g.userData.planks = planks; g.burst = (k, cx, dir = 1) => { for (const pl of planks) { const d = Math.abs(pl.userData.home.x - cx); if (d > 3.2) { pl.position.copy(pl.userData.home); pl.rotation.set(0, 0, 0); continue; } const kk = cl(k * 1.4 - d * 0.12); const h = pl.userData.home; pl.position.set(h.x + (h.x - cx) * 0.8 * kk, Math.max(0, 3.2 * kk - 4 * kk * kk) , h.z + dir * 3.5 * kk); pl.rotation.set(dir * 1.4 * kk, 0, (h.x - cx) * 0.4 * kk); } };
  if (s) for (const pl of planks) obst(s, pl.children[0], 'cerca'); return g; }
// toy-like parked car
export function car(p, s, x, z, ry = 0, col = '#e8283a') { const g = new THREE.Group(); p.add(g); g.position.set(x, 0, z); g.rotation.y = ry; const b = bx(g, 3.4, 1.4, 6.6, col, 0, 1.3, 0, { r: 0.4 }); bx(g, 3.0, 1.3, 3.4, col, 0, 2.55, -0.3, { r: 0.45 });
  const gl = mat('#9ad8f8', { rough: 0.1, metal: 0.3 }); bx(g, 2.9, 0.95, 0.1, gl, 0, 2.6, 1.42, { r: 0.05 }).rotation.x = -0.25; bx(g, 2.9, 0.9, 0.1, gl, 0, 2.6, -2.02, { r: 0.05 }).rotation.x = 0.25; for (const sx of [-1, 1]) bx(g, 0.1, 0.85, 2.8, gl, sx * 1.51, 2.6, -0.3, { r: 0.05 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.5, 20), mat('#1a1a1e')); w.rotation.z = Math.PI / 2; w.position.set(sx * 1.55, 0.62, sz * 2.1); w.castShadow = true; g.add(w); const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.52, 14), mat('#d8d8e0')); hub.rotation.z = Math.PI / 2; hub.position.copy(w.position); g.add(hub); }
  for (const sx of [-1, 1]) { const hl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), mat('#fff8d8', { em: '#fff0b0', ei: 0.4 })); hl.position.set(sx * 1.1, 1.5, 3.28); g.add(hl); } if (s) obst(s, b, 'carro'); return g; }
// soccer goal
export function goal(p, x, z, ry = 0) { const g = new THREE.Group(); p.add(g); g.position.set(x, 0, z); g.rotation.y = ry; const w = mat('#ffffff'); for (const sx of [-1, 1]) bx(g, 0.3, 5, 0.3, w, sx * 6, 2.5, 0); bx(g, 12.3, 0.3, 0.3, w, 0, 5, 0);
  const net = canvasTex(128, 128, (q, W, H) => { q.strokeStyle = 'rgba(255,255,255,0.9)'; q.lineWidth = 3; for (let i = 0; i <= W; i += 12) { q.beginPath(); q.moveTo(i, 0); q.lineTo(i, H); q.stroke(); q.beginPath(); q.moveTo(0, i); q.lineTo(W, i); q.stroke(); } });
  net.wrapS = net.wrapT = THREE.RepeatWrapping; net.repeat.set(4, 2); const nm = new THREE.MeshStandardMaterial({ map: net, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }); const back = new THREE.Mesh(new THREE.PlaneGeometry(12, 5), nm); back.position.set(0, 2.5, -2.5); g.add(back); return g; }
