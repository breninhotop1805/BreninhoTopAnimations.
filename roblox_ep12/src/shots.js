// EP12 "Comando de admin" — shot list. Each shot illustrates its phrase literally; cut ~1 frame before the word (onset − 0.04).
// HIS model never changes. Camera ALWAYS alive: push-in ~12%/s + short orbit/drift, punch-in on key words.
// The ADMIN PHONE is the magic object: its screen (drawn live) shows every command on the right syllable.
import * as THREE from 'three';
import { walkPath, alive, gestW, eio, eo, sm, seg, mix, cl, startle, talk, sit15, reach, springE } from './act.js';
import { pose15, POSE15 } from './poses15.js';
import { SC } from './kit.js';
import { TW, PZ } from './sets11.js';
import { AK } from './sets8.js';
import { KR } from './sets9.js';
import { BED } from './props9.js';
import { stackPapers } from './props3.js';
import { bigCalendar } from './props4.js';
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
  const N = C.N, MAE = C.MAE, AVO = C.AVO, VIZ = C.VIZ, PAIV = C.PAIV, P1 = C.PROF1, P2 = C.PROF2, MAYOR = C.MAYOR, K = C.kids, A = C.adults;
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
  const front = (c, off = 0, y = 0.1) => V(Math.sin(c.root.rotation.y + off), y, Math.cos(c.root.rotation.y + off));
  const nod = (c, t, amp = 1, hz = 0.75) => { c.head.rotation.x += 0.1 * amp * (0.5 + 0.5 * Math.sin(t * hz * Math.PI * 2)); c.head.rotation.z += 0.03 * amp * Math.sin(t * hz * Math.PI); };
  const breathe = (c, t, hz = 0.25, amt = 1) => { const b = Math.sin(t * hz * Math.PI * 2); const m = c.torsoMesh; m.userData.s0 ||= m.scale.clone(); m.scale.set(m.userData.s0.x * (1 + 0.035 * b * amt), m.userData.s0.y, m.userData.s0.z * (1 + 0.07 * b * amt)); return b; };
  const steam = (x, s, p, amt = 1, size = 0.8) => { const g = FX.steam; s.add(g); g.position.copy(p); g.children.forEach((h, i) => { const ph = (h.userData.ph + x.t * 0.7) % 1; h.position.set(Math.sin(ph * 6 + i) * 0.3 + ph * 0.6, ph * 3.0, 0); h.scale.setScalar(size * (0.4 + 1.2 * ph)); h.material.opacity = 0.75 * amt * Math.sin(ph * Math.PI); h.material.color.set('#ffffff'); }); };
  const flash = (x, a, amt = 0.6, d = 0.25) => { grade.flash.value = Math.max(grade.flash.value, amt * (1 - seg(x.L, a, a + d)) * (x.L >= a ? 1 : 0)); };
  const mouthP = c => { c.root.updateMatrixWorld(true); return c.head.localToWorld(V(0, 0.45, 0.68)); };
  const handTo = (c, side, p, w = 1) => reach(c, c['arm' + side], p, w);
  // real-size cone gripped at mid-height in the fist (never above it); auto-checked vs every head/body (only the holder's hands/forearms allowed)
  const CONE_SC = 0.5; const holdCone = (x, cn, c, side = 'R', hold) => { cn.scale.setScalar(CONE_SC); c.root.updateMatrixWorld(true); cn.position.copy(palm(c, side)).add(V(0, -0.55 * CONE_SC, 0)); if (!x.blobs.some(b => b.obj === cn)) x.blobs.push({ obj: cn, center: () => cn.localToWorld(V(0, 1.25, 0)), r: 0.7 * CONE_SC, hold: hold || { [c.name]: side }, allowObst: new Set(['carrinho', 'sorvete', 'cart']) }); };
  const carry = (obj, c, side = 'R', off = V(0, 0, 0)) => { c.root.updateMatrixWorld(true); obj.position.copy(palm(c, side)).add(off); };
  const warm = (k = 1) => { tint(1 + 0.06 * k, 1 + 0.01 * k, 1 - 0.08 * k); };
  const cool = (k = 1) => { tint(1 - 0.06 * k, 1 - 0.01 * k, 1 + 0.07 * k); };
  const facing = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
  // ======================= EP12 helpers =======================
  const ringFx = (x, s, p, k, rmax = 60, face = V(0, 0, 1)) => { const r = P.ring; s.add(r); r.position.copy(p); r.lookAt(p.clone().add(face)); r.scale.setScalar(Math.max(0.01, 0.5 + rmax * eo(k))); r.material.opacity = (1 - k) * (k > 0 ? 1 : 0); };
  const dirOf = (c, ang = 0, up = 0.12) => V(Math.sin(c.root.rotation.y + ang), up, Math.cos(c.root.rotation.y + ang));
  const Z = S.city, LV_ = S.living, KT = S.kitchen, BA = S.bath, RM = S.room, HL = S.hall; const ZD = Z.userData, LD = LV_.userData;
  POSE15.look = { arms: c => [[c.armR, c.torso, V(-0.32, 1.3, 1.25)]], head: [0.32, 0, 0] };
  POSE15.type2 = { arms: c => [[c.armR, c.torso, V(-0.3, 1.32, 1.3)], [c.armL, c.torso, V(0.42, 1.18, 1.2)]], head: [0.34, 0, 0] };
  POSE15.showPh = { arms: c => [[c.armR, c.torso, V(-0.8, 1.45, 1.45)]], head: [0.06, 0, 0] };
  POSE15.raisePh = { arms: c => [[c.armR, c.torso, V(-0.95, 2.45, 1.1)]], head: [-0.05, 0, 0] };
  POSE15.pad = { arms: c => [[c.armR, c.torso, V(-0.3, 1.05, 1.15)], [c.armL, c.torso, V(0.3, 1.05, 1.15)]], head: [0.12, 0, 0] };
  POSE15.eat = { arms: c => [[c.armR, c.torso, V(-0.35, 1.25, 1.35)]], torso: [0.12, 0, 0] };
  POSE15.umbL = { arms: c => [[c.armL, c.torso, V(1.0, 2.45, 0.55)]] };
  POSE15.umb = { arms: c => [[c.armR, c.torso, V(-1.0, 2.45, 0.55)]] };
  POSE15.write = { arms: c => [[c.armR, c.torso, V(-0.35, 0.72, 1.45)], [c.armL, c.torso, V(0.45, 0.7, 1.35)]], torso: [0.12, 0, 0], head: [0.12, 0, 0] };
  POSE15.chalkUp2 = { arms: c => [[c.armR, c.torso, V(-0.9, 2.5, 1.3)]], head: [-0.05, 0, 0] };
  POSE15.chalkUp = { arms: c => [[c.armR, c.torso, V(-1.75, 1.75, 0.9)]], head: [-0.05, 0, 0] };
  POSE15.reachDown = { arms: c => [[c.armR, c.torso, V(-0.45, 0.4, 1.4)], [c.armL, c.torso, V(0.45, 0.4, 1.4)]], torso: [0.45, 0, 0], head: [0.25, 0, 0] };
  POSE15.push = { arms: c => [[c.armR, c.torso, V(-0.4, 1.2, 1.8)], [c.armL, c.torso, V(0.4, 1.2, 1.8)]], torso: [0.08, 0, 0] };
  POSE15.cover = { arms: c => [[c.armR, c.torso, V(-0.55, 1.1, 1.45)], [c.armL, c.torso, V(0.55, 1.1, 1.45)]], torso: [0.25, 0, 0], head: [0.3, 0, 0] };
  POSE15.yawn = { arms: c => [[c.armR, c.head, V(-0.2, 0.3, 0.85)]], head: [-0.2, 0, 0.1], face: { eyes: 'closed', mouth: 'o' } };
  POSE15.openWin = { arms: c => [[c.armR, c.torso, V(-2.0, 2.2, 1.3)], [c.armL, c.torso, V(2.0, 2.2, 1.3)]], torso: [0.04, 0, 0] };
  POSE15.armsUp = { arms: c => [[c.armR, c.torso, V(-1.3, 3.0, 0.7)], [c.armL, c.torso, V(1.3, 3.0, 0.7)]], head: [-0.25, 0, 0], face: { eyes: 'happy', mouth: 'laugh' } };
  const papers = new THREE.Group(); papers.name = 'papeis'; stackPapers(papers, -0.9, 0, 0, 14); stackPapers(papers, 0.9, 0, 0.2, 10); stackPapers(papers, 2.1, 0, -0.3, 18); P.papers = papers; papers.traverse(o => { o.userData.dyn = true; });
  const bday = new THREE.Group(); bigCalendar(bday, 0, 0, 0, 0, 'MAIO', 18, true); P.bday = bday; bday.traverse(o => { o.userData.dyn = true; });
  // phone in the hand: gripped at the bottom, screen facing `to` (point); registered in the prop QA (held: the holder is allowed)
  const PH = (x, s, ph, c, side = 'R', to = null, o = {}) => { s.add(ph); c.root.updateMatrixWorld(true); const p = palm(c, side); const hp = headP(c, -0.1); const d = (to || hp).clone().sub(p).normalize();
    ph.position.copy(p).add(V(0, 0.42 * c.root.scale.y, 0)).addScaledVector(d, 0.14); ph.userData.holder = c; ph.lookAt(ph.position.clone().add(d)); ph.rotateZ(o.rz || 0); ph.scale.setScalar(o.sc || 1);
    if (!x.blobs.some(b => b.obj === ph)) x.blobs.push({ obj: ph, center: () => ph.position.clone(), r: 0.32, allow: new Set([c.name]) }); return ph; };
  const BADGE = (x, s, c, k = 1, o = {}) => { x.bgi = (x.bgi ?? -1) + 1; const b = P.badges[x.bgi]; s.add(b); c.root.updateMatrixWorld(true); b.position.copy(c.head.localToWorld(V(0, o.off ?? 2.05, 0))); b.position.y += 0.06 * Math.sin(x.t * 2.3 + x.bgi); b.userData.sc = o.sc ?? 0.95; b.set(k, x.t); return b; };
  const insertPh = (x, s, ph, dist = 1.25, o = {}) => { dist = Math.max(1.85, dist * 1.5); const hc = ph.userData.holder; if (hc) { const f = dirOf(hc, 0, 0.55).normalize(); ph.lookAt(ph.position.clone().add(f)); } ph.updateMatrixWorld(true); const n = V(0, 0, 1).applyQuaternion(ph.getWorldQuaternion(new THREE.Quaternion())); const side = V(0, 1, 0).cross(n).normalize(); const p0 = ph.position.clone();
    const d = dist * (1 - (o.push ?? 0.16) * x.d * eio(x.u)); const cp = p0.clone().addScaledVector(n, d).addScaledVector(side, (o.side ?? 0.12) + (o.drift ?? 0.1) * (eio(x.u) - 0.5)).add(V(0, o.up ?? 0.05, 0)); camAt(x, cp, p0.clone().add(V(0, o.dy ?? 0, 0)), o.fov ?? 40); if (o.punch != null) camera.fov *= 1 - (o.pk ?? 0.25) * eo(seg(x.L, o.punch, o.punch + 0.25)); x.focus = d; };
  const typed = (x, word, a, b) => word.slice(0, Math.round(word.length * cl(seg(x.L, a, b))));
  const teleport = (x, s, c, k, inv = false) => { const e = inv ? 1 - k : k; const sc0 = c.baseScale || 1; const sq = eio(cl(e)); c.root.scale.set(sc0 * (1 - 0.95 * sq), sc0 * (1 + 0.6 * sq), sc0 * (1 - 0.95 * sq)); c.root.rotation.y += (inv ? -1 : 1) * 14 * e * e;
    if (e > 0.98) c.root.visible = false; const col = FX.column; s.add(col); col.position.copy(c.root.position); col.cyl.material.opacity = 0.45 * Math.sin(Math.PI * cl(k)); col.cyl.scale.set(1 - 0.6 * e, 1, 1 - 0.6 * e);
    sparks(x, s, c.root.position.clone().add(V(0, 2.4, 0)), { r: 1.6, size: 0.35, col: '#8ae0ff', amt: Math.sin(Math.PI * cl(k)), up: 5, speed: 0.8 }); };
  const shower = (x, s, top, amt = 1, r = 0.8, h = 8.6) => { const g = FX.water; s.add(g); g.position.copy(top); g.children.forEach(d => { const ph = (d.userData.ph + x.t * 1.6) % 1; const rr_ = r * (0.25 + 0.75 * d.userData.r); d.position.set(Math.cos(d.userData.a) * rr_ * (0.5 + ph * 0.6), -ph * h, Math.sin(d.userData.a) * rr_ * (0.5 + ph * 0.6)); d.visible = amt > 0.02; d.material.opacity = 0.75 * amt; }); };
  const rain = (x, s, ctr, r = 9, h = 16, amt = 1) => { const g = FX.water; s.add(g); g.position.copy(ctr).add(V(0, h, 0)); g.children.forEach(d => { const ph = (d.userData.ph + x.t * 1.3) % 1; const rr_ = r * d.userData.r; d.position.set(Math.cos(d.userData.a) * rr_, -ph * h, Math.sin(d.userData.a) * rr_); d.scale.set(1, 1.6, 1); d.material.opacity = 0.5 * amt; }); };
  const Zzz = (x, s, p, amt = 1) => { const g = FX.zzz; s.add(g); g.position.copy(p); g.children.forEach((z, i) => { const ph = (z.userData.ph + x.t * 0.4) % 1; z.position.set(0.5 * ph + 0.2 * Math.sin(ph * 6), ph * 1.6, 0); z.scale.setScalar((0.35 + 0.35 * ph)); z.material.opacity = amt * Math.sin(ph * Math.PI); }); };
  const dayAt = (x, a, b, k, cA = '#2a8ad8', cB = '#e8283a') => ZD.day.set(a, b, k, cA, cB);
  const lag = (L, on) => (on > 0 ? Math.floor(L * 5) / 5 - 0.25 * ((L * 1.7) % 1 > 0.75 ? 1 : 0) : L);
  // mom lying on her side on the sofa (head toward -x, facing the room): w = blend; hang = right hand over the edge
  const SOFA = { x: -1.5, z: -6.5, top: 1.51 };
  const lie = (c, o = {}) => { const sc = c.root.scale.y; c.root.rotation.set(0, 0, Math.PI / 2); c.root.position.set(o.x ?? 3.05, SOFA.top + 0.98 * sc, o.z ?? -6.05);
    c.legR.piv.rotation.x = -0.55; c.legR.knee.rotation.x = 0.95; c.legL.piv.rotation.x = -0.75; c.legL.knee.rotation.x = 1.15; c.legL.piv.rotation.z = 0.08;
    c.armL.piv.rotation.x = -1.05; c.armL.elbow.rotation.x = -1.2; c.armL.piv.rotation.z = -0.25; c.armR.piv.rotation.x = -1.45 + (o.hang ?? 0) * 0.25; c.armR.elbow.rotation.x = -(1 - (o.hang ?? 0)) * 1.35; c.armR.piv.rotation.z = 0.2;
    if (o.tuck) { for (const A of [c.armL, c.armR]) { A.piv.rotation.set(0, 0, 0); A.elbow.rotation.x = 0; A.wrist.rotation.set(0, 0, 0); } }
    c.head.rotation.z = -0.12; c.head.rotation.x = 0.1; c.allowObst = new Set(['sofá']); c.setFace({ eyes: 'closed', mouth: o.mouth || 'smile' });
    c.root.updateMatrixWorld(true); const bb = new THREE.Box3(); for (const m of [c.torsoMesh, c.lowerTorso, c.legR.mesh, c.legL.mesh, c.headMesh]) bb.expandByObject(m); c.root.position.y += SOFA.top + 0.04 - bb.min.y; c.root.updateMatrixWorld(true);
    if (o.tuck) { const hp = c.lowerTorso.getWorldPosition(V(0, 0, 0)); reach(c, c.armL, hp.clone().add(V(0.5, 0.1, 0.6)), 1, { out: -0.15, back: 0.6 }); reach(c, c.armR, hp.clone().add(V(0.7, -0.2, 0.65)), 1, { out: 0.2, back: 0.6 }); c.root.updateMatrixWorld(true); } };
  const bodyBox = c => { c.root.updateMatrixWorld(true); const bb = new THREE.Box3(); const nm = ['torso','lowerT','legR','legL','legRl','legLl','armL','armLl','handL','handR']; [c.torsoMesh, c.lowerTorso, c.legR.mesh, c.legL.mesh, c.legR.lower, c.legL.lower, c.armL.mesh, c.armL.lower, c.armL.handMesh, c.armR.handMesh].forEach((m, i) => { const b = new THREE.Box3().setFromObject(m); bb.union(b); }); bb.max.x = Math.max(bb.max.x, c.legR.foot.getWorldPosition(V(0, 0, 0)).x + 0.4); return bb; };
  const sitSofa = (x, s, c, dx) => { put(x, s, c, SOFA.x + dx, SOFA.z + 0.45, 0, 0); sit15(c, 1.42); c.allowObst = new Set(['sofá']); lap(c); return c; };
  const momAsleepSit = (x, s) => { sitSofa(x, s, MAE, -1.6); MAE.head.rotation.z += 0.38; MAE.head.rotation.x += 0.22; MAE.torso.rotation.z += 0.08; MAE.setFace({ eyes: 'closed', mouth: 'smallo' }); breathe(MAE, x.t, 0.22, 1.2); };
  // ======================= SHOTS =======================
  // "Nesta cidade," — HIM walking toward us across the square (clock tower + city hall behind), phone-less, curious
  at(0.0, 'abertura', x => { const s = Z; put(x, s, N, -4, -11, 0.15); walkPath(N, x.L, 0, 1.2, [-4.6, -13.5], [-3.9, -10.4]); alive(N, x.t); lookTo(N, V(6, 6, 0), 0.35 * sm(seg(x.L, 0.3, 0.9))); N.setFace({ eyes: 'happy', mouth: 'grin' });
    put(x, s, A[1], 6, -16, -1.2); walkPath(A[1], x.L, 0, 1.2, [8, -15], [5, -16.2]); A[1].noFrame = true; put(x, s, K[0], -12, -18, 0.8); walkPath(K[0], x.L, 0, 1.2, [-13, -19], [-11, -17.6]); K[0].noFrame = true;
    shot(x, headP(N, -0.7), V(0.2, -0.3, 1), 9.2, 50, { push: 0.14, orb: 0.06 }); return s; });
  // "todo pai e toda mãe têm" — the parents of the square, each with a phone: a golden ADMIN badge pops over each head, one by one
  at(1.01, 'pais', x => { const s = Z; const L_ = [[PAIV, -6.4, -8, 0.35], [MAE, -1.6, -6.5, 0.1], [A[0], 3.2, -7.5, -0.2], [A[1], 7.8, -9, -0.4]];
    L_.forEach(([c, px, pz, ry], i) => { put(x, s, c, px, pz, ry); alive(c, x.t, 1, i); pose15(c, 'look', 1, x.t); PH(x, s, i === 1 ? P.phone2 : P.phones[i], c); c.noFrame = i !== 1; const k = seg(x.L, 0.12 + i * 0.3, 0.45 + i * 0.3); if (k > 0) { BADGE(x, s, c, springE(k)); c.setFace({ eyes: 'normal', mouth: 'smirk', brow: 0.3 }); } });
    shot(x, V(0.3, 4.4, -7.6), V(0.06, 0.12, 1), 17.5, 44, { push: 0.14, orb: 0.04 }); return s; });
  // "comandos de admin" — insert: MOM's phone, the ADMIN panel; the commands slide in (banho, mudo, comer, dormir)
  const ROWS = [['banho', 'teleporta pro chuveiro', '#3ad8ff', '~'], ['mudo', 'silencia o alvo', '#ff4a5a', 'x'], ['comer', 'come tudo em 10 s', '#3ae87a', '+'], ['dormir', 'cama agora', '#b88aff', 'z']];
  at(2.64, 'comandos', x => { const s = Z; put(x, s, MAE, -1.6, -6.5, 0.1); alive(MAE, x.t); pose15(MAE, 'look', 1, x.t); MAE.noFrame = true; const ph = PH(x, s, P.phone2, MAE, 'R', null);
    ph.draw({ mode: 'panel', rows: ROWS, reveal: 4.5 * seg(x.L, 0.05, 0.75), hl: x.L > 0.75 ? 0 : -1, time: '18:30' }, x.t); BADGE(x, s, MAE);
    insertPh(x, s, ph, 1.35, { push: 0.2, side: 0.16 }); return s; });
  // "na vida dos filhos." — the neighbour's dad taps his phone; his son (mid-jump on the square) FREEZES in the air, a cyan sparkle on him
  at(3.74, 'navida', x => { const s = Z; put(x, s, PAIV, -6.0, -7.4, 0.6); alive(PAIV, x.t); pose15(PAIV, 'raisePh', gestW(x.L, 0.0, 9), x.t); PH(x, s, P.phone, PAIV, 'R', headP(VIZ)); BADGE(x, s, PAIV); PAIV.setFace({ eyes: 'normal', mouth: 'smirk', brow: 0.5 });
    const fz = 0.38; const Lj = Math.min(x.L, fz); put(x, s, VIZ, -1.6, -4.8, -1.2); const jh = Math.max(0, Math.sin(Math.PI * cl(Lj / 0.6))) * 1.6; VIZ.root.position.y = jh; pose15(VIZ, 'cheer', 1, x.t, { face: false }); VIZ.setFace(x.L < fz ? { eyes: 'happy', mouth: 'laugh' } : { eyes: 'wide', mouth: 'o' });
    if (x.L > fz) { sparks(x, s, headP(VIZ, -1), { r: 1.3, size: 0.3, col: '#8ae0ff', amt: 1, up: 3 }); ringFx(x, s, headP(VIZ, -1.2), seg(x.L, fz, fz + 0.5), 4, V(0, 0, 1)); }
    shot(x, headP(PAIV, -1.0).lerp(headP(VIZ, -0.5), 0.5), V(0.5, 0.1, 1), 12.5, 44, { push: 0.12, orb: 0.05, punch: fz, pk: 0.15 }); return s; });
  // "Hoje, eu descobri" — close on HIM: smug grin, holding MOM's pink phone up next to his face
  at(4.97, 'hoje', x => { const s = LV_; put(x, s, N, 3.0, 0.8, -0.35); alive(N, x.t); pose15(N, 'showPh', gestW(x.L, 0.1, 9), x.t); const ph = PH(x, s, P.phone2, N, 'R', camera.position); ph.draw({ mode: 'lock', n: 0, time: '18:42' }, x.t);
    N.setFace({ eyes: 'smug', mouth: 'smirk' }); lookTo(N, camera.position, 0.6); sparks(x, s, ph.position, { r: 0.5, size: 0.18, amt: 0.6, up: 0.8 });
    shot(x, headP(N, -0.3), V(-0.35, 0.05, 1), 6.4, 42, { push: 0.15, orb: 0.06, punch: 0.62, pk: 0.18 }); return s; });
  // "a senha da minha mãe." — insert: the lock screen, DIGITE A SENHA, dots filling one by one
  at(6.24, 'senha', x => { const s = LV_; put(x, s, N, 3.0, 0.8, -0.35); alive(N, x.t, 0.4); pose15(N, 'type2', 1, x.t); N.noFrame = true; const ph = PH(x, s, P.phone2, N, 'R', null);
    const n = Math.floor(8 * seg(x.L, 0.1, 1.0)); ph.draw({ mode: 'lock', n, press: '0123456789'[(n * 3) % 10], time: '18:42' }, x.t); insertPh(x, s, ph, 1.3, { push: 0.15, side: -0.1 }); return s; });
  // "Aqui, ninguém discute com os pais." — a girl stamps her foot, arms crossed, arguing; her mom raises the phone — DING — the girl stands up straight, smiling, obedient
  at(7.35, 'aqui', x => { const s = Z; const g = K[0], m = A[2]; put(x, s, g, 4.0, -2.0, -0.7); put(x, s, m, 0.2, -3.6, 0.7); alive(g, x.t); alive(m, x.t, 1, 2); const z = 1.35;
    if (x.L < z) { pose15(g, 'crossArms', gestW(x.L, 0.05, z), x.t); talk(g, x.t); g.setFace({ eyes: 'angry', mouth: 'frown', brow: 1 }); g.root.position.y += 0.12 * Math.max(0, Math.sin(x.t * 9)); } else { pose15(g, 'chest', 0.0, x.t); g.setFace({ eyes: 'happy', mouth: 'smile' }); g.head.rotation.x -= 0.06; }
    lookTo(g, headP(m), 0.6); pose15(m, 'raisePh', gestW(x.L, 0.85, 9), x.t); PH(x, s, P.phone, m, 'R', headP(g)); BADGE(x, s, m); m.setFace({ eyes: 'normal', mouth: 'smile', brow: 0.4 }); lookTo(m, headP(g), 0.5); m.noFrame = true;
    if (x.L > z) { sparks(x, s, headP(g, -1), { r: 1.2, size: 0.28, col: '#ffe08a', amt: Math.max(0, 1 - (x.L - z) * 1.5), up: 2.6 }); ringFx(x, s, headP(g, -1.4), seg(x.L, z, z + 0.45), 4); }
    shot(x, headP(g, -0.9).lerp(headP(m, -0.9), 0.35), V(0.3, 0.1, 1), 12.0, 44, { push: 0.12, orb: 0.05, punch: z, pk: 0.14 }); return s; });
  // "Minha mãe digita o comando" — MOM in the living room, stern, typing fast with both thumbs
  at(9.79, 'maedigita', x => { const s = LV_; put(x, s, MAE, 4.5, 2.2, -0.5); alive(MAE, x.t); pose15(MAE, 'type2', gestW(x.L, 0.0, 9), x.t); MAE.armR.wrist.rotation.x += 0.15 * Math.sin(x.t * 22); MAE.armL.wrist.rotation.x += 0.15 * Math.sin(x.t * 19 + 1);
    PH(x, s, P.phone2, MAE, 'R'); BADGE(x, s, MAE); MAE.setFace({ eyes: 'angry', mouth: 'flat', brow: 0.8 });
    shot(x, headP(MAE, -0.6), V(-0.3, 0.06, 1), 7.6, 42, { push: 0.13, orb: 0.06 }); return s; });
  // "banho," — insert: /banho typed ... ENTER pressed on the word
  at(10.99, 'banho', x => { const s = LV_; put(x, s, MAE, 4.5, 2.2, -0.5); pose15(MAE, 'type2', 1, x.t); MAE.noFrame = true; const ph = PH(x, s, P.phone2, MAE, 'R'); const e = seg(x.L, 0.12, 0.3);
    ph.draw({ mode: 'type', text: 'banho', target: 'FILHO', enter: x.L < 0.12 ? 0 : 1 - seg(x.L, 0.3, 0.5), ok: seg(x.L, 0.3, 0.55), okTxt: 'EXECUTADO', noCur: x.L > 0.12 }, x.t); flash(x, 0.14, 0.08, 0.2);
    insertPh(x, s, ph, 1.2, { push: 0.25, punch: 0.1, pk: 0.2 }); return s; });
  // "e eu sou teletransportado" — HIM on the rug playing the videogame... spins, stretches into a cyan column and vanishes in sparkles
  at(11.72, 'teleporte', x => { const s = LV_; put(x, s, N, -1.5, 1.8, 0); alive(N, x.t); const a = 0.5; pose15(N, 'pad', 1, x.t); carry(P.pad, N, 'R', V(0.3, 0.1, 0.12)); s.add(P.pad); P.pad.rotation.x = -0.6;
    N.setFace(x.L < a ? { eyes: 'happy', mouth: 'grin' } : { eyes: 'circle', mouth: 'scream' }); if (x.L > a) { const k = seg(x.L, a, a + 0.85); teleport(x, s, N, k); N.noFrame = k > 0.3; P.pad.visible = k < 0.9; P.pad.scale.setScalar(1 - 0.9 * eio(k)); } flash(x, a + 0.8, 0.06, 0.2);
    shot(x, V(-1.5, 3.2, 1.8), V(0.8, 0.1, 0.6), 7.0, 46, { push: 0.12, orb: 0.06 }); return s; });
  // "direto pro chuveiro," — the colourful bathroom: he POPS out of the cyan column right under the shower... the water turns on
  at(13.12, 'chuveiro', x => { const s = BA; const sp = BA.userData.showerSpot; put(x, s, N, sp.x, sp.z, 0, sp.y); N.allowObst = new Set(['box']); alive(N, x.t); const k = seg(x.L, 0.0, 0.45); if (k < 1) teleport(x, s, N, 1 - k, false);
    const w = seg(x.L, 0.55, 0.75); shower(x, s, BA.userData.showerHead.clone().add(V(0, -0.25, 0)), w, 0.75); pose15(N, 'pad', 1, x.t); s.add(P.pad); carry(P.pad, N, 'R', V(0.3, 0.1, 0.12)); P.pad.rotation.x = -0.6; startle(N, x.L, 0.6, 0.8);
    N.setFace(x.L < 0.6 ? { eyes: 'wide', mouth: 'o' } : { eyes: 'squeeze', mouth: 'scream', sweat: 1 });
    shot(x, headP(N, -1.0), V(0.35, 0.05, 1), 10.5, 44, { push: 0.13, orb: 0.05 }); return s; });
  // "de roupa e tudo." — close: soaked, water pouring over the top hat, he looks down at his clothes, deadpan
  at(14.54, 'roupa', x => { const s = BA; const sp = BA.userData.showerSpot; put(x, s, N, sp.x, sp.z, 0, sp.y); N.allowObst = new Set(['box']); alive(N, x.t, 0.5); shower(x, s, BA.userData.showerHead.clone().add(V(0, -0.25, 0)), 1, 0.75); pose15(N, 'pad', 1, x.t); s.add(P.pad); carry(P.pad, N, 'R', V(0.3, 0.1, 0.12)); P.pad.rotation.x = -0.6;
    N.setFace({ eyes: 'tired', mouth: 'flat', drops: 1 }); lookTo(N, V(sp.x, 1.5, sp.z + 3), sm(seg(x.L, 0.1, 0.5))); lookTo(N, camera.position, sm(seg(x.L, 0.65, 1.0)) * 0.8);
    shot(x, headP(N, -0.2), V(0.25, 0.02, 1), 5.6, 40, { push: 0.16, orb: 0.05 }); return s; });
  // "O pai do meu vizinho usa o comando" — dinner at the neighbour's: the boy at the table, his dad standing behind with the phone
  const seat = { x: AK.chair.x, z: AK.chair.z, ry: 0 };
  at(15.61, 'paiviz', x => { const s = KT; sitAt(x, s, VIZ, seat); alive(VIZ, x.t, 0.6); VIZ.setFace({ eyes: 'normal', mouth: 'smile' }); put(x, s, PAIV, -3.6, -2.4, 0.45); alive(PAIV, x.t); pose15(PAIV, 'look', gestW(x.L, 0.3, 9), x.t); PH(x, s, P.phone, PAIV); BADGE(x, s, PAIV); PAIV.setFace({ eyes: 'normal', mouth: 'flat', brow: 0.5 });
    shot(x, headP(VIZ, -0.4).lerp(headP(PAIV, -0.8), 0.45), V(0.25, 0.22, 1), 11.5, 44, { push: 0.12, orb: 0.05 }); return s; });
  // "reclama do jantar." (comes first in the action) — "mudo" — the boy complains, pushing the broccoli away... ZIP: his mouth zips shut, a MUTE icon pops
  at(17.32, 'mudo', x => { const s = KT; sitAt(x, s, VIZ, seat); const m = 0.05; VIZ.setFace({ eyes: 'shock', mouth: 'zip' }); alive(VIZ, x.t); const mu = FX.mute; s.add(mu); mu.position.copy(headP(VIZ, 1.2)).add(V(1.1, 0, 0)); mu.scale.setScalar(0.9 * springE(seg(x.L, m, m + 0.35)));
    shot(x, headP(VIZ, 0.1), V(0.2, 0.05, 1), 5.4, 40, { push: 0.2, punch: 0.0, pk: 0.18 }); return s; });
  // "toda vez que ele reclama do jantar." — the boy waves his arms complaining about the plate... nothing comes out; dad shrugs, eating calmly
  at(17.79, 'reclama', x => { const s = KT; sitAt(x, s, VIZ, seat); const w = gestW(x.L, 0.05, 9); pose15(VIZ, 'shrug', w, x.t); VIZ.armR.piv.rotation.z += 0.2 * Math.sin(x.t * 8) * w; VIZ.armL.piv.rotation.z -= 0.2 * Math.sin(x.t * 8 + 1) * w; VIZ.setFace({ eyes: 'angry', mouth: 'zip', brow: 1, sweat: 1 }); VIZ.head.rotation.z += 0.1 * Math.sin(x.t * 7);
    const mu = FX.mute; s.add(mu); mu.position.copy(headP(VIZ, 1.3)).add(V(1.1, 0, 0)); mu.scale.setScalar(0.75 + 0.05 * Math.sin(x.t * 6));
    put(x, s, PAIV, -3.6, -2.4, 0.45); alive(PAIV, x.t); PH(x, s, P.phone, PAIV); pose15(PAIV, 'look', 1, x.t); PAIV.setFace({ eyes: 'happy', mouth: 'smile' }); PAIV.noFrame = true;
    shot(x, headP(VIZ, -0.6), V(-0.35, 0.18, 1), 8.8, 44, { push: 0.12, orb: -0.05 }); return s; });
  // "E a minha avó usa o comando" — GRANDMA in the kitchen, sweet smile, raises her phone (glasses gleam), ADMIN badge
  at(19.80, 'avo', x => { const s = KT; put(x, s, AVO, -3.4, -1.6, 0.5); AVO.allowObst = new Set(['cadeira']); alive(AVO, x.t); pose15(AVO, 'showPh', gestW(x.L, 0.3, 9), x.t); const ph = PH(x, s, P.phone2, AVO, 'R', camera.position); ph.draw({ mode: 'home' }); BADGE(x, s, AVO, springE(seg(x.L, 0.35, 0.8)));
    AVO.setFace({ eyes: 'happy', mouth: 'smile', blush: 0.6 }); lookTo(AVO, camera.position, 0.5);
    shot(x, headP(AVO, -0.5), V(0.25, 0.06, 1), 7.6, 42, { push: 0.13, orb: 0.06 }); return s; });
  // "comer," — insert: /comer -> ENTER
  at(21.21, 'comer', x => { const s = KT; put(x, s, AVO, -3.4, -1.6, 0.5); pose15(AVO, 'type2', 1, x.t); AVO.noFrame = true; const ph = PH(x, s, P.phone2, AVO, 'R');
    ph.draw({ mode: 'type', text: 'comer', target: 'NETO', enter: x.L < 0.05 ? 0 : 1 - seg(x.L, 0.25, 0.45), ok: seg(x.L, 0.3, 0.5), noCur: true }, x.t); insertPh(x, s, ph, 1.2, { push: 0.25, side: -0.12 }); return s; });
  // "e eu raspo o prato" — HIM at the table eating at turbo speed: the fork blurs, the food on the plate shrinks to nothing
  at(21.92, 'raspo', x => { const s = KT; sitAt(x, s, N, seat); alive(N, x.t); const sp = 26; pose15(N, 'eat', 1, x.t); N.armR.piv.rotation.x += 0.35 * Math.sin(x.t * sp); N.armR.elbow.rotation.x += 0.4 * Math.sin(x.t * sp); N.head.rotation.x += 0.05 * Math.sin(x.t * sp);
    const pl = KT.userData.plates[0]; const food = pl.children.slice(2); const k = 1 - seg(x.L, 0.1, 1.1); for (const f of food) f.scale.setScalar(Math.max(0.001, k)); N.setFace({ eyes: 'squeeze', mouth: x.t % 0.2 < 0.1 ? 'o' : 'grin', sweat: 1 });
    s.add(P.fork); carry(P.fork, N, 'R', V(0, 0.15, 0.25)); P.fork.rotation.set(0.8, 0, 0); puff(x, s, V(0, SC.table + 0.4, AK.plateSpot.z), seg(x.L, 0.2, 1.3), 0.5, { col: '#fff4d8', amt: 0.5 });
    shot(x, V(0, SC.table + 1.2, AK.plateSpot.z - 0.6), V(0.3, 0.42, 1), 7.4, 42, { push: 0.14, orb: 0.06 }); return s; });
  // "em dez segundos." — over GRANDMA's shoulder: her phone counting 00:10 -> 00:00 in the foreground, HIM slamming down the spotless plate
  at(23.22, 'dez', x => { const s = KT; sitAt(x, s, N, seat); alive(N, x.t); pose15(N, 'cheer', gestW(x.L, 0.5, 9), x.t); N.setFace(x.L > 0.5 ? { eyes: 'squeeze', mouth: 'grin', sweat: 1 } : { eyes: 'wide', mouth: 'o' }); breathe(N, x.t, 1.4, 1.5);
    const pl = KT.userData.plates[0]; for (const f of pl.children.slice(2)) f.scale.setScalar(0.001);
    put(x, s, AVO, 4.2, 4.0, facing(V(4.2, 0, 4.0), V(0, 0, -0.6))); pose15(AVO, 'showPh', 1, x.t); AVO.noFrame = true; const ph = PH(x, s, P.phone2, AVO, 'R', camera.position); const sec = Math.max(0, 10 - Math.floor(x.L * 9)); ph.draw({ mode: 'count', text: '00:' + String(sec).padStart(2, '0'), p: sec / 10 }, x.t);
    N.noFrame = true; camAt(x, V(1.4, 4.6, 7.6).lerp(V(1.6, 4.4, 6.8), eio(x.u)), ph.position.clone().lerp(headP(N, -0.6), 0.45), 46); x.focus = 4.0; bokeh.uniforms.aperture.value = 0.0004; return s; });
  // "Eu sempre quis saber como era ter esse poder." — his bedroom: he sits on the bed dreaming (hand on chin)... on "poder" he punches the air, a golden burst
  at(24.30, 'semprequis', x => { const s = RM; put(x, s, N, 0.8, -0.6, -0.35); alive(N, x.t); const p = 2.18; pose15(N, 'think', gestW(x.L, 0.05, p - 0.15), x.t); pose15(N, 'fistUp', gestW(x.L, p, 9), x.t);
    N.setFace(x.L < p ? { eyes: 'happy', mouth: 'smile', look: [0.6, -0.8] } : { eyes: 'happy', mouth: 'mega', grin: 1 });     if (x.L > p) { sparks(x, s, palm(N, 'R'), { r: 1.2, size: 0.35, amt: 1, up: 2.5, speed: 0.6 }); flash(x, p, 0.05, 0.2); }
    shot(x, headP(N, -0.7), V(0.35, 0.12, 1), 8.8, 44, { push: 0.12, orb: 0.06, punch: p, pk: 0.2 }); return s; });
  // "Na segunda," — the weekday board by the school flips to SEGUNDA
  at(26.68, 'segunda', x => { const s = Z; dayAt(x, 'DOMINGO', 'SEGUNDA', eio(seg(x.L, 0.15, 0.55))); ZD.day.updateMatrixWorld(true); const p = ZD.day.getWorldPosition(V(0, 0, 0));
    put(x, s, K[3], 30, 0, 1.4); walkPath(K[3], x.L, 0, 1.2, [27, -1], [31, 0]); K[3].noFrame = true; shot(x, p, V(-1, -0.12, 0.25), 13.5, 40, { push: 0.16, orb: 0.05 }); return s; });
  // "a minha mãe esqueceu o celular em cima da mesa." — MOM, in a hurry with her bag, puts the phone down on the sideboard and walks off to the door... it stays there
  const sideTop = V(9.4, 2.64, -8.2);
  at(27.80, 'esqueceu', x => { const s = LV_; const d = 0.9; put(x, s, MAE, 9.4, -6.1, Math.PI); alive(MAE, x.t); MAE.allowObst = new Set(['aparador']); MAE.noFrame = x.L > d + 0.35;
    if (x.L < d) { pose15(MAE, 'reachDown', gestW(x.L, 0.0, d - 0.1), x.t); handTo(MAE, 'R', sideTop.clone().add(V(0, 0.32, 0.25)), sm(seg(x.L, 0.15, 0.6))); MAE.setFace({ eyes: 'normal', mouth: 'flat' }); }
    else { MAE.root.rotation.y = Math.PI - Math.PI * 0.97 * sm(seg(x.L, d, d + 0.35)); walkPath(MAE, x.L, d + 0.25, 2.4, [9.4, -6.1], [9.0, 2.6]); MAE.setFace({ eyes: 'normal', mouth: 'smile' }); }
    s.add(P.phone2); if (x.L < 0.6) { PH(x, s, P.phone2, MAE, 'R', MAE.headMesh.getWorldPosition(V(0, 0, 0))); } else { P.phone2.position.copy(sideTop).add(V(0, 0.04, 0.2)); P.phone2.rotation.set(-Math.PI / 2, 0, 0.3); } P.phone2.draw({ mode: 'lock', time: '07:58' });
    shot(x, V(9.0, 3.2, -6.4), V(-0.65, 0.22, 1), 11.0, 46, { push: 0.12, orb: -0.05 }); return s; });
  // "Eu tentei a senha." — HIM sneaking on tiptoe, looking both ways, picks up the phone
  at(30.14, 'tentei', x => { const s = LV_; put(x, s, N, 6.0, -6.4, Math.PI / 2); walkPath(N, x.L, 0, 0.3, [6.6, -6.4], [8.6, -6.5]); alive(N, x.t); { const tA = sm(seg(x.L, 0.24, 0.36)), tB = sm(seg(x.L, 0.55, 0.75)); N.root.rotation.y = Math.PI / 2 + (Math.PI * 0.42) * tA - (Math.PI * 0.42 + Math.PI / 2 - 0.25) * tB + 0.3 * Math.sin(x.t * 3) * (1 - seg(x.L, 0.15, 0.25)); }
    const pick = seg(x.L, 0.4, 0.6); if (pick < 0.5) { s.add(P.phone2); P.phone2.position.copy(sideTop).add(V(0, 0.04, 0.2)); P.phone2.rotation.set(-Math.PI / 2, 0, 0.3); handTo(N, 'R', sideTop.clone().add(V(0, 0.35, 0.3)), sm(seg(x.L, 0.3, 0.45))); } else { pose15(N, 'look', 1, x.t); PH(x, s, P.phone2, N); }
    P.phone2.draw({ mode: 'lock', time: '08:03' }); N.setFace({ eyes: 'smug', mouth: 'smirk', sweat: 0.5 }); lookTo(N, camera.position, 0.3 * (1 - pick)); N.allowObst = new Set(['aparador']);
    camAt(x, V(7.2, 4.6, 1.8).lerp(V(7.8, 4.3, 0.8), eio(x.u)), headP(N, -1.0), 46); return s; });
  // "Era a data do meu aniversário." — insert: he types 1-8-0-5... on "aniversário" cut to the calendar
  at(31.13, 'data', x => { const s = LV_; put(x, s, N, 9.0, -6.5, Math.PI * 0.85); pose15(N, 'type2', 1, x.t); N.noFrame = true; const ph = PH(x, s, P.phone2, N); const D = '1805'; const n = Math.min(4, Math.floor(seg(x.L, 0.05, 0.85) * 5));
    ph.draw({ mode: 'lock', n: n * 2, digits: D.slice(0, n).replace(/(..)(?=.)/, '$1/'), press: D[Math.max(0, n - 1)], time: '08:03' }, x.t); insertPh(x, s, ph, 1.25, { push: 0.15, side: 0.12 }); return s; });
  at(32.14, 'aniver', x => { const s = LV_; s.add(P.bday); P.bday.position.set(-8.2, 7.4, -9.45); put(x, s, N, 8.6, -6.0, Math.PI * 0.85); N.noFrame = true; flashback();
    shot(x, P.bday.position.clone(), V(0.12, -0.05, 1), 6.0, 40, { push: 0.2, orb: 0.06 }); x.focus = 6; return s; });
  // "Entrei." — the lock screen bursts green: ENTROU ✓ — his face lit by it, mega grin
  at(32.98, 'entrei', x => { const s = LV_; put(x, s, N, 8.6, -5.6, Math.PI * 0.8); alive(N, x.t); pose15(N, 'look', 1, x.t); const ph = PH(x, s, P.phone2, N); ph.draw({ mode: 'lock', n: 8, ok: seg(x.L, 0.0, 0.2), time: '08:03' }, x.t);
    N.setFace({ eyes: 'happy', mouth: 'mega', grin: 0.3 + 0.7 * seg(x.L, 0.05, 0.4) }); sparks(x, s, ph.position, { r: 0.8, size: 0.25, col: '#8affb0', amt: 1, up: 1.4 });
    shot(x, headP(N, -0.4), dirOf(N, 0.35, 0.05), 5.4, 40, { push: 0.18, punch: 0.05, pk: 0.15 }); return s; });
  // "Na terça, eu digitei o comando" — in front of the school (board: TERÇA), HE types with a mischievous face
  at(33.55, 'terca', x => { const s = Z; dayAt(x, 'SEGUNDA', 'TERÇA', eio(seg(x.L, 0.05, 0.4))); put(x, s, N, 31.5, -1.2, -Math.PI / 2 - 0.3); alive(N, x.t); pose15(N, 'type2', gestW(x.L, 0.3, 9), x.t); const ph = PH(x, s, P.phone2, N); ph.draw({ mode: 'type', text: typed(x, 'férias', 0.9, 1.6), day: 'TERÇA' }, x.t);
    N.setFace({ eyes: 'smug', mouth: 'grin' }); put(x, s, K[1], 34.5, 6, Math.PI); walkPath(K[1], x.L, 0, 1.7, [34, 9], [36.5, 4]); K[1].noFrame = true;
    shot(x, headP(N, -0.9), V(-1, 0.15, 0.7), 9.6, 44, { push: 0.12, orb: 0.05 }); return s; });
  // "férias." — insert /férias ENTER
  at(35.27, 'ferias', x => { const s = Z; put(x, s, N, 31.5, -1.2, -Math.PI / 2 - 0.3); pose15(N, 'type2', 1, x.t); N.noFrame = true; const ph = PH(x, s, P.phone2, N); ph.draw({ mode: 'type', text: 'férias', day: 'TERÇA', enter: x.L < 0.04 ? 0 : 1 - seg(x.L, 0.25, 0.45), ok: seg(x.L, 0.3, 0.5), noCur: true }, x.t);
    insertPh(x, s, ph, 1.2, { push: 0.25, side: -0.12, punch: 0.04, pk: 0.18 }); return s; });
  // "A escola sumiu do mapa." — the whole school shrinks down into the ground in a whirl of golden sparkles; HE (foreground) jaw drops
  at(36.08, 'sumiu', x => { const s = Z; const k = eio(seg(x.L, 0.45, 1.45)); ZD.setSchool(1 - k); sparks(x, s, V(54, 4, -6), { r: 16, size: 1.2, amt: Math.sin(Math.PI * k), up: 22, speed: 0.5 }); puff(x, s, V(50, 0.5, -6), k, 7, { col: '#e8d8b8', amt: 0.8 });
    put(x, s, N, 30.0, -2.4, -Math.PI / 2 + 0.75); alive(N, x.t); lookTo(N, V(52, 8, -6), 1); N.setFace(k > 0.2 ? { eyes: 'shock', mouth: 'o' } : { eyes: 'smug', mouth: 'grin' }); startle(N, x.L, 0.5, 0.5);
    camPath(x, V(21.0, 5.0, 6.0), V(20.5, 5.8, 7.2), V(38, 5.5, -4.5), V(39, 5.5, -5), 52); x.focus = 12; return s; });
  // "Os professores ficaram parados num terreno vazio," — the two teachers on the empty dirt lot, frozen mid-lesson, looking around
  const T1 = V(54.5, 0, -7.6), T2 = V(55.0, 0, -3.2);
  at(37.94, 'professores', x => { const s = Z; ZD.setSchool(0); for (const [c, p, ry, ph] of [[P1, T1, -Math.PI / 2 + 0.3, 0], [P2, T2, -Math.PI / 2 - 0.3, 1]]) { put(x, s, c, p.x, p.z, ry); c.allowObst = new Set(['escola', 'portao', 'corredor', 'armários']); alive(c, x.t, 1, ph); lookTo(c, V(p.x + 4 * Math.sin(x.t * 0.9 + ph * 2), 6, p.z + 6 * Math.cos(x.t * 0.7 + ph)), 0.6); c.setFace({ eyes: 'wide', mouth: 'o', sweat: 0.5 }); }
    pose15(P2, 'chalkUp2', 1, x.t); s.add(P.chalks[0]); carry(P.chalks[0], P2, 'R', V(0, 0.1, 0.15)); P.chalks[0].rotation.set(0.6, 0, 0); pose15(P1, 'shrug', gestW(x.L, 0.8, 9), x.t);
    shot(x, headP(P1, -1.0).lerp(headP(P2, -1.0), 0.45), V(-1, 0.16, 0.12), 17, 44, { push: 0.12, orb: 0.05 }); return s; });
  // "segurando o giz." — close: the teacher's hand still raised with the chalk, writing on air... a little chalk dust
  at(40.56, 'giz', x => { const s = Z; ZD.setSchool(0); put(x, s, P2, T2.x, T2.z, -Math.PI / 2 - 0.3); P2.allowObst = new Set(['escola', 'portao', 'corredor', 'armários']); alive(P2, x.t, 0.5); pose15(P2, 'chalkUp', 1, x.t); P2.armR.wrist.rotation.z += 0.25 * Math.sin(x.t * 5); P2.setFace({ eyes: 'tired', mouth: 'flat' });
    s.add(P.chalks[0]); carry(P.chalks[0], P2, 'R', V(0, 0.1, 0.15)); P.chalks[0].rotation.set(0.6, 0, 0); puff(x, s, P.chalks[0].position.clone(), (x.L * 0.9) % 1, 0.25, { col: '#ffffff', amt: 0.5 }); P2.noFrame = true;
    shot(x, palm(P2, 'R').lerp(headP(P2), 0.5), dirOf(P2, -0.45, 0.02), 6.2, 40, { push: 0.18, orb: 0.05 }); return s; });
  // "Na quarta, digitei o comando" — HIM sitting on the square bench, legs swinging, typing (phone header QUARTA)
  at(41.63, 'quarta', x => { const s = Z; put(x, s, N, -26.4, -2, Math.PI / 2); sit15(N, SC.seat); N.allowObst = new Set(['banco']); N.legR.knee.rotation.x += 0.2 * Math.sin(x.t * 5); N.legL.knee.rotation.x += 0.2 * Math.sin(x.t * 5 + 2); pose15(N, 'type2', 1, x.t); const ph = PH(x, s, P.phone2, N); ph.draw({ mode: 'type', text: typed(x, 'pizza', 0.85, 1.5), day: 'QUARTA' }, x.t);
    N.setFace({ eyes: 'happy', mouth: 'grin' }); shot(x, headP(N, -0.8), V(1, 0.1, 0.35), 8.4, 44, { push: 0.13, orb: 0.05 }); return s; });
  // "pizza." — insert /pizza ENTER
  at(43.26, 'pizza', x => { const s = Z; put(x, s, N, -26.4, -2, Math.PI / 2); sit15(N, SC.seat); N.allowObst = new Set(['banco']); pose15(N, 'type2', 1, x.t); N.noFrame = true; const ph = PH(x, s, P.phone2, N); ph.draw({ mode: 'type', text: 'pizza', day: 'QUARTA', enter: x.L < 0.04 ? 0 : 1 - seg(x.L, 0.25, 0.45), ok: seg(x.L, 0.3, 0.5), noCur: true }, x.t);
    insertPh(x, s, ph, 1.2, { push: 0.25, side: 0.12, punch: 0.04, pk: 0.18 }); return s; });
  // "Choveu pizza" — low angle: pizzas raining down on the square, kids looking up, arms raised, cheering
  const RAIN0 = 43.35; const rainOn = (x, s, o = {}) => { const r = P.rain; s.add(r); r.box = o.box || [-34, 34, -26, 24]; r.H = o.H ?? 46; r.set(x.t - RAIN0, o); };
  at(44.03, 'choveu', x => { const s = Z; rainOn(x, s); [[K[0], -3.0, -2.5, 0.3], [K[4], 1.8, -3.8, -0.2], [K[5], -0.6, -7.5, 0.1]].forEach(([c, px, pz, ry], i) => { put(x, s, c, px, pz, ry); alive(c, x.t, 1, i); pose15(c, 'armsUp', gestW(x.L, 0.15 + i * 0.12, 9), x.t); c.root.position.y += 0.35 * Math.max(0, Math.sin(x.t * 7 + i)); c.noFrame = i > 0; });
    camAt(x, V(-0.4, 1.6, 7.5).lerp(V(-0.2, 1.3, 6.2), eio(x.u)), V(-0.6, 7.5, -4), 56); x.focus = 9; return s; });
  // "na cidade inteira." — aerial: the whole town covered in falling pizzas
  at(44.97, 'cidade', x => { x.noBg = true; const s = Z; rainOn(x, s, { box: [-70, 70, -60, 60], rate: 4, scale: 1.8 }); camPath(x, V(-30, 55, 60), V(-26, 62, 66), V(0, 0, -6), V(0, 0, -8), 50); return s; });
  // "O prefeito abriu a janela" — the city hall window: the blue shutters swing OPEN, the mayor leans out
  const RAINH = { box: [-24, 24, 2.5, 26], H: 30 };
  at(46.22, 'prefeito', x => { const s = HL; rainOn(x, s, { ...RAINH, rate: 12 }); HL.userData.shutters.set(0.4 + 0.6 * eio(seg(x.L, 0.05, 0.6))); put(x, s, MAYOR, 0, -1.8, 0); alive(MAYOR, x.t); MAYOR.root.position.z = -1.8 + 0.6 * sm(seg(x.L, 0.8, 1.4)); MAYOR.setFace({ eyes: 'normal', mouth: 'flat' }); pose15(MAYOR, 'openWin', gestW(x.L, 0.0, 0.7), x.t);
    MAYOR.allowObst = new Set(['mesa', 'fachada']); shot(x, V(0, 6.2, -1), V(0.15, 0.02, 1), 15, 44, { push: 0.14, orb: 0.04 }); return s; });
  // "de boca aberta," — close: the mayor, jaw dropping wide, staring at the pizza rain
  at(47.64, 'boca', x => { const s = HL; rainOn(x, s, { ...RAINH, rate: 12 }); HL.userData.shutters.set(1); put(x, s, MAYOR, 0, -1.2, 0); alive(MAYOR, x.t); lookTo(MAYOR, V(0, 14, 10), 0.6); MAYOR.setFace({ eyes: 'shock', mouth: x.L > 0.05 ? 'scream' : 'o' }); MAYOR.allowObst = new Set(['mesa']);
    shot(x, headP(MAYOR, -0.1), V(-0.25, -0.12, 1), 6.4, 40, { push: 0.15, orb: 0.05, punch: 0.05, pk: 0.2 }); return s; });
  // "e uma de calabresa caiu direto lá dentro." — a calabresa slice spins down in a parabola... right into his open mouth; he chomps, eyes happy
  at(48.62, 'calabresa', x => { const s = HL; rainOn(x, s, { ...RAINH, rate: 12 }); HL.userData.shutters.set(1); put(x, s, MAYOR, 0, -1.2, 0); alive(MAYOR, x.t); lookTo(MAYOR, V(0, 14, 10), 0.6 * (1 - sm(seg(x.L, 0.9, 1.2)))); MAYOR.allowObst = new Set(['mesa']); const m = mouthP(MAYOR);
    const hit = 1.05; const k = cl(x.L / hit); const end = m.clone().add(V(0, -0.02, 0.62)); const st = V(1.6, 15, 5); const cal = P.cal; s.add(cal); cal.scale.setScalar(0.85);
    if (x.L < hit) { cal.position.set(mix(st.x, end.x, k), mix(st.y, end.y, k * k), mix(st.z, end.z, Math.sqrt(k))); cal.rotation.set(3.0 * (1 - k), 6 * (1 - k), 2 * (1 - k)); } else { cal.position.copy(end); cal.rotation.set(0, 0, 0); MAYOR.head.rotation.x += 0.04 * Math.sin((x.L - hit) * 14); }
    MAYOR.setFace(x.L < hit ? { eyes: 'shock', mouth: 'scream' } : { eyes: 'happy', mouth: 'o', blush: 0.6 }); if (x.L > hit) sparks(x, s, end, { r: 0.6, size: 0.2, amt: Math.max(0, 1 - (x.L - hit)), up: 1 });
    shot(x, headP(MAYOR, 0.2).lerp(V(0.8, 10, 2), 0.25 * (1 - sm(seg(x.L, 0.2, 1.0)))), V(-0.3, -0.05, 1), 7.8, 42, { push: 0.15, orb: 0.04 }); return s; });
  // "Na quinta, a cidade começou a travar." — board flips QUINTA; people walking... on "travar" they stutter and freeze, the image glitches
  const TRAV = 52.95;
  at(51.16, 'quinta', x => { const s = Z; dayAt(x, 'QUARTA', 'QUINTA', eio(seg(x.L, 0.05, 0.4))); const fr = x.t > TRAV ? 1 : 0; const Lq = fr ? (TRAV - x.shotT) + 0.15 * (Math.floor(x.t * 8) % 2) : x.L;
    [[A[0], [34.5, 9], [37.5, 2.5]], [K[2], [36, -4], [36.5, 2]], [A[3], [40, -9], [41.5, -4]]].forEach(([c, a, b], i) => { put(x, s, c, a[0], a[1], 0); walkPath(c, Lq, 0, 2.6, a, b); c.noFrame = true; if (fr) c.setFace({ eyes: 'wide', mouth: 'flat' }); });
    grade.glitch.value = fr * (0.5 + 0.5 * Math.sin(x.t * 30)); grade.gt.value = x.t; ZD.day.updateMatrixWorld(true); const p = ZD.day.getWorldPosition(V(0, 0, 0)).add(V(0, -2.4, 0));
    shot(x, p, V(-1, 0.02, -0.35), 16.5, 44, { push: 0.12, orb: 0.04 }); return s; });
  // "Os carros ficaram parados no ar." — the road: cars that were driving lift off and hang frozen in the air, tilted
  at(53.54, 'carros', x => { const s = Z; const k = eo(seg(x.L, 0.05, 0.6)); ZD.setCars(k, 3 * cl(x.L / 0.5), x.shotT + (x.L < 0.6 ? x.L : 0.6)); for (const [c, px, ry] of [[K[4], 4.5, 0.25], [A[1], -5, -0.2]]) { put(x, s, c, px, 23.5, ry); c.setFace({ eyes: 'shock', mouth: 'o' }); lookTo(c, V(px, 5, 31), 0.6); c.noFrame = true; } grade.glitch.value = 0.25 + 0.25 * (Math.floor(x.t * 10) % 3 === 0 ? 1 : 0); grade.gt.value = x.t;
    shot(x, V(2, 3.6, 31), V(0.3, 0.1, -1), 25, 48, { push: 0.12, orb: 0.04 }); return s; });
  // "O bairro inteiro dava lag." — aerial: the neighbourhood stutters (rubber-banding people, half-fallen pizzas hanging), glitch bands
  at(55.40, 'lag', x => { x.noBg = true; const s = Z; const Lg = lag(x.L, 1); ZD.setCars(1, 3, 1); rainOn(x, s, {}); P.rain.set(0.55 + 0.1 * Math.floor(x.t * 5 % 2)); grade.glitch.value = 0.7; grade.gt.value = Math.floor(x.t * 6);
    [[A[1], [-8, -6], [-2, -2]], [K[0], [6, -4], [0, 2]], [A[2], [2, -12], [8, -10]], [K[5], [-4, 6], [3, 8]]].forEach(([c, a, b], i) => { put(x, s, c, a[0], a[1], 0); walkPath(c, cl(Lg + i * 0.2, 0, 1.8), 0, 1.8, a, b); c.noFrame = true; });
    const k = Math.floor(x.u * 4) / 4; camAt(x, V(20, 26, 30).lerp(V(17, 24, 27), k), V(0, 0, 0), 48); return s; });
  // "Na sexta," — his room at night: the phone (lock screen SEXTA) glitching on the bed
  at(57.24, 'sexta', x => { const s = RM; const ph = P.phone2; s.add(ph); ph.position.set(KR.bed.x + 0.6, BED.top + 0.68, KR.bed.z + 1.8); ph.rotation.set(-Math.PI / 2 + 0.15, 0, 0.4); ph.draw({ mode: 'lock', day: 'SEXTA', time: '22:14' }); grade.glitch.value = (Math.floor(x.t * 7) % 3 === 0) ? 0.6 : 0.1; grade.gt.value = x.t;
    camAt(x, ph.position.clone().add(V(0.35, 1.4, 0.7)).lerp(ph.position.clone().add(V(0.25, 1.15, 0.55)), eio(x.u)), ph.position, 42); x.focus = 1.4; return s; });
  // "eu fiquei com medo de ter quebrado o mundo." — HIM, scared, backing against the wall, the window behind him glitching
  at(58.25, 'medo', x => { const s = RM; put(x, s, N, -6.6, 2.2, 0.6); alive(N, x.t); walkPath(N, x.L, 0, 0.6, [-5.4, 3.0], [-6.6, 2.2]); N.root.rotation.y = 0.6; pose15(N, 'scared', gestW(x.L, 0.2, 9), x.t); N.setFace({ eyes: 'circle', mouth: 'grimace', sweat: 1 });
    grade.glitch.value = (Math.floor(x.t * 6) % 4 === 0) ? 0.45 : 0.05; grade.gt.value = x.t; cool(0.6);
    shot(x, headP(N, -0.6), V(0.42, 0.1, 1), 8.4, 44, { push: 0.13, orb: 0.06, punch: 1.0, pk: 0.16 }); return s; });
  // "Abri a lista de comandos que a minha mãe mais usou," — insert: MAIS USADOS (rows still hidden behind a blur of loading)
  const LIST = [['PROTEGER', 'usado 4.821 vezes', '#3ad8ff', '+', 1], ['ESPERAR ACORDADA', 'usado 2.190 vezes', '#b88aff', 'z', 1], ['TRABALHAR DOBRADO', 'usado 1.766 vezes', '#ffc83a', '$', 1], ['FINGIR QUE TÁ TUDO BEM', 'usado 3.402 vezes', '#ff7aa8', ':)', 1]];
  at(60.42, 'lista', x => { const s = RM; put(x, s, N, -3.0, 1.0, 0.25); alive(N, x.t); pose15(N, 'look', 1, x.t); N.noFrame = true; const ph = PH(x, s, P.phone2, N); ph.draw({ mode: 'list', rows: LIST, reveal: 4.2 * seg(x.L, 0.6, 2.4), time: '22:16' }, x.t);
    insertPh(x, s, ph, 1.3, { push: 0.14, side: 0.14 }); return s; });
  // "pra ver se tinha algum pra consertar." — HIM scrolling hopefully, thumb flicking, hand on chin
  at(63.07, 'consertar', x => { const s = RM; put(x, s, N, -3.0, 1.0, 0.25); alive(N, x.t); pose15(N, 'look', 1, x.t); pose15(N, 'think', 0.0, x.t); N.armR.wrist.rotation.x += 0.2 * Math.max(0, Math.sin(x.t * 10)); const ph = PH(x, s, P.phone2, N); ph.draw({ mode: 'list', rows: LIST, scroll: 120 * x.L, time: '22:16' }, x.t);
    N.setFace({ eyes: 'normal', mouth: 'flat', brow: 0.4, look: [0.2, -1] }); shot(x, headP(N, -0.5), V(0.3, 0.1, 1), 7.0, 42, { push: 0.13, orb: 0.06 }); return s; });
  // "E fiquei parado." — close: he freezes, eyes wide, the phone light on his face; slow push
  at(64.63, 'parado', x => { const s = RM; put(x, s, N, -3.0, 1.0, 0.25); pose15(N, 'look', 1, x.t); PH(x, s, P.phone2, N).draw({ mode: 'list', rows: LIST, time: '22:16' }, x.t); N.setFace({ eyes: 'shock', mouth: 'smallo' }); N.head.rotation.x -= 0.1 * sm(seg(x.L, 0.1, 0.5));
    shot(x, headP(N, 0.1), V(-0.2, 0.0, 1), 4.8, 38, { push: 0.2, orb: 0.03 }); return s; });
  // "A lista inteira era sobre mim." — insert: every row has HIS top hat icon as the target; the screen scrolls on and on
  at(65.63, 'sobremim', x => { const s = RM; put(x, s, N, -3.0, 1.0, 0.25); pose15(N, 'look', 1, x.t); N.noFrame = true; const ph = PH(x, s, P.phone2, N); ph.draw({ mode: 'list', rows: LIST, hl: Math.min(3, Math.floor(seg(x.L, 1.3, 2.0) * 4)), time: '22:17' }, x.t);
    insertPh(x, s, ph, 1.15, { push: 0.22, side: -0.1, punch: 1.42, pk: 0.15 }); return s; });
  // "Proteger." — flashback (warm): rain in the square, MOM holds the umbrella over HIM and gets wet herself
  at(67.78, 'proteger', x => { x.noBg = true; const s = Z; flashback(); put(x, s, MAE, -2.1, -2.0, 0.3); put(x, s, N, 2.1, -1.6, -0.25); alive(MAE, x.t); alive(N, x.t, 1, 2); pose15(MAE, 'umbL', 1, x.t); const u = P.umb; s.add(u); u.position.copy(palm(MAE, 'L')).add(V(0, -0.35, 0)); u.rotation.z = -0.3; u.scale.setScalar(1.05);
    MAE.setFace({ eyes: 'happy', mouth: 'smile', drops: 1 }); lookTo(MAE, headP(N), 0.5); N.setFace({ eyes: 'happy', mouth: 'smile' }); rain(x, s, V(0, 0, -2), 9, 15, 0.9);
    shot(x, headP(MAE, 0.4).lerp(headP(N, 0.4), 0.5), V(0.12, 0.02, 1), 14.5, 44, { push: 0.14, orb: 0.05 }); return s; });
  // "Esperar acordada." — living room at night: MOM on the sofa, awake, yawning, eyes on the door (the clock behind)
  at(68.53, 'esperar', x => { const s = LV_; LD.setNight(1); sitSofa(x, s, MAE, 1.6); breathe(MAE, x.t); lookTo(MAE, V(13, 4, 4), 0.8); MAE.setFace({ eyes: 'tired', mouth: x.L > 0.5 ? 'o' : 'flat' }); MAE.head.rotation.x -= 0.15 * sm(seg(x.L, 0.5, 0.9));
    shot(x, headP(MAE, -0.6), V(-0.35, 0.12, 1), 8.0, 44, { push: 0.13, orb: 0.05 }); return s; });
  // "Trabalhar dobrado." — kitchen at night: MOM writing fast between tall stacks of papers
  at(69.80, 'trabalhar', x => { const s = KT; sitAt(x, s, MAE, seat); pose15(MAE, 'write', 1, x.t); MAE.armR.wrist.rotation.z += 0.35 * Math.sin(x.t * 18); MAE.armR.elbow.rotation.x += 0.08 * Math.sin(x.t * 9); MAE.setFace({ eyes: 'tired', mouth: 'flat', sweat: 1 });
    s.add(P.papers); P.papers.position.set(1.9, SC.table + 0.02, AK.plateSpot.z + 0.3); for (const pl of KT.userData.plates) pl.visible = false; P.papers.children.forEach((g, i) => { g.scale.y = 1 + 0.3 * eo(seg(x.L, 0.1 + i * 0.15, 0.6 + i * 0.15)); });
    shot(x, headP(MAE, -0.6), V(-0.3, 0.2, 1), 9.5, 44, { push: 0.14, orb: 0.06 }); return s; });
  // "Fingir que tá tudo bem." — close: exhausted... she notices someone and puts on a BIG smile, thumbs on the chest
  at(70.92, 'fingir', x => { const s = KT; sitAt(x, s, MAE, seat); const sw = 0.55; MAE.setFace(x.L < sw ? { eyes: 'sad', mouth: 'frown' } : { eyes: 'happy', mouth: 'grin', sweat: 0.6 }); lookTo(MAE, camera.position, sm(seg(x.L, sw - 0.1, sw + 0.2))); pose15(MAE, 'chest', gestW(x.L, sw, 9), x.t);
    s.add(P.papers); P.papers.position.set(0, SC.table + 0.02, AK.plateSpot.z + 0.3); for (const pl of KT.userData.plates) pl.visible = false;
    shot(x, headP(MAE, -0.2), V(-0.2, 0.06, 1), 5.4, 40, { push: 0.15, orb: 0.05, punch: sw, pk: 0.14 }); return s; });
  // "Ela teve o poder de admin a vida toda." — MOM on the sofa (day), the ADMIN badge glowing over her, phone in hand... she's been the admin forever
  at(72.39, 'poderadmin', x => { const s = LV_; put(x, s, MAE, 2.5, 1.0, -0.35); alive(MAE, x.t); pose15(MAE, 'look', 1, x.t); PH(x, s, P.phone2, MAE).draw({ mode: 'home' }); BADGE(x, s, MAE, 1, { sc: 1.1 }); MAE.setFace({ eyes: 'normal', mouth: 'smile' }); bloom.strength = 0.35;
    sparks(x, s, headP(MAE, 2.0), { r: 0.9, size: 0.22, amt: 0.6, up: 1 }); shot(x, headP(MAE, 0.2), V(0.35, 0.05, 1), 8.4, 42, { push: 0.14, orb: 0.06 }); return s; });
  // "E nunca usou um comando sequer nela mesma." — insert: search "MÃE" -> 0 COMANDOS (red) on "sequer"
  at(74.80, 'nunca', x => { const s = RM; put(x, s, N, -3.0, 1.0, 0.25); pose15(N, 'type2', 1, x.t); N.noFrame = true; const ph = PH(x, s, P.phone2, N); const z = 1.55; ph.draw(x.L < z ? { mode: 'search', text: typed(x, 'MÃE', 0.2, 0.9) } : { mode: 'none', text: 'MÃE', noCur: true }, x.t);
    insertPh(x, s, ph, 1.25, { push: 0.16, side: 0.12, punch: z, pk: 0.15 }); return s; });
  // "Eu procurei um que fosse pra ela." — HIM pacing in his room, scrolling fast, biting his lip
  at(77.76, 'procurei', x => { const s = RM; put(x, s, N, -4, 3.2, 0); walkPath(N, x.L, 0, 1.6, [-5.0, 3.6], [-1.0, 2.0]); alive(N, x.t); pose15(N, 'look', 1, x.t); PH(x, s, P.phone2, N).draw({ mode: 'search', text: 'descans', noCur: false }, x.t); N.setFace({ eyes: 'normal', mouth: 'wavy', brow: 0.7, sweat: 0.6 });
    shot(x, headP(N, -0.7), V(0.15, 0.1, 1), 8.6, 44, { push: 0.12, orb: 0.05 }); return s; });
  // "Não tinha." — insert NENHUM RESULTADO
  at(79.40, 'naotinha', x => { const s = RM; put(x, s, N, -1.0, 2.0, 0.6); pose15(N, 'look', 1, x.t); N.noFrame = true; const ph = PH(x, s, P.phone2, N); ph.draw({ mode: 'none', text: 'pra mãe', big: 'NADA', small: 'NENHUM RESULTADO', noCur: true }, x.t); insertPh(x, s, ph, 1.2, { push: 0.25, side: -0.12 }); return s; });
  // "O comando descansar nem existia." — insert: /descansar ENTER -> COMANDO NÃO EXISTE (red) on "existia"
  at(80.04, 'naoexiste', x => { const s = RM; put(x, s, N, -1.0, 2.0, 0.6); pose15(N, 'type2', 1, x.t); N.noFrame = true; const ph = PH(x, s, P.phone2, N); const e = 1.5; ph.draw({ mode: 'type', text: typed(x, 'descansar', 0.1, 0.95), enter: x.L < 1.25 ? 0 : 1 - seg(x.L, 1.4, 1.55), err: x.L > e, noCur: x.L > 1.0 }, x.t);
    insertPh(x, s, ph, 1.25, { push: 0.18, side: 0.12, punch: e, pk: 0.18 }); return s; });
  // "Então eu lembrei das coisas que eu sempre vi e nunca reparei." — from above: HIM lying on his bed, phone on his chest, staring at the ceiling... sits up on "reparei"
  at(82.18, 'lembrei', x => { const s = RM; put(x, s, N, KR.bed.x, KR.bed.z + BED.L / 2 - 1.0, 0); N.root.rotation.x = -Math.PI / 2; N.root.position.y = BED.top + 0.45; const r = sm(seg(x.L, 2.85, 3.25)); N.head.rotation.x -= 0.45 * r;
    N.allowObst = new Set(['colchao', 'cama', 'pe-cama']); alive(N, x.t, 0.5); N.setFace(x.L < 2.85 ? { eyes: 'sad', mouth: 'flat', look: [0, 1] } : { eyes: 'wide', mouth: 'o' }); N.armR.piv.rotation.x = -0.5; N.armR.elbow.rotation.x = -1.4;
    camPath(x, V(KR.bed.x + 0.6, 10.4, KR.bed.z + 0.4), V(KR.bed.x + 0.4, 9.4, KR.bed.z - 0.2), V(KR.bed.x, 3, KR.bed.z - 1.4), V(KR.bed.x, 3, KR.bed.z - 1.0), 46, { punch: 2.85 }); x.focus = 6.5; return s; });
  // "Ela dorme sentada no sofá, com o celular na mão." — MOM asleep sitting up on the sofa, head tilted, the phone still lit in her hand, soft Zzz
  at(85.71, 'dorme', x => { const s = LV_; LD.setNight(1); momAsleepSit(x, s); const ph = P.phone2; s.add(ph); ph.position.copy(palm(MAE, 'R')).add(V(0.05, 0.22, 0.1)); ph.rotation.set(-1.2, 0, 0.2); ph.draw({ mode: 'home' }); Zzz(x, s, headP(MAE, 1.2).add(V(0.6, 0, 0)), 0.8);
    shot(x, headP(MAE, -0.9), V(0.3, 0.15, 1), 9.0, 44, { push: 0.12, orb: 0.05 }); return s; });
  // "Janta depois de mim, o que sobrou." — the kitchen at night: MOM alone eating the leftovers from a tiny plate
  at(88.44, 'janta', x => { const s = KT; sitAt(x, s, MAE, seat); pose15(MAE, 'eat', 1, x.t); MAE.armR.elbow.rotation.x += 0.35 * Math.max(0, Math.sin(x.t * 2.4)); MAE.setFace({ eyes: 'tired', mouth: 'flat' }); const pl = KT.userData.plates[0]; for (const f of pl.children.slice(2)) f.scale.setScalar(0.3);
    KT.userData.plates[1].visible = false; s.add(P.fork); carry(P.fork, MAE, 'R', V(0, 0.15, 0.25)); P.fork.rotation.set(0.8, 0, 0);
    shot(x, headP(MAE, -0.8), V(-0.4, 0.25, 1), 10, 44, { push: 0.12, orb: -0.05 }); return s; });
  // "E sempre diz que não tá cansada." — close: she shakes her head with a smile ("not tired")... and the yawn escapes
  at(90.45, 'diz', x => { const s = KT; sitAt(x, s, MAE, seat); const y = 1.45; MAE.head.rotation.y += 0.25 * Math.sin(x.t * 9) * (x.L < y ? 1 : 0); talk(MAE, x.t, x.L < y ? 1 : 0); MAE.setFace(x.L < y ? { eyes: 'happy', mouth: 'smile' } : { eyes: 'closed', mouth: 'o' }); pose15(MAE, 'yawn', gestW(x.L, y, 9), x.t, { face: false });
    lookTo(MAE, camera.position, 0.6); shot(x, headP(MAE, -0.2), V(0.25, 0.08, 1), 5.6, 40, { push: 0.14, orb: 0.05 }); return s; });
  // "Eu desfiz a pizza," — the square: all the pizzas fly back UP into the sky; HE in front, finger on the phone
  at(92.49, 'desfiz', x => { const s = Z; rainOn(x, s, { up: eio(seg(x.L, 0.3, 1.5)) }); P.rain.set(6, { up: eio(seg(x.L, 0.3, 1.5)) }); put(x, s, N, 1.0, 0, -0.1); alive(N, x.t); pose15(N, 'raisePh', gestW(x.L, 0.15, 9), x.t); PH(x, s, P.phone2, N, 'R', V(0, 30, -10)).draw({ mode: 'home' }); N.setFace({ eyes: 'normal', mouth: 'flat', brow: 0.6 }); lookTo(N, V(0, 20, -10), 0.5);
    shot(x, headP(N, -0.5), V(0.2, -0.25, 1), 9.0, 50, { push: 0.12, orb: 0.05 }); return s; });
  // "as férias, tudo." — the school grows back out of the ground; the teachers cheer
  at(94.06, 'feriasvolta', x => { const s = Z; const k = eio(seg(x.L, 0.0, 0.85)); ZD.setSchool(k); sparks(x, s, V(54, 5, -6), { r: 14, size: 1.0, amt: Math.sin(Math.PI * k) * 0.8, up: 20 });
    for (const [c, p, ry, i] of [[P1, V(36, 0, -12.5), -Math.PI / 2 - 0.2, 0], [P2, V(35.5, 0, -2.0), -Math.PI / 2 + 0.2, 1]]) { put(x, s, c, p.x, p.z, ry); alive(c, x.t, 1, i); pose15(c, 'cheer', gestW(x.L, 0.7 + i * 0.1, 9), x.t); c.setFace(x.L > 0.7 ? { eyes: 'happy', mouth: 'laugh' } : { eyes: 'wide', mouth: 'o' }); lookTo(c, V(50, 8, -6), x.L < 0.7 ? 0.8 : 0); c.noFrame = true; }
    camPath(x, V(21, 7, 6), V(23.5, 6, 5), V(48, 8, -6), V(48, 7, -6), 50); x.focus = 20; return s; });
  // "A cidade voltou ao normal." — the square in the sun: people walking, cars driving along the road again
  at(95.22, 'normal', x => { x.noBg = true; const s = Z; ZD.setCars(0, -6 + 10 * x.u, x.t); [[A[0], [-8, -6], [-2, -10]], [K[1], [6, -2], [1, 2]], [A[3], [3, 8], [9, 6]], [K[3], [-4, 6], [-9, 9]]].forEach(([c, a, b], i) => { put(x, s, c, a[0], a[1], 0); walkPath(c, x.L, 0, 1.6, a, b); c.noFrame = true; });
    camPath(x, V(-16, 15, 36), V(-12, 13, 33), V(0, 2, -4), V(0, 2, -6), 48); return s; });
  // "E aí eu criei um comando novo." — his room: HIM determined, typing, golden light from the screen on his face
  at(96.81, 'criei', x => { const s = RM; put(x, s, N, -3.0, 1.0, 0.25); alive(N, x.t); pose15(N, 'type2', 1, x.t); const ph = PH(x, s, P.phone2, N); ph.draw({ mode: 'create', text: typed(x, 'descan', 1.2, 2.3), title: 'NOVO COMANDO' }, x.t); N.setFace({ eyes: 'normal', mouth: 'smile', brow: 0.6 });
    sparks(x, s, ph.position, { r: 0.6, size: 0.18, amt: 0.7, up: 0.9 }); shot(x, headP(N, -0.5), V(-0.25, 0.08, 1), 6.8, 42, { push: 0.15, orb: 0.06 }); return s; });
  // "Descansar." — insert: DESCANSAR in gold, CRIADO ✓
  at(99.16, 'descansar2', x => { const s = RM; put(x, s, N, -3.0, 1.0, 0.25); pose15(N, 'type2', 1, x.t); N.noFrame = true; const ph = PH(x, s, P.phone2, N); ph.draw({ mode: 'create', text: 'descansar', ok: seg(x.L, 0.15, 0.4), okTxt: 'CRIADO', noCur: true }, x.t); bloom.strength = 0.45;
    sparks(x, s, ph.position, { r: 0.7, size: 0.2, amt: 1, up: 1.0 }); insertPh(x, s, ph, 1.2, { push: 0.25, side: 0.1, punch: 0.1, pk: 0.15 }); return s; });
  // "Digitei o nome dela e apertei enter." — insert: ALVO: MÃE typed... the ENTER press on "enter"
  at(99.82, 'nome', x => { const s = RM; put(x, s, N, -3.0, 1.0, 0.25); pose15(N, 'type2', 1, x.t); N.noFrame = true; const ph = PH(x, s, P.phone2, N); const en = 1.7; ph.draw({ mode: 'final', text: 'descansar', target: typed(x, 'MÃE', 0.4, 0.9), enter: x.L < en - 0.05 ? 0 : 1 - seg(x.L, en + 0.15, en + 0.3), noCur: true }, x.t);
    flash(x, en, 0.05, 0.2); insertPh(x, s, ph, 1.3, { push: 0.18, side: -0.12, punch: en, pk: 0.18 }); return s; });
  // "Lá da sala," — HE freezes and turns his head toward the door, listening
  at(101.95, 'sala', x => { const s = RM; put(x, s, N, -3.0, 1.0, 0.25); alive(N, x.t); pose15(N, 'look', 1 - sm(seg(x.L, 0.1, 0.5)), x.t); PH(x, s, P.phone2, N).draw({ mode: 'final', text: 'descansar', target: 'MÃE', ok: 1, okTxt: 'ENVIADO', noCur: true }, x.t); lookTo(N, V(13, 4, 4), sm(seg(x.L, 0.15, 0.6))); N.setFace({ eyes: 'wide', mouth: 'smallo' });
    shot(x, headP(N, -0.4), V(1, 0.05, 0.5), 6.2, 42, { push: 0.14, orb: 0.05 }); return s; });
  // "ouvi o celular dela cair no tapete." — the living room at night: MOM lying on the sofa, the phone slips from her hanging hand and falls onto the rug, bouncing
  const CF = 103.84;
  at(102.84, 'cair', x => { const s = LV_; LD.setNight(1); put(x, s, MAE, 0, 0, 0); lie(MAE, { hang: 1 }); breathe(MAE, x.t, 0.22); const ph = P.phone2; s.add(ph); MAE.root.updateMatrixWorld(true); const hp = palm(MAE, 'R'); const tf = CF - x.shotT; const g0 = hp.clone().add(V(0, -0.25, 0.05)); const fl = SOFA.z + 1.6 + 0.4;
    if (x.L < tf - 0.32) { ph.position.copy(g0); ph.rotation.set(0, 0, 0.1); } else { const u = x.L - (tf - 0.32); const y = g0.y - 0.5 * 20 * u * u; if (y > 0.11) { ph.position.set(g0.x, y, mix(g0.z, fl, cl(u / 0.32))); ph.rotation.set(-u * 4, 0, 0.1); } else { const v = u - 0.32; const b = Math.max(0, Math.sin(cl(v / 0.25) * Math.PI)) * 0.25 * (v < 0.25 ? 1 : 0); ph.position.set(g0.x, 0.11 + b, fl); ph.rotation.set(-Math.PI / 2, 0, 0.1); } }
    ph.draw({ mode: 'final', text: 'descansar', target: 'MÃE', ok: 1, okTxt: 'DESCANSAR', noCur: true }); MAE.noFrame = true;
    shot(x, hp.clone().lerp(headP(MAE), 0.45).setY(1.6), V(0.2, 0.3, 1), 8.5, 44, { push: 0.15, orb: 0.05 }); x.focus = 8.2; return s; });
  // "Ela tinha dormido no sofá, deitada dessa vez," — wide: MOM lying on the sofa, peaceful, breathing slowly
  at(104.97, 'deitada', x => { const s = LV_; LD.setNight(1); put(x, s, MAE, 0, 0, 0); lie(MAE, { hang: 1 }); breathe(MAE, x.t, 0.22, 1.2); const ph = P.phone2; s.add(ph); ph.position.set(palm(MAE, 'R').x, 0.11, SOFA.z + 2.0); ph.rotation.set(-Math.PI / 2, 0, 0.1); ph.draw({ mode: 'final', text: 'descansar', target: 'MÃE', ok: 1, okTxt: 'DESCANSAR', noCur: true });
    shot(x, V(-1.0, 2.4, SOFA.z + 0.5), V(-0.55, 0.35, 0.75), 10, 44, { push: 0.12, orb: 0.04 }); return s; });
  // "com um sorriso que eu não via fazia anos." — close on her face: a real smile, Zzz floating, warm lamp light
  at(107.76, 'sorriso', x => { const s = LV_; LD.setNight(1); put(x, s, MAE, 0, 0, 0); lie(MAE, { hang: 1, mouth: 'smile' }); breathe(MAE, x.t, 0.22, 1.2); MAE.setFace({ eyes: 'closed', mouth: 'smile', blush: 0.8 }); Zzz(x, s, headP(MAE, 0.6).add(V(0, 0.4, 0)), 0.85); warm(0.8);
    shot(x, headP(MAE, 0), V(0.1, 0.25, 1), 4.6, 40, { push: 0.16, orb: 0.04 }); return s; });
  // "Eu cobri ela com a manta." — HE unfolds the pink blanket over her, carefully
  at(109.78, 'cobri', x => { const s = LV_; LD.setNight(1); put(x, s, MAE, 0, 0, 0); lie(MAE, { hang: 0.2, tuck: true }); breathe(MAE, x.t, 0.22); MAE.setFace({ eyes: 'closed', mouth: 'smile', blush: 0.6 });
    put(x, s, N, 4.2, -2.4, facing(V(4.2, 0, -2.4), V(1.0, 0, -6.2))); alive(N, x.t); const k = eio(seg(x.L, 0.35, 1.45)); pose15(N, k < 0.95 ? 'cover' : 'chest', 1, x.t); N.setFace({ eyes: 'happy', mouth: 'smile' }); const b = P.blanket; s.add(b);
    if (k < 0.2) { b.position.copy(palm(N, 'R').lerp(palm(N, 'L'), 0.5)).add(V(0, -0.1, -0.3)); b.set(k); } else { b.position.set(0, 0, 0); b.set(k, bodyBox(MAE), SOFA.top + 0.02); } lookTo(N, headP(MAE), 0.5);
    shot(x, headP(N, -0.9).lerp(headP(MAE, -0.3), 0.5), V(-0.2, 0.42, 1), 19, 44, { push: 0.1, orb: 0.02 }); return s; });
  // "Minha mãe tem comando de admin." — wide, warm: MOM sleeping under the blanket, the ADMIN badge softly over her, her phone glowing on the rug
  const momCovered = (x, s) => { LD.setNight(1); put(x, s, MAE, 0, 0, 0); lie(MAE, { hang: 0.2, tuck: true }); breathe(MAE, x.t, 0.22); MAE.setFace({ eyes: 'closed', mouth: 'smile', blush: 0.6 }); const b = P.blanket; s.add(b); b.position.set(0, 0, 0); b.set(1, bodyBox(MAE), SOFA.top + 0.02); };
  at(111.51, 'maecomando', x => { const s = LV_; momCovered(x, s); BADGE(x, s, MAE, 1, { off: 0, sc: 0.85 }).position.copy(headP(MAE, 1.8)); const ph = P.phone2; s.add(ph); ph.position.set(0.5, 0.11, SOFA.z + 2.0); ph.rotation.set(-Math.PI / 2, 0, 0.1); ph.draw({ mode: 'home' });
    shot(x, V(-0.4, 3.2, SOFA.z + 0.4), V(-0.3, 0.42, 1), 14, 44, { push: 0.12, orb: -0.03 }); return s; });
  // "Agora eu também." — HIM, turning to us with the phone: a golden ADMIN badge pops over HIS top hat
  at(113.34, 'agora', x => { const s = LV_; momCovered(x, s); MAE.noFrame = true; put(x, s, N, 3.4, -2.2, -0.3); alive(N, x.t); pose15(N, 'showPh', gestW(x.L, 0.1, 9), x.t); PH(x, s, P.phone2, N, 'R', camera.position).draw({ mode: 'home' }); BADGE(x, s, N, springE(seg(x.L, 0.55, 0.95)), { off: 2.6 }); N.setFace({ eyes: 'happy', mouth: 'grin' }); lookTo(N, camera.position, 0.7);
    shot(x, headP(N, -0.5), V(-0.15, 0.08, 1), 7.4, 42, { push: 0.14, orb: 0.05, punch: 0.55, pk: 0.14 }); return s; });
  // "E o meu primeiro de verdade foi pra ela." — final: HE kneels by the sofa, hand on his heart; the screen /descansar -> MÃE ✓; camera pulls back over the warm room
  at(114.70, 'primeiro', x => { const s = LV_; momCovered(x, s); put(x, s, N, 3.0, -3.2, -0.5); alive(N, x.t); pose15(N, 'chest', gestW(x.L, 0.1, 9), x.t); N.setFace({ eyes: 'happy', mouth: 'smile', blush: 0.5 }); lookTo(N, headP(MAE), 0.6 * (1 - sm(seg(x.L, 1.3, 1.9)))); lookTo(N, camera.position, 0.6 * sm(seg(x.L, 1.3, 1.9)));
    const ph = P.phone2; s.add(ph); ph.position.set(0.5, 0.11, SOFA.z + 2.0); ph.rotation.set(-Math.PI / 2, 0, 0.1); ph.draw({ mode: 'final', text: 'descansar', target: 'MÃE', ok: 1, okTxt: 'ATIVO', noCur: true }); Zzz(x, s, headP(MAE, 0.6).add(V(0, 0.4, 0)), 0.7); warm(0.7);
    shot(x, headP(N, -0.9).lerp(headP(MAE, -0.3), 0.5), V(-0.3, 0.42, 1), 17 + 2 * eio(x.u), 44, { push: 0.0, orb: 0.03 }); return s; });
  const DUR = 117.15; return { SHOTS: SH, DUR }; }
