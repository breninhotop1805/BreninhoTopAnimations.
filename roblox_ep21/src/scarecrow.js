// EP21 "Os espantalhos" — a detailed, realistic SCARECROW (not R15): burlap sack head (woven texture + bump, seams, stitched mouth,
// cloth eye patches + real 3D buttons), straw hat (woven straw, wavy brim, band; torn variant), flannel shirt (plaid + bump, collar,
// buttons), patched trousers, rope belt / wrist ties / neck tie, old leather boots, and real straw (instanced golden strands) poking out
// of the collar, cuffs, ankles, waist and under the hat. Optional wooden post + cross bar (field pose) or free standing / sitting.
// API: const s = scarecrow(o); s.pose({ post, drop, elbow, head:[x,y,z], lean:[x,z], sit, wind, t }); s.faceP(); s.reset()
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const rng = seed => { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
// ---------- textures (colour + matching bump) ----------
function cv(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
function tex(c, rep = [1, 1], srgb = true) { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 4; return t; }
const CACHE = {};
function burlap(base = '#b8925a', seed = 1) { const k = 'b' + base + seed; if (CACHE[k]) return CACHE[k]; const r = rng(seed);
  const col = cv(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const c0 = new THREE.Color(base);
    for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) { const v = 0.78 + r() * 0.38; const odd = ((x >> 2) + (y >> 2)) % 2; const c = c0.clone().multiplyScalar(v * (odd ? 1.06 : 0.9)); g.fillStyle = '#' + c.getHexString(); g.fillRect(x, y, odd ? 4 : 3, odd ? 3 : 4); }
    g.fillStyle = 'rgba(40,25,10,0.14)'; for (let y = 3; y < h; y += 4) if (r() < 0.12) g.fillRect(0, y, w, 1); for (let x = 3; x < w; x += 4) if (r() < 0.12) g.fillRect(x, 0, 1, h);
    for (let i = 0; i < 14; i++) { const gr = g.createRadialGradient(r() * w, r() * h, 0, r() * w, r() * h, 30 + r() * 60); gr.addColorStop(0, 'rgba(60,40,20,0.22)'); gr.addColorStop(1, 'rgba(60,40,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } });
  const bmp = cv(256, 256, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) { const odd = ((x >> 2) + (y >> 2)) % 2; g.fillStyle = odd ? '#c8c8c8' : '#9a9a9a'; g.fillRect(x, y, odd ? 4 : 3, odd ? 3 : 4); } g.fillStyle = '#505050'; for (let y = 3; y < h; y += 4) g.fillRect(0, y, w, 1); for (let x = 3; x < w; x += 4) g.fillRect(x, 0, 1, h); });
  return (CACHE[k] = { col, bmp }); }
function plaid(a, b, c, seed = 2) { const k = 'p' + a + b + c; if (CACHE[k]) return CACHE[k]; const r = rng(seed);
  const col = cv(256, 256, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.globalAlpha = 0.55; g.fillStyle = b; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 26, h); for (let y = 0; y < h; y += 64) g.fillRect(0, y, w, 26); g.globalAlpha = 0.85; g.fillStyle = c; for (let x = 40; x < w; x += 64) g.fillRect(x, 0, 4, h); for (let y = 40; y < h; y += 64) g.fillRect(0, y, w, 4);
    g.globalAlpha = 1; for (let i = 0; i < 9000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.07)'; g.fillRect(r() * w, r() * h, 2, 1); }
    for (let i = 0; i < 8; i++) { const gr = g.createRadialGradient(r() * w, r() * h, 0, r() * w, r() * h, 40); gr.addColorStop(0, 'rgba(70,50,30,0.25)'); gr.addColorStop(1, 'rgba(70,50,30,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } });
  const bmp = cv(128, 128, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 2) { g.fillStyle = y % 4 ? '#9a9a9a' : '#6a6a6a'; g.fillRect(0, y, w, 1); } });
  return (CACHE[k] = { col, bmp }); }
function denim(base = '#3a5a8a', patch = true, seed = 3) { const k = 'd' + base + patch; if (CACHE[k]) return CACHE[k]; const r = rng(seed);
  const col = cv(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 12000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.1)'; g.fillRect(r() * w, r() * h, 3, 1); }
    for (let i = 0; i < 6; i++) { const gr = g.createRadialGradient(r() * w, r() * h, 0, r() * w, r() * h, 50); gr.addColorStop(0, 'rgba(230,220,190,0.25)'); gr.addColorStop(1, 'rgba(230,220,190,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    if (patch) { const P = [['#8a5a2a', 30, 150], ['#b0442a', 170, 60]]; for (const [pc, x, y] of P) { g.fillStyle = pc; g.fillRect(x, y, 46, 40); g.strokeStyle = 'rgba(255,240,200,0.9)'; g.lineWidth = 2; g.setLineDash([5, 4]); g.strokeRect(x + 3, y + 3, 40, 34); g.setLineDash([]); } } });
  const bmp = cv(128, 128, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = -h; i < w; i += 3) { g.strokeStyle = '#9a9a9a'; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); } });
  return (CACHE[k] = { col, bmp }); }
function strawWeave(base = '#e0b860') { const k = 'w' + base; if (CACHE[k]) return CACHE[k]; const r = rng(9);
  const col = cv(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const c0 = new THREE.Color(base); for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) { const odd = ((x >> 3) + (y >> 3)) % 2; const c = c0.clone().multiplyScalar(0.8 + r() * 0.35); g.fillStyle = '#' + c.getHexString(); if (odd) g.fillRect(x, y + 1, 8, 6); else g.fillRect(x + 1, y, 6, 8); }
    g.fillStyle = 'rgba(90,60,20,0.35)'; for (let y = 7; y < h; y += 8) g.fillRect(0, y, w, 1); for (let x = 7; x < w; x += 8) g.fillRect(x, 0, 1, h); });
  const bmp = cv(128, 128, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) { g.fillStyle = ((x >> 2) + (y >> 2)) % 2 ? '#d0d0d0' : '#8a8a8a'; g.fillRect(x, y, 4, 4); } g.fillStyle = '#303030'; for (let y = 3; y < h; y += 4) g.fillRect(0, y, w, 1); });
  return (CACHE[k] = { col, bmp }); }
