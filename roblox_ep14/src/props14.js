// EP14 props: class photo in a frame (+ brass name plate), the school's big book (champions list + "NÃO SE FORMOU" stamps),
// the SUB's black notebook, the heavy backpack, a frog, the gum strand, fire alarm, glass shards, chalkboard NAMES mode.
import * as THREE from 'three';
import { mat, bx, obst, canvasTex, textTex, WORLD_FONT } from './kit.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (p, geo, m, x = 0, y = 0, z = 0) => { const me = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m); me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true; p.add(me); return me; };
const live = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { c, q: c.getContext('2d'), t }; };
export const CHAMPS = [['1924', 'ANTÔNIO'], ['1938', 'BENEDITO'], ['1955', 'OSVALDO'], ['1972', 'CARLOS'], ['1996', 'MÁRCIO']];
// ---- framed class photo: tex = texture (portrait render), plate text under it
export function classPhoto(p, x, y, z, ry, tex, plateText, o = {}) { const g = new THREE.Group(); p.add(g); g.position.set(x, y, z); g.rotation.y = ry; const W = o.w || 3.6, H = o.h || 2.7;
  bx(g, W + 0.5, H + 0.5, 0.16, o.frame || '#6a3a18', 0, 0, 0, { r: 0.05 }); bx(g, W + 0.14, H + 0.14, 0.04, '#e8d8b0', 0, 0, 0.09, { r: 0 });
  const ph = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 })); ph.position.z = 0.14; g.add(ph); g.userData.photo = ph;
  const pl = new THREE.Group(); g.add(pl); pl.position.set(0, -H / 2 - 0.62, 0.02); bx(pl, 2.5, 0.56, 0.06, mat('#c8a040', { metal: 0.6, rough: 0.3 }), 0, 0, 0, { r: 0.03 });
  const tt = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.46), new THREE.MeshStandardMaterial({ map: textTex(plateText, { color: '#2a1a08', w: 1024, h: 205, size: 0.62 }), transparent: true, roughness: 0.4 })); tt.position.z = 0.06; pl.add(tt); g.userData.plate = pl; return g; }
