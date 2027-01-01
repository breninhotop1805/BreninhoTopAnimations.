// EP22 "Pensamentos" — shots. Each shot illustrates its phrase literally; cut ~1 frame before the word onset.
import * as THREE from 'three';
import { walkPath, alive, gestW, eio, eo, sm, seg, mix, cl, startle, talk, sit15, reach, springE, wave } from './act.js';
import { pose15, POSE15 } from './poses15.js';
import { SC } from './kit.js';
import { CL, WD, AK, PR } from './sets22.js';
import { PZ } from './sets16.js';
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
  // ======================= EP22 helpers =======================
  const { DOG } = ctx;
  const N = C.N, LIA = C.LIA, MAE = C.MAE, POPB = C.POPB, PREF = C.PREF, PROF = C.PROF, DIRT = C.DIRT, POPG = C.POPG, NOVA = C.NOVA, K1 = C.K1, K2 = C.K2, K3 = C.K3, K4 = C.K4;
  const W_ = S.world, WU = W_.userData, AULA = S.aula, CORR = S.corr, PAT = S.patio, COZ = S.coz, PROFS = S.profs;
  const sunAt = (p, k = 0) => { WU.sun.target.position.copy(p); WU.mood(k); };
  const wput = (x, c, px, pz, ry = 0, y = 0) => put(x, W_, c, px, pz, ry, y);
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
  // humans blink quickly now and then
  const blinkK = (c, t, seed = 0) => { const p = (t * 0.31 + seed * 0.37) % 1; return p < 0.035 ? Math.sin(p / 0.035 * Math.PI) : 0; };
  const face = (c, f, t, seed = 0) => c.setFace({ ...f, blink: Math.max(f.blink || 0, (f.eyes === 'closed' || f.eyes === 'squeeze' || f.eyes === 'happy') ? 0 : blinkK(c, t, seed)) });
  // ---- THOUGHT balloon over/next to a head. i = which pink balloon (0..3), 'B' = his blue one. a = pop time (s in shot), out = fade time.
  // p = world position (cloud centre). side = which side the trail goes down to (toward the thinker / the listener)
  const thought = (x, s, i, p, text, a = 0, o = {}) => { const g = i === 'B' ? P.thB : P.th[i]; s.add(g); g.position.copy(p); const kIn = seg(x.L, a, a + 0.42); const kOut = o.out != null ? 1 - sm(seg(x.L, o.out, o.out + 0.3)) : 1; g.set({ text, k: kIn * kOut, side: o.side ?? -1, heart: o.heart, t: x.t }); g.scale.setScalar(o.sz || 1); g.position.y += 0.12 * Math.sin(x.t * 2.2 + (o.ph || 0)); return g; };
  // pink sound rings flowing INTO someone's head (the voice), from dir (world) ; amt fades
  const voiceIn = (x, s, c, amt = 1, o = {}) => { const g = o.blue ? P.voice2 : P.voice; s.add(g); const h = headP(c, 0.1); const d = (o.dir || V(0, 0.4, 1)).clone().normalize(); g.position.copy(h.clone().add(d.clone().multiplyScalar(o.dist ?? 1.6))); g.lookAt(h); g.set(x.t, amt, { col: o.blue ? '#4aa8ff' : '#ff5ab0', r: o.r || 1.6, speed: o.speed || 0.9, travel: 1.2 }); g.scale.setScalar(o.sc || 0.8); return g; };
  // tiny pink thought balloons over a crowd: n balloons over the heads list (positions), each popping at its own time
  const crowdThoughts = (x, s, heads, a = 0, o = {}) => heads.forEach((h, i) => { const g = P.crowdTh[i % P.crowdTh.length]; s.add(g); g.position.copy(h).add(V(0, o.dy ?? 1.6, 0)); const k = seg(x.L, a + (o.stag ?? 0.05) * i, a + (o.stag ?? 0.05) * i + 0.4); g.set({ text: o.text || '<3', k, side: (i % 2) ? 1 : -1, t: x.t + i }); g.scale.setScalar(o.sz || 0.45); g.position.y += 0.15 * Math.sin(x.t * 2 + i); });
  // classroom seats: HIM row 1 col 1, LIA row 2 col 1 (right behind him). Students face the board (-z).
  const seatOf = (r, c_) => CL.seat(r, c_);
  const sitClass = (x, c, r, c_, w = 1, o = {}) => { const st = seatOf(r, c_); put(x, AULA, c, st.x + (o.dx || 0), st.z + (o.dz || 0), st.ry + (o.ry || 0), 0); sit15(c, SC.seat, w); c.allowObst = new Set(['cadeira', 'carteira']); if (o.lap !== false) lap(c, w); return c; };
  const deskTop = (r, c_, dx = 0, dz = 0) => { const st = seatOf(r, c_); return V(st.x + dx, SC.table + 0.02, st.dz + dz); };
  // the chalkboard: day of the week written in chalk (k reveal)
  const board = (lines, k = 1) => AULA.userData.board.set(lines, k);
  const BOARD = V(-1, 6.6, -11.45);
  const dayShot = (x, day, o = {}) => { const s = AULA; board([day], sm(seg(x.L, 0.02, 0.55))); const c = BOARD.clone(); const side = o.side ?? 1; camPath(x, c.clone().add(V(side * 3.2, -0.6, 10.5)), c.clone().add(V(side * 1.2, -0.2, 7.0)), c.clone().add(V(side * 0.6, -0.2, 0)), c.clone(), o.fov ?? 44, { punch: 0.5, pk: 0.1 }); x.noBg = true; needV(x, c, 'lousa'); return s; };
  const bench = i => PZ.benches[i];
  const onBench = (x, c, i, off = 0, w = 1) => { const B = bench(i); const p = V(off, 0, 0.12).applyAxisAngle(V(0, 1, 0), B.ry).add(V(B.x, 0, B.z)); put(x, W_, c, p.x, p.z, B.ry, 0); sit15(c, SC.seat, w); c.allowObst = new Set(['banco']); lap(c, w); return c; };
  const hDance = (c, t, amt = 1, ph = 0) => { const b = t * 6.4 + ph, s = Math.sin(b); c.hip.position.y += 0.14 * Math.abs(Math.sin(b)) * amt; c.torso.rotation.z += 0.09 * s * amt; c.head.rotation.z += 0.12 * Math.sin(b + 0.7) * amt; };
  const led = (top, big, col) => WU.led(top, big, col);
  const notes = (x, s, p, dir, amt = 1, k = 0, col = '#ffd040') => { const g = P.notes[k]; s.add(g); g.position.copy(p); g.children.forEach(n => { const ph = (n.userData.ph + x.t * 0.38) % 1; const r = n.userData.r; n.position.set(dir.x * ph * 3 + Math.cos(n.userData.a + x.t) * r * 0.5, ph * 2.6 + Math.sin(n.userData.a * 2 + x.t * 2) * 0.25, dir.z * ph * 3 + Math.sin(n.userData.a + x.t) * r * 0.5);
      n.scale.setScalar(0.42 * (0.6 + 0.4 * Math.sin(ph * Math.PI))); n.rotation.z = 0.3 * Math.sin(x.t * 3 + n.userData.a); n.material.opacity = amt * Math.sin(ph * Math.PI); n.setCol(col); }); return g; };
  const dogAt = (x, s, p, ry, pose = {}) => { s.add(DOG.root); DOG.root.position.copy(p); DOG.root.rotation.set(0, ry, 0); DOG.pose(pose); x.beasts.push({ A: DOG, gy: p.y, tolUp: 0.35, tolDown: 0.2 }); return DOG; };
  // ======================= PART 1 (0 – 27.0 s) =======================
  // 0.00 "Neste mundo," — HIM walks toward us across the sunny plaza; behind him people with little pink thought balloons over their heads
  at(0.0, 'abertura', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 4)); wput(x, N, 1.0, 7.0, Math.PI); walkPath(N, x.L, 0, 1.3, [1.0, 7.0], [1.0, 3.4]); alive(N, T_); const g = gestW(x.L, 0.3, 9, 0.35); pose15(N, 'armsOpen', g * 0.8, T_); face(N, g > 0.3 ? { eyes: 'happy', mouth: 'grin' } : { eyes: 'normal', mouth: 'smile' }, T_);
    wput(x, K3, 9.5, 14.5, -2.6); wput(x, K4, 13.6, 17.2, -2.2); wput(x, K1, -9.0, 15.0, 2.6); for (const [c, i] of [[K3, 0], [K4, 1], [K1, 2]]) { alive(c, T_, 1, i); face(c, { eyes: 'happy', mouth: 'smile', blush: 0.6 }, T_, i); c.noFrame = true; }
    crowdThoughts(x, s, [headP(K3), headP(K4), headP(K1)], 0.1, { sz: 0.42, dy: 1.7 });
    shot(x, headP(N, -1.4), V(-0.15, 0.05, -1), 12.0, 46, { push: 0.14, orb: 0.06, punch: 0.25, pk: 0.06 }); needH(x, N); return s; });
  // 0.97 "quando alguém gosta de você," — by the fountain: a girl looks at a boy, hands at her chest, blushing; a heart thought pops over her
  const GA = V(-5.4, 0, 4.6), GB = V(-0.8, 0, 4.6);
  const couple = (x, T_, o = {}) => { wput(x, K1, GA.x, GA.z, Math.PI / 2 + 0.75); wput(x, K2, GB.x, GB.z, -Math.PI / 2 - 0.75); alive(K1, T_, 1, 1); alive(K2, T_, 1, 2); return [K1, K2]; };
  at(0.97, 'gosta', x => { const s = W_; const T_ = x.t; sunAt(V(-4, 0, 1)); couple(x, T_); const g = gestW(x.L, 0.15, 9, 0.4); pose15(K1, 'heart', g, T_); K1.head.rotation.z += 0.16 * g; face(K1, { eyes: 'happy', mouth: 'smile', blush: 0.4 + 0.5 * g }, T_); face(K2, { eyes: 'normal', mouth: 'smile' }, T_, 3); K2.noFrame = x.L < 0.0;
    thought(x, s, 0, headP(K1, 2.2).add(V(0.4, 0, 0.3)), '<3', 0.45, { side: -1, sz: 0.62 }); hearts(x, s, headP(K1, 0.6), sm(seg(x.L, 0.3, 0.8)), 1.0);
    shot(x, headP(K1, -0.7).lerp(headP(K2, -0.7), 0.42), V(0.55, 0.06, -1), 15.0, 46, { push: 0.12, orb: -0.05 }); needH(x, K1); needH(x, K2); return s; });
  // 2.55 "você escuta os pensamentos dessa pessoa." — the boy: pink rings flow from her into his head; the balloon says what she thinks; he blushes
  at(2.55, 'escuta', x => { const s = W_; const T_ = x.t; sunAt(V(-4, 0, 1)); couple(x, T_); pose15(K1, 'heart', 1, T_); face(K1, { eyes: 'happy', mouth: 'smile', blush: 0.9 }, T_); K1.head.rotation.z += 0.16;
    const k = sm(seg(x.L, 0.15, 0.6)); voiceIn(x, s, K2, k * (1 - sm(seg(x.L, 1.9, 2.4))), { dir: V(-1, 0.25, -0.2), dist: 1.7 }); const hear = x.L > 0.9; face(K2, hear ? { eyes: x.L > 1.5 ? 'happy' : 'shock', mouth: x.L > 1.5 ? 'smile' : 'o', blush: sm(seg(x.L, 1.2, 1.8)) } : { eyes: 'normal', mouth: 'smile' }, T_, 3); if (hear) startle(K2, x.L, 0.9, 0.5); lookTo(K2, headP(K1), 0.5);
    thought(x, s, 0, headP(K1, 2.2).add(V(0.5, 0, 0.4)), 'ELE É TÃO FOFO', 0.0, { side: -1, heart: true, sz: 0.68 });
    shot(x, headP(K2, -0.3).lerp(headP(K1, 1.2), 0.3), V(-0.45, 0.05, -1), 11.0, 44, { push: 0.16, orb: 0.05, punch: 0.82, pk: 0.08 }); needH(x, K2); K1.noFrame = true; return s; });
  // 5.00 "Hoje de manhã," — the clock tower in the morning sun: 7:00, LED BOM DIA; camera cranes up
  at(5.0, 'manha', x => { const s = W_; sunAt(V(0, 0, 8)); WU.setClock(6, 58 + 2 * sm(seg(x.L, 0.1, 0.6))); led('BOM DIA', '07:00'); camPath(x, V(3.6, 5.0, -11), V(2.2, 6.6, -5.5), V(0, 9.4, 12), V(0, 10.2, 12), 46, { punch: 0.45, pk: 0.08 }); needV(x, V(0, 8.4, 9.4), 'led'); return s; });
  // breakfast kitchen: HIM on his chair facing +z, the bowl and the milk glass in front of him
  const KIT = (x, s, T_, o = {}) => { put(x, s, N, AK.chair.x, AK.chair.z, 0); sit15(N, SC.seat, 1); N.allowObst = new Set(['cadeira', 'mesa']); alive(N, T_); const b = P.bowl; s.add(b); b.position.set(-0.35, SC.table + 0.02, 0.75); b.scale.setScalar(0.9); const m = P.milk; s.add(m); m.position.set(1.05, SC.table + 0.02, 0.7); s.userData.jar.visible = false; return N; };
  // 5.93 "uma voz começou a falar na minha cabeça," — at the breakfast table: pink rings slide into his head; he startles and grabs his head, looking around
  at(5.93, 'voz', x => { const s = COZ; const T_ = x.t; KIT(x, s, T_); if (x.L < 0.4) lap(N, 1); const k = sm(seg(x.L, 0.1, 0.5)); voiceIn(x, s, N, k, { dir: V(-1, 0.4, 0.6), dist: 1.8 }); const g = gestW(x.L, 0.65, 9, 0.35); pose15(N, 'handsHead', g, T_); if (x.L > 0.45) startle(N, x.L, 0.45, 0.6);
    N.head.rotation.y += 0.45 * Math.sin((x.L - 0.9) * 4.2) * sm(seg(x.L, 0.9, 1.3)); face(N, x.L > 0.45 ? { eyes: 'shock', mouth: 'o', sweat: sm(seg(x.L, 1.0, 1.5)) } : { eyes: 'normal', mouth: 'smile' }, T_);
    faceShot(x, N, 7.4, 0.3, 0.06, 44, { push: 0.14, orb: -0.06, punch: 0.45, pk: 0.1, dy: -0.6 }); needH(x, N); return s; });
  // 8.10 "e ela acha que eu sou lindo." — a pink balloon pops beside him: ELE É LINDO <3 ; he goes red, shy smile, hearts
  at(8.10, 'lindo', x => { const s = COZ; const T_ = x.t; KIT(x, s, T_); lap(N, 1); voiceIn(x, s, N, 0.6, { dir: V(-1, 0.4, 0.6), dist: 1.8 }); thought(x, s, 1, headP(N, 2.5).add(V(0.3, 0, 0.3)), 'ELE É LINDO', 0.15, { side: -1, heart: true, sz: 0.62 });
    const r = sm(seg(x.L, 0.95, 1.4)); face(N, r > 0.1 ? { eyes: 'squeeze', mouth: 'wavy', blush: r } : { eyes: 'wide', mouth: 'smallo', blush: 0.2 }, T_); N.head.rotation.z += 0.14 * r; N.head.rotation.x += 0.12 * r; hearts(x, s, headP(N, 0.6), r, 1.1);
    faceShot(x, N, 8.6, -0.25, 0.08, 46, { push: 0.12, orb: 0.05, punch: 1.08, pk: 0.12, dy: 0.2 }); needH(x, N); return s; });
  // 10.05 "Aqui, isso é normal." — high over the plaza: people everywhere with little pink balloons popping over their heads
  const PL = [[K1, -8, 2.5], [K2, -3.2, 5.5], [K3, 6, 2], [K4, 10.5, 4.5], [POPG, 13, -3], [NOVA, -14.5, -3], [MAE, 15, -12]];
  at(10.05, 'normal', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -4)); PL.forEach(([c, px, pz], i) => { wput(x, c, px, pz, (i % 2 ? -1 : 1) * 0.6 + (pz < -5 ? Math.PI : 0)); alive(c, T_, 1, i); face(c, { eyes: 'happy', mouth: 'smile', blush: 0.5 }, T_, i); c.noFrame = true; });
    walkPath(K1, x.L, 0, x.d + 0.5, [-8, 2.5], [-9.5, 0.0]); walkPath(K3, x.L, 0, x.d + 0.5, [6, 2], [7.8, -0.2]); crowdThoughts(x, s, PL.map(([c]) => headP(c)), 0.05, { sz: 0.4, dy: 1.7, stag: 0.12 });
    camPath(x, V(11.8, 6.2, 17.5), V(11.2, 5.7, 16.0), V(8.2, 3.8, 2.6), V(8.0, 3.8, 2.6), 50); return s; });
  // 11.48 "O garoto mais popular da escola" — in front of the school: he walks out toward us, cool; two girls behind him watching with hearts
  const SCH = V(44, 0, 66);
  at(11.48, 'popular', x => { const s = W_; const T_ = x.t; sunAt(SCH); wput(x, POPB, 46.6, 66, -Math.PI / 2); walkPath(POPB, x.L, 0, x.d + 0.4, [46.6, 66], [43.4, 66], { stride: 2.3 }); alive(POPB, T_); face(POPB, { eyes: 'smug', mouth: 'smirk' }, T_); POPB.head.rotation.z += 0.08;
    for (const [c, pz, i] of [[POPG, 63.2, 0], [K4, 68.8, 1]]) { wput(x, c, 51.2, pz, -Math.PI / 2 + (pz < 66 ? -0.5 : 0.5)); alive(c, T_, 1, i); pose15(c, 'heart', gestW(x.L, 0.2 + i * 0.2, 9), T_); face(c, { eyes: 'happy', mouth: 'smile', blush: 0.8 }, T_, i); c.noFrame = true; hearts(x, s, headP(c, 0.5), 0.8, 0.8); }
    camPath(x, V(33.0, 3.2, 64.6), V(34.5, 3.4, 65.0), headP(POPB, -1.6), headP(POPB, -1.4), 46); needH(x, POPB); return s; });
  // 13.24 "anda de fone o dia inteiro," — close orbit on the headphones: music notes, he nods to the beat
  at(13.24, 'fone', x => { const s = W_; const T_ = x.t; sunAt(SCH); wput(x, POPB, 44.8, 66, -Math.PI / 2 - 0.3); alive(POPB, T_); nod(POPB, T_, 1.4, 1.8); POPB.torso.rotation.z += 0.05 * Math.sin(T_ * 5.6); face(POPB, { eyes: 'closed', mouth: 'smile' }, T_);
    POPB.root.updateMatrixWorld(true); const cup = POPB.head.localToWorld(V(0.9, 0.62, 0.02)); notes(x, s, cup, V(0, 0, 1), 1, 0, '#ffd040');
    faceShot(x, POPB, 6.6, 0.15 - 0.25 * x.u, 0.1, 42, { dy: -0.15, push: 0.12 }); needH(x, POPB); return s; });
  // 14.94 "porque escuta 30 pessoas ao mesmo tempo." — thirty tiny pink balloons pop all around him; he presses the headphones, overwhelmed
  at(14.94, 'trinta', x => { const s = W_; const T_ = x.t; sunAt(SCH); wput(x, POPB, 44.8, 66, -Math.PI / 2 - 0.2); alive(POPB, T_); const g = gestW(x.L, 0.35, 9, 0.3); pose15(POPB, 'handsHead', g, T_); headShake(POPB, T_, 0.25 * g); face(POPB, g > 0.3 ? { eyes: 'squeeze', mouth: 'grimace', sweat: 1 } : { eyes: 'wide', mouth: 'smallo' }, T_);
    const c0 = POPB.root.position; const pts = []; for (let i = 0; i < 30; i++) { const a = i * 2.399, r = 3.4 + (i % 5) * 0.8; pts.push(V(c0.x + 1.2 + Math.abs(Math.sin(a)) * r * 0.7, 2.4 + (i % 7) * 1.0, c0.z + Math.cos(a) * r * 1.1)); } crowdThoughts(x, s, pts, 0.1, { sz: 0.36, dy: 0, stag: 0.045 });
    shot(x, headP(POPB, -0.6), V(-1, 0.12, -0.15), 13.5, 48, { push: 0.1, orb: 0.05, punch: 0.58, pk: 0.14 }); needH(x, POPB); return s; });
  // 17.42 "O prefeito" — the mayor waving from the town-hall balcony, low angle
  const BAL = V(-58.6, 8.4, -40);
  const mayor = (x, T_) => { wput(x, PREF, BAL.x, BAL.z, Math.PI / 2, BAL.y); PREF.allowObst = new Set(['prefeitura', 'sacada']); alive(PREF, T_); return PREF; };
  at(17.42, 'prefeito', x => { const s = W_; const T_ = x.t; sunAt(V(-50, 0, -40)); mayor(x, T_); pose15(PREF, 'waveR', gestW(x.L, 0.05, 9, 0.3), T_); PREF.armR.piv.rotation.z -= 0.25 * Math.sin(T_ * 9) * cl(x.L * 3); face(PREF, { eyes: 'happy', mouth: 'grin' }, T_);
    camPath(x, V(-46.5, 4.6, -36.5), V(-48.0, 5.4, -37.5), headP(PREF, -1.2), headP(PREF, -0.9), 44); needH(x, PREF); return s; });
  // 18.16 "não escuta ninguém," — close: he looks left and right; an EMPTY balloon "..." over him; his smile fades
  at(18.16, 'ninguem', x => { const s = W_; const T_ = x.t; sunAt(V(-50, 0, -40)); mayor(x, T_); PREF.head.rotation.y += 0.5 * Math.sin(x.L * 3.4); const sd = sm(seg(x.L, 0.4, 0.8)); face(PREF, sd > 0.5 ? { eyes: 'sad', mouth: 'frown' } : { eyes: 'normal', mouth: 'smile' }, T_); PREF.torso.rotation.x += 0.1 * sd;
    thought(x, s, 2, headP(PREF, 0.9).add(V(0, 0, 1.9)), '...', 0.2, { side: 1, sz: 0.45 }); faceShot(x, PREF, 7.4, 0.15, -0.12, 44, { push: 0.14, orb: -0.05, dy: 0.5 }); needH(x, PREF); return s; });
  // 19.18 "e a cidade inteira sabe." — down on the square people laugh and point up at the balcony
  at(19.18, 'cidade', x => { const s = W_; const T_ = x.t; sunAt(V(-46, 0, -40)); const G3 = [[K2, -44.5, -42.6], [K3, -41.5, -39.8], [K4, -45.5, -37.2]]; G3.forEach(([c, px, pz], i) => { wput(x, c, px, pz, -Math.PI / 2 + (pz + 40) * 0.06); alive(c, T_, 1, i); const g = gestW(x.L, 0.1 + i * 0.12, 9);
      pose15(c, i === 1 ? 'pointAt' : 'laugh', g, T_); c.head.rotation.x -= 0.25; face(c, { eyes: 'happy', mouth: 'laugh' }, T_, i); c.hip.position.y += 0.08 * Math.abs(Math.sin(T_ * 9 + i)); });
    camPath(x, V(-56.5, 4.0, -41.2), V(-55.5, 4.3, -40.4), V(-43.6, 4.6, -39.8), V(-43.6, 4.8, -39.8), 58); for (const [c] of G3) needH(x, c); return s; });
  // 21.02 "E a professora de português" — the classroom: she writes PORTUGUÊS on the board and turns to us smiling
  const TPOS = V(5.0, 0, -9.7);
  at(21.02, 'professora', x => { const s = AULA; const T_ = x.t; board(['PORTUGUÊS'], sm(seg(x.L, 0.0, 0.7))); put(x, s, PROF, TPOS.x, TPOS.z, mix(Math.PI * 0.82, -0.25, sm(seg(x.L, 0.4, 0.85)))); alive(PROF, T_); const g = 0;
    if (x.L < 0.5) { PROF.root.updateMatrixWorld(true); handTo(PROF, 'R', V(3.6 - 1.2 * sm(seg(x.L, 0, 0.45)), 6.2 + 0.2 * Math.sin(T_ * 14), -11.0), 1 - sm(seg(x.L, 0.35, 0.5))); } face(PROF, x.L > 0.6 ? { eyes: 'happy', mouth: 'grin' } : { eyes: 'normal', mouth: 'smile' }, T_);
    camPath(x, V(10.5, 5.2, 3.0), V(9.0, 5.0, 0.6), V(2.0, 5.6, -10.4), headP(PROF, -0.8), 48); needH(x, PROF); if (x.L < 0.6) needV(x, BOARD.clone(), 'lousa'); x.noBg = true; return s; });
  // teachers' room: she and the principal behind the long table, facing us
  const TR = (x, T_) => { const s = PROFS; put(x, s, PROF, -2.5, -3.7, 0.25); put(x, s, DIRT, 2.5, -3.7, -0.25); alive(PROF, T_, 1, 1); alive(DIRT, T_, 1, 2); const cal = P.bigCal; s.add(cal); cal.position.set(6.2, 7.6, -8.5); cal.scale.setScalar(0.55); return s; };
  // 22.46 "ouve os pensamentos do diretor" — a pink balloon over the principal (ELA É UM SONHO <3), the rings slide into HER head; she freezes, eyes to the side
  at(22.46, 'diretor', x => { const s = TR(x, x.t); const T_ = x.t; P.bigCal.set({ top: 'ANO', big: '2026' }, null, 0); face(DIRT, { eyes: 'happy', mouth: 'smile', blush: 0.7 }, T_, 2); DIRT.head.rotation.z -= 0.12; lookTo(DIRT, headP(PROF), 0.6); pose15(DIRT, 'heart', gestW(x.L, 0.1, 9), T_);
    thought(x, s, 0, headP(DIRT, 2.1).add(V(0.6, 0, 0.5)), 'ELA É UM SONHO', 0.2, { side: -1, heart: true, sz: 0.66 }); voiceIn(x, s, PROF, sm(seg(x.L, 0.3, 0.7)), { dir: V(1, 0.3, 0.4), dist: 1.7 });
    face(PROF, x.L > 0.7 ? { eyes: 'wide', mouth: 'flat', look: [0.6, 0], sweat: sm(seg(x.L, 1.0, 1.4)) } : { eyes: 'normal', mouth: 'smile' }, T_); if (x.L > 0.7) startle(PROF, x.L, 0.7, 0.4);
    shot(x, headP(PROF, -0.6).lerp(headP(DIRT, -0.6), 0.5), V(0.05, 0.08, 1), 13.4, 52, { push: 0.12, orb: 0.05 }); needH(x, PROF); needH(x, DIRT); return s; });
  // 24.00 "desde 2019." — the wall calendar flips back: 2026 -> 2019
  at(24.0, 'desde', x => { const s = TR(x, x.t); PROF.noFrame = DIRT.noFrame = true; PROF.noQA = DIRT.noQA = true; const k = eio(seg(x.L, 0.25, 0.65)); P.bigCal.set({ top: 'ANO', big: '2026' }, { top: 'DESDE', big: '2019', band: '#2a62d8' }, k); const c = V(6.2, 7.2, -8.3);
    camPath(x, c.clone().add(V(-1.6, -0.6, 8.6)), c.clone().add(V(-0.6, -0.2, 6.0)), c.clone().add(V(-0.3, 0, 0)), c.clone(), 42, { punch: 0.55, pk: 0.1 }); needV(x, c, 'calendario'); x.noBg = true; return s; });
  // 25.86 "Ela finge que não." — she sips her coffee looking away, whistling; he keeps staring at her, love-struck
  at(25.86, 'finge', x => { const s = TR(x, x.t); const T_ = x.t; P.bigCal.set({ top: 'DESDE', big: '2019', band: '#2a62d8' }, null, 0); PROF.root.rotation.y = 0.45; face(PROF, { eyes: 'closed', mouth: 'smallo', sweat: 0.8 }, T_); PROF.head.rotation.y += 0.35; PROF.head.rotation.x -= 0.12; PROF.head.rotation.z += 0.05 * Math.sin(T_ * 4);
    pose15(PROF, 'behind', 1, T_); face(DIRT, { eyes: 'happy', mouth: 'smile', blush: 0.9 }, T_, 2); lookTo(DIRT, headP(PROF), 0.8); hearts(x, s, headP(DIRT, 0.6), 0.9, 0.9); dots(x, s, PROF, 0.3, 1.2);
    faceShot(x, PROF, 7.2, -0.15, 0.05, 44, { push: 0.15, orb: -0.06, dy: -0.4 }); needH(x, PROF); DIRT.noFrame = true; return s; });
  // ======================= PART 2 (27.0 – 60.3 s) =======================
  // 27.01 "Eu nunca tinha escutado nada." — HIM alone on a plaza bench, a MUTED icon over his head; behind him couples with pink balloons
  at(27.01, 'nunca', x => { const s = W_; const T_ = x.t; sunAt(V(4, 0, -2)); onBench(x, N, 0, 0); alive(N, T_); const g = gestW(x.L, 0.3, 9); pose15(N, 'shrug', g, T_); face(N, { eyes: 'tired', mouth: 'flat' }, T_); bubble(x, s, FX.mute, headP(N, 1.3), 0.15, 1.3);
    wput(x, K1, 1.2, 6.0, 2.4); wput(x, K2, 5.8, 6.6, -2.6); for (const [c, i] of [[K1, 0], [K2, 1]]) { alive(c, T_, 1, i); face(c, { eyes: 'happy', mouth: 'smile', blush: 0.6 }, T_, i); c.noFrame = true; } crowdThoughts(x, s, [headP(K1), headP(K2)], 0.05, { sz: 0.42, dy: 1.6 });
    faceShot(x, N, 8.2, 0.25, 0.08, 46, { push: 0.12, orb: -0.05, dy: -0.8 }); needH(x, N); return s; });
  // 28.73 "Até hoje," — punch-in on his face: eyes pop, "!"
  at(28.73, 'ate', x => { const s = W_; const T_ = x.t; sunAt(V(4, 0, -2)); onBench(x, N, 0, 0); alive(N, T_); face(N, x.L > 0.2 ? { eyes: 'shock', mouth: 'o' } : { eyes: 'tired', mouth: 'flat' }, T_); startle(N, x.L, 0.2, 0.6); ex(x, s, N, 0.25, 1.2);
    faceShot(x, N, 6.0, -0.2, 0.06, 44, { push: 0.3, dy: -0.3, punch: 0.18, pk: 0.2 }); needH(x, N); return s; });
  // breakfast with mum (side chair, facing him)
  const MUM = (x, s, T_) => { put(x, s, MAE, -3.3, 1.6, Math.PI / 2); sit15(MAE, SC.seat, 1); MAE.allowObst = new Set(['cadeira', 'mesa']); lap(MAE, 1); alive(MAE, T_, 1, 2); return MAE; };
  const glassTo = (x, k) => { const m = P.milk; const rest = V(1.05, SC.table + 0.02, 0.7); N.root.updateMatrixWorld(true); const mouth = mouthP(N).add(V(0.35, -0.55, 0.55)); const p = rest.clone().lerp(mouth, sm(k)); m.position.copy(p); m.rotation.set(-0.9 * sm(seg(k, 0.6, 1)), 0, 0); if (k > 0.02) handTo(N, 'R', p.clone().add(V(0.36, 0.42, -0.05)), sm(seg(k, 0, 0.3)), { out: 0.6 }); x.blobs.push({ obj: m, center: () => m.localToWorld(V(0, 0.4, 0)), r: 0.28, hold: { narrador: 'R' } }); };
  // 30.00 "no café da manhã." — the sunny kitchen: cereal, milk, mum at the side; he reaches for the milk
  at(30.0, 'cafe', x => { const s = COZ; const T_ = x.t; KIT(x, s, T_); lap(N, 1); MUM(x, s, T_); face(MAE, { eyes: 'happy', mouth: 'smile' }, T_, 2); talk(MAE, T_, 0.8); face(N, { eyes: 'normal', mouth: 'smile' }, T_); glassTo(x, 0.3 * sm(seg(x.L, 0.3, 1.0)));
    steam(x, s, V(-0.35, SC.table + 0.6, 0.75), 0.5, 0.5); camPath(x, V(4.8, 6.1, 10.6), V(4.2, 5.9, 9.8), V(-1.4, 3.8, 0.5), V(-1.2, 4.0, 0.4), 50); needH(x, N); needH(x, MAE); return s; });
  // 31.10 "Ele tá lindo hoje." — he drinks; the pink balloon pops: ELE TÁ LINDO HOJE
  at(31.10, 'lindo2', x => { const s = COZ; const T_ = x.t; KIT(x, s, T_); MUM(x, s, T_); face(MAE, { eyes: 'normal', mouth: 'smile' }, T_, 2); MAE.noFrame = true; lap(N, 1); glassTo(x, 0.3 + 0.08 * sm(seg(x.L, 0, 0.35))); face(N, { eyes: x.L > 0.5 ? 'wide' : 'normal', mouth: x.L > 0.5 ? 'smallo' : 'smile' }, T_);
    voiceIn(x, s, N, sm(seg(x.L, 0.0, 0.3)), { dir: V(-1, 0.4, 0.5), dist: 1.8 }); thought(x, s, 1, headP(N, 2.5).add(V(-0.4, 0, 0.3)), 'ELE TÁ LINDO HOJE', 0.05, { side: 1, heart: true, sz: 0.66 });
    faceShot(x, N, 7.8, 0.22, 0.06, 46, { push: 0.12, orb: 0.04, dy: 0.3 }); needH(x, N); return s; });
  // 32.53 "Eu quase engasguei com o leite." — at "engasguei" milk sprays out, he coughs bent forward, mum jumps
  at(32.53, 'engasguei', x => { const s = COZ; const T_ = x.t; KIT(x, s, T_); MUM(x, s, T_); lap(N, 1); const a = 0.52; glassTo(x, 0); P.milk.position.x = 1.75; P.milk.position.z = 1.0; const c = x.L > a;
    face(N, c ? { eyes: 'squeeze', mouth: 'scream', sweat: 1 } : { eyes: 'closed', mouth: 'flat' }, T_); if (c) { N.torso.rotation.x += 0.28 * Math.abs(Math.sin((x.L - a) * 9)) * (1 - seg(x.L, 1.4, 1.9)); N.head.rotation.x += 0.15 * Math.abs(Math.sin((x.L - a) * 9)); }
    if (c) { const sp = FX.water; s.add(sp); const mp = mouthP(N).add(V(0, 0, 0.4)); sp.position.copy(mp); sp.children.forEach(d => { const ph = Math.min(1, (x.L - a) * 1.6), r = 2.2 * (0.2 + d.userData.r) * ph; d.position.set(Math.cos(d.userData.a) * r * 0.7, 1.2 * Math.sin(ph * Math.PI) * d.userData.r - 1.6 * ph * ph, 0.4 + r); d.scale.setScalar(0.5 * (1 - ph * 0.6)); d.material.color.set('#ffffff'); d.material.opacity = 0.9 * (1 - ph); d.visible = ph < 0.98; }); }
    face(MAE, c ? { eyes: 'shock', mouth: 'o' } : { eyes: 'normal', mouth: 'smile' }, T_, 2); if (c) startle(MAE, x.L, a + 0.08, 0.6);
    shot(x, headP(N, -0.5).lerp(headP(MAE, -0.5), 0.5), V(0.45, 0.12, 1), 12.2, 54, { push: 0.1, punch: a, pk: 0.12 }); if (c) shake(x, 0.06 * (1 - seg(x.L, a, a + 0.5))); needH(x, N); needH(x, MAE); return s; });
  // 34.46 "Na segunda," — chalkboard: SEGUNDA
  at(34.46, 'segunda', x => dayShot(x, 'SEGUNDA', { side: 1 }));
  // classroom: HIM at his desk (row 1 col 1), LIA behind (row 2 col 1), classmates around
  const CLS = (x, T_, o = {}) => { sitClass(x, N, 1, 1); alive(N, T_); if (o.lia !== false) { sitClass(x, LIA, 2, 1); alive(LIA, T_, 1, 3); face(LIA, o.liaFace || { eyes: 'normal', mouth: 'flat' }, T_, 3); LIA.head.rotation.x += o.liaDown ?? 0.25; LIA.noFrame = !!o.liaOff; }
    if (o.kids !== false) { [[K1, 1, 0], [K2, 1, 2], [K3, 2, 2], [K4, 0, 3]].forEach(([c, r, c_], i) => { sitClass(x, c, r, c_); alive(c, T_, 1, i + 4); face(c, { eyes: 'normal', mouth: 'smile' }, T_, i + 4); c.noFrame = true; }); } return AULA; };
  const HIMP = () => headP(N, -0.3);
  // 35.30 "a voz comentava tudo." — at his desk: little pink balloons keep popping around him; he looks from one to the other
  at(35.30, 'comentava', x => { const s = CLS(x, x.t, { liaOff: true }); const T_ = x.t; const h = headP(N); thought(x, s, 0, h.clone().add(V(-2.6, 1.6, -0.6)), 'OLHA ELE', 0.05, { side: 1, sz: 0.48 }); thought(x, s, 1, h.clone().add(V(2.4, 2.2, -0.8)), 'QUE CHAPÉU', 0.45, { side: -1, sz: 0.48 }); thought(x, s, 2, h.clone().add(V(0.2, 3.4, -0.4)), 'BOCEJOU!', 0.85, { side: -1, sz: 0.46 });
    N.head.rotation.y += 0.5 * Math.sin(x.L * 3.0 - 0.5); face(N, { eyes: 'wide', mouth: 'wavy', sweat: 0.6 }, T_); shot(x, HIMP().add(V(0, 0.8, 0)), V(0.15, 0.25, -1), 11.5, 48, { push: 0.12, orb: 0.04 }); needH(x, N); x.noBg = true; return s; });
  // 36.83 "Ele dormiu na aula de novo." — he's asleep on his desk, Zzz; the balloon: DORMIU NA AULA DE NOVO
  const sleepDesk = (c, w = 1) => { c.torso.rotation.x += 0.95 * w; c.head.rotation.x += 0.3 * w; c.head.rotation.z += 0.25 * w; c.root.updateMatrixWorld(true); const d = deskTop(1, 1); handTo(c, 'R', d.clone().add(V(0.55, 0.35, -0.2)), w, { out: 1.2 }); handTo(c, 'L', d.clone().add(V(-0.55, 0.35, -0.2)), w, { out: 1.2 }); };
  at(36.83, 'dormiu', x => { const s = CLS(x, x.t, { liaOff: true }); const T_ = x.t; N.torso.rotation.x += 0.18 + 0.03 * Math.sin(T_ * 2); N.head.rotation.x += 0.12; N.head.rotation.z += 0.36; N.root.updateMatrixWorld(true); { const d = deskTop(1, 1); handTo(N, 'R', d.clone().add(V(0.7, 0.35, 0.1)), 1, { out: 1.2 }); handTo(N, 'L', d.clone().add(V(-0.7, 0.35, 0.1)), 1, { out: 1.2 }); } face(N, { eyes: 'closed', mouth: 'smallo' }, T_); Zzz(x, s, headP(N, 0.8).add(V(0.6, 0, 0)), 1);
    thought(x, s, 1, headP(N, 2.8).add(V(-1.3, 0, -0.3)), 'DORMIU NA AULA DE NOVO', 0.15, { side: -1, sz: 0.6 }); put(x, s, PROF, 5.0, -9.4, -0.3); alive(PROF, T_); face(PROF, { eyes: 'angry', mouth: 'flat' }, T_); pose15(PROF, 'crossArms', 1, T_); PROF.noFrame = true;
    shot(x, HIMP().add(V(0, 0.9, 0)), V(-0.35, 0.12, -1), 9.0, 46, { push: 0.12, orb: -0.04 }); needH(x, N); x.noBg = true; return s; });
  // yard bench lunch: he eats a sandwich, mouth wide open
  const YB = V(-23.85, 0, 3);
  const lunch = (x, T_, chew = 1) => { const s = PAT; put(x, s, N, YB.x, YB.z, Math.PI / 2); sit15(N, SC.seat, 1); N.allowObst = new Set(['banco']); lap(N, 1); alive(N, T_); const sw = P.sandwich; s.add(sw); const mp = mouthP(N).add(V(0.75, -0.45, 0.1)); sw.position.copy(mp); sw.rotation.set(0, 0, 0.5 + 0.2 * Math.sin(T_ * 7) * chew); handTo(N, 'R', mp.clone().add(V(0.05, -0.15, -0.25)), 1, { out: 0.8 }); handTo(N, 'L', mp.clone().add(V(0.05, -0.15, 0.3)), 1, { out: 0.8 }); x.blobs.push({ obj: sw, center: () => sw.localToWorld(V(0, 0.2, 0)), r: 0.35, allow: new Set(['narrador']) }); return s; };
  // 38.71 "Por que ele come de boca aberta?" — chomping away, mouth wide; the balloon asks
  at(38.71, 'boca', x => { const s = lunch(x, x.t); const T_ = x.t; const ch = Math.abs(Math.sin(T_ * 7)); face(N, { eyes: 'happy', mouth: ch > 0.5 ? 'laugh' : 'grin' }, T_); N.head.rotation.x += 0.06 * ch; thought(x, s, 2, headP(N, 2.0).add(V(0, 0, 0.9)), 'POR QUE ELE COME DE BOCA ABERTA?', 0.2, { side: -1, sz: 0.62 });
    faceShot(x, N, 9.6, 0.35, 0.05, 46, { push: 0.12, orb: -0.05, dy: 0.4 }); needH(x, N); return s; });
  // 40.35 "Mesmo assim, que fofo." — he freezes mid-bite, eyes to the side, red; hearts burst out of the balloon
  at(40.35, 'fofo', x => { const s = lunch(x, x.t, 0); const T_ = x.t; const r = sm(seg(x.L, 1.0, 1.4)); face(N, { eyes: r > 0.3 ? 'happy' : 'wide', mouth: r > 0.3 ? 'wavy' : 'smallo', blush: r, look: [0.5, 0.2] }, T_); thought(x, s, 3, headP(N, 2.0).add(V(0, 0, -1.0)), 'MESMO ASSIM... QUE FOFO', 0.05, { side: 1, heart: true, sz: 0.58 });
    hearts(x, s, headP(N, 0.5), r, 1.2); faceShot(x, N, 8.4, 0.3, 0.06, 44, { push: 0.16, orb: -0.05, dy: 0.2, punch: 1.17, pk: 0.12 }); needH(x, N); return s; });
  // 42.27 "Na terça," — chalkboard: TERÇA
  at(42.27, 'terca', x => dayShot(x, 'TERÇA', { side: -1 }));
  // 43.16 "ela sabia o meu lanche favorito," — on his desk: a slice of pizza; the balloon names it
  at(43.16, 'lanche', x => { const s = CLS(x, x.t, { liaOff: true, kids: false }); const T_ = x.t; const k = sm(seg(x.L, 0.5, 0.9)); face(N, k > 0.5 ? { eyes: 'happy', mouth: 'tongue' } : { eyes: 'normal', mouth: 'smile' }, T_); N.head.rotation.z += 0.1 * Math.sin(T_ * 5) * k; pose15(N, 'chest', gestW(x.L, 0.45, 9) * 0.8, T_);
    thought(x, s, 1, headP(N, 2.4).add(V(0.4, 0, 0.3)), 'PIZZA DE CALABRESA', 0.1, { side: -1, heart: true, sz: 0.56 }); faceShot(x, N, 8.4, 0.25, 0.06, 46, { push: 0.15, orb: -0.05, dy: 0.4 }); needH(x, N); x.noBg = true; return s; });
  // 44.83 "o meu jogo favorito" — he plays his handheld; the balloon: BLOCO MANIA
  at(44.83, 'jogo', x => { const s = CLS(x, x.t, { liaOff: true, kids: false }); const T_ = x.t; N.root.updateMatrixWorld(true); const gp = N.torso.localToWorld(V(0, 1.55, 1.25)); const gm = P.game; s.add(gm); gm.position.copy(gp); gm.rotation.set(-0.5, Math.PI, 0); gm.scale.setScalar(1.3);
    handTo(N, 'R', gp.clone().add(V(0.75, -0.1, 0)), 1, { out: 0.8 }); handTo(N, 'L', gp.clone().add(V(-0.75, -0.1, 0)), 1, { out: 0.8 }); N.head.rotation.x += 0.3; face(N, { eyes: 'happy', mouth: 'grin' }, T_); x.blobs.push({ obj: gm, center: () => gm.getWorldPosition(V(0, 0, 0)), r: 0.35, allow: new Set(['narrador']) });
    thought(x, s, 1, headP(N, 2.6).add(V(0.4, 0, 0)), 'BLOCO MANIA', 0.1, { side: -1, heart: true, sz: 0.56 }); faceShot(x, N, 7.4, 0.3, 0.12, 46, { push: 0.14, orb: -0.05, dy: 0.0 }); needH(x, N); x.noBg = true; return s; });
  // 45.99 "e o nome do meu cachorro." — his dog in the yard wagging; the balloon: PIPOCA <3
  at(45.99, 'cachorro', x => { const s = PAT; const T_ = x.t; const D = dogAt(x, s, V(-6, 0, 10), 0.4, { tail: Math.sin(T_ * 14), pitch: 0.1 * Math.sin(T_ * 3), jaw: 0.4 + 0.4 * Math.sin(T_ * 6) }); D.root.updateMatrixWorld(true); const hd = D.head.getWorldPosition(V(0, 0, 0));
    thought(x, s, 0, hd.clone().add(V(0, 3.0, 0)), 'PIPOCA', 0.2, { side: 1, heart: true, sz: 0.55 }); camPath(x, hd.clone().add(V(2.0, 1.0, 6.6)), hd.clone().add(V(1.2, 0.8, 4.8)), hd.clone().add(V(0, 0.1, 0)), hd.clone().add(V(0, 0.5, 0)), 50); need(x, () => hd, 'cachorro', { noOcc: true }); return s; });
  // 47.63 "Era alguém que me conhecia de perto." — he narrows his eyes, hand on chin, looking around the classroom
  at(47.63, 'perto', x => { const s = CLS(x, x.t, { liaOff: true }); const T_ = x.t; const g = gestW(x.L, 0.1, 9); pose15(N, 'crossArms', g, T_); face(N, { eyes: 'smug', mouth: 'flat', browW: 0.8 }, T_); N.head.rotation.y += 0.55 * Math.sin(x.L * 2.2 - 0.6);
    faceShot(x, N, 8.6, -0.25, 0.04, 44, { push: 0.16, orb: 0.06, dy: -0.3 }); needH(x, N); x.noBg = true; return s; });
  // 49.65 "Na quarta," — chalkboard: QUARTA
  at(49.65, 'quarta', x => dayShot(x, 'QUARTA', { side: 1 }));
  // the suspects list on his desk (insert from above)
  const listShot = (x, strikes, k, o = {}) => { const s = CLS(x, x.t, { lia: false, kids: false }); N.noFrame = true; N.noQA = true; const d = deskTop(1, 1, 0.1, 0.25); const L = P.list; s.add(L); L.position.copy(d).add(V(0, 0.02, 0)); L.rotation.set(0, Math.PI + 0.12, 0); L.scale.setScalar(1.1); L.set(strikes, k);
    const pc = P.pencil; s.add(pc); const ln = Math.min(2, Math.floor(k * 3)); pc.position.copy(d).add(V(-0.3 + 0.5 * Math.sin(x.t * 9) * 0.3, 0.55, -0.2 + 0.4 * ln * 0.45)); pc.rotation.set(-0.6, 0, 0.4); pc.visible = !o.noPencil;
    camPath(x, d.clone().add(V(0.3, 5.8, -2.0)), d.clone().add(V(0.1, 4.6, -1.3)), d.clone(), d.clone(), 44, { punch: o.punch, pk: 0.12 }); needV(x, d, 'lista'); x.noBg = true; return s; };
  // 50.44 "eu fiz uma lista de suspeitas." — he writes the list
  at(50.44, 'lista', x => listShot(x, 0, sm(seg(x.L, 0.1, 1.4))));
  // corridor: the popular girl leaning on the lockers, he walks past
  const PG = V(-4.8, 0, -2); const corrDay = () => CORR.userData.day.set('QUARTA', 'QUARTA', 1, '#3ab04a', '#3ab04a');
  at(52.25, 'passei', x => { const s = CORR; corrDay(); const T_ = x.t; put(x, s, POPG, PG.x, PG.z, 0.9); alive(POPG, T_); pose15(POPG, 'hips', 1, T_); face(POPG, { eyes: 'smug', mouth: 'smirk' }, T_); POPG.head.rotation.z += 0.12; put(x, s, N, -0.8, -9, 0); walkPath(N, x.L, 0, x.d + 0.3, [-0.6, -9], [-0.6, -2.4]); alive(N, T_); face(N, { eyes: 'normal', mouth: 'flat' }, T_); lookTo(N, headP(POPG), 0.5 * sm(seg(x.L, 0.8, 1.4)));
    camPath(x, V(1.6, 5.0, 8.5), V(1.4, 5.0, 6.8), V(-2.7, 4.6, -3.5), V(-2.5, 4.6, -2.4), 52); needH(x, N); needH(x, POPG); x.noBg = true; return s; });
  // 54.77 "a voz pensou." — he stops beside her; the rings slide into his head
  at(54.77, 'pensou', x => { const s = CORR; corrDay(); const T_ = x.t; put(x, s, POPG, PG.x, PG.z, 0.9); alive(POPG, T_); POPG.noFrame = true; pose15(POPG, 'hips', 1, T_); face(POPG, { eyes: 'smug', mouth: 'smirk' }, T_); put(x, s, N, -0.6, -2.4, -0.35); alive(N, T_); voiceIn(x, s, N, sm(seg(x.L, 0, 0.3)), { dir: V(1, 0.4, 0.3), dist: 1.7 }); face(N, { eyes: 'wide', mouth: 'smallo', look: [0.5, 0] }, T_); startle(N, x.L, 0.15, 0.4);
    faceShot(x, N, 7.6, 0.15, 0.06, 46, { push: 0.15, dy: -0.4 }); needH(x, N); x.noBg = true; return s; });
  // 55.73 "Nossa, ela de novo." — the balloon, jealous: NOSSA, ELA DE NOVO ; she flips her ponytail
  at(55.73, 'denovo', x => { const s = CORR; corrDay(); const T_ = x.t; put(x, s, POPG, PG.x, PG.z, 0.9); alive(POPG, T_); pose15(POPG, 'hips', 1, T_); face(POPG, { eyes: 'closed', mouth: 'smirk' }, T_); POPG.head.rotation.y += 0.3 * Math.sin(T_ * 5) * sm(seg(x.L, 0.3, 0.6)); put(x, s, N, -0.6, -2.4, -0.35); alive(N, T_); face(N, { eyes: 'tired', mouth: 'flat', look: [0.6, 0] }, T_, 2);
    thought(x, s, 2, headP(N, 2.6).add(V(0.6, 0, 0.6)), 'NOSSA, ELA DE NOVO', 0.03, { side: -1, sz: 0.64 }); shot(x, headP(N, -0.6).lerp(headP(POPG, -0.6), 0.45), V(0.6, 0.08, 1), 13.5, 46, { push: 0.12, orb: 0.04 }); needH(x, N); needH(x, POPG); x.noBg = true; return s; });
  // 57.31 "Não era ela." — the list: item 1 struck out in red
  at(57.31, 'naoera', x => listShot(x, seg(x.L, 0.15, 0.5) > 0.5 ? 1 : 0, 1, { noPencil: false, punch: 0.3 }));
  // 58.39 "A menina nova?" — the new girl walks down the corridor toward us, waving shyly; "?" over her
  at(58.39, 'nova', x => { const s = CORR; corrDay(); const T_ = x.t; put(x, s, NOVA, 0.8, -9, 0); walkPath(NOVA, x.L, 0, x.d + 0.2, [0.8, -9], [0.8, -5.4]); alive(NOVA, T_); pose15(NOVA, 'wave', gestW(x.L, 0.4, 9), T_); face(NOVA, { eyes: 'happy', mouth: 'smile', blush: 0.3 }, T_); qq(x, s, NOVA, 0.15, 1.3);
    camPath(x, V(-0.4, 5.2, 4.8), V(0.0, 5.0, 4.0), headP(NOVA, -0.8), headP(NOVA, -0.6), 48); needH(x, NOVA); x.noBg = true; return s; });
  // 59.58 "Nada." — next to her: his balloon stays EMPTY "..."; he shrugs
  at(59.58, 'nada', x => { const s = CORR; corrDay(); const T_ = x.t; put(x, s, NOVA, 2.0, -4.0, -0.4); alive(NOVA, T_); face(NOVA, { eyes: 'normal', mouth: 'smile' }, T_); put(x, s, N, -2.6, -4.4, 0.4); alive(N, T_); pose15(N, 'shrug', gestW(x.L, 0.1, 9), T_); face(N, { eyes: 'tired', mouth: 'flat' }, T_); thought(x, s, 0, headP(N, 2.2).add(V(-0.3, 0, 0.3)), '...', 0.05, { side: 1, sz: 0.5 });
    shot(x, headP(N, -0.6).lerp(headP(NOVA, -0.6), 0.5), V(0, 0.08, 1), 12.6, 46, { push: 0.14 }); needH(x, N); needH(x, NOVA); x.noBg = true; return s; });
  // ======================= PART 3 (60.3 – 90.2 s) =======================
  const LIAP = () => headP(LIA, -0.3);
  const liaBook = (x, s) => { const b = P.book; s.add(b); const d = deskTop(2, 1, 0.1, 0.25); b.position.copy(d).add(V(0, 0.16, 0)); b.rotation.set(-Math.PI / 2, 0, Math.PI - 0.25); return b; };
  // 60.32 "Na quinta," — chalkboard: QUINTA
  at(60.32, 'quinta', x => dayShot(x, 'QUINTA', { side: -1 }));
  // 61.06 "eu percebi uma coisa estranha." — at his desk: "?" pops, he squints and tilts his head
  at(61.06, 'estranha', x => { const s = CLS(x, x.t, { liaOff: true }); const T_ = x.t; face(N, { eyes: 'smug', mouth: 'flat', browW: 0.6 }, T_); N.head.rotation.z += 0.18 * sm(seg(x.L, 0.2, 0.6)); qq(x, s, N, 0.3, 1.4);
    shot(x, HIMP(), V(0.35, 0.12, -1), 9.0, 46, { push: 0.14, orb: 0.06 }); needH(x, N); x.noBg = true; return s; });
  // 62.69 "Toda vez que eu sentava perto da Lia," — he arrives and sits down at his desk; Lia right behind him, reading
  at(62.69, 'sentava', x => { const s = AULA; const T_ = x.t; const st = seatOf(1, 1); sitClass(x, LIA, 2, 1); alive(LIA, T_, 1, 3); LIA.head.rotation.x += 0.3; face(LIA, { eyes: 'normal', mouth: 'flat' }, T_, 3); liaBook(x, s);
    const w = sm(seg(x.L, 0.75, 1.25)); put(x, s, N, st.x + 2.0, st.z, 0); if (x.L < 0.8) { walkPath(N, x.L, 0, 0.8, [st.x + 2.6, st.z + 0.2], [st.x, st.z]); } else { N.root.position.set(st.x, 0, st.z); N.root.rotation.y = mix(-Math.PI / 2 - 0.4, Math.PI, sm(seg(x.L, 0.8, 1.05))); if (x.L > 1.0) { N.root.rotation.y = Math.PI; sit15(N, SC.seat, w); lap(N, w); } }
    N.allowObst = new Set(['cadeira', 'carteira']); alive(N, T_); face(N, { eyes: 'normal', mouth: 'smile' }, T_); lookTo(LIA, headP(N), 0.35 * sm(seg(x.L, 1.2, 1.7)));
    camPath(x, V(1.4, 5.4, 0.6), V(1.0, 5.2, 2.0), V(-2.0, 4.0, 10.5), V(-2.2, 4.0, 10.8), 48); needH(x, N); needH(x, LIA); x.noBg = true; return s; });
  // 64.67 "a menina quieta da carteira de trás," — close on Lia: head down over her book, she glances up shyly
  at(64.67, 'quieta', x => { const s = CLS(x, x.t, { liaDown: 0.35 - 0.3 * sm(seg(x.L, 0.9, 1.3)) }); const T_ = x.t; liaBook(x, s); N.noFrame = true; face(LIA, { eyes: 'normal', mouth: 'flat', blush: 0.25, look: [0, x.L > 1 ? 0.3 : -0.4] }, T_, 3);
    camPath(x, V(0.4, 6.2, 8.0), V(0.2, 6.0, 9.0), LIAP().add(V(0, -0.3, 0)), LIAP(), 40); needH(x, LIA); x.noBg = true; return s; });
  // 66.57 "a voz sumia." — the pink rings around his head shrink and fade; a MUTED icon pops
  at(66.57, 'sumia', x => { const s = CLS(x, x.t, { liaOff: true }); const T_ = x.t; const k = 1 - sm(seg(x.L, 0.2, 0.75)); voiceIn(x, s, N, k, { dir: V(0.6, 0.4, 1), dist: 1.6, sc: 0.3 + 0.6 * k }); bubble(x, s, FX.mute, headP(N, 1.3), 0.7, 1.2); face(N, { eyes: 'wide', mouth: 'smallo', look: [0.4, 0.3] }, T_);
    faceShot(x, N, 7.4, 0.2, 0.06, 44, { push: 0.14, orb: -0.05, dy: 0.1 }); needH(x, N); x.noBg = true; return s; });
  // 67.73 "Silêncio total." — the classroom clock ticking in a cold, silent room; slow push
  at(67.73, 'silencio', x => { const s = CLS(x, x.t, { liaOff: true }); N.noFrame = true; const ck = AULA.userData.clock; const c = V(9, 8.9, -11.55); if (ck && ck.set) ck.set(9, 12 + Math.floor(x.L * 2)); cool(1.0); grade.sat.value = 1.1;
    camPath(x, c.clone().add(V(-1.4, -1.6, 9.0)), c.clone().add(V(-0.6, -0.8, 6.2)), c.clone(), c.clone(), 40); needV(x, c, 'relogio'); x.noBg = true; return s; });
  // 69.05 "E a Lia nunca fala com ninguém." — the room chatting in pairs; Lia alone at the back, looking down
  at(69.05, 'ninguem2', x => { const s = AULA; const T_ = x.t; sitClass(x, LIA, 2, 1); alive(LIA, T_, 1, 3); LIA.head.rotation.x += 0.3; face(LIA, { eyes: 'sad', mouth: 'flat' }, T_, 3); liaBook(x, s);
    for (const [c, r, c_, lk, i] of [[K1, 1, 0, 1, 0], [K2, 1, 2, -1, 1], [K3, 2, 2, -1, 2], [POPG, 2, 3, 1, 3], [K4, 0, 0, 1, 4], [NOVA, 0, 3, -1, 5]]) { sitClass(x, c, r, c_); alive(c, T_, 1, i); c.head.rotation.y += lk * 0.7; talk(c, T_ + i, (i % 2) ? 1 : 0.6); face(c, { eyes: 'happy', mouth: 'smile' }, T_, i); c.noFrame = true; if (i === 0 || i === 3) pose15(c, 'laugh', 0.5, T_); }
    camPath(x, V(0.4, 6.8, 3.2), V(0.3, 6.4, 4.6), V(-2.1, 3.8, 13.0), V(-2.2, 3.9, 13.4), 44); needH(x, LIA); x.noBg = true; return s; });
  // 71.07 "Na sexta," — chalkboard: SEXTA
  at(71.07, 'sexta', x => dayShot(x, 'SEXTA', { side: 1 }));
  // the pencil: on his desk -> rolls off the right edge -> falls into the aisle and bounces. k = 0..1 from the push
  const pencilFall = (x, s, k) => { const pc = P.pencil; s.add(pc); const d = deskTop(1, 1); const top = d.y + 0.08; const roll = seg(k, 0, 0.3), fall = seg(k, 0.3, 0.7), b = seg(k, 0.7, 1); let px = d.x + 0.4 + 1.0 * roll, py = top, rz = Math.PI / 2;
    if (k > 0.3) { px = d.x + 1.4 + 0.9 * fall; py = top - (top - 0.08) * fall * fall; rz = Math.PI / 2 + 2.6 * fall; } if (k > 0.7) { px = d.x + 2.3 + 0.4 * b; py = 0.08 + 0.35 * Math.sin(b * Math.PI) * (1 - b); rz = Math.PI / 2 + 2.6 + 0.6 * b; }
    pc.position.set(px, py, d.z + 0.3); pc.rotation.set(0, 0.2, rz + (k > 0.3 ? 0 : -roll * 6)); return pc; };
  // 71.97 "eu deixei o lápis cair." — close: his hand bumps the pencil, it rolls off the desk and falls into the aisle
  at(71.97, 'lapis', x => { const s = CLS(x, x.t, { lia: false, kids: false }); const T_ = x.t; face(N, { eyes: 'normal', mouth: 'flat' }, T_); const k = seg(x.L, 0.25, 1.2); const pc = pencilFall(x, s, k); const d = deskTop(1, 1); N.noFrame = true;
    camPath(x, V(0.2, 3.6, 3.6), V(0.1, 3.2, 4.1), d.clone().add(V(1.2, -0.4, 0)), d.clone().add(V(1.9, -1.4, 0.2)), 50); needP(x, pc, 'lapis'); x.noBg = true; return s; });
  // 73.29 "E antes de eu perceber," — he starts to lean down for it, eyes on the floor
  at(73.29, 'antes', x => { const s = CLS(x, x.t, { liaOff: true, kids: false }); const T_ = x.t; pencilFall(x, s, 1); const w = sm(seg(x.L, 0.1, 0.9)); N.torso.rotation.z -= 0.25 * w; N.torso.rotation.x += 0.15 * w; N.head.rotation.x += 0.35 * w; N.head.rotation.y -= 0.3 * w; face(N, { eyes: 'normal', mouth: 'flat', look: [0.4, -0.6] }, T_);
    faceShot(x, N, 7.6, -0.6, 0.0, 46, { push: 0.12, dy: -0.6 }); needH(x, N); x.noBg = true; return s; });
  // 74.49 "a voz pensou." — frozen mid-lean: the rings slide in, his eyes snap wide
  at(74.49, 'pensou2', x => { const s = CLS(x, x.t, { liaOff: true, kids: false }); const T_ = x.t; pencilFall(x, s, 1); N.torso.rotation.z -= 0.25; N.torso.rotation.x += 0.15; N.head.rotation.x += 0.2; N.head.rotation.y -= 0.3; voiceIn(x, s, N, sm(seg(x.L, 0, 0.3)), { dir: V(0.2, 0.5, 1), dist: 1.7 }); face(N, { eyes: 'shock', mouth: 'o' }, T_);
    faceShot(x, N, 6.6, -0.4, 0.05, 44, { push: 0.2, dy: -0.3, punch: 0.12, pk: 0.12 }); needH(x, N); x.noBg = true; return s; });
  // 75.53 "Caiu de novo." — the balloon over the pencil on the floor: CAIU DE NOVO <3
  at(75.53, 'caiu', x => { const s = CLS(x, x.t, { liaOff: true, kids: false }); const T_ = x.t; const pc = pencilFall(x, s, 1); N.torso.rotation.z -= 0.25; N.head.rotation.x += 0.2; N.head.rotation.y -= 0.3; face(N, { eyes: 'wide', mouth: 'smallo' }, T_); N.noFrame = true;
    thought(x, s, 2, pc.position.clone().add(V(0.9, 2.5, 0.3)), 'CAIU DE NOVO', 0.03, { side: -1, heart: true, sz: 0.48 }); const p = pc.position.clone(); camPath(x, V(0.6, 4.8, 1.4), V(0.5, 4.5, 2.2), p.clone().add(V(0, 1.0, 0)), p.clone().add(V(0, 1.3, 0)), 54); needP(x, pc, 'lapis'); x.noBg = true; return s; });
  // HIM turning around in his chair toward Lia (torso + head; the seat stays)
  const turnBack = (w) => { N.torso.rotation.y += 1.3 * w; N.head.rotation.y += 1.0 * w; N.head.rotation.x -= 0.05 * w; };
  // Lia holds his pencil out over her desk with her right hand
  const liaHold = (x, s, k = 1) => { LIA.root.updateMatrixWorld(true); const tgt = LIA.torso.localToWorld(V(-0.35, 1.35, 1.45)); handTo(LIA, 'R', tgt, k, { out: 0.5 }); const pc = P.pencil2; s.add(pc); carry(pc, LIA, 'R', V(0, 0.05, 0)); pc.rotation.set(Math.PI / 2, 0, 0.3); pc.visible = k > 0.85; x.blobs.push({ obj: pc, center: () => pc.getWorldPosition(V(0, 0, 0)), r: 0.12, hold: { lia: 'R' } }); return pc; };
  // 76.75 "Eu virei pra trás." — he turns around in his chair toward us (we are by Lia's desk)
  at(76.75, 'virei', x => { const s = CLS(x, x.t, { liaOff: true, kids: false }); const T_ = x.t; const w = springE(seg(x.L, 0.05, 0.55)); turnBack(w); face(N, { eyes: 'wide', mouth: 'smallo' }, T_);
    camPath(x, V(-4.6, 5.8, 11.6), V(-4.4, 5.6, 11.0), HIMP(), HIMP(), 46); needH(x, N); x.noBg = true; return s; });
  // 77.93 "A Lia estava segurando o meu lápis." — over his shoulder: Lia holding his pencil out, eyes down, shy
  at(77.93, 'segurando', x => { const s = CLS(x, x.t, { liaDown: 0.15, kids: false }); const T_ = x.t; turnBack(1); N.noFrame = true; const pc = liaHold(x, s, sm(seg(x.L, 0.0, 0.4))); face(LIA, { eyes: 'normal', mouth: 'wavy', blush: 0.5 + 0.3 * sm(seg(x.L, 1.2, 2.2)), look: [0.2, -0.4] }, T_, 3);
    camPath(x, V(0.6, 5.6, 6.4), V(0.4, 5.4, 7.6), LIAP().lerp(pc.position, 0.35), LIAP().lerp(pc.position, 0.3), 44); needH(x, LIA); needP(x, pc, 'lapis'); x.noBg = true; return s; });
  // 80.65 "Vermelha." — extreme close: she goes completely red
  at(80.65, 'vermelha', x => { const s = CLS(x, x.t, { liaDown: 0.12, kids: false }); const T_ = x.t; turnBack(1); N.noFrame = true; liaHold(x, s, 1); face(LIA, { eyes: 'squeeze', mouth: 'wavy', blush: 1, sweat: 0.6 }, T_, 3); tint(1.12, 0.92, 0.92);
    camPath(x, LIAP().add(V(1.1, 1.0, -3.6)), LIAP().add(V(0.8, 0.8, -2.8)), LIAP().add(V(0, 0.1, 0)), LIAP().add(V(0, 0.1, 0)), 40); needH(x, LIA); x.noBg = true; return s; });
  // 81.13 "Aí, eu entendi tudo." — his face: a golden spark of understanding; eyes widen, then a slow smile
  at(81.13, 'entendi', x => { const s = CLS(x, x.t, { liaOff: true, kids: false }); const T_ = x.t; turnBack(1); const k = sm(seg(x.L, 0.75, 1.1)); face(N, k > 0.4 ? { eyes: 'happy', mouth: 'grin' } : { eyes: 'shock', mouth: 'o' }, T_); glowAt(x, s, headP(N, 0.9), sm(seg(x.L, 0.7, 0.9)) * (1 - sm(seg(x.L, 1.3, 1.8))), 3.0, '#ffd860');
    sparks(x, s, headP(N, 0.4), { r: 1.6, col: '#ffe08a', amt: sm(seg(x.L, 0.75, 1.0)) }); flash(x, 0.8, 0.12, 0.25); camPath(x, V(-4.6, 5.8, 11.6), V(-4.4, 5.6, 10.8), HIMP(), HIMP(), 44, { punch: 0.8, pk: 0.14 }); needH(x, N); x.noBg = true; return s; });
  // 83.05 "A voz sumia perto dela," — from the side: the pink rings around him fade the closer to her
  at(83.05, 'pertodela', x => { const s = CLS(x, x.t, { liaDown: 0.25, kids: false }); const T_ = x.t; face(N, { eyes: 'normal', mouth: 'smile' }, T_); face(LIA, { eyes: 'normal', mouth: 'flat', blush: 0.4 }, T_, 3); liaBook(x, s);
    const k = 1 - sm(seg(x.L, 0.3, 1.2)); voiceIn(x, s, N, k, { dir: V(0, 0.4, 1), dist: 1.6 }); camPath(x, V(0.5, 5.8, 2.0), V(0.4, 5.6, 2.9), V(-2.4, 4.1, 9.6), V(-2.4, 4.1, 9.6), 52); needH(x, N); needH(x, LIA); x.noBg = true; return s; });
  // 84.67 "porque, do meu lado," — he turns to her, she is right there
  at(84.67, 'meulado', x => { const s = CLS(x, x.t, { liaDown: 0.1, kids: false }); const T_ = x.t; turnBack(sm(seg(x.L, 0, 0.4))); face(N, { eyes: 'happy', mouth: 'smile' }, T_); face(LIA, { eyes: 'wide', mouth: 'wavy', blush: 0.7, look: [0.3, 0] }, T_, 3); liaBook(x, s);
    camPath(x, V(-4.6, 6.6, 17.4), V(-4.2, 6.3, 16.4), HIMP().add(V(0, 0.2, 0)), HIMP().add(V(0, 0.3, 0)), 46); needH(x, N); LIA.noFrame = true; x.noBg = true; return s; });
  // 85.96 "a Lia ficava tão nervosa" — Lia trembling, sweat, eyes squeezed, red
  at(85.96, 'nervosa', x => { const s = CLS(x, x.t, { liaDown: 0.05, kids: false }); const T_ = x.t; turnBack(1); N.noFrame = true; face(LIA, { eyes: 'squeeze', mouth: 'grimace', blush: 0.9, sweat: 1 }, T_, 3); LIA.torso.rotation.z += 0.04 * Math.sin(T_ * 40); LIA.head.rotation.z += 0.05 * Math.sin(T_ * 37); liaBook(x, s);
    camPath(x, LIAP().add(V(2.0, 0.6, -5.0)), LIAP().add(V(1.4, 0.4, -4.0)), LIAP(), LIAP(), 42); needH(x, LIA); x.noBg = true; return s; });
  // 87.47 "que não conseguia pensar em nada." — her balloon pops up completely EMPTY; she's frozen, dot eyes
  at(87.47, 'nada2', x => { const s = CLS(x, x.t, { liaDown: 0.0, kids: false }); const T_ = x.t; turnBack(1); N.noFrame = true; face(LIA, { eyes: 'dot', mouth: 'flat', blush: 0.9 }, T_, 3); liaBook(x, s); thought(x, s, 0, headP(LIA, 2.4).add(V(0.3, 0, 0)), ' ', 0.2, { side: -1, sz: 0.62 });
    camPath(x, LIAP().add(V(1.6, 1.4, -6.6)), LIAP().add(V(1.2, 1.4, -5.6)), LIAP().add(V(0, 0.6, 0)), LIAP().add(V(0, 0.7, 0)), 50); needH(x, LIA); x.noBg = true; return s; });
  // 89.37 "Nadinha." — the empty balloon shrinks into a tiny puff and pops
  at(89.37, 'nadinha', x => { const s = CLS(x, x.t, { liaDown: 0.0, kids: false }); const T_ = x.t; turnBack(1); N.noFrame = true; face(LIA, { eyes: 'dot', mouth: 'flat', blush: 0.9 }, T_, 3); liaBook(x, s); const k = 1 - sm(seg(x.L, 0.1, 0.55)); const g = thought(x, s, 0, headP(LIA, 2.4).add(V(0.3, 0, 0)), ' ', -1, { side: -1, sz: 0.62 * Math.max(0.05, k) });
    if (k < 0.08) g.visible = false; puff(x, s, headP(LIA, 2.4), seg(x.L, 0.5, 0.8), 0.5, { col: '#ffb2d6' }); camPath(x, LIAP().add(V(1.2, 1.2, -5.6)), LIAP().add(V(1.0, 1.1, -5.0)), LIAP().add(V(0, 1.0, 0)), LIAP().add(V(0, 0.9, 0)), 46); needH(x, LIA); x.noBg = true; return s; });
  // ======================= PART 4 (90.2 – 113.6 s) =======================
  // 90.17 "Então, eu fechei os olhos e pensei." — he turns front, shuts his eyes tight, fists clenched, concentrating
  at(90.17, 'fechei', x => { const s = CLS(x, x.t, { liaOff: true, kids: false }); const T_ = x.t; const sq = sm(seg(x.L, 0.45, 0.75)); face(N, sq > 0.3 ? { eyes: 'squeeze', mouth: 'flat', browW: 0.8 } : { eyes: 'normal', mouth: 'flat' }, T_); pose15(N, 'fistUp', 0.6 * gestW(x.L, 1.3, 9), T_);
    faceShot(x, N, 7.8, 0.35, 0.06, 44, { push: 0.2, dy: -0.2 }); needH(x, N); x.noBg = true; return s; });
  // 92.35 "O mais forte que eu consegui." — blue power: glow + blue rings bursting out of his head, the camera shakes
  at(92.35, 'forte', x => { const s = CLS(x, x.t, { liaOff: true, kids: false }); const T_ = x.t; face(N, { eyes: 'squeeze', mouth: 'grimace', browW: 1, sweat: 0.5 }, T_); N.torso.rotation.z += 0.03 * Math.sin(T_ * 38); const k = sm(seg(x.L, 0.1, 0.5));
    glowAt(x, s, headP(N, 0.4), 0.8 * k, 4.2, '#6ab8ff'); sparks(x, s, headP(N, 0.2), { r: 2.2, col: '#9ad0ff', amt: k, up: 3.2, speed: 0.8 }); const g = P.voice2; s.add(g); g.position.copy(headP(N, 0.5)); g.lookAt(camera.position); g.set(T_, k, { col: '#4aa8ff', r: 3.4, speed: 1.1, travel: 0.4 });
    faceShot(x, N, 8.4, -0.15, 0.1, 46, { push: 0.25, orb: 0.06, dy: 0.2 }); shake(x, 0.035 * k); needH(x, N); x.noBg = true; return s; });
  // 93.95 "Eu também gosto de você." — the big BLUE balloon pops over him; blue rings flow back to Lia
  at(93.95, 'gosto', x => { const s = CLS(x, x.t, { liaDown: 0.05, kids: false }); const T_ = x.t; face(N, { eyes: 'closed', mouth: 'smile', blush: 0.5 }, T_); face(LIA, { eyes: 'normal', mouth: 'flat', blush: 0.6 }, T_, 3); liaBook(x, s);
    thought(x, s, 'B', headP(N, 2.2).add(V(0.4, 0, 1.2)), 'EU TAMBÉM GOSTO DE VOCÊ', 0.03, { side: -1, heart: true, sz: 0.74 }); voiceIn(x, s, LIA, sm(seg(x.L, 0.4, 0.8)), { blue: true, dir: V(0, 0.3, -1), dist: 1.8 });
    camPath(x, V(0.6, 6.0, 1.6), V(0.4, 5.8, 2.6), V(-2.4, 3.7, 9.6), V(-2.4, 3.8, 9.6), 57); needH(x, N); needH(x, LIA); x.noBg = true; return s; });
  // 95.77 "A Lia arregalou os olhos" — at "arregalou": her eyes go O.O, punch-in
  at(95.77, 'arregalou', x => { const s = CLS(x, x.t, { liaDown: 0.0, kids: false }); const T_ = x.t; N.noFrame = true; liaBook(x, s); const a = 0.5; face(LIA, x.L > a ? { eyes: 'shock', mouth: 'o', blush: 0.9 } : { eyes: 'normal', mouth: 'flat', blush: 0.6 }, T_, 3); startle(LIA, x.L, a, 0.4); voiceIn(x, s, LIA, 0.5 * (1 - sm(seg(x.L, 0.6, 1.2))), { blue: true, dir: V(0, 0.3, -1), dist: 1.8 });
    camPath(x, LIAP().add(V(1.9, 0.4, -5.6)), LIAP().add(V(1.6, 0.3, -4.6)), LIAP(), LIAP(), 42, { punch: a, pk: 0.22 }); needH(x, LIA); x.noBg = true; return s; });
  // 97.43 "e derrubou o estojo inteiro no chão." — her elbow knocks the pencil case: it tumbles off the desk, colored pencils everywhere
  at(97.43, 'estojo', x => { const s = CLS(x, x.t, { liaDown: 0.0, kids: false }); const T_ = x.t; N.noFrame = true; face(LIA, { eyes: 'shock', mouth: 'o', blush: 0.9 }, T_, 3); const c = P.case; s.add(c); const d = deskTop(2, 1, 1.15, -0.15); c.position.copy(d); c.set(seg(x.L, 0.25, 1.4), { fall: d.y }); LIA.root.updateMatrixWorld(true);
    camPath(x, LIAP().add(V(2.2, 0.2, -5.8)), LIAP().add(V(1.7, 0.0, -5.0)), LIAP().add(V(0.5, -0.8, 0)), LIAP().add(V(0.7, -1.2, 0)), 54); needH(x, LIA); x.noBg = true; return s; });
  // 99.74 "Ela escutou." — Lia's face: hearts pop around her, she smiles, completely red
  at(99.74, 'escutou', x => { const s = CLS(x, x.t, { liaDown: 0.0, kids: false }); const T_ = x.t; N.noFrame = true; const k = sm(seg(x.L, 0.2, 0.6)); face(LIA, { eyes: k > 0.4 ? 'happy' : 'wide', mouth: k > 0.4 ? 'smile' : 'smallo', blush: 1 }, T_, 3); hearts(x, s, headP(LIA, 0.5), k, 1.1); LIA.head.rotation.z += 0.15 * k;
    camPath(x, LIAP().add(V(1.4, 0.6, -5.2)), LIAP().add(V(1.0, 0.5, -4.4)), LIAP(), LIAP(), 42); needH(x, LIA); x.noBg = true; return s; });
  // 100.70 "Porque agora, eu também gostava dela." — two-shot: he turned to her, both blushing, hearts floating between them
  at(100.70, 'gostava', x => { const s = CLS(x, x.t, { liaDown: 0.0, kids: false }); const T_ = x.t; turnBack(0.45); face(N, { eyes: 'happy', mouth: 'smile', blush: 0.7, look: [-0.5, 0.2] }, T_); face(LIA, { eyes: 'happy', mouth: 'smile', blush: 0.9 }, T_, 3); hearts(x, s, headP(N, 0.4).lerp(headP(LIA, 0.4), 0.5), 1, 1.0); warm(1.0);
    camPath(x, V(-5.3, 6.2, 1.8), V(-5.0, 5.8, 3.0), V(-2.2, 4.1, 9.6), V(-2.2, 4.3, 9.6), 52); needH(x, N); needH(x, LIA); x.noBg = true; return s; });
  // 103.00 "A sala inteira olhou." — every classmate turns their head toward them, "!" pops
  at(103.0, 'olhou', x => { const s = AULA; const T_ = x.t; sitClass(x, N, 1, 1); sitClass(x, LIA, 2, 1); turnBack(1); alive(N, T_); alive(LIA, T_, 1, 3); face(N, { eyes: 'wide', mouth: 'smallo', blush: 0.6 }, T_); face(LIA, { eyes: 'wide', mouth: 'wavy', blush: 1 }, T_, 3); N.noFrame = LIA.noFrame = true;
    const w = springE(seg(x.L, 0.1, 0.5)); for (const [c, r, c_, lk, i] of [[K1, 1, 0, 1, 0], [K2, 1, 2, -1, 1], [K3, 2, 2, -1, 2], [POPG, 0, 2, -1, 3], [K4, 0, 0, 1, 4], [NOVA, 0, 3, -1, 5]]) { sitClass(x, c, r, c_); alive(c, T_, 1, i); c.head.rotation.y += lk * (r === 0 ? 1.0 : 0.95) * w; c.torso.rotation.y += lk * 0.35 * w; face(c, { eyes: 'wide', mouth: 'o' }, T_, i); c.noFrame = true; if (i < 3) ex(x, s, c, 0.3 + 0.08 * i, 1.0); }
    camPath(x, V(12.0, 7.2, 18.5), V(11.0, 6.8, 17.2), V(-1.0, 3.6, 6.0), V(-1.2, 3.6, 6.4), 52); needH(x, K2); x.noBg = true; return s; });
  // 104.71 "E a voz na minha cabeça não disse nada." — close on him: the pink balloon appears... empty "..."
  at(104.71, 'nada3', x => { const s = CLS(x, x.t, { liaOff: true, kids: false }); const T_ = x.t; turnBack(0.35); face(N, { eyes: 'normal', mouth: 'flat', blush: 0.5, look: [0.4, 0.2] }, T_); thought(x, s, 1, headP(N, 2.4).add(V(0.4, 0, 0.4)), '...', 0.4, { side: -1, sz: 0.6 });
    faceShot(x, N, 7.8, 0.3, 0.06, 44, { push: 0.14, orb: -0.05, dy: 0.2 }); needH(x, N); x.noBg = true; return s; });
  // 107.32 "Só riu." — Lia giggles; the balloon: HIHI <3
  at(107.32, 'riu', x => { const s = CLS(x, x.t, { liaDown: 0.0, kids: false }); const T_ = x.t; N.noFrame = true; face(LIA, { eyes: 'happy', mouth: 'laugh', blush: 1 }, T_, 3); LIA.head.rotation.x -= 0.1 * Math.abs(Math.sin(T_ * 10)); LIA.head.rotation.z += 0.12; thought(x, s, 3, headP(LIA, 2.2).add(V(0.4, 0, 0)), 'HIHI', 0.02, { side: -1, heart: true, sz: 0.5 });
    camPath(x, LIAP().add(V(1.4, 0.9, -5.8)), LIAP().add(V(1.1, 0.9, -5.0)), LIAP().add(V(0, 0.8, 0)), LIAP().add(V(0, 0.8, 0)), 46); needH(x, LIA); x.noBg = true; return s; });
  // 107.79 "Neste mundo," — the school gate: the two walk out together toward us, side by side
  at(107.79, 'mundo2', x => { const s = W_; const T_ = x.t; sunAt(SCH); wput(x, N, 49.5, 63.8, -Math.PI / 2); wput(x, LIA, 49.5, 68.2, -Math.PI / 2); walkPath(N, x.L, 0, x.d + 0.5, [46.6, 63.8], [43.0, 63.8]); walkPath(LIA, x.L, 0, x.d + 0.5, [46.6, 68.2], [43.0, 68.2]); alive(N, T_); alive(LIA, T_, 1, 3);
    face(N, { eyes: 'happy', mouth: 'smile', blush: 0.4 }, T_); face(LIA, { eyes: 'happy', mouth: 'smile', blush: 0.7 }, T_, 3); lookTo(N, headP(LIA), 0.4); lookTo(LIA, headP(N), 0.4);
    camPath(x, V(30.5, 3.6, 66.0), V(32.0, 6.0, 66.0), V(44.2, 4.6, 66.0), V(43.8, 5.6, 66.0), 46); needH(x, N); needH(x, LIA); return s; });
  // 108.99 "você escuta quem gosta de você." — the plaza: couples everywhere with pink balloons; the two walk by, a pink and a blue heart over them
  at(108.99, 'quem', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 2)); wput(x, N, 2.2, 7.2, Math.PI); wput(x, LIA, -2.2, 7.2, Math.PI); walkPath(N, x.L, 0, x.d + 0.5, [2.2, 7.2], [2.2, 3.8]); walkPath(LIA, x.L, 0, x.d + 0.5, [-2.2, 7.2], [-2.2, 3.8]); alive(N, T_); alive(LIA, T_, 1, 3);
    face(N, { eyes: 'happy', mouth: 'grin', blush: 0.4 }, T_); face(LIA, { eyes: 'happy', mouth: 'smile', blush: 0.7 }, T_, 3); for (const [c, px, pz, ry, i] of [[K1, -9.5, 2.0, 2.4, 0], [K2, -13.6, 0.6, 1.6, 1], [K3, 10.0, 2.6, -2.4, 2], [K4, 14.0, 1.0, -1.6, 3]]) { wput(x, c, px, pz, ry); alive(c, T_, 1, i); face(c, { eyes: 'happy', mouth: 'smile', blush: 0.6 }, T_, i); c.noFrame = true; }
    crowdThoughts(x, s, [headP(K1), headP(K2), headP(K3), headP(K4)], 0.05, { sz: 0.42, dy: 1.6 }); thought(x, s, 0, headP(LIA, 2.0).add(V(-0.6, 0, 0)), '<3', 0.25, { side: 1, sz: 0.45 }); thought(x, s, 'B', headP(N, 2.0).add(V(0.6, 0, 0)), '<3', 0.45, { side: -1, sz: 0.45 });
    shot(x, headP(N, -1.2).lerp(headP(LIA, -1.2), 0.5), V(0.1, 0.12, -1), 15.0, 48, { push: 0.12, orb: 0.04 }); needH(x, N); needH(x, LIA); return s; });
  // 111.03 "Hoje, alguém escutou a minha voz também." — by the tower: the two hearts float together; he waves at us (callback), she smiles red
  at(111.03, 'final', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 2)); wput(x, N, 2.3, 3.8, Math.PI + 0.15); wput(x, LIA, -2.3, 3.8, Math.PI - 0.15); alive(N, T_); alive(LIA, T_, 1, 3); pose15(N, 'wave', gestW(x.L, 0.6, 9), T_); face(N, { eyes: 'happy', mouth: 'grin', blush: 0.4 }, T_); face(LIA, { eyes: 'happy', mouth: 'smile', blush: 0.9 }, T_, 3); LIA.head.rotation.z -= 0.12;
    const k = sm(seg(x.L, 0.1, 1.4)); const mid = headP(N, 2.6).lerp(headP(LIA, 2.6), 0.5); thought(x, s, 0, headP(LIA, 2.2).lerp(mid, k).add(V(-0.3 * (1 - k), 0.4 * k, 0)), '<3', -1, { side: 1, sz: 0.42 }); thought(x, s, 'B', headP(N, 2.2).lerp(mid, k).add(V(0.3 * (1 - k), 0.4 * k + 0.05, -0.3)), '<3', -1, { side: -1, sz: 0.42 });
    hearts(x, s, mid, sm(seg(x.L, 1.3, 1.7)), 1.4); shot(x, headP(N, -1.0).lerp(headP(LIA, -1.0), 0.5), V(0, 0.1, -1), 15.0, 50, { push: 0.06, orb: -0.03 }); needH(x, N); needH(x, LIA); return s; });
  const DUR = 113.63; return { SHOTS: SHOTS_, DUR }; }
