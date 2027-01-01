  // ======================= PART 4 (86.3 – 115.49 s) =======================
  // morning in his room: the lamp off, warm sunlight from the window
  const morning = (k = 1) => { const U = QTO.userData; U.lampL.intensity = 0; U.moonL.color.set('#ffd8a0'); U.moonL.intensity = 2.4 * k; U.top.intensity = 10; warm(1.4 * k); grade.vig.value = 0.35; grade.sat.value = 1.4; };
  const hugBedM = (x, o = {}) => { const s = hugBed(x, { clock: o.clock || '06:20', lamp: 0, night: 0, smile: o.smile ?? 0.2, fo: o.fo, hug: o.hug }); morning(); return s; };
  // 86.27 "Às seis da manhã," — the clock: 06:00
  at(86.27, 'seis', x => { const s = clockShot(x, '06:00', { blink: 1, punch: 0.2, lamp: 0 }); morning(0.6); return s; });
  // 87.50 "o sol nasceu" — the town at dawn: the sun disk rising over the rooftops, the clock tower
  at(87.50, 'sol', x => { const s = town({ dawn: 0.35 + 0.5 * x.u, led: ['BOM DIA', '06:01'], clk: [6, 1] }); camPath(x, V(-6, 5.0, 46), V(-5, 6.5, 42), V(5, 10, 12), V(5, 13, 12), 48); needV(x, V(0, 17.2, 14.4), 'torre'); x.noBg = true; return s; });
  // 88.62 "e a voz parou." — the corridor in morning light: the last ring shrinks and fades out
  at(88.62, 'vozparou', x => { const s = COR; warm(0.7); const k = sm(seg(x.L, 0.1, 1.1)); const vp = V(0, 4.4, 2); voice(x, s, vp, V(0, 0, 1), 1 - k, { r: 1.6 * (1 - 0.7 * k) + 0.1, speed: 0.4 }); camPath(x, V(-2.0, 4.4, 16), V(-1.4, 4.4, 13.5), vp, vp, 44); x.noBg = true; needV(x, vp, 'voz'); return s; });
  // 89.47 "Então," — his face in the morning light, eyes snapping open
  at(89.47, 'entao', x => { const s = hugBedM(x, { clock: '06:20' }); FAKE.noFrame = true; N.setFace({ eyes: x.L > 0.25 ? 'wide' : 'tired', mouth: 'flat', look: [0.6, 0] }); N.head.rotation.y += 0.3 * sm(seg(x.L, 0.3, 0.6)); camPath(x, V(1.0, 9.6, -3.8), V(0.8, 9.0, -4.6), V(0.3, 2.8, -8.1), V(0.3, 2.8, -8.2), 38); needH(x, N); return s; });
  // 90.47 "alguém bateu na porta do quarto." — his door in daylight jolting with knocks
  at(90.47, 'bateu', x => { const s = QTO; room({ clock: '06:21', lamp: 0 }); morning(0.6); const kn = Math.max(0, Math.sin(x.L * 2.6 * Math.PI * 2)) ** 6; QTO.userData.door.set(0.012 * kn); knockFx(x, s, 0.8); shake(x, 0.01 * kn);
    camPath(x, V(4.6, 4.6, 6.6), V(6.2, 4.4, 5.8), V(12.8, 3.6, 4.0), V(12.8, 3.6, 4.0), 46); needV(x, DOORC, 'porta'); return s; });
  // 92.03 "Era minha mãe," — the door is open: his REAL mother in the doorway (warm skin), hand on the frame
  const realMom = (x, T_, o = {}) => { put(x, QTO, MAE, o.x ?? 9.4, o.z ?? 4.2, -Math.PI / 2 + (o.ry || 0)); alive(MAE, T_); };
  at(92.03, 'eramae', x => { const s = QTO; const T_ = x.t; room({ clock: '06:21', lamp: 0, door: 0.95 }); morning(); realMom(x, T_); walkPath(MAE, x.L, 0, 0.5, [11.0, 4.2], [9.4, 4.2], { stride: 2.0 }); MAE.setFace({ eyes: 'sad', mouth: 'frown', tears: 1, blink: blinkK(MAE, T_) });
    camPath(x, V(1.6, 5.2, 8.6), V(2.8, 5.0, 7.6), V(9.6, 4.6, 4.2), V(9.4, 4.8, 4.2), 44); needH(x, MAE); return s; });
  // 92.93 "com os olhos inchados de tanto chorar." — close: red swollen eyes, tears running
  at(92.93, 'inchados', x => { const s = QTO; const T_ = x.t; room({ clock: '06:22', lamp: 0, door: 0.95 }); morning(); realMom(x, T_); MAE.setFace({ eyes: 'sad', mouth: 'wavy', cry: 1, blush: 0.6, blink: blinkK(MAE, T_) }); MAE.head.rotation.z += 0.02 * Math.sin(T_ * 30);
    faceShot(x, MAE, 5.6, 0.05, 0.03, 36, { push: 0.16 }); needH(x, MAE); return s; });
  // 95.37 "Por que você não veio?" — she spreads her hands, pleading
  at(95.37, 'porque', x => { const s = QTO; const T_ = x.t; room({ clock: '06:22', lamp: 0, door: 0.95 }); morning(); realMom(x, T_); pose15(MAE, 'armsOpen', gestW(x.L, 0.1, 9, 0.4), T_); MAE.setFace({ eyes: 'sad', mouth: 'o', tears: 1, blink: blinkK(MAE, T_) }); talk(MAE, T_, 0.8);
    faceShot(x, MAE, 8.6, -0.15, 0.04, 40, { push: 0.12 }); needH(x, MAE); return s; });
  // 96.69 "Eu te chamei a noite toda." — hand on her chest, crying
  at(96.69, 'chamei', x => { const s = QTO; const T_ = x.t; room({ clock: '06:22', lamp: 0, door: 0.95 }); morning(); realMom(x, T_); pose15(MAE, 'chest', springE(seg(x.L, 0.05, 0.4)), T_); MAE.setFace({ eyes: 'squeeze', mouth: 'wavy', cry: 1, blink: 0 }); talk(MAE, T_, 0.7); bow(MAE, 0.2 * sm(seg(x.L, 0.3, 1.0)));
    faceShot(x, MAE, 6.8, 0.25, 0.05, 38, { push: 0.14, orb: -0.08 }); needH(x, MAE); return s; });
  // 98.41 "Ela estava na cozinha," — flashback: his real mother at the kitchen table at night, calling toward the corridor
  at(98.41, 'cozinha3', x => { const s = COZ; const T_ = x.t; nightLook(0.8); put(x, s, MAE, 0, -0.6, 0); sit15(MAE, SC.seat, 1); MAE.allowObst = new Set(['cadeira', 'mesa']); lap(MAE); pose15(MAE, 'inviteIn', gestW(x.L, 0.15, 9, 0.4), T_); MAE.setFace({ eyes: 'sad', mouth: 'o', tears: 1, blink: blinkK(MAE, T_) }); talk(MAE, T_, 0.9);
    camPath(x, V(2.8, 5.6, 9.6), V(2.2, 5.3, 8.2), V(0, 3.8, -0.4), V(0, 3.9, -0.4), 44); needH(x, MAE); return s; });
  // 99.85 "a noite inteira." — she slumps over the table as the window behind turns from night to dawn
  at(99.85, 'noiteinteira2', x => { const s = COZ; const T_ = x.t; const k = sm(x.u); nightLook(0.8 * (1 - k)); warm(0.8 * k); put(x, s, MAE, 0, -0.6, 0); sit15(MAE, SC.seat, 1); MAE.allowObst = new Set(['cadeira', 'mesa']); lap(MAE); bow(MAE, 0.45 * k); MAE.setFace({ eyes: k > 0.5 ? 'tired' : 'sad', mouth: 'frown', tears: 1, blink: blinkK(MAE, T_) });
    camPath(x, V(-2.6, 5.2, 8.4), V(-1.8, 5.0, 7.0), V(0, 3.6, -0.4), V(0, 3.5, -0.4), 44); needH(x, MAE); return s; });
  // 100.99 "Eu virei devagar" — back in bed: his head turns, very slowly, toward the other side
  at(100.99, 'virei', x => { const s = hugBedM(x, { clock: '06:23' }); const k = sm(seg(x.L, 0.1, 1.1)); N.head.rotation.y -= 0.45 * k; N.setFace({ eyes: 'wide', mouth: 'flat', sweat: 0.8, look: [-0.8 * k, 0] }); camPath(x, V(-1.1, 9.8, -3.2), V(-1.2, 9.3, -3.9), V(-1.1, 2.8, -8.1), V(-1.1, 2.8, -8.2), 50); needH(x, N); return s; });
  // 102.16 "para o lado da cama." — the other half of the bed: a shape under the quilt
  at(102.16, 'lado', x => { const s = hugBedM(x, { clock: '06:23' }); N.head.rotation.y -= 0.45; herFace(x, 0, 42); needH(x, FAKE); return s; });
  // 103.23 "Quem tinha passado a noite" — from above: her arm still across him
  at(103.23, 'quem', x => { const s = hugBedM(x, { clock: '06:24' }); N.head.rotation.y -= 0.45; N.setFace({ eyes: 'circle', mouth: 'flat', sweat: 1 }); camPath(x, V(-0.6, 12.4, -1.4), V(-0.6, 11.2, -2.6), V(-0.8, 2.6, -6.8), V(-0.8, 2.6, -7.4), 46); needH(x, N); needH(x, FAKE); return s; });
  // 104.42 "me abraçando" — close on her hand gripping him (a thin frost still on her fingers)
  at(104.42, 'abracando', x => { const s = hugBedM(x, { clock: '06:24' }); N.noFrame = true; const p = handClose(x, 0.3); x.lensOk = new Set(['quarto']); const f = P.frost; s.add(f); f.position.copy(p).add(V(0, 0.15, 0)); f.set(x.t, 0.45); f.scale.setScalar(1.2); return s; });
  // 105.09 "ainda estava ali," — wide: the two of them in the sunny room, her still there
  at(105.09, 'ainda', x => { const s = hugBedM(x, { clock: '06:25' }); N.head.rotation.y -= 0.45; N.setFace({ eyes: 'circle', mouth: 'flat', sweat: 1 }); camPath(x, V(-0.6, 13.2, -0.8), V(-0.6, 12.2, -2.0), V(-0.8, 2.6, -6.4), V(-0.8, 2.6, -7.2), 48); needH(x, N); needH(x, FAKE); return s; });
  // 106.57 "de olhos abertos," — her face: eyes wide open
  at(106.57, 'olhos2', x => { const s = hugBedM(x, { clock: '06:25', smile: 0.2, fo: { eyes: 'wide' } }); N.head.rotation.y -= 0.45; herFace(x, 0.4 + 0.8 * x.u, 38); needH(x, FAKE); return s; });
  // 107.95 "sorrindo." — her grin stretches; hard punch-in
  at(107.95, 'sorrindo2', x => { const s = hugBedM(x, { clock: '06:25', smile: 0.4 + 0.6 * sm(seg(x.L, 0, 0.25)) }); N.head.rotation.y -= 0.45; herFace(x, 1.4, 34); camera.fov *= 1 - 0.2 * eo(seg(x.L, 0, 0.25)); needH(x, FAKE); return s; });
  // 108.53 "Nesta cidade," — callback: the avenue at dawn, the empty street where he walked; crane up
  at(108.53, 'nestacidade2', x => { const s = town({ dawn: 0.9, led: ['BOM DIA', '06:26'], clk: [6, 26] }); camPath(x, V(17.6, 4.4, 110), V(16.0, 9.0, 104), V(18.6, 4.6, 124), V(16, 8, 130), 46); x.noBg = true; return s; });
  // 109.95 "a regra é nunca responder." — the RULE board in the dawn light; slow push-in
  at(109.95, 'regra2', x => { const s = town({ dawn: 0.9 }); const tg = RL(0, 6.3, 0.3); camAt(x, tg.clone().lerp(RL(0.4, 5.6, 17.5), 1 - 0.15 * eio(x.u)), tg, 44); needV(x, tg, 'placa'); return s; });
  // 112.33 "Ninguém me avisou" — his horrified face in the sun, eyes circles, her arm on him
  at(112.33, 'ninguem', x => { const s = hugBedM(x, { clock: '06:27' }); FAKE.noFrame = true; N.head.rotation.y -= 0.4; N.setFace({ eyes: 'circle', mouth: 'scream', sweat: 1 }); N.head.rotation.z += 0.02 * Math.sin(x.t * 34); camPath(x, V(0.6, 9.4, -4.0), V(0.5, 8.8, -4.8), V(0.3, 2.8, -8.1), V(0.3, 2.8, -8.2), 36); needH(x, N); return s; });
  // 113.29 "que eles também sabem" — both from above: her arm tightens
  at(113.29, 'eles', x => { const s = hugBedM(x, { clock: '06:27', smile: 0.6, hug: 1 }); hugL(x, 1, { dy: -0.12 * sm(seg(x.L, 0.2, 0.9)) }); N.head.rotation.y -= 0.4; N.setFace({ eyes: 'circle', mouth: 'o', sweat: 1 }); camPath(x, V(-1.1, 9.8, -3.0), V(-1.2, 9.3, -3.8), V(-1.1, 2.8, -8.1), V(-1.1, 2.8, -8.2), 50); needH(x, N); needH(x, FAKE); return s; });
  // 114.57 "abraçar." — the last image: she pulls him close, her grin wide; slow pull back to the end
  at(114.57, 'abracar', x => { const s = hugBedM(x, { clock: '06:28', smile: 1 }); hugL(x, 1, { dy: -0.12 }); N.head.rotation.y -= 0.4; N.setFace({ eyes: 'circle', mouth: 'o', sweat: 1 }); camPath(x, V(-1.1, 9.0, -4.4), V(-1.2, 10.4, -2.8), V(-1.1, 2.8, -8.2), V(-1.1, 2.8, -8.2), 50); needH(x, N); needH(x, FAKE); return s; });