// ---- the big school book, open (pages ~2.6 x 1.8). set(reveal 0..1, stamps 0..1)
export function bigBook() { const g = new THREE.Group(); g.name = 'livrao'; const W = 1.35, D = 1.85;
  for (const s of [-1, 1]) { const cv = M(g, new THREE.BoxGeometry(W + 0.08, 0.08, D + 0.1), '#7a1a1a', s * (W / 2 + 0.02), 0.04, 0); cv.rotation.z = -s * 0.04; }
  for (const s of [-1, 1]) M(g, new THREE.BoxGeometry(W - 0.04, 0.16, D - 0.06), '#f0e4c4', s * (W / 2), 0.16, 0);
  const L = live(512, 700), R = live(512, 700);
  for (const [s, P] of [[-1, L], [1, R]]) { const pg = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.1, D - 0.12), new THREE.MeshStandardMaterial({ map: P.t, roughness: 0.9 })); pg.rotation.x = -Math.PI / 2; pg.position.set(s * W / 2, 0.265, 0); g.add(pg); }
  const paper = (q) => { q.fillStyle = '#f4ead0'; q.fillRect(0, 0, 512, 700); q.fillStyle = 'rgba(140,100,50,0.10)'; for (let i = 0; i < 30; i++) q.fillRect((i * 97) % 512, (i * 61) % 700, 80, 2); q.strokeStyle = 'rgba(120,80,40,0.25)'; q.lineWidth = 2; for (let y = 120; y < 680; y += 44) { q.beginPath(); q.moveTo(30, y); q.lineTo(482, y); q.stroke(); } };
  let last = ''; g.set = (k = 1, st = 0) => { const key = (Math.round(k * 40)) + '|' + Math.round(st * 40); if (key === last) return; last = key;
    paper(L.q); L.q.fillStyle = '#7a1a1a'; L.q.textAlign = 'center'; L.q.font = `900 46px ${WORLD_FONT}`; L.q.fillText('CAMPEÕES', 256, 86); L.q.fillText('DE CASTIGO', 256, 140); L.q.font = `800 30px ${WORLD_FONT}`; L.q.fillStyle = '#3a2a1a'; L.q.fillText('LIVRO DA ESCOLA', 256, 200);
    L.q.strokeStyle = '#7a1a1a'; L.q.lineWidth = 6; L.q.strokeRect(60, 250, 392, 300); L.q.font = `900 150px ${WORLD_FONT}`; L.q.fillStyle = '#7a1a1a'; L.q.fillText('★', 256, 460);
    paper(R.q); R.q.textAlign = 'left'; const n = CHAMPS.length; CHAMPS.forEach(([y, nm], i) => { const a = cl01(k * n - i); if (a <= 0) return; R.q.globalAlpha = a; R.q.fillStyle = '#1a1a2a'; R.q.font = `900 40px ${WORLD_FONT}`; R.q.fillText(y, 40, 110 + i * 124); R.q.font = `800 40px ${WORLD_FONT}`; R.q.fillText(nm, 170, 110 + i * 124);
      R.q.font = `700 22px ${WORLD_FONT}`; R.q.fillStyle = '#6a4a2a'; R.q.fillText('CAMPEÃO DE CASTIGO', 170, 142 + i * 124); const s2 = cl01(st * n - i); if (s2 > 0) { R.q.save(); R.q.translate(330, 118 + i * 124); R.q.rotate(-0.12); R.q.globalAlpha = s2; const sc = 1 + 0.6 * (1 - s2); R.q.scale(sc, sc); R.q.strokeStyle = '#d81e2a'; R.q.lineWidth = 6; R.q.strokeRect(-150, -38, 300, 64); R.q.fillStyle = '#d81e2a'; R.q.font = `900 30px ${WORLD_FONT}`; R.q.textAlign = 'center'; R.q.fillText('NÃO SE FORMOU', 0, 6); R.q.restore(); R.q.textAlign = 'left'; } R.q.globalAlpha = 1; });
    L.t.needsUpdate = true; R.t.needsUpdate = true; }; g.set(0, 0); return g; }
const cl01 = v => Math.min(1, Math.max(0, v));
// ---- black notebook, open (each page 0.9 x 1.2). set(list of names, k = how much of the LAST one is written)
export function blackNotebook() { const g = new THREE.Group(); g.name = 'caderno'; const W = 0.9, D = 1.2;
  for (const s of [-1, 1]) M(g, new THREE.BoxGeometry(W + 0.06, 0.05, D + 0.06), '#141418', s * (W / 2 + 0.01), 0.025, 0); for (const s of [-1, 1]) M(g, new THREE.BoxGeometry(W - 0.04, 0.06, D - 0.05), '#f2f0e8', s * W / 2, 0.08, 0);
  const P = live(640, 420); const pg = new THREE.Mesh(new THREE.PlaneGeometry(W * 2 - 0.1, D - 0.1), new THREE.MeshStandardMaterial({ map: P.t, roughness: 0.9 })); pg.rotation.x = -Math.PI / 2; pg.position.y = 0.112; g.add(pg);
  M(g, new THREE.BoxGeometry(0.04, 0.02, D), '#2a2a2a', 0, 0.115, 0); let last = '';
  g.set = (names, k = 1) => { const key = names.join() + Math.round(k * 30); if (key === last) return; last = key; const q = P.q; q.fillStyle = '#f4f2ea'; q.fillRect(0, 0, 640, 420); q.strokeStyle = 'rgba(80,110,200,0.35)'; q.lineWidth = 2; for (let y = 60; y < 420; y += 40) { q.beginPath(); q.moveTo(10, y); q.lineTo(630, y); q.stroke(); }
    q.fillStyle = '#e8e4d8'; q.fillRect(316, 0, 8, 420); q.font = `900 30px ${WORLD_FONT}`; q.textAlign = 'left'; names.forEach((nm, i) => { const last_ = i === names.length - 1; const n = last_ ? Math.round(nm.length * k) : nm.length; const col = i < 6 ? 0 : 1; const row = i % 6; q.fillStyle = last_ ? '#7a0a14' : '#1a1a2a'; q.fillText(nm.slice(0, n), 30 + col * 330, 52 + row * 40 + 40);
      if (last_ && n > 0) { const w = q.measureText(nm.slice(0, n)).width; if (k >= 1) { q.strokeStyle = '#7a0a14'; q.lineWidth = 3; q.beginPath(); q.moveTo(26 + col * 330, 52 + row * 40 + 48); q.lineTo(34 + col * 330 + w, 52 + row * 40 + 48); q.stroke(); } } }); P.t.needsUpdate = true; };
  g.set([], 0); g.userData.W = W; g.userData.D = D; return g; }
