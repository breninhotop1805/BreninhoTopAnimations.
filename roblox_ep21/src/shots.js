// EP21 "Os espantalhos" — shots. Each shot illustrates its phrase literally; cut ~1 frame before the word onset.
import * as THREE from 'three';
import { walkPath, alive, gestW, eio, eo, sm, seg, mix, cl, startle, talk, sit15, reach, springE, wave } from './act.js';
import { pose15, POSE15 } from './poses15.js';
import { SC } from './kit.js';
import { FM, QH, IH, CH, SL } from './sets21.js';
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
export function makeShots(ctx) { const { C, S, P, B, E, T, EYES, FX, camera, grade, bloom, bokeh, sparkTex } = ctx; const SHOTS_ = []; let NI = 0; const at = (t, name, fn, o = {}) => SHOTS_.push({ t, name, fn, i: NI++, ...o });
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
  // ======================= EP21 helpers =======================
  const N = C.N, IRMA = C.IRMA, PAI = C.PAI, VIZ = C.VIZ, FAZ1 = C.FAZ1, FAZ2 = C.FAZ2, PROF = C.PROF, A1 = C.A1, A2 = C.A2, A3 = C.A3, A4 = C.A4;
  const FARM = S.farm, yardFill = new THREE.PointLight('#ffc890', 0, 16, 1.5); S.farm.add(yardFill); const corrMoon = new THREE.PointLight('#b8c8ff', 10, 10, 1.4); S.corr.add(corrMoon); corrMoon.position.set(-2.6, 7.4, -8.4);
  const FARM_ = 0, QTO = S.quarto, IRM = S.irma, COR = S.corr, SAL = S.sala, AUL = S.aula;
  const shake = (x, a, hz = 38) => { camera.position.x += a * Math.sin(x.t * hz) * 0.9; camera.position.y += a * Math.sin(x.t * hz * 1.3 + 1) * 0.9; };
  const turnTo = (c, p, w = 1) => { const t = Math.atan2(p.x - c.root.position.x, p.z - c.root.position.z); c.root.rotation.y = mix(c.root.rotation.y, t, w); };
  const ex = (x, s, c, a, sz = 1.4) => bubble(x, s, FX.ex, headP(c, 1.2), a, sz);
  const qq = (x, s, c, a, sz = 1.4) => bubble(x, s, FX.q, headP(c, 1.2), a, sz);
  const faceShot = (x, c, dist, ang = 0, up = 0.05, fov = 42, o = {}) => shot(x, headP(c, o.dy ?? -0.3), front(c, ang, up), dist, fov, o);
  const need = (x, p, name, o = {}) => { (x.need ||= []).push({ p, name, ...o }); };
  const needH = (x, c, o = {}) => need(x, () => headP(c, -0.25), c.name, { own: c.root, ...o });
  const needP = (x, obj, name, dy = 0, o = {}) => need(x, () => { obj.updateMatrixWorld(true); return obj.getWorldPosition(V(0, 0, 0)).add(V(0, dy, 0)); }, name, { noOcc: true, ...o });
  const needV = (x, v, name, o = {}) => need(x, () => v.clone(), name, { noOcc: true, ...o });
  const needE = (x, e, o = {}) => need(x, () => e.faceP(), e.root.name, { own: e.root, ...o });
  // humans blink quickly now and then — EXCEPT when the story says nobody blinks (noBlink)
  const blinkK = (c, t, seed = 0) => { const p = (t * 0.31 + seed * 0.37) % 1; return p < 0.035 ? Math.sin(p / 0.035 * Math.PI) : 0; };
  const face = (c, f, t, seed = 0, noBlink = false) => c.setFace({ ...f, blink: Math.max(f.blink || 0, noBlink ? 0 : blinkK(c, t, seed)) });
  // the EYELID blink over the whole frame (the viewer blinks): closes/opens in d seconds starting at a. returns true once the lid passed "shut"
  const lid = (x, a, d = 0.32) => { const k = seg(x.L, a, a + d); const v = k > 0 && k < 1 ? Math.pow(Math.sin(k * Math.PI), 0.7) : 0; grade.lid.value = Math.max(grade.lid.value, v); return x.L >= a + d * 0.5; };
  const lidHold = (x, a, d = 0.18) => { grade.lid.value = Math.max(grade.lid.value, eio(seg(x.L, a, a + d))); };
  const lidOpen = (x, d = 0.22) => { grade.lid.value = Math.max(grade.lid.value, 1 - eio(seg(x.L, 0, d))); };
  // a scarecrow placed in the scene (pose every frame) + its QA (body spheres vs people/obstacles, face framing)
  const scare = (x, s, e, p, ry, pose = {}, o = {}) => { s.add(e.root); e.root.position.copy(p); e.root.rotation.set(0, ry, 0); e.pose({ t: x.t, ...pose }); x.scare.push({ e, allow: o.allow, allowObst: o.allowObst, noFrame: !!o.noFrame, camMin: o.camMin }); return e; };
  // farm mood + the sun's shadow box centred on the action
  const farm = (x, m = 'day', aim) => { const U = FARM.userData; U.mood(m); U.aim(aim || V(0, 0, 30)); yardFill.position.set(-6, 6, 25); yardFill.intensity = m === 'night' ? 30 : 0; if (m === 'night') { grade.vig.value = 0.42; cool(0.5); } return FARM; };
  const nightLook = (k = 1) => { cool(0.9 * k); grade.vig.value = 0.42; grade.sat.value = 1.42; };
  // lay a character on its back on a bed (head toward the yaw direction), settled on the surface y
  const qY = a => new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a), qX = a => new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), a);
  const settle = (c, y) => { c.root.updateMatrixWorld(true); const b = new THREE.Box3(); for (const m of [c.torsoMesh, c.headMesh, c.lowerTorso, c.legR.mesh, c.legL.mesh]) if (m) b.expandByObject(m, true); c.root.position.y += y - b.min.y; };
  const lieOn = (x, s, c, p, yaw, top, o = {}) => { put(x, s, c, p.x, p.z, 0, 0); c.root.quaternion.copy(qY(yaw)).multiply(qX(-Math.PI / 2 + 0.06)); c.armR.piv.rotation.z += 0.12; c.armL.piv.rotation.z -= 0.12; settle(c, top + (o.lift ?? 0.02)); c.allowObst = new Set(['cama', 'cabeceira']); c.noFrame = !!o.noFrame; return c; };
  // calendar insert (his room, left wall): flip front -> back at a
  const DAY = (d, col) => ({ top: 'DIA DA SEMANA', big: d, size: 104, band: col || '#e8743a' });
  const calDay = (x, fr, bk, a = 0.06, o = {}) => { const s = QTO; s.userData.mood(!!o.night); const cal = s.userData.cal; const k = eio(seg(x.L, a, a + 0.32)); cal.set(fr, bk, k); cal.updateMatrixWorld(true); const c = cal.localToWorld(V(0, -0.3, 0.3)); const f = V(1, 0, 0);
    camPath(x, c.clone().add(f.clone().multiplyScalar(9.6)).add(V(0, -0.6, -0.8)), c.clone().add(f.clone().multiplyScalar(7.0)).add(V(0, -0.2, 0.4)), c.clone().add(V(0, -0.2, 0)), c.clone(), 40, { punch: a + 0.28, pk: 0.12 }); x.noBg = true; needV(x, c, 'calendario'); if (o.night) nightLook(0.8); else warm(0.4); return s; };
  // straw bits falling (burst) — the leaves pool recoloured gold
  const strawBurst = (x, s, p, k, amt = 1) => { const g = FX.leaves; s.add(g); g.position.copy(p); g.children.forEach((l, i) => { const a = l.userData.a, ph = l.userData.ph; const r = 0.4 + 2.2 * eo(k) * (0.5 + ph); l.position.set(Math.cos(a) * r, 1.2 + 2.4 * Math.sin(Math.min(1, k * 1.6) * Math.PI * 0.6) * (0.4 + ph) - 3.6 * k * k, Math.sin(a) * r);
      l.rotation.set(a + k * 8, ph * 6 + k * 5, 0); l.scale.set(0.35, 1.6, 1); l.material.color.set(i % 3 ? '#e8c060' : '#c8983a'); l.visible = k > 0 && k < 1 && amt > 0; }); };
  const strawAt = (s, p, ry = 0, k = 1) => { const b = P.straw; s.add(b); b.position.copy(p); b.rotation.set(0, ry, 0); b.scale.setScalar(k); return b; };
  // gold aura around something (protection / memory)
  const aura = (x, s, p, amt = 1, r = 2.2) => sparks(x, s, p, { r, size: 0.32, col: '#ffd860', amt, up: 4.5, speed: 0.3 });
  // ======================= PART 1 (0 – 29.66 s) =======================
  const PATHZ = 63;
  // 0.00 "Nesta cidade," — HIM walking down the corn path toward us, morning; OUR scarecrow on its post behind him, over his shoulder
  at(0.00, 'abre', x => { const s = farm(x, 'morning', V(0, 0, 66)); const T_ = x.t; put(x, s, N, 0, PATHZ + 3, Math.PI); walkPath(N, x.L, 0, 1.7, [0, PATHZ + 3], [0, PATHZ - 1.2]); alive(N, T_, 0.5); N.head.rotation.y += 0.7 * eio(seg(x.L, 0.45, 0.85)); N.setFace({ eyes: 'normal', mouth: 'smile', look: [0.5 * eio(seg(x.L, 0.45, 0.85)), 0] });
    const e = scare(x, s, E.pai, V(1.6, 0, PATHZ + 12), Math.PI, { post: true, head: [0.12, 0, 0] });
    camPath(x, V(-1.0, 4.5, PATHZ - 9.6), V(-0.8, 4.6, PATHZ - 8.0), V(0.4, 4.6, PATHZ + 3), V(0.5, 4.8, PATHZ + 3), 42); needH(x, N); needE(x, e, { noOcc: true }); return s; });
  // 1.10 "os espantalhos" — three scarecrows on their posts at the corn edge, camera travelling along them
  at(1.10, 'espantalhos', x => { const s = farm(x, 'morning', V(-13, 0, 46)); [-20, -13, -6].forEach((px, i) => scare(x, s, E.field[i], V(px, 0, 48.4), Math.PI, { post: true, head: [0.1, 0.25 * (i - 1), 0.04 * i] }, { noFrame: i !== 1 }));
    camPath(x, V(-27.5, 5.0, 42.2), V(-24.5, 5.6, 43.4), V(-13, 6.4, 48.4), V(-10, 6.6, 48.4), 42, { lin: true }); needE(x, E.field[1], { noOcc: true }); return s; });
  // 2.19 "só se mexem" — close on one of them: the viewer BLINKS and its head is now turned to us, arms a little lower
  at(2.19, 'mexem', x => { const s = farm(x, 'morning', V(-13, 0, 46)); const moved = lid(x, 0.36, 0.34); const e = scare(x, s, E.field[1], V(-13, 0, 48.4), Math.PI, moved ? { post: true, head: [0.2, 0, -0.12], dropR: 0.3, dropL: 0.25 } : { post: true, head: [0.05, 0.55, 0.04] });
    camPath(x, V(-12.2, 6.6, 43.6), V(-12.4, 6.6, 44.6), e.faceP(), e.faceP(), 38); needE(x, e, { noOcc: true }); return s; });
  // 3.08 "quando alguém pisca." — HIM in the path: a quick blink... and his eyes snap wide, looking around
  at(3.08, 'pisca', x => { const s = farm(x, 'morning', V(0, 0, 62)); put(x, s, N, 0, PATHZ - 1.2, Math.PI); alive(N, x.t, 0.6); const bl = x.L > 0.04 && x.L < 0.24; N.head.rotation.y += 0.35 * Math.sin(seg(x.L, 0.3, 0.9) * Math.PI * 2) * sm(seg(x.L, 0.3, 0.45));
    N.setFace(bl ? { eyes: 'closed', mouth: 'flat' } : { eyes: x.L > 0.24 ? 'wide' : 'normal', mouth: x.L > 0.24 ? 'o' : 'smile', sweat: x.L > 0.3 ? 0.5 : 0, look: [0.6 * Math.sin(seg(x.L, 0.3, 0.9) * Math.PI * 2), 0] }); startle(N, x.L, 0.26, 0.4);
    faceShot(x, N, 6.6, 0.3, 0.02, 38, { push: 0.1, dy: -0.6 }); needH(x, N); return s; });
  // 4.03 "Hoje de manhã," — his room, morning sun: sitting on the bed edge, a big stretch and a yawn
  at(3.99, 'manha', x => { const s = QTO; s.userData.mood(false); put(x, s, N, 4.85, -3.4, -Math.PI / 2); sit15(N, 1.82); N.allowObst = new Set(['cama']); const k = springE(seg(x.L, 0.05, 0.5)); pose15(N, 'stretch', k * (1 - sm(seg(x.L, 0.75, 0.95)) * 0.3), x.t); lap(N, 1 - k);
    N.setFace({ eyes: 'closed', mouth: x.L < 0.7 ? 'o' : 'smile' }); camPath(x, V(-2.4, 4.4, -0.6), V(-1.4, 4.4, -1.2), V(4.8, 4.6, -3.6), V(4.8, 4.8, -3.6), 44); warm(0.6); needH(x, N); return s; });
  // 4.92 "o espantalho do nosso milharal" — OUR scarecrow standing in the yard (no post), facing the house; low camera in front of it
  at(4.92, 'espantalho', x => { const s = farm(x, 'morning', V(-7, 0, 30)); const e = scare(x, s, E.pai, V(-7, 0, 30.5), Math.PI, { drop: 0.88, head: [0.18, 0, 0.04] });
    camPath(x, V(-5.0, 2.6, 21.0), V(-5.9, 3.4, 23.4), V(-7, 5.0, 30.5), V(-7, 5.4, 30.5), 42); needE(x, e); return s; });
  // 6.51 "estava um metro mais perto da minha janela." — behind it, looking up at HIS window: blink -> it is a metre closer
  at(6.51, 'metro', x => { const s = farm(x, 'morning', V(-7, 0, 24)); const moved = lid(x, 0.84, 0.34); const z = moved ? 27.2 : 30.5;
    put(x, s, N, -7, 6.95, 0, 12.0); N.noFrame = true; N.allowObst = new Set(['casa']); alive(N, x.t, 0.4); N.setFace({ eyes: 'normal', mouth: 'flat' });
    const e = scare(x, s, E.pai, V(-7, 0, z), Math.PI, { drop: 0.88, head: [-0.18, 0, 0.04] }, { noFrame: true });
    camPath(x, V(-4.4, 6.0, 38.5), V(-4.9, 6.6, 36.0), V(-7, 14.4, 8), V(-7, 15.4, 8), 46); needV(x, V(-7, 16.2, 8.1), 'janela'); return s; });
  // 8.22 "janela." — outside his window: HIM jumps back, eyes wide, "!"
  at(8.22, 'janela', x => { const s = farm(x, 'morning', V(-7, 12, 10)); put(x, s, N, -7, 6.95, 0, 12.0); N.allowObst = new Set(['casa']); alive(N, x.t, 0.5); startle(N, x.L, 0.04, 0.8); N.setFace({ eyes: 'circle', mouth: 'scream', sweat: 0.8 }); ex(x, s, N, 0.12, 1.2);
    camPath(x, V(-6.0, 16.9, 15.8), V(-6.5, 16.7, 13.9), V(-7, 16.4, 7.4), V(-7, 16.5, 7.4), 40); needH(x, N); return s; });
  // 8.86 "Aqui, todo mundo" — the farm from the air: house, yard, windmill, the corn with scarecrows standing in it
  at(8.86, 'aqui', x => { const s = farm(x, 'morning', V(0, 0, 50)); scare(x, s, E.field[0], V(0, 0, 88), Math.PI, { post: true }, { noFrame: true }); scare(x, s, E.field[3], V(0, 0, 110), Math.PI, { post: true }, { noFrame: true }); scare(x, s, E.field[4], V(-12, 0, 47.4), Math.PI, { post: true }, { noFrame: true });
    camPath(x, V(38, 12, 96), V(44, 30, 104), V(-2, 3, 34), V(-3, 2, 30), 44); needV(x, V(0, 8, 4), 'casa'); return s; });
  // 10.27 "aprende cedo." — two kids at the fence, staring hard WITHOUT blinking (POV of the scarecrow they train with)
  at(10.27, 'cedo', x => { const s = farm(x, 'morning', V(-4, 0, 42)); put(x, s, A1, -5.4, 41.4, 0.12); put(x, s, A3, -2.2, 40.4, -0.12); A1.noCollide = new Set(['aluno3']); A3.noCollide = new Set(['aluno1']); for (const [c, sd] of [[A1, 1], [A3, 2]]) { alive(c, x.t, 0.5, sd); c.setFace({ eyes: 'wide', mouth: 'flat', sweat: 0.6, brow: -0.5 }); c.head.rotation.x -= 0.08; }
    camPath(x, V(-3.8, 5.2, 48.4), V(-3.8, 5.0, 47.8), V(-3.8, 3.9, 40.9), V(-3.8, 4.0, 40.9), 56); needH(x, A1); needH(x, A3); return s; });
  // 11.16 "Os fazendeiros pingam colírio" — a farmer in the corn tilts his head back: one drop falls into his eye ON "colírio"
  at(11.16, 'colirio', x => { const s = farm(x, 'morning', V(0, 0, 58)); put(x, s, FAZ1, 0, 58, Math.PI); alive(FAZ1, x.t, 0.4); const k = springE(seg(x.L, 0.0, 0.45)); FAZ1.head.rotation.x -= 0.9 * k; FAZ1.torso.rotation.x -= 0.1 * k;
    const eye = FAZ1.head.localToWorld(V(-0.18, 0.72, 0.6)); const up = eye.clone().add(V(0, 0.62, 0)); handTo(FAZ1, 'R', up, k, { out: 0.4 }); const b = P.drops; s.add(b); carry(b, FAZ1, 'R', V(0, 0.78, 0)); b.rotation.set(Math.PI, 0, 0);
    const tip = b.localToWorld(b.userData.tip.clone()); const dk = seg(x.L, 0.98, 1.14); if (dk > 0 && dk < 1) { s.add(P.drop); P.drop.position.copy(tip.clone().lerp(eye, dk * dk)); } if (x.L > 1.14) sparks(x, s, eye, { r: 0.4, size: 0.12, col: '#bfe8ff', amt: 1 - seg(x.L, 1.14, 1.6), up: 0.6, speed: 1.2 });
    FAZ1.setFace({ eyes: x.L > 1.14 && x.L < 1.32 ? 'squeeze' : 'wide', mouth: 'flat', look: [0, 0.6] }); x.blobs.push({ obj: b, center: () => b.localToWorld(V(0, 0.3, 0)), r: 0.2, hold: { fazendeiro: 'R' } });
    shot(x, headP(FAZ1, 0.35), front(FAZ1, 0.3, 0.4), 7.0, 40, { push: 0.1 }); needH(x, FAZ1); return s; });
  // 13.03 "a cada dez minutos." — the red kitchen timer on a fence post: 10:00, ringing
  at(13.03, 'dez', x => { const s = farm(x, 'morning', V(3, 0, 44)); const tm = P.timer; s.add(tm); tm.position.set(3.2, 4.22, FM.fenceZ); tm.rotation.y = Math.PI + 0.25; tm.scale.setScalar(0.9); const on = x.L < 0.04 || Math.floor(x.L * 5) % 2 === 0; tm.set(x.L < 0.04 ? '00:00' : '10:00', on ? 1 : 0);
    tm.rotation.z = 0.06 * Math.sin(x.t * 60) * (1 - seg(x.L, 0.6, 1.0)); const c = V(3.2, 5.1, FM.fenceZ); ringFx(x, s, c.clone().add(V(0, 0.9, 0)), (x.L * 2.4) % 1, 2.0, V(0, 0, -1));
    camPath(x, V(4.2, 5.9, 38.6), V(3.8, 5.5, 40.4), c, c, 40); x.focus = 5; needV(x, c, 'timer'); x.lensOk = new Set(['timer']); return s; });
  // 14.10 "A escola tem uma aula" — the classroom: the teacher points at the board "AULA: OLHAR SEM PISCAR"
  at(14.10, 'escola', x => { const s = AUL; put(x, s, PROF, 6.2, -8.6, -0.35); alive(PROF, x.t, 0.6); const k = springE(seg(x.L, 0.15, 0.6)); handTo(PROF, 'R', V(4.0, 6.9, -10.6), k, { out: 0.4 }); PROF.torso.rotation.y -= 0.25 * k; talk(PROF, x.t, x.L > 0.7 ? 1 : 0); PROF.setFace({ eyes: 'wide', mouth: 'smile' });
    camPath(x, V(2.6, 7.4, 15.0), V(2.6, 7.0, 11.6), V(2.6, 6.0, -10), V(2.8, 6.0, -10), 44); needV(x, V(-1, 6.8, -11.4), 'lousa'); needH(x, PROF); return s; });
  // 15.84 "só para treinar o olhar sem piscar." — the kids at their desks staring at a scarecrow, eyes wide, sweating; the timer runs
  at(15.84, 'treinar', x => { const s = AUL; s.userData.timer(14 + x.L); const seats = s.userData.seats; const kids = [A1, A2, A4]; [seats[1], seats[2], seats[5]].forEach((st, i) => { const c = kids[i]; sitAt(x, s, c, { x: st.x, z: st.z, ry: Math.PI }); c.allowObst.add('carteira'); c.noFrame = c !== A2; alive(c, x.t, 0.3, i); c.setFace({ eyes: 'wide', mouth: i === 1 ? 'wavy' : 'flat', sweat: 0.4 + 0.3 * x.u, brow: -0.6 }); c.head.rotation.x -= 0.06; });
    const e = scare(x, s, E.field[5], V(-4.6, 0, -4.2), 0.2, { drop: 0.9, head: [0.12, 0, 0] }, { noFrame: true });
    const h = headP(A2, -0.4); camPath(x, h.clone().add(V(1.6, 0.7, -8.2)), h.clone().add(V(1.0, 0.5, -6.6)), h.clone().add(V(-0.6, 0, 0)), h.clone().add(V(-0.4, 0, 0)), 44); needH(x, A2); return s; });
  // 17.62 "E o vizinho espirrou" — the neighbour in his living room: aaa... ATCHIM (on "espirrou"); his scarecrow stands by the shelf behind
  at(17.62, 'vizinho', x => { const s = SAL; put(x, s, VIZ, 3.0, 0.5, -0.25); alive(VIZ, x.t, 0.5); const a = seg(x.L, 0.05, 0.75), b = seg(x.L, 0.79, 0.95); VIZ.head.rotation.x += -0.35 * sm(a) * (1 - b) + 0.45 * springE(b) * (1 - sm(seg(x.L, 1.1, 1.36)) * 0.5); VIZ.torso.rotation.x += -0.1 * sm(a) * (1 - b) + 0.22 * springE(b);
    VIZ.setFace(x.L < 0.79 ? { eyes: 'squeeze', mouth: 'o' } : { eyes: 'closed', mouth: 'grimace' }); if (x.L > 0.79) puff(x, s, mouthP(VIZ).add(front(VIZ, 0, 0).multiplyScalar(0.6)), seg(x.L, 0.79, 1.3), 0.45, { dir: front(VIZ, 0, -0.1), amt: 0.6 });
    scare(x, s, E.viz, V(-7.4, 0, -6.6), 0.5, { drop: 0.9, head: [0.1, 0, 0] }, { noFrame: true }); faceShot(x, VIZ, 6.0, 0.2, 0.06, 40, { push: 0.1, punch: 0.79, pk: 0.2 }); if (x.L > 0.79) shake(x, 0.05 * (1 - seg(x.L, 0.79, 1.1))); needH(x, VIZ); return s; });
  // 18.98 "de olhos fechados uma vez." — close: his eyes squeezed SHUT (and the scarecrow behind him, out of focus)
  at(18.98, 'fechados', x => { const s = SAL; put(x, s, VIZ, 3.0, 0.5, -0.25); alive(VIZ, x.t, 0.4); VIZ.head.rotation.x += 0.18; VIZ.setFace({ eyes: 'closed', mouth: 'grimace', tears: 0.4 }); scare(x, s, E.viz, V(-7.4, 0, -6.6), 0.5, { drop: 0.9, head: [0.1, 0, 0] }, { noFrame: true });
    faceShot(x, VIZ, 5.2, -0.15, 0.02, 36, { push: 0.12, dy: -0.5 }); grade.lid.value = 0.35 * sm(seg(x.L, 0.1, 0.5)); needH(x, VIZ); return s; });
  // 20.38 "Quando abriu," — his eyes snap open... and turn toward the sofa
  at(20.38, 'abriu', x => { const s = SAL; put(x, s, VIZ, 3.0, 0.5, -0.25); alive(VIZ, x.t, 0.4); const k = sm(seg(x.L, 0.4, 0.85)); VIZ.head.rotation.y -= 0.7 * k; VIZ.setFace({ eyes: x.L < 0.3 ? 'closed' : 'wide', mouth: x.L < 0.3 ? 'grimace' : 'flat', look: [-0.6 * k, 0] });
    faceShot(x, VIZ, 5.4, -0.25, 0.02, 36, { push: 0.1, dy: -0.5 }); needH(x, VIZ); return s; });
  // 21.31 "o espantalho dele estava sentado no sofá." — reveal: HIS scarecrow sitting on the sofa; the neighbour jumps on "sentado"
  at(21.31, 'sentado', x => { const s = SAL; put(x, s, VIZ, 2.7, -4.2, -Math.PI / 2 + 0.55); alive(VIZ, x.t, 0.5); startle(VIZ, x.L, 1.15, 1); VIZ.setFace({ eyes: 'circle', mouth: x.L > 1.15 ? 'scream' : 'o', sweat: 0.8 }); if (x.L > 1.25) ex(x, s, VIZ, 1.25, 1.3);
    const e = scare(x, s, E.viz, V(-1.2, 0, -7.0), 0.2, { sit: 1, drop: 0.92, head: [0.12, 0.2, 0] }, { allowObst: new Set(['sofá']) });
    camPath(x, V(-2.8, 5.0, 8.2), V(-2.4, 4.8, 7.0), V(0.7, 3.4, -5.6), V(0.6, 3.5, -5.6), 52, { punch: 1.15, pk: 0.14 }); needE(x, e); needH(x, VIZ); return s; });
  // 23.86 "O nosso espantalho apareceu no milharal" — flashback (warm): the clearing, an EMPTY post... blink -> it is there
  at(23.86, 'apareceu', x => { const s = farm(x, 'sunset', V(0, 0, 108)); flashback(); const there = lid(x, 0.84, 0.34); const e = scare(x, s, E.pai, V(0, 0, 110), Math.PI, { post: true, head: [0.1, 0, 0.05] }, { noFrame: !there }); e.body.visible = there; if (!there) x.scare.pop();
    camPath(x, V(4.6, 2.8, 100.6), V(3.4, 5.4, 101.8), V(0, 5.6, 110), V(0, 6.0, 110), 44); needV(x, V(0, 6.2, 110), 'poste'); return s; });
  // 26.71 "no mesmo dia em que o meu pai sumiu lá dentro," — flashback: DAD walks down the path, looks back smiling... and steps into the corn
  at(26.71, 'sumiu', x => { const s = farm(x, 'sunset', V(0, 0, 72)); flashback(); put(x, s, PAI, 0, 66, 0); if (x.L < 1.0) walkPath(PAI, x.L, 0, 1.0, [0, 66], [0, 70.2]); else walkPath(PAI, x.L, 1.0, 2.0, [0, 70.2], [3.6, 73.0]); alive(PAI, x.t, 0.4);
    const g = sm(seg(x.L, 0.3, 0.55)) * (1 - sm(seg(x.L, 0.8, 1.0))); PAI.head.rotation.y -= 1.0 * g; PAI.setFace({ eyes: 'happy', mouth: 'smile' }); PAI.noFrame = x.L > 0.95;
    camPath(x, V(-1.2, 4.6, 59.6), V(-1.0, 4.8, 62.0), V(0, 4.4, 70), V(1.6, 4.4, 73), 44); if (x.L < 0.8) needH(x, PAI, { noOcc: true }); return s; });
  // 28.56 "há dois anos." — his wall calendar: 2 ANOS
  at(28.56, 'anos', x => calDay(x, { top: 'O PAI SUMIU', big: 'HÁ 2', size: 150, band: '#c83a2a' }, { top: 'DESDE ENTÃO', big: '2 ANOS', size: 120, band: '#c83a2a' }, 0.08));
  // ======================= PART 2 (29.66 – 56.47 s) — the week =======================
  const SIS_BED = { head: V(-8.3, 0, -3.8), top: 1.98 };
  // 29.66 "Na segunda," — the calendar flips: SEGUNDA
  at(29.66, 'segunda', x => calDay(x, { top: 'DESDE ENTÃO', big: '2 ANOS', size: 120, band: '#c83a2a' }, DAY('SEGUNDA', '#2a8ad8'), 0.04));
  // 30.46 "ele estava no meio da plantação." — from above: the clearing in the middle of the corn, OUR scarecrow on its post
  at(30.46, 'meio', x => { const s = farm(x, 'morning', V(0, 0, 108)); const e = scare(x, s, E.pai, V(0, 0, 110), Math.PI, { post: true, head: [0.15, 0, 0.05] });
    camPath(x, V(10, 24, 94), V(6, 16, 99), V(0, 4.5, 110), V(0, 5.5, 110), 44); needE(x, e, { noOcc: true }); return s; });
  // 32.10 "Na terça," — TERÇA
  at(32.10, 'terca', x => calDay(x, DAY('SEGUNDA', '#2a8ad8'), DAY('TERÇA', '#3ab04a'), 0.04));
  // 33.00 "na beira do milho." — standing at the edge of the corn, facing the house
  at(33.00, 'beira', x => { const s = farm(x, 'morning', V(-12, 0, 44)); const e = scare(x, s, E.pai, FM.sc.tue, Math.PI, { drop: 0.86, head: [0.15, 0, 0.05] });
    camPath(x, V(-10.2, 3.6, 37.0), V(-11.0, 4.2, 39.4), e.faceP().add(V(0, -0.6, 0)), e.faceP(), 42); needE(x, e); return s; });
  // 34.04 "Na quarta," — QUARTA
  at(34.04, 'quarta', x => calDay(x, DAY('TERÇA', '#3ab04a'), DAY('QUARTA', '#e8743a'), 0.04));
  // 34.96 "encostado na cerca do quintal." — leaning back on the yard fence; low camera sliding along the fence
  const lean = { drop: 0.92, lean: [-0.13, 0.05], head: [0.16, -0.12, 0.08] };
  at(34.96, 'cerca', x => { const s = farm(x, 'morning', V(-9, 0, 40)); const e = scare(x, s, E.pai, FM.sc.wed, Math.PI, lean, { allowObst: new Set(['cerca']) });
    camPath(x, V(-3.2, 2.4, 35.4), V(-5.4, 3.2, 36.8), V(-9, 4.6, 43.4), V(-9, 5.0, 43.4), 44); needE(x, e); return s; });
  // 37.01 "E eu reparei numa coisa." — HIM walking up to it, squinting, hand on the chin
  at(37.01, 'reparei', x => { const s = farm(x, 'morning', V(-9, 0, 38)); put(x, s, N, -9.4, 29.8, 0); walkPath(N, x.L, 0, 1.0, [-9.4, 29.8], [-9.4, 33.6]); alive(N, x.t, 0.5); pose15(N, 'think', springE(seg(x.L, 0.75, 1.15)), x.t); N.setFace({ eyes: 'tired', mouth: 'flat', browUp: 0.4, look: [0, 0.2] });
    scare(x, s, E.pai, FM.sc.wed, Math.PI, lean, { allowObst: new Set(['cerca']), noFrame: true }); camPath(x, V(-5.0, 5.4, 41.2), V(-5.6, 5.2, 40.4), V(-9.4, 4.3, 32), V(-9.4, 4.4, 33.4), 42); needH(x, N); qq(x, s, N, 0.9, 1.2); return s; });
  // 38.30 "No pulso dele, pendurado na palha," — close on its wrist: straw sticking out of the cuff... something hanging there
  at(38.30, 'pulso', x => { const s = farm(x, 'morning', V(-9, 0, 42)); const e = scare(x, s, E.pai, FM.sc.wed, Math.PI, lean, { allowObst: new Set(['cerca']), noFrame: true }); const w = e.watchP();
    camPath(x, w.clone().add(V(-1.6, 1.2, -4.6)), w.clone().add(V(-0.9, 0.6, -2.8)), w.clone().add(V(0.3, 0.4, 0)), w.clone(), 38); x.focus = 3.2; needV(x, w, 'pulso'); return s; });
  // 41.00 "tinha um relógio." — the watch: gold case catching the light
  at(41.00, 'relogio', x => { const s = farm(x, 'morning', V(-9, 0, 42)); const e = scare(x, s, E.pai, FM.sc.wed, Math.PI, lean, { allowObst: new Set(['cerca']), noFrame: true }); const w = e.watchP();
    camPath(x, w.clone().add(V(-0.7, 0.35, -2.1)), w.clone().add(V(-0.5, 0.25, -1.6)), w, w, 36, { punch: 0.04, pk: 0.15 }); glowAt(x, s, w.clone().add(V(-0.15, 0.1, -0.15)), 0.8 * Math.sin(Math.PI * seg(x.L, 0.04, 0.5)), 0.8, '#fff2b0'); x.focus = 1.8; x.lensOk = new Set(['espantalho-pai']); needV(x, w, 'relogio'); return s; });
  // 41.64 "O relógio do meu pai." — flashback (warm): DAD on the porch checks that same watch... looks up and smiles at us
  at(41.64, 'pai2', x => { const s = farm(x, 'sunset', V(-4, 0, 12)); flashback(); put(x, s, PAI, -4.2, 11.6, 0.15, FM.porchY); alive(PAI, x.t, 0.5); const k = springE(seg(x.L, 0.05, 0.45)) * (1 - sm(seg(x.L, 1.05, 1.4)));
    handTo(PAI, 'L', PAI.torso.localToWorld(V(0.3, 2.0, 1.2)), k, { out: 0.5 }); PAI.head.rotation.x += 0.38 * k; PAI.setFace({ eyes: x.L > 1.05 ? 'happy' : 'normal', mouth: 'smile', look: [0, -0.5 * k] });
    faceShot(x, PAI, 7.0, 0.25, 0.06, 40, { push: 0.1, dy: -0.8 }); needH(x, PAI); return s; });
  // 43.36 "Na quinta," — QUINTA (night)
  at(43.36, 'quinta', x => calDay(x, DAY('QUARTA', '#e8743a'), DAY('QUINTA', '#c83ab0'), 0.04, { night: true }));
  // 44.13 "ele estava na varanda," — night: on the PORCH, facing the little sister's lit window
  at(44.13, 'varanda', x => { const s = farm(x, 'night', V(6, 0, 12)); const e = scare(x, s, E.pai, FM.sc.thu, Math.PI, { drop: 0.9, head: [0.12, 0, 0.04] });
    camPath(x, V(-3.6, 5.2, 13.6), V(-2.0, 4.9, 13.0), V(6.0, 4.4, 10.4), V(6.2, 4.6, 10.2), 44); needV(x, V(7, 4.8, 8), 'janela'); return s; });
  // 45.88 "virado para a janela da minha irmãzinha." — inside her room: she sleeps; through the window, its sack face looking in
  at(45.88, 'janela_s', x => { const s = IRM; s.userData.mood(true); nightLook(0.7); lieOn(x, s, IRMA, V(SIS_BED.head.x + 3.15, 0, SIS_BED.head.z), Math.PI / 2, SIS_BED.top, { noFrame: true }); IRMA.setFace({ eyes: 'closed', mouth: 'smile' });
    const e = scare(x, s, E.pai, V(IH.win.x - 0.75, 0, -13.2), 0, { drop: 0.9, head: [0.2, 0, 0.04] }); const f = e.faceP(); camPath(x, V(-4.0, 4.6, -3.4), V(-4.2, 4.9, -5.0), f.clone().add(V(0, -0.6, 0)), f, 42); needE(x, e, { noOcc: true }); return s; });
  // 46.52 "irmãzinha." — from above: she sleeps peacefully, hugging her pillow, unaware
  at(46.52, 'irmazinha', x => { const s = IRM; s.userData.mood(true); nightLook(0.6); lieOn(x, s, IRMA, V(SIS_BED.head.x + 3.15, 0, SIS_BED.head.z), Math.PI / 2, SIS_BED.top); IRMA.setFace({ eyes: 'closed', mouth: 'smile', blush: 0.4 }); breathe(IRMA, x.t, 0.25);
    const h = headP(IRMA, -0.66); camPath(x, h.clone().add(V(3.2, 5.6, 1.4)), h.clone().add(V(2.4, 4.4, 1.0)), h.clone().add(V(0.6, 0, 0)), h.clone().add(V(0.4, 0, 0)), 40); x.focus = 6; needH(x, IRMA, { noOcc: true }); return s; });
  // 47.26 "E de manhã, em cima da cama dela," — morning: she sits on the bed edge and stretches; something on the quilt beside her
  at(47.26, 'manha2', x => { const s = IRM; s.userData.mood(false); warm(0.5); put(x, s, IRMA, -5.4, -1.45, 0); sit15(IRMA, 1.95); IRMA.allowObst = new Set(['cama']); const k = springE(seg(x.L, 0.05, 0.55)) * (1 - sm(seg(x.L, 1.3, 1.7))); pose15(IRMA, 'stretch', k, x.t); lap(IRMA, 1 - k);
    IRMA.setFace({ eyes: x.L < 1.3 ? 'closed' : 'normal', mouth: x.L < 1.3 ? 'o' : 'flat' }); if (x.L > 1.5) lookTo(IRMA, V(-7.6, 2.1, -3.4), sm(seg(x.L, 1.5, 1.9))); strawAt(s, V(-7.6, 2.0, -3.4), 0.4, 1.4);
    camPath(x, V(-3.4, 4.4, 7.2), V(-3.9, 4.2, 5.6), V(-5.6, 3.0, -2.0), V(-5.8, 3.0, -2.2), 46); needH(x, IRMA); return s; });
  // 49.65 "tinha um pedaço de palha." — close on the straw on her quilt; she leans in, "?"
  at(49.65, 'palha', x => { const s = IRM; s.userData.mood(false); warm(0.4); put(x, s, IRMA, -5.4, -1.45, 0); sit15(IRMA, 1.95); IRMA.allowObst = new Set(['cama']); lap(IRMA, 1); lookTo(IRMA, V(-7.6, 2.1, -3.4), 1); IRMA.torso.rotation.x += 0.12; IRMA.setFace({ eyes: 'wide', mouth: 'smallo', browUp: 0.5 });
    const st = strawAt(s, V(-7.6, 2.0, -3.4), 0.4 + 0.1 * Math.sin(x.t), 1.4); camPath(x, V(-8.6, 4.6, 1.4), V(-8.2, 3.8, -0.2), V(-7.4, 2.2, -3.4), V(-7.4, 2.1, -3.4), 40); IRMA.noFrame = true; x.focus = 3.6; qq(x, s, IRMA, 0.5, 1.0); needP(x, st, 'palha'); return s; });
  // 51.06 "Na sexta," — SEXTA (night)
  at(51.06, 'sexta', x => calDay(x, DAY('QUINTA', '#c83ab0'), DAY('SEXTA', '#2a62d8'), 0.04, { night: true }));
  // 51.97 "de madrugada," — the farmhouse at night under the moon; our scarecrow small in the yard under the lamp
  at(51.97, 'madrugada', x => { const s = farm(x, 'night', V(-4, 0, 26)); scare(x, s, E.pai, FM.sc.yard, Math.PI, { drop: 0.9, head: [0.12, 0, 0.04] }, { noFrame: true });
    camPath(x, V(13, 4.4, 44), V(11, 5.4, 40), V(-1, 8, 8), V(-2, 8.6, 8), 46); needV(x, V(0, 10, 8), 'casa'); return s; });
  // 52.84 "eu acordei" — in bed in the dark: his eyes SNAP open
  at(52.84, 'acordei', x => { const s = QTO; s.userData.mood(true); nightLook(); lieOn(x, s, N, V(QH.bed.x, 0, -7.25 + 3.5), 0, 1.96); if (N.hatG) { N.hatG.position.set(0, 0.98, -0.12); N.hatG.rotation.x = -0.4; } const op = x.L > 0.06;
    N.head.rotation.x += 0.25 + 0.06 * springE(seg(x.L, 0.06, 0.4)); N.setFace(op ? { eyes: 'circle', mouth: 'o', sweat: 0.6 } : { eyes: 'closed', mouth: 'flat' }); camPath(x, V(QH.bed.x + 0.55, 8.2, -4.75), V(QH.bed.x + 0.5, 7.6, -4.8), V(QH.bed.x, 2.4, -7.0), V(QH.bed.x, 2.4, -7.1), 40, { punch: 0.06, pk: 0.15 }); needH(x, N, { noOcc: true }); return s; });
  // 53.62 "com um barulho no corredor." — he peeks out of his door into the dark corridor, listening (sound ripples from the far end)
  at(53.62, 'barulho', x => { const s = COR; s.userData.sisDoor.set(0); COR.userData.room.doors.dele.set(1); put(x, s, N, 4.0, 12.0, -Math.PI / 2); alive(N, x.t, 0.5); lookTo(N, V(0, 4.6, -12), 0.8); N.head.rotation.z -= 0.15; N.setFace({ eyes: 'wide', mouth: 'flat', sweat: 0.5, look: [0.5, 0] });
    ringFx(x, s, V(-5.2, 4.6, -10), (x.L * 1.8) % 1, 2.4, V(1, 0, 0)); camPath(x, V(-2.8, 4.8, 4.0), V(-2.4, 4.7, 5.2), V(4.0, 4.4, 11.4), V(3.9, 4.5, 11.5), 44); nightLook(0.8); needH(x, N); return s; });
  // 54.70 "Fui até o quarto da minha irmã." — walking down the corridor, scared; the camera backs up ahead of him
  at(54.70, 'fui', x => { const s = COR; COR.userData.room.doors.dele.set(1); put(x, s, N, 0.0, 7.4, Math.PI); walkPath(N, x.L, 0, 1.9, [0.0, 7.4], [0.8, -2.0], { stride: 1.6 }); alive(N, x.t, 0.4); pose15(N, 'scared', 0.45, x.t); N.setFace({ eyes: 'wide', mouth: 'wavy', sweat: 0.7 });
    const z = N.root.position.z; camAt(x, V(0.4, 4.7, z - 7.6), V(0.8, 4.2, z), 44); nightLook(0.8); needH(x, N); return s; });
  // ======================= PART 3 (56.47 – 83.66 s) — the night =======================
  const DOOR_IN = 1; // sister's door: already swung open into her room (leaf against the hall wall)
  const TORTO_P = V(-7.0, 0, -10), TORTO_RY = Math.PI / 2;
  const torto = (x, s, pose = {}, o = {}) => scare(x, s, E.torto, TORTO_P, TORTO_RY, { drop: 0.9, head: [0.1, 0, 0], ...pose }, { allowObst: new Set(['batente', 'irma', 'parede']), ...o });
  const HN = V(0.7, 0, -8.0); // where HE stands facing her door
  const atWin = V(0.6, 0, -14.2); // HIM at the corridor window (facing -z)
  // 56.47 "Na porta," — he stops: her door creaks open by itself (pink light spilling out)
  at(56.47, 'porta', x => { const s = COR; nightLook(0.8); s.userData.sisDoor.set(0.15 + 0.85 * eio(seg(x.L, 0.04, 0.9))); put(x, s, N, 0.9, -4.6, Math.PI); walkPath(N, x.L, 0, 0.5, [0.9, -3.6], [0.8, -5.6], { stride: 1.4 }); alive(N, x.t, 0.4); lookTo(N, V(-6, 4.4, -10), sm(seg(x.L, 0.3, 0.8)));
    N.setFace({ eyes: 'wide', mouth: 'o', sweat: 0.6, look: [-0.5, 0] }); camPath(x, V(2.6, 4.8, -15.6), V(2.3, 4.7, -14.6), V(0.4, 4.2, -5.2), V(0.2, 4.2, -5.4), 44); needH(x, N); return s; });
  // 57.54 "tinha um espantalho." — in the doorway, lit from behind by her pink lamp: a scarecrow
  at(57.54, 'espantalho2', x => { const s = COR; nightLook(0.8); s.userData.sisDoor.set(DOOR_IN); const e = torto(x, s); camPath(x, V(0.2, 3.4, -6.4), V(-0.4, 3.6, -7.0), e.faceP().add(V(0, -0.4, 0)), e.faceP(), 42, { punch: 0.04, pk: 0.22 }); needE(x, e); return s; });
  // 58.30 "Mas não era o nosso." — HIM: a slow "no" with his head, sweating
  at(58.30, 'naoera', x => { const s = COR; nightLook(0.8); s.userData.sisDoor.set(DOOR_IN); put(x, s, N, HN.x, HN.z, -Math.PI / 2 + 0.25); alive(N, x.t, 0.5); headShake(N, x.L, sm(seg(x.L, 0.15, 0.3)) * (1 - sm(seg(x.L, 0.8, 1.0))) * 0.8);
    N.setFace({ eyes: 'wide', mouth: 'wavy', sweat: 0.9, brow: -0.6 }); torto(x, s, {}, { noFrame: true }); faceShot(x, N, 7.2, -0.4, 0.03, 40, { push: 0.1, dy: -0.6 }); needH(x, N); return s; });
  // 59.60 "Era outro." — low angle on IT: a different sack face, a crooked stitched grin
  at(59.60, 'outro', x => { const s = COR; nightLook(0.8); s.userData.sisDoor.set(DOOR_IN); const e = torto(x, s); camPath(x, V(-2.8, 3.2, -8.2), V(-3.4, 3.6, -8.8), e.faceP(), e.faceP(), 40); needE(x, e); return s; });
  // 60.36 "Mais alto," — tilt up its whole body, from the boots to the head
  at(60.36, 'alto', x => { const s = COR; nightLook(0.8); s.userData.sisDoor.set(DOOR_IN); const e = torto(x, s, {}, { noFrame: x.L < 0.55 }); const k = eio(x.u);
    camAt(x, V(-1.8, mix(1.4, 3.6, k), -9.4), V(-7.0, mix(1.2, 6.8, k), -10), 46); if (x.L > 0.55) needE(x, e); return s; });
  // 61.22 "torto," — Dutch angle on its tilted head
  at(61.22, 'torto', x => { const s = COR; nightLook(0.8); s.userData.sisDoor.set(DOOR_IN); const e = torto(x, s); const f = e.faceP(); const a = 0.26 * eio(seg(x.L, 0, 0.6)); camera.up.set(0, Math.cos(a), Math.sin(a));
    camPath(x, V(-3.0, 6.0, -9.2), V(-3.5, 6.2, -9.5), f, f, 40); needE(x, e); return s; });
  // 62.16 "com o chapéu rasgado." — orbit around the torn straw hat
  at(62.16, 'chapeu', x => { const s = COR; nightLook(0.8); s.userData.sisDoor.set(DOOR_IN); const e = torto(x, s, {}, { noFrame: true }); const h = e.hat.getWorldPosition(V(0, 0, 0)); const a = -0.5 + 0.8 * eio(x.u);
    camAt(x, h.clone().add(V(Math.cos(a) * 3.2 + 0.2, 0.9, Math.sin(a) * 3.2)).add(V(0, 0, 0)), h, 40); x.focus = 3.2; needV(x, h, 'chapeu'); x.lensOk = new Set(['espantalho-torto']); return s; });
  // 63.18 "E pela janela, no quintal," — he turns to the window at the end of the corridor; moonlight on his face
  at(63.18, 'janela', x => { const s = COR; nightLook(0.8); s.userData.sisDoor.set(DOOR_IN); const k = eio(seg(x.L, 0.0, 0.7)); put(x, s, N, mix(HN.x, atWin.x, k), mix(HN.z, atWin.z, k), mix(-Math.PI / 2, -Math.PI, k)); if (k > 0 && k < 1) walkPath(N, x.L, 0, 0.7, [HN.x, HN.z], [atWin.x, atWin.z], { face: false });
    alive(N, x.t, 0.5); N.setFace({ eyes: 'wide', mouth: 'flat', sweat: 0.6 }); torto(x, s, {}, { noFrame: true }); camPath(x, V(-0.8, 4.8, -18.4), V(-0.4, 4.7, -18.0), V(0.4, 4.4, -12), V(0.6, 4.6, -14.2), 44); needH(x, N); return s; });
  // 64.94 "eu vi o nosso espantalho," — the yard at night: OUR scarecrow under the lamp
  at(64.94, 'vi', x => { const s = farm(x, 'night', V(-7, 0, 32)); const e = scare(x, s, E.pai, FM.sc.yard, Math.PI, { drop: 0.9, head: [0.1, 0, 0.04] });
    camPath(x, V(-4.6, 3.4, 25.0), V(-5.6, 4.2, 27.2), e.faceP().add(V(0, -0.6, 0)), e.faceP(), 44); needE(x, e); return s; });
  // 66.71 "parado, encarando o outro." — over its shoulder: the house; in her window, the crooked one staring back
  at(66.71, 'encarando', x => { const s = farm(x, 'night', V(0, 0, 20)); scare(x, s, E.pai, FM.sc.yard, Math.PI + 0.12, { drop: 0.9, head: [-0.05, 0.1, 0.04] }, { noFrame: true });
    const t2 = scare(x, s, E.torto, V(7, FM.porchY - 1.7, 6.95), 0, { drop: 0.95, head: [0.05, -0.1, 0] }, { allowObst: new Set(['casa']) });
    camPath(x, V(-11.2, 9.0, 43.0), V(-10.6, 8.6, 41.6), V(3.4, 5.0, 10), V(6.0, 5.0, 8.6), 44, { punch: 1.28, pk: 0.16 }); needE(x, t2, { noOcc: true }); return s; });
  // 68.69 "Foi aí que eu entendi." — HIM at the window: realization (punch-in on "entendi")
  at(68.69, 'entendi', x => { const s = COR; nightLook(0.8); s.userData.sisDoor.set(DOOR_IN); put(x, s, N, atWin.x, atWin.z, Math.PI); alive(N, x.t, 0.5); N.setFace(x.L < 0.58 ? { eyes: 'wide', mouth: 'flat' } : { eyes: 'circle', mouth: 'o', sweat: 0.6 }); startle(N, x.L, 0.58, 0.4);
    flash(x, 0.58, 0.05, 0.2); faceShot(x, N, 6.4, 0.25, 0.04, 40, { push: 0.1, punch: 0.58, pk: 0.25, dy: -0.6 }); needH(x, N); return s; });
  // 69.98 "Os espantalhos não são bonecos." — night: the field ones on their posts... blink -> all heads turned to us
  at(69.98, 'bonecos', x => { const s = farm(x, 'night', V(-6, 0, 46)); const mv = lid(x, 0.93, 0.34); [-16, -9, -2, 5].forEach((px, i) => scare(x, s, E.field[i], V(px, 0, 48.4), Math.PI, { post: true, head: mv ? [0.22, (px + 5.5) * 0.035, 0.18 * (i % 2 ? 1 : -1)] : [0.05, 0.5 * (i % 2 ? 1 : -1), 0.05] }, { noFrame: i !== 0 }));
    camPath(x, V(-25, 3.8, 39.5), V(-23, 4.2, 41.0), V(-12, 6.0, 48.4), V(-11.5, 6.2, 48.4), 46, { lin: true }); needE(x, E.field[0], { noOcc: true }); return s; });
  // 72.32 "São as pessoas" — (memory, daylight) a farmer in the corn path, nervous, eyes wide open
  const fazP = V(0, 0, 60);
  at(72.32, 'pessoas', x => { const s = farm(x, 'day', V(0, 0, 60)); flashback(); put(x, s, FAZ2, fazP.x, fazP.z, Math.PI); alive(FAZ2, x.t, 0.6); FAZ2.head.rotation.y += 0.3 * Math.sin(x.t * 2.2); FAZ2.setFace({ eyes: 'wide', mouth: 'wavy', sweat: 0.7, look: [0.5 * Math.sin(x.t * 2.2), 0] });
    faceShot(x, FAZ2, 6.8, 0.2, 0.05, 40, { push: 0.1, dy: -0.7 }); needH(x, FAZ2); return s; });
  // 73.36 "que piscaram na hora errada." — she BLINKS... the frame blinks... and in her place stands a scarecrow, straw raining down
  at(73.36, 'errada', x => { const s = farm(x, 'day', V(0, 0, 60)); flashback(); const sw = lid(x, 0.2, 0.42); if (!sw) { put(x, s, FAZ2, fazP.x, fazP.z, Math.PI); alive(FAZ2, x.t, 0.6); FAZ2.setFace(x.L > 0.06 ? { eyes: 'closed', mouth: 'flat' } : { eyes: 'wide', mouth: 'wavy', sweat: 0.7 }); faceShot(x, FAZ2, 6.8, 0.2, 0.05, 40, { push: 0.1, dy: -0.7 }); needH(x, FAZ2); }
    else { const e = scare(x, s, E.faz, fazP, Math.PI, { drop: 0.9, head: [0.1, 0, 0.05] }); strawBurst(x, s, fazP.clone().add(V(0, 3.2, 0)), seg(x.L, 0.41, 1.4)); shot(x, e.faceP().add(V(0, -0.8, 0)), V(Math.sin(0.2), 0.05, -Math.cos(0.2)), 6.8, 40, { push: 0.1 }); needE(x, e); } return s; });
  // 74.90 "Aquele no quintal" — the yard: OUR scarecrow, closer... the eye closes at the end
  at(74.90, 'quintal', x => { const s = farm(x, 'night', V(-7, 0, 32)); const e = scare(x, s, E.pai, FM.sc.yard, Math.PI, { drop: 0.9, head: [0.12, 0, 0.04] }); lidHold(x, 1.24, 0.2);
    camPath(x, V(-5.8, 4.6, 27.6), V(-6.3, 5.0, 29.0), e.faceP().add(V(0, -0.3, 0)), e.faceP(), 40); needE(x, e); return s; });
  // 76.34 "era o meu pai." — the eye opens: it is DAD standing there, in the same place, warm golden light around him
  at(76.34, 'meupai', x => { const s = farm(x, 'night', V(-7, 0, 32)); lidOpen(x, 0.24); put(x, s, PAI, FM.sc.yard.x, FM.sc.yard.z, Math.PI); alive(PAI, x.t, 0.5); PAI.setFace({ eyes: 'happy', mouth: 'smile' }); aura(x, s, V(FM.sc.yard.x, 2.6, FM.sc.yard.z), 0.9, 2.4); glowAt(x, s, headP(PAI, 0.2), 0.35, 4.2, '#ffd890');
    warm(1.4); const p = headP(PAI, -0.3); camPath(x, V(-5.8, 4.6, 27.4), V(-6.2, 5.0, 28.6), p.clone().add(V(0, -0.5, 0)), p, 42); needH(x, PAI); return s; });
  // 77.06 "Ele nunca quis atacar a gente." — HIM at the window: tender, a tear, slow "no"
  at(77.06, 'atacar', x => { const s = COR; nightLook(0.6); warm(0.4); s.userData.sisDoor.set(DOOR_IN); put(x, s, N, atWin.x, atWin.z, Math.PI); alive(N, x.t, 0.5); headShake(N, x.L * 0.6, 0.5 * sm(seg(x.L, 0.1, 0.3)) * (1 - sm(seg(x.L, 1.2, 1.6)))); N.setFace({ eyes: 'sad', mouth: 'frown', tears: sm(seg(x.L, 0.3, 1.0)) });
    faceShot(x, N, 5.8, -0.2, 0.04, 38, { push: 0.1, dy: -0.6 }); needH(x, N); return s; });
  // 78.76 "Ele estava chegando perto para proteger a minha irmã," — the porch again: but now we see it FACING OUT, guarding her window, gold aura
  at(78.76, 'proteger', x => { const s = farm(x, 'night', V(6, 0, 14)); const e = scare(x, s, E.pai, V(7, FM.porchY, 11.4), 0, { drop: 0.55 + 0.1 * Math.sin(x.t), fwd: -0.1, head: [0.15, 0, 0.04] }); aura(x, s, V(7, FM.porchY + 3.2, 11.4), 0.8, 2.4); warm(0.6);
    camPath(x, V(4.4, 3.6, 24.6), V(5.6, 4.2, 21.4), V(6.8, 5.2, 10), V(7.0, 5.6, 10), 44); needE(x, e); needV(x, V(7, 5.0, 8), 'janela'); return s; });
  // 81.66 "antes que um dos outros chegasse primeiro." — the corn edge at night: a whole row of scarecrows facing the house... blink -> they are over the fence
  at(81.66, 'outros', x => { const s = farm(x, 'night', V(0, 0, 44)); const mv = lid(x, 0.9, 0.34); [-20, -13, -6, 6, 13, 20].forEach((px, i) => scare(x, s, E.field[i], V(px + (mv ? 0.6 : 0), 0, mv ? 41.4 - (i % 2) * 1.5 : 47.6), Math.PI + (px > 0 ? 0.12 : -0.12), { drop: 0.88, head: [0.18, 0, 0.12 * (i % 2 ? 1 : -1)] }, { noFrame: true, allowObst: new Set(['cerca']) }));
    camPath(x, V(0.0, 6.0, 18), V(0.0, 6.5, 22), V(0, 4.5, 46), V(0, 4.7, 46), 50); needV(x, V(0, 4.5, 46), 'milho'); return s; });
  // ======================= PART 4 (83.66 – 110.37 s) — the stare, the escape, the morning =======================
  const HG = V(1.6, 0, -10.0); // HIM guarding the corridor in front of her door, facing the crooked one
  const guard = (x, s, o = {}) => { s.userData.sisDoor.set(DOOR_IN); nightLook(0.8); put(x, s, N, HG.x, HG.z, -Math.PI / 2); alive(N, x.t, 0.5); torto(x, s, { head: [0.12, 0, 0.1 + 0.04 * Math.sin(x.t * 0.7)] }, { noFrame: o.tortoFrame !== true }); return N; };
  const eyesShot = (x, dist = 3.4, fov = 34, ang = 0.12) => faceShot(x, N, dist, ang, 0.02, fov, { push: 0.08, dy: -0.05 });
  // 83.66 "Eu gritei para ela correr" — he SCREAMS toward her room, hands at his mouth
  at(83.66, 'gritei', x => { const s = COR; s.userData.sisDoor.set(DOOR_IN); nightLook(0.8); put(x, s, N, 2.6, -11.6, -1.2); alive(N, x.t, 0.5); const k = springE(seg(x.L, 0.08, 0.4)); N.torso.rotation.x -= 0.12 * k; N.head.rotation.x -= 0.15 * k;
    N.setFace(x.L > 0.1 ? { eyes: 'circle', mouth: 'scream', sweat: 1 } : { eyes: 'wide', mouth: 'o' }); shake(x, 0.04 * k); torto(x, s, {}, { noFrame: true }); faceShot(x, N, 6.2, 0.75, 0.04, 42, { push: 0.1, dy: -0.6, punch: 0.1, pk: 0.18 }); needH(x, N); return s; });
  // 84.84 "correr" — her room: she bolts upright on the bed, eyes like plates
  at(84.84, 'correr', x => { const s = IRM; s.userData.mood(true); nightLook(0.7); put(x, s, IRMA, -5.4, -1.45, 0); sit15(IRMA, 1.95); IRMA.allowObst = new Set(['cama']); lap(IRMA, 1); startle(IRMA, x.L, 0.04, 0.6); IRMA.setFace({ eyes: 'circle', mouth: 'o', sweat: 0.8 });
    IRMA.head.rotation.y += 0.4 * sm(seg(x.L, 0.15, 0.5)); camPath(x, V(-3.6, 4.2, 6.6), V(-4.0, 4.1, 5.2), V(-5.4, 3.4, -1.6), V(-5.5, 3.4, -1.6), 44, { punch: 0.05, pk: 0.15 }); needH(x, IRMA); return s; });
  // 85.51 "e fiquei ali," — HIM, arms open, blocking the corridor; low angle (a wall between her and it)
  at(85.51, 'fiquei', x => { const s = COR; guard(x, s); pose15(N, 'armsOpen', springE(seg(x.L, 0.02, 0.4)), x.t); N.setFace({ eyes: 'angry', mouth: 'grimace', sweat: 0.7, brow: 0.8 });
    camPath(x, V(-3.2, 2.0, -7.4), V(-3.0, 2.3, -7.8), headP(N, -0.9), headP(N, -0.6), 46); needH(x, N); return s; });
  // 86.43 "encarando o espantalho torto," — over his shoulder: the crooked one in her doorway
  at(86.43, 'encarando2', x => { const s = COR; guard(x, s, { tortoFrame: true }); N.noFrame = true; N.setFace({ eyes: 'wide', mouth: 'flat' }); const f = E.torto.faceP();
    camPath(x, V(4.6, 5.6, -8.2), V(3.9, 5.4, -8.8), f.clone().add(V(0, -0.5, 0)), f, 40, { punch: 1.1, pk: 0.2 }); needE(x, E.torto); return s; });
  // 88.18 "sem piscar." — extreme close of his eyes, wide open
  at(88.18, 'sempiscar', x => { const s = COR; guard(x, s); N.setFace({ eyes: 'wide', mouth: 'flat', look: [0, 0] }); eyesShot(x, 3.4, 34); needH(x, N, { noOcc: true }); return s; });
  // 89.23 "Meus olhos arderam," — red heat creeping in, sweat, tremor
  at(89.23, 'arderam', x => { const s = COR; guard(x, s); N.setFace({ eyes: 'wide', mouth: 'grimace', sweat: 1 }); const k = sm(seg(x.L, 0.3, 1.1)); tint(1 + 0.25 * k, 0.95 - 0.08 * k, 0.95 - 0.1 * k); shake(x, 0.012 * k); eyesShot(x, 4.2, 36, -0.15); needH(x, N, { noOcc: true }); return s; });
  // 90.41 "lacrimejaram," — tears welling
  at(90.41, 'lacrimejaram', x => { const s = COR; guard(x, s); N.setFace({ eyes: 'wide', mouth: 'wavy', sweat: 1, tears: sm(seg(x.L, 0.05, 0.8)) }); tint(1.2, 0.9, 0.88); eyesShot(x, 3.8, 34, 0.25); needH(x, N, { noOcc: true }); return s; });
  // 91.49 "queimaram." — rivers of tears, shaking, but the eyes stay OPEN
  at(91.49, 'queimaram', x => { const s = COR; guard(x, s); N.setFace({ eyes: 'wide', mouth: 'grimace', sweat: 1, cry: 1, tears: 1 }); tint(1.28, 0.86, 0.84); shake(x, 0.03); N.head.rotation.z += 0.03 * Math.sin(x.t * 30); eyesShot(x, 4.6, 38, 0); needH(x, N, { noOcc: true }); return s; });
  // 92.18 "Ela pulou a janela" — outside: she leaps out of her window onto the porch
  at(92.18, 'pulou', x => { const s = farm(x, 'night', V(6, 0, 12)); const kj = seg(x.L, 0, 0.5), ka = eo(kj); const y = FM.porchY + (kj < 1 ? 1.5 * (1 - ka) + 1.2 * Math.sin(Math.PI * kj) : 0);
    put(x, s, IRMA, 7.0, mix(8.4, 10.6, ka), 0, y); IRMA.allowObst = new Set(['casa', 'varanda']); if (kj >= 1) walkPath(IRMA, x.L, 0.55, 1.37, [7.0, 10.6], [3.6, 13.2], { run: 1, stride: 2.2 }); else { pose15(IRMA, 'stretch', 0.6 * Math.sin(Math.PI * kj), x.t); IRMA.legR.piv.rotation.x -= 0.6 * Math.sin(Math.PI * kj); }
    IRMA.setFace({ eyes: 'wide', mouth: 'o', sweat: 0.8 }); if (kj >= 0.98) startle(IRMA, x.L, 0.5, 0.3); camPath(x, V(0.8, 5.2, 20.5), V(0.6, 5.0, 19.6), V(6.4, 3.0, 10.0), V(4.6, 2.8, 12.6), 44); needH(x, IRMA); return s; });
  // 93.55 "e correu até a casa do vizinho." — she sprints across the yard toward the neighbour's lit windows; camera runs alongside
  at(93.55, 'correu', x => { const s = farm(x, 'night', V(10, 0, 26)); put(x, s, IRMA, 1.0, 22.0, 0); walkPath(IRMA, x.L, 0, 1.71, [1.0, 22.0], [15.0, 27.0], { run: 1, stride: 2.4, ramp: 0.05 }); IRMA.torso.rotation.x += 0.15; IRMA.setFace({ eyes: 'wide', mouth: 'o', sweat: 0.8, look: [-0.6, 0] }); IRMA.head.rotation.y -= 0.5 * sm(seg(x.L, 0.6, 1.0)) * (1 - sm(seg(x.L, 1.2, 1.5)));
    const p = IRMA.root.position; x.noBg = x.L > 0.7; yardFill.position.set(p.x + 7, 5.5, p.z + 3); camAt(x, V(p.x + 6.5, 3.4, p.z + 1.5), V(p.x, 3.0, p.z), 46); needH(x, IRMA); return s; });
  // 95.26 "E eu pisquei." — HIM: the eyes finally close... and the screen goes black with them
  at(95.26, 'pisquei', x => { const s = COR; guard(x, s); const sh = x.L > 0.52; N.setFace(sh ? { eyes: 'closed', mouth: 'grimace', tears: 1 } : { eyes: 'wide', mouth: 'grimace', sweat: 1, tears: 1 }); tint(1.15, 0.92, 0.9); lidHold(x, 0.5, 0.3); eyesShot(x, 4.4, 36, 0.1); needH(x, N, { noOcc: true }); return s; });
  // 96.64 "De manhã," — the eye opens on a golden dawn over the corn
  at(96.64, 'manha3', x => { const s = farm(x, 'dawn', V(0, 0, 100)); lidOpen(x, 0.3); scare(x, s, E.pai, V(-3.0, 0, 110), Math.PI, { post: true, head: [0.1, 0, 0.04] }, { noFrame: true }); scare(x, s, E.heroi, V(3.0, 0, 110), Math.PI, { post: true, head: [0.1, 0, -0.04] }, { noFrame: true });
    camPath(x, V(4, 30, 64), V(2, 24, 74), V(0, 2, 108), V(0, 3, 110), 48); needV(x, V(0, 4, 110), 'clareira'); return s; });
  // 97.69 "tinha dois espantalhos no milharal," — the clearing: TWO scarecrows on posts
  at(97.69, 'dois', x => { const s = farm(x, 'dawn', V(0, 0, 108)); const a = scare(x, s, E.pai, V(-3.0, 0, 110), Math.PI, { post: true, head: [0.1, 0.05, 0.04] }); const b = scare(x, s, E.heroi, V(3.0, 0, 110), Math.PI, { post: true, head: [0.1, -0.05, -0.04] });
    camPath(x, V(-0.6, 4.6, 91.5), V(-0.2, 5.0, 95.5), V(0, 5.0, 110), V(0, 5.4, 110), 52); needE(x, a, { noOcc: true }); needE(x, b, { noOcc: true }); return s; });
  // 99.66 "lado a lado." — slow lateral orbit: the two side by side, wind in the corn
  at(99.66, 'lado', x => { const s = farm(x, 'dawn', V(0, 0, 108)); const a = scare(x, s, E.pai, V(-3.0, 0, 110), Math.PI, { post: true, head: [0.1, 0.05, 0.04], wind: 1 }); const b = scare(x, s, E.heroi, V(3.0, 0, 110), Math.PI, { post: true, head: [0.1, -0.05, -0.04], wind: 1 });
    const ang = -1.25 + 0.15 * eio(x.u); camAt(x, V(Math.sin(ang) * 7.8, 5.2, 110 - Math.cos(ang) * 7.8), V(0, 5.4, 110), 50); needE(x, a, { noOcc: true }); needE(x, b, { noOcc: true }); return s; });
  // 100.54 "Um com o relógio do meu pai," — the watch on the left one's wrist, catching the first sun
  at(100.54, 'relogio2', x => { const s = farm(x, 'dawn', V(0, 0, 108)); const e = scare(x, s, E.pai, V(-3.0, 0, 110), Math.PI, { post: true, head: [0.1, 0.05, 0.04] }, { noFrame: true }); scare(x, s, E.heroi, V(3.0, 0, 110), Math.PI, { post: true }, { noFrame: true }); const w = e.watchP();
    camPath(x, w.clone().add(V(-1.2, 0.8, -3.6)), w.clone().add(V(-0.6, 0.4, -2.0)), w.clone().add(V(0.2, 0.3, 0)), w, 38, { punch: 0.85, pk: 0.12 }); glowAt(x, s, w.clone().add(V(-0.15, 0.1, -0.15)), 0.7 * Math.sin(Math.PI * seg(x.L, 0.8, 1.6)), 0.8, '#fff2b0'); x.focus = 2.4; x.lensOk = new Set(['espantalho-pai']); needV(x, w, 'relogio'); return s; });
  // 102.51 "o outro com a minha camisa vermelha." — the right one: red tank top, blue top hat. Push in to the sack face
  at(102.51, 'camisa', x => { const s = farm(x, 'dawn', V(0, 0, 108)); scare(x, s, E.pai, V(-3.0, 0, 110), Math.PI, { post: true }, { noFrame: true }); const e = scare(x, s, E.heroi, V(3.0, 0, 110), Math.PI, { post: true, head: [0.1, -0.05, -0.04] }); const c = e.chestP(), f = e.faceP();
    camPath(x, c.clone().add(V(1.2, 0.2, -6.4)), f.clone().add(V(0.6, -0.4, -4.4)), c, f.clone().add(V(0, -0.4, 0)), 42, { punch: 1.22, pk: 0.15 }); needE(x, e); return s; });
  // 105.01 "Nesta cidade, ninguém pisca na plantação." — crane up: scarecrows everywhere in the corn, all watching the house
  const FIELD6 = [[-14, 96], [12, 98], [-20, 120], [18, 124], [-8, 132], [9, 138]];
  at(105.01, 'cidade', x => { const s = farm(x, 'morning', V(0, 0, 110)); scare(x, s, E.pai, V(-3.0, 0, 110), Math.PI, { post: true }, { noFrame: true }); scare(x, s, E.heroi, V(3.0, 0, 110), Math.PI, { post: true }, { noFrame: true });
    FIELD6.forEach(([px, pz], i) => scare(x, s, E.field[i], V(px, 0, pz), Math.PI + px * 0.012, { post: true, head: [0.1, 0, 0.05 * (i % 2 ? 1 : -1)] }, { noFrame: true }));
    const k = eio(x.u); camAt(x, V(mix(0, 3, k), mix(5, 34, k), mix(90, 78, k)), V(0, mix(5, 2, k), mix(110, 114, k)), 50); needV(x, V(0, 5, 110), 'clareira'); return s; });
  // 107.99 "Agora, eu nunca mais pisco." — HIS scarecrow face, extreme close... blink... and its head has turned to look straight at us
  at(107.99, 'nunca', x => { const s = farm(x, 'morning', V(0, 0, 108)); scare(x, s, E.pai, V(-3.0, 0, 110), Math.PI, { post: true }, { noFrame: true }); const mv = lid(x, 1.4, 0.3);
    const e = scare(x, s, E.heroi, V(3.0, 0, 110), Math.PI, { post: true, head: mv ? [0.02, 0, 0] : [0.14, -0.45, -0.06] }); const f = e.faceP();
    camPath(x, f.clone().add(V(0.4, 0.1, -5.6)), f.clone().add(V(0.2, 0.05, -3.8)), f.clone().add(V(0, -0.15, 0)), f.clone().add(V(0, -0.1, 0)), 38, { punch: 1.6, pk: 0.12 }); needE(x, e); return s; });
  const DUR = 110.37; return { SHOTS: SHOTS_, DUR }; }
