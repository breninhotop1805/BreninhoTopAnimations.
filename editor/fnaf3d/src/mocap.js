// Mocap real (CMU, BVH) aplicado nos rigs bip_* (Michael, menino): retarget por orientacao de mundo.
// Para cada osso: qw = H · Wsrc(t) · Rfix, onde Wsrc e a rotacao de mundo do osso no BVH (repouso = identidade),
// Rfix leva a direcao de bind do alvo a direcao de repouso da fonte e H tira o rumo inicial (o clipe sempre "olha" +Z).
import * as THREE from 'three';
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
export function mocap(c, m, tc, { pos = V(), yaw = 0, inPlace = false, ref = 0, floor = 0.0, ground = true, w = 1, skip = {}, dir = null } = {}) {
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
    if (!c.has(tb) || skip[tb]) continue;
    const src = m.B[sb]; if (!src) continue;
    src.getWorldQuaternion(wq);
    const q = H.clone().multiply(wq).multiply(fx.R[tb]);
    if (w < 1) { const cur = c.chain(tb).multiply(c.R[tb] || new THREE.Quaternion()); q.copy(cur.slerp(q, w)); }
    c.orient(tb, q);
  }
  c.offset('bip_pelvis', V(0, (hp.y - m.hipH) * fx.s, 0));
  c.root.updateMatrixWorld(true);
  if (ground) {   // pe mais baixo no chao (corrige diferenca de proporcao)
    const fy = Math.min(c.wp('bip_foot_L').y, c.wp('bip_foot_R').y);
    if (c._footH === undefined) { c._footH = c.cp('bip_foot_L').y; }
    c.root.position.y += floor + c._footH - fy; c.root.updateMatrixWorld(true);
  }
  return { d, yaw: mocapYaw(m, tc) - y0 };
}
