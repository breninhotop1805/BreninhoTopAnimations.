  // ======================= PART 2 (27.6 – 56.3 s) =======================
  const DOORC = V(12.9, 3.6, 4.0), KNOB = V(12.55, 3.67, 5.85);
  const bedFoot = (x, o = {}) => camPath(x, V(0.5, 9.6, -3.8).add(o.d0 || V(0, 0, 0)), V(0.4, 9.0, -4.7).add(o.d1 || V(0, 0, 0)), V(0.3, 2.8, -8.1), V(0.3, 2.8, -8.2), o.fov ?? 40);
  const knockFx = (x, s, k) => { const ph = (x.L * 2.6) % 1; ringFx(x, s, DOORC.clone().add(V(-0.25, 0.4, 0)), ph, 2.2 * k, V(-1, 0, 0)); };
  // 27.60 "Na segunda," — his wall calendar flips to SEGUNDA
  at(27.60, 'segunda', x => calDay(x, DAY('DOMINGO', '#3a8ad8'), DAY('SEGUNDA', '#6a3ad8'), 0.05));
  // 28.74 "eu ouvi sussurros" — in bed, eyes wide, faint violet whispers curling around his head
  at(28.74, 'sussurros', x => { const s = QTO; const T_ = x.t; room({ clock: '00:03' }); nightLook(); lieBack(x, N); bedQuilt('lie', 0); N.head.rotation.y += 0.35 * Math.sin(T_ * 1.4); N.setFace({ eyes: 'wide', mouth: 'flat', look: [0.6 * Math.sin(T_ * 1.4), 0.3], sweat: 0.4 });
    voice(x, s, headP(N, 0.3).add(V(1.1 + 0.3 * Math.sin(T_ * 2), 0.9, 0.5)), V(-1, -0.3, 0), 0.55 * sm(seg(x.L, 0, 0.3)), { r: 0.7, sc: 0.45, speed: 0.6 }); bedFoot(x, { fov: 36 }); needH(x, N); return s; });
  // 29.49 "no corredor." — the corridor at night: the violet whisper drifts along it toward his door
  at(29.49, 'corredor', x => { const s = COR; nightLook(0.6); const k = sm(seg(x.L, 0, 0.75)); const vp = V(-1 + 3.5 * k, 4.6, 2 + 8 * k); voice(x, s, vp, V(0.4, 0, 1), 0.9, { r: 1.4, sc: 0.8 }); camPath(x, V(-3.6, 4.0, 19), V(-3.0, 4.2, 17.5), V(-1, 4.6, 2), vp, 46); x.noBg = true; needV(x, vp, 'voz'); return s; });
  // 30.19 "Alguém dizendo meu nome," — his door from inside: light under it, the violet voice pulsing through the gap
  at(30.19, 'alguem', x => { const s = QTO; room({ clock: '00:04', lamp: 2 }); nightLook(); glowAt(x, s, V(12.75, 0.15, 4.0), 0.5 + 0.2 * Math.sin(x.t * 5), 3.2, '#c8a0ff'); voice(x, s, V(12.3, 0.9 + 1.8 * sm(seg(x.L, 0.1, 1.4)), 4.0), V(-1, 0, 0), sm(seg(x.L, 0, 0.3)), { r: 1.2, sc: 0.7 });
    camPath(x, V(5.6, 2.6, 7.6), V(7.0, 2.8, 6.6), V(12.8, 1.6, 4.0), V(12.8, 2.4, 4.0), 46); needV(x, V(12.8, 2.6, 4.0), 'porta'); return s; });
  // 31.69 "devagar," — HIM frozen in bed, the ring growing very slowly above him; slow push
  at(31.69, 'devagar', x => { const s = QTO; const T_ = x.t; room({ clock: '00:05' }); nightLook(); lieBack(x, N); bedQuilt('lie', 0); N.head.rotation.y += 0.3; N.setFace({ eyes: 'wide', mouth: 'smallo', look: [0.5, 0.2], sweat: 0.7 }); shake(x, 0.004);
    voice(x, s, headP(N, 0.2).add(V(2.0, 1.4, 1.2)), V(-1, -0.4, -0.3), 0.75, { r: 0.6 + 0.9 * x.u, sc: 0.6, speed: 0.35 }); camPath(x, V(1.6, 9.8, -3.2), V(1.0, 8.8, -4.4), V(0.3, 2.8, -8.1), V(0.3, 2.8, -8.2), 40); needH(x, N); return s; });
  // 32.57 "do jeito que a minha mãe fala." — warm memory: his mother in the kitchen calling him, smiling, beckoning
  at(32.57, 'jeito', x => { const s = COZ; const T_ = x.t; put(x, s, MAE, 2.6, 6.0, -0.15); alive(MAE, T_); face(MAE, { eyes: 'happy', mouth: 'smile', blush: 0.4 }, T_); talk(MAE, T_, x.L < 1.9 ? 1 : 0); pose15(MAE, 'inviteIn', gestW(x.L, 0.25, 9, 0.4), T_); MAE.head.rotation.z += 0.08 * Math.sin(T_ * 2);
    warm(1.3); grade.vig.value = 0.55; faceShot(x, MAE, 5.8, -0.15, 0.08, 44, { push: 0.12, orb: 0.06 }); needH(x, MAE); return s; });
  // 34.92 "Eu coloquei o travesseiro na cabeça" — sitting up, he pulls the pillow down over his head and ears, eyes peeking
  const pillowOn = (x, s, k, sq = 0) => { const pl = P.pillow; s.add(pl); N.root.updateMatrixWorld(true); const top = N.head.localToWorld(V(0, 1.75 + 1.2 * (1 - k), -0.05)); pl.position.copy(top); pl.rotation.set(0.15, 0, 0); pl.scale.set(0.82, 0.9 - 0.15 * sq, 0.8);
    for (const sd of ['R', 'L']) handTo(N, sd, pl.position.clone().add(V(sd === 'R' ? -1.05 : 1.05, -0.35, 0.2)), 1, { out: 1.4 }); x.blobs.push({ obj: pl, center: () => pl.position.clone(), r: 0.35, allow: new Set(['narrador']), allowObst: new Set(['cama', 'cabeceira', 'travesseiro']) }); return pl; };
  at(34.92, 'travesseiro', x => { const s = QTO; const T_ = x.t; room({ clock: '00:06' }); nightLook(); sitBed(x, N); bedQuilt('sit', 0); if (N.hatG) { N.hatG.position.y -= 0.25 * eio(seg(x.L, 0.05, 0.6)); } pillowOn(x, s, eio(seg(x.L, 0.05, 0.6)), 0.5 + 0.5 * Math.sin(T_ * 9)); N.setFace({ eyes: x.L > 0.6 ? 'squeeze' : 'wide', mouth: 'grimace', sweat: 0.7 });
    camPath(x, V(0.9, 5.6, 1.2), V(0.7, 5.5, 0.0), V(0.35, 5.0, -7.8), V(0.35, 5.0, -7.8), 40); needH(x, N); return s; });
  // 36.28 "e não respondi." — close: eyes squeezed shut, lips zipped, trembling under the pillow
  at(36.28, 'naorespondi', x => { const s = QTO; const T_ = x.t; room({ clock: '00:07' }); nightLook(); sitBed(x, N); bedQuilt('sit', 0); if (N.hatG) N.hatG.position.y -= 0.25; pillowOn(x, s, 1, 0.6); N.setFace({ eyes: 'squeeze', mouth: 'zip', sweat: 1 }); N.head.rotation.z += 0.03 * Math.sin(T_ * 40);
    camPath(x, V(0.8, 5.2, -2.4), V(0.7, 5.1, -3.2), V(0.35, 4.9, -7.8), V(0.35, 4.9, -7.8), 40); needH(x, N); return s; });
  // 37.46 "Na quarta," — calendar flips to QUARTA
  at(37.46, 'quarta', x => calDay(x, DAY('TERÇA', '#2aa88a'), DAY('QUARTA', '#d84a8a'), 0.05));
  // 38.22 "bateram na porta do meu quarto." — his door from inside: it jolts with each knock, rings of sound on the wood
  at(38.22, 'bateram', x => { const s = QTO; room({ clock: '00:09', lamp: 3 }); nightLook(); const kn = Math.max(0, Math.sin(x.L * 2.6 * Math.PI * 2)) ** 6; QTO.userData.door.set(0.012 * kn); knockFx(x, s, 1); shake(x, 0.012 * kn);
    camPath(x, V(4.4, 4.6, 6.4), V(6.0, 4.3, 5.6), V(12.8, 3.6, 4.0), V(12.8, 3.6, 4.0), 46); needV(x, DOORC, 'porta'); return s; });
  // 39.87 "Filho, abre," — outside his door in the corridor: no one there, only the violet voice pulsing at the door
  at(39.87, 'filhoabre', x => { const s = COR; nightLook(0.7); const p = V(4.2, 4.4, 12); voice(x, s, p, V(1, 0, 0), 0.9, { r: 1.5 + 0.3 * Math.sin(x.t * 9), sc: 0.9 }); camPath(x, V(-4.2, 4.2, 18.5), V(-3.2, 4.3, 16.5), V(5.4, 4.0, 12), V(5.4, 4.0, 12), 44); x.noBg = true; needV(x, p, 'voz'); return s; });
  // 41.23 "eu estou com medo." — HIM sitting up in bed, clutching the quilt, terrified, glancing at the door
  at(41.23, 'medo', x => { const s = QTO; const T_ = x.t; room({ clock: '00:10' }); nightLook(); sitBed(x, N); bedQuilt('sit', 0); { const w = springE(seg(x.L, 0, 0.35)); N.root.updateMatrixWorld(true); handTo(N, 'R', N.torso.localToWorld(V(-0.45, 1.3, 1.15)), w, { out: 1.2 }); handTo(N, 'L', N.torso.localToWorld(V(0.45, 1.3, 1.15)), w, { out: 1.2 }); N.torso.rotation.x += 0.1 * w; } N.head.rotation.y += 0.5 * sm(seg(x.L, 0.1, 0.5)); N.setFace({ eyes: 'circle', mouth: 'wavy', sweat: 1 }); N.head.rotation.z += 0.02 * Math.sin(T_ * 38);
    camPath(x, V(5.6, 6.2, 1.6), V(4.8, 5.8, 0.4), V(0.4, 4.0, -7.6), V(0.4, 4.1, -7.6), 42); needH(x, N); return s; });
  // 42.23 "Era a voz dela," — memory flash: his real mother talking, the same violet ring at her lips
  at(42.23, 'vozdela', x => { const s = COZ; const T_ = x.t; put(x, s, MAE, 2.6, 6.6, 0.1); alive(MAE, T_); face(MAE, { eyes: 'normal', mouth: 'smile' }, T_); talk(MAE, T_, 1); warm(0.9); grade.vig.value = 0.6;
    voice(x, s, mouthP(MAE).add(V(-0.9, 0.1, 0.9)), V(-1, 0, 1), 0.7 * sm(seg(x.L, 0.1, 0.4)), { r: 0.9, sc: 0.6 }); faceShot(x, MAE, 6.2, 0.35, 0.03, 36, { push: 0.14 }); needH(x, MAE); return s; });
  // 43.52 "perfeita." — the voice outside his door glowing, perfectly round rings, sparkles; quick punch-in
  at(43.52, 'perfeita', x => { const s = COR; nightLook(0.7); const p = V(4.2, 4.4, 12); voice(x, s, p, V(-1, 0, 0.6), 1, { r: 1.6, sc: 1.0, speed: 0.8 }); sparks(x, s, p.clone().add(V(0, -1.2, 0)), { r: 1.6, col: '#d8b0ff', size: 0.25, up: 2.4 });
    camPath(x, V(-1.6, 4.4, 17), V(-0.6, 4.4, 15.6), p, p, 44, { punch: 0.2, pk: 0.25 }); x.noBg = true; needV(x, p, 'voz'); return s; });
  // 44.48 "Eu segurei a maçaneta" — at his door, both hands on the knob, leaning his weight against it
  const atKnob = (x, T_) => { put(x, QTO, N, 11.0, 6.6, Math.PI / 2 - 0.75); alive(N, T_, 0.5); N.torso.rotation.x += 0.1; const kn = KNOB.clone(); handTo(N, 'R', kn.clone().add(V(-0.25, 0, 0.18)), 1, { out: 0.9 }); handTo(N, 'L', kn.clone().add(V(-0.25, 0, -0.22)), 1, { out: 0.9 }); };
  at(44.48, 'segurei', x => { const s = QTO; const T_ = x.t; room({ clock: '00:11', lamp: 3 }); nightLook(); atKnob(x, T_); N.setFace({ eyes: 'wide', mouth: 'grimace', sweat: 0.8 }); N.head.rotation.y += 0.25 * Math.sin(x.t * 1.7);
    const kn = Math.max(0, Math.sin(x.L * 2.4 * Math.PI * 2)) ** 6; QTO.userData.door.set(0.01 * kn); camPath(x, V(11.4, 5.2, 12.6), V(11.2, 5.0, 11.8), V(11.8, 4.2, 6.2), V(11.8, 4.3, 6.2), 50); needH(x, N); return s; });
  // 45.77 "com as duas mãos" — close on his two hands gripping the shaking knob
  at(45.77, 'duasmaos', x => { const s = QTO; const T_ = x.t; room({ clock: '00:11', lamp: 3 }); nightLook(); atKnob(x, T_); N.noFrame = true; N.setFace({ eyes: 'squeeze', mouth: 'grimace', sweat: 1 }); const kn = Math.max(0, Math.sin(x.L * 2.4 * Math.PI * 2)) ** 6; QTO.userData.door.set(0.012 * kn); shake(x, 0.01 * kn);
    camPath(x, KNOB.clone().add(V(-0.9, 0.9, 3.4)), KNOB.clone().add(V(-0.7, 0.7, 2.6)), KNOB.clone().add(V(-0.3, 0, 0)), KNOB.clone().add(V(-0.3, 0, 0)), 40); x.focus = 3.4; needV(x, KNOB, 'macaneta'); return s; });
  // 46.79 "e não abri." — his face, eyes shut, shaking his head, still holding on
  at(46.79, 'naoabri', x => { const s = QTO; const T_ = x.t; room({ clock: '00:12', lamp: 3 }); nightLook(); atKnob(x, T_); N.setFace({ eyes: 'squeeze', mouth: 'zip', sweat: 1 }); headShake(N, T_, 0.5 * sm(seg(x.L, 0.1, 0.4)));
    camPath(x, V(11.6, 5.4, 11.4), V(11.5, 5.3, 10.6), headP(N, -0.4), headP(N, -0.4), 42); needH(x, N); return s; });
  // 47.84 "Na sexta," — calendar flips to SEXTA
  at(47.84, 'sexta', x => calDay(x, DAY('QUINTA', '#e8743a'), DAY('SEXTA', '#3ab04a'), 0.05));
  // 48.65 "a minha mãe entrou no meu quarto" — the door swings open and SHE walks in from the corridor light
  at(48.65, 'entrou', x => { const s = QTO; const T_ = x.t; room({ clock: '23:46', door: 0.95 * eio(seg(x.L, 0, 0.45)), lamp: 6 }); nightLook(0.8); put(x, s, FAKE, 17.5, 4.0, -Math.PI / 2); walkPath(FAKE, x.L, 0.5, x.d + 0.3, [17.5, 4.0], [9.6, 4.0], { stride: 2.2, linear: true }); alive(FAKE, T_); FAKE.noFrame = FAKE.root.position.x > 12.4; FAKE.allowObst = new Set(['porta', 'batente']);
    fakeFace(0.2); camPath(x, V(2.0, 5.0, 7.6), V(3.2, 5.0, 7.0), V(12.5, 4.2, 4.0), V(11.0, 4.4, 4.1), 44); if (x.L > 0.3) needH(x, FAKE); return s; });
  // 50.01 "antes da meia-noite," — the alarm clock: 23:47
  at(50.01, 'antes', x => clockShot(x, '23:47', { blink: 1, punch: 0.3 }));
  // 51.47 "pálida." — close on her: pale skin, eyes wide and still, a thin smile; cold light
  at(51.47, 'palida', x => { const s = QTO; const T_ = x.t; room({ clock: '23:47', door: 0.95, lamp: 6 }); nightLook(1.1); put(x, s, FAKE, 8.6, 4.2, -Math.PI / 2 - 0.15); alive(FAKE, T_, 0.4); fakeFace(0.2); cool(1.2);
    faceShot(x, FAKE, 5.8, 0.1, 0.03, 36, { push: 0.16 }); needH(x, FAKE); return s; });
  // 52.21 "Disse que estava com medo" — she stands at his bedside hugging herself; he sits up and stares at her
  at(52.21, 'disse', x => { const s = QTO; const T_ = x.t; room({ clock: '23:48', door: 0.95, lamp: 6 }); nightLook(); sitBed(x, N); bedQuilt('sit', 0); lookTo(N, V(5.6, 5.2, -5.2), 0.8); N.setFace({ eyes: 'wide', mouth: 'flat', sweat: 0.5 }); alive(N, T_, 0.4);
    put(x, s, FAKE, 5.6, -5.2, -Math.PI / 2 + 0.2); alive(FAKE, T_, 0.5); pose15(FAKE, 'chest', springE(seg(x.L, 0.1, 0.45)), T_); fakeFace(0.1, { eyes: 'sad', extra: { talk: x.L < 1.2 ? 0.5 + 0.5 * Math.sin(T_ * 15) : 0 } });
    camPath(x, V(4.8, 5.8, 6.5), V(4.4, 5.6, 5.4), V(2.8, 4.4, -6.8), V(2.8, 4.4, -6.8), 50); needH(x, N); needH(x, FAKE); return s; });
  // 53.54 "de dormir sozinha." — her face: sad brows but the eyes never blink
  at(53.54, 'sozinha', x => { const s = QTO; const T_ = x.t; room({ clock: '23:48', door: 0.95, lamp: 6 }); nightLook(); put(x, s, FAKE, 5.6, -5.2, -Math.PI / 2 + 0.2); alive(FAKE, T_, 0.5); pose15(FAKE, 'chest', 1, T_); fakeFace(0, { eyes: 'sad', extra: { mouth: 'frown' } });
    faceShot(x, FAKE, 6.0, 0.2, 0.04, 38, { push: 0.15 }); needH(x, FAKE); return s; });
  // 54.52 "Deitou do meu lado" — she lies down on the other half of the bed; the quilt settles over her
  at(54.52, 'deitou', x => { const s = QTO; room({ clock: '23:52', lamp: 4 }); nightLook(); lieBack(x, N); lieHer(x); bedQuilt('lie', eio(seg(x.L, 0.0, 0.8))); fakeFace(0.2); N.setFace({ eyes: 'wide', mouth: 'flat', look: [-0.6, 0] }); N.head.rotation.y -= 0.35;
    camPath(x, V(-0.8, 10.6, -2.8), V(-0.9, 10.0, -3.6), V(-0.9, 2.8, -8.2), V(-0.9, 2.8, -8.2), 48); needH(x, N); needH(x, FAKE); return s; });
  // 55.68 "e me abraçou." — her arm comes over him; he stiffens, eyes wide
  at(55.68, 'abracou', x => { const s = QTO; room({ clock: '23:53', lamp: 4 }); nightLook(); lieBack(x, N); lieHer(x); hugL(x, eio(seg(x.L, 0.0, 0.45))); bedQuilt('lie', 1); fakeFace(0.4); N.setFace({ eyes: x.L > 0.3 ? 'circle' : 'wide', mouth: 'flat', sweat: 0.8 });
    camPath(x, V(-1.1, 9.8, -3.6), V(-1.2, 9.2, -4.4), V(-1.1, 2.8, -8.2), V(-1.1, 2.8, -8.2), 50); needH(x, N); needH(x, FAKE); return s; });
