// Props criados por mim (fieis aos jogos)
import * as THREE from 'three';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function metalTex() { return canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#7b7f84'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2500; i++) { const v = 100 + Math.random() * 60; g.fillStyle = `rgba(${v},${v + 2},${v + 5},0.25)`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 6 + Math.random() * 30); }
  g.fillStyle = 'rgba(60,40,20,0.25)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 2 + Math.random() * 10, 0, 7); g.fill(); }
  g.fillStyle = '#4a4d52'; for (const [x, y] of [[20, 20], [w - 20, 20], [20, h - 20], [w - 20, h - 20]]) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } }); }
// Painel da porta do FNaF 1: placa metalica vertical, botao DOOR vermelho em cima e LIGHT branco embaixo
export function doorPanel() {
  const group = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.46, 0.025), new THREE.MeshStandardMaterial({ map: metalTex(), metalness: 0.6, roughness: 0.45 }));
  plate.castShadow = true; plate.receiveShadow = true; group.add(plate);
  const mk = (col, y) => {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.062, 0.02, 40), new THREE.MeshStandardMaterial({ color: 0x2b2b2e, metalness: 0.7, roughness: 0.4 }));
    base.rotation.x = Math.PI / 2; base.position.set(0, y, 0.02); group.add(base);
    const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.32, metalness: 0.0, emissive: new THREE.Color(col), emissiveIntensity: 0 });
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.048, 0.04, 40), mat); b.rotation.x = Math.PI / 2; b.position.set(0, y, 0.04); b.castShadow = true; group.add(b);
    return { b, mat, y };
  };
  const door = mk(0xc81414, 0.1), light = mk(0x9a9a9a, -0.1);
  return { group, set(pressDoor = 0, pressLight = 0, glow = 0) {
    door.b.position.z = 0.04 - 0.018 * pressDoor; light.b.position.z = 0.04 - 0.018 * pressLight;
    door.mat.emissiveIntensity = 0.15 + 1.6 * glow; light.mat.emissiveIntensity = 0.0; light.mat.roughness = 0.6; } };
}

// Caixa de presente da Puppet (FNaF 2, Prize Corner): mesma textura do mapa, corpo aberto + tampa solta
export function giftBox(mat, w, h, d) {
  const group = new THREE.Group(); const m = mat.clone(); m.side = THREE.DoubleSide;
  const inner = new THREE.MeshStandardMaterial({ color: 0x0b0b12, roughness: 0.9, side: THREE.BackSide });
  const faces = [[w, h, 0, h / 2, d / 2, 0], [w, h, 0, h / 2, -d / 2, Math.PI], [d, h, w / 2, h / 2, 0, Math.PI / 2], [d, h, -w / 2, h / 2, 0, -Math.PI / 2]];
  for (const [fw, fh, x, y, z, ry] of faces) { const p = new THREE.Mesh(new THREE.PlaneGeometry(fw, fh), m); p.position.set(x, y, z); p.rotation.y = ry; p.castShadow = true; p.receiveShadow = true; group.add(p);
    const q = new THREE.Mesh(new THREE.PlaneGeometry(fw * 0.995, fh), inner); q.position.copy(p.position); q.rotation.y = ry; q.position.multiplyScalar(0.995); q.position.y = y; group.add(q); }
  const bottom = new THREE.Mesh(new THREE.PlaneGeometry(w, d), inner.clone()); bottom.material.side = THREE.DoubleSide; bottom.rotation.x = -Math.PI / 2; bottom.position.y = 0.02; group.add(bottom);
  const lidG = new THREE.BoxGeometry(w + 0.05, 0.13, d + 0.05); lidG.translate(0, 0.065, 0);
  const lid = new THREE.Mesh(lidG, m); lid.castShadow = true; lid.receiveShadow = true; lid.position.y = h;
  const lg = new THREE.Group(); lg.add(lid); lid.position.set(0, 0, 0); group.add(lg); lg.position.y = h;
  return { group, lid: lg };
}

// pupilas brancas brilhantes (Puppet / Nightmarionne): esferas presas aos ossos dos olhos
export function pupils(c, r = 0.011, col = 0xffffff) {
  return { set() {} };   // DESATIVADO: esferas extras nos ossos dos olhos ficavam soltas/flutuando (bug). Pupilas so do modelo.
  const mat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: new THREE.Color(col), emissiveIntensity: 0 });
  const ms = [];
  for (const n of ['bip_eye_L', 'bip_eye_R']) { if (!c.has(n)) continue; const b = c.bones[n]; const s = new THREE.Vector3(); b.getWorldScale(s);
    const m = new THREE.Mesh(new THREE.SphereGeometry(r / s.x, 16, 12), mat); b.add(m); ms.push(m); }
  return { set(k) { mat.emissiveIntensity = 2.2 * k; ms.forEach(m => m.visible = k > 0.01); } };
}

