  // ======================= PART 3 (60.3 – 90.2 s) =======================
  const LIAP = () => headP(LIA, -0.3);
  const liaBook = (x, s) => { const b = P.book; s.add(b); const d = deskTop(2, 1, 0.1, 0.25); b.position.copy(d).add(V(0, 0.16, 0)); b.rotation.set(-Math.PI / 2, 0, Math.PI - 0.25); return b; };
  // 60.32 "Na quinta," — chalkboard: QUINTA
  at(60.32, 'quinta', x => dayShot(x, 'QUINTA', { side: -1 }));
  // 61.06 "eu percebi uma coisa estranha." — at his desk: "?" pops, he squints and tilts his head
  at(61.06, 'estranha', x => { const s = CLS(x, x.t, { liaOff: true }); const T_ = x.t; face(N, { eyes: 'smug', mouth: 'flat', browW: 0.6 }, T_); N.head.rotation.z += 0.18 * sm(seg(x.L, 0.2, 0.6)); qq(x, s, N, 0.3, 1.4);
    shot(x, HIMP(), V(0.35, 0.12, -1), 9.0, 46, { push: 0.14, orb: 0.06 }); needH(x, N); x.noBg = true; return s; });
  // 62.69 "Toda vez que eu sentava perto da Lia," — he arrives and sits down at his desk; Lia right behind him, reading
  at(62.69, 'sentava', x => { const s = AULA; const T_ = x.t; const st = seatOf(1, 1); sitClass(x, LIA, 2, 1); alive(LIA, T_, 1, 3); LIA.head.rotation.x += 0.3; face(LIA, { eyes: 'normal', mouth: 'flat' }, T_, 3); liaBook(x, s);
    const w = sm(seg(x.L, 0.75, 1.25)); put(x, s, N, st.x + 2.0, st.z, 0); if (x.L < 0.8) { walkPath(N, x.L, 0, 0.8, [st.x + 2.6, st.z + 0.2], [st.x, st.z]); } else { N.root.position.set(st.x, 0, st.z); N.root.rotation.y = mix(-Math.PI / 2 - 0.4, Math.PI, sm(seg(x.L, 0.8, 1.05))); if (x.L > 1.0) { N.root.rotation.y = Math.PI; sit15(N, SC.seat, w); lap(N, w); } }
    N.allowObst = new Set(['cadeira', 'carteira']); alive(N, T_); face(N, { eyes: 'normal', mouth: 'smile' }, T_); lookTo(LIA, headP(N), 0.35 * sm(seg(x.L, 1.2, 1.7)));
    camPath(x, V(1.4, 5.4, 0.6), V(1.0, 5.2, 2.0), V(-2.0, 4.0, 10.5), V(-2.2, 4.0, 10.8), 48); needH(x, N); needH(x, LIA); x.noBg = true; return s; });
  // 64.67 "a menina quieta da carteira de trás," — close on Lia: head down over her book, she glances up shyly
  at(64.67, 'quieta', x => { const s = CLS(x, x.t, { liaDown: 0.35 - 0.3 * sm(seg(x.L, 0.9, 1.3)) }); const T_ = x.t; liaBook(x, s); N.noFrame = true; face(LIA, { eyes: 'normal', mouth: 'flat', blush: 0.25, look: [0, x.L > 1 ? 0.3 : -0.4] }, T_, 3);
    camPath(x, V(0.4, 6.2, 8.0), V(0.2, 6.0, 9.0), LIAP().add(V(0, -0.3, 0)), LIAP(), 40); needH(x, LIA); x.noBg = true; return s; });
  // 66.57 "a voz sumia." — the pink rings around his head shrink and fade; a MUTED icon pops
  at(66.57, 'sumia', x => { const s = CLS(x, x.t, { liaOff: true }); const T_ = x.t; const k = 1 - sm(seg(x.L, 0.2, 0.75)); voiceIn(x, s, N, k, { dir: V(0.6, 0.4, 1), dist: 1.6, sc: 0.3 + 0.6 * k }); bubble(x, s, FX.mute, headP(N, 1.3), 0.7, 1.2); face(N, { eyes: 'wide', mouth: 'smallo', look: [0.4, 0.3] }, T_);
    faceShot(x, N, 7.4, 0.2, 0.06, 44, { push: 0.14, orb: -0.05, dy: 0.1 }); needH(x, N); x.noBg = true; return s; });
  // 67.73 "Silêncio total." — the classroom clock ticking in a cold, silent room; slow push
  at(67.73, 'silencio', x => { const s = CLS(x, x.t, { liaOff: true }); N.noFrame = true; const ck = AULA.userData.clock; const c = V(9, 8.9, -11.55); if (ck && ck.set) ck.set(9, 12 + Math.floor(x.L * 2)); cool(1.0); grade.sat.value = 1.1;
    camPath(x, c.clone().add(V(-1.4, -1.6, 9.0)), c.clone().add(V(-0.6, -0.8, 6.2)), c.clone(), c.clone(), 40); needV(x, c, 'relogio'); x.noBg = true; return s; });
  // 69.05 "E a Lia nunca fala com ninguém." — the room chatting in pairs; Lia alone at the back, looking down
  at(69.05, 'ninguem2', x => { const s = AULA; const T_ = x.t; sitClass(x, LIA, 2, 1); alive(LIA, T_, 1, 3); LIA.head.rotation.x += 0.3; face(LIA, { eyes: 'sad', mouth: 'flat' }, T_, 3); liaBook(x, s);
    for (const [c, r, c_, lk, i] of [[K1, 1, 0, 1, 0], [K2, 1, 2, -1, 1], [K3, 2, 2, -1, 2], [POPG, 2, 3, 1, 3], [K4, 0, 0, 1, 4], [NOVA, 0, 3, -1, 5]]) { sitClass(x, c, r, c_); alive(c, T_, 1, i); c.head.rotation.y += lk * 0.7; talk(c, T_ + i, (i % 2) ? 1 : 0.6); face(c, { eyes: 'happy', mouth: 'smile' }, T_, i); c.noFrame = true; if (i === 0 || i === 3) pose15(c, 'laugh', 0.5, T_); }
    camPath(x, V(0.4, 6.8, 3.2), V(0.3, 6.4, 4.6), V(-2.1, 3.8, 13.0), V(-2.2, 3.9, 13.4), 44); needH(x, LIA); x.noBg = true; return s; });
  // 71.07 "Na sexta," — chalkboard: SEXTA
  at(71.07, 'sexta', x => dayShot(x, 'SEXTA', { side: 1 }));
  // the pencil: on his desk -> rolls off the right edge -> falls into the aisle and bounces. k = 0..1 from the push
  const pencilFall = (x, s, k) => { const pc = P.pencil; s.add(pc); const d = deskTop(1, 1); const top = d.y + 0.08; const roll = seg(k, 0, 0.3), fall = seg(k, 0.3, 0.7), b = seg(k, 0.7, 1); let px = d.x + 0.4 + 1.0 * roll, py = top, rz = Math.PI / 2;
    if (k > 0.3) { px = d.x + 1.4 + 0.9 * fall; py = top - (top - 0.08) * fall * fall; rz = Math.PI / 2 + 2.6 * fall; } if (k > 0.7) { px = d.x + 2.3 + 0.4 * b; py = 0.08 + 0.35 * Math.sin(b * Math.PI) * (1 - b); rz = Math.PI / 2 + 2.6 + 0.6 * b; }
    pc.position.set(px, py, d.z + 0.3); pc.rotation.set(0, 0.2, rz + (k > 0.3 ? 0 : -roll * 6)); return pc; };
  // 71.97 "eu deixei o lápis cair." — close: his hand bumps the pencil, it rolls off the desk and falls into the aisle
  at(71.97, 'lapis', x => { const s = CLS(x, x.t, { lia: false, kids: false }); const T_ = x.t; face(N, { eyes: 'normal', mouth: 'flat' }, T_); const k = seg(x.L, 0.25, 1.2); const pc = pencilFall(x, s, k); const d = deskTop(1, 1); N.noFrame = true;
    camPath(x, V(0.2, 3.6, 3.6), V(0.1, 3.2, 4.1), d.clone().add(V(1.2, -0.4, 0)), d.clone().add(V(1.9, -1.4, 0.2)), 50); needP(x, pc, 'lapis'); x.noBg = true; return s; });
  // 73.29 "E antes de eu perceber," — he starts to lean down for it, eyes on the floor
  at(73.29, 'antes', x => { const s = CLS(x, x.t, { liaOff: true, kids: false }); const T_ = x.t; pencilFall(x, s, 1); const w = sm(seg(x.L, 0.1, 0.9)); N.torso.rotation.z -= 0.25 * w; N.torso.rotation.x += 0.15 * w; N.head.rotation.x += 0.35 * w; N.head.rotation.y -= 0.3 * w; face(N, { eyes: 'normal', mouth: 'flat', look: [0.4, -0.6] }, T_);
    faceShot(x, N, 7.6, -0.6, 0.0, 46, { push: 0.12, dy: -0.6 }); needH(x, N); x.noBg = true; return s; });
  // 74.49 "a voz pensou." — frozen mid-lean: the rings slide in, his eyes snap wide
  at(74.49, 'pensou2', x => { const s = CLS(x, x.t, { liaOff: true, kids: false }); const T_ = x.t; pencilFall(x, s, 1); N.torso.rotation.z -= 0.25; N.torso.rotation.x += 0.15; N.head.rotation.x += 0.2; N.head.rotation.y -= 0.3; voiceIn(x, s, N, sm(seg(x.L, 0, 0.3)), { dir: V(0.2, 0.5, 1), dist: 1.7 }); face(N, { eyes: 'shock', mouth: 'o' }, T_);
    faceShot(x, N, 6.6, -0.4, 0.05, 44, { push: 0.2, dy: -0.3, punch: 0.12, pk: 0.12 }); needH(x, N); x.noBg = true; return s; });
  // 75.53 "Caiu de novo." — the balloon over the pencil on the floor: CAIU DE NOVO <3
  at(75.53, 'caiu', x => { const s = CLS(x, x.t, { liaOff: true, kids: false }); const T_ = x.t; const pc = pencilFall(x, s, 1); N.torso.rotation.z -= 0.25; N.head.rotation.x += 0.2; N.head.rotation.y -= 0.3; face(N, { eyes: 'wide', mouth: 'smallo' }, T_); N.noFrame = true;
    thought(x, s, 2, pc.position.clone().add(V(0.9, 2.5, 0.3)), 'CAIU DE NOVO', 0.03, { side: -1, heart: true, sz: 0.48 }); const p = pc.position.clone(); camPath(x, V(0.6, 4.8, 1.4), V(0.5, 4.5, 2.2), p.clone().add(V(0, 1.0, 0)), p.clone().add(V(0, 1.3, 0)), 54); needP(x, pc, 'lapis'); x.noBg = true; return s; });
  // HIM turning around in his chair toward Lia (torso + head; the seat stays)
  const turnBack = (w) => { N.torso.rotation.y += 1.3 * w; N.head.rotation.y += 1.0 * w; N.head.rotation.x -= 0.05 * w; };
  // Lia holds his pencil out over her desk with her right hand
  const liaHold = (x, s, k = 1) => { LIA.root.updateMatrixWorld(true); const tgt = LIA.torso.localToWorld(V(-0.35, 1.35, 1.45)); handTo(LIA, 'R', tgt, k, { out: 0.5 }); const pc = P.pencil2; s.add(pc); carry(pc, LIA, 'R', V(0, 0.05, 0)); pc.rotation.set(Math.PI / 2, 0, 0.3); pc.visible = k > 0.85; x.blobs.push({ obj: pc, center: () => pc.getWorldPosition(V(0, 0, 0)), r: 0.12, hold: { lia: 'R' } }); return pc; };
  // 76.75 "Eu virei pra trás." — he turns around in his chair toward us (we are by Lia's desk)
  at(76.75, 'virei', x => { const s = CLS(x, x.t, { liaOff: true, kids: false }); const T_ = x.t; const w = springE(seg(x.L, 0.05, 0.55)); turnBack(w); face(N, { eyes: 'wide', mouth: 'smallo' }, T_);
    camPath(x, V(-4.6, 5.8, 11.6), V(-4.4, 5.6, 11.0), HIMP(), HIMP(), 46); needH(x, N); x.noBg = true; return s; });
  // 77.93 "A Lia estava segurando o meu lápis." — over his shoulder: Lia holding his pencil out, eyes down, shy
  at(77.93, 'segurando', x => { const s = CLS(x, x.t, { liaDown: 0.15, kids: false }); const T_ = x.t; turnBack(1); N.noFrame = true; const pc = liaHold(x, s, sm(seg(x.L, 0.0, 0.4))); face(LIA, { eyes: 'normal', mouth: 'wavy', blush: 0.5 + 0.3 * sm(seg(x.L, 1.2, 2.2)), look: [0.2, -0.4] }, T_, 3);
    camPath(x, V(0.6, 5.6, 6.4), V(0.4, 5.4, 7.6), LIAP().lerp(pc.position, 0.35), LIAP().lerp(pc.position, 0.3), 44); needH(x, LIA); needP(x, pc, 'lapis'); x.noBg = true; return s; });
  // 80.65 "Vermelha." — extreme close: she goes completely red
  at(80.65, 'vermelha', x => { const s = CLS(x, x.t, { liaDown: 0.12, kids: false }); const T_ = x.t; turnBack(1); N.noFrame = true; liaHold(x, s, 1); face(LIA, { eyes: 'squeeze', mouth: 'wavy', blush: 1, sweat: 0.6 }, T_, 3); tint(1.12, 0.92, 0.92);
    camPath(x, LIAP().add(V(1.1, 1.0, -3.6)), LIAP().add(V(0.8, 0.8, -2.8)), LIAP().add(V(0, 0.1, 0)), LIAP().add(V(0, 0.1, 0)), 40); needH(x, LIA); x.noBg = true; return s; });
  // 81.13 "Aí, eu entendi tudo." — his face: a golden spark of understanding; eyes widen, then a slow smile
  at(81.13, 'entendi', x => { const s = CLS(x, x.t, { liaOff: true, kids: false }); const T_ = x.t; turnBack(1); const k = sm(seg(x.L, 0.75, 1.1)); face(N, k > 0.4 ? { eyes: 'happy', mouth: 'grin' } : { eyes: 'shock', mouth: 'o' }, T_); glowAt(x, s, headP(N, 0.9), sm(seg(x.L, 0.7, 0.9)) * (1 - sm(seg(x.L, 1.3, 1.8))), 3.0, '#ffd860');
    sparks(x, s, headP(N, 0.4), { r: 1.6, col: '#ffe08a', amt: sm(seg(x.L, 0.75, 1.0)) }); flash(x, 0.8, 0.12, 0.25); camPath(x, V(-4.6, 5.8, 11.6), V(-4.4, 5.6, 10.8), HIMP(), HIMP(), 44, { punch: 0.8, pk: 0.14 }); needH(x, N); x.noBg = true; return s; });
  // 83.05 "A voz sumia perto dela," — from the side: the pink rings around him fade the closer to her
  at(83.05, 'pertodela', x => { const s = CLS(x, x.t, { liaDown: 0.25, kids: false }); const T_ = x.t; face(N, { eyes: 'normal', mouth: 'smile' }, T_); face(LIA, { eyes: 'normal', mouth: 'flat', blush: 0.4 }, T_, 3); liaBook(x, s);
    const k = 1 - sm(seg(x.L, 0.3, 1.2)); voiceIn(x, s, N, k, { dir: V(0, 0.4, 1), dist: 1.6 }); camPath(x, V(0.5, 5.8, 2.0), V(0.4, 5.6, 2.9), V(-2.4, 4.1, 9.6), V(-2.4, 4.1, 9.6), 52); needH(x, N); needH(x, LIA); x.noBg = true; return s; });
  // 84.67 "porque, do meu lado," — he turns to her, she is right there
  at(84.67, 'meulado', x => { const s = CLS(x, x.t, { liaDown: 0.1, kids: false }); const T_ = x.t; turnBack(sm(seg(x.L, 0, 0.4))); face(N, { eyes: 'happy', mouth: 'smile' }, T_); face(LIA, { eyes: 'wide', mouth: 'wavy', blush: 0.7, look: [0.3, 0] }, T_, 3); liaBook(x, s);
    camPath(x, V(-4.6, 6.6, 17.4), V(-4.2, 6.3, 16.4), HIMP().add(V(0, 0.2, 0)), HIMP().add(V(0, 0.3, 0)), 46); needH(x, N); LIA.noFrame = true; x.noBg = true; return s; });
  // 85.96 "a Lia ficava tão nervosa" — Lia trembling, sweat, eyes squeezed, red
  at(85.96, 'nervosa', x => { const s = CLS(x, x.t, { liaDown: 0.05, kids: false }); const T_ = x.t; turnBack(1); N.noFrame = true; face(LIA, { eyes: 'squeeze', mouth: 'grimace', blush: 0.9, sweat: 1 }, T_, 3); LIA.torso.rotation.z += 0.04 * Math.sin(T_ * 40); LIA.head.rotation.z += 0.05 * Math.sin(T_ * 37); liaBook(x, s);
    camPath(x, LIAP().add(V(2.0, 0.6, -5.0)), LIAP().add(V(1.4, 0.4, -4.0)), LIAP(), LIAP(), 42); needH(x, LIA); x.noBg = true; return s; });
  // 87.47 "que não conseguia pensar em nada." — her balloon pops up completely EMPTY; she's frozen, dot eyes
  at(87.47, 'nada2', x => { const s = CLS(x, x.t, { liaDown: 0.0, kids: false }); const T_ = x.t; turnBack(1); N.noFrame = true; face(LIA, { eyes: 'dot', mouth: 'flat', blush: 0.9 }, T_, 3); liaBook(x, s); thought(x, s, 0, headP(LIA, 2.4).add(V(0.3, 0, 0)), ' ', 0.2, { side: -1, sz: 0.62 });
    camPath(x, LIAP().add(V(1.6, 1.4, -6.6)), LIAP().add(V(1.2, 1.4, -5.6)), LIAP().add(V(0, 0.6, 0)), LIAP().add(V(0, 0.7, 0)), 50); needH(x, LIA); x.noBg = true; return s; });
  // 89.37 "Nadinha." — the empty balloon shrinks into a tiny puff and pops
  at(89.37, 'nadinha', x => { const s = CLS(x, x.t, { liaDown: 0.0, kids: false }); const T_ = x.t; turnBack(1); N.noFrame = true; face(LIA, { eyes: 'dot', mouth: 'flat', blush: 0.9 }, T_, 3); liaBook(x, s); const k = 1 - sm(seg(x.L, 0.1, 0.55)); const g = thought(x, s, 0, headP(LIA, 2.4).add(V(0.3, 0, 0)), ' ', -1, { side: -1, sz: 0.62 * Math.max(0.05, k) });
    if (k < 0.08) g.visible = false; puff(x, s, headP(LIA, 2.4), seg(x.L, 0.5, 0.8), 0.5, { col: '#ffb2d6' }); camPath(x, LIAP().add(V(1.2, 1.2, -5.6)), LIAP().add(V(1.0, 1.1, -5.0)), LIAP().add(V(0, 1.0, 0)), LIAP().add(V(0, 0.9, 0)), 46); needH(x, LIA); x.noBg = true; return s; });
