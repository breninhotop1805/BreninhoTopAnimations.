// EP09 "Os monstros" — rigged MONSTERS (not pets): smooth Roblox-toy plastic, sculpted shapes (lathe pear bodies, ellipsoid heads,
// TAPERED curved horns, 3-fingered clawed hands, toothy mouths), real joints (hip, spine, neck, shoulders, elbows, wrists, hips),
// expressive eyes (iris + pupil + highlight + eyelid shells that blink / squint / go angry or sad), mouth that opens (fangs + tongue),
// smile / frown arcs, purple tears. One builder, five characters:
//   GORVO (purple, 3 eyes, curled horns, tail)   BLUB (neighbour's: huge green ball, stuck in doors)
//   RICO  (bully's: orange, spikes, shades, gold chain, cash)   FESTO (mayor's: blue fluffy, party hat, bow tie)
//   CHEFE (boss: huge, black suit, red tie, GOLD WATCH, big horns, glowing yellow eyes)
// Root pivot = between the feet on the ground, facing +z. g.pose({...}) every frame (absolute, from rest).
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, k) => a + (b - a) * k;
export const plast = (col, o = {}) => new THREE.MeshPhysicalMaterial({ color: col, roughness: o.rough ?? 0.45, clearcoat: o.cc ?? 0.45, clearcoatRoughness: 0.3, metalness: o.metal ?? 0, emissive: o.em || '#000000', emissiveIntensity: o.ei ?? 1, transparent: !!o.op, opacity: o.op ?? 1, side: o.side || THREE.FrontSide });
const M = (p, geo, m, x = 0, y = 0, z = 0) => { const me = new THREE.Mesh(geo, typeof m === 'string' ? plast(m) : m); me.position.set(x, y, z); me.castShadow = me.receiveShadow = true; p.add(me); return me; };
const G = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
// tube whose radius tapers from r0 (start) to r1 (tip) along a curve (horns, tails, claws, spikes)
export function taperTube(curve, r0, r1, seg = 24, rad = 12, tipCap = true) { const geo = new THREE.TubeGeometry(curve, seg, 1, rad, false); const pos = geo.attributes.position; const P = new THREE.Vector3(), C = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) { const u = i / seg; curve.getPointAt(u, C); const r = mix(r0, r1, Math.pow(u, 0.9)); for (let j = 0; j <= rad; j++) { const k = i * (rad + 1) + j; P.fromBufferAttribute(pos, k); P.sub(C).multiplyScalar(r).add(C); pos.setXYZ(k, P.x, P.y, P.z); } }
  pos.needsUpdate = true; geo.computeVertexNormals(); return geo; }
