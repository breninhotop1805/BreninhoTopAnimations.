  if (window.LAB) { SHOTS_.length = 0; const LN = [H, N, NB, HK, NK, ...T];
    at(0, 'lab1', x => { const s = city(x, 0, V(0, 0, 0)); [H, N, NB, sorv, mulher].forEach((c, i) => { stand(x, s, c, -7 + i * 3.6, 6, 0); alive(c, 0); }); strs(x, s); camAt(x, V(0, 4.4, 22), V(0, 2.6, 6), 46); return s; });
    at(1, 'lab2', x => { const s = city(x, 0, V(0, 0, 0)); [policia, execut, padeiro, vovo, jovem].forEach((c, i) => { stand(x, s, c, -7 + i * 3.6, 6, 0); alive(c, 0); }); strs(x, s); camAt(x, V(0, 4.4, 22), V(0, 2.6, 6), 46); return s; });
    at(2, 'lab3', x => { const s = city(x, 0, V(0, 0, 0)); [loira, barba, ruiva, operario, menina, menino, HK, NK].forEach((c, i) => { stand(x, s, c, -7.7 + i * 2.2, 6 - (i % 2) * 2, 0); alive(c, 0); }); strs(x, s); camAt(x, V(0, 4.4, 22), V(0, 2.6, 6), 46); return s; });
    at(3, 'lab4', x => { const s = city(x, 0, V(0, 0, 0)); [H, N, sorv, mulher, vovo].forEach((c, i) => { stand(x, s, c, -7 + i * 3.6, 6, PI + 0.4); }); strs(x, s); camAt(x, V(0, 4.4, 22), V(0, 2.6, 6), 46); return s; });
    at(4, 'lab5', x => { const s = city(x, 0, V(0, 0, 0)); [H, N, execut, padeiro].forEach((c, i) => { stand(x, s, c, -6 + i * 4, 6, 1.1); run2(c, i * 0.25 + 0.05, 1); plant(c, 0); }); strs(x, s); camAt(x, V(0, 3.4, 20), V(0, 2.6, 6), 46); return s; });
    at(5, 'lab6', x => { const s = city(x, 1, V(0, 0, 0)); H.str = false; stand(x, s, H, 0, 8, 0); run2(H, 0.05, 1); H.setFace(panic); horde(x, s, 0, 40); strs(x, s, { taut: 1 }); cityStr(200); camAt(x, V(3, 5, 22), V(0, 3.4, 4), 46); return s; });
    at(6, 'lab7', x => { const s = roof(x, 0, V(0, 0, 2)); [H, N].forEach((c, i) => { stand(x, s, c, -2.2 + i * 4.4, 2, 0, 0); alive(c, 0); }); fake(x, s); cityStr(260, { y: -40, h: 160 }); strs(x, s); camAt(x, V(3, 6, 22), V(0, 4, 0), 50); return s; });
    at(7, 'lab8', x => { const s = bridge(x, V(0, 0, 0)); stand(x, s, H, 0, 4, 0.4); cityStr(260); strs(x, s, { taut: 1 }); camAt(x, V(12, 9, 26), V(0, 2, 0), 52); return s; });
    at(8, 'lab9', x => { const s = sky_(x, 2); inChair(x, NB, 0); alive(NB, 0); chairStr(x); strs(x, s); camAt(x, V(0, 9, 34), V(0, 8, 0), 52); return s; });
    at(9, 'lab10', x => { const s = alley(x); stand(x, s, H, 0, 6, 0); cityStr(200); strs(x, s, { taut: 1 }); camAt(x, V(3, 5, 26), V(0, 4, 0), 52); return s; });
    return { SHOTS: SHOTS_, DUR: 10 }; }
