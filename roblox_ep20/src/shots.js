// EP20 "A voz da meia-noite" — shots. Each shot illustrates its phrase literally; cut ~1 frame before the word onset.
import * as THREE from 'three';
import { walkPath, alive, gestW, eio, eo, sm, seg, mix, cl, startle, talk, sit15, reach, springE, wave } from './act.js';
import { pose15, POSE15 } from './poses15.js';
import { SC } from './kit.js';
import { BED, QR, CR, JT, VR, TW, WD } from './sets20.js';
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
  // ======================= EP20 helpers =======================
  const { DOG } = ctx; const N = C.N, MAE = C.MAE, FAKE = C.FAKE, PAD = C.PAD, VIZ = C.VIZ, VO = C.VO, A1 = C.A1, A2 = C.A2;
  const WLD = S.world, QTO = S.quarto, COR = S.corr, COZ = S.coz, JAN = S.jantar, VOR = S.vo;
  const shake = (x, a, hz = 38) => { camera.position.x += a * Math.sin(x.t * hz) * 0.9; camera.position.y += a * Math.sin(x.t * hz * 1.3 + 1) * 0.9; };
  const turnTo = (c, p, w = 1) => { const t = Math.atan2(p.x - c.root.position.x, p.z - c.root.position.z); c.root.rotation.y = mix(c.root.rotation.y, t, w); };
  const ex = (x, s, c, a, sz = 1.4) => bubble(x, s, FX.ex, headP(c, 1.2), a, sz);
  const qq = (x, s, c, a, sz = 1.4) => bubble(x, s, FX.q, headP(c, 1.2), a, sz);
  const dots = (x, s, c, a, sz = 1.5) => bubble(x, s, FX.dots, headP(c, 1.25), a, sz);
  const faceShot = (x, c, dist, ang = 0, up = 0.05, fov = 42, o = {}) => shot(x, headP(c, o.dy ?? -0.3), front(c, ang, up), dist, fov, o);
  const need = (x, p, name, o = {}) => { (x.need ||= []).push({ p, name, ...o }); };
  const needH = (x, c, o = {}) => need(x, () => headP(c, -0.25), c.name, { own: c.root, ...o });
  const needP = (x, obj, name, dy = 0, o = {}) => need(x, () => { obj.updateMatrixWorld(true); return obj.getWorldPosition(V(0, 0, 0)).add(V(0, dy, 0)); }, name, { noOcc: true, ...o });
  const needV = (x, v, name, o = {}) => need(x, () => v.clone(), name, { noOcc: true, ...o });
  // humans blink quickly now and then (never the thing that imitates the mother)
  const blinkK = (c, t, seed = 0) => { if (c.fake) return 0; const p = (t * 0.31 + seed * 0.37) % 1; return p < 0.035 ? Math.sin(p / 0.035 * Math.PI) : 0; };
  const face = (c, f, t, seed = 0) => c.setFace({ ...f, blink: Math.max(f.blink || 0, blinkK(c, t, seed)) });
  // the FAKE mother's face: eyes always open, fixed on him, soft smile that can grow (k 0..1)
  const fakeFace = (k = 0, o = {}) => FAKE.setFace({ eyes: o.eyes || 'wide', mouth: k > 0.55 ? 'grin' : 'smile', look: o.look || [0, 0], ...(o.extra || {}) });
  // ---- in bed. HIM lies on his back (head on the right pillow), the thing lies on her side facing him (left half). Both under the quilt.
  const qX = (a) => new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), a), qZ = (a) => new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), a);
  const HEADZ = BED.headZ - 0.25;
  const lieBack = (x, c, o = {}) => { const s = QTO; put(x, s, c, o.x ?? BED.r, HEADZ + 0.5 + 4.55 * (c.baseScale || 1), 0, 0); c.root.quaternion.copy(qX(-Math.PI / 2 + 0.07)); c.root.position.y = BED.top + 0.34; c.allowObst = new Set(['cama', 'cabeceira']);
    c.armR.piv.rotation.z += 0.08; c.armL.piv.rotation.z -= 0.08; c.noFrame = !!o.noFrame; c.head.rotation.x += 0.28; if (c.hatG) { c.hatG.position.set(0, 0.98, -0.1); c.hatG.rotation.x = -0.35; } return c; };
  const lieSide = (x, c, o = {}) => { const s = QTO; const sc = c.baseScale || 1; put(x, s, c, o.x ?? BED.l, HEADZ + 4.55 * sc + (o.dz || 0), 0, 0); c.root.quaternion.copy(qZ(-Math.PI / 2).multiply(qX(-Math.PI / 2 + 0.05))); c.root.position.y = BED.top + 1.05 * sc + (o.dy || 0); c.allowObst = new Set(['cama', 'cabeceira']);
    return c; };
  // sitting up in bed, legs straight under the quilt, back near the headboard
  const sitBed = (x, c, w = 1, o = {}) => { const s = QTO; put(x, s, c, o.x ?? BED.r, o.z ?? BED.headZ + 0.95, o.ry ?? 0, 0); c.hip.position.y = mix(c.hip.position.y, BED.top + 0.12, w); for (const L of [c.legR, c.legL]) L.piv.rotation.x -= 1.5 * w; c.torso.rotation.x -= 0.06 * w; c.allowObst = new Set(['cama', 'cabeceira']); return c; };
  // her RIGHT arm over him (on top of the quilt): the hug. k 0..1 brings the hand from her own side to his chest
  const hugArm = (x, k = 1, o = {}) => { N.root.updateMatrixWorld(true); FAKE.root.updateMatrixWorld(true); const tgt = V(BED.r - 0.2 + (o.dx || 0), BED.top + 1.4 + (o.dy || 0), HEADZ + 2.55 + (o.dz || 0)); const rest = FAKE.torso.localToWorld(V(-1.0, 1.0, 0.9));
    handTo(FAKE, 'R', rest.lerp(tgt, sm(k)), 1, { out: 0.6, back: 0.2 }); FAKE.link = { narrador: [3, 5, 7] }; N.link = { falsa: [0, 1, 3, 4, 5, 6, 7, 8, 9, 10] }; return tgt; };
  // SHE lies on her back too (left half), head turned toward him; her LEFT arm (his side) comes over his chest. k 0..1
  const lieHer = (x, o = {}) => { lieBack(x, FAKE, { x: BED.l - 0.55 }); FAKE.link = { narrador: [4, 6, 8] }; N.link = { falsa: [0, 1, 3, 4, 5, 6, 7, 8, 9, 10] }; if (!FAKE.hatG) {} FAKE.head.rotation.y += (o.turn ?? 0.85); FAKE.head.rotation.x -= 0.1; return FAKE; };
  const hugL = (x, k = 1, o = {}) => { N.root.updateMatrixWorld(true); FAKE.root.updateMatrixWorld(true); const tgt = V(BED.r - 0.35 + (o.dx || 0), BED.top + 1.45 + (o.dy || 0), HEADZ + 2.75 + (o.dz || 0)); const rest = FAKE.torso.localToWorld(V(1.0, 1.0, 0.9));
    handTo(FAKE, 'L', rest.lerp(tgt, sm(k)), 1, { out: 0.7, back: 0.2 }); FAKE.link = { narrador: [4, 6, 8] }; N.link = { falsa: [0, 1, 3, 4, 5, 6, 7, 8, 9, 10] }; return tgt; };
  const bedQuilt = (a, b) => QTO.userData.quilt.set({ a, b });
  // the room state: clock text, lamp on/off, moon light, door angle
  const room = (o = {}) => { const U = QTO.userData; U.clock.set(o.clock || '00:00', o.blink ?? 1); U.lampL.intensity = o.lamp ?? 9; U.door.set(o.door ?? 0); U.moonL.intensity = o.moon ?? 1.1; U.top.intensity = o.top ?? 14; U.ceil.intensity = o.ceil ?? 0; };
  // the VOICE: violet rings at p, facing dir (toward the listener). amt fades it in/out (never pops).
  const voice = (x, s, p, dir, amt = 1, o = {}) => { const g = o.second ? P.voice2 : P.voice; s.add(g); g.position.copy(p); g.lookAt(p.clone().add(dir)); g.set(x.t, amt, o); g.scale.setScalar(o.sc || 1); return g; };
  // weekday insert on HIS bedroom wall calendar (scale 0.62): flip front->back at a
  const calDay = (x, fr, bk, a = 0.1) => { const s = QTO; room({ clock: '00:00' }); bedQuilt(0, 0); const cal = s.userData.cal; const k = eio(seg(x.L, a, a + 0.35)); cal.set(fr, bk, k); cal.updateMatrixWorld(true); const c = cal.localToWorld(V(0, -0.3, 0.3)); const f = V(0, 0, 1);
    camPath(x, c.clone().add(f.clone().multiplyScalar(10.4)).add(V(-0.5, -0.3, 0)), c.clone().add(f.clone().multiplyScalar(7.9)).add(V(0.3, -0.1, 0)), c.clone().add(V(0, -0.15, 0)), c.clone(), 40, { punch: a + 0.3, pk: 0.1 }); x.noBg = true; needV(x, c, 'calendario'); cool(0.6); return s; };
  const DAY = (d, col) => ({ top: 'SEMANA', big: d, size: 110, band: col || '#6a3ad8' });
  // alarm clock insert (on the nightstand): text by time, camera pushes in from the front
  const clockShot = (x, txt, o = {}) => { const s = QTO; room({ clock: txt, blink: o.blink ?? 1, lamp: o.lamp ?? 9 }); bedQuilt(0, 0); const ck = s.userData.clock; ck.updateMatrixWorld(true); const c = ck.localToWorld(V(0, 0.8, 0.6)); const f = V(Math.sin(ck.rotation.y), 0, Math.cos(ck.rotation.y));
    camPath(x, c.clone().add(f.clone().multiplyScalar(o.d0 ?? 4.2)).add(V(0, 0.5, 0)), c.clone().add(f.clone().multiplyScalar(o.d1 ?? 2.9)).add(V(0, 0.25, 0)), c.clone(), c.clone(), o.fov ?? 40, { punch: o.punch, pk: 0.14 }); x.focus = 3.4; x.noBg = true; x.lensOk = new Set(['despertador', 'quarto']); needV(x, c, 'despertador'); return s; };
  // music notes coming out of a radio / a window (dir = outward)
  const notes = (x, s, p, dir, amt = 1, k = 0, col = '#ffd040') => { const g = P.notes[k]; s.add(g); g.position.copy(p); g.children.forEach(n => { const ph = (n.userData.ph + x.t * 0.38) % 1; const r = n.userData.r; n.position.set(dir.x * ph * 3 + Math.cos(n.userData.a + x.t) * r * 0.5, ph * 2.6 + Math.sin(n.userData.a * 2 + x.t * 2) * 0.25, dir.z * ph * 3 + Math.sin(n.userData.a + x.t) * r * 0.5);
      n.scale.setScalar(0.42 * (0.6 + 0.4 * Math.sin(ph * Math.PI))); n.rotation.z = 0.3 * Math.sin(x.t * 3 + n.userData.a); n.material.opacity = amt * Math.sin(ph * Math.PI); n.setCol(col); }); return g; };
  // the dog: placed on its cushion (or anywhere), pose per frame
  const dogAt = (x, s, p, ry, pose = {}) => { s.add(DOG.root); DOG.root.position.copy(p); DOG.root.rotation.set(0, ry, 0); DOG.pose(pose); x.beasts.push({ A: DOG, gy: p.y, tolUp: 0.35, tolDown: 0.2 }); return DOG; };
  // night look for every interior: cool tint + a bit more vignette
  const nightLook = (k = 1) => { cool(0.9 * k); grade.vig.value = 0.42; grade.sat.value = 1.42; };
  const town = (o = {}) => { const U = WLD.userData; if (o.dawn != null) U.dawn(o.dawn); else U.night(o.night ?? 1); if (o.led) U.led(o.led[0], o.led[1]); if (o.clk) U.setClock(o.clk[0], o.clk[1]); return WLD; };
  const hideTree = (px, pz, r = 3) => { const W_ = WLD, WU = W_.userData; const v = V(0, 0, 0); W_.traverse(o => { if (!o.isMesh || o.geometry?.type !== 'IcosahedronGeometry' || !o.visible) return; const c = o.material.color; if (!(c.g > c.r && c.g > c.b)) return; o.getWorldPosition(v); if (Math.hypot(v.x - px, v.z - pz) > r || v.y > 14) return; const g = o.parent && o.parent !== W_ ? o.parent : o; if (g.visible) { g.visible = false; WU.hidden.push(g); } g.traverse(m => { if (m.isMesh && m.visible) { m.visible = false; WU.hidden.push(m); } }); }); };
  // the street lamp nearest to p lights the faces under it (a real source in the scene: the bulb at y 10.8 on the posts at x ±21.5, every 20 in z)
  const lampKey = (p, amt = 1) => { const sx = p.x < 0 ? -1 : 1; const lz = Math.round((p.z + 240) / 20) * 20 - 240; const k = WLD.userData.key; k.position.set(sx * 21.5 - sx * 0.6, 10.2, lz); k.intensity = 90 * amt; };
  // ======================= PART 1 (0 – 27.6 s) =======================
  const HSE = z => WLD.userData.houses.find(h => Math.abs(doorW(h).z - z) < 1 && doorW(h).x > 0);
  const doorW = h => { h.door.group.updateMatrixWorld(true); return h.door.group.getWorldPosition(V(0, 0, 0)); };
  const RL = (lx, ly, lz) => { const g = WLD.userData.rule; g.updateMatrixWorld(true); return g.localToWorld(V(lx, ly, lz)); };
  const RULE_RY = Math.atan2(-0.94, 0.34);
  const PLQ = () => WLD.userData.plaque.getWorldPosition(V(0, 0, 0));
  // 0.00 "Nesta cidade," — HIM walking down the middle of the empty night avenue toward us, looking around uneasy (lamps, warm windows)
  at(0.0, 'abertura', x => { const s = town(); const T_ = x.t; put(x, s, N, 18.6, 127, Math.PI); lampKey(V(18.6, 0, 121)); walkPath(N, x.L, 0, x.d + 0.4, [18.6, 127], [18.6, 121.8], { stride: 2.2, linear: true }); alive(N, T_); N.head.rotation.y += 0.38 * Math.sin(T_ * 2.0); face(N, { eyes: 'normal', mouth: 'flat', brow: -0.2 }, T_);
    camPath(x, V(17.6, 4.4, 112.2), V(17.8, 4.6, 114.4), V(18.6, 4.4, 127), V(18.6, 4.5, 122), 44, { lin: true }); needH(x, N); return s; });
  // 1.44 "depois da meia-noite," — the clock tower: hands at 12, LED 00:00; camera cranes up the tower
  at(1.44, 'meianoite', x => { const s = town({ led: ['MEIA-NOITE', '00:00'], clk: [11, 58 + 2 * sm(seg(x.L, 0.1, 0.6))] }); camPath(x, V(3.2, 7.0, 46), V(1.8, 10.0, 40), V(0, 10.0, 14.4), V(0, 10.8, 14.4), 42, { punch: 0.55, pk: 0.1 }); needV(x, V(0, 17.2, 14.4), 'relogio'); needV(x, V(0, 8.4, 14.5), 'led'); return s; });
  // 3.03 "alguma coisa imita a voz" — the violet voice drifts down the empty street toward his house's lit window; low angle
  at(3.03, 'imita', x => { const s = town(); const k = sm(seg(x.L, 0.0, 1.3)); const vp = V(15, 5.2, 117).lerp(V(25, 9.5, 121.5), k); voice(x, s, vp, V(1, 0.1, 0.25), sm(seg(x.L, 0, 0.3)), { r: 2.2 });
    camPath(x, V(8.5, 2.6, 104), V(9.6, 3.2, 106.5), vp.clone().add(V(0, 1.6, 0)), vp.clone().add(V(1.5, 2.2, 0.8)), 50); needV(x, vp, 'voz'); return s; });
  // 4.34 "de quem você ama." — warm memory: in the kitchen, his mother behind him with her hands on his shoulders, both smiling, hearts float
  at(4.34, 'ama', x => { const s = COZ; const T_ = x.t; put(x, s, N, 1.4, 4.7, -0.12); put(x, s, MAE, -1.4, 4.3, 0.15); alive(N, T_, 1, 1); alive(MAE, T_, 0.6, 2); crouch(MAE, 0.55); MAE.root.updateMatrixWorld(true); N.root.updateMatrixWorld(true);
    handTo(MAE, 'L', N.armR.piv.getWorldPosition(V(0, 0, 0)).add(V(0.05, 0.42, 0.0)), springE(seg(x.L, 0.0, 0.4)), { out: 0.9 }); MAE.link = { narrador: [0, 2, 4, 6, 8] }; N.link = { mae: [0, 1, 2, 3, 5, 7] };
    face(MAE, { eyes: 'happy', mouth: 'grin', blush: 0.5 }, T_); face(N, { eyes: 'happy', mouth: 'grin', blush: 0.3 }, T_, 2); MAE.head.rotation.z -= 0.16 + 0.04 * Math.sin(T_ * 1.5); N.head.rotation.z += 0.14 + 0.04 * Math.sin(T_ * 1.3 + 1);
    hearts(x, s, V(0, 6.4, 3.9), sm(seg(x.L, 0.1, 0.4)), 1.6); warm(1.2); grade.vig.value = 0.5; camPath(x, V(0.6, 4.6, 12.9), V(0.3, 4.5, 12.2), V(0, 4.2, 4.3), V(0, 4.3, 4.3), 58); needH(x, MAE); needH(x, N); return s; });
  // 5.17 "A regra é simples:" — the town RULE board under its lamp; HIM beside it points up at it
  at(5.17, 'regra', x => { const s = town(); const T_ = x.t; const hp = RL(2.7, 0, 4.6); put(x, s, N, hp.x, hp.z, RULE_RY - 0.15); alive(N, T_); face(N, { eyes: 'normal', mouth: 'flat', brow: 0.3 }, T_);
    handTo(N, 'L', N.torso.localToWorld(V(1.6, 2.9, 0.7)), gestW(x.L, 0.15, 9, 0.4)); N.head.rotation.y += 0.3 * sm(seg(x.L, 0.1, 0.5)); N.head.rotation.x -= 0.15 * sm(seg(x.L, 0.1, 0.5));
    const tg = RL(0.9, 5.3, 0.5); camAt(x, tg.clone().lerp(RL(0.8, 5.0, 17.5), 1 - 0.1 * eio(x.u)), tg, 46); needV(x, RL(0, 6.4, 0.3), 'placa'); needH(x, N); return s; });
  // 6.47 "nunca responda." — close on HIM: mouth zipped, slow head shake, sweat
  at(6.47, 'nunca', x => { const s = town(); const T_ = x.t; put(x, s, N, 19.4, 121.8, Math.PI - 0.15); lampKey(V(19.4, 0, 121.8)); alive(N, T_); N.setFace({ eyes: 'wide', mouth: x.L > 0.3 ? 'zip' : 'flat', sweat: 0.6, blink: blinkK(N, T_) }); headShake(N, T_, sm(seg(x.L, 0.35, 0.65)) * 0.6);
    faceShot(x, N, 6.6, 0.25, 0.04, 36, { push: 0.15, punch: 0.3, pk: 0.12 }); needH(x, N); return s; });
  // 7.75 "Hoje à noite," — his house at night (moon, warm windows); crane up toward the upstairs window
  at(7.75, 'hoje', x => { const s = town(); hideTree(25.4, 127); lampKey(V(25, 0, 124), 1.2); camPath(x, V(4, 3.6, 121), V(8, 8.0, 122.5), V(31, 8.5, 124.5), V(31, 13.5, 124), 46); needV(x, V(31, 12, 124), 'casa'); return s; });
  // 9.07 "a minha mãe me chamou" — HIM in bed, eyes snap open; the violet voice reaches him from the door side; he turns toward it ("!")
  at(9.07, 'chamou', x => { const s = QTO; const T_ = x.t; room({ clock: '00:07' }); nightLook(); lieBack(x, N); bedQuilt('lie', 0); N.head.rotation.y += 0.45 * sm(seg(x.L, 0.2, 0.65)); N.setFace({ eyes: x.L > 0.15 ? 'wide' : 'closed', mouth: x.L > 0.3 ? 'o' : 'flat' });
    const vk = sm(seg(x.L, 0.0, 0.5)); voice(x, s, V(4.2 - 1.6 * vk, 3.6, -6.4 - 0.6 * vk), V(-1, 0, -0.2), vk * (1 - 0.6 * sm(seg(x.L, 0.6, 0.63))), { r: 1.0, sc: 0.55 }); ex(x, s, N, 0.3, 1.0);
    camPath(x, V(1.4, 9.6, -3.6), V(0.8, 9.0, -4.6), V(0.3, 2.8, -8.1), V(0.3, 2.8, -8.2), 40); needH(x, N); return s; });
  // 9.70 "da cozinha." — the corridor at night: the kitchen doorway glows at the far end; the voice floats out of it
  at(9.70, 'cozinha', x => { const s = COR; nightLook(0.6); voice(x, s, V(0, 4.4, -19 + 5 * sm(seg(x.L, 0, 0.9))), V(0, 0, 1), sm(seg(x.L, 0, 0.25)), { r: 2.2 });
    camPath(x, V(1.4, 5.0, 16), V(0.8, 4.8, 11), V(0, 4.4, -18), V(0, 4.4, -18), 44); x.noBg = true; needV(x, V(0, 4.2, -20.5), 'cozinha'); return s; });
  // 10.59 "Aqui, todo mundo" — a neighbour hurries home along the sidewalk and slips in through her open door
  at(10.59, 'aqui', x => { const s = town(); const T_ = x.t; const h = HSE(136.8); h.door.set(0.9); const dp = doorW(h); put(x, s, A1, 25.6, dp.z - 0.9, 0); walkPath(A1, x.L, 0, x.d + 0.2, [25.6, dp.z - 0.9], [32.0, dp.z], { stride: 2.6, run: 0.4, linear: true }); alive(A1, T_);
    A1.head.rotation.y -= 0.7 * sm(seg(x.L, 0.15, 0.5)); face(A1, { eyes: 'wide', mouth: 'flat', sweat: 0.5 }, T_); A1.noFrame = x.L > 0.85;
    camPath(x, V(16.5, 4.8, dp.z - 9.5), V(17.5, 4.7, dp.z - 8.0), V(25.5, 4.2, dp.z - 2.8), V(29, 4.2, dp.z - 0.8), 44); return s; });
  // 11.79 "segue a regra." — her front door swings shut; the porch goes quiet; slow push
  at(11.79, 'segue', x => { const s = town(); const T_ = x.t; put(x, s, A2, 23.8, 121, Math.PI); lampKey(V(23.8, 0, 120), 0.8); walkPath(A2, x.L, 0, x.d + 0.3, [23.8, 121], [23.8, 116.6], { stride: 2.2, linear: true }); alive(A2, T_); lookTo(A2, RL(0, 6.4, 0.3), 0.85 * sm(seg(x.L, 0.1, 0.5)) * (1 - sm(seg(x.L, 0.95, 1.3))));
    nod(A2, T_, sm(seg(x.L, 0.6, 0.8)), 1.2); face(A2, { eyes: 'normal', mouth: 'flat', brow: 0.4 }, T_); camPath(x, V(21.6, 4.8, 108.6), V(21.8, 4.8, 110.0), V(24, 4.8, 118), V(24, 4.8, 117), 44, { lin: true }); needH(x, A2); return s; });
  // 13.31 "Todo mundo dorme" — an old lady asleep in her pink room, Zzz
  at(13.31, 'dorme', x => { const s = VOR; const T_ = x.t; nightLook(0.7); VOR.userData.vl.intensity = 16; put(x, s, VO, VR.bed.x, -1.3, 0); VO.root.quaternion.copy(qX(-Math.PI / 2 + 0.06)); VO.root.position.y = 2.15; VO.allowObst = new Set(['cama']); VO.setFace({ eyes: 'closed', mouth: 'smallo' }); breathe(VO, T_, 0.3, 1.4); VO.head.rotation.y -= 0.25;
    Zzz(x, s, headP(VO, 0.2).add(V(0.6, 0.8, 0.4)), 1); camPath(x, V(3.0, 7.4, 1.6), V(2.4, 6.8, 0.4), V(-2.2, 2.4, -5.0), V(-2.4, 2.4, -5.4), 46); needH(x, VO); return s; });
  // 14.01 "com o rádio ligado," — the radio on her nightstand: dial glowing, music notes pouring out
  at(14.01, 'radio', x => { const s = VOR; nightLook(0.6); VOR.userData.vl.intensity = 3; const r = VR.radio.clone(); notes(x, s, r.clone().add(V(0, 0.9, 0.3)), V(-0.4, 0, 0.6), 1, 1, '#ffd040'); notes(x, s, r.clone().add(V(0.2, 0.8, 0.3)), V(0.3, 0, 0.6), 0.9, 2, '#ff8ad0');
    camPath(x, r.clone().add(V(-1.6, 1.5, 5.6)), r.clone().add(V(-1.1, 1.1, 4.3)), r.clone().add(V(0, 0.6, 0)), r.clone().add(V(0, 0.7, 0)), 40); x.focus = 3.4; x.noBg = true; needV(x, r.clone().add(V(0, 0.4, 0.3)), 'radio'); return s; });
  // 14.95 "pra não ouvir nada." — outside: music notes stream from the windows; the violet voice drifts by and thins out against the music
  at(14.95, 'naoouvir', x => { const s = VOR; const T_ = x.t; nightLook(0.7); VOR.userData.vl.intensity = 12; put(x, s, VO, VR.bed.x, -1.3, 0); VO.root.quaternion.copy(qX(-Math.PI / 2 + 0.06)); VO.root.position.y = 2.15; VO.allowObst = new Set(['cama']); VO.setFace({ eyes: 'closed', mouth: 'smile' }); breathe(VO, T_, 0.3, 1.4); VO.head.rotation.y -= 0.25;
    const k = sm(seg(x.L, 0, 1.2)); notes(x, s, VR.radio.clone().add(V(-0.3, 0.9, 0.3)), V(-0.8, 0, 0.4), 1, 1, '#ffd040'); notes(x, s, VR.radio.clone().add(V(-0.1, 0.8, 0.2)), V(-0.9, 0, 0.1), 0.9, 2, '#ff8ad0');
    voice(x, s, V(-6.6 + 2.2 * k, 5.0 - 0.6 * k, -4.0 - 1.4 * k), V(1, -0.1, -0.4), 0.9 * (1 - sm(seg(x.L, 0.7, 1.35))), { r: 1.3 - 0.6 * k, sc: 0.7 });
    camPath(x, V(2.8, 5.8, -2.6), V(2.3, 5.4, -3.2), V(-3.0, 2.9, -6.0), V(-3.2, 2.9, -6.1), 50); needH(x, VO); return s; });
  // 16.36 "O padeiro" — the baker outside his bakery at night (PADARIA sign above), hands on hips, glancing down the street
  at(16.36, 'padeiro', x => { const s = town(); const T_ = x.t; put(x, s, PAD, -23.2, 42.8, Math.PI / 2 + 0.25); lampKey(V(-23, 0, 40)); alive(PAD, T_); PAD.head.rotation.y += 0.45 * Math.sin(T_ * 1.6); face(PAD, { eyes: 'normal', mouth: 'flat', brow: 0.2 }, T_); pose15(PAD, 'hips', 1, T_);
    camPath(x, V(-12, 5.0, 46.5), V(-13.4, 5.2, 45.6), V(-26, 6.4, 41.2), V(-26, 6.7, 41.2), 44); needH(x, PAD); return s; });
  // 17.15 "tem uma placa na porta:" — he turns to us and taps the plaque on the door beside him
  at(17.15, 'placa', x => { const s = town(); const T_ = x.t; const pq = PLQ(); hideTree(-25.4, 31); put(x, s, PAD, -28.4, 36.3, Math.PI / 2 - 0.2); alive(PAD, T_); face(PAD, { eyes: 'normal', mouth: 'flat', brow: 0.3 }, T_);
    const tap = x.L > 0.45 ? 0.12 * Math.abs(Math.sin((x.L - 0.45) * 9)) : 0; handTo(PAD, 'L', pq.clone().add(V(0.55, -0.7 - tap, 0.5)), springE(seg(x.L, 0.05, 0.45)), { out: 1.0 }); lookTo(PAD, pq, 0.25 * sm(seg(x.L, 0.1, 0.5))); lampKey(V(-23, 0, 40), 0.9);
    camPath(x, V(-19.8, 5.4, 37.6), V(-21.2, 5.2, 37.0), pq.clone().lerp(headP(PAD), 0.5).add(V(0, -0.3, 0)), pq.clone().lerp(headP(PAD), 0.45), 42); needV(x, pq, 'placa'); needH(x, PAD); return s; });
  // 18.17 "se eu te chamar depois da meia-noite," — close on the plaque, slow tilt down the lines
  at(18.17, 'sechamar', x => { const s = town(); const p = PLQ(); lampKey(V(-23, 0, 40), 0.7); camPath(x, V(p.x + 7.2, p.y + 0.4, p.z + 0.5), V(p.x + 6.2, p.y - 0.1, p.z + 0.2), p.clone().add(V(0, 0.3, 0)), p.clone().add(V(0, -0.2, 0)), 40); x.focus = 4; x.noBg = true; needV(x, p, 'placa'); return s; });
  // 20.53 "não sou eu." — the baker, grave, shakes his head slowly, arms crossed
  at(20.53, 'naosoueu', x => { const s = town(); const T_ = x.t; put(x, s, PAD, -23.2, 42.8, Math.PI / 2 + 0.2); lampKey(V(-23, 0, 40)); alive(PAD, T_); face(PAD, { eyes: 'normal', mouth: 'frown', brow: 0.6 }, T_); headShake(PAD, T_, sm(seg(x.L, 0.1, 0.4)) * 0.7);
    pose15(PAD, 'crossArms', springE(seg(x.L, 0.0, 0.35)), T_); faceShot(x, PAD, 7.2, 0.2, 0.05, 38, { push: 0.15 }); needH(x, PAD); return s; });
  // 21.59 "E o vizinho da frente" — the neighbour across the street in front of his door, hand cupped by his ear: he heard something
  at(21.59, 'vizinho', x => { const s = town(); const T_ = x.t; const dp = V(-31, 0, 120.4); hideTree(-25.4, 120, 7.5); lampKey(V(-26, 0, 120)); put(x, s, VIZ, -26.4, 121.8, Math.PI / 2); alive(VIZ, T_); face(VIZ, { eyes: 'normal', mouth: 'smallo', brow: -0.3 }, T_); VIZ.head.rotation.y -= 0.35 * sm(seg(x.L, 0.1, 0.6)); VIZ.head.rotation.z += 0.12 * sm(seg(x.L, 0.1, 0.6));
    handTo(VIZ, 'L', headP(VIZ, -0.55).add(V(0.15, 0, -1.05)), springE(seg(x.L, 0.1, 0.45)), { out: 1.6 }); camPath(x, V(-15.5, 5.0, 124.5), V(-16.6, 5.1, 123.6), headP(VIZ, -0.8), headP(VIZ, -0.7), 42); needH(x, VIZ); return s; });
  // 22.52 "respondeu uma vez." — he calls out into the dark street ("Oi?"); the violet voice swells right in front of him; he jumps
  at(22.52, 'respondeu', x => { const s = town(); const T_ = x.t; hideTree(-25.4, 120, 7.5); lampKey(V(-26, 0, 120)); put(x, s, VIZ, -26.0, 121.8, Math.PI / 2); alive(VIZ, T_); const late = x.L > 0.78; VIZ.setFace({ eyes: late ? 'circle' : 'normal', mouth: late ? 'o' : 'smile', talk: !late && x.L > 0.1 ? 0.5 + 0.5 * Math.sin(T_ * 16) : 0 });
    pose15(VIZ, 'waveR', gestW(x.L, 0.1, 0.8, 0.3), T_); startle(VIZ, x.L, 0.8, 0.6); const vk = sm(seg(x.L, 0.5, 1.0)); voice(x, s, V(-22.4 - 1.2 * vk, 4.8, 122.4), V(-1, 0, -0.3), vk, { r: 2.0 });
    camPath(x, V(-17.0, 5.0, 126.6), V(-17.9, 4.9, 125.6), V(-25.0, 4.5, 121.5), V(-25.0, 4.5, 121.5), 46); needH(x, VIZ); return s; });
  // 23.85 "Hoje, a casa dele está vazia," — his house: windows dark, the front door wide open, darkness inside; slow push to the doorway
  at(23.85, 'vazia', x => { const s = town(); WLD.userData.nbDoor.set(0.95); hideTree(-25.4, 120, 7.5); camPath(x, V(-13, 5.2, 127), V(-18.5, 4.8, 124), V(-31, 6, 120.4), V(-31, 4.6, 120.4), 44); cool(0.6); needV(x, V(-31, 4.0, 120.4), 'porta'); return s; });
  // 25.89 "com o jantar ainda na mesa." — inside: dinner still on the table, a chair pulled back, moonlight; slow orbit
  at(25.89, 'jantar', x => { const s = JAN; nightLook(0.8); const k = eio(x.u); const a = -0.5 + 0.55 * k; const c = V(0.4, 2.6, -2); camAt(x, c.clone().add(V(Math.sin(a) * 9.4, 5.0 - 0.8 * k, Math.cos(a) * 9.4)), c, 44); needV(x, V(0, 2.6, -2), 'mesa'); x.noBg = true; return s; });
  // ======================= PART 2 (27.6 – 56.3 s) =======================
  const DOORC = V(12.9, 3.6, 4.0), KNOB = V(12.55, 3.67, 5.85);
  const bedFoot = (x, o = {}) => camPath(x, V(0.5, 9.6, -3.8).add(o.d0 || V(0, 0, 0)), V(0.4, 9.0, -4.7).add(o.d1 || V(0, 0, 0)), V(0.3, 2.8, -8.1), V(0.3, 2.8, -8.2), o.fov ?? 40);
  const knockFx = (x, s, k) => { const ph = (x.L * 2.6) % 1; ringFx(x, s, DOORC.clone().add(V(-0.25, 0.4, 0)), ph, 2.2 * k, V(-1, 0, 0)); };
  // 27.60 "Na segunda," — his wall calendar flips to SEGUNDA
  at(27.60, 'segunda', x => calDay(x, DAY('DOMINGO', '#3a8ad8'), DAY('SEGUNDA', '#6a3ad8'), 0.05));
  // 28.74 "eu ouvi sussurros" — in bed, eyes wide, faint violet whispers curling around his head
  at(28.74, 'sussurros', x => { const s = QTO; const T_ = x.t; room({ clock: '00:03' }); nightLook(); lieBack(x, N); bedQuilt('lie', 0); N.head.rotation.y += 0.35 * Math.sin(T_ * 1.4); N.setFace({ eyes: 'wide', mouth: 'flat', look: [0.6 * Math.sin(T_ * 1.4), 0.3], sweat: 0.4 });
    voice(x, s, headP(N, 0.3).add(V(1.1 + 0.3 * Math.sin(T_ * 2), 0.9, 0.5)), V(-1, -0.3, 0), 0.55 * sm(seg(x.L, 0, 0.3)), { r: 0.7, sc: 0.45, speed: 0.6 }); bedFoot(x, { fov: 36 }); needH(x, N); return s; });
  // 29.49 "no corredor." — the corridor at night: the violet whisper drifts along it toward his door
  at(29.49, 'corredor', x => { const s = COR; nightLook(0.6); const k = sm(seg(x.L, 0, 0.75)); const vp = V(-1 + 3.5 * k, 4.6, 2 + 8 * k); voice(x, s, vp, V(0.4, 0, 1), 0.9, { r: 1.4, sc: 0.8 }); camPath(x, V(-3.6, 4.0, 19), V(-3.0, 4.2, 17.5), V(-1, 4.6, 2), vp, 46); x.noBg = true; needV(x, vp, 'voz'); return s; });
  // 30.19 "Alguém dizendo meu nome," — his door from inside: light under it, the violet voice pulsing through the gap
  at(30.19, 'alguem', x => { const s = QTO; room({ clock: '00:04', lamp: 2 }); nightLook(); glowAt(x, s, V(12.75, 0.15, 4.0), 0.5 + 0.2 * Math.sin(x.t * 5), 3.2, '#c8a0ff'); voice(x, s, V(12.3, 0.9 + 1.8 * sm(seg(x.L, 0.1, 1.4)), 4.0), V(-1, 0, 0), sm(seg(x.L, 0, 0.3)), { r: 1.2, sc: 0.7 });
    camPath(x, V(5.6, 2.6, 7.6), V(7.0, 2.8, 6.6), V(12.8, 1.6, 4.0), V(12.8, 2.4, 4.0), 46); needV(x, V(12.8, 2.6, 4.0), 'porta'); return s; });
  // 31.69 "devagar," — HIM frozen in bed, the ring growing very slowly above him; slow push
  at(31.69, 'devagar', x => { const s = QTO; const T_ = x.t; room({ clock: '00:05' }); nightLook(); lieBack(x, N); bedQuilt('lie', 0); N.head.rotation.y += 0.3; N.setFace({ eyes: 'wide', mouth: 'smallo', look: [0.5, 0.2], sweat: 0.7 }); shake(x, 0.004);
    voice(x, s, headP(N, 0.2).add(V(2.0, 1.4, 1.2)), V(-1, -0.4, -0.3), 0.75, { r: 0.6 + 0.9 * x.u, sc: 0.6, speed: 0.35 }); camPath(x, V(1.6, 9.8, -3.2), V(1.0, 8.8, -4.4), V(0.3, 2.8, -8.1), V(0.3, 2.8, -8.2), 40); needH(x, N); return s; });
  // 32.57 "do jeito que a minha mãe fala." — warm memory: his mother in the kitchen calling him, smiling, beckoning
  at(32.57, 'jeito', x => { const s = COZ; const T_ = x.t; put(x, s, MAE, 2.6, 6.0, -0.15); alive(MAE, T_); face(MAE, { eyes: 'happy', mouth: 'smile', blush: 0.4 }, T_); talk(MAE, T_, x.L < 1.9 ? 1 : 0); pose15(MAE, 'inviteIn', gestW(x.L, 0.25, 9, 0.4), T_); MAE.head.rotation.z += 0.08 * Math.sin(T_ * 2);
    warm(1.3); grade.vig.value = 0.55; faceShot(x, MAE, 5.8, -0.15, 0.08, 44, { push: 0.12, orb: 0.06 }); needH(x, MAE); return s; });
  // 34.92 "Eu coloquei o travesseiro na cabeça" — sitting up, he pulls the pillow down over his head and ears, eyes peeking
  const pillowOn = (x, s, k, sq = 0) => { const pl = P.pillow; s.add(pl); N.root.updateMatrixWorld(true); const top = N.head.localToWorld(V(0, 1.75 + 1.2 * (1 - k), -0.05)); pl.position.copy(top); pl.rotation.set(0.15, 0, 0); pl.scale.set(0.82, 0.9 - 0.15 * sq, 0.8);
    for (const sd of ['R', 'L']) handTo(N, sd, pl.position.clone().add(V(sd === 'R' ? -1.05 : 1.05, -0.35, 0.2)), 1, { out: 1.4 }); x.blobs.push({ obj: pl, center: () => pl.position.clone(), r: 0.35, allow: new Set(['narrador']), allowObst: new Set(['cama', 'cabeceira', 'travesseiro']) }); return pl; };
  at(34.92, 'travesseiro', x => { const s = QTO; const T_ = x.t; room({ clock: '00:06' }); nightLook(); sitBed(x, N); bedQuilt('sit', 0); if (N.hatG) { N.hatG.position.y -= 0.25 * eio(seg(x.L, 0.05, 0.6)); } pillowOn(x, s, eio(seg(x.L, 0.05, 0.6)), 0.5 + 0.5 * Math.sin(T_ * 9)); N.setFace({ eyes: x.L > 0.6 ? 'squeeze' : 'wide', mouth: 'grimace', sweat: 0.7 });
    camPath(x, V(0.9, 5.6, 1.2), V(0.7, 5.5, 0.0), V(0.35, 5.0, -7.8), V(0.35, 5.0, -7.8), 40); needH(x, N); return s; });
  // 36.28 "e não respondi." — close: eyes squeezed shut, lips zipped, trembling under the pillow
  at(36.28, 'naorespondi', x => { const s = QTO; const T_ = x.t; room({ clock: '00:07' }); nightLook(); sitBed(x, N); bedQuilt('sit', 0); if (N.hatG) N.hatG.position.y -= 0.25; pillowOn(x, s, 1, 0.6); N.setFace({ eyes: 'squeeze', mouth: 'zip', sweat: 1 }); N.head.rotation.z += 0.03 * Math.sin(T_ * 40);
    camPath(x, V(0.8, 5.2, -2.4), V(0.7, 5.1, -3.2), V(0.35, 4.9, -7.8), V(0.35, 4.9, -7.8), 40); needH(x, N); return s; });
  // 37.46 "Na quarta," — calendar flips to QUARTA
  at(37.46, 'quarta', x => calDay(x, DAY('TERÇA', '#2aa88a'), DAY('QUARTA', '#d84a8a'), 0.05));
  // 38.22 "bateram na porta do meu quarto." — his door from inside: it jolts with each knock, rings of sound on the wood
  at(38.22, 'bateram', x => { const s = QTO; room({ clock: '00:09', lamp: 3 }); nightLook(); const kn = Math.max(0, Math.sin(x.L * 2.6 * Math.PI * 2)) ** 6; QTO.userData.door.set(0.012 * kn); knockFx(x, s, 1); shake(x, 0.012 * kn);
    camPath(x, V(4.4, 4.6, 6.4), V(6.0, 4.3, 5.6), V(12.8, 3.6, 4.0), V(12.8, 3.6, 4.0), 46); needV(x, DOORC, 'porta'); return s; });
  // 39.87 "Filho, abre," — outside his door in the corridor: no one there, only the violet voice pulsing at the door
  at(39.87, 'filhoabre', x => { const s = COR; nightLook(0.7); const p = V(4.2, 4.4, 12); voice(x, s, p, V(1, 0, 0), 0.9, { r: 1.5 + 0.3 * Math.sin(x.t * 9), sc: 0.9 }); camPath(x, V(-4.2, 4.2, 18.5), V(-3.2, 4.3, 16.5), V(5.4, 4.0, 12), V(5.4, 4.0, 12), 44); x.noBg = true; needV(x, p, 'voz'); return s; });
  // 41.23 "eu estou com medo." — HIM sitting up in bed, clutching the quilt, terrified, glancing at the door
  at(41.23, 'medo', x => { const s = QTO; const T_ = x.t; room({ clock: '00:10' }); nightLook(); sitBed(x, N); bedQuilt('sit', 0); { const w = springE(seg(x.L, 0, 0.35)); N.root.updateMatrixWorld(true); handTo(N, 'R', N.torso.localToWorld(V(-0.45, 1.3, 1.15)), w, { out: 1.2 }); handTo(N, 'L', N.torso.localToWorld(V(0.45, 1.3, 1.15)), w, { out: 1.2 }); N.torso.rotation.x += 0.1 * w; } N.head.rotation.y += 0.5 * sm(seg(x.L, 0.1, 0.5)); N.setFace({ eyes: 'circle', mouth: 'wavy', sweat: 1 }); N.head.rotation.z += 0.02 * Math.sin(T_ * 38);
    camPath(x, V(5.6, 6.2, 1.6), V(4.8, 5.8, 0.4), V(0.4, 4.0, -7.6), V(0.4, 4.1, -7.6), 42); needH(x, N); return s; });
  // 42.23 "Era a voz dela," — memory flash: his real mother talking, the same violet ring at her lips
  at(42.23, 'vozdela', x => { const s = COZ; const T_ = x.t; put(x, s, MAE, 2.6, 6.6, 0.1); alive(MAE, T_); face(MAE, { eyes: 'normal', mouth: 'smile' }, T_); talk(MAE, T_, 1); warm(0.9); grade.vig.value = 0.6;
    voice(x, s, mouthP(MAE).add(V(-0.9, 0.1, 0.9)), V(-1, 0, 1), 0.7 * sm(seg(x.L, 0.1, 0.4)), { r: 0.9, sc: 0.6 }); faceShot(x, MAE, 6.2, 0.35, 0.03, 36, { push: 0.14 }); needH(x, MAE); return s; });
  // 43.52 "perfeita." — the voice outside his door glowing, perfectly round rings, sparkles; quick punch-in
  at(43.52, 'perfeita', x => { const s = COR; nightLook(0.7); const p = V(4.2, 4.4, 12); voice(x, s, p, V(-1, 0, 0.6), 1, { r: 1.6, sc: 1.0, speed: 0.8 }); sparks(x, s, p.clone().add(V(0, -1.2, 0)), { r: 1.6, col: '#d8b0ff', size: 0.25, up: 2.4 });
    camPath(x, V(-1.6, 4.4, 17), V(-0.6, 4.4, 15.6), p, p, 44, { punch: 0.2, pk: 0.25 }); x.noBg = true; needV(x, p, 'voz'); return s; });
  // 44.48 "Eu segurei a maçaneta" — at his door, both hands on the knob, leaning his weight against it
  const atKnob = (x, T_) => { put(x, QTO, N, 11.0, 6.6, Math.PI / 2 - 0.75); alive(N, T_, 0.5); N.torso.rotation.x += 0.1; const kn = KNOB.clone(); handTo(N, 'R', kn.clone().add(V(-0.25, 0, 0.18)), 1, { out: 0.9 }); handTo(N, 'L', kn.clone().add(V(-0.25, 0, -0.22)), 1, { out: 0.9 }); };
  at(44.48, 'segurei', x => { const s = QTO; const T_ = x.t; room({ clock: '00:11', lamp: 3 }); nightLook(); atKnob(x, T_); N.setFace({ eyes: 'wide', mouth: 'grimace', sweat: 0.8 }); N.head.rotation.y += 0.25 * Math.sin(x.t * 1.7);
    const kn = Math.max(0, Math.sin(x.L * 2.4 * Math.PI * 2)) ** 6; QTO.userData.door.set(0.01 * kn); camPath(x, V(11.4, 5.2, 12.6), V(11.2, 5.0, 11.8), V(11.8, 4.2, 6.2), V(11.8, 4.3, 6.2), 50); needH(x, N); return s; });
  // 45.77 "com as duas mãos" — close on his two hands gripping the shaking knob
  at(45.77, 'duasmaos', x => { const s = QTO; const T_ = x.t; room({ clock: '00:11', lamp: 3 }); nightLook(); atKnob(x, T_); N.noFrame = true; N.setFace({ eyes: 'squeeze', mouth: 'grimace', sweat: 1 }); const kn = Math.max(0, Math.sin(x.L * 2.4 * Math.PI * 2)) ** 6; QTO.userData.door.set(0.012 * kn); shake(x, 0.01 * kn);
    camPath(x, KNOB.clone().add(V(-0.9, 0.9, 3.4)), KNOB.clone().add(V(-0.7, 0.7, 2.6)), KNOB.clone().add(V(-0.3, 0, 0)), KNOB.clone().add(V(-0.3, 0, 0)), 40); x.focus = 3.4; needV(x, KNOB, 'macaneta'); return s; });
  // 46.79 "e não abri." — his face, eyes shut, shaking his head, still holding on
  at(46.79, 'naoabri', x => { const s = QTO; const T_ = x.t; room({ clock: '00:12', lamp: 3 }); nightLook(); atKnob(x, T_); N.setFace({ eyes: 'squeeze', mouth: 'zip', sweat: 1 }); headShake(N, T_, 0.5 * sm(seg(x.L, 0.1, 0.4)));
    camPath(x, V(11.6, 5.4, 11.4), V(11.5, 5.3, 10.6), headP(N, -0.4), headP(N, -0.4), 42); needH(x, N); return s; });
  // 47.84 "Na sexta," — calendar flips to SEXTA
  at(47.84, 'sexta', x => calDay(x, DAY('QUINTA', '#e8743a'), DAY('SEXTA', '#3ab04a'), 0.05));
  // 48.65 "a minha mãe entrou no meu quarto" — the door swings open and SHE walks in from the corridor light
  at(48.65, 'entrou', x => { const s = QTO; const T_ = x.t; room({ clock: '23:46', door: 0.95 * eio(seg(x.L, 0, 0.45)), lamp: 6 }); nightLook(0.8); put(x, s, FAKE, 17.5, 4.0, -Math.PI / 2); walkPath(FAKE, x.L, 0.5, x.d + 0.3, [17.5, 4.0], [9.6, 4.0], { stride: 2.2, linear: true }); alive(FAKE, T_); FAKE.noFrame = FAKE.root.position.x > 12.4; FAKE.allowObst = new Set(['porta', 'batente']);
    fakeFace(0.2); camPath(x, V(2.0, 5.0, 7.6), V(3.2, 5.0, 7.0), V(12.5, 4.2, 4.0), V(11.0, 4.4, 4.1), 44); if (x.L > 0.3) needH(x, FAKE); return s; });
  // 50.01 "antes da meia-noite," — the alarm clock: 23:47
  at(50.01, 'antes', x => clockShot(x, '23:47', { blink: 1, punch: 0.3 }));
  // 51.47 "pálida." — close on her: pale skin, eyes wide and still, a thin smile; cold light
  at(51.47, 'palida', x => { const s = QTO; const T_ = x.t; room({ clock: '23:47', door: 0.95, lamp: 6 }); nightLook(1.1); put(x, s, FAKE, 8.6, 4.2, -Math.PI / 2 - 0.15); alive(FAKE, T_, 0.4); fakeFace(0.2); cool(1.2);
    faceShot(x, FAKE, 5.8, 0.1, 0.03, 36, { push: 0.16 }); needH(x, FAKE); return s; });
  // 52.21 "Disse que estava com medo" — she stands at his bedside hugging herself; he sits up and stares at her
  at(52.21, 'disse', x => { const s = QTO; const T_ = x.t; room({ clock: '23:48', door: 0.95, lamp: 6 }); nightLook(); sitBed(x, N); bedQuilt('sit', 0); lookTo(N, V(5.6, 5.2, -5.2), 0.8); N.setFace({ eyes: 'wide', mouth: 'flat', sweat: 0.5 }); alive(N, T_, 0.4);
    put(x, s, FAKE, 5.6, -5.2, -Math.PI / 2 + 0.2); alive(FAKE, T_, 0.5); pose15(FAKE, 'chest', springE(seg(x.L, 0.1, 0.45)), T_); fakeFace(0.1, { eyes: 'sad', extra: { talk: x.L < 1.2 ? 0.5 + 0.5 * Math.sin(T_ * 15) : 0 } });
    camPath(x, V(4.8, 5.8, 6.5), V(4.4, 5.6, 5.4), V(2.8, 4.4, -6.8), V(2.8, 4.4, -6.8), 50); needH(x, N); needH(x, FAKE); return s; });
  // 53.54 "de dormir sozinha." — her face: sad brows but the eyes never blink
  at(53.54, 'sozinha', x => { const s = QTO; const T_ = x.t; room({ clock: '23:48', door: 0.95, lamp: 6 }); nightLook(); put(x, s, FAKE, 5.6, -5.2, -Math.PI / 2 + 0.2); alive(FAKE, T_, 0.5); pose15(FAKE, 'chest', 1, T_); fakeFace(0, { eyes: 'sad', extra: { mouth: 'frown' } });
    faceShot(x, FAKE, 6.0, 0.2, 0.04, 38, { push: 0.15 }); needH(x, FAKE); return s; });
  // 54.52 "Deitou do meu lado" — she lies down on the other half of the bed; the quilt settles over her
  at(54.52, 'deitou', x => { const s = QTO; room({ clock: '23:52', lamp: 4 }); nightLook(); lieBack(x, N); lieHer(x); bedQuilt('lie', eio(seg(x.L, 0.0, 0.8))); fakeFace(0.2); N.setFace({ eyes: 'wide', mouth: 'flat', look: [-0.6, 0] }); N.head.rotation.y -= 0.35;
    camPath(x, V(-0.8, 10.6, -2.8), V(-0.9, 10.0, -3.6), V(-0.9, 2.8, -8.2), V(-0.9, 2.8, -8.2), 48); needH(x, N); needH(x, FAKE); return s; });
  // 55.68 "e me abraçou." — her arm comes over him; he stiffens, eyes wide
  at(55.68, 'abracou', x => { const s = QTO; room({ clock: '23:53', lamp: 4 }); nightLook(); lieBack(x, N); lieHer(x); hugL(x, eio(seg(x.L, 0.0, 0.45))); bedQuilt('lie', 1); fakeFace(0.4); N.setFace({ eyes: x.L > 0.3 ? 'circle' : 'wide', mouth: 'flat', sweat: 0.8 });
    camPath(x, V(-1.1, 9.8, -3.6), V(-1.2, 9.2, -4.4), V(-1.1, 2.8, -8.2), V(-1.1, 2.8, -8.2), 50); needH(x, N); needH(x, FAKE); return s; });
  // ======================= PART 3 (56.3 – 86.3 s) =======================
  // both in bed, her arm over him (the state of the whole night)
  const hugBed = (x, o = {}) => { const s = QTO; room({ clock: o.clock || '00:00', lamp: o.lamp ?? 3 }); nightLook(o.night ?? 1); lieBack(x, N); lieHer(x); hugL(x, o.hug ?? 1); bedQuilt('lie', 1); fakeFace(o.smile ?? 0.2, o.fo || {}); return s; };
  const herFace = (x, d = 0, fov = 40) => { camPath(x, V(-0.9, 9.4 - d, -4.0 - 0.3 * d), V(-1.0, 8.8 - d, -4.8 - 0.3 * d), V(-2.4, 2.8, -7.9), V(-2.4, 2.8, -8.0), fov); N.noFrame = true; };
  const hisFace = (x, d = 0, fov = 40) => (FAKE.noFrame = true, camPath(x, V(0.6, 9.6 - d, -3.8 - 0.3 * d), V(0.5, 9.0 - d, -4.6 - 0.3 * d), V(0.3, 2.8, -8.1), V(0.3, 2.8, -8.2), fov));
  const kitchen = (x, o = {}) => { const s = COZ; nightLook(0.9); camPath(x, o.p0 || V(3.4, 5.6, 11.5), o.p1 || V(2.6, 5.2, 9.6), V(0, 3.2, 0), V(0, 3.2, -0.2), o.fov ?? 46); x.noBg = true; return s; };
  const KV = V(0, 4.0, -0.4);
  // 56.29 "E, à meia-noite em ponto," — the alarm clock flips 23:59 -> 00:00 and blinks
  at(56.29, 'meianoite2', x => clockShot(x, x.L < 0.55 ? '23:59' : '00:00', { blink: 1, punch: 0.55, d0: 4.6, d1: 3.0 }));
  // 57.97 "na cozinha," — the dark kitchen, empty chair at the table; slow push
  at(57.97, 'cozinha2', x => kitchen(x));
  // 58.97 "a voz começou." — a violet ring blooms over the empty chair
  at(58.97, 'comecou', x => { const s = kitchen(x, { p0: V(2.6, 5.2, 9.6), p1: V(1.8, 4.8, 7.4) }); voice(x, s, KV, V(0.2, 0, 1), sm(seg(x.L, 0.0, 0.5)), { r: 0.4 + 1.4 * eo(seg(x.L, 0, 0.8)) }); flash(x, 0.02, 0.04, 0.3); needV(x, KV, 'voz'); return s; });
  // 60.12 "Filho," — his door from inside: the ring pulses through the gap under it
  at(60.12, 'filho', x => { const s = QTO; room({ clock: '00:01', lamp: 2 }); nightLook(); glowAt(x, s, V(12.75, 0.15, 4.0), 0.6, 3.2, '#c8a0ff'); voice(x, s, V(12.2, 2.6, 4.0), V(-1, 0, 0), 1, { r: 1.4, speed: 1.1 });
    camPath(x, V(6.8, 3.6, 6.8), V(7.8, 3.6, 6.2), V(12.8, 2.8, 4.0), V(12.8, 2.9, 4.0), 46); needV(x, V(12.8, 2.0, 4.0), 'porta'); return s; });
  // 60.93 "filho," — the corridor: the ring rolls from the kitchen toward his door, bigger
  at(60.93, 'filho2', x => { const s = COR; nightLook(0.7); const k = eo(seg(x.L, 0, 0.65)); const vp = V(0, 4.4, -12 + 18 * k); voice(x, s, vp, V(0.3, 0, 1), 1, { r: 2.2, speed: 1.2 }); camPath(x, V(-3.4, 4.2, 18.5), V(-3.0, 4.3, 17.6), vp.clone(), vp.clone(), 46); x.noBg = true; needV(x, vp, 'voz'); return s; });
  // 61.60 "vem cá." — HIM in bed, frozen, a tear of sweat, eyes darting to the door
  at(61.60, 'vemca', x => { const s = hugBed(x, { clock: '00:01' }); N.setFace({ eyes: 'wide', mouth: 'wavy', sweat: 1, look: [0.7, 0.2] }); N.head.rotation.y += 0.2 * sm(seg(x.L, 0.1, 0.4)); hisFace(x, 0.4, 38); needH(x, N); return s; });
  // 62.13 "Eu preciso de você." — the thing in his bed: eyes open, a soft smile, never blinking
  at(62.13, 'preciso', x => { const s = hugBed(x, { clock: '00:02', smile: 0.3 }); N.setFace({ eyes: 'wide', mouth: 'flat' }); herFace(x, 0, 38); needH(x, FAKE); return s; });
  // 63.49 "A noite inteira," — time-lapse on the alarm clock: 00:30 → 03:00, the moonlight sliding
  at(63.49, 'noiteinteira', x => { const m = Math.floor(30 + 150 * x.u); const hh = String(Math.floor(m / 60)).padStart(2, '0'), mm = String(m % 60).padStart(2, '0'); return clockShot(x, hh + ':' + mm, { blink: 1, d0: 4.0, d1: 3.4 }); });
  // 65.04 "cada vez mais" — the corridor: the ring swelling, shaking
  at(65.04, 'cadavez', x => { const s = COR; nightLook(0.8); const vp = V(1.6, 4.4, 8); voice(x, s, vp, V(0.2, 0, 1), 1, { r: 1.6 + 1.6 * x.u, speed: 1.8 }); shake(x, 0.02); camPath(x, V(-2.6, 4.2, 18.5), V(-2.2, 4.3, 17), vp, vp, 46); x.noBg = true; needV(x, vp, 'voz'); return s; });
  // 65.95 "desesperada." — in the kitchen the ring thrashes, huge, the lamp flickering
  at(65.95, 'desesperada', x => { const s = kitchen(x, { p0: V(2.0, 4.6, 8.0), p1: V(1.6, 4.5, 7.2) }); voice(x, s, KV, V(0.2, 0, 1), 1, { r: 2.6 + 0.4 * Math.sin(x.t * 23), speed: 2.4 }); shake(x, 0.03); flash(x, 0.3, 0.04, 0.1); flash(x, 0.62, 0.04, 0.1); needV(x, KV, 'voz'); return s; });
  // 66.87 "E eu não respondi." — his face: eyes squeezed, lips zipped
  at(66.87, 'naorespondi2', x => { const s = hugBed(x, { clock: '03:10' }); N.setFace({ eyes: 'squeeze', mouth: 'zip', sweat: 1 }); N.head.rotation.z += 0.025 * Math.sin(x.t * 36); hisFace(x, 0.8, 36); needH(x, N); return s; });
  // 68.25 "Só fiquei ali," — wide from above: the two of them in the big bed, still; slow push down
  at(68.25, 'fiquei', x => { const s = hugBed(x, { clock: '03:40' }); N.setFace({ eyes: 'wide', mouth: 'flat' }); camPath(x, V(-0.6, 12.6, -1.2), V(-0.6, 11.4, -2.6), V(-0.8, 2.6, -6.6), V(-0.8, 2.6, -7.4), 46); needH(x, N); needH(x, FAKE); return s; });
  // 69.38 "abraçado com a minha mãe," — 3/4 of the hug, her arm across him
  at(69.38, 'abracado', x => { const s = hugBed(x, { clock: '03:41' }); N.setFace({ eyes: 'tired', mouth: 'flat' }); camPath(x, V(-1.1, 9.8, -3.2), V(-1.2, 9.4, -4.0), V(-1.1, 2.8, -8.1), V(-1.1, 2.8, -8.2), 50); needH(x, N); needH(x, FAKE); return s; });
  // 70.87 "contando os minutos." — the clock ticks minute by minute
  at(70.87, 'contando', x => { const m = 4 * 60 + 12 + Math.floor(x.L / 0.4); return clockShot(x, String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'), { blink: 1, d0: 3.8, d1: 3.4 }); });
  // 72.07 "Mas umas coisas me incomodaram." — his eyes narrow, a "?" pops above him
  at(72.07, 'mas', x => { const s = hugBed(x, { clock: '04:15' }); N.setFace({ eyes: 'normal', mouth: 'flat', brow: 0.4, look: [-0.5, 0] }); N.head.rotation.y -= 0.2 * sm(seg(x.L, 0.3, 0.8)); qq(x, s, N, 0.35, 1.2); hisFace(x, 0.2, 40); needH(x, N); return s; });
  // 73.95 "A mão dela" — close on her hand on his chest
  const handClose = (x, d) => { const p = palm(FAKE, 'L'); camPath(x, p.clone().add(V(2.4 - d, 2.8 - d, 2.6 - d)), p.clone().add(V(1.9 - d, 2.3 - d, 2.1 - d)), p, p, 40); x.focus = 3.2; needV(x, p, 'mao'); return p; };
  at(73.95, 'mao', x => { const s = hugBed(x, { clock: '04:30' }); N.setFace({ eyes: 'wide', mouth: 'flat' }); N.noFrame = true; handClose(x, 0); x.lensOk = new Set(['quarto']); return s; });
  // 74.72 "estava gelada." — frost crystals grow from her fingers over his pajama; cold tint
  at(74.72, 'gelada', x => { const s = hugBed(x, { clock: '04:30' }); N.setFace({ eyes: 'wide', mouth: 'o' }); N.noFrame = true; const p = handClose(x, 0.4); x.lensOk = new Set(['quarto']); const f = P.frost; s.add(f); f.position.copy(p).add(V(0, 0.15, 0)); f.set(x.t, eo(seg(x.L, 0.05, 0.6))); f.scale.setScalar(1.4); cool(1.3); return s; });
  // 75.69 "Quando nosso cachorro latiu," — the dog on his cushion barks at the bed
  const DOGP = () => QR.dog.clone().setY(0.42); const DOGRY = Math.atan2(-1.3 - QR.dog.x, -5.4 - QR.dog.z);
  at(75.69, 'cachorro', x => { const s = QTO; room({ clock: '04:41', lamp: 3, moon: 3.0 }); nightLook(0.6); const b = Math.max(0, Math.sin(x.L * 2 * Math.PI * 2.2)) ** 2; const D = dogAt(x, s, DOGP(), DOGRY, { pitch: -0.25 * b, jaw: b, ear: 0.6 + 0.4 * b, tail: 0.6 * Math.sin(x.t * 9), breathe: Math.sin(x.t * 3) });
    const hp = D.headW(); const f = V(Math.sin(DOGRY), 0, Math.cos(DOGRY)), sd = V(f.z, 0, -f.x); camPath(x, hp.clone().add(f.clone().multiplyScalar(3.6)).add(sd.clone().multiplyScalar(2.0)).setY(2.6), hp.clone().add(f.clone().multiplyScalar(3.0)).add(sd.clone().multiplyScalar(1.6)).setY(2.4), hp, hp, 42); needV(x, hp, 'cachorro'); return s; });
  // 77.21 "ela não lembrou" — her blank smiling face, a "..." bubble above her
  at(77.21, 'naolembrou', x => { const s = hugBed(x, { clock: '04:42', smile: 0.1 }); dots(x, s, FAKE, 0.2, 1.2); herFace(x, 0.6, 40); needH(x, FAKE); return s; });
  // 78.20 "o nome dele." — extreme close on the dog's gold tag: PIPOCA
  at(78.20, 'nome', x => { const s = QTO; room({ clock: '04:42', lamp: 3 }); nightLook(0.6); const D = dogAt(x, s, DOGP(), DOGRY, { pitch: 0.1, ear: 0.4, breathe: Math.sin(x.t * 3) }); D.root.updateMatrixWorld(true); const tp = D.tag.getWorldPosition(V(0, 0, 0)); const f = V(Math.sin(DOGRY), 0.25, Math.cos(DOGRY)).normalize();
    camPath(x, tp.clone().add(f.clone().multiplyScalar(1.5)).add(V(0, 0.15, 0)), tp.clone().add(f.clone().multiplyScalar(1.0)).add(V(0, 0.08, 0)), tp, tp, 34); x.focus = camera.position.distanceTo(tp); x.lensOk = new Set(['bicho-dog', 'cachorro', 'quarto']); x.noBg = true; const L_ = P.lamp; s.add(L_); L_.position.copy(tp).add(f.clone().multiplyScalar(1.4)).add(V(0.4, 0.6, 0)); L_.intensity = 5; L_.distance = 4; needV(x, tp, 'plaquinha'); return s; });
  // 78.83 "E toda vez que eu olhava para ela," — he slowly turns his head toward her, twice
  at(78.83, 'tododia', x => { const s = hugBed(x, { clock: '05:02' }); const k = Math.max(sm(seg(x.L, 0.1, 0.5)) * (1 - sm(seg(x.L, 0.8, 1.1))), sm(seg(x.L, 1.4, 1.8))); N.head.rotation.y -= 0.45 * k; N.setFace({ eyes: 'wide', mouth: 'flat', look: [-0.8 * k, 0] }); camPath(x, V(-1.3, 10.0, -3.0), V(-1.2, 9.5, -3.8), V(-1.1, 2.8, -8.1), V(-1.1, 2.8, -8.2), 50); needH(x, N); needH(x, FAKE); return s; });
  // 81.07 "ela estava de olhos abertos." — push-in on her open, unblinking eyes
  at(81.07, 'olhosabertos', x => { const s = hugBed(x, { clock: '05:20', smile: 0.2, fo: { eyes: 'wide' } }); N.head.rotation.y -= 0.45; herFace(x, 1.2 * x.u, 36); needH(x, FAKE); return s; });
  // 82.87 "Olhando para mim," — his point of view: her face right in front of him
  at(82.87, 'olhando', x => { const s = hugBed(x, { clock: '05:21', smile: 0.35 }); N.head.rotation.y -= 0.45; N.root.updateMatrixWorld(true); const ey = N.head.localToWorld(V(0, 0.75, 0.75)); FAKE.root.updateMatrixWorld(true); const fp = headP(FAKE, -0.3);
    camPath(x, ey.clone().add(V(0.3, 1.4, 0.4)), ey.clone().lerp(fp, 0.08).add(V(0.3, 1.2, 0.3)), fp, fp, 44); x.focus = 2; N.noFrame = true; needH(x, FAKE); x.lensOk = new Set(['narrador', 'quarto']); return s; });
  // 84.11 "sorrindo." — the smile grows wide; quick punch-in
  at(84.11, 'sorrindo', x => { const s = hugBed(x, { clock: '05:22', smile: 0.4 + 0.6 * sm(seg(x.L, 0, 0.3)) }); N.head.rotation.y -= 0.45; herFace(x, 1.5, 34); camera.fov *= 1 - 0.18 * eo(seg(x.L, 0, 0.25)); needH(x, FAKE); return s; });
  // 84.64 "Eu achei que era medo." — his face, sweating, trying to convince himself
  at(84.64, 'achei', x => { const s = hugBed(x, { clock: '05:23' }); N.setFace({ eyes: 'sad', mouth: 'wavy', sweat: 1, look: [-0.4, 0] }); N.head.rotation.y -= 0.25; nod(N, x.t, sm(seg(x.L, 0.6, 1.0)) * 0.6, 1.2); hisFace(x, 0.6, 38); needH(x, N); return s; });
  // ======================= PART 4 (86.3 – 115.49 s) =======================
  // morning in his room: the lamp off, warm sunlight from the window
  const morning = (k = 1) => { const U = QTO.userData; U.lampL.intensity = 0; U.moonL.color.set('#ffd8a0'); U.moonL.intensity = 2.4 * k; U.top.intensity = 10; warm(1.4 * k); grade.vig.value = 0.35; grade.sat.value = 1.4; };
  const hugBedM = (x, o = {}) => { const s = hugBed(x, { clock: o.clock || '06:20', lamp: 0, night: 0, smile: o.smile ?? 0.2, fo: o.fo, hug: o.hug }); morning(); return s; };
  // 86.27 "Às seis da manhã," — the clock: 06:00
  at(86.27, 'seis', x => { const s = clockShot(x, '06:00', { blink: 1, punch: 0.2, lamp: 0 }); morning(0.6); return s; });
  // 87.50 "o sol nasceu" — the town at dawn: the sun disk rising over the rooftops, the clock tower
  at(87.50, 'sol', x => { const s = town({ dawn: 0.35 + 0.5 * x.u, led: ['BOM DIA', '06:01'], clk: [6, 1] }); camPath(x, V(-6, 5.0, 46), V(-5, 6.5, 42), V(5, 10, 12), V(5, 13, 12), 48); needV(x, V(0, 17.2, 14.4), 'torre'); x.noBg = true; return s; });
  // 88.62 "e a voz parou." — the corridor in morning light: the last ring shrinks and fades out
  at(88.62, 'vozparou', x => { const s = COR; warm(0.7); const k = sm(seg(x.L, 0.1, 1.1)); const vp = V(0, 4.4, 2); voice(x, s, vp, V(0, 0, 1), 1 - k, { r: 1.6 * (1 - 0.7 * k) + 0.1, speed: 0.4 }); camPath(x, V(-2.0, 4.4, 16), V(-1.4, 4.4, 13.5), vp, vp, 44); x.noBg = true; needV(x, vp, 'voz'); return s; });
  // 89.47 "Então," — his face in the morning light, eyes snapping open
  at(89.47, 'entao', x => { const s = hugBedM(x, { clock: '06:20' }); FAKE.noFrame = true; N.setFace({ eyes: x.L > 0.25 ? 'wide' : 'tired', mouth: 'flat', look: [0.6, 0] }); N.head.rotation.y += 0.3 * sm(seg(x.L, 0.3, 0.6)); camPath(x, V(1.0, 9.6, -3.8), V(0.8, 9.0, -4.6), V(0.3, 2.8, -8.1), V(0.3, 2.8, -8.2), 38); needH(x, N); return s; });
  // 90.47 "alguém bateu na porta do quarto." — his door in daylight jolting with knocks
  at(90.47, 'bateu', x => { const s = QTO; room({ clock: '06:21', lamp: 0 }); morning(0.6); const kn = Math.max(0, Math.sin(x.L * 2.6 * Math.PI * 2)) ** 6; QTO.userData.door.set(0.012 * kn); knockFx(x, s, 0.8); shake(x, 0.01 * kn);
    camPath(x, V(4.6, 4.6, 6.6), V(6.2, 4.4, 5.8), V(12.8, 3.6, 4.0), V(12.8, 3.6, 4.0), 46); needV(x, DOORC, 'porta'); return s; });
  // 92.03 "Era minha mãe," — the door is open: his REAL mother in the doorway (warm skin), hand on the frame
  const realMom = (x, T_, o = {}) => { put(x, QTO, MAE, o.x ?? 9.4, o.z ?? 4.2, -Math.PI / 2 + (o.ry || 0)); alive(MAE, T_); };
  at(92.03, 'eramae', x => { const s = QTO; const T_ = x.t; room({ clock: '06:21', lamp: 0, door: 0.95 }); morning(); realMom(x, T_); walkPath(MAE, x.L, 0, 0.5, [11.0, 4.2], [9.4, 4.2], { stride: 2.0 }); MAE.setFace({ eyes: 'sad', mouth: 'frown', tears: 1, blink: blinkK(MAE, T_) });
    camPath(x, V(1.6, 5.2, 8.6), V(2.8, 5.0, 7.6), V(9.6, 4.6, 4.2), V(9.4, 4.8, 4.2), 44); needH(x, MAE); return s; });
  // 92.93 "com os olhos inchados de tanto chorar." — close: red swollen eyes, tears running
  at(92.93, 'inchados', x => { const s = QTO; const T_ = x.t; room({ clock: '06:22', lamp: 0, door: 0.95 }); morning(); realMom(x, T_); MAE.setFace({ eyes: 'sad', mouth: 'wavy', cry: 1, blush: 0.6, blink: blinkK(MAE, T_) }); MAE.head.rotation.z += 0.02 * Math.sin(T_ * 30);
    faceShot(x, MAE, 5.6, 0.05, 0.03, 36, { push: 0.16 }); needH(x, MAE); return s; });
  // 95.37 "Por que você não veio?" — she spreads her hands, pleading
  at(95.37, 'porque', x => { const s = QTO; const T_ = x.t; room({ clock: '06:22', lamp: 0, door: 0.95 }); morning(); realMom(x, T_); pose15(MAE, 'armsOpen', gestW(x.L, 0.1, 9, 0.4), T_); MAE.setFace({ eyes: 'sad', mouth: 'o', tears: 1, blink: blinkK(MAE, T_) }); talk(MAE, T_, 0.8);
    faceShot(x, MAE, 8.6, -0.15, 0.04, 40, { push: 0.12 }); needH(x, MAE); return s; });
  // 96.69 "Eu te chamei a noite toda." — hand on her chest, crying
  at(96.69, 'chamei', x => { const s = QTO; const T_ = x.t; room({ clock: '06:22', lamp: 0, door: 0.95 }); morning(); realMom(x, T_); pose15(MAE, 'chest', springE(seg(x.L, 0.05, 0.4)), T_); MAE.setFace({ eyes: 'squeeze', mouth: 'wavy', cry: 1, blink: 0 }); talk(MAE, T_, 0.7); bow(MAE, 0.2 * sm(seg(x.L, 0.3, 1.0)));
    faceShot(x, MAE, 6.8, 0.25, 0.05, 38, { push: 0.14, orb: -0.08 }); needH(x, MAE); return s; });
  // 98.41 "Ela estava na cozinha," — flashback: his real mother at the kitchen table at night, calling toward the corridor
  at(98.41, 'cozinha3', x => { const s = COZ; const T_ = x.t; nightLook(0.8); put(x, s, MAE, 0, -0.6, 0); sit15(MAE, SC.seat, 1); MAE.allowObst = new Set(['cadeira', 'mesa']); lap(MAE); pose15(MAE, 'inviteIn', gestW(x.L, 0.15, 9, 0.4), T_); MAE.setFace({ eyes: 'sad', mouth: 'o', tears: 1, blink: blinkK(MAE, T_) }); talk(MAE, T_, 0.9);
    camPath(x, V(2.8, 5.6, 9.6), V(2.2, 5.3, 8.2), V(0, 3.8, -0.4), V(0, 3.9, -0.4), 44); needH(x, MAE); return s; });
  // 99.85 "a noite inteira." — she slumps over the table as the window behind turns from night to dawn
  at(99.85, 'noiteinteira2', x => { const s = COZ; const T_ = x.t; const k = sm(x.u); nightLook(0.8 * (1 - k)); warm(0.8 * k); put(x, s, MAE, 0, -0.6, 0); sit15(MAE, SC.seat, 1); MAE.allowObst = new Set(['cadeira', 'mesa']); lap(MAE); bow(MAE, 0.45 * k); MAE.setFace({ eyes: k > 0.5 ? 'tired' : 'sad', mouth: 'frown', tears: 1, blink: blinkK(MAE, T_) });
    camPath(x, V(-2.6, 5.2, 8.4), V(-1.8, 5.0, 7.0), V(0, 3.6, -0.4), V(0, 3.5, -0.4), 44); needH(x, MAE); return s; });
  // 100.99 "Eu virei devagar" — back in bed: his head turns, very slowly, toward the other side
  at(100.99, 'virei', x => { const s = hugBedM(x, { clock: '06:23' }); const k = sm(seg(x.L, 0.1, 1.1)); N.head.rotation.y -= 0.45 * k; N.setFace({ eyes: 'wide', mouth: 'flat', sweat: 0.8, look: [-0.8 * k, 0] }); camPath(x, V(-1.1, 9.8, -3.2), V(-1.2, 9.3, -3.9), V(-1.1, 2.8, -8.1), V(-1.1, 2.8, -8.2), 50); needH(x, N); return s; });
  // 102.16 "para o lado da cama." — the other half of the bed: a shape under the quilt
  at(102.16, 'lado', x => { const s = hugBedM(x, { clock: '06:23' }); N.head.rotation.y -= 0.45; herFace(x, 0, 42); needH(x, FAKE); return s; });
  // 103.23 "Quem tinha passado a noite" — from above: her arm still across him
  at(103.23, 'quem', x => { const s = hugBedM(x, { clock: '06:24' }); N.head.rotation.y -= 0.45; N.setFace({ eyes: 'circle', mouth: 'flat', sweat: 1 }); camPath(x, V(-0.6, 12.4, -1.4), V(-0.6, 11.2, -2.6), V(-0.8, 2.6, -6.8), V(-0.8, 2.6, -7.4), 46); needH(x, N); needH(x, FAKE); return s; });
  // 104.42 "me abraçando" — close on her hand gripping him (a thin frost still on her fingers)
  at(104.42, 'abracando', x => { const s = hugBedM(x, { clock: '06:24' }); N.noFrame = true; const p = handClose(x, 0.3); x.lensOk = new Set(['quarto']); const f = P.frost; s.add(f); f.position.copy(p).add(V(0, 0.15, 0)); f.set(x.t, 0.45); f.scale.setScalar(1.2); return s; });
  // 105.09 "ainda estava ali," — wide: the two of them in the sunny room, her still there
  at(105.09, 'ainda', x => { const s = hugBedM(x, { clock: '06:25' }); N.head.rotation.y -= 0.45; N.setFace({ eyes: 'circle', mouth: 'flat', sweat: 1 }); camPath(x, V(-0.6, 13.2, -0.8), V(-0.6, 12.2, -2.0), V(-0.8, 2.6, -6.4), V(-0.8, 2.6, -7.2), 48); needH(x, N); needH(x, FAKE); return s; });
  // 106.57 "de olhos abertos," — her face: eyes wide open
  at(106.57, 'olhos2', x => { const s = hugBedM(x, { clock: '06:25', smile: 0.2, fo: { eyes: 'wide' } }); N.head.rotation.y -= 0.45; herFace(x, 0.4 + 0.8 * x.u, 38); needH(x, FAKE); return s; });
  // 107.95 "sorrindo." — her grin stretches; hard punch-in
  at(107.95, 'sorrindo2', x => { const s = hugBedM(x, { clock: '06:25', smile: 0.4 + 0.6 * sm(seg(x.L, 0, 0.25)) }); N.head.rotation.y -= 0.45; herFace(x, 1.4, 34); camera.fov *= 1 - 0.2 * eo(seg(x.L, 0, 0.25)); needH(x, FAKE); return s; });
  // 108.53 "Nesta cidade," — callback: the avenue at dawn, the empty street where he walked; crane up
  at(108.53, 'nestacidade2', x => { const s = town({ dawn: 0.9, led: ['BOM DIA', '06:26'], clk: [6, 26] }); camPath(x, V(17.6, 4.4, 110), V(16.0, 9.0, 104), V(18.6, 4.6, 124), V(16, 8, 130), 46); x.noBg = true; return s; });
  // 109.95 "a regra é nunca responder." — the RULE board in the dawn light; slow push-in
  at(109.95, 'regra2', x => { const s = town({ dawn: 0.9 }); const tg = RL(0, 6.3, 0.3); camAt(x, tg.clone().lerp(RL(0.4, 5.6, 17.5), 1 - 0.15 * eio(x.u)), tg, 44); needV(x, tg, 'placa'); return s; });
  // 112.33 "Ninguém me avisou" — his horrified face in the sun, eyes circles, her arm on him
  at(112.33, 'ninguem', x => { const s = hugBedM(x, { clock: '06:27' }); FAKE.noFrame = true; N.head.rotation.y -= 0.4; N.setFace({ eyes: 'circle', mouth: 'scream', sweat: 1 }); N.head.rotation.z += 0.02 * Math.sin(x.t * 34); camPath(x, V(0.6, 9.4, -4.0), V(0.5, 8.8, -4.8), V(0.3, 2.8, -8.1), V(0.3, 2.8, -8.2), 36); needH(x, N); return s; });
  // 113.29 "que eles também sabem" — both from above: her arm tightens
  at(113.29, 'eles', x => { const s = hugBedM(x, { clock: '06:27', smile: 0.6, hug: 1 }); hugL(x, 1, { dy: -0.12 * sm(seg(x.L, 0.2, 0.9)) }); N.head.rotation.y -= 0.4; N.setFace({ eyes: 'circle', mouth: 'o', sweat: 1 }); camPath(x, V(-1.1, 9.8, -3.0), V(-1.2, 9.3, -3.8), V(-1.1, 2.8, -8.1), V(-1.1, 2.8, -8.2), 50); needH(x, N); needH(x, FAKE); return s; });
  // 114.57 "abraçar." — the last image: she pulls him close, her grin wide; slow pull back to the end
  at(114.57, 'abracar', x => { const s = hugBedM(x, { clock: '06:28', smile: 1 }); hugL(x, 1, { dy: -0.12 }); N.head.rotation.y -= 0.4; N.setFace({ eyes: 'circle', mouth: 'o', sweat: 1 }); camPath(x, V(-1.1, 9.0, -4.4), V(-1.2, 10.4, -2.8), V(-1.1, 2.8, -8.2), V(-1.1, 2.8, -8.2), 50); needH(x, N); needH(x, FAKE); return s; });
  const DUR = 115.49; return { SHOTS: SHOTS_, DUR }; }
