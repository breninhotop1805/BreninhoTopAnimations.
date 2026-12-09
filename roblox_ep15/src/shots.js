// EP15 "Nesta cidade, todo ano, um monstro atacava" — shots. Each shot illustrates its phrase literally; cut ~1 frame before the word onset.
import * as THREE from 'three';
import { walkPath, alive, gestW, eio, eo, sm, seg, mix, cl, startle, talk, sit15, reach, springE, wave } from './act.js';
import { pose15, POSE15 } from './poses15.js';
import { SC } from './kit.js';
import * as A from './anim15.js';
import { WD } from './sets15.js';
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
export function makeShots(ctx) { const { C, S, P, T, EYES, FX, camera, grade, bloom, bokeh, sparkTex } = ctx; const SHOTS_ = []; let NI = 0; const at = (t, name, fn, o = {}) => SHOTS_.push({ t, name, fn, i: NI++, ...o });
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
  // ======================= EP15 helpers =======================
  const W_ = S.world, WU = W_.userData, SA = S.sala, SU = SA.userData, TVs = S.tv, TU = TVs.userData;
  const N = C.N, MAY = C.MAYOR, KM = C.KM, BAK = C.BAKER, K = C.kids, A1 = C.A1, A2 = C.A2;
  const R = T.robot, M = T.monster, BB = T.baby;
  const sunAt = (p, k = 0) => { WU.sun.target.position.copy(p); WU.mood(k); };
  const wput = (x, c, px, pz, ry = 0, y = 0) => put(x, W_, c, px, pz, ry, y);
  const tput = (x, Tt, px, pz, ry = 0, y = 0, s = W_) => { s.add(Tt.root); Tt.root.position.set(px, y, pz); Tt.root.rotation.y = ry; Tt.live = true; return Tt; };
  const bp = (Tt, n, off) => { Tt.root.updateMatrixWorld(true); const p = Tt.B[n].getWorldPosition(V(0, 0, 0)); return off ? p.add(off) : p; };
  const idle = (Tt, t, a = 1) => { A.relax(Tt); A.breathe(Tt, t, a); };
  const shake = (x, a, hz = 38) => { camera.position.x += a * Math.sin(x.t * hz) * 0.9; camera.position.y += a * Math.sin(x.t * hz * 1.3 + 1) * 0.9; };
  const confetti = (x, s, p, amt = 1, sz = 6, h = 8) => { const g = FX.conf; s.add(g); g.position.copy(p); g.children.forEach(l => { const ph = (l.userData.ph + x.t * 0.35) % 1; const r = sz * (0.2 + 0.8 * ((l.userData.a * 0.37) % 1)); l.position.set(Math.cos(l.userData.a) * r, h * (1 - ph), Math.sin(l.userData.a) * r); l.rotation.set(x.t * 3 + l.userData.a, x.t * 2, 0); l.scale.setScalar(amt > 0 ? 1.4 : 0.001); l.visible = amt > 0.01; }); };
  const dust = (x, s, p, k, size = 4, amt = 0.8) => puff(x, s, p, k, size, { amt, col: '#d8cfc0', flat: true });
  const splash = (x, s, p, k, sz = 6) => { const g = FX.water; s.add(g); g.position.copy(p); g.children.forEach(d => { const ph = Math.min(1, k * 1.0 + 0.0), r = sz * (0.2 + d.userData.r) * ph * 1.2; const hh = sz * 1.6 * Math.sin(ph * Math.PI) * (0.4 + d.userData.r); d.position.set(Math.cos(d.userData.a) * r, hh, Math.sin(d.userData.a) * r); const sc = sz * 0.22 * (0.5 + d.userData.r) * Math.min(1, 0.2 + k / 0.25) * (1 - 0.5 * ph); d.scale.set(sc, sc * 1.5, sc); d.material.opacity = 0.75 * (1 - ph * 0.7) * Math.min(1, k / 0.2); d.visible = k > 0.03 && k < 1.4; }); };
  const dayAt = (x, s, text, bg, px, pz, a = 0, ry = 0) => { const d = P.day; s.add(d); d.position.set(px, 0, pz); d.rotation.y = ry; d.set(text, bg); const k = springE(seg(x.L, a, a + 0.4)); d.scale.setScalar(Math.max(0.01, k)); return d; };
  // aim of a hero/kid/adult at a world point
  const turnTo = (c, p, w = 1) => { const t = Math.atan2(p.x - c.root.position.x, p.z - c.root.position.z); c.root.rotation.y = mix(c.root.rotation.y, t, w); };
  // character seated in the cockpit (head bone of the robot): hides robot head meshes, cabin follows the bone. Returns the cabin.
  const cabin = (x, c = N, hold = true, w = 1) => { A.headVisible(R, false); R.root.updateMatrixWorld(true); const cb = P.cabin; cb.visible = true; W_.add(cb); A.followHead(cb, R); cb.updateMatrixWorld(true);
    const fl = cb.localToWorld(V(0, -2.85, -0.9)); const e = new THREE.Euler().setFromQuaternion(cb.getWorldQuaternion(new THREE.Quaternion()), 'YXZ'); put(x, W_, c, fl.x, fl.z, e.y, 0); sit15(c, SC.seat, w); c.root.position.y = fl.y; c.noTitan = true; c.allowObst = new Set(['cabine']); c.noFrame = false;
    c.root.updateMatrixWorld(true); if (hold) padHold(x, c); return cb; };
  const padHold = (x, c, sc = 1, off = V(0, 1.0, 1.15)) => { c.root.updateMatrixWorld(true); const pd = P.pad; (c.root.parent || W_).add(pd); pd.scale.setScalar(sc); pd.position.copy(c.torso.localToWorld(off.clone())); pd.rotation.set(-0.45, c.root.rotation.y, 0, 'YXZ'); pd.updateMatrixWorld(true);
    for (const [s_, A_] of [[1, c.armL], [-1, c.armR]]) reach(c, A_, pd.localToWorld(V(s_ * 0.62 * 1, -0.02, -0.34)), 1); return pd; };
  // camera inside the cabin (local coordinates), looking at a local point
  const cabCam = (x, cb, p, l, fov = 50) => { cb.updateMatrixWorld(true); camera.position.copy(cb.localToWorld(p.clone())); camera.lookAt(cb.localToWorld(l.clone())); camera.fov = fov; x.focus = camera.position.distanceTo(cb.localToWorld(l.clone())); };
  const roll = (a) => camera.rotateZ(a);
  const shotH = (x, c, dist, ang = 0, up = 0.05, fov = 42, o = {}) => faceShot(x, c, dist, ang, up, fov, o);
  const hand = (c, side = 'R') => palm(c, side);
  // thought/exclaim bubbles
  const ex = (x, s, c, a, sz = 1.4) => bubble(x, s, FX.ex, headP(c, 1.2), a, sz);
  const qq = (x, s, c, a, sz = 1.4) => bubble(x, s, FX.q, headP(c, 1.2), a, sz);
  const ball = (x, s, obj, p, sc = 1) => { s.add(obj); obj.position.copy(p); obj.scale.setScalar(sc); obj.visible = true; };
  const faceShot = (x, c, dist, ang = 0, up = 0.05, fov = 42, o = {}) => shot(x, headP(c, -0.3), front(c, ang, up), dist, fov, o);
  // titan camera: look at a world point from direction (world dir vector) with live push-in
  const tshot = (x, p, dir, dist, fov = 45, o = {}) => shot(x, p, dir, dist, fov, o);
  const eyeP = Tt => { Tt.root.updateMatrixWorld(true); return Tt.B.head.localToWorld(V(0, 1.3, 2.08)); };
  const faceD = Tt => Tt.B.head.localToWorld(V(0, 1.3, 3.08)).sub(eyeP(Tt)).normalize();
  // ======================= EP15 remake helpers =======================
  // obligatory targets (QA: must be inside the frame box and not occluded) — every shot declares what the viewer MUST see
  const need = (x, p, name, o = {}) => { (x.need ||= []).push({ p, name, ...o }); };
  const needH = (x, c, o = {}) => need(x, () => headP(c, -0.25), c.name, { own: c.root, ...o });
  const rHead = (dy = 3) => bp(R, 'head', V(0, dy, 0));                 // robot head centre (world)
  const needR = (x, o = {}) => need(x, () => rHead(), 'cabeça-robô', { noOcc: true, ...o });
  const needM = (x, o = {}) => need(x, () => eyeP(M), 'olhos-monstro', { noOcc: true, ...o });
  // human dance (party): bouncy hips, arms alternating up, head bob — arms stay outside the body
  const hDance = (c, t, amt = 1, ph = 0) => { const b = t * 6.4 + ph, s = Math.sin(b); c.hip.position.y += 0.14 * Math.abs(Math.sin(b)) * amt; c.torso.rotation.z += 0.09 * s * amt; c.torso.rotation.y += 0.12 * Math.sin(b * 0.5) * amt; c.head.rotation.z += 0.12 * Math.sin(b + 0.7) * amt;
    c.root.updateMatrixWorld(true); reach(c, c.armR, c.torso.localToWorld(V(-1.85, 1.7 + 1.05 * s, 0.6)), amt); reach(c, c.armL, c.torso.localToWorld(V(1.85, 1.7 - 1.05 * s, 0.6)), amt); for (const L of [c.legR, c.legL]) if (L.knee) L.knee.rotation.x += 0.18 * Math.abs(Math.sin(b)) * amt; };
  // popcorn: bucket in the LEFT hand at the belly, RIGHT hand goes bucket -> mouth -> bucket (loop), real hand path (no teleport)
  const eatPop = (x, s, c, pop, t, ph = 0) => { s.add(pop); pop.scale.setScalar(0.7); c.root.updateMatrixWorld(true); reach(c, c.armL, c.torso.localToWorld(V(0.32, 0.95, 1.05)), 1); c.root.updateMatrixWorld(true); pop.position.copy(palm(c, 'L')).add(V(0, -0.15, 0)); pop.rotation.y = c.root.rotation.y;
    const k = 0.5 - 0.5 * Math.cos(t * 3.1 + ph); const top = pop.position.clone().add(V(0, 0.75, 0)); const mo = mouthP(c).add(front(c, 0, 0).multiplyScalar(0.5)).add(V(0, -0.3, 0)); reach(c, c.armR, top.lerp(mo, 0.9 * eio(k)), 1); c.setFace({ eyes: 'happy', mouth: k > 0.8 ? 'o' : 'smile' }); return k; };
  // golden ticket held by its lower edge in the right hand (front of the ticket = where the holder faces, or toward `faceTo`)
  const holdTicket = (x, s, c, side = 'R', off = V(-0.3, 1.45, 1.35), faceTo = null) => { const tk = P.ticket; s.add(tk); c.root.updateMatrixWorld(true); reach(c, c['arm' + side], c.torso.localToWorld(off.clone()), 1); c.root.updateMatrixWorld(true); tk.position.copy(palm(c, side)).add(V(0, 0.42, 0));
    tk.rotation.set(0, faceTo ? Math.atan2(faceTo.x - tk.position.x, faceTo.z - tk.position.z) : c.root.rotation.y, 0); return tk; };
  // wall calendar in the living room (back wall, right of the TV) — front page flips on its rings
  const CAL = V(7.0, 6.2, -11.55); const calAt = (x, s, front_, back_, k) => { const g = P.cal; s.add(g); g.position.copy(CAL); g.rotation.set(0, 0, 0); g.set(front_, back_, k); return g; };
  const ROB = V(0, 0, -60);     // robot "home" spot on the avenue
  // ======================= PART 1 (0 – 34.22 s) — REMAKE: every shot = the phrase, camera alive, nothing through anything =======================
  // 0.00 "Nesta cidade," — HIM walks toward us down the avenue (banner + houses behind), stops and opens his arms: "this town"
  at(0.0, 'abertura', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 40)); wput(x, N, 0, 44, 0); walkPath(N, x.L, 0, 0.62, [0.4, 42.6], [0, 46.2]); alive(N, T_);
    const g = gestW(x.L, 0.62, 9, 0.35); pose15(N, 'armsOpen', g, T_); N.setFace(g > 0.3 ? { eyes: 'happy', mouth: 'grin' } : { eyes: 'normal', mouth: 'smile' }); lookTo(N, camera.position, 0.6);
    [[A1, -9, 24, 0.5], [A2, 10, 18, -0.4], [K[4], -6, 12, 0.2]].forEach(([c, px, pz, ry], i) => { wput(x, c, px, pz, ry); walkPath(c, x.L, -1, 3, [px, pz], [px + 1.2 * Math.sin(ry), pz + 4]); alive(c, T_, 1, i); c.setFace({ eyes: 'happy', mouth: 'smile' }); c.noFrame = true; });
    const b = P.banner; s.add(b); b.position.set(0, 0, 0);
    shot(x, headP(N, -1.2), V(0.28, 0.04, 1), 11, 44, { push: 0.1, orb: 0.06, punch: 0.62, pk: 0.06 }); needH(x, N); return s; });
  // 1.00 "todo ano" — the wall calendar: 2025 page flips over to 2026 "SEMANA DO MONSTRO" (circled)
  at(1.0, 'todoano', x => { const s = TVs; TU.tv('game', x.t); const k = eio(seg(x.L, 0.08, 0.36)); calAt(x, s, { big: '2025', top: 'ANO', sub: 'SEMANA DO MONSTRO' }, { big: '2026', top: 'ANO', sub: 'SEMANA DO MONSTRO', circle: true }, k);
    shot(x, CAL.clone().add(V(0, -0.3, 0)), V(0.18, -0.04, 1), 17, 44, { push: 0.3 }); need(x, () => CAL.clone(), 'calendario', { noOcc: true }); return s; });
  // 1.53 "um monstro gigante" — it RISES out of the sea, water pouring, roar; camera low on the sand
  at(1.53, 'monstro', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -340), 0); const up = eo(seg(x.L, 0, 0.95)); tput(x, M, 6, -392, 0, -30 * (1 - up)); idle(M, T_); A.roar(M, seg(x.L, 0.7, 1.05), T_); M.allowObst = 'all';
    splash(x, s, V(6, 0, -390), seg(x.L, 0.0, 1.3), 10); EYES.monster.set(0.6);
    camPath(x, V(-14, 3.5, -336), V(-11, 4.5, -340), V(6, 24, -392), V(6, 32, -392), 62); shake(x, 0.25 * Math.sin(seg(x.L, 0.7, 1.29) * Math.PI)); needM(x); x.noBg = true; return s; });
  // 2.82 "ataca" — a giant foot SLAMS onto the avenue, people run toward us, dust + shake
  at(2.82, 'ataca', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -20)); tput(x, M, 0, -18, 0); M.allowObst = 'all'; A.walkT(M, x.L, -0.7, 0.18, [0, -34], [0, -16], { stride: 36 }); A.roar(M, seg(x.L, 0.2, 0.5), T_); EYES.monster.set(0.6);
    const hit = seg(x.L, 0.16, 0.6); dust(x, s, V(-4, 1, -8), hit, 7); shake(x, 0.5 * (1 - hit) * (x.L > 0.16 ? 1 : 0));
    [[A1, -5, 24], [A2, 4, 22], [K[5], 8, 26]].forEach(([c, px, pz], i) => { wput(x, c, px, pz, 0); walkPath(c, x.L, -0.5, 1.4, [px, pz], [px * 1.3, pz + 9], { run: 1 }); c.setFace({ eyes: 'circle', mouth: 'scream' }); c.noFrame = true; });
    camAt(x, V(9, 3.5, 58).lerp(V(7, 4.5, 52), eio(x.u)), V(0, 24, -14), 56); needM(x); return s; });
  // 3.45 "e uma criança é sorteada" — the raffle drum spins, the mayor presents it; at "sorteada" the golden ticket shoots up out of the drum
  at(3.45, 'sorteio', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 20)); const rf = P.raffle; s.add(rf); rf.position.set(1.8, 0, 20); rf.userData.drum.rotation.x = T_ * 6.5 * (1 - 0.8 * seg(x.L, 0.9, 1.2));
    wput(x, MAY, -2.6, 20.2, 0.35); alive(MAY, T_, 1, 2); MAY.setFace(x.L < 0.97 ? { eyes: 'happy', mouth: 'grin' } : { eyes: 'wide', mouth: 'o', browUp: 1 }); pose15(MAY, 'inviteIn', gestW(x.L, 0.1, 0.9), T_); pose15(MAY, 'cheer', gestW(x.L, 1.0, 9), T_); talk(MAY, T_, x.L < 0.9 ? 1 : 0);
    wput(x, K[1], 5.6, 23.6, -0.5); alive(K[1], T_, 1, 1); K[1].setFace(x.L < 0.97 ? { eyes: 'wide', mouth: 'smallo' } : { eyes: 'shock', mouth: 'o' }); lookTo(K[1], V(1.8, 4 + 3 * seg(x.L, 0.97, 1.3), 20), 1); startle(K[1], x.L, 1.0, 0.7); K[1].noFrame = true;
    const kt = eo(seg(x.L, 0.95, 1.3)); const tk = P.ticket; s.add(tk); tk.position.set(1.8, 3.2 + 3.4 * kt, 20.2); tk.rotation.set(0, 0.25 * Math.sin(T_ * 3), 0); tk.scale.setScalar(Math.max(0.01, 1.4 * kt)); if (kt > 0) { sparks(x, s, tk.position.clone().add(V(0, -1, 0)), { r: 1.4, size: 0.35, col: '#ffe08a', amt: kt, up: 2.4 }); glowAt(x, s, tk.position, 0.6 * kt, 3.2); }
    camPath(x, V(0.2, 6.6, 40), V(0, 6.6, 37), V(-0.4, 4.4, 20), V(-0.2, 5.4, 20), 44); needH(x, MAY); need(x, () => V(1.8, 3.2, 20), 'tombola', { noOcc: true }); return s; });
  // 4.98 "para pilotar o robô gigante" — tilt up the robot from its feet to its head (a kid at its feet for scale), visor lights up
  at(4.98, 'robo', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -60)); tput(x, R, ROB.x, ROB.z, 0); idle(R, T_); wput(x, K[2], 5, -46, Math.PI + 0.3); alive(K[2], T_); K[2].setFace({ eyes: 'wide', mouth: 'o' }); lookTo(K[2], rHead(), 1); K[2].noFrame = true;
    const k = eio(x.u); camAt(x, V(14, 3, -14).lerp(V(10, 6, -10), k), V(0, 6, -60).lerp(V(0, 38, -60), k), 56); glowAt(x, s, rHead(1.5).add(V(0, 0, 3.6)), 0.7 * seg(x.L, 1.0, 1.4), 7, '#8ae8ff'); if (x.L > 1.0) need(x, () => rHead(), 'cabeça-robô', { noOcc: true }); return s; });
  // 6.50 "contra ele" — over the robot's shoulder: the monster across the avenue roars back
  at(6.5, 'contra', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -120)); tput(x, R, 0, -60, Math.PI); idle(R, T_); R.B.uarmR.rotation.x += -0.5; R.B.farmR.rotation.x += -1.2; R.B.uarmL.rotation.x += -0.4; R.B.farmL.rotation.x += -1.3;
    tput(x, M, 0, -135, 0); idle(M, T_); A.roar(M, seg(x.L, 0.15, 0.5), T_); EYES.monster.set(0.7); M.allowObst = 'all';
    const k = eio(x.u); camAt(x, V(7, 56, -24).lerp(V(5, 53, -30), k), V(0, 38, -92), 50); needR(x); shake(x, 0.12 * Math.sin(seg(x.L, 0.15, 0.8) * Math.PI)); needM(x); return s; });
  // 7.31 "Este ano," — HIM on the avenue, the golden ticket in his hand, he looks at it… worried
  at(7.31, 'esteano', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 20)); wput(x, N, 1.5, 26, 0.25); alive(N, T_); holdTicket(x, s, N, 'R', V(-0.3, 1.0, 1.25)); P.ticket.rotation.x = -0.55; lookTo(N, P.ticket.position, 0.85); N.setFace({ eyes: 'wide', mouth: 'wavy', sweat: 1 });
    const rf = P.raffle; s.add(rf); rf.position.set(-4.5, 0, 18); faceShot(x, N, 7.4, -0.35, 0.32, 42, { push: 0.16, orb: 0.06 }); needH(x, N); need(x, () => P.ticket.position.clone(), 'bilhete', { noOcc: true }); return s; });
  // 8.08 "sortearam eu," — he turns the ticket to us: NUKZI — shock, jump, "!" and confetti
  at(8.08, 'sorteado', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 20)); wput(x, N, 1.5, 26, 0.25); alive(N, T_); const tg = eo(seg(x.L, 0.0, 0.25)); holdTicket(x, s, N, 'R', V(-1.15, 1.55 + 0.45 * tg, 1.0), camera.position);
    N.setFace(x.L < 0.12 ? { eyes: 'wide', mouth: 'o' } : { eyes: 'shock', mouth: 'o', sweat: 1 }); startle(N, x.L, 0.1, 1.0); lookTo(N, camera.position, 1); ex(x, s, N, 0.2);
    confetti(x, s, V(1.5, 0, 23), x.L > 0.2 ? 1 : 0, 3.2, 9); flash(x, 0.1, 0.18, 0.2); shot(x, headP(N, -0.3).lerp(P.ticket.position, 0.45), front(N, -0.12, 0.04), 7.6, 42, { push: 0.1, punch: 0.1, pk: 0.18 }); needH(x, N); need(x, () => P.ticket.position.clone(), 'bilhete', { noOcc: true }); return s; });
  // 8.91 "e eu nunca ganhei" — on the sofa, he loses the video game AGAIN: smashes the buttons, leans in… and slumps
  at(8.91, 'sofa', x => { const s = TVs; const T_ = x.t; TU.tv('game', T_); put(x, s, N, 0, 5.6, Math.PI); sit15(N, 1.35); N.allowObst = new Set(['sofá', 'sofa', 'almofada', 'tapete']); alive(N, T_, 0.8); padHold(x, N, 0.8, V(0, 0.72, 1.2));
    const sl = sm(seg(x.L, 0.75, 1.05)); N.setFace(sl > 0.3 ? { eyes: 'sad', mouth: 'frown' } : { eyes: 'squeeze', mouth: 'grimace', sweat: 1 }); N.torso.rotation.x += 0.22 * (1 - sl) - 0.18 * sl; N.torso.rotation.z += 0.06 * Math.sin(T_ * 14) * (1 - sl); N.head.rotation.x += 0.15 * sl;
    for (const b of ['a', 'b', 'x', 'y']) P.pad.press(b, (1 - sl) * Math.max(0, Math.sin(T_ * 16 + b.charCodeAt(0)))); calAt(x, s, { big: '2026', top: 'ANO', sub: 'SEMANA DO MONSTRO', circle: true }, null, 0);
    faceShot(x, N, 7.8, 0.32, 0.02, 44, { push: 0.14, orb: -0.05 }); needH(x, N); return s; });
  // 10.05 "nem no videogame" — the TV: GAME OVER (push-in)
  at(10.05, 'gameover', x => { const s = TVs; TU.tv('over', x.t); const scrP = V(0, 3.3, -8.8); camPath(x, V(1.4, 3.7, 3.2), V(0.5, 3.45, -2.6), scrP, scrP, 44); need(x, () => scrP, 'tela', { noOcc: true }); return s; });
  // 11.28 "Aqui," — the town from above: avenue, houses, hill, stadium
  at(11.28, 'aqui', x => { const s = W_; sunAt(V(0, 0, 40)); const b = P.banner; s.add(b); b.position.set(0, 0, 0); WU.crowdHill.update(x.t, 'cheer', 0.4); const k = eio(x.u); camAt(x, V(70, 120, 170).lerp(V(60, 100, 150), k), V(10, 0, 20), 52); return s; });
  // 11.75 "a Semana do Monstro" — the banner over the avenue (whole banner readable), people under it looking up and cheering
  at(11.75, 'semana', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 10)); const b = P.banner; s.add(b); b.position.set(0, 0, 0); confetti(x, s, V(0, 0, 8), 1, 12, 22);
    [[K[0], -4.5, 12, 0.3], [K[1], 4.5, 13, -0.3], [A1, -9, 18, 0.4], [A2, 9, 19, -0.4]].forEach(([c, px, pz, ry], i) => { wput(x, c, px, pz, ry + Math.PI); alive(c, T_, 1, i); c.setFace({ eyes: 'happy', mouth: 'grin' }); pose15(c, i % 2 ? 'cheer' : 'fistUp', gestW(x.L, 0.15 + i * 0.12, 9), T_); c.noFrame = true; });
    camPath(x, V(0, 6, 54), V(0, 9, 48), V(0, 14, 0), V(0, 19, 0), 52); need(x, () => V(0, 19, 0), 'faixa', { noOcc: true }); return s; });
  // 12.81 "é quase um feriado" — street party under the bunting: HIM dances in the middle with the kids, confetti
  at(12.81, 'feriado', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 30)); const b = P.banner; s.add(b); b.position.set(0, 0, 0); confetti(x, s, V(0, 0, 30), 1, 10, 14);
    wput(x, N, 0, 30, 0); hDance(N, T_, 1); N.setFace({ eyes: 'happy', mouth: 'grin' });
    [[K[0], -2.95, 26.4, 0.35, 1.3], [K[1], 2.95, 26.2, -0.35, 2.4], [A1, -6.4, 22, 0.3, 0.6], [A2, 6.6, 22.5, -0.3, 3.1], [K[3], 1.2, 19.5, -0.1, 4]].forEach(([c, px, pz, ry, ph], i) => { wput(x, c, px, pz, ry); hDance(c, T_, 0.9, ph); c.setFace({ eyes: 'happy', mouth: i % 2 ? 'grin' : 'laugh' }); c.noFrame = i > 1; });
    shot(x, V(0, 3.4, 28), V(0.08, 0.1, 1), 17, 46, { push: 0.1, orb: 0.06 }); needH(x, N); needH(x, K[0]); needH(x, K[1]); return s; });
  // 14.08 "A padaria vende pão" — the baker lifts a fresh monster-bread over his counter, proud
  at(14.08, 'padaria', x => { const s = W_; const T_ = x.t; sunAt(V(-24, 0, 38)); wput(x, BAK, -26.7, 37.4, Math.PI / 2); alive(BAK, T_); BAK.allowObst = new Set(['mesa-padaria']); BAK.setFace({ eyes: 'happy', mouth: 'grin' }); talk(BAK, T_, 0.6);
    const g = springE(seg(x.L, 0.08, 0.45)); const tg = BAK.torso.localToWorld(V(0, 0.75 + 0.55 * g, 1.45)); reach(BAK, BAK.armR, tg.clone().add(V(0, 0, 0.55)), 1); reach(BAK, BAK.armL, tg.clone().add(V(0, 0, -0.55)), 1); BAK.root.updateMatrixWorld(true);
    const br = P.bread1; s.add(br); br.position.copy(palm(BAK, 'R').lerp(palm(BAK, 'L'), 0.5)).add(V(0, 0.15, 0)); br.rotation.y = Math.PI / 2; br.scale.setScalar(0.56); [[P.bread2, 36.4], [P.bread3, 38.8]].forEach(([b2, z]) => { s.add(b2); b2.position.set(-23.6, 2.5, z); b2.rotation.y = Math.PI / 2; b2.scale.setScalar(0.4); });
    faceShot(x, BAK, 8.4, 0.3, 0.0, 44, { push: 0.14, orb: 0.05 }); needH(x, BAK); need(x, () => br.position.clone(), 'pao', { noOcc: true }); return s; });
  // 14.83 "em formato de monstro" — insert: the monster-breads on the checkered counter, slow orbit, steam
  at(14.83, 'paes', x => { const s = W_; const T_ = x.t; sunAt(V(-24, 0, 38)); [[P.bread1, 36.4], [P.bread2, 37.6], [P.bread3, 38.8]].forEach(([b, z], i) => { s.add(b); b.position.set(-23.7, 2.5, z); b.rotation.y = Math.PI / 2 + 0.25 * (i - 1); b.scale.setScalar(0.4); });
    steam(x, s, V(-23.7, 3.3, 37.6), 0.6, 0.35); const c0 = V(-23.7, 2.95, 37.6); shot(x, c0, V(1, 0.5, 0.25), 5.8, 44, { push: 0.1, orb: 0.22 }); need(x, () => c0, 'paes', { noOcc: true }); return s; });
  // 16.53 "a escola fecha," — kids run out of the school, the gate swings shut, FECHADO sign
  at(16.53, 'escola', x => { const s = W_; const T_ = x.t; sunAt(V(40, 0, 66)); WU.gate.set(eo(seg(x.L, 0.25, 0.95)));
    [[K[4], 0], [K[5], 1], [K[6], 2]].forEach(([c, i]) => { wput(x, c, 0, 0, -Math.PI / 2); walkPath(c, x.L, -0.3 + i * 0.25, 1.5 + i * 0.25, [44 + i * 1.5, 60 + i * 4.4], [30 + i * 1.5, 60 + i * 4.6], { run: 1 }); c.setFace({ eyes: 'happy', mouth: 'grin' }); c.noFrame = true; });
    camPath(x, V(32.5, 5.0, 90), V(34, 5.2, 87), V(41.5, 4.0, 66), V(43, 4.2, 66), 48); need(x, () => V(46.5, 4.0, 66), 'portao', { noOcc: true }); return s; });
  // 17.63 "e todo mundo assiste do alto do morro" — crane up from the meadow (camera ALWAYS outside the hill) to the crowd on top
  at(17.63, 'morro', x => { const s = W_; sunAt(V(150, 0, 50)); WU.crowdHill.update(x.t, 'cheer', 0.6); const top = V(150, 41, 50); const k = eio(x.u);
    camAt(x, V(78, 58, -34).lerp(V(88, 52, -22), k), V(150, 34, 50).lerp(top, k), 30); need(x, () => top, 'topo-morro'); return s; });
  // 19.91 "comendo pipoca" — three kids on the hilltop eating popcorn (hand bucket -> mouth), the town below
  at(19.91, 'pipoca', x => { const s = W_; const T_ = x.t; const h = WU.hillTop; sunAt(h); WU.crowdHill.update(x.t, 'sit', 0.2);
    [[K[0], -3.0, 0.4, P.pop1], [K[1], 0, -0.4, P.pop2], [K[2], 3.0, 0.4, P.pop3]].forEach(([c, dx, dz, pop], i) => { wput(x, c, h.x + dx, h.z + dz, -dx * 0.06, h.y); alive(c, T_, 1, i); eatPop(x, s, c, pop, T_, i * 2.1); c.noTitan = true; c.noFrame = i !== 1; });
    shot(x, V(h.x, h.y + 4.0, h.z), V(1.25, 0.15, 1), 11.5, 44, { push: 0.12, orb: 0.06 }); needH(x, K[1]); return s; });
  // 21.17 "O robô é controlado" — outside the robot's head: the cockpit dome is open, HIM inside with the big game controller
  at(21.17, 'controle', x => { const T_ = x.t; sunAt(V(0, 0, -60)); tput(x, R, ROB.x, ROB.z, 0); idle(R, T_, 0.5); cabin(x, N, false); alive(N, T_, 0.8); const pd = padHold(x, N, 1); N.setFace({ eyes: 'normal', mouth: 'smile' }); P.pad.press('b', 0.5 + 0.5 * Math.sin(T_ * 6)); lookTo(N, pd.position, 0.5);
    faceShot(x, N, 10.5, 0.25, 0.12, 44, { push: 0.14, orb: 0.05 }); needH(x, N); return W_; });
  // 22.32 "por um controle de videogame" — closer: the controller in his hands, thumbs on the buttons
  at(22.32, 'pad', x => { const T_ = x.t; sunAt(V(0, 0, -60)); tput(x, R, ROB.x, ROB.z, 0); idle(R, T_, 0.5); cabin(x, N, false); alive(N, T_, 0.8); const pd = padHold(x, N, 1); for (const b of ['a', 'b', 'x', 'y']) P.pad.press(b, Math.max(0, Math.sin(T_ * 7 + b.charCodeAt(0))));
    N.setFace({ eyes: 'happy', mouth: 'grin' }); lookTo(N, pd.position, 0.8); const c0 = pd.position.clone().add(V(0, 0.8, 0)); shot(x, c0, front(N, -0.2, 0.35), 6.2, 44, { push: 0.15 }); need(x, () => pd.position.clone(), 'controle', { noOcc: true }); needH(x, N); return W_; });
  // 24.00 "com o botão de pular quebrado" — he presses JUMP… the button pops off on its spring
  at(24.0, 'quebrado', x => { const T_ = x.t; sunAt(V(0, 0, -60)); tput(x, R, ROB.x, ROB.z, 0); idle(R, T_, 0.5); cabin(x, N, false); alive(N, T_, 0.8); const pd = padHold(x, N, 1); const kb = seg(x.L, 1.0, 1.45); P.pad.press('a', x.L < 1.0 ? Math.max(0, Math.sin(x.L * 14)) : 0);
    P.pad.broken(kb > 0 ? springE(kb) * (1 + 0.12 * Math.sin(T_ * 16) * (1 - seg(x.L, 1.3, 1.67))) : 0); N.setFace(x.L < 1.0 ? { eyes: 'squeeze', mouth: 'grimace' } : { eyes: 'shock', mouth: 'o', sweat: 1 }); startle(N, x.L, 1.02, 0.4); lookTo(N, pd.position, 0.8);
    const c0 = pd.localToWorld(V(0.3, 0.1, 0)).add(V(0, 0.7, 0)); shot(x, c0, front(N, 0.15, 0.4), 6.0, 42, { push: 0.1, punch: 1.0, pk: 0.15 }); needH(x, N); need(x, () => pd.localToWorld(V(0.5, 0.2, 0.1)), 'botao', { noOcc: true }); return W_; });
  // 25.67 "O piloto do ano passado" — FLASHBACK (warm): last year's pilot, all confident, marching the robot down the avenue
  at(25.67, 'piloto', x => { flashback(); const s = W_; const T_ = x.t; sunAt(V(0, 0, -40)); tput(x, R, 0, -60, 0); A.walkT(R, x.L, 0, 3.0, [0, -70], [0, -48], { stride: 22 }); const kid = K[5]; cabin(x, kid, false); padHold(x, kid, 1); kid.setFace({ eyes: 'happy', mouth: 'grin' }); alive(kid, T_, 0.6); nod(kid, T_, 0.8, 1.2);
    faceShot(x, kid, 16, 0.35, -0.02, 44, { push: 0.1 }); shake(x, 0.08 * A.stomp(R)); needH(x, kid); needR(x); return s; });
  // 26.92 "tropeçou" — the robot catches its foot and pitches forward (side view)
  at(26.92, 'tropecou', x => { flashback(); const s = W_; const T_ = x.t; sunAt(V(20, 0, -67)); tput(x, R, 0, -67, Math.PI / 2); R.allowObst = 'all'; A.walkT(R, x.L, -1.2, 0.5, [-14, -67], [12, -67], { stride: 22 }); A.stumble(R, x.L, 0.15, 0.8); A.fall(R, seg(x.L, 0.5, 1.15) * 0.55, { dir: 1, angle: 1.55 });
    const rx = R.root.position.x; camAt(x, V(rx - 4, 20, -14).lerp(V(rx + 2, 22, -18), eio(x.u)), V(rx + 6, 24, -67), 54); needR(x); return s; });
  // 27.72 "e derrubou a torre da igreja" — it crashes onto the church: the tower topples, dust, shake
  at(27.72, 'torre', x => { flashback(); const s = W_; const T_ = x.t; sunAt(V(64, 0, -67)); tput(x, R, 0, -67, Math.PI / 2); R.allowObst = 'all'; A.walkT(R, 99, 0, 1, [12, -67], [12, -67]); R.root.position.x = 12; const kf = 0.55 + 0.45 * eio(seg(x.L, 0, 0.35)); A.fall(R, kf, { dir: 1, angle: 1.55 });
    WU.towerFall(eo(seg(x.L, 0.25, 1.3))); dust(x, s, V(62, 3, -67), seg(x.L, 0.3, 1.5), 12); shake(x, 0.4 * Math.sin(seg(x.L, 0.25, 1.1) * Math.PI));
    camAt(x, V(12, 26, -26).lerp(V(16, 24, -30), eio(x.u)), V(56, 20, -67).lerp(V(60, 14, -67), eio(x.u)), 56); need(x, () => V(64, 16, -67), 'torre', { noOcc: true }); return s; });
  // 29.22 "O de dois anos atrás" — FLASHBACK 2: a little girl pilot, sure of herself, thumbs ready
  at(29.22, 'errado', x => { flashback(); const T_ = x.t; sunAt(V(0, 0, -60)); tput(x, R, ROB.x, ROB.z, 0); idle(R, T_, 0.5); const kid = K[7]; cabin(x, kid, false); alive(kid, T_, 0.8); padHold(x, kid, 1); kid.setFace({ eyes: 'happy', mouth: 'grin' }); nod(kid, T_, 0.6);
    faceShot(x, kid, 9.5, -0.25, 0.1, 44, { push: 0.14, orb: -0.05 }); needH(x, kid); return W_; });
  // 30.45 "apertou o botão errado," — close on the pad: her thumb hits the PINK disco button… she freezes
  at(30.45, 'apertou', x => { flashback(); const T_ = x.t; sunAt(V(0, 0, -60)); tput(x, R, ROB.x, ROB.z, 0); idle(R, T_, 0.5); const kid = K[7]; cabin(x, kid, false); alive(kid, T_, 0.6); const pd = padHold(x, kid, 1); const kp = eo(seg(x.L, 0.55, 0.7)) * (1 - seg(x.L, 0.9, 1.1)); P.pad.press('y', kp);
    kid.setFace(x.L < 0.7 ? { eyes: 'squeeze', mouth: 'smile' } : { eyes: 'shock', mouth: 'o', sweat: 1 }); startle(kid, x.L, 0.72, 0.5); lookTo(kid, pd.position, 0.9); if (x.L > 0.6) glowAt(x, W_, pd.localToWorld(V(0.62, 0.2, -0.1)), 0.8 * (1 - seg(x.L, 0.7, 1.3)), 1.4, '#ff6ad8');
    const c0 = pd.position.clone().add(V(0, 0.6, 0)); shot(x, c0, front(kid, 0.2, 0.4), 6.8, 44, { push: 0.1, punch: 0.62, pk: 0.14 }); need(x, () => pd.position.clone(), 'controle', { noOcc: true }); needH(x, kid); return W_; });
  // 31.90 "e o robô dançou" — the robot DANCES in the avenue while the monster behind it tilts its head: "?"
  at(31.9, 'danca', x => { flashback(); const s = W_; const T_ = x.t; sunAt(V(0, 0, -80)); tput(x, R, 0, -60, 0); idle(R, T_); A.dance(R, T_, springE(seg(x.L, 0, 0.4))); tput(x, M, -30, -150, 0.25); idle(M, T_); M.B.head.rotation.z += 0.3 * sm(seg(x.L, 0.2, 0.7)); M.B.neck.rotation.z += 0.12 * sm(seg(x.L, 0.2, 0.7)); EYES.monster.set(0.5);
    bubble(x, s, FX.q, eyeP(M).add(V(0, 9, 0)), 0.6, 20); dust(x, s, V(0, 0.5, -60), (T_ * 2.2) % 1, 8, 0.4);
    const k = eio(x.u); camAt(x, V(14, 14, 26).lerp(V(10, 16, 16), k), V(-8, 30, -90), 52); needR(x); needM(x); return s; });
  // 33.13 "a luta inteira." — low angle, the robot keeps dancing (dust from its stomping feet)
  at(33.13, 'danca2', x => { flashback(); const s = W_; const T_ = x.t; sunAt(V(0, 0, -80)); tput(x, R, 0, -60, 0); A.dance(R, T_ + 0.4, 1); dust(x, s, V(0, 0.5, -60), (T_ * 2.2) % 1, 8, 0.4);
    camPath(x, V(-10, 3, -22), V(-8, 6, -28), V(0, 22, -60), V(0, 28, -60), 50); needR(x); x.noBg = true; return s; });
  // ======================= PART 2 (34.22 – 75.18 s) — the training week + the monster arrives =======================
  const goldN = (x, s, obj, p, a, sc = 1) => { if (x.L < a) return; s.add(obj); obj.position.copy(p); const k = springE(seg(x.L, a, a + 0.35)); obj.scale.setScalar(Math.max(0.01, sc * k)); obj.lookAt(camera.position.x, p.y, camera.position.z); sparks(x, s, p.clone().add(V(0, -1, 0)), { r: 3, size: 0.5, col: '#ffe08a', up: 4, amt: cl(k) }); };
  const PG = (big, band, o = {}) => ({ big, top: 'SEMANA DO MONSTRO', band, size: 120, ...o });
  const ST = WD.statue, SD = WD.stadium, LK = WD.lake;
  const statueHead = () => WU.statueParts.head;
  const headTo = (p, rx = 0, ry = 0, rz = 0) => { const h = statueHead(); h.parent.updateMatrixWorld(true); h.position.copy(h.parent.worldToLocal(p.clone())); h.rotation.set(rx, ry, rz); };
  const SH0 = () => { const b = WU.statueParts.body; b.updateMatrixWorld(true); return b.localToWorld(V(0, 13.0, 0)); };   // statue head centre (world)
  // 34.21 "Na segunda," — the calendar flips to SEGUNDA, HIM beside it pointing, all excited
  at(34.21, 'segunda', x => { const s = TVs; const T_ = x.t; TU.tv('game', T_); calAt(x, s, PG('DOMINGO', '#7a3ad8'), PG('SEGUNDA', '#2a62d8', { circle: true }), eio(seg(x.L, 0.05, 0.3)));
    put(x, s, N, 11.4, -8.9, -0.55); alive(N, T_); N.setFace({ eyes: 'happy', mouth: 'grin' }); const g = gestW(x.L, 0.15, 9); handTo(N, 'R', N.torso.localToWorld(V(-1.9, 2.2, 1.0)).lerp(V(9.6, 6.6, -10.6), 0.5), g); N.head.rotation.y += -0.25 * g; startle(N, x.L, 0.3, 0.35);
    shot(x, V(8.9, 5.0, -10.2), V(0, 0.06, 1), 20.5, 50, { push: 0.12, orb: 0.04 }); needH(x, N); need(x, () => CAL.clone(), 'calendario', { noOcc: true }); return s; });
  // 35.19 "eu fui treinar." — giant training cones on the avenue, the robot shadow-boxes (jab, jab), HIM in the cockpit
  at(35.19, 'treinar', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -40)); tput(x, R, ROB.x, ROB.z, 0); idle(R, T_); A.punch(R, x.L, 0.3, 'R', 0.7); A.punch(R, x.L, 0.62, 'L', 0.7); cabin(x, N, false); padHold(x, N, 1); N.setFace({ eyes: 'happy', mouth: 'grin' });
    [[-12, -36], [12, -28], [-12, -16], [12, -6], [-12, 4], [12, 14]].forEach(([cx, cz], i) => { const c = P.cones[i]; s.add(c); c.position.set(cx, 0, cz); c.scale.setScalar(6); });
    camAt(x, V(9, 7, 24).lerp(V(7, 10, 18), eio(x.u)), V(0, 26, -60), 52); needR(x); return s; });
  // 35.98 "Andei três passos" — three steps toward us: a golden 1, 2, 3 pops on each footfall
  at(35.98, 'passos', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -40)); tput(x, R, 0, -60, 0); const w = A.walkT(R, x.L, 0.0, 1.35, [0, -64], [0, -34], { stride: 20 }); shake(x, 0.12 * A.stomp(R)); const z = R.root.position.z;
    [[0.5, P.n1, -12], [0.85, P.n2, 0], [1.21, P.n3, 12]].forEach(([a, o, dx]) => goldN(x, s, o, V(dx, 52, z + 4), a, 1.5));   /* = the three footfalls of walkT(0..1.35) */
    camAt(x, V(10, 22, 30).lerp(V(8, 24, 24), eio(x.u)), V(0, 32, -46), 56); needR(x); return s; });
  // 37.42 "e caí dentro do lago." — at the lake: a stumble, and SPLASH, face first into the water
  at(37.42, 'lago', x => { const s = W_; const T_ = x.t; sunAt(V(LK.x, 0, LK.z)); tput(x, R, -80, LK.z, -Math.PI / 2); R.allowObst = 'all'; A.walkT(R, x.L, -0.7, 0.25, [-74, LK.z], [-88, LK.z], { stride: 22 }); A.stumble(R, x.L, 0.05, 0.6); const f = seg(x.L, 0.25, 0.85); A.fall(R, f, { dir: 1, angle: 1.5 }); R.root.position.y = -3.5 * eo(seg(x.L, 0.8, 1.2));
    splash(x, s, V(LK.x + 6, 0.3, LK.z), seg(x.L, 0.78, 1.7), 14); shake(x, 0.35 * Math.sin(seg(x.L, 0.8, 1.15) * Math.PI));
    camAt(x, V(-112, 12, 136).lerp(V(-114, 11, 131), eio(x.u)), V(-90 - 14 * eio(f), 23 - 11 * eio(f), 100), 66); if (x.L < 0.6) needR(x); return s; });
  // 38.65 "Na terça," — a big TERÇA sign at the statue plaza; behind the monument the robot cracks its knuckles
  at(38.65, 'terca', x => { const s = W_; const T_ = x.t; sunAt(V(ST.x, 0, ST.z)); dayAt(x, s, 'TERÇA', '#3ab04a', ST.x + 12, ST.z + 34, 0.02, -0.25); tput(x, R, ST.x, ST.z - 13.5, 0); idle(R, T_); R.B.uarmR.rotation.x += -0.6; R.B.farmR.rotation.x += -1.5; R.B.uarmL.rotation.x += -0.6; R.B.farmL.rotation.x += -1.5; R.B.handR.rotation.z += 0.3 * Math.sin(T_ * 9);
    camPath(x, V(ST.x + 20, 8, ST.z + 62), V(ST.x + 18, 9, ST.z + 56), V(ST.x + 10, 11, ST.z + 30), V(ST.x + 8, 10, ST.z + 28), 52); need(x, () => V(ST.x + 12, 7, ST.z + 34), 'placa', { noOcc: true }); return s; });
  // 39.56 "acertei um soco" — the fist comes down on the mayor's monument (impact on "soco")
  at(39.56, 'soco', x => { const s = W_; const T_ = x.t; sunAt(V(ST.x, 0, ST.z)); tput(x, R, ST.x, ST.z - 13.5, 0); R.allowObst = 'all'; idle(R, T_); const tg = SH0().add(V(0, 0.5, -1.0)); const k = A.punchTo(R, 'R', x.L, 0.55, tg);
    const hit = seg(x.L, 0.55, 1.41); if (hit > 0) { const p = SH0().lerp(V(ST.x + 10, 14, ST.z + 34), eo(hit)); p.y += 14 * Math.sin(hit * Math.PI); headTo(p, 6 * hit, 3 * hit, 2 * hit); dust(x, s, SH0(), seg(x.L, 0.55, 1.2), 4); flash(x, 0.55, 0.12, 0.15); }
    shake(x, 0.4 * Math.max(0, 1 - Math.abs(x.L - 0.6) * 4)); camAt(x, V(ST.x + 26, 30, ST.z + 44).lerp(V(ST.x + 22, 31, ST.z + 40), eio(x.u)), V(ST.x, 32, ST.z - 2), 50, { }); needR(x); return s; });
  // 40.97 "na estátua" — the stone head spins through the air (camera follows it)
  at(40.97, 'estatua', x => { const s = W_; const T_ = x.t; sunAt(V(ST.x, 0, ST.z)); const k = seg(x.L + 1.41 - 0.55, 0, 1.6); const p = SH0().lerp(V(ST.x + 10, 1.5, ST.z + 34), k); p.y = mix(SH0().y, 1.6, k * k) + 16 * Math.sin(Math.min(1, k * 1.3) * Math.PI) * (1 - k * 0.2); headTo(p, 6 * k + 2, 3 * k + 1, 2 * k);
    camAt(x, V(ST.x + 30, 16, ST.z + 60), p.clone().add(V(0, 0, 0)), 46); need(x, () => p, 'cabeça-estatua', { noOcc: true }); return s; });
  // 41.59 "do prefeito." — the head lands (THUD) right behind the mayor: jump, hands on his head, scream
  at(41.59, 'prefeito', x => { const s = W_; const T_ = x.t; sunAt(V(ST.x, 0, ST.z)); const k = seg(x.L + 1.03, 0, 1.6); const p = SH0().lerp(V(ST.x + 10, 1.5, ST.z + 34), k); p.y = mix(SH0().y, 1.6, k * k) + 16 * Math.sin(Math.min(1, k * 1.3) * Math.PI) * (1 - k * 0.2); headTo(p, 6 * k + 2, 3 * k + 1, 2 * k);
    const land = seg(x.L, 0.45, 1.0); dust(x, s, V(ST.x + 10, 0.5, ST.z + 34), land, 4); shake(x, 0.3 * (land > 0 ? 1 - land : 0));
    wput(x, MAY, ST.x + 14.5, ST.z + 40, 0.35); alive(MAY, T_); MAY.setFace(x.L < 0.5 ? { eyes: 'normal', mouth: 'smile' } : { eyes: 'circle', mouth: 'scream', sweat: 1 }); startle(MAY, x.L, 0.5, 1.0); pose15(MAY, 'handsHead', gestW(x.L, 0.55, 9), T_);
    faceShot(x, MAY, 9.5, 0.35, 0.1, 44, { push: 0.12, punch: 0.5, pk: 0.15 }); needH(x, MAY); return s; });
  // 42.63 "Na quarta," — the calendar again, page flips to QUARTA (quick, close)
  at(42.63, 'quarta', x => { const s = TVs; TU.tv('game', x.t); calAt(x, s, PG('TERÇA', '#3ab04a'), PG('QUARTA', '#f4a020', { circle: true }), eio(seg(x.L, 0.0, 0.3))); shot(x, CAL.clone().add(V(0, -0.2, 0)), V(-0.12, 0.05, 1), 20, 44, { push: 0.25, orb: -0.08 }); need(x, () => CAL.clone(), 'calendario', { noOcc: true }); return s; });
  // 43.29 "a cidade inteira" — the whole avenue walking toward us with suitcases (each case hanging from a real hand)
  const caseHand = (s, cs, c) => { s.add(cs); c.root.updateMatrixWorld(true); const hp = palm(c, 'R'); cs.position.copy(hp).add(V(0, -1.3, 0)).add(V(Math.cos(c.root.rotation.y), 0, -Math.sin(c.root.rotation.y)).multiplyScalar(-0.45)); cs.rotation.set(0, c.root.rotation.y + Math.PI / 2, 0.04 * Math.sin(c.t || 0)); };
  at(43.29, 'malas', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 30)); const cs = [P.case1, P.case2, P.case3, P.case4];
    [[A1, -2.4, 20, 0], [A2, 3.2, 15, 1], [K[3], -5.2, 9, 2], [BAK, 6.4, 6, 3], [K[4], 0.6, 2, -1]].forEach(([c, px, pz, ci], i) => { wput(x, c, px, pz, 0); walkPath(c, x.L, -2, 3, [px, pz - 5], [px, pz + 3.2]); c.root.updateMatrixWorld(true); reach(c, c.armR, c.torso.localToWorld(V(-1.35, 0.3, 0.1)), 1); c.setFace({ eyes: 'wide', mouth: i % 2 ? 'wavy' : 'smallo', sweat: 1 }); c.noFrame = i > 0; if (ci >= 0) caseHand(s, cs[ci], c); });
    shot(x, V(0.5, 4.6, 20), V(0.1, 0.12, 1), 19, 48, { push: 0.1 }); needH(x, A1); return s; });
  // 44.31 "começou a arrumar as malas," — a car with suitcases piled on the roof: the baker shoves one more on top (it wobbles)
  at(44.31, 'carro', x => { const s = W_; const T_ = x.t; sunAt(V(8, 0, 30)); const car = P.car; s.add(car); car.position.set(9, 0, 30); car.rotation.y = Math.PI / 2;
    [[P.case1, 0, 3.75, 0.2], [P.case2, 0.2, 4.95, -0.1], [P.case3, -0.1, 6.15, 0.15]].forEach(([c, dz, y, r]) => { s.add(c); c.position.set(9.2, y, 30 + dz); c.rotation.y = Math.PI / 2 + r; });
    const pk = eo(seg(x.L, 0.2, 0.9)); const c4 = P.case4; s.add(c4); c4.position.set(9.2 - 2.4 * (1 - pk), 7.35 + 0.15 * Math.abs(Math.sin(T_ * 9)) * (1 - seg(x.L, 0.9, 1.3)), 30.1); c4.rotation.set(0.0, Math.PI / 2 + 0.12 * Math.sin(T_ * 7), 0.08 * Math.sin(T_ * 11) * (1 - seg(x.L, 0.9, 1.4)));
    wput(x, BAK, 4.3, 30.2, Math.PI / 2); alive(BAK, T_); BAK.allowObst = new Set(['carro']); BAK.root.updateMatrixWorld(true); reach(BAK, BAK.armR, c4.position.clone().add(V(-0.85, 0.3, 0.35)), 1); reach(BAK, BAK.armL, c4.position.clone().add(V(-0.85, 0.3, -0.35)), 1); BAK.torso.rotation.x += 0.15; BAK.setFace({ eyes: 'squeeze', mouth: 'grimace', sweat: 1 });
    shot(x, V(5.8, 5.2, 30), V(-0.05, 0.16, 1), 19, 46, { push: 0.12, orb: 0.06 }); needH(x, BAK); return s; });
  // 45.79 "só por garantia." — HIM in front of the loaded car: shrugs with an awkward smile
  at(45.79, 'garantia', x => { const s = W_; const T_ = x.t; sunAt(V(8, 0, 36)); const car = P.car; s.add(car); car.position.set(9, 0, 30); car.rotation.y = Math.PI / 2; [[P.case1, 3.75], [P.case2, 4.95], [P.case3, 6.15], [P.case4, 7.35]].forEach(([c, y], i) => { s.add(c); c.position.set(9.2, y, 30); c.rotation.y = Math.PI / 2 + 0.12 * (i % 2 ? 1 : -1); });
    wput(x, N, 2.2, 37.5, 0.35); alive(N, T_); pose15(N, 'shrug', gestW(x.L, 0.1, 9), T_); N.setFace({ eyes: 'normal', mouth: 'wavy', sweat: 1 }); N.head.rotation.z += 0.12 * eo(seg(x.L, 0.1, 0.5));
    faceShot(x, N, 9.5, -0.3, 0.1, 44, { push: 0.14 }); needH(x, N); return s; });
  // 46.95 "Na sexta," — on the beach a red SEXTA sign, the sea strangely calm, the sky turning orange
  at(46.95, 'sexta', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -320), 0.35); dayAt(x, s, 'SEXTA', '#e8283a', 0, -318, 0.0, 0); camPath(x, V(4, 6, -288), V(2, 7, -296), V(0, 7, -318), V(0, 7.2, -318), 46); need(x, () => V(0, 7.2, -318), 'placa', { noOcc: true }); x.noBg = true; return s; });
  // 47.81 "o chão tremeu." — on the avenue everybody loses balance: violent shake, dust falling from the roofs
  at(47.81, 'tremeu', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 40), 0.35); wput(x, N, 0, 40, 0.15); alive(N, T_, 1.4); N.setFace({ eyes: 'circle', mouth: 'scream', sweat: 1 }); pose15(N, 'scared', gestW(x.L, 0.05, 9), T_); N.hip.position.y += 0.08 * Math.sin(T_ * 40); N.torso.rotation.z += 0.07 * Math.sin(T_ * 23);
    [[K[0], -3.6, 35, 0.4], [A1, 3.9, 34, -0.3]].forEach(([c, px, pz, ry], i) => { wput(x, c, px, pz, ry); alive(c, T_, 1.3, i); c.setFace({ eyes: 'circle', mouth: 'scream' }); pose15(c, i ? 'handsHead' : 'scared', 1, T_); c.torso.rotation.z += 0.12 * Math.sin(T_ * 19 + i); c.noFrame = true; });
    puff(x, s, V(-24, 22, 32), (x.L * 0.9) % 1, 3, { amt: 0.5, col: '#e8dcc8' }); faceShot(x, N, 9, 0.12, 0.05, 46, { push: 0.1 }); shake(x, 0.35 + 0.15 * Math.sin(T_ * 7)); needH(x, N); return s; });
  // 49.03 "O monstro saiu do mar," — it walks OUT of the sea toward the beach, water pouring off
  at(49.03, 'saiu', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -330), 0.35); tput(x, M, -6, -400, 0); M.allowObst = 'all'; const w = A.walkT(M, x.L, 0, 2.2, [-6, -410], [-6, -366], { stride: 40 }); M.root.position.y = -14 * (1 - eo(w.k)); EYES.monster.set(0.6);
    splash(x, s, V(-6, 0.2, M.root.position.z + 2), (x.L * 1.3) % 1, 9); camAt(x, V(18, 6, -300).lerp(V(15, 7, -306), eio(x.u)), V(-6, 26, -380), 58); needM(x); x.noBg = true; return s; });
  // 50.75 "verde," — close: the green scaly face, eyes glowing
  at(50.75, 'verde', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -330), 0.35); tput(x, M, -6, -366, 0); idle(M, T_); EYES.monster.set(0.4, 0.5); const e = eyeP(M); shot(x, e.clone().add(V(0, -1.5, 0)), faceD(M).add(V(0.25, 0.05, 0)), 17, 42, { push: 0.15, orb: 0.06 }); needM(x); return s; });
  // 51.46 "do tamanho de um prédio," — walking up the avenue, taller than the two-storey houses (low street-level camera)
  at(51.46, 'predio', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -130), 0.35); tput(x, M, 6, -184, 0); A.walkT(M, x.L, 0, 1.8, [6, -188], [6, -168], { stride: 40 }); shake(x, 0.15 * A.stomp(M)); EYES.monster.set(0.6);
    camAt(x, V(-20, 4, -112).lerp(V(-18, 5, -118), eio(x.u)), V(20, 24, -182), 60); needM(x); need(x, () => V(34, 40, -184), 'prédio', { noOcc: true }); return s; });
  // 52.81 "com olhos enormes." — extreme close-up: the eyes light up and grow
  at(52.81, 'olhos', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -150), 0.35); tput(x, M, 0, -146, 0); idle(M, T_); EYES.monster.set(0.3 + 0.25 * eo(seg(x.L, 0.25, 0.9)), 0.42); const e = eyeP(M); shot(x, e, faceD(M), 10.5, 40, { push: 0.18, punch: 0.35, pk: 0.15 }); needM(x); return s; });
  // 54.17 "Eu apertei todos os botões" — in the cockpit HIM smashes every button at once, screaming
  at(54.17, 'aperta', x => { const T_ = x.t; sunAt(V(0, 0, -100), 0.35); tput(x, R, 0, -60, Math.PI); idle(R, T_); cabin(x, N, false); alive(N, T_, 1.4); N.setFace({ eyes: 'circle', mouth: 'scream', sweat: 1 }); N.torso.rotation.x += 0.1 * Math.sin(T_ * 13); N.head.rotation.z += 0.1 * Math.sin(T_ * 17);
    const pd = padHold(x, N, 1); for (const b of ['a', 'b', 'x', 'y', 'ls', 'rs']) P.pad.press(b, Math.max(0, Math.sin(T_ * 19 + b.charCodeAt(0) * 3))); faceShot(x, N, 7.5, 0.2, 0.15, 44, { push: 0.14 }); shake(x, 0.05); needH(x, N); return W_; });
  // 55.83 "ao mesmo tempo," — outside: the robot goes haywire, arms and legs everywhere
  at(55.83, 'flail', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -100), 0.35); tput(x, R, 0, -60, Math.PI); idle(R, T_); A.flail(R, T_, 1.0); cabin(x, N, false); padHold(x, N, 1); N.setFace({ eyes: 'circle', mouth: 'scream' }); dust(x, s, V(0, 0.5, -60), (T_ * 1.8) % 1, 8, 0.5);
    camAt(x, V(-14, 10, -122).lerp(V(-10, 12, -116), eio(x.u)), V(0, 24, -60), 56); needR(x); return s; });
  // 56.97 "mas ele passou direto pelo robô." — the monster just walks past the flailing robot, doesn't even look
  at(56.97, 'passou', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -40), 0.35); tput(x, R, -9, -60, Math.PI); idle(R, T_); A.flail(R, T_, 0.6); cabin(x, N, false); padHold(x, N, 1); N.setFace({ eyes: 'wide', mouth: 'o' });
    tput(x, M, 13, -120, 0); A.relax(M); A.walkT(M, x.L, -0.4, 2.0, [13, -132], [13, -80], { stride: 40 }); shake(x, 0.1 * A.stomp(M)); EYES.monster.set(0.5);
    camAt(x, V(4, 20, 20).lerp(V(4, 22, 12), eio(x.u)), V(2, 26, -80), 54); needM(x); return s; });
  // 58.52 "Não pisou em nenhuma casa." — on tiptoe between the houses: the huge foot lands gently on the road, never on a roof
  at(58.52, 'casa', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 60), 0.35); tput(x, M, 3, 40, 0); A.relax(M); M.B.uarmL.rotation.z += -0.5; M.B.uarmR.rotation.z += 0.5; A.walkT(M, x.L, -0.2, 2.2, [3, 34], [3, 58], { stride: 30, knee: 1.4, swing: 0.8, drop: 0.0 }); shake(x, 0.04 * A.stomp(M)); EYES.monster.set(0.5);
    camAt(x, V(-15, 2.6, 86).lerp(V(-14, 3.0, 82), eio(x.u)), V(2, 16, 56), 68); if (x.L > 0.6 && x.L < 1.3) need(x, () => bp(M, 'footR'), 'pé', { noOcc: true }); return s; });
  // 60.42 "Foi andando até o estádio," — following it down the avenue toward the ESTÁDIO arch
  at(60.42, 'estadio', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 200), 0.35); tput(x, M, 0, 130, 0); A.relax(M); A.walkT(M, x.L, -0.3, 2.0, [2, 120], [2, 156], { stride: 40 }); shake(x, 0.08 * A.stomp(M)); const z = M.root.position.z;
    camAt(x, V(-15, 9, z - 34), V(4, 26, z + 34), 54); need(x, () => V(0, 30, 194), 'arco', { noOcc: true }); return s; });
  // 62.03 "abaixou a cabeça" — inside the stadium, on the pitch: it slowly lowers its head
  at(62.03, 'abaixou', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.35); tput(x, M, SD.x - 18, SD.z, Math.PI / 2); A.relax(M); A.sniff(M, eio(seg(x.L, 0.3, 1.2)) * 0.75, T_, { bend: 1.3, crouch: 1 }); EYES.monster.set(0.5); camAt(x, V(SD.x + 30, 5, SD.z + 12).lerp(V(SD.x + 26, 5.5, SD.z + 10), eio(x.u)), V(SD.x - 10, Math.max(10, eyeP(M).y - 8), SD.z), 62); needM(x); return s; });
  // 63.23 "e começou a cheirar o gramado." — snout down on the grass: sniff sniff, blades of grass fly
  at(63.23, 'cheirar', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.35); tput(x, M, SD.x - 18, SD.z, Math.PI / 2); A.relax(M); A.sniff(M, 1, T_, { bend: 1.3, crouch: 1 }); EYES.monster.set(0.4, 0.6); const e = eyeP(M);
    puff(x, s, V(e.x + 4, 0.6, e.z), (T_ * 2.6) % 1, 1.4, { amt: 0.7, col: '#7ad85a' }); camAt(x, V(e.x + 1.5, 2.2, e.z + 15).lerp(V(e.x + 1, 2.4, e.z + 12.5), eio(x.u)), e.clone().add(V(0.5, -1.5, 0)), 50);; needM(x); return s; });
  // 64.87 "Igual a um cachorro" — a little dog in the foreground sniffing the same way, the monster's snout behind it
  at(64.87, 'cachorro', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.35); tput(x, M, SD.x - 18, SD.z, Math.PI / 2); A.relax(M); A.sniff(M, 1, T_, { bend: 1.3, crouch: 1 }); EYES.monster.set(0.4, 0.6); const e = eyeP(M);
    const dg = P.dog; s.add(dg); dg.position.set(e.x + 6 + 0.8 * x.L, 0.0, e.z + 12); dg.rotation.y = 0; dg.scale.setScalar(1.2); dg.userData.hd.rotation.z = -0.6 + 0.1 * Math.sin(T_ * 14); dg.userData.hd.rotation.y = 0.15 * Math.sin(T_ * 3.1); dg.userData.tail.rotation.x = 0.5 * Math.sin(T_ * 16);
    camAt(x, V(e.x + 10, 2.6, e.z + 23).lerp(V(e.x + 9, 2.8, e.z + 21), eio(x.u)), V(e.x + 4, 4.6, e.z + 3), 50); need(x, () => dg.position.clone().add(V(0, 2, 0)), 'cachorro', { noOcc: true }); needM(x); return s; });
  // 66.05 "procurando alguma coisa." — it sniffs along the pitch, head turning left and right: "?"
  at(66.05, 'procura', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.35); tput(x, M, SD.x - 18, SD.z, Math.PI / 2); A.relax(M); A.sniff(M, 0.7, T_, { bend: 1.3, crouch: 1 }); M.B.head.rotation.y += 0.7 * Math.sin(x.L * 3.4); M.B.neck.rotation.y += 0.3 * Math.sin(x.L * 3.4); EYES.monster.set(0.5);
    bubble(x, s, FX.q, eyeP(M).add(V(2, 6.5, 4)), 0.35, 7); camAt(x, V(SD.x + 21, 3, SD.z + 16).lerp(V(SD.x + 17, 3.5, SD.z + 13), eio(x.u)), V(SD.x + 1, 9.5, SD.z), 58); needM(x); return s; });
  // 67.44 "Então eu reparei." — the robot at the edge of the stadium; in the cockpit HIM's eyes widen: "!"
  at(67.44, 'reparei', x => { const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.35); tput(x, R, SD.x + 76, SD.z + 6, -Math.PI / 2); idle(R, T_, 0.5); cabin(x, N, false); alive(N, T_, 1); padHold(x, N, 1); N.setFace(x.L < 0.3 ? { eyes: 'normal', mouth: 'flat' } : { eyes: 'wide', mouth: 'o', browUp: 1 }); N.head.rotation.x += -0.1 * eo(seg(x.L, 0.3, 0.6)); ex(x, W_, N, 0.35, 1.8);
    faceShot(x, N, 8.5, -0.2, 0.1, 44, { push: 0.15, punch: 0.3, pk: 0.15 }); needH(x, N); return W_; });
  // 68.58 "Todo ano," — the calendar flips through the years, fast (2023, 2024, 2025, 2026)
  at(68.58, 'todoano2', x => { const s = TVs; TU.tv('game', x.t); const per = 0.19, i = Math.min(3, Math.floor(x.L / per)), k = i >= 3 ? 0 : eio(seg(x.L - i * per, 0.02, per)); calAt(x, s, { big: String(2023 + i), top: 'ANO', sub: 'SEMANA DO MONSTRO', circle: true }, { big: String(2024 + i), top: 'ANO', sub: 'SEMANA DO MONSTRO', circle: true }, k);
    shot(x, CAL.clone().add(V(0, -0.2, 0)), V(0.12, 0.0, 1), 14.5, 44, { push: 0.3 }); need(x, () => CAL.clone(), 'calendario', { noOcc: true }); return s; });
  // 69.29 "ele só destrói o estádio." — (memories, warm) the monster stomps the stands, debris everywhere
  at(69.29, 'destroi', x => { flashback(); const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z)); tput(x, M, SD.x + 12, SD.z + 22, 0.7); M.allowObst = 'all'; A.relax(M); const st = seg(x.L, 0.25, 1.0); const w = Math.sin(Math.min(1, st) * Math.PI) * (x.L < 1.0 ? 1 : 0); M.B.thighR.rotation.x += -1.0 * w; M.B.shinR.rotation.x += 0.8 * w; A.roar(M, seg(x.L, 1.1, 1.5), T_);
    WU.broken(eo(seg(x.L, 0.8, 1.4))); dust(x, s, V(SD.x + 20, 3, SD.z + 36), seg(x.L, 0.8, 1.99), 12); shake(x, 0.4 * Math.max(0, 1 - Math.abs(x.L - 0.9) * 2.5)); EYES.monster.set(0.6);
    camAt(x, V(SD.x + 38, 7, SD.z - 8).lerp(V(SD.x + 35, 8, SD.z - 5), eio(x.u)), V(SD.x + 14, 22, SD.z + 28), 70); needM(x); return s; });
  // 71.28 "Só ele." — from above: every house intact, only the stadium in ruins
  at(71.28, 'soele', x => { const s = W_; sunAt(V(0, 0, 200), 0.35); WU.broken(1); const k = eio(x.u); camAt(x, V(70, 130, 110).lerp(V(60, 116, 130), k), V(0, 0, 230), 52); return s; });
  // 72.13 "Chega sempre no mesmo dia" — the SEXTA sign on the beach, and there it comes out of the sea, again
  at(72.13, 'mesmodia', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -330), 0.55); dayAt(x, s, 'SEXTA', '#e8283a', 3, -316, -1, -0.15); tput(x, M, -10, -380, 0.1); M.allowObst = 'all'; const w = A.walkT(M, x.L, 0, 2.6, [-12, -404], [-10, -372], { stride: 40 }); M.root.position.y = -12 * (1 - eo(w.k)); EYES.monster.set(0.5); splash(x, s, V(-10, 0.2, M.root.position.z + 2), (x.L * 1.2) % 1, 8);
    camAt(x, V(10, 5.5, -294).lerp(V(8, 6.5, -298), eio(x.u)), V(-1, 15, -340), 56); need(x, () => V(3, 7, -316), 'placa', { noOcc: true }); x.noBg = true; return s; });
  // 73.79 "e vai embora triste." — sunset: it walks back into the sea, head hanging, eyes dim (profile)
  at(73.79, 'embora', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -340), 0.8); tput(x, M, 0, -340, Math.PI); M.allowObst = 'all'; A.relax(M); const w = A.walkT(M, x.L, -0.4, 2.2, [0, -334], [0, -366], { stride: 36, amp: 0.7 }); M.root.position.y = -8 * eo(w.k); M.B.neck.rotation.x += 0.35; M.B.head.rotation.x += 0.3; M.B.spine.rotation.x += 0.15; EYES.monster.set(0.15);
    camAt(x, V(38, 9, -330).lerp(V(34, 10, -334), eio(x.u)), V(0, 30 - 10 * eio(x.u), -350), 56); if (x.L < 1.25) needM(x); x.noBg = true; return s; });
  // ======================= PART 3 (75.16 – 135.44) — remake: every shot = the spoken idea, camera always outside geometry =======================
  const flashB = () => flashback();
  const CX = 14, CZ = -21;                              // glass case position in the trophy room
  const ballPos = V(CX, 5.3, CZ);
  const arc = (a, b, h, k) => a.clone().lerp(b, k).add(V(0, h * 4 * k * (1 - k), 0));
  const caseBall = (s, ry = 0) => { const b = P.ballOld; s.add(b); b.position.copy(ballPos); b.scale.setScalar(3.2); b.rotation.set(0, ry, 0); return b; };
  const needP = (x, p, name) => need(x, () => p.clone(), name, { noOcc: true });
  const KB = 2.0;                                       // the 1976 ball (same ball, new) — big, the cub's ball
  const kidBall = (s, p, rz = 0) => { const b = P.ballNew; s.add(b); b.scale.setScalar(KB); b.position.copy(p); b.rotation.set(0, 0, rz); return b; };
  const mouthM = Tt => { Tt.root.updateMatrixWorld(true); return Tt.B.head.localToWorld(V(0, 0.55, 2.55)); };   // in front of the monster's mouth
  const needBB = (x) => need(x, () => eyeP(BB), 'olhos-filhote', { noOcc: true });
  // 75.16 "Eu lembrei" — HIM in the cockpit: eyes go wide, finger up (idea), "!" pops
  at(75.16, 'lembrei', x => { const T_ = x.t; sunAt(V(0, 0, 0), 0.4); tput(x, R, 0, 0, 0); idle(R, T_); const cb = cabin(x, N, false); alive(N, T_, 0.8); padHold(x, N, 1); const k = seg(x.L, 0.12, 0.3); N.setFace(k > 0.5 ? { eyes: 'wide', mouth: 'o', browUp: 1 } : { eyes: 'normal', mouth: 'flat' }); N.head.rotation.x += -0.12 * eo(k); ex(x, W_, N, 0.15, 1.5);
    cabCam(x, cb, V(0.9, 1.2, 4.6).lerp(V(0.6, 1.15, 3.9), eio(x.u)), V(0, 1.25, -0.9), 46); needH(x, N); return W_; });
  // 75.76 "da sala de troféus do prefeito" — the trophy room full of cups; the mayor himself stands proudly among them
  at(75.76, 'sala', x => { const s = SA; const T_ = x.t; caseBall(s); put(x, s, MAY, -3.2, 6, 0.35); alive(MAY, T_); MAY.setFace({ eyes: 'happy', mouth: 'grin' }); pose15(MAY, 'hips', gestW(x.L, 0.05, 9), T_); MAY.head.rotation.y += 0.15 * Math.sin(T_ * 1.6);
    camAt(x, V(3.5, 6.2, 27).lerp(V(2.2, 5.8, 21.5), eio(x.u)), V(-2.2, 5.4, 2), 56); needH(x, MAY); return s; });
  // 77.60 "Lá no fundo," — fast dolly down the carpet to the back of the room: the glass case, the ball inside
  at(77.6, 'fundo', x => { const s = SA; caseBall(s, 0.2 * x.L); const k = eio(x.u); camAt(x, V(-1, 5.2, 16).lerp(V(5, 5.8, -3), k), V(CX, 6, CZ), 52); needP(x, ballPos, 'bola'); return s; });
  // 78.47 "numa caixa de vidro" — the case close: glass edges catching the light
  at(78.47, 'vidro', x => { const s = SA; caseBall(s, 23.5 + x.L * 0.3); const k = eio(x.u); camAt(x, V(5, 7, -4).lerp(V(8, 7, -7), k), V(CX, 6.2, CZ), 50); needP(x, V(CX, 6.5, CZ + 5), 'vidro'); return s; });
  // 79.61 "tinha uma bola de futebol" — the ball through the front glass, turning slowly
  at(79.61, 'bola', x => { const s = SA; caseBall(s, 23.5 + x.L * 0.35); camAt(x, V(CX - 0.6, 6.0, CZ + 14.5).lerp(V(CX - 0.3, 5.8, CZ + 11.5), eio(x.u)), V(CX, 5.3, CZ), 44); needP(x, ballPos, 'bola'); return s; });
  // 80.75 "do tamanho de um carro," — size comparison on the avenue: the old ball next to a real car, same height
  at(80.75, 'tamcarro', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 20)); const c = P.car; s.add(c); c.position.set(-2.2, 0, 21); c.rotation.set(0, 0.35, 0); const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.set(5.2, 3.2, 17); b.rotation.set(0, 23.6, 0);
    camAt(x, V(1.8, 4.0, 52).lerp(V(1.6, 4.0, 46.5), eio(x.u)), V(1.4, 3.2, 19), 50); needP(x, V(-2.2, 2.6, 21), 'carro'); needP(x, V(5.2, 3.2, 17), 'bola'); return s; });
  // 82.06 "velha e remendada," — extreme close through the glass: the coloured patches with their stitches
  at(82.06, 'remendada', x => { const s = SA; caseBall(s, 23.55 + 0.28 * x.L); camAt(x, V(CX + 1.6, 6.8, CZ + 10.5).lerp(V(CX + 1.1, 6.3, CZ + 8.6), eio(x.u)), V(CX, 5.8, CZ), 40); needP(x, ballPos.clone().add(V(0, 0.5, 2.6)), 'remendos'); return s; });
  // 83.80 "com uma plaquinha," — tilt down to the brass plaque on the pedestal
  at(83.8, 'plaquinha', x => { const s = SA; caseBall(s, 23.8); const k = eio(x.u); camAt(x, V(CX + 1.5, 3.6, CZ + 16).lerp(V(CX + 0.6, 2.8, CZ + 12.5), k), V(CX, 2.1 - 0.8 * k, CZ + 5.6), 42); needP(x, V(CX, 0.85, CZ + 5.7), 'plaquinha'); return s; });
  // 84.75 "1976." — the gold number rises from the plaque, sparkling, ball above
  at(84.75, 'n1976', x => { const s = SA; caseBall(s, 23.8 + 0.2 * x.L); goldN(x, s, P.n1976, V(CX, 3.4, CZ + 8.2), 0.05, 0.75); flash(x, 0.05, 0.12, 0.2); camAt(x, V(CX, 4.6, CZ + 24).lerp(V(CX, 4.8, CZ + 21), eio(x.u)), V(CX, 4.4, CZ + 6), 44); needP(x, V(CX, 3.4, CZ + 8.2), '1976'); return s; });
  // 86.80 "Corri com o robô" — the robot sprints down the avenue toward us, dust at every step
  at(86.8, 'corri', x => { x.noBg = true; const s = W_; const T_ = x.t; sunAt(V(0, 0, -50)); tput(x, R, 0, -110, 0); R.allowObst = 'all'; A.walkT(R, x.L, -0.1, x.d + 0.3, [0, -130], [0, -78], { stride: 38, swing: 0.9, lean: 0.25, knee: 1.3, ramp: 0.3 }); shake(x, 0.12 * A.stomp(R)); const z = R.root.position.z; dust(x, s, V(0, 0.5, z), (T_ * 1.8) % 1, 6, 0.5);
    camAt(x, V(9, 20, z + 72), V(0, 22, z - 10), 56); needR(x); return s; });
  // 88.06 "até a prefeitura" — the robot arrives in front of the town hall (PREFEITURA sign), slowing down
  at(88.06, 'chegou', x => { const s = W_; const T_ = x.t; sunAt(V(-48, 0, -40)); tput(x, R, -14, -40, -Math.PI / 2); R.allowObst = 'all'; A.walkT(R, x.L, -0.6, 0.5, [-4, -40], [-26, -40], { stride: 30 }); shake(x, 0.06 * A.stomp(R));
    camAt(x, V(-4, 7, 36).lerp(V(-7, 7.5, 32), eio(x.u)), V(-36, 19, -40), 62); needR(x); return s; });
  // 88.60 "e perguntei para o prefeito" — over the robot's shoulder: the huge head leans down to the little mayor on his balcony
  at(88.6, 'pergunta', x => { const s = W_; const T_ = x.t; sunAt(V(-48, 0, -40)); tput(x, R, -30, -40, -Math.PI / 2); R.allowObst = 'all'; idle(R, T_); const lk = eo(seg(x.L, 0.05, 0.8)); R.B.torso.rotation.x += 0.35 * lk; R.B.head.rotation.x += 0.35 * lk;
    wput(x, MAY, -58.2, -40, Math.PI / 2, 8.45); MAY.allowObst = new Set(['sacada', 'prefeitura']); alive(MAY, T_); MAY.setFace({ eyes: 'wide', mouth: 'smallo' }); MAY.head.rotation.x += -0.45; MAY.noTitan = true;
    camAt(x, V(-44, 20, 34).lerp(V(-44, 21, 27), eio(x.u)), V(-43, 22, -40), 60); needH(x, MAY, { noOcc: true }); return s; });
  // 89.87 "de onde vinha aquela bola" — the mayor looks up at the robot, "?"
  at(89.87, 'deonde', x => { const s = W_; const T_ = x.t; sunAt(V(-48, 0, -40)); tput(x, R, -30, -40, -Math.PI / 2); R.allowObst = 'all'; idle(R, T_); R.B.torso.rotation.x += 0.35; R.B.head.rotation.x += 0.35;
    wput(x, MAY, -58.2, -40, Math.PI / 2, 8.45); MAY.allowObst = new Set(['sacada', 'prefeitura']); alive(MAY, T_); MAY.setFace({ eyes: 'wide', mouth: 'smallo', browUp: 1 }); MAY.head.rotation.x += -0.3; MAY.noTitan = true; pose15(MAY, 'shrug', gestW(x.L, 0.25, 9), T_); qq(x, s, MAY, 0.4, 1.8);
    faceShot(x, MAY, 11, 0.45, 0.02, 42, { push: 0.12 }); needH(x, MAY); return s; });
  // 91.42 "Ele ficou vermelho" — close: the mayor's face turns red, eyes squeezed, sweat
  at(91.42, 'vermelho', x => { const s = W_; const T_ = x.t; sunAt(V(-48, 0, -40)); wput(x, MAY, -58.2, -40, Math.PI / 2, 8.45); MAY.allowObst = new Set(['sacada', 'prefeitura']); alive(MAY, T_); const r = seg(x.L, 0.45, 0.75); MAY.setFace(r > 0.3 ? { eyes: 'squeeze', mouth: 'wavy', blush: 1, sweat: 1 } : { eyes: 'wide', mouth: 'flat', sweat: 1 }); MAY.head.rotation.x += 0.18 * eo(r); MAY.torso.rotation.x += 0.06 * eo(r); MAY.head.rotation.z += 0.05 * Math.sin(T_ * 7) * r; MAY.noTitan = true;
    faceShot(x, MAY, 7.0, 0.3, 0.04, 40, { push: 0.2, punch: 0.5, pk: 0.18 }); needH(x, MAY); return s; });
  // 92.64 "e contou." — he takes a breath and starts telling, hand on the chest, the light warming up
  at(92.64, 'contou', x => { const s = W_; const T_ = x.t; sunAt(V(-48, 0, -40), 0.25 * x.u); wput(x, MAY, -58.2, -40, Math.PI / 2, 8.45); MAY.allowObst = new Set(['sacada', 'prefeitura']); alive(MAY, T_); MAY.setFace({ eyes: 'sad', mouth: 'smile', blush: 0.6 }); talk(MAY, T_, 1); pose15(MAY, 'shrug', 0.55 * gestW(x.L, 0.05, 9), T_); MAY.head.rotation.z += 0.08; MAY.noTitan = true;
    faceShot(x, MAY, 8.5, -0.25, 0.05, 42, { push: 0.15, orb: 0.05 }); needH(x, MAY); return s; });
  // 93.55 "Há 50 anos," — (memory, warm) the street sign 1976 springs up on the old avenue
  at(93.55, 'hacinq', x => { const s = W_; sunAt(V(0, 0, 0), 0.2); flashB(); dayAt(x, s, '1976', '#7a5a3a', 0, 0, 0.0, 0); camPath(x, V(0, 6.6, 36), V(0, 7.2, 27), V(0, 7.2, 0), V(0, 7.2, 0), 44); needP(x, V(0, 7, 0), 'placa'); return s; });
  // 94.81 "o monstro era um filhote" — the cub wades out of the waves, small and cute, bouncy steps
  at(94.81, 'filhote', x => { x.noBg = true; const s = W_; const T_ = x.t; sunAt(V(0, 0, -312), 0.2); flashB(); tput(x, BB, 0, -334, 0); A.relax(BB); const w = A.walkT(BB, x.L, -0.2, 1.8, [0, -336], [0, -318], { stride: 9, amp: 1 }); BB.root.position.y = -2.2 * (1 - eo(seg(x.L, 0, 1.1))) + 0.25 * Math.abs(Math.sin(T_ * 7)); EYES.baby.set(0.45, 0.5);
    camAt(x, V(5, 4.2, -300).lerp(V(4, 4.6, -304), eio(x.u)), V(0, 6.5, -322), 46); needBB(x); return s; });
  // 96.17 "que saía do mar" — behind the cub: three kids on the beach jump and wave at it
  at(96.17, 'praia', x => { x.noBg = true; const s = W_; const T_ = x.t; sunAt(V(0, 0, -300), 0.2); flashB(); tput(x, BB, -2.5, -314, 0); A.relax(BB); A.walkT(BB, x.L, -0.4, x.d + 0.3, [-2.5, -316], [-2.5, -308], { stride: 9 }); EYES.baby.set(0.45, 0.5);
    [[K[0], 2, -294], [K[1], 7, -295], [K[2], 4.5, -290]].forEach(([c, px, pz], i) => { wput(x, c, px, pz, Math.PI - 0.15); c.noTitan = true; alive(c, T_, 1, i); c.setFace({ eyes: 'happy', mouth: 'grin' }); pose15(c, i === 1 ? 'cheer' : 'clap', gestW(x.L, 0.05 + 0.08 * i, 9), T_); c.hip.position.y += 0.25 * Math.abs(Math.sin(T_ * 7 + i)); c.noFrame = i === 2; });
    camAt(x, V(-8, 7.5, -322).lerp(V(-7, 7, -319), eio(x.u)), V(3.5, 3.5, -293), 50); needH(x, K[0]); needH(x, K[1]); return s; });
  // 96.92 "para jogar bola" — in the stadium: the cub kicks the big ball to a kid, who stops it with his chest
  const pass = (t, t0, a, b, h) => arc(a, b, h, seg(t, t0, t0 + 0.75));
  at(96.92, 'jogar', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.1); flashB(); tput(x, BB, SD.x - 4.5, SD.z, Math.PI / 2); A.relax(BB); A.kick(BB, x.L, 0.25); EYES.baby.set(0.45, 0.5);
    wput(x, K[0], SD.x + 5, SD.z + 1, -Math.PI / 2 - 0.35); K[0].noTitan = true; alive(K[0], T_); K[0].setFace({ eyes: 'happy', mouth: 'laugh' }); pose15(K[0], 'cheer', gestW(x.L, 0.85, 9), T_);
    const b0 = V(SD.x - 1.6, KB, SD.z + 0.6), b1 = V(SD.x + 2.9, KB, SD.z + 0.9); const bp_ = x.L < 0.3 ? b0 : pass(x.L, 0.3, b0, b1, 4); kidBall(s, bp_, -x.L * 8 * (x.L > 0.3 ? 1 : 0));
    camAt(x, V(SD.x - 0.5, 5, SD.z + 23).lerp(V(SD.x + 0.5, 5.2, SD.z + 21), eio(x.u)), V(SD.x + 0.3, 5, SD.z), 64); needBB(x); needH(x, K[0]); return s; });
  // 98.06 "com as crianças no estádio" — crane over the pitch: the cub in the middle, kids running around it, ball flying
  const ring = [[K[0], -8, 7], [K[1], 8, 8], [K[2], -9, -5], [K[3], 9, -6], [K[4], 0, 10], [K[5], 1, -9]];
  at(98.06, 'criancas', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.1); flashB(); tput(x, BB, SD.x, SD.z, 0.6 * Math.sin(T_ * 2)); A.relax(BB); BB.root.position.y = 0.4 * Math.abs(Math.sin(T_ * 5)); A.lookUp(BB, 0.3); EYES.baby.set(0.45, 0.5);
    ring.forEach(([c, dx, dz], i) => { const a = T_ * 0.6 + i; wput(x, c, SD.x + dx + 0.8 * Math.sin(a), SD.z + dz + 0.8 * Math.cos(a), Math.atan2(-dx, -dz)); c.noTitan = true; c.noFrame = true; alive(c, T_, 1, i); c.setFace({ eyes: 'happy', mouth: 'laugh' }); pose15(c, i % 2 ? 'cheer' : 'clap', 0.6 + 0.4 * Math.sin(T_ * 4 + i), T_); c.hip.position.y += 0.3 * Math.abs(Math.sin(T_ * 6 + i)); });
    kidBall(s, arc(V(SD.x - 7, KB, SD.z + 3), V(SD.x + 7, KB, SD.z + 4), 9, (x.L * 0.8) % 1), x.L * 6);
    camAt(x, V(SD.x - 15, 17, SD.z + 21).lerp(V(SD.x - 11, 13, SD.z + 18), eio(x.u)), V(SD.x, 3.5, SD.z), 56); needBB(x); return s; });
  // 99.23 "Um dia," — a boy in an orange shirt with the ball at his feet, hand on top of it (the future mayor)
  at(99.23, 'umdia', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.1); flashB(); wput(x, KM, SD.x - 6, SD.z + 9, 0.25); KM.noTitan = true; alive(KM, T_); KM.setFace({ eyes: 'happy', mouth: 'grin' }); const bp0 = KM.root.position.clone().add(V(2.35, KB, 0.3)); kidBall(s, bp0);
    KM.root.updateMatrixWorld(true); reach(KM, KM.armL, bp0.clone().add(V(-KB * 0.98, 0.25, 0)), 1);
    camAt(x, V(SD.x - 3.6, 3.8, SD.z + 20).lerp(V(SD.x - 3.9, 3.7, SD.z + 17.5), eio(x.u)), V(SD.x - 4.8, 3.0, SD.z + 9), 46); needH(x, KM); return s; });
  // 99.88 "o prefeito, ainda menino," — close on the boy: same glasses-free face, proud hand on the chest
  at(99.88, 'prefmenino', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.1); flashB(); wput(x, KM, SD.x - 6, SD.z + 9, 0.25); KM.noTitan = true; alive(KM, T_); KM.setFace({ eyes: 'happy', mouth: 'smile' }); pose15(KM, 'hips', gestW(x.L, 0.1, 9), T_); kidBall(s, KM.root.position.clone().add(V(2.35, KB, 0.3)));
    faceShot(x, KM, 7.6, -0.15, 0.05, 40, { push: 0.15 }); needH(x, KM); return s; });
  // 101.59 "chutou a bola longe demais." — big kick (profile), the camera tilts up following the ball over the stands
  at(101.59, 'chutou', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.1); flashB(); wput(x, KM, SD.x - 4, SD.z + 9, -Math.PI / 2); KM.noTitan = true; alive(KM, T_, 0.5); const kk = seg(x.L, 0.22, 0.4); KM.legR.piv.rotation.x += (-0.6 * sm(seg(x.L, 0.0, 0.22)) * (1 - kk) + 1.5 * eo(kk) * (1 - sm(seg(x.L, 0.6, 1.0)))); KM.torso.rotation.x += -0.2 * eo(kk); KM.noFrame = x.L > 0.3; KM.setFace(x.L < 0.4 ? { eyes: 'angry', mouth: 'grin' } : { eyes: 'wide', mouth: 'o' });
    const fk = seg(x.L, 0.33, 1.45); const b0 = V(SD.x - 6.6, KB, SD.z + 9), b1 = V(SD.x - 90, 6, SD.z + 9); const bpos = x.L < 0.33 ? b0 : arc(b0, b1, 30, fk); kidBall(s, bpos, fk * 14);
    const bl = V(bpos.x, mix(3.5, bpos.y, 0.75), bpos.z); const look = V(SD.x - 6, 3.5, SD.z + 9).lerp(bl, eo(seg(x.L, 0.3, 0.5))); camAt(x, V(SD.x - 12, 3, SD.z + 21).lerp(V(SD.x - 13, 2.8, SD.z + 20), eio(x.u)), look, 58); if (x.L < 0.3) needH(x, KM); else if (x.L > 0.5) need(x, () => bpos.clone(), 'bola', { noOcc: true }); return s; });
  // 103.04 "Ficou com vergonha de devolver." — ashamed: eyes squeezed, blush, hands behind the back, toe scuffing the grass
  at(103.04, 'vergonha', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.1); flashB(); wput(x, KM, SD.x - 6, SD.z + 14, Math.PI + 0.2); KM.noTitan = true; alive(KM, T_, 1.2); KM.setFace({ eyes: 'squeeze', mouth: 'wavy', blush: 1, sweat: 1 }); pose15(KM, 'behind', 1, T_); KM.head.rotation.x += 0.28; KM.torso.rotation.x += 0.1; KM.legR.piv.rotation.x += -0.25 * Math.sin(T_ * 5) * 0.4;
    faceShot(x, KM, 7.4, -0.25, 0.0, 40, { push: 0.15, orb: 0.06 }); needH(x, KM); return s; });
  // 105.06 "Escondeu." — from behind: the ball hidden behind his back, he glances over his shoulder and sneaks away
  at(105.06, 'escondeu', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0), 0.1); flashB(); wput(x, KM, 0, 0, -Math.PI / 2); walkPath(KM, x.L, -0.3, x.d + 0.6, [1.5, 2], [-2.5, 2]); KM.noTitan = true; alive(KM, T_); KM.setFace({ eyes: 'normal', mouth: 'smallo', sweat: 1 }); KM.torso.rotation.x += 0.22; KM.head.rotation.y += -0.9 * eo(seg(x.L, 0.05, 0.3));
    const b = kidBall(s, KM.root.position.clone().add(V(-2.6, KB, 0)), x.L * 1.4); KM.root.updateMatrixWorld(true); for (const [A_, sz] of [[KM.armR, -1], [KM.armL, 1]]) reach(KM, A_, b.position.clone().add(V(KB * 0.82, 0.4, sz * KB * 0.55)), 1);
    const kp = KM.root.position; camAt(x, V(kp.x - 0.8, 3.6, kp.z + 10 - 1.5 * eio(x.u)), V(kp.x - 1.3, 2.6, kp.z), 52); needH(x, KM); needP(x, b.position, 'bola'); return s; });
  // 105.66 "E o filhote nunca mais achou." — dusk, empty stadium: the cub sniffing the grass alone, "?", then sits down sad
  at(105.66, 'nuncaachou', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.6); flashB(); tput(x, BB, SD.x + 4, SD.z, -Math.PI / 2 + 0.5 * Math.sin(T_ * 1.3)); A.relax(BB); A.sniff(BB, 0.7 * (1 - seg(x.L, 1.5, 2.2)), T_, { bend: 1.2, crouch: 0.8 }); A.lookUp(BB, -0.4 * seg(x.L, 1.5, 2.2)); EYES.baby.set(0.3, 0.5); const h = eyeP(BB); bubble(x, s, FX.q, h.clone().add(V(0, 4, 0)), 0.35, 3.6);
    camAt(x, V(SD.x - 10, 4.5, SD.z + 13).lerp(V(SD.x - 7.5, 4.8, SD.z + 10.5), eio(x.u)), h.clone().add(V(0, -1, 0)), 50); needBB(x); return s; });
  // 107.94 "Eu quebrei a caixa de vidro" — the robot's fist bursts through the open wall: glass explodes (on "quebrei")
  const RX = 30;
  const roomRobot = (x, s, T_) => { tput(x, R, RX, CZ, -Math.PI / 2, -17, s); R.allowObst = 'all'; idle(R, T_); R.live = true; };
  at(107.94, 'quebrei', x => { const s = SA; const T_ = x.t; roomRobot(x, s, T_); caseBall(s, 23.6); const HT = 0.32; A.punchTo(R, 'R', x.L, HT, V(CX + 4.5, 7.5, CZ)); const hit = x.L > HT; SA.userData.glass.visible = !hit; P.shards.burst(V(CX + 4, 6.5, CZ), V(-1, 0.3, 0), seg(x.L, HT, HT + 1.1)); s.add(P.shards); if (hit) flash(x, HT, 0.18, 0.2);
    camPath(x, V(-6, 9, CZ + 20), V(-3, 9, CZ + 17), V(CX + 5, 7, CZ), V(CX + 5, 7, CZ), 54); shake(x, 0.25 * Math.sin(Math.PI * seg(x.L, HT, HT + 0.6))); needP(x, ballPos, 'bola'); return s; });
  // 109.72 "peguei a bola com a mão do robô" — the metal hand closes around the ball and lifts it out
  at(109.72, 'peguei', x => { const s = SA; const T_ = x.t; roomRobot(x, s, T_); SA.userData.glass.visible = false; const k = sm(seg(x.L, 0.5, 1.3)); const tg = V(CX + 1.5, 5.3 + 6 * k, CZ); A.holdTo(R, 'R', tg); const b = caseBall(s, 23.6); b.position.copy(bp(R, 'handR', V(0, 0.2, 0))); b.position.lerp(V(CX, 5.3, CZ), 1 - sm(seg(x.L, 0.3, 0.7)));
    P.shards.burst(V(CX + 4, 6.5, CZ), V(-1, 0.3, 0), 1.0); s.add(P.shards); camPath(x, V(-4, 10, CZ + 22), V(0, 11, CZ + 18), V(CX + 4, 8, CZ), V(CX + 6, 10, CZ), 54); need(x, () => b.position.clone(), 'bola', { noOcc: true }); return s; });
  // 111.32 "e levei até o estádio" — the robot walks toward us holding the ball in front of its chest, the stadium behind the houses
  at(111.32, 'levei', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 150)); tput(x, R, 0, 90, 0); R.allowObst = 'all'; A.walkT(R, x.L, -0.1, x.d + 0.3, [0, 66], [0, 104], { stride: 24, swing: 0.4 }); R.root.rotation.y = Math.PI; const z = R.root.position.z; A.holdTo(R, 'R', V(-3.5, 21, z - 8)); A.holdTo(R, 'L', V(3.5, 21, z - 8)); shake(x, 0.08 * A.stomp(R));
    const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.copy(bp(R, 'handR').add(bp(R, 'handL')).multiplyScalar(0.5)).add(V(0, 1.2, -2.6)); camAt(x, V(12, 12, z - 46), V(0, 22, z), 56); needP(x, b.position, 'bola'); needR(x); return s; });
  // ---- stadium sequence (ball + monster + robot are functions of absolute time) ----
  const ballT = t => { const g = 3.2, r0 = V(SD.x - 22.5, g, SD.z), m0 = V(SD.x + 21, g, SD.z); if (t < 114.3) return r0; if (t < 115.2) return arc(r0, m0, 14, seg(t, 114.3, 115.2)); if (t < 118.84) return m0.clone().add(V(0, 0.8 * Math.abs(Math.sin((t - 115.2) * 5)) * Math.exp(-(t - 115.2)), 0)); if (t < 119.9) return arc(m0, r0, 24, seg(t, 118.84, 119.9)); return r0.clone().add(V(0, Math.max(0, 1.2 * Math.abs(Math.sin((t - 119.9) * 4)) * Math.exp(-(t - 119.9) * 1.5)), 0)); };
  const stad = (x, s, o = {}) => { const t = x.t; const T_ = t; sunAt(V(SD.x, 0, SD.z), o.mood ?? 0); tput(x, R, SD.x - 30, SD.z, Math.PI / 2); R.allowObst = 'all'; idle(R, T_); A.kick(R, t, 114.2);
    tput(x, M, SD.x + 30, SD.z, -Math.PI / 2); A.relax(M); const up = sm(seg(t, 114.9, 116.1)); A.sniff(M, 1 - up, T_, { bend: 1.3, crouch: 1 }); A.lookUp(M, up * (t > 116.1 ? 0.5 : 1) * 0.6); if (t > 118.3) A.headbutt(M, t, 118.8); EYES.monster.set(t >= 116.9 ? Math.min(0.45, 0.12 + 0.7 * seg(t, 116.9, 117.8)) : 0.1, 0.5);
    const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.copy(ballT(t)); b.rotation.set(0, 23.6, t * 3 * (t > 114.3 ? 1 : 0)); return b; };
  // 112.95 "Coloquei no gramado" — low on the grass: the metal hand sets the ball down gently, the monster sniffing far behind
  at(112.95, 'coloquei', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z)); tput(x, R, SD.x - 34, SD.z, Math.PI / 2); R.allowObst = 'all'; idle(R, T_); const k = eio(seg(x.L, 0.05, 0.9)); const tg = V(SD.x - 22.5, 3.2 + 12 * (1 - k), SD.z + 4); A.holdTo(R, 'R', tg); R.B.torso.rotation.x += 0.3 * k; R.B.head.rotation.x += 0.2 * k;
    tput(x, M, SD.x + 30, SD.z, -Math.PI / 2); A.relax(M); A.sniff(M, 1, T_, { bend: 1.3, crouch: 1 }); EYES.monster.set(0.1, 0.6); const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.rotation.set(0, 23.6, 0); b.position.copy(bp(R, 'handR', V(0, -0.4, 0))).lerp(V(SD.x - 22.5, 3.2, SD.z), seg(x.L, 0.75, 1.1)); b.position.y = Math.max(3.2, b.position.y);
    camAt(x, V(SD.x - 10, 4, SD.z + 20).lerp(V(SD.x - 12, 3.6, SD.z + 16), eio(x.u)), b.position.clone().add(V(1, 0.5, 0)), 54); need(x, () => b.position.clone(), 'bola', { noOcc: true }); return s; });
  // 114.20 "e chutei." — the robot's foot hits the ball, the camera whips after it toward the monster
  at(114.2, 'chutei', x => { const s = W_; const b = stad(x, s); const look = V(SD.x - 22, 4, SD.z).lerp(b.position, eo(seg(x.L, 0.05, 0.3))); camAt(x, V(SD.x - 14, 3.4, SD.z + 20).lerp(V(SD.x - 8, 4, SD.z + 19), eio(x.u)), look, 56); shake(x, 0.15 * Math.sin(Math.PI * seg(x.L, 0.05, 0.4))); need(x, () => b.position.clone(), 'bola', { noOcc: true }); return s; });
  // 114.90 "O monstro levantou a cabeça." — in front of the monster: the ball rolls to it, the head rises slowly
  at(114.9, 'levantou', x => { const s = W_; stad(x, s); camAt(x, V(SD.x - 12, 4, SD.z + 17).lerp(V(SD.x - 9, 5, SD.z + 15), eio(x.u)), V(SD.x + 22, 9, SD.z).lerp(eyeP(M), 0.75), 62); needM(x); return s; });
  // 116.88 "Os olhos dele brilharam" — close: the eyes light up (soft glow), push-in
  at(116.88, 'brilharam', x => { const s = W_; stad(x, s); flash(x, 0.3, 0.06, 0.25); const e = eyeP(M), d = faceD(M); d.y = Math.max(-0.1, d.y); camAt(x, e.clone().addScaledVector(d.normalize(), 18 - 5 * x.u).add(V(0, 0.5, 0)), e, 38); needM(x); return s; });
  // 118.40 "e ele rebateu com o focinho" — head-butt! the ball flies back over the pitch
  at(118.4, 'rebateu', x => { x.noBg = x.L > 0.7 && x.L < 1.1; const s = W_; const b = stad(x, s); const look = eyeP(M).add(V(-2, -7, 0)).lerp(b.position, eio(seg(x.L, 0.45, 0.9))); camAt(x, V(SD.x + 6, 9, SD.z + 22).lerp(V(SD.x + 2, 10, SD.z + 21), eio(x.u)), look, 66); shake(x, 0.2 * Math.sin(Math.PI * seg(x.L, 0.4, 0.8))); if (x.L < 0.45) needM(x); else if (x.L > 0.95) need(x, () => b.position.clone(), 'bola', { noOcc: true }); return s; });
  // 120.30 "A cidade inteira desceu do morro" — the whole town runs down the hill toward the stadium
  at(120.3, 'desceu', x => { const s = W_; const T_ = x.t; sunAt(V(80, 0, 120), 0.15); WU.crowdHill.update(T_, 'run', 1, { dx: -0.7, dz: 1, len: 130, sp: 26 }); const k = eio(x.u); camAt(x, V(60, 70, 14).lerp(V(66, 62, 22), k), V(120, 18, 90), 56); needP(x, V(120, 18, 90), 'multidão'); return s; });
  // 121.90 "para assistir." — the touchline packed with people cheering, robot and monster on the pitch behind them
  at(121.9, 'paraassistir', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.3); WU.crowdStad.visible = true; WU.crowdStad.update(T_, 'cheer', 0.9); tput(x, R, SD.x - 30, SD.z, Math.PI / 2); idle(R, T_); R.allowObst = 'all'; tput(x, M, SD.x + 30, SD.z, -Math.PI / 2); A.relax(M); A.breathe(M, T_); A.lookUp(M, 0.3); EYES.monster.set(0.4, 0.6); const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.copy(V(SD.x - 16, 3.2, SD.z));
    camAt(x, V(SD.x - 8, 4, SD.z + 12).lerp(V(SD.x - 4, 4.5, SD.z + 13), eio(x.u)), V(SD.x + 4, 5, SD.z + 36), 58); needP(x, V(SD.x + 2, 3, SD.z + 36), 'torcida'); return s; });
  // 123.06 "Um robô e um monstro jogando bola" — passing the ball back and forth, golden light
  const play = (x, s, mood = 0.8) => { const t = x.t; const P0 = 2.4, ph = ((t - 123.1) % P0 + P0) % P0; sunAt(V(SD.x, 0, SD.z), mood); tput(x, R, SD.x - 30, SD.z, Math.PI / 2); R.allowObst = 'all'; idle(R, t); A.kick(R, ph, 0.3); tput(x, M, SD.x + 30, SD.z, -Math.PI / 2); A.relax(M); A.breathe(M, t); A.headbutt(M, ph, 1.5); M.B.head.rotation.x += 0.1; EYES.monster.set(0.5, 0.6);
    const r0 = V(SD.x - 22.5, 3.2, SD.z), m0 = V(SD.x + 21, 3.2, SD.z); const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.copy(ph < 0.4 ? r0 : ph < 1.5 ? arc(r0, m0, 14, seg(ph, 0.4, 1.5)) : arc(m0, r0, 20, seg(ph, 1.62, 2.4))); b.rotation.set(0, 23.6, t * 5); WU.crowdStad.visible = true; WU.crowdStad.update(t, 'cheer', 0.9); return b; };
  at(123.06, 'jogando', x => { const s = W_; play(x, s); camAt(x, V(SD.x + 104, 52, SD.z + 44).lerp(V(SD.x + 96, 48, SD.z + 40), eio(x.u)), V(SD.x, 14, SD.z), 50); needR(x); needM(x); return s; });
  // 124.16 "jogando bola" — from high above the stands: the whole pitch, the ball arcing between the two giants
  at(124.16, 'jogando2', x => { const s = W_; const b = play(x, s); camAt(x, V(SD.x - 66, 44, SD.z + 16).lerp(V(SD.x - 64, 42, SD.z + 12), eio(x.u)), V(SD.x + 22, 16, SD.z), 54); needR(x); needM(x); return s; });
  // 125.30 "até o pôr do sol" — low behind the robot, the sun going down behind the monster
  at(125.3, 'jogando3', x => { const s = W_; play(x, s, 1.0); camAt(x, V(SD.x + 40, 10, SD.z + 14).lerp(V(SD.x + 34, 14, SD.z + 10), eio(x.u)), V(SD.x - 4, 14, SD.z - 4), 58); needR(x); return s; });
  // 126.17 "pôr do sol" — HIM in the cockpit laughing, orange light on the face
  at(126.17, 'sol', x => { const T_ = x.t; sunAt(V(0, 0, 0), 1.0); tput(x, R, 0, 0, 0); idle(R, T_); const cb = cabin(x, N, false); alive(N, T_, 1); N.setFace({ eyes: 'happy', mouth: 'laugh' }); padHold(x, N, 1); N.head.rotation.x += -0.15; N.hip.position.y += 0.06 * Math.abs(Math.sin(T_ * 9)); for (const b of ['a', 'b', 'x', 'y']) P.pad.press(b, Math.max(0, Math.sin(T_ * 6 + b.charCodeAt(0)))); grade.tint.value.set(1.08, 0.98, 0.9);
    cabCam(x, cb, V(0.9, 1.2, 4.6).lerp(V(0.6, 1.15, 3.9), eio(x.u)), V(0, 1.2, -0.9), 46); needH(x, N); return W_; });
  // 126.87 "No fim, o monstro" — sunset: the monster looks down at the ball at its feet
  at(126.87, 'nofim', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 1.0); WU.crowdStad.visible = true; WU.crowdStad.update(T_, 'cheer', 0.5); tput(x, M, SD.x + 6, SD.z, -Math.PI / 2); A.relax(M); A.breathe(M, T_); M.B.neck.rotation.x += 0.25; M.B.head.rotation.x += 0.3; EYES.monster.set(0.4, 0.6); const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.set(SD.x - 12, 3.2, SD.z + 1); b.rotation.set(0, 23.6, 0);
    camAt(x, V(SD.x - 38, 9, SD.z + 28).lerp(V(SD.x - 35, 10, SD.z + 26), eio(x.u)), V(SD.x - 4, 13.5, SD.z), 72); needM(x); needP(x, b.position, 'bola'); return s; });
  // 127.78 "pegou a bola com a boca" — profile: it bends down, takes the ball in its mouth (on "boca") and rises
  at(127.78, 'bocabola', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 1.0); tput(x, M, SD.x + 6, SD.z, -Math.PI / 2); A.relax(M); const dn = eio(seg(x.L, 0.0, 0.95)) * (1 - 0.75 * eio(seg(x.L, 1.08, 1.37))); A.sniff(M, dn, T_ * 0.2, { bend: 1.3, crouch: 1 }); EYES.monster.set(0.4, 0.6);
    const g0 = V(SD.x - 12, 3.2, SD.z + 1); const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.rotation.set(0, 23.6, 0); const att = seg(x.L, 0.85, 1.04); b.position.copy(g0.lerp(mouthM(M), att)); b.position.y = Math.max(3.2, b.position.y);
    camAt(x, V(SD.x - 34, 13, SD.z + 33).lerp(V(SD.x - 30, 14, SD.z + 31), eio(x.u)), b.position.clone().lerp(eyeP(M), 0.42), 64); needM(x); need(x, () => b.position.clone(), 'bola', { noOcc: true, box: [-0.86, 0.86, -0.85, 0.9] }); return s; });
  // 129.15 "e voltou para o mar." — from behind, sunset: it wades back into the sea, the ball in its mouth
  at(129.15, 'mar', x => { x.noBg = true; const s = W_; const T_ = x.t; sunAt(V(0, 0, -300), 1.0); tput(x, M, 0, -290, Math.PI); A.relax(M); A.walkT(M, x.L, -0.3, x.d + 0.3, [0, -296], [0, -330], { stride: 40, amp: 0.8 }); M.root.position.y = -Math.max(0, (Math.abs(M.root.position.z) - 312) * 0.9); M.B.neck.rotation.x += 0.1; EYES.monster.set(0.4, 0.6);
    const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.copy(mouthM(M)); const z = M.root.position.z; camAt(x, V(20, 9, z + 46), V(0, 24, z - 6), 56); need(x, () => b.position.clone(), 'bola', { noOcc: true }); return s; });
  // 130.26 "Nesta cidade," — callback to the opening: HIM walking down the avenue at sunset, happy
  at(130.26, 'callback', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0), 1.0); wput(x, N, 0, 0, 0); walkPath(N, x.L, -0.6, 1.4, [0, -4], [0, 3]); alive(N, T_); N.setFace({ eyes: 'happy', mouth: 'smile' }); const z = N.root.position.z; shot(x, V(0, 4.4, z), V(0.22, 0.02, 1), 9.5, 46, { push: 0.1, orb: 0.05 }); needH(x, N); return s; });
  // 131.61 "todo ano," — the TODO ANO sign springs up
  at(131.61, 'todoano3', x => { const s = W_; sunAt(V(0, 0, 0), 1.0); dayAt(x, s, 'TODO ANO', '#e8283a', 0, 0, 0.0, 0); camPath(x, V(0, 6.5, 36), V(0, 7.2, 28), V(0, 7.2, 0), V(0, 7.2, 0), 44); needP(x, V(0, 7, 0), 'placa'); return s; });
  // 132.33 "um monstro atacava." — the monster on the horizon at the end of the avenue, roaring
  at(132.33, 'horizonte', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -100), 1.0); tput(x, M, 0, -125, 0); idle(M, T_); A.roar(M, seg(x.L, 0.2, 0.7), T_); EYES.monster.set(0.5, 0.6); camAt(x, V(-2, 4, 18).lerp(V(-1, 5, 12), eio(x.u)), V(0, 22, -80), 52); needM(x); return s; });
  // 133.52 "Ele só queria a bola de volta." — HIM on the beach turns to us, smiles and waves; far behind, the monster in the sea with its ball
  at(133.52, 'final', x => { x.noBg = true; const s = W_; const T_ = x.t; sunAt(V(0, 0, -280), 1.0); wput(x, N, 0, -270, Math.PI); alive(N, T_); const tr = eio(seg(x.L, 0.2, 0.9)); N.root.rotation.y = mix(Math.PI, 0, tr); N.setFace({ eyes: 'happy', mouth: 'grin' }); wave(N, x.L, 0.9, 1.9, T_);
    tput(x, M, 28, -400, -0.3, -16); A.relax(M); A.breathe(M, T_); EYES.monster.set(0.4, 0.6); const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.copy(mouthM(M)); const z = N.root.position.z; shot(x, V(0, 4.6, z), V(0.2, 0.03, 1), 10, 44, { push: 0.1, orb: -0.04 }); needH(x, N); return s; });
  const DUR = 135.44; return { SHOTS: SHOTS_, DUR }; }
