// REGRA RIGIDA: a boca (mandibula) nunca pode entrar no proprio corpo (peito, gola, pescoco, tronco).
// Teste VISUAL exato: renderiza mapas de profundidade pequenos (ortograficos) da parte externa da mandibula e
// do corpo, de 5 angulos (frente, 3/4, lados, de cima-frente). Se em algum pixel o corpo fica NA FRENTE da
// mandibula (ela entrou/afundou atras da superficie do corpo), e falha. So se desconta o que ja existe na pose
// de repouso do modelo original (calibracao). Funciona com malha com pele e com pecas rigidas.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const JAW = /^bip_(jaw|endojaw|jawendo|lowerEndoJaw)$/;
const BODY = /^bip_(spine|chest|pelvis|clavicle|collar)/;   // tronco/gola (o pescoco fica DENTRO da boca aberta: nao conta)
const LAYER = 5, RES = 112, TOL_PX = 2;
let R = null; export function setGuardRenderer(r) { R = r; }

function domBone(o, i, key) {
  if (!o.isSkinnedMesh) { for (let p = o.parent; p; p = p.parent) if (key.has(p)) return key.get(p); return ''; }
  const si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight; let bi = 0, bw = -1;
  for (let j = 0; j < 4; j++) { const w = sw.getComponent(i, j); if (w > bw) { bw = w; bi = si.getComponent(i, j); } }
  return key.get(o.skeleton.bones[bi]) || '';
}
const vpos = (o, i, out) => (o.isSkinnedMesh ? o.getVertexPosition(i, out) : out.fromBufferAttribute(o.geometry.attributes.position, i)).applyMatrix4(o.matrixWorld);
const depthMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });

function proxy(o, idx) {
  const g = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(o.geometry.attributes)) g.setAttribute(k, a); g.setIndex(idx);
  const m = o.isSkinnedMesh ? new THREE.SkinnedMesh(g, depthMat) : new THREE.Mesh(g, depthMat);
  if (o.isSkinnedMesh) { m.bind(o.skeleton, o.bindMatrix); m.bindMode = o.bindMode; }
  m.position.copy(o.position); m.quaternion.copy(o.quaternion); m.scale.copy(o.scale);
  m.layers.set(LAYER); m.frustumCulled = false; m.userData.noCheck = true; m.userData.guardProxy = true; o.parent.add(m); return m;
}
function setup(c) {
  if (c._jg !== undefined) return c._jg;
  if (!c.bones['bip_jaw']) return (c._jg = null);
  // monta SEMPRE na pose de repouso (a 1a chamada pode vir no meio de um mocap de cabeca baixa: a 'frente' do rosto sairia torta)
  const snap = Object.fromEntries(Object.entries(c.bones).map(([k, b]) => [k, [b.quaternion.clone(), b.position.clone()]])); const RR = c.R;
  c.reset();
  try { return setup0(c); } finally { for (const [k, [qq, pp]] of Object.entries(snap)) { c.bones[k].quaternion.copy(qq); c.bones[k].position.copy(pp); } c.R = RR; c.root.updateMatrixWorld(true); }
}
function setup0(c) {
  const key = new Map(Object.entries(c.bones).map(([k, b]) => [b, k]));
  c.root.updateMatrixWorld(true);
  const meshes = []; c.root.traverse(o => { if (o.isMesh && !o.userData.guardProxy && o.geometry && o.geometry.attributes.position && o.visible !== false) meshes.push(o); });
  const piv = c.bones['bip_jaw'].getWorldPosition(V());
  // distancia maxima da dobradica entre os vertices da mandibula
  const info = meshes.map(o => { const P = o.geometry.attributes.position; const k = new Array(P.count), d = new Float32Array(P.count);
    for (let i = 0; i < P.count; i++) { k[i] = domBone(o, i, key); if (JAW.test(k[i])) d[i] = vpos(o, i, V()).distanceTo(piv); } return { o, k, d }; });
  let dmax = 0; for (const f of info) for (let i = 0; i < f.d.length; i++) if (JAW.test(f.k[i])) dmax = Math.max(dmax, f.d[i]);
  if (!dmax) return (c._jg = null);
  const jawP = [], bodyP = []; const tip = V(); let nt = 0;
  for (const { o, k, d } of info) {
    const P = o.geometry.attributes.position, I = o.geometry.index; const n = I ? I.count : P.count; const ji = [], bi = [];
    for (let t = 0; t < n; t += 3) { const a = I ? I.getX(t) : t, b = I ? I.getX(t + 1) : t + 1, cc = I ? I.getX(t + 2) : t + 2;
      const J = JAW.test(k[a]) + JAW.test(k[b]) + JAW.test(k[cc]); const B = BODY.test(k[a]) + BODY.test(k[b]) + BODY.test(k[cc]);
      if (J === 3 && Math.min(d[a], d[b], d[cc]) > 0.35 * dmax) { ji.push(a, b, cc); if (d[a] > 0.8 * dmax) { tip.add(vpos(o, a, V())); nt++; } }
      else if (B >= 2) bi.push(a, b, cc); }
    if (ji.length) jawP.push(proxy(o, ji)); if (bi.length) bodyP.push(proxy(o, bi));
  }
  if (!jawP.length || !bodyP.length) return (c._jg = null);
  tip.multiplyScalar(1 / Math.max(1, nt));
  // frente do rosto no espaco do personagem (da dobradica para a ponta, no plano horizontal)
  const fwd = c.root.worldToLocal(tip.clone()).sub(c.root.worldToLocal(piv.clone())); fwd.y = 0; fwd.normalize();
  const all = [...jawP, ...bodyP]; all.forEach(m => m.visible = false);
  const rt = new THREE.WebGLRenderTarget(RES, RES); const cam = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0.01, 4); cam.layers.set(LAYER);
  c._jg = { jawP, bodyP, fwd, rt, cam, buf: new Uint8Array(RES * RES * 4), base: null, size: Math.max(0.5, dmax * 2.6) };
  return c._jg;
}
const unpack = (b, i) => (b[i] / 255) / 16777216 + (b[i + 1] / 255) / 65536 + (b[i + 2] / 255) / 256 + (b[i + 3] / 255);
function depthMap(G, scene, set) {
  G.jawP.forEach(m => m.visible = set === 'jaw'); G.bodyP.forEach(m => m.visible = set === 'body');
  const prev = R.getRenderTarget(), pc = R.getClearColor(new THREE.Color()), pa = R.getClearAlpha(), bg = scene.background, ov = scene.overrideMaterial, fog = scene.fog;
  scene.background = null; scene.overrideMaterial = null; scene.fog = null;
  R.setRenderTarget(G.rt); R.setClearColor(0xffffff, 1); R.clear(); R.render(scene, G.cam);
  R.readRenderTargetPixels(G.rt, 0, 0, RES, RES, G.buf);
  R.setRenderTarget(prev); R.setClearColor(pc, pa); scene.background = bg; scene.overrideMaterial = ov; scene.fog = fog;
  G.jawP.forEach(m => m.visible = false); G.bodyP.forEach(m => m.visible = false);
  const out = new Float32Array(RES * RES); for (let i = 0; i < RES * RES; i++) { const b = G.buf; out[i] = (b[i * 4] === 255 && b[i * 4 + 1] === 255 && b[i * 4 + 2] === 255 && b[i * 4 + 3] === 255) ? 2 : unpack(b, i * 4); } return out;
}
const VIEWS = [[0, 0], [0.75, 0], [-0.75, 0], [1.45, 0], [-1.45, 0], [0, 0.7]];   // [yaw relativo a frente, elevacao]
// numero de pixels (por vista) em que o corpo cobre a mandibula
function occ(c, G) {
  let scene = c.root; while (scene.parent) scene = scene.parent;
  c.root.updateMatrixWorld(true);
  const piv = c.bones['bip_jaw'].getWorldPosition(V()); const ctr = piv.clone().add(V(0, -G.size * 0.18, 0));
  const fw = G.fwd.clone().transformDirection(c.root.matrixWorld); const res = [];
  const h = G.size / 2; Object.assign(G.cam, { left: -h, right: h, top: h, bottom: -h }); G.cam.updateProjectionMatrix();
  for (const [yw, el] of VIEWS) {
    const d = fw.clone().applyAxisAngle(V(0, 1, 0), yw); d.y = 0; d.normalize(); d.multiplyScalar(Math.cos(el)); d.y = Math.sin(el);
    G.cam.position.copy(ctr).addScaledVector(d, 2); G.cam.lookAt(ctr); G.cam.updateMatrixWorld(true);
    const J = depthMap(G, scene, 'jaw'), B = depthMap(G, scene, 'body'); let n = 0; const eps = 0.006 / 4;
    const mask = new Uint8Array(J.length); for (let i = 0; i < J.length; i++) { if (J[i] < 1.5 && B[i] < J[i] - eps) { n++; mask[i] = 2; } else if (J[i] < 1.5) mask[i] = 1; else if (B[i] < 1.5) mask[i] = 3; }
    if (G.dbg) G.dbg.push(mask); res.push(n);
  }
  return res;
}
function calib(c, G) {
  if (G.base) return;
  const snap = Object.fromEntries(Object.entries(c.bones).map(([k, b]) => [k, [b.quaternion.clone(), b.position.clone()]])); const RR = c.R;
  c.reset(); c.root.updateMatrixWorld(true); G.base = occ(c, G);
  for (const [k, [qq, pp]] of Object.entries(snap)) { c.bones[k].quaternion.copy(qq); c.bones[k].position.copy(pp); } c.R = RR; c.root.updateMatrixWorld(true);
}
// pixels "a mais" que o repouso em que o corpo cobre a boca (0 = perfeito). -1 se nao ha como testar.
export function jawOcc(c) {
  const G = setup(c); if (!G || !R) return -1;
  // mede sempre com o personagem visivel (o plano pode te-lo escondido no quadro anterior, ex.: aparicoes com falha)
  const hid = []; for (let o = c.root; o; o = o.parent) if (!o.visible) { hid.push(o); o.visible = true; }
  try { calib(c, G); const o = occ(c, G); return Math.max(0, ...o.map((v, i) => v - G.base[i])); } finally { for (const o of hid) o.visible = false; }
}
export function jawDebug(c) { const G = setup(c); calib(c, G); G.dbg = []; const o = occ(c, G); const m = G.dbg; G.dbg = null; return { o, m: m.map(a => Array.from(a)), base: G.base, res: RES }; }
export function jawBase(c) { const G = setup(c); if (!G || !R) return null; calib(c, G); return G.base; }
// applyJaw(j): reposiciona a mandibula; headUp(a): levanta a cabeca a rad (acumulativo)
// Ordem: 1) mantem a boca e levanta a cabeca ate 0,3 rad (gesto natural de rugir/rir); 2) se nao bastar, fecha o necessario.
export function guardJaw(c, jaw, applyJaw, headUp) {
  const G = setup(c); if (!G || !R) return jaw;
  const ok = () => jawOcc(c) <= TOL_PX;
  if (ok()) return jaw;
  let lift = 0; while (lift < 0.3 - 1e-6) { headUp(0.05); lift += 0.05; if (ok()) return jaw; }
  let lo = 0, hi = jaw; applyJaw(0);
  if (!ok()) { for (let i = 0; i < 10 && !ok(); i++) headUp(0.05); }
  for (let i = 0; i < 6; i++) { const m = (lo + hi) / 2; applyJaw(m); if (ok()) lo = m; else hi = m; } applyJaw(lo); return lo;
}