// Tablet do FNaF 2: tela com a camera da Prize Corner (render em textura) + interface da caixinha de musica
export function tablet(renderer, scene, feedCam) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.38, 0.03), new THREE.MeshStandardMaterial({ color: 0x1c1d20, roughness: 0.55, metalness: 0.3 }));
  body.position.z = -0.016; group.add(body);
  const rt = new THREE.WebGLRenderTarget(640, 400, { type: THREE.HalfFloatType });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.3125), new THREE.MeshBasicMaterial({ map: rt.texture, toneMapped: true }));
  screen.position.z = 0.0005; group.add(screen);
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 640; const g = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const ui = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.3125), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false })); ui.position.z = 0.001; group.add(ui);
  let seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  function update(t, left) {
    seed = 1 + Math.floor(t * 60); g.clearRect(0, 0, 1024, 640);
    for (let i = 0; i < 900; i++) { const v = 150 + rnd() * 105; g.fillStyle = `rgba(${v},${v},${v},${0.07 + 0.05 * rnd()})`; g.fillRect(rnd() * 1024, rnd() * 640, 2 + rnd() * 3, 1 + rnd() * 2); }
    g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 4; g.beginPath(); g.roundRect(18, 18, 988, 604, 18); g.stroke();
    g.fillStyle = '#fff'; g.font = 'bold 44px Arial'; g.fillText('CAM 11', 46, 78); g.font = '30px Arial'; g.fillText('Prize Corner', 46, 118);
    if (Math.floor(t * 2) % 2 === 0) { g.fillStyle = '#e02020'; g.beginPath(); g.arc(960, 62, 14, 0, 7); g.fill(); }
    // mini mapa
    g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 3; g.strokeRect(760, 430, 220, 150);
    for (const [x, y, l, on] of [[780, 450, '09', 0], [850, 450, '10', 0], [920, 450, '11', 1], [780, 520, '07', 0], [850, 520, '08', 0], [920, 520, '12', 0]]) {
      g.fillStyle = on ? (Math.floor(t * 4) % 2 ? '#7ad15a' : '#4f9a37') : '#555'; g.fillRect(x, y, 52, 40); g.fillStyle = '#fff'; g.font = 'bold 20px Arial'; g.fillText('CAM', x + 4, y + 18); g.fillText(l, x + 14, y + 36); }
    // botao da caixinha
    g.fillStyle = 'rgba(60,60,64,0.92)'; g.beginPath(); g.roundRect(330, 470, 360, 96, 10); g.fill(); g.strokeStyle = '#cfcfcf'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#fff'; g.font = 'bold 30px Arial'; g.fillText('WIND UP MUSIC BOX', 360, 512); g.font = '24px Arial'; g.fillStyle = '#ddd'; g.fillText('Click & Hold', 440, 548);
    // relogio circular (esvazia)
    const cx = 270, cy = 518, R = 38; g.fillStyle = 'rgba(0,0,0,0.6)'; g.beginPath(); g.arc(cx, cy, R + 6, 0, 7); g.fill();
    if (left > 0) { g.fillStyle = '#f2f2f2'; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left); g.closePath(); g.fill(); }
    g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R + 4, 0, 7); g.stroke();
    // alerta (amarelo -> vermelho piscando)
    if (left < 0.45) { const blink = Math.floor(t * (left <= 0 ? 8 : 4)) % 2 === 0; if (blink) { const col = left <= 0 ? '#ff2a1a' : (left < 0.2 ? '#ff7a10' : '#ffd21a');
      g.fillStyle = col; g.beginPath(); g.moveTo(170, 478); g.lineTo(210, 548); g.lineTo(130, 548); g.closePath(); g.fill(); g.fillStyle = '#000'; g.font = 'bold 46px Arial'; g.fillText('!', 162, 542); } }
    tex.needsUpdate = true;
  }
  function render() { const prev = renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.render(scene, feedCam); renderer.setRenderTarget(prev); }
  return { group, update, render };
}

// pupilas presas a um osso em pontos do modelo (quem nao tem osso de olho, ex.: Nightmarionne)
export function pupilsAt(c, boneName, pts, r = 0.012, col = 0xffffff) {
  return { set() {} };   // DESATIVADO (mesmo motivo)
  const mat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: new THREE.Color(col), emissiveIntensity: 0 });
  c.reset(); c.root.updateMatrixWorld(true); const b = c.bones[boneName]; const sc = c.inner.children[0]; const ms = [];
  const s = new THREE.Vector3(); b.getWorldScale(s);
  for (const p of pts) { const w = sc.localToWorld(new THREE.Vector3(...p)); const m = new THREE.Mesh(new THREE.SphereGeometry(r / s.x, 16, 12), mat); b.add(m); m.position.copy(b.worldToLocal(w)); ms.push(m); }
  return { set(k) { mat.emissiveIntensity = 2.2 * k; ms.forEach(m => m.visible = k > 0.01); } };
}

