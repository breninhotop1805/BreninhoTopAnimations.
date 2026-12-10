// Video 3 — "A desculpa do Phone Guy": pizzaria FNaF 1 (mapa antigo, escala 1,3) + backstage (modelo enviado, montado ao lado,
// x=40, escala 1,85) + telefone (base + fone novo, fio espiral, fisica). O "Phone Guy" e SO o telefone (nunca uma pessoa).
// Escritorio: mesa z 9,2–10,58 (tampo 1,212), portas x=±2,78 (vao z 10,84–11,98), parede do fundo z 14,1.
// Corredores: oeste x -7,17..-3,07 / leste x 3,0..6,92 (z 3,2..14,1). Salao: mesas em x≈-4,4 / 0 / 4,5 (z -7,6..-4,5 e -2,6..0,6).
import * as THREE from 'three';
import { clamp, mix, e_io, e_out, smooth } from '../core.js';
import { qAxis } from '../rig.js';
import { planWalk, pose } from '../anim.js';
import { loadGLB, loadChar } from '../cast.js';
import { V, head, chest } from '../v2/common.js';
import { seq, impact, hand } from '../v2/cam2.js';
import { doorPanel, camTablet, lightCone } from '../v2/props2.js';
import { headOnly, phone, ringPose, dropPose, rulesPoster } from './props3.js';

