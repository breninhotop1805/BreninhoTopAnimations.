// EP15 remake — camera QA that does NOT depend on registered obstacles.
// lensCheck: a grid of rays from the camera against EVERY visible mesh (double-sided):
//   - first hit is a BACK face of a closed object  -> the camera is INSIDE it (hill, house, titan...)  -> LOG CAMERA_DENTRO_GEOM
//   - first hit closer than `near`                  -> something touching the lens                     -> LOG LENTE_TAPADA
//   - too many rays hit something within `fg`       -> a big blob covering the frame (tree, wall)      -> LOG PRIMEIRO_PLANO
// needCheck: points that MUST be on screen (titan eyes, the ball, a face) -> inside the safe area and not hidden -> LOG ALVO_FORA / LOG ALVO_TAPADO
import * as THREE from 'three';
const _rc = new THREE.Raycaster(), _d = new THREE.Vector3(), _p = new THREE.Vector3(), _n = new THREE.Vector3(), _m3 = new THREE.Matrix3();
function visibleChain(o) { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; }
let SKIP = () => false; export function setLensSkip(f) { SKIP = f; }
function targetsOf(s) {
  if (!s.userData.lensT) { const L = []; s.traverse(m => { if (!m.isMesh || m.isSprite || m.name === 'ceu' || m.userData.lensSkip || SKIP(m)) return; const mt = m.material; if (!mt || Array.isArray(mt)) { L.push(m); return; } if (mt.transparent && mt.opacity < 0.4) return; L.push(m); }); s.userData.lensT = L; }
  return s.userData.lensT; }
function ownerName(o) { for (let p = o; p; p = p.parent) if (p.name && !p.isMesh) return p.name; return o.name || '?'; }
export function lensCheck(t, s, cam, o = {}) { const log = o.log || console.log; cam.updateMatrixWorld(true); const cp = cam.getWorldPosition(_p.clone());
  const T = targetsOf(s).filter(m => visibleChain(m)).concat(o.extra || []); const sides = T.map(m => { const mt = m.material; if (!mt || Array.isArray(mt)) return null; const sd = mt.side; mt.side = THREE.DoubleSide; return sd; });
  let inside = 0, near = 0, fg = 0, tot = 0, insideName = '', nearName = '', fgName = ''; const cols = o.cols || 7, rows = o.rows || 11; const NEAR = o.near ?? 0.9, FG = o.fg ?? 4, FGMAX = o.fgMax ?? 0.42;
  try {
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const nx = -0.94 + 1.88 * i / (cols - 1), ny = -0.94 + 1.88 * j / (rows - 1); _d.set(nx, ny, 0.5).unproject(cam).sub(cp).normalize();
      _rc.set(cp, _d); _rc.near = 0; _rc.far = o.far || 400; _rc.layers.mask = cam.layers.mask; tot++;
      const hits = _rc.intersectObjects(T, false); const h = hits.find(x => !(x.object.userData.lensOk || o.ok?.has?.(ownerName(x.object)))); if (!h) continue; const gnd = hits[0].object.userData.ground;
      const sd = sides[T.indexOf(h.object)];
      if (!gnd && h.face && sd === THREE.FrontSide && !h.object.isSkinnedMesh && !h.object.isInstancedMesh && !h.object.userData.open) { _m3.getNormalMatrix(h.object.matrixWorld); _n.copy(h.face.normal).applyMatrix3(_m3).normalize(); if (_n.dot(_d) > 0.08) { inside++; insideName = ownerName(h.object) + '/' + (h.object.name || h.object.geometry?.type) + ' @' + h.point.toArray().map(v => v.toFixed(1)).join() + ' ' + (h.object.material.color?.getHexString?.() || '') + (h.object.material.map ? '+tex' : ''); } }
      if (h.distance < NEAR) { near++; nearName = ownerName(h.object); }
      if (h.distance < FG) { fg++; fgName = ownerName(h.object); } }
  } finally { T.forEach((m, k) => { if (sides[k] != null) m.material.side = sides[k]; }); }
  let n = 0; const ts = t.toFixed(2);
  if (inside >= (o.insideMin ?? 4)) { n++; log(`LOG CAMERA_DENTRO_GEOM t=${ts} ${insideName} (${inside} raios)`); }
  if (near >= (o.nearMin ?? 2)) { n++; log(`LOG LENTE_TAPADA t=${ts} ${nearName} (${near} raios)`); }
  if (fg / tot > FGMAX) { n++; log(`LOG PRIMEIRO_PLANO t=${ts} ${fgName} ${Math.round(100 * fg / tot)}% do quadro a <${FG}`); }
  return n; }
