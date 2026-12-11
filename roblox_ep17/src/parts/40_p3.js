  // ======================= PART 3 (59.7 – 82.5 s) =======================
  // 59.68 "Na sexta, a figura levantou a mão" — inside: the figure stands beside mom (profile) and slowly RAISES its hand
  at(59.68, 'levantou', x => { const s = PRAIA; const T_ = x.t; photoLook(); const h = 0.55 * eio(seg(x.L, 0.95, 1.9)); const G = famPhoto(x, 'fri', { direct: true, h }); for (const c of [PH.DAD, PH.N, PH.SIS]) c.noFrame = true; G.noFrame = true;
    shot(x, V(1.8, 4.2, -1.2), V(-0.3, 0.08, 1), 11.0, 44, { push: 0.12, orb: -0.05 }); grade.vig.value = 0.7; needH(x, PH.MOM); need(x, () => palm(G, 'R'), 'mao', { noOcc: true, box: [-0.86, 0.86, -0.75, 0.9] }); return s; });
  // 61.91 "e colocou no ombro da minha mãe." — closer: the dark hand lands on mom's shoulder (on "colocou"); photo-mom keeps smiling
  at(61.91, 'colocou', x => { const s = PRAIA; const T_ = x.t; photoLook(); const h = 0.55 + 0.45 * eio(seg(x.L, 0.0, 0.5)); const G = famPhoto(x, 'fri', { direct: true, h }); for (const c of [PH.DAD, PH.N, PH.SIS]) c.noFrame = true; G.noFrame = true;
    x.noBg = true; const sh = () => palm(G, 'R').lerp(headP(PH.MOM, 0), 0.3); shot(x, sh(), V(-0.15, 0.9, 0.8), 7.5, 40, { push: 0.16, punch: 0.05, pk: 0.06 }); grade.vig.value = 0.7; needH(x, PH.MOM); need(x, () => palm(G, 'R'), 'mao', { noOcc: true }); return s; });
  // 63.86 "Ela viu." — the real MOM, in front of the photo, stops dead: eyes wide
  const momAtPhoto = (x, s) => { put(x, s, MOM, -1.6, -7.7, 0.25); alive(MOM, x.t); return MOM; };
  at(63.86, 'viu', x => { const s = SALA; const T_ = x.t; momAtPhoto(x, s); const k = x.L > 0.42; MOM.setFace(k ? { eyes: 'wide', mouth: 'smallo', brow: -0.3 } : { eyes: 'normal', mouth: 'flat' }); MOM.head.rotation.y += 0.7 * sm(seg(x.L, 0.3, 0.6)); MOM.head.rotation.x -= 0.18 * sm(seg(x.L, 0.3, 0.6));
    livePhoto(x, 'beach', PRAIA); famPhoto(x, 'fri'); camPath(x, V(-0.2, 4.8, -2.2), V(-0.4, 5.2, -3.0), V(-0.8, 5.4, -8.6), V(-0.8, 5.8, -9.2), 50, { punch: 0.45, pk: 0.08 }); needH(x, MOM); need(x, () => RM.photo.clone(), 'foto', { noOcc: true }); return s; });
  // 64.92 "Ficou parada." — she is frozen; the camera slowly circles her (only the camera moves); a held breath
  at(64.92, 'parada', x => { const s = SALA; momAtPhoto(x, s); MOM.head.rotation.y += 0.7; MOM.head.rotation.x -= 0.18; MOM.setFace({ eyes: 'wide', mouth: 'flat', brow: -0.3 }); livePhoto(x, 'beach', PRAIA); famPhoto(x, 'fri');
    shot(x, headP(MOM, -0.4), front(MOM, 0.7, 0.05), 5.0, 42, { push: 0.05, orb: 0.22 }); grade.vig.value = 0.55; needH(x, MOM); return s; });
  // 65.82 "E começou a chorar." — tears well up and run (blue streams), her chin trembles
  at(65.82, 'chorar', x => { const s = SALA; const T_ = x.t; momAtPhoto(x, s); MOM.head.rotation.y += 0.7; const c = sm(seg(x.L, 0.2, 1.0)); MOM.setFace({ eyes: 'sad', mouth: 'wavy', brow: -1, cry: c, drops: x.t * 0.5 }); MOM.head.rotation.z += 0.02 * Math.sin(T_ * 30) * c; MOM.head.rotation.x += 0.12 * c;
    livePhoto(x, 'beach', PRAIA); famPhoto(x, 'fri'); faceShot(x, MOM, 3.8, 0.75, 0.04, 40, { push: 0.16 }); needH(x, MOM); return s; });
  // 67.08 "Não de medo." — through the tears… a smile; hand on her heart
  at(67.08, 'medo', x => { const s = SALA; const T_ = x.t; momAtPhoto(x, s); MOM.head.rotation.y += 0.55; const g = gestW(x.L, 0.15, 9, 0.4); pose15(MOM, 'chest', g, T_, { face: false }); MOM.setFace({ eyes: 'happy', mouth: 'smile', cry: 1, drops: x.t * 0.5, blush: 0.6 });
    livePhoto(x, 'beach', PRAIA); famPhoto(x, 'fri'); faceShot(x, MOM, 4.4, 0.6, 0.06, 42, { push: 0.12, orb: -0.08 }); warm(1); needH(x, MOM); return s; });
  // 67.80 "Ela disse baixinho." — very close: she whispers (small mouth moving)
  at(67.80, 'baixinho', x => { const s = SALA; const T_ = x.t; momAtPhoto(x, s); MOM.head.rotation.y += 0.55; pose15(MOM, 'chest', 1, T_, { face: false }); MOM.setFace({ eyes: 'sad', mouth: 'smile', cry: 1, drops: x.t * 0.5 }); talk(MOM, T_, x.L > 0.08 ? 0.45 : 0); MOM.head.rotation.x += 0.1;
    livePhoto(x, 'beach', PRAIA); famPhoto(x, 'fri'); faceShot(x, MOM, 3.0, 0.5, 0.02, 40, { push: 0.1 }); warm(1); needH(x, MOM); return s; });
  // 68.86 "Eu conheço esse jeito…" — she lifts her own hand to her shoulder, exactly where the hand in the photo is
  at(68.86, 'conheco', x => { const s = SALA; const T_ = x.t; momAtPhoto(x, s); MOM.head.rotation.y += 0.3; MOM.head.rotation.z += 0.18 * sm(seg(x.L, 0.3, 0.9)); MOM.root.updateMatrixWorld(true); reach(MOM, MOM.armL, MOM.torso.localToWorld(V(-0.62, 2.25, 0.32)), sm(seg(x.L, 0.05, 0.6)), { out: 1.4 }); talk(MOM, T_, x.L < 1.1 ? 0.4 : 0); MOM.setFace({ eyes: 'happy', mouth: 'smile', cry: 0.8, drops: x.t * 0.5 });
    livePhoto(x, 'beach', PRAIA); famPhoto(x, 'fri'); faceShot(x, MOM, 5.0, -0.25, 0.05, 42, { push: 0.12, orb: 0.06 }); warm(1); needH(x, MOM); return s; });
  // 70.17 "…de segurar o ombro." — inside: the dark hand resting on photo-mom's shoulder, a soft warm glow around it
  at(70.17, 'segurar', x => { const s = SALA; const T_ = x.t; momAtPhoto(x, s); const g = gestW(x.L, 0.1, 9, 0.45); pose15(MOM, 'chest', g, T_, { face: false }); MOM.head.rotation.z += 0.22 * g; MOM.head.rotation.y -= 0.25 * g;
    MOM.setFace({ eyes: 'happy', mouth: 'smile', cry: 0.8, drops: x.t * 0.5, blush: 0.5 }); livePhoto(x, 'beach', PRAIA); famPhoto(x, 'fri'); 
    faceShot(x, MOM, 6.2, -0.4, 0.02, 42, { push: 0.12, orb: -0.06 }); warm(1.2); needH(x, MOM); return s; });
  // 71.12 "Então eu entendi." — HIM at the door of the room: it clicks — eyes go wide, "!" pops, a little golden sparkle
  at(71.12, 'entendi', x => { const s = SALA; const T_ = x.t; put(x, s, N, 8.4, 0.6, -2.0); alive(N, T_); startle(N, x.L, 0.55, 0.6); const k = x.L > 0.55; N.setFace(k ? { eyes: 'shock', mouth: 'o', browUp: 1 } : { eyes: 'normal', mouth: 'flat', brow: 0.3 }); pose15(N, 'think', 1 - sm(seg(x.L, 0.5, 0.8)), T_, { face: false }); ex(x, s, N, 0.6);
    if (k) sparks(x, s, headP(N, 0.6), { r: 1.2, size: 0.25, amt: 0.8, up: 1.4 }); livePhoto(x, 'beach', PRAIA); famPhoto(x, 'fri'); faceShot(x, N, 5.2, 0.3, 0.08, 42, { push: 0.1, punch: 0.6, pk: 0.14 }); needH(x, N); return s; });
  // 72.31 "Ele não estava invadindo a foto." — inside, wide and gentle: the figure just standing with the family, hand on mom's shoulder, warm light
  at(72.31, 'invadindo', x => { const s = PRAIA; photoLook(); const G = famPhoto(x, 'fri', { direct: true, h: 1 }); G.dark(0.85); for (const c of [PH.DAD, PH.SIS, PH.N]) c.noFrame = true; G.noFrame = true; sparks(x, s, G.root.position.clone().add(V(0, 3.5, 0)), { r: 2.2, size: 0.16, amt: 0.4, up: 3, speed: 0.15 });
    const k = eio(x.u); camAt(x, V(-2.4, 6.0, 15.0).lerp(V(-1.4, 5.2, 12.0), k), V(0.8, 4.0, -1.4), 42); warm(1.2); needH(x, PH.MOM); need(x, () => headP(G, -0.3), 'figura', { noOcc: true }); return s; });
  // 74.05 "Estava entrando nela pela primeira vez." — the living room: golden light pours INTO the photo frame (a stream of sparks into the glass)
  at(74.05, 'entrando', x => { const s = SALA; const P0 = RM.photo.clone(); livePhoto(x, 'beach', PRAIA); const G = famPhoto(x, 'fri', { h: 1 }); G.dark(0.7); const k = sm(seg(x.L, 0.2, 1.0));
    stream(x, s, V(7.5, 8.5, 2.0), P0.clone().add(V(0.5, 0, 0.3)), k, { arc: 2.2, speed: 0.6 }); glowAt(x, s, P0.clone().add(V(0, 0, 0.4)), 0.35 * k, 6.5, '#ffd890');
    camPath(x, V(3.0, 6.2, 5.0), V(1.2, 6.8, -0.8), P0.clone().add(V(0.5, -0.6, 0)), P0.clone(), 46); warm(1.2); need(x, () => P0.clone(), 'foto', { noOcc: true }); return s; });
  // 76.58 "Ele passou a vida inteira do outro lado da câmera." — FLASHBACK on the beach: the family poses; the camera travels behind the tripod… and there he is
  const tripodAt = (x, s, p, ry) => { const tp = P.tripod; s.add(tp); tp.position.copy(p); tp.rotation.y = ry; x.blobs.push({ obj: tp, center: () => tp.position.clone().add(V(0, 4.5, 0)), r: 0.6, allow: new Set([VO.name]) }); return tp; };
  const flashFam = (x, s, T_) => { for (const [c, px, pz, ry, ps] of [[DAD, -2.6, -0.4, 0.14, 'hips'], [MOM, 2.6, -0.4, -0.14, 'chest'], [N, -1.75, 2.1, 0.12, 'waveR'], [SIS, 1.75, 2.3, -0.12, 'wave']]) { put(x, s, c, px, pz, ry); alive(c, T_ + px); pose15(c, ps, 1, T_); c.setFace({ eyes: 'happy', mouth: 'grin' }); } };
  at(76.58, 'vida', x => { const s = PRAIA; const T_ = x.t; flashback(); flashFam(x, s, T_); for (const c of [DAD, MOM, N, SIS]) c.noFrame = true; const tp = tripodAt(x, s, V(0.4, 0, 13.5), Math.PI); put(x, s, VO, 0.9, 15.2, Math.PI - 0.1); alive(VO, T_); VO.root.updateMatrixWorld(true);
    tp.userData.cam.updateMatrixWorld(true); const cw = tp.userData.cam.getWorldPosition(V(0, 0, 0)); reach(VO, VO.armR, cw.clone().add(V(-0.5, 0.1, 0.3)), 1); VO.head.rotation.x += 0.15; VO.setFace({ eyes: 'happy', mouth: 'smile' }); VO.allowObst = new Set(['tripe']);
    const k = eio(x.u); camAt(x, V(-4.5, 4.4, 5.5).lerp(V(-3.8, 5.0, 21.5), k), V(0, 4.0, 2).lerp(V(0.8, 4.8, 15.0), k), 46); if (x.u > 0.85) needH(x, VO); else VO.noFrame = true; return s; });
  // 79.67 "Mandando a gente sorrir," — grandpa beside the tripod: big grin, both thumbs up "SORRIAM!"; the family grins back; FLASH
  at(79.67, 'sorrir', x => { const s = PRAIA; const T_ = x.t; flashback(); flashFam(x, s, T_); for (const c of [DAD, MOM, N, SIS]) c.noFrame = true; const tp = tripodAt(x, s, V(0.4, 0, 13.5), Math.PI); put(x, s, VO, -2.0, 14.6, Math.PI + 0.35); alive(VO, T_);
    const g = gestW(x.L, 0.1, 9, 0.35); pose15(VO, 'cheer', g, T_, { face: false }); VO.setFace({ eyes: 'happy', mouth: 'mega', grin: 1 }); tp.userData.cam.userData.flash(x.L > 0.85 ? 1 - seg(x.L, 0.85, 1.1) : 0); flash(x, 0.85, 0.4, 0.25);
    faceShot(x, VO, 6.4, -0.2, 0.08, 44, { push: 0.12, orb: 0.06 }); needH(x, VO); return s; });
  // 80.84 "sem nunca aparecer." — the hallway gallery again, close: every photo has the family… none has him (slow sad pan, cooler light)
  at(80.84, 'aparecer', x => { const s = CORR; const k = eio(x.u); camAt(x, V(-1.8, 5.4, 4.2).lerp(V(-2.0, 5.6, -0.6), k), V(-6.4, 5.0, 2.6).lerp(V(-6.4, 5.1, -2.2), k), 42); cool(0.8); grade.sat.value = 1.15; need(x, () => V(-6.2, 5.0, 2.6 - 4.8 * k), 'fotos', { noOcc: true }); return s; });
