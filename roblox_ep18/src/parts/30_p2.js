  // ======================= PART 2 (27.7 – 58.7 s) =======================
  // ceremony cameras live in the +x/-z quadrant of the pedestal (the crowd ring leaves that side open)
  const EG = PL.egg; const egP = (dx, dy, dz) => V(EG.x + dx, dy, EG.z + dz);
  const crowd = (x, s, mode = 'cheer', amt = 1) => { const c = WU.crowdPlaza; s.add(c); c.update(x.t, mode, amt); };
  // street where the animals fall asleep (avenue, z ~110)
  const ST = { dra: [-7.5, 101, 0.35], gri: [8.5, 107, -0.5], cer: [-7, 121, 0.7], owl: [8, 124, -0.35] };
  const sleepers = (x, s, k = 1, o = {}) => { const T_ = x.t; const [dx, dz, dr] = ST.dra; bput(x, s, DRA, dx, dz, dr, { tolUp: 0.3, settle: true }); DRA.pose({ t: T_, sleep: o.dra ?? k });
    const [gx, gz, gr] = ST.gri; bput(x, s, GRI, gx, gz, gr, { settle: true }); GRI.pose({ t: T_, sleep: o.gri ?? k }); const [cx, cz, cr] = ST.cer; bput(x, s, CER, cx, cz, cr, { settle: true }); CER.pose({ t: T_, sleep: o.cer ?? k });
    const [ox, oz, or] = ST.owl; bput(x, s, OWL, ox, oz, or, { settle: true }); OWL.pose({ t: T_, sleep: o.owl ?? k }); };
  const spellTint = (k = 1) => { tint(1 + 0.02 * k, 1 - 0.12 * k, 1 + 0.12 * k); grade.vig.value = 0.3 + 0.35 * k; };
  // 27.73 "No meu aniversário," — the plaza in party mode: balloons, confetti, the crowd cheering; HIM jumps beside his egg on the pedestal
  at(27.73, 'festa', x => { const s = W_; const T_ = x.t; sunAt(EG); crowd(x, s, 'cheer', 0.6); eggOn(x, s, { wob: 0.1 }); wput(x, N, EG.x + 2.9, EG.z - 1.9, 2.2); alive(N, T_); pose15(N, 'cheer', gestW(x.L, 0.15, 9, 0.35), T_); N.hip.position.y += 0.3 * Math.abs(Math.sin(T_ * 6)) * gestW(x.L, 0.15, 9, 0.35); N.setFace({ eyes: 'happy', mouth: 'mega', grin: 1 });
    confetti(x, s, egP(0, 0, 0), 1, 8, 10); camPath(x, egP(9.5, 4.2, -9.5), egP(8.0, 4.4, -8.0), egP(1.4, 4.2, -0.8), egP(1.4, 4.4, -0.8), 48); needH(x, N); needP(x, P.egg, 'ovo', 0.8); return s; });
  // 29.20 "a cidade inteira foi ver" — crane down over the whole plaza packed around the pedestal
  at(29.20, 'cidadeinteira', x => { const s = W_; sunAt(EG); crowd(x, s, 'pack'); eggOn(x, s, {}); wput(x, N, EG.x + 2.9, EG.z - 1.9, 2.2); alive(N, x.t); N.setFace({ eyes: 'happy', mouth: 'smile' }); N.noFrame = true;
    camPath(x, V(25, 31, -16), V(22, 23, -13), egP(-1, 0, 2), egP(0, 1.5, 1), 52); needP(x, P.egg, 'ovo', 0.8); return s; });
  // 30.61 "o meu ovo abrir." — HIM hands clasped next to the egg, which rocks gently
  at(30.61, 'abrir', x => { const s = W_; const T_ = x.t; sunAt(EG); crowd(x, s, 'pack'); eggOn(x, s, { wob: 0.35 }); wput(x, N, EG.x + 2.35, EG.z + 2.55, -2.4); alive(N, T_); pose15(N, 'promise', 0.0, T_); handTo(N, 'R', N.torso.localToWorld(V(-0.12, 1.0, 1.05)), 1); handTo(N, 'L', N.torso.localToWorld(V(0.12, 1.0, 1.05)), 1); N.setFace({ eyes: 'wide', mouth: 'smallo', browUp: 0.6 }); lookTo(N, egP(0, 3.2, 0), 0.8);
    camPath(x, egP(8.3, 4.2, -7.9), egP(7.3, 4.2, -6.9), egP(1.25, 3.8, 1.35), egP(1.25, 3.9, 1.35), 44); needH(x, N); needP(x, P.egg, 'ovo', 0.8); return s; });
  // 31.64 "Ele rachou," — close: a crack zig-zags across the shell (on "rachou"), a puff of shell dust
  at(31.64, 'rachou', x => { const s = W_; sunAt(EG); crowd(x, s, 'pack'); const k = eo(seg(x.L, 0.12, 0.5)); eggOn(x, s, { wob: 0.25 + 0.4 * (1 - seg(x.L, 0.15, 0.6)), crack: 0.15 + 0.6 * k }); puff(x, s, egP(0, 3.4, 0.4), seg(x.L, 0.15, 0.9), 0.5, { col: '#fff6e0', amt: 0.6 }); shake(x, 0.025 * seg(x.L, 0.15, 0.2) * (1 - seg(x.L, 0.3, 0.6)));
    camPath(x, egP(3.4, 3.4, -3.4), egP(2.6, 3.4, -2.6), egP(0, 3.2, 0), egP(0, 3.25, 0), 40, { punch: 0.15, pk: 0.12 }); x.focus = 3.6; needP(x, P.egg, 'ovo', 0.8); return s; });
  // 32.78 "tremeu" — the egg shakes hard; HIM and the friend lean in, eyes huge
  at(32.78, 'tremeu', x => { const s = W_; const T_ = x.t; sunAt(EG); crowd(x, s, 'pack'); eggOn(x, s, { wob: 1.0, crack: 0.8 }); wput(x, N, EG.x + 2.35, EG.z + 2.55, -2.4); alive(N, T_); N.torso.rotation.x += 0.18; N.setFace({ eyes: 'shock', mouth: 'o', sweat: 1 }); lookTo(N, egP(0, 3.2, 0), 0.8);
    wput(x, AMI, EG.x - 2.65, EG.z + 2.45, 2.3); alive(AMI, T_ + 1); AMI.torso.rotation.x += 0.15; AMI.setFace({ eyes: 'wide', mouth: 'o' }); lookTo(AMI, egP(0, 3.2, 0), 0.8); pose15(AMI, 'scared', 0.6, T_, { face: false });
    camPath(x, egP(9.6, 4.6, -8.8), egP(8.7, 4.5, -8.0), egP(0.9, 3.7, 1.0), egP(0.9, 3.7, 1.0), 46); shake(x, 0.02); needH(x, N); needH(x, AMI); needP(x, P.egg, 'ovo', 0.8); return s; });
  // 33.62 "e saiu uma bolinha de pena branca," — the top of the shell pops off; a fluffy white CHICK hops out and lands on the straw rim
  at(33.62, 'saiu', x => { const s = W_; const T_ = x.t; sunAt(EG); crowd(x, s, 'pack'); const op = eo(seg(x.L, 0.08, 0.5)); eggOn(x, s, { crack: 1, open: op, wob: 0.6 * (1 - seg(x.L, 0, 0.2)) });
    const hp = seg(x.L, 0.45, 1.05); const P0 = egP(0, EGG_Y + 0.05, 0), P1 = egP(0.74, 2.86, -0.74); const pos = P0.clone().lerp(P1, eio(hp)); pos.y += 1.5 * Math.sin(Math.PI * hp) - (1 - seg(x.L, 0.25, 0.45)) * 0.6 * (hp <= 0 ? 1 : 0);
    bput(x, s, CHK, pos.x, pos.z, 2.36, { y: pos.y, air: hp > 0 && hp < 1, gy: hp >= 1 ? 2.86 : EGG_Y, tolUp: 1.5, tolDown: 0.6, allowObst: new Set(['pedestal']) }); CHK.pose({ t: T_, squash: hp >= 1 ? 0.25 * (1 - seg(x.L, 1.05, 1.3)) : 0, flap: hp > 0 && hp < 1 ? 1 : 0.3, peep: x.L > 1.2 ? 1 : 0 });
    sparks(x, s, egP(0, 3.3, 0), { r: 1.4, size: 0.2, amt: 1 - seg(x.L, 0.3, 1.4), up: 2 }); camPath(x, egP(4.6, 3.6, -4.6), egP(3.8, 3.7, -3.8), egP(0.3, 3.3, -0.3), egP(0.45, 3.2, -0.45), 42, { punch: 0.65, pk: 0.1 }); x.focus = 4.6; needB(x, CHK, 'pintinho'); return s; });
  // 35.64 "piando." — close on the chick: tiny beak peeping, little hops, wings fluttering
  at(35.64, 'piando', x => { const s = W_; const T_ = x.t; sunAt(EG); crowd(x, s, 'pack'); eggOn(x, s, { crack: 1, open: 1 }); const P1 = egP(0.74, 2.86, -0.74); bput(x, s, CHK, P1.x, P1.z, 2.36 + 0.25 * Math.sin(T_ * 2), { y: 2.86, tolUp: 0.4, allowObst: new Set(['pedestal']) }); CHK.pose({ t: T_, peep: 1, hop: 0.5, flap: 0.6, tilt: 0.3 * Math.sin(T_ * 3) });
    camPath(x, egP(2.9, 3.5, -2.6), egP(2.4, 3.4, -2.2), egP(0.74, 3.2, -0.74), egP(0.74, 3.2, -0.74), 38); x.focus = 2.6; needB(x, CHK, 'pintinho'); return s; });
  // 36.46 "A escola inteira riu." — the bully cracks up pointing; the kids next to him laugh; the whole crowd bounces
  at(36.46, 'riu', x => { const s = W_; const T_ = x.t; sunAt(EG); hideTree(22, -17.4, 3.5); crowd(x, s, 'cheer', 0.5); eggOn(x, s, { crack: 1, open: 1 });
    wput(x, VAL, EG.x + 5.7, EG.z - 7.7, -2.6); alive(VAL, T_); pose15(VAL, 'pointAt', gestW(x.L, 0.1, 9, 0.3), T_); VAL.torso.rotation.x -= 0.15 * Math.abs(Math.sin(T_ * 8)); VAL.setFace({ eyes: 'closed', mouth: 'laugh' });
    wput(x, K2, EG.x + 3.4, EG.z - 2.4, -2.2); alive(K2, T_ + 1); pose15(K2, 'laugh', 1, T_); K2.setFace({ eyes: 'closed', mouth: 'laugh' }); wput(x, K4, EG.x + 6.4, EG.z - 3.0, -2.9); K4.noFrame = true; alive(K4, T_ + 2); pose15(K4, 'laugh', 1, T_ + 0.4); K4.setFace({ eyes: 'happy', mouth: 'laugh' });
    camPath(x, egP(12.3, 4.4, -14.7), egP(11.6, 4.5, -13.7), egP(4.9, 3.9, -6.2), egP(4.9, 4.0, -6.2), 50, { punch: 1.0, pk: 0.06 }); needH(x, VAL); needH(x, K2); return s; });
  // 38.05 "Virei o menino da galinha." — school front: HIM walks sadly toward us, the (now grown) white hen trotting behind him; kids point
  at(38.05, 'menino', x => { const s = W_; const T_ = x.t; sunAt(V(50, 0, 62)); wput(x, N, 53.5, 60.8, -Math.PI / 2); walkPath(N, x.L, 0, x.d, [53.5, 60.8], [48.8, 60.8], { linear: true }); alive(N, T_); N.head.rotation.x += 0.3; N.setFace({ eyes: 'sad', mouth: 'frown' });
    const hx = 54.7 - 4.0 * x.u; hen(x, s, hx, 58.9, -Math.PI / 2, { walk: 1, phase: T_ * 9 }); wput(x, K1, 45.2, 57.6, 1.1); alive(K1, T_); pose15(K1, 'pointAt', 1, T_); K1.setFace({ eyes: 'happy', mouth: 'laugh' }); wput(x, K3, 45.0, 67.4, 2.1); alive(K3, T_ + 1); pose15(K3, 'laugh', 1, T_); K3.setFace({ eyes: 'closed', mouth: 'laugh' }); K1.noFrame = K3.noFrame = true;
    shot(x, headP(N, -1.0).add(V(0, 0, -0.6)), V(-1, 0.08, -0.08), 10.5, 46, { push: 0.1, drift: 1.0 }); needH(x, N); needB(x, HEN); return s; });
  // 39.66 "Na segunda," — the bedroom calendar flips DOMINGO -> SEGUNDA
  at(39.66, 'segunda', x => calShot(x, DAY('DOMINGO', '#e8743a'), DAY('SEGUNDA', '#2a62d8'), 0.1));
  // 40.69 "ninguém sentou comigo no recreio." — pátio: HIM alone at a long picnic table, head down; the hen pecks by his feet; the other kids laugh together at the far table
  at(40.69, 'recreio', x => { const s = W_; const T_ = x.t; sunAt(PT.c); const t1 = PT.t1; put(x, s, N, t1.x, t1.z + 2.3, Math.PI); sit15(N, SC.seat, 1); N.allowObst = new Set(['banco', 'mesa']); N.root.updateMatrixWorld(true); handTo(N, 'R', N.torso.localToWorld(V(-0.4, 0.9, 1.3)), 1); handTo(N, 'L', N.torso.localToWorld(V(0.4, 0.9, 1.3)), 1); N.head.rotation.x += 0.35; alive(N, T_, 0.6); N.setFace({ eyes: 'sad', mouth: 'frown' });
    const pk = Math.max(0, Math.sin(Math.PI * seg((x.L * 1.3) % 1, 0.2, 0.6))); hen(x, s, t1.x + 3.8, t1.z + 4.2, 3.6, { peck: pk });
    const t2 = PT.t2; [[K1, -3.35], [K2, 0], [K4, 3.35]].forEach(([c, dx], i) => { put(x, s, c, t2.x + dx, t2.z - 2.3, 0); sit15(c, SC.seat, 1); c.allowObst = new Set(['banco', 'mesa']); lap(c, 1); alive(c, T_ + i); c.setFace({ eyes: 'happy', mouth: 'laugh' }); c.torso.rotation.x -= 0.08 * Math.abs(Math.sin(T_ * 7 + i)); c.noFrame = true; });
    camPath(x, V(t1.x - 2.2, 4.6, t1.z - 7.0), V(t1.x - 1.4, 4.4, t1.z - 5.6), V(t1.x + 1.2, 3.6, t1.z + 2.0), V(t1.x + 1.0, 3.6, t1.z + 2.2), 50); needH(x, N); return s; });
  // 42.76 "Na quarta," — calendar flips to QUARTA
  at(42.76, 'quarta', x => calShot(x, DAY('TERÇA', '#3ab04a'), DAY('QUARTA', '#8a3ad8'), 0.06));
  // 43.54 "uma bruxa apareceu no céu," — from the pátio, looking up past the school roof: the sky turns purple, a black cloud boils in with lightning — the WITCH on top
  at(43.54, 'bruxa', x => { const s = W_; const T_ = x.t; const k = eio(seg(x.L, 0, 0.7)); sunAt(PT.c, 0.2 * k); WU.night(0.35 * k); spellTint(k); const WP = V(60, 23, 12);
    const cl = witchAt(x, s, WP, -0.4); cl.scale.setScalar(0.2 + 0.8 * eo(seg(x.L, 0, 0.6))); BRU.root.scale.setScalar(BRU.baseScale * eo(seg(x.L, 0.25, 0.65))); BRU.noQA = x.L < 0.65; pose15(BRU, 'laugh', gestW(x.L, 0.6, 9, 0.3), T_); BRU.setFace({ eyes: 'smug', mouth: 'grin' });
    flash(x, 0.62, 0.35, 0.2); puff(x, s, WP.clone().add(V(0, 1, 0)), seg(x.L, 0, 0.8), 3.0, { col: '#3a2a4a', amt: 0.7 }); camPath(x, V(64.5, 11, 25.5), V(64, 12, 24.5), V(60.5, 22.5, 12.5), V(60.5, 23.5, 12.5), 50, { punch: 0.62, pk: 0.08 }); need(x, () => WP.clone().add(V(0, 2.5, 0)), 'bruxa', { noOcc: true }); return s; });
  // 45.22 "montada numa nuvem preta," — close: the witch sits on her black cloud, legs crossed, cackling; purple glow under the cloud
  at(45.22, 'nuvem', x => { const s = W_; const T_ = x.t; sunAt(PT.c, 0.2); WU.night(0.35); spellTint(1); const WP = V(60, 23, 12); witchAt(x, s, WP, -0.4); pose15(BRU, 'laugh', gestW(x.L, 0.2, 9, 0.35), T_); BRU.setFace({ eyes: 'closed', mouth: 'laugh' }); BRU.head.rotation.x -= 0.15 * Math.abs(Math.sin(T_ * 7));
    faceShot(x, BRU, 9.5, 0.35, -0.12, 44, { push: 0.1, orb: 0.06 }); needH(x, BRU); return s; });
  // 46.64 "e jogou um feitiço na cidade." — over her shoulder: she flings a purple bolt down onto the town; a purple shock ring spreads over the rooftops
  at(46.64, 'feitico', x => { const s = W_; const T_ = x.t; sunAt(V(20, 0, 20), 0.2); WU.night(0.35); spellTint(1); const WP = V(60, 23, 12); witchAt(x, s, WP, -1.9); const th = gestW(x.L, 0.15, 9, 0.25); pose15(BRU, 'throwB', th, T_); BRU.setFace({ eyes: 'angry', mouth: 'grin' });
    const hp = hand(BRU, 'R'); const TG = V(10, 1, 24); const k = seg(x.L, 0.35, 0.9); if (k > 0) stream(x, s, hp, hp.clone().lerp(TG, eio(k)), 1 - seg(x.L, 1.3, 1.8), { arc: 3, speed: 1.4 }); FX.gold.children.forEach(h => h.material.color.set('#d070ff'));
    const rk = seg(x.L, 0.85, 1.88); if (rk > 0) ringAt(x, s, P.ring2, TG.clone().add(V(0, 0.5, 0)), rk, 70, V(0, 1, 0), 0.9); flash(x, 0.85, 0.18, 0.2);
    faceShot(x, BRU, 11, 1.3, -0.1, 52, { push: 0.12, orb: 0.06 }); needH(x, BRU); return s; });
  // 48.52 "Todos os bichos" — the avenue: the dragon and the griffin look up as the purple ring sweeps over them
  at(48.52, 'bichos', x => { const s = W_; const T_ = x.t; hideTree(-25.4, 89, 3); sunAt(V(0, 0, 110), 0.2); WU.night(0.35); spellTint(1); sleepers(x, s, 0, { cer: 0, owl: 0 }); DRA.pose({ t: T_, look: [0, -0.5] }); GRI.pose({ t: T_, look: [0, -0.5], fold: 1 });
    ringAt(x, s, P.ring2, V(0, 9, 104), seg(x.L, 0, 0.95), 40, V(0, 1, 0), 0.9); camPath(x, V(-27, 9.5, 83), V(-25.5, 9.8, 85), V(0.5, 4, 105), V(0.5, 4.5, 106), 52); needB(x, DRA); needB(x, GRI); return s; });
  // 49.46 "caíram num sono profundo." — they collapse one after the other onto the street, Zzz
  at(49.46, 'caem', x => { const s = W_; hideTree(-25.4, 89, 3); sunAt(V(0, 0, 110), 0.2); WU.night(0.35); spellTint(1); sleepers(x, s, 0, { dra: eio(seg(x.L, 0.05, 0.8)), gri: eio(seg(x.L, 0.3, 1.05)), cer: 1, owl: 1 }); if (x.L > 0.9) zzzB(x, s, DRA, seg(x.L, 0.9, 1.3), 1.6);
    camPath(x, V(-26, 8.5, 84), V(-24.5, 7.8, 86), V(0.5, 2.6, 105), V(0.5, 2.2, 106), 52); needB(x, DRA); needB(x, GRI); return s; });
  // 51.12 "O dragão," / 51.98 "o grifo," / 52.90 "a coruja," / 53.80 "o lobo," — one close-up each, sound asleep (Zzz), slow push-in
  const sleepClose = (A, d, ang, up, fov = 44) => x => { const s = W_; sunAt(V(0, 0, 112), 0.2); WU.night(0.35); spellTint(1); sleepers(x, s, 1); zzzB(x, s, A, 1, A.key === 'owl' ? 2.4 : 1.4); bShot(x, A, d, ang, up, fov, { push: 0.14, orb: 0.05 }); needB(x, A); return s; };
  at(51.12, 'zdragao', sleepClose(DRA, 9.5, 0.5, 0.25));
  at(51.98, 'zgrifo', sleepClose(GRI, 7.5, -0.4, 0.25));
  at(52.90, 'zcoruja', sleepClose(OWL, 12, 0.3, 0.05, 46));
  at(53.80, 'zlobo', sleepClose(CER, 7.5, 0.4, 0.3));
  // 54.64 "todos dormindo no meio da rua." — high above the avenue: all four lie asleep in the middle of the street
  at(54.64, 'rua', x => { const s = W_; sunAt(V(0, 0, 112), 0.2); WU.night(0.35); spellTint(1); sleepers(x, s, 1); for (const A of [DRA, GRI]) zzzB(x, s, A, 0.9, 2.2);
    camPath(x, V(15, 46, 80), V(13, 42, 84), V(0, 0, 113), V(0, 0, 113.5), 54); needB(x, DRA); needB(x, OWL); needB(x, CER); needB(x, GRI); return s; });
  // 56.24 "Só a minha galinha continuou acordada." — low, at hen height: the white hen walks between the sleeping giants, looks around… then straight at us on "acordada"
  at(56.24, 'acordada', x => { const s = W_; const T_ = x.t; sunAt(V(0, 0, 112), 0.2); WU.night(0.35); spellTint(1); sleepers(x, s, 1); const wk = 1 - seg(x.L, 1.2, 1.55); const hz = 104 + 2.2 * Math.min(x.L, 1.45); const lk = x.L > 1.6 ? [0.5, -0.1] : [0.6 * Math.sin(T_ * 2.2), 0];
    hen(x, s, 0.8, hz, 0.1 + 0.35 * eio(seg(x.L, 1.3, 1.7)), { walk: wk, phase: T_ * 9, look: lk, tilt: x.L > 1.7 ? 0.35 : 0 }); camPath(x, V(3.6, 1.6, 113.5), V(3.2, 1.5, 112.2), V(1.0, 1.6, 104), V(0.9, 1.7, 106.6), 46); bokeh.uniforms.aperture.value = 0.0015; needB(x, HEN); return s; });
