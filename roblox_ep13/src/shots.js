// EP13 "Parede invisível" — shot list. Each shot illustrates its phrase literally; cut ~1 frame before the word (onset − 0.04).
// HIS model never changes. Camera ALWAYS alive: push-in ~12%/s + short orbit/drift, punch-in on key words.
import * as THREE from 'three';
import { walkPath, alive, gestW, eio, eo, sm, seg, mix, cl, startle, talk, sit15, reach, springE } from './act.js';
import { pose15, POSE15 } from './poses15.js';
import { SC } from './kit.js';
import { SH, JK, ST, RM } from './sets13.js';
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
  // ======================= EP13 helpers =======================
  const T_ = x => x.t; const fr = v => v - Math.floor(v);
  const place = (s, c, px, pz, ry = 0, y = 0) => { s.add(c.root); c.root.position.set(px, y, pz); c.root.rotation.y = ry; return c; };  // NOT live (inside the live screen)
  const TS = 0.24; const tiny = c => { c.root.scale.setScalar(TS); c.allowObst = new Set(['mesa', 'teclado']); return c; };
  const dirOf = (c, ang = 0, up = 0.12) => V(Math.sin(c.root.rotation.y + ang), up, Math.cos(c.root.rotation.y + ang));
  const ringFx = (x, s, p, k, rmax = 60, face = V(0, 0, 1)) => { const r = P.ring; s.add(r); r.position.copy(p); r.lookAt(p.clone().add(face)); r.scale.setScalar(Math.max(0.01, 0.5 + rmax * eo(k))); r.material.opacity = (1 - k) * (k > 0 ? 1 : 0); };
  const PH = (x, s, ph, c, side = 'R', to = null, o = {}) => { s.add(ph); c.root.updateMatrixWorld(true); const p = palm(c, side); const hp = headP(c, -0.1); const d = (to || hp).clone().sub(p).normalize(); const sc = c.root.scale.y / 1.12;
    ph.position.copy(p).add(V(0, (o.up ?? 0.42) * c.root.scale.y, 0)).addScaledVector(d, 0.14 * sc); ph.userData.holder = c; ph.lookAt(ph.position.clone().add(d)); ph.rotateZ(o.rz || 0); ph.scale.setScalar((o.sc || 1) * sc);
    if (!x.blobs.some(b => b.obj === ph)) x.blobs.push({ obj: ph, center: () => ph.position.clone(), r: 0.3 * sc, allow: new Set([c.name]), allowObst: new Set(['cadeira']) }); return ph; };
  const hitW = (x, W, list, reveal = 0) => W.userData.set(x.t, list, reveal);
  const CUBEC = ['#ffd8a8', '#c83a2a', '#f4f0e8', '#8ad0f4', '#2a5ab0', '#ff9a6a', '#a84a3a', '#f6c25a'].map(c => new THREE.Color(c));
  const _M4 = new THREE.Matrix4(), _Q = new THREE.Quaternion(), _E = new THREE.Euler();
  // cubes flying off the cut line of a dissolver D at progress k (rev: flying IN while rebuilding)
  const cubes = (x, s, D, k, o = {}) => { const im = FX.cubes; s.add(im); const N = o.n || 140, dur = o.dur || 1.2; const b = D.box; const Y0 = Math.max(0, b.min.y), H = b.max.y; let n = 0; const cols = o.cols || CUBEC;
    for (let i = 0; i < N; i++) { const bi = (i + 0.5) / N; const age = o.rev ? (bi - k) * dur : (k - bi) * dur; if (age < 0 || age > 0.9) continue; const h1 = fr(i * 0.618 + 0.13), h2 = fr(i * 0.377 + 0.1), h3 = fr(i * 0.123 + 0.7);
      const y = o.rev ? Y0 + (H - Y0) * bi : H - (H - Y0) * bi; const side = Math.floor(h1 * 4); let px, pz, nx = 0, nz = 0; if (side === 0) { px = mix(b.min.x, b.max.x, h2); pz = b.max.z; nz = 1; } else if (side === 1) { px = mix(b.min.x, b.max.x, h2); pz = b.min.z; nz = -1; } else if (side === 2) { px = b.max.x; pz = mix(b.min.z, b.max.z, h2); nx = 1; } else { px = b.min.x; pz = mix(b.min.z, b.max.z, h2); nx = -1; }
      const a = age; const p = V(px + nx * a * 2.4 + (h3 - 0.5) * a * 1.5, y + a * 3.2, pz + nz * a * 2.4); const sc = (o.size || 0.9) * Math.pow(Math.max(0, 1 - a / 0.9), 0.6) * (0.6 + 0.6 * h3);
      _E.set(a * 5 * h1, a * 4 * h2, a * 3); _Q.setFromEuler(_E); _M4.compose(p, _Q, V(sc, sc, sc)); im.setMatrixAt(n, _M4); im.setColorAt(n, cols[i % cols.length]); n++; }
    im.count = n; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; };
  const dis = (x, s, D, k, o = {}) => { D.set(o.rev ? 1 - k : k); if (k > 0 && k < 1) cubes(x, s, D, k, o); };
  // the cursor facing the camera (tip up-left), size sc
  const cursorAt = (x, s, cu, p, sc, o = {}) => { s.add(cu); cu.position.copy(p); cu.scale.setScalar(sc * (o.click ? 1 - 0.12 * Math.sin(Math.PI * cl(o.click)) : 1)); const cp = o.face || camera.position; cu.lookAt(V(cp.x, p.y, cp.z)); cu.rotateZ(o.rz || 0.12); };
  // man sitting in the office chair (tips back with it): pivot = back wheel line
  const chairSit = (x, s, c, k = 0, o = {}) => { const ch = S.room.userData.chair; ch.userData.set(k); put(x, s, c, RM.chair.x, RM.chair.z, o.ry ?? Math.PI); sit15(c, SC.seat, 1); c.allowObst = new Set(['cadeira']); if (!o.noLap) lap(c, o.lapW ?? 1, 0.3);
    if (k) { const Pv = V(RM.chair.x, 0, RM.chair.z + 1.0); const q = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), k); c.root.position.sub(Pv).applyQuaternion(q).add(Pv); c.root.quaternion.premultiply(q); } return c; };
  const deskP = (px, pz) => V(px, RM.deck, pz);
  const scrP = (u = 0, v = 0) => V(RM.scr.x + u * RM.sw / 2, RM.scr.y + v * RM.sh / 2, RM.scr.z + 0.06);
  const screenView = (x, scene, pos, look, fov = 45) => { x.screen = { scene, pos, look, fov }; };
  const birdsFly = (x, s, list) => list.forEach(([p, yaw, flap, sc], i) => { const b = P.birds[i]; s.add(b); b.position.copy(p); b.rotation.set(0, yaw, 0); b.scale.setScalar(sc || 2.6); b.pose({ t: x.t + i * 0.37, flap, yaw: 0 }); });
  const Wsh = S.shore.userData.wall, Wjk = S.junk.userData.wall, CK = S.junk.userData.crack, ZU = S.city.userData, STU = S.street.userData, RU = S.room.userData;
  const ST_ = S.street, SH_ = S.shore, JK_ = S.junk, CT = S.city, RMs = S.room, OF = S.office;
  const PESC = C.PESC, PAD = C.PAD, VIZ = C.VIZ, RAP = C.RAP, RAP2 = C.RAP2, RAPK = C.RAPK, N2 = C.N2;
  POSE15.cast0 = { arms: c => [[c.armR, c.torso, V(-0.7, 2.9, -0.4)]], torso: [-0.1, 0.3, 0], head: [0, -0.2, 0] };
  POSE15.cast1 = { arms: c => [[c.armR, c.torso, V(-0.45, 2.0, 1.6)]], torso: [0.12, -0.15, 0] };
  POSE15.pressW = { arms: c => [[c.armR, c.torso, V(-0.45, 2.1, 1.75)]], torso: [0.06, 0, 0] };
  POSE15.press2 = { arms: c => [[c.armR, c.torso, V(-0.6, 2.0, 1.7)], [c.armL, c.torso, V(0.6, 2.0, 1.7)]], torso: [0.18, 0, 0], face: { eyes: 'squeeze', mouth: 'grimace', sweat: 1 } };
  POSE15.lookUp = { arms: c => [], head: [-0.55, 0, 0], torso: [-0.08, 0, 0] };
  POSE15.handsHips = { arms: c => [[c.armR, c.torso, V(-0.95, 0.45, 0.25)], [c.armL, c.torso, V(0.95, 0.45, 0.25)]] };
  POSE15.holdPaper = { arms: c => [[c.armR, c.torso, V(-0.72, 1.25, 1.25)], [c.armL, c.torso, V(0.72, 1.25, 1.25)]], head: [0.22, 0, 0] };
  POSE15.holdB = { arms: c => [[c.armR, c.torso, V(-1.55, 0.95, 1.0)]] };
  POSE15.tap = { arms: c => [[c.armR, c.torso, V(-0.3, 2.3, 1.4)]], torso: [0.05, 0, 0] };
  POSE15.armsUp = { arms: c => [[c.armR, c.torso, V(-0.95, 3.3, 0.05)], [c.armL, c.torso, V(0.95, 3.3, 0.05)]], head: [-0.15, 0, 0] };
  POSE15.typeK = { arms: c => [[c.armR, c.torso, V(-0.45, 0.95, 1.55)], [c.armL, c.torso, V(0.45, 0.95, 1.55)]], torso: [0.12, 0, 0], head: [0.1, 0, 0] };
  POSE15.mouseR = { arms: c => [[c.armR, c.torso, V(-1.05, 0.95, 1.5)], [c.armL, c.torso, V(0.6, 0.95, 1.45)]], torso: [0.1, 0, 0] };
  POSE15.flail = { arms: c => [[c.armR, c.torso, V(-1.6, 2.9, 0.6)], [c.armL, c.torso, V(1.6, 2.7, 0.7)]], head: [-0.15, 0, 0], face: { eyes: 'circle', mouth: 'scream' } };
  POSE15.offerL = { arms: c => [[c.armR, c.torso, V(-0.9, 1.4, 1.5)]], torso: [0.15, 0, 0] };
  POSE15.throwJ = { arms: c => [[c.armR, c.torso, V(-0.9, 2.6, 1.2)]], torso: [0.1, -0.3, 0] };
  POSE15.wipe = { arms: c => [[c.armR, c.head, V(-0.1, 0.9, 0.75)]], head: [0.05, 0, 0.08], face: { eyes: 'tired', mouth: 'smile' } };
  POSE15.phoneSit = { arms: c => [[c.armR, c.torso, V(-0.3, 1.3, 0.48)]], head: [0.34, 0, 0] };
  const sunny = () => { tint(1.06, 1.0, 0.92); };
  // ============================== SHOTS ==============================
  // ---- 0.03 "Nesta cidade," — HIM walking on the beach toward the end of the world (camera beyond the wall, receding)
  at(0.03, 'abertura', x => { const s = SH_; x.noBg = true; put(x, s, N, 31, 14, Math.PI / 2); walkPath(N, x.t, 0, 1.25, [30.6, 14.2], [36.4, 14]); alive(N, x.t); N.setFace({ eyes: 'happy', mouth: 'grin' }); lookTo(N, V(42, 6, 13), 0.4);
    put(x, s, K[0], 22, 26, 0.6); walkPath(K[0], x.t, 0, 1.2, [20, 24.5], [24, 27.5]); K[0].noFrame = true; put(x, s, A[2], 14, 30, 2.6); alive(A[2], x.t); A[2].noFrame = true; hitW(x, Wsh, [], 0.05);
    { const hp = headP(N, -0.6); camAt(x, hp.clone().add(V(8.2 - 1.6 * eio(x.u), -0.2, 3.0)), hp.clone().add(V(0, 0.1, 0)), 44); x.focus = 8; } return s; });
  // ---- 1.07 "o mundo acaba numa parede invisível." — palm on the air: the grid ripples out from his hand; pull back = the wall is HUGE
  at(1.07, 'parede', x => { const s = SH_; x.noBg = true; put(x, s, N, 36.4, 14, Math.PI / 2); walkPath(N, x.t, 1.07, 1.55, [36.4, 14], [37.75, 14]); alive(N, x.t); const k = gestW(x.t, 1.75, 9);
    pose15(N, 'pressW', k, x.t); const hp = V(39.98, 2.95, 13.62); if (k > 0.5) handTo(N, 'R', hp, k); N.setFace(x.t < 2.1 ? { eyes: 'normal', mouth: 'smile' } : { eyes: 'wide', mouth: 'o' }); lookTo(N, hp.clone().add(V(0, 1, 0)), 0.5);
    hitW(x, Wsh, [[hp, 2.16, 1], [hp, 2.62, 1.6]], 0.08 + 0.5 * sm(seg(x.t, 2.5, 3.1)));
    camPath(x, V(44.6, 3.6, 12.4), V(52, 9, 8.5), headP(N, -0.7), V(39.5, 5.0, 13.6), 44, { punch: 1.09, pk: 0.12 }); x.focus = camera.position.distanceTo(headP(N)); return s; });
  // ---- 3.41 "Ninguém nunca passou." — people at the wall: a man pushing with all his might, a kid running into it and bouncing back
  at(3.41, 'ninguem', x => { const s = SH_; x.noBg = true; const T = x.t; put(x, s, A[3], 38.3, 22.5, Math.PI / 2); pose15(A[3], 'press2', 1, T); A[3].hip.position.y -= 0.05; for (const sd of ['R', 'L']) handTo(A[3], sd, V(39.96, 3.1, 22.5 + (sd === 'R' ? 0.62 : -0.62)), 1); A[3].torso.rotation.z += 0.02 * Math.sin(T * 30);
    put(x, s, K[1], 31, 18.2, Math.PI / 2); const hitT = 4.15; if (T < hitT) { walkPath(K[1], T, 3.41, hitT, [32.6, 18.2], [38.55, 18.2], { run: 1, linear: true }); K[1].setFace({ eyes: 'happy', mouth: 'grin' }); } else { const u = T - hitT; K[1].root.position.set(38.55 - 2.2 * eo(cl(u / 0.45)), 0, 18.2); startle(K[1], T, hitT, 1); K[1].setFace({ eyes: 'circle', mouth: 'o' }); bubble(x, s, FX.q, headP(K[1], 1.3), hitT + 0.2, 1.1); }
    hitW(x, Wsh, [[V(39.96, 3.1, 22.0), 3.3, 0.6], [V(39.96, 3.1, 23.1), 3.9, 0.6], [V(39.96, 3.6, 18.2), hitT, 1.2]], 0.12); A[3].noCollide = new Set([K[1].name]);
    shot(x, V(37.6, 3.2, 20.6), V(1, 0.16, 0.08), 18, 42, { push: 0.14, orb: 0.04 }); return s; });
  // ---- 4.80 "Hoje, eu achei um buraco." — the junkyard: HIM next to a flickering pixel CRACK in the air, turning to us, pointing at it
  at(4.80, 'hoje', x => { const s = JK_; const T = x.t; CK.userData.set(1, T, 0.3 + 0.3 * Math.sin(T * 7)); put(x, s, N, 26.9, -2.6, 0.9); alive(N, T); const w = gestW(T, 5.75, 9); pose15(N, 'pointAt', w, T); N.setFace(T < 5.7 ? { eyes: 'wide', mouth: 'smallo' } : { eyes: 'happy', mouth: 'grin' });
    N.root.rotation.y = mix(1.5, 0.75, sm(seg(T, 5.3, 5.8))); lookTo(N, T < 5.6 ? V(30, 3.2, 0) : camera.position, 0.8); hitW(x, Wjk, [], 0.06);
    shot(x, V(27.9, 3.2, -1.3), V(-0.3, 0.08, 1), 10.5, 42, { push: 0.14, orb: -0.05, punch: 5.86, pk: 0.18 }); return s; });
  // ---- 6.51 "Aqui, todo mundo sabe" — the whole beach, everyone going about their day, the wall faintly shimmering at the end
  at(6.51, 'aqui', x => { const s = SH_; const T = x.t; const L_ = [[N, 24, 12, 1.3, 0], [K[0], 18, 20, 1.6, 1], [K[2], 15, 23, -1.4, 2], [A[0], 22, 28, 0.3, 3], [A[1], 6, 16, 2.0, 4], [K[3], -2, 22, 0.8, 5]];
    for (const [c, px, pz, ry, i] of L_) { put(x, s, c, px, pz, ry); alive(c, T, 1, i); c.noFrame = c !== N; } walkPath(N, T, 6.51, 8.0, [22.4, 12.4], [27.2, 11.6]); N.setFace({ eyes: 'happy', mouth: 'smile' });
    pose15(K[0], 'waveR', gestW(T, 6.8, 9), T); pose15(A[0], 'pointAt', gestW(T, 7.1, 9), T); A[0].root.rotation.y = 1.4; walkPath(K[2], T, 6.51, 8, [15, 23], [11, 24]); walkPath(A[1], T, 6.51, 8, [6, 16], [9.5, 17.5]);
    hitW(x, Wsh, [[V(40, 9, 4), 7.3, 2.2]], 0.22); shot(x, V(26, 3.0, 13), V(-0.5, 0.55, 0.75), 23, 46, { push: 0.12, orb: 0.04 }); return s; });
  // ---- 7.98 "onde fica o fim." — the FIM DO MUNDO sign, he walks past pointing at it
  at(7.98, 'onde', x => { const s = SH_; const T = x.t; put(x, s, N, 33.4, 11.6, 0.7); walkPath(N, T, 7.98, 8.6, [32.4, 12.4], [32.9, 12.1]); alive(N, T); pose15(N, 'pointAt', gestW(T, 8.35, 9), T); N.root.rotation.y = mix(N.root.rotation.y, 2.2, sm(seg(T, 8.4, 8.8)));
    lookTo(N, V(35.6, 5.6, 9.3), 0.6); N.setFace({ eyes: 'happy', mouth: 'grin' }); hitW(x, Wsh, [], 0.1); x.noBg = true; shot(x, V(34.1, 4.6, 10.6), V(0.0, 0.1, 1), 11, 42, { push: 0.16, orb: 0.06, punch: 8.49, pk: 0.14 }); return s; });
  // ---- FISHERMAN: rod + line + bobber (cast on "joga" 9.59; the bobber hits the wall on "parede" 11.43 and comes back on "volta" 12.0)
  const FISH = SH.fish; const WALLP = V(39.96, 3.2, -31.4);
  const bobberAt = T => { const tip = V(FISH.x + 1.2, 7.6, FISH.z + 0.3); if (T < 9.72) return null; if (T < 11.43) { const u = (T - 9.72) / (11.43 - 9.72); const p = tip.clone().lerp(WALLP, u); p.y += 5.5 * Math.sin(Math.PI * u) * (1 - 0.3 * u); return p; }
    const u = cl((T - 11.43) / 0.75); const end = headP(PESC, 0.95); const p = WALLP.clone().lerp(end, eo(u)); p.y += 2.0 * Math.sin(Math.PI * u); return T > 12.18 ? end.clone().add(V(-0.6 * cl((T - 12.18) * 3), -2.4 * cl((T - 12.18) * 2) ** 2, 0.2)) : p; };
  const fisher = (x, s, T, o = {}) => { put(x, s, PESC, FISH.x, FISH.z, Math.PI / 2, SH.deck); alive(PESC, T); PESC.allowObst = new Set(['grade', 'balde']); const k0 = gestW(T, 9.1, 9.62, 0.3, 0.12), k1 = gestW(T, 9.6, 99, 0.12);
    pose15(PESC, 'cast0', k0 * (T < 9.62 ? 1 : 0), T); pose15(PESC, 'cast1', T >= 9.6 ? k1 : 0, T); const r = P.rod; s.add(r); r.position.copy(palm(PESC, 'R')); const dir = T < 9.6 ? V(-0.9, 1.0, 0.25).lerp(V(0.2, 1, 0.1), 1 - k0) : V(0.2, 1, 0.1).lerp(V(1.0, 0.9, 0.12), k1); r.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
    r.updateMatrixWorld(true); const tip = r.localToWorld(r.userData.tip.clone()); const b = bobberAt(T); const ln = P.line; s.add(ln); ln.userData.set(tip, b || tip.clone().add(V(0, -0.6, 0)), b ? 0.25 : 0.05); ln.userData.bob.visible = true;
    if (!x.blobs.some(q => q.obj === r)) x.blobs.push({ obj: r, center: () => r.localToWorld(V(0, 1.2, 0)), r: 0.12, hold: { pescador: 'R' }, allowObst: new Set(['grade']) }); return { tip, b }; };
  // 8.95 "O pescador joga a linha no mar," — on the pier: wind-up, CAST on "joga"
  at(8.95, 'pescador', x => { const s = SH_; x.noBg = true; const T = x.t; fisher(x, s, T); PESC.setFace(T < 9.6 ? { eyes: 'normal', mouth: 'smirk' } : { eyes: 'happy', mouth: 'grin' }); lookTo(PESC, V(40, 4, -30.6), 0.5); hitW(x, Wsh, [], 0.04);
    shot(x, headP(PESC, -0.8), V(0.85, 0.12, 0.55), 10.5, 44, { push: 0.14, orb: 0.06, punch: 9.55, pk: 0.12 }); return s; });
  // 10.65 "e ela bate na parede" — the bobber flies over the sea and BONKS the invisible wall (ripple)
  at(10.65, 'bate', x => { const s = SH_; x.noBg = true; const T = x.t; const { b } = fisher(x, s, T); PESC.noFrame = true; PESC.setFace({ eyes: 'happy', mouth: 'smile' }); hitW(x, Wsh, [[WALLP, 11.43, 0.55], [WALLP, 11.47, 0.3]], 0.06);
    const f = b || WALLP; camAt(x, V(34.2, 4.6, -40.5).lerp(V(35.0, 4.4, -39.6), eio(x.u)), f.clone().lerp(WALLP, 0.55).add(V(0, 0.3, 0)), 46); x.focus = camera.position.distanceTo(WALLP); if (T > 11.4) camera.fov *= 1 - 0.14 * eo(seg(T, 11.43, 11.68)); return s; });
  // 11.74 "e volta." — it shoots straight back and bonks HIS cap; he blinks, stunned
  at(11.74, 'volta', x => { const s = SH_; x.noBg = true; const T = x.t; fisher(x, s, T); hitW(x, Wsh, [[WALLP, 11.43, 0.55]], 0.04); const bonk = 12.18; if (T > bonk) { startle(PESC, T, bonk, 0.7); PESC.setFace({ eyes: 'circle', mouth: 'o' }); PESC.head.rotation.z += 0.12 * Math.sin(cl((T - bonk) / 0.3) * Math.PI); } else PESC.setFace({ eyes: 'wide', mouth: 'smallo' });
    lookTo(PESC, bobberAt(T) || WALLP, 0.6); if (T > bonk) sparks(x, s, headP(PESC, 1.0), { r: 0.6, size: 0.25, col: '#fff2a0', amt: 1 - seg(T, bonk, bonk + 0.5), up: 1.2, speed: 1.2 }); shot(x, headP(PESC, -0.2), V(0.9, 0.05, 0.42), 5.6, 42, { push: 0.1, orb: 0.05 }); return s; });
  // ---- 12.62 "Os pássaros batem nela" — a flock flying to the open sea hits the wall, little ripples
  const flock = T => [0, 1, 2, 3, 4, 5, 6].map(i => { const hitT = 13.15 + i * 0.09; const z = -16 + i * 1.6 + (i % 2) * 0.6, y = 7.5 + (i % 3) * 1.2; const x0 = 22 + (i % 3) * 1.5;
    if (T < hitT) { const u = cl((T - 12.4) / (hitT - 12.4)); return [V(mix(x0, 39.0, u), y + 0.3 * Math.sin(T * 6 + i), z), Math.PI / 2, 1, 2.4, hitT]; }
    const u = T - hitT; const back = u < 0.25 ? 39.0 - 3 * u : 39.0 - 0.75 - 2.6 * (u - 0.25); return [V(back, y + 0.6 * Math.sin(u * 6) - 0.3 * u, z + 0.4 * Math.sin(u * 3 + i)), Math.PI / 2 + 0.3 * Math.sin(u * 5 + i), 1.3, 2.4, hitT]; });
  at(12.62, 'passaros', x => { const s = SH_; x.noBg = true; const T = x.t; const F = flock(T); birdsFly(x, s, F); hitW(x, Wsh, F.slice(0, 7).map(f => [V(39.97, f[0].y + 0.6, f[0].z), f[4], 0.4]), 0.05);
    const fc = F.reduce((a, f) => a.add(f[0]), V(0, 0, 0)).multiplyScalar(1 / F.length); camAt(x, fc.clone().add(V(-7.5, 1.6, 9.5 - 1.5 * eio(x.u))), fc.clone().add(V(1.2, 0, 0)), 46); x.focus = 12; return s; });
  // 14.00 "e voam de ré, confusos." — they fly BACKWARDS, flapping, one bird turns its head, "?" pops
  at(14.00, 'de_re', x => { const s = SH_; x.noBg = true; const T = x.t; const F = flock(T); birdsFly(x, s, F); const hero = P.birds[3]; const hp = hero.position.clone(); bubble(x, s, FX.q, hp.clone().add(V(0, 1.8, 0)), 15.2, 0.9);
    hitW(x, Wsh, [], 0.05); camAt(x, hp.clone().add(V(-4.6 - 0.6 * eio(x.u), 1.2, 7.0 - 1.4 * eio(x.u))), hp.clone().add(V(0.2, 0.6, 0)), 44); if (T > 15.17) camera.fov *= 1 - 0.22 * eo(seg(T, 15.17, 15.42)); x.focus = 5.5; return s; });
  // ---- SCIENCE FAIR
  const ROCK = V(27, 0.6, -10.5); const rocketY = T => T < 18.1 ? 0 : 0.5 * 38 * (T - 18.1) ** 2;
  const fairKids = (x, s, T, o = {}) => { const L_ = [[K[0], 23.2, -6.2, 2.4], [K[3], 31.0, -6.6, -2.3], [K[4], 22.6, -12.0, 1.2], [N, 30.6, -13.6, -1.0]]; L_.forEach(([c, px, pz, ry], i) => { put(x, s, c, px, pz, ry); alive(c, T, 1, i); c.noFrame = o.frame ? !o.frame.includes(c) : true; lookTo(c, ROCK.clone().add(V(0, 4 + rocketY(T), 0)), 0.8); }); };
  // 15.96 "E o maior foguete" — low angle up the giant rocket on its pad, kids around it
  at(15.96, 'foguete', x => { const s = CT; const T = x.t; const r = P.rocket; s.add(r); r.position.copy(ROCK); fairKids(x, s, T, { frame: [K[0]] }); K[0].setFace({ eyes: 'wide', mouth: 'o' }); pose15(K[0], 'cheer', gestW(T, 16.4, 9), T); K[0].noFrame = true;
    camAt(x, V(19.4, 1.0, -6.6).lerp(V(20.2, 1.3, -7.4), eio(x.u)), V(27, 4.4 + 2.0 * eio(x.u), -10.5), 50); if (T > 16.44) camera.fov *= 1 - 0.12 * eo(seg(T, 16.44, 16.7)); x.focus = 9; return s; });
  // 16.88 "da feira de ciências" — the banner, the tables (volcano, planets, plants), kids presenting
  at(16.88, 'feira', x => { const s = CT; const T = x.t; const r = P.rocket; s.add(r); r.position.copy(ROCK); put(x, s, K[1], 24.6, 2.6, 0.3); alive(K[1], T); pose15(K[1], 'pointL', gestW(T, 17.1, 9), T); K[1].setFace({ eyes: 'happy', mouth: 'grin' }); lookTo(K[1], camera.position, 0.5);
    put(x, s, K[5], 29.4, 2.6, -0.3); alive(K[5], T, 1, 2); pose15(K[5], 'chest', gestW(T, 17.3, 9), T); K[5].setFace({ eyes: 'happy', mouth: 'smile' }); K[5].noFrame = true; put(x, s, A[1], 21.0, 9.4, 0.2); alive(A[1], T, 1, 3); pose15(A[1], 'clap', gestW(T, 17.2, 9), T); A[1].noFrame = true;
    shot(x, V(27.0, 4.4, 6.5), V(0.0, 0.12, 1), 10.5, 46, { push: 0.14, orb: -0.04 }); return s; });
  // 17.98 "subiu," — LIFT OFF: fire, smoke, kids cheering, camera tilting up with it
  at(17.98, 'subiu', x => { const s = CT; const T = x.t; const r = P.rocket; s.add(r); r.position.copy(ROCK).add(V(0, rocketY(T), 0)); r.userData.fire(cl((T - 17.98) / 0.12), T); fairKids(x, s, T, { frame: [] });
    for (const c of [K[0], K[3]]) { pose15(c, 'armsUp', gestW(T, 18.15, 9), T); c.setFace({ eyes: 'happy', mouth: 'laugh' }); } puff(x, s, ROCK.clone().add(V(0, 0.3, 0)), seg(T, 17.98, 18.88), 2.4, { col: '#f4f0ea', flat: true, amt: 0.8 });
    const ry = r.position.y; camAt(x, V(27, 2.6, 4.0), V(27, 3.5 + ry * 0.85, -10.5), 54); x.focus = 14; return s; });
  // 18.88 "bateu" — from below: the rocket smashes into the SKY — the ceiling of the world ripples in a huge grid ring
  at(18.88, 'bateu', x => { const s = CT; const T = x.t; const r = P.rocket; s.add(r); const hitT = 19.0; const top = 72 - 8.6; const y = T < hitT ? mix(top - 22, top, cl((T - 18.88) / (hitT - 18.88))) : top - 2.5 * (T - hitT) - 6 * (T - hitT) ** 2;
    r.position.set(ROCK.x, y, ROCK.z); if (T > hitT) { r.rotation.z = 0.9 * (T - hitT) + 0.2; r.rotation.x = 0.4 * (T - hitT); } r.userData.fire(T < hitT ? 1 : Math.max(0, 1 - (T - hitT) * 4), T);
    ZU.ceil.userData.set(T, [[V(ROCK.x, 72, ROCK.z), hitT, 2.6], [V(ROCK.x, 72, ROCK.z), hitT + 0.15, 1.3]], 0.1 + 0.4 * sm(seg(T, hitT, hitT + 0.3)));
    if (T > hitT) sparks(x, s, V(ROCK.x, 70.5, ROCK.z), { r: 3, size: 0.9, col: '#bff4ff', amt: 1 - seg(T, hitT, hitT + 0.5), up: -3, speed: 1.4 }); camAt(x, V(17, 26, 2), V(ROCK.x, 66, ROCK.z), 48); if (T > hitT) camera.fov *= 1 - 0.1 * eo(seg(T, hitT, hitT + 0.25)); x.focus = 60; flash(x, hitT, 0.25, 0.18); return s; });
  // 19.34 "e caiu no telhado da escola." — it tumbles down and CRASHES on the school roof (dust, tiles), lying there smoking
  at(19.34, 'caiu', x => { const s = CT; const T = x.t; const r = P.rocket; s.add(r); const land = 20.28; const R0 = ZU.roof; const p0 = V(46, 58, -9);
    if (T < land) { const u = (T - 19.34) / (land - 19.34); r.position.copy(p0.clone().lerp(V(R0.x, R0.y + 0.85, R0.z), u)); r.position.y = mix(p0.y, R0.y + 0.85, u * u); r.rotation.set(1.2 * u, 0, 2.4 + 4.0 * u); }
    else { const u = T - land; r.position.set(R0.x + 0.6 * eo(cl(u * 3)), R0.y + 0.85 + 0.5 * Math.max(0, Math.sin(cl(u / 0.35) * Math.PI)) * Math.exp(-u * 2), R0.z); r.rotation.set(0, 0.3, Math.PI / 2); puff(x, s, V(R0.x, R0.y + 0.6, R0.z), cl(u / 1.2), 2.6, { col: '#d8d0c8', amt: 0.85 }); steam(x, s, V(R0.x - 1.6, R0.y + 1.0, R0.z), 0.8, 0.9); }
    put(x, s, K[0], 30.4, -6.0, -1.3); alive(K[0], T); K[0].noFrame = true; if (T > land) startle(K[0], T, land, 0.6); lookTo(K[0], r.position, 0.8);
    camAt(x, V(38, 44, 16).lerp(V(40, 42, 13), eio(x.u)), V(55, 22, -4.5), 46); if (T > land) { camera.position.y += 0.25 * Math.sin((T - land) * 40) * Math.exp(-(T - land) * 6); } x.focus = 26; return s; });
  // ---- STREET: strange things
  // 21.18 "Mas tinha coisas estranhas na minha cidade" — HIM walking down the colourful street, suspicious, hand on chin; the crooked bakery behind
  at(21.18, 'estranhas', x => { const s = ST_; const T = x.t; put(x, s, N, -44, 6, Math.PI / 2); walkPath(N, T, 21.18, 22.7, [-45.5, 5.8], [-38.8, 5.8]); alive(N, T); pose15(N, 'think', gestW(T, 22.6, 9), T); N.setFace({ eyes: 'smug', mouth: 'flat', brow: 0.4 }); lookTo(N, T < 22.4 ? V(-30, 8, 0) : camera.position, 0.6);
    put(x, s, A[2], -24, 13.5, -1.4); walkPath(A[2], T, 21.18, 23.37, [-20, 13.8], [-27, 13.2]); A[2].noFrame = true; shot(x, headP(N, -1.0), V(0.7, 0.1, 0.72), 10.5, 44, { push: 0.14, orb: 0.05, drift: 2 }); return s; });
  // 23.37 "que ninguém explicava." — two neighbours shrug at each other, "?"
  at(23.37, 'explicava', x => { const s = ST_; const T = x.t; put(x, s, A[1], -14.8, 7.2, 0.6); put(x, s, A[0], -10.6, 7.0, -0.6); for (const [c, i] of [[A[1], 0], [A[0], 1]]) { alive(c, T, 1, i); pose15(c, 'shrug', gestW(T, 23.7 + i * 0.15, 9), T); c.setFace({ eyes: 'tired', mouth: 'wavy', brow: -0.3 }); }
    bubble(x, s, FX.q, headP(A[1], 1.3).lerp(headP(A[0], 1.3), 0.5), 23.9, 1.2); shot(x, headP(A[1], -0.6).lerp(headP(A[0], -0.6), 0.5), V(0, 0.06, 1), 15, 42, { push: 0.14, orb: 0.04, punch: 23.97, pk: 0.1 }); return s; });
  // ---- THE CURSOR
  const CUR = T => V(mix(-34, 34, cl((T - 24.83) / 7)), 40 + 2 * Math.sin(T * 1.3), 4 + 6 * Math.sin(T * 0.7));
  // 24.83 "Às vezes, aparecia no céu" — he looks up: a giant white arrow fades in over the rooftops
  at(24.83, 'aparecia', x => { const s = ST_; const T = x.t; put(x, s, N, -6, 14.5, Math.PI - 0.3); alive(N, T); pose15(N, 'lookUp', 1, T); N.setFace(T < 25.6 ? { eyes: 'normal', mouth: 'smile' } : { eyes: 'shock', mouth: 'o' }); lookTo(N, V(-12, 40, -4), 0.8); startle(N, T, 25.62, 0.5); if (T > 25.6) N.head.rotation.x -= 0.0;
    shot(x, headP(N, -0.5), V(-0.3, -0.12, -1), 7.6, 44, { push: 0.12, orb: 0.05, punch: 25.62, pk: 0.16 }); x.focus = 6; return s; });
  // 26.46 "uma setinha gigante," — from below: the arrow, HUGE against the sky, houses tiny underneath
  at(26.46, 'setinha', x => { const s = ST_; const T = x.t; const cp = V(-12 + 3 * x.u, 40, -4); cursorAt(x, s, P.cursor, cp, 9); camAt(x, V(-4, 2.0, 22).lerp(V(-5, 2.2, 19), eio(x.u)), cp.clone().add(V(1.5, -3, 0)), 52); if (T > 27.1) camera.fov *= 1 - 0.18 * eo(seg(T, 27.1, 27.35)); x.focus = 40; return s; });
  // 27.65 "igual a um cursor," — it hovers like on a desktop and CLICKS (shrinks + ring)
  at(27.65, 'cursor', x => { const s = ST_; x.noBg = true; const T = x.t; const cp = V(-9 + 2 * x.u, 31, -4); const ck = seg(T, 28.45, 28.75); cursorAt(x, s, P.cursor, cp, 9, { click: ck }); if (T > 28.5) ringFx(x, s, cp.clone().add(V(0, 0, 0.5)), seg(T, 28.5, 29.0), 6, camera.position.clone().sub(cp));
    camAt(x, V(4, 26, 16).lerp(V(2.5, 27, 13), eio(x.u)), cp.clone().add(V(1.2, -2.6, 0)), 42); x.focus = 24; return s; });
  // 29.00 "que passeava por cima das casas e sumia." — aerial: it glides over the rooftops (shadow below), then dissolves into sparkles on "sumia"
  at(29.00, 'passeava', x => { const s = ST_; const T = x.t; const u = cl((T - 29.0) / 2.74); const cp = V(mix(-50, -14, eio(u)), 34 + 1.5 * Math.sin(T * 2), mix(-2, 6, u)); const gone = seg(T, 31.12, 31.6);
    if (gone < 1) cursorAt(x, s, P.cursor, cp, 9 * (1 - 0.85 * eio(gone))); if (T > 31.1) sparks(x, s, cp, { r: 5, size: 1.4, col: '#ffffff', amt: 1 - seg(T, 31.5, 31.74), up: 3, speed: 0.8 });
    put(x, s, K[2], -30, 13, 0); walkPath(K[2], T, 29, 31.74, [-36, 13], [-26, 13]); K[2].noFrame = true; camAt(x, cp.clone().add(V(-6 + 4 * u, 14, 26)), cp.clone().add(V(0, -10, 0)), 52); x.focus = 30; return s; });
  // ---- EM CONSTRUÇÃO
  // 31.74 "Metade das ruas tinha" — high above the street: colourful half | grey half behind barriers
  at(31.74, 'metade', x => { const s = ST_; const T = x.t; camAt(x, V(-26, 44, 30).lerp(V(-20, 40, 28), eio(x.u)), V(16, 0, 14), 46); x.focus = 40; put(x, s, N, -4, 14, 1.6); walkPath(N, T, 31.74, 33.1, [-8, 15], [-2, 15]); N.noFrame = true; return s; });
  // 32.94 "a placa de em construção" — push in on the barrier sign
  at(32.94, 'placa', x => { const s = ST_; const T = x.t; const sg = STU.signs[1]; STU.signs.forEach(q => q.userData.set(0, 0.0)); camAt(x, V(5.2, 3.0, 13.8).lerp(V(7.6, 3.3, 15.6), eio(x.u)), V(12, 3.35, 17), 42); if (T > 33.56) camera.fov *= 1 - 0.12 * eo(seg(T, 33.56, 33.8)); x.focus = 5; return s; });
  // 34.50 "desde que eu nasci." — he waits by the barrier, arms crossed, bored (sun racing across the sky = years)
  at(34.50, 'nasci', x => { const s = ST_; const T = x.t; put(x, s, N, 9.6, 13.6, -0.9); alive(N, T); pose15(N, 'crossArms', gestW(T, 34.6, 9), T); N.setFace({ eyes: 'tired', mouth: 'flat' }); lookTo(N, camera.position, 0.5); N.head.rotation.z += 0.08 * Math.sin(T * 2.2);
    shot(x, headP(N, -0.9), V(-0.75, 0.12, -0.25), 8.8, 42, { push: 0.14, orb: 0.07 }); return s; });
  // ---- BUILDINGS VANISHING
  // 35.71 "E nos últimos meses," — timelapse over the street: clouds race, the shadows sweep (months)
  at(35.71, 'meses', x => { const s = ST_; const T = x.t; const sun = s.children.find(o => o.isDirectionalLight); const a = (T - 35.71) * 2.6; sun.position.set(-60 * Math.cos(a), 70, 60 * Math.sin(a)); for (const c of s.children) if (c.isGroup && c.position.y > 50 && !c.children.some(m => m.isLight)) c.position.x += 0;
    put(x, s, VIZ, -14.2, 7.8, 0.4); alive(VIZ, T); VIZ.setFace({ eyes: 'sad', mouth: 'flat' }); VIZ.noFrame = false; put(x, s, N, -9.4, 8.2, -0.4); alive(N, T, 1, 2); N.setFace({ eyes: 'normal', mouth: 'flat' }); lookTo(N, V(-12, 40, 30), 0.6); lookTo(VIZ, V(-12, 40, 30), 0.6);
    shot(x, headP(VIZ, -1).lerp(headP(N, -1), 0.5), V(0.05, 0.2, 1), 15.5, 44, { push: 0.14, orb: 0.05 }); return s; });
  // 36.89 "os prédios começaram a sumir." — the apartment block erased top-down, block by block (scan ring + cubes)
  at(36.89, 'predios', x => { const s = ST_; const T = x.t; const k = seg(T, 37.25, 39.2); dis(x, s, STU.dis.apt, k, { dur: 2.0 }); put(x, s, A[3], 3.5, 27.0, Math.PI - 0.2); alive(A[3], T); A[3].setFace({ eyes: 'shock', mouth: 'o' }); A[3].noFrame = true; pose15(A[3], 'handsHead', gestW(T, 37.5, 9), T);
    camAt(x, V(-1, 3.2, 13).lerp(V(-0.5, 3.6, 15), eio(x.u)), V(6.6, 19, 40), 52); x.focus = 26; return s; });
  // 38.70 "A padaria," — the crooked bakery vanishing; the baker drops his loaf
  at(38.70, 'padaria', x => { const s = ST_; const T = x.t; const k = seg(T, 38.74, 40.2); dis(x, s, STU.dis.bakery, k, { dur: 1.6 }); put(x, s, PAD, -29, 10.2, -0.3); alive(PAD, T); startle(PAD, T, 38.85, 0.8); PAD.setFace({ eyes: 'shock', mouth: 'scream' }); pose15(PAD, 'handsHead', gestW(T, 38.9, 9), T);
    shot(x, V(-29.5, 7.2, 5), V(0.15, 0.16, 1), 19, 46, { push: 0.12, orb: 0.03 }); return s; });
  // 39.53 "depois a casa do meu vizinho," — the neighbour, watering his flowers, sees his house start to vanish
  at(39.53, 'vizinho', x => { const s = ST_; const T = x.t; const k = seg(T, 40.2, 43.4); dis(x, s, STU.dis.neigh, k, { dur: 3.0 }); put(x, s, VIZ, -9.4, 9.6, 0.5); alive(VIZ, T); const turn = sm(seg(T, 40.2, 40.7)); VIZ.root.rotation.y = mix(0.5, Math.PI - 0.5, turn);
    VIZ.setFace(T < 40.3 ? { eyes: 'happy', mouth: 'smile' } : { eyes: 'circle', mouth: 'o' }); shot(x, V(-11, 7.5, 8), V(0.32, 0.12, 1), 17, 46, { push: 0.12, orb: -0.03 }); return s; });
  // 41.20 "bloco por bloco." — close: the cut line, blocks popping off, his shocked face in the foreground
  at(41.20, 'bloco', x => { const s = ST_; const T = x.t; const k = seg(T, 40.2, 43.4); dis(x, s, STU.dis.neigh, k, { dur: 3.0, n: 180 }); const cy = STU.dis.neigh.cutY; camAt(x, V(-5.5, 7.0, 15.5).lerp(V(-6.5, 6.6, 13.5), eio(x.u)), V(-12, Math.max(3.5, cy - 1.5), 2), 46); x.focus = 12; return s; });
  // 42.33 "Ninguém sabia por quê." — the empty lot; four people with "?"
  at(42.33, 'porque', x => { const s = ST_; const T = x.t; STU.dis.neigh.set(1); STU.dis.bakery.set(1); STU.dis.apt.set(1); const L_ = [[VIZ, -14.2, 8.2, 0.3], [N, -10.2, 9.4, 0.05], [K[1], -6.4, 8.8, -0.2], [A[2], -0.4, 7.6, -0.35]];
    L_.forEach(([c, px, pz, ry], i) => { put(x, s, c, px, pz, ry); alive(c, T, 1, i); pose15(c, 'shrug', gestW(T, 42.5 + i * 0.12, 9), T); c.setFace({ eyes: 'tired', mouth: 'wavy' }); c.noFrame = i === 3; }); bubble(x, s, FX.q, headP(N, 1.4), 42.7, 1.3);
    shot(x, V(-10.2, 4.6, 9), V(0.0, 0.15, 1), 23, 44, { push: 0.08, orb: 0.02 }); return s; });
  // ---- THE JUNKYARD + THE CRACK
  // 43.73 "Na segunda," — the yard's weekday board flips to SEGUNDA
  const jBoard = (x, s, a, b, k, ca = '#8a3ad8', cb = '#2a8ad8') => S.junk.userData.day.set(a, b, k, ca, cb);
  at(43.73, 'segunda', x => { const s = JK_; const T = x.t; jBoard(x, s, 'DOMINGO', 'SEGUNDA', eio(seg(T, 43.8, 44.2)), '#e8283a', '#2a8ad8'); camAt(x, V(-7.4, 6.6, 20.0).lerp(V(-6.4, 6.5, 17.6), eio(x.u)), V(-2, 6.0, 6.8), 40); x.focus = 12; return s; });
  // 44.51 "atrás do lixão," — he walks between piles of junk toward the end of the yard
  at(44.51, 'lixao', x => { const s = JK_; x.noBg = true; const T = x.t; put(x, s, N, 2, 0, Math.PI / 2); walkPath(N, T, 44.51, 45.6, [1, 0.4], [7.2, 0.2]); alive(N, T); N.setFace({ eyes: 'normal', mouth: 'smallo' }); lookTo(N, V(30, 4, 0), 0.4); hitW(x, Wjk, [], 0.04);
    camAt(x, V(14, 7.5, 8).lerp(V(13, 6.0, 6.5), eio(x.u)), headP(N, -0.8), 46); x.focus = camera.position.distanceTo(headP(N)); return s; });
  // 45.57 "eu achei uma rachadura" — near the wall: the air glitches, the CRACK flickers into existence, he jumps
  at(45.57, 'rachadura', x => { const s = JK_; const T = x.t; const k = eo(seg(T, 46.05, 46.55)); CK.userData.set(k, T, 0.6 * (1 - seg(T, 46.5, 47.0))); put(x, s, N, 25.6, -1.6, 1.1); walkPath(N, T, 45.57, 46.1, [24.4, -2.0], [25.6, -1.6]); alive(N, T); startle(N, T, 46.15, 0.8); lookTo(N, V(30, 3, 0), 0.8);
    hitW(x, Wjk, [], 0.04); shot(x, V(27.6, 3.0, -0.8), V(0.2, 0.06, 1), 10, 44, { push: 0.14, orb: 0.05, punch: 46.1, pk: 0.14 }); return s; });
  // 46.66 "na parede invisível," — he presses his hand on the air beside it: the grid lights up around the crack
  at(46.66, 'naparede', x => { const s = JK_; x.noBg = true; const T = x.t; CK.userData.set(1, T, 0.2); put(x, s, N, 28.3, -2.4, Math.PI / 2 - 0.15); alive(N, T); const w = gestW(T, 46.85, 9); pose15(N, 'pressW', w, T); const hp = V(29.97, 3.0, -2.3); if (w > 0.5) handTo(N, 'R', hp, w);
    N.setFace({ eyes: 'wide', mouth: 'o' }); lookTo(N, V(30, 3.4, -0.2), 0.6); hitW(x, Wjk, [[hp, 47.22, 1.3]], 0.1 + 0.4 * sm(seg(T, 47.2, 47.8))); shot(x, V(29, 3.6, -1.4), V(0.75, 0.12, -0.65), 9.8, 44, { push: 0.12, orb: -0.05 }); return s; });
  // 48.52 "quadriculada, piscando." — extreme close of the checker pixels, flaring on "piscando"
  at(48.52, 'quadriculada', x => { const s = JK_; const T = x.t; const fl = T > 48.88 ? 1 - seg(T, 48.88, 49.5) : 0; CK.userData.set(1, T * (T > 48.88 ? 2.4 : 1), fl); put(x, s, N, 27.2, -1.9, 1.15); alive(N, T); N.noFrame = true; N.setFace({ eyes: 'wide', mouth: 'smallo' });
    camAt(x, V(26.2, 3.6, 2.8).lerp(V(27.4, 3.5, 1.6), eio(x.u)), V(30, 3.2, 0), 44); if (T > 48.86) camera.fov *= 1 - 0.18 * eo(seg(T, 48.86, 49.1)); flash(x, 48.88, 0.08, 0.12); x.focus = 3.5; return s; });
  // 49.58 "Na quarta," — board: QUARTA
  at(49.58, 'quarta', x => { const s = JK_; const T = x.t; jBoard(x, s, 'TERÇA', 'QUARTA', eio(seg(T, 49.64, 50.0)), '#3ab04a', '#f47a1a'); camAt(x, V(-4.0, 7.0, 20.4).lerp(V(-4.8, 6.6, 18.0), eio(x.u)), V(-2, 6.0, 6.8), 40); x.focus = 12; return s; });
  // 50.31 "soltei um balão por ela." — he lets go of a red balloon right at the crack; it drifts in, squashes and is SUCKED through
  const balloonIn = (x, s, T, t0, t1) => { const b = P.balloon; s.add(b); const u = cl((T - t0) / (t1 - t0)); const st = V(28.4, 1.4, -0.6); b.position.copy(st.lerp(V(30.0, 0.9, 0.0), eio(u))); const sq = sm(seg(u, 0.55, 1)); b.scale.set(1 - 0.92 * sq, 1 + 0.25 * sq, 1 - 0.3 * sq); b.rotation.z = 0.2 * Math.sin(T * 3) * (1 - u); b.visible = u < 0.995; return b; };
  at(50.31, 'balao', x => { const s = JK_; const T = x.t; const fl = 0.3 + 0.7 * sm(seg(T, 51.0, 51.3)) * (1 - seg(T, 51.4, 51.7)); CK.userData.set(1, T, fl); put(x, s, N, 27.3, -2.2, 1.0); alive(N, T); const rel = 50.42;
    if (T < rel) { pose15(N, 'holdB', 1, T); const b = P.balloon; s.add(b); carry(b, N, 'R', V(0, -0.1, 0)); const out = palm(N, 'R').sub(headP(N)).setY(0).normalize(); b.quaternion.setFromUnitVectors(V(0, 1, 0), V(0, 1, 0).addScaledVector(out, 0.45).normalize()); x.blobs.push({ obj: b, center: () => b.localToWorld(V(0, 2.7, 0)), r: 0.72, hold: { narrador: 'R' } }); } else { pose15(N, 'holdB', 1 - sm(seg(T, rel, rel + 0.4)), T); balloonIn(x, s, T, rel, 51.25); if (T > 51.1) sparks(x, s, V(29.8, 3.2, 0), { r: 1.2, size: 0.45, col: '#ff7ae8', amt: 1 - seg(T, 51.2, 51.7), up: 1.6, speed: 1.1 }); }
    N.setFace({ eyes: 'happy', mouth: 'smile' }); lookTo(N, P.balloon.position.clone().add(V(0, 2.6, 0)), 0.8); shot(x, V(28.4, 3.8, -0.9), V(0.15, 0.12, 1), 10, 44, { push: 0.12, orb: -0.05 }); return s; });
  // 51.70 "No dia seguinte," — dawn: he waits on a crate by the crack, yawning (Z z z), the sky warms up
  at(51.70, 'diaseguinte', x => { const s = JK_; const T = x.t; S.junk.userData.setDawn(1 - 0.6 * x.u); CK.userData.set(1, T, 0.1); const st = S.junk.userData.seat; put(x, s, N, st.x, st.z, 1.75); sit15(N, SC.seat, 1); lap(N, 0.6); N.allowObst = new Set(['caixote']); alive(N, T); pose15(N, 'yawn', gestW(T, 51.9, 52.5), T); N.setFace({ eyes: 'tired', mouth: 'o' });
    Zzz(x, s, headP(N, 0.9), 0.8); shot(x, headP(N, -0.9), V(0.55, 0.18, 0.85), 9, 44, { push: 0.14, orb: 0.05 }); return s; });
  // 52.58 "ele voltou" — the balloon POPS back out of the crack (stretch -> bounce), he jumps up
  const balloonOut = (x, s, T, t0) => { const b = P.balloon; s.add(b); const u = T - t0; const p = V(30.0 - 2.4 * eo(cl(u / 0.8)), 0.9 + 0.4 * eo(cl(u / 0.8)), 0.0 - 0.8 * eo(cl(u / 0.8))); b.position.copy(p); const st = cl(u / 0.25); b.scale.set(0.15 + 0.85 * springE(st), 1.4 - 0.4 * springE(st), 0.7 + 0.3 * springE(st)); b.userData.paper.visible = true; b.rotation.z = 0.15 * Math.sin(T * 3); return b; };
  at(52.58, 'voltou', x => { const s = JK_; const T = x.t; S.junk.userData.setDawn(0.4); const fl = 1 - seg(T, 52.7, 53.2); CK.userData.set(1, T, fl); balloonOut(x, s, T, 52.65); const st = S.junk.userData.seat; put(x, s, N, 25.2, -2.6, 1.0); alive(N, T); startle(N, T, 52.75, 0.9); lookTo(N, P.balloon.position.clone().add(V(0, 2.7, 0)), 0.8);
    flash(x, 52.66, 0.1, 0.15); sparks(x, s, V(29.6, 3.4, 0), { r: 1.4, size: 0.5, col: '#ff7ae8', amt: fl, up: 2, speed: 1.2 }); shot(x, V(27.6, 3.4, -1.2), V(0.12, 0.1, 1), 11, 44, { push: 0.14, orb: 0.05 }); return s; });
  // 53.01 "com um desenho grudado." — he grabs the string: a child's drawing is taped to it
  at(53.01, 'grudado', x => { const s = JK_; const T = x.t; S.junk.userData.setDawn(0.35); CK.userData.set(1, T, 0.15); put(x, s, N, 25.0, -2.0, 1.2); alive(N, T); pose15(N, 'holdB', 1, T); const b = P.balloon; s.add(b); b.userData.paper.visible = true; carry(b, N, 'R', V(0, -0.1, 0)); { const out = palm(N, 'R').sub(headP(N)).setY(0).normalize(); b.quaternion.setFromUnitVectors(V(0, 1, 0), V(0, 1, 0).addScaledVector(out, 0.45).normalize()); b.rotateY(-0.2 + 0.08 * Math.sin(T * 2)); } x.blobs.push({ obj: b, center: () => b.localToWorld(V(0, 2.7, 0)), r: 0.72, hold: { narrador: 'R' } });
    N.setFace({ eyes: 'wide', mouth: 'smallo' }); lookTo(N, b.position.clone().add(V(0, 1.2, 0)), 0.9); const pp = b.position.clone().add(V(0, 1.15, 0)); camAt(x, pp.clone().add(V(0.8, 0.4, 4.2)).lerp(pp.clone().add(V(0.5, 0.3, 3.0)), eio(x.u)), pp.clone().add(V(-0.5, 0.2, 0)), 46); if (T > 53.42) camera.fov *= 1 - 0.14 * eo(seg(T, 53.42, 53.68)); x.focus = 3.5; return s; });
  // 54.58 / 55.42 / 55.88 "Uma casa, um sol e um bonequinho." — he holds the drawing: three punch-ins
  const paperShot = (x, s, T, loc, fov) => { x.noBg = true; S.junk.userData.setDawn(0.12); CK.userData.set(1, T, 0.1); put(x, s, N, 24.4, -2.0, 1.2); alive(N, T, 0.4); pose15(N, 'holdPaper', 1, T); N.noFrame = true; const d = P.drawing; s.add(d); d.position.copy(palm(N, 'R').lerp(palm(N, 'L'), 0.5)).add(dirOf(N, 0, 0).multiplyScalar(0.34)).add(V(0, 0.3, 0)); d.rotation.set(0, N.root.rotation.y, 0);
    d.updateMatrixWorld(true); const p = d.localToWorld(loc.clone()); const n = V(0, 0, 1).applyQuaternion(d.getWorldQuaternion(new THREE.Quaternion())); camAt(x, p.clone().addScaledVector(n, 1.5 - 0.35 * eio(x.u)).add(V(0, 0.05, 0)), p, fov); x.focus = 1.4; return s; };
  at(54.58, 'casa', x => paperShot(x, JK_, x.t, V(-0.35, -0.08, 0), 40));
  at(55.42, 'sol', x => paperShot(x, JK_, x.t, V(0.5, 0.36, 0), 36));
  at(55.88, 'bonequinho', x => paperShot(x, JK_, x.t, V(0.24, -0.16, 0), 34));
  // ---- 56.76 "Na sexta," — the town board flips to SEXTA (the school right behind it)
  at(56.76, 'sexta', x => { const s = CT; const T = x.t; ZU.day.set('QUINTA', 'SEXTA', eio(seg(T, 56.82, 57.2)), '#f4c03a', '#e8283a'); put(x, s, K[2], 33.5, 6.5, -1.2); alive(K[2], T); K[2].noFrame = true; camAt(x, V(23.6, 6.8, 6.0).lerp(V(25.4, 6.6, 4.8), eio(x.u)), V(37.6, 6.0, 3.2), 42); x.focus = 13; return s; });
  // 57.76 "a escola sumiu." — the WHOLE school erased top-down, kids at the gate screaming
  at(57.76, 'escola', x => { const s = CT; const T = x.t; const k = seg(T, 57.82, 58.95); dis(x, s, ZU.disSchool, k, { dur: 1.2, n: 220, size: 1.6, cols: ['#c85a3a', '#f4f0e8', '#2aa05a', '#8fc6ea'].map(c => new THREE.Color(c)) });
    put(x, s, K[2], 29.4, 1.6, -1.3); put(x, s, K[5], 30.0, 6.0, -1.5); for (const [c, i] of [[K[2], 0], [K[5], 1]]) { alive(c, T, 1, i); startle(c, T, 57.95 + i * 0.1, 0.7); c.setFace({ eyes: 'circle', mouth: 'scream' }); pose15(c, 'handsHead', gestW(T, 58.0, 9), T); lookTo(c, V(55, 14, -6), 0.5); }
    camAt(x, V(18, 7, 12).lerp(V(19.5, 7.5, 10.5), eio(x.u)), V(46, 10, -6), 46); x.focus = 18; return s; });
  // ---- GOING THROUGH
  // 59.08 "Eu não esperei mais." — he RUNS through the junkyard, determined
  at(59.08, 'corre', x => { const s = JK_; x.noBg = true; const T = x.t; CK.userData.set(1, T, 0.3); put(x, s, N, 6, 0, Math.PI / 2); walkPath(N, T, 59.0, 60.3, [6, 0.2], [17.5, 0.0], { run: 1, stride: 3.0, linear: true }); alive(N, T); N.torso.rotation.x += 0.18; N.setFace({ eyes: 'angry', mouth: 'grimace', brow: 0.6 });
    const hp = headP(N, -0.7); camAt(x, hp.clone().add(V(5.6 - 0.8 * eio(x.u), 0.6, 2.2)), hp, 46); x.focus = 6; return s; });
  // 60.20 "Me espremi pela rachadura" — he squeezes into the crack (squash and stretch), pixels flaring around him
  const squeeze = (x, s, T, t0, t1) => { const u = cl((T - t0) / (t1 - t0)); put(x, s, N, mix(28.2, 30.0, eio(u)), 0, Math.PI / 2); N.allowObst = new Set(['parede-invisivel']); pose15(N, 'press2', 0.6, T); N.setFace({ eyes: 'squeeze', mouth: 'grimace', sweat: 1 }); const sq = sm(u);
    N.root.scale.set(1 - 0.25 * sq, 1 + 0.06 * Math.sin(T * 20) * sq, 1 - 0.55 * sq); N.torso.rotation.z += 0.08 * Math.sin(T * 24) * sq; return u; };
  at(60.20, 'espremi', x => { const s = JK_; const T = x.t; CK.userData.set(1, T * 1.6, 0.6 + 0.4 * Math.sin(T * 9)); squeeze(x, s, T, 60.3, 61.6); sparks(x, s, V(30, 3.0, 0), { r: 1.4, size: 0.4, col: '#ff7ae8', amt: 0.8, up: 2.4, speed: 1.0 }); hitW(x, Wjk, [[V(30, 3, 0), 60.5, 0.8], [V(30, 3, 0), 61.1, 0.8]], 0.15);
    camAt(x, V(35.5, 3.6, 4.2).lerp(V(34.2, 3.4, 3.2), eio(x.u)), V(29.4, 3.0, 0), 42); x.focus = 6; return s; });
  // 61.56 "e passei." — POP: he's pulled through; the crack flashes white
  at(61.56, 'passei', x => { const s = JK_; const T = x.t; const k = seg(T, 61.56, 61.95); CK.userData.set(1, T * 2, 1); if (k < 1) { squeeze(x, s, T, 60.3, 61.6); const e = eio(k); N.root.scale.multiplyScalar(1 - 0.95 * e); N.root.position.x = mix(30.0, 30.3, e); N.noFrame = true; }
    sparks(x, s, V(30, 3.0, 0), { r: 1.8, size: 0.6, col: '#ffffff', amt: 1, up: 3, speed: 1.4 }); flash(x, 61.85, 0.9, 0.5); camAt(x, V(24.5, 3.4, 4.6).lerp(V(26.5, 3.3, 3.0), eio(x.u)), V(30, 3.0, 0), 44); x.focus = 5; return s; });
  // ======================= THE REAL ROOM =======================
  const HERO_SPOT = deskP(1.3, -8.3);
  // hands on keyboard / mouse by IK (world targets just above the keys) — never into the desk
  const DO = { out: 1.6, back: 0.1 };
  const deskHands = (c, mode = 'type', T = 0, k = 1) => { if (k <= 0.001) return; const kb = RM.kb, ms = RU.mouse.position; if (mode === 'mouse') { if (c !== RAPK) handTo(c, 'L', V(kb.x - 0.5, RM.deck + 0.55, kb.z + 0.3), k, DO); } else handTo(c, 'L', V(kb.x - 0.55, RM.deck + 0.55, kb.z + 0.15 + 0.03 * Math.sin(T * 23)), k, DO); if (mode === 'type') handTo(c, 'R', V(kb.x + 0.55, RM.deck + 0.55 + 0.06 * Math.max(0, Math.sin(T * 26)), kb.z + 0.15), k, DO); else handTo(c, 'R', ms.clone().add(V(0, 0.55, 0.12)), k, DO); c.allowObst = new Set(['cadeira', 'teclado']); };
  const manPhone = (x, s, c, o = {}) => { pose15(c, 'phoneSit', 1, x.t); const ph = PH(x, s, P.phone, c, 'R', o.to || null, { sc: 1.6, up: 0.12 }); ph.draw({ mode: 'lock', time: '19:42' }); return ph; };
  // 62.55 "Do outro lado tinha um quarto." — he POPS OUT of a computer screen (the crack on it) and lands on a desk
  at(62.55, 'outrolado', x => { const s = RMs; const T = x.t; RU.ui.draw({ crack: 1 - seg(T, 63.2, 63.6), t: T, title: true }); const k = seg(T, 62.6, 63.25); put(x, s, N, 0, 0, 0, 0); N.root.scale.setScalar(TS * (0.2 + 0.8 * eo(cl(k * 1.8)))); N.allowObst = new Set(['mesa', 'teclado', 'monitor']);
    const p0 = scrP(0.1, -0.2).add(V(0, -0.5, 0.2)), p1 = HERO_SPOT; N.root.position.copy(p0.clone().lerp(p1, k)); N.root.position.y = mix(p0.y, p1.y, k) + 0.9 * Math.sin(Math.PI * k); N.root.rotation.y = 0.3; if (k >= 1) startle(N, T, 63.25, 0.6); alive(N, T); N.setFace({ eyes: 'wide', mouth: 'o' }); lookTo(N, V(0, 6, 4), 0.5 * seg(T, 63.3, 63.6));
    chairSit(x, s, RAP); RAP.noFrame = true; manPhone(x, s, RAP); flash(x, 62.55, 0.5, 0.35); camAt(x, V(3.8, 4.4, -5.6).lerp(V(3.0, 4.0, -6.2), eio(x.u)), V(-1.2, 3.9, -9.2), 44); x.focus = 5.8; return s; });
  // 64.25 "Gigante." — from his face, the camera flies back: the room is ENORMOUS
  at(63.19, 'quarto', x => { const s = RMs; const T = x.t; RU.ui.draw({ title: true }); put(x, s, N, HERO_SPOT.x, HERO_SPOT.z, 0.15, RM.deck); tiny(N); alive(N, T); pose15(N, 'lookUp', 0.8, T); N.setFace({ eyes: 'shock', mouth: 'o' }); lookTo(N, V(4, 12, 6), 0.6); chairSit(x, s, RAP); RAP.noFrame = true; manPhone(x, s, RAP);
    const hp = headP(N, -0.15); const k = eio(seg(T, 64.2, 65.05)); camAt(x, hp.clone().add(V(0.6, 0.15, 1.8)).lerp(V(12, 12.5, 14), k), hp.clone().lerp(V(-1, 4, -6), k), 44 + 8 * k); x.focus = camera.position.distanceTo(hp); return s; });
  // 65.12 "Na parede, o mesmo desenho do balão." — the SAME drawing, big, taped on the wall; he holds his small copy up to compare
  at(65.12, 'desenho', x => { const s = RMs; const T = x.t; RU.ui.draw({ title: true }); put(x, s, N, 1.4, -8.4, -2.25, RM.deck); tiny(N); alive(N, T); lookTo(N, RM.draw, 0.9); N.setFace({ eyes: 'wide', mouth: 'smallo' }); chairSit(x, s, RAP); RAP.noFrame = true; manPhone(x, s, RAP);
    const d = P.drawing; s.add(d); d.scale.setScalar(0.24); pose15(N, 'holdUp', gestW(T, 65.8, 9), T); d.position.copy(palm(N, 'R').lerp(palm(N, 'L'), 0.5)).add(dirOf(N, 0, 0).multiplyScalar(0.1)).add(V(0, 0.08, 0)); d.rotation.set(0, N.root.rotation.y + Math.PI, 0);
    camAt(x, V(3.0, 4.0, -6.4).lerp(V(2.5, 3.9, -6.8), eio(x.u)), V(-1.4, 5.6, -10.6), 54); if (T > 65.85) camera.fov *= 1 - 0.1 * eo(seg(T, 65.85, 66.1)); x.focus = 6; return s; });
  at(66.90, 'dobalao', x => { const s = RMs; const T = x.t; RU.ui.draw({ title: true }); put(x, s, N, 1.0, -8.8, -2.25, RM.deck); tiny(N); alive(N, T); pose15(N, 'holdUp', 1, T); N.noFrame = true; const d = P.drawing; s.add(d); d.scale.setScalar(0.24); d.position.copy(palm(N, 'R').lerp(palm(N, 'L'), 0.5)).add(dirOf(N, 0, 0).multiplyScalar(0.1)).add(V(0, 0.08, 0)); d.rotation.set(0, N.root.rotation.y + Math.PI, 0);
    chairSit(x, s, RAP); RAP.noFrame = true; manPhone(x, s, RAP); const back = dirOf(N, Math.PI, 0); const cp = d.position.clone().addScaledVector(back, 1.6).add(V(0.5, 0.95, 0)); camAt(x, cp.clone().lerp(cp.clone().addScaledVector(back, -0.3), eio(x.u)), d.position.clone().lerp(RM.draw, 0.18), 50); x.focus = 1.4; return s; });
  // 67.41 "E numa mesa, um computador ligado," — gliding over the desk: mug, pencils, keyboard... the glowing monitor; he walks toward it
  at(67.41, 'computador', x => { const s = RMs; const T = x.t; RU.ui.draw({ title: true }); put(x, s, N, 1.6, -8.0, -Math.PI / 2, RM.deck); tiny(N); walkPath(N, T, 67.41, 69.5, [3.4, -8.6], [1.4, -9.2], { stride: 0.5 }); N.root.position.y = RM.deck; alive(N, T); N.setFace({ eyes: 'happy', mouth: 'smallo' }); lookTo(N, RM.scr, 0.5);
    chairSit(x, s, RAP); RAP.noFrame = true; manPhone(x, s, RAP); const hp = headP(N, -0.15); camAt(x, hp.clone().add(V(-0.9 + 0.3 * eio(x.u), 0.55, 2.4)), hp.clone().add(V(-0.25, 0.1, 0)), 48); x.focus = 2.9; return s; });
  // 69.65 "com a minha cidade na tela," — his hand on the glass: HIS city, live, on the screen
  at(69.65, 'natela', x => { const s = RMs; const T = x.t; RU.ui.draw({ title: true }); screenView(x, S.city, V(-40 + 6 * x.u, 70, 62), V(6, 0, -10), 46); put(x, s, N, -2.0, -9.6, -2.6, RM.deck); tiny(N); alive(N, T); pose15(N, 'tap', gestW(T, 69.9, 9), T); N.setFace({ eyes: 'shock', mouth: 'o' }); lookTo(N, RM.scr, 0.8);
    chairSit(x, s, RAP); RAP.noFrame = true; manPhone(x, s, RAP); camAt(x, V(1.4, 4.6, -6.8).lerp(V(0.6, 4.7, -7.3), eio(x.u)), V(-2.6, 4.7, -10.2), 44); x.focus = 4; return s; });
  // 71.20 "pequena." — over the shoulder of the man, high: the whole screen, the town tiny on it
  at(71.20, 'pequena', x => { const s = RMs; const T = x.t; RU.ui.draw({ title: true }); screenView(x, S.city, V(-34, 74, 60), V(6, 0, -10), 46); put(x, s, N, -0.6, -9.6, -2.8, RM.deck); tiny(N); alive(N, T); N.noFrame = true; chairSit(x, s, RAP); RAP.noFrame = true; manPhone(x, s, RAP);
    camAt(x, V(-3.0, 10.4, -3.8).lerp(V(-3.1, 9.0, -5.6), eio(x.u)), V(-3.2, 5.1, -10.4), 58); x.focus = 6; return s; });
  // 71.81 "Sentado na frente," — from the desk: the man in the chair, looking at his phone (he's on the desk, small, in the foreground)
  at(71.81, 'sentado', x => { const s = RMs; const T = x.t; RU.ui.draw({ title: true }); put(x, s, N, -0.6, -7.9, Math.PI - 0.3, RM.deck); tiny(N); alive(N, T); N.noFrame = true; chairSit(x, s, RAP); alive(RAP, T); manPhone(x, s, RAP); RAP.setFace({ eyes: 'tired', mouth: 'flat' }); RAP.head.rotation.x += 0.35;
    shot(x, headP(RAP, -0.9), V(0.55, 0.12, -0.83), 6.6, 44, { push: 0.12, orb: 0.05 }); x.focus = camera.position.distanceTo(headP(RAP)); return s; });
  // 72.86 "um rapaz já adulto," — his face, lit by the phone
  at(72.86, 'rapaz', x => { const s = RMs; const T = x.t; chairSit(x, s, RAP); alive(RAP, T); manPhone(x, s, RAP); RAP.setFace({ eyes: 'tired', mouth: 'flat' }); RAP.head.rotation.x += 0.3; shot(x, headP(RAP, -0.3), V(0.4, -0.08, -1), 3.8, 44, { push: 0.14, orb: 0.06 }); return s; });
  // 74.34 "de terno," — tilt down: suit, tie
  at(74.34, 'terno', x => { const s = RMs; const T = x.t; chairSit(x, s, RAP); alive(RAP, T); manPhone(x, s, RAP); RAP.head.rotation.x += 0.3; const k = eio(x.u); camAt(x, V(-1.6, 4.6 - 0.6 * k, -9.0), headP(RAP, -0.25 - 1.0 * k), 42); x.focus = 4.2; return s; });
  // 75.04 "mexendo no celular." — insert: thumb scrolling the phone
  at(75.04, 'celular', x => { const s = RMs; const T = x.t; chairSit(x, s, RAP); alive(RAP, T); const ph = manPhone(x, s, RAP); RAP.head.rotation.x += 0.3; ph.draw({ mode: 'home', time: '19:42' }); RAP.noFrame = true; const hd = headP(RAP, -0.1); const pp = ph.getWorldPosition(V(0, 0, 0)); ph.draw({ mode: 'list', time: '19:42' }); shot(x, pp.clone().lerp(hd, 0.4), V(0.6, 0.22, -0.77), 3.0, 40, { push: 0.12, orb: -0.05 }); x.focus = camera.position.distanceTo(pp); return s; });
  // 76.20 "Ele me viu" — he looks up from the phone: there's a tiny guy on his desk, waving
  const twoShot = (x, s, T, o = {}) => { put(x, s, N, HERO_SPOT.x, HERO_SPOT.z, -0.95, RM.deck); tiny(N); alive(N, T); chairSit(x, s, RAP, o.tip || 0); alive(RAP, T); return s; };
  at(76.20, 'meviu', x => { const s = RMs; const T = x.t; twoShot(x, s, T); manPhone(x, s, RAP); pose15(N, 'waveR', gestW(T, 76.3, 9), T); N.setFace({ eyes: 'happy', mouth: 'grin' }); const up = sm(seg(T, 76.4, 76.7)); RAP.head.rotation.x += 0.3 * (1 - up); lookTo(RAP, headP(N), up); RAP.setFace(up > 0.5 ? { eyes: 'shock', mouth: 'smallo' } : { eyes: 'tired', mouth: 'flat' });
    camAt(x, V(3.6, 4.6, -10.0).lerp(V(3.1, 4.5, -9.6), eio(x.u)), V(-1.4, 4.2, -7.2), 48); x.focus = 5.2; return s; });
  // 76.76 "e quase caiu da cadeira." — the chair tips back, arms flailing, phone flying — and he grabs the desk
  at(76.76, 'caiu', x => { const s = RMs; const T = x.t; const tip = 0.42 * Math.sin(Math.PI * cl((T - 76.85) / 1.2)) * (1 + 0.15 * Math.sin(T * 12)); twoShot(x, s, T, { tip: Math.max(0, tip) }); pose15(RAP, 'flail', gestW(T, 76.6, 77.9), T); RAP.setFace({ eyes: 'circle', mouth: 'scream' }); startle(N, T, 76.9, 0.6); N.setFace({ eyes: 'circle', mouth: 'o' });
    const ph = P.phone; s.add(ph); ph.draw({ mode: 'lock', time: '19:42' }); const u = cl((T - 76.85) / 1.1); ph.position.copy(V(RM.chair.x + 0.2, 4.2 + 3.2 * u - 5.0 * u * u + 0.0, RM.chair.z - 1.4 + 1.2 * u)); ph.rotation.set(u * 9, u * 4, 0); ph.visible = u < 1 && ph.position.y > 1.7;
    camAt(x, V(4.6, 5.4, -10.6).lerp(V(4.0, 5.2, -10.2), eio(x.u)), V(-1.8, 4.0, -6.4), 52); x.focus = 6.5; if (T > 76.95) camera.position.y += 0.08 * Math.sin(T * 50) * Math.exp(-(T - 76.95) * 4); return s; });
  // 78.52 "Eu perguntei, quem é você?" — his POV, looking down: the tiny guy, hands on hips, then POINTING up at him
  at(78.52, 'quemevoce', x => { const s = RMs; const T = x.t; twoShot(x, s, T); RAP.noFrame = true; N.root.rotation.y = -0.45; pose15(N, 'handsHips', gestW(T, 78.6, 79.25), T); pose15(N, 'pointAt', gestW(T, 79.27, 9), T); talk(N, T, seg(T, 78.56, 78.7) * (T < 80.0 ? 1 : 0)); N.setFace({ eyes: 'angry', brow: 0.3 }); lookTo(N, camera.position, 0.9);
    camAt(x, V(-0.6, 6.6, -5.6).lerp(V(-0.2, 6.0, -6.0), eio(x.u)), headP(N, -0.35), 40); if (T > 79.27) camera.fov *= 1 - 0.14 * eo(seg(T, 79.27, 79.52)); x.focus = camera.position.distanceTo(headP(N)); return s; });
  // 80.03 "Ele olhou pra tela," — he turns to the screen (his city on it)
  at(80.03, 'olhoutela', x => { const s = RMs; const T = x.t; twoShot(x, s, T); RU.ui.draw({ title: true }); screenView(x, S.city, V(-34, 74, 60), V(6, 0, -10), 46); const k = sm(seg(T, 80.1, 80.5)); lookTo(RAP, headP(N), 1 - k); lookTo(RAP, RM.scr, k); RAP.setFace({ eyes: 'wide', mouth: 'smallo' }); N.noFrame = true;
    shot(x, headP(RAP, -0.2), V(0.85, 0.02, -0.55), 4.6, 42, { push: 0.1, orb: 0.06 }); return s; });
  // 81.15 "depois pra mim." — and back down at the tiny guy
  at(81.15, 'pramim', x => { const s = RMs; const T = x.t; twoShot(x, s, T); const k = sm(seg(T, 81.2, 81.55)); lookTo(RAP, RM.scr, 1 - k); lookTo(RAP, headP(N), k); RAP.setFace({ eyes: 'wide', mouth: 'flat' }); N.noFrame = true; shot(x, headP(RAP, -0.2), V(0.9, 0.05, -0.4), 4.4, 42, { push: 0.1, orb: -0.05 }); return s; });
  // 81.95 "E disse," — he leans in, close to the desk
  at(81.95, 'disse', x => { const s = RMs; const T = x.t; twoShot(x, s, T); const lean = sm(seg(T, 81.95, 82.5)); RAP.torso.rotation.x += 0.14 * lean; lookTo(RAP, headP(N), 1); RAP.setFace({ eyes: 'normal', mouth: 'smile' }); N.setFace({ eyes: 'wide', mouth: 'smallo' }); lookTo(N, headP(RAP), 0.8);
    camAt(x, V(2.8, 4.5, -9.8).lerp(V(2.4, 4.6, -9.4), eio(x.u)), V(0.0, 3.9, -7.3), 48); x.focus = 5; return s; });
  // 82.55 "eu construí você." — close on him, soft, warm smile, an open hand toward the little one
  at(82.55, 'construi', x => { const s = RMs; const T = x.t; twoShot(x, s, T); RAP.torso.rotation.x += 0.14; lookTo(RAP, headP(N), 1); pose15(RAP, 'offerL', gestW(T, 82.9, 9), T); talk(RAP, T, T < 83.55 ? 1 : 0); RAP.setFace({ eyes: 'happy', mouth: 'smile', blush: 0.3 }); N.noFrame = true; warm(0.5);
    shot(x, headP(RAP, -0.3), V(0.45, -0.12, -1), 3.4, 42, { push: 0.12, orb: 0.05, punch: 82.86, pk: 0.1 }); return s; });
  // ---- FLASHBACK (warm): him at ten
  const kidAt = (x, s, T) => { RMs.userData.setDim(0, 1); flashback(); chairSit(x, s, RAPK, 0, { noLap: true }); alive(RAPK, T); return RAPK; };
  // 83.66 "Quando tinha dez anos," — the same room, summer: a ten-year-old at the computer, eyes shining
  at(83.66, 'dezanos', x => { const s = RMs; const T = x.t; kidAt(x, s, T); pose15(RAPK, 'mouseR', 1, T); deskHands(RAPK, 'mouse', T); handTo(RAPK, 'L', V(RM.chair.x - 0.55, 1.75, RM.chair.z - 0.55), 1); RAPK.setFace({ eyes: 'happy', mouth: 'grin' }); lookTo(RAPK, RM.scr, 0.8); RU.ui.draw({ title: true }); screenView(x, S.street, V(-30, 40, 46), V(-10, 0, 10), 46);
    shot(x, headP(RAPK, -0.4), V(0.75, 0.08, -0.62), 6.4, 42, { push: 0.12, orb: 0.06 }); return s; });
  // 85.24 "ele passou as férias inteiras" — timelapse: the wall clock spinning, light outside going day-night-day, he never leaves the chair
  at(85.24, 'ferias', x => { const s = RMs; const T = x.t; kidAt(x, s, T); const cyc = (T - 85.24) * 2.2; RMs.userData.setDim(0.5 + 0.5 * Math.sin(cyc * Math.PI), 0.5 - 0.5 * Math.sin(cyc * Math.PI)); RU.clock.set(((T - 85.24) * 30) % 12, ((T - 85.24) * 360) % 60); pose15(RAPK, 'typeK', 1, T); deskHands(RAPK, 'type', T);
    RAPK.setFace({ eyes: 'happy', mouth: 'smile' }); RU.ui.draw({ title: true }); screenView(x, S.street, V(-30, 40, 46), V(-10, 0, 10), 46); camAt(x, V(2.8, 5.8, -10.0).lerp(V(2.3, 5.5, -9.6), eio(x.u)), V(-3.0, 4.4, -6.2), 52); x.focus = 6; return s; });
  // 86.85 "montando a minha cidade." — (warm) in the street, the houses ASSEMBLE block by block
  at(86.85, 'montando', x => { const s = ST_; const T = x.t; flashback(); const k = seg(T, 86.9, 88.1); dis(x, s, STU.dis.neigh, k, { rev: true, dur: 1.2 }); dis(x, s, STU.dis.bakery, cl(k * 1.25), { rev: true, dur: 1.2 }); STU.dis.apt.set(1);
    camAt(x, V(-20, 10, 26).lerp(V(-19, 9, 24), eio(x.u)), V(-18, 6, 0), 46); x.focus = 30; return s; });
  // 88.18 "Cada rua," — the road paints itself along the street
  at(88.18, 'rua', x => { const s = ST_; const T = x.t; flashback(); STU.dis.apt.set(1); const k = eio(seg(T, 88.22, 89.0)); const rd = s.children.find(o => o.isMesh && o.geometry?.parameters?.width === ST.bar + 130 && o.geometry.parameters.depth === 13); const L0 = ST.bar + 130; if (rd) { rd.scale.x = Math.max(0.001, k); rd.position.x = (ST.bar - L0) + L0 * k / 2; }
    sparks(x, s, V(rd ? ST.bar - L0 + L0 * k : 0, 0.5, 17), { r: 2.5, size: 0.7, col: '#ffe08a', amt: 1 - seg(T, 88.9, 89.05), up: 2 }); camAt(x, V(-30, 16, 26).lerp(V(-24, 15, 25), eio(x.u)), V(-10, 0, 17), 48); x.focus = 30; return s; });
  // 89.05 "cada casa," — the apartment block rises, block by block
  at(89.05, 'casa2', x => { const s = ST_; const T = x.t; flashback(); dis(x, s, STU.dis.apt, seg(T, 89.08, 89.95), { rev: true, dur: 1.0, n: 160 }); camAt(x, V(8, 8, -8).lerp(V(7, 9, -6), eio(x.u)), V(6.6, 18, 38), 50); x.focus = 30; return s; });
  // 90.01 "cada pessoa." — a person spawns in a column of light (the baker), looks at his hands, smiles
  at(90.01, 'pessoa', x => { const s = ST_; const T = x.t; flashback(); put(x, s, PAD, -28, 10, 0.2); alive(PAD, T); const k = seg(T, 90.05, 90.75); if (k < 1) teleport(x, s, PAD, k, true); else PAD.root.scale.setScalar(PAD.baseScale); PAD.setFace({ eyes: 'happy', mouth: 'grin' }); pose15(PAD, 'armsOpen', gestW(T, 90.5, 9), T);
    shot(x, headP(PAD, -1.4), V(0.1, 0.1, 1), 9.5, 44, { push: 0.12, orb: 0.06 }); return s; });
  // 90.97 "A setinha no céu" — the arrow over the town...
  at(90.97, 'setaceu', x => { const s = CT; const T = x.t; const cp = V(-6 + 6 * x.u, 40, -8); cursorAt(x, s, P.cursor, cp, 9); camAt(x, V(4, 6, 24).lerp(V(3, 6.5, 22), eio(x.u)), cp.clone().add(V(0, -8, 0)), 52); x.focus = 40; x.noBg = true; return s; });
  // 91.90 "era ele." — ...is his hand on the mouse: the screen arrow moves with it
  at(91.90, 'eraele', x => { const s = RMs; const T = x.t; chairSit(x, s, RAP); alive(RAP, T); pose15(RAP, 'mouseR', 1, T); RAP.noFrame = true; const mx = 0.25 * Math.sin((T - 91.9) * 3.2); const mz = 0.15 * Math.cos((T - 91.9) * 2.6);
    const ms = RU.mouse; ms.position.set(RM.mouse.x + mx, RM.deck + 0.05, RM.mouse.z + mz); deskHands(RAP, 'mouse', T); RU.ui.draw({ title: true, cursor: [400 + mx * 900, 300 + mz * 900] }); screenView(x, S.city, V(-34, 74, 60), V(6, 0, -10), 46);
    camAt(x, V(2.4, 4.4, -9.6).lerp(V(1.8, 4.1, -9.4), eio(x.u)), V(-1.0, 3.2, -8.0), 46); x.focus = 3.2; return s; });
  // 92.79 "As placas de em construção" — the barrier sign, the grey half behind
  at(92.79, 'placas', x => { const s = ST_; const T = x.t; camAt(x, V(4.2, 2.6, 21).lerp(V(6.0, 3.0, 19.6), eio(x.u)), V(14, 4.2, 15), 44); x.focus = 7; return s; });
  // 94.46 "eram as coisas que ele ia terminar depois." — flashback: the kid sticks a note "DEPOIS!" on the monitor and stretches
  at(94.46, 'depois', x => { const s = RMs; const T = x.t; kidAt(x, s, T); RU.ui.draw({ title: true }); screenView(x, S.street, V(30, 34, 50), V(20, 0, 12), 46); pose15(RAPK, 'stretch', gestW(T, 95.6, 9), T); pose15(RAPK, 'typeK', 1 - gestW(T, 95.4, 9), T); deskHands(RAPK, 'type', T, 1 - gestW(T, 95.4, 9)); RAPK.setFace(T < 95.5 ? { eyes: 'happy', mouth: 'smile' } : { eyes: 'closed', mouth: 'o' });
    shot(x, headP(RAPK, -0.5).lerp(RM.scr, 0.35), V(0.8, 0.15, 0.2), 9.5, 46, { push: 0.12, orb: 0.05 }); return s; });
  // 97.00 "Mas ele cresceu," — the chair spins: kid -> grown man in a suit (gold swirl)
  at(97.00, 'cresceu', x => { const s = RMs; const T = x.t; const sw = 97.4; const spin = (T - 97.0) * 5.5; if (T < sw) { kidAt(x, s, T); RAPK.root.rotation.y = Math.PI + spin; RAPK.root.updateMatrixWorld(true); pose15(RAPK, 'armsUp', 1, T); RU.chair.userData.set(0, spin); RAPK.setFace({ eyes: 'happy', mouth: 'grin' });  }
    else { RMs.userData.setDim(0.3, 0); tint(1, 1, 1); const sp2 = 0; chairSit(x, s, RAP, 0, { ry: Math.PI + sp2 }); RU.chair.userData.set(0, sp2); RAP.setFace({ eyes: 'tired', mouth: 'flat' }); }
    sparks(x, s, V(RM.chair.x, 3.2, RM.chair.z), { r: 1.8, size: 0.6, col: '#ffe08a', amt: Math.sin(Math.PI * seg(T, 97.1, 97.8)), up: 4, speed: 1.4 }); flash(x, sw, 0.6, 0.3); camAt(x, V(3.2, 5.4, -0.4).lerp(V(2.4, 5.2, -1.6), eio(x.u)), V(-3.2, 3.4, -5.2), 46); x.focus = 6.5; return s; });
  // 98.05 "arrumou emprego" — the office: he types, papers piling, tie loosened
  at(98.05, 'emprego', x => { const s = OF; const T = x.t; const st = { x: -3.0, z: -3.4, ry: 0 }; sitAt(x, s, RAP, st); alive(RAP, T); pose15(RAP, 'typeK', 1, T); RAP.armR.wrist.rotation.x += 0.2 * Math.sin(T * 24); RAP.setFace({ eyes: 'tired', mouth: 'flat' });
    shot(x, headP(RAP, -0.6), V(0.5, 0.18, 0.85), 8, 44, { push: 0.14, orb: 0.06 }); return s; });
  // 98.83 "e parou de entrar." — the room at night, empty chair, the ENTRAR screen waiting in the dark
  at(98.83, 'parou', x => { const s = RMs; const T = x.t; RMs.userData.setDim(0.85, 0); cool(0.6); RU.ui.draw({ button: 0.75, dark: 0.35 }); screenView(x, S.city, V(-34, 74, 60), V(6, 0, -10), 46); RU.screenLight.intensity = 6;
    camAt(x, V(2.4, 6.4, 1.0).lerp(V(0.6, 5.8, -2.8), eio(x.u)), V(-3.2, 4.6, -10.2), 46); x.focus = 9; x.noBg = true; return s; });
  // 100.12 "Os prédios estavam sumindo" — back in the town: another block vanishing
  at(100.12, 'sumindo', x => { const s = ST_; const T = x.t; STU.dis.neigh.set(1); STU.dis.bakery.set(1); dis(x, s, STU.dis.apt, seg(T, 100.2, 101.6), { dur: 1.4 }); camAt(x, V(-14, 4, 18).lerp(V(-12, 4.6, 17), eio(x.u)), V(6.6, 19, 40), 50); x.focus = 26; return s; });
  // 101.51 "porque ninguém lembrava mais deles." — him alone where the neighbour's house was, head down; colour draining
  at(101.51, 'lembrava', x => { const s = ST_; const T = x.t; STU.dis.neigh.set(1); STU.dis.bakery.set(1); STU.dis.apt.set(1); grade.sat.value = 1.4 - 0.45 * x.u; put(x, s, N, -12, 4, 0.2); alive(N, T, 0.6); pose15(N, 'sad', 1, T); N.setFace({ eyes: 'sad', mouth: 'frown', tears: 0.5 }); N.head.rotation.x += 0.05;
    shot(x, headP(N, -0.9), V(0.15, 0.02, 1), 8, 44, { push: 0.16, orb: 0.03 }); return s; });
  // ---- SHOWING HIM
  // 103.62 "Eu mostrei a cidade pra ele pela tela." — he stands by the screen, both arms presenting it; the man leans in
  at(103.62, 'mostrei', x => { const s = RMs; const T = x.t; put(x, s, N, 1.0, -9.4, -0.6, RM.deck); tiny(N); alive(N, T); pose15(N, 'inviteIn', gestW(T, 103.8, 9), T); N.setFace({ eyes: 'happy', mouth: 'grin' }); lookTo(N, headP(RAP), 0.6); talk(N, T, 0.6);
    chairSit(x, s, RAP); RAP.torso.rotation.x += 0.3 * sm(seg(T, 103.7, 104.3)); lookTo(RAP, RM.scr, 0.8); RAP.setFace({ eyes: 'normal', mouth: 'flat' }); RU.ui.draw({ title: true }); screenView(x, S.city, V(-34, 74, 60), V(6, 0, -10), 46);
    camAt(x, V(3.0, 5.2, -11.2).lerp(V(2.6, 5.0, -10.8), eio(x.u)), V(-1.0, 4.2, -8.2), 52); x.focus = 4; return s; });
  // 105.74 "A padaria que ele fez torta." — the screen: the crooked bakery (the live camera tilts with it)
  at(105.74, 'torta', x => { const s = RMs; const T = x.t; chairSit(x, s, RAP); RAP.noFrame = true; RU.ui.draw({ title: true }); const tl = sm(seg(T, 106.7, 107.1)); screenView(x, S.street, V(-30 + 1.5 * x.u, 7.5, 24), V(-30, 6.5, 0), 44); x.screenRoll = 0.09 * tl;
    camAt(x, V(-3.2, 9.6, -4.4).lerp(V(-3.2, 8.4, -6.2), eio(x.u)), V(-3.2, 5.1, -10.4), 52); x.focus = 6; return s; });
  // 107.28 "O pescador que ele desenhou com três dedos." — the screen: the fisherman waving... with THREE FINGERS
  at(107.28, 'tresdedos', x => { const s = RMs; const T = x.t; chairSit(x, s, RAP); RAP.noFrame = true; RU.ui.draw({ title: true }); place(SH_, PESC, FISH.x, FISH.z, -Math.PI / 2 + 0.4, SH.deck); pose15(PESC, 'waveR', 1, T); PESC.armR.piv.rotation.z += 0.12 * Math.sin(T * 8); PESC.setFace({ eyes: 'happy', mouth: 'grin' });
    PESC.root.updateMatrixWorld(true); const hand = palm(PESC, 'R'); const face = headP(PESC, -0.2); const k = eio(seg(T, 108.8, 109.2)); const look = face.clone().lerp(hand, k); const fw = dirOf(PESC, 0, 0); screenView(x, SH_, look.clone().addScaledVector(fw, 5.5 - 3.2 * k).add(V(0, 0.4, 0)), look, 40);
    camAt(x, V(-3.2, 9.6, -4.4).lerp(V(-3.2, 8.2, -6.4), eio(x.u)), V(-3.2, 5.1, -10.4), 52); x.focus = 6; return s; });
  // 109.66 "Ele ficou quieto um tempão." — his face in the light of the screen, silent; the wall clock ticking
  at(109.66, 'quieto', x => { const s = RMs; const T = x.t; chairSit(x, s, RAP); alive(RAP, T, 0.4); lookTo(RAP, RM.scr, 1); RAP.setFace({ eyes: 'sad', mouth: 'flat' }); RU.screenLight.intensity = 16 + 4 * Math.sin(T * 3); RU.clock.set(7, 40 + (T - 109.66) * 6);
    put(x, s, N, 1.4, -8.2, Math.PI - 0.9, RM.deck); tiny(N); alive(N, T); N.noFrame = true; shot(x, headP(RAP, -0.25), V(0.8, -0.02, -0.6), 5.2, 40, { push: 0.1, orb: 0.03 }); return s; });
  // 111.50 "Depois, tirou o paletó," — he stands and flings the jacket onto the chair back
  at(111.50, 'paleto', x => { const s = RMs; const T = x.t; RU.chair.userData.set(0); put(x, s, RAP2, 0.4, -4.2, -0.6); alive(RAP2, T); pose15(RAP2, 'throwJ', gestW(T, 111.9, 9, 0.2), T); RAP2.setFace({ eyes: 'angry', mouth: 'smirk', brow: 0.4 }); lookTo(RAP2, V(-3.2, 5.4, -5.0), 0.5);
    const j = P.jacket; s.add(j); const u = cl((T - 112.2) / 0.55); if (T < 112.2) { j.position.copy(palm(RAP2, 'R')).add(V(0, -1.0, 0)); j.rotation.set(0.2, 1.2, 0.3); } else { const a = palm(RAP2, 'R'), b = V(RM.chair.x, 3.55, RM.chair.z + 0.95); j.position.copy(a.lerp(b, eo(u))); j.position.y += 1.6 * Math.sin(Math.PI * u); j.rotation.set(0.2 + 1.2 * u, 1.2 + 2.0 * u, 0.3 - 0.3 * u); if (u >= 1) j.rotation.set(-0.15, Math.PI, 0); }
    x.blobs.push({ obj: j, center: () => j.position.clone(), r: 0.5, allow: new Set(['rapaz2']), allowObst: new Set(['cadeira']) }); shot(x, V(-1.4, 4.2, -4.6), V(-0.15, 0.12, 1), 12, 46, { push: 0.12, orb: 0.04 }); return s; });
  // 113.15 "sentou direito" — he sits up straight, hands on keyboard and mouse, determined
  at(113.15, 'direito', x => { const s = RMs; const T = x.t; const j = P.jacket; s.add(j); j.position.set(RM.chair.x, 3.55, RM.chair.z + 0.95); j.rotation.set(-0.15, Math.PI, 0); chairSit(x, s, RAP2); alive(RAP2, T); RAP2.allowObst = new Set(['cadeira']);
    pose15(RAP2, 'mouseR', gestW(T, 113.3, 9), T); deskHands(RAP2, 'mouse', T, gestW(T, 113.3, 9)); RAP2.torso.rotation.x -= 0.08; RAP2.setFace({ eyes: 'angry', mouth: 'smile', brow: 0.5 }); lookTo(RAP2, RM.scr, 0.9); RU.ui.draw({ button: 1 }); screenView(x, S.city, V(-34, 74, 60), V(6, 0, -10), 46);
    shot(x, headP(RAP2, -0.6), V(0.82, 0.08, -0.58), 6.4, 42, { push: 0.14, orb: 0.06 }); return s; });
  // 113.94 "e clicou em entrar." — finger CLICK on "entrar": the button presses, a ring bursts from the screen
  at(113.94, 'clicou', x => { const s = RMs; const T = x.t; chairSit(x, s, RAP2, 0, { noLap: true }); RAP2.noFrame = true; const j = P.jacket; s.add(j); j.position.set(RM.chair.x, 3.55, RM.chair.z + 0.95); j.rotation.set(-0.15, Math.PI, 0); pose15(RAP2, 'mouseR', 1, T); const ms = RU.mouse; deskHands(RAP2, 'mouse', T);
    const pr = Math.sin(Math.PI * seg(T, 114.88, 115.12)); RU.mouseBtn.position.y = 0.14 - 0.04 * pr; RU.ui.draw({ button: 1, press: pr }); screenView(x, S.city, V(-34, 74, 60), V(6, 0, -10), 46); if (T > 114.95) { ringFx(x, s, scrP(0, 0).add(V(0, 0, 0.1)), seg(T, 114.95, 115.5), 3, V(0, 0, 1)); RU.screenLight.intensity = 14 + 40 * (1 - seg(T, 114.95, 115.4)); }
    const mw = ms.getWorldPosition(V(0, 0, 0)); const k = eio(x.u); camAt(x, V(1.3, 5.3, -5.6).lerp(V(0.7, 5.0, -6.3), k), mw.clone().add(V(0, 0.3, 0)).lerp(scrP(0, -0.1), 0.6 * sm(seg(T, 114.95, 115.4))), 40); x.focus = camera.position.distanceTo(mw); return s; });
  // ---- BACK IN THE TOWN
  // 115.60 "No céu da minha cidade," — everyone in the square looks up
  const crowd = (x, s, T) => { const L_ = [[VIZ, -2.0, -2.8, 0.2], [PAD, 0.6, 1.2, 0.0], [K[0], 2.6, -0.8, -0.2], [A[2], 7.2, 1.8, -0.4], [K[4], -7.4, 2.4, 0.5]]; L_.forEach(([c, px, pz, ry], i) => { put(x, s, c, px, pz, ry); alive(c, T, 1, i); pose15(c, 'lookUp', 0.8, T); c.noFrame = i > 2; }); return L_; };
  at(115.60, 'ceu', x => { const s = CT; const T = x.t; const L_ = crowd(x, s, T); L_.forEach(([c]) => c.setFace({ eyes: 'wide', mouth: 'smallo' })); camAt(x, V(0, 3.0, 13).lerp(V(0.4, 2.6, 11), eio(x.u)), V(0, 8, -4), 48); x.focus = 12; return s; });
  // 116.99 "a setinha voltou." — the arrow sparkles back in the sky; they cheer
  at(116.99, 'voltou2', x => { const s = CT; const T = x.t; const L_ = crowd(x, s, T); L_.forEach(([c], i) => { pose15(c, 'armsUp', gestW(T, 117.4 + i * 0.06, 9), T); c.setFace({ eyes: 'happy', mouth: 'laugh' }); }); const k = springE(seg(T, 117.1, 117.6)); const cp = V(2, 30, -12);
    if (k > 0.001) { cursorAt(x, s, P.cursor, cp, 9 * k); sparks(x, s, cp, { r: 6, size: 1.4, col: '#fff2a0', amt: 1 - seg(T, 117.6, 118.1), up: 4 }); } camAt(x, V(1, 2.2, 14).lerp(V(1.2, 2.4, 12.6), eio(x.u)), V(1.4, 14, -6), 50); x.focus = 12; return s; });
  // 118.16 "E uma por uma," — the barrier signs flip, one after the other
  const flipT = i => 118.35 + i * 0.3; const signsFlip = (T, scale = 1) => STU.signs.forEach((sg, i) => { const k = springE(seg(T, flipT(i), flipT(i) + 0.45)); sg.userData.set(k, 0.3 * k); });
  at(118.16, 'umapor', x => { const s = ST_; const T = x.t; signsFlip(T); camAt(x, V(4.2, 3.2, 8.4).lerp(V(5.4, 3.4, 9.6), eio(x.u)), V(12, 3.3, 17), 40); x.focus = 8; return s; });
  // 119.31 "as placas de em construção" — wide: every sign turning green, the grey buildings filling with colour
  at(119.31, 'todas', x => { const s = ST_; const T = x.t; signsFlip(T); STU.setFinished(eio(seg(T, 119.4, 120.9))); camAt(x, V(-4, 24, 25).lerp(V(-2, 22, 24), eio(x.u)), V(28, 2, 14), 46); x.focus = 34; return s; });
  // 120.98 "viraram uma só:" — the plates fly up and merge into ONE arch over the road
  at(120.98, 'umaso', x => { const s = ST_; const T = x.t; STU.setFinished(1); STU.signs.forEach(sg => sg.userData.set(1, 0.3)); const k = seg(T, 121.0, 121.85); const top = V(ST.bar, 13.2, 17);
    STU.signs.forEach((sg, i) => { const pv = sg.userData.piv; sg.updateMatrixWorld(true); const w0 = sg.localToWorld(V(0, 3.35, 0)); const kk = eio(cl(k * 1.15 - i * 0.02)); const wp = w0.clone().lerp(top, kk); wp.y += 4 * Math.sin(Math.PI * kk); pv.position.copy(sg.worldToLocal(wp)); pv.scale.setScalar(1 - 0.85 * kk); pv.visible = kk < 0.98; });
    const a = STU.arch; a.visible = T > 121.7; a.scale.setScalar(springE(seg(T, 121.7, 122.2))); if (T > 121.7) sparks(x, s, top, { r: 7, size: 1.2, col: '#ffe08a', amt: 1 - seg(T, 121.8, 122.49), up: 3 });
    camAt(x, V(-6, 6, 9).lerp(V(-4, 6.5, 10), eio(x.u)), V(ST.bar, 9, 17), 50); x.focus = 18; return s; });
  // 122.49 "Bem-vindo." — under the glowing arch: everyone cheering, confetti; HIM in front, arms up
  at(122.49, 'bemvindo', x => { const s = ST_; x.noBg = true; const T = x.t; STU.setFinished(1); STU.signs.forEach(sg => { sg.userData.piv.visible = false; }); const a = STU.arch; a.visible = true; const L_ = [[N, 6.2, 17, -Math.PI / 2], [VIZ, 4.0, 13.2, -Math.PI / 2 + 0.35], [K[1], 4.0, 20.8, -Math.PI / 2 - 0.35], [PAD, 8.6, 21.6, -Math.PI / 2 - 0.2]];
    L_.forEach(([c, px, pz, ry], i) => { put(x, s, c, px, pz, ry); alive(c, T, 1, i); pose15(c, 'armsUp', gestW(T, 122.55 + i * 0.05, 9), T); c.setFace({ eyes: 'happy', mouth: 'laugh' }); c.noFrame = i > 0; });
    const cf = FX.conf; s.add(cf); cf.position.set(8, 0, 17); cf.children.forEach((l, i) => { const ph = (l.userData.ph + T * 0.35) % 1; l.position.set(Math.cos(l.userData.a) * 5 * (0.3 + ph), 14 - ph * 13, Math.sin(l.userData.a) * 5); l.rotation.set(T * 3 + i, T * 2, i); });
    camAt(x, V(-6.4, 3.4, 16).lerp(V(-4.8, 3.2, 16.6), eio(x.u)), V(8, 6.2, 17), 50); x.focus = 12; return s; });
  // ---- CALLBACK
  // 123.25 "Nesta cidade, o mundo acaba numa parede invisível." — sunset beach, the same wall; he puts his palm on it again, calm and happy
  at(123.25, 'final', x => { const s = SH_; x.noBg = true; const T = x.t; SH_.userData.setSunset(0.85); put(x, s, N, 36.2, 14, Math.PI / 2); walkPath(N, T, 123.25, 124.6, [33.5, 14.2], [37.75, 14]); alive(N, T); const k = gestW(T, 124.9, 9); pose15(N, 'pressW', k, T); const hp = V(39.98, 2.95, 13.62); if (k > 0.5) handTo(N, 'R', hp, k); N.setFace({ eyes: 'happy', mouth: 'smile' });
    lookTo(N, T < 125.5 ? hp.clone().add(V(0, 1, 0)) : camera.position, 0.6); hitW(x, Wsh, [[hp, 125.32, 1.2]], 0.1 + 0.3 * sm(seg(T, 125.3, 126))); put(x, s, K[0], 30, 22, 1.2); alive(K[0], T); K[0].noFrame = true; put(x, s, A[2], 27, 25, 0.9); alive(A[2], T, 1, 1); A[2].noFrame = true;
    camAt(x, V(46.5, 4.2, 18.5).lerp(V(45.2, 3.8, 15.2), eio(x.u)), headP(N, -0.6).lerp(hp, 0.3), 46); x.focus = camera.position.distanceTo(headP(N)); return s; });
  // 126.60 "Do outro lado, alguém só precisava lembrar da gente." — the screen (that sunset, him waving) -> pull back: the man smiling at it, the drawing above
  at(126.60, 'outrolado2', x => { const s = RMs; const T = x.t; RMs.userData.setDim(0.15, 0); warm(0.6); chairSit(x, s, RAP2, 0, { noLap: true }); alive(RAP2, T); pose15(RAP2, 'mouseR', 1, T); deskHands(RAP2, 'mouse', T); const j = P.jacket; s.add(j); j.position.set(RM.chair.x, 3.55, RM.chair.z + 0.95); j.rotation.set(-0.15, Math.PI, 0); RAP2.setFace({ eyes: 'happy', mouth: 'smile', blush: 0.3 }); lookTo(RAP2, RM.scr, 0.9);
    SH_.userData.setSunset(0.85); place(SH_, N2, 38.2, 14, -Math.PI / 2 + 0.5); pose15(N2, 'waveR', 1, T); N2.armR.piv.rotation.z += 0.15 * Math.sin(T * 7); N2.setFace({ eyes: 'happy', mouth: 'grin' }); screenView(x, SH_, V(33.2, 3.6, 17.5), V(38, 3.4, 14), 40); RU.ui.draw({ title: true });
    RAP2.noFrame = eio(seg(T, 126.6, 129.4)) < 0.6; const k = eio(seg(T, 126.6, 129.4)); camAt(x, V(-3.2, 5.2, -7.6).lerp(V(4.6, 7.2, 3.2), k), V(-3.2, 5.2, -10.4).lerp(V(-3.0, 5.4, -7.6), k), 46 + 6 * k); x.focus = camera.position.distanceTo(V(-3.2, 5.2, -6)); return s; });
  const DUR = 129.99; return { SHOTS: SHOTS_, DUR }; }
