// Rig de personagem (modelos estilo SFM, ossos bip_*): normaliza escala/frente, rotacoes no "espaco do personagem"
// (frente +Z, cima +Y, X lateral), IK de 2 ossos para as pernas, olhar, mandibula, palpebras, dedos.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Q = () => new THREE.Quaternion();
export const qAxis = (ax, a) => new THREE.Quaternion().setFromAxisAngle(ax.clone().normalize(), a);
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);

export function shortName(n) { return n.replace(/_(toy)?(freddy|bonnie|chica|foxy)(\.)?qc_skeleton(_\d+)?$/i, '').replace(/_\d+$/, ''); }

// rotacao que leva o referencial (d0, p0) ao (d1, p1): d = direcao principal, p = direcao secundaria (sem twist arbitrario)
export function qFrame(d0, p0, d1, p1) {
  const a = basis(d0, p0), b = basis(d1, p1);
  return new THREE.Quaternion().setFromRotationMatrix(b.multiply(a.transpose()));
}
function basis(d, p) {
  const x = d.clone().normalize(); const z = V().crossVectors(x, p).normalize(); const y = V().crossVectors(z, x).normalize();
  return new THREE.Matrix4().makeBasis(x, y, z);
}

export class Char {
  constructor(gltf, { name, height, faceFix = 0, tint = null, props = false, forward = null, rigid = false }) {
    this.rigid = rigid;
    this.name = name; this.root = new THREE.Group(); this.root.name = name;
    this.inner = new THREE.Group(); this.root.add(this.inner); this.inner.add(gltf.scene);
    const sc = gltf.scene;
    this.props = [];
    sc.traverse(o => {
      if (o.isMesh && !o.isSkinnedMesh && !rigid) { this.props.push(o); o.visible = props; }   // objetos soltos (ex.: guitarra do Bonnie): escondidos por padrao
      if (o.isMesh) {
        o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of ms) { if (m.map) m.map.anisotropy = 8; m.envMapIntensity = 0.55; if (tint && m.color) m.color.multiply(tint); }
      }
    });
    this.bones = {}; sc.traverse(b => { if (b.isBone) { const k = shortName(b.name); if (!this.bones[k]) this.bones[k] = b; } });
    // escala e frente
    this.root.updateMatrixWorld(true);
    const box = this.skinBox(sc); const h = box.max.y - box.min.y;
    const s = height / h; this.inner.scale.setScalar(s);
    this.root.updateMatrixWorld(true);
    let f;
    if (forward) { f = forward.clone().transformDirection(sc.matrixWorld); f.y = 0; f.normalize(); }
    else { const hp = this.wp('bip_head'), e1 = this.wp(this.has('bip_eye_L') ? 'bip_eye_L' : 'bip_eye_ALL'), e2 = this.wp(this.has('bip_eye_R') ? 'bip_eye_R' : 'bip_eye_ALL');
      f = e1.clone().add(e2).multiplyScalar(0.5).sub(hp); f.y = 0; f.normalize(); }
    const yaw = Math.atan2(f.x, f.z) + faceFix; this.inner.rotation.y = -yaw;
    this.root.updateMatrixWorld(true);
    const box2 = this.skinBox(sc); this.inner.position.y -= box2.min.y;
    this.inner.position.x -= (box2.min.x + box2.max.x) / 2 * 0; this.root.updateMatrixWorld(true);
    // bind: rotacoes locais, rotacao de mundo (espaco do personagem) e posicoes
    this.bind = {};
    const rq = Q(); this.root.getWorldQuaternion(rq); const rqi = rq.clone().invert();
    for (const [k, b] of Object.entries(this.bones)) {
      const w = Q(); b.getWorldQuaternion(w); w.premultiply(rqi);
      const pw = Q(); if (b.parent) { b.parent.getWorldQuaternion(pw); pw.premultiply(rqi); }
      this.bind[k] = { q: b.quaternion.clone(), p: b.position.clone(), W: w, P: pw, Pi: pw.clone().invert(), pos: this.root.worldToLocal(b.getWorldPosition(V())) };
    }
    this.R = {};                    // rotacoes aplicadas (espaco do personagem), por osso
    this.height = height;
    this.legLen = this.has('bip_hip_L') && this.has('bip_foot_L') ? this.cp('bip_hip_L').distanceTo(this.cp('bip_knee_L')) + this.cp('bip_knee_L').distanceTo(this.cp('bip_foot_L')) : 1;
  }
  skinBox(sc) { const b = new THREE.Box3(); sc.traverse(o => { if (o.isSkinnedMesh || (this.rigid && o.isMesh && o.visible)) b.expandByObject(o); }); return b; }
  showProps(v = true) { this.props.forEach(o => o.visible = v); }
  has(n) { return !!this.bones[n]; }
  wp(n) { return this.bones[n].getWorldPosition(V()); }
  cp(n) { return this.bind[n].pos.clone(); }                              // posicao de bind no espaco do personagem
  cur(n) { this.root.updateMatrixWorld(true); return this.root.worldToLocal(this.bones[n].getWorldPosition(V())); }
  reset() { for (const [k, b] of Object.entries(this.bones)) { b.quaternion.copy(this.bind[k].q); b.position.copy(this.bind[k].p); } this.R = {}; }
  // desloca o osso (vetor no espaco do personagem, em metros) - sobrancelhas, palpebras deslizantes
  offset(n, d) {
    const b = this.bones[n]; if (!b) return; b.position.copy(this.bind[n].p);
    const wq = Q(); this.root.getWorldQuaternion(wq); const wd = d.clone().applyQuaternion(wq);
    b.parent.updateWorldMatrix(true, false); const inv = new THREE.Matrix4().copy(b.parent.matrixWorld).invert();
    const o = V().applyMatrix4(inv); b.position.add(wd.applyMatrix4(inv).sub(o));
  }
  // acumula rotacao (espaco do personagem, relativa ao referencial do pai) no osso
  add(n, q) { if (!this.bones[n]) return; this.R[n] = this.R[n] ? q.clone().multiply(this.R[n]) : q.clone(); this.apply(n); }
  set(n, q) { if (!this.bones[n]) return; this.R[n] = q.clone(); this.apply(n); }
  apply(n) { const B = this.bind[n]; this.bones[n].quaternion.copy(B.Pi).multiply(this.R[n]).multiply(B.P).multiply(B.q); }
  chain(n) {                        // produto das rotacoes dos ancestrais (de cima pra baixo), espaco do personagem
    const list = []; let b = this.bones[n].parent;
    while (b && b.isBone) { const k = shortName(b.name); if (this.R[k]) list.push(this.R[k]); b = b.parent; }
    const q = Q(); for (let i = list.length - 1; i >= 0; i--) q.multiply(list[i]); return q;
  }
  // faz o osso apontar (no espaco do personagem) para dir, com polo pole; dirBind/poleBind = vetores de bind correspondentes
  aim(n, dirBind, poleBind, dir, pole) {
    const qw = qFrame(dirBind, poleBind, dir, pole);         // rotacao de mundo desejada (em relacao ao bind)
    const c = this.chain(n).invert(); this.set(n, c.multiply(qw));
  }
  // orientacao de mundo desejada (relativa ao bind) -> local
  orient(n, qw) { const c = this.chain(n).invert(); this.set(n, c.multiply(qw)); }
  dirBind(a, b) { return this.cp(b).sub(this.cp(a)).normalize(); }
}