// ---- heavy backpack (dark, worn): local origin = top of the straps (on the shoulders), body hangs to -y and +z is its back face
export function backpack() { const g = new THREE.Group(); g.name = 'mochila'; const b = '#3a2a3a';
  bx(g, 1.5, 1.9, 0.85, b, 0, -1.05, -0.42, { r: 0.22 }); bx(g, 1.2, 0.8, 0.3, '#2a1e2a', 0, -1.45, -0.95, { r: 0.12 }); bx(g, 1.3, 0.25, 0.9, '#4a3a4a', 0, -0.12, -0.42, { r: 0.1 });
  for (const s of [-1, 1]) bx(g, 0.18, 1.8, 0.1, '#1e161e', s * 0.42, -0.95, 0.04, { r: 0.04 }); for (const yy of [-1.2, -1.75]) bx(g, 0.3, 0.12, 0.05, '#c8a040', 0, yy, -1.11, { r: 0.02 });
  g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; } }); g.fade = a => g.traverse(o => { if (o.isMesh) { o.material.opacity = a; o.visible = a > 0.01; } }); return g; }
// ---- frog (sits on its belly; local origin under the belly)
export function frog() { const g = new THREE.Group(); g.name = 'sapo'; const gr = mat('#3ab83a', { rough: 0.4 }), lt = mat('#b8e86a', { rough: 0.5 });
  const body = M(g, new THREE.SphereGeometry(0.42, 20, 14), gr, 0, 0.34, 0); body.scale.set(1.15, 0.72, 1.0); const bl = M(g, new THREE.SphereGeometry(0.36, 16, 12), lt, 0, 0.27, 0.12); bl.scale.set(1.0, 0.6, 0.9);
  for (const s of [-1, 1]) { M(g, new THREE.SphereGeometry(0.15, 14, 10), gr, s * 0.22, 0.6, 0.2); M(g, new THREE.SphereGeometry(0.1, 12, 8), '#ffffff', s * 0.22, 0.64, 0.3); M(g, new THREE.SphereGeometry(0.055, 10, 8), '#111111', s * 0.22, 0.65, 0.38);
    const lg = M(g, new THREE.SphereGeometry(0.2, 12, 10), gr, s * 0.42, 0.18, -0.18); lg.scale.set(0.8, 0.6, 1.4); const ft = M(g, new THREE.BoxGeometry(0.22, 0.05, 0.3), lt, s * 0.42, 0.03, 0.08); ft.rotation.y = s * 0.3; M(g, new THREE.BoxGeometry(0.16, 0.05, 0.22), lt, s * 0.26, 0.03, 0.42); }
  const sm = M(g, new THREE.TorusGeometry(0.16, 0.025, 6, 16, Math.PI), '#1a5a1a', 0, 0.42, 0.4); sm.rotation.z = Math.PI; g.legs = []; return g; }
