  if (window.LAB) { SHOTS_.length = 0; const LQ = [
    x => { const s = salao(x); [nuk, her, pri].forEach((c, i) => { put(x, s, c, (i - 1) * 4.2, 2, 0.3); alive(c, x.t, 1, i); }); veste(x, nuk); camAt(x, V(0, 4, 20), V(0, 3, 2), 46); },
    x => { const s = salao(x); [nov, her2].forEach((c, i) => { put(x, s, c, (i - 0.5) * 5, 2, -0.3); alive(c, x.t, 1, i); veste(x, c); }); const m = put(x, s, nuk, 0, -4, PI + 0.5); veste(x, nuk); camAt(x, V(0, 4, 19), V(0, 3, 2), 46); },
    x => { const s = salao(x, { m: 'verde', aberta: 1, luzT: 60 }); const c = rainha(x, s, 0, -4, 0, 2.6); reachT(c, 'R', V(-1.7, 2.2, 1)); reachT(c, 'L', V(1.7, 2.2, 1)); face(c, { eyes: 'angry', mouth: 'grin', brow: 1 }, x.t); put(x, s, nuk, -3, 10, PI); camAt(x, V(2, 3, 26), V(0, 9, -4), 60); },
    x => { const s = salao(x, { m: 'verde' }); const c = rainha(x, s, 0, 0, 0.15, 0.98); face(c, { eyes: 'angry', mouth: 'smirk', brow: 1 }, x.t); faceShot(x, c, 9, 0.2, 0, 44, { dy: -0.8 }); },
    x => { const s = fora(x); camAt(x, V(14, 12, 56), V(0, 24, -40), 66); },
    x => { const s = fora(x, { m: 'apagado' }); s.userData.solK(0); s.userData.mont(1); camAt(x, V(24, 14, 40), V(-40, 24, -80), 62); },
    x => { const s = salao(x, { aberta: 1, luzT: 60 }); camAt(x, V(3, 6, 24), V(0, 7, -26), 62); },
    x => { const s = salao(x); camAt(x, V(-4, 8, -18), V(2, 6, 30), 62); },
    x => { const s = fora(x); s.add(P.cav, P.txv); setP(P.cav, V(0, 0, 10), 0, 0.9, 0); P.cav.pernas(5); P.cav.anda(x.t, 1); setP(P.txv, V(0, 42, -80)); P.txv.pop(() => 1, x.t); P.bic.set([0, 1, 2, 3].map(i => ({ x: -6 + i * 3.4, z: 16, ry: 0 }))); s.add(P.bic); camAt(x, V(2, 7, 32), V(0, 10, 0), 62); },
    x => { const s = salao(x); s.add(P.pon, P.con, P.esp); setP(P.pon, V(-5, 0, 2), 0, 0.3); setP(P.con, V(0, 5, 2), 0, 0, 0, 0.8); setP(P.esp, V(5.5, 0, 1), 0, -0.4); camAt(x, V(0, 5, 21), V(0, 4.6, 2), 54); },
    x => { const s = salao(x); s.add(P.csc, P.ban, P.spd, P.bal, P.lat, P.alv, P.hud, P.lus); setP(P.csc, V(-3, 0, 8)); setP(P.ban, V(-1, 1.5, 8), 0, 0, 0, 1.2); setP(P.spd, V(1, 1.2, 8)); setP(P.bal, V(3, 0, 8)); setP(P.lat, V(-3, 3, 8)); setP(P.alv, V(3, 3, 8)); setP(P.hud, V(0, 5.4, 8), 0, 0, 0, 0.7); P.hud.set(2, x.t); setP(P.lus, V(0, 14, -2)); camAt(x, V(0, 4.4, 20), V(0, 4, 6), 52); },
    x => { const s = fora(x); const c = put(x, s, pri, 0, JAN.z + 0.4, 0, JAN.y - 4.8); alive(c, x.t); reachT(c, 'R', V(-1.3, 3, 1)); camAt(x, V(4, 45, -26), V(0, 46.5, -47), 52); },
  ]; LQ.forEach((f, i) => at(i, 'lab' + i, f)); }
