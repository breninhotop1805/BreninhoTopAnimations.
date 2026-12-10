// Props do video 3: telefone (base boa + fone novo encaixado + fio espiral procedural com fisica), cartaz de regras,
// cabecas reservas (clone do personagem recortado no pescoco), visao de animatronico.
import * as THREE from 'three';
import { loadGLB } from '../cast.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cl = x => Math.max(0, Math.min(1, x));

// ---------------- TELEFONE ----------------
// unidades da base: ~2,1 de largura -> escala S (metros). Fone (modelo vertical, conchas pra +z) deitado no gancho.
export async function phone(scene, S = 0.105) {
  const gb = await loadGLB('/assets/phone_base.glb'), gh = await loadGLB('/assets/phone_handset.glb');
  const root = new THREE.Group(); root.scale.setScalar(S); scene.add(root);
  const base = gb.scene; root.add(base);
  let oldH = null;
  base.traverse(o => { if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = true;
    if (o.name === 'Cube_0' || o.name === 'Cube001_0' || o.name === 'Cylinder_0' || /^Spiral/.test(o.name)) { if (o.name === 'Cube_0') oldH = o; o.visible = false; }   // fone bugado, linhas de "fala" e fio antigo
    if (o.material) { o.material = o.material.clone(); o.material.roughness = 0.42; o.material.metalness = 0.0; if (o.material.color) o.material.color.multiplyScalar(o.name === 'Cube011_0' ? 0.42 : 0.6); } });
  base.updateMatrixWorld(true);
  const cr = new THREE.Box3().setFromObject(oldH);   // root ainda sem matriz -> caixa ja em unidades da base
  const cradle = cr.getCenter(V()); cradle.y = cr.min.y + 0.02;
  // fone novo
  const hs = gh.scene; let body = null;
  hs.traverse(o => { if (!o.isMesh) return; o.castShadow = true;
    if (o.name === 'Cube001_0' || /^Spiral/.test(o.name)) o.visible = false; if (o.name === 'Cube_0') body = o;
    if (o.material) { o.material = o.material.clone(); o.material.roughness = 0.42; if (o.material.color) o.material.color.multiplyScalar(0.6); } });
  hs.updateMatrixWorld(true);
  const hb = new THREE.Box3().setFromObject(body); const hc = hb.getCenter(V()), hl = hb.max.y - hb.min.y;
  const k = 1.62 / hl;   // comprimento do fone = gancho
  const inner = new THREE.Group(); hs.position.copy(hc).multiplyScalar(-1); inner.add(hs); inner.scale.setScalar(k);
  // eixo longo (y) -> +x da base; conchas (+z) -> pra baixo (-y)
  inner.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, -1), V(1, 0, 0), V(0, -1, 0)));
  const piv = new THREE.Group(); piv.add(inner); root.add(piv);   // piv: pose do fone (unidades da base)
  const halfT = (hb.max.z - hb.min.z) * k * 0.5;
  const rest = cradle.clone().add(V(0, halfT, 0));
  piv.position.copy(rest);
  // ponta do fio no fone (bocal, lado -x) e na base (lateral esquerda)
  const jackH = V(-0.78, -halfT * 0.6, 0), jackB = V(-1.02, 0.3, cradle.z + 0.15);
  // fio espiral: tubo ao longo de uma helice em volta de uma curva com barriga (gravidade), recalculado por quadro
  const cordMat = new THREE.MeshStandardMaterial({ color: body.material.color, roughness: 0.4 });
  const cord = new THREE.Mesh(new THREE.BufferGeometry(), cordMat); cord.castShadow = true; root.add(cord);
  let prevMid = null;
  const cordUpd = (dt = 1 / 60) => {
    const a = piv.localToWorld(jackH.clone()).applyMatrix4(rInvLive()), b = jackB.clone();
    const L = a.distanceTo(b); const sag = Math.max(0.05, 1.2 - L) * 0.55 + 0.12;
    let mid = a.clone().lerp(b, 0.5); mid.y -= sag; mid.y = Math.max(mid.y, -0.35); mid.x = Math.min(mid.x, -1.15);
    if (prevMid) mid = prevMid.clone().lerp(mid, Math.min(1, dt * 14));   // inercia (o fio atrasa um pouco e balanca)
    prevMid = mid.clone();
    const n = 120, turns = Math.max(10, L * 20), r = 0.045; const pts = [];
    const cur = new THREE.QuadraticBezierCurve3(a, mid, b);
    for (let i = 0; i <= n; i++) { const u = i / n; const p = cur.getPoint(u), tg = cur.getTangent(u).normalize();
      const nx = V().crossVectors(tg, V(0, 1, 0)); if (nx.lengthSq() < 1e-4) nx.set(1, 0, 0); nx.normalize(); const ny = V().crossVectors(nx, tg).normalize();
      const ang = u * turns * Math.PI * 2, rr = r * cl(Math.min(u, 1 - u) * 12);
      const q = p.addScaledVector(nx, Math.cos(ang) * rr).addScaledVector(ny, Math.sin(ang) * rr); q.y = Math.max(q.y, 0.07); pts.push(q); }
    cord.geometry.dispose(); cord.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 3, 0.014, 6, false);
  };
  const rInvLive = () => { root.updateMatrixWorld(true); return root.matrixWorld.clone().invert(); };
  // estados: o = { pos (offset do repouso, unid. base), rot (Euler), ring (0..1) }
  const set = (o = {}) => { piv.position.copy(rest).add(o.pos || V()); piv.rotation.set(...(o.rot || [0, 0, 0])); root.updateMatrixWorld(true); cordUpd(o.dt); };
  set();
  return { root, piv, rest, set, S, cradle, halfT };
}