// need: [{ p: Vector3 | () => Vector3, name, own?: Object3D (hits on it don't count as occlusion), box?: [xmin,xmax,ymin,ymax] in NDC }]
export function needCheck(t, s, cam, need, o = {}) { const log = o.log || console.log; let n = 0; if (!need || !need.length) return 0; cam.updateMatrixWorld(true); const cp = cam.getWorldPosition(_p.clone());
  const T = targetsOf(s).filter(m => visibleChain(m)).concat(o.extra || []);
  for (const q of need) { const p = (typeof q.p === 'function' ? q.p() : q.p).clone(); const v = p.clone().project(cam); const b = q.box || [-0.86, 0.86, -0.42, 0.9];
    if (v.z > 1 || v.x < b[0] || v.x > b[1] || v.y < b[2] || v.y > b[3]) { n++; log(`LOG ALVO_FORA t=${t.toFixed(2)} ${q.name} ndc=${v.x.toFixed(2)},${v.y.toFixed(2)}`); continue; }
    if (q.noOcc) continue; const dist = p.distanceTo(cp); _rc.set(cp, p.clone().sub(cp).normalize()); _rc.near = 0; _rc.far = dist - (q.tol ?? 1.5); _rc.layers.mask = cam.layers.mask;
    const h = _rc.intersectObjects(T, false).find(x => { if (x.object.userData.lensOk) return false; if (q.own) { for (let p_ = x.object; p_; p_ = p_.parent) if (p_ === q.own) return false; } return true; });
    if (h) { n++; log(`LOG ALVO_TAPADO t=${t.toFixed(2)} ${q.name} por ${ownerName(h.object)}`); } }
  return n; }
// titans: capsules along the joints (raycasting a skinned 50k-tri mesh per ray is too slow) -> camera inside / touching a titan
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Vector3();
function segDist(p, a, b) { _q.copy(b).sub(a); const l2 = _q.lengthSq(); let u = l2 > 0 ? _a.copy(p).sub(a).dot(_q) / l2 : 0; u = Math.max(0, Math.min(1, u)); return _b.copy(a).addScaledVector(_q, u).distanceTo(p); }
export function titanLens(t, T, cam, o = {}) { const log = o.log || console.log; if (!T.root.parent || !T.root.visible) return 0; T.root.updateMatrixWorld(true); const B = T.B, sc = T.root.scale.x * (T.isRobot ? 1 : 1);
  const P = n => B[n].getWorldPosition(new THREE.Vector3()); const top = B.head.localToWorld(new THREE.Vector3(0, T.isRobot ? 0.25 : 2.6, 0));
  const S = T.isRobot ? [['root', 'torso', 7.5], ['torso', 'head', 6.5], ['uarmL', 'farmL', 2.6], ['farmL', 'handL', 2.6], ['uarmR', 'farmR', 2.6], ['farmR', 'handR', 2.6], ['thighL', 'shinL', 3.0], ['shinL', 'footL', 3.0], ['thighR', 'shinR', 3.0], ['shinR', 'footR', 3.0]]
    : [['hips', 'chest', 5.0], ['chest', 'neck', 4.4], ['uarmL', 'farmL', 1.9], ['farmL', 'handL', 1.5], ['uarmR', 'farmR', 1.9], ['farmR', 'handR', 1.5], ['thighL', 'shinL', 2.4], ['shinL', 'footL', 1.9], ['thighR', 'shinR', 2.4], ['shinR', 'footR', 1.9]];
  const cp = cam.getWorldPosition(new THREE.Vector3()); let best = 1e9, who = ''; const k = T.k ? 1 : 1;
  let hid = false; B.head.traverse(m => { if (m.isMesh && !m.visible) hid = true; });
  for (const [a, b, r] of S) { if (!B[a] || !B[b] || (hid && b === 'head')) continue; const d = segDist(cp, P(a), P(b)) - r * sc * (T.isRobot ? 1 : 1); if (d < best) { best = d; who = a; } }
  if (!hid) { const hc = P('head').lerp(top, 0.5); const d = hc.distanceTo(cp) - (T.isRobot ? 6.5 : 4.2) * sc; if (d < best) { best = d; who = 'cabeça'; } }
  if (best < (o.margin ?? 1.2)) { log(`LOG CAMERA_NO_TITA t=${t.toFixed(2)} ${T.name}:${who} folga=${best.toFixed(1)}`); return 1; } return 0; }
