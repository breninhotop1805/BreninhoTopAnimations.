// EP13 "Parede invisível" — props.
//  invisWall : the invisible wall (additive grid shader; ripples where something hits it: hits = [[pos, t0, scale]], reveal = faint glow)
//  crack     : the "missing texture" crack (magenta/black checker pixels flickering) — set(k grow, t, flare)
//  cursor3d  : the giant mouse arrow (white with black outline)
//  conSign   : EM CONSTRUÇÃO barrier whose plate flips to BEM-VINDO — set(k)
//  rocket, rod (fishing rod + line + bobber), kidDrawing (crayon: house, sun, stick figure), balloonD (balloon + taped drawing),
//  officeChair (tips back), jacket, dissolver (clipping cut + scan ring) for buildings vanishing / rebuilding block by block.
import * as THREE from 'three';
import { mat, bx, obst, canvasTex, textTex, WORLD_FONT } from './kit.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const dyn = g => { g.traverse(o => { o.userData.dyn = true; o.userData.noOcc = true; }); return g; };
// ---------------- INVISIBLE WALL ----------------
export function invisWall(w, h, o = {}) { const N = 8; const u = { hits: { value: Array.from({ length: N }, () => new THREE.Vector4(0, 0, 0, -99)) }, hs: { value: new Array(N).fill(1) }, time: { value: 0 }, reveal: { value: 0 }, size: { value: new THREE.Vector2(w, h) }, cell: { value: o.cell || 1.6 }, col: { value: new THREE.Color(o.col || '#8ae8ff') } };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
    vertexShader: 'varying vec3 vW; varying vec2 vUv; void main(){ vUv = uv; vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform vec4 hits[${N}]; uniform float hs[${N}]; uniform float time, reveal, cell; uniform vec2 size; uniform vec3 col; varying vec3 vW; varying vec2 vUv;
      void main(){ vec2 q = vUv*size; vec2 g = abs(fract(q/cell) - 0.5)*cell; float line = 1.0 - smoothstep(0.0, 0.07, cell*0.5 - max(g.x, g.y));
        float a = 0.0; for (int i = 0; i < ${N}; i++) { vec4 H = hits[i]; float age = time - H.w; if (age < 0.0 || age > 3.5) continue; float s = hs[i]; float r = distance(vW, H.xyz);
          float front = age * 16.0 * s; float ring = exp(-pow((r - front) / (1.6 * s), 2.0)) * exp(-age * 1.1); float core = exp(-r / (2.2 * s)) * exp(-age * 1.8);
          a += ring * (0.25 + line * 1.4) + core * (0.6 + line * 1.2); }
        a += reveal * (0.05 + line * 0.55) * (0.8 + 0.2 * sin(time * 2.0 + q.y * 0.35 + q.x * 0.2));
        float edge = smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.85, vUv.y); gl_FragColor = vec4(col * a * edge, 1.0); }` });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.name = 'parede-invisivel'; p.userData.noOcc = true; p.userData.noQA = true; p.renderOrder = 6;
  p.userData.set = (t, hits = [], reveal = 0) => { u.time.value = t; u.reveal.value = reveal; for (let i = 0; i < N; i++) { const H = hits[i]; if (H) { u.hits.value[i].set(H[0].x, H[0].y, H[0].z, H[1]); u.hs.value[i] = H[2] ?? 1; } else u.hits.value[i].w = -99; } };
  p.userData.set(0); return p; }
// ---------------- THE CRACK (missing-texture checker pixels) ----------------
export function crack(o = {}) { const g = new THREE.Group(); g.name = 'rachadura'; const cs = o.cell || 0.36, H = o.h || 6.4, W = o.w || 2.6; const cells = [];
  for (let iy = 0; iy * cs < H; iy++) for (let ix = -Math.ceil(W / cs); ix <= Math.ceil(W / cs); ix++) { const y = iy * cs + cs / 2, x = ix * cs; const v = (y - H / 2) / (H / 2);
    const zig = 0.45 * Math.sin(y * 1.9) + 0.25 * Math.sin(y * 4.3 + 1); const hw = (W / 2) * Math.max(0, 1 - Math.pow(Math.abs(v), 1.6)) + 0.18; const d = Math.abs(x - zig);
    if (d > hw) continue; const edge = d > hw - cs * 1.2; cells.push({ x, y, edge, rank: Math.abs(v) * 0.7 + (d / hw) * 0.3, h: (Math.sin(ix * 12.9898 + iy * 78.233) * 43758.5453) % 1 }); }
  const geo = new THREE.PlaneGeometry(cs * 0.98, cs * 0.98); const m = new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide }); const im = new THREE.InstancedMesh(geo, m, cells.length); g.add(im); im.frustumCulled = false;
  const cMag = new THREE.Color('#ff2ad8').multiplyScalar(1.6), cBlk = new THREE.Color('#12061a'), cCy = new THREE.Color('#8af4ff').multiplyScalar(1.8), cW = new THREE.Color('#ffffff').multiplyScalar(1.8);
  cells.forEach((c, i) => { const ix = Math.round(c.x / cs), iy = Math.round((c.y - cs / 2) / cs); im.setColorAt(i, c.edge ? (Math.abs(c.h) > 0.5 ? cCy : cMag) : ((ix + iy) % 2 ? cMag : cBlk)); });
  const glow = new THREE.PointLight('#ff4ae8', 0, 14, 1.6); glow.position.set(0, H / 2, 0.8); g.add(glow);
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3();
  g.userData.set = (k, t = 0, flare = 0) => { const tick = Math.floor(t * 12); let n = 0; cells.forEach((c, i) => { const hsh = Math.abs(Math.sin((i + 1) * 91.7 + tick * 13.13) * 4375.5) % 1; let on = k > c.rank ? 1 : 0;
      if (on && c.edge && hsh < 0.38) on = 0; if (on && !c.edge && hsh < 0.08) on = 0; const sc = on ? (1 + flare * 0.25 * (c.edge ? 1 : 0.4)) : 0.0001; const jx = c.edge && on ? (hsh - 0.5) * 0.06 : 0;
      P.set(c.x + jx, c.y, 0); S.set(sc, sc, 1); M4.compose(P, Q, S); im.setMatrixAt(i, M4); n += on; });
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; glow.intensity = (k > 0.02 ? 10 + 30 * flare : 0) * (0.8 + 0.2 * Math.sin(t * 23)); glow.visible = k > 0.02; g.visible = k > 0.001; };
  g.userData.H = H; g.userData.set(0); return dyn(g); }
// ---------------- GIANT CURSOR ----------------
export function cursor3d(o = {}) { const g = new THREE.Group(); g.name = 'cursor'; const pts = [[0, 0], [0, -16], [4, -12.4], [6.6, -18.4], [9.4, -17.2], [6.9, -11.5], [11.6, -11.4]];
  const shape = (k, off) => { const s = new THREE.Shape(); const cx = 4.5, cy = -10.5; pts.forEach(([x, y], i) => { const X = (cx + (x - cx) * k) / 16, Y = (cy + (y - cy) * k) / 16 + off; i ? s.lineTo(X, Y) : s.moveTo(X, Y); }); s.closePath(); return s; };
  const wm = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.35, roughness: 0.4 }); const km = new THREE.MeshStandardMaterial({ color: '#0c0c10', roughness: 0.5 });
  const w = new THREE.Mesh(new THREE.ExtrudeGeometry(shape(1, 0), { depth: 0.06, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }), wm); w.position.z = 0.03; g.add(w);
  const k = new THREE.Mesh(new THREE.ExtrudeGeometry(shape(1.22, -0.012), { depth: 0.05, bevelEnabled: false }), km); k.position.z = -0.03; g.add(k); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return dyn(g); }
// ---------------- CONSTRUCTION SIGN (flips to BEM-VINDO) ----------------
let SIGN_T = null; const signTex = () => SIGN_T ||= {
  front: canvasTex(768, 384, (q, w, h) => { q.fillStyle = '#ffc61a'; q.fillRect(0, 0, w, h); q.save(); q.beginPath(); q.rect(0, 0, w, h); q.rect(26, 26, w - 52, h - 52); q.clip('evenodd'); for (let i = -h; i < w + h; i += 48) { q.fillStyle = '#151515'; q.beginPath(); q.moveTo(i, 0); q.lineTo(i + 24, 0); q.lineTo(i + 24 - h, h); q.lineTo(i - h, h); q.fill(); } q.restore();
    q.fillStyle = '#151515'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = `900 92px ${WORLD_FONT}`; q.fillText('EM', w / 2, h * 0.36); q.font = `900 86px ${WORLD_FONT}`; q.fillText('CONSTRUÇÃO', w / 2, h * 0.64); }),
  back: canvasTex(768, 384, (q, w, h) => { const gr = q.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#36d06a'); gr.addColorStop(1, '#1a9a4a'); q.fillStyle = gr; q.fillRect(0, 0, w, h); q.strokeStyle = '#ffe14a'; q.lineWidth = 18; q.strokeRect(20, 20, w - 40, h - 40);
    q.fillStyle = '#ffe14a'; for (const [x, y] of [[70, 70], [w - 70, 70], [70, h - 70], [w - 70, h - 70]]) { q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 14 : 32; q.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } q.fill(); }
    q.fillStyle = '#ffffff'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = `900 112px ${WORLD_FONT}`; q.shadowColor = 'rgba(0,0,0,0.3)'; q.shadowOffsetY = 6; q.fillText('BEM-VINDO', w / 2, h / 2 + 4); }) };
export function signPlate(Wp = 3.4, Hp = 1.7) { const T = signTex(); const pl = new THREE.Group(); bx(pl, Wp + 0.16, Hp + 0.16, 0.12, '#2a2a30', 0, 0, 0, { r: 0.04 });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(Wp, Hp), new THREE.MeshStandardMaterial({ map: T.front, roughness: 0.6 })); f.position.z = 0.075; pl.add(f);
  const b = new THREE.Mesh(new THREE.PlaneGeometry(Wp, Hp), new THREE.MeshStandardMaterial({ map: T.back, roughness: 0.5, emissive: '#1a6a3a', emissiveIntensity: 0.25 })); b.position.z = -0.075; b.rotation.x = Math.PI; pl.add(b); return pl; }
export function conSign(p, x, z, ry = 0) { const g = new THREE.Group(); g.name = 'placa'; p.add(g); g.position.set(x, 0, z); g.rotation.y = ry; const leg = '#e8e8e8';
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = bx(g, 0.14, 2.3, 0.14, leg, sx * 1.55, 1.1, sz * 0.32, { r: 0.02 }); l.rotation.x = -sz * 0.24; }
  const bar = bx(g, 3.6, 0.5, 0.1, new THREE.MeshStandardMaterial({ map: canvasTex(256, 32, (q, w, h) => { for (let i = 0; i < 16; i++) { q.fillStyle = i % 2 ? '#ffffff' : '#ff6a1a'; q.beginPath(); q.moveTo(i * 20, 0); q.lineTo(i * 20 + 20, 0); q.lineTo(i * 20 + 10, h); q.lineTo(i * 20 - 10, h); q.fill(); } }), roughness: 0.6 }), 0, 1.7, 0.0, { r: 0.03 });
  for (const sx of [-1, 1]) { const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.22, 12), mat('#ff8a1a', { em: '#ff8a1a', ei: 0.8 })); lamp.position.set(sx * 1.55, 2.4, 0); g.add(lamp); }
  const piv = new THREE.Group(); piv.position.set(0, 3.35, 0); g.add(piv); const post = bx(g, 0.12, 1.1, 0.12, '#2a2a30', 0, 2.5, 0, { r: 0 }); const pl = signPlate(); piv.add(pl);
  g.userData.set = (k, glow = 0) => { piv.rotation.x = Math.PI * k; pl.children[2].material.emissiveIntensity = 0.25 + glow; }; g.userData.piv = piv; g.userData.set(0); return g; }
// ---------------- ROCKET (science fair) ----------------
export function rocket() { const g = new THREE.Group(); g.name = 'foguete'; const body = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 5.2, 28), mat('#f4f4f8', { rough: 0.35 })); body.position.y = 3.3; g.add(body);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.9, 28), mat('#e8283a', { rough: 0.35 })); nose.position.y = 6.85; g.add(nose); const band = new THREE.Mesh(new THREE.CylinderGeometry(0.79, 0.82, 0.4, 28), mat('#2a62d8')); band.position.y = 1.4; g.add(band);
  const win_ = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.12, 20), mat('#8ad8ff', { metal: 0.3, rough: 0.1, em: '#2a6a9a', ei: 0.4 })); win_.rotation.x = Math.PI / 2; win_.position.set(0, 4.6, 0.76); g.add(win_); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.06, 8, 24), mat('#c8ccd4', { metal: 0.6 })); rim.position.set(0, 4.6, 0.83); g.add(rim);
  for (let i = 0; i < 4; i++) { const f = new THREE.Group(); f.rotation.y = i * Math.PI / 2 + Math.PI / 4; g.add(f); const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(1.1, -0.5); sh.lineTo(1.1, -1.2); sh.lineTo(0, -0.3); sh.closePath(); const fm = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false }), mat('#e8283a')); fm.position.set(0.7, 2.2, -0.06); f.add(fm); }
  const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 0.5, 20), mat('#3a3a44', { metal: 0.5 })); noz.position.y = 0.45; g.add(noz);
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.5, 2.4, 18), new THREE.MeshBasicMaterial({ color: '#ffb83a', toneMapped: false, transparent: true, opacity: 0.9, depthWrite: false })); flame.rotation.x = Math.PI; flame.position.y = -1.0; g.add(flame); const core = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.4, 14), new THREE.MeshBasicMaterial({ color: '#fff6c8', toneMapped: false, transparent: true, depthWrite: false })); core.rotation.x = Math.PI; core.position.y = -0.5; g.add(core);
  const fl = new THREE.PointLight('#ffa040', 0, 18, 1.6); fl.position.y = -1; g.add(fl);
  g.traverse(m => { if (m.isMesh && m !== flame && m !== core) m.castShadow = true; }); g.userData.fire = (k, t = 0) => { flame.visible = core.visible = k > 0.01; const f = 1 + 0.15 * Math.sin(t * 40) + 0.1 * Math.sin(t * 67); flame.scale.set(k, k * f, k); core.scale.set(k, k * f, k); fl.intensity = 40 * k; fl.visible = k > 0.01; };
  g.userData.fire(0); return dyn(g); }
export function launchPad(p, s, x, z) { const g = new THREE.Group(); p.add(g); g.position.set(x, 0, z); bx(g, 3.6, 0.5, 3.6, '#5a5a66', 0, 0.25, 0, { r: 0.08 }); bx(g, 3.0, 0.1, 3.0, mat('#f4c03a'), 0, 0.55, 0, { r: 0 }); for (const sx of [-1, 1]) { bx(g, 0.2, 4.2, 0.2, '#c8ccd4', sx * 1.5, 2.6, -1.5, { r: 0.02 }); } bx(g, 3.2, 0.18, 0.18, '#c8ccd4', 0, 4.6, -1.5, { r: 0.02 }); return g; }
// ---------------- FISHING ROD (grip at the origin, rod along +y), line + bobber are separate (drawn per frame) ----------------
export function rod() { const g = new THREE.Group(); g.name = 'vara'; const r = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.06, 6.2, 8), mat('#2a2a30', { rough: 0.4 })); r.position.y = 2.6; g.add(r); const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.0, 10), mat('#8a4a2a')); grip.position.y = -0.1; g.add(grip);
  const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.16, 16), mat('#d8d8e0', { metal: 0.6 })); reel.rotation.z = Math.PI / 2; reel.position.set(0.18, 0.5, 0); g.add(reel); g.userData.tip = V(0, 5.7, 0); return dyn(g); }
export function fishLine() { const g = new THREE.Group(); g.name = 'linha'; const lm = new THREE.MeshBasicMaterial({ color: '#f4f4f4' }); const tube = new THREE.Mesh(new THREE.BufferGeometry(), lm); g.add(tube);
  const bob = new THREE.Group(); g.add(bob); const top = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#e8283a')); bob.add(top); const bot = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat('#ffffff')); bob.add(bot);
  g.userData.bob = bob; g.userData.set = (a, b, sag = 1) => { const mid = a.clone().lerp(b, 0.5).add(V(0, -sag, 0)); const c = new THREE.QuadraticBezierCurve3(a, mid, b); tube.geometry.dispose(); tube.geometry = new THREE.TubeGeometry(c, 40, 0.022, 4, false); bob.position.copy(b); }; return dyn(g); }
// ---------------- KID DRAWING (crayon) ----------------
let DRAW_T = null; export const drawTex = () => DRAW_T ||= canvasTex(800, 600, (q, w, h) => { q.fillStyle = '#fffaf0'; q.fillRect(0, 0, w, h); q.lineCap = 'round'; q.lineJoin = 'round';
  const crayon = (col, wd, path) => { q.strokeStyle = col; q.lineWidth = wd; for (let k = 0; k < 2; k++) { q.beginPath(); path(k * 2.2); q.stroke(); } };
  q.fillStyle = 'rgba(80,200,90,0.85)'; q.beginPath(); q.moveTo(0, 500); for (let x = 0; x <= w; x += 40) q.lineTo(x, 500 + 10 * Math.sin(x * 0.05)); q.lineTo(w, h); q.lineTo(0, h); q.fill();
  // sun (top right) with rays
  q.fillStyle = '#ffd21a'; q.beginPath(); q.arc(650, 120, 62, 0, 7); q.fill(); crayon('#ff9a1a', 10, d => { for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; q.moveTo(650 + Math.cos(a) * (82 + d), 120 + Math.sin(a) * (82 + d)); q.lineTo(650 + Math.cos(a) * (122 + d), 120 + Math.sin(a) * (122 + d)); } });
  q.fillStyle = '#1a1a1a'; q.beginPath(); q.arc(630, 108, 7, 0, 7); q.arc(668, 108, 7, 0, 7); q.fill(); crayon('#1a1a1a', 6, () => { q.arc(650, 128, 24, 0.3, Math.PI - 0.3); });
  // house (left)
  q.fillStyle = '#ff7aa8'; q.fillRect(110, 300, 230, 200); crayon('#c83a6a', 9, d => { q.rect(110 + d, 300, 230, 200); }); q.fillStyle = '#e8283a'; q.beginPath(); q.moveTo(90, 305); q.lineTo(225, 185); q.lineTo(360, 305); q.closePath(); q.fill(); crayon('#a8182a', 9, d => { q.moveTo(90, 305 + d); q.lineTo(225, 185 + d); q.lineTo(360, 305 + d); });
  q.fillStyle = '#8a4a2a'; q.fillRect(200, 400, 54, 100); q.fillStyle = '#8ad0ff'; q.fillRect(136, 340, 52, 46); q.fillRect(266, 340, 52, 46); crayon('#2a62d8', 6, d => { q.rect(136 + d, 340, 52, 46); q.rect(266 + d, 340, 52, 46); });
  // stick figure (right) — red body + blue hat (it's HIM)
  crayon('#1a1a1a', 9, d => { q.moveTo(520 + d, 360); q.lineTo(520 + d, 440); q.moveTo(520, 440); q.lineTo(490, 500); q.moveTo(520, 440); q.lineTo(552, 500); q.moveTo(478, 384 + d); q.lineTo(562, 380 + d); });
  q.fillStyle = '#ffffff'; q.beginPath(); q.arc(520, 330, 30, 0, 7); q.fill(); crayon('#1a1a1a', 7, () => { q.arc(520, 330, 30, 0, 7); }); q.fillStyle = '#e8283a'; q.fillRect(504, 362, 32, 44);
  q.fillStyle = '#2a62d8'; q.fillRect(498, 268, 44, 34); q.fillRect(486, 298, 68, 9); q.fillStyle = '#1a1a1a'; q.beginPath(); q.arc(510, 326, 4, 0, 7); q.arc(530, 326, 4, 0, 7); q.fill(); crayon('#1a1a1a', 4, () => { q.arc(520, 336, 10, 0.3, Math.PI - 0.3); });
  for (let i = 0; i < 2200; i++) { q.fillStyle = `rgba(255,255,255,${0.05 + (i % 7) * 0.012})`; q.fillRect((i * 97) % w, (i * 61) % h, 3, 1); } });
// FLAT paper with the drawing (+z face), small tape strips at the top corners a bit in front (never coplanar)
export function kidDrawing(w = 1.6, o = {}) { const g = new THREE.Group(); g.name = 'desenho'; const h = w * 0.75; const pm = new THREE.MeshStandardMaterial({ map: drawTex(), roughness: 0.9, side: THREE.DoubleSide, color: o.old ? '#f4e8c8' : '#ffffff' });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 8, 1), pm); g.add(p); if (o.curl) { const pos = p.geometry.attributes.position; for (let i = 0; i < pos.count; i++) pos.setZ(i, 0.04 * w * Math.sin((pos.getX(i) / w + 0.5) * Math.PI)); pos.needsUpdate = true; p.geometry.computeVertexNormals(); }
  const tm = new THREE.MeshStandardMaterial({ color: '#f8f0c8', transparent: true, opacity: 0.85, roughness: 0.4 }); for (const sx of [-1, 1]) { const t = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.22, w * 0.07), tm); t.position.set(sx * w * 0.42, h * 0.47, 0.01 + (o.curl ? 0.04 * w : 0)); t.rotation.z = sx * 0.6; g.add(t); }
  g.userData.w = w; g.userData.h = h; return g; }
// balloon (props9 style) + the taped drawing hanging on the string
export function balloonD(col = '#e8283a') { const g = new THREE.Group(); g.name = 'balao'; const b = new THREE.Mesh(new THREE.SphereGeometry(0.62, 26, 20), new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.18, clearcoat: 1 })); b.scale.set(1, 1.18, 1); b.position.y = 2.7; b.castShadow = true; g.add(b);
  const knot = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.18, 8), mat(col)); knot.position.y = 1.92; g.add(knot); const hl = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6 })); hl.position.set(-0.22, 3.0, 0.5); hl.scale.set(1, 1.6, 0.4); g.add(hl);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.85, 4), mat('#f4f4f4')); st.position.y = 0.92; g.add(st); const d = kidDrawing(0.9, { curl: true }); d.position.set(0.0, 1.15, 0.04); d.rotation.y = 0.1; g.add(d); d.visible = false; g.userData.paper = d; return dyn(g); }
// ---------------- OFFICE CHAIR (pivot at the back wheel line so it can tip back) ----------------
export function officeChair(p, s, x, z, ry = 0) { const g = new THREE.Group(); g.name = 'cadeira-escritorio'; p.add(g); g.position.set(x, 0, z); g.rotation.y = ry; const tip = new THREE.Group(); tip.position.set(0, 0, -1.0); g.add(tip); const body = new THREE.Group(); body.position.set(0, 0, 1.0); tip.add(body);
  const dk = '#26262e'; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const leg = bx(body, 0.22, 0.16, 1.2, dk, Math.sin(a) * 0.55, 0.3, Math.cos(a) * 0.55, { r: 0.04 }); leg.rotation.y = a; const w = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), mat('#111')); w.position.set(Math.sin(a) * 1.1, 0.15, Math.cos(a) * 1.1); body.add(w); }
  const gas = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.5, 12), mat('#c8ccd4', { metal: 0.7 })); gas.position.y = 0.6; body.add(gas);
  bx(body, 2.0, 0.3, 1.9, '#e8283a', 0, 1.0, 0, { r: 0.12 }); bx(body, 1.9, 2.6, 0.3, '#e8283a', 0, 2.6, -0.95, { r: 0.14 }); bx(body, 0.2, 0.9, 0.2, dk, 0, 1.4, -1.22, { r: 0.03 });
  for (const sx of [-1, 1]) { bx(body, 0.16, 0.6, 0.16, dk, sx * 1.02, 1.42, 0.0, { r: 0.03 }); bx(body, 0.24, 0.12, 1.1, dk, sx * 1.02, 1.77, 0.05, { r: 0.04 }); }
  if (s) obst(s, body, 'cadeira', true); g.userData.seat = 1.15; g.userData.body = body; g.userData.set = (k, spin = 0) => { tip.rotation.x = -k; body.rotation.y = spin; }; return g; }
// ---------------- JACKET (thrown) ----------------
export function jacket(col = '#2a2f3a') { const g = new THREE.Group(); g.name = 'paleto'; const m = mat(col, { rough: 0.7 }); const b = bx(g, 1.9, 2.2, 0.28, m, 0, 0, 0, { r: 0.1 }); for (const sx of [-1, 1]) { const s = bx(g, 0.5, 2.0, 0.3, m, sx * 1.15, 0.1, 0, { r: 0.12 }); s.rotation.z = sx * 0.25; const lp = bx(g, 0.34, 1.1, 0.05, '#1a1e28', sx * 0.32, 0.45, 0.16, { r: 0.02 }); lp.rotation.z = -sx * 0.3; }
  bx(g, 0.5, 1.2, 0.05, '#ffffff', 0, 0.5, 0.15, { r: 0.02 }); return dyn(g); }
// ---------------- DISSOLVER: a building erased (or rebuilt) top-down, "block by block" ----------------
// clipping plane y <= cut (quantised in 1.2 steps) + a glowing scan ring at the cut. objs = groups/meshes; box = world Box3 of the building.
export function dissolver(objs, box, o = {}) { const plane = new THREE.Plane(V(0, -1, 0), 1e4); const mats = new Map();
  for (const ob of objs) ob.traverse(m => { if (!m.isMesh || m.isSprite) return; const k = m.material; if (Array.isArray(k)) return; if (!mats.has(k)) { const c = k.clone(); c.clippingPlanes = [plane]; c.clipShadows = true; c.side = k.side; mats.set(k, c); } m.material = mats.get(k); });
  const ring = new THREE.Group(); const rm = new THREE.MeshBasicMaterial({ color: o.col || '#9af0ff', toneMapped: false, transparent: true, opacity: 0.9, depthWrite: false }); const sz = box.getSize(V(0, 0, 0)), c = box.getCenter(V(0, 0, 0)); const m_ = 0.35;
  for (const [w, d, x, z] of [[sz.x + m_ * 2, 0.16, 0, sz.z / 2 + m_], [sz.x + m_ * 2, 0.16, 0, -sz.z / 2 - m_], [0.16, sz.z + m_ * 2, sz.x / 2 + m_, 0], [0.16, sz.z + m_ * 2, -sz.x / 2 - m_, 0]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, d), rm); b.position.set(x, 0, z); ring.add(b); }
  ring.position.set(c.x, 0, c.z); dyn(ring); ring.userData.noQA = true; const H = box.max.y, Y0 = Math.max(0, box.min.y); const step = o.step || 1.2;
  const api = { objs, plane, ring, box, H, cutY: H + 10, set(k) { const y = k <= 0 ? H + 10 : k >= 1 ? Y0 - 0.5 : Y0 + Math.ceil((H - Y0) * (1 - k) / step) * step; plane.constant = y; api.cutY = y; ring.visible = k > 0.001 && k < 0.999; ring.position.y = y + 0.05; rm.opacity = 0.9 * Math.sin(Math.PI * Math.min(1, Math.max(0, k))) ** 0.3; for (const ob of objs) ob.visible = k < 0.999; } };
  api.set(0); return api; }