function solid(base, seed = 4) { const k = 's' + base; if (CACHE[k]) return CACHE[k]; const r = rng(seed); const col = cv(128, 128, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.1)'; g.fillRect(r() * w, r() * h, 2, 1); } });
  const bmp = cv(64, 64, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.fillStyle = r() < 0.5 ? '#9a9a9a' : '#6a6a6a'; g.fillRect(r() * w, r() * h, 2, 2); } }); return (CACHE[k] = { col, bmp }); }
function M(t, rep = [1, 1], o = {}) { return new THREE.MeshStandardMaterial({ map: tex(t.col, rep), bumpMap: tex(t.bmp, rep, false), bumpScale: o.bump ?? 0.025, roughness: o.rough ?? 0.95, metalness: 0, color: o.color || '#ffffff', side: o.side || THREE.FrontSide }); }
// the sack face: burlap + seam + stains + stitched mouth + nose patch + eye patches (3D buttons go on top). u=0.25 is the front (+z).
function faceTex(o) { const b = burlap(o.sack, o.seed); const W = 1024, H = 512; const cx = W * 0.25;
  const col = cv(W, H, (g) => { const pat = g.createPattern(b.col, 'repeat'); g.fillStyle = pat; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(60,40,20,0.7)'; g.lineWidth = 5; g.beginPath(); g.moveTo(W * 0.75, 0); g.lineTo(W * 0.75, H); g.stroke(); g.lineWidth = 2; g.strokeStyle = '#3a2614'; for (let y = 10; y < H; y += 18) { g.beginPath(); g.moveTo(W * 0.75 - 8, y); g.lineTo(W * 0.75 + 8, y + 9); g.stroke(); }
    const ey = H * 0.43, ex = 60, er = o.crooked ? 30 : 27;
    for (const s of [-1, 1]) { const x = cx + s * ex; if (o.crooked && s > 0) { g.strokeStyle = '#1a120a'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 22, ey - 22); g.lineTo(x + 22, ey + 22); g.moveTo(x + 22, ey - 22); g.lineTo(x - 22, ey + 22); g.stroke(); continue; }
      g.fillStyle = o.patch || '#e8dcbc'; g.beginPath(); g.ellipse(x, ey, er, er * 1.08, 0, 0, 7); g.fill(); g.strokeStyle = '#3a2412'; g.lineWidth = 3; g.setLineDash([6, 5]); g.beginPath(); g.ellipse(x, ey, er - 5, er * 1.08 - 5, 0, 0, 7); g.stroke(); g.setLineDash([]); }
    // brows: a couple of dark stitches (worried / mean)
    g.strokeStyle = '#2a1a0e'; g.lineWidth = 5; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); const x = cx + s * ex; const tilt = o.crooked ? -10 * s : 6 * s; g.moveTo(x - 24, ey - 44 + tilt); g.lineTo(x + 24, ey - 44 - tilt); g.stroke(); }
    // nose: little triangle patch
    g.fillStyle = o.nose || '#6a3a1e'; g.beginPath(); g.moveTo(cx - 16, H * 0.5); g.lineTo(cx + 16, H * 0.5); g.lineTo(cx, H * 0.55); g.closePath(); g.fill(); g.strokeStyle = '#e8d4a0'; g.lineWidth = 2; g.setLineDash([4, 4]); g.stroke(); g.setLineDash([]);
    // mouth: thick stitched seam + cross stitches (the crooked one: a long jagged grin)
    const my = H * 0.6; g.strokeStyle = '#1e140a'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); const mw = o.crooked ? 92 : 62; const pts = [];
    for (let i = 0; i <= 12; i++) { const u = i / 12, x = cx - mw + 2 * mw * u; const y = my + (o.crooked ? (i % 2 ? 10 : -6) + 26 * Math.sin(u * Math.PI) - 14 * u : 14 * Math.sin(u * Math.PI)); pts.push([x, y]); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    g.lineWidth = 3.5; for (let i = 1; i < 12; i++) { const [x, y] = pts[i]; g.beginPath(); g.moveTo(x - 2, y - 12); g.lineTo(x + 2, y + 12); g.stroke(); }
    for (let i = 0; i < 6; i++) { const gr = g.createRadialGradient(cx + (i - 3) * 60, H * (0.3 + 0.08 * i), 0, cx + (i - 3) * 60, H * (0.3 + 0.08 * i), 70); gr.addColorStop(0, 'rgba(50,30,15,0.18)'); gr.addColorStop(1, 'rgba(50,30,15,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); } });
  const bmp = cv(512, 256, (g) => { const pat = g.createPattern(b.bmp, 'repeat'); g.fillStyle = pat; g.fillRect(0, 0, 512, 256); g.fillStyle = 'rgba(20,20,20,0.6)'; g.fillRect(512 * 0.75 - 2, 0, 4, 256); });
  return { col, bmp }; }
// ---------- geometry helpers ----------
const n3 = (x, y, z, s) => Math.sin(x * 3.1 + s) * Math.cos(y * 2.7 + s * 1.3) * 0.5 + Math.sin(z * 3.7 - y * 1.9 + s * 2.1) * 0.35 + Math.sin((x + z) * 6.3 + y * 5.1 + s) * 0.15;
function lumpy(geo, amp = 0.03, s = 1, freq = 1) { geo.computeVertexNormals(); const p = geo.attributes.position, n = geo.attributes.normal; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const d = amp * n3(x * freq, y * freq, z * freq, s); p.setXYZ(i, x + n.getX(i) * d, y + n.getY(i) * d, z + n.getZ(i) * d); } geo.computeVertexNormals(); return geo; }
function wrinkles(geo, amp = 0.02, f = 9, s = 0) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const r = Math.hypot(x, z) || 1; const d = amp * Math.sin(y * f + Math.atan2(z, x) * 2 + s) * Math.sin(y * f * 0.37 + s); p.setXYZ(i, x + x / r * d, y, z + z / r * d); } geo.computeVertexNormals(); return geo; }
const mesh = (geo, m, p, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };
const rope = (r = 0.03) => new THREE.MeshStandardMaterial({ map: tex(cv(64, 16, (g, w, h) => { g.fillStyle = '#b8945a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6a4a22'; g.lineWidth = 3; for (let x = -16; x < w; x += 8) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 16, h); g.stroke(); } }), [8, 1]), roughness: 1 });
function ropeRing(p, R, r, y, m, sc = [1, 1]) { const t = mesh(new THREE.TorusGeometry(R, r, 8, 28), m, p, 0, y, 0); t.rotation.x = Math.PI / 2; t.scale.set(sc[0], sc[1], 1); return t; }
// straw: thin golden strands, instanced; emitters = [{ p, dir, n, len, spread }]
const STRAW_GEO = (() => { const g = new THREE.CylinderGeometry(0.006, 0.011, 1, 5, 1); g.translate(0, 0.5, 0); return g; })();
function strawTuft(parent, em, seed, col = '#e8c060') { const n = em.reduce((a, e) => a + e.n, 0); const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 }); const im = new THREE.InstancedMesh(STRAW_GEO, m, n); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.userData.straw = true;
  const r = rng(seed), d = new THREE.Object3D(), up = V(0, 1, 0), c0 = new THREE.Color(col); let k = 0; im.userData.base = [];
  for (const e of em) for (let i = 0; i < e.n; i++) { const dir = e.dir.clone().normalize(); const a = r() * Math.PI * 2, sp = (e.spread ?? 0.5) * Math.sqrt(r()); const perp = V(1, 0, 0).cross(dir); if (perp.lengthSq() < 0.01) perp.set(0, 0, 1).cross(dir); perp.normalize(); const perp2 = dir.clone().cross(perp);
    const dd = dir.clone().add(perp.clone().multiplyScalar(Math.cos(a) * sp)).add(perp2.clone().multiplyScalar(Math.sin(a) * sp)).normalize(); const pos = e.p.clone().add(perp.clone().multiplyScalar(Math.cos(a) * (e.r ?? 0.08) * r())).add(perp2.clone().multiplyScalar(Math.sin(a) * (e.r ?? 0.08) * r()));
    d.position.copy(pos); d.quaternion.setFromUnitVectors(up, dd); d.rotateY(r() * 3); d.scale.set(0.7 + r() * 0.8, e.len * (0.45 + r() * 0.75), 1); d.updateMatrix(); im.setMatrixAt(k, d.matrix); im.userData.base.push(d.matrix.clone());
    im.setColorAt(k, c0.clone().multiplyScalar(0.7 + r() * 0.45).lerp(new THREE.Color(r() < 0.2 ? '#b8823a' : '#f8e090'), r() * 0.35)); k++; }
  im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; parent.add(im); return im; }
