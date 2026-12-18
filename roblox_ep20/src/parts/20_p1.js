  // ======================= PART 1 (0 – 27.6 s) =======================
  const HSE = z => WLD.userData.houses.find(h => Math.abs(doorW(h).z - z) < 1 && doorW(h).x > 0);
  const doorW = h => { h.door.group.updateMatrixWorld(true); return h.door.group.getWorldPosition(V(0, 0, 0)); };
  const RL = (lx, ly, lz) => { const g = WLD.userData.rule; g.updateMatrixWorld(true); return g.localToWorld(V(lx, ly, lz)); };
  const RULE_RY = Math.atan2(-0.94, 0.34);
  const PLQ = () => WLD.userData.plaque.getWorldPosition(V(0, 0, 0));
  // 0.00 "Nesta cidade," — HIM walking down the middle of the empty night avenue toward us, looking around uneasy (lamps, warm windows)
  at(0.0, 'abertura', x => { const s = town(); const T_ = x.t; put(x, s, N, 18.6, 127, Math.PI); lampKey(V(18.6, 0, 121)); walkPath(N, x.L, 0, x.d + 0.4, [18.6, 127], [18.6, 121.8], { stride: 2.2, linear: true }); alive(N, T_); N.head.rotation.y += 0.38 * Math.sin(T_ * 2.0); face(N, { eyes: 'normal', mouth: 'flat', brow: -0.2 }, T_);
    camPath(x, V(17.6, 4.4, 112.2), V(17.8, 4.6, 114.4), V(18.6, 4.4, 127), V(18.6, 4.5, 122), 44, { lin: true }); needH(x, N); return s; });
  // 1.44 "depois da meia-noite," — the clock tower: hands at 12, LED 00:00; camera cranes up the tower
  at(1.44, 'meianoite', x => { const s = town({ led: ['MEIA-NOITE', '00:00'], clk: [11, 58 + 2 * sm(seg(x.L, 0.1, 0.6))] }); camPath(x, V(3.2, 7.0, 46), V(1.8, 10.0, 40), V(0, 10.0, 14.4), V(0, 10.8, 14.4), 42, { punch: 0.55, pk: 0.1 }); needV(x, V(0, 17.2, 14.4), 'relogio'); needV(x, V(0, 8.4, 14.5), 'led'); return s; });
  // 3.03 "alguma coisa imita a voz" — the violet voice drifts down the empty street toward his house's lit window; low angle
  at(3.03, 'imita', x => { const s = town(); const k = sm(seg(x.L, 0.0, 1.3)); const vp = V(15, 5.2, 117).lerp(V(25, 9.5, 121.5), k); voice(x, s, vp, V(1, 0.1, 0.25), sm(seg(x.L, 0, 0.3)), { r: 2.2 });
    camPath(x, V(8.5, 2.6, 104), V(9.6, 3.2, 106.5), vp.clone().add(V(0, 1.6, 0)), vp.clone().add(V(1.5, 2.2, 0.8)), 50); needV(x, vp, 'voz'); return s; });
  // 4.34 "de quem você ama." — warm memory: in the kitchen, his mother behind him with her hands on his shoulders, both smiling, hearts float
  at(4.34, 'ama', x => { const s = COZ; const T_ = x.t; put(x, s, N, 1.4, 4.7, -0.12); put(x, s, MAE, -1.4, 4.3, 0.15); alive(N, T_, 1, 1); alive(MAE, T_, 0.6, 2); crouch(MAE, 0.55); MAE.root.updateMatrixWorld(true); N.root.updateMatrixWorld(true);
    handTo(MAE, 'L', N.armR.piv.getWorldPosition(V(0, 0, 0)).add(V(0.05, 0.42, 0.0)), springE(seg(x.L, 0.0, 0.4)), { out: 0.9 }); MAE.link = { narrador: [0, 2, 4, 6, 8] }; N.link = { mae: [0, 1, 2, 3, 5, 7] };
    face(MAE, { eyes: 'happy', mouth: 'grin', blush: 0.5 }, T_); face(N, { eyes: 'happy', mouth: 'grin', blush: 0.3 }, T_, 2); MAE.head.rotation.z -= 0.16 + 0.04 * Math.sin(T_ * 1.5); N.head.rotation.z += 0.14 + 0.04 * Math.sin(T_ * 1.3 + 1);
    hearts(x, s, V(0, 6.4, 3.9), sm(seg(x.L, 0.1, 0.4)), 1.6); warm(1.2); grade.vig.value = 0.5; camPath(x, V(0.6, 4.6, 12.9), V(0.3, 4.5, 12.2), V(0, 4.2, 4.3), V(0, 4.3, 4.3), 58); needH(x, MAE); needH(x, N); return s; });
  // 5.17 "A regra é simples:" — the town RULE board under its lamp; HIM beside it points up at it
  at(5.17, 'regra', x => { const s = town(); const T_ = x.t; const hp = RL(2.7, 0, 4.6); put(x, s, N, hp.x, hp.z, RULE_RY - 0.15); alive(N, T_); face(N, { eyes: 'normal', mouth: 'flat', brow: 0.3 }, T_);
    handTo(N, 'L', N.torso.localToWorld(V(1.6, 2.9, 0.7)), gestW(x.L, 0.15, 9, 0.4)); N.head.rotation.y += 0.3 * sm(seg(x.L, 0.1, 0.5)); N.head.rotation.x -= 0.15 * sm(seg(x.L, 0.1, 0.5));
    const tg = RL(0.9, 5.3, 0.5); camAt(x, tg.clone().lerp(RL(0.8, 5.0, 17.5), 1 - 0.1 * eio(x.u)), tg, 46); needV(x, RL(0, 6.4, 0.3), 'placa'); needH(x, N); return s; });
  // 6.47 "nunca responda." — close on HIM: mouth zipped, slow head shake, sweat
  at(6.47, 'nunca', x => { const s = town(); const T_ = x.t; put(x, s, N, 19.4, 121.8, Math.PI - 0.15); lampKey(V(19.4, 0, 121.8)); alive(N, T_); N.setFace({ eyes: 'wide', mouth: x.L > 0.3 ? 'zip' : 'flat', sweat: 0.6, blink: blinkK(N, T_) }); headShake(N, T_, sm(seg(x.L, 0.35, 0.65)) * 0.6);
    faceShot(x, N, 6.6, 0.25, 0.04, 36, { push: 0.15, punch: 0.3, pk: 0.12 }); needH(x, N); return s; });
  // 7.75 "Hoje à noite," — his house at night (moon, warm windows); crane up toward the upstairs window
  at(7.75, 'hoje', x => { const s = town(); hideTree(25.4, 127); lampKey(V(25, 0, 124), 1.2); camPath(x, V(4, 3.6, 121), V(8, 8.0, 122.5), V(31, 8.5, 124.5), V(31, 13.5, 124), 46); needV(x, V(31, 12, 124), 'casa'); return s; });
  // 9.07 "a minha mãe me chamou" — HIM in bed, eyes snap open; the violet voice reaches him from the door side; he turns toward it ("!")
  at(9.07, 'chamou', x => { const s = QTO; const T_ = x.t; room({ clock: '00:07' }); nightLook(); lieBack(x, N); bedQuilt('lie', 0); N.head.rotation.y += 0.45 * sm(seg(x.L, 0.2, 0.65)); N.setFace({ eyes: x.L > 0.15 ? 'wide' : 'closed', mouth: x.L > 0.3 ? 'o' : 'flat' });
    const vk = sm(seg(x.L, 0.0, 0.5)); voice(x, s, V(4.2 - 1.6 * vk, 3.6, -6.4 - 0.6 * vk), V(-1, 0, -0.2), vk * (1 - 0.6 * sm(seg(x.L, 0.6, 0.63))), { r: 1.0, sc: 0.55 }); ex(x, s, N, 0.3, 1.0);
    camPath(x, V(1.4, 9.6, -3.6), V(0.8, 9.0, -4.6), V(0.3, 2.8, -8.1), V(0.3, 2.8, -8.2), 40); needH(x, N); return s; });
  // 9.70 "da cozinha." — the corridor at night: the kitchen doorway glows at the far end; the voice floats out of it
  at(9.70, 'cozinha', x => { const s = COR; nightLook(0.6); voice(x, s, V(0, 4.4, -19 + 5 * sm(seg(x.L, 0, 0.9))), V(0, 0, 1), sm(seg(x.L, 0, 0.25)), { r: 2.2 });
    camPath(x, V(1.4, 5.0, 16), V(0.8, 4.8, 11), V(0, 4.4, -18), V(0, 4.4, -18), 44); x.noBg = true; needV(x, V(0, 4.2, -20.5), 'cozinha'); return s; });
  // 10.59 "Aqui, todo mundo" — a neighbour hurries home along the sidewalk and slips in through her open door
  at(10.59, 'aqui', x => { const s = town(); const T_ = x.t; const h = HSE(136.8); h.door.set(0.9); const dp = doorW(h); put(x, s, A1, 25.6, dp.z - 0.9, 0); walkPath(A1, x.L, 0, x.d + 0.2, [25.6, dp.z - 0.9], [32.0, dp.z], { stride: 2.6, run: 0.4, linear: true }); alive(A1, T_);
    A1.head.rotation.y -= 0.7 * sm(seg(x.L, 0.15, 0.5)); face(A1, { eyes: 'wide', mouth: 'flat', sweat: 0.5 }, T_); A1.noFrame = x.L > 0.85;
    camPath(x, V(16.5, 4.8, dp.z - 9.5), V(17.5, 4.7, dp.z - 8.0), V(25.5, 4.2, dp.z - 2.8), V(29, 4.2, dp.z - 0.8), 44); return s; });
  // 11.79 "segue a regra." — her front door swings shut; the porch goes quiet; slow push
  at(11.79, 'segue', x => { const s = town(); const T_ = x.t; put(x, s, A2, 23.8, 121, Math.PI); lampKey(V(23.8, 0, 120), 0.8); walkPath(A2, x.L, 0, x.d + 0.3, [23.8, 121], [23.8, 116.6], { stride: 2.2, linear: true }); alive(A2, T_); lookTo(A2, RL(0, 6.4, 0.3), 0.85 * sm(seg(x.L, 0.1, 0.5)) * (1 - sm(seg(x.L, 0.95, 1.3))));
    nod(A2, T_, sm(seg(x.L, 0.6, 0.8)), 1.2); face(A2, { eyes: 'normal', mouth: 'flat', brow: 0.4 }, T_); camPath(x, V(21.6, 4.8, 108.6), V(21.8, 4.8, 110.0), V(24, 4.8, 118), V(24, 4.8, 117), 44, { lin: true }); needH(x, A2); return s; });
  // 13.31 "Todo mundo dorme" — an old lady asleep in her pink room, Zzz
  at(13.31, 'dorme', x => { const s = VOR; const T_ = x.t; nightLook(0.7); VOR.userData.vl.intensity = 16; put(x, s, VO, VR.bed.x, -1.3, 0); VO.root.quaternion.copy(qX(-Math.PI / 2 + 0.06)); VO.root.position.y = 2.15; VO.allowObst = new Set(['cama']); VO.setFace({ eyes: 'closed', mouth: 'smallo' }); breathe(VO, T_, 0.3, 1.4); VO.head.rotation.y -= 0.25;
    Zzz(x, s, headP(VO, 0.2).add(V(0.6, 0.8, 0.4)), 1); camPath(x, V(3.0, 7.4, 1.6), V(2.4, 6.8, 0.4), V(-2.2, 2.4, -5.0), V(-2.4, 2.4, -5.4), 46); needH(x, VO); return s; });
  // 14.01 "com o rádio ligado," — the radio on her nightstand: dial glowing, music notes pouring out
  at(14.01, 'radio', x => { const s = VOR; nightLook(0.6); VOR.userData.vl.intensity = 3; const r = VR.radio.clone(); notes(x, s, r.clone().add(V(0, 0.9, 0.3)), V(-0.4, 0, 0.6), 1, 1, '#ffd040'); notes(x, s, r.clone().add(V(0.2, 0.8, 0.3)), V(0.3, 0, 0.6), 0.9, 2, '#ff8ad0');
    camPath(x, r.clone().add(V(-1.6, 1.5, 5.6)), r.clone().add(V(-1.1, 1.1, 4.3)), r.clone().add(V(0, 0.6, 0)), r.clone().add(V(0, 0.7, 0)), 40); x.focus = 3.4; x.noBg = true; needV(x, r.clone().add(V(0, 0.4, 0.3)), 'radio'); return s; });
  // 14.95 "pra não ouvir nada." — outside: music notes stream from the windows; the violet voice drifts by and thins out against the music
  at(14.95, 'naoouvir', x => { const s = VOR; const T_ = x.t; nightLook(0.7); VOR.userData.vl.intensity = 12; put(x, s, VO, VR.bed.x, -1.3, 0); VO.root.quaternion.copy(qX(-Math.PI / 2 + 0.06)); VO.root.position.y = 2.15; VO.allowObst = new Set(['cama']); VO.setFace({ eyes: 'closed', mouth: 'smile' }); breathe(VO, T_, 0.3, 1.4); VO.head.rotation.y -= 0.25;
    const k = sm(seg(x.L, 0, 1.2)); notes(x, s, VR.radio.clone().add(V(-0.3, 0.9, 0.3)), V(-0.8, 0, 0.4), 1, 1, '#ffd040'); notes(x, s, VR.radio.clone().add(V(-0.1, 0.8, 0.2)), V(-0.9, 0, 0.1), 0.9, 2, '#ff8ad0');
    voice(x, s, V(-6.6 + 2.2 * k, 5.0 - 0.6 * k, -4.0 - 1.4 * k), V(1, -0.1, -0.4), 0.9 * (1 - sm(seg(x.L, 0.7, 1.35))), { r: 1.3 - 0.6 * k, sc: 0.7 });
    camPath(x, V(2.8, 5.8, -2.6), V(2.3, 5.4, -3.2), V(-3.0, 2.9, -6.0), V(-3.2, 2.9, -6.1), 50); needH(x, VO); return s; });
  // 16.36 "O padeiro" — the baker outside his bakery at night (PADARIA sign above), hands on hips, glancing down the street
  at(16.36, 'padeiro', x => { const s = town(); const T_ = x.t; put(x, s, PAD, -23.2, 42.8, Math.PI / 2 + 0.25); lampKey(V(-23, 0, 40)); alive(PAD, T_); PAD.head.rotation.y += 0.45 * Math.sin(T_ * 1.6); face(PAD, { eyes: 'normal', mouth: 'flat', brow: 0.2 }, T_); pose15(PAD, 'hips', 1, T_);
    camPath(x, V(-12, 5.0, 46.5), V(-13.4, 5.2, 45.6), V(-26, 6.4, 41.2), V(-26, 6.7, 41.2), 44); needH(x, PAD); return s; });
  // 17.15 "tem uma placa na porta:" — he turns to us and taps the plaque on the door beside him
  at(17.15, 'placa', x => { const s = town(); const T_ = x.t; const pq = PLQ(); hideTree(-25.4, 31); put(x, s, PAD, -28.4, 36.3, Math.PI / 2 - 0.2); alive(PAD, T_); face(PAD, { eyes: 'normal', mouth: 'flat', brow: 0.3 }, T_);
    const tap = x.L > 0.45 ? 0.12 * Math.abs(Math.sin((x.L - 0.45) * 9)) : 0; handTo(PAD, 'L', pq.clone().add(V(0.55, -0.7 - tap, 0.5)), springE(seg(x.L, 0.05, 0.45)), { out: 1.0 }); lookTo(PAD, pq, 0.25 * sm(seg(x.L, 0.1, 0.5))); lampKey(V(-23, 0, 40), 0.9);
    camPath(x, V(-19.8, 5.4, 37.6), V(-21.2, 5.2, 37.0), pq.clone().lerp(headP(PAD), 0.5).add(V(0, -0.3, 0)), pq.clone().lerp(headP(PAD), 0.45), 42); needV(x, pq, 'placa'); needH(x, PAD); return s; });
  // 18.17 "se eu te chamar depois da meia-noite," — close on the plaque, slow tilt down the lines
  at(18.17, 'sechamar', x => { const s = town(); const p = PLQ(); lampKey(V(-23, 0, 40), 0.7); camPath(x, V(p.x + 7.2, p.y + 0.4, p.z + 0.5), V(p.x + 6.2, p.y - 0.1, p.z + 0.2), p.clone().add(V(0, 0.3, 0)), p.clone().add(V(0, -0.2, 0)), 40); x.focus = 4; x.noBg = true; needV(x, p, 'placa'); return s; });
  // 20.53 "não sou eu." — the baker, grave, shakes his head slowly, arms crossed
  at(20.53, 'naosoueu', x => { const s = town(); const T_ = x.t; put(x, s, PAD, -23.2, 42.8, Math.PI / 2 + 0.2); lampKey(V(-23, 0, 40)); alive(PAD, T_); face(PAD, { eyes: 'normal', mouth: 'frown', brow: 0.6 }, T_); headShake(PAD, T_, sm(seg(x.L, 0.1, 0.4)) * 0.7);
    pose15(PAD, 'crossArms', springE(seg(x.L, 0.0, 0.35)), T_); faceShot(x, PAD, 7.2, 0.2, 0.05, 38, { push: 0.15 }); needH(x, PAD); return s; });
  // 21.59 "E o vizinho da frente" — the neighbour across the street in front of his door, hand cupped by his ear: he heard something
  at(21.59, 'vizinho', x => { const s = town(); const T_ = x.t; const dp = V(-31, 0, 120.4); hideTree(-25.4, 120, 7.5); lampKey(V(-26, 0, 120)); put(x, s, VIZ, -26.4, 121.8, Math.PI / 2); alive(VIZ, T_); face(VIZ, { eyes: 'normal', mouth: 'smallo', brow: -0.3 }, T_); VIZ.head.rotation.y -= 0.35 * sm(seg(x.L, 0.1, 0.6)); VIZ.head.rotation.z += 0.12 * sm(seg(x.L, 0.1, 0.6));
    handTo(VIZ, 'L', headP(VIZ, -0.55).add(V(0.15, 0, -1.05)), springE(seg(x.L, 0.1, 0.45)), { out: 1.6 }); camPath(x, V(-15.5, 5.0, 124.5), V(-16.6, 5.1, 123.6), headP(VIZ, -0.8), headP(VIZ, -0.7), 42); needH(x, VIZ); return s; });
  // 22.52 "respondeu uma vez." — he calls out into the dark street ("Oi?"); the violet voice swells right in front of him; he jumps
  at(22.52, 'respondeu', x => { const s = town(); const T_ = x.t; hideTree(-25.4, 120, 7.5); lampKey(V(-26, 0, 120)); put(x, s, VIZ, -26.0, 121.8, Math.PI / 2); alive(VIZ, T_); const late = x.L > 0.78; VIZ.setFace({ eyes: late ? 'circle' : 'normal', mouth: late ? 'o' : 'smile', talk: !late && x.L > 0.1 ? 0.5 + 0.5 * Math.sin(T_ * 16) : 0 });
    pose15(VIZ, 'waveR', gestW(x.L, 0.1, 0.8, 0.3), T_); startle(VIZ, x.L, 0.8, 0.6); const vk = sm(seg(x.L, 0.5, 1.0)); voice(x, s, V(-22.4 - 1.2 * vk, 4.8, 122.4), V(-1, 0, -0.3), vk, { r: 2.0 });
    camPath(x, V(-17.0, 5.0, 126.6), V(-17.9, 4.9, 125.6), V(-25.0, 4.5, 121.5), V(-25.0, 4.5, 121.5), 46); needH(x, VIZ); return s; });
  // 23.85 "Hoje, a casa dele está vazia," — his house: windows dark, the front door wide open, darkness inside; slow push to the doorway
  at(23.85, 'vazia', x => { const s = town(); WLD.userData.nbDoor.set(0.95); hideTree(-25.4, 120, 7.5); camPath(x, V(-13, 5.2, 127), V(-18.5, 4.8, 124), V(-31, 6, 120.4), V(-31, 4.6, 120.4), 44); cool(0.6); needV(x, V(-31, 4.0, 120.4), 'porta'); return s; });
  // 25.89 "com o jantar ainda na mesa." — inside: dinner still on the table, a chair pulled back, moonlight; slow orbit
  at(25.89, 'jantar', x => { const s = JAN; nightLook(0.8); const k = eio(x.u); const a = -0.5 + 0.55 * k; const c = V(0.4, 2.6, -2); camAt(x, c.clone().add(V(Math.sin(a) * 9.4, 5.0 - 0.8 * k, Math.cos(a) * 9.4)), c, 44); needV(x, V(0, 2.6, -2), 'mesa'); x.noBg = true; return s; });
