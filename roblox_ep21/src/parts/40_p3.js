  // ======================= PART 3 (56.47 – 83.66 s) — the night =======================
  const DOOR_IN = 1; // sister's door: already swung open into her room (leaf against the hall wall)
  const TORTO_P = V(-7.0, 0, -10), TORTO_RY = Math.PI / 2;
  const torto = (x, s, pose = {}, o = {}) => scare(x, s, E.torto, TORTO_P, TORTO_RY, { drop: 0.9, head: [0.1, 0, 0], ...pose }, { allowObst: new Set(['batente', 'irma', 'parede']), ...o });
  const HN = V(0.7, 0, -8.0); // where HE stands facing her door
  const atWin = V(0.6, 0, -14.2); // HIM at the corridor window (facing -z)
  // 56.47 "Na porta," — he stops: her door creaks open by itself (pink light spilling out)
  at(56.47, 'porta', x => { const s = COR; nightLook(0.8); s.userData.sisDoor.set(0.15 + 0.85 * eio(seg(x.L, 0.04, 0.9))); put(x, s, N, 0.9, -4.6, Math.PI); walkPath(N, x.L, 0, 0.5, [0.9, -3.6], [0.8, -5.6], { stride: 1.4 }); alive(N, x.t, 0.4); lookTo(N, V(-6, 4.4, -10), sm(seg(x.L, 0.3, 0.8)));
    N.setFace({ eyes: 'wide', mouth: 'o', sweat: 0.6, look: [-0.5, 0] }); camPath(x, V(2.6, 4.8, -15.6), V(2.3, 4.7, -14.6), V(0.4, 4.2, -5.2), V(0.2, 4.2, -5.4), 44); needH(x, N); return s; });
  // 57.54 "tinha um espantalho." — in the doorway, lit from behind by her pink lamp: a scarecrow
  at(57.54, 'espantalho2', x => { const s = COR; nightLook(0.8); s.userData.sisDoor.set(DOOR_IN); const e = torto(x, s); camPath(x, V(0.2, 3.4, -6.4), V(-0.4, 3.6, -7.0), e.faceP().add(V(0, -0.4, 0)), e.faceP(), 42, { punch: 0.04, pk: 0.22 }); needE(x, e); return s; });
  // 58.30 "Mas não era o nosso." — HIM: a slow "no" with his head, sweating
  at(58.30, 'naoera', x => { const s = COR; nightLook(0.8); s.userData.sisDoor.set(DOOR_IN); put(x, s, N, HN.x, HN.z, -Math.PI / 2 + 0.25); alive(N, x.t, 0.5); headShake(N, x.L, sm(seg(x.L, 0.15, 0.3)) * (1 - sm(seg(x.L, 0.8, 1.0))) * 0.8);
    N.setFace({ eyes: 'wide', mouth: 'wavy', sweat: 0.9, brow: -0.6 }); torto(x, s, {}, { noFrame: true }); faceShot(x, N, 7.2, -0.4, 0.03, 40, { push: 0.1, dy: -0.6 }); needH(x, N); return s; });
  // 59.60 "Era outro." — low angle on IT: a different sack face, a crooked stitched grin
  at(59.60, 'outro', x => { const s = COR; nightLook(0.8); s.userData.sisDoor.set(DOOR_IN); const e = torto(x, s); camPath(x, V(-2.8, 3.2, -8.2), V(-3.4, 3.6, -8.8), e.faceP(), e.faceP(), 40); needE(x, e); return s; });
  // 60.36 "Mais alto," — tilt up its whole body, from the boots to the head
  at(60.36, 'alto', x => { const s = COR; nightLook(0.8); s.userData.sisDoor.set(DOOR_IN); const e = torto(x, s, {}, { noFrame: x.L < 0.55 }); const k = eio(x.u);
    camAt(x, V(-1.8, mix(1.4, 3.6, k), -9.4), V(-7.0, mix(1.2, 6.8, k), -10), 46); if (x.L > 0.55) needE(x, e); return s; });
  // 61.22 "torto," — Dutch angle on its tilted head
  at(61.22, 'torto', x => { const s = COR; nightLook(0.8); s.userData.sisDoor.set(DOOR_IN); const e = torto(x, s); const f = e.faceP(); const a = 0.26 * eio(seg(x.L, 0, 0.6)); camera.up.set(0, Math.cos(a), Math.sin(a));
    camPath(x, V(-3.0, 6.0, -9.2), V(-3.5, 6.2, -9.5), f, f, 40); needE(x, e); return s; });
  // 62.16 "com o chapéu rasgado." — orbit around the torn straw hat
  at(62.16, 'chapeu', x => { const s = COR; nightLook(0.8); s.userData.sisDoor.set(DOOR_IN); const e = torto(x, s, {}, { noFrame: true }); const h = e.hat.getWorldPosition(V(0, 0, 0)); const a = -0.5 + 0.8 * eio(x.u);
    camAt(x, h.clone().add(V(Math.cos(a) * 3.2 + 0.2, 0.9, Math.sin(a) * 3.2)).add(V(0, 0, 0)), h, 40); x.focus = 3.2; needV(x, h, 'chapeu'); x.lensOk = new Set(['espantalho-torto']); return s; });
  // 63.18 "E pela janela, no quintal," — he turns to the window at the end of the corridor; moonlight on his face
  at(63.18, 'janela', x => { const s = COR; nightLook(0.8); s.userData.sisDoor.set(DOOR_IN); const k = eio(seg(x.L, 0.0, 0.7)); put(x, s, N, mix(HN.x, atWin.x, k), mix(HN.z, atWin.z, k), mix(-Math.PI / 2, -Math.PI, k)); if (k > 0 && k < 1) walkPath(N, x.L, 0, 0.7, [HN.x, HN.z], [atWin.x, atWin.z], { face: false });
    alive(N, x.t, 0.5); N.setFace({ eyes: 'wide', mouth: 'flat', sweat: 0.6 }); torto(x, s, {}, { noFrame: true }); camPath(x, V(-0.8, 4.8, -18.4), V(-0.4, 4.7, -18.0), V(0.4, 4.4, -12), V(0.6, 4.6, -14.2), 44); needH(x, N); return s; });
  // 64.94 "eu vi o nosso espantalho," — the yard at night: OUR scarecrow under the lamp
  at(64.94, 'vi', x => { const s = farm(x, 'night', V(-7, 0, 32)); const e = scare(x, s, E.pai, FM.sc.yard, Math.PI, { drop: 0.9, head: [0.1, 0, 0.04] });
    camPath(x, V(-4.6, 3.4, 25.0), V(-5.6, 4.2, 27.2), e.faceP().add(V(0, -0.6, 0)), e.faceP(), 44); needE(x, e); return s; });
  // 66.71 "parado, encarando o outro." — over its shoulder: the house; in her window, the crooked one staring back
  at(66.71, 'encarando', x => { const s = farm(x, 'night', V(0, 0, 20)); scare(x, s, E.pai, FM.sc.yard, Math.PI + 0.12, { drop: 0.9, head: [-0.05, 0.1, 0.04] }, { noFrame: true });
    const t2 = scare(x, s, E.torto, V(7, FM.porchY - 1.7, 6.95), 0, { drop: 0.95, head: [0.05, -0.1, 0] }, { allowObst: new Set(['casa']) });
    camPath(x, V(-11.2, 9.0, 43.0), V(-10.6, 8.6, 41.6), V(3.4, 5.0, 10), V(6.0, 5.0, 8.6), 44, { punch: 1.28, pk: 0.16 }); needE(x, t2, { noOcc: true }); return s; });
  // 68.69 "Foi aí que eu entendi." — HIM at the window: realization (punch-in on "entendi")
  at(68.69, 'entendi', x => { const s = COR; nightLook(0.8); s.userData.sisDoor.set(DOOR_IN); put(x, s, N, atWin.x, atWin.z, Math.PI); alive(N, x.t, 0.5); N.setFace(x.L < 0.58 ? { eyes: 'wide', mouth: 'flat' } : { eyes: 'circle', mouth: 'o', sweat: 0.6 }); startle(N, x.L, 0.58, 0.4);
    flash(x, 0.58, 0.05, 0.2); faceShot(x, N, 6.4, 0.25, 0.04, 40, { push: 0.1, punch: 0.58, pk: 0.25, dy: -0.6 }); needH(x, N); return s; });
  // 69.98 "Os espantalhos não são bonecos." — night: the field ones on their posts... blink -> all heads turned to us
  at(69.98, 'bonecos', x => { const s = farm(x, 'night', V(-6, 0, 46)); const mv = lid(x, 0.93, 0.34); [-16, -9, -2, 5].forEach((px, i) => scare(x, s, E.field[i], V(px, 0, 48.4), Math.PI, { post: true, head: mv ? [0.22, (px + 5.5) * 0.035, 0.18 * (i % 2 ? 1 : -1)] : [0.05, 0.5 * (i % 2 ? 1 : -1), 0.05] }, { noFrame: i !== 0 }));
    camPath(x, V(-25, 3.8, 39.5), V(-23, 4.2, 41.0), V(-12, 6.0, 48.4), V(-11.5, 6.2, 48.4), 46, { lin: true }); needE(x, E.field[0], { noOcc: true }); return s; });
  // 72.32 "São as pessoas" — (memory, daylight) a farmer in the corn path, nervous, eyes wide open
  const fazP = V(0, 0, 60);
  at(72.32, 'pessoas', x => { const s = farm(x, 'day', V(0, 0, 60)); flashback(); put(x, s, FAZ2, fazP.x, fazP.z, Math.PI); alive(FAZ2, x.t, 0.6); FAZ2.head.rotation.y += 0.3 * Math.sin(x.t * 2.2); FAZ2.setFace({ eyes: 'wide', mouth: 'wavy', sweat: 0.7, look: [0.5 * Math.sin(x.t * 2.2), 0] });
    faceShot(x, FAZ2, 6.8, 0.2, 0.05, 40, { push: 0.1, dy: -0.7 }); needH(x, FAZ2); return s; });
  // 73.36 "que piscaram na hora errada." — she BLINKS... the frame blinks... and in her place stands a scarecrow, straw raining down
  at(73.36, 'errada', x => { const s = farm(x, 'day', V(0, 0, 60)); flashback(); const sw = lid(x, 0.2, 0.42); if (!sw) { put(x, s, FAZ2, fazP.x, fazP.z, Math.PI); alive(FAZ2, x.t, 0.6); FAZ2.setFace(x.L > 0.06 ? { eyes: 'closed', mouth: 'flat' } : { eyes: 'wide', mouth: 'wavy', sweat: 0.7 }); faceShot(x, FAZ2, 6.8, 0.2, 0.05, 40, { push: 0.1, dy: -0.7 }); needH(x, FAZ2); }
    else { const e = scare(x, s, E.faz, fazP, Math.PI, { drop: 0.9, head: [0.1, 0, 0.05] }); strawBurst(x, s, fazP.clone().add(V(0, 3.2, 0)), seg(x.L, 0.41, 1.4)); shot(x, e.faceP().add(V(0, -0.8, 0)), V(Math.sin(0.2), 0.05, -Math.cos(0.2)), 6.8, 40, { push: 0.1 }); needE(x, e); } return s; });
  // 74.90 "Aquele no quintal" — the yard: OUR scarecrow, closer... the eye closes at the end
  at(74.90, 'quintal', x => { const s = farm(x, 'night', V(-7, 0, 32)); const e = scare(x, s, E.pai, FM.sc.yard, Math.PI, { drop: 0.9, head: [0.12, 0, 0.04] }); lidHold(x, 1.24, 0.2);
    camPath(x, V(-5.8, 4.6, 27.6), V(-6.3, 5.0, 29.0), e.faceP().add(V(0, -0.3, 0)), e.faceP(), 40); needE(x, e); return s; });
  // 76.34 "era o meu pai." — the eye opens: it is DAD standing there, in the same place, warm golden light around him
  at(76.34, 'meupai', x => { const s = farm(x, 'night', V(-7, 0, 32)); lidOpen(x, 0.24); put(x, s, PAI, FM.sc.yard.x, FM.sc.yard.z, Math.PI); alive(PAI, x.t, 0.5); PAI.setFace({ eyes: 'happy', mouth: 'smile' }); aura(x, s, V(FM.sc.yard.x, 2.6, FM.sc.yard.z), 0.9, 2.4); glowAt(x, s, headP(PAI, 0.2), 0.35, 4.2, '#ffd890');
    warm(1.4); const p = headP(PAI, -0.3); camPath(x, V(-5.8, 4.6, 27.4), V(-6.2, 5.0, 28.6), p.clone().add(V(0, -0.5, 0)), p, 42); needH(x, PAI); return s; });
  // 77.06 "Ele nunca quis atacar a gente." — HIM at the window: tender, a tear, slow "no"
  at(77.06, 'atacar', x => { const s = COR; nightLook(0.6); warm(0.4); s.userData.sisDoor.set(DOOR_IN); put(x, s, N, atWin.x, atWin.z, Math.PI); alive(N, x.t, 0.5); headShake(N, x.L * 0.6, 0.5 * sm(seg(x.L, 0.1, 0.3)) * (1 - sm(seg(x.L, 1.2, 1.6)))); N.setFace({ eyes: 'sad', mouth: 'frown', tears: sm(seg(x.L, 0.3, 1.0)) });
    faceShot(x, N, 5.8, -0.2, 0.04, 38, { push: 0.1, dy: -0.6 }); needH(x, N); return s; });
  // 78.76 "Ele estava chegando perto para proteger a minha irmã," — the porch again: but now we see it FACING OUT, guarding her window, gold aura
  at(78.76, 'proteger', x => { const s = farm(x, 'night', V(6, 0, 14)); const e = scare(x, s, E.pai, V(7, FM.porchY, 11.4), 0, { drop: 0.55 + 0.1 * Math.sin(x.t), fwd: -0.1, head: [0.15, 0, 0.04] }); aura(x, s, V(7, FM.porchY + 3.2, 11.4), 0.8, 2.4); warm(0.6);
    camPath(x, V(4.4, 3.6, 24.6), V(5.6, 4.2, 21.4), V(6.8, 5.2, 10), V(7.0, 5.6, 10), 44); needE(x, e); needV(x, V(7, 5.0, 8), 'janela'); return s; });
  // 81.66 "antes que um dos outros chegasse primeiro." — the corn edge at night: a whole row of scarecrows facing the house... blink -> they are over the fence
  at(81.66, 'outros', x => { const s = farm(x, 'night', V(0, 0, 44)); const mv = lid(x, 0.9, 0.34); [-20, -13, -6, 6, 13, 20].forEach((px, i) => scare(x, s, E.field[i], V(px + (mv ? 0.6 : 0), 0, mv ? 41.4 - (i % 2) * 1.5 : 47.6), Math.PI + (px > 0 ? 0.12 : -0.12), { drop: 0.88, head: [0.18, 0, 0.12 * (i % 2 ? 1 : -1)] }, { noFrame: true, allowObst: new Set(['cerca']) }));
    camPath(x, V(0.0, 6.0, 18), V(0.0, 6.5, 22), V(0, 4.5, 46), V(0, 4.7, 46), 50); needV(x, V(0, 4.5, 46), 'milho'); return s; });
