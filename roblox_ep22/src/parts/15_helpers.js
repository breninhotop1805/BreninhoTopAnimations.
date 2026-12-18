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
