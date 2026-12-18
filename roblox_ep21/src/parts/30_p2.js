  // ======================= PART 2 (29.66 – 56.47 s) — the week =======================
  const SIS_BED = { head: V(-8.3, 0, -3.8), top: 1.98 };
  // 29.66 "Na segunda," — the calendar flips: SEGUNDA
  at(29.66, 'segunda', x => calDay(x, { top: 'DESDE ENTÃO', big: '2 ANOS', size: 120, band: '#c83a2a' }, DAY('SEGUNDA', '#2a8ad8'), 0.04));
  // 30.46 "ele estava no meio da plantação." — from above: the clearing in the middle of the corn, OUR scarecrow on its post
  at(30.46, 'meio', x => { const s = farm(x, 'morning', V(0, 0, 108)); const e = scare(x, s, E.pai, V(0, 0, 110), Math.PI, { post: true, head: [0.15, 0, 0.05] });
    camPath(x, V(10, 24, 94), V(6, 16, 99), V(0, 4.5, 110), V(0, 5.5, 110), 44); needE(x, e, { noOcc: true }); return s; });
  // 32.10 "Na terça," — TERÇA
  at(32.10, 'terca', x => calDay(x, DAY('SEGUNDA', '#2a8ad8'), DAY('TERÇA', '#3ab04a'), 0.04));
  // 33.00 "na beira do milho." — standing at the edge of the corn, facing the house
  at(33.00, 'beira', x => { const s = farm(x, 'morning', V(-12, 0, 44)); const e = scare(x, s, E.pai, FM.sc.tue, Math.PI, { drop: 0.86, head: [0.15, 0, 0.05] });
    camPath(x, V(-10.2, 3.6, 37.0), V(-11.0, 4.2, 39.4), e.faceP().add(V(0, -0.6, 0)), e.faceP(), 42); needE(x, e); return s; });
  // 34.04 "Na quarta," — QUARTA
  at(34.04, 'quarta', x => calDay(x, DAY('TERÇA', '#3ab04a'), DAY('QUARTA', '#e8743a'), 0.04));
  // 34.96 "encostado na cerca do quintal." — leaning back on the yard fence; low camera sliding along the fence
  const lean = { drop: 0.92, lean: [-0.13, 0.05], head: [0.16, -0.12, 0.08] };
  at(34.96, 'cerca', x => { const s = farm(x, 'morning', V(-9, 0, 40)); const e = scare(x, s, E.pai, FM.sc.wed, Math.PI, lean, { allowObst: new Set(['cerca']) });
    camPath(x, V(-3.2, 2.4, 35.4), V(-5.4, 3.2, 36.8), V(-9, 4.6, 43.4), V(-9, 5.0, 43.4), 44); needE(x, e); return s; });
  // 37.01 "E eu reparei numa coisa." — HIM walking up to it, squinting, hand on the chin
  at(37.01, 'reparei', x => { const s = farm(x, 'morning', V(-9, 0, 38)); put(x, s, N, -9.4, 29.8, 0); walkPath(N, x.L, 0, 1.0, [-9.4, 29.8], [-9.4, 33.6]); alive(N, x.t, 0.5); pose15(N, 'think', springE(seg(x.L, 0.75, 1.15)), x.t); N.setFace({ eyes: 'tired', mouth: 'flat', browUp: 0.4, look: [0, 0.2] });
    scare(x, s, E.pai, FM.sc.wed, Math.PI, lean, { allowObst: new Set(['cerca']), noFrame: true }); camPath(x, V(-5.0, 5.4, 41.2), V(-5.6, 5.2, 40.4), V(-9.4, 4.3, 32), V(-9.4, 4.4, 33.4), 42); needH(x, N); qq(x, s, N, 0.9, 1.2); return s; });
  // 38.30 "No pulso dele, pendurado na palha," — close on its wrist: straw sticking out of the cuff... something hanging there
  at(38.30, 'pulso', x => { const s = farm(x, 'morning', V(-9, 0, 42)); const e = scare(x, s, E.pai, FM.sc.wed, Math.PI, lean, { allowObst: new Set(['cerca']), noFrame: true }); const w = e.watchP();
    camPath(x, w.clone().add(V(-1.6, 1.2, -4.6)), w.clone().add(V(-0.9, 0.6, -2.8)), w.clone().add(V(0.3, 0.4, 0)), w.clone(), 38); x.focus = 3.2; needV(x, w, 'pulso'); return s; });
  // 41.00 "tinha um relógio." — the watch: gold case catching the light
  at(41.00, 'relogio', x => { const s = farm(x, 'morning', V(-9, 0, 42)); const e = scare(x, s, E.pai, FM.sc.wed, Math.PI, lean, { allowObst: new Set(['cerca']), noFrame: true }); const w = e.watchP();
    camPath(x, w.clone().add(V(-0.7, 0.35, -2.1)), w.clone().add(V(-0.5, 0.25, -1.6)), w, w, 36, { punch: 0.04, pk: 0.15 }); glowAt(x, s, w.clone().add(V(-0.15, 0.1, -0.15)), 0.8 * Math.sin(Math.PI * seg(x.L, 0.04, 0.5)), 0.8, '#fff2b0'); x.focus = 1.8; x.lensOk = new Set(['espantalho-pai']); needV(x, w, 'relogio'); return s; });
  // 41.64 "O relógio do meu pai." — flashback (warm): DAD on the porch checks that same watch... looks up and smiles at us
  at(41.64, 'pai2', x => { const s = farm(x, 'sunset', V(-4, 0, 12)); flashback(); put(x, s, PAI, -4.2, 11.6, 0.15, FM.porchY); alive(PAI, x.t, 0.5); const k = springE(seg(x.L, 0.05, 0.45)) * (1 - sm(seg(x.L, 1.05, 1.4)));
    handTo(PAI, 'L', PAI.torso.localToWorld(V(0.3, 2.0, 1.2)), k, { out: 0.5 }); PAI.head.rotation.x += 0.38 * k; PAI.setFace({ eyes: x.L > 1.05 ? 'happy' : 'normal', mouth: 'smile', look: [0, -0.5 * k] });
    faceShot(x, PAI, 7.0, 0.25, 0.06, 40, { push: 0.1, dy: -0.8 }); needH(x, PAI); return s; });
  // 43.36 "Na quinta," — QUINTA (night)
  at(43.36, 'quinta', x => calDay(x, DAY('QUARTA', '#e8743a'), DAY('QUINTA', '#c83ab0'), 0.04, { night: true }));
  // 44.13 "ele estava na varanda," — night: on the PORCH, facing the little sister's lit window
  at(44.13, 'varanda', x => { const s = farm(x, 'night', V(6, 0, 12)); const e = scare(x, s, E.pai, FM.sc.thu, Math.PI, { drop: 0.9, head: [0.12, 0, 0.04] });
    camPath(x, V(-3.6, 5.2, 13.6), V(-2.0, 4.9, 13.0), V(6.0, 4.4, 10.4), V(6.2, 4.6, 10.2), 44); needV(x, V(7, 4.8, 8), 'janela'); return s; });
  // 45.88 "virado para a janela da minha irmãzinha." — inside her room: she sleeps; through the window, its sack face looking in
  at(45.88, 'janela_s', x => { const s = IRM; s.userData.mood(true); nightLook(0.7); lieOn(x, s, IRMA, V(SIS_BED.head.x + 3.15, 0, SIS_BED.head.z), Math.PI / 2, SIS_BED.top, { noFrame: true }); IRMA.setFace({ eyes: 'closed', mouth: 'smile' });
    const e = scare(x, s, E.pai, V(IH.win.x - 0.75, 0, -13.2), 0, { drop: 0.9, head: [0.2, 0, 0.04] }); const f = e.faceP(); camPath(x, V(-4.0, 4.6, -3.4), V(-4.2, 4.9, -5.0), f.clone().add(V(0, -0.6, 0)), f, 42); needE(x, e, { noOcc: true }); return s; });
  // 46.52 "irmãzinha." — from above: she sleeps peacefully, hugging her pillow, unaware
  at(46.52, 'irmazinha', x => { const s = IRM; s.userData.mood(true); nightLook(0.6); lieOn(x, s, IRMA, V(SIS_BED.head.x + 3.15, 0, SIS_BED.head.z), Math.PI / 2, SIS_BED.top); IRMA.setFace({ eyes: 'closed', mouth: 'smile', blush: 0.4 }); breathe(IRMA, x.t, 0.25);
    const h = headP(IRMA, -0.66); camPath(x, h.clone().add(V(3.2, 5.6, 1.4)), h.clone().add(V(2.4, 4.4, 1.0)), h.clone().add(V(0.6, 0, 0)), h.clone().add(V(0.4, 0, 0)), 40); x.focus = 6; needH(x, IRMA, { noOcc: true }); return s; });
  // 47.26 "E de manhã, em cima da cama dela," — morning: she sits on the bed edge and stretches; something on the quilt beside her
  at(47.26, 'manha2', x => { const s = IRM; s.userData.mood(false); warm(0.5); put(x, s, IRMA, -5.4, -1.45, 0); sit15(IRMA, 1.95); IRMA.allowObst = new Set(['cama']); const k = springE(seg(x.L, 0.05, 0.55)) * (1 - sm(seg(x.L, 1.3, 1.7))); pose15(IRMA, 'stretch', k, x.t); lap(IRMA, 1 - k);
    IRMA.setFace({ eyes: x.L < 1.3 ? 'closed' : 'normal', mouth: x.L < 1.3 ? 'o' : 'flat' }); if (x.L > 1.5) lookTo(IRMA, V(-7.6, 2.1, -3.4), sm(seg(x.L, 1.5, 1.9))); strawAt(s, V(-7.6, 2.0, -3.4), 0.4, 1.4);
    camPath(x, V(-3.4, 4.4, 7.2), V(-3.9, 4.2, 5.6), V(-5.6, 3.0, -2.0), V(-5.8, 3.0, -2.2), 46); needH(x, IRMA); return s; });
  // 49.65 "tinha um pedaço de palha." — close on the straw on her quilt; she leans in, "?"
  at(49.65, 'palha', x => { const s = IRM; s.userData.mood(false); warm(0.4); put(x, s, IRMA, -5.4, -1.45, 0); sit15(IRMA, 1.95); IRMA.allowObst = new Set(['cama']); lap(IRMA, 1); lookTo(IRMA, V(-7.6, 2.1, -3.4), 1); IRMA.torso.rotation.x += 0.12; IRMA.setFace({ eyes: 'wide', mouth: 'smallo', browUp: 0.5 });
    const st = strawAt(s, V(-7.6, 2.0, -3.4), 0.4 + 0.1 * Math.sin(x.t), 1.4); camPath(x, V(-8.6, 4.6, 1.4), V(-8.2, 3.8, -0.2), V(-7.4, 2.2, -3.4), V(-7.4, 2.1, -3.4), 40); IRMA.noFrame = true; x.focus = 3.6; qq(x, s, IRMA, 0.5, 1.0); needP(x, st, 'palha'); return s; });
  // 51.06 "Na sexta," — SEXTA (night)
  at(51.06, 'sexta', x => calDay(x, DAY('QUINTA', '#c83ab0'), DAY('SEXTA', '#2a62d8'), 0.04, { night: true }));
  // 51.97 "de madrugada," — the farmhouse at night under the moon; our scarecrow small in the yard under the lamp
  at(51.97, 'madrugada', x => { const s = farm(x, 'night', V(-4, 0, 26)); scare(x, s, E.pai, FM.sc.yard, Math.PI, { drop: 0.9, head: [0.12, 0, 0.04] }, { noFrame: true });
    camPath(x, V(13, 4.4, 44), V(11, 5.4, 40), V(-1, 8, 8), V(-2, 8.6, 8), 46); needV(x, V(0, 10, 8), 'casa'); return s; });
  // 52.84 "eu acordei" — in bed in the dark: his eyes SNAP open
  at(52.84, 'acordei', x => { const s = QTO; s.userData.mood(true); nightLook(); lieOn(x, s, N, V(QH.bed.x, 0, -7.25 + 3.5), 0, 1.96); if (N.hatG) { N.hatG.position.set(0, 0.98, -0.12); N.hatG.rotation.x = -0.4; } const op = x.L > 0.06;
    N.head.rotation.x += 0.25 + 0.06 * springE(seg(x.L, 0.06, 0.4)); N.setFace(op ? { eyes: 'circle', mouth: 'o', sweat: 0.6 } : { eyes: 'closed', mouth: 'flat' }); camPath(x, V(QH.bed.x + 0.55, 8.2, -4.75), V(QH.bed.x + 0.5, 7.6, -4.8), V(QH.bed.x, 2.4, -7.0), V(QH.bed.x, 2.4, -7.1), 40, { punch: 0.06, pk: 0.15 }); needH(x, N, { noOcc: true }); return s; });
  // 53.62 "com um barulho no corredor." — he peeks out of his door into the dark corridor, listening (sound ripples from the far end)
  at(53.62, 'barulho', x => { const s = COR; s.userData.sisDoor.set(0); COR.userData.room.doors.dele.set(1); put(x, s, N, 4.0, 12.0, -Math.PI / 2); alive(N, x.t, 0.5); lookTo(N, V(0, 4.6, -12), 0.8); N.head.rotation.z -= 0.15; N.setFace({ eyes: 'wide', mouth: 'flat', sweat: 0.5, look: [0.5, 0] });
    ringFx(x, s, V(-5.2, 4.6, -10), (x.L * 1.8) % 1, 2.4, V(1, 0, 0)); camPath(x, V(-2.8, 4.8, 4.0), V(-2.4, 4.7, 5.2), V(4.0, 4.4, 11.4), V(3.9, 4.5, 11.5), 44); nightLook(0.8); needH(x, N); return s; });
  // 54.70 "Fui até o quarto da minha irmã." — walking down the corridor, scared; the camera backs up ahead of him
  at(54.70, 'fui', x => { const s = COR; COR.userData.room.doors.dele.set(1); put(x, s, N, 0.0, 7.4, Math.PI); walkPath(N, x.L, 0, 1.9, [0.0, 7.4], [0.8, -2.0], { stride: 1.6 }); alive(N, x.t, 0.4); pose15(N, 'scared', 0.45, x.t); N.setFace({ eyes: 'wide', mouth: 'wavy', sweat: 0.7 });
    const z = N.root.position.z; camAt(x, V(0.4, 4.7, z - 7.6), V(0.8, 4.2, z), 44); nightLook(0.8); needH(x, N); return s; });
