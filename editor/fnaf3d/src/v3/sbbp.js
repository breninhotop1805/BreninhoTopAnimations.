// Video 7 rev2 — ESTUDIO DE DESIGN da Fazbear (sem mapa): quadro de cortica com as artes conceituais (esbocos gerados dos
// proprios modelos 3D: contorno a lapis + marcador colorido), prancheta com a folha do Glamrock Bonnie, luminaria.
// Planos: 'quadro' 11,86–13,62 (travelling lateral nas artes; termina no espaco vazio do Bonnie, canto rasgado),
// 'carimbo' 13,62–15,62 (folha do Bonnie na prancheta; CARIMBO "CORTADO" desce em "cortada" 14,66),
// 'apaga' 15,62–17,60 (a luminaria pisca e morre sobre a folha carimbada; pull-out; apagao).
import * as THREE from 'three';
import { clamp, smooth, hash } from '../core.js';
import { pose } from '../anim.js';
import { V } from '../v2/common.js';
import { path, whip5, rl } from './cam5.js';
import { guitar, wearGuitar, armTo, puffs } from './sbkit.js';
import { canvasTex, star } from './sbprops.js';

const sm = (t, a, b) => smooth(rl(t, a, b));
const shk = (a, t) => (a > 0.005 ? V(0.02 * a * Math.sin(t * 91), 0.016 * a * Math.cos(t * 77)) : undefined);
const TC = 14.66;   // impacto do carimbo

