
  if (window.LAB) { SHOTS_.length = 0; const LQ = [
    ...[[nuk, mor, che], [sor, moc, rap], [big, par, v1], [v2, v3, v4], [q1, q2, q3]].map((Q, j) => x => { const s = vale(x, { fol: 0 }); Q.forEach((c, i) => { put(x, s, c, (i - 1) * 4, 4, j % 2 ? -0.5 : 0.4); alive(c, x.t, 1, i); if (c === mor) veste(x); }); camAt(x, V(0, 4, 21), V(0, 3, 4), 44); }),
    x => { const s = vale(x); put(x, s, mor, -2, 5, PI + 0.4); put(x, s, nuk, 2.4, 5, PI - 0.5); veste(x); camAt(x, V(0, 5, 20), V(0, 3, 4), 44); },
    x => { const s = vale(x); const c = put(x, s, mor, 0, 5, 0.2); face(c, { eyes: 'happy', mouth: 'smile', blush: 0.9 }, x.t); veste(x); s.add(P.gad); reachT(c, 'R', V(-1.3, 1.3, 1), 1); setP(P.gad, palm(c, 'R').setY(0)); faceShot(x, c, 8, 0.2, 0.05, 44, { dy: -1 }); },
    x => { const s = vale(x); camAt(x, V(8, 9, 52), V(0, 22, -40), 62); },
    x => { const s = vale(x, { m: 'poente' }); camAt(x, V(34, 60, 66), V(-6, 6, -12), 58); },
    x => { const s = vale(x, { m: 'noitep' }); camAt(x, V(6, 6, 22), V(-14, 5, -6), 58); },
    x => { const s = vale(x, { m: 'parado', k: 0.8 }); camAt(x, V(0, 5, 40), V(26, 60, -140), 50); },
    x => { const r = 1.5 * PI + 0.6; const s = vale(x, { r: PI * 0.2 }); const p = senta(x, s, nuk, 3, PI * 0.2, 1.9); senta(x, s, mor, 3, PI * 0.2, -1.8); veste(x, mor, { len: 2 }); camAt(x, p.clone().add(V(1, -2.6, 13)), p.clone().add(V(0, -4, 0)), 50); },
    x => { const s = ceu(x); camAt(x, V(26, 26, 62), V(-6, 12, -6), 62); },
    x => { const s = ceu(x); camAt(x, V(-40, 8, 62), V(CASA.x, 9, CASA.z), 52); },
    x => { const s = ceu(x, { m: 'noitep', h: 12 }); camAt(x, V(4, 24, 24), V(0, 25, -10), 50); },
    x => { const s = sala(x); put(x, s, che, 0, -3, 0); camAt(x, V(1, 5, 14), V(0, 5, -8), 58); },
    x => { const s = vale(x, { fol: 0 }); [P.buq, P.gad, P.car, P.xad, P.b1, P.bur].forEach((o, i) => { s.add(o); setP(o, V((i - 2.5) * 4, 0, i === 5 ? 10 : 6)); }); P.buq.position.y = 1.5; P.buq.scale.setScalar(1.6); P.buq.murcha(0.5); camAt(x, V(0, 7, 26), V(0, 2.6, 6), 60); },
    x => { const s = vale(x, { fol: 0 }); s.add(P.cad, P.arc, P.fle, P.lap, P.cas); setP(P.cad, V(0, 5, 10), 0, 0, 0, 1.6); P.cad.modo('fim', 3); setP(P.arc, V(-3, 5, 10), 0, 1, 0); P.arc.puxa(0.7); setP(P.fle, V(3, 5, 10), 0, 1.2, 0); setP(P.lap, V(3, 2.4, 10)); setP(P.cas, V(-3, 2.6, 10)); camAt(x, V(0, 4.6, 21), V(0, 4.4, 10), 44); },
    x => { const s = vale(x, { fol: 0 }); s.add(P.cad); setP(P.cad, V(0, 5, 10), 0, 0, 0, 1.6); P.cad.modo(x.t % 1 < 0.6 ? 'lapis' : 'rasgada', 2); s.add(P.gal); setP(P.gal, V(0, 1, 10), 0, 0, 0, 0.6); camAt(x, V(0, 4.2, 21), V(0, 3.4, 10), 44); },
    x => { const s = sala(x); s.add(P.reg, P.sem); setP(P.reg, V(-3.4, 6, -6)); setP(P.sem, V(3.4, 6, -6)); P.sem.dias(6.4); camAt(x, V(0, 5.5, 9), V(0, 5.5, -6), 60); },
  ]; LQ.forEach((f, i) => at(i, 'lab' + i, f)); }
