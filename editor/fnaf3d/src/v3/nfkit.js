// Video 8 (Nightmare Foxy) — kit: portas venezianas do armario (abrem/fecham de verdade), pelucia do Foxy, lagrimas,
// HUD de tela (CRT/pixels) e o MINIJOGO 8-bit proprio (o irmao de mascara de Foxy assusta o menino que chora).
import * as THREE from 'three';
import { guardJaw } from '../selfhit.js';
import { clamp, hash } from '../core.js';
import { loadGLB } from '../cast.js';
import { softTex } from './sbkit.js';
import { canvasTex } from './sbprops.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const nc = o => { o.userData.noCheck = true; o.traverse && o.traverse(k => { k.userData.noCheck = true; }); return o; };
const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };

// ---------- armario: some com o batente sanfonado fixo do mapa e com a arara do meio; constroi batente + 2 folhas ----------
// vao interno x -0,80..1,30 (centro 0,25), altura 2,42; folhas giram pra dentro do QUARTO (+z) nas dobradicas de fora.
export const CL = { x0: -0.8, x1: 1.3, cx: 0.25, z: -6.06, h: 2.42 };
export function closet(scene, map, { day = false } = {}) {
  map.traverse(o => { if (o.isMesh && /^ClosetFrame_Doorframe|^Clothes_Clothes_0/.test(o.name)) o.visible = false; });
  const louv = canvasTex(256, 600, (g, w, h) => {
    g.fillStyle = '#e9e6de'; g.fillRect(0, 0, w, h);
    const S = 22, top = 40, bot = h - 40; g.fillStyle = '#cfcac0'; g.fillRect(S, top, w - 2 * S, bot - top);
    for (let y = top + 4; y < bot - 6; y += 15) { const gr = g.createLinearGradient(0, y, 0, y + 13); gr.addColorStop(0, '#fbfaf6'); gr.addColorStop(0.7, '#d7d2c8'); gr.addColorStop(1, '#3a3631');
      g.fillStyle = gr; g.fillRect(S + 2, y, w - 2 * S - 4, 13); }
    g.fillStyle = '#e9e6de'; g.fillRect(0, h / 2 - 14, w, 28);   // travessa do meio
    g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 3; g.strokeRect(S, top, w - 2 * S, bot - top);
  });
  const mat = new THREE.MeshStandardMaterial({ map: louv, roughness: 0.62, color: day ? 0xb8b4ac : 0x8c8a86 });
  const edge = new THREE.MeshStandardMaterial({ color: day ? 0xbcb8b0 : 0x8e8b86, roughness: 0.6 });
  const W = (CL.x1 - CL.x0) / 2 - 0.006, T = 0.034;
  const mk = (side) => { const piv = new THREE.Group(); const hx = side < 0 ? CL.x0 : CL.x1; piv.position.set(hx, 0, CL.z);
    const geo = new THREE.BoxGeometry(W, CL.h - 0.02, T); geo.translate(-side * W / 2, CL.h / 2, 0);
    const leaf = new THREE.Mesh(geo, [edge, edge, edge, edge, mat, mat]); leaf.castShadow = true; leaf.receiveShadow = true; leaf.name = 'portaArmario';
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), new THREE.MeshStandardMaterial({ color: 0xb89a5a, metalness: 0.9, roughness: 0.3 }));
    knob.position.set(-side * (W - 0.07), 1.05, T / 2 + 0.02); knob.name = 'macaneta'; piv.add(leaf, knob); scene.add(piv); return piv; };
  const L = mk(-1), R = mk(1);
  // batente (3 pecas) rente a parede
  const fm = new THREE.MeshStandardMaterial({ color: day ? 0xc4c0b8 : 0x929089, roughness: 0.55 });
  for (const [x, y, w, h] of [[CL.x0 - 0.05, CL.h / 2 + 0.03, 0.1, CL.h + 0.06], [CL.x1 + 0.05, CL.h / 2 + 0.03, 0.1, CL.h + 0.06], [CL.cx, CL.h + 0.07, CL.x1 - CL.x0 + 0.2, 0.1]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.14), fm); b.position.set(x, y, CL.z + 0.02); b.receiveShadow = true; b.name = 'batente'; scene.add(b); }
  return { L, R,
    // a = abertura em radianos (0 fechada); a esquerda gira pra +z no sentido horario visto de cima
    set(aL, aR = aL) { L.rotation.y = -aL; R.rotation.y = aR; L.updateMatrixWorld(true); R.updateMatrixWorld(true); },
    edgeL() { return L.localToWorld(V(W, 0, 0.03)); }, edgeR() { return R.localToWorld(V(-W, 0, 0.03)); } };
}