// Abobora de Halloween (FNaF 4 Halloween): gomos, cabo, rosto entalhado brilhando por dentro
let _pkTex = null;
function pumpkinTex() {
  if (_pkTex) return _pkTex;
  const W = 1024, H = 512;
  const col = canvasTex(W, H, (g) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#8a3a06'); gr.addColorStop(0.5, '#e0700f'); gr.addColorStop(1, '#7a3205'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 10; i++) { const x = i * W / 10; const gg = g.createLinearGradient(x, 0, x + W / 10, 0); gg.addColorStop(0, 'rgba(70,25,0,0.55)'); gg.addColorStop(0.5, 'rgba(255,170,60,0.12)'); gg.addColorStop(1, 'rgba(70,25,0,0.55)'); g.fillStyle = gg; g.fillRect(x, 0, W / 10, H); }
    for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${90 + Math.random() * 80},${40 + Math.random() * 30},0,0.15)`; g.fillRect(Math.random() * W, Math.random() * H, 2, 5 + Math.random() * 10); }
    face(g, '#1a0800'); });
  const emi = canvasTex(W, H, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); face(g, '#ffb030'); });
  function face(g, c) {         // rosto centrado em u=0.25 (frente = +z)
    const cx = W * 0.25, cy = H * 0.5; g.fillStyle = c; g.save(); g.translate(cx, cy); g.scale(1, 1 / 0.74); g.translate(-cx, -cy);
    for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(cx + sx * 40, cy - 40); g.lineTo(cx + sx * 105, cy - 40); g.lineTo(cx + sx * 72, cy - 105); g.closePath(); g.fill(); }
    g.beginPath(); g.moveTo(cx - 18, cy + 5); g.lineTo(cx + 18, cy + 5); g.lineTo(cx, cy - 25); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(cx - 130, cy + 30); const n = 7; for (let i = 0; i <= n; i++) { const x = cx - 130 + i * 260 / n; g.lineTo(x, cy + (i % 2 ? 62 : 40)); } g.lineTo(cx + 130, cy + 30); g.quadraticCurveTo(cx, cy + 150, cx - 130, cy + 30); g.fill(); g.restore();
  }
  emi.colorSpace = THREE.SRGBColorSpace; _pkTex = { col, emi }; return _pkTex;
}
export function pumpkin(size = 0.38) {
  const group = new THREE.Group(); const T = pumpkinTex(); const R = size / 2, FL = 0.74;   // FL = achatamento vertical
  const geo = new THREE.SphereGeometry(R, 96, 64); const p = geo.attributes.position; const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const r0 = Math.hypot(v.x, v.z); const ang = Math.atan2(v.x, v.z); const yy = v.y / R;
    const groove = Math.pow((1 - Math.cos(ang * 10)) / 2, 6);           // sulcos estreitos, gomos largos e redondos
    const rib = 1 - 0.075 * (1 - groove) * Math.sqrt(Math.max(0, 1 - yy * yy));   // gomos somem perto dos polos
    const k = r0 > 1e-6 ? rib : 1; v.x *= k; v.z *= k;
    let y = v.y * FL; const pole = Math.pow(Math.max(0, Math.abs(yy) - 0.55) / 0.45, 2);   // covinha em cima e embaixo
    y -= Math.sign(yy) * pole * R * 0.16; v.y = y; p.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ map: T.col, emissiveMap: T.emi, emissive: new THREE.Color(0xffffff), emissiveIntensity: 1.6, roughness: 0.5 });
  const body = new THREE.Mesh(geo, mat); body.position.y = R * FL * 0.97; body.castShadow = true; body.receiveShadow = true; group.add(body);
  // cabo curvo e afinando, com nervuras
  const curve = new THREE.CatmullRomCurve3([V3(0, 0, 0), V3(0.01, 0.07, 0), V3(0.04, 0.12, 0.005), V3(0.08, 0.15, 0.01)].map(q => q.multiplyScalar(size)));
  const sg = new THREE.TubeGeometry(curve, 24, size * 0.045, 8, false); const sp = sg.attributes.position;
  for (let i = 0; i < sp.count; i++) { const u = Math.floor(i / 9) / 24; const j = i % 9; const sc = 1 - 0.55 * u + 0.12 * Math.cos(j * Math.PI * 2 / 8 * 4) * (1 - u);
    const c = curve.getPoint(Math.min(1, u)); v.fromBufferAttribute(sp, i).sub(c).multiplyScalar(sc).add(c); sp.setXYZ(i, v.x, v.y, v.z); }
  sg.computeVertexNormals();
  const stem = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ color: 0x5a4320, roughness: 0.85 })); stem.position.y = body.position.y + R * FL * 0.84; stem.castShadow = true; group.add(stem);
  return { group, mat, set(k) { mat.emissiveIntensity = 1.6 * k; } };
}
