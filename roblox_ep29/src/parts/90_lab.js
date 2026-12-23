  if (window.LAB) { SHOTS_.length = 0; const F = (n, fn) => at(SHOTS_.length, 'lab' + n, x => { x.L = 0.5; return fn(x); }); const line = (x, s, L, z = 0, gap = 3.4, ry = 0) => L.forEach((c, i) => { stand(x, s, c, (i - (L.length - 1) / 2) * gap, z, ry); alive(c, 0); });
    F(0, x => { const s = ref(x); line(x, s, [nuk, teo, bia], 9, 3.2); camAt(x, V(0, 3.4, 13.3), V(0, 2.7, 9), 84); return s; });
    F(1, x => { const s = cpx(x); line(x, s, [ivo, duda, cap], 0, 3.4); camAt(x, V(0, 3.6, 9.5), V(0, 2.7, 0), 60); return s; });
    F(2, x => { const s = cpx(x); line(x, s, [nuk, cap, luna], 0, 3.4, 2.4); camAt(x, V(0, 3.6, 9.5), V(0, 2.7, 0), 60); return s; });
    F(3, x => { const s = table1(x); teoStand(x); breadHand(teo); camAt(x, V(0, 8, 13), V(0, 2.4, -0.8), 66); return s; });
    F(4, x => { const s = ref(x); camAt(x, V(-9, 9, 12), V(5, 4, -8), 70); return s; });
    F(5, x => { const s = esp(x); camAt(x, V(30, 14, 62), V(0, 0, 0), 46); return s; });
    F(6, x => { const s = cpx(x); door(0.0); stand(x, s, cap, 0, -16.6); alive(cap, 0); camAt(x, V(0, 5, 2), V(0, 5, -13), 60); return s; });
    F(7, x => { const s = cpx(x); bigVid(x, ALL5, { txt: '5' }); line(x, s, [nuk, bia], 0, 4, -1.57); camAt(x, V(9, 6, 6), V(-9, 6, 0), 72); return s; });
    F(8, x => { const s = arq(x); SCR.load(0.29); stand(x, s, nuk, 1.8, -3.6, PI); camAt(x, V(-0.6, 5.6, 3), V(0, 5, -8), 58); return s; });
    F(9, x => { const s = arq(x); vid(x, NO1, {}); stand(x, s, nuk, 0, 3, 0); camAt(x, V(0, 5, -5), V(0, 4, 8), 60); return s; });
    F(10, x => { const s = cor(x); runG(x, s, nuk, V(0, 0, 0), 0); camAt(x, V(0, 4, 9), V(0, 3, 0), 56); return s; });
    F(11, x => { const s = dor(x); camAt(x, V(0, 10.4, 10), V(0, 2, -5), 80); return s; });
    F(12, x => { const s = dor(x); camAt(x, V(8, 6.4, 5.8), V(13, 5, 2.9), 40); return s; });
    F(13, x => { const s = pon(x); stand(x, s, cap, 2.5, 3.6, PI); camAt(x, V(0, 6.4, 8.4), V(0, 4.6, -7), 66); return s; });
    F(14, x => { const s = liveV(x, ALL5); camAt(x, V(0, 3, 19), V(0, 6.2, 0), 58); vhs(x); return s; });
    F(15, x => { const s = lan(x); camAt(x, V(0, 4, 44), V(0, 26, -30), 66); return s; });
    F(16, x => { const s = cpx(x); const I = [P.tape, P.knives, P.photo, P.num[5], P.h60, P.wrench, P.bag]; I.forEach((q, i) => { s.add(q); q.position.set(-3 + (i % 3) * 3, 9 - Math.floor(i / 3) * 3, 0); if (q === P.knives) q.rotation.x = 0.7; if (q === P.h60) q.scale.setScalar(0.5); }); camAt(x, V(0, 6, 10), V(0, 6, 0), 60); return s; });
    return { SHOTS: SHOTS_, DUR: SHOTS_.length }; }
