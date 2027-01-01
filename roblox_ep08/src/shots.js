// EP08 "O muro" — shot list. Each shot illustrates its phrase literally; cut ~1 frame before the word (onset − 0.04).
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
  // ======================= EP08 helpers =======================
  const AUR = C.AUR, BOMB = C.BOMB, PROFA = C.PROFA, VOVO = C.VOVO;
  const AK = { chair: { x: 0, z: -0.6, ry: 0 }, jar: V(-1.7, 2.4, 1.5), stove: V(5.0, 0, -6.8) };
  const WALLX = 8.75, CK = V(8.75, 4.7, 3.6);
  const goldCol = (x, s, p, amt = 1, o = {}) => { const g = FX.gold; s.add(g); g.position.copy(p); g.children.forEach((h, i) => { const ph = (h.userData.ph + x.t * (o.speed ?? 0.5)) % 1; const r = (o.r ?? 1.4) * (0.3 + h.userData.r * 0.8);
      h.position.set(Math.cos(h.userData.a + ph * 3) * r, ph * (o.h ?? 6), Math.sin(h.userData.a + ph * 3) * r); h.scale.setScalar((o.size ?? 0.35) * (1 - ph * 0.5)); h.material.opacity = amt * Math.sin(ph * Math.PI); h.visible = i < (o.n ?? 100) && amt > 0.01; }); };
  const glowAt = (x, s, p, k, size = 6, col = '#ffe08a') => { const g = FX.glow; s.add(g); g.position.copy(p); g.scale.setScalar(Math.max(0.01, size * (0.3 + 0.7 * k))); g.material.opacity = Math.max(0, k); g.material.color.set(col); };
  // REBIRTH at L = a: golden flash + glow + rising sparkles (the person is there from the flash peak on — the flash hides the pop-in)
  const reborn = (x, s, p, a = 0, o = {}) => { const on = x.L >= a ? 1 : 0; const k = 1 - seg(x.L, a, a + (o.dur ?? 1.0)); const pre = sm(seg(x.L, a - 0.5, a)); flash(x, a, o.flash ?? 0.42, 0.3);
    glowAt(x, s, p.clone().add(V(0, 2.6, 0)), on ? k * 0.85 : pre * 0.6, o.size ?? 7); goldCol(x, s, p, on ? 0.3 + 0.7 * k : pre, { r: o.r ?? 1.6, h: 6.5 }); return on; };
  const fallBack = (c, k, dir = -1) => { c.root.rotation.order = 'YXZ'; c.root.rotation.x = dir * 1.4 * k; };
  const floorSit = (c, w = 1, o = {}) => { c.hip.position.y = mix(c.hip.position.y, o.hip ?? 0.62, w); for (const L of [c.legR, c.legL]) { L.piv.rotation.x += -1.5 * w; if (L.knee) L.knee.rotation.x += (o.knee ?? 0.45) * w; } c.torso.rotation.x += (o.lean ?? -0.1) * w; };
  const flail = (c, t, w = 1) => { c.armR.piv.rotation.x += (-2.2 + 0.6 * Math.sin(t * 17)) * w; c.armL.piv.rotation.x += (-2.2 + 0.6 * Math.sin(t * 17 + 2)) * w; c.armR.piv.rotation.z += -0.5 * w; c.armL.piv.rotation.z += 0.5 * w; };
  const dizzy = (x, s, p, amt = 1) => { const g = FX.sparks; s.add(g); g.position.copy(p); g.children.forEach((h, i) => { const a = h.userData.a + x.t * 5; h.position.set(Math.cos(a) * 0.9, 0.15 * Math.sin(a * 2), Math.sin(a) * 0.9); h.scale.setScalar(0.32); h.material.opacity = amt * (i < 6 ? 1 : 0); h.material.color.set('#ffe060'); }); };
  const cookieHand = (c, k = 0, side = 'R', i = 0, off = V(0, 0.05, 0)) => { const ck = P.cookies[i]; const s = c.root.parent; s.add(ck); carry(ck, c, side, off); ck.rotation.set(1.2, c.root.rotation.y, 0); return ck; };
  const eatTo = (c, w) => { const m = mouthP(c).add(front(c, 0, 0).multiplyScalar(0.45)).add(V(0, -0.15, 0)); handTo(c, 'R', m, w); };
  const fb = () => { tint(1.08, 0.97, 0.82); grade.vig.value = 0.55; grade.sat.value = 1.3; };
  const sunset = (k = 1) => { tint(1 + 0.1 * k, 1 - 0.02 * k, 1 - 0.14 * k); };
  const bubbles = (x, s, p, amt = 1, spread = 3) => { const g = P.bubbles; s.add(g); g.position.copy(p); g.children.forEach(b => { const ph = (b.userData.ph + x.t * 0.18) % 1; b.position.set(Math.cos(b.userData.a + ph * 2) * spread * (0.4 + b.userData.r), ph * 4.5 - 0.5, Math.sin(b.userData.a) * spread * 0.5); b.scale.setScalar(b.userData.r * (0.7 + 0.3 * Math.sin(x.t * 3 + b.userData.a))); b.material.opacity = 0.38 * amt * Math.sin(ph * Math.PI); }); };
  const cinna = (x, s, p, amt = 1) => { const g = FX.steam; s.add(g); g.position.copy(p); g.children.forEach((h, i) => { const ph = (h.userData.ph + x.t * 0.5) % 1; h.position.set(Math.sin(ph * 7 + i) * 0.6 - ph * 2.2, ph * 2.0, Math.cos(ph * 5 + i) * 0.3); h.scale.setScalar(0.9 * (0.4 + ph)); h.material.opacity = 0.5 * amt * Math.sin(ph * Math.PI); h.material.color.set('#f0b070'); }); };
  const sofaSit = (x, s, c, st, w = 1) => { put(x, s, c, st.x, st.z, st.ry, 0); sit15(c, 1.42, w); c.allowObst = new Set(['sofá']); lap(c, w); return c; };
  const SOFA = { x: -2.8, z: -5.9, ry: 0 };
  const granRock = (x, s, knit = 1) => { const st = rockSeat(s); sitAt(x, s, AVO, st); rockC(s, AVO, x.t, 1, 0.45); alive(AVO, x.t, 0.6, 1); AVO.allowObst = new Set(['cadeira']);
    if (knit) { AVO.root.updateMatrixWorld(true); const ch = AVO.torso.localToWorld(V(0, 0.75, 0.95)); handTo(AVO, 'R', ch.clone().add(V(-0.28 + 0.08 * Math.sin(x.t * 9), 0.05 * Math.sin(x.t * 9), 0)), knit); handTo(AVO, 'L', ch.clone().add(V(0.28, 0.05 * Math.sin(x.t * 9 + 2), 0)), knit); AVO.head.rotation.x += 0.25 * knit; } return AVO; };
  // street spots
  const BENCH = { x: -28.8, z: 5.2, ry: 0 }, BENCH2 = { x: -25.8, z: 5.2, ry: 0 };
  // ======================= SHOTS =======================
  // 0 "Nesta cidade," — HIM walking toward camera along his sidewalk, Aurélio's purple house behind
  at(0.0, 'abertura', x => { const s = S.street; const L = x.L + 0.4; put(x, s, N, 0, 0); walkPath(N, L, 0, 3, [15.6, 7.2], [11.2, 7.2], { stride: 2.3 }); N.setFace({ eyes: 'happy', mouth: 'grin' }); lookTo(N, camera.position, 0.5);
    const h = headP(N); camPath(x, V(h.x - 6.6, 5.6, 11.6), V(h.x - 5.0, 5.0, 10.6), h.clone().add(V(0.6, -0.8, 0)), h.clone().add(V(0.4, -0.9, 0)), 44); return s; });
  // 1 "quando você cai," — a kid running trips and falls flat
  at(1.02, 'cai', x => { const s = S.street; const k = put(x, s, K[3], 0, 0); const L = x.L; walkPath(k, L + 0.3, 0, 1.0, [-11.0, 6.6], [-15.2, 6.6], { stride: 3.0, run: 1 }); const f = sm(seg(L, 0.45, 0.78)); k.root.rotation.order = 'YXZ'; k.root.rotation.x = 1.42 * f; k.root.position.y = 0.25 * f;
    if (L > 0.45) { k.armR.piv.rotation.x += -2.4 * f; k.armL.piv.rotation.x += -2.4 * f; } k.setFace(L < 0.45 ? { eyes: 'happy', mouth: 'grin' } : { eyes: 'squeeze', mouth: 'scream' }); if (L > 0.72) puff(x, s, V(k.root.position.x - 1.5, 0.3, 6.6), seg(L, 0.72, 0.97), 1.2, { flat: true, amt: 0.7 });
    const p = k.root.position; camAt(x, V(p.x - 5.6 - 0.6 * x.u, 4.4, 16.0), V(p.x - 2.8, 1.8, 6.6), 50); return s; });
  // 2 "renasce no último" — golden sparkles rise from the kid lying on the stones… flash
  at(1.99, 'renasce', x => { const s = S.street; const k = put(x, s, K[3], -15.2, 6.6, -Math.PI / 2); k.root.rotation.order = 'YXZ'; k.root.rotation.x = 1.42; k.root.position.y = 0.25; k.setFace({ eyes: 'closed', mouth: 'flat' }); k.noFrame = true;
    const p = V(-17.0, 0.4, 6.6); goldCol(x, s, p, sm(seg(x.L, 0.0, 0.4)), { r: 1.6, h: 5 }); glowAt(x, s, p.clone().add(V(0, 1.0, 0)), sm(seg(x.L, 0.1, 0.8)), 6); flash(x, 0.62, 0.6, 0.2); camPath(x, V(-14.2, 5.6, 13.4), V(-15.0, 5.0, 12.0), V(-17.6, 0.9, 6.6), V(-17.8, 1.4, 6.6), 44); return s; });
  // 3 "lugar onde se sentiu seguro." — he's REBORN on his mum's porch sofa: she wraps an arm round him, hearts
  at(2.82, 'seguro', x => { const s = S.street; const st = { x: -2.2, z: 2.6, ry: 0 }; const m = sofaSit(x, s, A[3], { x: -5.0, z: 2.6, ry: 0 }); alive(m, x.t, 1, 1); m.setFace({ eyes: 'happy', mouth: 'smile' });
    const on = reborn(x, s, V(st.x, 0, st.z), 0.0, { size: 6 }); const k = sofaSit(x, s, K[3], st); alive(k, x.t, 1, 2); k.setFace(x.L < 0.7 ? { eyes: 'wide', mouth: 'o' } : { eyes: 'happy', mouth: 'grin', blush: 0.5 }); lookTo(k, headP(m), sm(seg(x.L, 0.6, 1.1)) * 0.8);
    lookTo(m, headP(k), 0.7); const sh = k.torso.localToWorld(V(-0.62, 1.35, 0.1)); handTo(m, 'R', sh, sm(seg(x.L, 0.5, 1.0))); m.noCollide = new Set([k.name]); hearts(x, s, headP(k, 0.3).lerp(headP(m, 0.3), 0.5), sm(seg(x.L, 0.8, 1.2)), 1.2);
    shot(x, headP(k, -0.8).lerp(headP(m, -0.8), 0.5), V(0.1, 0.32, 1), 9.6, 42, { push: 0.1, orb: 0.04 }); return s; });
  // 4 "Hoje eu caí do telhado…" — on HIS roof, balancing at the edge, arms windmilling… tips backwards and drops
  at(4.77, 'telhado', x => { const s = S.street; const L = x.L; put(x, s, N, -1.4, 0.9, Math.PI + 0.25, 26.5); const f = sm(seg(L, 0.38, 1.0)); fallBack(N, f, -1); N.root.position.z += 1.6 * f * f; N.root.position.y -= 3.2 * Math.max(0, f - 0.4) ** 2;
    flail(N, x.t, 0.6 + 0.4 * f); N.setFace(L < 0.38 ? { eyes: 'wide', mouth: 'grimace', sweat: 1 } : { eyes: 'circle', mouth: 'scream' }); N.allowObst = new Set(['casa']);
    camAt(x, V(-4.6 + 0.6 * x.u, 30.6, -7.2 + 0.8 * x.u), V(-1.4, 28.4 - 1.2 * f, 0.9 + 0.8 * f), 46); return s; });
  // 5 "e renasci numa cozinha" — golden flash: HE is sitting at a strange kitchen table, shocked
  at(6.23, 'renasci', x => { const s = S.akitchen; const on = reborn(x, s, V(0, 0, -0.6), 0.0); sitAt(x, s, N, AK.chair); alive(N, x.t, 1, 1); N.setFace(x.L < 0.5 ? { eyes: 'closed', mouth: 'flat' } : { eyes: 'circle', mouth: 'o' }); startle(N, x.L, 0.5, 0.8);
    shot(x, headP(N, -0.6), V(0.25, 0.12, 1), 9.2, 42, { push: 0.16, orb: 0.05, punch: 0.5, pk: 0.22 }); return s; });
  // 6 "que eu nunca tinha visto." — he looks left, right… "?"
  at(7.44, 'nunca', x => { const s = S.akitchen; sitAt(x, s, N, AK.chair); alive(N, x.t, 1, 1); N.head.rotation.y += 0.7 * Math.sin(x.L * 2.6); N.torso.rotation.y += 0.15 * Math.sin(x.L * 2.6); N.setFace({ eyes: 'wide', mouth: 'flat', browUp: 1 }); bubble(x, s, FX.q, headP(N, 1.5), 0.55, 1.1);
    shot(x, headP(N, -1.2), V(0.4, 0.22, 1), 10.4, 44, { push: 0.12, orb: -0.06 }); return s; });
  // 7 "Aqui todo mundo sabe onde vai renascer." — the town: everyone points confidently at THEIR place
  at(8.86, 'aqui', x => { const s = S.street; const ppl = [[A[1], -6.4, 26.6, Math.PI + 0.4, 'pointAt'], [K[1], -1.6, 27.2, Math.PI - 0.3, 'pointL'], [A[0], 3.2, 26.4, Math.PI + 0.2, 'chest'], [K[4], 7.8, 27.4, Math.PI - 0.4, 'pointAt']];
    ppl.forEach(([c, px, pz, ry, g], i) => { put(x, s, c, px, pz, ry); alive(c, x.t, 1, i); pose15(c, g, gestW(x.L, 0.15 + i * 0.35, 9), x.t, { face: false }); c.setFace({ eyes: 'happy', mouth: i % 2 ? 'grin' : 'smile' }); c.noFrame = i !== 1; });
    camPath(x, V(0.6, 6.6, 12.6), V(0.8, 5.4, 15.4), V(0.6, 3.6, 26.8), V(0.6, 3.4, 26.8), 46); return s; });
  // 8 "O bombeiro" — the fireman up a ladder against a tree… slips, falls backwards
  at(11.19, 'bombeiro', x => { const s = S.street; const L = x.L; const y0 = 1.8; put(x, s, BOMB, 26.0, 11.0 - y0 * 0.36 + 0.6, Math.PI, y0); const f = sm(seg(L, 0.35, 1.0)); fallBack(BOMB, f, -1); BOMB.root.position.y -= 2.4 * f * f; BOMB.root.position.z += 1.0 * f;
    if (L < 0.4) { handTo(BOMB, 'R', V(25.35, 6.4, 11.0 - 6.4 * 0.36), 1); handTo(BOMB, 'L', V(26.65, 6.0, 11.0 - 6.0 * 0.36), 1); } else flail(BOMB, x.t, f); lookTo(BOMB, camera.position, 0.5 * sm(seg(L, 0.2, 0.5))); BOMB.noFrame = f > 0.4; BOMB.setFace(L < 0.35 ? { eyes: 'happy', mouth: 'smile' } : { eyes: 'circle', mouth: 'scream' });
    camAt(x, V(33.0 - 0.6 * x.u, 5.0, 17.6), V(26.0, 4.2 - 0.8 * f, 10.8), 46); return s; });
  // 9 "renasce no colo do cachorro dele." — flash: lying back against his huge golden dog, the dog licks him, hearts
  at(12.26, 'colo', x => { const s = S.street; const dp = V(-12.0, 0, 29.4); reborn(x, s, V(-12.6, 0, 26.9), 0.0, { size: 6 }); putDog(x, s, D, dp.x, dp.z, -Math.PI / 2, 2.5, { lie: 1, t: x.t, tail: 1, tongue: true, eyes: 'happy', yaw: -0.5 + 0.1 * Math.sin(x.t * 6), pitch: 0.25 }, { allow: new Set(['bombeiro']) });
    put(x, s, BOMB, -12.6, 26.9, Math.PI); floorSit(BOMB, 1, { lean: -0.35 }); alive(BOMB, x.t, 1, 2); BOMB.head.rotation.x -= 0.12; BOMB.setFace(x.L < 0.3 ? { eyes: 'wide', mouth: 'o' } : { eyes: 'happy', mouth: 'laugh' }); BOMB.allowObst = new Set(['cachorro']);
    hearts(x, s, V(-13.0, 3.6, 27.8), sm(seg(x.L, 0.5, 0.9)), 1.4); shot(x, V(-13.0, 2.2, 28.0), V(-0.6, 0.3, -1), 10.8, 44, { push: 0.12, orb: 0.05 }); return s; });
  // 10 "A professora renasce na biblioteca," — library: light gathers in the reading armchair… flash: there she is
  at(13.70, 'professora', x => { const s = S.library; const st = { x: 0.2, z: -3.4, ry: 0 }; const on = reborn(x, s, V(st.x, 0, st.z), 0.72, { size: 6 });
    if (on) { sofaSit(x, s, PROFA, st); alive(PROFA, x.t, 1, 1); PROFA.setFace(x.L < 1.2 ? { eyes: 'wide', mouth: 'o' } : { eyes: 'happy', mouth: 'smile' }); }
    camPath(x, V(-3.6, 6.4, 9.6), V(-2.4, 5.4, 6.4), V(0.4, 3.4, -3.4), V(0.4, 3.6, -3.4), 44); return s; });
  // 11 "abraçada num livro." — close: she squeezes a book to her chest, eyes closed, swaying, hearts
  at(15.82, 'livro', x => { const s = S.library; const st = { x: 0.2, z: -3.4, ry: 0 }; sofaSit(x, s, PROFA, st); alive(PROFA, x.t, 1, 1); PROFA.torso.rotation.z += 0.06 * Math.sin(x.t * 3); PROFA.head.rotation.z += 0.1 * Math.sin(x.t * 3 + 0.4); PROFA.setFace({ eyes: 'closed', mouth: 'smile', blush: 0.5 });
    PROFA.root.updateMatrixWorld(true); const ch = PROFA.torso.localToWorld(V(0, 0.95, 0.75)); const b = P.book; s.add(b); b.position.copy(ch); b.rotation.set(0, 0.2 * Math.sin(x.t * 3), 0); handTo(PROFA, 'R', ch.clone().add(V(-0.45, 0.1, 0.15))); handTo(PROFA, 'L', ch.clone().add(V(0.45, -0.1, 0.15))); hearts(x, s, headP(PROFA, 0.4), sm(seg(x.L, 0.2, 0.5)), 1.0);
    shot(x, headP(PROFA, -0.7), V(0.2, 0.06, 1), 6.6, 40, { push: 0.15, orb: 0.06 }); return s; });
  // 12 "E o vovô renasce no banco da padaria" — bakery front: flash on the bench… the old man, eyes closed, smiling
  at(16.99, 'vovo', x => { const s = S.street; const on = reborn(x, s, V(BENCH.x, 0, BENCH.z), 0.5, { size: 6 }); if (on) { sitAt(x, s, VOVO, BENCH); VOVO.allowObst = new Set(['banco']); alive(VOVO, x.t, 0.7, 3); VOVO.setFace(x.L < 1.0 ? { eyes: 'wide', mouth: 'o' } : { eyes: 'closed', mouth: 'smile' }); }
    camPath(x, V(-30.6, 5.6, 17.0), V(-30.0, 4.8, 14.8), V(-27.4, 3.0, 5.0), V(-27.8, 3.0, 5.0), 44); return s; });
  // 13 "onde conheceu a vovó." — flashback (warm): the young couple on the SAME bench, looking at each other, hearts
  at(19.12, 'conheceu', x => { const s = S.street; fb(); const a = sitAt(x, s, A[1], { x: -29.4, z: 5.2, ry: 0.15 }); const b = sitAt(x, s, A[3], { x: -25.4, z: 5.2, ry: -0.15 }); for (const c of [a, b]) { c.allowObst = new Set(['banco']); alive(c, x.t, 1, c === a ? 1 : 2); }
    lookTo(a, headP(b), sm(seg(x.L, 0.1, 0.6))); lookTo(b, headP(a), sm(seg(x.L, 0.3, 0.8))); a.setFace({ eyes: 'happy', mouth: 'smile', blush: 0.6 }); b.setFace({ eyes: 'happy', mouth: 'smile', blush: 0.7 }); hearts(x, s, V(-27.4, 5.0, 5.0), sm(seg(x.L, 0.4, 0.8)), 1.4);
    shot(x, V(-27.4, 3.2, 5.2), V(-0.3, 0.22, 1), 13.2, 42, { push: 0.12, orb: 0.04 }); return s; });
  // 14 "Ele já pediu pra ninguém sentar ali." — a kid goes to sit… the old man (at the bakery door) wags his finger; the RESERVADO plaque
  at(20.52, 'reservado', x => { const s = S.street; const L = x.L; const k = put(x, s, K[1], 0, 0); walkPath(k, L, 0, 0.9, [-29.0, 10.8], [-29.0, 7.7], { stride: 2.2 }); if (L > 0.9) { alive(k, x.t, 1, 2); startle(k, L, 1.05, 0.8); } k.setFace(L < 1.05 ? { eyes: 'happy', mouth: 'smile' } : { eyes: 'wide', mouth: 'o' }); lookTo(k, headP(VOVO), sm(seg(L, 0.9, 1.3))); k.noFrame = L < 0.55;
    put(x, s, VOVO, -32.0, 3.4, 0.75); alive(VOVO, x.t, 1, 3); pose15(VOVO, 'pointAt', gestW(L, 0.6, 9), x.t, { face: false }); VOVO.armR.lower && (VOVO.armR.lower.rotation.z += 0.25 * Math.sin(x.t * 14) * sm(seg(L, 0.8, 1.0))); VOVO.setFace({ eyes: 'angry', mouth: 'frown' }); lookTo(VOVO, headP(k), 0.7); bubble(x, s, FX.ex, headP(k, 1.5), 1.1, 1.0);
    camPath(x, V(-17.6, 5.2, 6.6), V(-18.6, 5.0, 6.4), V(-30.6, 3.0, 5.6), V(-30.8, 3.0, 5.6), 50); return s; });
  // 15 "Eu também sabia o meu lugar." — HIM in his backyard, hand on chest, proud nod
  at(22.47, 'meulugar', x => { const s = S.yard; put(x, s, N, 1.4, -6.0, 0.15); alive(N, x.t, 1, 1); pose15(N, 'chest', gestW(x.L, 0.15, 9), x.t); nod(N, x.t, 0.8, 0.9); N.setFace({ eyes: 'happy', mouth: 'grin' });
    shot(x, headP(N, -1.0), V(0.15, 0.08, 1), 8.6, 40, { push: 0.14, orb: 0.06, punch: 0.97, pk: 0.2 }); return s; });
  // 16 "O sofá da minha avó," — grandma's living room: the long sofa; grandma knitting in her rocking chair
  at(23.95, 'sofa', x => { const s = S.living; granRock(x, s, 1); AVO.setFace({ eyes: 'happy', mouth: 'smile' }); camPath(x, V(6.4, 6.0, 7.4), V(5.0, 5.4, 5.4), V(-7.4, 3.0, -4.0), V(-7.6, 3.0, -4.0), 46); return s; });
  // 17 "com a manta de crochê" — insert: the granny-square blanket on the sofa back
  at(25.26, 'manta', x => { const s = S.living; const p = V(1.2, 2.2, -6.6); shot(x, p, V(0.4, 0.45, 1), 6.6, 40, { push: 0.18, orb: 0.09 }); bokeh.uniforms.aperture.value = 0.002; x.scene = s; return s; });
  // 18 "e cheiro de sabão." — HIM on the sofa, eyes closed, deep breath; soap bubbles float around
  at(26.30, 'sabao', x => { const s = S.living; sofaSit(x, s, N, SOFA); alive(N, x.t, 1, 1); breathe(N, x.t, 0.6, 1.4); N.head.rotation.x -= 0.18; N.setFace({ eyes: 'closed', mouth: 'smile', blush: 0.4 }); bubbles(x, s, headP(N, -0.4), 1, 3.2);
    shot(x, headP(N, -0.7), V(0.2, 0.1, 1), 7.0, 40, { push: 0.15, orb: -0.06 }); return s; });
  // 19 "Na segunda," — calendar
  at(27.48, 'segunda', x => calShot(x, 'DOMINGO', 9, 'SEGUNDA', 10, '#2a62d8'));
  // 20 "eu caí da árvore do quintal" — on the branch → slips → thud on the grass → dizzy stars
  at(28.41, 'arvore', x => { const s = S.yard; const L = x.L; const B = { x: 0.2, z: 2.0 }; const f = seg(L, 0.1, 0.62); put(x, s, N, B.x + 0.4 * f, B.z + 2.4 * sm(f), 0); sit15(N, SC.seat, 1 - sm(seg(L, 0.1, 0.4)));
    N.root.position.y = Math.max(0, (5.2 - SC.seat) * (1 - f * f)); fallBack(N, sm(seg(L, 0.15, 0.7)), -1); if (L > 0.62) { N.root.position.y = 0.0; N.root.rotation.x = -1.45; } if (L > 0.38 && L < 0.62) N.noFrame = true;
    if (L < 0.62) flail(N, x.t, sm(seg(L, 0.05, 0.25))); N.allowObst = new Set(['árvore']); N.setFace(L < 0.1 ? { eyes: 'happy', mouth: 'grin' } : L < 0.62 ? { eyes: 'circle', mouth: 'scream' } : { eyes: 'squeeze', mouth: 'wavy' });
    if (L > 0.6) { puff(x, s, V(B.x + 0.4, 0.3, 3.0), seg(L, 0.6, 1.0), 1.4, { flat: true, amt: 0.7 }); dizzy(x, s, headP(N, 0.3), sm(seg(L, 0.75, 1.0))); }
    camAt(x, V(2.2, 7.8 - 2.4 * x.u, 13.6), V(0.4, mix(6.4, 1.2, sm(seg(L, 0.15, 0.7))), mix(2.6, 1.4, sm(seg(L, 0.15, 0.7)))), 46); return s; });
  // 21 "e, num piscar de olhos," — close on his face lying on the grass: blink → golden flash
  at(30.39, 'piscar', x => { const s = S.yard; put(x, s, N, 0.6, 3.2, 0); N.root.rotation.order = 'YXZ'; N.root.rotation.x = -1.45; N.setFace(x.L > 0.35 && x.L < 0.62 ? { eyes: 'closed', mouth: 'wavy' } : { eyes: 'squeeze', mouth: 'wavy' }); dizzy(x, s, headP(N, 0.3), 1 - sm(seg(x.L, 0.3, 0.6)));
    flash(x, 0.62, 0.55, 0.3); N.allowObst = new Set(['árvore']); const h = headP(N, -0.2); camAt(x, h.clone().add(V(0.2, 3.6 - 1.0 * x.u, 1.8)), h, 40); camera.up.set(0, 0, -1); x.focus = 3; return s; });
  // 22 "estava no sofá dela." — flash: HE is on the sofa; grandma looks up from her knitting and smiles
  at(31.69, 'sofadela', x => { const s = S.living; reborn(x, s, V(SOFA.x, 0, SOFA.z), 0.0, { size: 5 }); sofaSit(x, s, N, SOFA); alive(N, x.t, 1, 2); N.setFace(x.L < 0.6 ? { eyes: 'wide', mouth: 'o' } : { eyes: 'happy', mouth: 'grin', sweat: 1 }); lookTo(N, headP(AVO), sm(seg(x.L, 0.5, 0.9)));
    granRock(x, s, 1 - sm(seg(x.L, 0.3, 0.7))); lookTo(AVO, headP(N), sm(seg(x.L, 0.4, 0.9))); AVO.setFace({ eyes: 'happy', mouth: 'smile' });
    const tg = headP(N, -0.9).lerp(headP(AVO, -0.9), 0.5); camAt(x, V(8.2 - 0.8 * x.u, 5.4, -0.6 - 0.4 * x.u), tg, 48); return s; });
  // 23 "Na quarta," — calendar
  at(33.02, 'quarta', x => calShot(x, 'TERÇA', 11, 'QUARTA', 12, '#3ab04a', { orb: -0.06 }));
  // 24 "caí da bicicleta." — riding fast… the front wheel hits a stone: the bike flips, he flies over the handlebars
  at(33.76, 'bicicleta', x => { const s = S.street; const L = x.L; const hit = 0.42; const bx_ = -6 + 9.0 * Math.min(L, hit) + 1.2 * Math.max(0, L - hit) * (1 - Math.max(0, L - hit)); const b = P.bike; s.add(b); b.position.set(bx_, 0, 13.4); b.rotation.order = 'YXZ'; b.rotation.set(0, Math.PI / 2, 0);
    const tip = sm(seg(L, hit, hit + 0.4)); b.rotation.x = 0.55 * tip * (1 - tip) * 2; b.rotation.z = 1.45 * sm(seg(L, hit + 0.15, hit + 0.5)); b.spin(x.t * 14 * (1 - tip)); 
    put(x, s, N, 0, 0); const sp = b.localToWorld(V(0, 0, -0.55)); N.root.position.set(sp.x, 0, sp.z); N.root.rotation.y = Math.PI / 2; sit15(N, 2.2, 1 - sm(seg(L, hit, hit + 0.3)));
    if (L < hit) { b.updateMatrixWorld(true); handTo(N, 'R', b.localToWorld(V(-0.6, 2.42, 0.9))); handTo(N, 'L', b.localToWorld(V(0.6, 2.42, 0.9))); N.setFace({ eyes: 'happy', mouth: 'grin' }); }
    else { const f = seg(L, hit, hit + 0.45); N.root.position.x += 3.6 * f; N.root.position.y = 2.6 * Math.sin(Math.min(1, f) * Math.PI) * (1 - f * 0.3); N.root.rotation.order = 'YXZ'; N.root.rotation.x = 1.4 * sm(f); flail(N, x.t, 1); N.setFace({ eyes: 'circle', mouth: 'scream' }); if (f >= 1) { N.root.position.y = 0.25; } }
    if (L > hit + 0.4) puff(x, s, V(bx_ + 4.4, 0.3, 13.4), seg(L, hit + 0.4, 1.0), 1.3, { flat: true }); N.noFrame = L > hit + 0.42;
    const nx = Math.max(bx_ + 2.0, N.root.position.x + 2.4 * sm(seg(L, hit, hit + 0.4))); camAt(x, V(nx + 2.4, 4.2, 24.0), V(nx, 2.8, 13.4), 50); return s; });
  // 25 "Sofá de novo." — flash: on the sofa AGAIN, grandma bursts out laughing (punch-in)
  at(34.77, 'denovo', x => { const s = S.living; reborn(x, s, V(SOFA.x, 0, SOFA.z), 0.0, { size: 5 }); sofaSit(x, s, N, SOFA); alive(N, x.t, 1, 2); pose15(N, 'shrug', gestW(x.L, 0.3, 9), x.t, { face: false }); N.setFace({ eyes: 'happy', mouth: 'grimace', sweat: 1 });
    granRock(x, s, 0); pose15(AVO, 'laugh', gestW(x.L, 0.2, 9), x.t); lookTo(AVO, headP(N), 0.5); AVO.noFrame = true;
    shot(x, headP(N, -0.8), V(-0.3, 0.1, 1), 8.0, 40, { push: 0.14, orb: -0.05, punch: 0.3, pk: 0.25 }); return s; });
  // 26 "Na quinta," — calendar
  at(35.75, 'quinta', x => calShot(x, 'QUARTA', 12, 'QUINTA', 13, '#e8743a'));
  // 27 "eu cheguei da escola chorando," — walking home alone along the sidewalk, crying (cool tint)
  at(36.47, 'chorando', x => { const s = S.street; cool(0.8); const L = x.L + 0.3; put(x, s, N, 0, 0); walkPath(N, L, 0, 2.2, [22.6, 7.0], [18.4, 7.0], { stride: 1.8 }); N.torso.rotation.x += 0.1; N.head.rotation.x += 0.22; N.setFace({ eyes: 'sad', mouth: 'wail', cry: 1, brow: -1 });
    const h = headP(N); camPath(x, V(h.x - 5.4, 4.6, 12.0), V(h.x - 4.4, 4.4, 11.0), h.clone().add(V(0.4, -0.6, 0)), h.clone().add(V(0.3, -0.7, 0)), 42); return s; });
  // 28 "depois de brigar com meu melhor amigo." — classroom: face to face, angry; the friend crosses his arms and turns away
  at(37.82, 'briga', x => { const s = S.classroom; const L = x.L; put(x, s, N, -2.15, -5.8, 0.85); alive(N, x.t, 1, 1); pose15(N, 'fistUp', gestW(L, 0.1, 1.2), x.t); N.setFace(L < 1.3 ? { eyes: 'angry', mouth: 'scream', browW: 1 } : { eyes: 'sad', mouth: 'frown', brow: -1 }); if (L < 1.3) talk(N, x.t, 1);
    const f = put(x, s, K[0], 2.15, -5.8, mix(-0.85, -2.6, sm(seg(L, 0.9, 1.4)))); alive(f, x.t, 1, 2); pose15(f, 'crossArms', gestW(L, 0.5, 9), x.t, { face: false }); f.setFace({ eyes: 'angry', mouth: 'frown', browW: 1 }); f.noFrame = L > 1.2;
    shot(x, V(0, 3.8, -5.8), V(0.0, 0.42, 1), 16.0, 44, { push: 0.1, orb: 0.04 }); return s; });
  // 29 "Meus pais trabalhavam até tarde," — night office: mum and dad typing on laptops, tired; the clock says 8
  at(39.86, 'pais', x => { const s = S.office; const ps = [[A[0], { x: -3.0, z: -3.4, ry: 0 }], [A[2], { x: 3.0, z: -3.4, ry: 0 }]]; ps.forEach(([c, st], i) => { sitAt(x, s, c, st); alive(c, x.t, 0.6, i); c.root.updateMatrixWorld(true); const kb = V(st.x, SC.table + 0.25, st.z + 2.3);
      handTo(c, 'R', kb.clone().add(V(-0.35, 0.06 * Math.abs(Math.sin(x.t * 11 + i)), 0)), 1); handTo(c, 'L', kb.clone().add(V(0.35, 0.06 * Math.abs(Math.sin(x.t * 13 + i * 2)), 0)), 1); c.head.rotation.x += 0.2; c.setFace({ eyes: 'tired', mouth: 'flat' }); c.allowObst = new Set(['cadeira', 'mesa']); });
    camPath(x, V(0.8, 6.8, 11.8), V(0.4, 6.4, 10.6), V(0, 5.0, -3.4), V(0, 5.4, -3.6), 54); return s; });
  // 30 "como sempre." — HIM alone at his back door, shoulders down, sighs
  at(41.74, 'sempre', x => { const s = S.yard; cool(0.6); put(x, s, N, 2.9, -12.6, 0.1); alive(N, x.t, 1, 1); pose15(N, 'sad', 1, x.t); shot(x, headP(N, -1.2), V(-0.2, 0.15, 1), 9.4, 42, { push: 0.18, orb: 0.06 }); return s; });
  // 31 "Mas em cima do muro do quintal," — he looks up; tilt up the brick wall to its cap
  at(42.43, 'muro', x => { const s = S.yard; const n = P.nap; s.add(n); n.set(0); n.position.copy(CK).add(V(0, 0.02, 0)); put(x, s, N, 4.6, 6.4, 2.2); alive(N, x.t, 1, 1); lookTo(N, CK, sm(seg(x.L, 0.2, 0.8))); N.setFace({ eyes: 'normal', mouth: 'smallo', tears: 1, browUp: 1 });
    N.root.visible = false; const k = eio(x.u); camAt(x, V(4.2, 4.4, 7.0), V(8.75, mix(1.6, 4.9, k), mix(4.8, 3.6, k)), 44); return s; });
  // 32 "tinha um biscoito de canela" — insert: the napkin bundle on the cap, a cinnamon cookie peeking out, sparkles
  at(44.02, 'biscoito', x => { const s = S.yard; const n = P.nap; s.add(n); n.set(0); n.position.copy(CK).add(V(0, 0.02, 0)); const ck = P.cookies[0]; s.add(ck); ck.position.copy(CK).add(V(0.0, 0.62, 0.05)); ck.rotation.set(1.15, 0.3, 0);
    sparks(x, s, CK.clone().add(V(0, 0.4, 0)), { r: 0.9, up: 1.4, size: 0.18, col: '#ffe8a0' }); shot(x, CK.clone().add(V(0, 0.45, 0)), V(-0.8, 0.35, 0.65), 3.4, 38, { push: 0.16, orb: 0.1 }); bokeh.uniforms.aperture.value = 0.002; return s; });
  // 33 "me esperando," — his face lights up; he goes to the wall
  at(45.42, 'esperando', x => { const s = S.yard; const n = P.nap; s.add(n); n.set(0); n.position.copy(CK).add(V(0, 0.02, 0)); const L = x.L + 0.2; put(x, s, N, 0, 0); walkPath(N, L, 0.0, 1.0, [6.5, 9.6], [6.5, 5.0], { stride: 2.0 }); lookTo(N, CK, 0.8); N.setFace(L < 0.4 ? { eyes: 'wide', mouth: 'smallo', tears: 1 } : { eyes: 'happy', mouth: 'grin', tears: 1 });
    shot(x, headP(N, -0.8), V(-0.35, 0.12, -1), 8.0, 42, { push: 0.12, orb: 0.06 }); return s; });
  // 34 "embrulhado num guardanapo," — close: his hands open the red gingham napkin: the cookie inside
  at(46.29, 'guardanapo', x => { const s = S.yard; put(x, s, N, 7.3, 4.0, -Math.PI / 2 - 0.25); alive(N, x.t, 1, 1); N.root.updateMatrixWorld(true); const hp = N.torso.localToWorld(V(0, 0.85, 1.05)); const n = P.nap; s.add(n); const k = sm(seg(x.L, 0.15, 0.85)); n.set(k); n.position.copy(hp); n.rotation.set(0, N.root.rotation.y, 0);
    const ck = P.cookies[0]; s.add(ck); ck.position.copy(hp).add(V(0, 0.1 + 0.05 * (1 - k), 0)); ck.rotation.set(0, 0, 0); ck.visible = k > 0.35; handTo(N, 'R', hp.clone().add(front(N, -1.5, 0).multiplyScalar(0.55 * (0.4 + 0.6 * k))).add(V(0, -0.12, 0))); handTo(N, 'L', hp.clone().add(front(N, 1.5, 0).multiplyScalar(0.55 * (0.4 + 0.6 * k))).add(V(0, -0.12, 0)));
    N.head.rotation.x += 0.4; N.noFrame = true; N.setFace({ eyes: 'happy', mouth: 'smallo', tears: 1 }); if (k > 0.5) sparks(x, s, hp.clone().add(V(0, 0.2, 0)), { r: 0.6, up: 1.0, size: 0.14, amt: sm(seg(x.L, 0.8, 1.1)) });
    shot(x, hp.clone().add(V(0, 0.35, 0)), front(N, 0.25, 0.55), 4.2, 40, { push: 0.15, orb: 0.07 }); return s; });
  // 35 "como todo dia." — time-lapse on the wall: sun, sunset, night, sun… and every day the napkin bundle is there
  at(47.75, 'todo_dia', x => { const s = S.yard; const ph = (x.L / x.d) * 3; const day = Math.floor(ph), f = ph - day; const n = P.nap; s.add(n); n.set(0); n.position.copy(CK).add(V(0, 0.02, 0)); n.scale.setScalar(springE(cl(f / 0.25)));
    const nk = Math.sin(f * Math.PI); tint(1 + 0.12 * nk, 1 - 0.1 * nk, 1 - 0.25 * nk + 0.15 * (1 - nk)); grade.vig.value = 0.3 + 0.35 * nk; bloom.strength = 0.3;
    shot(x, CK.clone().add(V(-0.4, 0.3, 0)), V(-1, 0.5, 0.7), 6.6, 40, { push: 0.1, orb: 0.25 }); return s; });
  // 36 "Eu sentei no chão," — he slides down to sit on the grass, back against the wall
  at(48.78, 'sentei', x => { const s = S.yard; put(x, s, N, 7.2, 4.0, -Math.PI / 2); const w = sm(seg(x.L, 0.0, 0.6)); floorSit(N, w); alive(N, x.t, 1, 1); N.allowObst = new Set(['muro']); const n = P.nap; s.add(n); n.set(1); N.root.updateMatrixWorld(true); const lp = N.torso.localToWorld(V(0, 0.45, 1.3)); n.position.copy(lp); n.rotation.set(0, N.root.rotation.y, 0);
    const ck = cookieHand(N, 0, 'R', 0); handTo(N, 'R', lp.clone().add(V(0, 0.6, 0.3)), 1); N.setFace({ eyes: 'sad', mouth: 'smile', tears: 1 }); shot(x, headP(N, -1.0), V(-1, 0.25, 0.42), 8.2, 42, { push: 0.14, orb: 0.06 }); return s; });
  // 37 "comi o biscoito," — close: a big bite, crumbs, eyes closed
  at(49.85, 'comi', x => { const s = S.yard; put(x, s, N, 7.2, 4.0, -Math.PI / 2); floorSit(N, 1); alive(N, x.t, 1, 1); N.allowObst = new Set(['muro']); const w = gestW(x.L, 0.05, 0.75, 0.25, 0.2); eatTo(N, w); cookieHand(N, 0, 'R', 0);
    N.setFace(x.L > 0.3 ? { eyes: 'closed', mouth: x.t % 0.3 < 0.15 ? 'smile' : 'smallo', tears: 1 } : { eyes: 'happy', mouth: 'o', tears: 1 }); if (x.L > 0.3) puff(x, s, mouthP(N).add(V(-0.3, -0.2, 0)), seg(x.L, 0.3, 0.8), 0.25, { col: '#e8b070', amt: 0.8 });
    shot(x, headP(N, -0.4), V(-1, 0.1, 0.3), 4.6, 40, { push: 0.15, orb: 0.07 }); return s; });
  // 38 "e a tristeza foi embora." — tears gone, a warm smile; golden light; hearts; camera pulls out
  at(50.71, 'tristeza', x => { const s = S.yard; warm(0.8); put(x, s, N, 7.2, 4.0, -Math.PI / 2); floorSit(N, 1); alive(N, x.t, 1, 1); N.allowObst = new Set(['muro']); N.setFace(x.L < 0.5 ? { eyes: 'closed', mouth: 'smile', tears: 1 } : { eyes: 'happy', mouth: 'grin', blush: 0.4 }); pose15(N, 'chest', gestW(x.L, 0.4, 9), x.t, { face: false });
    hearts(x, s, headP(N, 0.3), sm(seg(x.L, 0.5, 0.9)), 1.2); bloom.strength = 0.3; shot(x, headP(N, -1.0), V(-1, 0.3, 0.3), mix(6.0, 9.2, eio(x.u)), 42, { push: 0, orb: 0.06 }); return s; });
  // 39 "Na sexta," — calendar
  at(52.22, 'sexta', x => calShot(x, 'QUINTA', 13, 'SEXTA', 14, '#8a3ad8', { orb: -0.06 }));
  // 40 "eu subi no telhado" — he pulls himself up over the roof edge
  at(52.98, 'subi', x => { const s = S.street; const L = x.L; const up = sm(seg(L, 0.0, 0.55)); put(x, s, N, -2.6, mix(2.3, 0.6, sm(seg(L, 0.45, 0.9))), Math.PI, mix(23.9, 26.5, up)); N.allowObst = new Set(['casa']); if (L < 0.55) { handTo(N, 'R', V(-3.3, 26.6, 1.1)); handTo(N, 'L', V(-1.9, 26.6, 1.1)); N.torso.rotation.x += 0.35 * (1 - up); }
    else alive(N, x.t, 1, 1); N.setFace(L < 0.55 ? { eyes: 'squeeze', mouth: 'grimace', sweat: 1 } : { eyes: 'happy', mouth: 'smile' }); lookTo(N, V(-4.0, 30.6, -7.6), sm(seg(L, 0.6, 0.9)) * 0.6);
    camAt(x, V(-6.4 + 0.8 * x.u, 30.6, -5.4 + 0.6 * x.u), V(-2.6, 28.2 + 1.4 * up, 1.0), 44); return s; });
  // 41 "pra pegar a minha pipa." — the kite caught on the TV antenna, flapping; he stretches on tiptoe toward it
  at(53.89, 'pipa', x => { const s = S.street; const kt = s.userData.kite; kt.wave(x.t); kt.rotation.z = -0.5 + 0.12 * Math.sin(x.t * 4); put(x, s, N, -1.4, -7.2, -Math.PI / 2, 26.5 + 0.12 * sm(seg(x.L, 0.3, 0.6))); alive(N, x.t, 1, 1); handTo(N, 'R', V(-3.6, 30.4, -7.5), gestW(x.L, 0.25, 9)); lookTo(N, V(-4.0, 30.6, -7.6), 0.9);
    N.setFace({ eyes: 'normal', mouth: 'grimace', sweat: 1 }); N.allowObst = new Set(['casa']); camAt(x, V(-4.4 + 0.5 * x.u, 29.2, -0.8 - 0.4 * x.u), V(-2.8, 30.4, -7.4), 50); return s; });
  // 42 "Escorreguei." — a tile slides: he slips, tiles fly, he falls backwards (camera tilts down)
  at(55.32, 'escorreguei', x => { const s = S.street; const L = x.L; const f = sm(seg(L, 0.0, 0.6)); put(x, s, N, -3.3, -5.2 + 3.6 * f, Math.PI + 0.15, 26.5 - 1.8 * Math.max(0, f - 0.55)); fallBack(N, f, -1); flail(N, x.t, 1); N.setFace({ eyes: 'circle', mouth: 'scream' }); N.allowObst = new Set(['casa']);
    const g = FX.tiles; s.add(g); g.position.set(-3.3, 26.6, -4.0); g.children.forEach((t, i) => { const u = cl(L * 1.6 - (i % 5) * 0.06); t.position.set(Math.cos(t.userData.a) * 1.6 * u, 1.6 * u - 3 * u * u, Math.sin(t.userData.a) * 1.0 * u + 2.0 * u); t.rotation.set(u * 9 + i, u * 5, u * 7); t.visible = i < 10; });
    const np = N.root.position; camAt(x, V(-7.2, 29.6, -9.6 + 1.2 * f), V(np.x, np.y + 3.0, np.z), 46); return s; });
  // 43 "O mundo ficou branco." — falling in slow motion against the sky… everything fades to WHITE
  at(55.92, 'branco', x => { const s = S.street; const L = x.L; put(x, s, N, -2.6, 3.6 + 0.6 * L, Math.PI + 0.15, 24.6 - 1.2 * L); fallBack(N, 1, -1); flail(N, x.t * 0.35, 0.7); N.setFace({ eyes: 'closed', mouth: 'o' }); grade.flash.value = sm(seg(L, 0.25, 0.85)); N.noFrame = true;
    const h = headP(N); camAt(x, h.clone().add(V(0, 7.6, -3.0)), h, 46); return s; });
  // 44 "Quando abri os olhos," — white fades out: close on his face, eyes opening
  at(57.10, 'abri', x => { const s = S.akitchen; grade.flash.value = 1 - sm(seg(x.L, 0.0, 0.7)); sitAt(x, s, N, AK.chair); alive(N, x.t, 1, 1); N.setFace(x.L < 0.55 ? { eyes: 'closed', mouth: 'flat' } : x.L < 0.75 ? { eyes: 'tired', mouth: 'flat' } : { eyes: 'normal', mouth: 'smallo' }); N.head.rotation.x += 0.2 * (1 - sm(seg(x.L, 0.5, 1.0)));
    bokeh.uniforms.aperture.value = 0.0009 + 0.004 * (1 - sm(seg(x.L, 0.2, 1.2))); shot(x, headP(N, -0.3), V(0.1, 0.05, 1), 4.6, 40, { push: 0.12, orb: 0.05 }); return s; });
  // 45 "não era o sofá." — insert: grandma's sofa, EMPTY (cool, a bit grey)
  at(58.44, 'naosofa', x => { const s = S.living; cool(1); grade.sat.value = 0.9; x.scene = s; camPath(x, V(-2.8, 4.2, 4.6), V(-2.8, 4.0, 2.2), V(-2.4, 2.2, -6.4), V(-2.4, 2.2, -6.4), 44); return s; });
  // 46 "Era uma cozinha pequena," — the kitchen, wide; he sits there looking around
  at(59.48, 'cozinha', x => { const s = S.akitchen; sitAt(x, s, N, AK.chair); alive(N, x.t, 1, 1); N.head.rotation.y += 0.5 * Math.sin(x.L * 2.0); N.setFace({ eyes: 'wide', mouth: 'flat', browUp: 1 }); N.noFrame = true;
    camPath(x, V(7.4, 7.2, 12.4), V(5.6, 6.4, 10.2), V(0.6, 3.4, -2.4), V(0.4, 3.4, -2.4), 48); return s; });
  // 47 "de azulejo amarelo," — travelling along the yellow-tiled wall (clock, window)
  at(60.86, 'azulejo', x => { const s = S.akitchen; x.scene = s; const k = eio(x.u); camAt(x, V(mix(-5.6, -1.6, k), 6.0, -2.4), V(mix(-6.6, -2.4, k), 6.4, -7.6), 44); return s; });
  // 48 "com uma panela no fogo" — close: the pot simmering on the blue flame
  at(61.94, 'panela', x => { const s = S.akitchen; const st = s.userData.stove; st.updateMatrixWorld(true); const pp = s.userData.pot.getWorldPosition(V(0, 0, 0)); s.userData.pot.userData.liq.position.y = 0.6 + 0.015 * Math.sin(x.t * 20); steam(x, s, pp.clone().add(V(0, 0.7, 0)), 1, 0.8);
    shot(x, pp.clone().add(V(0, 0.4, 0)), V(-0.35, 0.55, 1), 4.6, 40, { push: 0.15, orb: 0.08 }); bokeh.uniforms.aperture.value = 0.002; return s; });
  // 49 "e cheiro de canela." — he sniffs: eyes closed, a cinnamon swirl drifts past his nose
  at(63.22, 'canela', x => { const s = S.akitchen; sitAt(x, s, N, AK.chair); alive(N, x.t, 1, 1); breathe(N, x.t, 0.7, 1.4); N.head.rotation.x -= 0.15; N.head.rotation.y += 0.25; N.setFace({ eyes: 'closed', mouth: 'smile', blush: 0.4 }); cinna(x, s, headP(N, -0.2).add(V(2.2, 0, 0.5)), 1);
    shot(x, headP(N, -0.5), V(0.35, 0.08, 1), 5.8, 40, { push: 0.15, orb: 0.06 }); return s; });
  // 50 "Eu nunca tinha entrado ali," — nervous: sweat, eyes darting, shoulders up
  at(64.62, 'entrado', x => { const s = S.akitchen; sitAt(x, s, N, AK.chair); alive(N, x.t, 1, 2); N.head.rotation.y += 0.45 * Math.sign(Math.sin(x.L * 4.4)) * sm(seg(x.L, 0.1, 0.3)); pose15(N, 'shrug', 0.35, x.t, { face: false }); N.setFace({ eyes: 'wide', mouth: 'grimace', sweat: 1 });
    shot(x, headP(N, -0.9), V(0.45, 0.2, 1), 8.6, 42, { push: 0.14, orb: -0.07 }); return s; });
  // 51 "mas conhecia o pote em cima da mesa." — close on the cookie jar; he leans in behind it
  at(66.05, 'pote', x => { const s = S.akitchen; sitAt(x, s, N, AK.chair); alive(N, x.t, 1, 1); N.torso.rotation.x += 0.2 * sm(seg(x.L, 0.2, 0.8)); lookTo(N, AK.jar.clone().add(V(0, 0.8, 0)), 0.9); N.setFace({ eyes: 'wide', mouth: 'smallo', browUp: 1 }); N.noFrame = true;
    const j = AK.jar.clone().add(V(0, 0.9, 0)); shot(x, j, V(-0.3, 0.2, 1), 4.6, 40, { push: 0.15, orb: 0.07 }); bokeh.uniforms.aperture.value = 0.0016; return s; });
  // 52 "Era o pote de onde saíam os meus biscoitos." — he lifts the lid: the SAME cinnamon cookies, the SAME red napkins
  at(68.15, 'saiam', x => { const s = S.akitchen; sitAt(x, s, N, AK.chair); alive(N, x.t, 1, 1); const jar = s.userData.jar; const lid = jar.userData.lid; const k = sm(seg(x.L, 0.25, 0.8)); lid.position.set(-0.7 * k, 1.36 + 0.55 * k, 0.35 * k); lid.rotation.z = 0.5 * k;
    jar.updateMatrixWorld(true); const lp = lid.getWorldPosition(V(0, 0, 0)); handTo(N, 'R', lp.clone().add(V(0.05, 0.3, 0.0)), gestW(x.L, 0.0, 9)); lookTo(N, lp, 0.7); N.setFace(x.L < 0.9 ? { eyes: 'normal', mouth: 'smallo' } : { eyes: 'shock', mouth: 'o' }); if (x.L > 0.8) sparks(x, s, lp.clone().add(V(0, -0.6, 0)), { r: 0.7, up: 1.2, size: 0.16, amt: sm(seg(x.L, 0.8, 1.2)) });
    shot(x, headP(N, -1.1).lerp(lp, 0.3), V(0.25, 0.12, 1), 8.6, 42, { push: 0.12, orb: 0.05, punch: 1.0, pk: 0.15 }); return s; });
  // 53 "A porta abriu." — the door swings open; he jumps
  at(70.62, 'porta', x => { const s = S.akitchen; const d = s.userData.door; d.set(sm(seg(x.L, 0.0, 0.5))); sitAt(x, s, N, AK.chair); alive(N, x.t, 1, 1); startle(N, x.L, 0.15, 0.9); lookTo(N, V(11, 4.5, -1), sm(seg(x.L, 0.1, 0.35)) * 0.9); N.setFace({ eyes: 'circle', mouth: 'o' });
    N.noFrame = true; camAt(x, V(2.6 + 0.6 * x.u, 5.2, 4.8 - 0.4 * x.u), V(10.6, 4.2, -1.6), 46); return s; });
  // 54 "Era o seu Aurélio," — low angle: grumpy old neighbour in the doorway, wooden spoon in hand
  at(71.53, 'aurelio', x => { const s = S.akitchen; s.userData.door.set(1); put(x, s, AUR, 9.2, -1.0, -Math.PI / 2 + 0.25); alive(AUR, x.t, 1, 2); AUR.setFace({ eyes: 'angry', mouth: 'frown', browW: 1 }); const sp = P.spoon; s.add(sp); handTo(AUR, 'R', AUR.torso.localToWorld(V(-0.7, 0.6, 0.7))); carry(sp, AUR, 'R', V(0, -0.5, 0)); sp.rotation.set(0, 0, 0);
    shot(x, headP(AUR, -0.6), V(-1, -0.18, 0.55), 7.4, 44, { push: 0.15, orb: 0.05 }); return s; });
  // 55 "o vizinho rabugento," — flashback (street): arms crossed at his gate, frowning at everyone
  at(72.50, 'rabugento', x => { const s = S.street; fb(); put(x, s, AUR, 14.3, 3.6, 0.15); alive(AUR, x.t, 1, 2); pose15(AUR, 'crossArms', gestW(x.L, 0.05, 9), x.t, { face: false }); AUR.setFace({ eyes: 'angry', mouth: 'frown', browW: 1 }); AUR.head.rotation.y += 0.35 * Math.sin(x.L * 3);
    shot(x, headP(AUR, -1.0), V(0.15, 0.06, 1), 8.4, 42, { push: 0.14, orb: 0.06 }); return s; });
  // 56 "que nunca me cumprimentou," — HIM waves "oi!"… Aurélio turns his head away
  at(73.58, 'cumprimentou', x => { const s = S.street; fb(); put(x, s, AUR, 14.3, 3.6, 0.15); alive(AUR, x.t, 1, 2); pose15(AUR, 'crossArms', 1, x.t, { face: false }); AUR.setFace({ eyes: 'angry', mouth: 'frown', browW: 1 }); AUR.head.rotation.y -= 0.9 * sm(seg(x.L, 0.55, 0.9)); AUR.head.rotation.x -= 0.15 * sm(seg(x.L, 0.55, 0.9));
    put(x, s, N, 11.0, 7.0, 0.7); alive(N, x.t, 1, 1); pose15(N, 'waveR', gestW(x.L, 0.1, 1.0), x.t); if (x.L > 1.0) N.setFace({ eyes: 'sad', mouth: 'flat' }); lookTo(N, headP(AUR), 0.6);
    shot(x, headP(AUR, -1.2).lerp(headP(N, -1.2), 0.5), V(-0.25, 0.12, 1), 15.0, 46, { push: 0.1, orb: 0.04 }); return s; });
  // 57 "que gritava com a bola" — flashback (yards): ball in hand he YELLS at the kids peeking over the wall
  at(75.09, 'gritava', x => { const s = S.yard; fb(); put(x, s, AUR, 16.0, 12.0, -Math.PI / 2 - 0.35); alive(AUR, x.t, 1, 2); pose15(AUR, 'pointAt', gestW(x.L, 0.05, 9), x.t, { face: false }); AUR.armR.lower && (AUR.armR.lower.rotation.z += 0.2 * Math.sin(x.t * 13)); AUR.setFace({ eyes: 'angry', mouth: 'scream', browW: 1 }); talk(AUR, x.t, 1); const b = s.userData.ball; carry(b, AUR, 'L', V(0, 0, 0)); handTo(AUR, 'L', AUR.torso.localToWorld(V(0.7, 0.9, 0.9)));
    for (const [c, z, sd] of [[N, 10.6, 1], [K[2], 6.4, 2]]) { put(x, s, c, 7.6, z, Math.PI / 2); alive(c, x.t, 1, sd); c.setFace({ eyes: 'wide', mouth: 'grimace', sweat: 1 }); c.noFrame = true; startle(c, x.L, 0.25, 0.6); } N.allowObst = K[2].allowObst = new Set(['muro']);
    camAt(x, V(3.4 - 0.3 * x.u, 8.8, 14.4 - 0.4 * x.u), headP(AUR, -0.9).add(V(-1.6, 0, 0)), 44); return s; });
  // 58 "toda vez que ela caía no quintal dele." — the ball sails over the wall, bounces in his vegetables; he stomps over
  at(76.18, 'caia', x => { const s = S.yard; fb(); const b = s.userData.ball; const u = seg(x.L, 0.0, 1.1); const a = V(3.0, 2.6, 9.6), c_ = V(15.4, 0.6, 11.0); b.position.copy(a.clone().lerp(c_, Math.min(1, u * 1.15))); b.position.y = mix(a.y, c_.y, u) + 7.0 * Math.sin(Math.min(1, u * 1.15) * Math.PI) * (1 - u * 0.35); if (u >= 0.87) b.position.y = 0.6 + 1.2 * Math.abs(Math.sin((u - 0.87) * 18)) * (1 - u);
    b.rotation.set(x.t * 8, x.t * 5, 0); const L = x.L; put(x, s, AUR, 0, 0); walkPath(AUR, L, 1.1, 2.0, [19.6, 4.4], [17.6, 9.0], { stride: 1.9 }); if (L < 1.1) { AUR.root.position.set(19.6, 0, 4.4); AUR.root.rotation.y = -0.5; alive(AUR, x.t, 1, 2); } AUR.noFrame = L < 1.0; AUR.setFace(L < 1.0 ? { eyes: 'wide', mouth: 'o' } : { eyes: 'angry', mouth: 'frown', browW: 1 }); lookTo(AUR, b.position, 0.8);
    camPath(x, V(2.4, 6.0, 18.0), V(6.0, 5.4, 20.0), V(6.0, 4.2, 9.6), V(15.0, 2.4, 10.0), 48); return s; });
  // 59 "Ele ficou parado," — kitchen: he stands in the doorway, staring; HIM frozen at the table
  at(78.19, 'parado', x => { const s = S.akitchen; s.userData.door.set(1); put(x, s, AUR, 8.6, -1.0, -Math.PI / 2); alive(AUR, x.t, 0.6, 2); AUR.setFace({ eyes: 'normal', mouth: 'flat' }); const sp = P.spoon; s.add(sp); handTo(AUR, 'R', AUR.torso.localToWorld(V(-0.7, 0.6, 0.7))); carry(sp, AUR, 'R', V(0, -0.5, 0));
    sitAt(x, s, N, AK.chair); alive(N, x.t, 1, 1); lookTo(N, headP(AUR), 0.9); N.setFace({ eyes: 'wide', mouth: 'grimace', sweat: 1 }); N.noFrame = true;
    camPath(x, V(-2.6, 5.6, 4.6), V(-1.6, 5.4, 3.2), headP(AUR, -0.8), headP(AUR, -0.6), 40); return s; });
  // 60 "segurando uma colher de pau." — close: the wooden spoon in his big hand, a little tap
  at(79.42, 'colher', x => { const s = S.akitchen; s.userData.door.set(1); put(x, s, AUR, 8.6, -1.0, -Math.PI / 2); alive(AUR, x.t, 0.6, 2); const sp = P.spoon; s.add(sp); const hp = AUR.torso.localToWorld(V(-0.7, 0.6 + 0.12 * Math.abs(Math.sin(x.t * 6)), 0.7)); handTo(AUR, 'R', hp); carry(sp, AUR, 'R', V(0, -0.5, 0)); AUR.setFace({ eyes: 'normal', mouth: 'flat' }); AUR.noFrame = true;
    const pp = palm(AUR, 'R').add(V(0, 0.6, 0)); shot(x, pp, V(-1, 0.15, 0.6), 3.8, 40, { push: 0.15, orb: 0.07 }); bokeh.uniforms.aperture.value = 0.0018; return s; });
  // 61 "Não disse nada." — close on his face: lips pressed, eyes on the boy
  at(80.91, 'nada', x => { const s = S.akitchen; s.userData.door.set(1); put(x, s, AUR, 8.6, -1.0, -Math.PI / 2); alive(AUR, x.t, 0.6, 2); AUR.setFace({ eyes: 'normal', mouth: 'zip' }); AUR.head.rotation.z += 0.08 * sm(seg(x.L, 0.3, 0.8)); shot(x, headP(AUR, -0.3), V(-1, 0.05, 0.25), 4.4, 40, { push: 0.14, orb: -0.06 }); return s; });
  // 62 "Só pegou um prato," — he takes a plate from the stack on the counter and turns
  at(81.82, 'prato', x => { const s = S.akitchen; const L = x.L; const turn = sm(seg(L, 0.55, 1.0)); put(x, s, AUR, -0.6, -4.0, mix(Math.PI, 0.6, turn)); AUR.allowObst = new Set(['balcao']); alive(AUR, x.t, 1, 2); AUR.setFace({ eyes: 'normal', mouth: 'flat' }); const pl = P.plate; s.add(pl);
    if (L < 0.4) { const top = V(-0.6, 3.6, -6.85); handTo(AUR, 'R', top.clone().add(V(-0.3, 0.1, 0.4)), gestW(L, 0.0, 9)); handTo(AUR, 'L', top.clone().add(V(0.3, 0.1, 0.4)), gestW(L, 0.0, 9)); pl.visible = false; }
    else { pose15(AUR, 'carryPlate', 1, x.t, { face: false }); AUR.root.updateMatrixWorld(true); pl.position.copy(palm(AUR, 'R').lerp(palm(AUR, 'L'), 0.5)).add(V(0, 0.08, 0)); pl.rotation.set(0, 0, 0); }
    camAt(x, V(3.0 - 0.4 * x.u, 5.4, -0.4 - 0.3 * x.u), headP(AUR, -0.9), 44); return s; });
  // 63 "colocou três biscoitos" — insert: the plate in front of him; cookies land one… two… three
  at(82.96, 'tres', x => { const s = S.akitchen; sitAt(x, s, N, AK.chair); alive(N, x.t, 1, 1); N.setFace({ eyes: 'wide', mouth: 'smallo' }); N.noFrame = true; const pl = P.plate; s.add(pl); pl.position.set(2.2, SC.table + 0.02, 1.4); pl.rotation.set(0, 0, 0);
    [0.1, 0.45, 0.8].forEach((a, i) => { const ck = P.cookies[i]; s.add(ck); const u = sm(seg(x.L, a, a + 0.18)); ck.visible = x.L > a - 0.08; const tgt = V(2.2 + [-0.28, 0.28, 0][i], SC.table + 0.2 + i * 0.06, 1.4 + [0.15, 0.15, -0.25][i]); ck.position.copy(tgt).add(V(0, 1.2 * (1 - u), 0)); ck.rotation.set(0.1 * (1 - u), i, 0); if (x.L > a + 0.15) sparks(x, s, tgt, { r: 0.4, up: 0.6, size: 0.1, amt: 1 - seg(x.L, a + 0.15, a + 0.5) }); });
    shot(x, V(2.2, SC.table + 0.3, 1.4), V(0.25, 0.85, 1), 4.2, 40, { push: 0.15, orb: 0.07 }); bokeh.uniforms.aperture.value = 0.0016; return s; });
  // 64 "e pôs na minha frente." — he slides the plate across to HIM and steps back
  at(84.21, 'frente', x => { const s = S.akitchen; sitAt(x, s, N, AK.chair); alive(N, x.t, 1, 1); N.setFace({ eyes: 'wide', mouth: 'smallo' }); const k = sm(seg(x.L, 0.1, 0.8)); const pl = P.plate; s.add(pl); const pp = V(mix(2.2, 1.0, k), SC.table + 0.02, mix(1.4, 1.15, k)); pl.position.copy(pp); pl.rotation.set(0, 0, 0);
    [[-0.28, 0.15], [0.28, 0.15], [0, -0.25]].forEach(([dx, dz], i) => { const ck = P.cookies[i]; s.add(ck); ck.position.copy(pp).add(V(dx, 0.18 + i * 0.06, dz)); ck.rotation.set(0, i, 0); }); lookTo(N, pp, 0.5 + 0.4 * (1 - k));
    put(x, s, AUR, 3.4, 0.6, -Math.PI / 2); alive(AUR, x.t, 1, 2); AUR.torso.rotation.x += 0.3 * (1 - sm(seg(x.L, 0.8, 1.2))); handTo(AUR, 'R', pp.clone().add(V(0.95, 0.15, 0.2)), 1 - sm(seg(x.L, 0.55, 0.85))); AUR.setFace({ eyes: 'normal', mouth: 'flat' }); AUR.allowObst = new Set(['mesa']);
    shot(x, headP(N, -1.2).lerp(headP(AUR, -1.4), 0.45), V(0.25, 0.25, 1), 12.4, 44, { push: 0.1, orb: 0.05 }); return s; });
  // 65 "E eu entendi." — close: realization; golden glow behind him (punch-in)
  at(85.72, 'entendi', x => { const s = S.akitchen; sitAt(x, s, N, AK.chair); alive(N, x.t, 1, 1); N.setFace({ eyes: 'shock', mouth: 'o' }); glowAt(x, s, headP(N, -0.3).add(V(0, 0, -1.4)), sm(seg(x.L, 0.15, 0.5)) * 0.8, 7);
    shot(x, headP(N, -0.4), V(0.0, 0.06, 1), 5.2, 40, { push: 0.1, orb: 0, punch: 0.36, pk: 0.3 }); return s; });
  // 66 "Todo dia, quando eu voltava pra casa sozinho," — flashback, sunset: walking home alone, backpack-less, kicking a pebble
  at(86.38, 'voltava', x => { const s = S.street; fb(); sunset(0.8); const L = x.L + 0.2; put(x, s, N, 0, 0); walkPath(N, L, 0, 3.0, [24.0, 7.2], [17.6, 7.2], { stride: 1.8 }); N.head.rotation.x += 0.25; N.setFace({ eyes: 'sad', mouth: 'frown' });
    const h = headP(N); camPath(x, V(h.x - 6.8, 5.4, 13.6), V(h.x - 5.6, 5.0, 12.4), h.clone().add(V(0.6, -1.0, 0)), h.clone().add(V(0.4, -1.0, 0)), 44); return s; });
  // 67 "alguém deixava um biscoito me esperando." — flashback (yards): an old hand reaches over the wall and leaves the bundle… it's HIM
  at(89.19, 'alguem', x => { const s = S.yard; fb(); sunset(0.6); const L = x.L; put(x, s, AUR, 10.0, 3.6, -Math.PI / 2); alive(AUR, x.t, 0.6, 2); AUR.setFace({ eyes: 'normal', mouth: 'smile' }); AUR.allowObst = new Set(['muro']);
    const w = gestW(L, 0.2, 1.5, 0.45, 0.45); const n = P.nap; s.add(n); n.set(0); handTo(AUR, 'R', CK.clone().add(V(0.15, 0.55, 0)), w); if (L < 1.1) { AUR.root.updateMatrixWorld(true); n.position.copy(palm(AUR, 'R')).add(V(0, -0.35, 0)); n.position.lerp(CK.clone().add(V(0, 0.02, 0)), sm(seg(L, 0.6, 1.1))); } else n.position.copy(CK).add(V(0, 0.02, 0));
    lookTo(AUR, CK, 0.6); camPath(x, V(3.6, 4.8, 9.6), V(4.4, 5.0, 8.4), CK.clone().add(V(0.6, 0.6, 0)), CK.clone().add(V(0.8, 0.8, 0)), 42); return s; });
  // 68 "Nunca apareceu," — HIM comes out of his back door; behind the wall Aurélio ducks down, eyes darting
  at(91.36, 'apareceu', x => { const s = S.yard; fb(); const L = x.L; put(x, s, AUR, 10.0, 4.6, Math.PI / 2 + 0.3); const dk = sm(seg(L, 0.1, 0.45)); crouch(AUR, dk); alive(AUR, x.t, 1, 2); AUR.setFace({ eyes: 'wide', mouth: 'zip', sweat: 1 }); AUR.head.rotation.y += 0.5 * Math.sin(x.t * 5) * dk; AUR.allowObst = new Set(['muro']);
    const n = P.nap; s.add(n); n.set(0); n.position.copy(CK).add(V(0, 0.02, 0)); camPath(x, V(16.4, 4.0, 1.4), V(15.6, 3.6, 2.0), headP(AUR, -0.6), headP(AUR, -0.6).add(V(0, -0.2, 0)), 42); return s; });
  // 69 "nunca cobrou," — in his kitchen he wraps the next cookie in the napkin, carefully, gently
  at(92.49, 'cobrou', x => { const s = S.akitchen; fb(); put(x, s, AUR, 0.0, 4.6, Math.PI); alive(AUR, x.t, 0.6, 2); AUR.allowObst = new Set(['mesa']); const n = P.nap; s.add(n); const k = 1 - sm(seg(x.L, 0.15, 0.85)); n.set(k); const tp = V(0.0, SC.table + 0.03, 3.0); n.position.copy(tp); const ck = P.cookies[0]; s.add(ck); ck.position.copy(tp).add(V(0, 0.12, 0)); ck.visible = k > 0.4;
    handTo(AUR, 'R', tp.clone().add(V(-0.35 * (0.4 + 0.6 * k), 0.35, 0.15))); handTo(AUR, 'L', tp.clone().add(V(0.35 * (0.4 + 0.6 * k), 0.35, 0.15))); AUR.head.rotation.x += 0.4; AUR.setFace({ eyes: 'closed', mouth: 'smile' }); AUR.torso.rotation.x += 0.15;
    camAt(x, V(5.0 - 0.5 * x.u, 6.6, -1.0 + 0.3 * x.u), V(0, 4.4, 3.6), 44); return s; });
  // 70 "nunca falou nada." — street: HIM says "oi!"; Aurélio walks by, lips zipped
  at(93.54, 'falou', x => { const s = S.street; const L = x.L + 0.2; put(x, s, AUR, 0, 0); walkPath(AUR, L, 0, 1.6, [15.4, 6.6], [11.2, 6.6], { stride: 2.0 }); AUR.setFace({ eyes: 'normal', mouth: 'zip' }); lookTo(AUR, camera.position, 0.3);
    put(x, s, N, 9.0, 3.4, 0.6); alive(N, x.t, 1, 1); pose15(N, 'wave', gestW(L, 0.2, 0.9), x.t); N.setFace({ eyes: 'happy', mouth: 'grin' }); lookTo(N, headP(AUR), 0.6); N.noFrame = true;
    shot(x, headP(AUR, -1.0), V(-0.5, 0.1, 1), 9.4, 42, { push: 0.12, orb: 0.05 }); return s; });
  // 71 "E eu nunca perguntei de quem era," — by the wall, munching, shrugging at the sky "?"
  at(94.77, 'perguntei', x => { const s = S.yard; put(x, s, N, 7.2, 4.0, -Math.PI / 2); floorSit(N, 1); alive(N, x.t, 1, 1); N.allowObst = new Set(['muro']); pose15(N, 'shrug', gestW(x.L, 0.2, 9), x.t, { face: false }); cookieHand(N, 0, 'R', 0); N.setFace({ eyes: 'happy', mouth: x.t % 0.4 < 0.2 ? 'smile' : 'smallo' }); N.head.rotation.x -= 0.15;
    bubble(x, s, FX.q, headP(N, 1.4), 0.5, 1.0); shot(x, headP(N, -0.8), V(-1, 0.2, 0.45), 7.6, 42, { push: 0.14, orb: -0.06 }); return s; });
  // 72 "mas o meu corpo sabia." — kitchen: a golden heartbeat glows around him; hand on his chest
  at(96.49, 'corpo', x => { const s = S.akitchen; sitAt(x, s, N, AK.chair); alive(N, x.t, 1, 1); pose15(N, 'chest', gestW(x.L, 0.1, 9), x.t, { face: false }); N.setFace({ eyes: 'closed', mouth: 'smile' }); const hb = Math.pow(Math.max(0, Math.sin(x.t * 7.5)), 6);
    glowAt(x, s, N.torso.getWorldPosition(V(0, 0, 0)).add(V(0, 1.2, -0.6)), 0.4 + 0.5 * hb, 6 + 1.5 * hb); shot(x, headP(N, -0.9), V(0.15, 0.1, 1), 7.4 - 0.25 * hb, 40, { push: 0.12, orb: 0.05 }); return s; });
  // 73 "O último lugar onde eu me senti seguro" — slow push on his face, gold motes drifting, eyes glistening
  at(97.77, 'ultimo', x => { const s = S.akitchen; warm(0.6); sitAt(x, s, N, AK.chair); alive(N, x.t, 1, 1); N.setFace({ eyes: 'sad', mouth: 'smile', tears: 1 }); goldCol(x, s, headP(N, -1.4), 0.5, { r: 2.2, h: 3.5, size: 0.18, speed: 0.15, n: 40 });
    shot(x, headP(N, -0.3), V(-0.25, 0.05, 1), 5.4, 40, { push: 0.12, orb: -0.05 }); return s; });
  // 74 "não era o sofá da minha avó." — the sofa again, draining of colour as the camera pulls away
  at(99.92, 'naoera', x => { const s = S.living; x.scene = s; grade.sat.value = mix(1.3, 0.5, sm(seg(x.L, 0.2, 1.4))); cool(0.6); camPath(x, V(-2.2, 3.6, 0.6), V(-2.2, 4.6, 5.8), V(-1.4, 2.4, -6.6), V(-1.4, 2.4, -6.6), 42); return s; });
  // 75 "Era aquele muro." — the WALL in golden sunlight, the bundle on its cap, light rays (bell)
  at(101.57, 'aquelemuro', x => { const s = S.yard; warm(1); bloom.strength = 0.4; const n = P.nap; s.add(n); n.set(0); n.position.copy(CK).add(V(0, 0.02, 0)); glowAt(x, s, CK.clone().add(V(0, 0.8, 0)), 0.75 + 0.1 * Math.sin(x.t * 3), 5, '#ffd870'); goldCol(x, s, CK.clone().add(V(0, -0.2, 0)), 0.8, { r: 1.2, h: 3, size: 0.2, speed: 0.25, n: 50 });
    shot(x, CK.clone().add(V(0, -0.6, 0)), V(-1, 0.05, 0.55), 9.0, 42, { push: 0.16, orb: 0.05 }); return s; });
  // 76 "Eu engoli o biscoito," — gulp: cookie in hand, he swallows hard
  at(102.61, 'engoli', x => { const s = S.akitchen; sitAt(x, s, N, AK.chair); alive(N, x.t, 1, 1); const ck = cookieHand(N, 0, 'R', 0, V(0, 0.05, 0)); handTo(N, 'R', N.torso.localToWorld(V(-0.4, 0.9, 0.9))); const g = Math.sin(cl(seg(x.L, 0.3, 0.7)) * Math.PI); N.head.rotation.x += 0.25 * g; N.setFace({ eyes: g > 0.3 ? 'squeeze' : 'normal', mouth: 'flat', sweat: 1 });
    shot(x, headP(N, -0.7), V(0.3, 0.08, 1), 6.0, 40, { push: 0.14, orb: 0.06 }); return s; });
  // 77 "respirei fundo" — eyes closed, a big breath (chest swells)
  at(103.98, 'respirei', x => { const s = S.akitchen; sitAt(x, s, N, AK.chair); alive(N, x.t, 1, 1); const b = sm(seg(x.L, 0.05, 0.6)); const m = N.torsoMesh; m.userData.s0 ||= m.scale.clone(); m.scale.set(m.userData.s0.x * (1 + 0.05 * b), m.userData.s0.y, m.userData.s0.z * (1 + 0.1 * b)); N.head.rotation.x -= 0.2 * b; N.setFace({ eyes: 'closed', mouth: 'o' });
    shot(x, headP(N, -0.5), V(-0.2, 0.06, 1), 5.4, 40, { push: 0.18, orb: -0.05 }); return s; });
  // 78 "e disse o que devia ter dito há anos:" — he turns on the chair toward Aurélio (who stands by the table), hand on chest
  at(104.76, 'disse', x => { const s = S.akitchen; sitAt(x, s, N, AK.chair); alive(N, x.t, 1, 1); N.torso.rotation.y += 0.35 * sm(seg(x.L, 0.1, 0.7)); lookTo(N, headP(AUR), sm(seg(x.L, 0.1, 0.6))); pose15(N, 'chest', gestW(x.L, 0.8, 9), x.t, { face: false }); N.setFace({ eyes: 'normal', mouth: 'smile', tears: 1 });
    put(x, s, AUR, 5.0, 0.4, -Math.PI / 2 - 0.2); alive(AUR, x.t, 1, 2); AUR.setFace({ eyes: 'normal', mouth: 'flat' }); lookTo(AUR, headP(N), 0.7); const pl = P.plate; s.add(pl); pl.position.set(1.0, SC.table + 0.02, 1.15);
    shot(x, headP(N, -1.0).lerp(headP(AUR, -1.2), 0.5), V(0.1, 0.25, 1), 14.0, 50, { push: 0.1, orb: 0.04 }); return s; });
  // 79 "Obrigado, seu Aurélio." — close: thank you, with a teary smile
  at(107.17, 'obrigado', x => { const s = S.akitchen; warm(0.6); sitAt(x, s, N, AK.chair); alive(N, x.t, 1, 1); N.torso.rotation.y += 0.35; lookTo(N, V(5.0, 5.6, 0.4), 0.8); pose15(N, 'chest', 1, x.t, { face: false }); talk(N, x.t, x.L < 0.9 ? 1 : 0); N.setFace({ eyes: 'happy', mouth: 'smile', tears: 1, blush: 0.5 });
    shot(x, headP(N, -0.4), V(0.7, 0.06, 1), 5.0, 40, { push: 0.14, orb: 0.05 }); return s; });
  // 80 "Ele virou de costas," — Aurélio turns his back and walks to the stove
  at(108.30, 'costas', x => { const s = S.akitchen; const L = x.L; put(x, s, AUR, 0, 0); AUR.allowObst = new Set(['fogao']); walkPath(AUR, L, 0.25, 1.4, [5.0, 0.4], [7.9, -4.6], { stride: 1.8 }); if (L < 0.25) { AUR.root.position.set(5.0, 0, 0.4); AUR.root.rotation.y = mix(-Math.PI / 2 - 0.2, Math.atan2(2.9, -5.0) - Math.PI * 2, sm(seg(L, 0.0, 0.25))); alive(AUR, x.t, 1, 2); } AUR.setFace({ eyes: 'squeeze', mouth: 'frown' });
    sitAt(x, s, N, AK.chair); alive(N, x.t, 1, 1); lookTo(N, headP(AUR), 0.7); N.setFace({ eyes: 'normal', mouth: 'smile', tears: 1 }); N.noFrame = true; camPath(x, V(-3.6, 6.0, 6.8), V(-3.0, 6.2, 5.4), headP(AUR, -1.0), headP(AUR, -1.0), 44); return s; });
  // 81 "fingindo mexer a panela," — at the stove, stirring with the wooden spoon (over HIS shoulder)
  at(109.75, 'mexer', x => { const s = S.akitchen; put(x, s, AUR, 7.9, -5.0, -Math.PI / 2); AUR.allowObst = new Set(['fogao']); alive(AUR, x.t, 1, 2); const st = s.userData.stove; st.updateMatrixWorld(true); const pp = s.userData.pot.getWorldPosition(V(0, 0, 0)); const a = x.t * 4.5; const tip = pp.clone().add(V(0.3 * Math.cos(a), 0.9, 0.3 * Math.sin(a)));
    handTo(AUR, 'R', tip.clone().add(V(0, 1.0, 0.2))); const sp = P.spoon; s.add(sp); carry(sp, AUR, 'R', V(0, -1.2, 0)); sp.rotation.set(0.15, 0, 0); steam(x, s, pp.clone().add(V(0, 0.7, 0)), 0.8, 0.7); AUR.setFace({ eyes: 'squeeze', mouth: 'frown' });
    sitAt(x, s, N, AK.chair); alive(N, x.t, 1, 1); lookTo(N, headP(AUR), 0.8); N.setFace({ eyes: 'normal', mouth: 'smile', tears: 1 }); N.noFrame = true;
    camPath(x, V(-1.8, 5.6, 3.4), V(-1.2, 5.6, 2.6), headP(AUR, -1.4), headP(AUR, -1.2), 42); return s; });
  // 82 "mas eu vi os ombros dele tremendo." — close from the stove side: his shoulders shaking, a tear under the mustache
  at(111.12, 'ombros', x => { const s = S.akitchen; put(x, s, AUR, 7.9, -5.0, -Math.PI / 2); AUR.allowObst = new Set(['fogao']); alive(AUR, x.t, 1, 2); const pp = s.userData.pot.getWorldPosition(V(0, 0, 0)); handTo(AUR, 'R', pp.clone().add(V(0.2, 1.9, 0.2))); const sp = P.spoon; s.add(sp); carry(sp, AUR, 'R', V(0, -1.2, 0));
    const sh = 0.05 * Math.sin(x.t * 34) * sm(seg(x.L, 0.2, 0.5)); AUR.torso.rotation.z += sh; AUR.torso.position.y += Math.abs(sh) * 0.5; AUR.head.rotation.x += 0.08; AUR.setFace({ eyes: 'squeeze', mouth: 'wavy', tears: 1, cry: x.L > 0.8 ? 1 : 0 });
    camAt(x, V(3.0 + 0.3 * x.u, 6.0, -3.0 - 0.2 * x.u), headP(AUR, -0.7), 44); x.focus = 5.4; return s; });
  // 83 "Nesta cidade," — the town at golden hour
  at(112.98, 'cidade2', x => { const s = S.street; sunset(1); bloom.strength = 0.32; const ppl = [[A[0], -6.0, 26.4, Math.PI], [K[1], 5.0, 26.8, Math.PI + 0.4]]; ppl.forEach(([c, px, pz, ry], i) => { put(x, s, c, px, pz, ry); alive(c, x.t, 1, i); c.setFace({ eyes: 'happy', mouth: 'smile' }); c.noFrame = true; });
    camPath(x, V(4, 6.0, 16.0), V(2, 13.0, 16.0), V(40, 5.0, 16.0), V(40, 8.0, 16.0), 50); return s; });
  // 84 "a gente renasce no último lugar…" — golden yards: Aurélio leaves a cookie on the wall; HIM takes it; they both smile
  at(113.95, 'renasce2', x => { const s = S.yard; sunset(0.9); bloom.strength = 0.32; const L = x.L; put(x, s, AUR, 10.1, 4.6, -Math.PI / 2 + 0.5); alive(AUR, x.t, 1, 2); AUR.allowObst = new Set(['muro']); put(x, s, N, 7.0, 1.8, Math.PI / 2 - 0.7); alive(N, x.t, 1, 1); N.allowObst = new Set(['muro']);
    const n = P.nap; s.add(n); const give = sm(seg(L, 0.2, 0.9)), take = sm(seg(L, 1.2, 1.9)); n.set(0); handTo(AUR, 'R', CK.clone().add(V(0.2, 0.5, 0.4)), gestW(L, 0.1, 1.1)); if (L < 1.2) n.position.copy(CK).add(V(0, 0.02, 0.4)); else { handTo(N, 'L', CK.clone().add(V(-0.2, 0.45, -0.1)).lerp(N.torso.localToWorld(V(0.3, 0.9, 0.9)), take)); n.position.copy(palm(N, 'L')).add(V(0, -0.3, 0)); }
    lookTo(AUR, headP(N), 0.7); lookTo(N, headP(AUR), 0.7); AUR.setFace({ eyes: 'normal', mouth: L > 1.0 ? 'smile' : 'flat', blush: L > 1.4 ? 0.4 : 0 }); N.setFace({ eyes: 'happy', mouth: 'grin' }); hearts(x, s, V(8.75, 6.4, 3.6), sm(seg(L, 1.6, 2.1)), 1.2);
    camAt(x, V(8.0 + 0.2 * x.u, 7.2, 13.6 - 0.8 * x.u), V(8.6, 4.6, 3.2), 50); return s; });
  // 85 "onde se sentiu seguro." — close: HIM hugging the bundle to his chest, golden light
  at(116.39, 'seguro2', x => { const s = S.yard; sunset(0.9); put(x, s, N, 6.4, 2.4, -Math.PI / 2 + 0.5); alive(N, x.t, 1, 1); N.allowObst = new Set(['muro']); N.root.updateMatrixWorld(true); const ch = N.torso.localToWorld(V(0, 0.9, 0.85)); const n = P.nap; s.add(n); n.set(0); n.position.copy(ch).add(V(0, -0.3, 0));
    handTo(N, 'R', ch.clone().add(V(-0.3, 0, 0.1))); handTo(N, 'L', ch.clone().add(V(0.3, 0, 0.1))); N.setFace({ eyes: 'closed', mouth: 'smile', blush: 0.5 }); goldCol(x, s, headP(N, -1.2), 0.5, { r: 1.6, h: 3, size: 0.16, speed: 0.2, n: 40 });
    shot(x, headP(N, -0.6), front(N, 0, 0.08), 5.2, 40, { push: 0.15, orb: 0.06 }); return s; });
  // 86 "Eu só não sabia" — he looks at the camera and shrugs with a smile
  at(117.12, 'naosabia', x => { const s = S.yard; sunset(0.9); put(x, s, N, 5.0, 2.4, -0.9); alive(N, x.t, 1, 1); pose15(N, 'shrug', gestW(x.L, 0.05, 9), x.t, { face: false }); N.setFace({ eyes: 'happy', mouth: 'smirk' }); lookTo(N, camera.position, 0.8);
    shot(x, headP(N, -0.9), V(0.25, 0.08, 1), 7.4, 42, { push: 0.15, orb: 0.05 }); return s; });
  // 87 "que ele morava na casa do lado." — the street: HIM in front of his blue house points to the purple house next door; Aurélio at his door gives a tiny wave
  at(117.84, 'casadolado', x => { const s = S.street; sunset(0.9); bloom.strength = 0.32; put(x, s, N, 6.0, 6.8, 0.25); alive(N, x.t, 1, 1); pose15(N, 'pointL', gestW(x.L, 0.05, 1.3), x.t, { face: false }); if (x.L > 1.2) pose15(N, 'waveR', gestW(x.L, 1.2, 9), x.t); N.setFace({ eyes: 'happy', mouth: 'grin' }); lookTo(N, camera.position, 0.6);
    put(x, s, AUR, 14.3, 2.8, -0.35); alive(AUR, x.t, 1, 2); pose15(AUR, 'waveR', gestW(x.L, 0.6, 9) * 0.8, x.t, { face: false }); AUR.setFace({ eyes: 'happy', mouth: 'smile', blush: 0.4 }); lookTo(AUR, headP(N), 0.5);
    camPath(x, V(10.4, 6.4, 24.0), V(10.6, 7.4, 26.2), V(9.4, 4.2, 4.8), V(9.4, 4.6, 4.6), 52); return s; });
  const DUR = 119.70; return { SHOTS: SH, DUR }; }
