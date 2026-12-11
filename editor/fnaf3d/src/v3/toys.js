// Video 4 — "Os Toys tem alma?": pizzaria do FNaF 2 (fnaf2_map.glb, escala 0,2) com Toy Freddy, Toy Bonnie, Toy Chica,
// Mangle (animacoes oficiais do modelo) e Puppet; minijogo SAVE THEM em 8-bit (savethem.js) na tela do fliperama e em tela cheia.
// Medidas (raycast): escritorio x -3,2..3,2, z 2..7 (mesa z 4,72–5,64, tampo 1,18; teto 3,84); entrada estreita x -1,6..1,6,
// z -3..1,5 (teto 2,88); corredor x -2,24..2,24, z -3,5..-23 (teto 3,84); Party Rooms: dir. baixo x 2,2..10,9 z -10,2..-3,5;
// dir. cima x 2,6..10,9 z -22,1..-15,4; esq. baixo x -10,9..-2,2 z -10,2..-3,5; esq. cima x -10,9..-2,6 z -22,1..-15,4.
// Salao principal x 12,2..33,3 z -33..-12 (teto 4,92); Show Stage tampo y 0,64, x 18..29,5, z -32,5..-28,8.
// Prize Corner: caixa de presente x 29,2–30,7, z -13,3..-12, altura 1,0. Game Area x 21,4..28,2, z -11,6..-3,3.
import * as THREE from 'three';
import { clamp, mix, e_io, e_out, smooth } from '../core.js';
import { qAxis } from '../rig.js';
import { planWalk, pose } from '../anim.js';
import { V, head, chest } from '../v2/common.js';
import { impact, hand } from '../v2/cam2.js';
import { camTablet } from '../v2/props2.js';
import * as ST from './savethem.js';

