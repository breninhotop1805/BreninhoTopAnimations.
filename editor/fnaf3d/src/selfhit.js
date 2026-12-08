// REGRA RIGIDA: a boca (mandibula) nunca pode atravessar o proprio corpo.
// jawHit(c) mede quantos vertices da mandibula estao "dentro" do tronco/pescoco (atras da superficie,
// pela normal do vertice do corpo mais proximo), descontando o que ja estava assim na pose de repouso.
import * as THREE from 'three';
const V = () => new THREE.Vector3();
const JAW = /^bip_(jaw|endojaw|jawendo|lowerEndoJaw)$/;
const BODY = /^bip_(spine|chest|neck|pelvis|clavicle)/;
function setup(c) {
  if (c._sh) return c._sh;
  const key = new Map(Object.entries(c.bones).map(([k, b]) => [b, k]));
  const jaw = [], body = [];
  c.root.updateMatrixWorld(true);
  c.root.traverse(o => {
    if (!o.isMesh || !o.geometry || !o.geometry.attributes.position || o.visible === false) return;
    const P = o.geometry.attributes.position, N = o.geometry.attributes.normal; if (!N) return;
    if (o.isSkinnedMesh) {
      const si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight;
      for (let i = 0; i < P.count; i++) {
        let bi = 0, bw = -1; for (let j = 0; j < 4; j++) { const w = sw.getComponent(i, j); if (w > bw) { bw = w; bi = si.getComponent(i, j); } }
        const bone = o.skeleton.bones[bi]; const k = key.get(bone) || ''; const e = { o, i, bone, bi };
        if (JAW.test(k)) jaw.push(e); else if (BODY.test(k)) body.push(e);
      }
    } else {
      let k = ''; for (let p = o.parent; p; p = p.parent) if (key.has(p)) { k = key.get(p); break; }
      const tgt = JAW.test(k) ? jaw : BODY.test(k) ? body : null; if (!tgt) return;
      for (let i = 0; i < P.count; i++) tgt.push({ o, i, bone: null });
    }
  });
  const thin = (l, n) => { const s = Math.max(1, Math.floor(l.length / n)); return l.filter((_, i) => i % s === 0); };
  c._sh = { jaw: thin(jaw, 400), body: thin(body, 2500), base: null };
  return c._sh;
}
const m4 = new THREE.Matrix4(), m3 = new THREE.Matrix3();
function nrm(e) {
  const n = V().fromBufferAttribute(e.o.geometry.attributes.normal, e.i);
  if (e.bone) { m4.multiplyMatrices(e.bone.matrixWorld, e.o.skeleton.boneInverses[e.bi]); m3.getNormalMatrix(m4); }
  else m3.getNormalMatrix(e.o.matrixWorld);
  return n.applyMatrix3(m3).normalize();
}
const pos = e => (e.o.isSkinnedMesh ? e.o.getVertexPosition(e.i, V()) : V().fromBufferAttribute(e.o.geometry.attributes.position, e.i)).applyMatrix4(e.o.matrixWorld);
function inside(S, depth) {
  const bp = S.body.map(pos), bn = S.body.map(nrm); const out = new Set();
  S.jaw.forEach((e, j) => { const p = pos(e); let bd = 1e9, bk = -1;
    for (let k = 0; k < bp.length; k++) { const d = p.distanceToSquared(bp[k]); if (d < bd) { bd = d; bk = k; } }
    if (bk >= 0 && Math.sqrt(bd) < 0.12 && p.clone().sub(bp[bk]).dot(bn[bk]) < -depth) out.add(j); });
  return out;
}
// jawHit(c, reposeClosed): c ja posado. reposeClosed() deve posar IGUAL mas com jaw=0 (base).
// Retorna { n } = vertices da boca que entraram no corpo por causa da abertura da boca.
export function jawHit(c, reposeClosed, depth = 0.015) {
  const S = setup(c); if (!S.jaw.length || !S.body.length) return { n: 0, ok: true };
  c.root.updateMatrixWorld(true); const now = inside(S, depth);
  if (!now.size) return { n: 0, ok: true };
  const snap = Object.fromEntries(Object.entries(c.bones).map(([k, b]) => [k, b.quaternion.clone()]));
  reposeClosed(); c.root.updateMatrixWorld(true); const base = inside(S, depth * 0.5);
  for (const [k, q] of Object.entries(snap)) c.bones[k].quaternion.copy(q); c.root.updateMatrixWorld(true);
  let n = 0; for (const j of now) if (!base.has(j)) n++;
  return { n, ok: n < 3 };
}