const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
function glints(scene, col) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const tex = new THREE.CanvasTexture(cv);
  const mk = () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: col, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.userData.noCheck = true; s.visible = false; scene.add(s); return s; };
  const S = []; for (let i = 0; i < 8; i++) S.push(mk());
  let n = 0;
  return { reset() { n = 0; S.forEach(s => (s.visible = false)); },
    set(c, camP, I, size = 0.06) { if (I < 0.01) return; for (const b of ['bip_eye_L', 'bip_eye_R']) { if (!c.has(b)) continue; const s = S[n++ % S.length]; const p = c.wp(b); s.position.copy(p.addScaledVector(camP.clone().sub(p).normalize(), 0.045)); s.scale.setScalar(size); s.material.opacity = I; s.visible = true; } } };
}
// HUD preso a camera (interface de camera de seguranca, cartela da noite, mascara por dentro da fantasia)
function makeHud(cam, scene) {
  scene.add(cam);
  const cv = document.createElement('canvas'); cv.width = 540; cv.height = 960; const g = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }));
  m.renderOrder = 999; m.frustumCulled = false; m.userData.noCheck = true; m.visible = false; cam.add(m);
  return { draw(fn) { g.clearRect(0, 0, 540, 960); g.globalAlpha = 1; fn(g, 540, 960); tex.needsUpdate = true; m.visible = true; const d = 0.06; m.position.set(0, 0, -d); const h = 2 * d * Math.tan(cam.fov * Math.PI / 360); m.scale.set(h * cam.aspect, h, 1); },
    off() { m.visible = false; } };
}
const camUI = (g, W, H, t, id, name, clock) => {
  g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 4; g.beginPath(); g.roundRect(18, 18, W - 36, H - 36, 14); g.stroke();
  g.fillStyle = '#fff'; g.font = 'bold 46px Arial'; g.fillText('CAM ' + id, 44, 86); g.font = '28px Arial'; g.fillText(name, 44, 124);
  if (Math.floor(t * 2) % 2 === 0) { g.fillStyle = '#e02020'; g.beginPath(); g.arc(W - 58, 64, 13, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 24px Arial'; g.fillText('REC', W - 140, 73); }
  if (clock) { g.fillStyle = '#fff'; g.font = 'bold 40px Consolas, monospace'; g.textAlign = 'right'; g.fillText(clock, W - 44, H - 60); g.textAlign = 'left'; }
};
const wrapYaw = (a, b, k) => a + ((((b - a) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI) * k;

export async function build(ctx) {
  const { C, L, map, scene, renderer, cam } = ctx; renderer.localClippingEnabled = true;
  const { freddy: FR, bonnie: BO, chica: CH, endo: EN, afton: AF } = C;
  // ======================= PIZZARIA (mesmo acabamento do video 2) =======================
  const lampPts = []; let doorW = null, doorE = null;
  map.traverse(o => {
    if (!o.isMesh) return; const m = o.material;
    if (m.name === 'floor') { m.roughness = 0.55; m.envMapIntensity = 0.3; }
    if (/mesa|respaldar|metal|mantel|gorro|Door|cortina|Estantes|escritorio|ventilador|puerta/.test(m.name)) o.castShadow = true;
    if (o.name === 'Object_97') doorW = o; if (o.name === 'Object_99') doorE = o;
    if (m.name === 'foco') {
      const p = o.geometry.attributes.position; const v = V(); const cells = new Map();
      for (let i = 0; i < p.count; i += 3) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); const k = Math.round(v.x / 1.1) + ',' + Math.round(v.z / 1.1); const c = cells.get(k) || [0, 0, 0, 0]; c[0] += v.x; c[1] += v.y; c[2] += v.z; c[3]++; cells.set(k, c); }
      for (const c of cells.values()) if (c[3] > 20) lampPts.push(V(c[0] / c[3], c[1] / c[3] - 0.15, c[2] / c[3]));
      m.emissive = new THREE.Color(0xffd7a0); m.emissiveIntensity = 0.3;
    }
  });
  const dW0 = doorW.position.y, dE0 = doorE.position.y;
  const doorOpen = (o, y0, k) => { o.position.y = y0 + 1.87 * k; o.updateMatrixWorld(true); };
  const wDoor = new THREE.Box3().setFromObject(doorW).getCenter(V()); wDoor.y = 0;
  const eDoor = new THREE.Box3().setFromObject(doorE).getCenter(V()); eDoor.y = 0;
  const panelW = doorPanel(); panelW.group.position.set(-2.555, 1.78, 10.62); panelW.group.rotation.y = Math.PI / 2; scene.add(panelW.group);
  const panelE = doorPanel(); panelE.group.position.set(2.555, 1.78, 10.62); panelE.group.rotation.y = -Math.PI / 2; scene.add(panelE.group);
  const coneW = lightCone(2.6, 0.95); coneW.mesh.position.set(wDoor.x - 0.55, 2.75, wDoor.z); scene.add(coneW.mesh);
  const coneE = lightCone(2.6, 0.95); coneE.mesh.position.set(eDoor.x + 0.55, 2.75, eDoor.z); scene.add(coneE.mesh);
  const nearLamps = (p, n) => lampPts.slice().sort((a, b) => a.distanceToSquared(p) - b.distanceToSquared(p)).slice(0, n);
  const lamps = (p, I = 6, n = 4) => nearLamps(p, n).forEach((q, i) => L.pt(i, q, I, 0xffcf96, 8));
  const warm = (k = 0.14) => { L.hemi.intensity = k; L.hemi.color.set(0x6a6050); };
  const office = (I = 1) => { warm(0.12 * I); L.pt(0, V(0.2, 2.9, 11.6), 3 * I, 0xffcf96, 7); L.pt(1, V(-0.6, 1.9, 10.9), 1.0 * I, 0x6f9bff, 3); L.pt(2, V(0.6, 1.9, 10.9), 0.8 * I, 0x58ffd0, 2.5); };
  const hall = (p, I = 1) => { warm(); lamps(p, 6 * I, 4); L.ac(0, V(p.x - 1.4, 3.2, p.z + 2.5), V(p.x - 1.8, 1.2, p.z - 1.5), 26 * I, 0xb04cff, 0.7); L.ac(1, V(p.x + 1.6, 0.4, p.z - 3), V(p.x + 1.2, 2.2, p.z + 1), 10 * I, 0x2a6bff, 0.8); };
  const stY = 0.73, pF = V(0, stY, -10.86), pB = V(-1.8, stY + 0.07, -11.0), pC = V(1.95, stY, -11.05);
  const stageLight = (I = 1) => { warm(); L.spot(L.key, V(0.4, 3.6, -7.2), V(0, 1.4, -10.9), 34 * I, 0xffe2bf, 0.62); L.spot(L.rim, V(0, 3.6, -12.9), V(0, 2.2, -10.9), 46 * I, 0x8a63ff, 0.7); L.ac(0, V(-3.2, 0.5, -8.5), V(-1.8, 2.0, -11.0), 26 * I, 0xff3a9a, 0.5); L.ac(1, V(3.2, 0.5, -8.5), V(1.9, 2.0, -11.0), 26 * I, 0x3aa0ff, 0.5); L.pt(5, V(0, 0.9, -9.6), 1.4 * I, 0xffb060, 3);
    lamps(V(0, 3, -8.5), 5 * I); L.fill.position.set(-1.5, 1.6, -8.2); L.fill.intensity = 1.6 * I; };
  // ======================= TELEFONE (o Phone Guy) =======================
  const PH = await phone(scene, 0.15); PH.root.position.set(0.25, 1.212, 10.25); PH.root.rotation.y = 0.25; PH.root.updateMatrixWorld(true); window.__PH = PH;
  const phP = V(0.25, 1.3, 10.25);   // centro do telefone
  const phLight = (I = 1) => { L.spot(L.key, V(0.95, 2.55, 11.3), phP, 4.6 * I, 0xffdcb4, 0.42); L.spot(L.rim, V(-0.7, 2.2, 9.6), phP, 7 * I, 0x7a8cff, 0.5); };
  const land = dropPose(5);
  // fone volta pro gancho sozinho (desliga): salto balistico de volta + quique no gancho
  const hangPose = (t) => {
    if (t <= 0) return dropPose(5); const T1 = 0.5;
    if (t < T1) { const u = t / T1, e = u * u * (3 - 2 * u), a = Math.sin(Math.PI * u);
      return { pos: land.pos.clone().multiplyScalar(1 - e).add(V(0, 1.2 * a, 0)), rot: [land.rot[0] * (1 - e) - 0.6 * a, land.rot[1] * (1 - e) - 0.5 * a, land.rot[2] * (1 - e) + 0.5 * a] }; }
    const tt = t - T1; let y = 0; for (const [s, h, d] of [[0, 0.09, 0.16], [0.16, 0.03, 0.1]]) if (tt >= s && tt < s + d) { const u = (tt - s) / d; y = 4 * h * u * (1 - u); }
    const wob = Math.exp(-tt * 9); return { pos: V(0, y, 0), rot: [0.05 * wob * Math.sin(tt * 40), 0, 0.06 * wob * Math.sin(tt * 33)] };
  };
  // fone "falando" (fora do gancho): treme de leve no ritmo da voz
  const talk = (t) => { const p = dropPose(5); const v = 0.012 * (0.5 + 0.5 * Math.sin(t * 23)) * (0.6 + 0.4 * Math.sin(t * 5.3)); p.pos.y += v; p.rot = [p.rot[0] + v * 0.6, p.rot[1], p.rot[2] + v * 0.8]; return p; };
  // ======================= CARTAZ DE REGRAS (corredor leste, parede de fora) =======================
  const RP = rulesPoster(); RP.group.position.set(6.88, 1.95, 6.6); RP.group.rotation.y = -Math.PI / 2; scene.add(RP.group);
  // ======================= BACKSTAGE =======================
  const BSO = V(40, 0, 0), BSS = 1.85; const bs = (x, y, z) => V(x, y, z).multiplyScalar(BSS).add(BSO);
  const BS = (await loadGLB('/assets/backstage.glb')).scene; BS.scale.setScalar(BSS); BS.position.copy(BSO); scene.add(BS); BS.updateMatrixWorld(true);
  const leaf = []; let doorBlack = null;
  BS.traverse(o => { if (!o.isMesh) return; o.receiveShadow = true; o.castShadow = true; const m = o.material;
    if (m.name === 'Wall') { m.color.setScalar(0.42); m.roughness = 0.92; } if (m.name === 'Point.002') { if (m.color) m.color.setScalar(0.8); m.roughness = 0.45; } if (m.name === 'Wood') m.color.multiplyScalar(0.7);
    if (['Cube_0', 'Circle024_0', 'Plane021_0', 'Plane022_0'].includes(o.name)) leaf.push(o); if (o.name === 'Plane023_0') doorBlack = o; });
  if (doorBlack) doorBlack.visible = false;   // vao da porta de verdade (escuro atras), sem plano preto pra atravessar
  // folha da porta "EMPLOYEES ONLY" aberta encostada na parede (nada no caminho de quem entra)
  const hinge = new THREE.Group(); hinge.position.set(42.25, 0, -1.97); scene.add(hinge); hinge.updateMatrixWorld(true); leaf.forEach(o => hinge.attach(o));
  hinge.rotation.y = -2.5; hinge.updateMatrixWorld(true);
  const DZ = -1.3, DX = 42.3;   // centro do vao da porta (z -2,0..-0,45; altura ~2,3)
  // endoesqueleto deitado de costas na mesa (pes em +z, cabeca pro lado da porta)
  const LIE = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(1, 0, 0), V(0, 0, -1), V(0, 1, 0)));
  const TOP = 0.625 * BSS, ENX = 40 - 0.069 * BSS;
  EN.root.traverse(o => { if (!o.isMesh) return; if (o.material.emissiveMap) o.material.emissiveIntensity = 0.15; if (/Eyes/.test(o.name)) { o.material = o.material.clone(); o.material.color.multiplyScalar(0.38); o.material.roughness = 0.6; } });
  const lieArms = c => { const H = window.__hr || { h: 1.4, hax: [0, 1, 0], hs: 1 }; for (const s of ['L', 'R']) { const sg = s === 'L' ? 1 : -1; if (H.ua) c.add('bip_upperarm_' + s, qAxis(V(...H.uax), H.ua * (H.ms ? sg : 1))); if (H.h) c.add('bip_hand_' + s, qAxis(V(...H.hax), H.h * (H.hs ? sg : 1))); } };
  // SENTADO na mesa (como na CAM 5): pernas esticadas pra frente sobre o tampo, tronco caido, cabeca baixa, maos apoiadas
  // SENTADO NA BEIRA DA MESA, como na CAM 5 do jogo: virado pra camera do backstage (+x), pernas penduradas pra fora da
  // borda (tampo x 39,27..40,48, z -0,66..1,66, y 1,16), tronco curvado pra frente, cabeca tombada, bracos largados
  const SIT = { hip: -1.58, knee: 1.45, foot: -0.15, splay: 0.14, yaw: 0.25, px: 40.0, pz: 1.36, lean: 0.45, tilt: 0.05, out: 0.27, dy: 0.04 };
  const sitArms = c => { const S = Object.assign({}, SIT, window.__sit || {}); for (const s of ['L', 'R']) c.add('bip_lowerarm_' + s, qAxis(X, -0.25)); };
  const lie = (t, o = {}) => { const S = Object.assign({}, SIT, window.__sit || {});
    pose(EN, t, Object.assign({ pos: V(S.px, 0, S.pz), yaw: S.yaw ?? Math.PI / 2, breathe: 0, twitch: false, blinks: false, lean: S.lean, headTilt: S.tilt, look: V(S.px + 1.6, 0.2, S.pz + 0.5), lookW: 0.75, expr: 0, armsOut: S.out, arms: sitArms }, o));
    for (const s of ['L', 'R']) { const sg = s === 'L' ? 1 : -1; EN.set('bip_hip_' + s, qAxis(X, S.hip).multiply(qAxis(V(0, 1, 0), S.splay * sg))); EN.set('bip_knee_' + s, qAxis(X, S.knee)); EN.set('bip_foot_' + s, qAxis(X, S.foot)); }
    EN.root.updateMatrixWorld(true); const hp = EN.wp('bip_hip_L').lerp(EN.wp('bip_hip_R'), 0.5);
    EN.root.position.add(V(S.px - hp.x, TOP + 0.075 + S.dy - hp.y, S.pz - hp.z)); EN.root.updateMatrixWorld(true); };
  const enHead = () => head(EN);
  const EC = V(40.1, 1.45, 1.55);   // centro do corpo do endo sentado
  // cabecas reservas nas prateleiras (clones recortados no pescoco)
  const spare = {}; for (const n of ['freddy', 'bonnie', 'chica']) { const c = await loadChar(n); c.root.scale.multiplyScalar(1.05); scene.add(c.root); spare[n] = c; c.root.traverse(o => { if (o.isMesh && o.material.emissive && !o.material.emissiveMap) o.material.emissive.set(0); if (o.isMesh) o.material.envMapIntensity = 0.3; }); }
  const SP = [[spare.chica, bs(-0.86, 0.80, -0.25), Math.PI / 2 + 0.15], [spare.bonnie, V(39.55, TOP, 0.95), 0.55], [spare.freddy, bs(0.78, 0.79, -1.5), -0.2]];
  for (const s of SP) { const [c, at, yaw] = s; pose(c, 0, { pos: V(), yaw, breathe: 0, twitch: false, blinks: false }); c.root.updateMatrixWorld(true); s.dy = c.wp('bip_neck').y + 0.07; headOnly(c, at.y + 0.004); }
  const spares = (t, look, w = 0) => { SP.forEach(s => (s[0].root.visible = true)); for (const [c, at, yaw, dy] of SP.map(s => [s[0], s[1], s[2], s.dy])) pose(c, t, { pos: V(at.x, at.y - dy, at.z), yaw, breathe: 0, twitch: false, blinks: false, look, lookW: look ? w : 0 }); };
  const bsLight = (I = 1, bulb = 1) => { L.hemi.intensity = 0.05 * I; L.hemi.color.set(0x5a6070); L.pt(0, bs(-0.07, 1.42, 0.27), 3.2 * I * bulb, 0xffd59a, 6); L.pt(1, bs(-0.8, 1.3, 0.3), 0.9 * I, 0x8fa0d0, 3.5); L.pt(2, bs(0.3, 1.3, -1.4), 0.9 * I, 0x9a7cff, 3.5);
    L.spot(L.key, bs(0.15, 1.5, 0.5), bs(-0.07, 0.62, 0.3), 26 * I * bulb, 0xffe2bf, 0.75); L.key.penumbra = 0.8; L.pt(3, V(DX + 0.6, 1.6, DZ), 0.5 * I, 0x4a5cff, 3); };
  const feed5 = new THREE.PerspectiveCamera(78, 10 / 16, 0.05, 40); feed5.position.set(41.4, 2.75, 3.3); feed5.lookAt(40.2, 1.0, 0.0);
  const f5T = V(40.2, 1.0, 0.0);
  const feed1A = new THREE.PerspectiveCamera(66, 10 / 16, 0.05, 40); feed1A.position.set(0.0, 3.0, -5.2); feed1A.lookAt(0, 1.2, -10.9);
  const tab = camTablet(renderer, scene, [{ id: '1A', name: 'Show Stage', cam: feed1A, x: 0.5, y: 0.12 }, { id: '5', name: 'Backstage', cam: feed5, x: 0.1, y: 0.3 }, { id: '2B', name: 'W. Hall Corner', cam: feed1A, x: 0.38, y: 0.78 }, { id: '4B', name: 'E. Hall Corner', cam: feed1A, x: 0.62, y: 0.78 }], { portrait: true });
  tab.group.visible = false; scene.add(tab.group);
  // ======================= WILLIAM AFTON (modelo do usuario): maos pra tras + sorriso maligno =======================
  AF.root.traverse(o => { if (o.isMesh) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(m => { m.envMapIntensity = 0.35; if (!/Gold/.test(m.name)) { m.normalMap = null; m.needsUpdate = true; }   // mapas normais do modelo vieram corrompidos (faixas escuras)
      if (/WhiteSuit/.test(m.name)) m.color.setScalar(0.62); if (m.metalness > 0.5 && !/Gold|Metal/.test(m.name)) m.metalness = 0.1; }); } });
  const AFP = { ua: [0.28, -1, -0.42], la: [-0.9, -0.15, -0.55], uat: 0, lat: 0, hand: 0.3, smile: 5 };
  const aftonPose = (t, o = {}) => {
    const P = Object.assign({}, AFP, window.__af || {});
    if (P.hide) AF.root.traverse(o => { if (o.isMesh) o.visible = !P.hide.includes(o.name); });
    if (P.sh !== undefined) AF.root.traverse(o => { if (o.isMesh) { o.castShadow = !!(P.sh & 1); o.receiveShadow = !!(P.sh & 2); } });
    pose(AF, t, Object.assign({ expr: 0, breathe: 0.5, twitch: false, blinks: false, arms: (c) => {
      for (const s of ['L', 'R']) { const sg = s === 'L' ? 1 : -1, sx = Math.sign(c.dirBind('bip_upperarm_' + s, 'bip_lowerarm_' + s).x) || sg;
        const ua = 'bip_upperarm_' + s, la = 'bip_lowerarm_' + s, ha = 'bip_hand_' + s;
        const d0 = c.dirBind(ua, la), d1 = V(sx * P.ua[0], P.ua[1], P.ua[2]).normalize();
        const qu = new THREE.Quaternion().setFromUnitVectors(d0, d1); c.aim(ua, d0, Z, d1, Z.clone().applyQuaternion(qu).applyAxisAngle(d1, sx * P.uat));
        const e0 = c.dirBind(la, ha), e1 = V(sx * P.la[0], P.la[1], P.la[2]).normalize();
        const ql = new THREE.Quaternion().setFromUnitVectors(e0, e1); c.aim(la, e0, Z, e1, Z.clone().applyQuaternion(ql).applyAxisAngle(e1, sx * P.lat));
        c.add(ha, qAxis(Y, sx * P.hand)); } } }, o));
  };
  // sorriso maligno: cantos da boca pra cima/fora, bochechas sobem, labio de cima sobe (dentes), sobrancelha de dentro desce
  const aftonFace = (k) => { const P = Object.assign({}, AFP, window.__af || {}), m = P.smile * k;
    for (const s of ['L', 'R']) { const sx = s === 'L' ? 1 : -1;
      AF.offset('bip_lip_' + s, V(sx * 0.006 * m, 0.008 * m, -0.002 * m)); AF.offset('bip_cheek_' + s, V(sx * 0.002 * m, 0.005 * m, 0));
      AF.offset('bip_eyebrow_0_' + s, V(0, -0.004 * m, 0.001 * m)); AF.offset('bip_eyebrow_2_' + s, V(0, 0.002 * m, 0)); AF.offset('bip_lowereyelid_' + s, V(0, 0.0025 * m, 0)); }
    AF.offset('bip_upperlip', V(0, 0.002 * m, 0)); AF.offset('bip_lowerlip', V(0, -0.0015 * m, 0)); };
  const GL = glints(scene, 0xffffff), GLR = glints(scene, 0xff4a4a);
  const hud = makeHud(cam, scene);
  // endo sentado na beira: o raio do tronco ate a canela (pendurada NA FRENTE da mesa) raspa a quina do tampo — so conta se o ponto estiver DENTRO do tampo
  ctx.checkAllow = (n, o, p) => (n === null && (window.APP._shot.name === 'tablet' || (window.APP._shot.name === 'timelapse' && p.x > 41.6) || (window.APP._shot.name === 'embora' && p.x > 42.2))) || n === 'endo' && !(p.x > 39.25 && p.x < 40.5 && p.z > -0.68 && p.z < 1.68 && p.y > TOP - 0.1 && p.y < TOP + 0.01);
  ctx.extraReset = () => { SP.forEach(s => (s[0].root.visible = false)); hud.off(); GL.reset(); GLR.reset(); tab.group.visible = false; tab.glow.intensity = 0; doorOpen(doorW, dW0, 1); doorOpen(doorE, dE0, 1); panelW.set(0, 0, 0.25); panelE.set(0, 0, 0.25); coneW.set(0); coneE.set(0); RP.update(0, 0); };
  const POV = V(-0.15, 1.42, 12.35);
  const SH = [];
  const arcAround = (c, r, a0, a1, y, u) => { const a = mix(a0, a1, u); return V(c.x + Math.sin(a) * r, y, c.z + Math.cos(a) * r); };

  // 1) 0 – 1,62  "O Phone Guy mentiu pra voce": ABERTURA — mergulho de longe (salao) pelo corredor oeste, curva na
  //    porta do escritorio e assenta no telefone tocando. A mais rapida e agressiva do video.
  // rev2: percurso mais curto e mais rapido (comeca no meio do corredor) — chega no telefone em ~0,8 s e o telefone fica
  //       na tela, grande e nitido, pelo menos 0,8 s (aproximacao lenta ate o fim do plano)
  const path = new THREE.CatmullRomCurve3([V(-5.05, 2.15, 7.4), V(-5.1, 1.8, 9.6), V(-4.69, 1.7, 10.99), V(-3.7, 1.62, 11.42), V(-2.78, 1.6, 11.42), V(-1.25, 1.62, 11.3), V(-0.1, 1.62, 11.05)], false, 'centripetal');
  const ABR = (() => { const L = path.getLength(); let best = 1e9, bi = 0; for (let i = 0; i <= 400; i++) { const d = path.getPointAt(i / 400).distanceTo(V(-5.1, 1.8, 9.6)); if (d < best) { best = d; bi = i; } } return { L, DA: bi / 400 * L }; })();
  // velocidade (m/s) por chaves lineares: dispara no corredor, contorna a porta a ~6 m/s, e desacelera ate parar no fim
  const ABV = [[0, 12], [0.3, 5.4], [0.64, 4.8], [1.62, 0]];
  const abDist = (t) => { let d = 0; for (let i = 0; i < ABV.length - 1; i++) { const [t0, v0] = ABV[i], [t1, v1] = ABV[i + 1]; if (t <= t0) break; const te = Math.min(t, t1), k = (v1 - v0) / (t1 - t0); d += v0 * (te - t0) + 0.5 * k * (te - t0) ** 2; } return d; };
  SH.push({ a: 0, b: 1.62, name: 'abre', vis: [], noMove: 1, fn: (t) => {
    PH.set(ringPose(t + 0.3));
    const dd = abDist(t), DA = ABR.DA;
    const s = Math.min(1, dd / ABR.L);
    const P = path.getPointAt(s);
    const ahead = path.getPointAt(Math.min(1, s + 1.8 / ABR.L)).add(V(0, -0.12, 0));
    const w = smooth((t - 0.02) / 0.78);   // vira pro telefone ao longo da curva da porta (giro suave), travado a partir de ~0,7 s
    const r = { pos: P.add(hand(t, 0.8, 11)), tgt: ahead.lerp(phP, w), fov: mix(58, 27, smooth((dd - DA) / 3.6)), roll: 0.08 * Math.sin(Math.PI * clamp((dd - DA + 0.5) / 3.0)), mbk: 1.4 };
    r.ap = 0.0012;
    r.fx = g => { g.uStatic.value = 0.55 * Math.exp(-(((t - 0.12) / 0.05) ** 2)); };
    r.light = () => { hall(V(-5, 3, 6), 0.9); office(1.1); phLight(1.2); L.pt(4, V(-5, 2.6, 10.5), 2.2, 0xffcf96, 6); };
    return r;
  } });
  // 2) 1,62 – 3,0  "sobre o porque os animatronicos te atacam": TRAVELLING lateral no palco, cabecas viram em cascata
  SH.push({ a: 1.62, b: 3.0, name: 'palco1', vis: ['freddy', 'bonnie', 'chica'], seen: { bonnie: [1.62, 1.92], freddy: [1.62, 3.0], chica: [2.86, 3.0] }, noMove: 1, fn: (t) => {
    const u = (t - 1.62) / 1.38, k = 0.85 * u + 0.15 * smooth(u);
    const r = { pos: V(mix(-3.1, 2.7, k), mix(1.85, 2.05, k), -6.55).add(hand(t, 1, 12)), tgt: V(mix(-1.4, 1.2, k), 2.05, -10.95), fov: 46 };
    const turn = (t0) => e_io((t - t0) / 0.5);
    const lk = (c, t0) => ({ look: V(c.x, 1.9, -6.0).lerp(r.pos, turn(t0)), lookW: mix(0.35, 0.9, turn(t0)), brow: mix(0, -0.45, turn(t0)), lid: mix(0.05, 0.22, turn(t0)) });
    pose(BO, t, Object.assign({ pos: pB, yaw: 0.22, headTilt: 0.06 }, lk(pB, 1.75)));
    pose(FR, t, Object.assign({ pos: pF, yaw: 0, headTilt: 0.04 }, lk(pF, 2.08)));
    pose(CH, t, Object.assign({ pos: pC, yaw: -0.22, headTilt: -0.05 }, lk(pC, 2.66)));
    r.ap = 0.0012; r.light = () => stageLight(0.95);
    r.pre = () => { GL.set(BO, r.pos, 0.6 * turn(1.75), 0.05); GL.set(FR, r.pos, 0.6 * turn(2.08), 0.05); GL.set(CH, r.pos, 0.6 * turn(2.66), 0.05); };
    return r;
  } });
  // 3) 3,0 – 4,42  "te atacam em FNAF": GRUA descendo no escritorio; a luz da porta acende (pisca) e revela o Bonnie
  const bonP = V(wDoor.x - 0.85, 0.035, wDoor.z);
  SH.push({ a: 3.0, b: 4.42, name: 'bonporta', vis: ['bonnie'], noMove: 1, fn: (t) => {
    const u = e_io((t - 3.0) / 1.3);
    const lean = e_io((t - 3.2) / 0.55);
    const pos0 = V(mix(0.35, -0.55, u), mix(2.6, 1.5, u), mix(12.95, 12.15, u)), pos = pos0.clone().add(hand(t, 1, 13));
    pose(BO, t, { pos: bonP.clone().add(V(0.25 * lean, 0, 0)), yaw: Math.PI / 2, twitch: false, look: pos0, lookW: 0.95, brow: -0.7, lid: 0.22, jaw: 0.08 + 0.22 * Math.sin(Math.PI * clamp((t - 3.3) / 0.5)), lean: 0.12 * lean, headTilt: 0.1 * lean });
    const r = { pos, tgt: V(-2.6, mix(1.0, 1.85, u), 11.4).lerp(head(BO), 0.3 * u), fov: mix(56, 46, u) };
    const on = t < 3.14 ? 0 : (t < 3.2 ? 1 : (t < 3.26 ? 0.15 : 1));
    r.ap = 0.0012;
    r.light = () => { office(0.8); L.spot(L.key, V(wDoor.x - 0.6, 3.0, wDoor.z + 0.3), bonP.clone().add(V(0, 0.9, 0)), 60 * on, 0xfff0d8, 0.55); L.spot(L.rim, V(wDoor.x - 2.5, 2.6, wDoor.z - 1.5), head(BO), 26, 0x5a7bff); coneW.set(0.08 * on); panelW.set(0, on, 0.25); };
    r.pre = () => GL.set(BO, r.pos, 0.8 * on, 0.05);
    return r;
  } });
  // 4) 4,42 – 6,95  "e o Bonnie provou isso na sua frente": CAM 5 (camera de seguranca) -> a imagem "vira" 3D e faz
  //    PUSH-IN no Bonnie parado ao lado do endoesqueleto, encarando a lente
  const boStand = V(41.0, 0, DZ + 0.1);
  SH.push({ a: 4.42, b: 6.95, name: 'cam5', vis: ['bonnie', 'endo'], seen: { bonnie: [4.42, 6.95] }, noMove: 1, fn: (t) => {
    lie(t); spares(t);
    // rev2: sem ficar parado na imagem da camera do jogo — a camera ja entra MERGULHANDO (velocidade maxima no 1o quadro,
    //       desacelerando ate o Bonnie); a imagem de CCTV dura so ~0,3 s e se rompe num glitch de estatica
    const p = clamp((t - 4.42) / 2.45), u = 1 - Math.pow(1 - p, 2.4);
    const pos = feed5.position.clone().lerp(V(41.25, 1.82, 1.4), u).add(hand(t, 0.4 + 0.8 * u, 14));
    pose(BO, t, { pos: boStand, yaw: 0.25, twitch: false, look: V(pos.x, Math.max(pos.y, 1.7), pos.z), lookW: 0.75, brow: -0.55, lid: 0.25, headTilt: 0.03 + 0.04 * e_io((t - 6.2) / 0.4), breathe: 0.5 });
    const r = { pos, tgt: f5T.clone().lerp(head(BO).add(V(0, -0.45, 0)), u), fov: mix(78, 50, u) };
    const cc = 1 - smooth((t - 4.66) / 0.2);
    r.ap = 0.0012; r.light = () => bsLight(1);
    r.fx = g => { g.uCCTV.value = cc; g.uStatic.value = 0.85 * Math.exp(-(((t - 4.74) / 0.07) ** 2)) + 0.25 * Math.exp(-(((t - 4.58) / 0.03) ** 2)); };
    r.pre = () => { if (cc > 0.02) hud.draw((g, W, H) => { g.globalAlpha = cc; camUI(g, W, H, t, '5', 'Backstage', '3 AM'); }); GL.set(BO, r.pos, 0.5 * u, 0.045); };
    return r;
  } });
  // ======================= GANCHO (6,95 – 10,72): "Mas o Freddy vai invadir a casa de quem nao deixou o like e nao se
  // inscreveu no canal" — esquema fixo do canal: o Freddy DISPARA pelo corredor oeste, vira na porta no "invadir", entra no
  // escritorio no "casa", procura no "like" e da o BOTE na lente no "canal" (jumpscare POV com tremor). Fim no FLASH (10,72).
  const at = (W, t) => W.p0.clone().addScaledVector(W.dir, W.sAt(clamp(t, W.t0, W.t1)));
  const smin = (a, b, k) => -k * Math.log(Math.exp(-a / k) + Math.exp(-b / k));
  const frRunA = planWalk(FR, { p0: V(-5.0, 0, 4.2), p1: V(-5.0, 0, 11.41), t0: 6.75, t1: 7.95, step: 1.05, lift: 0.18, run: true, ramp: 0.3 });
  const frRunB = planWalk(FR, { p0: V(-5.0, 0, 11.41), p1: V(-0.45, 0, 11.41), t0: 8.15, t1: 8.95, step: 1.0, lift: 0.16, run: true, ramp: 0.25 });
  const frP = t => (t < 8.15 ? at(frRunA, t) : at(frRunB, t));
  const frYaw = t => mix(0, Math.PI / 2, e_io((t - 7.85) / 0.4));
  const lungeT = 10.16, camGuess = V(1.55, 1.35, 12.55);
  const frLook = t => { const A = camGuess, Bq = V(-0.2, 1.5, 9.6), Cq = V(2.0, 1.6, 9.8);
    if (t < 9.0) return A.clone(); if (t < 9.45) return A.clone().lerp(Bq, e_io((t - 9.0) / 0.45));
    if (t < 9.75) return Bq.clone().lerp(Cq, e_io((t - 9.45) / 0.3)); return Cq.clone().lerp(A, e_io((t - 9.75) / 0.35)); };
  const ganchoFn = (t) => {
    const lg = e_io((t - lungeT) / 0.3), stop = e_io((t - 8.85) / 0.3);
    const base = V(-0.45, 0, 11.41).lerp(V(0.65, 0, 11.95), lg);
    const o = { yaw: t < 9.2 ? frYaw(t) : mix(Math.PI / 2, 0.95, e_io((t - 9.7) / 0.4)), look: frLook(t), lookW: mix(0.15, 0.55, e_io((t - 8.0) / 0.5)) + 0.35 * stop,
      jaw: t > lungeT ? 0.42 * e_out((t - lungeT) / 0.12) : 0.04 + 0.03 * Math.sin(t * 6), brow: -0.6 - 0.35 * stop, lid: 0.2 - (t > lungeT ? 0.35 * lg : 0),
      lean: 0.3 * lg, crouch: 0.12 * Math.sin(Math.PI * clamp((t - 9.7) / 0.4)),
      arms: (c) => { if (lg <= 0) return; for (const sd of ['L', 'R']) c.add('bip_upperarm_' + sd, qAxis(X, -1.1 * lg)); } };
    if (t < 9.2) o.walk = t < 8.15 ? frRunA : frRunB; else o.pos = base;
    pose(FR, t, o);
    const P = frP(t);
    const fh = () => frP(t).add(V(0, 1.55, 0)).lerp(head(FR), 0.4);
    const K = [
      // corredor oeste: camera na frente, recuando enquanto ele dispara na direcao da lente
      { t: 6.95, p: () => V(-4.55, 1.1, smin(13.05, P.z + 3.0, 1.2)), l: () => P.clone().add(V(-0.05, 1.5, 0)), f: 56, dr: V(0, 0.02, 0) },
      // "invadir": ele vira na porta do escritorio — a camera (ainda no corredor) o acompanha de perfil
      { t: 7.8, d: 0.6, p: () => V(-4.4, 1.5, 12.85), l: fh, f: 62 },
      // "casa": dentro do escritorio, ele entra e procura; camera assenta na frente dele
      { t: 8.45, e: 'settle', p: () => V(1.15, 1.5, 12.95), l: () => head(FR).lerp(chest(FR), 0.35), f: 48, dr: V(0.1, 0, -0.03) },
      // "canal": encara e da o bote na lente
      { t: 9.8, d: 0.4, p: () => V(1.55, 1.35, 12.6), l: () => frP(t).add(V(0, 1.25, 0)).lerp(head(FR), 0.6), f: 48 },
    ];
    const r = seq(t, t < 8.45 ? K.filter(k => k.t < 8.45) : K.filter(k => k.t >= 8.45), { hand: t > lungeT ? 2.2 : 1.0, seed: 3 });
    r.shake = impact(t, lungeT + 0.12, 0.03, 6); r.ap = 0.0012;
    r.light = () => {
      const fp = frP(t);
      if (t < 8.45) { hall(V(-5, 3, fp.z + 1)); L.spot(L.key, V(-4.1, 3.3, fp.z + 2.4), chest(FR), 34, 0xffd9b0, 0.55); L.spot(L.rim, V(-5.8, 3.2, fp.z - 2.4), head(FR), 44, 0xa35cff); }
      else { office(1.1); L.spot(L.key, V(1.4, 3.0, 12.9), chest(FR), 28, 0xffdcb4, 0.55); L.spot(L.rim, V(-3.6, 3.0, 11.0), head(FR), 44, 0xa35cff); L.ac(0, V(-1.0, 0.5, 12.9), head(FR), 10, 0xff2a55, 0.5); }
    };
    r.pre = () => GL.set(FR, r.pos, t > 9.9 ? 0.8 * smooth((t - 9.95) / 0.2) : 0, 0.05);
    return r;
  };
  SH.push({ a: 6.95, b: 8.45, name: 'gancho', vis: ['freddy'], noMove: 1, fn: ganchoFn });
  SH.push({ a: 8.45, b: 10.72, name: 'gancho_bote', vis: ['freddy'], noMove: 1, fn: ganchoFn });
  // 5) 10,72 – 12,3  "Na primeira noite do FNAF 1": cartela 12:00 AM / 1st Night sobre o escritorio escuro; GRUA descendo
  //    devagar ate o telefone, que comeca a tocar
  SH.push({ a: 10.72, b: 12.3, name: 'noite1', vis: [], noMove: 1, fn: (t) => {
    const u = e_io((t - 10.72) / 1.58);
    PH.set(t > 11.35 ? ringPose(t - 11.35) : {});
    const r = { pos: V(mix(0.9, 0.85, u), mix(2.75, 1.68, u), mix(12.4, 11.25, u)).add(hand(t, 0.6, 15)), tgt: phP.clone().add(V(0, mix(-0.35, 0, u), 0)), fov: mix(52, 40, u) };
    const card = smooth((t - 10.9) / 0.3);   // relogio do jogo no canto (a cartela com a LOGO do FNaF 1 entra na pos-producao)
    const lit = smooth((t - 11.4) / 0.5);
    r.ap = 0.0012; r.light = () => { office(0.55 + 0.45 * lit); phLight(0.4 + 0.6 * lit); };
    r.pre = () => { if (card > 0.01) hud.draw((g, W, H) => { g.globalAlpha = card; g.fillStyle = '#fff'; g.textAlign = 'right'; g.font = 'bold 54px Consolas, monospace'; g.fillText('12 AM', W - 40, 160); g.font = 'bold 34px Consolas, monospace'; g.fillText('Night 1', W - 40, 206); g.textAlign = 'left'; }); };
    return r;
  } });
  // 6) 12,3 – 13,55  "ele explica que a noite": o fone SALTA do gancho sozinho (fisica) — ARCO em volta do telefone
  SH.push({ a: 12.3, b: 13.55, name: 'fone', vis: [], noMove: 1, fn: (t) => {
    const td = t - 12.42; PH.set(td < 0 ? ringPose(t - 11.35) : (td < 1.2 ? dropPose(td) : talk(t)));
    const u = e_io((t - 12.3) / 1.25);
    const r = { pos: arcAround(phP, 0.95, 0.75, -0.45, mix(1.6, 1.48, u), u).add(hand(t, 0.7, 16)), tgt: phP.clone().add(V(mix(0, -0.22, smooth((t - 12.5) / 0.6)), mix(0, -0.04, u), 0.05)), fov: 42 };
    r.shake = impact(t, 12.95, 0.006, 9);
    r.ap = 0.0012; r.light = () => { office(1); phLight(1.1); };
    return r;
  } });
  // 7) 13,55 – 14,62  "eles te enxergam": PUSH-IN na porta leste — o Freddy na janela, olhos acendem no "enxergam"
  const frDoorE = V(eDoor.x + 0.78, 0.035, eDoor.z);
  SH.push({ a: 13.55, b: 14.62, name: 'frporta', vis: ['freddy'], noMove: 1, fn: (t) => {
    const u = e_io((t - 13.55) / 1.07);
    const pos = V(mix(0.15, 0.95, u), mix(1.5, 1.72, u), mix(12.5, 11.9, u)).add(hand(t, 0.8, 17));
    pose(FR, t, { pos: frDoorE, yaw: -Math.PI / 2, look: pos, lookW: 1, brow: -0.8, lid: 0.25, expr: 0.3, breathe: 0.5, headTilt: 0.06 });
    const r = { pos, tgt: head(FR).add(V(0, -0.08, 0)), fov: mix(46, 38, u) };
    const ey = smooth((t - 13.85) / 0.18);
    r.ap = 0.0012; r.light = () => { office(0.7); L.spot(L.key, V(eDoor.x + 0.55, 3.0, eDoor.z + 0.3), frDoorE.clone().add(V(0, 0.9, 0)), 40, 0xfff0d8, 0.55); L.spot(L.rim, V(eDoor.x + 2.6, 2.6, eDoor.z - 1.5), head(FR), 30, 0xb04cff, 0.6); coneE.set(0.06); };
    r.pre = () => GL.set(FR, r.pos, ey, 0.06);
    return r;
  } });
  // 8) 14,62 – 16,4  "como um endoesqueleto sem fantasia": VISAO DO FREDDY (POV da porta) — quem esta no escritorio e so um endo
  const enOff = V(-0.15, 0, 12.15);
  SH.push({ a: 14.62, b: 16.4, name: 'visao', vis: ['endo'], noMove: 1, fn: (t) => {
    const u = (t - 14.62) / 1.78;
    const pos = V(mix(3.05, 2.45, smooth(u)), 1.95 + 0.02 * Math.sin(t * 2.2), mix(11.45, 11.55, u)).add(hand(t, 1.2, 18));
    const turn = e_io((t - 15.35) / 0.5);
    pose(EN, t, { pos: enOff, yaw: mix(Math.PI + 0.25, Math.PI + 0.9, turn), look: V(-1.5, 1.6, 10.2).lerp(pos, turn), lookW: mix(0.5, 1, turn), breathe: 0.8, lean: 0.05 });
    const r = { pos, tgt: V(-0.15, 1.75, 11.9), fov: 52 };
    r.ap = 0.0012; r.light = () => { office(1.1); L.spot(L.key, V(1.2, 3.0, 13.0), V(-0.15, 1.2, 12.1), 22, 0xffe0c0, 0.5); };
    r.fx = g => { g.uTint.value.set(1.25, 0.72, 0.72); g.uCCTV.value = 0.35; g.uStatic.value = 0.05 + 0.4 * Math.exp(-(((t - 14.64) / 0.05) ** 2)); g.uVig.value = 0.75; g.uSat.value = 0.7; };
    r.pre = () => GLR.set(EN, r.pos, 0.6 * turn, 0.04);
    return r;
  } });
  // 9) 16,4 – 18,62  "E como isso e contra as regras da pizzaria": corredor leste — a Chica passa pelo cartaz RULES FOR SAFETY;
  //    GRUA subindo do chao ate o cartaz (legivel no "regras")
  const wCH = planWalk(CH, { p0: V(5.0, 0, 4.2), p1: V(5.85, 0, 7.65), t0: 16.1, t1: 17.6, step: 0.62, lift: 0.1 });
  SH.push({ a: 16.4, b: 18.62, name: 'regras', vis: ['chica'], noMove: 1, fn: (t) => {
    const u = e_io((t - 16.4) / 2.0);
    const pos = V(mix(3.55, 3.4, u), mix(1.05, 1.75, u), mix(5.6, 6.85, u)).add(hand(t, 1, 19));
    const cp = wCH.p0.clone().addScaledVector(wCH.dir, wCH.sAt(clamp(t, wCH.t0, wCH.t1)));
    const lkp = smooth((t - 17.0) / 0.5) * (1 - smooth((t - 17.95) / 0.45));
    const lkq = smooth((t - 17.45) / 0.5); pose(CH, t, { walk: wCH, twitch: false, look: V(5.6, 1.9, 10).lerp(V(6.88, 1.95, 6.7), lkq), lookW: 0.75, brow: -0.4, lid: 0.15, jaw: 0.05 });
    const r = { pos, tgt: cp.clone().add(V(0, 1.5, 0)).lerp(V(6.45, 1.75, 7.15), smooth((t - 16.9) / 0.8)), fov: mix(50, 58, u) };
    r.ap = 0.0012; r.light = () => { hall(V(5, 3, 7), 0.85); L.spot(L.key, V(4.2, 3.2, 8.6), V(6.88, 1.9, 6.6), 12, 0xfff0d8, 0.45); L.spot(L.rim, V(5.8, 3.0, 3.0), head(CH), 30, 0xff6aa0, 0.6); };
    return r;
  } });
  // 10) 18,62 – 20,5  "eles te pegam e te enfiam a forca": POV no escritorio — Bonnie e Freddy entram pelas portas e avancam
  //     com os bracos estendidos; a camera RECUA ate a parede, impacto no "forca"
  const wBO = planWalk(BO, { p0: V(-2.3, 0, 11.42), p1: V(-0.65, 0, 12.55), t0: 18.5, t1: 19.85, step: 0.7, lift: 0.12 });
  const wFR = planWalk(FR, { p0: V(2.0, 0, 11.42), p1: V(0.6, 0, 12.6), t0: 18.9, t1: 19.95, step: 0.7, lift: 0.12 });
  const reach = k => c => { for (const s of ['L', 'R']) { const ua = 'bip_upperarm_' + s; if (c.has(ua)) c.add(ua, qAxis(X, -1.15 * k)); const la = 'bip_lowerarm_' + s; if (c.has(la)) c.add(la, qAxis(X, -0.35 * k)); } };
  SH.push({ a: 18.62, b: 20.5, name: 'pega', vis: ['bonnie', 'freddy'], seen: { bonnie: [18.62, 19.3], freddy: [19.6, 20.15] }, noMove: 1, fn: (t) => {
    // camera no lugar da cadeira: comeca no Bonnie entrando pela porta esquerda, PANORAMICA suave ate o Freddy entrando pela
    // direita e RECUA enquanto os dois avancam com os bracos
    const u = e_io((t - 18.62) / 1.6), k1 = e_io((t - 18.95) / 0.75);
    const eye = V(-0.05, 1.45, 13.6);
    const kB = e_io((t - 19.2) / 0.5), kF = e_io((t - 19.5) / 0.45);
    pose(BO, t, { walk: wBO, look: eye, lookW: 1, brow: -0.9, lid: 0.15, jaw: 0.3 * kB, lean: 0.15 * kB, arms: reach(kB) });
    pose(FR, t, { walk: wFR, look: eye, lookW: 1, brow: -0.9, lid: 0.2, jaw: 0.28 * kF, lean: 0.15 * kF, arms: reach(kF) });
    const hB = head(BO).add(V(0, -0.35, 0)), hF = head(FR).add(V(0, -0.35, 0));
    const r = { pos: V(mix(-0.3, 0.0, k1), mix(1.5, 1.4, u), mix(13.3, 13.85, u)).add(hand(t, 1.2, 20)), tgt: hB.clone().lerp(hB.clone().lerp(hF, mix(0.5, 0.55, k1)), k1), fov: mix(64, 84, u) };
    r.shake = impact(t, 20.11, 0.035, 6);
    r.ap = 0.0012; r.light = () => { office(0.9); L.spot(L.key, V(0, 3.2, 13.6), V(0, 1.4, 11.8), 30, 0xffe0c0, 0.6); L.spot(L.rim, V(0, 2.6, 9.6), V(0, 1.8, 12.0), 26, 0x8a63ff, 0.7); };
    r.fx = g => { g.uFade.value = 0.85 * smooth((t - 20.18) / 0.3); g.uFlash.value = 0.25 * Math.exp(-(((t - 20.11) / 0.04) ** 2)); };
    r.pre = () => { GL.set(BO, r.pos, 0.7, 0.05); GL.set(FR, r.pos, 0.7, 0.05); };
    return r;
  } });
  // 11) 20,5 – 22,25  "dentro de uma fantasia do Freddy": POV POR DENTRO DA MASCARA (furos dos olhos) no backstage;
  //     o Bonnie observa; a camera sobe (te levantam) e os furos fecham no escuro
  SH.push({ a: 20.5, b: 22.25, name: 'mascara', vis: ['bonnie'], noMove: 1, fn: (t) => {
    lie(t); spares(t);
    const u = e_io((t - 20.5) / 1.6);
    const pos = V(40.6 + 0.04 * Math.sin(t * 1.7), mix(1.55, 2.1, u) + 0.015 * Math.sin(t * 5.1), 2.6).add(hand(t, 1.3, 21));
    pose(BO, t, { pos: V(41.25, 0, -0.75), yaw: -0.19, look: pos, lookW: 1, brow: -0.6, lid: 0.25, headTilt: 0.12 * e_io((t - 21.2) / 0.5), breathe: 0.6 });
    const r = { pos, tgt: V(41.2, 1.75, -0.9), fov: 50 };
    r.ap = 0.0012; r.light = () => bsLight(0.9);
    const close = smooth((t - 21.75) / 0.45);
    r.pre = () => { hud.draw((g, W, H) => { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'destination-out';
      const ry = 120 * (1 - close) + 2, sw = Math.sin(t * 1.3) * 6;
      for (const cx of [W * 0.31, W * 0.69]) { g.save(); g.translate(cx + sw, H * 0.47); g.scale(1, ry / 120); const gr = g.createRadialGradient(0, 0, 10, 0, 0, 120); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.72, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 120, 0, 7); g.fill(); g.restore(); }
      g.globalCompositeOperation = 'source-over'; }); GL.set(BO, r.pos, 0.6, 0.05); };
    return r;
  } });
  // 12) 22,25 – 25,4  "Isso faz sentido ate voce olhar a camera do backstage": POV — tablet sobe (CAM 1A, o palco), troca pra
  //     CAM 5 no "backstage" e a camera AVANCA pra dentro da tela
  SH.push({ a: 22.25, b: 25.4, name: 'tablet', vis: ['freddy', 'bonnie', 'chica', 'endo'], seen: {}, noMove: 1, fn: (t) => {
    lie(t); spares(t);
    pose(FR, t, { pos: pF, yaw: 0, look: feed1A.position, lookW: 0.5 }); pose(BO, t, { pos: pB, yaw: 0.22, look: feed1A.position, lookW: 0.4 }); pose(CH, t, { pos: pC, yaw: -0.22, look: feed1A.position, lookW: 0.4 });
    const up = e_out((t - 22.3) / 0.35);
    const ci = t < 24.5 ? 0 : 1; const st = Math.exp(-(((t - 24.52) / 0.08) ** 2));
    tab.update(t, ci, st);
    const fwd = V(0.0, -0.32, -1).normalize();
    const tp = POV.clone().addScaledVector(fwd, 0.62).add(V(0, -0.5 * (1 - up), 0));
    tab.group.position.copy(tp); tab.group.lookAt(POV.clone().add(V(0, -0.03, 0))); tab.group.updateMatrixWorld(true); tab.group.visible = true;
    const scrC = tab.group.localToWorld(V(0, 0, 0));
    const dv = e_io((t - 24.62) / 0.75);
    const r = { pos: POV.clone().add(V(0, 0.02, 0.06)).lerp(scrC.clone().addScaledVector(fwd, -0.2), dv).add(hand(t, 1 - 0.7 * dv, 22)), tgt: scrC.clone().add(V(0, 0.05 * (1 - dv), 0)), fov: mix(54, 46, dv) };
    r.ap = 0; r.fx = g => { g.uCCTV.value = smooth((t - 25.0) / 0.35); };
    r.light = () => { office(0.5); tab.glow.intensity = 0.7; };
    r.pre = () => tab.render([tab.group]);
    return r;
  } });
  // 13) 25,4 – 27,7  "Ali em cima da mesa tem um endoesqueleto": continua DE DENTRO da CAM 5 — a imagem vira 3D e a GRUA desce
  //     sobre a mesa revelando o endoesqueleto deitado
  SH.push({ a: 25.4, b: 27.7, name: 'mesa', vis: ['endo'], noMove: 1, fn: (t) => {
    lie(t); spares(t);
    const u = e_io((t - 25.55) / 2.0);
    const r = { pos: feed5.position.clone().lerp(V(40.75, 1.9, 3.15), u).add(hand(t, 0.5, 23)), tgt: f5T.clone().lerp(EC, u), fov: mix(78, 50, u) };
    const cc = 1 - smooth((t - 25.45) / 0.5);
    r.ap = 0.0012; r.light = () => bsLight(1);
    r.fx = g => { g.uCCTV.value = cc; };
    r.pre = () => { if (cc > 0.02) hud.draw((g, W, H) => { g.globalAlpha = cc; camUI(g, W, H, t, '5', 'Backstage', '12 AM'); }); };
    return r;
  } });
  // 14) 27,7 – 30,85  "de verdade, sem fantasia. Exatamente o que...": ORBITA lenta e baixa no endoesqueleto; termina no rosto,
  //     os olhos brilham no "Exatamente"
  SH.push({ a: 27.7, b: 30.85, name: 'endo', vis: ['endo'], noMove: 1, fn: (t) => {
    lie(t);
    const u = e_io((t - 27.7) / 3.0);
    const hc = enHead();
    const c = EC.clone().lerp(hc, 0.3 * u);
    const r = { pos: arcAround(c, mix(1.9, 1.5, u), 1.1, 0.22, mix(1.95, 1.75, u), u).add(hand(t, 0.6, 24)), tgt: EC.clone().lerp(hc, 0.3 * u), fov: mix(50, 46, u) };
    spares(t, r.pos, smooth((t - 29.2) / 0.8) * 0.6);
    r.ap = 0.0012; r.light = () => { bsLight(1); L.spot(L.rim, bs(-0.9, 1.4, -1.2), hc, 18, 0x8a63ff, 0.5); };
    r.pre = () => GL.set(EN, r.pos, 0.85 * smooth((t - 29.55) / 0.25), 0.04);
    return r;
  } });
  // 15) 30,85 – 33,0  "segundo o Phone Guy, eles deveriam cacar": TRAVELLING baixo pela mesa do escritorio — o fone fora do gancho
  //     "falando"; ao fundo, na porta leste, o Freddy observa (olhos acendem no "cacar")
  SH.push({ a: 30.85, b: 33.0, name: 'fonefala', vis: [], noMove: 1, fn: (t) => {
    PH.set(talk(t));
    const u = (t - 30.85) / 2.15, k = 0.8 * u + 0.2 * smooth(u);
    const pos = V(mix(-0.75, 0.9, k), 1.42, mix(11.05, 11.15, k)).add(hand(t, 0.6, 25));
    pose(FR, t, { pos: V(eDoor.x + 0.95, 0.035, eDoor.z + 0.05), yaw: -Math.PI / 2 - 0.2, look: pos, lookW: 0.9, brow: -0.8, lid: 0.25, breathe: 0.5 });
    const r = { pos, tgt: phP.clone().add(V(mix(-0.35, 0.15, k), -0.06, 0)), fov: 44 };
    r.ap = 0.0016; r.focus = r.pos.distanceTo(phP);
    r.light = () => { office(0.9); phLight(1); L.ac(0, V(eDoor.x + 0.55, 3.0, eDoor.z + 0.3), V(eDoor.x + 0.95, 1.0, eDoor.z), 24, 0xfff0d8, 0.55); coneE.set(0.05); };
    r.pre = () => GL.set(FR, r.pos, smooth((t - 32.3) / 0.2), 0.05);
    return r;
  } });
  // 16) 33,0 – 36,7  "E o Bonnie entra nessa sala, para do lado dele e ignora": FOLLOW — sai do escuro da porta, para ao lado da
  //     cabeca do endoesqueleto e vira o rosto pro outro lado
  // Bonnie entra e para AO LADO do endo (perto, sem tocar), vira de frente pra sala e desvia o olhar pro lado oposto ao endo
  const boStand2 = V(41.0, 0, 0.35);
  const wIn = planWalk(BO, { p0: V(42.55, 0, -1.65), p1: boStand2.clone(), t0: 33.05, t1: 34.75, step: 0.62, lift: 0.11 });
  const boYaw = (t) => wrapYaw(wIn.yaw, 0, e_io((t - 34.95) / 0.55));
  const boLook = (t) => V(40.1, 1.5, 1.6).lerp(V(43.2, 1.7, 1.4), e_io((t - 35.7) / 0.6));
  const bonnieStill = (t) => pose(BO, t, { pos: boStand2, yaw: boYaw(t), look: boLook(t), lookW: 0.85, brow: -0.3, lid: 0.2, breathe: 0.6 });
  SH.push({ a: 33.0, b: 34.95, name: 'entra', vis: ['bonnie'], noMove: 1, fn: (t) => {
    lie(t); spares(t);
    const o = { look: boLook(t), lookW: 0.85, brow: -0.3, lid: 0.2, armsOut: 0.3 - 0.2 * (1 - smooth((t - 33.75) / 0.5)), crouch: 0.1 * Math.sin(Math.PI * clamp((t - 33.15) / 0.8)) };
    if (t < wIn.t1 + 0.2) o.walk = wIn; else { o.pos = boStand2; o.yaw = boYaw(t); }
    pose(BO, t, o);
    const bp = BO.root.position.clone();
    const r = seq(t, [
      { t: 33.0, p: V(40.2, 1.8, -1.55), l: () => bp.clone().add(V(0, 1.4, 0)), f: 50, dr: V(-0.06, 0, -0.05) },
      { t: 34.0, d: 0.9, e: 'settle', p: V(39.95, 1.85, -1.95), l: () => bp.clone().add(V(0, 1.35, 0)), f: 52, dr: V(-0.03, 0.01, -0.02) },
    ], { seed: 26 });
    r.ap = 0.0012; r.light = () => { bsLight(1); L.spot(L.rim, V(DX + 0.3, 2.3, DZ - 0.8), head(BO), 24, 0x5a7bff, 0.6); };
    return r;
  } });
  // 16b) 34,95 – 36,7  "do lado dele e ignora": de FRENTE pro endo sentado; o Bonnie para ao lado, vira e desvia o olhar — GRUA descendo
  SH.push({ a: 34.95, b: 36.7, name: 'ignora', vis: ['bonnie', 'endo'], noMove: 1, fn: (t) => {
    lie(t); spares(t);
    const o = { look: boLook(t), lookW: 0.85, brow: -0.3, lid: 0.2 };
    if (t < wIn.t1 + 0.2) o.walk = wIn; else { o.pos = boStand2; o.yaw = boYaw(t); }
    pose(BO, t, o);
    const u = e_io((t - 34.95) / 1.75);
    const r = { pos: V(mix(41.05, 41.0, u), mix(2.35, 1.85, u), 3.38).add(hand(t, 0.5, 34)), tgt: V(40.2, mix(1.6, 1.45, u), 0.7), fov: 68 };
    r.ap = 0.0012; r.light = () => { bsLight(1); L.spot(L.rim, V(DX - 0.2, 2.4, -0.6), head(BO), 22, 0x5a7bff, 0.6); };
    return r;
  } });
  // 17) 36,7 – 37,43  "Nao olha": ARCO no rosto do Bonnie, que olha pro lado oposto
  SH.push({ a: 36.7, b: 37.43, name: 'naoolha', vis: ['bonnie'], noMove: 1, fn: (t) => {
    lie(t); spares(t); bonnieStill(t);
    const u = e_io((t - 36.7) / 0.73), hp = head(BO);
    const r = { pos: arcAround(hp, 2.6, -0.12, 0.22, hp.y - 0.3, u).add(hand(t, 0.6, 27)), tgt: hp.clone().add(V(-0.05, -0.62, 0)), fov: 50 };
    r.ap = 0.0012; r.light = () => { bsLight(1); L.spot(L.rim, V(DX, 2.3, DZ - 0.8), hp, 26, 0x5a7bff, 0.6); L.spot(L.key, V(42.0, 2.4, 0.9), hp, 16, 0xffe2bf, 0.5); };
    return r;
  } });
  // 18) 37,43 – 38,1  "nao toca": GRUA descendo ate a mao parada a centimetros da cabeca do endoesqueleto
  SH.push({ a: 37.43, b: 38.1, name: 'naotoca', vis: ['bonnie', 'endo'], noMove: 1, fn: (t) => {
    lie(t); spares(t); bonnieStill(t);
    const u = e_io((t - 37.43) / 0.67);
    const r = { pos: V(mix(40.65, 40.6, u), mix(1.85, 1.75, u), mix(3.4, 3.2, u)).add(hand(t, 0.5, 27)), tgt: V(40.35, 1.35, 1.0), fov: 60 };
    r.ap = 0.0016; r.light = () => bsLight(1);
    return r;
  } });
  // 19) 38,1 – 39,7  "e nao leva pra nenhum lugar": TRAVELLING baixo — os pes do Bonnie parados ao lado da mesa
  SH.push({ a: 38.1, b: 39.7, name: 'naoleva', vis: ['bonnie'], noMove: 1, fn: (t) => {
    lie(t); spares(t); bonnieStill(t);
    const u = (t - 38.1) / 1.6, k = 0.8 * u + 0.2 * smooth(u);
    const r = { pos: V(mix(41.95, 41.9, k), mix(0.45, 0.6, k), mix(2.95, 2.55, k)).add(hand(t, 0.5, 28)), tgt: V(41.0, mix(1.0, 1.12, k), 0.35), fov: 64 };
    r.ap = 0.0012; r.light = () => bsLight(1);
    return r;
  } });
  // 20) 39,7 – 41,4  "Depois vai embora": vira e sai pela porta pro escuro — camera acompanha de lado
  const wOut = planWalk(BO, { p0: boStand2.clone(), p1: V(43.1, 0, -2.15), t0: 40.25, t1: 41.6, step: 0.62, lift: 0.11 });
  SH.push({ a: 39.7, b: 41.4, name: 'embora', vis: ['bonnie'], noMove: 1, fn: (t) => {
    lie(t); spares(t);
    const tr = e_io((t - 39.75) / 0.5);
    const o = { twitch: false, look: V(43.5, 1.7, 1.2).lerp(V(44.5, 1.8, DZ), tr), lookW: 0.7 - 0.45 * smooth((t - 40.1) / 0.5), brow: -0.3, lid: 0.2, armsOut: 0.3 - 0.2 * smooth((t - 40.3) / 0.4) };
    if (t < 40.25) { o.pos = boStand2; o.yaw = wrapYaw(0, wOut.yaw, tr); } else o.walk = wOut;
    pose(BO, t, o);
    const bp = BO.root.position.clone();
    const u = e_io((t - 39.7) / 1.7);
    const r = { pos: V(mix(40.4, 40.3, u), mix(1.7, 1.75, u), mix(-2.0, -2.25, u)).add(hand(t, 0.7, 29)), tgt: bp.clone().add(V(0.15, 1.2, 0)), fov: 56 };
    r.ap = 0.0012; r.light = () => { bsLight(1); L.spot(L.rim, V(DX - 0.2, 2.3, DZ + 1.2), head(BO), 24, 0x5a7bff, 0.6); };
    return r;
  } });
  // 21) 41,4 – 42,75  "e continua vindo atras de voce": corredor oeste — o Bonnie vem andando ate a porta do escritorio e
  //     encara a lente no "voce"; camera RECUA na frente dele
  const wHall = planWalk(BO, { p0: V(-5.35, 0, 6.0), p1: V(-4.0, 0, 10.35), t0: 41.1, t1: 42.6, step: 0.68, lift: 0.11 });
  SH.push({ a: 41.4, b: 42.75, name: 'corredor', vis: ['bonnie'], noMove: 1, fn: (t) => {
    const u = e_io((t - 41.4) / 1.35);
    const pos = V(mix(-4.4, -3.75, u), mix(1.65, 1.6, u), mix(10.6, 12.6, u)).add(hand(t, 0.8, 30));
    const lk = e_io((t - 41.9) / 0.35);
    pose(BO, t, { walk: wHall, look: V(-3.5, 1.6, 13).lerp(pos, lk), lookW: mix(0.5, 1, lk), brow: mix(-0.3, -0.8, lk), lid: 0.22 });
    const r = { pos, tgt: head(BO).add(V(0, -0.2, 0)), fov: mix(48, 42, u) };
    r.ap = 0.0012; r.light = () => { hall(V(-5, 3, 9), 0.9); L.spot(L.key, V(-3.4, 3.3, 12.0), chest(BO), 30, 0xffd9b0, 0.55); L.spot(L.rim, V(-6.2, 3.2, 5.0), head(BO), 36, 0xa35cff, 0.6); };
    r.pre = () => GL.set(BO, r.pos, 0.7 * lk, 0.05);
    return r;
  } });
  // 22) 42,75 – 45,35  "Se a regra fosse verdade, aquele endoesqueleto": endoesqueleto sozinho no facho de luz — ORBITA lenta
  //     (as cabecas reservas nas prateleiras parecem observar)
  SH.push({ a: 42.75, b: 45.35, name: 'sozinho', vis: ['endo'], noMove: 1, fn: (t) => {
    lie(t); spares(t, V(ENX, TOP, 0.4), 0.5);
    const u = e_io((t - 42.75) / 2.6);
    const r = { pos: arcAround(V(EC.x, 0, EC.z), 1.85, 0.9, -0.2, mix(2.2, 2.0, u), u).add(hand(t, 0.5, 31)), tgt: EC.clone(), fov: 46 };
    r.ap = 0.0012; r.light = () => { bsLight(0.55); L.spot(L.key, V(40.1, 2.9, 2.3), V(40.1, 1.4, 1.55), 24, 0xfff0d8, 0.42); L.key.penumbra = 0.5; };
    return r;
  } });
  // 23) 45,35 – 47,05  "seria a vitima mais facil da pizzaria": GRUA subindo ate a vista de cima (sozinho e indefeso)
  SH.push({ a: 45.35, b: 47.05, name: 'vitima', vis: ['endo'], noMove: 1, fn: (t) => {
    lie(t); spares(t, V(ENX, TOP, 0.4), 0.5);
    const u = e_io((t - 45.35) / 1.7);
    const r = { pos: V(mix(40.6, 40.2, u), mix(1.35, 2.75, u), mix(3.0, 2.25, u)).add(hand(t, 0.5, 32)), tgt: V(40.1, mix(1.5, 1.4, u), mix(1.55, 1.6, u)), fov: mix(50, 58, u) };
    r.ap = 0.0012; r.light = () => { bsLight(0.55); L.spot(L.key, V(40.1, 2.9, 2.3), V(40.1, 1.4, 1.55), 24, 0xfff0d8, 0.42); L.key.penumbra = 0.5; };
    return r;
  } });
  // 24) 47,05 – 48,9  "mas eles nunca encostaram nele": CAM 5 acelerada (x8, relogio correndo) — o Bonnie entra, fica ao lado
  //     e vai embora; o endoesqueleto nunca sai do lugar
  const wFfIn = planWalk(BO, { p0: V(42.35, 0, DZ), p1: boStand.clone(), t0: 47.05, t1: 47.75, step: 0.62, lift: 0.11 });
  const wFfOut = planWalk(BO, { p0: boStand.clone(), p1: V(42.35, 0, DZ), t0: 48.45, t1: 49.05, step: 0.62, lift: 0.11 });
  SH.push({ a: 47.05, b: 48.9, name: 'timelapse', vis: ['bonnie', 'endo'], noMove: 1, fn: (t) => {
    lie(t); spares(t);
    const tb = e_io((t - 47.95) / 0.45);
    const o = { twitch: false, look: V(43.5, 1.7, 1.2), lookW: 0.6 * (1 - Math.sin(Math.PI * clamp((t - 47.8) / 0.75))) };
    if (t < 47.85) o.walk = wFfIn; else if (t < 48.45) { o.pos = boStand; o.yaw = wrapYaw(wFfIn.yaw, wFfOut.yaw, tb); } else o.walk = wFfOut;
    pose(BO, t, o);
    const r = { pos: feed5.position.clone().add(hand(t, 0.15, 33)), tgt: f5T.clone(), fov: 78 };
    const hr = 1 + Math.floor(clamp((t - 47.05) / 1.85) * 4.99);
    r.ap = 0; r.light = () => { bsLight(1); L.spot(L.rim, bs(0.6, 1.5, 0.4), V(41.0, 1.2, DZ), 20, 0xffe2bf, 0.6); };
    r.fx = g => { g.uCCTV.value = 1; g.uStatic.value = 0.1; };
    r.pre = () => hud.draw((g, W, H) => { camUI(g, W, H, t, '5', 'Backstage', hr + ' AM'); g.fillStyle = '#fff'; g.font = 'bold 40px Arial'; g.fillText('▶▶ x8', 44, H - 60); });
    return r;
  } });
  // 25) 48,9 – 51,65  "ou seja, eles nao estao seguindo regra nenhuma": o cartaz de regras DESCOLA e CAI (a Chica so olha);
  //     PUSH-IN no cartaz e a camera desce junto com o papel
  SH.push({ a: 48.9, b: 51.65, name: 'cartazcai', vis: ['chica'], noMove: 1, fn: (t) => {
    RP.update(t, Math.max(0, t - 50.35));
    const u = e_io((t - 48.9) / 1.6), d = e_io((t - 50.55) / 0.9);
    const r = { pos: V(mix(6.1, 6.05, u), mix(1.75, 1.6, u) - 0.25 * d, mix(9.7, 8.8, u)).add(hand(t, 0.7, 34)), tgt: V(6.25, mix(1.55, 1.35, d), mix(6.3, 6.6, d)), fov: 60 };
    pose(CH, t, { pos: V(5.35, 0, 5.3), yaw: 0.55, look: V(6.88, 1.8 - 1.0 * d, 6.6), lookW: 0.85, brow: -0.2, lid: 0.15, headTilt: 0.12 });
    r.ap = 0.0012; r.light = () => { hall(V(5, 3, 7), 0.8); L.ac(1, V(0, -50, 0), V(0, -51, 0), 0); L.spot(L.key, V(4.6, 3.2, 8.4), V(6.88, 1.6, 6.6), 11, 0xfff0d8, 0.5); L.spot(L.rim, V(5.8, 3.0, 3.0), head(CH), 28, 0xff6aa0, 0.6); };
    return r;
  } });
  // 26) 51,65 – 53,4  "Eles procuram uma pessoa": salao — os tres procurando entre as mesas; GRUA subindo
  SH.push({ a: 51.65, b: 53.4, name: 'procuram', vis: ['freddy', 'bonnie', 'chica'], noMove: 1, fn: (t) => {
    const u = e_io((t - 51.65) / 1.75);
    const r = { pos: V(mix(2.35, 2.15, u), mix(1.3, 2.5, u), mix(1.2, 1.7, u)).add(hand(t, 0.7, 35)), tgt: V(1.95, mix(1.55, 1.2, u), -3.6), fov: mix(48, 52, u) };
    const scan = (s, x0, z0) => V(x0 + Math.sin(t * 0.9 + s) * 3, 1.5, z0 + 2.5 + Math.cos(t * 0.7 + s) * 1.5);
    pose(FR, t, { pos: V(1.5, 0, -3.4), yaw: 0.35, look: scan(0, 1.5, -3.4), lookW: 0.6, brow: -0.5, lid: 0.2 });
    pose(BO, t, { pos: V(2.05, 0, -6.3), yaw: -0.4, look: scan(2, 2.05, -6.3), lookW: 0.6, brow: -0.5, lid: 0.2 });
    pose(CH, t, { pos: V(2.3, 0, -1.4), yaw: -0.9, look: scan(4, 2.3, -1.4), lookW: 0.6, brow: -0.4, lid: 0.2 });
    r.ap = 0.0012; r.light = () => { warm(0.12); lamps(V(0, 3, -3.5), 5, 5); L.spot(L.key, V(0, 3.6, 1.0), V(0, 1.0, -3.5), 26, 0xffe2bf, 0.7); L.spot(L.rim, V(0, 3.4, -9.0), V(0, 1.6, -3.0), 30, 0x8a63ff, 0.8); L.ac(0, V(-4, 0.6, -1), head(FR), 16, 0xff3a9a, 0.5); L.ac(1, V(4, 0.6, -2), head(BO), 16, 0x3aa0ff, 0.5); };
    r.pre = () => { GL.set(FR, r.pos, 0.4, 0.04); GL.set(BO, r.pos, 0.4, 0.04); GL.set(CH, r.pos, 0.4, 0.04); };
    return r;
  } });
  // 27) 53,4 – 56,2  "um adulto sozinho de noite dentro da pizzaria": PULL-OUT do telefone ate o escritorio inteiro, visto do alto;
  //     Bonnie na porta esquerda e Chica na direita — e ninguem na cadeira: voce
  SH.push({ a: 53.4, b: 56.2, name: 'adulto', vis: ['bonnie'], seen: { bonnie: [55.6, 56.2] }, noMove: 1, fn: (t) => {
    const u = e_io((t - 53.4) / 2.8);
    const r = { pos: phP.clone().add(V(0.25, 0.4, 0.8)).lerp(V(1.25, 2.55, 13.6), u).add(hand(t, 0.6, 36)), tgt: phP.clone().lerp(V(-1.75, 1.25, 11.35), u), fov: mix(44, 58, u) };
    pose(BO, t, { pos: bonP, yaw: Math.PI / 2, look: V(-0.15, 1.3, 12.2), lookW: 0.8, brow: -0.6, lid: 0.25, breathe: 0.6 });
    pose(CH, t, { pos: V(eDoor.x + 0.85, 0.035, eDoor.z), yaw: -Math.PI / 2, look: V(-0.15, 1.3, 12.2), lookW: 0.8, brow: -0.4, lid: 0.2, jaw: 0.1, breathe: 0.6 });
    const fl = 0.8 + 0.2 * Math.sin(t * 37) * Math.sin(t * 13);
    r.ap = 0.0012; r.light = () => { office(0.75 * fl); phLight(0.6); L.spot(L.rim, V(wDoor.x - 0.6, 3.0, wDoor.z + 0.3), bonP.clone().add(V(0, 0.9, 0)), 40, 0xfff0d8, 0.55); L.ac(0, V(eDoor.x + 0.55, 3.0, eDoor.z + 0.3), V(eDoor.x + 0.85, 0.9, eDoor.z), 34, 0xfff0d8, 0.55); coneW.set(0.06); coneE.set(0.06); };
    r.pre = () => { GL.set(BO, r.pos, 0.5, 0.05); GL.set(CH, r.pos, 0.5, 0.05); };
    return r;
  } });
  // 28) 56,2 – 58,95  "do mesmo jeito que estava o homem que matou eles": SO o William Afton, sozinho na COZINHA (sala que
  //     o jogo nunca mostra; nenhuma outra cena do video passa por ela), maos pra tras, sorriso maligno crescendo; PUSH-IN
  //     lento de baixo (corpo inteiro -> joelhos pra cima), luz fria de cima, rim roxo; clarao vermelho no "matou"
  SH.push({ a: 56.2, b: 58.95, name: 'homem', vis: ['afton'], noMove: 1, fn: (t) => {
    const K = Object.assign({ p: [12.7, 0, 4.55], yaw: 0, c0: [12.45, 1.0, 7.65], c1: [12.6, 1.25, 7.1] }, (window.__af || {}).K || {});
    const afP = V(...K.p), u = e_io((t - 56.2) / 2.75);
    const pos = V(...K.c0).lerp(V(...K.c1), u).add(hand(t, 0.5, 37));
    const sm = smooth((t - 56.75) / 1.0);
    aftonPose(t, { pos: afP, yaw: K.yaw, look: pos.clone().add(V(0, -0.3, 0)), lookW: 0.85, headTilt: 0.05 + 0.05 * sm, jaw: 0.02 * sm, breathe: 0.4 });
    aftonFace(sm);
    const r = { pos, tgt: V(afP.x, mix(1.0, 1.3, u), afP.z), fov: mix(52, 43, u) };
    const red = smooth((t - 57.95) / 0.12) * (1 - 0.6 * smooth((t - 58.3) / 0.5));
    const fl = 0.85 + 0.15 * Math.sin(t * 41) * Math.sin(t * 17);   // lampada fluorescente tremendo
    const bk = afP.clone().add(V(0, 0, 1.6).applyAxisAngle(Y, K.yaw)), fr = afP.clone().add(V(0, 0, -1.2).applyAxisAngle(Y, K.yaw));
    r.ap = 0.0012;
    r.light = () => { warm(0.05); L.hemi.color.set(0x5a6578);
      L.spot(L.key, afP.clone().add(V(0.3, 2.7, 0)).lerp(fr.clone().setY(2.7), 0.7), afP.clone().setY(1.55), 16 * fl, 0xe6ecff, 0.5); L.key.penumbra = 0.7;
      L.spot(L.rim, bk.clone().setY(2.6).add(V(-0.5, 0, 0)), afP.clone().setY(1.5), 16, 0x8a4dff, 0.6);
      L.pt(0, afP.clone().add(V(0, 2.9, 0)), 2.2 * fl, 0xcfe0ff, 6); L.pt(1, bk.clone().setY(1.0), 1.2, 0x4a5cff, 4);
      L.fill.position.copy(fr.clone().setY(1.5)); L.fill.intensity = 0.45;
      L.ac(0, fr.clone().setY(2.6), afP.clone().setY(1.0), 30 * red, 0xff1020, 0.8); };
    r.fx = g => { g.uTint.value.set(1 + 0.18 * red, 1 - 0.22 * red, 1 - 0.2 * red); };
    return r;
  } });
  // 29) 58,95 – 60,95  "Eles nunca quiseram o endoesqueleto": backstage — o Freddy passa ao lado da mesa sem nem olhar;
  //     TRAVELLING acompanhando do outro lado da mesa
  const wFb = planWalk(FR, { p0: V(41.15, 0, 2.15), p1: V(41.1, 0, -0.55), t0: 58.8, t1: 61.0, step: 0.66, lift: 0.11 });
  SH.push({ a: 58.95, b: 60.95, name: 'ignoraendo', vis: ['freddy', 'endo'], noMove: 1, fn: (t) => {
    lie(t); spares(t);
    pose(FR, t, { walk: wFb, look: V(41.1, 1.9, -3), lookW: 0.5, brow: -0.4, lid: 0.2 });
    const fp = FR.root.position.clone();
    const uu = e_io((t - 58.95) / 2);
    const r = { pos: V(mix(41.95, 41.85, uu), mix(1.95, 2.05, uu), mix(3.4, 3.25, uu)).add(hand(t, 0.6, 38)), tgt: V(39.95, 1.2, 0.95).lerp(fp.clone().add(V(0, 1.1, 0)), mix(0.2, 0.4, uu)), fov: 72 };
    r.ap = 0.0012; r.light = () => { bsLight(1); L.spot(L.rim, V(DX, 2.4, -1.5), head(FR), 26, 0x8a63ff, 0.6); };
    return r;
  } });
  // 30) 60,95 – 62,6  "mas sim voce": o Freddy para e vira a cabeca pra lente no "voce" — PUSH-IN no rosto
  SH.push({ a: 60.95, b: 62.6, name: 'simvoce', vis: ['freddy'], noMove: 1, fn: (t) => {
    lie(t);
    const lk = e_io((t - 61.6) / 0.5), m = e_io((t - 60.95) / 1.65);
    const pos = V(mix(40.6, 40.75, m), mix(1.75, 1.8, lk), mix(-2.75, -2.4, m)).add(hand(t, 0.6, 39));
    spares(t, pos, 0.5);
    pose(FR, t, { pos: wFb.p1, yaw: wFb.yaw, look: V(41.1, 1.9, -3).lerp(pos, lk), lookW: mix(0.5, 1, lk), brow: mix(-0.4, -0.95, lk), lid: mix(0.2, 0.3, lk), headTilt: 0.08 * lk, jaw: 0.12 * Math.sin(Math.PI * clamp((t - 62.0) / 0.4)) });
    const r = { pos, tgt: chest(FR).lerp(head(FR), 0.45), fov: mix(52, 48, e_io((t - 61.3) / 1.2)) };
    r.ap = 0.0012; r.light = () => { bsLight(1); L.spot(L.rim, V(DX, 2.4, -1.5), head(FR), 30, 0x8a63ff, 0.6); L.spot(L.key, V(40.2, 2.6, 0.8), head(FR), 18, 0xffe2bf, 0.5); };
    r.pre = () => GL.set(FR, r.pos, smooth((t - 61.95) / 0.15), 0.05);
    return r;
  } });
  // 31) 62,6 – 65,4  "E ai, ainda acredita na desculpa do Phone Guy?": o fone SALTA de volta pro gancho sozinho (desliga) —
  //     ARCO descendo ate o telefone
  SH.push({ a: 62.6, b: 65.4, name: 'desliga', vis: [], noMove: 1, fn: (t) => {
    const th = t - 64.25; PH.set(th < 0 ? talk(t) : hangPose(th));
    const u = e_io((t - 62.6) / 2.8);
    const r = { pos: arcAround(phP, mix(1.25, 0.85, u), -0.75, 0.35, mix(1.95, 1.5, u), u).add(hand(t, 0.6, 40)), tgt: phP.clone().add(V(mix(-0.2, 0, smooth((t - 64.1) / 0.6)), -0.03, 0.05)), fov: 42 };
    r.shake = impact(t, 64.78, 0.006, 9);
    r.ap = 0.0012; r.light = () => { office(0.9); phLight(1.1); };
    r.fx = g => { g.uStatic.value = 0.35 * Math.exp(-(((t - 64.8) / 0.06) ** 2)); };
    return r;
  } });
  // 32) 65,4 – 67,6  "Comenta ai e me segue pra mais misterios": os tres no palco, luzes acendem — GRUA subindo e recuando
  SH.push({ a: 65.4, b: 67.6, name: 'final', vis: ['freddy', 'bonnie', 'chica'], seen: { freddy: [65.4, 67.6], bonnie: [66.95, 67.6], chica: [67.0, 67.6] }, noMove: 1, fn: (t) => {
    const u = e_io((t - 65.4) / 2.2);
    const r = { pos: V(mix(0.3, 0.15, u), mix(2.05, 3.1, u), mix(-7.8, -4.4, u)).add(hand(t, 0.6, 41)), tgt: V(mix(0, 0.08, u), mix(2.0, 1.7, u), -10.95), fov: mix(42, 62, u) };
    pose(BO, t, { pos: pB, yaw: 0.22, look: r.pos, lookW: 0.75, headTilt: 0.06, brow: -0.3 });
    pose(FR, t, { pos: pF, yaw: 0, look: r.pos, lookW: 0.85, headTilt: 0.05 * Math.sin(t * 0.8), brow: -0.4, jaw: 0.1 * Math.sin(Math.PI * clamp((t - 66.2) / 0.4)) });
    pose(CH, t, { pos: pC, yaw: -0.22, look: r.pos, lookW: 0.75, headTilt: -0.05, brow: -0.3 });
    const on = smooth((t - 65.5) / 0.4);
    r.ap = 0.0012; r.light = () => stageLight(0.35 + 0.65 * on);
    r.pre = () => { GL.set(FR, r.pos, 0.5, 0.045); GL.set(BO, r.pos, 0.5, 0.045); GL.set(CH, r.pos, 0.5, 0.045); };
    return r;
  } });
  for (const sh of SH) { const f = sh.fn; sh.fn = (t, ...a) => { PH.set(t >= 12.42 && t < 64.25 ? dropPose(5) : {}); const r = f(t, ...a); const lc = window.__labcam; if (lc) { r.pos = V(...lc[0]); r.tgt = V(...lc[1]); r.fov = lc[2] || 50; } return r; }; }
  return SH;
}