// ---- esboco de conceito a partir do modelo 3D (render num alvo fora da tela, depois composto em papel no canvas)
function sketch(ctx, c, name, col, opts = {}) {
  const { renderer } = ctx; const W = 512, H = 720;
  const tmp = new THREE.Scene(); const par = c.root.parent; tmp.add(c.root); c.root.visible = true;
  tmp.add(new THREE.HemisphereLight(0xffffff, 0x8a8a9a, 1.6)); const dl = new THREE.DirectionalLight(0xffffff, 2.2); dl.position.set(2, 4, 5); tmp.add(dl);
  pose(c, 1.0, { pos: V(0, 0, 0), yaw: opts.yaw ?? 0.35, expr: 0.8, look: V(1.5, c.height * 0.9, 6), lookW: 0.6, guard: true, ...(opts.pose || {}) });
  if (opts.after) opts.after(c, tmp);
  c.root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(c.root); const ctr = box.getCenter(V()), sz = box.getSize(V());
  const cam = new THREE.PerspectiveCamera(24, W / H, 0.1, 100); const d = (sz.y * 0.62) / Math.tan(THREE.MathUtils.degToRad(12));
  cam.position.set(ctr.x + d * 0.08, ctr.y + sz.y * 0.05, ctr.z + d); cam.lookAt(ctr.x, ctr.y - sz.y * 0.02, ctr.z);
  const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4 }); const prevCol = renderer.getClearColor(new THREE.Color()), prevA = renderer.getClearAlpha();
  const read = () => { const b = new Uint8Array(W * H * 4); renderer.readRenderTargetPixels(rt, 0, 0, W, H, b); return b; };
  renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(tmp, cam); const colBuf = read();
  renderer.setRenderTarget(null); renderer.setClearColor(prevCol, prevA); rt.dispose();
  par.add(c.root); c.root.visible = false;
  const toCanvas = (buf, f) => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); const im = g.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = ((H - 1 - y) * W + x) * 4, o = (y * W + x) * 4; f(buf, i, im.data, o); } g.putImageData(im, 0, 0); return cv; };
  const gam = v => Math.round(255 * Math.pow(v / 255, 1 / 2.2));
  const colCv = toCanvas(colBuf, (b, i, d, o) => { d[o] = gam(b[i]); d[o + 1] = gam(b[i + 1]); d[o + 2] = gam(b[i + 2]); d[o + 3] = b[i + 3]; });
  // contorno a lapis: Sobel na luminancia + alfa do render colorido
  const lum = new Float32Array(W * H), al = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = ((H - 1 - y) * W + x) * 4; lum[y * W + x] = (0.3 * gam(colBuf[i]) + 0.59 * gam(colBuf[i + 1]) + 0.11 * gam(colBuf[i + 2])) / 255; al[y * W + x] = colBuf[i + 3] / 255; }
  const lineCv = document.createElement('canvas'); lineCv.width = W; lineCv.height = H; { const g = lineCv.getContext('2d'); const im = g.createImageData(W, H);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x;
      const sx = (A, o) => (A[k - W + 1] + 2 * A[k + 1] + A[k + W + 1]) - (A[k - W - 1] + 2 * A[k - 1] + A[k + W - 1]);
      const sy = A => (A[k + W - 1] + 2 * A[k + W] + A[k + W + 1]) - (A[k - W - 1] + 2 * A[k - W] + A[k - W + 1]);
      const e = Math.min(1, 2.2 * Math.hypot(sx(al), sy(al)) + 1.6 * al[k] * Math.max(0, Math.hypot(sx(lum), sy(lum)) - 0.12));
      const o = k * 4; im.data[o] = 34; im.data[o + 1] = 36; im.data[o + 2] = 48; im.data[o + 3] = Math.round(255 * Math.pow(e, 0.8)); }
    g.putImageData(im, 0, 0); }
  // papel
  return canvasTex(W, H, (g) => {
    g.fillStyle = '#f3ecdc'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(120,100,70,${0.03 * hash(i * 1.7)})`; g.fillRect(hash(i * 3.1) * W, hash(i * 5.3) * H, 2, 2); }
    g.strokeStyle = 'rgba(90,110,160,0.18)'; g.lineWidth = 1; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(W / 2 + (hash(i) - 0.5) * 80, 120 + i * 62, 60 + 40 * hash(i + 3), 22, 0, 0, 6.28); g.stroke(); }
    g.beginPath(); g.moveTo(W / 2, 40); g.lineTo(W / 2, H - 60); g.stroke();
    g.save(); g.globalAlpha = 0.6; g.globalCompositeOperation = 'multiply'; g.drawImage(colCv, 0, 20); g.restore();
    g.drawImage(lineCv, 0, 20); g.globalAlpha = 0.5; g.drawImage(lineCv, 1, 21); g.globalAlpha = 1;
    g.fillStyle = '#26324e'; g.font = 'bold italic 44px "Comic Sans MS", "Segoe Print", cursive'; g.fillText(name, 26, 60);
    g.fillStyle = col; g.fillRect(26, 72, Math.min(420, g.measureText(name).width), 6);
    g.fillStyle = 'rgba(38,50,78,0.8)'; g.font = 'italic 22px "Comic Sans MS", cursive'; (opts.notes || []).forEach((n, i) => g.fillText(n, 30 + (i % 2) * 250, H - 70 + Math.floor(i / 2) * 28));
    g.fillStyle = 'rgba(38,50,78,0.55)'; g.font = '18px Arial'; g.fillText('FAZBEAR ENT. — DESIGN DEPT.', W - 290, H - 18);
    if (opts.extra) opts.extra(g, W, H);
  });
}

export async function build(ctx) {
  const { C, L, scene } = ctx;
  ctx.map.visible = false;
  for (const c of Object.values(C)) c.root.visible = false;
  // ---- sala
  const woodTex = canvasTex(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { const y = i * 64; g.fillStyle = `hsl(25, 38%, ${22 + 6 * hash(i * 2.3)}%)`; g.fillRect(0, y, w, 64);
      for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(30,15,5,${0.15 + 0.15 * hash(i * 9 + k)})`; g.beginPath(); const yy = y + hash(i * 31 + k) * 64; g.moveTo(0, yy); g.bezierCurveTo(w / 3, yy + 4, 2 * w / 3, yy - 4, w, yy); g.stroke(); }
      g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(0, y, w, 2); } }); woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping; woodTex.repeat.set(3, 3);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.55 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const wallTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#2c3a52'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,210,90,0.09)'; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { star(g, x * 128 + 64 + (y % 2) * 32, y * 128 + 64, 22); g.fill(); } }); wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping; wallTex.repeat.set(4, 2);
  const wallM = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.9 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(10, 4.2), wallM); back.position.set(0, 2.1, -2.6); back.receiveShadow = true; scene.add(back);
  const left = new THREE.Mesh(new THREE.PlaneGeometry(8, 4.2), wallM); left.position.set(-3.4, 2.1, 1.4); left.rotation.y = Math.PI / 2; scene.add(left);
  const right = new THREE.Mesh(new THREE.PlaneGeometry(8, 4.2), wallM); right.position.set(3.6, 2.1, 1.4); right.rotation.y = -Math.PI / 2; scene.add(right);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), new THREE.MeshStandardMaterial({ color: 0x1a1a22 })); ceil.position.set(0, 4.2, 1.4); ceil.rotation.x = Math.PI / 2; scene.add(ceil);
  const base = new THREE.Mesh(new THREE.BoxGeometry(10, 0.14, 0.04), new THREE.MeshStandardMaterial({ color: 0x14141c })); base.position.set(0, 0.07, -2.58); scene.add(base);
  // placa do departamento
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.42), new THREE.MeshStandardMaterial({ map: canvasTex(760, 168, (g, w, h) => { g.fillStyle = '#121624'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffd23a'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#ffd23a'; star(g, 70, h / 2, 44); g.fill(); g.font = 'bold 50px Arial'; g.fillText('FAZBEAR ENTERTAINMENT', 130, 76); g.fillStyle = '#9ec8ff'; g.font = 'bold 34px Arial'; g.fillText('DEPARTAMENTO DE DESIGN', 130, 130); }), emissive: 0xffffff, emissiveIntensity: 0.15, emissiveMap: null }));
  plate.position.set(0.3, 3.55, -2.57); scene.add(plate);
  // ---- quadro de cortica + artes
  const cork = canvasTex(512, 300, (g, w, h) => { g.fillStyle = '#a7784a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${60 + 80 * hash(i)},${40 + 50 * hash(i + 1)},20,${0.35 * hash(i * 2.2)})`; g.fillRect(hash(i * 3.3) * w, hash(i * 7.7) * h, 2, 2); } });
  const board = new THREE.Group(); scene.add(board); board.position.set(0, 2.0, -2.55);
  const bf = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.9, 0.05), new THREE.MeshStandardMaterial({ map: cork, roughness: 1 })); bf.receiveShadow = true; board.add(bf);
  const frm = new THREE.MeshStandardMaterial({ color: 0x3a2414, roughness: 0.6 }); [[0, 0.98, 3.5, 0.07], [0, -0.98, 3.5, 0.07], [-1.73, 0, 0.07, 2.0], [1.73, 0, 0.07, 2.0]].forEach(([x, y, w, h]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), frm); m.position.set(x, y, 0.02); board.add(m); });
  const pinM = [0xff3a4a, 0x3ab0ff, 0xffd23a, 0x5aff8a].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.3 }));
  const sheet = (tex, x, y, rot, w = 0.6, h = 0.84, pin = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, color: 0xdcd6ca })); m.position.set(x, y, 0.035); m.rotation.z = rot; m.receiveShadow = true; board.add(m);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), pinM[pin % 4]); p.position.set(x + Math.sin(-rot) * h * 0.44, y + Math.cos(rot) * h * 0.44, 0.06); board.add(p); return m; };
  const G = guitar(scene, 1.6);
  const arts = [
    ['gfreddy', 'GLAMROCK FREDDY', '#3a7bff', { notes: ['vocalista principal', 'chapéu + microfone'], yaw: 0.3 }],
    ['gchica', 'GLAMROCK CHICA', '#ff5ab4', { notes: ['teclado', 'pulseiras'], yaw: -0.3 }],
    ['roxy', 'ROXANNE WOLF', '#9a5bff', { notes: ['guitarra/teclado', 'pista de corrida'], yaw: 0.35 }],
    ['monty', 'MONTGOMERY GATOR', '#4cc84a', { notes: ['baixo', 'óculos de estrela'], yaw: -0.35 }]];
  const X0 = [-1.32, -0.66, 0.0, 0.66];
  arts.forEach(([n, name, col, o], i) => { if (!C[n]) return; const tex = sketch(ctx, C[n], name, col, o); sheet(tex, X0[i], i % 2 ? -0.05 : 0.12, (hash(i * 4.4) - 0.5) * 0.1, 0.6, 0.84, i); });
  // espaco vazio do Bonnie: so o alfinete e o canto rasgado
  const torn = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#f3ecdc'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w * 0.7, h * 0.35); g.lineTo(w * 0.85, h * 0.55); g.lineTo(w * 0.3, h * 0.7); g.lineTo(0, h); g.closePath(); g.fill(); g.fillStyle = 'rgba(58,123,255,0.6)'; g.fillRect(10, 20, 60, 5); });
  const tornM = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), new THREE.MeshStandardMaterial({ map: torn, transparent: true })); tornM.position.set(1.22, 0.5, 0.036); board.add(tornM);
  const emptyPin = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), pinM[1]); emptyPin.position.set(1.32, 0.54, 0.06); board.add(emptyPin);
  const shadowRect = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.82), new THREE.MeshBasicMaterial({ color: 0xe8c99a, transparent: true, opacity: 0.45 })); shadowRect.position.set(1.32, 0.12, 0.028); board.add(shadowRect);
  const post = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.26), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#ffe45a'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(0, 0, w, 40);
    g.fillStyle = '#c0182c'; g.font = 'bold 54px "Comic Sans MS", cursive'; g.textAlign = 'center'; g.fillText('BONNIE', w / 2, 120); g.fillText('???', w / 2, 190); }), roughness: 0.8 }));
  post.position.set(1.34, 0.02, 0.04); post.rotation.z = 0.12; board.add(post);
  // ---- folha do Bonnie (com guitarra no esboco) e a prancheta
  const bonTex = sketch(ctx, C.gbonnie, 'GLAMROCK BONNIE', '#3a7bff', { yaw: 0.25, notes: ['guitarra azul', 'baixista/guitarrista'],
    after: (c, tmp) => { tmp.add(G.g); const w = wearGuitar(c, G, { t: 0.3, strum: 0, fret: 0.4 }); armTo(c, 'L', w.L, V(0.6, -0.5, -0.4).normalize()); armTo(c, 'R', w.R, V(-0.7, -0.5, -0.3).normalize()); } });
  scene.add(G.g); G.off();
  const TAB = new THREE.Group(); scene.add(TAB); TAB.position.set(0.2, 0, 0.2);
  const woodM = new THREE.MeshStandardMaterial({ color: 0x6b4a2e, roughness: 0.5 }), metalM = new THREE.MeshStandardMaterial({ color: 0x9aa0aa, metalness: 0.9, roughness: 0.3 });
  const top = new THREE.Group(); TAB.add(top); top.position.set(0, 0.98, 0); top.rotation.x = -0.26;
  const board2 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.04, 1.05), new THREE.MeshStandardMaterial({ color: 0xe8e6df, roughness: 0.7 })); board2.castShadow = board2.receiveShadow = true; top.add(board2);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.06, 0.05), woodM); edge.position.set(0, 0.0, 0.55); top.add(edge);
  [[-0.65, -0.4], [0.65, -0.4], [-0.65, 0.4], [0.65, 0.4]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.95, 10), metalM); l.position.set(x, 0.47, z * (x > 0 ? 1 : 1)); l.castShadow = true; TAB.add(l); });
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.86), new THREE.MeshStandardMaterial({ map: bonTex, roughness: 0.95, color: 0xcfc8ba })); paper.rotation.x = -Math.PI / 2; paper.rotation.z = 0.05; paper.position.set(0.0, 0.025, 0.02); paper.receiveShadow = true; top.add(paper);
  const ruler = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.008, 0.9), new THREE.MeshStandardMaterial({ color: 0xd8e4ff, transparent: true, opacity: 0.7 })); ruler.position.set(0.48, 0.026, 0.0); ruler.rotation.y = 0.1; top.add(ruler);
  const pencils = [0xffd23a, 0x3a7bff, 0xff5ab4, 0x4cc84a].map((c, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.19, 6).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: c })); m.position.set(-0.52 + 0.02 * i, 0.03, 0.25 + 0.04 * i); m.rotation.y = 0.3 + 0.25 * i; top.add(m); return m; });
  const eraser = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.03), new THREE.MeshStandardMaterial({ color: 0xff8aa0 })); eraser.position.set(-0.4, 0.035, -0.1); top.add(eraser);
  // tinta do carimbo (aparece no impacto)
  const inkTex = canvasTex(640, 260, (g, w, h) => { g.translate(w / 2, h / 2); g.rotate(-0.12); g.strokeStyle = '#d0102a'; g.lineWidth = 16; g.strokeRect(-290, -95, 580, 190); g.lineWidth = 5; g.strokeRect(-268, -73, 536, 146);
    g.fillStyle = '#d0102a'; g.font = 'bold 118px Arial Black, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CORTADO', 0, 6);
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${0.5 * hash(i * 1.3)})`; g.fillRect(-300 + 600 * hash(i * 2.7), -110 + 220 * hash(i * 9.1), 3 + 5 * hash(i), 2 + 3 * hash(i + 4)); } });
  const ink = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.236), new THREE.MeshStandardMaterial({ map: inkTex, transparent: true, roughness: 0.6, emissive: 0x5a0008, emissiveMap: inkTex, polygonOffset: true, polygonOffsetFactor: -2 })); ink.rotation.x = -Math.PI / 2; ink.position.set(0.0, 0.028, 0.02); top.add(ink);
  // carimbo (cabo de madeira + base com borracha vermelha)
  const stamp = new THREE.Group(); top.add(stamp);
  const sBase = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.07, 0.25), new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: 0.5 })); sBase.position.y = 0.06; stamp.add(sBase);
  const rub = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.02, 0.23), new THREE.MeshStandardMaterial({ color: 0xb00c20, roughness: 0.7 })); rub.position.y = 0.015; stamp.add(rub);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.14, 16), new THREE.MeshStandardMaterial({ color: 0x7a4a24, roughness: 0.4 })); neck.position.y = 0.16; stamp.add(neck);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 14), new THREE.MeshStandardMaterial({ color: 0x8a5228, roughness: 0.35 })); knob.position.y = 0.27; stamp.add(knob);
  stamp.traverse(o => { if (o.isMesh) o.castShadow = true; });
  // luminaria articulada (presa na prancheta, cabeca sobre a folha)
  const lamp = new THREE.Group(); TAB.add(lamp); lamp.position.set(-0.85, 1.05, -0.45);
  const lm = new THREE.MeshStandardMaterial({ color: 0x1f6dff, metalness: 0.4, roughness: 0.35 });
  const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.75, 10).translate(0, 0.375, 0), lm); arm1.rotation.z = -0.35; lamp.add(arm1);
  const j = V(Math.sin(0.35) * 0.75, Math.cos(0.35) * 0.75, 0);
  const arm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.7, 10).translate(0, 0.35, 0), lm); arm2.position.copy(j); arm2.rotation.z = -1.85; arm2.rotation.x = 0.3; lamp.add(arm2);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.24, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0x1f6dff, metalness: 0.4, roughness: 0.35, side: THREE.DoubleSide }));
  const hp = j.clone().add(V(Math.sin(1.85) * 0.7, Math.cos(1.85) * 0.7 * Math.cos(0.3), Math.cos(1.85) * 0.0 + 0.7 * Math.sin(0.3) * 0.3)); head.position.copy(hp); head.rotation.z = 0.5; lamp.add(head);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffd9a0, emissiveIntensity: 3 })); bulb.position.copy(hp).add(V(0.03, -0.08, 0)); lamp.add(bulb);
  // prateleira com fichario, caneca, papeis amassados (riqueza)
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.05, 0.3), woodM); shelf.position.set(-2.4, 1.6, -2.42); scene.add(shelf);
  for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32 + 0.08 * hash(i), 0.24), new THREE.MeshStandardMaterial({ color: [0x3a7bff, 0xff5ab4, 0x4cc84a, 0x9a5bff, 0xffd23a][i % 5], roughness: 0.6 })); b.position.set(-3.0 + i * 0.1, 1.79 + 0.04 * hash(i), -2.42); scene.add(b); }
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.11, 16), new THREE.MeshStandardMaterial({ color: 0xf4f0ea, roughness: 0.3 })); mug.position.set(0.62, 0.06, -0.32); top.add(mug);
  for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.06 + 0.02 * hash(i), 1), new THREE.MeshStandardMaterial({ color: 0xeee6d4, roughness: 0.9, flatShading: true })); b.position.set(-1.2 + 2.4 * hash(i * 3.3), 0.06, -0.2 + 1.6 * hash(i * 5.1)); b.rotation.set(i, i * 2, i * 3); scene.add(b); }
  const dust = puffs(scene, 30, 0xffd9a0, true);
  ctx.extraReset = () => { dust.off(); };
  ctx.checkAllow = () => true;
  // ---- luzes
  const bulbW = () => bulb.getWorldPosition(V());
  const paperW = () => paper.getWorldPosition(V());
  const room = (lampK = 1, roomK = 1) => {
    L.hemi.intensity = 0.32 * roomK; L.hemi.color.set(0x8aa0d8); L.hemi.groundColor.set(0x1a1008);
    const b = bulbW(), pw = paperW();
    L.spot(L.key, b, pw, 0.9 * lampK, 0xffd2a0, 0.75); L.key.distance = 4; L.key.penumbra = 0.6;
    L.spot(L.rim, V(3.0, 3.6, 2.6), V(0, 1.6, -2.4), 9 * roomK, 0x7aa8ff, 0.5); L.rim.distance = 12;     // luar da janela
    L.ac(0, V(-2.5, 3.6, 1.2), V(-0.6, 2.0, -2.5), 7 * roomK, 0xffc890, 0.45); L.acc[0].distance = 9;      // luz de trilho no quadro
    L.ac(1, V(1.8, 3.6, 1.2), V(0.9, 2.0, -2.5), 7 * roomK, 0xffc890, 0.45); L.acc[1].distance = 9;
    L.pt(0, b.clone().add(V(0, 0.05, 0.1)), 0.25 * lampK, 0xffd2a0, 2.5);
    bulb.material.emissiveIntensity = 3 * lampK;
  };
  const SH = [];
  // ===== 10) 11,86 – 13,62 "Muita gente acreditou que ele era apenas uma arte…" — travelling lateral nas artes do quadro
  {
    const KC = [
      { t: 11.86, p: V(-1.55, 2.25, -1.35), l: V(-1.05, 2.05, -2.55), f: 42 },
      { t: 12.8, p: V(-0.2, 2.05, -1.45), l: V(0.2, 1.95, -2.55), f: 44 },
      { t: 13.62, p: V(1.15, 2.2, -1.2), l: V(1.32, 2.1, -2.55), f: 40 }];
    SH.push({ name: 'quadro', a: 11.86, b: 13.621, vis: [], seen: {},
      fn(t) {
        const cam = path(t, KC, { v0: true });
        stamp.position.set(0.0, 1.2, 0.0); ink.visible = false;
        dust.set(t, 0, V(0, 2.0, -1.8), { r: 1.6, rise: 0.2, size: 0.05, op: 0.5, life: 9 });
        const wh = whip5(t, 11.86, 13.621, 0, 1, 0.3, 0.22, 0.6);
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, whip: wh, mbk: 1.1, dust: 0.15, shaft: 0,
          light: () => room(1, 1), fx: g => { g.uFlash.value = 0.9 * (1 - sm(t, 11.86, 12.1)); g.uVig.value = 0.45; } };
      } });
  }
  // ===== 11) 13,62 – 15,62 "…conceitual cortada da história…" — folha do Bonnie na prancheta; CARIMBO em 14,66
  {
    const KC = [
      { t: 13.62, p: V(1.0, 2.05, 1.35), l: V(0.2, 0.98, 0.18), f: 40 },
      { t: 14.6, p: V(0.62, 1.95, 1.08), l: V(0.2, 0.99, 0.2), f: 38 },
      { t: 14.72, p: V(0.55, 1.88, 1.0), l: V(0.2, 0.99, 0.2), f: 34 },
      { t: 15.62, p: V(0.05, 1.95, 1.1), l: V(0.2, 0.99, 0.2), f: 37 }];
    SH.push({ name: 'carimbo', a: 13.621, b: 15.621, vis: [], seen: {},
      fn(t) {
        const cam = path(t, KC);
        // antecipacao: sobe um pouco, depois desce com forca; quica; levanta e sai
        const up = sm(t, 14.2, 14.5), down = clamp((t - 14.52) / 0.14), lift = sm(t, 15.0, 15.45);
        let y = 0.9 - 0.25 * up; if (t > 14.52) y = (0.65) * (1 - down * down); if (t >= TC) y = 0.012 * Math.abs(Math.sin((t - TC) * 30)) * Math.exp(-(t - TC) * 14) + 1.1 * lift;
        stamp.position.set(0.02, y, 0.03); stamp.rotation.set(0.04 * (1 - down), 0.1, -0.12 + 0.05 * lift);
        ink.visible = t >= TC; ink.material.opacity = 1;
        dust.set(t, TC, V(0.2, 1.0, 0.25), { r: 0.35, rise: 0.25, size: 0.05, op: 0.8, life: 1.2, mode: 'burst' });
        const imp = Math.exp(-(((t - TC - 0.03) / 0.06) ** 2));
        const wh = whip5(t, 13.621, 15.621, 1, 0, 0.3, 0.2, 0.6);
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, whip: wh, mbk: 1.2, dust: 0.15, shaft: 0, shake: shk(imp * 1.4, t),
          light: () => room(1 + 0.25 * imp, 0.8), fx: g => { g.uVig.value = 0.45; g.uFlash.value = 0.18 * imp; } };
      } });
  }
  // ===== 12) 15,62 – 17,60 "…e que nunca veríamos o robô de verdade." — a luminaria pisca e morre; pull-out; apagao
  {
    const fl = t => { if (t < 16.4) return 1; if (t > 17.05) return 0.02;
      const s = [[16.4, 16.46], [16.55, 16.62], [16.7, 16.74], [16.82, 16.95]]; for (const [a, b] of s) if (t > a && t < b) return 0.08; return 0.85 - 0.5 * sm(t, 16.95, 17.05); };
    const KC = [
      { t: 15.62, p: V(0.0, 1.95, 1.08), l: V(0.2, 0.99, 0.2), f: 37 },
      { t: 16.6, p: V(-0.75, 1.75, 1.35), l: V(0.1, 1.05, 0.15), f: 40 },
      { t: 17.6, p: V(-1.35, 2.15, 2.3), l: V(0.0, 1.2, -0.2), f: 46 }];
    SH.push({ name: 'apaga', a: 15.621, b: 17.6, vis: [], seen: {},
      fn(t) {
        const cam = path(t, KC, { v0: true });
        stamp.position.set(0.02, 1.1, 0.03); stamp.rotation.set(0, 0.1, -0.07); ink.visible = true;
        const k = fl(t);
        dust.set(t, 10, V(0.2, 1.4, 0.2), { r: 0.9, rise: 0.15, size: 0.04, op: 0.6 * k, life: 9 });
        return { pos: cam.pos, tgt: cam.tgt, fov: cam.fov, mbk: 1.0, dust: 0.15 * k, shaft: 0,
          light: () => room(k, 0.35 + 0.65 * k), fx: g => { g.uVig.value = 0.5 + 0.2 * (1 - k); g.uFade.value = sm(t, 17.3, 17.6); } };
      } });
  }
  return SH;
}
