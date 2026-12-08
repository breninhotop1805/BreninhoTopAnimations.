// EP14 "O substituto" — shot list. Each shot illustrates its phrase literally; cut ~1 frame before the word (onset − 0.04).
// HIS model never changes. Camera ALWAYS alive: push-in ~12%/s + short orbit/drift, punch-in on key words.
import * as THREE from 'three';
import { walkPath, alive, gestW, eio, eo, sm, seg, mix, cl, startle, talk, sit15, reach, springE } from './act.js';
import { pose15, POSE15 } from './poses15.js';
import { SC } from './kit.js';
import { CL, HL, FT, LB, DR } from './sets14.js';
import { CHAMPS } from './props14.js';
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
export function makeShots(ctx) { const { C, S, P, FX, camera, grade, bloom, bokeh } = ctx; const SHOTS_ = []; let NI = 0; const at = (t, name, fn, o = {}) => SHOTS_.push({ t, name, fn, i: NI++, ...o });
  const N = C.N, K = C.kids, A = C.adults;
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
  // ======================= EP14 helpers =======================
  const CLs = S.cls, HLs = S.hall, FTs = S.fotos, LBs = S.lib, DRs = S.dir, PRs = S.profs, YDs = S.yard;
  const CU = CLs.userData, BOARD = CU.board, HU = HLs.userData, FU = FTs.userData;
  const SUB = C.SUB, RAFA = C.RAFA, DIR = C.DIR, SEC = C.SEC;
  const SUBF = { eyes: 'normal', mouth: 'flat', brow: null };
  POSE15.behind = { arms: c => [[c.armR, c.torso, V(-0.42, 0.62, -0.62)], [c.armL, c.torso, V(0.42, 0.62, -0.62)]], head: [0.04, 0, 0] };
  POSE15.oneUp = { arms: c => [[c.armR, c.torso, V(-1.0, 2.75, 0.55)]], head: [0.06, 0, 0.06] };
  POSE15.bowHands = { arms: c => [[c.armR, c.torso, V(-0.14, 0.8, 0.72)], [c.armL, c.torso, V(0.14, 0.8, 0.72)]] };
  POSE15.handUp = { arms: c => [[c.armR, c.torso, V(-0.75, 3.05, 0.35)]], head: [0, 0, 0.08] };
  POSE15.cheek = { arms: c => [[c.armR, c.head, V(-0.62, 0.52, 0.42)]], head: [0.04, 0, -0.12] };
  POSE15.palmsOut = { arms: c => [[c.armR, c.torso, V(-0.55, 1.7, 1.35)], [c.armL, c.torso, V(0.55, 1.7, 1.35)]], torso: [-0.12, 0, 0], head: [-0.06, 0, 0], shake: 0.015, face: { eyes: 'circle', mouth: 'grimace', sweat: 1 } };
  POSE15.pointAt = { arms: c => [[c.armR, c.torso, V(-0.6, 1.6, 2.0)]], head: [0, 0, 0] };
  const seatOf = (r, c_) => { const st = CL.seat(r, c_); return { x: st.x, z: st.z, ry: Math.PI }; };
  const KSEATS = [[0, 0], [0, 2], [1, 0], [1, 1], [1, 3], [2, 0], [2, 1], [2, 2]];
  const deskOf = (r, c_) => { const st = CL.seat(r, c_); return V(st.x, SC.table, st.dz); };
  const seated = (x, s, c, st, T, seed = 0) => { sitAt(x, s, c, st); c.allowObst = new Set(['cadeira', 'carteira', 'mesa']); alive(c, T, 0.8, seed); return c; };
  // the class: every kid at its desk (o.skip: indexes), looking at o.look, face o.face(i), o.frame: indexes whose faces are checked
  function classKids(x, s, T, o = {}) { K.forEach((k, i) => { if (o.skip?.includes(i)) return; const [r, cc] = KSEATS[i]; seated(x, s, k, seatOf(r, cc), T, i); k.noFrame = true; if (o.look) lookTo(k, typeof o.look === 'function' ? o.look(i) : o.look, o.lw ?? 0.8); if (o.face) k.setFace(typeof o.face === 'function' ? o.face(i) : o.face); });
    if (o.rafa) { seated(x, s, RAFA, seatOf(0, 1), T, 9); RAFA.noFrame = true; if (o.look) lookTo(RAFA, typeof o.look === 'function' ? o.look(9) : o.look, o.lw ?? 0.8); } }
  const heroSeat = (x, s, T) => seated(x, s, N, seatOf(1, 2), T, 3);
  const ringFx = (x, s, p, k, rmax = 6, face = V(0, 0, 1)) => { const r = P.ring; s.add(r); r.position.copy(p); r.lookAt(p.clone().add(face)); r.scale.setScalar(Math.max(0.01, 0.5 + rmax * eo(k))); r.material.opacity = (1 - k) * (k > 0 ? 1 : 0); };
  // golden 3D number: slams in with a spring at a, sparks + ring
  const bigNum = (x, s, obj, p, a = 0.05, sc = 1) => { if (x.L < a) return; s.add(obj); obj.position.copy(p); obj.position.y += 0.1 * Math.sin(x.t * 3); const k = springE(seg(x.L, a, a + 0.45)); obj.scale.setScalar(Math.max(0.01, sc * k)); obj.lookAt(camera.position); obj.rotateY(0.18 * Math.sin(x.t * 2.2));
    sparks(x, s, p.clone().add(V(0, -0.6, 0)), { r: 1.6 * sc, size: 0.28, amt: cl(k), col: '#ffe08a', up: 2 }); const kr = seg(x.L, a, a + 0.6); if (kr < 1) ringFx(x, s, p, kr, 5 * sc, camera.position.clone().sub(p).normalize()); flash(x, a, 0.12, 0.2); };
  // the floating chalk (writing by itself): its lower tip at `tip`, dust falling
  const flyChalk = (x, s, tip, o = {}) => { const ch = P.chalk; s.add(ch); ch.rotation.set(0.45, 0, 0.55 + 0.12 * Math.sin(x.t * 22)); ch.position.copy(tip).add(V(-0.16, 0.24, 0.12)); ch.position.x += 0.025 * Math.sin(x.t * 31); ch.position.y += 0.025 * Math.sin(x.t * 27);
    if (o.dust !== false) sparks(x, s, tip.clone().add(V(0, -0.05, 0.12)), { r: 0.3, size: 0.09, col: '#ffffff', up: -0.7, speed: 1.3, amt: o.amt ?? 0.9 }); };
  // gold particles flowing on an arc A -> B
  const stream = (x, s, A, B, amt = 1, o = {}) => { const g = FX.gold; s.add(g); g.position.set(0, 0, 0); const mid = A.clone().lerp(B, 0.5).add(V(0, o.arc ?? 1.2, 0)); g.children.forEach(h => { const ph = (h.userData.ph + x.t * (o.speed || 0.7)) % 1;
      const p = A.clone().multiplyScalar((1 - ph) * (1 - ph)).add(mid.clone().multiplyScalar(2 * ph * (1 - ph))).add(B.clone().multiplyScalar(ph * ph)); const r = 0.35 * h.userData.r * Math.sin(ph * Math.PI); p.x += Math.cos(h.userData.a + x.t * 3) * r; p.y += Math.sin(h.userData.a + x.t * 3) * r; p.z += Math.sin(h.userData.a * 1.7 + x.t * 2) * r;
      h.position.copy(p); h.scale.setScalar(0.2 * (0.5 + 0.6 * Math.sin(ph * Math.PI))); h.material.opacity = amt * Math.sin(ph * Math.PI); }); };
  const glowAt = (x, s, p, amt = 1, sz = 2.4, col = '#ffd860') => { const g = FX.glow; s.add(g); g.position.copy(p); g.scale.setScalar(sz * (0.9 + 0.1 * Math.sin(x.t * 9))); g.material.opacity = amt; g.material.color.set(col); };
  const headShake = (c, T, amt = 1) => { c.head.rotation.y += 0.32 * amt * Math.sin(T * 8.5); };
  const bow = (c, w) => { c.torso.rotation.x += 0.62 * w; c.head.rotation.x += 0.22 * w; c.hip.position.y -= 0.05 * w; };
  const faceShot = (x, c, dist, ang = 0, up = 0.05, fov = 42, o = {}) => shot(x, headP(c, -0.3), front(c, ang, up), dist, fov, o);
  const SUBface = (c = SUB, f = {}) => c.setFace({ ...SUBF, ...f });
  // weekday flip board in the corridor (HIM walking under it)
  const dayShot = (x, a, b, ca, cb, dir = 1, face = { eyes: 'normal', mouth: 'smile' }) => { const s = HLs; const T = x.t; HU.day.set(a, b, eo(seg(x.L, 0.1, 0.55)), ca, cb); put(x, s, N, 0, -20.5, 0); walkPath(N, x.L, -0.3, x.d + 1.2, [-1.8 * dir, -20.5], [1.8 * dir, -20.5]); alive(N, T); N.setFace(face); lookTo(N, V(0, 9.5, -27.5), 0.45);
    camPath(x, V(0.6 * dir, 5.4, -9.0), V(0.2 * dir, 5.6, -10.6), V(0, 6.6, -27), V(0, 7.0, -27), 46); return s; };
  // ======================= SHOTS =======================
  // 0.00 "Na minha escola" — the school yard, HIM walking toward us, kids playing behind
  at(0.0, 'abertura', x => { const s = YDs; const T = x.t; put(x, s, N, 0, 0, 0); walkPath(N, x.L, -0.4, 2.2, [0, -6.5], [0, 2.5]); alive(N, T); N.setFace({ eyes: 'happy', mouth: 'grin' });
    const kk = [[K[0], [-9, -8], [-4, -12]], [K[1], [8, -4], [12, -10]], [K[3], [-11, 2], [-15, -4]]]; kk.forEach(([k, a, b], i) => { put(x, s, k, 0, 0, 0); walkPath(k, x.L, -0.6, 2.4, a, b, { run: 1 }); alive(k, T, 1, i); k.setFace({ eyes: 'happy', mouth: 'laugh' }); k.noFrame = true; });
    const z = N.root.position.z; shot(x, V(0, 4.6, z), V(0.25, 0.05, 1), 9.5, 44, { push: 0.15, orb: 0.06 }); return s; });
  // 0.93 "quando um professor falta" — the teacher's chair EMPTY, the class looking at it ("?")
  at(0.93, 'falta', x => { const s = CLs; const T = x.t; BOARD.names(0); classKids(x, s, T, { look: V(8.5, 3.5, -8.4), lw: 0.7, frame: [0, 1, 3], face: i => ({ eyes: 'normal', mouth: i % 2 ? 'smallo' : 'flat', browUp: 1 }) });
    shot(x, V(5.8, 3.6, -3.0), V(0.55, 0.32, -0.75), 9.2, 46, { push: 0.14, orb: -0.05 }); bubble(x, s, FX.q, headP(K[1], 1.4), 0.5, 1.1); return s; });
  // 2.45 "vem sempre o mesmo substituto" — HIM (the SUB) walking down the corridor toward us, low angle
  at(2.45, 'mesmosub', x => { const s = HLs; const T = x.t; put(x, s, SUB, 0, 0, 0); walkPath(SUB, x.L, -1.0, 3.0, [0.6, -13], [0.6, -3.5], { stride: 2.4 }); pose15(SUB, 'behind', 1, T); SUBface(); alive(SUB, T);
    const z = SUB.root.position.z; camAt(x, V(1.4, 3.0, z + 7.2 - 0.6 * x.L), V(0.6, 5.6, z), 40); return s; });
  // 4.38 "Ele aparece nas fotos" — dolly along the old photos wall
  at(4.38, 'fotos', x => { const s = FTs; const k = eio(x.u); camAt(x, V(-1.6, 6.1, mix(-19.5, -15.0, k)), V(-7.6, 6.0, mix(-15.5, -12.6, k)), 44); x.noFaces = true; return s; });
  // 6.26 "desde 1924" — the 1924 photo + its plate, push-in
  at(6.26, 'p1924', x => { const s = FTs; const k = eio(x.u); camAt(x, V(mix(1.2, -0.6, k), 5.7, -22.5 + mix(0.6, -0.2, k)), V(-7.6, 5.75, -22.5), 40); return s; });
  // 8.08 "com a mesma cara" — the SUB himself standing next to his 1924 photo turns to us: same face
  at(8.08, 'mesmacara', x => { const s = FTs; const T = x.t; put(x, s, SUB, -5.4, -20.0, 0.95); pose15(SUB, 'behind', 1, T); alive(SUB, T); SUBface(); const k = eio(seg(x.L, 0.35, 1.05)); lookTo(SUB, V(-7.6, 6.4, -22.5), 1 - k); lookTo(SUB, camera.position, k * 0.9);
    shot(x, V(-6.0, 5.9, -21.2), V(0.8, 0.03, 0.6), 7.8, 42, { push: 0.12, orb: 0.05 }); return s; });
  // 9.79 "Ninguém sabe o nome dele" — the blank badge "???", push from the badge to his face
  at(9.79, 'nome', x => { const s = CLs; const T = x.t; BOARD.names(0); put(x, s, SUB, -1, -6.5, 0); pose15(SUB, 'behind', 1, T); alive(SUB, T); SUBface(); const k = eio(x.u);
    camAt(x, V(-0.3 + 0.4 * k, mix(4.4, 5.4, k), mix(-1.6, -2.2, k)), V(-0.7, mix(4.55, 5.6, k), -6.5), 38); bubble(x, s, FX.q, headP(SUB, 0.9).add(V(1.3, 0, 0.2)), 0.35, 1.0); return s; });
  // 11.14 "Ele só entra" — the classroom door opens, he walks in
  at(11.14, 'entra', x => { const s = CLs; const T = x.t; CU.door.set(mix(0.65, 1, eo(seg(x.L, 0, 0.3)))); put(x, s, SUB, 0, 0, 0); walkPath(SUB, x.L, -0.2, 1.3, [18.0, -2], [13.6, -2], { stride: 2.4 }); pose15(SUB, 'behind', 0.9, T); SUBface(); alive(SUB, T);
    classKids(x, s, T, { look: V(15, 5, -2), lw: 0.6 }); shot(x, V(14.6, 5.0, -2.0), V(-0.82, 0.1, 0.57), 9.2, 44, { push: 0.15 }); return s; });
  // 12.02 "pega o giz" — close on his hand taking the chalk from the ledge
  at(12.02, 'giz', x => { const s = CLs; const T = x.t; BOARD.names(0); put(x, s, SUB, 2.7, -9.75, Math.PI / 2); alive(SUB, T); SUBface(); pose15(SUB, 'behind', 1 - eo(seg(x.L, 0, 0.3)), T); SUB.allowObst = new Set(['quadro']);
    const c0 = V(4.1, 4.27, -11.22); const w = eo(seg(x.L, 0.0, 0.3)), lift = eio(seg(x.L, 0.38, 0.74)); const hp = c0.clone().add(V(0.05, 0.12 + 0.55 * lift, 0.35 * lift)); handTo(SUB, 'L', hp, w, { out: 0.9 }); lookTo(SUB, c0, 0.6);
    const ch = P.chalk; s.add(ch); if (x.L < 0.36) { ch.position.copy(c0); ch.rotation.set(0, 0, Math.PI / 2); } else { carry(ch, SUB, 'L'); ch.rotation.set(0.4, 0, 0.3); }
    camAt(x, V(8.2, 5.8, -8.6).lerp(V(7.5, 5.6, -9.0), eio(x.u)), V(3.4, 5.0, -10.6), 44); x.focus = 4; SUB.noFrame = true; return s; });
  // 12.76 "e o giz começa a escrever sozinho" — the chalk leaves his hand and writes by itself
  at(12.76, 'sozinho', x => { const s = CLs; const T = x.t; put(x, s, SUB, 3.4, -9.3, 0); pose15(SUB, 'behind', 1, T); alive(SUB, T); SUBface(); SUB.noFrame = true; lookTo(SUB, V(-1, 6.6, -11.5), 0.0);
    const k = seg(x.L, 0.35, 1.7); BOARD.lines(['AULA 1'], k, { sizes: [90] }); const tip = BOARD.lineTip(0, 0.38 + 0.24 * k, 1); const fly = eio(seg(x.L, 0, 0.35)); flyChalk(x, s, x.L < 0.35 ? V(3.0, 4.4, -9.0).lerp(tip, fly) : tip);
    camAt(x, V(-1.0, 6.0, -1.4).lerp(V(-1.0, 6.2, -3.0), eio(x.u)), V(-1.0, 6.4, -11.5), 42); return s; });
  // 14.50 "enquanto ele fica olhando a turma" — from the desks: he just stares, hands behind his back; the chalk keeps writing behind him
  at(14.5, 'olhando', x => { const s = CLs; const T = x.t; BOARD.lines(['AULA 1', 'SILÊNCIO'], 0.45 + 0.55 * seg(x.L, 0, 1.4), { sizes: [90, 70] }); flyChalk(x, s, BOARD.lineTip(1, 0.2 + 0.6 * seg(x.L, 0, 1.4), 2), { amt: 0.6 });
    put(x, s, SUB, 0.6, -6.6, 0); pose15(SUB, 'behind', 1, T); alive(SUB, T, 0.5); SUBface(); SUB.head.rotation.y += 0.45 * Math.sin(x.L * 1.6 - 0.8);
    classKids(x, s, T, { look: V(0.6, 5.6, -6.6), lw: 0.7, face: { eyes: 'normal', mouth: 'flat', sweat: 1 } }); shot(x, V(0.6, 5.7, -6.6), V(-0.5, -0.12, 1), 8.6, 40, { push: 0.14, orb: 0.04 }); return s; });
  // 15.98 "Ele sabe o nome de todo mundo" — over his shoulder: he points at each kid, each one jumps
  at(15.98, 'todomundo', x => { const s = CLs; const T = x.t; put(x, s, SUB, 0.4, -5.4, 0); alive(SUB, T); SUBface(); SUB.noFrame = true; const order = [2, 3, 0, 1]; const tk = order.map((_, i) => 0.15 + i * 0.32);
    classKids(x, s, T, { look: V(0.4, 5.6, -5.4), lw: 0.8, frame: [0, 1, 2, 3], face: { eyes: 'normal', mouth: 'flat' } });
    let ai = 0; tk.forEach((a, i) => { if (x.L >= a) ai = i; }); const tgt = headP(K[order[ai]], -0.2); const prev = headP(K[order[Math.max(0, ai - 1)]], -0.2); const tp = prev.lerp(tgt, springE(seg(x.L, tk[ai], tk[ai] + 0.25)));
    const sh = SUB.armR.piv.getWorldPosition(V(0, 0, 0)); handTo(SUB, 'R', sh.clone().add(tp.clone().sub(sh).normalize().multiplyScalar(3)), eo(seg(x.L, 0, 0.2))); lookTo(SUB, tp, 0.8);
    order.forEach((ki, i) => { if (x.L >= tk[i]) { startle(K[ki], x.L, tk[i], 0.6); } });
    camAt(x, V(3.6, 7.6, -7.8).lerp(V(3.8, 7.4, -7.0), eio(x.u)), V(-1.6, 3.9, 3.6), 44); return s; });
  // 17.48 "no primeiro dia" — the chalk writes "1º DIA" and the class list
  at(17.48, 'primeirodia', x => { const s = CLs; const T = x.t; const k = seg(x.L, 0.05, 1.0); BOARD.lines(['1º DIA', 'ANA LEO RAFA'], k, { sizes: [80, 50] }); const li = k < 0.35 ? 0 : 1; flyChalk(x, s, BOARD.lineTip(li, li ? 0.27 + 0.46 * seg(k, 0.35, 1) : 0.36 + 0.28 * seg(k, 0, 0.35), 2));
    camAt(x, V(-2.0, 6.8, -2.6).lerp(V(-1.2, 6.6, -3.6), eio(x.u)), V(-1.0, 6.5, -11.5), 44); return s; });
  // 18.59 "até o do aluno que faltou" — he points at the EMPTY chair; the neighbour startles
  at(18.59, 'faltou', x => { const s = CLs; const T = x.t; BOARD.lines(['1º DIA', 'ANA LEO RAFA'], 1, { sizes: [80, 50] }); put(x, s, SUB, 3.6, -3.4, 0.25); alive(SUB, T); SUBface(); pose15(SUB, 'pointAt', eo(seg(x.L, 0.15, 0.5)), T); lookTo(SUB, V(6.9, 2.0, 2.85), 0.8);
    classKids(x, s, T, { look: i => i === 1 ? V(6.9, 2.5, 2.85) : V(4.6, 5.6, -4.6), lw: 0.8, frame: [1], face: i => i === 1 ? { eyes: 'wide', mouth: 'o' } : { mouth: 'flat' } });
    shot(x, V(6.4, 3.3, 1.4), V(0.45, 0.42, 1), 6.4, 46, { push: 0.15, orb: -0.05 }); bubble(x, s, FX.ex, headP(K[1], 1.2), 0.55, 1.0); return s; });
  // 20.04 "E quem fica de castigo com ele" — after class: Rafa alone at his desk, the SUB at the teacher's desk staring
  at(20.04, 'castigo', x => { const s = CLs; const T = x.t; warm(1.3); BOARD.lines(['CASTIGO'], 1, { sizes: [150] }); seated(x, s, RAFA, seatOf(0, 1), T); RAFA.setFace({ eyes: 'wide', mouth: 'wavy', sweat: 1 }); lookTo(RAFA, V(8.5, 5, -8.4), 0.5);
    put(x, s, SUB, -1.0, -3.4, -0.2); pose15(SUB, 'behind', 1, T); alive(SUB, T, 0.4); SUBface(); lookTo(SUB, headP(RAFA), 0.8); SUB.noFrame = true; camAt(x, V(2.4, 7.0, -6.6).lerp(V(2.1, 6.8, -5.8), eio(x.u)), headP(RAFA, -0.5), 40); return s; });
  // 21.44 "volta educado demais" — the door opens, Rafa comes out and bows deeply to the kids in the corridor
  at(21.44, 'educado', x => { const s = HLs; const T = x.t; HU.doors.sala.set(mix(0.5, 1, eo(seg(x.L, 0, 0.3)))); put(x, s, RAFA, 0, 0, 0); walkPath(RAFA, x.L, -0.3, 0.9, [11.6, 10], [5.0, 10]); alive(RAFA, T); RAFA.setFace({ eyes: 'closed', mouth: 'smile', blush: 0.4 });
    const b = springE(seg(x.L, 1.0, 1.45)) * (1 - sm(seg(x.L, 1.5, 1.7)) * 0.3); bow(RAFA, b); pose15(RAFA, 'bowHands', b, T);
    put(x, s, K[0], -3.6, 13.2, 1.9); put(x, s, K[1], -3.4, 7.0, 1.2); for (const [i, k] of [[0, K[0]], [1, K[1]]]) { k.noFrame = true; alive(k, T, 1, i); lookTo(k, headP(RAFA), 0.7); k.setFace({ eyes: 'wide', mouth: 'o' }); startle(k, x.L, 1.05, 0.5); }
    shot(x, V(4.0, 4.6, 10.2), V(-0.95, 0.15, 0.3), 9.0, 46, { push: 0.14, orb: 0.04 }); return s; });
  // 23.14 "O Rafa voltou" — close: Rafa, perfect smile, hands together
  at(23.14, 'rafa', x => { const s = HLs; const T = x.t; put(x, s, RAFA, 3.8, 10, -Math.PI / 2); alive(RAFA, T); pose15(RAFA, 'bowHands', 1, T); bow(RAFA, 0.18 + 0.08 * Math.sin(T * 3)); RAFA.setFace({ eyes: 'happy', mouth: 'smile', blush: 0.5 });
    shot(x, headP(RAFA, -0.25), V(-1, 0.05, 0.2), 4.6, 40, { push: 0.15 }); return s; });
  // 23.80 "pedindo licença" — he raises his hand politely and bows to a classmate before passing
  at(23.8, 'licenca', x => { const s = HLs; const T = x.t; put(x, s, RAFA, 1.2, 10, -Math.PI / 2); alive(RAFA, T); const w = springE(seg(x.L, 0.05, 0.4)); pose15(RAFA, 'handUp', w, T); bow(RAFA, 0.35 * w); RAFA.setFace({ eyes: 'closed', mouth: 'smile', blush: 0.4 });
    put(x, s, K[1], -3.3, 10.6, Math.PI / 2 - 0.15); K[1].noFrame = true; alive(K[1], T); K[1].setFace({ eyes: 'normal', mouth: 'smallo', browUp: 1 }); lookTo(K[1], headP(RAFA), 0.8);
    shot(x, V(-1.05, 4.4, 10.3), V(0.25, 0.12, 1), 11.0, 44, { push: 0.14, orb: 0.06 }); return s; });
  // 24.62 "até pra respirar" — hand up... THEN a tiny careful breath; the classmate stares
  at(24.62, 'respirar', x => { const s = HLs; const T = x.t; put(x, s, RAFA, 1.2, 10, -Math.PI / 2 + 0.35); alive(RAFA, T, 0.3); pose15(RAFA, 'handUp', 1, T); const br = seg(x.L, 0.45, 1.05); const sw = Math.sin(br * Math.PI); breathe(RAFA, 0.25 / 4, 0, 0);
    const m = RAFA.torsoMesh; m.userData.s0 ||= m.scale.clone(); m.scale.set(m.userData.s0.x * (1 + 0.06 * sw), m.userData.s0.y * (1 + 0.03 * sw), m.userData.s0.z * (1 + 0.12 * sw)); RAFA.head.rotation.x -= 0.12 * sw;
    RAFA.setFace(x.L < 0.45 ? { eyes: 'closed', mouth: 'smile', blush: 0.4 } : { eyes: 'closed', mouth: 'smallo', blush: 0.5 }); put(x, s, K[0], 5.4, 6.4, -0.9); alive(K[0], T); K[0].setFace({ eyes: 'shock', mouth: 'o', sweat: 1 }); lookTo(K[0], headP(RAFA), 0.8); K[0].noFrame = true;
    shot(x, headP(RAFA, -0.3), V(-0.85, 0.08, 0.45), 4.4, 40, { push: 0.16, punch: 0.5, pk: 0.18 }); return s; });
  // 25.78 "Eu sou o aluno com mais castigos" — HIM in front of the DIRETORIA door, smug, low angle
  at(25.74, 'recorde', x => { const s = HLs; const T = x.t; put(x, s, N, 4.0, -12, -Math.PI / 2); alive(N, T); pose15(N, 'hips', springE(seg(x.L, 0.05, 0.45)), T); N.setFace({ eyes: 'normal', mouth: 'smirk', browUp: 1 }); N.head.rotation.z += 0.08;
    shot(x, headP(N, -0.6), V(-1, -0.18, 0.32), 7.6, 42, { push: 0.14, orb: 0.05 }); return s; });
  // 27.43 "da história da escola" — in front of the school: arms up, kids clapping around
  at(27.39, 'historia', x => { const s = YDs; const T = x.t; put(x, s, N, 0, -11, 0); alive(N, T); pose15(N, 'cheer', springE(seg(x.L, 0.05, 0.45)), T); N.setFace({ eyes: 'happy', mouth: 'laugh' });
    [[K[4], -4.8, -9.0, 0.5], [K[5], 4.8, -9.2, -0.5]].forEach(([k, px, pz, ry], i) => { put(x, s, k, px, pz, ry); alive(k, T, 1, i); pose15(k, 'clap', 1, T); k.armR.piv.rotation.y += 0.12 * Math.sin(T * 16); k.noFrame = true; });
    shot(x, V(0, 6.0, -11), V(0.1, -0.1, 1), 10.5, 46, { push: 0.12, rise: 1.0 }); return s; });
  // 29.13 "97" — golden 97 slams beside him
  at(29.09, 'n97', x => { const s = YDs; const T = x.t; put(x, s, N, 0, -11, 0); alive(N, T); pose15(N, 'chest', springE(seg(x.L, 0.0, 0.3)), T); N.setFace({ eyes: 'happy', mouth: 'grin' });
    shot(x, V(0.8, 5.6, -11), V(0.2, 0.0, 1), 7.2, 44, { push: 0.2 }); bigNum(x, s, P.n97, V(2.4, 7.6, -11), 0.04, 1.0); return s; });
  // 29.56 "Chiclete na cadeira da diretora" — she stands up... and the pink gum stretches from the seat
  at(29.52, 'chiclete', x => { const s = DRs; const T = x.t; const up = eio(seg(x.L, 0.3, 1.0)); put(x, s, DIR, DR.chair.x, DR.chair.z + 0.15 * up, 0); sit15(DIR, SC.seat, 1 - up); DIR.allowObst = new Set(['cadeira', 'mesa']); alive(DIR, T); if (up < 0.5) lap(DIR, 1 - up * 2);
    const look = eio(seg(x.L, 1.05, 1.5)); DIR.head.rotation.y += 1.0 * look; DIR.head.rotation.x += 0.35 * look; DIR.torso.rotation.y += 0.3 * look; pose15(DIR, 'handsHead', springE(seg(x.L, 1.5, 1.85)), T); DIR.setFace(x.L < 1.1 ? { eyes: 'normal', mouth: 'smile' } : x.L < 1.5 ? { eyes: 'wide', mouth: 'o' } : { eyes: 'angry', mouth: 'scream', browW: 1.6 });
    const g = P.gum; s.add(g); DIR.root.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(DIR.lowerTorso); const b = V((bb.min.x + bb.max.x) / 2 + 0.2, bb.min.y + 0.1, bb.min.z + 0.15); const a = V(0.2, SC.seat + 0.14, DR.chair.z + 0.25); const L_ = a.distanceTo(b); g.set(a, b, Math.max(0.03, 0.12 - 0.035 * L_));
    shot(x, V(0.2, 3.6, -5.3), V(0.82, 0.25, 0.52), 7.2, 44, { push: 0.13, tilt: 1.0 }); return s; });
  // 31.70 "sapo na sala dos professores" — a frog hops across the table, the teachers jump
  at(31.66, 'sapo', x => { const s = PRs; const T = x.t; const tch = [[C.P1, -4.3, -0.25], [C.P2, 0, 0], [C.P3, 4.3, 0.25]]; const hops = [[V(-3.0, SC.table + 0.06, 1.1), V(-0.6, SC.table + 0.06, 0.3)], [V(-0.6, SC.table + 0.06, 0.3), V(1.6, SC.table + 0.06, 0.9)], [V(1.6, SC.table + 0.06, 0.9), V(3.4, SC.table + 0.06, 0.2)]];
    const fr = P.frog; s.add(fr); const hd = 0.42; const hi = Math.min(2, Math.floor(Math.max(0, x.L - 0.1) / 0.5)); const hu = cl((x.L - 0.1 - hi * 0.5) / hd); const [ha, hb] = hops[hi]; fr.position.copy(ha.clone().lerp(hb, hu)); fr.position.y += 1.3 * Math.sin(hu * Math.PI); fr.rotation.set(-0.5 * Math.sin(hu * Math.PI * 2) * (hu < 1 ? 1 : 0), Math.atan2(hb.x - ha.x, hb.z - ha.z), 0); fr.scale.set(1 - 0.12 * Math.sin(hu * Math.PI), 1 + 0.2 * Math.sin(hu * Math.PI), 1);
    tch.forEach(([c, px, ry], i) => { put(x, s, c, px, -3.6, ry); c.noFrame = i !== 1; alive(c, T, 1, i); const a = 0.35 + i * 0.4; startle(c, x.L, a, 1); pose15(c, i === 1 ? 'handsHead' : 'scared', springE(seg(x.L, a + 0.1, a + 0.4)), T); lookTo(c, fr.position, 0.7); if (x.L < a) c.setFace({ eyes: 'normal', mouth: 'smile' }); });
    shot(x, V(0, 4.1, -1.6), V(0, 0.2, 1), 11.6, 46, { push: 0.14, orb: 0.04 }); return s; });
  // 33.44 "alarme de incêndio" — HIM pulling the fire alarm with a devilish grin; red light
  at(33.4, 'alarme', x => { const s = CLs; const T = x.t; const pull = eio(seg(x.L, 0.2, 0.42)); CU.alarm.pull(pull); const on = x.L > 0.42 ? (Math.sin(T * 14) > 0 ? 1 : 0.25) : 0; CU.alarm.lamp(on); CU.red.intensity = 70 * on; if (on) tint(1.08, 0.88, 0.88);
    put(x, s, N, 13.75, 9.3, Math.PI / 2); alive(N, T); handTo(N, 'R', V(15.3, 4.25 - 0.3 * pull, 9.8), eo(seg(x.L, 0, 0.2))); N.setFace({ eyes: 'happy', mouth: 'grin', brow: 0.6 }); lookTo(N, camera.position, 0.7);
    shot(x, V(14.4, 4.7, 9.5), V(-0.3, 0.06, 1), 5.4, 44, { push: 0.15, punch: 0.42, pk: 0.2 }); return s; });
  // 34.34 "no dia da prova" — exam papers on the desks, red light flashing, the class panics; HIM laughing in the middle
  at(34.3, 'prova', x => { const s = CLs; const T = x.t; CU.exam.visible = true; BOARD.lines(['PROVA'], 1, { sizes: [160] }); const on = Math.sin(T * 14) > 0 ? 1 : 0.25; CU.alarm.lamp(on); CU.red.intensity = 70 * on; tint(1.08, 0.88, 0.88);
    classKids(x, s, T, { frame: [0, 1, 2, 3, 4], face: { eyes: 'circle', mouth: 'scream' }, look: V(15, 9, 9.8), lw: 0.3 }); K.forEach((k, i) => { if (i < 5) pose15(k, i % 2 ? 'handsHead' : 'scared', springE(seg(x.L, 0.05 + i * 0.06, 0.35 + i * 0.06)), T); });
    heroSeat(x, s, T); pose15(N, 'laugh', 1, T); N.setFace({ eyes: 'happy', mouth: 'laugh' }); shot(x, V(0.8, 3.9, 6.0), V(0.12, 0.22, -1), 12.2, 46, { push: 0.13, orb: 0.05 }); return s; });
  // 35.41 "Na segunda"
  at(35.37, 'segunda', x => dayShot(x, 'DOMINGO', 'SEGUNDA', '#8a3ad8', '#2a8ad8', 1));
  // 36.12 "a professora de ciências faltou" — her empty chair, the flask on the desk, "CIÊNCIAS" on the board
  at(36.08, 'ciencias', x => { const s = CLs; const T = x.t; BOARD.lines(['CIÊNCIAS'], 1, { sizes: [140] }); classKids(x, s, T, { skip: [], look: V(8.5, 3.6, -8.4), lw: 0.5, face: { eyes: 'happy', mouth: 'grin' } });
    shot(x, V(9.4, 3.4, -6.4), V(-0.15, 0.28, 1), 6.6, 42, { push: 0.15, orb: 0.06 }); return s; });
  // 37.76 "O substituto entrou" — over HIS shoulder at his desk: the SUB walks in
  at(37.72, 'entrou', x => { const s = CLs; const T = x.t; BOARD.lines(['CIÊNCIAS'], 1, { sizes: [140] }); CU.door.set(mix(0.5, 1, eo(seg(x.L, 0, 0.3)))); put(x, s, SUB, 0, 0, 0); walkPath(SUB, x.L, -0.3, 1.35, [18.0, -2], [13.0, -2], { stride: 2.4 }); pose15(SUB, 'behind', 0.9, T); SUBface(); alive(SUB, T);
    classKids(x, s, T, { look: V(15, 5.5, -2), lw: 0.6, face: { eyes: 'normal', mouth: 'flat' } }); heroSeat(x, s, T); N.noFrame = true; lookTo(N, V(15, 5, -2), 0.6);
    camAt(x, V(1.0, 5.9, 10.4).lerp(V(1.6, 5.7, 9.6), eio(x.u)), V(13.0, 5.0, -2.2), 40); return s; });
  // 39.03 "olhou direto pra mim" — HIS POV: the SUB turns his head straight to us (punch-in)
  at(38.99, 'pramim', x => { const s = CLs; const T = x.t; put(x, s, SUB, 12.6, -1.6, -Math.PI / 2 + 0.2); pose15(SUB, 'behind', 1, T); alive(SUB, T, 0.4); SUBface(); camAt(x, V(4.2, 4.9, 6.0), V(12.6, 6.0, -1.6), 18); camera.fov *= 1 - 0.18 * eo(seg(x.L, 0.45, 0.7)); lookTo(SUB, camera.position, eio(seg(x.L, 0, 0.45))); return s; });
  // 40.02 "e anotou o meu nome num caderno preto" — the black notebook: the champions' names... and HIS, in red
  at(39.98, 'caderno', x => { const s = CLs; const T = x.t; put(x, s, SUB, 6.6, -7.75, 0); alive(SUB, T, 0.4); SUBface(); SUB.noFrame = true; SUB.allowObst = new Set(['mesa da professora', 'cadeira']);
    const nb = P.notebook; s.add(nb); nb.position.set(6.2, SC.table + 0.01, -5.7); nb.rotation.y = 0.1; const k = seg(x.L, 0.25, 1.9); nb.set(['ANTÔNIO', 'BENEDITO', 'OSVALDO', 'CARLOS', 'MÁRCIO', 'BRENINHO'], k);
    nb.updateMatrixWorld(true); const tip = nb.localToWorld(V(-0.62 + 0.55 * k, 0.14, -0.38 + 0.35)); const pen = P.pen; s.add(pen); pen.position.copy(tip).add(V(0, 0.18 + 0.03 * Math.abs(Math.sin(T * 26)), 0)); pen.rotation.set(0.5, 0, -0.35);
    handTo(SUB, 'R', pen.localToWorld(V(0, 0.55, 0)), 1, { out: 1.2, back: 0.2 }); x.blobs.push({ obj: pen, center: () => pen.localToWorld(V(0, 0.3, 0)), r: 0.12, allow: new Set([SUB.name]), allowObst: new Set(['mesa da professora']) });
    camAt(x, V(5.2, 6.6, -3.6).lerp(V(5.6, 5.8, -4.1), eio(x.u)), V(6.1, SC.table, -5.65), 38); return s; });
  // 42.18 "Na quarta"
  at(42.14, 'quarta', x => dayShot(x, 'SEGUNDA', 'QUARTA', '#2a8ad8', '#e8743a', -1, { eyes: 'tired', mouth: 'flat' }));
  // 42.99 "ganhei o castigo 98" — at his desk: golden 98 above, facepalm
  at(42.95, 'n98', x => { const s = CLs; const T = x.t; BOARD.lines(['CIÊNCIAS'], 1, { sizes: [140] }); classKids(x, s, T, { skip: [1, 4], look: headP(N), lw: 0.5 }); heroSeat(x, s, T); pose15(N, 'facepalm', springE(seg(x.L, 0.45, 0.8)), T); N.setFace(x.L < 0.5 ? { eyes: 'wide', mouth: 'o' } : { eyes: 'closed', mouth: 'frown' });
    shot(x, headP(N, -0.4), V(0.38, 0.18, -1), 6.6, 44, { push: 0.15, orb: -0.05 }); bigNum(x, s, P.n98, headP(N, 1.9), 0.1, 0.85); return s; });
  // 44.38 "por dormir na aula" — head on the desk, "Z z z"; the SUB standing over him
  at(44.34, 'dormir', x => { const s = CLs; const T = x.t; BOARD.lines(['CIÊNCIAS'], 1, { sizes: [140] }); classKids(x, s, T, { skip: [1, 4], look: V(4.9, 5.8, 6.6), lw: 0.5 }); heroSeat(x, s, T); N.torso.rotation.x += 0.62; N.head.rotation.x += 0.42; N.head.rotation.z += 0.15; N.setFace({ eyes: 'closed', mouth: 'o' });
    handTo(N, 'R', V(2.85, SC.table + 0.3, 6.6), 1); handTo(N, 'L', V(1.75, SC.table + 0.3, 6.6), 1); breathe(N, T, 0.35, 1.5); Zzz(x, s, headP(N, 0.7).add(V(0.4, 0, 0)), 1);
    put(x, s, SUB, 4.6, 9.7, -Math.PI / 2 - 0.55); pose15(SUB, 'behind', 1, T); alive(SUB, T, 0.4); SUBface(); lookTo(SUB, headP(N), 0.7);
    shot(x, V(3.4, 3.8, 7.0), V(-0.62, 0.22, -0.75), 7.8, 44, { push: 0.14, orb: 0.05 }); return s; });
  // 45.80 "Ele sorriu" — close: the flat line becomes a smile
  at(45.76, 'sorriu', x => { const s = CLs; const T = x.t; heroSeat(x, s, T); N.torso.rotation.x += 0.62; N.head.rotation.x += 0.42; N.noFrame = true; handTo(N, 'R', V(2.85, SC.table + 0.3, 6.6), 1); handTo(N, 'L', V(1.75, SC.table + 0.3, 6.6), 1);
    put(x, s, SUB, 4.6, 9.7, -Math.PI / 2 - 0.55); pose15(SUB, 'behind', 1, T); alive(SUB, T, 0.3); SUBface(SUB, x.L < 0.28 ? {} : { mouth: 'smile', eyes: x.L < 0.5 ? 'normal' : 'happy' }); lookTo(SUB, headP(N), 0.5); SUB.head.rotation.z += 0.12 * eio(seg(x.L, 0.25, 0.7));
    faceShot(x, SUB, 5.0, 0.35, -0.1, 40, { push: 0.15, punch: 0.28, pk: 0.22 }); return s; });
  // 46.55 "Foi a primeira vez que eu vi ele sorrir" — HE wakes up: the SUB smiling right over him
  at(46.51, 'primeira', x => { const s = CLs; const T = x.t; heroSeat(x, s, T); const up = eio(seg(x.L, 0.05, 0.4)); N.torso.rotation.x += 0.62 * (1 - up) - 0.1 * up; N.head.rotation.x += 0.42 * (1 - up) - 0.25 * up; N.setFace(x.L < 0.3 ? { eyes: 'tired', mouth: 'flat' } : { eyes: 'shock', mouth: 'o', sweat: 1 }); lookTo(N, headP(SUB), up * 0.8); if (x.L > 0.3) N.hip.position.y += 0.18 * Math.max(0, Math.sin(cl((x.L - 0.3) / 0.3) * Math.PI));
    handTo(N, 'R', V(2.85, SC.table + 0.3 + 0.25 * up, 6.6), 1); handTo(N, 'L', V(1.75, SC.table + 0.3 + 0.25 * up, 6.6), 1);
    put(x, s, SUB, 4.95, 9.85, -Math.PI / 2 - 0.55); pose15(SUB, 'behind', 1, T); alive(SUB, T, 0.3); SUBface(SUB, { mouth: 'smile', eyes: 'happy' }); lookTo(SUB, headP(N), 0.7);
    shot(x, V(3.4, 4.4, 9.0), V(-0.25, 0.08, -1), 9.4, 44, { push: 0.12, orb: -0.04 }); return s; });
  // 48.50 "Na quinta"
  at(48.46, 'quinta', x => dayShot(x, 'QUARTA', 'QUINTA', '#e8743a', '#3ab04a', 1, { eyes: 'normal', mouth: 'frown', brow: -0.4 }));
  // 49.19 "eu fui até o corredor das fotos antigas" — HIM walking past the old photos, looking at them
  at(49.15, 'corredor', x => { const s = FTs; const T = x.t; put(x, s, N, 0, 0, 0); walkPath(N, x.L, -0.4, 3.0, [-2.8, 14], [-2.8, 4]); alive(N, T); N.setFace({ eyes: 'normal', mouth: 'smallo', browUp: 1 }); lookTo(N, V(-7.6, 6.4, N.root.position.z - 3), 0.55);
    const z = N.root.position.z; camAt(x, V(2.2, 5.4, z - 6.4), V(-2.8, 4.8, z), 44); return s; });
  // 51.38 "Em cada foto" — he stops in front of one: 1972
  at(51.34, 'cadafoto', x => { const s = FTs; const T = x.t; put(x, s, N, -3.4, 1.6, -0.95); alive(N, T); N.setFace({ eyes: 'normal', mouth: 'smallo', browUp: 1 }); lookTo(N, V(-7.6, 6.4, 4.5), 0.9); pose15(N, 'think', springE(seg(x.L, 0.2, 0.6)), T);
    shot(x, V(-4.2, 5.3, 2.2), V(0.2, 0.05, 1), 7.6, 44, { push: 0.15, orb: 0.06 }); return s; });
  // 52.38 "de cada década" — whip along the wall: 1924, 1938, 1955
  at(52.34, 'decada', x => { const s = FTs; const k = eio(x.u); camAt(x, V(-3.2, 6.2, mix(-28.0, -12.0, k)), V(-7.6, 6.0, mix(-18.0, -2.0, k)), 46); return s; });
  // 53.46 "estava o substituto" — push INTO a photo, to his face
  at(53.42, 'estava', x => { const s = FTs; const k = eio(x.u); camAt(x, V(mix(-0.8, -5.0, k), mix(6.4, 6.75, k), -4.5), V(-7.6, mix(6.4, 6.8, k), -4.5), 42); return s; });
  // 54.61 "com a mesma cara" — HIS shock: O.O, the photos behind
  at(54.57, 'mesmacara2', x => { const s = FTs; const T = x.t; put(x, s, N, -4.0, 0.2, Math.PI / 2 - 0.25); alive(N, T); startle(N, x.L, 0.1, 0.7); N.setFace({ eyes: 'shock', mouth: 'o', sweat: 1 }); pose15(N, 'scared', springE(seg(x.L, 0.1, 0.4)) * 0.6, T);
    shot(x, headP(N, -0.3), V(1, 0.05, 0.12), 5.2, 42, { push: 0.16, punch: 0.1, pk: 0.25 }); return s; });
  // 55.71 "Mas embaixo de cada uma" — tilt down from the photo to the brass plate
  at(55.67, 'embaixo', x => { const s = FTs; const k = eio(x.u); camAt(x, V(-1.2, mix(6.6, 4.8, k), 4.5 + mix(0.8, 0.2, k)), V(-7.6, mix(6.4, 4.45, k), 4.5), 40); return s; });
  // 56.96 "tinha um nome diferente" — travelling along the plates
  at(56.92, 'nomes', x => { const s = FTs; const k = eio(x.u); camAt(x, V(-3.2, 4.6, mix(-17.0, -6.0, k)), V(-7.6, 4.4, mix(-21.5, -11.5, k)), 42); return s; });
  // 58.09 "Procurei esses nomes no livro da escola" — library: he walks to the big book and reads
  at(58.05, 'livro', x => { const s = LBs; const T = x.t; put(x, s, N, 0, 0, 0); walkPath(N, x.L, -0.2, 1.1, [-4.6, 6.4], [-7.0, 5.45]); const st = sm(seg(x.L, 1.0, 1.35)); N.root.rotation.y = mix(N.root.rotation.y, Math.PI, st); alive(N, T); N.allowObst = new Set(['mesa']);
    const hw = eo(seg(x.L, 1.2, 1.6)); handTo(N, 'R', V(-6.5, SC.table + 0.35, 3.6), hw); handTo(N, 'L', V(-7.5, SC.table + 0.35, 3.6), hw); lookTo(N, V(-7, 2.6, 2.9), 0.6 * st); N.setFace({ eyes: 'normal', mouth: 'flat', brow: 0.3 });
    S.lib.userData.book.set(cl(seg(x.L, 1.5, 2.1)) * 0.3, 0); shot(x, V(-6.4, 4.4, 4.4), V(0.3, 0.62, -1), 8.4, 44, { push: 0.14, orb: 0.05 }); return s; });
  // 60.18 "Todos tinham sido os campeões de castigo" — the page: one name after another
  at(60.14, 'campeoes', x => { const s = LBs; S.lib.userData.book.set(0.3 + 0.7 * seg(x.L, 0, 1.5), 0); const k = eio(x.u); camAt(x, V(-6.3, mix(7.4, 6.3, k), mix(4.6, 4.0, k)), V(-6.3, SC.table + 0.2, 2.75), 38); return s; });
  // 62.26 "da sua época" — HIM thinking over the book
  at(62.22, 'epoca', x => { const s = LBs; const T = x.t; S.lib.userData.book.set(1, 0); put(x, s, N, -7.0, 5.45, Math.PI); alive(N, T); pose15(N, 'think', springE(seg(x.L, 0.05, 0.4)), T); N.setFace({ eyes: 'normal', mouth: 'flat', brow: 0.5 }); lookTo(N, V(-7, 2.6, 2.9), 0.5);
    shot(x, headP(N, -0.4), V(-0.35, 0.5, -1), 5.8, 42, { push: 0.15, orb: 0.06 }); return s; });
  // 63.14 "E nenhum deles se formou" — red stamps: NÃO SE FORMOU, one by one
  at(63.1, 'seformou', x => { const s = LBs; const st = seg(x.L, 0.15, 1.2); S.lib.userData.book.set(1, st); const n = Math.floor(st * 5); const ph = st * 5 - n; if (st < 1) tint(1 + 0.08 * (1 - ph), 1 - 0.05 * (1 - ph), 1 - 0.05 * (1 - ph));
    camAt(x, V(-6.0, 6.0, 3.9), V(-6.3, SC.table + 0.2, 2.7), 36); camera.rotateZ(0.08 * (x.u - 0.5)); camera.fov *= 1 - 0.12 * x.u; return s; });
  // 64.48 "Na sexta"
  at(64.44, 'sexta', x => dayShot(x, 'QUINTA', 'SEXTA', '#3ab04a', '#e8283a', -1, { eyes: 'happy', mouth: 'grin' }));
  // 65.50 "eu chutei a bola no corredor" — the kick
  const FOOT = V(2.9, 0.33, 4.75), WIN = V(8.0, 5.6, 0.0);
  const ballPath = u => { const p = FOOT.clone().lerp(WIN, u); p.y += 2.2 * Math.sin(Math.PI * u) * (1 - u * 0.4); return p; };
  at(65.46, 'chutei', x => { const s = HLs; const T = x.t; put(x, s, N, 2.1, 6.0, 2.42); alive(N, T); const bk = sm(seg(x.L, 0.15, 0.4)) * (1 - seg(x.L, 0.4, 0.5)), kk = springE(seg(x.L, 0.4, 0.6)) * (1 - sm(seg(x.L, 0.85, 1.2))); N.legR.piv.rotation.x += 0.7 * bk - 1.3 * kk; if (N.legR.knee) N.legR.knee.rotation.x += 0.8 * bk; N.armL.piv.rotation.x -= 0.6 * kk; N.armR.piv.rotation.z -= 0.5 * kk; N.torso.rotation.x -= 0.15 * kk;
    N.setFace(x.L < 0.4 ? { eyes: 'normal', mouth: 'smirk' } : { eyes: 'happy', mouth: 'laugh' }); const b = P.ball; s.add(b); b.scale.setScalar(1.3); const u = seg(x.L, 0.52, 1.45); b.position.copy(u > 0 ? ballPath(u) : FOOT); b.rotation.set(T * 12 * (u > 0 ? 1 : 0), 0, T * 6 * (u > 0 ? 1 : 0)); if (x.L > 0.52) lookTo(N, b.position, 0.6);
    x.blobs.push({ obj: b, center: () => b.position.clone(), r: 0.4, allow: new Set([N.name]) }); shot(x, V(3.8, 3.2, 3.2), V(0.58, 0.12, -0.8), 7.6, 46, { push: 0.15, orb: -0.05 }); return s; });
  // 66.82 "e ela atravessou a janela da secretaria" — CRASH: glass bursts, the secretary jumps behind it
  at(66.78, 'janela', x => { const s = HLs; const T = x.t; const hit = 0.22; const u = seg(x.L, 0, hit); const b = P.ball; s.add(b); b.scale.setScalar(1.3); if (x.L < hit) b.position.copy(ballPath(0.86 + 0.14 * u)); else { const v = x.L - hit; b.position.set(8.0 + 4.0 * v, Math.max(0.42, 5.6 + 2.0 * v - 9.8 * v * v), -0.6 * v); } b.rotation.set(T * 12, 0, T * 6);
    if (HU.glass) HU.glass.visible = x.L < hit; const sh = P.shards; s.add(sh); sh.burst(V(8.15, 5.6, 0), V(1, 0, 0), x.L >= hit ? Math.min(1.4, (x.L - hit)) : 0); if (x.L >= hit) { flash(x, hit, 0.18, 0.15); }
    seated(x, s, SEC, { x: HL.secChair.x, z: HL.secChair.z, ry: -Math.PI / 2 }, T); SEC.allowObst = new Set(['cadeira', 'mesa']); const up = eio(seg(x.L, hit + 0.1, hit + 0.45)); SEC.hip.position.y += 0.45 * up; pose15(SEC, 'handsHead', springE(seg(x.L, hit + 0.1, hit + 0.4)), T); if (x.L < hit + 0.1) SEC.setFace({ eyes: 'normal', mouth: 'smile' }); SEC.noFrame = x.L < hit;
    camAt(x, V(3.6, 5.9, -0.2).lerp(V(4.6, 5.8, -0.1), eio(x.u)), V(13.0, 4.8, 0.5), 40); camera.fov *= 1 - 0.2 * eo(seg(x.L, hit, hit + 0.25)); return s; });
  // 68.92 "Castigo 99" — HIM cringing, golden 99
  at(68.88, 'n99', x => { const s = HLs; const T = x.t; if (HU.glass) HU.glass.visible = false; put(x, s, N, 2.1, 6.0, 2.42); alive(N, T); pose15(N, 'handsHead', springE(seg(x.L, 0.05, 0.4)), T); N.setFace({ eyes: 'squeeze', mouth: 'grimace', sweat: 1 });
    shot(x, headP(N, -0.2), V(0.55, 0.08, -0.84), 6.6, 44, { push: 0.15 }); bigNum(x, s, P.n99, headP(N, 2.0), 0.15, 0.9); return s; });
  // 70.27 "Com ele" — the SUB in the doorway of SALA 5, thin smile, low angle
  at(70.23, 'comele', x => { const s = HLs; const T = x.t; HU.doors.sala.set(1); put(x, s, SUB, 9.4, 10, -Math.PI / 2); pose15(SUB, 'behind', 1, T); alive(SUB, T, 0.4); SUBface(SUB, { mouth: 'smirk' }); shot(x, headP(SUB, -0.4), V(-1, -0.3, -0.12), 7.0, 40, { push: 0.2 }); return s; });
  // 70.88 "Na sala vazia" — sunset, empty desks, HIM alone, the SUB at the teacher's desk
  const sunset = () => { tint(1.16, 0.92, 0.76); grade.vig.value = 0.5; };
  at(70.84, 'vazia', x => { const s = CLs; const T = x.t; sunset(); BOARD.names(0); heroSeat(x, s, T); N.setFace({ eyes: 'normal', mouth: 'frown', brow: -0.5 }); lookTo(N, V(8.5, 5, -8.4), 0.4); seated(x, s, SUB, { x: CL.tchair.x, z: CL.tchair.z, ry: 0 }, T); SUB.allowObst = new Set(['cadeira', 'mesa da professora']); SUBface(); lookTo(SUB, headP(N), 0.7); N.noFrame = true;
    shot(x, V(4.0, 3.2, 0.0), V(-0.62, 0.72, 0.9), 15.5, 46, { push: 0.12, orb: 0.04 }); return s; });
  // 71.97 "o giz escreveu sozinho o meu nome no quadro" — the chalk writes HIS name again and again
  at(71.89, 'escreveu', x => { const s = CLs; const T = x.t; sunset(); const k = seg(x.L, 0.15, 2.6); const nf = 1 + 44 * k * k; const n = Math.floor(nf); BOARD.names(n, nf - n); flyChalk(x, s, BOARD.tipW(n, nf - n)); heroSeat(x, s, T); N.noFrame = true; lookTo(N, BOARD.tipW(n, 0.5), 0.6);
    const c = eio(seg(x.L, 0, 2.4)); camAt(x, V(-4.2, 7.0, -7.4).lerp(V(1.0, 6.6, 3.0), c), V(-3.6, 7.4, -11.5).lerp(V(-1.0, 6.6, -11.5), c), 40); return s; });
  // 74.60 "99 vezes" — the whole board covered: 99 times, golden 99
  at(74.56, '99vezes', x => { const s = CLs; const T = x.t; sunset(); BOARD.names(99, 1); heroSeat(x, s, T); N.noFrame = true; N.head.rotation.x -= 0.15; camAt(x, V(-0.8, 6.8, 5.0).lerp(V(-0.9, 6.7, 2.6), eio(x.u)), V(-1.0, 6.6, -11.5), 46); return s; });
  // 76.00 "O substituto fechou a porta" — he shuts the door: slam
  at(75.96, 'porta', x => { const s = CLs; const T = x.t; sunset(); BOARD.names(99, 1); const k = 0.6 * (1 - eio(seg(x.L, 0.3, 1.05))); CU.door.set(k); put(x, s, SUB, 13.8, 1.7, Math.PI); SUB.allowObst = new Set(['sala', 'parede', 'batente']); alive(SUB, T); SUBface(); lookTo(SUB, V(15.7, 4.8, -1), 0.45 * (1 - sm(seg(x.L, 1.0, 1.4))));
    CU.door.leaf.updateMatrixWorld(true); const kn = CU.door.leaf.children.filter(o => o.geometry?.type === 'SphereGeometry').map(o => o.getWorldPosition(V(0, 0, 0))).sort((a, b) => a.distanceTo(SUB.root.position) - b.distanceTo(SUB.root.position))[0];
    handTo(SUB, 'R', kn.add(V(-0.35, 0, 0)), eo(seg(x.L, 0.0, 0.3)) * (1 - sm(seg(x.L, 0.6, 0.85)))); if (x.L > 1.05) flash(x, 1.05, 0.06, 0.12);
    camAt(x, V(9.2, 5.6, -4.6).lerp(V(9.8, 5.5, -4.0), eio(x.u)), V(14.0, 5.0, 0.7), 44); camera.fov *= 1 - 0.15 * eo(seg(x.L, 1.05, 1.3)); return s; });
  // 77.72 "colocou o giz na minha frente" — the chalk placed on HIS desk
  const CHALK_DESK = V(2.1, SC.table + 0.09, 6.05);
  at(77.68, 'colocou', x => { const s = CLs; const T = x.t; sunset(); BOARD.names(99, 1); heroSeat(x, s, T); N.setFace({ eyes: 'wide', mouth: 'flat', sweat: 1 }); lookTo(N, CHALK_DESK, 0.6); put(x, s, SUB, 2.2, 4.3, 0); alive(SUB, T, 0.4); SUBface(); SUB.allowObst = new Set(['carteira']);
    const w = eo(seg(x.L, 0.0, 0.4)), dn = eio(seg(x.L, 0.35, 0.8)), back = eio(seg(x.L, 0.95, 1.3)); SUB.torso.rotation.x += 0.35 * dn * (1 - back); const hp = CHALK_DESK.clone().add(V(0.05, 0.12 + 1.0 * (1 - dn) + 1.0 * back, -0.15)); handTo(SUB, 'R', hp, w * (1 - back * 0.8), { out: 0.8 }); lookTo(SUB, CHALK_DESK, 0.6);
    const ch = P.chalk; s.add(ch); if (x.L < 0.85) { carry(ch, SUB, 'R'); ch.rotation.set(0, 0, Math.PI / 2); } else { ch.position.copy(CHALK_DESK); ch.rotation.set(0, 0.2, Math.PI / 2); }
    camAt(x, V(5.0, 7.0, 10.8).lerp(V(4.7, 6.8, 10.2), eio(x.u)), V(2.1, 3.3, 5.9), 44); N.noFrame = true; return s; });
  // 79.05 "e disse" — he leans closer
  at(79.01, 'disse', x => { const s = CLs; const T = x.t; sunset(); BOARD.names(99, 1); put(x, s, SUB, 2.2, 4.3, 0); alive(SUB, T, 0.4); SUBface(SUB, { mouth: 'smirk' }); SUB.torso.rotation.x += 0.18 * eio(x.u); talk(SUB, T, 0.6); const ch = P.chalk; s.add(ch); ch.position.copy(CHALK_DESK); ch.rotation.set(0, 0.2, Math.PI / 2);
    shot(x, headP(SUB, -0.2), V(0.4, -0.3, 1), 4.0, 40, { push: 0.15 }); return s; });
  // 79.82 "Falta um" — ONE finger up, punch-in, the room darkens
  at(79.74, 'faltaum', x => { const s = CLs; const T = x.t; sunset(); grade.vig.value = 0.9; BOARD.names(99, 1); put(x, s, SUB, 2.2, 4.3, 0); alive(SUB, T, 0.3); SUBface(SUB, { mouth: 'smirk', eyes: 'normal' }); pose15(SUB, 'oneUp', springE(seg(x.L, 0.0, 0.35)), T); talk(SUB, T, x.L < 0.6 ? 0.7 : 0);
    shot(x, headP(SUB, -0.4), V(-0.3, -0.25, 1), 5.8, 42, { push: 0.15, punch: 0.06, pk: 0.3 }); return s; });
  // 80.57 "Eu não queria pegar" — HIM: head shake, hands back
  at(80.49, 'naoqueria', x => { const s = CLs; const T = x.t; sunset(); BOARD.names(99, 1); heroSeat(x, s, T); pose15(N, 'palmsOut', springE(seg(x.L, 0.05, 0.4)), T); headShake(N, T, 0.8); N.setFace({ eyes: 'circle', mouth: 'grimace', sweat: 1 }); const ch = P.chalk; s.add(ch); ch.position.copy(CHALK_DESK); ch.rotation.set(0, 0.2, Math.PI / 2);
    shot(x, headP(N, -0.5), V(-0.3, 0.1, -1), 5.2, 42, { push: 0.15, orb: 0.06 }); return s; });
  // 81.50 "Mas a minha mão pegou" — his hand jerks to the chalk by itself; terror
  at(81.46, 'maopegou', x => { const s = CLs; const T = x.t; sunset(); BOARD.names(99, 1); heroSeat(x, s, T); const g = springE(seg(x.L, 0.15, 0.45)); const tr = 0.04 * Math.sin(T * 40) * (1 - seg(x.L, 0.3, 0.9)); handTo(N, 'R', CHALK_DESK.clone().add(V(0.05 + tr, 0.13, 0)), g); pose15(N, 'scared', 0.0, T);
    N.setFace({ eyes: 'circle', mouth: 'scream', sweat: 1 }); lookTo(N, CHALK_DESK, 0.6); N.torso.rotation.x += 0.12 * g; const ch = P.chalk; s.add(ch); if (x.L < 0.45) { ch.position.copy(CHALK_DESK); ch.rotation.set(0, 0.2, Math.PI / 2); } else { carry(ch, N, 'R'); ch.rotation.set(0.6, 0, 0.4); }
    camAt(x, V(5.2, 4.2, 3.6).lerp(V(4.8, 4.2, 4.0), eio(x.u)), V(2.2, 3.2, 6.8), 42); return s; });
  // 82.69 "E escreveu o meu nome pela centésima vez" — at the board: the 100th, big, golden
  at(82.61, 'centesima', x => { const s = CLs; const T = x.t; sunset(); const k = seg(x.L, 0.2, 1.7); const nm = 'BRENINHO'; BOARD.names(99, 1, { big: nm.slice(0, Math.round(nm.length * k)), bigSize: 84 }); const tx = mix(-3.2, 1.0, k);
    put(x, s, N, 0, 0, Math.PI); walkPath(N, x.L, 0.2, 1.7, [tx - 3.2 * 0 - 0.6 - 4.2 * 0, -9.3], [0.4, -9.3], { face: false }); N.root.position.x = mix(-3.6, 0.4, k); N.root.rotation.y = Math.PI; alive(N, T); N.setFace(x.L < 1.8 ? { eyes: 'squeeze', mouth: 'grimace', sweat: 1 } : { eyes: 'circle', mouth: 'o' }); N.allowObst = new Set(['quadro']); N.noFrame = true;
    const tip = BOARD.localToWorldTip ? null : null; BOARD.updateMatrixWorld(true); const tw = BOARD.localToWorld(V(mix(-2.4, 2.4, k), -0.6, 0.2)); handTo(N, 'R', tw.clone().add(V(0, -0.05, 0.25)), eo(seg(x.L, 0, 0.2))); const ch = P.chalk; s.add(ch); carry(ch, N, 'R'); ch.rotation.set(0.5, 0, 0.3); if (x.L > 0.2 && x.L < 1.7) sparks(x, s, tw, { r: 0.3, size: 0.09, col: '#ffffff', up: -0.7, speed: 1.3 });
    if (x.L > 1.75) { bigNum(x, s, P.n100, V(-0.6, 9.6, -10.6), 1.75, 0.8); glowAt(x, s, headP(N, 0.2), 0.5 * eo(seg(x.L, 1.75, 2.0)), 3.5); }
    camAt(x, V(5.2, 6.6, -3.6).lerp(V(4.4, 6.9, -4.6), eio(x.u)), V(-0.8, 6.5, -11.2), 46); return s; });
  // 84.94 "Então ele me contou" — both at the front of the room; he talks, HIM listening
  const TALK = { sub: V(4.4, 0, -6.6), hero: V(0.2, 0, -8.4) };
  const twoUp = (x, s, T) => { put(x, s, N, TALK.hero.x, TALK.hero.z, facing(TALK.hero, TALK.sub)); alive(N, T); put(x, s, SUB, TALK.sub.x, TALK.sub.z, facing(TALK.sub, TALK.hero)); alive(SUB, T, 0.6); SUBface(); };
  at(84.9, 'contou', x => { const s = CLs; const T = x.t; sunset(); BOARD.names(99, 1, { big: 'BRENINHO', bigSize: 84 }); twoUp(x, s, T); talk(SUB, T, 0.8); pose15(SUB, 'behind', 1, T); N.setFace({ eyes: 'wide', mouth: 'flat', sweat: 1 }); lookTo(N, headP(SUB), 0.8); lookTo(SUB, headP(N), 0.8);
    shot(x, V(2.3, 5.2, -7.5), V(0.15, 0.05, 1), 10.0, 44, { push: 0.12, orb: 0.06 }); return s; });
  // 86.42 "Não existe um substituto" — slow head shake, eyes closed
  at(86.38, 'naoexiste', x => { const s = CLs; const T = x.t; sunset(); BOARD.names(99, 1, { big: 'BRENINHO', bigSize: 84 }); twoUp(x, s, T); N.noFrame = true; pose15(SUB, 'behind', 1, T); headShake(SUB, T * 0.55, 0.7); SUBface(SUB, { eyes: 'closed' }); talk(SUB, T, 0.6);
    faceShot(x, SUB, 5.2, -0.35, 0.05, 40, { push: 0.15, orb: 0.05 }); return s; });
  // 87.98 "Existe um rosto" — his hand on his own face: it glows gold
  at(87.94, 'rosto', x => { const s = CLs; const T = x.t; sunset(); BOARD.names(99, 1, { big: 'BRENINHO', bigSize: 84 }); twoUp(x, s, T); N.noFrame = true; pose15(SUB, 'cheek', springE(seg(x.L, 0.05, 0.4)), T); SUBface(SUB, { eyes: 'closed', mouth: 'smile' }); glowAt(x, s, headP(SUB, -0.1).add(V(0, 0, 0.1)), 0.6 * eo(seg(x.L, 0.2, 0.6)), 2.6);
    faceShot(x, SUB, 4.8, 0.5, 0.05, 40, { push: 0.16 }); return s; });
  // 89.09 "E ele passa para o aluno" — gold flows from his face to HIM
  at(89.05, 'passa', x => { const s = CLs; const T = x.t; sunset(); BOARD.names(99, 1, { big: 'BRENINHO', bigSize: 84 }); twoUp(x, s, T); pose15(SUB, 'offer', springE(seg(x.L, 0.0, 0.35)) * 0.8, T); SUBface(SUB, { eyes: 'happy', mouth: 'smile' }); N.setFace({ eyes: 'shock', mouth: 'o', sweat: 1 }); lookTo(N, headP(SUB), 0.6); lookTo(SUB, headP(N), 0.7);
    stream(x, s, headP(SUB, -0.1), headP(N, -0.1), eo(seg(x.L, 0.1, 0.4)), { arc: 1.0, speed: 0.9 }); glowAt(x, s, headP(N, -0.1), 0.45 * eo(seg(x.L, 0.4, 0.9)), 2.4); shot(x, V(2.3, 5.3, -7.5), V(0.05, 0.08, 1), 10.0, 44, { push: 0.12 }); return s; });
  // 90.08 "que chega no 100" — golden 100 over HIM, glowing
  at(90.04, 'n100', x => { const s = CLs; const T = x.t; sunset(); BOARD.names(99, 1, { big: 'BRENINHO', bigSize: 84 }); put(x, s, N, TALK.hero.x, TALK.hero.z, facing(TALK.hero, V(2, 0, 4))); alive(N, T); N.setFace({ eyes: 'shock', mouth: 'o', sweat: 1 }); pose15(N, 'scared', 0.5, T); glowAt(x, s, headP(N, -0.2), 0.5, 3.2);
    sparks(x, s, V(TALK.hero.x, 2.0, TALK.hero.z), { r: 1.6, size: 0.3, col: '#ffe08a', up: 4.0 }); shot(x, headP(N, 0.2), V(0.35, 0.05, 1), 7.0, 44, { push: 0.15 }); bigNum(x, s, P.n100, headP(N, 2.2), 0.05, 0.75); return s; });
  // 91.06 "Ele tinha esperado 30 anos" — the wall clock spinning through the years
  at(90.98, '30anos', x => { const s = CLs; const T = x.t; sunset(); const clk = CU.clock; const sp = 60 * 40 * eio(seg(x.L, 0, 1.0)) + 60 * 40 * Math.max(0, x.L - 1.0); if (clk) clk.set(7 + sp / 60, 30 + sp % 60);
    put(x, s, SUB, 5.4, -9.4, 0.4); alive(SUB, T, 0.3); SUBface(SUB, { eyes: 'tired' }); lookTo(SUB, V(9, 8.9, -11.6), 0.8); SUB.noFrame = true; camAt(x, V(6.0, 6.0, -2.2).lerp(V(7.0, 7.0, -4.2), eio(x.u)), V(8.8, 8.4, -11.6), 40); return s; });
  // 92.58 "alguém chegar lá" — he opens his hand toward HIM
  at(92.54, 'chegarla', x => { const s = CLs; const T = x.t; sunset(); BOARD.names(99, 1, { big: 'BRENINHO', bigSize: 84 }); twoUp(x, s, T); N.noFrame = true; pose15(SUB, 'inviteIn', springE(seg(x.L, 0.0, 0.35)), T); SUBface(SUB, { eyes: 'happy', mouth: 'smile' }); lookTo(SUB, headP(N), 0.8);
    camAt(x, V(-0.6, 5.8, -6.6).lerp(V(-0.2, 5.7, -6.8), eio(x.u)), headP(SUB, -0.4), 40); return s; });
  // 93.42 "para finalmente poder ir embora" — he looks at the door, eyes closed, relieved
  at(93.38, 'iremb', x => { const s = CLs; const T = x.t; sunset(); put(x, s, SUB, 10.4, -2.6, Math.PI / 2 - 0.3); alive(SUB, T, 0.5); SUBface(SUB, x.L < 0.7 ? { eyes: 'normal', mouth: 'smile' } : { eyes: 'closed', mouth: 'smile', blush: 0.2 }); lookTo(SUB, V(15.7, 5, -2), 0.6 * (1 - eio(seg(x.L, 0.9, 1.4)))); const br = Math.sin(seg(x.L, 0.8, 1.6) * Math.PI); SUB.head.rotation.x -= 0.18 * br; breathe(SUB, T, 0.3, 1 + 2 * br);
    shot(x, headP(SUB, -0.3), V(0.72, 0.05, 0.7), 5.8, 42, { push: 0.14, orb: -0.05 }); return s; });
  // 95.60 "Ele levantou" — he stands up from the teacher's chair
  at(95.52, 'levantou', x => { const s = CLs; const T = x.t; sunset(); BOARD.names(99, 1, { big: 'BRENINHO', bigSize: 84 }); const up = eio(seg(x.L, 0.05, 0.75)); put(x, s, SUB, CL.tchair.x, CL.tchair.z, 0); sit15(SUB, SC.seat, 1 - up); if (up < 0.6) lap(SUB, 1 - up / 0.6); SUB.allowObst = new Set(['cadeira', 'mesa da professora']); alive(SUB, T); SUBface(SUB, { mouth: 'smile' }); SUB.torso.rotation.x += 0.35 * Math.sin(up * Math.PI);
    shot(x, V(CL.tchair.x, mix(3.8, 5.4, up), CL.tchair.z), V(-0.22, 0.12, 1), 8.4, 42, { push: 0.12 }); return s; });
  // 96.83 "abriu a porta" — from the corridor side: the door opens, warm light on him
  at(96.79, 'abriu', x => { const s = CLs; const T = x.t; sunset(); const k = 0.6 * eio(seg(x.L, 0.15, 0.7)); CU.door.set(k); put(x, s, SUB, 13.8, 1.7, Math.PI); SUB.allowObst = new Set(['sala', 'parede', 'batente']); lookTo(SUB, camera.position, 0.5); alive(SUB, T); SUBface(SUB, { eyes: 'happy', mouth: 'smile' }); CU.door.leaf.updateMatrixWorld(true);
    const kn = CU.door.leaf.children.filter(o => o.geometry?.type === 'SphereGeometry').map(o => o.getWorldPosition(V(0, 0, 0))).sort((a, b) => a.distanceTo(SUB.root.position) - b.distanceTo(SUB.root.position))[0]; handTo(SUB, 'R', kn.add(V(-0.35, 0, 0)), eo(seg(x.L, 0, 0.15)) * (1 - sm(seg(x.L, 0.7, 0.95))));
    camAt(x, V(9.2, 5.6, -4.6).lerp(V(9.8, 5.5, -4.0), eio(x.u)), V(14.4, 5.0, 0.2), 44); if (x.L > 0.3) glowAt(x, s, V(16.5, 5, -2), 0.35 * eo(seg(x.L, 0.3, 0.8)), 7, '#ffe0a0'); return s; });
  // 97.83 "e saiu andando pelo corredor" — walking away to the exit (we lead him, face visible)
  at(97.75, 'saiu', x => { const s = HLs; const T = x.t; HU.doors.sala.set(1); put(x, s, SUB, 0, 0, 0); walkPath(SUB, x.L, -0.4, 2.6, [3.0, 13.5], [1.6, 21.0], { stride: 2.4 }); alive(SUB, T); SUBface(SUB, { eyes: 'normal', mouth: 'smile' }); const z = SUB.root.position.z;
    camAt(x, V(-1.4, 4.6, z + 6.8), V(1.8, 5.2, z), 44); return s; });
  // 99.39 "Leve" — the step becomes light: little bounce, happy
  at(99.31, 'leve', x => { const s = HLs; const T = x.t; put(x, s, SUB, 0, 0, 0); walkPath(SUB, x.L + 1.56, -0.4, 2.6, [3.0, 13.5], [1.6, 21.0], { stride: 2.4 }); SUB.hip.position.y += 0.12 * Math.abs(Math.sin(T * 7)); alive(SUB, T); SUBface(SUB, { eyes: 'happy', mouth: 'grin' }); const z = SUB.root.position.z;
    camAt(x, V(5.4, 4.6, z + 4.6), V(1.9, 5.0, z), 42); return s; });
  // 99.91 "como quem tira uma mochila pesada das costas" — a heavy dark backpack on his back... drops; he stretches, free
  at(99.83, 'mochila', x => { const s = HLs; const T = x.t; put(x, s, SUB, 1.6, 21.0, 0); const st = eo(seg(x.L, 1.2, 1.7)); pose15(SUB, 'stretch', st, T); alive(SUB, T); SUBface(SUB, x.L < 0.8 ? { eyes: 'tired', mouth: 'frown' } : { eyes: 'happy', mouth: 'grin' }); SUB.torso.rotation.x += 0.22 * (1 - sm(seg(x.L, 0.7, 1.0)));
    const pk = P.pack; const fadeIn = eo(seg(x.L, 0.0, 0.35)); const drop = seg(x.L, 0.75, 1.15); pk.fade(fadeIn * (1 - sm(seg(x.L, 1.6, 2.2)))); SUB.torso.add(pk); pk.position.set(0, 2.0, -0.42); pk.rotation.set(0, 0, 0); pk.scale.setScalar(0.9); SUB.root.updateMatrixWorld(true);
    if (drop > 0) { s.attach(pk); const v = drop * 0.4; pk.position.y = Math.max(2.0, pk.position.y - 9.8 * v * v * 3.2); pk.position.z -= 0.6 * drop; pk.rotation.x -= 0.5 * drop; if (drop >= 1) puff(x, s, V(1.6, 0.3, 20.0), seg(x.L, 1.15, 1.8), 1.1, { col: '#c8b8a8', flat: true }); }
    glowAt(x, s, V(1.6, 7, 27.4), 0.25 + 0.25 * eo(seg(x.L, 1.2, 1.8)), 9, '#ffe0a0'); lookTo(SUB, V(9, 5.5, 18), 0.7 * eo(seg(x.L, 1.2, 1.7))); camAt(x, V(5.6, 4.6, 11.6).lerp(V(5.0, 4.8, 13.0), eio(x.u)), V(1.6, 3.6, 20.6), 46); SUB.noFrame = true; return s; });
  // 102.19 "Na segunda seguinte"
  at(102.15, 'segunda2', x => dayShot(x, 'SEXTA', 'SEGUNDA', '#e8283a', '#2a8ad8', 1, { eyes: 'normal', mouth: 'flat' }));
  // 103.35 "o professor de matemática faltou" — "2 + 2 = ?" on the board, the empty chair
  at(103.31, 'matematica', x => { const s = CLs; const T = x.t; BOARD.lines(['MATEMÁTICA', '2 + 2 = ?'], 1, { sizes: [100, 110] }); classKids(x, s, T, { look: V(8.5, 3.6, -8.4), lw: 0.5, face: { eyes: 'normal', mouth: 'smallo' }, rafa: true });
    shot(x, V(4.0, 5.2, -8.2), V(-0.45, 0.12, 1), 10.4, 44, { push: 0.14, orb: -0.05 }); return s; });
  // 105.11 "A turma inteira olhou para a porta" — every head turns to the door
  at(105.07, 'olhou', x => { const s = CLs; const T = x.t; BOARD.lines(['MATEMÁTICA', '2 + 2 = ?'], 1, { sizes: [100, 110] }); const k = eio(seg(x.L, 0.1, 0.6)); classKids(x, s, T, { look: V(15.7, 5.2, -2), lw: k * 0.95, frame: [0, 1, 2, 3, 4], face: i => x.L > 0.6 ? { eyes: 'wide', mouth: 'o' } : { mouth: 'flat' }, rafa: true });
    shot(x, V(0.4, 3.8, 5.0), V(1, 0.18, -0.7), 12.0, 46, { push: 0.13, orb: 0.04 }); return s; });
  // 106.87 "E quem entrou" — the door opens: backlit figure stepping in
  at(106.83, 'quementrou', x => { const s = CLs; const T = x.t; tint(0.85, 0.85, 0.95); CU.door.set(eio(seg(x.L, 0, 0.35))); glowAt(x, s, V(17.5, 5, -2), 0.45, 8, '#fff0c8'); put(x, s, N, 0, 0, 0); walkPath(N, x.L, 0.15, 1.6, [18.6, -2], [14.0, -2]); alive(N, T); N.setFace({ eyes: 'normal', mouth: 'flat' }); N.noFrame = x.L < 0.5;
    classKids(x, s, T, { look: V(15.7, 5.2, -2), lw: 0.9, face: { eyes: 'wide', mouth: 'o' } }); camAt(x, V(9.6, 3.0, 2.6).lerp(V(10.2, 3.0, 2.0), eio(x.u)), V(15.0, 5.0, -2.0), 44); return s; });
  // 107.72 "com o giz na mão" — close on HIS hand: the chalk
  at(107.64, 'gizmao', x => { const s = CLs; const T = x.t; CU.door.set(1); put(x, s, N, 0, 0, 0); walkPath(N, x.L + 1.8, 0.15, 3.0, [18.6, -1.5], [10.0, -1.6]); alive(N, T); N.noFrame = true; const ch = P.chalk; s.add(ch); const np = N.root.position; handTo(N, 'L', headP(N, -1.5).add(V(-0.95, 0, 0.35)), 1, { out: 0.6 }); N.setFace({ eyes: 'normal', mouth: 'flat' }); carry(ch, N, 'L', V(-0.1, 0.4, 0)); ch.rotation.set(0, 0, 0.35); glowAt(x, s, ch.position, 0.14, 2);
    camAt(x, V(np.x - 5.2, 5.3, np.z + 1.4), V(np.x - 0.6, 4.9, np.z + 0.2), 42); x.focus = 3; return s; });
  // 108.80 "fui eu" — HIM at the front of the class, calm thin smile (punch-in)
  at(108.76, 'fuieu', x => { const s = CLs; const T = x.t; BOARD.lines(['MATEMÁTICA', '2 + 2 = ?'], 1, { sizes: [100, 110] }); put(x, s, N, 3.6, -6.4, -0.25); alive(N, T, 0.5); N.setFace({ eyes: 'normal', mouth: 'smirk' }); const ch = P.chalk; s.add(ch); handTo(N, 'R', headP(N, -1.6).add(V(-0.4, 0, 0.7)), 1); carry(ch, N, 'R'); ch.rotation.set(0.3, 0, 1.2); glowAt(x, s, headP(N, -0.1), 0.18, 3);
    shot(x, headP(N, -0.3), V(-0.12, 0.02, 1), 6.2, 40, { push: 0.15, punch: 0.1, pk: 0.3 }); return s; });
  // 109.47 "Na minha escola, quando um professor falta" — back to the yard: the school, wide, rising
  at(109.39, 'reprise', x => { const s = YDs; const T = x.t; [[K[2], [-9, 4], [-3, 12]], [K[6], [7, 12], [12, 4]], [K[7], [2, -6], [-6, -3]]].forEach(([k, a, b], i) => { put(x, s, k, 0, 0, 0); walkPath(k, x.L, -0.5, 3.0, a, b, { run: 1 }); alive(k, T, 1, i); k.setFace({ eyes: 'happy', mouth: 'laugh' }); k.noFrame = true; });
    camPath(x, V(0, 5.5, 22), V(0, 16, 30), V(0, 8, -18), V(0, 10, -18), 46); return s; });
  // 111.77 "vem sempre o mesmo substituto" — HIM walking down the corridor, hands behind his back (callback)
  at(111.69, 'mesmo2', x => { const s = HLs; const T = x.t; put(x, s, N, 0, 0, 0); walkPath(N, x.L, -1.0, 2.8, [0.6, -13], [0.6, -4.5], { stride: 2.2 }); pose15(N, 'behind', 1, T); N.setFace({ eyes: 'normal', mouth: 'flat' }); alive(N, T);
    const z = N.root.position.z; camAt(x, V(1.4, 3.0, z + 7.0 - 0.5 * x.L), V(0.6, 4.9, z), 40); return s; });
  // 113.47 "Agora ele tem a minha cara" — the newest photo: 2026, HIS face. He turns to us, thin smile.
  at(113.43, 'minhacara', x => { const s = FTs; const T = x.t; FU.photos[5].visible = true; put(x, s, N, -4.8, 20.0, -0.84); alive(N, T, 0.5); pose15(N, 'behind', 1, T); N.setFace(x.L < 1.0 ? { eyes: 'normal', mouth: 'flat' } : { eyes: 'normal', mouth: 'smirk' }); const k = eio(seg(x.L, 0.7, 1.3)); lookTo(N, V(-7.6, 6.4, 22.5), 1 - k); lookTo(N, camera.position, 0.85 * k);
    const c = eio(x.u); camAt(x, V(-2.6, 6.3, 28.2).lerp(V(-3.6, 6.0, 25.4), c), V(-5.5, 5.6, 21.0).lerp(V(-5.4, 5.5, 20.5), c), 50); return s; });
  const DUR = 115.57; return { SHOTS: SHOTS_, DUR }; }
