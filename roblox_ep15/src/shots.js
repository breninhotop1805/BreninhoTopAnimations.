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
  const flashback = () => { tint(1.06, 0.95, 0.8); grade.vig.value = 0.6; grade.sat.value = 1.35; };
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
  const splash = (x, s, p, k, sz = 6) => { const g = FX.water; s.add(g); g.position.copy(p); g.children.forEach(d => { const ph = Math.min(1, k * 1.0 + 0.0), r = sz * (0.2 + d.userData.r) * ph * 1.2; const hh = sz * 1.6 * Math.sin(ph * Math.PI) * (0.4 + d.userData.r); d.position.set(Math.cos(d.userData.a) * r, hh, Math.sin(d.userData.a) * r); d.scale.set(3, 3 * (1 + d.userData.r), 3); d.material.opacity = 0.75 * (1 - ph * 0.7) * (k > 0 ? 1 : 0); d.visible = k > 0 && k < 1.4; }); };
  const dayAt = (x, s, text, bg, px, pz, a = 0, ry = 0) => { const d = P.day; s.add(d); d.position.set(px, 0, pz); d.rotation.y = ry; d.set(text, bg); const k = springE(seg(x.L, a, a + 0.4)); d.scale.setScalar(Math.max(0.01, k)); return d; };
  // aim of a hero/kid/adult at a world point
  const turnTo = (c, p, w = 1) => { const t = Math.atan2(p.x - c.root.position.x, p.z - c.root.position.z); c.root.rotation.y = mix(c.root.rotation.y, t, w); };
  // character seated in the cockpit (head bone of the robot): hides robot head meshes, cabin follows the bone. Returns the cabin.
  const cabin = (x, c = N, hold = true, w = 1) => { A.headVisible(R, false); R.root.updateMatrixWorld(true); const cb = P.cabin; cb.visible = true; W_.add(cb); A.followHead(cb, R); cb.updateMatrixWorld(true);
    const fl = cb.localToWorld(V(0, -2.85, -0.9)); const e = new THREE.Euler().setFromQuaternion(cb.getWorldQuaternion(new THREE.Quaternion()), 'YXZ'); put(x, W_, c, fl.x, fl.z, e.y, 0); sit15(c, SC.seat, w); c.root.position.y = fl.y; c.noTitan = true; c.allowObst = new Set(['cabine']); c.noFrame = false;
    c.root.updateMatrixWorld(true); if (hold) padHold(x, c); return cb; };
  const padHold = (x, c, sc = 1, off = V(0, 1.0, 1.15)) => { c.root.updateMatrixWorld(true); const pd = P.pad; W_.add(pd); pd.scale.setScalar(sc); pd.position.copy(c.torso.localToWorld(off.clone())); pd.rotation.set(-0.45, c.root.rotation.y, 0, 'YXZ'); pd.updateMatrixWorld(true);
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
  // ======================= SHOTS 0 – 34 s =======================
  const SUNP = V(0, 0, 0);
  // 0.00 "Nesta cidade," — HIM walking toward us on the avenue, the green monster looming behind the houses
  at(0.0, 'abertura', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); wput(x, N, 0, 0, 0); walkPath(N, x.L, -0.6, 2.4, [0, -5], [0, 4]); alive(N, T_); N.setFace({ eyes: 'wide', mouth: 'smallo', browUp: 1 });
    tput(x, M, 0, -120, 0); idle(M, T_); A.roar(M, seg(x.L, 0.2, 0.9) * 0.4, T_); const z = N.root.position.z; shot(x, V(0, 4.4, z), V(0.22, 0.02, 1), 9.5, 46, { push: 0.1, orb: 0.05 }); return s; });
  // 1.00 "todo ano" — the sign (insert)
  at(1.0, 'todoano', x => { const s = W_; sunAt(V(0, 0, 0)); dayAt(x, s, 'TODO ANO', '#e8283a', 0, 0, 0, 0); shot(x, V(0, 7.0, 0), V(0.12, 0.0, 1), 36, 44, { push: 0.25 }); return s; });
  // 1.90 "monstro gigante ataca" — the monster roars, low angle, walking
  at(1.9, 'monstro', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -50)); tput(x, M, 0, -70, 0); idle(M, T_); A.walkT(M, x.L, 0, 1.2, [0, -80], [0, -62], { stride: 40 }); A.roar(M, seg(x.L, 0.15, 0.8), T_); shake(x, 0.12 * A.stomp(M));
    const hz = bp(M, 'head'); shot(x, V(0, 30, hz.z), V(0.1, -0.35, 1), 62, 55, { push: 0.1, tilt: 8 }); return s; });
  // 3.44 "uma criança é sorteada" — the raffle drum
  at(3.44, 'sorteio', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); const rf = P.raffle; s.add(rf); rf.position.set(0, 0, 0); rf.userData.drum.rotation.x = T_ * 4.5; rf.userData.knob.position.y = 3.2 + 0.5 * Math.sin(T_ * 4.5); rf.userData.knob.position.z = 0.5 * Math.cos(T_ * 4.5);
    wput(x, K[0], -5.6, 6.0, -0.2); wput(x, K[1], 5.6, 6.2, 0.2); wput(x, A1, 0.2, 9.0, 0); K[0].noFrame = K[1].noFrame = A1.noFrame = true; for (const [c, i] of [[K[0], 0], [K[1], 1], [A1, 2]]) { alive(c, T_, 1, i); c.setFace({ eyes: 'wide', mouth: 'smallo' }); pose15(c, 'handsHead', 0.0); }
    pose15(K[0], 'cheer', 0.8, T_); pose15(K[1], 'clap', 0.8, T_); confetti(x, s, V(0, 0, 0), seg(x.L, 0.9, 1.1));
    camPath(x, V(-3.0, 4.6, 21), V(0.5, 4.6, 15.5), V(0, 3.6, 0), V(0, 3.6, 0), 46); return s; });
  // 5.00 "pilotar o robô gigante" — robot reveal: tilt up from the feet
  at(5.0, 'robo', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); tput(x, R, 0, 0, 0); idle(R, T_); const c = eio(x.u); camAt(x, V(5, 2.4, 22).lerp(V(2, 3.0, 17), c), V(0, 4, 0).lerp(V(0, 36, 0), c), 54); return s; });
  // 6.45 "contra ele" — robot (back to us) facing the monster in the distance
  at(6.45, 'contra', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -20)); tput(x, R, 0, 12, Math.PI); idle(R, T_); tput(x, M, 0, -95, 0); idle(M, T_); A.roar(M, seg(x.L, 0.1, 0.5), T_); const c = eio(x.u); camAt(x, V(2, 40, 60).lerp(V(0, 36, 50), c), V(0, 28, -40), 52); return s; });
  // 7.30 "Este ano," — HIM, worried, the ticket
  at(7.3, 'esteano', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); wput(x, N, 0, 6, Math.PI); N.setFace({ eyes: 'normal', mouth: 'wavy', sweat: 1 }); alive(N, T_); pose15(N, 'holdFront', 1, T_); const cx = 1.0 * Math.sin(x.L * 0.9);
    shot(x, headP(N, -0.6), V(0.12, 0.06, -1).normalize(), 6.5, 40, { push: 0.15, orb: 0.07 }); return s; });
  // 8.07 "sortearam eu," — HIM points at himself, shocked
  at(8.07, 'sorteado', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); wput(x, N, 0, 6, Math.PI + 0.2); alive(N, T_); pose15(N, 'chest', seg(x.L, 0.1, 0.4), T_); N.setFace(x.L < 0.2 ? { eyes: 'wide', mouth: 'o' } : { eyes: 'shock', mouth: 'o', sweat: 1 }); startle(N, x.L, 0.1, 1.0); ex(x, s, N, 0.25);
    MAY.noFrame = true; wput(x, MAY, 6.5, 10, Math.PI + 0.9); alive(MAY, T_, 1, 3); MAY.setFace({ eyes: 'happy', mouth: 'grin' }); pose15(MAY, 'cheer', 0.7, T_); flash(x, 0.1, 0.22, 0.2);
    shot(x, headP(N, -0.9), V(-0.15, 0.04, -1).normalize(), 8.5, 42, { push: 0.2, punch: 0.1 }); return s; });
  // 8.90 "e eu nunca ganhei" — HIM on the sofa
  at(8.9, 'sofa', x => { const s = TVs; const T_ = x.t; TU.tv('game', T_); put(x, s, N, 0, 5.6, Math.PI); sit15(N, 1.35); N.allowObst = new Set(['sofá', 'sofa', 'almofada', 'tapete']); alive(N, T_, 0.8); padHold(x, N, 0.5, V(0, 0.55, 1.0)); N.setFace({ eyes: 'squeeze', mouth: 'grimace', sweat: 1 }); N.torso.rotation.z += 0.05 * Math.sin(T_ * 9);
    camPath(x, V(-3, 4.4, -3.5), V(-1.5, 4.0, -4.6), V(0, 3.2, 6), V(0, 3.0, 6), 52); return s; });
  // 10.05 "nem no videogame" — the screen: GAME OVER (HIM's back in front)
  at(10.05, 'gameover', x => { const s = TVs; const T_ = x.t; TU.tv('over', T_); put(x, s, N, 0, 5.6, Math.PI); sit15(N, 1.35); N.allowObst = new Set(['sofá', 'sofa', 'almofada', 'tapete']); alive(N, T_, 0.6); padHold(x, N, 0.5, V(0, 0.55, 1.0)); N.noFrame = true; N.torso.rotation.x += 0.16; N.head.rotation.x += 0.2; N.setFace({ eyes: 'sad', mouth: 'frown' });
    camPath(x, V(3.2, 3.6, 9.5), V(1.4, 3.4, 4.5), V(0, 3.9, -9), V(0, 3.9, -9), 46); return s; });
  // 11.27 "Aqui," — the town, banner over the avenue (establishing)
  at(11.27, 'aqui', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 10)); const b = P.banner; s.add(b); b.position.set(0, 0, 0);
    [[A1, -8, 8, 0.4], [A2, 9, 14, -0.4], [K[2], -4, 18, 0.2], [K[3], 5, 22, -0.3], [BAK, -12, 26, 0.3]].forEach(([c, px, pz, ry], i) => { wput(x, c, px, pz, ry + Math.PI); walkPath(c, x.L, -0.3, x.d + 1, [px, pz], [px * 0.7, pz - 6]); alive(c, T_, 1, i); c.setFace({ eyes: 'happy', mouth: 'smile' }); c.noFrame = true; });
    const k = eio(x.u); camAt(x, V(24, 60, 90).lerp(V(14, 36, 70), k), V(0, 14, 0), 48); return s; });
  // 11.74 "a Semana do Monstro é quase um feriado" — banner close, people cheering, confetti
  at(11.74, 'semana', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 8)); const b = P.banner; s.add(b); b.position.set(0, 0, 0); confetti(x, s, V(0, 0, 4), 1, 12, 20);
    [[K[0], -4, 7, 0.3], [K[1], 4, 8, -0.3], [A1, -9, 12, 0.5], [A2, 8, 13, -0.5]].forEach(([c, px, pz, ry], i) => { wput(x, c, px, pz, ry + Math.PI); alive(c, T_, 1, i); c.setFace({ eyes: 'happy', mouth: 'grin' }); pose15(c, i % 2 ? 'cheer' : 'clap', seg(x.L, 0.2 + i * 0.1, 0.6 + i * 0.1), T_); c.noFrame = true; });
    camPath(x, V(2, 5.5, 40), V(0, 9, 30), V(0, 12, 0), V(0, 18, 0), 56); return s; });
  // 14.07 "A padaria vende pão em formato de monstro" — the baker holds up a monster bread
  at(14.07, 'padaria', x => { const s = W_; const T_ = x.t; sunAt(V(-24, 0, 36)); wput(x, BAK, -20.5, 32.5, Math.PI / 2 + 0.1); alive(BAK, T_); BAK.setFace({ eyes: 'happy', mouth: 'grin' }); pose15(BAK, 'cheer', seg(x.L, 0.1, 0.5), T_); const hp = hand(BAK, 'R'); const b = P.bread1; s.add(b); b.position.copy(hp).add(V(0, 0.6, 0)); b.scale.setScalar(1.1); b.rotation.y = Math.PI / 2;
    camPath(x, V(-4, 5.4, 38), V(-8, 5.2, 36), V(-24, 4.6, 33.5), V(-24, 5.0, 33.5), 46); return s; });
  // 15.20 "em formato de monstro" — bread table close
  at(15.2, 'paes', x => { const s = W_; const T_ = x.t; sunAt(V(-24, 0, 38)); [[P.bread1, 36.6], [P.bread2, 37.6], [P.bread3, 38.6]].forEach(([b, z], i) => { s.add(b); b.position.set(-23.8, 2.5, z); b.rotation.y = Math.PI / 2 + 0.2 * Math.sin(T_ * 2 + i); b.scale.setScalar(1.0); });
    camPath(x, V(-14, 5.2, 41.0), V(-16, 4.6, 40.0), V(-23.8, 4.0, 37.6), V(-23.8, 3.8, 37.6), 46); return s; });
  // 16.52 "a escola fecha" — kids run out, the gate closes, FECHADO
  at(16.52, 'escola', x => { const s = W_; const T_ = x.t; sunAt(V(40, 0, 66)); WU.gate.set(eo(seg(x.L, 0.2, 1.5))); [[K[4], 0], [K[5], 1], [K[6], 2]].forEach(([c, i]) => { wput(x, c, 0, 0, -Math.PI / 2); walkPath(c, x.L, -0.2, 1.8, [42, 60 + i * 5.5], [26, 64 + i * 6], { run: 1 }); alive(c, T_, 1, i); c.setFace({ eyes: 'happy', mouth: 'grin' }); c.noFrame = true; });
    camPath(x, V(24, 5.4, 78), V(30, 5.4, 74), V(47, 3.4, 66), V(47, 3.6, 66), 50); return s; });
  // 17.62 "todo mundo assiste do alto do morro" — the hill with the crowd
  at(17.62, 'morro', x => { const s = W_; sunAt(V(120, 0, 50)); WU.crowdHill.update(x.t, 'cheer', 0.5); const k = eio(x.u); camAt(x, V(60, 10, 28).lerp(V(84, 13, 38), k), V(150, 38, 50), 56); return s; });
  // 19.52 "comendo pipoca" — kids on the hilltop eating popcorn
  at(19.52, 'pipoca', x => { const s = W_; const T_ = x.t; const h = WU.hillTop; sunAt(h); WU.crowdHill.update(x.t, 'sit', 0.2);
    [[K[0], -3.4, 0.4, P.pop1], [K[1], 0, -0.2, P.pop2], [K[2], 3.4, 0.3, P.pop3]].forEach(([c, dx, dz, pop], i) => { wput(x, c, h.x + dx, h.z + dz, -dx * 0.05, 39.4); alive(c, T_, 1, i); const hp = hand(c, 'L'); const mouth = mouthP(c); const k = 0.5 + 0.5 * Math.sin(T_ * 4.5 + i * 2); reach(c, c.armL, hp.clone().lerp(mouth, 0.0), 0); const tg = V(-0.1, 1.5, 0.6); reach(c, c.armR, c.torso.localToWorld(V(-0.35, 1.2 + 0.9 * k, 0.75)), 1); pop.removeFromParent(); s.add(pop); pop.position.copy(c.torso.localToWorld(V(0.4, 0.9, 0.9))); pop.scale.setScalar(1.0); c.setFace({ eyes: 'happy', mouth: k > 0.6 ? 'laugh' : 'smile' }); c.noTitan = true; c.noFrame = true; });
    sparks(x, s, V(h.x, h.y + 1, h.z), { r: 5, size: 0.35, col: '#fff0b0', up: 3, speed: 0.6 });
    camPath(x, V(h.x - 1.0, h.y + 5.2, h.z + 12.5), V(h.x + 1.0, h.y + 5.0, h.z + 9.8), V(h.x, h.y + 4.6, h.z), V(h.x, h.y + 4.6, h.z), 46); return s; });
  // 21.16 "O robô é controlado por um controle de videogame" — HIM in the cockpit with the big gamepad
  at(21.16, 'controle', x => { const T_ = x.t; sunAt(V(0, 0, 0)); tput(x, R, 0, 0, 0); idle(R, T_); const cb = cabin(x, N, false); alive(N, T_, 0.8); const pd = padHold(x, N, 1); N.setFace({ eyes: 'normal', mouth: 'smile' }); P.pad.press('b', 0.5 + 0.5 * Math.sin(T_ * 6)); lookTo(N, pd.position, 0.6);
    cabCam(x, cb, V(1.3, 0.6, 3.6).lerp(V(0.8, 0.5, 3.0), eio(x.u)), V(0, 0.2, -0.9), 54); return W_; });
  // 22.60 "um controle de videogame" — the pad up close
  at(22.6, 'pad', x => { const T_ = x.t; sunAt(V(0, 0, 0)); tput(x, R, 0, 0, 0); idle(R, T_); const cb = cabin(x, N, false); alive(N, T_, 0.8); const pd = padHold(x, N, 1); for (const b of ['a', 'b', 'x', 'y']) P.pad.press(b, Math.max(0, Math.sin(T_ * 7 + b.charCodeAt(0))));
    N.noFrame = true; cabCam(x, cb, V(0.2, 0.2, 2.6).lerp(V(0.1, 0.0, 2.1), eio(x.u)), cb.worldToLocal(pd.position.clone()), 52); return W_; });
  // 24.0 "com o botão de pular quebrado" — the jump button hanging on a spring
  at(23.98, 'quebrado', x => { const T_ = x.t; sunAt(V(0, 0, 0)); tput(x, R, 0, 0, 0); idle(R, T_); const cb = cabin(x, N, false); alive(N, T_, 0.8); const pd = padHold(x, N, 1); P.pad.broken(springE(seg(x.L, 0.1, 0.6)) * (1 + 0.1 * Math.sin(T_ * 14) * (1 - seg(x.L, 0.6, 1.2)))); N.setFace({ eyes: 'wide', mouth: 'o' });
    N.noFrame = true; cabCam(x, cb, V(-0.4, 0.2, 2.5), cb.worldToLocal(pd.localToWorld(V(0.5, 0.15, 0.1))), 44); return W_; });
  // 25.05 hero hammers the dead button, nothing happens
  at(25.0, 'martela', x => { const T_ = x.t; sunAt(V(0, 0, 0)); tput(x, R, 0, 0, 0); idle(R, T_); const cb = cabin(x, N, false); alive(N, T_, 0.6); const pd = padHold(x, N, 1); P.pad.broken(1); N.setFace({ eyes: 'squeeze', mouth: 'grimace', sweat: 1 }); N.head.rotation.y += 0.12 * Math.sin(T_ * 30) * 0.2; N.torso.rotation.x += 0.1 + 0.06 * Math.sin(T_ * 18);
    cabCam(x, cb, V(1.0, 0.7, 3.6), V(0, 0.4, -0.9), 50); return W_; });
  // 25.66 "O piloto do ano passado tropeçou" — the robot walks east and trips
  at(25.66, 'tropecou', x => { const s = W_; const T_ = x.t; sunAt(V(20, 0, -67)); tput(x, R, 0, -67, Math.PI / 2); R.allowObst = 'all'; const wk = A.walkT(R, x.L, -0.3, 0.9, [-6, -67], [12, -67], { stride: 22, face: false }); R.root.rotation.y = Math.PI / 2; A.stumble(R, x.L, 0.7, 0.9); A.fall(R, seg(x.L, 1.15, 2.1), { dir: 1, angle: 1.55 }); R.root.rotation.y = Math.PI / 2;
    camAt(x, V(-14, 44, 12).lerp(V(-8, 42, 6), eio(x.u)), V(14, 22, -67), 50); return s; });
  // 27.56 "derrubou a torre da igreja" — the tower topples
  at(27.56, 'torre', x => { x.noBg = true; const s = W_; const T_ = x.t; sunAt(V(64, 0, -67)); WU.towerFall(eo(seg(x.L, 0.15, 1.5))); dust(x, s, V(64, 2, -67), seg(x.L, 0.3, 1.9), 9); R.allowObst = 'all'; tput(x, R, 20, -67, Math.PI / 2); A.fall(R, 1, { dir: 1, angle: 1.55 }); R.root.rotation.y = Math.PI / 2; R.root.position.set(20, 0, -67); R.live = false;
    camPath(x, V(40, 40, 14), V(46, 36, 8), V(64, 28, -67), V(66, 24, -67), 52); shake(x, 0.12 * Math.sin(x.L * 3)); return s; });
  // 29.18 "O de dois anos atrás apertou o botão errado" — a kid pilot jabs the wrong button
  at(29.18, 'errado', x => { const T_ = x.t; sunAt(V(0, 0, 0)); tput(x, R, 0, 0, 0); idle(R, T_); const kid = K[2]; const cb = cabin(x, kid, false); alive(kid, T_, 0.8); const pd = padHold(x, kid, 1, V(0, 0.9, 1.1)); const k = eo(seg(x.L, 1.1, 1.3)); P.pad.press('b', k); kid.setFace(x.L < 1.1 ? { eyes: 'squeeze', mouth: 'smile' } : { eyes: 'shock', mouth: 'o', sweat: 1 }); startle(kid, x.L, 1.2, 0.5);
    cabCam(x, cb, V(1.0, 0.7, 3.4), V(0, 0.3, -0.9), 50); return W_; });
  // 31.86 "e o robô dançou a luta inteira" — robot dancing in front of the confused monster
  at(31.86, 'danca', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); tput(x, R, 0, 8, 0); idle(R, T_); A.dance(R, T_, 1); tput(x, M, 0, -48, 0); idle(M, T_); M.B.head.rotation.z += 0.18; M.B.head.rotation.y += 0.2 * Math.sin(T_ * 1.5); qq(x, s, N, 99);
    const k = eio(x.u); camAt(x, V(0, 4, 50).lerp(V(5, 6, 44), k), V(0, 22, 8), 54); return s; });
  at(33.1, 'danca2', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); tput(x, R, 0, 8, 0); idle(R, T_); A.dance(R, T_ + 0.4, 1); dust(x, s, V(0, 0, 8), (T_ * 2) % 1, 6, 0.5);
    camPath(x, V(-26, 3, 38), V(-20, 6, 30), V(0, 18, 8), V(0, 22, 8), 56); return s; });
  // ======================= SHOTS 34 – 75 s =======================
  const goldN = (x, s, obj, p, a, sc = 1) => { if (x.L < a) return; s.add(obj); obj.position.copy(p); const k = springE(seg(x.L, a, a + 0.4)); obj.scale.setScalar(Math.max(0.01, sc * k)); obj.lookAt(camera.position.x, p.y, camera.position.z); sparks(x, s, p.clone().add(V(0, -1, 0)), { r: 3, size: 0.5, col: '#ffe08a', up: 4, amt: cl(k) }); };
  // 34.20 "Na segunda," — the weekday sign, HIM beside it
  at(34.2, 'segunda', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); dayAt(x, s, 'SEGUNDA', '#2a62d8', 0, 0, 0.05, 0); wput(x, N, 5.6, 3, Math.PI - 0.3); alive(N, T_); N.setFace({ eyes: 'happy', mouth: 'smile' }); pose15(N, 'hips', 1, T_); N.noFrame = true; camPath(x, V(-3, 6.4, 34), V(0, 7.4, 27), V(1, 6.5, 0), V(1.5, 7, 0), 46); return s; });
  // 35.18 "eu fui treinar" — HIM walks toward the robot, camera behind him looking up
  at(35.18, 'treinar', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -10)); tput(x, R, 0, -20, 0); idle(R, T_); wput(x, N, 0, 0, Math.PI); N.noFrame = true; walkPath(N, x.L, -0.3, 1.7, [3, 40], [0, 22]); alive(N, T_); N.setFace({ eyes: 'happy', mouth: 'grin' }); const z = N.root.position.z; N.noTitan = true;
    shot(x, V(0, 18, z - 6), V(0.1, -0.12, 1), 34, 56, { push: 0.1 }); return s; });
  // 35.97 "Andei três passos" — three steps (1, 2, 3 as gold numbers on each footfall)
  at(35.97, 'passos', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 10)); tput(x, R, 0, 0, 0); idle(R, T_); A.walkT(R, x.L, 0, 1.45, [0, 0], [0, 21], { stride: 14, face: false, swing: 0.5 }); R.root.rotation.y = 0;
    [[0.25, P.n1, -9], [0.72, P.n2, 0], [1.2, P.n3, 9]].forEach(([a, o, dx]) => goldN(x, s, o, V(dx, 34, R.root.position.z + 22), a, 0.7));
    camAt(x, V(0, 22, 64).lerp(V(0, 24, 56), eio(x.u)), V(0, 20, 14), 58); return s; });
  // 37.41 "e caí dentro do lago" — robot falls into the lake
  at(37.41, 'lago', x => { const s = W_; const T_ = x.t; const L0 = WD.lake; sunAt(V(L0.x, 0, L0.z)); tput(x, R, L0.x, L0.z - 34, 0); R.allowObst = 'all'; const f = seg(x.L, 0.2, 1.15); A.stumble(R, x.L, 0.0, 0.6); A.fall(R, f, { dir: 1, angle: 1.52 }); R.root.position.y = -3 * f; R.root.position.z = L0.z - 34 + 24 * eo(f);
    splash(x, s, V(L0.x, 0.3, L0.z - 8), seg(x.L, 1.0, 2.0), 10); camAt(x, V(L0.x - 64, 18, L0.z - 40).lerp(V(L0.x - 56, 16, L0.z - 36), eio(x.u)), V(L0.x, 14, L0.z - 14), 52); return s; });
  // 38.64 "Na terça," — sign
  at(38.64, 'terca', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); dayAt(x, s, 'TERÇA', '#3ab04a', 0, 0, 0.05, 0); wput(x, N, -5.6, 3, Math.PI + 0.3); alive(N, T_); N.setFace({ eyes: 'normal', mouth: 'smile' }); pose15(N, 'think', 1, T_); N.noFrame = true; camPath(x, V(3, 6.4, 34), V(0, 7.4, 27), V(-1, 6.5, 0), V(-1.5, 7, 0), 46); return s; });
  // 39.55 "acertei um soco" — robot punches
  const ST = WD.statue;
  at(39.55, 'soco', x => { const s = W_; const T_ = x.t; sunAt(V(ST.x, 0, ST.z)); tput(x, R, ST.x - 38, ST.z, Math.PI / 2); R.allowObst = 'all'; idle(R, T_); const tg = V(ST.x - 4, 20, ST.z); A.punchTo(R, 'R', x.L, 0.95, tg);
    camPath(x, V(ST.x + 20, 28, ST.z + 62), V(ST.x + 12, 30, ST.z + 56), V(ST.x - 50, 22, ST.z), V(ST.x - 46, 22, ST.z), 56); return s; });
  // 40.64 "na estátua do prefeito" — the statue's head flies off
  at(40.64, 'estatua', x => { const s = W_; const T_ = x.t; sunAt(V(ST.x, 0, ST.z)); const hd = WU.statueParts.head; const k = seg(x.L, 0.1, 1.5); hd.position.set(26 * k, 11.5 + 30 * k - 46 * k * k, 8 * k); hd.rotation.set(5 * k, 3 * k, 2 * k);
    wput(x, MAY, ST.x + 14, ST.z + 18, Math.PI + 0.8); alive(MAY, T_); MAY.setFace({ eyes: 'shock', mouth: 'o', sweat: 1 }); pose15(MAY, 'handsHead', seg(x.L, 0.3, 0.7), T_); startle(MAY, x.L, 0.2, 0.7); MAY.noFrame = true; dust(x, s, V(ST.x + 24, 1, ST.z + 8), seg(x.L, 1.1, 1.9), 5);
    camPath(x, V(ST.x + 26, 5, ST.z + 40), V(ST.x + 20, 8, ST.z + 34), V(ST.x + 6, 14, ST.z + 6), V(ST.x + 10, 12, ST.z + 8), 54); return s; });
  // 42.62 "Na quarta," — sign
  at(42.62, 'quarta', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); dayAt(x, s, 'QUARTA', '#f4a020', 0, 0, 0.05, 0); wput(x, N, 5.6, 3, Math.PI - 0.3); alive(N, T_); N.setFace({ eyes: 'wide', mouth: 'smallo', sweat: 1 }); N.noFrame = true; camPath(x, V(-3, 6, 19), V(0, 7.4, 14), V(1, 6.5, 0), V(1.5, 7, 0), 46); return s; });
  // 43.28 "a cidade inteira começou a arrumar as malas" — the street full of people carrying suitcases
  at(43.28, 'malas', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 10)); const cs = [P.case1, P.case2, P.case3, P.case4];
    [[A1, -8, 4], [A2, 8, -2], [K[3], -3, -6], [K[4], 4, 8], [BAK, -10, 12], [K[5], 11, 14]].forEach(([c, px, pz], i) => { wput(x, c, 0, 0, Math.PI); walkPath(c, x.L, -0.4, x.d + 0.5, [px, 40 + pz * 2], [px * 0.6, 6 + pz * 2]); alive(c, T_, 1, i); c.setFace({ eyes: 'wide', mouth: 'smallo', sweat: i % 2 }); c.noFrame = true; if (i < 4) { const cs_ = cs[i]; s.add(cs_); const hp = hand(c, 'R'); cs_.position.copy(hp).add(V(0, -1.45 * 0.9, 0)); cs_.scale.setScalar(0.9); cs_.rotation.y = Math.PI / 2; } });
    camPath(x, V(-4, 3.6, 56), V(2, 4.2, 40), V(0, 4, 20), V(0, 4, 14), 50); return s; });
  // 44.90 "arrumar as malas" — pile of suitcases, bouncing
  at(44.9, 'pilha', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 10)); P.case1.position.set(-2, 0, 10); P.case2.position.set(0.4, 1.2, 10); P.case3.position.set(2.6, 0, 10.5); P.case4.position.set(0.6, 2.4, 10); for (const c of [P.case1, P.case2, P.case3, P.case4]) { s.add(c); c.rotation.y = 0.3 + 0.05 * Math.sin(T_ * 6 + c.position.x); c.scale.setScalar(1); }
    P.case4.position.y += 0.1 * Math.abs(Math.sin(T_ * 8)); wput(x, K[6], 5, 14, Math.PI + 0.3); alive(K[6], T_); K[6].setFace({ eyes: 'squeeze', mouth: 'grimace' }); pose15(K[6], 'push2', 1, T_); K[6].noFrame = true;
    camPath(x, V(-5, 2.8, 22), V(-2, 3.6, 18), V(0, 2.2, 10), V(0.5, 2.6, 10), 46); return s; });
  // 45.78 "só por garantia" — HIM shrugs, awkward smile
  at(45.78, 'garantia', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 6)); wput(x, N, 0, 6, Math.PI); alive(N, T_); pose15(N, 'shrug', seg(x.L, 0.1, 0.4), T_); N.setFace({ eyes: 'normal', mouth: 'wavy', sweat: 1 });
    wput(x, A2, 9, 16, Math.PI + 0.5); A2.noFrame = true; walkPath(A2, x.L, -0.3, 1.2, [14, 30], [10, 9]); alive(A2, T_, 1, 4);
    shot(x, headP(N, -0.9), V(0.12, 0.05, -1).normalize(), 8.4, 42, { push: 0.15 }); return s; });
  // 46.94 "Na sexta," — sign, ominous
  at(46.94, 'sexta', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0), 0.0); dayAt(x, s, 'SEXTA', '#e8283a', 0, 0, 0.05, 0); tint(0.9, 0.9, 1.05); wput(x, N, -5.6, 3, Math.PI + 0.3); alive(N, T_); N.setFace({ eyes: 'wide', mouth: 'smallo', sweat: 1 }); N.noFrame = true; camPath(x, V(3, 6.4, 34), V(0, 7.4, 27), V(-1, 6.5, 0), V(-1.5, 7, 0), 46); return s; });
  // 47.80 "o chão tremeu" — the ground shakes: HIM, violent camera shake, dust
  at(47.8, 'tremeu', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 6)); wput(x, N, 0, 6, Math.PI + 0.1); alive(N, T_, 1.4); N.setFace({ eyes: 'circle', mouth: 'scream', sweat: 1 }); pose15(N, 'scared', 1, T_); N.hip.position.y += 0.1 * Math.sin(T_ * 40); N.torso.rotation.z += 0.05 * Math.sin(T_ * 30);
    dust(x, s, V(0, 0.3, 14), (x.L * 1.4) % 1, 5, 0.25); shot(x, headP(N, -0.9), V(0.14, 0.04, -1).normalize(), 9.0, 44, { push: 0.1 }); shake(x, 0.5); return s; });
  // 49.02 "O monstro saiu do mar" — the monster rises from the sea
  at(49.02, 'saiu', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -320)); tput(x, M, 0, -330, 0, -52 * (1 - eo(seg(x.L, 0.0, 1.5)))); idle(M, T_); const up = seg(x.L, 0, 1.5); A.roar(M, seg(x.L, 1.2, 1.7), T_) ; splash(x, s, V(0, 0.4, -312), seg(x.L, 0, 1.6), 22);
    camAt(x, V(0, 10, -262).lerp(V(0, 14, -268), eio(x.u)), V(0, 30, -336), 56); return s; });
  // 50.74 "verde," — close on the green face, eyes glowing
  at(50.74, 'verde', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -300)); tput(x, M, 0, -300, 0); idle(M, T_); EYES.monster.set(0.7, 1); const h = bp(M, 'head', V(0, 7, 4)); camAt(x, V(2, h.y + 1, h.z + 26 - 4 * x.u), h, 44); return s; });
  // 51.45 "do tamanho de um prédio" — monster walking between the houses (scale)
  at(51.45, 'predio', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -150)); tput(x, M, 0, -190, 0); A.relax(M); A.walkT(M, x.L, 0, x.d + 0.6, [0, -200], [0, -176], { stride: 40 }); shake(x, 0.1 * A.stomp(M)); wput(x, N, -16, -150, Math.PI); N.noTitan = true; N.noFrame = true; alive(N, T_); N.setFace({ eyes: 'wide', mouth: 'o' });
    camAt(x, V(-12, 3.2, -128), V(0, 22, -168), 62); return s; });
  // 52.80 "com olhos enormes" — extreme close on the eyes
  at(52.8, 'olhos', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -150)); tput(x, M, 0, -150, 0); idle(M, T_); EYES.monster.set(0.6 + 0.4 * eo(seg(x.L, 0.2, 1.0)), 1.5); const h = bp(M, 'head', V(0, 6.5, 4.2)); camAt(x, V(0, h.y + 0.2, h.z + 15 - 4 * x.u), h, 36); return s; });
  // 54.16 "Eu apertei todos os botões" — HIM in the cockpit mashing everything
  at(54.16, 'aperta', x => { const T_ = x.t; sunAt(V(0, 0, 0)); tput(x, R, 0, 0, 0); idle(R, T_); const cb = cabin(x, N, false); alive(N, T_, 1.4); N.setFace({ eyes: 'circle', mouth: 'scream', sweat: 1 }); N.torso.rotation.x += 0.12 * Math.sin(T_ * 13); N.head.rotation.z += 0.12 * Math.sin(T_ * 17);
    const pd = padHold(x, N, 1); pd.rotation.z += 0.12 * Math.sin(T_ * 21); for (const b of ['a', 'b', 'x', 'y', 'ls', 'rs']) P.pad.press(b, Math.max(0, Math.sin(T_ * 17 + b.charCodeAt(0) * 3)));
    cabCam(x, cb, V(1.0, 0.7, 3.5), V(0, 0.4, -0.9), 50); camera.position.x += 0.04 * Math.sin(T_ * 40); return W_; });
  // 55.82 "ao mesmo tempo" — the robot flails outside
  at(55.82, 'flail', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); tput(x, R, 0, 0, 0); idle(R, T_); A.flail(R, T_, 1.0); const k = eio(x.u); camAt(x, V(-30, 8, 52).lerp(V(-26, 12, 44), k), V(0, 22, 0), 58); return s; });
  // 56.96 "mas ele passou direto pelo robô" — the monster walks past the robot
  at(56.96, 'passou', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); tput(x, R, -16, 4, 0); idle(R, T_); A.flail(R, T_, 0.55); tput(x, M, 0, -50, 0); A.relax(M); A.walkT(M, x.L, 0, x.d + 0.5, [14, -50], [14, 22], { stride: 40, face: false }); M.root.rotation.y = 0; shake(x, 0.12 * A.stomp(M));
    camAt(x, V(2, 5, 80).lerp(V(2, 6, 70), eio(x.u)), V(0, 20, 0), 58); return s; });
  // 58.51 "Não pisou em nenhuma casa" — the monster tiptoes through the street
  at(58.51, 'casa', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 80)); tput(x, M, 0, 60, 0); A.relax(M); A.walkT(M, x.L, 0, x.d + 0.8, [0, 52], [0, 70], { stride: 30, knee: 1.4, swing: 0.8, drop: 0.0, face: false }); M.root.rotation.y = 0; shake(x, 0.05 * A.stomp(M));
    camAt(x, V(-25, 3.0, 88).lerp(V(-24, 3.5, 84), eio(x.u)), V(0, 9, 66), 62); return s; });
  // 60.41 "Foi andando até o estádio" — the monster walks to the stadium (camera behind)
  at(60.41, 'estadio', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 150)); tput(x, M, 0, 100, 0); A.relax(M); const w = A.walkT(M, x.L, -0.2, x.d + 0.5, [0, 100], [0, 130], { stride: 40 }); shake(x, 0.1 * A.stomp(M));
    const z = M.root.position.z; camAt(x, V(7, 16, z - 40), V(0, 22, z + 40), 54); return s; });
  // 62.02 "abaixou a cabeça e começou a cheirar o gramado" — the monster bends and sniffs the field
  const SD = WD.stadium;
  at(62.02, 'cheira', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z)); tput(x, M, SD.x - 8, SD.z, Math.PI / 2); A.relax(M); A.sniff(M, eio(seg(x.L, 0.1, 1.2)), T_); const k = eio(x.u);
    camAt(x, V(SD.x - 44, 12, SD.z + 26 - 3 * k), V(SD.x - 4, 14, SD.z), 56); return s; });
  at(63.2, 'cheira2', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z)); tput(x, M, SD.x - 8, SD.z, Math.PI / 2); A.relax(M); A.sniff(M, 1, T_); const h = bp(M, 'head'); camPath(x, V(h.x + 24, 5, h.z + 24), V(h.x + 19, 4.5, h.z + 19), h.clone().add(V(0, 1, 0)), h.clone().add(V(0, 1, 0)), 50); return s; });
  // 64.86 "Igual a um cachorro" — a real dog sniffing beside it
  at(64.86, 'cachorro', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z)); tput(x, M, SD.x - 8, SD.z - 14, Math.PI / 2); A.relax(M); A.sniff(M, 1, T_); const dg = P.dog; s.add(dg); dg.position.set(SD.x + 26, 0.3, SD.z + 6); dg.rotation.y = Math.PI * 0.8; dg.userData.body.rotation.z = 0.0; dg.userData.hd.rotation.z = -0.5 + 0.1 * Math.sin(T_ * 12); dg.userData.hd.position.y = 1.4; dg.userData.tail.rotation.z = 0.5 * Math.sin(T_ * 14); dg.scale.setScalar(2.0);
    camPath(x, V(SD.x + 40, 7, SD.z + 24), V(SD.x + 34, 8, SD.z + 20), V(SD.x + 8, 9, SD.z - 4), V(SD.x + 10, 9, SD.z - 2), 56); return s; });
  // 66.04 "procurando alguma coisa" — looks left and right, "?"
  at(66.04, 'procura', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z)); tput(x, M, SD.x, SD.z, 0); idle(M, T_); M.B.head.rotation.y += 0.9 * Math.sin(T_ * 2.2); A.sniff(M, 0.45, T_); const h = bp(M, 'head', V(0, 8, 0)); bubble(x, s, FX.q, h.clone().add(V(0, 5, 0)), 0.2, 9); camPath(x, V(-10, 22, SD.z + 24), V(6, 24, SD.z + 22), h.clone().add(V(0, -4, 0)), h.clone().add(V(0, -3, 0)), 56); return s; });
  // 67.43 "Então eu reparei." — HIM in the cockpit, "!" lightbulb
  at(67.43, 'reparei', x => { x.noBg = true; const T_ = x.t; sunAt(V(0, 0, 0)); tput(x, R, 0, 0, 0); idle(R, T_); const cb = cabin(x, N, false); alive(N, T_, 1); N.setFace({ eyes: 'wide', mouth: 'o', browUp: 1 }); const pd = padHold(x, N, 1); N.head.rotation.x += -0.12 * eo(seg(x.L, 0.2, 0.6)); ex(x, W_, N, 0.3, 2.0);
    cabCam(x, cb, V(0.9, 0.7, 3.2).lerp(V(0.5, 0.8, 2.6), eio(x.u)), V(0, 0.6, -0.9), 46); return W_; });
  // 68.57 "Todo ano," — sign
  at(68.57, 'todoano2', x => { const s = W_; sunAt(V(0, 0, 0)); dayAt(x, s, 'ANO 3', '#7a3ad8', 0, 0, 0.0, 0); const e = springE(seg(x.L, 0.3, 0.6)); camPath(x, V(0, 6.5, 36), V(0, 7.2, 28), V(0, 7.2, 0), V(0, 7.2, 0), 44); return s; });
  // 69.28 "ele só destrói o estádio" — the monster stomps the stadium
  at(69.28, 'destroi', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z)); tput(x, M, SD.x, SD.z - 4, 0); idle(M, T_); const st = seg(x.L, 0.3, 1.0); M.B.thighL.rotation.x += -0.9 * Math.sin(Math.min(1, st) * Math.PI) * (x.L < 1.2 ? 1 : 0); M.B.shinL.rotation.x += 0.4 * Math.sin(Math.min(1, st) * Math.PI) * (x.L < 1.2 ? 1 : 0); WU.broken(eo(seg(x.L, 0.9, 1.6))); dust(x, s, V(SD.x + 24, 2, SD.z + 24), seg(x.L, 0.9, 1.9), 12, 0.7); shake(x, 0.4 * Math.sin(Math.PI * seg(x.L, 0.9, 1.7)));
    camPath(x, V(SD.x - 44, 14, SD.z + 24), V(SD.x - 38, 16, SD.z + 22), V(SD.x + 4, 14, SD.z - 4), V(SD.x + 6, 14, SD.z - 4), 58); return s; });
  // 71.27 "Só ele." — aerial: the houses untouched, only the stadium in ruins
  at(71.27, 'soele', x => { const s = W_; sunAt(V(0, 0, 200)); WU.broken(1); const k = eio(x.u); camAt(x, V(60, 120, 80).lerp(V(50, 106, 100), k), V(0, 0, 215), 52); return s; });
  // 72.12 "Chega sempre no mesmo dia" — SEXTA sign again
  at(72.12, 'mesmodia', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); dayAt(x, s, 'SEXTA', '#e8283a', 0, 0, 0.0, 0); const k = eio(x.u); camPath(x, V(2, 6.5, 36), V(0, 7.2, 28), V(0, 7.2, 0), V(0, 7.2, 0), 44); return s; });
  // 73.78 "e vai embora triste" — the monster walks away, shoulders slumped, toward the sea
  at(73.78, 'embora', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 120), 0.35); tput(x, M, 0, 160, Math.PI); A.relax(M); const w = A.walkT(M, x.L, -0.2, x.d + 0.5, [0, 170], [0, 138], { stride: 40, amp: 0.7 }); A.sniff(M, 0.35, T_ * 0.2); M.B.head.rotation.x += 0.3; M.B.uarmL.rotation.x += 0.15; M.B.uarmR.rotation.x += 0.15; const z = M.root.position.z; camAt(x, V(-26, 14, z + 52), V(0, 22, z - 6), 54); return s; });
  // ======================= SHOTS 75 – 135 s =======================
  const flashB = () => { grade.sepia.value = 0.6; grade.vig.value = 0.6; grade.sat.value = 1.2; tint(1.03, 0.97, 0.9); };
  const CX = 14, CZ = -21;                              // glass case position in the trophy room
  const ballPos = V(CX, 5.3, CZ);
  const arc = (a, b, h, k) => a.clone().lerp(b, k).add(V(0, h * 4 * k * (1 - k), 0));
  // 75.16 "Eu lembrei" — HIM thinking in the cockpit
  at(75.16, 'lembrei', x => { const T_ = x.t; sunAt(V(0, 0, 0), 0.4); tput(x, R, 0, 0, 0); idle(R, T_); const cb = cabin(x, N, false); alive(N, T_, 0.8); N.setFace({ eyes: 'normal', mouth: 'flat', browUp: 1 }); padHold(x, N, 1); N.head.rotation.x += -0.2; N.head.rotation.z += 0.12; bubble(x, W_, FX.dots, headP(N, 1.5), 0.3, 2.6);
    cabCam(x, cb, V(1.0, 0.8, 3.2).lerp(V(0.6, 0.9, 2.7), eio(x.u)), V(0, 0.7, -0.9), 46); return W_; });
  // 75.76 "da sala de troféus do prefeito" — the trophy room, wide
  at(75.76, 'sala', x => { const s = SA; const T_ = x.t; const k = eio(x.u); camAt(x, V(12, 6.5, 27).lerp(V(8, 6.2, 20), k), V(-6, 5.5, -10), 58); return s; });
  // 77.60 "Lá no fundo," — dolly toward the back of the room
  at(77.6, 'fundo', x => { const s = SA; const k = eio(x.u); camAt(x, V(-6, 4.2, 12).lerp(V(-2, 4.6, -4), k), V(CX, 6, CZ), 54); return s; });
  // 78.47 "numa caixa de vidro" — the glass case
  at(78.47, 'vidro', x => { const s = SA; const k = eio(x.u); const b = P.ballOld; s.add(b); b.position.copy(ballPos); b.scale.setScalar(3.2); b.rotation.y = x.t * 0.3; camAt(x, V(4, 7, -3).lerp(V(8, 7, -6), k), V(CX, 6, CZ), 50); return s; });
  // 79.61 "uma bola de futebol do tamanho de um carro" — a real car beside it
  at(79.61, 'carro', x => { const s = SA; const T_ = x.t; const b = P.ballOld; s.add(b); b.position.copy(ballPos); b.scale.setScalar(3.2); const c = P.car; s.add(c); c.position.set(CX - 12, 0, CZ + 13); c.rotation.y = -0.5; wput2(x, s, N, CX - 8, CZ + 16, Math.PI + 0.7); alive(N, T_); N.setFace({ eyes: 'wide', mouth: 'smile' }); N.noFrame = true;
    const k = eio(x.u); camAt(x, V(-8, 3.6, CZ + 26).lerp(V(-4, 4.2, CZ + 24), k), V(CX - 2, 4.4, CZ + 4), 52); return s; });
  // 82.06 "velha e remendada," — the patched ball up close
  at(82.06, 'remendada', x => { const s = SA; const b = P.ballOld; s.add(b); b.position.copy(ballPos); b.scale.setScalar(3.2); b.rotation.y = 0.6 + x.t * 0.25; const k = eio(x.u); camAt(x, V(CX - 11, 5.6, CZ + 10).lerp(V(CX - 8, 5.6, CZ + 8), k), V(CX, 5.2, CZ), 40); return s; });
  // 83.80 "com uma plaquinha," — the plaque
  at(83.8, 'plaquinha', x => { const s = SA; const b = P.ballOld; s.add(b); b.position.copy(ballPos); b.scale.setScalar(3.2); const k = eio(x.u); camAt(x, V(CX + 1.5, 3.0, CZ + 13).lerp(V(CX + 0.5, 2.4, CZ + 9.5), k), V(CX, 1.1, CZ + 5.6), 40); return s; });
  // 84.75 "1976." — the gold number slams in
  at(84.75, 'n1976', x => { const s = SA; const T_ = x.t; const b = P.ballOld; s.add(b); b.position.copy(ballPos); b.scale.setScalar(3.2); goldN(x, s, P.n1976, V(CX, 4.8, CZ + 8), 0.05, 2.2); flash(x, 0.05, 0.18, 0.2); camAt(x, V(CX, 4.4, CZ + 21).lerp(V(CX, 4.6, CZ + 17), eio(x.u)), V(CX, 4.6, CZ + 6), 44); return s; });
  const wput2 = (x, s, c, px, pz, ry = 0, y = 0) => put(x, s, c, px, pz, ry, y);
  // 86.80 "Corri com o robô até a prefeitura" — the robot runs down the avenue
  const HL0 = WD.hall;
  at(86.8, 'corri', x => { x.noBg = true; const s = W_; const T_ = x.t; sunAt(V(0, 0, -50)); tput(x, R, 0, -110, 0); R.allowObst = 'all'; A.walkT(R, x.L, -0.1, x.d + 0.3, [0, -130], [0, -66], { stride: 38, swing: 0.9, lean: 0.25, knee: 1.3, ramp: 0.3 }); shake(x, 0.12 * A.stomp(R)); const z = R.root.position.z; camAt(x, V(8, 22, z + 74), V(0, 22, z - 10), 56); return s; });
  // 88.64 "e perguntei para o prefeito" — the mayor on the balcony, tiny; the robot's head leans over
  at(88.64, 'pergunta', x => { const s = W_; const T_ = x.t; sunAt(V(-48, 0, -40)); tput(x, R, -30, -40, -Math.PI / 2); R.allowObst = 'all'; idle(R, T_); R.B.torso.rotation.x += 0.35 * eo(seg(x.L, 0.2, 1.0)); R.B.head.rotation.x += 0.35 * eo(seg(x.L, 0.2, 1.0));
    wput(x, MAY, -58.2, -40, Math.PI / 2, 8.45); MAY.allowObst = new Set(['sacada', 'prefeitura']); alive(MAY, T_); MAY.setFace({ eyes: 'normal', mouth: 'smallo' }); MAY.head.rotation.x += -0.45; MAY.noTitan = true; MAY.noFrame = true; camAt(x, V(-6, 26, -8).lerp(V(-10, 26, -14), eio(x.u)), V(-44, 24, -40), 60); return s; });
  // 89.87 "de onde vinha aquela bola" — the mayor looks up, "?"
  at(89.87, 'deonde', x => { const s = W_; const T_ = x.t; sunAt(V(-48, 0, -40)); tput(x, R, -30, -40, -Math.PI / 2); R.allowObst = 'all'; idle(R, T_); R.B.torso.rotation.x += 0.35; R.B.head.rotation.x += 0.35;
    wput(x, MAY, -58.2, -40, Math.PI / 2, 8.45); MAY.allowObst = new Set(['sacada', 'prefeitura']); alive(MAY, T_); MAY.setFace({ eyes: 'wide', mouth: 'smallo', browUp: 1 }); MAY.head.rotation.x += -0.3; MAY.noTitan = true; qq(x, s, MAY, 0.4, 1.8);
    faceShot(x, MAY, 11, 0.45, 0.02, 42, { push: 0.12 }); return s; });
  // 91.42 "Ele ficou vermelho e contou." — blushing mayor
  at(91.42, 'vermelho', x => { const s = W_; const T_ = x.t; sunAt(V(-48, 0, -40)); wput(x, MAY, -58.2, -40, Math.PI / 2, 8.45); MAY.allowObst = new Set(['sacada', 'prefeitura']); alive(MAY, T_); MAY.setFace({ eyes: 'squeeze', mouth: 'wavy', blush: 1, sweat: 1 }); pose15(MAY, 'think', 1, T_); MAY.head.rotation.x += 0.2; MAY.head.rotation.z += 0.12 * Math.sin(T_ * 3); MAY.noTitan = true;
    faceShot(x, MAY, 8.0, 0.35, 0.04, 42, { push: 0.18, orb: 0.05 }); return s; });
  // 93.55 "Há 50 anos," — flashback title: 1976
  at(93.55, 'hacinq', x => { const s = W_; sunAt(V(0, 0, 0), 0.2); flashB(); dayAt(x, s, '1976', '#7a5a3a', 0, 0, 0.0, 0); camPath(x, V(0, 6.6, 36), V(0, 7.2, 28), V(0, 7.2, 0), V(0, 7.2, 0), 44); return s; });
  // 94.81 "o monstro era um filhote" — the cub wades out of the sea
  at(94.81, 'filhote', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -312), 0.2); flashB(); tput(x, BB, 0, -332, 0, -2); A.relax(BB); A.walkT(BB, x.L, 0, 1.8, [0, -332], [0, -310], { stride: 9, face: false, amp: 1 }); BB.root.position.y = 0; BB.root.rotation.y = 0; EYES.baby.set(0.5, 0.7); splash(x, s, V(0, 0.4, -326), seg(x.L, 0, 1.7), 8);
    const h = bp(BB, 'head', V(0, 2, 2)); camAt(x, V(5, 6, -296).lerp(V(3, 5.5, -300), eio(x.u)), V(0, 5.5, -318), 44); return s; });
  // 96.17 "que saía do mar para jogar bola" — the cub comes up the beach with the kids waiting
  at(96.17, 'praia', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -300), 0.2); flashB(); tput(x, BB, 0, -320, 0); A.relax(BB); A.walkT(BB, x.L, -0.2, x.d + 0.4, [0, -322], [0, -296], { stride: 9, face: false }); BB.root.rotation.y = 0; EYES.baby.set(0.5, 0.7);
    [[K[0], -9, -282], [K[1], 9, -284], [K[2], -4, -274]].forEach(([c, px, pz], i) => { wput(x, c, px, pz, Math.PI + px * 0.03); c.noTitan = true; c.noFrame = true; alive(c, T_, 1, i); c.setFace({ eyes: 'happy', mouth: 'grin' }); pose15(c, i % 2 ? 'cheer' : 'clap', seg(x.L, 0.2, 0.6), T_); });
    camAt(x, V(0, 6.5, -260).lerp(V(0, 7, -266), eio(x.u)), V(0, 7, -300), 50); return s; });
  // 96.92 "jogar bola com as crianças no estádio" — the cub and the kids play with a ball
  const playKids = (x, s, T_, kk) => { [[K[0], -14, 12], [K[1], 14, 14], [K[2], -8, -14], [K[3], 10, -13], [K[4], -22, -2], [K[5], 23, 0]].forEach(([c, dx, dz], i) => { wput(x, c, SD.x + dx, SD.z + dz, Math.atan2(-dx, -dz)); c.noTitan = true; alive(c, T_, 1, i); c.setFace({ eyes: 'happy', mouth: 'laugh' }); pose15(c, 'cheer', 0.5 + 0.5 * Math.sin(T_ * 3 + i), T_); c.noFrame = true; }); };
  at(96.92, 'jogar', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.1); flashB(); tput(x, BB, SD.x, SD.z, Math.PI / 2); A.relax(BB); const ph = (T_ * 0.8) % 1; BB.B.head.rotation.x += 0.25 * Math.sin(ph * 6.28); BB.root.position.y = 0.5 * Math.abs(Math.sin(T_ * 6)); EYES.baby.set(0.5, 0.7); playKids(x, s, T_);
    const bl = P.ballNew; s.add(bl); bl.scale.setScalar(0.9); bl.position.copy(arc(V(SD.x - 14, 0.9, SD.z + 12), V(SD.x + 14, 0.9, SD.z + 14), 7, (T_ * 0.7) % 1)); camAt(x, V(SD.x - 6, 4.5, SD.z + 28).lerp(V(SD.x - 2, 5, SD.z + 24), eio(x.u)), V(SD.x, 5, SD.z), 56); return s; });
  at(98.1, 'criancas', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.1); flashB(); tput(x, BB, SD.x, SD.z, Math.PI / 2); A.relax(BB); BB.root.position.y = 0.5 * Math.abs(Math.sin(T_ * 6)); EYES.baby.set(0.5, 0.7); playKids(x, s, T_); const bl = P.ballNew; s.add(bl); bl.scale.setScalar(0.9); bl.position.copy(arc(V(SD.x + 14, 0.9, SD.z + 14), V(SD.x - 12, 0.9, SD.z - 14), 8, (T_ * 0.8) % 1));
    camPath(x, V(SD.x - 40, 16, SD.z + 24), V(SD.x - 34, 18, SD.z + 20), V(SD.x, 3, SD.z), V(SD.x, 3, SD.z), 56); return s; });
  // 99.23 "Um dia," → 99.88 "o prefeito," — the little mayor, ball under the arm
  at(99.23, 'umdia', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.1); flashB(); wput(x, KM, SD.x - 6, SD.z + 14, Math.PI + 0.3); KM.noTitan = true; alive(KM, T_); KM.setFace({ eyes: 'happy', mouth: 'grin' }); const b = P.ballNew; s.add(b); b.scale.setScalar(0.9); b.position.copy(KM.root.position).add(V(-1.0, 1.6, 1.2));
    camPath(x, V(SD.x - 2, 4.2, SD.z + 30), V(SD.x - 4, 4.6, SD.z + 24), V(SD.x - 6, 3.4, SD.z + 14), V(SD.x - 6, 3.6, SD.z + 14), 46); return s; });
  at(99.88, 'prefmenino', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.1); flashB(); wput(x, KM, SD.x - 6, SD.z + 14, Math.PI + 0.3); KM.noTitan = true; alive(KM, T_); KM.setFace({ eyes: 'happy', mouth: 'smile' }); pose15(KM, 'chest', seg(x.L, 0.1, 0.5), T_); faceShot(x, KM, 7.6, 0.2, 0.05, 40, { push: 0.15 }); return s; });
  // 101.59 "chutou a bola longe demais." — the kid kicks; the ball sails out of the stadium
  at(101.59, 'chutou', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.1); flashB(); wput(x, KM, SD.x - 6, SD.z + 14, Math.PI); KM.noTitan = true; KM.noFrame = true; alive(KM, T_, 0.5); const kk = seg(x.L, 0.3, 0.55); KM.legR.piv.rotation.x += (-0.5 * sm(seg(x.L, 0.1, 0.3)) + 1.6 * eo(kk) * (1 - sm(seg(x.L, 0.6, 1.0)))); KM.torso.rotation.x += -0.2 * eo(kk); KM.setFace({ eyes: 'happy', mouth: 'grin' });
    const b = P.ballNew; s.add(b); b.scale.setScalar(0.9); const fk = seg(x.L, 0.42, 2.0); b.position.copy(x.L < 0.42 ? KM.root.position.clone().add(V(0, 0.6, -1.4)) : arc(V(SD.x - 6, 0.7, SD.z + 12), V(SD.x - 6, 4, SD.z - 130), 60, fk)); b.rotation.x = fk * 14;
    camPath(x, V(SD.x + 4, 4, SD.z + 26), V(SD.x + 2, 6, SD.z + 24), V(SD.x - 6, 6, SD.z + 6), V(SD.x - 6, 26, SD.z - 40), 54); return s; });
  // 103.04 "Ficou com vergonha de devolver." — ashamed
  at(103.04, 'vergonha', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.1); flashB(); wput(x, KM, SD.x - 6, SD.z + 14, Math.PI + 0.2); KM.noTitan = true; alive(KM, T_, 1.2); KM.setFace({ eyes: 'squeeze', mouth: 'wavy', blush: 1, sweat: 1 }); pose15(KM, 'behind', 1, T_); KM.head.rotation.x += 0.28; KM.torso.rotation.x += 0.1; KM.legR.piv.rotation.x += -0.25 * Math.sin(T_ * 5) * 0.4;
    faceShot(x, KM, 7.4, -0.25, 0.0, 40, { push: 0.15, orb: 0.06 }); return s; });
  // 105.06 "Escondeu." — hides the ball behind his back, looks around, sneaks away
  at(105.06, 'escondeu', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0), 0.1); flashB(); wput(x, KM, 0, 0, Math.PI); walkPath(KM, x.L, 0.2, x.d + 0.3, [0, 4], [-6, -4]); KM.noTitan = true; alive(KM, T_); KM.setFace({ eyes: 'normal', mouth: 'smirk' }); pose15(KM, 'behind', 1, T_); KM.head.rotation.y += 0.6 * Math.sin(x.L * 7);
    const b = P.ballNew; s.add(b); b.scale.setScalar(0.9); b.position.copy(KM.torso.localToWorld(V(0, 0.4, -0.95))); camPath(x, V(2, 3.4, -14), V(-2, 3.8, -12), V(0, 3, 0), V(-2, 3, -3), 46); return s; });
  // 105.66 "E o filhote nunca mais achou." — the cub searches, "?"
  at(105.66, 'nuncaachou', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.25); flashB(); tput(x, BB, SD.x + 6, SD.z, Math.PI / 2 + 0.6 * Math.sin(T_ * 1.3)); A.relax(BB); A.sniff(BB, 0.6, T_); EYES.baby.set(0.3, 0.7); const h = bp(BB, 'head', V(0, 4, 0)); bubble(x, s, FX.q, h.clone().add(V(0, 4, 0)), 0.3, 4.5);
    camPath(x, V(SD.x - 6, 6, SD.z + 26), V(SD.x + 2, 6, SD.z + 22), h.clone().add(V(0, -2, 0)), h.clone().add(V(0, -2, 0)), 48); return s; });
  // 107.94 "Eu quebrei a caixa de vidro" — the robot's fist smashes the case from outside the open wall
  const RX = 30;
  const roomRobot = (x, s, T_) => { tput(x, R, RX, CZ, -Math.PI / 2, -17, s); R.allowObst = 'all'; idle(R, T_); R.live = true; };
  at(107.94, 'quebrei', x => { const s = SA; const T_ = x.t; roomRobot(x, s, T_); const b = P.ballOld; s.add(b); b.position.copy(ballPos); b.scale.setScalar(3.2); A.punchTo(R, 'R', x.L, 0.55, V(CX + 4.5, 7.5, CZ)); const hit = x.L > 0.55; SA.userData.glass.visible = !hit; P.shards.burst(V(CX + 4, 6.5, CZ), V(-1, 0.3, 0), seg(x.L, 0.55, 1.6)); s.add(P.shards); if (hit) flash(x, 0.55, 0.2, 0.2);
    camPath(x, V(-6, 9, CZ + 20), V(-2, 9, CZ + 16), V(CX + 6, 7, CZ), V(CX + 6, 7, CZ), 54); shake(x, 0.25 * Math.sin(Math.PI * seg(x.L, 0.55, 1.2))); return s; });
  // 109.72 "peguei a bola com a mão do robô" — the hand closes around the ball and lifts it
  at(109.72, 'peguei', x => { const s = SA; const T_ = x.t; roomRobot(x, s, T_); SA.userData.glass.visible = false; const k = sm(seg(x.L, 0.5, 1.3)); const tg = V(CX + 1.5, 5.3 + 6 * k, CZ + 0.0 + 0.0 * k); const sol = A.holdTo(R, 'R', tg); const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.copy(bp(R, 'handR', V(0, 0.2, 0))); b.position.lerp(V(CX, 5.3, CZ), 1 - sm(seg(x.L, 0.3, 0.7)));
    P.shards.burst(V(CX + 4, 6.5, CZ), V(-1, 0.3, 0), 1.0); s.add(P.shards); camPath(x, V(-4, 10, CZ + 22), V(0, 11, CZ + 18), V(CX + 4, 8, CZ), V(CX + 6, 10, CZ), 54); return s; });
  // 111.32 "e levei até o estádio" — the robot carries the ball down the avenue
  at(111.32, 'levei', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 150)); tput(x, R, 0, 90, 0); R.allowObst = 'all'; A.walkT(R, x.L, -0.1, x.d + 0.3, [0, 70], [0, 120], { stride: 24, swing: 0.55, face: false }); R.root.rotation.y = 0; const z = R.root.position.z; const hp = bp(R, 'handR'); A.holdTo(R, 'R', V(R.root.position.x - 6, 17, z + 7)); shake(x, 0.1 * A.stomp(R));
    const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.copy(bp(R, 'handR', V(0, 1.5, 3))); camAt(x, V(-12, 24, z - 56), V(0, 24, z + 20), 54); return s; });
  // ---- stadium sequence (ball + monster + robot are functions of absolute time) ----
  const RB = V(-30, 0, SD.z), MB = V(30, 0, SD.z);
  const ballT = t => { const g = 3.2, r0 = V(SD.x - 22.5, g, SD.z), m0 = V(SD.x + 21, g, SD.z); if (t < 114.3) return r0; if (t < 115.2) return arc(r0, m0, 14, seg(t, 114.3, 115.2)); if (t < 118.84) return m0.clone().add(V(0, 0.8 * Math.abs(Math.sin((t - 115.2) * 5)) * Math.exp(-(t - 115.2)), 0)); if (t < 119.9) return arc(m0, r0, 24, seg(t, 118.84, 119.9)); return r0.clone().add(V(0, Math.max(0, 1.2 * Math.abs(Math.sin((t - 119.9) * 4)) * Math.exp(-(t - 119.9) * 1.5)), 0)); };
  const stad = (x, s, o = {}) => { const t = x.t; const T_ = t; sunAt(V(SD.x, 0, SD.z), o.mood ?? 0); tput(x, R, SD.x - 30, SD.z, Math.PI / 2); R.allowObst = 'all'; idle(R, T_); A.kick(R, t, 114.2); const pl = seg(t, 112.8, 113.5); if (t < 114.3 && t > 112.8) { /* hand lowering handled by shot */ }
    tput(x, M, SD.x + 30, SD.z, -Math.PI / 2); A.relax(M); const up = sm(seg(t, 114.9, 116.1)); A.sniff(M, 1 - up, T_); A.lookUp(M, up * (t > 116.1 ? 0.5 : 1) * 0.6); if (t > 118.3) A.headbutt(M, t, 118.8); EYES.monster.set(t >= 116.9 ? Math.min(1, 0.2 + 1.2 * seg(t, 116.9, 117.8)) : 0, 1.3);
    const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.copy(ballT(t)); b.rotation.z = t * 3 * (t > 114.3 ? 1 : 0); };
  // 112.95 "Coloquei no gramado" — the hand lowers the ball onto the grass
  at(112.95, 'coloquei', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z)); tput(x, R, SD.x - 34, SD.z, Math.PI / 2); R.allowObst = 'all'; idle(R, T_); const k = eio(seg(x.L, 0.1, 1.0)); const tg = V(SD.x - 22.5, 3.2 + 12 * (1 - k), SD.z + 4); A.holdTo(R, 'R', tg); R.B.torso.rotation.x += 0.3 * k; R.B.head.rotation.x += 0.2 * k;
    tput(x, M, SD.x + 30, SD.z, -Math.PI / 2); A.relax(M); A.sniff(M, 1, T_); const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.copy(bp(R, 'handR', V(0, 0, 0))).lerp(V(SD.x - 22.5, 3.2, SD.z), seg(x.L, 0.8, 1.15)); b.position.y = Math.max(3.2, b.position.y);
    camAt(x, V(SD.x - 24, 6, SD.z + 28).lerp(V(SD.x - 22, 7, SD.z + 24), eio(x.u)), V(SD.x - 25, 6, SD.z), 50); return s; });
  // 114.20 "e chutei." — the kick
  at(114.2, 'chutei', x => { const s = W_; stad(x, s); const t = x.t; camPath(x, V(SD.x - 12, 3.0, SD.z + 24), V(SD.x - 8, 5, SD.z + 20), V(SD.x - 24, 4, SD.z), V(SD.x - 8, 8, SD.z), 56); shake(x, 0.15 * Math.sin(Math.PI * seg(x.L, 0.05, 0.4))); return s; });
  // 114.90 "O monstro levantou a cabeça." — the monster raises its head
  at(114.9, 'levantou', x => { const s = W_; stad(x, s); const h = bp(M, 'head', V(0, 6, 4)); camAt(x, V(SD.x + 10, 8, SD.z + 40).lerp(V(SD.x + 14, 14, SD.z + 38), eio(x.u)), h.clone().add(V(0, -6, 0)), 56); return s; });
  // 116.88 "Os olhos dele brilharam" — eyes light up
  at(116.88, 'brilharam', x => { const s = W_; stad(x, s); flash(x, 0.3, 0.12, 0.25); const e = eyeP(M), d = faceD(M); camAt(x, e.clone().addScaledVector(d, 18 - 4 * x.u).add(V(0, 0.5, 0)), e, 38); return s; });
  // 118.40 "e ele rebateu com o focinho" — the head-butt, the ball flies back
  at(118.4, 'rebateu', x => { const s = W_; stad(x, s); camPath(x, V(SD.x + 2, 9, SD.z + 28), V(SD.x - 2, 11, SD.z + 26), V(SD.x + 24, 12, SD.z), V(SD.x + 10, 12, SD.z), 56); shake(x, 0.2 * Math.sin(Math.PI * seg(x.L, 0.4, 0.8))); return s; });
  // 120.30 "A cidade inteira desceu do morro" — the whole town runs down the hill
  at(120.3, 'desceu', x => { const s = W_; const T_ = x.t; sunAt(V(80, 0, 120), 0.15); WU.crowdHill.update(T_, 'run', 1, { dx: -0.7, dz: 1, len: 130, sp: 26 }); const k = eio(x.u); camAt(x, V(60, 70, 14).lerp(V(66, 62, 22), k), V(120, 18, 90), 56); return s; });
  at(121.9, 'paraassistir', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 250), 0.15); WU.crowdStad.visible = true; WU.crowdStad.update(T_, 'cheer', 0.8); tput(x, R, SD.x - 30, SD.z, Math.PI / 2); idle(R, T_); R.allowObst = 'all'; tput(x, M, SD.x + 30, SD.z, -Math.PI / 2); A.relax(M); A.lookUp(M, 0.3); const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.copy(V(SD.x - 16, 3.2, SD.z));
    camAt(x, V(SD.x - 12, 5, SD.z - 28).lerp(V(SD.x - 8, 7, SD.z - 26), eio(x.u)), V(SD.x, 12, SD.z + 6), 56); return s; });
  // 123.10 "Um robô e um monstro jogando bola até o pôr do sol." — passing the ball back and forth at sunset
  const play = (x, s, mood = 0.8) => { const t = x.t; const P0 = 2.4, ph = ((t - 123.1) % P0 + P0) % P0; sunAt(V(SD.x, 0, SD.z), mood); tput(x, R, SD.x - 30, SD.z, Math.PI / 2); R.allowObst = 'all'; idle(R, t); A.kick(R, ph, 0.3); tput(x, M, SD.x + 30, SD.z, -Math.PI / 2); A.relax(M); A.breathe(M, t); A.headbutt(M, ph, 1.5); M.B.head.rotation.x += 0.1; EYES.monster.set(0.8, 1.3);
    const r0 = V(SD.x - 22.5, 3.2, SD.z), m0 = V(SD.x + 21, 3.2, SD.z); const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.copy(ph < 0.4 ? r0 : ph < 1.5 ? arc(r0, m0, 14, seg(ph, 0.4, 1.5)) : arc(m0, r0, 20, seg(ph, 1.62, 2.4))); b.rotation.z = t * 5; WU.crowdStad.visible = true; WU.crowdStad.update(t, 'cheer', 0.9); };
  at(123.1, 'jogando', x => { const s = W_; play(x, s); camAt(x, V(SD.x - 44, 16, SD.z + 18).lerp(V(SD.x - 40, 20, SD.z + 22), eio(x.u)), V(SD.x, 16, SD.z - 2), 58); return s; });
  at(124.2, 'jogando2', x => { const s = W_; play(x, s); camPath(x, V(SD.x - 6, 5, SD.z + 24), V(SD.x + 8, 7, SD.z + 24), V(SD.x - 8, 6, SD.z), V(SD.x + 8, 8, SD.z), 56); return s; });
  at(125.3, 'jogando3', x => { const s = W_; play(x, s, 1.0); const b = P.ballOld; camAt(x, V(SD.x + 40, 10, SD.z + 14).lerp(V(SD.x + 34, 14, SD.z + 10), eio(x.u)), V(SD.x - 4, 14, SD.z - 4), 58); return s; });
  // 126.21 "pôr do sol" — HIM in the cockpit laughing, orange light
  at(126.17, 'sol', x => { const T_ = x.t; sunAt(V(0, 0, 0), 1.0); tput(x, R, 0, 0, 0); idle(R, T_); const cb = cabin(x, N, false); alive(N, T_, 1); N.setFace({ eyes: 'happy', mouth: 'laugh' }); padHold(x, N, 1); N.head.rotation.x += -0.2; for (const b of ['a', 'b', 'x', 'y']) P.pad.press(b, Math.max(0, Math.sin(T_ * 6 + b.charCodeAt(0)))); grade.tint.value.set(1.08, 0.98, 0.9);
    cabCam(x, cb, V(1.0, 0.7, 3.2).lerp(V(0.6, 0.8, 2.7), eio(x.u)), V(0, 0.6, -0.9), 46); return W_; });
  // 126.87 "No fim," → 127.78 "pegou a bola com a boca" — the monster picks the ball up with its mouth
  at(126.87, 'nofim', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 1.0); WU.crowdStad.visible = true; WU.crowdStad.update(T_, 'cheer', 0.5); tput(x, M, SD.x + 6, SD.z, -Math.PI / 2); A.relax(M); A.breathe(M, T_); EYES.monster.set(0.6, 1.3); const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.set(SD.x - 12, 3.2, SD.z); tput(x, R, SD.x - 34, SD.z, Math.PI / 2); idle(R, T_); R.allowObst = 'all';
    camAt(x, V(SD.x - 14, 7, SD.z + 28).lerp(V(SD.x - 10, 9, SD.z + 26), eio(x.u)), V(SD.x - 4, 14, SD.z), 56); return s; });
  at(127.78, 'bocabola', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 1.0); tput(x, M, SD.x - 4, SD.z, -Math.PI / 2); A.relax(M); const k = eio(seg(x.L, 0.1, 1.1)); A.sniff(M, k * (1 - seg(x.L, 1.1, 1.6) * 0.8), T_ * 0.2); EYES.monster.set(0.5, 1.2); const hd = bp(M, 'head', V(0, -1, 6)); const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.copy(V(SD.x - 12, 3.2, SD.z).lerp(hd, seg(x.L, 0.9, 1.5))); b.position.y = Math.max(3.2, b.position.y);
    camPath(x, V(SD.x - 24, 6, SD.z + 26), V(SD.x - 20, 7, SD.z + 22), V(SD.x - 12, 8, SD.z), V(SD.x - 12, 8, SD.z), 52); return s; });
  // 129.15 "e voltou para o mar" — the monster wades back into the sea, ball in its mouth, sunset
  at(129.15, 'mar', x => { x.noBg = true; const s = W_; const T_ = x.t; sunAt(V(0, 0, -300), 1.0); tput(x, M, 0, -270, Math.PI); A.relax(M); A.walkT(M, x.L, -0.1, x.d + 0.2, [0, -280], [0, -318], { stride: 40, amp: 0.8 }); M.root.position.y = -Math.max(0, (Math.abs(M.root.position.z) - 305) * 1.0); A.sniff(M, 0.18, 0); const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.copy(bp(M, 'head', V(0, -1, 5))); b.position.z -= 5;
    const z = M.root.position.z; camAt(x, V(-14, 10, z + 60), V(0, 26, z - 6), 56); return s; });
  // 130.26 "Nesta cidade," — callback to the opening: HIM walking down the avenue, sunset, happy
  at(130.26, 'callback', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0), 1.0); wput(x, N, 0, 0, 0); walkPath(N, x.L, -0.6, 1.4, [0, -4], [0, 3]); alive(N, T_); N.setFace({ eyes: 'happy', mouth: 'smile' }); tput(x, M, 0, -300, 0, -50); const z = N.root.position.z; shot(x, V(0, 4.4, z), V(0.22, 0.02, 1), 9.5, 46, { push: 0.1, orb: 0.05 }); return s; });
  // 131.61 "todo ano," — the sign: TODO ANO
  at(131.61, 'todoano3', x => { const s = W_; sunAt(V(0, 0, 0), 1.0); dayAt(x, s, 'TODO ANO', '#e8283a', 0, 0, 0.0, 0); camPath(x, V(0, 6.5, 36), V(0, 7.2, 28), V(0, 7.2, 0), V(0, 7.2, 0), 44); return s; });
  // 132.33 "um monstro atacava." — the monster on the horizon, far, silhouette at sunset
  at(132.33, 'horizonte', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -100), 1.0); tput(x, M, 0, -125, 0); idle(M, T_); A.roar(M, 0.5, T_); wput(x, N, 5, 4, Math.PI - 0.4); N.noFrame = true; alive(N, T_); N.setFace({ eyes: 'happy', mouth: 'smile' }); pose15(N, 'hips', 1, T_); camAt(x, V(-2, 4, 18).lerp(V(-1, 5, 14), eio(x.u)), V(0, 22, -80), 52); return s; });
  // 133.52 "Ele só queria a bola de volta." — HIM at the beach, turns to us with a smile and waves
  at(133.52, 'final', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -280), 1.0); wput(x, N, 0, -270, Math.PI); alive(N, T_); const tr = eio(seg(x.L, 0.2, 0.9)); N.root.rotation.y = mix(Math.PI, 0, tr); N.setFace({ eyes: 'happy', mouth: 'grin' }); wave(N, x.L, 0.9, 1.9, T_);
    tput(x, M, 0, -340, 0, -52); const z = N.root.position.z; shot(x, V(0, 4.6, z), V(0.2, 0.03, 1), 10, 44, { push: 0.1, orb: -0.04 }); return s; });
  const DUR = 135.44; return { SHOTS: SHOTS_, DUR }; }