// ---------- pelucia do Foxy (fplush.glb, sem rig util) ----------
export async function plush(scene, H = 0.46) {
  const g = await loadGLB('/assets/fplush.glb'); const o = g.scene; const box = new THREE.Box3().setFromObject(o);
  const s = H / (box.max.y - box.min.y); const wrap = new THREE.Group(); const inner = new THREE.Group(); inner.add(o); wrap.add(inner);
  inner.scale.setScalar(s); inner.position.set(-(box.min.x + box.max.x) / 2 * s, -box.min.y * s, -(box.min.z + box.max.z) / 2 * s);
  o.traverse(k => { if (k.isMesh) { k.castShadow = true; k.receiveShadow = true; k.frustumCulled = false; if (k.material) k.material.envMapIntensity = 0.4; } });
  wrap.visible = false; wrap.name = 'pelucia'; scene.add(wrap);
  return { g: wrap, set(p, yaw = 0, k = 1, tilt = 0) { wrap.position.copy(p); wrap.rotation.set(tilt, yaw, 0); wrap.scale.setScalar(Math.max(1e-3, k)); wrap.visible = k > 0.01; wrap.updateMatrixWorld(true); }, off() { wrap.visible = false; } };
}

// ---------- lagrimas: gotinhas que escorrem do canto do olho e caem ----------
export function tears(scene, N = 14) {
  const mat = new THREE.SpriteMaterial({ map: softTex(), color: 0xbfe4ff, transparent: true, depthWrite: false, opacity: 0.9, fog: false });
  const S = []; for (let i = 0; i < N; i++) { const s = nc(new THREE.Sprite(mat.clone())); s.visible = false; scene.add(s); S.push(s); }
  return { off() { S.forEach(s => (s.visible = false)); },
    set(t, c, I = 1) {   // c = crianca (Char)
      if (I <= 0.01) { S.forEach(s => (s.visible = false)); return; }
      const q = c.root.getWorldQuaternion(new THREE.Quaternion()), fw = V(0, 0, 1).applyQuaternion(q), up = V(0, 1, 0);
      S.forEach((s, i) => { const side = i % 2 ? 'bip_eye_R' : 'bip_eye_L'; const e = c.wp(side); const life = 0.9 + 0.5 * hash(i * 3.1);
        const u = ((t + hash(i * 7.7) * life) % life) / life; const p = e.clone().addScaledVector(fw, 0.012).addScaledVector(up, -0.012 - 0.05 * u * u);
        const hd = c.wp('bip_head'); const out = e.clone().sub(hd); out.y = 0; out.normalize(); p.addScaledVector(out, 0.006 + 0.004 * u);
        s.position.copy(p); const z = 0.008 * (1 - 0.4 * u); s.scale.set(z, z * 1.35, 1); s.material.opacity = 0.85 * I * Math.sin(Math.PI * u); s.visible = true; });
    } };
}