// ---- gum strand: a pink tube between a and b (set(a,b,thick)); blob at each end
export function gum() { const g = new THREE.Group(); g.name = 'chiclete'; const pm = mat('#ff7ab8', { rough: 0.35 }); const t = M(g, new THREE.CylinderGeometry(1, 1, 1, 10), pm); const e0 = M(g, new THREE.SphereGeometry(0.2, 12, 8), pm), e1 = M(g, new THREE.SphereGeometry(0.16, 12, 8), pm);
  g.set = (a, b, th = 0.08) => { const d = b.clone().sub(a); const L = d.length(); t.position.copy(a).add(b).multiplyScalar(0.5); t.scale.set(th, Math.max(0.01, L), th); t.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); e0.position.copy(a); e1.position.copy(b); }; return g; }
// ---- fire alarm on a wall (faces +z local): red box, white "FOGO" label, pull handle (pull(k)), red dome lamp
export function fireAlarm(p, x, y, z, ry = 0) { const g = new THREE.Group(); p.add(g); g.position.set(x, y, z); g.rotation.y = ry; bx(g, 1.1, 1.4, 0.3, '#d81e1e', 0, 0, 0.15, { r: 0.06 });
  const lb = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.34), new THREE.MeshStandardMaterial({ map: textTex('FOGO', { bg: '#ffffff', color: '#d81e1e', w: 512, h: 190, size: 0.8 }) })); lb.position.set(0, 0.42, 0.31); g.add(lb);
  const hd = new THREE.Group(); hd.position.set(0, 0.05, 0.31); g.add(hd); bx(hd, 0.5, 0.24, 0.16, '#f4f0e8', 0, -0.12, 0.08, { r: 0.04 });
  const dome = M(g, new THREE.SphereGeometry(0.35, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#ff3030', emissive: '#ff1010', emissiveIntensity: 0.2, roughness: 0.3 }), 0, 1.15, 0.2); dome.rotation.x = Math.PI / 2;
  g.pull = k => { hd.position.y = 0.05 - 0.3 * k; }; g.lamp = on => { dome.material.emissiveIntensity = 0.2 + 2.5 * on; }; return g; }
// ---- glass shards (n thin triangles): burst(origin, dir, k)  — fly along dir with gravity, spinning
export function shards(n = 34) { const g = new THREE.Group(); g.name = 'cacos'; const m = new THREE.MeshPhysicalMaterial({ color: '#cfeaff', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.75, side: THREE.DoubleSide, emissive: '#5a8ab0', emissiveIntensity: 0.25 });
  for (let i = 0; i < n; i++) { const s = 0.18 + ((i * 0.37) % 1) * 0.35; const geo = new THREE.BufferGeometry().setFromPoints([V(-s, -s * 0.6, 0), V(s * 0.8, -s * 0.4, 0), V(((i * 0.61) % 1 - 0.5) * s, s, 0)]); geo.computeVertexNormals(); const me = new THREE.Mesh(geo, m); me.userData.h = [(i * 0.618) % 1, (i * 0.377) % 1, (i * 0.123) % 1]; g.add(me); }
  g.burst = (o, dir, k, spread = 2.2) => { const side = V(-dir.z, 0, dir.x); g.children.forEach(me => { const [a, b, c] = me.userData.h; const t = k * 1.2; const v = dir.clone().multiplyScalar(4 + 5 * a).add(side.clone().multiplyScalar((b - 0.5) * spread * 3)).add(V(0, 2 + 3 * c, 0));
    const p = o.clone().add(V((b - 0.5) * 3.6, (c - 0.5) * 4, 0).applyAxisAngle(V(0, 1, 0), Math.atan2(dir.x, dir.z) + Math.PI / 2)).addScaledVector(v, t); p.y -= 9.8 * t * t; p.y = Math.max(0.03, p.y); me.position.copy(p); me.rotation.set(t * 9 * a, t * 7 * b, t * 5 * c); me.visible = k > 0; }); }; return g; }
// ---- chalkboard NAMES mode (patches an EP10 chalkBoard): board.names(n, kLast, list?) writes "BRENINHO" n times in a 9 x 11 grid; tip(n,k) = world point of the chalk
export function namesBoard(B, name = 'BRENINHO') { const pl = B.children.find(m => m.geometry?.type === 'PlaneGeometry'); const tex = pl.material.map; const c = tex.image; const q = c.getContext('2d'); const W = pl.geometry.parameters.width, H = pl.geometry.parameters.height;
  const COLS = 9, ROWS = 11, cw = 1100 / COLS, ch = 440 / ROWS; const cell = i => [cw * (i % COLS) + cw / 2, 18 + ch * Math.floor(i / COLS) + ch * 0.62];
  let last = ''; B.names = (n, k = 1, o = {}) => { const key = n + '|' + Math.round(k * 20) + (o.hl || ''); if (key === last) return; last = key; q.fillStyle = '#2a5a3a'; q.fillRect(0, 0, 1100, 460); q.fillStyle = 'rgba(255,255,255,0.06)'; for (let i = 0; i < 40; i++) q.fillRect((i * 97) % 1100, (i * 53) % 460, 120, 3);
    q.font = `800 25px ${WORLD_FONT}`; q.textAlign = 'center'; q.textBaseline = 'alphabetic'; for (let i = 0; i < n; i++) { const [x, y] = cell(i); const last_ = i === n - 1; const txt = last_ ? name.slice(0, Math.round(name.length * k)) : name; q.fillStyle = o.hl && last_ ? '#ffe070' : '#f4f4ec'; q.save(); q.translate(x, y); q.rotate(((i * 0.37) % 1 - 0.5) * 0.06); q.fillText(txt, 0, 0); q.restore(); }
    if (o.big) { q.font = `900 ${o.bigSize || 150}px ${WORLD_FONT}`; q.fillStyle = o.bigCol || '#ffe070'; q.fillText(o.big, 550, 290); } tex.needsUpdate = true; };
  B.lines = (lines, k = 1, o = {}) => { k = Math.round(Math.min(1, Math.max(0, k)) * 30) / 30; const key = 'L' + lines.join('|') + k; if (key === last) return; last = key; q.fillStyle = '#2a5a3a'; q.fillRect(0, 0, 1100, 460); q.fillStyle = 'rgba(255,255,255,0.06)'; for (let i = 0; i < 40; i++) q.fillRect((i * 97) % 1100, (i * 53) % 460, 120, 3);
    const tot = lines.reduce((a, l) => a + l.length, 0); let n = Math.round(tot * k); q.fillStyle = '#f4f4ec'; q.textAlign = 'center'; q.textBaseline = 'middle'; lines.forEach((l, i) => { const fs = (o.sizes || [])[i] || (i === 0 ? 120 : 74); q.font = `900 ${fs}px ${WORLD_FONT}`; q.fillText(l.slice(0, Math.max(0, n)), 550, lines.length === 1 ? 230 : 130 + i * 170); n -= l.length; }); tex.needsUpdate = true; };
  B.tipW = (n, k = 1) => { const [x, y] = cell(Math.max(0, n - 1)); const xx = x - cw * 0.42 + cw * 0.84 * k; B.updateMatrixWorld(true); return B.localToWorld(V((xx / 1100 - 0.5) * W, (0.5 - (y - 8) / 460) * H, 0.2)); };
  B.lineTip = (i, k, nLines = 2) => { B.updateMatrixWorld(true); const y = nLines === 1 ? 230 : 130 + i * 170; return B.localToWorld(V((k - 0.5) * W * 0.7, (0.5 - y / 460) * H, 0.2)); }; return B; }