// tocando: o fone pula no gancho (trepida e assenta) — t em segundos desde o inicio do toque
export function ringPose(t) {
  const ph = (t % 1.0) / 1.0; const on = ph < 0.55 ? 1 : 0; const k = on * Math.abs(Math.sin(t * 52)) * 0.025;
  return { pos: V(0, k, 0), rot: [Math.sin(t * 61) * 0.025 * on, 0, Math.sin(t * 47) * 0.03 * on] };
}
// fone salta do gancho, gira e cai deitado na mesa ao lado, quica 2x e assenta (balistico + quiques amortecidos)
export function dropPose(t, land = V(-2.1, -0.55, 1.1), yaw = -0.5) {
  if (t <= 0) return { pos: V(), rot: [0, 0, 0] };
  const T1 = 0.46;
  if (t < T1) { const u = t / T1, e = u * u * (3 - 2 * u); const y = 1.35 * Math.sin(Math.PI * u) + land.y * u * u;
    return { pos: V(land.x * e, y, land.z * e), rot: [0.9 * Math.sin(Math.PI * u), yaw * e + 0.6 * Math.sin(Math.PI * u), 0.7 * Math.sin(Math.PI * u)] }; }
  const tt = t - T1; let y = 0; const bounces = [[0.0, 0.14, 0.22], [0.22, 0.05, 0.14], [0.36, 0.015, 0.08]];
  for (const [s, h, d] of bounces) if (tt >= s && tt < s + d) { const u = (tt - s) / d; y = 4 * h * u * (1 - u); }
  const settle = 1 - Math.exp(-tt * 7), wob = Math.exp(-tt * 5);
  return { pos: V(land.x - 0.1 * settle, land.y + y, land.z + 0.06 * settle), rot: [0.12 * wob * Math.sin(tt * 26), yaw + 0.08 * settle, 0.1 * wob * Math.sin(tt * 19 + 1)] };
}

