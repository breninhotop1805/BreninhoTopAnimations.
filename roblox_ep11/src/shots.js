// EP11 "As vidas de NPC" — shot list. Each shot illustrates its phrase literally; cut ~1 frame before the word (onset − 0.04).
// HIS model never changes. Camera ALWAYS alive (his rule after EP05): push-in ~12%/s + short orbit/drift, punch-in on key words.
// NO hand-on-head poses. Lives = 3D hearts over the heads (crack in two halves, fall with gravity). NPCs = grey NPC tag + blank face + loop.
import * as THREE from 'three';
import { walkPath, alive, gestW, eio, eo, sm, seg, mix, cl, startle, talk, sit15, reach, springE } from './act.js';
import { pose15, POSE15 } from './poses15.js';
import { SC } from './kit.js';
import { TW, PZ, ST as STAIR, stairTop, MR } from './sets11.js';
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
  const N = C.N, LEO = C.LEO, SORV = C.SORV, GUARD = C.GUARD, MAYOR = C.MAYOR, K = C.kids, A = C.adults;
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
  // ======================= EP11 helpers =======================
  const Z = S.plaza, TI = S.tin, MRM = S.mech, PO = S.pool, HA = S.hall, RM = S.room; const ZD = Z.userData;
  POSE15.shh = { arms: c => [[c.armR, c.head, V(-0.55, 0.28, 0.75)]], head: [0.05, 0, 0], face: { eyes: 'normal', mouth: 'smallo' } };
  POSE15.cupMouth = { arms: c => [[c.armR, c.head, V(-0.6, 0.2, 0.72)], [c.armL, c.head, V(0.6, 0.2, 0.72)]], head: [-0.12, 0, 0], torso: [-0.05, 0, 0], face: { eyes: 'wide', mouth: 'scream' } };
  POSE15.listen = { arms: c => [[c.armR, c.head, V(-0.95, 0.6, 0.3)]], head: [0.06, 0, 0.2], torso: [0.12, 0, 0.06], face: { eyes: 'normal', mouth: 'flat', browUp: 1 } };
  POSE15.rubEyes = { arms: c => [[c.armR, c.head, V(-0.24, 0.72, 0.95)], [c.armL, c.head, V(0.24, 0.72, 0.95)]], head: [0.15, 0, 0], face: { eyes: 'squeeze', mouth: 'wavy' } };
  POSE15.holdGame = { arms: c => [[c.armR, c.torso, V(-0.34, 1.2, 1.35)], [c.armL, c.torso, V(0.34, 1.2, 1.35)]], head: [0.1, 0, 0] };
  POSE15.reachOut = { arms: c => [[c.armR, c.torso, V(-0.3, 1.7, 2.05)]], torso: [0.12, 0, 0] };
  POSE15.pointDown = { arms: c => [[c.armR, c.torso, V(-0.5, 0.6, 1.6)]], head: [0.2, 0, 0] };
  POSE15.offerR = { arms: c => [[c.armR, c.torso, V(-0.75, 1.8, 1.45)]], torso: [0.1, 0, 0] };
  const dirOf = (c, ang = 0, up = 0.12) => V(Math.sin(c.root.rotation.y + ang), up, Math.cos(c.root.rotation.y + ang));
  const HTOP = c => (c === N ? 2.45 : 2.0);
  const LV = (x, s, c, st, o = {}) => { x.li = (x.li ?? -1) + 1; const l = P.lives[x.li]; s.add(l); c.root.updateMatrixWorld(true); l.position.copy(c.head.localToWorld(V(0, o.off ?? HTOP(c), 0))); l.position.y += 0.06 * Math.sin(x.t * 2.2 + (o.ph || 0)); l.set(st, x.t); l.scale.setScalar(o.sc ?? 1); return l; };
  const TAG = (x, s, c, k = 1, op = 1, o = {}) => { x.ti = (x.ti ?? -1) + 1; const g = P.tags[x.ti]; s.add(g); c.root.updateMatrixWorld(true); g.position.copy(c.head.localToWorld(V(0, o.off ?? HTOP(c) - 0.1, 0))); g.position.y += 0.05 * Math.sin(x.t * 2 + (o.ph || 0)); g.set(k, x.t, op, o.alive || 0); g.scale.setScalar(o.sc ?? 0.78); return g; };
  const BUB = (x, s, c, act, op = 1, o = {}) => { x.bi = (x.bi ?? -1) + 1; const b = P.bubs[x.bi]; s.add(b); c.root.updateMatrixWorld(true); b.position.copy(c.head.localToWorld(V(o.side ?? 1.45, o.up ?? 1.6, 0.2))); b.set(act, op, o.col); b.scale.setScalar((o.sc ?? 0.7) * (o.pop != null ? Math.max(0.001, springE(o.pop)) : 1)); return b; };
  const robo = (c, t, ph = 0) => { const k = (t * 0.7 + ph) % 1; c.head.rotation.y += 0.16 * (sm(seg(k, 0.4, 0.5)) - sm(seg(k, 0.9, 1.0))); c.head.rotation.x += 0.025 * Math.sin(t * 1.4 + ph); c.setFace({ eyes: 'tired', mouth: 'flat' }); };
  const npcTalk = (c, t, on = 1) => { robo(c, t); talk(c, t, on); };
  const dusk = (k = 1, h = 7, m = 0) => { ZD.setDusk(k); ZD.setClock(h, m, k); };
  const dayFlip = (x, a, b) => { const s = Z; const d = ZD.day; d.set(a, b, eio(seg(x.L, 0.05, 0.42)), '#2a8ad8', '#e8283a'); put(x, s, LEO, PZ.leo.x, PZ.leo.z, -Math.PI / 2); LEO.noFrame = true; robo(LEO, x.t);
    d.updateMatrixWorld(true); const p = d.getWorldPosition(V(0, 0, 0)); shot(x, p, V(-1, -0.12, 0.3), 15.0, 40, { push: 0.16, orb: 0.05 }); return s; };
  const sitGround = (c, w) => { if (w <= 0) return; c.hip.position.y = mix(c.hip.position.y, 0.62, w); for (const L of [c.legR, c.legL]) { L.piv.rotation.x += -1.45 * w; if (L.knee) L.knee.rotation.x += 0.25 * w; } c.torso.rotation.x += -0.12 * w;
    for (const A_ of [c.armR, c.armL]) { A_.piv.rotation.x += 0.55 * w; } c.armR.piv.rotation.z += -0.25 * w; c.armL.piv.rotation.z += 0.25 * w; };
  const ringFx = (x, s, p, k, rmax = 60, face = V(0, 0, 1)) => { const r = P.ring; s.add(r); r.position.copy(p); r.lookAt(p.clone().add(face)); r.scale.setScalar(Math.max(0.01, 0.5 + rmax * eo(k))); r.material.opacity = (1 - k) * (k > 0 ? 1 : 0); };
  const CLK = V(TW.x, TW.clockY, TW.front + 0.1);
  const leoAt = (x, s, o = {}) => { put(x, s, LEO, PZ.leo.x, PZ.leo.z, -Math.PI / 2); alive(LEO, x.t, 0.4); if (!o.awake) robo(LEO, x.t, o.ph || 0); return LEO; };
  const shake = (c, amt, t) => { c.root.position.x += amt * Math.sin(t * 47); c.root.position.z += amt * Math.cos(t * 53); };
  // ======================= SHOTS =======================
  // "Nesta cidade," — HIM walking toward us across the square, his 3 hearts floating over the hat; the clock tower behind
  at(0.0, 'abertura', x => { const s = Z; put(x, s, N, 1.5, -12.5, 0); walkPath(N, x.L, 0, 2.2, [1.5, -12.5], [1.5, -7.6]); alive(N, x.t); N.setFace({ eyes: 'happy', mouth: 'grin' }); LV(x, s, N, [1, 1, 1]);
    put(x, s, A[0], -8, -15.6, Math.PI / 2); walkPath(A[0], x.L, 0, 2.5, [-8, -15.6], [-3, -15.6]); A[0].noFrame = true; LV(x, s, A[0], [1, 1, 1], { sc: 0.8 });
    put(x, s, K[4], 9, -16, -Math.PI / 2); walkPath(K[4], x.L, 0, 2.5, [9, -16], [5, -15]); K[4].noFrame = true; LV(x, s, K[4], [1, 1, 1], { sc: 0.8 });
    shot(x, headP(N, -0.7), V(0.12, -0.42, 1), 8.8, 50, { push: 0.12, orb: 0.06 }); return s; });
  // "todo mundo nasce com" — everybody in the square: three hearts POP over every head, one person after the other
  at(1.04, 'todomundo', x => { const s = Z; const L_ = [[A[0], -3.0, -15, 0.2], [K[1], 2.8, -12, -0.3], [A[1], -2.6, -8.5, 0.35], [K[3], 3.0, -5.6, -0.4], [A[3], -0.4, -2.6, 0.1]];
    L_.forEach(([c, px, pz, ry], i) => { put(x, s, c, px, pz, ry); walkPath(c, x.L, 0, 3, [px, pz], [px + Math.sin(ry) * 2.4, pz + Math.cos(ry) * 2.4]); alive(c, x.t, 1, i); c.noFrame = i !== 4; const k = seg(x.L, 0.08 + i * 0.13, 0.5 + i * 0.13); if (k > 0) { LV(x, s, c, [{ pop: k }, { pop: k * 1.1 - 0.05 }, { pop: k * 1.2 - 0.1 }], { ph: i }); if (k < 0.5) c.setFace({ eyes: 'wide', mouth: 'o' }); else c.setFace({ eyes: 'happy', mouth: 'grin' }); } });
    shot(x, V(0, 3.4, -8), V(0.08, 0.32, 1), 21, 44, { push: 0.12, orb: 0.04 }); return s; });
  // "três vidas." — close on HIM: the three hearts pop one by one on "três ... vidas", he puffs his chest
  at(2.03, 'tresvidas', x => { const s = Z; put(x, s, N, 0, -9, 0.15); alive(N, x.t); pose15(N, 'chest', gestW(x.L, 0.15, 9), x.t); N.setFace({ eyes: 'happy', mouth: 'grin' });
    const pk = a => ({ pop: seg(x.L, a, a + 0.4) }); LV(x, s, N, [pk(0.0), pk(0.24), pk(0.48)]); bloom.strength = 0.3;
    shot(x, headP(N, 0.9), V(0.3, -0.05, 1), 6.0, 42, { push: 0.14, orb: 0.07 }); return s; });
  // "Quem perde as três" — a kid running after a ball trips and falls on his bottom; his hearts crack one, two, three
  at(3.25, 'perde', x => { const s = Z; const c = K[2]; put(x, s, c, -7, -9, 0.9); const run = walkPath(c, x.L, -0.3, 0.32, [-8.6, -10], [-6.2, -8.6], { run: 1 }); alive(c, x.t);
    const fall = eo(seg(x.L, 0.3, 0.5)); sitGround(c, fall); c.hip.position.y += 0.4 * Math.sin(Math.PI * seg(x.L, 0.3, 0.5)) * (1 - fall); c.setFace(x.L < 0.3 ? { eyes: 'happy', mouth: 'grin' } : { eyes: 'circle', mouth: 'o', sweat: 1 });
    const b = P.ball; s.add(b); b.scale.setScalar(2.2); const bk = Math.max(0, x.L - 0.1); b.position.set(-5.4 + 2.6 * bk, 0.7 + Math.abs(Math.sin(bk * 7)) * 0.9 * Math.exp(-bk * 2), -8.2 + 1.6 * bk); b.rotation.z = -bk * 7;
    const br = a => (x.L < a ? 1 : { brk: x.L - a }); LV(x, s, c, [br(0.42), br(0.6), br(0.78)].reverse());
    shot(x, V(c.root.position.x, 2.6, c.root.position.z), V(0.55, 0.22, 1), 10.5, 44, { push: 0.12, orb: 0.05 }); x.focus = 10; return s; });
  // "vira NPC" — he gets up... blank face, and a grey NPC tag glitches on above his head
  at(4.08, 'viranpc', x => { const s = Z; const c = K[2]; put(x, s, c, -6.2, -8.6, 0.9); sitGround(c, 1 - eio(seg(x.L, 0.0, 0.5))); alive(c, x.t, 0.3); c.setFace({ eyes: 'tired', mouth: 'flat' });
    const tk = seg(x.L, 0.6, 0.85); LV(x, s, c, [0, 0, 0], { sc: Math.max(0.01, 1 - tk) }); if (tk > 0) TAG(x, s, c, tk); flash(x, 0.62, 0.05, 0.2);
    shot(x, headP(c, 0.2), V(0.5, 0.1, 1), 7.2, 42, { push: 0.1, orb: 0.04, punch: 0.6, pk: 0.22 }); return s; });
  // "e passa o resto da vida" — time-lapse: the NPC stands still by the lamp while days fly by (sky cycles, clock spins, people zip past)
  at(5.08, 'resto', x => { x.noBg = true; const s = Z; const c = K[2]; put(x, s, c, -19.2, 3.0, 0.6); robo(c, x.t); TAG(x, s, c); const cyc = 0.5 - 0.5 * Math.cos(x.L * Math.PI * 2 * 1.1); ZD.setDusk(cyc); ZD.setClock(10 + x.L * 14, (x.L * 900) % 60, cyc);
    const zip = (ch, i, z0) => { put(x, s, ch, 0, 0, 0); const k = (x.L * 1.3 + i * 0.37) % 1; walkPath(ch, k, 0, 1, [-30, z0], [-6, z0], { run: 1 }); ch.noFrame = true; }; zip(A[1], 0, -13.6); zip(K[0], 1, -13.6); zip(A[0], 2, -13.6);
    shot(x, headP(c, -0.6), V(0.42, 0.12, 0.9), 11, 44, { push: 0.08, orb: 0.03 }); return s; });
  // "repetindo" — the NPC talks: his speech bubble lights its 3 phrase-dots in a loop, again and again
  at(6.73, 'repetindo', x => { x.noBg = true; const s = Z; const c = K[2]; put(x, s, c, -19.2, 3.0, 0.6); npcTalk(c, x.t); TAG(x, s, c); BUB(x, s, c, 1 + (x.L * 2.6) % 3, 1, { pop: seg(x.L, 0, 0.3) });
    shot(x, headP(c, 0.4), V(0.5, 0.05, 0.85), 6.8, 42, { push: 0.12, orb: 0.06 }); return s; });
  // "as mesmas três frases." — close on the bubble: dot 1... 2... 3 light up on the words
  at(7.94, 'tresfrases', x => { const s = Z; const c = K[2]; put(x, s, c, -19.2, 3.0, 0.6); npcTalk(c, x.t); TAG(x, s, c); const b = BUB(x, s, c, 0.6 + 2 * seg(x.L, 0.04, 0.34), 1, { sc: 0.8 });
    shot(x, b.position.clone().add(V(-0.8, -0.7, 0)), V(0.25, 0.02, 1), 7.0, 40, { push: 0.14, punch: 0.34, pk: 0.18 }); x.focus = 5; return s; });
  // "Hoje, o meu melhor amigo" — at the school gate, LÉO (1 heart left) waves; HE points at him, proud
  at(9.03, 'hoje', x => { const s = Z; put(x, s, LEO, 33.6, -8.4, -Math.PI / 2 + 0.35); put(x, s, N, 33.2, -4.6, -Math.PI / 2 - 0.35); alive(LEO, x.t, 1, 2); alive(N, x.t);
    pose15(LEO, 'waveR', gestW(x.L, 0.15, 9), x.t); LEO.armR.piv.rotation.z += 0.12 * Math.sin(x.t * 9) * gestW(x.L, 0.15, 9); LEO.setFace({ eyes: 'happy', mouth: 'grin' }); LV(x, s, LEO, [1, 0, 0]);
    pose15(N, 'pointAt', gestW(x.L, 0.55, 9), x.t); lookTo(N, headP(LEO), 0.5); N.setFace({ eyes: 'happy', mouth: 'grin' }); LV(x, s, N, [1, 1, 1]);
    shot(x, headP(N, -1.0).lerp(headP(LEO, -1.0), 0.5), V(-1, 0.16, 0.1), 14.5, 44, { push: 0.12, orb: 0.05 }); return s; });
  // "perdeu a última." — close on LÉO's single heart: it cracks in two on "última" and the halves fall away
  at(10.46, 'perdeu', x => { const s = Z; put(x, s, LEO, 33.6, -8.4, -Math.PI / 2 + 0.35); alive(LEO, x.t); LEO.noFrame = true; const a = 0.56; LEO.setFace(x.L < a ? { eyes: 'happy', mouth: 'smile' } : { eyes: 'shock', mouth: 'o' }); lookTo(LEO, headP(LEO, 3), 0.35);
    const l = LV(x, s, LEO, [x.L < a ? 1 : { brk: x.L - a }, 0, 0]); x.noBg = false;
    shot(x, l.position.clone().add(V(0, -0.9, 0)), V(-1, -0.35, 0.5), 5.4, 40, { push: 0.12, orb: 0.05, punch: a, pk: 0.2 }); return s; });
  // "Aqui," — the square from above: people with hearts walk, NPCs stand still with grey tags
  at(11.55, 'aqui', x => { x.noBg = true; const s = Z; const W_ = [[A[0], -6, -4, 1.2], [K[1], 4, -1, -2.0], [A[3], 8, -12, -1.0], [K[4], -10, -14, 0.8]]; W_.forEach(([c, px, pz, ry], i) => { put(x, s, c, px, pz, ry); walkPath(c, x.L, 0, 2, [px, pz], [px + Math.sin(ry) * 3, pz + Math.cos(ry) * 3]); c.noFrame = true; LV(x, s, c, [1, 1, 1], { sc: 0.9 }); });
    put(x, s, SORV, PZ.vendor.x, PZ.vendor.z, 0); robo(SORV, x.t); SORV.noFrame = true; TAG(x, s, SORV); put(x, s, A[2], 2.5, -6.5, 0.4); robo(A[2], x.t, 0.3); A[2].noFrame = true; TAG(x, s, A[2]);
    camPath(x, V(14, 21, 22), V(12, 19.5, 19), V(-2, 3, -8), V(-2, 3, -8.5), 46); return s; });
  // "NPC faz parte da paisagem." — travelling past the NPCs like scenery: an old lady frozen on the bench, a man frozen by the lamp, kids run around them
  at(12.10, 'paisagem', x => { const s = Z; put(x, s, A[2], -26.7, -2, Math.PI / 2); sit15(A[2], SC.seat); A[2].allowObst = new Set(['banco']); lap(A[2]); robo(A[2], x.t); A[2].noFrame = true; TAG(x, s, A[2]);
    put(x, s, A[1], -21.6, 5.2, Math.PI / 2 - 0.3); robo(A[1], x.t, 0.5); TAG(x, s, A[1]); A[1].noFrame = true;
    put(x, s, K[0], 0, 0, 0); walkPath(K[0], x.L, 0, 2.0, [-31.5, -9], [-31.5, 7], { run: 1 }); K[0].noFrame = true; LV(x, s, K[0], [1, 1, 1], { sc: 0.8 }); K[0].setFace({ eyes: 'happy', mouth: 'laugh' });
    camPath(x, V(-13.5, 5.2, -6.5), V(-14.0, 5.2, 0.5), V(-25, 3.6, -2.5), V(-25, 3.6, -1.5), 42, { lin: true }); return s; });
  // "O sorveteiro é NPC" — the ice-cream man behind his cart, NPC tag, same little loop forever
  at(14.11, 'sorveteiro', x => { const s = Z; put(x, s, SORV, PZ.vendor.x, PZ.vendor.z, 0); robo(SORV, x.t); alive(SORV, x.t, 0.3); TAG(x, s, SORV, 1, 1);
    shot(x, headP(SORV, -0.5), V(0.32, 0.08, 1), 8.6, 42, { push: 0.13, orb: 0.06 }); return s; });
  // "desde 1998." — insert: the plaque DESDE 1998 on the cart, cobwebs on the wheel
  at(15.26, 'desde', x => { const s = Z; put(x, s, SORV, PZ.vendor.x, PZ.vendor.z, 0); robo(SORV, x.t); SORV.noFrame = true; const p = V(PZ.cart.x, 0.95, PZ.cart.z + 1.08);
    shot(x, p, V(0.22, 0.12, 1), 3.4, 36, { push: 0.18, orb: 0.06 }); x.focus = 3.4; return s; });
  // (pause) — the whole cart, still: dust and leaves blowing past the frozen ice-cream man
  at(16.30, 'parado', x => { const s = Z; put(x, s, SORV, PZ.vendor.x, PZ.vendor.z, 0); robo(SORV, x.t); TAG(x, s, SORV);
    const g = FX.leaves; s.add(g); g.position.set(PZ.cart.x, 0, PZ.cart.z + 2); g.children.forEach(l => { const ph = (l.userData.ph + x.t * 0.35) % 1; l.position.set(-8 + 16 * ph, 0.5 + 3 * Math.abs(Math.sin(ph * 6 + l.userData.a)), Math.sin(l.userData.a) * 2.5); l.rotation.set(ph * 9, ph * 7, l.userData.a); });
    shot(x, V(PZ.cart.x, 3.8, PZ.cart.z - 0.5), V(-0.35, 0.18, 1), 13, 42, { push: 0.1, orb: -0.05 }); return s; });
  // "E só pergunta," — a girl walks up to the cart; he leans in, same smile
  at(17.20, 'pergunta', x => { const s = Z; put(x, s, SORV, PZ.vendor.x, PZ.vendor.z, 0); robo(SORV, x.t); SORV.torso.rotation.x += 0.12 * sm(seg(x.L, 0.6, 1.0)); TAG(x, s, SORV);
    put(x, s, K[1], -8.5, -2.5, 0); walkPath(K[1], x.L, 0, 1.0, [-6.4, -2.6], [-8.8, -5.4]); K[1].noFrame = true; alive(K[1], x.t); K[1].setFace({ eyes: 'happy', mouth: 'smile' }); if (x.L > 1.0) K[1].root.rotation.y = mix(K[1].root.rotation.y, Math.PI - 0.2, sm(seg(x.L, 1.0, 1.3))); LV(x, s, K[1], [1, 1, 1], { sc: 0.85 });
    shot(x, headP(SORV, -1.2).lerp(headP(K[1], -1), 0.45), V(0.15, 0.25, 1), 12, 44, { push: 0.12, orb: 0.04 }); return s; });
  // "quer de qual sabor?" — close: he holds out a cone and says THE line, robotic tilt
  at(18.67, 'sabor', x => { const s = Z; put(x, s, SORV, PZ.vendor.x, PZ.vendor.z, 0); npcTalk(SORV, x.t); TAG(x, s, SORV); handTo(SORV, 'R', V(PZ.vendor.x - 0.45, 3.0 + 0.05 * Math.sin(x.t * 2.2), PZ.vendor.z + 1.55), 1); const cn = P.cones[0]; s.add(cn); holdCone(x, cn, SORV, 'R');
    shot(x, headP(SORV, -0.4), V(0.25, 0.05, 1), 6.6, 42, { push: 0.15, orb: 0.06, punch: 0.04, pk: 0.15 }); return s; });
  // "O guarda da escola grita," — the corridor: the guard yells, finger up
  at(19.50, 'guarda', x => { const s = HA; put(x, s, GUARD, -4.0, -2.0, Math.PI / 2 - 0.25); robo(GUARD, x.t); alive(GUARD, x.t, 0.5); pose15(GUARD, 'fistUp', gestW(x.L, 0.95, 9), x.t); GUARD.setFace({ eyes: 'angry', mouth: x.L > 1.0 ? 'scream' : 'flat', brow: 1 }); TAG(x, s, GUARD);
    shot(x, headP(GUARD, -0.6), V(1, 0.0, 0.55), 8.4, 44, { push: 0.13, orb: 0.06, punch: 1.0, pk: 0.2 }); return s; });
  // "sem correr no corredor," — two kids run past him; he points at them yelling; they slow down to a guilty walk
  at(21.14, 'semcorrer', x => { const s = HA; put(x, s, GUARD, -4.0, -2.0, Math.PI / 2 - 0.25); robo(GUARD, x.t); pose15(GUARD, 'pointAt', gestW(x.L, 0.0, 9), x.t); talk(GUARD, x.t); TAG(x, s, GUARD);
    for (const [c, xx, d] of [[K[0], -0.8, 0], [K[5], 2.8, 0.25]]) { put(x, s, c, xx, 14, Math.PI); const slow = x.L > 0.8; walkPath(c, x.L, d, 1.6 + d, [xx, 14], [xx, 2], { run: slow ? 0 : 1 }); c.noFrame = true; c.setFace(x.L > 0.8 ? { eyes: 'squeeze', mouth: 'wavy', sweat: 1 } : { eyes: 'happy', mouth: 'laugh' }); }
    shot(x, headP(GUARD, -0.6), V(0.6, 0.12, -0.8), 10, 46, { push: 0.1, orb: 0.05 }); return s; });
  // "até pra parede." — the empty corridor: the guard yells at a blank wall; a kid watches him with a "?"
  at(22.67, 'parede', x => { const s = HA; put(x, s, GUARD, 4.4, 2.0, Math.PI / 2); robo(GUARD, x.t); pose15(GUARD, 'pointAt', gestW(x.L, 0.0, 9), x.t); talk(GUARD, x.t); GUARD.setFace({ eyes: 'angry', brow: 1 }); TAG(x, s, GUARD);
    put(x, s, K[3], -1.5, 7.5, 2.4); alive(K[3], x.t); K[3].noFrame = true; K[3].setFace({ eyes: 'normal', mouth: 'flat', brow: -0.5 }); lookTo(K[3], headP(GUARD), 0.8); bubble(x, s, FX.q, headP(K[3], 1.6), 0.35, 1.1);
    shot(x, headP(GUARD, -0.5).lerp(V(7.6, 4, 2), 0.25), V(0.25, 0.1, 1), 9.0, 46, { push: 0.12, orb: 0.05 }); return s; });
  // "E o prefeito virou NPC" — the mayor at his podium waving at nobody, NPC tag
  at(23.90, 'prefeito', x => { const s = Z; put(x, s, MAYOR, PZ.mayor.x, PZ.mayor.z, Math.PI / 2); robo(MAYOR, x.t); alive(MAYOR, x.t, 0.4); const w = gestW(x.L, 0.2, 9); pose15(MAYOR, 'waveR', w, x.t); MAYOR.armR.piv.rotation.z += 0.18 * Math.sign(Math.sin(x.t * 6)) * w; MAYOR.setFace({ eyes: 'tired', mouth: 'smile' }); TAG(x, s, MAYOR);
    shot(x, headP(MAYOR, -0.9), V(1, 0.1, 0.42), 10.0, 44, { push: 0.12, orb: 0.05 }); return s; });
  // "faz quatro anos." — the year board by the city hall flips 2022 > 2023 > 2024 > 2025 > 2026
  at(25.28, 'quatroanos', x => { const s = Z; const Y_ = ['2022', '2023', '2024', '2025', '2026']; const k = cl(x.L / 0.3, 0, 3.99); const i = Math.floor(k); ZD.years.set(Y_[i], Y_[i + 1], eio(k - i), '#4a2a8a', '#4a2a8a'); if (x.L > 1.2) ZD.years.set('2025', '2026', 1, '#4a2a8a', '#e8283a');
    put(x, s, MAYOR, PZ.mayor.x, PZ.mayor.z, Math.PI / 2); robo(MAYOR, x.t); MAYOR.noFrame = true; ZD.years.updateMatrixWorld(true); const p = ZD.years.getWorldPosition(V(0, 0, 0));
    shot(x, p, V(1, -0.1, 0.32), 14.5, 40, { push: 0.16, orb: 0.05 }); return s; });
  // "Ninguém percebeu." — people walk past the waving mayor without even looking; one waves back without turning his head
  at(26.68, 'ninguem', x => { const s = Z; put(x, s, MAYOR, PZ.mayor.x, PZ.mayor.z, Math.PI / 2); robo(MAYOR, x.t); const w = gestW(x.L, -1, 9); pose15(MAYOR, 'waveR', w, x.t); MAYOR.armR.piv.rotation.z += 0.18 * Math.sign(Math.sin(x.t * 6)) * w; MAYOR.setFace({ eyes: 'tired', mouth: 'smile' }); TAG(x, s, MAYOR);
    put(x, s, A[0], 0, 0, 0); walkPath(A[0], x.L, -0.6, 2.0, [-34.3, -13.2], [-34.3, -10.4]); A[0].noFrame = true; A[0].setFace({ eyes: 'normal', mouth: 'smile' });
    put(x, s, A[3], 0, 0, 0); walkPath(A[3], x.L, -0.2, 2.2, [-34.3, 4], [-34.3, -1.6]); pose15(A[3], 'waveR', gestW(x.L, 0.3, 0.85), x.t); A[3].noFrame = true;
    shot(x, headP(MAYOR, -1.0), V(1, 0.3, 0.15), 14, 44, { push: 0.1, orb: 0.04 }); return s; });
  // "O Léo perdeu a última vida" — the club pool: LÉO walks out to the tip of the high INTERDITADO diving board, 1 heart left
  at(27.64, 'leopiscina', x => { const s = PO; const T_ = PO.userData.bad, yB = T_.H + 0.25 + 0.11; put(x, s, LEO, 5, -18.6, 0, yB); walkPath(LEO, x.L, 0, 1.4, [5, -19.0], [5, -15.4]); LEO.root.position.y = yB; alive(LEO, x.t); LEO.setFace({ eyes: 'happy', mouth: 'grin' }); LEO.allowObst = new Set(['trampolim']); LV(x, s, LEO, [1, 0, 0]);
    camPath(x, V(-1.5, 13.0, -9.5), V(-0.5, 13.4, -11.0), V(4.8, 12.6, -17.0), V(4.9, 12.8, -16.2), 46); return s; });
  // "pulando do trampolim errado." — he bounces... the cracked board SNAPS; he falls (parabola), his last heart cracks in the air; splash
  at(29.23, 'trampolim', x => { const s = PO; const T_ = PO.userData.bad, yB = T_.H + 0.25 + 0.11; const tS = 0.58; const snap = springE(seg(x.L, tS, tS + 0.35)); T_.board.rotation.x = 0.75 * snap;
    put(x, s, LEO, 5, -15.4, 0, yB); LEO.allowObst = new Set(['trampolim']); alive(LEO, x.t);
    if (x.L < tS) { const b = Math.abs(Math.sin(x.L / tS * Math.PI * 2)); LEO.root.position.y = yB + 0.9 * b; crouch(LEO, 0.3 * (1 - b)); LEO.setFace({ eyes: 'happy', mouth: 'laugh' }); }
    else { const tau = x.L - tS; const y = yB + 2.0 * tau - 15 * tau * tau; LEO.root.position.set(5, Math.max(-3.2, y), -15.4 + 3.2 * tau); LEO.root.rotation.x = Math.min(0.9, tau * 1.1); if (tau > 0.45) LEO.noFrame = true; pose15(LEO, 'cheer', 1, x.t, { face: false }); LEO.setFace({ eyes: 'circle', mouth: 'scream', sweat: 1 }); }
    const l = LV(x, s, LEO, [x.L < tS + 0.04 ? 1 : { brk: x.L - tS - 0.04 }, 0, 0]); if (x.L > tS) l.position.y = Math.max(l.position.y, yB + 2.0);
    const tw = 1.42; if (x.L > tw) puff(x, s, V(5, -0.4, -12.2), seg(x.L, tw, tw + 0.5), 1.6, { col: '#e8f8ff', amt: 0.9 });
    const fy = Math.max(2.5, LEO.root.position.y + 2.5); camAt(x, V(-6.5, fy + 1.0, -5.5), V(4.6, fy, -14.6), 46); return s; });
  // "Hoje de manhã," — morning at the school gate: low warm sun, HE walks over with his backpack-less swagger
  at(30.94, 'manha', x => { const s = Z; warm(1.2); ZD.setDusk(0.12); put(x, s, N, 25, -1.2, Math.PI / 2); walkPath(N, x.L, 0, 2.0, [24.5, -1.4], [28.8, -2.6]); alive(N, x.t); N.setFace({ eyes: 'happy', mouth: 'smile' });
    leoAt(x, s); LEO.noFrame = true; TAG(x, s, LEO);
    shot(x, headP(N, -0.8), V(0.92, 0.12, 0.9), 9.0, 44, { push: 0.12, orb: 0.05 }); return s; });
  // "ele estava parado no portão da escola," — LÉO standing still in front of the gate, NPC tag; HE stops in front of him
  at(31.82, 'parado2', x => { const s = Z; ZD.setDusk(0.08); leoAt(x, s); TAG(x, s, LEO); put(x, s, N, 30, -2.8, Math.PI / 2); walkPath(N, x.L, 0, 0.9, [28.8, -2.6], [30.6, -3.4]); alive(N, x.t); lookTo(N, headP(LEO), 0.8); N.setFace({ eyes: 'wide', mouth: 'o' }); N.noFrame = true;
    shot(x, headP(LEO, -1.4), V(-1, 0.14, -0.28), 12.5, 44, { push: 0.12, orb: 0.04 }); return s; });
  // "olhando pro nada," — close: his blank stare, a leaf floats right past his face
  at(33.86, 'nada', x => { const s = Z; leoAt(x, s); TAG(x, s, LEO); const g = FX.leaves; s.add(g); g.traverse(o => { o.userData.noOcc = true; }); const hp = headP(LEO); g.position.copy(hp); g.children.forEach((l, i) => { l.visible = i < 3; const ph = (x.L * 0.6 + i * 0.3) % 1; l.position.set(-1.6 + 0.4 * Math.sin(ph * 5 + i), 1.4 - 2.8 * ph, -2.2 + 4.4 * ph); l.rotation.set(ph * 6, ph * 4, i); });
    shot(x, headP(LEO, 0.1), V(-1, 0.05, -0.18), 4.8, 40, { push: 0.14, orb: 0.05 }); return s; });
  // "repetindo," — his bubble loops its 3 dots
  at(34.92, 'repetindo2', x => { const s = Z; leoAt(x, s); npcTalk(LEO, x.t); TAG(x, s, LEO); BUB(x, s, LEO, 1 + (x.L * 3) % 3, 1, { pop: seg(x.L, 0, 0.3) });
    shot(x, headP(LEO, 0.3), V(-1, 0.08, 0.15), 6.8, 42, { push: 0.13, orb: -0.06 }); return s; });
  // "Me espera no portão." — he says it, robotic, pointing down at the gate
  at(35.68, 'meespera', x => { const s = Z; leoAt(x, s); npcTalk(LEO, x.t); TAG(x, s, LEO); pose15(LEO, 'pointDown', gestW(x.L, 0.15, 9), x.t);
    shot(x, headP(LEO, -0.8), V(-1, 0.2, -0.35), 8.4, 44, { push: 0.12, orb: 0.05 }); return s; });
  // "Às sete." — the tower clock: the hands sweep to 7:00
  at(36.87, 'assete', x => { const s = Z; const k = eo(seg(x.L, 0.0, 0.35)); ZD.setClock(6 + k, 50 + 10 * k, 0.15); const t_ = 7 - 0.17 * (1 - k); ZD.setClock(t_, (t_ % 1) * 60, 0.15);
    shot(x, CLK, V(0.1, -0.05, 1), 13, 40, { push: 0.2, orb: 0.04 }); x.noBg = true; return s; });
  // "Não conta pra ninguém." — finger to his lips, eyes sliding sideways
  at(37.50, 'naoconta', x => { const s = Z; leoAt(x, s); TAG(x, s, LEO); pose15(LEO, 'shh', gestW(x.L, 0.08, 9), x.t); LEO.setFace({ eyes: 'tired', mouth: 'smallo', look: [0.7 * sm(seg(x.L, 0.4, 0.7)), 0] });
    shot(x, headP(LEO, -0.2), V(-1, 0.05, 0.25), 6.0, 42, { push: 0.14, orb: 0.06 }); return s; });
  // "Na segunda," — the weekday board by the gate flips
  at(38.81, 'segunda', x => dayFlip(x, 'DOMINGO', 'SEGUNDA'));
  // "eu chamei ele pelo nome." — HE cups his hands and shouts his name; LÉO doesn't move
  at(39.60, 'chamei', x => { const s = Z; leoAt(x, s); TAG(x, s, LEO); LEO.noFrame = true; put(x, s, N, 30.4, -2.6, facing(V(30.4, 0, -2.6), PZ.leo)); alive(N, x.t); pose15(N, 'cupMouth', gestW(x.L, 0.1, 9), x.t); N.hip.position.y += 0.05 * Math.sin(x.t * 9);
    shot(x, headP(N, -0.6), dirOf(N, -0.6), 8.8, 44, { push: 0.12, orb: 0.05 }); return s; });
  at(40.98, 'terca', x => dayFlip(x, 'SEGUNDA', 'TERÇA'));
  // "mostrei o videogame dele." — HE holds Léo's own handheld up in front of him, screen glowing; nothing
  at(41.71, 'videogame', x => { const s = Z; leoAt(x, s); TAG(x, s, LEO); put(x, s, N, 31.8, -4.6, facing(V(31.8, 0, -4.6), PZ.leo)); alive(N, x.t); pose15(N, 'holdGame', gestW(x.L, 0.05, 9), x.t); N.setFace({ eyes: 'happy', mouth: 'grin' });
    const g = P.game; s.add(g); N.root.updateMatrixWorld(true); g.position.copy(palm(N, 'R').lerp(palm(N, 'L'), 0.5)).add(V(0, 0.15, 0)); g.rotation.set(-0.2, N.root.rotation.y, 0); g.scale.setScalar(1.3); LEO.noFrame = true;
    shot(x, headP(LEO, -0.6).lerp(headP(N, -0.6), 0.6), dirOf(N, 0.9, 0.15), 9.5, 44, { push: 0.12, orb: 0.05 }); return s; });
  at(43.01, 'quarta', x => dayFlip(x, 'TERÇA', 'QUARTA'));
  // "puxei o braço dele até cansar." — HE grabs his wrist and pulls with all his weight; Léo doesn't budge; HE gives up, hands on knees, panting
  at(43.96, 'puxei', x => { const s = Z; leoAt(x, s); TAG(x, s, LEO); put(x, s, N, 32.0, -6.0, Math.PI / 2); alive(N, x.t); N.noCollide = new Set(['leo']); LEO.noCollide = new Set(['narrador']);
    const pull = sm(seg(x.L, 0.05, 0.3)) * (1 - sm(seg(x.L, 1.2, 1.45))); const tug = 0.12 * Math.max(0, Math.sin(x.t * 11)); const grip = V(33.85 - tug * 0.5, 3.3, -6.0 + 0.55);
    handTo(LEO, 'R', grip, pull); handTo(N, 'R', grip.clone().add(V(-0.05, -0.12, -0.18)), pull); handTo(N, 'L', grip.clone().add(V(-0.35, -0.05, 0.08)), pull); N.torso.rotation.x += -0.3 * pull; N.root.position.x -= (0.25 + tug) * pull; N.hip.position.y -= 0.1 * pull;
    N.setFace(x.L < 1.2 ? { eyes: 'squeeze', mouth: 'grimace', sweat: 1 } : { eyes: 'tired', mouth: 'o', sweat: 1 }); const tired = sm(seg(x.L, 1.3, 1.7)); N.torso.rotation.x += 0.45 * tired; crouch(N, 0.35 * tired); N.root.rotation.y += 0.0;
    shot(x, V(33.5, 3.2, -5.8), V(0.1, 0.16, 1), 13.0, 44, { push: 0.12, orb: 0.04 }); return s; });
  // "Ele só repetia," — LÉO keeps looping his bubble; HE sits on the ground in front, exhausted
  at(45.94, 'repetia', x => { const s = Z; leoAt(x, s); npcTalk(LEO, x.t); TAG(x, s, LEO); BUB(x, s, LEO, 1 + (x.L * 3) % 3); put(x, s, N, 32.8, -8.2, -Math.PI / 2 + 0.25); sitGround(N, 1); breathe(N, x.t, 1.2, 2); N.setFace({ eyes: 'tired', mouth: 'o', sweat: 1 }); N.noFrame = false;
    shot(x, headP(N, -0.2).lerp(headP(LEO, -1), 0.5), dirOf(LEO, 0.25, 0.2), 12.5, 44, { push: 0.1, orb: 0.04 }); return s; });
  // "todo mundo dizia pra eu desistir." — a girl shrugs, a man shakes his head at HIM; HE looks down, sad
  at(47.07, 'desistir', x => { const s = Z; put(x, s, N, 28.4, -1.6, -Math.PI / 2); alive(N, x.t); pose15(N, 'sad', gestW(x.L, 0.4, 9), x.t);
    put(x, s, K[5], 31.6, -4.0, facing(V(31.6, 0, -4.0), V(28.4, 0, -1.6))); alive(K[5], x.t, 1, 3); pose15(K[5], 'shrug', gestW(x.L, 0.1, 9), x.t); K[5].noFrame = true; LV(x, s, K[5], [1, 1, 1], { sc: 0.8 });
    put(x, s, A[1], 31.6, 0.9, facing(V(31.6, 0, 0.9), V(28.4, 0, -1.6))); alive(A[1], x.t, 1, 1); A[1].head.rotation.y += 0.35 * Math.sin(x.t * 9) * gestW(x.L, 0.35, 9); A[1].setFace({ eyes: 'closed', mouth: 'frown' }); A[1].noFrame = true; LV(x, s, A[1], [1, 1, 1], { sc: 0.8 });
    shot(x, headP(N, -0.9).add(V(1.5, 0, -0.3)), dirOf(N, 0.12, 0.2), 13, 46, { push: 0.1, orb: 0.04 }); return s; });
  // "Mas tinha uma coisa estranha." — HE, hand on chin, "?" pops; LÉO blurred behind
  at(49.03, 'estranha', x => { const s = Z; leoAt(x, s); TAG(x, s, LEO); LEO.noFrame = true; put(x, s, N, 30.0, -3.0, facing(V(30.0, 0, -3.0), V(20, 0, 2)) ); alive(N, x.t); pose15(N, 'think', gestW(x.L, 0.15, 9), x.t); lookTo(N, headP(LEO), 0.5 * sm(seg(x.L, 0.7, 1.1)));
    bubble(x, s, FX.q, headP(N, 2.0), 0.6, 1.2); shot(x, headP(N, -0.3), V(-1, 0.1, 0.55), 7.0, 42, { push: 0.13, orb: 0.06 }); x.focus = 7; return s; });
  // "Quando o Léo falava," — close: he talks
  at(50.60, 'falava', x => { const s = Z; leoAt(x, s); npcTalk(LEO, x.t); TAG(x, s, LEO); shot(x, headP(LEO, 0.1), V(-1, 0.02, 0.3), 5.4, 40, { push: 0.14, orb: 0.06 }); return s; });
  // "os olhos dele iam sempre pro mesmo lugar," — extreme close: his eyes slide to the same side... back... and again
  at(51.73, 'olhos', x => { const s = Z; leoAt(x, s); talk(LEO, x.t); const g1 = sm(seg(x.L, 0.15, 0.32)) * (1 - sm(seg(x.L, 0.75, 0.9))) + sm(seg(x.L, 1.15, 1.3)); LEO.setFace({ eyes: 'tired', look: [-0.95 * g1, 0.35 * g1] });
    shot(x, headP(LEO, 0.05), V(-1, 0.0, 0.12), 2.9, 38, { push: 0.1, orb: 0.03 }); x.focus = 2.9; return s; });
  // ... — over his shoulder: what he looks at, far across the square
  at(53.30, 'mesmolugar', x => { const s = Z; leoAt(x, s); LEO.noFrame = true; LEO.setFace({ eyes: 'tired', look: [-0.95, 0.35] }); const h = headP(LEO, 0.2);
    camPath(x, h.clone().add(V(1.6, 0.6, 1.0)), h.clone().add(V(1.3, 0.8, 0.8)), V(0, 30, -32), V(0, 31, -32), 30); x.focus = 46; return s; });
  // "a torre do relógio." — the clock tower from below, tilting up to the clock face
  at(54.49, 'torre', x => { const s = Z; camPath(x, V(9, 2.0, -9), V(7.5, 3.0, -12), V(0, 18, -30), V(0, 31, -30), 50); return s; });
  // "E os outros NPCs faziam igual." — the ice-cream man's eyes slide toward the tower...
  at(55.68, 'outros', x => { x.noBg = true; const s = Z; put(x, s, SORV, PZ.vendor.x, PZ.vendor.z, 0); talk(SORV, x.t); const g1 = sm(seg(x.L, 0.25, 0.45)); SORV.setFace({ eyes: 'tired', mouth: 'flat', look: [0.9 * g1, 0.5 * g1] }); SORV.head.rotation.y += 0.25 * g1; TAG(x, s, SORV);
    shot(x, headP(SORV, 0.1), V(-0.2, 0.02, 1), 4.6, 40, { push: 0.12, orb: 0.05 }); return s; });
  // ... and the mayor's too
  at(56.89, 'igual', x => { const s = Z; put(x, s, MAYOR, PZ.mayor.x, PZ.mayor.z, Math.PI / 2); talk(MAYOR, x.t); const g1 = sm(seg(x.L, 0.1, 0.3)); MAYOR.setFace({ eyes: 'tired', mouth: 'smile', look: [-0.9 * g1, 0.45 * g1] }); MAYOR.head.rotation.y += -0.3 * g1; TAG(x, s, MAYOR);
    shot(x, headP(MAYOR, 0.1), V(1, 0.02, 0.1), 4.6, 40, { push: 0.14, orb: 0.06 }); return s; });
  at(57.69, 'quinta', x => dayFlip(x, 'QUARTA', 'QUINTA'));
  // "eu parei de ouvir só a primeira frase de cada um." — HE leans in next to Léo, hand by his ear, listening hard
  at(59.00, 'ouvir', x => { const s = Z; leoAt(x, s); npcTalk(LEO, x.t); TAG(x, s, LEO); LEO.noFrame = true; put(x, s, N, 33.2, -2.3, facing(V(33.2, 0, -2.3), PZ.leo)); alive(N, x.t); pose15(N, 'listen', gestW(x.L, 0.1, 9), x.t); lookTo(N, headP(LEO), 0.3);
    shot(x, headP(N, -0.3), dirOf(N, 0.95, 0.06), 7.6, 42, { push: 0.13, orb: 0.06 }); return s; });
  // ... the bubble: past the first dot, the 2nd and 3rd light up — there's MORE
  at(60.26, 'primeira', x => { const s = Z; leoAt(x, s); npcTalk(LEO, x.t); TAG(x, s, LEO); LEO.noFrame = true; const b = BUB(x, s, LEO, 0.6 + 1.0 * seg(x.L, 0.35, 0.45) + 1.0 * seg(x.L, 0.8, 0.9), 1, { col: '#3ad86a' }); sparks(x, s, b.position, { r: 1.3, up: 1.2, size: 0.2, amt: seg(x.L, 0.3, 0.6), col: '#c8ffd8' });
    shot(x, b.position.clone().add(V(0, -0.6, -0.4)), V(-1, 0.02, 0.25), 7.0, 40, { push: 0.15, orb: 0.05, punch: 0.8, pk: 0.18 }); return s; });
  // "O guarda, sem correr no corredor." — the corridor: HE stands by the guard, listening carefully this time
  at(61.79, 'guarda2', x => { const s = HA; put(x, s, GUARD, -4.0, -2.0, Math.PI / 2 - 0.25); npcTalk(GUARD, x.t); pose15(GUARD, 'pointAt', gestW(x.L, 0.65, 9), x.t); TAG(x, s, GUARD);
    put(x, s, N, -0.5, 1.2, facing(V(-0.5, 0, 1.2), V(-4.0, 0, -2.0))); alive(N, x.t); pose15(N, 'listen', gestW(x.L, 0.2, 9), x.t); lookTo(N, headP(GUARD), 0.4);
    shot(x, headP(GUARD, -0.9).lerp(headP(N, -0.6), 0.5), V(0.64, 0.12, -0.76), 14, 44, { push: 0.12, orb: 0.05 }); return s; });
  // "A escada fica atrás da porta azul." — the tower's BLUE DOOR (over the little iron fence), push in
  at(63.87, 'portaazul', x => { const s = Z; camPath(x, V(1.6, 6.4, -15.5), V(0.8, 5.8, -19.0), V(0, 4.0, -28.5), V(0, 4.0, -28.5), 40); x.focus = 10; return s; });
  // "Cuidado com o sétimo degrau." — inside the tower: the staircase, the 7th step cracked; a pebble drops on it, it creaks and puffs dust
  at(65.98, 'setimo', x => { const s = TI; const x7 = STAIR.x0 + 6.5 * STAIR.w; const pb = P.pebble; s.add(pb); const k = seg(x.L, 0.25, 0.6); pb.position.set(x7 + 0.2, 8.6 - 3.2 * k * k, STAIR.z + 0.6); if (k >= 1) pb.position.y = 5.6 - 0.12 + 0.16 + 0.15 * Math.abs(Math.sin((x.L - 0.6) * 12)) * Math.exp(-(x.L - 0.6) * 5);
    const st = TI.userData.steps[6]; st.position.y = 5.6 / 2 - 0.12 - 0.05 * Math.sin(Math.PI * seg(x.L, 0.6, 0.9)); if (x.L > 0.6) puff(x, s, V(x7, 5.6, STAIR.z + 1.25), seg(x.L, 0.6, 1.4), 0.6, { col: '#d8b890', amt: 0.6, flat: true }); TI.userData.glow7.intensity = 6 + 4 * Math.sin(x.t * 8);
    camPath(x, V(x7 - 5.0, 8.6, 3.2), V(x7 - 3.4, 7.6, 1.6), V(x7, 5.4, STAIR.z), V(x7, 5.3, STAIR.z), 42); x.focus = 6; return s; });
  // "O sorveteiro, quer de qual sabor?" — HE at the cart, listening; the ice-cream man answers
  at(67.72, 'sorv2', x => { const s = Z; put(x, s, SORV, PZ.vendor.x, PZ.vendor.z, 0); npcTalk(SORV, x.t); TAG(x, s, SORV); put(x, s, N, -9.3, -8.6, -Math.PI / 2 + 0.6); alive(N, x.t); pose15(N, 'listen', gestW(x.L, 0.2, 9), x.t, { mirror: true }); lookTo(N, headP(SORV), 0.5);
    shot(x, headP(SORV, -0.8).lerp(headP(N, -0.6), 0.45), V(0.35, 0.2, 1), 11.5, 44, { push: 0.12, orb: 0.05 }); return s; });
  // "A chave tá na casquinha de morango." — insert: he lifts the strawberry cone; a golden glint flashes inside
  at(69.49, 'chave', x => { const s = Z; put(x, s, SORV, PZ.vendor.x, PZ.vendor.z, 0); npcTalk(SORV, x.t); SORV.noFrame = true; handTo(SORV, 'R', V(PZ.vendor.x - 0.45, 3.0 + 0.04 * Math.sin(x.t * 2.0), PZ.vendor.z + 1.55), 1); const cn = P.cone; s.add(cn); holdCone(x, cn, SORV, 'R');
    const gl = Math.max(0, Math.sin(Math.PI * seg(x.L, 0.05, 0.6))) + Math.max(0, Math.sin(Math.PI * seg(x.L, 1.3, 1.9))); sparks(x, s, cn.position.clone().add(V(0, 0.75, 0)), { r: 0.4, up: 0.6, size: 0.12, amt: gl, col: '#ffe060' }); bloom.strength = 0.2 + 0.3 * gl;
    shot(x, cn.position.clone().add(V(0, 0.75, 0)).lerp(headP(SORV, -0.2), 0.35), V(0.3, 0.1, 1), 4.4, 38, { push: 0.15, orb: 0.06, punch: 1.34, pk: 0.18 }); x.focus = 3.4; return s; });
  // "Não deixa derreter." — insert: the sun beats down, the pink scoop starts to drip
  at(71.48, 'derreter', x => { x.noBg = true; const s = Z; put(x, s, SORV, PZ.vendor.x, PZ.vendor.z, 0); SORV.noFrame = true; robo(SORV, x.t); handTo(SORV, 'R', V(PZ.vendor.x - 0.45, 3.0 + 0.04 * Math.sin(x.t * 2.0), PZ.vendor.z + 1.55), 1); const cn = P.cone; s.add(cn); holdCone(x, cn, SORV, 'R'); cn.set({ melt: seg(x.L, 0.0, 1.2) }); warm(1.4); bloom.strength = 0.45;
    shot(x, cn.position.clone().add(V(0, 0.7, 0)).lerp(headP(SORV, -0.2), 0.3), V(-0.3, 0.2, 1), 3.4, 38, { push: 0.15, orb: -0.06 }); x.focus = 2.8; return s; });
  // "O prefeito, boa tarde, cidadãos." — HE at the foot of the podium listening; the mayor waves on "boa tarde"
  at(72.76, 'prefeito2', x => { const s = Z; put(x, s, MAYOR, PZ.mayor.x, PZ.mayor.z, Math.PI / 2); npcTalk(MAYOR, x.t); const w = gestW(x.L, 0.8, 9); pose15(MAYOR, 'waveR', w, x.t); MAYOR.armR.piv.rotation.z += 0.18 * Math.sign(Math.sin(x.t * 6)) * w; TAG(x, s, MAYOR);
    put(x, s, N, -35.0, -1.6, facing(V(-35.0, 0, -1.6), PZ.mayor) + 1.4); alive(N, x.t); pose15(N, 'listen', gestW(x.L, 0.2, 9), x.t); lookTo(N, headP(MAYOR), 0.6);
    shot(x, headP(MAYOR, -1.2).lerp(headP(N, -0.6), 0.45), V(1, 0.15, 0.4), 14.5, 44, { push: 0.12, orb: 0.05 }); return s; });
  // "O relógio prende a gente." — purple threads shoot out of the clock to the NPCs' heads (the ice-cream man in front)
  at(74.92, 'prende', x => { const s = Z; put(x, s, SORV, PZ.vendor.x, PZ.vendor.z, 0); robo(SORV, x.t); SORV.noFrame = true; TAG(x, s, SORV); put(x, s, A[2], -4.5, -12, 0.3); robo(A[2], x.t, 0.4); TAG(x, s, A[2]); A[2].noFrame = true; put(x, s, A[1], 5.5, -13.5, -0.3); robo(A[1], x.t, 0.7); TAG(x, s, A[1]); A[1].noFrame = true;
    const k = eo(seg(x.L, 0.08, 0.7)); s.add(P.threads); P.threads.set([[CLK, headP(SORV, 0.5)], [CLK, headP(A[2], 0.5)], [CLK, headP(A[1], 0.5)]], k, x.t); tint(0.95, 0.9, 1.08); bloom.strength = 0.35;
    shot(x, V(-3, 11, -16), V(0.15, -0.22, 1), 24, 46, { push: 0.1, orb: 0.03 }); return s; });
  // "Pare os ponteiros." — the clock face, hands ticking, fast push-in
  at(76.74, 'ponteiros', x => { const s = Z; const m = 10 + Math.floor(x.L * 2) * 1 + eo(((x.L * 2) % 1) * 4) * 1; ZD.setClock(10 + m / 60, m, 0.1); shot(x, CLK, V(0.05, -0.08, 1), 11, 40, { push: 0.18, punch: 0.04, pk: 0.2 }); x.noBg = true; return s; });
  // "Eles não tinham perdido a consciência." — close on LÉO: his eyes move to us, a single tear
  at(77.92, 'consciencia', x => { const s = Z; leoAt(x, s, { awake: true }); TAG(x, s, LEO); const g1 = sm(seg(x.L, 0.3, 0.7)); LEO.setFace({ eyes: g1 > 0.5 ? 'sad' : 'tired', mouth: 'flat', tears: sm(seg(x.L, 0.9, 1.5)), look: [0, 0] }); lookTo(LEO, camera.position, 0.25 * g1);
    shot(x, headP(LEO, 0.1), V(-1, 0.02, 0.05), 4.2, 40, { push: 0.12, orb: 0.04 }); return s; });
  // "Estavam presos." — LÉO tries to move: purple threads hold his wrists and head from above like a puppet
  at(79.85, 'presos', x => { const s = Z; leoAt(x, s, { awake: true }); TAG(x, s, LEO); LEO.setFace({ eyes: 'squeeze', mouth: 'grimace', sweat: 1 }); const st = 0.5 + 0.5 * Math.sin(x.t * 7);
    handTo(LEO, 'R', headP(LEO).add(V(-0.6, 0.6 + 0.15 * st, -1.6)), 0.85); handTo(LEO, 'L', headP(LEO).add(V(-0.6, 0.5 + 0.15 * (1 - st), 1.6)), 0.85); shake(LEO, 0.03, x.t);
    s.add(P.threads); P.threads.set([[V(20, 40, -30), palm(LEO, 'R')], [V(20, 40, 10), palm(LEO, 'L')], [V(20, 44, -12), headP(LEO, 0.7)]], 1, x.t); bloom.strength = 0.35; tint(0.94, 0.9, 1.1);
    shot(x, headP(LEO, -0.6), V(-1, -0.35, 0.2), 9.2, 46, { push: 0.12, orb: 0.05 }); return s; });
  // "E cada um usava as únicas três frases" — list: the ice-cream man (bubble) ...
  at(80.78, 'cadaum1', x => { const s = Z; put(x, s, SORV, PZ.vendor.x, PZ.vendor.z, 0); npcTalk(SORV, x.t); TAG(x, s, SORV); BUB(x, s, SORV, 1 + (x.L * 3.3) % 3, 1, { pop: seg(x.L, 0, 0.25) }); shot(x, headP(SORV, 0.3), V(0.3, 0.06, 1), 7.4, 42, { push: 0.14, orb: 0.06 }); return s; });
  // ... the mayor ...
  at(81.72, 'cadaum2', x => { const s = Z; put(x, s, MAYOR, PZ.mayor.x, PZ.mayor.z, Math.PI / 2); npcTalk(MAYOR, x.t); TAG(x, s, MAYOR); BUB(x, s, MAYOR, 1 + (x.L * 3.3) % 3, 1, { pop: seg(x.L, 0, 0.25) }); shot(x, headP(MAYOR, 0.3), V(1, 0.06, 0.35), 7.4, 42, { push: 0.14, orb: 0.06 }); return s; });
  // ... LÉO: all three dots light at once
  at(82.60, 'cadaum3', x => { const s = Z; leoAt(x, s); npcTalk(LEO, x.t); TAG(x, s, LEO); BUB(x, s, LEO, x.L < 0.3 ? 1 + (x.L * 3.3) % 3 : 3, 1, { pop: seg(x.L, 0, 0.25) }); shot(x, headP(LEO, 0.3), V(-1, 0.06, 0.3), 7.4, 42, { push: 0.14, orb: 0.06 }); return s; });
  // "que tinha pra pedir ajuda." — LÉO slowly lifts his hand toward us, pleading eyes
  at(83.43, 'ajuda', x => { const s = Z; leoAt(x, s, { awake: true }); TAG(x, s, LEO); pose15(LEO, 'reachOut', eio(seg(x.L, 0.1, 1.0)) * 0.9, x.t); LEO.setFace({ eyes: 'sad', mouth: 'frown', tears: 1, brow: -1 });
    shot(x, headP(LEO, -0.4), V(-1, 0.05, 0.08), 6.6, 44, { push: 0.12, orb: 0.03 }); x.focus = 6.6; return s; });
  // "Juntas," — night, HIS room: the cork board — the 4 clue cards pop on (door, 7th step, strawberry, hands)
  at(84.83, 'juntas', x => { const s = RM; tint(0.95, 0.96, 1.06); const B = RM.userData.board; B.set(0, seg(x.L, 0.05, 0.75)); put(x, s, N, 3.4, -4.6, 0.75); alive(N, x.t); lookTo(N, V(7.9, 8.2, -8.6), 0.9); N.setFace({ eyes: 'wide', mouth: 'o' }); N.noFrame = true;
    camPath(x, V(1.0, 8.0, 5.0), V(2.0, 8.2, 3.6), V(7.9, 7.6, -8.4), V(7.6, 7.6, -8.4), 40); x.focus = 13; return s; });
  // "elas formavam um plano." — the red strings connect them in order; HE turns to us with a fist up
  at(85.77, 'plano', x => { const s = RM; tint(0.95, 0.96, 1.06); const B = RM.userData.board; B.set(seg(x.L, 0.0, 0.8), 1); put(x, s, N, 3.4, -4.6, 0.75); alive(N, x.t); const tr = sm(seg(x.L, 0.75, 1.05)); lookTo(N, V(7.9, 8.2, -8.6), 0.9 * (1 - tr)); N.root.rotation.y = mix(0.75, 0.2, tr);
    pose15(N, 'fistUp', gestW(x.L, 0.95, 9), x.t, { mirror: true }); N.setFace(tr > 0.5 ? { eyes: 'angry', mouth: 'grin', brow: 0.6 } : { eyes: 'normal', mouth: 'smile' });
    shot(x, headP(N, -0.8).lerp(V(7.9, 7.6, -8.4), 0.25), V(-0.5, 0.12, 1), 12.5, 44, { push: 0.12, orb: 0.04 }); return s; });
  at(87.14, 'sexta', x => dayFlip(x, 'QUINTA', 'SEXTA'));
  // "eu pedi uma casquinha de morango." — HE at the cart points at the pink tub; the vendor hands him the cone
  at(87.93, 'pedi', x => { const s = Z; put(x, s, SORV, -11.3, PZ.vendor.z, 0); robo(SORV, x.t); TAG(x, s, SORV); put(x, s, N, -7.9, -9.5, -Math.PI / 2 + 0.6); alive(N, x.t); N.setFace({ eyes: 'happy', mouth: 'grin' }); lookTo(N, headP(SORV), 0.5);
    const HO = V(-9.75, 3.7, -9.95); const give = sm(seg(x.L, 0.45, 0.95)), take = sm(seg(x.L, 0.8, 1.05)); pose15(N, 'pointAt', gestW(x.L, 0.0, 0.6), x.t);
    const back = sm(seg(x.L, 1.15, 1.5)); handTo(SORV, 'L', HO.clone().add(V(-0.25 * (1 - give + back), 0, -0.05 * (1 - give + back))), 1); handTo(N, 'R', HO.clone().add(V(0.25 + 0.5 * (1 - take), -0.15 + 0.3 * (1 - take), 0.15 + 0.6 * (1 - take))), take); N.noCollide = new Set(['sorveteiro']); SORV.noCollide = new Set(['narrador']);
    const cn = P.cone; s.add(cn); const HB = { sorveteiro: 'L', narrador: 'R' }; if (x.L < 1.05) holdCone(x, cn, SORV, 'L', HB); else holdCone(x, cn, N, 'R', HB);
    shot(x, headP(SORV, -0.8).lerp(headP(N, -0.6), 0.5), V(0.35, 0.2, 1), 11.5, 44, { push: 0.12, orb: 0.05 }); return s; });
  // "Dentro, tinha uma chave." — insert in HIS hand: the scoop tips back on a hinge... a golden key inside; sparkle on "chave"
  at(89.66, 'dentro', x => { const s = Z; put(x, s, N, -12.6, -2.6, Math.PI); alive(N, x.t, 0.4); N.noFrame = true; N.setFace({ eyes: 'shock', mouth: 'o', look: [0, -1] }); N.head.rotation.x += 0.12;
    handTo(N, 'R', V(-12.75, 3.05, -4.05), 1); const cn = P.cone; s.add(cn); holdCone(x, cn, N, 'R'); cn.set({ open: eio(seg(x.L, 0.2, 0.7)) }); const top = cn.localToWorld(V(0, 1.3, 0)); const k = seg(x.L, 0.8, 1.3); sparks(x, s, top.clone().add(V(0, 0.35, 0)), { r: 0.35, up: 0.5, size: 0.12, amt: Math.sin(Math.PI * k), col: '#ffe060' }); bloom.strength = 0.25 + 0.3 * Math.sin(Math.PI * k);
    camPath(x, top.clone().add(V(0.9, 0.9, -2.6)), top.clone().add(V(0.6, 0.8, -1.9)), top.clone().add(V(0, 0.15, 0)), top.clone().add(V(0, 0.2, 0)), 40); x.focus = 2.2; return s; });
  // "Às sete," — dusk: the tower clock, lit from inside, reads 7:00
  at(91.07, 'assete2', x => { const s = Z; dusk(1, 7, 0); shot(x, CLK, V(-0.12, -0.12, 1), 14, 40, { push: 0.18, orb: 0.04 }); x.noBg = true; return s; });
  // "fui pro portão da torre" — dusk: HE walks up to the iron gate of the tower and pushes it open
  at(91.72, 'portaotorre', x => { const s = Z; dusk(1, 7, 1); put(x, s, N, 1.2, -18, Math.PI); walkPath(N, x.L, 0, 0.75, [1.6, -18.2], [1.0, -22.8]); alive(N, x.t); N.setFace({ eyes: 'normal', mouth: 'flat', brow: 0.4 });
    const op = sm(seg(x.L, 0.65, 1.15)); ZD.gate.set(op); if (x.L > 0.6) handTo(N, 'L', V(-0.6, 3.0, -24.6 - 0.8 * op), 1 - sm(seg(x.L, 1.0, 1.2))); N.allowObst = new Set(['portao-torre']);
    shot(x, headP(N, -1.2), V(0.45, 0.25, 1), 9.5, 44, { push: 0.12, orb: 0.05 }); return s; });
  // "sem contar pra ninguém." — inside the fence he glances back over his shoulder, finger on his lips
  at(92.98, 'semcontar', x => { const s = Z; dusk(1, 7, 2); ZD.gate.set(1); put(x, s, N, 0.4, -26.2, Math.PI); alive(N, x.t); const lb = sm(seg(x.L, 0.1, 0.45)); N.root.rotation.y += 2.3 * lb; pose15(N, 'shh', gestW(x.L, 0.35, 9), x.t); N.setFace({ eyes: 'normal', mouth: 'smallo', look: [0, 0], brow: 0.3 });
    shot(x, headP(N, -0.3), V(0.5, 0.1, 1), 6.2, 42, { push: 0.12, orb: 0.05 }); return s; });
  // "Achei a porta azul." — he turns the golden key in the blue door; it swings in, warm light spills out
  at(94.52, 'achei', x => { x.noBg = true; const s = Z; dusk(1, 7, 3); ZD.gate.set(1); const op = sm(seg(x.L, 0.45, 1.1)); ZD.towerDoor.set(op); put(x, s, N, 1.1, -26.3, Math.PI); alive(N, x.t); N.setFace({ eyes: 'happy', mouth: 'smile' });
    const kk = P.key; s.add(kk); kk.scale.setScalar(0.9); const kp = V(1.55, 3.67, -28.2); handTo(N, 'R', kp.clone().add(V(0, -0.05, 0.35)), 1 - op); kk.position.copy(kp); kk.rotation.set(Math.PI / 2, 0, -1.2 * sm(seg(x.L, 0.15, 0.4))); kk.visible = op < 0.3;
    sparks(x, s, V(0, 4.0, -29.5), { r: 2.0, up: 2.0, size: 0.25, amt: op, col: '#ffd890' }); bloom.strength = 0.25 + 0.2 * op;
    shot(x, headP(N, -0.6), V(1, 0.1, 0.35), 7.5, 44, { push: 0.12, orb: 0.04 }); return s; });
  // "Pulei o sétimo degrau." — side view of the stairs: he climbs, JUMPS over the cracked 7th step and lands on the 8th
  at(95.73, 'pulei', x => { const s = TI; put(x, s, N, 0, STAIR.z + 1.25, Math.PI / 2); N.allowObst = new Set(['degrau', 'degrau-7', 'patamar']); const xc = i => STAIR.x0 + (i - 0.5) * STAIR.w; let px, py;
    const L = x.L; if (L < 0.42) { const k = L / 0.42 * 2; const i = 4 + Math.floor(k), f = k % 1; px = mix(xc(i), xc(i + 1), f); py = mix(i, i + 1, sm(f)) * STAIR.rise + 0.25 * Math.sin(Math.PI * f); walkPath(N, L, 0, 0.42, [xc(4), STAIR.z + 1.25], [xc(6), STAIR.z + 1.25], { linear: true }); }
    else if (L < 0.82) { const f = (L - 0.42) / 0.4; px = mix(xc(6), xc(8), f); py = mix(6, 8, f) * STAIR.rise + 1.6 * Math.sin(Math.PI * f); crouch(N, 0.25 * Math.sin(Math.PI * f)); pose15(N, 'cheer', 0.25 * Math.sin(Math.PI * f), x.t, { face: false }); N.setFace({ eyes: 'squeeze', mouth: 'grimace' }); }
    else { const f = cl((L - 0.82) / 0.66 * 2, 0, 2); const i = 8 + Math.floor(Math.min(f, 1.999)), ff = Math.min(f, 1.999) % 1; px = mix(xc(i), xc(i + 1), ff); py = mix(i, i + 1, sm(ff)) * STAIR.rise + 0.25 * Math.sin(Math.PI * ff); walkPath(N, L, 0.82, 1.48, [xc(8), STAIR.z + 1.25], [xc(10), STAIR.z + 1.25], { linear: true }); crouch(N, 0.3 * Math.max(0, 1 - (L - 0.82) / 0.15)); N.setFace({ eyes: 'happy', mouth: 'grin' }); }
    N.root.position.set(px, py, STAIR.z + 1.25); N.root.rotation.y = Math.PI / 2; alive(N, x.t); TI.userData.glow7.intensity = 6 + 4 * Math.sin(x.t * 8);
    camAt(x, V(px - 0.8, py + 4.2, 6.2), V(px + 0.6, py + 3.2, STAIR.z), 46); return s; });
  // "E lá em cima," — the clock room: huge gears turning, the back of the glowing clock face; he walks toward it
  at(97.21, 'lacima', x => { const s = MRM; MRM.userData.gears.forEach(([g, r], i) => { g.rotation.z = (i % 2 ? -1 : 1) * x.t * 1.2 / r; }); put(x, s, N, -6, -1.5, 0.55); walkPath(N, x.L, 0, 0.9, [-6, -1.5], [-3.6, 2.2]); alive(N, x.t); N.setFace({ eyes: 'wide', mouth: 'o' }); lookTo(N, MR.face, 0.4);
    shot(x, headP(N, -0.4), V(1, 0.15, -0.05), 9.5, 44, { push: 0.12, orb: 0.06 }); return s; });
  // "segurei os ponteiros" — outside, on the ledge under the giant clock at dusk: he reaches up and GRABS the hands
  const LEDGE = V(-3.9, TW.ledgeY, TW.ledgeZ); const HANDP = (r, ang) => V(TW.x + Math.sin(ang) * r, TW.clockY + Math.cos(ang) * r, TW.front + 0.33);
  const clockAt = (x, ang) => { ZD.setDusk(1); for (const c_ of ZD.clocks) { c_.minH.rotation.z = -ang; c_.hourH.rotation.z = -ang + 0.02; } };
  at(98.11, 'segurei', x => { const s = Z; const ang = 3.88 + 0.06 * (1 - sm(seg(x.L, 0, 0.4))); dusk(1); clockAt(x, ang); put(x, s, N, LEDGE.x, LEDGE.z, Math.PI / 2, LEDGE.y); N.allowObst = new Set(['beiral', 'torre']); alive(N, x.t);
    const g = eo(seg(x.L, 0.0, 0.35)); handTo(N, 'L', HANDP(2.9, ang).add(V(0, 0, 0.3)), g); handTo(N, 'R', HANDP(2.2, ang).add(V(0, 0, 0.34)), g); x.noBg = true; N.setFace({ eyes: 'angry', mouth: 'grimace', brow: 0.8 }); lookTo(N, HANDP(2.5, ang), 0.6);
    shot(x, headP(N, -0.2), V(1, -0.25, 0.9), 9.0, 46, { push: 0.12, orb: 0.04 }); return s; });
  // "com as duas mãos." — close on his two hands gripping the iron hand; it strains, sparks from the shaft
  at(99.10, 'duasmaos', x => { const s = Z; const ang = 3.88 + 0.01 * Math.sin(x.t * 30) * (1 - seg(x.L, 0, 1.3)); dusk(1); clockAt(x, ang); put(x, s, N, LEDGE.x, LEDGE.z, Math.PI / 2, LEDGE.y); N.allowObst = new Set(['beiral', 'torre']); alive(N, x.t); N.noFrame = true;
    handTo(N, 'L', HANDP(2.9, ang).add(V(0, 0, 0.3)), 1); handTo(N, 'R', HANDP(2.2, ang).add(V(0, 0, 0.34)), 1); N.torso.rotation.z += 0.03 * Math.sin(x.t * 35); N.setFace({ eyes: 'squeeze', mouth: 'grimace', sweat: 1 });
    sparks(x, s, V(0, TW.clockY, TW.front + 0.5), { r: 0.9, up: 1.2, size: 0.25, amt: 1, col: '#ffc860', speed: 0.9 }); bloom.strength = 0.4;
    shot(x, HANDP(2.55, ang).add(V(-0.3, -0.2, 0)), V(0.75, -0.1, 1), 4.6, 40, { push: 0.14, orb: 0.05 }); x.focus = 4.6; return s; });
  // "O relógio parou." — wide on the tower at dusk: on "parou" the hands freeze, a golden shock-wave ring blasts out over the town
  at(100.39, 'parou', x => { const s = Z; dusk(1); clockAt(x, 3.88); put(x, s, N, LEDGE.x, LEDGE.z, Math.PI / 2, LEDGE.y); N.allowObst = new Set(['beiral', 'torre']); N.noFrame = true; handTo(N, 'L', HANDP(2.9, 3.88).add(V(0, 0, 0.3)), 1); handTo(N, 'R', HANDP(2.2, 3.88).add(V(0, 0, 0.34)), 1);
    const a = 0.65; ringFx(x, s, CLK.clone().add(V(0, 0, 0.6)), seg(x.L, a, a + 0.8), 70); flash(x, a, 0.35, 0.25); bloom.strength = 0.3 + 0.4 * (1 - seg(x.L, a, a + 0.6)) * (x.L > a ? 1 : 0);
    shot(x, V(0, 24, -28), V(0.1, -0.12, 1), 40, 46, { push: 0.08 }); return s; });
  // "Lá embaixo," — from the ledge, looking straight down at the square at dusk
  at(101.51, 'embaixo', x => { const s = Z; dusk(1); clockAt(x, 3.88); put(x, s, SORV, PZ.vendor.x, PZ.vendor.z, 0); robo(SORV, x.t); SORV.noFrame = true; camPath(x, V(-1.5, 28.5, -25.5), V(-1.6, 27.5, -24.5), V(-9, 0, -6), V(-10, 0, -6), 48); x.noBg = true; return s; });
  // "o sorveteiro piscou." — the ice-cream man BLINKS... his eyes come alive, the grey tag turns green with a sparkle; he looks around
  at(102.29, 'piscou', x => { const s = Z; dusk(1); clockAt(x, 3.88); put(x, s, SORV, PZ.vendor.x, PZ.vendor.z, 0); alive(SORV, x.t, 0.6); const a = 0.68; const bl = x.L > a && x.L < a + 0.14;
    SORV.setFace(x.L < a ? { eyes: 'tired', mouth: 'flat' } : bl ? { eyes: 'closed', mouth: 'flat' } : { eyes: 'wide', mouth: 'o', look: [0.5 * Math.sin(x.t * 3), 0] }); if (x.L > a + 0.14) SORV.head.rotation.y += 0.3 * Math.sin((x.L - a) * 5);
    const al = sm(seg(x.L, a + 0.15, a + 0.4)); TAG(x, s, SORV, 1, 1, { alive: al }); if (al > 0) sparks(x, s, headP(SORV, 2.0), { r: 1.0, up: 1.0, size: 0.2, amt: Math.sin(Math.PI * al), col: '#9affb0' });
    shot(x, headP(SORV, 0.3), V(0.2, 0.02, 1), 5.4, 40, { push: 0.12, orb: 0.05 }); return s; });
  // "O prefeito sentou na calçada" — the mayor walks down and sits on the curb, worn out
  at(103.49, 'sentou', x => { const s = Z; dusk(1); clockAt(x, 3.88); put(x, s, MAYOR, PZ.curb.x, PZ.curb.z + 0.2, 0); const w = eio(seg(x.L, 0.45, 1.25)); sit15(MAYOR, 1.1, w); MAYOR.allowObst = new Set(['meio-fio']); if (w > 0.6) lap(MAYOR, (w - 0.6) / 0.4); alive(MAYOR, x.t, 0.6); MAYOR.setFace({ eyes: 'sad', mouth: 'wavy', brow: -0.6 }); TAG(x, s, MAYOR, 1, 1, { alive: 1 });
    shot(x, headP(MAYOR, -1.0), V(0.4, 0.1, 1), 9.2, 44, { push: 0.12, orb: 0.05 }); return s; });
  // "e chorou." — close: he cries (blue tear rivers), hands to his face
  at(105.25, 'chorou', x => { const s = Z; dusk(1); put(x, s, MAYOR, PZ.curb.x, PZ.curb.z + 0.2, 0); sit15(MAYOR, 1.1, 1); MAYOR.allowObst = new Set(['meio-fio']); pose15(MAYOR, 'coverFace', gestW(x.L, 0.0, 9), x.t); MAYOR.setFace({ eyes: 'closed', mouth: 'frown', cry: 1, brow: -1 }); TAG(x, s, MAYOR, 1, 1, { alive: 1 });
    shot(x, headP(MAYOR, -0.2), V(0.3, 0.05, 1), 5.4, 40, { push: 0.15, orb: 0.04 }); return s; });
  // "E no portão," — the school gate at dusk: LÉO still standing there... his tag flickers grey -> green
  at(105.92, 'portao3', x => { const s = Z; dusk(1); clockAt(x, 3.88); leoAt(x, s); LEO.setFace({ eyes: 'tired', mouth: 'flat' }); const al = sm(seg(x.L, 0.3, 0.7)); TAG(x, s, LEO, 1, 1, { alive: al }); if (al > 0) sparks(x, s, headP(LEO, 1.9), { r: 1.0, size: 0.2, amt: Math.sin(Math.PI * al), col: '#9affb0' });
    shot(x, headP(LEO, -1.3), V(-1, 0.25, 0.45), 14, 44, { push: 0.12, orb: 0.04 }); return s; });
  // "o Léo esfregou os olhos" — close: he rubs his eyes with both fists, like waking up
  at(106.82, 'esfregou', x => { const s = Z; dusk(1); leoAt(x, s, { awake: true }); const w = gestW(x.L, 0.05, 1.05); pose15(LEO, 'rubEyes', w, x.t); if (w > 0.3) { handTo(LEO, 'R', headP(LEO).add(V(-0.05 * Math.sin(x.t * 9), 0.06 * Math.cos(x.t * 9), 0)).add(V(-0.95, 0.02, -0.25)), 0); } TAG(x, s, LEO, 1, 1, { alive: 1 }); if (x.L > 1.05) LEO.setFace({ eyes: 'normal', mouth: 'o' });
    LEO.head.rotation.z += 0.06 * Math.sin(x.t * 9) * w; shot(x, headP(LEO, -0.1), V(-1, 0.05, 0.25), 5.6, 42, { push: 0.13, orb: 0.05 }); return s; });
  // "e disse a primeira frase nova" — HE comes running and skids to a stop in front of him; Léo looks at him... surprised
  at(108.06, 'disse', x => { const s = Z; dusk(1); leoAt(x, s, { awake: true }); alive(LEO, x.t); TAG(x, s, LEO, 1, 1, { alive: 1 }); put(x, s, N, 29, 2, Math.PI / 2); walkPath(N, x.L, 0, 0.75, [29.4, 3.2], [32.8, -3.0], { run: 1 }); alive(N, x.t); breathe(N, x.t, 1.1, 1.5); N.setFace({ eyes: 'wide', mouth: 'o', sweat: 1 }); lookTo(N, headP(LEO), 0.6 * sm(seg(x.L, 0.6, 0.9)));
    lookTo(LEO, headP(N), sm(seg(x.L, 0.5, 0.9))); LEO.setFace({ eyes: 'shock', mouth: 'smallo' });
    if (x.L < 0.6) N.noFrame = true; shot(x, V(34.0, 4.0, -4.6), V(-1, 0.2, 0.3), 12, 44, { push: 0.12, orb: 0.05 }); return s; });
  // "em uma semana." — close on LÉO: a smile spreads, and ONE red heart pops back over his head
  at(109.66, 'nova', x => { const s = Z; dusk(1); leoAt(x, s, { awake: true }); alive(LEO, x.t); TAG(x, s, LEO, 1, 1, { alive: 1, off: 2.75 }); const p = seg(x.L, 0.08, 0.5); LV(x, s, LEO, [{ pop: p }, 0, 0], { off: 1.95 }); LEO.setFace({ eyes: 'happy', mouth: x.L > 0.3 ? 'grin' : 'smile' }); if (p > 0) sparks(x, s, headP(LEO, 1.4), { r: 0.8, size: 0.18, amt: Math.sin(Math.PI * p), col: '#ff8aa8' });
    shot(x, headP(LEO, 0.8), V(-1, 0.02, 0.2), 6.0, 42, { push: 0.13, orb: 0.05 }); return s; });
  // "Demorou, hein?" — LÉO, hands on hips, smirking; HE laughs
  at(111.23, 'demorou', x => { const s = Z; dusk(1); leoAt(x, s, { awake: true }); LEO.root.rotation.y = -Math.PI / 2 - 0.35; alive(LEO, x.t); pose15(LEO, 'hips', gestW(x.L, 0.0, 9), x.t); LEO.setFace({ eyes: 'smug', mouth: 'smirk' }); talk(LEO, x.t, x.L < 0.7 ? 1 : 0); LV(x, s, LEO, [1, 0, 0], { off: 1.95 });
    put(x, s, N, 33.0, -2.4, -Math.PI / 2 - 0.3); alive(N, x.t); pose15(N, 'laugh', gestW(x.L, 0.3, 9), x.t);
    shot(x, headP(LEO, -1.0).lerp(headP(N, -1.0), 0.5), V(-1, 0.18, 0.1), 11.5, 44, { push: 0.12, orb: 0.05 }); return s; });
  // "Nesta cidade," — the square at dusk from above: the stopped clock, lamps on, people talking with the (green-tagged) NPCs
  at(112.19, 'nestacidade2', x => { x.noBg = true; const s = Z; dusk(1); clockAt(x, 3.88); put(x, s, SORV, PZ.vendor.x, PZ.vendor.z, 0); alive(SORV, x.t); talk(SORV, x.t); SORV.setFace({ eyes: 'happy' }); SORV.noFrame = true; TAG(x, s, SORV, 1, 1, { alive: 1 });
    put(x, s, K[1], -12.4, -4.8, Math.PI); alive(K[1], x.t); K[1].noFrame = true; put(x, s, A[2], -2, -10, 0.5); alive(A[2], x.t); talk(A[2], x.t); A[2].noFrame = true; TAG(x, s, A[2], 1, 1, { alive: 1 }); put(x, s, A[0], 1.5, -8, -2.2); alive(A[0], x.t); A[0].noFrame = true; pose15(A[0], 'laugh', 1, x.t);
    camPath(x, V(10, 22, 16), V(9, 25, 20), V(-3, 8, -16), V(-3, 10, -18), 46); return s; });
  // "quem perde todas as vidas vira NPC." — the kid from the beginning: three empty hearts... and his NPC tag
  at(113.21, 'quemperde', x => { const s = Z; dusk(1); const c = K[2]; put(x, s, c, -19.2, 3.0, 0.6); alive(c, x.t); c.setFace({ eyes: 'normal', mouth: 'smile' }); LV(x, s, c, [0, 0, 0], { off: 2.75 }); TAG(x, s, c, 1, 1, { alive: 1, off: 1.95 });
    shot(x, headP(c, 0.9), V(0.42, 0.0, 0.9), 6.8, 42, { push: 0.12, orb: 0.06 }); return s; });
  // "vira NPC." — he turns to a friend and starts chatting and laughing — an NPC who talks
  at(114.78, 'viranpc2', x => { x.noBg = true; const s = Z; dusk(1); const c = K[2]; put(x, s, c, -19.2, 3.0, 0.6); alive(c, x.t); talk(c, x.t); pose15(c, 'laugh', gestW(x.L, 0.5, 9), x.t); TAG(x, s, c, 1, 1, { alive: 1 });
    put(x, s, K[0], -15.4, 1.0, 0.6); lookTo(c, headP(K[0]), 0.5); lookTo(K[0], headP(c), 0.5); alive(K[0], x.t, 1, 2); K[0].setFace({ eyes: 'happy', mouth: 'grin' }); K[0].noFrame = true;
    shot(x, headP(c, -0.6).lerp(headP(K[0], -0.6), 0.4), dirOf(c, 0.25, 0.15), 12, 44, { push: 0.12, orb: 0.05 }); return s; });
  // "Mas nenhum NPC" — the ice-cream man serves a kid, chatting and laughing for real
  at(116.15, 'nenhum', x => { const s = Z; dusk(1); put(x, s, SORV, PZ.vendor.x, PZ.vendor.z, 0); alive(SORV, x.t); talk(SORV, x.t); pose15(SORV, 'laugh', gestW(x.L, 0.1, 9), x.t); TAG(x, s, SORV, 1, 1, { alive: 1 });
    put(x, s, K[1], -11.0, -4.6, Math.PI - 0.35); alive(K[1], x.t); K[1].setFace({ eyes: 'happy', mouth: 'laugh' }); K[1].noFrame = true;
    shot(x, headP(SORV, -0.8), V(0.75, 0.15, 1), 10, 44, { push: 0.12, orb: 0.05 }); return s; });
  // "parou de tentar falar." — final: LÉO and HIM at the gate, the stopped clock tower glowing behind; they turn to us and wave
  at(117.43, 'falar', x => { const s = Z; dusk(1); clockAt(x, 3.88); put(x, s, LEO, 31.6, -7.9, -Math.PI / 2 - 0.25); put(x, s, N, 31.4, -3.4, -Math.PI / 2 + 0.25); alive(LEO, x.t, 1, 2); alive(N, x.t); LV(x, s, LEO, [1, 0, 0], { off: 1.95 }); TAG(x, s, LEO, 1, 1, { alive: 1, off: 2.75 });
    talk(LEO, x.t, x.L < 0.6 ? 1 : 0); pose15(LEO, 'waveR', gestW(x.L, 0.55, 9), x.t); LEO.setFace({ eyes: 'happy', mouth: 'grin' }); pose15(N, 'wave', gestW(x.L, 0.65, 9), x.t); N.setFace({ eyes: 'happy', mouth: 'grin' });
    LEO.armR.piv.rotation.z += 0.15 * Math.sin(x.t * 9) * gestW(x.L, 0.55, 9); N.armL.piv.rotation.z -= 0.15 * Math.sin(x.t * 9) * gestW(x.L, 0.65, 9);
    shot(x, headP(N, -1.1).lerp(headP(LEO, -1.1), 0.5), V(-1, 0.2, -0.32), 13.5 + 1.5 * eio(x.u), 44, { push: 0.0, orb: 0.04 }); return s; });
  const DUR = 119.09; return { SHOTS: SH, DUR }; }
