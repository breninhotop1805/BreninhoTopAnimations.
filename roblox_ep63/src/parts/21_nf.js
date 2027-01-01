  // ======================= NOVA FASE helpers =======================
  // NOVA FASE camera: K = [[t, pos, look, fov, {d: seconds of the move, a: orbit rad/s, p: push per s, r: roll}], ...]. Flies to each key in ~0.26 s (explosive start, soft landing) exactly on the word, then keeps drifting. Never stops.
  const cam_ = (x, K) => { for (const k of K) if (k[2].y < 1.35 && !k[5]) { const D_ = k[1].distanceTo(k[2]); if (D_ < 7) { const dy = 0.3 * D_ * Math.tan((k[3] ?? 50) * PI / 360) * cl((7 - D_) / 2); k[2] = k[2].clone().add(V(0, -dy, 0)); k[1] = k[1].clone().add(V(0, -dy * 0.35, 0)); } k[5] = 1; } const A = pose11(K, x.L); if (A.p.y < 0.35 && !x.baixo) A.p.y = 0.35; const vk = x.vk; x.vk = 1; camAt(x, A.p, A.l, A.f); x.vk = vk; if (A.r) camera.rotateZ(A.r); };
  const CAB = (c, dy = 0.62) => { c.root.updateMatrixWorld(true); return c.head.localToWorld(V(0, dy, 0)); };
  const ag = (c, k) => crouch(c, k); // squat
  const olhaPra = (c, p, w = 1) => lookTo(c, p, w);
  // camera keys in ABSOLUTE seconds of the narration
  const k_ = (t, tg, az, d0, h, f = 50, o, d = d0 * (d0 < 3.5 ? 1.2 : d0 < 5.2 ? 1.12 : d0 < 7.5 ? 1.05 : 1)) => { /* eye-level framings lean 9 to 10 degrees up or down, alternating: never three flat close-ups in a row */ if (Math.abs(h) < 0.08 * d && d < 9) { const q = 0.165 * d; h = hsh(Math.round(t * 10), 9) > 0.4 && tg.y - q > 0.7 ? -q : q; } return [t, tg.clone().add(V(Math.sin(az) * d, h, Math.cos(az) * d)), tg, f, o]; };
  const sg = (x, a, b) => sm(seg(x.t, a, b)), lg_ = (x, a, b) => seg(x.t, a, b), pop = (x, a, d = 0.22) => x.t < a ? 0 : eb(seg(x.t, a, a + d));
  const fT = (x, L, dur = 0.13) => { let i = 0; for (let j = 0; j < L.length; j++) if (x.t >= L[j][0]) i = j; const f = L[i][1]; if (!i || x.t >= L[i][0] + dur || L[i][0] <= x.shotT) return f; return { ...f, de: L[i - 1][1], kt: (x.t - L[i][0] + 0.02) / dur }; }; /* v12: the face travels in 4 frames */
  const FG = { ...F, medo: { eyes: 'circle', mouth: 'wavy', brow: -1, sweat: 1 }, berro: { eyes: 'squeeze', mouth: 'wail', brow: -1 }, vesgo: { eyes: 'wide', mouth: 'smallo', look: [0, 1], browUp: 1 }, bico: { eyes: 'angry', mouth: 'puff', brow: 1 }, segura: { eyes: 'squeeze', mouth: 'puff', brow: -1, sweat: 1 }, feliz: { eyes: 'happy', mouth: 'laugh', blush: 0.8 }, manha: { eyes: 'smug', mouth: 'smirk', brow: 0.6 }, dentao: { eyes: 'happy', mouth: 'mega', grin: 0.8 }, brilha: { eyes: 'spark', mouth: 'laugh', browUp: 1 }, tremendo: { eyes: 'sad', mouth: 'grimace', brow: -1, sweat: 1 }, duvida: { eyes: 'wide', mouth: 'flat', brow: [-0.6, 0.8] } };
  const anda = (x, s, c, T0, T1, a, b, o = {}) => ator(x, s, c, a[0], a[1], 0, { a: 0.7, ...o, go: [T0 - (x.t - x.L), T1 - (x.t - x.L), a, b, o.g || { run: 1 }] });
  const cr = (o, x, s) => { s.add(o); o.visible = true; return o; };
  const faisca = (x, s, p, u, o = {}) => { if (u > 0 && u < (o.T ?? 0.9)) sparks(x, s, p, { amt: 1 - u / (o.T ?? 0.9), r: o.r ?? 1.6, ...o }); };
  const mao = (c, side, p, w = 1, o) => { c.root.updateMatrixWorld(true); reach(c, c['arm' + side], p.clone(), w, o); };
  const cz = c => { c.root.updateMatrixWorld(true); return c.head.localToWorld(V(0, 0.62, 0)); };
  const N0 = V(0, 0.62, 0), FN = (x, f, c = nuk, k = 17) => { const T = x.t; c.head.rotation.x += 0.075 * Math.sin(T * 8.3) * Math.sin(T * 2.9); c.head.rotation.y += 0.11 * Math.sin(T * 4.9); c.head.rotation.z += 0.05 * Math.sin(T * 6.1 + 1); fala(c, f, x.t, k); }; void N0;
  FG.doce = { eyes: 'happy', mouth: 'smile', blush: 0.7 }; FG.calma = { eyes: 'normal', mouth: 'smile', blush: 0.5 }; FG.docefala = { eyes: 'happy', mouth: 'open', blush: 0.7 }; FG.choro = { eyes: 'closed', mouth: 'wail', brow: -1, cry: 1 }; FG.vish = { eyes: 'circle', mouth: 'o', browUp: 1 }; FG.dorme = { eyes: 'closed', mouth: 'smallo' };
  const CAM = (x, K) => { const t0 = x.t - x.L; cam_(x, K.map(k => [k[0] - t0, ...k.slice(1)]));  };
  const palido = (c, k) => { c._pal ||= [c.headMesh, c.armR.handMesh, c.armL.handMesh, c.armR.lower, c.armL.lower].filter(Boolean).map(m => { m.material = Array.isArray(m.material) ? m.material.map(q => q.clone()) : m.material.clone(); return m; }).flatMap(m => [].concat(m.material)).map(m => [m, m.emissive ? m.emissive.clone() : null, m.emissiveIntensity]); for (const [m, e, i] of c._pal) if (e) { m.emissive.copy(e).lerp(new THREE.Color('#dfe6ff'), k); m.emissiveIntensity = mix(i, 0.42, k); } c._branco = k; };
  // object held in one fist
  const nas = (x, s, o, c, side, off = V(0, 0, 0), sc = 1, nm) => { s.add(o); o.visible = true; o.scale.setScalar(sc); cola(o, c, side, off); (x.osso ||= {})[nm + 'M'] = 'na mao'; x.ar.add(nm); return o; };
  const bruco = (x, s, c, px, py, pz, ry, o = {}) => { put(x, s, c, 0, 0, 0); c.root.rotation.order = 'YXZ'; c.root.rotation.set(o.rx ?? PI / 2, ry, o.rz || 0); c.root.position.set(px, py, pz); c.airOk = true; c.noStance = true; alive(c, x.t, 0.3); c.voo = o.why || 'caido de bruco no tapete'; return c; };
  // cars that stop for her
  const freada = (x, s, p, u) => { if (u > 0 && u < 1) poeira(x, s, p, u, 2.4, 1.4); };
  const clampA = (a, m) => Math.max(-m, Math.min(m, a));

