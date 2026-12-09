  // ======================= SHOTS 0 – 34 s =======================
  const SUNP = V(0, 0, 0);
  // 0.00 "Nesta cidade," — HIM walking toward us on the avenue, the green monster looming behind the houses
  at(0.0, 'abertura', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); wput(x, N, 0, 0, 0); walkPath(N, x.L, -0.6, 2.4, [0, -5], [0, 4]); alive(N, T_); N.setFace({ eyes: 'wide', mouth: 'smallo', browUp: 1 });
    tput(x, M, 0, -120, 0); idle(M, T_); A.roar(M, seg(x.L, 0.2, 0.9) * 0.4, T_); const z = N.root.position.z; shot(x, V(0, 4.4, z), V(0.22, 0.02, 1), 9.5, 46, { push: 0.1, orb: 0.05 }); return s; });
  // 1.00 "todo ano" — the sign (insert)
  at(1.0, 'todoano', x => { const s = W_; sunAt(V(0, 0, 0)); dayAt(x, s, 'TODO ANO', '#e8283a', 0, 0, 0, 0); shot(x, V(0, 7.0, 0), V(0.12, 0.0, 1), 36, 44, { push: 0.25 }); return s; });
  // 1.90 "monstro gigante ataca" — the monster roars, low angle, walking
  at(1.9, 'monstro', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -50)); tput(x, M, 0, -70, 0); idle(M, T_); A.walkT(M, x.L, 0, 1.2, [0, -80], [0, -62], { stride: 40 }); A.roar(M, seg(x.L, 0.15, 0.8), T_); shake(x, 0.12 * A.stomp(M));
    const hz = bp(M, 'head'); shot(x, V(0, 30, hz.z), V(0.1, -0.35, 1), 62, 55, { push: 0.1, tilt: 8 }); return s; });
  // 3.44 "uma criança é sorteada" — the raffle drum
  at(3.44, 'sorteio', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); const rf = P.raffle; s.add(rf); rf.position.set(0, 0, 0); rf.userData.drum.rotation.x = T_ * 4.5; rf.userData.knob.position.y = 3.2 + 0.5 * Math.sin(T_ * 4.5); rf.userData.knob.position.z = 0.5 * Math.cos(T_ * 4.5);
    wput(x, K[0], -5.6, 6.0, -0.2); wput(x, K[1], 5.6, 6.2, 0.2); wput(x, A1, 0.2, 9.0, 0); K[0].noFrame = K[1].noFrame = A1.noFrame = true; for (const [c, i] of [[K[0], 0], [K[1], 1], [A1, 2]]) { alive(c, T_, 1, i); c.setFace({ eyes: 'wide', mouth: 'smallo' }); pose15(c, 'handsHead', 0.0); }
    pose15(K[0], 'cheer', 0.8, T_); pose15(K[1], 'clap', 0.8, T_); confetti(x, s, V(0, 0, 0), seg(x.L, 0.9, 1.1));
    camPath(x, V(-3.0, 4.6, 21), V(0.5, 4.6, 15.5), V(0, 3.6, 0), V(0, 3.6, 0), 46); return s; });
  // 5.00 "pilotar o robô gigante" — robot reveal: tilt up from the feet
  at(5.0, 'robo', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); tput(x, R, 0, 0, 0); idle(R, T_); const c = eio(x.u); camAt(x, V(5, 2.4, 22).lerp(V(2, 3.0, 17), c), V(0, 4, 0).lerp(V(0, 36, 0), c), 54); return s; });
  // 6.45 "contra ele" — robot (back to us) facing the monster in the distance
  at(6.45, 'contra', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -20)); tput(x, R, 0, 12, Math.PI); idle(R, T_); tput(x, M, 0, -95, 0); idle(M, T_); A.roar(M, seg(x.L, 0.1, 0.5), T_); const c = eio(x.u); camAt(x, V(2, 40, 60).lerp(V(0, 36, 50), c), V(0, 28, -40), 52); return s; });
  // 7.30 "Este ano," — HIM, worried, the ticket
  at(7.3, 'esteano', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); wput(x, N, 0, 6, Math.PI); N.setFace({ eyes: 'normal', mouth: 'wavy', sweat: 1 }); alive(N, T_); pose15(N, 'holdFront', 1, T_); const cx = 1.0 * Math.sin(x.L * 0.9);
    shot(x, headP(N, -0.6), V(0.12, 0.06, -1).normalize(), 6.5, 40, { push: 0.15, orb: 0.07 }); return s; });
  // 8.07 "sortearam eu," — HIM points at himself, shocked
  at(8.07, 'sorteado', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); wput(x, N, 0, 6, Math.PI + 0.2); alive(N, T_); pose15(N, 'chest', seg(x.L, 0.1, 0.4), T_); N.setFace(x.L < 0.2 ? { eyes: 'wide', mouth: 'o' } : { eyes: 'shock', mouth: 'o', sweat: 1 }); startle(N, x.L, 0.1, 1.0); ex(x, s, N, 0.25);
    MAY.noFrame = true; wput(x, MAY, 6.5, 10, Math.PI + 0.9); alive(MAY, T_, 1, 3); MAY.setFace({ eyes: 'happy', mouth: 'grin' }); pose15(MAY, 'cheer', 0.7, T_); flash(x, 0.1, 0.22, 0.2);
    shot(x, headP(N, -0.9), V(-0.15, 0.04, -1).normalize(), 8.5, 42, { push: 0.2, punch: 0.1 }); return s; });
  // 8.90 "e eu nunca ganhei" — HIM on the sofa
  at(8.9, 'sofa', x => { const s = TVs; const T_ = x.t; TU.tv('game', T_); put(x, s, N, 0, 5.6, Math.PI); sit15(N, 1.35); N.allowObst = new Set(['sofá', 'sofa', 'almofada', 'tapete']); alive(N, T_, 0.8); padHold(x, N, 0.5, V(0, 0.55, 1.0)); N.setFace({ eyes: 'squeeze', mouth: 'grimace', sweat: 1 }); N.torso.rotation.z += 0.05 * Math.sin(T_ * 9);
    camPath(x, V(-3, 4.4, -3.5), V(-1.5, 4.0, -4.6), V(0, 3.2, 6), V(0, 3.0, 6), 52); return s; });
  // 10.05 "nem no videogame" — the screen: GAME OVER (HIM's back in front)
  at(10.05, 'gameover', x => { const s = TVs; const T_ = x.t; TU.tv('over', T_); put(x, s, N, 0, 5.6, Math.PI); sit15(N, 1.35); N.allowObst = new Set(['sofá', 'sofa', 'almofada', 'tapete']); alive(N, T_, 0.6); padHold(x, N, 0.5, V(0, 0.55, 1.0)); N.noFrame = true; N.torso.rotation.x += 0.16; N.head.rotation.x += 0.2; N.setFace({ eyes: 'sad', mouth: 'frown' });
    camPath(x, V(3.2, 3.6, 9.5), V(1.4, 3.4, 4.5), V(0, 3.9, -9), V(0, 3.9, -9), 46); return s; });
  // 11.27 "Aqui," — the town, banner over the avenue (establishing)
  at(11.27, 'aqui', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 10)); const b = P.banner; s.add(b); b.position.set(0, 0, 0);
    [[A1, -8, 8, 0.4], [A2, 9, 14, -0.4], [K[2], -4, 18, 0.2], [K[3], 5, 22, -0.3], [BAK, -12, 26, 0.3]].forEach(([c, px, pz, ry], i) => { wput(x, c, px, pz, ry + Math.PI); walkPath(c, x.L, -0.3, x.d + 1, [px, pz], [px * 0.7, pz - 6]); alive(c, T_, 1, i); c.setFace({ eyes: 'happy', mouth: 'smile' }); c.noFrame = true; });
    const k = eio(x.u); camAt(x, V(24, 60, 90).lerp(V(14, 36, 70), k), V(0, 14, 0), 48); return s; });
  // 11.74 "a Semana do Monstro é quase um feriado" — banner close, people cheering, confetti
  at(11.74, 'semana', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 8)); const b = P.banner; s.add(b); b.position.set(0, 0, 0); confetti(x, s, V(0, 0, 4), 1, 12, 20);
    [[K[0], -4, 7, 0.3], [K[1], 4, 8, -0.3], [A1, -9, 12, 0.5], [A2, 8, 13, -0.5]].forEach(([c, px, pz, ry], i) => { wput(x, c, px, pz, ry + Math.PI); alive(c, T_, 1, i); c.setFace({ eyes: 'happy', mouth: 'grin' }); pose15(c, i % 2 ? 'cheer' : 'clap', seg(x.L, 0.2 + i * 0.1, 0.6 + i * 0.1), T_); c.noFrame = true; });
    camPath(x, V(2, 5.5, 40), V(0, 9, 30), V(0, 12, 0), V(0, 18, 0), 56); return s; });
  // 14.07 "A padaria vende pão em formato de monstro" — the baker holds up a monster bread
  at(14.07, 'padaria', x => { const s = W_; const T_ = x.t; sunAt(V(-24, 0, 36)); wput(x, BAK, -20.5, 32.5, Math.PI / 2 + 0.1); alive(BAK, T_); BAK.setFace({ eyes: 'happy', mouth: 'grin' }); pose15(BAK, 'cheer', seg(x.L, 0.1, 0.5), T_); const hp = hand(BAK, 'R'); const b = P.bread1; s.add(b); b.position.copy(hp).add(V(0, 0.6, 0)); b.scale.setScalar(1.1); b.rotation.y = Math.PI / 2;
    camPath(x, V(-4, 5.4, 38), V(-8, 5.2, 36), V(-24, 4.6, 33.5), V(-24, 5.0, 33.5), 46); return s; });
  // 15.20 "em formato de monstro" — bread table close
  at(15.2, 'paes', x => { const s = W_; const T_ = x.t; sunAt(V(-24, 0, 38)); [[P.bread1, 36.6], [P.bread2, 37.6], [P.bread3, 38.6]].forEach(([b, z], i) => { s.add(b); b.position.set(-23.8, 2.5, z); b.rotation.y = Math.PI / 2 + 0.2 * Math.sin(T_ * 2 + i); b.scale.setScalar(1.0); });
    camPath(x, V(-14, 5.2, 41.0), V(-16, 4.6, 40.0), V(-23.8, 4.0, 37.6), V(-23.8, 3.8, 37.6), 46); return s; });
  // 16.52 "a escola fecha" — kids run out, the gate closes, FECHADO
  at(16.52, 'escola', x => { const s = W_; const T_ = x.t; sunAt(V(40, 0, 66)); WU.gate.set(eo(seg(x.L, 0.2, 1.5))); [[K[4], 0], [K[5], 1], [K[6], 2]].forEach(([c, i]) => { wput(x, c, 0, 0, -Math.PI / 2); walkPath(c, x.L, -0.2, 1.8, [42, 60 + i * 5.5], [26, 64 + i * 6], { run: 1 }); alive(c, T_, 1, i); c.setFace({ eyes: 'happy', mouth: 'grin' }); c.noFrame = true; });
    camPath(x, V(24, 5.4, 78), V(30, 5.4, 74), V(47, 3.4, 66), V(47, 3.6, 66), 50); return s; });
  // 17.62 "todo mundo assiste do alto do morro" — the hill with the crowd
  at(17.62, 'morro', x => { const s = W_; sunAt(V(120, 0, 50)); WU.crowdHill.update(x.t, 'cheer', 0.5); const k = eio(x.u); camAt(x, V(60, 10, 28).lerp(V(84, 13, 38), k), V(150, 38, 50), 56); return s; });
  // 19.52 "comendo pipoca" — kids on the hilltop eating popcorn
  at(19.52, 'pipoca', x => { const s = W_; const T_ = x.t; const h = WU.hillTop; sunAt(h); WU.crowdHill.update(x.t, 'sit', 0.2);
    [[K[0], -3.4, 0.4, P.pop1], [K[1], 0, -0.2, P.pop2], [K[2], 3.4, 0.3, P.pop3]].forEach(([c, dx, dz, pop], i) => { wput(x, c, h.x + dx, h.z + dz, -dx * 0.05, 39.4); alive(c, T_, 1, i); const hp = hand(c, 'L'); const mouth = mouthP(c); const k = 0.5 + 0.5 * Math.sin(T_ * 4.5 + i * 2); reach(c, c.armL, hp.clone().lerp(mouth, 0.0), 0); const tg = V(-0.1, 1.5, 0.6); reach(c, c.armR, c.torso.localToWorld(V(-0.35, 1.2 + 0.9 * k, 0.75)), 1); pop.removeFromParent(); s.add(pop); pop.position.copy(c.torso.localToWorld(V(0.4, 0.9, 0.9))); pop.scale.setScalar(1.0); c.setFace({ eyes: 'happy', mouth: k > 0.6 ? 'laugh' : 'smile' }); c.noTitan = true; c.noFrame = true; });
    sparks(x, s, V(h.x, h.y + 1, h.z), { r: 5, size: 0.35, col: '#fff0b0', up: 3, speed: 0.6 });
    camPath(x, V(h.x - 1.0, h.y + 5.2, h.z + 12.5), V(h.x + 1.0, h.y + 5.0, h.z + 9.8), V(h.x, h.y + 4.6, h.z), V(h.x, h.y + 4.6, h.z), 46); return s; });
  // 21.16 "O robô é controlado por um controle de videogame" — HIM in the cockpit with the big gamepad
  at(21.16, 'controle', x => { const T_ = x.t; sunAt(V(0, 0, 0)); tput(x, R, 0, 0, 0); idle(R, T_); const cb = cabin(x, N, false); alive(N, T_, 0.8); const pd = padHold(x, N, 1); N.setFace({ eyes: 'normal', mouth: 'smile' }); P.pad.press('b', 0.5 + 0.5 * Math.sin(T_ * 6)); lookTo(N, pd.position, 0.6);
    cabCam(x, cb, V(1.3, 0.6, 3.6).lerp(V(0.8, 0.5, 3.0), eio(x.u)), V(0, 0.2, -0.9), 54); return W_; });
  // 22.60 "um controle de videogame" — the pad up close
  at(22.6, 'pad', x => { const T_ = x.t; sunAt(V(0, 0, 0)); tput(x, R, 0, 0, 0); idle(R, T_); const cb = cabin(x, N, false); alive(N, T_, 0.8); const pd = padHold(x, N, 1); for (const b of ['a', 'b', 'x', 'y']) P.pad.press(b, Math.max(0, Math.sin(T_ * 7 + b.charCodeAt(0))));
    N.noFrame = true; cabCam(x, cb, V(0.2, 0.2, 2.6).lerp(V(0.1, 0.0, 2.1), eio(x.u)), cb.worldToLocal(pd.position.clone()), 52); return W_; });
  // 24.0 "com o botão de pular quebrado" — the jump button hanging on a spring
  at(23.98, 'quebrado', x => { const T_ = x.t; sunAt(V(0, 0, 0)); tput(x, R, 0, 0, 0); idle(R, T_); const cb = cabin(x, N, false); alive(N, T_, 0.8); const pd = padHold(x, N, 1); P.pad.broken(springE(seg(x.L, 0.1, 0.6)) * (1 + 0.1 * Math.sin(T_ * 14) * (1 - seg(x.L, 0.6, 1.2)))); N.setFace({ eyes: 'wide', mouth: 'o' });
    N.noFrame = true; cabCam(x, cb, V(-0.4, 0.2, 2.5), cb.worldToLocal(pd.localToWorld(V(0.5, 0.15, 0.1))), 44); return W_; });
  // 25.05 hero hammers the dead button, nothing happens
  at(25.0, 'martela', x => { const T_ = x.t; sunAt(V(0, 0, 0)); tput(x, R, 0, 0, 0); idle(R, T_); const cb = cabin(x, N, false); alive(N, T_, 0.6); const pd = padHold(x, N, 1); P.pad.broken(1); N.setFace({ eyes: 'squeeze', mouth: 'grimace', sweat: 1 }); N.head.rotation.y += 0.12 * Math.sin(T_ * 30) * 0.2; N.torso.rotation.x += 0.1 + 0.06 * Math.sin(T_ * 18);
    cabCam(x, cb, V(1.0, 0.7, 3.6), V(0, 0.4, -0.9), 50); return W_; });
  // 25.66 "O piloto do ano passado tropeçou" — the robot walks east and trips
  at(25.66, 'tropecou', x => { const s = W_; const T_ = x.t; sunAt(V(20, 0, -67)); tput(x, R, 0, -67, Math.PI / 2); R.allowObst = 'all'; const wk = A.walkT(R, x.L, -0.3, 0.9, [-6, -67], [12, -67], { stride: 22, face: false }); R.root.rotation.y = Math.PI / 2; A.stumble(R, x.L, 0.7, 0.9); A.fall(R, seg(x.L, 1.15, 2.1), { dir: 1, angle: 1.55 }); R.root.rotation.y = Math.PI / 2;
    camAt(x, V(-14, 44, 12).lerp(V(-8, 42, 6), eio(x.u)), V(14, 22, -67), 50); return s; });
  // 27.56 "derrubou a torre da igreja" — the tower topples
  at(27.56, 'torre', x => { x.noBg = true; const s = W_; const T_ = x.t; sunAt(V(64, 0, -67)); WU.towerFall(eo(seg(x.L, 0.15, 1.5))); dust(x, s, V(64, 2, -67), seg(x.L, 0.3, 1.9), 9); R.allowObst = 'all'; tput(x, R, 20, -67, Math.PI / 2); A.fall(R, 1, { dir: 1, angle: 1.55 }); R.root.rotation.y = Math.PI / 2; R.root.position.set(20, 0, -67); R.live = false;
    camPath(x, V(40, 40, 14), V(46, 36, 8), V(64, 28, -67), V(66, 24, -67), 52); shake(x, 0.12 * Math.sin(x.L * 3)); return s; });
  // 29.18 "O de dois anos atrás apertou o botão errado" — a kid pilot jabs the wrong button
  at(29.18, 'errado', x => { const T_ = x.t; sunAt(V(0, 0, 0)); tput(x, R, 0, 0, 0); idle(R, T_); const kid = K[2]; const cb = cabin(x, kid, false); alive(kid, T_, 0.8); const pd = padHold(x, kid, 1, V(0, 0.9, 1.1)); const k = eo(seg(x.L, 1.1, 1.3)); P.pad.press('b', k); kid.setFace(x.L < 1.1 ? { eyes: 'squeeze', mouth: 'smile' } : { eyes: 'shock', mouth: 'o', sweat: 1 }); startle(kid, x.L, 1.2, 0.5);
    cabCam(x, cb, V(1.0, 0.7, 3.4), V(0, 0.3, -0.9), 50); return W_; });
  // 31.86 "e o robô dançou a luta inteira" — robot dancing in front of the confused monster
  at(31.86, 'danca', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); tput(x, R, 0, 8, 0); idle(R, T_); A.dance(R, T_, 1); tput(x, M, 0, -48, 0); idle(M, T_); M.B.head.rotation.z += 0.18; M.B.head.rotation.y += 0.2 * Math.sin(T_ * 1.5); qq(x, s, N, 99);
    const k = eio(x.u); camAt(x, V(0, 4, 50).lerp(V(5, 6, 44), k), V(0, 22, 8), 54); return s; });
  at(33.1, 'danca2', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0)); tput(x, R, 0, 8, 0); idle(R, T_); A.dance(R, T_ + 0.4, 1); dust(x, s, V(0, 0, 8), (T_ * 2) % 1, 6, 0.5);
    camPath(x, V(-26, 3, 38), V(-20, 6, 30), V(0, 18, 8), V(0, 22, 8), 56); return s; });
