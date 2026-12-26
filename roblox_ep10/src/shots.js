// EP10 "Os bilhetes passarinho" — shot list. Each shot illustrates its phrase literally; cut ~1 frame before the word (onset − 0.04).
// HIS model never changes. Camera ALWAYS alive (his rule after EP05): push-in ~12%/s + short orbit/drift, punch-in on key words.
// NO hand-on-head poses. Paper birds = ORIGAMI (origami.js), flocks laid out in rings/lanes so no two birds ever overlap (birdQA).
import * as THREE from 'three';
import { walkPath, alive, gestW, eio, eo, sm, seg, mix, cl, startle, talk, sit15, reach, springE } from './act.js';
import { pose15, POSE15 } from './poses15.js';
import { SC } from './kit.js';
import { flapA } from './origami.js';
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
  const N = C.N, LIA = C.LIA, PROF = C.PROF, TIM = C.TIM, DIR = C.DIR, ZEL = C.ZEL, K = C.kids;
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
  const carry = (obj, c, side = 'R', off = V(0, 0, 0)) => { c.root.updateMatrixWorld(true); obj.position.copy(palm(c, side)).add(off); };
  const warm = (k = 1) => { tint(1 + 0.06 * k, 1 + 0.01 * k, 1 - 0.08 * k); };
  const cool = (k = 1) => { tint(1 - 0.06 * k, 1 - 0.01 * k, 1 + 0.07 * k); };
  const facing = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
  // ======================= EP10 helpers =======================
  const Y = S.yard, CL = S.cls, HA = S.hall, RM = S.room; const BS = 0.62;
  const ST = CL.userData.seats; const SEAT = (row, col) => ST.find(q => q.row === row && q.col === col);
  const HERO_SEAT = SEAT(1, 1), LIA_SEAT = SEAT(1, 2), TIM_SEAT = SEAT(0, 2);
  const deskSit = (x, s, c, st, w = 1) => { put(x, s, c, st.x, st.z, Math.PI, 0); sit15(c, SC.seat, w); c.allowObst = new Set(['cadeira', 'carteira']); lap(c, w); return c; };
  const addF = (s, f) => { if (f.g.parent !== s) s.add(f.g); return f; };
  const { FL, NOTE } = ctx;
  const faceCam = (o, p, roll = 0) => { const n = camera.position.clone().sub(p).normalize(); const dn = V(0, -1, 0).addScaledVector(n, n.y).normalize().applyAxisAngle(n, roll); const xx = n.clone().cross(dn).normalize(); o.position.copy(p); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xx, n, dn)); o.updateMatrixWorld(true); return o; };
  const OVS = (st, side = -1) => V(st.x + side * 3.2, 6.6, st.z - 0.4); // over-the-shoulder camera for a seated kid's desk (text reads from +z)
  // layered rings of birds around a centre: within a ring spacing is fixed (rigid), rings are 2.4 bird-widths apart, levels 1.35 apart -> never overlapping
  function cloud(x, s, f, c, n, o = {}) { addF(s, f); const sc = o.sc ?? 1, w = BS * sc; const sp = o.sp ?? 1.9 * w, dr = o.dr ?? 2.4 * w, dh = o.dh ?? 1.35 * w; let left = n, idx = 0;
    for (let L = 0; left > 0 && L < (o.levels ?? 8); L++) for (let k = 0; left > 0 && k < (o.rings ?? 3); k++) { const R = (o.r0 ?? 1.8) + k * dr; const cap = Math.max(3, Math.floor(2 * Math.PI * R / sp)); const m = Math.min(cap, left); left -= m;
      const dir = o.dir ?? ((L + k) % 2 ? -1 : 1); const om = dir * (o.v ?? 2.6) / R; const y = (o.h0 ?? 0) + L * dh;
      for (let i = 0; i < m; i++, idx++) { const th = (i / m) * Math.PI * 2 + L * 0.7 + k * 0.4 + om * x.t; const rr = R + 0.1 * Math.sin(x.t * 1.7 + i); const p = V(c.x + Math.cos(th) * rr * (o.ex ?? 1), c.y + y + 0.08 * Math.sin(x.t * 2.3 + i * 1.3), c.z + Math.sin(th) * rr * (o.ez ?? 1));
        const v = V(-Math.sin(th) * om * (o.ex ?? 1), 0, Math.cos(th) * om * (o.ez ?? 1)); if (o.vel) v.add(o.vel); f.add(p, v, { a: flapA(x.t, idx * 0.37, o.amp ?? 0.6), s: sc, bank: -0.3 * dir }); } } }
  // a stream of birds along a curve: lanes (cols x rows) perpendicular to the path, one row of lanes every `gap` seconds
  function stream(x, s, f, P0, C1, P1, n, o = {}) { addF(s, f); const sc = o.sc ?? 1, w = BS * sc; const cols = o.cols ?? 3, rows = o.rows ?? 3, lanes = cols * rows, lw = o.lw ?? 1.9 * w, gap = o.gap ?? 0.13, v = o.v ?? 9;
    const curve = new THREE.QuadraticBezierCurve3(P0, C1, P1); const len = curve.getLength();
    for (let j = 0; j < n; j++) { const lane = j % lanes, ord = Math.floor(j / lanes); const u = ((x.L - (o.t0 ?? 0) - ord * gap) * v) / len; if (u < 0 || (u > 1 && !o.keep)) continue; const uu = Math.min(u, 1);
      const p = curve.getPointAt(uu), T = curve.getTangentAt(uu); const side = V(0, 1, 0).cross(T).normalize(); const up = T.clone().cross(side).normalize(); const fan = o.fan ? mix(o.fan, 1, Math.min(1, u * 3)) : 1;
      p.addScaledVector(side, ((lane % cols) - (cols - 1) / 2) * lw * fan).addScaledVector(up, (Math.floor(lane / cols) - (rows - 1) / 2) * lw * fan);
      f.add(p, T, { a: flapA(x.t, j * 0.41, o.amp ?? 0.6), s: sc * (o.grow ? Math.min(1, 0.4 + u * 5) : 1) }); } }
  const perch = (s, f, p, yaw, t, i = 0, sc = 1) => { addF(s, f); f.add(p, V(Math.sin(yaw), 0, Math.cos(yaw)), { a: 0.12 + 0.06 * Math.max(0, Math.sin(t * 3 + i * 2.1)), s: sc, perch: true }); };
  const hover = (x, s, f, p, yaw, i = 0, sc = 1) => { addF(s, f); const q = p.clone().add(V(0, 0.12 * Math.sin(x.t * 3 + i), 0)); f.add(q, V(Math.sin(yaw), 0.15 * Math.cos(x.t * 3 + i), Math.cos(yaw)), { a: flapA(x.t, i * 0.31, 0.75, 6), s: sc }); };
  const noteMap = (b, tex) => { const m = b.userData.mesh.material; if (m.map !== tex) { m.map = tex; m.emissiveMap = tex; m.needsUpdate = true; } };
  const pencilIn = (c, side = 'R') => { const pc = P.pencil; const sc_ = pc.parent; c.root.updateMatrixWorld(true); const h = c['arm' + side].handMesh; h.add(pc); pc.position.set(0, -0.25, 0.15); pc.rotation.set(0.3, 0.4, -1.2); };
  const dayShot = (x, a, b, oc, nc) => { const s = HA; const d = s.userData.day; d.set(a, b, eio(seg(x.L, 0.08, 0.45)), oc, nc); d.updateMatrixWorld(true); const p = d.getWorldPosition(V(0, 0, 0)); shot(x, p, V(0.12, -0.3, 1), 17.0, 40, { push: 0.14, orb: 0.04 }); return s; };
  const umbAt = (c, sideFix = 0) => { const u = P.umb; c.root.updateMatrixWorld(true); u.position.copy(palm(c, 'R')).add(V(0, -0.05, 0)); u.rotation.set(0, c.root.rotation.y, 0); return u; };
  const BOXW = () => { HA.userData.box.updateMatrixWorld(true); return HA.userData.box.localToWorld(V(0, 0.9, 0)); };
  // ======================= SHOTS =======================
  // 0 "Nesta escola," — the pátio: HIM walking toward us; other kids pass with their little yellow paper birds following them
  at(0.0, 'abertura', x => { const s = Y; put(x, s, N, 0, -2, 0); walkPath(N, x.L, 0, 3, [0, -1.5], [0, 5.5]); alive(N, x.t); N.setFace({ eyes: 'happy', mouth: 'smile' }); lookTo(N, V(-3, 9, 4), 0.35 * sm(seg(x.L, 0.3, 0.8)));
    put(x, s, K[1], -9, -8, 0.6); walkPath(K[1], x.L, 0, 3, [-11, -9], [-6, -5]); K[1].noFrame = true; cloud(x, s, FL.kids, V(K[1].root.position.x, 7.0, K[1].root.position.z), 6, { r0: 1.6, rings: 1, sc: 0.9 });
    put(x, s, K[2], 10, -10, -0.5); walkPath(K[2], x.L, 0, 3, [12, -11], [8, -7]); K[2].noFrame = true; cloud(x, s, FL.tim, V(K[2].root.position.x, 7.0, K[2].root.position.z), 5, { r0: 1.5, rings: 1, sc: 0.9 });
    cloud(x, s, FL.his, V(0, 10.5, -6), 9, { r0: 3.2, rings: 1, sc: 1.0, v: 3 });
    shot(x, headP(N, -1.3), V(0.12, 0.06, 1), 8.6, 42, { push: 0.1, orb: 0.05 }); return s; });
  // 1 "todo bilhete que você escreve" — close: HIS hand writing a note at his desk (letters appear)
  at(0.97, 'bilhete', x => { const s = CL; deskSit(x, s, N, HERO_SEAT); alive(N, x.t, 0.6); N.setFace({ eyes: 'normal', mouth: 'smile', blush: 0.5, look: [0, -1] }); N.head.rotation.x += 0.35; N.noFrame = true;
    const nb = P.note; s.add(nb); noteMap(nb, NOTE.lia); NOTE.lia.set(seg(x.L, 0.15, 1.3)); nb.set(0, 0.2); nb.scale.setScalar(1); nb.position.set(HERO_SEAT.x + 0.35, SC.table + 0.012, HERO_SEAT.dz + 0.35); nb.rotation.set(0, -1.1, 0);
    const k = seg(x.L, 0.15, 1.3); const tip = V(HERO_SEAT.x + 0.35 - 0.45 + 0.9 * k, SC.table + 0.22 + 0.04 * Math.abs(Math.sin(x.t * 18)), HERO_SEAT.dz + 0.45); handTo(N, 'R', tip.clone().add(V(0.12, 0.1, 0.3)), 1); pencilIn(N);
    camPath(x, OVS(HERO_SEAT), OVS(HERO_SEAT).lerp(V(HERO_SEAT.x + 0.35, SC.table, HERO_SEAT.dz + 0.4), 0.18), V(HERO_SEAT.x + 0.35, SC.table + 0.2, HERO_SEAT.dz + 0.4), V(HERO_SEAT.x + 0.35, SC.table + 0.1, HERO_SEAT.dz + 0.4), 38); x.focus = 3.4; return s; });
  // 2 "e não entrega" — he glances at Lia (next desk), blushes, and covers the note with his hand
  at(2.49, 'naoentrega', x => { const s = CL; deskSit(x, s, N, HERO_SEAT); deskSit(x, s, LIA, LIA_SEAT); LIA.noFrame = true; alive(N, x.t); alive(LIA, x.t, 1, 2); LIA.head.rotation.x += 0.3; LIA.setFace({ eyes: 'happy', mouth: 'smile', look: [0, -1] });
    handTo(LIA, 'R', V(LIA_SEAT.x - 0.3, SC.table + 0.25, LIA_SEAT.dz + 0.6), 1);
    const look = sm(seg(x.L, 0.05, 0.3)) * (1 - sm(seg(x.L, 0.45, 0.65))); lookTo(N, headP(LIA, -0.6), look); N.setFace({ eyes: x.L < 0.45 ? 'normal' : 'closed', mouth: x.L < 0.45 ? 'smile' : 'wavy', blush: 1, sweat: x.L > 0.45 ? 1 : 0 });
    const nb = P.note; s.add(nb); noteMap(nb, NOTE.lia); NOTE.lia.set(1); nb.set(0, 0.2); nb.scale.setScalar(1); nb.position.set(HERO_SEAT.x + 0.35, SC.table + 0.012, HERO_SEAT.dz + 0.35); handTo(N, 'L', V(HERO_SEAT.x + 0.1 + 0.25 * sm(seg(x.L, 0.35, 0.6)), SC.table + 0.18, HERO_SEAT.dz + 0.5), 1);
    shot(x, headP(N, -0.9).lerp(headP(LIA, -0.9), 0.3), V(-1.2, 0.75, -1), 8.8, 46, { push: 0.12, orb: 0.04 }); return s; });
  // 3 "vira um passarinho de papel" — INSERT: the note folds itself into an origami crane (sparkles) and flaps up off the desk
  at(3.32, 'vira', x => { const s = CL; deskSit(x, s, N, HERO_SEAT); N.noFrame = true; const b = P.note; s.add(b); noteMap(b, NOTE.lia); NOTE.lia.set(1);
    const kf = eio(seg(x.L, 0.15, 0.75)), up = eo(seg(x.L, 0.8, 1.7)); const base = V(HERO_SEAT.x + 0.35, SC.table + 0.012, HERO_SEAT.dz + 0.35);
    b.set(kf, kf < 1 ? 0.2 : flapA(x.t, 0, 0.7 * sm(seg(x.L, 0.75, 0.9)), 4.5)); b.position.copy(base).add(V(0, 0.25 * kf + 2.0 * up, -0.5 * up)); b.rotation.set(-0.25 * up, Math.PI * 2 * kf + Math.PI, 0); b.scale.setScalar(0.85);
    sparks(x, s, base.clone().add(V(0, 0.3 + 2.0 * up, -0.5 * up)), { r: 0.8, up: 1.0, size: 0.14, amt: Math.sin(Math.PI * seg(x.L, 0.1, 1.2)), col: '#fff4b0' }); bloom.strength = 0.3;
    camPath(x, V(base.x - 2.0, base.y + 2.0, base.z - 3.0), V(base.x - 1.6, base.y + 2.8, base.z - 2.6), base.clone().add(V(0, 0.25, 0)), base.clone().add(V(0, 1.6, -0.4)), 40); x.focus = 2.4; return s; });
  // 4 "que segue a pessoa." — corridor: Lia walks toward us, the single paper bird flapping behind her head
  at(5.02, 'segue', x => { const s = HA; put(x, s, LIA, 2, -15, 0); walkPath(LIA, x.L, 0, 1.2, [2, -15], [2, -12.2]); alive(LIA, x.t, 1, 2); LIA.setFace({ eyes: 'normal', mouth: 'smile' });
    const h = headP(LIA, 0); hover(x, s, FL.his, h.clone().add(V(1.05, 0.15 + 0.15 * Math.sin(x.t * 2), -0.9)), 0, 0, 1.1);
    shot(x, headP(LIA, -0.9), V(0.25, 0.05, 1), 8.8, 42, { push: 0.1, orb: 0.06 }); return s; });
  // 5 "Eu escrevi trezentos pra Lia." — night, HIS room: he writes fast at the desk, the stack of notes grows
  at(6.13, 'trezentos', x => { const s = RM; tint(0.92, 0.95, 1.08); const st = { x: 7.5, z: -4.7 }; put(x, s, N, st.x, st.z, Math.PI); sit15(N, SC.seat); N.allowObst = new Set(['cadeira', 'mesa']); lap(N, 0.4); alive(N, x.t);
    N.setFace({ eyes: 'normal', mouth: 'smile', blush: 0.4, look: [0, -1] }); N.head.rotation.x += 0.35; const k = seg(x.L, 0, 1.8); const n = Math.min(P.pile.length, 1 + Math.floor(k * P.pile.length));
    P.pile.forEach((b, i) => { if (i >= n) return; s.add(b); b.set(0, 0.2); b.scale.setScalar(0.62); b.position.set(6.2 + 0.03 * Math.sin(i * 2.3), SC.table + 0.012 + i * 0.022, -6.8 + 0.04 * Math.cos(i * 1.7)); b.rotation.set(0, 0.3 * Math.sin(i * 1.9), 0); });
    const nb = P.note; s.add(nb); noteMap(nb, NOTE.lia); NOTE.lia.set((x.L * 2.2) % 1); nb.set(0, 0.2); nb.scale.setScalar(0.62); nb.position.set(7.6, SC.table + 0.012, -6.3); handTo(N, 'R', V(7.5 + 0.25 * Math.sin(x.t * 9), SC.table + 0.2, -6.15), 1); pencilIn(N);
    shot(x, V(7.0, 3.6, -6.0), V(-1, 0.42, -0.45), 5.6, 46, { push: 0.12, orb: 0.06 }); return s; });
  // 6 "Hoje," — HIS locker: the padlock rattles, something inside pushes the door
  at(8.02, 'hoje', x => { const s = HA; const lk = s.userData.locker; const r = Math.sin(x.t * 40) * 0.02 * (0.5 + seg(x.L, 0, 0.5)); lk.set(0.012 + Math.max(0, r)); lk.userData.shackle.rotation.z = 3 * r;
    shot(x, V(-6.2, 4.4, 2.0), V(1, 0.05, 0.25), 4.6, 42, { push: 0.25, orb: 0.03 }); return s; });
  // 7 "todos eles escaparam." — the locker BURSTS open: hundreds of paper birds pour out and fly down the corridor; HE jumps back
  at(8.52, 'escaparam', x => { const s = HA; const lk = s.userData.locker; lk.unlock(1); lk.set(springE(seg(x.L, 0.0, 0.3))); HA.userData.box.set(springE(seg(x.L, 0.02, 0.3))); HA.userData.box.fill(1 - seg(x.L, 0.05, 1.2));
    put(x, s, N, -2.6, -2.2, facing(V(-2.6, 0, -2.2), V(-6.2, 0, 2))); alive(N, x.t); startle(N, x.L, 0.12); N.setFace({ eyes: 'shock', mouth: 'o', sweat: 1 }); N.allowObst = new Set(['armario']);
    x.birdAllowObst = new Set(['armario']); stream(x, s, FL.his, V(-5.6, 4.3, 2.0), V(0.5, 8.4, 2.0), V(3.0, 9.6, 24), 160, { v: 10, gap: 0.08, grow: true, fan: 0.55, lw: 1.1, cols: 3, rows: 3, t0: 0.08 });
    shot(x, headP(N, 0.4).lerp(V(-6, 4.5, 2), 0.25), V(0.8, 0.15, 0.6), 10.5, 48, { push: 0.1, orb: 0.03 }); x.focus = 9; return s; });
  // 8 "Aqui, ninguém consegue guardar" — the pátio from above: every kid is followed by his own little flock of paper birds
  at(9.82, 'aqui', x => { const s = Y; const kids = [[K[0], -8, 0, 0.5, FL.kids], [K[1], 6, -4, -0.6, FL.tim], [K[3], -2, 12, 2.6, FL.kids], [K[4], 10, 10, -2.4, FL.tim], [K[5], -14, 8, 1.3, FL.kids]];
    kids.forEach(([c, px, pz, ry, f], i) => { put(x, s, c, px, pz, ry); const d = V(Math.sin(ry), 0, Math.cos(ry)); walkPath(c, x.L, 0, 3, [px, pz], [px + d.x * 6, pz + d.z * 6]); c.noFrame = true; cloud(x, s, f, V(c.root.position.x - d.x * 1.0, 7.2, c.root.position.z - d.z * 1.0), 4 + i, { r0: 1.4, rings: 1, sc: 0.85, v: 2.2 }); });
    camPath(x, V(-6, 26, 30), V(-3, 23, 27), V(0, 2, 4), V(0, 2, 4.5), 46); return s; });
  // 8b "segredo." — a girl tries to hide a paper bird in her cupped hands; it wriggles out and flies over her head; she blushes
  at(11.30, 'segredo', x => { const s = Y; const g = K[5]; put(x, s, g, -4, 4, 0.3); alive(g, x.t, 1, 3); const esc = seg(x.L, 0.45, 1.1); g.setFace({ eyes: esc > 0 ? 'squeeze' : 'normal', mouth: esc > 0 ? 'wavy' : 'smile', blush: 1, sweat: esc > 0 ? 1 : 0 });
    pose15(g, 'holdFront', 1 - 0.6 * sm(esc), x.t, { face: false }); g.root.updateMatrixWorld(true); const hp = g.torso.localToWorld(V(0, 1.2, 1.2)); const e = eo(esc); const bp = hp.clone().add(V(0.3 * Math.sin(esc * 6) + 0.9 * e, 0.05 + 3.4 * e, 1.2 * e));
    x.birdAllow = new Set(esc < 0.25 ? [g.name] : []); addF(s, FL.kids).add(bp, V(Math.sin(x.t * 9) * 0.6, 0.4 + e, 1), { a: flapA(x.t, 0, 0.35 + 0.4 * esc, 7), s: 0.95 });
    cloud(x, s, FL.kids, V(-4, 8.2, 3.4), 4, { r0: 1.5, rings: 1, sc: 0.85 });
    shot(x, headP(g, -1.4), V(0.2, 0.08, 1), 7.6, 42, { push: 0.12, orb: 0.06, tilt: 1.0 }); return s; });
  // 9 "O professor de história" — he writes HISTÓRIA on the board; his cloud of letter-birds circles under the ceiling
  at(12.53, 'professor', x => { const s = CL; const b = s.userData.board; b.set(['HISTÓRIA', '1500 · 1822 · 1889'], 0.55 + 0.45 * seg(x.L, 0, 0.8)); put(x, s, PROF, -8.6, -8.6, 0.5); alive(PROF, x.t, 1, 4);
    handTo(PROF, 'L', V(-5.2 + 0.4 * seg(x.L, 0, 0.8), 6.2 + 0.2 * Math.sin(x.t * 9), -11.2), sm(seg(x.L, 0, 0.2)) * (1 - sm(seg(x.L, 0.6, 0.85)))); lookTo(PROF, camera.position, sm(seg(x.L, 0.45, 0.85))); PROF.setFace({ eyes: 'normal', mouth: 'smile' });
    cloud(x, s, FL.prof, V(-6, 8.6, -6.5), 16, { r0: 2.0, rings: 2, sc: 0.9, v: 2.2 });
    shot(x, headP(PROF, -1.2), V(0.55, 0.1, 1), 11.5, 44, { push: 0.12, orb: 0.05 }); return s; });
  // 10 "anda com uma nuvem de pássaros atrás dele." — corridor: he walks toward us with a CLOUD of letter-birds behind him
  at(13.48, 'nuvem', x => { const s = HA; put(x, s, PROF, 0, -18, 0); walkPath(PROF, x.L, 0, 2.7, [0, -18], [0, -11]); alive(PROF, x.t, 1, 4); PROF.setFace({ eyes: 'tired', mouth: 'flat', sweat: 1 });
    const p = PROF.root.position; cloud(x, s, FL.prof, V(p.x, 6.8, p.z - 3.4), 64, { r0: 1.6, rings: 3, sc: 0.9, v: 2.4, levels: 4 });
    shot(x, headP(PROF, -1.4), V(0.18, -0.05, 1), 12.5, 46, { push: 0.08, orb: 0.04, rise: 0.8 }); return s; });
  // 11 "Todas as cartas de demissão" — a letter-bird UNFOLDS in mid-air into the letter: CARTA DE DEMISSÃO — then folds back and flies on
  at(16.09, 'demissao', x => { const s = HA; const b = P.note; s.add(b); noteMap(b, NOTE.dem); NOTE.dem.set(1); const k = 1 - sm(seg(x.L, 0.1, 0.45)) * (1 - sm(seg(x.L, 1.05, 1.35))); b.set(k, k > 0.98 ? flapA(x.t, 0, 0.6) : 0.2); b.scale.setScalar(1.6);
    b.position.set(0.0 + 0.6 * (1 - k) * 0 + 0.8 * seg(x.L, 1.1, 1.4), 7.0 + 0.15 * Math.sin(x.t * 2) + 1.0 * seg(x.L, 1.1, 1.4), -4); b.rotation.set(Math.PI / 2 * (1 - k), -0.5 * k, 0);
    cloud(x, s, FL.prof, V(0, 6.0, -11), 20, { r0: 2.4, rings: 2, sc: 0.9, levels: 2 }); bokeh.uniforms.aperture.value = 0.0016;
    shot(x, V(0, 7.0, -4), V(0.05, 0.02, 1), 4.6, 40, { push: 0.12, orb: 0.03 }); x.focus = 4.4; return s; });
  // 12 "que ele nunca teve coragem de entregar." — at the PRINCIPAL's door: he lifts his hand to knock... hesitates, lowers it, sweating
  at(17.46, 'coragem', x => { const s = HA; put(x, s, PROF, 5.0, -12, Math.PI / 2); alive(PROF, x.t, 1, 4); const kn = gestW(x.L, 0.15, 1.3, 0.35, 0.5); pose15(PROF, 'knock', kn * 0.85, x.t, { face: false }); PROF.setFace({ eyes: x.L < 1.1 ? 'normal' : 'sad', mouth: x.L < 1.1 ? 'flat' : 'wavy', sweat: 1, brow: -0.6 });
    lookTo(PROF, V(0, 4.0, -4), sm(seg(x.L, 1.3, 1.8)));
    cloud(x, s, FL.prof, V(3.0, 8.4, -12), 30, { r0: 1.6, rings: 2, sc: 0.9, levels: 2, v: 2.2 });
    shot(x, headP(PROF, -1.0), V(0.3, 0.12, 1), 7.0, 46, { push: 0.1, orb: 0.05 }); return s; });
  // 13 "O menino mais tímido da escola" — the shy boy at the front desk, shrinking, blushing; blue birds circle his head
  at(19.64, 'timido', x => { const s = CL; deskSit(x, s, TIM, TIM_SEAT); alive(TIM, x.t, 1, 5); TIM.setFace({ eyes: 'squeeze', mouth: 'wavy', blush: 1 }); TIM.head.rotation.x += 0.25; TIM.hip.position.y -= 0.1; pose15(TIM, 'holdFront', 0.6, x.t, { face: false });
    cloud(x, s, FL.tim, headP(TIM, 0.6), 12, { r0: 1.7, rings: 1, levels: 2, sc: 0.8, v: 2.0 });
    shot(x, headP(TIM, -0.9), V(-0.2, 0.15, -1), 8.0, 42, { push: 0.12, orb: 0.06 }); return s; });
  // 14 "não enxerga o quadro, de tanto passarinho." — over his shoulder: a WALL of blue birds hovers in front of the board; he leans to see
  at(21.22, 'quadro', x => { const s = CL; s.userData.board.set(['HISTÓRIA', '1500 · 1822 · 1889'], 1); deskSit(x, s, TIM, TIM_SEAT); const lean = Math.sin(x.L * 3.2) * sm(seg(x.L, 0.2, 0.5)); TIM.torso.rotation.z += 0.22 * lean; TIM.head.rotation.z += 0.15 * lean; TIM.noFrame = true;
    let i = 0; for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++, i++) hover(x, s, FL.tim, V(-6.4 + c * 1.45 + (r % 2) * 0.6, 4.6 + r * 1.25, -4.5 - (c % 2) * 0.9), Math.PI + 0.4 * Math.sin(i * 1.7 + x.t * 0.8), i, 0.95);
    put(x, s, PROF, -9.4, -9.0, 0.6); alive(PROF, x.t); PROF.noFrame = true; pose15(PROF, 'pointL', 0.8, x.t, { face: false });
    camPath(x, V(TIM_SEAT.x + 1.2, 5.6, TIM_SEAT.z + 4.0), V(TIM_SEAT.x + 0.8, 5.4, TIM_SEAT.z + 3.0), V(-1, 6.0, -11), V(-1, 6.2, -11), 48); x.focus = 7; return s; });
  // 15 "E a diretora tem um só," — the principal at her office door, ONE old red bird above her shoulder
  at(23.96, 'diretora', x => { const s = HA; s.userData.doors.diretoria.set(1); put(x, s, DIR, 5.4, -12.2, -Math.PI / 2); alive(DIR, x.t, 1, 6); lookTo(DIR, V(0, 4, 0), 0.6); DIR.setFace({ eyes: 'normal', mouth: 'smile', blush: 0.4 }); pose15(DIR, 'chest', gestW(x.L, 0.3, 9) * 0.8, x.t, { face: false });
    const h = headP(DIR, 0); hover(x, s, FL.dir, h.clone().add(V(-1.3, 1.2, 0.9 + 0.3 * Math.sin(x.t * 1.5))), -0.6, 0, 1.15);
    shot(x, headP(DIR, -1.2), V(-1, 0.1, 0.55), 9.5, 44, { push: 0.12, orb: 0.05, punch: 1.0, pk: 0.18 }); return s; });
  // 16 "que segue o zelador" — the pátio: the janitor sweeps; the red bird circles above his cap; he looks up and smiles
  at(25.56, 'zelador', x => { const s = Y; put(x, s, ZEL, -9, -12, 0.35); alive(ZEL, x.t, 1, 7); const sw = Math.sin(x.t * 3.2); const br = P.broom; s.add(br); ZEL.root.updateMatrixWorld(true); const bb = ZEL.torso.localToWorld(V(-0.9 + 0.35 * sw, -0.2, 1.5)); br.position.set(bb.x, 0, bb.z); br.rotation.set(-0.3, ZEL.root.rotation.y, 0.15 * sw);
    br.updateMatrixWorld(true); handTo(ZEL, 'R', br.localToWorld(V(0, 3.7, 0)), 1); handTo(ZEL, 'L', br.localToWorld(V(0, 2.7, 0)), 1); lookTo(ZEL, headP(ZEL, 3), sm(seg(x.L, 0.3, 0.7)) * 0.9); ZEL.setFace({ eyes: x.L > 0.5 ? 'happy' : 'normal', mouth: 'smile' });
    cloud(x, s, FL.dir, headP(ZEL, 1.3), 1, { r0: 1.5, rings: 1, v: 2.4 });
    shot(x, headP(ZEL, -0.8), V(0.45, 0.12, 1), 10.0, 44, { push: 0.12, orb: 0.05, tilt: 0.6 }); return s; });
  // 17 "há vinte anos." — the old red bird lands on his open hand; he smiles at it; in the window behind, the principal watches
  at(26.78, 'vinteanos', x => { const s = Y; put(x, s, ZEL, -9, -12, 0.35); alive(ZEL, x.t, 1, 7); ZEL.setFace({ eyes: 'happy', mouth: 'smile', blush: 0.6 }); ZEL.root.updateMatrixWorld(true); handTo(ZEL, 'L', ZEL.torso.localToWorld(V(0.5, 0.95, 1.5)), sm(seg(x.L, 0, 0.3))); const pl = palm(ZEL, 'L');
    const k = eo(seg(x.L, 0.1, 0.6)); const pos = pl.clone().add(V(0, 0.24, 0)).add(V(1.2, 1.6, 0.6).multiplyScalar(1 - k)); const yaw = ZEL.root.rotation.y + Math.PI; addF(s, FL.dir).add(pos, V(Math.sin(yaw) - 0.8 * (1 - k), -0.7 * (1 - k), Math.cos(yaw)), { a: k < 1 ? flapA(x.t, 0, 0.6, 6) : 0.15, s: 1.0, perch: true });
    lookTo(ZEL, pos, 0.7); shot(x, pos.clone().lerp(headP(ZEL, -0.6), 0.45), V(0.8, 0.2, 1), 6.4, 40, { push: 0.12, orb: 0.06 }); x.birdAllow = new Set([ZEL.name]); return s; });
  // 18 "Eu escrevi o primeiro bilhete pra Lia" — FLASHBACK (warm): first week, he writes his first note at his desk, Lia beside
  at(27.57, 'primeiro', x => { const s = CL; flashback(); deskSit(x, s, N, HERO_SEAT); deskSit(x, s, LIA, LIA_SEAT); LIA.noFrame = true; alive(N, x.t); alive(LIA, x.t, 1, 2); LIA.setFace({ eyes: 'normal', mouth: 'smile', look: [0, -1] }); LIA.head.rotation.x += 0.25;
    N.setFace({ eyes: 'normal', mouth: 'smile', blush: 0.6, look: [0, -1] }); N.head.rotation.x += 0.3; lookTo(N, headP(LIA, -0.5), 0.6 * sm(seg(x.L, 1.2, 1.6)) * (1 - sm(seg(x.L, 1.9, 2.2))));
    const nb = P.note; s.add(nb); noteMap(nb, NOTE.lia); NOTE.lia.set(seg(x.L, 0, 1.2)); nb.set(0, 0.2); nb.scale.setScalar(1); nb.position.set(HERO_SEAT.x + 0.35, SC.table + 0.012, HERO_SEAT.dz + 0.35); handTo(N, 'R', V(HERO_SEAT.x + 0.35 + 0.3 * Math.sin(x.t * 8), SC.table + 0.25, HERO_SEAT.dz + 0.55), 1); pencilIn(N);
    shot(x, headP(N, -1.0).lerp(headP(LIA, -1.0), 0.3), V(-1.2, 0.75, -1), 8.8, 46, { push: 0.1, orb: 0.05 }); return s; });
  // 19 "no primeiro dia de aula." — the board: 1º DIA DE AULA (chalk writing appears)
  at(29.91, 'diaaula', x => { const s = CL; flashback(); s.userData.board.set(['1º DIA', 'DE AULA'], seg(x.L, 0, 0.55)); shot(x, V(-1, 6.4, -11.4), V(0.1, -0.08, 1), 16, 42, { push: 0.15, orb: 0.04 }); return s; });
  // 20 "Ela me emprestou a borracha," — Lia, standing by his desk, hands him a pink eraser; he takes it
  at(31.16, 'borracha', x => { const s = CL; flashback(); deskSit(x, s, N, HERO_SEAT); const lp = V(HERO_SEAT.x + 0.2, 0, HERO_SEAT.dz - 1.85); put(x, s, LIA, lp.x, lp.z, 0); alive(LIA, x.t, 1, 2); LIA.setFace({ eyes: 'happy', mouth: 'grin' }); N.setFace({ eyes: 'wide', mouth: 'smallo', blush: 1 });
    const mid = V(HERO_SEAT.x + 0.1, 3.0, HERO_SEAT.dz - 0.2); const k = eo(seg(x.L, 0.1, 0.6)); const ep = mid.clone().add(V(0, 0.1 * (1 - k), -0.6 * (1 - k))); handTo(LIA, 'R', ep.clone().add(V(-0.05, 0.02, -0.32)), 1); handTo(N, 'L', ep.clone().add(V(0.05, 0.02, 0.34)), sm(seg(x.L, 0.45, 0.8)));
    const er = P.eraser; s.add(er); er.position.copy(ep).add(V(0, -0.11, 0)); er.rotation.set(0, 0.2, 0); lookTo(N, headP(LIA, -0.6), 0.6); lookTo(LIA, headP(N, -0.6), 0.6); LIA.allowObst = new Set(['carteira']);
    shot(x, mid.clone().add(V(0, 0.6, 0)), V(1, 0.45, 0.05), 10.5, 46, { push: 0.12, orb: 0.05 }); return s; });
  // 21 "e eu escrevi: obrigado." — insert: OBRIGADO appears on the note, letter by letter, his pencil moving
  at(32.54, 'obrigado', x => { const s = CL; flashback(); deskSit(x, s, N, HERO_SEAT); N.noFrame = true; const nb = P.note; s.add(nb); noteMap(nb, NOTE.obrigado); const k = seg(x.L, 0.05, 1.1); NOTE.obrigado.set(k); nb.set(0, 0.2); nb.scale.setScalar(1); nb.position.set(HERO_SEAT.x + 0.35, SC.table + 0.012, HERO_SEAT.dz + 0.35); nb.rotation.set(0, -1.1, 0);
    handTo(N, 'R', V(HERO_SEAT.x + 0.35 - 0.42 + 0.84 * k + 0.12, SC.table + 0.3 + 0.03 * Math.abs(Math.sin(x.t * 16)), HERO_SEAT.dz + 0.75), 1); pencilIn(N); const er = P.eraser; s.add(er); er.position.set(HERO_SEAT.x - 0.9, SC.table, HERO_SEAT.dz + 0.1);
    camPath(x, OVS(HERO_SEAT), OVS(HERO_SEAT).lerp(V(HERO_SEAT.x + 0.35, SC.table, HERO_SEAT.dz + 0.4), 0.22), V(HERO_SEAT.x + 0.35, SC.table, HERO_SEAT.dz + 0.3), V(HERO_SEAT.x + 0.35, SC.table, HERO_SEAT.dz + 0.35), 36); x.focus = 3.4; return s; });
  // 22 "Não entreguei." — he looks at the note, then at Lia (laughing with a friend), lowers his head and turns the note face down
  at(33.95, 'naoentreguei', x => { const s = CL; flashback(); deskSit(x, s, N, HERO_SEAT); deskSit(x, s, LIA, LIA_SEAT); put(x, s, K[1], 4.6, 4.3, -2.6); K[1].noFrame = true; LIA.noFrame = true; alive(LIA, x.t, 1, 2); alive(K[1], x.t, 1, 5);
    lookTo(LIA, headP(K[1], -0.6), 0.9); pose15(LIA, 'laugh', 0.6, x.t, { face: false }); LIA.setFace({ eyes: 'happy', mouth: 'laugh' }); pose15(K[1], 'laugh', 0.7, x.t);
    N.setFace({ eyes: 'sad', mouth: 'frown' }); pose15(N, 'sad', sm(seg(x.L, 0.2, 0.5)), x.t, { face: false }); const nb = P.note; s.add(nb); noteMap(nb, NOTE.obrigado); NOTE.obrigado.set(1); nb.set(0, 0.2); nb.position.set(HERO_SEAT.x + 0.35, SC.table + 0.012 + 0.3 * Math.sin(Math.PI * seg(x.L, 0.3, 0.7)), HERO_SEAT.dz + 0.35); nb.rotation.set(0, 0, Math.PI * sm(seg(x.L, 0.3, 0.7)));
    handTo(N, 'R', nb.position.clone().add(V(0.5, 0.15, 0.2)), 1);
    shot(x, headP(N, -1.2), V(-0.7, 0.3, -1), 7.8, 44, { push: 0.14, orb: -0.05 }); return s; });
  // 23 "Depois vieram outros." — top view of HIS desk at night: notes slide onto the growing stack, one after another
  at(34.72, 'outros', x => { const s = RM; tint(0.92, 0.95, 1.08); const n = Math.min(P.pile.length, 6 + Math.floor(seg(x.L, 0, 1.3) * 18)); const per = 1.3 / 18;
    P.pile.forEach((b, i) => { if (i >= n) return; s.add(b); b.set(0, 0.2); b.scale.setScalar(0.62); const land = i === n - 1 && n < P.pile.length ? eo(cl((x.L - (i - 6) * per) / per, 0, 1)) : 1; b.position.set(6.6 + 1.4 * (1 - land), SC.table + 0.012 + i * 0.022 + 0.25 * (1 - land), -6.8 + 0.05 * Math.cos(i * 1.7) + 0.6 * (1 - land)); b.rotation.set(0, 0.35 * Math.sin(i * 1.9) + (1 - land) * 0.8, 0); });
    camAt(x, V(6.4, 6.2 - 0.6 * x.u, -4.6), V(6.6, SC.table + 0.3, -6.8), 40); x.focus = 4.4; return s; });
  // 24 "Gostei do seu desenho." — insert: Lia's drawing on her desk, and next to it his note: GOSTEI DO SEU DESENHO
  at(36.13, 'desenho', x => { const s = CL; const dw = P.drawing || (P.drawing = (() => { const g = new THREE.Group(); const t = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = 512; c.height = 360; const q = c.getContext('2d'); q.fillStyle = '#fffdf4'; q.fillRect(0, 0, 512, 360); q.fillStyle = '#ffd84a'; q.beginPath(); q.arc(420, 80, 46, 0, 7); q.fill(); q.fillStyle = '#3ab04a'; q.fillRect(0, 300, 512, 60); q.fillStyle = '#ff5ab0'; for (const fx of [90, 160, 230]) { q.beginPath(); q.arc(fx, 270, 22, 0, 7); q.fill(); } q.fillStyle = '#e8283a'; q.fillRect(280, 190, 110, 110); q.fillStyle = '#8a3a1a'; q.beginPath(); q.moveTo(270, 195); q.lineTo(335, 130); q.lineTo(400, 195); q.fill(); return c; })()); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.05), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); m.rotation.x = -Math.PI / 2; g.add(m); g.traverse(o => { o.userData.dyn = true; }); return g; })());
    s.add(dw); dw.position.set(LIA_SEAT.x - 0.5, SC.table + 0.012, LIA_SEAT.dz + 0.1); dw.rotation.set(0, 0.15, 0); const nb = P.note; s.add(nb); noteMap(nb, NOTE.desenho); NOTE.desenho.set(seg(x.L, 0, 0.7)); nb.set(0, 0.2); nb.scale.setScalar(1); nb.position.set(LIA_SEAT.x + 0.75, SC.table + 0.014, LIA_SEAT.dz + 0.35); nb.rotation.set(0, -0.15, 0);
    const c0 = V(LIA_SEAT.x + 0.15, SC.table, LIA_SEAT.dz + 0.25); camPath(x, c0.clone().add(V(0, 3.1, 1.7)), c0.clone().add(V(0, 2.5, 1.3)), c0, c0.clone().add(V(0, 0, 0.05)), 44); x.focus = 2.8; return s; });
  // 25 "Seu riso é engraçado." — the pátio: Lia laughing with a friend (head back); HE watches from the foreground, smiling
  at(37.36, 'riso', x => { const s = Y; put(x, s, LIA, 1.9, 4, -0.5); put(x, s, K[1], -2.4, 4.6, 0.5); K[1].noFrame = true; alive(LIA, x.t, 1, 2); alive(K[1], x.t, 1, 5); pose15(LIA, 'laugh', gestW(x.L, 0.1, 9), x.t); pose15(K[1], 'laugh', gestW(x.L, 0.25, 9) * 0.6, x.t);
    shot(x, headP(LIA, -1.0).lerp(headP(K[1], -1.0), 0.3), V(0.3, 0.08, 1), 8.6, 44, { push: 0.12, orb: 0.05 }); return s; });
  // 26 "Quer sentar comigo no recreio?" — HE sits alone on a bench holding the note, glancing at Lia across the yard, patting the empty seat
  at(38.66, 'recreio', x => { const s = Y; put(x, s, N, -23.75, 4.6, Math.PI / 2); sit15(N, SC.seat); N.allowObst = new Set(['banco']); alive(N, x.t); N.setFace({ eyes: 'normal', mouth: 'smallo', blush: 1, look: [0.6, 0] });
    const nb = P.note; s.add(nb); noteMap(nb, NOTE.recreio); NOTE.recreio.set(1); nb.set(0, 0.2); nb.scale.setScalar(1.05); N.root.updateMatrixWorld(true); const np = N.torso.localToWorld(V(0.35, 1.15, 1.05)); nb.position.copy(np); nb.rotation.set(Math.PI / 2 - 0.35, Math.PI / 2, 0); nb.updateMatrixWorld(true);
    handTo(N, 'L', np.clone().add(V(0, -0.1, 0.42)), 1); const pat = Math.abs(Math.sin(x.t * 6)) * sm(seg(x.L, 0.5, 0.8)); handTo(N, 'R', V(-23.9, SC.seat + 0.25 + 0.25 * pat, 2.4), 1); lookTo(N, V(4, 4, 6), 0.5 * sm(seg(x.L, 0.2, 0.5)));
    put(x, s, LIA, 6, 7, -1.2); alive(LIA, x.t, 1, 2); LIA.noFrame = true;
    shot(x, headP(N, -1.4), V(1, 0.12, -0.25), 8.8, 44, { push: 0.12, orb: 0.05 }); return s; });
  // 27 "Trezentos bilhetes," — HIS room: the shoebox on the desk is FULL of folded notes; he lays one more on top
  at(40.07, 'trezentosb', x => { const s = RM; tint(0.92, 0.95, 1.08); const bx_ = P.box; s.add(bx_); bx_.position.set(6.6, SC.table, -6.8); bx_.rotation.set(0, 0.1, 0); bx_.set(1); bx_.fill(1); put(x, s, N, 7.5, -4.7, Math.PI); sit15(N, SC.seat); N.allowObst = new Set(['cadeira', 'mesa']); lap(N, 0.3); N.noFrame = true; alive(N, x.t); N.setFace({ eyes: 'normal', mouth: 'smile', blush: 0.5 });
    const nb = P.note; s.add(nb); noteMap(nb, NOTE.lia); nb.set(0, 0.2); nb.scale.setScalar(0.62); const k = eo(seg(x.L, 0.2, 0.9)); nb.position.set(6.6, SC.table + 1.05 + 0.6 * (1 - k), -6.8 + 0.8 * (1 - k)); nb.rotation.set(0, 0.2, 0); handTo(N, 'R', nb.position.clone().add(V(0.3, 0.12, 0.3)), 1 - sm(seg(x.L, 0.95, 1.3))); lookTo(N, bx_.position, 0.6);
    shot(x, V(6.8, SC.table + 1.0, -6.4), V(-1, 0.6, -0.05), 6.2, 44, { push: 0.15, orb: 0.06 }); return s; });
  // 28 "nenhum entregue." — close: his face, eyes sad, a long sigh; the desk lamp lights one side
  at(41.55, 'nenhum', x => { const s = RM; tint(0.9, 0.94, 1.1); put(x, s, N, 7.5, -4.7, Math.PI); sit15(N, SC.seat); N.allowObst = new Set(['cadeira', 'mesa']); lap(N, 0.3); alive(N, x.t); const b = breathe(N, x.t, 0.5, 2); N.setFace({ eyes: 'sad', mouth: 'frown', brow: -1 }); pose15(N, 'sad', sm(seg(x.L, 0.1, 0.6)), x.t, { face: false });
    shot(x, headP(N, -0.5), V(-1, 0.15, -0.3), 5.6, 38, { push: 0.06, orb: 0.04 }); return s; });
  // 29 "Eu guardava todos numa caixa de sapato," — he closes the lid of the shoebox full of notes
  at(42.66, 'caixa', x => { const s = RM; tint(0.92, 0.95, 1.08); const bx_ = P.box; s.add(bx_); bx_.position.set(6.6, SC.table, -6.8); bx_.rotation.set(0, 0.1, 0); const k = eio(seg(x.L, 0.4, 1.3)); bx_.set(1 - k); bx_.fill(1);
    put(x, s, N, 7.5, -4.7, Math.PI); sit15(N, SC.seat); N.allowObst = new Set(['cadeira', 'mesa']); lap(N, 0.3); alive(N, x.t); N.setFace({ eyes: 'normal', mouth: 'flat' }); bx_.updateMatrixWorld(true); const lidFront = bx_.localToWorld(V(0, 0.9 + 1.1 * Math.sin(1.9 * (1 - k)), -0.6 + 1.2 * Math.cos(1.9 * (1 - k)))); handTo(N, 'R', lidFront.clone().add(V(-0.5, 0.1, 0.1)), sm(seg(x.L, 0.1, 0.4))); handTo(N, 'L', lidFront.clone().add(V(0.5, 0.1, 0.1)), sm(seg(x.L, 0.1, 0.4)));
    lookTo(N, bx_.position, 0.7); shot(x, V(7.0, 3.6, -6.0), V(-1, 0.42, -0.12), 6.2, 44, { push: 0.12, orb: 0.05 }); return s; });
  // 30 "trancada no armário." — corridor: the shoebox on the locker shelf; he closes the locker and snaps the padlock
  at(45.04, 'trancada', x => { const s = HA; const lk = s.userData.locker; const k = eio(seg(x.L, 0.05, 0.55)); lk.set(1 - k); lk.unlock(1 - sm(seg(x.L, 0.7, 0.85)));
    put(x, s, N, -4.2, 3.4, -Math.PI / 2 + 0.2); alive(N, x.t); N.setFace({ eyes: 'normal', mouth: 'flat' }); lk.updateMatrixWorld(true); const lockP = lk.userData.shackle.getWorldPosition(V(0, 0, 0)); handTo(N, 'R', lockP.clone().add(V(0.3, -0.1, 0)), sm(seg(x.L, 0.45, 0.65)));
    N.allowObst = new Set(['armario', 'armários']); shot(x, headP(N, -0.9).lerp(lockP, 0.4), V(0.08, 0.12, 1), 6.4, 44, { push: 0.12, orb: 0.04 }); return s; });
  // 31 "Mas hoje de manhã," — the school at morning: warm low sun, the clock, the doors
  at(46.17, 'manha', x => { const s = Y; tint(1.08, 1.0, 0.9); grade.vig.value = 0.4; camPath(x, V(0, 3.2, 24), V(0, 4.4, 18), V(0, 11, -20), V(0, 13, -20), 50); return s; });
  // 32 "a caixa estava aberta." — HE opens the locker: the box is OPEN and EMPTY; his jaw drops
  at(47.22, 'aberta', x => { const s = HA; const lk = s.userData.locker; lk.unlock(1); lk.set(1); HA.userData.box.set(1); HA.userData.box.fill(0);
    put(x, s, N, -3.9, 1.5, -Math.PI / 2 + 0.1); alive(N, x.t); N.noFrame = true; N.allowObst = new Set(['armario', 'armários']); startle(N, x.L, 0.35, 0.7); N.setFace(x.L < 0.35 ? { eyes: 'normal', mouth: 'flat' } : { eyes: 'shock', mouth: 'scream' }); lookTo(N, BOXW(), 0.7);
    camPath(x, V(-0.8, 5.5, 4.0), V(-1.6, 5.2, 3.6), BOXW(), BOXW().add(V(0, -0.2, 0)), 44, { punch: 0.4, pk: 0.25 }); return s; });
  // 33 "Na segunda," — the weekday board flips to SEGUNDA
  at(48.54, 'segunda', x => dayShot(x, 'DOMINGO', 'SEGUNDA', '#3ab04a', '#e8283a'));
  // 34 "trinta passarinhos seguiram a Lia até a sala." — corridor: Lia walks to her classroom; 30 white birds follow her
  at(49.29, 'trinta', x => { const s = HA; put(x, s, LIA, 0, -6, 0); walkPath(LIA, x.L, 0, 2.6, [0, -6], [3.6, 3.0]); alive(LIA, x.t, 1, 2); LIA.setFace({ eyes: 'normal', mouth: 'smallo' }); lookTo(LIA, V(LIA.root.position.x, 9, LIA.root.position.z), 0.4 * Math.sin(x.L * 2) ** 2);
    const p = LIA.root.position; cloud(x, s, FL.his, V(p.x - 0.4, 7.2, p.z - 2.6), 30, { r0: 1.6, rings: 2, sc: 0.9, v: 2.4 });
    shot(x, headP(LIA, -1.3), V(0.35, 0.1, 1), 11.5, 46, { push: 0.08, orb: 0.04 }); return s; });
  // 35 "A escola inteira tentou" — classroom: everyone turns, pointing at the birds above Lia's desk
  at(51.86, 'escola', x => { const s = CL; deskSit(x, s, LIA, LIA_SEAT); alive(LIA, x.t, 1, 2); LIA.setFace({ eyes: 'normal', mouth: 'smile' }); lookTo(LIA, V(LIA_SEAT.x, 9, LIA_SEAT.z), 0.4);
    cloud(x, s, FL.his, V(LIA_SEAT.x, 7.6, LIA_SEAT.z), 30, { r0: 1.9, rings: 2, sc: 0.85, v: 2.2, levels: 2 });
    const pts = [[K[0], SEAT(0, 0)], [K[3], SEAT(0, 1)], [K[4], SEAT(2, 3)], [K[5], SEAT(2, 1)], [K[6], SEAT(0, 3)]];
    pts.forEach(([c, st], i) => { deskSit(x, s, c, st); alive(c, x.t, 1, i); lookTo(c, headP(LIA, 1.6), 0.9); pose15(c, i % 2 ? 'pointAt' : 'pointL', gestW(x.L, 0.1 + i * 0.12, 9) * 0.9, x.t, { face: false }); c.setFace({ eyes: 'wide', mouth: 'o' }); c.noFrame = true; });
    shot(x, V(0.5, 4.6, 6.0), V(0.15, 0.55, -1), 15.5, 50, { push: 0.08, orb: 0.04 }); return s; });
  // 35b "descobrir de quem eram." — close: HE slides down in his chair, sweating, eyes darting; a classmate squints at him
  at(53.09, 'descobrir', x => { const s = CL; deskSit(x, s, N, HERO_SEAT); alive(N, x.t); N.hip.position.y -= 0.2 * sm(seg(x.L, 0.2, 0.6)); N.setFace({ eyes: 'wide', mouth: 'grimace', sweat: 1, look: [Math.sin(x.t * 5) > 0 ? 0.8 : -0.8, 0] });
    deskSit(x, s, K[3], SEAT(1, 0)); K[3].noFrame = true; lookTo(K[3], headP(N, -0.5), 0.9); K[3].setFace({ eyes: 'angry', mouth: 'flat', browW: 1 }); pose15(K[3], 'think', gestW(x.L, 0.2, 9) * 0.8, x.t, { face: false });
    shot(x, headP(N, -0.7), V(0.35, 0.75, -1), 6.6, 44, { push: 0.15, orb: 0.05, punch: 0.6, pk: 0.2 }); return s; });
  // 36 "Na quarta," — the board flips to QUARTA
  at(54.55, 'quarta', x => dayShot(x, 'SEGUNDA', 'QUARTA', '#e8283a', '#f4a03a'));
  // 37 "já eram cem." — the pátio: Lia walks under a big ring cloud of 100 birds
  at(55.31, 'cem', x => { const s = Y; put(x, s, LIA, -6, 2, 0.8); walkPath(LIA, x.L, 0, 1.0, [-6, 2], [-4, 3.6]); alive(LIA, x.t, 1, 2); LIA.setFace({ eyes: 'happy', mouth: 'smile' }); const p = LIA.root.position;
    cloud(x, s, FL.his, V(p.x, 7.4, p.z), 100, { r0: 2.2, rings: 4, sc: 0.9, v: 3.0 }); shot(x, headP(LIA, 0.6), V(0.4, -0.05, 1), 12, 52, { push: 0.1, orb: 0.06, tilt: 0.8 }); return s; });
  // 38 "Ela precisava de guarda-chuva pra atravessar o pátio." — under her umbrella (birds PERCHED on top of it), birds circling around
  at(56.04, 'guardachuva', x => { const s = Y; put(x, s, LIA, -10, -2, 0.9); walkPath(LIA, x.L, 0, 2.9, [-10, -2], [-2.5, 2.2]); alive(LIA, x.t, 1, 2); LIA.setFace({ eyes: 'happy', mouth: 'smile' }); handTo(LIA, 'R', LIA.torso.localToWorld(V(-0.78, 1.3, 0.35)), 1);
    const u = umbAt(LIA); u.updateMatrixWorld(true); s.add(u); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + 0.2; const r = 1.55; const lp = V(Math.cos(a) * r, u.surfY(r) + 0.13, Math.sin(a) * r); perch(s, FL.his, u.localToWorld(lp), -a + u.rotation.y + Math.PI, x.t, i, 0.85); }
    const top = u.localToWorld(V(0, u.userData.top, 0)); cloud(x, s, FL.his, V(top.x, top.y + 1.0, top.z), 80, { r0: 3.6, rings: 3, sc: 0.9, v: 3.0, levels: 3 });
    shot(x, headP(LIA, 0.6), V(0.6, 0.25, 1), 12.5, 48, { push: 0.08, orb: 0.05 }); return s; });
  // 39 "Na sexta," — the board flips to SEXTA
  at(58.91, 'sexta', x => dayShot(x, 'QUARTA', 'SEXTA', '#f4a03a', '#8a3ad8'));
  // 40 "eram trezentos." — the pátio: Lia stands under a HUGE spinning cloud of 300 birds
  at(59.70, 'trezentosc', x => { const s = Y; put(x, s, LIA, 0, 6, 0); alive(LIA, x.t, 1, 2); LIA.setFace({ eyes: 'happy', mouth: 'grin' }); lookTo(LIA, V(0, 12, 14), 0.5);
    cloud(x, s, FL.his, V(0, 8.4, 6), 300, { r0: 2.6, rings: 6, sc: 0.95, v: 3.4, levels: 6 }); camPath(x, V(0, 2.6, 20), V(0, 2.9, 17), V(0, 6.5, 6), V(0, 7.5, 6), 62); return s; });
  // 41 "O céu da escola ficou branco de papel," — looking UP from the pátio: the sky full of paper birds against the sun
  at(60.92, 'ceu', x => { const s = Y; bloom.strength = 0.35; cloud(x, s, FL.his, V(0, 14, 2), 300, { r0: 3, rings: 7, sc: 1.1, v: 3.2, levels: 4, dh: 1.6 });
    put(x, s, K[0], -5.5, 9, 2.8); put(x, s, K[3], 5.5, 10, -2.8); for (const c of [K[0], K[3]]) { alive(c, x.t); lookTo(c, V(0, 16, 2), 0.8); c.setFace({ eyes: 'wide', mouth: 'o' }); c.noFrame = true; }
    camPath(x, V(0, 3.0, 17), V(0, 3.4, 15), V(0, 5, 6), V(0, 15, 2), 58); return s; });
  // 42 "Mas ela não parecia incomodada." — close: Lia smiles, a paper bird lands on her raised finger
  at(63.47, 'incomodada', x => { const s = Y; put(x, s, LIA, 0, 6, 0.3); alive(LIA, x.t, 1, 2); LIA.setFace({ eyes: 'happy', mouth: 'smile', blush: 0.5 }); LIA.root.updateMatrixWorld(true); const hp = LIA.torso.localToWorld(V(-0.9, 2.3, 0.9)); handTo(LIA, 'R', hp, sm(seg(x.L, 0, 0.3)));
    const k = eo(seg(x.L, 0.25, 0.9)); const pos = palm(LIA, 'R').add(V(0, 0.3, 0)).add(V(1.4, 1.6, 0.5).multiplyScalar(1 - k)); addF(s, FL.his).add(pos, V(-0.8 * (1 - k) + 0.5, -0.5 * (1 - k), 0.8), { a: k < 1 ? flapA(x.t, 0, 0.6, 6) : 0.15, s: 1.0, perch: true }); lookTo(LIA, pos, 0.6);
    cloud(x, s, FL.his, V(0, 10.5, 6), 40, { r0: 3.0, rings: 2, sc: 0.95, levels: 2 }); shot(x, pos.clone().lerp(headP(LIA, -0.7), 0.5), V(0.3, 0.05, 1), 6.2, 40, { push: 0.12, orb: 0.05 }); return s; });
  // 43 "A Lia nunca espantava os passarinhos." — a boy SHOOS his birds away, annoyed; behind him Lia lets them land on her arm
  at(65.14, 'espantava', x => { const s = Y; put(x, s, K[3], -2.4, 8, 0.25); alive(K[3], x.t, 1, 4); K[3].setFace({ eyes: 'angry', mouth: 'grimace', browW: 1 }); const sw = Math.sin(x.t * 9); K[3].root.updateMatrixWorld(true); handTo(K[3], 'R', K[3].torso.localToWorld(V(-0.7 + 0.45 * sw, 2.0, 1.2)), 1); handTo(K[3], 'L', K[3].torso.localToWorld(V(0.7 - 0.45 * sw, 1.9, 1.2)), 1);
    cloud(x, s, FL.kids, V(-2.4, 8.6, 8), 6, { r0: 2.4, rings: 1, sc: 0.85, v: 4.5 });
    put(x, s, LIA, 2.6, 7, -0.25); alive(LIA, x.t, 1, 2); LIA.setFace({ eyes: 'happy', mouth: 'smile' }); LIA.root.updateMatrixWorld(true); handTo(LIA, 'L', LIA.torso.localToWorld(V(1.4, 1.75, 0.8)), 1); LIA.root.updateMatrixWorld(true);
    { const p = palm(LIA, 'L').add(V(0, 0.3, 0)); perch(s, FL.his, p, -0.25, x.t, 0, 0.8); }
    cloud(x, s, FL.his, V(2.6, 8.8, 7), 12, { r0: 2.0, rings: 1, sc: 0.85, v: 2.0 }); x.birdAllow = new Set([LIA.name]);
    shot(x, headP(K[3], -1.0).lerp(headP(LIA, -1.0), 0.6), V(0.8, 0.1, 1), 13.5, 50, { push: 0.1, orb: 0.04 }); return s; });
  // 44 "Andava com migalha de pão no bolso." — her hand comes out of the hoodie pocket and tosses crumbs (parabolas); birds land and peck
  at(67.44, 'migalha', x => { const s = Y; put(x, s, LIA, 0, 6, 0); alive(LIA, x.t, 1, 2); LIA.setFace({ eyes: 'happy', mouth: 'smile' }); LIA.root.updateMatrixWorld(true);
    const inP = LIA.torso.localToWorld(V(-0.15, 0.62, 0.52)), outP = LIA.torso.localToWorld(V(-0.4, 1.3, 1.4)); const k2 = sm(seg(x.L, 0.45, 0.7)); handTo(LIA, 'R', inP.clone().lerp(outP, k2), 1); LIA.head.rotation.x += 0.35;
    const rel = 0.62; const pts = []; for (let i = 0; i < 24; i++) { const tt = x.L - rel - (i % 6) * 0.015; if (tt < 0) continue; const vx = Math.sin(i * 2.4) * 2.4, vz = 3.0 + (i * 0.37 % 1) * 2.2, vy = 3.4, g = 30; const y0 = outP.y; const tl = (vy + Math.sqrt(vy * vy + 2 * g * (y0 - 0.06))) / g; const tc = Math.min(tt, tl); pts.push(V(outP.x + vx * tc, Math.max(0.06, y0 + vy * tc - 0.5 * g * tc * tc), outP.z + vz * tc)); }
    P.crumbs.set(pts); s.add(P.crumbs); for (let i = 0; i < 5; i++) { const gp = V(outP.x - 1.6 + i * 0.8, 0, outP.z + 2.6 + (i % 2) * 0.9); const k = eo(seg(x.L, 0.9 + i * 0.1, 1.5 + i * 0.1)); const p = gp.clone().add(V(1.2 * (i - 2) * (1 - k), 0.15 + 4 * (1 - k), 3.0 * (1 - k))); const peck = k >= 1 ? Math.max(0, Math.sin(x.t * 7 + i * 2)) : 0;
      addF(s, FL.his).add(p, k < 1 ? V(-1.2 * (i - 2), -4, -3) : V(0.2 * Math.sin(i), -0.4 * peck, -1), { a: k < 1 ? flapA(x.t, i * 0.3, 0.6, 6) : 0.12, s: 0.8, perch: k >= 1 }); }
    shot(x, LIA.torso.localToWorld(V(0, 0.2, 2.2)), V(0.5, 0.4, 1), 9.0, 46, { push: 0.1, orb: 0.05 }); return s; });
  // 45 "E toda noite, quando eu chegava em casa," — night: HE comes into his room through the open door, drops his backpack mood
  at(69.36, 'noite', x => { const s = RM; tint(0.9, 0.94, 1.1); s.userData.door.set(1); put(x, s, N, 12.6, 8, -Math.PI / 2); walkPath(N, x.L, 0, 1.9, [12.6, 8], [6.0, 8]); alive(N, x.t); N.setFace({ eyes: 'tired', mouth: 'flat' }); N.allowObst = new Set(['porta']);
    shot(x, headP(N, -1.2), V(-1, 0.12, -0.35), 9.5, 46, { push: 0.08, orb: 0.04 }); return s; });
  // 46 "tinha uma pena de papel na minha janela." — close: a pink PAPER FEATHER on the window sill; his hand picks it up
  at(71.54, 'pena', x => { const s = RM; tint(0.9, 0.94, 1.1); const f = P.feather; s.add(f); const k = sm(seg(x.L, 0.9, 1.6)); put(x, s, N, 2.3, -5.6, Math.PI); alive(N, x.t); N.noFrame = true; N.allowObst = new Set(['parapeito']); N.setFace({ eyes: 'wide', mouth: 'smallo' });
    const sp = V(1.9, 3.43, -8.1); handTo(N, 'R', sp.clone().add(V(0.2, 0.15 + 0.9 * k, 0.3 + 0.6 * k)), sm(seg(x.L, 0.45, 0.85))); f.scale.setScalar(1.1); f.position.copy(sp).add(V(0, 1.0 * k, 0.5 * k)); f.rotation.set(-1.1 * k, 0.5, 0);
    bloom.strength = 0.3; shot(x, sp.clone().add(V(0, 0.3 + 0.8 * k, 0.3)), V(-1, 0.6, 0.45), 3.6, 40, { push: 0.15, orb: 0.06 }); x.focus = 3.4; return s; });
  // 47 "No recreio de sexta," — the pátio at recess: kids run out across the yard; the white cloud spins above Lia
  at(73.71, 'recreiosexta', x => { const s = Y; const runners = [[K[0], [-18, -12], [-8, 0]], [K[1], [16, -12], [8, -2]], [K[4], [-20, 14], [-11, 8]], [K[6], [20, 16], [12, 10]], [K[7], [-6, -14], [-1, -4]]];
    runners.forEach(([c, a, b], i) => { put(x, s, c, a[0], a[1]); walkPath(c, x.L + 0.3, 0, 1.6, a, b, { run: 1, stride: 2.6 }); alive(c, x.t, 1, i); c.setFace({ eyes: 'happy', mouth: 'laugh' }); c.noFrame = true; });
    cloud(x, s, FL.his, V(0, 10.5, 4), 120, { r0: 3, rings: 4, sc: 0.95, v: 3.2, levels: 3 }); camPath(x, V(0, 14, 30), V(0, 12.5, 26), V(0, 4, 2), V(0, 4, 2), 52); return s; });
  // 48 "a Lia parou no meio do pátio," — she walks into the middle of the yard and STOPS (soft deceleration), birds above
  at(74.96, 'parou', x => { const s = Y; put(x, s, LIA, -6, 1, 0.9); walkPath(LIA, x.L, 0, 1.5, [-6, 1], [0, 6]); alive(LIA, x.t, 1, 2); LIA.setFace({ eyes: 'normal', mouth: 'smile' });
    cloud(x, s, FL.his, V(LIA.root.position.x, 9.0, LIA.root.position.z), 120, { r0: 2.6, rings: 4, sc: 0.95, v: 3.0, levels: 3 }); shot(x, headP(LIA, -0.5), V(0.1, 0.75, 1), 19, 46, { push: 0.1, orb: 0.06 }); return s; });
  // 49 "olhou pra cima" — close: she tilts her head up to the sky
  at(76.79, 'olhou', x => { const s = Y; put(x, s, LIA, 0, 6, 0); alive(LIA, x.t, 1, 2); const k = eio(seg(x.L, 0.05, 0.55)); LIA.head.rotation.x -= 0.55 * k; LIA.torso.rotation.x -= 0.08 * k; LIA.setFace({ eyes: 'normal', mouth: 'smile', look: [0, 0.9 * k] });
    cloud(x, s, FL.his, V(0, 11, 6), 60, { r0: 3.0, rings: 3, sc: 0.95, v: 3.0, levels: 2 }); shot(x, headP(LIA, -0.6), V(0.25, -0.12, 1), 5.6, 40, { push: 0.15, orb: 0.05 }); return s; });
  // 50 "e assobiou." — she WHISTLES (little puckered mouth, puffs of air); the birds above spin faster
  at(77.60, 'assobiou', x => { const s = Y; put(x, s, LIA, 0, 6, 0); alive(LIA, x.t, 1, 2); LIA.head.rotation.x -= 0.55; LIA.setFace({ eyes: 'closed', mouth: 'smallo', blush: 0.4 }); const m = mouthP(LIA); puff(x, s, m.clone().add(V(0, 0.4, 0.5)), seg(x.L, 0.05, 0.9), 0.35, { dir: V(0, 0.6, 0.4), amt: 0.6 });
    cloud(x, s, FL.his, V(0, 11, 6), 60, { r0: 3.0, rings: 3, sc: 0.95, v: 3.0 + 3 * seg(x.L, 0.1, 0.8), levels: 2 }); shot(x, headP(LIA, -0.6), V(-0.35, -0.1, 1), 4.8, 40, { push: 0.15, orb: -0.05 }); return s; });
  // 51 "Do telhado da escola" — the school roof: rows of PINK paper birds perched along the red tiles, they lift their heads
  const ROOFP = (i) => { const row = i % 3, col = Math.floor(i / 3); const zz = -21.2 - row * 1.8; const yy = 22 + 7 * ((zz + 18.8 - 1.2 + 1.2) / (-27 + 18.8)) * -1; return V(-20 + col * 1.9, 0, zz); };
  const roofY = z => 22 - 0.3 + (7.3) * ((-18.8 - z) / (-18.8 + 27));
  at(78.64, 'telhado', x => { const s = Y; for (let i = 0; i < 63; i++) { const p = ROOFP(i); p.y = roofY(p.z) + 0.2; const lift = Math.max(0, Math.sin(x.t * 2 + i * 0.7)) * seg(x.L, 0.3, 1.0); addF(s, FL.lia).add(p.add(V(0, 0.05 * lift, 0)), V(0.15 * Math.sin(i * 1.7), -0.85, 1), { a: 0.12 + 0.06 * Math.max(0, Math.sin(x.t * 3 + i * 2.1)), s: 0.95, perch: true }); }
    camPath(x, V(-2, 25.5, -6), V(-3, 26, -8.5), V(-7, 24, -22), V(-8, 24.8, -23), 56); return s; });
  // 52 "desceu outro bando." — the pink birds take off from the roof and POUR down into the pátio
  at(79.82, 'desceu', x => { const s = Y; for (let i = 0; i < 63; i++) { const p = ROOFP(i); p.y = roofY(p.z) + 0.16; const t0 = 0.05 + (i % 21) * 0.025 + Math.floor(i / 21) * 0.0; const u = seg(x.L - t0, 0, 1.4); if (u <= 0) { perch(s, FL.lia, p, 0, x.t, i, 0.95); continue; }
      const q = p.clone().add(V(0, 3.2 * Math.sin(u * 1.6), 0)).lerp(V(p.x * 0.5, 9 + (i % 3) * 1.2, 6 + (i % 7) * 1.1), eio(u)); const v2 = V(-p.x * 0.5, -1.0, 20); addF(s, FL.lia).add(q, u < 0.12 ? V(0, 1, 0.3) : v2, { a: flapA(x.t, i * 0.3, 0.7, 6), s: 0.95 }); }
    camPath(x, V(0, 3.0, 14), V(0, 3.4, 11), V(-4, 22, -18), V(-2, 16, -8), 54); return s; });
  // 53 "Enorme." — wide: the pink flock fills the sky over the pátio
  at(81.44, 'enorme', x => { const s = Y; cloud(x, s, FL.lia, V(0, 12, 4), 301, { r0: 3, rings: 6, sc: 1.0, v: 3.6, levels: 5, dir: 1 }); put(x, s, LIA, 0, 6, 0); LIA.noFrame = true; lookTo(LIA, V(0, 14, 4), 0.8);
    camPath(x, V(-14, 4, 30), V(-10, 5.5, 26), V(0, 9, 4), V(0, 12, 4), 56, { punch: 0.0, pk: 0.2 }); return s; });
  // 54 "Trezentos e um passarinhos." — low angle: the pink river of birds passes right over the camera
  at(82.80, 'trezentoseum', x => { const s = Y; stream(x, s, FL.lia, V(-30, 10, -10), V(0, 9, 8), V(30, 11, 22), 240, { v: 12, gap: 0.06, cols: 5, rows: 3, t0: -2.8, lw: 1.3 }); camAt(x, V(0, 2.2, 10), V(0, 9.5, 8.5).add(V(1.5 * x.u, 0, 0)), 62); return s; });
  // 55 "E todos voaram direto até mim." — HIM in the pátio: the pink flock arrives and rings around him; he jumps, then gasps
  at(83.71, 'mim', x => { const s = Y; put(x, s, N, 6, 10, -0.4); alive(N, x.t); startle(N, x.L, 0.25); N.setFace(x.L < 1.2 ? { eyes: 'shock', mouth: 'o' } : { eyes: 'wide', mouth: 'smallo', blush: 1 });
    const k = eio(seg(x.L, 0, 0.9)); const c = V(6, 6.3, 10).lerp(V(-10, 16, -10), 1 - k); cloud(x, s, FL.lia, c, 90, { r0: 2.6, rings: 3, sc: 0.9, v: 3.4, levels: 4, dh: 1.0 });
    shot(x, headP(N, 0.6), V(-0.35, 0.05, 1), 10.5, 52, { push: 0.1, orb: 0.06 }); return s; });
  // 56 "A Lia também nunca tinha" — close: Lia blushing, hands behind her back, looking down then up
  at(86.05, 'liatb', x => { const s = Y; put(x, s, LIA, 0, 6, 0.4); alive(LIA, x.t, 1, 2); LIA.root.updateMatrixWorld(true); handTo(LIA, 'R', LIA.torso.localToWorld(V(-0.25, 0.6, -0.65)), 1); handTo(LIA, 'L', LIA.torso.localToWorld(V(0.25, 0.6, -0.65)), 1);
    const up = sm(seg(x.L, 0.7, 1.1)); LIA.head.rotation.x += 0.3 * (1 - up); LIA.setFace({ eyes: up > 0.5 ? 'happy' : 'normal', mouth: 'smile', blush: 1, look: [0, -0.8 * (1 - up)] }); LIA.root.rotation.y += 0.08 * Math.sin(x.t * 2);
    shot(x, headP(LIA, -0.9), V(0.2, 0.05, 1), 6.2, 40, { push: 0.12, orb: 0.05 }); return s; });
  // 56b "entregado nenhum bilhete." — FLASHBACK: Lia at her desk writing a PINK note, peeking at him, hiding it in her pocket
  at(87.40, 'liabilhete', x => { const s = CL; flashback(); deskSit(x, s, LIA, LIA_SEAT); deskSit(x, s, N, HERO_SEAT); N.noFrame = true; alive(LIA, x.t, 1, 2); LIA.setFace({ eyes: 'normal', mouth: 'smile', blush: 1, look: [-0.8, 0] }); lookTo(LIA, headP(N, -0.6), 0.5 * sm(seg(x.L, 0.3, 0.6)));
    const nb = P.bird2; s.add(nb); nb.set(0, 0.2); nb.scale.setScalar(0.85); nb.position.set(LIA_SEAT.x + 0.3, SC.table + 0.012, LIA_SEAT.dz + 0.4); handTo(LIA, 'R', V(LIA_SEAT.x + 0.5 + 0.3 * Math.sin(x.t * 9), SC.table + 0.22, LIA_SEAT.dz + 0.65), 1); pencilIn(LIA);
    shot(x, headP(LIA, -1.2), V(0.45, 0.35, -1), 8.0, 42, { push: 0.12, orb: 0.05 }); return s; });
  // 57 "Os dela voavam tão alto que eu nunca vi." — the camera rises above the clouds: the pink flock flies up there, high above the school
  at(89.00, 'alto', x => { const s = Y; x.noBg = true; const k = eio(x.u); cloud(x, s, FL.lia, V(0, 92, -40), 150, { r0: 6, rings: 3, sc: 1.6, v: 4, levels: 3, dh: 2.4 });
    camAt(x, V(0, 14 + 66 * k, 20 - 20 * k), V(0, 30 + 62 * k, -40), 56); return s; });
  // 58 "Só as penas que caíam na minha janela." — night: pink paper feathers flutter down outside his window onto the sill
  at(91.55, 'penas', x => { const s = RM; tint(0.9, 0.94, 1.1); P.feathers.forEach((f, i) => { s.add(f); const u = seg(x.L, i * 0.35, 1.5 + i * 0.35); const y = mix(8.0 + 0.6 * i, 3.43, eo(u)); f.position.set(1.0 + i * 0.9 + 0.4 * Math.sin(x.t * 3 + i) * (1 - u), y, -8.3 + 0.2 * i); f.rotation.set(0.4 * Math.sin(x.t * 4 + i) * (1 - u), i, 0.5 * Math.sin(x.t * 3 + i) * (1 - u)); f.scale.setScalar(1.0); });
    shot(x, V(2, 4.8, -8.3), V(0.1, 0.1, 1), 4.0, 46, { push: 0.12, orb: 0.04 }); return s; });
  // 59 "No meio do pátio," — high wide: Lia and HIM in the middle of the pátio, white flock over her, pink flock over him
  at(93.62, 'meio', x => { const s = Y; put(x, s, LIA, -4.5, 6, Math.PI / 2); put(x, s, N, 4.5, 6, -Math.PI / 2); alive(LIA, x.t, 1, 2); alive(N, x.t); LIA.setFace({ eyes: 'happy', mouth: 'smile', blush: 0.6 }); N.setFace({ eyes: 'normal', mouth: 'smile', blush: 0.6 });
    cloud(x, s, FL.his, V(-5.5, 8.4, 6), 90, { r0: 2.4, rings: 3, sc: 0.9, levels: 3, dh: 1.68, v: 3 }); cloud(x, s, FL.lia, V(5.5, 9.24, 6), 90, { r0: 2.4, rings: 3, sc: 0.9, levels: 3, dh: 1.68, v: 3 });
    camPath(x, V(0, 22, 30), V(0, 20, 27), V(0, 5, 6), V(0, 6, 6), 48); return s; });
  // 60 "os dois bandos se encontraram no céu." — low angle: the two flocks slide together and INTERLEAVE (alternate layers)
  at(94.72, 'encontraram', x => { const s = Y; const k = eio(seg(x.L, 0, 2.2)); cloud(x, s, FL.his, V(-14 * (1 - k), 12, 4), 150, { r0: 3, rings: 5, sc: 1.0, levels: 3, dh: 1.7, v: 3.2, dir: 1 }); cloud(x, s, FL.lia, V(14 * (1 - k), 12.85, 4), 150, { r0: 3, rings: 5, sc: 1.0, levels: 3, dh: 1.7, v: 3.2, dir: 1 });
    camPath(x, V(0, 2.5, 22), V(0, 3, 19), V(0, 10, 4), V(0, 12, 4), 60); return s; });
  // 61 "Seiscentos e um passarinhos girando juntos," — the giant vortex of 601 white+pink birds; the camera circles beneath it
  at(97.60, 'seiscentos', x => { const s = Y; bloom.strength = 0.3; cloud(x, s, FL.his, V(0, 9, 6), 300, { r0: 3.2, rings: 6, sc: 1.0, levels: 4, dh: 1.7, v: 3.6, dir: 1 }); cloud(x, s, FL.lia, V(0, 9.85, 6), 301, { r0: 3.2, rings: 6, sc: 1.0, levels: 4, dh: 1.7, v: 3.6, dir: 1 });
    put(x, s, LIA, -2.6, 6, 0.6); put(x, s, N, 2.6, 6, -0.6); for (const c of [LIA, N]) { alive(c, x.t); lookTo(c, V(0, 16, 6), 0.8); c.setFace({ eyes: 'happy', mouth: 'grin' }); }
    const a = 0.6 + 0.3 * x.L; camAt(x, V(Math.sin(a) * 15, 3.5, 6 + Math.cos(a) * 15), V(0, 9.5, 6), 60); return s; });
  // 62 "e a escola inteira olhando pra cima." — everyone (kids, teacher, principal, janitor) looking up, mouths open
  at(99.82, 'olhando', x => { const s = Y; const crowd = [[K[0], -8, 14], [K[1], -4, 16], [K[2], 0, 15], [K[3], 4, 16], [K[4], 8, 14], [K[5], -10.5, 19], [K[6], -2, 20], [K[7], 6, 20], [PROF, -12, 22], [DIR, 1.5, 23.5], [ZEL, 11, 22.5], [TIM, 10.5, 18]];
    crowd.forEach(([c, px, pz], i) => { put(x, s, c, px, pz, Math.PI + 0.04 * px); alive(c, x.t, 1, i); lookTo(c, V(px * 0.5, 14, 4), 0.6); c.setFace({ eyes: i % 3 ? 'wide' : 'happy', mouth: i % 2 ? 'o' : 'grin' }); c.noFrame = true; });
    cloud(x, s, FL.his, V(0, 10, 6), 150, { r0: 3.2, rings: 5, sc: 1.0, levels: 3, dh: 1.7, v: 3.6, dir: 1 }); cloud(x, s, FL.lia, V(0, 10.85, 6), 150, { r0: 3.2, rings: 5, sc: 1.0, levels: 3, dh: 1.7, v: 3.6, dir: 1 });
    shot(x, V(0, 5.0, 15), V(0, -0.1, -1), 15, 52, { push: 0.08, orb: 0.03 }); return s; });
  // 63 "Até o professor de história soltou as cartas dele." — he opens his arms: his letter-birds spiral up to join the vortex; he smiles, relieved
  at(102.17, 'soltou', x => { const s = Y; put(x, s, PROF, -12, 22, Math.PI - 0.3); alive(PROF, x.t, 1, 4); PROF.noFrame = true; const k = gestW(x.L, 0.15, 9); pose15(PROF, 'armsOpen', k, x.t, { face: false }); PROF.setFace({ eyes: 'happy', mouth: 'grin' }); lookTo(PROF, V(-8, 20, 10), 0.6 * sm(seg(x.L, 0.6, 1.2)));
    const c = V(-12, 7.6, 22).lerp(V(-6, 20, 10), eio(seg(x.L, 0.3, 2.5))); cloud(x, s, FL.prof, c, 40, { r0: 1.8 + 1.2 * seg(x.L, 0.3, 2.5), rings: 2, sc: 0.95, levels: 2, v: 3.0 });
    shot(x, headP(PROF, -0.2), V(0.3, -0.1, -1), 11.5, 48, { push: 0.1, orb: 0.05, tilt: 1.4 }); return s; });
  // 64 "A Lia veio até mim," — she walks up to him and stops (soft), smiling; the vortex spins above
  at(104.73, 'veio', x => { const s = Y; put(x, s, N, 3, 7, -Math.PI / 2); alive(N, x.t); N.setFace({ eyes: 'wide', mouth: 'smallo', blush: 0.8 }); put(x, s, LIA, -6, 7, Math.PI / 2); walkPath(LIA, x.L, 0, 1.1, [-6, 7], [-1.6, 7]); alive(LIA, x.t, 1, 2); LIA.noFrame = x.L < 0.5; LIA.setFace({ eyes: 'happy', mouth: 'smile', blush: 0.7 });
    cloud(x, s, FL.his, V(0, 11.5, 6), 100, { r0: 3.2, rings: 4, sc: 1.0, levels: 2, dh: 1.7, v: 3.6, dir: 1 }); cloud(x, s, FL.lia, V(0, 12.35, 6), 100, { r0: 3.2, rings: 4, sc: 1.0, levels: 2, dh: 1.7, v: 3.6, dir: 1 });
    shot(x, headP(N, -1.0).lerp(headP(LIA, -1.0), 0.3), V(0.95, 0.2, 1), 13, 50, { push: 0.1, orb: 0.04 }); return s; });
  // 65 "tirou um papel dobrado do bolso" — close: her hand pulls the folded pink note out of the hoodie pocket
  at(105.98, 'tirou', x => { const s = Y; put(x, s, LIA, -1.6, 7, Math.PI / 2); LIA.noFrame = true; alive(LIA, x.t, 1, 2); LIA.setFace({ eyes: 'happy', mouth: 'smile', blush: 1 }); LIA.root.updateMatrixWorld(true);
    const inP = LIA.torso.localToWorld(V(-0.15, 0.62, 0.52)), outP = LIA.torso.localToWorld(V(-0.35, 1.25, 1.25)); const k = eio(seg(x.L, 0.25, 1.0)); const hp = inP.clone().lerp(outP, k); handTo(LIA, 'R', hp, 1); LIA.head.rotation.x += 0.3;
    const n = P.note302; s.add(n); n.set(0); n.position.copy(palm(LIA, 'R')).add(V(0.1, 0.08, 0)); n.rotation.set(0.2, Math.PI / 2, 0.3); n.scale.setScalar(0.9); n.visible = k > 0.05;
    shot(x, LIA.torso.localToWorld(V(0, 1.0, 0.8)), V(1, 0.25, 0.35), 4.4, 40, { push: 0.15, orb: 0.05 }); x.focus = 4.2; return s; });
  // 66 "e me entregou." — two-shot: she holds it out with both hands; he takes it
  at(107.62, 'entregou', x => { const s = Y; put(x, s, LIA, -1.6, 7, Math.PI / 2); put(x, s, N, 1.9, 7, -Math.PI / 2); alive(LIA, x.t, 1, 2); alive(N, x.t); LIA.setFace({ eyes: 'happy', mouth: 'smile', blush: 1 }); N.setFace({ eyes: 'wide', mouth: 'smallo', blush: 1 });
    const mid = V(0.15, 3.25, 7); const k = sm(seg(x.L, 0.35, 0.7)); const n = P.note302; s.add(n); n.set(0); n.scale.setScalar(0.9); n.position.copy(mid).add(V(-0.25 * (1 - k), 0, 0)); n.rotation.set(0, 0, 0);
    handTo(LIA, 'R', n.position.clone().add(V(-0.42, 0.04, -0.2)), 1); handTo(LIA, 'L', n.position.clone().add(V(-0.42, 0.04, 0.2)), 1); handTo(N, 'R', n.position.clone().add(V(0.42, 0.04, -0.22)), k); handTo(N, 'L', n.position.clone().add(V(0.42, 0.04, 0.22)), k);
    shot(x, mid.clone().add(V(0, 0.9, 0)), V(0.55, 0.2, 1), 7.5, 44, { push: 0.12, orb: 0.04 }); return s; });
  // 67 "Em mãos." — extreme close: four hands, one folded pink note, passing from hers to his
  at(108.61, 'emmaos', x => { const s = Y; put(x, s, LIA, -1.6, 7, Math.PI / 2); put(x, s, N, 1.9, 7, -Math.PI / 2); LIA.noFrame = N.noFrame = true; const mid = V(0.15, 3.25, 7); const k = sm(seg(x.L, 0.1, 0.6));
    const n = P.note302; s.add(n); n.set(0); n.scale.setScalar(0.9); n.position.copy(mid).add(V(0.3 * k, 0.05 * k, 0)); n.rotation.set(0, 0, 0); handTo(LIA, 'R', mid.clone().add(V(-0.42, 0.04, -0.2)), 1 - 0.7 * k); handTo(LIA, 'L', mid.clone().add(V(-0.42, 0.04, 0.2)), 1 - 0.7 * k);
    handTo(N, 'R', n.position.clone().add(V(0.42, 0.04, -0.22)), 1); handTo(N, 'L', n.position.clone().add(V(0.42, 0.04, 0.22)), 1); bokeh.uniforms.aperture.value = 0.0018;
    shot(x, mid.clone().add(V(0.1, 0.1, 0)), V(0.2, 0.6, 1), 3.6, 38, { push: 0.12, orb: 0.06 }); x.focus = 3.4; return s; });
  // 68 "Bilhete trezentos e dois." — insert: the folded note in his hands: 302 written on it
  at(109.41, 'b302', x => { const s = Y; put(x, s, N, 1.9, 7, -Math.PI / 2); alive(N, x.t); N.noFrame = true; N.root.updateMatrixWorld(true); const hp = N.torso.localToWorld(V(0, 1.45, 1.25)); shot(x, hp, V(-1, 0.45, 0.35), 2.9, 38, { push: 0.15, orb: 0.06 });
    const n = P.note302; s.add(n); n.set(0); n.scale.setScalar(1.0); faceCam(n, hp); const nv = camera.position.clone().sub(hp).normalize().multiplyScalar(-0.06); handTo(N, 'R', n.localToWorld(V(-0.6, 0, 0)).add(nv), 1); handTo(N, 'L', n.localToWorld(V(0.6, 0, 0)).add(nv), 1);
    bloom.strength = 0.3; sparks(x, s, hp.clone().add(V(0, 0.2, 0)), { r: 0.9, up: 1.0, size: 0.1, amt: 0.5, col: '#ffd0e4' }); x.focus = 2.7; return s; });
  // 69 "Dizia só:" — he unfolds it slowly, eyes wide
  at(110.71, 'dizia', x => { const s = Y; put(x, s, N, 1.9, 7, -Math.PI / 2); alive(N, x.t); N.setFace({ eyes: 'wide', mouth: 'smallo', blush: 1, look: [0, -0.7] }); N.head.rotation.x += 0.25; N.root.updateMatrixWorld(true); const hp = N.torso.localToWorld(V(0, 0.95, 1.35));
    shot(x, headP(N, -2.0), V(-1, 0.25, 0.5), 6.8, 44, { push: 0.1, orb: 0.05 }); const n = P.note302; s.add(n); n.set(eio(seg(x.L, 0.15, 1.0))); n.scale.setScalar(1.0); faceCam(n, hp); const nv = camera.position.clone().sub(hp).normalize().multiplyScalar(-0.06);
    handTo(N, 'R', n.localToWorld(V(-0.6, 0, 0)).add(nv), 1); handTo(N, 'L', n.localToWorld(V(0.6, 0, 0)).add(nv), 1); return s; });
  // 70 "até que enfim." — insert: the open note: ATÉ QUE ENFIM ♥ — hearts float up
  at(112.03, 'enfim', x => { const s = Y; put(x, s, N, 1.9, 7, -Math.PI / 2); alive(N, x.t); N.noFrame = true; N.root.updateMatrixWorld(true); const hp = N.torso.localToWorld(V(0, 1.45, 1.25)); shot(x, hp, V(-1, 0.45, 0.3), 2.4, 40, { push: 0.15, orb: 0.03 });
    const n = P.note302; s.add(n); n.set(1); n.scale.setScalar(1.0); faceCam(n, hp); const nv = camera.position.clone().sub(hp).normalize().multiplyScalar(-0.06); handTo(N, 'R', n.localToWorld(V(-0.6, 0, 0)).add(nv), 1); handTo(N, 'L', n.localToWorld(V(0.6, 0, 0)).add(nv), 1);
    hearts(x, s, hp.clone().add(V(-0.4, 0.3, 0)), 0.9, 0.8); x.focus = 2.3; return s; });
  // 71 "Nesta escola," — the pátio at sunset: the vortex, kids everywhere
  at(113.03, 'nesta2', x => { const s = Y; tint(1.1, 0.96, 0.86); grade.vig.value = 0.45; cloud(x, s, FL.his, V(0, 13, 4), 150, { r0: 3.2, rings: 5, sc: 1.0, levels: 3, dh: 1.7, v: 3.6, dir: 1 }); cloud(x, s, FL.lia, V(0, 13.85, 4), 150, { r0: 3.2, rings: 5, sc: 1.0, levels: 3, dh: 1.7, v: 3.6, dir: 1 });
    [[K[0], -6, 10], [K[2], 5, 12], [K[5], -2, 15]].forEach(([c, px, pz], i) => { put(x, s, c, px, pz, Math.PI); alive(c, x.t, 1, i); lookTo(c, V(0, 14, 4), 0.8); c.noFrame = true; });
    camPath(x, V(-9, 6, 30), V(-6, 7.5, 27), V(0, 9, 2), V(0, 11, 2), 56); return s; });
  // 72 "todo bilhete que você não entrega" — the shy boy walks up to a girl and hands her HIS note in person (no bird this time)
  at(113.95, 'todo2', x => { const s = Y; tint(1.1, 0.96, 0.86); put(x, s, TIM, -5.5, 8, Math.PI / 2); walkPath(TIM, x.L, 0, 0.8, [-5.5, 8], [-2.4, 8]); alive(TIM, x.t, 1, 5); put(x, s, K[5], 1.8, 8, -Math.PI / 2); alive(K[5], x.t, 1, 3); TIM.noFrame = K[5].noFrame = true;
    const k = gestW(x.L, 0.8, 9); const mid = V(-0.3, 3.3, 8); pose15(TIM, 'offer', k * 0.4, x.t, { face: false }); handTo(TIM, 'R', mid.clone().add(V(-0.45, 0, 0.15)), k); const nb = P.note; s.add(nb); noteMap(nb, NOTE.lia); nb.set(0.55, 0.2); nb.scale.setScalar(0.5); nb.visible = k > 0.1; nb.position.copy(palm(TIM, 'R')).add(V(0.25, 0.05, 0)); nb.rotation.set(0, 0, 0);
    handTo(K[5], 'L', nb.position.clone().add(V(0.3, 0, -0.1)), sm(seg(x.L, 1.3, 1.6))); TIM.setFace({ eyes: 'squeeze', mouth: 'wavy', blush: 1 }); K[5].setFace({ eyes: 'happy', mouth: 'grin', blush: 0.8 });
    shot(x, headP(TIM, -1.3).lerp(headP(K[5], -1.3), 0.5), V(0.1, 0.12, 1), 11, 44, { push: 0.1, orb: 0.05 }); return s; });
  // 73 "vira passarinho." — one white paper bird glides across the sunset sky
  at(115.88, 'vira2', x => { const s = Y; tint(1.12, 0.95, 0.85); const b = P.bird; s.add(b); b.set(1, flapA(x.t, 0, 0.7, 4)); b.scale.setScalar(1.2); b.position.set(-2 + 3.2 * x.u, 14 + 0.6 * Math.sin(x.t * 2), 4); b.rotation.set(0, Math.PI / 2 - 0.25, 0.12 * Math.sin(x.t * 2));
    shot(x, b.position, V(0.25, -0.15, 1), 4.6, 40, { push: 0.1, orb: 0.03 }); x.focus = 4.4; return s; });
  // 74 "Os nossos só queriam se encontrar." — the two of them look up together; a white bird and a pink bird meet and circle each other
  at(116.94, 'final', x => { const s = Y; tint(1.12, 0.96, 0.86); grade.vig.value = 0.45; put(x, s, LIA, -1.95, 8, 0.2); put(x, s, N, 1.95, 8, -0.2); for (const c of [LIA, N]) { alive(c, x.t); lookTo(c, V(0, 11, 9), 0.7); c.setFace({ eyes: 'happy', mouth: 'smile', blush: 0.8 }); }
    const k = eio(seg(x.L, 0, 1.4)); const c0 = V(0, 8.6, 8.5); [[P.bird, -1], [P.bird2, 1]].forEach(([b, sd], i) => { s.add(b); const a = x.t * 2.2 + (i ? Math.PI : 0); const r = mix(3.0, 0.9, k); const p = c0.clone().add(V(Math.cos(a) * r + sd * 3 * (1 - k), 0.2 * Math.sin(a * 2), Math.sin(a) * r * 0.5)); b.position.copy(p); b.set(1, flapA(x.t, i * 0.5, 0.6, 4.5)); b.scale.setScalar(1.1); b.rotation.set(0, -a, (i ? -1 : 1) * 0.3); });
    camPath(x, V(0, 3.8, 17.5), V(0, 4.4, 15.5), V(0, 6.0, 8), V(0, 7.2, 8), 56); return s; });
  const DUR = 119.62; return { SHOTS: SH, DUR }; }
