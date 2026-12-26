  // ======================= PART 1 (0 – 28.0 s) =======================
  // town hall: facade at world x -62 facing +x; the mayor's portrait (live) at (-61.3, 13.6, -40)
  const PORT = V(-56.9, 11.6, -40);
  // 0.00 "Nesta cidade," — HIM walks toward us across the square in front of the town hall; the mayor's big portrait smiles above him
  at(0.0, 'abertura', x => { const s = W_; const T_ = x.t; sunAt(V(-50, 0, -40)); wput(x, N, -49, -38.6, Math.PI / 2); walkPath(N, x.L, 0, 1.1, [-49.2, -38.6], [-45.0, -38.9]); alive(N, T_); N.setFace({ eyes: 'normal', mouth: 'smile' });
    const g = gestW(x.L, 0.45, 9, 0.3); pose15(N, 'armsOpen', g, T_); if (g > 0.3) N.setFace({ eyes: 'happy', mouth: 'grin' }); lookTo(N, camera.position, 0.6);
    livePhoto(x, 'pref', STU); prefPhoto(x, { wave: 0 }); camPath(x, V(-36.4, 5.2, -36.8), V(-37.6, 5.4, -37.2), V(-50, 5.8, -39.8), V(-50.5, 6.2, -39.8), 56, { punch: 0.45, pk: 0.06 });
    needH(x, N); need(x, () => PORT.clone(), 'retrato', { noOcc: true }); return s; });
  // 0.86 "as fotos se mexem." — the portrait up close: the painted mayor turns his head and WAVES at us from inside the frame
  at(0.86, 'mexem', x => { const s = W_; sunAt(V(-55, 0, -40)); livePhoto(x, 'pref', STU); const w = gestW(x.L, 0.55, 9, 0.35); prefPhoto(x, { wave: w, follow: -0.15 * eio(seg(x.L, 0.2, 0.7)) });
    camPath(x, V(-44.5, 10.4, -38.4), V(-47.0, 11.2, -39.2), PORT.clone().add(V(0, -0.4, 0)), PORT.clone(), 44, { punch: 0.82, pk: 0.08 }); need(x, () => PORT.clone(), 'retrato', { noOcc: true }); x.noBg = true; return s; });
  // 2.42 "E hoje," — living room: HIM comes in from the hall door, glances at the photo wall
  at(2.42, 'hoje', x => { const s = SALA; const T_ = x.t; put(x, s, N, 9.6, 6.8, -2.4); walkPath(N, x.L, 0, 1.05, [9.6, 6.8], [6.4, 1.8]); alive(N, T_); N.setFace({ eyes: 'normal', mouth: 'smile' }); lookTo(N, RM.photo, sm(seg(x.L, 0.5, 1.0)) * 0.8);
    livePhoto(x, 'beach', PRAIA); famPhoto(x, 'base'); camPath(x, V(1.6, 5.4, -5.4), V(2.4, 5.3, -4.4), V(8.0, 4.0, 4.4), V(6.6, 4.2, 2.0), 46); needH(x, N); return s; });
  // 3.51 "na foto da minha família," — the beach photo over the sofa (live: the family laughing inside it); slow push-in
  at(3.51, 'nafoto', x => { const s = SALA; livePhoto(x, 'beach', PRAIA); famPhoto(x, 'base'); const P0 = RM.photo.clone();
    camPath(x, V(1.2, 6.0, 6.8), V(0.4, 6.8, 1.4), P0.clone().add(V(0, -0.8, 0)), P0.clone().add(V(0, -0.1, 0)), 44); need(x, () => P0.clone(), 'foto', { noOcc: true }); return s; });
  // 4.79 "apareceu alguém" — HIM in front of the sofa: jolts back, eyes huge (O.O), "!" pops
  at(4.79, 'alguem', x => { const s = SALA; const T_ = x.t; put(x, s, N, 1.2, -1.6, Math.PI - 0.2); alive(N, T_); startle(N, x.L, 0.36); const k = x.L > 0.36; N.setFace(k ? { eyes: 'shock', mouth: 'o', brow: -0.6, sweat: 1 } : { eyes: 'normal', mouth: 'smile' });
    pose15(N, 'scared', gestW(x.L, 0.4, 9, 0.25), T_, { face: false }); ex(x, s, N, 0.42); livePhoto(x, 'beach', PRAIA); famPhoto(x, 'mon');
    shot(x, headP(N, -0.35), V(-0.12, 0.05, -1), 5.6, 42, { push: 0.1, orb: 0.06, punch: 0.4, pk: 0.12 }); needH(x, N); return s; });
  // 5.50 "atrás do meu pai." — INSIDE the photo: the family laughing… and far behind dad, by the sea, a dark figure with its back to us
  at(5.50, 'atras', x => { const s = PRAIA; const T_ = x.t; photoLook(); famPhoto(x, 'mon', { direct: true }); const G = PH.VO; G.noFrame = true; for (const c of [PH.MOM, PH.SIS, PH.DAD, PH.N]) c.noFrame = true;
    const k = eio(x.u); camAt(x, V(-2.6, 4.4, 14.5).lerp(V(-6.6, 4.0, 4.6), k), V(-4.4, 4.4, -1).lerp(V(-8.8, 3.4, -27), k), 40); bokeh.uniforms.aperture.value = 0.0004;
    need(x, () => G.root.position.clone().add(V(0, 3.2, 0)), 'sombra', { noOcc: true }); return s; });
  // 6.69 "Aqui, ninguém tira foto sério." — the square: a photographer aims; three people pull silly faces; FLASH on "sério"
  at(6.69, 'serio', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); const Z0 = 28;
    wput(x, A1, -3.9, Z0, 0.18); wput(x, K1, 0, Z0 + 1.6, 0); wput(x, A2, 3.9, Z0, -0.18); for (const [c, i] of [[A1, 0], [K1, 1], [A2, 2]]) alive(c, T_ + i);
    const g = gestW(x.L, 0.3, 9, 0.35); pose15(A1, 'hips', g, T_, { face: false }); A1.setFace({ eyes: 'squeeze', mouth: 'tongue' }); A1.head.rotation.z += 0.25 * g;
    pose15(K1, 'cheer', gestW(x.L, 0.15, 9, 0.35), T_, { face: false }); K1.setFace({ eyes: 'roll', mouth: 'mega', grin: 1 }); pose15(A2, 'shrug', gestW(x.L, 0.45, 9, 0.35), T_, { face: false }); A2.setFace({ eyes: 'wide', mouth: 'o', browUp: 1 }); A2.head.rotation.z -= 0.2 * g;
    wput(x, FOT, 2.6, Z0 + 9.5, Math.PI + 0.25); alive(FOT, T_); FOT.noFrame = true; FOT.setFace({ eyes: 'closed', mouth: 'smile' }); FOT.root.updateMatrixWorld(true); const cp = FOT.head.localToWorld(V(0, 0.68, 1.05)); reach(FOT, FOT.armR, FOT.head.localToWorld(V(-0.48, 0.5, 1.0)), 1); reach(FOT, FOT.armL, FOT.head.localToWorld(V(0.48, 0.5, 1.0)), 1);
    const cm = P.camOld; s.add(cm); cm.position.copy(cp); cm.rotation.set(0, FOT.root.rotation.y, 0); cm.scale.setScalar(0.8); const fk = 1 - seg(x.L, 1.70, 1.95); cm.userData.flash(x.L > 1.7 ? fk : 0); flash(x, 1.70, 0.5, 0.25);
    x.blobs.push({ obj: cm, center: () => cm.position.clone(), r: 0.5, hold: { fotografo: 'R' }, allow: new Set(['fotografo']) });
    camPath(x, V(-2.0, 5.2, Z0 + 19.0), V(-1.8, 5.0, Z0 + 17.4), V(0, 4.0, Z0), V(0, 4.2, Z0), 60, { punch: 1.7, pk: 0.08 }); for (const c of [A1, K1, A2]) needH(x, c); return s; });
  // 8.89 "Na foto de formatura," — school corridor: the graduation photo over the trophy case (students waving inside it)
  at(8.89, 'formatura', x => { const s = ESC; livePhoto(x, 'grad', STU); gradPhoto(x); const P0 = V(0, 7.0, -10.42); camPath(x, V(-1.4, 6.2, 4.6), V(-0.6, 6.8, 0.0), P0.clone().add(V(0, -1.2, 0)), P0.clone().add(V(0, -0.3, 0)), 44); need(x, () => P0.clone(), 'foto', { noOcc: true }); return s; });
  // 10.09 "o professor de química" — inside: the chemistry teacher (lab coat, glasses) in the middle of the class… asleep
  at(10.09, 'quimica', x => { const s = STU; photoLook(); const t = gradPhoto(x, { direct: true, zzz: 0 }); for (const c of PH.STU) c.noFrame = true; x.live.push(); faceShot(x, t, 6.2, 0.35, 0.02, 40, { push: 0.16, orb: -0.08 }); needH(x, t); return s; });
  // 11.04 "continua dormindo de boca aberta." — closer: head lolling, mouth wide open, Z z z floating up
  at(11.04, 'dormindo', x => { const s = STU; photoLook(); const t = gradPhoto(x, { direct: true }); for (const c of PH.STU) c.noFrame = true; t.setFace({ eyes: 'closed', mouth: x.L > 1.15 ? 'scream' : 'o', brow: null }); faceShot(x, t, 4.4, -0.25, 0.1, 40, { push: 0.14, orb: 0.08, punch: 1.18, pk: 0.1 }); needH(x, t); return s; });
  // 12.96 "Na foto de casamento dos vizinhos," — the neighbours' room: the wedding photo over the sideboard with flowers
  at(12.96, 'casamento', x => { const s = VIZ; livePhoto(x, 'wed', STU); wedPhoto(x, { roll: 0 }); const P0 = V(0, 7.0, -10.42); camPath(x, V(1.6, 5.4, 5.4), V(0.7, 6.4, 0.6), P0.clone().add(V(0, -1.6, 0)), P0.clone().add(V(0, -0.4, 0)), 44); need(x, () => P0.clone(), 'foto', { noOcc: true }); return s; });
  // 14.84 "a noiva vive revirando os olhos" — inside: the bride smiles… then ROLLS her eyes (on "revirando") and turns her head away
  at(14.84, 'noiva', x => { const s = STU; photoLook(); const r = eio(seg(x.L, 0.8, 1.1)); const b = wedPhoto(x, { direct: true, roll: r }); PH.GROOM.noFrame = true; faceShot(x, b, 4.6, -0.3, 0.06, 40, { push: 0.12, orb: 0.06, punch: 0.85, pk: 0.1 }); needH(x, b); return s; });
  // 16.50 "para o noivo." — whip to the groom: proudly grinning, totally oblivious
  at(16.67, 'noivo', x => { const s = STU; photoLook(); const b = wedPhoto(x, { direct: true, roll: 1 }); const g = PH.GROOM; PH.BRIDE.noFrame = true; g.setFace({ eyes: 'happy', mouth: 'grin', blush: 1 }); g.head.rotation.y += 0.25;
    faceShot(x, g, 4.4, 0.25, 0.06, 40, { push: 0.16, orb: -0.1 }); needH(x, g); return s; });
  // 17.12 "E o retrato do prefeito" — low angle up the town hall facade to the huge portrait
  at(17.12, 'prefeito', x => { const s = W_; sunAt(V(-55, 0, -40)); livePhoto(x, 'pref', STU); prefPhoto(x, {}); camPath(x, V(-44, 2.2, -35.0), V(-45.5, 3.4, -36.4), V(-57, 10.0, -40), V(-57, 11.4, -40), 50); need(x, () => PORT.clone(), 'retrato', { noOcc: true }); x.noBg = true; return s; });
  // 18.37 "pisca" — punch-in: the painted mayor WINKS
  at(18.37, 'pisca', x => { const s = W_; sunAt(V(-55, 0, -40)); livePhoto(x, 'pref', STU); const w = x.L > 0.08 && x.L < 0.42 ? 1 : 0; prefPhoto(x, { wink: w });
    camPath(x, V(-48.6, 12.4, -39.2), V(-49.8, 12.5, -39.6), PORT.clone().add(V(0, 0.6, 0)), PORT.clone().add(V(0, 0.8, 0)), 40, { punch: 0.0, pk: 0.12 }); need(x, () => PORT.clone().add(V(0, 0.8, 0)), 'retrato', { noOcc: true }); x.noBg = true; return s; });
  // 18.84 "para todo mundo que passa." — people walk past below; the portrait's head follows them and winks again
  at(18.84, 'passa', x => { const s = W_; const T_ = x.t; sunAt(V(-48, 0, -40)); livePhoto(x, 'pref', STU);
    wput(x, A1, -50, -31, Math.PI); walkPath(A1, x.L, 0, 1.75, [-50.4, -31.5], [-50.4, -46.5]); alive(A1, T_); A1.setFace({ eyes: 'normal', mouth: 'smile' });
    wput(x, K2, -47, -46, 0); walkPath(K2, x.L, 0, 1.75, [-46.6, -47.5], [-46.6, -33.5]); alive(K2, T_ + 1); K2.setFace({ eyes: 'happy', mouth: 'smile' });
    const fol = 0.45 * Math.sin(x.L * 1.9); const w = x.L > 1.05 && x.L < 1.35 ? 1 : 0; prefPhoto(x, { wink: w, follow: fol });
    camPath(x, V(-35.5, 7.4, -39.0), V(-37.0, 7.6, -39.4), V(-52, 6.6, -40), V(-53, 7.2, -40), 50); need(x, () => PORT.clone(), 'retrato', { noOcc: true }); if (x.u > 0.4 && x.u < 0.6) needH(x, A1, { noOcc: true }); A1.noFrame = true; K2.noFrame = true; return s; });
  // 20.54 "A foto da minha família fica na sala." — the living room, wide: sofa, lamps, plants… and the photo over the sofa; HIM looks at it
  at(20.54, 'sala', x => { const s = SALA; const T_ = x.t; put(x, s, N, 5.2, -2.4, 0.55); alive(N, T_); N.setFace({ eyes: 'happy', mouth: 'smile' }); lookTo(N, camera.position, 0.6); pose15(N, 'armsOpen', gestW(x.L, 0.5, 9, 0.4), T_, { face: false });
    livePhoto(x, 'beach', PRAIA); famPhoto(x, 'base'); camPath(x, V(9.5, 6.2, 10.5), V(8.2, 6.4, 8.0), V(2.2, 5.0, -6.0), V(2.0, 5.4, -7.0), 50); needH(x, N); need(x, () => RM.photo.clone(), 'foto', { noOcc: true }); return s; });
  // 22.53 "Meu pai," / 23.23 "minha mãe," / 24.00 "eu" / 24.44 "e a minha irmãzinha." — a burst of close-ups INSIDE the photo
  const famClose = (who, ang, extra) => x => { const s = PRAIA; photoLook(); famPhoto(x, 'base', { direct: true }); const c = PH[who]; for (const o of [PH.DAD, PH.MOM, PH.N, PH.SIS]) if (o !== c) o.noFrame = true; if (extra) extra(x, c); faceShot(x, c, c === PH.SIS ? 3.6 : 4.2, ang, 0.05, 40, { push: 0.18, orb: 0.1 }); needH(x, c); return s; };
  at(22.53, 'pai', famClose('DAD', -0.45)); at(23.23, 'mae', famClose('MOM', 0.45)); at(24.00, 'eu', famClose('N', 0.2)); at(24.44, 'irma', famClose('SIS', -0.15, (x, c) => hearts(x, PRAIA, headP(c, 0.6), 0.7, 0.8)));
  // 25.39 "Na praia, rindo." — the whole photo world: crane down over the sand, the family laughing together, the sea behind
  at(25.39, 'praia', x => { const s = PRAIA; photoLook(); famPhoto(x, 'base', { direct: true }); const k = eio(x.u); camAt(x, V(3.0, 7.6, 15.5).lerp(V(1.4, 5.0, 12.5), k), V(0, 3.4, 0).lerp(V(0, 3.8, 0), k), 46); for (const c of [PH.DAD, PH.MOM, PH.N, PH.SIS]) needH(x, c); return s; });
  // 25.98 "É a foto mais feliz da casa." — back in the room: HIM in front of the photo, hand on the heart, little hearts rising
  at(25.98, 'feliz', x => { const s = SALA; const T_ = x.t; put(x, s, N, 3.6, -7.7, -0.35); alive(N, T_); const g = gestW(x.L, 0.25, 9, 0.4); pose15(N, 'chest', g, T_); N.setFace({ eyes: 'happy', mouth: 'grin', blush: 0.8 }); lookTo(N, camera.position, 0.5);
    hearts(x, s, headP(N, 0.4), sm(seg(x.L, 0.5, 1.0)), 1.0); livePhoto(x, 'beach', PRAIA); famPhoto(x, 'base');
    camPath(x, V(6.4, 5.6, 1.6), V(5.6, 5.8, -0.2), V(1.6, 5.4, -9.0), V(1.8, 5.6, -9.0), 46); needH(x, N); need(x, () => RM.photo.clone(), 'foto', { noOcc: true }); return s; });
