// EP06 "Bicho na cidade" — shot list. Each shot illustrates its phrase literally; cut ~1 frame before the word (onset − 0.04).
// HIS model never changes. Camera ALWAYS alive (his rule after EP05): push-in ~12%/s + short orbit/drift, punch-in on key words.
// NO hand-on-head poses (his rule: they clip) — the phone is held in FRONT of the face, never at the ear.
import * as THREE from 'three';
import { walkPath, alive, gestW, eio, eo, sm, seg, mix, cl, startle, talk, sit15, reach, springE } from './act.js';
import { pose15, POSE15 } from './poses15.js';
import { SC } from './kit.js';
import { GRAN_X } from './sets.js';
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
export function makeShots(ctx) { const { C, S, P, FX, camera, grade, bloom } = ctx; const SH = []; let NI = 0; const at = (t, name, fn, o = {}) => SH.push({ t, name, fn, i: NI++, ...o });
  const N = C.N, AVO = C.AVO, PAD = C.PAD, PREF = C.PREF, MENT = C.MENT, K = C.kids, A = C.adults; const D = P.dog;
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
  // creatures in the QA (sphere blobs: body + head)
  const putDog = (x, s, d, px, pz, ry, sc, p = {}, o = {}) => { s.add(d); d.position.set(px, o.y || 0, pz); d.rotation.y = ry; d.scale.setScalar(sc); d.pose({ t: x.t, ...p }); d.updateMatrixWorld(true);
    if (!o.noQA) { const W_ = m => () => { d.updateMatrixWorld(true); return m.getWorldPosition(V(0, 0, 0)); }; x.blobs.push({ obj: d, center: W_(d.parts.torso), r: 0.5 * sc, allow: o.allow, allowObst: o.allowObst });
      x.blobs.push({ obj: d, center: W_(d.parts.head), r: 0.46 * sc, allow: o.allow, allowObst: o.allowObst, face: W_(d.parts.head), noFrame: o.frame === false }); } return d; };
  const front = (c, off = 0, y = 0.1) => V(Math.sin(c.root.rotation.y + off), y, Math.cos(c.root.rotation.y + off));
  const DH = () => D.headWorld(); const DN = () => D.noseWorld();
  // street geometry (see sets.js)
  const DOOR = V(2.88, 0, 0), GRAN_DOOR = V(GRAN_X + 2.88, 0, 32), GRAN_WIN = V(GRAN_X - 4.73, 5.4, 31.6);
  const calShot = (x, oldD, oldN, newD, newN, col, o = {}) => { const s = S.living; const c = s.userData.cal; const k = o.multi ? (x.L * o.multi) % 1 : eio(seg(x.L, 0.05, 0.4)); c.set(oldD, oldN, newD, newN, k, col); c.updateMatrixWorld(true); const p = c.getWorldPosition(V(0, 0, 0)); shot(x, p, V(0.18, -0.05, 1), 7.4, 40, { push: 0.16, orb: o.orb ?? 0.06 }); x.scene = s; return s; };
  // ======================= SHOTS =======================
  // 1 "Nesta cidade," — HIM walking toward camera on the sunny sidewalk, a lady + her pup trotting behind; camera tracks back & cranes down
  at(0.0, 'abertura', x => { const s = S.street; put(x, s, N, 0, 0, 0); walkPath(N, x.L + 0.6, 0, 3, [-17, 3.0], [-9.5, 3.0], { stride: 2.3 }); N.setFace({ eyes: 'happy', mouth: 'grin' }); lookTo(N, camera.position, 0.5);
    const a = put(x, s, A[0], 0, 0, 0); walkPath(a, x.L + 0.6, 0, 3, [-24, 3.4], [-16.5, 3.4], { stride: 2.3 }); a.setFace({ eyes: 'happy', mouth: 'smile' }); a.noFrame = true;
    const pp = P.pups[0]; const ph = (x.L + 0.6) * 9; putDog(x, s, pp, mix(-20.2, -13.0, (x.L + 0.6) / 3), 5.6, Math.PI / 2, 1, { walk: ph, amp: 1, tail: 1, t: x.t, eyes: 'happy', tongue: true }, { frame: false });
    const h = headP(N); camPath(x, V(h.x + 7.5, 7.5, 11.6), V(h.x + 5.2, 5.0, 10.6), h.clone().add(V(0, -0.6, 0)), h.clone().add(V(-0.5, -0.9, 0)), 44); return s; });
  // 2 "toda promessa que você faz" — a kid swears (hand on heart, other hand up), his friend listens
  at(1.03, 'promessa', x => { const s = S.street; const k1 = put(x, s, K[0], -52, 4.0, 0.55); const k2 = put(x, s, K[1], -47.6, 4.6, -0.75); alive(k1, x.t, 1, 1); alive(k2, x.t, 1, 2); pose15(k1, 'promise', gestW(x.L, 0.12, 9), x.t); talk(k1, x.t, x.L > 0.3 ? 1 : 0); k2.setFace({ eyes: 'happy', mouth: 'smile' }); lookTo(k2, headP(k1), 1);
    shot(x, V(-49.8, 3.8, 4.3), V(0.1, 0.05, 1), 14.0, 40, { orb: 0.05 }); return s; });
  // 3 "vira um bicho" — POP! a little white pup appears behind him with a puff (on "bicho")
  at(2.42, 'vira', x => { const s = S.street; const k1 = put(x, s, K[0], -52, 4.0, 0.55); alive(k1, x.t, 1, 1); const a = 0.44; startle(k1, x.L, a, 0.6); k1.setFace(x.L > a ? { eyes: 'shock', mouth: 'o' } : { eyes: 'closed', mouth: 'smile' }); if (x.L > a + 0.15) lookTo(k1, V(-54.6, 1, 3.4), sm(seg(x.L, a + 0.15, a + 0.6)));
    const k = springE(seg(x.L, a, a + 0.45)); if (x.L > a) putDog(x, s, P.pups[1], -54.6, 3.4, 0.9, Math.max(0.01, k), { sit: 1, t: x.t, tail: 1, eyes: 'happy', tongue: true }, { frame: false }); puff(x, s, V(-54.6, 0.6, 3.4), seg(x.L, a - 0.05, a + 0.6), 1.0);
    shot(x, V(-53.3, 2.4, 3.7), V(0.35, 0.14, 1), 11.0, 40, { orb: -0.06, punch: a, pk: 0.18 }); return s; });
  // 4 "que te segue até você cumprir." — the kid walks, the pup follows him everywhere (tracking shot)
  at(3.20, 'segue', x => { const s = S.street; const k1 = put(x, s, K[0], 0, 0); walkPath(k1, x.L + 0.3, 0, 2.3, [-49.5, 3.2], [-43.5, 3.2], { stride: 2.2 }); k1.setFace({ eyes: 'happy', mouth: 'smile' });
    const ph = (x.L + 0.3) * 10; putDog(x, s, P.pups[1], mix(-53.0, -47.0, (x.L + 0.3) / 2.3), 3.6, Math.PI / 2, 1, { walk: ph, amp: 1, tail: 1, t: x.t, eyes: 'happy', tongue: true }, { frame: false });
    const cx = k1.root.position.x - 0.9; camAt(x, V(cx + 1.0, 3.8, 13.0 - 1.4 * x.u), V(cx, 2.3, 3.3), 42); return s; });
  // 5 "Hoje de manhã," — HIS front door is open: he steps out into the morning sun, stretching
  at(5.16, 'manha', x => { const s = S.street; s.userData.ours.door.set(1); put(x, s, N, 0, 0); walkPath(N, x.L, 0, 0.75, [DOOR.x, -1.2], [DOOR.x, 3.0], { stride: 2.2 }); pose15(N, 'stretch', gestW(x.L, 0.62, 9) * 0.8, x.t); N.setFace({ eyes: 'happy', mouth: 'smile' });
    shot(x, V(DOOR.x, 3.7, 1.8), V(0.25, 0.08, 1), 9.8, 42, { orb: 0.06, push: 0.14 }); return s; });
  // 6 "o meu estava do tamanho de um elefante." — reveal: a GIANT grey dog lying on the street at his gate (punch on "elefante")
  at(6.10, 'elefante', x => { const s = S.street; s.userData.ours.door.set(1); put(x, s, N, DOOR.x, 6.9, -0.25); alive(N, x.t); startle(N, x.L, 0.15, 0.8); N.setFace(x.L > 0.15 ? { eyes: 'shock', mouth: 'o' } : { eyes: 'happy', mouth: 'smile' }); if (x.L > 0.3) lookTo(N, V(-0.5, 5.5, 13), sm(seg(x.L, 0.3, 0.8)));
    putDog(x, s, D, 3.6, 12.8, -Math.PI / 2, 5, { lie: 1, sigh: 0.5 + 0.5 * Math.sin(x.t * 1.4), t: x.t, eyes: 'sad', yaw: -0.35 }, { frame: false });
    camPath(x, V(-4.0, 3.9, 9.7), V(-9.5, 6.4, 10.8), V(DOOR.x, 4.2, 7.0), V(1.3, 3.8, 9.4), 46, { punch: 1.5, pk: 0.14 }); return s; });
  // 7 "Aqui ninguém mente sem pagar o preço." — townspeople walk by, each followed by a creature (travelling)
  at(8.45, 'cidade', x => { const s = S.street; const L = x.L + 0.5; put(x, s, A[1], 0, 0); walkPath(A[1], L, 0, 3, [-37.5, 26.8], [-30.5, 26.8], { stride: 2.3 }); A[1].setFace({ eyes: 'happy', mouth: 'smile' });
    put(x, s, A[2], 0, 0); walkPath(A[2], L, 0, 3, [-44.5, 29.6], [-37.5, 29.6], { stride: 2.3 }); A[2].setFace({ eyes: 'tired', mouth: 'flat' }); A[2].noFrame = true;
    putDog(x, s, P.pups[2], mix(-41.0, -34.0, L / 3), 26.6, Math.PI / 2, 1.1, { walk: L * 9, amp: 1, tail: 0.6, t: x.t }, { frame: false }); const dr = P.drs[0]; s.add(dr); dr.position.set(mix(-47.6, -40.6, L / 3), 0, 29.6); dr.rotation.y = Math.PI / 2; dr.pose({ t: x.t });
    const cx = mix(-35, -31.5, x.u); camAt(x, V(cx + 3, 4.6, 16.0), V(cx - 0.5, 3.2, 27.5), 46); return s; });
  // 8 "O prefeito" — the mayor on the plaza, waving to the crowd
  const HERD = [[-7.5, 8.5], [0, 8.5], [7.5, 8.5], [-11.25, -2.5], [-3.75, -2.5], [3.75, -2.5], [11.25, -2.5]];
  const herd = (x, s, walk = 0) => { HERD.forEach(([hx, hz], i) => { const e = P.eles[i]; s.add(e); e.scale.setScalar(1.25); e.position.set(hx, 0, hz + walk); e.rotation.y = 0.05 * Math.sin(i * 2.1); e.pose({ t: x.t + i * 0.7, walk: (x.t + i) * 3, amp: walk ? 0.6 : 0.15, trunkUp: i === 1 ? 0.6 + 0.4 * Math.sin(x.t * 2) : 0 }); }); };
  at(10.75, 'prefeito', x => { const s = S.hall; put(x, s, PREF, 0, 18.5); alive(PREF, x.t); pose15(PREF, 'waveR', gestW(x.L, 0.05, 9), x.t); PREF.armR.piv.rotation.z += 0.12 * Math.sin(x.t * 9) * gestW(x.L, 0.05, 9); herd(x, s);
    shot(x, headP(PREF, -0.4), V(-0.2, 0.0, 1), 7.2, 40, { orb: 0.08 }); return s; });
  // 9 "tem um rebanho de elefantes atrás dele," — pull back & up: SEVEN elephants behind him (punch on "elefantes")
  at(11.26, 'rebanho', x => { const s = S.hall; put(x, s, PREF, 0, 18.5 + 0.8 * x.u); walkPath(PREF, x.L, 0, x.d, [0, 18.5], [0, 19.8], { stride: 2.2 }); PREF.setFace({ eyes: 'happy', mouth: 'grin', sweat: 1 }); herd(x, s, 1.3 * x.u);
    camPath(x, V(4.0, 6.5, 30.0), V(9.0, 15.0, 42.0), V(0, 4.0, 15.0), V(0, 5.0, 7.0), 44, { punch: 0.88, pk: 0.12 }); return s; });
  // 10 "Um por promessa de campanha." — travelling along their banners: ESCOLA NOVA, PRAÇA, ÔNIBUS...
  at(13.48, 'campanha', x => { const s = S.hall; put(x, s, PREF, 0, 19.8); alive(PREF, x.t); PREF.setFace({ eyes: 'happy', mouth: 'grimace', sweat: 1 }); lookTo(PREF, V(-6, 3, 10), 0.7); PREF.noFrame = true; herd(x, s, 1.3);
    camPath(x, V(-20.5, 5.0, 10.6), V(-22.0, 6.4, 0.6), V(-10.3, 3.8, 9.6), V(-14.1, 3.0, -1.4), 42); return s; });
  // 11 "O menino que mente demais" — the liar in the school corridor: smug, hands on hips; dragons at his feet
  const DRAG = []; { let i = 0; for (const [row, n, y, z] of [[0, 3, 0, -9.0], [1, 3, 1.75, -9.3], [2, 3, 3.5, -9.6], [3, 2, 5.25, -9.9]]) for (let k = 0; k < n; k++) DRAG.push([(k - (n - 1) / 2) * 1.5 + (row % 2) * 0.2, y, z, i++]); }
  const dragons = (x, s, n = DRAG.length, look = null) => { DRAG.slice(0, n).forEach(([dx, dy, dz, i]) => { const d = P.drs[i]; s.add(d); d.scale.setScalar(1.15); d.position.set(dx, dy, dz); d.rotation.y = 0.25 * Math.sin(i * 1.7); d.pose({ t: x.t, seed: i, yaw: look ? look(d) : 0 }); }); };
  at(15.15, 'mentiroso', x => { const s = S.school; put(x, s, MENT, 0.4, -2.2, 0); alive(MENT, x.t); pose15(MENT, 'hips', gestW(x.L, 0.1, 9), x.t); MENT.setFace({ eyes: 'smug', mouth: x.L > 0.6 ? 'tongue' : 'smirk', brow: 0.6 }); lookTo(MENT, camera.position, 0.6); dragons(x, s, 11);
    for (const [i, dx, dz] of [[12, -2.4, -0.6], [13, 2.9, 0.2]]) { const d = P.drs[i]; s.add(d); d.position.set(dx, 0, dz); d.rotation.y = dx < 0 ? 0.8 : -0.6; d.pose({ t: x.t, seed: i }); }
    shot(x, headP(MENT, -0.5), V(0.15, -0.02, 1), 7.6, 40, { orb: -0.07 }); return s; });
  // 12 "não consegue mais entrar na sala de aula," — he pushes against the doorway, but it is JAMMED with dragons
  at(16.45, 'entrar', x => { const s = S.school; const z0 = -6.2; put(x, s, MENT, -0.2, z0 + 0.25 * Math.sin(x.L * 6) * gestW(x.L, 0.3, 9), Math.PI); pose15(MENT, 'push2', gestW(x.L, 0.15, 9), x.t); MENT.allowObst = new Set(['batente']); dragons(x, s, 11, d => 0.4 * Math.sin(x.t * 2 + d.position.x));
    shot(x, V(0, 3.4, -7.6), V(0.8, 0.15, 0.75), 7.2, 44, { orb: 0.07 }); return s; });
  // 13 "de tanto dragão." — close on the pile of dragons stuck in the doorway, all staring back (fast push-in)
  at(18.66, 'dragao', x => { const s = S.school; dragons(x, s, 11, d => -0.25 * d.position.x * 0.1); shot(x, V(0, 3.2, -9.4), V(0, 0.05, 1), 9.0, 40, { push: 0.3, punch: 0.25, pk: 0.12 }); return s; });
  // 14 "E o padeiro" — the baker outside his bakery, with the pigeon on his shoulder
  const pigOn = (x, c, fl = 0) => { c.root.updateMatrixWorld(true); const p = P.pig; c.torso.add(p); const b = new THREE.Box3().setFromObject(c.torsoMesh); const top = c.torso.worldToLocal(V(0, b.max.y, 0)).y; p.position.set(0.68, top - 0.02, -0.02); p.scale.setScalar(1.15 / c.root.scale.y); p.rotation.set(0, 0, 0); p.pose({ t: x.t, flap: fl }); };
  at(19.76, 'padeiro', x => { const s = S.street; put(x, s, PAD, -33.2, 4.6, 0.25); alive(PAD, x.t); pose15(PAD, 'waveR', gestW(x.L, 0.1, 9), x.t); pigOn(x, PAD); shot(x, headP(PAD, -0.9), V(0.1, 0.06, 1), 9.2, 40, { orb: 0.08 }); return s; });
  // 15 "prometeu 'volto já'" — the "VOLTO JÁ!" board on the bakery door swings
  at(20.20, 'voltoja', x => { const s = S.street; const v = s.userData.volto; v.rotation.z = 0.12 * Math.sin(x.t * 3.2) * (1 - 0.5 * x.u); v.updateMatrixWorld(true); shot(x, v.getWorldPosition(V(0, 0, 0)), V(0.25, -0.06, 1), 4.8, 40, { push: 0.18, orb: 0.06 }); return s; });
  // 16 "em 2019," — the calendar flips back: ANO 2026 -> 2019
  at(21.84, 'ano2019', x => { const yr = 2026 - Math.min(7, Math.floor(x.L * 9)); calShot(x, 'ANO', yr, 'ANO', Math.max(2019, yr - 1), '#2a62d8', { multi: x.L < 0.78 ? 9 : 0 }); if (x.L >= 0.78) S.living.userData.cal.set('ANO', 2019, 'ANO', 2019, 1, '#2a62d8'); return S.living; });
  // 17 "e ainda anda com um pombo-correio no ombro." — the baker walks down the street, pigeon on his shoulder
  at(22.91, 'anda', x => { const s = S.street; put(x, s, PAD, 0, 0); walkPath(PAD, x.L + 0.4, 0, 2.4, [-31.0, 4.4], [-36.5, 4.4], { stride: 2.3 }); PAD.setFace({ eyes: 'happy', mouth: 'smile' }); pigOn(x, PAD);
    const h = headP(PAD); camAt(x, V(h.x - 4.5, 4.4, h.z + 6.5), h.clone().add(V(0.4, -1.4, 0)), 44); return s; });
  // 18 "pombo-correio no ombro" — close: the pigeon with its mail pouch turns to camera and flaps
  at(24.27, 'pombo', x => { const s = S.street; put(x, s, PAD, -36.5, 4.4, -Math.PI / 2 + 0.3); PAD.noFrame = true; alive(PAD, x.t); PAD.setFace({ eyes: 'happy', mouth: 'smile' }); pigOn(x, PAD, sm(seg(x.L, 0.4, 0.55)) * (1 - sm(seg(x.L, 0.85, 1.0)))); P.pig.updateMatrixWorld(true);
    const p = P.pig.getWorldPosition(V(0, 0, 0)).add(V(0, 0.4, 0)); shot(x, p, V(-0.45, 0.15, 1), 3.6, 40, { push: 0.14, orb: 0.1 }); return s; });
  // 19 "Eu nunca tive bicho nenhum." — HIM on the sidewalk: he looks behind him... nothing. Shrug.
  at(25.52, 'nenhum', x => { const s = S.street; put(x, s, N, 12.5, 3.2, -0.15); alive(N, x.t); const lb = sm(seg(x.L, 0.1, 0.5)) * (1 - sm(seg(x.L, 0.85, 1.15))); N.head.rotation.y += 1.0 * lb; N.torso.rotation.y += 0.35 * lb; pose15(N, 'shrug', gestW(x.L, 1.05, 9), x.t); N.setFace(x.L > 1.05 ? { eyes: 'happy', mouth: 'smile' } : { eyes: 'normal', mouth: 'flat' });
    shot(x, headP(N, -0.7), V(-0.15, 0.04, 1), 8.0, 40, { orb: -0.08 }); return s; });
  // 20 "Sempre cumpri o que prometi." — hand on heart, proud, golden sparkles
  at(27.17, 'cumpri', x => { const s = S.street; put(x, s, N, 12.5, 3.2, -0.15); alive(N, x.t); pose15(N, 'heart', gestW(x.L, 0.1, 9), x.t); N.setFace({ eyes: 'happy', mouth: 'grin' }); sparks(x, s, headP(N, -0.2), { r: 1.8, amt: 0.8 });
    shot(x, headP(N, -0.5), V(0.35, -0.08, 1), 6.2, 40, { orb: 0.1, push: 0.14 }); return s; });
  // 21 "Até quatorze domingos atrás." — the calendar flips back fast through DOMINGO pages
  at(28.62, 'domingos', x => { const n = 14 - Math.min(13, Math.floor(x.L * 7.5)); calShot(x, 'DOMINGO', n, 'DOMINGO', Math.max(1, n - 1), '#e8283a', { multi: 7.5 }); return S.living; });
  // 22 "Na segunda," — calendar: SEGUNDA
  at(31.11, 'segunda', x => calShot(x, 'DOMINGO', 1, 'SEGUNDA', 2, '#2a62d8'));
  // 23 "um cachorrinho cinza apareceu no meu portão." — a tiny grey pup trots in and sits at HIS gate
  at(31.90, 'portao', x => { const s = S.street; const a = 1.0; const k = seg(x.L, 0.05, a); const st = sm(seg(x.L, a - 0.25, a + 0.25)); putDog(x, s, D, mix(-3.5, 2.9, eo(k)), 7.4, mix(Math.PI / 2, 0.25, st), 1, { walk: x.L * 9, amp: 1 - sm(seg(x.L, a - 0.25, a)), sit: sm(seg(x.L, a, a + 0.3)), tail: 0.5, t: x.t, eyes: 'normal' }, { frame: x.L > 1.05 });
    shot(x, V(2.0, 1.5, 7.4), V(0.3, 0.3, 1), 7.4, 40, { orb: 0.05, push: 0.1 }); return s; });
  // 24 "Pequeno, magrinho," — close on the pup: big eyes, ears down, a little shiver
  at(34.17, 'pequeno', x => { const s = S.street; putDog(x, s, D, 2.9, 7.4, 0.25, 1, { sit: 1, t: x.t, eyes: 'sad', ears: -0.5, roll: 0.03 * Math.sin(x.t * 40), pitch: -0.05 });
    shot(x, DH(), V(0.25, 0.3, 1), 3.8, 40, { push: 0.14, orb: 0.07 }); return s; });
  // 25 "olhando pra casa da minha avó." — over the pup's shoulder: across the street, grandma's pink house, her window lit
  at(35.63, 'olhando', x => { const s = S.street; const p0 = V(2.9, 0, 7.4); const yaw = Math.atan2(GRAN_WIN.x - p0.x, GRAN_WIN.z - p0.z); putDog(x, s, D, p0.x, p0.z, yaw, 1, { sit: 1, t: x.t, eyes: 'sad', ears: -0.4, pitch: -0.3 }, { frame: false });
    const h = DH(); const dir = GRAN_WIN.clone().sub(h).setY(0).normalize(); const side = V(-dir.z, 0, dir.x); camAt(x, h.clone().addScaledVector(dir, -2.6 + 0.8 * eio(x.u)).addScaledVector(side, -0.9).add(V(0, 0.75, 0)), h.clone().lerp(GRAN_WIN, 0.45 + 0.2 * eio(x.u)), 48); return s; });
  // 26 "Eu achei fofo" — HIM melting: squeezed eyes, blush, hearts
  at(37.19, 'fofo', x => { const s = S.street; put(x, s, N, 0.6, 9.4, 0.2); alive(N, x.t); pose15(N, 'clap', gestW(x.L, 0.05, 9), x.t); N.setFace({ eyes: 'squeeze', mouth: 'grin', blush: 1 }); hearts(x, s, headP(N, 0.3), sm(seg(x.L, 0.05, 0.25)), 1.3);
    putDog(x, s, D, 2.9, 7.0, -0.9, 1, { sit: 1, t: x.t, eyes: 'normal', tail: 0.6 }, { frame: false }); shot(x, headP(N, -0.4), V(0.1, 0, 1), 5.6, 40, { push: 0.2, orb: -0.06 }); return s; });
  // 27 "e dei água pra ele." — he crouches and sets down a bowl of water; the pup drinks, tail wagging
  at(37.85, 'agua', x => { const s = S.street; put(x, s, N, 0.5, 10.4, 2.6); const w = sm(seg(x.L, 0.0, 0.4)) * (1 - sm(seg(x.L, 1.0, 1.35))); crouch(N, w); N.setFace({ eyes: 'happy', mouth: 'smile' });
    const bw = P.water; const B = V(1.6, 0, 8.9); if (x.L < 0.45) { pose15(N, 'offer', 1, x.t); s.add(bw); bw.position.copy(palm(N)).add(V(0, -0.35, 0)); bw.position.y = Math.max(0.0, bw.position.y); } else { s.add(bw); bw.position.copy(B); pose15(N, 'offer', 1 - sm(seg(x.L, 0.45, 0.8)), x.t); }
    const dk = sm(seg(x.L, 0.55, 0.85)); putDog(x, s, D, 2.9, 7.4, -0.55, 1, { sit: 1 - dk, t: x.t, pitch: 0.55 * dk, eyes: dk > 0.5 ? 'closed' : 'normal', tail: 1, tongue: dk > 0.5 }, { frame: false });
    shot(x, V(1.6, 2.7, 9.0), V(1.0, 0.3, 0.3), 8.4, 42, { orb: 0.06 }); return s; });
  // 28 "Na terça," — calendar: TERÇA
  at(39.19, 'terca', x => calShot(x, 'SEGUNDA', 2, 'TERÇA', 3, '#e8283a', { orb: -0.06 }));
  // 29 "ele já era do tamanho de um sofá." — in HIS yard: the dog lies next to the porch sofa — the same size (punch on "sofá")
  at(39.96, 'sofa', x => { const s = S.street; putDog(x, s, D, 2.4, 3.2, Math.PI / 2, 2.0, { lie: 1, t: x.t, eyes: 'sad', yaw: 0.3, pitch: 0.1, sigh: 0.3 + 0.3 * Math.sin(x.t * 1.6) }, { allowObst: new Set(['cerca']) });
    shot(x, V(0.2, 1.9, 3.1), V(1.0, 0.22, 0.08), 9.0, 44, { orb: 0.05, punch: 1.38, pk: 0.14 }); return s; });
  // 30 "Na quarta," — calendar: QUARTA
  at(41.86, 'quarta', x => calShot(x, 'TERÇA', 3, 'QUARTA', 4, '#3ab04a'));
  // 31 "do tamanho de um carro." — on the road, the dog lies beside the red parked car: same length
  at(42.58, 'carro', x => { const s = S.street; putDog(x, s, D, -6.0, 11.3, -Math.PI / 2, 3.0, { lie: 1, t: x.t, eyes: 'sad', yaw: -0.3, sigh: 0.3 + 0.3 * Math.sin(x.t * 1.6) }, { frame: false });
    shot(x, V(-11.0, 2.0, 11.2), V(-0.25, 0.25, 1), 17.5, 40, { orb: -0.05, punch: 0.95, pk: 0.12 }); return s; });
  // 32 "Ele não me atacava." — HE inches closer, scared... the dog just blinks gently at him; relief
  at(44.04, 'atacava', x => { const s = S.street; putDog(x, s, D, -4.0, 11.6, -Math.PI / 2, 3.0, { lie: 1, t: x.t, eyes: x.L > 0.6 ? 'closed' : 'normal', yaw: -0.5, pitch: 0.1, sigh: 0.2 }, { frame: false }); put(x, s, N, -9.6, 7.0 + 0.35 * x.u, 0.67); alive(N, x.t);
    const r = sm(seg(x.L, 0.65, 1.0)); pose15(N, 'scared', 1 - r, x.t); N.setFace(r > 0.5 ? { eyes: 'happy', mouth: 'smile' } : { eyes: 'circle', mouth: 'grimace', sweat: 1 }); lookTo(N, DH(), 0.8);
    shot(x, headP(N, -0.6).lerp(DH(), 0.4), front(N, -0.65, 0.15), 10.5, 44, { orb: 0.05 }); return s; });
  // 33 "Só ficava deitado na calçada," — high crane over him lying on the sidewalk, along the fence
  at(45.19, 'deitado', x => { const s = S.street; putDog(x, s, D, 2.0, 9.5, Math.PI / 2, 3.0, { lie: 1, t: x.t, eyes: 'sad', yaw: 0.3, pitch: 0.15, sigh: 0.25 }, { allowObst: new Set(['cerca']) });
    camPath(x, V(-6.0, 15.0, 19.0), V(-3.0, 17.0, 15.5), V(2.0, 1.0, 9.0), V(2.6, 1.2, 9.2), 40); return s; });
  // 34 "suspirando," — close: a deep sigh (body inflates, eyes close, a puff of breath)
  at(47.0, 'suspirando', x => { const s = S.street; const sg = Math.sin(cl(x.L / 0.85) * Math.PI); putDog(x, s, D, 2.0, 9.5, Math.PI / 2, 3.0, { lie: 1, t: x.t, eyes: sg > 0.3 ? 'closed' : 'sad', yaw: 0.3, pitch: 0.15 - 0.2 * sg, sigh: sg }, { allowObst: new Set(['cerca']) });
    puff(x, s, DN().add(V(0.6, -0.5, 0.2)), seg(x.L, 0.45, 0.88), 0.9, { dir: V(1, 0.1, 0.2) }); shot(x, DH().add(V(0.4, -0.4, 0)), V(0.55, 0.15, 1), 9.0, 40, { push: 0.16, orb: 0.05 }); return s; });
  // 35 "com os olhos grudados" — extreme close on his big wet eyes
  at(47.88, 'olhos', x => { const s = S.street; const yaw = 0.55; putDog(x, s, D, 2.0, 9.5, Math.PI / 2, 3.0, { lie: 1, t: x.t, eyes: 'look', yaw, pitch: -0.05, sigh: 0.2 }, { allowObst: new Set(['cerca']) });
    D.updateMatrixWorld(true); const f = D.parts.head.localToWorld(V(0, 0.3, 0.42)); const fw = D.parts.head.localToWorld(V(0, 0.55, 1.4)).sub(f).normalize(); camAt(x, f.clone().addScaledVector(fw, 4.6 - 0.9 * eio(x.u)), f, 40); return s; });
  // 36 "na janela dela." — grandma's window across the street: she is there, behind the curtain, waiting
  const granAtWindow = (x, s) => { const g = s.userData.gran.group; g.updateMatrixWorld(true); put(x, s, AVO, 0, 0); const wp = g.localToWorld(V(4.73 + 0.85, 0, -1.7)); AVO.root.position.copy(wp); AVO.root.position.y = 1.45; AVO.root.rotation.y = Math.PI; AVO.allowObst = new Set(['casa']); alive(AVO, x.t); AVO.setFace({ eyes: 'sad', mouth: 'flat' }); return AVO; };
  at(48.94, 'janela', x => { const s = S.street; granAtWindow(x, s); AVO.noFrame = true; lookTo(AVO, V(GRAN_X - 4, 2, 10), 0.5); shot(x, GRAN_WIN.clone().add(V(0, 0.6, 0)), V(-0.3, -0.1, -1), 9.5, 40, { push: 0.14, orb: 0.05 }); return s; });
  // 37 "Na quinta," — calendar: QUINTA
  at(49.98, 'quinta', x => calShot(x, 'QUARTA', 4, 'QUINTA', 5, '#b84ae8', { orb: -0.06 }));
  // 38 "ele quebrou a cerca." — bigger now, he shifts against the fence: the planks burst out (on "quebrou")
  at(50.66, 'cerca', x => { const s = S.street; const a = 0.26; const kk = sm(seg(x.L, a - 0.1, a + 0.15)); putDog(x, s, D, -1.0, 9.0 - 0.6 * kk, Math.PI / 2, 4.3, { lie: 1, t: x.t, eyes: 'sad', yaw: 0.2 + 0.2 * kk, sigh: 0.3 }, { allowObst: new Set(['cerca', 'poste']), frame: false });
    s.userData.fence.burst(eo(seg(x.L, a, a + 0.7)), -1.0, -1); puff(x, s, V(-1.0, 1.0, 5.6), seg(x.L, a, a + 0.9), 1.6, { col: '#f4ead8' }); camPath(x, V(-10.5, 5.2, 1.6), V(-11.5, 6.4, 1.2), V(-1.0, 2.8, 6.4), V(-0.5, 3.2, 7.0), 46, { punch: a, pk: 0.1 }); return s; });
  // 39 "Na sexta," — calendar: SEXTA
  at(51.99, 'sexta', x => calShot(x, 'QUINTA', 5, 'SEXTA', 6, '#f4a03a'));
  // 40 "não cabia mais na rua." — aerial: the dog fills the whole street from house to house
  at(52.73, 'rua', x => { const s = S.street; putDog(x, s, D, -3.0, 16.0, Math.PI / 2, 15.5, { lie: 1, t: x.t, eyes: 'sad', sigh: 0.25 + 0.25 * Math.sin(x.t * 1.2) }, { noQA: true });
    camPath(x, V(-38, 62, 40), V(-44, 80, 46), V(-2, 4, 16), V(-2, 2, 16), 44); return s; });
  // 41 "E a cidade inteira me pediu pra resolver isso." — the whole town in front of him, pointing; he sweats
  const crowd = [[PREF, -2.6, 22.2, 0.12], [PAD, 1.9, 22.4, -0.12], [A[0], -6.4, 21.0, 0.4], [A[1], 5.8, 21.2, -0.45], [A[3], -4.4, 25.6, 0.25], [A[2], 3.9, 25.8, -0.25], [MENT, -0.2, 26.0, 0]];
  at(54.16, 'cidadeinteira', x => { const s = S.street; put(x, s, N, -0.2, 17.0, 0); alive(N, x.t); N.setFace({ eyes: 'circle', mouth: 'grimace', sweat: 1 }); N.noFrame = true;
    crowd.forEach(([c, cx, cz, ry], i) => { put(x, s, c, cx, cz, Math.PI + ry); alive(c, x.t, 1, i); c.setFace({ eyes: 'angry', mouth: 'open', brow: 1 }); talk(c, x.t + i, 0.8); const outer = cx > 0 ? 'pointL' : 'pointAt'; if (i < 4) pose15(c, outer, gestW(x.L, 0.2 + i * 0.12, 9), x.t, { face: false }); c.noFrame = true; });
    pigOn(x, PAD); camPath(x, V(3.2, 6.6, 9.6), V(2.6, 6.0, 11.0), V(-0.2, 3.6, 23.5), V(-0.2, 3.6, 23.5), 50); return s; });
  // 41b "pediu pra resolver isso." — close on him, sweating, the giant dog right behind him
  at(55.44, 'resolver', x => { const s = S.street; bigDog(x, s, { yaw: 0.1 }); put(x, s, N, 1.2, 18.4, 0.2); alive(N, x.t); pose15(N, 'scared', gestW(x.L, 0.1, 9) * 0.7, x.t); N.setFace({ eyes: 'circle', mouth: 'grimace', sweat: 1 });
    shot(x, headP(N, -0.5), V(0.25, 0.05, 1), 6.8, 40, { push: 0.15, orb: -0.06 }); return s; });
  // 42 "Eu tentei de tudo." — determined: fist up, facing the giant dog
  const BIG = 5.0, BD = () => putDog; // (BIG dog in the yard-street, head near him)
  const bigDog = (x, s, p = {}, o = {}) => putDog(x, s, D, -2.0, 13.0, Math.PI / 2, BIG, { lie: 1, t: x.t, eyes: 'sad', yaw: -0.35, pitch: 0.12, sigh: 0.2 + 0.2 * Math.sin(x.t * 1.3), ...p }, { allowObst: new Set(['poste']), frame: o.frame ?? false });
  const HN = V(7.6, 0, 16.6); const heroNear = (x, s, dry = 0) => { put(x, s, N, HN.x, HN.z, Math.atan2(1.4 - HN.x, 13 - HN.z) + dry); alive(N, x.t); return N; };
  const hcam = (x, off, dist, o = {}) => { const t = headP(N, -0.6).lerp(DH(), o.mix ?? 0.25); shot(x, t, front(N, off, o.y ?? 0.12), dist, o.fov || 42, o); };
  at(56.76, 'tentei', x => { const s = S.street; bigDog(x, s); heroNear(x, s); pose15(N, 'fistUp', gestW(x.L, 0.15, 9), x.t); N.setFace({ eyes: 'angry', mouth: 'grin', brow: 1 }); lookTo(N, DH(), 0.6); hcam(x, 0.75, 9.0, { orb: 0.07, mix: 0.15 }); return s; });
  // 43 "Dei comida," — he pushes a bowl of food under the giant nose... nothing
  at(57.67, 'comida', x => { const s = S.street; bigDog(x, s, { yaw: -0.15, eyes: x.L > 0.5 ? 'closed' : 'sad' }); heroNear(x, s); const w = sm(seg(x.L, 0.0, 0.35)); crouch(N, w * 0.6); pose15(N, 'offer', w, x.t); N.setFace({ eyes: 'happy', mouth: 'grin' }); s.add(P.food); P.food.position.copy(palm(N)).add(V(0, -0.3, 0));
    hcam(x, -0.8, 9.5, { orb: -0.06, mix: 0.4, y: 0.25 }); return s; });
  // 44 "dei bola," — he throws a ball: it bounces off the nose; the dog doesn't move
  at(58.86, 'bola', x => { const s = S.street; bigDog(x, s, { yaw: -0.15 }); heroNear(x, s); pose15(N, 'throwB', gestW(x.L, 0.0, 0.4, 0.15, 0.2), x.t); N.setFace({ eyes: 'happy', mouth: 'open' }); const b = P.ball; s.add(b);
    const n = DN(); const p0 = headP(N, 0.2); const k = seg(x.L, 0.25, 0.55); if (x.L < 0.25) b.position.copy(palm(N)); else if (k < 1) b.position.copy(p0.clone().lerp(n, k)).add(V(0, 2.0 * Math.sin(k * Math.PI), 0)); else { const k2 = seg(x.L, 0.55, 0.8); b.position.copy(n).add(V(1.8 * k2, Math.max(0.32 - n.y, 2.2 * Math.sin(k2 * Math.PI) - 1.6 * k2), 1.4 * k2)); }
    hcam(x, 0.9, 12.0, { orb: 0.05, mix: 0.35 }); return s; });
  // 45 "dei o meu melhor osso de borracha." — he holds up his pink rubber bone like a trophy (sparkle on "osso")
  at(59.65, 'osso', x => { const s = S.street; bigDog(x, s, { yaw: -0.2 }); heroNear(x, s, 0.6); pose15(N, 'holdUp', gestW(x.L, 0.05, 9), x.t); N.setFace({ eyes: 'happy', mouth: 'mega', grin: 1 }); const b = P.bone; s.add(b);
    b.position.copy(palm(N, 'R').lerp(palm(N, 'L'), 0.5)).add(V(0, 0.16, 0)); b.rotation.set(0, N.root.rotation.y + Math.PI / 2, 0.1 * Math.sin(x.t * 6)); if (x.L > 0.6) sparks(x, s, b.position, { r: 0.9, amt: 0.9, up: 1.2, size: 0.22 });
    shot(x, headP(N, -0.9), front(N, 0.3, 0.05), 6.4, 40, { orb: 0.1, push: 0.15, punch: 0.65, pk: 0.16 }); return s; });
  // 46 "Ele não quis nada." — the dog turns his head away; he drops his arms, sad
  at(61.45, 'naoquis', x => { const s = S.street; const tw = sm(seg(x.L, 0.05, 0.6)); bigDog(x, s, { yaw: -0.2 - 0.9 * tw, eyes: 'sad' }); heroNear(x, s); pose15(N, 'sad', sm(seg(x.L, 0.4, 0.8)), x.t); N.setFace(x.L > 0.4 ? { eyes: 'sad', mouth: 'frown', brow: -1 } : { eyes: 'normal', mouth: 'o' });
    hcam(x, 0.95, 13.0, { orb: -0.05, mix: 0.5 }); return s; });
  // 47 "Só suspirava." — a huge sigh: his whole body swells; his hat wobbles in the wind
  at(62.60, 'suspirava', x => { const s = S.street; const sg = Math.sin(cl(x.L / 1.0) * Math.PI); bigDog(x, s, { yaw: 0.35, eyes: sg > 0.3 ? 'closed' : 'sad', sigh: sg, pitch: 0.12 - 0.2 * sg }); puff(x, s, DN().add(V(1.2, -0.4, 0.8)), seg(x.L, 0.5, 1.05), 1.6, { dir: V(1, 0.1, 0.5) });
    shot(x, DH().add(V(0.5, -0.8, 0)), V(1.0, 0.25, 0.55), 15.0, 42, { orb: 0.04 }); return s; });
  // 48 "E cada suspiro derrubava as telhas dos vizinhos." — the neighbour's roof: tiles blow off and rain down
  at(63.68, 'telhas', x => { const s = S.street; const g = FX.tiles; s.add(g); const k = seg(x.L, 0.15, 2.0); g.children.forEach((t, i) => { const ph = cl(k * 1.4 - t.userData.ph * 0.5); const x0 = 11 + (i % 13) * 0.9, y0 = 26.0 + (i % 2) * 0.4, z0 = -0.5 - (i % 3) * 1.4;
      t.position.set(x0 + 6 * ph + Math.sin(t.userData.a) * 2 * ph, y0 + 6 * ph - 18 * ph * ph, z0 + 12 * ph); t.rotation.set(t.userData.a * ph * 3, ph * 4, t.userData.a * ph * 2); t.visible = ph > 0; });
    puff(x, s, V(16, 24, 3), seg(x.L, 0.0, 1.2), 3.5, { dir: V(0.4, 0.2, 0.5), amt: 0.6 }); camPath(x, V(21.0, 6.5, 19.0), V(21.5, 8.0, 20.0), V(16.5, 21, 0), V(17, 19.5, 2), 46); return s; });
  // 49 "Eu perguntei:" — face to face with the giant: he looks up at the dog's head
  at(66.60, 'perguntei', x => { const s = S.street; bigDog(x, s, { yaw: 0.0, pitch: 0.2, eyes: 'normal' }); heroNear(x, s); lookTo(N, DH(), 1); N.setFace({ eyes: 'normal', mouth: 'flat' }); talk(N, x.t, x.L > 0.1 ? 1 : 0);
    hcam(x, -0.5, 11.5, { orb: 0.06, mix: 0.4, y: 0.05 }); return s; });
  // 50 "o que você quer de mim?" — close on him: arms open, "?" pops
  at(67.42, 'quer', x => { const s = S.street; bigDog(x, s, { yaw: 0.0, pitch: 0.2, eyes: 'normal' }); heroNear(x, s); pose15(N, 'armsOpen', gestW(x.L, 0.1, 9), x.t); N.setFace({ eyes: 'sad', mouth: 'open', brow: -0.6 }); talk(N, x.t, 1); bubble(x, s, FX.q, headP(N, 1.4).add(V(0.3, 0, 0)), 0.75);
    shot(x, headP(N, -0.6), front(N, 0.35, 0.05), 6.4, 40, { push: 0.15, orb: 0.06 }); return s; });
  // 51 "E ele olhou pra casa da minha avó." — behind the giant head: it turns slowly toward grandma's pink house
  at(68.81, 'olhou', x => { const s = S.street; const tw = sm(seg(x.L, 0.2, 1.3)); const gy = Math.atan2(GRAN_WIN.x - 1.4, GRAN_WIN.z - 13) - Math.PI / 2; bigDog(x, s, { yaw: mix(0.0, gy, tw), pitch: -0.1, eyes: 'look' }); const h = DH(); const dir = GRAN_WIN.clone().sub(h).setY(0).normalize();
    camPath(x, h.clone().addScaledVector(dir, -8.5).add(V(0, 7.0, 0)), h.clone().addScaledVector(dir, -7.0).add(V(0, 6.0, 0)), h.clone().lerp(GRAN_WIN, 0.55), h.clone().lerp(GRAN_WIN, 0.95), 48); return s; });
  // 52 "De novo." — grandma's window again (closer): she is still there, waiting
  at(70.53, 'denovo', x => { const s = S.street; granAtWindow(x, s); lookTo(AVO, V(GRAN_X - 6, 2.5, 14), 0.6); shot(x, GRAN_WIN.clone().add(V(0, 0.2, 0)), V(-0.15, -0.05, -1), 6.0, 40, { push: 0.18, orb: -0.05 }); return s; });
  // 53 "Foi aí que eu lembrei." — he freezes: O.O + "!" — fast push-in
  at(71.20, 'lembrei', x => { const s = S.street; heroNear(x, s, 0.9); startle(N, x.L, 0.45, 0.6); N.setFace(x.L > 0.45 ? { eyes: 'shock', mouth: 'o' } : { eyes: 'sad', mouth: 'flat' }); bubble(x, s, FX.ex, headP(N, 1.4).add(V(0.3, 0, 0)), 0.5);
    shot(x, headP(N, -0.5), front(N, 0.15, 0.03), 6.8, 40, { push: 0.1, punch: 0.45, pk: 0.32 }); return s; });
  // 54 "Há quatorze domingos," — FLASHBACK (warm): grandma in her kitchen, stirring the pot
  at(72.30, 'flash', x => { const s = S.kitchen; flashback(); put(x, s, AVO, 1.0, -5.6, 2.98); alive(AVO, x.t); pose15(AVO, 'carryPlate', 0.7, x.t); AVO.setFace({ eyes: 'happy', mouth: 'smile' }); sp(x, s); shot(x, headP(AVO, -1.0), front(AVO, -1.05, 0.12), 8.6, 42, { orb: 0.07 }); return s; });
  function sp(x, s) { const g = FX.steam; s.add(g); g.position.set(1.5, 3.9, -9.0); g.children.forEach(h => { const ph = (h.userData.ph + x.t * 0.35) % 1; h.position.set(0.3 * Math.sin(ph * 6 + h.userData.ph * 9), ph * 3.2, 0); h.scale.setScalar(0.6 + ph * 1.4); h.material.opacity = 0.5 * Math.sin(ph * Math.PI); }); }
  // 55 "ela me ligou" — she calls him: the red handset in front of her (never at the ear), smiling
  at(73.52, 'ligou', x => { const s = S.kitchen; flashback(); put(x, s, AVO, -9.0, 4.6, Math.PI / 2 - 0.3); alive(AVO, x.t); pose15(AVO, 'phoneFront', gestW(x.L, 0.05, 9), x.t); AVO.setFace({ eyes: 'happy', mouth: 'grin' }); talk(AVO, x.t, x.L > 0.2 ? 1 : 0);
    const hs = P.handset; s.add(hs); hs.position.copy(palm(AVO)).add(V(0, 0.22, 0)); hs.rotation.set(0.3, AVO.root.rotation.y, 0.15); shot(x, headP(AVO, -0.8), front(AVO, 0.55, 0.1), 6.4, 40, { orb: 0.08, push: 0.14 }); return s; });
  // 56 "e perguntou se eu ia almoçar com ela." — she points at the set table (his plate already there)
  at(74.12, 'almocar', x => { const s = S.kitchen; flashback(); put(x, s, AVO, -5.1, 3.9, Math.PI / 2 + 0.1); alive(AVO, x.t); pose15(AVO, 'phoneFront', 1, x.t); pose15(AVO, 'pointL', gestW(x.L, 0.35, 9) * 0.8, x.t, { face: false }); AVO.setFace({ eyes: 'happy', mouth: 'smile' }); talk(AVO, x.t, 1);
    const hs = P.handset; s.add(hs); hs.position.copy(palm(AVO)).add(V(0, 0.22, 0)); hs.rotation.set(0.3, AVO.root.rotation.y, 0.15); s.add(P.plate); P.plate.position.set(2.6, SC.table + 0.02, 3.0); sp(x, s);
    shot(x, headP(AVO, -1.2).lerp(V(1.6, 2.6, 3.7), 0.35), front(AVO, -0.55, 0.22), 11.0, 42, { orb: -0.06 }); return s; });
  // 57 "E eu respondi:" — HIM on his sofa, game controller in hand, phone in front of him (distracted)
  const onSofa = (x, s, c) => { const st = { x: -0.8, z: -6.1, ry: 0 }; sitAt(x, s, c, st); c.hip.position.y = 1.35; c.allowObst = new Set(['sofá']); return c; };
  at(76.13, 'respondi', x => { const s = S.living; flashback(); onSofa(x, s, N); pose15(N, 'phoneFront', 1, x.t); N.setFace({ eyes: 'tired', mouth: 'flat' }); const ph = P.phone; s.add(ph); ph.position.copy(palm(N)).add(V(0, 0.3, 0.05)); ph.rotation.set(-0.5, 0, 0);
    shot(x, headP(N, -0.9), V(0.4, 0.05, 1), 7.8, 40, { orb: 0.07 }); return s; });
  // 58 "domingo eu apareço." — easy promise: closed eyes, smile, a lazy wave of the hand
  at(77.0, 'apareco', x => { const s = S.living; flashback(); onSofa(x, s, N); pose15(N, 'dismiss', gestW(x.L, 0.1, 9), x.t); N.setFace({ eyes: 'closed', mouth: 'smile' }); talk(N, x.t, 1); shot(x, headP(N, -0.4), V(-0.3, 0.0, 1), 5.4, 40, { push: 0.15, orb: -0.07 }); return s; });
  // 59 "Eu nunca fui." — grandma alone at the table, his full plate in front of an empty chair; she looks at the door
  at(78.17, 'nuncafui', x => { const s = S.kitchen; flashback(); grade.sat.value = 1.15; const st = s.userData.seats[0]; sitAt(x, s, AVO, st); alive(AVO, x.t, 0.6); AVO.setFace({ eyes: 'sad', mouth: 'flat' }); lookTo(AVO, V(13, 4, 5), 0.7 * sm(seg(x.L, 0.1, 0.6)));
    s.add(P.plate); P.plate.position.set(2.6, SC.table + 0.02, 3.0); shot(x, V(0.2, 2.6, 2.6), V(0.5, 0.4, 1), 12.0, 42, { orb: 0.05 }); return s; });
  // 60 "Primeiro porque tinha jogo." — the soccer field: he dribbles past a kid (running, ball at his feet)
  at(79.01, 'jogo', x => { const s = S.field; flashback(); const L = x.L + 0.3; put(x, s, N, 0, 0); walkPath(N, L, 0, 1.9, [-1.0, 4.0], [0.0, -6.0], { stride: 3.2, run: 1 }); N.torso.rotation.x += 0.18; N.setFace({ eyes: 'happy', mouth: 'laugh' });
    const k = put(x, s, K[2], 0, 0); walkPath(k, L, 0, 1.9, [4.4, 2.0], [4.0, -6.2], { stride: 3.2, run: 1 }); k.setFace({ eyes: 'wide', mouth: 'open' }); k.noFrame = true;
    const b = P.ball; s.add(b); b.position.set(N.root.position.x - 0.15, 0.32 + 0.1 * Math.abs(Math.sin(L * 9)), N.root.position.z - 1.3); b.rotation.x = -L * 12;
    const h = headP(N); camAt(x, V(h.x + 2.0, 3.8, h.z - 8.5), h.clone().add(V(0, -1.6, 0)), 44); return s; });
  // 61 "Depois, prova." — the classroom: exam in front of him, sweating
  at(80.50, 'prova', x => { const s = S.classroom; flashback(); const st = { x: 0, z: -0.5, ry: Math.PI }; sitAt(x, s, N, st); N.allowObst = new Set(['cadeira', 'carteira']); alive(N, x.t, 0.6); N.setFace({ eyes: 'circle', mouth: 'wavy', sweat: 1 }); lookTo(N, V(0, SC.table, -2.4), 0.7);
    s.add(P.exam); P.exam.position.set(0.2, SC.table + 0.02, -2.3); P.exam.rotation.y = Math.PI + 0.12; [[K[1], -6, 5.5], [K[4], 6, 5.5]].forEach(([c, dx, dz], i) => { sitAt(x, s, c, { x: dx, z: dz, ry: Math.PI }); c.allowObst = new Set(['cadeira', 'carteira']); alive(c, x.t, 0.6, i); c.noFrame = true; c.setFace({ eyes: 'tired', mouth: 'flat' }); });
    shot(x, headP(N, -0.7), V(0.25, 0.12, -1), 7.0, 42, { orb: 0.07 }); return s; });
  // 62 "Depois, preguiça." — slumped on the sofa, eyes closed, Zzz
  at(81.76, 'preguica', x => { const s = S.living; flashback(); onSofa(x, s, N); N.head.rotation.x -= 0.28; N.head.rotation.z += 0.15; N.torso.rotation.x -= 0.12; N.setFace({ eyes: 'closed', mouth: 'smallo' }); const z = FX.zzz; s.add(z); z.position.copy(headP(N, 0.6)); z.children.forEach((q, i) => { const ph = (q.userData.ph + x.t * 0.4) % 1; q.position.set(0.5 + ph * 1.2, ph * 2.0, 0); q.scale.setScalar(0.4 + 0.4 * ph); q.material.opacity = Math.sin(ph * Math.PI); });
    shot(x, headP(N, -0.6), V(0.5, 0.25, 1), 7.4, 40, { orb: -0.07 }); return s; });
  // 63 "E toda semana" — Sunday after Sunday: the calendar keeps flipping
  at(82.96, 'semana', x => { const n = 1 + Math.min(12, Math.floor(x.L * 9)); flashback(); calShot(x, 'DOMINGO', n, 'DOMINGO', n + 1, '#e8283a', { multi: 9 }); return S.living; });
  // 64 "ela deixava o meu prato na mesa," — she carries his plate and sets it down on the table
  at(84.18, 'prato', x => { const s = S.kitchen; flashback(); put(x, s, AVO, 0, 0); walkPath(AVO, x.L, 0, 1.0, [7.2, 5.8], [4.85, 2.95], { stride: 2.0 }); if (x.L > 1.0) AVO.root.rotation.y = mix(AVO.root.rotation.y, -Math.PI / 2, sm(seg(x.L, 1.0, 1.3))); const w = sm(seg(x.L, 1.1, 1.6)); pose15(AVO, 'carryPlate', 1, x.t); AVO.torso.rotation.x += 0.3 * w; AVO.setFace({ eyes: 'happy', mouth: 'smile' });
    s.add(P.plate); const pl = palm(AVO, 'R').lerp(palm(AVO, 'L'), 0.5).add(V(0, 0.08, 0)); if (w < 0.98) P.plate.position.copy(pl); else P.plate.position.set(2.6, SC.table + 0.02, 3.0); P.plate.position.y = Math.max(SC.table + 0.02, P.plate.position.y); sp(x, s);
    shot(x, headP(AVO, -1.4), V(-1.0, 0.3, -0.25), 9.6, 42, { orb: 0.06 }); return s; });
  // 65 "esperando." — she waits at the table, chin down; the clock ticks; the steam fades
  at(85.92, 'esperando', x => { const s = S.kitchen; flashback(); grade.sat.value = 1.1; sitAt(x, s, AVO, s.userData.seats[0]); alive(AVO, x.t, 0.5); AVO.setFace({ eyes: 'sad', mouth: 'frown', brow: -0.6 }); pose15(AVO, 'sad', 0.6, x.t, { face: false }); s.add(P.plate); P.plate.position.set(2.6, SC.table + 0.02, 3.0);
    shot(x, headP(AVO, -0.6), V(-0.2, 0.15, 1), 6.0, 40, { push: 0.16, orb: 0.05 }); return s; });
  // 66 "O cachorro não estava crescendo por maldade." — present: the giant dog, close, tears in his eyes
  at(86.61, 'maldade', x => { const s = S.street; bigDog(x, s, { yaw: 0.2, eyes: 'teary', pitch: 0.15, sigh: 0.15 }); shot(x, DH().add(V(0, -0.5, 0)), V(1.0, 0.1, 0.55), 10.0, 40, { orb: -0.05, push: 0.12 }); return s; });
  // 67 "Estava crescendo por saudade." — he understands: hand on heart; warm hearts float from the dog
  at(88.97, 'saudade', x => { const s = S.street; bigDog(x, s, { yaw: -0.1, eyes: 'sad', pitch: 0.1 }); heroNear(x, s); pose15(N, 'heart', gestW(x.L, 0.3, 9), x.t); N.setFace({ eyes: 'sad', mouth: 'smile', tears: 1 }); lookTo(N, DH(), 0.6);
    hearts(x, s, DH().add(V(0.5, 1.5, 0)), sm(seg(x.L, 0.8, 1.1)), 2.4); hcam(x, 0.8, 11.5, { orb: 0.05, mix: 0.45 }); return s; });
  // 68 "Larguei tudo" — he drops the ball and the bone (they fall and bounce)
  at(90.80, 'larguei', x => { const s = S.street; put(x, s, N, 11.5, 19.0, -0.9); alive(N, x.t); const w = 1 - sm(seg(x.L, 0.15, 0.45)); pose15(N, 'holdUp', w * 0.7, x.t); N.setFace({ eyes: 'shock', mouth: 'o' }); const f = seg(x.L, 0.25, 0.85);
    for (const [o, side, dx] of [[P.ball, 'R', -0.2], [P.bone, 'L', 0.2]]) { s.add(o); const p0 = palm(N, side); o.position.set(p0.x + dx * f, Math.max(0.32, p0.y - 9.8 * 0.5 * (f * 0.7) ** 2 * 4), p0.z + 0.2 * f); o.rotation.set(f * 3, f * 2, 0); }
    shot(x, headP(N, -1.2), front(N, 0.4, 0.05), 7.6, 42, { orb: 0.08 }); return s; });
  // 69 "e corri até a casa dela," — running toward camera down the street (camera backing up with him)
  at(91.70, 'corri', x => { const s = S.street; put(x, s, N, 0, 0); walkPath(N, x.L + 0.2, 0, 1.6, [12.0, 18.8], [19.0, 19.4], { stride: 3.4, run: 1 }); N.torso.rotation.x += 0.22; N.setFace({ eyes: 'angry', mouth: 'grin', brow: 0.6 });
    const h = headP(N); camAt(x, h.clone().add(V(6.0, 0.4, 2.4)), h.clone().add(V(0, -1.2, 0)), 44); return s; });
  // 70 "com o bicho enorme atrás de mim," — wide: he runs, the giant dog bounds after him
  at(93.10, 'bicho', x => { const s = S.street; const L = x.L + 0.2; put(x, s, N, 0, 0); walkPath(N, L, 0, 1.9, [19.0, 19.4], [27.5, 20.0], { stride: 3.4, run: 1 }); N.torso.rotation.x += 0.22; N.setFace({ eyes: 'happy', mouth: 'grin' });
    putDog(x, s, D, N.root.position.x - 14.0, 20.3, Math.PI / 2, 6.0, { walk: L * 7, amp: 1, t: x.t, tail: 1, eyes: 'normal', tongue: true, ears: 0.6 }, { frame: false, allowObst: new Set(['poste', 'carro']) });
    const hx = N.root.position.x; camAt(x, V(hx + 9.5, 4.2, 21.6), V(hx - 4.5, 5.0, 19.8), 50); return s; });
  // 71 "derrubando o poste." — the lamp post tips over as the dog brushes past
  at(94.80, 'poste', x => { const s = S.street; const fp = s.userData.fallPost; const k = eo(seg(x.L, 0.2, 0.95)); fp.rotation.z = -1.45 * k * k; fp.rotation.x = 0.1 * k; const L = x.L + 2.1;
    putDog(x, s, D, mix(17.0, 26.0, x.L / x.d), 20.4, Math.PI / 2, 6.0, { walk: L * 7, amp: 1, t: x.t, tail: 1, eyes: 'normal', tongue: true }, { noQA: true }); puff(x, s, V(33, 0.5, 23.4), seg(x.L, 0.85, 1.25), 2.0, { col: '#e8e0d0' });
    camAt(x, V(40.0, 7.5, 13.5), V(mix(26, 28, x.u), 5.5, 21.5), 52); return s; });
  // 72 "Bati na porta." — at grandma's door: knock, knock
  at(95.99, 'bati', x => { const s = S.street; put(x, s, N, GRAN_DOOR.x - 0.3, 29.65, 0); const kn = 0.5 + 0.5 * Math.sin(x.L * 18); pose15(N, 'knock', gestW(x.L, 0.0, 9) * (0.9 + 0.1 * kn), x.t); N.setFace({ eyes: 'normal', mouth: 'flat' });
    shot(x, headP(N, -1.0).add(V(0, 0, 0.8)), V(-1.0, 0.1, -0.45), 7.0, 42, { orb: 0.08 }); return s; });
  // 73 "Ela abriu," — the door swings in: grandma, in the warm light of her hall
  at(96.97, 'abriu', x => { const s = S.street; const gd = s.userData.gran.door; gd.set(sm(seg(x.L, 0.0, 0.35))); put(x, s, N, GRAN_DOOR.x - 1.2, 27.6, 0.15); alive(N, x.t); N.setFace({ eyes: 'sad', mouth: 'smile' }); N.noFrame = true;
    put(x, s, AVO, GRAN_DOOR.x - 0.3, 34.0, Math.PI); alive(AVO, x.t); AVO.setFace({ eyes: 'happy', mouth: 'smile' }); AVO.noFrame = x.L < 0.55; shot(x, V(GRAN_DOOR.x - 0.3, 4.4, 33.4), V(-0.5, 0.05, -1), 9.2, 42, { orb: 0.05 }); return s; });
  // 74 "com o avental sujo de farinha," — close on the floury apron; a puff of flour as she pats it (tilt up to her face)
  at(97.48, 'avental', x => { const s = S.street; s.userData.gran.door.set(1); put(x, s, AVO, GRAN_DOOR.x - 0.3, 34.0, Math.PI); alive(AVO, x.t); pose15(AVO, 'offer', 0.45 * gestW(x.L, 0.4, 1.4, 0.2, 0.3), x.t); AVO.setFace({ eyes: 'happy', mouth: 'smile' });
    puff(x, s, bodyP(AVO, 2.5).add(V(0, 0, -0.75)), seg(x.L, 0.6, 1.6), 0.45, { col: '#fffaf0', amt: 0.7 }); shot(x, bodyP(AVO, 3.6), V(-0.25, 0.08, -1), 7.4, 40, { push: 0.1, tilt: 1.4, orb: 0.05 }); return s; });
  // 75 "e disse só:" — her warm face
  at(99.37, 'disse', x => { const s = S.street; s.userData.gran.door.set(1); put(x, s, AVO, GRAN_DOOR.x - 0.3, 34.0, Math.PI); alive(AVO, x.t); AVO.setFace({ eyes: 'happy', mouth: 'smile', blush: 0.5 }); shot(x, headP(AVO, -0.4), V(0.25, 0.0, -1), 4.6, 40, { push: 0.16, orb: -0.06 }); return s; });
  // 76 "Tá na hora do almoço." — she invites him in with her hand
  at(100.02, 'almoco', x => { const s = S.street; s.userData.gran.door.set(1); put(x, s, AVO, GRAN_DOOR.x - 0.3, 34.0, Math.PI); alive(AVO, x.t); pose15(AVO, 'inviteIn', gestW(x.L, 0.2, 9), x.t); talk(AVO, x.t, 1); put(x, s, N, GRAN_DOOR.x - 1.2, 28.4, 0.2); alive(N, x.t); N.setFace({ eyes: 'happy', mouth: 'smile', tears: 1 }); N.noFrame = true;
    shot(x, headP(AVO, -1.0), V(-0.6, 0.05, -1), 9.4, 42, { orb: 0.06 }); return s; });
  // 77 "Eu entrei." — inside grandma's kitchen: he walks in through the open door
  at(101.35, 'entrei', x => { const s = S.kitchen; s.userData.door.set(1); put(x, s, N, 0, 0); walkPath(N, x.L + 0.1, 0, 0.8, [14.8, 5.0], [9.6, 5.0], { stride: 2.3 }); N.noFrame = x.L < 0.5; N.setFace({ eyes: 'happy', mouth: 'smile' }); sp(x, s);
    shot(x, headP(N, -1.2), V(-0.7, 0.12, -0.75), 8.6, 42, { orb: 0.06 }); return s; });
  // 78 "O cachorro encolheu na porta," — at grandma's doorstep the giant dog shrinks, sparkling
  at(101.99, 'encolheu', x => { const s = S.street; s.userData.gran.door.set(1); const k = eio(seg(x.L, 0.1, 1.6)); const sc = mix(6.0, 1.0, k); putDog(x, s, D, GRAN_DOOR.x, 28.0 - 4.0 * (1 - k) * 0, Math.PI, sc, { sit: 1, t: x.t, eyes: 'happy', tail: 1 }, { noQA: true });
    sparks(x, s, V(GRAN_DOOR.x, 0.6 * sc, 28.0), { r: 1.2 * sc, up: 1.6 * sc, amt: 0.9, size: 0.3 + 0.08 * sc }); shot(x, V(GRAN_DOOR.x, mix(4.0, 1.2, k), 28.0), V(0.2, 0.25, -1), mix(30.0, 8.0, k), 44, { push: 0 }); return s; });
  // 79 "ficou do tamanho de uma bola," — tiny now: the pup next to the red ball, same size, wagging
  at(103.73, 'bolinha', x => { const s = S.street; s.userData.gran.door.set(1); putDog(x, s, D, GRAN_DOOR.x - 0.3, 28.0, Math.PI + 0.3, 0.36, { sit: 1, t: x.t, eyes: 'happy', tail: 1, tongue: true }, { noQA: true }); s.add(P.ball); P.ball.scale.setScalar(0.75); P.ball.position.set(GRAN_DOOR.x + 0.4, 0.24, 27.8);
    shot(x, V(GRAN_DOOR.x + 0.05, 0.4, 27.9), V(0.15, 0.2, -1), 3.4, 40, { push: 0.15, orb: 0.07 }); return s; });
  // 80 "virou pó dourado" — it dissolves into swirling golden dust
  const goldDust = (x, s, c, k, o = {}) => { const g = FX.gold; s.add(g); g.position.copy(c); g.children.forEach((h, i) => { const ph = (h.userData.ph + x.t * 0.3) % 1; const r = (o.r || 0.4) + (o.spread || 1.2) * k * h.userData.r; const a = h.userData.a + x.t * 2 + k * 3;
      h.position.set(Math.cos(a) * r, (o.up || 1.4) * k * ph + 0.2, Math.sin(a) * r * 0.6); h.scale.setScalar((o.size || 0.18) * (0.6 + 0.4 * Math.sin(ph * Math.PI))); h.material.opacity = (o.amt ?? 1) * Math.min(1, k * 3) * (0.5 + 0.5 * Math.sin(ph * Math.PI)); }); };
  at(105.40, 'po', x => { const s = S.street; s.userData.gran.door.set(1); const k = seg(x.L, 0.05, 0.85); const sc = 0.3 * (1 - eio(k)); if (sc > 0.01) putDog(x, s, D, GRAN_DOOR.x - 0.3, 28.0, Math.PI + 0.3, sc, { sit: 1, t: x.t, eyes: 'happy', tail: 1 }, { noQA: true });
    goldDust(x, s, V(GRAN_DOOR.x - 0.3, 0.2, 28.0), sm(seg(x.L, 0.0, 0.6)), { r: 0.2, spread: 1.6, up: 2.5, size: 0.16 }); shot(x, V(GRAN_DOOR.x - 0.3, 1.0, 28.0), V(0.1, 0.2, -1), 4.6, 40, { push: -0.12, orb: 0.08 }); return s; });
  // 81 "e escreveu no ar:" — the golden dust flies up and starts WRITING in the air (left to right)
  const WORD = V(GRAN_DOOR.x - 0.6, 5.2, 26.5); const writeWord = (x, s, rev) => { const w = P.word; s.add(w); w.position.copy(WORD); w.rotation.set(0, Math.PI, 0); w.scale.setScalar(0.45); w.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(w.mesh); const ex = mix(b.max.x + 0.1, b.min.x - 0.1, rev);
    w.mesh.material.clippingPlanes = [new THREE.Plane(V(1, 0, 0), -ex)]; return ex; };
  at(106.40, 'escreveu', x => { const s = S.street; s.userData.gran.door.set(1); const rev = eio(seg(x.L, 0.05, 1.25)) * 0.6; const ex = writeWord(x, s, rev); goldDust(x, s, V(ex, WORD.y - 0.2, WORD.z), 0.6, { r: 0.25, spread: 0.6, up: 0.9, size: 0.14 });
    shot(x, WORD.clone().add(V(0, -0.3, 0)), V(-0.1, -0.12, -1), 14.5, 40, { push: 0.08, orb: 0.04 }); return s; });
  // 82 "Cumprida." — the word completes and shines: CUMPRIDA (punch-in)
  at(107.68, 'cumprida', x => { const s = S.street; s.userData.gran.door.set(1); const rev = 0.6 + 0.4 * eo(seg(x.L, 0.0, 0.3)); const ex = writeWord(x, s, rev); P.word.mat.emissiveIntensity = 0.9 + 0.8 * Math.sin(cl(x.L / 0.8) * Math.PI);
    sparks(x, s, WORD, { r: 3.4, up: 2.4, amt: sm(seg(x.L, 0.3, 0.5)), size: 0.3, col: '#ffe080' }); if (x.L < 0.4) goldDust(x, s, V(ex, WORD.y - 0.2, WORD.z), 0.6 * (1 - seg(x.L, 0.25, 0.4)), { r: 0.25, spread: 0.6, up: 0.9, size: 0.14 });
    shot(x, WORD.clone().add(V(0, -0.2, 0)), V(0.1, -0.08, -1), 15.0, 40, { push: 0.1, punch: 0.3, pk: 0.12 }); return s; });
  // 83 "Nesta cidade, toda promessa tem patas." — the town street again, people and their creatures walking by
  at(108.46, 'final_rua', x => { const s = S.street; const L = x.L + 1; [[A[1], -23.0, 26.0, 1.1], [K[0], -19.0, 27.6, 0]].forEach(([c, x0, z, i]) => { put(x, s, c, 0, 0); walkPath(c, L, 0, 3.5, [x0, z], [x0 + 8.0, z], { stride: 2.3 }); c.setFace({ eyes: 'happy', mouth: 'smile' }); c.noFrame = i !== 0; });
    putDog(x, s, P.pups[1], mix(-25.6, -17.6, L / 3.5), 27.8, Math.PI / 2, 1, { walk: L * 10, amp: 1, tail: 1, t: x.t, eyes: 'happy', tongue: true }, { frame: false }); putDog(x, s, P.pups[0], mix(-26.6, -18.6, L / 3.5), 26.2, Math.PI / 2, 1.1, { walk: L * 9, amp: 1, tail: 1, t: x.t, eyes: 'happy' }, { frame: false });
    const cx = mix(-16, -13, x.u); camAt(x, V(cx + 4.0, 6.0, 14.0), V(cx - 1.0, 2.6, 27.0), 46); return s; });
  // 84 "patas" — low close on the little paws trotting
  at(110.22, 'patas', x => { const s = S.street; const L = x.L + 1.6; putDog(x, s, P.pups[1], mix(-25.6, -17.6, L / 3.5), 27.8, Math.PI / 2, 1, { walk: L * 10, amp: 1, tail: 1, t: x.t, eyes: 'happy', tongue: true }, { frame: false }); const p = P.pups[1].position;
    camAt(x, V(p.x + 3.4, 0.55, p.z - 2.2), V(p.x + 0.2, 0.4, p.z), 40); return s; });
  // 85 "A minha só queria chegar na casa dela." — at grandma's table, the two of them eating, warm golden light; slow pull-back
  at(111.03, 'final', x => { const s = S.kitchen; tint(1.04, 1.0, 0.92); const sa = s.userData.seats; sitAt(x, s, AVO, sa[0]); sitAt(x, s, N, sa[1]); alive(AVO, x.t, 0.6, 1); alive(N, x.t, 0.6, 2); AVO.setFace({ eyes: 'happy', mouth: 'grin', blush: 0.5 }); N.setFace({ eyes: 'happy', mouth: 'laugh' }); talk(N, x.t, 0.6);
    lookTo(AVO, headP(N), 0.7); lookTo(N, headP(AVO), 0.7); s.add(P.plate); P.plate.position.set(2.6, SC.table + 0.02, 3.0); sp(x, s); sparks(x, s, V(0, 6.5, 2.6), { r: 3.0, up: 2.0, amt: 0.5, size: 0.24 });
    AVO.noFrame = true; shot(x, headP(N, -0.8).lerp(headP(AVO, -0.8), 0.35), V(0.15, 0.42, -1), 10.0, 46, { push: -0.06, orb: 0.05 }); return s; });
  const DUR = 114.6; return { SHOTS: SH, DUR }; }
