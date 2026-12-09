  // ======================= SHOTS 34 – 75 s =======================
  const goldN = (x, s, obj, p, a, sc = 1) => { if (x.L < a) return; s.add(obj); obj.position.copy(p); const k = springE(seg(x.L, a, a + 0.4)); obj.scale.setScalar(Math.max(0.01, sc * k)); obj.lookAt(camera.position.x, p.y, camera.position.z); sparks(x, s, p.clone().add(V(0, -1, 0)), { r: 3, size: 0.5, col: '#ffe08a', up: 4, amt: cl(k) }); };
  // 34.20 "Na segunda," — the weekday sign, HIM beside it
  at(34.2, 'segunda', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); dayAt(x, s, 'SEGUNDA', '#2a62d8', 0, 0, 0.05, 0); wput(x, N, 5.6, 3, Math.PI - 0.3); alive(N, T_); N.setFace({ eyes: 'happy', mouth: 'smile' }); pose15(N, 'hips', 1, T_); N.noFrame = true; camPath(x, V(-3, 6.4, 34), V(0, 7.4, 27), V(1, 6.5, 0), V(1.5, 7, 0), 46); return s; });
  // 35.18 "eu fui treinar" — HIM walks toward the robot, camera behind him looking up
  at(35.18, 'treinar', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -10)); tput(x, R, 0, -20, 0); idle(R, T_); wput(x, N, 0, 0, Math.PI); N.noFrame = true; walkPath(N, x.L, -0.3, 1.7, [3, 40], [0, 22]); alive(N, T_); N.setFace({ eyes: 'happy', mouth: 'grin' }); const z = N.root.position.z; N.noTitan = true;
    shot(x, V(0, 18, z - 6), V(0.1, -0.12, 1), 34, 56, { push: 0.1 }); return s; });
  // 35.97 "Andei três passos" — three steps (1, 2, 3 as gold numbers on each footfall)
  at(35.97, 'passos', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 10)); tput(x, R, 0, 0, 0); idle(R, T_); A.walkT(R, x.L, 0, 1.45, [0, 0], [0, 21], { stride: 14, face: false, swing: 0.5 }); R.root.rotation.y = 0;
    [[0.25, P.n1, -9], [0.72, P.n2, 0], [1.2, P.n3, 9]].forEach(([a, o, dx]) => goldN(x, s, o, V(dx, 34, R.root.position.z + 22), a, 0.7));
    camAt(x, V(0, 22, 64).lerp(V(0, 24, 56), eio(x.u)), V(0, 20, 14), 58); return s; });
  // 37.41 "e caí dentro do lago" — robot falls into the lake
  at(37.41, 'lago', x => { const s = W_; const T_ = x.t; const L0 = WD.lake; sunAt(V(L0.x, 0, L0.z)); tput(x, R, L0.x, L0.z - 34, 0); R.allowObst = 'all'; const f = seg(x.L, 0.2, 1.15); A.stumble(R, x.L, 0.0, 0.6); A.fall(R, f, { dir: 1, angle: 1.52 }); R.root.position.y = -3 * f; R.root.position.z = L0.z - 34 + 24 * eo(f);
    splash(x, s, V(L0.x, 0.3, L0.z - 8), seg(x.L, 1.0, 2.0), 10); camAt(x, V(L0.x - 64, 18, L0.z - 40).lerp(V(L0.x - 56, 16, L0.z - 36), eio(x.u)), V(L0.x, 14, L0.z - 14), 52); return s; });
  // 38.64 "Na terça," — sign
  at(38.64, 'terca', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); dayAt(x, s, 'TERÇA', '#3ab04a', 0, 0, 0.05, 0); wput(x, N, -5.6, 3, Math.PI + 0.3); alive(N, T_); N.setFace({ eyes: 'normal', mouth: 'smile' }); pose15(N, 'think', 1, T_); N.noFrame = true; camPath(x, V(3, 6.4, 34), V(0, 7.4, 27), V(-1, 6.5, 0), V(-1.5, 7, 0), 46); return s; });
  // 39.55 "acertei um soco" — robot punches
  const ST = WD.statue;
  at(39.55, 'soco', x => { const s = W_; const T_ = x.t; sunAt(V(ST.x, 0, ST.z)); tput(x, R, ST.x - 38, ST.z, Math.PI / 2); R.allowObst = 'all'; idle(R, T_); const tg = V(ST.x - 4, 20, ST.z); A.punchTo(R, 'R', x.L, 0.95, tg);
    camPath(x, V(ST.x + 20, 28, ST.z + 62), V(ST.x + 12, 30, ST.z + 56), V(ST.x - 50, 22, ST.z), V(ST.x - 46, 22, ST.z), 56); return s; });
  // 40.64 "na estátua do prefeito" — the statue's head flies off
  at(40.64, 'estatua', x => { const s = W_; const T_ = x.t; sunAt(V(ST.x, 0, ST.z)); const hd = WU.statueParts.head; const k = seg(x.L, 0.1, 1.5); hd.position.set(26 * k, 11.5 + 30 * k - 46 * k * k, 8 * k); hd.rotation.set(5 * k, 3 * k, 2 * k);
    wput(x, MAY, ST.x + 14, ST.z + 18, Math.PI + 0.8); alive(MAY, T_); MAY.setFace({ eyes: 'shock', mouth: 'o', sweat: 1 }); pose15(MAY, 'handsHead', seg(x.L, 0.3, 0.7), T_); startle(MAY, x.L, 0.2, 0.7); MAY.noFrame = true; dust(x, s, V(ST.x + 24, 1, ST.z + 8), seg(x.L, 1.1, 1.9), 5);
    camPath(x, V(ST.x + 26, 5, ST.z + 40), V(ST.x + 20, 8, ST.z + 34), V(ST.x + 6, 14, ST.z + 6), V(ST.x + 10, 12, ST.z + 8), 54); return s; });
  // 42.62 "Na quarta," — sign
  at(42.62, 'quarta', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); dayAt(x, s, 'QUARTA', '#f4a020', 0, 0, 0.05, 0); wput(x, N, 5.6, 3, Math.PI - 0.3); alive(N, T_); N.setFace({ eyes: 'wide', mouth: 'smallo', sweat: 1 }); N.noFrame = true; camPath(x, V(-3, 6, 19), V(0, 7.4, 14), V(1, 6.5, 0), V(1.5, 7, 0), 46); return s; });
  // 43.28 "a cidade inteira começou a arrumar as malas" — the street full of people carrying suitcases
  at(43.28, 'malas', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 10)); const cs = [P.case1, P.case2, P.case3, P.case4];
    [[A1, -8, 4], [A2, 8, -2], [K[3], -3, -6], [K[4], 4, 8], [BAK, -10, 12], [K[5], 11, 14]].forEach(([c, px, pz], i) => { wput(x, c, 0, 0, Math.PI); walkPath(c, x.L, -0.4, x.d + 0.5, [px, 40 + pz * 2], [px * 0.6, 6 + pz * 2]); alive(c, T_, 1, i); c.setFace({ eyes: 'wide', mouth: 'smallo', sweat: i % 2 }); c.noFrame = true; if (i < 4) { const cs_ = cs[i]; s.add(cs_); const hp = hand(c, 'R'); cs_.position.copy(hp).add(V(0, -1.45 * 0.9, 0)); cs_.scale.setScalar(0.9); cs_.rotation.y = Math.PI / 2; } });
    camPath(x, V(-4, 3.6, 56), V(2, 4.2, 40), V(0, 4, 20), V(0, 4, 14), 50); return s; });
  // 44.90 "arrumar as malas" — pile of suitcases, bouncing
  at(44.9, 'pilha', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 10)); P.case1.position.set(-2, 0, 10); P.case2.position.set(0.4, 1.2, 10); P.case3.position.set(2.6, 0, 10.5); P.case4.position.set(0.6, 2.4, 10); for (const c of [P.case1, P.case2, P.case3, P.case4]) { s.add(c); c.rotation.y = 0.3 + 0.05 * Math.sin(T_ * 6 + c.position.x); c.scale.setScalar(1); }
    P.case4.position.y += 0.1 * Math.abs(Math.sin(T_ * 8)); wput(x, K[6], 5, 14, Math.PI + 0.3); alive(K[6], T_); K[6].setFace({ eyes: 'squeeze', mouth: 'grimace' }); pose15(K[6], 'push2', 1, T_); K[6].noFrame = true;
    camPath(x, V(-5, 2.8, 22), V(-2, 3.6, 18), V(0, 2.2, 10), V(0.5, 2.6, 10), 46); return s; });
  // 45.78 "só por garantia" — HIM shrugs, awkward smile
  at(45.78, 'garantia', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 6)); wput(x, N, 0, 6, Math.PI); alive(N, T_); pose15(N, 'shrug', seg(x.L, 0.1, 0.4), T_); N.setFace({ eyes: 'normal', mouth: 'wavy', sweat: 1 });
    wput(x, A2, 9, 16, Math.PI + 0.5); A2.noFrame = true; walkPath(A2, x.L, -0.3, 1.2, [14, 30], [10, 9]); alive(A2, T_, 1, 4);
    shot(x, headP(N, -0.9), V(0.12, 0.05, -1).normalize(), 8.4, 42, { push: 0.15 }); return s; });
  // 46.94 "Na sexta," — sign, ominous
  at(46.94, 'sexta', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0), 0.0); dayAt(x, s, 'SEXTA', '#e8283a', 0, 0, 0.05, 0); tint(0.9, 0.9, 1.05); wput(x, N, -5.6, 3, Math.PI + 0.3); alive(N, T_); N.setFace({ eyes: 'wide', mouth: 'smallo', sweat: 1 }); N.noFrame = true; camPath(x, V(3, 6.4, 34), V(0, 7.4, 27), V(-1, 6.5, 0), V(-1.5, 7, 0), 46); return s; });
  // 47.80 "o chão tremeu" — the ground shakes: HIM, violent camera shake, dust
  at(47.8, 'tremeu', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 6)); wput(x, N, 0, 6, Math.PI + 0.1); alive(N, T_, 1.4); N.setFace({ eyes: 'circle', mouth: 'scream', sweat: 1 }); pose15(N, 'scared', 1, T_); N.hip.position.y += 0.1 * Math.sin(T_ * 40); N.torso.rotation.z += 0.05 * Math.sin(T_ * 30);
    dust(x, s, V(0, 0.3, 14), (x.L * 1.4) % 1, 5, 0.25); shot(x, headP(N, -0.9), V(0.14, 0.04, -1).normalize(), 9.0, 44, { push: 0.1 }); shake(x, 0.5); return s; });
  // 49.02 "O monstro saiu do mar" — the monster rises from the sea
  at(49.02, 'saiu', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -320)); tput(x, M, 0, -330, 0, -52 * (1 - eo(seg(x.L, 0.0, 1.5)))); idle(M, T_); const up = seg(x.L, 0, 1.5); A.roar(M, seg(x.L, 1.2, 1.7), T_) ; splash(x, s, V(0, 0.4, -312), seg(x.L, 0, 1.6), 22);
    camAt(x, V(0, 10, -262).lerp(V(0, 14, -268), eio(x.u)), V(0, 30, -336), 56); return s; });
  // 50.74 "verde," — close on the green face, eyes glowing
  at(50.74, 'verde', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -300)); tput(x, M, 0, -300, 0); idle(M, T_); EYES.monster.set(0.7, 1); const h = bp(M, 'head', V(0, 7, 4)); camAt(x, V(2, h.y + 1, h.z + 26 - 4 * x.u), h, 44); return s; });
  // 51.45 "do tamanho de um prédio" — monster walking between the houses (scale)
  at(51.45, 'predio', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -150)); tput(x, M, 0, -190, 0); A.relax(M); A.walkT(M, x.L, 0, x.d + 0.6, [0, -200], [0, -176], { stride: 40 }); shake(x, 0.1 * A.stomp(M)); wput(x, N, -16, -150, Math.PI); N.noTitan = true; N.noFrame = true; alive(N, T_); N.setFace({ eyes: 'wide', mouth: 'o' });
    camAt(x, V(-12, 3.2, -128), V(0, 22, -168), 62); return s; });
  // 52.80 "com olhos enormes" — extreme close on the eyes
  at(52.8, 'olhos', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -150)); tput(x, M, 0, -150, 0); idle(M, T_); EYES.monster.set(0.6 + 0.4 * eo(seg(x.L, 0.2, 1.0)), 1.5); const h = bp(M, 'head', V(0, 6.5, 4.2)); camAt(x, V(0, h.y + 0.2, h.z + 15 - 4 * x.u), h, 36); return s; });
  // 54.16 "Eu apertei todos os botões" — HIM in the cockpit mashing everything
  at(54.16, 'aperta', x => { const T_ = x.t; sunAt(V(0, 0, 0)); tput(x, R, 0, 0, 0); idle(R, T_); const cb = cabin(x, N, false); alive(N, T_, 1.4); N.setFace({ eyes: 'circle', mouth: 'scream', sweat: 1 }); N.torso.rotation.x += 0.12 * Math.sin(T_ * 13); N.head.rotation.z += 0.12 * Math.sin(T_ * 17);
    const pd = padHold(x, N, 1); pd.rotation.z += 0.12 * Math.sin(T_ * 21); for (const b of ['a', 'b', 'x', 'y', 'ls', 'rs']) P.pad.press(b, Math.max(0, Math.sin(T_ * 17 + b.charCodeAt(0) * 3)));
    cabCam(x, cb, V(1.0, 0.7, 3.5), V(0, 0.4, -0.9), 50); camera.position.x += 0.04 * Math.sin(T_ * 40); return W_; });
  // 55.82 "ao mesmo tempo" — the robot flails outside
  at(55.82, 'flail', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); tput(x, R, 0, 0, 0); idle(R, T_); A.flail(R, T_, 1.0); const k = eio(x.u); camAt(x, V(-30, 8, 52).lerp(V(-26, 12, 44), k), V(0, 22, 0), 58); return s; });
  // 56.96 "mas ele passou direto pelo robô" — the monster walks past the robot
  at(56.96, 'passou', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); tput(x, R, -16, 4, 0); idle(R, T_); A.flail(R, T_, 0.55); tput(x, M, 0, -50, 0); A.relax(M); A.walkT(M, x.L, 0, x.d + 0.5, [14, -50], [14, 22], { stride: 40, face: false }); M.root.rotation.y = 0; shake(x, 0.12 * A.stomp(M));
    camAt(x, V(2, 5, 80).lerp(V(2, 6, 70), eio(x.u)), V(0, 20, 0), 58); return s; });
  // 58.51 "Não pisou em nenhuma casa" — the monster tiptoes through the street
  at(58.51, 'casa', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 80)); tput(x, M, 0, 60, 0); A.relax(M); A.walkT(M, x.L, 0, x.d + 0.8, [0, 52], [0, 70], { stride: 30, knee: 1.4, swing: 0.8, drop: 0.0, face: false }); M.root.rotation.y = 0; shake(x, 0.05 * A.stomp(M));
    camAt(x, V(-25, 3.0, 88).lerp(V(-24, 3.5, 84), eio(x.u)), V(0, 9, 66), 62); return s; });
  // 60.41 "Foi andando até o estádio" — the monster walks to the stadium (camera behind)
  at(60.41, 'estadio', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 150)); tput(x, M, 0, 100, 0); A.relax(M); const w = A.walkT(M, x.L, -0.2, x.d + 0.5, [0, 100], [0, 130], { stride: 40 }); shake(x, 0.1 * A.stomp(M));
    const z = M.root.position.z; camAt(x, V(7, 16, z - 40), V(0, 22, z + 40), 54); return s; });
  // 62.02 "abaixou a cabeça e começou a cheirar o gramado" — the monster bends and sniffs the field
  const SD = WD.stadium;
  at(62.02, 'cheira', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z)); tput(x, M, SD.x - 8, SD.z, Math.PI / 2); A.relax(M); A.sniff(M, eio(seg(x.L, 0.1, 1.2)), T_); const k = eio(x.u);
    camAt(x, V(SD.x - 44, 12, SD.z + 26 - 3 * k), V(SD.x - 4, 14, SD.z), 56); return s; });
  at(63.2, 'cheira2', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z)); tput(x, M, SD.x - 8, SD.z, Math.PI / 2); A.relax(M); A.sniff(M, 1, T_); const h = bp(M, 'head'); camPath(x, V(h.x + 24, 5, h.z + 24), V(h.x + 19, 4.5, h.z + 19), h.clone().add(V(0, 1, 0)), h.clone().add(V(0, 1, 0)), 50); return s; });
  // 64.86 "Igual a um cachorro" — a real dog sniffing beside it
  at(64.86, 'cachorro', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z)); tput(x, M, SD.x - 8, SD.z - 14, Math.PI / 2); A.relax(M); A.sniff(M, 1, T_); const dg = P.dog; s.add(dg); dg.position.set(SD.x + 26, 0.3, SD.z + 6); dg.rotation.y = Math.PI * 0.8; dg.userData.body.rotation.z = 0.0; dg.userData.hd.rotation.z = -0.5 + 0.1 * Math.sin(T_ * 12); dg.userData.hd.position.y = 1.4; dg.userData.tail.rotation.z = 0.5 * Math.sin(T_ * 14); dg.scale.setScalar(2.0);
    camPath(x, V(SD.x + 40, 7, SD.z + 24), V(SD.x + 34, 8, SD.z + 20), V(SD.x + 8, 9, SD.z - 4), V(SD.x + 10, 9, SD.z - 2), 56); return s; });
  // 66.04 "procurando alguma coisa" — looks left and right, "?"
  at(66.04, 'procura', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z)); tput(x, M, SD.x, SD.z, 0); idle(M, T_); M.B.head.rotation.y += 0.9 * Math.sin(T_ * 2.2); A.sniff(M, 0.45, T_); const h = bp(M, 'head', V(0, 8, 0)); bubble(x, s, FX.q, h.clone().add(V(0, 5, 0)), 0.2, 9); camPath(x, V(-10, 22, SD.z + 24), V(6, 24, SD.z + 22), h.clone().add(V(0, -4, 0)), h.clone().add(V(0, -3, 0)), 56); return s; });
  // 67.43 "Então eu reparei." — HIM in the cockpit, "!" lightbulb
  at(67.43, 'reparei', x => { x.noBg = true; const T_ = x.t; sunAt(V(0, 0, 0)); tput(x, R, 0, 0, 0); idle(R, T_); const cb = cabin(x, N, false); alive(N, T_, 1); N.setFace({ eyes: 'wide', mouth: 'o', browUp: 1 }); const pd = padHold(x, N, 1); N.head.rotation.x += -0.12 * eo(seg(x.L, 0.2, 0.6)); ex(x, W_, N, 0.3, 2.0);
    cabCam(x, cb, V(0.9, 0.7, 3.2).lerp(V(0.5, 0.8, 2.6), eio(x.u)), V(0, 0.6, -0.9), 46); return W_; });
  // 68.57 "Todo ano," — sign
  at(68.57, 'todoano2', x => { const s = W_; sunAt(V(0, 0, 0)); dayAt(x, s, 'ANO 3', '#7a3ad8', 0, 0, 0.0, 0); const e = springE(seg(x.L, 0.3, 0.6)); camPath(x, V(0, 6.5, 36), V(0, 7.2, 28), V(0, 7.2, 0), V(0, 7.2, 0), 44); return s; });
  // 69.28 "ele só destrói o estádio" — the monster stomps the stadium
  at(69.28, 'destroi', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z)); tput(x, M, SD.x, SD.z - 4, 0); idle(M, T_); const st = seg(x.L, 0.3, 1.0); M.B.thighL.rotation.x += -0.9 * Math.sin(Math.min(1, st) * Math.PI) * (x.L < 1.2 ? 1 : 0); M.B.shinL.rotation.x += 0.4 * Math.sin(Math.min(1, st) * Math.PI) * (x.L < 1.2 ? 1 : 0); WU.broken(eo(seg(x.L, 0.9, 1.6))); dust(x, s, V(SD.x + 24, 2, SD.z + 24), seg(x.L, 0.9, 1.9), 12, 0.7); shake(x, 0.4 * Math.sin(Math.PI * seg(x.L, 0.9, 1.7)));
    camPath(x, V(SD.x - 44, 14, SD.z + 24), V(SD.x - 38, 16, SD.z + 22), V(SD.x + 4, 14, SD.z - 4), V(SD.x + 6, 14, SD.z - 4), 58); return s; });
  // 71.27 "Só ele." — aerial: the houses untouched, only the stadium in ruins
  at(71.27, 'soele', x => { const s = W_; sunAt(V(0, 0, 200)); WU.broken(1); const k = eio(x.u); camAt(x, V(60, 120, 80).lerp(V(50, 106, 100), k), V(0, 0, 215), 52); return s; });
  // 72.12 "Chega sempre no mesmo dia" — SEXTA sign again
  at(72.12, 'mesmodia', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); dayAt(x, s, 'SEXTA', '#e8283a', 0, 0, 0.0, 0); const k = eio(x.u); camPath(x, V(2, 6.5, 36), V(0, 7.2, 28), V(0, 7.2, 0), V(0, 7.2, 0), 44); return s; });
  // 73.78 "e vai embora triste" — the monster walks away, shoulders slumped, toward the sea
  at(73.78, 'embora', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 120), 0.35); tput(x, M, 0, 160, Math.PI); A.relax(M); const w = A.walkT(M, x.L, -0.2, x.d + 0.5, [0, 170], [0, 138], { stride: 40, amp: 0.7 }); A.sniff(M, 0.35, T_ * 0.2); M.B.head.rotation.x += 0.3; M.B.uarmL.rotation.x += 0.15; M.B.uarmR.rotation.x += 0.15; const z = M.root.position.z; camAt(x, V(-26, 14, z + 52), V(0, 22, z - 6), 54); return s; });
