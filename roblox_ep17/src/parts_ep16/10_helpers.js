  // ======================= EP16 helpers =======================
  const W_ = S.world, WU = W_.userData, CASA = S.casa, AULA = S.aula;
  const N = C.N, MAY = C.MAYOR, BAK = C.BAKER, A1 = C.A1, A2 = C.A2, WIL = C.WIL, K = C.kids;
  const sunAt = (p, k = 0) => { WU.sun.target.position.copy(p); WU.mood(k); };
  const wput = (x, c, px, pz, ry = 0, y = 0) => put(x, W_, c, px, pz, ry, y);
  const shake = (x, a, hz = 38) => { camera.position.x += a * Math.sin(x.t * hz) * 0.9; camera.position.y += a * Math.sin(x.t * hz * 1.3 + 1) * 0.9; };
  const confetti = (x, s, p, amt = 1, sz = 6, h = 8) => { const g = FX.conf; s.add(g); g.position.copy(p); g.children.forEach(l => { const ph = (l.userData.ph + x.t * 0.35) % 1; const r = sz * (0.2 + 0.8 * ((l.userData.a * 0.37) % 1)); l.position.set(Math.cos(l.userData.a) * r, h * (1 - ph), Math.sin(l.userData.a) * r); l.rotation.set(x.t * 3 + l.userData.a, x.t * 2, 0); l.scale.setScalar(amt > 0 ? 1.4 : 0.001); l.visible = amt > 0.01; }); };
  const dust = (x, s, p, k, size = 4, amt = 0.8) => puff(x, s, p, k, size, { amt, col: '#d8cfc0', flat: true });
  const splash = (x, s, p, k, sz = 6) => { const g = FX.water; s.add(g); g.position.copy(p); g.children.forEach(d => { const ph = Math.min(1, k * 1.0 + 0.0), r = sz * (0.2 + d.userData.r) * ph * 1.2; const hh = sz * 1.6 * Math.sin(ph * Math.PI) * (0.4 + d.userData.r); d.position.set(Math.cos(d.userData.a) * r, hh, Math.sin(d.userData.a) * r); const sc = sz * 0.22 * (0.5 + d.userData.r) * Math.min(1, 0.2 + k / 0.25) * (1 - 0.5 * ph); d.scale.set(sc, sc * 1.5, sc); d.material.opacity = 0.75 * (1 - ph * 0.7) * Math.min(1, k / 0.2); d.visible = k > 0.03 && k < 1.4; }); };
  const turnTo = (c, p, w = 1) => { const t = Math.atan2(p.x - c.root.position.x, p.z - c.root.position.z); c.root.rotation.y = mix(c.root.rotation.y, t, w); };
  const shotH = (x, c, dist, ang = 0, up = 0.05, fov = 42, o = {}) => faceShot(x, c, dist, ang, up, fov, o);
  const hand = (c, side = 'R') => palm(c, side);
  const ex = (x, s, c, a, sz = 1.4) => bubble(x, s, FX.ex, headP(c, 1.2), a, sz);
  const qq = (x, s, c, a, sz = 1.4) => bubble(x, s, FX.q, headP(c, 1.2), a, sz);
  const faceShot = (x, c, dist, ang = 0, up = 0.05, fov = 42, o = {}) => shot(x, headP(c, -0.3), front(c, ang, up), dist, fov, o);
  const need = (x, p, name, o = {}) => { (x.need ||= []).push({ p, name, ...o }); };
  const needH = (x, c, o = {}) => need(x, () => headP(c, -0.25), c.name, { own: c.root, ...o });
  const hDance = (c, t, amt = 1, ph = 0) => { const b = t * 6.4 + ph, s = Math.sin(b); c.hip.position.y += 0.14 * Math.abs(Math.sin(b)) * amt; c.torso.rotation.z += 0.09 * s * amt; c.torso.rotation.y += 0.12 * Math.sin(b * 0.5) * amt; c.head.rotation.z += 0.12 * Math.sin(b + 0.7) * amt;
    c.root.updateMatrixWorld(true); reach(c, c.armR, c.torso.localToWorld(V(-1.85, 1.7 + 1.05 * s, 0.6)), amt); reach(c, c.armL, c.torso.localToWorld(V(1.85, 1.7 - 1.05 * s, 0.6)), amt); for (const L of [c.legR, c.legL]) if (L.knee) L.knee.rotation.x += 0.18 * Math.abs(Math.sin(b)) * amt; };

  const needP = (x, obj, name, dy = 0, o = {}) => need(x, () => { obj.updateMatrixWorld(true); return obj.getWorldPosition(V(0, 0, 0)).add(V(0, dy, 0)); }, name, { noOcc: true, ...o });
  const I0 = V(0, 196, -40); const BW = p => I0.clone().add(p);                         // barn-local -> world (barn sits at the island origin)
  const bob = (t, ph = 0, a = 1) => a * (0.35 * Math.sin(t * 1.7 + ph) + 0.15 * Math.sin(t * 2.9 + ph * 1.7));
  // floating person: weightless body (legs relaxed and a bit bent, arms drifting up/out), slow tumble; amt 0..1
  const weightless = (c, t, amt = 1, ph = 0) => { if (amt <= 0) return; c.root.updateMatrixWorld(true); const s1 = Math.sin(t * 2.2 + ph), s2 = Math.sin(t * 1.6 + ph + 1);
    reach(c, c.armR, c.torso.localToWorld(V(-1.7 - 0.2 * s1, 2.9 + 0.35 * s1, 0.5)), amt); reach(c, c.armL, c.torso.localToWorld(V(1.7 + 0.2 * s2, 2.9 + 0.35 * s2, 0.5)), amt);
    c.legR.piv.rotation.x += (0.25 + 0.2 * s1) * amt; c.legL.piv.rotation.x += (-0.15 - 0.2 * s1) * amt; if (c.legR.knee) c.legR.knee.rotation.x += (0.5 + 0.2 * s2) * amt; if (c.legL.knee) c.legL.knee.rotation.x += (0.35 - 0.2 * s2) * amt;
    c.head.rotation.x += -0.1 * amt; c.torso.rotation.z += 0.05 * s2 * amt; };
  // superhero-ish happy flight: one arm forward-up, the other back, legs together and back
  const flyPose = (c, t, amt = 1) => { if (amt <= 0) return; c.root.updateMatrixWorld(true); reach(c, c.armR, c.torso.localToWorld(V(-1.2, 3.4 + 0.15 * Math.sin(t * 3), 1.4)), amt); reach(c, c.armL, c.torso.localToWorld(V(1.8, 2.6 + 0.2 * Math.sin(t * 3 + 1), 0.4)), amt);
    c.legR.piv.rotation.x += (0.35 + 0.18 * Math.sin(t * 4)) * amt; c.legL.piv.rotation.x += (0.2 - 0.18 * Math.sin(t * 4)) * amt; if (c.legR.knee) c.legR.knee.rotation.x += 0.45 * amt; if (c.legL.knee) c.legL.knee.rotation.x += 0.3 * amt; };
  // dog: placed in scene, facing angle ry (dog looks along local +x => yaw = ry - PI/2 so ry is the heading like characters)
  const DOG_SC = 0.8; const dogAt = (x, s, p, ry = 0, sc = DOG_SC) => { const d = P.dog; s.add(d); d.position.copy(p); d.rotation.set(0, ry - Math.PI / 2, 0); d.scale.setScalar(sc); return d; };
  const dogWag = (t, a = 1) => { const D = P.dog.userData; D.tail.rotation.x = 0.7 * a * Math.sin(t * 16); D.tail.rotation.z = 0.15 * a; };
  const dogPaddle = (t, a = 1) => { const D = P.dog.userData; D.legs.forEach((l, i) => { l.rotation.z = a * 0.75 * Math.sin(t * 11 + (i % 2) * Math.PI + (i > 1 ? 0.6 : 0)); }); };
  const dogBark = (t, a = 1) => { const D = P.dog.userData; const b = Math.max(0, Math.sin(t * 9)); D.hd.rotation.z = a * (0.25 * b - 0.05); };
  const dogHead = () => { P.dog.updateMatrixWorld(true); return P.dog.userData.hd.getWorldPosition(V(0, 0, 0)); };
  const dogCollar = () => { P.dog.updateMatrixWorld(true); return P.dog.userData.collar.getWorldPosition(V(0, 0, 0)); };
  // leash from a hand to the collar (on the dog) or to the loose collar (after it slipped)
  const leashOn = (x, s, c, side = 'L', to = null, sag = 0.5) => { const L = P.leash; s.add(L); L.position.set(0, 0, 0); L.userData.collar.visible = false; const a = palm(c, side); L.userData.set(a, to || dogCollar(), sag); return L; };
  // seat belt over a seated lap (between the thighs' midpoints, just above them); opened by k
  const beltOn = (x, s, c, b, k = 0) => { c.root.updateMatrixWorld(true); const m = V(0, 0, 0); for (const L of [c.legR, c.legL]) { const a = L.piv.getWorldPosition(V(0, 0, 0)), kn = L.knee.getWorldPosition(V(0, 0, 0)); m.add(a.lerp(kn, 0.42)); } m.multiplyScalar(0.5).add(V(0, 0.52 * c.root.scale.y, 0));
    s.add(b); b.position.copy(m); b.rotation.set(0, c.root.rotation.y, 0); b.scale.setScalar(c.root.scale.y); b.userData.open(k); return b; };
  const led = (top, big, col) => WU.led(top, big, col);
  const towerLed = (k = 0) => V(0, 8.4, 12 - 2.4 - 0.4);           // LED board on the tower's -z face (toward the fountain)
  const flight = (x, c, p0, p1, t0 = 0, t1 = 1) => { const k = eio(seg(x.u, t0, t1)); c.root.position.copy(p0.clone().lerp(p1, k)); };
  const dogWalk = (x, s, L, t0, t1, a, b, sc = DOG_SC) => { const u = seg(L, t0, t1); const k = cl(u); const p = V(a[0] + (b[0] - a[0]) * k, 0, a[1] + (b[1] - a[1]) * k); const ry = Math.atan2(b[0] - a[0], b[1] - a[1]); const d = dogAt(x, s, p, ry, sc); const mv = (L > t0 && L < t1) ? 1 : 0; dogPaddle(L * 1.1, 0.45 * mv); d.userData.body.position.y = 0.05 * Math.abs(Math.sin(L * 11)) * mv; return d; };
  const bench = i => PZ.benches[i];
  // seat a character on plaza bench i at offset `off` along the bench (local x); faces where the bench faces
  const onBench = (x, c, i, off = 0, w = 1) => { const B = bench(i); const p = V(off, 0, 0.12).applyAxisAngle(V(0, 1, 0), B.ry).add(V(B.x, 0, B.z)); put(x, W_, c, p.x, p.z, B.ry, 0); sit15(c, SC.seat, w); c.allowObst = new Set(['banco']); lap(c, w); return c; };
  const benchFront = (i, d = 1, y = 0) => { const B = bench(i); return V(Math.sin(B.ry) * d, y, Math.cos(B.ry) * d); };
  const benchP = (i, off = 0, y = 0) => { const B = bench(i); return V(off, y, 0).applyAxisAngle(V(0, 1, 0), B.ry).add(V(B.x, 0, B.z)); };