// ---------- HUD (plano preso na camera) pra desenhar tela 8-bit / pixels ----------
export function makeHud(cam, scene) {
  if (!cam.parent) scene.add(cam);
  const cv = document.createElement('canvas'); cv.width = 540; cv.height = 960; const g = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }));
  m.renderOrder = 999; m.frustumCulled = false; m.userData.noCheck = true; m.visible = false; cam.add(m);
  return { draw(fn) { g.clearRect(0, 0, 540, 960); g.globalAlpha = 1; fn(g, 540, 960); tex.needsUpdate = true; m.visible = true; const d = 0.06; m.position.set(0, 0, -d);
      const h = 2 * d * Math.tan(cam.fov * Math.PI / 360); m.scale.set(h * cam.aspect, h, 1); },
    off() { m.visible = false; } };
}

// ---------- MINIJOGO 8-bit (releitura propria): quarto roxo, cama, armario; o menino chora sentado; a porta abre e o
// irmao com mascara de Foxy pula gritando; o menino cai pra tras. Mundo 96 x 170 "pixels de jogo" (vertical).
const PAL = { k: '#000000', w: '#f2f2f2', g: '#9a9a9a', G: '#5e5e5e', c: '#5fd3ff', d: '#1c1630', p: '#3a2a6a', P: '#57409a', v: '#2a1f4e',
  r: '#d8263a', R: '#8a1424', f: '#f1c49a', n: '#6b3a1a', y: '#ffd21e', b: '#2a3a8a', B: '#4a5ab8', o: '#c47a3a', t: '#e8e0c8', s: '#6a6a7a' };
const KID = ['..nnnn..', '.nnnnnn.', '.nffffn.', '.fkffkf.', '.fcffcf.', '..ffff..', '.kkkkkk.', 'kkkkkkkk', 'fkkkkkkf', 'f.bbbb.f', '..bbbb..', '..ff.ff.', '..kk.kk.'];
const KID_S = ['..nnnn..', '.nnnnnn.', '.nffffn.', '.fkffkf.', '.fcffcf.', '..ffff..', '.kkkkkk.', 'fkkkkkkf', '.kkkkkk.', 'ffbbbbff'];   // sentado chorando
const KID_F = ['.f......f.', '.f.nnnn.f.', '..nnnnnn..', '..nfkkfn..', '..fffff...', '..kkkkkk..', 'ffbbbbkkff'];          // caido pra tras, bracos pra cima
const BRO = ['r......r', 'rr....rr', 'rrrrrrrr', 'rtkrrktr', 'rrrrrrrr', '.rttttr.', '.rwkwkr.', '..rrrr..', '.gggggg.', 'fggggggf', 'f.gggg.f', '..bbbb..', '..bb.bb.', '..bb.bb.', '.kkk.kkk'];
const BRO_J = ['f.r......r.f', 'f.rr....rr.f', 'f.rrrrrrrr.f', 'f.rtkrrktr.f', 'f.rrrrrrrr.f', 'f..rttttr..f', '.f.rwkwkr.f.', '..f.rrrr.f..', '...gggggg...', '...gggggg...', '....gggg....', '....bbbb....', '...bb..bb...', '..kk....kk..'];
function spr(g, rows, x, y, px, a = 1) { g.globalAlpha = a; const w = rows[0].length;
  for (let j = 0; j < rows.length; j++) for (let i = 0; i < w; i++) { const c = PAL[rows[j][i]]; if (!c) continue; g.fillStyle = c; g.fillRect(Math.round(x + i * px), Math.round(y + j * px), Math.ceil(px), Math.ceil(px)); }
  g.globalAlpha = 1; }
