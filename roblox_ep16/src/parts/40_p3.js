  // ======================= PART 3 (54.0 – 85.72 s): he floats up, through the clouds, finds the mayor's floating barn =======================
  // rotate a character about its body centre (not the feet): somersaults / flying tilt
  const spinC = (c, rx, rz = 0, hc = 2.4) => { const sc = c.root.scale.y; const ctr = c.root.position.clone().add(V(0, hc * sc, 0)); c.root.rotation.x = rx; c.root.rotation.z = rz; c.root.updateMatrixWorld(true); const off = V(0, hc * sc, 0).applyEuler(c.root.rotation); c.root.position.copy(ctr.sub(off)); };
  const P3 = benchP(HB, HOFF, 0);
  // barn helpers (barn-local -> world, lights, doors)
  const barnSet = (on = true, side = 0, front = 0) => { WU.barnLight(on); WU.sideDoor.rotation.y = -1.6 * side; WU.setDoors(front); };
  const bput = (x, c, lx, lz, ry = 0, ly = 0) => { const p = BW(V(lx, ly, lz)); return put(x, W_, c, p.x, p.z, ry, p.y); };
  const bcam = (x, a, b, la, lb, fov = 46) => camAt(x, BW(a).lerp(BW(b), eio(x.u)), BW(la).lerp(BW(lb), eio(x.u)), fov);
  const cageAt = (x, open = 0) => { const cg = P.cage; W_.add(cg); cg.position.copy(BW(BI.cage)); cg.rotation.set(0, 0, 0); cg.scale.setScalar(1.15); cg.userData.setDoor(open); return cg; };
  const boxAt = (x, lid = 0) => { const b = P.box; W_.add(b); b.position.copy(BW(BI.box)); b.rotation.set(0, Math.PI / 2, 0); b.scale.setScalar(1.0); b.userData.lid.rotation.x = -1.9 * lid; b.userData.dent.visible = true; return b; };
  const dogIn = (x, T_, wag = 1, bark = 0, ry = 0) => { const d = dogAt(x, W_, BW(BI.cage).add(V(0, 0.35, 0.2)), ry, DOG_SC); dogWag(T_, wag); dogBark(T_, bark); d.userData.body.position.y = 0.12 * Math.abs(Math.sin(T_ * 7)) * bark; return d; };

  // 54.00 "Eu subi." — from above: he rises off the plaza toward the lens, arms up, the town shrinking below
  at(54.00, 'subi', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -20)); wput(x, N, P3.x, P3.z, bench(HB).ry, 5 + 6 * eo(seg(x.L, 0, 0.9))); weightless(N, T_, 1); pose15(N, 'cheer', 0.6, T_); N.setFace({ eyes: 'wide', mouth: 'grin' }); lookTo(N, camera.position, 0.6); emptyLeash(x, s);
    const h = headP(N, 0); camAt(x, h.clone().add(V(2.0, 7.5, 4.2)).lerp(h.clone().add(V(1.6, 6.0, 3.4)), eio(x.u)), h.clone().add(V(0, -1.2, 0)), 50); needH(x, N); return s; });
  // 54.80 "E pela primeira vez na vida," — high over the town: he opens his arms wide, eyes closed, breathing the wind
  const HIGH = V(20, 62, -30);
  at(54.80, 'primeira', x => { const s = W_; const T_ = x.t; sunAt(V(20, 0, -30)); wput(x, N, HIGH.x, HIGH.z, 0.4, HIGH.y + 0.6 * x.L + bob(T_, 0, 0.5)); weightless(N, T_, 0.5); pose15(N, 'armsOpen', springE(seg(x.L, 0.15, 0.7)), T_); N.setFace(x.L < 0.6 ? { eyes: 'wide', mouth: 'smile' } : { eyes: 'closed', mouth: 'smile', blush: 1 }); N.head.rotation.x -= 0.2 * sm(seg(x.L, 0.6, 1.2));
    faceShot(x, N, 9.5, 0.1, 0.22, 44, { push: 0.16, orb: 0.07 }); needH(x, N); return s; });
  // 56.70 "ser leve" — a slow, happy somersault in the air
  at(56.70, 'leve', x => { const s = W_; const T_ = x.t; sunAt(V(20, 0, -30)); wput(x, N, HIGH.x - 1, HIGH.z + 1, 0.4, HIGH.y + 1.2); const k = eio(seg(x.L, 0.05, 0.92)); weightless(N, T_, 1); pose15(N, 'cheer', 0.5, T_); spinC(N, -Math.PI * 2 * k, 0.15 * Math.sin(T_ * 2)); N.setFace({ eyes: 'happy', mouth: 'laugh' });
    camAt(x, V(HIGH.x + 6.0, HIGH.y + 4.6, HIGH.z + 13.5).lerp(V(HIGH.x + 8.0, HIGH.y + 4.0, HIGH.z + 12.0), eio(x.u)), V(HIGH.x - 1, HIGH.y + 3.8, HIGH.z + 1), 46); needH(x, N, { noOcc: true }); return s; });
  // 57.66 "era a melhor coisa do mundo." — superhero flight over the rooftops, the camera travelling with him; fist up at "mundo"
  at(57.66, 'melhor', x => { const s = W_; const T_ = x.t; sunAt(V(20, 0, -60)); const k = x.L / 1.7; const p = V(24 - 10 * k, 46 + 2 * Math.sin(k * 3), -50 - 26 * k); wput(x, N, p.x, p.z, Math.PI + 0.36, p.y); flyPose(N, T_, 1); spinC(N, 1.1, 0.12 * Math.sin(T_ * 3));
    if (x.L > 1.1) pose15(N, 'fistUp', springE(seg(x.L, 1.12, 1.4)), T_); N.setFace(x.L > 1.15 ? { eyes: 'happy', mouth: 'laugh' } : { eyes: 'happy', mouth: 'grin' }); N.head.rotation.x -= 0.6;
    const h = headP(N, 0); camAt(x, h.clone().add(V(-7.0, 2.4, -9.5)), h.clone().add(V(0.4, -1.4, 0)), 48); needH(x, N, { noOcc: true }); x.noBg = true; return s; });
  // 59.36 "Passei os prédios," — he rises along the tall blue apartment block, waving at a window
  const PRED = V(41, 0, -192);
  at(59.36, 'predios', x => { const s = W_; const T_ = x.t; sunAt(V(30, 0, -192)); const y = 22 + 12 * x.L; wput(x, N, PRED.x - 12.5, PRED.z + 3, -Math.PI / 2 + 0.5, y); weightless(N, T_, 0.7); const g = gestW(x.L, 0.5, 9, 0.3); pose15(N, 'waveR', g, T_); N.setFace({ eyes: 'happy', mouth: 'grin' }); lookTo(N, camera.position, 0.5);
    const h = headP(N, 0); camAt(x, h.clone().add(V(-9.0, -3.2, 9.5)), h.clone().add(V(2.4, 1.6, -1.2)), 54); needH(x, N); need(x, () => V(PRED.x - 9, y + 4, PRED.z), 'predio', { noOcc: true }); return s; });
  // 60.71 "a torre da igreja" — up past the church belfry: he taps the golden bell, it swings
  const BELL = V(64, 36, -67);
  at(60.71, 'igreja', x => { const s = W_; const T_ = x.t; sunAt(V(64, 0, -60)); const y = BELL.y - 3.2 + 3.0 * eio(seg(x.L, 0, 1.0)); wput(x, N, BELL.x - 6.5, BELL.z + 5.0, -1.1, y); weightless(N, T_, 0.6); N.setFace(x.L < 0.45 ? { eyes: 'normal', mouth: 'smallo' } : { eyes: 'happy', mouth: 'grin' });
    const tap = sm(seg(x.L, 0.25, 0.45)) * (1 - sm(seg(x.L, 0.55, 0.8))); N.root.updateMatrixWorld(true); reach(N, N.armR, BELL.clone().add(V(-1.3, -0.3, 0.2)), tap); lookTo(N, BELL, 0.6); const tw = WU.tower.group.children.find(o => o.geometry && o.geometry.type === 'SphereGeometry'); if (tw) tw.rotation.z = x.L > 0.42 ? 0.45 * Math.exp(-2 * (x.L - 0.42)) * Math.sin((x.L - 0.42) * 14) : 0;
    camAt(x, BELL.clone().add(V(-26, -4, 18)).lerp(BELL.clone().add(V(-23, -3, 16)), eio(x.u)), BELL.clone().add(V(-3, 3, 2)), 46); needH(x, N); need(x, () => BELL.clone().add(V(0, 6, 0)), 'torre', { noOcc: true }); return s; });
  // 61.74 "e atravessei as nuvens," — from below the cloud ceiling: he shoots up into it and the cloud swallows him in a puff
  at(61.74, 'atravessei', x => { const s = W_; const T_ = x.t; const k = seg(x.L, 0, 1.4); const y = 128 + 22 * k * k + 4 * k; wput(x, N, 64, 30, 0.5, y); weightless(N, T_, 0.5); pose15(N, 'cheer', 0.8, T_); N.setFace({ eyes: 'squeeze', mouth: 'grin' }); N.root.visible = y < 150;
    if (x.L > 0.8) puff(x, s, V(64, 149, 30), seg(x.L, 0.85, 1.6), 6, { amt: 0.8 }); camAt(x, V(69, 126, 37).lerp(V(68.5, 128, 36), eio(x.u)), V(64, 136, 30).lerp(V(64, 146, 30), eio(seg(x.L, 0.2, 1.2))), 54); if (x.L < 0.8) needH(x, N, { noOcc: true }); x.noBg = true; return s; });
  // 63.37 "molhado e com frio." — above the cloud sea: dripping, hugging himself, shivering, breath clouds
  const ABOVE = V(14, 158, -2);
  at(63.37, 'molhado', x => { const s = W_; const T_ = x.t; wput(x, N, ABOVE.x, ABOVE.z, 0.5, ABOVE.y + 0.3 * x.L); weightless(N, T_, 0.3); pose15(N, 'crossArms', springE(seg(x.L, 0.05, 0.4)), T_); N.root.position.x += 0.04 * Math.sin(T_ * 47); N.head.rotation.z += 0.05 * Math.sin(T_ * 41);
    N.setFace(x.L < 0.7 ? { eyes: 'squeeze', mouth: 'grimace', sweat: 1 } : { eyes: 'tired', mouth: 'wavy', sweat: 1, blush: 1 }); tint(0.85, 0.95, 1.12);
    sparks(x, s, headP(N, -1.8), { r: 1.0, size: 0.14, amt: 1, up: -2.5, col: '#8ad8ff' }); if (x.L > 0.75) puff(x, s, mouthP(N).add(front(N, 0, 0).multiplyScalar(0.6)), seg(x.L, 0.75, 1.4), 0.8, { amt: 0.5 });
    faceShot(x, N, 7.2, 0.15, 0.12, 44, { push: 0.18, orb: -0.05 }); needH(x, N); x.noBg = true; return s; });
  // 64.89 "Minuto 8." — back down at the tower: MINUTO 8 over an empty, floating plaza
  at(64.89, 'minuto8', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 10)); WU.setClock(12, 8); floatBenches(T_, 1); ledShot(x, 8, V(-0.15, -0.35, -1), 8.0, { push: 0.25, orb: 0.06, punch: 0.33, pk: 0.06 }); return s; });
  // 65.90 "Lá em cima, tinha um galpão" — over his shoulder: the floating island and the huge red barn appear ahead of him
  at(65.90, 'laemcima', x => { const s = W_; const T_ = x.t; barnSet(false); sunAt(BW(V(0, 0, 0))); const p = V(6, 199 + 2 * x.L, 34); wput(x, N, p.x, p.z, Math.PI + 0.1, p.y); weightless(N, T_, 0.6); N.setFace({ eyes: 'circle', mouth: 'o', browUp: 1 }); lookTo(N, BW(V(0, 12, 0)), 0.5); N.noFrame = true;
    const h = headP(N, 0); camAt(x, h.clone().add(V(3.2, 3.0, 6.5)).lerp(h.clone().add(V(2.6, 2.6, 5.2)), eio(x.u)), BW(V(0, 10, 0)).lerp(h, 0.12), 46); need(x, () => BW(V(0, 14, 28)), 'galpao', { noOcc: true }); x.noBg = true; return s; });
  // 67.10 "gigante," — low angle on the barn front: the doors, the white trim, the sign; he floats in from the side, tiny next to it
  at(67.10, 'galpao', x => { const s = W_; const T_ = x.t; barnSet(false); sunAt(BW(V(0, 0, 10))); bput(x, N, 10 - 3 * x.L, 44, -2.4, 2.5 + 0.5 * x.L); weightless(N, T_, 0.6); N.setFace({ eyes: 'wide', mouth: 'o' }); lookTo(N, BW(V(0, 14, 28)), 0.6);
    bcam(x, V(14, 2.5, 66), V(12, 3.2, 60), V(0, 13, 26), V(0, 14, 26), 52); need(x, () => BW(V(0, 15.5, 28.7)), 'placa', { noOcc: true }); needH(x, N); x.noBg = true; return s; });
  // 68.39 "flutuando." — from under the island: the rocky underside hanging over the sea of clouds
  at(68.39, 'flutuando', x => { const s = W_; barnSet(false); sunAt(BW(V(0, 0, 0))); const a = 0.9 + 0.35 * x.u; camAt(x, BW(V(Math.sin(a) * 115, -38 + 4 * x.u, Math.cos(a) * 115)), BW(V(0, -10, 0)), 50); need(x, () => BW(V(0, -20, 0)), 'ilha', { noOcc: true }); x.noBg = true; return s; });
  // 69.16 "Lá dentro," — inside: the side door swings open and he steps in, light on his face
  at(69.16, 'dentro', x => { const s = W_; const T_ = x.t; const op = eo(seg(x.L, -0.12, 0.35)); barnSet(true, op); sunAt(BW(V(-20, 0, 16.7))); bput(x, N, -23, 16.2, Math.PI / 2, 0); walkPath(N, x.L, 0.2, 0.8, [BW(V(-23, 0, 0)).x, BW(V(0, 0, 16.2)).z], [BW(V(-15.5, 0, 0)).x, BW(V(0, 0, 16.2)).z]); alive(N, T_); N.setFace({ eyes: 'wide', mouth: 'smallo' }); N.allowObst = new Set(['galpao-parede']);
    bcam(x, V(-8, 4.4, 11.5), V(-9.5, 4.0, 12.5), V(-19, 3.6, 16.4), V(-17, 3.6, 16.4), 48); needH(x, N); return s; });
  // 69.96 "tudo o que a cidade já tinha perdido." — the crane rises: mountains of lost things, balloons under the roof, him tiny in the aisle turning around
  at(69.96, 'tudo', x => { const s = W_; const T_ = x.t; barnSet(true, 1); sunAt(BW(V(0, 0, 0))); bput(x, N, 0, 8, 0.7 * Math.sin(x.L * 1.6), 0); alive(N, T_); N.setFace({ eyes: 'circle', mouth: 'o', browUp: 1 }); N.head.rotation.x -= 0.25;
    bcam(x, V(3.5, 4.0, 19), V(4.5, 10.5, 21), V(0, 4.0, 4), V(0, 5.0, 0), 54); needH(x, N); return s; });
  // 72.26 "Balões de aniversário," — he floats up among the balloons pressed under the roof and boops one
  at(72.26, 'baloes', x => { const s = W_; const T_ = x.t; barnSet(true, 1); sunAt(BW(V(0, 0, 0))); bput(x, N, 2.5, 2.5, 0.4, 6.5 + 1.4 * eio(seg(x.L, 0, 1.0))); weightless(N, T_, 0.7); N.setFace({ eyes: 'happy', mouth: 'grin' });
    const bl = P.balloons[2]; s.add(bl); bl.position.copy(BW(V(1.6, 14.2, 4.6))); bl.scale.setScalar(1.5); const tap = seg(x.L, 0.7, 1.4); bl.position.y += tap > 0 ? 0.35 * Math.exp(-3 * tap) * Math.sin(tap * 18) : 0; N.root.updateMatrixWorld(true); reach(N, N.armR, BW(V(1.9, 12.6, 4.4)), sm(seg(x.L, 0.45, 0.7))); lookTo(N, bl.position, 0.35);
    bcam(x, V(6.0, 5.5, 12.5), V(5.4, 6.2, 11.4), V(2.0, 10.6, 3.5), V(2.0, 11.2, 3.5), 52); needH(x, N); need(x, () => P.balloons[2].position.clone(), 'balao', { noOcc: true }); return s; });
  // 73.71 "pipas," — a kite drifting down from the rafters into his hands
  at(73.71, 'pipas', x => { const s = W_; const T_ = x.t; barnSet(true, 1); bput(x, N, -2, 2, 0.3, 0); alive(N, T_); N.setFace({ eyes: 'happy', mouth: 'smile' }); const kt = P.kites[0]; s.add(kt); const k = eo(seg(x.L, 0, 0.6)); N.root.updateMatrixWorld(true); const hp = N.torso.localToWorld(V(-1.2, 0.9, 1.9)); kt.position.copy(hp.clone().add(V(0.3 * (1 - k), 5.5 * (1 - k) + 0.6, 0.2))); reach(N, N.armR, hp.clone().add(V(-0.6, -0.6, 0)), sm(seg(x.L, 0.3, 0.6))); reach(N, N.armL, hp.clone().add(V(0.6, -0.6, 0)), sm(seg(x.L, 0.3, 0.6))); kt.rotation.set(0.15 * Math.sin(T_ * 2) * (1 - k), 0.3, 0.3 * Math.sin(T_ * 3) * (1 - k)); kt.scale.setScalar(0.85);
    lookTo(N, kt.position, 0.6); shot(x, headP(N, -0.8).lerp(kt.position, 0.4), front(N, -0.45, 0.2), 9.5, 48, { push: 0.15 }); needH(x, N); if (x.L > 0.35) need(x, () => kt.position.clone(), 'pipa', { noOcc: true }); return s; });
  // 74.44 "bonés," — he grabs a cap from a heap and shows it (doesn't put it on)
  at(74.44, 'bones', x => { const s = W_; const T_ = x.t; barnSet(true, 1); bput(x, N, 4, -2, -0.5, 0); alive(N, T_); N.setFace({ eyes: 'happy', mouth: 'grin' }); const cp = P.caps[1]; s.add(cp); N.root.updateMatrixWorld(true); const g = springE(seg(x.L, 0.1, 0.45)); reach(N, N.armR, N.torso.localToWorld(V(-1.7, 0.9 + 0.6 * g, 1.3)), 1); cp.position.copy(palm(N, 'R').add(front(N, 0, 0).multiplyScalar(0.45)).add(V(0, 0.15, 0))); cp.rotation.set(0.5, -0.5 + 0.3 * Math.sin(T_ * 3), 0); cp.scale.setScalar(0.7);
    P.caps.slice(2, 6).forEach((c2, i) => { s.add(c2); c2.position.copy(BW(V(6.2 + (i % 2) * 0.9, 0.35 + Math.floor(i / 2) * 0.5, -3.2 + i * 0.7))); c2.rotation.set(0, i * 1.3, 0); });
    faceShot(x, N, 8.5, -0.25, 0.18, 52, { push: 0.14, punch: 0.2, pk: 0.06 }); needH(x, N); if (x.L > 0.2) need(x, () => P.caps[1].position.clone(), 'bone', { noOcc: true }); x.blobs.push({ obj: cp, center: () => cp.position.clone(), r: 0.45, hold: { [N.name]: 'R' } }); return s; });
  // 75.17 "a dentadura do seu Wilson" — at the shelf: he lifts the lid of a purple box: the dentures!
  at(75.17, 'dentadura', x => { const s = W_; const T_ = x.t; barnSet(true, 1); const b = boxAt(x, eo(seg(x.L, 0.15, 0.55))); bput(x, N, -10.2, 2.2, -Math.PI / 2 + 0.25, 0); alive(N, T_); N.allowObst = new Set(['estante']); N.root.updateMatrixWorld(true); b.updateMatrixWorld(true);
    reach(N, N.armL, b.userData.lid.localToWorld(V(0, 0.15, 0.95)), sm(seg(x.L, 0.0, 0.25)) * (1 - sm(seg(x.L, 0.6, 0.9)))); N.setFace(x.L < 0.5 ? { eyes: 'normal', mouth: 'smallo' } : { eyes: 'wide', mouth: 'o', browUp: 1 }); lookTo(N, b.position, 0.7);
    if (x.L > 0.5) sparks(x, s, b.position.clone().add(V(0, 0.8, 0)), { r: 0.5, size: 0.14, amt: 1 - seg(x.L, 0.6, 1.4), up: 0.5, col: '#ffe9a0' });
    bcam(x, V(-5.4, 5.4, 7.4), V(-6.2, 5.0, 6.6), V(-11.2, 3.9, 2.6), V(-11.6, 3.9, 2.5), 54); needH(x, N); need(x, () => P.box.position.clone().add(V(0, 0.4, 0)), 'caixa', { noOcc: true }); return s; });
  // 76.59 "numa caixinha com etiqueta." — extreme close: the tag "SEU WILSON 1998" turning in the light, the dentures inside
  at(76.59, 'etiqueta', x => { const s = W_; const T_ = x.t; barnSet(true, 1); const b = boxAt(x, 1); b.userData.tag.rotation.y = 0.15 * Math.sin(T_ * 1.5); b.updateMatrixWorld(true); const tp = b.userData.tag.localToWorld(V(0.32, -0.3, 0));
    camAt(x, tp.clone().add(V(1.9, 0.6, -0.1)).lerp(tp.clone().add(V(1.6, 0.5, -0.08)), eio(x.u)), tp.clone().lerp(b.position.clone().add(V(0, 0.4, 0)), 0.3), 40); need(x, () => tp.clone(), 'etiqueta', { noOcc: true }); x.noLens = true; return s; });
  // 78.02 "E no meio de tudo," — the crane drops from the rafters to the middle of the heaps: a golden cage
  at(78.02, 'meio', x => { const s = W_; const T_ = x.t; barnSet(true, 1); cageAt(x); dogIn(x, T_, 0.6, 0, 0); bcam(x, V(1.5, 15.5, 4), V(1.2, 6.5, -1.5), V(0, 1.5, -10), V(0, 2.0, -10), 50); need(x, () => BW(BI.cage).add(V(0, 1.6, 0)), 'gaiola', { noOcc: true }); return s; });
  // 79.26 "o Pipoca," — Pipoca jumps up inside the cage barking, he runs in from the aisle (seen from behind the cage)
  at(79.26, 'pipoca2', x => { const s = W_; const T_ = x.t; barnSet(true, 1); cageAt(x); const d = dogIn(x, T_, 1.4, 1, 0); bput(x, N, 0, 4, Math.PI, 0); walkPath(N, x.L, 0, 0.85, [0, BW(V(0, 0, 4)).z], [0, BW(V(0, 0, -6.2)).z], { run: true }); alive(N, T_); N.setFace({ eyes: 'wide', mouth: 'grin', browUp: 1 });
    if (x.L > 0.6) hearts(x, s, dogHead().add(V(0, 0.8, 0)), 0.9, 1.0); bcam(x, V(-3.6, 4.8, -16.5), V(-3.2, 4.4, -15.6), V(0, 2.4, -6.5), V(0, 2.4, -6.5), 50); needH(x, N); need(x, () => dogHead(), 'pipoca', { noOcc: true }); return s; });
  // 80.21 "preso numa gaiola," — close: he kneels at the bars, Pipoca's paws on the bars, nose to nose through the gap
  at(80.21, 'gaiola', x => { const s = W_; const T_ = x.t; barnSet(true, 1); cageAt(x); const d = dogIn(x, T_, 1.2, 0.3, 0); d.position.z += 1.0; d.userData.body.rotation.z = 0.5; bput(x, N, 0, -6.4, Math.PI, 0); crouch(N, 1); alive(N, T_); N.setFace({ eyes: 'sad', mouth: 'smile', browUp: 1 });
    N.root.updateMatrixWorld(true); reach(N, N.armR, BW(BI.cage).add(V(-0.5, 2.4, 2.4)), 1); reach(N, N.armL, BW(BI.cage).add(V(0.6, 2.0, 2.4)), 1); N.allowObst = new Set(['gaiola']);
    bcam(x, V(4.0, 3.4, -13.0), V(3.5, 3.2, -12.4), V(0, 2.4, -7.0), V(0, 2.4, -7.0), 46); needH(x, N); x.noLens = true; return s; });
  // 81.42 "abanando o rabo." — from inside-behind: the wagging tail in front, his smiling face through the bars
  at(81.42, 'rabo', x => { const s = W_; const T_ = x.t; barnSet(true, 1); cageAt(x); const d = dogIn(x, T_, 2.0, 0.2, 0); d.position.z += 0.6; bput(x, N, 0, -6.6, Math.PI, 0); crouch(N, 1); alive(N, T_); N.setFace({ eyes: 'happy', mouth: 'grin', blush: 1 });
    N.root.updateMatrixWorld(true); reach(N, N.armR, BW(BI.cage).add(V(-0.5, 2.4, 2.4)), 1); reach(N, N.armL, BW(BI.cage).add(V(0.6, 2.0, 2.4)), 1);
    const tl = P.dog.userData.tail; P.dog.updateMatrixWorld(true); const tp = tl.getWorldPosition(V(0, 0, 0)); bcam(x, V(1.0, 2.0, -13.4), V(0.8, 2.1, -12.6), V(0.1, 2.0, -8.2), V(0.1, 2.2, -8.0), 44); needH(x, N); need(x, () => tl.getWorldPosition(V(0, 0, 0)), 'rabo', { noOcc: true }); x.noLens = true; return s; });
  // 82.27 "Na porta, uma placa," — outside the front doors: he looks up at a big sign over the doors
  at(82.27, 'porta', x => { const s = W_; const T_ = x.t; barnSet(false); sunAt(BW(V(0, 0, 28))); bput(x, N, 1.6, 34.5, 0.15, 0); alive(N, T_); N.setFace(x.L < 0.8 ? { eyes: 'normal', mouth: 'flat' } : { eyes: 'wide', mouth: 'o', browUp: 1 }); N.head.rotation.x -= 0.1; N.root.updateMatrixWorld(true); reach(N, N.armR, N.torso.localToWorld(V(-1.3, 4.5, -0.3)), springE(seg(x.L, 0.7, 1.0)));
    bcam(x, V(3.2, 2.2, 45.5), V(2.8, 2.6, 43.8), V(1.0, 7.2, 31), V(0.9, 8.0, 31), 64); needH(x, N); if (x.L > 0.6) need(x, () => BW(V(0, 15.5, 28.7)), 'placa', { noOcc: true }); x.noBg = true; return s; });
  // 84.03 "propriedade do prefeito." — the sign fills the frame; punch-in at "prefeito"
  at(84.03, 'placa', x => { const s = W_; barnSet(false); sunAt(BW(V(0, 0, 28))); const sp = BW(V(0, 15.5, 28.7)); camAt(x, sp.clone().add(V(-3.0, -4.0, 32)).lerp(sp.clone().add(V(-2.2, -3.2, 27)), eio(x.u)), sp.clone(), 50); camera.fov *= 1 - 0.22 * eo(seg(x.L, 0.82, 1.1)); need(x, () => sp.clone(), 'placa', { noOcc: true }); x.noBg = true; return s; });