// ---------- hat ----------
function strawHat(o) { const g = new THREE.Group(); g.name = 'chapeu-palha'; const w = strawWeave(o.hatCol || '#e0b860'); const hm = M(w, [6, 2], { bump: 0.03, side: THREE.DoubleSide }); const r = rng(o.seed * 7 + 3);
  const crown = new THREE.CylinderGeometry(0.5, 0.6, 0.66, 40, 6, false); { const p = crown.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0.3) { const x = p.getX(i), z = p.getZ(i); const rr = Math.hypot(x, z); p.setY(i, y - 0.12 * Math.max(0, 1 - rr / 0.35) + 0.02 * Math.sin(Math.atan2(z, x) * 3)); } } } lumpy(crown, 0.02, o.seed, 2);
  mesh(crown, hm, g, 0, 0.33, 0); const top = new THREE.Mesh(new THREE.CircleGeometry(0.5, 40), hm); top.rotation.x = -Math.PI / 2; top.position.y = 0.66 - 0.06; g.add(top);
  const torn = !!o.torn; const brim = new THREE.RingGeometry(0.56, 1.22, 64, 5, torn ? 0.5 : 0, torn ? Math.PI * 2 - 0.8 : Math.PI * 2); brim.rotateX(-Math.PI / 2);
  { const p = brim.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const rr = Math.hypot(x, z), a = Math.atan2(z, x); let R = rr; if (torn && rr > 1.0) R = rr - 0.18 * Math.abs(Math.sin(a * 9 + 1)) - 0.1 * r(); const k = R / rr; p.setXYZ(i, x * k, -0.13 * Math.pow(Math.max(0, R - 0.6) / 0.6, 2) + 0.05 * Math.sin(a * 3 + o.seed) * (R - 0.56), z * k); } brim.computeVertexNormals(); }
  const bm = mesh(brim, hm, g, 0, 0.04, 0); const band = mesh(new THREE.CylinderGeometry(0.585, 0.61, 0.15, 40, 1, true), new THREE.MeshStandardMaterial({ color: o.band || '#7a2a1a', roughness: 0.7, side: THREE.DoubleSide }), g, 0, 0.14, 0);
  if (torn) { const hole = new THREE.Mesh(new THREE.CircleGeometry(0.12, 10), new THREE.MeshBasicMaterial({ color: '#1a120a' })); hole.position.set(0.38, 0.45, 0.33); hole.lookAt(V(0.38, 0.45, 0.33).multiplyScalar(3)); g.add(hole); }
  if (!o.clean) strawTuft(g, [{ p: V(0, 0.02, 0), dir: V(0, -1, 0), n: 26, len: 0.32, spread: 1.6, r: 0.55 }], o.seed + 41); return g; }
