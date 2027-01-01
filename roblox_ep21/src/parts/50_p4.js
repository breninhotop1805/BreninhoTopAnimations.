  // ======================= PART 4 (83.66 – 110.37 s) — the stare, the escape, the morning =======================
  const HG = V(1.6, 0, -10.0); // HIM guarding the corridor in front of her door, facing the crooked one
  const guard = (x, s, o = {}) => { s.userData.sisDoor.set(DOOR_IN); nightLook(0.8); put(x, s, N, HG.x, HG.z, -Math.PI / 2); alive(N, x.t, 0.5); torto(x, s, { head: [0.12, 0, 0.1 + 0.04 * Math.sin(x.t * 0.7)] }, { noFrame: o.tortoFrame !== true }); return N; };
  const eyesShot = (x, dist = 3.4, fov = 34, ang = 0.12) => faceShot(x, N, dist, ang, 0.02, fov, { push: 0.08, dy: -0.05 });
  // 83.66 "Eu gritei para ela correr" — he SCREAMS toward her room, hands at his mouth
  at(83.66, 'gritei', x => { const s = COR; s.userData.sisDoor.set(DOOR_IN); nightLook(0.8); put(x, s, N, 2.6, -11.6, -1.2); alive(N, x.t, 0.5); const k = springE(seg(x.L, 0.08, 0.4)); N.torso.rotation.x -= 0.12 * k; N.head.rotation.x -= 0.15 * k;
    N.setFace(x.L > 0.1 ? { eyes: 'circle', mouth: 'scream', sweat: 1 } : { eyes: 'wide', mouth: 'o' }); shake(x, 0.04 * k); torto(x, s, {}, { noFrame: true }); faceShot(x, N, 6.2, 0.75, 0.04, 42, { push: 0.1, dy: -0.6, punch: 0.1, pk: 0.18 }); needH(x, N); return s; });
  // 84.84 "correr" — her room: she bolts upright on the bed, eyes like plates
  at(84.84, 'correr', x => { const s = IRM; s.userData.mood(true); nightLook(0.7); put(x, s, IRMA, -5.4, -1.45, 0); sit15(IRMA, 1.95); IRMA.allowObst = new Set(['cama']); lap(IRMA, 1); startle(IRMA, x.L, 0.04, 0.6); IRMA.setFace({ eyes: 'circle', mouth: 'o', sweat: 0.8 });
    IRMA.head.rotation.y += 0.4 * sm(seg(x.L, 0.15, 0.5)); camPath(x, V(-3.6, 4.2, 6.6), V(-4.0, 4.1, 5.2), V(-5.4, 3.4, -1.6), V(-5.5, 3.4, -1.6), 44, { punch: 0.05, pk: 0.15 }); needH(x, IRMA); return s; });
  // 85.51 "e fiquei ali," — HIM, arms open, blocking the corridor; low angle (a wall between her and it)
  at(85.51, 'fiquei', x => { const s = COR; guard(x, s); pose15(N, 'armsOpen', springE(seg(x.L, 0.02, 0.4)), x.t); N.setFace({ eyes: 'angry', mouth: 'grimace', sweat: 0.7, brow: 0.8 });
    camPath(x, V(-3.2, 2.0, -7.4), V(-3.0, 2.3, -7.8), headP(N, -0.9), headP(N, -0.6), 46); needH(x, N); return s; });
  // 86.43 "encarando o espantalho torto," — over his shoulder: the crooked one in her doorway
  at(86.43, 'encarando2', x => { const s = COR; guard(x, s, { tortoFrame: true }); N.noFrame = true; N.setFace({ eyes: 'wide', mouth: 'flat' }); const f = E.torto.faceP();
    camPath(x, V(4.6, 5.6, -8.2), V(3.9, 5.4, -8.8), f.clone().add(V(0, -0.5, 0)), f, 40, { punch: 1.1, pk: 0.2 }); needE(x, E.torto); return s; });
  // 88.18 "sem piscar." — extreme close of his eyes, wide open
  at(88.18, 'sempiscar', x => { const s = COR; guard(x, s); N.setFace({ eyes: 'wide', mouth: 'flat', look: [0, 0] }); eyesShot(x, 3.4, 34); needH(x, N, { noOcc: true }); return s; });
  // 89.23 "Meus olhos arderam," — red heat creeping in, sweat, tremor
  at(89.23, 'arderam', x => { const s = COR; guard(x, s); N.setFace({ eyes: 'wide', mouth: 'grimace', sweat: 1 }); const k = sm(seg(x.L, 0.3, 1.1)); tint(1 + 0.25 * k, 0.95 - 0.08 * k, 0.95 - 0.1 * k); shake(x, 0.012 * k); eyesShot(x, 4.2, 36, -0.15); needH(x, N, { noOcc: true }); return s; });
  // 90.41 "lacrimejaram," — tears welling
  at(90.41, 'lacrimejaram', x => { const s = COR; guard(x, s); N.setFace({ eyes: 'wide', mouth: 'wavy', sweat: 1, tears: sm(seg(x.L, 0.05, 0.8)) }); tint(1.2, 0.9, 0.88); eyesShot(x, 3.8, 34, 0.25); needH(x, N, { noOcc: true }); return s; });
  // 91.49 "queimaram." — rivers of tears, shaking, but the eyes stay OPEN
  at(91.49, 'queimaram', x => { const s = COR; guard(x, s); N.setFace({ eyes: 'wide', mouth: 'grimace', sweat: 1, cry: 1, tears: 1 }); tint(1.28, 0.86, 0.84); shake(x, 0.03); N.head.rotation.z += 0.03 * Math.sin(x.t * 30); eyesShot(x, 4.6, 38, 0); needH(x, N, { noOcc: true }); return s; });
  // 92.18 "Ela pulou a janela" — outside: she leaps out of her window onto the porch
  at(92.18, 'pulou', x => { const s = farm(x, 'night', V(6, 0, 12)); const kj = seg(x.L, 0, 0.5), ka = eo(kj); const y = FM.porchY + (kj < 1 ? 1.5 * (1 - ka) + 1.2 * Math.sin(Math.PI * kj) : 0);
    put(x, s, IRMA, 7.0, mix(8.4, 10.6, ka), 0, y); IRMA.allowObst = new Set(['casa', 'varanda']); if (kj >= 1) walkPath(IRMA, x.L, 0.55, 1.37, [7.0, 10.6], [3.6, 13.2], { run: 1, stride: 2.2 }); else { pose15(IRMA, 'stretch', 0.6 * Math.sin(Math.PI * kj), x.t); IRMA.legR.piv.rotation.x -= 0.6 * Math.sin(Math.PI * kj); }
    IRMA.setFace({ eyes: 'wide', mouth: 'o', sweat: 0.8 }); if (kj >= 0.98) startle(IRMA, x.L, 0.5, 0.3); camPath(x, V(0.8, 5.2, 20.5), V(0.6, 5.0, 19.6), V(6.4, 3.0, 10.0), V(4.6, 2.8, 12.6), 44); needH(x, IRMA); return s; });
  // 93.55 "e correu até a casa do vizinho." — she sprints across the yard toward the neighbour's lit windows; camera runs alongside
  at(93.55, 'correu', x => { const s = farm(x, 'night', V(10, 0, 26)); put(x, s, IRMA, 1.0, 22.0, 0); walkPath(IRMA, x.L, 0, 1.71, [1.0, 22.0], [15.0, 27.0], { run: 1, stride: 2.4, ramp: 0.05 }); IRMA.torso.rotation.x += 0.15; IRMA.setFace({ eyes: 'wide', mouth: 'o', sweat: 0.8, look: [-0.6, 0] }); IRMA.head.rotation.y -= 0.5 * sm(seg(x.L, 0.6, 1.0)) * (1 - sm(seg(x.L, 1.2, 1.5)));
    const p = IRMA.root.position; x.noBg = x.L > 0.7; yardFill.position.set(p.x + 7, 5.5, p.z + 3); camAt(x, V(p.x + 6.5, 3.4, p.z + 1.5), V(p.x, 3.0, p.z), 46); needH(x, IRMA); return s; });
  // 95.26 "E eu pisquei." — HIM: the eyes finally close... and the screen goes black with them
  at(95.26, 'pisquei', x => { const s = COR; guard(x, s); const sh = x.L > 0.52; N.setFace(sh ? { eyes: 'closed', mouth: 'grimace', tears: 1 } : { eyes: 'wide', mouth: 'grimace', sweat: 1, tears: 1 }); tint(1.15, 0.92, 0.9); lidHold(x, 0.5, 0.3); eyesShot(x, 4.4, 36, 0.1); needH(x, N, { noOcc: true }); return s; });
  // 96.64 "De manhã," — the eye opens on a golden dawn over the corn
  at(96.64, 'manha3', x => { const s = farm(x, 'dawn', V(0, 0, 100)); lidOpen(x, 0.3); scare(x, s, E.pai, V(-3.0, 0, 110), Math.PI, { post: true, head: [0.1, 0, 0.04] }, { noFrame: true }); scare(x, s, E.heroi, V(3.0, 0, 110), Math.PI, { post: true, head: [0.1, 0, -0.04] }, { noFrame: true });
    camPath(x, V(4, 30, 64), V(2, 24, 74), V(0, 2, 108), V(0, 3, 110), 48); needV(x, V(0, 4, 110), 'clareira'); return s; });
  // 97.69 "tinha dois espantalhos no milharal," — the clearing: TWO scarecrows on posts
  at(97.69, 'dois', x => { const s = farm(x, 'dawn', V(0, 0, 108)); const a = scare(x, s, E.pai, V(-3.0, 0, 110), Math.PI, { post: true, head: [0.1, 0.05, 0.04] }); const b = scare(x, s, E.heroi, V(3.0, 0, 110), Math.PI, { post: true, head: [0.1, -0.05, -0.04] });
    camPath(x, V(-0.6, 4.6, 91.5), V(-0.2, 5.0, 95.5), V(0, 5.0, 110), V(0, 5.4, 110), 52); needE(x, a, { noOcc: true }); needE(x, b, { noOcc: true }); return s; });
  // 99.66 "lado a lado." — slow lateral orbit: the two side by side, wind in the corn
  at(99.66, 'lado', x => { const s = farm(x, 'dawn', V(0, 0, 108)); const a = scare(x, s, E.pai, V(-3.0, 0, 110), Math.PI, { post: true, head: [0.1, 0.05, 0.04], wind: 1 }); const b = scare(x, s, E.heroi, V(3.0, 0, 110), Math.PI, { post: true, head: [0.1, -0.05, -0.04], wind: 1 });
    const ang = -1.25 + 0.15 * eio(x.u); camAt(x, V(Math.sin(ang) * 7.8, 5.2, 110 - Math.cos(ang) * 7.8), V(0, 5.4, 110), 50); needE(x, a, { noOcc: true }); needE(x, b, { noOcc: true }); return s; });
  // 100.54 "Um com o relógio do meu pai," — the watch on the left one's wrist, catching the first sun
  at(100.54, 'relogio2', x => { const s = farm(x, 'dawn', V(0, 0, 108)); const e = scare(x, s, E.pai, V(-3.0, 0, 110), Math.PI, { post: true, head: [0.1, 0.05, 0.04] }, { noFrame: true }); scare(x, s, E.heroi, V(3.0, 0, 110), Math.PI, { post: true }, { noFrame: true }); const w = e.watchP();
    camPath(x, w.clone().add(V(-1.2, 0.8, -3.6)), w.clone().add(V(-0.6, 0.4, -2.0)), w.clone().add(V(0.2, 0.3, 0)), w, 38, { punch: 0.85, pk: 0.12 }); glowAt(x, s, w.clone().add(V(-0.15, 0.1, -0.15)), 0.7 * Math.sin(Math.PI * seg(x.L, 0.8, 1.6)), 0.8, '#fff2b0'); x.focus = 2.4; x.lensOk = new Set(['espantalho-pai']); needV(x, w, 'relogio'); return s; });
  // 102.51 "o outro com a minha camisa vermelha." — the right one: red tank top, blue top hat. Push in to the sack face
  at(102.51, 'camisa', x => { const s = farm(x, 'dawn', V(0, 0, 108)); scare(x, s, E.pai, V(-3.0, 0, 110), Math.PI, { post: true }, { noFrame: true }); const e = scare(x, s, E.heroi, V(3.0, 0, 110), Math.PI, { post: true, head: [0.1, -0.05, -0.04] }); const c = e.chestP(), f = e.faceP();
    camPath(x, c.clone().add(V(1.2, 0.2, -6.4)), f.clone().add(V(0.6, -0.4, -4.4)), c, f.clone().add(V(0, -0.4, 0)), 42, { punch: 1.22, pk: 0.15 }); needE(x, e); return s; });
  // 105.01 "Nesta cidade, ninguém pisca na plantação." — crane up: scarecrows everywhere in the corn, all watching the house
  const FIELD6 = [[-14, 96], [12, 98], [-20, 120], [18, 124], [-8, 132], [9, 138]];
  at(105.01, 'cidade', x => { const s = farm(x, 'morning', V(0, 0, 110)); scare(x, s, E.pai, V(-3.0, 0, 110), Math.PI, { post: true }, { noFrame: true }); scare(x, s, E.heroi, V(3.0, 0, 110), Math.PI, { post: true }, { noFrame: true });
    FIELD6.forEach(([px, pz], i) => scare(x, s, E.field[i], V(px, 0, pz), Math.PI + px * 0.012, { post: true, head: [0.1, 0, 0.05 * (i % 2 ? 1 : -1)] }, { noFrame: true }));
    const k = eio(x.u); camAt(x, V(mix(0, 3, k), mix(5, 34, k), mix(90, 78, k)), V(0, mix(5, 2, k), mix(110, 114, k)), 50); needV(x, V(0, 5, 110), 'clareira'); return s; });
  // 107.99 "Agora, eu nunca mais pisco." — HIS scarecrow face, extreme close... blink... and its head has turned to look straight at us
  at(107.99, 'nunca', x => { const s = farm(x, 'morning', V(0, 0, 108)); scare(x, s, E.pai, V(-3.0, 0, 110), Math.PI, { post: true }, { noFrame: true }); const mv = lid(x, 1.4, 0.3);
    const e = scare(x, s, E.heroi, V(3.0, 0, 110), Math.PI, { post: true, head: mv ? [0.02, 0, 0] : [0.14, -0.45, -0.06] }); const f = e.faceP();
    camPath(x, f.clone().add(V(0.4, 0.1, -5.6)), f.clone().add(V(0.2, 0.05, -3.8)), f.clone().add(V(0, -0.15, 0)), f.clone().add(V(0, -0.1, 0)), 38, { punch: 1.6, pk: 0.12 }); needE(x, e); return s; });
