  if (window.LAB) { SHOTS_.length = 0; const Q = (n, fn) => at(SHOTS_.length, 'lab' + n, x => { x.L = 0.5; return fn(x); }); const cam = (x, a, b, f) => camAt(x, V(...a), V(...b), f);
    Q(0, x => { const s = cidade(x); tapa(x, s, 0, -6, 0, { walk: 0.12 }); stand(x, s, nuk, 1.5, 10, 0); cam(x, [3, 2.2, 21], [0, 7, -10], 66); return s; });
    Q(1, x => { const s = cidade(x); cam(x, [40, 46, 70], [0, 4, -20], 60); return s; });
    Q(2, x => { const s = cidade(x, { m: 'festa' }); s.add(P.vrl); s.userData.luz(1); cam(x, [-14, 5, 30], [4, 8, -20], 68); return s; });
    Q(3, x => { const s = beco(x); tapa(x, s, 0, -10, 0, { walk: 0.12 }); cam(x, [1.5, 2.2, 14], [0, 7, -14], 64); return s; });
    Q(4, x => { const s = telhados(x); const px = 44; stand(x, s, nuk, px, 0, PI / 2, s.userData.roofY(px)); cam(x, [px + 13, 8, 13], [px - 4, 3, -4], 64); return s; });
    Q(5, x => { const s = sotao(x); stand(x, s, nuk, -2.4, 4, 0.4); stand(x, s, leo, 2.4, 4, -0.4); cam(x, [1, 5, 15.5], [0, 6, -11], 64); return s; });
    Q(6, x => { const s = sotao(x); s.userData.parede(0.22); conta(x, s, 0, -15, 0, MF.olha); cam(x, [1, 3.4, 14], [0, 7.4, -11], 66); return s; });
    Q(7, x => { const s = sotao(x); stand(x, s, nuk, 8.6, 2.5, 1.1); cam(x, [-1, 5, 6], [12, 5.6, 1], 60); return s; });
    Q(8, x => { const s = musica(x); s.add(P.pia); P.pia.lid(0.8); stand(x, s, prof, 0, -4.2, 0, 1.2); cam(x, [5, 7.4, 13], [0, 4.6, -2], 62); return s; });
    Q(9, x => { const s = cidade(x); s.add(P.bue); setP(P.bue, PR.bue); P.bue.k(1.9); stand(x, s, cart, PR.bue.x, PR.bue.z, 0, -2.4); cam(x, [PR.bue.x + 3, 3.4, PR.bue.z + 9], [PR.bue.x, 2.2, PR.bue.z], 58); return s; });
    Q(10, x => { const s = cidade(x); s.add(P.cor, P.pai); setP(P.cor, V(-3, 14, 0), 0.1, 0.4); setP(P.pai, V(3.4, 9.4, 0), 0, -0.2); P.pai.n(98); cam(x, [0, 10, 13], [0, 11.8, 0], 60); return s; });
    Q(11, x => { const s = cidade(x, { m: 'dia0' }); [cart, prof, kd, kd2, kd3, ...pv].forEach((c, i) => stand(x, s, c, (i % 5 - 2) * 4.6, 8 - Math.floor(i / 5) * 6, 0)); cam(x, [0, 8, 26], [0, 3.4, 0], 62); return s; }); }