// ---------------- CARTAZ "RULES FOR SAFETY" (canvas, fiel a referencia) ----------------
export function rulesPoster() {
  const cv = document.createElement('canvas'); cv.width = 768; cv.height = 994; const g = cv.getContext('2d');
  g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, 768, 994);
  const grd = g.createRadialGradient(384, 500, 200, 384, 500, 700); grd.addColorStop(0, 'rgba(0,0,0,0)'); grd.addColorStop(1, 'rgba(70,55,35,0.35)'); g.fillStyle = grd; g.fillRect(0, 0, 768, 994);
  g.textAlign = 'center'; g.font = 'bold 104px Georgia, "Times New Roman", serif';
  for (const [txt, y] of [['RULES FOR', 140], ['SAFETY', 250]]) { g.lineWidth = 10; g.strokeStyle = '#c65a5a'; g.strokeText(txt, 384, y); g.fillStyle = '#141010'; g.fillText(txt, 384, y); }
  g.textAlign = 'left'; g.font = '62px Georgia, "Times New Roman", serif'; g.fillStyle = '#141010';
  ['1.  Don’t run.', '2.  Don’t yell.', '3.  Don’t scream.', '4.  Don’t poop on floor.', '5.  Stay close to mom.', '6.  Don’t touch Freddy.', '7.  Don’t hit.', '8.  Leave before dark.']
    .forEach((s, i) => { g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillText(s, 74, 362 + i * 72); g.fillStyle = '#141010'; g.fillText(s, 70, 358 + i * 72); });
  g.fillStyle = '#4a4646'; g.font = '46px Georgia, serif'; g.fillText('thank you,', 470, 918); g.fillText('management', 440, 966);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const w = 0.62, h = w * 994 / 768;
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide });
  // papel com 2 segmentos (dobra leve) — pivo no topo (pode descolar/cair)
  const geo = new THREE.PlaneGeometry(w, h, 6, 8); geo.translate(0, -h / 2, 0);
  const paper = new THREE.Mesh(geo, mat); paper.castShadow = true; paper.receiveShadow = true;
  const g0 = new THREE.Group(); g0.add(paper);
  // estrelas penduradas (como no jogo)
  const starShape = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.035 : 0.085; i ? starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r) : starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const sg = new THREE.ExtrudeGeometry(starShape, { depth: 0.008, bevelEnabled: false }); const sm = new THREE.MeshStandardMaterial({ color: 0xc8ccd6, metalness: 0.7, roughness: 0.35 });
  const stars = []; for (const [x, y, s] of [[-0.42, -0.1, 1], [0.38, -0.55, 0.8], [0.45, 0.05, 0.6], [-0.36, -0.78, 0.7], [0.1, 0.12, 0.55]]) {
    const st = new THREE.Mesh(sg, sm); st.scale.setScalar(s); const hang = new THREE.Group(); hang.position.set(x, 0.25, 0.12); st.position.y = y - 0.25; hang.add(st);
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.0015, 0.0015, 0.25 - y), new THREE.MeshBasicMaterial({ color: 0x333333 })); str.position.y = (y - 0.25) / 2 + 0.0; hang.add(str); g0.add(hang); stars.push(hang); }
  const update = (t, fall = 0) => {
    stars.forEach((s, i) => { s.rotation.z = 0.06 * Math.sin(t * 1.3 + i * 1.7); s.children[0].rotation.y = t * 0.6 + i; });
    // queda: descola o canto direito, gira no prego esquerdo e despenca
    if (fall <= 0) { paper.position.set(0, 0, 0); paper.rotation.set(0, 0, 0); return; }
    const a = cl(fall / 0.35), b = cl((fall - 0.35) / 0.7);
    paper.rotation.set(0.25 * b, 0, -0.5 * a * (1 - b) - 0.35 * b); paper.position.set(-0.08 * a, -1.15 * b * b, 0.12 * b);
  };
  return { group: g0, paper, update, w, h };
}

// ---------------- CABECA RESERVA: clone do personagem, mostra so a cabeca (corta no pescoco) ----------------
export function headOnly(char, clipY) {
  const pl = new THREE.Plane(V(0, 1, 0), -clipY);
  char.root.traverse(o => { if (o.isMesh) { const ms = Array.isArray(o.material) ? o.material : [o.material]; o.material = ms.map(m => { const c = m.clone(); c.clippingPlanes = [pl]; c.clipShadows = true; return c; }); if (o.material.length === 1) o.material = o.material[0]; } });
  return pl;
}
