// EP07 "A música" — shot list. Each shot illustrates its phrase literally; cut ~1 frame before the word (onset − 0.04).
// HIS model never changes. Camera ALWAYS alive (his rule after EP05): push-in ~12%/s + short orbit/drift, punch-in on key words.
// NO hand-on-head poses (his rule: they clip) — the phone is held in FRONT of the face, never at the ear.
import * as THREE from 'three';
import { walkPath, alive, gestW, eio, eo, sm, seg, mix, cl, startle, talk, sit15, reach, springE } from './act.js';
import { pose15, POSE15 } from './poses15.js';
import { SC } from './kit.js';
import { GRAN_X } from './sets.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
POSE15.waveR = { arms: c => [[c.armR, c.torso, V(-1.8, 2.7, 0.75)]], head: [0, 0, 0.1], face: { eyes: 'happy', mouth: 'grin' } };
POSE15.wave = { arms: c => [[c.armL, c.torso, V(1.8, 2.7, 0.75)]], head: [0, 0, -0.1], face: { eyes: 'happy', mouth: 'grin' } };
POSE15.pointAt = { arms: c => [[c.armR, c.torso, V(-0.6, 1.6, 2.0)]], head: [0, 0, 0] };
POSE15.pointL = { arms: c => [[c.armL, c.torso, V(0.6, 1.6, 2.0)]], head: [0, 0, 0] };
POSE15.promise = { arms: c => [[c.armR, c.torso, V(-0.15, 1.2, 0.66)], [c.armL, c.torso, V(1.6, 2.35, 0.75)]], head: [-0.06, 0, 0.08], face: { eyes: 'closed', mouth: 'smile' } };
POSE15.dismiss = { arms: c => [[c.armR, c.torso, V(-1.0, 1.9, 1.1)]], head: [0, 0, -0.15], face: { eyes: 'closed', mouth: 'smile' } };
POSE15.holdUp = { arms: c => [[c.armR, c.torso, V(-0.55, 1.35, 1.5)], [c.armL, c.torso, V(0.55, 1.35, 1.5)]], head: [0.08, 0, 0] };
POSE15.heart = { arms: c => [[c.armR, c.torso, V(-0.2, 1.15, 0.66)]], head: [0.06, 0, 0.1] };
POSE15.stretch = { arms: c => [[c.armR, c.torso, V(-1.65, 3.0, 0.45)], [c.armL, c.torso, V(1.65, 3.0, 0.45)]], head: [-0.2, 0, 0], torso: [-0.06, 0, 0], face: { eyes: 'happy', mouth: 'grin' } };
POSE15.offer = { arms: c => [[c.armR, c.torso, V(-0.35, 0.75, 1.55)], [c.armL, c.torso, V(0.35, 0.75, 1.55)]], torso: [0.12, 0, 0] };
POSE15.carryPlate = { arms: c => [[c.armR, c.torso, V(-0.45, 1.05, 1.3)], [c.armL, c.torso, V(0.45, 1.05, 1.3)]], torso: [0.05, 0, 0] };
POSE15.phoneFront = { arms: c => [[c.armR, c.torso, V(-0.4, 1.2, 1.35)]], head: [0.26, 0, 0] };
POSE15.knock = { arms: c => [[c.armR, c.torso, V(-0.25, 2.1, 1.75)]], head: [0, 0, 0] };
POSE15.push2 = { arms: c => [[c.armR, c.torso, V(-0.5, 1.7, 1.75)], [c.armL, c.torso, V(0.5, 1.7, 1.75)]], torso: [0.22, 0, 0], face: { eyes: 'squeeze', mouth: 'grimace', sweat: 1 } };
POSE15.inviteIn = { arms: c => [[c.armL, c.torso, V(1.35, 1.35, 1.0)]], head: [0, 0, -0.1], face: { eyes: 'happy', mouth: 'smile' } };
POSE15.armsOpen = { arms: c => [[c.armR, c.torso, V(-1.35, 1.6, 0.9)], [c.armL, c.torso, V(1.35, 1.6, 0.9)]], head: [-0.1, 0, 0] };
POSE15.throwB = { arms: c => [[c.armR, c.torso, V(-0.6, 3.0, 0.9)]], torso: [-0.08, 0, 0], head: [-0.15, 0, 0] };
export function makeShots(ctx) { const { C, S, P, FX, camera, grade, bloom, bokeh } = ctx; const SH = []; let NI = 0; const at = (t, name, fn, o = {}) => SH.push({ t, name, fn, i: NI++, ...o });
  const N = C.N, AVO = C.AVO, PAD = C.PAD, PREF = C.PREF, K = C.kids, A = C.adults;
  // ---------- helpers ----------
  const put = (x, s, c, px, pz, ry = 0, y = 0) => { x.scene = s; s.add(c.root); c.root.position.set(px, y, pz); c.root.rotation.y = ry; x.live.push(c); return c; };
  const headP = (c, dy = 0) => { c.root.updateMatrixWorld(true); return c.head.localToWorld(V(0, 0.66 + dy, 0.3)); };
  const bodyP = (c, y = 2.6) => V(c.root.position.x, y * c.root.scale.y, c.root.position.z);
  // LIVE camera: push-in (default 12%/s), orbit (rad/s around the target), drift, rise, punch-in
  function shot(x, target, dir, dist, fov = 40, o = {}) { const k = eio(x.u), kl = x.L; const d = dist * (1 - (o.push ?? 0.12) * x.d * k); const ang = (o.orb ?? 0) * (kl - x.d / 2);
    const dn = dir.clone().normalize().applyAxisAngle(V(0, 1, 0), ang); const P_ = target.clone().add(dn.multiplyScalar(d)); if (o.drift) P_.add(V(o.drift * (k - 0.5), 0, 0).applyAxisAngle(V(0, 1, 0), Math.atan2(dir.x, dir.z)));
    if (o.rise) P_.y += o.rise * (k - 0.5); const tg = target.clone(); if (o.tilt) tg.y += o.tilt * (k - 0.5); camera.position.copy(P_); camera.lookAt(tg); camera.fov = fov; if (o.punch != null) camera.fov *= 1 - (o.pk ?? 0.3) * eo(seg(x.L, o.punch, o.punch + 0.25)); x.focus = d; }
  const camAt = (x, pos, look, fov = 42) => { camera.position.copy(pos); camera.lookAt(look); camera.fov = fov; x.focus = pos.distanceTo(look); };
  const camPath = (x, p0, p1, l0, l1, fov = 42, o = {}) => { const k = o.lin ? x.u : eio(x.u); camAt(x, p0.clone().lerp(p1, k), l0.clone().lerp(l1, k), fov); if (o.punch != null) camera.fov *= 1 - (o.pk ?? 0.3) * eo(seg(x.L, o.punch, o.punch + 0.25)); };
  const lap = (c, w = 1) => { c.root.updateMatrixWorld(true); for (const [A_, Lg] of [[c.armR, c.legR], [c.armL, c.legL]]) { const a = Lg.piv.getWorldPosition(V(0, 0, 0)), k = Lg.knee.getWorldPosition(V(0, 0, 0)); reach(c, A_, a.lerp(k, 0.62).add(V(0, 0.42 * c.root.scale.y, 0)), w); } };
  const palm = (c, side = 'R') => { c.root.updateMatrixWorld(true); return new THREE.Box3().setFromObject(c['arm' + side].handMesh).getCenter(V(0, 0, 0)); };
  const lookTo = (c, p, w = 1) => { c.root.updateMatrixWorld(true); const hp = c.head.getWorldPosition(V(0, 0, 0)).add(V(0, 0.66 * c.root.scale.y, 0)); const d = p.clone().sub(hp); let yaw = Math.atan2(d.x, d.z) - c.root.rotation.y; yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
    c.head.rotation.y += cl(yaw, -1.0, 1.0) * w; c.torso.rotation.y += (cl(yaw - 1.0, 0, 0.4) + cl(yaw + 1.0, -0.4, 0)) * w; c.head.rotation.x += cl(-Math.atan2(d.y, Math.hypot(d.x, d.z)), -0.45, 0.45) * w; };
  const crouch = (c, w) => { c.hip.position.y -= 0.75 * w; for (const L of [c.legR, c.legL]) { L.piv.rotation.x -= 0.85 * w; if (L.knee) L.knee.rotation.x += 1.5 * w; } c.torso.rotation.x += 0.35 * w; };
  const sparks = (x, s, p, o = {}) => { const g = FX.sparks; s.add(g); g.position.copy(p); for (const h of g.children) { const ph = (h.userData.ph + x.t * (o.speed || 0.35)) % 1; const r = (o.r || 1.6) * h.userData.r * (0.4 + ph * 0.6); h.position.set(Math.cos(h.userData.a + ph * 2) * r, (o.up ?? 2.2) * ph - 0.6, Math.sin(h.userData.a + ph * 2) * r);
      h.scale.setScalar((o.size || 0.3) * (1 - ph * 0.6)); h.material.opacity = (o.amt ?? 1) * Math.sin(ph * Math.PI); h.material.color.set(o.col || '#ffe08a'); } };
  const puff = (x, s, p, k, size = 1, o = {}) => { const g = FX.puff; s.add(g); g.position.copy(p); for (const h of g.children) { const a = h.userData.a, r = size * (0.3 + 1.1 * eo(k)) * (0.6 + h.userData.ph * 0.6); const dir = o.dir || V(0, 0, 0);
      h.position.set(Math.cos(a) * r + dir.x * k * size * 2, Math.abs(Math.sin(a * 1.3)) * r * 0.6 + dir.y * k * size * 2, Math.sin(a) * r * (o.flat ? 0.3 : 1) + dir.z * k * size * 2); h.scale.setScalar(size * (0.5 + 0.9 * k)); h.material.opacity = (o.amt ?? 0.85) * Math.sin(Math.min(1, k) * Math.PI) ; h.material.color.set(o.col || '#ffffff'); } };
  const bubble = (x, s, spr, p, a, sz = 1.3) => { if (x.L < a) return; s.add(spr); spr.position.copy(p); const k = springE(seg(x.L, a, a + 0.35)); spr.scale.setScalar(sz * k); spr.position.y += 0.15 * Math.sin(x.t * 3); };
  const hearts = (x, s, p, amt = 1, r = 1.2) => { const g = FX.hearts; s.add(g); g.position.copy(p); g.children.forEach((h, i) => { const ph = (h.userData.ph + x.t * 0.45) % 1; h.position.set(Math.cos(h.userData.a) * r * (0.4 + ph), ph * 2.6, Math.sin(h.userData.a) * r * 0.4); h.scale.setScalar(0.5 * (1 - ph * 0.4)); h.material.opacity = amt * Math.sin(ph * Math.PI); }); };
  const tint = (r, g, b) => grade.tint.value.set(r, g, b);
  const flashback = () => { tint(1.06, 0.95, 0.8); grade.vig.value = 0.6; grade.sat.value = 1.35; };
  const sitAt = (x, s, c, st, w = 1) => { put(x, s, c, st.x, st.z, st.ry, 0); sit15(c, SC.seat, w); c.allowObst = new Set(['cadeira', 'mesa', 'sofá']); lap(c, w); return c; };
  // creatures in the QA (sphere blobs: body + head)
  const putDog = (x, s, d, px, pz, ry, sc, p = {}, o = {}) => { s.add(d); d.position.set(px, o.y || 0, pz); d.rotation.y = ry; d.scale.setScalar(sc); d.pose({ t: x.t, ...p }); d.updateMatrixWorld(true);
    if (!o.noQA) { const W_ = m => () => { d.updateMatrixWorld(true); return m.getWorldPosition(V(0, 0, 0)); }; x.blobs.push({ obj: d, center: W_(d.parts.torso), r: 0.5 * sc, allow: o.allow, allowObst: o.allowObst });
      x.blobs.push({ obj: d, center: W_(d.parts.head), r: 0.46 * sc, allow: o.allow, allowObst: o.allowObst, face: W_(d.parts.head), noFrame: o.frame === false }); } return d; };
  const front = (c, off = 0, y = 0.1) => V(Math.sin(c.root.rotation.y + off), y, Math.cos(c.root.rotation.y + off));
  // street geometry (see sets.js)
  const DOOR = V(2.88, 0, 0), GRAN_DOOR = V(GRAN_X + 2.88, 0, 32), GRAN_WIN = V(GRAN_X - 4.73, 5.4, 31.6);
  const calShot = (x, oldD, oldN, newD, newN, col, o = {}) => { const s = S.living; const c = s.userData.cal; const k = o.multi ? (x.L * o.multi) % 1 : eio(seg(x.L, 0.05, 0.4)); c.set(oldD, oldN, newD, newN, k, col); c.updateMatrixWorld(true); const p = c.getWorldPosition(V(0, 0, 0)); shot(x, p, V(0.18, -0.05, 1), 7.4, 40, { push: 0.16, orb: o.orb ?? 0.06 }); x.scene = s; return s; };
  // ======================= EP07 helpers =======================
  const PROF = C.PROF, VELHO = C.VELHO, BEBE = C.BEBE;
  const NC = { avo: '#ffc21a', pad: '#ff2a2a', pref: '#b44aff', prof: '#18d060', a1: '#ff4aa8', velho: '#2aa8ff', a2: '#ff8a1a', a3: '#1ad8e8', k: '#8ae02a', n: '#ffd84a', bad: '#8a8a9a' };
  // a person's private song = a stream of 3D notes (pool i). Modes: orbit around/above p (default), flow from p to o.to, o.fall = 0..1 stops & drops them.
  const notes = (x, s, i, p, col, o = {}) => { const g = P.notes[i]; s.add(g); g.position.copy(p); const tm = o.tm ?? x.t * (o.speed ?? 0.32); const N_ = o.n ?? 12;
    g.children.forEach((n, k) => { if (k >= N_) { n.visible = false; return; } n.setCol(Array.isArray(col) ? col[k % col.length] : col); const ph = (n.userData.ph + tm) % 1; const a = n.userData.a + ph * 2.2; let px, py, pz;
      if (o.to) { const q = o.to.clone().sub(p); const w = Math.sin(ph * 7 + n.userData.a) * (o.wob ?? 0.35); px = q.x * ph + w * 0.6; py = q.y * ph + Math.sin(ph * Math.PI) * (o.arc ?? 0.8) + Math.cos(ph * 5 + n.userData.a) * 0.25; pz = q.z * ph + w * 0.6; }
      else { const r = (o.r ?? 1.0) * n.userData.r * (0.7 + 0.6 * ph); px = Math.cos(a) * r; py = (o.up ?? 1.8) * ph; pz = Math.sin(a) * r * (o.flat ?? 1); }
      let op = Math.pow(Math.sin(ph * Math.PI), 0.6) * (o.amt ?? 1); let sc = (o.size ?? 0.5) * (0.75 + 0.35 * Math.sin(ph * Math.PI));
      if (o.fall) { const f = o.fall; py -= f * f * (2.2 + 1.6 * n.userData.r); op *= 1 - sm(seg(f, 0.35, 1)); n.userData.wob = 0.3 * Math.sin(n.userData.a) + f * 1.6 * (k % 2 ? 1 : -1); }
      else n.userData.wob = 0.25 * Math.sin(x.t * 3 + n.userData.a);
      if (o.bad && k % 2) { n.setCol(NC.bad); n.userData.wob += 0.9 * Math.sin(x.t * 9 + k); py -= 0.8 * ph; }
      n.position.set(px, py, pz); n.scale.setScalar(Math.max(0.001, sc)); n.material.opacity = Math.max(0, Math.min(1, op)); n.visible = op > 0.01; }); return g; };
  // slowing music clock (speed v0 → v1 over the shot)
  const slowT = (x, v0, v1) => x.t * v0 - 0 + (v1 - v0) * x.L * x.L / (2 * x.d) + (v0 - v0) * 0 + x.L * 0;
  // dance groove: hip bounce + torso/head sway + arms pumping (bpm)
  const groove = (c, t, amp = 1, bpm = 112, o = {}) => { const w = t * bpm / 60 * Math.PI; c.hip.position.y += 0.09 * amp * Math.abs(Math.sin(w)); c.torso.rotation.z += 0.08 * amp * Math.sin(w * 0.5); c.torso.rotation.y += 0.12 * amp * Math.sin(w * 0.5 + 0.4);
    c.head.rotation.z += 0.1 * amp * Math.sin(w * 0.5 + 0.8); c.head.rotation.x += 0.05 * amp * Math.sin(w); if (o.arms !== false) { c.armR.piv.rotation.x += -0.3 * amp - 0.25 * amp * Math.sin(w); c.armL.piv.rotation.x += -0.3 * amp + 0.25 * amp * Math.sin(w); if (c.armR.elbow) { c.armR.elbow.rotation.x += -0.9 * amp; c.armL.elbow.rotation.x += -0.9 * amp; } c.armR.piv.rotation.z += -0.12 * amp; c.armL.piv.rotation.z += 0.12 * amp; }
    if (o.legs !== false && c.legR.knee) { c.legR.knee.rotation.x += 0.25 * amp * Math.max(0, Math.sin(w)); c.legL.knee.rotation.x += 0.25 * amp * Math.max(0, -Math.sin(w)); } };
  const nod = (c, t, amp = 1, hz = 0.75) => { c.head.rotation.x += 0.1 * amp * (0.5 + 0.5 * Math.sin(t * hz * Math.PI * 2)); c.head.rotation.z += 0.03 * amp * Math.sin(t * hz * Math.PI); };
  const headbang = (c, t, amp = 1) => { const w = t * 2.3 * Math.PI * 2; c.head.rotation.x += 0.3 * amp * Math.max(0, Math.sin(w)) - 0.05 * amp; c.torso.rotation.x += 0.06 * amp * Math.max(0, Math.sin(w - 0.4)); c.hip.position.y += 0.05 * amp * Math.abs(Math.sin(w)); };
  const breathe = (c, t, hz = 0.25, amt = 1) => { const b = Math.sin(t * hz * Math.PI * 2); const m = c.torsoMesh; m.userData.s0 ||= m.scale.clone(); m.scale.set(m.userData.s0.x * (1 + 0.035 * b * amt), m.userData.s0.y, m.userData.s0.z * (1 + 0.07 * b * amt)); return b; };
  // lying on her back on the sofa: yaw (head direction), roll toward camera. Root pivot = feet.
  // RECLINED on the sofa, propped on a big pillow (head end at -x): hips on the cushion, back tilted ~60°, thighs along the seat, head turned to the room
  const HIP = V(0.6, 1.95, -6.3); const REC = { yaw: Math.PI / 2, tilt: 1.05, roll: -0.3 };
  const recQ = () => new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), REC.yaw).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -REC.tilt)).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), REC.roll));
  const AXIS = V(0, 1, 0).applyQuaternion(recQ());
  const onSofa = (x, s) => { const c = AVO; put(x, s, c, 0, 0, 0); const q = recQ(); c.root.quaternion.copy(q); c.root.position.copy(HIP).addScaledVector(AXIS, -2.0 * c.root.scale.y);
    for (const L of [c.legR, c.legL]) { L.piv.rotation.x -= (Math.PI / 2 - REC.tilt) + 0.05; if (L.knee) L.knee.rotation.x += 0.12; } c.legR.piv.rotation.z -= 0.04; c.legL.piv.rotation.z += 0.04;
    c.head.rotation.y -= 0.55; c.head.rotation.x += 0.08; c.allowObst = new Set(['sofá', 'almofada']); c.root.updateMatrixWorld(true);
    const nr = V(0, 0, 1).applyQuaternion(q), sd = V(-1, 0, 0).applyQuaternion(q); const bl = HIP.clone().addScaledVector(AXIS, 0.85).addScaledVector(nr, 0.75);
    reach(c, c.armR, bl.clone().addScaledVector(sd, 0.3)); reach(c, c.armL, bl.clone().addScaledVector(sd, -0.3).addScaledVector(AXIS, 0.15)); return c; };
  const faceUp = (k = 0.55) => camera.up.copy(V(0, 1, 0).lerp(AXIS, k).normalize());
  const KNEEL = { x: -5.4, z: -4.0, ry: 1.35 };
  const kneel = (x, s, c, w = 1) => { put(x, s, c, KNEEL.x, KNEEL.z, KNEEL.ry); crouch(c, w); c.allowObst = new Set(['sofá']); return c; };
  const zzz = (x, s, p, amt = 1) => { const z = FX.zzz; s.add(z); z.position.copy(p); z.children.forEach(q => { const ph = (q.userData.ph + x.t * 0.4) % 1; q.position.set(0.4 + ph * 1.1, ph * 1.8, 0); q.scale.setScalar(0.4 + 0.4 * ph); q.material.opacity = Math.sin(ph * Math.PI) * amt; }); };
  const steam = (x, s, p, amt = 1, size = 0.8) => { const g = FX.steam; s.add(g); g.position.copy(p); g.children.forEach((h, i) => { const ph = (h.userData.ph + x.t * 0.7) % 1; h.position.set(Math.sin(ph * 6 + i) * 0.3 + ph * 0.6, ph * 3.0, 0); h.scale.setScalar(size * (0.4 + 1.2 * ph)); h.material.opacity = 0.75 * amt * Math.sin(ph * Math.PI); h.material.color.set('#ffffff'); }); };
  const leaves = (x, s, c0, amt = 1, spread = 8) => { const g = FX.leaves; s.add(g); g.position.copy(c0); g.children.forEach(l => { const ph = (l.userData.ph + x.t * 0.12) % 1; l.position.set(Math.cos(l.userData.a) * spread * 0.5 + Math.sin(ph * 6 + l.userData.a) * 0.8, 9 - ph * 10, Math.sin(l.userData.a) * spread * 0.35); l.rotation.set(ph * 9 + l.userData.a, ph * 5, ph * 7); l.visible = amt > 0; }); };
  const confetti = (x, s, c0, amt = 1, spread = 10) => { const g = FX.conf; s.add(g); g.position.copy(c0); g.children.forEach(l => { const ph = (l.userData.ph + x.t * 0.18) % 1; l.position.set(Math.cos(l.userData.a) * spread * 0.5 + Math.sin(ph * 6 + l.userData.a) * 0.6, 8 - ph * 9, Math.sin(l.userData.a) * spread * 0.4); l.rotation.set(ph * 11 + l.userData.a, ph * 7, ph * 9); l.visible = amt > 0; }); };
  const rockC = (s, c, t, amp = 1, hz = 0.45) => { const r = s.userData.rock; const a = 0.06 * amp * Math.sin(t * hz * Math.PI * 2); r.userData.body.rotation.x = a; if (c) { c.root.rotation.order = 'YXZ'; c.root.rotation.x = a; } };
  const rockSeat = s => { const r = s.userData.rock; r.updateMatrixWorld(true); const p = r.getWorldPosition(V(0, 0, 0)); return { x: p.x, z: p.z, ry: new THREE.Euler().setFromQuaternion(r.getWorldQuaternion(new THREE.Quaternion()), 'YXZ').y }; };
  const flash = (x, a, amt = 0.6, d = 0.25) => { grade.flash.value = Math.max(grade.flash.value, amt * (1 - seg(x.L, a, a + d)) * (x.L >= a ? 1 : 0)); };
  const mouthP = c => { c.root.updateMatrixWorld(true); return c.head.localToWorld(V(0, 0.45, 0.68)); };
  const handTo = (c, side, p, w = 1) => reach(c, c['arm' + side], p, w);
  const carry = (obj, c, side = 'R', off = V(0, 0, 0)) => { c.root.updateMatrixWorld(true); obj.position.copy(palm(c, side)).add(off); };
  const warm = (k = 1) => { tint(1 + 0.06 * k, 1 + 0.01 * k, 1 - 0.08 * k); };
  const cool = (k = 1) => { tint(1 - 0.06 * k, 1 - 0.01 * k, 1 + 0.07 * k); };
  const facing = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
  POSE15.joy = { arms: c => [[c.armR, c.torso, V(-1.55, 2.45, 0.85)], [c.armL, c.torso, V(1.55, 2.45, 0.85)]], head: [-0.18, 0, 0], torso: [-0.06, 0, 0], bounce: 0.05, face: { eyes: 'happy', mouth: 'laugh' } };
  POSE15.knead = { arms: c => [[c.armR, c.torso, V(-0.45, 0.55, 1.5)], [c.armL, c.torso, V(0.45, 0.55, 1.5)]], torso: [0.2, 0, 0], head: [0.15, 0, 0] };
  POSE15.speech = { arms: c => [[c.armR, c.torso, V(-1.5, 1.8, 0.65)], [c.armL, c.torso, V(1.5, 1.8, 0.65)]], head: [-0.08, 0, 0], face: { eyes: 'happy', mouth: 'grin' } };
  POSE15.presentL = { arms: c => [[c.armL, c.torso, V(1.6, 1.85, 1.0)]], head: [0, 0, -0.08] };
  POSE15.sit2 = { arms: c => [[c.armR, c.torso, V(-0.6, 0.35, 1.25)], [c.armL, c.torso, V(0.6, 0.35, 1.25)]] };
  // ======================= SHOTS =======================
  // STREET map: row A (his side) faces +z (sidewalk z 0..8), road z 8..24, row B (grandma's side, x=34, door 36.88) faces -z (sidewalk z 24..32).
  // bench (velho) at (-12, 5.6) facing +z; grandma's porch rocking chair (30, 29) facing -z; bakery x=-34 row A.
  const BENCH = { x: -15.6, z: 5.6, ry: 0 }, PORCH = { x: 30, z: 29.0, ry: Math.PI };
  const velhoBench = (x, s) => { sitAt(x, s, VELHO, BENCH); VELHO.allowObst = new Set(['banco']); return VELHO; };
  // 0 "Nesta cidade," — HIM walking toward camera on the sunny sidewalk; the man on the bench & a lady passing each have their OWN coloured notes
  at(0.0, 'abertura', x => { const s = S.street; const L = x.L + 0.5; put(x, s, N, 0, 0); walkPath(N, L, 0, 3, [-37, 2.6], [-28.0, 2.6], { stride: 2.3 }); N.setFace({ eyes: 'happy', mouth: 'grin' }); lookTo(N, camera.position, 0.45);
        const a = put(x, s, A[0], 0, 0); walkPath(a, L, 0, 3, [-46.5, 3.8], [-40.5, 3.8], { stride: 2.3 }); groove(a, x.t, 0.35, 110, { legs: false }); a.setFace({ eyes: 'happy', mouth: 'smile' }); a.noFrame = true; notes(x, s, 1, headP(a, 0.8), NC.a1, { n: 8, r: 0.9 });
    const h = headP(N); camPath(x, V(h.x + 8.2, 7.2, 10.4), V(h.x + 6.0, 4.9, 8.6), h.clone().add(V(-0.6, -0.6, 0)), h.clone().add(V(-0.8, -0.9, 0)), 44); return s; });
  // 1 "cada pessoa tem uma música" — a lady walks toward camera, pink notes swirling over her head; another passer-by with orange notes behind
  at(1.10, 'cada', x => { const s = S.street; const L = x.L + 0.4; const a = put(x, s, A[0], 0, 0); walkPath(a, L, 0, 2.2, [-4.0, 29.2], [-4.6, 25.8], { stride: 2.2 }); groove(a, x.t, 0.4, 110, { legs: false }); a.setFace({ eyes: 'happy', mouth: 'grin' }); notes(x, s, 0, headP(a, 0.7), NC.a1, { r: 1.1 });
    const b = put(x, s, A[1], 0, 0); walkPath(b, L, 0, 2.2, [6.5, 26.8], [2.0, 26.8], { stride: 2.3 }); b.setFace({ eyes: 'happy', mouth: 'smile' }); b.noFrame = true; notes(x, s, 1, headP(b, 0.7), NC.a2, { n: 9 });
    shot(x, headP(a, -0.7), V(0.3, 0.06, -1), 10.5, 40, { push: 0.14, orb: 0.06 }); return s; });
  // 2 "que só ela escuta." — close: eyes closed, bobbing to HER song; a kid beside her hears nothing ("?")
  at(2.55, 'escuta', x => { const s = S.street; const a = put(x, s, A[0], -4.4, 26.0, Math.PI + 0.25); alive(a, x.t, 1, 1); nod(a, x.t, 1.4, 1.1); groove(a, x.t, 0.3, 110, { legs: false }); a.setFace({ eyes: 'closed', mouth: 'grin' }); notes(x, s, 0, headP(a, 0.7), NC.a1, { r: 1.0 });
    const k = put(x, s, K[0], -8.0, 26.4, 1.75); alive(k, x.t, 1, 2); lookTo(k, headP(a), 0.8); k.setFace({ eyes: 'normal', mouth: 'flat', browUp: 1 }); pose15(k, 'shrug', gestW(x.L, 0.55, 9) * 0.8, x.t, { face: false }); bubble(x, s, FX.q, headP(k, 1.6), 0.5, 1.1);
    shot(x, headP(a, -0.5).lerp(headP(k, -0.5), 0.45), V(0.18, 0.04, -1), 12.6, 40, { push: 0.12, orb: -0.05 }); return s; });
  // 3 "E quando a música para," — the old man on the bench: his blue notes slow down… and drop
  at(4.03, 'para', x => { const s = S.street; velhoBench(x, s); alive(VELHO, x.t, 0.6, 3); const k = 1 - sm(seg(x.L, 0.2, 1.1)); nod(VELHO, x.t, k, 0.9); VELHO.setFace(x.L < 0.7 ? { eyes: 'happy', mouth: 'smile' } : { eyes: 'tired', mouth: 'flat' });
    notes(x, s, 0, headP(VELHO, 0.8), NC.velho, { tm: 4.03 * 0.32 + 0.32 * x.L * (1 - x.L / (2 * 1.0)) * (x.L < 1 ? 1 : 0) + (x.L >= 1 ? 0.16 : 0), fall: sm(seg(x.L, 0.55, 1.3)), r: 1.0 });
    shot(x, headP(VELHO, -0.9), V(0.25, 0.05, 1), 8.4, 40, { push: 0.15, orb: 0.05 }); return s; });
  // 4 "a pessoa dorme pra sempre." — eyes close, head droops, Z z z; camera cranes up and away (cool tint)
  at(5.33, 'dorme', x => { const s = S.street; velhoBench(x, s); const k = sm(seg(x.L, 0.0, 0.8)); VELHO.head.rotation.x += 0.42 * k; VELHO.head.rotation.z += 0.12 * k; VELHO.torso.rotation.x += 0.1 * k; VELHO.setFace({ eyes: 'closed', mouth: 'flat' }); breathe(VELHO, x.t, 0.25, 0.6);
    zzz(x, s, headP(VELHO, 0.5), sm(seg(x.L, 0.5, 0.9))); cool(sm(seg(x.L, 0.3, 1.5)) * 0.8); const h = headP(VELHO, -0.6); camPath(x, h.clone().add(V(2.2, 0.4, 6.4)), h.clone().add(V(4.2, 5.2, 10.6)), h, h.clone().add(V(0, -0.6, 0)), 40); return s; });
  // 5 "Hoje de manhã," — HIM walks along grandma's sidewalk toward her pink house (camera ahead, morning warm)
  at(7.25, 'manha', x => { const s = S.street; warm(0.8); const L = x.L + 0.3; put(x, s, N, 0, 0); walkPath(N, L, 0, 1.6, [11.4, 26.2], [15.8, 26.6], { stride: 2.2 }); N.setFace({ eyes: 'happy', mouth: 'smile' }); lookTo(N, camera.position, 0.3);
    const h = headP(N); camPath(x, V(h.x + 7.0, 4.8, 19.6), V(h.x + 5.2, 4.4, 20.8), h.clone().add(V(0.8, -0.5, 0.6)), h.clone().add(V(0.6, -0.6, 0.6)), 44); return s; });
  // 6 "a música da minha avó ficou mais lenta." — grandma in her rocking chair, humming; her golden notes slow down and dim (punch on "lenta")
  at(8.23, 'lenta', x => { const s = S.living; const st = rockSeat(s); sitAt(x, s, AVO, st); rockC(s, AVO, x.t, 1 - 0.6 * x.u, 0.5); alive(AVO, x.t, 0.6, 1); nod(AVO, x.t, 1 - 0.7 * x.u, 0.8); AVO.setFace({ eyes: 'closed', mouth: x.L < 1.3 ? 'smallo' : 'smile' });
    notes(x, s, 0, headP(AVO, 0.7), NC.avo, { tm: 8.23 * 0.3 + 0.3 * x.L - 0.22 * x.L * x.L / (2 * x.d), amt: 1 - 0.45 * x.u, r: 1.0 });
    shot(x, headP(AVO, -0.8), front(AVO, -0.15, 0.04), 8.6, 40, { push: 0.12, orb: 0.05, punch: 1.57, pk: 0.25 }); return s; });
  // 7 "Aqui dá pra reconhecer todo mundo" — three walkers, three grooves, three colours (travelling along the road)
  at(10.36, 'todos', x => { const s = S.street; const L = x.L + 0.6; const k = put(x, s, K[2], 0, 0); walkPath(k, L, 0, 3, [-7.5, 25.4], [-2.0, 25.4], { stride: 2.6 }); k.hip.position.y += 0.22 * Math.abs(Math.sin(x.t * 7)); k.setFace({ eyes: 'happy', mouth: 'laugh' }); notes(x, s, 2, headP(k, 0.7), NC.k, { n: 9 });
    const b2 = put(x, s, A[1], 0, 0); walkPath(b2, L, 0, 3, [-14.0, 27.4], [-8.2, 27.4], { stride: 2.6 }); groove(b2, x.t, 0.6, 120, { legs: false }); b2.setFace({ eyes: 'happy', mouth: 'grin' }); notes(x, s, 0, headP(b2, 0.7), NC.a2, { n: 9 });
    const c = put(x, s, A[2], 0, 0); walkPath(c, L, 0, 3, [-21.0, 29.2], [-16.0, 29.2], { stride: 2.0 }); c.torso.rotation.z += 0.1 * Math.sin(x.t * 3); c.head.rotation.z += 0.12 * Math.sin(x.t * 3 + 0.5); c.setFace({ eyes: 'closed', mouth: 'smile' }); notes(x, s, 1, headP(c, 0.7), NC.a3, { n: 9 });
    camPath(x, V(5.2, 5.0, 21.6), V(5.8, 4.6, 21.4), V(-9.0, 3.2, 27.4), V(-7.6, 3.2, 27.4), 42); return s; });
  // 8 "pelo jeito de andar." — low camera on a funky strut (orange notes bouncing)
  at(12.20, 'andar', x => { const s = S.street; const L = x.L + 0.3; const b = put(x, s, A[1], 0, 0); walkPath(b, L, 0, 1.6, [9.6, 26.4], [5.6, 26.4], { stride: 2.4 }); groove(b, x.t, 0.9, 120, { legs: false }); b.hip.position.y += 0.1 * Math.abs(Math.sin(x.t * 6.3)); b.setFace({ eyes: 'happy', mouth: 'grin' }); lookTo(b, camera.position, 0.4); notes(x, s, 0, headP(b, 0.7), NC.a2, { n: 10, speed: 0.45 });
    const p = b.root.position; camAt(x, V(p.x - 5.6, 1.5, p.z - 3.0), V(p.x, 3.4, p.z), 48); return s; });
  // 9 "O padeiro amassa o pão" — the baker kneading dough behind his counter, oven glowing behind
  const knead = (x, k = 1, bang = 0) => { const s = S.bakery; put(x, s, PAD, -1.2, -3.7, 0); alive(PAD, x.t, 0.6, 2); const w = x.t * 2.3 * Math.PI * 2; const push = 0.5 + 0.5 * Math.sin(w); pose15(PAD, 'knead', 1, x.t, { face: false }); PAD.torso.rotation.x += 0.1 * push * k;
    const d = s.userData.dough; d.userData.ball.scale.set(1 + 0.18 * push * k, 1 - 0.2 * push * k, 1 + 0.12 * push * k); d.position.y = 3.35 - 0.12 * push * k;
    const dp = d.getWorldPosition(V(0, 0, 0)); handTo(PAD, 'R', dp.clone().add(V(-0.42, 0.42 - 0.18 * push * k, 0.05 + 0.2 * push * k))); handTo(PAD, 'L', dp.clone().add(V(0.42, 0.42 - 0.18 * push * k, 0.05 + 0.2 * push * k))); if (bang) headbang(PAD, x.t, bang); return s; };
  at(13.35, 'padeiro', x => { const s = knead(x, 1, 0); PAD.setFace({ eyes: 'happy', mouth: 'smile' }); notes(x, s, 0, headP(PAD, 1.0), NC.pad, { n: 6, speed: 0.6, r: 1.0 });
    shot(x, headP(PAD, -1.6), V(0.28, 0.3, 1), 10.6, 40, { push: 0.14, orb: 0.06 }); return s; });
  // 10 "no ritmo de um rock que só ele ouve." — headbanging while kneading, red notes jumping (punch on "rock")
  at(14.44, 'rock', x => { const s = knead(x, 1.3, sm(seg(x.L, 0.3, 0.8))); PAD.setFace(x.L > 0.8 ? { eyes: 'closed', mouth: 'grin' } : { eyes: 'happy', mouth: 'smile' }); notes(x, s, 0, headP(PAD, 0.7), NC.pad, { n: 12, speed: 0.8, r: 1.3, up: 2.4 });
    shot(x, headP(PAD, -0.9), V(-0.45, 0.08, 1), 12.6, 42, { push: 0.1, orb: -0.07, punch: 0.84, pk: 0.18 }); return s; });
  // 11 "A prefeita dança no meio dos discursos" — the mayor at the podium: speaking AND dancing, purple notes; crowd listening
  const crowd = (x, s, list) => list.forEach(([c, px, pz, sd]) => { put(x, s, c, px, pz, Math.PI + facing(V(px, 0, pz), V(0, 0, 15.4)) - Math.PI); alive(c, x.t, 1, sd); c.noFrame = true; c.setFace({ eyes: 'normal', mouth: 'smile' }); });
  const mayorPod = (x, s, dance = 1) => { put(x, s, PREF, 0, 14.4, 0); alive(PREF, x.t, 1, 1); groove(PREF, x.t, dance, 118, { arms: false, legs: false }); talk(PREF, x.t, 1); pose15(PREF, 'speech', gestW(x.L, 0.1, 99) * (0.75 + 0.25 * Math.sin(x.t * 6.2)), x.t, { face: false }); PREF.setFace({ eyes: 'happy', mouth: 'grin' }); notes(x, s, 0, headP(PREF, 0.8), NC.pref, { n: 10, speed: 0.5 }); };
  at(16.78, 'prefeita', x => { const s = S.hall; mayorPod(x, s, 1); crowd(x, s, [[K[0], -5.2, 22.0, 1], [A[3], 5.0, 22.6, 2], [K[3], -2.6, 25.5, 3], [A[1], 3.2, 26.4, 4]]);
    shot(x, headP(PREF, -1.2), V(0.12, 0.1, 1), 11.4, 40, { push: 0.14, orb: 0.05, punch: 0.73, pk: 0.22 }); return s; });
  // 12 "sem perceber." — close: she keeps dancing, eyes shut, happy; her assistant behind sweats and shrugs
  at(18.97, 'perceber', x => { const s = S.hall; mayorPod(x, s, 1.2); PREF.setFace({ eyes: 'closed', mouth: 'grin' }); const a = put(x, s, A[2], 3.4, 12.6, -0.3); alive(a, x.t, 1, 2); a.setFace({ eyes: 'normal', mouth: 'grimace', sweat: 1 }); lookTo(a, headP(PREF), 0.7); pose15(a, 'shrug', gestW(x.L, 0.15, 9), x.t, { face: false });
    shot(x, headP(PREF, -0.5).lerp(headP(a, -0.5), 0.4), V(-0.12, 0.06, 1), 10.0, 40, { push: 0.16, orb: -0.06 }); return s; });
  // 13 "E o professor de matemática" — the teacher at the green board (math on it), kids at their desks
  const classKids = (x, s, laugh = 0) => { const D_ = s.userData.desks; [[K[1], 3], [K[2], 4], [K[4], 5]].forEach(([c, i], j) => { sitAt(x, s, c, D_[i]); alive(c, x.t, 0.6, j); c.noFrame = true; c.allowObst = new Set(['cadeira', 'carteira']); if (laugh) { pose15(c, 'laugh', laugh, x.t, {}); } else c.setFace({ eyes: 'normal', mouth: 'smile' }); }); };
  at(19.98, 'professor', x => { const s = S.classroom; put(x, s, PROF, 6.0, -7.0, -0.35); alive(PROF, x.t, 1, 1); handTo(PROF, 'R', V(3.9, 6.2, -8.9), gestW(x.L, 0.1, 9)); lookTo(PROF, camera.position, 0.6); PROF.setFace({ eyes: 'happy', mouth: 'smile' }); classKids(x, s);
    shot(x, headP(PROF, -1.6).add(V(-1.6, 0, 0)), V(0.1, 0.12, 1), 12.6, 42, { push: 0.12, orb: 0.04 }); return s; });
  // 14 "só escuta uma flauta," — close: eyes closed, gently swaying to the flute in his head (green notes)
  at(21.15, 'flauta', x => { const s = S.classroom; put(x, s, PROF, 6.0, -7.0, -0.35); alive(PROF, x.t, 1, 1); PROF.torso.rotation.z += 0.07 * Math.sin(x.t * 2.6); PROF.head.rotation.z += 0.12 * Math.sin(x.t * 2.6 + 0.6); PROF.setFace({ eyes: 'closed', mouth: 'smile' });     notes(x, s, 0, headP(PROF, 0.7), NC.prof, { n: 10, speed: 0.4 }); shot(x, headP(PROF, -0.5), front(PROF, 0.2, 0.05), 6.6, 40, { push: 0.14, orb: 0.06 }); return s; });
  // 15 "por isso dá aula assobiando." — he WHISTLES while pointing at the board; green notes fly out of his mouth; the class laughs
  at(22.83, 'assobiando', x => { const s = S.classroom; put(x, s, PROF, 6.0, -7.0, -0.35); alive(PROF, x.t, 1, 1); handTo(PROF, 'R', V(3.9, 6.2, -8.9), gestW(x.L, 0.0, 9)); PROF.setFace({ eyes: 'happy', mouth: 'smallo' }); PROF.head.rotation.z += 0.08 * Math.sin(x.t * 5);
    notes(x, s, 0, mouthP(PROF), NC.prof, { to: mouthP(PROF).add(V(-3.0, 1.6, 5.0)), n: 9, speed: 0.55, arc: 0.6 }); classKids(x, s, sm(seg(x.L, 0.6, 1.0)));
    shot(x, headP(PROF, -1.0).add(V(-1.2, 0, 1.4)), V(-0.35, 0.1, 1), 11.0, 42, { push: 0.14, orb: 0.05 }); return s; });
  // 16 "A minha avó sempre foi a pessoa" — her kitchen: grandma cooking, laughing, bright golden notes; HIM at her side
  at(24.35, 'avo', x => { const s = S.kitchen; put(x, s, AVO, 1.6, -5.4, 0.3); alive(AVO, x.t, 1, 1); pose15(AVO, 'laugh', gestW(x.L, 0.2, 9), x.t); notes(x, s, 0, headP(AVO, 0.7), NC.avo, { n: 12, speed: 0.4 });
    put(x, s, N, 5.8, -3.6, -1.2); alive(N, x.t, 1, 2); lookTo(N, headP(AVO), 0.45); N.noFrame = true; N.setFace({ eyes: 'happy', mouth: 'grin' });
    shot(x, headP(AVO, -0.9).lerp(headP(N, -0.9), 0.5), V(0.1, 0.08, 1), 13.0, 42, { push: 0.15, orb: 0.06 }); return s; });
  // 17 "mais alegre que eu conheço." — she throws her arms open in joy, hearts pop, HIM laughs
  at(25.97, 'alegre', x => { const s = S.kitchen; put(x, s, AVO, 1.6, -5.4, 0.3); alive(AVO, x.t, 1, 1); pose15(AVO, 'joy', gestW(x.L, 0.1, 9), x.t); hearts(x, s, headP(AVO, 0.6), sm(seg(x.L, 0.2, 0.5)), 1.4); notes(x, s, 0, headP(AVO, 0.8), NC.avo, { n: 12, speed: 0.45, r: 1.3 });
    put(x, s, N, 6.0, -3.4, -1.2); alive(N, x.t, 1, 2); pose15(N, 'laugh', gestW(x.L, 0.3, 9), x.t); lookTo(N, headP(AVO), 0.5); N.noFrame = true;
    shot(x, headP(AVO, -0.9).lerp(headP(N, -0.9), 0.25), V(-0.15, 0.0, 1), 12.6, 42, { push: 0.15, orb: -0.06 }); return s; });
  // 18 "Cantarola o dia inteiro" — in front of her pink house, swaying, eyes closed, golden notes in the sun
  const avoPorch = (x, s, sway = 1) => { put(x, s, AVO, 33.6, 27.0, Math.PI - 0.15); alive(AVO, x.t, 1, 1); AVO.torso.rotation.z += 0.07 * sway * Math.sin(x.t * 2.4); AVO.head.rotation.z += 0.1 * sway * Math.sin(x.t * 2.4 + 0.6); AVO.hip.position.y += 0.04 * sway * Math.abs(Math.sin(x.t * 2.4)); return AVO; };
  at(27.56, 'cantarola', x => { const s = S.street; warm(0.6); avoPorch(x, s); AVO.setFace({ eyes: 'closed', mouth: x.t % 1.2 < 0.6 ? 'smallo' : 'smile' }); pose15(AVO, 'sit2', 0.0, x.t); notes(x, s, 0, headP(AVO, 0.7), NC.avo, { n: 12, speed: 0.4 });
    shot(x, headP(AVO, -1.2), V(0.3, 0.12, -1), 10.4, 40, { push: 0.14, orb: 0.06 }); return s; });
  // 19 "uma melodia que ninguém reconhece." — two neighbours stop, look at her and shrug ("?")
  at(29.00, 'ninguem', x => { const s = S.street; avoPorch(x, s, 0.8); AVO.setFace({ eyes: 'closed', mouth: 'smallo' }); notes(x, s, 0, headP(AVO, 0.7), NC.avo, { n: 10, speed: 0.4 });
    const L = x.L + 0.2; const b2 = put(x, s, A[1], 0, 0); walkPath(b2, L, 0, 0.8, [26.8, 23.4], [29.4, 24.0], { stride: 2.2 }); const c = put(x, s, A[3], 0, 0); walkPath(c, L, 0, 0.8, [40.6, 24.0], [37.8, 24.4], { stride: 2.2 });
    for (const [p, sd, ry] of [[b2, 1, 2.3], [c, 2, -2.3]]) { p.noFrame = L < 1.0; const k = sm(seg(L, 0.7, 1.2)); p.root.rotation.y = mix(p.root.rotation.y, ry, k); alive(p, x.t, 1, sd); if (L > 0.85) lookTo(p, headP(AVO), sm(seg(L, 0.85, 1.3))); if (p === b2) pose15(p, 'shrug', gestW(L, 1.0, 9) * 0.85, x.t, { face: false }); p.setFace({ eyes: 'normal', mouth: 'flat', browUp: 1 }); }
    bubble(x, s, FX.q, headP(b2, 1.6), 0.9, 1.1); bubble(x, s, FX.dots, headP(c, 1.6), 1.15, 1.2);
    camAt(x, V(33.6, 5.0, 5.0).lerp(V(33.6, 4.8, 6.6), eio(x.u)), V(33.6, 3.6, 25.4), 46); return s; });
  // 20 "Mas nunca dança nas festas." — the town party: everyone dancing with their colours; grandma sits still in her chair, smiling
  const DANCERS = () => [[K[0], -4.2, 20.6, NC.k], [A[0], 1.8, 19.6, NC.a1], [K[1], -1.0, 24.2, NC.a3], [A[1], 4.4, 23.8, NC.a2], [N, 6.8, 19.6, NC.n]];
  const party = (x, s, o = {}) => { DANCERS().forEach(([c, px, pz, col], i) => { if (o.skip?.includes(c)) return; put(x, s, c, px, pz, facing(V(px, 0, pz), V(-2, 0, 30)) + Math.sin(x.t * 1.3 + i) * 0.4); groove(c, x.t + i * 0.13, 1, 112 + i * 4); c.setFace({ eyes: i % 2 ? 'closed' : 'happy', mouth: 'grin' }); c.noFrame = !!o.noFrame; if (c !== N) notes(x, s, 1 + i, headP(c, 0.7), col, { n: o.n ?? 8, speed: 0.45 }); }); };
  const avoChair = (x, s) => { const st = s.userData.chair; sitAt(x, s, AVO, st); alive(AVO, x.t, 0.6, 1); return AVO; };
  at(31.15, 'festa', x => { const s = S.hall; party(x, s, { noFrame: true }); avoChair(x, s); AVO.setFace({ eyes: 'happy', mouth: 'smile' }); notes(x, s, 0, headP(AVO, 0.6), NC.avo, { n: 5, speed: 0.2 }); confetti(x, s, V(1, 0, 22), 1, 14);
    camPath(x, V(-1.0, 6.2, 37.0), V(-3.0, 5.6, 34.0), V(-6.4, 3.0, 21.8), V(-7.0, 3.0, 22.0), 46); return s; });
  // 21 "Só balança a cabeça, de leve," — close: her head nodding softly to the beat
  at(33.00, 'balanca', x => { const s = S.hall; party(x, s, { noFrame: true, n: 6 }); avoChair(x, s); nod(AVO, x.t, 1.0, 0.9); AVO.setFace({ eyes: 'happy', mouth: 'smile' }); notes(x, s, 0, headP(AVO, 0.6), NC.avo, { n: 5, speed: 0.2, r: 0.8 });
    shot(x, headP(AVO, -0.6), front(AVO, 0.1, 0.06), 6.4, 40, { push: 0.14, orb: 0.07 }); return s; });
  // 22 "olhando pra mim." — over her shoulder: HIM dancing, turns to her and grins
  at(34.93, 'mim', x => { const s = S.hall; party(x, s, { skip: [N], noFrame: true, n: 5 }); avoChair(x, s); nod(AVO, x.t, 1, 0.9); AVO.noFrame = true; put(x, s, N, -4.8, 28.4, facing(V(-4.8, 0, 28.4), V(-9.5, 0, 22.5)) - 0.35); groove(N, x.t, 1, 116); N.setFace({ eyes: 'happy', mouth: 'grin' }); lookTo(N, headP(AVO), sm(seg(x.L, 0.1, 0.45)));
    const h = headP(AVO, 0.1); const ry = AVO.root.rotation.y, f = V(Math.sin(ry), 0, Math.cos(ry)), rt = V(-Math.cos(ry), 0, Math.sin(ry)); camAt(x, h.clone().addScaledVector(f, -mix(2.4, 1.8, eio(x.u))).addScaledVector(rt, -1.7).add(V(0, 0.5, 0)), headP(N, -0.5), 36); return s; });
  // 23-34 the week: calendar + her slowing down
  at(35.73, 'segunda', x => calShot(x, 'DOMINGO', 1, 'SEGUNDA', 2, '#2a62d8'));
  // 24 "ela começou a andar mais devagar." — slow steps on the sidewalk, HIM slows down and looks back at her
  at(36.58, 'devagar', x => { const s = S.street; const L = x.L + 0.4; put(x, s, AVO, 0, 0); walkPath(AVO, L, 0, 2.4, [52.4, 25.6], [49.4, 25.6], { stride: 1.5 }); AVO.torso.rotation.x += 0.12; AVO.head.rotation.x += 0.08; AVO.setFace({ eyes: 'tired', mouth: 'flat' });
    put(x, s, N, 0, 0); walkPath(N, L, 0, 1.4, [51.0, 29.3], [47.8, 29.3], { stride: 2.2 }); N.noFrame = true; if (L > 1.4) { alive(N, x.t, 1, 2); N.root.rotation.y = mix(-Math.PI / 2, facing(N.root.position, AVO.root.position), sm(seg(L, 1.4, 1.9))); } lookTo(N, headP(AVO), sm(seg(L, 1.2, 1.8))); N.setFace({ eyes: 'normal', mouth: 'flat', browUp: 1 });
    const c = AVO.root.position; camAt(x, V(c.x - 6.0 - 1.0 * x.u, 4.8, 16.6), V(c.x - 1.2, 3.2, 26.6), 42); return s; });
  // 25 "Eu achei que era o joelho." — HIM crouches and points at her knee, "?"
  at(38.49, 'joelho', x => { const s = S.street; put(x, s, AVO, 45.6, 25.2, 1.2); AVO.noFrame = true; alive(AVO, x.t, 1, 1); AVO.setFace({ eyes: 'tired', mouth: 'smile' }); lookTo(AVO, headP(N), 0.6);
    put(x, s, N, 48.4, 28.2, -2.4); crouch(N, sm(seg(x.L, 0.0, 0.35))); alive(N, x.t, 1, 2); N.root.updateMatrixWorld(true); const knee = AVO.legR.knee.getWorldPosition(V(0, 0, 0)); handTo(N, 'L', knee.clone().lerp(N.torso.getWorldPosition(V(0, 0, 0)), 0.45), gestW(x.L, 0.3, 9)); lookTo(N, knee, 1); N.setFace({ eyes: 'normal', mouth: 'flat', browUp: 1 }); bubble(x, s, FX.q, headP(N, 1.4), 0.55, 1.0);
    camAt(x, V(49.6, 4.6, 18.6).lerp(V(49.0, 4.2, 19.8), eio(x.u)), headP(N, -0.8).lerp(knee, 0.3), 42); return s; });
  at(39.76, 'terca', x => calShot(x, 'SEGUNDA', 2, 'TERÇA', 3, '#e8283a', { orb: -0.06 }));
  // 27 "esqueceu o chá no fogo." — the kettle boils & steams on the flame… pull back: grandma dozing at the table
  at(40.58, 'cha', x => { const s = S.kitchen; const kt = s.userData.stove.userData.kettle; kt.updateMatrixWorld(true); const kp = kt.getWorldPosition(V(0, 0, 0)); kt.position.y = 2.88 + 0.03 * Math.abs(Math.sin(x.t * 30)); const sp_ = s.userData.stove.userData.spout.getWorldPosition(V(0, 0, 0)); steam(x, s, sp_.add(V(0, 0.4, 0.3)), 1, 0.9);
    const st = s.userData.seats[0]; sitAt(x, s, AVO, st); AVO.noFrame = x.L < 1.0; AVO.head.rotation.x += 0.35; AVO.head.rotation.z += 0.1; AVO.setFace({ eyes: 'closed', mouth: 'flat' }); breathe(AVO, x.t, 0.3); zzz(x, s, headP(AVO, 0.5), sm(seg(x.L, 0.6, 1.0)));
    camPath(x, kp.clone().add(V(-1.6, 1.4, 4.4)), V(-4.6, 4.8, 7.2), kp.clone().add(V(0, 0.6, 0)), V(1.6, 3.2, -3.4), 42); return s; });
  at(42.01, 'quarta', x => calShot(x, 'TERÇA', 3, 'QUARTA', 4, '#3ab04a'));
  // 29 "só saía da cama" — she sits on the edge of the bed and pushes herself up, slowly
  at(42.77, 'cama', x => { const s = S.bedroom; const k = sm(seg(x.L, 0.25, 0.95)); put(x, s, AVO, mix(1.9, 3.3, k), -4.4, Math.PI / 2); sit15(AVO, 1.85, 1 - k); AVO.allowObst = new Set(['cama']); AVO.torso.rotation.x += 0.3 * Math.sin(k * Math.PI); alive(AVO, x.t, 0.6, 1); AVO.setFace({ eyes: 'tired', mouth: 'flat' }); if (k < 0.5) lap(AVO, 1 - k * 2);
    shot(x, headP(AVO, -1.2), V(1, 0.1, 0.5), 9.4, 42, { push: 0.14, orb: 0.06 }); return s; });
  // 30 "pra sentar na varanda," — on her porch, in the rocking chair, rocking slowly
  at(43.74, 'varanda', x => { const s = S.street; warm(0.5); sitAt(x, s, AVO, PORCH); rockC(s, AVO, x.t, 1, 0.4); alive(AVO, x.t, 0.5, 1); AVO.setFace({ eyes: 'tired', mouth: 'smile' }); notes(x, s, 0, headP(AVO, 0.6), NC.avo, { n: 4, speed: 0.15, amt: 0.7 });
    shot(x, headP(AVO, -1.4), V(-0.25, 0.14, -1), 10.4, 42, { push: 0.14, orb: 0.06 }); return s; });
  // 31 "de olhos fechados, ouvindo." — close: eyes closed, listening, a few slow notes, leaves drifting
  at(45.04, 'ouvindo', x => { const s = S.street; warm(0.5); sitAt(x, s, AVO, PORCH); rockC(s, AVO, x.t, 0.7, 0.35); alive(AVO, x.t, 0.4, 1); AVO.setFace({ eyes: 'closed', mouth: 'smile' }); AVO.head.rotation.z += 0.08; notes(x, s, 0, headP(AVO, 0.6), NC.avo, { n: 4, speed: 0.1, amt: 0.6, r: 0.8 }); leaves(x, s, V(30, 0, 26), 1, 10);
    shot(x, headP(AVO, -0.4), V(0.2, 0.06, -1), 6.2, 40, { push: 0.12, orb: -0.05 }); return s; });
  at(47.01, 'quinta', x => calShot(x, 'QUARTA', 4, 'QUINTA', 5, '#f4a03a'));
  // 33 "parou de cantarolar." — the last golden note sinks and fades; her mouth closes
  at(47.76, 'parou', x => { const s = S.street; sitAt(x, s, AVO, PORCH); rockC(s, AVO, x.t, 0.3 * (1 - x.u), 0.35); AVO.setFace({ eyes: 'closed', mouth: 'flat' }); cool(sm(seg(x.L, 0.3, 1.0)) * 0.6); notes(x, s, 0, headP(AVO, 0.4), NC.avo, { n: 3, tm: 47.76 * 0.1, fall: sm(seg(x.L, 0.1, 1.1)), r: 0.7 });
    shot(x, headP(AVO, -0.1), V(-0.25, 0.08, -1), 5.6, 40, { push: 0.15, orb: 0.06 }); return s; });
  at(48.89, 'sexta', x => calShot(x, 'QUINTA', 5, 'SEXTA', 6, '#b84ae8'));
  // 35 "ela deitou no sofá," — lying on her long pink sofa, high angle, slow push
  at(49.76, 'deitou', x => { const s = S.living; onSofa(x, s); AVO.setFace({ eyes: 'tired', mouth: 'flat' }); breathe(AVO, x.t, 0.25); cool(0.3);
    shot(x, headP(AVO, -0.6).lerp(HIP, 0.45), V(0.15, 0.4, 1), 10.4, 42, { push: 0.15, orb: 0.05 }); return s; });
  // 36 "segurou a minha mão e disse:" — close on the hands: hers takes his (HIM kneeling by the sofa)
  const MEET = V(-3.4, 2.45, -4.7); const handsMeet = (x, s, w) => { N.noCollide = new Set(['avo']); handTo(AVO, 'R', MEET.clone().add(V(-0.1, -0.04, -0.16)), w); handTo(N, 'L', MEET.clone().add(V(-0.16, 0.04, 0.1)), w); return MEET.clone(); };
  at(51.00, 'mao', x => { const s = S.living; onSofa(x, s); AVO.setFace({ eyes: 'tired', mouth: 'smile' }); breathe(AVO, x.t, 0.25); kneel(x, s, N); alive(N, x.t, 0.5, 2); N.setFace({ eyes: 'sad', mouth: 'frown' }); N.noFrame = true; AVO.noFrame = true; lookTo(N, headP(AVO), 0.45);
    const m = handsMeet(x, s, sm(seg(x.L, 0.05, 0.6))); camPath(x, m.clone().add(V(1.6, 1.2, 2.8)), m.clone().add(V(3.0, 2.4, 4.2)), m, m.clone().lerp(headP(AVO), 0.5), 40); return s; });
  // 37 "Tá acabando, meu bem." — close on her face: tired, a weak, tender smile, speaking softly
  at(52.62, 'acabando', x => { const s = S.living; onSofa(x, s); kneel(x, s, N); N.noFrame = true; handsMeet(x, s, 1); breathe(AVO, x.t, 0.22); AVO.setFace({ eyes: 'tired', mouth: 'smile' }); talk(AVO, x.t, x.L < 1.1 ? 0.6 : 0); lookTo(AVO, headP(N), 0.5); cool(0.3);
    faceUp(); shot(x, headP(AVO, -0.2), V(0.35, 0.45, 1), 4.8, 40, { push: 0.15, orb: 0.05 }); return s; });
  // 38 "Eu entrei em pânico." — HIM jumps up, eyes like plates, mouth wide, sweat; red pulse + punch
  at(53.94, 'panico', x => { const s = S.living; onSofa(x, s); AVO.noFrame = true; put(x, s, N, -5.2, -1.4, 0.4); alive(N, x.t, 1, 2); startle(N, x.L, 0.08, 1); pose15(N, 'armsOpen', gestW(x.L, 0.25, 9), x.t); N.setFace({ eyes: 'circle', mouth: 'scream', sweat: 1, brow: -0.8 }); N.torso.rotation.z += 0.03 * Math.sin(x.t * 40);
    tint(1.08 + 0.05 * Math.sin(x.t * 9), 0.94, 0.94); shot(x, headP(N, -0.5), front(N, -0.2, 0.04), 6.2, 42, { push: 0.1, orb: 0.05, punch: 0.1, pk: 0.3 }); return s; });
  // 39 "Corri pela cidade pedindo ajuda." — HIM running toward camera down the street, arms pumping
  at(55.11, 'corri', x => { const s = S.street; const L = x.L + 0.2; put(x, s, N, 0, 0); walkPath(N, L, 0, 2.0, [8.0, 16.4], [-4.0, 16.4], { stride: 3.4, run: 1 }); N.torso.rotation.x += 0.22; N.setFace({ eyes: 'wide', mouth: 'o', sweat: 1 }); lookTo(N, camera.position, 0.4);
    const p = N.root.position; camAt(x, V(p.x - 8.8, 4.0, p.z - 1.6), V(p.x, 3.4, p.z), 44); return s; });
  // 40 "O padeiro me deu pão." — over HIS shoulder: the baker hands him a loaf across the counter
  at(56.75, 'pao', x => { const s = S.bakery; put(x, s, PAD, -1.2, -3.7, 0); alive(PAD, x.t, 1, 2); PAD.setFace({ eyes: 'happy', mouth: 'grin' }); const k = sm(seg(x.L, 0.25, 0.9)); const hp = V(-1.2, 3.75, mix(-1.4, -0.1, k));
    handTo(PAD, 'R', hp.clone().add(V(-0.45, 0, 0)), 1); handTo(PAD, 'L', hp.clone().add(V(0.45, 0, 0)), 1); s.add(P.bread); P.bread.position.copy(hp).add(V(0, 0.35, 0)); P.bread.rotation.set(0, 0, 0);
    put(x, s, N, -0.2, 2.6, Math.PI - 0.25); alive(N, x.t, 1, 1); N.noFrame = true; N.setFace({ eyes: 'normal', mouth: 'o' }); handTo(N, 'R', hp.clone().add(V(0.2, -0.1, 0.5)), sm(seg(x.L, 0.6, 1.0)));
    const h = headP(N); camAt(x, h.clone().add(V(2.6, 1.6, 2.8)).lerp(h.clone().add(V(2.2, 1.3, 2.0)), eio(x.u)), headP(PAD, -1.4), 40); return s; });
  // 41 "A prefeita me deu um discurso." — she lectures HIM with big gestures; he's tired, sweating
  at(58.27, 'discurso', x => { const s = S.hall; put(x, s, PREF, -2.6, 21.0, 0.95); alive(PREF, x.t, 1, 1); talk(PREF, x.t, 1); pose15(PREF, 'speech', gestW(x.L, 0.1, 9) * (0.8 + 0.2 * Math.sin(x.t * 5)), x.t, { face: false }); PREF.setFace({ eyes: 'happy', mouth: 'grin' }); groove(PREF, x.t, 0.4, 118, { arms: false, legs: false }); notes(x, s, 0, headP(PREF, 0.8), NC.pref, { n: 8, speed: 0.5 });
    put(x, s, N, 1.8, 22.4, -1.75); alive(N, x.t, 1, 2); N.setFace({ eyes: 'tired', mouth: 'flat', sweat: 1 }); lookTo(N, headP(PREF), 0.6); pose15(N, 'sad', 0.4, x.t, { face: false });
    shot(x, headP(PREF, -0.9).lerp(headP(N, -0.9), 0.5), V(0.05, 0.08, 1), 14.2, 42, { push: 0.14, orb: 0.05 }); return s; });
  // 42 "O professor tocou a flauta dele pra ela." — the teacher whistles, his green notes float to grandma on the sofa; HIM hopeful
  at(59.92, 'flautaavo', x => { const s = S.living; onSofa(x, s); AVO.setFace({ eyes: 'closed', mouth: 'flat' }); breathe(AVO, x.t, 0.22); put(x, s, PROF, 2.6, -2.6, -2.2); alive(PROF, x.t, 1, 1); PROF.setFace({ eyes: 'closed', mouth: 'smallo' }); PROF.torso.rotation.z += 0.06 * Math.sin(x.t * 2.6);
    notes(x, s, 0, mouthP(PROF), NC.prof, { to: headP(AVO, 0.3), n: 10, speed: 0.4, arc: 0.9 }); put(x, s, N, -7.4, 2.6, 2.6); alive(N, x.t, 1, 2); N.setFace({ eyes: 'happy', mouth: 'smile' }); lookTo(N, headP(AVO), 0.6); N.noFrame = true;
    camPath(x, V(-0.4, 5.8, 8.0), V(-0.2, 5.2, 6.6), V(0.2, 3.4, -4.2), V(0.3, 3.4, -4.2), 46); return s; });
  // 43 "Nada funcionou." — the three helpers around the sofa: shrug, shake heads, sad; her notes don't come back
  at(62.36, 'nada', x => { const s = S.living; onSofa(x, s); AVO.setFace({ eyes: 'closed', mouth: 'flat' }); breathe(AVO, x.t, 0.2); AVO.noFrame = true; cool(0.4);
    const CAM = V(12.8, 5.6, 4.0); PAD.noFrame = true; const H = [[PAD, 8.7, -0.7, 0, 'shrug'], [PREF, 4.9, -1.3, 0, 'sad'], [PROF, 1.1, -2.0, 0, 'shrug']]; H.forEach(([c, px, pz, ry, g], i) => { put(x, s, c, px, pz, facing(V(px, 0, pz), CAM) - 0.25); alive(c, x.t, 1, i); pose15(c, g, gestW(x.L, 0.15 + i * 0.12, 9), x.t); c.head.rotation.y += 0.25 * Math.sin(x.t * 7) * sm(seg(x.L, 0.3, 0.6)) * (i === 1 ? 1 : 0); c.setFace({ eyes: 'sad', mouth: 'frown' }); });
    notes(x, s, 1, headP(PROF, 0.4), NC.prof, { n: 6, tm: 62.0 * 0.4, fall: sm(seg(x.L, 0.0, 0.9)) });
    camAt(x, CAM.clone().lerp(V(12.0, 5.2, 3.2), eio(x.u)), V(4.2, 3.4, -2.2), 48); return s; });
  // 44 "Cada vez que eu voltava," — HIM runs back to her (door open), again and again
  at(63.57, 'voltava', x => { const s = S.street; s.userData.gran.door.set(1); const L = x.L + 0.25; put(x, s, N, 0, 0); walkPath(N, L, 0, 1.5, [27.0, 18.6], [33.0, 25.0], { stride: 3.3, run: 1 }); N.torso.rotation.x += 0.18; N.setFace({ eyes: 'wide', mouth: 'o', sweat: 1 });
    const p = N.root.position; camAt(x, V(p.x + 7.6, 4.2, p.z - 5.4), V(p.x + 0.6, 3.0, p.z + 1.2), 44); return s; });
  // 45 "a respiração dela estava mais lenta." — top-down on her: the chest rises… slower, slower
  at(64.94, 'respiracao', x => { const s = S.living; onSofa(x, s); AVO.setFace({ eyes: 'closed', mouth: 'flat' }); breathe(AVO, x.t, 0.32 - 0.12 * x.u, 1.4); cool(0.4); grade.vig.value = 0.45;
    faceUp(0.4); shot(x, headP(AVO, -0.7), V(0.3, 0.7, 1), 6.2, 40, { push: 0.12, orb: 0.06 }); return s; });
  // 46 "Eu perguntei: que música é essa, vó?" — HIM kneeling by her head, asking softly
  at(67.06, 'perguntei', x => { const s = S.living; onSofa(x, s); AVO.setFace({ eyes: 'closed', mouth: 'flat' }); breathe(AVO, x.t, 0.2); kneel(x, s, N); handsMeet(x, s, 1); alive(N, x.t, 0.6, 2); talk(N, x.t, x.L > 0.6 ? 1 : 0); N.setFace({ eyes: 'sad', mouth: 'frown', brow: -0.4 }); lookTo(N, headP(AVO), 0.45); N.head.rotation.z += 0.12;
    AVO.noFrame = true; shot(x, headP(N, -0.6).lerp(headP(AVO), 0.25), V(0.75, 0.3, 0.65), 9.0, 40, { push: 0.15, orb: 0.06 }); return s; });
  // 47 "Ela sorriu, de olhos fechados," — her face: eyes closed, a slow smile blooms
  at(69.06, 'sorriu', x => { const s = S.living; onSofa(x, s); kneel(x, s, N); N.noFrame = true; handsMeet(x, s, 1); breathe(AVO, x.t, 0.2); AVO.setFace({ eyes: 'closed', mouth: x.L < 0.25 ? 'flat' : 'smile', blush: 0.4 * sm(seg(x.L, 0.3, 0.8)) }); warm(0.4);
    faceUp(); shot(x, headP(AVO, -0.1), V(0.35, 0.45, 1), 4.6, 40, { push: 0.14, orb: -0.06 }); return s; });
  // 48 "e cantarolou baixinho a melodia dela." — tiny golden notes leave her lips and float to HIM (camera follows them)
  at(71.10, 'cantarolou', x => { const s = S.living; onSofa(x, s); kneel(x, s, N); handsMeet(x, s, 1); alive(N, x.t, 0.5, 2); breathe(AVO, x.t, 0.2); AVO.setFace({ eyes: 'closed', mouth: x.t % 0.9 < 0.5 ? 'smallo' : 'smile' }); N.setFace({ eyes: 'wide', mouth: 'smallo' }); lookTo(N, headP(AVO), 0.45); warm(0.5);
    notes(x, s, 0, mouthP(AVO), NC.avo, { to: headP(N, 0.2), n: 7, speed: 0.22, arc: 0.7, size: 0.35, wob: 0.2 }); AVO.noFrame = true; N.noFrame = true;
    camPath(x, headP(AVO, -0.2).add(V(1.6, 1.4, 4.2)), headP(N, -0.2).add(V(3.4, 0.8, 3.0)), headP(AVO, -0.3), headP(N, -0.4), 40); return s; });
  // 49 "Eu conhecia aquela música." — HIM, eyes wide, the golden notes circling his head
  at(73.45, 'conhecia', x => { const s = S.living; onSofa(x, s); AVO.noFrame = true; kneel(x, s, N); handsMeet(x, s, 1); alive(N, x.t, 0.6, 2); N.setFace({ eyes: 'wide', mouth: 'o' }); N.head.rotation.x -= 0.1; notes(x, s, 0, headP(N, 0.5), NC.avo, { n: 8, speed: 0.25, r: 1.0, size: 0.4 });
    shot(x, headP(N, -0.4), V(0.76, 0.12, 0.65), 6.0, 40, { push: 0.16, orb: -0.06 }); return s; });
  // 50 "Tinha certeza." — low angle: firm nod, brows set
  at(75.03, 'certeza', x => { const s = S.living; onSofa(x, s); AVO.noFrame = true; kneel(x, s, N); handsMeet(x, s, 1); alive(N, x.t, 0.6, 2); N.head.rotation.x += 0.18 * Math.sin(seg(x.L, 0.15, 0.75) * Math.PI * 2) * (x.L < 0.75 ? 1 : 0); N.setFace({ eyes: 'normal', mouth: 'flat', brow: 0.6 });
    shot(x, headP(N, -0.5), V(0.76, -0.2, 0.65), 5.6, 42, { push: 0.15, orb: 0.07 }); return s; });
  // 51 "Mas não sabia de onde." — shrug, "?"
  at(76.15, 'onde', x => { const s = S.living; onSofa(x, s); AVO.noFrame = true; kneel(x, s, N); alive(N, x.t, 0.6, 2); pose15(N, 'shrug', gestW(x.L, 0.15, 9), x.t); N.setFace({ eyes: 'normal', mouth: 'wavy', browUp: 1 }); bubble(x, s, FX.q, headP(N, 1.4), 0.35, 1.0);
    shot(x, headP(N, -0.8), V(0.6, 0.15, 0.8), 7.6, 42, { push: 0.15, orb: 0.06 }); return s; });
  // 52 "Então eu lembrei." — FLASH, eyes wide open, golden sparks burst around his head (punch-in)
  at(77.38, 'lembrei', x => { const s = S.living; onSofa(x, s); AVO.noFrame = true; kneel(x, s, N); alive(N, x.t, 0.6, 2); N.setFace({ eyes: 'shock', mouth: 'o' }); N.head.rotation.x -= 0.12 * sm(seg(x.L, 0, 0.3)); flash(x, 0.0, 0.5, 0.3); bloom.strength = 0.2 + 0.3 * (1 - seg(x.L, 0.1, 0.8));
    sparks(x, s, headP(N, 0.3), { r: 2.2, up: 1.8, amt: 1 - seg(x.L, 0.5, 1.1) * 0.5, size: 0.3, col: '#ffe080' }); shot(x, headP(N, -0.4), V(0.8, 0.08, 0.6), 6.4, 42, { push: 0.1, orb: 0.06, punch: 0.06, pk: 0.25 }); return s; });
  // 53 "Era a minha voz." — HIM, hand on his chest, golden notes rising from HIM
  at(78.52, 'voz', x => { const s = S.living; onSofa(x, s); AVO.noFrame = true; put(x, s, N, -5.2, -1.4, 2.5); alive(N, x.t, 1, 2); pose15(N, 'chest', gestW(x.L, 0.1, 9), x.t); N.setFace({ eyes: 'happy', mouth: 'smile', blush: 0.4 }); notes(x, s, 0, N.torso.getWorldPosition(V(0, 0, 0)).add(V(0, 1.4, 0)), NC.avo, { n: 10, speed: 0.3, r: 1.2, up: 2.4 }); warm(0.6);
    shot(x, headP(N, -0.9), front(N, 0.3, 0.12), 7.4, 40, { push: 0.15, orb: -0.07 }); return s; });
  // 54-58 FLASHBACK (warm, vignette): the nursery at night
  const fb = () => { tint(1.08, 0.98, 0.86); grade.vig.value = 0.65; grade.sat.value = 1.42; bokeh.uniforms.aperture.value = 0.0014; };
  const baby = (x, s, o = {}) => { const cr = s.userData.crib; put(x, s, BEBE, 0, -4.4, o.ry ?? 0, 0); sit15(BEBE, 0.2, 1); for (const L of [BEBE.legR, BEBE.legL]) if (L.knee) L.knee.rotation.x -= 1.5; BEBE.root.position.y = 1.52; BEBE.allowObst = new Set(['berco']); alive(BEBE, x.t, 1, 4); BEBE.root.updateMatrixWorld(true); const mob = cr.userData.mobile; mob.rotation.y = x.t * 0.6; return BEBE; };
  const nurseGran = (x, s) => { const st = rockSeat(s); sitAt(x, s, AVO, st); rockC(s, AVO, x.t, 0.8, 0.4); alive(AVO, x.t, 0.5, 1); return AVO; };
  at(79.93, 'bebe', x => { const s = S.nursery; fb(); flash(x, 0.0, 0.4, 0.3); baby(x, s); BEBE.setFace({ eyes: 'happy', mouth: 'smile' }); BEBE.head.rotation.x -= 0.15; const h = headP(BEBE, -0.2);
    camPath(x, h.clone().add(V(0.6, 4.6, 4.2)), h.clone().add(V(0.3, 3.2, 3.0)), h.clone().add(V(0, -0.3, 0)), h, 40); return s; });
  at(80.92, 'assobiava', x => { const s = S.nursery; fb(); baby(x, s); BEBE.setFace({ eyes: 'happy', mouth: 'smallo' }); BEBE.head.rotation.z += 0.1 * Math.sin(x.t * 3); notes(x, s, 0, headP(BEBE, 0.5), NC.avo, { n: 8, speed: 0.3, r: 0.9, up: 1.6, size: 0.24 });
    shot(x, headP(BEBE, -0.1), V(0.3, 0.5, 1), 4.4, 40, { push: 0.15, orb: 0.07 }); return s; });
  at(82.44, 'semparar', x => { const s = S.nursery; fb(); baby(x, s); BEBE.setFace({ eyes: 'closed', mouth: 'smallo' }); BEBE.head.rotation.z += 0.12 * Math.sin(x.t * 3.4); BEBE.torso.rotation.z += 0.05 * Math.sin(x.t * 3.4); notes(x, s, 0, headP(BEBE, 0.5), NC.avo, { n: 12, speed: 0.45, r: 1.2, up: 2.4, size: 0.28 });
    shot(x, headP(BEBE, 0.1), V(-0.6, 0.75, 1), 4.8, 42, { push: 0.12, orb: -0.12 }); return s; });
  // 57 "todas as noites, no berço." — wide: moon in the window, grandma rocking beside the crib, notes drifting between them
  at(83.36, 'noites', x => { const s = S.nursery; fb(); baby(x, s); BEBE.setFace({ eyes: 'happy', mouth: 'smallo' }); nurseGran(x, s); AVO.setFace({ eyes: 'happy', mouth: 'smile' }); lookTo(AVO, headP(BEBE), 0.7); notes(x, s, 0, mouthP(BEBE), NC.avo, { to: headP(AVO, 0.4), n: 8, speed: 0.3, size: 0.32 });
    camPath(x, V(-3.0, 5.6, 7.4), V(-1.8, 5.0, 5.8), V(2.0, 3.0, -4.6), V(2.4, 3.2, -4.6), 48); return s; });
  // 58 "A música que ela escuta desde sempre" — callback: her head nodding softly, exactly like at the parties, eyes on the baby
  at(84.76, 'desdesempre', x => { const s = S.nursery; fb(); baby(x, s); BEBE.setFace({ eyes: 'happy', mouth: 'smallo' }); BEBE.noFrame = true; nurseGran(x, s); nod(AVO, x.t, 1.0, 0.9); AVO.setFace({ eyes: 'happy', mouth: 'smile', blush: 0.4 }); lookTo(AVO, headP(BEBE), 0.6);
    notes(x, s, 0, mouthP(BEBE), NC.avo, { to: headP(AVO, 0.4), n: 9, speed: 0.3, size: 0.32 }); shot(x, headP(AVO, -0.5), front(AVO, 0.25, 0.08), 6.4, 40, { push: 0.14, orb: 0.06 }); return s; });
  // 59 "era eu." — back to now: HIM, realisation; golden glow
  at(87.03, 'eraeu', x => { const s = S.living; onSofa(x, s); AVO.noFrame = true; kneel(x, s, N); alive(N, x.t, 0.6, 2); N.setFace({ eyes: 'wide', mouth: 'smallo' }); flash(x, 0.0, 0.45, 0.25); sparks(x, s, headP(N, 0.2), { r: 1.6, up: 1.6, amt: 0.7, size: 0.26, col: '#ffe080' }); warm(0.5);
    shot(x, headP(N, -0.3), V(0.8, 0.06, 0.6), 4.8, 40, { push: 0.15, orb: 0.07 }); return s; });
  // 60 "E ela estava parando" — on the sofa, her last notes barely moving (dim)
  at(87.92, 'parando', x => { const s = S.living; onSofa(x, s); AVO.setFace({ eyes: 'closed', mouth: 'flat' }); breathe(AVO, x.t, 0.15); cool(0.5); notes(x, s, 0, headP(AVO, 0.5), NC.avo, { n: 3, tm: 87.9 * 0.05 + x.L * 0.05, amt: 0.5, r: 0.7, fall: 0.3 + 0.4 * x.u });
    faceUp(0.4); shot(x, headP(AVO, -0.6), V(0.25, 0.45, 1), 7.0, 40, { push: 0.15, orb: -0.05 }); return s; });
  // 61 "porque eu cresci" — HIM walks away from her house toward camera (grown up), she waves from her door, behind
  at(88.98, 'cresci', x => { const s = S.street; s.userData.gran.door.set(1); const L = x.L + 0.4; put(x, s, N, 0, 0); walkPath(N, L, 0, 1.6, [34.2, 25.0], [30.0, 20.0], { stride: 2.2 }); N.setFace({ eyes: 'normal', mouth: 'flat' });
    put(x, s, AVO, 33.0, 28.0, Math.PI - 0.4); alive(AVO, x.t, 1, 1); pose15(AVO, 'waveR', gestW(x.L, 0.1, 9), x.t, { mirror: true }); AVO.armL.piv.rotation.z += 0.0; AVO.setFace({ eyes: 'happy', mouth: 'smile' }); AVO.noFrame = true;
    const p = N.root.position; camAt(x, V(p.x - 4.6, 4.6, p.z - 7.0), V(p.x + 1.6, 3.6, p.z + 2.4), 44); return s; });
  // 62 "e nunca mais cantei pra ela." — HIM alone on the bench, head down (cool, less saturated)
  at(90.14, 'nuncamais', x => { const s = S.street; sitAt(x, s, N, BENCH); N.allowObst = new Set(['banco']); pose15(N, 'sad', 1, x.t); alive(N, x.t, 0.5, 2); cool(0.8); grade.sat.value = 1.15; leaves(x, s, V(-12, 0, 6), 1, 8);
    shot(x, headP(N, -1.0), V(0.35, 0.18, 1), 8.6, 40, { push: 0.15, orb: 0.05 }); return s; });
  // 63 "Sentei na beira do sofá," — HIM sits down on the edge of her sofa
  const SEAT = { x: -5.4, z: -5.9, ry: 0.3 };
  const himSofa = (x, s, w = 1) => { put(x, s, N, SEAT.x, mix(-3.6, SEAT.z, w), SEAT.ry); sit15(N, 1.4, w); N.allowObst = new Set(['sofá']); if (w > 0.5) lap(N, w); return N; };
  at(92.20, 'sentei', x => { const s = S.living; onSofa(x, s); AVO.setFace({ eyes: 'closed', mouth: 'flat' }); breathe(AVO, x.t, 0.15); himSofa(x, s, sm(seg(x.L, 0.1, 0.75))); alive(N, x.t, 0.6, 2); N.setFace({ eyes: 'normal', mouth: 'flat', brow: 0.4 }); lookTo(N, headP(AVO), sm(seg(x.L, 0.6, 1.1)));
    shot(x, headP(N, -1.2).lerp(headP(AVO), 0.45), V(0.15, 0.3, 1), 13.6, 42, { push: 0.14, orb: 0.05 }); return s; });
  // 64 "respirei fundo" — close: eyes closed, chest swells, shoulders up
  at(93.77, 'respirei', x => { const s = S.living; onSofa(x, s); AVO.noFrame = true; himSofa(x, s); alive(N, x.t, 0.4, 2); const k = Math.sin(seg(x.L, 0.0, 0.75) * Math.PI); N.torso.rotation.x -= 0.12 * k; N.head.rotation.x -= 0.15 * k; N.hip.position.y += 0.05 * k; N.setFace({ eyes: 'closed', mouth: 'flat' }); breathe(N, x.t * 0 + seg(x.L, 0, 0.75) * 2, 0.25, 1.5);
    shot(x, headP(N, -0.4), front(N, -0.6, 0.06), 5.2, 40, { push: 0.15, orb: -0.06 }); return s; });
  // 65 "e assobiei." — he whistles: the first golden note pops out (punch)
  at(94.54, 'assobiei', x => { const s = S.living; onSofa(x, s); AVO.noFrame = true; himSofa(x, s); alive(N, x.t, 0.4, 2); N.setFace({ eyes: 'closed', mouth: 'smallo' }); const k = springE(seg(x.L, 0.2, 0.6)); const n0 = P.notes[0]; notes(x, s, 0, mouthP(N), NC.avo, { to: mouthP(N).add(V(-1.2, 1.3, 0.6)), n: 1, tm: 0.1 + 0.4 * seg(x.L, 0.2, 1.0), size: 0.55 * k });
    shot(x, headP(N, -0.3), front(N, -0.75, 0.05), 5.0, 40, { push: 0.1, orb: 0.06, punch: 0.2, pk: 0.25 }); return s; });
  // 66 "Errei metade das notas." — half his notes come out grey, crooked, and drop
  at(95.57, 'errei', x => { const s = S.living; onSofa(x, s); AVO.setFace({ eyes: 'closed', mouth: 'flat' }); breathe(AVO, x.t, 0.17); himSofa(x, s); alive(N, x.t, 0.5, 2); N.setFace({ eyes: x.t % 0.8 < 0.4 ? 'closed' : 'squeeze', mouth: 'smallo' }); N.head.rotation.z += 0.08 * Math.sin(x.t * 7);
    notes(x, s, 0, mouthP(N), NC.avo, { to: headP(AVO, 0.3), n: 10, speed: 0.4, bad: true, arc: 0.6 }); shot(x, headP(N, -0.6).lerp(headP(AVO), 0.5), V(0.1, 0.35, 1), 13.6, 42, { push: 0.12, orb: -0.05 }); return s; });
  // 67 "Desafinei." — grimace + sweat, a note wobbles and squeaks (tiny camera shake)
  at(97.32, 'desafinei', x => { const s = S.living; onSofa(x, s); AVO.noFrame = true; himSofa(x, s); alive(N, x.t, 0.5, 2); N.setFace({ eyes: 'squeeze', mouth: 'grimace', sweat: 1 }); notes(x, s, 0, mouthP(N), [NC.bad, NC.avo], { to: mouthP(N).add(V(-1.4, 1.6, 0.5)), n: 4, speed: 0.5, wob: 0.7 });
    shot(x, headP(N, -0.3), front(N, -0.5, 0.05), 5.0, 40, { push: 0.12, orb: 0.05 }); camera.position.x += 0.04 * Math.sin(x.t * 47); camera.position.y += 0.03 * Math.sin(x.t * 39); return s; });
  // 68 "Comecei de novo." — determined brows, deep breath, whistles again (steady gold)
  at(98.07, 'denovo', x => { const s = S.living; onSofa(x, s); AVO.noFrame = true; himSofa(x, s); alive(N, x.t, 0.5, 2); N.setFace(x.L < 0.35 ? { eyes: 'normal', mouth: 'flat', brow: 0.8 } : { eyes: 'closed', mouth: 'smallo', brow: 0.5 }); N.torso.rotation.x -= 0.08 * Math.sin(seg(x.L, 0, 0.35) * Math.PI);
    if (x.L > 0.35) notes(x, s, 0, mouthP(N), NC.avo, { to: mouthP(N).add(V(-2.0, 1.4, 0.4)), n: 6, speed: 0.4 }); shot(x, headP(N, -0.5), front(N, -0.35, -0.12), 5.6, 42, { push: 0.15, orb: -0.06 }); return s; });
  // 69 "A respiração dela acompanhou." — her chest rises in time with his whistle; the notes flow into her
  at(99.02, 'acompanhou', x => { const s = S.living; onSofa(x, s); AVO.setFace({ eyes: 'closed', mouth: 'flat' }); breathe(AVO, x.t, 0.5, 1.4); himSofa(x, s); alive(N, x.t, 0.5, 2); N.setFace({ eyes: 'closed', mouth: 'smallo' }); N.head.rotation.x += 0.05 * Math.sin(x.t * Math.PI);
    notes(x, s, 0, mouthP(N), NC.avo, { to: AVO.torso.getWorldPosition(V(0, 0, 0)).add(V(0, 0.8, 0)), n: 10, speed: 0.35, arc: 1.0 }); warm(0.3); N.noFrame = true;
    shot(x, AVO.torso.getWorldPosition(V(0, 0, 0)).lerp(headP(N), 0.5), V(0.2, 0.7, 1), 11.0, 42, { push: 0.15, orb: 0.06 }); return s; });
  // 70 "Devagar, a melodia foi voltando." — her golden notes return around her, more and more; the room warms (bloom up)
  at(100.79, 'voltando', x => { const s = S.living; onSofa(x, s); AVO.setFace({ eyes: 'closed', mouth: x.L > 1.2 ? 'smile' : 'flat' }); breathe(AVO, x.t, 0.35); himSofa(x, s); alive(N, x.t, 0.5, 2); N.setFace({ eyes: 'closed', mouth: 'smallo' }); N.noFrame = true;
    const k = sm(seg(x.L, 0.0, 1.8)); notes(x, s, 0, headP(AVO, 0.4), NC.avo, { n: Math.round(3 + 9 * k), speed: 0.15 + 0.25 * k, r: 1.6, up: 2.2 }); notes(x, s, 1, mouthP(N), NC.avo, { to: headP(AVO, 0.4), n: 6, speed: 0.4 });
    warm(0.4 + 0.5 * k); bloom.strength = 0.2 + 0.12 * k; sparks(x, s, headP(AVO, 0.2), { r: 2.4, up: 2.0, amt: 0.5 * k, size: 0.22, col: '#ffe080' });
    shot(x, headP(AVO, -0.6), V(0.2, 0.4, 1), 8.0, 42, { push: 0.1, orb: 0.1 }); return s; });
  // 71 "Ela abriu os olhos e riu:" — her eyes OPEN (on "abriu"), then the laugh (on "riu")
  at(103.00, 'abriu', x => { const s = S.living; onSofa(x, s); himSofa(x, s); N.noFrame = true; breathe(AVO, x.t, 0.3); const op = x.L > 0.16; AVO.setFace(x.L < 1.3 ? { eyes: op ? 'normal' : 'closed', mouth: 'smile' } : { eyes: 'happy', mouth: 'laugh', blush: 0.5 }); if (x.L > 1.3) AVO.head.rotation.x -= 0.12 * Math.abs(Math.sin(x.t * 9)); lookTo(AVO, headP(N), sm(seg(x.L, 0.4, 1.0)) * 0.6);
    notes(x, s, 0, headP(AVO, 0.9).add(V(0, 0, -0.6)), NC.avo, { n: 8, speed: 0.35, r: 1.6, flat: 0.4 }); warm(0.6); bloom.strength = 0.28; faceUp(); shot(x, headP(AVO, -0.3), V(0.3, 0.4, 1), 6.2, 40, { push: 0.12, orb: 0.06, punch: 0.16, pk: 0.18 }); return s; });
  // 72 "Tá horrível, meu bem." — she laughs, teasing; HIM laughs too, blushing
  at(104.85, 'horrivel', x => { const s = S.living; onSofa(x, s); himSofa(x, s); breathe(AVO, x.t, 0.3); AVO.setFace({ eyes: 'happy', mouth: 'laugh', blush: 0.5 }); talk(AVO, x.t, x.L < 1.1 ? 0.8 : 0); AVO.head.rotation.x -= 0.1 * Math.abs(Math.sin(x.t * 8)); lookTo(AVO, headP(N), 0.6);
    alive(N, x.t, 0.6, 2); pose15(N, 'laugh', gestW(x.L, 0.25, 9), x.t); N.setFace({ eyes: 'squeeze', mouth: 'grin', blush: 0.8 }); notes(x, s, 0, headP(AVO, 0.3).lerp(headP(N, 0.3), 0.5), NC.avo, { n: 12, speed: 0.35, r: 2.0 }); warm(0.6); bloom.strength = 0.28;
    shot(x, headP(N, -0.8).lerp(headP(AVO), 0.5), V(0.1, 0.32, 1), 12.6, 42, { push: 0.15, orb: -0.05 }); return s; });
  // 73 "Mas não para." — her hand squeezes his; HIM grins and keeps whistling
  at(106.43, 'naopara', x => { const s = S.living; onSofa(x, s); himSofa(x, s); AVO.noFrame = true; breathe(AVO, x.t, 0.3); AVO.setFace({ eyes: 'happy', mouth: 'smile' }); alive(N, x.t, 0.5, 2); N.setFace({ eyes: 'happy', mouth: 'smallo', blush: 0.5 }); N.head.rotation.z += 0.08 * Math.sin(x.t * 4);
    notes(x, s, 0, mouthP(N), NC.avo, { to: mouthP(N).add(V(-2.4, 1.6, 0.4)), n: 8, speed: 0.4 }); warm(0.8); shot(x, headP(N, -0.4), front(N, -0.55, 0.06), 5.2, 40, { push: 0.15, orb: 0.06 }); return s; });
  // 74 "Nesta cidade," — the street again, everyone with their colours (crane down)
  at(107.32, 'cidadefinal', x => { const s = S.street; warm(0.4); const L = x.L + 1.0; const W_ = [[A[0], [-6, 25.6], [-12, 25.6], NC.a1], [A[1], [-18, 10.4], [-13.0, 10.4], NC.a2], [K[2], [-4, 14.4], [-9.5, 14.4], NC.k], [A[2], [-20, 27.4], [-24.4, 27.4], NC.a3]];
    W_.forEach(([c, a, b2, col], i) => { put(x, s, c, 0, 0); walkPath(c, L, 0, 3.5, a, b2, { stride: 2.3 }); groove(c, x.t + i, 0.4, 112, { legs: false }); c.setFace({ eyes: 'happy', mouth: 'smile' }); c.noFrame = true; notes(x, s, i, headP(c, 0.7), col, { n: 9 }); });
    camPath(x, V(5.0, 8.0, 16.0), V(2.0, 6.4, 16.0), V(-18.0, 3.0, 16.0), V(-18.0, 3.4, 16.0), 50); return s; });
  // 75 "quando a música para, a pessoa dorme." — callback: the old man asleep on the bench (Z z z); a girl walks up
  at(108.29, 'dormefinal', x => { const s = S.street; velhoBench(x, s); VELHO.head.rotation.x += 0.42; VELHO.head.rotation.z += 0.12; VELHO.torso.rotation.x += 0.1; VELHO.setFace({ eyes: 'closed', mouth: 'flat' }); breathe(VELHO, x.t, 0.22, 0.6); zzz(x, s, headP(VELHO, 0.5)); cool(0.6);
    const L = x.L + 0.3; const g = put(x, s, K[1], 0, 0); walkPath(g, L, 0, 2.0, [-5.0, 11.2], [-11.8, 10.2], { stride: 2.0 }); if (L > 2.0) { g.root.rotation.y = mix(-Math.PI / 2, facing(g.root.position, VELHO.root.position), sm(seg(L, 2.0, 2.4))); alive(g, x.t, 1, 2); } g.setFace({ eyes: 'normal', mouth: 'flat', browUp: 1 }); lookTo(g, headP(VELHO), 0.6); g.noFrame = L < 1.7;
    camAt(x, V(-13.2, 5.2, 20.0).lerp(V(-13.2, 4.8, 18.6), eio(x.u)), V(-13.4, 3.2, 7.4), 44); return s; });
  // 76 "Mas quando alguém canta pra ela," — the girl sings to him: her notes float into him
  at(110.42, 'canta', x => { const s = S.street; velhoBench(x, s); const k = sm(seg(x.L, 0.8, 1.6)); VELHO.head.rotation.x += 0.42 * (1 - k * 0.3); VELHO.head.rotation.z += 0.12; VELHO.setFace({ eyes: 'closed', mouth: 'flat' }); breathe(VELHO, x.t, 0.3);
    const g = put(x, s, K[1], -11.6, 8.2, -1.6); alive(g, x.t, 1, 2); g.setFace({ eyes: 'happy', mouth: 'smallo' }); g.head.rotation.z += 0.1 * Math.sin(x.t * 4); pose15(g, 'chest', gestW(x.L, 0.15, 9), x.t, { face: false }); notes(x, s, 0, mouthP(g), NC.k, { to: headP(VELHO, 0.2), n: 9, speed: 0.4 });
    shot(x, headP(g, -0.6).lerp(headP(VELHO, -0.6), 0.5), V(0.3, 0.12, 1), 13.0, 42, { push: 0.15, orb: -0.05 }); return s; });
  // 77 "ela acorda." — his eyes pop open, his blue notes come back, big smile
  at(112.24, 'acorda', x => { const s = S.street; velhoBench(x, s); const k = 1 - springE(seg(x.L, 0.0, 0.5)); VELHO.head.rotation.x += 0.3 * Math.max(0, k); startle(VELHO, x.L, 0.02, 0.4); VELHO.setFace(x.L < 0.04 ? { eyes: 'closed', mouth: 'flat' } : { eyes: 'happy', mouth: 'grin' }); notes(x, s, 0, headP(VELHO, 0.7), NC.velho, { n: Math.round(4 + 8 * sm(seg(x.L, 0.05, 0.5))), speed: 0.4 });
    const g = put(x, s, K[1], -11.6, 8.2, -1.6); alive(g, x.t, 1, 2); pose15(g, 'joy', gestW(x.L, 0.3, 9), x.t); g.noFrame = true; flash(x, 0.0, 0.25, 0.2);
    shot(x, headP(VELHO, -0.4), V(0.35, 0.1, 1), 6.0, 40, { push: 0.1, orb: 0.06, punch: 0.04, pk: 0.2 }); return s; });
  // 78 outro — on her porch: grandma DANCES for the first time, with HIM; golden notes + confetti; HIM waves to camera
  at(113.10, 'final', x => { const s = S.street; warm(0.6); bloom.strength = 0.32; put(x, s, AVO, 31.8, 25.8, Math.PI + 0.25); groove(AVO, x.t, 1, 104); AVO.setFace({ eyes: 'happy', mouth: 'laugh', blush: 0.4 }); notes(x, s, 0, headP(AVO, 0.7), NC.avo, { n: 12, speed: 0.4, r: 1.3 });
    put(x, s, N, 36.0, 25.4, Math.PI - 0.2); groove(N, x.t + 0.2, 1, 104); N.setFace({ eyes: 'happy', mouth: 'grin' }); if (x.L > 0.6) pose15(N, 'waveR', gestW(x.L, 0.6, 9), x.t); notes(x, s, 1, headP(N, 0.7), NC.n, { n: 8, speed: 0.4 }); confetti(x, s, V(33.6, 0, 24.8), 1, 10);
    shot(x, headP(AVO, -1.0).lerp(headP(N, -1.0), 0.5), V(0, 0.1, -1), 13.0, 42, { push: -0.06, orb: 0.05 }); return s; });
  const DUR = 114.6; return { SHOTS: SH, DUR }; }
