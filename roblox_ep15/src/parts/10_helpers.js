  // ======================= EP15 helpers =======================
  const W_ = S.world, WU = W_.userData, SA = S.sala, SU = SA.userData, TVs = S.tv, TU = TVs.userData;
  const N = C.N, MAY = C.MAYOR, KM = C.KM, BAK = C.BAKER, K = C.kids, A1 = C.A1, A2 = C.A2;
  const R = T.robot, M = T.monster, BB = T.baby;
  const sunAt = (p, k = 0) => { WU.sun.target.position.copy(p); WU.mood(k); };
  const wput = (x, c, px, pz, ry = 0, y = 0) => put(x, W_, c, px, pz, ry, y);
  const tput = (x, Tt, px, pz, ry = 0, y = 0, s = W_) => { s.add(Tt.root); Tt.root.position.set(px, y, pz); Tt.root.rotation.y = ry; Tt.live = true; return Tt; };
  const bp = (Tt, n, off) => { Tt.root.updateMatrixWorld(true); const p = Tt.B[n].getWorldPosition(V(0, 0, 0)); return off ? p.add(off) : p; };
  const idle = (Tt, t, a = 1) => { A.relax(Tt); A.breathe(Tt, t, a); };
  const shake = (x, a, hz = 38) => { camera.position.x += a * Math.sin(x.t * hz) * 0.9; camera.position.y += a * Math.sin(x.t * hz * 1.3 + 1) * 0.9; };
  const confetti = (x, s, p, amt = 1, sz = 6, h = 8) => { const g = FX.conf; s.add(g); g.position.copy(p); g.children.forEach(l => { const ph = (l.userData.ph + x.t * 0.35) % 1; const r = sz * (0.2 + 0.8 * ((l.userData.a * 0.37) % 1)); l.position.set(Math.cos(l.userData.a) * r, h * (1 - ph), Math.sin(l.userData.a) * r); l.rotation.set(x.t * 3 + l.userData.a, x.t * 2, 0); l.scale.setScalar(amt > 0 ? 1.4 : 0.001); l.visible = amt > 0.01; }); };
  const dust = (x, s, p, k, size = 4, amt = 0.8) => puff(x, s, p, k, size, { amt, col: '#d8cfc0', flat: true });
  const splash = (x, s, p, k, sz = 6) => { const g = FX.water; s.add(g); g.position.copy(p); g.children.forEach(d => { const ph = Math.min(1, k * 1.0 + 0.0), r = sz * (0.2 + d.userData.r) * ph * 1.2; const hh = sz * 1.6 * Math.sin(ph * Math.PI) * (0.4 + d.userData.r); d.position.set(Math.cos(d.userData.a) * r, hh, Math.sin(d.userData.a) * r); const sc = sz * 0.22 * (0.5 + d.userData.r) * Math.min(1, 0.2 + k / 0.25) * (1 - 0.5 * ph); d.scale.set(sc, sc * 1.5, sc); d.material.opacity = 0.75 * (1 - ph * 0.7) * Math.min(1, k / 0.2); d.visible = k > 0.03 && k < 1.4; }); };
  const dayAt = (x, s, text, bg, px, pz, a = 0, ry = 0) => { const d = P.day; s.add(d); d.position.set(px, 0, pz); d.rotation.y = ry; d.set(text, bg); const k = springE(seg(x.L, a, a + 0.4)); d.scale.setScalar(Math.max(0.01, k)); return d; };
  // aim of a hero/kid/adult at a world point
  const turnTo = (c, p, w = 1) => { const t = Math.atan2(p.x - c.root.position.x, p.z - c.root.position.z); c.root.rotation.y = mix(c.root.rotation.y, t, w); };
  // character seated in the cockpit (head bone of the robot): hides robot head meshes, cabin follows the bone. Returns the cabin.
  const cabin = (x, c = N, hold = true, w = 1) => { A.headVisible(R, false); R.root.updateMatrixWorld(true); const cb = P.cabin; cb.visible = true; W_.add(cb); A.followHead(cb, R); cb.updateMatrixWorld(true);
    const fl = cb.localToWorld(V(0, -2.85, -0.9)); const e = new THREE.Euler().setFromQuaternion(cb.getWorldQuaternion(new THREE.Quaternion()), 'YXZ'); put(x, W_, c, fl.x, fl.z, e.y, 0); sit15(c, SC.seat, w); c.root.position.y = fl.y; c.noTitan = true; c.allowObst = new Set(['cabine']); c.noFrame = false;
    c.root.updateMatrixWorld(true); if (hold) padHold(x, c); return cb; };
  const padHold = (x, c, sc = 1, off = V(0, 1.0, 1.15)) => { c.root.updateMatrixWorld(true); const pd = P.pad; (c.root.parent || W_).add(pd); pd.scale.setScalar(sc); pd.position.copy(c.torso.localToWorld(off.clone())); pd.rotation.set(-0.45, c.root.rotation.y, 0, 'YXZ'); pd.updateMatrixWorld(true);
    for (const [s_, A_] of [[1, c.armL], [-1, c.armR]]) reach(c, A_, pd.localToWorld(V(s_ * 0.62 * 1, -0.02, -0.34)), 1); return pd; };
  // camera inside the cabin (local coordinates), looking at a local point
  const cabCam = (x, cb, p, l, fov = 50) => { cb.updateMatrixWorld(true); camera.position.copy(cb.localToWorld(p.clone())); camera.lookAt(cb.localToWorld(l.clone())); camera.fov = fov; x.focus = camera.position.distanceTo(cb.localToWorld(l.clone())); };
  const roll = (a) => camera.rotateZ(a);
  const shotH = (x, c, dist, ang = 0, up = 0.05, fov = 42, o = {}) => faceShot(x, c, dist, ang, up, fov, o);
  const hand = (c, side = 'R') => palm(c, side);
  // thought/exclaim bubbles
  const ex = (x, s, c, a, sz = 1.4) => bubble(x, s, FX.ex, headP(c, 1.2), a, sz);
  const qq = (x, s, c, a, sz = 1.4) => bubble(x, s, FX.q, headP(c, 1.2), a, sz);
  const ball = (x, s, obj, p, sc = 1) => { s.add(obj); obj.position.copy(p); obj.scale.setScalar(sc); obj.visible = true; };
  const faceShot = (x, c, dist, ang = 0, up = 0.05, fov = 42, o = {}) => shot(x, headP(c, -0.3), front(c, ang, up), dist, fov, o);
  // titan camera: look at a world point from direction (world dir vector) with live push-in
  const tshot = (x, p, dir, dist, fov = 45, o = {}) => shot(x, p, dir, dist, fov, o);
  const eyeP = Tt => { Tt.root.updateMatrixWorld(true); return Tt.B.head.localToWorld(V(0, 1.3, 2.08)); };
  const faceD = Tt => Tt.B.head.localToWorld(V(0, 1.3, 3.08)).sub(eyeP(Tt)).normalize();
