// EP16 "A gravidade desliga" — shots. Each shot illustrates its phrase literally; cut ~1 frame before the word onset.
import * as THREE from 'three';
import { walkPath, alive, gestW, eio, eo, sm, seg, mix, cl, startle, talk, sit15, reach, springE, wave } from './act.js';
import { pose15, POSE15 } from './poses15.js';
import { SC } from './kit.js';
import { WD, PZ, GW, BI, CS } from './sets16.js';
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
  // ======================= EP16 helpers =======================
  const W_ = S.world, WU = W_.userData, CASA = S.casa, AULA = S.aula;
  const N = C.N, MAY = C.MAYOR, BAK = C.BAKER, A1 = C.A1, A2 = C.A2, WIL = C.WIL, K = C.kids;
  const sunAt = (p, k = 0) => { WU.sun.target.position.copy(p); WU.mood(k); };
  const wput = (x, c, px, pz, ry = 0, y = 0) => put(x, W_, c, px, pz, ry, y);
  const shake = (x, a, hz = 38) => { camera.position.x += a * Math.sin(x.t * hz) * 0.9; camera.position.y += a * Math.sin(x.t * hz * 1.3 + 1) * 0.9; };
  const confetti = (x, s, p, amt = 1, sz = 6, h = 8) => { const g = FX.conf; s.add(g); g.position.copy(p); g.children.forEach(l => { const ph = (l.userData.ph + x.t * 0.35) % 1; const r = sz * (0.2 + 0.8 * ((l.userData.a * 0.37) % 1)); l.position.set(Math.cos(l.userData.a) * r, h * (1 - ph), Math.sin(l.userData.a) * r); l.rotation.set(x.t * 3 + l.userData.a, x.t * 2, 0); l.scale.setScalar(amt > 0 ? 1.4 : 0.001); l.visible = amt > 0.01; }); };
  const dust = (x, s, p, k, size = 4, amt = 0.8) => puff(x, s, p, k, size, { amt, col: '#d8cfc0', flat: true });
  const splash = (x, s, p, k, sz = 6) => { const g = FX.water; s.add(g); g.position.copy(p); g.children.forEach(d => { const ph = Math.min(1, k * 1.0 + 0.0), r = sz * (0.2 + d.userData.r) * ph * 1.2; const hh = sz * 1.6 * Math.sin(ph * Math.PI) * (0.4 + d.userData.r); d.position.set(Math.cos(d.userData.a) * r, hh, Math.sin(d.userData.a) * r); const sc = sz * 0.22 * (0.5 + d.userData.r) * Math.min(1, 0.2 + k / 0.25) * (1 - 0.5 * ph); d.scale.set(sc, sc * 1.5, sc); d.material.opacity = 0.75 * (1 - ph * 0.7) * Math.min(1, k / 0.2); d.visible = k > 0.03 && k < 1.4; }); };
  const turnTo = (c, p, w = 1) => { const t = Math.atan2(p.x - c.root.position.x, p.z - c.root.position.z); c.root.rotation.y = mix(c.root.rotation.y, t, w); };
  const shotH = (x, c, dist, ang = 0, up = 0.05, fov = 42, o = {}) => faceShot(x, c, dist, ang, up, fov, o);
  const hand = (c, side = 'R') => palm(c, side);
  const ex = (x, s, c, a, sz = 1.4) => bubble(x, s, FX.ex, headP(c, 1.2), a, sz);
  const qq = (x, s, c, a, sz = 1.4) => bubble(x, s, FX.q, headP(c, 1.2), a, sz);
  const faceShot = (x, c, dist, ang = 0, up = 0.05, fov = 42, o = {}) => shot(x, headP(c, -0.3), front(c, ang, up), dist, fov, o);
  const need = (x, p, name, o = {}) => { (x.need ||= []).push({ p, name, ...o }); };
  const needH = (x, c, o = {}) => need(x, () => headP(c, -0.25), c.name, { own: c.root, ...o });
  const hDance = (c, t, amt = 1, ph = 0) => { const b = t * 6.4 + ph, s = Math.sin(b); c.hip.position.y += 0.14 * Math.abs(Math.sin(b)) * amt; c.torso.rotation.z += 0.09 * s * amt; c.torso.rotation.y += 0.12 * Math.sin(b * 0.5) * amt; c.head.rotation.z += 0.12 * Math.sin(b + 0.7) * amt;
    c.root.updateMatrixWorld(true); reach(c, c.armR, c.torso.localToWorld(V(-1.85, 1.7 + 1.05 * s, 0.6)), amt); reach(c, c.armL, c.torso.localToWorld(V(1.85, 1.7 - 1.05 * s, 0.6)), amt); for (const L of [c.legR, c.legL]) if (L.knee) L.knee.rotation.x += 0.18 * Math.abs(Math.sin(b)) * amt; };

  const needP = (x, obj, name, dy = 0, o = {}) => need(x, () => { obj.updateMatrixWorld(true); return obj.getWorldPosition(V(0, 0, 0)).add(V(0, dy, 0)); }, name, { noOcc: true, ...o });
  const I0 = V(0, 196, -40); const BW = p => I0.clone().add(p);                         // barn-local -> world (barn sits at the island origin)
  const bob = (t, ph = 0, a = 1) => a * (0.35 * Math.sin(t * 1.7 + ph) + 0.15 * Math.sin(t * 2.9 + ph * 1.7));
  // floating person: weightless body (legs relaxed and a bit bent, arms drifting up/out), slow tumble; amt 0..1
  const weightless = (c, t, amt = 1, ph = 0) => { if (amt <= 0) return; c.root.updateMatrixWorld(true); const s1 = Math.sin(t * 2.2 + ph), s2 = Math.sin(t * 1.6 + ph + 1);
    reach(c, c.armR, c.torso.localToWorld(V(-1.7 - 0.2 * s1, 2.9 + 0.35 * s1, 0.5)), amt); reach(c, c.armL, c.torso.localToWorld(V(1.7 + 0.2 * s2, 2.9 + 0.35 * s2, 0.5)), amt);
    c.legR.piv.rotation.x += (0.25 + 0.2 * s1) * amt; c.legL.piv.rotation.x += (-0.15 - 0.2 * s1) * amt; if (c.legR.knee) c.legR.knee.rotation.x += (0.5 + 0.2 * s2) * amt; if (c.legL.knee) c.legL.knee.rotation.x += (0.35 - 0.2 * s2) * amt;
    c.head.rotation.x += -0.1 * amt; c.torso.rotation.z += 0.05 * s2 * amt; };
  // superhero-ish happy flight: one arm forward-up, the other back, legs together and back
  const flyPose = (c, t, amt = 1) => { if (amt <= 0) return; c.root.updateMatrixWorld(true); reach(c, c.armR, c.torso.localToWorld(V(-1.2, 3.4 + 0.15 * Math.sin(t * 3), 1.4)), amt); reach(c, c.armL, c.torso.localToWorld(V(1.8, 2.6 + 0.2 * Math.sin(t * 3 + 1), 0.4)), amt);
    c.legR.piv.rotation.x += (0.35 + 0.18 * Math.sin(t * 4)) * amt; c.legL.piv.rotation.x += (0.2 - 0.18 * Math.sin(t * 4)) * amt; if (c.legR.knee) c.legR.knee.rotation.x += 0.45 * amt; if (c.legL.knee) c.legL.knee.rotation.x += 0.3 * amt; };
  // dog: placed in scene, facing angle ry (dog looks along local +x => yaw = ry - PI/2 so ry is the heading like characters)
  const DOG_SC = 0.8; const dogAt = (x, s, p, ry = 0, sc = DOG_SC) => { const d = P.dog; s.add(d); d.position.copy(p); d.rotation.set(0, ry - Math.PI / 2, 0); d.scale.setScalar(sc); return d; };
  const dogWag = (t, a = 1) => { const D = P.dog.userData; D.tail.rotation.x = 0.7 * a * Math.sin(t * 16); D.tail.rotation.z = 0.15 * a; };
  const dogPaddle = (t, a = 1) => { const D = P.dog.userData; D.legs.forEach((l, i) => { l.rotation.z = a * 0.75 * Math.sin(t * 11 + (i % 2) * Math.PI + (i > 1 ? 0.6 : 0)); }); };
  const dogBark = (t, a = 1) => { const D = P.dog.userData; const b = Math.max(0, Math.sin(t * 9)); D.hd.rotation.z = a * (0.25 * b - 0.05); };
  const dogHead = () => { P.dog.updateMatrixWorld(true); return P.dog.userData.hd.getWorldPosition(V(0, 0, 0)); };
  const dogCollar = () => { P.dog.updateMatrixWorld(true); return P.dog.userData.collar.getWorldPosition(V(0, 0, 0)); };
  // leash from a hand to the collar (on the dog) or to the loose collar (after it slipped)
  const leashOn = (x, s, c, side = 'L', to = null, sag = 0.5) => { const L = P.leash; s.add(L); L.position.set(0, 0, 0); L.userData.collar.visible = false; const a = palm(c, side); L.userData.set(a, to || dogCollar(), sag); return L; };
  // seat belt over a seated lap (between the thighs' midpoints, just above them); opened by k
  const beltOn = (x, s, c, b, k = 0) => { c.root.updateMatrixWorld(true); const m = V(0, 0, 0); for (const L of [c.legR, c.legL]) { const a = L.piv.getWorldPosition(V(0, 0, 0)), kn = L.knee.getWorldPosition(V(0, 0, 0)); m.add(a.lerp(kn, 0.42)); } m.multiplyScalar(0.5).add(V(0, 0.52 * c.root.scale.y, 0));
    s.add(b); b.position.copy(m); b.rotation.set(0, c.root.rotation.y, 0); b.scale.setScalar(c.root.scale.y); b.userData.open(k); return b; };
  const led = (top, big, col) => WU.led(top, big, col);
  const towerLed = (k = 0) => V(0, 8.4, 12 - 2.4 - 0.4);           // LED board on the tower's -z face (toward the fountain)
  const flight = (x, c, p0, p1, t0 = 0, t1 = 1) => { const k = eio(seg(x.u, t0, t1)); c.root.position.copy(p0.clone().lerp(p1, k)); };
  const dogWalk = (x, s, L, t0, t1, a, b, sc = DOG_SC) => { const u = seg(L, t0, t1); const k = cl(u); const p = V(a[0] + (b[0] - a[0]) * k, 0, a[1] + (b[1] - a[1]) * k); const ry = Math.atan2(b[0] - a[0], b[1] - a[1]); const d = dogAt(x, s, p, ry, sc); const mv = (L > t0 && L < t1) ? 1 : 0; dogPaddle(L * 1.1, 0.45 * mv); d.userData.body.position.y = 0.05 * Math.abs(Math.sin(L * 11)) * mv; return d; };
  const bench = i => PZ.benches[i];
  // seat a character on plaza bench i at offset `off` along the bench (local x); faces where the bench faces
  const onBench = (x, c, i, off = 0, w = 1) => { const B = bench(i); const p = V(off, 0, 0.12).applyAxisAngle(V(0, 1, 0), B.ry).add(V(B.x, 0, B.z)); put(x, W_, c, p.x, p.z, B.ry, 0); sit15(c, SC.seat, w); c.allowObst = new Set(['banco']); lap(c, w); return c; };
  const benchFront = (i, d = 1, y = 0) => { const B = bench(i); return V(Math.sin(B.ry) * d, y, Math.cos(B.ry) * d); };
  const benchP = (i, off = 0, y = 0) => { const B = bench(i); return V(off, y, 0).applyAxisAngle(V(0, 1, 0), B.ry).add(V(B.x, 0, B.z)); };
  // ======================= PART 1 (0 – 29.32 s) =======================
  // 0.00 "Neste mundo," — HIM walks toward us across the plaza with Pipoca on the leash; clock tower + LED behind; open hand at "mundo"
  at(0.0, 'abertura', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 4)); wput(x, N, 1.0, 7.4, Math.PI); walkPath(N, x.L, 0, 2.2, [1.0, 7.4], [1.0, 2.8]); alive(N, T_);
    const g = gestW(x.L, 0.3, 9, 0.35); pose15(N, 'wave', g, T_); N.setFace(g > 0.3 ? { eyes: 'happy', mouth: 'grin' } : { eyes: 'normal', mouth: 'smile' }); lookTo(N, camera.position, 0.5);
    const d = dogWalk(x, s, x.L, 0, 2.2, [3.3, 7.0], [3.3, 2.4]); dogWag(T_); d.userData.hd.rotation.z = 0.12; leashOn(x, s, N, 'R', null, 0.7);
    shot(x, headP(N, -1.6).lerp(dogHead(), 0.3), V(-0.12, 0.05, -1), 12.5, 44, { push: 0.12, orb: 0.06, punch: 0.3, pk: 0.06 }); needH(x, N); need(x, () => dogHead(), 'pipoca', { noOcc: true }); return s; });
  // 0.90 "uma vez por ano" — calendar on the tower: the page flips from 9 to 10 DEZEMBRO, circled "SEM GRAVIDADE"
  at(0.90, 'umavez', x => { const s = W_; sunAt(V(0, 0, 12)); const cal = P.cal; s.add(cal); cal.position.set(2.55, 5.4, 12); cal.rotation.y = Math.PI / 2; cal.scale.setScalar(0.62);
    cal.set({ top: 'DEZEMBRO', big: '9', col: '#1a1a2a' }, { top: 'DEZEMBRO', big: '10', sub: 'SEM GRAVIDADE', circle: true }, eio(seg(x.L, 0.12, 0.45)));
    shot(x, V(2.6, 5.1, 12), V(1, 0.06, 0.3), 9, 42, { push: 0.3, orb: -0.05 }); need(x, () => V(2.6, 5.2, 12), 'calendario', { noOcc: true }); return s; });
  // 2.10 "a gravidade desliga" — dark room, a big panel GRAVIDADE ON/OFF: a suited hand pulls the lever down at "desliga" (who? we find out later)
  at(2.10, 'alavanca', x => { const s = CASA; const T_ = x.t; const lv = s.userData.lever; const k = eio(seg(x.L, 0.42, 0.62)); lv.userData.set(k); put(x, s, MAY, 6.6, -7.8, -2.88); alive(MAY, T_); MAY.noFrame = true; MAY.setFace({ eyes: 'angry', mouth: 'grin' });
    lv.updateMatrixWorld(true); reach(MAY, MAY.armR, lv.userData.knobW().add(V(0.25, 0.05, 0.25)), sm(seg(x.L, 0.0, 0.3))); tint(0.82, 0.78, 1.0); grade.vig.value = 0.75; flash(x, 0.6, 0.35, 0.2); if (x.L > 0.6) { tint(1.0, 0.7, 0.75); }
    camAt(x, V(4.5, 6.2, -5.0).lerp(V(4.7, 5.9, -5.8), eio(x.u)), V(6.0, 3.9, -11.2), 50); camera.fov *= 1 - 0.14 * eo(seg(x.L, 0.58, 0.85)); need(x, () => CS.lever.clone().add(V(0, 0.6, 0.6)), 'alavanca', { noOcc: true }); return s; });
  // 3.37 "por 10 minutos" — low angle on the tower LED: "10:00"
  at(3.37, 'dezmin', x => { const s = W_; sunAt(V(0, 0, 8)); led('SEM GRAVIDADE', '10:00', '#ffb020'); const tp = towerLed(); shot(x, tp, V(0.28, -0.42, -1), 9.5, 44, { push: 0.2, punch: 0.47, pk: 0.07 }); need(x, () => tp.clone(), 'led', { noOcc: true }); return s; });
  // 4.54 "E tudo que passa" — a girl's balloon slips out of her hand and rises; the camera tilts up after it
  at(4.54, 'balao', x => { const s = W_; const T_ = x.t; sunAt(V(-5, 0, 46)); const k0 = K[0]; wput(x, k0, -5, 46, Math.PI - 0.4); alive(k0, T_);
    const up = seg(x.L, 0.18, 1.7); k0.setFace(x.L < 0.25 ? { eyes: 'happy', mouth: 'smile' } : { eyes: 'wide', mouth: 'o', browUp: 1 }); reach(k0, k0.armR, k0.torso.localToWorld(V(-0.9, 3.1 + 0.4 * sm(seg(x.L, 0.2, 0.5)), 1.0)), 1); lookTo(k0, V(-5, 5 + 14 * up, 46.5), sm(seg(x.L, 0.15, 0.5)));
    const b = P.balloons[0]; s.add(b); const bp0 = palm(k0, 'R'); b.position.copy(bp0).add(V(0.3 * up, -0.3 + 22 * up * up + 3 * up, 0.2 * up)); b.rotation.z = 0.2 * Math.sin(T_ * 2); b.scale.setScalar(1.1);
    const bt = b.position.clone().add(V(0, 2.8, 0)); camAt(x, V(-2.6, 3.4, 37.0), headP(k0, -0.4).lerp(bt, eo(seg(x.L, 0.12, 0.7))), 48); need(x, () => b.position.clone().add(V(0, 2.8, 0)), 'balao', { noOcc: true }); if (x.L < 0.2) needH(x, k0); else k0.noFrame = true; x.noBg = x.L > 0.9; return s; });
  // 6.18 "nunca mais volta" — from under the cloud layer: the balloon rises and is swallowed by the clouds
  at(6.18, 'nuvens1', x => { const s = W_; const T_ = x.t; const b = P.balloons[0]; s.add(b); b.scale.setScalar(2.2); const k = seg(x.L, 0, 1.5); b.position.set(146, 128 + 22 * k, 52); b.rotation.z = 0.15 * Math.sin(T_ * 2);
    if (x.L > 1.0) puff(x, s, V(146, 148, 52), seg(x.L, 1.0, 1.58), 5, { amt: 0.7 });
    camAt(x, V(158, 121, 70).lerp(V(157, 123, 68), eio(x.u)), V(147, 140, 51), 50); if (x.L < 1.0) need(x, () => b.position.clone().add(V(0, 6, 0)), 'balao', { noOcc: true }); x.noBg = true; return s; });
  // 7.76 "Hoje, o meu cachorro" — HIM kneels petting Pipoca; Pipoca wags and barks happily at "cachorro"
  at(7.76, 'cachorro', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 4)); wput(x, N, 0.6, 7.2, Math.PI - 0.35); crouch(N, 1); alive(N, T_); dogAt(x, s, V(-1.4, 0, 5.0), 0.45); dogWag(T_, 1.2); dogBark(T_, x.L > 0.95 ? 1 : 0);
    const hd = dogHead(); reach(N, N.armL, hd.clone().add(V(0.1, 0.55 + 0.08 * Math.sin(T_ * 5), 0)), 1); lookTo(N, hd, 0.8); N.setFace({ eyes: 'happy', mouth: 'grin', blush: 1 }); if (x.L > 0.95) hearts(x, s, hd.clone().add(V(0, 0.8, 0)), 0.9, 1.0);
    shot(x, hd.clone().lerp(headP(N, -0.4), 0.5), V(0.2, 0.12, -1), 7.0, 44, { push: 0.14, orb: 0.06, punch: 0.98, pk: 0.08 }); needH(x, N); need(x, () => dogHead(), 'pipoca', { noOcc: true }); return s; });
  // 9.14 "passou das nuvens" — Pipoca paddling in the air, rising into the cloud layer
  at(9.14, 'passou', x => { const s = W_; const T_ = x.t; const k = seg(x.L, 0, 1.3); const d = dogAt(x, s, V(150, 136 + 15 * k, 60), 0.6, 1.0); dogPaddle(T_, 1); dogBark(T_, 1); dogWag(T_, 0.6); d.rotation.z = 0.25 * Math.sin(T_ * 2.5); d.userData.body.rotation.x = 0.2 * Math.sin(T_ * 3);
    if (x.L > 0.8) puff(x, s, V(150, 149, 60), seg(x.L, 0.8, 1.12), 4, { amt: 0.7 }); camAt(x, V(157, 132, 69).lerp(V(156, 135, 67), eio(x.u)), dogHead().add(V(0, -0.5, 0)), 44); if (x.L < 0.85) need(x, () => dogHead(), 'pipoca', { noOcc: true }); x.noBg = true; return s; });
  // 10.26 "Aqui, todo mundo se prepara para esse dia" — the avenue: a man straps his car down, a woman carries a rope coil (travelling)
  const CARP = V(3.5, 0, 46);
  const carTied = (x, s) => { const car = P.cars[1]; s.add(car); car.position.copy(CARP); car.rotation.y = 0; const st = P.straps; s.add(st); st.position.copy(CARP); st.rotation.y = 0; return car; };
  at(10.26, 'prepara', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 44)); carTied(x, s);
    wput(x, A2, 1.6, 50.2, Math.PI); alive(A2, T_); A2.setFace({ eyes: 'squeeze', mouth: 'grimace', sweat: 1 }); A2.allowObst = new Set(['carro', 'cintas']); const pull = 0.5 + 0.5 * Math.sin(T_ * 5); reach(A2, A2.armR, V(1.75, 2.9 - 0.4 * pull, 48.6), 1); reach(A2, A2.armL, V(1.45, 2.3 - 0.4 * pull, 48.8), 1); lookTo(A2, camera.position, 0.5); A2.torso.rotation.x += 0.12 * pull; A2.hip.position.y -= 0.1 * pull;
    wput(x, A1, -8, 54, 0.5); walkPath(A1, x.L, -0.5, 3.0, [-9, 52], [-4.5, 60]); alive(A1, T_); A1.setFace({ eyes: 'normal', mouth: 'smile' }); const rp = P.rope; s.add(rp); A1.root.updateMatrixWorld(true); reach(A1, A1.armL, A1.torso.localToWorld(V(0.7, 1.4, 1.0)), 1); rp.position.copy(palm(A1, 'L')); rp.rotation.set(0, A1.root.rotation.y + Math.PI / 2, 0); A1.noFrame = true;
    camPath(x, V(5.6, 6.4, 38.6), V(4.8, 6.1, 40.0), V(2.2, 3.4, 48.6), V(2.0, 3.6, 48.8), 46); needH(x, A2); need(x, () => V(2.6, 3.7, 46.8), 'carro', { noOcc: true }); return s; });
  // 11.78 "se prepara" — close: he yanks the strap tight (grunt), the car is tied down; satisfied nod
  at(11.78, 'prepara2', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 44)); carTied(x, s);
    wput(x, A2, 1.6, 50.2, Math.PI); alive(A2, T_); A2.allowObst = new Set(['carro', 'cintas']); const yank = springE(seg(x.L, 0.15, 0.5)); reach(A2, A2.armR, V(1.75, 3.1 - 0.7 * yank, 48.6), 1); reach(A2, A2.armL, V(1.45, 2.5 - 0.7 * yank, 48.8), 1); lookTo(A2, camera.position, 0.6); A2.torso.rotation.x += 0.2 * yank; A2.hip.position.y -= 0.18 * yank;
    A2.setFace(x.L < 0.5 ? { eyes: 'squeeze', mouth: 'grimace', sweat: 1 } : { eyes: 'happy', mouth: 'grin' }); if (x.L > 0.7) { const g = gestW(x.L, 0.75, 9, 0.3); A2.torso.rotation.x -= 0.15 * g; }
    faceShot(x, A2, 7.0, 0.35, 0.55, 42, { push: 0.15, orb: 0.06 }); needH(x, A2); return s; });
  // 13.06 "O padeiro amarra cada pão num barbante" — the baker ties a string bow on a loaf; the other loaves are already tied to the rail
  const LOAF_Z = [-2.0, -1.2, -0.4, 0.4, 1.2, 2.0]; const BT = V(-23.8, 2.5, 37.6);
  const breads = (x, s, T_, lift = 0) => { const rl = P.rail; s.add(rl); rl.position.copy(BT); P.loaves.forEach((lf, i) => { s.add(lf); const z = BT.z + LOAF_Z[i]; const fl = lift * (1.1 + 0.2 * Math.sin(T_ * 2 + i)); lf.position.set(BT.x + 0.25, BT.y + 0.22 + fl, z); lf.rotation.set(0, Math.PI / 2 + 0.1 * Math.sin(i * 2.3), 0.05 * Math.sin(T_ * 2 + i) * lift); lf.scale.setScalar(0.85);
      const st = P.strings[i]; s.add(st); const a = lf.position.clone().add(V(0, 0.32, 0)), b = V(BT.x, BT.y + 1.65, z); const L_ = a.distanceTo(b); st.position.copy(a.clone().lerp(b, 0.5)); st.scale.set(1, L_, 1); st.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); }); };
  at(13.06, 'padeiro', x => { const s = W_; const T_ = x.t; sunAt(V(-24, 0, 38)); breads(x, s, T_, 0); wput(x, BAK, -26.5, 37.0, Math.PI / 2); alive(BAK, T_); BAK.allowObst = new Set(['mesa-padaria']);
    const tie = Math.sin(T_ * 9) * (x.L < 0.7 ? 1 : 0); reach(BAK, BAK.armR, V(BT.x + 0.1, BT.y + 0.75 + 0.12 * tie, BT.z - 1.25), 1); reach(BAK, BAK.armL, V(BT.x + 0.1, BT.y + 0.75 - 0.12 * tie, BT.z - 0.15), 1); const pull = springE(seg(x.L, 0.6, 0.85)); BAK.torso.rotation.x += 0.12 - 0.05 * pull; lookTo(BAK, V(BT.x, BT.y + 1.2, BT.z - 0.7), 0.6);
    BAK.setFace(x.L < 0.6 ? { eyes: 'normal', mouth: 'flat', brow: 0.3 } : { eyes: 'happy', mouth: 'grin' }); if (x.L > 0.62) sparks(x, s, V(BT.x + 0.2, BT.y + 0.9, BT.z - 0.7), { r: 0.5, size: 0.18, amt: 1 - seg(x.L, 0.8, 1.2), up: 0.8 });
    shot(x, V(-25.2, 4.6, 37.0), V(1, -0.05, -0.55), 8.4, 44, { push: 0.15, orb: 0.06 }); needH(x, BAK); return s; });
  at(14.27, 'cadapao', x => { const s = W_; const T_ = x.t; sunAt(V(-24, 0, 38)); breads(x, s, T_, 0); wput(x, BAK, -26.5, 37.0, Math.PI / 2); alive(BAK, T_); BAK.allowObst = new Set(['mesa-padaria']); BAK.noFrame = true; BAK.setFace({ eyes: 'happy', mouth: 'smile' });
    camPath(x, V(-17.4, 4.8, 31.4), V(-18.1, 4.6, 32.4), V(-24.4, 3.3, 37.0), V(-24.4, 3.3, 37.8), 42); for (const i of [1, 3]) need(x, () => P.loaves[i].position.clone(), 'pao' + i, { noOcc: true }); return s; });
  // 15.46 "A escola tem cinto de segurança nas cadeiras" — the class seated, each kid belted to the chair (side view under the desks)
  const AS = () => AULA.userData.seats;
  const deskAt = i => { const st = AS()[i]; const o = (AULA.userData.obst || []).find(o => o.name === 'carteira' && Math.abs(o.obj.position.x - st.x) < 0.1 && Math.abs(o.obj.position.z - st.dz) < 0.1); return o && o.obj; };
  { const r0 = AULA.userData.reset; AULA.userData.reset = () => { r0 && r0(); for (const o of AULA.userData.obst || []) if (o.name === 'carteira') o.obj.visible = true; }; }
  const classSeat = (x, s, c, i, w = 1) => { const st = AS()[i]; put(x, s, c, st.x, st.z, Math.PI, 0); sit15(c, SC.seat, w); c.allowObst = new Set(['cadeira', 'mesa', 'carteira']); lap(c, w); return c; };
  const ROW = [[K[0], 4], [K[1], 5], [K[2], 6], [K[3], 7], [K[4], 0], [K[5], 1], [K[6], 2], [K[7], 3]];
  at(15.46, 'escola', x => { const s = AULA; const T_ = x.t; ROW.forEach(([c, i], j) => { classSeat(x, s, c, i); alive(c, T_, 1, j); c.setFace({ eyes: 'normal', mouth: 'smile' }); beltOn(x, s, c, P.belts[j], 0); c.noFrame = true; });
    lookTo(K[1], camera.position, 0.4); K[1].setFace({ eyes: 'happy', mouth: 'grin' }); K[1].noFrame = false; camPath(x, V(-0.3, 8.2, -4.4), V(-0.4, 7.8, -3.4), headP(K[1], -1.3), headP(K[1], -1.3), 44); needH(x, K[1]); return s; });
  // 16.18 "cinto de segurança" — close on a lap: two hands bring the buckle ends together: CLICK
  at(16.18, 'cinto', x => { const s = AULA; const T_ = x.t; const c = K[1]; classSeat(x, s, c, 2); alive(c, T_); const k = 1 - eio(seg(x.L, 0.15, 0.45)); const dk = deskAt(2); if (dk) dk.visible = false; const b = beltOn(x, s, c, P.belts[1], k); b.scale.multiplyScalar(1.45); b.position.y += 0.08; c.setFace({ eyes: 'happy', mouth: 'smile' });
    reach(c, c.armR, b.localToWorld(V(-0.95, -0.2, 0.2)), 1); reach(c, c.armL, b.localToWorld(V(0.35 + 0.65 * k, -0.2 + 0.12 * k, 0.2)), 1); if (x.L > 0.45) sparks(x, s, b.position.clone().add(V(0, 0.3, 0)), { r: 0.4, size: 0.16, amt: 1 - seg(x.L, 0.6, 1.0), up: 0.6, col: '#ffffff' });
    c.noFrame = true; const bp = b.position.clone(); camAt(x, bp.clone().add(V(-0.5, 3.6, -2.6)).lerp(bp.clone().add(V(-0.35, 3.0, -2.1)), eio(x.u)), bp.clone().add(V(0, 0.2, 0.15)), 50); x.noLens = true; need(x, () => P.belts[1].position.clone(), 'cinto', { noOcc: true }); return s; });
  at(17.32, 'cadeiras', x => { const s = AULA; const T_ = x.t; ROW.forEach(([c, i], j) => { classSeat(x, s, c, i); alive(c, T_, 1, j); c.setFace({ eyes: 'normal', mouth: 'smile' }); c.noFrame = true; });
    [8, 9, 10, 11].forEach((i, j) => { const st = AS()[i]; const b = P.belts[j]; s.add(b); b.position.set(st.x, SC.seat + 0.3, st.z - 0.1); b.rotation.set(0, Math.PI, 0); b.scale.setScalar(1.1); b.userData.open(0); });
    camPath(x, V(-9.0, 7.5, 10.4), V(-7.6, 7.0, 10.9), V(-3.5, 1.4, 13.7), V(0.0, 1.4, 13.7), 46); need(x, () => P.belts[1].position.clone(), 'cinto', { noOcc: true }); return s; });
  // 18.18 "E o seu Wilson" — Seu Wilson on a plaza bench, arms crossed, the grumpiest face in town
  const WB = 4; // his bench (south side, faces the fountain and the sun)
  at(18.18, 'wilson', x => { const s = W_; const T_ = x.t; sunAt(V(-4, 0, -2)); onBench(x, WIL, WB, 0.0); alive(WIL, T_); pose15(WIL, 'crossArms', 1, T_); WIL.setFace({ eyes: 'angry', mouth: 'frown', browW: 1 }); WIL.head.rotation.y += 0.25 * sm(seg(x.L, 0.2, 0.6));
    faceShot(x, WIL, 8.0, 0.35, 0.02, 42, { push: 0.14, orb: -0.06 }); needH(x, WIL); return s; });
  // 18.98 "perdeu a dentadura" — warm flashback: he laughs, the dentures pop out of his mouth and float away
  at(18.98, 'perdeu', x => { const s = W_; const T_ = x.t; flashback(); sunAt(V(-4, 0, -2)); onBench(x, WIL, WB, 0.0); alive(WIL, T_); const out = x.L > 0.6; pose15(WIL, 'laugh', out ? 1 - sm(seg(x.L, 0.6, 0.9)) : 1, T_); WIL.setFace(out ? { eyes: 'circle', mouth: 'o' } : { eyes: 'happy', mouth: 'laugh' });
    if (out) startle(WIL, x.L, 0.62, 0.6); const d = P.dent; s.add(d); const k = seg(x.L, 0.6, 1.2); const mp = mouthP(WIL); d.position.copy(mp).add(front(WIL, 0, 0).multiplyScalar(0.4 + 1.2 * eo(k))).add(V(0, 2.2 * k * k + 0.5 * k, 0)); d.rotation.set(0.6 * k, WIL.root.rotation.y + 2 * k, 0.4 * Math.sin(T_ * 4) * k); d.visible = out; if (out) reach(WIL, WIL.armL, d.position.clone().add(V(0, -0.5, 0)), 0.8 * sm(seg(x.L, 0.75, 1.0)));
    if (out) need(x, () => P.dent.position.clone(), 'dentadura', { noOcc: true }); shot(x, headP(WIL, -0.3).lerp(d.position, out ? 0.45 * eo(seg(x.L, 0.6, 1.0)) : 0), front(WIL, 0.3, 0.12), 8.2, 44, { push: 0.1, punch: 0.62, pk: 0.1 }); needH(x, WIL); return s; });
  // 20.17 "em 1998" — the dentures drift up past the clock tower whose LED reads 1998
  at(20.17, 'ano1998', x => { const s = W_; flashback(); sunAt(V(0, 0, 9)); led('ANO', '1998', '#ffb020'); const d = P.dent; s.add(d); const k = seg(x.L, 0, 1.04); d.position.set(1.6, 7.0 + 3.6 * k, 7.0); d.rotation.set(0.4 + 1.5 * k, 2.4 * k, 0.3); d.scale.setScalar(1.25);
    camAt(x, V(4.0, 5.6, -0.5).lerp(V(4.2, 8.0, 0.4), eio(x.u)), V(1.0, 7.8, 8.8).lerp(V(1.2, 9.6, 8.8), eio(x.u)), 38); need(x, () => P.dent.position.clone(), 'dentadura', { noOcc: true }); need(x, () => towerLed(), 'led', { noOcc: true }); return s; });
  // 21.21 "e nunca mais sorriu" — a boy pulls a funny face for him; nothing. Then a close-up: the frown, head shaking at "sorriu"
  at(21.21, 'naosorri', x => { const s = W_; const T_ = x.t; sunAt(V(-4, 0, -2)); onBench(x, WIL, WB, 0.0); alive(WIL, T_); pose15(WIL, 'crossArms', 1, T_); WIL.setFace({ eyes: 'tired', mouth: 'frown' }); const kp = benchP(WB, 3.7).add(benchFront(WB, 1.9)); const k3 = K[3];
    wput(x, k3, kp.x, kp.z, bench(WB).ry - 0.8); alive(k3, T_); pose15(k3, 'handsHead', gestW(x.L, 0.15, 9, 0.3), T_); k3.setFace({ eyes: 'squeeze', mouth: 'grin', tongue: 1 }); k3.hip.position.y += 0.15 * Math.abs(Math.sin(T_ * 7)); lookTo(WIL, headP(k3), 0.5);
    shot(x, headP(WIL, -0.8).lerp(headP(k3, -0.8), 0.55), benchFront(WB, 1).add(V(0, 0.06, 0)).applyAxisAngle(V(0, 1, 0), 0.25), 10.5, 42, { push: 0.1, orb: 0.05 }); needH(x, WIL); needH(x, k3); return s; });
  at(22.54, 'nuncamais', x => { const s = W_; const T_ = x.t; sunAt(V(-4, 0, -2)); onBench(x, WIL, WB, 0.0); alive(WIL, T_); pose15(WIL, 'crossArms', 1, T_); WIL.setFace({ eyes: 'tired', mouth: 'frown', browW: 0.6 }); if (x.L > 0.32) headShake(WIL, x.L, 0.7 * (1 - seg(x.L, 0.8, 1.0)));
    faceShot(x, WIL, 4.6, 0.12, 0.04, 40, { push: 0.18 }); needH(x, WIL); return s; });
  // 23.54 "Na escola, me chamam de" — the class points and laughs at him standing at the board
  at(23.54, 'zoam', x => { const s = AULA; const T_ = x.t; [[K[2], 1, 'R'], [K[7], 2, 'L'], [K[1], 5, 'R'], [K[0], 6, 'L']].forEach(([c, i, sd], j) => { classSeat(x, s, c, i); alive(c, T_, 1, j); const g = gestW(x.L, 0.08 + 0.1 * j, 9, 0.3); c.root.updateMatrixWorld(true); reach(c, c['arm' + sd], c.torso.localToWorld(V(sd === 'R' ? -0.6 : 0.6, 1.5, 3.0)), g); c.setFace({ eyes: 'happy', mouth: 'laugh' }); c.head.rotation.z += 0.1 * Math.sin(T_ * 7 + j); c.torso.rotation.z += 0.05 * Math.sin(T_ * 7 + j); if (j > 1) c.noFrame = true; });
    camPath(x, V(0.2, 4.6, -9.6), V(0.1, 4.4, -8.4), V(0.0, 3.0, 3.0), V(0.0, 3.0, 3.0), 50); needH(x, K[2]); needH(x, K[7]); return s; });
  // 24.76 "Pena." — close: a white feather drifts down and lands on his top hat; he rolls his eyes up to it
  at(24.76, 'pena', x => { const s = AULA; const T_ = x.t; put(x, s, N, 0.5, -5.2, 0); alive(N, T_); N.setFace(x.L < 0.4 ? { eyes: 'normal', mouth: 'flat' } : { eyes: 'tired', mouth: 'frown' }); N.head.rotation.x += -0.12 * sm(seg(x.L, 0.3, 0.6));
    const f = P.feather; s.add(f); const k = seg(x.L, 0, 0.42); const top = headP(N, 0.98); f.position.copy(top).add(V(0.9 * (1 - k) * Math.cos(k * 9), 1.5 * (1 - k), 0.3 * (1 - k))); f.rotation.set(-1.45 + 0.3 * Math.sin(k * 8) * (1 - k), 0.5, 0.25 * Math.sin(k * 10) * (1 - k)); f.scale.setScalar(1.6);
    shot(x, headP(N, 0.5), front(N, 0.2, 0.12), 6.6, 44, { push: 0.15, punch: 0.42, pk: 0.1 }); needH(x, N); need(x, () => P.feather.position.clone(), 'pena', { noOcc: true }); return s; });
  // 25.40 "Eu sou o mais leve da turma" — he steps onto a bathroom scale in front of the class; the needle barely moves
  at(25.40, 'balanca', x => { const s = AULA; const T_ = x.t; const sc = P.scale; s.add(sc); sc.position.set(0.5, 0, -4.6); const on = sm(seg(x.L, 0.15, 0.55)); put(x, s, N, 0.5, -6.3, 0); walkPath(N, x.L, 0, 0.55, [0.5, -6.3], [0.5, -4.6]); alive(N, T_); N.root.position.y = 0.3 * on; N.allowObst = new Set(['balanca']);
    sc.userData.set(0.02 + 0.01 * Math.sin(T_ * 9) * on); N.setFace({ eyes: 'normal', mouth: 'smallo' }); N.head.rotation.x += 0.35 * on; [[K[1], 5], [K[2], 6]].forEach(([c, i], j) => { classSeat(x, s, c, i); alive(c, T_, 1, j); c.setFace({ eyes: 'happy', mouth: 'grin' }); c.noFrame = true; });
    shot(x, headP(N, -1.6), V(0.5, 0.18, 1), 9.0, 44, { push: 0.12, orb: 0.05 }); needH(x, N); return s; });
  at(26.09, 'ponteiro', x => { const s = AULA; const T_ = x.t; const sc = P.scale; s.add(sc); sc.position.set(0.5, 0, -4.6); put(x, s, N, 0.5, -4.6, 0, 0.3); alive(N, T_); N.noFrame = true; sc.userData.set(0.02 + 0.012 * Math.sin(T_ * 7));
    const dp = sc.userData.dial(); camAt(x, dp.clone().add(V(0.15, 2.0, 1.25)).lerp(dp.clone().add(V(0.05, 1.5, 0.9)), eio(x.u)), dp, 40); need(x, () => sc.userData.dial(), 'balanca', { noOcc: true, box: [-0.86, 0.86, -0.6, 0.9] }); x.noLens = true; return s; });
  // 27.02 "No futebol," — the school pitch: he dribbles the ball, happy
  const FC = V(0, 0, 262);
  at(27.02, 'futebol', x => { const s = W_; const T_ = x.t; sunAt(FC); wput(x, N, -6, FC.z + 6, 0.9); walkPath(N, x.L, 0, 2.0, [-6, FC.z + 6], [2, FC.z + 9.4], { run: 1 }); alive(N, T_); N.setFace({ eyes: 'happy', mouth: 'grin' });
    const b = P.ball; s.add(b); b.scale.setScalar(0.55); N.root.updateMatrixWorld(true); const fp = N.root.position.clone().add(front(N, 0, 0).multiplyScalar(1.3)); b.position.set(fp.x, 0.55 + 0.25 * Math.abs(Math.sin(T_ * 6)), fp.z); b.rotation.x = T_ * 8;
    const k1 = K[1]; wput(x, k1, 8, FC.z + 6, -1.6); walkPath(k1, x.L, 0, 2.0, [8, FC.z + 6], [4.5, FC.z + 9], { run: 1 }); alive(k1, T_); k1.setFace({ eyes: 'angry', mouth: 'grin' }); k1.noFrame = true;
    shot(x, headP(N, -1.6), V(0.25, 0.12, 1), 12, 46, { push: 0.1 }); needH(x, N); return s; });
  // 27.87 "qualquer empurrão" — the big kid taps him with a shoulder...
  at(27.87, 'empurrao', x => { const s = W_; const T_ = x.t; sunAt(FC); const P0 = V(0.5, 0, FC.z + 8); wput(x, N, P0.x, P0.z, 1.3); alive(N, T_); N.setFace(x.L < 0.45 ? { eyes: 'happy', mouth: 'smile' } : { eyes: 'circle', mouth: 'o' });
    const k1 = K[1]; const hit = sm(seg(x.L, 0.2, 0.45)); wput(x, k1, P0.x + 3.6 - 1.15 * hit, P0.z - 0.4, -1.45); alive(k1, T_); k1.setFace({ eyes: 'normal', mouth: 'smirk' }); k1.torso.rotation.z += -0.2 * hit; k1.noCollide = new Set([N.name]); N.noCollide = new Set([k1.name]);
    const push = eo(seg(x.L, 0.42, 0.82)); N.root.position.x -= 1.8 * push; N.root.rotation.z = 0.35 * push; N.torso.rotation.x -= 0.3 * push; pose15(N, 'scared', push, T_);
    shot(x, V(P0.x + 1.0 - 1.6 * push, 3.2, P0.z - 0.2), V(0.12, 0.08, 1), 16.5, 44, { push: 0.12 }); needH(x, N); needH(x, k1); return s; });
  // 28.69 "me derruba." — ...and he flies 6 m backwards, tumbling, and lands flat on the grass (dust)
  at(28.69, 'derruba', x => { const s = W_; const T_ = x.t; sunAt(FC); const P0 = V(-1.3, 0, FC.z + 8); const k = seg(x.L, 0, 0.5); const land = x.L > 0.5;
    wput(x, N, P0.x - 7 * eo(k), P0.z, 1.3); N.root.position.y = land ? 0.55 : 0.55 + 3.2 * Math.sin(Math.PI * k); N.root.rotation.set(-1.45 * eio(k), 1.3, 0, 'YXZ'); pose15(N, 'scared', 1, T_); N.setFace(land ? { eyes: 'closed', mouth: 'wavy' } : { eyes: 'circle', mouth: 'scream' }); N.noCollide = new Set(); N.allowObst = new Set(['campo']);
    if (land) { dust(x, s, V(P0.x - 7, 0.2, P0.z), seg(x.L, 0.5, 0.62), 3.5); shake(x, 0.18 * (1 - seg(x.L, 0.5, 0.62))); }
    const lk = N.root.position.clone().add(V(-2.0 * eio(k), 1.2, 0)); camAt(x, V(P0.x - 4.2, 3.0, P0.z + 11.5), lk, 50); need(x, () => N.root.position.clone().add(V(-2.0 * eio(seg(x.L, 0, 0.5)), 1.2, 0)), 'heroi', { noOcc: true }); return s; });
  // ======================= PART 2 (29.32 – 54.0 s): gravity switches off; Pipoca floats away =======================
  { const r0 = WU.reset; WU.reset = () => { r0 && r0(); PZ.benches.forEach(B => { B.g.position.set(B.x, 0, B.z); B.g.rotation.set(0, B.ry, 0); }); }; }
  const HB = 3, HOFF = -1.0;                                  // his bench (south side, sunlit) and seat offset; Pipoca floats on his left (+x side)
  const f3 = benchFront(HB, 1);                               // where bench 3 faces
  const s3 = V(1, 0, 0).applyAxisAngle(V(0, 1, 0), bench(HB).ry);  // bench 3 local +x (his left)
  // him seated + belted; returns the belt
  const heroSeat = (x, T_, beltK = 0, belt = true) => { onBench(x, N, HB, HOFF); alive(N, T_); return belt ? beltOn(x, W_, N, P.belts[0], beltK) : null; };
  // Pipoca floating beside him at height h (above the seat) — wriggle amount w
  const dogFloat = (x, T_, h, w = 0.5, extra = V(0, 0, 0)) => { const p = benchP(HB, HOFF + 2.2, SC.seat + h).add(f3.clone().multiplyScalar(0.9)).add(V(0, 0.25 * Math.sin(T_ * 1.8), 0)).add(extra); const d = dogAt(x, W_, p, bench(HB).ry + 0.5 + w * 0.5 * Math.sin(T_ * 6), 1.0 * DOG_SC);
    d.rotation.z = 0.15 * Math.sin(T_ * 2.1) + w * 0.35 * Math.sin(T_ * 7.5); d.rotation.x = w * 0.3 * Math.sin(T_ * 5.3); dogPaddle(T_, 0.5 + 0.5 * w); dogWag(T_, 0.4 + w); return d; };
  // his left hand holding the leash toward the dog (collar on the dog)
  const holdLeash = (x, T_, w = 1, toDog = true) => { N.root.updateMatrixWorld(true); const c = dogCollar(); const hp = N.torso.localToWorld(V(1.8, 0.6, 1.0)); reach(N, N.armL, hp.lerp(c, 0.08), w); return leashOn(x, W_, N, 'L', toDog ? null : undefined, 0.25); };
  // the townspeople belted on benches 4 and 2, slightly lifted, arms drifting
  const townSeat = (x, T_, lift = 0, list = [[WIL, 4, -1.9], [A1, 4, 1.9], [BAK, 2, 0]]) => list.forEach(([c, i, off], j) => { onBench(x, c, i, off); alive(c, T_, 1, j); beltOn(x, W_, c, P.belts[j + 2], 0); c.hip.position.y += 0.12 * lift * (1 + Math.sin(T_ * 2 + j)); weightless(c, T_, 0.3 * lift, j); c.noFrame = true; });
  // loose things drifting up over the plaza (caps + balloons), k = time since gravity went off
  const looseUp = (x, s, T_, k, c0 = V(0, 0, -14), sp = 12) => { P.caps.forEach((cp, i) => { s.add(cp); const a = i * 2.1; cp.position.set(c0.x + Math.cos(a) * sp * (0.3 + (i % 3) * 0.25), 0.3 + k * (1.2 + 0.35 * i) + 0.3 * Math.sin(T_ + i), c0.z + Math.sin(a) * sp * (0.3 + (i % 3) * 0.25)); cp.rotation.set(T_ * 0.6 + i, T_ * 0.4 + i, 0.3 * i); cp.scale.setScalar(1.0); }); };
  const ledShot = (x, n, dir, dist, o = {}) => { led('MINUTO', String(n), '#ffb020'); const tp = towerLed(); shot(x, tp, dir, dist, 44, o); need(x, () => tp.clone(), 'led', { noOcc: true }); return tp; };

  // 29.32 "Ao meio-dia" — the tower clock face: the minute hand clicks onto 12:00 at "dia"
  at(29.32, 'meiodia', x => { const s = W_; sunAt(V(0, 0, 10)); const m = 58 + 2 * springE(seg(x.L, 0.68, 0.95)); WU.setClock(11, Math.min(60, m)); const cp = V(0, 17.2, 12 - 2.4);
    shot(x, cp, V(0.32, -0.28, -1), 8.5, 40, { push: 0.22, orb: 0.05, punch: 0.82, pk: 0.08 }); need(x, () => cp.clone(), 'relogio', { noOcc: true }); return s; });
  // 30.74 "a sirene tocou" — the siren on top of the tower: red beacon flashing, the horns shaking the frame
  at(30.74, 'sirene', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 10)); WU.setClock(12, 0); WU.sirenOn(sm(seg(x.L, 0.0, 0.15)), T_); const sp = V(0, 27.2, 12);
    camAt(x, V(7.5, 21.5, 1.5).lerp(V(6.2, 22.6, 3.2), eio(x.u)), sp, 46); shake(x, 0.05 * sm(seg(x.L, 0.3, 0.5))); tint(1.0, 0.9, 0.9); need(x, () => sp.clone(), 'sirene', { noOcc: true }); x.noBg = true; return s; });
  // 31.87 "Minuto 1." — the LED board flips to MINUTO 1, red siren light washing over it
  at(31.87, 'minuto1', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 10)); WU.setClock(12, 0); WU.sirenOn(1, T_); ledShot(x, 1, V(-0.4, -0.15, -1), 8.5, { push: 0.25, punch: 0.37, pk: 0.06 }); return s; });
  // 32.63 "Tudo começou a flutuar." — on his bench (belted), Pipoca's paws leave the ground, caps rise off the pavement; he looks around, amazed
  at(32.63, 'flutuar', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -18)); WU.setClock(12, 1); const lift = sm(seg(x.L, 0.25, 1.2)); heroSeat(x, T_); weightless(N, T_, 0.35 * lift);
    const d = dogFloat(x, T_, -SC.seat + 0.02 + 2.4 * lift, 0.2 + 0.5 * lift); holdLeash(x, T_, 1); N.setFace(lift < 0.4 ? { eyes: 'normal', mouth: 'smile' } : { eyes: 'wide', mouth: 'o', browUp: 1 }); lookTo(N, dogHead(), 0.4 + 0.4 * lift);
    looseUp(x, s, T_, lift * 1.5, benchP(HB, 0, 0).add(f3.clone().multiplyScalar(-4)), 6); townSeat(x, T_, lift);
    shot(x, headP(N, -1.2).lerp(dogHead(), 0.45), f3.clone().add(s3.clone().multiplyScalar(0.35)).add(V(0, 0.18, 0)), 11.5, 44, { push: 0.14, orb: 0.06 }); needH(x, N); need(x, () => dogHead(), 'pipoca', { noOcc: true }); return s; });
  // 34.19 "Os carros," — the avenue: cars drift up and turn slowly; the tied one strains against its straps
  const FCARS = [[0, -4.5, 47.0, 0.3], [2, 10.5, 49.0, -0.5], [3, -1.0, 56.0, 1.4], [4, 7.5, 58.0, 2.2]];
  at(34.19, 'carros', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 46)); const car = carTied(x, s); car.position.y = 0.12 + 0.06 * Math.sin(T_ * 7); car.rotation.z = 0.03 * Math.sin(T_ * 5);
    FCARS.forEach(([i, cx, cz, ry], j) => { const c = P.cars[i]; s.add(c); const h = 1.6 + 1.1 * j + 1.8 * (x.L + 0.5); c.position.set(cx, h, cz); c.rotation.set(0.25 * Math.sin(T_ * 0.7 + j), ry + 0.25 * (x.L + 1.4), 0.3 * Math.sin(T_ * 0.5 + j * 2)); });
    camAt(x, V(1.0, 2.6, 26.0).lerp(V(1.6, 3.0, 28.0), eio(x.u)), V(2.5, 6.0, 50).lerp(V(2.5, 7.2, 50), eio(x.u)), 54); need(x, () => P.cars[3].position.clone(), 'carro3', { noOcc: true }); x.noLens = true; return s; });
  // 35.07 "os bancos da praça," — empty benches on the west side lift off and tumble slowly
  const FBENCH = [5, 6, 7];
  const floatBenches = (T_, k) => FBENCH.forEach((i, j) => { const B = bench(i); B.g.position.set(B.x, k * (2.2 + 1.2 * j) + 0.2 * Math.sin(T_ * 1.5 + j), B.z); B.g.rotation.set(0.35 * k * Math.sin(T_ * 0.7 + j), B.ry + 0.4 * k * j, 0.3 * k * Math.sin(T_ * 0.9 + j * 2)); });
  at(35.07, 'bancos', x => { const s = W_; const T_ = x.t; sunAt(V(-8, 0, -12)); floatBenches(T_, 0.4 + 0.6 * sm(seg(x.L, 0, 1.2))); looseUp(x, s, T_, 2 + x.L, V(-8, 0, -12), 6);
    camAt(x, V(-1.5, 2.2, -21.0).lerp(V(-2.6, 2.6, -20.0), eio(x.u)), V(-8.5, 3.6, -11).lerp(V(-8.5, 4.6, -11), eio(x.u)), 50); need(x, () => bench(6).g.position.clone().add(V(0, 0.8, 0)), 'banco6', { noOcc: true }); return s; });
  // 36.30 "a água do chafariz" — the fountain: the water peels off the basin in wobbling blobs, the jet breaks into drops
  const bubblesAt = (T_, k, n = 9) => P.bubbles.slice(0, n).forEach((b, i) => { W_.add(b); const a = i * 2.39; const r = 1.2 + (i % 3) * 1.1; const up = Math.max(0, k - i * 0.06); b.position.set(Math.cos(a) * r * (1 + 0.3 * up), 1.0 + up * (2.0 + (i % 4) * 1.4) + 0.2 * Math.sin(T_ * 2 + i), WD.fountain.z + Math.sin(a) * r * (1 + 0.3 * up)); const sc = (0.35 + 0.55 * Math.min(1, up * 1.6)) * (1 + 0.08 * Math.sin(T_ * 6 + i)); b.scale.set(sc * (1 + 0.06 * Math.sin(T_ * 5 + i)), sc * (1 - 0.06 * Math.sin(T_ * 5 + i)), sc); b.visible = up > 0.01; });
  at(36.30, 'agua', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -12)); const k = sm(seg(x.L, 0.0, 1.06)); WU.fJet.visible = false; WU.fWater.visible = k < 0.5; bubblesAt(T_, 0.2 + 1.2 * k);
    camAt(x, V(7.2, 4.6, -5.6).lerp(V(6.2, 5.2, -6.6), eio(x.u)), V(0, 2.6, -12).lerp(V(0, 3.6, -12), eio(x.u)), 48); need(x, () => P.bubbles[0].position.clone(), 'bolha', { noOcc: true }); return s; });
  // 37.36 "em bolhas gigantes." — a giant water bubble drifts in front of him; he pokes it: it wobbles (Pipoca paddles beside)
  at(37.36, 'bolhas', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -18)); heroSeat(x, T_); weightless(N, T_, 0.35); const d = dogFloat(x, T_, 2.4, 0.4); holdLeash(x, T_, 1);
    const b = P.bubbles[0]; s.add(b); const hp = headP(N, -0.5); const drift = eo(seg(x.L, 0, 0.5)); b.position.copy(hp).add(f3.clone().multiplyScalar(1.9)).add(s3.clone().multiplyScalar(-1.6 * (1 - drift) - 0.5)).add(V(0, 0.2 * Math.sin(T_ * 2), 0)); const poke = seg(x.L, 0.55, 1.5); const wob = poke > 0 ? Math.exp(-3 * poke) * Math.sin(poke * 30) : 0; b.scale.set(1.0 + 0.18 * wob, 1.0 - 0.18 * wob, 1.0 + 0.1 * wob); b.visible = true;
    N.root.updateMatrixWorld(true); reach(N, N.armR, b.position.clone().add(f3.clone().multiplyScalar(-1.0)).add(V(0, -0.1, 0)), sm(seg(x.L, 0.35, 0.6))); N.setFace(x.L < 0.6 ? { eyes: 'wide', mouth: 'smallo' } : { eyes: 'happy', mouth: 'laugh' }); lookTo(N, b.position, 0.7);
    shot(x, hp.clone().lerp(b.position, 0.4), f3.clone().add(s3.clone().multiplyScalar(0.6)).add(V(0, 0.1, 0)), 7.6, 44, { push: 0.15, orb: -0.05 }); needH(x, N); if (x.L > 0.35) need(x, () => b.position.clone(), 'bolha', { noOcc: true }); x.blobs.push({ obj: b, center: () => b.position.clone(), r: 0.9, hold: { [N.name]: 'R' } }); return s; });
  // 38.86 "Minuto 3." — LED: MINUTO 3, caps and balloons drifting past the board
  at(38.86, 'minuto3', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 10)); WU.setClock(12, 3); const tp = ledShot(x, 3, V(0.42, 0.12, -1), 9.5, { push: 0.22, punch: 0.06, pk: 0.06 });
    P.balloons.slice(1, 4).forEach((b, i) => { s.add(b); b.position.set(-4.5 + i * 4.0, 4.0 + 1.6 * (x.L + i) + 0.3 * Math.sin(T_ + i), 4.5 - i * 0.8); b.rotation.z = 0.2 * Math.sin(T_ * 2 + i); b.scale.setScalar(1.0); }); return s; });
  // 39.92 "O Pipoca se mexeu tanto" — Pipoca twisting and kicking at the end of the leash; he holds on with both hands
  at(39.92, 'pipoca', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -18)); heroSeat(x, T_); weightless(N, T_, 0.25); const d = dogFloat(x, T_, 3.0, 1.0); dogBark(T_, 0.8); const L = holdLeash(x, T_, 1);
    N.setFace({ eyes: 'wide', mouth: 'grimace', sweat: 1 }); lookTo(N, dogHead(), 0.8); N.torso.rotation.z += 0.08 * Math.sin(T_ * 7.5);
    shot(x, headP(N, -0.6).lerp(dogHead(), 0.5), f3.clone().add(s3.clone().multiplyScalar(0.5)).add(V(0, -0.15, 0)), 9.0, 46, { push: 0.15, orb: 0.07 }); needH(x, N); need(x, () => dogHead(), 'pipoca', { noOcc: true }); return s; });
  // 41.61 "que a coleira escorregou." — close on Pipoca's neck: the collar slides forward over the head and pops off at "escorregou"
  at(41.61, 'coleira', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -18)); heroSeat(x, T_); const d = dogFloat(x, T_, 3.0, 0.8); dogBark(T_, 0.4); N.noFrame = true;
    const D = d.userData; D.collar.visible = false; d.updateMatrixWorld(true); const fw = V(1, 0, 0).applyQuaternion(d.getWorldQuaternion(new THREE.Quaternion())).normalize(); const c0 = dogCollar(), hd = dogHead(); const k = eo(seg(x.L, 0.48, 0.72));
    const cp = c0.clone().lerp(hd.clone().add(fw.clone().multiplyScalar(0.9)), k).add(V(0, -0.9 * seg(x.L, 0.72, 1.3) ** 2, 0)); N.root.updateMatrixWorld(true); reach(N, N.armL, N.torso.localToWorld(V(1.8, 0.6, 1.0)).lerp(c0, 0.08), 1); const L = P.leash; s.add(L); L.position.set(0, 0, 0); L.userData.set(palm(N, 'L'), cp, 0.25 + 0.6 * k);
    const cl_ = L.userData.collar; cl_.visible = true; cl_.position.copy(cp); cl_.quaternion.setFromUnitVectors(V(0, 0, 1), fw); cl_.scale.setScalar(0.62);
    camAt(x, hd.clone().add(fw.clone().multiplyScalar(2.6)).add(f3.clone().multiplyScalar(1.8)).add(V(0, 0.5, 0)).lerp(hd.clone().add(fw.clone().multiplyScalar(2.1)).add(f3.clone().multiplyScalar(1.4)).add(V(0, 0.4, 0)), eio(x.u)), c0.clone().lerp(hd, 0.4), 44); need(x, () => cp.clone(), 'coleira', { noOcc: true }); x.noBg = true; return s; });
  // 42.80 "E ele começou a subir," — Pipoca drifts up out of reach; he strains up against the belt, empty collar dangling from the leash
  const emptyLeash = (x, s, len = 0.9) => { const L = P.leash; s.add(L); L.position.set(0, 0, 0); const a = palm(N, 'L'); const b = a.clone().add(V(0.05, -len, 0.05)); L.userData.set(a, b, 0.0); const cl_ = L.userData.collar; cl_.visible = true; cl_.position.copy(b).add(V(0, -0.35, 0)); cl_.rotation.set(0, 0, 0); cl_.scale.setScalar(0.62); return L; };
  at(42.80, 'subir', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -18)); heroSeat(x, T_); const up = eio(seg(x.L, 0, 1.6)); const d = dogFloat(x, T_, 3.3 + 2.6 * up, 0.9, f3.clone().multiplyScalar(1.0 * up)); P.dog.userData.collar.visible = false; dogBark(T_, 0.6);
    N.root.updateMatrixWorld(true); reach(N, N.armR, headP(N, 1.4).add(s3.clone().multiplyScalar(-1.1)).add(f3.clone().multiplyScalar(0.9)), sm(seg(x.L, 0.05, 0.35))); reach(N, N.armL, N.torso.localToWorld(V(1.6, 0.9, 1.0)), 1); emptyLeash(x, s); N.torso.rotation.x -= 0.18 * sm(seg(x.L, 0.05, 0.35)); N.setFace({ eyes: 'circle', mouth: 'scream', browUp: 1 }); lookTo(N, dogHead(), 0.9);
    shot(x, headP(N, 0).lerp(dogHead(), 0.3), f3.clone().multiplyScalar(0.6).add(s3.clone().multiplyScalar(0.8)).add(V(0, -0.1, 0)), 11.5, 56, { push: 0.06 }); needH(x, N); need(x, () => dogHead(), 'pipoca', { noOcc: true }); return s; });
  // 44.29 "latindo," — level with Pipoca high over the plaza: barking down at us, ears flapping
  const DOGSKY = V(3.5, 16, -17);
  at(44.29, 'latindo', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -14)); const d = dogAt(x, s, DOGSKY.clone().add(V(0, 0.8 * x.L, 0)), Math.PI + 0.3, 1.0 * DOG_SC); P.dog.userData.collar.visible = false; dogBark(T_, 1.2); dogPaddle(T_, 1); dogWag(T_, 1); d.rotation.z = 0.12 * Math.sin(T_ * 3);
    const hd = dogHead(); camAt(x, hd.clone().add(V(-0.8, 0.9, -4.6)).lerp(hd.clone().add(V(-0.6, 0.7, -3.4)), eio(x.u)), hd.clone().add(V(0, -0.3, 0)), 44); need(x, () => dogHead(), 'pipoca', { noOcc: true }); return s; });
  // 45.10 "mexendo as patinhas no ar." — from right below: four little paws paddling against the sky, the clock tower top in the corner
  at(45.10, 'patinhas', x => { const s = W_; const T_ = x.t; const d = dogAt(x, s, DOGSKY.clone().add(V(0, 1.0 + 1.2 * x.L, 0)), Math.PI + 0.3 + 0.25 * x.L, 1.0 * DOG_SC); P.dog.userData.collar.visible = false; dogPaddle(T_ * 1.2, 1.2); dogBark(T_, 0.5); dogWag(T_, 1); d.rotation.x = 0.2 * Math.sin(T_ * 2);
    const hd = dogHead(); const dc = d.position.clone(); camAt(x, dc.clone().add(V(2.4, -4.6, -2.2)).lerp(dc.clone().add(V(1.9, -3.6, -1.6)), eio(x.u)), dc.clone().add(V(0, 0.6, 0)), 54); need(x, () => dc.clone().add(V(0, 0.4, 0)), 'pipoca', { noOcc: true }); x.noBg = true; return s; });
  // 46.74 "Minuto 5." — LED: MINUTO 5 low in the frame; Pipoca, tiny, high above the tower
  at(46.74, 'minuto5', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 10)); WU.setClock(12, 5); led('MINUTO', '5', '#ffb020'); const d = dogAt(x, s, V(3.0, 16 + 2 * x.L, 6), Math.PI, 1.0 * DOG_SC); P.dog.userData.collar.visible = false; dogPaddle(T_, 1);
    camAt(x, V(4.0, 3.0, -7.0).lerp(V(3.8, 3.4, -5.6), eio(x.u)), V(1.8, 11.0, 9).lerp(V(2.0, 12.0, 9), eio(x.u)), 56); need(x, () => towerLed(), 'led', { noOcc: true }); need(x, () => P.dog.position.clone(), 'pipoca', { noOcc: true }); return s; });
  // 47.69 "Ele passou das nuvens." — above the cloud sea: Pipoca pops up through the clouds in a puff (the floating island far behind)
  at(47.69, 'nuvens2', x => { const s = W_; const T_ = x.t; const k = seg(x.L, 0, 1.0); const y = 141 + 17 * eo(k); const d = dogAt(x, s, V(150, y, 60), 0.76, 1.6); P.dog.userData.collar.visible = false; dogPaddle(T_, 1); dogBark(T_, 0.6); d.rotation.z = 0.1 * Math.sin(T_ * 2);
    puff(x, s, V(150, 151, 60), seg(x.L, 0.55, 1.4), 6, { amt: 0.8 }); camAt(x, V(166, 160, 77).lerp(V(163, 158.5, 74), eio(x.u)), V(150, 153.5, 60).lerp(V(150, 155, 60), eio(x.u)), 48); if (x.L > 0.75) need(x, () => dogHead(), 'pipoca', { noOcc: true }); x.noBg = true; return s; });
  // 49.30 "Todo mundo olhou" — the belted neighbours turn their heads to him, sad
  at(49.30, 'olharam', x => { const s = W_; const T_ = x.t; sunAt(V(-4, 0, -18)); heroSeat(x, T_); emptyLeash(x, s); N.noFrame = true; townSeat(x, T_, 0.5); [WIL, A1].forEach((c, j) => { c.noFrame = false; const w = sm(seg(x.L, 0.1 + 0.15 * j, 0.6 + 0.15 * j)); lookTo(c, headP(N, 0), w * 0.9); c.setFace(w > 0.5 ? { eyes: 'sad', mouth: 'frown', browUp: 1 } : { eyes: 'normal', mouth: 'flat' }); });
    const m = headP(WIL, -0.6).lerp(headP(A1, -0.6), 0.5); camAt(x, m.clone().add(V(10.6, 1.3, 4.6)).lerp(m.clone().add(V(9.6, 1.1, 4.4)), eio(x.u)), m.clone().add(V(0, -0.4, 0)), 58); needH(x, WIL); needH(x, A1); return s; });
  // 50.37 "para mim com pena." — him alone: he looks down at the empty collar in his hand, eyes welling up
  at(50.37, 'pena2', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -18)); heroSeat(x, T_); N.root.updateMatrixWorld(true); reach(N, N.armL, N.torso.localToWorld(V(0.6, 1.0, 1.7)), 1); emptyLeash(x, s, 0.5); lookTo(N, palm(N, 'L').add(V(0, -0.6, 0)), 0.7);
    N.setFace(x.L < 0.45 ? { eyes: 'sad', mouth: 'frown' } : { eyes: 'sad', mouth: 'wavy', tears: 1, browUp: 1 }); N.head.rotation.x += 0.05 * Math.sin(T_ * 9) * seg(x.L, 0.5, 0.8);
    faceShot(x, N, 6.4, -0.15, 0.25, 44, { push: 0.18, punch: 0.45, pk: 0.08 }); needH(x, N); return s; });
  // 51.52 "Eu soltei o cinto." — close on his lap: the buckle snaps open at "soltei", his body lifts off the seat
  at(51.52, 'soltei', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -18)); const k = eo(seg(x.L, 0.1, 0.28)); const b = heroSeat(x, T_, k); const bp = b.position.clone(); b.scale.multiplyScalar(1.35);
    N.root.updateMatrixWorld(true); reach(N, N.armR, b.localToWorld(V(-0.4, -0.1, 0.25)), 1 - sm(seg(x.L, 0.5, 0.9))); reach(N, N.armL, b.localToWorld(V(0.3 + 0.7 * k, -0.1 + 0.2 * k, 0.25)), 1 - sm(seg(x.L, 0.5, 0.9))); const lift = sm(seg(x.L, 0.35, 1.25)); N.root.position.y += 1.1 * lift; weightless(N, T_, lift); N.setFace(x.L < 0.4 ? { eyes: 'angry', mouth: 'flat', browW: 1 } : { eyes: 'wide', mouth: 'smallo' });
    if (x.L > 0.12) sparks(x, s, b.localToWorld(V(0.3, 0.1, 0)), { r: 0.4, size: 0.16, amt: 1 - seg(x.L, 0.2, 0.6), up: 0.6, col: '#ffffff' }); N.noFrame = true;
    camAt(x, bp.clone().add(f3.clone().multiplyScalar(3.4)).add(s3.clone().multiplyScalar(0.6)).add(V(0, 3.6, 0)).lerp(bp.clone().add(f3.clone().multiplyScalar(4.6)).add(s3.clone().multiplyScalar(0.5)).add(V(0, 4.0, 0)), eio(x.u)), bp.clone().add(V(0, 0.3 + 1.0 * lift, 0)), 50); need(x, () => bp.clone(), 'cinto', { noOcc: true }); return s; });
  // 52.76 "Minuto 6." — he floats up off the bench and turns in the air toward us; the LED (MINUTO 6) far behind him
  at(52.76, 'minuto6', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -24)); WU.setClock(12, 6); led('MINUTO', '6', '#ffb020'); heroSeat(x, T_, 1, false); const up = eio(seg(x.L, 0, 1.3)); N.root.position.y += 1.1 + 4.2 * up; N.root.rotation.y += Math.PI * up; N.root.position.add(f3.clone().multiplyScalar(-1.5 * up));
    weightless(N, T_, 1); N.setFace(x.L < 0.6 ? { eyes: 'wide', mouth: 'o' } : { eyes: 'angry', mouth: 'smile', browW: 1 }); const L = emptyLeash(x, s);
    const h = headP(N, -0.5); camAt(x, benchP(HB, HOFF, 3.4).add(f3.clone().multiplyScalar(-12)).lerp(benchP(HB, HOFF, 5.4).add(f3.clone().multiplyScalar(-11)), eio(x.u)), h.clone().add(V(0, -1.2, 0)).lerp(towerLed(), 0.12), 50); needH(x, N); need(x, () => towerLed(), 'led', { noOcc: true }); return s; });
  // ======================= PART 3 (54.0 – 85.72 s): he floats up, through the clouds, finds the mayor's floating barn =======================
  // rotate a character about its body centre (not the feet): somersaults / flying tilt
  const spinC = (c, rx, rz = 0, hc = 2.4) => { const sc = c.root.scale.y; const ctr = c.root.position.clone().add(V(0, hc * sc, 0)); c.root.rotation.x = rx; c.root.rotation.z = rz; c.root.updateMatrixWorld(true); const off = V(0, hc * sc, 0).applyEuler(c.root.rotation); c.root.position.copy(ctr.sub(off)); };
  const P3 = benchP(HB, HOFF, 0);
  // barn helpers (barn-local -> world, lights, doors)
  const barnSet = (on = true, side = 0, front = 0) => { WU.barnLight(on); WU.sideDoor.rotation.y = -1.6 * side; WU.setDoors(front); };
  const bput = (x, c, lx, lz, ry = 0, ly = 0) => { const p = BW(V(lx, ly, lz)); return put(x, W_, c, p.x, p.z, ry, p.y); };
  const bcam = (x, a, b, la, lb, fov = 46) => camAt(x, BW(a).lerp(BW(b), eio(x.u)), BW(la).lerp(BW(lb), eio(x.u)), fov);
  const cageAt = (x, open = 0) => { const cg = P.cage; W_.add(cg); cg.position.copy(BW(BI.cage)); cg.rotation.set(0, 0, 0); cg.scale.setScalar(1.15); cg.userData.setDoor(open); return cg; };
  const boxAt = (x, lid = 0) => { const b = P.box; W_.add(b); b.position.copy(BW(BI.box)); b.rotation.set(0, Math.PI / 2, 0); b.scale.setScalar(1.0); b.userData.lid.rotation.x = -1.9 * lid; b.userData.dent.visible = true; return b; };
  const dogIn = (x, T_, wag = 1, bark = 0, ry = 0) => { const d = dogAt(x, W_, BW(BI.cage).add(V(0, 0.35, 0.2)), ry, DOG_SC); dogWag(T_, wag); dogBark(T_, bark); d.userData.body.position.y = 0.12 * Math.abs(Math.sin(T_ * 7)) * bark; return d; };

  // 54.00 "Eu subi." — from above: he rises off the plaza toward the lens, arms up, the town shrinking below
  at(54.00, 'subi', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -20)); wput(x, N, P3.x, P3.z, bench(HB).ry, 5 + 6 * eo(seg(x.L, 0, 0.9))); weightless(N, T_, 1); pose15(N, 'cheer', 0.6, T_); N.setFace({ eyes: 'wide', mouth: 'grin' }); lookTo(N, camera.position, 0.6); emptyLeash(x, s);
    const h = headP(N, 0); camAt(x, h.clone().add(V(2.0, 7.5, 4.2)).lerp(h.clone().add(V(1.6, 6.0, 3.4)), eio(x.u)), h.clone().add(V(0, -1.2, 0)), 50); needH(x, N); return s; });
  // 54.80 "E pela primeira vez na vida," — high over the town: he opens his arms wide, eyes closed, breathing the wind
  const HIGH = V(20, 62, -30);
  at(54.80, 'primeira', x => { const s = W_; const T_ = x.t; sunAt(V(20, 0, -30)); wput(x, N, HIGH.x, HIGH.z, 0.4, HIGH.y + 0.6 * x.L + bob(T_, 0, 0.5)); weightless(N, T_, 0.5); pose15(N, 'armsOpen', springE(seg(x.L, 0.15, 0.7)), T_); N.setFace(x.L < 0.6 ? { eyes: 'wide', mouth: 'smile' } : { eyes: 'closed', mouth: 'smile', blush: 1 }); N.head.rotation.x -= 0.2 * sm(seg(x.L, 0.6, 1.2));
    faceShot(x, N, 9.5, 0.1, 0.22, 44, { push: 0.16, orb: 0.07 }); needH(x, N); return s; });
  // 56.70 "ser leve" — a slow, happy somersault in the air
  at(56.70, 'leve', x => { const s = W_; const T_ = x.t; sunAt(V(20, 0, -30)); wput(x, N, HIGH.x - 1, HIGH.z + 1, 0.4, HIGH.y + 1.2); const k = eio(seg(x.L, 0.05, 0.92)); weightless(N, T_, 1); pose15(N, 'cheer', 0.5, T_); spinC(N, -Math.PI * 2 * k, 0.15 * Math.sin(T_ * 2)); N.setFace({ eyes: 'happy', mouth: 'laugh' });
    camAt(x, V(HIGH.x + 6.0, HIGH.y + 4.6, HIGH.z + 13.5).lerp(V(HIGH.x + 8.0, HIGH.y + 4.0, HIGH.z + 12.0), eio(x.u)), V(HIGH.x - 1, HIGH.y + 3.8, HIGH.z + 1), 46); needH(x, N, { noOcc: true }); return s; });
  // 57.66 "era a melhor coisa do mundo." — superhero flight over the rooftops, the camera travelling with him; fist up at "mundo"
  at(57.66, 'melhor', x => { const s = W_; const T_ = x.t; sunAt(V(20, 0, -60)); const k = x.L / 1.7; const p = V(24 - 10 * k, 46 + 2 * Math.sin(k * 3), -50 - 26 * k); wput(x, N, p.x, p.z, Math.PI + 0.36, p.y); flyPose(N, T_, 1); spinC(N, 1.1, 0.12 * Math.sin(T_ * 3));
    if (x.L > 1.1) pose15(N, 'fistUp', springE(seg(x.L, 1.12, 1.4)), T_); N.setFace(x.L > 1.15 ? { eyes: 'happy', mouth: 'laugh' } : { eyes: 'happy', mouth: 'grin' }); N.head.rotation.x -= 0.6;
    const h = headP(N, 0); camAt(x, h.clone().add(V(-7.0, 2.4, -9.5)), h.clone().add(V(0.4, -1.4, 0)), 48); needH(x, N, { noOcc: true }); x.noBg = true; return s; });
  // 59.36 "Passei os prédios," — he rises along the tall blue apartment block, waving at a window
  const PRED = V(41, 0, -192);
  at(59.36, 'predios', x => { const s = W_; const T_ = x.t; sunAt(V(30, 0, -192)); const y = 22 + 12 * x.L; wput(x, N, PRED.x - 12.5, PRED.z + 3, -Math.PI / 2 + 0.5, y); weightless(N, T_, 0.7); const g = gestW(x.L, 0.5, 9, 0.3); pose15(N, 'waveR', g, T_); N.setFace({ eyes: 'happy', mouth: 'grin' }); lookTo(N, camera.position, 0.5);
    const h = headP(N, 0); camAt(x, h.clone().add(V(-9.0, -3.2, 9.5)), h.clone().add(V(2.4, 1.6, -1.2)), 54); needH(x, N); need(x, () => V(PRED.x - 9, y + 4, PRED.z), 'predio', { noOcc: true }); return s; });
  // 60.71 "a torre da igreja" — up past the church belfry: he taps the golden bell, it swings
  const BELL = V(64, 36, -67);
  at(60.71, 'igreja', x => { const s = W_; const T_ = x.t; sunAt(V(64, 0, -60)); const y = BELL.y - 3.2 + 3.0 * eio(seg(x.L, 0, 1.0)); wput(x, N, BELL.x - 6.5, BELL.z + 5.0, -1.1, y); weightless(N, T_, 0.6); N.setFace(x.L < 0.45 ? { eyes: 'normal', mouth: 'smallo' } : { eyes: 'happy', mouth: 'grin' });
    const tap = sm(seg(x.L, 0.25, 0.45)) * (1 - sm(seg(x.L, 0.55, 0.8))); N.root.updateMatrixWorld(true); reach(N, N.armR, BELL.clone().add(V(-1.3, -0.3, 0.2)), tap); lookTo(N, BELL, 0.6); const tw = WU.tower.group.children.find(o => o.geometry && o.geometry.type === 'SphereGeometry'); if (tw) tw.rotation.z = x.L > 0.42 ? 0.45 * Math.exp(-2 * (x.L - 0.42)) * Math.sin((x.L - 0.42) * 14) : 0;
    camAt(x, BELL.clone().add(V(-26, -4, 18)).lerp(BELL.clone().add(V(-23, -3, 16)), eio(x.u)), BELL.clone().add(V(-3, 3, 2)), 46); needH(x, N); need(x, () => BELL.clone().add(V(0, 6, 0)), 'torre', { noOcc: true }); return s; });
  // 61.74 "e atravessei as nuvens," — from below the cloud ceiling: he shoots up into it and the cloud swallows him in a puff
  at(61.74, 'atravessei', x => { const s = W_; const T_ = x.t; const k = seg(x.L, 0, 1.4); const y = 128 + 22 * k * k + 4 * k; wput(x, N, 64, 30, 0.5, y); weightless(N, T_, 0.5); pose15(N, 'cheer', 0.8, T_); N.setFace({ eyes: 'squeeze', mouth: 'grin' }); N.root.visible = y < 150;
    if (x.L > 0.8) puff(x, s, V(64, 149, 30), seg(x.L, 0.85, 1.6), 6, { amt: 0.8 }); camAt(x, V(69, 126, 37).lerp(V(68.5, 128, 36), eio(x.u)), V(64, 136, 30).lerp(V(64, 146, 30), eio(seg(x.L, 0.2, 1.2))), 54); if (x.L < 0.8) needH(x, N, { noOcc: true }); x.noBg = true; return s; });
  // 63.37 "molhado e com frio." — above the cloud sea: dripping, hugging himself, shivering, breath clouds
  const ABOVE = V(14, 158, -2);
  at(63.37, 'molhado', x => { const s = W_; const T_ = x.t; wput(x, N, ABOVE.x, ABOVE.z, 0.5, ABOVE.y + 0.3 * x.L); weightless(N, T_, 0.3); pose15(N, 'crossArms', springE(seg(x.L, 0.05, 0.4)), T_); N.root.position.x += 0.04 * Math.sin(T_ * 47); N.head.rotation.z += 0.05 * Math.sin(T_ * 41);
    N.setFace(x.L < 0.7 ? { eyes: 'squeeze', mouth: 'grimace', sweat: 1 } : { eyes: 'tired', mouth: 'wavy', sweat: 1, blush: 1 }); tint(0.85, 0.95, 1.12);
    sparks(x, s, headP(N, -1.8), { r: 1.0, size: 0.14, amt: 1, up: -2.5, col: '#8ad8ff' }); if (x.L > 0.75) puff(x, s, mouthP(N).add(front(N, 0, 0).multiplyScalar(0.6)), seg(x.L, 0.75, 1.4), 0.8, { amt: 0.5 });
    faceShot(x, N, 7.2, 0.15, 0.12, 44, { push: 0.18, orb: -0.05 }); needH(x, N); x.noBg = true; return s; });
  // 64.89 "Minuto 8." — back down at the tower: MINUTO 8 over an empty, floating plaza
  at(64.89, 'minuto8', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 10)); WU.setClock(12, 8); floatBenches(T_, 1); ledShot(x, 8, V(-0.15, -0.35, -1), 8.0, { push: 0.25, orb: 0.06, punch: 0.33, pk: 0.06 }); return s; });
  // 65.90 "Lá em cima, tinha um galpão" — over his shoulder: the floating island and the huge red barn appear ahead of him
  at(65.90, 'laemcima', x => { const s = W_; const T_ = x.t; barnSet(false); sunAt(BW(V(0, 0, 0))); const p = V(6, 199 + 2 * x.L, 34); wput(x, N, p.x, p.z, Math.PI + 0.1, p.y); weightless(N, T_, 0.6); N.setFace({ eyes: 'circle', mouth: 'o', browUp: 1 }); lookTo(N, BW(V(0, 12, 0)), 0.5); N.noFrame = true;
    const h = headP(N, 0); camAt(x, h.clone().add(V(3.2, 3.0, 6.5)).lerp(h.clone().add(V(2.6, 2.6, 5.2)), eio(x.u)), BW(V(0, 10, 0)).lerp(h, 0.12), 46); need(x, () => BW(V(0, 14, 28)), 'galpao', { noOcc: true }); x.noBg = true; return s; });
  // 67.10 "gigante," — low angle on the barn front: the doors, the white trim, the sign; he floats in from the side, tiny next to it
  at(67.10, 'galpao', x => { const s = W_; const T_ = x.t; barnSet(false); sunAt(BW(V(0, 0, 10))); bput(x, N, 10 - 3 * x.L, 44, -2.4, 2.5 + 0.5 * x.L); weightless(N, T_, 0.6); N.setFace({ eyes: 'wide', mouth: 'o' }); lookTo(N, BW(V(0, 14, 28)), 0.6);
    bcam(x, V(14, 2.5, 66), V(12, 3.2, 60), V(0, 13, 26), V(0, 14, 26), 52); need(x, () => BW(V(0, 15.5, 28.7)), 'placa', { noOcc: true }); needH(x, N); x.noBg = true; return s; });
  // 68.39 "flutuando." — from under the island: the rocky underside hanging over the sea of clouds
  at(68.39, 'flutuando', x => { const s = W_; barnSet(false); sunAt(BW(V(0, 0, 0))); const a = 0.9 + 0.35 * x.u; camAt(x, BW(V(Math.sin(a) * 115, -38 + 4 * x.u, Math.cos(a) * 115)), BW(V(0, -10, 0)), 50); need(x, () => BW(V(0, -20, 0)), 'ilha', { noOcc: true }); x.noBg = true; return s; });
  // 69.16 "Lá dentro," — inside: the side door swings open and he steps in, light on his face
  at(69.16, 'dentro', x => { const s = W_; const T_ = x.t; const op = eo(seg(x.L, -0.12, 0.35)); barnSet(true, op); sunAt(BW(V(-20, 0, 16.7))); bput(x, N, -23, 16.2, Math.PI / 2, 0); walkPath(N, x.L, 0.2, 0.8, [BW(V(-23, 0, 0)).x, BW(V(0, 0, 16.2)).z], [BW(V(-15.5, 0, 0)).x, BW(V(0, 0, 16.2)).z]); alive(N, T_); N.setFace({ eyes: 'wide', mouth: 'smallo' }); N.allowObst = new Set(['galpao-parede']);
    bcam(x, V(-8, 4.4, 11.5), V(-9.5, 4.0, 12.5), V(-19, 3.6, 16.4), V(-17, 3.6, 16.4), 48); needH(x, N); return s; });
  // 69.96 "tudo o que a cidade já tinha perdido." — the crane rises: mountains of lost things, balloons under the roof, him tiny in the aisle turning around
  at(69.96, 'tudo', x => { const s = W_; const T_ = x.t; barnSet(true, 1); sunAt(BW(V(0, 0, 0))); bput(x, N, 0, 8, 0.7 * Math.sin(x.L * 1.6), 0); alive(N, T_); N.setFace({ eyes: 'circle', mouth: 'o', browUp: 1 }); N.head.rotation.x -= 0.25;
    bcam(x, V(3.5, 4.0, 19), V(4.5, 10.5, 21), V(0, 4.0, 4), V(0, 5.0, 0), 54); needH(x, N); return s; });
  // 72.26 "Balões de aniversário," — he floats up among the balloons pressed under the roof and boops one
  at(72.26, 'baloes', x => { const s = W_; const T_ = x.t; barnSet(true, 1); sunAt(BW(V(0, 0, 0))); bput(x, N, 2.5, 2.5, 0.4, 6.5 + 1.4 * eio(seg(x.L, 0, 1.0))); weightless(N, T_, 0.7); N.setFace({ eyes: 'happy', mouth: 'grin' });
    const bl = P.balloons[2]; s.add(bl); bl.position.copy(BW(V(1.6, 14.2, 4.6))); bl.scale.setScalar(1.5); const tap = seg(x.L, 0.7, 1.4); bl.position.y += tap > 0 ? 0.35 * Math.exp(-3 * tap) * Math.sin(tap * 18) : 0; N.root.updateMatrixWorld(true); reach(N, N.armR, BW(V(1.9, 12.6, 4.4)), sm(seg(x.L, 0.45, 0.7))); lookTo(N, bl.position, 0.35);
    bcam(x, V(6.0, 5.5, 12.5), V(5.4, 6.2, 11.4), V(2.0, 10.6, 3.5), V(2.0, 11.2, 3.5), 52); needH(x, N); need(x, () => P.balloons[2].position.clone(), 'balao', { noOcc: true }); return s; });
  // 73.71 "pipas," — a kite drifting down from the rafters into his hands
  at(73.71, 'pipas', x => { const s = W_; const T_ = x.t; barnSet(true, 1); bput(x, N, -2, 2, 0.3, 0); alive(N, T_); N.setFace({ eyes: 'happy', mouth: 'smile' }); const kt = P.kites[0]; s.add(kt); const k = eo(seg(x.L, 0, 0.6)); N.root.updateMatrixWorld(true); const hp = N.torso.localToWorld(V(-1.2, 0.9, 1.9)); kt.position.copy(hp.clone().add(V(0.3 * (1 - k), 5.5 * (1 - k) + 0.6, 0.2))); reach(N, N.armR, hp.clone().add(V(-0.6, -0.6, 0)), sm(seg(x.L, 0.3, 0.6))); reach(N, N.armL, hp.clone().add(V(0.6, -0.6, 0)), sm(seg(x.L, 0.3, 0.6))); kt.rotation.set(0.15 * Math.sin(T_ * 2) * (1 - k), 0.3, 0.3 * Math.sin(T_ * 3) * (1 - k)); kt.scale.setScalar(0.85);
    lookTo(N, kt.position, 0.6); shot(x, headP(N, -0.8).lerp(kt.position, 0.4), front(N, -0.45, 0.2), 9.5, 48, { push: 0.15 }); needH(x, N); if (x.L > 0.35) need(x, () => kt.position.clone(), 'pipa', { noOcc: true }); return s; });
  // 74.44 "bonés," — he grabs a cap from a heap and shows it (doesn't put it on)
  at(74.44, 'bones', x => { const s = W_; const T_ = x.t; barnSet(true, 1); bput(x, N, 4, -2, -0.5, 0); alive(N, T_); N.setFace({ eyes: 'happy', mouth: 'grin' }); const cp = P.caps[1]; s.add(cp); N.root.updateMatrixWorld(true); const g = springE(seg(x.L, 0.1, 0.45)); reach(N, N.armR, N.torso.localToWorld(V(-1.7, 0.9 + 0.6 * g, 1.3)), 1); cp.position.copy(palm(N, 'R').add(front(N, 0, 0).multiplyScalar(0.45)).add(V(0, 0.15, 0))); cp.rotation.set(0.5, -0.5 + 0.3 * Math.sin(T_ * 3), 0); cp.scale.setScalar(0.7);
    P.caps.slice(2, 6).forEach((c2, i) => { s.add(c2); c2.position.copy(BW(V(6.2 + (i % 2) * 0.9, 0.35 + Math.floor(i / 2) * 0.5, -3.2 + i * 0.7))); c2.rotation.set(0, i * 1.3, 0); });
    faceShot(x, N, 8.5, -0.25, 0.18, 52, { push: 0.14, punch: 0.2, pk: 0.06 }); needH(x, N); if (x.L > 0.2) need(x, () => P.caps[1].position.clone(), 'bone', { noOcc: true }); x.blobs.push({ obj: cp, center: () => cp.position.clone(), r: 0.45, hold: { [N.name]: 'R' } }); return s; });
  // 75.17 "a dentadura do seu Wilson" — at the shelf: he lifts the lid of a purple box: the dentures!
  at(75.17, 'dentadura', x => { const s = W_; const T_ = x.t; barnSet(true, 1); const b = boxAt(x, eo(seg(x.L, 0.15, 0.55))); bput(x, N, -10.2, 2.2, -Math.PI / 2 + 0.25, 0); alive(N, T_); N.allowObst = new Set(['estante']); N.root.updateMatrixWorld(true); b.updateMatrixWorld(true);
    reach(N, N.armL, b.userData.lid.localToWorld(V(0, 0.15, 0.95)), sm(seg(x.L, 0.0, 0.25)) * (1 - sm(seg(x.L, 0.6, 0.9)))); N.setFace(x.L < 0.5 ? { eyes: 'normal', mouth: 'smallo' } : { eyes: 'wide', mouth: 'o', browUp: 1 }); lookTo(N, b.position, 0.7);
    if (x.L > 0.5) sparks(x, s, b.position.clone().add(V(0, 0.8, 0)), { r: 0.5, size: 0.14, amt: 1 - seg(x.L, 0.6, 1.4), up: 0.5, col: '#ffe9a0' });
    bcam(x, V(-5.4, 5.4, 7.4), V(-6.2, 5.0, 6.6), V(-11.2, 3.9, 2.6), V(-11.6, 3.9, 2.5), 54); needH(x, N); need(x, () => P.box.position.clone().add(V(0, 0.4, 0)), 'caixa', { noOcc: true }); return s; });
  // 76.59 "numa caixinha com etiqueta." — extreme close: the tag "SEU WILSON 1998" turning in the light, the dentures inside
  at(76.59, 'etiqueta', x => { const s = W_; const T_ = x.t; barnSet(true, 1); const b = boxAt(x, 1); b.userData.tag.rotation.y = 0.15 * Math.sin(T_ * 1.5); b.updateMatrixWorld(true); const tp = b.userData.tag.localToWorld(V(0.32, -0.3, 0));
    camAt(x, tp.clone().add(V(1.9, 0.6, -0.1)).lerp(tp.clone().add(V(1.6, 0.5, -0.08)), eio(x.u)), tp.clone().lerp(b.position.clone().add(V(0, 0.4, 0)), 0.3), 40); need(x, () => tp.clone(), 'etiqueta', { noOcc: true }); x.noLens = true; return s; });
  // 78.02 "E no meio de tudo," — the crane drops from the rafters to the middle of the heaps: a golden cage
  at(78.02, 'meio', x => { const s = W_; const T_ = x.t; barnSet(true, 1); cageAt(x); dogIn(x, T_, 0.6, 0, 0); bcam(x, V(1.5, 15.5, 4), V(1.2, 6.5, -1.5), V(0, 1.5, -10), V(0, 2.0, -10), 50); need(x, () => BW(BI.cage).add(V(0, 1.6, 0)), 'gaiola', { noOcc: true }); return s; });
  // 79.26 "o Pipoca," — Pipoca jumps up inside the cage barking, he runs in from the aisle (seen from behind the cage)
  at(79.26, 'pipoca2', x => { const s = W_; const T_ = x.t; barnSet(true, 1); cageAt(x); const d = dogIn(x, T_, 1.4, 1, 0); bput(x, N, 0, 4, Math.PI, 0); walkPath(N, x.L, 0, 0.85, [0, BW(V(0, 0, 4)).z], [0, BW(V(0, 0, -6.2)).z], { run: true }); alive(N, T_); N.setFace({ eyes: 'wide', mouth: 'grin', browUp: 1 });
    if (x.L > 0.6) hearts(x, s, dogHead().add(V(0, 0.8, 0)), 0.9, 1.0); bcam(x, V(-3.6, 4.8, -16.5), V(-3.2, 4.4, -15.6), V(0, 2.4, -6.5), V(0, 2.4, -6.5), 50); needH(x, N); need(x, () => dogHead(), 'pipoca', { noOcc: true }); return s; });
  // 80.21 "preso numa gaiola," — close: he kneels at the bars, Pipoca's paws on the bars, nose to nose through the gap
  at(80.21, 'gaiola', x => { const s = W_; const T_ = x.t; barnSet(true, 1); cageAt(x); const d = dogIn(x, T_, 1.2, 0.3, 0); d.position.z += 1.0; d.userData.body.rotation.z = 0.5; bput(x, N, 0, -6.4, Math.PI, 0); crouch(N, 1); alive(N, T_); N.setFace({ eyes: 'sad', mouth: 'smile', browUp: 1 });
    N.root.updateMatrixWorld(true); reach(N, N.armR, BW(BI.cage).add(V(-0.5, 2.4, 2.4)), 1); reach(N, N.armL, BW(BI.cage).add(V(0.6, 2.0, 2.4)), 1); N.allowObst = new Set(['gaiola']);
    bcam(x, V(4.0, 3.4, -13.0), V(3.5, 3.2, -12.4), V(0, 2.4, -7.0), V(0, 2.4, -7.0), 46); needH(x, N); x.noLens = true; return s; });
  // 81.42 "abanando o rabo." — from inside-behind: the wagging tail in front, his smiling face through the bars
  at(81.42, 'rabo', x => { const s = W_; const T_ = x.t; barnSet(true, 1); cageAt(x); const d = dogIn(x, T_, 2.0, 0.2, 0); d.position.z += 0.6; bput(x, N, 0, -6.6, Math.PI, 0); crouch(N, 1); alive(N, T_); N.setFace({ eyes: 'happy', mouth: 'grin', blush: 1 });
    N.root.updateMatrixWorld(true); reach(N, N.armR, BW(BI.cage).add(V(-0.5, 2.4, 2.4)), 1); reach(N, N.armL, BW(BI.cage).add(V(0.6, 2.0, 2.4)), 1);
    const tl = P.dog.userData.tail; P.dog.updateMatrixWorld(true); const tp = tl.getWorldPosition(V(0, 0, 0)); bcam(x, V(1.0, 2.0, -13.4), V(0.8, 2.1, -12.6), V(0.1, 2.0, -8.2), V(0.1, 2.2, -8.0), 44); needH(x, N); need(x, () => tl.getWorldPosition(V(0, 0, 0)), 'rabo', { noOcc: true }); x.noLens = true; return s; });
  // 82.27 "Na porta, uma placa," — outside the front doors: he looks up at a big sign over the doors
  at(82.27, 'porta', x => { const s = W_; const T_ = x.t; barnSet(false); sunAt(BW(V(0, 0, 28))); bput(x, N, 1.6, 34.5, 0.15, 0); alive(N, T_); N.setFace(x.L < 0.8 ? { eyes: 'normal', mouth: 'flat' } : { eyes: 'wide', mouth: 'o', browUp: 1 }); N.head.rotation.x -= 0.1; N.root.updateMatrixWorld(true); reach(N, N.armR, N.torso.localToWorld(V(-1.3, 4.5, -0.3)), springE(seg(x.L, 0.7, 1.0)));
    bcam(x, V(3.2, 2.2, 45.5), V(2.8, 2.6, 43.8), V(1.0, 7.2, 31), V(0.9, 8.0, 31), 64); needH(x, N); if (x.L > 0.6) need(x, () => BW(V(0, 15.5, 28.7)), 'placa', { noOcc: true }); x.noBg = true; return s; });
  // 84.03 "propriedade do prefeito." — the sign fills the frame; punch-in at "prefeito"
  at(84.03, 'placa', x => { const s = W_; barnSet(false); sunAt(BW(V(0, 0, 28))); const sp = BW(V(0, 15.5, 28.7)); camAt(x, sp.clone().add(V(-3.0, -4.0, 32)).lerp(sp.clone().add(V(-2.2, -3.2, 27)), eio(x.u)), sp.clone(), 50); camera.fov *= 1 - 0.22 * eo(seg(x.L, 0.82, 1.1)); need(x, () => sp.clone(), 'placa', { noOcc: true }); x.noBg = true; return s; });
  // ======================= PART 4 (85.72 – 133.19 s): the mayor's trick, the great release, gravity back =======================
  const SHOCK = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 8, 96), new THREE.MeshBasicMaterial({ color: '#d8f4ff', transparent: true, opacity: 0.85, toneMapped: false, depthWrite: false })); SHOCK.name = 'onda'; P.shock = SHOCK;
  const LEDL = new THREE.PointLight('#c8ffd8', 0, 16, 1.4); P.ledl = LEDL;
  const shockAt = (s, p, k, R = 40) => { s.add(SHOCK); SHOCK.position.copy(p); SHOCK.rotation.set(Math.PI / 2, 0, 0); SHOCK.scale.setScalar(0.5 + R * eo(k)); SHOCK.material.opacity = 0.85 * (1 - k); SHOCK.visible = k > 0 && k < 1; };
  const POD = V(0, 0, 7.2);                                    // podium in front of the tower (faces the fountain, -z)
  const podiumAt = s => { const pd = P.podium; s.add(pd); pd.position.copy(POD); pd.rotation.set(0, Math.PI, 0); return pd; };
  const LISTEN = [[A1, -9.0, 0.6], [A2, 9.0, 0.4], [BAK, -2.6, 1.2], [WIL, 2.6, 1.0], [K[0], -6.4, 3.0], [K[1], 6.4, 2.8]];
  const crowdListen = (x, T_, face = { eyes: 'tired', mouth: 'flat' }) => LISTEN.forEach(([c, px, pz], j) => { wput(x, c, px, pz, Math.atan2(POD.x - px, POD.z + 1.2 - pz)); alive(c, T_, 1, j); c.setFace(face); c.noFrame = true; });
  // loot raining over the plaza: k = fall progress (0 high .. 1 landed), spread around c0
  const lootRain = (x, s, T_, L, c0, sp = 16, h0 = 40, n = 44) => P.loot.slice(0, n).forEach((o, i) => { s.add(o); const a = i * 2.39, r = sp * Math.sqrt(((i * 0.618) % 1)); const t0 = (i % 7) * 0.12; const f = Math.max(0, L - t0); const y = Math.max(0.35, h0 + 6 * ((i * 0.37) % 1) - 0.5 * 26 * f * f); o.position.set(c0.x + Math.cos(a) * r, y, c0.z + Math.sin(a) * r); const air = y > 0.4 ? 1 : 0; o.rotation.set(air * (T_ * 2 + i), i * 0.7, air * (T_ * 1.3 + i) * 0.6); o.scale.setScalar(1.0); });
  // loot streaming out of the barn doors into the sky: u in 0..1 travels
  const lootStream = (x, s, T_, k, n = 44) => P.loot.slice(0, n).forEach((o, i) => { s.add(o); const u = (k * 0.9 + (i / n) * 0.9) % 1.2; const a = i * 2.39; o.position.copy(BW(V(Math.cos(a) * (2 + 5 * u), 3 + 7 * u * u + (i % 5) * 0.8, 24 + 36 * u + Math.sin(a) * 2))); o.rotation.set(T_ + i, T_ * 0.7 + i, i * 0.3); o.visible = u < 1.15; o.scale.setScalar(1.0); });
  const dogArms = (x, c, T_, sc = DOG_SC) => { c.root.updateMatrixWorld(true); const p = c.torso.localToWorld(V(0, 1.15, 1.35)); const d = dogAt(x, W_, p.clone().add(V(0, -0.35, 0)), c.root.rotation.y + 0.4, sc); P.dog.userData.collar.visible = false; dogWag(T_, 1.2); reach(c, c.armR, p.clone().add(V(0, -0.2, 0)).add(V(-0.75, 0, 0).applyAxisAngle(V(0, 1, 0), c.root.rotation.y)), 1); reach(c, c.armL, p.clone().add(V(0, -0.2, 0)).add(V(0.75, 0, 0).applyAxisAngle(V(0, 1, 0), c.root.rotation.y)), 1); return d; };
  const bunchUp = (x, c, side = 'R') => { const b = P.bunch; W_.add(b); c.root.updateMatrixWorld(true); reach(c, c['arm' + side], c.torso.localToWorld(V(side === 'R' ? -0.9 : 0.9, 3.9, 0.4)), 1); b.position.copy(palm(c, side)); b.rotation.set(0, 0, 0); b.scale.setScalar(1.0); return b; };

  // 85.72 "Aí eu lembrei." — outside the barn: hand on chin, then the "!" pops at "lembrei"
  at(85.72, 'lembrei', x => { const s = W_; const T_ = x.t; barnSet(false); sunAt(BW(V(0, 0, 28))); bput(x, N, 4.5, 36, 0.2, 0); alive(N, T_); pose15(N, 'think', 1 - sm(seg(x.L, 0.42, 0.6)), T_); N.setFace(x.L < 0.42 ? { eyes: 'normal', mouth: 'flat' } : { eyes: 'wide', mouth: 'o', browUp: 1 }); ex(x, s, N, 0.42, 1.5); if (x.L > 0.42) startle(N, x.L, 0.42, 0.5);
    bcam(x, V(6.4, 3.7, 43.5), V(5.6, 3.4, 42.0), V(4.5, 3.3, 36), V(4.5, 3.5, 36), 46); camera.fov *= 1 - 0.08 * eo(seg(x.L, 0.42, 0.55)); needH(x, N); return s; });
  // 86.62 "O prefeito é o único" — flashback: the mayor strolls past the belted neighbours, hands behind his back, whistling
  at(86.62, 'prefeito1', x => { const s = W_; const T_ = x.t; flashback(); sunAt(V(-6, 0, -20)); townSeat(x, T_, 0.2, [[WIL, 4, -1.9], [A1, 4, 1.9]]); [WIL, A1].forEach(c => { c.setFace({ eyes: 'tired', mouth: 'flat' }); lookTo(c, headP(MAY, 0), 0.6); });
    wput(x, MAY, 3.5, -25.8, -Math.PI / 2); walkPath(MAY, x.L, 0, 1.6, [3.5, -25.8], [-3.5, -25.8]); alive(MAY, T_); pose15(MAY, 'behind', 1, T_); MAY.setFace({ eyes: 'happy', mouth: 'smallo' }); MAY.head.rotation.z += 0.08 * Math.sin(T_ * 4);
    camAt(x, V(-11.5, 4.8, -28.5).lerp(V(-10.2, 4.6, -27.8), eio(x.u)), headP(MAY, -0.8).lerp(V(0, 2.6, -23), 0.3), 50); needH(x, MAY); return s; });
  // 88.07 "que nunca se amarra nesse dia." — a neighbour offers him a seat belt; he waves it away and shakes his head
  at(88.07, 'naoamarra', x => { const s = W_; const T_ = x.t; flashback(); sunAt(V(0, 0, 0)); wput(x, MAY, -2.6, 0.5, 1.95); alive(MAY, T_); wput(x, A2, 2.2, 1.2, -1.95); alive(A2, T_); A2.setFace({ eyes: 'normal', mouth: 'smile' });
    const b = P.belts[3]; s.add(b); A2.root.updateMatrixWorld(true); reach(A2, A2.armR, A2.torso.localToWorld(V(-0.4, 1.6, 1.8)), 1); reach(A2, A2.armL, A2.torso.localToWorld(V(0.4, 1.6, 1.8)), 1); b.position.copy(palm(A2, 'R').lerp(palm(A2, 'L'), 0.5)).add(V(0, 0.1, 0)); b.rotation.set(0, A2.root.rotation.y, 0); b.scale.setScalar(1.3); b.userData.open(1);
    const g = gestW(x.L, 0.3, 9, 0.35); pose15(MAY, 'dismiss', g, T_); headShake(MAY, T_, sm(seg(x.L, 0.8, 1.0))); MAY.setFace(x.L < 0.3 ? { eyes: 'normal', mouth: 'smallo' } : { eyes: 'closed', mouth: 'smile' }); lookTo(MAY, headP(A2, 0), 0.5);
    shot(x, headP(MAY, -0.5).lerp(headP(A2, -0.5), 0.45), V(0.15, 0.08, -1), 13, 52, { push: 0.12, orb: 0.05 }); needH(x, MAY); needH(x, A2); return s; });
  // 89.80 "A casa dele é cheia de coisas" — his living room crammed with lost things; he lounges on the sofa hugging a teddy
  const SOFA = V(CS.sofa.x, 0, CS.sofa.z - 6.5);
  const maySofa = (x, T_) => { put(x, CASA, MAY, SOFA.x, SOFA.z + 0.2, 0); sit15(MAY, 1.3); alive(MAY, T_); const td = P.loot[4]; CASA.add(td); MAY.root.updateMatrixWorld(true); const p = MAY.torso.localToWorld(V(0, 1.0, 1.25)); td.position.copy(p.clone().add(V(0, -0.55, 0))); td.rotation.set(0, 0, 0); reach(MAY, MAY.armR, p.clone().add(V(-0.7, 0, 0.2)), 1); reach(MAY, MAY.armL, p.clone().add(V(0.7, 0, 0.2)), 1); MAY.allowObst = new Set(['sofá']); return td; };
  at(89.80, 'casa', x => { const s = CASA; const T_ = x.t; maySofa(x, T_); MAY.setFace({ eyes: 'happy', mouth: 'smile' }); grade.vig.value = 0.6;
    camAt(x, V(4.5, 7.5, 9.5).lerp(V(3.2, 6.6, 7.6), eio(x.u)), V(-2.5, 2.6, -4.5), 52); needH(x, MAY); return s; });
  // 91.49 "que ninguém sabe de onde vieram." — close: shifty eyes left, right; he hugs the teddy tighter, sweating
  at(91.49, 'ninguem', x => { const s = CASA; const T_ = x.t; maySofa(x, T_); MAY.setFace({ eyes: 'normal', mouth: 'grimace', sweat: 1 }); MAY.head.rotation.y += 0.5 * Math.sin(x.L * 5.5); MAY.torso.rotation.x -= 0.05;
    faceShot(x, MAY, 5.8, 0.1, 0.1, 44, { push: 0.18 }); needH(x, MAY); return s; });
  // 93.32 "E todo ano," — speech day: the mayor at a podium under the clock tower, the town listening
  at(93.32, 'discurso', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 4)); podiumAt(s); wput(x, MAY, POD.x, POD.z + 1.3, Math.PI); alive(MAY, T_); talk(MAY, T_); MAY.setFace({ eyes: 'happy', mouth: 'smile' }); const g = gestW(x.L, 0.3, 9, 0.4); pose15(MAY, 'armsOpen', g, T_); MAY.noCollide = new Set();
    crowdListen(x, T_); led('PRAÇA DA CIDADE', 'DISCURSO', '#ffb020'); camAt(x, V(1.2, 9.6, -12.5).lerp(V(0.9, 9.0, -10.8), eio(x.u)), headP(MAY, -1.0), 46); needH(x, MAY); return s; });
  // 94.43 "ele faz o mesmo discurso." — close on the mayor at the microphone, gesturing grandly
  at(94.43, 'discurso2', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 4)); podiumAt(s); wput(x, MAY, POD.x, POD.z + 1.3, Math.PI); alive(MAY, T_); talk(MAY, T_); MAY.setFace({ eyes: 'normal', mouth: 'grin' }); const g = gestW(x.L, 0.15, 9, 0.4); pose15(MAY, 'chest', g, T_);
    faceShot(x, MAY, 7.0, 0.25, 0.05, 44, { push: 0.15, orb: 0.06 }); needH(x, MAY); return s; });
  // 96.06 "O que sobe, não volta." — low angle: finger up at "sobe", then a slow finger wag at "não volta"
  at(96.06, 'sobe', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 4)); podiumAt(s); wput(x, MAY, POD.x, POD.z + 1.3, Math.PI); alive(MAY, T_); talk(MAY, T_, x.L < 1.5 ? 1 : 0); MAY.root.updateMatrixWorld(true);
    const up = springE(seg(x.L, 0.3, 0.6)), wag = sm(seg(x.L, 0.95, 1.2)); reach(MAY, MAY.armR, MAY.torso.localToWorld(V(-1.45 + 0.3 * wag * Math.sin(T_ * 10), 3.7 - 1.1 * wag, 0.7 + 0.6 * wag)), up); MAY.setFace(x.L < 0.95 ? { eyes: 'happy', mouth: 'grin' } : { eyes: 'angry', mouth: 'smile', browW: 1 });
    shot(x, headP(MAY, -0.2), front(MAY, -0.2, -0.3), 7.5, 46, { push: 0.14, punch: 1.0, pk: 0.07 }); needH(x, MAY); return s; });
  // 97.96 "Ele desligava a gravidade" — callback: the lever panel again, and now we see who pulls it
  at(97.96, 'desligava', x => { const s = CASA; const T_ = x.t; const lv = s.userData.lever; const k = eio(seg(x.L, 0.25, 0.55)); lv.userData.set(k); put(x, s, MAY, 5.5, -9.8, 0.55); alive(MAY, T_); MAY.setFace({ eyes: 'angry', mouth: 'grin', browW: 1 });
    lv.updateMatrixWorld(true); reach(MAY, MAY.armL, lv.userData.knobW().add(V(-0.1, 0.05, 0.3)), sm(seg(x.L, 0.0, 0.2))); lookTo(MAY, camera.position, 0.6); grade.vig.value = 0.7; if (x.L > 0.5) tint(1.08, 0.8, 0.82);
    camAt(x, V(4.6, 5.0, -2.4).lerp(V(5.0, 4.9, -3.6), eio(x.u)), headP(MAY, -0.5).lerp(CS.lever, 0.3), 48); needH(x, MAY); need(x, () => CS.lever.clone(), 'alavanca', { noOcc: true }); return s; });
  // 99.50 "de propósito," — close: evil grin, rubbing his hands, red light
  at(99.50, 'proposito', x => { const s = CASA; const T_ = x.t; put(x, s, MAY, 4.5, -5.5, -0.5); alive(MAY, T_); MAY.root.updateMatrixWorld(true); const c0 = MAY.torso.localToWorld(V(0, 0.9, 1.3)); const rb = 0.15 * Math.sin(T_ * 14); reach(MAY, MAY.armR, c0.clone().add(V(-0.25 + rb, 0, 0)), 1); reach(MAY, MAY.armL, c0.clone().add(V(0.25 + rb, 0.05, 0)), 1);
    MAY.setFace({ eyes: 'angry', mouth: 'grin', browW: 1 }); MAY.head.rotation.x += 0.08; tint(1.12, 0.78, 0.8); grade.vig.value = 0.85; faceShot(x, MAY, 5.6, 0, 0.0, 44, { push: 0.25, punch: 0.1, pk: 0.06 }); needH(x, MAY); return s; });
  // 100.34 "para ficar com tudo" — arms full of other people's things, a greedy hug
  at(100.34, 'ficar', x => { const s = CASA; const T_ = x.t; put(x, s, MAY, 7.5, 3.5, -0.7); alive(MAY, T_); MAY.root.updateMatrixWorld(true); const p = MAY.torso.localToWorld(V(0, 1.2, 1.4)); [4, 3, 8, 0].forEach((i, j) => { const o = P.loot[i]; s.add(o); o.position.copy(p.clone().add(V((j - 1.5) * 0.45, -0.6 + (j % 2) * 0.5, 0.1 * j))); o.rotation.set(0, j, 0); });
    reach(MAY, MAY.armR, p.clone().add(V(-0.9, -0.1, 0.3)), 1); reach(MAY, MAY.armL, p.clone().add(V(0.9, -0.1, 0.3)), 1); MAY.torso.rotation.y += 0.15 * Math.sin(T_ * 3); MAY.setFace({ eyes: 'happy', mouth: 'grin', blush: 1 });
    faceShot(x, MAY, 7.4, 0.2, 0.15, 46, { push: 0.15 }); needH(x, MAY); return s; });
  // 101.54 "que a gente perdia." — the girl from the start: looking up at the empty sky where her balloon went, crying
  at(101.54, 'perdia', x => { const s = W_; const T_ = x.t; sunAt(V(-5, 0, 46)); const k0 = K[0]; wput(x, k0, -5, 46, Math.PI - 0.4); alive(k0, T_); k0.setFace({ eyes: 'sad', mouth: 'wavy', cry: 1 }); k0.head.rotation.x -= 0.25; k0.root.updateMatrixWorld(true); reach(k0, k0.armR, k0.torso.localToWorld(V(-0.7, 3.4, 1.0)), 0.8);
    faceShot(x, k0, 6.2, 0.1, -0.15, 44, { push: 0.18 }); needH(x, k0); return s; });
  // 102.62 "Minuto 9." — LED turns red: MINUTO 9
  at(102.62, 'minuto9', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 10)); WU.setClock(12, 9); led('MINUTO', '9', '#ff4a3a'); const tp = towerLed(); shot(x, tp, V(0.3, -0.2, -1), 7.8, 44, { push: 0.3, punch: 0.36, pk: 0.07 }); need(x, () => tp.clone(), 'led', { noOcc: true }); return s; });
  // 103.54 "Eu abri a gaiola" — his hand swings the cage door open at "abri"
  at(103.54, 'abrigaiola', x => { const s = W_; const T_ = x.t; barnSet(true, 1); const op = eo(seg(x.L, 0.12, 0.45)); cageAt(x, op); const d = dogIn(x, T_, 1.6, 0.6, 0); bput(x, N, 0.6, -6.2, Math.PI, 0); alive(N, T_); N.setFace({ eyes: 'happy', mouth: 'grin' }); N.allowObst = new Set(['gaiola']);
    P.cage.updateMatrixWorld(true); const dr = P.cage.userData.door; reach(N, N.armR, dr.localToWorld(V(0.9, 1.8, 0.25)), 1 - sm(seg(x.L, 0.55, 0.9))); bcam(x, V(5.5, 3.6, -11.5), V(5.0, 3.3, -10.8), V(0.4, 2.4, -7.8), V(0.4, 2.4, -7.8), 52); needH(x, N); need(x, () => dogHead(), 'pipoca', { noOcc: true }); return s; });
  // 104.64 "do Pipoca." — Pipoca leaps out into his arms; hearts
  at(104.64, 'pulo', x => { const s = W_; const T_ = x.t; barnSet(true, 1); cageAt(x, 1); bput(x, N, 0.6, -5.6, Math.PI - 1.0, 0); alive(N, T_); N.setFace({ eyes: 'happy', mouth: 'laugh', blush: 1 }); const k = eo(seg(x.L, 0, 0.3));
    N.root.updateMatrixWorld(true); const tgt = N.torso.localToWorld(V(0, 1.15, 1.35)).add(V(0, -0.35, 0)); const st = BW(BI.cage).add(V(0, 0.35, 0.2)); const p = st.clone().lerp(tgt, k).add(V(0, 0.7 * Math.sin(Math.PI * k), 0)); dogAt(x, s, p, N.root.rotation.y + 0.4, DOG_SC); P.dog.userData.collar.visible = false; dogWag(T_, 1.4); if (k >= 1) dogArms(x, N, T_);
    hearts(x, s, headP(N, 0.8), seg(x.L, 0.25, 0.4), 1.1); faceShot(x, N, 6.4, 0.6, 0.1, 50, { push: 0.15 }); needH(x, N); return s; });
  // 105.10 "Depois," — he runs up the aisle toward the big doors, Pipoca bounding beside him
  at(105.10, 'corre', x => { const s = W_; const T_ = x.t; barnSet(true, 1); bput(x, N, 0, -2, 0, 0); walkPath(N, x.L, 0, 0.94, [0, BW(V(0, 0, -2)).z], [0, BW(V(0, 0, 9)).z], { run: true }); alive(N, T_); N.setFace({ eyes: 'angry', mouth: 'grin', browW: 1 });
    dogWalk(x, s, x.L, 0, 0.94, [2.0, BW(V(0, 0, -3)).z], [2.0, BW(V(0, 0, 8)).z]); dogWag(T_); bcam(x, V(-1.5, 3.4, 19), V(-1.2, 3.2, 18), V(0, 2.8, 2), V(0, 2.8, 6), 48); needH(x, N); return s; });
  // 106.04 "abri as portas do galpão," — from outside: both doors burst open at "portas", light pours in, he stands in the gap pushing
  at(106.04, 'portas', x => { const s = W_; const T_ = x.t; const op = springE(seg(x.L, 0.4, 0.75)); barnSet(true, 1, op); sunAt(BW(V(0, 0, 28))); bput(x, N, 0, 26.6 + 1.2 * op, 0, 0); alive(N, T_); pose15(N, 'push2', 1 - 0.5 * op, T_); N.setFace(x.L < 0.5 ? { eyes: 'squeeze', mouth: 'grimace' } : { eyes: 'happy', mouth: 'grin' }); N.allowObst = new Set(['galpao-parede']);
    if (x.L < 0.45) N.noFrame = true; if (x.L > 0.45) dust(x, s, BW(V(0, 0.4, 28.6)), seg(x.L, 0.45, 1.2), 7, 0.6); bcam(x, V(3.5, 4.8, 42), V(2.2, 4.2, 37), V(0, 6.0, 28), V(0, 4.8, 28), 50); needH(x, N); x.noBg = true; return s; });
  // 107.58 "todas de uma vez," — inside, wide: front doors AND the side door fly open together, a gust lifts the balloons
  at(107.58, 'todas', x => { const s = W_; const T_ = x.t; const op = springE(seg(x.L, 0.05, 0.45)); barnSet(true, op, 1); bput(x, N, 0, 21, Math.PI, 0); alive(N, T_); pose15(N, 'cheer', springE(seg(x.L, 0.3, 0.6)), T_); N.setFace({ eyes: 'happy', mouth: 'laugh' });
    lootStream(x, s, T_, 0.25 * x.L, 12); bcam(x, V(2.0, 4.0, 12.5), V(1.4, 4.6, 14.0), V(0, 4.6, 20), V(-0.5, 4.8, 19.5), 56); needH(x, N); x.noBg = true; return s; });
  // 108.69 "e empurrei tudo para fora." — he shoves a crate mountain out the door; everything streams out into the sky
  at(108.69, 'empurrei', x => { const s = W_; const T_ = x.t; barnSet(true, 1, 1); sunAt(BW(V(0, 0, 28))); bput(x, N, -1.5, 25 + 2.0 * eo(seg(x.L, 0.1, 0.6)), 0, 0); alive(N, T_); pose15(N, 'push2', 1, T_); N.setFace({ eyes: 'squeeze', mouth: 'grimace', sweat: 1 }); N.allowObst = new Set(['galpao-parede']);
    lootStream(x, s, T_, 0.2 + 0.55 * x.L); bcam(x, V(-14, 6.5, 48), V(-12, 6.0, 46), V(-1, 5.5, 30), V(-0.6, 6.6, 32), 58); needH(x, N); x.noBg = true; return s; });
  // 110.38 "Minuto 9 e 59." — the LED blinks 9:59 in red; punch at "59"
  at(110.38, 'minuto959', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 10)); WU.setClock(12, 9); const bl = Math.sin(T_ * 14) > -0.2; led('MINUTO', bl ? '9:59' : ' ', '#ff3a2a'); WU.sirenOn(0.6, T_); const tp = towerLed(); shot(x, tp, V(-0.3, -0.25, -1), 8.2, 44, { push: 0.2, punch: 1.07, pk: 0.1 }); need(x, () => tp.clone(), 'led', { noOcc: true }); return s; });
  // 112.48 "Peguei um cacho de balões," — at the barn door, he grabs the strings of a balloon bunch floating past
  at(112.48, 'cacho', x => { const s = W_; const T_ = x.t; barnSet(true, 1, 1); sunAt(BW(V(0, 0, 30))); bput(x, N, 0, 30.5, 0.2, 0); alive(N, T_); N.setFace(x.L < 0.6 ? { eyes: 'wide', mouth: 'o' } : { eyes: 'happy', mouth: 'grin' }); const b = P.bunch; s.add(b); N.root.updateMatrixWorld(true);
    const gp = N.torso.localToWorld(V(-0.9, 3.9, 0.4)); const k = eo(seg(x.L, 0, 0.6)); b.position.copy(gp.clone().add(V(2.4 * (1 - k), 1.0 * (1 - k) + 0.1 * Math.sin(T_ * 2), 0.6 * (1 - k)))); b.rotation.z = 0.1 * Math.sin(T_ * 1.5); reach(N, N.armR, b.position.clone(), sm(seg(x.L, 0.3, 0.6))); lookTo(N, b.position.clone().add(V(0, 3, 0)), 0.6);
    shot(x, headP(N, 1.4), front(N, 0.35, 0.1), 11.5, 52, { push: 0.12 }); needH(x, N); need(x, () => P.bunch.position.clone().add(V(0, 1.0, 0)), 'baloes', { noOcc: true }); x.noBg = true; return s; });
  // 114.14 "abracei o Pipoca" — Pipoca in his arms, hugged; balloons lift them both off the island edge
  at(114.14, 'abracei', x => { const s = W_; const T_ = x.t; barnSet(false, 1, 1); bput(x, N, 0, 38, 0.2, 0.6 * eio(seg(x.L, 0.3, 1.1))); alive(N, T_); bunchUp(x, N, 'R'); N.root.updateMatrixWorld(true); const p = N.torso.localToWorld(V(0, 1.15, 1.35)); dogAt(x, s, p.clone().add(V(0, -0.35, 0)), N.root.rotation.y + 0.4, DOG_SC); P.dog.userData.collar.visible = false; dogWag(T_, 1.5); reach(N, N.armL, p.clone().add(V(0.5, -0.2, 0.1)), 1);
    N.setFace({ eyes: 'closed', mouth: 'smile', blush: 1 }); hearts(x, s, headP(N, 0.6), 1, 1.0); faceShot(x, N, 7.0, -0.3, 0.12, 48, { push: 0.15 }); needH(x, N); x.noBg = true; return s; });
  // 115.20 "e a gravidade voltou." — the lever snaps back ON by itself; a shockwave rolls across the sky
  at(115.20, 'voltou', x => { const s = CASA; const T_ = x.t; const lv = s.userData.lever; lv.userData.set(1 - springE(seg(x.L, 0.7, 1.0))); flash(x, 0.98, 0.5, 0.2); camAt(x, V(4.6, 6.2, -6.0).lerp(V(5.0, 5.6, -7.0), eio(x.u)), V(6.4, 4.6, -11.5), 46); camera.fov *= 1 - 0.15 * eo(seg(x.L, 0.95, 1.2)); if (x.L > 0.98) shake(x, 0.06 * (1 - seg(x.L, 0.98, 1.5))); need(x, () => CS.lever.clone(), 'alavanca', { noOcc: true }); return s; });
  // 116.78 "Choveu coisa perdida" — over the plaza: lost things raining down, the shockwave ring passing overhead
  at(116.78, 'choveu', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -6)); WU.sirenOn(0, 0); lootRain(x, s, T_, x.L + 0.55, V(4.5, 0, 7.5), 8, 22, 30); shockAt(s, V(4, 26, 4), seg(x.L, 0, 0.9), 50); [[A1, 3.4, 7.2, 0], [K[2], 7.8, 5.4, 1]].forEach(([c, px, pz, j]) => { wput(x, c, px, pz, 0.5 - j); alive(c, T_, 1, j); pose15(c, 'cheer', springE(seg(x.L, 0.15 + 0.2 * j, 0.5 + 0.2 * j)), T_); c.setFace({ eyes: 'wide', mouth: 'laugh', browUp: 1 }); c.head.rotation.x -= 0.3; });
    camAt(x, V(7.8, 3.8, 19.5).lerp(V(7.2, 4.2, 17.6), eio(x.u)), V(5.4, 5.5, 6.4), 58); needH(x, A1); needH(x, K[2]); return s; });
  // 117.95 "na cidade inteira." — high wide over the whole town: things falling everywhere, people cheering in the plaza
  at(117.95, 'inteira', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); lootRain(x, s, T_, x.L + 1.0, V(0, 0, -4), 26, 36); [[A1, -4, 4], [A2, 4, 4], [BAK, 0, 0], [K[1], -8.5, 0.5], [K[2], 8.5, 0.5]].forEach(([c, px, pz], j) => { wput(x, c, px, pz, Math.PI + 0.3 * (j - 2)); alive(c, T_, 1, j); hDance(c, T_, 0.6, j); c.setFace({ eyes: 'happy', mouth: 'laugh' }); c.noFrame = true; });
    camAt(x, V(-22, 30, 34).lerp(V(-19, 26, 30), eio(x.u)), V(0, 3, -2), 50); need(x, () => V(0, 3, 0), 'praca', { noOcc: true }); return s; });
  // 119.22 "O prefeito levou uma pipa na cabeça." — he looks up, a kite drops onto his head at "cabeça": bonk, stars
  at(119.22, 'pipa', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 4)); podiumAt(s); wput(x, MAY, POD.x + 3.4, POD.z - 2.0, Math.PI + 0.3); alive(MAY, T_); const hit = 1.58; const kt = P.kites[1]; s.add(kt); const hp = headP(MAY, 0.95); const kk = cl(x.L / hit);
    kt.position.copy(hp.clone().add(V(0.6 * (1 - kk) * Math.sin(T_ * 3), 14 * (1 - kk) * (1 - kk), 0.2))); kt.rotation.set(-1.2 * kk, 0.4, 0.4 * Math.sin(T_ * 4) * (1 - kk)); kt.scale.setScalar(1.1);
    if (x.L < hit) { MAY.setFace({ eyes: 'normal', mouth: 'smallo' }); MAY.head.rotation.x -= 0.3 * sm(seg(x.L, 0.2, 0.7)); } else { MAY.setFace({ eyes: 'circle', mouth: 'scream' }); startle(MAY, x.L, hit, 0.6); MAY.head.rotation.z += 0.18 * Math.sin(T_ * 12) * (1 - seg(x.L, hit, hit + 0.7)); sparks(x, s, headP(MAY, 1.0), { r: 0.9, size: 0.22, amt: 1, up: 0.3, col: '#ffe040' }); }
    faceShot(x, MAY, 8.0, 0.2, 0.1, 48, { push: 0.12, punch: hit, pk: 0.08 }); needH(x, MAY); if (x.L > 1.15) need(x, () => kt.position.clone(), 'pipa', { noOcc: true }); return s; });
  // 121.44 "E a dentadura do seu Wilson" — the dentures tumbling down out of the sky (the 1998 shot, reversed)
  at(121.44, 'dentcai', x => { const s = W_; const T_ = x.t; sunAt(V(-4, 0, -18)); const d = P.dent; s.add(d); const k = seg(x.L, 0, 1.49); d.position.set(-3.4, 24 - 14 * k, -19.5); d.rotation.set(T_ * 4, T_ * 2.5, 0.4); d.scale.setScalar(1.25);
    camAt(x, d.position.clone().add(V(3.6, -1.2, 5.0)), d.position.clone(), 46); need(x, () => P.dent.position.clone(), 'dentadura', { noOcc: true }); return s; });
  // 122.93 "caiu direto na mão dele." — Seu Wilson on his bench holds out a palm: the dentures land in it at "mão"
  const wilHand = (x, T_) => { onBench(x, WIL, WB, 0.0); alive(WIL, T_); WIL.root.updateMatrixWorld(true); const hp = WIL.torso.localToWorld(V(-0.7, 0.8, 2.0)); reach(WIL, WIL.armR, hp, 1); return palm(WIL, 'R').add(V(0, 0.32, 0)); };
  at(122.93, 'mao', x => { const s = W_; const T_ = x.t; sunAt(V(-4, 0, -18)); const pp = wilHand(x, T_); const land = 1.2; const d = P.dent; s.add(d); const k = cl(x.L / land); d.position.copy(pp.clone().add(V(0, 9 * (1 - k) * (1 - k), 0))); d.rotation.set((1 - k) * T_ * 4, WIL.root.rotation.y, 0); d.scale.setScalar(1.0);
    WIL.setFace(x.L < land ? { eyes: 'tired', mouth: 'frown' } : { eyes: 'wide', mouth: 'o', browUp: 1 }); if (x.L > land) { WIL.head.rotation.x -= 0.12 * springE(seg(x.L, land, land + 0.3)); sparks(x, s, pp, { r: 0.6, size: 0.14, amt: 1 - seg(x.L, land, land + 0.6), up: 0.5, col: '#ffffff' }); }
    shot(x, headP(WIL, -0.9).lerp(pp, 0.5), benchFront(WB, 1).add(V(0.35, 0.25, 0)), 6.4, 46, { push: 0.12 }); needH(x, WIL); if (x.L > 0.7) need(x, () => P.dent.position.clone(), 'dentadura', { noOcc: true }); x.blobs.push({ obj: d, center: () => d.position.clone(), r: 0.3, hold: { [WIL.name]: 'R' } }); return s; });
  // 124.80 "Ele colocou" — he pops them in (the dentures go into the mouth) ...
  at(124.80, 'colocou', x => { const s = W_; const T_ = x.t; sunAt(V(-4, 0, -18)); onBench(x, WIL, WB, 0.0); alive(WIL, T_); WIL.root.updateMatrixWorld(true); const mp = mouthP(WIL); const k = eio(seg(x.L, 0.05, 0.6)); const h0 = WIL.torso.localToWorld(V(-0.7, 0.8, 2.0));
    reach(WIL, WIL.armR, h0.clone().lerp(mp.clone().add(front(WIL, 0, 0).multiplyScalar(0.55)).add(V(0, -0.35, 0)), k), 1 - sm(seg(x.L, 0.7, 0.93))); const d = P.dent; s.add(d); const pin = seg(x.L, 0.55, 0.75); d.position.copy(palm(WIL, 'R').add(V(0, 0.32, 0)).lerp(mp, sm(pin))); d.rotation.set(0, WIL.root.rotation.y, 0); d.scale.setScalar(1.0 - 0.9 * sm(pin)); d.visible = pin < 1;
    WIL.setFace(x.L < 0.7 ? { eyes: 'normal', mouth: 'o' } : { eyes: 'squeeze', mouth: 'flat' }); faceShot(x, WIL, 5.6, 0.55, 0.05, 44, { push: 0.15 }); needH(x, WIL); return s; });
  // 125.73 "e sorriu," — punch-in: the first smile, all the teeth, cheeks blushing
  at(125.73, 'sorriu', x => { const s = W_; const T_ = x.t; sunAt(V(-4, 0, -18)); onBench(x, WIL, WB, 0.0); alive(WIL, T_); const g = springE(seg(x.L, 0.02, 0.3)); WIL.setFace({ eyes: g > 0.5 ? 'happy' : 'normal', mouth: 'grin', blush: 1 }); WIL.head.rotation.x -= 0.12 * g; sparks(x, s, headP(WIL, 0.2), { r: 1.2, size: 0.18, amt: g, up: 0.4, col: '#ffe9a0' });
    faceShot(x, WIL, 4.6 - 0.8 * g, 0.1, 0.05, 42, { push: 0.1 }); needH(x, WIL); return s; });
  // 126.40 "pela primeira vez" — he jumps up off the bench laughing, neighbours clapping around him
  at(126.40, 'festa', x => { const s = W_; const T_ = x.t; sunAt(V(-4, 0, -18)); const B = bench(WB); const p0 = benchP(WB, 0, 0).add(benchFront(WB, 2.2)); wput(x, WIL, p0.x, p0.z, B.ry); alive(WIL, T_); pose15(WIL, 'cheer', springE(seg(x.L, 0.1, 0.4)), T_); WIL.hip.position.y += 0.5 * Math.abs(Math.sin(T_ * 6)) * sm(seg(x.L, 0.2, 0.5)); WIL.setFace({ eyes: 'happy', mouth: 'grin', blush: 1 });
    [[A1, -4.4], [K[3], 4.4]].forEach(([c, off], j) => { const q = benchP(WB, 0, 0).add(benchFront(WB, 3.4)).add(V(1, 0, 0).applyAxisAngle(V(0, 1, 0), B.ry).multiplyScalar(off)); wput(x, c, q.x, q.z, B.ry - Math.sign(off) * 0.6); alive(c, T_, 1, j); pose15(c, 'clap', 1, T_); c.setFace({ eyes: 'happy', mouth: 'laugh' }); c.noFrame = true; });
    confetti(x, s, p0.clone().add(V(0.6, 0, -0.8)), 1, 6, 9); shot(x, headP(WIL, -0.8), benchFront(WB, 1).add(V(0.2, 0.12, 0)), 11, 50, { push: 0.12 }); needH(x, WIL); return s; });
  // 127.88 "em 28 anos." — the tower LED celebrates: 28 ANOS, Wilson's grin in front of it
  at(127.88, 'anos28', x => { const s = W_; const T_ = x.t; sunAt(V(2.6, 0, 1.0)); led('SEU WILSON', '28 ANOS', '#40e070'); s.add(LEDL); LEDL.position.set(4.2, 6.0, -2.4); LEDL.intensity = 45; wput(x, WIL, 5.2, 1.6, Math.PI + 0.35); alive(WIL, T_); pose15(WIL, 'hips', springE(seg(x.L, 0.05, 0.35)), T_); WIL.setFace({ eyes: 'happy', mouth: 'grin', blush: 1 }); confetti(x, s, V(1.5, 0, 5), 1, 7, 12);
    const tp = towerLed(); camAt(x, V(6.4, 4.2, -7.5).lerp(V(6.0, 4.6, -6.2), eio(x.u)), headP(WIL, 0).lerp(tp, 0.45), 54); needH(x, WIL); need(x, () => tp.clone(), 'led', { noOcc: true }); return s; });
  // 129.30 "Tudo que passa das nuvens," — he drops gently out of the cloud layer under his balloons, Pipoca in his arm (callback)
  at(129.30, 'desce', x => { const s = W_; const T_ = x.t; const y = 150 - 14 * x.L; wput(x, N, 150, 60, 0.6, y); bunchUp(x, N, 'R'); N.root.updateMatrixWorld(true); const p = N.torso.localToWorld(V(0, 1.15, 1.35)); dogAt(x, s, p.clone().add(V(0, -0.35, 0)), N.root.rotation.y + 0.4, DOG_SC); P.dog.userData.collar.visible = false; dogWag(T_, 1.2); reach(N, N.armL, p.clone().add(V(0.5, -0.2, 0.1)), 1); N.legR.piv.rotation.x += 0.15 * Math.sin(T_ * 2); N.legL.piv.rotation.x -= 0.15 * Math.sin(T_ * 2);
    N.setFace({ eyes: 'happy', mouth: 'smile' }); puff(x, s, V(150, 151, 60), seg(x.L, 0, 0.9), 6, { amt: 0.6 }); camAt(x, V(157, 132, 69).lerp(V(156, 131, 68), eio(x.u)), headP(N, -1).lerp(V(150, y + 5, 60), 0.3), 48); needH(x, N); x.noBg = true; return s; });
  // 130.77 "nunca mais volta." — he lands softly in the plaza; Pipoca hops down; the balloons bob above
  at(130.77, 'pousa', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 4)); const k = eo(seg(x.L, 0, 0.8)); wput(x, N, 1.0, 4.0, Math.PI, 3.5 * (1 - k)); alive(N, T_); bunchUp(x, N, 'R'); N.setFace({ eyes: 'happy', mouth: 'grin' }); if (k >= 0.999) N.hip.position.y -= 0.18 * Math.exp(-6 * (x.L - 0.8)) ;
    const dj = seg(x.L, 0.85, 1.3); const p0 = N.torso.localToWorld(V(0, 1.15, 1.35)).add(V(0, -0.35, 0)); if (dj <= 0) { dogAt(x, s, p0, N.root.rotation.y + 0.4, DOG_SC); N.root.updateMatrixWorld(true); reach(N, N.armL, p0.clone().add(V(0.5, 0.15, 0.1)), 1); } else { const q = p0.clone().lerp(V(0.0, 0, 3.4), eo(dj)).add(V(0, 1.2 * Math.sin(Math.PI * dj), 0)); dogAt(x, s, q, Math.PI, DOG_SC); }
    P.dog.userData.collar.visible = false; dogWag(T_, 1.2); shot(x, headP(N, -1.2), V(-0.15, 0.1, -1), 11.5, 48, { push: 0.12, orb: 0.05 }); needH(x, N); need(x, () => dogHead(), 'pipoca', { noOcc: true, box: [-0.86, 0.86, -0.75, 0.9] }); return s; });
  // 132.29 "Agora volta." — he points straight at us with a grin, Pipoca barks beside him
  at(132.29, 'agora', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 4)); wput(x, N, 1.0, 4.0, Math.PI); alive(N, T_); bunchUp(x, N, 'R'); const g = springE(seg(x.L, 0.05, 0.3)); N.root.updateMatrixWorld(true); reach(N, N.armL, N.torso.localToWorld(V(2.0, 1.5, 1.3)), g); N.setFace({ eyes: 'happy', mouth: 'grin' }); lookTo(N, camera.position, 0.8);
    dogAt(x, s, V(0.0, 0, 3.4), Math.PI, DOG_SC); P.dog.userData.collar.visible = false; dogWag(T_, 1.4); dogBark(T_, 1); shot(x, headP(N, -1.1), V(-0.15, 0.06, -1), 9.5, 48, { push: 0.12 }); needH(x, N); need(x, () => dogHead(), 'pipoca', { noOcc: true, box: [-0.86, 0.86, -0.75, 0.9] }); return s; });
  const DUR = 133.19; return { SHOTS: SHOTS_, DUR }; }
