  if (window.LAB) { SHOTS_.length = 0; const Q = (n, fn) => at(SHOTS_.length, 'lab' + n, x => { x.L = 0.5; return fn(x); }); const cam = (x, a, b, f) => camAt(x, V(...a), V(...b), f);
    Q(0, x => { const s = vila(x); stand(x, s, nuk, 0, 0); alive(nuk, x.t); face(nuk, F.tired, x.t); const p = cloudAt(x, s, overH(nuk), { mood: 'cinza', face: F.smug }); drizz(x, s, p); cam(x, [1.5, 3.6, 10], [0, 4.2, 0], 50); return s; });
    Q(1, x => { const s = vila(x); cam(x, [-6, 16, 34], [6, 18, -60], 64); return s; });
    Q(2, x => { const s = vila(x, 'sol', { green: 1, rio: 1 }); cam(x, [-30, 26, 40], [8, 10, -60], 64); return s; });
    Q(3, x => { const s = vila(x, 'temporal', { wet: 1, rio: 0.4 }); storm(x, s, V(0, 0, 0)); cam(x, [6, 5, 16], [0, 8, -30], 62); return s; });
    Q(4, x => { const s = vila(x, 'noite'); cam(x, [TW.x + 16, 70, TW.z + 34], [TW.x, 60, TW.z], 56); return s; });
    Q(5, x => { const s = banho(x); stand(x, s, nuk, 0, 1.8); cloudAt(x, s, overH(nuk), { mood: 'cinza' }); cam(x, [1, 5.2, 13], [0, 5, -3], 62); return s; });
    Q(6, x => { const s = quarto(x); stand(x, s, nuk, 2, 2, 0.3); cam(x, [3, 6.4, 14.5], [-0.6, 4.4, -4], 64); return s; });
    Q(7, x => { const s = escada(x); const p = s.userData.at(0.3); stand(x, s, bar, p.x, p.z, PI / 2, p.y); const q = s.userData.at(0.48, 6.4); camAt(x, q.add(V(0, 4.4, 0)), p.clone().add(V(0, 2.6, 0)), 62); return s; });
    Q(8, x => { const s = vila(x); [nuk, lia, bar, cp1, cp2].forEach((c, i) => { stand(x, s, c, (i - 2) * 4.2, 0); alive(c, x.t, i); }); face(lia, { eyes: 'anime', mouth: 'smile' }, x.t); face(bar, F.smug, x.t); cam(x, [0, 4, 26], [0, 3, 0], 60); return s; });
    Q(9, x => { const s = vila(x); [k1, k2, k3, ...vv].forEach((c, i) => { stand(x, s, c, ((i % 5) - 2) * 4.2, -Math.floor(i / 5) * 5); alive(c, x.t, i); }); cam(x, [0, 8, 22], [0, 3, -3], 60); return s; });
    Q(10, x => { const s = vila(x); stand(x, s, bar, 0, 0, 0.2); alive(bar, x.t); face(bar, F.smug, x.t); s.add(P.gar); P.gar.fill?.(0); setP(P.gar, V(2.4, 3.2, 1.5)); cam(x, [0.8, 4.4, 8], [0.4, 4, 0], 42); return s; });
    Q(11, x => { const s = vila(x); s.add(P.car, P.ban, P.pla); setP(P.car, V(-5, 0, 0), 0, 0.3); setP(P.ban, V(5, 0, -4)); setP(P.pla, V(5, 6.2, -2)); s.add(P.gch, P.bal, P.pan, P.bot, P.bik, P.mes); setP(P.gch, V(-1, 1, 5)); setP(P.bal, V(1, 0, 6)); P.bal.fill(1); setP(P.pan, V(3, 0, 6)); P.pan.fill(1); setP(P.bot, V(5, 0, 6)); P.bot.fill(1); setP(P.bik, V(-5, 0, 6)); setP(P.mes, V(0, 0, 0)); cam(x, [0, 7, 22], [0, 3.6, 0], 60); return s; });
    ['cinza', 'branca', 'rosa', 'escura', 'preta', 'dourada'].forEach((m, i) => Q(12 + i, x => { const s = vila(x, m === 'preta' ? 'temporal' : 'seca'); cloudAt(x, s, V(0, 6, 0), { mood: m, sc: 1.2, face: [F.smug, F.joy, { eyes: 'spark', mouth: 'smile', blush: 1 }, F.wail, { eyes: 'glow', mouth: 'teeth', brow: 1 }, F.laugh][i] }); cam(x, [1, 6.2, 9], [0, 6, 0], 40); return s; }));
    Q(18, x => { const s = vila(x, 'sol', { green: 1, rio: 1 }); stand(x, s, lia, 0, 0); alive(lia, x.t); face(lia, { eyes: 'anime', mouth: 'smile', blush: 1 }, x.t); cam(x, [0.6, 4.4, 6], [0, 4, 0], 40); return s; });
    Q(19, x => { const s = vila(x); cam(x, [22, 7, 10], [-39, 6, 6], 60); return s; });
  }
