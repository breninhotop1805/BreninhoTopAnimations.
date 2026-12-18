  // ======================= PART 1 (0 – 29.66 s) =======================
  const PATHZ = 63;
  // 0.00 "Nesta cidade," — HIM walking down the corn path toward us, morning; OUR scarecrow on its post behind him, over his shoulder
  at(0.00, 'abre', x => { const s = farm(x, 'morning', V(0, 0, 66)); const T_ = x.t; put(x, s, N, 0, PATHZ + 3, Math.PI); walkPath(N, x.L, 0, 1.7, [0, PATHZ + 3], [0, PATHZ - 1.2]); alive(N, T_, 0.5); N.head.rotation.y += 0.7 * eio(seg(x.L, 0.45, 0.85)); N.setFace({ eyes: 'normal', mouth: 'smile', look: [0.5 * eio(seg(x.L, 0.45, 0.85)), 0] });
    const e = scare(x, s, E.pai, V(1.6, 0, PATHZ + 12), Math.PI, { post: true, head: [0.12, 0, 0] });
    camPath(x, V(-1.0, 4.5, PATHZ - 9.6), V(-0.8, 4.6, PATHZ - 8.0), V(0.4, 4.6, PATHZ + 3), V(0.5, 4.8, PATHZ + 3), 42); needH(x, N); needE(x, e, { noOcc: true }); return s; });
  // 1.10 "os espantalhos" — three scarecrows on their posts at the corn edge, camera travelling along them
  at(1.10, 'espantalhos', x => { const s = farm(x, 'morning', V(-13, 0, 46)); [-20, -13, -6].forEach((px, i) => scare(x, s, E.field[i], V(px, 0, 48.4), Math.PI, { post: true, head: [0.1, 0.25 * (i - 1), 0.04 * i] }, { noFrame: i !== 1 }));
    camPath(x, V(-27.5, 5.0, 42.2), V(-24.5, 5.6, 43.4), V(-13, 6.4, 48.4), V(-10, 6.6, 48.4), 42, { lin: true }); needE(x, E.field[1], { noOcc: true }); return s; });
  // 2.19 "só se mexem" — close on one of them: the viewer BLINKS and its head is now turned to us, arms a little lower
  at(2.19, 'mexem', x => { const s = farm(x, 'morning', V(-13, 0, 46)); const moved = lid(x, 0.36, 0.34); const e = scare(x, s, E.field[1], V(-13, 0, 48.4), Math.PI, moved ? { post: true, head: [0.2, 0, -0.12], dropR: 0.3, dropL: 0.25 } : { post: true, head: [0.05, 0.55, 0.04] });
    camPath(x, V(-12.2, 6.6, 43.6), V(-12.4, 6.6, 44.6), e.faceP(), e.faceP(), 38); needE(x, e, { noOcc: true }); return s; });
  // 3.08 "quando alguém pisca." — HIM in the path: a quick blink... and his eyes snap wide, looking around
  at(3.08, 'pisca', x => { const s = farm(x, 'morning', V(0, 0, 62)); put(x, s, N, 0, PATHZ - 1.2, Math.PI); alive(N, x.t, 0.6); const bl = x.L > 0.04 && x.L < 0.24; N.head.rotation.y += 0.35 * Math.sin(seg(x.L, 0.3, 0.9) * Math.PI * 2) * sm(seg(x.L, 0.3, 0.45));
    N.setFace(bl ? { eyes: 'closed', mouth: 'flat' } : { eyes: x.L > 0.24 ? 'wide' : 'normal', mouth: x.L > 0.24 ? 'o' : 'smile', sweat: x.L > 0.3 ? 0.5 : 0, look: [0.6 * Math.sin(seg(x.L, 0.3, 0.9) * Math.PI * 2), 0] }); startle(N, x.L, 0.26, 0.4);
    faceShot(x, N, 6.6, 0.3, 0.02, 38, { push: 0.1, dy: -0.6 }); needH(x, N); return s; });
  // 4.03 "Hoje de manhã," — his room, morning sun: sitting on the bed edge, a big stretch and a yawn
  at(3.99, 'manha', x => { const s = QTO; s.userData.mood(false); put(x, s, N, 4.85, -3.4, -Math.PI / 2); sit15(N, 1.82); N.allowObst = new Set(['cama']); const k = springE(seg(x.L, 0.05, 0.5)); pose15(N, 'stretch', k * (1 - sm(seg(x.L, 0.75, 0.95)) * 0.3), x.t); lap(N, 1 - k);
    N.setFace({ eyes: 'closed', mouth: x.L < 0.7 ? 'o' : 'smile' }); camPath(x, V(-2.4, 4.4, -0.6), V(-1.4, 4.4, -1.2), V(4.8, 4.6, -3.6), V(4.8, 4.8, -3.6), 44); warm(0.6); needH(x, N); return s; });
  // 4.92 "o espantalho do nosso milharal" — OUR scarecrow standing in the yard (no post), facing the house; low camera in front of it
  at(4.92, 'espantalho', x => { const s = farm(x, 'morning', V(-7, 0, 30)); const e = scare(x, s, E.pai, V(-7, 0, 30.5), Math.PI, { drop: 0.88, head: [0.18, 0, 0.04] });
    camPath(x, V(-5.0, 2.6, 21.0), V(-5.9, 3.4, 23.4), V(-7, 5.0, 30.5), V(-7, 5.4, 30.5), 42); needE(x, e); return s; });
  // 6.51 "estava um metro mais perto da minha janela." — behind it, looking up at HIS window: blink -> it is a metre closer
  at(6.51, 'metro', x => { const s = farm(x, 'morning', V(-7, 0, 24)); const moved = lid(x, 0.84, 0.34); const z = moved ? 27.2 : 30.5;
    put(x, s, N, -7, 6.95, 0, 12.0); N.noFrame = true; N.allowObst = new Set(['casa']); alive(N, x.t, 0.4); N.setFace({ eyes: 'normal', mouth: 'flat' });
    const e = scare(x, s, E.pai, V(-7, 0, z), Math.PI, { drop: 0.88, head: [-0.18, 0, 0.04] }, { noFrame: true });
    camPath(x, V(-4.4, 6.0, 38.5), V(-4.9, 6.6, 36.0), V(-7, 14.4, 8), V(-7, 15.4, 8), 46); needV(x, V(-7, 16.2, 8.1), 'janela'); return s; });
  // 8.22 "janela." — outside his window: HIM jumps back, eyes wide, "!"
  at(8.22, 'janela', x => { const s = farm(x, 'morning', V(-7, 12, 10)); put(x, s, N, -7, 6.95, 0, 12.0); N.allowObst = new Set(['casa']); alive(N, x.t, 0.5); startle(N, x.L, 0.04, 0.8); N.setFace({ eyes: 'circle', mouth: 'scream', sweat: 0.8 }); ex(x, s, N, 0.12, 1.2);
    camPath(x, V(-6.0, 16.9, 15.8), V(-6.5, 16.7, 13.9), V(-7, 16.4, 7.4), V(-7, 16.5, 7.4), 40); needH(x, N); return s; });
  // 8.86 "Aqui, todo mundo" — the farm from the air: house, yard, windmill, the corn with scarecrows standing in it
  at(8.86, 'aqui', x => { const s = farm(x, 'morning', V(0, 0, 50)); scare(x, s, E.field[0], V(0, 0, 88), Math.PI, { post: true }, { noFrame: true }); scare(x, s, E.field[3], V(0, 0, 110), Math.PI, { post: true }, { noFrame: true }); scare(x, s, E.field[4], V(-12, 0, 47.4), Math.PI, { post: true }, { noFrame: true });
    camPath(x, V(38, 12, 96), V(44, 30, 104), V(-2, 3, 34), V(-3, 2, 30), 44); needV(x, V(0, 8, 4), 'casa'); return s; });
  // 10.27 "aprende cedo." — two kids at the fence, staring hard WITHOUT blinking (POV of the scarecrow they train with)
  at(10.27, 'cedo', x => { const s = farm(x, 'morning', V(-4, 0, 42)); put(x, s, A1, -5.4, 41.4, 0.12); put(x, s, A3, -2.2, 40.4, -0.12); A1.noCollide = new Set(['aluno3']); A3.noCollide = new Set(['aluno1']); for (const [c, sd] of [[A1, 1], [A3, 2]]) { alive(c, x.t, 0.5, sd); c.setFace({ eyes: 'wide', mouth: 'flat', sweat: 0.6, brow: -0.5 }); c.head.rotation.x -= 0.08; }
    camPath(x, V(-3.8, 5.2, 48.4), V(-3.8, 5.0, 47.8), V(-3.8, 3.9, 40.9), V(-3.8, 4.0, 40.9), 56); needH(x, A1); needH(x, A3); return s; });
  // 11.16 "Os fazendeiros pingam colírio" — a farmer in the corn tilts his head back: one drop falls into his eye ON "colírio"
  at(11.16, 'colirio', x => { const s = farm(x, 'morning', V(0, 0, 58)); put(x, s, FAZ1, 0, 58, Math.PI); alive(FAZ1, x.t, 0.4); const k = springE(seg(x.L, 0.0, 0.45)); FAZ1.head.rotation.x -= 0.9 * k; FAZ1.torso.rotation.x -= 0.1 * k;
    const eye = FAZ1.head.localToWorld(V(-0.18, 0.72, 0.6)); const up = eye.clone().add(V(0, 0.62, 0)); handTo(FAZ1, 'R', up, k, { out: 0.4 }); const b = P.drops; s.add(b); carry(b, FAZ1, 'R', V(0, 0.78, 0)); b.rotation.set(Math.PI, 0, 0);
    const tip = b.localToWorld(b.userData.tip.clone()); const dk = seg(x.L, 0.98, 1.14); if (dk > 0 && dk < 1) { s.add(P.drop); P.drop.position.copy(tip.clone().lerp(eye, dk * dk)); } if (x.L > 1.14) sparks(x, s, eye, { r: 0.4, size: 0.12, col: '#bfe8ff', amt: 1 - seg(x.L, 1.14, 1.6), up: 0.6, speed: 1.2 });
    FAZ1.setFace({ eyes: x.L > 1.14 && x.L < 1.32 ? 'squeeze' : 'wide', mouth: 'flat', look: [0, 0.6] }); x.blobs.push({ obj: b, center: () => b.localToWorld(V(0, 0.3, 0)), r: 0.2, hold: { fazendeiro: 'R' } });
    shot(x, headP(FAZ1, 0.35), front(FAZ1, 0.3, 0.4), 7.0, 40, { push: 0.1 }); needH(x, FAZ1); return s; });
  // 13.03 "a cada dez minutos." — the red kitchen timer on a fence post: 10:00, ringing
  at(13.03, 'dez', x => { const s = farm(x, 'morning', V(3, 0, 44)); const tm = P.timer; s.add(tm); tm.position.set(3.2, 4.22, FM.fenceZ); tm.rotation.y = Math.PI + 0.25; tm.scale.setScalar(0.9); const on = x.L < 0.04 || Math.floor(x.L * 5) % 2 === 0; tm.set(x.L < 0.04 ? '00:00' : '10:00', on ? 1 : 0);
    tm.rotation.z = 0.06 * Math.sin(x.t * 60) * (1 - seg(x.L, 0.6, 1.0)); const c = V(3.2, 5.1, FM.fenceZ); ringFx(x, s, c.clone().add(V(0, 0.9, 0)), (x.L * 2.4) % 1, 2.0, V(0, 0, -1));
    camPath(x, V(4.2, 5.9, 38.6), V(3.8, 5.5, 40.4), c, c, 40); x.focus = 5; needV(x, c, 'timer'); x.lensOk = new Set(['timer']); return s; });
  // 14.10 "A escola tem uma aula" — the classroom: the teacher points at the board "AULA: OLHAR SEM PISCAR"
  at(14.10, 'escola', x => { const s = AUL; put(x, s, PROF, 6.2, -8.6, -0.35); alive(PROF, x.t, 0.6); const k = springE(seg(x.L, 0.15, 0.6)); handTo(PROF, 'R', V(4.0, 6.9, -10.6), k, { out: 0.4 }); PROF.torso.rotation.y -= 0.25 * k; talk(PROF, x.t, x.L > 0.7 ? 1 : 0); PROF.setFace({ eyes: 'wide', mouth: 'smile' });
    camPath(x, V(2.6, 7.4, 15.0), V(2.6, 7.0, 11.6), V(2.6, 6.0, -10), V(2.8, 6.0, -10), 44); needV(x, V(-1, 6.8, -11.4), 'lousa'); needH(x, PROF); return s; });
  // 15.84 "só para treinar o olhar sem piscar." — the kids at their desks staring at a scarecrow, eyes wide, sweating; the timer runs
  at(15.84, 'treinar', x => { const s = AUL; s.userData.timer(14 + x.L); const seats = s.userData.seats; const kids = [A1, A2, A4]; [seats[1], seats[2], seats[5]].forEach((st, i) => { const c = kids[i]; sitAt(x, s, c, { x: st.x, z: st.z, ry: Math.PI }); c.allowObst.add('carteira'); c.noFrame = c !== A2; alive(c, x.t, 0.3, i); c.setFace({ eyes: 'wide', mouth: i === 1 ? 'wavy' : 'flat', sweat: 0.4 + 0.3 * x.u, brow: -0.6 }); c.head.rotation.x -= 0.06; });
    const e = scare(x, s, E.field[5], V(-4.6, 0, -4.2), 0.2, { drop: 0.9, head: [0.12, 0, 0] }, { noFrame: true });
    const h = headP(A2, -0.4); camPath(x, h.clone().add(V(1.6, 0.7, -8.2)), h.clone().add(V(1.0, 0.5, -6.6)), h.clone().add(V(-0.6, 0, 0)), h.clone().add(V(-0.4, 0, 0)), 44); needH(x, A2); return s; });
  // 17.62 "E o vizinho espirrou" — the neighbour in his living room: aaa... ATCHIM (on "espirrou"); his scarecrow stands by the shelf behind
  at(17.62, 'vizinho', x => { const s = SAL; put(x, s, VIZ, 3.0, 0.5, -0.25); alive(VIZ, x.t, 0.5); const a = seg(x.L, 0.05, 0.75), b = seg(x.L, 0.79, 0.95); VIZ.head.rotation.x += -0.35 * sm(a) * (1 - b) + 0.45 * springE(b) * (1 - sm(seg(x.L, 1.1, 1.36)) * 0.5); VIZ.torso.rotation.x += -0.1 * sm(a) * (1 - b) + 0.22 * springE(b);
    VIZ.setFace(x.L < 0.79 ? { eyes: 'squeeze', mouth: 'o' } : { eyes: 'closed', mouth: 'grimace' }); if (x.L > 0.79) puff(x, s, mouthP(VIZ).add(front(VIZ, 0, 0).multiplyScalar(0.6)), seg(x.L, 0.79, 1.3), 0.45, { dir: front(VIZ, 0, -0.1), amt: 0.6 });
    scare(x, s, E.viz, V(-7.4, 0, -6.6), 0.5, { drop: 0.9, head: [0.1, 0, 0] }, { noFrame: true }); faceShot(x, VIZ, 6.0, 0.2, 0.06, 40, { push: 0.1, punch: 0.79, pk: 0.2 }); if (x.L > 0.79) shake(x, 0.05 * (1 - seg(x.L, 0.79, 1.1))); needH(x, VIZ); return s; });
  // 18.98 "de olhos fechados uma vez." — close: his eyes squeezed SHUT (and the scarecrow behind him, out of focus)
  at(18.98, 'fechados', x => { const s = SAL; put(x, s, VIZ, 3.0, 0.5, -0.25); alive(VIZ, x.t, 0.4); VIZ.head.rotation.x += 0.18; VIZ.setFace({ eyes: 'closed', mouth: 'grimace', tears: 0.4 }); scare(x, s, E.viz, V(-7.4, 0, -6.6), 0.5, { drop: 0.9, head: [0.1, 0, 0] }, { noFrame: true });
    faceShot(x, VIZ, 5.2, -0.15, 0.02, 36, { push: 0.12, dy: -0.5 }); grade.lid.value = 0.35 * sm(seg(x.L, 0.1, 0.5)); needH(x, VIZ); return s; });
  // 20.38 "Quando abriu," — his eyes snap open... and turn toward the sofa
  at(20.38, 'abriu', x => { const s = SAL; put(x, s, VIZ, 3.0, 0.5, -0.25); alive(VIZ, x.t, 0.4); const k = sm(seg(x.L, 0.4, 0.85)); VIZ.head.rotation.y -= 0.7 * k; VIZ.setFace({ eyes: x.L < 0.3 ? 'closed' : 'wide', mouth: x.L < 0.3 ? 'grimace' : 'flat', look: [-0.6 * k, 0] });
    faceShot(x, VIZ, 5.4, -0.25, 0.02, 36, { push: 0.1, dy: -0.5 }); needH(x, VIZ); return s; });
  // 21.31 "o espantalho dele estava sentado no sofá." — reveal: HIS scarecrow sitting on the sofa; the neighbour jumps on "sentado"
  at(21.31, 'sentado', x => { const s = SAL; put(x, s, VIZ, 2.7, -4.2, -Math.PI / 2 + 0.55); alive(VIZ, x.t, 0.5); startle(VIZ, x.L, 1.15, 1); VIZ.setFace({ eyes: 'circle', mouth: x.L > 1.15 ? 'scream' : 'o', sweat: 0.8 }); if (x.L > 1.25) ex(x, s, VIZ, 1.25, 1.3);
    const e = scare(x, s, E.viz, V(-1.2, 0, -7.0), 0.2, { sit: 1, drop: 0.92, head: [0.12, 0.2, 0] }, { allowObst: new Set(['sofá']) });
    camPath(x, V(-2.8, 5.0, 8.2), V(-2.4, 4.8, 7.0), V(0.7, 3.4, -5.6), V(0.6, 3.5, -5.6), 52, { punch: 1.15, pk: 0.14 }); needE(x, e); needH(x, VIZ); return s; });
  // 23.86 "O nosso espantalho apareceu no milharal" — flashback (warm): the clearing, an EMPTY post... blink -> it is there
  at(23.86, 'apareceu', x => { const s = farm(x, 'sunset', V(0, 0, 108)); flashback(); const there = lid(x, 0.84, 0.34); const e = scare(x, s, E.pai, V(0, 0, 110), Math.PI, { post: true, head: [0.1, 0, 0.05] }, { noFrame: !there }); e.body.visible = there; if (!there) x.scare.pop();
    camPath(x, V(4.6, 2.8, 100.6), V(3.4, 5.4, 101.8), V(0, 5.6, 110), V(0, 6.0, 110), 44); needV(x, V(0, 6.2, 110), 'poste'); return s; });
  // 26.71 "no mesmo dia em que o meu pai sumiu lá dentro," — flashback: DAD walks down the path, looks back smiling... and steps into the corn
  at(26.71, 'sumiu', x => { const s = farm(x, 'sunset', V(0, 0, 72)); flashback(); put(x, s, PAI, 0, 66, 0); if (x.L < 1.0) walkPath(PAI, x.L, 0, 1.0, [0, 66], [0, 70.2]); else walkPath(PAI, x.L, 1.0, 2.0, [0, 70.2], [3.6, 73.0]); alive(PAI, x.t, 0.4);
    const g = sm(seg(x.L, 0.3, 0.55)) * (1 - sm(seg(x.L, 0.8, 1.0))); PAI.head.rotation.y -= 1.0 * g; PAI.setFace({ eyes: 'happy', mouth: 'smile' }); PAI.noFrame = x.L > 0.95;
    camPath(x, V(-1.2, 4.6, 59.6), V(-1.0, 4.8, 62.0), V(0, 4.4, 70), V(1.6, 4.4, 73), 44); if (x.L < 0.8) needH(x, PAI, { noOcc: true }); return s; });
  // 28.56 "há dois anos." — his wall calendar: 2 ANOS
  at(28.56, 'anos', x => calDay(x, { top: 'O PAI SUMIU', big: 'HÁ 2', size: 150, band: '#c83a2a' }, { top: 'DESDE ENTÃO', big: '2 ANOS', size: 120, band: '#c83a2a' }, 0.08));