// ---------- GUARDA (usada dentro de pose): a ponta da boca nunca entra no peito ----------
// Pontas = vertices da mandibula mais distantes do pivo. Corpo = vertices do tronco (sem pescoco) perto da boca.
const BODY_G = /^bip_(spine|chest|pelvis|clavicle)/;
function gsetup(c) {
  if (c._g !== undefined) return c._g;
  const S = setup(c); const jb = c.bones['bip_jaw'];
  if (!jb || !S.jaw.length) return (c._g = null);
  c.root.updateMatrixWorld(true);
  const piv = jb.getWorldPosition(V());
  const tips = S.jaw.map(e => ({ e, d: pos(e).distanceTo(piv) })).sort((a, b) => b.d - a.d).slice(0, 16).map(x => x.e);
  const tc = tips.map(pos).reduce((a, p) => a.add(p), V()).multiplyScalar(1 / tips.length);
  // corpo: todos os vertices do tronco (nao amostrados) a ate 0.9 m da ponta na pose de repouso
  const key = new Map(Object.entries(c.bones).map(([k, b]) => [b, k])); const body = [];
  c.root.traverse(o => {
    if (!o.isMesh || !o.geometry || !o.geometry.attributes.normal || o.visible === false) return;
    const P = o.geometry.attributes.position;
    if (o.isSkinnedMesh) { const si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight;
      for (let i = 0; i < P.count; i++) { let bi = 0, bw = -1; for (let j = 0; j < 4; j++) { const w = sw.getComponent(i, j); if (w > bw) { bw = w; bi = si.getComponent(i, j); } }
        const bone = o.skeleton.bones[bi]; if (!BODY_G.test(key.get(bone) || '')) continue; const e = { o, i, bone, bi }; if (pos(e).distanceTo(tc) < 0.9) body.push(e); } }
    else { let k = ''; for (let p = o.parent; p; p = p.parent) if (key.has(p)) { k = key.get(p); break; } if (!BODY_G.test(k)) return;
      for (let i = 0; i < P.count; i++) { const e = { o, i, bone: null }; if (pos(e).distanceTo(tc) < 0.9) body.push(e); } }
  });
  const step = Math.max(1, Math.floor(body.length / 3000));
  return (c._g = body.length ? { tips, body: body.filter((_, i) => i % step === 0) } : null);
}
// menor "folga" (m) entre as pontas da boca e a superficie do tronco; negativo = dentro do corpo
export function jawClearance(c) {
  const G = gsetup(c); if (!G) return 1;
  c.root.updateMatrixWorld(true);
  const bp = G.body.map(pos); let worst = 1;
  for (const e of G.tips) { const p = pos(e); let bd = 1e9, bk = -1;
    for (let k = 0; k < bp.length; k++) { const d = p.distanceToSquared(bp[k]); if (d < bd) { bd = d; bk = k; } }
    if (bk < 0) continue; const dist = Math.sqrt(bd); const sgn = p.clone().sub(bp[bk]).dot(nrm(G.body[bk])) < 0 ? -1 : 1;
    worst = Math.min(worst, sgn * dist); }
  return worst;
}
export const JAW_MARGIN = 0.035;   // folga minima (3,5 cm) entre a boca e o peito
// applyJaw(j) reposiciona a mandibula com abertura j; headUp(a) levanta a cabeca a rad (acumulativo)
export function guardJaw(c, jaw, applyJaw, headUp) {
  if (!gsetup(c)) return jaw;
  if (jawClearance(c) >= JAW_MARGIN) return jaw;
  let lo = 0, hi = jaw;                                     // 1) fecha a boca o necessario
  applyJaw(0); if (jawClearance(c) >= JAW_MARGIN) { for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; applyJaw(m); if (jawClearance(c) >= JAW_MARGIN) lo = m; else hi = m; } applyJaw(lo); return lo; }
  applyJaw(jaw); for (let i = 0; i < 10 && jawClearance(c) < JAW_MARGIN; i++) headUp(0.06);   // 2) mesmo fechada encosta: levanta a cabeca e mantem a boca
  if (jawClearance(c) < JAW_MARGIN) { applyJaw(0); for (let i = 0; i < 10 && jawClearance(c) < JAW_MARGIN; i++) headUp(0.06); return 0; }
  return jaw;
}
