  // ======================= SHOTS 75 – 135 s =======================
  const flashB = () => { grade.sepia.value = 0.6; grade.vig.value = 0.6; grade.sat.value = 1.2; tint(1.03, 0.97, 0.9); };
  const CX = 14, CZ = -21;                              // glass case position in the trophy room
  const ballPos = V(CX, 5.3, CZ);
  const arc = (a, b, h, k) => a.clone().lerp(b, k).add(V(0, h * 4 * k * (1 - k), 0));
  // 75.16 "Eu lembrei" — HIM thinking in the cockpit
  at(75.16, 'lembrei', x => { const T_ = x.t; sunAt(V(0, 0, 0), 0.4); tput(x, R, 0, 0, 0); idle(R, T_); const cb = cabin(x, N, false); alive(N, T_, 0.8); N.setFace({ eyes: 'normal', mouth: 'flat', browUp: 1 }); padHold(x, N, 1); N.head.rotation.x += -0.2; N.head.rotation.z += 0.12; bubble(x, W_, FX.dots, headP(N, 1.5), 0.3, 2.6);
    cabCam(x, cb, V(1.0, 0.8, 3.2).lerp(V(0.6, 0.9, 2.7), eio(x.u)), V(0, 0.7, -0.9), 46); return W_; });
  // 75.76 "da sala de troféus do prefeito" — the trophy room, wide
  at(75.76, 'sala', x => { const s = SA; const T_ = x.t; const k = eio(x.u); camAt(x, V(12, 6.5, 27).lerp(V(8, 6.2, 20), k), V(-6, 5.5, -10), 58); return s; });
  // 77.60 "Lá no fundo," — dolly toward the back of the room
  at(77.6, 'fundo', x => { const s = SA; const k = eio(x.u); camAt(x, V(-6, 4.2, 12).lerp(V(-2, 4.6, -4), k), V(CX, 6, CZ), 54); return s; });
  // 78.47 "numa caixa de vidro" — the glass case
  at(78.47, 'vidro', x => { const s = SA; const k = eio(x.u); const b = P.ballOld; s.add(b); b.position.copy(ballPos); b.scale.setScalar(3.2); b.rotation.y = x.t * 0.3; camAt(x, V(4, 7, -3).lerp(V(8, 7, -6), k), V(CX, 6, CZ), 50); return s; });
  // 79.61 "uma bola de futebol do tamanho de um carro" — a real car beside it
  at(79.61, 'carro', x => { const s = SA; const T_ = x.t; const b = P.ballOld; s.add(b); b.position.copy(ballPos); b.scale.setScalar(3.2); const c = P.car; s.add(c); c.position.set(CX - 12, 0, CZ + 13); c.rotation.y = -0.5; wput2(x, s, N, CX - 8, CZ + 16, Math.PI + 0.7); alive(N, T_); N.setFace({ eyes: 'wide', mouth: 'smile' }); N.noFrame = true;
    const k = eio(x.u); camAt(x, V(-8, 3.6, CZ + 26).lerp(V(-4, 4.2, CZ + 24), k), V(CX - 2, 4.4, CZ + 4), 52); return s; });
  // 82.06 "velha e remendada," — the patched ball up close
  at(82.06, 'remendada', x => { const s = SA; const b = P.ballOld; s.add(b); b.position.copy(ballPos); b.scale.setScalar(3.2); b.rotation.y = 0.6 + x.t * 0.25; const k = eio(x.u); camAt(x, V(CX - 11, 5.6, CZ + 10).lerp(V(CX - 8, 5.6, CZ + 8), k), V(CX, 5.2, CZ), 40); return s; });
  // 83.80 "com uma plaquinha," — the plaque
  at(83.8, 'plaquinha', x => { const s = SA; const b = P.ballOld; s.add(b); b.position.copy(ballPos); b.scale.setScalar(3.2); const k = eio(x.u); camAt(x, V(CX + 1.5, 3.0, CZ + 13).lerp(V(CX + 0.5, 2.4, CZ + 9.5), k), V(CX, 1.1, CZ + 5.6), 40); return s; });
  // 84.75 "1976." — the gold number slams in
  at(84.75, 'n1976', x => { const s = SA; const T_ = x.t; const b = P.ballOld; s.add(b); b.position.copy(ballPos); b.scale.setScalar(3.2); goldN(x, s, P.n1976, V(CX, 4.8, CZ + 8), 0.05, 2.2); flash(x, 0.05, 0.18, 0.2); camAt(x, V(CX, 4.4, CZ + 21).lerp(V(CX, 4.6, CZ + 17), eio(x.u)), V(CX, 4.6, CZ + 6), 44); return s; });
  const wput2 = (x, s, c, px, pz, ry = 0, y = 0) => put(x, s, c, px, pz, ry, y);
  // 86.80 "Corri com o robô até a prefeitura" — the robot runs down the avenue
  const HL0 = WD.hall;
  at(86.8, 'corri', x => { x.noBg = true; const s = W_; const T_ = x.t; sunAt(V(0, 0, -50)); tput(x, R, 0, -110, 0); R.allowObst = 'all'; A.walkT(R, x.L, -0.1, x.d + 0.3, [0, -130], [0, -66], { stride: 38, swing: 0.9, lean: 0.25, knee: 1.3, ramp: 0.3 }); shake(x, 0.12 * A.stomp(R)); const z = R.root.position.z; camAt(x, V(8, 22, z + 74), V(0, 22, z - 10), 56); return s; });
  // 88.64 "e perguntei para o prefeito" — the mayor on the balcony, tiny; the robot's head leans over
  at(88.64, 'pergunta', x => { const s = W_; const T_ = x.t; sunAt(V(-48, 0, -40)); tput(x, R, -30, -40, -Math.PI / 2); R.allowObst = 'all'; idle(R, T_); R.B.torso.rotation.x += 0.35 * eo(seg(x.L, 0.2, 1.0)); R.B.head.rotation.x += 0.35 * eo(seg(x.L, 0.2, 1.0));
    wput(x, MAY, -58.2, -40, Math.PI / 2, 8.45); MAY.allowObst = new Set(['sacada', 'prefeitura']); alive(MAY, T_); MAY.setFace({ eyes: 'normal', mouth: 'smallo' }); MAY.head.rotation.x += -0.45; MAY.noTitan = true; MAY.noFrame = true; camAt(x, V(-6, 26, -8).lerp(V(-10, 26, -14), eio(x.u)), V(-44, 24, -40), 60); return s; });
  // 89.87 "de onde vinha aquela bola" — the mayor looks up, "?"
  at(89.87, 'deonde', x => { const s = W_; const T_ = x.t; sunAt(V(-48, 0, -40)); tput(x, R, -30, -40, -Math.PI / 2); R.allowObst = 'all'; idle(R, T_); R.B.torso.rotation.x += 0.35; R.B.head.rotation.x += 0.35;
    wput(x, MAY, -58.2, -40, Math.PI / 2, 8.45); MAY.allowObst = new Set(['sacada', 'prefeitura']); alive(MAY, T_); MAY.setFace({ eyes: 'wide', mouth: 'smallo', browUp: 1 }); MAY.head.rotation.x += -0.3; MAY.noTitan = true; qq(x, s, MAY, 0.4, 1.8);
    faceShot(x, MAY, 11, 0.45, 0.02, 42, { push: 0.12 }); return s; });
  // 91.42 "Ele ficou vermelho e contou." — blushing mayor
  at(91.42, 'vermelho', x => { const s = W_; const T_ = x.t; sunAt(V(-48, 0, -40)); wput(x, MAY, -58.2, -40, Math.PI / 2, 8.45); MAY.allowObst = new Set(['sacada', 'prefeitura']); alive(MAY, T_); MAY.setFace({ eyes: 'squeeze', mouth: 'wavy', blush: 1, sweat: 1 }); pose15(MAY, 'think', 1, T_); MAY.head.rotation.x += 0.2; MAY.head.rotation.z += 0.12 * Math.sin(T_ * 3); MAY.noTitan = true;
    faceShot(x, MAY, 8.0, 0.35, 0.04, 42, { push: 0.18, orb: 0.05 }); return s; });
  // 93.55 "Há 50 anos," — flashback title: 1976
  at(93.55, 'hacinq', x => { const s = W_; sunAt(V(0, 0, 0), 0.2); flashB(); dayAt(x, s, '1976', '#7a5a3a', 0, 0, 0.0, 0); camPath(x, V(0, 6.6, 36), V(0, 7.2, 28), V(0, 7.2, 0), V(0, 7.2, 0), 44); return s; });
  // 94.81 "o monstro era um filhote" — the cub wades out of the sea
  at(94.81, 'filhote', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -312), 0.2); flashB(); tput(x, BB, 0, -332, 0, -2); A.relax(BB); A.walkT(BB, x.L, 0, 1.8, [0, -332], [0, -310], { stride: 9, face: false, amp: 1 }); BB.root.position.y = 0; BB.root.rotation.y = 0; EYES.baby.set(0.5, 0.7); splash(x, s, V(0, 0.4, -326), seg(x.L, 0, 1.7), 8);
    const h = bp(BB, 'head', V(0, 2, 2)); camAt(x, V(5, 6, -296).lerp(V(3, 5.5, -300), eio(x.u)), V(0, 5.5, -318), 44); return s; });
  // 96.17 "que saía do mar para jogar bola" — the cub comes up the beach with the kids waiting
  at(96.17, 'praia', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -300), 0.2); flashB(); tput(x, BB, 0, -320, 0); A.relax(BB); A.walkT(BB, x.L, -0.2, x.d + 0.4, [0, -322], [0, -296], { stride: 9, face: false }); BB.root.rotation.y = 0; EYES.baby.set(0.5, 0.7);
    [[K[0], -9, -282], [K[1], 9, -284], [K[2], -4, -274]].forEach(([c, px, pz], i) => { wput(x, c, px, pz, Math.PI + px * 0.03); c.noTitan = true; c.noFrame = true; alive(c, T_, 1, i); c.setFace({ eyes: 'happy', mouth: 'grin' }); pose15(c, i % 2 ? 'cheer' : 'clap', seg(x.L, 0.2, 0.6), T_); });
    camAt(x, V(0, 6.5, -260).lerp(V(0, 7, -266), eio(x.u)), V(0, 7, -300), 50); return s; });
  // 96.92 "jogar bola com as crianças no estádio" — the cub and the kids play with a ball
  const playKids = (x, s, T_, kk) => { [[K[0], -14, 12], [K[1], 14, 14], [K[2], -8, -14], [K[3], 10, -13], [K[4], -22, -2], [K[5], 23, 0]].forEach(([c, dx, dz], i) => { wput(x, c, SD.x + dx, SD.z + dz, Math.atan2(-dx, -dz)); c.noTitan = true; alive(c, T_, 1, i); c.setFace({ eyes: 'happy', mouth: 'laugh' }); pose15(c, 'cheer', 0.5 + 0.5 * Math.sin(T_ * 3 + i), T_); c.noFrame = true; }); };
  at(96.92, 'jogar', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.1); flashB(); tput(x, BB, SD.x, SD.z, Math.PI / 2); A.relax(BB); const ph = (T_ * 0.8) % 1; BB.B.head.rotation.x += 0.25 * Math.sin(ph * 6.28); BB.root.position.y = 0.5 * Math.abs(Math.sin(T_ * 6)); EYES.baby.set(0.5, 0.7); playKids(x, s, T_);
    const bl = P.ballNew; s.add(bl); bl.scale.setScalar(0.9); bl.position.copy(arc(V(SD.x - 14, 0.9, SD.z + 12), V(SD.x + 14, 0.9, SD.z + 14), 7, (T_ * 0.7) % 1)); camAt(x, V(SD.x - 6, 4.5, SD.z + 28).lerp(V(SD.x - 2, 5, SD.z + 24), eio(x.u)), V(SD.x, 5, SD.z), 56); return s; });
  at(98.1, 'criancas', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.1); flashB(); tput(x, BB, SD.x, SD.z, Math.PI / 2); A.relax(BB); BB.root.position.y = 0.5 * Math.abs(Math.sin(T_ * 6)); EYES.baby.set(0.5, 0.7); playKids(x, s, T_); const bl = P.ballNew; s.add(bl); bl.scale.setScalar(0.9); bl.position.copy(arc(V(SD.x + 14, 0.9, SD.z + 14), V(SD.x - 12, 0.9, SD.z - 14), 8, (T_ * 0.8) % 1));
    camPath(x, V(SD.x - 40, 16, SD.z + 24), V(SD.x - 34, 18, SD.z + 20), V(SD.x, 3, SD.z), V(SD.x, 3, SD.z), 56); return s; });
  // 99.23 "Um dia," → 99.88 "o prefeito," — the little mayor, ball under the arm
  at(99.23, 'umdia', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.1); flashB(); wput(x, KM, SD.x - 6, SD.z + 14, Math.PI + 0.3); KM.noTitan = true; alive(KM, T_); KM.setFace({ eyes: 'happy', mouth: 'grin' }); const b = P.ballNew; s.add(b); b.scale.setScalar(0.9); b.position.copy(KM.root.position).add(V(-1.0, 1.6, 1.2));
    camPath(x, V(SD.x - 2, 4.2, SD.z + 30), V(SD.x - 4, 4.6, SD.z + 24), V(SD.x - 6, 3.4, SD.z + 14), V(SD.x - 6, 3.6, SD.z + 14), 46); return s; });
  at(99.88, 'prefmenino', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.1); flashB(); wput(x, KM, SD.x - 6, SD.z + 14, Math.PI + 0.3); KM.noTitan = true; alive(KM, T_); KM.setFace({ eyes: 'happy', mouth: 'smile' }); pose15(KM, 'chest', seg(x.L, 0.1, 0.5), T_); faceShot(x, KM, 7.6, 0.2, 0.05, 40, { push: 0.15 }); return s; });
  // 101.59 "chutou a bola longe demais." — the kid kicks; the ball sails out of the stadium
  at(101.59, 'chutou', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.1); flashB(); wput(x, KM, SD.x - 6, SD.z + 14, Math.PI); KM.noTitan = true; KM.noFrame = true; alive(KM, T_, 0.5); const kk = seg(x.L, 0.3, 0.55); KM.legR.piv.rotation.x += (-0.5 * sm(seg(x.L, 0.1, 0.3)) + 1.6 * eo(kk) * (1 - sm(seg(x.L, 0.6, 1.0)))); KM.torso.rotation.x += -0.2 * eo(kk); KM.setFace({ eyes: 'happy', mouth: 'grin' });
    const b = P.ballNew; s.add(b); b.scale.setScalar(0.9); const fk = seg(x.L, 0.42, 2.0); b.position.copy(x.L < 0.42 ? KM.root.position.clone().add(V(0, 0.6, -1.4)) : arc(V(SD.x - 6, 0.7, SD.z + 12), V(SD.x - 6, 4, SD.z - 130), 60, fk)); b.rotation.x = fk * 14;
    camPath(x, V(SD.x + 4, 4, SD.z + 26), V(SD.x + 2, 6, SD.z + 24), V(SD.x - 6, 6, SD.z + 6), V(SD.x - 6, 26, SD.z - 40), 54); return s; });
  // 103.04 "Ficou com vergonha de devolver." — ashamed
  at(103.04, 'vergonha', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.1); flashB(); wput(x, KM, SD.x - 6, SD.z + 14, Math.PI + 0.2); KM.noTitan = true; alive(KM, T_, 1.2); KM.setFace({ eyes: 'squeeze', mouth: 'wavy', blush: 1, sweat: 1 }); pose15(KM, 'behind', 1, T_); KM.head.rotation.x += 0.28; KM.torso.rotation.x += 0.1; KM.legR.piv.rotation.x += -0.25 * Math.sin(T_ * 5) * 0.4;
    faceShot(x, KM, 7.4, -0.25, 0.0, 40, { push: 0.15, orb: 0.06 }); return s; });
  // 105.06 "Escondeu." — hides the ball behind his back, looks around, sneaks away
  at(105.06, 'escondeu', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0), 0.1); flashB(); wput(x, KM, 0, 0, Math.PI); walkPath(KM, x.L, 0.2, x.d + 0.3, [0, 4], [-6, -4]); KM.noTitan = true; alive(KM, T_); KM.setFace({ eyes: 'normal', mouth: 'smirk' }); pose15(KM, 'behind', 1, T_); KM.head.rotation.y += 0.6 * Math.sin(x.L * 7);
    const b = P.ballNew; s.add(b); b.scale.setScalar(0.9); b.position.copy(KM.torso.localToWorld(V(0, 0.4, -0.95))); camPath(x, V(2, 3.4, -14), V(-2, 3.8, -12), V(0, 3, 0), V(-2, 3, -3), 46); return s; });
  // 105.66 "E o filhote nunca mais achou." — the cub searches, "?"
  at(105.66, 'nuncaachou', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.25); flashB(); tput(x, BB, SD.x + 6, SD.z, Math.PI / 2 + 0.6 * Math.sin(T_ * 1.3)); A.relax(BB); A.sniff(BB, 0.6, T_); EYES.baby.set(0.3, 0.7); const h = bp(BB, 'head', V(0, 4, 0)); bubble(x, s, FX.q, h.clone().add(V(0, 4, 0)), 0.3, 4.5);
    camPath(x, V(SD.x - 6, 6, SD.z + 26), V(SD.x + 2, 6, SD.z + 22), h.clone().add(V(0, -2, 0)), h.clone().add(V(0, -2, 0)), 48); return s; });
  // 107.94 "Eu quebrei a caixa de vidro" — the robot's fist smashes the case from outside the open wall
  const RX = 30;
  const roomRobot = (x, s, T_) => { tput(x, R, RX, CZ, -Math.PI / 2, -17, s); R.allowObst = 'all'; idle(R, T_); R.live = true; };
  at(107.94, 'quebrei', x => { const s = SA; const T_ = x.t; roomRobot(x, s, T_); const b = P.ballOld; s.add(b); b.position.copy(ballPos); b.scale.setScalar(3.2); A.punchTo(R, 'R', x.L, 0.55, V(CX + 4.5, 7.5, CZ)); const hit = x.L > 0.55; SA.userData.glass.visible = !hit; P.shards.burst(V(CX + 4, 6.5, CZ), V(-1, 0.3, 0), seg(x.L, 0.55, 1.6)); s.add(P.shards); if (hit) flash(x, 0.55, 0.2, 0.2);
    camPath(x, V(-6, 9, CZ + 20), V(-2, 9, CZ + 16), V(CX + 6, 7, CZ), V(CX + 6, 7, CZ), 54); shake(x, 0.25 * Math.sin(Math.PI * seg(x.L, 0.55, 1.2))); return s; });
  // 109.72 "peguei a bola com a mão do robô" — the hand closes around the ball and lifts it
  at(109.72, 'peguei', x => { const s = SA; const T_ = x.t; roomRobot(x, s, T_); SA.userData.glass.visible = false; const k = sm(seg(x.L, 0.5, 1.3)); const tg = V(CX + 1.5, 5.3 + 6 * k, CZ + 0.0 + 0.0 * k); const sol = A.holdTo(R, 'R', tg); const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.copy(bp(R, 'handR', V(0, 0.2, 0))); b.position.lerp(V(CX, 5.3, CZ), 1 - sm(seg(x.L, 0.3, 0.7)));
    P.shards.burst(V(CX + 4, 6.5, CZ), V(-1, 0.3, 0), 1.0); s.add(P.shards); camPath(x, V(-4, 10, CZ + 22), V(0, 11, CZ + 18), V(CX + 4, 8, CZ), V(CX + 6, 10, CZ), 54); return s; });
  // 111.32 "e levei até o estádio" — the robot carries the ball down the avenue
  at(111.32, 'levei', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 150)); tput(x, R, 0, 90, 0); R.allowObst = 'all'; A.walkT(R, x.L, -0.1, x.d + 0.3, [0, 70], [0, 120], { stride: 24, swing: 0.55, face: false }); R.root.rotation.y = 0; const z = R.root.position.z; const hp = bp(R, 'handR'); A.holdTo(R, 'R', V(R.root.position.x - 6, 17, z + 7)); shake(x, 0.1 * A.stomp(R));
    const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.copy(bp(R, 'handR', V(0, 1.5, 3))); camAt(x, V(-12, 24, z - 56), V(0, 24, z + 20), 54); return s; });
  // ---- stadium sequence (ball + monster + robot are functions of absolute time) ----
  const RB = V(-30, 0, SD.z), MB = V(30, 0, SD.z);
  const ballT = t => { const g = 3.2, r0 = V(SD.x - 22.5, g, SD.z), m0 = V(SD.x + 21, g, SD.z); if (t < 114.3) return r0; if (t < 115.2) return arc(r0, m0, 14, seg(t, 114.3, 115.2)); if (t < 118.84) return m0.clone().add(V(0, 0.8 * Math.abs(Math.sin((t - 115.2) * 5)) * Math.exp(-(t - 115.2)), 0)); if (t < 119.9) return arc(m0, r0, 24, seg(t, 118.84, 119.9)); return r0.clone().add(V(0, Math.max(0, 1.2 * Math.abs(Math.sin((t - 119.9) * 4)) * Math.exp(-(t - 119.9) * 1.5)), 0)); };
  const stad = (x, s, o = {}) => { const t = x.t; const T_ = t; sunAt(V(SD.x, 0, SD.z), o.mood ?? 0); tput(x, R, SD.x - 30, SD.z, Math.PI / 2); R.allowObst = 'all'; idle(R, T_); A.kick(R, t, 114.2); const pl = seg(t, 112.8, 113.5); if (t < 114.3 && t > 112.8) { /* hand lowering handled by shot */ }
    tput(x, M, SD.x + 30, SD.z, -Math.PI / 2); A.relax(M); const up = sm(seg(t, 114.9, 116.1)); A.sniff(M, 1 - up, T_); A.lookUp(M, up * (t > 116.1 ? 0.5 : 1) * 0.6); if (t > 118.3) A.headbutt(M, t, 118.8); EYES.monster.set(t >= 116.9 ? Math.min(1, 0.2 + 1.2 * seg(t, 116.9, 117.8)) : 0, 1.3);
    const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.copy(ballT(t)); b.rotation.z = t * 3 * (t > 114.3 ? 1 : 0); };
  // 112.95 "Coloquei no gramado" — the hand lowers the ball onto the grass
  at(112.95, 'coloquei', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z)); tput(x, R, SD.x - 34, SD.z, Math.PI / 2); R.allowObst = 'all'; idle(R, T_); const k = eio(seg(x.L, 0.1, 1.0)); const tg = V(SD.x - 22.5, 3.2 + 12 * (1 - k), SD.z + 4); A.holdTo(R, 'R', tg); R.B.torso.rotation.x += 0.3 * k; R.B.head.rotation.x += 0.2 * k;
    tput(x, M, SD.x + 30, SD.z, -Math.PI / 2); A.relax(M); A.sniff(M, 1, T_); const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.copy(bp(R, 'handR', V(0, 0, 0))).lerp(V(SD.x - 22.5, 3.2, SD.z), seg(x.L, 0.8, 1.15)); b.position.y = Math.max(3.2, b.position.y);
    camAt(x, V(SD.x - 24, 6, SD.z + 28).lerp(V(SD.x - 22, 7, SD.z + 24), eio(x.u)), V(SD.x - 25, 6, SD.z), 50); return s; });
  // 114.20 "e chutei." — the kick
  at(114.2, 'chutei', x => { const s = W_; stad(x, s); const t = x.t; camPath(x, V(SD.x - 12, 3.0, SD.z + 24), V(SD.x - 8, 5, SD.z + 20), V(SD.x - 24, 4, SD.z), V(SD.x - 8, 8, SD.z), 56); shake(x, 0.15 * Math.sin(Math.PI * seg(x.L, 0.05, 0.4))); return s; });
  // 114.90 "O monstro levantou a cabeça." — the monster raises its head
  at(114.9, 'levantou', x => { const s = W_; stad(x, s); const h = bp(M, 'head', V(0, 6, 4)); camAt(x, V(SD.x + 10, 8, SD.z + 40).lerp(V(SD.x + 14, 14, SD.z + 38), eio(x.u)), h.clone().add(V(0, -6, 0)), 56); return s; });
  // 116.88 "Os olhos dele brilharam" — eyes light up
  at(116.88, 'brilharam', x => { const s = W_; stad(x, s); flash(x, 0.3, 0.12, 0.25); const e = eyeP(M), d = faceD(M); camAt(x, e.clone().addScaledVector(d, 18 - 4 * x.u).add(V(0, 0.5, 0)), e, 38); return s; });
  // 118.40 "e ele rebateu com o focinho" — the head-butt, the ball flies back
  at(118.4, 'rebateu', x => { const s = W_; stad(x, s); camPath(x, V(SD.x + 2, 9, SD.z + 28), V(SD.x - 2, 11, SD.z + 26), V(SD.x + 24, 12, SD.z), V(SD.x + 10, 12, SD.z), 56); shake(x, 0.2 * Math.sin(Math.PI * seg(x.L, 0.4, 0.8))); return s; });
  // 120.30 "A cidade inteira desceu do morro" — the whole town runs down the hill
  at(120.3, 'desceu', x => { const s = W_; const T_ = x.t; sunAt(V(80, 0, 120), 0.15); WU.crowdHill.update(T_, 'run', 1, { dx: -0.7, dz: 1, len: 130, sp: 26 }); const k = eio(x.u); camAt(x, V(60, 70, 14).lerp(V(66, 62, 22), k), V(120, 18, 90), 56); return s; });
  at(121.9, 'paraassistir', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 250), 0.15); WU.crowdStad.visible = true; WU.crowdStad.update(T_, 'cheer', 0.8); tput(x, R, SD.x - 30, SD.z, Math.PI / 2); idle(R, T_); R.allowObst = 'all'; tput(x, M, SD.x + 30, SD.z, -Math.PI / 2); A.relax(M); A.lookUp(M, 0.3); const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.copy(V(SD.x - 16, 3.2, SD.z));
    camAt(x, V(SD.x - 12, 5, SD.z - 28).lerp(V(SD.x - 8, 7, SD.z - 26), eio(x.u)), V(SD.x, 12, SD.z + 6), 56); return s; });
  // 123.10 "Um robô e um monstro jogando bola até o pôr do sol." — passing the ball back and forth at sunset
  const play = (x, s, mood = 0.8) => { const t = x.t; const P0 = 2.4, ph = ((t - 123.1) % P0 + P0) % P0; sunAt(V(SD.x, 0, SD.z), mood); tput(x, R, SD.x - 30, SD.z, Math.PI / 2); R.allowObst = 'all'; idle(R, t); A.kick(R, ph, 0.3); tput(x, M, SD.x + 30, SD.z, -Math.PI / 2); A.relax(M); A.breathe(M, t); A.headbutt(M, ph, 1.5); M.B.head.rotation.x += 0.1; EYES.monster.set(0.8, 1.3);
    const r0 = V(SD.x - 22.5, 3.2, SD.z), m0 = V(SD.x + 21, 3.2, SD.z); const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.copy(ph < 0.4 ? r0 : ph < 1.5 ? arc(r0, m0, 14, seg(ph, 0.4, 1.5)) : arc(m0, r0, 20, seg(ph, 1.62, 2.4))); b.rotation.z = t * 5; WU.crowdStad.visible = true; WU.crowdStad.update(t, 'cheer', 0.9); };
  at(123.1, 'jogando', x => { const s = W_; play(x, s); camAt(x, V(SD.x - 44, 16, SD.z + 18).lerp(V(SD.x - 40, 20, SD.z + 22), eio(x.u)), V(SD.x, 16, SD.z - 2), 58); return s; });
  at(124.2, 'jogando2', x => { const s = W_; play(x, s); camPath(x, V(SD.x - 6, 5, SD.z + 24), V(SD.x + 8, 7, SD.z + 24), V(SD.x - 8, 6, SD.z), V(SD.x + 8, 8, SD.z), 56); return s; });
  at(125.3, 'jogando3', x => { const s = W_; play(x, s, 1.0); const b = P.ballOld; camAt(x, V(SD.x + 40, 10, SD.z + 14).lerp(V(SD.x + 34, 14, SD.z + 10), eio(x.u)), V(SD.x - 4, 14, SD.z - 4), 58); return s; });
  // 126.21 "pôr do sol" — HIM in the cockpit laughing, orange light
  at(126.17, 'sol', x => { const T_ = x.t; sunAt(V(0, 0, 0), 1.0); tput(x, R, 0, 0, 0); idle(R, T_); const cb = cabin(x, N, false); alive(N, T_, 1); N.setFace({ eyes: 'happy', mouth: 'laugh' }); padHold(x, N, 1); N.head.rotation.x += -0.2; for (const b of ['a', 'b', 'x', 'y']) P.pad.press(b, Math.max(0, Math.sin(T_ * 6 + b.charCodeAt(0)))); grade.tint.value.set(1.08, 0.98, 0.9);
    cabCam(x, cb, V(1.0, 0.7, 3.2).lerp(V(0.6, 0.8, 2.7), eio(x.u)), V(0, 0.6, -0.9), 46); return W_; });
  // 126.87 "No fim," → 127.78 "pegou a bola com a boca" — the monster picks the ball up with its mouth
  at(126.87, 'nofim', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 1.0); WU.crowdStad.visible = true; WU.crowdStad.update(T_, 'cheer', 0.5); tput(x, M, SD.x + 6, SD.z, -Math.PI / 2); A.relax(M); A.breathe(M, T_); EYES.monster.set(0.6, 1.3); const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.set(SD.x - 12, 3.2, SD.z); tput(x, R, SD.x - 34, SD.z, Math.PI / 2); idle(R, T_); R.allowObst = 'all';
    camAt(x, V(SD.x - 14, 7, SD.z + 28).lerp(V(SD.x - 10, 9, SD.z + 26), eio(x.u)), V(SD.x - 4, 14, SD.z), 56); return s; });
  at(127.78, 'bocabola', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 1.0); tput(x, M, SD.x - 4, SD.z, -Math.PI / 2); A.relax(M); const k = eio(seg(x.L, 0.1, 1.1)); A.sniff(M, k * (1 - seg(x.L, 1.1, 1.6) * 0.8), T_ * 0.2); EYES.monster.set(0.5, 1.2); const hd = bp(M, 'head', V(0, -1, 6)); const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.copy(V(SD.x - 12, 3.2, SD.z).lerp(hd, seg(x.L, 0.9, 1.5))); b.position.y = Math.max(3.2, b.position.y);
    camPath(x, V(SD.x - 24, 6, SD.z + 26), V(SD.x - 20, 7, SD.z + 22), V(SD.x - 12, 8, SD.z), V(SD.x - 12, 8, SD.z), 52); return s; });
  // 129.15 "e voltou para o mar" — the monster wades back into the sea, ball in its mouth, sunset
  at(129.15, 'mar', x => { x.noBg = true; const s = W_; const T_ = x.t; sunAt(V(0, 0, -300), 1.0); tput(x, M, 0, -270, Math.PI); A.relax(M); A.walkT(M, x.L, -0.1, x.d + 0.2, [0, -280], [0, -318], { stride: 40, amp: 0.8 }); M.root.position.y = -Math.max(0, (Math.abs(M.root.position.z) - 305) * 1.0); A.sniff(M, 0.18, 0); const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.copy(bp(M, 'head', V(0, -1, 5))); b.position.z -= 5;
    const z = M.root.position.z; camAt(x, V(-14, 10, z + 60), V(0, 26, z - 6), 56); return s; });
  // 130.26 "Nesta cidade," — callback to the opening: HIM walking down the avenue, sunset, happy
  at(130.26, 'callback', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0), 1.0); wput(x, N, 0, 0, 0); walkPath(N, x.L, -0.6, 1.4, [0, -4], [0, 3]); alive(N, T_); N.setFace({ eyes: 'happy', mouth: 'smile' }); tput(x, M, 0, -300, 0, -50); const z = N.root.position.z; shot(x, V(0, 4.4, z), V(0.22, 0.02, 1), 9.5, 46, { push: 0.1, orb: 0.05 }); return s; });
  // 131.61 "todo ano," — the sign: TODO ANO
  at(131.61, 'todoano3', x => { const s = W_; sunAt(V(0, 0, 0), 1.0); dayAt(x, s, 'TODO ANO', '#e8283a', 0, 0, 0.0, 0); camPath(x, V(0, 6.5, 36), V(0, 7.2, 28), V(0, 7.2, 0), V(0, 7.2, 0), 44); return s; });
  // 132.33 "um monstro atacava." — the monster on the horizon, far, silhouette at sunset
  at(132.33, 'horizonte', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -100), 1.0); tput(x, M, 0, -125, 0); idle(M, T_); A.roar(M, 0.5, T_); wput(x, N, 5, 4, Math.PI - 0.4); N.noFrame = true; alive(N, T_); N.setFace({ eyes: 'happy', mouth: 'smile' }); pose15(N, 'hips', 1, T_); camAt(x, V(-2, 4, 18).lerp(V(-1, 5, 14), eio(x.u)), V(0, 22, -80), 52); return s; });
  // 133.52 "Ele só queria a bola de volta." — HIM at the beach, turns to us with a smile and waves
  at(133.52, 'final', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -280), 1.0); wput(x, N, 0, -270, Math.PI); alive(N, T_); const tr = eio(seg(x.L, 0.2, 0.9)); N.root.rotation.y = mix(Math.PI, 0, tr); N.setFace({ eyes: 'happy', mouth: 'grin' }); wave(N, x.L, 0.9, 1.9, T_);
    tput(x, M, 0, -340, 0, -52); const z = N.root.position.z; shot(x, V(0, 4.6, z), V(0.2, 0.03, 1), 10, 44, { push: 0.1, orb: -0.04 }); return s; });
