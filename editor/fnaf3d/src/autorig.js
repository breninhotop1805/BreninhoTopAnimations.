// Auto-rig: transforma um modelo estatico (sem esqueleto) em SkinnedMesh com ossos bip_* nas articulacoes dadas.
// spec = { joints: {nome: [x,y,z]}, bones: [[osso, pai, juntaDe, juntaAte, opts?]], rigid: {osso: ['prefixo malha', ...]},
//          sigma: largura da mistura nas juntas (unidades do modelo), mech: true -> pecas mecanicas inteiras num osso so }
import * as THREE from 'three';
export function autoRig(gltf, spec) {
  const sc = gltf.scene; sc.updateMatrixWorld(true);
  const J = k => new THREE.Vector3(...spec.joints[k]);
  const group = new THREE.Group(); group.name = 'autorig';
  const bones = [], byName = {}, segs = [];
  for (const [n, par, a, b, o = {}] of spec.bones) {
    const bone = new THREE.Bone(); bone.name = n; const pa = J(a);
    if (par) { const pb = byName[par]; bone.position.copy(pa).sub(pb.userData.wpos); pb.add(bone); } else { bone.position.copy(pa); }
    bone.userData.wpos = pa; byName[n] = bone; bones.push(bone);
    if (!o.noAuto) segs.push({ i: bones.length - 1, a: pa, b: J(b) });
  }
  group.add(bones[0]); group.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones);
  const rigidOf = name => { for (const [bn, list] of Object.entries(spec.rigid || {})) if (list.some(p => name.startsWith(p))) return bones.indexOf(byName[bn]); return -1; };
  const tmp = new THREE.Vector3(), ab = new THREE.Vector3(), ap = new THREE.Vector3();
  const segDist = (p, s) => { ab.subVectors(s.b, s.a); ap.subVectors(p, s.a); const L = ab.lengthSq(); const t = L > 1e-9 ? THREE.MathUtils.clamp(ap.dot(ab) / L, 0, 1) : 0; return tmp.copy(s.a).addScaledVector(ab, t).distanceTo(p); };
  const sig = spec.sigma || 1;
  const meshes = []; sc.traverse(o => { if (o.isMesh) meshes.push(o); });
  for (const o of meshes) {
    const g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld);
    if (g.index === null) { /* ok */ }
    const P = g.attributes.position, n = P.count; const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    const rb = rigidOf(o.name);
    const v = new THREE.Vector3();
    const near = new Int32Array(n);
    for (let i = 0; i < n; i++) {
      if (rb >= 0) { si[i * 4] = rb; sw[i * 4] = 1; continue; }
      v.fromBufferAttribute(P, i); let d1 = 1e9, d2 = 1e9, b1 = 0, b2 = 0;
      for (const s of segs) { const d = segDist(v, s); if (d < d1) { d2 = d1; b2 = b1; d1 = d; b1 = s.i; } else if (d < d2) { d2 = d; b2 = s.i; } }
      near[i] = b1;
      const w2 = Math.max(0, 1 - (d2 - d1) / sig) * 0.5;
      si[i * 4] = b1; si[i * 4 + 1] = b2; sw[i * 4] = 1 - w2; sw[i * 4 + 1] = w2;
    }
    if (rb < 0 && spec.mech) {            // peca mecanica: se quase toda num osso, vai inteira (junta rigida, sem esticar)
      const cnt = {}; for (let i = 0; i < n; i++) cnt[near[i]] = (cnt[near[i]] || 0) + 1;
      const [best, c] = Object.entries(cnt).sort((x, y) => y[1] - x[1])[0];
      if (c / n >= (spec.mechFrac || 0.8)) for (let i = 0; i < n; i++) { si[i * 4] = +best; sw[i * 4] = 1; si[i * 4 + 1] = 0; sw[i * 4 + 1] = 0; }
    }
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    const sm = new THREE.SkinnedMesh(g, o.material); sm.name = o.name; group.add(sm); sm.bind(skeleton, new THREE.Matrix4());
  }
  return { scene: group, animations: [], bones: byName };
}
// renomeia ossos de rigs prontos (Puppet, Phantom Foxy) para o padrao bip_*
export function renameBones(sc, map) {
  sc.traverse(o => { if (o.isBone) { for (const [re, nn] of map) if (re.test(o.name)) { o.name = nn; break; } } });
}
