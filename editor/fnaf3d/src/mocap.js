// Mocap real (CMU, BVH) aplicado nos rigs bip_* (Michael, menino): retarget por orientacao de mundo.
// Para cada osso: qw = H · Wsrc(t) · Rfix, onde Wsrc e a rotacao de mundo do osso no BVH (repouso = identidade),
// Rfix leva a direcao de bind do alvo a direcao de repouso da fonte e H tira o rumo inicial (o clipe sempre "olha" +Z).
import * as THREE from 'three';
import { guardJaw } from './selfhit.js';
import { life } from './anim.js';
import { BVHLoader } from 'three/addons/loaders/BVHLoader.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const MAP = [   // alvo, fonte, [filho do alvo p/ direcao, filho da fonte] (null = sem correcao de repouso)
  ['bip_pelvis', 'Hips', null],
  ['bip_spine_0', 'LowerBack', null],
  ['bip_spine', 'Spine', null],
  ['bip_spine_2', 'Spine1', null],
  ['bip_neck', 'Neck1', null],
  ['bip_head', 'Head', null],
  ['bip_collar_L', 'LeftShoulder', ['bip_upperarm_L', 'LeftArm']],
  ['bip_upperarm_L', 'LeftArm', ['bip_lowerarm_L', 'LeftForeArm']],
  ['bip_lowerarm_L', 'LeftForeArm', ['bip_hand_L', 'LeftHand']],
  ['bip_hand_L', 'LeftHand', ['bip_middle_0_L', 'LeftFingerBase']],
  ['bip_collar_R', 'RightShoulder', ['bip_upperarm_R', 'RightArm']],
  ['bip_upperarm_R', 'RightArm', ['bip_lowerarm_R', 'RightForeArm']],
  ['bip_lowerarm_R', 'RightForeArm', ['bip_hand_R', 'RightHand']],
  ['bip_hand_R', 'RightHand', ['bip_middle_0_R', 'RightFingerBase']],
  ['bip_hip_L', 'LeftUpLeg', ['bip_knee_L', 'LeftLeg']],
  ['bip_knee_L', 'LeftLeg', ['bip_foot_L', 'LeftFoot']],
  ['bip_foot_L', 'LeftFoot', ['bip_toe_L', 'LeftToeBase']],
  ['bip_hip_R', 'RightUpLeg', ['bip_knee_R', 'RightLeg']],
  ['bip_knee_R', 'RightLeg', ['bip_foot_R', 'RightFoot']],
  ['bip_foot_R', 'RightFoot', ['bip_toe_R', 'RightToeBase']],
];

export async function loadMocap(names, base = 'assets/mocap/') {
  const out = {}; const ld = new BVHLoader();
  await Promise.all(names.map(async n => {
    const txt = await (await fetch(base + n + '.bvh')).text();
    const r = ld.parse(txt); const root = new THREE.Group(); root.add(r.skeleton.bones[0]);
    const mixer = new THREE.AnimationMixer(root); const act = mixer.clipAction(r.clip); act.play();
    const B = {}; for (const b of r.skeleton.bones) B[b.name] = b;
    // repouso (rotacoes zeradas): posicoes de mundo
    const save = r.skeleton.bones.map(b => [b.quaternion.clone(), b.position.clone()]);
    r.skeleton.bones.forEach(b => b.quaternion.identity()); root.updateMatrixWorld(true);
    const rest = {}; for (const k in B) rest[k] = B[k].getWorldPosition(V());
    r.skeleton.bones.forEach((b, i) => { b.quaternion.copy(save[i][0]); b.position.copy(save[i][1]); });
    const legLen = rest.LeftUpLeg.distanceTo(rest.LeftLeg) + rest.LeftLeg.distanceTo(rest.LeftFoot);
    const hipH = rest.Hips.y - Math.min(rest.LeftToeBase.y, rest.LeftFoot.y);
    const m = { name: n, root, mixer, act, B, rest, legLen, hipH, dur: r.clip.duration, cache: new Map() };
    m.sample = t => { t = Math.max(0, Math.min(m.dur - 1e-3, t)); mixer.setTime(t); root.updateMatrixWorld(true); };
    m.sample(0); const h0 = B.Hips.getWorldPosition(V());
    const fw = V(0, 0, 1).applyQuaternion(B.Hips.getWorldQuaternion(new THREE.Quaternion())); m.yaw0 = Math.atan2(fw.x, fw.z); m.p0 = h0;
    out[n] = m;
  }));
  return out;
}

