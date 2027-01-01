  // ======================= EP32 helpers =======================
  const { nuk, otto, pir, rai, pug, men, mul, vis } = C; const { sal: SL, gal: GL, maq: MQ, rua: RU, ofi: OF } = S; const TAU = Math.PI * 2; const PI = Math.PI;
  const hsh = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  const happy = { eyes: 'happy', mouth: 'grin' }, calm = { eyes: 'normal', mouth: 'smile' };
  const reachT = (c, side, tp, w = 1, o = {}) => { c.root.updateMatrixWorld(true); reach(c, c['arm' + side], c.torso.localToWorld(tp.clone()), w, o); };
  const reachH = (c, side, tp, w = 1, o = {}) => { c.root.updateMatrixWorld(true); reach(c, c['arm' + side], c.head.localToWorld(tp.clone()), w, o); };
  const pinch = (x, t0, amt = 0.14) => { camera.fov *= 1 - amt * eo(seg(x.L, t0, t0 + 0.22)); };
  const camFly = (x, K, o = {}) => { const n = K.length; const a = o.t0 ?? 0, b = o.t1 ?? x.d; let u = seg(x.L, a, b); u = o.ease ? o.ease(u) : (o.lin ? u : mix(u, sm(u), 0.65)); const pc = new THREE.CatmullRomCurve3(K.map(k => k[0]), false, 'centripetal'), lc = K.map(k => k[1]); const p = n === 2 ? K[0][0].clone().lerp(K[1][0], u) : pc.getPoint(u); const f = u * (n - 1), i = Math.min(n - 2, Math.floor(f)), q = f - i; const l0 = lc[Math.max(0, i - 1)], l1 = lc[i], l2 = lc[i + 1], l3 = lc[Math.min(n - 1, i + 2)]; const cr = k => 0.5 * ((2 * l1[k]) + (-l0[k] + l2[k]) * q + (2 * l0[k] - 5 * l1[k] + 4 * l2[k] - l3[k]) * q * q + (-l0[k] + 3 * l1[k] - 3 * l2[k] + l3[k]) * q * q * q); const l = n === 2 ? l1.clone().lerp(l2, u) : V(cr('x'), cr('y'), cr('z')); camAt(x, p, l, mix(K[i][2] ?? 42, K[i + 1][2] ?? 42, q)); return u; };
  const keyL = (s, p, i = 30, col = '#ffd8a0', d = 22) => { const l = P.key; s.add(l); l.position.copy(p); l.intensity = i; l.color.set(col); l.distance = d; }; const keyM = (s, p, i = 30, col = '#a8e0ff', d = 24) => { const l = P.key2; s.add(l); l.position.copy(p); l.intensity = i; l.color.set(col); l.distance = d; };
  const setP = (o, p, rx = 0, ry = 0, rz = 0, sc = 1) => { o.position.copy(p); o.rotation.set(rx, ry, rz); o.scale.setScalar(sc); return o; };
  const lag = (k, p) => { LAG.now[k] = p.clone(); const o = LAG.old[k]; if (!LAG.k || !o || o.distanceTo(p) > 3) return V(0, 0, 0); return o.clone().sub(p).multiplyScalar(LAG.k).clampLength(0, 1.4); };
  const twoHand = (c, a, b, w = 1, o) => { c.root.updateMatrixWorld(true); reach(c, c.armR, a, w, o); reach(c, c.armL, b, w, o); };
  const cry_ = { eyes: 'sad', mouth: 'wavy', brow: -1, cry: 1 }, sad = { eyes: 'sad', mouth: 'frown', brow: -1 }, scare = { eyes: 'circle', mouth: 'scream', brow: -1 }, cold = t => ({ eyes: 'squeeze', mouth: Math.sin(t * 38) > 0 ? 'grimace' : 'wavy', brow: -0.8 });
  const IN = s => x => { x.set = s; if (s !== RU) x.indoor = true; if (s.fog) SU.uFog.value.copy(s.fog.color); s.userData.reset(); return s; };
  const sal0 = IN(SL), gal = IN(GL), maq = IN(MQ), rua = IN(RU), ofi = IN(OF); const sal = (x, o = {}) => { const s = sal0(x); if (o.day) s.userData.day(); if (o.est !== false) CRW.place(s); s.userData.ck.set(o.h ?? 0.1); s.userData.pdl.rotation.z = 0.3 * Math.sin(x.t * PI); return s; };
  const stand = (x, s, c, px, pz, ry = 0, y = 0) => { put(x, s, c, px, pz, ry, y); c.gy = y; return c; };
  const goG = (x, s, c, t0, t1, a, b, o = {}) => { stand(x, s, c, a[0], a[1]); const sp = go(c, x.L, t0, t1, a, b, o); plant(c, 0); return sp; };
  const runG = (x, s, c, p, ry, o = {}) => { stand(x, s, c, p.x, p.z, ry, 0); run2(c, x.t * (o.f || 2.0), o.a ?? 1, { lean: 0.22, ...o }); plant(c, 0); return c; };