export const M8 = { T0: 32.89, TOPEN: 34.15, TJUMP: 34.55 };
export function mini8(g, W, H, t) {
  const px = W / 96, ox = 0, oy = (H - 170 * px) / 2;
  const R = (x, y, w, h, c) => { g.fillStyle = PAL[c] || c; g.fillRect(ox + x * px, oy + y * px, w * px, h * px); };
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  R(0, 0, 96, 170, 'v'); R(0, 0, 96, 104, 'p');                                    // parede e chao
  for (let x = 0; x < 96; x += 8) R(x, 0, 4, 104, 'P');                            // listras do papel de parede
  R(0, 104, 96, 2, 'k');
  // janela com lua
  R(8, 22, 22, 26, 'k'); R(10, 24, 18, 22, 'b'); R(19, 24, 1, 22, 'k'); R(10, 34, 18, 1, 'k'); R(13, 27, 4, 4, 'w');
  // cama
  R(4, 112, 40, 14, 'B'); R(4, 108, 12, 6, 'w'); R(2, 104, 4, 26, 'o'); R(42, 110, 4, 20, 'o');
  // armario (porta abre: duas folhas que encolhem)
  const op = sm((t - M8.TOPEN) / 0.35); R(56, 48, 34, 58, 'k');
  const lw = Math.round(17 * (1 - 0.8 * op));
  R(56, 48, lw, 58, 't'); R(90 - lw, 48, lw, 58, 't'); for (let y = 52; y < 104; y += 4) { R(57, y, lw - 2, 1, 's'); R(91 - lw, y, lw - 2, 1, 's'); }
  // olhos no escuro da fresta antes do pulo
  const peek = sm((t - (M8.TOPEN - 0.3)) / 0.2) * (1 - sm((t - M8.TJUMP) / 0.05));
  if (peek > 0) { R(70, 66, 2, 1, 'y'); R(75, 66, 2, 1, 'y'); }
  const jumped = t >= M8.TJUMP, ju = clamp((t - M8.TJUMP) / 0.25);
  // menino: sentado chorando -> cai pra tras quando o irmao pula
  const kx = 30, ky = 136; const bob = Math.floor(t * 6) % 2;
  if (!jumped || ju < 0.3) { spr(g, KID_S, ox + kx * px, oy + (ky + bob * 0.5) * px, px);
    if (Math.floor(t * 8) % 2 === 0) { R(kx + 2, ky + 6, 1, 2, 'c'); R(kx + 5, ky + 6, 1, 2, 'c'); } }   // lagrimas piscando
  else spr(g, KID_F, ox + (kx - 2) * px, oy + (ky + 3) * px, px);
  // irmao com a mascara de Foxy: salta do armario em direcao ao menino
  if (jumped) { const bx = 70 - 26 * ju, by = 72 + 40 * ju - 26 * Math.sin(Math.PI * ju); spr(g, BRO_J, ox + (bx - 6) * px, oy + by * px, px);
    if (t - M8.TJUMP < 0.6 && Math.floor(t * 12) % 2 === 0) { g.fillStyle = PAL.w; g.font = `bold ${Math.round(9 * px)}px monospace`; g.textAlign = 'center'; g.fillText('!!', ox + (bx + 4) * px, oy + (by - 6) * px); } }
  // moldura de jogo + linhas de varredura
  g.globalAlpha = 0.18; g.fillStyle = '#000'; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 2); g.globalAlpha = 1;
}