const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
const gauss = (t, c, w) => Math.exp(-(((t - c) / w) ** 2));
// progresso 0..1 com rampa de ~0,25 s no inicio e velocidade constante ate o corte (camera nunca para seco nem arranca seco)
const rl = (t, a, b, r = 0.25) => { const T = b - a, x = clamp(t - a, 0, T), v = 1 / (T - r / 2); return x < r ? v * x * x / (2 * r) : v * (x - r / 2); };
const yawTo = (p, q) => Math.atan2(q.x - p.x, q.z - p.z);
function glints(scene, col) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const tex = new THREE.CanvasTexture(cv);
  const mk = () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: col, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.userData.noCheck = true; s.visible = false; scene.add(s); return s; };
  const S = []; for (let i = 0; i < 10; i++) S.push(mk());
  let n = 0;
  return { reset() { n = 0; S.forEach(s => (s.visible = false)); },
    set(c, camP, I, size = 0.05, push = 0.05) { if (I < 0.01) return; for (const b of ['bip_eye_L', 'bip_eye_R']) { if (!c.has(b)) continue; const s = S[n++ % S.length]; const p = c.wp(b); s.position.copy(p.addScaledVector(camP.clone().sub(p).normalize(), push)); s.scale.setScalar(size); s.material.opacity = I; s.visible = true; } } };
}
function makeHud(cam, scene) {
  scene.add(cam);
  const cv = document.createElement('canvas'); cv.width = 540; cv.height = 960; const g = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }));
  m.renderOrder = 999; m.frustumCulled = false; m.userData.noCheck = true; m.visible = false; cam.add(m);
  return { draw(fn) { g.clearRect(0, 0, 540, 960); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; fn(g, 540, 960); tex.needsUpdate = true; m.visible = true; const d = 0.06; m.position.set(0, 0, -d); const h = 2 * d * Math.tan(cam.fov * Math.PI / 360); m.scale.set(h * cam.aspect, h, 1); },
    off() { m.visible = false; } };
}
const camUI = (g, W, H, t, id, name) => {
  g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 4; g.beginPath(); g.roundRect(18, 18, W - 36, H - 36, 14); g.stroke();
  g.fillStyle = '#fff'; g.font = 'bold 46px Arial'; g.fillText('CAM ' + id, 44, 86); g.font = '28px Arial'; g.fillText(name, 44, 124);
  if (Math.floor(t * 2) % 2 === 0) { g.fillStyle = '#e02020'; g.beginPath(); g.arc(W - 58, 64, 13, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 24px Arial'; g.fillText('REC', W - 140, 73); }
};

export async function build(ctx) {
  const { C, L, map, scene, renderer, cam } = ctx; renderer.localClippingEnabled = true;
  const { tfreddy: TF, tbonnie: TB, tchica: TC, mangle: MG, puppet: PU } = C;
  if (!TC.bones.bip_spine) { TC.bones.bip_spine = TC.bones.bip_spine_0; TC.bind.bip_spine = TC.bind.bip_spine_0; }   // rig da Toy Chica chama a coluna de bip_spine_0
  map.traverse(o => { if (!o.isMesh) return;
    if (o.name === 'Object_4') { o.material = new THREE.MeshBasicMaterial({ color: 0x0b111a, side: THREE.DoubleSide }); o.material.userData.dk = 1; }
    if (/Object_(34|12|39|18|23|5)$/.test(o.name)) o.castShadow = true; });
  // ---------- personagens: bico da Toy Chica, olhos pretos de pupila branca, Mangle (mixer), Puppet (recorte na caixa) ----------
  const beak = on => TC.root.traverse(o => { if (o.isMesh && ['beak', 'white', 'mouth'].includes(o.material.name)) o.visible = on; });
  const EYE = { tfreddy: 'Char_Mat_Eye_Toy_Freddy', tbonnie: 'material_15', tchica: 'pskmat1' };
  const blackM = new THREE.MeshStandardMaterial({ color: 0x030303, roughness: 0.35, metalness: 0.0 });
  const eyeMeshes = {}; for (const [n, mn] of Object.entries(EYE)) { eyeMeshes[n] = []; C[n].root.traverse(o => { if (o.isMesh && o.material.name === mn) eyeMeshes[n].push([o, o.material]); }); }
  const blackEyes = (c, on) => eyeMeshes[c.name].forEach(([o, m]) => (o.material = on ? blackM : m));
  const mgMix = new THREE.AnimationMixer(MG.inner.children[0]);
  const mgPlay = (name, time, flip = false, pos = V(), yaw = 0) => { mgMix.stopAllAction(); const cl = MG.clips.find(a => a.name === 'Mangle--' + name); const a = mgMix.clipAction(cl); a.reset(); a.play(); mgMix.setTime(time);
    MG.root.position.copy(pos); MG.root.rotation.set(0, yaw, flip ? Math.PI : 0); MG.root.userData.hang = flip; MG.root.updateMatrixWorld(true); };
  MG.root.scale.multiplyScalar(1.25);
  // ANDADA da Mangle no teto (nao ha clipe oficial de andar): por cima do Idle oficial, marcha em DIAGONAL (pata dianteira
  // esquerda + traseira direita juntas, depois o outro par), bracos defasados 1/4 de ciclo. Cada membro: fase de voo (35%)
  // levanta e leva o pe pra frente; fase de apoio (65%) o pe fica "plantado" e gira pra tras na mesma velocidade do corpo.
  // O corpo avanca com impulso a cada apoio, balanca (bob 2x por ciclo) e rola de leve.
  const mgB = {}; MG.inner.traverse(o => { if (!o.isBone) return; for (const k of ['L_Front_Leg_01', 'R_Front_Leg_01', 'L_Rear_Leg_01', 'R_Rear_Leg_01', 'L_Front_Leg_02', 'R_Front_Leg_02', 'L_Rear_Leg_02', 'R_Rear_Leg_02', 'L_Front_Leg_03', 'R_Front_Leg_03', 'L_Rear_Leg_03', 'R_Rear_Leg_03', 'L_Arm_01', 'R_Arm_01', 'L_Arm_02', 'R_Arm_02', 'L_Arm_03', 'R_Arm_03']) if (o.name.startsWith(k) && !mgB[k]) mgB[k] = o; });
  const _pq = new THREE.Quaternion(), _wq = new THREE.Quaternion(), _wp = V();
  const rotW = (b, axis, ang) => { if (!b || !ang) return; b.parent.getWorldQuaternion(_pq); _wq.setFromAxisAngle(axis, ang); b.quaternion.premultiply(_pq.clone().invert().multiply(_wq).multiply(_pq)); b.updateMatrixWorld(true); };
  const GAIT = [['L_Front_Leg', 0.0, 0.6], ['R_Rear_Leg', 0.0, 0.6], ['R_Front_Leg', 0.5, 0.6], ['L_Rear_Leg', 0.5, 0.6], ['L_Arm', 0.25, 0.4], ['R_Arm', 0.75, 0.4]];
  const side0 = k => (k[0] === 'L' ? 1 : -1);
  const mgCrawl = (t, clipT, p0, t0, v, f = 2.1) => {
    const s = Math.max(0, t - t0);
    // velocidade media v com surto a cada apoio (2 por ciclo): x(s) = v·s − A·sin(4πfs)/(4πf), sempre pra frente (A < v)
    const A = 0.35 * v, z = p0.z + v * s - A * Math.sin(4 * Math.PI * f * s) / (4 * Math.PI * f);
    const bob = -0.012 - 0.0125 * (1 - Math.cos(4 * Math.PI * f * s)), roll = 0.03 * Math.sin(2 * Math.PI * f * s);   // bob so PRA BAIXO (o corpo nunca sobe no teto)
    mgPlay('Idle', clipT + s, true, V(p0.x, p0.y + bob, z), 0.0);
    MG.root.rotation.z = Math.PI + roll; MG.root.updateMatrixWorld(true);
    const Y = V(0, 1, 0);
    for (const [k, ph, amp] of GAIT) {
      const b1 = mgB[k + '_01'], b2 = mgB[k + '_02']; if (!b1) continue;
      const c = ((f * s + ph) % 1 + 1) % 1; let sw, lift;
      if (c < 0.35) { const q = c / 0.35, e = q * q * (3 - 2 * q); sw = mix(-amp, amp, e); lift = Math.sin(Math.PI * q); }   // voo
      else { const q = (c - 0.35) / 0.65; sw = mix(amp, -amp, q); lift = 0; }                                                // apoio
      // balanco em torno do eixo VERTICAL (marcha de inseto: o pe vai pra frente/tras sem mudar de altura, nunca entra no teto);
      // no voo o membro gira pra baixo (eixo horizontal perpendicular a ele, sinal medido: sempre AFASTA a ponta do teto)
      const b3 = mgB[k + '_03'] || b2;
      rotW(b1, Y, side0(k) * sw);
      if (lift > 0.001 && b3) { const hp = b1.getWorldPosition(V()), tp = b3.getWorldPosition(V()); const dir = tp.clone().sub(hp); dir.y = 0;
        if (dir.lengthSq() > 1e-6) { const ax = dir.normalize().cross(Y).normalize(); rotW(b1, ax, 0.04); const down = b3.getWorldPosition(V()).y < tp.y; rotW(b1, ax, -0.04);
          rotW(b1, ax, (down ? 1 : -1) * 0.32 * lift); } }
    }
  };
  // a cabeca da Mangle e um emaranhado de pecas (endo + mascara) animado pelos clipes OFICIAIS: o teste de boca (feito para a nossa
  // mandibula posada) nao se aplica; conferido a olho quadro a quadro
  MG.noJawCheck = true;
  const puPlane = new THREE.Plane(V(0, 1, 0), 100);
  PU.root.traverse(o => { if (o.isMesh) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(m => { m.clippingPlanes = [puPlane]; }); } });
  const GL = glints(scene, 0xffffff);
  const hud = makeHud(cam, scene);
  // ---------- props: fliperama do minijogo, tela do monitor do escritorio, tablet ----------
  const stCv = document.createElement('canvas'); stCv.width = 320; stCv.height = 256; const stG = stCv.getContext('2d');
  const stTex = new THREE.CanvasTexture(stCv); stTex.colorSpace = THREE.SRGBColorSpace; stTex.magFilter = THREE.NearestFilter;
  const ARC = new THREE.Group(); ARC.position.set(25.9, 0, -10.75); scene.add(ARC);
  { const dark = new THREE.MeshStandardMaterial({ color: 0x17121f, roughness: 0.55, metalness: 0.2 }), side = new THREE.MeshStandardMaterial({ color: 0x3b1f6e, roughness: 0.6 });
    const add = (geo, m, x, y, z, rx = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.x = rx; o.castShadow = o.receiveShadow = true; ARC.add(o); return o; };
    add(new THREE.BoxGeometry(0.78, 1.05, 0.72), dark, 0, 0.525, 0);                 // base
    add(new THREE.BoxGeometry(0.78, 0.18, 0.42), dark, 0, 1.0, 0.24, -0.35);          // painel de controle
    add(new THREE.BoxGeometry(0.78, 0.82, 0.5), dark, 0, 1.45, -0.08);               // gabinete da tela
    add(new THREE.BoxGeometry(0.04, 1.9, 0.76), side, -0.41, 0.95, 0); add(new THREE.BoxGeometry(0.04, 1.9, 0.76), side, 0.41, 0.95, 0);
    const mq = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, '#2a0b4a'); gr.addColorStop(0.5, '#6a2bb5'); gr.addColorStop(1, '#2a0b4a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 64);
      g.fillStyle = '#ffd21e'; for (let i = 0; i < 26; i++) g.fillRect((i * 37) % 250, (i * 23) % 58, 4, 4); return c; })()); mq.colorSpace = THREE.SRGBColorSpace;
    add(new THREE.BoxGeometry(0.78, 0.22, 0.3), new THREE.MeshBasicMaterial({ map: mq }), 0, 1.98, -0.02);
    add(new THREE.CylinderGeometry(0.012, 0.012, 0.09), new THREE.MeshStandardMaterial({ color: 0x111111 }), -0.15, 1.12, 0.26);
    add(new THREE.SphereGeometry(0.03), new THREE.MeshStandardMaterial({ color: 0xc41e2a, roughness: 0.3 }), -0.15, 1.17, 0.26);
    for (const [x, c] of [[0.08, 0xffd21e], [0.18, 0x2ad1ff]]) add(new THREE.CylinderGeometry(0.025, 0.025, 0.02), new THREE.MeshStandardMaterial({ color: c, roughness: 0.3 }), x, 1.1, 0.27, -0.35);
    // tela INTEIRA na frente do gabinete (antes a metade de cima, inclinada, afundava dentro da caixa): moldura preta + tela
    add(new THREE.PlaneGeometry(0.68, 0.56), new THREE.MeshStandardMaterial({ color: 0x050407, roughness: 0.4 }), 0, 1.47, 0.205, -0.12);
    const scr = add(new THREE.PlaneGeometry(0.6, 0.48), new THREE.MeshBasicMaterial({ map: stTex, toneMapped: false }), 0, 1.47, 0.212, -0.12); scr.userData.noCheck = true; ARC.userData.scr = scr; }
  const arcGlow = new THREE.PointLight(0x8a7bff, 0, 3.5, 2); arcGlow.position.set(25.9, 1.5, -10.1); scene.add(arcGlow);
  // o mundo 8-bit e desenhado com px pensado pra HUD de 540 px de largura; k reescala pra outra largura (tela do fliperama)
  const drawST = (g, W, H, t, sel, k = 1) => { const f = sel(t); ST.drawWorld(g, W, H, k === 1 ? f.cam : Object.assign({}, f.cam, { px: f.cam.px * k }), f.ents); };
  // CAIXA DE PRESENTE DA PUPPET (Object_5): a malha original e corpo (0 – 0,96 m) + laje da tampa (0,96 – 1,00 m), tudo fechado.
  // Separa a TAMPA numa malha propria com dobradica na borda de tras (encostada na parede) e abre o topo do corpo:
  // a Puppet empurra a tampa por baixo, ela vira, bate na parede, quica e assenta (simulacao com gravidade + quique).
  const LID = (() => {
    scene.updateMatrixWorld(true);
    const bx = scene.getObjectByName('Object_5'); const g0 = bx.geometry.index ? bx.geometry.toNonIndexed() : bx.geometry;
    const P = g0.attributes.position, N = g0.attributes.normal, UV = g0.attributes.uv; const M = bx.matrixWorld, NM = new THREE.Matrix3().getNormalMatrix(M);
    const body = { p: [], n: [], uv: [] }, lid = { p: [], n: [], uv: [] }; const a = V(), nn = V(); const bb = new THREE.Box3();
    for (let i = 0; i < P.count; i += 3) {
      const ys = [], ws = []; for (let k = 0; k < 3; k++) { a.fromBufferAttribute(P, i + k).applyMatrix4(M); ws.push(a.clone()); ys.push(a.y); bb.expandByPoint(a); }
      const e1 = ws[1].clone().sub(ws[0]), e2 = ws[2].clone().sub(ws[0]); const fn = e1.cross(e2).normalize();
      const lo = Math.min(...ys), hi = Math.max(...ys);
      let dst = body;
      if (lo > 0.95 && hi < 0.97) dst = fn.y < 0 ? lid : null;        // faces horizontais em 0,96: topo do corpo (sai) / fundo da tampa (vai na tampa)
      else if (lo > 0.95) dst = lid;                                   // laje da tampa (topo e laterais)
      if (!dst) continue;
      for (let k = 0; k < 3; k++) { dst.p.push(ws[k].x, ws[k].y, ws[k].z); nn.fromBufferAttribute(N, i + k).applyMatrix3(NM).normalize(); dst.n.push(nn.x, nn.y, nn.z); if (UV) dst.uv.push(UV.getX(i + k), UV.getY(i + k)); }
    }
    const mk = (d, off) => { const g = new THREE.BufferGeometry(); const p = new Float32Array(d.p); for (let i = 0; i < p.length; i += 3) { p[i] -= off.x; p[i + 1] -= off.y; p[i + 2] -= off.z; }
      g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(d.n, 3)); if (d.uv.length) g.setAttribute('uv', new THREE.Float32BufferAttribute(d.uv, 2)); g.computeBoundingSphere(); return g; };
    const hinge = V(bb.max.x, bb.max.y, (bb.min.z + bb.max.z) / 2);   // dobradica na borda DIREITA do topo (lado livre da sala)
    const mat = bx.material.clone(); mat.side = THREE.DoubleSide;
    const bodyM = new THREE.Mesh(mk(body, V()), mat); bodyM.name = 'Object_5'; bodyM.castShadow = bodyM.receiveShadow = true; scene.add(bodyM);
    const piv = new THREE.Group(); piv.position.copy(hinge); scene.add(piv);
    const lidM = new THREE.Mesh(mk(lid, hinge), mat); lidM.name = 'Object_5_lid'; lidM.castShadow = lidM.receiveShadow = true; piv.add(lidM);
    // fundo escuro do interior (a luz do Prize Corner nao entra na caixa)
    const inner = new THREE.Mesh(new THREE.PlaneGeometry(bb.max.x - bb.min.x - 0.06, bb.max.z - bb.min.z - 0.06), new THREE.MeshStandardMaterial({ color: 0x07050c, roughness: 0.9 }));
    inner.rotation.x = -Math.PI / 2; inner.position.set(hinge.x, 0.05, (bb.min.z + bb.max.z) / 2); scene.add(inner);
    const on = v => { bx.visible = !v; bodyM.visible = lidM.visible = inner.visible = v; }; on(false);
    // tampa = placa rigida presa na dobradica (I = mL²/3 -> alfa = -3g/(2L)·cos θ). A cabeca da Puppet empurra por baixo
    // (restricao: a tampa nunca fica abaixo da cabeca; no choque, placa leve x corpo pesado quase elastico -> sai com ~1,9x
    // a velocidade); no embalo passa da vertical, tomba pro lado de fora, bate no CHAO (θw: ponta no piso), quica
    // (restituicao 0,25) e assenta apoiada — posicao estavel
    const Lz = bb.max.x - bb.min.x, dHead = hinge.x - (bb.min.x + bb.max.x) / 2;
    const thW = Math.PI + Math.asin(Math.min(1, (hinge.y - 0.02) / Lz));
    const memo = new Map();
    const sim = (t, headTop, kick = 1.9) => { const key = t.toFixed(4); if (memo.has(key)) return memo.get(key);
      const T0 = 39.3, dt = 1 / 1200; let th = 0, w = 0, prevP = 0;
      for (let s = T0; s < t; s += dt) {
        const h = headTop(s), push = h > hinge.y - 0.02 ? Math.atan((h - hinge.y + 0.02) / dHead) : 0;   // ponto da tampa acima do centro da cabeca
        if (push > th) { w = Math.max(w, kick * (push - prevP) / dt); th = push; }
        prevP = push;
        w += -3 * 9.81 / (2 * Lz) * Math.cos(th) * dt; th += w * dt;
        if (th > thW) { th = thW; w = -0.25 * w; }
        if (th < 0) { th = 0; w = 0; }
      }
      memo.set(key, th); return th; };
    return { on, piv, lidM, bodyM, sim, hinge, thW, open: th => { piv.rotation.set(0, 0, -th); piv.updateMatrixWorld(true); } };
  })();
  // monitor do escritorio (Object_4 = tela crua): tela propria com o banco de dados da policia
  const dbCv = document.createElement('canvas'); dbCv.width = 480; dbCv.height = 340; const dbG = dbCv.getContext('2d');
  const dbTex = new THREE.CanvasTexture(dbCv); dbTex.colorSpace = THREE.SRGBColorSpace;
  const dbScr = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.45), new THREE.MeshBasicMaterial({ map: dbTex, toneMapped: false })); dbScr.position.set(0.9, 1.48, 4.452); dbScr.userData.noCheck = true; scene.add(dbScr); dbScr.visible = false;
  const drawDB = (t) => { const g = dbG, W = 480, H = 340; g.fillStyle = '#04101c'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#123a66'; g.fillRect(0, 0, W, 54); g.fillStyle = '#ffd21e';   // distintivo (estrela)
    g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 9 : 21; g.lineTo(36 + Math.cos(a) * r, 27 + Math.sin(a) * r); } g.fill();
    g.fillStyle = '#e8f1ff'; g.font = 'bold 22px Consolas, monospace'; g.fillText('POLICE DATABASE', 68, 35);
    const sc = (t * 60) % 64;
    for (let i = -1; i < 5; i++) { const y = 66 + i * 64 + 64 - sc; if (y < 54 || y > H) continue;
      g.fillStyle = 'rgba(40,90,140,0.35)'; g.fillRect(12, y, W - 24, 56); g.fillStyle = '#9aa8b8'; g.fillRect(20, y + 6, 40, 44);   // ficha: foto
      g.fillStyle = '#56606c'; g.beginPath(); g.arc(40, y + 22, 10, 0, 7); g.fill(); g.fillRect(28, y + 34, 24, 16);
      g.fillStyle = '#d8e4f0'; g.font = '16px Consolas, monospace'; g.fillText('#' + (4180 + ((i + Math.floor(t * 60 / 64)) * 37) % 900), 72, y + 22);
      g.fillStyle = '#ff5a5a'; g.fillText('WANTED', 72, y + 44); g.fillStyle = '#6fa8dc'; g.fillRect(170, y + 14, 120 + ((i * 53) % 120), 8); g.fillRect(170, y + 32, 80 + ((i * 31) % 140), 8); }
    if (Math.floor(t * 3) % 2) { g.fillStyle = '#ffd21e'; g.fillRect(W - 120, 16, 100, 24); g.fillStyle = '#000'; g.font = 'bold 16px Consolas'; g.fillText('SEARCHING', W - 112, 34); }
    g.fillStyle = 'rgba(0,0,0,0.18)'; for (let y = 0; y < H; y += 3) g.fillRect(0, y, W, 1); dbTex.needsUpdate = true; };
  // ---------- luzes do FNaF 2: escuro frio, lanterna (cone branco), luzes de festa apagadas, recorte colorido ----------
  const cold = (I = 0.05) => { L.hemi.intensity = I; L.hemi.color.set(0x4a5a86); L.hemi.groundColor.set(0x05060a); };
  const torch = (p, tg, I = 60, ang = 0.33) => { L.spot(L.key, p, tg, I, 0xeaf2ff, ang); L.key.penumbra = 0.45; L.key.distance = 26; };
  const office = (I = 1) => { cold(0.05); L.pt(0, V(0.9, 1.5, 4.8), 0.7 * I, 0x6f9bff, 3); L.pt(1, V(0.4, 3.4, 4.0), 1.4 * I, 0x9aa6c8, 6); L.pt(2, V(-2.6, 2.6, 2.8), 0.5 * I, 0xff4aa0, 4); L.pt(3, V(2.6, 2.6, 2.8), 0.8 * I, 0x7a5cff, 4); };
  const SF = V(23.6, 0.64, -30.25), SB = V(22.2, 0.64, -30.0), SC = V(25.0, 0.64, -30.05);   // Show Stage (centro/esquerda/direita)
  const stage = (I = 1) => { cold(0.06); L.spot(L.key, V(23.6, 4.6, -24.5), V(23.6, 1.3, -30.2), 34 * I, 0xdfe8ff, 0.62); L.key.penumbra = 0.6;
    L.spot(L.rim, V(23.6, 4.5, -33.3), V(23.6, 2.0, -29.8), 46 * I, 0x8a63ff, 0.75); L.ac(0, V(18.5, 0.9, -26.5), V(21.2, 2.0, -30), 20 * I, 0xff3a9a, 0.5); L.ac(1, V(28.7, 0.9, -26.5), V(26, 2.0, -30), 20 * I, 0x3aa0ff, 0.5);
    L.pt(4, V(23.6, 3.2, -27.5), 1.6 * I, 0x9aa6c8, 8); L.fill.position.set(23.6, 1.4, -25.5); L.fill.intensity = 0.6 * I; };
  const party = (p, I = 1, col = 0x8a63ff) => { cold(0.05); L.pt(0, V(p.x, 3.5, p.z + 0.8), 2.4 * I, 0xbcc8e8, 6); L.spot(L.rim, V(p.x - 1.6, 3.0, p.z - 2.2), p.clone().add(V(0, 1.6, 0)), 30 * I, col, 0.6); L.ac(0, V(p.x + 2.2, 0.6, p.z - 1.0), p.clone().add(V(0, 1.8, 0)), 12 * I, 0xff3a9a, 0.6); };
  const prize = (I = 1) => { cold(0.05); L.pt(0, V(29.96, 2.5, -14.2), 2.0 * I, 0xffd9b0, 5); L.spot(L.key, V(29.0, 2.6, -15.8), V(29.96, 1.5, -12.6), 30 * I, 0xe8eeff, 0.5); L.key.penumbra = 0.6; L.spot(L.rim, V(32.2, 2.7, -12.3), V(29.96, 1.8, -12.6), 30 * I, 0x8a63ff, 0.6); L.ac(0, V(27.8, 0.5, -14.4), V(29.96, 2.0, -12.6), 14 * I, 0x3aa0ff, 0.6); L.pt(1, V(29.96, 1.15, -13.6), 0.9 * I, 0xff4aa0, 3); };

  // tablet (CAM do FNaF 2): Show Stage e Party Room 4
  const feed09 = new THREE.PerspectiveCamera(62, 10 / 16, 0.05, 50); feed09.position.set(26.5, 3.8, -22.6); feed09.lookAt(23.6, 1.6, -30.2);
  const feed04 = new THREE.PerspectiveCamera(70, 10 / 16, 0.05, 50); feed04.position.set(9.4, 3.3, -4.2); feed04.lookAt(9.4, 1.0, -8.6);
  const tab = camTablet(renderer, scene, [{ id: '09', name: 'Show Stage', cam: feed09, x: 0.5, y: 0.1 }, { id: '04', name: 'Party Room 4', cam: feed04, x: 0.72, y: 0.62 }, { id: '07', name: 'Main Hall', cam: feed09, x: 0.5, y: 0.3 }, { id: '11', name: 'Prize Corner', cam: feed09, x: 0.85, y: 0.25 }], { portrait: true });
  tab.group.visible = false; scene.add(tab.group);
  const POV = V(0.42, 1.42, 6.15);   // guarda sentado atras da mesa

  ctx.extraReset = () => { hud.off(); GL.reset(); tab.group.visible = false; tab.glow.intensity = 0; beak(true); for (const n of Object.keys(EYE)) blackEyes(C[n], false);
    puPlane.constant = 100; LID.on(false); LID.open(0); arcGlow.intensity = 0; dbScr.visible = false; map.visible = true; ARC.visible = true; };
  // checador: (1) objetos marcados noCheck; (2) planos de TELA (tablet/CCTV): o sujeito e visto pela tela, nao direto;
  // (3) Puppet DENTRO da caixa de presente: a parte abaixo da tampa esta recortada (plano de corte) e nao aparece
  ctx.checkAllow = (n, o, p) => { if (o && o.userData && o.userData.noCheck) return true; const sh = window.APP._shot;
    if (n === null && sh && sh.feed) return true;
    if (puPlane.constant < 50 && o && o.name === 'Object_5') return true;
    if (n === 'puppet' && puPlane.constant < 50 && p && p.y < 1.03) return true;
    if (n === null && puPlane.constant < 50 && p && p.y < 1.03) return true;   // cabeca ainda DENTRO da caixa (antes de sair): escondida de verdade
    return false; };
  const SH = [];

  // ======================= INTRO (0 – 5,94) =======================
  // 1) 0 – 1,66 "Voce acha que os Toy animatronics": ABERTURA — mergulho rapido do salao ate o Show Stage; o Toy Freddy ja
  //    esta no quadro (de frente, iluminado) desde o 1o quadro, chega grande em ~0,8 s e vira a cabeca pra lente
  const ABV = [[0, 20], [0.3, 9], [0.8, 1.6], [1.66, 0.45]];
  const abDist = (t) => { let d = 0; for (let i = 0; i < ABV.length - 1; i++) { const [t0, v0] = ABV[i], [t1, v1] = ABV[i + 1]; if (t <= t0) break; const te = Math.min(t, t1), k = (v1 - v0) / (t1 - t0); d += v0 * (te - t0) + 0.5 * k * (te - t0) ** 2; } return d; };
  // comeca alto: passa por cima dos baloes das mesas
  const AB0 = V(25.75, 4.4, -15.4), AB1 = V(24.85, 1.7, -26.4); const abLen = abDist(1.66);
  SH.push({ a: 0, b: 1.66, name: 'abre', vis: ['tfreddy', 'tbonnie', 'tchica'], seen: { tfreddy: [0, 1.66] }, noMove: 1, fn: (t) => {
    const s = abDist(t) / abLen, pos = AB0.clone().lerp(AB1, s).add(hand(t, 0.8, 41));
    const tk = e_io((t - 0.45) / 0.6);
    pose(TF, t, { pos: SF, yaw: 0, look: V(23.6, 1.9, -24).lerp(pos, tk), lookW: mix(0.4, 0.95, tk), headTilt: 0.06 * tk, jaw: 0.12 * gauss(t, 1.1, 0.25) });
    pose(TB, t, { pos: SB, yaw: 0.15, look: V(22.2, 1.9, -24), lookW: 0.4 }); pose(TC, t, { pos: SC, yaw: -0.15, look: V(25.0, 1.9, -24), lookW: 0.4 });
    const r = { pos, tgt: head(TF).add(V(0, -0.55, 0)).lerp(chest(TF).add(V(0, 0.15, 0)), 0.5), fov: mix(46, 37, smooth(t / 1.2)), mbk: 1.4 };
    r.ap = 0.0012; r.light = () => stage(1);
    r.fx = g => { g.uStatic.value = 0.45 * gauss(t, 0.1, 0.05); };
    r.pre = () => { GL.set(TF, r.pos, 0.35 * tk, 0.04); };
    return r;
  } });
  // 2) 1,66 – 3,10 "de FNAF 2 sao apenas": cartela do FNaF 2 (pos) sobre o escritorio VAZIO — push-in lento
  SH.push({ a: 1.66, b: 3.10, name: 'cartela2', vis: [], noMove: 1, fn: (t) => {
    const u = rl(t, 1.66, 3.10);
    const r = { pos: V(0.3, mix(1.62, 1.5, u), mix(0.6, 2.3, u)).add(hand(t, 0.5, 42)), tgt: V(0.35, 1.15, 5.6), fov: 56 };
    r.ap = 0.0008; r.light = () => { office(1.1); L.spot(L.key, V(0.4, 3.6, 3.2), V(0.3, 1.0, 5.0), 22, 0xc8d4f0, 0.75); };
    return r;
  } });
  // 3) 3,10 – 4,32 "robos com defeito": Toy Bonnie na Party Room 4 com DEFEITO — trancos de cabeca, braco cai, luz falhando
  const PB4 = V(9.7, 0, -7.6);   // faixa livre a direita das mesas (x 8,8..10,8)
  SH.push({ a: 3.10, b: 4.32, name: 'defeito', vis: ['tbonnie'], noMove: 1, fn: (t) => {
    const u = rl(t, 3.10, 4.32); const ang = mix(-0.6, -0.25, u), R = 2.6;
    const pos = V(PB4.x + Math.sin(ang) * R, mix(1.5, 1.42, u), PB4.z + Math.cos(ang) * R).add(hand(t, 1, 43));
    const j1 = gauss(t, 3.42, 0.035), j2 = gauss(t, 3.78, 0.03), j3 = gauss(t, 4.08, 0.04);
    const hold = (t > 3.42 ? 1 : smooth((t - 3.36) / 0.06));
    pose(TB, t, { pos: PB4, yaw: -0.45, look: pos, lookW: 0.8, headTilt: 0.32 * j1 - 0.28 * j2 + 0.22 * j3 + 0.1 * hold, jaw: 0.25 * j2 + 0.06, lean: 0.05 * hold,
      arms: c => { const k = smooth((t - 3.75) / 0.12); c.add('bip_upperArm_R', qAxis(X, 0.25 * k)); c.add('bip_lowerArm_R', qAxis(X, 0.35 * k)); } });
    const on = (t > 3.40 && t < 3.47) || (t > 3.76 && t < 3.81) || (t > 4.05 && t < 4.12) ? 0.12 : 1;
    const r = { pos, tgt: chest(TB).add(V(0, 0.32, 0)), fov: 46 };
    r.ap = 0.0012; r.light = () => party(PB4, on, 0x3aa0ff);
    r.fx = g => { g.uStatic.value = 0.3 * (j1 + j2 + j3); };
    return r;
  } });
  // 4) 4,32 – 5,06 "ou eles tambem": Toy Chica SEM BICO, olhos pretos de pupila branca, no corredor sob a lanterna
  const HC = V(0.1, 0, -9.0);
  SH.push({ a: 4.32, b: 5.06, name: 'chica1', vis: ['tchica'], noMove: 1, fn: (t) => {
    beak(false); blackEyes(TC, true);
    const u = rl(t, 4.32, 5.06);
    const pos = V(0.35, mix(2.35, 1.75, u), mix(-5.4, -5.85, u)).add(hand(t, 0.8, 44));
    pose(TC, t, { pos: HC, yaw: 0.05, look: pos, lookW: 0.9, headTilt: 0.05 + 0.12 * e_io((t - 4.4) / 0.5), jaw: 0.1 });
    const r = { pos, tgt: chest(TC).add(V(0, 0.2, 0)), fov: 44 };
    r.ap = 0.0012; r.light = () => { cold(0.04); torch(V(0.45, 1.5, 1.8), chest(TC), 70, 0.3); L.spot(L.rim, V(-1.8, 3.4, -12), head(TC), 24, 0x8a63ff, 0.6); };
    r.pre = () => GL.set(TC, r.pos, 0.85, 0.028, 0.035);
    return r;
  } });
  // 5) 5,06 – 5,94 "tem almas?": Mangle de cabeca pra baixo no teto da Party Room 1 (esq. baixo), encarando — pull-out
  const MP1 = V(-6.4, 3.84, -6.8);
  SH.push({ a: 5.06, b: 5.94, name: 'mangle1', vis: ['mangle'], noMove: 1, fn: (t) => {
    mgPlay('Idle', 2.0 + (t - 5.06), true, MP1, 0.6);
    const u = rl(t, 5.06, 5.94);
    const pos = V(mix(-4.9, -4.3, u), mix(1.75, 1.6, u), mix(-5.2, -4.6, u)).add(hand(t, 0.8, 45));
    const r = { pos, tgt: MP1.clone().add(V(0.2, -0.95, 0.3)), fov: mix(48, 56, u) };
    r.ap = 0.0012; r.light = () => { cold(0.05); L.spot(L.key, V(-4.0, 0.6, -4.4), MP1.clone().add(V(0, -0.8, 0)), 40, 0xdfe8ff, 0.45); L.spot(L.rim, V(-8.8, 2.4, -9.4), MP1.clone().add(V(0, -0.8, 0)), 30, 0xff4aa0, 0.6); L.pt(0, V(-6, 1.2, -5), 0.8, 0x7a5cff, 5); };
    return r;
  } });

  // ======================= A DESCULPA DO PHONE GUY (5,94 – 21,32) =======================
  // 6) 5,94 – 7,72 "A maioria dos jogadores acreditam": POV do guarda — o tablet sobe na CAM 09 (os 3 Toys no Show Stage)
  SH.push({ a: 5.94, b: 7.72, name: 'tablet', vis: ['tfreddy', 'tbonnie', 'tchica'], feed: 1, seen: {}, noMove: 1, fn: (t) => {
    pose(TF, t, { pos: SF, yaw: 0, look: feed09.position, lookW: 0.5 }); pose(TB, t, { pos: SB, yaw: 0.15, look: feed09.position, lookW: 0.35 }); pose(TC, t, { pos: SC, yaw: -0.15, look: feed09.position, lookW: 0.35 });
    const up = e_out((t - 5.96) / 0.4);
    tab.update(t, 0, 0.6 * gauss(t, 6.2, 0.08));
    const fwd = V(0.0, -0.3, -1).normalize();
    const tp = POV.clone().addScaledVector(fwd, 0.6).add(V(0, -0.55 * (1 - up), 0));
    tab.group.position.copy(tp); tab.group.lookAt(POV.clone().add(V(0, -0.03, 0))); tab.group.updateMatrixWorld(true); tab.group.visible = true;
    const scrC = tab.group.localToWorld(V(0, 0, 0)); const dv = rl(t, 6.2, 7.72);
    const r = { pos: POV.clone().add(V(0, 0.02, 0.04)).lerp(scrC.clone().addScaledVector(fwd, -0.32), dv * 0.3).add(hand(t, 0.9, 46)), tgt: scrC.clone().add(V(0, 0.06 * (1 - up), 0)), fov: 52 };
    r.ap = 0; r.light = () => { office(0.6); tab.glow.intensity = 0.7; stage(0.8); };
    r.pre = () => tab.render([tab.group]);
    return r;
  } });
  // 7) 7,72 – 8,48 "cegamente na": a MASCARA do Freddy desce (furos dos olhos) e o Toy Bonnie esta dentro do escritorio
  const OB = V(-0.85, 0, 3.2);
  SH.push({ a: 7.72, b: 8.48, name: 'mascara', vis: ['tbonnie'], noMove: 1, fn: (t) => {
    blackEyes(TB, true);
    const dn = e_out((t - 7.72) / 0.26);
    const pos = V(0.42 + 0.02 * Math.sin(t * 2.1), 1.42 - 0.05 * dn + 0.01 * Math.sin(t * 6), 6.1).add(hand(t, 1.2, 47));
    pose(TB, t, { pos: OB, yaw: yawTo(OB, POV) + 0.2, look: pos, lookW: 1, headTilt: 0.1 + 0.08 * e_io((t - 7.9) / 0.4), lean: 0.06 });
    const r = { pos, tgt: chest(TB).add(V(0, 0.35, 0)), fov: 50 };
    r.ap = 0.0012; r.light = () => { office(0.9); L.spot(L.key, V(0.5, 3.4, 4.6), chest(TB), 26, 0xdfe8ff, 0.5); L.spot(L.rim, V(-2.8, 2.6, 0.8), head(TB), 20, 0x3aa0ff, 0.6); };
    r.pre = () => { GL.set(TB, r.pos, 0.85, 0.03, 0.035); hud.draw((g, W, H) => {
      const y0 = -H * (1 - dn);                           // a mascara desce de cima
      g.save(); g.translate(0, y0); g.fillStyle = '#120a06'; g.fillRect(0, 0, W, H);
      const gr = g.createRadialGradient(W / 2, H * 0.45, 60, W / 2, H * 0.45, W); gr.addColorStop(0, 'rgba(80,46,22,0.5)'); gr.addColorStop(1, 'rgba(10,5,2,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'destination-out';
      for (const cx of [W * 0.3, W * 0.7]) { g.save(); g.translate(cx, H * 0.43); g.scale(1, 0.8); const e = g.createRadialGradient(0, 0, 20, 0, 0, 150); e.addColorStop(0, 'rgba(0,0,0,1)'); e.addColorStop(0.8, 'rgba(0,0,0,1)'); e.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = e; g.beginPath(); g.arc(0, 0, 150, 0, 7); g.fill(); g.restore(); }
      g.restore(); }); };
    return r;
  } });
  // 8) 8,48 – 9,62 "desculpa do Phone Guy": no FNaF 2 nao existe telefone na tela — a ligacao e o botao "MUTE CALL" do HUD.
  //    Travelling sobre a mesa (ventilador, monitor) e o Toy Freddy la no fim do corredor, sob a lanterna
  const HF = V(0.2, 0, -12.5);
  SH.push({ a: 8.48, b: 9.62, name: 'phoneguy', vis: ['tfreddy'], noMove: 1, fn: (t) => {
    blackEyes(TF, true);
    const u = rl(t, 8.48, 9.62);
    const pos = V(mix(-1.0, 0.1, u), 1.5, mix(5.15, 4.5, u)).add(hand(t, 0.7, 48));
    pose(TF, t, { pos: HF, yaw: 0, look: pos, lookW: 0.9, headTilt: 0.06 });
    const r = { pos, tgt: V(0.25, 1.35, -6).lerp(chest(TF).add(V(0, 0.2, 0)), 0.6), fov: 50 };
    r.ap = 0.0012; r.light = () => { office(1); torch(V(0.4, 1.5, 4.3), chest(TF), 90, 0.22); L.spot(L.rim, V(-1.8, 3.4, -16), head(TF), 20, 0x8a63ff, 0.6); };
    r.pre = () => { GL.set(TF, r.pos, 0.8, 0.06, 0.05); hud.draw((g, W, H) => {
      const k = 0.75 + 0.25 * Math.sin(t * 9); g.globalAlpha = clamp((t - 8.5) / 0.12) * k;
      g.fillStyle = 'rgba(25,25,25,0.85)'; g.beginPath(); g.roundRect(28, 30, 200, 62, 6); g.fill(); g.strokeStyle = 'rgba(230,230,230,0.9)'; g.lineWidth = 3; g.stroke();
      g.fillStyle = '#f0f0f0'; g.font = 'bold 30px Arial'; g.fillText('Mute call', 50, 72); g.globalAlpha = 1; }); };
    return r;
  } });
  // 9) 9,62 – 11,40 "Ele diz que os Toys tem um sistema de": os 3 Toys no Show Stage — grua descendo
  SH.push({ a: 9.62, b: 11.40, name: 'toys', vis: ['tfreddy', 'tbonnie', 'tchica'], noMove: 1, fn: (t) => {
    const u = rl(t, 9.62, 11.40);
    const pos = V(mix(22.9, 23.4, u), mix(3.3, 2.0, u), -23.0).add(hand(t, 0.6, 49));
    const tk = k => e_io((t - k) / 0.45);
    pose(TB, t, { pos: SB, yaw: 0.15, look: V(22.0, 1.9, -24).lerp(pos, tk(10.0)), lookW: 0.85, headTilt: -0.06 * tk(10.0) });
    pose(TF, t, { pos: SF, yaw: 0, look: V(23.6, 1.9, -24).lerp(pos, tk(10.25)), lookW: 0.85, headTilt: 0.05 * tk(10.25) });
    pose(TC, t, { pos: SC, yaw: -0.15, look: V(26, 1.9, -24).lerp(pos, tk(10.5)), lookW: 0.85, headTilt: 0.07 * tk(10.5) });
    const r = { pos, tgt: V(23.6, mix(1.5, 1.7, u), -30.1), fov: 56 };
    r.ap = 0.0012; r.light = () => stage(1);
    return r;
  } });
  // 10) 11,40 – 13,42 "reconhecimento facial ligado a um": Toy Freddy (joelhos pra cima) e o HUD do reconhecimento facial
  //     (cantos, linha de varredura, pontos no rosto projetados dos ossos) — push-in
  SH.push({ a: 11.40, b: 13.42, name: 'facial', vis: ['tfreddy'], noMove: 1, fn: (t) => {
    const u = rl(t, 11.40, 13.42);
    const pos = V(mix(24.6, 24.15, u), mix(1.95, 2.05, u), mix(-25.6, -26.6, u)).add(hand(t, 0.6, 50));
    pose(TF, t, { pos: SF, yaw: 0.12, look: pos, lookW: 0.95, headTilt: -0.05 + 0.06 * e_io((t - 12.3) / 0.5) });
    const r = { pos, tgt: chest(TF).add(V(0, 0.35, 0)), fov: 42 };
    r.ap = 0.0012; r.light = () => { stage(0.9); L.pt(5, V(24.0, 2.3, -27.0), 0.9, 0x58ffd0, 3); };
    r.pre = () => { GL.set(TF, r.pos, 0.5, 0.035, 0.05); const P = p => { const q = p.clone().project(cam); return [(q.x + 1) / 2, (1 - q.y) / 2]; };
      const eL = P(TF.wp('bip_eye_L')), eR = P(TF.wp('bip_eye_R')), jw = P(TF.wp('bip_jaw')), hd = P(head(TF).add(V(0, 0.25, 0)));
      hud.draw((g, W, H) => { const cx = (eL[0] + eR[0]) / 2 * W, cy = (eL[1] + eR[1]) / 2 * H, s = Math.abs(eL[0] - eR[0]) * W * 2.3 + 40;
        const k = e_out((t - 11.45) / 0.35), sz = s * mix(1.8, 1, k); g.globalAlpha = k; g.strokeStyle = '#58ffd0'; g.lineWidth = 4;
        const x0 = cx - sz / 2, y0 = cy - sz * 0.55, x1 = cx + sz / 2, y1 = cy + sz * 0.6, c = sz * 0.18;
        for (const [ax, ay, dx, dy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) { g.beginPath(); g.moveTo(ax + dx * c, ay); g.lineTo(ax, ay); g.lineTo(ax, ay + dy * c); g.stroke(); }
        const sy = y0 + (y1 - y0) * ((t * 0.9) % 1); g.fillStyle = 'rgba(88,255,208,0.35)'; g.fillRect(x0, sy - 2, sz, 4);
        g.fillStyle = '#58ffd0'; for (const [x, y] of [eL, eR, jw, hd]) { g.beginPath(); g.arc(x * W, y * H, 6, 0, 7); g.fill(); }
        g.lineWidth = 1.5; g.beginPath(); g.moveTo(eL[0] * W, eL[1] * H); g.lineTo(eR[0] * W, eR[1] * H); g.lineTo(jw[0] * W, jw[1] * H); g.closePath(); g.moveTo(hd[0] * W, hd[1] * H); g.lineTo(eL[0] * W, eL[1] * H); g.moveTo(hd[0] * W, hd[1] * H); g.lineTo(eR[0] * W, eR[1] * H); g.stroke();
        g.font = 'bold 22px Consolas, monospace'; g.fillText(Math.floor(t * 3) % 2 ? 'SCANNING...' : 'SCANNING', x0, y1 + 34); g.globalAlpha = 1; }); };
    return r;
  } });
  // 11) 13,42 – 15,06 "banco de dados da policia": o monitor do escritorio mostra o banco de dados; Toy Bonnie no corredor, desfocado
  const HB = V(-0.4, 0, -6.0);
  SH.push({ a: 13.42, b: 15.06, name: 'policia', vis: [], noMove: 1, fn: (t) => {
    dbScr.visible = true; drawDB(t);
    const u = rl(t, 13.42, 15.06);
    const pos = V(mix(1.55, 1.2, u), mix(1.62, 1.55, u), mix(5.95, 5.25, u)).add(hand(t, 0.6, 51));
    const r = { pos, tgt: V(0.85, 1.45, 4.45), fov: 50, focus: pos.distanceTo(V(0.9, 1.48, 4.45)) };
    r.ap = 0.002; r.light = () => { office(1); L.pt(4, V(0.9, 1.5, 4.9), 1.4, 0x6fb0ff, 2.5); torch(V(0.4, 1.6, 3.6), V(0, 1.4, -6), 50, 0.25); };
    return r;
  } });
  // 12) 15,06 – 17,26 "Segundo ele, um erro de programacao faz os": CAM 04 (Party Room 4) com a Toy Chica (com bico) — a imagem
  //     ja entra se movendo; no "erro" (15,90) glitch e a cabeca dela trava/tranca; a camera atravessa a tela pro 3D
  const PC4 = V(9.6, 0, -8.6);
  SH.push({ a: 15.06, b: 17.26, name: 'erro', vis: ['tchica'], noMove: 1, fn: (t) => {
    const u = rl(t, 15.06, 17.26), w = e_io((t - 16.0) / 1.0);
    const pos = feed04.position.clone().lerp(V(9.1, 1.75, -6.1), w).add(V(-0.25 * u, 0, 0)).add(hand(t, 0.5 + w, 52));
    const g1 = gauss(t, 15.92, 0.09), g2 = gauss(t, 16.14, 0.08), lock = smooth((t - 15.9) / 0.05) * (1 - smooth((t - 16.6) / 0.3));
    pose(TC, t, { pos: PC4, yaw: 0.15, look: pos, lookW: 0.6 + 0.3 * w, headTilt: 0.22 * g1 - 0.16 * g2 + 0.12 * lock, jaw: 0.25 * g2 + 0.05, twitch: false });
    const r = { pos, tgt: V(9.4, 1.0, -8.6).lerp(chest(TC).add(V(0, 0.25, 0)), w), fov: mix(70, 46, w) };
    const cc = 1 - smooth((t - 16.35) / 0.3);
    r.ap = 0.0012; r.light = () => party(PC4, 1 - 0.8 * (g1 + g2), 0xff4aa0);
    r.fx = g => { g.uCCTV.value = cc; g.uStatic.value = 0.9 * g1 + 0.7 * g2 + 0.15 * gauss(t, 16.45, 0.08); g.uCA.value = 0.0012 + 0.02 * (g1 + g2); };
    r.pre = () => { if (cc > 0.02) hud.draw((g, W, H) => { g.globalAlpha = cc; camUI(g, W, H, t, '04', 'Party Room 4');
      if (g1 + g2 > 0.2) { g.globalAlpha = cc * (g1 + g2); g.fillStyle = '#ff2a2a'; g.font = 'bold 30px Consolas, monospace'; g.fillText('ERR 0x0F2', 44, H - 80); } }); };
    return r;
  } });
  // 13) 17,26 – 19,22 "robos verem o guarda noturno como um": POV do guarda — lanterna no corredor, o Toy Freddy vem andando
  //     e no "verem" (17,74) vira a cabeca pra nos; o olho vira preto de pupila branca
  const wTF = planWalk(TF, { p0: V(0.15, 0, -13.0), p1: V(0.15, 0, -6.2), t0: 17.0, t1: 19.5, step: 0.72, lift: 0.1 });
  SH.push({ a: 17.26, b: 19.22, name: 'guarda', vis: ['tfreddy'], noMove: 1, fn: (t) => {
    const k = e_io((t - 17.7) / 0.45); blackEyes(TF, t > 18.15);
    const u = rl(t, 17.26, 19.22);
    const pos = V(0.4, 1.45, mix(5.6, 6.0, u)).add(hand(t, 1, 53));
    pose(TF, t, { walk: wTF, look: V(1.6, 1.8, -4).lerp(pos, k), lookW: mix(0.5, 1, k), headTilt: 0.08 * k });
    const fl = (t > 17.3 && t < 17.36) || (t > 18.12 && t < 18.17) ? 0.1 : 1;
    const r = { pos, tgt: V(0.3, 1.3, -6).lerp(chest(TF).add(V(0, 0.25, 0)), 0.7), fov: 46 };
    r.ap = 0.0012; r.light = () => { office(0.7); torch(V(0.3, 1.6, 4.1), chest(TF), 110 * fl, 0.2); L.spot(L.rim, V(-1.8, 3.4, -17), head(TF), 22, 0x8a63ff, 0.6); };
    r.pre = () => GL.set(TF, r.pos, t > 18.15 ? 0.9 : 0.3, 0.06, 0.05);
    return r;
  } });
  // 14) 19,22 – 20,50 "criminoso, e por isso eles": Toy Freddy na entrada do escritorio, olhos pretos; o HUD do sistema
  //     trava em VERMELHO ("MATCH") — orbita curta
  const EF = V(0.25, 0, 0.6);
  // centro do ROSTO do Toy Freddy (entre os olhos e o focinho): o osso bip_head fica na base da cabeca, perto da boca
  const faceTF = () => { const hb = TF.bones.bip_head; hb.updateWorldMatrix(true, false); return V(0, 0, 0).applyMatrix4(hb.matrixWorld).add(FACE_OFF.clone().applyQuaternion(TF.root.getWorldQuaternion(new THREE.Quaternion()))); };
  const FACE_OFF = V(0, 0.17, 0.12);
  SH.push({ a: 19.22, b: 20.50, name: 'criminoso', vis: ['tfreddy'], noMove: 1, fn: (t) => {
    blackEyes(TF, true);
    const u = rl(t, 19.22, 20.50); const ang = mix(0.35, 0.08, u), R = 3.2;
    const pos = V(EF.x + Math.sin(ang) * R, mix(1.55, 1.5, u), EF.z + Math.cos(ang) * R).add(hand(t, 0.7, 54));
    pose(TF, t, { pos: EF, yaw: 0.05, look: pos, lookW: 1, headTilt: 0.12 * e_io((t - 19.4) / 0.4), lean: 0.06 });
    const r = { pos, tgt: chest(TF).add(V(0, 0.28, 0)), fov: 46 };
    r.ap = 0.0012; r.light = () => { office(0.8); torch(V(0.5, 1.5, 4.4), chest(TF), 60, 0.3); L.spot(L.rim, V(-1.2, 2.7, -2.0), head(TF), 26, 0xff3a3a, 0.6); };
    r.pre = () => { GL.set(TF, r.pos, 0.95, 0.032, 0.04); const q = faceTF().project(cam); const cx = (q.x + 1) / 2, cy = (1 - q.y) / 2;
      hud.draw((g, W, H) => { const k = e_out((t - 19.3) / 0.3), sz = mix(420, 230, k), x = cx * W, y = cy * H; g.globalAlpha = k; g.strokeStyle = '#ff2a2a'; g.lineWidth = 5;
        g.strokeRect(x - sz / 2, y - sz / 2, sz, sz); g.beginPath(); g.moveTo(x - sz / 2 - 24, y); g.lineTo(x - sz / 2 + 18, y); g.moveTo(x + sz / 2 - 18, y); g.lineTo(x + sz / 2 + 24, y); g.stroke();
        if (Math.floor(t * 6) % 2 || t > 19.9) { g.fillStyle = '#ff2a2a'; g.fillRect(x - sz / 2, y + sz / 2 + 8, 150, 38); g.fillStyle = '#fff'; g.font = 'bold 28px Consolas, monospace'; g.fillText('MATCH', x - sz / 2 + 12, y + sz / 2 + 37); }
        g.globalAlpha = 1; }); };
    return r;
  } });
  // 15) 20,50 – 21,32 "atacam": JUMPSCARE POV do Toy Freddy (bote ate a mesa, boca aberta, tremor)
  SH.push({ a: 20.50, b: 21.32, name: 'atacam', vis: ['tfreddy'], noMove: 1, fn: (t) => {
    blackEyes(TF, true);
    const k = e_io((t - 20.54) / 0.36);
    const p = V(0.25, 0, mix(2.6, 3.2, k));
    pose(TF, t, { pos: p, yaw: yawTo(p, POV), look: POV, lookW: 1, jaw: 0.55 * k, lean: 0.22 * k, headTilt: 0.05 * Math.sin(t * 40) * k, twitch: false,
      arms: c => { for (const s of ['L', 'R']) { c.add('bip_upperarm_' + s, qAxis(X, -0.75 * k)); c.add('bip_lowerarm_' + s, qAxis(X, -0.25 * k)); } } });
    const r = { pos: POV.clone().add(V(0, 0.05, -0.15 * k)), tgt: head(TF).add(V(0, -0.15, 0)), fov: mix(52, 66, k) };
    r.shake = impact(t, 20.7, 0.04, 6).add(V(Math.sin(t * 70) * 0.006, Math.cos(t * 63) * 0.006, 0));
    r.ap = 0; r.light = () => { office(1); L.spot(L.key, V(0.4, 3.2, 5.2), head(TF), 40, 0xeaf2ff, 0.6); L.spot(L.rim, V(0.3, 2.8, -1.5), head(TF), 30, 0x8a63ff, 0.7); };
    r.fx = g => { g.uStatic.value = 0.8 * smooth((t - 21.05) / 0.25); g.uFlash.value = 0.25 * gauss(t, 20.72, 0.04); };
    r.pre = () => GL.set(TF, r.pos, 0.9, 0.03, 0.035);
    return r;
  } });

  // ======================= A VERDADE (21,32 – 29,02) =======================
  // 16) 21,32 – 22,58 "Mas a verdade e bem mais": a luz falha e a Toy Chica (sem bico) surge MAIS PERTO no corredor escuro
  SH.push({ a: 21.32, b: 22.58, name: 'verdade', vis: ['tchica'], noMove: 1, fn: (t) => {
    beak(false); blackEyes(TC, true);
    const near = t > 21.86; const p = near ? V(0.0, 0, -6.2) : V(0.3, 0, -13.5);
    if (t > 21.66 && t <= 21.86) TC.root.visible = false;   // no escuro ela some... e volta MAIS PERTO
    const u = rl(t, 21.32, 22.58);
    const pos = V(0.4, 1.5, mix(3.2, 2.5, u)).add(hand(t, 0.8, 56));
    pose(TC, t, { pos: p, yaw: yawTo(p, pos), look: pos, lookW: 1, headTilt: near ? 0.2 : 0.05, jaw: near ? 0.18 : 0.05, twitch: false });
    const fl = t < 21.62 ? 1 : (t < 21.86 ? (Math.floor(t * 30) % 3 === 0 ? 0.5 : 0) : (t < 21.92 ? 0.2 : 1));
    const r = { pos, tgt: V(0.2, mix(1.45, 1.6, u), mix(-11.0, -6.2, e_io((t - 21.5) / 0.9))), fov: 44 };
    r.ap = 0.0012; r.light = () => { cold(0.03); torch(V(0.5, 1.45, 3.0), chest(TC), 90 * fl, 0.24); L.spot(L.rim, V(-1.8, 3.4, p.z - 4), head(TC), 20 * fl, 0x8a63ff, 0.6); };
    r.pre = () => GL.set(TC, r.pos, near ? 0.9 : 0.7, near ? 0.03 : 0.05, 0.035);
    return r;
  } });
  // 17) 22,58 – 24,46 "sombria: eles tem almas sim": Toy Bonnie na Party Room 3 — no "almas" (23,62) os olhos viram pretos com a
  //     pupila branca acesa (a alma); punch-in no "sim" (24,02)
  const PB3 = V(8.0, 0, -17.2);
  SH.push({ a: 22.58, b: 24.46, name: 'almas', vis: ['tbonnie'], noMove: 1, fn: (t) => {
    const sw = t > 23.62; blackEyes(TB, sw);
    const u = rl(t, 22.58, 23.98), pk = e_io((t - 23.98) / 0.48); const ang = mix(-1.0, -1.45, u), R = mix(2.8, 1.9, pk);
    const pos = V(PB3.x + Math.sin(ang) * R, mix(1.55, 1.65, pk), PB3.z + Math.cos(ang) * R).add(hand(t, 0.8, 57));
    pose(TB, t, { pos: PB3, yaw: -1.25, look: pos, lookW: 0.95, headTilt: 0.12 * e_io((t - 23.6) / 0.4), jaw: 0.06 });
    const r = { pos, tgt: chest(TB).add(V(0, mix(0.3, 0.45, pk), 0)), fov: 46 };
    r.ap = 0.0012; r.light = () => { party(PB3, sw ? 0.7 : 1, 0x3aa0ff); };
    r.pre = () => GL.set(TB, r.pos, sw ? 1.0 : 0.2, 0.035 + 0.01 * pk, 0.035);
    return r;
  } });
  // 18) 24,46 – 26,76 "E a prova definitiva que muita gente ignora esta": Game Area — fliperama do minijogo brilhando no escuro,
  //     Toy Freddy ao lado — arco
  const GF = V(24.7, 0, -10.2);
  SH.push({ a: 24.46, b: 26.76, name: 'prova', vis: ['tfreddy'], noMove: 1, fn: (t) => {
    drawST(stG, 320, 256, t, ST.frame); ST.crt(stG, 320, 256, 0.8); stTex.needsUpdate = true;
    const u = rl(t, 24.46, 26.76); const ang = mix(0.35, 0.0, u), R = 3.9, c0 = V(25.3, 0, -10.5);
    const pos = V(c0.x + Math.sin(ang) * R, mix(1.75, 1.6, u), c0.z + Math.cos(ang) * R).add(hand(t, 0.7, 58));
    pose(TF, t, { pos: GF, yaw: 0.6, look: V(25.9, 1.4, -10.4).lerp(pos, e_io((t - 25.6) / 0.5)), lookW: 0.85, headTilt: 0.06 });
    const r = { pos, tgt: V(25.25, 1.25, -10.5), fov: 50 };
    r.ap = 0.0012; r.light = () => { cold(0.04); arcGlow.intensity = 2.2; L.spot(L.key, V(24.3, 3.6, -7.6), V(25.3, 1.0, -10.6), 22, 0xc8d4f0, 0.55); L.spot(L.rim, V(27.8, 3.0, -12.8), head(TF), 24, 0x8a63ff, 0.6); L.pt(0, V(22.5, 2.5, -6.0), 0.8, 0x3aa0ff, 5); };
    return r;
  } });
  // 19) 26,76 – 29,02 "escondida no minigame SAVE THEM": mergulho na tela do fliperama; no "SAVE" (28,20) a tela 8-bit ocupa tudo
  SH.push({ a: 26.76, b: 29.02, name: 'minigame', vis: ['tfreddy'], seen: { tfreddy: [26.76, 27.3] }, noMove: 1, fn: (t) => {
    drawST(stG, 320, 256, t, ST.frame, 320 / 540); ST.crt(stG, 320, 256, 0.8); stTex.needsUpdate = true;
    pose(TF, t, { pos: GF, yaw: 0.6, look: V(25.9, 1.45, -10.4), lookW: 0.8, headTilt: 0.04 });
    // a camera para de FRENTE pra tela, com a tela INTEIRA no quadro (largura ~80% com moldura); depois a imagem 8-bit
    // cresce do retangulo da tela ate ocupar o quadro todo (sem cortar nada no caminho)
    const scr = ARC.userData.scr; scr.updateMatrixWorld(true); const sc = scr.getWorldPosition(V()); const nrm = V(0, 0, 1).applyQuaternion(scr.getWorldQuaternion(new THREE.Quaternion()));
    const fov1 = 36, D = 0.37 / (Math.tan(fov1 * Math.PI / 360) * (9 / 16));
    const u = e_io((t - 26.76) / 1.3); const p0 = V(26.0, 1.8, -7.4), p1 = sc.clone().addScaledVector(nrm, D);
    const pos = p0.clone().lerp(p1, u).add(hand(t, 1 - u, 59));
    const grow = e_io((t - 27.95) / 0.32);
    const r = { pos, tgt: V(25.1, 1.4, -10.4).lerp(sc, e_io((t - 26.9) / 1.0)), fov: mix(48, fov1, u) };
    r.ap = 0; r.light = () => { cold(0.04); arcGlow.intensity = 2.2; L.spot(L.key, V(24.3, 3.6, -7.6), V(25.3, 1.0, -10.6), 22, 0xc8d4f0, 0.55); L.spot(L.rim, V(27.8, 3.0, -12.8), head(TF), 24, 0x8a63ff, 0.6); };
    r.pre = () => { if (grow <= 0.001) return;
      // retangulo da tela projetado na HUD (540x960) -> interpola ate o quadro inteiro
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [cx, cy] of [[-0.3, -0.24], [0.3, -0.24], [-0.3, 0.24], [0.3, 0.24]]) {
        const q = V(cx, cy, 0).applyMatrix4(scr.matrixWorld).project(cam); const X = (q.x + 1) / 2 * 540, Y = (1 - q.y) / 2 * 960; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
      const rx = mix(x0, 0, grow), ry = mix(y0, 0, grow), rw = mix(x1 - x0, 540, grow), rh = mix(y1 - y0, 960, grow);
      hud.draw(g => { g.globalAlpha = 1; g.save(); g.beginPath(); g.rect(rx, ry, rw, rh); g.clip(); g.translate(rx, ry);
        drawST(g, rw, rh, t, ST.frame, rw / 540); ST.crt(g, rw, rh, 1); g.restore(); }); };
    return r;
  } });

  // ======================= SAVE THEM (8-bit, 29,02 – 39,41) =======================
  const pix = (a, b, name, sel, extra) => SH.push({ a, b, name, vis: [], noMove: 1, fn: (t) => {
    map.visible = false; ARC.visible = false;
    const r = { pos: V(0, 50, 0), tgt: V(0, 50, -1), fov: 40, ap: 0, dust: 0, shaft: 0 };
    r.light = () => { L.hemi.intensity = 0; };
    r.fx = g => { g.uVig.value = 0.1; g.uCA.value = 0.0006; };
    r.pre = () => hud.draw((g, W, H) => { drawST(g, W, H, t, sel); ST.crt(g, W, H, 1); if (extra) extra(g, W, H, t); });
    return r;
  } });
  pix(29.02, 30.48, 'st_andamos', ST.frame);
  pix(30.48, 31.79, 'st_pizzaria', ST.frame);
  pix(31.79, 34.29, 'st_corpos', ST.frame);
  pix(34.29, 35.83, 'st_vitimas', ST.frameBody);
  pix(35.83, 37.05, 'st_william', ST.framePurple);
  pix(37.05, 39.41, 'st_puppet', ST.framePuppet, (g, W, H, t) => ST.staticNoise(g, W, H, t, smooth((t - 38.85) / 0.5)));

  // ======================= A PUPPET (39,41 – 46,89) =======================
  // 26) 39,41 – 40,99 "Puppet. Nos sabemos que ela": a Puppet SOBE da caixa de presente do Prize Corner — grua subindo
  const BOX = V(29.96, 0, -12.64);
  // a caixa agora e ABERTA: as paredes dela escondem o corpo de verdade; o plano de corte so tira o que fica abaixo do piso
  const PU_TOP = 2.35;                                                      // topo da cabeca acima da raiz (medido)
  const riseAt = s => e_out(clamp((s - 39.62) / 0.85, 0, 1));             // sai como jack-in-the-box: arranque forte, desacelera
  const headTop = s => mix(-1.75, -0.62, riseAt(s)) + PU_TOP;
  const puppetBox = (t, rise, o = {}, lidTh = LID.thW) => { puPlane.constant = -0.03; LID.on(true); LID.open(lidTh);
    pose(PU, t, Object.assign({ pos: V(BOX.x, mix(-1.75, -0.62, rise), BOX.z), yaw: yawTo(BOX, V(29.2, 0, -16.0)), breathe: 0.6, twitch: false,
      arms: c => { for (const s of ['L', 'R']) { c.add('bip_upperarm_' + s, qAxis(Z, (s === 'L' ? -1 : 1) * 0.12 * rise)); c.add('bip_lowerarm_' + s, qAxis(X, -0.15 * rise)); } } }, o)); };
  SH.push({ a: 39.41, b: 40.99, name: 'puppet', vis: ['puppet'], noMove: 1, fn: (t) => {
    const rise = riseAt(t);
    const u = rl(t, 39.41, 40.99);
    const pos = V(mix(28.9, 29.2, u), mix(1.0, 1.7, u), mix(-15.9, -15.5, u)).add(hand(t, 0.6, 60));
    puppetBox(t, rise, { look: pos, lookW: 0.7 * rise, headTilt: 0.12 * rise }, LID.sim(t, headTop));
    const r = { pos, tgt: V(BOX.x, mix(1.0, 1.75, rise), BOX.z), fov: 46 };
    r.ap = 0.0012; r.light = () => prize(1);
    return r;
  } });
  // (27 e 28 = mapa o1, FNaF 1)
  // 29) 44,13 – 45,91 "fez exatamente o mesmo com essa": a Puppet diante do Show Stage, braco estendido; os olhos dos Toys acendem
  const PS = V(22.9, 0, -27.55);
  SH.push({ a: 44.13, b: 45.91, name: 'mesmo', vis: ['puppet', 'tfreddy', 'tbonnie', 'tchica'], seen: { puppet: [44.13, 45.91], tfreddy: [44.13, 45.91], tbonnie: [44.13, 45.91] }, noMove: 1, fn: (t) => {
    const u = rl(t, 44.13, 45.91);
    const pos = V(mix(23.7, 23.3, u), mix(1.75, 1.85, u), mix(-25.1, -25.35, u)).add(hand(t, 0.6, 61));
    const ra = e_io((t - 44.35) / 0.55), lit = smooth((t - 44.95) / 0.5);
    pose(PU, t, { pos: PS, yaw: yawTo(PS, pos) + 0.45, look: pos, lookW: 0.9 * (1 - lit) + 0.3, breathe: 0.5, twitch: false,
      arms: c => { c.add('bip_upperarm_R', qAxis(Z, 0.95 * ra)); c.add('bip_lowerarm_R', qAxis(Z, 0.25 * ra)); } });
    pose(TF, t, { pos: SF, yaw: 0, look: head(PU), lookW: 0.6 * lit }); pose(TB, t, { pos: SB, yaw: 0.15, look: head(PU), lookW: 0.5 * lit }); pose(TC, t, { pos: SC, yaw: -0.15, look: head(PU), lookW: 0.5 * lit });
    const r = { pos, tgt: V(23.35, 1.75, -29.4), fov: 62 };
    r.ap = 0.0012; r.light = () => { stage(0.75); L.spot(L.acc[1], V(20.5, 3.0, -24.0), head(PU), 18, 0xdfe8ff, 0.4); };
    r.pre = () => { for (const c of [TF, TB, TC]) GL.set(c, r.pos, 0.9 * lit, 0.04, 0.04); };
    return r;
  } });
  // 30) 45,91 – 46,89 "nova geracao": os 3 Toys no palco, olhos acesos — pull-out
  SH.push({ a: 45.91, b: 46.89, name: 'geracao', vis: ['tfreddy', 'tbonnie', 'tchica'], noMove: 1, fn: (t) => {
    const u = rl(t, 45.91, 46.89);
    const pos = V(mix(23.4, 23.8, u), mix(1.7, 1.95, u), mix(-26.0, -25.2, u)).add(hand(t, 0.6, 62));
    pose(TF, t, { pos: SF, yaw: 0, look: pos, lookW: 0.9 }); pose(TB, t, { pos: SB, yaw: 0.15, look: pos, lookW: 0.8, headTilt: -0.08 }); pose(TC, t, { pos: SC, yaw: -0.15, look: pos, lookW: 0.8, headTilt: 0.08 });
    const r = { pos, tgt: V(23.6, 1.65, -30.1), fov: 62 };
    r.ap = 0.0012; r.light = () => stage(0.8);
    r.pre = () => { for (const c of [TF, TB, TC]) GL.set(c, r.pos, 0.85, 0.045, 0.04); };
    return r;
  } });

  // ======================= COMPORTAMENTO (46,89 – 56,57) =======================
  // 31) 46,89 – 48,71 "Aquele comportamento assustador da": Toy Chica sem bico andando no salao principal (follow)
  const wTC = planWalk(TC, { p0: V(24.4, 0, -20.6), p1: V(24.4, 0, -15.6), t0: 46.6, t1: 49.2, step: 0.62, lift: 0.09 });
  SH.push({ a: 46.89, b: 48.71, name: 'comportamento', vis: ['tchica'], noMove: 1, fn: (t) => {
    beak(false); blackEyes(TC, true);
    const u = rl(t, 46.89, 48.71);
    pose(TC, t, { walk: wTC, look: V(24.4, 1.6, -10), lookW: 0.5, headTilt: 0.1 * Math.sin(t * 1.3) + 0.08 });
    const cp = chest(TC);
    const pos = V(mix(25.0, 24.7, u), 1.55, cp.z + mix(2.9, 2.6, u)).add(hand(t, 0.8, 63));
    const r = { pos, tgt: cp.clone().add(V(0, 0.25, 0)), fov: 48 };
    r.ap = 0.0012; r.light = () => { cold(0.05); torch(pos.clone().add(V(0.3, 0.1, 0.4)), cp, 55, 0.3); L.spot(L.rim, V(22.6, 3.6, cp.z - 3), head(TC), 26, 0xff4aa0, 0.6); L.pt(0, V(25.6, 3.5, cp.z), 1.0, 0x7a5cff, 6); };
    r.pre = () => GL.set(TC, r.pos, 0.85, 0.03, 0.035);
    return r;
  } });
  // 32) 48,71 – 49,59 "Toy Chica ou o": Toy Chica na entrada do escritorio inclinando a cabeca — push-in
  const EC = V(0.2, 0, 1.0);
  SH.push({ a: 48.71, b: 49.59, name: 'toychica', vis: ['tchica'], noMove: 1, fn: (t) => {
    beak(false); blackEyes(TC, true);
    const u = rl(t, 48.71, 49.59);
    const pos = V(mix(0.3, 0.2, u), 1.45, mix(4.2, 3.75, u)).add(hand(t, 0.7, 64));
    pose(TC, t, { pos: EC, yaw: yawTo(EC, POV), look: pos, lookW: 1, headTilt: 0.05 + 0.28 * e_io((t - 48.8) / 0.5), jaw: 0.15, lean: 0.08 });
    const r = { pos, tgt: chest(TC).add(V(0, 0.3, 0)), fov: 46 };
    r.ap = 0.0012; r.light = () => { office(0.8); torch(V(0.5, 1.5, 4.6), chest(TC), 60, 0.3); L.spot(L.rim, V(-1.0, 2.6, -2.5), head(TC), 26, 0xff4aa0, 0.6); };
    r.pre = () => GL.set(TC, r.pos, 0.9, 0.028, 0.035);
    return r;
  } });
  // 33) 49,59 – 51,15 "Mangle subindo pelo teto": a camera sobe e revela a Mangle grudada no teto do corredor
  const MH = V(0.1, 3.84, -10.5);
  SH.push({ a: 49.59, b: 51.15, name: 'mangle2', vis: ['mangle'], noMove: 1, fn: (t) => {
    mgCrawl(t, 9.0, V(MH.x, MH.y, -12.2), 49.4, 0.62);
    const u = rl(t, 49.59, 51.15);
    const pos = V(0.5, mix(1.0, 1.7, u), mix(-6.6, -7.2, u)).add(hand(t, 0.8, 65));
    const r = { pos, tgt: V(0.2, mix(1.6, 3.0, e_io((t - 49.6) / 1.2)), -10.6), fov: 52 };
    r.ap = 0.0012; r.light = () => { cold(0.04); torch(V(0.5, 1.4, -3.5), MH.clone().add(V(0, -0.7, 0)), 80, 0.3); L.spot(L.rim, V(-1.8, 1.0, -14.0), MH.clone().add(V(0, -0.6, 0)), 28, 0xff4aa0, 0.6); };
    return r;
  } });
  // 34) 51,15 – 53,19 "nao sao simples bugs do sistema": Mangle PENDURADA no teto do escritorio (fiel ao jogo); estatica de radio — grua descendo
  const MO = V(-0.6, 3.84, 3.4);
  SH.push({ a: 51.15, b: 53.19, name: 'bugs', vis: ['mangle'], noMove: 1, fn: (t) => {
    mgPlay('Idle', 6.0 + (t - 51.15), true, MO, Math.PI * 0.85);
    const u = rl(t, 51.15, 53.19);
    const pos = V(mix(1.4, 1.1, u), mix(1.95, 1.5, u), mix(6.0, 5.6, u)).add(hand(t, 0.8, 66));
    const g1 = gauss(t, 52.08, 0.06), g2 = gauss(t, 52.5, 0.05);
    const r = { pos, tgt: MO.clone().add(V(0.1, -1.05, 0.1)), fov: 54 };
    r.ap = 0.0012; r.light = () => { office(0.9 * (1 - 0.7 * (g1 + g2))); L.spot(L.key, V(0.6, 1.4, 5.2), MO.clone().add(V(0, -0.9, 0)), 30, 0xdfe8ff, 0.45); L.spot(L.rim, V(-2.6, 3.0, 0.4), MO.clone().add(V(0, -0.8, 0)), 26, 0xff4aa0, 0.6); };
    r.fx = g => { g.uStatic.value = 0.12 + 0.6 * (g1 + g2); g.uCA.value = 0.0012 + 0.012 * (g1 + g2); };
    return r;
  } });
  // 35) 53,19 – 54,45 "E o puro instinto da": os 3 Toys vindo juntos pelo corredor (lanterna) — travelling pra tras
  const w3 = [[TF, V(0.1, 0, -14.2), V(0.1, 0, -9.4)], [TB, V(-1.15, 0, -15.4), V(-1.15, 0, -10.8)], [TC, V(1.25, 0, -15.0), V(1.25, 0, -10.3)]].map(([c, a, b]) => [c, planWalk(c, { p0: a, p1: b, t0: 52.9, t1: 55.0, step: 0.66, lift: 0.1 })]);
  SH.push({ a: 53.19, b: 54.45, name: 'instinto', vis: ['tfreddy', 'tbonnie', 'tchica'], noMove: 1, fn: (t) => {
    beak(false); for (const c of [TF, TB, TC]) blackEyes(c, true);
    const u = rl(t, 53.19, 54.45);
    const pos = V(0.2, 1.5, mix(-5.2, -4.5, u)).add(hand(t, 1, 67));
    for (const [c, w] of w3) pose(c, t, { walk: w, look: pos, lookW: 0.8, headTilt: 0.06 });
    const r = { pos, tgt: chest(TF).add(V(0, 0.15, -0.6)), fov: 50 };
    r.ap = 0.0012; r.light = () => { cold(0.03); torch(V(0.5, 1.4, -3.0), chest(TF), 90, 0.34); L.spot(L.rim, V(0.2, 3.5, -19), V(0.1, 1.8, -12), 30, 0x8a63ff, 0.7); };
    r.pre = () => { for (const [c] of w3) GL.set(c, r.pos, 0.9, 0.045, 0.04); };
    return r;
  } });
  // 36) 54,45 – 55,39 "vinganca dessas": JUMPSCARE POV da Mangle — como no FNaF 2, ela DESPENCA do teto de cabeca pra baixo
  //     na cara do guarda (animacao oficial do bote, de ponta-cabeca, descendo)
  SH.push({ a: 54.45, b: 55.39, name: 'vinganca', vis: ['mangle'], noMove: 1, fn: (t) => {
    const dr = e_io((t - 54.45) / 0.44), MJ = V(0.0, mix(3.5, 2.25, dr), 4.0);
    mgPlay('Idle', 3.0 + (t - 54.45), true, MJ, yawTo(MJ, POV));   // clipe calmo: o susto e a queda + tremor + som (o clipe de bote passa do limite de tranco nas maos)
    const hp = MG.wp('bip_head');
    const r = { pos: POV.clone().add(V(0, 0.04, 0)), tgt: V(0.0, 1.9, 4.1).lerp(hp, 0.75), fov: 60 };
    r.shake = impact(t, 54.66, 0.045, 6).add(V(Math.sin(t * 70) * 0.005, Math.cos(t * 63) * 0.005, 0));
    r.ap = 0; r.light = () => { office(1); L.spot(L.key, V(0.4, 1.6, 5.6), hp, 9, 0xeaf2ff, 0.6); L.spot(L.rim, V(0.3, 3.6, 2.0), hp, 12, 0xff4aa0, 0.7); };
    r.fx = g => { g.uStatic.value = 0.75 * smooth((t - 55.15) / 0.24); g.uFlash.value = 0.25 * gauss(t, 54.68, 0.04); };
    return r;
  } });
  // 37) 55,39 – 56,57 "novas criancas": os 3 Toys no palco escuro, olhos pretos de pupila branca (as criancas) — grua subindo
  SH.push({ a: 55.39, b: 56.57, name: 'criancas', vis: ['tfreddy', 'tbonnie', 'tchica'], noMove: 1, fn: (t) => {
    for (const c of [TF, TB, TC]) blackEyes(c, true);
    const u = rl(t, 55.39, 56.57);
    const pos = V(mix(23.9, 23.6, u), mix(1.1, 1.6, u), -25.3).add(hand(t, 0.6, 68));
    pose(TF, t, { pos: SF, yaw: 0, look: pos, lookW: 0.95 }); pose(TB, t, { pos: SB, yaw: 0.2, look: pos, lookW: 0.9, headTilt: -0.1 }); pose(TC, t, { pos: SC, yaw: -0.2, look: pos, lookW: 0.9, headTilt: 0.12 });
    const r = { pos, tgt: V(23.6, mix(1.9, 1.7, u), -30.1), fov: 62 };
    r.ap = 0.0012; r.light = () => { stage(0.45); L.fill.intensity = 0; };
    r.pre = () => { for (const c of [TF, TB, TC]) GL.set(c, r.pos, 1, 0.035, 0.04); };
    return r;
  } });

  // ======================= FINAL (56,57 – 62,5) =======================
  // 38) 56,57 – 57,91 "E ai, voce ja sabia dessa": Toy Freddy no escritorio inclinando a cabeca (pergunta) — arco
  const OF = V(-0.6, 0, 3.0);
  SH.push({ a: 56.57, b: 57.91, name: 'sabia', vis: ['tfreddy'], noMove: 1, fn: (t) => {
    const u = rl(t, 56.57, 57.91); const ang = mix(0.5, 0.15, u), R = 2.9;
    const pos = V(OF.x + Math.sin(ang) * R, mix(1.6, 1.55, u), OF.z + Math.cos(ang) * R).add(hand(t, 0.7, 69));
    pose(TF, t, { pos: OF, yaw: 0.1, look: pos, lookW: 1, headTilt: 0.26 * e_io((t - 56.75) / 0.5), jaw: 0.1 * gauss(t, 57.2, 0.15) });
    const r = { pos, tgt: chest(TF).add(V(0, 0.28, 0)), fov: 46 };
    r.ap = 0.0012; r.light = () => { office(1); L.spot(L.key, V(1.2, 3.4, 5.4), chest(TF), 28, 0xdfe8ff, 0.5); L.spot(L.rim, V(-2.0, 2.8, 0.2), head(TF), 26, 0x8a63ff, 0.6); };
    r.pre = () => GL.set(TF, r.pos, 0.3, 0.03, 0.05);
    return r;
  } });
  // 39) 57,91 – 59,47 "segunda tragedia ou achava que era": a Puppet na caixa do Prize Corner, com as lagrimas, encara a lente — push-in
  SH.push({ a: 57.91, b: 59.47, name: 'tragedia', vis: ['puppet'], noMove: 1, fn: (t) => {
    const u = rl(t, 57.91, 59.47);
    const pos = V(mix(28.6, 29.3, u), 1.8, mix(-15.6, -14.9, u)).add(hand(t, 0.6, 70));
    puppetBox(t, 1, { look: pos, lookW: 0.9, headTilt: 0.1 + 0.08 * e_io((t - 58.3) / 0.6) });
    const r = { pos, tgt: head(PU).add(V(0, -0.3, 0)), fov: 44 };
    r.ap = 0.0012; r.light = () => prize(1);
    return r;
  } });
  // 40) 59,47 – 60,59 "so um virus no sistema?": tablet na CAM 04 com o Toy Bonnie e glitch de "virus"
  const PB4b = V(9.7, 0, -8.0);
  SH.push({ a: 59.47, b: 60.59, name: 'virus', vis: ['tbonnie'], feed: 1, seen: {}, noMove: 1, fn: (t) => {
    pose(TB, t, { pos: PB4b, yaw: 0.1, look: feed04.position, lookW: 0.9, headTilt: 0.15 * Math.sin(t * 3) });
    const gl = gauss(t, 59.75, 0.08) + gauss(t, 60.1, 0.06) + 0.6 * gauss(t, 60.4, 0.05);
    tab.update(t, 1, clamp(0.15 + 0.85 * gl));
    const fwd = V(0.0, -0.3, -1).normalize(); const tp = POV.clone().addScaledVector(fwd, 0.6);
    tab.group.position.copy(tp); tab.group.lookAt(POV.clone().add(V(0, -0.03, 0))); tab.group.updateMatrixWorld(true); tab.group.visible = true;
    const scrC = tab.group.localToWorld(V(0, 0, 0)); const u = rl(t, 59.47, 60.59);
    const r = { pos: POV.clone().lerp(scrC.clone().addScaledVector(fwd, -0.28), 0.05 + 0.2 * u).add(hand(t, 0.8, 71)), tgt: scrC, fov: 54 };
    r.ap = 0; r.light = () => { office(0.5); tab.glow.intensity = 0.7; party(PB4b, 1, 0x3aa0ff); };
    r.fx = g => { g.uCA.value = 0.0012 + 0.01 * gl; };
    r.pre = () => tab.render([tab.group]);
    return r;
  } });
  // 41) 60,59 – 62,5 "Comenta ai e me segue para mais segredos": Toy Chica sem bico se inclina na porta do escritorio; a luz apaga no fim
  SH.push({ a: 60.59, b: 62.6, name: 'final', vis: ['tchica'], noMove: 1, fn: (t) => {
    beak(false); blackEyes(TC, true);
    const u = rl(t, 60.59, 62.6);
    const p = V(-0.2, 0, 1.9);
    const pos = V(mix(-0.75, -0.55, u), mix(1.5, 1.45, u), mix(5.3, 4.6, u)).add(hand(t, 0.6, 72));
    pose(TC, t, { pos: p, yaw: yawTo(p, POV), look: pos, lookW: 1, headTilt: 0.18 * e_io((t - 60.8) / 0.6), lean: 0.12 * e_io((t - 60.7) / 0.7), jaw: 0.12 + 0.08 * gauss(t, 61.3, 0.2) });
    const off = t > 62.25 ? 0 : 1;
    const r = { pos, tgt: chest(TC).add(V(0, 0.3, 0)), fov: 46 };
    r.ap = 0.0012; r.light = () => { office(0.85 * off); torch(V(-0.4, 1.6, 4.3), chest(TC), 55 * off, 0.3); L.spot(L.rim, V(-1.2, 2.6, -2.2), head(TC), 26 * off, 0xff4aa0, 0.6); };
    r.fx = g => { g.uFade.value = smooth((t - 62.25) / 0.2); };
    r.pre = () => GL.set(TC, r.pos, 0.95 * off, 0.028, 0.035);
    return r;
  } });
  SH.sort((a, b) => a.a - b.a);
  return SH;
}
