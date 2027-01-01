  // ======================= PART 2 (29.32 – 54.0 s): gravity switches off; Pipoca floats away =======================
  { const r0 = WU.reset; WU.reset = () => { r0 && r0(); PZ.benches.forEach(B => { B.g.position.set(B.x, 0, B.z); B.g.rotation.set(0, B.ry, 0); }); }; }
  const HB = 3, HOFF = -1.0;                                  // his bench (south side, sunlit) and seat offset; Pipoca floats on his left (+x side)
  const f3 = benchFront(HB, 1);                               // where bench 3 faces
  const s3 = V(1, 0, 0).applyAxisAngle(V(0, 1, 0), bench(HB).ry);  // bench 3 local +x (his left)
  // him seated + belted; returns the belt
  const heroSeat = (x, T_, beltK = 0, belt = true) => { onBench(x, N, HB, HOFF); alive(N, T_); return belt ? beltOn(x, W_, N, P.belts[0], beltK) : null; };
  // Pipoca floating beside him at height h (above the seat) — wriggle amount w
  const dogFloat = (x, T_, h, w = 0.5, extra = V(0, 0, 0)) => { const p = benchP(HB, HOFF + 2.2, SC.seat + h).add(f3.clone().multiplyScalar(0.9)).add(V(0, 0.25 * Math.sin(T_ * 1.8), 0)).add(extra); const d = dogAt(x, W_, p, bench(HB).ry + 0.5 + w * 0.5 * Math.sin(T_ * 6), 1.0 * DOG_SC);
    d.rotation.z = 0.15 * Math.sin(T_ * 2.1) + w * 0.35 * Math.sin(T_ * 7.5); d.rotation.x = w * 0.3 * Math.sin(T_ * 5.3); dogPaddle(T_, 0.5 + 0.5 * w); dogWag(T_, 0.4 + w); return d; };
  // his left hand holding the leash toward the dog (collar on the dog)
  const holdLeash = (x, T_, w = 1, toDog = true) => { N.root.updateMatrixWorld(true); const c = dogCollar(); const hp = N.torso.localToWorld(V(1.8, 0.6, 1.0)); reach(N, N.armL, hp.lerp(c, 0.08), w); return leashOn(x, W_, N, 'L', toDog ? null : undefined, 0.25); };
  // the townspeople belted on benches 4 and 2, slightly lifted, arms drifting
  const townSeat = (x, T_, lift = 0, list = [[WIL, 4, -1.9], [A1, 4, 1.9], [BAK, 2, 0]]) => list.forEach(([c, i, off], j) => { onBench(x, c, i, off); alive(c, T_, 1, j); beltOn(x, W_, c, P.belts[j + 2], 0); c.hip.position.y += 0.12 * lift * (1 + Math.sin(T_ * 2 + j)); weightless(c, T_, 0.3 * lift, j); c.noFrame = true; });
  // loose things drifting up over the plaza (caps + balloons), k = time since gravity went off
  const looseUp = (x, s, T_, k, c0 = V(0, 0, -14), sp = 12) => { P.caps.forEach((cp, i) => { s.add(cp); const a = i * 2.1; cp.position.set(c0.x + Math.cos(a) * sp * (0.3 + (i % 3) * 0.25), 0.3 + k * (1.2 + 0.35 * i) + 0.3 * Math.sin(T_ + i), c0.z + Math.sin(a) * sp * (0.3 + (i % 3) * 0.25)); cp.rotation.set(T_ * 0.6 + i, T_ * 0.4 + i, 0.3 * i); cp.scale.setScalar(1.0); }); };
  const ledShot = (x, n, dir, dist, o = {}) => { led('MINUTO', String(n), '#ffb020'); const tp = towerLed(); shot(x, tp, dir, dist, 44, o); need(x, () => tp.clone(), 'led', { noOcc: true }); return tp; };

  // 29.32 "Ao meio-dia" — the tower clock face: the minute hand clicks onto 12:00 at "dia"
  at(29.32, 'meiodia', x => { const s = W_; sunAt(V(0, 0, 10)); const m = 58 + 2 * springE(seg(x.L, 0.68, 0.95)); WU.setClock(11, Math.min(60, m)); const cp = V(0, 17.2, 12 - 2.4);
    shot(x, cp, V(0.32, -0.28, -1), 8.5, 40, { push: 0.22, orb: 0.05, punch: 0.82, pk: 0.08 }); need(x, () => cp.clone(), 'relogio', { noOcc: true }); return s; });
  // 30.74 "a sirene tocou" — the siren on top of the tower: red beacon flashing, the horns shaking the frame
  at(30.74, 'sirene', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 10)); WU.setClock(12, 0); WU.sirenOn(sm(seg(x.L, 0.0, 0.15)), T_); const sp = V(0, 27.2, 12);
    camAt(x, V(7.5, 21.5, 1.5).lerp(V(6.2, 22.6, 3.2), eio(x.u)), sp, 46); shake(x, 0.05 * sm(seg(x.L, 0.3, 0.5))); tint(1.0, 0.9, 0.9); need(x, () => sp.clone(), 'sirene', { noOcc: true }); x.noBg = true; return s; });
  // 31.87 "Minuto 1." — the LED board flips to MINUTO 1, red siren light washing over it
  at(31.87, 'minuto1', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 10)); WU.setClock(12, 0); WU.sirenOn(1, T_); ledShot(x, 1, V(-0.4, -0.15, -1), 8.5, { push: 0.25, punch: 0.37, pk: 0.06 }); return s; });
  // 32.63 "Tudo começou a flutuar." — on his bench (belted), Pipoca's paws leave the ground, caps rise off the pavement; he looks around, amazed
  at(32.63, 'flutuar', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -18)); WU.setClock(12, 1); const lift = sm(seg(x.L, 0.25, 1.2)); heroSeat(x, T_); weightless(N, T_, 0.35 * lift);
    const d = dogFloat(x, T_, -SC.seat + 0.02 + 2.4 * lift, 0.2 + 0.5 * lift); holdLeash(x, T_, 1); N.setFace(lift < 0.4 ? { eyes: 'normal', mouth: 'smile' } : { eyes: 'wide', mouth: 'o', browUp: 1 }); lookTo(N, dogHead(), 0.4 + 0.4 * lift);
    looseUp(x, s, T_, lift * 1.5, benchP(HB, 0, 0).add(f3.clone().multiplyScalar(-4)), 6); townSeat(x, T_, lift);
    shot(x, headP(N, -1.2).lerp(dogHead(), 0.45), f3.clone().add(s3.clone().multiplyScalar(0.35)).add(V(0, 0.18, 0)), 11.5, 44, { push: 0.14, orb: 0.06 }); needH(x, N); need(x, () => dogHead(), 'pipoca', { noOcc: true }); return s; });
  // 34.19 "Os carros," — the avenue: cars drift up and turn slowly; the tied one strains against its straps
  const FCARS = [[0, -4.5, 47.0, 0.3], [2, 10.5, 49.0, -0.5], [3, -1.0, 56.0, 1.4], [4, 7.5, 58.0, 2.2]];
  at(34.19, 'carros', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 46)); const car = carTied(x, s); car.position.y = 0.12 + 0.06 * Math.sin(T_ * 7); car.rotation.z = 0.03 * Math.sin(T_ * 5);
    FCARS.forEach(([i, cx, cz, ry], j) => { const c = P.cars[i]; s.add(c); const h = 1.6 + 1.1 * j + 1.8 * (x.L + 0.5); c.position.set(cx, h, cz); c.rotation.set(0.25 * Math.sin(T_ * 0.7 + j), ry + 0.25 * (x.L + 1.4), 0.3 * Math.sin(T_ * 0.5 + j * 2)); });
    camAt(x, V(1.0, 2.6, 26.0).lerp(V(1.6, 3.0, 28.0), eio(x.u)), V(2.5, 6.0, 50).lerp(V(2.5, 7.2, 50), eio(x.u)), 54); need(x, () => P.cars[3].position.clone(), 'carro3', { noOcc: true }); x.noLens = true; return s; });
  // 35.07 "os bancos da praça," — empty benches on the west side lift off and tumble slowly
  const FBENCH = [5, 6, 7];
  const floatBenches = (T_, k) => FBENCH.forEach((i, j) => { const B = bench(i); B.g.position.set(B.x, k * (2.2 + 1.2 * j) + 0.2 * Math.sin(T_ * 1.5 + j), B.z); B.g.rotation.set(0.35 * k * Math.sin(T_ * 0.7 + j), B.ry + 0.4 * k * j, 0.3 * k * Math.sin(T_ * 0.9 + j * 2)); });
  at(35.07, 'bancos', x => { const s = W_; const T_ = x.t; sunAt(V(-8, 0, -12)); floatBenches(T_, 0.4 + 0.6 * sm(seg(x.L, 0, 1.2))); looseUp(x, s, T_, 2 + x.L, V(-8, 0, -12), 6);
    camAt(x, V(-1.5, 2.2, -21.0).lerp(V(-2.6, 2.6, -20.0), eio(x.u)), V(-8.5, 3.6, -11).lerp(V(-8.5, 4.6, -11), eio(x.u)), 50); need(x, () => bench(6).g.position.clone().add(V(0, 0.8, 0)), 'banco6', { noOcc: true }); return s; });
  // 36.30 "a água do chafariz" — the fountain: the water peels off the basin in wobbling blobs, the jet breaks into drops
  const bubblesAt = (T_, k, n = 9) => P.bubbles.slice(0, n).forEach((b, i) => { W_.add(b); const a = i * 2.39; const r = 1.2 + (i % 3) * 1.1; const up = Math.max(0, k - i * 0.06); b.position.set(Math.cos(a) * r * (1 + 0.3 * up), 1.0 + up * (2.0 + (i % 4) * 1.4) + 0.2 * Math.sin(T_ * 2 + i), WD.fountain.z + Math.sin(a) * r * (1 + 0.3 * up)); const sc = (0.35 + 0.55 * Math.min(1, up * 1.6)) * (1 + 0.08 * Math.sin(T_ * 6 + i)); b.scale.set(sc * (1 + 0.06 * Math.sin(T_ * 5 + i)), sc * (1 - 0.06 * Math.sin(T_ * 5 + i)), sc); b.visible = up > 0.01; });
  at(36.30, 'agua', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -12)); const k = sm(seg(x.L, 0.0, 1.06)); WU.fJet.visible = false; WU.fWater.visible = k < 0.5; bubblesAt(T_, 0.2 + 1.2 * k);
    camAt(x, V(7.2, 4.6, -5.6).lerp(V(6.2, 5.2, -6.6), eio(x.u)), V(0, 2.6, -12).lerp(V(0, 3.6, -12), eio(x.u)), 48); need(x, () => P.bubbles[0].position.clone(), 'bolha', { noOcc: true }); return s; });
  // 37.36 "em bolhas gigantes." — a giant water bubble drifts in front of him; he pokes it: it wobbles (Pipoca paddles beside)
  at(37.36, 'bolhas', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -18)); heroSeat(x, T_); weightless(N, T_, 0.35); const d = dogFloat(x, T_, 2.4, 0.4); holdLeash(x, T_, 1);
    const b = P.bubbles[0]; s.add(b); const hp = headP(N, -0.5); const drift = eo(seg(x.L, 0, 0.5)); b.position.copy(hp).add(f3.clone().multiplyScalar(1.9)).add(s3.clone().multiplyScalar(-1.6 * (1 - drift) - 0.5)).add(V(0, 0.2 * Math.sin(T_ * 2), 0)); const poke = seg(x.L, 0.55, 1.5); const wob = poke > 0 ? Math.exp(-3 * poke) * Math.sin(poke * 30) : 0; b.scale.set(1.0 + 0.18 * wob, 1.0 - 0.18 * wob, 1.0 + 0.1 * wob); b.visible = true;
    N.root.updateMatrixWorld(true); reach(N, N.armR, b.position.clone().add(f3.clone().multiplyScalar(-1.0)).add(V(0, -0.1, 0)), sm(seg(x.L, 0.35, 0.6))); N.setFace(x.L < 0.6 ? { eyes: 'wide', mouth: 'smallo' } : { eyes: 'happy', mouth: 'laugh' }); lookTo(N, b.position, 0.7);
    shot(x, hp.clone().lerp(b.position, 0.4), f3.clone().add(s3.clone().multiplyScalar(0.6)).add(V(0, 0.1, 0)), 7.6, 44, { push: 0.15, orb: -0.05 }); needH(x, N); if (x.L > 0.35) need(x, () => b.position.clone(), 'bolha', { noOcc: true }); x.blobs.push({ obj: b, center: () => b.position.clone(), r: 0.9, hold: { [N.name]: 'R' } }); return s; });
  // 38.86 "Minuto 3." — LED: MINUTO 3, caps and balloons drifting past the board
  at(38.86, 'minuto3', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 10)); WU.setClock(12, 3); const tp = ledShot(x, 3, V(0.42, 0.12, -1), 9.5, { push: 0.22, punch: 0.06, pk: 0.06 });
    P.balloons.slice(1, 4).forEach((b, i) => { s.add(b); b.position.set(-4.5 + i * 4.0, 4.0 + 1.6 * (x.L + i) + 0.3 * Math.sin(T_ + i), 4.5 - i * 0.8); b.rotation.z = 0.2 * Math.sin(T_ * 2 + i); b.scale.setScalar(1.0); }); return s; });
  // 39.92 "O Pipoca se mexeu tanto" — Pipoca twisting and kicking at the end of the leash; he holds on with both hands
  at(39.92, 'pipoca', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -18)); heroSeat(x, T_); weightless(N, T_, 0.25); const d = dogFloat(x, T_, 3.0, 1.0); dogBark(T_, 0.8); const L = holdLeash(x, T_, 1);
    N.setFace({ eyes: 'wide', mouth: 'grimace', sweat: 1 }); lookTo(N, dogHead(), 0.8); N.torso.rotation.z += 0.08 * Math.sin(T_ * 7.5);
    shot(x, headP(N, -0.6).lerp(dogHead(), 0.5), f3.clone().add(s3.clone().multiplyScalar(0.5)).add(V(0, -0.15, 0)), 9.0, 46, { push: 0.15, orb: 0.07 }); needH(x, N); need(x, () => dogHead(), 'pipoca', { noOcc: true }); return s; });
  // 41.61 "que a coleira escorregou." — close on Pipoca's neck: the collar slides forward over the head and pops off at "escorregou"
  at(41.61, 'coleira', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -18)); heroSeat(x, T_); const d = dogFloat(x, T_, 3.0, 0.8); dogBark(T_, 0.4); N.noFrame = true;
    const D = d.userData; D.collar.visible = false; d.updateMatrixWorld(true); const fw = V(1, 0, 0).applyQuaternion(d.getWorldQuaternion(new THREE.Quaternion())).normalize(); const c0 = dogCollar(), hd = dogHead(); const k = eo(seg(x.L, 0.48, 0.72));
    const cp = c0.clone().lerp(hd.clone().add(fw.clone().multiplyScalar(0.9)), k).add(V(0, -0.9 * seg(x.L, 0.72, 1.3) ** 2, 0)); N.root.updateMatrixWorld(true); reach(N, N.armL, N.torso.localToWorld(V(1.8, 0.6, 1.0)).lerp(c0, 0.08), 1); const L = P.leash; s.add(L); L.position.set(0, 0, 0); L.userData.set(palm(N, 'L'), cp, 0.25 + 0.6 * k);
    const cl_ = L.userData.collar; cl_.visible = true; cl_.position.copy(cp); cl_.quaternion.setFromUnitVectors(V(0, 0, 1), fw); cl_.scale.setScalar(0.62);
    camAt(x, hd.clone().add(fw.clone().multiplyScalar(2.6)).add(f3.clone().multiplyScalar(1.8)).add(V(0, 0.5, 0)).lerp(hd.clone().add(fw.clone().multiplyScalar(2.1)).add(f3.clone().multiplyScalar(1.4)).add(V(0, 0.4, 0)), eio(x.u)), c0.clone().lerp(hd, 0.4), 44); need(x, () => cp.clone(), 'coleira', { noOcc: true }); x.noBg = true; return s; });
  // 42.80 "E ele começou a subir," — Pipoca drifts up out of reach; he strains up against the belt, empty collar dangling from the leash
  const emptyLeash = (x, s, len = 0.9) => { const L = P.leash; s.add(L); L.position.set(0, 0, 0); const a = palm(N, 'L'); const b = a.clone().add(V(0.05, -len, 0.05)); L.userData.set(a, b, 0.0); const cl_ = L.userData.collar; cl_.visible = true; cl_.position.copy(b).add(V(0, -0.35, 0)); cl_.rotation.set(0, 0, 0); cl_.scale.setScalar(0.62); return L; };
  at(42.80, 'subir', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -18)); heroSeat(x, T_); const up = eio(seg(x.L, 0, 1.6)); const d = dogFloat(x, T_, 3.3 + 2.6 * up, 0.9, f3.clone().multiplyScalar(1.0 * up)); P.dog.userData.collar.visible = false; dogBark(T_, 0.6);
    N.root.updateMatrixWorld(true); reach(N, N.armR, headP(N, 1.4).add(s3.clone().multiplyScalar(-1.1)).add(f3.clone().multiplyScalar(0.9)), sm(seg(x.L, 0.05, 0.35))); reach(N, N.armL, N.torso.localToWorld(V(1.6, 0.9, 1.0)), 1); emptyLeash(x, s); N.torso.rotation.x -= 0.18 * sm(seg(x.L, 0.05, 0.35)); N.setFace({ eyes: 'circle', mouth: 'scream', browUp: 1 }); lookTo(N, dogHead(), 0.9);
    shot(x, headP(N, 0).lerp(dogHead(), 0.3), f3.clone().multiplyScalar(0.6).add(s3.clone().multiplyScalar(0.8)).add(V(0, -0.1, 0)), 11.5, 56, { push: 0.06 }); needH(x, N); need(x, () => dogHead(), 'pipoca', { noOcc: true }); return s; });
  // 44.29 "latindo," — level with Pipoca high over the plaza: barking down at us, ears flapping
  const DOGSKY = V(3.5, 16, -17);
  at(44.29, 'latindo', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -14)); const d = dogAt(x, s, DOGSKY.clone().add(V(0, 0.8 * x.L, 0)), Math.PI + 0.3, 1.0 * DOG_SC); P.dog.userData.collar.visible = false; dogBark(T_, 1.2); dogPaddle(T_, 1); dogWag(T_, 1); d.rotation.z = 0.12 * Math.sin(T_ * 3);
    const hd = dogHead(); camAt(x, hd.clone().add(V(-0.8, 0.9, -4.6)).lerp(hd.clone().add(V(-0.6, 0.7, -3.4)), eio(x.u)), hd.clone().add(V(0, -0.3, 0)), 44); need(x, () => dogHead(), 'pipoca', { noOcc: true }); return s; });
  // 45.10 "mexendo as patinhas no ar." — from right below: four little paws paddling against the sky, the clock tower top in the corner
  at(45.10, 'patinhas', x => { const s = W_; const T_ = x.t; const d = dogAt(x, s, DOGSKY.clone().add(V(0, 1.0 + 1.2 * x.L, 0)), Math.PI + 0.3 + 0.25 * x.L, 1.0 * DOG_SC); P.dog.userData.collar.visible = false; dogPaddle(T_ * 1.2, 1.2); dogBark(T_, 0.5); dogWag(T_, 1); d.rotation.x = 0.2 * Math.sin(T_ * 2);
    const hd = dogHead(); const dc = d.position.clone(); camAt(x, dc.clone().add(V(2.4, -4.6, -2.2)).lerp(dc.clone().add(V(1.9, -3.6, -1.6)), eio(x.u)), dc.clone().add(V(0, 0.6, 0)), 54); need(x, () => dc.clone().add(V(0, 0.4, 0)), 'pipoca', { noOcc: true }); x.noBg = true; return s; });
  // 46.74 "Minuto 5." — LED: MINUTO 5 low in the frame; Pipoca, tiny, high above the tower
  at(46.74, 'minuto5', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 10)); WU.setClock(12, 5); led('MINUTO', '5', '#ffb020'); const d = dogAt(x, s, V(3.0, 16 + 2 * x.L, 6), Math.PI, 1.0 * DOG_SC); P.dog.userData.collar.visible = false; dogPaddle(T_, 1);
    camAt(x, V(4.0, 3.0, -7.0).lerp(V(3.8, 3.4, -5.6), eio(x.u)), V(1.8, 11.0, 9).lerp(V(2.0, 12.0, 9), eio(x.u)), 56); need(x, () => towerLed(), 'led', { noOcc: true }); need(x, () => P.dog.position.clone(), 'pipoca', { noOcc: true }); return s; });
  // 47.69 "Ele passou das nuvens." — above the cloud sea: Pipoca pops up through the clouds in a puff (the floating island far behind)
  at(47.69, 'nuvens2', x => { const s = W_; const T_ = x.t; const k = seg(x.L, 0, 1.0); const y = 141 + 17 * eo(k); const d = dogAt(x, s, V(150, y, 60), 0.76, 1.6); P.dog.userData.collar.visible = false; dogPaddle(T_, 1); dogBark(T_, 0.6); d.rotation.z = 0.1 * Math.sin(T_ * 2);
    puff(x, s, V(150, 151, 60), seg(x.L, 0.55, 1.4), 6, { amt: 0.8 }); camAt(x, V(166, 160, 77).lerp(V(163, 158.5, 74), eio(x.u)), V(150, 153.5, 60).lerp(V(150, 155, 60), eio(x.u)), 48); if (x.L > 0.75) need(x, () => dogHead(), 'pipoca', { noOcc: true }); x.noBg = true; return s; });
  // 49.30 "Todo mundo olhou" — the belted neighbours turn their heads to him, sad
  at(49.30, 'olharam', x => { const s = W_; const T_ = x.t; sunAt(V(-4, 0, -18)); heroSeat(x, T_); emptyLeash(x, s); N.noFrame = true; townSeat(x, T_, 0.5); [WIL, A1].forEach((c, j) => { c.noFrame = false; const w = sm(seg(x.L, 0.1 + 0.15 * j, 0.6 + 0.15 * j)); lookTo(c, headP(N, 0), w * 0.9); c.setFace(w > 0.5 ? { eyes: 'sad', mouth: 'frown', browUp: 1 } : { eyes: 'normal', mouth: 'flat' }); });
    const m = headP(WIL, -0.6).lerp(headP(A1, -0.6), 0.5); camAt(x, m.clone().add(V(10.6, 1.3, 4.6)).lerp(m.clone().add(V(9.6, 1.1, 4.4)), eio(x.u)), m.clone().add(V(0, -0.4, 0)), 58); needH(x, WIL); needH(x, A1); return s; });
  // 50.37 "para mim com pena." — him alone: he looks down at the empty collar in his hand, eyes welling up
  at(50.37, 'pena2', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -18)); heroSeat(x, T_); N.root.updateMatrixWorld(true); reach(N, N.armL, N.torso.localToWorld(V(0.6, 1.0, 1.7)), 1); emptyLeash(x, s, 0.5); lookTo(N, palm(N, 'L').add(V(0, -0.6, 0)), 0.7);
    N.setFace(x.L < 0.45 ? { eyes: 'sad', mouth: 'frown' } : { eyes: 'sad', mouth: 'wavy', tears: 1, browUp: 1 }); N.head.rotation.x += 0.05 * Math.sin(T_ * 9) * seg(x.L, 0.5, 0.8);
    faceShot(x, N, 6.4, -0.15, 0.25, 44, { push: 0.18, punch: 0.45, pk: 0.08 }); needH(x, N); return s; });
  // 51.52 "Eu soltei o cinto." — close on his lap: the buckle snaps open at "soltei", his body lifts off the seat
  at(51.52, 'soltei', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -18)); const k = eo(seg(x.L, 0.1, 0.28)); const b = heroSeat(x, T_, k); const bp = b.position.clone(); b.scale.multiplyScalar(1.35);
    N.root.updateMatrixWorld(true); reach(N, N.armR, b.localToWorld(V(-0.4, -0.1, 0.25)), 1 - sm(seg(x.L, 0.5, 0.9))); reach(N, N.armL, b.localToWorld(V(0.3 + 0.7 * k, -0.1 + 0.2 * k, 0.25)), 1 - sm(seg(x.L, 0.5, 0.9))); const lift = sm(seg(x.L, 0.35, 1.25)); N.root.position.y += 1.1 * lift; weightless(N, T_, lift); N.setFace(x.L < 0.4 ? { eyes: 'angry', mouth: 'flat', browW: 1 } : { eyes: 'wide', mouth: 'smallo' });
    if (x.L > 0.12) sparks(x, s, b.localToWorld(V(0.3, 0.1, 0)), { r: 0.4, size: 0.16, amt: 1 - seg(x.L, 0.2, 0.6), up: 0.6, col: '#ffffff' }); N.noFrame = true;
    camAt(x, bp.clone().add(f3.clone().multiplyScalar(3.4)).add(s3.clone().multiplyScalar(0.6)).add(V(0, 3.6, 0)).lerp(bp.clone().add(f3.clone().multiplyScalar(4.6)).add(s3.clone().multiplyScalar(0.5)).add(V(0, 4.0, 0)), eio(x.u)), bp.clone().add(V(0, 0.3 + 1.0 * lift, 0)), 50); need(x, () => bp.clone(), 'cinto', { noOcc: true }); return s; });
  // 52.76 "Minuto 6." — he floats up off the bench and turns in the air toward us; the LED (MINUTO 6) far behind him
  at(52.76, 'minuto6', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -24)); WU.setClock(12, 6); led('MINUTO', '6', '#ffb020'); heroSeat(x, T_, 1, false); const up = eio(seg(x.L, 0, 1.3)); N.root.position.y += 1.1 + 4.2 * up; N.root.rotation.y += Math.PI * up; N.root.position.add(f3.clone().multiplyScalar(-1.5 * up));
    weightless(N, T_, 1); N.setFace(x.L < 0.6 ? { eyes: 'wide', mouth: 'o' } : { eyes: 'angry', mouth: 'smile', browW: 1 }); const L = emptyLeash(x, s);
    const h = headP(N, -0.5); camAt(x, benchP(HB, HOFF, 3.4).add(f3.clone().multiplyScalar(-12)).lerp(benchP(HB, HOFF, 5.4).add(f3.clone().multiplyScalar(-11)), eio(x.u)), h.clone().add(V(0, -1.2, 0)).lerp(towerLed(), 0.12), 50); needH(x, N); need(x, () => towerLed(), 'led', { noOcc: true }); return s; });
