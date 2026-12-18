  // ======================= PART 2 (28.0 – 59.7 s) =======================
  // wall calendar in the living room (left wall, between the window and the clock): weekday on the band, day number, month below; flips on the cut
  const CALP = V(-14.5, 5.9, 4.4);
  const calShot = (from, to, o = {}) => x => { const s = SALA; const cal = P.cal; s.add(cal); cal.position.copy(CALP); cal.rotation.y = Math.PI / 2; cal.scale.setScalar(0.45);
    cal.set({ top: from[0], big: from[1], sub: 'DEZEMBRO', band: '#2a62d8' }, { top: to[0], big: to[1], sub: 'DEZEMBRO', band: o.band || '#e8283a', circle: !!o.circle }, eio(seg(x.L, 0.1, 0.42)));
    if (o.sun) { tint(1.08, 1.0, 0.88); } livePhoto(x, 'beach', PRAIA); famPhoto(x, o.st || 'mon');
    camPath(x, CALP.clone().add(V(6.6, 0.2, -1.2)), CALP.clone().add(V(4.4, 0.0, -0.5)), CALP.clone().add(V(0, -0.2, 0)), CALP.clone().add(V(0, -0.1, 0)), 42, { punch: 0.42, pk: 0.06 }); need(x, () => CALP.clone(), 'calendario', { noOcc: true }); return s; };
  // HIM standing ON the sofa cushion (feet at the cushion top) to be at the photo's height
  const SOFA_Y = 1.5;
  // 28.02 "Na segunda," — the calendar flips to SEGUNDA 8
  at(28.02, 'segunda', calShot(['DOMINGO', '7'], ['SEGUNDA', '8']));
  // 28.98 "eu reparei numa sombra" — HIM in front of the sofa, leaning toward the photo, squinting, hand on chin
  at(28.98, 'reparei', x => { const s = SALA; const T_ = x.t; put(x, s, N, 1.6, -8.0, Math.PI - 0.25); alive(N, T_); const g = gestW(x.L, 0.2, 9, 0.4); pose15(N, 'think', g, T_, { face: false }); N.setFace({ eyes: 'squeeze', mouth: 'flat', brow: 0.4 }); N.torso.rotation.x += 0.18 * g; N.head.rotation.x += -0.3;
    livePhoto(x, 'beach', PRAIA); famPhoto(x, 'mon'); camAt(x, V(6.5, 5.8, -9.6).lerp(V(6.0, 5.6, -9.2), eio(x.u)), headP(N, -0.3), 42); needH(x, N); return s; });
  // 30.36 "no fundo, perto do mar." — inside the photo: past the laughing family, a dark figure at the water's edge, back turned
  at(30.36, 'fundo', x => { const s = PRAIA; const T_ = x.t; photoLook(); const G = famPhoto(x, 'mon', { direct: true }); for (const c of [PH.DAD, PH.MOM, PH.N, PH.SIS]) c.noFrame = true; G.noFrame = true;
    const k = eio(x.u); camAt(x, V(-3.2, 2.6, 4.6).lerp(V(-5.6, 2.8, -6.0), k), V(-8.4, 3.4, -28).lerp(V(-9.0, 3.2, -28.6), k), 38); bokeh.uniforms.aperture.value = 0.0003; need(x, () => G.root.position.clone().add(V(0, 3.2, 0)), 'sombra', { noOcc: true }); return s; });
  // 31.93 "Achei que era sujeira no vidro." — HIM shrugs, "?" pops
  at(31.93, 'sujeira', x => { const s = SALA; const T_ = x.t; put(x, s, N, 1.2, -8.0, Math.PI - 0.15); alive(N, T_); const g = gestW(x.L, 0.3, 9, 0.35); pose15(N, 'shrug', g, T_, { face: false }); N.setFace({ eyes: 'normal', mouth: 'wavy', brow: -0.5 }); N.head.rotation.x -= 0.2; qq(x, s, N, 0.5);
    livePhoto(x, 'beach', PRAIA); famPhoto(x, 'mon'); camAt(x, V(-4.0, 5.6, -9.4).lerp(V(-3.6, 5.4, -9.0), eio(x.u)), headP(N, -0.3), 42); needH(x, N); return s; });
  // 33.51 "Limpei." — HIM climbs on the sofa and rubs the glass with a yellow cloth (circles); a little sparkle
  at(33.51, 'limpei', x => { const s = SALA; const T_ = x.t; put(x, s, N, 1.3, -10.6, Math.PI / 2 + 0.3, SOFA_Y); N.allowObst = new Set(['sofá']); alive(N, T_); N.setFace({ eyes: 'squeeze', mouth: 'grimace', sweat: 0.6 });
    const a = T_ * 9; const tp = V(1.9 + 0.4 * Math.cos(a), 6.6 + 0.35 * Math.sin(a), RM.photo.z + 0.62); reach(N, N.armR, tp, sm(seg(x.L, 0, 0.2))); N.torso.rotation.x += 0.1; lookTo(N, tp.clone().lerp(camera.position, 0.5 * sm(seg(x.L, 0.3, 0.6))), 0.6);
    const cl_ = P.cloth; s.add(cl_); cl_.position.copy(palm(N, 'R')).add(V(0, 0, -0.18)); cl_.rotation.set(Math.PI / 2, 0, a * 0.2); sparks(x, s, V(1.9, 6.6, RM.photo.z + 0.5), { r: 0.9, size: 0.25, amt: 0.7, up: 0.8 });
    livePhoto(x, 'beach', PRAIA); famPhoto(x, 'mon'); camPath(x, V(7.8, 6.0, -8.6), V(7.0, 6.2, -9.4), V(1.6, 6.0, -11.0), V(1.6, 6.2, -11.2), 46); needH(x, N); return s; });
  // 34.21 "Ela continuou lá." — the clean glass shines… and the dark figure is STILL there (close on that corner of the photo)
  at(34.21, 'continuou', x => { const s = PRAIA; photoLook(); const G = famPhoto(x, 'mon', { direct: true }); for (const c of [PH.DAD, PH.MOM, PH.N, PH.SIS]) c.noFrame = true; G.noFrame = true;
    const k = eio(x.u); camAt(x, V(-6.5, 4.6, 2.0).lerp(V(-6.0, 4.2, -5.0), k), V(-9.2, 3.0, -29).lerp(V(-9.2, 3.2, -29), k), 30); grade.vig.value = 0.7; bokeh.uniforms.aperture.value = 0.0003; need(x, () => G.root.position.clone().add(V(0, 3.2, 0)), 'sombra', { noOcc: true }); return s; });
  // 35.34 "Na quarta," — calendar: QUARTA 10
  at(35.34, 'quarta', calShot(['TERÇA', '9'], ['QUARTA', '10'], { st: 'wed' }));
  // 35.91 "a sombra estava um passo mais perto," — inside: the figure has come up the beach and TAKES A STEP, right behind the kids
  at(35.91, 'passo', x => { const s = PRAIA; const T_ = x.t; photoLook(); const G = famPhoto(x, 'wed', { direct: true }); for (const c of [PH.DAD, PH.MOM, PH.SIS]) c.noFrame = true; G.noFrame = true;
    G.root.position.z = -5.6 + 1.4 * eio(seg(x.L, 0.85, 1.45)); G.hip.position.y += 0.12 * Math.sin(Math.PI * seg(x.L, 0.85, 1.45)); G.legR.piv.rotation.x += -0.5 * Math.sin(Math.PI * seg(x.L, 0.85, 1.45));
    x.noBg = true; shot(x, V(-0.4, 3.6, -2.5), V(0.25, 0.45, 1), 12.0, 44, { push: 0.16, punch: 1.05, pk: 0.08 }); PH.N.noFrame = true; need(x, () => G.root.position.clone().add(V(0, 4.4, 0)), 'sombra', { noOcc: true }); return s; });
  // 37.91 "logo atrás do meu ombro." — HIM in front of the photo, facing us; behind/above him the figure stands right at photo-HIM's shoulder; he glances back, scared
  at(37.91, 'ombro', x => { const s = SALA; const T_ = x.t; put(x, s, N, 2.0, -7.9, 0.15); alive(N, T_); const g = sm(seg(x.L, 0.45, 0.85)); N.head.rotation.y += 0.85 * g; N.torso.rotation.y += 0.2 * g; N.setFace(g > 0.4 ? { eyes: 'shock', mouth: 'grimace', look: [1, 0], sweat: 1 } : { eyes: 'normal', mouth: 'flat' });
    livePhoto(x, 'beach', PRAIA); famPhoto(x, 'wed'); camPath(x, V(3.4, 4.6, -1.2), V(3.1, 4.8, -2.2), V(1.2, 4.9, -9.2), V(1.1, 5.1, -9.6), 50); needH(x, N); need(x, () => RM.photo.clone(), 'foto', { noOcc: true }); return s; });
  // 39.20 "Na quinta," — calendar: QUINTA 11
  at(39.20, 'quinta', calShot(['QUARTA', '10'], ['QUINTA', '11'], { st: 'wed' }));
  // 39.92 "a minha irmã não quis mais passar pela sala." — the little sister stops at the hall door, arms crossed, shaking her head; HIM inside invites her in
  const DOORP = V(15.6, 0, RM.door.z);
  at(39.92, 'irma2', x => { const s = SALA; const T_ = x.t; put(x, s, SIS, 17.4, RM.door.z - 0.2, -Math.PI / 2 - 0.2); alive(SIS, T_); pose15(SIS, 'crossArms', gestW(x.L, 0.15, 9, 0.35), T_, { face: false }); SIS.setFace({ eyes: 'angry', mouth: 'frown', brow: 1 }); headShake(SIS, x.L, sm(seg(x.L, 0.6, 1.2)) * (1 - sm(seg(x.L, 1.9, 2.3))));
    put(x, s, N, 9.6, 2.6, Math.PI / 2 + 0.35); alive(N, T_ + 1); pose15(N, 'inviteIn', gestW(x.L, 0.4, 9, 0.4), T_); N.noFrame = true;
    livePhoto(x, 'beach', PRAIA); famPhoto(x, 'wed'); camPath(x, V(9.2, 4.4, 8.6), V(10.4, 4.2, 7.6), V(16.8, 3.4, 4.4), V(17.0, 3.4, 4.6), 44); needH(x, SIS); return s; });
  // 42.43 "Disse que o homem da foto" — close on her: pointing into the room, scared, talking
  at(42.43, 'disse', x => { const s = SALA; const T_ = x.t; put(x, s, SIS, 17.4, RM.door.z - 0.2, -Math.PI / 2 - 0.2); alive(SIS, T_); const g = gestW(x.L, 0.25, 9, 0.35); SIS.root.updateMatrixWorld(true); reach(SIS, SIS.armR, SIS.torso.localToWorld(V(-0.9, 1.7, 1.6)), g); talk(SIS, T_, 1); SIS.setFace({ eyes: 'circle', brow: -0.8, sweat: 1 });
    livePhoto(x, 'beach', PRAIA); famPhoto(x, 'wed'); camAt(x, V(13.6, 4.2, 6.6).lerp(V(14.1, 4.1, 6.2), eio(x.u)), headP(SIS, -0.4), 42); needH(x, SIS); return s; });
  // 43.56 "ficava olhando para ela." — inside the photo: the dark figure's head slowly turns over its shoulder… toward us
  at(43.56, 'olhando', x => { const s = PRAIA; const T_ = x.t; photoLook(); const k = eio(seg(x.L, 0.15, 1.1)); const G = famPhoto(x, 'thu', { direct: true, look: k }); for (const c of [PH.DAD, PH.MOM, PH.N, PH.SIS]) c.noFrame = true;
    shot(x, V(-0.2, 4.2, -2.0), V(0.3, 0.2, 1), 12.0, 40, { push: 0.22 }); grade.vig.value = 0.75; tint(0.98, 0.96, 1.04); need(x, () => headP(G, -0.3), 'sombra', { noOcc: true }); return s; });
  // 44.88 "Mas tinha coisas que eu nunca tinha juntado." — HIM sitting on the sofa arm-rest area, hand on chin, thinking hard; "?" above
  at(44.88, 'juntado', x => { const s = SALA; const T_ = x.t; put(x, s, N, -2.4, RM.sofa.z + 0.6, 0); sit15(N, 1.3, 1); N.allowObst = new Set(['sofá']); lap(N, 1); alive(N, T_); const g = gestW(x.L, 0.4, 9, 0.4); pose15(N, 'think', g, T_); N.setFace({ eyes: 'normal', mouth: 'flat', brow: 0.4, look: [0.6, -0.6] }); qq(x, s, N, 0.9, 1.2);
    livePhoto(x, 'beach', PRAIA); famPhoto(x, 'wed'); faceShot(x, N, 6.0, 0.35, 0.12, 44, { push: 0.12, orb: -0.06 }); needH(x, N); return s; });
  // 47.21 "O meu avô tirou todas as fotos da família." — FLASHBACK: grandpa on the beach, the old camera at his chest; he looks down into it… FLASH on "tirou"
  const vovoCam = (x, s, c, fl0, o = {}) => { c.root.updateMatrixWorld(true); const cp = c.torso.localToWorld(V(0, 1.05, 1.05)); const cm = P.camOld; s.add(cm); cm.position.copy(cp); cm.rotation.set(0, c.root.rotation.y, 0); cm.scale.setScalar(0.85);
    reach(c, c.armR, c.torso.localToWorld(V(-0.62, 0.95, 1.05)), 1); reach(c, c.armL, c.torso.localToWorld(V(0.62, 0.95, 1.05)), 1); const fk = x.L > fl0 ? 1 - seg(x.L, fl0, fl0 + 0.3) : 0; cm.userData.flash(fk); if (o.flash !== false) flash(x, fl0, 0.45, 0.25);
    x.blobs.push({ obj: cm, center: () => cm.position.clone(), r: 0.45, hold: { [c.name]: 'R' }, allow: new Set([c.name]) }); return cm; };
  at(47.21, 'avo', x => { const s = PRAIA; const T_ = x.t; flashback(); put(x, s, VO, 0.4, 9.0, Math.PI - 0.12); alive(VO, T_); const lk = x.L < 0.55 ? 1 : 1 - sm(seg(x.L, 0.85, 1.2)); VO.head.rotation.x += 0.25 * lk; VO.setFace(lk > 0.5 ? { eyes: 'closed', mouth: 'smile' } : { eyes: 'happy', mouth: 'grin' }); vovoCam(x, s, VO, 0.61);
    for (const [c, px, pz, ry] of [[DAD, -2.6, -0.6, 0.15], [MOM, 2.4, -0.6, -0.15]]) { put(x, s, c, px, pz, ry); alive(c, T_); c.setFace({ eyes: 'happy', mouth: 'grin' }); c.noFrame = true; }
    shot(x, headP(VO, -0.8), V(0.5, 0.02, -1), 6.6, 42, { push: 0.14, orb: 0.05 }); needH(x, VO); return s; });
  // 48.40 "todas as fotos da família." — FLASHBACK montage: grandpa in the square photographing the kids blowing… (birthday-ish wave), flash
  at(48.40, 'todas', x => { const s = W_; const T_ = x.t; flashback(); sunAt(V(0, 0, 30)); wput(x, VO, 2.6, 36.5, Math.PI + 0.35); alive(VO, T_); VO.setFace({ eyes: 'happy', mouth: 'grin' }); vovoCam(x, s, VO, 0.9);
    wput(x, N, -2.0, 29.5, 0.2); wput(x, SIS, 2.1, 29.2, -0.1); alive(N, T_); alive(SIS, T_ + 1); pose15(N, 'cheer', gestW(x.L, 0.2, 9, 0.35), T_); pose15(SIS, 'cheer', gestW(x.L, 0.35, 9, 0.35), T_ + 1);
    for (const c of [N, SIS]) c.noFrame = true; camPath(x, V(-0.8, 4.6, 25.2), V(-0.2, 4.8, 26.4), V(2.4, 4.6, 36.5), V(2.4, 4.8, 36.5), 46); needH(x, VO); return s; });
  // 49.92 "Todas." — the hallway: a whole wall of family photos (camera glides along it)
  at(49.92, 'galeria', x => { const s = CORR; const k = eio(x.u); camAt(x, V(1.6, 7.6, 9.5).lerp(V(1.2, 8.2, 3.0), k), V(-6.4, 8.0, 0.5).lerp(V(-6.4, 8.6, -5.5), k), 50); need(x, () => V(-6.2, 8.9, -2.6), 'fotos', { noOcc: true }); return s; });
  // 50.50 "E ele não aparece em nenhuma." — HIM walks along the gallery looking at each photo; grandpa in none of them
  at(50.50, 'nenhuma', x => { const s = CORR; const T_ = x.t; put(x, s, N, -3.2, -1.0, Math.PI); walkPath(N, x.L, 0, 1.9, [-3.6, 3.0], [-3.6, -2.6]); alive(N, T_); lookTo(N, V(-6.6, 5.6, N.root.position.z - 1.5), 0.8); N.setFace({ eyes: 'sad', mouth: 'frown', brow: -0.6 }); headShake(N, x.L, 0.35 * sm(seg(x.L, 1.0, 1.4)));
    const k = eio(x.u); camAt(x, V(0.6, 5.6, -6.0).lerp(V(0.4, 5.8, -8.4), k), headP(N, -1.0).lerp(V(-6.4, 6.0, -1.0), 0.35), 50); needH(x, N); return s; });
  // 52.46 "A câmera velha dele continua pendurada no corredor," — push-in on grandpa's old camera hanging from its hook; dust motes in the lamp light
  at(52.46, 'camera', x => { const s = CORR; const cp = HL.cam.clone(); sparks(x, s, cp.clone().add(V(0.8, 0.6, 0)), { r: 1.6, size: 0.12, amt: 0.45, up: 2.4, speed: 0.12, col: '#fff0c8' });
    camAt(x, cp.clone().add(V(7.0, 1.3, -2.0)).lerp(cp.clone().add(V(4.4, 0.8, -1.2)), eio(x.u)), cp.clone().add(V(0, 0.3, 0)), 34); grade.vig.value = 0.55; warm(1); need(x, () => cp.clone(), 'camera', { noOcc: true }); return s; });
  // 55.24 "do jeito que ele deixou." — HIM stands by it, looks at it with a sad little smile (camera slowly orbits)
  at(55.24, 'deixou', x => { const s = CORR; const T_ = x.t; put(x, s, N, -4.2, 9.6, Math.PI - 0.35); alive(N, T_); lookTo(N, camera.position, 0.5); N.setFace({ eyes: 'sad', mouth: 'smile', brow: -0.5 }); pose15(N, 'chest', gestW(x.L, 0.25, 9, 0.4) * 0.8, T_, { face: false });
    camAt(x, V(-1.6, 5.8, 2.5).lerp(V(-2.0, 5.8, 3.6), eio(x.u)), V(-4.8, 5.0, 10.2), 44); warm(1); needH(x, N); need(x, () => HL.cam.clone(), 'camera', { noOcc: true }); return s; });
  // 56.17 "E sexta-feira" — calendar: SEXTA 12, circled
  at(56.17, 'sexta', calShot(['QUINTA', '11'], ['SEXTA', '12'], { circle: true, st: 'wed' }));
  // 57.48 "fazia um ano que ele tinha partido." — grandpa's empty armchair, his crooked cap resting on the cushion; dust in a beam of light
  at(57.48, 'partido', x => { const s = SALA; const ch = RM.chair; const capP = V(ch.x, 1.72, ch.z).add(V(Math.sin(-0.75) * 0.25, 0, Math.cos(-0.75) * 0.25)); const cp = P.capChair; s.add(cp); cp.position.copy(capP).add(V(0, -1.02, 0)); cp.rotation.set(0.1, -0.75 + 0.5, 0.12);
    sparks(x, s, V(ch.x, 3.4, ch.z), { r: 2.0, size: 0.12, amt: 0.4, up: 3, speed: 0.1, col: '#fff0c8' }); livePhoto(x, 'beach', PRAIA); famPhoto(x, 'wed');
    camAt(x, V(ch.x - 6.0, 5.0, ch.z + 7.6).lerp(V(ch.x - 4.6, 4.2, ch.z + 5.8), eio(x.u)), V(ch.x, 2.2, ch.z), 46); grade.vig.value = 0.6; grade.sat.value = 1.2; need(x, () => capP.clone(), 'bone', { noOcc: true }); return s; });
