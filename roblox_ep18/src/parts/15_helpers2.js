  // ======================= EP18 helpers =======================
  const W_ = S.world, WU = W_.userData, QTO = S.quarto;
  const N = C.N, AMI = C.AMI, MEN = C.MEN, VAL = C.VAL, BOM = C.BOM, DIR = C.DIR, PREF = C.PREF, BRU = C.BRU, K1 = C.K1, K2 = C.K2, K3 = C.K3, K4 = C.K4;
  const HEN = B.hen, CHK = B.chick, OWL = B.owl, GRI = B.grif, DRA = B.dra, ICE = B.ice, CER = B.cer;
  const sunAt = (p, k = 0) => { WU.sun.target.position.copy(p); WU.mood(k); };
  const nightAt = (p, k = 1, m = 0) => { sunAt(p, m); WU.night(k); };
  const wput = (x, c, px, pz, ry = 0, y = 0) => put(x, W_, c, px, pz, ry, y);
  const shake = (x, a, hz = 38) => { camera.position.x += a * Math.sin(x.t * hz) * 0.9; camera.position.y += a * Math.sin(x.t * hz * 1.3 + 1) * 0.9; };
  const confetti = (x, s, p, amt = 1, sz = 6, h = 8) => { const g = FX.conf; s.add(g); g.position.copy(p); g.children.forEach(l => { const ph = (l.userData.ph + x.t * 0.35) % 1; const r = sz * (0.2 + 0.8 * ((l.userData.a * 0.37) % 1)); l.position.set(Math.cos(l.userData.a) * r, h * (1 - ph), Math.sin(l.userData.a) * r); l.rotation.set(x.t * 3 + l.userData.a, x.t * 2, 0); l.material.opacity = amt; l.visible = amt > 0.02; }); };
  const turnTo = (c, p, w = 1) => { const t = Math.atan2(p.x - c.root.position.x, p.z - c.root.position.z); c.root.rotation.y = mix(c.root.rotation.y, t, w); };
  const hand = (c, side = 'R') => palm(c, side);
  const ex = (x, s, c, a, sz = 1.4) => bubble(x, s, FX.ex, headP(c, 1.2), a, sz);
  const qq = (x, s, c, a, sz = 1.4) => bubble(x, s, FX.q, headP(c, 1.2), a, sz);
  const faceShot = (x, c, dist, ang = 0, up = 0.05, fov = 42, o = {}) => shot(x, headP(c, -0.3), front(c, ang, up), dist, fov, o);
  const need = (x, p, name, o = {}) => { (x.need ||= []).push({ p, name, ...o }); };
  const needH = (x, c, o = {}) => need(x, () => headP(c, -0.25), c.name, { own: c.root, ...o });
  const needP = (x, obj, name, dy = 0, o = {}) => need(x, () => { obj.updateMatrixWorld(true); return obj.getWorldPosition(V(0, 0, 0)).add(V(0, dy, 0)); }, name, { noOcc: true, ...o });
  // ---- beasts: put one in the scene (registered for the beast QA: ground, people, obstacles, camera)
  const bput = (x, s, A, px, pz, ry = 0, o = {}) => { x.scene = s; s.add(A.root); A.root.position.set(px, o.y || 0, pz); A.root.rotation.y = ry; x.beasts.push({ A, gy: o.gy ?? (o.y || 0), air: o.air, allow: o.allow, allowObst: o.allowObst, tolUp: o.tolUp, tolDown: o.tolDown, camMin: o.camMin, settle: o.settle }); return A; };
  const bHead = A => { A.root.updateMatrixWorld(true); if (A.R?.bones?.head) return A.R.bones.head.getWorldPosition(V(0, 0, 0)).add(V(0, A.H * (A.key === 'chick' ? 0.08 : 0.05), 0)); if (A.key === 'dra') return A.S.find('Head').getWorldPosition(V(0, 0, 0)); if (A.key === 'ice') return A.S.find('Bone012').getWorldPosition(V(0, 0, 0)); if (A.key === 'cer') { const h = A.heads(); return h[0].add(h[1]).add(h[2]).multiplyScalar(1 / 3); } return A.root.position.clone(); };
  const needB = (x, A, name, o = {}) => need(x, () => bHead(A), name || A.key, { noOcc: true, ...o });
  const zzzB = (x, s, A, amt = 1, sc = 1) => { Zzz(x, s, bHead(A).add(V(0.5 * sc, 0.4 * sc, 0)), amt); FX.zzz.scale.setScalar(sc); };
  const bFace = (A, ang = 0, up = 0.1) => V(Math.sin(A.root.rotation.y + ang), up, Math.cos(A.root.rotation.y + ang));          // direction the beast faces (+ offset angle)
  const bShot = (x, A, dist, ang = 0, up = 0.1, fov = 42, o = {}) => shot(x, bHead(A).add(V(0, o.dy || 0, 0)), bFace(A, ang, up), dist, fov, o);
  // ---- the egg on the pedestal (o: wob 0..1, crack 0..1, open 0..1, glow 0..1)
  const EGG_Y = 2.42; const eggOn = (x, s, o = {}) => { const e = P.egg; s.add(e); const p = PL.egg; const wb = o.wob || 0; e.position.set(p.x, EGG_Y, p.z); e.rotation.set(0.12 * wb * Math.sin(x.t * 19), 0.3, 0.12 * wb * Math.sin(x.t * 23 + 1)); e.userData.crack(o.crack || 0); e.userData.open(o.open || 0);
    if (o.glow) { glowAt(x, s, V(p.x, EGG_Y + 0.9, p.z), o.glow * 0.8, 4.0, '#ffd860'); sparks(x, s, V(p.x, EGG_Y + 0.2, p.z), { r: 1.4, size: 0.22, amt: o.glow, up: 2.4, speed: 0.5 }); } return e; };
  // ---- the calendar in the bedroom: front -> back (flip at a..a+0.35)
  const calShot = (x, fr, bk, a = 0.12, o = {}) => { const s = QTO; const cal = s.userData.cal; const k = eio(seg(x.L, a, a + 0.35)); cal.set(fr, bk, k); const P0 = QT.cal.clone().add(V(0, -0.1, 0.55));
    camPath(x, P0.clone().add(V(0.5, -0.2, 10.4)), P0.clone().add(V(-0.3, 0, 8.4)), P0.clone().add(V(0, -0.15, 0)), P0, 40, { punch: a + 0.3, pk: 0.08 }); if (o.dark) { tint(0.55, 0.62, 0.95); s.userData.warm.intensity = 8; } x.noBg = true; need(x, () => P0.clone(), 'calendario', { noOcc: true }); return s; };
  const DAY = (d, col) => ({ top: 'SEMANA', big: d, size: 120, band: col || '#e8283a' });
  // ---- ice mist (sneeze) from p along dir: k 0..1
  const mist = (x, s, p, dir, k, size = 1) => { const g = FX.mist; s.add(g); g.position.copy(p); g.children.forEach(h => { const ph = (h.userData.ph + k * 0.9) % 1; const d = 12 * size * eo(Math.min(1, k * 1.4)) * (0.3 + 0.7 * ph); const sp = 1.8 * size * ph;
      h.position.copy(dir).multiplyScalar(d).add(V(Math.cos(h.userData.a) * sp, Math.sin(h.userData.a * 1.3) * sp * 0.7, Math.sin(h.userData.a) * sp)); h.scale.setScalar(size * (0.8 + 2.4 * ph)); h.material.opacity = 0.85 * Math.sin(Math.PI * Math.min(1, k * 1.2)) * (1 - 0.5 * ph); h.visible = k > 0 && k < 1; }); };
  // ---- falling snow around a point (box w x h)
  const snow = (x, s, c, amt = 1, w = 30, h = 18) => { const g = FX.snow; s.add(g); g.position.copy(c); g.children.forEach(f => { const ph = (f.userData.ph + x.t * 0.12) % 1; f.position.set(Math.cos(f.userData.a) * w * 0.5 * f.userData.r + 0.6 * Math.sin(x.t + f.userData.a), h * (1 - ph), Math.sin(f.userData.a) * w * 0.5 * ((f.userData.r * 1.7) % 1)); f.scale.setScalar(0.22); f.material.opacity = amt * 0.9; }); };
  const breath = (x, s, c, amt = 1) => steam(x, s, mouthP(c).add(front(c, 0, 0).multiplyScalar(0.3)), amt * 0.6, 0.35);
  // ---- rings (golden crow / purple spell)
  const ringAt = (x, s, r, p, k, rmax, face = V(0, 0, 1), op = 1) => { s.add(r); r.position.copy(p); r.lookAt(p.clone().add(face)); r.scale.setScalar(Math.max(0.01, 0.4 + rmax * eo(k))); r.material.opacity = op * (1 - k) * (k > 0 ? 1 : 0); r.visible = k > 0 && k < 1; };
  // ---- witch on her cloud at p (sitting; facing ry). Returns the cloud
  const witchAt = (x, s, p, ry = 0, o = {}) => { const cl = P.cloud; s.add(cl); cl.position.copy(p); cl.rotation.y = ry; const bob = 0.25 * Math.sin(x.t * 1.6); cl.position.y += bob;
    put(x, s, BRU, p.x, p.z, ry, p.y + bob + cl.userData.seat - 1.2); sit15(BRU, 1.2, 1); BRU.root.position.y = p.y + bob + cl.userData.seat - 1.2; BRU.allowObst = new Set(['nuvem']); BRU.noFrame = !!o.noFrame; alive(BRU, x.t); cl.userData.light.intensity = o.light ?? 40; const fl = P.lamp2; fl.color.set('#d8b8ff'); fl.intensity = 45; fl.distance = 14; fl.position.copy(p).add(V(Math.sin(ry) * 3.5, 5.5, Math.cos(ry) * 3.5)); s.add(fl); return cl; };
  // hide the street tree(s) whose crown is within r of (px, pz) for this shot (restored by the world reset)
  const hideTree = (px, pz, r = 3) => { const v = V(0, 0, 0); W_.traverse(o => { if (!o.isMesh || o.geometry?.type !== 'IcosahedronGeometry' || !o.visible) return; const c = o.material.color; if (!(c.g > c.r && c.g > c.b)) return; o.getWorldPosition(v); if (Math.hypot(v.x - px, v.z - pz) > r || v.y > 14) return; const g = o.parent && o.parent !== W_ ? o.parent : o; if (g.visible) { g.visible = false; WU.hidden.push(g); } g.traverse(m => { if (m.isMesh && m.visible) { m.visible = false; WU.hidden.push(m); } }); }); };
  const hen = (x, s, px, pz, ry, o = {}, b = {}) => { if (o.walk) b = { tolDown: 0.22, ...b }; bput(x, s, HEN, px, pz, ry, b); HEN.pose({ t: x.t, ...o }); return HEN; };