// ---------- clipes oficiais (Help Wanted) com a raiz compensada: o jogo anima o personagem na posicao do MUNDO dele.
// modo 'inPlace': tira o deslocamento horizontal da bacia (andar/correr parado no lugar; a cena move a raiz);
// modo 'anchor': a bacia no instante refT cai em pos (o resto do movimento e relativo a esse instante).
window.THREE = THREE;
export function clipper(c) {
  const mx = new THREE.AnimationMixer(c.inner.children[0]); const acts = {}; let last = null;
  const bindP = c.cp('bip_pelvis');
  const pel = () => { c.root.updateMatrixWorld(true); return c.root.worldToLocal(c.wp('bip_pelvis')); };
  const at = (name, time) => { const cl = c.clips.find(a => a.name.includes(name)); if (!cl) throw new Error('clipe ' + name);
    if (last !== cl) { mx.stopAllAction(); acts[cl.name] = acts[cl.name] || mx.clipAction(cl); acts[cl.name].reset(); acts[cl.name].play(); last = cl; }
    mx.setTime(Math.max(0, Math.min(time, cl.duration - 1e-3)));
    // o mixer so escreve no osso quando o valor MUDA desde a ultima vez; como c.reset() sobrescreve os ossos (e cada quadro avalia
    // o plano 2x), forca a escrita de todos os canais -> sem isso a animacao oficial congela na pose de repouso
    const ai = mx._accuIndex; for (const pm of mx._bindings) pm.binding.setValue(pm.buffer, (ai + 1) * pm.valueSize);
    return cl; };
  const STR = {};
  const strideTab = (name, lp) => { const key = name + (lp ? lp.join() : ''); if (STR[key]) return STR[key]; const cl = at(name, 0), A = lp ? lp[0] : 0, D = lp ? lp[1] - lp[0] : cl.duration, N = Math.max(2, Math.round(D * 120)); const s = [0]; let prev = null;
    for (let i = 0; i <= N; i++) { at(name, A + i / N * D); c.root.updateMatrixWorld(true); const fl = c.root.worldToLocal(c.wp('bip_foot_L')), fr = c.root.worldToLocal(c.wp('bip_foot_R'));
      const st = fl.y < fr.y ? 'L' : 'R', cur = { L: fl.z, R: fr.z };
      if (prev) s.push(s[s.length - 1] + Math.max(0, -(cur[st] - prev[st]))); prev = cur; }
    return (STR[key] = { dur: D, s }); };
  return {
    speed(name, loop) { const S = strideTab(name, loop); return S.s[S.s.length - 1] / S.dur; },
    dur(name) { return c.clips.find(a => a.name.includes(name)).duration; },
    pose(name, time, { pos, yaw = 0, mode = 'inPlace', refT = 0, dy = 0, scale = 1, ground = false, floor, loop, jaw = 0 } = {}) {
      c.reset(); c.root.position.copy(pos); c.root.rotation.set(0, yaw, 0); c.root.scale.setScalar(scale);
      let ref = null, adv = 0; if (mode === 'anchor') { at(name, refT); ref = pel(); }
      if (mode === 'stride') {   // clipe no lugar: a raiz avanca exatamente o que o pe de apoio empurra (sem patinar)
        const S = strideTab(name, loop), D = S.dur, A = loop ? loop[0] : 0, n = S.s.length - 1, f = tt => { const k = Math.floor(tt / D), r = (tt - k * D) / D * n, i = Math.floor(r); return k * S.s[n] + S.s[i] + (S.s[Math.min(n, i + 1)] - S.s[i]) * (r - i); };
        adv = f(time) - f(refT); time = A + ((time % D) + D) % D; }
      else if (loop) time = loop[0] + (((time - loop[0]) % (loop[1] - loop[0])) + (loop[1] - loop[0])) % (loop[1] - loop[0]);
      at(name, time); const p = pel();
      const off = mode === 'anchor' ? V(bindP.x - ref.x, bindP.y - ref.y + dy, bindP.z - ref.z) : V(bindP.x - p.x, dy, bindP.z - p.z + adv);
      c.root.position.add(off.multiplyScalar(scale).applyAxisAngle(V(0, 1, 0), yaw)); c.root.updateMatrixWorld(true);
      if (ground) {   // pe mais baixo na altura do pe no bind (anda/para no chao, sem flutuar)
        const fy = Math.min(...['bip_foot_L', 'bip_foot_R'].map(b => c.wp(b).y)); const by = Math.min(c.cp('bip_foot_L').y, c.cp('bip_foot_R').y) * scale;
        c.root.position.y += by - (fy - pos.y) + dy; c.root.updateMatrixWorld(true); }
      if (floor !== undefined) {   // nada abaixo do chao: sobe a raiz o quanto precisar (pes, maos e bacia com folga)
        const m = Math.min(...['bip_foot_L', 'bip_foot_R', 'bip_hand_L', 'bip_hand_R', 'bip_pelvis'].filter(b => c.has(b)).map(b => c.wp(b).y)) - 0.16 * scale;
        if (m < floor) { c.root.position.y += floor - m; c.root.updateMatrixWorld(true); } }
      if (jaw && c.has('bip_jaw')) {   // a boca nunca entra no peito: ergue pescoco/cabeca o necessario (eixo = lado do corpo; jaw = sinal)
        const rx = new THREE.Vector3(jaw, 0, 0).applyQuaternion(c.root.getWorldQuaternion(new THREE.Quaternion())).normalize();
        const lift = a => { for (const n of ['bip_neck', 'bip_head']) { if (!c.has(n)) continue; const b = c.bones[n]; const wq = b.getWorldQuaternion(new THREE.Quaternion());
          const nw = new THREE.Quaternion().setFromAxisAngle(rx, a * 0.7).multiply(wq); const pq = b.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
          b.quaternion.copy(pq.multiply(nw)); b.updateMatrixWorld(true); } };
        for (let k = 0; k < 4; k++) guardJaw(c, 0, () => {}, lift); }
    },
    stop() { mx.stopAllAction(); last = null; } };
}

