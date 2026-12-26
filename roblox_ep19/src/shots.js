// EP19 "Mãos grudadas" — shots. Each shot illustrates its phrase literally; cut ~1 frame before the word onset.
import * as THREE from 'three';
import { walkPath, alive, gestW, eio, eo, sm, seg, mix, cl, startle, talk, sit15, reach, springE, wave } from './act.js';
import { pose15, POSE15 } from './poses15.js';
import { SC } from './kit.js';
import { CL, CF, BL, YD2 } from './sets19.js';
import { YD, HL, BR } from './sets10.js';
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
  // ======================= EP19 helpers =======================
  const N = C.N, BIA = C.BIA, PEF = C.PEF, MER = C.MER, DIR = C.DIR, PROF = C.PROF, BOM = C.BOM, BOM2 = C.BOM2, NA = C.NA, NB = C.NB; const [BL1, BL2, BL3] = C.BL; const [K1, K2, K3, K4, K5, K6] = C.kids; const GLV = C.GL;
  const YRD = S.yard, CLS = S.cls, HAL = S.hall, CAF = S.caf, BAL = S.bal, ROOM = S.room;
  const shake = (x, a, hz = 38) => { camera.position.x += a * Math.sin(x.t * hz) * 0.9; camera.position.y += a * Math.sin(x.t * hz * 1.3 + 1) * 0.9; };
  const confetti = (x, s, p, amt = 1, sz = 6, h = 8) => { const g = FX.conf; s.add(g); g.position.copy(p); g.children.forEach(l => { const ph = (l.userData.ph + x.t * 0.35) % 1; const r = sz * (0.2 + 0.8 * ((l.userData.a * 0.37) % 1)); l.position.set(Math.cos(l.userData.a) * r, h * (1 - ph), Math.sin(l.userData.a) * r); l.rotation.set(x.t * 3 + l.userData.a, x.t * 2, 0); l.material.opacity = amt; l.visible = amt > 0.02; }); };
  const turnTo = (c, p, w = 1) => { const t = Math.atan2(p.x - c.root.position.x, p.z - c.root.position.z); c.root.rotation.y = mix(c.root.rotation.y, t, w); };
  const ex = (x, s, c, a, sz = 1.4) => bubble(x, s, FX.ex, headP(c, 1.2), a, sz);
  const qq = (x, s, c, a, sz = 1.4) => bubble(x, s, FX.q, headP(c, 1.2), a, sz);
  const faceShot = (x, c, dist, ang = 0, up = 0.05, fov = 42, o = {}) => shot(x, headP(c, o.dy ?? -0.3), front(c, ang, up), dist, fov, o);
  const need = (x, p, name, o = {}) => { (x.need ||= []).push({ p, name, ...o }); };
  const needH = (x, c, o = {}) => need(x, () => headP(c, -0.25), c.name, { own: c.root, ...o });
  const needP = (x, obj, name, dy = 0, o = {}) => need(x, () => { obj.updateMatrixWorld(true); return obj.getWorldPosition(V(0, 0, 0)).add(V(0, dy, 0)); }, name, { noOcc: true, ...o });
  const needV = (x, v, name, o = {}) => need(x, () => v.clone(), name, { noOcc: true, ...o });
  // ---- THE STUCK PAIR: HIS LEFT hand <-> HER RIGHT hand. Her right side (world) = where HE stands.
  const rightV = ry => V(-Math.cos(ry), 0, Math.sin(ry));
  const pair = (x, s, cx, cz, ry, gap = 3.2, ryN = ry, ryB = ry) => { const r = rightV(ry); put(x, s, BIA, cx - r.x * gap / 2, cz - r.z * gap / 2, ryB); put(x, s, N, cx + r.x * gap / 2, cz + r.z * gap / 2, ryN); };
  const linkP = (fw = 0.5, y = 2.45) => { const a = N.root.position, b = BIA.root.position; const m = a.clone().lerp(b, 0.5); const ry = (N.root.rotation.y + BIA.root.rotation.y) / 2; return m.add(V(Math.sin(ry), 0, Math.cos(ry)).multiplyScalar(fw)).setY(y); };
  const linkReg = () => { N.link = { bia: [4, 6, 8] }; BIA.link = { narrador: [3, 5, 7] }; };
  // hands meet at p: both forearms reach (elbows out), pink glow pulses on the joined hands
  const LINK = (x, s, p, o = {}) => { handTo(N, 'L', p.clone().add(V(0, 0, 0)), 1, { out: o.outN ?? 1.0, back: o.back ?? -0.2 }); handTo(BIA, 'R', p, 1, { out: o.outB ?? 1.0, back: o.back ?? -0.2 }); linkReg(); if ((o.glow ?? 0.45) > 0) glowAt(x, s, p, (o.glow ?? 0.45) * (0.8 + 0.2 * Math.sin(x.t * 6)), o.gs ?? 1.5, '#ff6aa8'); return p; };
  // the "stick" moment at time a: pink ring + sparks + small flash + hearts burst
  const stickFx = (x, s, p, a, face = V(0, 0, 1), big = 1) => { const k = seg(x.L, a, a + 0.6); if (x.L >= a && k < 1) { ringAt(x, s, P.ring, p, k, 2.6 * big, face, 0.9); P.ring.material.color.set('#ff7ab8'); sparks(x, s, p.clone().add(V(0, -0.6, 0)), { r: 1.0 * big, size: 0.22, col: '#ff9ad0', amt: Math.sin(Math.PI * k), up: 2.0, speed: 0.9 }); } flash(x, a, 0.05 * big, 0.2); };
  const ringAt = (x, s, r, p, k, rmax, face = V(0, 0, 1), op = 1) => { s.add(r); r.position.copy(p); r.lookAt(p.clone().add(face)); r.scale.setScalar(Math.max(0.01, 0.3 + rmax * eo(k))); r.material.opacity = op * (1 - k) * (k > 0 ? 1 : 0); r.visible = k > 0 && k < 1; };
  // weekday insert: the big classroom-style calendar flipping to the day (front -> back), push-in
  const dayCard = (x, s, pos, ry, fr, bk, a = 0.1) => { const cal = P.bigCal; s.add(cal); cal.position.copy(pos); cal.rotation.y = ry; const k = eio(seg(x.L, a, a + 0.35)); cal.set(fr, bk, k); const f = V(Math.sin(ry), 0, Math.cos(ry));
    camPath(x, pos.clone().add(f.clone().multiplyScalar(13.5)).add(V(0.6, -0.4, 0)), pos.clone().add(f.clone().multiplyScalar(10.2)).add(V(-0.3, -0.2, 0)), pos.clone().add(V(0, -0.3, 0)), pos.clone(), 40, { punch: a + 0.3, pk: 0.1 }); x.noBg = true; needV(x, pos.clone(), 'calendario'); return cal; };
  const DAY = (d, col) => ({ top: 'SEMANA', big: d, size: 110, band: col || '#e8283a' });
  // seated at the classroom pair desk (CL.pair): Bia left seat (x-1.65), HIM right seat (x+1.65), facing -z. Hands meet over the desk middle
  const atDesk = (x, w = 1) => { const s = CLS; const d = CL.pair; put(x, s, BIA, d.x - 1.65, d.z + 1.85, Math.PI); put(x, s, N, d.x + 1.65, d.z + 1.85, Math.PI); for (const c of [BIA, N]) { sit15(c, SC.seat, w); c.allowObst = new Set(['cadeira', 'carteira']); } return s; };
  const lapOne = (c, side, w = 1, f = 0.62) => { c.root.updateMatrixWorld(true); const Lg = side === 'R' ? c.legR : c.legL; const a = Lg.piv.getWorldPosition(V(0, 0, 0)), k = Lg.knee.getWorldPosition(V(0, 0, 0)); handTo(c, side, a.lerp(k, f).add(V(0, 0.42 * c.root.scale.y, 0)), w); };
  // generic classmates seated (row/seat index from CLS.userData.seats); the pair's desk is seats 2,3
  const seated = (x, c, i, w = 1) => { const st = CLS.userData.seats[i]; put(x, CLS, c, st.x, st.z, Math.PI); sit15(c, SC.seat, w); c.allowObst = new Set(['cadeira', 'carteira']); lap(c, w); return c; };
  const roomLights = s => { };
  // any other stuck couple: a's hand sideA <-> b's hand sideB at p (parts allowed: forearm + hand of those sides)
  const IDX = { R: [3, 5, 7], L: [4, 6, 8] };
  const LINK2 = (x, s, a, sa, b, sb, p, o = {}) => { handTo(a, sa, p, 1, { out: o.out ?? 1.0, back: -0.2 }); handTo(b, sb, p, 1, { out: o.out ?? 1.0, back: -0.2 }); a.link = { [b.name]: IDX[sa] }; b.link = { [a.name]: IDX[sb] }; if ((o.glow ?? 0.4) > 0) { const g = FX.glow2; s.add(g); g.position.copy(p); g.scale.setScalar(o.gs ?? 1.4); g.material.opacity = (o.glow ?? 0.4) * (0.8 + 0.2 * Math.sin(x.t * 6)); } return p; };
  // camera on the pair: target = midpoint of the two heads, dir = Bia's facing rotated by ang
  const pairShot = (x, dist, ang = 0, up = 0.06, fov = 46, o = {}) => { const m = headP(N, o.dy ?? -0.4).lerp(headP(BIA, o.dy ?? -0.4), o.w ?? 0.5); shot(x, m, front(BIA, ang, up), dist, fov, o); };
  // hands rest on the classroom desk, joined in the middle (between the two seats)
  const deskLink = (x, s, o = {}) => LINK(x, s, V(CL.pair.x + (o.dx || 0), SC.table + 0.32 + (o.dy || 0), CL.pair.z + 0.75 + (o.dz || 0)), { outN: 1.4, outB: 1.4, back: 0.1, glow: o.glow, gs: o.gs });
  const board = (lines, k = 1) => CLS.userData.board.set(lines, k);
  // day insert on the classroom wall calendar (scale 0.62): flip front->back at a
  const calDay = (x, fr, bk, a = 0.1) => { const s = CLS; const cal = s.userData.cal; const k = eio(seg(x.L, a, a + 0.35)); cal.set(fr, bk, k); cal.updateMatrixWorld(true); const c = cal.localToWorld(V(0, -0.3, 0.3)); const f = V(-1, 0, 0);
    camPath(x, c.clone().add(f.clone().multiplyScalar(10.2)).add(V(0, -0.3, 0.5)), c.clone().add(f.clone().multiplyScalar(7.8)).add(V(0, -0.1, -0.2)), c.clone().add(V(0, -0.15, 0)), c.clone(), 40, { punch: a + 0.3, pk: 0.1 }); x.noBg = true; needV(x, c, 'calendario'); return s; };
  // ======================= PART 1 (0 – 27.2 s) =======================
  // 0.00 "Nesta escola," — HIM walks toward us across the pátio, the school (heart banner) behind; he stops and opens his arms
  at(0.0, 'abertura', x => { const s = YRD; const T_ = x.t; put(x, s, N, 0.4, 1.0, 0); walkPath(N, x.L, 0, 0.62, [0.4, 1.0], [0.2, 3.6]); alive(N, T_); const g = gestW(x.L, 0.5, 9, 0.35); pose15(N, 'armsOpen', g, T_); N.setFace(g > 0.3 ? { eyes: 'happy', mouth: 'grin' } : { eyes: 'normal', mouth: 'smile' });
    const k1 = put(x, s, K1, -9, -6, 0.6); walkPath(k1, x.L, 0, 1.1, [-9, -6], [-6.5, -3.6]); const k2 = put(x, s, K4, 10, -4, -0.5); walkPath(k2, x.L, 0, 1.1, [10, -4], [8, -1.5]); k1.noFrame = k2.noFrame = true;
    camPath(x, V(1.6, 3.0, 13.4), V(1.0, 3.6, 11.6), V(0.2, 4.4, 0), V(0.2, 4.6, 2), 50); needH(x, N); return s; });
  // 1.03 "quando duas pessoas se apaixonam," — corridor: a girl and a boy see each other, blush, hearts float between them
  at(1.03, 'apaixonam', x => { const s = HAL; const T_ = x.t; put(x, s, K6, -2.0, -6, 0.75); put(x, s, K2, 2.0, -6, -0.75); for (const c of [K6, K2]) { alive(c, T_ + (c === K2 ? 1 : 0)); c.setFace({ eyes: 'happy', mouth: 'smile', blush: seg(x.L, 0.3, 1.0) }); c.head.rotation.z += (c === K2 ? -1 : 1) * 0.1 * sm(seg(x.L, 0.2, 0.8)); }
    pose15(K6, 'heart', gestW(x.L, 0.55, 9, 0.35), T_, { mirror: false }); hearts(x, s, V(0, 4.0, -5.6), sm(seg(x.L, 0.2, 0.6)), 1.0); camPath(x, V(0.4, 4.6, 4.6), V(0.2, 4.5, 3.4), V(0, 4.0, -6), V(0, 4.0, -6), 50); needH(x, K6); needH(x, K2); return s; });
  // 2.76 "as mãos delas grudam." — close on their inner hands moving to each other: SNAP on "grudam" (pink ring + sparks)
  at(2.76, 'grudam', x => { const s = HAL; const T_ = x.t; put(x, s, K6, -2.2, -6, 0.75); put(x, s, K2, 2.2, -6, -0.75); for (const c of [K6, K2]) { alive(c, T_); c.setFace({ eyes: x.L > 0.85 ? 'shock' : 'happy', mouth: x.L > 0.85 ? 'o' : 'smile', blush: 1 }); }
    const mp = V(0, 3.0, -5.0); const k = sm(seg(x.L, 0.05, 0.82)); K6.root.updateMatrixWorld(true); K2.root.updateMatrixWorld(true); const a0 = K6.torso.localToWorld(V(1.2, 0.9, 0.6)), b0 = K2.torso.localToWorld(V(-1.2, 0.9, 0.6));
    if (k < 1) { handTo(K6, 'L', a0.clone().lerp(mp.clone().add(V(-0.12, 0, 0)), k), 1, { out: 1.0 }); handTo(K2, 'R', b0.clone().lerp(mp.clone().add(V(0.12, 0, 0)), k), 1, { out: 1.0 }); } else LINK2(x, s, K6, 'L', K2, 'R', mp, { glow: 0.5 });
    K6.link = { k2: IDX.L }; K2.link = { k6: IDX.R }; stickFx(x, s, mp, 0.82, V(0, 0.2, 1)); startle(K6, x.L, 0.86, 0.6); startle(K2, x.L, 0.86, 0.6);
    camPath(x, V(0.8, 3.6, 4.4), V(0.4, 3.7, 3.0), mp.clone().add(V(0, 0.7, 0)), mp.clone().add(V(0, 0.8, 0)), 52); x.focus = 6; needV(x, mp, 'maos'); return s; });
  // 4.22 "Hoje, no meio da aula," — classroom from the front corner: the teacher writes on the board, the class (with HIM and Bia) bored
  at(4.22, 'aula', x => { const s = CLS; const T_ = x.t; board(['AULA DE CIÊNCIAS', 'O CORAÇÃO'], seg(x.L, 0, 1.5)); put(x, s, PROF, -3.4, -9.6, 0.4); alive(PROF, T_); handTo(PROF, 'R', V(-2.0, 7.6 - 0.4 * Math.sin(T_ * 3), -11.2), 1, { out: 1.2 }); PROF.head.rotation.y -= 0.35;
    atDesk(x); for (const c of [BIA, N]) { alive(c, T_ + (c === N ? 2 : 0)); lap(c); } BIA.setFace({ eyes: 'tired', mouth: 'flat' }); N.setFace({ eyes: 'tired', mouth: 'flat' }); N.head.rotation.z += 0.12;
    [K1, K2, K3, K4].forEach((c, i) => { seated(x, c, [0, 1, 4, 5][i]); alive(c, T_ + i); c.noFrame = true; });
    PROF.noFrame = true; camPath(x, V(4.6, 6.6, -10.0), V(5.4, 6.0, -9.0), V(7.2, 3.4, 4.0), V(7.4, 3.6, 3.4), 54); needH(x, N); needH(x, BIA); return s; });
  // 5.95 "a minha mão grudou" — at the desk their hands rest near each other; on "grudou" they SNAP together (pink pop), he jumps
  at(5.95, 'grudou', x => { const s = atDesk(x); const T_ = x.t; for (const c of [BIA, N]) alive(c, T_); lapOne(BIA, 'L'); lapOne(N, 'R');
    const mp = V(CL.pair.x, SC.table + 0.32, CL.pair.z + 0.75); const k = eio(seg(x.L, 0.42, 0.56)); const a0 = mp.clone().add(V(-0.75, 0, 0.1)), b0 = mp.clone().add(V(0.75, 0, 0.1));
    if (k < 1) { handTo(BIA, 'R', a0.lerp(mp, k), 1, { out: 1.4, back: 0.1 }); handTo(N, 'L', b0.lerp(mp, k), 1, { out: 1.4, back: 0.1 }); linkReg(); } else deskLink(x, s, { glow: 0.55 });
    stickFx(x, s, mp, 0.56, V(0, 1, -0.4)); startle(N, x.L, 0.6, 0.8); N.setFace(x.L > 0.6 ? { eyes: 'shock', mouth: 'o' } : { eyes: 'tired', mouth: 'flat' }); BIA.setFace(x.L > 0.62 ? { eyes: 'wide', mouth: 'o' } : { eyes: 'tired', mouth: 'flat' }); if (x.L > 0.6) { lookTo(N, mp, sm(seg(x.L, 0.6, 1.0))); }
    pairShot(x, 9.6, 0, 0.2, 50, { push: 0.1, punch: 0.56, pk: 0.1, dy: -1.0 }); needV(x, mp, 'maos'); needH(x, N); needH(x, BIA); return s; });
  // 7.00 "na da Bia," — close on BIA: she looks down at the hands, then snaps her head up in shock
  at(7.00, 'bia', x => { const s = atDesk(x); const T_ = x.t; for (const c of [BIA, N]) alive(c, T_); lapOne(BIA, 'L'); lapOne(N, 'R'); deskLink(x, s); const up = sm(seg(x.L, 0.3, 0.6)); BIA.head.rotation.x += 0.45 * (1 - up); BIA.setFace(up > 0.5 ? { eyes: 'shock', mouth: 'smallo', blush: 0.3 } : { eyes: 'wide', mouth: 'flat' });
    N.noFrame = true; faceShot(x, BIA, 5.6, -0.3, 0.02, 40, { push: 0.16, orb: -0.06 }); needH(x, BIA); return s; });
  // 7.82 "a garota que mais me odeia no mundo." — she turns to HIM furious (steam), shakes her free fist; punch-in on "odeia"
  at(7.82, 'odeia', x => { const s = atDesk(x); const T_ = x.t; for (const c of [BIA, N]) alive(c, T_); lapOne(N, 'R'); deskLink(x, s); lookTo(BIA, headP(N), sm(seg(x.L, 0.0, 0.45)) * 0.9); BIA.setFace({ eyes: 'angry', mouth: x.L > 1.1 ? 'scream' : 'frown', browW: 1, blush: 0.4 });
    const g = gestW(x.L, 0.95, 9, 0.3); handTo(BIA, 'L', BIA.torso.localToWorld(V(1.2, 1.6 + 0.12 * Math.sin(T_ * 18) * g, 1.2)), g, { out: 1.3 }); if (g <= 0) lapOne(BIA, 'L'); BIA.torso.rotation.z += 0.03 * Math.sin(T_ * 20) * g;
    steam(x, s, headP(BIA, 1.0), seg(x.L, 1.0, 1.3), 0.6); N.setFace({ eyes: 'wide', mouth: 'grimace', sweat: 1 }); lookTo(N, headP(BIA), 0.5);
    N.noFrame = true; faceShot(x, BIA, 6.2, -0.75, 0.04, 42, { push: 0.12, orb: 0.05, punch: 1.14, pk: 0.22 }); needH(x, BIA); return s; });
  // 9.55 "no mundo." — HIM nervous grin to camera, sweat, her angry face at the edge
  at(9.55, 'mundo', x => { const s = atDesk(x); const T_ = x.t; for (const c of [BIA, N]) alive(c, T_); lapOne(N, 'R'); lapOne(BIA, 'L'); deskLink(x, s); lookTo(BIA, headP(N), 0.9); BIA.setFace({ eyes: 'angry', mouth: 'frown', browW: 1 }); N.setFace({ eyes: 'normal', mouth: 'grimace', sweat: 1 }); lookTo(N, camera.position, 0.7); N.head.rotation.z -= 0.1;
    BIA.noFrame = true; faceShot(x, N, 6.4, -0.35, 0.04, 44, { push: 0.14, orb: 0.06, dy: -0.45 }); needH(x, N); return s; });
  // 10.25 "Aqui, todo mundo morre de medo disso." — corridor: kids hide their hands behind their backs, terrified; one runs past; punch on "medo"
  at(10.25, 'medo', x => { const s = HAL; const T_ = x.t; const L3 = [[K3, -2.6, -2, 0.25], [K5, 1.5, -6.5, -0.3], [K1, -3.4, -11.5, 0.35]]; for (const [c, px, pz, ry] of L3) { put(x, s, c, px, pz, ry); alive(c, T_ + px); pose15(c, 'behind', 1, T_); c.setFace({ eyes: x.L > 1.6 ? 'circle' : 'wide', mouth: x.L > 1.6 ? 'wavy' : 'o', sweat: 1 }); c.torso.rotation.z += 0.02 * Math.sin(T_ * 30); }
    K5.noFrame = K1.noFrame = true; const r = put(x, s, K4, 5.5, -16, 0); walkPath(r, x.L, 0.2, 2.6, [5.4, -18], [5.4, 4], { run: 1, stride: 2.8 }); r.setFace({ eyes: 'circle', mouth: 'scream' }); r.noFrame = true; pose15(r, 'handsHead', 0.8, T_);
    faceShot(x, K3, 7.8, 0.2, 0.04, 46, { push: 0.12, orb: 0.05, punch: 1.84, pk: 0.25 }); needH(x, K3); return s; });
  // 12.94 "O professor de educação física" — on the court the PE teacher blows his whistle (cheeks puffed), low angle
  at(12.94, 'pef', x => { const s = YRD; const T_ = x.t; put(x, s, PEF, 2, 6, -0.2); alive(PEF, T_); const g = gestW(x.L, 0.2, 9, 0.3); PEF.whistle.visible = false; PEF.whistleM.visible = true; PEF.setFace({ eyes: g > 0.5 ? 'squeeze' : 'normal', mouth: 'smallo', browW: 0.6 }); handTo(PEF, 'R', PEF.torso.localToWorld(V(-2.0, 2.5, 1.0)), g, { out: 1.4 }); PEF.head.rotation.x -= 0.05 * Math.sin(T_ * 12) * g; const ks = [K2, K4]; ks.forEach((c, i) => { put(x, s, c, -6 + i * 10, -4, 0); walkPath(c, x.L, 0, 1.5, [-7 + i * 11, -6], [-4 + i * 11, -1], { run: 1, stride: 2.6 }); c.noFrame = true; });
    faceShot(x, PEF, 8.4, 0.25, -0.12, 48, { push: 0.12, orb: 0.06, dy: -0.6 }); needH(x, PEF); return s; });
  // 14.42 "está grudado na merendeira" — pull-out: his hand is stuck to the LUNCH LADY's (ladle in her other hand); she waves it, he shrugs
  at(14.42, 'merendeira', x => { const s = YRD; const T_ = x.t; put(x, s, MER, 3.6, 6, -0.25); const r = rightV(-0.25); put(x, s, PEF, 3.6 + r.x * 3.4, 6 + r.z * 3.4, -0.25); alive(PEF, T_); alive(MER, T_ + 1);
    const mp = PEF.root.position.clone().lerp(MER.root.position, 0.5).add(V(0, 2.7, 0)).add(front(MER, 0, 0).multiplyScalar(0.55)); LINK2(x, s, PEF, 'L', MER, 'R', mp); const ld = P.ladle; s.add(ld); handTo(MER, 'L', MER.torso.localToWorld(V(1.1, 2.0 + 0.2 * Math.sin(T_ * 6), 1.0)), 1, { out: 1.3 }); carry(ld, MER, 'L', V(0, 0.1, 0)); ld.rotation.z = 0.3 * Math.sin(T_ * 6);
    pose15(PEF, 'shrug', gestW(x.L, 0.6, 9, 0.35), T_, { mirror: true }); PEF.setFace({ eyes: 'happy', mouth: 'smile' }); MER.setFace({ eyes: 'happy', mouth: 'grin' });
    camPath(x, V(1.6, 4.6, 15.2), V(1.2, 4.9, 19.4), V(1.9, 3.9, 6), V(1.9, 4.0, 6), 46); needH(x, PEF); needH(x, MER); needV(x, mp, 'maos'); return s; });
  // 15.88 "há onze anos." — cafeteria counter: a cake with "11" candles; behind it the two raise their joined hands and cheer
  at(15.88, 'onze', x => { const s = CAF; const T_ = x.t; const cz = -4.6; put(x, s, MER, 3.7, cz, 0); put(x, s, PEF, 0.3, cz, 0); alive(PEF, T_); alive(MER, T_ + 1); const up = springE(seg(x.L, 0.25, 0.7)); const mp = V(2.0, mix(3.4, 6.4, up), cz + 0.7); LINK2(x, s, PEF, 'L', MER, 'R', mp, { glow: 0.5 });
    handTo(PEF, 'R', PEF.torso.localToWorld(V(-1.8, 2.8, 0.5)), gestW(x.L, 0.3, 9, 0.35), { out: 1.4 }); pose15(MER, 'cheer', 0, T_); handTo(MER, 'L', MER.torso.localToWorld(V(1.3, 2.9, 0.4)), gestW(x.L, 0.35, 9, 0.35), { out: 1.2 }); PEF.setFace({ eyes: 'happy', mouth: 'laugh' }); MER.setFace({ eyes: 'happy', mouth: 'mega', grin: 1 }); 
    const ck = P.cake11; s.add(ck); ck.position.set(2.0, SC.table, -1.0); ck.tick(T_); confetti(x, s, V(2, 2.4, -2), 0.8, 5, 8);
    camPath(x, V(2.6, 5.0, 8.6), V(2.2, 4.9, 6.8), V(2.0, 4.2, -2.6), V(2.0, 4.4, -2.8), 44); needP(x, ck, 'bolo', 2.0); needH(x, PEF); needH(x, MER); return s; });
  // 17.08 "Eles dão aula" — court: the two jog side by side (joined), he whistles; kids jog behind
  at(17.08, 'daoaula', x => { const s = YRD; const T_ = x.t; const z0 = mix(-1, 6, x.u); const ry = 0; const r = rightV(ry); const cx = mix(-6, 2, x.u); put(x, s, MER, cx, 4, ry); put(x, s, PEF, cx + r.x * 3.4, 4, ry);
    for (const c of [PEF, MER]) { walkPath(c, x.L, 0, x.d + 0.5, [c.root.position.x, 2], [c.root.position.x + 0.6, 7.5], { run: 0.6, stride: 2.4, linear: true }); c.root.rotation.y = 0; }
    const mp = PEF.root.position.clone().lerp(MER.root.position, 0.5).add(V(0, 2.7, 0.5)); LINK2(x, s, PEF, 'L', MER, 'R', mp); PEF.whistle.visible = false; PEF.whistleM.visible = true; PEF.setFace({ eyes: 'squeeze', mouth: 'smallo' }); handTo(PEF, 'R', PEF.torso.localToWorld(V(-1.9, 2.4, 1.1)), 1, { out: 1.4 }); MER.setFace({ eyes: 'happy', mouth: 'open' });
    [K3, K5, K6].forEach((c, i) => { put(x, s, c, -9 + i * 5, -4, 0); walkPath(c, x.L, 0, x.d + 0.5, [-14 + i * 5.5, -6], [-13 + i * 5.5, 4], { run: 1, stride: 2.4, linear: true }); c.noFrame = true; c.setFace({ eyes: 'happy', mouth: 'open' }); });
    const c0 = PEF.root.position.clone().lerp(MER.root.position, 0.5); camAt(x, c0.clone().add(V(1.5, 4.6, 12.5)), c0.clone().add(V(0, 4.0, 0)), 48); needH(x, PEF); needH(x, MER); return s; });
  // 17.86 "e servem o almoço juntos." — counter: she ladles food onto a kid's tray, he slides the tray with his free hand
  at(17.86, 'almoco', x => { const s = CAF; const T_ = x.t; const cz = CF.cookZ; put(x, s, MER, -1.0, cz, 0); put(x, s, PEF, -4.4, cz, 0); alive(PEF, T_); alive(MER, T_ + 1); PEF.allowObst = MER.allowObst = new Set(['balcão']); LINK2(x, s, PEF, 'L', MER, 'R', V(-2.7, 3.9, cz + 0.85));
    const ld = P.ladle; s.add(ld); const sc = Math.sin(T_ * 5); handTo(MER, 'L', V(0.2, 4.6 + 0.35 * sc, -9.8), 1, { out: 1.3 }); carry(ld, MER, 'L', V(0, 0, 0)); ld.rotation.x = 0.4 + 0.3 * sc;
    const tr = P.trays[0]; s.add(tr); const tx = mix(-5.8, -2.0, eio(seg(x.L, 0.1, 1.2))); tr.position.set(tx, 3.24, -9.6); handTo(PEF, 'R', V(tx - 0.6, 3.6, -9.9), 1, { out: 1.2 });
    PEF.setFace({ eyes: 'happy', mouth: 'grin' }); MER.setFace({ eyes: 'happy', mouth: 'smile' }); const k = put(x, s, K2, 1.8, -7.4, Math.PI); alive(K2, T_); K2.setFace({ eyes: 'happy', mouth: 'open' }); K2.noFrame = true;
    camPath(x, V(-7.8, 5.4, -2.6), V(-7.0, 5.2, -3.8), V(-3.2, 4.6, -11), V(-3.3, 4.4, -11), 48); needH(x, PEF); needH(x, MER); return s; });
  // 19.60 "O casal do nono ano" — pátio near the gate: the 9th-grade couple, hands stuck, happy, hearts
  const casal = (x, s, ry = 0.1) => { put(x, s, NB, -1.0, 22, ry); const r = rightV(ry); put(x, s, NA, -1.0 + r.x * 3.4, 22 + r.z * 3.4, ry); alive(NA, x.t); alive(NB, x.t + 1); };
  at(19.60, 'casal', x => { const s = YRD; const T_ = x.t; casal(x, s); const mp = NA.root.position.clone().lerp(NB.root.position, 0.5).add(V(0, 2.6, 0.55)); LINK2(x, s, NA, 'L', NB, 'R', mp); lookTo(NA, headP(NB), 0.6); lookTo(NB, headP(NA), 0.6); NA.setFace({ eyes: 'happy', mouth: 'smile', blush: 0.6 }); NB.setFace({ eyes: 'happy', mouth: 'smile', blush: 0.7 });
    hearts(x, s, mp.clone().add(V(0, 1.6, 0)), 0.9, 1.0); const m = headP(NA, -0.4).lerp(headP(NB, -0.4), 0.5); shot(x, m, front(NB, 0.15, 0.06), 11.4, 46, { push: 0.12, orb: 0.05 }); needH(x, NA); needH(x, NB); return s; });
  // 20.78 "terminou," — they turn their backs on each other (heads away, angry), pulling apart; the joined hands stretch
  at(20.78, 'terminou', x => { const s = YRD; const T_ = x.t; casal(x, s); const k = springE(seg(x.L, 0.04, 0.4)); NA.root.rotation.y -= 0.4 * k; NB.root.rotation.y += 0.4 * k; NA.torso.rotation.z -= 0.12 * k; NB.torso.rotation.z += 0.12 * k; NA.root.updateMatrixWorld(true); NB.root.updateMatrixWorld(true);
    const mp = NA.root.position.clone().lerp(NB.root.position, 0.5).add(V(0, 2.4, 0)).add(V(Math.sin((NA.root.rotation.y + NB.root.rotation.y) / 2), 0, Math.cos((NA.root.rotation.y + NB.root.rotation.y) / 2)).multiplyScalar(1.1)); LINK2(x, s, NA, 'L', NB, 'R', mp, { glow: 0.3 }); NA.head.rotation.y -= 0.5 * k; NB.head.rotation.y += 0.5 * k; NA.setFace({ eyes: 'angry', mouth: 'frown', browW: 1 }); NB.setFace({ eyes: 'angry', mouth: 'frown', browW: 1 });
    const m = headP(NA, -0.4).lerp(headP(NB, -0.4), 0.5); shot(x, m, V(0.1, 0.06, 1), 11.0, 46, { push: 0.14, punch: 0.06, pk: 0.12 }); needH(x, NA); needH(x, NB); return s; });
  // 21.34 "e a escola teve que chamar os" — the FIRE TRUCK brakes at the school gate, lights flashing
  at(21.34, 'caminhao', x => { const s = YRD; const T_ = x.t; const tk = P.truck; s.add(tk); const k = eo(seg(x.L, 0, 1.2)); tk.position.set(mix(34, 2, k), 0, 39.5); tk.rotation.y = Math.PI; tk.lights(T_, 1); tk.rotation.z = -0.03 * Math.sin(Math.PI * seg(x.L, 1.0, 1.4));
    camPath(x, V(-12, 4.0, 49.5), V(-13, 4.4, 48.5), V(4, 3.6, 39.5), V(1, 3.8, 39.5), 50); x.noBg = false; if (x.L > 0.3) needP(x, tk, 'caminhao', 3); return s; });
  // 22.91 "bombeiros." — two firemen pull the couple apart (tug of war), sweat; the truck flashes behind the gate
  at(22.91, 'bombeiros', x => { const s = YRD; const T_ = x.t; const tk = P.truck; s.add(tk); tk.position.set(2, 0, 39.5); tk.rotation.y = Math.PI; tk.lights(T_, 1); casal(x, s, Math.PI + 0.1); NA.root.rotation.y -= 0.4; NB.root.rotation.y += 0.4; NA.root.updateMatrixWorld(true); NB.root.updateMatrixWorld(true);
    const pull = 0.12 + 0.06 * Math.sin(T_ * 9); NA.torso.rotation.z -= pull; NB.torso.rotation.z += pull; const mp = NA.root.position.clone().lerp(NB.root.position, 0.5).add(V(0, 2.4, 0)).add(V(Math.sin((NA.root.rotation.y + NB.root.rotation.y) / 2), 0, Math.cos((NA.root.rotation.y + NB.root.rotation.y) / 2)).multiplyScalar(1.1)); LINK2(x, s, NA, 'L', NB, 'R', mp, { glow: 0.5 });
    const fa = put(x, s, BOM, NA.root.position.x + 2.8, 20.6, Math.PI + 1.2); const fb = put(x, s, BOM2, NB.root.position.x - 2.8, 20.6, Math.PI - 1.2); for (const [f, c] of [[fa, NA], [fb, NB]]) { alive(f, T_); c.root.updateMatrixWorld(true); const sh = c.torso.localToWorld(V(0, 2.2, 0)); handTo(f, 'R', sh.clone().add(V(0, 0, 0.6)), 1, { out: 1.2 }); handTo(f, 'L', sh.clone().add(V(0, -0.5, 0.6)), 1, { out: 1.2 }); f.torso.rotation.x -= 0.2; f.setFace({ eyes: 'squeeze', mouth: 'grimace', sweat: 1 }); f.noCollide = new Set([c.name]); c.noCollide = new Set([f.name]); }
    NA.setFace({ eyes: 'squeeze', mouth: 'grimace' }); NB.setFace({ eyes: 'squeeze', mouth: 'wail' }); fa.noFrame = fb.noFrame = true;
    const m = headP(NA, -0.6).lerp(headP(NB, -0.6), 0.5); shot(x, m, V(0.05, 0.1, -1), 15.5, 54, { push: 0.1, orb: 0.04 }); needH(x, NA); needH(x, NB); return s; });
  // 23.64 "E no dia dos namorados," — the classroom wall calendar flips from 13 to 14 FEVEREIRO (hearts)
  at(23.64, 'namorados', x => calDay(x, { top: 'FEVEREIRO', big: '13', band: '#e8283a' }, { top: 'FEVEREIRO', big: '14', band: '#ff3a7a', sub: 'DIA DOS NAMORADOS', subCol: '#ff3a7a' }, 0.25));
  // 25.08 "a escola inteira vai de luva." — corridor: kids walk toward us waving big colorful GLOVES
  at(25.08, 'luva', x => { const s = HAL; const T_ = x.t; const P4 = [[-2.0, -2], [2.0, -3.2], [-2.6, -8.4], [2.6, -9.6]]; GLV.forEach((c, i) => { const [px, pz] = P4[i]; put(x, s, c, px, pz, 0); walkPath(c, x.L, 0, x.d + 0.4, [px, pz], [px, pz + 3.8], { linear: true }); c.setFace({ eyes: 'happy', mouth: 'grin' }); pose15(c, i % 2 ? 'wave' : 'waveR', gestW(x.L, 0.1 + i * 0.12, 9, 0.3), T_); if (i > 1) c.noFrame = true; });
    camPath(x, V(0.4, 4.6, 9.5), V(0.2, 4.5, 11.8), V(0, 3.9, -2), V(0, 3.9, 0.4), 48); needH(x, GLV[0]); needH(x, GLV[1]); return s; });
  // ======================= PART 2 (27.2 – 54.1 s) =======================
  // 27.22 "A Bia me odeia" — corridor: Bia walks by, nose up, arms crossed, eyes closed (hmpf)
  at(27.22, 'odeia2', x => { const s = HAL; const T_ = x.t; put(x, s, BIA, 1.0, -8, 0); walkPath(BIA, x.L, 0, x.d + 0.3, [1.4, -9], [0.8, -5.6], { linear: true }); pose15(BIA, 'crossArms', 1, T_); BIA.head.rotation.x -= 0.18; BIA.head.rotation.y += 0.25 * sm(seg(x.L, 0.2, 0.6)); BIA.setFace({ eyes: 'closed', mouth: 'smirk', browW: 0.6 });
    faceShot(x, BIA, 7.2, 0.25, 0.04, 44, { push: 0.12, orb: 0.06 }); needH(x, BIA); return s; });
  // 28.24 "desde o primeiro ano." — FLASHBACK (warm): board "1º ANO"; little Bia sticks her tongue out at HIM, he droops
  at(28.24, 'primeiro', x => { const s = CLS; const T_ = x.t; flashback(); board(['1º ANO', 'BEM-VINDOS!'], 1); put(x, s, BIA, -2.0, -6.4, 1.25); put(x, s, N, 1.4, -6.0, -1.25); alive(BIA, T_); alive(N, T_ + 1); const g = gestW(x.L, 0.2, 9, 0.3);
    BIA.setFace(g > 0.4 ? { eyes: 'smug', mouth: 'tongue' } : { eyes: 'normal', mouth: 'smirk' }); BIA.head.rotation.z += 0.18 * g; BIA.torso.rotation.x += 0.12 * g; pose15(BIA, 'hips', g, T_); BIA.setFace(g > 0.4 ? { eyes: 'smug', mouth: 'tongue' } : { eyes: 'normal', mouth: 'smirk' });
    pose15(N, 'sad', sm(seg(x.L, 0.45, 0.9)), T_); N.setFace(x.L > 0.5 ? { eyes: 'sad', mouth: 'frown' } : { eyes: 'normal', mouth: 'smile' });
    const m = headP(N, -0.4).lerp(headP(BIA, -0.4), 0.5); shot(x, m, V(0.2, 0.06, 1), 11.6, 48, { push: 0.12, orb: 0.06 }); needH(x, N); needH(x, BIA); return s; });
  // 29.40 "Todo dia ela diz" — corridor: HIM at his locker; Bia walks by and points at him, talking
  at(29.40, 'tododia', x => { const s = HAL; const T_ = x.t; put(x, s, N, -3.4, -5.0, 1.15); alive(N, T_); N.setFace({ eyes: 'tired', mouth: 'flat' }); lookTo(N, headP(BIA), 0.7);
    put(x, s, BIA, 2.6, -10, -0.4); walkPath(BIA, x.L, 0, 0.9, [2.6, -10], [1.0, -6.0]); BIA.root.rotation.y = mix(-0.4, -1.75, sm(seg(x.L, 0.75, 1.2))); alive(BIA, T_); pose15(BIA, 'pointAt', gestW(x.L, 0.95, 9, 0.3), T_); talk(BIA, T_, seg(x.L, 0.9, 1.0)); BIA.setFace({ eyes: 'angry', browW: 0.6 });
    const m = V(-1.2, 4.2, -5.4); camPath(x, V(1.4, 4.8, 6.4), V(0.9, 4.6, 4.6), m, m.clone().add(V(0, 0, 0.2)), 52); needH(x, N); if (x.L > 0.5) needH(x, BIA); else BIA.noFrame = true; return s; });
  // 31.08 "que eu sou o garoto mais chato do mundo." — over HIS shoulder: Bia yells right at him, fist up; punch-in on "chato"
  at(31.08, 'chato', x => { const s = HAL; const T_ = x.t; put(x, s, BIA, 0.6, -4.2, 0.15); alive(BIA, T_); const g = gestW(x.L, 0.25, 9, 0.3);
    pose15(BIA, 'fistUp', g, T_); BIA.setFace(x.L > 0.62 ? { eyes: 'angry', mouth: 'scream', browW: 1 } : { eyes: 'angry', mouth: 'frown', browW: 1 }); talk(BIA, T_, 0.5); BIA.torso.rotation.x += 0.1 * g;
    camPath(x, V(1.6, 5.0, 3.4), V(1.2, 5.0, 2.0), headP(BIA, -0.4), headP(BIA, -0.3), 44, { punch: 0.65, pk: 0.25 }); needH(x, BIA); return s; });
  // 32.60 "E agora, a mão dela estava grudada na minha." — classroom: close on the glowing joined hands, tilt up to both faces staring at each other
  at(32.60, 'agora', x => { const s = atDesk(x); const T_ = x.t; for (const c of [BIA, N]) alive(c, T_); lapOne(BIA, 'L'); lapOne(N, 'R'); const mp = deskLink(x, s, { glow: 0.6 }); const k = sm(seg(x.L, 0.6, 2.2));
    lookTo(N, headP(BIA), 0.6 * sm(seg(x.L, 1.2, 1.7))); lookTo(BIA, headP(N), 0.6 * sm(seg(x.L, 1.3, 1.8))); if (x.L < 1.5) N.noFrame = BIA.noFrame = true; N.setFace(x.L > 1.6 ? { eyes: 'shock', mouth: 'o' } : { eyes: 'wide', mouth: 'flat' }); BIA.setFace(x.L > 1.7 ? { eyes: 'shock', mouth: 'smallo', blush: 0.4 } : { eyes: 'wide', mouth: 'flat' });
    const top = headP(N, -0.5).lerp(headP(BIA, -0.5), 0.5); camPath(x, mp.clone().add(V(0.3, 1.8, -4.6)), top.clone().add(V(0.4, 0.4, -9.2)), mp.clone(), top.clone().add(V(0, -0.5, 0)), 46); x.focus = mix(3.4, 9, k); needV(x, mp, 'maos'); return s; });
  // 35.64 "A sala inteira gritou." — the whole class screams (hands on heads), the teacher drops the chalk; camera shake
  at(35.64, 'gritou', x => { const s = CLS; const T_ = x.t; board(['AULA DE CIÊNCIAS', 'O CORAÇÃO'], 1); atDesk(x); for (const c of [BIA, N]) alive(c, T_); lapOne(BIA, 'L'); lapOne(N, 'R'); deskLink(x, s, { glow: 0.6 }); N.setFace({ eyes: 'circle', mouth: 'scream' }); BIA.setFace({ eyes: 'circle', mouth: 'scream' });
    const g = springE(seg(x.L, 0.0, 0.35)); [K1, K2, K3, K4, K5, K6].forEach((c, i) => { seated(x, c, [0, 1, 4, 5, 6, 7][i]); pose15(c, 'scared', g, T_); c.setFace({ eyes: 'circle', mouth: 'scream' }); c.hip.position.y += 0.12 * Math.abs(Math.sin(T_ * 14 + i)) * g; c.noFrame = i < 4; });
    camPath(x, V(6.2, 8.6, -6.6), V(6.8, 8.0, -5.6), V(7.2, 3.6, 5.0), V(7.3, 3.7, 4.6), 60); shake(x, 0.05 * (1 - seg(x.L, 0.6, 1.4))); needH(x, N); needH(x, BIA); return s; });
  // 37.52 "Na segunda," — wall calendar flips to SEGUNDA
  at(37.52, 'segunda', x => calDay(x, DAY('DOMINGO', '#8a8a9a'), DAY('SEGUNDA', '#2a62d8'), 0.08));
  // lunch: across table 0 — HIM on the far bench facing +z, BIA on the near bench facing -z; joined hands over the table (+x side), free hands on the -x side
  const lunch = (x) => { const s = CAF; const t0 = CF.tables[0]; put(x, s, N, 2.4, t0.z - CF.benchOff, 0); put(x, s, BIA, 2.4, t0.z + CF.benchOff, Math.PI); for (const c of [N, BIA]) { sit15(c, SC.seat, 1); c.allowObst = new Set(['banco', 'mesa']); alive(c, x.t); } const mp = V(3.3, SC.table + 0.35, t0.z); LINK(x, s, mp, { outN: 1.3, outB: 1.3, back: 0.1, glow: 0.4 }); return { s, mp }; };
  // 38.45 "a gente almoçou com uma mão só," — each eats with the free hand (he takes a forkful, she waits, then it's her turn)
  at(38.45, 'almocou', x => { const { s, mp } = lunch(x); const T_ = x.t; const t0 = CF.tables[0]; const tr1 = P.trays[1], tr2 = P.trays[2]; s.add(tr1, tr2); tr1.position.set(1.4, SC.table, t0.z - 0.75); tr2.position.set(1.4, SC.table, t0.z + 0.75); tr2.rotation.y = Math.PI;
    const fk = P.fork; s.add(fk); const up = Math.max(0, Math.sin(seg(x.L, 0.2, 1.5) * Math.PI)); N.root.updateMatrixWorld(true); const hp = V(1.3, SC.table + 0.4, t0.z - 0.95).lerp(mouthP(N).add(V(0.15, -0.35, 0.55)), up); handTo(N, 'R', hp, 1, { out: 1.2 }); carry(fk, N, 'R', V(0, 0.15, 0)); fk.rotation.set(-0.9 - 0.4 * up, 0, 0.3);
    lapOne(BIA, 'L'); N.setFace(up > 0.6 ? { eyes: 'happy', mouth: 'o' } : { eyes: 'normal', mouth: 'smile' }); BIA.setFace({ eyes: 'tired', mouth: 'flat', browW: 0.4 }); BIA.head.rotation.z += 0.1;
    BIA.noFrame = true; camPath(x, V(5.6, 6.2, 4.6), V(5.0, 5.9, 3.6), headP(N, -0.6), headP(N, -0.5), 46); needH(x, N); return s; });
  // 40.27 "brigando pelo mesmo garfo." — tug of war over ONE fork with their free hands, angry faces, the trays shaking
  at(40.27, 'garfo', x => { const { s, mp } = lunch(x); const T_ = x.t; const t0 = CF.tables[0]; const tr1 = P.trays[1], tr2 = P.trays[2]; s.add(tr1, tr2); tr1.position.set(1.4, SC.table, t0.z - 0.75); tr2.position.set(1.4, SC.table, t0.z + 0.75); tr2.rotation.y = Math.PI;
    const tug = 0.25 * Math.sin(T_ * 9); const fz = t0.z + tug; handTo(N, 'R', V(0.9, SC.table + 1.0, fz - 0.62), 1, { out: 1.2 }); handTo(BIA, 'L', V(0.9, SC.table + 1.0, fz + 0.62), 1, { out: 1.2 }); N.torso.rotation.x -= 0.1 + 0.6 * tug; BIA.torso.rotation.x -= 0.1 - 0.6 * tug;
    const fk = P.fork; s.add(fk); fk.position.set(0.9, SC.table + 1.0, fz); fk.rotation.set(Math.PI / 2, 0, 0); N.setFace({ eyes: 'angry', mouth: 'grimace', browW: 1 }); BIA.setFace({ eyes: 'angry', mouth: 'grimace', browW: 1 }); N.noCollide = new Set(['bia']);
    const m = headP(N, -0.4).lerp(headP(BIA, -0.4), 0.5); N.noFrame = true; camPath(x, V(-0.4, 5.6, -7.6), V(0.0, 5.4, -6.6), V(1.6, 3.6, 0.6), V(1.7, 3.7, 0.6), 50, { punch: 1.0, pk: 0.15 }); needH(x, BIA); needP(x, fk, 'garfo'); return s; });
  // 41.97 "Na terça," — calendar flips to TERÇA
  at(41.97, 'terca', x => calDay(x, DAY('SEGUNDA', '#2a62d8'), DAY('TERÇA', '#e8743a'), 0.08));
  // 42.74 "ela me arrastou pra aula de balé." — corridor: Bia marches toward the BALÉ door dragging HIM (leaning back, heels sliding); the camera backs up in front of them
  at(42.74, 'arrastou', x => { const s = HAL; const T_ = x.t; const z = mix(4, 13, x.u); put(x, s, BIA, 1.6, z, 0); walkPath(BIA, x.L, 0, x.d + 0.3, [1.6, 3.2], [1.6, 14.2], { linear: true, stride: 2.2 }); const bz = BIA.root.position.z;
    put(x, s, N, 1.6 - 3.0, bz - 1.5, 0); N.torso.rotation.x -= 0.35; N.hip.position.y -= 0.12; for (const L of [N.legR, N.legL]) L.piv.rotation.x -= 0.35; N.legR.knee.rotation.x += 0.4; N.legL.knee.rotation.x += 0.4; N.root.position.y = 0; N.root.position.x += 0.04 * Math.sin(T_ * 18);
    const mp = N.root.position.clone().lerp(BIA.root.position, 0.5).add(V(0, 2.7, 0.2)); LINK(x, s, mp, { glow: 0.4 }); BIA.setFace({ eyes: 'happy', mouth: 'grin', browW: 0.5 }); N.setFace({ eyes: 'circle', mouth: 'wavy', sweat: 1 }); pose15(N, 'scared', 0, T_); handTo(N, 'R', N.torso.localToWorld(V(-1.6, 2.6, 0.6)), 1, { out: 1.4 });
    const c0 = N.root.position.clone().lerp(BIA.root.position, 0.5); camAt(x, c0.clone().add(V(-1.0, 4.6, 9.4)), c0.clone().add(V(0, 4.0, 0)), 50); needH(x, N); needH(x, BIA); return s; });
  // ballet: Bia at (1.05, 4), HIM at (-1.05, 4), facing +z; ballerinas at the barre behind
  const balPair = (x, gap = 2.1) => { const s = BAL; put(x, s, BIA, gap / 2, 4, 0); put(x, s, N, -gap / 2, 4, 0); alive(BIA, x.t); alive(N, x.t); return s; };
  const balBack = (x, s, list = [BL1, BL2, BL3]) => list.forEach((c, i) => { put(x, s, c, -7 + i * 7, -7.6, 0); alive(c, x.t + i); handTo(c, 'R', c.torso.localToWorld(V(-1.9, 3.1, 0.2)), 1); handTo(c, 'L', c.torso.localToWorld(V(1.9, 3.1, 0.2)), 1); c.setFace({ eyes: 'closed', mouth: 'smile' }); c.noFrame = true; c.root.position.y += 0.15 * Math.max(0, Math.sin(x.t * 3 + i)); });
  // 44.58 "Eu girei," — HE pirouettes under her raised hand (joined hands above his head); the ballerinas pose behind
  at(44.58, 'girei', x => { const s = balPair(x, 3.3); const T_ = x.t; balBack(x, s); const k = eio(seg(x.L, 0.05, 0.72)); N.root.rotation.y = k * Math.PI * 2; N.hip.position.y += 0.15 * Math.sin(Math.PI * k);
    const p = V(-0.4, 6.1, 4.2); LINK(x, s, p, { outN: 0.6, outB: 0.6, glow: 0.18, gs: 1.0 }); handTo(N, 'R', N.torso.localToWorld(V(-0.5, 0.9, 0.95)), 1, { out: 0.8 }); N.setFace({ eyes: 'happy', mouth: 'o' }); BIA.setFace({ eyes: 'happy', mouth: 'grin' }); BIA.head.rotation.y -= 0.3;
    camPath(x, V(0.6, 4.4, 13.8), V(0.2, 4.6, 12.4), V(0, 4.4, 3.5), V(0, 4.5, 3.6), 54); needH(x, BIA); need(x, () => headP(N, -0.25), 'narrador', { noOcc: true }); return s; });
  // 45.34 "tropecei" — HE trips forward (arms flailing), yanking her along
  at(45.34, 'tropecei', x => { const s = balPair(x, 3.2); const T_ = x.t; const k = eo(seg(x.L, 0, 0.6)); N.root.position.z += 0.9 * k; BIA.root.position.z += 0.5 * k; N.torso.rotation.x += 0.55 * k; N.head.rotation.x -= 0.25 * k; N.legR.piv.rotation.x -= 0.6 * k; N.legL.piv.rotation.x += 0.3 * k;
    BIA.torso.rotation.x += 0.2 * k; const mp = N.root.position.clone().lerp(BIA.root.position, 0.5).add(V(0, 2.5, 0.8)); LINK(x, s, mp, { glow: 0.4 }); handTo(N, 'R', N.torso.localToWorld(V(-1.8, 3.0 + 0.4 * Math.sin(T_ * 20), 0.4)), 1, { out: 1.4 }); N.setFace({ eyes: 'circle', mouth: 'scream' }); BIA.setFace({ eyes: 'shock', mouth: 'o' });
    const m = headP(N, -0.5).lerp(headP(BIA, -0.5), 0.5); shot(x, m, V(0.2, 0.05, 1), 9.6, 48, { push: 0.15 }); shake(x, 0.03); needH(x, N); needH(x, BIA); return s; });
  // 45.94 "e derrubei as bailarinas." — the three ballerinas topple: one sideways left, one plops on her bottom, one sideways right; dizzy sparkles
  at(45.94, 'derrubei', x => { const s = BAL; const T_ = x.t; const D3 = [[BL1, -3.0, 0.4, 0.25], [BL2, 0, 2.6, 0], [BL3, 3.0, 0.4, -0.25]]; D3.forEach(([c, px, pz, side], i) => { put(x, s, c, px, pz, -side * 0.6); const k = eo(seg(x.L, 0.05 + [1, 0, 2][i] * 0.12, 0.5 + [1, 0, 2][i] * 0.12));
      c.setFace(k > 0.2 ? { eyes: k > 0.9 ? 'roll' : 'circle', mouth: 'o' } : { eyes: 'closed', mouth: 'smile' }); sit15(c, mix(2.0, 0.55, k), k); c.root.position.y = 0; c.torso.rotation.x -= 0.25 * k; c.torso.rotation.z += side * k; c.head.rotation.z += side * 0.6 * k;
      if (k > 0.85) sparks(x, s, headP(c, 0.6), { r: 0.8, size: 0.2, col: '#ffe08a', amt: 0.9, up: 0.5, speed: 0.6 }); });
    pair(x, s, 0, -3.2, 0, 3.2); N.torso.rotation.x += 0.45; N.head.rotation.x -= 0.2; BIA.torso.rotation.x += 0.15; LINK(x, s, linkP(0.8, 2.4), { glow: 0.2, gs: 1.0 }); N.setFace({ eyes: 'squeeze', mouth: 'grimace', sweat: 1 }); BIA.setFace({ eyes: 'shock', mouth: 'o' });
    camPath(x, V(0.6, 4.6, 13.8), V(0.2, 4.4, 12.6), V(0, 2.6, 0.5), V(0, 2.5, 0.5), 66, { punch: 0.3, pk: 0.06 }); shake(x, 0.04 * (1 - seg(x.L, 0.4, 0.9))); needH(x, BL1); needH(x, BL2); needH(x, BL3); return s; });
  // 47.84 "Na quarta," — calendar flips to QUARTA
  at(47.84, 'quarta', x => calDay(x, DAY('TERÇA', '#e8743a'), DAY('QUARTA', '#3ab04a'), 0.08));
  // court: they face -x (toward the goal at x -12). Her right = -z -> HIM at z (bz - 3.0)
  const courtPair = (x, bx_, bz, gap = 3.0) => { const s = YRD; put(x, s, BIA, bx_, bz, -Math.PI / 2); put(x, s, N, bx_, bz - gap, -Math.PI / 2); return s; };
  // 48.62 "eu arrastei ela pro treino de futebol." — HE marches toward the goal, pulling her (she leans back, arms... dragged)
  at(48.62, 'arrastei', x => { const s = YRD; const T_ = x.t; const nx = mix(5, -0.5, x.u); put(x, s, N, nx, 3.2, -Math.PI / 2); walkPath(N, x.L, 0, x.d + 0.3, [5.6, 3.2], [-1.2, 3.2], { linear: true }); const px = N.root.position.x + 1.6; put(x, s, BIA, px, 6.2, -Math.PI / 2); BIA.torso.rotation.x -= 0.35; for (const L of [BIA.legR, BIA.legL]) { L.piv.rotation.x -= 0.35; L.knee.rotation.x += 0.4; } BIA.hip.position.y -= 0.12;
    const mp = N.root.position.clone().lerp(BIA.root.position, 0.5).add(V(-0.3, 2.6, 0)); LINK(x, s, mp, { glow: 0.4 }); N.setFace({ eyes: 'happy', mouth: 'grin', browW: 0.4 }); BIA.setFace({ eyes: 'angry', mouth: 'wavy', sweat: 1 }); handTo(BIA, 'L', BIA.torso.localToWorld(V(1.5, 2.6, 0.5)), 1, { out: 1.4 });
    const c0 = N.root.position.clone().lerp(BIA.root.position, 0.5); camAt(x, c0.clone().add(V(-8.4, 4.4, 5.6)), c0.clone().add(V(0, 3.8, 0)), 50); needH(x, N); needH(x, BIA); return s; });
  // 50.72 "Ela fez" — Bia kicks: the ball flies in a parabola into the goal
  const ballPath = (k, a, b, h) => a.clone().lerp(b, k).add(V(0, 4 * h * k * (1 - k), 0));
  at(50.72, 'chute', x => { const s = courtPair(x, -4.6, 7.4); const T_ = x.t; alive(N, T_); alive(BIA, T_); const kk = seg(x.L, 0.0, 0.3); BIA.legL.piv.rotation.x += 0.7 * Math.sin(kk * Math.PI) * (kk < 0.5 ? 1 : -1.6) - 0.9 * sm(seg(x.L, 0.15, 0.3)) * (1 - seg(x.L, 0.35, 0.48)); BIA.torso.rotation.x -= 0.12 * kk;
    LINK(x, s, V(-5.4, 2.6, 5.9), { glow: 0.35 }); BIA.setFace({ eyes: 'angry', mouth: 'grin', browW: 0.6 }); N.setFace({ eyes: 'wide', mouth: 'o' }); lookTo(N, P.ball.position, 0.6);
    const b = P.ball; s.add(b); const bk = seg(x.L, 0.2, 0.48); b.position.copy(bk <= 0 ? V(-5.9, 0.45, 8.1) : ballPath(eo(bk), V(-5.9, 0.45, 8.1), V(-11.6, 2.4, 8.6), 1.6)); b.rotation.set(x.L * 9, 0, x.L * 5);
    if (x.L > 0.2) N.noFrame = BIA.noFrame = true; camAt(x, V(-1.0, 4.0, 15.8).lerp(V(-3.4, 4.0, 15.0), eio(x.u)), V(-5.6, 3.4, 6.8).lerp(b.position.clone().add(V(0.4, 0.8, 0)), eo(seg(x.L, 0.2, 0.42))), 56); if (x.L < 0.2) needH(x, BIA); else needP(x, b, 'bola'); return s; });
  // 51.20 "dois gols." — the ball hits the net; the scoreboard flips to BIA 2 x 0 EU; she cheers
  at(51.20, 'gols', x => { const s = YRD; const T_ = x.t; pair(x, s, -6.4, 6.4, 0.35); alive(N, T_); alive(BIA, T_); LINK(x, s, linkP(0.6, 2.5), { glow: 0.3 }); handTo(BIA, 'L', BIA.torso.localToWorld(V(1.0, 3.6, 0.3)), springE(seg(x.L, 0.05, 0.4)), { out: 1.2 }); BIA.hip.position.y += 0.2 * Math.abs(Math.sin(T_ * 8)); BIA.setFace({ eyes: 'happy', mouth: 'laugh' }); N.setFace({ eyes: 'dot', mouth: 'flat', sweat: 1 }); N.head.rotation.y += 0.4;
    const sb = P.score; s.add(sb); sb.position.set(-14.5, 0, -4.5); sb.rotation.y = 0.75; sb.set(x.L > 0.2 ? 2 : 1, 0); const b = P.ball; s.add(b); b.position.set(-12.6, 0.45, 8.4); confetti(x, s, V(-7, 0, 6), 0.7, 6, 9);
    camPath(x, V(-1.0, 5.4, 17.6), V(-1.8, 5.6, 16.0), V(-8.4, 5.4, 2.6), V(-8.6, 5.6, 2.6), 56); needH(x, BIA); needH(x, N); needP(x, sb, 'placar', 8.6); return s; });
  // 52.17 "Eu, nenhum." — HE kicks... and whiffs: falls on his bottom, the ball rolls away; she laughs; scoreboard 2 x 0
  at(52.17, 'nenhum', x => { const s = courtPair(x, -4.6, 7.4); const T_ = x.t; alive(BIA, T_); const kk = seg(x.L, 0.0, 0.35); N.legL.piv.rotation.x -= 1.2 * Math.sin(Math.PI * kk); const fall = eo(seg(x.L, 0.3, 0.75)); sit15(N, mix(2.0, 0.5, fall), fall); N.root.position.y = 0; N.torso.rotation.x -= 0.25 * fall;
    N.setFace(fall > 0.3 ? { eyes: 'squeeze', mouth: 'wavy' } : { eyes: 'angry', mouth: 'grin' }); const nm = N.root.position.clone(); const mp = nm.lerp(BIA.root.position, 0.5).add(V(-0.7, mix(2.6, 1.9, fall), 0)); LINK(x, s, mp, { glow: 0.35 }); BIA.torso.rotation.x += 0.2 * fall; BIA.setFace({ eyes: 'happy', mouth: 'laugh' }); BIA.head.rotation.x -= 0.15 * Math.abs(Math.sin(T_ * 10)) * fall;
    const b = P.ball; s.add(b); b.position.set(-5.0 - 1.4 * seg(x.L, 0.1, 1.0), 0.45, 4.6 - 1.5 * seg(x.L, 0.1, 1.0)); b.rotation.z = x.L * 4; const sb = P.score; s.add(sb); sb.position.set(-14.5, 0, -4.5); sb.rotation.y = 0.75; sb.set(2, 0);
    const m = headP(N, -0.4).lerp(headP(BIA, -0.4), 0.5); shot(x, m, V(-1, 0.32, 0.3), 10.8, 52, { push: 0.12 }); needH(x, N); needH(x, BIA); return s; });
  // 53.33 "Na quinta," — calendar flips to QUINTA
  at(53.33, 'quinta', x => calDay(x, DAY('QUARTA', '#3ab04a'), DAY('QUINTA', '#b84ae8'), 0.08));
  // ======================= PART 3 (54.1 – 76.6 s) =======================
  const EX = V(CL.pair.x, SC.table + 0.01, CL.pair.z + 0.55);   // the shared exam on the pair's desk
  const deskCam = (x, look, p0, p1, fov = 40) => { camPath(x, p0, p1, look, look.clone().add(V(0, -0.05, 0)), fov); x.noBg = true; };
  // 54.13 "Na quinta, tinha prova." — the teacher walks up and lays ONE exam on the pair's desk; both look down at it
  at(54.13, 'prova', x => { const s = atDesk(x); const T_ = x.t; board(['PROVA', 'SILÊNCIO!'], 1); for (const c of [BIA, N]) alive(c, T_); lapOne(BIA, 'L'); lapOne(N, 'R'); deskLink(x, s, { glow: 0.35 });
    put(x, s, PROF, CL.pair.x + 2.6, CL.pair.z - 1.9, -0.94); walkPath(PROF, x.L, 0, 0.35, [CL.pair.x + 3.4, CL.pair.z - 4.6], [CL.pair.x + 2.6, CL.pair.z - 1.9]); PROF.root.rotation.y = -0.94; PROF.noFrame = true; alive(PROF, T_); PROF.allowObst = new Set(['carteira']); const k = sm(seg(x.L, 0.3, 0.7));
    const ex = P.exam; s.add(ex); ex.set(0); PROF.root.updateMatrixWorld(true); const hp = PROF.torso.localToWorld(V(-0.5, 1.3, 1.4)).lerp(EX.clone().add(V(0, 0.32, -0.1)), k); handTo(PROF, 'R', hp, 1 - 0.8 * sm(seg(x.L, 0.75, 0.95)), { out: 1.2 }); ex.position.copy(k < 1 ? hp.clone().add(V(0, -0.3, 0)) : EX); ex.rotation.set(0, Math.PI, 0);
    PROF.setFace({ eyes: 'normal', mouth: 'flat', browW: 0.3 }); for (const c of [BIA, N]) { c.head.rotation.x += 0.35 * k; } N.setFace({ eyes: 'wide', mouth: 'flat', sweat: 1 }); BIA.setFace({ eyes: 'normal', mouth: 'flat' });
    camPath(x, V(8.0, 5.8, -7.0), V(8.0, 5.6, -5.8), V(7.6, 3.7, 1.6), V(7.6, 3.6, 1.6), 58); needH(x, N); needH(x, BIA); if (x.L > 0.3) needP(x, ex, 'prova'); return s; });
  // 54.95 "Uma caneta," — insert: ONE blue pen drops onto the exam and rolls to a stop
  at(54.95, 'caneta', x => { const s = atDesk(x); const T_ = x.t; for (const c of [BIA, N]) alive(c, T_); lapOne(BIA, 'L'); lapOne(N, 'R'); deskLink(x, s, { glow: 0.25 }); BIA.noFrame = N.noFrame = true; const ex = P.exam; s.add(ex); ex.set(0); ex.position.copy(EX); ex.rotation.set(0, Math.PI, 0); ex.rotation.set(0, 0, 0);
    const pn = P.pen; s.add(pn); const fk = seg(x.L, 0.0, 0.28); const bo = Math.abs(Math.sin(seg(x.L, 0.28, 0.6) * Math.PI)) * 0.12 * (1 - seg(x.L, 0.28, 0.6)); const roll = eo(seg(x.L, 0.28, 0.8));
    pn.position.set(EX.x - 0.25 + 0.35 * roll, EX.y + 0.08 + (1 - fk * fk) * 1.6 * (fk < 1 ? 1 : 0) + bo, EX.z + 0.1); pn.rotation.set(roll * 3.2, 0, Math.PI / 2);
    deskCam(x, EX.clone().add(V(0.05, 0.3, 0.05)), EX.clone().add(V(0.8, 4.8, -4.0)), EX.clone().add(V(0.5, 4.0, -3.2)), 40); needP(x, pn, 'caneta'); return s; });
  // 55.81 "uma mão livre," — each one lifts the ONE free hand and wiggles it (him right, her left), the joined hands glowing on the desk
  at(55.81, 'livre', x => { const s = atDesk(x); const T_ = x.t; for (const c of [BIA, N]) alive(c, T_); deskLink(x, s, { glow: 0.5 }); const ex = P.exam; s.add(ex); ex.set(0); ex.position.copy(EX); ex.rotation.set(0, Math.PI, 0); const pn = P.pen; s.add(pn); pn.position.set(EX.x + 0.1, EX.y + 0.08, EX.z + 0.1); pn.rotation.set(0, 0, Math.PI / 2);
    const g = gestW(x.L, 0.1, 9, 0.3); const w = 0.18 * Math.sin(T_ * 12) * g; handTo(N, 'R', N.torso.localToWorld(V(-1.7, 3.1 + w, 0.7)), g, { out: 1.4 }); handTo(BIA, 'L', BIA.torso.localToWorld(V(1.7, 3.1 - w, 0.7)), g, { out: 1.4 }); if (g < 0.98) { lapOne(N, 'R', 1 - g); lapOne(BIA, 'L', 1 - g); }
    N.setFace({ eyes: 'normal', mouth: 'wavy' }); BIA.setFace({ eyes: 'tired', mouth: 'flat' }); N.head.rotation.z -= 0.12; BIA.head.rotation.z += 0.12;
    camPath(x, V(7.4, 5.6, -6.6), V(7.4, 5.4, -5.4), V(7.4, 3.9, 2.3), V(7.4, 4.0, 2.3), 52); needH(x, N); needH(x, BIA); return s; });
  // 56.84 "duas pessoas." — high wide: the whole class writing, only the pair has to share; push down toward them
  at(56.84, 'pessoas', x => { const s = atDesk(x); const T_ = x.t; for (const c of [BIA, N]) alive(c, T_); lapOne(BIA, 'L'); lapOne(N, 'R'); deskLink(x, s, { glow: 0.5 }); const ex = P.exam; s.add(ex); ex.set(0); ex.position.copy(EX); ex.rotation.set(0, Math.PI, 0); N.setFace({ eyes: 'normal', mouth: 'flat' }); BIA.setFace({ eyes: 'normal', mouth: 'flat' }); lookTo(N, headP(BIA), 0.5); lookTo(BIA, headP(N), 0.5);
    [K1, K2, K3, K4, K5, K6].forEach((c, i) => { seated(x, c, [0, 1, 4, 5, 6, 7][i]); alive(c, T_ + i); c.head.rotation.x += 0.35; c.noFrame = i < 4; });
    camPath(x, V(10.4, 10.2, -7.0), V(9.8, 9.0, -5.8), V(7.4, 3.0, 3.4), V(7.4, 3.1, 3.2), 56); needH(x, N); needH(x, BIA); return s; });
  // 57.54 "A gente escreveu uma letra cada um." — top close: the pen held by the JOINED hands writes; letters appear alternating blue (him) / pink (her)
  at(57.54, 'escreveu', x => { const s = atDesk(x); const T_ = x.t; for (const c of [BIA, N]) alive(c, T_); lapOne(BIA, 'L'); lapOne(N, 'R'); const k = seg(x.L, 0.1, 2.4); const wx = -0.35 + 0.7 * ((k * 6) % 1), wz = -0.35 + 0.5 * Math.floor(k * 6) / 6;
    const mp = deskLink(x, s, { dx: wx, dz: wz - 0.05, dy: -0.05, glow: 0.3, gs: 1.0 }); const ex = P.exam; s.add(ex); ex.set(k); ex.position.copy(EX); ex.rotation.set(0, Math.PI, 0); const pn = P.pen; s.add(pn); pn.position.copy(mp.clone().add(V(0.05, -0.28 + 0.05 * Math.abs(Math.sin(T_ * 14)), -0.18))); pn.rotation.set(-0.5, 0, 0.25);
    N.setFace({ eyes: 'normal', mouth: 'smallo' }); BIA.setFace({ eyes: 'normal', mouth: 'smallo' }); for (const c of [BIA, N]) c.head.rotation.x += 0.4; BIA.noFrame = N.noFrame = true;
    deskCam(x, EX.clone().add(V(0, 0.35, 0.1)), EX.clone().add(V(0.5, 4.8, -4.0)), EX.clone().add(V(0.3, 4.1, -3.3)), 44); needP(x, ex, 'prova'); return s; });
  // 60.09 "Foi a melhor nota" — the teacher's red pen circles a big 10
  at(60.09, 'nota', x => { const s = atDesk(x); const T_ = x.t; for (const c of [BIA, N]) alive(c, T_); lapOne(BIA, 'L'); lapOne(N, 'R'); deskLink(x, s, { glow: 0.25 }); BIA.noFrame = N.noFrame = true; const ex = P.exam; s.add(ex); ex.set(1, eo(seg(x.L, 0.1, 0.55))); ex.position.copy(EX); ex.rotation.set(0, Math.PI, 0);
    deskCam(x, EX.clone().add(V(-0.25, 0.05, -0.35)), EX.clone().add(V(0.2, 4.6, -3.8)), EX.clone().add(V(-0.1, 3.9, -3.1)), 38); camera.fov *= 1 - 0.2 * eo(seg(x.L, 0.55, 0.8)); needP(x, ex, 'prova'); return s; });
  // 61.30 "da minha vida." — both cheer: free arms up, joined hands raised between them, confetti
  at(61.30, 'vida', x => { const s = atDesk(x); const T_ = x.t; for (const c of [BIA, N]) alive(c, T_); const g = springE(seg(x.L, 0.0, 0.4)); const ex = P.exam; s.add(ex); ex.set(1, 1); ex.position.copy(EX); ex.rotation.set(0, Math.PI, 0);
    LINK(x, s, V(CL.pair.x, mix(SC.table + 0.4, 5.6, g), CL.pair.z + 1.4), { outN: 1.0, outB: 1.0, glow: 0.45 }); handTo(N, 'R', N.torso.localToWorld(V(-1.3, 3.9, 0.4)), g, { out: 1.2 }); handTo(BIA, 'L', BIA.torso.localToWorld(V(1.3, 3.9, 0.4)), g, { out: 1.2 }); for (const c of [BIA, N]) { c.hip.position.y += 0.15 * Math.abs(Math.sin(T_ * 9)); c.setFace({ eyes: 'happy', mouth: 'mega', grin: 1 }); }
    confetti(x, s, V(7.4, 0, 2.2), 0.8, 5, 9); camPath(x, V(7.4, 5.0, -6.4), V(7.4, 5.0, -5.2), V(7.4, 4.4, 2.3), V(7.4, 4.6, 2.3), 54); needH(x, N); needH(x, BIA); return s; });
  // 62.46 "Mas tinha coisas estranhas." — cool tint, corridor: walking side by side, HE eyes her sideways, hand on chin, "?"
  at(62.46, 'estranhas', x => { const s = HAL; const T_ = x.t; cool(1); const z0 = -9 + 2.4 * x.u; pair(x, s, -0.2, z0, 0, 3.2); walkPath(BIA, x.L, 0, x.d + 0.3, [1.4, -9.4], [1.4, -4.4], { linear: true, stride: 1.7 }); walkPath(N, x.L, 0, x.d + 0.3, [-1.8, -9.4], [-1.8, -4.4], { linear: true, stride: 1.7 });
    LINK(x, s, linkP(0.5, 2.4), { glow: 0.3 }); alive(BIA, T_); BIA.setFace({ eyes: 'normal', mouth: 'flat' }); const g = gestW(x.L, 0.4, 9, 0.3); N.root.updateMatrixWorld(true); handTo(N, 'R', N.head.localToWorld(V(-0.1, -0.5, 0.85)), g, { out: 1.2 }); N.head.rotation.z += 0.12 * g; lookTo(N, headP(BIA), 0.6 * sm(seg(x.L, 0.2, 0.7))); N.setFace({ eyes: 'smug', mouth: 'flat', browW: 0.4 }); qq(x, s, N, 0.8);
    const m = headP(N, -0.6).lerp(headP(BIA, -0.6), 0.5); camAt(x, m.clone().add(V(0.4, 0.5, 9.6)), m, 50); needH(x, N); needH(x, BIA); return s; });
  // 64.48 "Ela dizia que me odiava," — Bia, nose up, free hand on her hip, talking ("hmpf")
  at(64.48, 'dizia', x => { const s = HAL; const T_ = x.t; cool(0.5); pair(x, s, -0.2, -4.6, -0.35, 3.2); alive(BIA, T_); alive(N, T_); LINK(x, s, linkP(0.5, 2.4), { glow: 0.3 }); N.noFrame = true;
    const g = gestW(x.L, 0.1, 9, 0.3); handTo(BIA, 'L', BIA.torso.localToWorld(V(0.95, 0.75, 0.25)), g, { out: 1.6, back: 0.3 }); BIA.head.rotation.x -= 0.2 * g; BIA.head.rotation.y += 0.3 * g; talk(BIA, T_, seg(x.L, 0.05, 1.5)); BIA.setFace({ eyes: x.L > 0.9 ? 'closed' : 'smug', browW: 0.5 });
    faceShot(x, BIA, 6.6, -0.25, 0.04, 44, { push: 0.14, orb: 0.05 }); needH(x, BIA); return s; });
  // 66.16 "mas sabia que o meu lanche favorito era pão com ovo." — at lunch she slides HIS favorite across the table, not looking at him
  at(66.16, 'sabia', x => { const { s } = lunch(x); const T_ = x.t; const t0 = CF.tables[0]; const k = sm(seg(x.L, 0.15, 1.0)); const bp = V(1.2, SC.table + 0.02, mix(t0.z + 0.7, t0.z - 0.55, k)); const br = P.bread; s.add(br); br.position.copy(bp); br.rotation.y = 0.3;
    handTo(BIA, 'L', bp.clone().add(V(0, 0.35, 0.25)), 1 - 0.8 * sm(seg(x.L, 1.1, 1.5)), { out: 1.3 }); if (x.L > 1.1) lapOne(BIA, 'L', sm(seg(x.L, 1.1, 1.5))); lapOne(N, 'R'); BIA.head.rotation.y -= 0.45; BIA.setFace({ eyes: 'closed', mouth: 'flat', blush: 0.3 });
    lookTo(N, bp, 0.7); N.setFace(x.L > 0.9 ? { eyes: 'shock', mouth: 'o' } : { eyes: 'normal', mouth: 'flat' }); steam(x, s, bp.clone().add(V(0, 0.4, 0)), 0.5, 0.4);
    camPath(x, V(6.0, 6.0, 3.4), V(5.4, 5.8, 2.4), V(1.8, 3.6, -1.8), V(1.8, 3.6, -2.0), 50); x.focus = 6; needH(x, N); if (x.L > 0.35) needP(x, br, 'pao'); BIA.noFrame = true; return s; });
  // 68.14 "pão com ovo" — insert: the sandwich, steam, the egg yolk shining; slow orbit
  at(68.14, 'pao', x => { const s = CAF; const bp = V(-1.0, SC.table + 0.02, CF.tables[1].z); const br = P.bread; s.add(br); br.position.copy(bp); br.rotation.y = 0.3; const tr = P.trays[0]; s.add(tr); tr.position.set(bp.x + 0.3, SC.table, bp.z); br.position.y += 0.1; steam(x, s, bp.clone().add(V(0, 0.55, 0)), 0.7, 0.45);
    const a = 0.2 + 0.45 * x.u; const c0 = bp.clone().add(V(0, 0.35, 0)); camAt(x, c0.clone().add(V(Math.sin(a) * mix(4.4, 3.7, eio(x.u)), 2.4, Math.cos(a) * mix(4.4, 3.7, eio(x.u)))), c0, 34); x.noBg = true; needP(x, br, 'pao', 0.3); return s; });
  // 69.18 "E quando eu abri o meu caderno," — at the desk HE opens his notebook with the free hand
  const NB_P = V(CL.pair.x + 1.45, SC.table + 0.01, CL.pair.z + 0.55);
  at(69.18, 'caderno', x => { const s = atDesk(x); const T_ = x.t; for (const c of [BIA, N]) alive(c, T_); lapOne(BIA, 'L'); deskLink(x, s, { dx: -0.6, glow: 0.3 }); const bk = P.book; s.add(bk); bk.position.copy(NB_P); bk.rotation.y = Math.PI; const k = eio(seg(x.L, 0.25, 1.1)); bk.set('cover', 0, k);
    N.root.updateMatrixWorld(true); const fp = bk.localToWorld(V(mix(1.1, -0.6, k), 0.25 + 1.0 * Math.sin(Math.PI * k), 0)); handTo(N, 'R', fp, 1, { out: 1.2 }); N.head.rotation.x += 0.2; N.setFace({ eyes: 'normal', mouth: 'flat' }); BIA.setFace({ eyes: 'normal', mouth: 'flat' }); BIA.head.rotation.y -= 0.4; BIA.noFrame = true;
    camPath(x, V(10.0, 5.6, -4.6), V(9.6, 5.4, -3.6), V(8.8, 3.1, 1.2), V(8.8, 3.0, 1.2), 50); needH(x, N); needP(x, bk, 'caderno'); return s; });
  // 70.84 "o nome dela estava escrito na última página." — the last page: BIA in his blue handwriting with hearts; push-in on "nome"
  at(70.84, 'nome', x => { const s = atDesk(x); const T_ = x.t; for (const c of [BIA, N]) alive(c, T_); lapOne(BIA, 'L'); lapOne(N, 'R'); deskLink(x, s, { dx: -0.6, glow: 0.2 }); const bk = P.book; s.add(bk); bk.position.copy(NB_P); bk.rotation.y = Math.PI; bk.set('last', 1, 1); BIA.noFrame = N.noFrame = true;
    deskCam(x, NB_P.clone().add(V(-0.85, 0.15, 0)), NB_P.clone().add(V(-0.6, 4.4, -3.4)), NB_P.clone().add(V(-0.75, 3.6, -2.6)), 46); camera.fov *= 1 - 0.18 * eo(seg(x.L, 0.06, 0.32)); needV(x, NB_P.clone().add(V(-0.85, 0.15, 0)), 'caderno'); return s; });
  // 73.44 "Com a minha letra." — HIS face: eyes O.O, blush and sweat; the notebook in the foreground
  at(73.44, 'letra', x => { const s = atDesk(x); const T_ = x.t; for (const c of [BIA, N]) alive(c, T_); lapOne(BIA, 'L'); deskLink(x, s, { dx: -0.6, glow: 0.2 }); const bk = P.book; s.add(bk); bk.position.copy(NB_P); bk.rotation.y = Math.PI; bk.set('last', 1, 1); handTo(N, 'R', NB_P.clone().add(V(0.5, 0.45, 0.3)), 1, { out: 1.2 }); BIA.noFrame = true;
    N.setFace({ eyes: 'shock', mouth: 'smallo', blush: sm(seg(x.L, 0.2, 0.8)), sweat: 1 }); N.head.rotation.x += 0.1; startle(N, x.L, 0.08, 0.4);
    faceShot(x, N, 5.6, 0.25, 0.1, 42, { push: 0.15, dy: -0.4 }); needH(x, N); return s; });
  // 74.84 "Desde antes da mão grudar." — FLASHBACK (warm, night): alone in his bedroom, both hands free, he writes BIA on the last page and smiles
  at(74.84, 'antes', x => { const s = ROOM; const T_ = x.t; flashback(); sitAt(x, s, N, { x: BR.chair.x, z: BR.chair.z, ry: Math.PI }); alive(N, T_); const bk = P.book; s.add(bk); bk.position.set(BR.desk.x + 0.4, SC.table + 0.01, BR.desk.z + 1.0); bk.rotation.y = 0; bk.set('last', seg(x.L, 0.05, 1.5), 1);
    const k = seg(x.L, 0.05, 1.5); const wp = bk.localToWorld(V(-1.0 + 1.6 * ((k * 3) % 1), 0.45 + 0.04 * Math.sin(T_ * 18), 0.1)); handTo(N, 'R', wp, 1, { out: 1.3 }); const pn = P.pen; s.add(pn); carry(pn, N, 'R', V(0, -0.1, 0.05)); pn.rotation.set(-0.6, 0, 0.3);
    N.head.rotation.x += 0.12; N.setFace({ eyes: 'happy', mouth: 'smile', blush: 0.6 }); hearts(x, s, headP(N, 0.6), 0.6 * sm(seg(x.L, 0.8, 1.3)), 0.8); glowAt(x, s, V(BR.desk.x - 1.6, 4.4, BR.desk.z - 0.4), 0.35, 3.0, '#ffc870');
    N.head.rotation.y -= 0.3; camPath(x, V(4.0, 5.9, -6.4), V(4.4, 5.7, -6.8), V(7.4, 3.3, -5.3), V(7.4, 3.2, -5.4), 54); needH(x, N); needP(x, bk, 'caderno'); return s; });
  // ======================= PART 4 (76.6 – 106.76 s) =======================
  const STG = 1.2, SZ = -12.8;   // stage top / where people stand on it
  const onStage = (x, gap = 3.2, ry = 0) => { pair(x, YRD, 0, SZ, ry, gap); N.root.position.y = BIA.root.position.y = STG; alive(N, x.t); alive(BIA, x.t + 1.3); };
  const rb = (x, s, page, k) => { const b = P.rule; s.add(b); b.position.set(2.0, STG, -14.2); b.rotation.y = -0.18; b.set(page, k); return b; };
  // crowd = the whole school in the yard facing the stage (spaced >= 4.5)
  const CROWD = [[K1, -9, -3], [K2, -4.5, -3], [K3, 0, -3.4], [K4, 4.5, -3], [K5, 9, -3], [NA, -6.75, 2], [NB, -2.25, 2], [K6, 2.25, 2], [PROF, 6.75, 2]];
  const crowd = (x, s, f) => CROWD.forEach(([c, px, pz], i) => { put(x, s, c, px, pz, Math.PI + 0.12 * Math.sign(px)); alive(c, x.t + i * 0.7); c.noFrame = true; if (f) f(c, i); });
  const faceCrowd = (c, i, x, face, ex = 0) => { c.setFace(face); c.head.rotation.y += 0.15 * Math.sin(i * 2.3); if (ex) c.hip.position.y += ex * Math.abs(Math.sin(x.t * 9 + i)); };
  // 76.60 "Aí a diretora explicou a regra inteira." — on the stage the principal presents the rule board, pointing at it
  at(76.60, 'diretora', x => { const s = YRD; const T_ = x.t; put(x, s, DIR, -2.0, SZ + 0.4, 0.35, STG); alive(DIR, T_); const b = rb(x, s, 0, 0); const g = gestW(x.L, 0.3, 9, 0.35); handTo(DIR, 'L', DIR.torso.localToWorld(V(1.7, 2.9, 1.0)), g, { out: 1.3 }); talk(DIR, T_, seg(x.L, 0.2, 2.2)); DIR.setFace({ eyes: 'normal', mouth: 'smile', browUp: 0.4 }); lookTo(DIR, V(0, 5, 10), 0.4);
    camPath(x, V(-1.0, 6.0, 0.4), V(-0.6, 6.0, -1.6), V(-0.2, 5.6, -13.4), V(0.0, 5.8, -13.4), 54); needH(x, DIR); needP(x, b, 'regra', 5); return s; });
  // 79.06 "A mão só gruda quando os dois estão apaixonados." — close on the board, two hearts pop on "os dois"
  at(79.06, 'regra', x => { const s = YRD; const T_ = x.t; put(x, s, DIR, -2.0, SZ + 0.4, 0.35, STG); alive(DIR, T_); DIR.noFrame = true; const b = rb(x, s, 0, springE(seg(x.L, 1.2, 1.6))); b.updateMatrixWorld(true); const c0 = b.localToWorld(V(0, 5.0, 0.3));
    const f = V(Math.sin(-0.18), 0, Math.cos(-0.18)); camPath(x, c0.clone().add(f.clone().multiplyScalar(13.6)).add(V(0, 0.2, 0)), c0.clone().add(f.clone().multiplyScalar(11.6)), c0, c0, 54, { punch: 1.22, pk: 0.1 }); x.noBg = true; needV(x, c0, 'regra'); return s; });
  // 82.06 "Os dois." — the pair look at each other and blush
  at(82.06, 'osdois', x => { onStage(x); const s = YRD; LINK(x, s, linkP(0.6, STG + 2.5), { glow: 0.45 }); const k = sm(seg(x.L, 0.0, 0.4)); lookTo(N, headP(BIA), k); lookTo(BIA, headP(N), k); for (const c of [N, BIA]) c.setFace({ eyes: 'wide', mouth: 'smallo', blush: k });
    pairShot(x, 11.0, 0, 0.08, 48, { push: 0.14 }); needH(x, N); needH(x, BIA); return s; });
  // 82.70 "E o único jeito de soltar" — the principal, low angle, raises one finger
  at(82.70, 'soltar', x => { const s = YRD; const T_ = x.t; put(x, s, DIR, -2.0, SZ + 0.4, 0.35, STG); alive(DIR, T_); rb(x, s, 0, 1); const g = gestW(x.L, 0.15, 9, 0.3); handTo(DIR, 'R', DIR.torso.localToWorld(V(-1.55, 3.6, 0.7)), g, { out: 1.3 }); talk(DIR, T_, seg(x.L, 0.1, 1.7)); DIR.setFace({ eyes: 'normal', mouth: 'smile', browUp: 0.8 });
    faceShot(x, DIR, 7.6, 0.25, -0.18, 46, { push: 0.14, dy: -0.8 }); needH(x, DIR); return s; });
  // 84.48 "é dizer em voz alta." — the board flips to page 2: PARA SOLTAR / DIZER EM VOZ ALTA (punch)
  at(84.48, 'vozalta', x => { const s = YRD; const T_ = x.t; put(x, s, DIR, -2.0, SZ + 0.4, 0.35, STG); DIR.noFrame = true; alive(DIR, T_); const b = rb(x, s, x.L > 0.12 ? 1 : 0, 1); b.updateMatrixWorld(true); const c0 = b.localToWorld(V(0, 5.0, 0.3)); const f = V(Math.sin(-0.18), 0, Math.cos(-0.18));
    flash(x, 0.12, 0.08, 0.15); camPath(x, c0.clone().add(f.clone().multiplyScalar(12.8)), c0.clone().add(f.clone().multiplyScalar(11.4)), c0, c0, 54, { punch: 0.15, pk: 0.1 }); x.noBg = true; needV(x, c0, 'regra'); return s; });
  // 85.88 "A Bia ficou vermelha." — Bia >.< blushing hard, little steam puffs from her head
  at(85.88, 'vermelha', x => { onStage(x); const s = YRD; const T_ = x.t; LINK(x, s, linkP(0.6, STG + 2.5), { glow: 0.4 }); N.noFrame = true; const k = sm(seg(x.L, 0.1, 0.6)); BIA.setFace({ eyes: k > 0.5 ? 'squeeze' : 'wide', mouth: 'wavy', blush: 0.4 + 0.6 * k }); BIA.head.rotation.x += 0.15 * k; BIA.torso.rotation.x += 0.08 * k;
    puff(x, s, headP(BIA, 0.9), seg(x.L, 0.5, 1.6), 0.6, { amt: 0.7 }); faceShot(x, BIA, 6.0, -0.3, 0.06, 42, { push: 0.15, dy: -0.4 }); needH(x, BIA); return s; });
  // 87.60 "Eu respirei fundo" — HE takes a big breath: chest swells, eyes close, shoulders rise
  at(87.60, 'respirei', x => { onStage(x); const s = YRD; const T_ = x.t; LINK(x, s, linkP(0.6, STG + 2.5), { glow: 0.4 }); BIA.noFrame = true; const k = Math.sin(Math.PI * seg(x.L, 0.05, 1.0)); const m = N.torsoMesh; m.userData.s0 ||= m.scale.clone(); m.scale.set(m.userData.s0.x * (1 + 0.05 * k), m.userData.s0.y, m.userData.s0.z * (1 + 0.12 * k));
    N.hip.position.y += 0.08 * k; N.head.rotation.x -= 0.18 * k; N.setFace({ eyes: k > 0.3 ? 'closed' : 'normal', mouth: k > 0.3 ? 'smallo' : 'flat' }); faceShot(x, N, 6.2, 0.3, 0.05, 42, { push: 0.15, dy: -0.5 }); needH(x, N); return s; });
  // 88.62 "e falei, na frente da escola inteira:" — wide over the whole school in the yard: the pair at the mic on the stage
  at(88.62, 'falei', x => { onStage(x); const s = YRD; const T_ = x.t; LINK(x, s, linkP(0.6, STG + 2.5), { glow: 0.45 }); const mic = P.mic; s.add(mic); mic.position.set(N.root.position.x, STG, SZ + 1.7); mic.rotation.y = Math.PI; mic.scale.setScalar(0.9);
    crowd(x, s, (c, i) => faceCrowd(c, i, x, { eyes: 'wide', mouth: 'smallo' })); N.setFace({ eyes: 'normal', mouth: 'flat', sweat: 1 }); BIA.setFace({ eyes: 'wide', mouth: 'flat', blush: 0.8 });
    camPath(x, V(3.0, 10.4, 12.6), V(2.0, 9.6, 9.6), V(0, 4.8, -10), V(0, 5.2, -11), 48); needH(x, N); needH(x, BIA); return s; });
  // 91.44 "Eu gosto de você, Bia." — HE turns to her, free hand on his chest, and says it; punch-in on "Bia"
  at(91.44, 'gosto', x => { onStage(x); const s = YRD; const T_ = x.t; LINK(x, s, linkP(0.6, STG + 2.5), { glow: 0.5 }); const mic = P.mic; s.add(mic); mic.position.set(N.root.position.x, STG, SZ + 1.7); mic.rotation.y = Math.PI; mic.scale.setScalar(0.9);
    const k = sm(seg(x.L, 0.0, 0.45)); N.root.rotation.y += 0.5 * k; lookTo(N, headP(BIA), k); handTo(N, 'R', N.torso.localToWorld(V(-0.35, 1.25, 0.75)), gestW(x.L, 0.1, 9, 0.3), { out: 1.2 }); talk(N, T_, seg(x.L, 0.05, 1.5)); N.setFace({ eyes: 'normal', blush: 0.6 });
    lookTo(BIA, headP(N), sm(seg(x.L, 0.4, 0.9))); BIA.setFace({ eyes: x.L > 1.33 ? 'shock' : 'wide', mouth: 'smallo', blush: 1 });
    pairShot(x, 10.6, 0.6, 0.05, 48, { push: 0.1, w: 0.45, punch: 1.33, pk: 0.1 }); needH(x, N); needH(x, BIA); return s; });
  // 93.39 "Silêncio." — the whole school frozen, staring up at the stage (from behind the pair)
  at(93.39, 'silencio', x => { onStage(x); const s = YRD; LINK(x, s, linkP(0.6, STG + 2.5), { glow: 0.4 }); N.noFrame = BIA.noFrame = true; crowd(x, s, (c, i) => { faceCrowd(c, i, x, { eyes: 'shock', mouth: 'o' }); c.head.rotation.x -= 0.15; c.noFrame = c !== K3; });
    camPath(x, V(0.4, 8.8, -9.6), V(0.2, 8.4, -8.8), V(0, 3.8, 0.4), V(0, 3.8, -0.2), 58, { lin: true }); needH(x, K3); return s; });
  // 94.16 "E a mão... não soltou." — close on the joined hands: the glow flickers... and stays
  at(94.16, 'mao', x => { onStage(x); const s = YRD; const k = x.L < 0.66 ? 0.5 : 0.5 + 0.5 * Math.abs(Math.sin(x.L * 20)) * (1 - seg(x.L, 0.9, 1.5)); const p = LINK(x, s, linkP(0.6, STG + 2.5), { glow: k, gs: 1.5 }); N.setFace({ eyes: 'wide', mouth: 'flat' }); BIA.setFace({ eyes: 'wide', mouth: 'flat' });
    N.noFrame = BIA.noFrame = true; camPath(x, p.clone().add(V(0.6, 1.4, 5.6)), p.clone().add(V(0.3, 1.6, 4.4)), p.clone().add(V(0, 0.7, 0)), p.clone().add(V(0, 0.8, 0)), 46); x.focus = 4; needV(x, p, 'maos'); return s; });
  // 95.96 "Eu puxei." — HE yanks his arm away with his whole body; the hands stay stuck
  at(95.96, 'puxei', x => { onStage(x, 3.6); const s = YRD; const T_ = x.t; const k = Math.max(0, Math.sin(Math.PI * seg(x.L, 0.05, 0.8))); N.root.position.x -= 0.4 * k; N.root.rotation.y -= 0.45 * k; N.torso.rotation.z -= 0.3 * k; N.torso.rotation.x -= 0.1 * k; BIA.torso.rotation.z -= 0.18 * k; LINK(x, s, linkP(0.6, STG + 2.5).add(V(-0.3 * k, 0, 0)), { glow: 0.55 });
    handTo(N, 'R', N.torso.localToWorld(V(-1.1, 1.4, 0.9)), 1, { out: 1.4 }); N.setFace({ eyes: 'squeeze', mouth: 'grimace', sweat: 1 }); BIA.setFace({ eyes: 'shock', mouth: 'o', blush: 1 });
    pairShot(x, 11.8, 0.1, 0.06, 50, { push: 0.12 }); shake(x, 0.03 * k); needH(x, N); needH(x, BIA); return s; });
  // 97.00 "Nada." — HE looks at the hands, "?", shrug with the free arm
  at(97.00, 'nada', x => { onStage(x); const s = YRD; const T_ = x.t; const p = LINK(x, s, linkP(0.6, STG + 2.5), { glow: 0.45 }); BIA.noFrame = true; lookTo(N, p, 0.8); const g = gestW(x.L, 0.1, 9, 0.3); handTo(N, 'R', N.torso.localToWorld(V(-1.75, 2.6, 0.8)), g, { out: 1.4 }); N.setFace({ eyes: 'dot', mouth: 'flat' }); qq(x, s, N, 0.15);
    faceShot(x, N, 6.6, 0.25, 0.08, 44, { push: 0.14, dy: -0.6 }); needH(x, N); return s; });
  // 97.79 "Então ela olhou pra mim," — Bia slowly turns her head to him
  at(97.79, 'olhou', x => { onStage(x); const s = YRD; LINK(x, s, linkP(0.6, STG + 2.5), { glow: 0.45 }); N.noFrame = true; const k = sm(seg(x.L, 0.1, 0.75)); lookTo(BIA, headP(N), k); BIA.setFace({ eyes: 'normal', mouth: 'flat', blush: 0.7 });
    faceShot(x, BIA, 6.2, -0.45, 0.05, 42, { push: 0.15, dy: -0.4 }); needH(x, BIA); return s; });
  // 99.10 "mais vermelha do que nunca," — extreme close: her blush floods the whole face, steam
  at(99.10, 'maisvermelha', x => { onStage(x); const s = YRD; LINK(x, s, linkP(0.6, STG + 2.5), { glow: 0.45 }); N.noFrame = true; lookTo(BIA, headP(N), 1); BIA.setFace({ eyes: 'squeeze', mouth: 'wavy', blush: 1 }); BIA.head.rotation.x += 0.08; puff(x, s, headP(BIA, 0.9), seg(x.L, 0.2, 1.4), 0.7, { amt: 0.7, col: '#ffd0e0' });
    faceShot(x, BIA, 4.6, -0.6, 0.05, 40, { push: 0.18, dy: -0.35 }); needH(x, BIA); return s; });
  // 100.72 "e disse:" — she opens her mouth, he leans in (over his shoulder)
  at(100.72, 'disse', x => { onStage(x); const s = YRD; const T_ = x.t; LINK(x, s, linkP(0.6, STG + 2.5), { glow: 0.45 }); lookTo(BIA, headP(N), 1); lookTo(N, headP(BIA), 1); N.noFrame = true; talk(BIA, T_, 0.6); BIA.setFace({ eyes: 'normal', blush: 1 });
    faceShot(x, BIA, 5.6, -0.75, 0.06, 42, { push: 0.12, dy: -0.4 }); needH(x, BIA); return s; });
  // 101.42 "Não soltou porque eu ainda não falei." — Bia, smug, wags a finger of her free hand; he freezes
  at(101.42, 'naofalei', x => { onStage(x); const s = YRD; const T_ = x.t; LINK(x, s, linkP(0.6, STG + 2.5), { glow: 0.45 }); lookTo(BIA, headP(N), 0.8); lookTo(N, headP(BIA), 0.8); const g = gestW(x.L, 0.2, 9, 0.3); handTo(BIA, 'L', BIA.torso.localToWorld(V(1.6, 3.1 + 0.12 * Math.sin(T_ * 10), 0.9)), g, { out: 1.4 }); talk(BIA, T_, seg(x.L, 0.1, 2.2)); BIA.setFace({ eyes: 'smug', blush: 1 });
    N.setFace({ eyes: 'shock', mouth: 'o' }); pairShot(x, 11.0, -0.15, 0.05, 48, { push: 0.12, orb: 0.05 }); needH(x, N); needH(x, BIA); return s; });
  // 103.78 "E eu não vou falar." — tongue out, head shake, she turns her nose up
  at(103.78, 'naovou', x => { onStage(x); const s = YRD; const T_ = x.t; LINK(x, s, linkP(0.6, STG + 2.5), { glow: 0.45 }); N.noFrame = true; const g = sm(seg(x.L, 0.1, 0.4)); headShake(BIA, T_, g * (1 - seg(x.L, 0.9, 1.3))); BIA.head.rotation.z += 0.15 * g; BIA.setFace(x.L > 0.3 ? { eyes: 'smug', mouth: 'tongue', blush: 1 } : { eyes: 'smug', mouth: 'smirk', blush: 1 });
    faceShot(x, BIA, 5.4, -0.2, 0.05, 42, { push: 0.15, dy: -0.4 }); needH(x, BIA); return s; });
  // 105.32 "Porque eu não quero soltar." — she raises their joined hands high, leans her head on his shoulder; hearts burst, the school cheers; pull out
  at(105.32, 'quero', x => { onStage(x, 3.0); const s = YRD; const T_ = x.t; const g = springE(seg(x.L, 0.6, 1.0)); const p = LINK(x, s, linkP(0.9, mix(STG + 2.5, STG + 5.6, g)), { glow: 0.55 }); BIA.head.rotation.z -= 0.25 * sm(seg(x.L, 0.2, 0.7));
    BIA.setFace({ eyes: 'happy', mouth: 'smile', blush: 1 }); N.setFace(x.L > 0.6 ? { eyes: 'happy', mouth: 'mega', grin: 1, blush: 0.7 } : { eyes: 'shock', mouth: 'o', blush: 0.7 }); hearts(x, s, p.clone().add(V(0, 0.4, 0)), sm(seg(x.L, 0.7, 1.1)), 1.6); stickFx(x, s, p, 0.7, V(0, 0, 1), 1.2);
    crowd(x, s, (c, i) => { faceCrowd(c, i, x, x.L > 0.75 ? { eyes: 'happy', mouth: 'laugh' } : { eyes: 'wide', mouth: 'smallo' }, x.L > 0.75 ? 0.25 : 0); if (x.L > 0.75) pose15(c, 'clap', sm(seg(x.L, 0.75 + i * 0.03, 1.1)), T_); });
    confetti(x, s, V(0, 0, -6), sm(seg(x.L, 0.8, 1.2)), 9, 12); camPath(x, V(1.2, 7.0, -2.6), V(1.8, 10.8, 9.4), V(0, 5.6, -12.4), V(0, 5.0, -10.4), 46); needH(x, N); needH(x, BIA); return s; });
  const DUR = 106.76; return { SHOTS: SHOTS_, DUR }; }
