  // ======================= PART 3 (75.16 – 135.44) — remake: every shot = the spoken idea, camera always outside geometry =======================
  const flashB = () => flashback();
  const CX = 14, CZ = -21;                              // glass case position in the trophy room
  const ballPos = V(CX, 5.3, CZ);
  const arc = (a, b, h, k) => a.clone().lerp(b, k).add(V(0, h * 4 * k * (1 - k), 0));
  const caseBall = (s, ry = 0) => { const b = P.ballOld; s.add(b); b.position.copy(ballPos); b.scale.setScalar(3.2); b.rotation.set(0, ry, 0); return b; };
  const needP = (x, p, name) => need(x, () => p.clone(), name, { noOcc: true });
  const KB = 2.0;                                       // the 1976 ball (same ball, new) — big, the cub's ball
  const kidBall = (s, p, rz = 0) => { const b = P.ballNew; s.add(b); b.scale.setScalar(KB); b.position.copy(p); b.rotation.set(0, 0, rz); return b; };
  const mouthM = Tt => { Tt.root.updateMatrixWorld(true); return Tt.B.head.localToWorld(V(0, 0.55, 2.55)); };   // in front of the monster's mouth
  const needBB = (x) => need(x, () => eyeP(BB), 'olhos-filhote', { noOcc: true });
  // 75.16 "Eu lembrei" — HIM in the cockpit: eyes go wide, finger up (idea), "!" pops
  at(75.16, 'lembrei', x => { const T_ = x.t; sunAt(V(0, 0, 0), 0.4); tput(x, R, 0, 0, 0); idle(R, T_); const cb = cabin(x, N, false); alive(N, T_, 0.8); padHold(x, N, 1); const k = seg(x.L, 0.12, 0.3); N.setFace(k > 0.5 ? { eyes: 'wide', mouth: 'o', browUp: 1 } : { eyes: 'normal', mouth: 'flat' }); N.head.rotation.x += -0.12 * eo(k); ex(x, W_, N, 0.15, 1.5);
    cabCam(x, cb, V(0.9, 1.2, 4.6).lerp(V(0.6, 1.15, 3.9), eio(x.u)), V(0, 1.25, -0.9), 46); needH(x, N); return W_; });
  // 75.76 "da sala de troféus do prefeito" — the trophy room full of cups; the mayor himself stands proudly among them
  at(75.76, 'sala', x => { const s = SA; const T_ = x.t; caseBall(s); put(x, s, MAY, -3.2, 6, 0.35); alive(MAY, T_); MAY.setFace({ eyes: 'happy', mouth: 'grin' }); pose15(MAY, 'hips', gestW(x.L, 0.05, 9), T_); MAY.head.rotation.y += 0.15 * Math.sin(T_ * 1.6);
    camAt(x, V(3.5, 6.2, 27).lerp(V(2.2, 5.8, 21.5), eio(x.u)), V(-2.2, 5.4, 2), 56); needH(x, MAY); return s; });
  // 77.60 "Lá no fundo," — fast dolly down the carpet to the back of the room: the glass case, the ball inside
  at(77.6, 'fundo', x => { const s = SA; caseBall(s, 0.2 * x.L); const k = eio(x.u); camAt(x, V(-1, 5.2, 16).lerp(V(5, 5.8, -3), k), V(CX, 6, CZ), 52); needP(x, ballPos, 'bola'); return s; });
  // 78.47 "numa caixa de vidro" — the case close: glass edges catching the light
  at(78.47, 'vidro', x => { const s = SA; caseBall(s, 23.5 + x.L * 0.3); const k = eio(x.u); camAt(x, V(5, 7, -4).lerp(V(8, 7, -7), k), V(CX, 6.2, CZ), 50); needP(x, V(CX, 6.5, CZ + 5), 'vidro'); return s; });
  // 79.61 "tinha uma bola de futebol" — the ball through the front glass, turning slowly
  at(79.61, 'bola', x => { const s = SA; caseBall(s, 23.5 + x.L * 0.35); camAt(x, V(CX - 0.6, 6.0, CZ + 14.5).lerp(V(CX - 0.3, 5.8, CZ + 11.5), eio(x.u)), V(CX, 5.3, CZ), 44); needP(x, ballPos, 'bola'); return s; });
  // 80.75 "do tamanho de um carro," — size comparison on the avenue: the old ball next to a real car, same height
  at(80.75, 'tamcarro', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 20)); const c = P.car; s.add(c); c.position.set(-2.2, 0, 21); c.rotation.set(0, 0.35, 0); const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.set(5.2, 3.2, 17); b.rotation.set(0, 23.6, 0);
    camAt(x, V(1.8, 4.0, 52).lerp(V(1.6, 4.0, 46.5), eio(x.u)), V(1.4, 3.2, 19), 50); needP(x, V(-2.2, 2.6, 21), 'carro'); needP(x, V(5.2, 3.2, 17), 'bola'); return s; });
  // 82.06 "velha e remendada," — extreme close through the glass: the coloured patches with their stitches
  at(82.06, 'remendada', x => { const s = SA; caseBall(s, 23.55 + 0.28 * x.L); camAt(x, V(CX + 1.6, 6.8, CZ + 10.5).lerp(V(CX + 1.1, 6.3, CZ + 8.6), eio(x.u)), V(CX, 5.8, CZ), 40); needP(x, ballPos.clone().add(V(0, 0.5, 2.6)), 'remendos'); return s; });
  // 83.80 "com uma plaquinha," — tilt down to the brass plaque on the pedestal
  at(83.8, 'plaquinha', x => { const s = SA; caseBall(s, 23.8); const k = eio(x.u); camAt(x, V(CX + 1.5, 3.6, CZ + 16).lerp(V(CX + 0.6, 2.8, CZ + 12.5), k), V(CX, 2.1 - 0.8 * k, CZ + 5.6), 42); needP(x, V(CX, 0.85, CZ + 5.7), 'plaquinha'); return s; });
  // 84.75 "1976." — the gold number rises from the plaque, sparkling, ball above
  at(84.75, 'n1976', x => { const s = SA; caseBall(s, 23.8 + 0.2 * x.L); goldN(x, s, P.n1976, V(CX, 3.4, CZ + 8.2), 0.05, 0.75); flash(x, 0.05, 0.12, 0.2); camAt(x, V(CX, 4.6, CZ + 24).lerp(V(CX, 4.8, CZ + 21), eio(x.u)), V(CX, 4.4, CZ + 6), 44); needP(x, V(CX, 3.4, CZ + 8.2), '1976'); return s; });
  // 86.80 "Corri com o robô" — the robot sprints down the avenue toward us, dust at every step
  at(86.8, 'corri', x => { x.noBg = true; const s = W_; const T_ = x.t; sunAt(V(0, 0, -50)); tput(x, R, 0, -110, 0); R.allowObst = 'all'; A.walkT(R, x.L, -0.1, x.d + 0.3, [0, -130], [0, -78], { stride: 38, swing: 0.9, lean: 0.25, knee: 1.3, ramp: 0.3 }); shake(x, 0.12 * A.stomp(R)); const z = R.root.position.z; dust(x, s, V(0, 0.5, z), (T_ * 1.8) % 1, 6, 0.5);
    camAt(x, V(9, 20, z + 72), V(0, 22, z - 10), 56); needR(x); return s; });
  // 88.06 "até a prefeitura" — the robot arrives in front of the town hall (PREFEITURA sign), slowing down
  at(88.06, 'chegou', x => { const s = W_; const T_ = x.t; sunAt(V(-48, 0, -40)); tput(x, R, -14, -40, -Math.PI / 2); R.allowObst = 'all'; A.walkT(R, x.L, -0.6, 0.5, [-4, -40], [-26, -40], { stride: 30 }); shake(x, 0.06 * A.stomp(R));
    camAt(x, V(-4, 7, 36).lerp(V(-7, 7.5, 32), eio(x.u)), V(-36, 19, -40), 62); needR(x); return s; });
  // 88.60 "e perguntei para o prefeito" — over the robot's shoulder: the huge head leans down to the little mayor on his balcony
  at(88.6, 'pergunta', x => { const s = W_; const T_ = x.t; sunAt(V(-48, 0, -40)); tput(x, R, -30, -40, -Math.PI / 2); R.allowObst = 'all'; idle(R, T_); const lk = eo(seg(x.L, 0.05, 0.8)); R.B.torso.rotation.x += 0.35 * lk; R.B.head.rotation.x += 0.35 * lk;
    wput(x, MAY, -58.2, -40, Math.PI / 2, 8.45); MAY.allowObst = new Set(['sacada', 'prefeitura']); alive(MAY, T_); MAY.setFace({ eyes: 'wide', mouth: 'smallo' }); MAY.head.rotation.x += -0.45; MAY.noTitan = true;
    camAt(x, V(-44, 20, 34).lerp(V(-44, 21, 27), eio(x.u)), V(-43, 22, -40), 60); needH(x, MAY, { noOcc: true }); return s; });
  // 89.87 "de onde vinha aquela bola" — the mayor looks up at the robot, "?"
  at(89.87, 'deonde', x => { const s = W_; const T_ = x.t; sunAt(V(-48, 0, -40)); tput(x, R, -30, -40, -Math.PI / 2); R.allowObst = 'all'; idle(R, T_); R.B.torso.rotation.x += 0.35; R.B.head.rotation.x += 0.35;
    wput(x, MAY, -58.2, -40, Math.PI / 2, 8.45); MAY.allowObst = new Set(['sacada', 'prefeitura']); alive(MAY, T_); MAY.setFace({ eyes: 'wide', mouth: 'smallo', browUp: 1 }); MAY.head.rotation.x += -0.3; MAY.noTitan = true; pose15(MAY, 'shrug', gestW(x.L, 0.25, 9), T_); qq(x, s, MAY, 0.4, 1.8);
    faceShot(x, MAY, 11, 0.45, 0.02, 42, { push: 0.12 }); needH(x, MAY); return s; });
  // 91.42 "Ele ficou vermelho" — close: the mayor's face turns red, eyes squeezed, sweat
  at(91.42, 'vermelho', x => { const s = W_; const T_ = x.t; sunAt(V(-48, 0, -40)); wput(x, MAY, -58.2, -40, Math.PI / 2, 8.45); MAY.allowObst = new Set(['sacada', 'prefeitura']); alive(MAY, T_); const r = seg(x.L, 0.45, 0.75); MAY.setFace(r > 0.3 ? { eyes: 'squeeze', mouth: 'wavy', blush: 1, sweat: 1 } : { eyes: 'wide', mouth: 'flat', sweat: 1 }); MAY.head.rotation.x += 0.18 * eo(r); MAY.torso.rotation.x += 0.06 * eo(r); MAY.head.rotation.z += 0.05 * Math.sin(T_ * 7) * r; MAY.noTitan = true;
    faceShot(x, MAY, 7.0, 0.3, 0.04, 40, { push: 0.2, punch: 0.5, pk: 0.18 }); needH(x, MAY); return s; });
  // 92.64 "e contou." — he takes a breath and starts telling, hand on the chest, the light warming up
  at(92.64, 'contou', x => { const s = W_; const T_ = x.t; sunAt(V(-48, 0, -40), 0.25 * x.u); wput(x, MAY, -58.2, -40, Math.PI / 2, 8.45); MAY.allowObst = new Set(['sacada', 'prefeitura']); alive(MAY, T_); MAY.setFace({ eyes: 'sad', mouth: 'smile', blush: 0.6 }); talk(MAY, T_, 1); pose15(MAY, 'shrug', 0.55 * gestW(x.L, 0.05, 9), T_); MAY.head.rotation.z += 0.08; MAY.noTitan = true;
    faceShot(x, MAY, 8.5, -0.25, 0.05, 42, { push: 0.15, orb: 0.05 }); needH(x, MAY); return s; });
  // 93.55 "Há 50 anos," — (memory, warm) the street sign 1976 springs up on the old avenue
  at(93.55, 'hacinq', x => { const s = W_; sunAt(V(0, 0, 0), 0.2); flashB(); dayAt(x, s, '1976', '#7a5a3a', 0, 0, 0.0, 0); camPath(x, V(0, 6.6, 36), V(0, 7.2, 27), V(0, 7.2, 0), V(0, 7.2, 0), 44); needP(x, V(0, 7, 0), 'placa'); return s; });
  // 94.81 "o monstro era um filhote" — the cub wades out of the waves, small and cute, bouncy steps
  at(94.81, 'filhote', x => { x.noBg = true; const s = W_; const T_ = x.t; sunAt(V(0, 0, -312), 0.2); flashB(); tput(x, BB, 0, -334, 0); A.relax(BB); const w = A.walkT(BB, x.L, -0.2, 1.8, [0, -336], [0, -318], { stride: 9, amp: 1 }); BB.root.position.y = -2.2 * (1 - eo(seg(x.L, 0, 1.1))) + 0.25 * Math.abs(Math.sin(T_ * 7)); EYES.baby.set(0.45, 0.5);
    camAt(x, V(5, 4.2, -300).lerp(V(4, 4.6, -304), eio(x.u)), V(0, 6.5, -322), 46); needBB(x); return s; });
  // 96.17 "que saía do mar" — behind the cub: three kids on the beach jump and wave at it
  at(96.17, 'praia', x => { x.noBg = true; const s = W_; const T_ = x.t; sunAt(V(0, 0, -300), 0.2); flashB(); tput(x, BB, -2.5, -314, 0); A.relax(BB); A.walkT(BB, x.L, -0.4, x.d + 0.3, [-2.5, -316], [-2.5, -308], { stride: 9 }); EYES.baby.set(0.45, 0.5);
    [[K[0], 2, -294], [K[1], 7, -295], [K[2], 4.5, -290]].forEach(([c, px, pz], i) => { wput(x, c, px, pz, Math.PI - 0.15); c.noTitan = true; alive(c, T_, 1, i); c.setFace({ eyes: 'happy', mouth: 'grin' }); pose15(c, i === 1 ? 'cheer' : 'clap', gestW(x.L, 0.05 + 0.08 * i, 9), T_); c.hip.position.y += 0.25 * Math.abs(Math.sin(T_ * 7 + i)); c.noFrame = i === 2; });
    camAt(x, V(-8, 7.5, -322).lerp(V(-7, 7, -319), eio(x.u)), V(3.5, 3.5, -293), 50); needH(x, K[0]); needH(x, K[1]); return s; });
  // 96.92 "para jogar bola" — in the stadium: the cub kicks the big ball to a kid, who stops it with his chest
  const pass = (t, t0, a, b, h) => arc(a, b, h, seg(t, t0, t0 + 0.75));
  at(96.92, 'jogar', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.1); flashB(); tput(x, BB, SD.x - 4.5, SD.z, Math.PI / 2); A.relax(BB); A.kick(BB, x.L, 0.25); EYES.baby.set(0.45, 0.5);
    wput(x, K[0], SD.x + 5, SD.z + 1, -Math.PI / 2 - 0.35); K[0].noTitan = true; alive(K[0], T_); K[0].setFace({ eyes: 'happy', mouth: 'laugh' }); pose15(K[0], 'cheer', gestW(x.L, 0.85, 9), T_);
    const b0 = V(SD.x - 1.6, KB, SD.z + 0.6), b1 = V(SD.x + 2.9, KB, SD.z + 0.9); const bp_ = x.L < 0.3 ? b0 : pass(x.L, 0.3, b0, b1, 4); kidBall(s, bp_, -x.L * 8 * (x.L > 0.3 ? 1 : 0));
    camAt(x, V(SD.x - 0.5, 5, SD.z + 23).lerp(V(SD.x + 0.5, 5.2, SD.z + 21), eio(x.u)), V(SD.x + 0.3, 5, SD.z), 64); needBB(x); needH(x, K[0]); return s; });
  // 98.06 "com as crianças no estádio" — crane over the pitch: the cub in the middle, kids running around it, ball flying
  const ring = [[K[0], -8, 7], [K[1], 8, 8], [K[2], -9, -5], [K[3], 9, -6], [K[4], 0, 10], [K[5], 1, -9]];
  at(98.06, 'criancas', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.1); flashB(); tput(x, BB, SD.x, SD.z, 0.6 * Math.sin(T_ * 2)); A.relax(BB); BB.root.position.y = 0.4 * Math.abs(Math.sin(T_ * 5)); A.lookUp(BB, 0.3); EYES.baby.set(0.45, 0.5);
    ring.forEach(([c, dx, dz], i) => { const a = T_ * 0.6 + i; wput(x, c, SD.x + dx + 0.8 * Math.sin(a), SD.z + dz + 0.8 * Math.cos(a), Math.atan2(-dx, -dz)); c.noTitan = true; c.noFrame = true; alive(c, T_, 1, i); c.setFace({ eyes: 'happy', mouth: 'laugh' }); pose15(c, i % 2 ? 'cheer' : 'clap', 0.6 + 0.4 * Math.sin(T_ * 4 + i), T_); c.hip.position.y += 0.3 * Math.abs(Math.sin(T_ * 6 + i)); });
    kidBall(s, arc(V(SD.x - 7, KB, SD.z + 3), V(SD.x + 7, KB, SD.z + 4), 9, (x.L * 0.8) % 1), x.L * 6);
    camAt(x, V(SD.x - 15, 17, SD.z + 21).lerp(V(SD.x - 11, 13, SD.z + 18), eio(x.u)), V(SD.x, 3.5, SD.z), 56); needBB(x); return s; });
  // 99.23 "Um dia," — a boy in an orange shirt with the ball at his feet, hand on top of it (the future mayor)
  at(99.23, 'umdia', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.1); flashB(); wput(x, KM, SD.x - 6, SD.z + 9, 0.25); KM.noTitan = true; alive(KM, T_); KM.setFace({ eyes: 'happy', mouth: 'grin' }); const bp0 = KM.root.position.clone().add(V(2.35, KB, 0.3)); kidBall(s, bp0);
    KM.root.updateMatrixWorld(true); reach(KM, KM.armL, bp0.clone().add(V(-KB * 0.98, 0.25, 0)), 1);
    camAt(x, V(SD.x - 3.6, 3.8, SD.z + 20).lerp(V(SD.x - 3.9, 3.7, SD.z + 17.5), eio(x.u)), V(SD.x - 4.8, 3.0, SD.z + 9), 46); needH(x, KM); return s; });
  // 99.88 "o prefeito, ainda menino," — close on the boy: same glasses-free face, proud hand on the chest
  at(99.88, 'prefmenino', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.1); flashB(); wput(x, KM, SD.x - 6, SD.z + 9, 0.25); KM.noTitan = true; alive(KM, T_); KM.setFace({ eyes: 'happy', mouth: 'smile' }); pose15(KM, 'hips', gestW(x.L, 0.1, 9), T_); kidBall(s, KM.root.position.clone().add(V(2.35, KB, 0.3)));
    faceShot(x, KM, 7.6, -0.15, 0.05, 40, { push: 0.15 }); needH(x, KM); return s; });
  // 101.59 "chutou a bola longe demais." — big kick (profile), the camera tilts up following the ball over the stands
  at(101.59, 'chutou', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.1); flashB(); wput(x, KM, SD.x - 4, SD.z + 9, -Math.PI / 2); KM.noTitan = true; alive(KM, T_, 0.5); const kk = seg(x.L, 0.22, 0.4); KM.legR.piv.rotation.x += (-0.6 * sm(seg(x.L, 0.0, 0.22)) * (1 - kk) + 1.5 * eo(kk) * (1 - sm(seg(x.L, 0.6, 1.0)))); KM.torso.rotation.x += -0.2 * eo(kk); KM.noFrame = x.L > 0.3; KM.setFace(x.L < 0.4 ? { eyes: 'angry', mouth: 'grin' } : { eyes: 'wide', mouth: 'o' });
    const fk = seg(x.L, 0.33, 1.45); const b0 = V(SD.x - 6.6, KB, SD.z + 9), b1 = V(SD.x - 90, 6, SD.z + 9); const bpos = x.L < 0.33 ? b0 : arc(b0, b1, 30, fk); kidBall(s, bpos, fk * 14);
    const bl = V(bpos.x, mix(3.5, bpos.y, 0.75), bpos.z); const look = V(SD.x - 6, 3.5, SD.z + 9).lerp(bl, eo(seg(x.L, 0.3, 0.5))); camAt(x, V(SD.x - 12, 3, SD.z + 21).lerp(V(SD.x - 13, 2.8, SD.z + 20), eio(x.u)), look, 58); if (x.L < 0.3) needH(x, KM); else if (x.L > 0.5) need(x, () => bpos.clone(), 'bola', { noOcc: true }); return s; });
  // 103.04 "Ficou com vergonha de devolver." — ashamed: eyes squeezed, blush, hands behind the back, toe scuffing the grass
  at(103.04, 'vergonha', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.1); flashB(); wput(x, KM, SD.x - 6, SD.z + 14, Math.PI + 0.2); KM.noTitan = true; alive(KM, T_, 1.2); KM.setFace({ eyes: 'squeeze', mouth: 'wavy', blush: 1, sweat: 1 }); pose15(KM, 'behind', 1, T_); KM.head.rotation.x += 0.28; KM.torso.rotation.x += 0.1; KM.legR.piv.rotation.x += -0.25 * Math.sin(T_ * 5) * 0.4;
    faceShot(x, KM, 7.4, -0.25, 0.0, 40, { push: 0.15, orb: 0.06 }); needH(x, KM); return s; });
  // 105.06 "Escondeu." — from behind: the ball hidden behind his back, he glances over his shoulder and sneaks away
  at(105.06, 'escondeu', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0), 0.1); flashB(); wput(x, KM, 0, 0, -Math.PI / 2); walkPath(KM, x.L, -0.3, x.d + 0.6, [1.5, 2], [-2.5, 2]); KM.noTitan = true; alive(KM, T_); KM.setFace({ eyes: 'normal', mouth: 'smallo', sweat: 1 }); KM.torso.rotation.x += 0.22; KM.head.rotation.y += -0.9 * eo(seg(x.L, 0.05, 0.3));
    const b = kidBall(s, KM.root.position.clone().add(V(-2.6, KB, 0)), x.L * 1.4); KM.root.updateMatrixWorld(true); for (const [A_, sz] of [[KM.armR, -1], [KM.armL, 1]]) reach(KM, A_, b.position.clone().add(V(KB * 0.82, 0.4, sz * KB * 0.55)), 1);
    const kp = KM.root.position; camAt(x, V(kp.x - 0.8, 3.6, kp.z + 10 - 1.5 * eio(x.u)), V(kp.x - 1.3, 2.6, kp.z), 52); needH(x, KM); needP(x, b.position, 'bola'); return s; });
  // 105.66 "E o filhote nunca mais achou." — dusk, empty stadium: the cub sniffing the grass alone, "?", then sits down sad
  at(105.66, 'nuncaachou', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.6); flashB(); tput(x, BB, SD.x + 4, SD.z, -Math.PI / 2 + 0.5 * Math.sin(T_ * 1.3)); A.relax(BB); A.sniff(BB, 0.7 * (1 - seg(x.L, 1.5, 2.2)), T_, { bend: 1.2, crouch: 0.8 }); A.lookUp(BB, -0.4 * seg(x.L, 1.5, 2.2)); EYES.baby.set(0.3, 0.5); const h = eyeP(BB); bubble(x, s, FX.q, h.clone().add(V(0, 4, 0)), 0.35, 3.6);
    camAt(x, V(SD.x - 10, 4.5, SD.z + 13).lerp(V(SD.x - 7.5, 4.8, SD.z + 10.5), eio(x.u)), h.clone().add(V(0, -1, 0)), 50); needBB(x); return s; });
  // 107.94 "Eu quebrei a caixa de vidro" — the robot's fist bursts through the open wall: glass explodes (on "quebrei")
  const RX = 30;
  const roomRobot = (x, s, T_) => { tput(x, R, RX, CZ, -Math.PI / 2, -17, s); R.allowObst = 'all'; idle(R, T_); R.live = true; };
  at(107.94, 'quebrei', x => { const s = SA; const T_ = x.t; roomRobot(x, s, T_); caseBall(s, 23.6); const HT = 0.32; A.punchTo(R, 'R', x.L, HT, V(CX + 4.5, 7.5, CZ)); const hit = x.L > HT; SA.userData.glass.visible = !hit; P.shards.burst(V(CX + 4, 6.5, CZ), V(-1, 0.3, 0), seg(x.L, HT, HT + 1.1)); s.add(P.shards); if (hit) flash(x, HT, 0.18, 0.2);
    camPath(x, V(-6, 9, CZ + 20), V(-3, 9, CZ + 17), V(CX + 5, 7, CZ), V(CX + 5, 7, CZ), 54); shake(x, 0.25 * Math.sin(Math.PI * seg(x.L, HT, HT + 0.6))); needP(x, ballPos, 'bola'); return s; });
  // 109.72 "peguei a bola com a mão do robô" — the metal hand closes around the ball and lifts it out
  at(109.72, 'peguei', x => { const s = SA; const T_ = x.t; roomRobot(x, s, T_); SA.userData.glass.visible = false; const k = sm(seg(x.L, 0.5, 1.3)); const tg = V(CX + 1.5, 5.3 + 6 * k, CZ); A.holdTo(R, 'R', tg); const b = caseBall(s, 23.6); b.position.copy(bp(R, 'handR', V(0, 0.2, 0))); b.position.lerp(V(CX, 5.3, CZ), 1 - sm(seg(x.L, 0.3, 0.7)));
    P.shards.burst(V(CX + 4, 6.5, CZ), V(-1, 0.3, 0), 1.0); s.add(P.shards); camPath(x, V(-4, 10, CZ + 22), V(0, 11, CZ + 18), V(CX + 4, 8, CZ), V(CX + 6, 10, CZ), 54); need(x, () => b.position.clone(), 'bola', { noOcc: true }); return s; });
  // 111.32 "e levei até o estádio" — the robot walks toward us holding the ball in front of its chest, the stadium behind the houses
  at(111.32, 'levei', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 150)); tput(x, R, 0, 90, 0); R.allowObst = 'all'; A.walkT(R, x.L, -0.1, x.d + 0.3, [0, 66], [0, 104], { stride: 24, swing: 0.4 }); R.root.rotation.y = Math.PI; const z = R.root.position.z; A.holdTo(R, 'R', V(-3.5, 21, z - 8)); A.holdTo(R, 'L', V(3.5, 21, z - 8)); shake(x, 0.08 * A.stomp(R));
    const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.copy(bp(R, 'handR').add(bp(R, 'handL')).multiplyScalar(0.5)).add(V(0, 1.2, -2.6)); camAt(x, V(12, 12, z - 46), V(0, 22, z), 56); needP(x, b.position, 'bola'); needR(x); return s; });
  // ---- stadium sequence (ball + monster + robot are functions of absolute time) ----
  const ballT = t => { const g = 3.2, r0 = V(SD.x - 22.5, g, SD.z), m0 = V(SD.x + 21, g, SD.z); if (t < 114.3) return r0; if (t < 115.2) return arc(r0, m0, 14, seg(t, 114.3, 115.2)); if (t < 118.84) return m0.clone().add(V(0, 0.8 * Math.abs(Math.sin((t - 115.2) * 5)) * Math.exp(-(t - 115.2)), 0)); if (t < 119.9) return arc(m0, r0, 24, seg(t, 118.84, 119.9)); return r0.clone().add(V(0, Math.max(0, 1.2 * Math.abs(Math.sin((t - 119.9) * 4)) * Math.exp(-(t - 119.9) * 1.5)), 0)); };
  const stad = (x, s, o = {}) => { const t = x.t; const T_ = t; sunAt(V(SD.x, 0, SD.z), o.mood ?? 0); tput(x, R, SD.x - 30, SD.z, Math.PI / 2); R.allowObst = 'all'; idle(R, T_); A.kick(R, t, 114.2);
    tput(x, M, SD.x + 30, SD.z, -Math.PI / 2); A.relax(M); const up = sm(seg(t, 114.9, 116.1)); A.sniff(M, 1 - up, T_, { bend: 1.3, crouch: 1 }); A.lookUp(M, up * (t > 116.1 ? 0.5 : 1) * 0.6); if (t > 118.3) A.headbutt(M, t, 118.8); EYES.monster.set(t >= 116.9 ? Math.min(0.45, 0.12 + 0.7 * seg(t, 116.9, 117.8)) : 0.1, 0.5);
    const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.copy(ballT(t)); b.rotation.set(0, 23.6, t * 3 * (t > 114.3 ? 1 : 0)); return b; };
  // 112.95 "Coloquei no gramado" — low on the grass: the metal hand sets the ball down gently, the monster sniffing far behind
  at(112.95, 'coloquei', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z)); tput(x, R, SD.x - 34, SD.z, Math.PI / 2); R.allowObst = 'all'; idle(R, T_); const k = eio(seg(x.L, 0.05, 0.9)); const tg = V(SD.x - 22.5, 3.2 + 12 * (1 - k), SD.z + 4); A.holdTo(R, 'R', tg); R.B.torso.rotation.x += 0.3 * k; R.B.head.rotation.x += 0.2 * k;
    tput(x, M, SD.x + 30, SD.z, -Math.PI / 2); A.relax(M); A.sniff(M, 1, T_, { bend: 1.3, crouch: 1 }); EYES.monster.set(0.1, 0.6); const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.rotation.set(0, 23.6, 0); b.position.copy(bp(R, 'handR', V(0, -0.4, 0))).lerp(V(SD.x - 22.5, 3.2, SD.z), seg(x.L, 0.75, 1.1)); b.position.y = Math.max(3.2, b.position.y);
    camAt(x, V(SD.x - 10, 4, SD.z + 20).lerp(V(SD.x - 12, 3.6, SD.z + 16), eio(x.u)), b.position.clone().add(V(1, 0.5, 0)), 54); need(x, () => b.position.clone(), 'bola', { noOcc: true }); return s; });
  // 114.20 "e chutei." — the robot's foot hits the ball, the camera whips after it toward the monster
  at(114.2, 'chutei', x => { const s = W_; const b = stad(x, s); const look = V(SD.x - 22, 4, SD.z).lerp(b.position, eo(seg(x.L, 0.05, 0.3))); camAt(x, V(SD.x - 14, 3.4, SD.z + 20).lerp(V(SD.x - 8, 4, SD.z + 19), eio(x.u)), look, 56); shake(x, 0.15 * Math.sin(Math.PI * seg(x.L, 0.05, 0.4))); need(x, () => b.position.clone(), 'bola', { noOcc: true }); return s; });
  // 114.90 "O monstro levantou a cabeça." — in front of the monster: the ball rolls to it, the head rises slowly
  at(114.9, 'levantou', x => { const s = W_; stad(x, s); camAt(x, V(SD.x - 12, 4, SD.z + 17).lerp(V(SD.x - 9, 5, SD.z + 15), eio(x.u)), V(SD.x + 22, 9, SD.z).lerp(eyeP(M), 0.75), 62); needM(x); return s; });
  // 116.88 "Os olhos dele brilharam" — close: the eyes light up (soft glow), push-in
  at(116.88, 'brilharam', x => { const s = W_; stad(x, s); flash(x, 0.3, 0.06, 0.25); const e = eyeP(M), d = faceD(M); d.y = Math.max(-0.1, d.y); camAt(x, e.clone().addScaledVector(d.normalize(), 18 - 5 * x.u).add(V(0, 0.5, 0)), e, 38); needM(x); return s; });
  // 118.40 "e ele rebateu com o focinho" — head-butt! the ball flies back over the pitch
  at(118.4, 'rebateu', x => { x.noBg = x.L > 0.7 && x.L < 1.1; const s = W_; const b = stad(x, s); const look = eyeP(M).add(V(-2, -7, 0)).lerp(b.position, eio(seg(x.L, 0.45, 0.9))); camAt(x, V(SD.x + 6, 9, SD.z + 22).lerp(V(SD.x + 2, 10, SD.z + 21), eio(x.u)), look, 66); shake(x, 0.2 * Math.sin(Math.PI * seg(x.L, 0.4, 0.8))); if (x.L < 0.45) needM(x); else if (x.L > 0.95) need(x, () => b.position.clone(), 'bola', { noOcc: true }); return s; });
  // 120.30 "A cidade inteira desceu do morro" — the whole town runs down the hill toward the stadium
  at(120.3, 'desceu', x => { const s = W_; const T_ = x.t; sunAt(V(80, 0, 120), 0.15); WU.crowdHill.update(T_, 'run', 1, { dx: -0.7, dz: 1, len: 130, sp: 26 }); const k = eio(x.u); camAt(x, V(60, 70, 14).lerp(V(66, 62, 22), k), V(120, 18, 90), 56); needP(x, V(120, 18, 90), 'multidão'); return s; });
  // 121.90 "para assistir." — the touchline packed with people cheering, robot and monster on the pitch behind them
  at(121.9, 'paraassistir', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 0.3); WU.crowdStad.visible = true; WU.crowdStad.update(T_, 'cheer', 0.9); tput(x, R, SD.x - 30, SD.z, Math.PI / 2); idle(R, T_); R.allowObst = 'all'; tput(x, M, SD.x + 30, SD.z, -Math.PI / 2); A.relax(M); A.breathe(M, T_); A.lookUp(M, 0.3); EYES.monster.set(0.4, 0.6); const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.copy(V(SD.x - 16, 3.2, SD.z));
    camAt(x, V(SD.x - 8, 4, SD.z + 12).lerp(V(SD.x - 4, 4.5, SD.z + 13), eio(x.u)), V(SD.x + 4, 5, SD.z + 36), 58); needP(x, V(SD.x + 2, 3, SD.z + 36), 'torcida'); return s; });
  // 123.06 "Um robô e um monstro jogando bola" — passing the ball back and forth, golden light
  const play = (x, s, mood = 0.8) => { const t = x.t; const P0 = 2.4, ph = ((t - 123.1) % P0 + P0) % P0; sunAt(V(SD.x, 0, SD.z), mood); tput(x, R, SD.x - 30, SD.z, Math.PI / 2); R.allowObst = 'all'; idle(R, t); A.kick(R, ph, 0.3); tput(x, M, SD.x + 30, SD.z, -Math.PI / 2); A.relax(M); A.breathe(M, t); A.headbutt(M, ph, 1.5); M.B.head.rotation.x += 0.1; EYES.monster.set(0.5, 0.6);
    const r0 = V(SD.x - 22.5, 3.2, SD.z), m0 = V(SD.x + 21, 3.2, SD.z); const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.copy(ph < 0.4 ? r0 : ph < 1.5 ? arc(r0, m0, 14, seg(ph, 0.4, 1.5)) : arc(m0, r0, 20, seg(ph, 1.62, 2.4))); b.rotation.set(0, 23.6, t * 5); WU.crowdStad.visible = true; WU.crowdStad.update(t, 'cheer', 0.9); return b; };
  at(123.06, 'jogando', x => { const s = W_; play(x, s); camAt(x, V(SD.x + 104, 52, SD.z + 44).lerp(V(SD.x + 96, 48, SD.z + 40), eio(x.u)), V(SD.x, 14, SD.z), 50); needR(x); needM(x); return s; });
  // 124.16 "jogando bola" — from high above the stands: the whole pitch, the ball arcing between the two giants
  at(124.16, 'jogando2', x => { const s = W_; const b = play(x, s); camAt(x, V(SD.x - 66, 44, SD.z + 16).lerp(V(SD.x - 64, 42, SD.z + 12), eio(x.u)), V(SD.x + 22, 16, SD.z), 54); needR(x); needM(x); return s; });
  // 125.30 "até o pôr do sol" — low behind the robot, the sun going down behind the monster
  at(125.3, 'jogando3', x => { const s = W_; play(x, s, 1.0); camAt(x, V(SD.x + 40, 10, SD.z + 14).lerp(V(SD.x + 34, 14, SD.z + 10), eio(x.u)), V(SD.x - 4, 14, SD.z - 4), 58); needR(x); return s; });
  // 126.17 "pôr do sol" — HIM in the cockpit laughing, orange light on the face
  at(126.17, 'sol', x => { const T_ = x.t; sunAt(V(0, 0, 0), 1.0); tput(x, R, 0, 0, 0); idle(R, T_); const cb = cabin(x, N, false); alive(N, T_, 1); N.setFace({ eyes: 'happy', mouth: 'laugh' }); padHold(x, N, 1); N.head.rotation.x += -0.15; N.hip.position.y += 0.06 * Math.abs(Math.sin(T_ * 9)); for (const b of ['a', 'b', 'x', 'y']) P.pad.press(b, Math.max(0, Math.sin(T_ * 6 + b.charCodeAt(0)))); grade.tint.value.set(1.08, 0.98, 0.9);
    cabCam(x, cb, V(0.9, 1.2, 4.6).lerp(V(0.6, 1.15, 3.9), eio(x.u)), V(0, 1.2, -0.9), 46); needH(x, N); return W_; });
  // 126.87 "No fim, o monstro" — sunset: the monster looks down at the ball at its feet
  at(126.87, 'nofim', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 1.0); WU.crowdStad.visible = true; WU.crowdStad.update(T_, 'cheer', 0.5); tput(x, M, SD.x + 6, SD.z, -Math.PI / 2); A.relax(M); A.breathe(M, T_); M.B.neck.rotation.x += 0.25; M.B.head.rotation.x += 0.3; EYES.monster.set(0.4, 0.6); const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.set(SD.x - 12, 3.2, SD.z + 1); b.rotation.set(0, 23.6, 0);
    camAt(x, V(SD.x - 38, 9, SD.z + 28).lerp(V(SD.x - 35, 10, SD.z + 26), eio(x.u)), V(SD.x - 4, 13.5, SD.z), 72); needM(x); needP(x, b.position, 'bola'); return s; });
  // 127.78 "pegou a bola com a boca" — profile: it bends down, takes the ball in its mouth (on "boca") and rises
  at(127.78, 'bocabola', x => { const s = W_; const T_ = x.t; sunAt(V(SD.x, 0, SD.z), 1.0); tput(x, M, SD.x + 6, SD.z, -Math.PI / 2); A.relax(M); const dn = eio(seg(x.L, 0.0, 0.95)) * (1 - 0.75 * eio(seg(x.L, 1.08, 1.37))); A.sniff(M, dn, T_ * 0.2, { bend: 1.3, crouch: 1 }); EYES.monster.set(0.4, 0.6);
    const g0 = V(SD.x - 12, 3.2, SD.z + 1); const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.rotation.set(0, 23.6, 0); const att = seg(x.L, 0.85, 1.04); b.position.copy(g0.lerp(mouthM(M), att)); b.position.y = Math.max(3.2, b.position.y);
    camAt(x, V(SD.x - 34, 13, SD.z + 33).lerp(V(SD.x - 30, 14, SD.z + 31), eio(x.u)), b.position.clone().lerp(eyeP(M), 0.42), 64); needM(x); need(x, () => b.position.clone(), 'bola', { noOcc: true, box: [-0.86, 0.86, -0.85, 0.9] }); return s; });
  // 129.15 "e voltou para o mar." — from behind, sunset: it wades back into the sea, the ball in its mouth
  at(129.15, 'mar', x => { x.noBg = true; const s = W_; const T_ = x.t; sunAt(V(0, 0, -300), 1.0); tput(x, M, 0, -290, Math.PI); A.relax(M); A.walkT(M, x.L, -0.3, x.d + 0.3, [0, -296], [0, -330], { stride: 40, amp: 0.8 }); M.root.position.y = -Math.max(0, (Math.abs(M.root.position.z) - 312) * 0.9); M.B.neck.rotation.x += 0.1; EYES.monster.set(0.4, 0.6);
    const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.copy(mouthM(M)); const z = M.root.position.z; camAt(x, V(20, 9, z + 46), V(0, 24, z - 6), 56); need(x, () => b.position.clone(), 'bola', { noOcc: true }); return s; });
  // 130.26 "Nesta cidade," — callback to the opening: HIM walking down the avenue at sunset, happy
  at(130.26, 'callback', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 0), 1.0); wput(x, N, 0, 0, 0); walkPath(N, x.L, -0.6, 1.4, [0, -4], [0, 3]); alive(N, T_); N.setFace({ eyes: 'happy', mouth: 'smile' }); const z = N.root.position.z; shot(x, V(0, 4.4, z), V(0.22, 0.02, 1), 9.5, 46, { push: 0.1, orb: 0.05 }); needH(x, N); return s; });
  // 131.61 "todo ano," — the TODO ANO sign springs up
  at(131.61, 'todoano3', x => { const s = W_; sunAt(V(0, 0, 0), 1.0); dayAt(x, s, 'TODO ANO', '#e8283a', 0, 0, 0.0, 0); camPath(x, V(0, 6.5, 36), V(0, 7.2, 28), V(0, 7.2, 0), V(0, 7.2, 0), 44); needP(x, V(0, 7, 0), 'placa'); return s; });
  // 132.33 "um monstro atacava." — the monster on the horizon at the end of the avenue, roaring
  at(132.33, 'horizonte', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -100), 1.0); tput(x, M, 0, -125, 0); idle(M, T_); A.roar(M, seg(x.L, 0.2, 0.7), T_); EYES.monster.set(0.5, 0.6); camAt(x, V(-2, 4, 18).lerp(V(-1, 5, 12), eio(x.u)), V(0, 22, -80), 52); needM(x); return s; });
  // 133.52 "Ele só queria a bola de volta." — HIM on the beach turns to us, smiles and waves; far behind, the monster in the sea with its ball
  at(133.52, 'final', x => { x.noBg = true; const s = W_; const T_ = x.t; sunAt(V(0, 0, -280), 1.0); wput(x, N, 0, -270, Math.PI); alive(N, T_); const tr = eio(seg(x.L, 0.2, 0.9)); N.root.rotation.y = mix(Math.PI, 0, tr); N.setFace({ eyes: 'happy', mouth: 'grin' }); wave(N, x.L, 0.9, 1.9, T_);
    tput(x, M, 28, -400, -0.3, -16); A.relax(M); A.breathe(M, T_); EYES.monster.set(0.4, 0.6); const b = P.ballOld; s.add(b); b.scale.setScalar(3.2); b.position.copy(mouthM(M)); const z = N.root.position.z; shot(x, V(0, 4.6, z), V(0.2, 0.03, 1), 10, 44, { push: 0.1, orb: -0.04 }); needH(x, N); return s; });
