  // ======================= PART 2 (34.22 – 75.18 s) — the training week + the monster arrives =======================
  const goldN = (x, s, obj, p, a, sc = 1) => { if (x.L < a) return; s.add(obj); obj.position.copy(p); const k = springE(seg(x.L, a, a + 0.35)); obj.scale.setScalar(Math.max(0.01, sc * k)); obj.lookAt(camera.position.x, p.y, camera.position.z); sparks(x, s, p.clone().add(V(0, -1, 0)), { r: 3, size: 0.5, col: '#ffe08a', up: 4, amt: cl(k) }); };
  const PG = (big, band, o = {}) => ({ big, top: 'SEMANA DO MONSTRO', band, size: 120, ...o });
  const ST = WD.statue, SD = WD.stadium, LK = WD.lake;
  const statueHead = () => WU.statueParts.head;
  const headTo = (p, rx = 0, ry = 0, rz = 0) => { const h = statueHead(); h.parent.updateMatrixWorld(true); h.position.copy(h.parent.worldToLocal(p.clone())); h.rotation.set(rx, ry, rz); };
  const SH0 = () => { const b = WU.statueParts.body; b.updateMatrixWorld(true); return b.localToWorld(V(0, 13.0, 0)); };   // statue head centre (world)
  // 34.21 "Na segunda," — the calendar flips to SEGUNDA, HIM beside it pointing, all excited
  at(34.21, 'segunda', x => { const s = TVs; const T_ = x.t; TU.tv('game', T_); calAt(x, s, PG('DOMINGO', '#7a3ad8'), PG('SEGUNDA', '#2a62d8', { circle: true }), eio(seg(x.L, 0.05, 0.3)));
    put(x, s, N, 11.4, -8.9, -0.55); alive(N, T_); N.setFace({ eyes: 'happy', mouth: 'grin' }); const g = gestW(x.L, 0.15, 9); handTo(N, 'R', N.torso.localToWorld(V(-1.9, 2.2, 1.0)).lerp(V(9.6, 6.6, -10.6), 0.5), g); N.head.rotation.y += -0.25 * g; startle(N, x.L, 0.3, 0.35);
    shot(x, V(8.9, 5.0, -10.2), V(0, 0.06, 1), 20.5, 50, { push: 0.12, orb: 0.04 }); needH(x, N); need(x, () => CAL.clone(), 'calendario', { noOcc: true }); return s; });
  // 35.19 "eu fui treinar." — giant training cones on the avenue, the robot shadow-boxes (jab, jab), HIM in the cockpit
  at(35.19, 'treinar', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -40)); tput(x, R, ROB.x, ROB.z, 0); idle(R, T_); A.punch(R, x.L, 0.3, 'R', 0.7); A.punch(R, x.L, 0.62, 'L', 0.7); cabin(x, N, false); padHold(x, N, 1); N.setFace({ eyes: 'happy', mouth: 'grin' });
    [[-12, -36], [12, -28], [-12, -16], [12, -6], [-12, 4], [12, 14]].forEach(([cx, cz], i) => { const c = P.cones[i]; s.add(c); c.position.set(cx, 0, cz); c.scale.setScalar(6); });
    camAt(x, V(9, 7, 24).lerp(V(7, 10, 18), eio(x.u)), V(0, 26, -60), 52); needR(x); return s; });
  // 35.98 "Andei três passos" — three steps toward us: a golden 1, 2, 3 pops on each footfall
  at(35.98, 'passos', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -40)); tput(x, R, 0, -60, 0); const w = A.walkT(R, x.L, 0.0, 1.35, [0, -64], [0, -34], { stride: 20 }); shake(x, 0.12 * A.stomp(R)); const z = R.root.position.z;
    [[0.5, P.n1, -12], [0.85, P.n2, 0], [1.21, P.n3, 12]].forEach(([a, o, dx]) => goldN(x, s, o, V(dx, 52, z + 4), a, 1.5));   /* = the three footfalls of walkT(0..1.35) */
    camAt(x, V(10, 22, 30).lerp(V(8, 24, 24), eio(x.u)), V(0, 32, -46), 56); needR(x); return s; });
  // 37.42 "e caí dentro do lago." — at the lake: a stumble, and SPLASH, face first into the water
  at(37.42, 'lago', x => { const s = W_; const T_ = x.t; sunAt(V(LK.x, 0, LK.z)); tput(x, R, -80, LK.z, -Math.PI / 2); R.allowObst = 'all'; A.walkT(R, x.L, -0.7, 0.25, [-74, LK.z], [-88, LK.z], { stride: 22 }); A.stumble(R, x.L, 0.05, 0.6); const f = seg(x.L, 0.25, 0.85); A.fall(R, f, { dir: 1, angle: 1.5 }); R.root.position.y = -3.5 * eo(seg(x.L, 0.8, 1.2));
    splash(x, s, V(LK.x + 6, 0.3, LK.z), seg(x.L, 0.78, 1.7), 14); shake(x, 0.35 * Math.sin(seg(x.L, 0.8, 1.15) * Math.PI));
    camAt(x, V(-112, 12, 136).lerp(V(-114, 11, 131), eio(x.u)), V(-90 - 14 * eio(f), 23 - 11 * eio(f), 100), 66); if (x.L < 0.6) needR(x); return s; });
  // 38.65 "Na terça," — a big TERÇA sign at the statue plaza; behind the monument the robot cracks its knuckles
  at(38.65, 'terca', x => { const s = W_; const T_ = x.t; sunAt(V(ST.x, 0, ST.z)); dayAt(x, s, 'TERÇA', '#3ab04a', ST.x + 12, ST.z + 34, 0.02, -0.25); tput(x, R, ST.x, ST.z - 13.5, 0); idle(R, T_); R.B.uarmR.rotation.x += -0.6; R.B.farmR.rotation.x += -1.5; R.B.uarmL.rotation.x += -0.6; R.B.farmL.rotation.x += -1.5; R.B.handR.rotation.z += 0.3 * Math.sin(T_ * 9);
    camPath(x, V(ST.x + 20, 8, ST.z + 62), V(ST.x + 18, 9, ST.z + 56), V(ST.x + 10, 11, ST.z + 30), V(ST.x + 8, 10, ST.z + 28), 52); need(x, () => V(ST.x + 12, 7, ST.z + 34), 'placa', { noOcc: true }); return s; });
  // 39.56 "acertei um soco" — the fist comes down on the mayor's monument (impact on "soco")
  at(39.56, 'soco', x => { const s = W_; const T_ = x.t; sunAt(V(ST.x, 0, ST.z)); tput(x, R, ST.x, ST.z - 13.5, 0); R.allowObst = 'all'; idle(R, T_); const tg = SH0().add(V(0, 0.5, -1.0)); const k = A.punchTo(R, 'R', x.L, 0.55, tg);
    const hit = seg(x.L, 0.55, 1.41); if (hit > 0) { const p = SH0().lerp(V(ST.x + 10, 14, ST.z + 34), eo(hit)); p.y += 14 * Math.sin(hit * Math.PI); headTo(p, 6 * hit, 3 * hit, 2 * hit); dust(x, s, SH0(), seg(x.L, 0.55, 1.2), 4); flash(x, 0.55, 0.12, 0.15); }
    shake(x, 0.4 * Math.max(0, 1 - Math.abs(x.L - 0.6) * 4)); camAt(x, V(ST.x + 26, 30, ST.z + 44).lerp(V(ST.x + 22, 31, ST.z + 40), eio(x.u)), V(ST.x, 32, ST.z - 2), 50, { }); needR(x); return s; });
  // 40.97 "na estátua" — the stone head spins through the air (camera follows it)
  at(40.97, 'estatua', x => { const s = W_; const T_ = x.t; sunAt(V(ST.x, 0, ST.z)); const k = seg(x.L + 1.41 - 0.55, 0, 1.6); const p = SH0().lerp(V(ST.x + 10, 1.5, ST.z + 34), k); p.y = mix(SH0().y, 1.6, k * k) + 16 * Math.sin(Math.min(1, k * 1.3) * Math.PI) * (1 - k * 0.2); headTo(p, 6 * k + 2, 3 * k + 1, 2 * k);
    camAt(x, V(ST.x + 30, 16, ST.z + 60), p.clone().add(V(0, 0, 0)), 46); need(x, () => p, 'cabeça-estatua', { noOcc: true }); return s; });
  // 41.59 "do prefeito." — the head lands (THUD) right behind the mayor: jump, hands on his head, scream
  at(41.59, 'prefeito', x => { const s = W_; const T_ = x.t; sunAt(V(ST.x, 0, ST.z)); const k = seg(x.L + 1.03, 0, 1.6); const p = SH0().lerp(V(ST.x + 10, 1.5, ST.z + 34), k); p.y = mix(SH0().y, 1.6, k * k) + 16 * Math.sin(Math.min(1, k * 1.3) * Math.PI) * (1 - k * 0.2); headTo(p, 6 * k + 2, 3 * k + 1, 2 * k);
    const land = seg(x.L, 0.45, 1.0); dust(x, s, V(ST.x + 10, 0.5, ST.z + 34), land, 4); shake(x, 0.3 * (land > 0 ? 1 - land : 0));
    wput(x, MAY, ST.x + 14.5, ST.z + 40, 0.35); alive(MAY, T_); MAY.setFace(x.L < 0.5 ? { eyes: 'normal', mouth: 'smile' } : { eyes: 'circle', mouth: 'scream', sweat: 1 }); startle(MAY, x.L, 0.5, 1.0); pose15(MAY, 'handsHead', gestW(x.L, 0.55, 9), T_);
    faceShot(x, MAY, 9.5, 0.35, 0.1, 44, { push: 0.12, punch: 0.5, pk: 0.15 }); needH(x, MAY); return s; });
  // 42.63 "Na quarta," — the calendar again, page flips to QUARTA (quick, close)
  at(42.63, 'quarta', x => { const s = TVs; TU.tv('game', x.t); calAt(x, s, PG('TERÇA', '#3ab04a'), PG('QUARTA', '#f4a020', { circle: true }), eio(seg(x.L, 0.0, 0.3))); shot(x, CAL.clone().add(V(0, -0.2, 0)), V(-0.12, 0.05, 1), 20, 44, { push: 0.25, orb: -0.08 }); need(x, () => CAL.clone(), 'calendario', { noOcc: true }); return s; });
  // 43.29 "a cidade inteira" — the whole avenue walking toward us with suitcases (each case hanging from a real hand)
  const caseHand = (s, cs, c) => { s.add(cs); c.root.updateMatrixWorld(true); const hp = palm(c, 'R'); cs.position.copy(hp).add(V(0, -1.3, 0)).add(V(Math.cos(c.root.rotation.y), 0, -Math.sin(c.root.rotation.y)).multiplyScalar(-0.45)); cs.rotation.set(0, c.root.rotation.y + Math.PI / 2, 0.04 * Math.sin(c.t || 0)); };
  at(43.29, 'malas', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 30)); const cs = [P.case1, P.case2, P.case3, P.case4];
    [[A1, -2.4, 20, 0], [A2, 3.2, 15, 1], [K[3], -5.2, 9, 2], [BAK, 6.4, 6, 3], [K[4], 0.6, 2, -1]].forEach(([c, px, pz, ci], i) => { wput(x, c, px, pz, 0); walkPath(c, x.L, -2, 3, [px, pz - 5], [px, pz + 3.2]); c.root.updateMatrixWorld(true); reach(c, c.armR, c.torso.localToWorld(V(-1.35, 0.3, 0.1)), 1); c.setFace({ eyes: 'wide', mouth: i % 2 ? 'wavy' : 'smallo', sweat: 1 }); c.noFrame = i > 0; if (ci >= 0) caseHand(s, cs[ci], c); });
    shot(x, V(0.5, 4.6, 20), V(0.1, 0.12, 1), 19, 48, { push: 0.1 }); needH(x, A1); return s; });
  // 44.31 "começou a arrumar as malas," — a car with suitcases piled on the roof: the baker shoves one more on top (it wobbles)
  at(44.31, 'carro', x => { const s = W_; const T_ = x.t; sunAt(V(8, 0, 30)); const car = P.car; s.add(car); car.position.set(9, 0, 30); car.rotation.y = Math.PI / 2;
    [[P.case1, 0, 3.75, 0.2], [P.case2, 0.2, 4.95, -0.1], [P.case3, -0.1, 6.15, 0.15]].forEach(([c, dz, y, r]) => { s.add(c); c.position.set(9.2, y, 30 + dz); c.rotation.y = Math.PI / 2 + r; });
    const pk = eo(seg(x.L, 0.2, 0.9)); const c4 = P.case4; s.add(c4); c4.position.set(9.2 - 2.4 * (1 - pk), 7.35 + 0.15 * Math.abs(Math.sin(T_ * 9)) * (1 - seg(x.L, 0.9, 1.3)), 30.1); c4.rotation.set(0.0, Math.PI / 2 + 0.12 * Math.sin(T_ * 7), 0.08 * Math.sin(T_ * 11) * (1 - seg(x.L, 0.9, 1.4)));
    wput(x, BAK, 4.3, 30.2, Math.PI / 2); alive(BAK, T_); BAK.allowObst = new Set(['carro']); BAK.root.updateMatrixWorld(true); reach(BAK, BAK.armR, c4.position.clone().add(V(-0.85, 0.3, 0.35)), 1); reach(BAK, BAK.armL, c4.position.clone().add(V(-0.85, 0.3, -0.35)), 1); BAK.torso.rotation.x += 0.15; BAK.setFace({ eyes: 'squeeze', mouth: 'grimace', sweat: 1 });
    shot(x, V(5.8, 5.2, 30), V(-0.05, 0.16, 1), 19, 46, { push: 0.12, orb: 0.06 }); needH(x, BAK); return s; });
  // 45.79 "só por garantia." — HIM in front of the loaded car: shrugs with an awkward smile
  at(45.79, 'garantia', x => { const s = W_; const T_ = x.t; sunAt(V(8, 0, 36)); const car = P.car; s.add(car); car.position.set(9, 0, 30); car.rotation.y = Math.PI / 2; [[P.case1, 3.75], [P.case2, 4.95], [P.case3, 6.15], [P.case4, 7.35]].forEach(([c, y], i) => { s.add(c); c.position.set(9.2, y, 30); c.rotation.y = Math.PI / 2 + 0.12 * (i % 2 ? 1 : -1); });
    wput(x, N, 2.2, 37.5, 0.35); alive(N, T_); pose15(N, 'shrug', gestW(x.L, 0.1, 9), T_); N.setFace({ eyes: 'normal', mouth: 'wavy', sweat: 1 }); N.head.rotation.z += 0.12 * eo(seg(x.L, 0.1, 0.5));
    faceShot(x, N, 9.5, -0.3, 0.1, 44, { push: 0.14 }); needH(x, N); return s; });
  // 46.95 "Na sexta," — on the beach a red SEXTA sign, the sea strangely calm, the sky turning orange
  at(46.95, 'sexta', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -320), 0.35); dayAt(x, s, 'SEXTA', '#e8283a', 0, -318, 0.0, 0); camPath(x, V(4, 6, -288), V(2, 7, -296), V(0, 7, -318), V(0, 7.2, -318), 46); need(x, () => V(0, 7.2, -318), 'placa', { noOcc: true }); x.noBg = true; return s; });
  // 47.81 "o chão tremeu." — on the avenue everybody loses balance: violent shake, dust falling from the roofs
  at(47.81, 'tremeu', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 40), 0.35); wput(x, N, 0, 40, 0.15); alive(N, T_, 1.4); N.setFace({ eyes: 'circle', mouth: 'scream', sweat: 1 }); pose15(N, 'scared', gestW(x.L, 0.05, 9), T_); N.hip.position.y += 0.08 * Math.sin(T_ * 40); N.torso.rotation.z += 0.07 * Math.sin(T_ * 23);
    [[K[0], -3.6, 35, 0.4], [A1, 3.9, 34, -0.3]].forEach(([c, px, pz, ry], i) => { wput(x, c, px, pz, ry); alive(c, T_, 1.3, i); c.setFace({ eyes: 'circle', mouth: 'scream' }); pose15(c, i ? 'handsHead' : 'scared', 1, T_); c.torso.rotation.z += 0.12 * Math.sin(T_ * 19 + i); c.noFrame = true; });
    puff(x, s, V(-24, 22, 32), (x.L * 0.9) % 1, 3, { amt: 0.5, col: '#e8dcc8' }); faceShot(x, N, 9, 0.12, 0.05, 46, { push: 0.1 }); shake(x, 0.35 + 0.15 * Math.sin(T_ * 7)); needH(x, N); return s; });
  // 49.03 "O monstro saiu do mar," — it walks OUT of the sea toward the beach, water pouring off
  at(49.03, 'saiu', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -330), 0.35); tput(x, M, -6, -400, 0); M.allowObst = 'all'; const w = A.walkT(M, x.L, 0, 2.2, [-6, -410], [-6, -366], { stride: 40 }); M.root.position.y = -14 * (1 - eo(w.k)); EYES.monster.set(0.6);
    splash(x, s, V(-6, 0.2, M.root.position.z + 2), (x.L * 1.3) % 1, 9); camAt(x, V(18, 6, -300).lerp(V(15, 7, -306), eio(x.u)), V(-6, 26, -380), 58); needM(x); x.noBg = true; return s; });
  // 50.75 "verde," — close: the green scaly face, eyes glowing
  at(50.75, 'verde', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -330), 0.35); tput(x, M, -6, -366, 0); idle(M, T_); EYES.monster.set(0.4, 0.5); const e = eyeP(M); shot(x, e.clone().add(V(0, -1.5, 0)), faceD(M).add(V(0.25, 0.05, 0)), 17, 42, { push: 0.15, orb: 0.06 }); needM(x); return s; });
  // 51.46 "do tamanho de um prédio," — walking up the avenue, taller than the two-storey houses (low street-level camera)
  at(51.46, 'predio', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -130), 0.35); tput(x, M, 6, -184, 0); A.walkT(M, x.L, 0, 1.8, [6, -188], [6, -168], { stride: 40 }); shake(x, 0.15 * A.stomp(M)); EYES.monster.set(0.6);
    camAt(x, V(-20, 4, -112).lerp(V(-18, 5, -118), eio(x.u)), V(20, 24, -182), 60); needM(x); need(x, () => V(34, 40, -184), 'prédio', { noOcc: true }); return s; });
  // 52.81 "com olhos enormes." — extreme close-up: the eyes light up and grow
  at(52.81, 'olhos', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -150), 0.35); tput(x, M, 0, -146, 0); idle(M, T_); EYES.monster.set(0.3 + 0.25 * eo(seg(x.L, 0.25, 0.9)), 0.42); const e = eyeP(M); shot(x, e, faceD(M), 10.5, 40, { push: 0.18, punch: 0.35, pk: 0.15 }); needM(x); return s; });
  // 54.17 "Eu apertei todos os botões" — in the cockpit HIM smashes every button at once, screaming
  at(54.17, 'aperta', x => { const T_ = x.t; sunAt(V(0, 0, -100), 0.35); tput(x, R, 0, -60, Math.PI); idle(R, T_); cabin(x, N, false); alive(N, T_, 1.4); N.setFace({ eyes: 'circle', mouth: 'scream', sweat: 1 }); N.torso.rotation.x += 0.1 * Math.sin(T_ * 13); N.head.rotation.z += 0.1 * Math.sin(T_ * 17);
    const pd = padHold(x, N, 1); for (const b of ['a', 'b', 'x', 'y', 'ls', 'rs']) P.pad.press(b, Math.max(0, Math.sin(T_ * 19 + b.charCodeAt(0) * 3))); faceShot(x, N, 7.5, 0.2, 0.15, 44, { push: 0.14 }); shake(x, 0.05); needH(x, N); return W_; });
  // 55.83 "ao mesmo tempo," — outside: the robot goes haywire, arms and legs everywhere
  at(55.83, 'flail', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -100), 0.35); tput(x, R, 0, -60, Math.PI); idle(R, T_); A.flail(R, T_, 1.0); cabin(x, N, false); padHold(x, N, 1); N.setFace({ eyes: 'circle', mouth: 'scream' }); dust(x, s, V(0, 0.5, -60), (T_ * 1.8) % 1, 8, 0.5);
    camAt(x, V(-14, 10, -122).lerp(V(-10, 12, -116), eio(x.u)), V(0, 24, -60), 56); needR(x); return s; });
  // 56.97 "mas ele passou direto pelo robô." — the monster just walks past the flailing robot, doesn't even look
  at(56.97, 'passou', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -40), 0.35); tput(x, R, -9, -60, Math.PI); idle(R, T_); A.flail(R, T_, 0.6); cabin(x, N, false); padHold(x, N, 1); N.setFace({ eyes: 'wide', mouth: 'o' });
    tput(x, M, 13, -120, 0); A.relax(M); A.walkT(M, x.L, -0.4, 2.0, [13, -132], [13, -80], { stride: 40 }); shake(x, 0.1 * A.stomp(M)); EYES.monster.set(0.5);
    camAt(x, V(4, 20, 20).lerp(V(4, 22, 12), eio(x.u)), V(2, 26, -80), 54); needM(x); return s; });
  // 58.52 "Não pisou em nenhuma casa." — on tiptoe between the houses: the huge foot lands gently on the road, never on a roof
  at(58.52, 'casa', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 60), 0.35); tput(x, M, 3, 40, 0); A.relax(M); M.B.uarmL.rotation.z += -0.5; M.B.uarmR.rotation.z += 0.5; A.walkT(M, x.L, -0.2, 2.2, [3, 34], [3, 58], { stride: 30, knee: 1.4, swing: 0.8, drop: 0.0 }); shake(x, 0.04 * A.stomp(M)); EYES.monster.set(0.5);
    camAt(x, V(-15, 2.6, 86).lerp(V(-14, 3.0, 82), eio(x.u)), V(2, 16, 56), 68); if (x.L > 0.6 && x.L < 1.3) need(x, () => bp(M, 'footR'), 'pé', { noOcc: true }); return s; });
  // 60.42 "Foi andando até o estádio," — following it down the avenue toward the ESTÁDIO arch
  at(60.42, 'estadio', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 200), 0.35); tput(x, M, 0, 130, 0); A.relax(M); A.walkT(M, x.L, -0.3, 2.0, [2, 120], [2, 156], { stride: 40 }); shake(x, 0.08 * A.stomp(M)); const z = M.root.position.z;
    camAt(x, V(-15, 9, z - 34), V(4, 26, z + 34), 54); need(x, () => V(0, 30, 194), 'arco', { noOcc: true }); return s; });
  // 62.03 "abaixou a cabeça" — inside the stadium, on the pitch: it slowly lowers its head
  at(62.03, 'abaixou', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.35); tput(x, M, SD.x - 18, SD.z, Math.PI / 2); A.relax(M); A.sniff(M, eio(seg(x.L, 0.3, 1.2)) * 0.75, T_, { bend: 1.3, crouch: 1 }); EYES.monster.set(0.5); camAt(x, V(SD.x + 30, 5, SD.z + 12).lerp(V(SD.x + 26, 5.5, SD.z + 10), eio(x.u)), V(SD.x - 10, Math.max(10, eyeP(M).y - 8), SD.z), 62); needM(x); return s; });
  // 63.23 "e começou a cheirar o gramado." — snout down on the grass: sniff sniff, blades of grass fly
  at(63.23, 'cheirar', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.35); tput(x, M, SD.x - 18, SD.z, Math.PI / 2); A.relax(M); A.sniff(M, 1, T_, { bend: 1.3, crouch: 1 }); EYES.monster.set(0.4, 0.6); const e = eyeP(M);
    puff(x, s, V(e.x + 4, 0.6, e.z), (T_ * 2.6) % 1, 1.4, { amt: 0.7, col: '#7ad85a' }); camAt(x, V(e.x + 1.5, 2.2, e.z + 15).lerp(V(e.x + 1, 2.4, e.z + 12.5), eio(x.u)), e.clone().add(V(0.5, -1.5, 0)), 50);; needM(x); return s; });
  // 64.87 "Igual a um cachorro" — a little dog in the foreground sniffing the same way, the monster's snout behind it
  at(64.87, 'cachorro', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.35); tput(x, M, SD.x - 18, SD.z, Math.PI / 2); A.relax(M); A.sniff(M, 1, T_, { bend: 1.3, crouch: 1 }); EYES.monster.set(0.4, 0.6); const e = eyeP(M);
    const dg = P.dog; s.add(dg); dg.position.set(e.x + 6 + 0.8 * x.L, 0.0, e.z + 12); dg.rotation.y = 0; dg.scale.setScalar(1.2); dg.userData.hd.rotation.z = -0.6 + 0.1 * Math.sin(T_ * 14); dg.userData.hd.rotation.y = 0.15 * Math.sin(T_ * 3.1); dg.userData.tail.rotation.x = 0.5 * Math.sin(T_ * 16);
    camAt(x, V(e.x + 10, 2.6, e.z + 23).lerp(V(e.x + 9, 2.8, e.z + 21), eio(x.u)), V(e.x + 4, 4.6, e.z + 3), 50); need(x, () => dg.position.clone().add(V(0, 2, 0)), 'cachorro', { noOcc: true }); needM(x); return s; });
  // 66.05 "procurando alguma coisa." — it sniffs along the pitch, head turning left and right: "?"
  at(66.05, 'procura', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.35); tput(x, M, SD.x - 18, SD.z, Math.PI / 2); A.relax(M); A.sniff(M, 0.7, T_, { bend: 1.3, crouch: 1 }); M.B.head.rotation.y += 0.7 * Math.sin(x.L * 3.4); M.B.neck.rotation.y += 0.3 * Math.sin(x.L * 3.4); EYES.monster.set(0.5);
    bubble(x, s, FX.q, eyeP(M).add(V(2, 6.5, 4)), 0.35, 7); camAt(x, V(SD.x + 21, 3, SD.z + 16).lerp(V(SD.x + 17, 3.5, SD.z + 13), eio(x.u)), V(SD.x + 1, 9.5, SD.z), 58); needM(x); return s; });
  // 67.44 "Então eu reparei." — the robot at the edge of the stadium; in the cockpit HIM's eyes widen: "!"
  at(67.44, 'reparei', x => { const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.35); tput(x, R, SD.x + 76, SD.z + 6, -Math.PI / 2); idle(R, T_, 0.5); cabin(x, N, false); alive(N, T_, 1); padHold(x, N, 1); N.setFace(x.L < 0.3 ? { eyes: 'normal', mouth: 'flat' } : { eyes: 'wide', mouth: 'o', browUp: 1 }); N.head.rotation.x += -0.1 * eo(seg(x.L, 0.3, 0.6)); ex(x, W_, N, 0.35, 1.8);
    faceShot(x, N, 8.5, -0.2, 0.1, 44, { push: 0.15, punch: 0.3, pk: 0.15 }); needH(x, N); return W_; });
  // 68.58 "Todo ano," — the calendar flips through the years, fast (2023, 2024, 2025, 2026)
  at(68.58, 'todoano2', x => { const s = TVs; TU.tv('game', x.t); const per = 0.19, i = Math.min(3, Math.floor(x.L / per)), k = i >= 3 ? 0 : eio(seg(x.L - i * per, 0.02, per)); calAt(x, s, { big: String(2023 + i), top: 'ANO', sub: 'SEMANA DO MONSTRO', circle: true }, { big: String(2024 + i), top: 'ANO', sub: 'SEMANA DO MONSTRO', circle: true }, k);
    shot(x, CAL.clone().add(V(0, -0.2, 0)), V(0.12, 0.0, 1), 14.5, 44, { push: 0.3 }); need(x, () => CAL.clone(), 'calendario', { noOcc: true }); return s; });
  // 69.29 "ele só destrói o estádio." — (memories, warm) the monster stomps the stands, debris everywhere
  at(69.29, 'destroi', x => { flashback(); const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z)); tput(x, M, SD.x + 12, SD.z + 22, 0.7); M.allowObst = 'all'; A.relax(M); const st = seg(x.L, 0.25, 1.0); const w = Math.sin(Math.min(1, st) * Math.PI) * (x.L < 1.0 ? 1 : 0); M.B.thighR.rotation.x += -1.0 * w; M.B.shinR.rotation.x += 0.8 * w; A.roar(M, seg(x.L, 1.1, 1.5), T_);
    WU.broken(eo(seg(x.L, 0.8, 1.4))); dust(x, s, V(SD.x + 20, 3, SD.z + 36), seg(x.L, 0.8, 1.99), 12); shake(x, 0.4 * Math.max(0, 1 - Math.abs(x.L - 0.9) * 2.5)); EYES.monster.set(0.6);
    camAt(x, V(SD.x + 38, 7, SD.z - 8).lerp(V(SD.x + 35, 8, SD.z - 5), eio(x.u)), V(SD.x + 14, 22, SD.z + 28), 70); needM(x); return s; });
  // 71.28 "Só ele." — from above: every house intact, only the stadium in ruins
  at(71.28, 'soele', x => { const s = W_; sunAt(V(0, 0, 200), 0.35); WU.broken(1); const k = eio(x.u); camAt(x, V(70, 130, 110).lerp(V(60, 116, 130), k), V(0, 0, 230), 52); return s; });
  // 72.13 "Chega sempre no mesmo dia" — the SEXTA sign on the beach, and there it comes out of the sea, again
  at(72.13, 'mesmodia', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -330), 0.55); dayAt(x, s, 'SEXTA', '#e8283a', 3, -316, -1, -0.15); tput(x, M, -10, -380, 0.1); M.allowObst = 'all'; const w = A.walkT(M, x.L, 0, 2.6, [-12, -404], [-10, -372], { stride: 40 }); M.root.position.y = -12 * (1 - eo(w.k)); EYES.monster.set(0.5); splash(x, s, V(-10, 0.2, M.root.position.z + 2), (x.L * 1.2) % 1, 8);
    camAt(x, V(10, 5.5, -294).lerp(V(8, 6.5, -298), eio(x.u)), V(-1, 15, -340), 56); need(x, () => V(3, 7, -316), 'placa', { noOcc: true }); x.noBg = true; return s; });
  // 73.79 "e vai embora triste." — sunset: it walks back into the sea, head hanging, eyes dim (profile)
  at(73.79, 'embora', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -340), 0.8); tput(x, M, 0, -340, Math.PI); M.allowObst = 'all'; A.relax(M); const w = A.walkT(M, x.L, -0.4, 2.2, [0, -334], [0, -366], { stride: 36, amp: 0.7 }); M.root.position.y = -8 * eo(w.k); M.B.neck.rotation.x += 0.35; M.B.head.rotation.x += 0.3; M.B.spine.rotation.x += 0.15; EYES.monster.set(0.15);
    camAt(x, V(38, 9, -330).lerp(V(34, 10, -334), eio(x.u)), V(0, 30 - 10 * eio(x.u), -350), 56); if (x.L < 1.25) needM(x); x.noBg = true; return s; });