// heading do quadril (rad) no tempo t do clipe
export function mocapYaw(m, t) { m.sample(t); const f = V(0, 0, 1).applyQuaternion(m.B.Hips.getWorldQuaternion(new THREE.Quaternion())); return Math.atan2(f.x, f.z); }

// aplica o clipe m no personagem c no tempo de clipe tc.
// pos/yaw: onde o clipe "comeca" (o quadril do 1o quadro cai em pos, olhando yaw); inPlace: ignora deslocamento horizontal;
// floor: forca o pe mais baixo a encostar em y = floor (sem afundar); w: peso (0..1) por cima da pose atual
// vertices da malha presos aos pes/dedos (sola real), amostrados uma vez por personagem
function footVerts(c) {
  if (c._fv) return c._fv;
  const feet = new Set(); for (const n of ['bip_foot_L', 'bip_foot_R']) if (c.has(n)) c.bones[n].traverse(b => feet.add(b));
  const out = [];
  c.root.traverse(o => { if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
    if (!o.isSkinnedMesh || !o.geometry.attributes.skinIndex) { let p = o.parent; while (p && !feet.has(p)) p = p.parent; if (!p) return;
      const n = o.geometry.attributes.position.count, st = Math.max(1, Math.floor(n / 200)); for (let k = 0; k < n; k += st) out.push([o, k]); return; } const si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight, P = o.geometry.attributes.position;
    const idx = []; for (let i = 0; i < P.count; i++) { let bi = 0, bw = -1; for (let j = 0; j < 4; j++) { const w = sw.getComponent(i, j); if (w > bw) { bw = w; bi = si.getComponent(i, j); } } if (feet.has(o.skeleton.bones[bi])) idx.push(i); }
    const st = Math.max(1, Math.floor(idx.length / 400)); for (let k = 0; k < idx.length; k += st) out.push([o, idx[k]]); });
  return (c._fv = out);
}
// sola real (vertices dos pes) encostada em y = floor; a raiz fica NO chao e quem sobe/desce e a bacia
export function groundLift(c, floor = 0) {
  c.root.position.y = floor; c.root.updateMatrixWorld(true);
  const FV = footVerts(c); let fy = Infinity; const v = V();
  for (const [o, i] of FV) { (o.isSkinnedMesh ? o.getVertexPosition(i, v) : v.fromBufferAttribute(o.geometry.attributes.position, i)).applyMatrix4(o.matrixWorld); if (v.y < fy) fy = v.y; }
  if (fy === Infinity) return;
  const b = c.bones['bip_pelvis']; b.parent.updateWorldMatrix(true, false); const inv = new THREE.Matrix4().copy(b.parent.matrixWorld).invert();
  b.position.add(V(0, floor + 0.006 - fy, 0).applyMatrix4(inv).sub(V().applyMatrix4(inv))); c.root.updateMatrixWorld(true);
}
// tenis (Crying Child): o pe segue a canela no ar e assenta plano quando chega perto do chao; o bico aponta pra onde o joelho aponta
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
export function flatFeet(c, floor = 0) {
  const FV = footVerts(c), v = V();
  for (const s of ['L', 'R']) { const b = c.bones['bip_foot_' + s]; if (!b || !b.userData.shoeUp) continue;
    let fy = Infinity; for (const [o, i] of FV) { let p = o; while (p && p !== b) p = p.parent; if (!p) continue; (o.isSkinnedMesh ? o.getVertexPosition(i, v) : v.fromBufferAttribute(o.geometry.attributes.position, i)).applyMatrix4(o.matrixWorld); if (v.y < fy) fy = v.y; }
    const h = fy === Infinity ? 0 : fy - floor; const w = 1 - Math.min(1, Math.max(0, (h - 0.015) / 0.09)); const ws = w * w * (3 - 2 * w);
    b.getWorldQuaternion(_q1); const upW = b.userData.shoeUp.clone().applyQuaternion(_q1), fwW = b.userData.shoeFw.clone().applyQuaternion(_q1);
    const tgtFw = V(fwW.x, 0, fwW.z); if (tgtFw.lengthSq() < 1e-6) continue; tgtFw.normalize();
    // alvo: sola horizontal, bico na direcao horizontal atual
    const m = new THREE.Matrix4().makeBasis(V().crossVectors(V(0, 1, 0), tgtFw), V(0, 1, 0), tgtFw), qT = new THREE.Quaternion().setFromRotationMatrix(m);
    const m0 = new THREE.Matrix4().makeBasis(V().crossVectors(upW, fwW).normalize(), upW, fwW), qC = new THREE.Quaternion().setFromRotationMatrix(m0);
    const d = qT.multiply(qC.invert()); const id = new THREE.Quaternion(); id.slerp(d, ws * 0.92 + 0.08);
    const nw = id.multiply(_q1); b.parent.getWorldQuaternion(_q2); b.quaternion.copy(_q2.invert().multiply(nw)); b.updateMatrixWorld(true); }
}
// quanto a cabeca precisa subir (guarda da mandibula) ao longo de [tc0, tc1]: envelope maximo suavizado e cacheado,
// aplicado como headUp continuo -> a cabeca sobe/desce macia em vez de 'pular' quadro a quadro
function autoLift(c, m, tc, opts, [a, b]) {
  const key = m.name + '|' + a + '|' + b; c._la = c._la || {}; let T = c._la[key];
  if (!T) { const dt = 0.04, raw = [];
    for (let x = a; x <= b + 1e-6; x += dt) { c.reset(); c._lift = 0; mocap(c, m, x, Object.assign({}, opts, { liftAuto: null })); raw.push(c._lift); }
    const W = 7, env = raw.map((_, i) => Math.max(...raw.slice(Math.max(0, i - W), i + W + 1)));
    const sm = env.map((_, i) => { let s = 0, n = 0; for (let j = Math.max(0, i - W); j <= Math.min(env.length - 1, i + W); j++) { s += env[j]; n++; } return s / n; });
    T = c._la[key] = { a, dt, v: sm.map(v => v * 1.25 + 0.03 * Math.min(1, v / 0.05)) }; c.reset(); }
  const r = Math.min(Math.max((tc - T.a) / T.dt, 0), T.v.length - 1), i = Math.floor(r), f = r - i;
  return T.v[i] * (1 - f) + T.v[Math.min(i + 1, T.v.length - 1)] * f;
}
export function mocap(c, m, tc, { pos = V(), yaw = 0, inPlace = false, ref = 0, floor = 0.0, ground = true, w = 1, skip = {}, dir = null, headUp = 0, liftAuto = null, st = null, lt = null } = {}) {
  if (liftAuto) headUp += autoLift(c, m, tc, arguments[3], liftAuto);
  if (!c._mo) c._mo = new Map();
  let fx = c._mo.get(m.name);
  if (!fx) {   // Rfix por osso (alvo -> fonte), escala
    fx = { R: {}, s: c.legLen / m.legLen };
    for (const [tb, sb, d] of MAP) {
      if (!c.has(tb)) continue;
      if (d && c.has(d[0])) { const a = c.cp(d[0]).sub(c.cp(tb)).normalize(), b = m.rest[d[1]].clone().sub(m.rest[sb]).normalize(); fx.R[tb] = new THREE.Quaternion().setFromUnitVectors(a, b); }
      else if (d && tb.startsWith('bip_hand') && c.has(tb)) { const lo = tb.replace('hand', 'lowerarm'); const a = c.cp(tb).sub(c.cp(lo)).normalize(), b = m.rest[sb].clone().sub(m.rest[sb.replace('Hand', 'ForeArm')]).normalize(); fx.R[tb] = new THREE.Quaternion().setFromUnitVectors(a, b); }
      else fx.R[tb] = new THREE.Quaternion();
    }
    c._mo.set(m.name, fx);
  }
  // rumo de referencia: o do quadril no tempo ref
  let y0 = mocapYaw(m, ref);
  if (dir) {   // gira para a caminhada entre dir[0] e dir[1] seguir +Z do personagem
    m.sample(dir[0]); const a0 = m.B.Hips.getWorldPosition(V()); m.sample(dir[1]); const a1 = m.B.Hips.getWorldPosition(V());
    const dv = a1.sub(a0).applyAxisAngle(V(0, 1, 0), -y0); y0 += Math.atan2(dv.x, dv.z); }
  m.sample(ref); const p0 = m.B.Hips.getWorldPosition(V());
  m.sample(tc);
  const H = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -y0);
  const hp = m.B.Hips.getWorldPosition(V());
  const d = hp.clone().sub(p0).applyQuaternion(H).multiplyScalar(fx.s);
  c.root.position.copy(pos); c.root.rotation.set(0, yaw, 0);
  if (!inPlace) c.root.position.add(V(d.x, 0, d.z).applyAxisAngle(V(0, 1, 0), yaw));
  const wq = new THREE.Quaternion();
  for (const [tb, sb] of MAP) {
    if (!c.has(tb) || skip[tb] || (c.flatFeet && /^bip_(foot|toe)_/.test(tb))) continue;
    const src = m.B[sb]; if (!src) continue;
    src.getWorldQuaternion(wq);
    const q = H.clone().multiply(wq).multiply(fx.R[tb]);
    if (w < 1) { const cur = c.chain(tb).multiply(c.R[tb] || new THREE.Quaternion()); q.copy(cur.slerp(q, w)); }
    c.orient(tb, q);
  }
  if (headUp) for (const n of ['bip_neck', 'bip_head']) if (c.has(n)) { c.R[n] = (c.R[n] || new THREE.Quaternion()).clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -headUp)); c.apply(n); }   // cabeca mais erguida (Nightmares: mandibula longe do peito, sem 'pulos' do guarda)
  c.offset('bip_pelvis', V(0, (hp.y - m.hipH) * fx.s, 0));
  c.root.updateMatrixWorld(true);
  if (ground) {   // ponto mais baixo (pe OU dedos) na altura de repouso dele (corrige proporcao e dedo dobrado pra baixo)
    groundLift(c, pos.y + floor);
    if (c.flatFeet) { flatFeet(c, pos.y + floor); groundLift(c, pos.y + floor); }
  }
  // REGRA RIGIDA: a mandibula nunca entra no peito (Nightmares de cabeca baixa): levanta a cabeca o necessario
  if (c.has('bip_jaw')) for (let k = 0; k < 2; k++) guardJaw(c, 0, () => {}, a => { c._lift = (c._lift || 0) + a; for (const n of ['bip_neck', 'bip_head']) { if (!c.has(n)) continue; const q0 = c.R[n] ? c.R[n].clone() : new THREE.Quaternion(); c.R[n] = q0.multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -a)); c.apply(n); } c.root.updateMatrixWorld(true); });
  // VIDA por cima do mocap (humanos): piscar, olhos, boca, dedos — o menino triste por padrao (palpebra meio baixa, cantos caidos)
  if (st !== false && (c.name === 'cchild' || c.name === 'mafton')) life(c, lt ?? tc * 1.0 + 3.7, Object.assign(c.name === 'cchild' ? { lid: 0.22, brow: -0.5, frown: 0.7, hands: { L: { curl: 0.45 }, R: { curl: 0.45 } } } : { lid: 0.08, brow: -0.15, hands: { L: { curl: 0.35 }, R: { curl: 0.35 } } }, st || {}));
  return { d, yaw: mocapYaw(m, tc) - y0 };
}
