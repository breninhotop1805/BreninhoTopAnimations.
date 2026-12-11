  // ======================= PART 1 (0 – 34.22 s) — REMAKE: every shot = the phrase, camera alive, nothing through anything =======================
  // 0.00 "Nesta cidade," — HIM walks toward us down the avenue (banner + houses behind), stops and opens his arms: "this town"
  at(0.0, 'abertura', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 40)); wput(x, N, 0, 44, 0); walkPath(N, x.L, 0, 0.62, [0.4, 42.6], [0, 46.2]); alive(N, T_);
    const g = gestW(x.L, 0.62, 9, 0.35); pose15(N, 'armsOpen', g, T_); N.setFace(g > 0.3 ? { eyes: 'happy', mouth: 'grin' } : { eyes: 'normal', mouth: 'smile' }); lookTo(N, camera.position, 0.6);
    [[A1, -9, 24, 0.5], [A2, 10, 18, -0.4], [K[4], -6, 12, 0.2]].forEach(([c, px, pz, ry], i) => { wput(x, c, px, pz, ry); walkPath(c, x.L, -1, 3, [px, pz], [px + 1.2 * Math.sin(ry), pz + 4]); alive(c, T_, 1, i); c.setFace({ eyes: 'happy', mouth: 'smile' }); c.noFrame = true; });
    const b = P.banner; s.add(b); b.position.set(0, 0, 0);
    shot(x, headP(N, -1.2), V(0.28, 0.04, 1), 11, 44, { push: 0.1, orb: 0.06, punch: 0.62, pk: 0.06 }); needH(x, N); return s; });
  // 1.00 "todo ano" — the wall calendar: 2025 page flips over to 2026 "SEMANA DO MONSTRO" (circled)
  at(1.0, 'todoano', x => { const s = TVs; TU.tv('game', x.t); const k = eio(seg(x.L, 0.08, 0.36)); calAt(x, s, { big: '2025', top: 'ANO', sub: 'SEMANA DO MONSTRO' }, { big: '2026', top: 'ANO', sub: 'SEMANA DO MONSTRO', circle: true }, k);
    shot(x, CAL.clone().add(V(0, -0.3, 0)), V(0.18, -0.04, 1), 17, 44, { push: 0.3 }); need(x, () => CAL.clone(), 'calendario', { noOcc: true }); return s; });
  // 1.53 "um monstro gigante" — it RISES out of the sea, water pouring, roar; camera low on the sand
  at(1.53, 'monstro', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -340), 0); const up = eo(seg(x.L, 0, 0.95)); tput(x, M, 6, -392, 0, -30 * (1 - up)); idle(M, T_); A.roar(M, seg(x.L, 0.7, 1.05), T_); M.allowObst = 'all';
    splash(x, s, V(6, 0, -390), seg(x.L, 0.0, 1.3), 10); EYES.monster.set(0.6);
    camPath(x, V(-14, 3.5, -336), V(-11, 4.5, -340), V(6, 24, -392), V(6, 32, -392), 62); shake(x, 0.25 * Math.sin(seg(x.L, 0.7, 1.29) * Math.PI)); needM(x); x.noBg = true; return s; });
  // 2.82 "ataca" — a giant foot SLAMS onto the avenue, people run toward us, dust + shake
  at(2.82, 'ataca', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -20)); tput(x, M, 0, -18, 0); M.allowObst = 'all'; A.walkT(M, x.L, -0.7, 0.18, [0, -34], [0, -16], { stride: 36 }); A.roar(M, seg(x.L, 0.2, 0.5), T_); EYES.monster.set(0.6);
    const hit = seg(x.L, 0.16, 0.6); dust(x, s, V(-4, 1, -8), hit, 7); shake(x, 0.5 * (1 - hit) * (x.L > 0.16 ? 1 : 0));
    [[A1, -5, 24], [A2, 4, 22], [K[5], 8, 26]].forEach(([c, px, pz], i) => { wput(x, c, px, pz, 0); walkPath(c, x.L, -0.5, 1.4, [px, pz], [px * 1.3, pz + 9], { run: 1 }); c.setFace({ eyes: 'circle', mouth: 'scream' }); c.noFrame = true; });
    camAt(x, V(9, 3.5, 58).lerp(V(7, 4.5, 52), eio(x.u)), V(0, 24, -14), 56); needM(x); return s; });
  // 3.45 "e uma criança é sorteada" — the raffle drum spins, the mayor presents it; at "sorteada" the golden ticket shoots up out of the drum
  at(3.45, 'sorteio', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 20)); const rf = P.raffle; s.add(rf); rf.position.set(1.8, 0, 20); rf.userData.drum.rotation.x = T_ * 6.5 * (1 - 0.8 * seg(x.L, 0.9, 1.2));
    wput(x, MAY, -2.6, 20.2, 0.35); alive(MAY, T_, 1, 2); MAY.setFace(x.L < 0.97 ? { eyes: 'happy', mouth: 'grin' } : { eyes: 'wide', mouth: 'o', browUp: 1 }); pose15(MAY, 'inviteIn', gestW(x.L, 0.1, 0.9), T_); pose15(MAY, 'cheer', gestW(x.L, 1.0, 9), T_); talk(MAY, T_, x.L < 0.9 ? 1 : 0);
    wput(x, K[1], 5.6, 23.6, -0.5); alive(K[1], T_, 1, 1); K[1].setFace(x.L < 0.97 ? { eyes: 'wide', mouth: 'smallo' } : { eyes: 'shock', mouth: 'o' }); lookTo(K[1], V(1.8, 4 + 3 * seg(x.L, 0.97, 1.3), 20), 1); startle(K[1], x.L, 1.0, 0.7); K[1].noFrame = true;
    const kt = eo(seg(x.L, 0.95, 1.3)); const tk = P.ticket; s.add(tk); tk.position.set(1.8, 3.2 + 3.4 * kt, 20.2); tk.rotation.set(0, 0.25 * Math.sin(T_ * 3), 0); tk.scale.setScalar(Math.max(0.01, 1.4 * kt)); if (kt > 0) { sparks(x, s, tk.position.clone().add(V(0, -1, 0)), { r: 1.4, size: 0.35, col: '#ffe08a', amt: kt, up: 2.4 }); glowAt(x, s, tk.position, 0.6 * kt, 3.2); }
    camPath(x, V(0.2, 6.6, 40), V(0, 6.6, 37), V(-0.4, 4.4, 20), V(-0.2, 5.4, 20), 44); needH(x, MAY); need(x, () => V(1.8, 3.2, 20), 'tombola', { noOcc: true }); return s; });
  // 4.98 "para pilotar o robô gigante" — tilt up the robot from its feet to its head (a kid at its feet for scale), visor lights up
  at(4.98, 'robo', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -60)); tput(x, R, ROB.x, ROB.z, 0); idle(R, T_); wput(x, K[2], 5, -46, Math.PI + 0.3); alive(K[2], T_); K[2].setFace({ eyes: 'wide', mouth: 'o' }); lookTo(K[2], rHead(), 1); K[2].noFrame = true;
    const k = eio(x.u); camAt(x, V(14, 3, -14).lerp(V(10, 6, -10), k), V(0, 6, -60).lerp(V(0, 38, -60), k), 56); glowAt(x, s, rHead(1.5).add(V(0, 0, 3.6)), 0.7 * seg(x.L, 1.0, 1.4), 7, '#8ae8ff'); if (x.L > 1.0) need(x, () => rHead(), 'cabeça-robô', { noOcc: true }); return s; });
  // 6.50 "contra ele" — over the robot's shoulder: the monster across the avenue roars back
  at(6.5, 'contra', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -120)); tput(x, R, 0, -60, Math.PI); idle(R, T_); R.B.uarmR.rotation.x += -0.5; R.B.farmR.rotation.x += -1.2; R.B.uarmL.rotation.x += -0.4; R.B.farmL.rotation.x += -1.3;
    tput(x, M, 0, -135, 0); idle(M, T_); A.roar(M, seg(x.L, 0.15, 0.5), T_); EYES.monster.set(0.7); M.allowObst = 'all';
    const k = eio(x.u); camAt(x, V(7, 56, -24).lerp(V(5, 53, -30), k), V(0, 38, -92), 50); needR(x); shake(x, 0.12 * Math.sin(seg(x.L, 0.15, 0.8) * Math.PI)); needM(x); return s; });
  // 7.31 "Este ano," — HIM on the avenue, the golden ticket in his hand, he looks at it… worried
  at(7.31, 'esteano', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 20)); wput(x, N, 1.5, 26, 0.25); alive(N, T_); holdTicket(x, s, N, 'R', V(-0.3, 1.0, 1.25)); P.ticket.rotation.x = -0.55; lookTo(N, P.ticket.position, 0.85); N.setFace({ eyes: 'wide', mouth: 'wavy', sweat: 1 });
    const rf = P.raffle; s.add(rf); rf.position.set(-4.5, 0, 18); faceShot(x, N, 7.4, -0.35, 0.32, 42, { push: 0.16, orb: 0.06 }); needH(x, N); need(x, () => P.ticket.position.clone(), 'bilhete', { noOcc: true }); return s; });
  // 8.08 "sortearam eu," — he turns the ticket to us: NUKZI — shock, jump, "!" and confetti
  at(8.08, 'sorteado', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 20)); wput(x, N, 1.5, 26, 0.25); alive(N, T_); const tg = eo(seg(x.L, 0.0, 0.25)); holdTicket(x, s, N, 'R', V(-1.15, 1.55 + 0.45 * tg, 1.0), camera.position);
    N.setFace(x.L < 0.12 ? { eyes: 'wide', mouth: 'o' } : { eyes: 'shock', mouth: 'o', sweat: 1 }); startle(N, x.L, 0.1, 1.0); lookTo(N, camera.position, 1); ex(x, s, N, 0.2);
    confetti(x, s, V(1.5, 0, 23), x.L > 0.2 ? 1 : 0, 3.2, 9); flash(x, 0.1, 0.18, 0.2); shot(x, headP(N, -0.3).lerp(P.ticket.position, 0.45), front(N, -0.12, 0.04), 7.6, 42, { push: 0.1, punch: 0.1, pk: 0.18 }); needH(x, N); need(x, () => P.ticket.position.clone(), 'bilhete', { noOcc: true }); return s; });
  // 8.91 "e eu nunca ganhei" — on the sofa, he loses the video game AGAIN: smashes the buttons, leans in… and slumps
  at(8.91, 'sofa', x => { const s = TVs; const T_ = x.t; TU.tv('game', T_); put(x, s, N, 0, 5.6, Math.PI); sit15(N, 1.35); N.allowObst = new Set(['sofá', 'sofa', 'almofada', 'tapete']); alive(N, T_, 0.8); padHold(x, N, 0.8, V(0, 0.72, 1.2));
    const sl = sm(seg(x.L, 0.75, 1.05)); N.setFace(sl > 0.3 ? { eyes: 'sad', mouth: 'frown' } : { eyes: 'squeeze', mouth: 'grimace', sweat: 1 }); N.torso.rotation.x += 0.22 * (1 - sl) - 0.18 * sl; N.torso.rotation.z += 0.06 * Math.sin(T_ * 14) * (1 - sl); N.head.rotation.x += 0.15 * sl;
    for (const b of ['a', 'b', 'x', 'y']) P.pad.press(b, (1 - sl) * Math.max(0, Math.sin(T_ * 16 + b.charCodeAt(0)))); calAt(x, s, { big: '2026', top: 'ANO', sub: 'SEMANA DO MONSTRO', circle: true }, null, 0);
    faceShot(x, N, 7.8, 0.32, 0.02, 44, { push: 0.14, orb: -0.05 }); needH(x, N); return s; });
  // 10.05 "nem no videogame" — the TV: GAME OVER (push-in)
  at(10.05, 'gameover', x => { const s = TVs; TU.tv('over', x.t); const scrP = V(0, 3.3, -8.8); camPath(x, V(1.4, 3.7, 3.2), V(0.5, 3.45, -2.6), scrP, scrP, 44); need(x, () => scrP, 'tela', { noOcc: true }); return s; });
  // 11.28 "Aqui," — the town from above: avenue, houses, hill, stadium
  at(11.28, 'aqui', x => { const s = W_; sunAt(V(0, 0, 40)); const b = P.banner; s.add(b); b.position.set(0, 0, 0); WU.crowdHill.update(x.t, 'cheer', 0.4); const k = eio(x.u); camAt(x, V(70, 120, 170).lerp(V(60, 100, 150), k), V(10, 0, 20), 52); return s; });
  // 11.75 "a Semana do Monstro" — the banner over the avenue (whole banner readable), people under it looking up and cheering
  at(11.75, 'semana', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 10)); const b = P.banner; s.add(b); b.position.set(0, 0, 0); confetti(x, s, V(0, 0, 8), 1, 12, 22);
    [[K[0], -4.5, 12, 0.3], [K[1], 4.5, 13, -0.3], [A1, -9, 18, 0.4], [A2, 9, 19, -0.4]].forEach(([c, px, pz, ry], i) => { wput(x, c, px, pz, ry + Math.PI); alive(c, T_, 1, i); c.setFace({ eyes: 'happy', mouth: 'grin' }); pose15(c, i % 2 ? 'cheer' : 'fistUp', gestW(x.L, 0.15 + i * 0.12, 9), T_); c.noFrame = true; });
    camPath(x, V(0, 6, 54), V(0, 9, 48), V(0, 14, 0), V(0, 19, 0), 52); need(x, () => V(0, 19, 0), 'faixa', { noOcc: true }); return s; });
  // 12.81 "é quase um feriado" — street party under the bunting: HIM dances in the middle with the kids, confetti
  at(12.81, 'feriado', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 30)); const b = P.banner; s.add(b); b.position.set(0, 0, 0); confetti(x, s, V(0, 0, 30), 1, 10, 14);
    wput(x, N, 0, 30, 0); hDance(N, T_, 1); N.setFace({ eyes: 'happy', mouth: 'grin' });
    [[K[0], -2.95, 26.4, 0.35, 1.3], [K[1], 2.95, 26.2, -0.35, 2.4], [A1, -6.4, 22, 0.3, 0.6], [A2, 6.6, 22.5, -0.3, 3.1], [K[3], 1.2, 19.5, -0.1, 4]].forEach(([c, px, pz, ry, ph], i) => { wput(x, c, px, pz, ry); hDance(c, T_, 0.9, ph); c.setFace({ eyes: 'happy', mouth: i % 2 ? 'grin' : 'laugh' }); c.noFrame = i > 1; });
    shot(x, V(0, 3.4, 28), V(0.08, 0.1, 1), 17, 46, { push: 0.1, orb: 0.06 }); needH(x, N); needH(x, K[0]); needH(x, K[1]); return s; });
  // 14.08 "A padaria vende pão" — the baker lifts a fresh monster-bread over his counter, proud
  at(14.08, 'padaria', x => { const s = W_; const T_ = x.t; sunAt(V(-24, 0, 38)); wput(x, BAK, -26.7, 37.4, Math.PI / 2); alive(BAK, T_); BAK.allowObst = new Set(['mesa-padaria']); BAK.setFace({ eyes: 'happy', mouth: 'grin' }); talk(BAK, T_, 0.6);
    const g = springE(seg(x.L, 0.08, 0.45)); const tg = BAK.torso.localToWorld(V(0, 0.75 + 0.55 * g, 1.45)); reach(BAK, BAK.armR, tg.clone().add(V(0, 0, 0.55)), 1); reach(BAK, BAK.armL, tg.clone().add(V(0, 0, -0.55)), 1); BAK.root.updateMatrixWorld(true);
    const br = P.bread1; s.add(br); br.position.copy(palm(BAK, 'R').lerp(palm(BAK, 'L'), 0.5)).add(V(0, 0.15, 0)); br.rotation.y = Math.PI / 2; br.scale.setScalar(0.56); [[P.bread2, 36.4], [P.bread3, 38.8]].forEach(([b2, z]) => { s.add(b2); b2.position.set(-23.6, 2.5, z); b2.rotation.y = Math.PI / 2; b2.scale.setScalar(0.4); });
    faceShot(x, BAK, 8.4, 0.3, 0.0, 44, { push: 0.14, orb: 0.05 }); needH(x, BAK); need(x, () => br.position.clone(), 'pao', { noOcc: true }); return s; });
  // 14.83 "em formato de monstro" — insert: the monster-breads on the checkered counter, slow orbit, steam
  at(14.83, 'paes', x => { const s = W_; const T_ = x.t; sunAt(V(-24, 0, 38)); [[P.bread1, 36.4], [P.bread2, 37.6], [P.bread3, 38.8]].forEach(([b, z], i) => { s.add(b); b.position.set(-23.7, 2.5, z); b.rotation.y = Math.PI / 2 + 0.25 * (i - 1); b.scale.setScalar(0.4); });
    steam(x, s, V(-23.7, 3.3, 37.6), 0.6, 0.35); const c0 = V(-23.7, 2.95, 37.6); shot(x, c0, V(1, 0.5, 0.25), 5.8, 44, { push: 0.1, orb: 0.22 }); need(x, () => c0, 'paes', { noOcc: true }); return s; });
  // 16.53 "a escola fecha," — kids run out of the school, the gate swings shut, FECHADO sign
  at(16.53, 'escola', x => { const s = W_; const T_ = x.t; sunAt(V(40, 0, 66)); WU.gate.set(eo(seg(x.L, 0.25, 0.95)));
    [[K[4], 0], [K[5], 1], [K[6], 2]].forEach(([c, i]) => { wput(x, c, 0, 0, -Math.PI / 2); walkPath(c, x.L, -0.3 + i * 0.25, 1.5 + i * 0.25, [44 + i * 1.5, 60 + i * 4.4], [30 + i * 1.5, 60 + i * 4.6], { run: 1 }); c.setFace({ eyes: 'happy', mouth: 'grin' }); c.noFrame = true; });
    camPath(x, V(32.5, 5.0, 90), V(34, 5.2, 87), V(41.5, 4.0, 66), V(43, 4.2, 66), 48); need(x, () => V(46.5, 4.0, 66), 'portao', { noOcc: true }); return s; });
  // 17.63 "e todo mundo assiste do alto do morro" — crane up from the meadow (camera ALWAYS outside the hill) to the crowd on top
  at(17.63, 'morro', x => { const s = W_; sunAt(V(150, 0, 50)); WU.crowdHill.update(x.t, 'cheer', 0.6); const top = V(150, 41, 50); const k = eio(x.u);
    camAt(x, V(78, 58, -34).lerp(V(88, 52, -22), k), V(150, 34, 50).lerp(top, k), 30); need(x, () => top, 'topo-morro'); return s; });
  // 19.91 "comendo pipoca" — three kids on the hilltop eating popcorn (hand bucket -> mouth), the town below
  at(19.91, 'pipoca', x => { const s = W_; const T_ = x.t; const h = WU.hillTop; sunAt(h); WU.crowdHill.update(x.t, 'sit', 0.2);
    [[K[0], -3.0, 0.4, P.pop1], [K[1], 0, -0.4, P.pop2], [K[2], 3.0, 0.4, P.pop3]].forEach(([c, dx, dz, pop], i) => { wput(x, c, h.x + dx, h.z + dz, -dx * 0.06, h.y); alive(c, T_, 1, i); eatPop(x, s, c, pop, T_, i * 2.1); c.noTitan = true; c.noFrame = i !== 1; });
    shot(x, V(h.x, h.y + 4.0, h.z), V(1.25, 0.15, 1), 11.5, 44, { push: 0.12, orb: 0.06 }); needH(x, K[1]); return s; });
  // 21.17 "O robô é controlado" — outside the robot's head: the cockpit dome is open, HIM inside with the big game controller
  at(21.17, 'controle', x => { const T_ = x.t; sunAt(V(0, 0, -60)); tput(x, R, ROB.x, ROB.z, 0); idle(R, T_, 0.5); cabin(x, N, false); alive(N, T_, 0.8); const pd = padHold(x, N, 1); N.setFace({ eyes: 'normal', mouth: 'smile' }); P.pad.press('b', 0.5 + 0.5 * Math.sin(T_ * 6)); lookTo(N, pd.position, 0.5);
    faceShot(x, N, 10.5, 0.25, 0.12, 44, { push: 0.14, orb: 0.05 }); needH(x, N); return W_; });
  // 22.32 "por um controle de videogame" — closer: the controller in his hands, thumbs on the buttons
  at(22.32, 'pad', x => { const T_ = x.t; sunAt(V(0, 0, -60)); tput(x, R, ROB.x, ROB.z, 0); idle(R, T_, 0.5); cabin(x, N, false); alive(N, T_, 0.8); const pd = padHold(x, N, 1); for (const b of ['a', 'b', 'x', 'y']) P.pad.press(b, Math.max(0, Math.sin(T_ * 7 + b.charCodeAt(0))));
    N.setFace({ eyes: 'happy', mouth: 'grin' }); lookTo(N, pd.position, 0.8); const c0 = pd.position.clone().add(V(0, 0.8, 0)); shot(x, c0, front(N, -0.2, 0.35), 6.2, 44, { push: 0.15 }); need(x, () => pd.position.clone(), 'controle', { noOcc: true }); needH(x, N); return W_; });
  // 24.00 "com o botão de pular quebrado" — he presses JUMP… the button pops off on its spring
  at(24.0, 'quebrado', x => { const T_ = x.t; sunAt(V(0, 0, -60)); tput(x, R, ROB.x, ROB.z, 0); idle(R, T_, 0.5); cabin(x, N, false); alive(N, T_, 0.8); const pd = padHold(x, N, 1); const kb = seg(x.L, 1.0, 1.45); P.pad.press('a', x.L < 1.0 ? Math.max(0, Math.sin(x.L * 14)) : 0);
    P.pad.broken(kb > 0 ? springE(kb) * (1 + 0.12 * Math.sin(T_ * 16) * (1 - seg(x.L, 1.3, 1.67))) : 0); N.setFace(x.L < 1.0 ? { eyes: 'squeeze', mouth: 'grimace' } : { eyes: 'shock', mouth: 'o', sweat: 1 }); startle(N, x.L, 1.02, 0.4); lookTo(N, pd.position, 0.8);
    const c0 = pd.localToWorld(V(0.3, 0.1, 0)).add(V(0, 0.7, 0)); shot(x, c0, front(N, 0.15, 0.4), 6.0, 42, { push: 0.1, punch: 1.0, pk: 0.15 }); needH(x, N); need(x, () => pd.localToWorld(V(0.5, 0.2, 0.1)), 'botao', { noOcc: true }); return W_; });
  // 25.67 "O piloto do ano passado" — FLASHBACK (warm): last year's pilot, all confident, marching the robot down the avenue
  at(25.67, 'piloto', x => { flashback(); const s = W_; const T_ = x.t; sunAt(V(0, 0, -40)); tput(x, R, 0, -60, 0); A.walkT(R, x.L, 0, 3.0, [0, -70], [0, -48], { stride: 22 }); const kid = K[5]; cabin(x, kid, false); padHold(x, kid, 1); kid.setFace({ eyes: 'happy', mouth: 'grin' }); alive(kid, T_, 0.6); nod(kid, T_, 0.8, 1.2);
    faceShot(x, kid, 16, 0.35, -0.02, 44, { push: 0.1 }); shake(x, 0.08 * A.stomp(R)); needH(x, kid); needR(x); return s; });
  // 26.92 "tropeçou" — the robot catches its foot and pitches forward (side view)
  at(26.92, 'tropecou', x => { flashback(); const s = W_; const T_ = x.t; sunAt(V(20, 0, -67)); tput(x, R, 0, -67, Math.PI / 2); R.allowObst = 'all'; A.walkT(R, x.L, -1.2, 0.5, [-14, -67], [12, -67], { stride: 22 }); A.stumble(R, x.L, 0.15, 0.8); A.fall(R, seg(x.L, 0.5, 1.15) * 0.55, { dir: 1, angle: 1.55 });
    const rx = R.root.position.x; camAt(x, V(rx - 4, 20, -14).lerp(V(rx + 2, 22, -18), eio(x.u)), V(rx + 6, 24, -67), 54); needR(x); return s; });
  // 27.72 "e derrubou a torre da igreja" — it crashes onto the church: the tower topples, dust, shake
  at(27.72, 'torre', x => { flashback(); const s = W_; const T_ = x.t; sunAt(V(64, 0, -67)); tput(x, R, 0, -67, Math.PI / 2); R.allowObst = 'all'; A.walkT(R, 99, 0, 1, [12, -67], [12, -67]); R.root.position.x = 12; const kf = 0.55 + 0.45 * eio(seg(x.L, 0, 0.35)); A.fall(R, kf, { dir: 1, angle: 1.55 });
    WU.towerFall(eo(seg(x.L, 0.25, 1.3))); dust(x, s, V(62, 3, -67), seg(x.L, 0.3, 1.5), 12); shake(x, 0.4 * Math.sin(seg(x.L, 0.25, 1.1) * Math.PI));
    camAt(x, V(12, 26, -26).lerp(V(16, 24, -30), eio(x.u)), V(56, 20, -67).lerp(V(60, 14, -67), eio(x.u)), 56); need(x, () => V(64, 16, -67), 'torre', { noOcc: true }); return s; });
  // 29.22 "O de dois anos atrás" — FLASHBACK 2: a little girl pilot, sure of herself, thumbs ready
  at(29.22, 'errado', x => { flashback(); const T_ = x.t; sunAt(V(0, 0, -60)); tput(x, R, ROB.x, ROB.z, 0); idle(R, T_, 0.5); const kid = K[7]; cabin(x, kid, false); alive(kid, T_, 0.8); padHold(x, kid, 1); kid.setFace({ eyes: 'happy', mouth: 'grin' }); nod(kid, T_, 0.6);
    faceShot(x, kid, 9.5, -0.25, 0.1, 44, { push: 0.14, orb: -0.05 }); needH(x, kid); return W_; });
  // 30.45 "apertou o botão errado," — close on the pad: her thumb hits the PINK disco button… she freezes
  at(30.45, 'apertou', x => { flashback(); const T_ = x.t; sunAt(V(0, 0, -60)); tput(x, R, ROB.x, ROB.z, 0); idle(R, T_, 0.5); const kid = K[7]; cabin(x, kid, false); alive(kid, T_, 0.6); const pd = padHold(x, kid, 1); const kp = eo(seg(x.L, 0.55, 0.7)) * (1 - seg(x.L, 0.9, 1.1)); P.pad.press('y', kp);
    kid.setFace(x.L < 0.7 ? { eyes: 'squeeze', mouth: 'smile' } : { eyes: 'shock', mouth: 'o', sweat: 1 }); startle(kid, x.L, 0.72, 0.5); lookTo(kid, pd.position, 0.9); if (x.L > 0.6) glowAt(x, W_, pd.localToWorld(V(0.62, 0.2, -0.1)), 0.8 * (1 - seg(x.L, 0.7, 1.3)), 1.4, '#ff6ad8');
    const c0 = pd.position.clone().add(V(0, 0.6, 0)); shot(x, c0, front(kid, 0.2, 0.4), 6.8, 44, { push: 0.1, punch: 0.62, pk: 0.14 }); need(x, () => pd.position.clone(), 'controle', { noOcc: true }); needH(x, kid); return W_; });
  // 31.90 "e o robô dançou" — the robot DANCES in the avenue while the monster behind it tilts its head: "?"
  at(31.9, 'danca', x => { flashback(); const s = W_; const T_ = x.t; sunAt(V(0, 0, -80)); tput(x, R, 0, -60, 0); idle(R, T_); A.dance(R, T_, springE(seg(x.L, 0, 0.4))); tput(x, M, -30, -150, 0.25); idle(M, T_); M.B.head.rotation.z += 0.3 * sm(seg(x.L, 0.2, 0.7)); M.B.neck.rotation.z += 0.12 * sm(seg(x.L, 0.2, 0.7)); EYES.monster.set(0.5);
    bubble(x, s, FX.q, eyeP(M).add(V(0, 9, 0)), 0.6, 20); dust(x, s, V(0, 0.5, -60), (T_ * 2.2) % 1, 8, 0.4);
    const k = eio(x.u); camAt(x, V(14, 14, 26).lerp(V(10, 16, 16), k), V(-8, 30, -90), 52); needR(x); needM(x); return s; });
  // 33.13 "a luta inteira." — low angle, the robot keeps dancing (dust from its stomping feet)
  at(33.13, 'danca2', x => { flashback(); const s = W_; const T_ = x.t; sunAt(V(0, 0, -80)); tput(x, R, 0, -60, 0); A.dance(R, T_ + 0.4, 1); dust(x, s, V(0, 0.5, -60), (T_ * 2.2) % 1, 8, 0.4);
    camPath(x, V(-10, 3, -22), V(-8, 6, -28), V(0, 22, -60), V(0, 28, -60), 50); needR(x); x.noBg = true; return s; });
