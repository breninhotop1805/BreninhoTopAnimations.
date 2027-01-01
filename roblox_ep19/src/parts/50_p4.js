  // ======================= PART 4 (76.6 – 106.76 s) =======================
  const STG = 1.2, SZ = -12.8;   // stage top / where people stand on it
  const onStage = (x, gap = 3.2, ry = 0) => { pair(x, YRD, 0, SZ, ry, gap); N.root.position.y = BIA.root.position.y = STG; alive(N, x.t); alive(BIA, x.t + 1.3); };
  const rb = (x, s, page, k) => { const b = P.rule; s.add(b); b.position.set(2.0, STG, -14.2); b.rotation.y = -0.18; b.set(page, k); return b; };
  // crowd = the whole school in the yard facing the stage (spaced >= 4.5)
  const CROWD = [[K1, -9, -3], [K2, -4.5, -3], [K3, 0, -3.4], [K4, 4.5, -3], [K5, 9, -3], [NA, -6.75, 2], [NB, -2.25, 2], [K6, 2.25, 2], [PROF, 6.75, 2]];
  const crowd = (x, s, f) => CROWD.forEach(([c, px, pz], i) => { put(x, s, c, px, pz, Math.PI + 0.12 * Math.sign(px)); alive(c, x.t + i * 0.7); c.noFrame = true; if (f) f(c, i); });
  const faceCrowd = (c, i, x, face, ex = 0) => { c.setFace(face); c.head.rotation.y += 0.15 * Math.sin(i * 2.3); if (ex) c.hip.position.y += ex * Math.abs(Math.sin(x.t * 9 + i)); };
  // 76.60 "Aí a diretora explicou a regra inteira." — on the stage the principal presents the rule board, pointing at it
  at(76.60, 'diretora', x => { const s = YRD; const T_ = x.t; put(x, s, DIR, -2.0, SZ + 0.4, 0.35, STG); alive(DIR, T_); const b = rb(x, s, 0, 0); const g = gestW(x.L, 0.3, 9, 0.35); handTo(DIR, 'L', DIR.torso.localToWorld(V(1.7, 2.9, 1.0)), g, { out: 1.3 }); talk(DIR, T_, seg(x.L, 0.2, 2.2)); DIR.setFace({ eyes: 'normal', mouth: 'smile', browUp: 0.4 }); lookTo(DIR, V(0, 5, 10), 0.4);
    camPath(x, V(-1.0, 6.0, 0.4), V(-0.6, 6.0, -1.6), V(-0.2, 5.6, -13.4), V(0.0, 5.8, -13.4), 54); needH(x, DIR); needP(x, b, 'regra', 5); return s; });
  // 79.06 "A mão só gruda quando os dois estão apaixonados." — close on the board, two hearts pop on "os dois"
  at(79.06, 'regra', x => { const s = YRD; const T_ = x.t; put(x, s, DIR, -2.0, SZ + 0.4, 0.35, STG); alive(DIR, T_); DIR.noFrame = true; const b = rb(x, s, 0, springE(seg(x.L, 1.2, 1.6))); b.updateMatrixWorld(true); const c0 = b.localToWorld(V(0, 5.0, 0.3));
    const f = V(Math.sin(-0.18), 0, Math.cos(-0.18)); camPath(x, c0.clone().add(f.clone().multiplyScalar(13.6)).add(V(0, 0.2, 0)), c0.clone().add(f.clone().multiplyScalar(11.6)), c0, c0, 54, { punch: 1.22, pk: 0.1 }); x.noBg = true; needV(x, c0, 'regra'); return s; });
  // 82.06 "Os dois." — the pair look at each other and blush
  at(82.06, 'osdois', x => { onStage(x); const s = YRD; LINK(x, s, linkP(0.6, STG + 2.5), { glow: 0.45 }); const k = sm(seg(x.L, 0.0, 0.4)); lookTo(N, headP(BIA), k); lookTo(BIA, headP(N), k); for (const c of [N, BIA]) c.setFace({ eyes: 'wide', mouth: 'smallo', blush: k });
    pairShot(x, 11.0, 0, 0.08, 48, { push: 0.14 }); needH(x, N); needH(x, BIA); return s; });
  // 82.70 "E o único jeito de soltar" — the principal, low angle, raises one finger
  at(82.70, 'soltar', x => { const s = YRD; const T_ = x.t; put(x, s, DIR, -2.0, SZ + 0.4, 0.35, STG); alive(DIR, T_); rb(x, s, 0, 1); const g = gestW(x.L, 0.15, 9, 0.3); handTo(DIR, 'R', DIR.torso.localToWorld(V(-1.55, 3.6, 0.7)), g, { out: 1.3 }); talk(DIR, T_, seg(x.L, 0.1, 1.7)); DIR.setFace({ eyes: 'normal', mouth: 'smile', browUp: 0.8 });
    faceShot(x, DIR, 7.6, 0.25, -0.18, 46, { push: 0.14, dy: -0.8 }); needH(x, DIR); return s; });
  // 84.48 "é dizer em voz alta." — the board flips to page 2: PARA SOLTAR / DIZER EM VOZ ALTA (punch)
  at(84.48, 'vozalta', x => { const s = YRD; const T_ = x.t; put(x, s, DIR, -2.0, SZ + 0.4, 0.35, STG); DIR.noFrame = true; alive(DIR, T_); const b = rb(x, s, x.L > 0.12 ? 1 : 0, 1); b.updateMatrixWorld(true); const c0 = b.localToWorld(V(0, 5.0, 0.3)); const f = V(Math.sin(-0.18), 0, Math.cos(-0.18));
    flash(x, 0.12, 0.08, 0.15); camPath(x, c0.clone().add(f.clone().multiplyScalar(12.8)), c0.clone().add(f.clone().multiplyScalar(11.4)), c0, c0, 54, { punch: 0.15, pk: 0.1 }); x.noBg = true; needV(x, c0, 'regra'); return s; });
  // 85.88 "A Bia ficou vermelha." — Bia >.< blushing hard, little steam puffs from her head
  at(85.88, 'vermelha', x => { onStage(x); const s = YRD; const T_ = x.t; LINK(x, s, linkP(0.6, STG + 2.5), { glow: 0.4 }); N.noFrame = true; const k = sm(seg(x.L, 0.1, 0.6)); BIA.setFace({ eyes: k > 0.5 ? 'squeeze' : 'wide', mouth: 'wavy', blush: 0.4 + 0.6 * k }); BIA.head.rotation.x += 0.15 * k; BIA.torso.rotation.x += 0.08 * k;
    puff(x, s, headP(BIA, 0.9), seg(x.L, 0.5, 1.6), 0.6, { amt: 0.7 }); faceShot(x, BIA, 6.0, -0.3, 0.06, 42, { push: 0.15, dy: -0.4 }); needH(x, BIA); return s; });
  // 87.60 "Eu respirei fundo" — HE takes a big breath: chest swells, eyes close, shoulders rise
  at(87.60, 'respirei', x => { onStage(x); const s = YRD; const T_ = x.t; LINK(x, s, linkP(0.6, STG + 2.5), { glow: 0.4 }); BIA.noFrame = true; const k = Math.sin(Math.PI * seg(x.L, 0.05, 1.0)); const m = N.torsoMesh; m.userData.s0 ||= m.scale.clone(); m.scale.set(m.userData.s0.x * (1 + 0.05 * k), m.userData.s0.y, m.userData.s0.z * (1 + 0.12 * k));
    N.hip.position.y += 0.08 * k; N.head.rotation.x -= 0.18 * k; N.setFace({ eyes: k > 0.3 ? 'closed' : 'normal', mouth: k > 0.3 ? 'smallo' : 'flat' }); faceShot(x, N, 6.2, 0.3, 0.05, 42, { push: 0.15, dy: -0.5 }); needH(x, N); return s; });
  // 88.62 "e falei, na frente da escola inteira:" — wide over the whole school in the yard: the pair at the mic on the stage
  at(88.62, 'falei', x => { onStage(x); const s = YRD; const T_ = x.t; LINK(x, s, linkP(0.6, STG + 2.5), { glow: 0.45 }); const mic = P.mic; s.add(mic); mic.position.set(N.root.position.x, STG, SZ + 1.7); mic.rotation.y = Math.PI; mic.scale.setScalar(0.9);
    crowd(x, s, (c, i) => faceCrowd(c, i, x, { eyes: 'wide', mouth: 'smallo' })); N.setFace({ eyes: 'normal', mouth: 'flat', sweat: 1 }); BIA.setFace({ eyes: 'wide', mouth: 'flat', blush: 0.8 });
    camPath(x, V(3.0, 10.4, 12.6), V(2.0, 9.6, 9.6), V(0, 4.8, -10), V(0, 5.2, -11), 48); needH(x, N); needH(x, BIA); return s; });
  // 91.44 "Eu gosto de você, Bia." — HE turns to her, free hand on his chest, and says it; punch-in on "Bia"
  at(91.44, 'gosto', x => { onStage(x); const s = YRD; const T_ = x.t; LINK(x, s, linkP(0.6, STG + 2.5), { glow: 0.5 }); const mic = P.mic; s.add(mic); mic.position.set(N.root.position.x, STG, SZ + 1.7); mic.rotation.y = Math.PI; mic.scale.setScalar(0.9);
    const k = sm(seg(x.L, 0.0, 0.45)); N.root.rotation.y += 0.5 * k; lookTo(N, headP(BIA), k); handTo(N, 'R', N.torso.localToWorld(V(-0.35, 1.25, 0.75)), gestW(x.L, 0.1, 9, 0.3), { out: 1.2 }); talk(N, T_, seg(x.L, 0.05, 1.5)); N.setFace({ eyes: 'normal', blush: 0.6 });
    lookTo(BIA, headP(N), sm(seg(x.L, 0.4, 0.9))); BIA.setFace({ eyes: x.L > 1.33 ? 'shock' : 'wide', mouth: 'smallo', blush: 1 });
    pairShot(x, 10.6, 0.6, 0.05, 48, { push: 0.1, w: 0.45, punch: 1.33, pk: 0.1 }); needH(x, N); needH(x, BIA); return s; });
  // 93.39 "Silêncio." — the whole school frozen, staring up at the stage (from behind the pair)
  at(93.39, 'silencio', x => { onStage(x); const s = YRD; LINK(x, s, linkP(0.6, STG + 2.5), { glow: 0.4 }); N.noFrame = BIA.noFrame = true; crowd(x, s, (c, i) => { faceCrowd(c, i, x, { eyes: 'shock', mouth: 'o' }); c.head.rotation.x -= 0.15; c.noFrame = c !== K3; });
    camPath(x, V(0.4, 8.8, -9.6), V(0.2, 8.4, -8.8), V(0, 3.8, 0.4), V(0, 3.8, -0.2), 58, { lin: true }); needH(x, K3); return s; });
  // 94.16 "E a mão... não soltou." — close on the joined hands: the glow flickers... and stays
  at(94.16, 'mao', x => { onStage(x); const s = YRD; const k = x.L < 0.66 ? 0.5 : 0.5 + 0.5 * Math.abs(Math.sin(x.L * 20)) * (1 - seg(x.L, 0.9, 1.5)); const p = LINK(x, s, linkP(0.6, STG + 2.5), { glow: k, gs: 1.5 }); N.setFace({ eyes: 'wide', mouth: 'flat' }); BIA.setFace({ eyes: 'wide', mouth: 'flat' });
    N.noFrame = BIA.noFrame = true; camPath(x, p.clone().add(V(0.6, 1.4, 5.6)), p.clone().add(V(0.3, 1.6, 4.4)), p.clone().add(V(0, 0.7, 0)), p.clone().add(V(0, 0.8, 0)), 46); x.focus = 4; needV(x, p, 'maos'); return s; });
  // 95.96 "Eu puxei." — HE yanks his arm away with his whole body; the hands stay stuck
  at(95.96, 'puxei', x => { onStage(x, 3.6); const s = YRD; const T_ = x.t; const k = Math.max(0, Math.sin(Math.PI * seg(x.L, 0.05, 0.8))); N.root.position.x -= 0.4 * k; N.root.rotation.y -= 0.45 * k; N.torso.rotation.z -= 0.3 * k; N.torso.rotation.x -= 0.1 * k; BIA.torso.rotation.z -= 0.18 * k; LINK(x, s, linkP(0.6, STG + 2.5).add(V(-0.3 * k, 0, 0)), { glow: 0.55 });
    handTo(N, 'R', N.torso.localToWorld(V(-1.1, 1.4, 0.9)), 1, { out: 1.4 }); N.setFace({ eyes: 'squeeze', mouth: 'grimace', sweat: 1 }); BIA.setFace({ eyes: 'shock', mouth: 'o', blush: 1 });
    pairShot(x, 11.8, 0.1, 0.06, 50, { push: 0.12 }); shake(x, 0.03 * k); needH(x, N); needH(x, BIA); return s; });
  // 97.00 "Nada." — HE looks at the hands, "?", shrug with the free arm
  at(97.00, 'nada', x => { onStage(x); const s = YRD; const T_ = x.t; const p = LINK(x, s, linkP(0.6, STG + 2.5), { glow: 0.45 }); BIA.noFrame = true; lookTo(N, p, 0.8); const g = gestW(x.L, 0.1, 9, 0.3); handTo(N, 'R', N.torso.localToWorld(V(-1.75, 2.6, 0.8)), g, { out: 1.4 }); N.setFace({ eyes: 'dot', mouth: 'flat' }); qq(x, s, N, 0.15);
    faceShot(x, N, 6.6, 0.25, 0.08, 44, { push: 0.14, dy: -0.6 }); needH(x, N); return s; });
  // 97.79 "Então ela olhou pra mim," — Bia slowly turns her head to him
  at(97.79, 'olhou', x => { onStage(x); const s = YRD; LINK(x, s, linkP(0.6, STG + 2.5), { glow: 0.45 }); N.noFrame = true; const k = sm(seg(x.L, 0.1, 0.75)); lookTo(BIA, headP(N), k); BIA.setFace({ eyes: 'normal', mouth: 'flat', blush: 0.7 });
    faceShot(x, BIA, 6.2, -0.45, 0.05, 42, { push: 0.15, dy: -0.4 }); needH(x, BIA); return s; });
  // 99.10 "mais vermelha do que nunca," — extreme close: her blush floods the whole face, steam
  at(99.10, 'maisvermelha', x => { onStage(x); const s = YRD; LINK(x, s, linkP(0.6, STG + 2.5), { glow: 0.45 }); N.noFrame = true; lookTo(BIA, headP(N), 1); BIA.setFace({ eyes: 'squeeze', mouth: 'wavy', blush: 1 }); BIA.head.rotation.x += 0.08; puff(x, s, headP(BIA, 0.9), seg(x.L, 0.2, 1.4), 0.7, { amt: 0.7, col: '#ffd0e0' });
    faceShot(x, BIA, 4.6, -0.6, 0.05, 40, { push: 0.18, dy: -0.35 }); needH(x, BIA); return s; });
  // 100.72 "e disse:" — she opens her mouth, he leans in (over his shoulder)
  at(100.72, 'disse', x => { onStage(x); const s = YRD; const T_ = x.t; LINK(x, s, linkP(0.6, STG + 2.5), { glow: 0.45 }); lookTo(BIA, headP(N), 1); lookTo(N, headP(BIA), 1); N.noFrame = true; talk(BIA, T_, 0.6); BIA.setFace({ eyes: 'normal', blush: 1 });
    faceShot(x, BIA, 5.6, -0.75, 0.06, 42, { push: 0.12, dy: -0.4 }); needH(x, BIA); return s; });
  // 101.42 "Não soltou porque eu ainda não falei." — Bia, smug, wags a finger of her free hand; he freezes
  at(101.42, 'naofalei', x => { onStage(x); const s = YRD; const T_ = x.t; LINK(x, s, linkP(0.6, STG + 2.5), { glow: 0.45 }); lookTo(BIA, headP(N), 0.8); lookTo(N, headP(BIA), 0.8); const g = gestW(x.L, 0.2, 9, 0.3); handTo(BIA, 'L', BIA.torso.localToWorld(V(1.6, 3.1 + 0.12 * Math.sin(T_ * 10), 0.9)), g, { out: 1.4 }); talk(BIA, T_, seg(x.L, 0.1, 2.2)); BIA.setFace({ eyes: 'smug', blush: 1 });
    N.setFace({ eyes: 'shock', mouth: 'o' }); pairShot(x, 11.0, -0.15, 0.05, 48, { push: 0.12, orb: 0.05 }); needH(x, N); needH(x, BIA); return s; });
  // 103.78 "E eu não vou falar." — tongue out, head shake, she turns her nose up
  at(103.78, 'naovou', x => { onStage(x); const s = YRD; const T_ = x.t; LINK(x, s, linkP(0.6, STG + 2.5), { glow: 0.45 }); N.noFrame = true; const g = sm(seg(x.L, 0.1, 0.4)); headShake(BIA, T_, g * (1 - seg(x.L, 0.9, 1.3))); BIA.head.rotation.z += 0.15 * g; BIA.setFace(x.L > 0.3 ? { eyes: 'smug', mouth: 'tongue', blush: 1 } : { eyes: 'smug', mouth: 'smirk', blush: 1 });
    faceShot(x, BIA, 5.4, -0.2, 0.05, 42, { push: 0.15, dy: -0.4 }); needH(x, BIA); return s; });
  // 105.32 "Porque eu não quero soltar." — she raises their joined hands high, leans her head on his shoulder; hearts burst, the school cheers; pull out
  at(105.32, 'quero', x => { onStage(x, 3.0); const s = YRD; const T_ = x.t; const g = springE(seg(x.L, 0.6, 1.0)); const p = LINK(x, s, linkP(0.9, mix(STG + 2.5, STG + 5.6, g)), { glow: 0.55 }); BIA.head.rotation.z -= 0.25 * sm(seg(x.L, 0.2, 0.7));
    BIA.setFace({ eyes: 'happy', mouth: 'smile', blush: 1 }); N.setFace(x.L > 0.6 ? { eyes: 'happy', mouth: 'mega', grin: 1, blush: 0.7 } : { eyes: 'shock', mouth: 'o', blush: 0.7 }); hearts(x, s, p.clone().add(V(0, 0.4, 0)), sm(seg(x.L, 0.7, 1.1)), 1.6); stickFx(x, s, p, 0.7, V(0, 0, 1), 1.2);
    crowd(x, s, (c, i) => { faceCrowd(c, i, x, x.L > 0.75 ? { eyes: 'happy', mouth: 'laugh' } : { eyes: 'wide', mouth: 'smallo' }, x.L > 0.75 ? 0.25 : 0); if (x.L > 0.75) pose15(c, 'clap', sm(seg(x.L, 0.75 + i * 0.03, 1.1)), T_); });
    confetti(x, s, V(0, 0, -6), sm(seg(x.L, 0.8, 1.2)), 9, 12); camPath(x, V(1.2, 7.0, -2.6), V(1.8, 10.8, 9.4), V(0, 5.6, -12.4), V(0, 5.0, -10.4), 46); needH(x, N); needH(x, BIA); return s; });
