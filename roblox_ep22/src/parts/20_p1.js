  // ======================= PART 1 (0 – 27.0 s) =======================
  // 0.00 "Neste mundo," — HIM walks toward us across the sunny plaza; behind him people with little pink thought balloons over their heads
  at(0.0, 'abertura', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 4)); wput(x, N, 1.0, 7.0, Math.PI); walkPath(N, x.L, 0, 1.3, [1.0, 7.0], [1.0, 3.4]); alive(N, T_); const g = gestW(x.L, 0.3, 9, 0.35); pose15(N, 'armsOpen', g * 0.8, T_); face(N, g > 0.3 ? { eyes: 'happy', mouth: 'grin' } : { eyes: 'normal', mouth: 'smile' }, T_);
    wput(x, K3, 9.5, 14.5, -2.6); wput(x, K4, 13.6, 17.2, -2.2); wput(x, K1, -9.0, 15.0, 2.6); for (const [c, i] of [[K3, 0], [K4, 1], [K1, 2]]) { alive(c, T_, 1, i); face(c, { eyes: 'happy', mouth: 'smile', blush: 0.6 }, T_, i); c.noFrame = true; }
    crowdThoughts(x, s, [headP(K3), headP(K4), headP(K1)], 0.1, { sz: 0.42, dy: 1.7 });
    shot(x, headP(N, -1.4), V(-0.15, 0.05, -1), 12.0, 46, { push: 0.14, orb: 0.06, punch: 0.25, pk: 0.06 }); needH(x, N); return s; });
  // 0.97 "quando alguém gosta de você," — by the fountain: a girl looks at a boy, hands at her chest, blushing; a heart thought pops over her
  const GA = V(-5.4, 0, 4.6), GB = V(-0.8, 0, 4.6);
  const couple = (x, T_, o = {}) => { wput(x, K1, GA.x, GA.z, Math.PI / 2 + 0.75); wput(x, K2, GB.x, GB.z, -Math.PI / 2 - 0.75); alive(K1, T_, 1, 1); alive(K2, T_, 1, 2); return [K1, K2]; };
  at(0.97, 'gosta', x => { const s = W_; const T_ = x.t; sunAt(V(-4, 0, 1)); couple(x, T_); const g = gestW(x.L, 0.15, 9, 0.4); pose15(K1, 'heart', g, T_); K1.head.rotation.z += 0.16 * g; face(K1, { eyes: 'happy', mouth: 'smile', blush: 0.4 + 0.5 * g }, T_); face(K2, { eyes: 'normal', mouth: 'smile' }, T_, 3); K2.noFrame = x.L < 0.0;
    thought(x, s, 0, headP(K1, 2.2).add(V(0.4, 0, 0.3)), '<3', 0.45, { side: -1, sz: 0.62 }); hearts(x, s, headP(K1, 0.6), sm(seg(x.L, 0.3, 0.8)), 1.0);
    shot(x, headP(K1, -0.7).lerp(headP(K2, -0.7), 0.42), V(0.55, 0.06, -1), 15.0, 46, { push: 0.12, orb: -0.05 }); needH(x, K1); needH(x, K2); return s; });
  // 2.55 "você escuta os pensamentos dessa pessoa." — the boy: pink rings flow from her into his head; the balloon says what she thinks; he blushes
  at(2.55, 'escuta', x => { const s = W_; const T_ = x.t; sunAt(V(-4, 0, 1)); couple(x, T_); pose15(K1, 'heart', 1, T_); face(K1, { eyes: 'happy', mouth: 'smile', blush: 0.9 }, T_); K1.head.rotation.z += 0.16;
    const k = sm(seg(x.L, 0.15, 0.6)); voiceIn(x, s, K2, k * (1 - sm(seg(x.L, 1.9, 2.4))), { dir: V(-1, 0.25, -0.2), dist: 1.7 }); const hear = x.L > 0.9; face(K2, hear ? { eyes: x.L > 1.5 ? 'happy' : 'shock', mouth: x.L > 1.5 ? 'smile' : 'o', blush: sm(seg(x.L, 1.2, 1.8)) } : { eyes: 'normal', mouth: 'smile' }, T_, 3); if (hear) startle(K2, x.L, 0.9, 0.5); lookTo(K2, headP(K1), 0.5);
    thought(x, s, 0, headP(K1, 2.2).add(V(0.5, 0, 0.4)), 'ELE É TÃO FOFO', 0.0, { side: -1, heart: true, sz: 0.68 });
    shot(x, headP(K2, -0.3).lerp(headP(K1, 1.2), 0.3), V(-0.45, 0.05, -1), 11.0, 44, { push: 0.16, orb: 0.05, punch: 0.82, pk: 0.08 }); needH(x, K2); K1.noFrame = true; return s; });
  // 5.00 "Hoje de manhã," — the clock tower in the morning sun: 7:00, LED BOM DIA; camera cranes up
  at(5.0, 'manha', x => { const s = W_; sunAt(V(0, 0, 8)); WU.setClock(6, 58 + 2 * sm(seg(x.L, 0.1, 0.6))); led('BOM DIA', '07:00'); camPath(x, V(3.6, 5.0, -11), V(2.2, 6.6, -5.5), V(0, 9.4, 12), V(0, 10.2, 12), 46, { punch: 0.45, pk: 0.08 }); needV(x, V(0, 8.4, 9.4), 'led'); return s; });
  // breakfast kitchen: HIM on his chair facing +z, the bowl and the milk glass in front of him
  const KIT = (x, s, T_, o = {}) => { put(x, s, N, AK.chair.x, AK.chair.z, 0); sit15(N, SC.seat, 1); N.allowObst = new Set(['cadeira', 'mesa']); alive(N, T_); const b = P.bowl; s.add(b); b.position.set(-0.35, SC.table + 0.02, 0.75); b.scale.setScalar(0.9); const m = P.milk; s.add(m); m.position.set(1.05, SC.table + 0.02, 0.7); s.userData.jar.visible = false; return N; };
  // 5.93 "uma voz começou a falar na minha cabeça," — at the breakfast table: pink rings slide into his head; he startles and grabs his head, looking around
  at(5.93, 'voz', x => { const s = COZ; const T_ = x.t; KIT(x, s, T_); if (x.L < 0.4) lap(N, 1); const k = sm(seg(x.L, 0.1, 0.5)); voiceIn(x, s, N, k, { dir: V(-1, 0.4, 0.6), dist: 1.8 }); const g = gestW(x.L, 0.65, 9, 0.35); pose15(N, 'handsHead', g, T_); if (x.L > 0.45) startle(N, x.L, 0.45, 0.6);
    N.head.rotation.y += 0.45 * Math.sin((x.L - 0.9) * 4.2) * sm(seg(x.L, 0.9, 1.3)); face(N, x.L > 0.45 ? { eyes: 'shock', mouth: 'o', sweat: sm(seg(x.L, 1.0, 1.5)) } : { eyes: 'normal', mouth: 'smile' }, T_);
    faceShot(x, N, 7.4, 0.3, 0.06, 44, { push: 0.14, orb: -0.06, punch: 0.45, pk: 0.1, dy: -0.6 }); needH(x, N); return s; });
  // 8.10 "e ela acha que eu sou lindo." — a pink balloon pops beside him: ELE É LINDO <3 ; he goes red, shy smile, hearts
  at(8.10, 'lindo', x => { const s = COZ; const T_ = x.t; KIT(x, s, T_); lap(N, 1); voiceIn(x, s, N, 0.6, { dir: V(-1, 0.4, 0.6), dist: 1.8 }); thought(x, s, 1, headP(N, 2.5).add(V(0.3, 0, 0.3)), 'ELE É LINDO', 0.15, { side: -1, heart: true, sz: 0.62 });
    const r = sm(seg(x.L, 0.95, 1.4)); face(N, r > 0.1 ? { eyes: 'squeeze', mouth: 'wavy', blush: r } : { eyes: 'wide', mouth: 'smallo', blush: 0.2 }, T_); N.head.rotation.z += 0.14 * r; N.head.rotation.x += 0.12 * r; hearts(x, s, headP(N, 0.6), r, 1.1);
    faceShot(x, N, 8.6, -0.25, 0.08, 46, { push: 0.12, orb: 0.05, punch: 1.08, pk: 0.12, dy: 0.2 }); needH(x, N); return s; });
  // 10.05 "Aqui, isso é normal." — high over the plaza: people everywhere with little pink balloons popping over their heads
  const PL = [[K1, -8, 2.5], [K2, -3.2, 5.5], [K3, 6, 2], [K4, 10.5, 4.5], [POPG, 13, -3], [NOVA, -14.5, -3], [MAE, 15, -12]];
  at(10.05, 'normal', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, -4)); PL.forEach(([c, px, pz], i) => { wput(x, c, px, pz, (i % 2 ? -1 : 1) * 0.6 + (pz < -5 ? Math.PI : 0)); alive(c, T_, 1, i); face(c, { eyes: 'happy', mouth: 'smile', blush: 0.5 }, T_, i); c.noFrame = true; });
    walkPath(K1, x.L, 0, x.d + 0.5, [-8, 2.5], [-9.5, 0.0]); walkPath(K3, x.L, 0, x.d + 0.5, [6, 2], [7.8, -0.2]); crowdThoughts(x, s, PL.map(([c]) => headP(c)), 0.05, { sz: 0.4, dy: 1.7, stag: 0.12 });
    camPath(x, V(11.8, 6.2, 17.5), V(11.2, 5.7, 16.0), V(8.2, 3.8, 2.6), V(8.0, 3.8, 2.6), 50); return s; });
  // 11.48 "O garoto mais popular da escola" — in front of the school: he walks out toward us, cool; two girls behind him watching with hearts
  const SCH = V(44, 0, 66);
  at(11.48, 'popular', x => { const s = W_; const T_ = x.t; sunAt(SCH); wput(x, POPB, 46.6, 66, -Math.PI / 2); walkPath(POPB, x.L, 0, x.d + 0.4, [46.6, 66], [43.4, 66], { stride: 2.3 }); alive(POPB, T_); face(POPB, { eyes: 'smug', mouth: 'smirk' }, T_); POPB.head.rotation.z += 0.08;
    for (const [c, pz, i] of [[POPG, 63.2, 0], [K4, 68.8, 1]]) { wput(x, c, 51.2, pz, -Math.PI / 2 + (pz < 66 ? -0.5 : 0.5)); alive(c, T_, 1, i); pose15(c, 'heart', gestW(x.L, 0.2 + i * 0.2, 9), T_); face(c, { eyes: 'happy', mouth: 'smile', blush: 0.8 }, T_, i); c.noFrame = true; hearts(x, s, headP(c, 0.5), 0.8, 0.8); }
    camPath(x, V(33.0, 3.2, 64.6), V(34.5, 3.4, 65.0), headP(POPB, -1.6), headP(POPB, -1.4), 46); needH(x, POPB); return s; });
  // 13.24 "anda de fone o dia inteiro," — close orbit on the headphones: music notes, he nods to the beat
  at(13.24, 'fone', x => { const s = W_; const T_ = x.t; sunAt(SCH); wput(x, POPB, 44.8, 66, -Math.PI / 2 - 0.3); alive(POPB, T_); nod(POPB, T_, 1.4, 1.8); POPB.torso.rotation.z += 0.05 * Math.sin(T_ * 5.6); face(POPB, { eyes: 'closed', mouth: 'smile' }, T_);
    POPB.root.updateMatrixWorld(true); const cup = POPB.head.localToWorld(V(0.9, 0.62, 0.02)); notes(x, s, cup, V(0, 0, 1), 1, 0, '#ffd040');
    faceShot(x, POPB, 6.6, 0.15 - 0.25 * x.u, 0.1, 42, { dy: -0.15, push: 0.12 }); needH(x, POPB); return s; });
  // 14.94 "porque escuta 30 pessoas ao mesmo tempo." — thirty tiny pink balloons pop all around him; he presses the headphones, overwhelmed
  at(14.94, 'trinta', x => { const s = W_; const T_ = x.t; sunAt(SCH); wput(x, POPB, 44.8, 66, -Math.PI / 2 - 0.2); alive(POPB, T_); const g = gestW(x.L, 0.35, 9, 0.3); pose15(POPB, 'handsHead', g, T_); headShake(POPB, T_, 0.25 * g); face(POPB, g > 0.3 ? { eyes: 'squeeze', mouth: 'grimace', sweat: 1 } : { eyes: 'wide', mouth: 'smallo' }, T_);
    const c0 = POPB.root.position; const pts = []; for (let i = 0; i < 30; i++) { const a = i * 2.399, r = 3.4 + (i % 5) * 0.8; pts.push(V(c0.x + 1.2 + Math.abs(Math.sin(a)) * r * 0.7, 2.4 + (i % 7) * 1.0, c0.z + Math.cos(a) * r * 1.1)); } crowdThoughts(x, s, pts, 0.1, { sz: 0.36, dy: 0, stag: 0.045 });
    shot(x, headP(POPB, -0.6), V(-1, 0.12, -0.15), 13.5, 48, { push: 0.1, orb: 0.05, punch: 0.58, pk: 0.14 }); needH(x, POPB); return s; });
  // 17.42 "O prefeito" — the mayor waving from the town-hall balcony, low angle
  const BAL = V(-58.6, 8.4, -40);
  const mayor = (x, T_) => { wput(x, PREF, BAL.x, BAL.z, Math.PI / 2, BAL.y); PREF.allowObst = new Set(['prefeitura', 'sacada']); alive(PREF, T_); return PREF; };
  at(17.42, 'prefeito', x => { const s = W_; const T_ = x.t; sunAt(V(-50, 0, -40)); mayor(x, T_); pose15(PREF, 'waveR', gestW(x.L, 0.05, 9, 0.3), T_); PREF.armR.piv.rotation.z -= 0.25 * Math.sin(T_ * 9) * cl(x.L * 3); face(PREF, { eyes: 'happy', mouth: 'grin' }, T_);
    camPath(x, V(-46.5, 4.6, -36.5), V(-48.0, 5.4, -37.5), headP(PREF, -1.2), headP(PREF, -0.9), 44); needH(x, PREF); return s; });
  // 18.16 "não escuta ninguém," — close: he looks left and right; an EMPTY balloon "..." over him; his smile fades
  at(18.16, 'ninguem', x => { const s = W_; const T_ = x.t; sunAt(V(-50, 0, -40)); mayor(x, T_); PREF.head.rotation.y += 0.5 * Math.sin(x.L * 3.4); const sd = sm(seg(x.L, 0.4, 0.8)); face(PREF, sd > 0.5 ? { eyes: 'sad', mouth: 'frown' } : { eyes: 'normal', mouth: 'smile' }, T_); PREF.torso.rotation.x += 0.1 * sd;
    thought(x, s, 2, headP(PREF, 0.9).add(V(0, 0, 1.9)), '...', 0.2, { side: 1, sz: 0.45 }); faceShot(x, PREF, 7.4, 0.15, -0.12, 44, { push: 0.14, orb: -0.05, dy: 0.5 }); needH(x, PREF); return s; });
  // 19.18 "e a cidade inteira sabe." — down on the square people laugh and point up at the balcony
  at(19.18, 'cidade', x => { const s = W_; const T_ = x.t; sunAt(V(-46, 0, -40)); const G3 = [[K2, -44.5, -42.6], [K3, -41.5, -39.8], [K4, -45.5, -37.2]]; G3.forEach(([c, px, pz], i) => { wput(x, c, px, pz, -Math.PI / 2 + (pz + 40) * 0.06); alive(c, T_, 1, i); const g = gestW(x.L, 0.1 + i * 0.12, 9);
      pose15(c, i === 1 ? 'pointAt' : 'laugh', g, T_); c.head.rotation.x -= 0.25; face(c, { eyes: 'happy', mouth: 'laugh' }, T_, i); c.hip.position.y += 0.08 * Math.abs(Math.sin(T_ * 9 + i)); });
    camPath(x, V(-56.5, 4.0, -41.2), V(-55.5, 4.3, -40.4), V(-43.6, 4.6, -39.8), V(-43.6, 4.8, -39.8), 58); for (const [c] of G3) needH(x, c); return s; });
  // 21.02 "E a professora de português" — the classroom: she writes PORTUGUÊS on the board and turns to us smiling
  const TPOS = V(5.0, 0, -9.7);
  at(21.02, 'professora', x => { const s = AULA; const T_ = x.t; board(['PORTUGUÊS'], sm(seg(x.L, 0.0, 0.7))); put(x, s, PROF, TPOS.x, TPOS.z, mix(Math.PI * 0.82, -0.25, sm(seg(x.L, 0.4, 0.85)))); alive(PROF, T_); const g = 0;
    if (x.L < 0.5) { PROF.root.updateMatrixWorld(true); handTo(PROF, 'R', V(3.6 - 1.2 * sm(seg(x.L, 0, 0.45)), 6.2 + 0.2 * Math.sin(T_ * 14), -11.0), 1 - sm(seg(x.L, 0.35, 0.5))); } face(PROF, x.L > 0.6 ? { eyes: 'happy', mouth: 'grin' } : { eyes: 'normal', mouth: 'smile' }, T_);
    camPath(x, V(10.5, 5.2, 3.0), V(9.0, 5.0, 0.6), V(2.0, 5.6, -10.4), headP(PROF, -0.8), 48); needH(x, PROF); if (x.L < 0.6) needV(x, BOARD.clone(), 'lousa'); x.noBg = true; return s; });
  // teachers' room: she and the principal behind the long table, facing us
  const TR = (x, T_) => { const s = PROFS; put(x, s, PROF, -2.5, -3.7, 0.25); put(x, s, DIRT, 2.5, -3.7, -0.25); alive(PROF, T_, 1, 1); alive(DIRT, T_, 1, 2); const cal = P.bigCal; s.add(cal); cal.position.set(6.2, 7.6, -8.5); cal.scale.setScalar(0.55); return s; };
  // 22.46 "ouve os pensamentos do diretor" — a pink balloon over the principal (ELA É UM SONHO <3), the rings slide into HER head; she freezes, eyes to the side
  at(22.46, 'diretor', x => { const s = TR(x, x.t); const T_ = x.t; P.bigCal.set({ top: 'ANO', big: '2026' }, null, 0); face(DIRT, { eyes: 'happy', mouth: 'smile', blush: 0.7 }, T_, 2); DIRT.head.rotation.z -= 0.12; lookTo(DIRT, headP(PROF), 0.6); pose15(DIRT, 'heart', gestW(x.L, 0.1, 9), T_);
    thought(x, s, 0, headP(DIRT, 2.1).add(V(0.6, 0, 0.5)), 'ELA É UM SONHO', 0.2, { side: -1, heart: true, sz: 0.66 }); voiceIn(x, s, PROF, sm(seg(x.L, 0.3, 0.7)), { dir: V(1, 0.3, 0.4), dist: 1.7 });
    face(PROF, x.L > 0.7 ? { eyes: 'wide', mouth: 'flat', look: [0.6, 0], sweat: sm(seg(x.L, 1.0, 1.4)) } : { eyes: 'normal', mouth: 'smile' }, T_); if (x.L > 0.7) startle(PROF, x.L, 0.7, 0.4);
    shot(x, headP(PROF, -0.6).lerp(headP(DIRT, -0.6), 0.5), V(0.05, 0.08, 1), 13.4, 52, { push: 0.12, orb: 0.05 }); needH(x, PROF); needH(x, DIRT); return s; });
  // 24.00 "desde 2019." — the wall calendar flips back: 2026 -> 2019
  at(24.0, 'desde', x => { const s = TR(x, x.t); PROF.noFrame = DIRT.noFrame = true; PROF.noQA = DIRT.noQA = true; const k = eio(seg(x.L, 0.25, 0.65)); P.bigCal.set({ top: 'ANO', big: '2026' }, { top: 'DESDE', big: '2019', band: '#2a62d8' }, k); const c = V(6.2, 7.2, -8.3);
    camPath(x, c.clone().add(V(-1.6, -0.6, 8.6)), c.clone().add(V(-0.6, -0.2, 6.0)), c.clone().add(V(-0.3, 0, 0)), c.clone(), 42, { punch: 0.55, pk: 0.1 }); needV(x, c, 'calendario'); x.noBg = true; return s; });
  // 25.86 "Ela finge que não." — she sips her coffee looking away, whistling; he keeps staring at her, love-struck
  at(25.86, 'finge', x => { const s = TR(x, x.t); const T_ = x.t; P.bigCal.set({ top: 'DESDE', big: '2019', band: '#2a62d8' }, null, 0); PROF.root.rotation.y = 0.45; face(PROF, { eyes: 'closed', mouth: 'smallo', sweat: 0.8 }, T_); PROF.head.rotation.y += 0.35; PROF.head.rotation.x -= 0.12; PROF.head.rotation.z += 0.05 * Math.sin(T_ * 4);
    pose15(PROF, 'behind', 1, T_); face(DIRT, { eyes: 'happy', mouth: 'smile', blush: 0.9 }, T_, 2); lookTo(DIRT, headP(PROF), 0.8); hearts(x, s, headP(DIRT, 0.6), 0.9, 0.9); dots(x, s, PROF, 0.3, 1.2);
    faceShot(x, PROF, 7.2, -0.15, 0.05, 44, { push: 0.15, orb: -0.06, dy: -0.4 }); needH(x, PROF); DIRT.noFrame = true; return s; });
