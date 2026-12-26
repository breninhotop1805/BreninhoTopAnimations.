// EP09 "Os monstros" — shot list. Each shot illustrates its phrase literally; cut ~1 frame before the word (onset − 0.04).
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
  const N = C.N, AVO = C.AVO, K = C.kids, A = C.adults; const D = P.dog;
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
  const DH = () => D.headWorld(); const DN = () => D.noseWorld();
  // street geometry (see sets.js)
  const DOOR = V(2.88, 0, 0), GRAN_DOOR = V(GRAN_X + 2.88, 0, 32), GRAN_WIN = V(GRAN_X - 4.73, 5.4, 31.6);
  const calShot = (x, oldD, oldN, newD, newN, col, o = {}) => { const s = S.living; const c = s.userData.cal; const k = o.multi ? (x.L * o.multi) % 1 : eio(seg(x.L, 0.05, 0.4)); c.set(oldD, oldN, newD, newN, k, col); c.updateMatrixWorld(true); const p = c.getWorldPosition(V(0, 0, 0)); shot(x, p, V(0.18, -0.05, 1), 7.4, 40, { push: 0.16, orb: o.orb ?? 0.06 }); x.scene = s; return s; };
  const nod = (c, t, amp = 1, hz = 0.75) => { c.head.rotation.x += 0.1 * amp * (0.5 + 0.5 * Math.sin(t * hz * Math.PI * 2)); c.head.rotation.z += 0.03 * amp * Math.sin(t * hz * Math.PI); };
  const breathe = (c, t, hz = 0.25, amt = 1) => { const b = Math.sin(t * hz * Math.PI * 2); const m = c.torsoMesh; m.userData.s0 ||= m.scale.clone(); m.scale.set(m.userData.s0.x * (1 + 0.035 * b * amt), m.userData.s0.y, m.userData.s0.z * (1 + 0.07 * b * amt)); return b; };
  const steam = (x, s, p, amt = 1, size = 0.8) => { const g = FX.steam; s.add(g); g.position.copy(p); g.children.forEach((h, i) => { const ph = (h.userData.ph + x.t * 0.7) % 1; h.position.set(Math.sin(ph * 6 + i) * 0.3 + ph * 0.6, ph * 3.0, 0); h.scale.setScalar(size * (0.4 + 1.2 * ph)); h.material.opacity = 0.75 * amt * Math.sin(ph * Math.PI); h.material.color.set('#ffffff'); }); };
  const rockC = (s, c, t, amp = 1, hz = 0.45) => { const r = s.userData.rock; const a = 0.06 * amp * Math.sin(t * hz * Math.PI * 2); r.userData.body.rotation.x = a; if (c) { c.root.rotation.order = 'YXZ'; c.root.rotation.x = a; } };
  const rockSeat = s => { const r = s.userData.rock; r.updateMatrixWorld(true); const p = r.getWorldPosition(V(0, 0, 0)); return { x: p.x, z: p.z, ry: new THREE.Euler().setFromQuaternion(r.getWorldQuaternion(new THREE.Quaternion()), 'YXZ').y }; };
  const flash = (x, a, amt = 0.6, d = 0.25) => { grade.flash.value = Math.max(grade.flash.value, amt * (1 - seg(x.L, a, a + d)) * (x.L >= a ? 1 : 0)); };
  const mouthP = c => { c.root.updateMatrixWorld(true); return c.head.localToWorld(V(0, 0.45, 0.68)); };
  const handTo = (c, side, p, w = 1) => reach(c, c['arm' + side], p, w);
  const carry = (obj, c, side = 'R', off = V(0, 0, 0)) => { c.root.updateMatrixWorld(true); obj.position.copy(palm(c, side)).add(off); };
  const warm = (k = 1) => { tint(1 + 0.06 * k, 1 + 0.01 * k, 1 - 0.08 * k); };
  const cool = (k = 1) => { tint(1 - 0.06 * k, 1 - 0.01 * k, 1 + 0.07 * k); };
  const facing = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
  // ======================= EP09 helpers =======================
  const GV = P.gorvo, BL = P.blub, RI = P.rico, FE = P.festo, CH = P.chefe, MAE = C.MAE, PREF = C.PREF, PAIV = C.PAIV, VAL = C.VAL, GIRL = K[1];
  const BEDT = 3.25, BX = -3.5, BZ = -5.6; const CHS = 1.22; // the boss is canonically bigger
  const zzz = (x, s, p, amt = 1) => { const z = FX.zzz; s.add(z); z.position.copy(p); z.children.forEach(q => { const ph = (q.userData.ph + x.t * 0.4) % 1; q.position.set(0.4 + ph * 1.1, ph * 1.8, 0); q.scale.setScalar(0.4 + 0.4 * ph); q.material.opacity = Math.sin(ph * Math.PI) * amt; }); };
  const glowAt = (x, s, p, k, size = 6, col = '#ffe08a') => { const g = FX.glow; s.add(g); g.position.copy(p); g.scale.setScalar(Math.max(0.01, size * (0.3 + 0.7 * k))); g.material.opacity = Math.max(0, k); g.material.color.set(col); };
  const floorSit = (c, w = 1, o = {}) => { c.hip.position.y = mix(c.hip.position.y, o.hip ?? 0.62, w); for (const L of [c.legR, c.legL]) { L.piv.rotation.x += -1.5 * w; if (L.knee) L.knee.rotation.x += (o.knee ?? 0.45) * w; } c.torso.rotation.x += (o.lean ?? -0.1) * w; };
  // a monster in the scene + its QA blobs (body / head spheres vs people & furniture, face kept in frame)
  const mon = (x, s, m, px, pz, ry = 0, p = {}, o = {}) => { s.add(m); m.position.set(px, o.y || 0, pz); m.rotation.set(o.rx || 0, ry, 0); m.rotation.order = 'YXZ'; if (o.sc) m.scale.setScalar(o.sc); m.pose({ t: x.t, ...p }); m.updateMatrixWorld(true);
    if (!o.noQA) for (const b of m.blobs()) x.blobs.push({ obj: m, center: b.c, r: b.r * (o.rk ?? 1), allow: o.allow, allowObst: o.allowObst, face: b.face ? (() => m.headWorld ? (m.parts.head ? m.headWorld(0) : m.bodyWorld(0.8)) : b.c()) : null, noFrame: o.noFrame });
    return m; };
  const chefe = (x, s, px, pz, ry, p = {}, o = {}) => mon(x, s, CH, px, pz, ry, p, { sc: CHS, ...o });
  // under the bed: lying on the belly, feet toward the headboard, head poking out past the foot end
  const prone = (x, s, p = {}, o = {}) => mon(x, s, GV, BX, o.z ?? -4.3, 0, { armR: [-2.95, 0.1, 0.25], armL: [-2.95, 0.1, 0.25], headX: -1.0, noTail: true, breathe: 0.5, ...p }, { rx: Math.PI / 2, y: 0.95, allowObst: new Set(['pe-cama']), ...o });
  // HIM in bed: sitting up against the pillow (blanket over the legs) / lying asleep (blanket over the chest)
  const blanket = (s, y, z, rx = 0) => { const b = s.userData.bed.userData.blanket; b.position.set(0, y, z); b.rotation.set(rx, 0, 0); };
  const bedSit = (x, s, c = N, w = 1) => { put(x, s, c, BX, -7.2, 0, BEDT); floorSit(c, w); c.allowObst = new Set(['colchao', 'cama', 'cabeceira']); blanket(s, 4.02, 2.2); return c; };
  const bedLie = (x, s, c = N) => { put(x, s, c, BX, -3.1, 0, BEDT + 0.55); c.root.rotation.order = 'YXZ'; c.root.rotation.x = -Math.PI / 2; c.allowObst = new Set(['colchao', 'cama', 'cabeceira', 'pe-cama']); blanket(s, 4.5, 1.5); return c; };
  const roomCal = (x, oldD, oldN, newD, newN, col, o = {}) => { const s = S.room; const c = s.userData.cal; const k = eio(seg(x.L, 0.05, 0.4)); c.set(oldD, oldN, newD, newN, k, col); c.updateMatrixWorld(true); const p = c.getWorldPosition(V(0, 0, 0)); shot(x, p, V(0.18, -0.05, 1), 7.4, 40, { push: 0.16, orb: o.orb ?? 0.06 }); x.scene = s; return s; };
  const night = (k = 1) => { tint(1 - 0.12 * k, 1 - 0.06 * k, 1 + 0.06 * k); grade.vig.value = 0.42; };
  // fear = glowing purple orbs streaming from a scared kid's mouth into a monster's mouth
  const fear = (x, s, a, b, amt = 1) => { const g = FX.sparks; s.add(g); g.position.copy(a); const d = b.clone().sub(a); g.children.forEach((h, i) => { const ph = (h.userData.ph + x.t * 0.8) % 1; h.position.copy(d).multiplyScalar(ph).add(V(Math.sin(ph * 9 + i) * 0.35, Math.sin(ph * Math.PI) * 1.2 + Math.cos(ph * 7 + i) * 0.25, Math.cos(ph * 8 + i) * 0.3)); h.scale.setScalar(0.38 * (1 - ph * 0.4)); h.material.opacity = amt * Math.sin(ph * Math.PI); h.material.color.set(i % 3 ? '#c87aff' : '#ffd860'); }); };
  const growl = (x, s, p, amt = 1) => { const g = FX.dust; s.add(g); g.position.copy(p); g.children.forEach((h, i) => { const ph = (h.userData.ph + x.t * 1.4) % 1; const a = h.userData.a; h.position.set(Math.cos(a) * (0.5 + ph * 1.4), Math.sin(a) * (0.5 + ph * 1.4), 0.3); h.scale.setScalar(0.18); h.material.opacity = amt * (1 - ph) * (i < 12 ? 1 : 0); h.material.color.set('#ffe0a0'); }); };
  const bolts = (x, s, p, amt = 1) => P.bolts.forEach((b, i) => { s.add(b); const a = -0.9 + i * 0.9; b.position.copy(p).add(V(Math.sin(a) * 2.4, 0.6 + Math.cos(a) * 1.4, 0.6)); b.rotation.set(0, 0, -a * 0.6); const f = (Math.sin(x.t * 31 + i * 2) > -0.2 ? 1 : 0.2) * amt; b.scale.setScalar(Math.max(0.01, 1.2 * f)); b.children[0].material.opacity = f; b.visible = f > 0.05; b.lookAt(camera.position); b.rotateZ(-a * 0.6); });
  const shake = (amt) => { camera.position.add(V(Math.sin(TT * 61) * 0.08 * amt, Math.sin(TT * 53) * 0.08 * amt, 0)); };
  let TT = 0;
  const confetti = (x, s, c0, amt = 1, spread = 10) => { const g = FX.conf; s.add(g); g.position.copy(c0); g.children.forEach(l => { const ph = (l.userData.ph + x.t * 0.18) % 1; l.position.set(Math.cos(l.userData.a) * spread * 0.5 + Math.sin(ph * 6 + l.userData.a) * 0.6, 8 - ph * 9, Math.sin(l.userData.a) * spread * 0.4); l.rotation.set(ph * 11 + l.userData.a, ph * 7, ph * 9); l.visible = amt > 0; }); };
  // the boss as a SOLID presence entering: dark puff + slight scale-up from 0.95 (no pop)
  // ======================= SHOTS =======================
  // HIS ROOM: bed x -5.8..-1.2, z -9.2..-2.0 (top 3.25, gap under it). Lamp+radio on the nightstand (0.6,-8.4). Door right wall z 4. Window+curtains left wall z 1. Fan (1,12,2).
  // 0 "Neste mundo," — night: HIM sitting up in his tall bed, lamp on, wide awake, looking at us
  at(0.0, 'abertura', x => { const s = S.room; night(0.6); bedSit(x, s); alive(N, x.t, 1, 1); lookTo(N, camera.position, 0.6); N.setFace({ eyes: 'normal', mouth: 'smile' }); pose15(N, 'crossArms', gestW(x.L, 0.2, 9), x.t, { face: false });
    shot(x, headP(N, -1.0), V(0.45, 0.1, 1), 9.0, 42, { push: 0.14, orb: 0.06 }); return s; });
  // 1 "todo monstro debaixo da cama" — low, dark gap under the bed: three eyes OPEN one by one
  at(0.93, 'debaixo', x => { const s = S.room; night(1); const L = x.L; prone(x, s, { lid: 0, lookX: 0.3 * Math.sin(x.t * 2) }); GV.parts.eyes.forEach((e, i) => e.set(1 - sm(seg(L, 0.15 + i * 0.25, 0.4 + i * 0.25)), 0.3 * Math.sin(x.t * 2), 0)); s.userData.lamp.set(0.6);
    camPath(x, V(-0.6, 2.0, 8.6), V(-1.6, 1.8, 7.0), V(-3.5, 1.8, -1.6), V(-3.5, 1.9, -1.6), 44); return s; });
  // 2 "vive do medo da criança." — the neighbour girl screams in bed; fat green Blub slurps the glowing fear out of the air
  at(2.46, 'medo', x => { const s = S.girl; night(0.6); put(x, s, GIRL, -4.0, -7.0, 0, 1.75); floorSit(GIRL, 1); GIRL.allowObst = new Set(['cama']); pose15(GIRL, 'scared', 1, x.t, { face: false }); GIRL.setFace({ eyes: 'circle', mouth: 'scream', sweat: 1 });
    const b = mon(x, s, BL, 1.2, 0.0, -1.0, { mouth: 0.75, t: x.t, lookX: -0.5 }, { noFrame: false }); fear(x, s, mouthP(GIRL), b.parts.mouth.getWorldPosition(V()), 1);
    shot(x, headP(GIRL, -1.0).lerp(b.bodyWorld(0.75), 0.6), V(-0.15, 0.15, 1), 17.0, 52, { push: 0.1, orb: 0 }); return s; });
  // 3 "O meu está passando fome," — Gorvo on the floor by the bed with an EMPTY plate, rubbing his belly, tummy rumbles
  at(4.21, 'fome', x => { const s = S.room; night(0.6); const m = mon(x, s, GV, 2.2, -0.6, -0.5, { sit: 1, seatY: 0.75, sad: 1, mood: 'frown', armR: [-0.55, 0.05, 1.6], armL: [-0.9, -0.15, 1.2], headX: 0.25, lookY: -0.4 });
    const pl = P.plate; s.add(pl); pl.position.copy(m.handWorld('L')).add(V(0, -0.15, 0)); pl.rotation.set(0, 0, 0); growl(x, s, m.bodyWorld(0.35).add(V(0.3, 0, 1.0)), 0.9);
    shot(x, m.headWorld(-0.6), V(-0.25, 0.12, 1), 9.0, 42, { push: 0.15, orb: 0.06 }); return s; });
  // 4 "porque eu não tenho medo de nada." — Gorvo roars "BU!" with his arms up; HIM, in bed, just yawns
  at(6.00, 'nada', x => { const s = S.room; night(0.5); bedSit(x, s); alive(N, x.t, 1, 1); const y = sm(seg(x.L, 0.6, 1.0)); N.setFace(x.L < 0.6 ? { eyes: 'tired', mouth: 'flat' } : { eyes: 'closed', mouth: 'o' }); N.head.rotation.x -= 0.2 * y;
    mon(x, s, GV, 1.3, -3.8, -Math.PI / 2 + 0.55, { mouth: 0.9, angry: 1, armR: [-2.2, 0.5, 0.5], armL: [-2.2, 0.5, 0.5], gripR: 0, gripL: 0, lean: 0.15 }, { allowObst: new Set(['criado-mudo']) });
    shot(x, headP(N, -1.0).lerp(GV.headWorld(-0.5), 0.5), V(0.45, 0.2, 1), 16.0, 46, { push: 0.1, orb: 0.04 }); return s; });
  // 5 "Aqui, o medo vale dinheiro." — fear coins rain into a big glass jar; punch on "dinheiro"
  at(7.59, 'dinheiro', x => { const s = S.girl; night(0.3); const j = P.jar; s.add(j); j.position.set(3.0, SC.table + 0.0, -6.0); const tb = new THREE.Vector3(3.0, 0, -6.0); bloom.strength = 0.3;
    P.coins.forEach((c, i) => { s.add(c); const land = Math.min(2.0, 0.12 + Math.floor(i / 3) * 0.14); const t0 = i * 0.07; const u = cl((x.L - t0) / 0.5); const fall = 1 - u * u; c.position.set(3.0 + ((i % 3) - 1) * 0.42, SC.table + 0.1 + land + 4.5 * fall * (x.L > t0 ? 1 : 3), -6.0 + ((i * 7) % 3 - 1) * 0.3); c.rotation.set(1.3 * (1 - u) + 0.1 * i, i, 0); c.visible = x.L > t0 - 0.4; });
    shot(x, V(3.0, SC.table + 1.6, -6.0), V(0.2, 0.2, 1), 6.6, 42, { push: 0.12, orb: 0.06, punch: 1.41, pk: 0.25 }); return s; });
  // 6 "O monstro da vizinha engordou tanto" — Blub gulps fear and SWELLS up (belly inflating), the girl peeking from her blanket
  at(9.79, 'vizinha', x => { const s = S.girl; night(0.5); const k = sm(seg(x.L, 0.2, 1.6)); const b = mon(x, s, BL, 2.4, -1.8, -0.6, { mouth: 0.3 + 0.3 * Math.sin(x.t * 9) * (1 - k), lid: 0.2, mood: 'smile', armR: [-0.6, -0.2, 1.2], armL: [-0.6, -0.2, 1.2] }); b.scale.set(0.86 + 0.16 * k, 0.94 + 0.08 * k, 0.86 + 0.16 * k);
    put(x, s, GIRL, -4.0, -7.0, 0, 1.75); floorSit(GIRL, 1); GIRL.allowObst = new Set(['cama']); GIRL.setFace({ eyes: 'wide', mouth: 'o', sweat: 1 }); lookTo(GIRL, b.bodyWorld(0.7), 0.8); GIRL.noFrame = true;
    shot(x, b.bodyWorld(0.6), V(0.2, 0.12, 1), 15.0, 46, { push: 0.08, orb: 0.05 }); return s; });
  // 7 "que não passa mais pela porta do quarto." — Blub STUCK in the doorway (squashed cheeks, arms flailing); the girl laughs
  at(11.69, 'porta', x => { const s = S.girl; night(0.3); s.userData.door.set(1); const w = Math.sin(x.t * 7); const b = mon(x, s, BL, 15.2, 1.0, -Math.PI / 2, { mouth: 0.5 + 0.2 * w, squint: 0.4, armR: [-1.5, -0.75 + 0.15 * w, 0.4], armL: [-1.5, -0.75 - 0.15 * w, 0.4], gripR: 0, gripL: 0 }, { noQA: true }); b.scale.set(1, 1, 0.84); b.position.x += 0.12 * Math.sin(x.t * 9);
    put(x, s, GIRL, 5.4, 0.2, -1.3); alive(GIRL, x.t, 1, 2); pose15(GIRL, 'laugh', gestW(x.L, 0.3, 9), x.t); GIRL.noFrame = true;
    camPath(x, V(1.2, 5.8, 8.8), V(2.2, 5.4, 7.6), V(11.6, 4.0, 1.0), V(11.6, 4.0, 1.0), 46); return s; });
  // 8 "O do valentão da escola" — street: the bully and his monster RICO, arms crossed, smug
  at(13.83, 'valentao', x => { const s = S.street; put(x, s, VAL, -5.4, 6.8, 0.3); alive(VAL, x.t, 1, 1); pose15(VAL, 'crossArms', gestW(x.L, 0.05, 9), x.t, { face: false }); VAL.setFace({ eyes: 'angry', mouth: 'smirk', browW: 1 });
    mon(x, s, RI, -1.6, 6.6, -0.25, { armR: [-0.3, -0.5, 1.9], armL: [-0.3, -0.5, 1.9], mood: 'smile', headY: 0.2 * Math.sin(x.t * 1.4) });
    shot(x, headP(VAL, -1.4).lerp(RI.headWorld(-1), 0.5), V(0.05, 0.12, 1), 16.5, 48, { push: 0.1, orb: 0.04 }); return s; });
  // 9 "ganha mais do que o pai dele." — Rico fans a stack of cash; the dad turns out his empty pockets, sweating
  at(14.98, 'ganha', x => { const s = S.street; const r = mon(x, s, RI, -1.6, 6.6, -0.45, { armR: [-1.4, 0.2, 0.9], armL: [-0.4, 0.1, 0.6], mouth: 0.4, mood: 'smile' }); const cf = P.cash; s.add(cf); cf.position.copy(r.handWorld('R')).add(V(0, 0.55, 0.2)); cf.rotation.set(0, -0.45, 0.15 * Math.sin(x.t * 6)); cf.scale.setScalar(1.2);
    put(x, s, PAIV, -5.8, 7.4, 0.5); alive(PAIV, x.t, 1, 2); pose15(PAIV, 'shrug', gestW(x.L, 0.3, 9), x.t, { face: false }); PAIV.setFace({ eyes: 'sad', mouth: 'wavy', sweat: 1 }); lookTo(PAIV, cf.position, 0.6);
    shot(x, headP(PAIV, -1.4).lerp(r.headWorld(-1), 0.5), V(0.0, 0.12, 1), 17.0, 48, { push: 0.1, orb: -0.04 }); return s; });
  // 10 "E o do prefeito" — the mayor proudly holding an "ALUGA-SE" sign next to fluffy blue Festo
  at(16.70, 'prefeito', x => { const s = S.party; put(x, s, PREF, -3.6, 20.0, 0.3); alive(PREF, x.t, 1, 1); pose15(PREF, 'holdUp', 1, x.t, { face: false }); PREF.setFace({ eyes: 'happy', mouth: 'grin' }); const sg = P.sign; s.add(sg); sg.position.copy(palm(PREF, 'R').lerp(palm(PREF, 'L'), 0.5)).add(V(0, 0.45, 0.15)); sg.rotation.set(0, 0.3, 0);
    mon(x, s, FE, 1.0, 20.4, -0.3, { mood: 'smile', armR: [-2.4, 0.3, 0.3], armL: [-0.2, 0, 0.3], wristR: 0.4 * Math.sin(x.t * 8) });
    shot(x, headP(PREF, -1.2).lerp(FE.headWorld(-1.0), 0.5), V(0.05, 0.12, 1), 14.0, 46, { push: 0.12, orb: 0.04 }); return s; });
  // 11 "é alugado pra festa de aniversário." — birthday party: Festo dances by the cake, kids cheering, balloons
  at(17.66, 'festa', x => { const s = S.party; s.userData.cake.tick(x.t); const b = Math.sin(x.t * 7); mon(x, s, FE, 1.6, 22.4, 0.5, { mouth: 0.8, lid: 0.0, armR: [-2.6, 0.3 + 0.3 * b, 0.4], armL: [-2.6, 0.3 - 0.3 * b, 0.4], tilt: 0.12 * b, bob: 0.12 * Math.abs(b), gripR: 0, gripL: 0 });
    [[K[0], -1.8, 20.2, 1], [K[2], 5.6, 18.2, 2], [K[4], -4.8, 24.2, 3]].forEach(([c, px, pz, sd]) => { put(x, s, c, px, pz, facing(V(px, 0, pz), V(1.6, 0, 22.4))); alive(c, x.t, 1, sd); pose15(c, 'cheer', gestW(x.L, 0.1 * sd, 9), x.t); c.hip.position.y += 0.12 * Math.abs(Math.sin(x.t * 6 + sd)); c.noFrame = true; });
    confetti(x, s, V(1.6, 0, 23.5), 1, 9); shot(x, FE.headWorld(-1.2), V(0.25, 0.12, 1), 12.0, 46, { push: 0.12, orb: 0.06 }); return s; });
  // 12 "O meu se chama Gorvo," — the reveal: Gorvo stands up tall in HIS room, arms out, proud (low angle)
  at(19.54, 'gorvo', x => { const s = S.room; night(0.4); const k = springE(seg(x.L, 0.0, 0.6)); mon(x, s, GV, 1.6, 0.6, -0.35, { mouth: 0.55, wide: 0.4, armR: [-0.4, 1.1 * k, 0.4], armL: [-0.4, 1.1 * k, 0.4], gripR: 0, gripL: 0, lean: -0.08, lookX: 0.0 });
    const h = GV.headWorld(-1.0); camPath(x, h.clone().add(V(2.6, -2.6, 10.8)), h.clone().add(V(2.0, -2.4, 9.4)), h, h, 46); return s; });
  // 13 "roxo," — quick orbit close on the purple body / spots
  at(21.13, 'roxo', x => { const s = S.room; night(0.3); mon(x, s, GV, 1.6, 0.6, -0.35 + 0.6 * x.u, { breathe: 1.5 }, { noFrame: true }); const b = GV.bodyWorld(0.55); shot(x, b, V(0.2, 0.1, 1), 6.2, 40, { push: 0.15, orb: 0.6, punch: 0.0, pk: 0.15 }); return s; });
  // 14 "com três olhos" — close: the three eyes blink one after the other
  at(21.73, 'olhos', x => { const s = S.room; night(0.3); const m = mon(x, s, GV, 1.6, 0.6, -0.35, {}); m.parts.eyes.forEach((e, i) => e.set(Math.sin(cl((x.L - i * 0.18) / 0.16) * Math.PI), 0.3 * Math.sin(x.t * 3), 0.1)); shot(x, GV.headWorld(0.15), V(-0.25, 0.04, 1), 5.4, 40, { push: 0.12, orb: 0.05 }); return s; });
  // 15 "e uma voz de trovão." — ROAR: jaw wide open, lightning bolts, the curtains blow, camera shakes
  at(22.44, 'trovao', x => { const s = S.room; TT = x.t; night(0.6); const r = sm(seg(x.L, 0.4, 0.6)); mon(x, s, GV, 1.6, 0.6, -0.35, { mouth: 0.2 + 0.8 * r, wide: 0.6 * r, angry: r > 0.5, lean: -0.15 * r, headX: -0.2 * r, armR: [-0.6, 0.9 * r, 0.8], armL: [-0.6, 0.9 * r, 0.8], gripR: 0, gripL: 0 });
    bolts(x, s, GV.headWorld(0.4), r); grade.flash.value = 0.08 * r * (Math.sin(x.t * 40) > 0.5 ? 1 : 0); for (const pp of s.userData.curtain.panels) pp.rotation.y = 0.3 * r * Math.sin(x.t * 8);
    shot(x, GV.headWorld(-0.6), V(-0.2, 0.0, 1), 7.6, 44, { push: 0.1, orb: 0, punch: 0.42, pk: 0.25 }); if (x.L > 0.42) shake(r); return s; });
  // 16 "No primeiro dia," — calendar
  at(24.06, 'primeiro', x => roomCal(x, 'SÁBADO', 1, 'DOMINGO', 2, '#8a3ad8'));
  // 17 "ele chegou todo empolgado." — out from under the bed in a jump: arms up, huge grin, sparkles
  at(24.99, 'empolgado', x => { const s = S.room; night(0.5); const L = x.L; const k = sm(seg(L, 0.0, 0.7)); const jump = Math.max(0, Math.sin(cl((L - 0.55) / 0.5) * Math.PI)) * 0.9;
    const m = mon(x, s, GV, mix(-1.2, 1.4, k), mix(-0.6, 0.4, k), -0.5, { mouth: 0.7, wide: 0.5, armR: [-2.6, 0.5, 0.3], armL: [-2.6, 0.5, 0.3], gripR: 0, gripL: 0, bob: jump, lookX: 0 }, { allowObst: new Set(['pe-cama']) }); sparks(x, s, m.headWorld(0.6), { r: 1.6, up: 2.2, size: 0.25, amt: sm(seg(L, 0.5, 0.8)) });
    camPath(x, V(6.4, 5.0, 8.6), V(5.6, 5.4, 7.4), V(0.4, 4.6, -0.4), V(0.8, 5.0, -0.2), 46); return s; });
  // 18 "E eu dormi." — HIM fast asleep (Z z z); Gorvo's arms droop
  at(26.59, 'dormi', x => { const s = S.room; night(0.6); bedLie(x, s); N.setFace({ eyes: 'closed', mouth: 'smallo' }); breathe(N, x.t, 0.3); zzz(x, s, headP(N, 0.2), 1); const d = sm(seg(x.L, 0.1, 0.6));
    mon(x, s, GV, 0.8, -3.0, -Math.PI / 2 + 0.6, { mouth: 0.5 * (1 - d), sad: d > 0.5, mood: 'frown', armR: [-2.2 * (1 - d), 0.3, 0.3], armL: [-2.2 * (1 - d), 0.3, 0.3], lean: 0.15 * d, headX: 0.25 * d }, { allowObst: new Set(['criado-mudo']), noFrame: true });
    camAt(x, V(-10.2 + 0.3 * x.u, 11.0, -3.2 - 0.4 * x.u), V(-2.0, 4.4, -6.8), 48); return s; });
  // 19 "Na segunda," — calendar
  at(27.37, 'segunda', x => roomCal(x, 'DOMINGO', 2, 'SEGUNDA', 3, '#2a62d8', { orb: -0.06 }));
  // 20 "ele sussurrou no escuro:" — dim room: Gorvo leans in over the bed to HIS ear, eyes glinting
  at(28.17, 'sussurrou', x => { const s = S.room; night(1.3); s.userData.lamp.set(0.3); bedSit(x, s); alive(N, x.t, 0.6, 1); N.setFace({ eyes: 'tired', mouth: 'flat' }); N.noFrame = true;
    mon(x, s, GV, 2.2, -1.6, -0.75, { lean: 0.2, headX: 0.1, headZ: 0.15, mouth: 0.12 + 0.1 * Math.sin(x.t * 9), lid: 0.4, armR: [-1.0, 0.1, 1.3], armL: [-0.5, 0.0, 0.5], gripR: 0.5, lookX: -0.4 });
    shot(x, GV.headWorld(-0.3), V(-0.35, 0.05, 1), 6.4, 42, { push: 0.15, orb: 0.05 }); return s; });
  // 21 "Eu vou te pegar." — close: claws up, wicked grin, three angry eyes
  at(29.40, 'pegar', x => { const s = S.room; night(1.2); s.userData.lamp.set(0.35); const k = springE(seg(x.L, 0.1, 0.5)); mon(x, s, GV, 0.4, -6.2, -Math.PI / 2 + 0.2, { lean: 0.35, mouth: 0.35 + 0.4 * k, wide: 0.3, angry: true, armR: [-1.7 * k, 0.5, 1.0], armL: [-1.7 * k, 0.5, 1.0], gripR: 0.05, gripL: 0.05 }, { noQA: false, allowObst: new Set(['criado-mudo', 'colchao']) });
    camAt(x, V(-9.6 + 0.3 * x.u, 9.6, -3.2 - 0.4 * x.u), GV.headWorld(-0.6), 40); return s; });
  // 22 "Eu respondi:" — HIM opens ONE eye, unimpressed
  at(30.92, 'respondi', x => { const s = S.room; night(1.0); s.userData.lamp.set(0.4); bedLie(x, s); N.setFace({ eyes: x.L > 0.3 ? 'tired' : 'closed', mouth: 'flat' }); lookTo(N, V(1, 6, -6), 0.3);
    const h = headP(N, 0.1); camAt(x, h.clone().add(V(0.5, 2.6 - 0.3 * x.u, 2.8 - 0.3 * x.u)), h, 40); x.focus = 3.6; return s; });
  // 23 "tá, e daí?" — HIM sits up and shrugs; Gorvo's jaw DROPS ("!")
  at(31.75, 'dai', x => { const s = S.room; night(0.8); bedSit(x, s); alive(N, x.t, 1, 1); pose15(N, 'shrug', gestW(x.L, 0.05, 9), x.t, { face: false }); N.setFace({ eyes: 'tired', mouth: 'smirk' });
    const j = springE(seg(x.L, 0.2, 0.55)); mon(x, s, GV, 1.4, -4.4, -Math.PI / 2 + 0.4, { mouth: j, wide: 0.2, lid: 0, armR: [0, 0, 0.2], armL: [0, 0, 0.2], lean: -0.1 * j }, { allowObst: new Set(['criado-mudo']) }); bubble(x, s, FX.ex, GV.headWorld(1.6), 0.3, 1.3);
    shot(x, headP(N, -1.0).lerp(GV.headWorld(-0.6), 0.5), V(-0.3, 0.14, 1), 16.0, 46, { push: 0.1, orb: 0.05 }); return s; });
  // 24 "Na terça," — calendar
  at(32.59, 'terca', x => roomCal(x, 'SEGUNDA', 3, 'TERÇA', 4, '#e8283a'));
  // 25 "mostrou as garras." — close: the fist OPENS, claws spread with a glint
  at(33.39, 'garras', x => { const s = S.room; night(0.8); const k = springE(seg(x.L, 0.15, 0.5)); mon(x, s, GV, 1.4, -4.4, -Math.PI / 2 + 0.4, { angry: true, mouth: 0.3, armR: [-1.4, 0.3, 1.2], armL: [0, 0, 0.2], gripR: 1.0 - 1.1 * k, wristR: -0.3 * k }, { allowObst: new Set(['criado-mudo']), noFrame: true });
    const hp = GV.handWorld('R'); sparks(x, s, hp, { r: 0.6, up: 1.0, size: 0.2, amt: sm(seg(x.L, 0.4, 0.6)), col: '#ffffff' }); shot(x, hp, V(-0.6, 0.2, 1), 4.4, 40, { push: 0.14, orb: 0.08 }); return s; });
  // 26 "Eu disse que faziam cosquinha." — a claw pokes HIS belly; he bursts out laughing; Gorvo "?"
  at(34.67, 'cosquinha', x => { const s = S.room; night(0.6); bedSit(x, s); alive(N, x.t, 1, 1); pose15(N, 'laugh', gestW(x.L, 0.2, 9), x.t); N.torso.rotation.z += 0.06 * Math.sin(x.t * 18);
    mon(x, s, GV, 0.9, -5.2, -Math.PI / 2 + 0.25, { lean: 0.25, armR: [-1.2, -0.2, 0.6], armL: [0, 0, 0.2], gripR: 0.15, mood: 'frown', lookX: -0.2 }, { allowObst: new Set(['criado-mudo', 'colchao']), allow: new Set([N.name]) }); bubble(x, s, FX.q, GV.headWorld(1.6), 0.7, 1.2);
    shot(x, headP(N, -1.0).lerp(GV.headWorld(-0.6), 0.5), V(-0.3, 0.12, 1), 15.5, 46, { push: 0.1, orb: -0.04 }); return s; });
  // 27 "Na quarta," — calendar
  at(36.19, 'quarta', x => roomCal(x, 'TERÇA', 4, 'QUARTA', 5, '#3ab04a', { orb: -0.06 }));
  // 28 "fez as luzes piscarem a noite inteira." — Gorvo with arms raised, eyes glowing; the ceiling light FLICKERS on/off; HIM reads, calm
  at(36.96, 'luzes', x => { const s = S.room; night(0.8); const f = (Math.sin(x.t * 17) + Math.sin(x.t * 29)) > 0.4 ? 1 : 0; s.userData.ceil.intensity = 70 * f; s.userData.fan.bulb.material.emissiveIntensity = 0.2 + 1.6 * f; s.userData.lamp.set(0.6 + 0.4 * f);
    mon(x, s, GV, 2.0, -1.2, -0.7, { armR: [-2.7, 0.4, 0.2], armL: [-2.7, 0.4, 0.2], gripR: 0, gripL: 0, mouth: 0.4, angry: true, wiggle: 1, tilt: 0.06 * Math.sin(x.t * 9) });
    bedSit(x, s); alive(N, x.t, 1, 1); N.setFace({ eyes: 'tired', mouth: 'flat' }); N.noFrame = true; camPath(x, V(6.6, 5.2, 8.0), V(6.0, 5.0, 7.2), V(1.2, 5.2, -1.6), V(1.4, 5.4, -1.6), 46); return s; });
  // 29 "Eu pedi pra ele aproveitar e ligar o ventilador." — HIM points up at the fan; Gorvo, annoyed, pulls the chain: the fan spins, breeze
  at(39.23, 'ventilador', x => { const s = S.room; night(0.4); const on = sm(seg(x.L, 1.0, 1.6)); s.userData.fan.spin(x.t * 12 * on); bedSit(x, s); alive(N, x.t, 1, 1); pose15(N, 'pointAt', gestW(x.L, 0.1, 1.2), x.t, { face: false }); N.armR.piv.rotation.x -= 0.8 * gestW(x.L, 0.1, 1.2); N.setFace(x.L < 1.4 ? { eyes: 'normal', mouth: 'smile' } : { eyes: 'closed', mouth: 'smile' });
    mon(x, s, GV, 1.4, -3.0, -0.9, { mood: 'frown', angry: true, lid: 0.3, armR: [-2.5, 0.0, 0.3], armL: [0, 0, 0.2], gripR: 0.8, headX: -0.3 });
    shot(x, headP(N, -0.6).lerp(GV.headWorld(-0.3), 0.55), V(-0.2, 0.08, 1), 16.0, 54, { push: 0.1, orb: -0.03 }); return s; });
  // 30 "Na quinta," — calendar
  at(41.68, 'quinta', x => roomCal(x, 'QUARTA', 5, 'QUINTA', 6, '#e8743a'));
  // 31 "apareceu o chefe dos monstros." — the door blows open in a puff of dark smoke: the BOSS steps in; Gorvo jumps
  at(42.43, 'chefe', x => { const s = S.room; night(0.9); const L = x.L; s.userData.door.set(sm(seg(L, 0.0, 0.35))); const k = sm(seg(L, 0.25, 1.4)); chefe(x, s, mix(10.8, 9.0, k), 4.0, -Math.PI / 2 + 0.25, { mood: 'frown', angry: true, legR: 0.4 * Math.sin(k * 9) * (1 - k), legL: -0.4 * Math.sin(k * 9) * (1 - k) }, { noFrame: L < 0.6, allowObst: new Set(['porta']) });
    puff(x, s, V(11.6, 1.0, 4.0), seg(L, 0.0, 1.2), 2.2, { col: '#5a4a6a', amt: 0.7 }); mon(x, s, GV, 2.2, -1.0, -0.4, { mouth: 0.7, lid: 0, armR: [-1.6, 0.4, 1.4], armL: [-1.6, 0.4, 1.4], lean: -0.15 }, { noFrame: true });
    camPath(x, V(-1.8, 6.0, 12.0), V(-1.0, 5.6, 11.0), V(8.6, 6.0, 3.0), V(8.0, 7.0, 3.2), 46); return s; });
  // 32 "Enorme," — low angle: the boss towers up to the ceiling
  at(44.60, 'enorme', x => { const s = S.room; night(0.9); chefe(x, s, 8.0, 3.0, -Math.PI / 2 + 0.4, { mood: 'frown', angry: true, armR: [-0.2, 0.1, 0.3], armL: [-0.2, 0.1, 0.3] }); const h = CH.headWorld(-0.4); camPath(x, V(2.6, 1.4, 7.4), V(3.2, 1.2, 7.0), h, h, 50); return s; });
  // 33 "de terno preto," — tilt up the black suit: shoes → tie
  at(45.27, 'terno', x => { const s = S.room; night(0.8); chefe(x, s, 8.0, 3.0, -Math.PI / 2 + 0.5, { armR: [-0.2, 0.1, 0.3], armL: [-0.2, 0.1, 0.3] }, { noFrame: true }); const k = eio(x.u); const p = V(8.0, mix(3.2, 8.0, k), 3.0); camAt(x, V(3.2, mix(3.4, 6.8, k), 6.6), p, 44); return s; });
  // 34 "com um relógio de ouro." — close: the gold watch on his wrist gleams
  at(46.33, 'relogio', x => { const s = S.room; night(0.6); chefe(x, s, 8.0, 3.0, -Math.PI / 2 + 0.5, { armL: [-1.3, -0.2, 1.5], wristL: 0.2, armR: [-0.2, 0.1, 0.3] }, { noFrame: true }); const w = CH.parts.watch.getWorldPosition(V()); sparks(x, s, w, { r: 0.5, up: 0.8, size: 0.22, col: '#fff4b0', amt: sm(seg(x.L, 0.3, 0.6)) }); bloom.strength = 0.35;
    shot(x, w, V(-0.6, 0.2, 1), 3.2, 40, { push: 0.15, orb: 0.08 }); return s; });
  // 35 "Olhou pro Gorvo e disse:" — the boss looks DOWN at little Gorvo, who shrinks back, sweating
  at(47.64, 'olhou', x => { const s = S.room; night(0.8); chefe(x, s, 7.0, 2.4, -Math.PI / 2 + 0.5, { headX: 0.35, mood: 'frown', angry: true, armR: [-0.2, 0.1, 0.3], armL: [-0.2, 0.1, 0.3] }); mon(x, s, GV, 1.2, 0.0, 1.0, { sad: 1, mood: 'frown', lean: 0.2 * sm(seg(x.L, 0.2, 0.8)), armR: [-1.0, -0.4, 1.6], armL: [-1.0, -0.4, 1.6], lookY: 0.6, headX: -0.25 });
    shot(x, CH.headWorld(-1.4).lerp(GV.headWorld(0), 0.5), V(0.15, 0.1, 1), 16.0, 48, { push: 0.1, orb: 0.04 }); return s; });
  // 36 "Sexta-feira." — close on the boss: finger up, one word
  at(49.06, 'sextafeira', x => { const s = S.room; night(0.8); chefe(x, s, 7.0, 2.4, -Math.PI / 2 + 0.5, { headX: 0.2, mouth: x.L < 0.7 ? 0.35 + 0.2 * Math.sin(x.t * 14) : 0, mood: 'frown', angry: true, armR: [-2.2, -0.3, 1.2], armL: [-0.2, 0.1, 0.3], gripR: 0.9 });
    shot(x, CH.headWorld(-0.8), V(-0.9, -0.05, 1), 9.4, 42, { push: 0.15, orb: 0.05 }); return s; });
  // 37 "Ou você assusta essa criança," — he points across the room at HIM (sitting up in bed)
  at(50.15, 'assusta', x => { const s = S.room; night(0.8); chefe(x, s, 7.0, 2.4, -Math.PI / 2 + 0.3, { mouth: 0.3 + 0.2 * Math.sin(x.t * 12), angry: true, armR: [-1.55, 0.2, 0.15], armL: [-0.2, 0.1, 0.3], gripR: 0.6 }); bedSit(x, s); alive(N, x.t, 1, 1); N.setFace({ eyes: 'normal', mouth: 'flat', browUp: 1 }); lookTo(N, CH.headWorld(), 0.7); N.noFrame = true;
    camPath(x, V(1.6, 7.4, 7.2), V(2.2, 7.2, 6.6), CH.headWorld(-1.0), CH.headWorld(-1.0), 46); return s; });
  // 38 "ou está demitido." — he holds up the CONTRACT and stamps a thumbs-down; Gorvo gulps
  at(51.84, 'demitido', x => { const s = S.room; night(0.8); chefe(x, s, 7.0, 2.4, -Math.PI / 2 + 0.5, { mouth: 0.3, angry: true, armR: [-1.6, 0.1, 0.9], armL: [-0.2, 0.1, 0.3], gripR: 0.4 }); const ct = P.contract; s.add(ct); ct.position.copy(CH.handWorld('R')).add(V(-0.5, 0.9, 0.3)); ct.rotation.set(0, -Math.PI / 2 + 0.5 + Math.PI, 0); ct.scale.setScalar(1.3); ct.tear(0);
    mon(x, s, GV, 1.6, 0.4, 1.0, { sad: 1, mood: 'frown', mouth: 0, headX: 0.2 * Math.abs(Math.sin(x.t * 6)), armR: [-0.4, -0.3, 1.0], armL: [-0.4, -0.3, 1.0] });
    shot(x, CH.headWorld(-2.0).lerp(GV.headWorld(0), 0.5), V(0.1, 0.12, 1), 16.0, 48, { push: 0.12, orb: -0.04 }); return s; });
  // 39 "Na sexta," — calendar
  at(53.15, 'sexta', x => roomCal(x, 'QUINTA', 6, 'SEXTA', 7, '#d8222a', { orb: -0.06 }));
  // 40 "o Gorvo tentou tudo." — determined Gorvo: fists clench, eyes narrowed, a stomp
  at(53.91, 'tentou', x => { const s = S.room; night(0.7); const k = springE(seg(x.L, 0.1, 0.5)); mon(x, s, GV, 2.0, 0.6, -0.4, { angry: true, mouth: 0, mood: 'frown', armR: [-1.4 * k, 0.1, 2.0 * k], armL: [-1.4 * k, 0.1, 2.0 * k], gripR: 1, gripL: 1, bob: -0.12 * sm(seg(x.L, 0.8, 1.0)) });
    shot(x, GV.headWorld(-0.8), V(-0.15, 0.05, 1), 7.2, 42, { push: 0.15, orb: 0.06 }); return s; });
  // 41 "Pulou da cortina," — the curtain flies open: Gorvo LEAPS out, arms up; HIM reads a comic in bed
  at(55.44, 'cortina', x => { const s = S.room; night(0.7); const L = x.L; const pn = s.userData.curtain.panels; pn[1].rotation.y = -1.1 * sm(seg(L, 0.0, 0.3)); pn[0].rotation.y = 0.3 * sm(seg(L, 0.0, 0.3));
    const j = sm(seg(L, 0.05, 0.75)); mon(x, s, GV, mix(-10.6, -7.0, j), mix(0.8, -0.2, j), Math.PI / 2 - 0.3, { mouth: 0.9, wide: 0.5, armR: [-2.7, 0.5, 0.2], armL: [-2.7, 0.5, 0.2], gripR: 0, gripL: 0, legR: -0.6 * Math.sin(j * Math.PI), legL: 0.3 * Math.sin(j * Math.PI), bob: 1.8 * Math.sin(j * Math.PI) }, { allowObst: new Set(['bau']) });
    camPath(x, V(-1.4, 5.0, 11.6), V(-2.4, 5.0, 10.4), V(-8.6, 4.6, 0.6), V(-7.4, 4.8, -0.2), 46); return s; });
  // 42 "Gritou no meu ouvido," — Gorvo yells into HIS ear (sound rings); HIM keeps reading, unbothered
  at(56.53, 'gritou', x => { const s = S.room; night(0.6); bedSit(x, s); alive(N, x.t, 1, 1); N.setFace({ eyes: 'tired', mouth: 'flat' }); pose15(N, 'holdFront', 1, x.t, { face: false }); const bk = P.book; s.add(bk); bk.position.copy(palm(N, 'R').lerp(palm(N, 'L'), 0.5)).add(V(0, 0.4, 0.1)); bk.rotation.set(-0.3, 0, 0);
    const m = mon(x, s, GV, 0.3, -6.6, -Math.PI / 2 + 0.15, { lean: 0.35, mouth: 1, wide: 0.6, angry: true, armR: [-0.6, 0.6, 1.4], armL: [-0.6, 0.6, 1.4], gripR: 0, gripL: 0 }, { allowObst: new Set(['criado-mudo', 'colchao']) });
    growl(x, s, m.parts.mouth.getWorldPosition(V()).add(V(-0.6, 0, 0)), 1); camAt(x, V(-10.0 + 0.3 * x.u, 10.2, -2.6 - 0.4 * x.u), headP(N, -0.4).lerp(m.headWorld(-0.3), 0.5), 46); return s; });
  // 43 "Puxou o lençol," — he YANKS the blanket off the bed; HIM lies there, calm
  at(57.85, 'lencol', x => { const s = S.room; night(0.6); const k = sm(seg(x.L, 0.15, 0.6)); bedLie(x, s); blanket(s, 4.5 + 1.2 * Math.sin(k * Math.PI), 1.5 + 6.0 * k, 0.9 * k); N.setFace({ eyes: 'tired', mouth: 'flat' }); lookTo(N, V(-3.5, 6, 6), 0.4); N.noFrame = true;
    mon(x, s, GV, -3.3, 5.2, Math.PI, { lean: -0.25 * k, armR: [-1.6 + 0.6 * k, 0.2, 0.9], armL: [-1.6 + 0.6 * k, 0.2, 0.9], gripR: 0.9, gripL: 0.9, mouth: 0.6, angry: true }, { noFrame: true });
    shot(x, V(-3.5, 4.6, 0.2), V(0.6, 0.35, 1), 14.0, 46, { push: 0.12, orb: 0.05 }); return s; });
  // 44 "Imitou a voz da minha mãe." — headscarf on, hands on hips, falsetto "filhooo!" — HIM raises an eyebrow
  at(58.76, 'mae', x => { const s = S.room; night(0.4); const m = mon(x, s, GV, 1.6, -1.6, -0.75, { mouth: 0.35 + 0.25 * Math.sin(x.t * 13), lid: 0.2, armR: [0.3, 0.9, 2.1], armL: [0.3, 0.9, 2.1], tilt: 0.15 * Math.sin(x.t * 4), wiggle: 1 }); const sc = P.scarf; m.parts.head.add(sc); sc.position.set(0, 0.25, -0.05); sc.scale.setScalar(1.0);
    bedSit(x, s); alive(N, x.t, 1, 1); N.setFace({ eyes: 'tired', mouth: 'flat', browUp: 1 }); N.noFrame = true; shot(x, m.headWorld(-0.8), V(-0.35, 0.08, 1), 8.6, 42, { push: 0.15, orb: 0.06 }); return s; });
  // 45 "Nada." — HIM: blank stare. A beat.
  at(60.52, 'nada2', x => { const s = S.room; night(0.6); bedSit(x, s); alive(N, x.t, 0.4, 1); N.setFace({ eyes: 'normal', mouth: 'flat' }); lookTo(N, camera.position, 0.8); shot(x, headP(N, -0.3), V(0.1, 0.02, 1), 4.6, 40, { push: 0.12, orb: 0 }); return s; });
  // 46 "Ele sentou no chão, desmoronado," — Gorvo slides down to the floor, back against the bed, slumped
  at(61.17, 'sentou', x => { const s = S.room; night(0.8); const k = sm(seg(x.L, 0.0, 0.9)); mon(x, s, GV, 0.4, -1.2, 0.35, { sit: k, seatY: 0.75, sad: k > 0.5, mood: 'frown', lean: 0.3 * k, headX: 0.35 * k, armR: [-0.1, -0.1, 0.1], armL: [-0.1, -0.1, 0.1], lid: 0.3 * k, spread: 0.25 * k }, { allowObst: new Set(['pe-cama']) });
    shot(x, GV.headWorld(-1.0), V(0.15, 0.2, 1), 8.6, 42, { push: 0.12, orb: 0.05 }); return s; });
  // 47 "e uma lágrima roxa escorreu." — close: a purple tear rolls down from a side eye
  at(63.32, 'lagrima', x => { const s = S.room; night(0.8); mon(x, s, GV, 0.4, -1.2, 0.35, { sit: 1, seatY: 0.75, sad: true, mood: 'frown', lean: 0.3, headX: 0.25, armR: [-0.1, -0.1, 0.1], armL: [-0.1, -0.1, 0.1], lid: 0.3, spread: 0.25, tear: sm(seg(x.L, 0.15, 1.5)) }, { allowObst: new Set(['pe-cama']), noFrame: true });
    shot(x, GV.eyeWorld(1).add(V(0, -0.4, 0)), V(0.35, 0.05, 1), 3.0, 40, { push: 0.12, orb: 0.06 }); return s; });
  // 48 "Perguntou:" — he looks up at HIM on the bed
  at(65.04, 'perguntou', x => { const s = S.room; night(0.8); mon(x, s, GV, 0.4, -1.2, 0.35 - 0.5 * sm(seg(x.L, 0.0, 0.5)), { sit: 1, seatY: 0.75, sad: true, mood: 'frown', lean: 0.15, headX: -0.3, lookY: 0.4, armR: [-0.1, -0.1, 0.1], armL: [-0.1, -0.1, 0.1], spread: 0.25, tear: 1 }, { allowObst: new Set(['pe-cama']) });
    shot(x, GV.headWorld(-0.5), V(0.3, 0.45, 1), 6.6, 42, { push: 0.14, orb: 0.05 }); return s; });
  // 49 "como você não tem medo de nada?" — palms open, pleading three-eyed look (HIM above, in the bed)
  at(65.71, 'como', x => { const s = S.room; night(0.8); mon(x, s, GV, 0.4, -1.2, -0.15, { sit: 1, seatY: 0.75, sad: true, mood: 'frown', mouth: 0.15 + 0.15 * Math.sin(x.t * 10), headX: -0.35, lookY: 0.5, armR: [-1.0, 0.35, 0.9], armL: [-1.0, 0.35, 0.9], gripR: 0, gripL: 0, spread: 0.25, tear: 1 }, { allowObst: new Set(['pe-cama']) });
    bedSit(x, s); alive(N, x.t, 1, 1); N.setFace({ eyes: 'sad', mouth: 'flat' }); lookTo(N, GV.headWorld(), 0.7); N.noFrame = true; shot(x, GV.headWorld(-0.3).lerp(headP(N), 0.3), V(0.6, -0.1, 1), 9.2, 44, { push: 0.12, orb: 0.05 }); return s; });
  // 50 "Eu não respondi." — HIM turns his face to the window, quiet
  at(67.52, 'naorespondi', x => { const s = S.room; night(0.9); bedSit(x, s); alive(N, x.t, 0.6, 1); N.head.rotation.y += 0.7 * sm(seg(x.L, 0.0, 0.5)); N.head.rotation.x += 0.15; N.setFace({ eyes: 'sad', mouth: 'flat' }); shot(x, headP(N, -0.5), V(-0.55, 0.05, 1), 6.4, 42, { push: 0.12, orb: -0.05 }); return s; });
  // 51 "Mas ele já tinha reparado em tudo." — Gorvo, still on the floor, his three eyes scanning the room
  at(68.42, 'reparado', x => { const s = S.room; night(0.8); mon(x, s, GV, 0.4, -1.2, 0.2, { sit: 1, seatY: 0.75, mood: 'flat', headY: 0.6 * Math.sin(x.L * 2.4), lookX: 0.8 * Math.sin(x.L * 3.1), armR: [-0.1, -0.1, 0.1], armL: [-0.1, -0.1, 0.1], spread: 0.25 }, { allowObst: new Set(['pe-cama']) });
    shot(x, GV.headWorld(-0.3), V(0.1, 0.06, 1), 5.4, 40, { push: 0.12, orb: 0.05 }); return s; });
  // 52 "Eu durmo de luz acesa." — the bedside lamp glowing; HIM asleep beyond it
  at(70.46, 'luz', x => { const s = S.room; night(0.6); bedLie(x, s); N.setFace({ eyes: 'closed', mouth: 'smile' }); breathe(N, x.t, 0.3); s.userData.lamp.set(0.85); N.noFrame = true; const lp = s.userData.lamp.getWorldPosition(V()).add(V(0, 1.3, 0)); bloom.strength = 0.22;
    camAt(x, lp.clone().add(V(3.2 - 0.4 * x.u, 1.0, 3.6 - 0.6 * x.u)), lp.clone().add(V(-0.8, -0.3, 0)), 44); return s; });
  // 53 "Nunca desligo o rádio." — the radio, its dial glowing, little sound waves
  at(71.90, 'radio', x => { const s = S.room; night(0.6); const rp = s.userData.radio.getWorldPosition(V()).add(V(0, 0.55, 0)); growl(x, s, rp.clone().add(V(-0.3, 0.1, 0.5)), 0.6); bloom.strength = 0.32; s.userData.radio.set(1.2);
    camAt(x, rp.clone().add(V(1.6 - 0.5 * x.u, 0.7, 2.6 - 0.4 * x.u)), rp, 40); x.focus = 3; x.scene = s; return s; });
  // 54 "E toda noite tem dois pratos na mesa," — his kitchen: HIM at the table; the second plate in front of an empty chair
  at(73.26, 'pratos', x => { const s = S.kitchen; night(0.5); sitAt(x, s, N, { x: 0, z: -0.6, ry: 0 }); alive(N, x.t, 1, 1); N.setFace({ eyes: 'normal', mouth: 'flat' }); steam(x, s, V(0, SC.table + 0.4, 2.6), 0.8, 0.6);
    camPath(x, V(5.4, 7.6, 9.6), V(4.4, 7.0, 8.6), V(0, 2.8, 1.4), V(0, 2.8, 1.4), 44); return s; });
  // 55 "mas um sempre esfria." — close on the second plate: the steam thins out and stops (cool tint)
  at(75.67, 'esfria', x => { const s = S.kitchen; night(0.5); cool(sm(seg(x.L, 0.3, 1.4))); steam(x, s, V(0, SC.table + 0.4, 2.6), 1 - sm(seg(x.L, 0.2, 1.2)), 0.6); shot(x, V(0, SC.table + 0.3, 2.6), V(0.3, 0.7, 1), 4.0, 40, { push: 0.15, orb: 0.06 }); bokeh.uniforms.aperture.value = 0.0016; return s; });
  // 56 "Minha mãe trabalha de madrugada," — Mum in nurse scrubs at the front door, waving goodbye (night)
  at(77.20, 'madrugada', x => { const s = S.living; night(1.0); s.userData.door.set(sm(seg(x.L, 0.0, 0.5))); put(x, s, MAE, 9.2, 4.0, -Math.PI / 2 + 0.6); alive(MAE, x.t, 1, 1); pose15(MAE, 'waveR', gestW(x.L, 0.3, 9), x.t); MAE.setFace({ eyes: 'happy', mouth: 'smile' }); MAE.allowObst = new Set(['porta']);
    put(x, s, N, 3.6, 3.0, 1.0); alive(N, x.t, 1, 2); pose15(N, 'wave', gestW(x.L, 0.5, 9) * 0.6, x.t, { face: false }); N.setFace({ eyes: 'sad', mouth: 'smile' }); N.noFrame = true;
    shot(x, headP(MAE, -1.2).lerp(headP(N, -1.2), 0.35), V(-0.25, 0.12, 1), 12.0, 44, { push: 0.1, orb: 0.05 }); return s; });
  // 57 "e eu fico sozinho," — HIM eating alone; across the table: an empty chair
  at(78.86, 'sozinho', x => { const s = S.kitchen; night(0.7); sitAt(x, s, N, { x: 0, z: -0.6, ry: 0 }); alive(N, x.t, 1, 1); N.head.rotation.x += 0.25; N.setFace({ eyes: 'sad', mouth: 'flat' }); camPath(x, V(0.4, 6.0, 9.6), V(0.4, 5.6, 8.6), V(0, 3.4, 0.4), V(0, 3.4, 0.4), 44); return s; });
  // 58 "todas as noites." — time-lapse at his window: moon arcs, lamp on, HIM alone in bed, again and again
  at(79.88, 'noites', x => { const s = S.room; const ph = (x.L / x.d) * 2.5 % 1; night(1.0); tint(0.8 + 0.1 * Math.sin(ph * 6.28), 0.85, 1.15); bedSit(x, s); alive(N, x.t, 1, 1); N.head.rotation.y -= 0.5; N.setFace({ eyes: 'sad', mouth: 'flat' });
    camPath(x, V(3.6, 7.0, 8.0), V(3.0, 6.6, 7.0), V(-4.0, 5.0, -4.0), V(-4.2, 5.0, -4.0), 46); return s; });
  // 59 "Então ele entendeu." — Gorvo's realization: three eyes wide, a soft glow behind him
  at(80.98, 'entendeu', x => { const s = S.room; night(0.6); mon(x, s, GV, 0.4, -1.2, 0.2, { sit: 1, seatY: 0.75, mouth: 0, mood: 'flat', lid: 0, lookY: 0.2, armR: [-0.1, -0.1, 0.1], armL: [-0.1, -0.1, 0.1], spread: 0.25 }, { allowObst: new Set(['pe-cama']) }); glowAt(x, s, GV.headWorld(0).add(V(0, 0, -1.6)), sm(seg(x.L, 0.15, 0.5)) * 0.7, 7);
    shot(x, GV.headWorld(-0.3), V(0.1, 0.02, 1), 6.6, 40, { push: 0.1, orb: 0, punch: 0.2, pk: 0.25 }); return s; });
  // 60 "Não era coragem." — HIM hugging his knees in the big bed, small, from above
  at(81.90, 'coragem', x => { const s = S.room; night(0.9); bedSit(x, s); alive(N, x.t, 1, 1); for (const L of [N.legR, N.legL]) { L.piv.rotation.x -= 0.6; if (L.knee) L.knee.rotation.x += 1.2; } pose15(N, 'holdFront', 1, x.t, { face: false }); N.head.rotation.x += 0.25; N.setFace({ eyes: 'sad', mouth: 'frown' });
    camPath(x, V(-1.0, 12.0, 0.4), V(-1.6, 11.0, -0.6), V(-3.5, 3.6, -6.0), V(-3.5, 3.6, -6.2), 46); return s; });
  // 61 "Eu já conhecia o maior medo que existe:" — the dark hallway/living room: HIM alone, staring at the closed front door
  at(83.12, 'conhecia', x => { const s = S.living; night(1.4); put(x, s, N, 3.0, 1.4, 0.9); alive(N, x.t, 1, 1); N.setFace({ eyes: 'sad', mouth: 'flat' }); camPath(x, V(9.4, 5.2, 7.4), V(8.6, 5.0, 6.6), V(3.0, 4.2, 1.4), V(3.0, 4.2, 1.4), 44); return s; });
  // 62 "o silêncio de uma casa vazia." — wide: empty dark living room, HIM tiny on the big sofa; the clock ticking
  at(85.67, 'silencio', x => { const s = S.living; night(1.6); sitAt(x, s, N, { x: -1.6, z: -5.9, ry: 0 }); N.root.position.y = 0.2; alive(N, x.t, 0.5, 1); N.setFace({ eyes: 'sad', mouth: 'flat' }); N.allowObst = new Set(['sofá']);
    camPath(x, V(6.0, 6.6, 14.0), V(5.0, 7.4, 15.4), V(-1.6, 3.0, -5.4), V(-1.6, 3.2, -5.4), 46); return s; });
  // 63 "Perto disso, monstro nenhum me assusta." — back in the room: HIM looks down at Gorvo and gives a small, sad smile
  at(87.64, 'perto', x => { const s = S.room; night(0.7); bedSit(x, s); alive(N, x.t, 1, 1); N.setFace({ eyes: 'happy', mouth: 'smile', tears: 1 }); lookTo(N, GV.headWorld ? V(0.4, 4.4, -1.2) : V(), 0.6); pose15(N, 'shrug', gestW(x.L, 0.7, 9) * 0.6, x.t, { face: false });
    mon(x, s, GV, 0.4, -1.2, -0.35, { sit: 1, seatY: 0.75, sad: true, mood: 'frown', headX: -0.3, lookY: 0.5, armR: [-0.1, -0.1, 0.1], armL: [-0.1, -0.1, 0.1], spread: 0.25 }, { allowObst: new Set(['pe-cama']) });
    shot(x, headP(N, -0.9).lerp(GV.headWorld(-0.5), 0.5), V(0.55, 0.2, 1), 12.4, 44, { push: 0.12, orb: 0.05 }); return s; });
  // 64 "O Gorvo ficou quieto um tempão." — Gorvo sits still on the floor; the wall clock's hands race
  at(90.07, 'quieto', x => { const s = S.room; night(0.8); mon(x, s, GV, 0.4, -1.2, 0.25, { sit: 1, seatY: 0.75, mood: 'flat', lid: 0.3, armR: [-0.1, -0.1, 0.1], armL: [-0.1, -0.1, 0.1], spread: 0.25, breathe: 0.4 }, { allowObst: new Set(['pe-cama']) });
    const c = s.userData.cal; c.set('SEXTA', 7, 'SEXTA', 7, 0, '#d8222a'); camPath(x, V(6.4, 6.6, 9.0), V(6.0, 6.2, 8.4), V(1.4, 3.6, -2.0), V(1.4, 3.6, -2.0), 46); grade.vig.value = 0.5; return s; });
  // 65 "Depois pegou o contrato" — he pulls the CONTRACT out and stares at it
  at(91.97, 'contrato', x => { const s = S.room; night(0.6); const m = mon(x, s, GV, 0.6, -0.4, -0.2, { sit: 1, seatY: 0.75, mood: 'flat', headX: 0.3, lookY: -0.4, armR: [-1.1, 0.0, 1.1], armL: [-1.1, 0.0, 1.1], gripR: 0.6, gripL: 0.6, spread: 0.25 }, { allowObst: new Set(['pe-cama']) });
    const ct = P.contract; s.add(ct); ct.position.copy(m.handWorld('R').lerp(m.handWorld('L'), 0.5)).add(V(0, 0.4, 0.15)); ct.rotation.set(-0.4, -0.2, 0); ct.tear(0); shot(x, ct.position.clone().lerp(m.headWorld(), 0.5), V(0.2, 0.25, 1), 5.4, 40, { push: 0.14, orb: 0.06 }); return s; });
  // 66 "e rasgou ao meio." — RIP: the two halves fly apart
  at(93.47, 'rasgou', x => { const s = S.room; night(0.4); const k = springE(seg(x.L, 0.1, 0.45)); const m = mon(x, s, GV, 0.6, -0.4, -0.2, { sit: 1, seatY: 0.75, mood: 'smile', angry: k < 0.5, headX: 0.15, armR: [-1.1, 0.5 * k, 1.1], armL: [-1.1, 0.5 * k, 1.1], gripR: 0.6, gripL: 0.6, spread: 0.25 }, { allowObst: new Set(['pe-cama']) });
    const ct = P.contract; s.add(ct); ct.position.copy(m.handWorld('R').lerp(m.handWorld('L'), 0.5)).add(V(0, 0.4, 0.15)); ct.rotation.set(-0.4, -0.2, 0); ct.tear(1.4 * k); sparks(x, s, ct.position, { r: 0.8, up: 1.2, size: 0.18, amt: sm(seg(x.L, 0.2, 0.5)) });
    shot(x, ct.position.clone().lerp(m.headWorld(), 0.5), V(0.2, 0.25, 1), 6.4, 40, { push: 0.1, orb: -0.06, punch: 0.15, pk: 0.2 }); return s; });
  // 67 "Sentou na beira da minha cama" — Gorvo climbs up and sits on the edge of the bed next to HIM
  at(94.61, 'beira', x => { const s = S.room; night(0.5); const k = sm(seg(x.L, 0.0, 0.8)); mon(x, s, GV, mix(1.6, 0.3, k), -6.0, 0.7, { sit: k, seatY: BEDT + 0.2, dangle: 0.6, mood: 'smile', armR: [-0.4, -0.1, 0.5], armL: [-0.4, -0.1, 0.5], headY: -0.6, headX: 0.1 }, { allowObst: new Set(['colchao', 'cama', 'criado-mudo']) });
    bedSit(x, s); alive(N, x.t, 1, 1); lookTo(N, GV.headWorld(), 0.6); N.setFace({ eyes: 'normal', mouth: 'smile' });
    shot(x, headP(N, -1.0).lerp(GV.headWorld(-1.0), 0.5), V(0.1, 0.18, 1), 12.6, 44, { push: 0.12, orb: 0.04 }); return s; });
  // 68 "e perguntou: posso ficar, mesmo sem comer?" — shy: fingers together, big hopeful eyes
  at(96.17, 'posso', x => { const s = S.room; night(0.4); const m = mon(x, s, GV, 0.3, -6.0, 0.5, { sit: 1, seatY: BEDT + 0.2, dangle: 0.6, mood: x.L > 0.3 && x.L < 1.6 ? 'smile' : 'smile', mouth: x.L < 1.8 ? 0.12 + 0.12 * Math.sin(x.t * 11) : 0, headZ: 0.18, headY: -0.4, armR: [-0.9, -0.5, 1.4], armL: [-0.9, -0.5, 1.4], gripR: 0.2, gripL: 0.2, lookX: -0.3, lookY: 0.2 }, { allowObst: new Set(['colchao', 'cama', 'criado-mudo']) });
    bedSit(x, s); alive(N, x.t, 1, 1); lookTo(N, m.headWorld(), 0.6); N.setFace({ eyes: 'normal', mouth: 'smile' }); N.noFrame = true; shot(x, m.headWorld(-0.6), V(0.3, 0.1, 1), 6.6, 42, { push: 0.14, orb: 0.05 }); return s; });
  // 69 "Eu fiz que sim." — HIM nods with a smile; hearts pop between them
  at(98.64, 'sim', x => { const s = S.room; night(0.4); bedSit(x, s); alive(N, x.t, 1, 1); nod(N, x.t, 1.4, 1.6); N.setFace({ eyes: 'happy', mouth: 'grin' }); lookTo(N, V(0.3, 6, -6), 0.5);
    mon(x, s, GV, 0.3, -6.0, 0.5, { sit: 1, seatY: BEDT + 0.2, dangle: 0.6, mood: 'smile', lid: 0.6, headY: -0.5, armR: [-0.4, -0.1, 0.5], armL: [-0.4, -0.1, 0.5] }, { allowObst: new Set(['colchao', 'cama', 'criado-mudo']), noFrame: true }); hearts(x, s, headP(N, 0.4).lerp(GV.headWorld(0.6), 0.5), sm(seg(x.L, 0.2, 0.5)), 1.2);
    shot(x, headP(N, -0.9), V(0.3, 0.1, 1), 7.4, 42, { push: 0.14, orb: 0.05 }); return s; });
  // 70 "Naquela noite, ele me contou a história" — Gorvo tells a story at the bedside, big gestures; HIM lying, listening
  at(99.44, 'historia', x => { const s = S.room; night(0.6); bedLie(x, s); N.head.rotation.y -= 0.35; N.setFace({ eyes: 'happy', mouth: 'smile' }); const g = Math.sin(x.t * 2.6);
    mon(x, s, GV, 0.3, -6.0, 0.3, { sit: 1, seatY: BEDT + 0.2, dangle: 0.6, mouth: 0.25 + 0.2 * Math.sin(x.t * 9), mood: 'smile', headY: -0.45, armR: [-1.4 - 0.3 * g, 0.6, 1.0], armL: [-1.1 + 0.3 * g, 0.7, 0.8], gripR: 0, gripL: 0 }, { allowObst: new Set(['colchao', 'cama', 'criado-mudo']) });
    camAt(x, V(-10.0 + 0.3 * x.u, 11.0, -3.0 - 0.4 * x.u), headP(N, 0).lerp(GV.headWorld(-0.6), 0.5), 48); return s; });
  // 71 "de um monstro que tinha medo de escuro." — the STORY: a tiny pink monster hugging a candle in the dark (purple storybook light)
  at(101.62, 'escuro', x => { const s = S.room; tint(0.85, 0.7, 1.2); grade.vig.value = 0.75; s.userData.lamp.set(0.05); s.userData.radio.set(0); const m = mon(x, s, P.mini, -6.0, 6.0, 0.35, { sit: 1, seatY: 0.6, sad: true, mood: 'frown', mouth: 0.1, armR: [-1.0, -0.4, 1.6], armL: [-1.0, -0.4, 1.6], tear: 0.4 + 0.3 * Math.sin(x.t * 2), lookX: 0.5 * Math.sin(x.t * 2.5) }, { sc: 0.62 });
    const cd = s.userData.storyCake || (s.userData.storyCake = (() => { const g = new THREE.Group(); const w = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.7, 14), new THREE.MeshStandardMaterial({ color: '#fff4e0' })); w.position.y = 0.35; g.add(w); const f = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd070' })); f.scale.set(1, 1.9, 1); f.position.y = 0.82; g.add(f); const L = new THREE.PointLight('#ffb050', 10, 8, 1.6); L.position.y = 1.0; g.add(L); g.traverse(o => { o.userData.dyn = true; }); return g; })()); s.add(cd); cd.position.copy(m.handWorld('R').lerp(m.handWorld('L'), 0.5)).add(V(0, -0.15, 0.2));
    shot(x, m.headWorld(-0.4), V(-0.2, 0.15, 1), 6.0, 42, { push: 0.15, orb: 0.06 }); return s; });
  // 72 "Foi a primeira vez que eu dormi de luz apagada." — click: the lamp goes off; moonlight; HIM asleep smiling; Gorvo watching over him
  at(103.59, 'apagada', x => { const s = S.room; const off = sm(seg(x.L, 0.35, 0.55)); s.userData.lamp.set(1 - off); night(0.6 + 0.6 * off); bedLie(x, s); N.setFace({ eyes: 'closed', mouth: 'smile' }); breathe(N, x.t, 0.3); zzz(x, s, headP(N, 0.2), sm(seg(x.L, 0.8, 1.4)));
    mon(x, s, GV, 0.3, -6.0, 0.2, { sit: 1, seatY: BEDT + 0.2, dangle: 0.6, mood: 'smile', lid: 0.45, headY: -0.55, headX: 0.15, armR: [-0.7, 0.1, 0.9], armL: [-0.4, -0.1, 0.5] }, { allowObst: new Set(['colchao', 'cama', 'criado-mudo']) });
    camAt(x, V(-10.0 + 0.3 * x.u, 11.0, -3.0 - 0.4 * x.u), headP(N, -0.4).lerp(GV.headWorld(-0.6), 0.5), 48); return s; });
  // 73 "De manhã, o chefe apareceu, pronto pra brigar." — morning sun: the door bangs open, the boss charges in with fists clenched
  at(106.17, 'manha', x => { const s = S.room; tint(1.12, 1.04, 0.92); s.userData.lamp.set(0.2); s.userData.ceil.intensity = 40; const L = x.L; s.userData.door.set(sm(seg(L, 0.0, 0.3))); const k = sm(seg(L, 0.15, 1.6)); chefe(x, s, mix(10.8, 9.6, k), 4.0, -Math.PI / 2 + 0.3, { angry: true, mood: 'frown', mouth: 0.3, armR: [-0.9, 0.2, 1.8], armL: [-0.9, 0.2, 1.8], gripR: 1, gripL: 1, legR: 0.4 * Math.sin(k * 10) * (1 - k), legL: -0.4 * Math.sin(k * 10) * (1 - k) }, { noFrame: L < 0.5, allowObst: new Set(['porta']) });
    camPath(x, V(-0.6, 6.0, 12.0), V(0.2, 6.2, 11.0), V(9.6, 6.4, 3.6), V(9.0, 7.0, 3.6), 46); return s; });
  // 74 "E viu o Gorvo me cobrindo com o lençol." — Gorvo gently pulls the blanket up over sleeping HIM
  at(108.78, 'cobrindo', x => { const s = S.room; tint(1.1, 1.03, 0.94); s.userData.ceil.intensity = 40; const k = sm(seg(x.L, 0.2, 1.6)); bedLie(x, s); blanket(s, 4.5, mix(3.4, 1.5, k)); N.setFace({ eyes: 'closed', mouth: 'smile' }); breathe(N, x.t, 0.3);
    const b = s.userData.bed.userData.blanket; b.updateMatrixWorld(true); const e = b.localToWorld(V(0, 0.2, 2.4)); const m = mon(x, s, GV, 0.8, -4.8, -Math.PI / 2 + 1.1, { lean: 0.4, mood: 'smile', lid: 0.4, armR: [-1.5, -0.1, 0.5], armL: [-1.5, -0.1, 0.5], gripR: 0.7, gripL: 0.7, headX: 0.1 }, { allowObst: new Set(['colchao', 'cama', 'criado-mudo']) });
    camAt(x, V(5.8 - 0.3 * x.u, 9.4, 2.0 - 0.3 * x.u), V(-1.6, 4.8, -5.6), 50); return s; });
  // 75 "Ficou parado." — the boss freezes mid-step in the doorway
  at(111.10, 'parado', x => { const s = S.room; tint(1.1, 1.03, 0.94); s.userData.ceil.intensity = 40; s.userData.door.set(1); chefe(x, s, 9.4, 4.0, -Math.PI / 2 + 0.35, { mood: 'flat', lid: 0, armR: [-0.3, 0.1, 0.4], armL: [-0.3, 0.1, 0.4], gripR: 0.5, gripL: 0.5 }); shot(x, CH.headWorld(-1.0), V(-0.4, 0.1, 1), 9.0, 44, { push: 0.1, orb: 0 }); return s; });
  // 76 "Olhou pra mim." — the boss's eyes slide to HIM (sleeping, smiling)
  at(111.94, 'mim', x => { const s = S.room; tint(1.1, 1.03, 0.94); s.userData.ceil.intensity = 40; chefe(x, s, 9.4, 4.0, -Math.PI / 2 + 0.35, { mood: 'flat', headY: -0.35 * sm(seg(x.L, 0.0, 0.4)), headX: 0.2, lookX: -0.5, armR: [-0.3, 0.1, 0.4], armL: [-0.3, 0.1, 0.4] }); shot(x, CH.headWorld(-0.5), V(-0.6, 0.0, 1), 8.0, 42, { push: 0.12, orb: 0.05 }); return s; });
  // 77 "Olhou pro relógio de ouro." — he lifts his wrist: close on the gold watch
  at(112.73, 'relogio2', x => { const s = S.room; tint(1.1, 1.03, 0.94); s.userData.ceil.intensity = 40; chefe(x, s, 9.4, 4.0, -Math.PI / 2 + 0.35, { mood: 'flat', headX: 0.5, armL: [-0.55, -0.35, 1.9], wristL: 0.2, armR: [-0.3, 0.1, 0.4] }); const w = CH.parts.watch.getWorldPosition(V()); sparks(x, s, w, { r: 0.4, up: 0.6, size: 0.16, col: '#fff4b0', amt: 0.6 });
    shot(x, w.clone().lerp(CH.headWorld(), 0.45), V(-0.8, 0.0, 1), 6.0, 42, { push: 0.12, orb: 0.05 }); return s; });
  // 78 "E foi embora sem dizer nada." — he turns and walks out the door (a tiny smile at the last moment)
  at(114.16, 'embora', x => { const s = S.room; tint(1.1, 1.03, 0.94); s.userData.ceil.intensity = 40; s.userData.door.set(1); const L = x.L; const k = sm(seg(L, 0.2, 1.7)); chefe(x, s, mix(9.4, 10.8, k), 4.0, mix(-Math.PI / 2 + 0.35, Math.PI / 2, sm(seg(L, 0.0, 0.3))), { mood: L < 0.15 ? 'smile' : 'flat', armR: [0.3 * Math.sin(k * 10), 0.1, 0.3], armL: [-0.3 * Math.sin(k * 10), 0.1, 0.3], legR: 0.4 * Math.sin(k * 10), legL: -0.4 * Math.sin(k * 10) }, { noFrame: L > 0.4, allowObst: new Set(['porta']) });
    camPath(x, V(1.0, 6.0, 12.0), V(1.6, 6.0, 11.2), V(10.4, 6.0, 4.0), V(11.4, 6.0, 4.0), 46); return s; });
  // 79 "Neste mundo, todo monstro debaixo da cama" — the town at night (blue), windows warm
  at(115.88, 'mundo2', x => { const s = S.street; tint(0.55, 0.62, 1.05); grade.vig.value = 0.55; bloom.strength = 0.3; camPath(x, V(-4, 6.0, 16.0), V(-6, 13.0, 16.0), V(40, 5.0, 16.0), V(40, 8.0, 16.0), 50); return s; });
  // 80 "vive do medo da criança." — Blub feeding on the girl's scream again (business as usual)
  at(117.80, 'medo2', x => { const s = S.girl; night(0.6); put(x, s, GIRL, -4.0, -7.0, 0, 1.75); floorSit(GIRL, 1); GIRL.allowObst = new Set(['cama']); pose15(GIRL, 'scared', 1, x.t, { face: false }); GIRL.setFace({ eyes: 'circle', mouth: 'scream', sweat: 1 }); GIRL.noFrame = true;
    const b = mon(x, s, BL, 1.2, 0.0, -1.0, { mouth: 0.75, lookX: -0.5, mood: 'smile' }); fear(x, s, mouthP(GIRL), b.parts.mouth.getWorldPosition(V()), 1); shot(x, headP(GIRL, -1.0).lerp(b.bodyWorld(0.75), 0.6), V(-0.15, 0.15, 1), 17.0, 52, { push: 0.1, orb: 0 }); return s; });
  // 81 "O meu vive de companhia." — his kitchen: HIM and Gorvo eating together — BOTH plates steaming; they wave
  at(120.01, 'companhia', x => { const s = S.kitchen; tint(1.06, 1.0, 0.92); sitAt(x, s, N, { x: 0, z: -0.6, ry: 0 }); alive(N, x.t, 1, 1); N.setFace({ eyes: 'happy', mouth: 'grin' }); pose15(N, 'waveR', gestW(x.L, 0.4, 9), x.t);
    N.head.rotation.y += 0.25; const m = mon(x, s, GV, 0.0, 4.4, Math.PI - 0.7, { sit: 1, seatY: SC.seat + 0.15, dangle: 0, mood: 'smile', mouth: 0.4, armR: [-2.4, 0.4, 0.5], armL: [-0.8, 0.0, 0.9], gripR: 0, wristR: 0.3 * Math.sin(x.t * 8) }, { allowObst: new Set(['cadeira', 'mesa']) });
    steam(x, s, V(0, SC.table + 0.4, 2.6), 0.9, 0.6); shot(x, headP(N, -1.2).lerp(m.headWorld(-1.0), 0.5), V(1, 0.3, 0.3), 16.0, 56, { push: 0.08, orb: 0 }); return s; });
  const DUR = 121.79; return { SHOTS: SH, DUR }; }