// ---------- the scarecrow ----------
// o = { seed, shirt:[a,b,c] plaid colours | shirtSolid, tank:bool (sleeveless top over burlap arms), pants, boots, sack, hat:'straw'|'torn'|Object3D, watch:bool, crooked, scale }
export function scarecrow(o = {}) { o = { seed: 1, sack: '#b8925a', pants: '#3a5a8a', ...o }; const R = new THREE.Group(); R.name = 'espantalho' + (o.name ? '-' + o.name : ''); const body = new THREE.Group(); R.add(body); const sc = o.scale || 1; R.scale.setScalar(sc);
  const shirtT = o.shirtSolid ? solid(o.shirtSolid) : plaid(...(o.shirt || ['#3a6ac8', '#e8e8f0', '#1a2a5a']));
  const shirtM = M(shirtT, [2, 2], { bump: 0.02 }); const pantsM = M(denim(o.pants, !o.tank), [1, 1], { bump: 0.02 }); const sackT = burlap(o.sack, o.seed); const sackM = M(sackT, [3, 3], { bump: 0.03 }); const ropeM = rope(); const bootM = new THREE.MeshStandardMaterial({ color: o.boots || '#5a3a22', roughness: 0.6, bumpMap: tex(solid('#808080').bmp, [2, 2], false), bumpScale: 0.02 });
  // pelvis + legs (hip pivots), knees, boots
  const hipY = 2.75; const pelvis = mesh(lumpy(new THREE.CylinderGeometry(0.6, 0.62, 0.62, 28, 4), 0.03, o.seed), pantsM, body, 0, hipY + 0.12, 0); pelvis.scale.z = 0.72;
  const legs = []; for (const s of [-1, 1]) { const hp = new THREE.Group(); hp.position.set(s * 0.3, hipY, 0); body.add(hp);
    const th = mesh(wrinkles(lumpy(new THREE.CylinderGeometry(0.3, 0.28, 1.45, 20, 10), 0.035, o.seed + s * 3), 0.025, 7, s), pantsM, hp, 0, -0.72, 0);
    const kn = new THREE.Group(); kn.position.set(0, -1.42, 0); hp.add(kn); const sh = mesh(wrinkles(lumpy(new THREE.CylinderGeometry(0.28, 0.33, 1.2, 20, 8), 0.035, o.seed + s * 5), 0.03, 8, s + 2), pantsM, kn, 0, -0.6, 0);
    const boot = new THREE.Group(); boot.position.set(0, -1.18, 0.05); kn.add(boot); const bg = lumpy(new THREE.CapsuleGeometry(0.22, 0.48, 6, 14), 0.02, o.seed + s); bg.rotateX(Math.PI / 2); const b = mesh(bg, bootM, boot, 0, -0.22, 0.14); b.scale.set(1.1, 0.85, 1);
    mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.32, 16), bootM, boot, 0, 0.02, 0); mesh(new THREE.BoxGeometry(0.44, 0.07, 0.86), new THREE.MeshStandardMaterial({ color: '#2a1a10', roughness: 0.9 }), boot, 0, -0.39, 0.14);
    ropeRing(kn, 0.3, 0.035, -1.0, ropeM); strawTuft(kn, [{ p: V(0, -1.1, 0), dir: V(0, -0.6, 0), n: 50, len: 0.45, spread: 1.0, r: 0.24 }], o.seed + 10 + s);
    legs.push({ hp, kn, boot }); }
  // torso (stuffed shirt), collar, buttons, belt, straw at the waist
  const tY = hipY + 0.32; const tg = lumpy(new THREE.CylinderGeometry(0.66, 0.56, 1.75, 30, 10), 0.04, o.seed + 1); wrinkles(tg, 0.02, 6, o.seed); tg.translate(0, 0.875, 0); const torso = new THREE.Group(); torso.position.y = tY; body.add(torso);
  const tm = mesh(tg, o.tank ? M(solid(o.tank === true ? '#d8232a' : o.tank), [1, 1]) : shirtM, torso, 0, 0, 0); tm.scale.z = 0.66; const shoulder = mesh(lumpy(new THREE.SphereGeometry(0.66, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), 0.03, o.seed + 2), tm.material, torso, 0, 1.68, 0); shoulder.scale.set(1, 0.32, 0.66);
  if (!o.tank) { mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.2, 24, 1, true), new THREE.MeshStandardMaterial({ map: shirtM.map, roughness: 0.95, side: THREE.DoubleSide }), torso, 0, 1.86, 0.02);
    for (let i = 0; i < 4; i++) mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 10), new THREE.MeshStandardMaterial({ color: '#e8dcc0', roughness: 0.4 }), torso, 0, 1.5 - i * 0.36, 0.4).rotation.x = Math.PI / 2; }
  else { for (const s of [-1, 1]) { const st = mesh(new THREE.BoxGeometry(0.2, 0.06, 0.62), tm.material, torso, s * 0.33, 1.83, 0); st.rotation.z = s * 0.15; } }
  const belt = ropeRing(body, 0.6, 0.05, hipY + 0.42, ropeM, [1, 0.72]); { const knot = mesh(new THREE.SphereGeometry(0.1, 10, 8), ropeM, body, 0.2, hipY + 0.42, 0.44); knot.scale.set(1.3, 1, 0.8); }
  strawTuft(body, [{ p: V(0.18, hipY + 0.36, 0.4), dir: V(0.2, -0.9, 0.5), n: 30, len: 0.42, spread: 0.45, r: 0.1 }, { p: V(-0.42, hipY + 0.34, 0.25), dir: V(-0.5, -0.9, 0.3), n: 22, len: 0.36, spread: 0.4, r: 0.08 }], o.seed + 21);
  // arms: shoulder pivots (T pose along ±x), elbow, rope tie + straw hand; the watch on the LEFT wrist (his left = +x)
  const arms = []; for (const s of [-1, 1]) { const sp = new THREE.Group(); sp.position.set(s * 0.6, tY + 1.55, 0); torso.parent.add(sp);
    const ag = lumpy(new THREE.CylinderGeometry(0.25, 0.23, 1.05, 18, 8), 0.035, o.seed + 7 + s); wrinkles(ag, 0.02, 8, s); ag.rotateZ(Math.PI / 2); const up = mesh(ag, o.tank ? sackM : shirtM, sp, s * 0.52, 0, 0);
    const el = new THREE.Group(); el.position.set(s * 1.02, 0, 0); sp.add(el); const fg = lumpy(new THREE.CylinderGeometry(0.23, 0.26, 0.95, 18, 8), 0.035, o.seed + 9 + s); wrinkles(fg, 0.02, 9, s + 1); fg.rotateZ(Math.PI / 2); mesh(fg, o.tank ? sackM : shirtM, el, s * 0.47, 0, 0);
    const wr = ropeRing(el, 0.24, 0.035, 0, ropeM); wr.rotation.set(0, 0, Math.PI / 2); wr.position.x = s * 0.84; strawTuft(el, [{ p: V(s * 0.9, 0, 0), dir: V(s, -0.15, 0), n: 70, len: 0.6, spread: 0.6, r: 0.15 }], o.seed + 30 + s);
    arms.push({ sp, el, s }); }
  let watch = null; if (o.watch) { const W = new THREE.Group(); W.name = 'relogio-pai'; const el = arms[1].el; el.add(W); W.position.set(0.7, -0.27, 0.05);
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 8, 24), new THREE.MeshStandardMaterial({ color: '#5a3018', roughness: 0.6 })); strap.rotation.y = Math.PI / 2; strap.scale.set(1, 1.25, 1); W.add(strap);
    const cs = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 28), new THREE.MeshStandardMaterial({ color: '#e8c060', metalness: 0.9, roughness: 0.25 })); cs.position.set(0, -0.24, 0.02); cs.rotation.x = Math.PI / 2; W.add(cs);
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.105, 28), new THREE.MeshStandardMaterial({ map: tex(cv(128, 128, (g, w) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, w); g.fillStyle = '#2a1a10'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillRect(64 + Math.sin(a) * 50 - 3, 64 - Math.cos(a) * 50 - 6, 6, 12); } g.lineWidth = 7; g.strokeStyle = '#1a1a1a'; g.lineCap = 'round'; g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + 26, 64 - 18); g.moveTo(64, 64); g.lineTo(64 - 8, 64 - 40); g.stroke(); })), roughness: 0.3 }));
    dial.position.set(0, -0.24, 0.056); W.add(dial); const glass = new THREE.Mesh(new THREE.CircleGeometry(0.105, 28), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.5 })); glass.position.set(0, -0.24, 0.06); W.add(glass); W.traverse(m => { if (m.isMesh) m.castShadow = true; }); watch = W; }
  // head: burlap sack gathered at the neck, rope tie, frill + straw, 3D buttons on the eye patches
  const neck = new THREE.Group(); neck.position.set(0, tY + 1.86, 0); torso.parent.add(neck); const head = new THREE.Group(); head.position.set(0, 0.62, 0); neck.add(head);
  const hg = new THREE.SphereGeometry(0.62, 56, 36); { const p = hg.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); y *= 1.08; if (y < -0.25) { const k = Math.min(1, (-0.25 - y) / 0.42); const f = 1 - 0.6 * k * k; x *= f; z *= f; } p.setXYZ(i, x, y, z); } }
  lumpy(hg, 0.03, o.seed + 13, 1.5); const faceM = new THREE.MeshStandardMaterial({ map: tex(faceTex({ ...o }).col), bumpMap: tex(faceTex({ ...o }).bmp, [1, 1], false), bumpScale: 0.03, roughness: 0.95 }); const hm = mesh(hg, faceM, head, 0, 0, 0); hm.name = 'cabeca-saco';
  const btn = new THREE.MeshPhysicalMaterial({ color: o.button || '#141014', roughness: 0.18, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.1 }); const holeM = new THREE.MeshBasicMaterial({ color: '#c8b88a' });
  for (const s of [-1, 1]) { if (o.crooked && s > 0) continue; const a = 0.235 * s, el = 0.2; const pt = V(Math.sin(a) * Math.cos(el), Math.sin(el) * 1.08, Math.cos(a) * Math.cos(el)).multiplyScalar(0.655); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.1, 0.05, 24), btn); b.position.copy(pt); b.lookAt(pt.clone().multiplyScalar(2)); b.rotateX(Math.PI / 2); b.castShadow = true; head.add(b);
    for (const [hx, hz] of [[-0.025, -0.025], [0.025, -0.025], [-0.025, 0.025], [0.025, 0.025]]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.045, 6), holeM); h.position.set(hx, 0.001, hz); b.add(h); } }
  ropeRing(neck, 0.3, 0.05, 0.1, ropeM); { const fr = new THREE.CylinderGeometry(0.28, 0.5, 0.36, 26, 3, true); lumpy(fr, 0.03, o.seed + 17, 3); const f = mesh(fr, new THREE.MeshStandardMaterial({ map: tex(sackT.col, [3, 1]), bumpMap: tex(sackT.bmp, [3, 1], false), bumpScale: 0.03, roughness: 0.95, side: THREE.DoubleSide }), neck, 0, -0.08, 0); f.scale.z = 0.8; }
  strawTuft(neck, [{ p: V(0.12, 0.0, 0.26), dir: V(0.3, -0.5, 1), n: 30, len: 0.42, spread: 0.45, r: 0.08 }, { p: V(-0.2, 0.0, 0.2), dir: V(-0.6, -0.4, 0.8), n: 24, len: 0.36, spread: 0.45, r: 0.08 }, { p: V(0, 0.0, -0.22), dir: V(0, -0.5, -1), n: 20, len: 0.35, spread: 0.6, r: 0.1 }], o.seed + 51);
  // hat
  let hat; if (o.hat && o.hat.isObject3D) { hat = o.hat; head.add(hat); } else { hat = strawHat({ seed: o.seed, torn: o.hat === 'torn', hatCol: o.hatCol, band: o.band }); head.add(hat); hat.position.set(0, 0.52, -0.02); hat.rotation.set(-0.08, 0, o.hat === 'torn' ? 0.22 : 0.06); }
  // the wooden post + cross bar (field pose)
  const wood = new THREE.MeshStandardMaterial({ map: tex(cv(64, 256, (g, w, h) => { g.fillStyle = '#7a5530'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(${40 + (i % 3) * 20},25,10,0.5)`; g.lineWidth = 1 + (i % 3); const x = (i * 37) % w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 6, h * 0.3, x - 6, h * 0.6, x + 3, h); g.stroke(); } }), [1, 2]), roughness: 0.9 });
  const post = new THREE.Group(); R.add(post); mesh(lumpy(new THREE.CylinderGeometry(0.13, 0.16, 7.0, 12, 8), 0.02, o.seed), wood, post, 0, 2.9, -0.5); const bar = mesh(lumpy(new THREE.CylinderGeometry(0.1, 0.1, 4.7, 10, 8), 0.015, o.seed + 1), wood, post, 0, tY + 1.55, -0.36); bar.rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) { const t = ropeRing(post, 0.15, 0.03, 0, ropeM); t.position.set(s * 1.55, tY + 1.55, -0.33); t.rotation.set(0, 0, Math.PI / 2); }
  R.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; m.userData.scarecrow = true; } });
  const st = { root: R, body, torso, neck, head, hat, arms, legs, watch, post, scale: sc, name: R.name, o, headMesh: hm, tY };
  // the pose (all angles relative; call every frame). post: on the post (body lifted, boots dangling); drop: arms hang (0 T-pose .. 1 down);
  st.pose = (p = {}) => { const k = p.post ? 1 : 0; post.visible = !!p.post; body.position.set(0, p.post ? 0.85 : 0, 0); body.rotation.set(0, 0, 0); torso.rotation.set(0, 0, 0); neck.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0);
    const T = p.t || 0, w = p.wind ?? 0.5;
    for (const A of arms) { const d = p.post ? 0.08 : (p.drop ?? 0.85); const dr = A.s < 0 ? (p.dropR ?? d) : (p.dropL ?? d); const fw = p.post ? 0 : (p.fwd ?? 0.18); A.sp.rotation.set(0, -A.s * fw, -A.s * (0.1 + 1.25 * dr) + 0.03 * w * Math.sin(T * 1.7 + A.s));
      A.el.rotation.set(0, -A.s * (p.elbow ?? (p.post ? 0.05 : 0.25)), 0); }
    const sit = p.sit || 0; for (const L of legs) { L.hp.rotation.set(-1.45 * sit + (p.post ? 0.04 : 0), 0, (L.hp.position.x > 0 ? -1 : 1) * (p.post ? 0.04 : 0.02)); L.kn.rotation.set(1.5 * sit + (p.post ? 0.1 : 0), 0, 0); L.boot.rotation.set(0, 0, 0); }
    if (sit) body.position.y -= 1.15 * sit;
    const ln = p.lean || [0, 0]; torso.rotation.set(ln[0], 0, ln[1]); body.rotation.z = (o.crooked ? 0.07 : 0); const hd = p.head || [0, 0, 0]; head.rotation.set(hd[0] + 0.02 * w * Math.sin(T * 1.3), hd[1], hd[2] + (o.crooked ? 0.32 : 0.05) + 0.02 * w * Math.sin(T * 1.1)); neck.rotation.set(ln[0] * 0.5, 0, ln[1] * 0.6); };
  st.faceP = () => { R.updateMatrixWorld(true); return head.localToWorld(V(0, 0.02, 0.55)); };
  st.headP = () => { R.updateMatrixWorld(true); return head.localToWorld(V(0, 0, 0)); };
  st.chestP = () => { R.updateMatrixWorld(true); return torso.localToWorld(V(0, 1.0, 0.3)); };
  st.watchP = () => { if (!watch) return null; R.updateMatrixWorld(true); return watch.localToWorld(V(0, -0.24, 0.06)); };
  st.reset = () => { R.position.set(0, 0, 0); R.rotation.set(0, 0, 0); R.scale.setScalar(sc); R.visible = true; st.body.visible = true; st.pose({ post: true }); };
  st.reset(); return st; }
// a loose straw piece (on the sister's bed): a small bundle tied in the middle
export function strawBundle(seed = 5) { const g = new THREE.Group(); g.name = 'palha'; const ems = [{ p: V(0, 0, 0), dir: V(1, 0.05, 0), n: 26, len: 0.7, spread: 0.18, r: 0.06 }, { p: V(0, 0, 0), dir: V(-1, 0.05, 0), n: 26, len: 0.65, spread: 0.18, r: 0.06 }]; strawTuft(g, ems, seed); const t = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 6, 14), rope()); t.rotation.y = Math.PI / 2; g.add(t); return g; }
export { strawHat };