const curve = pts => new THREE.CatmullRomCurve3(pts.map(p => V(...p)));
// ---------------- one eye: sclera + iris + pupil + highlight, eyelid shell (lid 0 open → 1 closed), look (x,y) ----------------
function eye(p, r, o) { const e = G(p); const scl = M(e, new THREE.SphereGeometry(r, 28, 20), plast(o.sclera || '#fffaf0', { rough: 0.25, cc: 0.9, em: o.glow ? o.sclera : '#000', ei: o.glow ? 0.6 : 1 }));
  const ball = G(e); const iris = M(ball, new THREE.SphereGeometry(r * 0.6, 24, 16), plast(o.iris || '#ffd23a', { rough: 0.2, cc: 1, em: o.glow ? o.iris : '#000', ei: o.glow ? 1.2 : 1 }), 0, 0, r * 0.8); iris.scale.z = 0.42;
  const pup = M(ball, new THREE.SphereGeometry(r * 0.3, 20, 12), plast('#120a18', { rough: 0.1, cc: 1 }), 0, 0, r * 0.98); pup.scale.z = 0.4;
  const hl = M(ball, new THREE.SphereGeometry(r * 0.11, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' }), -r * 0.2, r * 0.22, r * 1.06); hl.castShadow = false;
  const lid = G(e); const lm = M(lid, new THREE.SphereGeometry(r * 1.1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), plast(o.lid, { side: THREE.DoubleSide })); lm.castShadow = false;
  const low = G(e); const lw = M(low, new THREE.SphereGeometry(r * 1.08, 28, 10, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), plast(o.lid, { side: THREE.DoubleSide })); lw.castShadow = false;
  e.set = (lidK, lx, ly, tilt = 0, sad = 0) => { lid.rotation.set(mix(-1.75, 1.48, lidK), 0, tilt); low.rotation.x = -0.25 * sad; ball.rotation.set(-ly * 0.45, lx * 0.55, 0); };
  e.set(0, 0, 0); e.r = r; return e; }
// ---------------- generic monster ----------------
export function monster(o) {
  const g = new THREE.Group(); g.name = o.name; g.userData.isMonster = true; const C = o.col, CL = o.belly || C, CD = o.dark || C, SK = o.skin || C, OUT = o.outfit || C;
  const hipY = o.hipY ?? 1.6, bR = o.bodyR ?? 1.15, bH = o.bodyH ?? 2.1, bZ = o.bodyZ ?? 0.78;
  const hip = G(g, 0, hipY, 0); const torso = G(hip); // spine pivot at the pelvis
  // body: pear lathe (profile scaled), flattened front-back
  const prof = (o.profile || [[0, -0.4], [0.62, -0.36], [0.95, -0.12], [1.0, 0.3], [0.96, 0.75], [0.84, 1.15], [0.66, 1.45], [0.38, 1.62], [0, 1.66]]).map(([r, y]) => new THREE.Vector2(r * bR, y * bH / 1.66));
  const body = M(torso, new THREE.LatheGeometry(prof, 48), plast(OUT, o.outfitMat)); body.scale.z = bZ;
  const ell = (y) => { /* body half-width at height y (lathe) */ let r = 0; for (let i = 1; i < prof.length; i++) { const a = prof[i - 1], b = prof[i]; if ((y - a.y) * (y - b.y) <= 0 && b.y !== a.y) r = mix(a.x, b.x, (y - a.y) / (b.y - a.y)); } return r; };
  if (o.bellyPatch !== false) { const bp_ = M(torso, new THREE.SphereGeometry(1, 32, 20), plast(CL)); const by = bH * 0.36, br = ell(by); bp_.position.set(0, by, br * bZ - br * 0.36); bp_.scale.set(br * 0.66, bH * 0.36, br * 0.42); }
  for (const [sx, sy, sr] of o.spots || []) { const y = sy * bH, r = ell(y); const a = sx; const s = M(torso, new THREE.SphereGeometry(sr, 16, 10), plast(CD)); s.position.set(Math.sin(a) * r * 0.92, y, Math.cos(a) * r * bZ * 0.92); s.scale.set(1, 1, 0.55); s.quaternion.setFromUnitVectors(V(0, 0, 1), V(Math.sin(a), 0, Math.cos(a))); }
  const topY = bH; let host, hostR, neck = null, head = null;
  if (o.head !== false) { const hd = o.head || {}; neck = G(torso, 0, topY - (hd.sink ?? 0.25), 0); const hr = hd.r ?? 1.05; head = G(neck, 0, hr * (hd.sy ?? 0.92) * 0.82, hd.z ?? 0.08);
    const hm = M(head, new THREE.SphereGeometry(hr, 40, 28), plast(SK)); hm.scale.set(hd.sx ?? 1.18, hd.sy ?? 0.92, hd.sz ?? 0.95); host = head; hostR = V(hr * (hd.sx ?? 1.18), hr * (hd.sy ?? 0.92), hr * (hd.sz ?? 0.95)); g.userData.headMesh = hm;
    if (hd.snout) { const sn = M(head, new THREE.SphereGeometry(hr * 0.55, 28, 18), plast(hd.snoutCol || CL)); sn.position.set(0, -hr * 0.42, hostR.z * 0.72); sn.scale.set(1.25, 0.62, 0.7); } }
  else { host = G(torso, 0, 0, 0); hostR = null; }
  // place a point on the face host surface (ellipsoid head, or body lathe), returns position and outward normal
  const surf = (x, y, inset = 0) => { if (hostR) { const k = 1 - (x / hostR.x) ** 2 - (y / hostR.y) ** 2; const z = Math.sqrt(Math.max(0.02, k)) * hostR.z; const n = V(x / hostR.x ** 2, y / hostR.y ** 2, z / hostR.z ** 2).normalize(); return { p: V(x, y, z).addScaledVector(n, -inset), n }; }
    const r = ell(y); const z = Math.sqrt(Math.max(0.02, 1 - (x / r) ** 2)) * r * bZ; const n = V(x / (r * r), 0.0, z / (r * bZ) ** 2).normalize(); return { p: V(x, y, z).addScaledVector(n, -inset), n }; };
  // eyes
  const eyes = (o.eyes || [[0, 0.3, 0.34]]).map(([x, y, r]) => { const s = surf(x, y, r * 0.42); const e = eye(host, r, { lid: o.lidCol || SK, iris: o.iris, sclera: o.sclera, glow: o.glowEyes }); e.position.copy(s.p); e.quaternion.setFromUnitVectors(V(0, 0, 1), V(s.n.x * 0.55, s.n.y * 0.3, 1).normalize()); return e; });
  // mouth: dark cavity (height = open), fangs + teeth on the top edge, tongue; closed → smile/frown arc
  const mw = o.mouthW ?? 0.62, my = o.mouthY ?? -0.42; const ms = surf(0, my, 0.12); const mouth = G(host); mouth.position.copy(ms.p); mouth.quaternion.setFromUnitVectors(V(0, 0, 1), V(0, ms.n.y * 0.4, 1).normalize());
  const cav = M(mouth, new THREE.SphereGeometry(1, 32, 16), plast('#3a0a2a', { rough: 0.6, cc: 0 })); cav.scale.set(mw, 0.1, 0.3);
  const tongue = M(mouth, new THREE.SphereGeometry(mw * 0.42, 20, 12), plast('#ff5a8a')); tongue.scale.set(1, 0.4, 0.6);
  const teeth = G(mouth); const toothM = plast(o.teethCol || '#fff8e8', { rough: 0.2, cc: 1 }); const fangs = [];
  for (const [tx, len] of o.teeth || [[-0.62, 0.34], [0.62, 0.34], [-0.25, 0.16], [0, 0.16], [0.25, 0.16]]) { const t = M(teeth, new THREE.ConeGeometry(len * 0.42, len, 10), toothM, tx * mw, -len / 2, 0.16); t.rotation.x = Math.PI; fangs.push(t); }
  const lowT = G(mouth); for (const tx of o.lowTeeth || []) { const t = M(lowT, new THREE.ConeGeometry(0.07, 0.2, 8), toothM, tx * mw, 0.1, 0.16); }
  const arc = (dir) => { const c = new THREE.QuadraticBezierCurve3(V(-mw * 0.8, 0, 0.22), V(0, -0.32 * dir, 0.3), V(mw * 0.8, 0, 0.22)); return M(mouth, new THREE.TubeGeometry(c, 20, 0.055, 8, false), plast('#2a0a24')); };
  const smileA = arc(1), frownA = arc(-1); frownA.position.y = -0.08;
  // horns / ears / tufts
  const hornM = plast(o.hornCol || '#f4e8c8', { rough: 0.35, cc: 0.8 });
  if (o.horns) for (const s of [-1, 1]) { const h = o.horns; const b = surf(s * h.x, h.y, 0.15).p; const pts = h.curl === 'curl' ? [[0, 0, 0], [s * 0.35, 0.45, -0.05], [s * 0.75, 0.75, -0.1], [s * 1.05, 0.6, 0.05], [s * 1.1, 0.35, 0.2]] : h.curl === 'up' ? [[0, 0, 0], [s * 0.18, 0.5, -0.05], [s * 0.2, 1.0, -0.15], [s * 0.1, 1.4, -0.1]] : [[0, 0, 0], [s * 0.5, 0.35, -0.1], [s * 1.0, 0.85, -0.2], [s * 1.25, 1.45, -0.15]];
    const hg = M(host, taperTube(curve(pts.map(q => q.map(v => v * (h.len ?? 1)))), h.r ?? 0.2, 0.02, 28, 14), hornM); hg.position.copy(b); }
  if (o.ears) for (const s of [-1, 1]) { const b = surf(s * hostR.x * 0.92, o.ears.y ?? 0.1, 0.3).p; const e = M(host, taperTube(curve([[0, 0, 0], [s * 0.4, 0.15, -0.05], [s * 0.85, 0.45, -0.12]]), o.ears.r ?? 0.22, 0.02, 18, 12), plast(SK)); e.position.copy(b); }
  for (const [tx, ty, tl] of o.tufts || []) { const b = surf(tx, ty, 0.08).p; const t = M(host, taperTube(curve([[0, 0, 0], [tx * 0.15, tl * 0.6, -0.08], [tx * 0.4, tl, -0.25]]), 0.14, 0.02, 14, 10), plast(o.tuftCol || CD)); t.position.copy(b); }
  // arms: shoulder → elbow → wrist → 3 clawed fingers
  const aR = o.armR ?? 0.3, aL1 = o.arm1 ?? 1.15, aL2 = o.arm2 ?? 1.05, shY = o.shY ?? bH * 0.72, shX = o.shX ?? (ell(bH * 0.72) * 0.96 + aR * 0.35);
  const clawM = plast(o.clawCol || '#f4ecd8', { rough: 0.3, cc: 0.8 }); const arms = {};
  for (const [side, s] of [['R', -1], ['L', 1]]) { const sh = G(torso, s * shX, shY, 0); M(sh, new THREE.SphereGeometry(aR * 1.15, 20, 14), plast(o.sleeve || OUT));
    M(sh, new THREE.CapsuleGeometry(aR, aL1, 8, 18), plast(o.sleeve || OUT), 0, -aL1 / 2, 0); const el = G(sh, 0, -aL1, 0); M(el, new THREE.SphereGeometry(aR * 0.98, 16, 12), plast(o.sleeve || OUT));
    M(el, new THREE.CapsuleGeometry(aR * 0.9, aL2, 8, 18), plast(o.sleeve || OUT), 0, -aL2 / 2, 0); const wr = G(el, 0, -aL2 - aR * 0.2, 0);
    if (o.cuff) M(wr, new THREE.CylinderGeometry(aR * 1.02, aR * 1.02, 0.18, 18), plast(o.cuff), 0, 0.22, 0);
    const palm = M(wr, new THREE.SphereGeometry(aR * 1.3, 22, 16), plast(SK), 0, -aR * 0.5, 0.05); palm.scale.set(1, 0.85, 0.72);
    const fingers = []; for (let i = 0; i < 3; i++) { const fx = (i - 1) * aR * 0.62; const f = G(wr, fx, -aR * 1.3, 0.12); f.rotation.set(0.25, 0, (i - 1) * -0.25);
      M(f, new THREE.CapsuleGeometry(aR * 0.32, aR * 0.8, 6, 12), plast(SK), 0, -aR * 0.4, 0); const cw = M(f, taperTube(curve([[0, 0, 0], [0, -0.18, 0.06], [0, -0.32, 0.2]]), aR * 0.26, 0.01, 12, 10), clawM, 0, -aR * 0.82, 0); fingers.push(f); }
    const th = G(wr, -s * aR * 0.95, -aR * 0.7, 0.2); th.rotation.set(0.3, 0, -s * 0.9); M(th, new THREE.CapsuleGeometry(aR * 0.3, aR * 0.55, 6, 10), plast(SK), 0, -aR * 0.3, 0); M(th, taperTube(curve([[0, 0, 0], [0, -0.14, 0.06], [0, -0.25, 0.16]]), aR * 0.24, 0.01, 10, 8), clawM, 0, -aR * 0.6, 0);
    arms[side] = { sh, el, wr, fingers, palm, s }; }
  // legs: hip → foot with toes + claws
  const lR = o.legR ?? 0.42, lL = o.legLen ?? (hipY - 0.35), legX = o.legX ?? bR * 0.48; const legs = {};
  for (const [side, s] of [['R', -1], ['L', 1]]) { const hp = G(hip, s * legX, 0, 0); M(hp, new THREE.CapsuleGeometry(lR, Math.max(0.05, lL - lR), 8, 18), plast(o.pants || C), 0, -lL / 2, 0); const ft = G(hp, 0, -lL, 0);
    const fm = M(ft, new THREE.SphereGeometry(lR * 1.35, 24, 16), plast(o.shoes || SK, o.shoes ? { rough: 0.2, cc: 1 } : {}), 0, -0.05, lR * 0.55); fm.scale.set(1, 0.55, 1.35);
    if (!o.shoes) for (let i = 0; i < 3; i++) { const t = M(ft, taperTube(curve([[0, 0, 0], [0, -0.04, 0.16], [0, -0.14, 0.28]]), lR * 0.24, 0.01, 10, 8), clawM, (i - 1) * lR * 0.55, -0.02, lR * 1.75); }
    legs[side] = { hp, ft, s }; }
  // tail
  let tail = null; if (o.tail) { tail = G(hip, 0, 0.15, -bR * bZ * 0.85); M(tail, taperTube(curve([[0, 0, 0], [0, -0.2, -0.6], [0, 0.1, -1.2], [0, 0.6, -1.55]]), o.tail.r ?? 0.24, 0.05, 26, 12), plast(C)); const tip = M(tail, new THREE.ConeGeometry(0.2, 0.5, 4), plast(CD), 0, 0.82, -1.62); tip.rotation.x = -0.6; }
  // spikes along the back
  for (const [sy, sl] of o.backSpikes || []) { const y = sy * bH, r = ell(y); const b = V(0, y, -r * bZ * 0.9); const sp = M(torso, taperTube(curve([[0, 0, 0], [0, sl * 0.5, -sl * 0.5], [0, sl * 0.8, -sl * 1.0]]), 0.2, 0.01, 12, 10), plast(o.spikeCol || CD)); sp.position.copy(b); }
  // tears (one per lower eye)
  const tears = eyes.slice(o.tearFrom ?? 0, (o.tearFrom ?? 0) + 2).map(e => { const t = M(host, new THREE.SphereGeometry(0.12, 16, 12), plast(o.tearCol || '#b05aff', { rough: 0.05, cc: 1, op: 0.85, em: o.tearCol || '#b05aff', ei: 0.25 })); t.scale.set(0.8, 1.25, 0.8); t.userData.eye = e; t.visible = false; return t; });
  const api = { hip, torso, neck, head, host, eyes, mouth, arms, legs, tail, surf, body, cav, teeth, tongue };
  if (o.extra) o.extra(api, g);
  g.parts = api; g.restHip = hipY;
  g.headWorld = (dy = 0) => { g.updateMatrixWorld(true); return (head || host).localToWorld(V(0, dy, 0)); };
  g.handWorld = side => { g.updateMatrixWorld(true); return arms[side].wr.localToWorld(V(0, -aR * 0.9, 0.1)); };
  g.bodyWorld = (y = 0.45) => { g.updateMatrixWorld(true); return torso.localToWorld(V(0, bH * y, 0)); };
  g.eyeWorld = (i = 0) => { g.updateMatrixWorld(true); return eyes[i].getWorldPosition(V()); };
  g.blobs = () => { const out = [{ c: () => g.bodyWorld(0.45), r: bR * 0.85 * (g.scale.x) }]; if (head) out.push({ c: () => g.headWorld(0), r: (o.head?.r ?? 1.05) * 0.95 * g.scale.x, face: true }); else out[0].face = true; return out; };
  // ---------------- pose (absolute) ----------------
  g.pose = (p = {}) => { const t = p.t || 0;
    const sit = p.sit || 0; hip.position.set(0, mix(hipY, p.seatY ?? 0.55, sit) + (p.bob || 0), 0); hip.rotation.set(0, 0, 0);
    const br = Math.sin(t * 2.2 + (p.seed || 0)) * (p.breathe ?? 1); body.scale.set(1 + 0.02 * br, 1 + 0.012 * br, bZ * (1 + 0.025 * br));
    torso.rotation.set((p.lean || 0) + 0.02 * br, p.turn || 0, (p.tilt || 0) + (p.sway || 0) * Math.sin(t * 2.4));
    if (neck) neck.rotation.set((p.headX || 0) - 0.02 * br, p.headY || 0, p.headZ || 0);
    const lidK = p.lid ?? (p.blink ? 1 : 0); eyes.forEach(e => { const sd = e.position.x > 0.05 ? 1 : e.position.x < -0.05 ? -1 : 0; e.set(cl(lidK + (p.squint || 0) + (p.angry ? 0.18 : 0) + (p.sad ? 0.12 : 0)), p.lookX || 0, p.lookY || 0, sd * (p.angry ? 0.5 : p.sad ? -0.45 : 0), p.sad ? 1 : 0); });
    const op = cl(p.mouth || 0); cav.scale.y = 0.06 + 0.42 * op; cav.visible = op > 0.04; teeth.position.y = cav.scale.y * 0.92; teeth.visible = op > 0.04; tongue.position.set(0, -cav.scale.y * 0.55, 0.04); tongue.visible = op > 0.25; lowT.position.y = -cav.scale.y * 0.9; lowT.visible = op > 0.2;
    smileA.visible = op <= 0.04 && (p.mood ?? 'smile') === 'smile'; frownA.visible = op <= 0.04 && p.mood === 'frown'; mouth.scale.x = 1 + 0.25 * (p.wide || 0);
    for (const side of ['R', 'L']) { const A = arms[side], s = A.s, q = p['arm' + side] || [0, 0, 0, 0]; A.sh.rotation.set(q[0] || 0, q[3] || 0, s * (0.2 + (q[1] || 0))); A.el.rotation.set(-(q[2] || 0), 0, 0); A.wr.rotation.set(p['wrist' + side] || 0, 0, 0);
      const grip = p['grip' + side] ?? 0.2; A.fingers.forEach(f => { f.rotation.x = 0.25 + 1.1 * grip; }); }
    for (const side of ['R', 'L']) { const Lg = legs[side]; Lg.hp.rotation.set(-1.45 * sit + (p['leg' + side] || 0), 0, Lg.s * (p.spread || 0)); Lg.ft.rotation.set(1.3 * sit * (p.dangle ?? 0) , 0, 0); }
    if (tail) { tail.rotation.set(0.15 * Math.sin(t * 1.6) + (p.tailX || 0), 0.35 * Math.sin(t * 2.2) * (p.wag ?? 1), 0); tail.visible = !p.noTail; }
    const tk = p.tear || 0; tears.forEach((tr, i) => { const e = tr.userData.eye; tr.visible = tk > 0.02; tr.position.copy(e.position).add(V(0, -e.r * 0.9 - 0.9 * tk * tk, e.r * 0.4)); tr.scale.setScalar(0.6 + 0.6 * Math.min(1, tk * 3)); tr.scale.y *= 1.4; });
  };
  g.pose({}); g.traverse(m => { m.userData.dyn = true; m.userData.isMonster = true; }); return g; }
// ======================= the cast =======================
export function gorvo() { return monster({ name: 'gorvo', col: '#8a4ae0', belly: '#c8a8ff', dark: '#5a2aa8', skin: '#8a4ae0', lidCol: '#7a3ad0', iris: '#ffd23a', hornCol: '#fff0c8', clawCol: '#fff4dc',
  bodyR: 1.15, bodyH: 2.2, bodyZ: 0.78, hipY: 1.55, head: { r: 1.06, sx: 1.2, sy: 0.9, sz: 0.92, sink: 0.3 }, eyes: [[0, 0.36, 0.36], [-0.68, 0.14, 0.27], [0.68, 0.14, 0.27]], tearFrom: 1,
  mouthW: 0.66, mouthY: -0.4, teeth: [[-0.66, 0.36], [0.66, 0.36], [-0.3, 0.15], [0, 0.15], [0.3, 0.15]], lowTeeth: [-0.45, 0.45], horns: { x: 0.62, y: 0.66, curl: 'curl', r: 0.19, len: 0.95 }, ears: { y: -0.05, r: 0.2 }, tufts: [[-0.18, 0.92, 0.55], [0.12, 0.94, 0.7], [0.32, 0.86, 0.45]],
  spots: [[0.9, 0.62, 0.22], [-1.05, 0.48, 0.18], [2.6, 0.72, 0.25], [-2.5, 0.35, 0.2], [3.1, 0.25, 0.16]], tail: { r: 0.24 }, armR: 0.3, arm1: 1.15, arm2: 1.05, legR: 0.42 }); }
export function blub() { return monster({ name: 'blub', col: '#5ac84a', belly: '#b8f0a0', dark: '#3a9a3a', lidCol: '#4ab83a', iris: '#ff7a2a', head: false, bodyR: 2.9, bodyH: 4.6, bodyZ: 0.9, hipY: 0.75,
  profile: [[0, -0.15], [0.7, -0.12], [0.96, 0.15], [1.0, 0.6], [0.94, 1.05], [0.78, 1.38], [0.48, 1.6], [0, 1.66]], eyes: [[-0.75, 3.55, 0.48], [0.75, 3.55, 0.48]], mouthW: 1.05, mouthY: 2.75, teeth: [[-0.4, 0.3], [0.4, 0.3]],
  horns: null, tufts: [], spots: [[0.6, 0.35, 0.35], [-0.8, 0.5, 0.3], [2.8, 0.6, 0.4], [-2.6, 0.3, 0.38]], armR: 0.38, arm1: 0.9, arm2: 0.85, shY: 2.3, legR: 0.55, legLen: 0.75, legX: 1.2,
  extra: (a) => { for (const s of [-1, 1]) { const b = a.surf(s * 1.45, 4.35, 0.1).p; const h = M(a.host, taperTube(curve([[0, 0, 0], [s * 0.1, 0.35, 0], [s * 0.05, 0.6, -0.05]]), 0.22, 0.03, 12, 10), plast('#fff0c8')); h.position.copy(b); } } }); }
export function rico() { return monster({ name: 'rico', col: '#f4843a', belly: '#ffd0a0', dark: '#c8582a', lidCol: '#e8742a', iris: '#3ac8ff', bodyR: 1.0, bodyH: 2.4, bodyZ: 0.75, hipY: 1.8, head: { r: 0.95, sx: 1.05, sy: 1.0, sz: 0.95, sink: 0.25, snout: true, snoutCol: '#ffd0a0' },
  eyes: [[-0.4, 0.3, 0.27], [0.4, 0.3, 0.27]], mouthW: 0.55, mouthY: -0.48, teeth: [[-0.5, 0.28], [0.5, 0.28], [0, 0.14]], horns: { x: 0.45, y: 0.72, curl: 'up', r: 0.16, len: 0.9 }, ears: { y: 0.1, r: 0.18 },
  backSpikes: [[0.25, 0.45], [0.5, 0.55], [0.75, 0.5], [0.95, 0.38]], spikeCol: '#ffd23a', spots: [[1.2, 0.5, 0.2], [-1.2, 0.7, 0.18]], tail: { r: 0.2 }, armR: 0.27, arm1: 1.2, arm2: 1.1, legR: 0.36,
  extra: (a) => { // shades over both eyes + gold chain with $ medal
    const sh = G(a.host); const fr = plast('#141418', { rough: 0.15, cc: 1 }); for (const e of a.eyes) { const l = M(sh, new THREE.CylinderGeometry(0.34, 0.34, 0.08, 24), plast('#1a1a24', { rough: 0.05, cc: 1, metal: 0.4 })); l.rotation.x = Math.PI / 2; l.position.copy(e.position).add(V(0, 0, 0.2)); l.scale.set(1.15, 1, 0.85); }
    const br = M(sh, new THREE.BoxGeometry(0.4, 0.06, 0.06), fr); br.position.copy(a.eyes[0].position.clone().lerp(a.eyes[1].position, 0.5)).add(V(0, 0.08, 0.22)); a.shades = sh;
    const ch = M(a.torso, new THREE.TorusGeometry(0.7, 0.07, 10, 40), plast('#ffcc2a', { metal: 0.8, rough: 0.2 })); ch.position.set(0, 2.15, 0.25); ch.rotation.x = Math.PI / 2 - 0.45; ch.scale.set(1, 1.1, 1);
    const md = M(a.torso, new THREE.CylinderGeometry(0.28, 0.28, 0.08, 24), plast('#ffcc2a', { metal: 0.8, rough: 0.2 })); md.rotation.x = Math.PI / 2; md.position.set(0, 1.62, 0.8); md.rotation.z = 0; } }); }
export function festo() { return monster({ name: 'festo', col: '#3a8ae8', belly: '#a8d8ff', dark: '#2a62c8', lidCol: '#2a7ad8', iris: '#3ad86a', bodyR: 1.3, bodyH: 2.0, bodyZ: 0.85, hipY: 1.3, head: { r: 1.0, sx: 1.15, sy: 0.95, sz: 0.95, sink: 0.3 },
  eyes: [[-0.42, 0.28, 0.3], [0.42, 0.28, 0.3]], mouthW: 0.7, mouthY: -0.38, teeth: [[-0.3, 0.16], [0.3, 0.16]], horns: null, ears: { y: 0.3, r: 0.25 }, tufts: [[-0.3, 0.86, 0.5], [0, 0.95, 0.65], [0.3, 0.86, 0.5]], tuftCol: '#2a62c8',
  spots: [[0.8, 0.6, 0.24], [-0.9, 0.4, 0.22], [2.7, 0.55, 0.26]], armR: 0.32, arm1: 0.95, arm2: 0.9, legR: 0.45,
  extra: (a) => { const hat = G(a.host, 0.25, 0.95, -0.05); hat.rotation.z = -0.3; const ht = new THREE.MeshPhysicalMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const q = c.getContext('2d'); for (let i = 0; i < 8; i++) { q.fillStyle = i % 2 ? '#ffd23a' : '#ff3a7a'; q.fillRect(i * 16, 0, 16, 128); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })(), roughness: 0.4, clearcoat: 0.5 });
    M(hat, new THREE.ConeGeometry(0.42, 1.0, 28), ht, 0, 0.45, 0); M(hat, new THREE.SphereGeometry(0.16, 14, 10), plast('#ffffff'), 0, 1.0, 0);
    const bt = G(a.torso, 0, 1.95, 0.62); for (const s of [-1, 1]) { const w = M(bt, new THREE.ConeGeometry(0.22, 0.4, 12), plast('#ff3a7a')); w.rotation.z = s * Math.PI / 2; w.position.x = s * 0.2; } M(bt, new THREE.SphereGeometry(0.1, 12, 8), plast('#ff3a7a'));
    } }); }
