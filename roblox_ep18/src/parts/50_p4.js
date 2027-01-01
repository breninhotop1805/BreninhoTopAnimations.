  // ======================= PART 4 (90.3 – 116.8 s) =======================
  // the hen on the NE corner of the school roof (top 19.2), looking EAST (+x) at the hill = the horizon where the sun rises
  const RF = V(70.5, 19.2, 49);
  // dawn mood: k 0 = sunless night, 1 = golden morning; sunlight comes from the east
  const dawn = (p, k, o = {}) => { sunAt(p, o.m ?? (1 - 0.45 * k)); WU.night(1 - k); WU.sun.position.copy(WU.sun.target.position).add(o.off || V(90, 22 + 50 * k, 14)); tint(mix(0.92, 1.08, k), mix(0.96, 0.99, k), mix(1.1, 0.92, k)); };
  const morning = (p, m = 0.45) => { sunAt(p, m); WU.sun.position.copy(WU.sun.target.position).add(V(35, 100, 20)); tint(1.06, 1.0, 0.94); };
  const henKey = (s, p, ry, k = 0) => { const L = P.lamp; L.color.set(k > 0.5 ? '#ffd8a0' : '#c8d4ff'); L.intensity = 28; L.distance = 12; L.position.copy(p).add(V(Math.sin(ry) * 3.5 - 1.5, 3.2, Math.cos(ry) * 3.5 + 1.0)); s.add(L); };
  const rooF = (x, s, o = {}, ry = Math.PI / 2, p = RF) => { henKey(s, p, ry, WU.nightK < 0.5 ? 1 : 0); return hen(x, s, p.x, p.z, ry, { still: true, ...o }, { y: p.y }); };
  const beakP = () => { HEN.root.updateMatrixWorld(true); return bHead(HEN).add(bFace(HEN, 0, 0).multiplyScalar(0.3)); };
  const GOLD = ['#ffd860', '#fff4c0'];
  const goldFx = () => FX.gold.children.forEach((h, i) => h.material.color.set(GOLD[i % 4 ? 0 : 1]));
  // 90.26 "Mas na sexta," — calendar flips to SEXTA (still dark)
  at(90.26, 'sexta', x => calShot(x, DAY('QUINTA', '#e8743a'), DAY('SEXTA', '#3ab04a'), 0.22, { dark: true }));
  // 91.35 "às cinco e meia," — the clock tower in the dark: hands at 5:30, the LED board blinks 05:30
  at(91.35, 'cincoemeia2', x => { const s = W_; dark(V(0, 0, 8)); WU.setClock(5, 30); WU.led('SEXTA', Math.sin(x.t * 7) > -0.4 ? '05:30' : '05 30', '#ffb020');
    camPath(x, V(3, 13, -4), V(2.2, 13.8, -1.5), V(0, 16.4, 9.6), V(0, 16.6, 9.6), 46, { punch: 0.22, pk: 0.08 }); need(x, () => V(0, 17.2, 9.6), 'relogio', { noOcc: true }); x.noBg = true; return s; });
  // 92.42 "ela subiu no telhado da escola," — the hen crouches in the pátio, flaps up in an arc and lands on the roof corner, then turns east
  at(92.42, 'subiu', x => { const s = W_; const T_ = x.t; dawn(RF, 0); const k = seg(x.L, 0.12, 1.3), kk = Math.min(1, k / 0.75); const P0 = V(73.5, 0, 39.5);
    const px = mix(P0.x, RF.x, eio(k)), pz = P0.z + 6.5 * eio(kk) + (RF.z - P0.z - 6.5) * seg(k, 0.75, 1), py = RF.y * eo(kk) + 2.6 * Math.sin(Math.PI * kk); const inAir = k > 0 && kk < 1;
    const ry = mix(-0.3, Math.PI / 2, eio(seg(x.L, 1.3, 1.7))); const cr = 0.8 * seg(x.L, 0, 0.1) * (1 - seg(x.L, 0.12, 0.2)) + 0.6 * Math.sin(Math.PI * seg(k, 0.73, 0.85));
    hen(x, s, px, pz, ry, { wing: inAir ? 0.55 + 0.45 * Math.sin(T_ * 32) : 0, crouch: cr, walk: k > 0.75 && k < 1 ? 1 : 0, phase: T_ * 10, look: [0, inAir ? 0.2 : 0] }, { y: py, gy: kk >= 1 ? RF.y : 0, air: inAir });
    henKey(s, V(px, py, pz), ry); const hp = V(px, py + 1.2, pz); camAt(x, V(78.5, 2.6, 33.5).lerp(V(78.0, 23.5, 37.0), eio(x.u)), hp, 50); needB(x, HEN); return s; });
  // 94.16 "estufou o peito" — on the roof edge, she puffs her chest out (overshoot), head high
  at(94.16, 'estufou', x => { const s = W_; dawn(RF, 0.03); const pf = springE(seg(x.L, 0.05, 0.6)); rooF(x, s, { puff: pf, look: [0, 0.18 * pf], tailUp: 0.4 * pf });
    bShot(x, HEN, 4.8, -0.6, -0.05, 42, { push: 0.14, orb: 0.06, dy: -0.45, punch: 0.78, pk: 0.12 }); needB(x, HEN); return s; });
  // 95.50 "e abriu o bico." — close on the head: the beak opens wide, a faint golden glow gathers in it
  at(95.50, 'bico', x => { const s = W_; dawn(RF, 0.05); const bk = eo(seg(x.L, 0.06, 0.32)); rooF(x, s, { puff: 1, beak: bk, look: [0, 0.25] });
    glowAt(x, s, beakP(), 0.25 * bk, 0.7); bShot(x, HEN, 2.8, -0.4, 0.05, 40, { push: 0.16, orb: -0.05 }); needB(x, HEN); return s; });
  // 96.52 "Ela não era galinha." — below in the pátio, HIM looks up: jaw drops on "não era", "!" pops
  at(96.52, 'naoera', x => { const s = W_; const T_ = x.t; dawn(V(74, 0, 36), 0.04); wput(x, N, 74, 36, 0); alive(N, T_); { const L = P.lamp2; L.color.set('#c8d4ff'); L.intensity = 30; L.distance = 12; L.position.set(74.5, 6.5, 40); s.add(L); } N.head.rotation.x -= 0.42; startle(N, x.L, 0.22, 0.8); pose15(N, 'armsOpen', 0.6 * gestW(x.L, 0.25, 9, 0.3), T_, { face: false });
    N.setFace(x.L < 0.22 ? { eyes: 'normal', mouth: 'smallo' } : { eyes: 'circle', mouth: 'o', browUp: 1 }); ex(x, s, N, 0.3, 1.3);
    faceShot(x, N, 6.4, 0.25, -0.32, 46, { push: 0.14, orb: 0.05 }); needH(x, N); x.noBg = true; return s; });
  // 97.98 "Era um galo." — low angle on the roof: the comb grows, the long tail feathers sweep out — golden ring + sparks on "galo"
  at(97.98, 'galo', x => { const s = W_; dawn(RF, 0.06); const rr = eio(seg(x.L, 0.3, 0.68)); rooF(x, s, { rooster: rr, puff: 1, look: [0, 0.2], tailUp: 0.5 });
    const c = bHead(HEN).add(V(0, -0.6, 0)); ringAt(x, s, P.ring, c, seg(x.L, 0.38, 0.8), 5, bFace(HEN, -0.55, 0)); sparks(x, s, c, { r: 1.6, size: 0.26, amt: Math.sin(Math.PI * seg(x.L, 0.3, 0.8)), up: 2.6 }); flash(x, 0.4, 0.05, 0.2);
    bShot(x, HEN, 6.0, -0.55, -0.32, 46, { push: 0.12, orb: 0.07, dy: -0.4, punch: 0.4, pk: 0.14 }); needB(x, HEN); x.noBg = true; return s; });
  // 98.80 "E o galo é o" — the rooster's proud profile against the night sky, camera rising
  at(98.80, 'ogalo', x => { const s = W_; dawn(RF, 0.08); rooF(x, s, { rooster: 1, puff: 0.6, look: [0, 0.12], tailUp: 0.3 }); bShot(x, HEN, 5.6, -1.25, -0.1, 42, { push: 0.12, rise: 1.2, dy: -0.35 }); needB(x, HEN); x.noBg = true; return s; });
  // 99.92 "único bicho do mundo" — aerial over the dark town: the only lit thing is the rooster on the school roof (gold glow); camera cranes up and around
  at(99.92, 'unico', x => { const s = W_; dawn(RF, 0.08); rooF(x, s, { rooster: 1, puff: 0.4, look: [0, 0.1] }); glowAt(x, s, bHead(HEN).add(V(0, -0.4, 0)), 0.9, 6); sleepers(x, s, 1);
    camPath(x, V(40, 34, 20), V(35, 44, 14), RF.clone().add(V(-4, -5, 8)), RF.clone().add(V(-3, -6, 9)), 50); needB(x, HEN); return s; });
  // 101.29 "que nasceu para chamar o sol." — profile: the rooster turns its head to the east; a thin gold line glows over the hill
  at(101.29, 'chamar2', x => { const s = W_; dawn(RF, 0.14); rooF(x, s, { rooster: 1, puff: 0.5, look: [0, 0.22 * eio(seg(x.L, 0.3, 0.9))], tilt: 0.12 * Math.sin(Math.PI * seg(x.L, 0.3, 1.0)) });
    camPath(x, V(RF.x + 0.6, 21.3, RF.z - 5.6), V(RF.x + 0.9, 21.2, RF.z - 4.6), RF.clone().add(V(0.9, 1.6, 0)), RF.clone().add(V(1.1, 1.7, 0)), 46); sunDir(x, V(1, 0.14, 0.05), 800, 0.5, '#ff9a4a'); needB(x, HEN); x.noBg = true; return s; });
  // 102.82 "Ele cantou." — THE CROW: neck stretched, beak wide, golden rings blast out; screen shake + soft flash
  at(102.82, 'cantou', x => { const s = W_; dawn(RF, 0.2); const cr = Math.sin(Math.PI * seg(x.L, 0.15, 0.92)); rooF(x, s, { rooster: 1, puff: 1, beak: cr, stretch: cr, look: [0, 0.45 * cr], wing: 0.35 * cr, tailUp: 0.6 });
    const bp = beakP(); for (let i = 0; i < 3; i++) { const r = i === 0 ? P.ring : i === 1 ? P.ring2 : P.ring; if (i === 1) continue; ringAt(x, s, r, bp, seg(x.L, 0.25 + i * 0.22, 0.75 + i * 0.22), 9, bFace(HEN, 0, 0.3)); }
    glowAt(x, s, bp, 0.8 * cr, 3); sparks(x, s, bp, { r: 2.2, size: 0.3, amt: cr, up: 3.5, speed: 0.8 }); flash(x, 0.25, 0.06, 0.3); shake(x, 0.045 * cr);
    bShot(x, HEN, 4.6, -0.75, -0.12, 46, { push: 0.1, dy: -0.25, punch: 0.22, pk: 0.16 }); needB(x, HEN); x.noBg = true; return s; });
  // 103.72 "O céu ficou laranja." — wide over the town: the night sky warms to orange from the east, the rooster tiny on the roof
  at(103.72, 'laranja', x => { const s = W_; const k = eio(seg(x.L, 0.15, 1.3)); dawn(RF, 0.2 + 0.6 * k, { m: 1 }); rooF(x, s, { rooster: 1, puff: 0.6, look: [0, 0.2] }); sunDir(x, V(1, 0.1, 0.08), 800, 0.3 * k, '#ff8a3a');
    camPath(x, V(20, 40, 30), V(24, 44, 32), V(110, 17, 52), V(110, 20, 52), 54); need(x, () => RF.clone().add(V(0, 1.4, 0)), 'galo', { noOcc: true }); return s; });
  // 105.26 "O sol nasceu." — behind the rooster: the sun climbs over the hill, its rays hit him
  at(105.26, 'solnasceu', x => { const s = W_; const k = eio(seg(x.L, 0.05, 0.85)); dawn(RF, 0.8 + 0.2 * k, { m: 1 - 0.3 * k }); rooF(x, s, { rooster: 1, puff: 0.5, look: [0, 0.25], tailUp: 0.3 });
    camPath(x, V(RF.x - 6.5, 21.6, RF.z + 0.3), V(RF.x - 5.4, 21.6, RF.z + 0.2), V(RF.x + 20, 22.6, RF.z), V(RF.x + 20, 24.2, RF.z), 48); sunDir(x, V(1, 0.15 + 0.17 * k, 0.03), 800, 1, '#fff0b0'); flash(x, 0.55, 0.04, 0.4); needB(x, HEN); x.noBg = true; return s; });
  // 106.20 "E um por um," — morning light over the avenue where the beasts still sleep; camera glides along them
  at(106.20, 'umporum', x => { const s = W_; morning(V(0, 0, 112), 0.55); sleepers(x, s, 1); for (const A of [DRA, GRI]) zzzB(x, s, A, 0.6 * (1 - x.u), 2.2);
    camPath(x, V(2, 15, 83), V(1, 14, 91), V(0.8, 2, 110), V(1.8, 2, 117), 60); needB(x, DRA); needB(x, GRI); return s; });
  // each wakes up in its own close: eyes open / head lifts, on its word
  const wake = (A, d, ang, up, fov = 44, o = {}) => x => { const s = W_; morning(V(0, 0, 112), 0.5); const wk = eio(seg(x.L, o.a ?? 0.08, (o.a ?? 0.08) + (o.dur ?? 0.55)));
    sleepers(x, s, 1, { [A.key === 'grif' ? 'gri' : A.key]: 1 - wk }); if (A === DRA) DRA.pose({ t: x.t, sleep: 1 - wk, look: [0, -0.3 * wk] }); if (A === GRI) GRI.pose({ t: x.t, sleep: 1 - wk, look: [0, -0.35 * wk], fold: 1 }); if (A === OWL) OWL.pose({ t: x.t, sleep: 1 - wk, look: [0, -0.2 * wk] });
    zzzB(x, s, A, 1 - seg(x.L, 0, 0.3), A.key === 'owl' ? 2.4 : 1.4); bShot(x, A, d, ang, up, fov, { push: 0.15, orb: 0.06, punch: o.punch, pk: 0.14 }); needB(x, A); return s; };
  at(107.38, 'wdragao', wake(DRA, 9.5, 0.45, 0.22));
  at(108.08, 'wgrifo', wake(GRI, 7.5, -0.4, 0.2));
  at(108.99, 'wcoruja', wake(OWL, 12, 0.3, 0.05, 46));
  at(109.80, 'wlobo', wake(CER, 7.5, 0.4, 0.28, 44, { a: 0.2, dur: 0.6, punch: 0.92 }));
  // 110.70 "os olhos." — the avenue: all four awake, heads raised toward the school roof in the east
  at(110.70, 'olhos', x => { const s = W_; morning(V(0, 0, 112), 0.5); sleepers(x, s, 0); DRA.pose({ t: x.t, look: [0, -0.35] }); GRI.pose({ t: x.t, look: [0, -0.4], fold: 1 }); OWL.pose({ t: x.t, look: [0, -0.25] }); CER.pose({ t: x.t, look: true });
    camPath(x, V(3, 34, 86), V(2.5, 32, 88.5), V(0.5, 1, 112), V(0.5, 1.5, 112), 58); needB(x, DRA); needB(x, OWL); needB(x, CER); return s; });
  // 111.50 "Do meu ovo," — callback: the empty broken shell on the nest, the morning sun on it
  at(111.50, 'meuovo2', x => { const s = W_; WU.balloons.visible = false; WU.hidden.push(WU.balloons); morning(EG, 0.5); eggOn(x, s, { crack: 1, open: 1 }); camPath(x, egP(5.2, 4.4, -5.6), egP(3.8, 4.0, -4.2), egP(0, 2.8, 0), egP(0, 2.7, 0), 42); needP(x, P.egg, 'ovo', 0.5); return s; });
  // 112.49 "saiu o bicho mais" — the rooster on the roof in full sun, chest out, the camera pushing in from below
  at(112.49, 'saiu2', x => { const s = W_; dawn(RF, 1, { m: 0.5 }); rooF(x, s, { rooster: 1, puff: 0.8, look: [0, 0.1], tilt: 0.15 * Math.sin(x.t * 2) }, Math.PI / 2 + 0.6); bShot(x, HEN, 6.2, 0.1, -0.3, 44, { push: 0.15, dy: -0.4 }); needB(x, HEN); x.noBg = true; return s; });
  // 113.65 "inútil da cidade." — the rooster crows proudly on the pátio picnic table, two kids cheer behind him, confetti
  at(113.65, 'inutil', x => { const s = W_; const T_ = x.t; const TB = PT.t1; dawn(V(TB.x, 0, TB.z), 1, { m: 0.5 }); const cr = Math.sin(Math.PI * seg(x.L, 0.25, 1.2)); hen(x, s, TB.x, TB.z, Math.PI, { rooster: 1, puff: 0.8, beak: cr, stretch: cr, look: [0, 0.3 * cr], wing: 0.25 * cr }, { y: 2.5, allowObst: new Set(['mesa']) }); henKey(s, V(TB.x, 2.5, TB.z), Math.PI, 1);
    const K = [[AMI, TB.x - 2.5, TB.z + 4.0, Math.PI + 0.2], [MEN, TB.x + 2.5, TB.z + 4.0, Math.PI - 0.2]]; K.forEach(([c, px, pz, ry], i) => { wput(x, c, px, pz, ry); alive(c, T_ + i); { const g = gestW(x.L, 0.05 + i * 0.12, 9, 0.35); c.root.updateMatrixWorld(true); handTo(c, 'R', c.torso.localToWorld(V(-2.0, 3.7 + 0.2 * Math.sin(T_ * 7 + i), 0.7)), g); handTo(c, 'L', c.torso.localToWorld(V(2.0, 3.7 + 0.2 * Math.sin(T_ * 7 + i + 1.5), 0.7)), g); c.head.rotation.x -= 0.12 * g; } c.hip.position.y += 0.3 * Math.abs(Math.sin(T_ * 6 + i * 1.7)) * gestW(x.L, 0.1, 9, 0.35); c.setFace({ eyes: 'happy', mouth: 'mega', grin: 1 }); needH(x, c); });
    confetti(x, s, V(TB.x, 0, TB.z + 2), 1, 7, 9); camPath(x, V(TB.x + 0.6, 5.4, TB.z - 10.6), V(TB.x + 0.4, 5.1, TB.z - 9.2), V(TB.x, 3.4, TB.z + 2), V(TB.x, 3.5, TB.z + 2), 50, { punch: 0.05, pk: 0.08 }); needB(x, HEN); return s; });
  // 115.06 "Foi ele que acordou o sol." — pátio at sunrise: the rooster on the picnic table crows, HIM beside him points at us, sun behind
  at(115.06, 'final', x => { const s = W_; const T_ = x.t; const HP = YD.post; dawn(HP, 1, { m: 0.45 }); const cr = Math.sin(Math.PI * seg(x.L, 0.7, 1.55));
    hen(x, s, HP.x, HP.z, -Math.PI / 2 + 0.2, { rooster: 1, puff: 0.7, beak: cr, stretch: cr, look: [0, 0.35 * cr], wing: 0.3 * cr }, { y: HP.y, allowObst: new Set(['cerca']) }); henKey(s, HP, -Math.PI / 2, 1);
    wput(x, N, HP.x - 2.4, HP.z - 3.1, -Math.PI / 2 + 0.3); alive(N, T_); pose15(N, 'pointAt', gestW(x.L, 0.25, 9, 0.35), T_); N.setFace(x.L < 0.7 ? { eyes: 'happy', mouth: 'grin' } : { eyes: 'happy', mouth: 'mega', grin: 1 });
    sunDir(x, V(1, 0.3, -0.25), 800, 1, '#fff0b0'); camPath(x, V(HP.x - 12.5, 3.4, HP.z - 1.8), V(HP.x - 10.8, 3.5, HP.z - 1.7), V(HP.x - 1.4, 4.2, HP.z - 1.6), V(HP.x - 1.4, 4.4, HP.z - 1.6), 46); needH(x, N); needB(x, HEN); return s; });
