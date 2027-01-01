  // ======================= PART 1 (0 – 29.32 s) =======================
  // 0.00 "Neste mundo," — HIM walks toward us across the plaza with Pipoca on the leash; clock tower + LED behind; open hand at "mundo"
  at(0.0, 'abertura', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 4)); wput(x, N, 1.0, 7.4, Math.PI); walkPath(N, x.L, 0, 2.2, [1.0, 7.4], [1.0, 2.8]); alive(N, T_);
    const g = gestW(x.L, 0.3, 9, 0.35); pose15(N, 'wave', g, T_); N.setFace(g > 0.3 ? { eyes: 'happy', mouth: 'grin' } : { eyes: 'normal', mouth: 'smile' }); lookTo(N, camera.position, 0.5);
    const d = dogWalk(x, s, x.L, 0, 2.2, [3.3, 7.0], [3.3, 2.4]); dogWag(T_); d.userData.hd.rotation.z = 0.12; leashOn(x, s, N, 'R', null, 0.7);
    shot(x, headP(N, -1.6).lerp(dogHead(), 0.3), V(-0.12, 0.05, -1), 12.5, 44, { push: 0.12, orb: 0.06, punch: 0.3, pk: 0.06 }); needH(x, N); need(x, () => dogHead(), 'pipoca', { noOcc: true }); return s; });
  // 0.90 "uma vez por ano" — calendar on the tower: the page flips from 9 to 10 DEZEMBRO, circled "SEM GRAVIDADE"
  at(0.90, 'umavez', x => { const s = W_; sunAt(V(0, 0, 12)); const cal = P.cal; s.add(cal); cal.position.set(2.55, 5.4, 12); cal.rotation.y = Math.PI / 2; cal.scale.setScalar(0.62);
    cal.set({ top: 'DEZEMBRO', big: '9', col: '#1a1a2a' }, { top: 'DEZEMBRO', big: '10', sub: 'SEM GRAVIDADE', circle: true }, eio(seg(x.L, 0.12, 0.45)));
    shot(x, V(2.6, 5.1, 12), V(1, 0.06, 0.3), 9, 42, { push: 0.3, orb: -0.05 }); need(x, () => V(2.6, 5.2, 12), 'calendario', { noOcc: true }); return s; });
  // 2.10 "a gravidade desliga" — dark room, a big panel GRAVIDADE ON/OFF: a suited hand pulls the lever down at "desliga" (who? we find out later)
  at(2.10, 'alavanca', x => { const s = CASA; const T_ = x.t; const lv = s.userData.lever; const k = eio(seg(x.L, 0.42, 0.62)); lv.userData.set(k); put(x, s, MAY, 6.6, -7.8, -2.88); alive(MAY, T_); MAY.noFrame = true; MAY.setFace({ eyes: 'angry', mouth: 'grin' });
    lv.updateMatrixWorld(true); reach(MAY, MAY.armR, lv.userData.knobW().add(V(0.25, 0.05, 0.25)), sm(seg(x.L, 0.0, 0.3))); tint(0.82, 0.78, 1.0); grade.vig.value = 0.75; flash(x, 0.6, 0.35, 0.2); if (x.L > 0.6) { tint(1.0, 0.7, 0.75); }
    camAt(x, V(4.5, 6.2, -5.0).lerp(V(4.7, 5.9, -5.8), eio(x.u)), V(6.0, 3.9, -11.2), 50); camera.fov *= 1 - 0.14 * eo(seg(x.L, 0.58, 0.85)); need(x, () => CS.lever.clone().add(V(0, 0.6, 0.6)), 'alavanca', { noOcc: true }); return s; });
  // 3.37 "por 10 minutos" — low angle on the tower LED: "10:00"
  at(3.37, 'dezmin', x => { const s = W_; sunAt(V(0, 0, 8)); led('SEM GRAVIDADE', '10:00', '#ffb020'); const tp = towerLed(); shot(x, tp, V(0.28, -0.42, -1), 9.5, 44, { push: 0.2, punch: 0.47, pk: 0.07 }); need(x, () => tp.clone(), 'led', { noOcc: true }); return s; });
  // 4.54 "E tudo que passa" — a girl's balloon slips out of her hand and rises; the camera tilts up after it
  at(4.54, 'balao', x => { const s = W_; const T_ = x.t; sunAt(V(-5, 0, 46)); const k0 = K[0]; wput(x, k0, -5, 46, Math.PI - 0.4); alive(k0, T_);
    const up = seg(x.L, 0.18, 1.7); k0.setFace(x.L < 0.25 ? { eyes: 'happy', mouth: 'smile' } : { eyes: 'wide', mouth: 'o', browUp: 1 }); reach(k0, k0.armR, k0.torso.localToWorld(V(-0.9, 3.1 + 0.4 * sm(seg(x.L, 0.2, 0.5)), 1.0)), 1); lookTo(k0, V(-5, 5 + 14 * up, 46.5), sm(seg(x.L, 0.15, 0.5)));
    const b = P.balloons[0]; s.add(b); const bp0 = palm(k0, 'R'); b.position.copy(bp0).add(V(0.3 * up, -0.3 + 22 * up * up + 3 * up, 0.2 * up)); b.rotation.z = 0.2 * Math.sin(T_ * 2); b.scale.setScalar(1.1);
    const bt = b.position.clone().add(V(0, 2.8, 0)); camAt(x, V(-2.6, 3.4, 37.0), headP(k0, -0.4).lerp(bt, eo(seg(x.L, 0.12, 0.7))), 48); need(x, () => b.position.clone().add(V(0, 2.8, 0)), 'balao', { noOcc: true }); if (x.L < 0.2) needH(x, k0); else k0.noFrame = true; x.noBg = x.L > 0.9; return s; });
  // 6.18 "nunca mais volta" — from under the cloud layer: the balloon rises and is swallowed by the clouds
  at(6.18, 'nuvens1', x => { const s = W_; const T_ = x.t; const b = P.balloons[0]; s.add(b); b.scale.setScalar(2.2); const k = seg(x.L, 0, 1.5); b.position.set(146, 128 + 22 * k, 52); b.rotation.z = 0.15 * Math.sin(T_ * 2);
    if (x.L > 1.0) puff(x, s, V(146, 148, 52), seg(x.L, 1.0, 1.58), 5, { amt: 0.7 });
    camAt(x, V(158, 121, 70).lerp(V(157, 123, 68), eio(x.u)), V(147, 140, 51), 50); if (x.L < 1.0) need(x, () => b.position.clone().add(V(0, 6, 0)), 'balao', { noOcc: true }); x.noBg = true; return s; });
  // 7.76 "Hoje, o meu cachorro" — HIM kneels petting Pipoca; Pipoca wags and barks happily at "cachorro"
  at(7.76, 'cachorro', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 4)); wput(x, N, 0.6, 7.2, Math.PI - 0.35); crouch(N, 1); alive(N, T_); dogAt(x, s, V(-1.4, 0, 5.0), 0.45); dogWag(T_, 1.2); dogBark(T_, x.L > 0.95 ? 1 : 0);
    const hd = dogHead(); reach(N, N.armL, hd.clone().add(V(0.1, 0.55 + 0.08 * Math.sin(T_ * 5), 0)), 1); lookTo(N, hd, 0.8); N.setFace({ eyes: 'happy', mouth: 'grin', blush: 1 }); if (x.L > 0.95) hearts(x, s, hd.clone().add(V(0, 0.8, 0)), 0.9, 1.0);
    shot(x, hd.clone().lerp(headP(N, -0.4), 0.5), V(0.2, 0.12, -1), 7.0, 44, { push: 0.14, orb: 0.06, punch: 0.98, pk: 0.08 }); needH(x, N); need(x, () => dogHead(), 'pipoca', { noOcc: true }); return s; });
  // 9.14 "passou das nuvens" — Pipoca paddling in the air, rising into the cloud layer
  at(9.14, 'passou', x => { const s = W_; const T_ = x.t; const k = seg(x.L, 0, 1.3); const d = dogAt(x, s, V(150, 136 + 15 * k, 60), 0.6, 1.0); dogPaddle(T_, 1); dogBark(T_, 1); dogWag(T_, 0.6); d.rotation.z = 0.25 * Math.sin(T_ * 2.5); d.userData.body.rotation.x = 0.2 * Math.sin(T_ * 3);
    if (x.L > 0.8) puff(x, s, V(150, 149, 60), seg(x.L, 0.8, 1.12), 4, { amt: 0.7 }); camAt(x, V(157, 132, 69).lerp(V(156, 135, 67), eio(x.u)), dogHead().add(V(0, -0.5, 0)), 44); if (x.L < 0.85) need(x, () => dogHead(), 'pipoca', { noOcc: true }); x.noBg = true; return s; });
  // 10.26 "Aqui, todo mundo se prepara para esse dia" — the avenue: a man straps his car down, a woman carries a rope coil (travelling)
  const CARP = V(3.5, 0, 46);
  const carTied = (x, s) => { const car = P.cars[1]; s.add(car); car.position.copy(CARP); car.rotation.y = 0; const st = P.straps; s.add(st); st.position.copy(CARP); st.rotation.y = 0; return car; };
  at(10.26, 'prepara', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 44)); carTied(x, s);
    wput(x, A2, 1.6, 50.2, Math.PI); alive(A2, T_); A2.setFace({ eyes: 'squeeze', mouth: 'grimace', sweat: 1 }); A2.allowObst = new Set(['carro', 'cintas']); const pull = 0.5 + 0.5 * Math.sin(T_ * 5); reach(A2, A2.armR, V(1.75, 2.9 - 0.4 * pull, 48.6), 1); reach(A2, A2.armL, V(1.45, 2.3 - 0.4 * pull, 48.8), 1); lookTo(A2, camera.position, 0.5); A2.torso.rotation.x += 0.12 * pull; A2.hip.position.y -= 0.1 * pull;
    wput(x, A1, -8, 54, 0.5); walkPath(A1, x.L, -0.5, 3.0, [-9, 52], [-4.5, 60]); alive(A1, T_); A1.setFace({ eyes: 'normal', mouth: 'smile' }); const rp = P.rope; s.add(rp); A1.root.updateMatrixWorld(true); reach(A1, A1.armL, A1.torso.localToWorld(V(0.7, 1.4, 1.0)), 1); rp.position.copy(palm(A1, 'L')); rp.rotation.set(0, A1.root.rotation.y + Math.PI / 2, 0); A1.noFrame = true;
    camPath(x, V(5.6, 6.4, 38.6), V(4.8, 6.1, 40.0), V(2.2, 3.4, 48.6), V(2.0, 3.6, 48.8), 46); needH(x, A2); need(x, () => V(2.6, 3.7, 46.8), 'carro', { noOcc: true }); return s; });
  // 11.78 "se prepara" — close: he yanks the strap tight (grunt), the car is tied down; satisfied nod
  at(11.78, 'prepara2', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 44)); carTied(x, s);
    wput(x, A2, 1.6, 50.2, Math.PI); alive(A2, T_); A2.allowObst = new Set(['carro', 'cintas']); const yank = springE(seg(x.L, 0.15, 0.5)); reach(A2, A2.armR, V(1.75, 3.1 - 0.7 * yank, 48.6), 1); reach(A2, A2.armL, V(1.45, 2.5 - 0.7 * yank, 48.8), 1); lookTo(A2, camera.position, 0.6); A2.torso.rotation.x += 0.2 * yank; A2.hip.position.y -= 0.18 * yank;
    A2.setFace(x.L < 0.5 ? { eyes: 'squeeze', mouth: 'grimace', sweat: 1 } : { eyes: 'happy', mouth: 'grin' }); if (x.L > 0.7) { const g = gestW(x.L, 0.75, 9, 0.3); A2.torso.rotation.x -= 0.15 * g; }
    faceShot(x, A2, 7.0, 0.35, 0.55, 42, { push: 0.15, orb: 0.06 }); needH(x, A2); return s; });
  // 13.06 "O padeiro amarra cada pão num barbante" — the baker ties a string bow on a loaf; the other loaves are already tied to the rail
  const LOAF_Z = [-2.0, -1.2, -0.4, 0.4, 1.2, 2.0]; const BT = V(-23.8, 2.5, 37.6);
  const breads = (x, s, T_, lift = 0) => { const rl = P.rail; s.add(rl); rl.position.copy(BT); P.loaves.forEach((lf, i) => { s.add(lf); const z = BT.z + LOAF_Z[i]; const fl = lift * (1.1 + 0.2 * Math.sin(T_ * 2 + i)); lf.position.set(BT.x + 0.25, BT.y + 0.22 + fl, z); lf.rotation.set(0, Math.PI / 2 + 0.1 * Math.sin(i * 2.3), 0.05 * Math.sin(T_ * 2 + i) * lift); lf.scale.setScalar(0.85);
      const st = P.strings[i]; s.add(st); const a = lf.position.clone().add(V(0, 0.32, 0)), b = V(BT.x, BT.y + 1.65, z); const L_ = a.distanceTo(b); st.position.copy(a.clone().lerp(b, 0.5)); st.scale.set(1, L_, 1); st.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); }); };
  at(13.06, 'padeiro', x => { const s = W_; const T_ = x.t; sunAt(V(-24, 0, 38)); breads(x, s, T_, 0); wput(x, BAK, -26.5, 37.0, Math.PI / 2); alive(BAK, T_); BAK.allowObst = new Set(['mesa-padaria']);
    const tie = Math.sin(T_ * 9) * (x.L < 0.7 ? 1 : 0); reach(BAK, BAK.armR, V(BT.x + 0.1, BT.y + 0.75 + 0.12 * tie, BT.z - 1.25), 1); reach(BAK, BAK.armL, V(BT.x + 0.1, BT.y + 0.75 - 0.12 * tie, BT.z - 0.15), 1); const pull = springE(seg(x.L, 0.6, 0.85)); BAK.torso.rotation.x += 0.12 - 0.05 * pull; lookTo(BAK, V(BT.x, BT.y + 1.2, BT.z - 0.7), 0.6);
    BAK.setFace(x.L < 0.6 ? { eyes: 'normal', mouth: 'flat', brow: 0.3 } : { eyes: 'happy', mouth: 'grin' }); if (x.L > 0.62) sparks(x, s, V(BT.x + 0.2, BT.y + 0.9, BT.z - 0.7), { r: 0.5, size: 0.18, amt: 1 - seg(x.L, 0.8, 1.2), up: 0.8 });
    shot(x, V(-25.2, 4.6, 37.0), V(1, -0.05, -0.55), 8.4, 44, { push: 0.15, orb: 0.06 }); needH(x, BAK); return s; });
  at(14.27, 'cadapao', x => { const s = W_; const T_ = x.t; sunAt(V(-24, 0, 38)); breads(x, s, T_, 0); wput(x, BAK, -26.5, 37.0, Math.PI / 2); alive(BAK, T_); BAK.allowObst = new Set(['mesa-padaria']); BAK.noFrame = true; BAK.setFace({ eyes: 'happy', mouth: 'smile' });
    camPath(x, V(-17.4, 4.8, 31.4), V(-18.1, 4.6, 32.4), V(-24.4, 3.3, 37.0), V(-24.4, 3.3, 37.8), 42); for (const i of [1, 3]) need(x, () => P.loaves[i].position.clone(), 'pao' + i, { noOcc: true }); return s; });
  // 15.46 "A escola tem cinto de segurança nas cadeiras" — the class seated, each kid belted to the chair (side view under the desks)
  const AS = () => AULA.userData.seats;
  const deskAt = i => { const st = AS()[i]; const o = (AULA.userData.obst || []).find(o => o.name === 'carteira' && Math.abs(o.obj.position.x - st.x) < 0.1 && Math.abs(o.obj.position.z - st.dz) < 0.1); return o && o.obj; };
  { const r0 = AULA.userData.reset; AULA.userData.reset = () => { r0 && r0(); for (const o of AULA.userData.obst || []) if (o.name === 'carteira') o.obj.visible = true; }; }
  const classSeat = (x, s, c, i, w = 1) => { const st = AS()[i]; put(x, s, c, st.x, st.z, Math.PI, 0); sit15(c, SC.seat, w); c.allowObst = new Set(['cadeira', 'mesa', 'carteira']); lap(c, w); return c; };
  const ROW = [[K[0], 4], [K[1], 5], [K[2], 6], [K[3], 7], [K[4], 0], [K[5], 1], [K[6], 2], [K[7], 3]];
  at(15.46, 'escola', x => { const s = AULA; const T_ = x.t; ROW.forEach(([c, i], j) => { classSeat(x, s, c, i); alive(c, T_, 1, j); c.setFace({ eyes: 'normal', mouth: 'smile' }); beltOn(x, s, c, P.belts[j], 0); c.noFrame = true; });
    lookTo(K[1], camera.position, 0.4); K[1].setFace({ eyes: 'happy', mouth: 'grin' }); K[1].noFrame = false; camPath(x, V(-0.3, 8.2, -4.4), V(-0.4, 7.8, -3.4), headP(K[1], -1.3), headP(K[1], -1.3), 44); needH(x, K[1]); return s; });
  // 16.18 "cinto de segurança" — close on a lap: two hands bring the buckle ends together: CLICK
  at(16.18, 'cinto', x => { const s = AULA; const T_ = x.t; const c = K[1]; classSeat(x, s, c, 2); alive(c, T_); const k = 1 - eio(seg(x.L, 0.15, 0.45)); const dk = deskAt(2); if (dk) dk.visible = false; const b = beltOn(x, s, c, P.belts[1], k); b.scale.multiplyScalar(1.45); b.position.y += 0.08; c.setFace({ eyes: 'happy', mouth: 'smile' });
    reach(c, c.armR, b.localToWorld(V(-0.95, -0.2, 0.2)), 1); reach(c, c.armL, b.localToWorld(V(0.35 + 0.65 * k, -0.2 + 0.12 * k, 0.2)), 1); if (x.L > 0.45) sparks(x, s, b.position.clone().add(V(0, 0.3, 0)), { r: 0.4, size: 0.16, amt: 1 - seg(x.L, 0.6, 1.0), up: 0.6, col: '#ffffff' });
    c.noFrame = true; const bp = b.position.clone(); camAt(x, bp.clone().add(V(-0.5, 3.6, -2.6)).lerp(bp.clone().add(V(-0.35, 3.0, -2.1)), eio(x.u)), bp.clone().add(V(0, 0.2, 0.15)), 50); x.noLens = true; need(x, () => P.belts[1].position.clone(), 'cinto', { noOcc: true }); return s; });
  at(17.32, 'cadeiras', x => { const s = AULA; const T_ = x.t; ROW.forEach(([c, i], j) => { classSeat(x, s, c, i); alive(c, T_, 1, j); c.setFace({ eyes: 'normal', mouth: 'smile' }); c.noFrame = true; });
    [8, 9, 10, 11].forEach((i, j) => { const st = AS()[i]; const b = P.belts[j]; s.add(b); b.position.set(st.x, SC.seat + 0.3, st.z - 0.1); b.rotation.set(0, Math.PI, 0); b.scale.setScalar(1.1); b.userData.open(0); });
    camPath(x, V(-9.0, 7.5, 10.4), V(-7.6, 7.0, 10.9), V(-3.5, 1.4, 13.7), V(0.0, 1.4, 13.7), 46); need(x, () => P.belts[1].position.clone(), 'cinto', { noOcc: true }); return s; });
  // 18.18 "E o seu Wilson" — Seu Wilson on a plaza bench, arms crossed, the grumpiest face in town
  const WB = 4; // his bench (south side, faces the fountain and the sun)
  at(18.18, 'wilson', x => { const s = W_; const T_ = x.t; sunAt(V(-4, 0, -2)); onBench(x, WIL, WB, 0.0); alive(WIL, T_); pose15(WIL, 'crossArms', 1, T_); WIL.setFace({ eyes: 'angry', mouth: 'frown', browW: 1 }); WIL.head.rotation.y += 0.25 * sm(seg(x.L, 0.2, 0.6));
    faceShot(x, WIL, 8.0, 0.35, 0.02, 42, { push: 0.14, orb: -0.06 }); needH(x, WIL); return s; });
  // 18.98 "perdeu a dentadura" — warm flashback: he laughs, the dentures pop out of his mouth and float away
  at(18.98, 'perdeu', x => { const s = W_; const T_ = x.t; flashback(); sunAt(V(-4, 0, -2)); onBench(x, WIL, WB, 0.0); alive(WIL, T_); const out = x.L > 0.6; pose15(WIL, 'laugh', out ? 1 - sm(seg(x.L, 0.6, 0.9)) : 1, T_); WIL.setFace(out ? { eyes: 'circle', mouth: 'o' } : { eyes: 'happy', mouth: 'laugh' });
    if (out) startle(WIL, x.L, 0.62, 0.6); const d = P.dent; s.add(d); const k = seg(x.L, 0.6, 1.2); const mp = mouthP(WIL); d.position.copy(mp).add(front(WIL, 0, 0).multiplyScalar(0.4 + 1.2 * eo(k))).add(V(0, 2.2 * k * k + 0.5 * k, 0)); d.rotation.set(0.6 * k, WIL.root.rotation.y + 2 * k, 0.4 * Math.sin(T_ * 4) * k); d.visible = out; if (out) reach(WIL, WIL.armL, d.position.clone().add(V(0, -0.5, 0)), 0.8 * sm(seg(x.L, 0.75, 1.0)));
    if (out) need(x, () => P.dent.position.clone(), 'dentadura', { noOcc: true }); shot(x, headP(WIL, -0.3).lerp(d.position, out ? 0.45 * eo(seg(x.L, 0.6, 1.0)) : 0), front(WIL, 0.3, 0.12), 8.2, 44, { push: 0.1, punch: 0.62, pk: 0.1 }); needH(x, WIL); return s; });
  // 20.17 "em 1998" — the dentures drift up past the clock tower whose LED reads 1998
  at(20.17, 'ano1998', x => { const s = W_; flashback(); sunAt(V(0, 0, 9)); led('ANO', '1998', '#ffb020'); const d = P.dent; s.add(d); const k = seg(x.L, 0, 1.04); d.position.set(1.6, 7.0 + 3.6 * k, 7.0); d.rotation.set(0.4 + 1.5 * k, 2.4 * k, 0.3); d.scale.setScalar(1.25);
    camAt(x, V(4.0, 5.6, -0.5).lerp(V(4.2, 8.0, 0.4), eio(x.u)), V(1.0, 7.8, 8.8).lerp(V(1.2, 9.6, 8.8), eio(x.u)), 38); need(x, () => P.dent.position.clone(), 'dentadura', { noOcc: true }); need(x, () => towerLed(), 'led', { noOcc: true }); return s; });
  // 21.21 "e nunca mais sorriu" — a boy pulls a funny face for him; nothing. Then a close-up: the frown, head shaking at "sorriu"
  at(21.21, 'naosorri', x => { const s = W_; const T_ = x.t; sunAt(V(-4, 0, -2)); onBench(x, WIL, WB, 0.0); alive(WIL, T_); pose15(WIL, 'crossArms', 1, T_); WIL.setFace({ eyes: 'tired', mouth: 'frown' }); const kp = benchP(WB, 3.7).add(benchFront(WB, 1.9)); const k3 = K[3];
    wput(x, k3, kp.x, kp.z, bench(WB).ry - 0.8); alive(k3, T_); pose15(k3, 'handsHead', gestW(x.L, 0.15, 9, 0.3), T_); k3.setFace({ eyes: 'squeeze', mouth: 'grin', tongue: 1 }); k3.hip.position.y += 0.15 * Math.abs(Math.sin(T_ * 7)); lookTo(WIL, headP(k3), 0.5);
    shot(x, headP(WIL, -0.8).lerp(headP(k3, -0.8), 0.55), benchFront(WB, 1).add(V(0, 0.06, 0)).applyAxisAngle(V(0, 1, 0), 0.25), 10.5, 42, { push: 0.1, orb: 0.05 }); needH(x, WIL); needH(x, k3); return s; });
  at(22.54, 'nuncamais', x => { const s = W_; const T_ = x.t; sunAt(V(-4, 0, -2)); onBench(x, WIL, WB, 0.0); alive(WIL, T_); pose15(WIL, 'crossArms', 1, T_); WIL.setFace({ eyes: 'tired', mouth: 'frown', browW: 0.6 }); if (x.L > 0.32) headShake(WIL, x.L, 0.7 * (1 - seg(x.L, 0.8, 1.0)));
    faceShot(x, WIL, 4.6, 0.12, 0.04, 40, { push: 0.18 }); needH(x, WIL); return s; });
  // 23.54 "Na escola, me chamam de" — the class points and laughs at him standing at the board
  at(23.54, 'zoam', x => { const s = AULA; const T_ = x.t; [[K[2], 1, 'R'], [K[7], 2, 'L'], [K[1], 5, 'R'], [K[0], 6, 'L']].forEach(([c, i, sd], j) => { classSeat(x, s, c, i); alive(c, T_, 1, j); const g = gestW(x.L, 0.08 + 0.1 * j, 9, 0.3); c.root.updateMatrixWorld(true); reach(c, c['arm' + sd], c.torso.localToWorld(V(sd === 'R' ? -0.6 : 0.6, 1.5, 3.0)), g); c.setFace({ eyes: 'happy', mouth: 'laugh' }); c.head.rotation.z += 0.1 * Math.sin(T_ * 7 + j); c.torso.rotation.z += 0.05 * Math.sin(T_ * 7 + j); if (j > 1) c.noFrame = true; });
    camPath(x, V(0.2, 4.6, -9.6), V(0.1, 4.4, -8.4), V(0.0, 3.0, 3.0), V(0.0, 3.0, 3.0), 50); needH(x, K[2]); needH(x, K[7]); return s; });
  // 24.76 "Pena." — close: a white feather drifts down and lands on his top hat; he rolls his eyes up to it
  at(24.76, 'pena', x => { const s = AULA; const T_ = x.t; put(x, s, N, 0.5, -5.2, 0); alive(N, T_); N.setFace(x.L < 0.4 ? { eyes: 'normal', mouth: 'flat' } : { eyes: 'tired', mouth: 'frown' }); N.head.rotation.x += -0.12 * sm(seg(x.L, 0.3, 0.6));
    const f = P.feather; s.add(f); const k = seg(x.L, 0, 0.42); const top = headP(N, 0.98); f.position.copy(top).add(V(0.9 * (1 - k) * Math.cos(k * 9), 1.5 * (1 - k), 0.3 * (1 - k))); f.rotation.set(-1.45 + 0.3 * Math.sin(k * 8) * (1 - k), 0.5, 0.25 * Math.sin(k * 10) * (1 - k)); f.scale.setScalar(1.6);
    shot(x, headP(N, 0.5), front(N, 0.2, 0.12), 6.6, 44, { push: 0.15, punch: 0.42, pk: 0.1 }); needH(x, N); need(x, () => P.feather.position.clone(), 'pena', { noOcc: true }); return s; });
  // 25.40 "Eu sou o mais leve da turma" — he steps onto a bathroom scale in front of the class; the needle barely moves
  at(25.40, 'balanca', x => { const s = AULA; const T_ = x.t; const sc = P.scale; s.add(sc); sc.position.set(0.5, 0, -4.6); const on = sm(seg(x.L, 0.15, 0.55)); put(x, s, N, 0.5, -6.3, 0); walkPath(N, x.L, 0, 0.55, [0.5, -6.3], [0.5, -4.6]); alive(N, T_); N.root.position.y = 0.3 * on; N.allowObst = new Set(['balanca']);
    sc.userData.set(0.02 + 0.01 * Math.sin(T_ * 9) * on); N.setFace({ eyes: 'normal', mouth: 'smallo' }); N.head.rotation.x += 0.35 * on; [[K[1], 5], [K[2], 6]].forEach(([c, i], j) => { classSeat(x, s, c, i); alive(c, T_, 1, j); c.setFace({ eyes: 'happy', mouth: 'grin' }); c.noFrame = true; });
    shot(x, headP(N, -1.6), V(0.5, 0.18, 1), 9.0, 44, { push: 0.12, orb: 0.05 }); needH(x, N); return s; });
  at(26.09, 'ponteiro', x => { const s = AULA; const T_ = x.t; const sc = P.scale; s.add(sc); sc.position.set(0.5, 0, -4.6); put(x, s, N, 0.5, -4.6, 0, 0.3); alive(N, T_); N.noFrame = true; sc.userData.set(0.02 + 0.012 * Math.sin(T_ * 7));
    const dp = sc.userData.dial(); camAt(x, dp.clone().add(V(0.15, 2.0, 1.25)).lerp(dp.clone().add(V(0.05, 1.5, 0.9)), eio(x.u)), dp, 40); need(x, () => sc.userData.dial(), 'balanca', { noOcc: true, box: [-0.86, 0.86, -0.6, 0.9] }); x.noLens = true; return s; });
  // 27.02 "No futebol," — the school pitch: he dribbles the ball, happy
  const FC = V(0, 0, 262);
  at(27.02, 'futebol', x => { const s = W_; const T_ = x.t; sunAt(FC); wput(x, N, -6, FC.z + 6, 0.9); walkPath(N, x.L, 0, 2.0, [-6, FC.z + 6], [2, FC.z + 9.4], { run: 1 }); alive(N, T_); N.setFace({ eyes: 'happy', mouth: 'grin' });
    const b = P.ball; s.add(b); b.scale.setScalar(0.55); N.root.updateMatrixWorld(true); const fp = N.root.position.clone().add(front(N, 0, 0).multiplyScalar(1.3)); b.position.set(fp.x, 0.55 + 0.25 * Math.abs(Math.sin(T_ * 6)), fp.z); b.rotation.x = T_ * 8;
    const k1 = K[1]; wput(x, k1, 8, FC.z + 6, -1.6); walkPath(k1, x.L, 0, 2.0, [8, FC.z + 6], [4.5, FC.z + 9], { run: 1 }); alive(k1, T_); k1.setFace({ eyes: 'angry', mouth: 'grin' }); k1.noFrame = true;
    shot(x, headP(N, -1.6), V(0.25, 0.12, 1), 12, 46, { push: 0.1 }); needH(x, N); return s; });
  // 27.87 "qualquer empurrão" — the big kid taps him with a shoulder...
  at(27.87, 'empurrao', x => { const s = W_; const T_ = x.t; sunAt(FC); const P0 = V(0.5, 0, FC.z + 8); wput(x, N, P0.x, P0.z, 1.3); alive(N, T_); N.setFace(x.L < 0.45 ? { eyes: 'happy', mouth: 'smile' } : { eyes: 'circle', mouth: 'o' });
    const k1 = K[1]; const hit = sm(seg(x.L, 0.2, 0.45)); wput(x, k1, P0.x + 3.6 - 1.15 * hit, P0.z - 0.4, -1.45); alive(k1, T_); k1.setFace({ eyes: 'normal', mouth: 'smirk' }); k1.torso.rotation.z += -0.2 * hit; k1.noCollide = new Set([N.name]); N.noCollide = new Set([k1.name]);
    const push = eo(seg(x.L, 0.42, 0.82)); N.root.position.x -= 1.8 * push; N.root.rotation.z = 0.35 * push; N.torso.rotation.x -= 0.3 * push; pose15(N, 'scared', push, T_);
    shot(x, V(P0.x + 1.0 - 1.6 * push, 3.2, P0.z - 0.2), V(0.12, 0.08, 1), 16.5, 44, { push: 0.12 }); needH(x, N); needH(x, k1); return s; });
  // 28.69 "me derruba." — ...and he flies 6 m backwards, tumbling, and lands flat on the grass (dust)
  at(28.69, 'derruba', x => { const s = W_; const T_ = x.t; sunAt(FC); const P0 = V(-1.3, 0, FC.z + 8); const k = seg(x.L, 0, 0.5); const land = x.L > 0.5;
    wput(x, N, P0.x - 7 * eo(k), P0.z, 1.3); N.root.position.y = land ? 0.55 : 0.55 + 3.2 * Math.sin(Math.PI * k); N.root.rotation.set(-1.45 * eio(k), 1.3, 0, 'YXZ'); pose15(N, 'scared', 1, T_); N.setFace(land ? { eyes: 'closed', mouth: 'wavy' } : { eyes: 'circle', mouth: 'scream' }); N.noCollide = new Set(); N.allowObst = new Set(['campo']);
    if (land) { dust(x, s, V(P0.x - 7, 0.2, P0.z), seg(x.L, 0.5, 0.62), 3.5); shake(x, 0.18 * (1 - seg(x.L, 0.5, 0.62))); }
    const lk = N.root.position.clone().add(V(-2.0 * eio(k), 1.2, 0)); camAt(x, V(P0.x - 4.2, 3.0, P0.z + 11.5), lk, 50); need(x, () => N.root.position.clone().add(V(-2.0 * eio(seg(x.L, 0, 0.5)), 1.2, 0)), 'heroi', { noOcc: true }); return s; });