// brilho de olho (sprite aditivo) nos ossos dos olhos
export function eyeGlow(scene, col = 0xffd23a) {
  const S = [0, 1].map(() => { const s = nc(new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex(), color: col, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }))); s.visible = false; scene.add(s); return s; });
  return { off() { S.forEach(s => (s.visible = false)); },
    set(c, camP, I = 1, size = 0.06, push = 0.03) { ['bip_eye_L', 'bip_eye_R'].forEach((b, i) => { const s = S[i]; s.visible = I > 0.01; if (!s.visible) return; const p = c.wp(b);
      s.position.copy(p.addScaledVector(camP.clone().sub(p).normalize(), push)); s.scale.set(size, size, 1); s.material.opacity = Math.min(1, I); }); } };
}

// camera do MATCH-CUT (o pulo do irmao no flashback = o pulo do Nightmare Foxy a noite): mesma lente, mesmo movimento
export const JC = { p0: V(1.75, 0.45, -2.95), p1: V(1.55, 0.5, -3.35), l0: V(0.3, 1.6, -5.9), l1: V(0.4, 1.5, -5.2), f: 58 };

// so a SOMBRA: o personagem fica invisivel pra camera mas continua projetando sombra (colorWrite/depthWrite desligados)
export function shadowOnly(c) {
  const ms = []; c.root.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => ms.push(m)); });
  const keep = ms.map(m => [m.colorWrite, m.depthWrite]);
  return { on() { ms.forEach(m => { m.colorWrite = false; m.depthWrite = false; }); }, off() { ms.forEach((m, i) => { m.colorWrite = keep[i][0]; m.depthWrite = keep[i][1]; }); } };
}
// desmancha: materiais transparentes com opacidade k (1 = normal)
export function fader(c) {
  const ms = []; c.root.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => ms.push(m)); });
  const keep = ms.map(m => [m.transparent, m.opacity, m.depthWrite]);
  return { set(k) { ms.forEach(m => { if (!m.transparent) { m.transparent = true; m.needsUpdate = true; } m.opacity = k; m.depthWrite = k > 0.6; }); },
    off() { ms.forEach((m, i) => { if (m.transparent !== keep[i][0]) m.needsUpdate = true; m.transparent = keep[i][0]; m.opacity = keep[i][1]; m.depthWrite = keep[i][2]; }); } };
}
// textura de "persiana": listras de luz (cookie do spot) — luz entrando pelas venezianas do armario
export function louverCookie() {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const g = cv.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256);
  const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  for (let y = 0; y < 256; y += 16) { g.fillStyle = gr; g.fillRect(0, y, 256, 7); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
