  // ======================= PART 3 (58.7 – 90.3 s) =======================
  const dark = (p, k = 1) => { nightAt(p, k, 0); tint(1 - 0.08 * k, 1 - 0.04 * k, 1 + 0.1 * k); };                   // the sunless, cold town
  const cold = (k = 1) => { tint(0.86, 0.95, 1.14); grade.sat.value = 1.2; };
  const sunInView = (x, dist = 700, k = 1, col = '#fff4c8') => { const sd = WU.sunDisk; const d = camera.getWorldDirection(V(0, 0, 0)); sd.position.copy(camera.position).addScaledVector(d, dist); sd.lookAt(camera.position); sd.set(k, col); return sd; };
  const sunDir = (x, dir, dist = 800, k = 1, col) => { const sd = WU.sunDisk; sd.position.copy(camera.position).addScaledVector(dir.clone().normalize(), dist); sd.lookAt(camera.position); sd.set(k, col); return sd; };
  const HP = YD.post;            // hen standing on the fence post (top y 2.6), looking east (+x)
  // 58.68 "Na quinta," — calendar flips to QUINTA
  at(58.68, 'quinta', x => calShot(x, DAY('QUARTA', '#8a3ad8'), DAY('QUINTA', '#e8743a'), 0.08));
  // 59.60 "o feitiço apagou o sol." — looking up past the clock tower: a purple shadow slides over the sun and it goes OUT (on "apagou … sol")
  at(59.60, 'apagou', x => { const s = W_; const k = eio(seg(x.L, 0.62, 1.35)); sunAt(V(0, 0, 12), 0.1); WU.night(0.25 + 0.75 * k); tint(1, 1 - 0.1 * k, 1 + 0.1 * k);
    camPath(x, V(9, 3.2, 34), V(8.4, 3.4, 33), V(0, 26, 10), V(-0.4, 30, 8), 50); const sd = sunDir(x, V(-0.25, 0.62, -0.75), 700, 1 - k, k > 0.5 ? '#9a8aa8' : '#fff4c8'); const sh = P.cloud; s.add(sh); sh.scale.setScalar(26); sh.position.copy(sd.position).add(V(-260 + 260 * eio(seg(x.L, 0.1, 1.0)), 0, 20)); sh.userData.light.intensity = 0;
    need(x, () => V(0, 24, 12), 'torre', { noOcc: true }); x.noBg = true; return s; });
  // 61.28 "A cidade ficou no escuro e no frio." — night in the plaza, snow falling; HIM hugs himself and shivers, breath steaming; the dark town behind
  at(61.28, 'escuro', x => { const s = W_; const T_ = x.t; dark(V(3, 0, 4)); cold(); wput(x, N, 2.6, 4.6, 0.75); alive(N, T_); pose15(N, 'crossArms', 1, T_); N.root.position.x += 0.04 * Math.sin(T_ * 40); N.head.rotation.z += 0.03 * Math.sin(T_ * 33); N.setFace(x.L > 1.0 ? { eyes: 'squeeze', mouth: 'wavy', blush: 0.3 } : { eyes: 'wide', mouth: 'wavy' });
    breath(x, s, N, 0.5 + 0.5 * Math.sin(T_ * 3)); snow(x, s, V(3, 0, 5), 1, 26, 16); camPath(x, V(13.5, 7.0, 13.5), V(8.4, 4.8, 9.6), V(2.6, 4.4, 4.6), V(2.6, 4.6, 4.6), 46); needH(x, N); return s; });
  // 63.60 "E a bruxa gritou lá de cima:" — worm's-eye: the witch on her cloud high above the dark plaza, screaming down
  at(63.60, 'gritou', x => { const s = W_; const T_ = x.t; dark(V(0, 0, 0)); const WP = V(4, 26, 2); witchAt(x, s, WP, 0.9, { light: 60 }); pose15(BRU, 'handsHead', 0, T_); pose15(BRU, 'armsOpen', gestW(x.L, 0.65, 9, 0.3), T_); BRU.setFace({ eyes: 'angry', mouth: 'scream' }); BRU.torso.rotation.x += 0.3; BRU.head.rotation.x += 0.35;
    camPath(x, V(10, 1.6, 7), V(10.4, 1.8, 7.6), V(4.5, 27, 2.4), V(4.5, 27.4, 2.4), 54, { punch: 0.78, pk: 0.08 }); shake(x, 0.03 * seg(x.L, 0.78, 0.9) * (1 - seg(x.L, 1.2, 1.8))); needH(x, BRU, { noOcc: true }); x.noBg = true; return s; });
  // 65.48 "O feitiço só acaba" — close: she points down at us, a nasty grin, purple sparks around her finger
  at(65.48, 'acaba', x => { const s = W_; const T_ = x.t; dark(V(0, 0, 0)); const WP = V(4, 26, 2); witchAt(x, s, WP, 0.9, { light: 60 }); pose15(BRU, 'pointAt', gestW(x.L, 0.2, 9, 0.3), T_); BRU.setFace({ eyes: 'smug', mouth: 'grin' }); BRU.head.rotation.x += 0.25;
    sparks(x, s, hand(BRU, 'R'), { r: 0.7, size: 0.2, col: '#d070ff', amt: gestW(x.L, 0.2, 9, 0.3), up: 1.0 }); faceShot(x, BRU, 7.2, 0.25, -0.35, 44, { push: 0.14, orb: -0.05 }); needH(x, BRU); x.noBg = true; return s; });
  // 66.92 "quando alguém chamar o sol!" — HIM and his friend in the dark plaza look up at the dead grey sun in the black sky
  at(66.92, 'chamar', x => { const s = W_; const T_ = x.t; dark(V(3, 0, 3)); wput(x, N, 2.2, 4.4, 1.0); wput(x, AMI, 5.6, 1.4, 0.9); for (const [c, i] of [[N, 0], [AMI, 1]]) { alive(c, T_ + i); c.head.rotation.x -= 0.28; c.setFace({ eyes: 'wide', mouth: 'o', browUp: 0.8 }); } { const L = P.lamp2; L.color.set('#b8c8ff'); L.intensity = 30; L.distance = 14; L.position.set(7.5, 7.5, 7.5); s.add(L); }
    camPath(x, V(11.6, 3.6, 11.8), V(10.8, 3.8, 10.9), V(3.9, 5.0, 2.9), V(3.9, 5.4, 2.9), 54); sunDir(x, V(-0.75, 0.5, -0.55), 800, 0.18, '#6a6478'); needH(x, N); needH(x, AMI); return s; });
  // 68.64 "Os adultos tentaram de tudo." — the firefighter, the principal and the mayor in a worried huddle under a street lamp
  at(68.64, 'adultos', x => { const s = W_; const T_ = x.t; dark(V(-6, 0, 8)); wput(x, BOM, -9.5, 7.2, 0.9); wput(x, DIR, -5.2, 10.6, -0.1); wput(x, PREF, -2.4, 6.4, -0.95); [BOM, DIR, PREF].forEach((c, i) => alive(c, T_ + i));
    pose15(BOM, 'think', gestW(x.L, 0.1, 9, 0.35), T_); BOM.setFace({ eyes: 'tired', mouth: 'flat' }); pose15(DIR, 'shrug', gestW(x.L, 0.5, 9, 0.35), T_); DIR.setFace({ eyes: 'sad', mouth: 'frown' }); talk(PREF, T_); pose15(PREF, 'hips', 1, T_, { face: false }); PREF.setFace({ eyes: 'normal', mouth: 'flat', brow: -0.3 });
    const lp = P.lamp; lp.intensity = 60; lp.distance = 22; lp.position.set(-5.4, 10, 15); s.add(lp);
    camPath(x, V(-7.4, 5.0, 25.0), V(-7.1, 5.1, 23.4), V(-6.0, 4.2, 8.0), V(-6.0, 4.3, 8.0), 50); needH(x, BOM); needH(x, DIR); needH(x, PREF); return s; });
  // 70.64 "Fogos de artifício," — fireworks burst over the dark plaza; the crowd looks up
  at(70.64, 'fogos', x => { const s = W_; dark(V(0, 0, -4)); hideTree(22, -17.4, 3.5); hideTree(15, -22, 3); crowd(x, s, 'pack'); const fw = P.fw; s.add(fw); fw.position.set(-10, 0, -40); fw.rotation.y = 0.4; fw.update(x.L + 0.35, 1); grade.flash.value = 0.04 * Math.max(0, Math.sin(x.L * 9));
    camPath(x, egP(14, 3.2, -16), egP(13, 3.6, -15), V(-6, 30, -32), V(-6, 34, -34), 56); need(x, () => V(-10, 52, -40), 'fogos', { noOcc: true }); x.noBg = true; return s; });
  // 71.97 "holofotes." — three searchlights snap on and sweep the black sky
  at(71.97, 'holofotes', x => { const s = W_; dark(V(0, 0, 0)); WU.sls.forEach((sl, i) => { const on = seg(x.L, 0.04 + i * 0.12, 0.1 + i * 0.12); sl.on(on); sl.aim(0.75 + 0.12 * Math.sin(x.t * 1.4 + i), [-0.4, 0.5, 2.4][i] + 0.35 * Math.sin(x.t * 1.1 + i * 2)); });
    camPath(x, V(2, 2.6, -29), V(2.4, 2.8, -27.5), V(0, 18, 6), V(0, 22, 6), 58); if (x.L < 0.45) need(x, () => PL.sl[1].clone().add(V(0, 2, 0)), 'holofote', { noOcc: true, box: [-0.95, 0.95, -1.0, 0.98] }); x.noBg = true; return s; });
  // 72.96 "O prefeito fez até um discurso para o céu." — the mayor at his podium, arms wide, shouting at the sky into the mic; camera tilts up to the black sky on "céu"
  at(72.96, 'discurso', x => { const s = W_; const T_ = x.t; dark(PL.podium); const pz = PL.podium; wput(x, PREF, pz.x - 1.9, pz.z, Math.PI / 2); alive(PREF, T_); pose15(PREF, 'armsOpen', gestW(x.L, 0.3, 9, 0.35), T_); talk(PREF, T_); PREF.head.rotation.x -= 0.35; PREF.setFace({ eyes: 'wide', mouth: 'open', browUp: 0.6 }); PREF.allowObst = new Set(['podio']);
    WU.sls.forEach((sl, i) => { sl.on(1); sl.aim(0.8 + 0.1 * Math.sin(x.t + i), [-0.4, 0.5, 2.4][i]); }); const tl = eio(seg(x.L, 1.45, 2.25)); camPath(x, V(pz.x + 9.5, 3.4, pz.z - 4.2), V(pz.x + 8.2, 3.6, pz.z - 3.6), V(pz.x - 1.6, 5.2, pz.z), V(pz.x - 1.8, 5.6 + 9 * tl, pz.z), 50);
    if (tl < 0.12) needH(x, PREF); else PREF.noFrame = true; return s; });
  // 75.25 "Nada." — the dark plaza from above: the beams flicker out, the crowd hangs its head
  at(75.25, 'nada', x => { const s = W_; dark(V(0, 0, 0)); crowd(x, s, 'pack'); WU.sls.forEach((sl, i) => { sl.on(1 - seg(x.L, 0.05 + i * 0.1, 0.2 + i * 0.1)); sl.aim(0.8, [-0.4, 0.5, 2.4][i]); }); camPath(x, egP(12, 24, -16), egP(13, 26, -17.5), V(2, 0, 0), V(2, 0, 0), 50); need(x, () => egP(0, 2, 0), 'praca', { noOcc: true }); return s; });
  // 75.86 "E a minha galinha ficou o tempo todo" — the backyard at night: the hen on top of a fence post, perfectly still, facing east; HIM sitting on the grass watching her
  at(75.86, 'ficou', x => { const s = W_; const T_ = x.t; dark(HP); hen(x, s, HP.x, HP.z, Math.PI / 2, { still: true, look: [0, 0.05] }, { y: 2.6, allowObst: new Set(['cerca']) }); put(x, s, N, HP.x - 4.6, HP.z + 3.0, 2.1); sit15(N, 0.3, 1); N.root.updateMatrixWorld(true); handTo(N, 'R', N.torso.localToWorld(V(-0.5, 1.2, 1.4)), 1); handTo(N, 'L', N.torso.localToWorld(V(0.5, 1.2, 1.4)), 1); alive(N, T_, 0.5); N.setFace({ eyes: 'tired', mouth: 'flat' });
    const lp = P.lamp; lp.intensity = 30; lp.distance = 16; lp.position.set(HP.x - 6, 7, HP.z + 6); s.add(lp);
    camPath(x, V(HP.x - 2.6, 3.9, HP.z + 16.5), V(HP.x - 2.3, 3.7, HP.z + 14.6), V(HP.x - 2.15, 2.8, HP.z + 1), V(HP.x - 2.15, 2.9, HP.z + 0.8), 50); needH(x, N); needB(x, HEN); return s; });
  // 77.86 "olhando para o horizonte." — behind the hen: she stares at the dark horizon, the hill a black silhouette against the night sky
  at(77.86, 'horizonte', x => { const s = W_; dark(HP); hen(x, s, HP.x, HP.z, Math.PI / 2, { still: true, look: [0, 0.05] }, { y: 2.6, allowObst: new Set(['cerca']) }); camPath(x, V(HP.x - 4.6, 4.6, HP.z - 2.6), V(HP.x - 3.4, 4.2, HP.z - 1.8), V(HP.x + 30, 5.5, HP.z + 15), V(HP.x + 30, 5.5, HP.z + 15), 46);
    x.focus = 4.5; needB(x, HEN); return s; });
  // 79.04 "Ela sempre fazia isso." — FLASHBACK (warm): the same post on an ordinary morning, the hen watching the same spot while HIM yawns by the coop
  const dawnFB = (p) => { sunAt(p, 0.1); tint(1.04, 1.0, 0.96); grade.vig.value = 0.6; grade.sat.value = 1.35; };
  at(79.04, 'sempre', x => { const s = W_; const T_ = x.t; dawnFB(HP); hen(x, s, HP.x, HP.z, Math.PI / 2, { look: [0, 0.05], tilt: 0.1 * Math.sin(T_ * 1.3) }, { y: 2.6, allowObst: new Set(['cerca']) }); wput(x, N, HP.x - 3.8, HP.z - 3.4, 1.0); alive(N, T_); pose15(N, 'stretch', gestW(x.L, 0.2, 9, 0.4), T_, { face: false }); N.setFace({ eyes: 'closed', mouth: 'o' });
    camPath(x, V(HP.x - 15.5, 4.4, HP.z + 5.2), V(HP.x - 14.0, 4.4, HP.z + 4.8), V(HP.x - 1.9, 3.0, HP.z - 1.7), V(HP.x - 1.9, 3.1, HP.z - 1.7), 50); needH(x, N); needB(x, HEN); return s; });
  // 80.52 "Todo dia," — the calendar pages fly by, day after day
  at(80.52, 'tododia', x => { const D = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM', 'SEG']; const f = x.L / 0.17; const i = Math.min(D.length - 2, Math.floor(f)); const s = QTO; const cal = s.userData.cal; cal.set(DAY(D[i], ['#e8283a', '#2a62d8', '#3ab04a', '#8a3ad8', '#e8743a'][i % 5]), DAY(D[i + 1], ['#e8283a', '#2a62d8', '#3ab04a', '#8a3ad8', '#e8743a'][(i + 1) % 5]), eio(f - Math.floor(f)));
    const P0 = QT.cal.clone().add(V(0, -0.1, 0.55)); camPath(x, P0.clone().add(V(-0.6, -0.4, 9.8)), P0.clone().add(V(0.4, 0, 8.4)), P0, P0, 40); x.noBg = true; need(x, () => P0.clone(), 'calendario', { noOcc: true }); return s; });
  // 81.38 "às cinco e meia da manhã," — the alarm clock on the nightstand: 05:30 blinking, rattling; blue dawn light at the window
  at(81.38, 'cincoemeia', x => { const s = QTO; const a = P.alarm; s.add(a); a.position.copy(QT.clock).add(V(0.2, 0, 0.1)); a.rotation.set(0, 0.25 + 0.05 * Math.sin(x.t * 47), 0.03 * Math.sin(x.t * 53)); a.set('05:30', Math.sin(x.t * 9) > -0.3 ? 1 : 0.25); tint(0.85, 0.92, 1.12);
    const P0 = QT.clock.clone().add(V(0.2, 0.8, 0.1)); camPath(x, P0.clone().add(V(2.2, 1.2, 8.0)), P0.clone().add(V(1.4, 0.9, 6.0)), P0, P0, 40, { punch: 0.25, pk: 0.08 }); x.noBg = true; need(x, () => P0.clone(), 'despertador', { noOcc: true }); return s; });
  // 82.50 "ela acordava" — dawn (flashback warm): the hen steps out of the coop door and stretches a wing
  at(82.50, 'acordava', x => { const s = W_; const T_ = x.t; dawnFB(YD.coop); const c0 = YD.coop; const wk = seg(x.L, 0.0, 0.7); hen(x, s, c0.x + 1.9 + 2.0 * eio(wk), c0.z, Math.PI / 2, { walk: wk < 1 ? 1 : 0, phase: T_ * 9, wing: Math.sin(Math.PI * seg(x.L, 0.7, 1.15)), stretch: 0.5 * Math.sin(Math.PI * seg(x.L, 0.7, 1.15)) }, { allowObst: new Set(['galinheiro']) });
    camPath(x, V(c0.x + 9.5, 2.6, c0.z + 4.6), V(c0.x + 8.5, 2.5, c0.z + 4.0), V(c0.x + 2.6, 1.8, c0.z), V(c0.x + 3.2, 1.8, c0.z), 46); needB(x, HEN); return s; });
  // 83.67 "e ficava olhando para o mesmo lugar," — on the post again, the camera circles her; she never takes her eyes off the east
  at(83.67, 'mesmolugar', x => { const s = W_; dawnFB(HP); hen(x, s, HP.x, HP.z, Math.PI / 2, { still: true, look: [0, 0.05] }, { y: 2.6, allowObst: new Set(['cerca']) }); const a = -0.9 + 1.1 * eio(x.u); const R = 7.5;
    camAt(x, V(HP.x + Math.sin(a) * R * 0.6 + 2, 3.8, HP.z + Math.cos(a) * R), V(HP.x, 3.6, HP.z), 44); needB(x, HEN); return s; });
  // 85.67 "esperando." — her face in profile against the sky, a slow head tilt
  at(85.67, 'esperando', x => { const s = W_; const T_ = x.t; dawnFB(HP); hen(x, s, HP.x, HP.z, Math.PI / 2, { still: true, tilt: 0.3 * eio(seg(x.L, 0.2, 0.7)), look: [0, 0.05] }, { y: 2.6, allowObst: new Set(['cerca']) }); bShot(x, HEN, 3.2, -1.25, 0.02, 40, { push: 0.1, dy: -0.15 }); x.focus = 3.0; needB(x, HEN); return s; });
  // 86.46 "Ninguém nunca tinha ouvido ela cantar," — pátio: two kids lean in, a hand cupped behind the ear… the hen on the bench stays silent ("?")
  at(86.46, 'cantar', x => { const s = W_; const T_ = x.t; sunAt(PT.c); const t1 = PT.t1; hen(x, s, t1.x, t1.z + 2.3, Math.PI, { look: [0.3 * Math.sin(T_ * 1.5), 0] }, { y: SC.seat, allowObst: new Set(['banco']) });
    wput(x, K2, t1.x - 2.2, t1.z + 4.2, 2.3); wput(x, K4, t1.x + 2.2, t1.z + 4.3, -2.3); for (const [c, sd] of [[K2, 'L'], [K4, 'R']]) { alive(c, T_); c.torso.rotation.x += 0.25; c.root.updateMatrixWorld(true); handTo(c, sd, c.head.localToWorld(V(sd === 'L' ? 0.95 : -0.95, 0.7, -0.1)), gestW(x.L, 0.2, 9, 0.35)); c.setFace({ eyes: 'normal', mouth: 'smallo', browUp: 0.8 }); }
    qq(x, s, K2, 1.2, 1.2); camPath(x, V(t1.x + 1.0, 4.4, t1.z + 13.8), V(t1.x + 0.6, 4.2, t1.z + 12.4), V(t1.x, 2.8, t1.z + 3.2), V(t1.x, 2.9, t1.z + 3.2), 48); needH(x, K2); needH(x, K4); needB(x, HEN); return s; });
  // 88.66 "porque galinha não canta." — the friend shrugs and shakes his head; the hen pecks at the ground beside him
  at(88.66, 'naocanta', x => { const s = W_; const T_ = x.t; sunAt(PT.c); wput(x, AMI, PT.c.x - 1, PT.c.z + 5, Math.PI + 0.3); alive(AMI, T_); pose15(AMI, 'shrug', gestW(x.L, 0.15, 9, 0.35), T_); headShake(AMI, x.L, gestW(x.L, 0.6, 1.4, 0.2)); AMI.setFace({ eyes: 'closed', mouth: 'smile', browUp: 0.6 });
    faceShot(x, AMI, 8.5, 0.15, 0.0, 44, { push: 0.12, orb: -0.05 }); needH(x, AMI); return s; });
