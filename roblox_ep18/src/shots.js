// EP18 "O galo" — shots. Each shot illustrates its phrase literally; cut ~1 frame before the word onset.
import * as THREE from 'three';
import { walkPath, alive, gestW, eio, eo, sm, seg, mix, cl, startle, talk, sit15, reach, springE, wave } from './act.js';
import { pose15, POSE15 } from './poses15.js';
import { SC } from './kit.js';
import { PL, PT, YD, SUN, QT, WD } from './sets18.js';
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
export function makeShots(ctx) { const { C, S, P, B, T, EYES, FX, camera, grade, bloom, bokeh, sparkTex } = ctx; const SHOTS_ = []; let NI = 0; const at = (t, name, fn, o = {}) => SHOTS_.push({ t, name, fn, i: NI++, ...o });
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
  const lap = (c, w = 1, f = 0.62) => { c.root.updateMatrixWorld(true); for (const [A_, Lg] of [[c.armR, c.legR], [c.armL, c.legL]]) { const a = Lg.piv.getWorldPosition(V(0, 0, 0)), k = Lg.knee.getWorldPosition(V(0, 0, 0)); reach(c, A_, a.lerp(k, f).add(V(0, 0.42 * c.root.scale.y, 0)), w); } };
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
  const flashback = () => { tint(1.1, 0.96, 0.78); grade.vig.value = 0.95; grade.sat.value = 1.45; };
  const sitAt = (x, s, c, st, w = 1) => { put(x, s, c, st.x, st.z, st.ry, 0); sit15(c, SC.seat, w); c.allowObst = new Set(['cadeira', 'mesa', 'sofá']); lap(c, w); return c; };
  const front = (c, off = 0, y = 0.1) => V(Math.sin(c.root.rotation.y + off), y, Math.cos(c.root.rotation.y + off));
  const nod = (c, t, amp = 1, hz = 0.75) => { c.head.rotation.x += 0.1 * amp * (0.5 + 0.5 * Math.sin(t * hz * Math.PI * 2)); c.head.rotation.z += 0.03 * amp * Math.sin(t * hz * Math.PI); };
  const breathe = (c, t, hz = 0.25, amt = 1) => { const b = Math.sin(t * hz * Math.PI * 2); const m = c.torsoMesh; m.userData.s0 ||= m.scale.clone(); m.scale.set(m.userData.s0.x * (1 + 0.035 * b * amt), m.userData.s0.y, m.userData.s0.z * (1 + 0.07 * b * amt)); return b; };
  const steam = (x, s, p, amt = 1, size = 0.8) => { const g = FX.steam; s.add(g); g.position.copy(p); g.children.forEach((h, i) => { const ph = (h.userData.ph + x.t * 0.7) % 1; h.position.set(Math.sin(ph * 6 + i) * 0.3 + ph * 0.6, ph * 3.0, 0); h.scale.setScalar(size * (0.4 + 1.2 * ph)); h.material.opacity = 0.75 * amt * Math.sin(ph * Math.PI); h.material.color.set('#ffffff'); }); };
  const flash = (x, a, amt = 0.6, d = 0.25) => { grade.flash.value = Math.max(grade.flash.value, amt * (1 - seg(x.L, a, a + d)) * (x.L >= a ? 1 : 0)); };
  const mouthP = c => { c.root.updateMatrixWorld(true); return c.head.localToWorld(V(0, 0.45, 0.68)); };
  const handTo = (c, side, p, w = 1, o) => reach(c, c['arm' + side], p, w, o);
  // real-size cone gripped at mid-height in the fist (never above it); auto-checked vs every head/body (only the holder's hands/forearms allowed)
  const CONE_SC = 0.5; const holdCone = (x, cn, c, side = 'R', hold) => { cn.scale.setScalar(CONE_SC); c.root.updateMatrixWorld(true); cn.position.copy(palm(c, side)).add(V(0, -0.55 * CONE_SC, 0)); if (!x.blobs.some(b => b.obj === cn)) x.blobs.push({ obj: cn, center: () => cn.localToWorld(V(0, 1.25, 0)), r: 0.7 * CONE_SC, hold: hold || { [c.name]: side }, allowObst: new Set(['carrinho', 'sorvete', 'cart']) }); };
  const carry = (obj, c, side = 'R', off = V(0, 0, 0)) => { c.root.updateMatrixWorld(true); obj.position.copy(palm(c, side)).add(off); };
  const warm = (k = 1) => { tint(1 + 0.06 * k, 1 + 0.01 * k, 1 - 0.08 * k); };
  const cool = (k = 1) => { tint(1 - 0.06 * k, 1 - 0.01 * k, 1 + 0.07 * k); };
  const facing = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
  const teleport = (x, s, c, k, inv = false) => { const e = inv ? 1 - k : k; const sc0 = c.baseScale || 1; const sq = eio(cl(e)); c.root.scale.set(sc0 * (1 - 0.95 * sq), sc0 * (1 + 0.6 * sq), sc0 * (1 - 0.95 * sq)); c.root.rotation.y += (inv ? -1 : 1) * 14 * e * e;
    if (e > 0.98) c.root.visible = false; const col = FX.column; s.add(col); col.position.copy(c.root.position); col.cyl.material.opacity = 0.45 * Math.sin(Math.PI * cl(k)); col.cyl.scale.set(1 - 0.6 * e, 1, 1 - 0.6 * e);
    sparks(x, s, c.root.position.clone().add(V(0, 2.4, 0)), { r: 1.6, size: 0.35, col: '#8ae0ff', amt: Math.sin(Math.PI * cl(k)), up: 5, speed: 0.8 }); };
  const Zzz = (x, s, p, amt = 1) => { const g = FX.zzz; s.add(g); g.position.copy(p); g.children.forEach((z, i) => { const ph = (z.userData.ph + x.t * 0.4) % 1; z.position.set(0.5 * ph + 0.2 * Math.sin(ph * 6), ph * 1.6, 0); z.scale.setScalar((0.35 + 0.35 * ph)); z.material.opacity = amt * Math.sin(ph * Math.PI); }); };
  const ringFx = (x, s, p, k, rmax = 6, face = V(0, 0, 1)) => { const r = P.ring; s.add(r); r.position.copy(p); r.lookAt(p.clone().add(face)); r.scale.setScalar(Math.max(0.01, 0.5 + rmax * eo(k))); r.material.opacity = (1 - k) * (k > 0 ? 1 : 0); };
  const stream = (x, s, A, B, amt = 1, o = {}) => { const g = FX.gold; s.add(g); g.position.set(0, 0, 0); const mid = A.clone().lerp(B, 0.5).add(V(0, o.arc ?? 1.2, 0)); g.children.forEach(h => { const ph = (h.userData.ph + x.t * (o.speed || 0.7)) % 1;
      const p = A.clone().multiplyScalar((1 - ph) * (1 - ph)).add(mid.clone().multiplyScalar(2 * ph * (1 - ph))).add(B.clone().multiplyScalar(ph * ph)); const r = 0.35 * h.userData.r * Math.sin(ph * Math.PI); p.x += Math.cos(h.userData.a + x.t * 3) * r; p.y += Math.sin(h.userData.a + x.t * 3) * r; p.z += Math.sin(h.userData.a * 1.7 + x.t * 2) * r;
      h.position.copy(p); h.scale.setScalar(0.2 * (0.5 + 0.6 * Math.sin(ph * Math.PI))); h.material.opacity = amt * Math.sin(ph * Math.PI); }); };
  const glowAt = (x, s, p, amt = 1, sz = 2.4, col = '#ffd860') => { const g = FX.glow; s.add(g); g.position.copy(p); g.scale.setScalar(sz * (0.9 + 0.1 * Math.sin(x.t * 9))); g.material.opacity = amt; g.material.color.set(col); };
  const headShake = (c, T, amt = 1) => { c.head.rotation.y += 0.32 * amt * Math.sin(T * 8.5); };
  const bow = (c, w) => { c.torso.rotation.x += 0.62 * w; c.head.rotation.x += 0.22 * w; c.hip.position.y -= 0.05 * w; };
  // ======================= EP18 helpers =======================
  const W_ = S.world, WU = W_.userData, QTO = S.quarto;
  const N = C.N, AMI = C.AMI, MEN = C.MEN, VAL = C.VAL, BOM = C.BOM, DIR = C.DIR, PREF = C.PREF, BRU = C.BRU, K1 = C.K1, K2 = C.K2, K3 = C.K3, K4 = C.K4;
  const HEN = B.hen, CHK = B.chick, OWL = B.owl, GRI = B.grif, DRA = B.dra, ICE = B.ice, CER = B.cer;
  const sunAt = (p, k = 0) => { WU.sun.target.position.copy(p); WU.mood(k); };
  const nightAt = (p, k = 1, m = 0) => { sunAt(p, m); WU.night(k); };
  const wput = (x, c, px, pz, ry = 0, y = 0) => put(x, W_, c, px, pz, ry, y);
  const shake = (x, a, hz = 38) => { camera.position.x += a * Math.sin(x.t * hz) * 0.9; camera.position.y += a * Math.sin(x.t * hz * 1.3 + 1) * 0.9; };
  const confetti = (x, s, p, amt = 1, sz = 6, h = 8) => { const g = FX.conf; s.add(g); g.position.copy(p); g.children.forEach(l => { const ph = (l.userData.ph + x.t * 0.35) % 1; const r = sz * (0.2 + 0.8 * ((l.userData.a * 0.37) % 1)); l.position.set(Math.cos(l.userData.a) * r, h * (1 - ph), Math.sin(l.userData.a) * r); l.rotation.set(x.t * 3 + l.userData.a, x.t * 2, 0); l.material.opacity = amt; l.visible = amt > 0.02; }); };
  const turnTo = (c, p, w = 1) => { const t = Math.atan2(p.x - c.root.position.x, p.z - c.root.position.z); c.root.rotation.y = mix(c.root.rotation.y, t, w); };
  const hand = (c, side = 'R') => palm(c, side);
  const ex = (x, s, c, a, sz = 1.4) => bubble(x, s, FX.ex, headP(c, 1.2), a, sz);
  const qq = (x, s, c, a, sz = 1.4) => bubble(x, s, FX.q, headP(c, 1.2), a, sz);
  const faceShot = (x, c, dist, ang = 0, up = 0.05, fov = 42, o = {}) => shot(x, headP(c, -0.3), front(c, ang, up), dist, fov, o);
  const need = (x, p, name, o = {}) => { (x.need ||= []).push({ p, name, ...o }); };
  const needH = (x, c, o = {}) => need(x, () => headP(c, -0.25), c.name, { own: c.root, ...o });
  const needP = (x, obj, name, dy = 0, o = {}) => need(x, () => { obj.updateMatrixWorld(true); return obj.getWorldPosition(V(0, 0, 0)).add(V(0, dy, 0)); }, name, { noOcc: true, ...o });
  // ---- beasts: put one in the scene (registered for the beast QA: ground, people, obstacles, camera)
  const bput = (x, s, A, px, pz, ry = 0, o = {}) => { x.scene = s; s.add(A.root); A.root.position.set(px, o.y || 0, pz); A.root.rotation.y = ry; x.beasts.push({ A, gy: o.gy ?? (o.y || 0), air: o.air, allow: o.allow, allowObst: o.allowObst, tolUp: o.tolUp, tolDown: o.tolDown, camMin: o.camMin, settle: o.settle }); return A; };
  const bHead = A => { A.root.updateMatrixWorld(true); if (A.R?.bones?.head) return A.R.bones.head.getWorldPosition(V(0, 0, 0)).add(V(0, A.H * (A.key === 'chick' ? 0.08 : 0.05), 0)); if (A.key === 'dra') return A.S.find('Head').getWorldPosition(V(0, 0, 0)); if (A.key === 'ice') return A.S.find('Bone012').getWorldPosition(V(0, 0, 0)); if (A.key === 'cer') { const h = A.heads(); return h[0].add(h[1]).add(h[2]).multiplyScalar(1 / 3); } return A.root.position.clone(); };
  const needB = (x, A, name, o = {}) => need(x, () => bHead(A), name || A.key, { noOcc: true, ...o });
  const zzzB = (x, s, A, amt = 1, sc = 1) => { Zzz(x, s, bHead(A).add(V(0.5 * sc, 0.4 * sc, 0)), amt); FX.zzz.scale.setScalar(sc); };
  const bFace = (A, ang = 0, up = 0.1) => V(Math.sin(A.root.rotation.y + ang), up, Math.cos(A.root.rotation.y + ang));          // direction the beast faces (+ offset angle)
  const bShot = (x, A, dist, ang = 0, up = 0.1, fov = 42, o = {}) => shot(x, bHead(A).add(V(0, o.dy || 0, 0)), bFace(A, ang, up), dist, fov, o);
  // ---- the egg on the pedestal (o: wob 0..1, crack 0..1, open 0..1, glow 0..1)
  const EGG_Y = 2.42; const eggOn = (x, s, o = {}) => { const e = P.egg; s.add(e); const p = PL.egg; const wb = o.wob || 0; e.position.set(p.x, EGG_Y, p.z); e.rotation.set(0.12 * wb * Math.sin(x.t * 19), 0.3, 0.12 * wb * Math.sin(x.t * 23 + 1)); e.userData.crack(o.crack || 0); e.userData.open(o.open || 0);
    if (o.glow) { glowAt(x, s, V(p.x, EGG_Y + 0.9, p.z), o.glow * 0.8, 4.0, '#ffd860'); sparks(x, s, V(p.x, EGG_Y + 0.2, p.z), { r: 1.4, size: 0.22, amt: o.glow, up: 2.4, speed: 0.5 }); } return e; };
  // ---- the calendar in the bedroom: front -> back (flip at a..a+0.35)
  const calShot = (x, fr, bk, a = 0.12, o = {}) => { const s = QTO; const cal = s.userData.cal; const k = eio(seg(x.L, a, a + 0.35)); cal.set(fr, bk, k); const P0 = QT.cal.clone().add(V(0, -0.1, 0.55));
    camPath(x, P0.clone().add(V(0.5, -0.2, 10.4)), P0.clone().add(V(-0.3, 0, 8.4)), P0.clone().add(V(0, -0.15, 0)), P0, 40, { punch: a + 0.3, pk: 0.08 }); if (o.dark) { tint(0.55, 0.62, 0.95); s.userData.warm.intensity = 8; } x.noBg = true; need(x, () => P0.clone(), 'calendario', { noOcc: true }); return s; };
  const DAY = (d, col) => ({ top: 'SEMANA', big: d, size: 120, band: col || '#e8283a' });
  // ---- ice mist (sneeze) from p along dir: k 0..1
  const mist = (x, s, p, dir, k, size = 1) => { const g = FX.mist; s.add(g); g.position.copy(p); g.children.forEach(h => { const ph = (h.userData.ph + k * 0.9) % 1; const d = 12 * size * eo(Math.min(1, k * 1.4)) * (0.3 + 0.7 * ph); const sp = 1.8 * size * ph;
      h.position.copy(dir).multiplyScalar(d).add(V(Math.cos(h.userData.a) * sp, Math.sin(h.userData.a * 1.3) * sp * 0.7, Math.sin(h.userData.a) * sp)); h.scale.setScalar(size * (0.8 + 2.4 * ph)); h.material.opacity = 0.85 * Math.sin(Math.PI * Math.min(1, k * 1.2)) * (1 - 0.5 * ph); h.visible = k > 0 && k < 1; }); };
  // ---- falling snow around a point (box w x h)
  const snow = (x, s, c, amt = 1, w = 30, h = 18) => { const g = FX.snow; s.add(g); g.position.copy(c); g.children.forEach(f => { const ph = (f.userData.ph + x.t * 0.12) % 1; f.position.set(Math.cos(f.userData.a) * w * 0.5 * f.userData.r + 0.6 * Math.sin(x.t + f.userData.a), h * (1 - ph), Math.sin(f.userData.a) * w * 0.5 * ((f.userData.r * 1.7) % 1)); f.scale.setScalar(0.22); f.material.opacity = amt * 0.9; }); };
  const breath = (x, s, c, amt = 1) => steam(x, s, mouthP(c).add(front(c, 0, 0).multiplyScalar(0.3)), amt * 0.6, 0.35);
  // ---- rings (golden crow / purple spell)
  const ringAt = (x, s, r, p, k, rmax, face = V(0, 0, 1), op = 1) => { s.add(r); r.position.copy(p); r.lookAt(p.clone().add(face)); r.scale.setScalar(Math.max(0.01, 0.4 + rmax * eo(k))); r.material.opacity = op * (1 - k) * (k > 0 ? 1 : 0); r.visible = k > 0 && k < 1; };
  // ---- witch on her cloud at p (sitting; facing ry). Returns the cloud
  const witchAt = (x, s, p, ry = 0, o = {}) => { const cl = P.cloud; s.add(cl); cl.position.copy(p); cl.rotation.y = ry; const bob = 0.25 * Math.sin(x.t * 1.6); cl.position.y += bob;
    put(x, s, BRU, p.x, p.z, ry, p.y + bob + cl.userData.seat - 1.2); sit15(BRU, 1.2, 1); BRU.root.position.y = p.y + bob + cl.userData.seat - 1.2; BRU.allowObst = new Set(['nuvem']); BRU.noFrame = !!o.noFrame; alive(BRU, x.t); cl.userData.light.intensity = o.light ?? 40; const fl = P.lamp2; fl.color.set('#d8b8ff'); fl.intensity = 45; fl.distance = 14; fl.position.copy(p).add(V(Math.sin(ry) * 3.5, 5.5, Math.cos(ry) * 3.5)); s.add(fl); return cl; };
  // hide the street tree(s) whose crown is within r of (px, pz) for this shot (restored by the world reset)
  const hideTree = (px, pz, r = 3) => { const v = V(0, 0, 0); W_.traverse(o => { if (!o.isMesh || o.geometry?.type !== 'IcosahedronGeometry' || !o.visible) return; const c = o.material.color; if (!(c.g > c.r && c.g > c.b)) return; o.getWorldPosition(v); if (Math.hypot(v.x - px, v.z - pz) > r || v.y > 14) return; const g = o.parent && o.parent !== W_ ? o.parent : o; if (g.visible) { g.visible = false; WU.hidden.push(g); } g.traverse(m => { if (m.isMesh && m.visible) { m.visible = false; WU.hidden.push(m); } }); }); };
  const hen = (x, s, px, pz, ry, o = {}, b = {}) => { if (o.walk) b = { tolDown: 0.22, ...b }; bput(x, s, HEN, px, pz, ry, b); HEN.pose({ t: x.t, ...o }); return HEN; };
  // ======================= PART 1 (0 – 27.7 s) =======================
  const FH = (() => { let h = null; return () => { if (h) return h; let best = 1e9; for (const hh of WU.houses) { const g = hh.group; const p = g.getWorldPosition(V(0, 0, 0)); const d = Math.hypot(p.x + 31, p.z + 140); if (d < best) { best = d; h = { g, p }; } } return h; }; })();
  // 0.00 "Nesta cidade," — HIM in the plaza opens his arms to us; the friend's DRAGON glides across the sky behind him
  at(0.0, 'abertura', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); wput(x, N, 1.0, 2.6, 1.45); alive(N, T_); const g = gestW(x.L, 0.12, 9, 0.35); pose15(N, 'armsOpen', g, T_); N.setFace(g > 0.3 ? { eyes: 'happy', mouth: 'grin' } : { eyes: 'normal', mouth: 'smile' }); lookTo(N, camera.position, 0.7);
    bput(x, s, DRA, -32, mix(10, -12, x.u), Math.PI, { y: 19, air: true }); DRA.pose({ t: x.t, fly: true }); shot(x, headP(N, -1.0), front(N, 0.12, 0.1), 8.4, 50, { push: 0.12, orb: 0.06 }); needH(x, N); return s; });
  // 1.07 "toda criança choca um ovo" — a girl hugs a big spotted egg on the plaza pedestal, cheek on it, eyes closed (warming it); hearts
  at(1.07, 'choca', x => { const s = W_; const T_ = x.t; sunAt(PL.egg); if (WU.balloons.visible) { WU.balloons.visible = false; WU.hidden.push(WU.balloons); } eggOn(x, s, { wob: 0.15 }); const c = put(x, s, K3, PL.egg.x, PL.egg.z - 1.95, 0); alive(c, T_); c.root.updateMatrixWorld(true);
    const ec = V(PL.egg.x, EGG_Y + 0.78, PL.egg.z); handTo(c, 'R', ec.clone().add(V(-0.62, 0, -0.05)), 1, { out: 1.2 }); handTo(c, 'L', ec.clone().add(V(0.62, 0, -0.05)), 1, { out: 1.2 }); c.head.rotation.z += 0.22; c.head.rotation.x += 0.12; c.torso.rotation.x += 0.1; c.setFace({ eyes: 'happy', mouth: 'smile', blush: 0.8 });
    c.allowObst = new Set(['pedestal']); hearts(x, s, ec.clone().add(V(0, 1.6, 0)), 0.9, 1.0); camPath(x, V(10.4, 4.6, 6.2), V(9.9, 4.4, 4.9), V(9, 3.9, -2.2), V(9, 3.8, -2.4), 40, { punch: 0.66, pk: 0.06 }); needH(x, c); needP(x, P.egg, 'ovo', 0.8); return s; });
  // 2.64 "no aniversário de dez anos." — pátio picnic table: a cake with a golden "10" on top; a boy blows the candle, two friends clap
  at(2.64, 'aniversario', x => { const s = W_; const T_ = x.t; sunAt(PT.t1); const tz = PT.t1.z; const ck = P.cake; s.add(ck); ck.position.set(PT.t1.x, 2.5, tz); ck.tick(T_); const tn = P.ten; s.add(tn); tn.position.set(PT.t1.x, 2.5 + 1.62, tz); tn.rotation.set(0, 0.05 * Math.sin(T_ * 2), 0);
    const b = put(x, s, K2, PT.t1.x - 0.2, tz - 3.6, 0); alive(b, T_); const bl = seg(x.L, 0.7, 1.4); b.setFace(bl > 0 && bl < 1 ? { eyes: 'closed', mouth: 'o' } : { eyes: 'happy', mouth: 'grin' }); b.torso.rotation.x += 0.22 * Math.sin(Math.PI * bl);
    const k1 = put(x, s, K1, PT.t1.x - 4.6, tz - 3.4, 0.35); alive(k1, T_ + 1); pose15(k1, 'clap', 1, T_); k1.setFace({ eyes: 'happy', mouth: 'grin' }); const k4 = put(x, s, K4, PT.t1.x + 4.4, tz - 3.4, -0.35); alive(k4, T_ + 2); pose15(k4, 'cheer', gestW(x.L, 0.3, 9, 0.35), T_); k4.setFace({ eyes: 'happy', mouth: 'laugh' }); k1.noFrame = k4.noFrame = true;
    ck.flame.visible = bl < 0.6; if (bl > 0.6) steam(x, s, V(PT.t1.x, 4.4, tz), 1 - seg(x.L, 1.15, 1.5), 0.3); confetti(x, s, V(PT.t1.x, 2.5, tz - 1), 0.9, 7, 9);
    camPath(x, V(PT.t1.x + 1.6, 5.0, tz + 8.6), V(PT.t1.x + 0.8, 4.6, tz + 6.0), V(PT.t1.x, 4.0, tz - 1.2), V(PT.t1.x, 4.1, tz - 1.0), 42); needH(x, b); needP(x, tn, 'dez'); return s; });
  // 4.14 "E o bicho que nasce" — the egg glows gold, trembles, first crack lines
  at(4.14, 'nasce', x => { const s = W_; sunAt(PL.egg); eggOn(x, s, { wob: 0.5, crack: 0.3 * seg(x.L, 0.3, 1.0), glow: 0.4 + 0.6 * seg(x.L, 0, 0.6) }); camPath(x, V(13.4, 3.2, 1.2), V(12.2, 3.4, 0.2), V(9, 3.3, -2), V(9, 3.4, -2), 40); x.focus = 4.5; needP(x, P.egg, 'ovo', 0.8); return s; });
  // 5.19 "mostra quem você é." — HIM points straight at us (punch-in on "você")
  at(5.19, 'quemvoce', x => { const s = W_; const T_ = x.t; sunAt(V(3, 0, 3)); wput(x, N, 2.6, 4.2, 0.95); alive(N, T_); pose15(N, 'pointAt', gestW(x.L, 0.55, 9, 0.3), T_); N.setFace(x.L > 0.6 ? { eyes: 'normal', mouth: 'grin', browUp: 0.6 } : { eyes: 'normal', mouth: 'smile' }); lookTo(N, camera.position, 0.8);
    faceShot(x, N, 7.4, 0.1, 0.05, 40, { push: 0.1, orb: 0.05, punch: 0.88, pk: 0.22 }); needH(x, N); return s; });
  // 6.84 "O meu melhor amigo ganhou" — the friend in the avenue, both fists up, huge grin
  at(6.84, 'amigo', x => { const s = W_; const T_ = x.t; sunAt(V(-4, 0, 74)); wput(x, AMI, -4, 74, 0.2); alive(AMI, T_); const g = gestW(x.L, 0.18, 9, 0.35); pose15(AMI, 'armsOpen', g, T_); AMI.hip.position.y += 0.2 * Math.abs(Math.sin(T_ * 7)) * g; AMI.setFace({ eyes: 'happy', mouth: 'mega', grin: 1 }); lookTo(AMI, camera.position, 0.6);
    faceShot(x, AMI, 9.5, -0.2, 0.05, 42, { push: 0.12, orb: -0.06 }); needH(x, AMI); return s; });
  // 7.72 "um dragão." — low angle: behind the friend his DRAGON rears up and roars FIRE to the sky; he punches the air
  at(7.72, 'dragao', x => { const s = W_; const T_ = x.t; sunAt(V(-4, 0, 74)); wput(x, AMI, -4, 74, 0.2); alive(AMI, T_); pose15(AMI, 'fistUp', gestW(x.L, 0.35, 9, 0.3), T_); AMI.setFace({ eyes: 'happy', mouth: 'laugh' });
    bput(x, s, DRA, -2.6, 62.5, 0.1, { tolUp: 1.2, settle: true }); DRA.pose({ t: T_, roar: cl(0.18 + x.L / 1.4) }); camPath(x, V(-1.0, 2.4, 87.5), V(-1.4, 2.6, 86.2), V(-3.2, 7.6, 66), V(-3.2, 8.2, 66), 54, { punch: 0.55, pk: 0.1 }); shake(x, 0.05 * seg(x.L, 0.5, 0.6) * (1 - seg(x.L, 0.7, 1.08))); needH(x, AMI); needB(x, DRA, 'dra', { box: [-0.9, 0.9, -0.75, 0.9] }); return s; });
  // 8.80 "A menina da frente," — the girl across the street waves from her front door
  at(8.80, 'menina', x => { const s = W_; const T_ = x.t; sunAt(V(-24, 0, 70)); wput(x, MEN, -23.4, 70.5, Math.PI / 2 + 0.3); alive(MEN, T_); pose15(MEN, 'waveR', gestW(x.L, 0.2, 9, 0.3), T_); MEN.armR.lower.rotation.z += 0.0; MEN.head.rotation.z += 0.08 * Math.sin(T_ * 4);
    faceShot(x, MEN, 8.0, 0.15, 0.05, 42, { push: 0.12, orb: 0.06 }); needH(x, MEN); return s; });
  // 9.89 "um grifo." — her GRIFFIN beside her spreads its wings wide (unfold) and flaps once; she laughs
  at(9.89, 'grifo', x => { const s = W_; const T_ = x.t; sunAt(V(-24, 0, 70)); wput(x, MEN, -23.4, 70.9, Math.PI / 2 + 0.3); alive(MEN, T_); pose15(MEN, 'cheer', gestW(x.L, 0.4, 9, 0.3), T_); MEN.setFace({ eyes: 'happy', mouth: 'laugh' });
    bput(x, s, GRI, -23.0, 63.0, 1.25, { settle: true, gy: 0.05 }); const u = eio(seg(x.L, 0.05, 0.5)); GRI.pose({ t: T_, fold: 1 - u, flap: u * (1 - seg(x.L, 0.7, 0.88)), look: [0.3, -0.2] });
    camPath(x, V(-6.0, 3.8, 68.6), V(-7.0, 4.0, 68.2), V(-22.6, 4.6, 67.1), V(-22.8, 4.8, 67.0), 56); needH(x, MEN); needB(x, GRI); return s; });
  // 10.78 "E do meu ovo," — HIM in his bedroom hugging his own egg, hopeful
  at(10.78, 'meuovo', x => { const s = QTO; const T_ = x.t; put(x, s, N, 0.6, -1.5, -0.25); alive(N, T_); const e = P.egg; s.add(e); e.scale.setScalar(0.72); N.root.updateMatrixWorld(true); const ep = N.torso.localToWorld(V(0, 1.0, 1.25)); e.position.copy(ep).add(V(0, -0.52, 0)); e.rotation.set(0.05 * Math.sin(T_ * 9), 0.3, 0.06 * Math.sin(T_ * 7));
    const ec = ep.clone().add(V(0, 0.05, 0)); handTo(N, 'R', N.torso.localToWorld(V(-0.62, 1.1, 1.15)), 1, { out: 1.0 }); handTo(N, 'L', N.torso.localToWorld(V(0.62, 1.1, 1.15)), 1, { out: 1.0 }); N.head.rotation.x += 0.18; N.setFace({ eyes: 'happy', mouth: 'smile', blush: 0.5 });
    x.blobs.push({ obj: e, center: () => ec, r: 0.42, hold: { narrador: 'R' }, allow: new Set(['narrador']) }); faceShot(x, N, 6.6, 0.2, 0.0, 40, { push: 0.12, orb: 0.05 }); needH(x, N); return s; });
  // 11.86 "saiu uma galinha." — backyard: a plain white HEN pecks at his feet; he stares at it, blank face, "?" pops on "galinha"
  at(11.86, 'galinha', x => { const s = W_; const T_ = x.t; sunAt(YD.coop); wput(x, N, 51.2, -27.6, 0.25); alive(N, T_); N.head.rotation.x += 0.42; N.setFace(x.L > 0.75 ? { eyes: 'dot', mouth: 'flat', sweat: 1 } : { eyes: 'normal', mouth: 'smile' }); pose15(N, 'hips', gestW(x.L, 0.9, 9, 0.35) * 0.0, T_);
    const pk = Math.max(0, Math.sin(Math.PI * seg((x.L * 1.6) % 1, 0.2, 0.6))); hen(x, s, 52.4, -24.3, 2.6, { peck: pk, look: [0, 0.2 * (1 - pk)] }); qq(x, s, N, 0.75, 1.3);
    camPath(x, V(57.6, 3.4, -16.8), V(56.8, 3.5, -17.8), V(51.8, 2.6, -25.2), V(51.8, 2.8, -25.4), 50); needH(x, N); needB(x, HEN); return s; });
  // 13.54 "Aqui," — crane over the avenue: the griffin walks with the girl, the dragon glides above
  at(13.54, 'aqui', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 40)); const z0 = 34 + 1.8 * x.L; bput(x, s, GRI, 3.2, z0, 0, { settle: true }); GRI.pose({ t: T_, walk: 1, phase: T_ * 6, fold: 1 }); GRI.root.position.z = z0; wput(x, MEN, -1.6, z0 - 0.4, 0); walkPath(MEN, x.L, 0, 2, [-1.6, z0 - 0.4], [-1.6, z0 + 3.2], { linear: true }); alive(MEN, T_);
    bput(x, s, DRA, -6, 30 + 8 * x.u, 0.2, { y: 22, air: true }); DRA.pose({ t: T_, fly: true }); camPath(x, V(10, 12, 58), V(9, 10.5, 56.5), V(0, 6, 36), V(0, 7, 38), 50); needB(x, GRI); needH(x, MEN); return s; });
  // 14.16 "o bicho é a sua carteira de identidade." — HIM shows his ID card to us (his photo with the hen, "GALINHA"); the hen beside him; punch on "identidade"
  at(14.16, 'carteira', x => { const s = W_; const T_ = x.t; sunAt(V(4, 0, 6)); wput(x, N, 4.2, 6.2, 0.6); alive(N, T_); N.setFace({ eyes: 'happy', mouth: 'grin' }); const g = eio(seg(x.L, 0.0, 0.4));
    N.root.updateMatrixWorld(true); const cp = N.torso.localToWorld(V(-1.05, 1.25, 1.55)); handTo(N, 'R', cp.clone().add(V(0.3, -0.62, 0)), g, { out: 1.3 }); const cd = P.card; s.add(cd); cd.position.copy(cp); cd.lookAt(camera.position); cd.visible = g > 0.05; cd.scale.setScalar(0.3 + 0.7 * g);
    hen(x, s, 6.6, 5.3, 0.4, { look: [0.4, -0.1] }); x.blobs.push({ obj: cd, center: () => cd.position.clone(), r: 0.6, hold: { narrador: 'R' }, allow: new Set(['narrador']) });
    shot(x, cp.clone().lerp(headP(N, -0.4), 0.5), front(N, 0.15, 0.04), 7.4, 40, { push: 0.1, punch: 1.53, pk: 0.18 }); needH(x, N); need(x, () => cd.position.clone(), 'carteira', { noOcc: true }); return s; });
  // 16.50 "O bombeiro tem um dragão de gelo" — the firefighter, hands on hips, his ICE DRAGON behind him breathing frost
  at(16.50, 'bombeiro', x => { const s = W_; const T_ = x.t; sunAt(V(-10, 0, -132)); wput(x, BOM, -4.2, -127.5, 0.75); alive(BOM, T_); pose15(BOM, 'hips', gestW(x.L, 0.15, 9, 0.35), T_); BOM.setFace({ eyes: 'normal', mouth: 'grin' }); lookTo(BOM, camera.position, 0.5);
    bput(x, s, ICE, -9.5, -139.5, 0.25); ICE.pose({ t: T_, look: [0.2, 0] }); sparks(x, s, bHead(ICE), { r: 1.6, size: 0.25, col: '#bfefff', amt: 0.8, up: 1.4 });
    camPath(x, V(2.6, 3.6, -116.5), V(1.8, 3.9, -117.8), V(-6.4, 5.4, -133), V(-6.6, 5.6, -133.4), 52, { punch: 1.1, pk: 0.06 }); needH(x, BOM); needB(x, ICE); return s; });
  // 18.44 "que apaga incêndio" — a house on fire; the firefighter points at it, the ice dragon turns its head to the flames
  at(18.44, 'incendio', x => { const s = W_; const T_ = x.t; sunAt(V(-20, 0, -140)); const h = FH(); const fz = h.p.z; hideTree(-25, fz, 3); const f1 = P.fire; s.add(f1); f1.position.set(-29.6, 0.5, fz); f1.rotation.y = Math.PI / 2; f1.update(T_, 1); const f2 = P.fire2; s.add(f2); f2.position.set(-30.2, 12.5, fz); f2.rotation.y = Math.PI / 2; f2.update(T_ + 0.4, 1);
    camPath(x, V(-17.0, 3.2, fz + 12.5), V(-18.5, 3.8, fz + 10.5), V(-30, 4.6, fz - 2.0), V(-30, 5.2, fz - 2.0), 50); need(x, () => V(-29.6, 3, fz), 'fogo', { noOcc: true }); need(x, () => V(-29.6, 4, fz), 'fogo', { noOcc: true }); return s; });
  // 19.18 "com um espirro." — the ice dragon SNEEZES (wind-up, ACHOO on "espirro"): a blast of frost mist puts the fire out; icicles grow on the house
  at(19.18, 'espirro', x => { const s = W_; const T_ = x.t; sunAt(V(-20, 0, -140)); const h = FH(); const fz = h.p.z; const sn = seg(x.L, -0.05, 0.94); bput(x, s, ICE, -11, fz + 1, -1.57); ICE.pose({ t: T_, sneeze: sn, look: [0, 0] });
    hideTree(-25, fz, 3); const m = ICE.mouth(); const blast = seg(x.L, 0.38, 0.94); const out = 1 - eio(seg(x.L, 0.42, 0.8)); const f1 = P.fire; s.add(f1); f1.position.set(-29.6, 0.5, fz); f1.rotation.y = Math.PI / 2; f1.update(T_, out); const f2 = P.fire2; s.add(f2); f2.position.set(-30.2, 12.5, fz); f2.rotation.y = Math.PI / 2; f2.update(T_ + 0.4, out);
    if (blast > 0) mist(x, s, m.p, V(-1, -0.12, 0.05).normalize(), blast, 2.0); const ic = P.ice; s.add(ic); ic.position.set(-29.3, 12.3, fz); ic.rotation.y = Math.PI / 2; ic.set(eio(seg(x.L, 0.5, 0.94))); flash(x, 0.4, 0.25, 0.2); shake(x, 0.05 * seg(x.L, 0.38, 0.45) * (1 - seg(x.L, 0.55, 0.8)));
    camPath(x, V(-1.0, 14.5, fz + 5.5), V(-2.5, 13.5, fz + 4.5), V(-29, 3.5, fz - 1), V(-29, 3.8, fz - 1), 54, { punch: 0.38, pk: 0.1 }); needB(x, ICE); need(x, () => V(-29.6, 5, fz), 'fogo', { noOcc: true }); return s; });
  // 20.12 "A diretora tem uma coruja gigante" — school pátio, low angle: the principal adjusts her glasses; the GIANT OWL behind her desk looms over her
  at(20.12, 'diretora', x => { const s = W_; const T_ = x.t; sunAt(PT.desk); wput(x, DIR, PT.desk.x - 2.2, PT.desk.z - 5.8, Math.PI - 0.25); alive(DIR, T_); pose15(DIR, 'chest', gestW(x.L, 0.2, 9, 0.35), T_); DIR.setFace({ eyes: 'normal', mouth: 'smirk' }); lookTo(DIR, camera.position, 0.5);
    bput(x, s, OWL, PT.desk.x + 0.6, PT.desk.z + 4.0, Math.PI, { allowObst: new Set(['mesa-coruja']) }); OWL.pose({ t: T_, look: [0, -0.35 + 0.1 * Math.sin(T_)], tilt: 0.15 * Math.sin(T_ * 0.9) }); camPath(x, V(PT.desk.x - 1.6, 1.5, PT.desk.z - 13.2), V(PT.desk.x - 1.2, 1.7, PT.desk.z - 11.8), V(PT.desk.x - 0.6, 7.6, PT.desk.z), V(PT.desk.x - 0.6, 8.0, PT.desk.z), 60, { punch: 1.38, pk: 0.08 });
    needH(x, DIR); needB(x, OWL); return s; });
  // 22.12 "que corrige as provas." — over the desk: the owl leans in and writes; red checkmarks and a big "10" appear on the exams one after another
  at(22.12, 'provas', x => { const s = W_; const T_ = x.t; sunAt(PT.desk); bput(x, s, OWL, PT.desk.x + 0.6, PT.desk.z + 4.0, Math.PI, { allowObst: new Set(['mesa-coruja']) }); OWL.pose({ t: T_, lean: 0.2, look: [0.15, 0.45], write: 1, armR: [0.3, 0.9], arm: [0.1, 0.2] });
    P.exams.slice(0, 4).forEach((e, i) => { s.add(e); e.position.set(PT.desk.x - 2.6 + i * 1.6, 5.62, PT.desk.z - 1.4); e.rotation.set(0, 0.06 * (i - 1.5), 0); e.set(seg(x.L, i * 0.28, i * 0.28 + 0.4), ['10', '9', '10', '8'][i]); });
    camPath(x, V(PT.desk.x - 1.0, 9.6, PT.desk.z - 7.8), V(PT.desk.x - 0.6, 9.0, PT.desk.z - 6.6), V(PT.desk.x - 0.2, 5.6, PT.desk.z - 1.2), V(PT.desk.x + 0.2, 5.8, PT.desk.z - 0.6), 46); need(x, () => V(PT.desk.x, 5.7, PT.desk.z - 1.4), 'provas', { noOcc: true }); needB(x, OWL, 'owl', { box: [-0.9, 0.9, -0.75, 0.97] }); return s; });
  // 23.42 "E o valentão da escola" — school front: the bully, cap backwards, arms crossed, smug; two kids step back
  at(23.42, 'valentao', x => { const s = W_; const T_ = x.t; sunAt(V(38, 0, 62)); wput(x, VAL, 37, 62, -1.25); alive(VAL, T_); pose15(VAL, 'crossArms', gestW(x.L, 0.15, 9, 0.35), T_); VAL.setFace({ eyes: 'smug', mouth: 'smirk' }); VAL.head.rotation.z += 0.12; lookTo(VAL, camera.position, 0.5);
    wput(x, K1, 34.6, 56.5, -0.6); alive(K1, T_); walkPath(K1, x.L, 0.2, 1.3, [34.6, 56.5], [33.9, 54.8], { face: false }); K1.setFace({ eyes: 'wide', mouth: 'o', sweat: 1 }); pose15(K1, 'scared', 0.8, T_, { face: false }); K1.noFrame = true;
    faceShot(x, VAL, 8.6, -0.1, 0.0, 42, { push: 0.12, orb: -0.05 }); needH(x, VAL); return s; });
  // 25.06 "tem um lobo de três cabeças" — the CERBERUS beside him: low angle, the three heads snap ("três")
  at(25.06, 'lobo', x => { const s = W_; const T_ = x.t; sunAt(V(38, 0, 62)); wput(x, VAL, 37, 62, -1.25); alive(VAL, T_); pose15(VAL, 'crossArms', 1, T_); VAL.setFace({ eyes: 'smug', mouth: 'grin' }); VAL.noFrame = true;
    bput(x, s, CER, 39.2, 67.6, -1.45); const bt = seg(x.L, 0.25, 1.4); CER.pose({ t: T_, bite: bt > 0 && bt < 1 ? bt : 0 }); camPath(x, V(25.5, 1.8, 66.2), V(26.5, 1.9, 66.0), V(38.4, 4.4, 67.2), V(38.4, 4.6, 67.2), 50, { punch: 0.5, pk: 0.1 }); needB(x, CER); return s; });
  // 26.56 "que só come brócolis." — the three heads munch broccoli out of a red bowl; the bully facepalms
  at(26.56, 'brocolis', x => { const s = W_; const T_ = x.t; sunAt(V(38, 0, 62)); bput(x, s, CER, 39.2, 67.6, -1.45); const bt = (x.L * 1.1) % 1; CER.pose({ t: T_, bite: bt }); const bw = P.bowl; s.add(bw); CER.root.updateMatrixWorld(true); const bp = CER.root.localToWorld(V(0, 0, 3.3)); bw.position.set(bp.x, 0, bp.z);
    bw.userData.items.forEach((b, i) => { b.visible = i > Math.floor(x.L * 2.5); }); 
    camPath(x, V(33.6, 4.4, 57.2), V(34.0, 4.0, 58.4), V(35.4, 2.4, 67.2), V(35.6, 2.5, 67.2), 48); needB(x, CER); need(x, () => bw.position.clone().add(V(0, 1, 0)), 'tigela', { noOcc: true }); return s; });
  // ======================= PART 2 (27.7 – 58.7 s) =======================
  // ceremony cameras live in the +x/-z quadrant of the pedestal (the crowd ring leaves that side open)
  const EG = PL.egg; const egP = (dx, dy, dz) => V(EG.x + dx, dy, EG.z + dz);
  const crowd = (x, s, mode = 'cheer', amt = 1) => { const c = WU.crowdPlaza; s.add(c); c.update(x.t, mode, amt); };
  // street where the animals fall asleep (avenue, z ~110)
  const ST = { dra: [-7.5, 101, 0.35], gri: [8.5, 107, -0.5], cer: [-7, 121, 0.7], owl: [8, 124, -0.35] };
  const sleepers = (x, s, k = 1, o = {}) => { const T_ = x.t; const [dx, dz, dr] = ST.dra; bput(x, s, DRA, dx, dz, dr, { tolUp: 0.3, settle: true }); DRA.pose({ t: T_, sleep: o.dra ?? k });
    const [gx, gz, gr] = ST.gri; bput(x, s, GRI, gx, gz, gr, { settle: true }); GRI.pose({ t: T_, sleep: o.gri ?? k }); const [cx, cz, cr] = ST.cer; bput(x, s, CER, cx, cz, cr, { settle: true }); CER.pose({ t: T_, sleep: o.cer ?? k });
    const [ox, oz, or] = ST.owl; bput(x, s, OWL, ox, oz, or, { settle: true }); OWL.pose({ t: T_, sleep: o.owl ?? k }); };
  const spellTint = (k = 1) => { tint(1 + 0.02 * k, 1 - 0.12 * k, 1 + 0.12 * k); grade.vig.value = 0.3 + 0.35 * k; };
  // 27.73 "No meu aniversário," — the plaza in party mode: balloons, confetti, the crowd cheering; HIM jumps beside his egg on the pedestal
  at(27.73, 'festa', x => { const s = W_; const T_ = x.t; sunAt(EG); crowd(x, s, 'cheer', 0.6); eggOn(x, s, { wob: 0.1 }); wput(x, N, EG.x + 2.9, EG.z - 1.9, 2.2); alive(N, T_); pose15(N, 'cheer', gestW(x.L, 0.15, 9, 0.35), T_); N.hip.position.y += 0.3 * Math.abs(Math.sin(T_ * 6)) * gestW(x.L, 0.15, 9, 0.35); N.setFace({ eyes: 'happy', mouth: 'mega', grin: 1 });
    confetti(x, s, egP(0, 0, 0), 1, 8, 10); camPath(x, egP(9.5, 4.2, -9.5), egP(8.0, 4.4, -8.0), egP(1.4, 4.2, -0.8), egP(1.4, 4.4, -0.8), 48); needH(x, N); needP(x, P.egg, 'ovo', 0.8); return s; });
  // 29.20 "a cidade inteira foi ver" — crane down over the whole plaza packed around the pedestal
  at(29.20, 'cidadeinteira', x => { const s = W_; sunAt(EG); crowd(x, s, 'pack'); eggOn(x, s, {}); wput(x, N, EG.x + 2.9, EG.z - 1.9, 2.2); alive(N, x.t); N.setFace({ eyes: 'happy', mouth: 'smile' }); N.noFrame = true;
    camPath(x, V(25, 31, -16), V(22, 23, -13), egP(-1, 0, 2), egP(0, 1.5, 1), 52); needP(x, P.egg, 'ovo', 0.8); return s; });
  // 30.61 "o meu ovo abrir." — HIM hands clasped next to the egg, which rocks gently
  at(30.61, 'abrir', x => { const s = W_; const T_ = x.t; sunAt(EG); crowd(x, s, 'pack'); eggOn(x, s, { wob: 0.35 }); wput(x, N, EG.x + 2.35, EG.z + 2.55, -2.4); alive(N, T_); pose15(N, 'promise', 0.0, T_); handTo(N, 'R', N.torso.localToWorld(V(-0.12, 1.0, 1.05)), 1); handTo(N, 'L', N.torso.localToWorld(V(0.12, 1.0, 1.05)), 1); N.setFace({ eyes: 'wide', mouth: 'smallo', browUp: 0.6 }); lookTo(N, egP(0, 3.2, 0), 0.8);
    camPath(x, egP(8.3, 4.2, -7.9), egP(7.3, 4.2, -6.9), egP(1.25, 3.8, 1.35), egP(1.25, 3.9, 1.35), 44); needH(x, N); needP(x, P.egg, 'ovo', 0.8); return s; });
  // 31.64 "Ele rachou," — close: a crack zig-zags across the shell (on "rachou"), a puff of shell dust
  at(31.64, 'rachou', x => { const s = W_; sunAt(EG); crowd(x, s, 'pack'); const k = eo(seg(x.L, 0.12, 0.5)); eggOn(x, s, { wob: 0.25 + 0.4 * (1 - seg(x.L, 0.15, 0.6)), crack: 0.15 + 0.6 * k }); puff(x, s, egP(0, 3.4, 0.4), seg(x.L, 0.15, 0.9), 0.5, { col: '#fff6e0', amt: 0.6 }); shake(x, 0.025 * seg(x.L, 0.15, 0.2) * (1 - seg(x.L, 0.3, 0.6)));
    camPath(x, egP(3.4, 3.4, -3.4), egP(2.6, 3.4, -2.6), egP(0, 3.2, 0), egP(0, 3.25, 0), 40, { punch: 0.15, pk: 0.12 }); x.focus = 3.6; needP(x, P.egg, 'ovo', 0.8); return s; });
  // 32.78 "tremeu" — the egg shakes hard; HIM and the friend lean in, eyes huge
  at(32.78, 'tremeu', x => { const s = W_; const T_ = x.t; sunAt(EG); crowd(x, s, 'pack'); eggOn(x, s, { wob: 1.0, crack: 0.8 }); wput(x, N, EG.x + 2.35, EG.z + 2.55, -2.4); alive(N, T_); N.torso.rotation.x += 0.18; N.setFace({ eyes: 'shock', mouth: 'o', sweat: 1 }); lookTo(N, egP(0, 3.2, 0), 0.8);
    wput(x, AMI, EG.x - 2.65, EG.z + 2.45, 2.3); alive(AMI, T_ + 1); AMI.torso.rotation.x += 0.15; AMI.setFace({ eyes: 'wide', mouth: 'o' }); lookTo(AMI, egP(0, 3.2, 0), 0.8); pose15(AMI, 'scared', 0.6, T_, { face: false });
    camPath(x, egP(9.6, 4.6, -8.8), egP(8.7, 4.5, -8.0), egP(0.9, 3.7, 1.0), egP(0.9, 3.7, 1.0), 46); shake(x, 0.02); needH(x, N); needH(x, AMI); needP(x, P.egg, 'ovo', 0.8); return s; });
  // 33.62 "e saiu uma bolinha de pena branca," — the top of the shell pops off; a fluffy white CHICK hops out and lands on the straw rim
  at(33.62, 'saiu', x => { const s = W_; const T_ = x.t; sunAt(EG); crowd(x, s, 'pack'); const op = eo(seg(x.L, 0.08, 0.5)); eggOn(x, s, { crack: 1, open: op, wob: 0.6 * (1 - seg(x.L, 0, 0.2)) });
    const hp = seg(x.L, 0.45, 1.05); const P0 = egP(0, EGG_Y + 0.05, 0), P1 = egP(0.74, 2.86, -0.74); const pos = P0.clone().lerp(P1, eio(hp)); pos.y += 1.5 * Math.sin(Math.PI * hp) - (1 - seg(x.L, 0.25, 0.45)) * 0.6 * (hp <= 0 ? 1 : 0);
    bput(x, s, CHK, pos.x, pos.z, 2.36, { y: pos.y, air: hp > 0 && hp < 1, gy: hp >= 1 ? 2.86 : EGG_Y, tolUp: 1.5, tolDown: 0.6, allowObst: new Set(['pedestal']) }); CHK.pose({ t: T_, squash: hp >= 1 ? 0.25 * (1 - seg(x.L, 1.05, 1.3)) : 0, flap: hp > 0 && hp < 1 ? 1 : 0.3, peep: x.L > 1.2 ? 1 : 0 });
    sparks(x, s, egP(0, 3.3, 0), { r: 1.4, size: 0.2, amt: 1 - seg(x.L, 0.3, 1.4), up: 2 }); camPath(x, egP(4.6, 3.6, -4.6), egP(3.8, 3.7, -3.8), egP(0.3, 3.3, -0.3), egP(0.45, 3.2, -0.45), 42, { punch: 0.65, pk: 0.1 }); x.focus = 4.6; needB(x, CHK, 'pintinho'); return s; });
  // 35.64 "piando." — close on the chick: tiny beak peeping, little hops, wings fluttering
  at(35.64, 'piando', x => { const s = W_; const T_ = x.t; sunAt(EG); crowd(x, s, 'pack'); eggOn(x, s, { crack: 1, open: 1 }); const P1 = egP(0.74, 2.86, -0.74); bput(x, s, CHK, P1.x, P1.z, 2.36 + 0.25 * Math.sin(T_ * 2), { y: 2.86, tolUp: 0.4, allowObst: new Set(['pedestal']) }); CHK.pose({ t: T_, peep: 1, hop: 0.5, flap: 0.6, tilt: 0.3 * Math.sin(T_ * 3) });
    camPath(x, egP(2.9, 3.5, -2.6), egP(2.4, 3.4, -2.2), egP(0.74, 3.2, -0.74), egP(0.74, 3.2, -0.74), 38); x.focus = 2.6; needB(x, CHK, 'pintinho'); return s; });
  // 36.46 "A escola inteira riu." — the bully cracks up pointing; the kids next to him laugh; the whole crowd bounces
  at(36.46, 'riu', x => { const s = W_; const T_ = x.t; sunAt(EG); hideTree(22, -17.4, 3.5); crowd(x, s, 'cheer', 0.5); eggOn(x, s, { crack: 1, open: 1 });
    wput(x, VAL, EG.x + 5.7, EG.z - 7.7, -2.6); alive(VAL, T_); pose15(VAL, 'pointAt', gestW(x.L, 0.1, 9, 0.3), T_); VAL.torso.rotation.x -= 0.15 * Math.abs(Math.sin(T_ * 8)); VAL.setFace({ eyes: 'closed', mouth: 'laugh' });
    wput(x, K2, EG.x + 3.4, EG.z - 2.4, -2.2); alive(K2, T_ + 1); pose15(K2, 'laugh', 1, T_); K2.setFace({ eyes: 'closed', mouth: 'laugh' }); wput(x, K4, EG.x + 6.4, EG.z - 3.0, -2.9); K4.noFrame = true; alive(K4, T_ + 2); pose15(K4, 'laugh', 1, T_ + 0.4); K4.setFace({ eyes: 'happy', mouth: 'laugh' });
    camPath(x, egP(12.3, 4.4, -14.7), egP(11.6, 4.5, -13.7), egP(4.9, 3.9, -6.2), egP(4.9, 4.0, -6.2), 50, { punch: 1.0, pk: 0.06 }); needH(x, VAL); needH(x, K2); return s; });
  // 38.05 "Virei o menino da galinha." — school front: HIM walks sadly toward us, the (now grown) white hen trotting behind him; kids point
  at(38.05, 'menino', x => { const s = W_; const T_ = x.t; sunAt(V(50, 0, 62)); wput(x, N, 53.5, 60.8, -Math.PI / 2); walkPath(N, x.L, 0, x.d, [53.5, 60.8], [48.8, 60.8], { linear: true }); alive(N, T_); N.head.rotation.x += 0.3; N.setFace({ eyes: 'sad', mouth: 'frown' });
    const hx = 54.7 - 4.0 * x.u; hen(x, s, hx, 58.9, -Math.PI / 2, { walk: 1, phase: T_ * 9 }); wput(x, K1, 45.2, 57.6, 1.1); alive(K1, T_); pose15(K1, 'pointAt', 1, T_); K1.setFace({ eyes: 'happy', mouth: 'laugh' }); wput(x, K3, 45.0, 67.4, 2.1); alive(K3, T_ + 1); pose15(K3, 'laugh', 1, T_); K3.setFace({ eyes: 'closed', mouth: 'laugh' }); K1.noFrame = K3.noFrame = true;
    shot(x, headP(N, -1.0).add(V(0, 0, -0.6)), V(-1, 0.08, -0.08), 10.5, 46, { push: 0.1, drift: 1.0 }); needH(x, N); needB(x, HEN); return s; });
  // 39.66 "Na segunda," — the bedroom calendar flips DOMINGO -> SEGUNDA
  at(39.66, 'segunda', x => calShot(x, DAY('DOMINGO', '#e8743a'), DAY('SEGUNDA', '#2a62d8'), 0.1));
  // 40.69 "ninguém sentou comigo no recreio." — pátio: HIM alone at a long picnic table, head down; the hen pecks by his feet; the other kids laugh together at the far table
  at(40.69, 'recreio', x => { const s = W_; const T_ = x.t; sunAt(PT.c); const t1 = PT.t1; put(x, s, N, t1.x, t1.z + 2.3, Math.PI); sit15(N, SC.seat, 1); N.allowObst = new Set(['banco', 'mesa']); N.root.updateMatrixWorld(true); handTo(N, 'R', N.torso.localToWorld(V(-0.4, 0.9, 1.3)), 1); handTo(N, 'L', N.torso.localToWorld(V(0.4, 0.9, 1.3)), 1); N.head.rotation.x += 0.35; alive(N, T_, 0.6); N.setFace({ eyes: 'sad', mouth: 'frown' });
    const pk = Math.max(0, Math.sin(Math.PI * seg((x.L * 1.3) % 1, 0.2, 0.6))); hen(x, s, t1.x + 3.8, t1.z + 4.2, 3.6, { peck: pk });
    const t2 = PT.t2; [[K1, -3.35], [K2, 0], [K4, 3.35]].forEach(([c, dx], i) => { put(x, s, c, t2.x + dx, t2.z - 2.3, 0); sit15(c, SC.seat, 1); c.allowObst = new Set(['banco', 'mesa']); lap(c, 1); alive(c, T_ + i); c.setFace({ eyes: 'happy', mouth: 'laugh' }); c.torso.rotation.x -= 0.08 * Math.abs(Math.sin(T_ * 7 + i)); c.noFrame = true; });
    camPath(x, V(t1.x - 2.2, 4.6, t1.z - 7.0), V(t1.x - 1.4, 4.4, t1.z - 5.6), V(t1.x + 1.2, 3.6, t1.z + 2.0), V(t1.x + 1.0, 3.6, t1.z + 2.2), 50); needH(x, N); return s; });
  // 42.76 "Na quarta," — calendar flips to QUARTA
  at(42.76, 'quarta', x => calShot(x, DAY('TERÇA', '#3ab04a'), DAY('QUARTA', '#8a3ad8'), 0.06));
  // 43.54 "uma bruxa apareceu no céu," — from the pátio, looking up past the school roof: the sky turns purple, a black cloud boils in with lightning — the WITCH on top
  at(43.54, 'bruxa', x => { const s = W_; const T_ = x.t; const k = eio(seg(x.L, 0, 0.7)); sunAt(PT.c, 0.2 * k); WU.night(0.35 * k); spellTint(k); const WP = V(60, 23, 12);
    const cl = witchAt(x, s, WP, -0.4); cl.scale.setScalar(0.2 + 0.8 * eo(seg(x.L, 0, 0.6))); BRU.root.scale.setScalar(BRU.baseScale * eo(seg(x.L, 0.25, 0.65))); BRU.noQA = x.L < 0.65; pose15(BRU, 'laugh', gestW(x.L, 0.6, 9, 0.3), T_); BRU.setFace({ eyes: 'smug', mouth: 'grin' });
    flash(x, 0.62, 0.35, 0.2); puff(x, s, WP.clone().add(V(0, 1, 0)), seg(x.L, 0, 0.8), 3.0, { col: '#3a2a4a', amt: 0.7 }); camPath(x, V(64.5, 11, 25.5), V(64, 12, 24.5), V(60.5, 22.5, 12.5), V(60.5, 23.5, 12.5), 50, { punch: 0.62, pk: 0.08 }); need(x, () => WP.clone().add(V(0, 2.5, 0)), 'bruxa', { noOcc: true }); return s; });
  // 45.22 "montada numa nuvem preta," — close: the witch sits on her black cloud, legs crossed, cackling; purple glow under the cloud
  at(45.22, 'nuvem', x => { const s = W_; const T_ = x.t; sunAt(PT.c, 0.2); WU.night(0.35); spellTint(1); const WP = V(60, 23, 12); witchAt(x, s, WP, -0.4); pose15(BRU, 'laugh', gestW(x.L, 0.2, 9, 0.35), T_); BRU.setFace({ eyes: 'closed', mouth: 'laugh' }); BRU.head.rotation.x -= 0.15 * Math.abs(Math.sin(T_ * 7));
    faceShot(x, BRU, 9.5, 0.35, -0.12, 44, { push: 0.1, orb: 0.06 }); needH(x, BRU); return s; });
  // 46.64 "e jogou um feitiço na cidade." — over her shoulder: she flings a purple bolt down onto the town; a purple shock ring spreads over the rooftops
  at(46.64, 'feitico', x => { const s = W_; const T_ = x.t; sunAt(V(20, 0, 20), 0.2); WU.night(0.35); spellTint(1); const WP = V(60, 23, 12); witchAt(x, s, WP, -1.9); const th = gestW(x.L, 0.15, 9, 0.25); pose15(BRU, 'throwB', th, T_); BRU.setFace({ eyes: 'angry', mouth: 'grin' });
    const hp = hand(BRU, 'R'); const TG = V(10, 1, 24); const k = seg(x.L, 0.35, 0.9); if (k > 0) stream(x, s, hp, hp.clone().lerp(TG, eio(k)), 1 - seg(x.L, 1.3, 1.8), { arc: 3, speed: 1.4 }); FX.gold.children.forEach(h => h.material.color.set('#d070ff'));
    const rk = seg(x.L, 0.85, 1.88); if (rk > 0) ringAt(x, s, P.ring2, TG.clone().add(V(0, 0.5, 0)), rk, 70, V(0, 1, 0), 0.9); flash(x, 0.85, 0.18, 0.2);
    faceShot(x, BRU, 11, 1.3, -0.1, 52, { push: 0.12, orb: 0.06 }); needH(x, BRU); return s; });
  // 48.52 "Todos os bichos" — the avenue: the dragon and the griffin look up as the purple ring sweeps over them
  at(48.52, 'bichos', x => { const s = W_; const T_ = x.t; hideTree(-25.4, 89, 3); sunAt(V(0, 0, 110), 0.2); WU.night(0.35); spellTint(1); sleepers(x, s, 0, { cer: 0, owl: 0 }); DRA.pose({ t: T_, look: [0, -0.5] }); GRI.pose({ t: T_, look: [0, -0.5], fold: 1 });
    ringAt(x, s, P.ring2, V(0, 9, 104), seg(x.L, 0, 0.95), 40, V(0, 1, 0), 0.9); camPath(x, V(-27, 9.5, 83), V(-25.5, 9.8, 85), V(0.5, 4, 105), V(0.5, 4.5, 106), 52); needB(x, DRA); needB(x, GRI); return s; });
  // 49.46 "caíram num sono profundo." — they collapse one after the other onto the street, Zzz
  at(49.46, 'caem', x => { const s = W_; hideTree(-25.4, 89, 3); sunAt(V(0, 0, 110), 0.2); WU.night(0.35); spellTint(1); sleepers(x, s, 0, { dra: eio(seg(x.L, 0.05, 0.8)), gri: eio(seg(x.L, 0.3, 1.05)), cer: 1, owl: 1 }); if (x.L > 0.9) zzzB(x, s, DRA, seg(x.L, 0.9, 1.3), 1.6);
    camPath(x, V(-26, 8.5, 84), V(-24.5, 7.8, 86), V(0.5, 2.6, 105), V(0.5, 2.2, 106), 52); needB(x, DRA); needB(x, GRI); return s; });
  // 51.12 "O dragão," / 51.98 "o grifo," / 52.90 "a coruja," / 53.80 "o lobo," — one close-up each, sound asleep (Zzz), slow push-in
  const sleepClose = (A, d, ang, up, fov = 44) => x => { const s = W_; sunAt(V(0, 0, 112), 0.2); WU.night(0.35); spellTint(1); sleepers(x, s, 1); zzzB(x, s, A, 1, A.key === 'owl' ? 2.4 : 1.4); bShot(x, A, d, ang, up, fov, { push: 0.14, orb: 0.05 }); needB(x, A); return s; };
  at(51.12, 'zdragao', sleepClose(DRA, 9.5, 0.5, 0.25));
  at(51.98, 'zgrifo', sleepClose(GRI, 7.5, -0.4, 0.25));
  at(52.90, 'zcoruja', sleepClose(OWL, 12, 0.3, 0.05, 46));
  at(53.80, 'zlobo', sleepClose(CER, 7.5, 0.4, 0.3));
  // 54.64 "todos dormindo no meio da rua." — high above the avenue: all four lie asleep in the middle of the street
  at(54.64, 'rua', x => { const s = W_; sunAt(V(0, 0, 112), 0.2); WU.night(0.35); spellTint(1); sleepers(x, s, 1); for (const A of [DRA, GRI]) zzzB(x, s, A, 0.9, 2.2);
    camPath(x, V(15, 46, 80), V(13, 42, 84), V(0, 0, 113), V(0, 0, 113.5), 54); needB(x, DRA); needB(x, OWL); needB(x, CER); needB(x, GRI); return s; });
  // 56.24 "Só a minha galinha continuou acordada." — low, at hen height: the white hen walks between the sleeping giants, looks around… then straight at us on "acordada"
  at(56.24, 'acordada', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 112), 0.2); WU.night(0.35); spellTint(1); sleepers(x, s, 1); const wk = 1 - seg(x.L, 1.2, 1.55); const hz = 104 + 2.2 * Math.min(x.L, 1.45); const lk = x.L > 1.6 ? [0.5, -0.1] : [0.6 * Math.sin(T_ * 2.2), 0];
    hen(x, s, 0.8, hz, 0.1 + 0.35 * eio(seg(x.L, 1.3, 1.7)), { walk: wk, phase: T_ * 9, look: lk, tilt: x.L > 1.7 ? 0.35 : 0 }); camPath(x, V(3.6, 1.6, 113.5), V(3.2, 1.5, 112.2), V(1.0, 1.6, 104), V(0.9, 1.7, 106.6), 46); bokeh.uniforms.aperture.value = 0.0015; needB(x, HEN); return s; });
  // ======================= PART 3 (58.7 – 90.3 s) =======================
  const dark = (p, k = 1) => { nightAt(p, k, 0); tint(1 - 0.08 * k, 1 - 0.04 * k, 1 + 0.1 * k); };                   // the sunless, cold town
  const cold = (k = 1) => { tint(0.86, 0.95, 1.14); grade.sat.value = 1.2; };
  const sunInView = (x, dist = 700, k = 1, col = '#fff4c8') => { const sd = WU.sunDisk; const d = camera.getWorldDirection(V(0, 0, 0)); sd.position.copy(camera.position).addScaledVector(d, dist); sd.lookAt(camera.position); sd.set(k, col); return sd; };
  const sunDir = (x, dir, dist = 800, k = 1, col) => { const sd = WU.sunDisk; sd.position.copy(camera.position).addScaledVector(dir.clone().normalize(), dist); sd.lookAt(camera.position); sd.set(k, col); return sd; };
  const HP = YD.post;            // hen standing on the fence post (top y 2.6), looking east (+x)
  // 58.68 "Na quinta," — calendar flips to QUINTA
  at(58.68, 'quinta', x => calShot(x, DAY('QUARTA', '#8a3ad8'), DAY('QUINTA', '#e8743a'), 0.08));
  // 59.60 "o feitiço apagou o sol." — looking up past the clock tower: a purple shadow slides over the sun and it goes OUT (on "apagou … sol")
  at(59.60, 'apagou', x => { const s = W_; const k = eio(seg(x.L, 0.62, 1.35)); sunAt(V(0, 0, 12), 0.1); WU.night(0.25 + 0.75 * k); tint(1, 1 - 0.1 * k, 1 + 0.1 * k);
    camPath(x, V(9, 3.2, 34), V(8.4, 3.4, 33), V(0, 26, 10), V(-0.4, 30, 8), 50); const sd = sunDir(x, V(-0.25, 0.62, -0.75), 700, 1 - k, k > 0.5 ? '#9a8aa8' : '#fff4c8'); const sh = P.cloud; s.add(sh); sh.scale.setScalar(26); sh.position.copy(sd.position).add(V(-260 + 260 * eio(seg(x.L, 0.1, 1.0)), 0, 20)); sh.userData.light.intensity = 0;
    need(x, () => V(0, 24, 12), 'torre', { noOcc: true }); x.noBg = true; return s; });
  // 61.28 "A cidade ficou no escuro e no frio." — night in the plaza, snow falling; HIM hugs himself and shivers, breath steaming; the dark town behind
  at(61.28, 'escuro', x => { const s = W_; const T_ = x.t; dark(V(3, 0, 4)); cold(); wput(x, N, 2.6, 4.6, 0.75); alive(N, T_); pose15(N, 'crossArms', 1, T_); N.root.position.x += 0.04 * Math.sin(T_ * 40); N.head.rotation.z += 0.03 * Math.sin(T_ * 33); N.setFace(x.L > 1.0 ? { eyes: 'squeeze', mouth: 'wavy', blush: 0.3 } : { eyes: 'wide', mouth: 'wavy' });
    breath(x, s, N, 0.5 + 0.5 * Math.sin(T_ * 3)); snow(x, s, V(3, 0, 5), 1, 26, 16); camPath(x, V(13.5, 7.0, 13.5), V(8.4, 4.8, 9.6), V(2.6, 4.4, 4.6), V(2.6, 4.6, 4.6), 46); needH(x, N); return s; });
  // 63.60 "E a bruxa gritou lá de cima:" — worm's-eye: the witch on her cloud high above the dark plaza, screaming down
  at(63.60, 'gritou', x => { const s = W_; const T_ = x.t; dark(V(0, 0, 0)); const WP = V(4, 26, 2); witchAt(x, s, WP, 0.9, { light: 60 }); pose15(BRU, 'handsHead', 0, T_); pose15(BRU, 'armsOpen', gestW(x.L, 0.65, 9, 0.3), T_); BRU.setFace({ eyes: 'angry', mouth: 'scream' }); BRU.torso.rotation.x += 0.3; BRU.head.rotation.x += 0.35;
    camPath(x, V(10, 1.6, 7), V(10.4, 1.8, 7.6), V(4.5, 27, 2.4), V(4.5, 27.4, 2.4), 54, { punch: 0.78, pk: 0.08 }); shake(x, 0.03 * seg(x.L, 0.78, 0.9) * (1 - seg(x.L, 1.2, 1.8))); needH(x, BRU, { noOcc: true }); x.noBg = true; return s; });
  // 65.48 "O feitiço só acaba" — close: she points down at us, a nasty grin, purple sparks around her finger
  at(65.48, 'acaba', x => { const s = W_; const T_ = x.t; dark(V(0, 0, 0)); const WP = V(4, 26, 2); witchAt(x, s, WP, 0.9, { light: 60 }); pose15(BRU, 'pointAt', gestW(x.L, 0.2, 9, 0.3), T_); BRU.setFace({ eyes: 'smug', mouth: 'grin' }); BRU.head.rotation.x += 0.25;
    sparks(x, s, hand(BRU, 'R'), { r: 0.7, size: 0.2, col: '#d070ff', amt: gestW(x.L, 0.2, 9, 0.3), up: 1.0 }); faceShot(x, BRU, 7.2, 0.25, -0.35, 44, { push: 0.14, orb: -0.05 }); needH(x, BRU); x.noBg = true; return s; });
  // 66.92 "quando alguém chamar o sol!" — HIM and his friend in the dark plaza look up at the dead grey sun in the black sky
  at(66.92, 'chamar', x => { const s = W_; const T_ = x.t; dark(V(3, 0, 3)); wput(x, N, 2.2, 4.4, 1.0); wput(x, AMI, 5.6, 1.4, 0.9); for (const [c, i] of [[N, 0], [AMI, 1]]) { alive(c, T_ + i); c.head.rotation.x -= 0.28; c.setFace({ eyes: 'wide', mouth: 'o', browUp: 0.8 }); } { const L = P.lamp2; L.color.set('#b8c8ff'); L.intensity = 30; L.distance = 14; L.position.set(7.5, 7.5, 7.5); s.add(L); }
    camPath(x, V(11.6, 3.6, 11.8), V(10.8, 3.8, 10.9), V(3.9, 5.0, 2.9), V(3.9, 5.4, 2.9), 54); sunDir(x, V(-0.75, 0.5, -0.55), 800, 0.18, '#6a6478'); needH(x, N); needH(x, AMI); return s; });
  // 68.64 "Os adultos tentaram de tudo." — the firefighter, the principal and the mayor in a worried huddle under a street lamp
  at(68.64, 'adultos', x => { const s = W_; const T_ = x.t; dark(V(-6, 0, 8)); wput(x, BOM, -9.5, 7.2, 0.9); wput(x, DIR, -5.2, 10.6, -0.1); wput(x, PREF, -2.4, 6.4, -0.95); [BOM, DIR, PREF].forEach((c, i) => alive(c, T_ + i));
    pose15(BOM, 'think', gestW(x.L, 0.1, 9, 0.35), T_); BOM.setFace({ eyes: 'tired', mouth: 'flat' }); pose15(DIR, 'shrug', gestW(x.L, 0.5, 9, 0.35), T_); DIR.setFace({ eyes: 'sad', mouth: 'frown' }); talk(PREF, T_); pose15(PREF, 'hips', 1, T_, { face: false }); PREF.setFace({ eyes: 'normal', mouth: 'flat', brow: -0.3 });
    const lp = P.lamp; lp.intensity = 60; lp.distance = 22; lp.position.set(-5.4, 10, 15); s.add(lp);
    camPath(x, V(-7.4, 5.0, 25.0), V(-7.1, 5.1, 23.4), V(-6.0, 4.2, 8.0), V(-6.0, 4.3, 8.0), 50); needH(x, BOM); needH(x, DIR); needH(x, PREF); return s; });
  // 70.64 "Fogos de artifício," — fireworks burst over the dark plaza; the crowd looks up
  at(70.64, 'fogos', x => { const s = W_; dark(V(0, 0, -4)); hideTree(22, -17.4, 3.5); hideTree(15, -22, 3); crowd(x, s, 'pack'); const fw = P.fw; s.add(fw); fw.position.set(-10, 0, -40); fw.rotation.y = 0.4; fw.update(x.L + 0.35, 1); grade.flash.value = 0.04 * Math.max(0, Math.sin(x.L * 9));
    camPath(x, egP(14, 3.2, -16), egP(13, 3.6, -15), V(-6, 30, -32), V(-6, 34, -34), 56); need(x, () => V(-10, 52, -40), 'fogos', { noOcc: true }); x.noBg = true; return s; });
  // 71.97 "holofotes." — three searchlights snap on and sweep the black sky
  at(71.97, 'holofotes', x => { const s = W_; dark(V(0, 0, 0)); WU.sls.forEach((sl, i) => { const on = seg(x.L, 0.04 + i * 0.12, 0.1 + i * 0.12); sl.on(on); sl.aim(0.75 + 0.12 * Math.sin(x.t * 1.4 + i), [-0.4, 0.5, 2.4][i] + 0.35 * Math.sin(x.t * 1.1 + i * 2)); });
    camPath(x, V(2, 2.6, -29), V(2.4, 2.8, -27.5), V(0, 18, 6), V(0, 22, 6), 58); if (x.L < 0.45) need(x, () => PL.sl[1].clone().add(V(0, 2, 0)), 'holofote', { noOcc: true, box: [-0.95, 0.95, -1.0, 0.98] }); x.noBg = true; return s; });
  // 72.96 "O prefeito fez até um discurso para o céu." — the mayor at his podium, arms wide, shouting at the sky into the mic; camera tilts up to the black sky on "céu"
  at(72.96, 'discurso', x => { const s = W_; const T_ = x.t; dark(PL.podium); const pz = PL.podium; wput(x, PREF, pz.x - 1.9, pz.z, Math.PI / 2); alive(PREF, T_); pose15(PREF, 'armsOpen', gestW(x.L, 0.3, 9, 0.35), T_); talk(PREF, T_); PREF.head.rotation.x -= 0.35; PREF.setFace({ eyes: 'wide', mouth: 'open', browUp: 0.6 }); PREF.allowObst = new Set(['podio']);
    WU.sls.forEach((sl, i) => { sl.on(1); sl.aim(0.8 + 0.1 * Math.sin(x.t + i), [-0.4, 0.5, 2.4][i]); }); const tl = eio(seg(x.L, 1.45, 2.25)); camPath(x, V(pz.x + 9.5, 3.4, pz.z - 4.2), V(pz.x + 8.2, 3.6, pz.z - 3.6), V(pz.x - 1.6, 5.2, pz.z), V(pz.x - 1.8, 5.6 + 9 * tl, pz.z), 50);
    if (tl < 0.12) needH(x, PREF); else PREF.noFrame = true; return s; });
  // 75.25 "Nada." — the dark plaza from above: the beams flicker out, the crowd hangs its head
  at(75.25, 'nada', x => { const s = W_; dark(V(0, 0, 0)); crowd(x, s, 'pack'); WU.sls.forEach((sl, i) => { sl.on(1 - seg(x.L, 0.05 + i * 0.1, 0.2 + i * 0.1)); sl.aim(0.8, [-0.4, 0.5, 2.4][i]); }); camPath(x, egP(12, 24, -16), egP(13, 26, -17.5), V(2, 0, 0), V(2, 0, 0), 50); need(x, () => egP(0, 2, 0), 'praca', { noOcc: true }); return s; });
  // 75.86 "E a minha galinha ficou o tempo todo" — the backyard at night: the hen on top of a fence post, perfectly still, facing east; HIM sitting on the grass watching her
  at(75.86, 'ficou', x => { const s = W_; const T_ = x.t; dark(HP); hen(x, s, HP.x, HP.z, Math.PI / 2, { still: true, look: [0, 0.05] }, { y: 2.6, allowObst: new Set(['cerca']) }); put(x, s, N, HP.x - 4.6, HP.z + 3.0, 2.1); sit15(N, 0.3, 1); N.root.updateMatrixWorld(true); handTo(N, 'R', N.torso.localToWorld(V(-0.5, 1.2, 1.4)), 1); handTo(N, 'L', N.torso.localToWorld(V(0.5, 1.2, 1.4)), 1); alive(N, T_, 0.5); N.setFace({ eyes: 'tired', mouth: 'flat' });
    const lp = P.lamp; lp.intensity = 30; lp.distance = 16; lp.position.set(HP.x - 6, 7, HP.z + 6); s.add(lp);
    camPath(x, V(HP.x - 2.6, 3.9, HP.z + 16.5), V(HP.x - 2.3, 3.7, HP.z + 14.6), V(HP.x - 2.15, 2.8, HP.z + 1), V(HP.x - 2.15, 2.9, HP.z + 0.8), 50); needH(x, N); needB(x, HEN); return s; });
  // 77.86 "olhando para o horizonte." — behind the hen: she stares at the dark horizon, the hill a black silhouette against the night sky
  at(77.86, 'horizonte', x => { const s = W_; dark(HP); hen(x, s, HP.x, HP.z, Math.PI / 2, { still: true, look: [0, 0.05] }, { y: 2.6, allowObst: new Set(['cerca']) }); camPath(x, V(HP.x - 4.6, 4.6, HP.z - 2.6), V(HP.x - 3.4, 4.2, HP.z - 1.8), V(HP.x + 30, 5.5, HP.z + 15), V(HP.x + 30, 5.5, HP.z + 15), 46);
    x.focus = 4.5; needB(x, HEN); return s; });
  // 79.04 "Ela sempre fazia isso." — FLASHBACK (warm): the same post on an ordinary morning, the hen watching the same spot while HIM yawns by the coop
  const dawnFB = (p) => { sunAt(p, 0.1); tint(1.04, 1.0, 0.96); grade.vig.value = 0.6; grade.sat.value = 1.35; };
  at(79.04, 'sempre', x => { const s = W_; const T_ = x.t; dawnFB(HP); hen(x, s, HP.x, HP.z, Math.PI / 2, { look: [0, 0.05], tilt: 0.1 * Math.sin(T_ * 1.3) }, { y: 2.6, allowObst: new Set(['cerca']) }); wput(x, N, HP.x - 3.8, HP.z - 3.4, 1.0); alive(N, T_); pose15(N, 'stretch', gestW(x.L, 0.2, 9, 0.4), T_, { face: false }); N.setFace({ eyes: 'closed', mouth: 'o' });
    camPath(x, V(HP.x - 15.5, 4.4, HP.z + 5.2), V(HP.x - 14.0, 4.4, HP.z + 4.8), V(HP.x - 1.9, 3.0, HP.z - 1.7), V(HP.x - 1.9, 3.1, HP.z - 1.7), 50); needH(x, N); needB(x, HEN); return s; });
  // 80.52 "Todo dia," — the calendar pages fly by, day after day
  at(80.52, 'tododia', x => { const D = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM', 'SEG']; const f = x.L / 0.17; const i = Math.min(D.length - 2, Math.floor(f)); const s = QTO; const cal = s.userData.cal; cal.set(DAY(D[i], ['#e8283a', '#2a62d8', '#3ab04a', '#8a3ad8', '#e8743a'][i % 5]), DAY(D[i + 1], ['#e8283a', '#2a62d8', '#3ab04a', '#8a3ad8', '#e8743a'][(i + 1) % 5]), eio(f - Math.floor(f)));
    const P0 = QT.cal.clone().add(V(0, -0.1, 0.55)); camPath(x, P0.clone().add(V(-0.6, -0.4, 9.8)), P0.clone().add(V(0.4, 0, 8.4)), P0, P0, 40); x.noBg = true; need(x, () => P0.clone(), 'calendario', { noOcc: true }); return s; });
  // 81.38 "às cinco e meia da manhã," — the alarm clock on the nightstand: 05:30 blinking, rattling; blue dawn light at the window
  at(81.38, 'cincoemeia', x => { const s = QTO; const a = P.alarm; s.add(a); a.position.copy(QT.clock).add(V(0.2, 0, 0.1)); a.rotation.set(0, 0.25 + 0.05 * Math.sin(x.t * 47), 0.03 * Math.sin(x.t * 53)); a.set('05:30', Math.sin(x.t * 9) > -0.3 ? 1 : 0.25); tint(0.85, 0.92, 1.12);
    const P0 = QT.clock.clone().add(V(0.2, 0.8, 0.1)); camPath(x, P0.clone().add(V(2.2, 1.2, 8.0)), P0.clone().add(V(1.4, 0.9, 6.0)), P0, P0, 40, { punch: 0.25, pk: 0.08 }); x.noBg = true; need(x, () => P0.clone(), 'despertador', { noOcc: true }); return s; });
  // 82.50 "ela acordava" — dawn (flashback warm): the hen steps out of the coop door and stretches a wing
  at(82.50, 'acordava', x => { const s = W_; const T_ = x.t; dawnFB(YD.coop); const c0 = YD.coop; const wk = seg(x.L, 0.0, 0.7); hen(x, s, c0.x + 1.9 + 2.0 * eio(wk), c0.z, Math.PI / 2, { walk: wk < 1 ? 1 : 0, phase: T_ * 9, wing: Math.sin(Math.PI * seg(x.L, 0.7, 1.15)), stretch: 0.5 * Math.sin(Math.PI * seg(x.L, 0.7, 1.15)) }, { allowObst: new Set(['galinheiro']) });
    camPath(x, V(c0.x + 9.5, 2.6, c0.z + 4.6), V(c0.x + 8.5, 2.5, c0.z + 4.0), V(c0.x + 2.6, 1.8, c0.z), V(c0.x + 3.2, 1.8, c0.z), 46); needB(x, HEN); return s; });
  // 83.67 "e ficava olhando para o mesmo lugar," — on the post again, the camera circles her; she never takes her eyes off the east
  at(83.67, 'mesmolugar', x => { const s = W_; dawnFB(HP); hen(x, s, HP.x, HP.z, Math.PI / 2, { still: true, look: [0, 0.05] }, { y: 2.6, allowObst: new Set(['cerca']) }); const a = -0.9 + 1.1 * eio(x.u); const R = 7.5;
    camAt(x, V(HP.x + Math.sin(a) * R * 0.6 + 2, 3.8, HP.z + Math.cos(a) * R), V(HP.x, 3.6, HP.z), 44); needB(x, HEN); return s; });
  // 85.67 "esperando." — her face in profile against the sky, a slow head tilt
  at(85.67, 'esperando', x => { const s = W_; const T_ = x.t; dawnFB(HP); hen(x, s, HP.x, HP.z, Math.PI / 2, { still: true, tilt: 0.3 * eio(seg(x.L, 0.2, 0.7)), look: [0, 0.05] }, { y: 2.6, allowObst: new Set(['cerca']) }); bShot(x, HEN, 3.2, -1.25, 0.02, 40, { push: 0.1, dy: -0.15 }); x.focus = 3.0; needB(x, HEN); return s; });
  // 86.46 "Ninguém nunca tinha ouvido ela cantar," — pátio: two kids lean in, a hand cupped behind the ear… the hen on the bench stays silent ("?")
  at(86.46, 'cantar', x => { const s = W_; const T_ = x.t; sunAt(PT.c); const t1 = PT.t1; hen(x, s, t1.x, t1.z + 2.3, Math.PI, { look: [0.3 * Math.sin(T_ * 1.5), 0] }, { y: SC.seat, allowObst: new Set(['banco']) });
    wput(x, K2, t1.x - 2.2, t1.z + 4.2, 2.3); wput(x, K4, t1.x + 2.2, t1.z + 4.3, -2.3); for (const [c, sd] of [[K2, 'L'], [K4, 'R']]) { alive(c, T_); c.torso.rotation.x += 0.25; c.root.updateMatrixWorld(true); handTo(c, sd, c.head.localToWorld(V(sd === 'L' ? 0.95 : -0.95, 0.7, -0.1)), gestW(x.L, 0.2, 9, 0.35)); c.setFace({ eyes: 'normal', mouth: 'smallo', browUp: 0.8 }); }
    qq(x, s, K2, 1.2, 1.2); camPath(x, V(t1.x + 1.0, 4.4, t1.z + 13.8), V(t1.x + 0.6, 4.2, t1.z + 12.4), V(t1.x, 2.8, t1.z + 3.2), V(t1.x, 2.9, t1.z + 3.2), 48); needH(x, K2); needH(x, K4); needB(x, HEN); return s; });
  // 88.66 "porque galinha não canta." — the friend shrugs and shakes his head; the hen pecks at the ground beside him
  at(88.66, 'naocanta', x => { const s = W_; const T_ = x.t; sunAt(PT.c); wput(x, AMI, PT.c.x - 1, PT.c.z + 5, Math.PI + 0.3); alive(AMI, T_); pose15(AMI, 'shrug', gestW(x.L, 0.15, 9, 0.35), T_); headShake(AMI, x.L, gestW(x.L, 0.6, 1.4, 0.2)); AMI.setFace({ eyes: 'closed', mouth: 'smile', browUp: 0.6 });
    faceShot(x, AMI, 8.5, 0.15, 0.0, 44, { push: 0.12, orb: -0.05 }); needH(x, AMI); return s; });
  // ======================= PART 4 (90.3 – 116.8 s) =======================
  // the hen on the NE corner of the school roof (top 19.2), looking EAST (+x) at the hill = the horizon where the sun rises
  const RF = V(70.5, 19.2, 49);
  // dawn mood: k 0 = sunless night, 1 = golden morning; sunlight comes from the east
  const dawn = (p, k, o = {}) => { sunAt(p, o.m ?? (1 - 0.45 * k)); WU.night(1 - k); WU.sun.position.copy(WU.sun.target.position).add(o.off || V(90, 22 + 50 * k, 14)); tint(mix(0.92, 1.08, k), mix(0.96, 0.99, k), mix(1.1, 0.92, k)); };
  const morning = (p, m = 0.45) => { sunAt(p, m); WU.sun.position.copy(WU.sun.target.position).add(V(35, 100, 20)); tint(1.06, 1.0, 0.94); };
  const henKey = (s, p, ry, k = 0) => { const L = P.lamp; L.color.set(k > 0.5 ? '#ffd8a0' : '#c8d4ff'); L.intensity = 28; L.distance = 12; L.position.copy(p).add(V(Math.sin(ry) * 3.5 - 1.5, 3.2, Math.cos(ry) * 3.5 + 1.0)); s.add(L); };
  const rooF = (x, s, o = {}, ry = Math.PI / 2, p = RF) => { henKey(s, p, ry, WU.nightK < 0.5 ? 1 : 0); return hen(x, s, p.x, p.z, ry, { still: true, ...o }, { y: p.y }); };
  const beakP = () => { HEN.root.updateMatrixWorld(true); return bHead(HEN).add(bFace(HEN, 0, 0).multiplyScalar(0.3)); };
  const GOLD = ['#ffd860', '#fff4c0'];
  const goldFx = () => FX.gold.children.forEach((h, i) => h.material.color.set(GOLD[i % 4 ? 0 : 1]));
  // 90.26 "Mas na sexta," — calendar flips to SEXTA (still dark)
  at(90.26, 'sexta', x => calShot(x, DAY('QUINTA', '#e8743a'), DAY('SEXTA', '#3ab04a'), 0.22, { dark: true }));
  // 91.35 "às cinco e meia," — the clock tower in the dark: hands at 5:30, the LED board blinks 05:30
  at(91.35, 'cincoemeia2', x => { const s = W_; dark(V(0, 0, 8)); WU.setClock(5, 30); WU.led('SEXTA', Math.sin(x.t * 7) > -0.4 ? '05:30' : '05 30', '#ffb020');
    camPath(x, V(3, 13, -4), V(2.2, 13.8, -1.5), V(0, 16.4, 9.6), V(0, 16.6, 9.6), 46, { punch: 0.22, pk: 0.08 }); need(x, () => V(0, 17.2, 9.6), 'relogio', { noOcc: true }); x.noBg = true; return s; });
  // 92.42 "ela subiu no telhado da escola," — the hen crouches in the pátio, flaps up in an arc and lands on the roof corner, then turns east
  at(92.42, 'subiu', x => { const s = W_; const T_ = x.t; dawn(RF, 0); const k = seg(x.L, 0.12, 1.3), kk = Math.min(1, k / 0.75); const P0 = V(73.5, 0, 39.5);
    const px = mix(P0.x, RF.x, eio(k)), pz = P0.z + 6.5 * eio(kk) + (RF.z - P0.z - 6.5) * seg(k, 0.75, 1), py = RF.y * eo(kk) + 2.6 * Math.sin(Math.PI * kk); const inAir = k > 0 && kk < 1;
    const ry = mix(-0.3, Math.PI / 2, eio(seg(x.L, 1.3, 1.7))); const cr = 0.8 * seg(x.L, 0, 0.1) * (1 - seg(x.L, 0.12, 0.2)) + 0.6 * Math.sin(Math.PI * seg(k, 0.73, 0.85));
    hen(x, s, px, pz, ry, { wing: inAir ? 0.55 + 0.45 * Math.sin(T_ * 32) : 0, crouch: cr, walk: k > 0.75 && k < 1 ? 1 : 0, phase: T_ * 10, look: [0, inAir ? 0.2 : 0] }, { y: py, gy: kk >= 1 ? RF.y : 0, air: inAir });
    henKey(s, V(px, py, pz), ry); const hp = V(px, py + 1.2, pz); camAt(x, V(78.5, 2.6, 33.5).lerp(V(78.0, 23.5, 37.0), eio(x.u)), hp, 50); needB(x, HEN); return s; });
  // 94.16 "estufou o peito" — on the roof edge, she puffs her chest out (overshoot), head high
  at(94.16, 'estufou', x => { const s = W_; dawn(RF, 0.03); const pf = springE(seg(x.L, 0.05, 0.6)); rooF(x, s, { puff: pf, look: [0, 0.18 * pf], tailUp: 0.4 * pf });
    bShot(x, HEN, 4.8, -0.6, -0.05, 42, { push: 0.14, orb: 0.06, dy: -0.45, punch: 0.78, pk: 0.12 }); needB(x, HEN); return s; });
  // 95.50 "e abriu o bico." — close on the head: the beak opens wide, a faint golden glow gathers in it
  at(95.50, 'bico', x => { const s = W_; dawn(RF, 0.05); const bk = eo(seg(x.L, 0.06, 0.32)); rooF(x, s, { puff: 1, beak: bk, look: [0, 0.25] });
    glowAt(x, s, beakP(), 0.25 * bk, 0.7); bShot(x, HEN, 2.8, -0.4, 0.05, 40, { push: 0.16, orb: -0.05 }); needB(x, HEN); return s; });
  // 96.52 "Ela não era galinha." — below in the pátio, HIM looks up: jaw drops on "não era", "!" pops
  at(96.52, 'naoera', x => { const s = W_; const T_ = x.t; dawn(V(74, 0, 36), 0.04); wput(x, N, 74, 36, 0); alive(N, T_); { const L = P.lamp2; L.color.set('#c8d4ff'); L.intensity = 30; L.distance = 12; L.position.set(74.5, 6.5, 40); s.add(L); } N.head.rotation.x -= 0.42; startle(N, x.L, 0.22, 0.8); pose15(N, 'armsOpen', 0.6 * gestW(x.L, 0.25, 9, 0.3), T_, { face: false });
    N.setFace(x.L < 0.22 ? { eyes: 'normal', mouth: 'smallo' } : { eyes: 'circle', mouth: 'o', browUp: 1 }); ex(x, s, N, 0.3, 1.3);
    faceShot(x, N, 6.4, 0.25, -0.32, 46, { push: 0.14, orb: 0.05 }); needH(x, N); x.noBg = true; return s; });
  // 97.98 "Era um galo." — low angle on the roof: the comb grows, the long tail feathers sweep out — golden ring + sparks on "galo"
  at(97.98, 'galo', x => { const s = W_; dawn(RF, 0.06); const rr = eio(seg(x.L, 0.3, 0.68)); rooF(x, s, { rooster: rr, puff: 1, look: [0, 0.2], tailUp: 0.5 });
    const c = bHead(HEN).add(V(0, -0.6, 0)); ringAt(x, s, P.ring, c, seg(x.L, 0.38, 0.8), 5, bFace(HEN, -0.55, 0)); sparks(x, s, c, { r: 1.6, size: 0.26, amt: Math.sin(Math.PI * seg(x.L, 0.3, 0.8)), up: 2.6 }); flash(x, 0.4, 0.05, 0.2);
    bShot(x, HEN, 6.0, -0.55, -0.32, 46, { push: 0.12, orb: 0.07, dy: -0.4, punch: 0.4, pk: 0.14 }); needB(x, HEN); x.noBg = true; return s; });
  // 98.80 "E o galo é o" — the rooster's proud profile against the night sky, camera rising
  at(98.80, 'ogalo', x => { const s = W_; dawn(RF, 0.08); rooF(x, s, { rooster: 1, puff: 0.6, look: [0, 0.12], tailUp: 0.3 }); bShot(x, HEN, 5.6, -1.25, -0.1, 42, { push: 0.12, rise: 1.2, dy: -0.35 }); needB(x, HEN); x.noBg = true; return s; });
  // 99.92 "único bicho do mundo" — aerial over the dark town: the only lit thing is the rooster on the school roof (gold glow); camera cranes up and around
  at(99.92, 'unico', x => { const s = W_; dawn(RF, 0.08); rooF(x, s, { rooster: 1, puff: 0.4, look: [0, 0.1] }); glowAt(x, s, bHead(HEN).add(V(0, -0.4, 0)), 0.9, 6); sleepers(x, s, 1);
    camPath(x, V(40, 34, 20), V(35, 44, 14), RF.clone().add(V(-4, -5, 8)), RF.clone().add(V(-3, -6, 9)), 50); needB(x, HEN); return s; });
  // 101.29 "que nasceu para chamar o sol." — profile: the rooster turns its head to the east; a thin gold line glows over the hill
  at(101.29, 'chamar2', x => { const s = W_; dawn(RF, 0.14); rooF(x, s, { rooster: 1, puff: 0.5, look: [0, 0.22 * eio(seg(x.L, 0.3, 0.9))], tilt: 0.12 * Math.sin(Math.PI * seg(x.L, 0.3, 1.0)) });
    camPath(x, V(RF.x + 0.6, 21.3, RF.z - 5.6), V(RF.x + 0.9, 21.2, RF.z - 4.6), RF.clone().add(V(0.9, 1.6, 0)), RF.clone().add(V(1.1, 1.7, 0)), 46); sunDir(x, V(1, 0.14, 0.05), 800, 0.5, '#ff9a4a'); needB(x, HEN); x.noBg = true; return s; });
  // 102.82 "Ele cantou." — THE CROW: neck stretched, beak wide, golden rings blast out; screen shake + soft flash
  at(102.82, 'cantou', x => { const s = W_; dawn(RF, 0.2); const cr = Math.sin(Math.PI * seg(x.L, 0.15, 0.92)); rooF(x, s, { rooster: 1, puff: 1, beak: cr, stretch: cr, look: [0, 0.45 * cr], wing: 0.35 * cr, tailUp: 0.6 });
    const bp = beakP(); for (let i = 0; i < 3; i++) { const r = i === 0 ? P.ring : i === 1 ? P.ring2 : P.ring; if (i === 1) continue; ringAt(x, s, r, bp, seg(x.L, 0.25 + i * 0.22, 0.75 + i * 0.22), 9, bFace(HEN, 0, 0.3)); }
    glowAt(x, s, bp, 0.8 * cr, 3); sparks(x, s, bp, { r: 2.2, size: 0.3, amt: cr, up: 3.5, speed: 0.8 }); flash(x, 0.25, 0.06, 0.3); shake(x, 0.045 * cr);
    bShot(x, HEN, 4.6, -0.75, -0.12, 46, { push: 0.1, dy: -0.25, punch: 0.22, pk: 0.16 }); needB(x, HEN); x.noBg = true; return s; });
  // 103.72 "O céu ficou laranja." — wide over the town: the night sky warms to orange from the east, the rooster tiny on the roof
  at(103.72, 'laranja', x => { const s = W_; const k = eio(seg(x.L, 0.15, 1.3)); dawn(RF, 0.2 + 0.6 * k, { m: 1 }); rooF(x, s, { rooster: 1, puff: 0.6, look: [0, 0.2] }); sunDir(x, V(1, 0.1, 0.08), 800, 0.3 * k, '#ff8a3a');
    camPath(x, V(20, 40, 30), V(24, 44, 32), V(110, 17, 52), V(110, 20, 52), 54); need(x, () => RF.clone().add(V(0, 1.4, 0)), 'galo', { noOcc: true }); return s; });
  // 105.26 "O sol nasceu." — behind the rooster: the sun climbs over the hill, its rays hit him
  at(105.26, 'solnasceu', x => { const s = W_; const k = eio(seg(x.L, 0.05, 0.85)); dawn(RF, 0.8 + 0.2 * k, { m: 1 - 0.3 * k }); rooF(x, s, { rooster: 1, puff: 0.5, look: [0, 0.25], tailUp: 0.3 });
    camPath(x, V(RF.x - 6.5, 21.6, RF.z + 0.3), V(RF.x - 5.4, 21.6, RF.z + 0.2), V(RF.x + 20, 22.6, RF.z), V(RF.x + 20, 24.2, RF.z), 48); sunDir(x, V(1, 0.15 + 0.17 * k, 0.03), 800, 1, '#fff0b0'); flash(x, 0.55, 0.04, 0.4); needB(x, HEN); x.noBg = true; return s; });
  // 106.20 "E um por um," — morning light over the avenue where the beasts still sleep; camera glides along them
  at(106.20, 'umporum', x => { const s = W_; morning(V(0, 0, 112), 0.55); sleepers(x, s, 1); for (const A of [DRA, GRI]) zzzB(x, s, A, 0.6 * (1 - x.u), 2.2);
    camPath(x, V(2, 15, 83), V(1, 14, 91), V(0.8, 2, 110), V(1.8, 2, 117), 60); needB(x, DRA); needB(x, GRI); return s; });
  // each wakes up in its own close: eyes open / head lifts, on its word
  const wake = (A, d, ang, up, fov = 44, o = {}) => x => { const s = W_; morning(V(0, 0, 112), 0.5); const wk = eio(seg(x.L, o.a ?? 0.08, (o.a ?? 0.08) + (o.dur ?? 0.55)));
    sleepers(x, s, 1, { [A.key === 'grif' ? 'gri' : A.key]: 1 - wk }); if (A === DRA) DRA.pose({ t: x.t, sleep: 1 - wk, look: [0, -0.3 * wk] }); if (A === GRI) GRI.pose({ t: x.t, sleep: 1 - wk, look: [0, -0.35 * wk], fold: 1 }); if (A === OWL) OWL.pose({ t: x.t, sleep: 1 - wk, look: [0, -0.2 * wk] });
    zzzB(x, s, A, 1 - seg(x.L, 0, 0.3), A.key === 'owl' ? 2.4 : 1.4); bShot(x, A, d, ang, up, fov, { push: 0.15, orb: 0.06, punch: o.punch, pk: 0.14 }); needB(x, A); return s; };
  at(107.38, 'wdragao', wake(DRA, 9.5, 0.45, 0.22));
  at(108.08, 'wgrifo', wake(GRI, 7.5, -0.4, 0.2));
  at(108.99, 'wcoruja', wake(OWL, 12, 0.3, 0.05, 46));
  at(109.80, 'wlobo', wake(CER, 7.5, 0.4, 0.28, 44, { a: 0.2, dur: 0.6, punch: 0.92 }));
  // 110.70 "os olhos." — the avenue: all four awake, heads raised toward the school roof in the east
  at(110.70, 'olhos', x => { const s = W_; morning(V(0, 0, 112), 0.5); sleepers(x, s, 0); DRA.pose({ t: x.t, look: [0, -0.35] }); GRI.pose({ t: x.t, look: [0, -0.4], fold: 1 }); OWL.pose({ t: x.t, look: [0, -0.25] }); CER.pose({ t: x.t, look: true });
    camPath(x, V(3, 34, 86), V(2.5, 32, 88.5), V(0.5, 1, 112), V(0.5, 1.5, 112), 58); needB(x, DRA); needB(x, OWL); needB(x, CER); return s; });
  // 111.50 "Do meu ovo," — callback: the empty broken shell on the nest, the morning sun on it
  at(111.50, 'meuovo2', x => { const s = W_; WU.balloons.visible = false; WU.hidden.push(WU.balloons); morning(EG, 0.5); eggOn(x, s, { crack: 1, open: 1 }); camPath(x, egP(5.2, 4.4, -5.6), egP(3.8, 4.0, -4.2), egP(0, 2.8, 0), egP(0, 2.7, 0), 42); needP(x, P.egg, 'ovo', 0.5); return s; });
  // 112.49 "saiu o bicho mais" — the rooster on the roof in full sun, chest out, the camera pushing in from below
  at(112.49, 'saiu2', x => { const s = W_; dawn(RF, 1, { m: 0.5 }); rooF(x, s, { rooster: 1, puff: 0.8, look: [0, 0.1], tilt: 0.15 * Math.sin(x.t * 2) }, Math.PI / 2 + 0.6); bShot(x, HEN, 6.2, 0.1, -0.3, 44, { push: 0.15, dy: -0.4 }); needB(x, HEN); x.noBg = true; return s; });
  // 113.65 "inútil da cidade." — the rooster crows proudly on the pátio picnic table, two kids cheer behind him, confetti
  at(113.65, 'inutil', x => { const s = W_; const T_ = x.t; const TB = PT.t1; dawn(V(TB.x, 0, TB.z), 1, { m: 0.5 }); const cr = Math.sin(Math.PI * seg(x.L, 0.25, 1.2)); hen(x, s, TB.x, TB.z, Math.PI, { rooster: 1, puff: 0.8, beak: cr, stretch: cr, look: [0, 0.3 * cr], wing: 0.25 * cr }, { y: 2.5, allowObst: new Set(['mesa']) }); henKey(s, V(TB.x, 2.5, TB.z), Math.PI, 1);
    const K = [[AMI, TB.x - 2.5, TB.z + 4.0, Math.PI + 0.2], [MEN, TB.x + 2.5, TB.z + 4.0, Math.PI - 0.2]]; K.forEach(([c, px, pz, ry], i) => { wput(x, c, px, pz, ry); alive(c, T_ + i); { const g = gestW(x.L, 0.05 + i * 0.12, 9, 0.35); c.root.updateMatrixWorld(true); handTo(c, 'R', c.torso.localToWorld(V(-2.0, 3.7 + 0.2 * Math.sin(T_ * 7 + i), 0.7)), g); handTo(c, 'L', c.torso.localToWorld(V(2.0, 3.7 + 0.2 * Math.sin(T_ * 7 + i + 1.5), 0.7)), g); c.head.rotation.x -= 0.12 * g; } c.hip.position.y += 0.3 * Math.abs(Math.sin(T_ * 6 + i * 1.7)) * gestW(x.L, 0.1, 9, 0.35); c.setFace({ eyes: 'happy', mouth: 'mega', grin: 1 }); needH(x, c); });
    confetti(x, s, V(TB.x, 0, TB.z + 2), 1, 7, 9); camPath(x, V(TB.x + 0.6, 5.4, TB.z - 10.6), V(TB.x + 0.4, 5.1, TB.z - 9.2), V(TB.x, 3.4, TB.z + 2), V(TB.x, 3.5, TB.z + 2), 50, { punch: 0.05, pk: 0.08 }); needB(x, HEN); return s; });
  // 115.06 "Foi ele que acordou o sol." — pátio at sunrise: the rooster on the picnic table crows, HIM beside him points at us, sun behind
  at(115.06, 'final', x => { const s = W_; const T_ = x.t; const HP = YD.post; dawn(HP, 1, { m: 0.45 }); const cr = Math.sin(Math.PI * seg(x.L, 0.7, 1.55));
    hen(x, s, HP.x, HP.z, -Math.PI / 2 + 0.2, { rooster: 1, puff: 0.7, beak: cr, stretch: cr, look: [0, 0.35 * cr], wing: 0.3 * cr }, { y: HP.y, allowObst: new Set(['cerca']) }); henKey(s, HP, -Math.PI / 2, 1);
    wput(x, N, HP.x - 2.4, HP.z - 3.1, -Math.PI / 2 + 0.3); alive(N, T_); pose15(N, 'pointAt', gestW(x.L, 0.25, 9, 0.35), T_); N.setFace(x.L < 0.7 ? { eyes: 'happy', mouth: 'grin' } : { eyes: 'happy', mouth: 'mega', grin: 1 });
    sunDir(x, V(1, 0.3, -0.25), 800, 1, '#fff0b0'); camPath(x, V(HP.x - 12.5, 3.4, HP.z - 1.8), V(HP.x - 10.8, 3.5, HP.z - 1.7), V(HP.x - 1.4, 4.2, HP.z - 1.6), V(HP.x - 1.4, 4.4, HP.z - 1.6), 46); needH(x, N); needB(x, HEN); return s; });
  const DUR = 116.77; return { SHOTS: SHOTS_, DUR }; }
