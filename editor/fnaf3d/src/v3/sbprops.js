// Video 7 rev2 — props de canvas: letreiro neon, aviso oficial, fita de isolamento, porta de camarim do Bonnie.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const nc = o => { o.userData.noCheck = true; o.traverse && o.traverse(k => { k.userData.noCheck = true; }); return o; };
export function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function star(g, x, y, r, r2 = r * 0.45) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r2 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); }
// letreiro neon: texto com brilho (aditivo), cor
export function neonSign(scene, text, col = '#38d8ff', w = 2.6, h = 0.9, font = 'bold italic 150px Arial Black, Impact, sans-serif') {
  const tex = canvasTex(1024, 360, (g, W, H) => { g.clearRect(0, 0, W, H); g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const [b, a] of [[40, 0.5], [22, 0.7], [10, 0.9]]) { g.shadowColor = col; g.shadowBlur = b; g.strokeStyle = col; g.globalAlpha = a; g.lineWidth = 12; g.strokeText(text, W / 2, H / 2); }
    g.globalAlpha = 1; g.shadowBlur = 8; g.lineWidth = 5; g.strokeStyle = '#ffffff'; g.strokeText(text, W / 2, H / 2); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  nc(m); scene.add(m); return m;
}
// aviso oficial (papel)
export function noticeTex() {
  return canvasTex(640, 860, (g, W, H) => {
    g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#1b1b2e'; g.fillRect(0, 0, W, 150);
    g.fillStyle = '#ffd23a'; star(g, 80, 75, 46); g.fill();
    g.fillStyle = '#fff'; g.font = 'bold 44px Arial'; g.fillText('FAZBEAR', 140, 70); g.font = 'bold 30px Arial'; g.fillText('ENTERTAINMENT, INC.', 140, 112);
    g.fillStyle = '#c0182c'; g.font = 'bold 50px Arial'; g.textAlign = 'center'; g.fillText('AVISO OFICIAL', W / 2, 225);
    g.fillStyle = '#1b1b2e'; g.font = 'bold 54px Arial'; g.fillText('GLAMROCK BONNIE', W / 2, 330);
    g.fillStyle = '#c0182c'; g.fillRect(40, 370, W - 80, 104); g.fillStyle = '#fff'; g.font = 'bold 58px Arial'; g.fillText('FORA DE SERVIÇO', W / 2, 442);
    g.fillStyle = '#333'; g.font = '28px Arial'; g.fillText('Animatrônico retirado do palco', W / 2, 540); g.fillText('por tempo indeterminado.', W / 2, 578);
    g.font = 'bold 30px Arial'; g.fillText('Substituído por:', W / 2, 650); g.fillStyle = '#2f9a2a'; g.font = 'bold 44px Arial'; g.fillText('MONTGOMERY GATOR', W / 2, 705);
    g.fillStyle = '#777'; g.font = 'italic 22px Arial'; g.fillText('— Gerência do Mega Pizzaplex', W / 2, 790);
    g.strokeStyle = '#1b1b2e'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
  });
}
export function tapeTex() {
  return canvasTex(1024, 64, (g, W, H) => { for (let x = -64; x < W + 64; x += 64) { g.fillStyle = (x / 64) % 2 ? '#111' : '#ffd400'; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 64, 0); g.lineTo(x + 32, H); g.lineTo(x - 32, H); g.fill(); }
    g.fillStyle = '#ffd400'; g.fillRect(300, 10, 424, 44); g.fillStyle = '#111'; g.font = 'bold 36px Arial'; g.textAlign = 'center'; g.fillText('NÃO ENTRE', W / 2, 46); });
}
// porta do camarim do Bonnie: grupo com origem no chao, no meio da soleira; frente em +Z local. door.leaf gira (abre pra fora)
export function bonnieDoor(scene) {
  const g = new THREE.Group(); const W = 1.8, H = 3.6, D = 0.3;
  const frameM = new THREE.MeshStandardMaterial({ color: 0x2a2140, roughness: 0.4, metalness: 0.6 });
  const neonM = new THREE.MeshStandardMaterial({ color: 0x38d8ff, emissive: 0x38d8ff, emissiveIntensity: 2.2 });
  const pinkM = new THREE.MeshStandardMaterial({ color: 0xff3fc8, emissive: 0xff3fc8, emissiveIntensity: 2.0 });
  const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  add(new THREE.BoxGeometry(0.22, H + 0.22, D), frameM, -W / 2 - 0.11, (H + 0.22) / 2, 0); add(new THREE.BoxGeometry(0.22, H + 0.22, D), frameM, W / 2 + 0.11, (H + 0.22) / 2, 0);
  add(new THREE.BoxGeometry(W + 0.44, 0.22, D), frameM, 0, H + 0.11, 0);
  add(new THREE.BoxGeometry(0.04, H + 0.3, 0.04), neonM, -W / 2 - 0.24, (H + 0.3) / 2, D / 2); add(new THREE.BoxGeometry(0.04, H + 0.3, 0.04), neonM, W / 2 + 0.24, (H + 0.3) / 2, D / 2);
  add(new THREE.BoxGeometry(W + 0.52, 0.04, 0.04), pinkM, 0, H + 0.26, D / 2);
  // NICHO REAL atras do batente: fachada com o vao da porta + camarim raso (fundo, laterais, teto) — ele cabe la dentro
  const DEP = 1.7, FW = 4.6, FH = 5.2;
  const facM = new THREE.MeshStandardMaterial({ color: 0x1c1630, roughness: 0.7, metalness: 0.2 });
  const side = (FW - W - 0.44) / 2;
  add(new THREE.BoxGeometry(side, FH, 0.2), facM, -(W / 2 + 0.22 + side / 2), FH / 2, -0.06); add(new THREE.BoxGeometry(side, FH, 0.2), facM, W / 2 + 0.22 + side / 2, FH / 2, -0.06);
  add(new THREE.BoxGeometry(W + 0.44, FH - H - 0.22, 0.2), facM, 0, H + 0.22 + (FH - H - 0.22) / 2, -0.06);
  const inTex = canvasTex(256, 256, (c, w, h) => { const gr = c.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, '#3a1458'); gr.addColorStop(0.5, '#170926'); gr.addColorStop(1, '#07030c'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,210,90,0.10)'; for (let i = 0; i < 5; i++) { star(c, 40 + i * 48, 70 + (i % 2) * 40, 14); c.fill(); } });
  const inM = new THREE.MeshStandardMaterial({ map: inTex, roughness: 0.9, side: THREE.DoubleSide });
  const inner = add(new THREE.PlaneGeometry(W + 0.6, H + 0.3), inM, 0, (H + 0.3) / 2, -DEP);
  add(new THREE.PlaneGeometry(DEP, H + 0.3).rotateY(Math.PI / 2), inM, -(W / 2 + 0.3), (H + 0.3) / 2, -DEP / 2);
  add(new THREE.PlaneGeometry(DEP, H + 0.3).rotateY(-Math.PI / 2), inM, W / 2 + 0.3, (H + 0.3) / 2, -DEP / 2);
  add(new THREE.PlaneGeometry(W + 0.6, DEP).rotateX(Math.PI / 2), inM, 0, H + 0.3, -DEP / 2);
  const mir = add(new THREE.PlaneGeometry(0.7, 1.0), new THREE.MeshStandardMaterial({ color: 0x8aa0c8, metalness: 1, roughness: 0.15 }), 0.55, 1.9, -DEP + 0.02);
  for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffd9a0, emissiveIntensity: 2 })); const a = i / 5; b.position.set(0.55 + (a < 0.5 ? -0.42 : 0.42), 1.45 + 0.9 * ((i % 3) / 2), -DEP + 0.05); g.add(b); }
  // folha da porta (dobradica no lado -X), azul com estrela e placa
  const hinge = new THREE.Group(); hinge.position.set(-W / 2, 0, D / 2 - 0.04); g.add(hinge);
  const leafTex = canvasTex(360, 720, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#2a4fd8'); gr.addColorStop(1, '#16246e'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#7fa8ff'; c.lineWidth = 6; c.strokeRect(24, 24, w - 48, h - 48); c.strokeRect(44, 360, w - 88, h - 404);
    c.fillStyle = '#ffd23a'; star(c, w / 2, 170, 92); c.fill(); c.strokeStyle = '#b8860b'; c.lineWidth = 4; c.stroke();
    c.fillStyle = '#1a1030'; c.font = 'bold 40px Arial'; c.textAlign = 'center'; c.fillText('BONNIE', w / 2, 184); });
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(W, H - 0.02, 0.07).translate(W / 2, (H - 0.02) / 2, 0), [frameM, frameM, frameM, frameM, new THREE.MeshStandardMaterial({ map: leafTex, roughness: 0.35, metalness: 0.2 }), new THREE.MeshStandardMaterial({ map: leafTex, roughness: 0.35 })]);
  leaf.castShadow = leaf.receiveShadow = true; hinge.add(leaf);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), new THREE.MeshStandardMaterial({ color: 0xffd23a, metalness: 1, roughness: 0.2 })); knob.position.set(W - 0.16, 1.55, 0.07); hinge.add(knob);
  // aviso + fitas (so na porta fechada)
  const note = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 1.05), new THREE.MeshStandardMaterial({ map: noticeTex(), roughness: 0.9, color: 0xb0aca4 })); note.position.set(W / 2, 1.95, 0.042); note.rotation.z = 0.035; hinge.add(note);
  const tm = new THREE.MeshStandardMaterial({ map: tapeTex(), roughness: 0.6, side: THREE.DoubleSide });
  const tape1 = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.16), tm); tape1.position.set(0, 1.25, D / 2 + 0.03); tape1.rotation.z = 0.62; g.add(tape1);
  const tape2 = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.16), tm); tape2.position.set(0, 1.0, D / 2 + 0.035); tape2.rotation.z = -0.55; g.add(tape2);
  const sign = neonSign(scene, 'BONNIE', '#38d8ff', 2.6, 0.9); g.add(sign); sign.position.set(0, H + 0.85, D / 2 + 0.02);
  const st = neonSign(scene, '★', '#ff3fc8', 0.7, 0.7, 'bold 300px Arial'); g.add(st); st.position.set(1.55, H + 0.85, D / 2 + 0.02);
  nc(g); scene.add(g);
  return { g, leaf: hinge, note, tapes: [tape1, tape2], inner, open(a) { hinge.rotation.y = -a; }, sealed(v) { note.visible = v; tape1.visible = tape2.visible = v; } };
}
