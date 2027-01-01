  if (window.LAB) { SHOTS_.length = 0; const F = (n, fn) => at(SHOTS_.length, 'lab' + n, x => { x.L = 0.5; return fn(x); }); const cam = (x, a, b, f) => camAt(x, V(...a), V(...b), f);
    F(0, x => { const s = ext(x, 118); cam(x, [-120, 120, 150], [10, -10, -40], 58); bank(x, s, -150); return s; });
    F(1, x => { const s = ext(x, 2); cam(x, [-46, 16, -196], [0, 0, -140], 60); return s; });
    F(2, x => { const s = ext(x, 130); cam(x, [16, 8, -52], [0, 5, 4], 60); return s; });
    F(3, x => { const s = vag(x); pax(x, s, { skip: ['3D', '2D', '2E'] }); seatN(x, s); face(nuk, smile, x.t); seatT(x, s); babyA(x, s, 0.4); cartC(x, s, -4); cam(x, [0, 5.4, -24], [0, 4, 0], 66); return s; });
    F(4, x => { const s = vag(x); clk(x, s, '7:50', '8:00', 0.2); duo(x, s); return s; });
    F(5, x => { const s = cab(x, 30); cam(x, [-1, 6, 9], [0, 4.6, -10], 66); return s; });
    F(6, x => { const s = vag(x); stand(x, s, cla, 0, 17, PI); alive(cla, x.t); cla.setFace({ eyes: 'anime', mouth: 'smile' }); holdW(x, s, cla); cam(x, [0.6, 4, 10.6], [0, 3, 17], 46); return s; });
    F(7, x => { const s = vag(x); stand(x, s, nuk, 0, 17, PI + 2.5); alive(nuk, x.t); cam(x, [0.6, 4, 10.6], [0, 3, 17], 46); return s; });
    F(8, x => { const s = vag(x); P.mem.forEach((m, i) => { s.add(m); m.position.set((i % 2 - 0.5) * 3, 2 + Math.floor(i / 2) * 2.6, 17); m.set(1, x.t, i); m.rotation.y = PI; }); cam(x, [0, 4.6, 7.6], [0, 4.6, 17], 50); return s; });
    F(9, x => { const s = vag(x); s.add(P.cad); setP(P.cad, V(0, 4, 17), 0, PI); P.cad.set(29.6); cam(x, [0, 4.2, 11.2], [0, 4, 17], 46); return s; });
    F(10, x => { const s = vag(x); s.add(P.cao); setP(P.cao, V(-1.2, 0, 16), 0, PI - 0.5); s.add(P.jor); setP(P.jor, V(1.6, 4, 17), 0, PI); s.add(P.mal[0]); setP(P.mal[0], V(1.6, 0, 16), 0, PI + 0.3); P.volta.set(['30']); s.add(P.volta); setP(P.volta, V(-1.4, 5, 17), 0, PI); cam(x, [0, 3.6, 7.6], [0, 3, 17], 46); return s; });
    F(11, x => { const s = vag(x); sitC(x, s, nuk, -6.45, 27.4, PI / 2); sitC(x, s, cla, -6.8, 30.7, PI / 2); s.userData.lev.set(1); cam(x, [3.6, 4.4, 29], [-6.5, 2.9, 29], 54); return s; });
    F(12, x => { const s = vag(x); pull(x, s, cla, s.userData.lev, 0.8); cam(x, [3.4, 4.4, 29.5], [-1.9, 3, 33], 54); return s; });
    F(13, x => { const s = cab(x, 60); pull(x, s, nuk, s.userData.lev, 0.5); cam(x, [-1.6, 5, -8.4], [3.8, 3, -5], 60); return s; });
    F(14, x => { const s = ext(x, 60); s.userData.fall(1.5); s.userData.mood(36, V(0, 0, -150), V(-50, 90, 60)); cam(x, [70, 20, -120], [0, -10, -190], 60); return s; });
    F(15, x => { const s = vag(x); stand(x, s, cla, 0, 17, PI); alive(cla, x.t); cam(x, [0.5, 4.6, 13.6], [0, 3.6, 17], 44); return s; });
  }
