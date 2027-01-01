// EP17 "As fotos se mexem" — shots. Each shot illustrates its phrase literally; cut ~1 frame before the word onset.
import * as THREE from 'three';
import { walkPath, alive, gestW, eio, eo, sm, seg, mix, cl, startle, talk, sit15, reach, springE, wave } from './act.js';
import { pose15, POSE15 } from './poses15.js';
import { SC } from './kit.js';
import { RM, HL, PHOTO, WD } from './sets17.js';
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
  // ======================= EP17 helpers =======================
  const W_ = S.world, WU = W_.userData, SALA = S.sala, CORR = S.corr, ESC = S.escola, VIZ = S.viz, PRAIA = S.praia, STU = S.studio;
  const N = C.N, DAD = C.DAD, MOM = C.MOM, SIS = C.SIS, VO = C.VO, A1 = C.A1, A2 = C.A2, FOT = C.FOT, K1 = C.K1, K2 = C.K2, PH = C.PH;
  const sunAt = (p, k = 0) => { WU.sun.target.position.copy(p); WU.mood(k); };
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
  // ---- people INSIDE a photo (no QA: checked by eye) — placed in a photo world without joining x.live
  const pput = (s, c, px, pz, ry = 0, y = 0) => { s.add(c.root); c.root.position.set(px, y, pz); c.root.rotation.y = ry; return c; };
  const photoLook = () => { tint(1.06, 1.0, 0.9); grade.vig.value = 0.55; };          // direct shots "inside" a photo: warm print + vignette
  // ---- the family beach photo. st: base | mon | wed | thu | fri | sat ; o: { direct, look (thu head 0..1), h (fri hand 0..1), turn (sat 0..1), lit (sat 0..1), hug (sat 0..1), T }
  function famPhoto(x, st, o = {}) { const s = PRAIA; const T_ = o.T ?? x.t; const F = PH; const pl = o.direct ? ((c, a, b, ry) => put(x, s, c, a, b, ry)) : ((c, a, b, ry) => pput(s, c, a, b, ry));
    const sat = st === 'sat'; const dx = sat ? 0.45 : 0; s.userData.seaMap.offset.x = (x.t * 0.01) % 1;
    pl(F.DAD, -2.5 - dx, -0.4, 0.14); pl(F.MOM, 2.5 + dx, -0.4, -0.14); pl(F.N, -1.75, 2.1, 0.12); pl(F.SIS, 1.75, 2.3, -0.12);
    [F.DAD, F.MOM, F.N, F.SIS].forEach((c, i) => alive(c, T_ + i * 1.7));
    // laughing family (they MOVE: a slow laugh loop)
    const lg = 0.85 + 0.15 * Math.sin(T_ * 2.3);
    if (o.final) { pose15(F.DAD, 'waveR', 1, T_); pose15(F.MOM, 'wave', 1, T_); } else pose15(F.DAD, 'laugh', lg, T_); F.DAD.setFace({ eyes: 'happy', mouth: 'laugh' });
    if (!o.final) pose15(F.MOM, 'clap', 0.9, T_); F.MOM.setFace({ eyes: 'happy', mouth: 'grin', blush: 0.6 }); F.MOM.head.rotation.z += 0.08 * Math.sin(T_ * 2.2);
    pose15(F.N, 'waveR', 1, T_); F.N.armR.lower.rotation.z += 0.0; F.N.head.rotation.z += 0.06 * Math.sin(T_ * 3); F.N.setFace({ eyes: 'happy', mouth: 'grin' });
    pose15(F.SIS, 'wave', 1, T_); F.SIS.head.rotation.z -= 0.06 * Math.sin(T_ * 3 + 1); F.SIS.setFace({ eyes: 'happy', mouth: 'laugh' });
    if (st === 'base') return;
    const G = F.VO; G.dark(sat ? 1 - (o.lit ?? 0) : 1);
    if (st === 'mon') { pl(G, -9.2, -29, Math.PI + 0.15); alive(G, T_); return G; }
    if (st === 'wed') { pl(G, -0.35, -4.2, Math.PI - 0.1); alive(G, T_); return G; }
    if (st === 'thu') { pl(G, -0.35, -4.2, Math.PI - 0.1); alive(G, T_); const k = o.look ?? 1; G.torso.rotation.y += -0.6 * k; G.head.rotation.y += -1.1 * k; G.head.rotation.x += 0.12 * k; return G; }
    if (st === 'fri') { pl(G, 0.85, -2.6, Math.PI / 2 + 0.25); alive(G, T_); const h = o.h ?? 1; G.root.updateMatrixWorld(true); F.MOM.root.updateMatrixWorld(true); const sh = F.MOM.torso.localToWorld(V(-1.12, 2.72, 0.12)); reach(G, G.armR, sh, h); G.head.rotation.x += 0.18 * h; G.noCollide = new Set([F.MOM.name]); F.MOM.noCollide = new Set([G.name]); return G; }
    if (sat) { const tu = o.turn ?? 1; pl(G, 0, -1.6, (Math.PI / 2 + 0.25) * (1 - eio(tu))); alive(G, T_); G.noCollide = new Set([F.DAD.name, F.MOM.name]); F.DAD.noCollide = new Set([G.name]); F.MOM.noCollide = new Set([G.name]); const hg = o.hug ?? 0; if (hg > 0) { G.root.updateMatrixWorld(true); F.DAD.root.updateMatrixWorld(true); F.MOM.root.updateMatrixWorld(true); reach(G, G.armR, F.DAD.torso.localToWorld(V(0.82, 2.5, -0.1)), hg); reach(G, G.armL, F.MOM.torso.localToWorld(V(-0.82, 2.5, -0.1)), hg); }
      G.setFace({ eyes: 'happy', mouth: 'grin' }); return G; } }
  const PHC = k => PHOTO[k];
  const livePhoto = (x, k, s) => { x.photo = { s, cam: PHC(k) }; };
  // ---- graduation photo (studio set x -60): 4 students in gowns + the chemistry teacher asleep, mouth open
  function gradPhoto(x, o = {}) { const s = STU; const T_ = x.t; const pl = o.direct ? ((c, a, b, ry, y) => put(x, s, c, a, b, ry, y)) : ((c, a, b, ry, y) => pput(s, c, a, b, ry, y)); const F = PH; const Y = 0.8;
    const pos = [[-6.6, 0.4], [-3.3, 1.2], [3.3, 1.2], [6.6, 0.4]]; F.STU.forEach((c, i) => { pl(c, -60 + pos[i][0], pos[i][1], -pos[i][0] * 0.03, Y); alive(c, T_ + i); c.setFace({ eyes: 'happy', mouth: i % 2 ? 'grin' : 'smile' }); pose15(c, i === 0 ? 'waveR' : i === 3 ? 'wave' : 'holdFront', i === 0 || i === 3 ? 1 : 0.0, T_); });
    pl(F.TEACH, -60, -0.6, 0, Y); const zz = 0.5 + 0.5 * Math.sin(T_ * 1.6); F.TEACH.head.rotation.x += -0.42 - 0.05 * zz; F.TEACH.head.rotation.z += 0.16; F.TEACH.torso.rotation.x += -0.08; F.TEACH.setFace({ eyes: 'closed', mouth: 'o', brow: null }); pose15(F.TEACH, 'behind', 1, T_);
    F.TEACH.hip.position.y += 0.03 * zz; if (o.zzz !== false) Zzz(x, s, headP(F.TEACH, 0.9).add(V(0.5, 0, 0)), o.zzz ?? 1); return F.TEACH; }
  // ---- wedding photo (studio x 0): bride rolls her eyes at the groom (o.roll 0..1)
  function wedPhoto(x, o = {}) { const s = STU; const T_ = x.t; const pl = o.direct ? ((c, a, b, ry) => put(x, s, c, a, b, ry)) : ((c, a, b, ry) => pput(s, c, a, b, ry)); const F = PH;
    pl(F.GROOM, -2.3, 0, 0.18); pl(F.BRIDE, 2.3, 0, -0.18); alive(F.GROOM, T_); alive(F.BRIDE, T_ + 1);
    const r = o.roll ?? 0; F.GROOM.setFace({ eyes: 'happy', mouth: 'grin' }); pose15(F.GROOM, 'chest', 0.9, T_); F.GROOM.head.rotation.z += 0.1 + 0.04 * Math.sin(T_ * 3); F.GROOM.head.rotation.y += -0.25;
    F.BRIDE.setFace(r > 0.4 ? { eyes: 'roll', mouth: 'flat', eyeColor: '#2a8a5a' } : { eyes: 'happy', mouth: 'smile' }); F.BRIDE.head.rotation.y += -0.5 * r; F.BRIDE.head.rotation.x += -0.22 * eio(seg(r, 0.3, 1)); F.BRIDE.head.rotation.z += 0.12 * r;
    pose15(F.BRIDE, 'holdFront', 1, T_); const bq = PH.bouquet; s.add(bq); F.BRIDE.root.updateMatrixWorld(true); bq.position.copy(palm(F.BRIDE, 'R').lerp(palm(F.BRIDE, 'L'), 0.5)).add(V(0, -0.15, 0.1)); bq.rotation.set(0.25, 0, 0); bq.scale.setScalar(0.6); return F.BRIDE; }
  // ---- the mayor's portrait (studio x +60): bust; winks at o.wink (0..1)
  function prefPhoto(x, o = {}) { const s = STU; const T_ = x.t; const pl = o.direct ? ((c, a, b, ry) => put(x, s, c, a, b, ry)) : ((c, a, b, ry) => pput(s, c, a, b, ry)); const F = PH; pl(F.MAYOR, 60, 0, 0); alive(F.MAYOR, T_);
    const w = o.wink ?? 0; F.MAYOR.setFace(w > 0.5 ? { eyes: 'normal', wink: -1, mouth: 'grin' } : { eyes: 'normal', mouth: 'smile' }); F.MAYOR.head.rotation.z += 0.12 * eio(cl(w * 2)); F.MAYOR.head.rotation.y += (o.follow ?? 0); if (o.wave) { pose15(F.MAYOR, 'waveR', o.wave, T_, { face: false }); F.MAYOR.armR.lower.rotation.z += 0.0; F.MAYOR.root.updateMatrixWorld(true); reach(F.MAYOR, F.MAYOR.armR, F.MAYOR.torso.localToWorld(V(-1.55 + 0.3 * Math.sin(T_ * 9), 2.3, 0.8)), o.wave); } return F.MAYOR; }
  // ---- baked family photos (gallery + small frames): grandpa is NEVER in them (he took them all)
  const BAKES = [
    x => { famPhoto(x, 'base'); return { s: PRAIA, cam: { pos: V(2, 4.0, 14), look: V(0, 3.6, 0), fov: 40 } }; },
    x => { const s = SALA; const F = PH; pput(s, F.DAD, -2.8, RM.sofa.z + 0.3, 0); pput(s, F.MOM, 2.8, RM.sofa.z + 0.3, 0); for (const c of [F.DAD, F.MOM]) { sit15(c, 1.3, 1); lap(c, 1); c.setFace({ eyes: 'happy', mouth: 'grin' }); } pput(s, F.N, -0.9, RM.sofa.z + 3.2, 0); pput(s, F.SIS, 1.1, RM.sofa.z + 3.3, -0.1); pose15(F.N, 'cheer', 1, 0); pose15(F.SIS, 'cheer', 1, 0.3); return { s, cam: { pos: V(0, 5.2, RM.sofa.z + 13), look: V(0, 3.6, RM.sofa.z), fov: 42 } }; },
    x => { const s = W_; const F = PH; const z = 6; pput(s, F.DAD, -2.6, z, Math.PI); pput(s, F.MOM, 2.6, z, Math.PI); pput(s, F.N, -0.9, z - 2.2, Math.PI); pput(s, F.SIS, 1.1, z - 2.3, Math.PI); pose15(F.N, 'waveR', 1, 0); pose15(F.MOM, 'chest', 1, 0); pose15(F.DAD, 'hips', 1, 0); F.SIS.setFace({ eyes: 'happy', mouth: 'grin' }); return { s, cam: { pos: V(0, 4.8, z - 15), look: V(0, 4.2, z + 4), fov: 44 } }; },
    x => { gradPhoto(x, { zzz: 0 }); PH.TEACH.setFace({ eyes: 'happy', mouth: 'smile' }); PH.TEACH.reset(); PH.TEACH.root.position.set(-60, 0.8, -0.6); return { s: STU, cam: { pos: V(-60, 4.6, 15), look: V(-60, 4, 0), fov: 38 } }; },
    x => { const s = PRAIA; const F = PH; pput(s, F.N, -1.2, 3, 0.2); pput(s, F.SIS, 1.3, 3, -0.2); pose15(F.N, 'cheer', 1, 0.2); pose15(F.SIS, 'laugh', 1, 0); F.N.setFace({ eyes: 'happy', mouth: 'laugh' }); return { s, cam: { pos: V(0, 3.4, 13), look: V(0, 3.0, 3), fov: 36 } }; },
  ];
  // ======================= PART 1 (0 – 28.0 s) =======================
  // town hall: facade at world x -62 facing +x; the mayor's portrait (live) at (-61.3, 13.6, -40)
  const PORT = V(-56.9, 11.6, -40);
  // 0.00 "Nesta cidade," — HIM walks toward us across the square in front of the town hall; the mayor's big portrait smiles above him
  at(0.0, 'abertura', x => { const s = W_; const T_ = x.t; sunAt(V(-50, 0, -40)); wput(x, N, -49, -38.6, Math.PI / 2); walkPath(N, x.L, 0, 1.1, [-49.2, -38.6], [-45.0, -38.9]); alive(N, T_); N.setFace({ eyes: 'normal', mouth: 'smile' });
    const g = gestW(x.L, 0.45, 9, 0.3); pose15(N, 'armsOpen', g, T_); if (g > 0.3) N.setFace({ eyes: 'happy', mouth: 'grin' }); lookTo(N, camera.position, 0.6);
    livePhoto(x, 'pref', STU); prefPhoto(x, { wave: 0 }); camPath(x, V(-36.4, 5.2, -36.8), V(-37.6, 5.4, -37.2), V(-50, 5.8, -39.8), V(-50.5, 6.2, -39.8), 56, { punch: 0.45, pk: 0.06 });
    needH(x, N); need(x, () => PORT.clone(), 'retrato', { noOcc: true }); return s; });
  // 0.86 "as fotos se mexem." — the portrait up close: the painted mayor turns his head and WAVES at us from inside the frame
  at(0.86, 'mexem', x => { const s = W_; sunAt(V(-55, 0, -40)); livePhoto(x, 'pref', STU); const w = gestW(x.L, 0.55, 9, 0.35); prefPhoto(x, { wave: w, follow: -0.15 * eio(seg(x.L, 0.2, 0.7)) });
    camPath(x, V(-44.5, 10.4, -38.4), V(-47.0, 11.2, -39.2), PORT.clone().add(V(0, -0.4, 0)), PORT.clone(), 44, { punch: 0.82, pk: 0.08 }); need(x, () => PORT.clone(), 'retrato', { noOcc: true }); x.noBg = true; return s; });
  // 2.42 "E hoje," — living room: HIM comes in from the hall door, glances at the photo wall
  at(2.42, 'hoje', x => { const s = SALA; const T_ = x.t; put(x, s, N, 9.6, 6.8, -2.4); walkPath(N, x.L, 0, 1.05, [9.6, 6.8], [6.4, 1.8]); alive(N, T_); N.setFace({ eyes: 'normal', mouth: 'smile' }); lookTo(N, RM.photo, sm(seg(x.L, 0.5, 1.0)) * 0.8);
    livePhoto(x, 'beach', PRAIA); famPhoto(x, 'base'); camPath(x, V(1.6, 5.4, -5.4), V(2.4, 5.3, -4.4), V(8.0, 4.0, 4.4), V(6.6, 4.2, 2.0), 46); needH(x, N); return s; });
  // 3.51 "na foto da minha família," — the beach photo over the sofa (live: the family laughing inside it); slow push-in
  at(3.51, 'nafoto', x => { const s = SALA; livePhoto(x, 'beach', PRAIA); famPhoto(x, 'base'); const P0 = RM.photo.clone();
    camPath(x, V(1.2, 6.0, 6.8), V(0.4, 6.8, 1.4), P0.clone().add(V(0, -0.8, 0)), P0.clone().add(V(0, -0.1, 0)), 44); need(x, () => P0.clone(), 'foto', { noOcc: true }); return s; });
  // 4.79 "apareceu alguém" — HIM in front of the sofa: jolts back, eyes huge (O.O), "!" pops
  at(4.79, 'alguem', x => { const s = SALA; const T_ = x.t; put(x, s, N, 1.2, -1.6, Math.PI - 0.2); alive(N, T_); startle(N, x.L, 0.36); const k = x.L > 0.36; N.setFace(k ? { eyes: 'shock', mouth: 'o', brow: -0.6, sweat: 1 } : { eyes: 'normal', mouth: 'smile' });
    pose15(N, 'scared', gestW(x.L, 0.4, 9, 0.25), T_, { face: false }); ex(x, s, N, 0.42); livePhoto(x, 'beach', PRAIA); famPhoto(x, 'mon');
    shot(x, headP(N, -0.35), V(-0.12, 0.05, -1), 5.6, 42, { push: 0.1, orb: 0.06, punch: 0.4, pk: 0.12 }); needH(x, N); return s; });
  // 5.50 "atrás do meu pai." — INSIDE the photo: the family laughing… and far behind dad, by the sea, a dark figure with its back to us
  at(5.50, 'atras', x => { const s = PRAIA; const T_ = x.t; photoLook(); famPhoto(x, 'mon', { direct: true }); const G = PH.VO; G.noFrame = true; for (const c of [PH.MOM, PH.SIS, PH.DAD, PH.N]) c.noFrame = true;
    const k = eio(x.u); camAt(x, V(-2.6, 4.4, 14.5).lerp(V(-6.6, 4.0, 4.6), k), V(-4.4, 4.4, -1).lerp(V(-8.8, 3.4, -27), k), 40); bokeh.uniforms.aperture.value = 0.0004;
    need(x, () => G.root.position.clone().add(V(0, 3.2, 0)), 'sombra', { noOcc: true }); return s; });
  // 6.69 "Aqui, ninguém tira foto sério." — the square: a photographer aims; three people pull silly faces; FLASH on "sério"
  at(6.69, 'serio', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); const Z0 = 28;
    wput(x, A1, -3.9, Z0, 0.18); wput(x, K1, 0, Z0 + 1.6, 0); wput(x, A2, 3.9, Z0, -0.18); for (const [c, i] of [[A1, 0], [K1, 1], [A2, 2]]) alive(c, T_ + i);
    const g = gestW(x.L, 0.3, 9, 0.35); pose15(A1, 'hips', g, T_, { face: false }); A1.setFace({ eyes: 'squeeze', mouth: 'tongue' }); A1.head.rotation.z += 0.25 * g;
    pose15(K1, 'cheer', gestW(x.L, 0.15, 9, 0.35), T_, { face: false }); K1.setFace({ eyes: 'roll', mouth: 'mega', grin: 1 }); pose15(A2, 'shrug', gestW(x.L, 0.45, 9, 0.35), T_, { face: false }); A2.setFace({ eyes: 'wide', mouth: 'o', browUp: 1 }); A2.head.rotation.z -= 0.2 * g;
    wput(x, FOT, 2.6, Z0 + 9.5, Math.PI + 0.25); alive(FOT, T_); FOT.noFrame = true; FOT.setFace({ eyes: 'closed', mouth: 'smile' }); FOT.root.updateMatrixWorld(true); const cp = FOT.head.localToWorld(V(0, 0.68, 1.05)); reach(FOT, FOT.armR, FOT.head.localToWorld(V(-0.48, 0.5, 1.0)), 1); reach(FOT, FOT.armL, FOT.head.localToWorld(V(0.48, 0.5, 1.0)), 1);
    const cm = P.camOld; s.add(cm); cm.position.copy(cp); cm.rotation.set(0, FOT.root.rotation.y, 0); cm.scale.setScalar(0.8); const fk = 1 - seg(x.L, 1.70, 1.95); cm.userData.flash(x.L > 1.7 ? fk : 0); flash(x, 1.70, 0.5, 0.25);
    x.blobs.push({ obj: cm, center: () => cm.position.clone(), r: 0.5, hold: { fotografo: 'R' }, allow: new Set(['fotografo']) });
    camPath(x, V(-2.0, 5.2, Z0 + 19.0), V(-1.8, 5.0, Z0 + 17.4), V(0, 4.0, Z0), V(0, 4.2, Z0), 60, { punch: 1.7, pk: 0.08 }); for (const c of [A1, K1, A2]) needH(x, c); return s; });
  // 8.89 "Na foto de formatura," — school corridor: the graduation photo over the trophy case (students waving inside it)
  at(8.89, 'formatura', x => { const s = ESC; livePhoto(x, 'grad', STU); gradPhoto(x); const P0 = V(0, 7.0, -10.42); camPath(x, V(-1.4, 6.2, 4.6), V(-0.6, 6.8, 0.0), P0.clone().add(V(0, -1.2, 0)), P0.clone().add(V(0, -0.3, 0)), 44); need(x, () => P0.clone(), 'foto', { noOcc: true }); return s; });
  // 10.09 "o professor de química" — inside: the chemistry teacher (lab coat, glasses) in the middle of the class… asleep
  at(10.09, 'quimica', x => { const s = STU; photoLook(); const t = gradPhoto(x, { direct: true, zzz: 0 }); for (const c of PH.STU) c.noFrame = true; x.live.push(); faceShot(x, t, 6.2, 0.35, 0.02, 40, { push: 0.16, orb: -0.08 }); needH(x, t); return s; });
  // 11.04 "continua dormindo de boca aberta." — closer: head lolling, mouth wide open, Z z z floating up
  at(11.04, 'dormindo', x => { const s = STU; photoLook(); const t = gradPhoto(x, { direct: true }); for (const c of PH.STU) c.noFrame = true; t.setFace({ eyes: 'closed', mouth: x.L > 1.15 ? 'scream' : 'o', brow: null }); faceShot(x, t, 4.4, -0.25, 0.1, 40, { push: 0.14, orb: 0.08, punch: 1.18, pk: 0.1 }); needH(x, t); return s; });
  // 12.96 "Na foto de casamento dos vizinhos," — the neighbours' room: the wedding photo over the sideboard with flowers
  at(12.96, 'casamento', x => { const s = VIZ; livePhoto(x, 'wed', STU); wedPhoto(x, { roll: 0 }); const P0 = V(0, 7.0, -10.42); camPath(x, V(1.6, 5.4, 5.4), V(0.7, 6.4, 0.6), P0.clone().add(V(0, -1.6, 0)), P0.clone().add(V(0, -0.4, 0)), 44); need(x, () => P0.clone(), 'foto', { noOcc: true }); return s; });
  // 14.84 "a noiva vive revirando os olhos" — inside: the bride smiles… then ROLLS her eyes (on "revirando") and turns her head away
  at(14.84, 'noiva', x => { const s = STU; photoLook(); const r = eio(seg(x.L, 0.8, 1.1)); const b = wedPhoto(x, { direct: true, roll: r }); PH.GROOM.noFrame = true; faceShot(x, b, 4.6, -0.3, 0.06, 40, { push: 0.12, orb: 0.06, punch: 0.85, pk: 0.1 }); needH(x, b); return s; });
  // 16.50 "para o noivo." — whip to the groom: proudly grinning, totally oblivious
  at(16.67, 'noivo', x => { const s = STU; photoLook(); const b = wedPhoto(x, { direct: true, roll: 1 }); const g = PH.GROOM; PH.BRIDE.noFrame = true; g.setFace({ eyes: 'happy', mouth: 'grin', blush: 1 }); g.head.rotation.y += 0.25;
    faceShot(x, g, 4.4, 0.25, 0.06, 40, { push: 0.16, orb: -0.1 }); needH(x, g); return s; });
  // 17.12 "E o retrato do prefeito" — low angle up the town hall facade to the huge portrait
  at(17.12, 'prefeito', x => { const s = W_; sunAt(V(-55, 0, -40)); livePhoto(x, 'pref', STU); prefPhoto(x, {}); camPath(x, V(-44, 2.2, -35.0), V(-45.5, 3.4, -36.4), V(-57, 10.0, -40), V(-57, 11.4, -40), 50); need(x, () => PORT.clone(), 'retrato', { noOcc: true }); x.noBg = true; return s; });
  // 18.37 "pisca" — punch-in: the painted mayor WINKS
  at(18.37, 'pisca', x => { const s = W_; sunAt(V(-55, 0, -40)); livePhoto(x, 'pref', STU); const w = x.L > 0.08 && x.L < 0.42 ? 1 : 0; prefPhoto(x, { wink: w });
    camPath(x, V(-48.6, 12.4, -39.2), V(-49.8, 12.5, -39.6), PORT.clone().add(V(0, 0.6, 0)), PORT.clone().add(V(0, 0.8, 0)), 40, { punch: 0.0, pk: 0.12 }); need(x, () => PORT.clone().add(V(0, 0.8, 0)), 'retrato', { noOcc: true }); x.noBg = true; return s; });
  // 18.84 "para todo mundo que passa." — people walk past below; the portrait's head follows them and winks again
  at(18.84, 'passa', x => { const s = W_; const T_ = x.t; sunAt(V(-48, 0, -40)); livePhoto(x, 'pref', STU);
    wput(x, A1, -50, -31, Math.PI); walkPath(A1, x.L, 0, 1.75, [-50.4, -31.5], [-50.4, -46.5]); alive(A1, T_); A1.setFace({ eyes: 'normal', mouth: 'smile' });
    wput(x, K2, -47, -46, 0); walkPath(K2, x.L, 0, 1.75, [-46.6, -47.5], [-46.6, -33.5]); alive(K2, T_ + 1); K2.setFace({ eyes: 'happy', mouth: 'smile' });
    const fol = 0.45 * Math.sin(x.L * 1.9); const w = x.L > 1.05 && x.L < 1.35 ? 1 : 0; prefPhoto(x, { wink: w, follow: fol });
    camPath(x, V(-35.5, 7.4, -39.0), V(-37.0, 7.6, -39.4), V(-52, 6.6, -40), V(-53, 7.2, -40), 50); need(x, () => PORT.clone(), 'retrato', { noOcc: true }); if (x.u > 0.4 && x.u < 0.6) needH(x, A1, { noOcc: true }); A1.noFrame = true; K2.noFrame = true; return s; });
  // 20.54 "A foto da minha família fica na sala." — the living room, wide: sofa, lamps, plants… and the photo over the sofa; HIM looks at it
  at(20.54, 'sala', x => { const s = SALA; const T_ = x.t; put(x, s, N, 5.2, -2.4, 0.55); alive(N, T_); N.setFace({ eyes: 'happy', mouth: 'smile' }); lookTo(N, camera.position, 0.6); pose15(N, 'armsOpen', gestW(x.L, 0.5, 9, 0.4), T_, { face: false });
    livePhoto(x, 'beach', PRAIA); famPhoto(x, 'base'); camPath(x, V(9.5, 6.2, 10.5), V(8.2, 6.4, 8.0), V(2.2, 5.0, -6.0), V(2.0, 5.4, -7.0), 50); needH(x, N); need(x, () => RM.photo.clone(), 'foto', { noOcc: true }); return s; });
  // 22.53 "Meu pai," / 23.23 "minha mãe," / 24.00 "eu" / 24.44 "e a minha irmãzinha." — a burst of close-ups INSIDE the photo
  const famClose = (who, ang, extra) => x => { const s = PRAIA; photoLook(); famPhoto(x, 'base', { direct: true }); const c = PH[who]; for (const o of [PH.DAD, PH.MOM, PH.N, PH.SIS]) if (o !== c) o.noFrame = true; if (extra) extra(x, c); faceShot(x, c, c === PH.SIS ? 3.6 : 4.2, ang, 0.05, 40, { push: 0.18, orb: 0.1 }); needH(x, c); return s; };
  at(22.53, 'pai', famClose('DAD', -0.45)); at(23.23, 'mae', famClose('MOM', 0.45)); at(24.00, 'eu', famClose('N', 0.2)); at(24.44, 'irma', famClose('SIS', -0.15, (x, c) => hearts(x, PRAIA, headP(c, 0.6), 0.7, 0.8)));
  // 25.39 "Na praia, rindo." — the whole photo world: crane down over the sand, the family laughing together, the sea behind
  at(25.39, 'praia', x => { const s = PRAIA; photoLook(); famPhoto(x, 'base', { direct: true }); const k = eio(x.u); camAt(x, V(3.0, 7.6, 15.5).lerp(V(1.4, 5.0, 12.5), k), V(0, 3.4, 0).lerp(V(0, 3.8, 0), k), 46); for (const c of [PH.DAD, PH.MOM, PH.N, PH.SIS]) needH(x, c); return s; });
  // 25.98 "É a foto mais feliz da casa." — back in the room: HIM in front of the photo, hand on the heart, little hearts rising
  at(25.98, 'feliz', x => { const s = SALA; const T_ = x.t; put(x, s, N, 3.6, -7.7, -0.35); alive(N, T_); const g = gestW(x.L, 0.25, 9, 0.4); pose15(N, 'chest', g, T_); N.setFace({ eyes: 'happy', mouth: 'grin', blush: 0.8 }); lookTo(N, camera.position, 0.5);
    hearts(x, s, headP(N, 0.4), sm(seg(x.L, 0.5, 1.0)), 1.0); livePhoto(x, 'beach', PRAIA); famPhoto(x, 'base');
    camPath(x, V(6.4, 5.6, 1.6), V(5.6, 5.8, -0.2), V(1.6, 5.4, -9.0), V(1.8, 5.6, -9.0), 46); needH(x, N); need(x, () => RM.photo.clone(), 'foto', { noOcc: true }); return s; });
  // ======================= PART 2 (28.0 – 59.7 s) =======================
  // wall calendar in the living room (left wall, between the window and the clock): weekday on the band, day number, month below; flips on the cut
  const CALP = V(-14.5, 5.9, 4.4);
  const calShot = (from, to, o = {}) => x => { const s = SALA; const cal = P.cal; s.add(cal); cal.position.copy(CALP); cal.rotation.y = Math.PI / 2; cal.scale.setScalar(0.45);
    cal.set({ top: from[0], big: from[1], sub: 'DEZEMBRO', band: '#2a62d8' }, { top: to[0], big: to[1], sub: 'DEZEMBRO', band: o.band || '#e8283a', circle: !!o.circle }, eio(seg(x.L, 0.1, 0.42)));
    if (o.sun) { tint(1.08, 1.0, 0.88); } livePhoto(x, 'beach', PRAIA); famPhoto(x, o.st || 'mon');
    camPath(x, CALP.clone().add(V(6.6, 0.2, -1.2)), CALP.clone().add(V(4.4, 0.0, -0.5)), CALP.clone().add(V(0, -0.2, 0)), CALP.clone().add(V(0, -0.1, 0)), 42, { punch: 0.42, pk: 0.06 }); need(x, () => CALP.clone(), 'calendario', { noOcc: true }); return s; };
  // HIM standing ON the sofa cushion (feet at the cushion top) to be at the photo's height
  const SOFA_Y = 1.5;
  // 28.02 "Na segunda," — the calendar flips to SEGUNDA 8
  at(28.02, 'segunda', calShot(['DOMINGO', '7'], ['SEGUNDA', '8']));
  // 28.98 "eu reparei numa sombra" — HIM in front of the sofa, leaning toward the photo, squinting, hand on chin
  at(28.98, 'reparei', x => { const s = SALA; const T_ = x.t; put(x, s, N, 1.6, -8.0, Math.PI - 0.25); alive(N, T_); const g = gestW(x.L, 0.2, 9, 0.4); pose15(N, 'think', g, T_, { face: false }); N.setFace({ eyes: 'squeeze', mouth: 'flat', brow: 0.4 }); N.torso.rotation.x += 0.18 * g; N.head.rotation.x += -0.3;
    livePhoto(x, 'beach', PRAIA); famPhoto(x, 'mon'); camAt(x, V(6.5, 5.8, -9.6).lerp(V(6.0, 5.6, -9.2), eio(x.u)), headP(N, -0.3), 42); needH(x, N); return s; });
  // 30.36 "no fundo, perto do mar." — inside the photo: past the laughing family, a dark figure at the water's edge, back turned
  at(30.36, 'fundo', x => { const s = PRAIA; const T_ = x.t; photoLook(); const G = famPhoto(x, 'mon', { direct: true }); for (const c of [PH.DAD, PH.MOM, PH.N, PH.SIS]) c.noFrame = true; G.noFrame = true;
    const k = eio(x.u); camAt(x, V(-3.2, 2.6, 4.6).lerp(V(-5.6, 2.8, -6.0), k), V(-8.4, 3.4, -28).lerp(V(-9.0, 3.2, -28.6), k), 38); bokeh.uniforms.aperture.value = 0.0003; need(x, () => G.root.position.clone().add(V(0, 3.2, 0)), 'sombra', { noOcc: true }); return s; });
  // 31.93 "Achei que era sujeira no vidro." — HIM shrugs, "?" pops
  at(31.93, 'sujeira', x => { const s = SALA; const T_ = x.t; put(x, s, N, 1.2, -8.0, Math.PI - 0.15); alive(N, T_); const g = gestW(x.L, 0.3, 9, 0.35); pose15(N, 'shrug', g, T_, { face: false }); N.setFace({ eyes: 'normal', mouth: 'wavy', brow: -0.5 }); N.head.rotation.x -= 0.2; qq(x, s, N, 0.5);
    livePhoto(x, 'beach', PRAIA); famPhoto(x, 'mon'); camAt(x, V(-4.0, 5.6, -9.4).lerp(V(-3.6, 5.4, -9.0), eio(x.u)), headP(N, -0.3), 42); needH(x, N); return s; });
  // 33.51 "Limpei." — HIM climbs on the sofa and rubs the glass with a yellow cloth (circles); a little sparkle
  at(33.51, 'limpei', x => { const s = SALA; const T_ = x.t; put(x, s, N, 1.3, -10.6, Math.PI / 2 + 0.3, SOFA_Y); N.allowObst = new Set(['sofá']); alive(N, T_); N.setFace({ eyes: 'squeeze', mouth: 'grimace', sweat: 0.6 });
    const a = T_ * 9; const tp = V(1.9 + 0.4 * Math.cos(a), 6.6 + 0.35 * Math.sin(a), RM.photo.z + 0.62); reach(N, N.armR, tp, sm(seg(x.L, 0, 0.2))); N.torso.rotation.x += 0.1; lookTo(N, tp.clone().lerp(camera.position, 0.5 * sm(seg(x.L, 0.3, 0.6))), 0.6);
    const cl_ = P.cloth; s.add(cl_); cl_.position.copy(palm(N, 'R')).add(V(0, 0, -0.18)); cl_.rotation.set(Math.PI / 2, 0, a * 0.2); sparks(x, s, V(1.9, 6.6, RM.photo.z + 0.5), { r: 0.9, size: 0.25, amt: 0.7, up: 0.8 });
    livePhoto(x, 'beach', PRAIA); famPhoto(x, 'mon'); camPath(x, V(7.8, 6.0, -8.6), V(7.0, 6.2, -9.4), V(1.6, 6.0, -11.0), V(1.6, 6.2, -11.2), 46); needH(x, N); return s; });
  // 34.21 "Ela continuou lá." — the clean glass shines… and the dark figure is STILL there (close on that corner of the photo)
  at(34.21, 'continuou', x => { const s = PRAIA; photoLook(); const G = famPhoto(x, 'mon', { direct: true }); for (const c of [PH.DAD, PH.MOM, PH.N, PH.SIS]) c.noFrame = true; G.noFrame = true;
    const k = eio(x.u); camAt(x, V(-6.5, 4.6, 2.0).lerp(V(-6.0, 4.2, -5.0), k), V(-9.2, 3.0, -29).lerp(V(-9.2, 3.2, -29), k), 30); grade.vig.value = 0.7; bokeh.uniforms.aperture.value = 0.0003; need(x, () => G.root.position.clone().add(V(0, 3.2, 0)), 'sombra', { noOcc: true }); return s; });
  // 35.34 "Na quarta," — calendar: QUARTA 10
  at(35.34, 'quarta', calShot(['TERÇA', '9'], ['QUARTA', '10'], { st: 'wed' }));
  // 35.91 "a sombra estava um passo mais perto," — inside: the figure has come up the beach and TAKES A STEP, right behind the kids
  at(35.91, 'passo', x => { const s = PRAIA; const T_ = x.t; photoLook(); const G = famPhoto(x, 'wed', { direct: true }); for (const c of [PH.DAD, PH.MOM, PH.SIS]) c.noFrame = true; G.noFrame = true;
    G.root.position.z = -5.6 + 1.4 * eio(seg(x.L, 0.85, 1.45)); G.hip.position.y += 0.12 * Math.sin(Math.PI * seg(x.L, 0.85, 1.45)); G.legR.piv.rotation.x += -0.5 * Math.sin(Math.PI * seg(x.L, 0.85, 1.45));
    x.noBg = true; shot(x, V(-0.4, 3.6, -2.5), V(0.25, 0.45, 1), 12.0, 44, { push: 0.16, punch: 1.05, pk: 0.08 }); PH.N.noFrame = true; need(x, () => G.root.position.clone().add(V(0, 4.4, 0)), 'sombra', { noOcc: true }); return s; });
  // 37.91 "logo atrás do meu ombro." — HIM in front of the photo, facing us; behind/above him the figure stands right at photo-HIM's shoulder; he glances back, scared
  at(37.91, 'ombro', x => { const s = SALA; const T_ = x.t; put(x, s, N, 2.0, -7.9, 0.15); alive(N, T_); const g = sm(seg(x.L, 0.45, 0.85)); N.head.rotation.y += 0.85 * g; N.torso.rotation.y += 0.2 * g; N.setFace(g > 0.4 ? { eyes: 'shock', mouth: 'grimace', look: [1, 0], sweat: 1 } : { eyes: 'normal', mouth: 'flat' });
    livePhoto(x, 'beach', PRAIA); famPhoto(x, 'wed'); camPath(x, V(3.4, 4.6, -1.2), V(3.1, 4.8, -2.2), V(1.2, 4.9, -9.2), V(1.1, 5.1, -9.6), 50); needH(x, N); need(x, () => RM.photo.clone(), 'foto', { noOcc: true }); return s; });
  // 39.20 "Na quinta," — calendar: QUINTA 11
  at(39.20, 'quinta', calShot(['QUARTA', '10'], ['QUINTA', '11'], { st: 'wed' }));
  // 39.92 "a minha irmã não quis mais passar pela sala." — the little sister stops at the hall door, arms crossed, shaking her head; HIM inside invites her in
  const DOORP = V(15.6, 0, RM.door.z);
  at(39.92, 'irma2', x => { const s = SALA; const T_ = x.t; put(x, s, SIS, 17.4, RM.door.z - 0.2, -Math.PI / 2 - 0.2); alive(SIS, T_); pose15(SIS, 'crossArms', gestW(x.L, 0.15, 9, 0.35), T_, { face: false }); SIS.setFace({ eyes: 'angry', mouth: 'frown', brow: 1 }); headShake(SIS, x.L, sm(seg(x.L, 0.6, 1.2)) * (1 - sm(seg(x.L, 1.9, 2.3))));
    put(x, s, N, 9.6, 2.6, Math.PI / 2 + 0.35); alive(N, T_ + 1); pose15(N, 'inviteIn', gestW(x.L, 0.4, 9, 0.4), T_); N.noFrame = true;
    livePhoto(x, 'beach', PRAIA); famPhoto(x, 'wed'); camPath(x, V(9.2, 4.4, 8.6), V(10.4, 4.2, 7.6), V(16.8, 3.4, 4.4), V(17.0, 3.4, 4.6), 44); needH(x, SIS); return s; });
  // 42.43 "Disse que o homem da foto" — close on her: pointing into the room, scared, talking
  at(42.43, 'disse', x => { const s = SALA; const T_ = x.t; put(x, s, SIS, 17.4, RM.door.z - 0.2, -Math.PI / 2 - 0.2); alive(SIS, T_); const g = gestW(x.L, 0.25, 9, 0.35); SIS.root.updateMatrixWorld(true); reach(SIS, SIS.armR, SIS.torso.localToWorld(V(-0.9, 1.7, 1.6)), g); talk(SIS, T_, 1); SIS.setFace({ eyes: 'circle', brow: -0.8, sweat: 1 });
    livePhoto(x, 'beach', PRAIA); famPhoto(x, 'wed'); camAt(x, V(13.6, 4.2, 6.6).lerp(V(14.1, 4.1, 6.2), eio(x.u)), headP(SIS, -0.4), 42); needH(x, SIS); return s; });
  // 43.56 "ficava olhando para ela." — inside the photo: the dark figure's head slowly turns over its shoulder… toward us
  at(43.56, 'olhando', x => { const s = PRAIA; const T_ = x.t; photoLook(); const k = eio(seg(x.L, 0.15, 1.1)); const G = famPhoto(x, 'thu', { direct: true, look: k }); for (const c of [PH.DAD, PH.MOM, PH.N, PH.SIS]) c.noFrame = true;
    shot(x, V(-0.2, 4.2, -2.0), V(0.3, 0.2, 1), 12.0, 40, { push: 0.22 }); grade.vig.value = 0.75; tint(0.98, 0.96, 1.04); need(x, () => headP(G, -0.3), 'sombra', { noOcc: true }); return s; });
  // 44.88 "Mas tinha coisas que eu nunca tinha juntado." — HIM sitting on the sofa arm-rest area, hand on chin, thinking hard; "?" above
  at(44.88, 'juntado', x => { const s = SALA; const T_ = x.t; put(x, s, N, -2.4, RM.sofa.z + 0.6, 0); sit15(N, 1.3, 1); N.allowObst = new Set(['sofá']); lap(N, 1); alive(N, T_); const g = gestW(x.L, 0.4, 9, 0.4); pose15(N, 'think', g, T_); N.setFace({ eyes: 'normal', mouth: 'flat', brow: 0.4, look: [0.6, -0.6] }); qq(x, s, N, 0.9, 1.2);
    livePhoto(x, 'beach', PRAIA); famPhoto(x, 'wed'); faceShot(x, N, 6.0, 0.35, 0.12, 44, { push: 0.12, orb: -0.06 }); needH(x, N); return s; });
  // 47.21 "O meu avô tirou todas as fotos da família." — FLASHBACK: grandpa on the beach, the old camera at his chest; he looks down into it… FLASH on "tirou"
  const vovoCam = (x, s, c, fl0, o = {}) => { c.root.updateMatrixWorld(true); const cp = c.torso.localToWorld(V(0, 1.05, 1.05)); const cm = P.camOld; s.add(cm); cm.position.copy(cp); cm.rotation.set(0, c.root.rotation.y, 0); cm.scale.setScalar(0.85);
    reach(c, c.armR, c.torso.localToWorld(V(-0.62, 0.95, 1.05)), 1); reach(c, c.armL, c.torso.localToWorld(V(0.62, 0.95, 1.05)), 1); const fk = x.L > fl0 ? 1 - seg(x.L, fl0, fl0 + 0.3) : 0; cm.userData.flash(fk); if (o.flash !== false) flash(x, fl0, 0.45, 0.25);
    x.blobs.push({ obj: cm, center: () => cm.position.clone(), r: 0.45, hold: { [c.name]: 'R' }, allow: new Set([c.name]) }); return cm; };
  at(47.21, 'avo', x => { const s = PRAIA; const T_ = x.t; flashback(); put(x, s, VO, 0.4, 9.0, Math.PI - 0.12); alive(VO, T_); const lk = x.L < 0.55 ? 1 : 1 - sm(seg(x.L, 0.85, 1.2)); VO.head.rotation.x += 0.25 * lk; VO.setFace(lk > 0.5 ? { eyes: 'closed', mouth: 'smile' } : { eyes: 'happy', mouth: 'grin' }); vovoCam(x, s, VO, 0.61);
    for (const [c, px, pz, ry] of [[DAD, -2.6, -0.6, 0.15], [MOM, 2.4, -0.6, -0.15]]) { put(x, s, c, px, pz, ry); alive(c, T_); c.setFace({ eyes: 'happy', mouth: 'grin' }); c.noFrame = true; }
    shot(x, headP(VO, -0.8), V(0.5, 0.02, -1), 6.6, 42, { push: 0.14, orb: 0.05 }); needH(x, VO); return s; });
  // 48.40 "todas as fotos da família." — FLASHBACK montage: grandpa in the square photographing the kids blowing… (birthday-ish wave), flash
  at(48.40, 'todas', x => { const s = W_; const T_ = x.t; flashback(); sunAt(V(0, 0, 30)); wput(x, VO, 2.6, 36.5, Math.PI + 0.35); alive(VO, T_); VO.setFace({ eyes: 'happy', mouth: 'grin' }); vovoCam(x, s, VO, 0.9);
    wput(x, N, -2.0, 29.5, 0.2); wput(x, SIS, 2.1, 29.2, -0.1); alive(N, T_); alive(SIS, T_ + 1); pose15(N, 'cheer', gestW(x.L, 0.2, 9, 0.35), T_); pose15(SIS, 'cheer', gestW(x.L, 0.35, 9, 0.35), T_ + 1);
    for (const c of [N, SIS]) c.noFrame = true; camPath(x, V(-0.8, 4.6, 25.2), V(-0.2, 4.8, 26.4), V(2.4, 4.6, 36.5), V(2.4, 4.8, 36.5), 46); needH(x, VO); return s; });
  // 49.92 "Todas." — the hallway: a whole wall of family photos (camera glides along it)
  at(49.92, 'galeria', x => { const s = CORR; const k = eio(x.u); camAt(x, V(1.6, 7.6, 9.5).lerp(V(1.2, 8.2, 3.0), k), V(-6.4, 8.0, 0.5).lerp(V(-6.4, 8.6, -5.5), k), 50); need(x, () => V(-6.2, 8.9, -2.6), 'fotos', { noOcc: true }); return s; });
  // 50.50 "E ele não aparece em nenhuma." — HIM walks along the gallery looking at each photo; grandpa in none of them
  at(50.50, 'nenhuma', x => { const s = CORR; const T_ = x.t; put(x, s, N, -3.2, -1.0, Math.PI); walkPath(N, x.L, 0, 1.9, [-3.6, 3.0], [-3.6, -2.6]); alive(N, T_); lookTo(N, V(-6.6, 5.6, N.root.position.z - 1.5), 0.8); N.setFace({ eyes: 'sad', mouth: 'frown', brow: -0.6 }); headShake(N, x.L, 0.35 * sm(seg(x.L, 1.0, 1.4)));
    const k = eio(x.u); camAt(x, V(0.6, 5.6, -6.0).lerp(V(0.4, 5.8, -8.4), k), headP(N, -1.0).lerp(V(-6.4, 6.0, -1.0), 0.35), 50); needH(x, N); return s; });
  // 52.46 "A câmera velha dele continua pendurada no corredor," — push-in on grandpa's old camera hanging from its hook; dust motes in the lamp light
  at(52.46, 'camera', x => { const s = CORR; const cp = HL.cam.clone(); sparks(x, s, cp.clone().add(V(0.8, 0.6, 0)), { r: 1.6, size: 0.12, amt: 0.45, up: 2.4, speed: 0.12, col: '#fff0c8' });
    camAt(x, cp.clone().add(V(7.0, 1.3, -2.0)).lerp(cp.clone().add(V(4.4, 0.8, -1.2)), eio(x.u)), cp.clone().add(V(0, 0.3, 0)), 34); grade.vig.value = 0.55; warm(1); need(x, () => cp.clone(), 'camera', { noOcc: true }); return s; });
  // 55.24 "do jeito que ele deixou." — HIM stands by it, looks at it with a sad little smile (camera slowly orbits)
  at(55.24, 'deixou', x => { const s = CORR; const T_ = x.t; put(x, s, N, -4.2, 9.6, Math.PI - 0.35); alive(N, T_); lookTo(N, camera.position, 0.5); N.setFace({ eyes: 'sad', mouth: 'smile', brow: -0.5 }); pose15(N, 'chest', gestW(x.L, 0.25, 9, 0.4) * 0.8, T_, { face: false });
    camAt(x, V(-1.6, 5.8, 2.5).lerp(V(-2.0, 5.8, 3.6), eio(x.u)), V(-4.8, 5.0, 10.2), 44); warm(1); needH(x, N); need(x, () => HL.cam.clone(), 'camera', { noOcc: true }); return s; });
  // 56.17 "E sexta-feira" — calendar: SEXTA 12, circled
  at(56.17, 'sexta', calShot(['QUINTA', '11'], ['SEXTA', '12'], { circle: true, st: 'wed' }));
  // 57.48 "fazia um ano que ele tinha partido." — grandpa's empty armchair, his crooked cap resting on the cushion; dust in a beam of light
  at(57.48, 'partido', x => { const s = SALA; const ch = RM.chair; const capP = V(ch.x, 1.72, ch.z).add(V(Math.sin(-0.75) * 0.25, 0, Math.cos(-0.75) * 0.25)); const cp = P.capChair; s.add(cp); cp.position.copy(capP).add(V(0, -1.02, 0)); cp.rotation.set(0.1, -0.75 + 0.5, 0.12);
    sparks(x, s, V(ch.x, 3.4, ch.z), { r: 2.0, size: 0.12, amt: 0.4, up: 3, speed: 0.1, col: '#fff0c8' }); livePhoto(x, 'beach', PRAIA); famPhoto(x, 'wed');
    camAt(x, V(ch.x - 6.0, 5.0, ch.z + 7.6).lerp(V(ch.x - 4.6, 4.2, ch.z + 5.8), eio(x.u)), V(ch.x, 2.2, ch.z), 46); grade.vig.value = 0.6; grade.sat.value = 1.2; need(x, () => capP.clone(), 'bone', { noOcc: true }); return s; });
  // ======================= PART 3 (59.7 – 82.5 s) =======================
  // 59.68 "Na sexta, a figura levantou a mão" — inside: the figure stands beside mom (profile) and slowly RAISES its hand
  at(59.68, 'levantou', x => { const s = PRAIA; const T_ = x.t; photoLook(); const h = 0.55 * eio(seg(x.L, 0.95, 1.9)); const G = famPhoto(x, 'fri', { direct: true, h }); for (const c of [PH.DAD, PH.N, PH.SIS]) c.noFrame = true; G.noFrame = true;
    shot(x, V(1.8, 4.2, -1.2), V(-0.3, 0.08, 1), 11.0, 44, { push: 0.12, orb: -0.05 }); grade.vig.value = 0.7; needH(x, PH.MOM); need(x, () => palm(G, 'R'), 'mao', { noOcc: true, box: [-0.86, 0.86, -0.75, 0.9] }); return s; });
  // 61.91 "e colocou no ombro da minha mãe." — closer: the dark hand lands on mom's shoulder (on "colocou"); photo-mom keeps smiling
  at(61.91, 'colocou', x => { const s = PRAIA; const T_ = x.t; photoLook(); const h = 0.55 + 0.45 * eio(seg(x.L, 0.0, 0.5)); const G = famPhoto(x, 'fri', { direct: true, h }); for (const c of [PH.DAD, PH.N, PH.SIS]) c.noFrame = true; G.noFrame = true;
    x.noBg = true; const sh = () => palm(G, 'R').lerp(headP(PH.MOM, 0), 0.3); shot(x, sh(), V(-0.15, 0.9, 0.8), 7.5, 40, { push: 0.16, punch: 0.05, pk: 0.06 }); grade.vig.value = 0.7; needH(x, PH.MOM); need(x, () => palm(G, 'R'), 'mao', { noOcc: true }); return s; });
  // 63.86 "Ela viu." — the real MOM, in front of the photo, stops dead: eyes wide
  const momAtPhoto = (x, s) => { put(x, s, MOM, -1.6, -7.7, 0.25); alive(MOM, x.t); return MOM; };
  at(63.86, 'viu', x => { const s = SALA; const T_ = x.t; momAtPhoto(x, s); const k = x.L > 0.42; MOM.setFace(k ? { eyes: 'wide', mouth: 'smallo', brow: -0.3 } : { eyes: 'normal', mouth: 'flat' }); MOM.head.rotation.y += 0.7 * sm(seg(x.L, 0.3, 0.6)); MOM.head.rotation.x -= 0.18 * sm(seg(x.L, 0.3, 0.6));
    livePhoto(x, 'beach', PRAIA); famPhoto(x, 'fri'); camPath(x, V(-0.2, 4.8, -2.2), V(-0.4, 5.2, -3.0), V(-0.8, 5.4, -8.6), V(-0.8, 5.8, -9.2), 50, { punch: 0.45, pk: 0.08 }); needH(x, MOM); need(x, () => RM.photo.clone(), 'foto', { noOcc: true }); return s; });
  // 64.92 "Ficou parada." — she is frozen; the camera slowly circles her (only the camera moves); a held breath
  at(64.92, 'parada', x => { const s = SALA; momAtPhoto(x, s); MOM.head.rotation.y += 0.7; MOM.head.rotation.x -= 0.18; MOM.setFace({ eyes: 'wide', mouth: 'flat', brow: -0.3 }); livePhoto(x, 'beach', PRAIA); famPhoto(x, 'fri');
    shot(x, headP(MOM, -0.4), front(MOM, 0.7, 0.05), 5.0, 42, { push: 0.05, orb: 0.22 }); grade.vig.value = 0.55; needH(x, MOM); return s; });
  // 65.82 "E começou a chorar." — tears well up and run (blue streams), her chin trembles
  at(65.82, 'chorar', x => { const s = SALA; const T_ = x.t; momAtPhoto(x, s); MOM.head.rotation.y += 0.7; const c = sm(seg(x.L, 0.2, 1.0)); MOM.setFace({ eyes: 'sad', mouth: 'wavy', brow: -1, cry: c, drops: x.t * 0.5 }); MOM.head.rotation.z += 0.02 * Math.sin(T_ * 30) * c; MOM.head.rotation.x += 0.12 * c;
    livePhoto(x, 'beach', PRAIA); famPhoto(x, 'fri'); faceShot(x, MOM, 3.8, 0.75, 0.04, 40, { push: 0.16 }); needH(x, MOM); return s; });
  // 67.08 "Não de medo." — through the tears… a smile; hand on her heart
  at(67.08, 'medo', x => { const s = SALA; const T_ = x.t; momAtPhoto(x, s); MOM.head.rotation.y += 0.55; const g = gestW(x.L, 0.15, 9, 0.4); pose15(MOM, 'chest', g, T_, { face: false }); MOM.setFace({ eyes: 'happy', mouth: 'smile', cry: 1, drops: x.t * 0.5, blush: 0.6 });
    livePhoto(x, 'beach', PRAIA); famPhoto(x, 'fri'); faceShot(x, MOM, 4.4, 0.6, 0.06, 42, { push: 0.12, orb: -0.08 }); warm(1); needH(x, MOM); return s; });
  // 67.80 "Ela disse baixinho." — very close: she whispers (small mouth moving)
  at(67.80, 'baixinho', x => { const s = SALA; const T_ = x.t; momAtPhoto(x, s); MOM.head.rotation.y += 0.55; pose15(MOM, 'chest', 1, T_, { face: false }); MOM.setFace({ eyes: 'sad', mouth: 'smile', cry: 1, drops: x.t * 0.5 }); talk(MOM, T_, x.L > 0.08 ? 0.45 : 0); MOM.head.rotation.x += 0.1;
    livePhoto(x, 'beach', PRAIA); famPhoto(x, 'fri'); faceShot(x, MOM, 3.0, 0.5, 0.02, 40, { push: 0.1 }); warm(1); needH(x, MOM); return s; });
  // 68.86 "Eu conheço esse jeito…" — she lifts her own hand to her shoulder, exactly where the hand in the photo is
  at(68.86, 'conheco', x => { const s = SALA; const T_ = x.t; momAtPhoto(x, s); MOM.head.rotation.y += 0.3; MOM.head.rotation.z += 0.18 * sm(seg(x.L, 0.3, 0.9)); MOM.root.updateMatrixWorld(true); reach(MOM, MOM.armL, MOM.torso.localToWorld(V(-0.62, 2.25, 0.32)), sm(seg(x.L, 0.05, 0.6)), { out: 1.4 }); talk(MOM, T_, x.L < 1.1 ? 0.4 : 0); MOM.setFace({ eyes: 'happy', mouth: 'smile', cry: 0.8, drops: x.t * 0.5 });
    livePhoto(x, 'beach', PRAIA); famPhoto(x, 'fri'); faceShot(x, MOM, 5.0, -0.25, 0.05, 42, { push: 0.12, orb: 0.06 }); warm(1); needH(x, MOM); return s; });
  // 70.17 "…de segurar o ombro." — inside: the dark hand resting on photo-mom's shoulder, a soft warm glow around it
  at(70.17, 'segurar', x => { const s = SALA; const T_ = x.t; momAtPhoto(x, s); const g = gestW(x.L, 0.1, 9, 0.45); pose15(MOM, 'chest', g, T_, { face: false }); MOM.head.rotation.z += 0.22 * g; MOM.head.rotation.y -= 0.25 * g;
    MOM.setFace({ eyes: 'happy', mouth: 'smile', cry: 0.8, drops: x.t * 0.5, blush: 0.5 }); livePhoto(x, 'beach', PRAIA); famPhoto(x, 'fri'); 
    faceShot(x, MOM, 6.2, -0.4, 0.02, 42, { push: 0.12, orb: -0.06 }); warm(1.2); needH(x, MOM); return s; });
  // 71.12 "Então eu entendi." — HIM at the door of the room: it clicks — eyes go wide, "!" pops, a little golden sparkle
  at(71.12, 'entendi', x => { const s = SALA; const T_ = x.t; put(x, s, N, 8.4, 0.6, -2.0); alive(N, T_); startle(N, x.L, 0.55, 0.6); const k = x.L > 0.55; N.setFace(k ? { eyes: 'shock', mouth: 'o', browUp: 1 } : { eyes: 'normal', mouth: 'flat', brow: 0.3 }); pose15(N, 'think', 1 - sm(seg(x.L, 0.5, 0.8)), T_, { face: false }); ex(x, s, N, 0.6);
    if (k) sparks(x, s, headP(N, 0.6), { r: 1.2, size: 0.25, amt: 0.8, up: 1.4 }); livePhoto(x, 'beach', PRAIA); famPhoto(x, 'fri'); faceShot(x, N, 5.2, 0.3, 0.08, 42, { push: 0.1, punch: 0.6, pk: 0.14 }); needH(x, N); return s; });
  // 72.31 "Ele não estava invadindo a foto." — inside, wide and gentle: the figure just standing with the family, hand on mom's shoulder, warm light
  at(72.31, 'invadindo', x => { const s = PRAIA; photoLook(); const G = famPhoto(x, 'fri', { direct: true, h: 1 }); G.dark(0.85); for (const c of [PH.DAD, PH.SIS, PH.N]) c.noFrame = true; G.noFrame = true; sparks(x, s, G.root.position.clone().add(V(0, 3.5, 0)), { r: 2.2, size: 0.16, amt: 0.4, up: 3, speed: 0.15 });
    const k = eio(x.u); camAt(x, V(-2.4, 6.0, 15.0).lerp(V(-1.4, 5.2, 12.0), k), V(0.8, 4.0, -1.4), 42); warm(1.2); needH(x, PH.MOM); need(x, () => headP(G, -0.3), 'figura', { noOcc: true }); return s; });
  // 74.05 "Estava entrando nela pela primeira vez." — the living room: golden light pours INTO the photo frame (a stream of sparks into the glass)
  at(74.05, 'entrando', x => { const s = SALA; const P0 = RM.photo.clone(); livePhoto(x, 'beach', PRAIA); const G = famPhoto(x, 'fri', { h: 1 }); G.dark(0.7); const k = sm(seg(x.L, 0.2, 1.0));
    stream(x, s, V(7.5, 8.5, 2.0), P0.clone().add(V(0.5, 0, 0.3)), k, { arc: 2.2, speed: 0.6 }); glowAt(x, s, P0.clone().add(V(0, 0, 0.4)), 0.35 * k, 6.5, '#ffd890');
    camPath(x, V(3.0, 6.2, 5.0), V(1.2, 6.8, -0.8), P0.clone().add(V(0.5, -0.6, 0)), P0.clone(), 46); warm(1.2); need(x, () => P0.clone(), 'foto', { noOcc: true }); return s; });
  // 76.58 "Ele passou a vida inteira do outro lado da câmera." — FLASHBACK on the beach: the family poses; the camera travels behind the tripod… and there he is
  const tripodAt = (x, s, p, ry) => { const tp = P.tripod; s.add(tp); tp.position.copy(p); tp.rotation.y = ry; x.blobs.push({ obj: tp, center: () => tp.position.clone().add(V(0, 4.5, 0)), r: 0.6, allow: new Set([VO.name]) }); return tp; };
  const flashFam = (x, s, T_) => { for (const [c, px, pz, ry, ps] of [[DAD, -2.6, -0.4, 0.14, 'hips'], [MOM, 2.6, -0.4, -0.14, 'chest'], [N, -1.75, 2.1, 0.12, 'waveR'], [SIS, 1.75, 2.3, -0.12, 'wave']]) { put(x, s, c, px, pz, ry); alive(c, T_ + px); pose15(c, ps, 1, T_); c.setFace({ eyes: 'happy', mouth: 'grin' }); } };
  at(76.58, 'vida', x => { const s = PRAIA; const T_ = x.t; flashback(); flashFam(x, s, T_); for (const c of [DAD, MOM, N, SIS]) c.noFrame = true; const tp = tripodAt(x, s, V(0.4, 0, 13.5), Math.PI); put(x, s, VO, 0.9, 15.2, Math.PI - 0.1); alive(VO, T_); VO.root.updateMatrixWorld(true);
    tp.userData.cam.updateMatrixWorld(true); const cw = tp.userData.cam.getWorldPosition(V(0, 0, 0)); reach(VO, VO.armR, cw.clone().add(V(-0.5, 0.1, 0.3)), 1); VO.head.rotation.x += 0.15; VO.setFace({ eyes: 'happy', mouth: 'smile' }); VO.allowObst = new Set(['tripe']);
    const k = eio(x.u); camAt(x, V(-4.5, 4.4, 5.5).lerp(V(-3.8, 5.0, 21.5), k), V(0, 4.0, 2).lerp(V(0.8, 4.8, 15.0), k), 46); if (x.u > 0.85) needH(x, VO); else VO.noFrame = true; return s; });
  // 79.67 "Mandando a gente sorrir," — grandpa beside the tripod: big grin, both thumbs up "SORRIAM!"; the family grins back; FLASH
  at(79.67, 'sorrir', x => { const s = PRAIA; const T_ = x.t; flashback(); flashFam(x, s, T_); for (const c of [DAD, MOM, N, SIS]) c.noFrame = true; const tp = tripodAt(x, s, V(0.4, 0, 13.5), Math.PI); put(x, s, VO, -2.0, 14.6, Math.PI + 0.35); alive(VO, T_);
    const g = gestW(x.L, 0.1, 9, 0.35); pose15(VO, 'cheer', g, T_, { face: false }); VO.setFace({ eyes: 'happy', mouth: 'mega', grin: 1 }); tp.userData.cam.userData.flash(x.L > 0.85 ? 1 - seg(x.L, 0.85, 1.1) : 0); flash(x, 0.85, 0.4, 0.25);
    faceShot(x, VO, 6.4, -0.2, 0.08, 44, { push: 0.12, orb: 0.06 }); needH(x, VO); return s; });
  // 80.84 "sem nunca aparecer." — the hallway gallery again, close: every photo has the family… none has him (slow sad pan, cooler light)
  at(80.84, 'aparecer', x => { const s = CORR; const k = eio(x.u); camAt(x, V(-1.8, 5.4, 4.2).lerp(V(-2.0, 5.6, -0.6), k), V(-6.4, 5.0, 2.6).lerp(V(-6.4, 5.1, -2.2), k), 42); cool(0.8); grade.sat.value = 1.15; need(x, () => V(-6.2, 5.0, 2.6 - 4.8 * k), 'fotos', { noOcc: true }); return s; });
  // ======================= PART 4 (82.5 – 100.74 s) =======================
  // 82.48 "No sábado de manhã," — calendar SÁBADO 13; morning sun
  at(82.48, 'sabado', calShot(['SEXTA', '12'], ['SÁBADO', '13'], { sun: true, band: '#f48a1a', st: 'fri' }));
  // 83.65 "a figura tinha se virado para frente." — inside: the figure (now in the middle) slowly TURNS to face us, still dark
  at(83.65, 'virado', x => { const s = PRAIA; const T_ = x.t; photoLook(); const tu = eio(seg(x.L, 0.15, 1.45)); const G = famPhoto(x, 'sat', { direct: true, turn: tu, lit: 0 }); for (const c of [PH.DAD, PH.MOM, PH.N, PH.SIS]) c.noFrame = true; G.noFrame = tu < 0.5;
    shot(x, headP(G, -0.8), V(0.05, 0.06, 1), 7.4, 40, { push: 0.14 }); grade.vig.value = 0.7; need(x, () => headP(G, -0.3), 'figura', { noOcc: true }); return s; });
  // 85.35 "Era o meu avô." — the darkness melts off in a golden shimmer: it's GRANDPA — crooked cap, round glasses, smile
  at(85.35, 'eravo', x => { const s = PRAIA; const T_ = x.t; photoLook(); const lit = eio(seg(x.L, 0.25, 0.75)); const G = famPhoto(x, 'sat', { direct: true, turn: 1, lit }); for (const c of [PH.DAD, PH.MOM, PH.N, PH.SIS]) c.noFrame = true;
    const hp = headP(G, -0.6); sparks(x, s, hp.clone().add(V(0, -1.2, 0)), { r: 1.8, size: 0.32, amt: Math.sin(Math.PI * cl(lit)) + 0.2, up: 4, speed: 0.5 }); glowAt(x, s, hp.clone().add(V(0, -0.6, 0.6)), 0.5 * Math.sin(Math.PI * lit), 5, '#ffd890'); flash(x, 0.62, 0.22, 0.3);
    faceShot(x, G, 5.0, 0, 0.06, 40, { push: 0.12, punch: 0.62, pk: 0.12 }); warm(1.3); needH(x, G); return s; });
  // 86.72 "Bem no meio de todo mundo." — wide: grandpa in the middle, arms around mom and dad, kids in front; everyone beaming; hearts
  at(86.72, 'meio', x => { const s = PRAIA; const T_ = x.t; photoLook(); const hg = sm(seg(x.L, 0.05, 0.7)); const G = famPhoto(x, 'sat', { direct: true, turn: 1, lit: 1, hug: hg }); for (const c of [PH.DAD, PH.MOM]) { c.noCollide = new Set([G.name]); } G.noCollide = new Set([PH.DAD.name, PH.MOM.name]);
    hearts(x, s, headP(G, 0.8), sm(seg(x.L, 0.5, 1.0)), 2.4); const k = eio(x.u); camAt(x, V(0.6, 7.6, 19.5).lerp(V(0.3, 5.6, 17.0), k), V(0, 3.9, 0), 50); warm(1); for (const c of [G, PH.DAD, PH.MOM, PH.N, PH.SIS]) needH(x, c); return s; });
  // 88.43 "Com o boné torto" — close on his crooked cap; he gives the head a little proud tilt
  at(88.43, 'bone', x => { const s = PRAIA; const T_ = x.t; photoLook(); const G = famPhoto(x, 'sat', { direct: true, turn: 1, lit: 1, hug: 1 }); for (const c of [PH.DAD, PH.MOM, PH.N, PH.SIS]) c.noFrame = true; for (const c of [PH.DAD, PH.MOM]) c.noCollide = new Set([G.name]); G.noCollide = new Set([PH.DAD.name, PH.MOM.name]);
    G.head.rotation.z += 0.14 * gestW(x.L, 0.3, 9, 0.35); shot(x, headP(G, 0.2), V(0.35, 0.08, 1), 4.0, 38, { push: 0.12, orb: -0.12 }); warm(1); need(x, () => headP(G, 0.6), 'bone', { noOcc: true }); return s; });
  // 89.52 "e o sorriso de sempre." — the famous smile: huge grin, eyes squeezed happy, hearts
  at(89.52, 'sorriso', x => { const s = PRAIA; const T_ = x.t; photoLook(); const G = famPhoto(x, 'sat', { direct: true, turn: 1, lit: 1, hug: 1 }); for (const c of [PH.DAD, PH.MOM, PH.N, PH.SIS]) c.noFrame = true; for (const c of [PH.DAD, PH.MOM]) c.noCollide = new Set([G.name]); G.noCollide = new Set([PH.DAD.name, PH.MOM.name]);
    G.setFace({ eyes: 'happy', mouth: 'mega', grin: sm(seg(x.L, 0.1, 0.6)), blush: 0.6 }); hearts(x, s, headP(G, 0.7), 1, 1.2); faceShot(x, G, 4.0, -0.15, 0.05, 40, { push: 0.16 }); warm(1.2); needH(x, G); return s; });
  // 90.70 "A minha mãe tirou a foto da sala" — mom on the sofa lifts the frame off the wall (both hands on its sides)
  const holdFrame = (x, s, c, fp, side, ry) => { const f = P.frameMove; s.add(f); f.position.copy(fp); f.rotation.set(0, ry ?? c.root.rotation.y + Math.PI, 0); c.root.updateMatrixWorld(true); f.updateMatrixWorld(true); const hw = f.userData.OW / 2 - 0.1;
    reach(c, c.armR, f.localToWorld(V(-hw * side, -0.2, 0.25)), 1, { out: 1.2 }); reach(c, c.armL, f.localToWorld(V(hw * side, -0.2, 0.25)), 1, { out: 1.2 }); x.blobs.push({ obj: f, center: () => f.position.clone(), r: 0.5, allow: new Set([c.name]) }); return f; };
  at(90.70, 'tirou', x => { const s = SALA; const T_ = x.t; s.userData.photo.visible = false; put(x, s, MOM, 0.2, -10.1, Math.PI / 2 + 0.5, SOFA_Y); MOM.allowObst = new Set(['sofá']); alive(MOM, T_); MOM.setFace({ eyes: 'happy', mouth: 'smile', cry: 0.4 });
    const k = eio(seg(x.L, 0.2, 1.2)); const fp = RM.photo.clone().add(V(0, -0.15 * k + 0.25 * Math.sin(Math.PI * k), 0.25 + 0.5 * k)); holdFrame(x, s, MOM, fp, -1, 1.07 * k); MOM.head.rotation.x -= 0.15; lookTo(MOM, P.frameMove.position.clone().lerp(camera.position, 0.6 * sm(seg(x.L, 1.0, 1.5))), 0.6);
    livePhoto(x, 'beach', PRAIA); famPhoto(x, 'sat', { turn: 1, lit: 1, hug: 1 }); camPath(x, V(7.4, 6.2, -7.8), V(6.8, 6.4, -8.6), V(0.6, 6.4, -11.0), V(0.6, 6.6, -11.2), 46); needH(x, MOM, { noOcc: true }); need(x, () => P.frameMove.position.clone(), 'foto', { noOcc: true }); return s; });
  // 92.36 "e pendurou no lugar mais alto da casa." — the stairwell: up on the landing she hangs it under the round window; golden light; camera cranes up from below
  at(92.36, 'alto', x => { const s = CORR; const T_ = x.t; put(x, s, MOM, 0, -15.1, Math.PI, HL.landY); MOM.allowObst = new Set(['patamar']); alive(MOM, T_); const k = eio(seg(x.L, 0.1, 1.2)); const fp = V(0, 16.7 + 0.7 * k, -16.3 - 0.75 * k); holdFrame(x, s, MOM, fp, -1); MOM.setFace({ eyes: 'happy', mouth: 'smile' });
    const tb = sm(seg(x.L, 1.6, 2.2)); MOM.head.rotation.y += 0.9 * tb; MOM.torso.rotation.y += 0.25 * tb; livePhoto(x, 'beach', PRAIA); famPhoto(x, 'sat', { turn: 1, lit: 1, hug: 1 }); sparks(x, s, V(0, 19.5, -16), { r: 2.4, size: 0.2, amt: 0.6, up: 2.5, speed: 0.15 });
    const kc = eio(x.u); camAt(x, V(-5.6, 15.8, -15.4).lerp(V(-5.2, 16.2, -15.9), kc), V(0.6, 16.4, -16.2).lerp(V(0.6, 16.8, -16.4), kc), 52); warm(1); needH(x, MOM, { noOcc: true }); need(x, () => P.frameMove.position.clone(), 'foto', { noOcc: true }); return s; });
  // 94.89 "Nesta cidade," — sunset over the square: the four of them walk together, the sister skipping
  at(94.89, 'fim1', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 30), 0.85); const Z0 = 30;
    for (const [c, px, sp, dz] of [[DAD, -4.4, 0, -3.6], [N, -1.7, 0.2, 0], [SIS, 1.7, 0.4, 0], [MOM, 4.4, 0.1, -3.6]]) { wput(x, c, px, Z0 - 2 + dz, 0); walkPath(c, x.L, 0, 2.0, [px, Z0 - 3.2 + dz], [px, Z0 + 0.6 + dz]); alive(c, T_ + sp); c.setFace({ eyes: 'happy', mouth: 'grin' }); }
    SIS.hip.position.y += 0.2 * Math.abs(Math.sin(T_ * 6)); camPath(x, V(1.0, 5.4, Z0 + 15.5), V(0.8, 4.8, Z0 + 13.4), V(0, 4.2, Z0 - 1.0), V(0, 4.0, Z0 - 0.4), 58); for (const c of [N, SIS]) needH(x, c); return s; });
  // 95.68 "as fotos se mexem." — the photo up in its high place: the five of them waving
  at(95.68, 'fim2', x => { const s = CORR; const f = s.userData; const fp = HL.top.clone(); const fr = P.frameMove; s.add(fr); fr.position.copy(fp); fr.rotation.set(0, 0, 0); livePhoto(x, 'beach', PRAIA); famPhoto(x, 'sat', { turn: 1, lit: 1, hug: 1, final: true });
    sparks(x, s, fp.clone().add(V(0, 1.5, 0.5)), { r: 2.6, size: 0.2, amt: 0.6, up: 2, speed: 0.15 }); camPath(x, V(1.2, 15.6, -7.6), V(0.6, 16.4, -10.2), fp.clone().add(V(0, -0.4, 0)), fp.clone(), 44); warm(1); need(x, () => fp.clone(), 'foto', { noOcc: true }); return s; });
  // 97.42 "A nossa só estava esperando…" — HIM at the foot of the stairs, looking up at it: happy tears, hand on heart
  at(97.42, 'nossa', x => { const s = CORR; const T_ = x.t; const fr = P.frameMove; s.add(fr); fr.position.copy(HL.top); fr.rotation.set(0, 0, 0); livePhoto(x, 'beach', PRAIA); famPhoto(x, 'sat', { turn: 1, lit: 1, hug: 1, final: true });
    put(x, s, N, -2.0, -5.2, Math.PI + 0.2); alive(N, T_); N.head.rotation.x -= 0.45; N.setFace({ eyes: 'happy', mouth: 'smile', cry: 0.6, drops: x.t * 0.4, blush: 0.6 });
    shot(x, headP(N, -0.9), V(0.3, -0.15, -1), 5.8, 44, { push: 0.12, orb: 0.06 }); warm(1); needH(x, N); return s; });
  // 99.06 "…ficar completa." — inside the photo, complete at last: all five wave at us; grandpa tips his crooked cap; golden sparkles
  at(99.06, 'completa', x => { const s = PRAIA; const T_ = x.t; photoLook(); const G = famPhoto(x, 'sat', { direct: true, turn: 1, lit: 1, hug: 1, final: true }); for (const c of [PH.DAD, PH.MOM]) c.noCollide = new Set([G.name]); G.noCollide = new Set([PH.DAD.name, PH.MOM.name]);
    sparks(x, s, V(0, 4, 0), { r: 5.5, size: 0.3, amt: 0.8, up: 5, speed: 0.3 }); const k = eio(x.u); camAt(x, V(0, 5.2, 19.5).lerp(V(0, 4.8, 17.0), k), V(0, 4.0, 0), 50); warm(1); for (const c of [G, PH.N, PH.SIS]) needH(x, c); return s; });
  const TM_S = [[0.02, 0.8], [1.19, 2.4], [2.65, 5.16], [5.33, 7.13], [7.47, 7.96], [8.07, 9.54], [9.82, 10.97], [11.08, 13.86], [14.17, 18.32], [18.58, 23.8], [24.03, 25.4], [25.54, 26.82], [26.99, 27.5], [27.77, 28.04], [28.32, 30.05], [30.41, 34.08], [34.4, 35.84], [36.09, 37.81], [38.15, 38.66], [38.92, 40.77], [41.05, 42.26], [42.55, 48.12], [48.41, 50.67], [50.93, 53.53], [53.84, 54.33], [54.55, 56.41], [56.73, 59.38], [59.52, 60.65], [60.83, 61.67], [61.8, 63.14], [63.24, 64.71], [64.89, 68.03], [68.28, 71.61], [71.83, 72.47], [72.8, 73.77], [73.89, 76.03], [76.33, 77.42], [77.73, 79.38], [79.62, 89.12], [89.23, 96.17], [96.48, 101.45], [101.78, 106.762]], TM_P = [0, 0.88, 2.19, 4.8, 6.7, 7.29, 8.86, 10.11, 12.99, 17.24, 22.56, 24.03, 25.41, 26.02, 26.39, 28.22, 31.99, 33.53, 35.35, 35.96, 37.91, 39.22, 44.89, 47.25, 49.95, 50.54, 52.5, 55.25, 56.48, 57.42, 58.86, 60.43, 63.67, 67.1, 67.84, 68.91, 71.15, 72.34, 74.09, 83.69, 90.73, 95.8];
  const g = c => { for (let k = 0; k < TM_S.length; k++) { const L = TM_S[k][1] - TM_S[k][0]; if (c < TM_P[k]) return k === 0 ? 0 : Math.max(TM_S[k - 1][1], TM_S[k][0] - (TM_P[k] - c)); if (c <= TM_P[k] + L) return TM_S[k][0] + (c - TM_P[k]); } return 106.762438 ; };
  for (const s of SHOTS_) s.t = s === SHOTS_[0] ? 0 : +g(s.t).toFixed(3);
  const DUR = 106.76; return { SHOTS: SHOTS_, DUR, BAKES, g }; }