export function chefe() { return monster({ name: 'chefe', col: '#6a3a4a', skin: '#8a4a5a', outfit: '#16161c', outfitMat: { rough: 0.35, cc: 0.6 }, sleeve: '#16161c', pants: '#16161c', shoes: '#0a0a0e', cuff: '#f4f4f0', belly: '#f4f4f0', dark: '#16161c', lidCol: '#7a3a4a', iris: '#ffd23a', sclera: '#fff6c0', glowEyes: false,
  bodyR: 1.35, bodyH: 3.0, bodyZ: 0.72, hipY: 2.4, bellyPatch: false, head: { r: 1.32, sx: 1.12, sy: 1.0, sz: 0.95, sink: 0.35 }, eyes: [[-0.52, 0.3, 0.32], [0.52, 0.3, 0.32]], mouthW: 0.8, mouthY: -0.56, teeth: [[-0.55, 0.22], [0.55, 0.22]], lowTeeth: [-0.6, 0.6],
  horns: { x: 0.62, y: 0.6, curl: 'big', r: 0.26, len: 1.15 }, hornCol: '#2a2224', ears: { y: 0.05, r: 0.2 }, spots: [], armR: 0.38, arm1: 1.5, arm2: 1.35, legR: 0.5, legLen: 2.05,
  extra: (a, g) => { const T = a.torso; // suit front: white shirt V, red tie, lapels, pocket square; GOLD WATCH on the left wrist
    const shirt = M(T, new THREE.SphereGeometry(1, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), plast('#f4f4f0')); shirt.position.set(0, 2.05, 0.72); shirt.scale.set(0.42, 1.0, 0.22); shirt.rotation.x = Math.PI;
    const tie = G(T, 0, 2.62, 0.95); tie.rotation.x = -0.25; M(tie, new THREE.BoxGeometry(0.22, 0.2, 0.08), plast('#d8222a'), 0, 0, 0); const tb = M(tie, new THREE.ConeGeometry(0.2, 1.0, 4), plast('#d8222a'), 0, -0.6, 0); tb.rotation.set(Math.PI, Math.PI / 4, 0); tb.scale.z = 0.35;
    for (const s of [-1, 1]) { const lp = M(T, new THREE.BoxGeometry(0.32, 1.25, 0.1), plast('#26262e', { rough: 0.3, cc: 0.7 })); lp.position.set(s * 0.42, 2.3, 0.86); lp.rotation.set(-0.2, 0, s * 0.35); }
    const pk = M(T, new THREE.BoxGeometry(0.3, 0.14, 0.06), plast('#f4c03a'), -0.78, 2.3, 0.82); pk.rotation.y = -0.4; for (let i = 0; i < 3; i++) M(T, new THREE.SphereGeometry(0.07, 10, 8), plast('#f4c03a', { metal: 0.7, rough: 0.2 }), 0, 1.0 + i * 0.35, 0.95);
    const W = a.arms.L.wr; const band = M(W, new THREE.TorusGeometry(0.42, 0.09, 10, 28), plast('#ffcc2a', { metal: 0.9, rough: 0.18 }), 0, 0.12, 0); band.rotation.x = Math.PI / 2;
    const face = G(W, 0.36, 0.12, 0.05); face.rotation.z = -Math.PI / 2; M(face, new THREE.CylinderGeometry(0.26, 0.26, 0.1, 28), plast('#ffcc2a', { metal: 0.9, rough: 0.18 })); const dial = M(face, new THREE.CylinderGeometry(0.2, 0.2, 0.02, 28), plast('#fffaf0'), 0, 0.06, 0);
    for (const [L, w, r] of [[0.15, 0.03, 0.6], [0.11, 0.04, 2.2]]) { const h = M(face, new THREE.BoxGeometry(w, 0.02, L), plast('#16161c'), 0, 0.075, 0); h.rotation.y = r; h.position.x = Math.sin(r) * L / 2; h.position.z = Math.cos(r) * L / 2; }
    a.watch = face; } }); }
