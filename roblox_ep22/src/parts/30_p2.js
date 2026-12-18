  // ======================= PART 2 (27.0 – 60.3 s) =======================
  // 27.01 "Eu nunca tinha escutado nada." — HIM alone on a plaza bench, a MUTED icon over his head; behind him couples with pink balloons
  at(27.01, 'nunca', x => { const s = W_; const T_ = x.t; sunAt(V(4, 0, -2)); onBench(x, N, 0, 0); alive(N, T_); const g = gestW(x.L, 0.3, 9); pose15(N, 'shrug', g, T_); face(N, { eyes: 'tired', mouth: 'flat' }, T_); bubble(x, s, FX.mute, headP(N, 1.3), 0.15, 1.3);
    wput(x, K1, 1.2, 6.0, 2.4); wput(x, K2, 5.8, 6.6, -2.6); for (const [c, i] of [[K1, 0], [K2, 1]]) { alive(c, T_, 1, i); face(c, { eyes: 'happy', mouth: 'smile', blush: 0.6 }, T_, i); c.noFrame = true; } crowdThoughts(x, s, [headP(K1), headP(K2)], 0.05, { sz: 0.42, dy: 1.6 });
    faceShot(x, N, 8.2, 0.25, 0.08, 46, { push: 0.12, orb: -0.05, dy: -0.8 }); needH(x, N); return s; });
  // 28.73 "Até hoje," — punch-in on his face: eyes pop, "!"
  at(28.73, 'ate', x => { const s = W_; const T_ = x.t; sunAt(V(4, 0, -2)); onBench(x, N, 0, 0); alive(N, T_); face(N, x.L > 0.2 ? { eyes: 'shock', mouth: 'o' } : { eyes: 'tired', mouth: 'flat' }, T_); startle(N, x.L, 0.2, 0.6); ex(x, s, N, 0.25, 1.2);
    faceShot(x, N, 6.0, -0.2, 0.06, 44, { push: 0.3, dy: -0.3, punch: 0.18, pk: 0.2 }); needH(x, N); return s; });
  // breakfast with mum (side chair, facing him)
  const MUM = (x, s, T_) => { put(x, s, MAE, -3.3, 1.6, Math.PI / 2); sit15(MAE, SC.seat, 1); MAE.allowObst = new Set(['cadeira', 'mesa']); lap(MAE, 1); alive(MAE, T_, 1, 2); return MAE; };
  const glassTo = (x, k) => { const m = P.milk; const rest = V(1.05, SC.table + 0.02, 0.7); N.root.updateMatrixWorld(true); const mouth = mouthP(N).add(V(0.35, -0.55, 0.55)); const p = rest.clone().lerp(mouth, sm(k)); m.position.copy(p); m.rotation.set(-0.9 * sm(seg(k, 0.6, 1)), 0, 0); if (k > 0.02) handTo(N, 'R', p.clone().add(V(0.36, 0.42, -0.05)), sm(seg(k, 0, 0.3)), { out: 0.6 }); x.blobs.push({ obj: m, center: () => m.localToWorld(V(0, 0.4, 0)), r: 0.28, hold: { narrador: 'R' } }); };
  // 30.00 "no café da manhã." — the sunny kitchen: cereal, milk, mum at the side; he reaches for the milk
  at(30.0, 'cafe', x => { const s = COZ; const T_ = x.t; KIT(x, s, T_); lap(N, 1); MUM(x, s, T_); face(MAE, { eyes: 'happy', mouth: 'smile' }, T_, 2); talk(MAE, T_, 0.8); face(N, { eyes: 'normal', mouth: 'smile' }, T_); glassTo(x, 0.3 * sm(seg(x.L, 0.3, 1.0)));
    steam(x, s, V(-0.35, SC.table + 0.6, 0.75), 0.5, 0.5); camPath(x, V(4.8, 6.1, 10.6), V(4.2, 5.9, 9.8), V(-1.4, 3.8, 0.5), V(-1.2, 4.0, 0.4), 50); needH(x, N); needH(x, MAE); return s; });
  // 31.10 "Ele tá lindo hoje." — he drinks; the pink balloon pops: ELE TÁ LINDO HOJE
  at(31.10, 'lindo2', x => { const s = COZ; const T_ = x.t; KIT(x, s, T_); MUM(x, s, T_); face(MAE, { eyes: 'normal', mouth: 'smile' }, T_, 2); MAE.noFrame = true; lap(N, 1); glassTo(x, 0.3 + 0.08 * sm(seg(x.L, 0, 0.35))); face(N, { eyes: x.L > 0.5 ? 'wide' : 'normal', mouth: x.L > 0.5 ? 'smallo' : 'smile' }, T_);
    voiceIn(x, s, N, sm(seg(x.L, 0.0, 0.3)), { dir: V(-1, 0.4, 0.5), dist: 1.8 }); thought(x, s, 1, headP(N, 2.5).add(V(-0.4, 0, 0.3)), 'ELE TÁ LINDO HOJE', 0.05, { side: 1, heart: true, sz: 0.66 });
    faceShot(x, N, 7.8, 0.22, 0.06, 46, { push: 0.12, orb: 0.04, dy: 0.3 }); needH(x, N); return s; });
  // 32.53 "Eu quase engasguei com o leite." — at "engasguei" milk sprays out, he coughs bent forward, mum jumps
  at(32.53, 'engasguei', x => { const s = COZ; const T_ = x.t; KIT(x, s, T_); MUM(x, s, T_); lap(N, 1); const a = 0.52; glassTo(x, 0); P.milk.position.x = 1.75; P.milk.position.z = 1.0; const c = x.L > a;
    face(N, c ? { eyes: 'squeeze', mouth: 'scream', sweat: 1 } : { eyes: 'closed', mouth: 'flat' }, T_); if (c) { N.torso.rotation.x += 0.28 * Math.abs(Math.sin((x.L - a) * 9)) * (1 - seg(x.L, 1.4, 1.9)); N.head.rotation.x += 0.15 * Math.abs(Math.sin((x.L - a) * 9)); }
    if (c) { const sp = FX.water; s.add(sp); const mp = mouthP(N).add(V(0, 0, 0.4)); sp.position.copy(mp); sp.children.forEach(d => { const ph = Math.min(1, (x.L - a) * 1.6), r = 2.2 * (0.2 + d.userData.r) * ph; d.position.set(Math.cos(d.userData.a) * r * 0.7, 1.2 * Math.sin(ph * Math.PI) * d.userData.r - 1.6 * ph * ph, 0.4 + r); d.scale.setScalar(0.5 * (1 - ph * 0.6)); d.material.color.set('#ffffff'); d.material.opacity = 0.9 * (1 - ph); d.visible = ph < 0.98; }); }
    face(MAE, c ? { eyes: 'shock', mouth: 'o' } : { eyes: 'normal', mouth: 'smile' }, T_, 2); if (c) startle(MAE, x.L, a + 0.08, 0.6);
    shot(x, headP(N, -0.5).lerp(headP(MAE, -0.5), 0.5), V(0.45, 0.12, 1), 12.2, 54, { push: 0.1, punch: a, pk: 0.12 }); if (c) shake(x, 0.06 * (1 - seg(x.L, a, a + 0.5))); needH(x, N); needH(x, MAE); return s; });
  // 34.46 "Na segunda," — chalkboard: SEGUNDA
  at(34.46, 'segunda', x => dayShot(x, 'SEGUNDA', { side: 1 }));
  // classroom: HIM at his desk (row 1 col 1), LIA behind (row 2 col 1), classmates around
  const CLS = (x, T_, o = {}) => { sitClass(x, N, 1, 1); alive(N, T_); if (o.lia !== false) { sitClass(x, LIA, 2, 1); alive(LIA, T_, 1, 3); face(LIA, o.liaFace || { eyes: 'normal', mouth: 'flat' }, T_, 3); LIA.head.rotation.x += o.liaDown ?? 0.25; LIA.noFrame = !!o.liaOff; }
    if (o.kids !== false) { [[K1, 1, 0], [K2, 1, 2], [K3, 2, 2], [K4, 0, 3]].forEach(([c, r, c_], i) => { sitClass(x, c, r, c_); alive(c, T_, 1, i + 4); face(c, { eyes: 'normal', mouth: 'smile' }, T_, i + 4); c.noFrame = true; }); } return AULA; };
  const HIMP = () => headP(N, -0.3);
  // 35.30 "a voz comentava tudo." — at his desk: little pink balloons keep popping around him; he looks from one to the other
  at(35.30, 'comentava', x => { const s = CLS(x, x.t, { liaOff: true }); const T_ = x.t; const h = headP(N); thought(x, s, 0, h.clone().add(V(-2.6, 1.6, -0.6)), 'OLHA ELE', 0.05, { side: 1, sz: 0.48 }); thought(x, s, 1, h.clone().add(V(2.4, 2.2, -0.8)), 'QUE CHAPÉU', 0.45, { side: -1, sz: 0.48 }); thought(x, s, 2, h.clone().add(V(0.2, 3.4, -0.4)), 'BOCEJOU!', 0.85, { side: -1, sz: 0.46 });
    N.head.rotation.y += 0.5 * Math.sin(x.L * 3.0 - 0.5); face(N, { eyes: 'wide', mouth: 'wavy', sweat: 0.6 }, T_); shot(x, HIMP().add(V(0, 0.8, 0)), V(0.15, 0.25, -1), 11.5, 48, { push: 0.12, orb: 0.04 }); needH(x, N); x.noBg = true; return s; });
  // 36.83 "Ele dormiu na aula de novo." — he's asleep on his desk, Zzz; the balloon: DORMIU NA AULA DE NOVO
  const sleepDesk = (c, w = 1) => { c.torso.rotation.x += 0.95 * w; c.head.rotation.x += 0.3 * w; c.head.rotation.z += 0.25 * w; c.root.updateMatrixWorld(true); const d = deskTop(1, 1); handTo(c, 'R', d.clone().add(V(0.55, 0.35, -0.2)), w, { out: 1.2 }); handTo(c, 'L', d.clone().add(V(-0.55, 0.35, -0.2)), w, { out: 1.2 }); };
  at(36.83, 'dormiu', x => { const s = CLS(x, x.t, { liaOff: true }); const T_ = x.t; N.torso.rotation.x += 0.18 + 0.03 * Math.sin(T_ * 2); N.head.rotation.x += 0.12; N.head.rotation.z += 0.36; N.root.updateMatrixWorld(true); { const d = deskTop(1, 1); handTo(N, 'R', d.clone().add(V(0.7, 0.35, 0.1)), 1, { out: 1.2 }); handTo(N, 'L', d.clone().add(V(-0.7, 0.35, 0.1)), 1, { out: 1.2 }); } face(N, { eyes: 'closed', mouth: 'smallo' }, T_); Zzz(x, s, headP(N, 0.8).add(V(0.6, 0, 0)), 1);
    thought(x, s, 1, headP(N, 2.8).add(V(-1.3, 0, -0.3)), 'DORMIU NA AULA DE NOVO', 0.15, { side: -1, sz: 0.6 }); put(x, s, PROF, 5.0, -9.4, -0.3); alive(PROF, T_); face(PROF, { eyes: 'angry', mouth: 'flat' }, T_); pose15(PROF, 'crossArms', 1, T_); PROF.noFrame = true;
    shot(x, HIMP().add(V(0, 0.9, 0)), V(-0.35, 0.12, -1), 9.0, 46, { push: 0.12, orb: -0.04 }); needH(x, N); x.noBg = true; return s; });
  // yard bench lunch: he eats a sandwich, mouth wide open
  const YB = V(-23.85, 0, 3);
  const lunch = (x, T_, chew = 1) => { const s = PAT; put(x, s, N, YB.x, YB.z, Math.PI / 2); sit15(N, SC.seat, 1); N.allowObst = new Set(['banco']); lap(N, 1); alive(N, T_); const sw = P.sandwich; s.add(sw); const mp = mouthP(N).add(V(0.75, -0.45, 0.1)); sw.position.copy(mp); sw.rotation.set(0, 0, 0.5 + 0.2 * Math.sin(T_ * 7) * chew); handTo(N, 'R', mp.clone().add(V(0.05, -0.15, -0.25)), 1, { out: 0.8 }); handTo(N, 'L', mp.clone().add(V(0.05, -0.15, 0.3)), 1, { out: 0.8 }); x.blobs.push({ obj: sw, center: () => sw.localToWorld(V(0, 0.2, 0)), r: 0.35, allow: new Set(['narrador']) }); return s; };
  // 38.71 "Por que ele come de boca aberta?" — chomping away, mouth wide; the balloon asks
  at(38.71, 'boca', x => { const s = lunch(x, x.t); const T_ = x.t; const ch = Math.abs(Math.sin(T_ * 7)); face(N, { eyes: 'happy', mouth: ch > 0.5 ? 'laugh' : 'grin' }, T_); N.head.rotation.x += 0.06 * ch; thought(x, s, 2, headP(N, 2.0).add(V(0, 0, 0.9)), 'POR QUE ELE COME DE BOCA ABERTA?', 0.2, { side: -1, sz: 0.62 });
    faceShot(x, N, 9.6, 0.35, 0.05, 46, { push: 0.12, orb: -0.05, dy: 0.4 }); needH(x, N); return s; });
  // 40.35 "Mesmo assim, que fofo." — he freezes mid-bite, eyes to the side, red; hearts burst out of the balloon
  at(40.35, 'fofo', x => { const s = lunch(x, x.t, 0); const T_ = x.t; const r = sm(seg(x.L, 1.0, 1.4)); face(N, { eyes: r > 0.3 ? 'happy' : 'wide', mouth: r > 0.3 ? 'wavy' : 'smallo', blush: r, look: [0.5, 0.2] }, T_); thought(x, s, 3, headP(N, 2.0).add(V(0, 0, -1.0)), 'MESMO ASSIM... QUE FOFO', 0.05, { side: 1, heart: true, sz: 0.58 });
    hearts(x, s, headP(N, 0.5), r, 1.2); faceShot(x, N, 8.4, 0.3, 0.06, 44, { push: 0.16, orb: -0.05, dy: 0.2, punch: 1.17, pk: 0.12 }); needH(x, N); return s; });
  // 42.27 "Na terça," — chalkboard: TERÇA
  at(42.27, 'terca', x => dayShot(x, 'TERÇA', { side: -1 }));
  // 43.16 "ela sabia o meu lanche favorito," — on his desk: a slice of pizza; the balloon names it
  at(43.16, 'lanche', x => { const s = CLS(x, x.t, { liaOff: true, kids: false }); const T_ = x.t; const k = sm(seg(x.L, 0.5, 0.9)); face(N, k > 0.5 ? { eyes: 'happy', mouth: 'tongue' } : { eyes: 'normal', mouth: 'smile' }, T_); N.head.rotation.z += 0.1 * Math.sin(T_ * 5) * k; pose15(N, 'chest', gestW(x.L, 0.45, 9) * 0.8, T_);
    thought(x, s, 1, headP(N, 2.4).add(V(0.4, 0, 0.3)), 'PIZZA DE CALABRESA', 0.1, { side: -1, heart: true, sz: 0.56 }); faceShot(x, N, 8.4, 0.25, 0.06, 46, { push: 0.15, orb: -0.05, dy: 0.4 }); needH(x, N); x.noBg = true; return s; });
  // 44.83 "o meu jogo favorito" — he plays his handheld; the balloon: BLOCO MANIA
  at(44.83, 'jogo', x => { const s = CLS(x, x.t, { liaOff: true, kids: false }); const T_ = x.t; N.root.updateMatrixWorld(true); const gp = N.torso.localToWorld(V(0, 1.55, 1.25)); const gm = P.game; s.add(gm); gm.position.copy(gp); gm.rotation.set(-0.5, Math.PI, 0); gm.scale.setScalar(1.3);
    handTo(N, 'R', gp.clone().add(V(0.75, -0.1, 0)), 1, { out: 0.8 }); handTo(N, 'L', gp.clone().add(V(-0.75, -0.1, 0)), 1, { out: 0.8 }); N.head.rotation.x += 0.3; face(N, { eyes: 'happy', mouth: 'grin' }, T_); x.blobs.push({ obj: gm, center: () => gm.getWorldPosition(V(0, 0, 0)), r: 0.35, allow: new Set(['narrador']) });
    thought(x, s, 1, headP(N, 2.6).add(V(0.4, 0, 0)), 'BLOCO MANIA', 0.1, { side: -1, heart: true, sz: 0.56 }); faceShot(x, N, 7.4, 0.3, 0.12, 46, { push: 0.14, orb: -0.05, dy: 0.0 }); needH(x, N); x.noBg = true; return s; });
  // 45.99 "e o nome do meu cachorro." — his dog in the yard wagging; the balloon: PIPOCA <3
  at(45.99, 'cachorro', x => { const s = PAT; const T_ = x.t; const D = dogAt(x, s, V(-6, 0, 10), 0.4, { tail: Math.sin(T_ * 14), pitch: 0.1 * Math.sin(T_ * 3), jaw: 0.4 + 0.4 * Math.sin(T_ * 6) }); D.root.updateMatrixWorld(true); const hd = D.head.getWorldPosition(V(0, 0, 0));
    thought(x, s, 0, hd.clone().add(V(0, 3.0, 0)), 'PIPOCA', 0.2, { side: 1, heart: true, sz: 0.55 }); camPath(x, hd.clone().add(V(2.0, 1.0, 6.6)), hd.clone().add(V(1.2, 0.8, 4.8)), hd.clone().add(V(0, 0.1, 0)), hd.clone().add(V(0, 0.5, 0)), 50); need(x, () => hd, 'cachorro', { noOcc: true }); return s; });
  // 47.63 "Era alguém que me conhecia de perto." — he narrows his eyes, hand on chin, looking around the classroom
  at(47.63, 'perto', x => { const s = CLS(x, x.t, { liaOff: true }); const T_ = x.t; const g = gestW(x.L, 0.1, 9); pose15(N, 'crossArms', g, T_); face(N, { eyes: 'smug', mouth: 'flat', browW: 0.8 }, T_); N.head.rotation.y += 0.55 * Math.sin(x.L * 2.2 - 0.6);
    faceShot(x, N, 8.6, -0.25, 0.04, 44, { push: 0.16, orb: 0.06, dy: -0.3 }); needH(x, N); x.noBg = true; return s; });
  // 49.65 "Na quarta," — chalkboard: QUARTA
  at(49.65, 'quarta', x => dayShot(x, 'QUARTA', { side: 1 }));
  // the suspects list on his desk (insert from above)
  const listShot = (x, strikes, k, o = {}) => { const s = CLS(x, x.t, { lia: false, kids: false }); N.noFrame = true; N.noQA = true; const d = deskTop(1, 1, 0.1, 0.25); const L = P.list; s.add(L); L.position.copy(d).add(V(0, 0.02, 0)); L.rotation.set(0, Math.PI + 0.12, 0); L.scale.setScalar(1.1); L.set(strikes, k);
    const pc = P.pencil; s.add(pc); const ln = Math.min(2, Math.floor(k * 3)); pc.position.copy(d).add(V(-0.3 + 0.5 * Math.sin(x.t * 9) * 0.3, 0.55, -0.2 + 0.4 * ln * 0.45)); pc.rotation.set(-0.6, 0, 0.4); pc.visible = !o.noPencil;
    camPath(x, d.clone().add(V(0.3, 5.8, -2.0)), d.clone().add(V(0.1, 4.6, -1.3)), d.clone(), d.clone(), 44, { punch: o.punch, pk: 0.12 }); needV(x, d, 'lista'); x.noBg = true; return s; };
  // 50.44 "eu fiz uma lista de suspeitas." — he writes the list
  at(50.44, 'lista', x => listShot(x, 0, sm(seg(x.L, 0.1, 1.4))));
  // corridor: the popular girl leaning on the lockers, he walks past
  const PG = V(-4.8, 0, -2); const corrDay = () => CORR.userData.day.set('QUARTA', 'QUARTA', 1, '#3ab04a', '#3ab04a');
  at(52.25, 'passei', x => { const s = CORR; corrDay(); const T_ = x.t; put(x, s, POPG, PG.x, PG.z, 0.9); alive(POPG, T_); pose15(POPG, 'hips', 1, T_); face(POPG, { eyes: 'smug', mouth: 'smirk' }, T_); POPG.head.rotation.z += 0.12; put(x, s, N, -0.8, -9, 0); walkPath(N, x.L, 0, x.d + 0.3, [-0.6, -9], [-0.6, -2.4]); alive(N, T_); face(N, { eyes: 'normal', mouth: 'flat' }, T_); lookTo(N, headP(POPG), 0.5 * sm(seg(x.L, 0.8, 1.4)));
    camPath(x, V(1.6, 5.0, 8.5), V(1.4, 5.0, 6.8), V(-2.7, 4.6, -3.5), V(-2.5, 4.6, -2.4), 52); needH(x, N); needH(x, POPG); x.noBg = true; return s; });
  // 54.77 "a voz pensou." — he stops beside her; the rings slide into his head
  at(54.77, 'pensou', x => { const s = CORR; corrDay(); const T_ = x.t; put(x, s, POPG, PG.x, PG.z, 0.9); alive(POPG, T_); POPG.noFrame = true; pose15(POPG, 'hips', 1, T_); face(POPG, { eyes: 'smug', mouth: 'smirk' }, T_); put(x, s, N, -0.6, -2.4, -0.35); alive(N, T_); voiceIn(x, s, N, sm(seg(x.L, 0, 0.3)), { dir: V(1, 0.4, 0.3), dist: 1.7 }); face(N, { eyes: 'wide', mouth: 'smallo', look: [0.5, 0] }, T_); startle(N, x.L, 0.15, 0.4);
    faceShot(x, N, 7.6, 0.15, 0.06, 46, { push: 0.15, dy: -0.4 }); needH(x, N); x.noBg = true; return s; });
  // 55.73 "Nossa, ela de novo." — the balloon, jealous: NOSSA, ELA DE NOVO ; she flips her ponytail
  at(55.73, 'denovo', x => { const s = CORR; corrDay(); const T_ = x.t; put(x, s, POPG, PG.x, PG.z, 0.9); alive(POPG, T_); pose15(POPG, 'hips', 1, T_); face(POPG, { eyes: 'closed', mouth: 'smirk' }, T_); POPG.head.rotation.y += 0.3 * Math.sin(T_ * 5) * sm(seg(x.L, 0.3, 0.6)); put(x, s, N, -0.6, -2.4, -0.35); alive(N, T_); face(N, { eyes: 'tired', mouth: 'flat', look: [0.6, 0] }, T_, 2);
    thought(x, s, 2, headP(N, 2.6).add(V(0.6, 0, 0.6)), 'NOSSA, ELA DE NOVO', 0.03, { side: -1, sz: 0.64 }); shot(x, headP(N, -0.6).lerp(headP(POPG, -0.6), 0.45), V(0.6, 0.08, 1), 13.5, 46, { push: 0.12, orb: 0.04 }); needH(x, N); needH(x, POPG); x.noBg = true; return s; });
  // 57.31 "Não era ela." — the list: item 1 struck out in red
  at(57.31, 'naoera', x => listShot(x, seg(x.L, 0.15, 0.5) > 0.5 ? 1 : 0, 1, { noPencil: false, punch: 0.3 }));
  // 58.39 "A menina nova?" — the new girl walks down the corridor toward us, waving shyly; "?" over her
  at(58.39, 'nova', x => { const s = CORR; corrDay(); const T_ = x.t; put(x, s, NOVA, 0.8, -9, 0); walkPath(NOVA, x.L, 0, x.d + 0.2, [0.8, -9], [0.8, -5.4]); alive(NOVA, T_); pose15(NOVA, 'wave', gestW(x.L, 0.4, 9), T_); face(NOVA, { eyes: 'happy', mouth: 'smile', blush: 0.3 }, T_); qq(x, s, NOVA, 0.15, 1.3);
    camPath(x, V(-0.4, 5.2, 4.8), V(0.0, 5.0, 4.0), headP(NOVA, -0.8), headP(NOVA, -0.6), 48); needH(x, NOVA); x.noBg = true; return s; });
  // 59.58 "Nada." — next to her: his balloon stays EMPTY "..."; he shrugs
  at(59.58, 'nada', x => { const s = CORR; corrDay(); const T_ = x.t; put(x, s, NOVA, 2.0, -4.0, -0.4); alive(NOVA, T_); face(NOVA, { eyes: 'normal', mouth: 'smile' }, T_); put(x, s, N, -2.6, -4.4, 0.4); alive(N, T_); pose15(N, 'shrug', gestW(x.L, 0.1, 9), T_); face(N, { eyes: 'tired', mouth: 'flat' }, T_); thought(x, s, 0, headP(N, 2.2).add(V(-0.3, 0, 0.3)), '...', 0.05, { side: 1, sz: 0.5 });
    shot(x, headP(N, -0.6).lerp(headP(NOVA, -0.6), 0.5), V(0, 0.08, 1), 12.6, 46, { push: 0.14 }); needH(x, N); needH(x, NOVA); x.noBg = true; return s; });
